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
const IC={casa:I('<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'),hoy:I('<path d="M4 6h16v14H4zM4 10.500h16M8 3.500v4M16 3.500v4M8.500 15l2.200 2.200 4.300-4.200"/>'),comida:I('<path d="M6 3v6a2.500 2.500 0 005 0V3M8.500 11.500V21M17.500 21V3c-2.500 1.500-3.500 5-3.500 10h3.500"/>'),
  avisos:I('<path d="M6 17V11a6 6 0 0112 0v6l2 1H4zM10 21h4"/>'),plano:I('<path d="M4 4h16v16H4zM4 12h7M11 4v4M11 12v8M15 12h5"/>'),x:I('<path d="M6 6l12 12M18 6L6 18"/>',3),decir:I('<path d="M4 5h16v11h-8l-5 4v-4H4zM8.500 10.500h7"/>'),reposo:I('<path d="M20 14.500A8.500 8.500 0 019.500 4a8.500 8.500 0 1010.500 10.500z"/>'),
  limpia:I('<path d="M5 12.5l5 5 9-11"/>',3.4),pronto:I('<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',2.8),sucia:I('<path d="M12 4v9M12 19v.5"/>',4),luz:I('<path d="M9 18h6M10 21h4M8 14a6 6 0 118 0z"/>',2.6)};

const nube='<path d="M7 15h10a4 4 0 00.500-7.960A6 6 0 006 8.200 3.450 3.450 0 007 15z"/>';
const SKY={sol:['sol','<circle cx="12" cy="12" r="4.500"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>'],nubes:['nubes',nube],lluvia:['lluvia',nube+'<path d="M8.500 18l-1 3M12.500 18l-1 3M16.500 18l-1 3"/>'],tormenta:['tormenta',nube+'<path d="M13 15l-3 4h3.500l-2 3.500"/>'],
  nieve:['nieve',nube+'<path d="M8 19v.1M12 21v.1M16 19v.1"/>'],niebla:['niebla','<path d="M4 8h16M6 12h12M4 16h16"/>'],viento:['viento','<path d="M3 9h11a3 3 0 10-3-3M3 13h15a3 3 0 11-3 3M3 17h7"/>']};
const own=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k), cap=t=>t?t[0].toUpperCase()+t.slice(1):t;
const isDay=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&!isNaN(new Date(d+'T12:00'));
const until=d=>-dayDiff(new Date(d+'T12:00')), dayName=d=>{const n=until(d);return n===0?'hoy':n===1?'mañana':'el '+new Date(d+'T12:00').toLocaleDateString('es',{weekday:'long'})};
const hhmm=ts=>new Date(ts).toLocaleTimeString('es',{hour:'2-digit',minute:'2-digit'});

/* ---------- estado y guardado ---------- */
const COLS=['rooms','tasks','shop','timers','log','conf','notes','menu'], VIEWS=['casa','hoy','comida','avisos','plano'], S=Object.fromEntries(COLS.map(c=>[c,{}]));
let ready=false, view='casa', sel=null, layer='limpieza', edit=null, resting=false;
const LAND=matchMedia('(orientation:landscape) and (min-width:600px)');
let food='compra', dia='', ideas=[], tape=null; // tape: cambios apuntados para poder deshacerlos juntos
let pref={auto:true};try{pref={...pref,...JSON.parse(localStorage.getItem('panel-pref')||'{}')}}catch{}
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
const V=window.Casa3D({rooms:()=>list('rooms'),fresh,labels:()=>drawLabels(),pick:id=>pick(id),
  state:()=>({S:S.rooms,layer,rest:resting,dark:dark(),focus:view==='casa'&&layer==='limpieza'&&!resting?sel:null})});

function drawLabels(){const box=$('labs');box.innerHTML=list('rooms').map(r=>`<button class="lab" data-id="${esc(r.id)}"></button>`).join('');labelState();if(!V_ok())box.onclick=e=>{const l=e.target.closest('.lab');if(l)pick(l.dataset.id)}}
function V_ok(){return !document.body.classList.contains('nogl')}
function labelState(){for(const el of $('labs').children){const r=S.rooms[el.dataset.id];if(!r)continue;const s=st(r),lu=layer==='luces';
  el.className='lab '+(lu?(r.light?'min':'min off'):s==='limpia'?'min':s)+(sel===el.dataset.id?' sel':'')+(!lu&&open(el.dataset.id,'averia').length?' fix':'');el.style.setProperty('--c',lu?'#ffd98a':`var(--${s})`);
  el.innerHTML=(lu?IC.luz:IC[s])+esc(r.n);el.setAttribute('aria-label',r.n+': '+(lu?(r.light?'luz encendida':'luz apagada'):word[s]+(open(el.dataset.id,'averia').length?', con algo por arreglar':'')))}
  $('stage').classList.toggle('picked',!!sel)}

/* ---------- acciones ---------- */
function pick(id){
  if(!id){if(sel){sel=null;V.reset();changed()}else V.reset();return}
  if(view==='plano'){edit=id;changed();return}
  if(layer==='luces'){const r=S.rooms[id];put('rooms',id,{...r,light:!r.light});return}
  if(view!=='casa')view='casa';sel=sel===id?null:id;V.reset();changed();
}
function go(v,to){view=v;sel=null;if(v!=='casa')layer='limpieza';if(v==='plano'&&!S.rooms[edit])edit=Object.keys(S.rooms)[0]||null;dia='';$('sheet').scrollTop=0;V.reset();changed();if(to)setTimeout(()=>$(to)?.scrollIntoView({block:'start'}),60)}
let tt;function toast(m,undo){const t=$('toast'),b=t.children[1];t.children[0].textContent=m;b.hidden=!undo;b.onclick=()=>{undo();t.hidden=true};t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,undo?6000:4000)}
function finish(id){const t=S.tasks[id];if(!t)return;const old={...t};
  if(t.done){put('tasks',id,{...t,done:null});return}
  if(put('tasks',id,t.e?{...t,due:dstr(t.e)}:{...t,done:Date.now()}))toast(t.e?`Hecho. Vuelve ${t.e===1?'mañana':'en '+t.e+' días'}`:'Hecho',()=>put('tasks',id,old))}
