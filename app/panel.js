{
/* ---------- utilidades ---------- */
const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const DAY=864e5, still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const pl=(n,a,b)=>n+' '+(n===1?a:b);
const dstr=(off=0)=>{const d=new Date();d.setDate(d.getDate()+off);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dayDiff=ts=>{const a=new Date(ts),b=new Date();a.setHours(12,0,0,0);b.setHours(12,0,0,0);return Math.round((b-a)/DAY)};
const ago=ts=>{const n=dayDiff(ts);return n<=0?'hoy':n===1?'ayer':`hace ${n} días`};
const TYPES={salon:'Salón',cocina:'Cocina',comedor:'Comedor',dormitorio:'Dormitorio',vestidor:'Vestidor',peques:'Infantil',bano:'Baño',pasillo:'Pasillo',entrada:'Entrada',despacho:'Despacho',lavadero:'Lavadero',terraza:'Terraza'};
const BINS=[['Nada','#0000'],['Orgánica','#9a5b34'],['Envases','#f7c325'],['Papel','#2f7fd1'],['Vidrio','#2f9e58'],['Resto','#8a8a8a']];
const WD=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
const I=(p,w=2.2)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const TINTE={tiempo:'#2b7fd0',entreno:'#2a8c48',tareas:'#6a5acd',gato:'#b5631a',cena:'#c7473f',compra:'#0f8193',basura:'#5f6b78',reloj:'#a66a00',averia:'#c04a12',nota:'#6b7480'};
const IC=Object.fromEntries(Object.entries({
  inicio:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',zonas:'<path d="M4 4h16v16H4zM4 12h7M11 4v4M11 12v8M15 12h5"/>',tareas:'<path d="M4 6.500L5.500 8l3-3M4 13.500L5.500 15l3-3M12 6.500h8M12 13.500h8M12 19.500h8M5 19.500h1"/>',
  entreno:'<path d="M7 7v10M17 7v10M4 9.500v5M20 9.500v5M7 12h10"/>',comida:'<path d="M6 3v6a2.500 2.500 0 005 0V3M8.500 11.500V21M17.500 21V3c-2.500 1.500-3.500 5-3.500 10h3.500"/>',ajustes:'<path d="M4 7h8.500M17.500 7H20M4 17h2.500M11.500 17H20"/><circle cx="15" cy="7" r="2.500"/><circle cx="9" cy="17" r="2.500"/>',
  lapiz:'<path d="M4 20l1-4L16 5l3 3L8 19zM13.500 7.500l3 3"/>',luna:'<path d="M20 14.500A8.500 8.500 0 019.500 4a8.500 8.500 0 1010.500 10.500z"/>',mas:'<path d="M12 5v14M5 12h14"/>',atras:'<path d="M15 5l-7 7 7 7"/>',sig:'<path d="M9 5l7 7-7 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',ok:'<path d="M5 12.500l5 5 9-11"/>',ojo:'<path d="M12 5v9M12 18.500v.5"/>',
  gato:'<circle cx="5.800" cy="11.500" r="1.700"/><circle cx="9.600" cy="6.700" r="1.700"/><circle cx="14.400" cy="6.700" r="1.700"/><circle cx="18.200" cy="11.500" r="1.700"/><path d="M12 12c-2.500 0-4.700 2.600-4.700 4.700 0 1.600 1.300 2.400 2.600 2.100.8-.2 1.300-.5 2.100-.5s1.300.3 2.100.5c1.300.3 2.600-.5 2.600-2.100 0-2.100-2.200-4.700-4.700-4.700z"/>',
  basura:'<path d="M5 7h14M9.500 7V4.500h5V7M7 7l1 13h8l1-13M10.500 11v5M13.500 11v5"/>',reloj:'<circle cx="12" cy="13.500" r="7"/><path d="M12 9.500v4l2.500 1.500M10 3h4"/>',compra:'<path d="M3 4h2.500l2.200 11h10l2-8H6.300"/><circle cx="9" cy="19" r="1.300"/><circle cx="16.500" cy="19" r="1.300"/>',cena:'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/>',
  agua:'<path d="M12 3.500c3.500 4.200 5.500 7 5.500 10a5.500 5.500 0 01-11 0c0-3 2-5.800 5.500-10z"/>',arena:'<path d="M4 10h16l-1.500 9h-13zM8 10V7.500M12 10V6M16 10V7.500"/>',manana:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/>',
  averia:'<path d="M14 7a4.200 4.200 0 015.500-2.500L16.800 7.200l.3 1.700 1.700.3 2.700-2.700A4.200 4.200 0 0115.500 12L8.300 19.200a2 2 0 01-2.800-2.800L12.700 9.200A4 4 0 0114 7z"/>',nota:'<path d="M6 4h12v16H6zM9 9h6M9 13h6M9 17h3"/>',
  mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0013 0M12 18v3"/>',para:'<rect x="7.500" y="7.500" width="9" height="9" rx="1.500" fill="currentColor"/>',
  salon:'<path d="M5.500 10.500V7.500A2.500 2.500 0 018 5h8a2.500 2.500 0 012.500 2.500v3M3.500 12a1.500 1.500 0 013 0v2h11v-2a1.500 1.500 0 013 0v6h-17zM6 18v1.500M18 18v1.500"/>',cocina:'<path d="M5 10h14v6a3 3 0 01-3 3H8a3 3 0 01-3-3zM2.500 12H5M19 12h2.500M9 7V5M12 7V4M15 7V5"/>',
  cama:'<path d="M3.500 19.500v-7h17v7M3.500 16.500h17M5.500 12.500V7A1.500 1.500 0 017 5.500h10A1.500 1.500 0 0118.500 7v5.500M8.500 12.500v-2.500h7v2.500"/>',bano:'<path d="M3.500 12h17v2a5 5 0 01-5 5h-7a5 5 0 01-5-5zM6.500 12V6a2 2 0 014 0M8 19l-1 2M16 19l1 2"/>',vestidor:'<path d="M12 10V8.500A2.200 2.200 0 109.800 6.300M12 10l-8.300 6a1 1 0 00.6 1.800h15.400a1 1 0 00.6-1.800z"/>',
  puerta:'<path d="M6 20V4h12v16M3.500 20h17M14.500 12v1"/>',mesa:'<path d="M3.500 11h17M5.500 11v8.500M18.500 11v8.500M8.500 8V4.500h7V8zM12 8v3"/>',lavadero:'<path d="M5 3.500h14v17H5zM8 6.500h1"/><circle cx="12" cy="13.500" r="4"/>',terraza:'<path d="M8 15h8l-1 5.500H9zM12 15V9M12 11.500c-3.500 0-5-2-5-5 3 0 5 1.500 5 5zM12 9c0-2.800 1.500-4.500 4.500-4.500 0 3-1.500 4.500-4.500 4.500z"/>'
}).map(([k,p])=>[k,I(p,k==='ok'?3.2:k==='ojo'?3.6:2)]));
const DE={salon:'salon',cocina:'cocina',comedor:'mesa',dormitorio:'cama',vestidor:'vestidor',peques:'cama',bano:'bano',pasillo:'puerta',entrada:'puerta',despacho:'mesa',lavadero:'lavadero',terraza:'terraza'};
const nube='<path d="M7 15h10a4 4 0 00.500-7.960A6 6 0 006 8.200 3.450 3.450 0 007 15z"/>';
const SKY={sol:['sol','<circle cx="12" cy="12" r="4.500"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>'],nubes:['nubes',nube],lluvia:['lluvia',nube+'<path d="M8.500 18l-1 3M12.500 18l-1 3M16.500 18l-1 3"/>'],tormenta:['tormenta',nube+'<path d="M13 15l-3 4h3.500l-2 3.500"/>'],
  nieve:['nieve',nube+'<path d="M8 19v.1M12 21v.1M16 19v.1"/>'],niebla:['niebla','<path d="M4 8h16M6 12h12M4 16h16"/>'],viento:['viento','<path d="M3 9h11a3 3 0 10-3-3M3 13h15a3 3 0 11-3 3M3 17h7"/>']};
const own=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k), cap=t=>t?t[0].toUpperCase()+t.slice(1):t;
const isDay=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&!isNaN(new Date(d+'T12:00'));
const until=d=>-dayDiff(new Date(d+'T12:00')), dayName=d=>{const n=until(d);return n===0?'hoy':n===1?'mañana':'el '+new Date(d+'T12:00').toLocaleDateString('es',{weekday:'long'})};
const hhmm=ts=>new Date(ts).toLocaleTimeString('es',{hour:'2-digit',minute:'2-digit'});
/* ---------- estado y guardado ---------- */
const COLS=['rooms','tasks','shop','timers','log','conf','notes','menu'], S=Object.fromEntries(COLS.map(c=>[c,{}]));
let ready=false, view='inicio', zona=null, hoja='', edit=null, resting=false, food='compra', dia='', diaGym='', tipo='tarea', ideas=[], tape=null; // tape: cambios apuntados para deshacerlos juntos
let pref={auto:true,tema:'auto'};try{pref={...pref,...JSON.parse(localStorage.getItem('panel-pref')||'{}')}}catch{}
const savePref=()=>{try{localStorage.setItem('panel-pref',JSON.stringify(pref))}catch{}};
const save=()=>{try{localStorage.setItem('panel-casa',JSON.stringify(S))}catch{toast('No se ha podido guardar en este aparato.')}};
function put(c,id,o){if(!ready)return false;tape?.push([c,id,S[c][id]]);S[c][id]=o;save();changed();return true}
function del(c,id){if(!ready)return;tape?.push([c,id,S[c][id]]);delete S[c][id];save();changed()}
const record=fn=>{const t=tape=[];try{fn()}finally{tape=null}return()=>{for(const [c,id,o] of t.reverse())o?put(c,id,o):del(c,id)}};
let pend=0;const changed=()=>{if(!pend)pend=setTimeout(()=>{pend=0;render()},0)};
const list=c=>Object.entries(S[c]).map(([id,o])=>({id,...o}));
const open=(id,k)=>list('notes').filter(n=>!n.done&&(id===undefined||n.r===id)&&(!k||n.k===k)).sort((a,b)=>a.at-b.at);
const bins=()=>S.conf.trash?.d||[0,0,0,0,0,0,0];
const fresh=r=>r.dirty?0:clamp(1-(Date.now()-r.at)/(r.every*DAY),0,1);
const st=r=>{const f=fresh(r);return f<=0?'sucia':f<.34?'pronto':'limpia'};
const word={limpia:'Limpia',pronto:'Toca pronto',sucia:'Sucia'};

// casa de ejemplo: medidas en metros desde la esquina de arriba a la izquierda del plano; o = huecos (s lado, p centro, w ancho)
function demo(){
  const n=Date.now(),R=(n_,t,x,z,w,d,every,o,giro)=>({n:n_,t,x,z,w,d,every,at:n,by:'',light:false,dirty:false,o,...(giro?{giro}:{})});
  return{rooms:{
    salon:R('Salón','salon',0,0,4.5,3.5,3,[{s:'n',p:2.5,w:1.2,k:'ventana',y:.8},{s:'s',p:3.2,w:.82,k:'vidriera',g:1}]),
    cocina:R('Cocina','cocina',4.5,0,4,3.5,2,[{s:'n',p:1.4,w:1.1,k:'ventana',y:1},{s:'s',p:.72,w:.78,k:'puerta',g:1}]),
    bano:R('Baño','bano',0,3.5,2.5,1.5,4,[{s:'e',p:.78,w:.7,k:'puerta',g:1,ang:1.5}],1),
    pasillo:R('Pasillo','pasillo',2.5,3.5,6,1.5,3,[{s:'e',p:.75,w:.86,k:'entrada'}],1),
    dormitorio:R('Dormitorio','dormitorio',0,5,4,3.5,7,[{s:'n',p:2.94,w:.76,k:'puerta',g:1},{s:'s',p:2.9,w:1.1,k:'ventana',y:.85}]),
    despacho:R('Despacho','despacho',4,5,2.5,3.5,7,[{s:'n',p:1.1,w:.76,k:'puerta',g:1},{s:'s',p:1.25,w:1.1,k:'ventana',y:.85}],1),
    terraza:R('Terraza','terraza',6.5,5,2,3.5,14,[{s:'n',p:1.35,w:.8,k:'balcon'}])},
  tasks:{},shop:{},timers:{},log:{},conf:{trash:{d:[0,0,0,0,0,0,0]}},notes:{},menu:{}};
}
/* ---------- casa en 3D (motor3d.js y muebles.js) ---------- */
const V=window.Casa3D({rooms:()=>list('rooms'),fresh,labels:()=>rotulos(),pick:id=>{if(id&&view==='zonas'&&!zona)A.zona(id)},
  state:()=>({S:S.rooms,layer:'limpieza',rest:resting,dark:dark(),focus:view==='zonas'&&!resting?zona:null})});
function rotulos(){$('labs').innerHTML=list('rooms').map(r=>`<div class="lab" data-id="${esc(r.id)}"></div>`).join('');rotula()}
function rotula(){for(const el of $('labs').children){const r=S.rooms[el.dataset.id];if(!r)continue;const s=st(r),h=(s==='sucia'?IC.ojo:s==='limpia'?IC.ok:'')+esc(r.n);if(el.dataset.h===h)continue;el.dataset.h=h;el.className='lab '+s;el.innerHTML=h}}
// la maqueta es una sola y se muda a la pantalla que se ve
function coloca(){const h=$(resting?'h-rest':view==='zonas'?'h-zonas':'h-inicio'),s=$('stage');h.classList.toggle('uno',!!zona);if(s.parentNode!==h)h.append(s)}

/* ---------- acciones ---------- */
function go(v){view=v;zona=null;if(hoja)cierra();if(v==='plano'&&!S.rooms[edit])edit=Object.keys(S.rooms)[0]||null;if(v==='entreno')diaGym='';V.reset();changed()}
let tt,vuelve=null;function toast(m,undo,ms){const t=$('toast'),b=t.children[1];t.children[0].textContent=m;b.hidden=!undo;b.onclick=()=>{undo();t.hidden=true};t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,ms||(undo?6000:4000))}
const TIT={oussi:'Oussi',cerebro:'Inteligencia',decir:'Apuntar',nueva:'Añadir',gato:'El gato',tiempo:'El tiempo',basura:'La basura',reloj:'Temporizador',dia:''};
function abre(id){vuelve=hoja?vuelve:document.activeElement;hoja=id;for(const e of $('hoja').querySelectorAll('[data-h]'))e.hidden=e.dataset.h!==id;$('hoja-t').textContent=id==='dia'?diaLargo(dia):TIT[id];
  $('hoja').hidden=$('velo').hidden=false;$('nav').inert=document.querySelector('main').inert=true;$('hoja').querySelector('.dentro').scrollTop=0;render();
  const i={decir:'decir-t',nueva:'n-t'}[id];if(i)$(i).focus();else $('hoja').querySelector('[data-a=cierra]').focus({focusVisible:false})}
