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
// parecido entre dos formas aunque una se diga más despacio: 0 es idéntico
function dtw(A,B){const n=A.length,m=B.length,ban=Math.max(6,Math.abs(n-m)+4,Math.round(Math.max(n,m)*.22));let p=new Float32Array(m+1).fill(1e9),q=new Float32Array(m+1);p[0]=0;
  for(let i=1;i<=n;i++){q.fill(1e9);const c=i*m/n,j0=Math.max(1,Math.floor(c-ban)),j1=Math.min(m,Math.ceil(c+ban)),a=A[i-1];
    for(let j=j0;j<=j1;j++){const b=B[j-1];let d=0;for(let k=0;k<DIM;k++){const x=a[k]-b[k];d+=x*x}d=Math.sqrt(d);q[j]=Math.min(p[j-1]+2*d,p[j]+d,q[j-1]+d)}
    [p,q]=[q,p]}return p[m]/(n+m)}

/* Escucha: recibe sonido a 16 kHz y va diciendo si hay voz. Guarda los últimos segundos. */
class Escucha{
  constructor(){this.resto=new Float32Array(0);this.T=[];this.n=0;this.suelo=-50;this.voz=false;this.on=0;this.off=0;this.ini=-1;this.fin=-1;this.R=new Float32Array(BANDAS);this.nR=0}
  // devuelve cuántas tramas nuevas hay
  mete(x){const j=new Float32Array(this.resto.length+x.length);j.set(this.resto);j.set(x,this.resto.length);let i=0,k=0;
    for(;i+N<=j.length;i+=PASO,k++){const t=trama(j.subarray(i,i+N)),e=t[BANDAS];if(!this.n&&e<-88)continue; // el micrófono aún no ha arrancado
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
// por si el principio, que suena flojo, quedó tapado por el ruido
const DESDE=[-36,-28,-20,-12,-6,-1,4];
/* Vigía: avisa cuando lo que se empieza a decir se parece a las muestras. */
class Vigia{
  constructor(moldes,umbral){this.m=moldes;this.u=umbral;this.reinicia()}
  reinicia(){this.e=new Escucha();this.mejor=9;this.fin=0;this.ultima=0}
  mete(x){const e=this.e;let hay=false;
    for(let i=0;i<x.length;i+=PASO){if(!e.mete(x.subarray(i,i+PASO)))continue;
      if(e.ini<0||e.n-this.ultima<3)continue;this.ultima=e.n;
      const s=this.nota();if(s<this.mejor){this.mejor=s;this.fin=e.n}
      // espera un instante por si encaja mejor un poco después
      if(this.mejor<this.u&&(s>this.mejor+.12||e.n-this.fin>=9)){hay=true;this.ini=e.ini;break}
      if(!e.voz&&e.n-e.fin>40){this.mejor=9;e.ini=-1}}
    return hay}
  nota(){const e=this.e;let r=9;const largo=Math.max(...this.m.map(m=>m.length));if(e.n-e.ini>largo*1.5+12)return 9;
    const L=[];for(const d of DESDE){const T=e.trozo(e.ini+d,e.n),q=T.length;if(q<20)continue;const f=forma(T,e.R);
      this.m.forEach((m,i)=>{if(q>m.length*.68&&q<m.length*1.45){const s=dtw(m,f);if(!(L[i]<s))L[i]=s}})}
    const o=L.filter(x=>x!==undefined).sort((a,b)=>a-b);if(o.length>=Math.min(2,this.m.length))r=o.length>1?(o[0]+o[1])/2:o[0];return r}
}
// una muestra a partir de lo oído: las tramas con voz y un poco de margen
const muestra=e=>forma(e.trozo(e.ini-2,e.fin+3),e.R);
// cuánto se parecen entre sí las muestras: de ahí sale lo exigente que hay que ser
function exigencia(M){const L=[];M.forEach((a,i)=>M.forEach((b,j)=>{if(i<j)L.push(dtw(a,b))}));return L.sort((a,b)=>a-b)}
// el límite: holgado para tu forma de decirlo, pero siempre por debajo de lo que sacó la otra frase
const limite=(M,otra)=>{const X=exigencia(M),m=(X[2]+X[3])/2;return{m,u:Math.max(1.2,Math.min(2.4,Math.max(m*1.9,(m+Math.min(otra,4))/2),otra*.85))}};
const guarda=M=>M.map(m=>m.map(t=>Array.from(t,x=>Math.round(x*100)))),saca=M=>M.map(m=>m.map(t=>Float32Array.from(t,x=>x/100)));
// sonido listo para enviar: WAV de 16 bits
function wav(x){const b=new DataView(new ArrayBuffer(44+x.length*2)),t=(i,s)=>[...s].forEach((c,k)=>b.setUint8(i+k,c.charCodeAt()));
  t(0,'RIFF');b.setUint32(4,36+x.length*2,true);t(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,HZ,true);b.setUint32(28,HZ*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true);t(36,'data');b.setUint32(40,x.length*2,true);
  for(let i=0;i<x.length;i++)b.setInt16(44+i*2,Math.max(-1,Math.min(1,x[i]))*32767,true);return b.buffer}
const O={HZ,PASO,Escucha,Vigia,muestra,exigencia,limite,dtw,forma,guarda,saca,wav};
if(typeof module==='object')module.exports=O;else raiz.Oido=O;
})(globalThis);
