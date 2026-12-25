// The game has moved (see index.html). The old copy on this device is thrown away, and this keeper leaves with it.
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const n of await caches.keys())if(n.startsWith('nine-realm-'))await caches.delete(n);await self.clients.claim();await self.registration.unregister()})()))