function cierra(){hoja='';document.activeElement?.blur();$('hoja').hidden=$('velo').hidden=true;$('nav').inert=document.querySelector('main').inert=false;if(vuelve?.isConnected)vuelve.focus({preventScroll:true,focusVisible:false});vuelve=null;say.ask='';say.clave=say.gemini='';$('clave-t').value=$('gemini-t').value='';O.dejaEnsenar();undoAsk=null;changed()}
function finish(id){const t=S.tasks[id];if(!t)return;const old={...t};
  if(t.done){put('tasks',id,{...t,done:null});return}
  if(put('tasks',id,t.e?{...t,due:dstr(t.e)}:{...t,done:Date.now()}))toast(t.e?`Hecho. Vuelve ${t.e===1?'mañana':'en '+t.e+' días'}`:'Hecho',()=>put('tasks',id,old))}
function markClean(id){const now=Date.now(),l=uid();if(!put('rooms',id,{...S.rooms[id],at:now,dirty:false,by:'Yo'}))return false;put('log',l,{r:id,at:now});for(const x of list('log'))if(now-x.at>60*DAY)del('log',x.id);return true}
function timer(n,m){if(!(m>0))return;sound();put('timers',uid(),{n,end:Date.now()+m*6e4,dur:m*6e4})}
const fecha=(d,o)=>new Date(d+'T12:00').toLocaleDateString('es',o),diaLargo=d=>cap(fecha(d,{weekday:'long',day:'numeric',month:'long'}));
const A={
  ir:go,seccion:id=>{food=id;go('comida')},zona:id=>{zona=id||null;V.reset();for(const e of['zona','zonas'])$(e).scrollTop=0;changed()},hoja:abre,cierra,reposo:()=>reposo(true),
  limpia:id=>{let ok;const n=S.rooms[id].n,u=record(()=>{ok=markClean(id)});if(!ok)return;V.burst(id);toast(n+': limpia',u)},
  sucia:id=>{const o={...S.rooms[id]};if(put('rooms',id,{...o,dirty:true}))toast(o.n+': sucia',()=>put('rooms',id,o))},
  cada:d=>{const id=view==='plano'?edit:zona,r=S.rooms[id];if(r)put('rooms',id,{...r,every:clamp(r.every+ +d,1,90)})},
  sacada:()=>{const o=S.conf.trash,y=o.done===dstr(0);if(put('conf','trash',{...o,done:y?'':dstr(0)})&&!y)toast('Basura sacada',()=>put('conf','trash',o))},
  bolsa:id=>{const d=[...bins()];d[+id]=(d[+id]+1)%BINS.length;put('conf','trash',{...S.conf.trash,d})},
  tarea:finish,quitatarea:id=>{const o=S.tasks[id];del('tasks',id);toast('Tarea borrada',()=>put('tasks',id,o))},
  nota:id=>{const o=S.notes[id];if(put('notes',id,{...o,done:o.done?0:Date.now()})&&!o.done)toast(o.k==='averia'?'Arreglado':'Nota terminada',()=>put('notes',id,o))},quitanota:id=>{const o=S.notes[id];del('notes',id);toast('Borrado',()=>put('notes',id,o))},
  tipo:id=>{tipo=id;changed()},
  compra:id=>{const o=S.shop[id];put('shop',id,{...o,done:!o.done})},quitacompra:id=>{const o=S.shop[id];del('shop',id);toast(o.t+' fuera de la lista',()=>put('shop',id,o))},rapido:id=>addShop(QUICK[+id]),
  despeja:()=>{const d=list('shop').filter(x=>x.done);d.forEach(x=>del('shop',x.id));toast('Lista despejada',()=>d.forEach(({id,...o})=>put('shop',id,o)))},
  comida:id=>{food=id;changed()},
  gato:id=>{const g=gato();put('conf','gato',{...g,done:{...g.done,[id]:today(g.done[id])?0:Date.now()}})},
  tiempo:()=>weather(),guardar:()=>guardarCopia(),traer:()=>$('casa-file').click(),pesos:()=>$('gym-file').click(),
  gym:id=>gymDone(id),diagym:id=>{diaGym=id;changed()},
  deshaz:()=>{undoAsk?.();undoAsk=null;say.ask='Deshecho.';changed()},ejemplo:id=>{$('decir-t').value=EJ[+id];$('decir-t').focus()},
  oussi:()=>{if(!O.ve.clave){abre('oussi');return}O.pregunta()},ouboton:()=>O.boton(),oucierra:()=>O.cierra(),oudeshaz:()=>O.deshaz(),ousi:k=>O.cambia(k),ouaprende:()=>O.aprende(),ouprueba:()=>O.prueba(),ouera:()=>O.era(),oullama:()=>{O.cierra();abre('oussi');O.cambia('oye')},ouquita:()=>O.quitaClave(),quitagemini:()=>O.quitaGemini(),foto:()=>$('foto-file').click(),quitafoto:()=>{ponFoto('');changed()},oupermiso:()=>{try{sessionStorage.setItem('panel-permiso','1')}catch{}location.reload()},
  dia:id=>{dia=id;const m=S.menu[id]||{};$('dia-c').value=m.c||'';$('dia-n').value=m.n||'';$('dia-i').value=(m.i||[]).join(', ');abre('dia')},
  semana:()=>fillWeek(),semanacompra:()=>{let n=0;const u=record(()=>{n=addMany(week().flatMap(d=>S.menu[d]?.i||[]))});n?toast(pl(n,'cosa añadida','cosas añadidas')+' a la compra',u):toast('Ya estaba todo en la compra.')},
  cenar:id=>{const x=ideas[+id],d=freeDay();if(!x)return;const u=record(()=>put('menu',d,plan(d,'n',x.plato,[...x.usa,...x.falta],x.pasos)));toast(`${x.plato}, para cenar ${dayName(d)}`,u)},
  falta:id=>{const x=ideas[+id];let n=0;const u=record(()=>{n=addMany(x?.falta||[])});n?toast(pl(n,'cosa añadida','cosas añadidas')+' a la compra',u):toast('Ya estaba todo en la compra.')},
  pre:id=>timer(...PRE[+id]),quitaaviso:id=>del('timers',id),vale:()=>list('timers').filter(t=>t.end<=Date.now()).forEach(t=>del('timers',t.id)),
  nuevazona:()=>{const R=list('rooms');let p=[0,0];find:for(let z=0;z<=10;z+=.5)for(let x=0;x<=10;x+=.5)if(!R.some(r=>x<r.x+r.w&&x+2.5>r.x&&z<r.z+r.d&&z+2.5>r.z)){p=[x,z];break find}
    const id=uid();if(put('rooms',id,{n:'Zona nueva',t:'despacho',x:p[0],z:p[1],w:2.5,d:2.5,every:7,at:Date.now(),by:'',light:false,dirty:false}))edit=id},
  borrazona:()=>{const id=edit,o=S.rooms[id];if(!o)return;del('rooms',id);edit=Object.keys(S.rooms)[0]||null;toast(o.n+' borrada',()=>{put('rooms',id,o);edit=id})},
  autoreposo:()=>{pref.auto=!pref.auto;savePref();changed()},tema:id=>{pref.tema=id;savePref();changed()}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b){e.preventDefault();A[b.dataset.a](b.dataset.id)}});