function markClean(id){const now=Date.now(),l=uid();if(!put('rooms',id,{...S.rooms[id],at:now,dirty:false,by:'Yo'}))return false;put('log',l,{r:id,at:now});for(const x of list('log'))if(now-x.at>60*DAY)del('log',x.id);return true}
function timer(n,m){if(!(m>0))return;sound();put('timers',uid(),{n,end:Date.now()+m*6e4,dur:m*6e4})}
const A={
  view:(id,to)=>go(LAND.matches&&view===id&&!to?'casa':id,to),home:()=>go('casa'),layer:id=>{layer=layer===id?'limpieza':id;view='casa';sel=null;V.reset();changed()},
  say:()=>{if(LAND.matches&&view==='hoy')return go('casa');go('hoy');render();$('ask-t').focus()},
  eat:id=>{food=id;go('comida')},
  cleanup:id=>{let ok;const u=record(()=>{ok=markClean(id)});if(ok){V.burst(id);toast(S.rooms[id].n+': limpia',u)}},
  bin:()=>{const o=S.conf.trash;if(put('conf','trash',{...o,done:dstr(0)}))toast('Basura sacada',()=>put('conf','trash',o))},close:()=>pick(null),rest:()=>rest(true),
  alloff:()=>{for(const [id,r] of Object.entries(S.rooms))if(r.light)put('rooms',id,{...r,light:false})},
  clean:()=>{const id=sel;let ok;const undo=record(()=>{ok=markClean(id)});if(!ok)return;V.burst(id);toast(`${S.rooms[id].n}: limpia`,undo)},
  dirty:()=>{const id=sel,old={...S.rooms[id]};if(put('rooms',id,{...old,dirty:true}))toast(`${old.n}: apuntada como sucia`,()=>put('rooms',id,old))},
  every:d=>{const id=view==='plano'?edit:sel,r=S.rooms[id];if(r)put('rooms',id,{...r,every:clamp(r.every+ +d,1,90)})},
  task:finish,taskdel:id=>{const o=S.tasks[id];del('tasks',id);toast('Tarea borrada',()=>put('tasks',id,o))},
  shop:id=>{const o=S.shop[id];put('shop',id,{...o,done:!o.done})},shopdel:id=>{const o=S.shop[id];del('shop',id);toast(o.t+' fuera de la lista',()=>put('shop',id,o))},
  quick:id=>addShop(QUICK[+id]),shoptab:id=>{food=id;dia='';changed()},
  note:id=>{const o=S.notes[id];if(put('notes',id,{...o,done:o.done?0:Date.now()})&&!o.done)toast(o.k==='averia'?'Arreglado':'Nota terminada',()=>put('notes',id,o))},notedel:id=>{const o=S.notes[id];del('notes',id);toast('Borrado',()=>put('notes',id,o))},
  cat:id=>{const g=gato();put('conf','gato',{...g,done:{...g.done,[id]:today(g.done[id])?0:Date.now()}})},
  wx:()=>weather(),guardar:()=>guardarCopia(),traer:()=>$('casa-f').click(),gym:id=>gymDone(id),copia:()=>$('gym-f').click(),askundo:()=>{undoAsk?.();undoAsk=null;say.ask='Deshecho.';changed()},
  day:id=>{dia=id;if(id){const m=S.menu[id]||{};$('day-c').value=m.c||'';$('day-n').value=m.n||'';$('day-i').value=(m.i||[]).join(', ')}$('sheet').scrollTop=0;changed()},
  week:()=>fillWeek(),
  weekshop:()=>{let n=0;const u=record(()=>{n=addMany(week().flatMap(d=>S.menu[d]?.i||[]))});n?toast(pl(n,'cosa añadida','cosas añadidas')+' a la compra',u):toast('Ya estaba todo en la compra.')},
  dine:id=>{const x=ideas[+id],d=freeDay();if(!x)return;const u=record(()=>put('menu',d,plan(d,'n',x.plato,[...x.usa,...x.falta],x.pasos)));toast(`${x.plato}, para cenar ${dayName(d)}`,u)},
  missing:id=>{const x=ideas[+id];let n=0;const u=record(()=>{n=addMany(x?.falta||[])});n?toast(pl(n,'cosa añadida','cosas añadidas')+' a la compra',u):toast('Ya estaba todo en la compra.')},
  shopclear:()=>{const d=list('shop').filter(x=>x.done);d.forEach(x=>del('shop',x.id));toast('Lista despejada',()=>d.forEach(({id,...o})=>put('shop',id,o)))},
  preset:id=>timer(...PRE[+id]),timerdel:id=>del('timers',id),ack:()=>{list('timers').filter(t=>t.end<=Date.now()).forEach(t=>del('timers',t.id))},
  trash:id=>{const d=[...bins()];d[+id]=(d[+id]+1)%BINS.length;put('conf','trash',{...S.conf.trash,d})},
  addroom:()=>{const R=list('rooms');let p=[0,0];find:for(let z=0;z<=10;z+=.5)for(let x=0;x<=10;x+=.5)if(!R.some(r=>x<r.x+r.w&&x+2.5>r.x&&z<r.z+r.d&&z+2.5>r.z)){p=[x,z];break find}
    const id=uid();if(put('rooms',id,{n:'Zona nueva',t:'despacho',x:p[0],z:p[1],w:2.5,d:2.5,every:7,at:Date.now(),by:'',light:false,dirty:false}))edit=id},
  delroom:()=>{const id=edit,o=S.rooms[id];if(!o)return;del('rooms',id);edit=Object.keys(S.rooms)[0]||null;toast(o.n+' borrada',()=>{put('rooms',id,o);edit=id})},
  autorest:()=>{pref.auto=!pref.auto;savePref();changed()},
  demo:()=>{const D=demo();for(const c of COLS)for(const [id,o] of Object.entries(D[c]||{}))put(c,id,o)}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b){e.preventDefault();A[b.dataset.a](b.dataset.id,b.dataset.to)}});
const QUICK=['Leche','Pan','Huevos','Fruta','Papel higiénico','Detergente'],PRE=[['Lavadora',60],['Secadora',90],['Horno',25],['Pasta',10],['Fregado seco',15]];
const addShop=t=>{const e=list('shop').find(x=>x.t.toLowerCase()===t.toLowerCase());if(e){if(e.done)A.shop(e.id);else toast(t+' ya está en la lista');return true}return put('shop',uid(),{t,at:Date.now()})};
const form=(f,i,fn)=>$(f).addEventListener('submit',e=>{e.preventDefault();const v=$(i).value.trim();if(v&&fn(v)!==false)$(i).value=''});
form('f-task','task-t',t=>put('tasks',uid(),{t,r:$('task-r').value,e:+$('task-e').value,due:dstr(0)}));
form('f-shop','shop-t',addShop);
$('f-timer').addEventListener('submit',e=>{e.preventDefault();const m=+$('timer-m').value;if(!(m>0)){toast('Pon los minutos.');$('timer-m').focus();return}timer($('timer-n').value.trim()||'Aviso',m);$('timer-n').value=$('timer-m').value=''});
$('ed-n').addEventListener('change',e=>{const r=S.rooms[edit],n=e.target.value.trim();if(r&&n&&n!==r.n)put('rooms',edit,{...r,n})});
$('ed-t').innerHTML=Object.entries(TYPES).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
$('ed-t').addEventListener('change',e=>{const r=S.rooms[edit];if(r)put('rooms',edit,{...(({o,giro,adornos,...q})=>q)(r),t:e.target.value,n:r.n==='Zona nueva'?TYPES[e.target.value]:r.n})});


