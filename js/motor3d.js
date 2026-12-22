/* Motor de la maqueta: texturas, materiales, geometría, paredes, luz y cámara.
   Los muebles de cada tipo de zona están en muebles.js (window.Muebles).
   Cuando la cámara se para, suma muchas imágenes con la luz movida un poco en cada una:
   así salen sombras suaves y rincones oscuros de verdad, y luego deja de gastar batería. */
window.Casa3D=app=>{
const T=window.THREE,$=i=>document.getElementById(i),stage=$('stage'),labs=$('labs');
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),Q=Math.PI/2,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let gl=null;
if(T)try{gl=new T.WebGLRenderer({antialias:false,alpha:true,powerPreference:'high-performance'})}catch{}
if(!gl){document.body.classList.add('nogl');return{ok:false,build(){},paint(){},layout(){},burst(){},turn(){},reset(){}}}
gl.setClearColor(0,0);gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.shadowMap.autoUpdate=false;gl.toneMapping=T.NoToneMapping;
stage.prepend(gl.domElement);

/* ---------- ruido y texturas ---------- */
let sd=11;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
const grid=new Float32Array(65536);for(let i=0;i<65536;i++)grid[i]=rnd();
const vn=(x,y,px,py)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),g=(a,b)=>grid[((a%px+px)%px&255)*256+((b%py+py)%py&255)];
  const a=g(xi,yi),b=g(xi+1,yi),c=g(xi,yi+1),d=g(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const fbm=(u,v,fx,fy,o=4)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*vn(u*fx+i*7,v*fy+i*3,fx,fy);t+=a;fx*=2;fy*=2;a*=.5}return s/t};
const mix=(a,b,k)=>a+(b-a)*k,mix3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];
const pix=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h),d=im.data;let i=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const r=fn(x/w,y/h);d[i++]=r[0];d[i++]=r[1];d[i++]=r[2];d[i++]=r[3]??255}g.putImageData(im,0,0);return c};
const draw=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c};
const tex=(c,sx,sy=sx,lin)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/sx,1/sy);t.anisotropy=8;t.encoding=lin?T.LinearEncoding:T.sRGBEncoding;return t};
// suelo de baldosas: n×n piezas por imagen, cada una con su tono y su veta
const tiles=(size,n,grout,g,fn)=>pix(size,size,(u,v)=>{const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,e=Math.min(fx,1-fx,fy,1-fy);
  if(e<g)return grout;const c=fn(u,v,grid[(i*37+j*101+5)&255]);const s=e<g*2?.94:1;return[c[0]*s,c[1]*s,c[2]*s]});