$('velo').addEventListener('click',cierra);addEventListener('keydown',e=>{if(e.key==='Escape'){if(O.ve.est!=='cerrado')O.cierra();else if(hoja)cierra()}});
const QUICK=['Leche','Pan','Huevos','Fruta','Papel higiénico','Detergente'],PRE=[['Lavadora',60],['Secadora',90],['Horno',25],['Pasta',10],['Fregado seco',15]],EJ=['He limpiado la cocina','Falta leche y pan','Temporizador de 10 minutos','¿Qué me toca hoy?'];
const addShop=t=>{const e=list('shop').find(x=>x.t.toLowerCase()===t.toLowerCase());if(e){if(e.done)A.compra(e.id);else toast(t+' ya está en la lista');return true}return put('shop',uid(),{t,at:Date.now()})};
const form=(f,i,fn)=>$(f).addEventListener('submit',e=>{e.preventDefault();const v=$(i).value.trim();if(!v){$(i).focus();return}if(fn(v,e)!==false)$(i).value=''});
form('f-compra','compra-t',addShop);
form('f-ciudad','ciudad-t',t=>{setCity(t);weather()});
form('f-nota','nota-t',(t,e)=>put('notes',uid(),{t,r:zona,k:e.submitter?.value||'averia',at:Date.now(),done:0}));
form('f-nueva','n-t',t=>{const r=$('n-z').value,e=+$('n-r').value;tipo==='tarea'?put('tasks',uid(),{t,r,e,due:dstr(0)}):put('notes',uid(),{t,r,k:tipo,at:Date.now(),done:0});cierra();toast({tarea:'Tarea',averia:'Avería',nota:'Nota'}[tipo]+' añadida')});
$('f-aviso').addEventListener('submit',e=>{e.preventDefault();const m=+$('av-m').value;if(!(m>0)){toast('Pon los minutos.');$('av-m').focus();return}timer($('av-n').value.trim()||'Aviso',m);$('av-n').value=$('av-m').value='';document.activeElement?.blur()});
$('ed-n').addEventListener('change',e=>{const r=S.rooms[edit],n=e.target.value.trim();if(r&&n&&n!==r.n)put('rooms',edit,{...r,n})});
$('ed-t').innerHTML=Object.entries(TYPES).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
$('ed-t').addEventListener('change',e=>{const r=S.rooms[edit];if(r)put('rooms',edit,{...(({o,giro,adornos,...q})=>q)(r),t:e.target.value,n:r.n==='Zona nueva'?TYPES[e.target.value]:r.n})});
$('set-ciudad').addEventListener('change',e=>{if(setCity(e.target.value))weather()});
$('set-no').addEventListener('change',e=>put('conf','comida',{pref:e.target.value.trim()}));

/* ---------- gato y menú ---------- */
const CAT=[['manana','Desayuno'],['noche','Cena'],['agua','Agua'],['arena','Arenero']],VET=[['vacuna','Vacuna'],['parasitos','Antiparasitario'],['revision','Revisión']];
const gato=()=>({done:{},fechas:{},...S.conf.gato}),today=ts=>!!ts&&dayDiff(ts)===0;
const catDue=()=>{if(!S.conf.gato)return[];const h=new Date().getHours(),d=gato().done;return CAT.filter(([k])=>!today(d[k])&&(k==='manana'?h>=7:h>=20))};
const vetSoon=()=>VET.map(([k,n])=>[n,gato().fechas[k]]).filter(x=>isDay(x[1])&&until(x[1])<=14).map(([n,d])=>{const u=until(d);return`${n}: ${u<0?'tocaba hace '+pl(-u,'día','días'):u===0?'toca hoy':u===1?'toca mañana':'toca en '+u+' días'}`});
$('vet').innerHTML=VET.map(([k,n])=>`<label>${n}<input type="date" id="vet-${k}"></label>`).join('');
$('vet').addEventListener('change',e=>{const g=gato(),k=e.target.id.slice(4);put('conf','gato',{...g,fechas:{...g.fechas,[k]:e.target.value}})});
const week=()=>[0,1,2,3,4,5,6].map(dstr),freeDay=()=>week().find(d=>!S.menu[d]?.n)||dstr(0);
// cambia un plato del día; los ingredientes viejos solo se quedan si siguen haciendo falta para el otro plato
const plan=(d,k,t,i,p)=>{const m=S.menu[d]||{},otro=m[k==='n'?'c':'n'];return{c:m.c||'',n:m.n||'',[k]:t,i:[...new Set([...(otro?m.i||[]:[]),...i])],p:k==='n'?p||[]:m.p||[]}};
const addMany=L=>{let n=0;for(const x of L){const t=cap(String(x??'').trim().slice(0,60));if(!t)continue;const e=list('shop').find(y=>y.t.toLowerCase()===t.toLowerCase());if(e&&!e.done)continue;const{id,...o}=e||{t,at:Date.now()};put('shop',id||uid(),{...o,done:false});n++}return n};
$('f-dia').addEventListener('submit',e=>{e.preventDefault();const d=dia,o=S.menu[d]||{},c=$('dia-c').value.trim(),n=$('dia-n').value.trim(),i=$('dia-i').value.split(',').map(x=>x.trim()).filter(Boolean);
  for(const k of Object.keys(S.menu))if(k<dstr(-30))del('menu',k);
  if(c||n||i.length)put('menu',d,{c,n,i,p:n===o.n?o.p||[]:[]});else if(S.menu[d])del('menu',d);cierra()});

/* ---------- frases escritas, cenas y tiempo (ayudante.js y tiempo.js) ---------- */
let undoAsk=null,wxTry=0;const run={},say={};
const strs=(L,n=12)=>(Array.isArray(L)?L:[]).filter(x=>typeof x==='string'&&x.trim()).map(x=>x.trim().slice(0,160)).slice(0,n);
const frase=(L,vacio)=>L.length?L.join(', ')+'.':vacio;
const SIN='Aún no tengo el tiempo. Pon tu ciudad en «Ajustes».';
function contexto(){const m=S.menu[dstr(0)]||{},g=gymDay(),x=gymNow(g),t=wxNow(),T=dueTasks(),bad=list('rooms').filter(r=>st(r)==='sucia'),tr=T.map(t=>t.t);
  const ent=x?`${x.n}: ${E.detalle(x.w,x.d).corto}${x.hecho?'. Ya está hecho':''}.`:`${gymEmpty(g)}. ${gymNext(g)}`;
  return{zonas:list('rooms').map(({id,n,t})=>({id,n,t})),tareas:list('tasks').filter(t=>!t.done).map(({id,t})=>({id,t})),entrenos:gymWeek().map(x=>({...x,hoy:x.fecha===dstr(0)})),
    respuestas:{entreno:ent,menu:`Hoy, comida: ${m.c||'sin decidir'}. Cena: ${m.n||'sin decidir'}.`,compra:frase(list('shop').filter(x=>!x.done).map(x=>x.t),'No falta nada.'),limpieza:bad.length?'Piden limpieza: '+frase(bad.map(r=>r.n)):'La casa está limpia.',
      tareas:(x&&!x.hecho?`Entreno: ${x.n}. `:'')+(bad.length?'Limpiar: '+frase(bad.map(r=>r.n))+' ':'')+(tr.length?'Tareas: '+frase(tr):'Tareas: ninguna para hoy.'),tiempo:t?`Hoy, ${t.frase.toLowerCase()}, de ${t.min}° a ${t.max}°, con un ${t.lluvia??0} % de lluvia.${new Date().getHours()<18?' '+dry(t):''}`:SIN,
      manana:t?.manana?`Mañana, ${SKY[t.manana.cielo][0]}, de ${t.manana.min}° a ${t.manana.max}°, con un ${t.manana.lluvia??0} % de lluvia.`:SIN}}}
$('f-decir').addEventListener('submit',e=>{e.preventDefault();const t=$('decir-t').value.trim();if(!t){$('decir-t').focus();return}undoAsk=null;
  const r=Ayudante.entender(t,contexto()),did=[],u=record(()=>act(r.acciones,did));
  if(did.length||r.acciones.length||/[?¿]/.test(t))$('decir-t').value='';if(did.length)undoAsk=u;
  say.ask=[did.length?cap(did.join(', '))+'.':'',r.respuesta||(did.length?'':'Eso ya estaba apuntado.')].filter(Boolean).join(' ');changed()});
function act(L,did){for(const a of(Array.isArray(L)?L:[]).slice(0,25)){if(!a||typeof a!=='object')continue;const z=own(S.rooms,a.zona)?a.zona:'',n=z&&S.rooms[z].n,tx=typeof a.texto==='string'?a.texto.trim().slice(0,80):'',f=isDay(a.fecha)?a.fecha:dstr(0);
  if(a.tipo==='limpia'&&z){if(markClean(z)){V.burst(z);did.push(n+' al día')}}
  else if(a.tipo==='sucia'&&z){put('rooms',z,{...S.rooms[z],dirty:true});did.push(n+' por limpiar')}
  else if(a.tipo==='compra'&&typeof a.producto==='string'&&a.producto.trim()){did.push(addMany([a.producto])?a.producto.trim()+' a la compra':a.producto.trim()+' ya estaba en la compra')}
  else if(a.tipo==='comprado'){const q=a.producto.toLowerCase(),e=list('shop').find(x=>!x.done&&x.t.toLowerCase()===q);if(e){const{id,...o}=e;put('shop',id,{...o,done:true});did.push('comprado: '+o.t)}else did.push(a.producto+' no estaba en la lista')}
  else if(a.tipo==='tarea'&&tx){put('tasks',uid(),{t:cap(tx),r:z,e:[0,1,3,7,14,30].includes(+a.repite)?+a.repite:0,due:f});did.push(`tarea «${tx}» para ${dayName(f)}`)}
  else if(a.tipo==='hecha'&&own(S.tasks,a.tarea)&&!S.tasks[a.tarea].done){const t=S.tasks[a.tarea];put('tasks',a.tarea,t.e?{...t,due:dstr(t.e)}:{...t,done:Date.now()});did.push(`«${t.t}» hecha`)}
  else if((a.tipo==='averia'||a.tipo==='nota')&&tx&&z){put('notes',uid(),{t:cap(tx),r:z,k:a.tipo,at:Date.now(),done:0});did.push(`${a.tipo==='averia'?'avería':'nota'} en ${n}: ${tx}`)}
  else if(a.tipo==='menu'&&tx){const k=a.plato==='comida'?'c':'n',k2=put('menu',f,plan(f,k,cap(tx),strs(a.ingredientes)));if(k2)did.push(`${tx} para ${k==='c'?'comer':'cenar'} ${dayName(f)}`)}
  else if(a.tipo==='aviso'&&+a.minutos>0&&+a.minutos<=1440){const nm=String(a.nombre||'Aviso').slice(0,30);timer(nm,+a.minutos);did.push(`aviso «${nm}» en ${pl(+a.minutos,'minuto','minutos')}`)}
  else if(a.tipo==='gato'&&CAT.some(c=>c[0]===a.que)){const g=gato();put('conf','gato',{...g,done:{...g.done,[a.que]:Date.now()}});did.push(CAT.find(c=>c[0]===a.que)[1].toLowerCase()+' del gato')}
  else if(a.tipo==='entreno'){const x=gymWeek().find(x=>x.id===a.id);if(x&&!x.hecho){put('conf','entreno',{...gymDoc(),hecho:{...gymDoc().hecho,[x.id]:Date.now()}});did.push('entreno hecho: '+x.n)}}}}
