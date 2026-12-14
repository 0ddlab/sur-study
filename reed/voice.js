class Reeds extends AudioWorkletProcessor {
  constructor({processorOptions:{wasm,rows,bias}}) {
    super();this.rows=rows;
    const module=wasm instanceof WebAssembly.Module?wasm:new WebAssembly.Module(wasm);
    const e=this.e=new WebAssembly.Instance(module).exports;
    this.pending=new Int32Array(rows.length);this.count=0;
    e._initialize(); const offset=e.init(sampleRate*2**(-bias/1200));
    this.pcm=new Int16Array(e.memory.buffer,offset,29000000);
    this.left=new Float32Array(e.memory.buffer,e.out(0),2048);
    this.right=new Float32Array(e.memory.buffer,e.out(1),2048);
    for(let i=0;i<rows.length;i++){
      const [note,k,pos,n,a,b,start,end]=rows[i];e.place(i,note,k,pos,n,start,end);
    }
    this.ready=false;this.tick=0;this.snapshot=new Float64Array(4);
    this.port.onmessage=({data:d})=>{
      if(d.pcm){
        this.pcm.set(d.pcm,d.offset);
        if(d.extend>=0){const r=rows[d.extend];if(!e.extend(d.extend,r[4],r[5]))this.pending[this.count++]=d.extend;}
      } else if(d.ready){e.bindBank();this.ready=true;this.port.postMessage("bound");}
      else if(d.key){e.key(d.key[0],d.key[1],d.key[2]);}
      else if(d.set){e.set(d.set[0],d.set[1]);}
      else if(d.complete)this.port.postMessage('full');
    };
  }
  process(inputs,outputs){
    if(!this.ready)return true;
    const e=this.e,L=outputs[0][0],R=outputs[0][1];
    for(let k=this.count-1;k>=0;k--){const i=this.pending[k],r=this.rows[i];if(e.extend(i,r[4],r[5]))this.pending[k]=this.pending[--this.count];}
    for(let base=0;base<L.length;base+=2048){
      const n=Math.min(2048,L.length-base);e.render(n);
      for(let i=0;i<n;i++){L[base+i]=this.left[i];R[base+i]=this.right[i];}
    }
    if((this.tick-=L.length)<=0){
      this.tick=sampleRate/25;let s=this.snapshot;
      const p=Math.round(e.pressure()*1000),a=e.applied(),k=e.keys(1),h=e.keys(2);
      if(p!==s[0]||a!==s[1]||k!==s[2]||h!==s[3]){
        s[0]=p;s[1]=a;s[2]=k;s[3]=h;this.port.postMessage(s);
      }
    }
    return true;
  }
}
registerProcessor('achi-reeds',Reeds);