const TX={
  roble:()=>tex(pix(512,512,(u,v)=>{const a=fbm(u,v,3,40,4),b=fbm(u,v,6,150,2),k=fbm(u,v,2,9,3),c=mix3([108,91,73],[174,152,124],clamp(a*1.25-.1,0,1)*.75+k*.25);return b<.34?mix3(c,[92,74,56],.45):c}),1.3,.65),
  beige:()=>tex(tiles(768,3,[122,113,101],.007,(u,v,r)=>{const a=fbm(u+r*.3,v+r*.7,7,7,5),b=Math.abs(fbm(u+r,v,5,5,4)-.5);return mix3(mix3([168,156,140],[199,188,173],a),[150,136,119],clamp(.09-b,0,.09)*5).map(q=>q*(.965+r*.06))}),1.2),
  gris:()=>tex(tiles(768,2,[58,53,48],.005,(u,v,r)=>{const a=fbm(u+r,v+r*.4,4,4,5),b=fbm(u,v,40,40,2);return mix3([84,75,67],[124,113,103],a*.85+b*.15).map(q=>q*(.96+r*.07))}),1.2),
  azul:()=>tex(tiles(768,3,[40,51,61],.007,(u,v,r)=>{const a=fbm(u+r,v,5,30,4),b=fbm(u,v+r,4,4,3);return mix3([44,63,80],[78,101,118],a*.6+b*.4).map(q=>q*(.95+r*.1))}),1.05),
  terra:()=>tex(tiles(512,3,[132,124,116],.012,(u,v,r)=>{const a=fbm(u+r,v,9,9,4);return mix3([160,142,126],[190,172,154],a).map(q=>q*(.95+r*.09))}),1.2),
  tarima:()=>tex(pix(512,512,(u,v)=>{const j=Math.floor(v*4),r=grid[j*31+9],x=(u+r)%1,e=(v*4)%1;if(e<.02||Math.abs(x-.5)<.003)return[110,86,62];const a=fbm(u+r,v,3,60,4);return mix3([150,116,82],[206,172,130],a).map(q=>q*(.92+r*.14))}),1.6,.8),
  metro:()=>tex(draw(256,256,(g,w)=>{g.fillStyle='#eceae6';g.fillRect(0,0,w,w);g.strokeStyle='#bdb9b2';g.lineWidth=2;g.strokeRect(1,1,w-2,w-2);g.beginPath();g.moveTo(0,w/2);g.lineTo(w,w/2);g.stroke()}),.9,.6),
  azulejo:()=>tex(pix(256,1024,(u,v)=>{const y=(1-v)*2.45,x=u*4%1;let c;const s=fbm(u,v,24,40,3);
    if(y<.96){const j=y/.32%1;c=Math.min(x,1-x)<.02||Math.min(j,1-j)<.012?[74,92,105]:mix3([48,70,88],[82,107,125],s)}
    else if(y<1.02){const k=u*28%1,m=(y-.96)/.06;c=m<.18||m>.82?[60,72,88]:k<.5&&m>.3&&m<.7?[48,60,82]:[226,226,220]}
    else{const j=(y-1.02)/.42%1;c=Math.min(x,1-x)<.014||Math.min(j,1-j)<.006?[176,174,168]:mix3([196,195,190],[220,219,214],s)}return c}),1,2.45),
  gota:()=>tex(pix(256,256,(u,v)=>{const a=fbm(u,v,64,14,3),b=fbm(u,v,14,6,3);const k=clamp((a*.75+b*.5-.35)*330,0,255);return[k,k,k]}),.5,.5,1),
  trama:()=>tex(pix(128,128,(u,v)=>{const k=110+90*fbm(u,v,48,48,2)+35*Math.sin(u*402)*Math.sin(v*402);return[k,k,k]}),.12,.12,1),
  felpa:()=>tex(pix(256,256,(u,v)=>{const k=fbm(u,v,42,42,3),q=fbm(u,v,6,6,3);const c=mix3([30,31,33],[72,73,77],clamp(k*1.5-.35+q*.25,0,1));return c}),.45),
  sofa:()=>tex(pix(256,256,(u,v)=>{const k=fbm(u,v,90,90,2),q=fbm(u,v,5,5,3);return mix3([58,59,63],[98,99,104],k*.7+q*.3)}),.4),
  pelo:()=>tex(pix(256,256,(u,v)=>{const k=fbm(u,v,60,60,3),q=fbm(u,v,5,5,3);return mix3([96,97,101],[142,143,148],k*.6+q*.4)}),.6),
  geo:()=>tex(draw(256,256,(g,w)=>{g.fillStyle='#84868a';g.fillRect(0,0,w,w);g.strokeStyle='#5e6065';g.lineWidth=2;for(let i=-4;i<8;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64+128,w);g.moveTo(i*64+32,0);g.lineTo(i*64-96,w);g.stroke()}g.strokeStyle='#a5a7ab';g.lineWidth=1.5;for(let i=0;i<4;i++){g.beginPath();g.moveTo(0,i*64+20);g.lineTo(w,i*64+20);g.stroke()}}),.36),
  marmol:()=>tex(pix(256,256,(u,v)=>{const a=Math.abs(fbm(u,v,4,4,5)-.5);return mix3([150,142,128],[228,222,210],clamp(a*9,0,1))}),.7),
  encimera:()=>tex(pix(256,256,(u,v)=>{const a=fbm(u,v,3,24,4),b=fbm(u,v,50,50,2);return mix3([112,92,72],[178,154,126],a*.7+b*.3)}),.8,.5),
  hule:()=>tex(draw(700,430,(g,w,h)=>{g.fillStyle='#7d716a';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=i&1?'#8b7d75':'#574b46';g.fillRect(rnd()*w,rnd()*h,4,3)}g.fillStyle='#efe9e2';g.fillRect(46,46,w-92,h-92);g.strokeStyle='#7d3140';g.lineWidth=3;g.strokeRect(58,58,w-116,h-116);
    g.save();g.translate(w/2,h/2);g.scale(1.35,.95);g.strokeStyle='#b9836a';g.lineWidth=3;for(let k=0;k<16;k++){g.rotate(Math.PI/8);g.beginPath();g.arc(98,0,20,-1.6,1.6);g.stroke()}for(let q=4;q>0;q--)for(let k=0;k<10;k++){g.rotate(Math.PI/5);g.fillStyle=['#6b2a38','#d9b9a4','#7d3442','#e9d9cb'][q-1];g.beginPath();g.ellipse(q*18,0,q*7,q*4.4,0,0,7);g.fill();g.strokeStyle='#8a5a3f';g.lineWidth=1;g.stroke()}g.restore();for(const [x,y]of[[90,90],[w-90,90],[90,h-90],[w-90,h-90]]){g.fillStyle='#b86f52';for(let k=0;k<6;k++){g.beginPath();g.ellipse(x+Math.cos(k)*13,y+Math.sin(k)*13,12,5,k,0,7);g.fill()}}}),1),
  poster:()=>tex(draw(420,600,(g,w,h)=>{const s=g.createLinearGradient(0,0,0,h);s.addColorStop(0,'#2f373c');s.addColorStop(.42,'#6d787c');s.addColorStop(.62,'#2a3136');s.addColorStop(1,'#0e1214');g.fillStyle=s;g.fillRect(0,0,w,h);g.fillStyle='#20282a';for(let i=0;i<60;i++){g.beginPath();g.arc(rnd()*w*.4+(i&1)*w*.62,h*.42+rnd()*90-30,14+rnd()*22,0,7);g.fill()}
    g.fillStyle='#4a7389';g.beginPath();g.moveTo(40,390);g.quadraticCurveTo(60,330,130,320);g.quadraticCurveTo(190,270,270,305);g.quadraticCurveTo(370,330,385,395);g.lineTo(380,430);g.lineTo(50,430);g.fill();g.fillStyle='#16242c';g.beginPath();g.moveTo(140,322);g.quadraticCurveTo(195,284,255,310);g.lineTo(240,336);g.lineTo(150,340);g.fill();for(const x of[110,320]){g.fillStyle='#0c0f11';g.beginPath();g.arc(x,425,30,0,7);g.fill();g.strokeStyle='#a8472f';g.lineWidth=5;g.beginPath();g.arc(x,425,18,0,7);g.stroke()}
    g.fillStyle='#fff';g.font='900 54px Arial';g.textAlign='center';g.fillText('911',w/2,520);g.fillText('GT3 RS',w/2,570);g.fillRect(40,40,w-80,26)}),1),
  retrato:()=>tex(draw(200,280,(g,w,h)=>{g.fillStyle='#c9bd8f';g.fillRect(0,0,w,h);g.fillStyle='#4b5a34';g.font='900 38px Georgia';g.textAlign='center';g.fillText('WANTED',w/2,46);g.fillStyle='#7d8c58';g.fillRect(26,64,w-52,130);g.fillStyle='#4b5a34';g.beginPath();g.arc(w/2,130,42,0,7);g.fill();g.fillStyle='#efe7cd';g.fillRect(40,212,w-80,40)}),1),
  reflejo:()=>tex(draw(128,320,(g,w,h)=>{const s=g.createLinearGradient(0,0,0,h);s.addColorStop(0,'#8c8577');s.addColorStop(.5,'#a39b8c');s.addColorStop(.62,'#8b7a63');s.addColorStop(.75,'#b3a895');s.addColorStop(1,'#a89c89');g.fillStyle=s;g.fillRect(0,0,w,h);g.fillStyle='#e6e2da';g.fillRect(44,150,50,56);g.fillStyle='#8a7455';g.fillRect(40,146,58,5);g.fillStyle='#26262a';g.fillRect(8,60,18,130);g.fillStyle='#ffffff30';g.beginPath();g.moveTo(70,0);g.lineTo(110,0);g.lineTo(30,h);g.lineTo(-10,h);g.fill()}),.5,1.55),
  papel:()=>tex(draw(160,220,(g,w,h)=>{g.fillStyle='#f3f3f1';g.fillRect(0,0,w,h);g.fillStyle='#8fa5c4';for(let i=0;i<15;i++)for(let j=0;j<5;j++)g.fillRect(12+j*28,24+i*12,18+rnd()*6,4)}),1),
  // polvo general, cercos de derrames, zona de paso y motas
  mugre:()=>tex(pix(768,768,(u,v)=>{const a=fbm(u,v,5,5,5),b=fbm(u+.37,v+.61,9,9,4),c=fbm(u,v,150,150,2),d=fbm(u+.2,v+.8,34,34,3),ring=Math.abs(b-.66);
    const k=.1+clamp((a-.4)*1.5,0,.42)+clamp((d-.56)*2.2,0,.3)*clamp((a-.38)*4,0,1)+(b>.66?.2:0)+clamp(.018-ring,0,.018)*17+(c>.735?.45:0),t=c>.735?[58,44,32]:mix3([112,98,82],[84,62,42],clamp((b-.45)*4,0,1));return[...t,clamp(k,0,.85)*255]}),2.6)
};
const cache={},getTex=k=>cache[k]??=TX[k]();

/* ---------- materiales ---------- */
// c color, t textura, r rugosidad, m metal, b relieve, o opacidad, d dos caras
const DEF={
  roble:{t:'roble',r:.6},beige:{t:'beige',r:.24,f:1},gris:{t:'gris',r:.32,f:1},azul:{t:'azul',r:.3,f:1},terra:{t:'terra',r:.75,f:1},tarima:{t:'tarima',r:.45,f:1},
  metro:{t:'metro',r:.18},azulejo:{t:'azulejo',r:.24},gotele:{c:'#dddbd6',r:.85,b:'gota',bs:.0045},lila:{c:'#8d8593',r:.9,b:'gota',bs:.004},choco:{c:'#382925',r:.9,b:'gota',bs:.003},topo:{c:'#7c6a64',r:.9},hueso:{c:'#d8d3c8',r:.9,b:'gota',bs:.003},fachada:{c:'#dedad4',r:.95},canto:{c:'#f8f7f5',r:.9},
  blanco:{c:'#f3f2f0',r:.4},lacado:{c:'#f7f6f4',r:.2},crema:{c:'#e4dac2',r:.42},antra:{c:'#35383d',r:.45},negro:{c:'#141517',r:.5},goma:{c:'#1b1c1e',r:.8},loza:{c:'#fbfbfa',r:.1},cromo:{c:'#d3d6da',r:.16,m:1},inox:{c:'#a9adb1',r:.32,m:1},radiador:{c:'#ebe3cf',r:.35},pantalla:{c:'#07080a',r:.06},
  cristal:{c:'#e3eef2',r:.04,o:.2},mate:{c:'#dfe6e8',r:.4,o:.55},cielo:{c:'#b9d3e6',r:.1,o:.65},espejo:{t:'reflejo',r:.08},agua:{c:'#dff0f6',r:.05,o:.35},
  sofa:{t:'sofa',r:.95,b:'trama',bs:.006},felpa:{t:'felpa',r:1},pelo:{t:'pelo',r:1},geo:{t:'geo',r:.95,d:1},blancoT:{c:'#e6e4df',r:.95,b:'trama',bs:.003,d:1},grisT:{c:'#3c3d42',r:.75,b:'trama',bs:.003,d:1},marmol:{t:'marmol',r:.2},encimera:{t:'encimera',r:.35},haya:{c:'#cda988',r:.5},
  hule:{t:'hule',r:.35,d:1},poster:{t:'poster',r:.12},retrato:{t:'retrato',r:.3},papel:{t:'papel',r:.8},planta:{c:'#4f7a3b',r:.7,d:1},mimbre:{c:'#8d6b46',r:.9,b:'trama',bs:.02}
};
const lin=h=>new T.Color(h).convertSRGBToLinear();
// un color liso no necesita material propio: se agrupan por brillo y el color va en los vértices
const flat={},liso=key=>flat[key]??=(()=>{let d=DEF[key];if(d&&(d.t||d.b||d.o))return{k:key};if(!d){const [c,r,f]=key.split(',');d={c,r:r?+r:.75,d:f==='d',m:f==='m'?1:0}}
  return{k:'~'+(d.r<=.15?.1:d.r<=.35?.27:d.r<=.6?.45:.88)+(d.m?'m':'')+(d.d?'d':''),c:lin(d.c)}})();