/* ---------- Oussi (oussi.js): lo que sabe de la casa, lo que puede apuntar y su pantalla ---------- */
function casaEscrita(){const c=contexto(),r=c.respuestas,g=gymDay(),x=gymNow(g),T=list('tasks').filter(t=>!t.done).slice(0,25),N=open().slice(0,20),b=bins(),q=x&&E.detalle(x.w,x.d),de=(n,L)=>`${n}: ${L.length?L.join('; '):'nada'}.`;
  return[de('Zonas',list('rooms').map(z=>`${z.n} (id ${z.id}), ${word[st(z)].toLowerCase()}, ${aguanta(z).toLowerCase()}`)),de('Tareas abiertas',T.map(t=>`${t.t} (id ${t.id}), para ${t.due<dstr(0)?'antes de hoy':dayName(t.due)}`)),de('Averías y notas',N.map(n=>`${n.k==='averia'?'avería':'nota'} en ${S.rooms[n.r]?.n||'la casa'}: ${n.t}`)),
    'En la lista de la compra: '+r.compra,'Entreno de hoy: '+r.entreno+(q?.filas.length?' Ejercicios: '+q.filas.map(f=>`${f.n} ${f.obj}`).join(', ')+'.':''),de('Entrenos de la semana',c.entrenos.map(e=>`${e.n} (id ${e.id})${e.fecha?', '+dayName(e.fecha):', opcional'}${e.hecho?', hecho':''}`)),
    de('Menú',week().filter(d=>S.menu[d]?.c||S.menu[d]?.n).map(d=>`${dayName(d)}: ${[S.menu[d].c&&'comida '+S.menu[d].c,S.menu[d].n&&'cena '+S.menu[d].n].filter(Boolean).join(', ')}`)),taste()?`No come: ${taste()}.`:'',
    S.conf.gato?de('Al gato hoy le falta',CAT.filter(([k])=>!today(gato().done[k])).map(x=>x[1].toLowerCase())):'',b.some(Boolean)?'Basura por días, de lunes a domingo: '+[1,2,3,4,5,6,0].map(i=>BINS[b[i]][0].toLowerCase()).join(', ')+(bolsaHoy()?hayBolsa()?'. La de hoy está sin sacar.':'. La de hoy ya está sacada.':'.'):'',
    de('Temporizadores',list('timers').map(t=>`${t.n}, quedan ${Math.max(1,Math.ceil((t.end-Date.now())/6e4))} minutos`)),wxNow()?r.tiempo+' '+r.manana:'No hay datos del tiempo.'].filter(Boolean).join('\n').slice(0,6000)}
const deIA=a=>{const t=String(a?.texto||'').trim(),o={tipo:a?.tipo,zona:a?.id,texto:t,fecha:a?.fecha,producto:t.slice(0,60),repite:a?.numero,tarea:a?.id,plato:a?.plato,ingredientes:[],nombre:cap(t)||'Aviso',minutos:Math.round(+a?.numero||0),que:a?.id,id:a?.id};return['compra','comprado'].includes(o.tipo)&&!t?null:o};
function haz(L){const hecho=[],u=record(()=>act(L.map(deIA),hecho));return{hecho,deshacer:hecho.length?u:null}}
// lo mismo que «Apuntar»: vale para lo de casa cuando la IA no responde
function local(t){const r=Ayudante.entender(t,contexto());if(r.acciones.length&&/^[\s¡¿]*(?:expl[ií]c|cu[eé]nta|dime|d[oó]nde|c[oó]mo|qui[eé]n|por qu[eé]|traduc|escrib|h[aá]bla|recomi|busca|calcula)/i.test(t))return null;
  const h=[],u=record(()=>act(r.acciones,h));if(!h.length&&(!r.respuesta||/^No lo he entendido/.test(r.respuesta)))return null;return{dice:[h.length?cap(h.join(', '))+'.':'',r.respuesta].filter(Boolean).join(' '),deshacer:h.length?u:null}}
const O=window.Oussi({casa:casaEscrita,haz,local,cambia:()=>{if(ready)pintaOussi()}});
const ESTADO={abre:'Un momento…',escucha:'Te escucho',piensa:'Pensando…',habla:'',listo:'Toca para hablar'},MANDO={abre:'Cancelar',escucha:'Enviar ya',piensa:'Empezar de nuevo',habla:'Callar y volver a preguntar',listo:'Hablar'};
// el iPhone no vuelve a preguntar hasta que la página se abre de nuevo
const PERMISO='<button class="sec" data-a="oupermiso">Volver a pedirlo</button><p class="nota">Cuando el iPhone pregunte, elige <b>Permitir</b>. Si no pregunta, abre los ajustes del iPhone, entra en <b>Apps → Safari → Micrófono</b> y elige <b>Preguntar</b>. Después cierra el panel del todo y ábrelo otra vez.</p>';
let antes=null,moviendo=0;
function pintaOussi(){const v=O.ve,on=v.est!=='cerrado',p=$('oussi');
  if(on&&p.hidden){antes=document.activeElement;if(hoja)cierra();$('oussi-t').value='';p.hidden=false;$('nav').inert=document.querySelector('main').inert=$('rest').inert=true;$('o-mic').focus({focusVisible:false})}
  else if(!on&&!p.hidden){p.hidden=true;document.activeElement?.blur();$('nav').inert=document.querySelector('main').inert=$('rest').inert=false;if(antes?.isConnected)antes.focus({preventScroll:true,focusVisible:false});antes=null;idle=Date.now()}
  if(on){p.dataset.e=v.est;$('o-est').textContent=ESTADO[v.est]||'';$('o-mic').setAttribute('aria-label',MANDO[v.est]);pon('o-pide',esc(v.pide));pon('o-dice',v.fallo?`<span class="mal">${esc(v.fallo)}</span>`:v.dice?esc(v.dice):v.pide||!['abre','escucha'].includes(v.est)?'':'Pregúntame lo que quieras o dime qué apunto.');p.classList.toggle('largo',v.dice.length>170);$('o-des').hidden=!v.deshacer;pon('o-permiso',v.vetado&&v.fallo?PERMISO:'');$('o-llama').hidden=v.falta!=='apagado'||!['listo','habla'].includes(v.est);const mi=v.est==='habla'?'para':'mic';if($('o-mic').dataset.i!==mi){$('o-mic').dataset.i=mi;$('o-mic').lastElementChild.innerHTML=IC[mi]}}
  const roto=['permiso','micro','toque'].includes(v.falta);$('b-oussi').classList.toggle('mal',roto);$('b-oussi').lastElementChild.textContent=v.atento?'Di «Oussi»':roto?'No te oigo':'Oussi';$('b-oussi').classList.toggle('oye',v.atento);$('b-oussi').setAttribute('aria-label',v.atento?'Oussi, esperando a que lo llames':roto?'Oussi no te oye. Toca para arreglarlo':'Hablar con Oussi');
  pon('r-oye',v.atento?IC.mic+'Di «Oussi»':roto?'Toca la pantalla para que Oussi te oiga':'');$('set-oussi').textContent=!v.clave?'Sin clave':roto?'No te oye':v.oye?'Atento':'Al tocar';
  if(hoja==='oussi'||hoja==='cerebro')HOJAS[hoja]();if(!moviendo&&(v.est==='escucha'||v.ensena))moviendo=requestAnimationFrame(late)}
// el círculo del micrófono crece con tu voz
function late(){const v=O.ve;moviendo=v.est==='escucha'||v.ensena?requestAnimationFrame(late):0;for(const e of[$('o-mic'),$('ou-clase')])e.style.setProperty('--n',(moviendo?v.nivel:0).toFixed(2))}
$('f-oussi').addEventListener('submit',e=>{e.preventDefault();const t=$('oussi-t').value.trim();if(!t){$('oussi-t').focus();return}$('oussi-t').value='';document.activeElement?.blur();O.escribe(t)});
for(const [f,i,o,k,g] of [['f-clave','clave-t','clave-o','clave',false],['f-gemini','gemini-t','gemini-o','gemini',true]])$(f).addEventListener('submit',async e=>{e.preventDefault();const b=e.target.querySelector('button');if(b.disabled)return;b.disabled=true;say[k]='Comprobando la clave…';changed();const m=await O.clave($(i).value,g);b.disabled=false;say[k]=m;if(!m){$(i).value='';document.activeElement?.blur();toast(g?'Ahora contesta '+O.ve.lista:'Oussi ya puede contestar')}changed();$(o).scrollIntoView({block:'nearest'})});
const taste=()=>S.conf.comida?.pref||'';
$('f-idea').addEventListener('submit',e=>{e.preventDefault();const t=$('idea-t').value.trim();if(!t){$('idea-t').focus();return}
  ideas=Ayudante.ideas(t,taste());say.idea=ideas.length?'':`No tengo recetas con eso. Hay ${Ayudante.n} guardadas: prueba con pollo, huevos, pasta o garbanzos.`;document.activeElement?.blur();changed()});
function fillWeek(){const D=week().filter(d=>!S.menu[d]?.n);if(!D.length){toast('Todas las cenas de la semana están puestas.');return}
  const L=Ayudante.semana(D.length,taste(),week().map(d=>S.menu[d]?.n||''));if(!L.length){toast('No me quedan recetas sin lo que no comes.');return}
  const u=record(()=>L.forEach((x,i)=>put('menu',D[i],plan(D[i],'n',x.plato,x.usa,x.pasos))));toast(pl(L.length,'cena puesta','cenas puestas'),u)}
