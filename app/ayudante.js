/* Ayudante sin internet: entiende frases sencillas en español y guarda unas cuantas recetas.
   entender(texto, casa) devuelve {acciones, respuesta}; las acciones las aplica panel.js. */
window.Ayudante=(()=>{
// mismo largo que el original, para poder recortar el texto tal como se escribió
const llano=s=>[...s.normalize('NFC')].map(c=>c.length>1?c:c.normalize('NFD')[0].toLowerCase()).join('');
const NUM={un:1,una:1,uno:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,doce:12,quince:15,veinte:20,veinticinco:25,treinta:30,cuarenta:40,cincuenta:50,noventa:90};
const DIAS=['domingo','lunes','martes','miercoles','jueves','viernes','sabado'];
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const mas=n=>{const d=new Date();d.setDate(d.getDate()+n);return ymd(d)};
const cap=t=>t?t[0].toUpperCase()+t.slice(1):t;
const APODOS={salon:['salon','sala','comedor'],cocina:['cocina'],bano:['bano','aseo','lavabo'],pasillo:['pasillo'],entrada:['entrada','recibidor'],terraza:['terraza','balcon'],dormitorio:['habitacion','dormitorio','cuarto'],vestidor:['habitacion','dormitorio','cuarto','vestidor'],peques:['habitacion','dormitorio','cuarto'],despacho:['despacho','oficina'],lavadero:['lavadero','galeria'],comedor:['comedor']};
const V={ // qué palabra abre cada orden, por prioridad
  aviso:/\b(temporizador|avisa(?:me)?|aviso|alarma|cronometro|cuenta atras)\b/,
  averia:/\b(averia|averiad[oa]s?|se ha roto|se han roto|esta rot[oa]|rot[oa]s?|no funciona[n]?|no va|gotea[n]?|estropead[oa]s?|se ha estropeado|atascad[oa]s?|se ha fundido|fundid[oa]s?)\b/,
  nota:/\bnota\b/,
  tarea:/\b(tarea|recuerdame|recordarme|acuerdame|tengo que|hay que(?! comprar))\b/,
  gato:/\b(gat[oa]s?|arenero|pienso)\b/,
  entreno:/\b(entrenado|entreno|entrenamiento|gimnasio|gym|he corrido|a correr|la carrera|la extra)\b/,
  limpia:/\b(limpi(?:ado|e|o|a|os|as)|fregado|barrido|aspirado|recogido|ordenado|pasado la (?:mopa|aspiradora|fregona))\b/,
  sucia:/\b(suci[oa]s?|ensuciado|manchado)\b/,
  menu:/\b(ceno|cenar|cenare|cena|cenamos|como|comer|comere|comemos|de comida|la comida)\b/,
  comprado:/\b(comprado|he cogido)\b/,
  compra:/\b(falta[n]?|compra(?:r|me)?|necesito|no queda[n]?|se (?:me )?(?:ha|han) acabado|se acab[oa]|anade|apunta|pon en la lista)\b/,
  hecha:/\b(hech[oa]s?|terminad[oa]|acabad[oa])\b/};
const ABRE=new RegExp('(?:'+Object.values(V).map(r=>r.source).join('|')+'|\\b(?:ya he|he)\\b)');

// parte la frase por puntos, comas e «y», pero solo si lo siguiente es otra orden: «leche, pan y huevos» queda junto
function partes(t){const L=[];let i=0;const re=/[.;\n]+(?!\d)|,\s*(?:y\s+)?|\s+y\s+/g,n=llano(t);let m;
  while((m=re.exec(n))){const sig=n.slice(m.index+m[0].length),corte=sig.search(/,|\s+y\s+|[.;\n]/),trozo=corte<0?sig:sig.slice(0,corte),fuerte=/[.;\n]/.test(m[0]);
    if(fuerte||ABRE.test(trozo)){L.push(t.slice(i,m.index));i=m.index+m[0].length}}
  L.push(t.slice(i));return L.map(x=>x.trim()).filter(Boolean)}

function zonas(n,Z){let q=n;const ids=[];
  if(/\b(toda la casa|la casa entera|la casa|todo)\b/.test(q)&&!Z.some(z=>q.includes(llano(z.n))))return{ids:Z.map(z=>z.id),q:q.replace(/\b(toda la casa|la casa entera|la casa|todo)\b/,m=>' '.repeat(m.length))};
  q=q.replace(/\bhab\.?\s*(?=\d|un|dos|tres)/g,m=>'habitacion '.slice(0,m.length)).replace(/\b(uno|dos|tres)\b/g,m=>/habit?a?c?i?o?n?\s*$/.test(q.slice(0,q.indexOf(m)))?String(NUM[m]).padEnd(m.length):m);
  const borra=(a,l)=>{q=q.slice(0,a)+' '.repeat(l)+q.slice(a+l)};
  for(const z of[...Z].sort((a,b)=>b.n.length-a.n.length)){const m=llano(z.n),re=new RegExp('\\b'+m.replace(/[^a-z0-9 ]/g,'.')+'\\b'),x=q.match(re);if(x){ids.push(z.id);borra(x.index,x[0].length)}}
  let duda='';for(const [t,L] of Object.entries(APODOS))for(const a of L){const x=q.match(new RegExp('\\b'+a+'(?:es|s)?\\b'));if(!x)continue;
    const c=Z.filter(z=>(APODOS[z.t]||[]).includes(a)),plural=x[0]!==a;if(c.length===1||(c.length&&plural)){ids.push(...c.map(z=>z.id));borra(x.index,x[0].length)}else if(c.length>1)duda=c.map(z=>z.n).join(' o ')}
  return{ids:[...new Set(ids)],q,duda}}

function minutos(n){let t=0,m;const v=x=>+String(x).replace(',','.')||NUM[x]||0,N='(\\d+(?:[.,]\\d+)?|'+Object.keys(NUM).join('|')+')';
  if(/\bmedia hora\b/.test(n)&&!/\by media\b/.test(n))return 30;if(/\btres cuartos de hora\b/.test(n))return 45;if(/\bcuarto de hora\b/.test(n))return 15;
  if(m=n.match(new RegExp('\\b'+N+'\\s*(?:horas?|h)\\b')))t+=v(m[1])*60;if(t&&/\by media\b/.test(n))t+=30;if(t&&/\by cuarto\b/.test(n))t+=15;
  if(m=n.match(new RegExp('\\b'+N+'\\s*(?:minutos?|mins?|m)\\b')))t+=v(m[1]);
  if(!t&&(m=n.match(/\b(\d{1,4})\b/)))t=+m[1];return Math.round(t)}

// quita del texto original lo que en la versión llana cumple la expresión
function quita(t,re){let n=llano(t),m;t=t.normalize('NFC');while((m=n.match(re))&&m[0]){t=t.slice(0,m.index)+' '+t.slice(m.index+m[0].length);n=llano(t)}return t.replace(/\s+/g,' ').trim()}
const FECHA=/\b(?:para |de |el |este |esta )*(?:pasado manana|manana|hoy|noche|tarde|mediodia|(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo))\b/;
function fecha(n){if(/\bpasado manana\b/.test(n))return mas(2);if(/\bmanana\b/.test(n))return mas(1);const i=DIAS.findIndex(d=>new RegExp('\\b'+d+'\\b').test(n));if(i<0)return mas(0);return mas((i-new Date().getDay()+7)%7)}
const REPITE=[[/\bcada dia\b|\btodos los dias\b/,1],[/\bcada (?:3|tres) dias\b/,3],[/\bcada (?:dos|2) semanas\b|\bcada quincena\b/,14],[/\bcada semana\b|\btodas las semanas\b/,7],[/\bcada mes\b|\btodos los meses\b/,30]];
const bordes=t=>t.replace(/^[\s:,.;–-]+|[\s:,.;–-]+$/g,'').replace(/^(?:(?:que|de|del|un|una|el|la|los|las|a|para|en|por|es)\s+)+/i,'').trim();

function una(t,C,A,R){const n=llano(t).replace(/[¡!¿?]/g,' '),tipo=Object.keys(V).find(k=>V[k].test(n)),z=()=>{const r=zonas(n,C.zonas);if(!r.ids.length&&r.duda)R.push('¿Cuál, '+r.duda+'?');return r};
  if(tipo==='aviso'){const m=minutos(n);if(!(m>0&&m<=1440)){R.push('Dime cuántos minutos, por ejemplo «temporizador de 10 minutos».');return}
    let x=quita(t,/\b(?:pon(?:me)?|un|una|temporizador|avisa(?:me)?|aviso|alarma|cronometro|cuenta atras|dentro de|en|de|para|con|tres cuartos de hora|(?:un )?cuarto de hora|media hora|y media|y cuarto|y)\b/);
    x=quita(x,new RegExp('(?:\\b(?:\\d+(?:[.,]\\d+)?|'+Object.keys(NUM).join('|')+')\\s*)?\\b(?:horas?|minutos?|mins?|h|m)\\b'));x=bordes(quita(x,/\b\d+\b/));
    A.push({tipo:'aviso',nombre:cap(x)||'Aviso',minutos:m});return}
  if(tipo==='averia'||tipo==='nota'){const r=z();if(!r.ids.length){if(!r.duda)R.push('Dime en qué zona, por ejemplo «avería en el baño: gotea el grifo».');return}
    const zn=C.zonas.find(q=>q.id===r.ids[0]),nom=llano(zn.n).replace(/[^a-z0-9 ]/g,'.'),ap=(APODOS[zn.t]||[]).join('|');let x=quita(t,new RegExp('\\b(?:en |de |del )?(?:el |la |los |las )?(?:'+nom+(ap?'|'+ap:'')+')\\b'));
    const y=quita(x,/^\s*(?:hay |tengo |apunta |pon )?(?:una )?(?:averia|nota)\b/);x=y===x?x.trim():bordes(y);A.push({tipo,zona:r.ids[0],texto:cap(x)||'Por revisar'});return}
  if(tipo==='gato'){let que=[];if(/aren/.test(n))que.push('arena');if(/\bagua\b/.test(n))que.push('agua');if(/\bdesayun/.test(n))que.push('manana');if(/\bcen/.test(n))que.push('noche');
    if(!que.length&&/\b(comida|comer|pienso|comido|alimentado|dado)\b/.test(n))que.push(new Date().getHours()<15?'manana':'noche');
    if(que.length)A.push(...que.map(q=>({tipo:'gato',que:q})));else R.push('¿Qué le has hecho al gato: comida, agua o arenero?');return}
  if(tipo==='entreno'){const E=C.entrenos,x=/\b(extra|opcional)\b/.test(n)?E.find(e=>e.extra):E.find(e=>n.includes(llano(e.n)))||(/corr/.test(n)?E.find(e=>/carrera/i.test(e.n)&&!e.extra):null)||E.find(e=>e.hoy&&!e.hecho)||E.find(e=>e.hoy);
    if(!x)R.push('Hoy descansas. Si has entrenado otro día, dime cuál, por ejemplo «he hecho Empuje A».');else if(x.hecho)R.push(x.n+' ya estaba hecho.');else A.push({tipo:'entreno',id:x.id});return}
  if(tipo==='tarea'){const rep=REPITE.find(([r])=>r.test(n)),f=fecha(n),r=zonas(n,C.zonas);let x=quita(t,V.tarea);if(rep)x=quita(x,rep[0]);x=bordes(quita(x,FECHA));
    if(x)A.push({tipo:'tarea',texto:cap(x),zona:r.ids.length===1?r.ids[0]:'',fecha:f,repite:rep?rep[1]:0});else R.push('¿Qué tarea apunto?');return}
  // «he hecho Empuje A» o el nombre de una tarea abierta
  const en=C.entrenos.find(e=>n.includes(llano(e.n)));if(en&&tipo!=='menu'){A.push({tipo:'entreno',id:en.id});return}
  const pal=s=>llano(s).split(/[^a-z0-9ñ]+/).filter(w=>w.length>3),hecho=/\b(he|ya|hech[oa]|terminad[oa])\b/.test(n);
  if(hecho&&tipo!=='comprado'&&tipo!=='limpia'&&tipo!=='compra'&&tipo!=='menu'){const W=pal(t),k=C.tareas.map(q=>[q,pal(q.t).filter(w=>W.some(v=>v.slice(0,5)===w.slice(0,5))).length/Math.max(1,pal(q.t).length)]).sort((a,b)=>b[1]-a[1])[0];if(k&&k[1]>=.5){A.push({tipo:'hecha',tarea:k[0].id});return}}
  if(tipo==='sucia'||tipo==='limpia'){const r=z();if(r.ids.length)A.push(...r.ids.map(i=>({tipo,zona:i})));else if(!r.duda)R.push('¿Qué zona?');return}
  if(tipo==='menu'){const f=fecha(n),plato=/\b(como|comer|comere|comemos|comida|mediodia)\b/.test(n)&&!/\bcen/.test(n)?'comida':'cena';let x=quita(t,/\b(?:para |de |la |quiero |voy a |vamos a )*(?:ceno|cenar|cenare|cena|cenamos|como|comer|comere|comemos|comida)\b/);x=bordes(quita(x,FECHA));x=bordes(quita(x,/^\s*(?:hay|toca|pon|quiero|voy a|sera|ser)\b/));
    if(x)A.push({tipo:'menu',fecha:f,plato,texto:cap(x),ingredientes:(RECETAS.find(q=>llano(q.plato)===llano(x))||{}).usa||[]});else R.push('¿Qué plato apunto?');return}
  if(tipo==='compra'){let x=quita(t,/\b(?:(?:a|en) la (?:lista(?: de la compra)?|compra)|de la compra)\b/);x=quita(x,V.compra);x=quita(x,/\b(?:hay que|tengo que|me|ya no|tambien|mas|por favor)\b/);
    const L=x.split(/,|\s+y\s+|\s+e\s+(?=[iIhH])/).map(bordes).filter(Boolean);if(L.length)A.push(...L.map(p=>({tipo:'compra',producto:cap(p)})));else R.push('¿Qué falta?');return}
  if(tipo==='comprado'){const L=quita(t,/\b(?:ya|he|comprado|cogido|tambien)\b/).split(/,|\s+y\s+/).map(bordes).filter(Boolean);if(L.length)A.push(...L.map(p=>({tipo:'comprado',producto:cap(p)})));else R.push('¿Qué has comprado?');return}
  R.push('')}

function pregunta(n,C){const r=C.respuestas;
  if(/\b(entren[aeo]\w*|gimnasio|gym|corr(?:o|er|emos))\b/.test(n))return r.entreno;if(/\b(cen(?:a|ar|o|amos)|comer|comemos|comida|que como|menu)\b/.test(n)&&!/compr/.test(n))return r.menu;if(/\b(compra(?:r|mos)?|compro|falta[n]?)\b/.test(n))return r.compra;
  if(/\b(suci[oa]s?|limpi(?:a|o|as|os|ar|eza))\b/.test(n))return r.limpieza;if(/\b(tiempo|llover[a]?|lloviendo|llueve|lluvia|frio|calor|tender|temperatura)\b/.test(n)&&!/cuanto tiempo/.test(n))return/\bmanana\b/.test(n)?r.manana:r.tiempo;if(/\b(tareas?|pendientes?|toca|que (?:hay|tengo|tenemos) que hacer|que hago hoy)\b/.test(n))return r.tareas;return''}
const AYUDA='No lo he entendido. Prueba con «he limpiado la cocina», «falta leche y pan» o «temporizador de 10 minutos».';
function entender(t,C){t=String(t).normalize('NFC').trim();const n=llano(t);
  if(/[?¿]/.test(t)||/^(que|cual|cuanto|cuando|hay algo)\b/.test(n)){const r=pregunta(n,C);if(r)return{acciones:[],respuesta:r}}
  if(/^[¿\s]*c[oó]mo\b.*\?|^cómo\b/i.test(t))return{acciones:[],respuesta:AYUDA}; // «¿cómo se hace…?» no es «como pizza»
  const A=[],R=[];for(const p of partes(t))una(p,C,A,R);
  return{acciones:A,respuesta:[...new Set(R.filter(Boolean))].join(' ')||(A.length?'':AYUDA)}}

/* ---------- recetas: usa = lo que hay que tener, sin contar sal, aceite ni especias ---------- */
const r=(plato,min,usa,...pasos)=>({plato,min,usa:usa.split(', '),pasos});
const RECETAS=[
 r('Tortilla de patatas',35,'Huevos, Patatas, Cebolla','Corta las patatas y la cebolla finas.','Fríelas a fuego suave unos 20 minutos y escúrrelas.','Mézclalas con 4 huevos batidos.','Cuaja la tortilla por los dos lados.'),
 r('Pollo al limón con arroz',30,'Pollo, Arroz, Limón, Ajo','Pon el arroz a cocer.','Dora el pollo en trozos con el ajo.','Añade el zumo del limón y deja que reduzca.','Sirve el pollo sobre el arroz.'),
 r('Salmón al horno con verduras',25,'Salmón, Calabacín, Tomate, Limón','Calienta el horno a 200 °C.','Pon las verduras en rodajas en la bandeja, con aceite y sal, 10 minutos.','Añade el salmón con limón y hornea 12 minutos más.'),
 r('Lentejas con verduras',40,'Lentejas cocidas, Zanahoria, Cebolla, Tomate, Patatas','Sofríe la cebolla, la zanahoria y el tomate.','Añade la patata en dados y cubre con agua.','Cuece 20 minutos, agrega las lentejas y deja 5 más.'),
 r('Pasta con atún y tomate',20,'Pasta, Atún, Tomate frito, Cebolla','Cuece la pasta.','Dora la cebolla y añade el tomate y el atún.','Mezcla todo.'),
 r('Garbanzos con espinacas',20,'Garbanzos cocidos, Espinacas, Ajo, Tomate frito','Dora el ajo y saltea las espinacas.','Añade los garbanzos, el tomate y pimentón.','Deja 8 minutos a fuego medio.'),
 r('Revuelto de champiñones',15,'Huevos, Champiñones, Ajo','Saltea los champiñones con el ajo hasta que pierdan el agua.','Añade los huevos batidos y remueve hasta que cuajen.'),
 r('Fajitas de pollo',25,'Pollo, Tortillas de trigo, Pimiento, Cebolla','Corta todo en tiras.','Saltea el pollo y resérvalo.','Saltea el pimiento y la cebolla, y junta todo con especias.','Rellena las tortillas calientes.'),
 r('Crema de calabacín',25,'Calabacín, Patatas, Cebolla, Quesitos','Rehoga la cebolla y el calabacín.','Añade la patata, cubre con agua y cuece 15 minutos.','Tritura con los quesitos.'),
 r('Arroz con verduras y huevo',25,'Arroz, Huevos, Zanahoria, Guisantes','Cuece el arroz y escúrrelo.','Saltea la zanahoria y los guisantes.','Añade el arroz y el huevo batido, y remueve a fuego fuerte.'),
 r('Merluza en salsa verde',25,'Merluza, Ajo, Perejil, Guisantes','Dora el ajo y añade una cucharada de harina.','Vierte un vaso de agua o caldo y el perejil.','Cuece la merluza y los guisantes en la salsa 8 minutos.'),
 r('Hamburguesa de ternera con ensalada',20,'Carne picada de ternera, Pan, Lechuga, Tomate','Forma las hamburguesas con sal y pimienta.','Hazlas a la plancha 3 minutos por lado.','Sírvelas con el pan y la ensalada.'),
 r('Ensalada de garbanzos y atún',10,'Garbanzos cocidos, Atún, Tomate, Pepino, Cebolla','Escurre los garbanzos.','Corta las verduras en dados.','Mezcla todo con el atún y aliña.'),
 r('Pavo a la plancha con patatas',35,'Pavo, Patatas, Pimiento','Corta las patatas en gajos y hornéalas 30 minutos a 200 °C con el pimiento.','Haz el pavo a la plancha al final.'),
 r('Sopa de pollo y fideos',30,'Pollo, Fideos, Zanahoria, Apio','Cuece el pollo con la zanahoria y el apio 20 minutos.','Desmenuza el pollo.','Añade los fideos y cuece 5 minutos más.'),
 r('Pizza casera rápida',25,'Tortillas de trigo, Tomate frito, Mozzarella, Champiñones','Calienta el horno a 220 °C.','Cubre las tortillas con tomate, mozzarella y champiñones.','Hornea 8 minutos.'),
 r('Huevos rotos con patatas',30,'Huevos, Patatas, Pimiento','Fríe las patatas y el pimiento.','Fríe los huevos.','Rómpelos por encima.'),
 r('Espaguetis boloñesa',35,'Pasta, Carne picada de ternera, Tomate frito, Cebolla, Zanahoria','Sofríe la cebolla y la zanahoria muy picadas.','Añade la carne y dórala.','Agrega el tomate y cuece 15 minutos.','Mezcla con la pasta cocida.'),
 r('Curry de garbanzos',25,'Garbanzos cocidos, Leche de coco, Cebolla, Arroz','Sofríe la cebolla con el curry.','Añade los garbanzos y la leche de coco, y cuece 12 minutos.','Sirve con arroz.'),
 r('Wok de ternera y brócoli',20,'Ternera, Brócoli, Salsa de soja, Arroz','Cuece el arroz.','Saltea la ternera en tiras y resérvala.','Saltea el brócoli, vuelve a poner la carne y añade la soja.'),
 r('Berenjenas gratinadas',40,'Berenjena, Tomate frito, Queso rallado, Cebolla','Hornea las berenjenas abiertas 20 minutos a 200 °C.','Saca la carne y sofríela con la cebolla y el tomate.','Rellena, cubre con queso y gratina.'),
 r('Quesadillas de pavo y queso',10,'Tortillas de trigo, Pavo, Queso rallado','Rellena las tortillas con el pavo y el queso.','Dóralas 2 minutos por lado en la sartén.'),
 r('Quinoa con pollo y aguacate',25,'Quinoa, Pollo, Aguacate, Tomate','Cuece la quinoa 15 minutos.','Haz el pollo a la plancha en tiras.','Mezcla con el tomate y el aguacate.'),
 r('Tosta de aguacate y huevo',10,'Pan, Aguacate, Huevos','Tuesta el pan.','Aplasta el aguacate con sal y limón.','Pon encima un huevo a la plancha o cocido.')];
const raiz=w=>llano(w).replace(/(?:es|s)$/,'');
const tiene=(ing,W)=>raiz(ing).split(/\s+/).map(raiz).some(p=>p.length>2&&W.includes(p));
const palabras=t=>llano(String(t||'')).split(/[^a-z0-9]+/).map(raiz).filter(w=>w.length>2);
const apta=(x,no)=>{const W=palabras(no);return![x.plato,...x.usa].some(q=>tiene(q,W))};
function ideas(t,no){const W=palabras(t);return RECETAS.filter(x=>apta(x,no)).map(x=>({plato:x.plato,min:x.min,usa:x.usa.filter(q=>tiene(q,W)),falta:x.usa.filter(q=>!tiene(q,W)),pasos:x.pasos})).filter(x=>x.usa.length).sort((a,b)=>(b.usa.length*2-b.falta.length)-(a.usa.length*2-a.falta.length)||a.min-b.min).slice(0,3)}
// cenas para varios días: ninguna repetida ni que esté ya en el menú, y sin el mismo ingrediente principal dos días seguidos
function semana(n,no,ya){const u=ya.map(llano),L=RECETAS.filter(x=>apta(x,no)&&!u.includes(llano(x.plato)));for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}
  const s=[];while(s.length<n&&L.length){const k=L.findIndex(x=>x.usa[0]!==s.at(-1)?.usa[0]);s.push(L.splice(Math.max(0,k),1)[0])}return s}
return{entender,ideas,semana,n:RECETAS.length};
})();