function makeMat(key){
  if(key[0]==='~'){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:parseFloat(key.slice(1)),metalness:/m/.test(key)?1:0,side:/d/.test(key)?T.DoubleSide:T.FrontSide,envMapIntensity:/m/.test(key)?1.15:.6});
    m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vColor;')};m.userData={base:new T.Color(1,1,1)};return m}
  let d=DEF[key];if(!d){const [c,r,f]=key.split(',');d={c,r:r?+r:.75,d:f==='d',m:f==='m'?1:0}}
  const m=new T.MeshStandardMaterial({color:d.c?lin(d.c):0xffffff,roughness:d.r,metalness:d.m||0,side:d.d?T.DoubleSide:T.FrontSide,envMapIntensity:d.m?1.15:.6});
  if(d.t){m.map=getTex(d.t);m.emissiveMap=m.map}if(d.b){m.bumpMap=getTex(d.b);m.bumpScale=d.bs}
  if(d.o){m.transparent=true;m.opacity=d.o;m.depthWrite=false;m.envMapIntensity=1.4}
  m.userData={base:m.color.clone()};return m;
}

/* ---------- geometría ---------- */
const GC={};
function rbox(w,h,d,r=.01){ // caja con cantos suaves; coordenadas de textura en metros
  const k=[w,h,d,r].map(v=>v.toFixed(3)).join();if(GC[k])return GC[k];r=Math.min(r,w/2.02,h/2.02,d/2.02);
  const small=r<.009||Math.max(w,h,d)<.16,n=small?1:4,g=new T.BoxGeometry(2,2,2,n,n,n),p=g.attributes.position,nn=g.attributes.normal,uv=g.attributes.uv,D=[w,h,d],H=[w/2,h/2,d/2];
  for(let i=0;i<p.count;i++){const q=[p.getX(i),p.getY(i),p.getZ(i)],N=[nn.getX(i),nn.getY(i),nn.getZ(i)],ax=N.findIndex(v=>Math.abs(v)>.5);let o;
    if(small)o=q.map((v,a)=>v*H[a]);else{o=q.map((v,a)=>Math.abs(v)>.75?Math.sign(v)*H[a]:Math.abs(v)>.25?Math.sign(v)*(H[a]-r):0);const e=o.map((v,a)=>clamp(v,r-H[a],H[a]-r)),t=o.map((v,a)=>v-e[a]),l=Math.hypot(...t)||1;o=e.map((v,a)=>v+t[a]/l*r);nn.setXYZ(i,t[0]/l,t[1]/l,t[2]/l)}
    p.setXYZ(i,o[0],o[1]+H[1],o[2]);const f=[0,1,2].filter(a=>a!==ax).sort((a,b)=>D[b]-D[a]);uv.setXY(i,o[f[0]],o[f[1]])}
  return GC[k]=g;
}
const cyl=(a,b,h,n=20)=>GC['c'+[a,b,h,n]]??=new T.CylinderGeometry(a,b,h,n).translate(0,h/2,0);
const ball=()=>GC.ball??=new T.SphereGeometry(1,20,14),bola=()=>GC.bola??=new T.SphereGeometry(1,8,6);
const lathe=(pts,n=28)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),n);
function loft(nu,nv,fn,closed,su=1,sv=1){ // superficie libre: cortinas, mantas, ropa
  const P=[],U=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){P.push(...fn(i/nu,j/nv));U.push(i/nu*su,j/nv*sv)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;I.push(a,b,a+1,b,b+1,a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  if(closed){const n=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}}return g}
const OP={n:'s',s:'n',e:'w',w:'e',N:'S',S:'N',E:'W',W:'E'};let gira=0,now=null,grp='m',mx=[],buckets={},rects=[];
const _p=new T.Vector3,_q=new T.Quaternion,_e=new T.Euler,_s=new T.Vector3,top=()=>mx[mx.length-1];
const emit=(g,key,x=0,y=0,z=0,o={})=>{const m=new T.Matrix4().compose(_p.set(x,y,z),_q.setFromEuler(_e.set(o.rx||0,o.ry||0,o.rz||0,'YXZ')),_s.set(...(o.s||[1,1,1])));(buckets[grp+'|'+key]??=[]).push([g,m.premultiply(top())])};
const K={ // utensilios para muebles.js
  T,Q,clamp,rnd,fbm,lathe,loft,
  B:(w,h,d,k,x=0,y=0,z=0,o={})=>emit(rbox(w,h,d,o.r),k,x,y,z,o),
  C:(a,b,h,k,x=0,y=0,z=0,o={})=>emit(cyl(a,b,h,o.n||(Math.max(a,b)<.03?10:20)),k,x,y,z,o),
  S:(a,b,c,k,x=0,y=0,z=0,o={})=>emit(Math.max(a,b,c)<.03?bola():ball(),k,x,y,z,{...o,s:[a,b,c]}),
  G:emit,
  L:(pts,k,x=0,y=0,z=0,o={})=>emit(lathe(pts,o.n),k,x,y,z,o),
  muro:(w,h,d,k,x,y,z)=>{const g=new T.BoxGeometry(w,h,d),u=g.attributes.uv,p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++)u.setXY(i,Math.abs(n.getX(i))>.5?p.getZ(i):p.getX(i),Math.abs(n.getY(i))>.5?p.getZ(i):p.getY(i)+y+h/2);emit(g,k,x,y+h/2,z)},
  tubo:(a,b,r,k)=>{const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A),l=d.length(),m=new T.Matrix4().compose(A,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1));(buckets[grp+'|'+k]??=[]).push([cyl(r,r,+l.toFixed(3),8),m.premultiply(top())])},
  lamina:(w,h,k,x,y,z,o={})=>emit(GC['p'+w+h]??=new T.PlaneGeometry(w,h),k,x,y,z,o),
  en:(x,z,rot,fn,w=0,d=0,y=0)=>{mx.push(new T.Matrix4().multiplyMatrices(top(),new T.Matrix4().makeRotationY(rot).setPosition(x,y,z)));fn();mx.pop();if(w&&mx.length===1){const q=Math.abs(Math.sin(rot))>.5;rects.push([x,z,q?d:w,q?w:d])}},
  pared:(s,fn)=>{const g=grp;grp=gira?OP[s]:s;fn();grp=g} // lo que cuelga de una pared: solo se ve cuando esa pared está entera
};
// adornos propios de una zona: vienen en el archivo con la casa de cada uno, no en el código
function adornos(r){const A=r.adornos,num=v=>typeof v==='number'&&isFinite(v);if(!A||!Array.isArray(A.piezas))return;
  for(const [n,src] of Object.entries(A.img||{})){const k='img-'+r.id+'-'+n;if(DEF[k]||!/^data:image\/(png|jpeg|webp);base64,/.test(src))continue;DEF[k]={t:k,r:.95,d:1};
    TX[k]=()=>{const t=tex(draw(2,2,(g,w,h)=>{g.fillStyle='#b9b6b0';g.fillRect(0,0,w,h)}),1),im=new Image();im.onload=()=>{t.image=draw(im.width,im.height,g=>g.drawImage(im,0,0));t.needsUpdate=true;dirty=true;inval()};im.src=src;return t}}
  for(const p of A.piezas.slice(0,80))if(['B','C','S','lamina'].includes(p?.f)&&Array.isArray(p.a)&&Array.isArray(p.en)&&p.en.length===3&&p.en.every(num))
    K.en(...p.en,()=>K[p.f](...p.a.map(v=>typeof v==='string'&&v.startsWith('img:')?'img-'+r.id+'-'+v.slice(4):v)))}