const wx=()=>S.conf.tiempo||{},wxNow=()=>wx().day===dstr(0)?wx().t:null;
function setCity(v){const c=v.replace(/["\n]/g,' ').trim();if(!c||c===wx().city)return false;wxTry=0;say.wx='';return put('conf','tiempo',{city:c})}
// al día siguiente, o cuando lo guardado tiene más de una hora; si falla, espera diez minutos
const wxAuto=()=>{const W=wx();if(ready&&W.city&&navigator.onLine!==false&&(!wxNow()||Date.now()-W.at>36e5)&&Date.now()-wxTry>6e5)weather()};
async function weather(){const W=wx(),city=W.city;if(!city||run.wx)return;run.wx=true;wxTry=Date.now();say.wx='';changed();
  try{const p=W.lat!=null?W:await Tiempo.lugar(city);if(!p){if(city===wx().city)say.wx=`No encuentro «${city}». Escribe otra ciudad.`;return}
    const r=await Tiempo.hoy(p);if(city!==wx().city)return;put('conf','tiempo',{city,lat:p.lat,lon:p.lon,lugar:p.lugar,day:r.dia,at:Date.now(),t:r.t})}
  catch{say.wx='No he podido consultar el tiempo. Lo intento de nuevo en un rato.'}
  finally{delete run.wx;changed();if(city!==wx().city)weather()}}
const wet=t=>['lluvia','tormenta','nieve'].includes(t.cielo)||t.lluvia>=50;
const dry=t=>wet(t)?'Hoy no tiendas fuera.':t.cielo==='niebla'||t.lluvia>20||t.humedad>=80?'Si tiendes fuera, tardará o puede mojarse.':'Buen día para tender fuera.';

/* ---------- entreno (el plan se calcula en entrenos.js) ---------- */
const E=window.Entrenos,gymDoc=()=>S.conf.entreno||{},gymDay=(o=0)=>{E.usar(S.conf.entreno);return E.dia(dstr(o))};
const gymNow=g=>g.items.find(x=>!x.hecho)||g.items.at(-1);
const gymNext=g=>g.sig?`${cap(dayName(g.sig.fecha))}: ${g.sig.n}`:'';
const gymEmpty=g=>g.est==='antes'?`El plan empieza ${dayName(g.sig.fecha)}`:g.est==='fin'?'Plan de 2027 terminado':'Hoy descansas';
const gymWeek=()=>{const g=gymDay();return g.est==='antes'||g.est==='fin'?[]:E.semana(g.w)};
function gymDone(id){gymDay();const w=+id.slice(1,3),x=E.semana(w).find(x=>x.id===id),o=S.conf.entreno;if(!x)return;
  if(x.copia){toast('Ya consta como hecho en tu copia de Entrenos.');return}
  const hecho={...gymDoc().hecho};if(hecho[id])delete hecho[id];else hecho[id]=Date.now();
  if(put('conf','entreno',{...gymDoc(),hecho})&&hecho[id])toast(`Entreno hecho: ${x.n}`,()=>o?put('conf','entreno',o):del('conf','entreno'))}
$('gym-file').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;let c=null;try{if(f.size<2e7)c=E.leer(await f.text())}catch{}e.target.value='';
  if(!c){toast('Ese archivo no es una copia de Entrenos 2027.');return}
  const o=S.conf.entreno;if(put('conf','entreno',{...gymDoc(),...JSON.parse(JSON.stringify(c))}))toast(`Copia traída, con ${pl(c.n,'sesión','sesiones')}`,()=>o?put('conf','entreno',o):del('conf','entreno'))});

/* ---------- plano ---------- */
{let d=null;const svg=$('plan'),pt=e=>{const b=svg.getBoundingClientRect();return[(e.clientX-b.left)/b.width*14-.5,(e.clientY-b.top)/b.height*14-.5]},snap=v=>Math.round(v*2)/2;
svg.addEventListener('pointerdown',e=>{const g=e.target.closest('[data-id]');if(!g||!ready)return;edit=g.dataset.id;const r=S.rooms[edit],[x,y]=pt(e);d={id:edit,x,y,r:{...r},size:!!e.target.dataset.h,moved:false};try{svg.setPointerCapture(e.pointerId)}catch{}render()});
svg.addEventListener('pointermove',e=>{if(!d)return;const [x,y]=pt(e),r=d.r,n={...r};if(d.size){n.w=clamp(snap(r.w+x-d.x),1,13-r.x);n.d=clamp(snap(r.d+y-d.y),1,13-r.z)}else{n.x=clamp(snap(r.x+x-d.x),0,13-r.w);n.z=clamp(snap(r.z+y-d.y),0,13-r.d)}
  const c=S.rooms[d.id];if(c&&(n.x!==c.x||n.z!==c.z||n.w!==c.w||n.d!==c.d)){S.rooms[d.id]={...c,x:n.x,z:n.z,w:n.w,d:n.d};d.moved=true;drawPlan()}});
const end=()=>{if(d?.moved&&S.rooms[d.id]){const q={...S.rooms[d.id]};if(d.size)delete q.o;put('rooms',d.id,q)}d=null};svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end)}
function drawPlan(){const R=list('rooms'),hit=(a,b)=>a!==b&&a.x<b.x+b.w&&b.x<a.x+a.w&&a.z<b.z+b.d&&b.z<a.z+a.d;let bad=false;
  R.sort((a,b)=>(a.id===edit)-(b.id===edit));let g='';for(let i=0;i<=13;i++)g+=`<path d="M${i} 0V13M0 ${i}H13" stroke="var(--linea)" stroke-width=".04"/>`;
  $('plan').innerHTML=g+R.map(r=>{const o=R.some(q=>hit(r,q));bad||=o;const s=r.id===edit,up=r.w<2&&r.d>r.w,fit=Math.min(.56,(up?r.d:r.w)*1.75/Math.max(3,String(r.n).length)),tx=r.x+r.w/2,tz=r.z+r.d/2;
    return`<g data-id="${esc(r.id)}"><rect x="${+r.x}" y="${+r.z}" width="${+r.w}" height="${+r.d}" rx=".18" fill="${s?'#8fc1da':'#d3dfe8'}" class="${o?'bad':s?'s':''}"/><text x="${tx}" y="${tz}"${up?` transform="rotate(-90 ${tx} ${tz})"`:''} style="font-size:${fit}px">${esc(r.n)}</text>${s?`<circle cx="${r.x+r.w}" cy="${r.z+r.d}" r=".32" fill="var(--ink)"/><circle data-h="1" cx="${r.x+r.w}" cy="${r.z+r.d}" r=".85" fill="transparent"/>`:''}</g>`}).join('');$('pisan').hidden=!bad}
/* ---------- pintar la interfaz ---------- */
const sys=matchMedia('(prefers-color-scheme:dark)'),dark=()=>pref.tema==='oscuro'||(pref.tema!=='claro'&&sys.matches);
const pon=(id,h)=>{const e=$(id);if(e.dataset.k!==h){e.dataset.k=h;e.innerHTML=h}};
const dueTasks=()=>list('tasks').filter(t=>!t.done&&t.due<=dstr(0)).sort((a,b)=>a.due<b.due?-1:1);
const sucias=()=>list('rooms').filter(r=>st(r)==='sucia').sort((a,b)=>a.at+a.every*DAY-b.at-b.every*DAY);
const lista=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+(/^h?i/i.test(L.at(-1))?' e ':' y ')+L.at(-1),pocas=(L,n)=>L.length<=n?lista(L):L.slice(0,n).join(', ')+` y ${L.length-n} más`;
const bolsaHoy=()=>bins()[new Date().getDay()],hayBolsa=()=>!!bolsaHoy()&&S.conf.trash?.done!==dstr(0);
const aguanta=r=>{const v=r.at+r.every*DAY,n=dayDiff(v);return r.dirty?'La marcaste como sucia':n>1?`Tocaba hace ${n} días`:n===1?'Tocaba ayer':n===0?(v<=Date.now()?'Tocaba hoy':'Toca hoy'):n===-1?'Toca mañana':`Toca en ${-n} días`};
const CADA={1:'cada día',7:'cada semana',14:'cada 2 semanas',30:'cada mes'},datos=L=>cap(L.filter(Boolean).join(', '));
const icono=(k,c)=>`<span class="ic"${c?` style="--c:${c}"`:''}>${IC[k]||k}</span>`;
const marca=(a,id,y,n)=>`<button class="ok${y?' si':''}" data-a="${a}" data-id="${esc(id)}" aria-pressed="${!!y}" aria-label="${esc(n)}"><i>${IC.ok}</i></button>`;
const quita=(a,id)=>`<button class="quita" data-a="${a}" data-id="${esc(id)}" aria-label="Borrar">${IC.x}</button>`;
// ficha: qué es (n), cómo está (s), si pide algo (viva) y, si se puede completar de un toque, su marca
const ficha=o=>`<div class="ficha${o.viva?' viva':''}${o.hecha?' hecha':''}"><button data-a="${o.a}" data-id="${esc(o.id)}">${icono(o.ic,o.c)}<span><b>${esc(o.n)}</b><small${o.q?` id="${o.q}"`:''}>${esc(o.s)}</small></span></button>${o.m||''}</div>`;
const fila=(ic,c,n,s,extra='',cl='')=>`<div class="fila ${cl}"><div>${icono(ic,c)}<span><b>${esc(n)}</b>${s?`<small>${s}</small>`:''}</span></div>${extra}</div>`;
const filaTarea=t=>fila('tareas',TINTE.tareas,t.t,(t.due<dstr(0)&&!t.done?'<span class="mal">Atrasada</span> ':'')+datos([t.due>dstr(0)?fecha(t.due,{weekday:'long',day:'numeric'}):'',zona?'':esc(S.rooms[t.r]?.n||''),t.e?CADA[t.e]||`cada ${+t.e} días`:'']),quita('quitatarea',t.id)+marca('tarea',t.id,t.done,'Hecha: '+t.t),t.done?'tach':t.due<=dstr(0)?'viva':'');
const filaNota=(n,z)=>fila(n.k==='averia'?'averia':'nota',TINTE[n.k==='averia'?'averia':'nota'],n.t,datos([z&&S.rooms[n.r]?esc(S.rooms[n.r].n):'',ago(n.at)]),quita('quitanota',n.id)+marca('nota',n.id,n.done,(n.k==='averia'?'Arreglado: ':'Terminada: ')+n.t),n.k==='averia'?'viva':'');
const seg=(a,L,v)=>L.map(([k,t])=>`<button data-a="${a}" data-id="${k}" aria-pressed="${k===v}">${t}</button>`).join('');
function opts(id,arr){const s=$(id),v=s.value;pon(id,arr.map(([k,t])=>`<option value="${esc(k)}">${esc(t)}</option>`).join(''));if(arr.some(a=>a[0]===v))s.value=v}
const valor=(id,v)=>{const i=$(id);if(document.activeElement!==i)i.value=v||''};

