const PREFIX='kentaro222-regicide-'
const CACHE=PREFIX+'castle-2'
const ASSETS=['index.html','castle.css','game.js','scene.js','ui.js','pwa.js','party.png',
 'stage0.webp','stage1.webp','stage2.webp','stage3.webp','manifest.webmanifest',
 'icon-192.png','icon-512.png','apple-touch-icon.png','favicon.ico','favicon.svg']
const root=self.registration.scope
const urls=new Set(ASSETS.map(path=>new URL(path,root).href))
self.addEventListener('install',event=>event.waitUntil(
 caches.open(CACHE).then(cache=>cache.addAll([...urls].map(url=>new Request(url,{cache:'reload'}))))
))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('message',event=>{
 if(event.data==='activate')event.waitUntil(self.skipWaiting())
})
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const url=new URL(event.request.url)
 url.search='';url.hash=''
 const key=url.href===root?root+'index.html':url.href
 if(!urls.has(key))return
 event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(key))||fetch(event.request)))
})