function fuse(list,off){ // une piezas [geometría, posición, color] en una sola malla
  let nv=0,ni=0;for(const [q] of list){nv+=q.attributes.position.count;ni+=q.index?q.index.count:q.attributes.position.count}
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),C=list[0][2]?new Float32Array(nv*3):null,I=new Uint32Array(ni),nm=new T.Matrix3(),v=new T.Vector3();let a=0,b=0;
  for(const [q,m,c] of list){const p=q.attributes.position,n=q.attributes.normal,u=q.attributes.uv,ix=q.index?.array,o=off?(m.elements[12]*3.7+m.elements[13]*5.1+m.elements[14]*2.3)%1:0;nm.getNormalMatrix(m);
    for(let j=0,k=ix?ix.length:p.count;j<k;j++)I[b++]=(ix?ix[j]:j)+a;
    for(let j=0;j<p.count;j++,a++){v.fromBufferAttribute(p,j).applyMatrix4(m).toArray(P,a*3);v.fromBufferAttribute(n,j).applyMatrix3(nm).normalize().toArray(N,a*3);U[a*2]=u.getX(j)+o;U[a*2+1]=u.getY(j)+o;if(C)c.toArray(C,a*3)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));if(C)g.setAttribute('color',new T.BufferAttribute(C,3));g.setIndex(new T.BufferAttribute(I,1));return g}
function bake(rec){
  const by={};for(const [k,list] of Object.entries(buckets)){const i=k.indexOf('|'),g=k.slice(0,i),key=k.slice(i+1),f=key==='_cast'?{k:key}:liso(key);const L=by[g+'|'+f.k]??=[];for(const e of list)L.push([e[0],e[1],f.c])}
  for(const [k,list] of Object.entries(by)){const i=k.indexOf('|'),g=k.slice(0,i),key=k.slice(i+1),mat=key==='_cast'?castMat:rec.mats[key]??=makeMat(key),e=new T.Mesh(fuse(list,key==='roble'),mat);e.castShadow=!mat.transparent;e.receiveShadow=true;(rec.g[g]??=(q=>{rec.root.add(q);return q})(new T.Group())).add(e)}
  buckets={};
}
const castMat=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false});

/* ---------- escena, luces y pasadas ---------- */
const scene=new T.Scene(),cam=new T.PerspectiveCamera(20,1,.5,160);
const hemi=new T.HemisphereLight(0xffffff,0xd8c8b4,.3),sun=new T.DirectionalLight(0xfff1dc,1),sky=new T.DirectionalLight(0xe9f1ff,1),lamp=new T.SpotLight(0xfff4e2,0,14,1.22,.5,1.1);
for(const l of[sun,sky,lamp]){l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.autoUpdate=false;scene.add(l,l.target)}
lamp.shadow.mapSize.set(1024,1024);lamp.shadow.camera.near=.08;lamp.shadow.bias=-.002;for(const l of[sun,sky]){l.shadow.bias=-.0004;l.shadow.normalBias=.022}
scene.add(hemi);
function mkEnv(){ // estudio que se refleja en suelos, cristales y metales
  const s=new T.Scene(),w=new T.Mesh(new T.BoxGeometry(20,10,20),new T.MeshBasicMaterial({color:0x8d8a88,side:T.BackSide}));s.add(w);
  const p=(x,y,z,a,b,i,rx=Q,ry=0)=>{const m=new T.Mesh(new T.PlaneGeometry(a,b),new T.MeshBasicMaterial({side:T.DoubleSide}));m.material.color.setRGB(i,i,i*1.03);m.position.set(x,y,z);m.rotation.set(rx,ry,0);s.add(m)};
  p(0,4.9,-3,9,3,5);p(-5,4.9,4,3,5,4);p(9.8,1.5,0,9,4,2.2,0,Q);p(0,-4.9,0,20,20,.35);
  const g=new T.PMREMGenerator(gl);scene.environment=g.fromScene(s,.03,.1,60).texture;g.dispose()}
mkEnv();
const ground=new T.Mesh(new T.PlaneGeometry(80,80).rotateX(-Q),new T.ShadowMaterial({color:0x0c0a12,opacity:.34}));ground.position.y=-.22;ground.receiveShadow=true;scene.add(ground);

const quad=new T.Mesh(new T.PlaneGeometry(2,2)),qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1);qs.add(quad);quad.frustumCulled=false;
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',pass=(u,fs)=>new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 v;'+fs,blending:T.NoBlending,depthTest:false,depthWrite:false});
const addM=pass({a:{value:null},b:{value:null},k:{value:1}},'uniform sampler2D a,b;uniform float k;void main(){gl_FragColor=mix(texture2D(a,v),texture2D(b,v),k);}');
const showM=pass({a:{value:null},b:{value:null},k:{value:0},e:{value:1}},`uniform sampler2D a,b;uniform float k,e;
  vec3 fit(vec3 x){vec3 p=x*(x+.0245786)-.000090537,q=x*(.983729*x+.432951)+.238081;return p/q;}
  void main(){vec4 c=mix(texture2D(a,v),texture2D(b,v),k);vec3 x=c.a>.002?c.rgb/c.a:vec3(0.);
    const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
    x=clamp(B*fit(A*(x*e/.6)),0.,1.);x=mix(12.92*x,1.055*pow(x,vec3(1./2.4))-.055,step(.0031308,x));
    x+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(clamp(x,0.,1.)*c.a,c.a);}`);
let RT=null;
function targets(w,h){if(RT)Object.values(RT).forEach(t=>t.dispose());const mk=(type,depth)=>new T.WebGLRenderTarget(w,h,{type,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:depth,stencilBuffer:false});
  let ty=T.HalfFloatType,s=mk(ty,true);gl.setRenderTarget(s);const c=gl.getContext();if(c.checkFramebufferStatus(c.FRAMEBUFFER)!==c.FRAMEBUFFER_COMPLETE){s.dispose();ty=T.UnsignedByteType;s=mk(ty,true);N=24}gl.setRenderTarget(null);
  RT={s,p:mk(ty,true),a:mk(ty,false),b:mk(ty,false)}}
const blit=(m,t)=>{quad.material=m;gl.setRenderTarget(t);gl.render(qs,qc)};

/* ---------- construir la casa ---------- */
const FLO={salon:'beige',vestidor:'beige',dormitorio:'beige',pasillo:'beige',entrada:'beige',cocina:'gris',bano:'azul',terraza:'terra',lavadero:'gris'};
const PAINT={salon:'lila',vestidor:'hueso',dormitorio:{n:'choco',e:'choco',w:'choco',s:'topo'},bano:'azulejo',cocina:'metro',pasillo:'gotele',entrada:'gotele',terraza:'fachada'};
const LOW=1.05,TALL=2.45,STUB=.1,SIDES={n:[0,-1],s:[0,1],w:[-1,0],e:[1,0]};
let house=new T.Group(),rv={},fx=[],BX={w:9,d:12,x:4.5,z:6},casters=null;scene.add(house);
const out=r=>r.t==='terraza';
function openings(R){ // huecos en coordenadas de la casa; si una zona no los trae, se abre una puerta en su pared compartida más larga
  const O=[];for(const r of R)for(const o of r.o||[]){const h=o.s==='n'||o.s==='s',c=o.s==='n'?r.z:o.s==='s'?r.z+r.d:o.s==='w'?r.x:r.x+r.w,m=(h?r.x:r.z)+o.p;O.push({...o,h,c,a:m-o.w/2,b:m+o.w/2,id:r.id})}
  for(const r of R)if(!r.o){let best=null;for(const q of R){if(q===r)continue;for(const [h,c]of[[1,r.z],[1,r.z+r.d],[0,r.x],[0,r.x+r.w]]){const e=h?[q.z,q.z+q.d]:[q.x,q.x+q.w];if(!e.some(v=>Math.abs(v-c)<.01))continue;const a=h?Math.max(r.x,q.x):Math.max(r.z,q.z),b=h?Math.min(r.x+r.w,q.x+q.w):Math.min(r.z+r.d,q.z+q.d),l=b-a-(q.t==='bano'?4:0)-(out(q)&&!out(r)?2:0)+(q.t==='pasillo'?3:0);if(b-a>=.95&&(!best||l>best.l))best={l,h:!!h,c,a:(a+b)/2-.4,b:(a+b)/2+.4,k:'puerta',id:r.id,g:1}}}
    if(best&&!O.some(o=>o.h===best.h&&Math.abs(o.c-best.c)<.01&&o.a<best.b&&o.b>best.a))O.push(best)}
  return O}