function resumen(){const L=[],s=sucias(),x=gymDay().items.find(x=>!x.hecho),t=dueTasks().length;
  if(s.length)L.push(s.length===1?'limpiar '+s[0].n:`limpiar ${s.length} zonas`);if(x)L.push('entrenar');if(t)L.push(pl(t,'tarea','tareas'));if(hayBolsa())L.push('sacar la basura');if(catDue().length)L.push('atender al gato');
  return L.length?'Hoy te queda '+(L.length>3?L.slice(0,2).join(', ')+` y ${L.length-2} cosas más`:lista(L)):'Todo hecho por hoy'}
// en el inicio, cuántas cosas quedan; en reposo, cuáles
const quedan=()=>sucias().length+gymDay().items.filter(x=>!x.hecho).length+dueTasks().length+hayBolsa()+(catDue().length>0);
const PINTA={
  inicio(){const g=gymDay(),x=gymNow(g),t=wxNow(),W=wx(),T=dueTasks(),d=catDue(),C=gato(),M=S.menu[dstr(0)]||{},h=new Date().getHours(),noon=M.c&&h<16,q=list('shop').filter(x=>!x.done).sort((a,b)=>a.at-b.at),A_=list('timers').sort((a,b)=>a.end-b.end),R=list('rooms'),s=sucias(),b=bolsaHoy(),vs=vetSoon()[0],av=open(undefined,'averia').length;
    const nq=quedan();$('resumen').textContent=nq?(nq===1?'Te queda 1 cosa hoy':`Te quedan ${nq} cosas hoy`):'Todo hecho por hoy';$('fecha').textContent=diaLargo(dstr(0));
    $('casa-t').textContent=!R.length?'Dibuja tu plano en Ajustes':!s.length?'Todo limpio':s.length>3?`${s.length} zonas por limpiar`:'Por limpiar: '+lista(s.map(r=>r.n));document.querySelector('.casa').classList.toggle('mal',!!s.length);
    pon('fichas',[
      ficha({a:'hoja',id:'tiempo',ic:I(SKY[t?.cielo||'nubes'][1],2),c:TINTE.tiempo,n:t?`${t.ahora??t.max}°`:'Tiempo',s:t?`${cap(SKY[t.cielo][0])}, ${t.min}° a ${t.max}°`:run.wx?'Buscando…':W.city?'Sin datos ahora':'Pon tu ciudad'}),
      x?ficha({a:'ir',id:'entreno',ic:'entreno',c:TINTE.entreno,n:'Entreno',s:x.hecho?x.n+', hecho':x.n,viva:!x.hecho,hecha:x.hecho,m:marca('gym',x.id,x.hecho,'Entreno hecho: '+x.n)}):ficha({a:'ir',id:'entreno',ic:'entreno',c:TINTE.entreno,n:'Entreno',s:gymEmpty(g),hecha:1}),
      ficha({a:'ir',id:'tareas',ic:'tareas',c:TINTE.tareas,n:'Tareas',s:T.length?pocas(T.map(t=>t.t),1):av?pl(av,'avería','averías')+' por arreglar':'Nada para hoy',viva:T.length,hecha:!T.length&&!av}),
      ficha({a:'hoja',id:'gato',ic:'gato',c:TINTE.gato,n:'Gato',s:d.length?'Falta: '+lista(d.map(x=>x[1].toLowerCase())):vs||(CAT.every(([k])=>today(C.done[k]))?'Todo hecho':'Al día'),viva:d.length,hecha:!d.length&&!vs}),
      ficha({a:'seccion',id:'menu',ic:'cena',c:TINTE.cena,n:noon?'Comida':'Cena',s:noon?M.c:M.n||'Sin decidir'}),
      ficha({a:'seccion',id:'compra',ic:'compra',c:TINTE.compra,n:'Compra',s:pocas(q.map((x,i)=>i?x.t[0].toLowerCase()+x.t.slice(1):x.t),2)||'No falta nada',hecha:!q.length}),
      ficha({a:'hoja',id:'basura',ic:'basura',c:TINTE.basura,n:'Basura',s:b?(hayBolsa()?BINS[b][0]:'Ya sacada'):bins().some(Boolean)?'Hoy no toca':'Elige los días',viva:hayBolsa(),hecha:!hayBolsa(),m:b?marca('sacada','',!hayBolsa(),'Basura sacada'):''}),
      ficha({a:'hoja',id:'reloj',ic:'reloj',c:TINTE.reloj,n:A_[0]?A_[0].n:'Temporizador',s:A_[0]?left(A_[0]):'Parado',q:'reloj-q',viva:A_.length,hecha:!A_.length})].join(''))},
  zonas(){const R=list('rooms'),bad=R.filter(r=>st(r)==='sucia').length,r=S.rooms[zona];$('z-volver').hidden=!r;$('zonas').hidden=!!r;$('zona').hidden=!r;
    $('z-t').textContent=r?r.n:'Zonas';$('z-s').textContent=r||!R.length?'':bad?`${R.length-bad} de ${R.length} limpias`:'Todas limpias';
    if(!r){pon('zonas',R.sort((a,b)=>a.at+a.every*DAY*!a.dirty-b.at-b.every*DAY*!b.dirty).sort((a,b)=>(st(b)==='sucia')-(st(a)==='sucia')).map(r=>{const s=st(r),av=open(r.id,'averia').length;
      return`<div class="fila${s==='sucia'?' viva':''}"><button data-a="zona" data-id="${esc(r.id)}">${icono(DE[r.t],`var(--i-${s})`)}<span><b>${esc(r.n)}</b><small>${s==='sucia'?'<span class="mal">Sucia</span>. ':''}${esc(aguanta(r))}${av?`. ${pl(av,'avería','averías')}`:''}</small></span></button>${marca(s==='limpia'?'sucia':'limpia',r.id,s==='limpia',r.n+' limpia')}</div>`}).join('')||'<p class="vacio">Aún no hay zonas. Añádelas en Ajustes, Cambiar el plano.</p>');return}
    const s=st(r),f=fresh(r),N=open(zona),T=list('tasks').filter(t=>t.r===zona&&!t.done);
    pon('zona-a',`<div class="est">${icono(DE[r.t],`var(--i-${s})`)}<span><b>${word[s]}</b><small>${esc(aguanta(r))}. ${r.by?'La limpiaste '+ago(r.at):'Cuenta desde '+ago(r.at)}.</small></span></div>
      <div class="barr" role="img" aria-label="Limpieza al ${Math.round(f*100)} %"><b style="width:${Math.max(3,f*100)}%;--c:var(--i-${s})"></b></div>
      <div class="linea"><button class="ppal" data-a="limpia" data-id="${esc(zona)}">La he limpiado</button>${s==='sucia'?'':`<button data-a="sucia" data-id="${esc(zona)}">Está sucia</button>`}</div>
      <div class="grupo"><div>Limpiar cada ${pl(+r.every,'día','días')}<span class="pasos"><button data-a="cada" data-id="-1" aria-label="Menos días">−</button><button data-a="cada" data-id="1" aria-label="Más días">+</button></span></div></div>`);
    pon('zona-b',N.map(n=>filaNota(n)).join('')+T.map(filaTarea).join(''))},
  tareas(){const T=list('tasks').sort((a,b)=>a.due<b.due?-1:a.due>b.due?1:0),a=dueTasks(),b=T.filter(t=>!t.done&&t.due>dstr(0)),c=T.filter(t=>t.done&&dayDiff(t.done)<1),AV=open(undefined,'averia'),N=open().filter(n=>n.k!=='averia');
    pon('t-hoy','<h2>Para hoy</h2>'+(a.map(filaTarea).join('')||'<p class="vacio">No hay tareas para hoy.</p>')+(c.length?'<h2>Hechas hoy</h2>'+c.map(filaTarea).join(''):''));
    pon('t-mas','<h2 class="pri">Por arreglar</h2>'+(AV.map(n=>filaNota(n,1)).join('')||'<p class="vacio">Nada roto.</p>')+(N.length?'<h2>Notas</h2>'+N.map(n=>filaNota(n,1)).join(''):'')+(b.length?'<h2>Próximos días</h2>'+b.map(filaTarea).join(''):''))},
  entreno(){const g=gymDay(),w=clamp(g.w,1,54),W=E.semana(w),N=W.filter(x=>!x.extra),lun=N[0].fecha,D=[0,1,2,3,4,5,6].map(i=>{const d=new Date(lun+'T12:00');d.setDate(d.getDate()+i);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}),hoy=dstr(0);
    if(!D.includes(diaGym)&&diaGym!=='ex')diaGym=D.includes(hoy)?hoy:lun;$('g-n').textContent=`${N.filter(x=>x.hecho).length} de ${N.length} hechos esta semana`;
    pon('g-dias',D.map((d,i)=>{const x=N.find(x=>x.fecha===d);return`<button data-a="diagym" data-id="${d}" class="${x?x.hecho?'si':'':'no'}${d===hoy?' hoy':''}" aria-pressed="${d===diaGym}" aria-label="${diaLargo(d)}: ${x?esc(x.n)+(x.hecho?', hecho':''):'descanso'}">${'LMXJVSD'[i]}<i>${x?.hecho?IC.ok:+d.slice(8)}</i></button>`}).join(''));
    const ex=W.find(x=>x.extra),x=diaGym==='ex'?ex:N.find(x=>x.fecha===diaGym),q=x&&E.detalle(x.w,x.d);
    pon('g-hoy',(x?`<div class="sesion"><small>${diaGym==='ex'?'Cualquier día':diaGym===hoy?'Hoy':diaLargo(diaGym)}</small><h3>${esc(x.n)}</h3><small>${esc(q.sub)}</small><button class="ppal" data-a="gym" data-id="${x.id}" aria-pressed="${x.hecho}">${x.hecho?'Hecho':'Marcar como hecho'}</button></div>`
      :`<div class="sesion"><small>${diaGym===hoy?'Hoy':diaLargo(diaGym)}</small><h3>Descanso</h3><small>${g.sig&&diaGym===hoy?esc(gymNext(g)):'Este día no hay entreno.'}</small></div>`)
      +(ex&&diaGym!=='ex'?`<div class="lista"><div class="fila" style="margin-top:8px"><button data-a="diagym" data-id="ex">${icono('entreno',TINTE.entreno)}<span><b>${esc(ex.n)}</b><small>Opcional</small></span></button>${marca('gym',ex.id,ex.hecho,ex.n+' hecha')}</div></div>`:''));
    const c=gymDoc().copia,s=!x&&(N.find(x=>x.fecha>diaGym)||g.sig),y=x||s,p=x?q:s&&E.detalle(s.w,s.d),cab=!x&&s?`<h2 class="pri">${cap(dayName(s.fecha))}: ${esc(s.n)}</h2>`:'';pon('g-lista',!y?'<p class="vacio">No quedan entrenos en el plan.</p>':p.filas.length?`${cab}<div class="lista">${p.filas.map(f=>`<div class="ej"><span>${esc(f.n)}${f.nota?`<small>${esc(f.nota)}</small>`:''}</span><span><b>${esc(f.obj)}</b>${f.tag?`<small>${esc(f.tag)}</small>`:''}</span></div>`).join('')}</div><p class="nota">${c?`Pesos según tu copia de ${ago(c)}.`:'Para ver también los pesos, tráelos desde Ajustes.'}</p>`:`${cab}<p class="vacio">${esc(p.por)}</p>`)},
  comida(){pon('c-seg',seg('comida',[['compra','Compra'],['menu','Menú']],food));$('p-compra').hidden=food!=='compra';$('p-menu').hidden=food!=='menu';
    if(food==='compra'){const L=list('shop').sort((a,b)=>(!!a.done-!!b.done)||a.at-b.at);pon('rapido',QUICK.map((q,i)=>`<button data-a="rapido" data-id="${i}">${q}</button>`).join(''));
      pon('compra',L.map(x=>`<div class="fila${x.done?' tach':' viva'}"><div><b>${esc(x.t)}</b></div>${quita('quitacompra',x.id)}${marca('compra',x.id,x.done,x.t+' comprado')}</div>`).join('')+(L.some(x=>x.done)?'<button class="sec" data-a="despeja">Quitar lo comprado</button>':'')||'<p class="vacio">La lista está vacía.</p>');return}
    pon('menu',week().map((d,i)=>{const m=S.menu[d]||{};return`<div class="fila${i?'':' viva'}"><button data-a="dia" data-id="${d}"><span><b>${i?cap(fecha(d,{weekday:'long',day:'numeric'})):'Hoy'}</b><small>${m.c||m.n?[m.c&&'Comida: '+esc(m.c),m.n&&'Cena: '+esc(m.n)].filter(Boolean).join('. '):'Sin decidir'}</small></span></button></div>`}).join('')+'<button class="sec" data-a="semana">Rellenar las cenas</button>'+(week().some(d=>S.menu[d]?.i?.length)?'<button class="sec" data-a="semanacompra">Pasar ingredientes a la compra</button>':''));
    pon('ideas',(say.idea?`<p class="nota">${esc(say.idea)}</p>`:'')+ideas.map((x,i)=>`<div class="idea"><b>${esc(x.plato)}</b><small style="display:block">${x.min} minutos. ${x.falta.length?'Te falta: '+esc(x.falta.join(', ')):'Lo tienes todo'}.</small><details><summary>Cómo se hace</summary><ol>${x.pasos.map(p=>`<li>${esc(p)}</li>`).join('')}</ol></details><div class="chips"><button data-a="cenar" data-id="${i}">Cenar ${dayName(freeDay())}</button>${x.falta.length?`<button data-a="falta" data-id="${i}">Añadir a la compra</button>`:''}</div></div>`).join(''))},
  ajustes(){valor('set-ciudad',wx().city);valor('set-no',taste());$('b-auto').setAttribute('aria-pressed',pref.auto);pon('s-tema',seg('tema',[['auto','Auto'],['claro','Claro'],['oscuro','Oscuro']],pref.tema));
    $('instalar').textContent=instalada?'':'Para instalarla en el iPhone: ábrela en Safari, toca Compartir y luego Añadir a pantalla de inicio.';const c=gymDoc().copia;$('g-copia').textContent=c?`Últimos pesos traídos: ${ago(c)}.`:''},
  plano(){if(!S.rooms[edit])edit=Object.keys(S.rooms)[0]||null;drawPlan();const r=S.rooms[edit];$('edita').hidden=!r;if(r){valor('ed-n',r.n);$('ed-t').value=r.t;$('ed-e').textContent=pl(+r.every,'día','días')}}
};
const HOJAS={
  cerebro(){const v=O.ve,f=v.fallado;$('ce-pasos').hidden=!!v.lista;$('ce-puesta').hidden=!v.lista;$('gemini-o').textContent=say.gemini||'';$('ce-ia').textContent=`Contesta ${v.lista}. Si gasta lo gratis del día, sigue otra IA sin que tengas que hacer nada.`+(v.quien?` La última respuesta es de ${v.quien}.`:'');
    $('ce-fallo').textContent=f?`Último fallo, ${ago(f.at)}: ${f.m}, ${f.c}${f.t?'. '+f.t:''}`:''},
  oussi(){const v=O.ve,n=v.ensena;$('ou-pasos').hidden=v.clave;$('ou-mandos').hidden=!v.clave||!!n;$('ou-clase').hidden=!n;$('clave-o').textContent=say.clave||'';$('ou-ia').textContent=v.lista||'Básica';$('ou-oye').setAttribute('aria-pressed',v.oye);$('ou-casa').setAttribute('aria-pressed',v.casa);$('ou-otra').hidden=$('ou-prueba').hidden=!v.sabe;$('ou-estado').textContent={'':'Te está escuchando. Di «Oussi» y pregúntale.',apagado:'Ahora no contesta cuando lo llamas. Actívalo aquí.',abre:'Abriendo el micrófono…',toque:'Toca la pantalla para que pueda escucharte.'}[v.falta]||'';$('ou-vieja').hidden=!v.cerca;$('ou-sordo').textContent=v.sordo;pon('ou-permiso',v.vetado?PERMISO:'');
    if(n){const c=$('ou-clase'),[t,s]=n.paso<0?['Un momento…','Abriendo el micrófono.']:n.paso<4?['Di «Oussi»',n.paso?'Otra vez, como siempre lo dirás.':'Desde donde sueles estar, con voz normal.']:n.paso===4?['Ahora di «Sí, claro»','Así aprende a distinguirlo.']:n.paso===5?['No ha salido bien','']:n.paso===7?['Di «Oussi»',n.bien?`Te he oído ${n.bien===1?'una vez':n.bien+' veces'}. Prueba desde más lejos.`:'Desde donde lo vayas a llamar, sin tocar el móvil.']:['Listo','Ya puedes llamarlo.'];c.querySelector('strong').textContent=t;c.querySelector('small').textContent=s;c.querySelector('.aviso').textContent=n.mal;[...c.querySelectorAll('li')].forEach((e,i)=>e.classList.toggle('si',n.paso>i&&n.paso!==5));c.querySelector('.puntos').hidden=n.paso===7;$('ou-repite').hidden=n.paso!==5;$('ou-era').hidden=!v.duda}},
  decir(){pon('decir-o',(say.ask?`<p>${esc(say.ask)}</p>`:'')+(undoAsk?'<button data-a="deshaz">Deshacer</button>':''));pon('ejemplos',EJ.map((x,i)=>`<button data-a="ejemplo" data-id="${i}">${x}</button>`).join(''))},
  nueva(){pon('n-seg',seg('tipo',[['tarea','Tarea'],['averia','Avería'],['nota','Nota']],tipo));$('n-rl').hidden=tipo!=='tarea';$('n-t').placeholder={tarea:'¿Qué hay que hacer?',averia:'¿Qué se ha roto?',nota:'¿Qué quieres recordar?'}[tipo];opts('n-z',[['','Ninguna'],...list('rooms').map(r=>[r.id,r.n])])},
  gato(){const g=gato();pon('gato',CAT.map(([k,n],i)=>{const t=g.done[k],y=today(t);return`<div class="ficha${y?' hecha':' viva'}"><button data-a="gato" data-id="${k}" aria-pressed="${y}">${icono(['manana','luna','agua','arena'][i],TINTE.gato)}<span><b>${n}</b><small>${!t?'Sin marcar':y?'Hecho, '+hhmm(t):'Última vez, '+ago(t)}</small></span><span class="ok${y?' si':''}"><i>${IC.ok}</i></span></button></div>`}).join(''));
    pon('vet-o',vetSoon().map(x=>`<p class="aviso">${esc(x)}</p>`).join(''));for(const [k] of VET)valor('vet-'+k,g.fechas[k])},
  tiempo(){const t=wxNow(),W=wx(),m=t?.manana;$('f-ciudad').hidden=W.lat!=null||!!run.wx;
    pon('tiempo',(t?`<div class="cielo">${I(SKY[t.cielo][1],1.8)}<strong>${t.ahora??t.max}°</strong><span><b>${esc(t.frase||cap(SKY[t.cielo][0]))}</b><small style="display:block">De ${t.min}° a ${t.max}°${t.lluvia!=null?`, lluvia ${t.lluvia} %`:''}</small></span></div>${new Date().getHours()<18?`<p>${dry(t)}</p>`:''}${m?`<p>Mañana, ${SKY[m.cielo][0]}, de ${m.min}° a ${m.max}°.</p>`:''}<p class="nota">${esc(W.lugar||W.city)}, a las ${hhmm(W.at)}. La ciudad se cambia en Ajustes.</p>`:run.wx?`<p>Buscando el tiempo en ${esc(W.city)}…</p>`:say.wx?'':W.city?'':'<p>Escribe tu ciudad para ver el tiempo.</p>')+(say.wx?`<p class="aviso">${esc(say.wx)}</p>`:'')+(W.lat!=null&&!run.wx?'<button class="sec" data-a="tiempo">Actualizar</button>':''))},
  basura(){const d=bins(),h=new Date().getDay(),b=d[h];pon('bas-hoy',fila('basura',TINTE.basura,b?'Hoy toca '+BINS[b][0].toLowerCase():'Hoy no toca',b?(hayBolsa()?'Pendiente de sacar':'Ya la has sacado'):'',b?marca('sacada','',!hayBolsa(),'Basura sacada'):''));
    pon('bas',[1,2,3,4,5,6,0].map(i=>{const q=BINS[d[i]]||BINS[0];return`<button data-a="bolsa" data-id="${i}" class="${i===h?'hoy':''}" aria-label="${WD[i]}: ${q[0]}">${WD[i].slice(0,3)}<i${d[i]?` style="--c:${q[1]};--k:${d[i]===2?'#221b00':'#fff'}"`:''}>${q[0]}</i></button>`}).join(''))},
  reloj(){pon('avisos',list('timers').sort((a,b)=>a.end-b.end).map(t=>`<div class="fila viva tm" data-id="${esc(t.id)}"><div>${icono('reloj',TINTE.reloj)}<span><b>${esc(t.n)}</b><small></small></span></div>${quita('quitaaviso',t.id)}</div>`).join(''));pon('pre',PRE.map(([n,m],i)=>`<button data-a="pre" data-id="${i}">${n}, ${m} min</button>`).join(''));cuenta()},
  dia(){const m=S.menu[dia]||{};pon('dia-p',m.p?.length?`<b>Cómo se hace la cena</b><ol>${m.p.map(p=>`<li>${esc(p)}</li>`).join('')}</ol>`:'')}
};
let sig='';
function render(){
  if(zona&&!S.rooms[zona])zona=null;if(edit&&!S.rooms[edit])edit=null;const dk=dark();
  document.body.classList.toggle('noche',dk);document.documentElement.style.colorScheme=dk?'dark':'light';for(const m of document.querySelectorAll('meta[name=theme-color]'))m.content=dk?'#1a2a3b':'#b4cde4';
  const aviso={zonas:sucias().length,tareas:dueTasks().length},en=view==='plano'?'ajustes':view;
  pon('nav',[['inicio','Inicio'],['zonas','Zonas'],['tareas','Tareas'],['entreno','Entreno'],['comida','Comida'],['ajustes','Ajustes']].map(([k,t])=>`<button data-a="ir" data-id="${k}"${k===en?' aria-current="page"':''}><span>${IC[k]}</span>${t}${aviso[k]?`<i aria-label="${aviso[k]} pendientes">${aviso[k]}</i>`:''}</button>`).join(''));
  for(const e of document.querySelectorAll('main>section'))e.hidden=e.dataset.v!==view;
  coloca();PINTA[view]();if(hoja)HOJAS[hoja]();
  if(resting){$('r-que').textContent=resumen();pon('r-info',brief().map(x=>`<li>${esc(x)}</li>`).join(''))}
  const g=list('rooms').map(r=>[r.id,r.t,r.x,r.z,r.w,r.d,JSON.stringify(r.o||0),r.giro,r.adornos?1:0]).join('|');if(g!==sig){sig=g;V.ok?V.build():rotulos()}else V.paint();rotula();V.layout();
}
// lo que cuenta el reloj en reposo, sin repetir el resumen
function brief(){const L=[],t=wxNow(),h=new Date().getHours(),g=gymDay(),x=g.items.find(x=>!x.hecho),m=t?.manana,c=S.menu[dstr(0)]?.n;
  if(t&&h<18)L.push(`De ${t.min}° a ${t.max}°. ${dry(t)}`);else if(m)L.push(`Mañana, ${SKY[m.cielo][0]}, de ${m.min}° a ${m.max}°`);
  if(x)L.push(`Entreno: ${x.n}`);else if(h>=18&&g.sig?.fecha===dstr(1))L.push('Mañana entrenas: '+g.sig.n);
  if(c&&h>=16)L.push('Cena: '+c);return L}
