const VERSION="assemblee-301-v22";
const scope=self.registration.scope;
const files=["index.html","app.css?v=22","supabase.js?v=22","sync.js?v=22","data.js?v=15","logic.js","conseil.js?v=7","direct.js?v=7","parcours.js?v=15","guide.js?v=18","articles.js?v=15","presidence.js?v=13","procedure.js?v=15","scrutin.js?v=13","seance.js?v=13","datatools.js?v=22","live.js?v=19","pvpane.js?v=21","appel.js?v=22","app.js?v=22","chat.js?v=17","install.js?v=22","timer.js?v=18","app.webmanifest?v=14","pdfjs.js?v=17","pdfjs-worker.js?v=17","301.pdf","scfp.pdf","bourinot.pdf","aide-memoire.pdf","icon-192.png?v=14","icon-512.png?v=14","icon-maskable-512.png?v=14"];
const urls=files.map(name=>new URL(name,scope).href);
const index=urls[0];
function contentType(asset){
  const name=asset.split("?",1)[0];
  if(name.endsWith(".html"))return /text\/html/;
  if(name.endsWith(".css"))return /text\/css/;
  if(name.endsWith(".pdf"))return /pdf|octet-stream/i;
  if(name.endsWith(".png"))return /image\/png/;
  if(name.endsWith(".webmanifest"))return /json|octet-stream|text\/plain/;
  return /javascript/;
}
self.addEventListener("message",event=>{
  if(event.data!=="offline-status" || !event.ports[0])return;
  event.waitUntil((async()=>{
    const cache=await caches.open(VERSION);
    const cached=await Promise.all(urls.map(url=>cache.match(url)));
    event.ports[0].postMessage({ready:cached.every(Boolean),version:VERSION});
  })());
});
self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const responses=await Promise.all(urls.map(url=>fetch(url,{cache:"reload",credentials:"same-origin",redirect:"error"})));
    if(responses.some((r,i)=>!r.ok ||
      !contentType(files[i]).test(r.headers.get("Content-Type")||""))) throw Error("Application indisponible");
    const cache=await caches.open(VERSION);
    await Promise.all(responses.map((r,i)=>cache.put(urls[i],r)));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()) if(key.startsWith("assemblee-301-")&& key!==VERSION) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET")return;
  const url=event.request.url.split("#",1)[0];
  if(event.request.mode==="navigate" && (url===scope||url===index)) {
    event.respondWith(fetch(event.request).catch(async()=> (await caches.match(index,{cacheName:VERSION}))||Response.error()));
  } else if(urls.includes(url)){
    event.respondWith((async()=> (await caches.match(url,{cacheName:VERSION}))||fetch(event.request))());
  }
});