function walls(r,R,O,cast){
  for(const s of'nsew'){const h=s==='n'||s==='s',inn=s==='n'||s==='w'?1:-1,c=s==='n'?r.z:s==='s'?r.z+r.d:s==='w'?r.x:r.x+r.w,a0=h?r.x:r.z,len=h?r.w:r.d,P=PAINT[r.t]||'hueso',paint=typeof P==='string'?P:P[r.giro?OP[s]:s];
    const near=(t,d)=>R.find(o=>o!==r&&(h?t>o.x&&t<o.x+o.w&&c-inn*d>o.z&&c-inn*d<o.z+o.d:t>o.z&&t<o.z+o.d&&c-inn*d>o.x&&c-inn*d<o.x+o.w));
    const ops=O.filter(o=>o.h===h&&Math.abs(o.c-c)<.01&&o.b>a0&&o.a<a0+len).sort((a,b)=>a.a-b.a),runs=[];
    for(let i=0;i<Math.round(len*4);i++){const t=a0+i/4+.125,n=near(t,.12);let k=ops.some(o=>o.k==='abierto'&&t>o.a&&t<o.b)?'':out(r)?(n?(out(n)?'':'w'):'rail'):n?'w':'x';const l=runs[runs.length-1];if(l&&l.k===k)l.b=t+.125;else runs.push({k,a:t-.125,b:t+.125})}
    // pieza de pared: media pared por dentro (con su pintura) y otra media por fuera si da a la calle
    const box=(a,b,y0,y1,key,t0,t1)=>{if(b-a<.004||y1-y0<.004)return;const L=b-a,D=Math.abs(t1-t0),g=new T.BoxGeometry(h?L:D,y1-y0,h?D:L),u=g.attributes.uv,p=g.attributes.position,n=g.attributes.normal,mc=(a+b)/2,cc=c+inn*(t0+t1)/2;
      for(let i=0;i<p.count;i++){const along=(h?p.getX(i):p.getZ(i))+mc-a0,y=p.getY(i)+(y0+y1)/2,ax=Math.abs(n.getY(i))>.5;u.setXY(i,ax?p.getX(i):along,ax?p.getZ(i):y)}emit(g,key,h?mc:cc,(y0+y1)/2,h?cc:mc)};
    for(const run of runs){if(!run.k)continue;
      if(run.k==='rail'){grp='m';box(run.a-.05,run.b+.05,0,.5,'fachada',-.1,.03);box(run.a-.05,run.b+.05,.5,.53,'canto',-.12,.05);for(let q=run.a;q<=run.b+.01;q+=.25)K.B(.02,.45,.02,'antra',h?q:c-inn*.035,.52,h?c-inn*.035:q);box(run.a-.02,run.b+.02,.95,.99,'antra',-.06,-.01);continue}
      const ext=run.k==='x',th=ext?-.1:0,mine=ops.filter(o=>o.k!=='abierto'&&o.b>run.a+.01&&o.a<run.b-.01),V=cast?[['c',TALL]]:[[s+'l',LOW],[s+'t',TALL],[s+'b',STUB]];
      for(const [g,H]of V){grp=g;const wall=(a,b,y0,y1,cap)=>{if(cast){box(a,b,y0,y1,'_cast',ext?-.08:0,.055);return}box(a,b,y0,y1,paint,0,.06);if(ext)box(a-(a<=run.a+.001?.1:0),b+(b>=run.b-.001?.1:0),y0,y1,'fachada',-.1,0);if(cap)box(a-(ext&&a<=run.a+.001?.1:0),b+(ext&&b>=run.b-.001?.1:0),y1,y1+.012,'canto',th-.001,.061);
          if(y0===0&&!cast&&!/bano|cocina|terraza/.test(r.t))box(a,b,0,Math.min(.075,y1),'#cdbfac,.4',.06,.071)};
        let p=run.a;for(const o of mine){const a=Math.max(run.a,o.a),b=Math.min(run.b,o.b),sill=o.k==='ventana'?(o.y||.9):0,head=o.k==='ventana'?2.1:2.06;wall(p,a,0,H,1);if(sill)wall(a,b,0,Math.min(sill,H),1);if(H>head)wall(a,b,head,H,1);p=b;
          if(cast)continue;const fr=(x0,x1,y0,y1,k='crema',t0=-.012,t1=.078)=>box(x0,x1,y0,Math.min(y1,H),k,t0,t1),top=Math.min(head,H);
          if(H>STUB||!sill){fr(a-.055,a+.012,Math.max(0,sill-.05),head+.05);fr(b-.012,b+.055,Math.max(0,sill-.05),head+.05);if(H>head)fr(a-.05,b+.05,head-.01,head+.055);if(sill&&H>sill)fr(a-.07,b+.07,sill-.05,sill+.005,'crema',-.012,.1)}
          if(H===STUB)continue;
          const own=o.id===r.id,m=(a+b)/2,W=b-a;
          if(o.k==='ventana'||o.k==='balcon'){const n=2,L=W/n,cl=o.cerrada;for(let i=0;i<n;i++){const x=a+L*i,y0=sill+.01;fr(x+.012,x+.06,y0,head,'crema',.0,.045);fr(x+L-.06,x+L-.012,y0,head,'crema',.0,.045);if(H>head){fr(x+.05,x+L-.05,head-.06,head,'crema',.0,.045);fr(x+.05,x+L-.05,y0,y0+.06,'crema',.0,.045);
                if(cl){fr(x+.05,x+L-.05,y0+.05,head-.05,'#dccfb2,.5',.004,.03);for(const [q,w]of[[.08,.42],[.56,.9]])fr(x+.1,x+L-.1,y0+(head-y0)*q,y0+(head-y0)*w,'crema',.028,.04)}else fr(x+.05,x+L-.05,y0+.05,head-.05,'cielo',.01,.02);
              }else if(H>y0)fr(x+.05,x+L-.05,y0,H,cl?'#dccfb2,.5':'cielo',.008,.025)}}
          else if(own&&o.k==='entrada'){fr(a+.012,b-.012,.01,top,'crema',-.03,.03);if(H>1.1){K.B(...(h?[.045,.2,.02]:[.02,.2,.045]),'#3c3e42,.35,m',h?b-.1:c+inn*.04,.95,h?c+inn*.04:b-.1);K.B(...(h?[.13,.02,.02]:[.02,.02,.13]),'cromo',h?b-.15:c+inn*.065,1.05,h?c+inn*.065:b-.15);if(H>1.6)for(const y of[1.5,.86])K.B(.03,.03,.012,'inox',h?(a+b)/2:c+inn*.034,y,h?c+inn*.034:(a+b)/2,{r:.012});for(const y of[.25,.8,1.3,1.8])if(H>y+.1)K.B(.018,.13,.018,'inox',h?a+.01:c+inn*.034,y,h?c+inn*.034:a+.01)}}
          else if(own){ // hoja abierta hacia dentro
            const e=o.g||1,hx=e>0?b-.015:a+.015,ang=(o.ang??1.42),L=W-.03,X=h?hx:c+inn*.07,Z=h?c+inn*.07:hx,hh=Math.min(2.02,H-.005);
            let ry;if(h)ry=e>0?(inn>0?Math.PI+ang:Math.PI-ang):(inn>0?-ang:ang);else ry=e>0?(inn>0?Q-ang:Q+ang):(inn>0?-Q+ang:-Q-ang);
            mx.push(new T.Matrix4().multiplyMatrices(top_(),new T.Matrix4().makeRotationY(ry).setPosition(X,.008,Z)));
            if(o.k==='vidriera'){K.B(.1,hh,.036,'crema',.05,0);K.B(.1,hh,.036,'crema',L-.05,0);K.B(L-.18,Math.min(.45,hh),.036,'crema',L/2,0);K.B(L-.18,hh-.45,.012,'mate',L/2,.45);if(H>2){K.B(L-.18,.12,.036,'crema',L/2,1.9);K.B(L-.18,.05,.036,'crema',L/2,1.15)}}
            else{K.B(L,hh,.036,'crema',L/2,0);for(const q of[.24,.5,.76])K.B(.012,hh-.04,.04,'#d3c8ae,.5',L*q,.02)}
            if(H>1.02)for(const q of[-1,1]){K.B(.04,.14,.012,'inox',L-.07,.93,q*.022);K.B(.11,.018,.018,'cromo',L-.1,1.02,q*.05)}mx.pop()}
        }wall(p,run.b,0,H,1)}
    }
  }grp='m'}