/* ---------- gato, notas y menú ---------- */
const CAT=[['manana','Desayuno'],['noche','Cena'],['agua','Agua'],['arena','Arenero']],VET=[['vacuna','Vacuna'],['parasitos','Antiparasitario'],['revision','Revisión']];
const gato=()=>({done:{},fechas:{},...S.conf.gato}),today=ts=>!!ts&&dayDiff(ts)===0;
const catDue=()=>{if(!S.conf.gato)return[];const h=new Date().getHours(),d=gato().done;return CAT.filter(([k])=>!today(d[k])&&(k==='manana'?h>=7:h>=20))};
const vetSoon=()=>VET.map(([k,n])=>[n,gato().fechas[k]]).filter(x=>isDay(x[1])&&until(x[1])<=14).map(([n,d])=>{const u=until(d);return`${n}: ${u<0?'tocaba hace '+pl(-u,'día','días'):u===0?'toca hoy':u===1?'toca mañana':'toca en '+u+' días'}`});
$('vet').innerHTML=VET.map(([k,n])=>`<label class="date">${n}<input type="date" id="vet-${k}"></label>`).join('');
$('vet').addEventListener('change',e=>{const g=gato(),k=e.target.id.slice(4);put('conf','gato',{...g,fechas:{...g.fechas,[k]:e.target.value}})});
$('f-note').addEventListener('submit',e=>{e.preventDefault();const t=$('note-t').value.trim(),k=e.submitter?.value||'averia';if(!t){$('note-t').focus();return}if(put('notes',uid(),{t,r:sel,k,at:Date.now(),done:0}))$('note-t').value=''});
const week=()=>[0,1,2,3,4,5,6].map(dstr),freeDay=()=>week().find(d=>!S.menu[d]?.n)||dstr(0);
// cambia un plato del día; los ingredientes viejos solo se quedan si siguen haciendo falta para el otro plato
const plan=(d,k,t,i,p)=>{const m=S.menu[d]||{},otro=m[k==='n'?'c':'n'];return{c:m.c||'',n:m.n||'',[k]:t,i:[...new Set([...(otro?m.i||[]:[]),...i])],p:k==='n'?p||[]:m.p||[]}};
const addMany=L=>{let n=0;for(const x of L){const t=cap(String(x??'').trim().slice(0,60));if(!t)continue;const e=list('shop').find(y=>y.t.toLowerCase()===t.toLowerCase());if(e&&!e.done)continue;const{id,...o}=e||{t,at:Date.now()};put('shop',id||uid(),{...o,done:false});n++}return n};
$('f-day').addEventListener('submit',e=>{e.preventDefault();const d=dia,o=S.menu[d]||{},c=$('day-c').value.trim(),n=$('day-n').value.trim(),i=$('day-i').value.split(',').map(x=>x.trim()).filter(Boolean);
  for(const k of Object.keys(S.menu))if(k<dstr(-30))del('menu',k);
  if(c||n||i.length)put('menu',d,{c,n,i,p:n===o.n?o.p||[]:[]});else if(S.menu[d])del('menu',d);dia='';document.activeElement?.blur();changed()});
$('set-city').addEventListener('change',e=>{if(setCity(e.target.value))weather()});
$('set-food').addEventListener('change',e=>put('conf','comida',{pref:e.target.value.trim()}));
form('f-city','city-t',t=>{setCity(t);weather()});

/* ---------- órdenes escritas, cenas y tiempo (ayudante.js y tiempo.js) ---------- */
let undoAsk=null,wxTry=0;const run={},say={};
const strs=(L,n=12)=>(Array.isArray(L)?L:[]).filter(x=>typeof x==='string'&&x.trim()).map(x=>x.trim().slice(0,160)).slice(0,n);
const frase=(L,vacio)=>L.length?L.join(', ')+'.':vacio;
const SIN='Aún no tengo el tiempo. Pon tu ciudad en «Mi casa».';
function contexto(){const m=S.menu[dstr(0)]||{},g=gymDay(),x=gymNow(g),t=wxNow(),T=dueTasks(),bad=list('rooms').filter(r=>st(r)==='sucia'),tr=T.map(t=>t.t);
  const ent=x?`${x.n}: ${E.detalle(x.w,x.d).corto}${x.hecho?'. Ya está hecho':''}.`:`${gymEmpty(g)}. ${gymNext(g)}`;
  return{zonas:list('rooms').map(({id,n,t})=>({id,n,t})),tareas:list('tasks').filter(t=>!t.done).map(({id,t})=>({id,t})),entrenos:gymWeek().map(x=>({...x,hoy:x.fecha===dstr(0)})),
    respuestas:{entreno:ent,menu:`Hoy, comida: ${m.c||'sin decidir'}. Cena: ${m.n||'sin decidir'}.`,compra:frase(list('shop').filter(x=>!x.done).map(x=>x.t),'No falta nada.'),limpieza:bad.length?'Piden limpieza: '+frase(bad.map(r=>r.n)):'La casa está limpia.',
      tareas:(x&&!x.hecho?`Entreno: ${x.n}. `:'')+(bad.length?'Limpiar: '+frase(bad.map(r=>r.n))+' ':'')+(tr.length?'Tareas: '+frase(tr):'Tareas: ninguna para hoy.'),tiempo:t?`Hoy, ${t.frase.toLowerCase()}, de ${t.min}° a ${t.max}°, con un ${t.lluvia??0} % de lluvia.${new Date().getHours()<18?' '+dry(t):''}`:SIN,
      manana:t?.manana?`Mañana, ${SKY[t.manana.cielo][0]}, de ${t.manana.min}° a ${t.manana.max}°, con un ${t.manana.lluvia??0} % de lluvia.`:SIN}}}
