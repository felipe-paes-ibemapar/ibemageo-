/* IbemaGEO celular — funciona sem internet */
const VER='ibemageo-cel-5', SHELL=['./','index.html','manifest.webmanifest','ibemapar-180.png','ibemapar-192.png','ibemapar-512.png'];
const MAPA='ibemageo-mapas', MAX_MAPA=4000;
const ehMapa=u=>/arcgisonline\.com|tile\.openstreetmap\.org|basemaps\.cartocdn\.com|tiles\.stadiamaps|opentopomap|google\.com\/vt|virtualearth/.test(u);
self.addEventListener('install',e=>{ e.waitUntil(caches.open(VER).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())) });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VER&&k!==MAPA).map(k=>caches.delete(k)))).then(()=>self.clients.claim())) });
async function limpa(){ const c=await caches.open(MAPA), ks=await c.keys(); for(let i=0;i<ks.length-MAX_MAPA;i++) await c.delete(ks[i]) }
self.addEventListener('fetch',e=>{ const r=e.request, u=r.url; if(r.method!=='GET') return;
 if(/\/dados\.json/.test(u)) return; // sempre da internet; a cópia offline fica guardada pelo app
 if(ehMapa(u)){ e.respondWith(caches.open(MAPA).then(async c=>{ const h=await c.match(r); if(h) return h;
   try{ const n=await fetch(r); if(n.ok||n.type==='opaque'){ c.put(r,n.clone()); if(Math.random()<.02) limpa() } return n }catch(x){ return new Response('',{status:504}) } })); return }
 if(new URL(u).origin===location.origin){ e.respondWith(fetch(r).then(n=>{ if(n.ok){ const cp=n.clone(); caches.open(VER).then(c=>c.put(r,cp)) } return n }).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||caches.match('index.html')))); return }
});