const top_=top;
function build(){
  for(const v of Object.values(rv)){v.root.traverse(o=>o.isMesh&&o.geometry.dispose());Object.values(v.mats).forEach(m=>m.dispose())}
  if(!Object.keys(rv).length)c.D=0;scene.remove(house);house=new T.Group();scene.add(house);rv={};fx=[];casters=null;const R=app.rooms();if(!R.length){dirty=true;inval();return}
  const x0=Math.min(...R.map(r=>r.x)),x1=Math.max(...R.map(r=>r.x+r.w)),z0=Math.min(...R.map(r=>r.z)),z1=Math.max(...R.map(r=>r.z+r.d));
  BX={w:x1-x0,d:z1-z0,x:(x0+x1)/2,z:(z0+z1)/2};house.position.set(-BX.x,0,-BX.z);const O=openings(R);
  const rec=()=>{const v={mats:{},g:{},root:new T.Group()};house.add(v.root);return v};
  for(const r of R){
    now=rv[r.id]=rec();Object.assign(now,{x:r.x+r.w/2-BX.x,z:r.z+r.d/2-BX.z,w:r.w,d:r.d,t:r.t,giro:r.giro?Math.PI:0});rects=[];buckets={};grp='m';
    mx=[new T.Matrix4()];K.B(r.w+.2,.2,r.d+.2,'fachada',r.x+r.w/2,-.204,r.z+r.d/2,{r:.004});walls(r,R,O);
    gira=r.giro?1:0;mx=[new T.Matrix4().makeRotationY(gira*Math.PI).setPosition(r.x+r.w/2,0,r.z+r.d/2)];sd=[...r.id].reduce((a,c)=>a*31+c.charCodeAt()&0xffffff,77)+1;(Muebles[r.t]||Muebles.vacio)(K,r.w,r.d);adornos(r);if(gira)rects.forEach(q=>{q[0]*=-1;q[1]*=-1});gira=0;bake(now);
    const fk=FLO[r.t]||'tarima',g=new T.PlaneGeometry(r.w,r.d).rotateX(-Q),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)+r.w/2+(r.x%1.2),p.getZ(i)+r.d/2+(r.z%1.2));
    const f=now.floor=new T.Mesh(g,now.mats['_'+fk]=makeMat(fk));f.position.set(r.x+r.w/2,0,r.z+r.d/2);f.receiveShadow=true;f.userData={id:r.id};now.root.add(f);
    const dg=g.clone(),du=dg.attributes.uv;for(let i=0;i<du.count;i++)du.setXY(i,p.getX(i)+r.x*1.7,p.getZ(i)+r.z*1.3);
    const dm=now.dirt=new T.Mesh(dg,new T.MeshStandardMaterial({map:getTex('mugre'),transparent:true,opacity:0,roughness:1,depthWrite:false,envMapIntensity:.2}));dm.position.set(f.position.x,.004,f.position.z);dm.receiveShadow=true;now.root.add(dm);now.mats._dirt=dm.material;dm.material.userData={base:dm.material.color.clone()};
    // suciedad con volumen: pelusas, papeles, un calcetín y migas
    now.mess=[];const N=clamp(Math.round(r.w*r.d*1.3),6,18),mm=now.mats['~.88']??=makeMat('~.88');
    for(let i=0;i<N;i++){let x,z,ok=0;for(let k=0;k<40&&!ok;k++){x=(rnd()-.5)*(r.w-.5);z=(rnd()-.5)*(r.d-.4);ok=!rects.some(q=>Math.abs(x-q[0])<q[2]/2+.08&&Math.abs(z-q[1])<q[3]/2+.08)}if(!ok)continue;
      const li=[],m=(g,k,X,Y,Z,s=[1,1,1],q=1)=>li.push([g,new T.Matrix4().compose(_p.set(X,Y,Z),_q.setFromEuler(_e.set(rnd()*3*q,rnd()*6*q,0)),_s.set(...s)),liso(k).c]),e=new T.Mesh();e.position.set(f.position.x+x,.006,f.position.z+z);e.rotation.y=rnd()*6.3;
      const k=i%5;if(k===0||k===3)for(let j=0;j<9;j++)m(bola(),'#6f6a68,1',(rnd()-.5)*.09,.016,(rnd()-.5)*.09,[.012+rnd()*.022,.009+rnd()*.01,.012+rnd()*.02]);
      else if(k===1)m(GC.ico??=(()=>{const g=new T.IcosahedronGeometry(.05,2),p=g.attributes.position;for(let q=0;q<p.count;q++){const a=p.getX(q),b=p.getY(q),e=p.getZ(q),f=1+.2*Math.sin(a*130+b*70)*Math.sin(b*110+e*90)+.1*Math.sin(e*210+a*160);p.setXYZ(q,a*f,b*f,e*f)}g.computeVertexNormals();return g})(),'#ecebe7,.9',0,.042,0,[1,.85,1.1]);
      else if(k===2&&i<6&&/salon|dormitorio|vestidor|peques/.test(r.t)){const c=['#2d3340,.95','#d9d6d0,.95'][i&1];for(const q of[[.07,.045,.17,0,0,0],[.12,.045,.07,.035,0,.075]])m(rbox(q[0],q[1],q[2],.02),c,q[3],q[4],q[5],[1,1,1],0)}
      else for(let j=0;j<14;j++)m(bola(),'#7a5534,1',(rnd()-.5)*.22,.004,(rnd()-.5)*.22,[.004+rnd()*.006,.004,.004+rnd()*.005]);
      e.geometry=fuse(li);e.material=mm;e.castShadow=e.receiveShadow=true;e.userData={s:0,t:0};e.visible=false;now.root.add(e);now.mess.push(e)}
  }
  // paredes completas invisibles: solo tapan la luz de las lámparas en la vista de luces
  now=casters=rec();mx=[new T.Matrix4()];buckets={};for(const r of R)if(!out(r))walls(r,R,O,true);bake(casters);
  app.labels();last_='';still_=null;paint();
}

