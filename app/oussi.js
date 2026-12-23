/* Oussi, el asistente de voz. Espera su nombre dentro del aparato (oido.js) y, cuando lo llamas,
   manda tu pregunta a Groq con la clave que hayas puesto, enseña la respuesta y la lee en voz alta. */
window.Oussi=({casa,haz,local,cambia})=>{
const API='https://api.groq.com/openai/v1/',HZ=16000;
const OIR=['whisper-large-v3-turbo','whisper-large-v3'],IA=['openai/gpt-oss-120b','openai/gpt-oss-20b'];
let G={k:'',oir:OIR[0],ia:IA[0],casa:true,oye:false,moldes:null,umbral:0,lejos:null,umbralLejos:0};
try{G={...G,...JSON.parse(localStorage.getItem('panel-oussi')||'{}')}}catch{}
const guarda=()=>{try{localStorage.setItem('panel-oussi',JSON.stringify(G))}catch{}cambia()};
// las muestras de la palabra, de cerca y como sonarían de lejos, cada grupo con su límite
const grupos=()=>G.moldes?[{m:Oido.saca(G.moldes),u:G.umbral},...(G.lejos?[{m:Oido.saca(G.lejos),u:G.umbralLejos}]:[])]:null;
let moldes=grupos();
// est: cerrado, abre (esperando al micrófono), escucha, piensa, habla o listo. turno cambia al empezar o cerrar, y anula lo que quedaba a medias
let est='cerrado',turno=0,pide='',dice='',fallo='',deshacer=null,hist=[],porVoz=false,corta=null;
const pon=(e,o={})=>{est=e;if('pide'in o)pide=o.pide;if('dice'in o)dice=o.dice;if('fallo'in o)fallo=o.fallo;if('deshacer'in o)deshacer=o.deshacer;cambia()};

/* ---------- micrófono ---------- */
const volumen=e=>Math.max(0,Math.min(1,(e.e-Math.max(-60,e.suelo)-4)/40));
let mic=null,abriendo=null,calma=1,otraVez=null,oyente=null,nivel=0,sordo='',vetado=false,quieto=0;
async function abre(){if(mic)return mic;return abriendo??=(async()=>{let s,c;try{
    if(!navigator.mediaDevices?.getUserMedia||!window.AudioWorkletNode)throw Object.assign(Error(),{name:'SinMicro'});
    s=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    c=new AudioContext();c.resume().catch(()=>{});await c.audioWorklet.addModule('app/micro.js');
    const n=new AudioWorkletNode(c,'micro'),g=c.createGain();g.gain.value=0;c.createMediaStreamSource(s).connect(n);n.connect(g).connect(c.destination);
    n.port.onmessage=e=>{quieto=Date.now();const x=e.data;if(mic?.s!==s)return;if(!mic.vivo){mic.vivo=true;cambia()}
      // silencio perfecto: el iPhone ha dejado mudo el micrófono sin avisar
      if(x[0]===0&&x[99]===0&&x[319]===0){if(++mic.cero>(atento?250*calma:60)&&oyente){if(atento)calma=Math.min(64,calma*2);cortado();return}}else{mic.cero=0;calma=1}
      oyente?.(x)};
    const t=s.getAudioTracks()[0];t.onended=t.onmute=()=>{if(mic?.s===s)cortado()};
    quieto=Date.now();sordo='';vetado=false;return mic={s,c,vivo:false,cero:0}
  }catch(e){s?.getTracks().forEach(t=>t.stop());c?.close().catch(()=>{});
    vetado=e?.name==='NotAllowedError';sordo=vetado?'El micrófono no tiene permiso.':e?.name==='SinMicro'?'Este navegador no deja usar el micrófono.':'No he podido abrir el micrófono.';throw e}
  finally{abriendo=null;cambia()}})()}
// una llamada, otra app o un fallo del iPhone pueden quitarle el micrófono al panel
function cortado(mudo){atento=false;parado=!!mudo;suelta();const o=otraVez;otraVez=null;if(o&&!mudo&&(est==='escucha'||est==='abre')){o();return}
  if(ensena)dejaEnsenar();else if(est==='escucha'||est==='abre'){turno++;pon('listo',{fallo:'El micrófono se ha cortado. Tócalo y prueba otra vez.'})}if(!mudo)setTimeout(vigila,1500)}
// lo que se abrió para un turno que ya no existe
const sobra=()=>{if(est!=='abre'&&est!=='escucha'&&!atento&&!ensena)suelta()};
function suelta(){oyente=null;nivel=0;if(!mic)return;const m=mic;mic=null;m.s.getTracks().forEach(t=>{t.onended=t.onmute=null;t.stop()});m.c.close().catch(()=>{})}

/* ---------- esperar su nombre: nada de esto sale del aparato ---------- */
// parado: el micrófono no arrancó solo y hay que esperar a que toquen la pantalla
let atento=false,parado=false;
async function vigila(){if(parado||!G.oye||!moldes||!G.k||est!=='cerrado'||ensena||document.hidden||atento)return;const t=turno;atento=true;
  try{await abre()}catch{atento=false;return}
  if(t!==turno||est!=='cerrado'||ensena||document.hidden){atento=false;if(est==='cerrado'&&!ensena)suelta();return}
  const v=new Oido.Vigia(moldes),cola=[];
  oyente=x=>{cola.push(x);if(cola.length>10)cola.shift();if(v.mete(x)){atento=false;pregunta({nombre:true,cola:[...cola],antes:v.e})}};cambia()}
function descansa(){if(atento){atento=false;suelta();cambia()}}

/* ---------- escuchar la pregunta ---------- */
async function pregunta({nombre=false,cola=[],antes=null,sigue=false,otra=false}={}){
  const t=++turno;corta?.abort();speechSynthesis?.cancel();atento=false;oyente=null;desbloquea();
  if(!G.k){est='cerrado';cambia();return'clave'}
  porVoz=true;otraVez=otra?null:()=>pregunta({nombre,sigue,otra:true});pon(mic?.vivo?'escucha':'abre',sigue||otra?{fallo:''}:{pide:'',dice:'',fallo:'',deshacer:null});if(!sigue&&!otra&&Date.now()-ultimo>3e5)hist=[];
  try{await abre()}catch{if(t===turno)pon('listo',{fallo:sordo});return}
  if(t!==turno){sobra();return}
  const e=new Oido.Escucha(),L=[...cola];if(antes){e.suelo=e.e=antes.suelo;e.R.set(antes.R);e.n=e.nR=100}
  const cero=e.n;let ini=-1,voz=0;for(const x of cola)e.mete(x);if(e.voz)ini=Math.max(cero,e.ini);
  oyente=x=>{if(t!==turno)return;if(est==='abre')pon('escucha');L.push(x);const v0=e.voz;e.mete(x);nivel=volumen(e);if(e.voz){voz++;if(!v0&&ini<0)ini=e.ini}
    const d=(e.n-cero)/100,calla=!e.voz&&e.fin>0?(e.n-e.fin)/100:0;
    if(ini>=0&&!e.voz&&calla>.6&&voz<9){ini=-1;voz=0;e.fin=-1} // un golpe, no una voz
    if(ini>=0&&(calla>1.1||d>25))manda();else if(ini<0&&d>(sigue?6:nombre?7:9)){if(sigue||nombre)cierra();else{suelta();pon('listo',{fallo:'No te he oído. Toca el micrófono y prueba otra vez.'})}}};
  acaba=()=>{if(ini>=0)manda();else{suelta();pon('listo')}};
  const manda=()=>{oyente=null;const n=L.reduce((a,x)=>a+x.length,0),y=new Float32Array(n);let i=0;for(const x of L){y.set(x,i);i+=x.length}
    const a=Math.max(0,(ini-cero-35)*160),b=e.voz||e.fin<ini?n:Math.min(n,(e.fin-cero+35)*160);suelta();transcribe(t,y.slice(a,b))}}
let acaba=null,ultimo=0;

/* ---------- la IA ---------- */
const espera=m=>{const x=/try again in ((?:\d+h)?(?:\d+m(?!s))?)/i.exec(m||'');return x&&x[1]?'Vuelve a probar en '+x[1].replace(/(\d+)h/,(_,h)=>h+(h==='1'?' hora ':' horas ')).replace(/(\d+)m/,(_,n)=>n+(n==='1'?' minuto':' minutos')).trim()+'.':'Espera un momento y prueba otra vez.'};
async function llama(ruta,body,ms){const c=corta=new AbortController(),r_=setTimeout(()=>c.abort('tarde'),ms);
  try{const r=await fetch(API+ruta,{method:body?'POST':'GET',body,signal:c.signal,credentials:'omit',referrerPolicy:'no-referrer',headers:{Authorization:'Bearer '+G.k,...(typeof body==='string'?{'Content-Type':'application/json'}:{})}});
    if(r.ok)return await r.json();const m=(await r.json().catch(()=>0))?.error?.message||'';
    throw Object.assign(Error(m),{texto:r.status===401?'La clave de la IA no vale. Cámbiala en Ajustes.':r.status===403?'Tu cuenta de Groq no permite esto.':r.status===429?'He llegado al límite gratis. '+espera(m):'La IA no ha podido responder. Prueba otra vez.',codigo:r.status})}
  catch(e){if(e.texto)throw e;throw Object.assign(Error(),{texto:c.signal.reason==='tarde'?'La IA tarda demasiado. Prueba otra vez.':navigator.onLine===false?'No hay internet.':'No puedo conectar con la IA.'})}
  finally{clearTimeout(r_)}}
async function transcribe(t,x){pon('piensa');const f=new FormData();f.append('file',new Blob([Oido.wav(x)],{type:'audio/wav'}),'voz.wav');f.append('model',G.oir);f.append('language','es');f.append('response_format','json');f.append('temperature','0');f.append('prompt','Oussi, el asistente de casa.');
  let q='';try{q=String((await llama('audio/transcriptions',f,25e3)).text||'').trim()}catch(e){if(t===turno)pon('listo',{fallo:e.texto});return}
  if(t!==turno)return;q=q.replace(/^[\s¡¿]*(?:oye[\s,]+)?h?[ou]+[sz]+[iy]\b[\s,.:;!?]*/i,'').trim();
  // con ruido, el transcriptor a veces inventa estas frases
  if(!/[\p{L}\p{N}]/u.test(q)||/amara\.org|^subt[ií]tulos (?:por|realizados)|^gracias por ver|suscr[ií]bete/i.test(q)){pon('listo',{fallo:'No te he entendido. Toca el micrófono y prueba otra vez.'});return}
  if(/^[¡¿]?(?:nada|nada m[aá]s|para|calla|c[aá]llate|adi[oó]s|(?:muchas )?gracias|ya est[aá]|olv[ií]dalo|cierra)[.!,\s]*$/i.test(q)){cierra();return}
  responde(t,q)}
const TIPOS=['limpia','sucia','compra','comprado','tarea','hecha','averia','nota','menu','aviso','gato','entreno'];
const FORMA={type:'json_schema',json_schema:{name:'respuesta',strict:true,schema:{type:'object',additionalProperties:false,required:['respuesta','acciones','buscar'],properties:{
  respuesta:{type:'string'},buscar:{type:'string'},acciones:{type:'array',items:{type:'object',additionalProperties:false,required:['tipo','id','texto','fecha','numero','plato'],
    properties:{tipo:{type:'string',enum:TIPOS},id:{type:'string'},texto:{type:'string'},fecha:{type:'string'},numero:{type:'number'},plato:{type:'string',enum:['','comida','cena']}}}}}}}};
const ahora=()=>new Date().toLocaleString('es',{weekday:'long',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'})+' (fecha '+new Date().toLocaleDateString('sv')+')';
const VOZ='Tu respuesta se lee en voz alta: di lo importante en una a tres frases cortas, sin listas, enlaces, símbolos ni emojis. Si te piden más detalle, puedes alargarte un poco.';
const sistema=()=>`Eres Oussi, el asistente de voz de un panel de casa colgado en la pared. Hablas en español de España, de tú, con naturalidad y sin rodeos. Contestas a cualquier tema, no solo a la casa. ${VOZ} Si no sabes algo, dilo; no te lo inventes. La pregunta viene de un micrófono y puede tener palabras mal oídas.
Ahora es ${ahora()}.
respuesta: lo que dices.
buscar: vacío casi siempre. Si hace falta información actual que no tienes (noticias, resultados, precios, horarios), escribe aquí una búsqueda corta sin datos personales y deja respuesta vacía.
acciones: lista vacía salvo que te pida apuntar o cambiar algo de la casa. Un elemento por cosa y los campos que no uses, vacíos o a 0. Tipos: limpia o sucia (id de la zona); compra (texto: el producto); comprado (texto: tal como está en la lista); tarea (texto, fecha AAAA-MM-DD, numero: cada cuántos días se repite, 0 si es una vez, id de la zona si la hay); hecha (id de la tarea); averia o nota (id de la zona, texto); menu (texto: el plato, fecha, plato: comida o cena); aviso (temporizador; texto: nombre corto, numero: minutos); gato (id: manana, noche, agua o arena); entreno (id del entreno hecho). No puedes borrar nada ni controlar aparatos.
${G.casa?'Datos de la casa, solo para consultarlos:\n'+casa():'No tienes datos de la casa: quien te usa no los comparte. Puedes apuntar compra, tareas sin zona, menú y temporizadores.'}`;
const limpio=t=>String(t||'').replace(/【[^】]*】/g,'').replace(/\[([^\]]+)\]\([^)]*\)/g,'$1').replace(/https?:\/\/\S+/g,'').replace(/[*_`#>|]+/g,'').replace(/\p{Extended_Pictographic}|\uFE0F/gu,'').replace(/\s+/g,' ').trim();
async function responde(t,q){pon('piensa',{pide:q,dice:'',fallo:'',deshacer:null});let r;
  try{const d=await llama('chat/completions',JSON.stringify({model:G.ia,messages:[{role:'system',content:sistema()},...hist.slice(-6),{role:'user',content:q}],response_format:FORMA,reasoning_effort:'low',include_reasoning:false,max_completion_tokens:1500}),3e4);if(t!==turno)return;r=JSON.parse(d.choices[0].message.content)}
  catch(e){if(t!==turno)return;
    // sin IA, lo de casa se sigue entendiendo con las reglas de siempre
    const l=local(q);if(l){termina(t,q,l.dice,l.deshacer);return}pon('listo',{fallo:e.texto||'La IA no ha podido responder. Prueba otra vez.'});return}
  let s=limpio(r.respuesta),u=null;const A=Array.isArray(r.acciones)?r.acciones:[];
  if(A.length){const h=haz(A);u=h.deshacer;if(!h.hecho.length)s='No he podido apuntarlo. Dímelo de otra forma.';else if(!s)s='Hecho.'}
  else if(r.buscar){pon('piensa',{pide:q,dice:'Lo busco en internet…'});try{s=limpio(await busca(q,r.buscar))}catch(e){if(t!==turno)return;s='';pon('listo',{dice:'',fallo:e.codigo===429?e.texto:'No he podido buscarlo en internet.'});return}if(t!==turno)return}
  termina(t,q,s||'No tengo respuesta para eso.',u)}
async function busca(q,b){const d=await llama('chat/completions',JSON.stringify({model:G.ia,messages:[{role:'system',content:`Eres Oussi, un asistente de voz. Hablas en español de España. Busca en internet y contesta solo con lo que encuentres. ${VOZ} Ahora es ${ahora()}.`},{role:'user',content:`${q}\n(Búsqueda sugerida: ${b})`}],tools:[{type:'browser_search'}],tool_choice:'required',reasoning_effort:'low',max_completion_tokens:2000}),45e3);return d.choices[0].message.content}
function termina(t,q,s,u){ultimo=Date.now();hist.push({role:'user',content:q},{role:'assistant',content:s});hist=hist.slice(-6);pon('habla',{pide:q,dice:s,fallo:'',deshacer:u});
  lee(s,()=>{if(t!==turno||est!=='habla')return;if(porVoz)pregunta({sigue:true});else pon('listo')})}

/* ---------- hablar ---------- */
let suelto=false,frase=null;
// el iPhone solo deja hablar a una web después de un toque: aprovecha el primero
function desbloquea(){if(suelto||!window.speechSynthesis||!navigator.userActivation?.hasBeenActive&&navigator.userActivation)return;suelto=true;const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u);speechSynthesis.cancel()}
const voces=()=>speechSynthesis.getVoices().filter(v=>/^es/i.test(v.lang)).sort((a,b)=>nota(b)-nota(a)),nota=v=>/es[-_]ES/i.test(v.lang)*4+/premium/i.test(v.name+v.voiceURI)*3+/enhanced|mejorada|natural/i.test(v.name+v.voiceURI)*2+v.default*1;
function lee(t,fin){const s=window.speechSynthesis;let ya=false;const f=()=>{if(ya)return;ya=true;clearTimeout(r1);clearTimeout(r2);frase=null;fin()};
  // si el aparato no arranca a hablar o no avisa al acabar, sigue solo; mientras, el texto se puede leer
  const leer=1500+t.length*75;let r1=setTimeout(f,s?Math.max(4000,leer):leer),r2=0;if(!s)return;
  setTimeout(()=>{if(ya)return;s.cancel();const u=frase=new SpeechSynthesisUtterance(t),v=voces()[0];u.lang='es-ES';if(v)u.voice=v;u.rate=1.04;
    u.onstart=()=>{clearTimeout(r1);r2=setTimeout(f,4000+t.length*130)};u.onend=f;u.onerror=e=>{if(e.error!=='interrupted'&&e.error!=='canceled'){clearTimeout(r1);r1=setTimeout(f,leer)}};s.speak(u)},180)}

/* ---------- enseñarle la palabra ---------- */
let ensena=null;
const largo=e=>e.fin-e.ini;
async function clase(paso,arranca){turno++;corta?.abort();atento=false;suelta();est='cerrado';desbloquea();const t=turno;ensena={paso:-1,mal:''};cambia();
  try{await abre()}catch{if(ensena&&t===turno){ensena=null;cambia()}return}
  if(t!==turno||!ensena){sobra();return}
  const f=arranca();oyente=x=>{if(t!==turno||!ensena)return;if(ensena.paso<0){ensena.paso=paso;cambia()}f(x)}}
const aprende=()=>clase(0,()=>{const M=[],L=[];let e=new Oido.Escucha(),X=[],v=null,pausa=0;
  return x=>{
    if(pausa>0){pausa--;if(v)v.reinicia();e=new Oido.Escucha();X=[];return}
    if(ensena.paso<4){X.push(x);e.mete(x);nivel=volumen(e);if(e.voz||e.fin<0||e.ini<0)return;const n=largo(e),m=n>=22&&n<=140?Oido.muestra(e):null;
      if(!m)ensena.mal=n<22?'Ha sonado muy corto. Dilo un poco más claro.':'Ha sonado muy largo. Di solo «Oussi».';
      else if(M.length&&Math.min(...M.map(a=>Oido.dtw(a,m)))>2.6)ensena.mal='No se parece a las otras. Dilo como siempre lo dirás.';
      else{const y=new Float32Array(X.length*320);X.forEach((q,i)=>y.set(q,i*320));const l=Oido.lejana(y,e);if(l)L.push(l);
        M.push(m);ensena.mal='';ensena.paso=M.length;if(M.length===4)v=new Oido.Vigia(L.length===4?[{m:M},{m:L}]:[{m:M}],true)}
      pausa=25;e=new Oido.Escucha();X=[];cambia();return}
    // una frase que no es su nombre, para saber dónde poner el límite con esta voz
    v.mete(x);const q=v.e;nivel=volumen(q);if(q.fin<0||q.voz||q.n-q.fin<45)return;
    const [l,k]=v.g.map((g,i)=>Oido.limite(g.m,v.peor[i]));
    if(l.m*1.25>v.peor[0]*.85){suelta();ensena={paso:5,mal:'No distingo bien la palabra. Prueba de nuevo, más cerca y siempre igual.'};cambia();return}
    G.moldes=Oido.guarda(M);G.umbral=l.u;G.lejos=k?Oido.guarda(L):null;G.umbralLejos=k?k.u:0;moldes=grupos();G.oye=true;suelta();ensena={paso:6,mal:''};guarda();setTimeout(()=>{if(ensena?.paso===6)dejaEnsenar()},2600)}});
// probar si te oye desde donde lo vas a llamar; si no te reconoce, puedes decirle que sí era la palabra y la aprende
let duda=null;
const prueba=()=>{if(!moldes)return;return clase(7,()=>{const v=new Oido.Vigia(moldes);let pausa=0,visto=0,callado=0,total=0;duda=null;
  return x=>{if(++total>6000){dejaEnsenar();return}
    if(pausa>0){pausa--;return}
    const si=v.mete(x),q=v.e;nivel=volumen(q);callado=q.voz?0:callado+1;
    if(si){ensena.bien=(ensena.bien||0)+1;ensena.mal='';duda=null;total=0;v.reinicia();visto=0;callado=0;pausa=30;cambia()}
    else if(!q.voz&&q.fin>visto&&q.n-q.fin>12){visto=q.fin;const n=largo(q);if(n<18)return;duda=n>=22&&n<=140?Oido.muestra(q):null;ensena.mal=duda?'He oído tu voz, pero no me ha parecido «Oussi».':'He oído voces, pero no «Oussi».';cambia()}
    else if(callado===450&&!duda){ensena.mal='No me llega ninguna voz. Acércate y mira que nada tape el micrófono, que está abajo, junto al cargador.';cambia()}}})};
function era(){const m=duda;if(!m||ensena?.paso!==7)return;duda=null;
  if(Math.min(...moldes[0].m.map(a=>Oido.dtw(a,m)))>3.4)ensena.mal='Ha sonado muy distinto. Dilo otra vez, un poco más claro.';
  else{const g=moldes[0].m;g.push(m);if(g.length>8)g.splice(4,1);G.moldes=Oido.guarda(g);ensena.mal='Aprendido. Dilo otra vez.';guarda()}cambia()}
function dejaEnsenar(){if(!ensena)return;ensena=null;duda=null;turno++;suelta();cambia();vigila()}

/* ---------- mandos ---------- */
function cierra(){turno++;corta?.abort();window.speechSynthesis?.cancel();frase=null;suelta();porVoz=false;deshacer=null;pon('cerrado',{pide:'',dice:'',fallo:''});setTimeout(vigila,350)}
async function clave(k){k=k.trim();if(!k)return'Pega la clave.';const old={...G};G.k=k;
  try{const L=(await llama('models',null,15e3)).data?.map(m=>m.id)||[];G.oir=OIR.find(m=>L.includes(m));G.ia=IA.find(m=>L.includes(m));
    if(!G.oir||!G.ia){G=old;return'Esta cuenta no tiene los modelos que necesita Oussi.'}guarda();vigila();return''}
  catch(e){G=old;return e.codigo===401?'Groq no reconoce esa clave. Cópiala otra vez entera.':e.texto}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(ensena)dejaEnsenar();if(est!=='cerrado')cierra();descansa()}else vigila()});
addEventListener('click',()=>{desbloquea();parado=false;mic?.c.resume().catch(()=>{});if(!mic&&!abriendo)vigila()},{capture:true,passive:true});
// si el micrófono se queda mudo por un fallo del aparato, lo abre de nuevo
setInterval(()=>{if(mic&&oyente&&Date.now()-quieto>(mic.vivo?4000:9000))cortado(!mic.vivo)},2000);
window.speechSynthesis?.getVoices();
return{
  pregunta:()=>pregunta(),cierra,clave,aprende,prueba,era,dejaEnsenar,vigila,
  escribe:q=>{const t=++turno;corta?.abort();window.speechSynthesis?.cancel();suelta();atento=false;desbloquea();porVoz=false;if(!G.k)return;if(Date.now()-ultimo>3e5)hist=[];responde(t,q)},
  // después de recargar para que el iPhone vuelva a preguntar: el permiso se pide con el toque
  invita(){if(G.k&&est==='cerrado')pon('listo',{pide:'',dice:'Toca el micrófono y elige «Permitir».',fallo:'',deshacer:null})},
  // el botón grande: habla ya, manda ya o cállate, según lo que esté pasando
  boton(){if(est==='abre')cierra();else if(est==='escucha')acaba?.();else pregunta()},
  deshaz(){const u=deshacer;if(!u)return;deshacer=null;u();dice='Deshecho.';cambia()},
  quitaClave(){turno++;atento=false;suelta();G={...G,k:'',oye:false,moldes:null,umbral:0,lejos:null,umbralLejos:0};moldes=null;hist=[];guarda()},
  cambia(k){G[k]=!G[k];if(k==='oye'&&G.oye&&!moldes){G.oye=false;aprende();return}guarda();if(k==='oye')G.oye?vigila():descansa()},
  // por qué no está esperando su nombre; vacío si te está escuchando
  get falta(){return!G.k?'clave':!G.oye||!moldes?'apagado':atento&&mic?.vivo?'':vetado?'permiso':sordo?'micro':parado?'toque':'abre'},
  get ve(){return{est,falta:this.falta,cerca:!!moldes&&!G.lejos,duda:!!duda,pide,dice,fallo,nivel,deshacer:!!deshacer,clave:!!G.k,casa:G.casa,oye:G.oye,sabe:!!moldes,atento:atento&&!!mic?.vivo,sordo,vetado:vetado&&(!fallo||fallo===sordo),ensena}}
}};
