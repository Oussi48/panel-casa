/* Hace que el panel se abra también sin internet, siempre con todos los archivos de la misma versión.
   Al publicar un cambio hay que subir el número de CAJA: el aparato descarga la versión nueva entera y,
   solo si ha llegado completa, sustituye a la anterior. El tiempo no se guarda aquí. */
const CAJA='casa-v8';
const PROPIOS=['./','app/panel.css','app/muebles.js','app/motor3d.js','app/entrenos.js','app/tiempo.js','app/ayudante.js','app/oido.js','app/micro.js','app/cerebro.js','app/oussi.js','app/panel.js','manifest.webmanifest','iconos/casa-180.png','iconos/casa-192.png'];
const AJENOS=['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'];

self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CAJA);
  // el número en la dirección evita que un servidor intermedio dé un archivo viejo
  await Promise.all(PROPIOS.map(async u=>{const r=await fetch(u+'?'+CAJA,{cache:'reload'});if(!r.ok||r.redirected)throw Error(u);await c.put(new URL(u,self.registration.scope).href,r)}));
  await Promise.all(AJENOS.map(async u=>{const r=await fetch(u,{mode:'cors',credentials:'omit'});if(!r.ok)throw Error(u);await c.put(u,r)}));
  await self.skipWaiting();
})()));

self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('casa-')&&k!==CAJA)await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url),nuestro=u.origin===location.origin;if(q.method!=='GET'||!nuestro&&!AJENOS.includes(q.url))return;
  const clave=q.mode==='navigate'?new URL('./',self.registration.scope).href:nuestro?u.origin+u.pathname:q.url;
  e.respondWith((async()=>await(await caches.open(CAJA)).match(clave)||fetch(q))());
});