$('f-ask').addEventListener('submit',e=>{e.preventDefault();const t=$('ask-t').value.trim();if(!t){$('ask-t').focus();return}undoAsk=null;
  const r=Ayudante.entender(t,contexto()),did=[],u=record(()=>act(r.acciones,did));
  if(did.length||r.acciones.length||/[?¿]/.test(t))$('ask-t').value='';if(did.length)undoAsk=u;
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
function wxHTML(){const t=wxNow(),W=wx(),bad=say.wx?`<p style="margin-top:12px">${esc(say.wx)}</p>`:'';
  if(!t)return run.wx?`<p class="meta" style="margin-top:12px">Buscando el tiempo en ${esc(W.city)}…</p>`:bad+(W.lat!=null?`<button class="link" data-a="wx">Buscar el tiempo de hoy en ${esc(W.city)}</button>`:'');
  const m=t.manana;return`<div class="wx">${I(SKY[t.cielo][1],2)}<strong>${+t.max}° <small>${+t.min}°</small></strong><p>${esc(t.frase||cap(SKY[t.cielo][0]))}${t.ahora!=null?`. Ahora, ${+t.ahora}°`:''}</p></div><p style="margin-top:6px">${new Date().getHours()<18?`<b>${dry(t)}</b> `:''}${t.lluvia!=null?`Lluvia: ${+t.lluvia} %.`:''}${m?` Mañana, ${SKY[m.cielo][0]}, de ${+m.min}° a ${+m.max}°.`:''}</p>${bad}<div class="top meta"><span>${esc(W.lugar||W.city)}, a las ${hhmm(W.at)}.</span><button class="link" data-a="wx">${run.wx?'Buscando…':'Actualizar'}</button></div>`}

/* ---------- entreno de hoy (el plan se calcula en entrenos.js) ---------- */
const E=window.Entrenos,gymDoc=()=>S.conf.entreno||{},gymDay=(o=0)=>{E.usar(S.conf.entreno);return E.dia(dstr(o))};
const gymNow=g=>g.items.find(x=>!x.hecho)||g.items.at(-1);
const gymNext=g=>g.sig?`${cap(dayName(g.sig.fecha))}: ${g.sig.n}`:'';
const gymEmpty=g=>g.est==='antes'?`El plan empieza ${dayName(g.sig.fecha)}`:g.est==='fin'?'Plan de 2027 terminado':'Hoy descansas';
const gymWeek=()=>{const g=gymDay();return g.est==='antes'||g.est==='fin'?[]:E.semana(g.w)};
function gymDone(id){gymDay();const w=+id.slice(1,3),x=E.semana(w).find(x=>x.id===id),o=S.conf.entreno;if(!x)return;
  if(x.copia){toast('Ya consta como hecho en tu copia de Entrenos.');return}
  const hecho={...gymDoc().hecho};if(hecho[id])delete hecho[id];else hecho[id]=Date.now();
  if(put('conf','entreno',{...gymDoc(),hecho})&&hecho[id])toast(`Entreno hecho: ${x.n}`,()=>o?put('conf','entreno',o):del('conf','entreno'))}
$('gym-f').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;let c=null;try{if(f.size<2e7)c=E.leer(await f.text())}catch{}e.target.value='';
  if(!c){toast('Ese archivo no es una copia de Entrenos 2027.');return}
  const o=S.conf.entreno;if(put('conf','entreno',{...gymDoc(),...JSON.parse(JSON.stringify(c))}))toast(`Copia traída, con ${pl(c.n,'sesión','sesiones')}`,()=>o?put('conf','entreno',o):del('conf','entreno'))});
function gymHTML(){const g=gymDay(),L=g.items.length?g.items:g.sig?[g.sig]:[];
  const cab=g.items.length?'':`<p style="margin-bottom:12px"><b>${gymEmpty(g)}.</b>${g.sig&&g.est==='descanso'?` Lo siguiente es ${dayName(g.sig.fecha)}:`:''}</p>`;
  $('gym').innerHTML=cab+L.map(x=>{const d=E.detalle(x.w,x.d),hoy=!!g.items.length;return`<div class="gym"><h4>${esc(x.n)}</h4><p class="meta">${esc(d.sub)}</p>${d.por?`<p style="margin-top:6px">${esc(d.por)}</p>`:''}${d.filas.length?`<ul class="ex" style="margin-top:6px">${d.filas.map(f=>`<li><span>${esc(f.n)}${f.nota?`<small>${esc(f.nota)}</small>`:''}</span><b>${esc(f.obj)}</b>${f.tag?`<small>${esc(f.tag)}</small>`:''}</li>`).join('')}</ul>`:''}${hoy?`<button class="alt" data-a="gym" data-id="${x.id}" aria-pressed="${x.hecho}">${x.hecho?'Hecho':'Marcar como hecho'}</button>`:''}</div>`}).join('');
  const W=E.semana(clamp(g.w,1,54)),N=W.filter(x=>!x.extra);$('gym-n').textContent=`${N.filter(x=>x.hecho).length} de ${N.length}`;
  $('gym-w').innerHTML=W.map(x=>`<li><button class="ck${x.hecho?' done':''}" data-a="gym" data-id="${x.id}"><span>${esc(x.n)}<small>${x.extra?'Opcional, cualquier día. '+esc(E.detalle(x.w,x.d).por):cap(new Date(x.fecha+'T12:00').toLocaleDateString('es',{weekday:'long',day:'numeric'}))+'. '+esc(E.detalle(x.w,x.d).corto)}</small></span></button></li>`).join('');
  const c=gymDoc().copia,n=c?dayDiff(c):0;$('gym-c').textContent=c?`Pesos según tu copia ${n?'de '+ago(c):'de hoy'}.${n>=7?' Trae una nueva para tener los pesos al día.':''}`:'Para ver también tus pesos, guarda una copia en tu app de entrenos (Rutina, Tus datos) y tráela.'}
function gymDash(fit){const g=gymDay(),x=gymNow(g),th='<button class="th" data-a="view" data-id="hoy" data-to="h-gym">Entreno</button>',tx=h=>`<button class="tx" data-a="view" data-id="hoy" data-to="h-gym">${h}</button>`;
  if(!x)return th+tx(`<strong>${esc(gymEmpty(g))}</strong><span>${esc(gymNext(g))}</span>`);
  const d=E.detalle(x.w,x.d),ex=x.hecho?[]:d.filas.slice(0,Math.floor((fit-2)*1.4));
  return th+`<button class="ck${x.hecho?' done':''}${x.n.length>18?' lg':''}" data-a="gym" data-id="${x.id}" aria-label="${esc(x.n)}, ${x.hecho?'hecho':'marcar como hecho'}"><span>${esc(x.n)}</span></button>`+tx(`<span>${esc(x.hecho?gymNext(g):d.corto)}</span>${ex.map(f=>`<i>${esc(f.n)}</i>`).join('')}`)}