/* ---------- estado → aspecto ---------- */
const VIEW={salon:[.34,.62],vestidor:[-.42,.7],dormitorio:[Math.PI-.24,.72],bano:[-Q,.8],cocina:[Math.PI+.34,.68],pasillo:[-1.12,.74],entrada:[Math.PI-.4,.74],terraza:[.3,.8]};
const AZ=.14,EL=1.08;let last_='',prevSel=null,night=false,rest=false,lit=[],focus=null,dirty=true,n=0;
const turnTo=(a)=>a+Math.round((goal.az-a)/(2*Math.PI))*2*Math.PI;
function paint(){
  const s=app.state(),sig=[s.layer,s.rest,s.dark,s.focus,...Object.keys(rv).map(id=>{const r=s.S[id];return r?Math.round(app.fresh(r)*50)+(r.light?'l':''):''})].join();
  if(s.focus!==prevSel){prevSel=s.focus;const v=rv[s.focus];goal.zoom=1;if(v){const w=VIEW[v.t]||[.4,.7];goal.az=turnTo(w[0]+v.giro);goal.el=w[1]}else{goal.az=turnTo(AZ);goal.el=EL}}
  if(sig===last_)return;last_=sig;still_=null;night=s.layer==='luces'&&!s.rest;rest=s.rest;focus=rv[s.focus]?s.focus:null;lit=[];
  showM.uniforms.e.value=rest?.36:night?1.05:s.dark?.72:.86;ground.material.opacity=rest?0:night||s.dark?.5:s.focus?.2:.3;
  for(const [id,v]of Object.entries(rv)){const r=s.S[id];if(!r)continue;const f=app.fresh(r),l=clamp((.55-f)/.55,0,1);v.dirt.material.opacity=l*.95;v.dirt.visible=l>.01;v.mats['_'+(FLO[v.t]||'tarima')].roughness=(DEF[FLO[v.t]||'tarima'].r)+l*.35;
    const k=clamp((.45-f)/.45,0,1);v.mess.forEach((g,i)=>g.userData.t=i<Math.round(v.mess.length*k)?1:0);v.lit=night&&!!r.light;if(v.lit&&(!focus||focus===id))lit.push(v)}
  dirty=true;inval()}

/* ---------- luz de cada muestra ---------- */
const hal=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
let N=still?64:96;
let still_=null;
function light(i){
  const pre=i<0,key=pre?[focus,night,rest].join():null,keep=pre&&still_===key;still_=key;const f=rv[focus],R=f?Math.hypot(f.w,f.d)/2+1.6:Math.hypot(BX.w,BX.d)/2+1,tx=f?f.x:0,tz=f?f.z:0;
  const dir=(l,az,el)=>{if(keep)return;const c=Math.cos(el);l.position.set(tx+Math.sin(az)*c*30,Math.sin(el)*30,tz+Math.cos(az)*c*30);l.target.position.set(tx,0,tz);const s=l.shadow.camera;if(s.right!==R){Object.assign(s,{left:-R,right:R,top:R,bottom:-R,near:30-R-3,far:30+R+3});s.updateProjectionMatrix()}l.shadow.needsUpdate=true};
  const D=night?0:1;
  if(!night){const j=pre?[0,0]:[hal(i+1,2)-.5,hal(i+1,3)-.5];dir(sun,c.az-.95+j[0]*.2,.88+j[1]*.17);sun.intensity=1.4;
    if(pre){dir(sky,c.az+.5,1.3);sky.intensity=.5;hemi.intensity=.62}else{dir(sky,hal(i+1,5)*2*Math.PI,Math.asin(.22+.78*hal(i+1,7)));sky.intensity=1.5;hemi.intensity=.2}lamp.intensity=0;hemi.color.set(0xffffff);hemi.groundColor.set(0xd9c7b2)}
  else{sun.intensity=0;hemi.color.set(0x8fa3d8);hemi.groundColor.set(0x2a2a3c);if(pre){dir(sky,c.az-.6,1.2);sky.intensity=.1;hemi.intensity=.16;lamp.intensity=0}
    else{dir(sky,hal(i+1,5)*2*Math.PI,Math.asin(.25+.75*hal(i+1,7)));sky.intensity=.13;hemi.intensity=.07;
      if(lit.length){const v=lit[i%lit.length],k=Math.floor(i/lit.length)+1;lamp.position.set(v.x+(hal(k,2)-.5)*Math.min(.7,v.w*.3),2.3,v.z+(hal(k,3)-.5)*Math.min(.7,v.d*.3));lamp.target.position.set(lamp.position.x,0,lamp.position.z+.001);lamp.intensity=2.5*lit.length*(v.t==='terraza'?.6:1);lamp.shadow.needsUpdate=true}else lamp.intensity=0}}
  scene.environment&&setEnv(night?(pre?.1:.05):1);
  if(casters){casters.root.visible=night&&!pre}
  for(const v of Object.values(rv))if(v.em!==(pre&&v.lit?1:0)){v.em=pre&&v.lit?1:0;for(const m of Object.values(v.mats))if(m.emissive)m.emissive.copy(m.userData.base).multiplyScalar(v.em*.62)}
}
let envK=-1;const setEnv=k=>{if(k===envK)return;envK=k;for(const v of Object.values(rv))for(const m of Object.values(v.mats)){m.userData.env??=m.envMapIntensity;m.envMapIntensity=m.userData.env*k}};

/* ---------- cámara ---------- */
const c={az:AZ-.7,el:EL,fov:20,tx:0,ty:0,tz:0,D:0,sx:0,sy:0},goal={az:AZ,el:EL,zoom:1};let moving=false,W=1,H=1,free={x:0,y:0,w:1,h:1},raf=0,last=0;
const inval=()=>{if(!raf)raf=requestAnimationFrame(frame)};
const back=(s,az)=>SIDES[s][0]*Math.sin(az)+SIDES[s][1]*Math.cos(az)<.2; // pared del fondo: su cara exterior no mira a la cámara
function want(){
  const f=rv[focus],B=f?[f.x,f.z,f.w/2+.12,f.d/2+.12]:[0,0,BX.w/2+.12,BX.d/2+.12],fov=f?30:20,pts=[],tall=f&&f.t!=='terraza';
  for(const i of[-1,1])for(const j of[-1,1]){const hi=f?(tall&&(back(i<0?'w':'e',c.az)||back(j<0?'n':'s',c.az))?TALL:.9):LOW;for(const y of[-.1,hi])pts.push([B[0]+i*B[2],y,B[1]+j*B[3]])}
  const T_=[B[0],f?.7:.4,B[1]],sa=Math.sin(c.az),ca=Math.cos(c.az),se=Math.sin(c.el),ce=Math.cos(c.el),F=H/2/Math.tan(fov*Math.PI/360);
  const P=pts.map(p=>{const x=p[0]-T_[0],y=p[1]-T_[1],z=p[2]-T_[2];return[x*ca-z*sa,y*ce-(x*sa+z*ca)*se,y*se+(x*sa+z*ca)*ce]});
  const bb=D=>{let a=1e9,b=-1e9,e=1e9,g=-1e9;for(const p of P){const k=F/Math.max(.3,D-p[2]),x=p[0]*k,y=p[1]*k;a=Math.min(a,x);b=Math.max(b,x);e=Math.min(e,y);g=Math.max(g,y)}return[a,b,e,g]};
  let lo=3,hi=150;for(let i=0;i<26;i++){const m=(lo+hi)/2,q=bb(m);if(q[1]-q[0]>free.w||q[3]-q[2]>free.h)lo=m;else hi=m}const D=hi/goal.zoom,q=bb(D);
  return{fov,tx:T_[0],ty:T_[1],tz:T_[2],D,sx:free.x+free.w/2-W/2-(q[0]+q[1])/2,sy:H/2-free.y-free.h/2-(q[2]+q[3])/2}}
function setCam(jx,jy){const ce=Math.cos(c.el);cam.position.set(c.tx+Math.sin(c.az)*ce*c.D,c.ty+Math.sin(c.el)*c.D,c.tz+Math.cos(c.az)*ce*c.D);cam.lookAt(c.tx,c.ty,c.tz);cam.fov=c.fov;cam.aspect=W/H;cam.near=Math.max(.3,c.D-14);cam.far=c.D+16;cam.updateProjectionMatrix();
  const e=cam.projectionMatrix.elements;e[8]=-(c.sx+jx)*2/W;e[9]=-(c.sy+jy)*2/H;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld()}
