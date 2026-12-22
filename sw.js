/* Hace que el panel se abra también sin internet.
   Los archivos propios se piden primero a la red, para tener siempre la última versión, y si no responde se usa la copia.
   La biblioteca 3D y la letra no cambian: se guardan la primera vez. El tiempo no se guarda aquí. */
const CAJA='casa-v1';
const PROPIOS=['./','css/panel.css','js/muebles.js','js/motor3d.js','js/entrenos.js','js/tiempo.js','js/ayudante.js','js/panel.js','manifest.webmanifest','iconos/casa-180.png','iconos/casa-192.png'];
const AJENOS=['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','https://fonts.googleapis.com/css2?family=Gabarito:wght@400;500;700;800&display=swap'];
const FIJOS=['cdnjs.cloudflare.com','fonts.googleapis.com','fonts.gstatic.com'];

self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CAJA);
  await c.addAll(PROPIOS.map(u=>new Request(u,{cache:'reload'})));
  await Promise.all(AJENOS.map(async u=>{const r=await fetch(u,{mode:'cors',credentials:'omit'});if(!r.ok)throw Error(u);await c.put(u,r.clone());
    // la letra: solo los archivos que usa el español
    if(u.includes('fonts.googleapis')){const css=await r.text(),L=[...css.matchAll(/\/\* latin \*\/[^}]*?url\((https:[^)]+)\)/g)].map(m=>m[1]);await Promise.all([...new Set(L)].map(async f=>{const q=await fetch(f,{mode:'cors',credentials:'omit'});if(q.ok)await c.put(f,q)}))}}));
  await self.skipWaiting();
})()));

self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('casa-')&&k!==CAJA)await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  if(FIJOS.includes(u.hostname)){e.respondWith((async()=>{const c=await caches.open(CAJA),m=await c.match(q.url);if(m)return m;const r=await fetch(q);if(r.ok&&r.type==='cors')c.put(q.url,r.clone());return r})());return}
  if(u.origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(CAJA),clave=q.mode==='navigate'?new URL('./',self.registration.scope).href:u.origin+u.pathname;
    const red=fetch(q,{cache:'no-cache'}).then(r=>{if(r.ok&&!r.redirected)c.put(clave,r.clone());return r});red.catch(()=>{});
    const espera=new Promise(s=>setTimeout(s,4000));
    try{const r=await Promise.race([red,espera]);if(r?.ok)return r;return await c.match(clave)||r||await red}
    catch{return await c.match(clave)||Response.error()}
  })());
});
