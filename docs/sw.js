const CACHE='orbit-study-1'
const scope=self.registration.scope
const assets=['./','index.html','style.css','app.js','course.js','icons.js','exams.js','manifest.webmanifest','assets/icon-192.png','assets/icon-512.png','assets/jakarta.woff2','assets/dm.woff2','assets/avatar.svg','assets/orbit.svg','assets/mission.webp','assets/python.svg','assets/torus.svg','assets/surface.svg','python/runner.js','python/micropython.mjs','python/micropython.wasm']
const paths=new Set(assets.map(p=>new URL(p,scope).href))
async function cachedFetch(url,cache){
 const r=await fetch(url)
 if(r.ok&&!r.redirected&&r.type==='basic')await cache.put(url,r.clone())
 return r
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE)
 await Promise.allSettled([...paths].map(url=>cachedFetch(url,cache)))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('orbit-study-')&&k!==CACHE)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!paths.has(req.url))return
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE)
  if(req.mode==='navigate'){
    try{return await cachedFetch(req,cache)}catch(e){return await cache.match(req)||await cache.match(scope)||Response.error()}
  }
  return await cache.match(req)||await cachedFetch(req,cache)
 })())
})