function step(dt){
  const k=still||!c.D?1:1-Math.exp(-dt*6.5);let go=false;for(const p of['az','el']){const d=goal[p]-c[p];c[p]=Math.abs(d)<.0006?goal[p]:c[p]+d*k;if(Math.abs(d)>.0006)go=true}
  const w=want(),first=!c.D,tol={fov:.02,tx:.003,ty:.003,tz:.003,D:.012,sx:.25,sy:.25};for(const p in tol){const d=w[p]-c[p];if(first||Math.abs(d)<tol[p])c[p]=w[p];else{c[p]+=d*k;go=true}}
  for(const v of Object.values(rv))for(const g of v.mess){const u=g.userData,d=u.t-u.s;if(d){u.s=Math.abs(d)<.02||still?u.t:u.s+d*k;g.scale.setScalar(Math.max(.001,u.s));g.visible=u.s>.02;go=true}}
  fx=fx.filter(f=>{f.life-=dt;f.g.children.forEach(o=>{o.position.y+=o.userData.v*dt;o.position.x+=Math.sin(f.life*4+o.userData.v*9)*.003});f.m.opacity=clamp(f.life*.8,0,.5);if(f.life<=0){house.remove(f.g);f.m.dispose();return false}return go=true});
  return go}
function vis(){for(const [id,v]of Object.entries(rv)){const on=!focus||focus===id;v.root.visible=on;if(!on)continue;for(const s of'nsew'){const b=focus&&back(s,c.az),set=(k,q)=>{if(v.g[k])v.g[k].visible=q};set(s+'l',!focus);set(s+'t',!!focus&&b);set(s+'b',!!focus&&!b);set(s.toUpperCase(),!!focus&&b)}}}
const lv=new T.Vector3();
function place(){const L=[];for(const el of labs.children){const v=rv[el.dataset.id];if(!v)continue;lv.set(v.x,.35,v.z).project(cam);L.push({el,x:(lv.x+1)/2*W,y:(1-lv.y)/2*H,w:el.offsetWidth/2,h:el.offsetHeight/2})}
  L.sort((a,b)=>a.y-b.y);L.forEach((a,i)=>{for(let j=0;j<i;j++){const b=L[j],o=a.h+b.h+3-(a.y-b.y);if(o>0&&Math.abs(a.x-b.x)<a.w+b.w+2)a.y+=o}
    a.x=clamp(a.x,a.w+6,W-a.w-6);a.el.style.transform=`translate(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px) translate(-50%,-50%)`})}
function frame(t){
  raf=0;if(!RT||gl.getContext().isContextLost())return;const dt=moving?clamp((t-last)/1000,.001,.4):.016;last=t;moving=true;const go=step(dt);
  if(go||dirty){dirty=false;n=0;vis();light(-1);gl.shadowMap.needsUpdate=true;setCam(0,0);gl.setRenderTarget(RT.p);gl.clear();gl.render(scene,cam);showM.uniforms.a.value=RT.p.texture;showM.uniforms.b.value=RT.p.texture;showM.uniforms.k.value=0;blit(showM,null);place();inval();return}
  if(n>=N){moving=false;return}
  light(n);gl.shadowMap.needsUpdate=true;setCam(hal(n+1,2)-.5,hal(n+1,3)-.5);gl.setRenderTarget(RT.s);gl.clear();gl.render(scene,cam);n++;
  addM.uniforms.a.value=RT.a.texture;addM.uniforms.b.value=RT.s.texture;addM.uniforms.k.value=1/n;blit(addM,RT.b);[RT.a,RT.b]=[RT.b,RT.a];
  if(n%2===0||n>=N){showM.uniforms.a.value=RT.p.texture;showM.uniforms.b.value=RT.a.texture;const k=clamp((n-6)/26,0,1);showM.uniforms.k.value=k*k*(3-2*k);blit(showM,null)}
  if(n<N)inval();else setCam(0,0)}
let lay='';
function layout(){
  const w=stage.clientWidth,h=stage.clientHeight,pr=Math.min(devicePixelRatio||1,2.25),sh=$('sheet'),nav=$('nav'),hd=document.querySelector('header'),land=matchMedia('(orientation:landscape) and (min-width:600px)').matches,open=!sh.hidden,rs=app.state().rest;if(!w||!h)return;
  let x=10,y=(hd.offsetHeight||parseFloat(getComputedStyle(hd).paddingTop))+8,r=w-10,b=h-10;
  if(rs){if(land){x=w*.48;y=16}else{const i=$('r-info');y=clamp(i.offsetTop+i.offsetHeight+26,h*.42,h*.62)}b=h-24}
  else if(land){const d=$('dash');x=nav.offsetWidth+6;if(document.body.classList.contains('dash')||open)y=10;r=(open?sh:d.hidden?{offsetLeft:w}:d).offsetLeft-8;b=h-10}
  else b=(open?sh:$('layers')).offsetTop+$('dock').offsetTop-8;
  const sig=[w,h,pr,x,y,r,b].join();if(sig===lay)return;const size=!lay.startsWith([w,h,pr].join()+',');lay=sig;W=w;H=h;free={x,y,w:Math.max(80,r-x),h:Math.max(80,b-y)};
  if(size){gl.setPixelRatio(pr);gl.setSize(W,H,false);targets(Math.round(W*pr),Math.round(H*pr))}dirty=true;inval()}

/* ---------- gestos ---------- */
const ptr=new Map();let tap=null,pinch=0;const ray=new T.Raycaster();
stage.addEventListener('pointerdown',e=>{ptr.set(e.pointerId,[e.clientX,e.clientY]);try{stage.setPointerCapture(e.pointerId)}catch{}tap=ptr.size===1?{x:e.clientX,y:e.clientY,t:e.timeStamp,lab:e.target.closest?.('.lab')?.dataset.id}:null;pinch=0});
stage.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];
  if(ptr.size===2){ptr.set(e.pointerId,[e.clientX,e.clientY]);const [a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)goal.zoom=clamp(goal.zoom*d/pinch,.7,3);pinch=d;tap=null}
  else{if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<8)return;ptr.set(e.pointerId,[e.clientX,e.clientY]);tap=null;goal.az-=dx*.008;goal.el=clamp(goal.el+dy*.005,.35,1.5)}inval()});
const up=e=>{ptr.delete(e.pointerId);pinch=0;if(!tap||e.type!=='pointerup'||e.timeStamp-tap.t>600){tap=null;return}
  let id=tap.lab;if(!id){if(!focus){ray.setFromCamera({x:e.clientX/W*2-1,y:1-e.clientY/H*2},cam);id=ray.intersectObjects(Object.values(rv).map(v=>v.floor))[0]?.object.userData.id}}tap=null;app.pick(id)};
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
stage.addEventListener('wheel',e=>{e.preventDefault();goal.zoom=clamp(goal.zoom*Math.exp(-e.deltaY*.0015),.7,3);inval()},{passive:false});
labs.addEventListener('click',e=>{if(e.detail===0){const l=e.target.closest('.lab');if(l)app.pick(l.dataset.id)}});
function burst(id){const v=rv[id];if(!v||still)return;const m=new T.MeshStandardMaterial({color:'#ffffff',transparent:true,opacity:.5,roughness:.03,envMapIntensity:2.2,depthWrite:false}),g=new T.Group();for(let i=0;i<34;i++){const o=new T.Mesh(ball(),m);o.scale.setScalar(.03+Math.random()*.07);o.position.set((Math.random()-.5)*v.w*.85,.05+Math.random()*.4,(Math.random()-.5)*v.d*.85);o.userData.v=.45+Math.random()*.9;g.add(o)}g.position.set(v.x+BX.x,0,v.z+BX.z);house.add(g);fx.push({g,m,life:1.8});inval()}
gl.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);raf=0});
gl.domElement.addEventListener('webglcontextrestored',()=>{RT=null;lay='';mkEnv();gl.shadowMap.enabled=true;gl.shadowMap.autoUpdate=false;still_=null;build();layout()});
new ResizeObserver(layout).observe(stage);
return{ok:true,build,paint,layout,burst,turn(d){goal.az+=d;inval()},reset(){goal.zoom=1;if(!focus){goal.el=EL;goal.az=turnTo(AZ)}inval()}}};