// lo que cuenta el reloj en reposo
function brief(){const L=[],t=wxNow(),h=new Date().getHours(),g=gymDay(),x=g.items.find(x=>!x.hecho);
  const m=t?.manana;if(t&&h<18)L.push(`De ${t.min}° a ${t.max}°. ${dry(t)}`);else if(m)L.push(`Mañana, ${SKY[m.cielo][0]}, de ${m.min}° a ${m.max}°`);if(x)L.push(`Entreno: ${x.n}. ${E.detalle(x.w,x.d).corto}`);else if(h>=18&&g.sig?.fecha===dstr(1))L.push('Mañana entrenas: '+g.sig.n);else if(g.est==='descanso')L.push('Hoy descansas de entrenar');
  const c=catDue();if(c.length)L.push('Al gato le falta: '+c.map(x=>x[1].toLowerCase()).join(', '));const d=S.menu[dstr(0)]?.n;if(d&&h>=16)L.push('Cena: '+d);const k=dueTasks().length;if(k)L.push(pl(k,'tarea pendiente','tareas pendientes'));return L.slice(0,innerHeight<420?3:4)}

/* ---------- plano ---------- */
{let d=null;const svg=$('plan'),pt=e=>{const b=svg.getBoundingClientRect();return[(e.clientX-b.left)/b.width*14-.5,(e.clientY-b.top)/b.height*14-.5]},snap=v=>Math.round(v*2)/2;
svg.addEventListener('pointerdown',e=>{const g=e.target.closest('[data-id]');if(!g||!ready)return;edit=g.dataset.id;const r=S.rooms[edit],[x,y]=pt(e);d={id:edit,x,y,r:{...r},size:!!e.target.dataset.h,moved:false};try{svg.setPointerCapture(e.pointerId)}catch{}render()});
svg.addEventListener('pointermove',e=>{if(!d)return;const [x,y]=pt(e),r=d.r,n={...r};if(d.size){n.w=clamp(snap(r.w+x-d.x),1,13-r.x);n.d=clamp(snap(r.d+y-d.y),1,13-r.z)}else{n.x=clamp(snap(r.x+x-d.x),0,13-r.w);n.z=clamp(snap(r.z+y-d.y),0,13-r.d)}
  const c=S.rooms[d.id];if(c&&(n.x!==c.x||n.z!==c.z||n.w!==c.w||n.d!==c.d)){S.rooms[d.id]={...c,x:n.x,z:n.z,w:n.w,d:n.d};d.moved=true;drawPlan()}});
const end=()=>{if(d?.moved&&S.rooms[d.id]){const q={...S.rooms[d.id]};if(d.size)delete q.o;put('rooms',d.id,q)}d=null};svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end)}
function drawPlan(){const R=list('rooms'),hit=(a,b)=>a!==b&&a.x<b.x+b.w&&b.x<a.x+a.w&&a.z<b.z+b.d&&b.z<a.z+a.d;let bad=false;
  R.sort((a,b)=>(a.id===edit)-(b.id===edit));let g='';for(let i=0;i<=13;i++)g+=`<path d="M${i} 0V13M0 ${i}H13" stroke="var(--line)" stroke-width=".04"/>`;
  $('plan').innerHTML=g+R.map(r=>{const o=R.some(q=>hit(r,q));bad||=o;const s=r.id===edit,up=r.w<2&&r.d>r.w,fit=Math.min(.56,(up?r.d:r.w)*1.75/Math.max(3,String(r.n).length)),tx=r.x+r.w/2,tz=r.z+r.d/2;
    return`<g data-id="${esc(r.id)}"><rect x="${+r.x}" y="${+r.z}" width="${+r.w}" height="${+r.d}" rx=".18" fill="${s?'#8fc1da':'#d3dfe8'}" class="${o?'bad':s?'s':''}"/><text x="${tx}" y="${tz}"${up?` transform="rotate(-90 ${tx} ${tz})"`:''} style="font-size:${fit}px">${esc(r.n)}</text>${s?`<circle cx="${r.x+r.w}" cy="${r.z+r.d}" r=".32" fill="var(--ink)"/><circle data-h="1" cx="${r.x+r.w}" cy="${r.z+r.d}" r=".85" fill="transparent"/>`:''}</g>`}).join('');$('overlap').hidden=!bad}

/* ---------- pintar la interfaz ---------- */
let sig='';
const dueTasks=()=>list('tasks').filter(t=>!t.done&&t.due<=dstr(0));
function headline(){const R=list('rooms'),bad=R.filter(r=>st(r)==='sucia').sort((a,b)=>(b.at+b.every*DAY<a.at+a.every*DAY?1:-1)),soon=R.filter(r=>st(r)==='pronto');
  const h=!R.length?'Tu casa está vacía':!bad.length?(soon.length?'Todo en orden, de momento':'La casa está limpia'):bad.length===1?`${bad[0].n} pide limpieza`:bad.length===2?`${bad[0].n} y ${bad[1].n} piden limpieza`:`${bad.length} zonas piden limpieza`;
  const t=bins()[new Date().getDay()],f=open(undefined,'averia').length;return[h,R.length?`${R.length-bad.length} de ${R.length} zonas al día${t?`. Hoy se saca: ${BINS[t][0].toLowerCase()}`:''}${f?`. ${pl(f,'avería','averías')} por arreglar`:''}`:'Carga tu casa o dibuja el plano.']}
