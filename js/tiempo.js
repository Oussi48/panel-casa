/* El tiempo, con el servicio gratuito Open-Meteo (open-meteo.com). Solo recibe la ciudad y, después, sus coordenadas. */
window.Tiempo=(()=>{
const FRASE={0:'Cielo despejado',1:'Casi despejado',2:'Nubes y claros',3:'Cielo cubierto',45:'Niebla',48:'Niebla con escarcha',51:'Llovizna débil',53:'Llovizna',55:'Llovizna intensa',56:'Llovizna helada',57:'Llovizna helada',61:'Lluvia débil',63:'Lluvia',65:'Lluvia fuerte',66:'Lluvia helada',67:'Lluvia helada',71:'Nieve débil',73:'Nieve',75:'Nieve fuerte',77:'Nieve granulada',80:'Chubascos débiles',81:'Chubascos',82:'Chubascos fuertes',85:'Chubascos de nieve',86:'Chubascos de nieve',95:'Tormenta',96:'Tormenta con granizo',99:'Tormenta con granizo'};
const cielo=(c,viento)=>c>=95?'tormenta':(c>=71&&c<=77)||c===85||c===86?'nieve':c>=51?'lluvia':c>=45?'niebla':viento>=45?'viento':c<=1?'sol':'nubes';
const num=v=>typeof v==='number'&&isFinite(v)?Math.round(v):null;
const llano=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
async function pedir(url){const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);
  try{const r=await fetch(url,{signal:c.signal,referrerPolicy:'no-referrer'});if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(t)}}

// «Valencia» o «Valencia, Venezuela»: lo que va tras la coma sirve para elegir entre ciudades con el mismo nombre
async function lugar(texto){const [n,...resto]=texto.split(',').map(x=>x.trim()).filter(Boolean);if(!n)return null;
  const d=await pedir('https://geocoding-api.open-meteo.com/v1/search?count=20&language=es&format=json&name='+encodeURIComponent(n)),L=d.results||[];
  const p=resto.length?L.find(x=>resto.every(q=>[x.admin1,x.admin2,x.country].some(y=>llano(y).includes(llano(q))))):L[0];
  return p?{lat:Math.round(p.latitude*100)/100,lon:Math.round(p.longitude*100)/100,lugar:[p.name,p.country].filter(Boolean).join(', ')}:null}

async function hoy({lat,lon}){
  const zona=Intl.DateTimeFormat().resolvedOptions().timeZone||'auto';
  const d=await pedir(`https://api.open-meteo.com/v1/forecast?latitude=${+lat}&longitude=${+lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&hourly=relative_humidity_2m&current=temperature_2m&forecast_days=2&timezone=${encodeURIComponent(zona)}`);
  const D=d.daily,dia=i=>({cielo:cielo(D.weather_code[i],D.wind_speed_10m_max[i]),max:num(D.temperature_2m_max[i]),min:num(D.temperature_2m_min[i]),lluvia:num(D.precipitation_probability_max[i])});
  const t=dia(0);if(t.max===null||t.min===null)throw Error('vacío');
  const H=(d.hourly?.relative_humidity_2m||[]).slice(9,20).filter(v=>typeof v==='number');
  return{dia:D.time[0],t:{...t,ahora:num(d.current?.temperature_2m),viento:num(D.wind_speed_10m_max[0]),humedad:H.length?Math.round(H.reduce((a,b)=>a+b)/H.length):null,frase:FRASE[D.weather_code[0]]||'',manana:dia(1)}}}
return{lugar,hoy};
})();