const left=t=>{if(!t)return'';const s=Math.max(0,Math.ceil((t.end-Date.now())/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0')};

/* ---------- reloj, avisos y reposo ---------- */
let min='',idle=Date.now(),quietud=0,au=null,beeps=0,nueva=false; // nueva: hay otra versión lista
function sound(){try{au??=new(window.AudioContext||window.webkitAudioContext)();au.resume()}catch{}}
function beep(){if(!au)return;[0,.18,.36].forEach((d,i)=>{const o=au.createOscillator(),g=au.createGain(),t=au.currentTime+d;o.frequency.value=[660,880,1100][i];g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.17);o.connect(g).connect(au.destination);o.start(t);o.stop(t+.2)})}
function cuenta(){const n=Date.now(),L=list('timers').sort((a,b)=>a.end-b.end);for(const e of document.querySelectorAll('.tm'))if(S.timers[e.dataset.id])e.querySelector('small').textContent='Quedan '+left(S.timers[e.dataset.id]);
  if(L[0]&&$('reloj-q'))$('reloj-q').textContent=left(L[0]);
  const f=L.filter(t=>t.end<=n);$('alarma').hidden=!f.length;if(f.length){$('alarma').children[0].textContent=f.map(t=>t.n).join(' y ')+(f.length>1?' han terminado':' ha terminado');if(beeps++%3===0&&beeps<60)beep()}else beeps=0}
function tick(){const d=new Date(),hm=d.toLocaleTimeString('es',{hour:'2-digit',minute:'2-digit'}),quieto=Date.now()-idle,escribe=/INPUT|SELECT/.test(document.activeElement?.tagName||''),hablando=O.ve.est!=='cerrado'||!!O.ve.ensena;
  if(hablando){if(O.ve.est==='listo'&&!escribe&&Date.now()-quietud>6e4)O.cierra();else if(O.ve.est!=='listo')quietud=Date.now()}else quietud=Date.now();
  if(hm!==min){min=hm;$('hm').textContent=$('r-hm').textContent=hm;$('r-fecha').textContent=diaLargo(dstr(0));
    if(resting){$('rest').firstElementChild.style.transform=`translate(${Math.random()*14-7|0}px,${Math.random()*24-12|0}px)`;$('r-foto').style.transform=`translate(${Math.random()*16-8|0}px,${Math.random()*8|0}px)`;V.turn(.12)}wxAuto();if(ready&&!$('plan').matches(':active'))changed()}
  if((view!=='inicio'||hoja)&&quieto>12e4&&!escribe&&!hablando)go('inicio'); // vuelve solo al inicio
  if(nueva&&!hoja&&!escribe&&!hablando&&quieto>2e3){nueva=false;location.reload()}
  cuenta();if(pref.auto&&!resting&&view==='inicio'&&!hoja&&!hablando&&quieto>18e4)reposo(true)}
// la imagen del reposo se queda en este aparato, sobre negro y a un tamaño razonable
let foto='';try{foto=localStorage.getItem('panel-foto')||''}catch{}
function ponFoto(u){try{if(u)localStorage.setItem('panel-foto',u);else localStorage.removeItem('panel-foto')}catch{toast('No queda sitio para guardar la imagen.');return false}foto=u;pintaFoto();return true}
function pintaFoto(){const i=$('r-foto');i.hidden=!foto;if(foto)i.src=foto;else i.removeAttribute('src');$('rest').classList.toggle('foto',!!foto);$('set-foto').textContent=foto?'Puesta':'Sin poner';$('b-sinfoto').hidden=!foto}
$('foto-file').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const u=URL.createObjectURL(f),i=new Image();
  try{i.src=u;await i.decode();const k=Math.min(1,1500/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas'),g=c.getContext('2d');c.width=Math.round(i.naturalWidth*k);c.height=Math.round(i.naturalHeight*k);g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);if(ponFoto(c.toDataURL('image/jpeg',.9))){reposo(true);toast('Así se verá. Toca para volver')}}
  catch{toast('No puedo abrir esa imagen.')}finally{URL.revokeObjectURL(u)}});
pintaFoto();
function reposo(on){resting=on;idle=Date.now();if(!on)V.reset();$('rest').hidden=!on;render()}
$('rest').addEventListener('click',()=>{reposo(false);wxAuto()});
let lock=null;const awake=async()=>{try{if(!lock||lock.released)lock=await navigator.wakeLock?.request('screen')}catch{}};
for(const e of['pointerdown','keydown'])addEventListener(e,()=>{idle=Date.now();awake()},{passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){awake();tick();changed()}});
sys.addEventListener?.('change',changed);

/* ---------- copia de seguridad ---------- */
async function guardarCopia(){const n=`casa-${dstr(0)}.json`,f=new File([JSON.stringify({app:'panel-casa',v:1,creada:new Date().toISOString(),S})],n,{type:'application/json'});
  try{if(navigator.maxTouchPoints&&navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e?.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);toast('Copia guardada: '+n)}
function leerCopia(txt){let d;try{d=JSON.parse(txt)}catch{return null}if(d?.app!=='panel-casa'||!d.S||typeof d.S!=='object')return null;
  const n={};for(const c of COLS)n[c]=Object.fromEntries(Object.entries(d.S[c]&&typeof d.S[c]==='object'?d.S[c]:{}).filter(([k,o])=>/^[\w-]{1,40}$/.test(k)&&k!=='__proto__'&&o&&typeof o==='object'));
  for(const r of Object.values(n.rooms))if(!['x','z','w','d','every','at'].every(k=>Number.isFinite(r[k]))||!own(TYPES,r.t)||typeof r.n!=='string')return null;
  if(!Object.keys(n.rooms).length)return null;
  // un archivo que solo trae la casa cambia las zonas y deja lo demás como está
  if(d.soloCasa){for(const r of Object.values(n.rooms))r.at=Date.now();return{...JSON.parse(JSON.stringify(S)),rooms:n.rooms,soloCasa:true}}
  return n}
const poner=n=>{for(const c of COLS)S[c]=n[c]||{};zona=edit=null;save();changed()};
$('casa-file').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;let n=null;try{if(f.size<2e7)n=leerCopia(await f.text())}catch{}e.target.value='';
  if(!n){toast('Ese archivo no es una copia de este panel.');return}const old=JSON.parse(JSON.stringify(S));poner(n);go('inicio');toast(n.soloCasa?'Tu casa está cargada':'Copia traída',()=>poner(old))});

