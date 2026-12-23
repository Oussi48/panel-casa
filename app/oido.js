/* El oído del panel: sabe cuándo alguien habla y reconoce una palabra enseñada, todo dentro del aparato.
   Compara cada voz con las muestras que grabó su dueño; no hay internet ni ningún servicio de por medio. */
(raiz=>{
const HZ=16000,N=400,PASO=160,F=512,BANDAS=24,C=12,DIM=2*C+1,RASO=.003; // tramas de 25 ms cada 10 ms
const hann=Float32Array.from({length:N},(_,i)=>.54-.46*Math.cos(2*Math.PI*i/(N-1)));
const mel=f=>2595*Math.log10(1+f/700),hz=m=>700*(10**(m/2595)-1);
const FILTROS=(()=>{const a=mel(120),b=mel(7200),p=Array.from({length:BANDAS+2},(_,i)=>hz(a+(b-a)*i/(BANDAS+1))*F/HZ);
  return Array.from({length:BANDAS},(_,k)=>{const q=[];for(let i=Math.ceil(p[k]);i<p[k+2];i++)q.push([i,i<p[k+1]?(i-p[k])/(p[k+1]-p[k]):(p[k+2]-i)/(p[k+2]-p[k+1])]);return q})})();
const COS=Array.from({length:C},(_,c)=>Float32Array.from({length:BANDAS},(_,b)=>Math.cos(Math.PI*(c+1)*(b+.5)/BANDAS)*Math.sqrt(2/BANDAS)));
const re=new Float32Array(F),im=new Float32Array(F);
function fft(){for(let i=1,j=0;i<F;i++){let b=F>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
  for(let l=2;l<=F;l<<=1){const a=-2*Math.PI/l,cr=Math.cos(a),ci=Math.sin(a);for(let i=0;i<F;i+=l){let wr=1,wi=0;for(let k=0;k<l/2;k++){const p=i+k,q=p+l/2,xr=re[q]*wr-im[q]*wi,xi=re[q]*wi+im[q]*wr;re[q]=re[p]-xr;im[q]=im[p]-xi;re[p]+=xr;im[p]+=xi;const t=wr*cr-wi*ci;wi=wr*ci+wi*cr;wr=t}}}}
// una trama: la energía de cada banda y, al final, su volumen en decibelios
function trama(x){let e=0;for(let i=0;i<N;i++)e+=x[i]*x[i];
  for(let i=0;i<F;i++){re[i]=i<N?(x[i]-(i?x[i-1]*.95:0))*hann[i]:0;im[i]=0}fft();
  const o=new Float32Array(BANDAS+1);for(let b=0;b<BANDAS;b++){let s=0;for(const [i,w] of FILTROS[b])s+=w*(re[i]*re[i]+im[i]*im[i]);o[b]=s}o[BANDAS]=10*Math.log10(e/N+1e-9);return o}
// un trozo de tramas sin el ruido de la habitación (R), el color del micrófono ni la distancia: cepstros centrados, cómo cambian y volumen
function forma(T,R){const n=T.length,m=new Float32Array(C),Q=[],E=[];let mx=0;
  const P=T.map(t=>{const p=new Float32Array(BANDAS);let s=0;for(let b=0;b<BANDAS;b++){p[b]=Math.max(0,t[b]-(R?R[b]*1.4:0));if(p[b]>mx)mx=p[b];s+=p[b]}E.push(s);return p});
  const suelo=mx*RASO+1e-7,eM=Math.max(...E)+1e-7; // lo que queda muy por debajo de lo más fuerte no cuenta: suele ser ruido
  for(const p of P){for(let b=0;b<BANDAS;b++)p[b]=Math.log(p[b]+suelo);const q=new Float32Array(C);for(let c=0;c<C;c++){let s=0;for(let b=0;b<BANDAS;b++)s+=COS[c][b]*p[b];q[c]=s;m[c]+=s/n}Q.push(q)}
  return Q.map((t,i)=>{const o=new Float32Array(DIM),a=Q[Math.max(0,i-2)],b=Q[Math.min(n-1,i+2)];for(let c=0;c<C;c++){o[c]=t[c]-m[c];o[C+c]=(b[c]-a[c])*.6}o[2*C]=Math.max(-25,10*Math.log10(E[i]/eM+1e-6))*.08;return o})}
// parecido entre dos formas aunque una se diga más despacio: 0 es idéntico. Si pasa de tope, deja de mirar
function dtw(A,B,tope=9){const n=A.length,m=B.length,ban=Math.max(6,Math.abs(n-m)+4,Math.round(Math.max(n,m)*.22));let p=new Float32Array(m+1).fill(1e9),q=new Float32Array(m+1);p[0]=0;
  for(let i=1;i<=n;i++){q.fill(1e9);const c=i*m/n,j0=Math.max(1,Math.floor(c-ban)),j1=Math.min(m,Math.ceil(c+ban)),a=A[i-1];let bajo=1e9;
    for(let j=j0;j<=j1;j++){const b=B[j-1];let d=0;for(let k=0;k<DIM;k++){const x=a[k]-b[k];d+=x*x}d=Math.sqrt(d);const v=q[j]=Math.min(p[j-1]+2*d,p[j]+d,q[j-1]+d);if(v<bajo)bajo=v}
    if(bajo>tope*(n+m))return 9;[p,q]=[q,p]}return p[m]/(n+m)}

/* Escucha: recibe sonido a 16 kHz y va diciendo si hay voz. Guarda los últimos segundos. */
class Escucha{
  constructor(){this.resto=new Float32Array(0);this.T=[];this.n=0;this.salto=0;this.suelo=-50;this.voz=false;this.on=0;this.off=0;this.ini=-1;this.fin=-1;this.R=new Float32Array(BANDAS);this.nR=0}
  // devuelve cuántas tramas nuevas hay
  mete(x){const j=new Float32Array(this.resto.length+x.length);j.set(this.resto);j.set(x,this.resto.length);let i=0,k=0;
    for(;i+N<=j.length;i+=PASO,k++){const t=trama(j.subarray(i,i+N)),e=t[BANDAS];if(!this.n&&e<-88){this.salto++;continue} // el micrófono aún no ha arrancado
      this.T.push(t);if(this.T.length>400)this.T.shift();this.n++;
      // el suelo es el volumen de la habitación cuando nadie habla: baja y sube despacio, y aprende al empezar
      this.e=this.n===1?e:this.e*.6+e*.4;const f=this.suelo;
      this.suelo=Math.max(-72,this.n<=15?(this.n===1?e:f+(e-f)/this.n):e<f-15?f+(e-f)*.12:e<f?f-.3:f+(this.voz?(this.n-this.ini>250?.05:.004):.1));
      // así suena la habitación cuando nadie habla
      if(!this.voz&&!this.on&&e<this.suelo+5){const a=Math.max(.03,1/++this.nR);for(let b=0;b<BANDAS;b++)this.R[b]+=(t[b]-this.R[b])*a}
      if(this.e>Math.max(this.suelo+(this.voz?5:8),-62)){this.on++;this.off=0;if(!this.voz&&this.on>=4){this.voz=true;this.ini=this.n-this.on}}
      else{this.on=0;this.off++;if(this.voz&&this.off>=22){this.voz=false;this.fin=this.n-this.off}}}
    this.resto=j.slice(i);return k}
  trozo(a,b){const z=this.n-this.T.length;return this.T.slice(Math.max(0,a-z),Math.max(0,b-z))}
}
// duraciones que se prueban, respecto a la de las muestras: la misma palabra sale más corta o más larga
const LARGOS=[.72,.82,.93,1.06,1.21,1.38];
/* Vigía: avisa cuando lo último que ha sonado se parece a las muestras. Compara todo el rato, sin esperar a un silencio,
   para que valga en medio de una frase o con la tele puesta. Recibe grupos de muestras (de cerca y de lejos), cada uno con su límite.
   Con mide, no avisa nunca: solo apunta en peor lo más que se ha parecido cada grupo. */
class Vigia{
  constructor(grupos,mide=false){this.g=grupos;this.mide=mide;this.peor=grupos.map(()=>9);const M=grupos[0].m;this.medio=M.reduce((a,m)=>a+m.length,0)/M.length;this.reinicia()}
  reinicia(){this.e=new Escucha();this.mejor=this.cerca=9;this.fin=0;this.ultima=0;this.hubo=-99}
  mete(x){const e=this.e;let hay=false;
    for(let i=0;i<x.length;i+=PASO){if(!e.mete(x.subarray(i,i+PASO)))continue;
      if(e.voz)this.hubo=e.n;if(e.n-this.hubo>30){this.mejor=9;continue}
      if(e.n-this.ultima<3)continue;this.ultima=e.n;
      const s=this.nota();if(s<this.cerca)this.cerca=s;if(s<this.mejor){this.mejor=s;this.fin=e.n}
      // espera un instante por si encaja mejor un poco después
      if(this.mejor<1){if(s>this.mejor+.07||e.n-this.fin>=9){hay=true;break}}
      else if(e.n-this.fin>40)this.mejor=9}
    return hay}
  // 1 es justo el límite; por debajo, es la palabra
  nota(){const e=this.e,N=this.g.map(()=>[]);
    for(const k of LARGOS){const q=Math.round(this.medio*k);if(q<18)continue;const T=e.trozo(e.n-q,e.n);if(T.length<q)continue;const f=forma(T,e.R);
      this.g.forEach((g,n)=>{const L=N[n],tope=this.mide?9:g.u*1.8;g.m.forEach((m,i)=>{if(q>m.length*.66&&q<m.length*1.5){const s=dtw(m,f,Math.min(tope,L[i]??9));if(!(L[i]<s))L[i]=s}})})}
    let r=9;N.forEach((L,n)=>{const o=L.filter(x=>x!==undefined).sort((a,b)=>a-b),s=o.length>1?(o[0]+o[1])/2:o[0]??9;
      if(this.mide){if(s<this.peor[n])this.peor[n]=s}else r=Math.min(r,s/this.g[n].u)});return r}
}
// una muestra a partir de lo oído: las tramas con voz y un poco de margen
const muestra=e=>forma(e.trozo(e.ini-2,e.fin+3),e.R);
// la misma muestra como sonaría desde el otro lado de la habitación: el sonido directo y muchos rebotes que se apagan
const REBOTES=(()=>{let s=11,e=0;const r=()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff,L=Array.from({length:400},()=>{const d=Math.floor(64+r()*8000),a=(r()<.5?-1:1)*10**(-3*d/8000);e+=a*a;return[d,a]});return L.map(([d,a])=>[d,a/Math.sqrt(e)*1.2])})();
function lejos(x){const y=new Float32Array(x.length+8000);y.set(x);for(const[d,a]of REBOTES)for(let i=0;i<x.length;i++)y[i+d]+=x[i]*a;return y}
// x es lo grabado desde que empezó a escuchar e; hace falta un poco de silencio delante para conocer la habitación
function lejana(x,e){const a=Math.max(0,(e.salto+e.ini-12)*PASO),z=Math.min(x.length,(e.salto+e.fin)*PASO+N),y=new Float32Array(HZ/2+z-a);for(let i=0;i<HZ/2;i++)y[i]=x[i%Math.max(1,a||z)]*(a?1:.01);y.set(x.subarray(a,z),HZ/2);
  const l=lejos(y),h=new Escucha();for(let i=0;i<l.length&&!(h.fin>0);i+=320)h.mete(l.subarray(i,i+320));return h.fin>0&&h.ini>=0?muestra(h):null}
// cuánto se parecen entre sí las muestras: de ahí sale lo exigente que hay que ser
function exigencia(M){const L=[];M.forEach((a,i)=>M.forEach((b,j)=>{if(i<j)L.push(dtw(a,b))}));return L.sort((a,b)=>a-b)}
// el límite: holgado para tu forma de decirlo, pero siempre por debajo de lo que sacó la otra frase
const limite=(M,otra)=>{const X=exigencia(M),m=(X[2]+X[3])/2;return{m,u:Math.max(1.2,Math.min(2.4,Math.max(m*1.9,(m+Math.min(otra,4))/2),otra*.85))}};
const guarda=M=>M.map(m=>m.map(t=>Array.from(t,x=>Math.round(x*100)))),saca=M=>M.map(m=>m.map(t=>Float32Array.from(t,x=>x/100)));
// sonido listo para enviar: WAV de 16 bits
function wav(x){const b=new DataView(new ArrayBuffer(44+x.length*2)),t=(i,s)=>[...s].forEach((c,k)=>b.setUint8(i+k,c.charCodeAt()));
  t(0,'RIFF');b.setUint32(4,36+x.length*2,true);t(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,HZ,true);b.setUint32(28,HZ*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true);t(36,'data');b.setUint32(40,x.length*2,true);
  for(let i=0;i<x.length;i++)b.setInt16(44+i*2,Math.max(-1,Math.min(1,x[i]))*32767,true);return b.buffer}
const O={HZ,PASO,Escucha,Vigia,muestra,lejana,exigencia,limite,dtw,forma,guarda,saca,wav};
if(typeof module==='object')module.exports=O;else raiz.Oido=O;
})(globalThis);