function dark(){const t=document.documentElement.dataset.theme;return layer==='luces'||t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme:dark)').matches)}
const taskRow=t=>`<li><button class="ck${t.done?' done':''}" data-a="task" data-id="${esc(t.id)}"><span>${esc(t.t)}<small>${t.due<dstr(0)&&!t.done?'<b class="late">Atrasada</b>, ':''}${[S.rooms[t.r]?.n,t.e?(+t.e===1?'cada día':'cada '+(+t.e)+' días'):'',t.due>dstr(0)?'toca el '+new Date(t.due+'T12:00').toLocaleDateString('es',{weekday:'short',day:'numeric',month:'short'}):''].filter(Boolean).map(esc).join(', ')}</small></span></button><button class="del" data-a="taskdel" data-id="${esc(t.id)}" aria-label="Borrar tarea">${IC.x}</button></li>`;
const noteRow=(n,z)=>`<li><button class="ck${n.done?' done':''}" data-a="note" data-id="${esc(n.id)}"><span>${esc(n.t)}<small>${[z?S.rooms[n.r]?.n:'',n.k==='averia'?'avería':'nota','apuntada '+ago(n.at)].filter(Boolean).map((x,i)=>esc(i?x:cap(x))).join(', ')}</small></span></button><button class="del" data-a="notedel" data-id="${esc(n.id)}" aria-label="Borrar">${IC.x}</button></li>`;
const told=k=>say[k]?`<p style="margin-top:8px">${esc(say[k])}</p>`:'';
function opts(id,arr){const s=$(id),v=s.value,h=arr.map(([k,t])=>`<option value="${esc(k)}">${esc(t)}</option>`).join('');if(s.dataset.h!==h){s.dataset.h=h;s.innerHTML=h;if(arr.some(a=>a[0]===v))s.value=v}}
function render(){
  if(sel&&!S.rooms[sel])sel=null;if(edit&&!S.rooms[edit])edit=null;
  document.body.classList.toggle('night',dark());document.documentElement.style.colorScheme=dark()?'dark':'light';
  const lit=list('rooms').filter(r=>r.light).length,[h,s]=headline(),lu=layer==='luces';
  if(ready||list('rooms').length){$('head').textContent=lu?(lit?pl(lit,'luz encendida','luces encendidas'):'Todo apagado'):h;$('sub').textContent=lu?'Toca una zona para encenderla. Es una simulación: aún no hay bombillas conectadas.':s;$('r-head').textContent=h}
  const tw=wxNow();$('temp').textContent=tw?`${tw.min}° a ${tw.max}°`:'';if(resting)$('r-info').innerHTML=brief().map(x=>`<li>${esc(x)}</li>`).join('');
  $('empty').hidden=!ready||!!list('rooms').length||view!=='casa';
  const due=dueTasks().length+catDue().length+gymDay().items.filter(x=>!x.hecho).length,sh=list('shop').filter(x=>!x.done).length,tm=list('timers').length;
  const land=LAND.matches,tq=list('timers').sort((a,b)=>a.end-b.end)[0];
  $('nav').innerHTML=(land?[['say','','decir','Decir',0,view==='hoy'],['view','avisos','avisos',tq?'':'Avisos',tm>1?tm:0,view==='avisos'],['layer','luces','luz','Luces',lit,lu],['rest','','reposo','Reposo'],['view','plano','plano','Mi casa',0,view==='plano']]
    :[['casa','Casa'],['hoy','Hoy',due],['comida','Comida',sh],['avisos','Avisos',tm],['plano','Mi casa']].map(([k,t,n])=>['view',k,k,t,n,view===k])).map(([a,k,ic,t,n,on])=>`<button data-a="${a}" data-id="${k}" aria-current="${!!on}"${t?'':' aria-label="Avisos"'}>${IC[ic]}${t||`<span id="nav-t">${left(tq)}</span>`}${n?`<i>${n}</i>`:''}</button>`).join('');
  const dash=land&&view==='casa'&&!sel&&!resting&&!!list('rooms').length;$('dash').hidden=!dash;document.body.classList.toggle('dash',dash);if(dash)drawDash(lu?$('head').textContent:h);
  document.querySelectorAll('#layers [data-a=layer]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===layer));$('b-off').hidden=!lu||!lit;$('b-rest').hidden=lu;
  const v=view==='casa'?(sel?'room':''):view,sheet=$('sheet');sheet.hidden=!v;sheet.className=v&&v!=='room'?'big':'';document.body.classList.toggle('side',!!v);document.body.classList.toggle('tabs',!!v&&v!=='room');$('layers').hidden=!!v||!list('rooms').length;$('back').hidden=v==='room';
  sheet.querySelectorAll('[data-v]').forEach(e=>e.hidden=e.dataset.v!==v);
  if(v==='room'){const r=S.rooms[sel],k=st(r),f=fresh(r),d=(r.at+r.every*DAY-Date.now())/DAY,T=list('tasks').filter(t=>t.r===sel&&!t.done).sort((a,b)=>a.due<b.due?-1:1);
    const N=open(sel);const when=r.dirty?'La apuntaste como sucia':d<=0?(d>-1?'Tocaba hoy':d>-2?'Tocaba ayer':`Tocaba hace ${pl(Math.floor(-d),'día','días')}`):d<1?'Aguanta hasta mañana':`Aguanta ${pl(Math.round(d),'día','días')} más`;
    $('room').innerHTML=`<div class="top"><h2>${esc(r.n)} <span class="tag ${k}" style="--c:var(--${k})">${word[k]}</span></h2><button class="x" data-a="close" aria-label="Cerrar">${IC.x}</button></div>
    <div class="bar" role="img" aria-label="Limpieza al ${Math.round(f*100)} %"><b style="width:${Math.max(3,f*100)}%;--c:var(--${k})"></b></div>
    <p>${when}. <span class="meta">${r.by?'La limpiaste '+ago(r.at):'Cuenta desde '+ago(r.at)}.</span></p>
    <div class="row"><button class="go" data-a="clean">Ya está limpia</button><button class="alt" data-a="dirty"${r.dirty?' disabled style="opacity:.5"':''}>Se ha ensuciado</button></div>
    <div class="step"><span>Limpiar cada <b>${pl(+r.every,'día','días')}</b></span><span><button data-a="every" data-id="-1" aria-label="Menos días">−</button> <button data-a="every" data-id="1" aria-label="Más días">+</button></span></div>
    ${T.length||N.length?`<ul>${N.map(n=>noteRow(n)).join('')}${T.slice(0,2).map(taskRow).join('')}</ul>`:''}`}
  if(v==='hoy'){$('ask-o').innerHTML=told('ask')+(undoAsk?'<button class="link" data-a="askundo">Deshacer</button>':'');
    $('wx').innerHTML=wxHTML();$('f-city').hidden=wx().lat!=null||!!run.wx;gymHTML();
    const g=gato();$('cat').innerHTML=CAT.map(([k,n])=>{const t=g.done[k];return`<button data-a="cat" data-id="${k}" aria-pressed="${today(t)}">${n}<small>${!t?'Sin marcar':today(t)?'Hecho a las '+hhmm(t):'Última vez, '+ago(t)}</small></button>`}).join('');
    $('vet-o').innerHTML=vetSoon().map(x=>`<p style="margin-top:8px"><b>${esc(x)}</b></p>`).join('');for(const [k] of VET){const i=$('vet-'+k);if(document.activeElement!==i)i.value=g.fechas[k]||''}
    opts('task-r',[['','Sin zona'],...list('rooms').map(r=>[r.id,r.n])]);const F=open();
    const T=list('tasks').sort((a,b)=>a.due<b.due?-1:a.due>b.due?1:0),a=T.filter(t=>!t.done&&t.due<=dstr(0)),b=T.filter(t=>!t.done&&t.due>dstr(0)),c=T.filter(t=>t.done&&dayDiff(t.done)<1);
    $('tasks').innerHTML=(a.length?`<ul>${a.map(taskRow).join('')}</ul>`:'<p class="meta" style="margin-top:10px">Para hoy no queda ninguna.</p>')+(F.length?`<h3>Averías y notas</h3><ul>${F.map(n=>noteRow(n,1)).join('')}</ul>`:'')+(b.length?`<h3>Próximos días</h3><ul>${b.map(taskRow).join('')}</ul>`:'')+(c.length?`<h3>Hechas hoy</h3><ul>${c.map(taskRow).join('')}</ul>`:'');
    const k=list('log').filter(l=>Date.now()-l.at<7*DAY).length;$('score').textContent=k?`En los últimos 7 días has limpiado ${pl(k,'zona','zonas')}.`:''}
  if(v==='comida'){$('food').innerHTML=[['compra','Compra'],['menu','Menú']].map(([k,t])=>`<button data-a="shoptab" data-id="${k}" aria-pressed="${k===food}">${t}</button>`).join('');
    $('p-compra').hidden=food!=='compra';$('p-menu').hidden=food!=='menu'||!!dia;$('f-day').hidden=food!=='menu'||!dia;
    $('days').innerHTML=week().map((d,i)=>{const m=S.menu[d]||{};return`<button class="day" data-a="day" data-id="${d}"><b>${i?cap(new Date(d+'T12:00').toLocaleDateString('es',{weekday:'long'})):'Hoy'}</b><span>${m.c||m.n?[m.c&&'Comida: '+esc(m.c),m.n&&'Cena: '+esc(m.n)].filter(Boolean).join('<br>'):'<span class="meta">Sin decidir</span>'}</span></button>`}).join('');
    $('b-week').hidden=!week().some(d=>S.menu[d]?.i?.length);$('idea-o').innerHTML=told('idea');
    const k=ideas.map(x=>x.plato).join('|')+freeDay();if($('ideas').dataset.k!==k){$('ideas').dataset.k=k;$('ideas').innerHTML=ideas.map((x,i)=>`<div class="idea"><h4>${esc(x.plato)}</h4><p class="meta">${x.min?x.min+' minutos. ':''}${x.falta.length?'Te falta: '+esc(x.falta.join(', '))+'.':'Lo tienes todo.'}</p>${x.pasos.length?`<details><summary>Cómo se hace</summary><ol>${x.pasos.map(p=>`<li>${esc(p)}</li>`).join('')}</ol></details>`:''}<div class="chips"><button data-a="dine" data-id="${i}">Cenar ${dayName(freeDay())}</button>${x.falta.length?`<button data-a="missing" data-id="${i}">Añadir a la compra</button>`:''}</div></div>`).join('')}
    if(dia){const m=S.menu[dia]||{};$('day-h').textContent=cap(new Date(dia+'T12:00').toLocaleDateString('es',{weekday:'long',day:'numeric',month:'long'}));$('day-p').innerHTML=m.p?.length?`<p><b>Cómo se hace la cena</b></p><ol>${m.p.map(p=>`<li>${esc(p)}</li>`).join('')}</ol>`:''}
    const L=list('shop').sort((a,b)=>(!!a.done-!!b.done)||a.at-b.at);$('quick').innerHTML=QUICK.map((q,i)=>`<button data-a="quick" data-id="${i}">${q}</button>`).join('');
    $('shop').innerHTML=L.map(x=>`<li><button class="ck${x.done?' done':''}" data-a="shop" data-id="${esc(x.id)}"><span>${esc(x.t)}</span></button><button class="del" data-a="shopdel" data-id="${esc(x.id)}" aria-label="Quitar">${IC.x}</button></li>`).join('')||'<li class="meta">No falta nada.</li>';$('b-clear').hidden=!L.some(x=>x.done)}
  if(v==='avisos'){const L=list('timers').sort((a,b)=>a.end-b.end);$('timers').innerHTML=L.map(t=>`<div class="tm" data-id="${esc(t.id)}"><span>${esc(t.n)}</span><strong></strong><button class="del" data-a="timerdel" data-id="${esc(t.id)}" aria-label="Quitar">${IC.x}</button><div class="bar"><b></b></div></div>`).join('')||'<p class="meta" style="margin-top:6px">No hay ningún temporizador en marcha.</p>';
    $('presets').innerHTML=PRE.map(([n,m],i)=>`<button data-a="preset" data-id="${i}">${n}, ${m} min</button>`).join('');
    const d=bins(),t=new Date().getDay();$('trash').innerHTML=[1,2,3,4,5,6,0].map(i=>`<button data-a="trash" data-id="${i}" class="${i===t?'now':''}" style="--c:${(BINS[d[i]]||BINS[0])[1]}">${WD[i].slice(0,3)} <span>${(BINS[d[i]]||BINS[0])[0]}</span></button>`).join('');tickTimers()}
  if(v==='plano'){if(!S.rooms[edit])edit=Object.keys(S.rooms)[0]||null;drawPlan();const r=S.rooms[edit];$('edit').hidden=!r;if(r){if(document.activeElement!==$('ed-n'))$('ed-n').value=r.n;$('ed-t').value=r.t;$('ed-e').textContent=pl(+r.every,'día','días')}
    for(const [i,v] of [['set-city',wx().city],['set-food',S.conf.comida?.pref]])if(document.activeElement!==$(i))$(i).value=v||'';$('b-auto').setAttribute('aria-pressed',pref.auto);
    $('where').textContent='Los datos se guardan solo en este aparato. Guarda una copia de vez en cuando por si cambias de móvil o borras la app.'}
  const g=list('rooms').map(r=>[r.id,r.t,r.x,r.z,r.w,r.d,JSON.stringify(r.o||0),r.giro,r.adornos?1:0]).join('|');if(g!==sig){sig=g;V.ok?V.build():drawLabels()}else {V.paint()}labelState();
  V.layout();
}

/* ---------- inicio en horizontal ---------- */
function todo(){const L=[],t=bins()[new Date().getDay()];if(t&&S.conf.trash.done!==dstr(0))L.push(['bin','','Sacar: '+BINS[t][0].toLowerCase()]);
  dueTasks().sort((a,b)=>a.due<b.due?-1:1).forEach(x=>L.push(['task',x.id,x.t]));
  list('rooms').filter(r=>st(r)==='sucia').sort((a,b)=>a.at+a.every*DAY-b.at-b.every*DAY).forEach(r=>L.push(['cleanup',r.id,'Limpiar '+r.n]));
  open(undefined,'averia').forEach(n=>L.push(['note',n.id,n.t]));return L}
const few=L=>L.length<4?L.join(', '):L.slice(0,3).join(', ')+' y '+(L.length-3)+' más';
function drawDash(h){const d=new Date(),t=wxNow(),fit=clamp(Math.floor((innerHeight*.42-48)/44),2,7),wb=$('d-wx');
  $('d-hm').textContent=min;$('d-date').textContent=cap(d.toLocaleDateString('es',innerWidth<1200?{weekday:'short',day:'numeric',month:'short'}:{weekday:'long',day:'numeric',month:'long'}));$('d-head').textContent=h;
  wb.dataset.a=!t&&wx().lat!=null?'wx':'view';wb.dataset.id='hoy';wb.setAttribute('aria-label',t?`Tiempo: ${SKY[t.cielo][0]}, de ${t.min} a ${t.max} grados`:'Ver el tiempo');wb.innerHTML=t?`${I(SKY[t.cielo][1],2)}<span>${+t.max}° <small>${+t.min}°</small></span>`:`${I(SKY.nubes[1],2)}<small>${run.wx?'Buscando':'Ver tiempo'}</small>`;
  $('d-gym').innerHTML=gymDash(fit);
  const L=todo();$('d-do').innerHTML=`<button class="th" data-a="view" data-id="hoy" data-to="h-task">Por hacer${L.length?`<b>${L.length}</b>`:''}</button>`+(L.slice(0,fit).map(([k,id,x])=>`<button class="ck" data-a="${k}" data-id="${esc(id)}"><span>${esc(x)}</span></button>`).join('')||'<p>Nada pendiente</p>');
  const g=gato().done,vs=vetSoon()[0];$('d-cat').innerHTML=`<button class="th" data-a="view" data-id="hoy" data-to="h-cat">${vs?esc(vs):'El gato'}</button><div>${CAT.map(([k,x])=>`<button data-a="cat" data-id="${k}" aria-pressed="${today(g[k])}">${x}${today(g[k])?IC.limpia:''}</button>`).join('')}</div>`;
  const M=S.menu[dstr(0)]||{},noon=M.c&&d.getHours()<16,q=list('shop').filter(x=>!x.done).sort((a,b)=>a.at-b.at).map((x,i)=>i?x.t[0].toLowerCase()+x.t.slice(1):x.t);
  $('d-eat').innerHTML=`<button data-a="eat" data-id="menu"><small>${noon?'Para comer':'Para cenar'}</small><b>${esc(noon?M.c:M.n||'Sin decidir')}</b></button><button data-a="eat" data-id="compra"><small>Compra${q.length?', '+q.length:''}</small><b>${esc(few(q))||'No falta nada'}</b></button>`}
const left=t=>{if(!t)return'';const s=Math.max(0,Math.ceil((t.end-Date.now())/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0')};

/* ---------- reloj, avisos y reposo ---------- */
let min='',idle=Date.now(),au=null,beeps=0;
function sound(){try{au??=new(window.AudioContext||window.webkitAudioContext)();au.resume()}catch{}}
function beep(){if(!au)return;[0,.18,.36].forEach((d,i)=>{const o=au.createOscillator(),g=au.createGain(),t=au.currentTime+d;o.frequency.value=[660,880,1100][i];g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.17);o.connect(g).connect(au.destination);o.start(t);o.stop(t+.2)})}
function tickTimers(){const n=Date.now();for(const e of $('timers').querySelectorAll('.tm')){const t=S.timers[e.dataset.id];if(!t)continue;e.querySelector('strong').textContent=left(t);e.querySelector('.bar b').style.width=clamp((1-(t.end-n)/t.dur)*100,0,100)+'%'}
  if($('nav-t'))$('nav-t').textContent=left(list('timers').sort((a,b)=>a.end-b.end)[0]);
  const f=list('timers').filter(t=>t.end<=n);$('alarm').hidden=!f.length;if(f.length){$('alarm').children[0].textContent=f.map(t=>t.n).join(' y ')+(f.length>1?' han terminado':' ha terminado');if(beeps++%3===0&&beeps<60)beep()}else beeps=0}
function tick(){const d=new Date(),hm=d.toLocaleTimeString('es',{hour:'2-digit',minute:'2-digit'});
  if(hm!==min){min=hm;$('hm').textContent=$('r-hm').textContent=hm;$('date').textContent=d.toLocaleDateString('es',{weekday:'short',day:'numeric',month:'short'});const l=d.toLocaleDateString('es',{weekday:'long',day:'numeric',month:'long'});$('r-date').textContent=l[0].toUpperCase()+l.slice(1);
    if(hm==='04:00'&&resting&&navigator.onLine!==false&&!list('timers').length)location.reload(); // de madrugada, por si hay versión nueva
    if(resting){$('rest').style.transform=`translate(${Math.random()*16-8|0}px,${Math.random()*28-8|0}px)`;V.turn(.12)}wxAuto();if(ready&&!$('plan').matches(':active'))changed()}
  if(view!=='casa'&&Date.now()-idle>12e4&&!/INPUT|SELECT/.test(document.activeElement?.tagName||''))go('casa'); // vuelve solo al inicio
  tickTimers();if(pref.auto&&!resting&&view==='casa'&&Date.now()-idle>18e4)rest(true)}
function rest(on){resting=on;idle=Date.now();if(on){sel=null;layer='limpieza'}else V.reset();$('rest').hidden=!on;document.body.classList.toggle('rest',on);render()}
$('rest').addEventListener('click',()=>{rest(false);wxAuto()});
let lock=null;const awake=async()=>{try{if(!lock||lock.released)lock=await navigator.wakeLock?.request('screen')}catch{}};
for(const e of['pointerdown','keydown'])addEventListener(e,()=>{idle=Date.now();awake()},{passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){awake();tick();changed()}});
matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change',changed);
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(changed,150)});
LAND.addEventListener?.('change',()=>{changed();setTimeout(()=>V.layout(),60)});
const themeObs=new MutationObserver(changed);themeObs.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
document.fonts?.ready.then(()=>V.layout());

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
const poner=n=>{for(const c of COLS)S[c]=n[c]||{};sel=edit=null;save();changed()};
$('casa-f').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;let n=null;try{if(f.size<2e7)n=leerCopia(await f.text())}catch{}e.target.value='';
  if(!n){toast('Ese archivo no es una copia de este panel.');return}const old=JSON.parse(JSON.stringify(S));poner(n);go('casa');toast(n.soloCasa?'Tu casa está cargada':'Copia traída',()=>poner(old))});

/* ---------- arranque ---------- */
function cargar(){let d=null;try{d=JSON.parse(localStorage.getItem('panel-casa'))}catch{}d=d&&d.rooms?d:demo();for(const c of COLS)S[c]=d[c]||{}}
addEventListener('storage',e=>{if(e.key==='panel-casa'){cargar();changed()}});
cargar();ready=true;render();tick();setInterval(tick,1000);wxAuto();
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
const instalada=navigator.standalone||matchMedia('(display-mode:standalone)').matches||matchMedia('(display-mode:fullscreen)').matches;
if(/iPhone|iPad/.test(navigator.userAgent)&&!instalada){toast('Para instalarla: Compartir, Añadir a pantalla de inicio');clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,12000)}
}