/* ---------- arranque ---------- */
const instalada=navigator.standalone||matchMedia('(display-mode:standalone)').matches||matchMedia('(display-mode:fullscreen)').matches;
document.documentElement.classList.toggle('app',!!instalada);
for(const e of document.querySelectorAll('.clase .mic'))e.innerHTML=IC.mic;$('b-oussi').firstElementChild.innerHTML=IC.mic;
for(const [id,h] of [['b-decir',IC.lapiz],['o-x',IC.x],['b-reposo',IC.luna],['b-nueva',IC.mas+'Añadir'],['b-zona',IC.mas+'Zona'],['z-volver',IC.atras],['p-volver',IC.atras],['casa-f',IC.sig]])$(id).innerHTML=h;
function cargar(){let d=null;try{d=JSON.parse(localStorage.getItem('panel-casa'))}catch{}d=d&&d.rooms?d:demo();for(const c of COLS)S[c]=d[c]||{}}
addEventListener('storage',e=>{if(e.key==='panel-casa'){cargar();changed()}});
cargar();ready=true;render();pintaOussi();tick();setInterval(tick,1000);wxAuto();let pedir=null;try{pedir=sessionStorage.getItem('panel-permiso');sessionStorage.removeItem('panel-permiso')}catch{}if(pedir)O.invita();else O.vigila();
navigator.storage?.persist?.().catch(()=>{});
// la versión nueva se descarga entera por detrás; cuando está lista, la pantalla se recarga en cuanto nadie la toca
if('serviceWorker'in navigator&&(location.hostname!=='localhost'||location.search==='?sw')){const w=navigator.serviceWorker,habia=!!w.controller;w.addEventListener('controllerchange',()=>{nueva=habia});w.register('sw.js').then(r=>setInterval(()=>r.update().catch(()=>{}),216e5)).catch(()=>{})}
if(/iPhone|iPad/.test(navigator.userAgent)&&!instalada)toast('Para instalarla: Compartir, Añadir a pantalla de inicio',0,9000);
}

