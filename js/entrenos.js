/* Plan de entrenos 2027: qué toca cada día y con cuánto peso.
   Los días, series y repeticiones salen del archivo «Plan entrenos 2027.csv».
   La forma de subir pesos es la misma que la de la app Entrenos 2027. */
window.Entrenos=(()=>{
const DIAS=[ // ej: [ejercicio, series, repeticiones mínimas, máximas, nota]
 {id:'ea',n:"Empuje A",foco:"Pecho fuerte",dia:1,descanso:"90 s",ej:[
  ["pbanca", 4, 6, 8, "Ejercicio principal de pecho"],
  ["pinc", 3, 8, 12, ""],
  ["pecfly", 3, 12, 15, ""],
  ["elev", 3, 12, 15, ""],
  ["tpolea", 3, 10, 15, ""]]},
 {id:'ta',n:"Tirón A",foco:"Anchura de espalda",dia:2,descanso:"90 s",ej:[
  ["jalon", 4, 6, 10, "Ejercicio principal de espalda"],
  ["unilat", 3, 8, 12, "Series con cada lado"],
  ["pullover", 3, 12, 15, "Brazos casi rectos"],
  ["facepull", 3, 12, 15, ""],
  ["curlb", 3, 8, 12, ""]]},
 {id:'eb',n:"Empuje B",foco:"Hombro y volumen",dia:4,descanso:"90 s",ej:[
  ["pmil", 4, 8, 10, "Ejercicio principal de hombro"],
  ["pinc", 3, 8, 12, ""],
  ["pecfly", 3, 12, 15, ""],
  ["elev", 3, 12, 15, ""],
  ["tcabeza", 3, 10, 15, "En banco o en máquina"]]},
 {id:'tb',n:"Tirón B",foco:"Grosor de espalda",dia:5,descanso:"90 s",ej:[
  ["remo", 4, 8, 10, "Barra recta corta; si no hay, agarre en V"],
  ["jalonest", 3, 10, 12, ""],
  ["pajaros", 3, 12, 15, "Inclinado hacia delante y con poco peso"],
  ["curlm", 3, 10, 12, ""],
  ["martillo", 3, 10, 12, ""]]},
 {id:'ca',n:"Carrera",foco:"Rodaje",dia:6,run:1,min:"35–50 min",nota:"Ritmo cómodo; puedes hablar mientras corres"},
 {id:'ex',n:"Carrera extra",foco:"Opcional",dia:null,run:1,min:"",nota:"Más corta y suave que la del sábado; no cuenta para las 5 sesiones"}];
const EJ={
 pbanca:{n:"Press banca plano con barra",eq:'barra'},
 pinc:{n:"Press inclinado con mancuernas",eq:'mancuernas'},
 pecfly:{n:"Pec fly",eq:'maquina'},
 elev:{n:"Elevaciones laterales",eq:'mancuernas'},
 tpolea:{n:"Tríceps en polea con barra",eq:'polea'},
 jalon:{n:"Jalón al pecho con barra larga (agarre ancho)",eq:'polea'},
 unilat:{n:"Remo a una mano",eq:'mancuernas'},
 pullover:{n:"Pullover en polea alta",eq:'polea'},
 facepull:{n:"Face pull en polea",eq:'polea'},
 curlb:{n:"Curl con barra sentado, brazos delante",eq:'barra'},
 pmil:{n:"Press militar con mancuernas",eq:'mancuernas'},
 tcabeza:{n:"Extensión de tríceps por encima de la cabeza",eq:'mancuernas',v:['Banco','Máquina']},
 remo:{n:"Remo sentado con barra corta al abdomen",eq:'polea'},
 jalonest:{n:"Jalón con agarre estrecho",eq:'polea'},
 pajaros:{n:"Pájaros",eq:'mancuernas'},
 curlm:{n:"Curl con mancuernas",eq:'mancuernas'},
 martillo:{n:"Curl martillo",eq:'mancuernas'}};
const DAY=Object.fromEntries(DIAS.map(d=>[d.id,d]));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parseD=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const NW=54;
const wStart=n=>new Date(2026,11,21+(n-1)*7);
const dayDiff=(a,b)=>Math.round((parseD(b)-parseD(a))/864e5);
const f=(v,d=2)=>v==null||v===''?'':(+v).toLocaleString('es-ES',{maximumFractionDigits:d});
const sid=(w,d)=>`s${pad(w)}-${d}`;
const valid=x=>!!x&&(x.kg!=null||x.reps!=null);
const rd=v=>Math.round(v*100)/100;
const roundTo=(v,st)=>st>0?Math.round(v/st)*st:v;
const SHIFT=2;
function shiftOld(o){const n={};for(const[k,v]of Object.entries(o||{})){const m=/^s(\d\d)-(.+)$/.exec(k);if(!m||!v)continue;const w=+m[1]+SHIFT;n[sid(w,m[2])]={...v,semana:w}}return n}
function incFor(X,W){if(X.inc>0)return X.inc;switch(X.eq){case 'barra':return 2.5;case 'mancuernas':return W<10?1:2;case 'corporal':return 0;default:return W>=50?5:2.5}}
const tagTxt=P=>({sube:`+${f(P.inc)} kg`,rep:'+1 rep',igual:'Mantén',baja:'Baja un poco',descarga:'Descarga',primera:'Primera vez'}[P.tag]);
const START=ymd(wStart(1));
const isRun=d=>/^c[12a]$|^ex$/.test(d);

/* ---------- pesos que vienen de la copia de la app ---------- */
let S={},INC={},DESC=true,H={},last;
const hasData=s=>!!s&&(isRun(s.dia)?(s.km>0||s.t>0):Object.values(s.sets||{}).some(a=>Array.isArray(a)&&a.some(valid)));
const sess=(w,d)=>S[sid(w,d)];
const keyOf=s=>pad(s.semana|0)+(s.fecha||'');
const curKey=(w,d)=>{const c=S[sid(w,d)];return pad(w)+((c&&c.fecha)||'~')};
const varOf=(s,e)=>(s.var&&s.var[e])||(EJ[e].v||[])[0]||'';
function lastVariant(e){let b=null,bk='';for(const s of Object.values(S)){if(s&&s.var&&s.var[e]&&(s.sets&&s.sets[e]||[]).some(valid)){const k=keyOf(s);if(k>bk){bk=k;b=s.var[e]}}}return b}
const varSel=e=>{const v=EJ[e].v;if(!v)return'';const x=lastVariant(e);return v.includes(x)?x:v[0]};
function normS(o){const n={};for(const[k,v]of Object.entries(o&&typeof o==='object'?o:{}))if(v&&typeof v==='object'&&/^s\d\d-(pt|eh|bth|c1|c2|ea|ta|eb|tb|ca|ex)$/.test(k)){const w=+k.slice(1,3);if(w<1||w>NW)continue;n[k]={...v,semana:w,dia:k.split('-')[1],sets:v.sets&&typeof v.sets==='object'?v.sets:{},var:v.var&&typeof v.var==='object'?v.var:{}}}return n}
function histEx(e,w,d,vr){
 const me=sid(w,d),ck=curKey(w,d),out=[];
 for(const[id,s]of Object.entries(S)){
  if(id===me||!s||isRun(s.dia)||!s.sets)continue;
  if(vr&&varOf(s,e)!==vr)continue;
  const a=(s.sets[e]||[]).filter(valid);if(!a.length)continue;
  const k=keyOf(s);if(k>=ck)continue;out.push({s,a,k});
 }
 return out.sort((p,q)=>p.k<q.k?1:-1);
}
function plan([e,sets,rmin,rmax],w,d,vr){
 const X={...EJ[e],inc:INC[e]};
 const P={sets,rmin,rmax,tag:'primera',W:null,R:rmin,prev:null,inc:0};
 let H=histEx(e,w,d,vr);const nd=H.filter(h=>!(DESC&&h.s.semana%8===0));if(nd.length)H=nd;
 if(!H.length)return P;
 const a=H[0].a.filter(x=>x.reps!=null);if(!a.length)return P;
 const kgs=a.map(x=>x.kg).filter(x=>x!=null),W=kgs.length?Math.max(...kgs):null;
 const at=W==null?a:a.filter(x=>x.kg===W),minR=Math.min(...at.map(x=>x.reps));
 P.prev={W,reps:at.map(x=>x.reps),semana:H[0].s.semana};
 if(W==null||X.eq==='corporal'){P.tag='rep';P.W=W;P.R=Math.max(rmin,minR+1)}
 else if(at.every(x=>x.reps>=rmax)){P.inc=incFor(X,W);P.tag='sube';P.W=rd(W+P.inc);P.R=rmin}
 else if(minR>=rmin){P.tag='rep';P.W=W;P.R=Math.min(rmax,minR+1)}
 else{
  let stall=false;const p2=H[1];
  if(p2){const b=p2.a.filter(x=>x.kg===W&&x.reps!=null);stall=b.length>0&&Math.min(...b.map(x=>x.reps))<rmin}
  if(stall){const st=incFor(X,W)||1;let nw=roundTo(W*.9,st);if(nw>=W)nw=W-st;P.tag='baja';P.W=rd(Math.max(st,nw));P.R=rmin}
  else{P.tag='igual';P.W=W;P.R=rmin}
 }
 return P;
}

/* ---------- lo que usa el panel ---------- */
const okKey=k=>/^[\w-]{1,40}$/.test(k)&&k!=='__proto__';
const clean=o=>Object.fromEntries(Object.entries(o&&typeof o==='object'?o:{}).filter(([k])=>okKey(k)));
// datos guardados en el panel: {s,inc,desc} vienen de la copia; hecho son las marcas puestas aquí
function usar(d){if(d===last)return;last=d;S=normS(Object.fromEntries(Object.entries(clean(d?.s)).sort((a,b)=>(a[1]?.i||0)-(b[1]?.i||0))));INC=clean(d?.inc);DESC=d?.desc!==false;H=clean(d?.hecho)}
const semanaDe=t=>Math.floor(dayDiff(START,t)/7)+1;
const item=(w,d)=>{const copia=hasData(sess(w,d.id));return{id:sid(w,d.id),w,d:d.id,n:d.n,extra:d.dia===null,fecha:d.dia===null?'':ymd(addD(wStart(w),(d.dia+6)%7)),copia,hecho:copia||!!H[sid(w,d.id)]}};
const semana=w=>DIAS.map(d=>item(w,d));
function dia(t){const w=semanaDe(t);
  if(w>NW)return{est:'fin',w:NW,items:[],sig:null};
  let sig=null;for(let k=Math.max(1,w);k<=NW&&!sig;k++)sig=semana(k).find(x=>x.fecha>t&&!x.hecho)||null;
  if(w<1)return{est:'antes',w:1,items:[],sig};
  const items=semana(w).filter(x=>x.fecha===t);return{est:items.length?'entreno':'descanso',w,items,sig}}
// corto: para el inicio; sub: para el detalle
function detalle(w,d){const D=DAY[d];
  if(D.run){const c=D.foco+(D.min?', '+D.min:'');return{corto:c,sub:c,por:D.nota+'.',filas:[]}}
  let n=0;const filas=D.ej.map(q=>{const [e,sets,a,b,nota]=q,v=varSel(e),P=plan(q,w,d,v),nueva=P.tag==='primera';n+=sets;
    return{n:EJ[e].n+(v&&!nueva?` (${v.toLowerCase()})`:''),nota,obj:nueva?`${sets} × ${a}–${b}`:`${sets} × ${P.R}${P.W!=null?` con ${f(P.W)} kg`:''}`,tag:nueva?'':tagTxt(P)}}),m=`unos ${Math.round(n*2.6+8)} min`;
  return{corto:`${D.foco}, ${m}`,sub:`${D.foco}. ${filas.length} ejercicios, ${m}, con ${D.descanso} de descanso`,por:'',filas}}
// lee el archivo de «Guardar copia» de la app: se queda con las 60 sesiones más recientes y cuánto sube cada ejercicio
function leer(txt){let d;try{d=JSON.parse(txt)}catch{return null}
  if(!d||d.app!=='entrenos2027'||!d.S||typeof d.S!=='object')return null;
  const n=v=>typeof v==='number'&&isFinite(v)&&v>=0?v:null,orden={},all=Object.entries(normS(d.v>=3?d.S:shiftOld(d.S))).map((x,i)=>(orden[x[0]]=i,x)).filter(([,s])=>hasData(s)).sort((a,b)=>keyOf(a[1])<keyOf(b[1])?1:-1),s={},inc={};
  for(const [k,x] of all.slice(0,60)){const o=s[k]={i:orden[k],semana:x.semana,dia:x.dia,fecha:/^\d{4}-\d\d-\d\d$/.test(x.fecha)?x.fecha:''};
    if(isRun(x.dia)){o.km=n(x.km);o.t=n(x.t)}
    else{o.sets={};for(const [e,a] of Object.entries(clean(x.sets)))if(Array.isArray(a)){const q=a.filter(valid).map(y=>({kg:n(y.kg),reps:n(y.reps)}));if(q.length)o.sets[e]=q}o.var=Object.fromEntries(Object.entries(clean(x.var)).map(([e,v])=>[e,String(v)]))}}
  for(const [e,x] of Object.entries(clean(d.CFG?.ex)))if(n(x?.inc)>0)inc[e]=x.inc;
  const c=+new Date(d.creada);return{s,inc,desc:d.CFG?.descarga!==false,n:all.length,copia:c>0&&c<=Date.now()+864e5?c:Date.now()}}
return{usar,dia,semana,detalle,leer};
})();
