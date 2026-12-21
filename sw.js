const V="pz-v1";
const SHELL=["./","index.html","catalogue.json","manifest.webmanifest","icon.svg","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET")return;
  const u=new URL(r.url);
  const own=u.origin===location.origin;
  const zx=u.hostname==="unpkg.com"&&u.pathname.includes("@zxing/library");
  if(!own&&!zx)return; /* les API produits et la synchro passent directement */
  /* réseau d'abord (mises à jour immédiates), cache en secours (hors ligne) */
  e.respondWith(fetch(r).then(res=>{
    if(res&&res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}
    return res;
  }).catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||(r.mode==="navigate"?caches.match("index.html"):Response.error()))));
});
