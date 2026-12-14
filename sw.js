const KEY='sur-practice-e500216b52193c',ROOT=self.registration.scope,SHELL=["./", "manifest.webmanifest", "assets/arch.webp", "assets/bloom.webp", "assets/dm.woff2", "assets/fraunces.woff2", "assets/rose.webp", "assets/star.webp", "assets/sun.webp", "assets/touch.png", "assets/wave.webp", "assets/wheel.webp", "lessons/haq-ali-ali.json?v=76071953f4e8", "lessons/chadariya.json?v=0c4916d26ef7", "lessons/shikwa.json?v=544c37b1114c", "lessons/teri-soorat.json?v=f07fd8a5e9bc", "lessons/sun-charkhe.json?v=94a80104c8f1", "lessons/phiroon.json?v=21cc4fa1d6f7", "lessons/das-main.json?v=f949cf573ba3", "lessons/return-to-sa.json?v=dd5cc63e7c66", "reed/keys-fab58056442e.mp3?v=fab58056442e", "reed/reeds.wasm?v=48696c565218", "reed/voice.js?v=a59a6cf4fa47", "reed/instrument.json?v=3b6e43101973", "reed/haq-ali-ali.json?v=9a9c0df880d0", "reed/chadariya.json?v=6058dcac6866", "reed/shikwa.json?v=705532b69cc0", "reed/teri-soorat.json?v=ed26f2ff73e5", "reed/sun-charkhe.json?v=0433994f0e84", "reed/phiroon.json?v=3b894c602eec", "reed/das-main.json?v=97a6e328d2af", "reed/return-to-sa.json?v=0f42ed49a207"];
self.addEventListener('install',event=>event.waitUntil((async()=>{const c=await caches.open(KEY);await c.addAll(SHELL.map(x=>new Request(new URL(x,ROOT),{cache:'reload'})));await self.skipWaiting()})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('sur-practice-')&&k!==KEY)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{const req=event.request;if(!req.url.startsWith(ROOT)||req.method!=='GET')return;
 const p=new URL(req.url),rel=p.pathname.slice(new URL(ROOT).pathname.length);if(!['','index.html',...SHELL].includes(rel)&&!/^lessons\/[a-z0-9-]+\.json$/.test(rel)&&!SHELL.includes(rel+p.search))return;
 event.respondWith((async()=>{const c=await caches.open(KEY),nav=rel===''||rel==='index.html',key=nav?ROOT:req.url;const prior=await c.match(key);
 // Revalidate the public shell on navigation. Never transmit the practice query or overwrite a pinned offline edition with a mismatched build.
 if(nav&&req.mode==='navigate'){
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),3000);
  try{const fresh=await fetch(ROOT,{cache:'no-cache',referrerPolicy:'no-referrer',signal:abort.signal});if(fresh.ok&&!fresh.redirected&&fresh.headers.get('Content-Type')?.includes('text/html'))return fresh}
  catch{}finally{clearTimeout(timer)}
 }
 if(prior)return prior;const r=await fetch(req);if(r.ok&&!nav)await c.put(req,r.clone());return r})())});
