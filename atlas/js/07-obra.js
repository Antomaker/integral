/* Atlas de Arquitectura · Laboratorio «La obra».
   Una secuencia de decisiones: cada una levanta una parte de un edificio que representa tu arquitectura
   (los datos son los cimientos, el estilo es la estructura, la escala son las plantas…). Con presupuesto
   limitado no cabe todo, y la inspección final pone a prueba el edificio. Estado del jugador: prog.obra.
   Scripts clásicos que comparten el ámbito global; el orden de carga importa (ver atlas-arquitectura.html). */
'use strict';

/* ───────── Datos de la obra ─────────
   Cada paso es una decisión; cada opción: id, n (nombre), c (monedas), ga (ganas), sa (cedes),
   fx [disponibilidad, escala, seguridad, complejidad] en puntos de 0 a 3. Las cifras son un modelo para comparar. */
const OB_PRES=12;
const OB_CASO='Una tienda online: 2.000 visitas al día, campañas que multiplican el tráfico por diez y pagos con tarjeta. Equipo de seis personas.';
const OBRA=[
  {id:'datos',t:'Cimientos',q:'¿Dónde viven los datos?',de:'Los datos son los cimientos: todo lo demás se apoya en ellos y cambiarlos después es lo más caro de la obra.',op:[
    {id:'sql',n:'Base de datos relacional',c:2,fx:[1,1,1,1],ga:'Transacciones y consistencia fuerte: un pago se apunta una sola vez.',sa:'Escala sobre todo hacia arriba (una máquina más grande). Si cae, no hay copia.'},
    {id:'nosql',n:'Base de datos documental',c:2,fx:[2,2,1,1],ga:'Se reparte entre máquinas y se replica sola; el esquema cambia sin migraciones.',sa:'Consistencia eventual y transacciones limitadas: con pagos, riesgo de cobrar dos veces.'},
    {id:'sqlrep',n:'Relacional con réplica en otra zona',c:4,fx:[3,1,1,2],ga:'Consistencia fuerte y una copia lista si cae el disco o la zona.',sa:'El doble de coste y escrituras algo más lentas: esperan a la réplica.'}]},
  {id:'estilo',t:'Estructura',q:'¿Cómo se organiza el código?',de:'La estructura decide cuántos edificios hay y cómo se reparten el trabajo.',op:[
    {id:'modular',n:'Monolito modular',c:1,fx:[1,1,1,1],ga:'Un solo despliegue, fácil de entender y de probar. Ideal para un equipo de seis.',sa:'Escala todo junto y un fallo grave tumba la torre entera.'},
    {id:'micro',n:'Microservicios',c:3,fx:[2,3,1,3],ga:'Cada parte escala y se despliega por su cuenta: un fallo queda en su torre.',sa:'Red entre servicios, datos repartidos y mucha operación. Sin vigía, vas a ciegas.'},
    {id:'serverless',n:'Serverless',c:2,fx:[2,3,1,2],ga:'Pagas por uso y la plataforma escala sola, también hasta cero.',sa:'Arranques en frío, límites del proveedor y quedar atado a él.'}]},
  {id:'escala',t:'Plantas',q:'¿Cómo atiendes a más gente a la vez?',de:'Las plantas son tu capacidad. La pregunta es qué pasa el día de la campaña.',op:[
    {id:'una',n:'Una sola instancia',c:0,fx:[0,0,0,0],ga:'Barato y sin piezas extra.',sa:'Si se llena o se cae, no hay nadie más: todo el mundo espera fuera.'},
    {id:'lb',n:'Varias instancias y balanceador',c:2,fx:[2,2,0,1],ga:'Repartes la carga y, si cae una, siguen las otras.',sa:'Pagas capacidad fija aunque no la uses, y el código no puede guardar estado en memoria.'},
    {id:'auto',n:'Autoescalado',c:3,fx:[2,3,0,2],ga:'La grúa añade plantas cuando sube la carga y las quita cuando baja.',sa:'Tarda en reaccionar (minutos) y exige servicios sin estado y límites bien puestos.'}]},
  {id:'com',t:'Comunicación',q:'¿Cómo se hablan las partes?',de:'Por dentro, las partes del edificio se pasan trabajo. Elige cómo.',op:[
    {id:'rest',n:'Llamadas directas (REST)',c:0,fx:[0,0,0,0],ga:'Simple: preguntas y te responden en el momento.',sa:'Acoplamiento: si quien responde está lento o caído, quien pregunta se queda esperando.'},
    {id:'cola',n:'Cola de mensajes',c:2,fx:[1,2,0,1],ga:'El montacargas absorbe los picos: el trabajo espera en orden y no se pierde.',sa:'El resultado llega más tarde y procesar dos veces no puede tener efectos dobles.'},
    {id:'eventos',n:'Eventos (publicar y suscribir)',c:2,fx:[1,2,0,2],ga:'Añades partes que escuchan sin tocar la que avisa.',sa:'Cuesta seguir qué pasó y en qué orden; depurar es más difícil.'}]},
  {id:'rapidez',t:'Azotea',q:'¿Cómo sirves rápido lo que más se pide?',de:'La mayoría pide lo mismo: el catálogo, las fotos, la portada.',op:[
    {id:'nada',n:'Sin caché',c:0,fx:[0,0,0,0],ga:'Siempre el dato más reciente, sin nada que invalidar.',sa:'Cada visita llega hasta la base de datos: en un pico, se ahoga.'},
    {id:'cache',n:'Caché',c:1,fx:[1,2,0,1],ga:'El depósito de la azotea sirve las lecturas repetidas sin bajar a los cimientos.',sa:'Puedes enseñar datos viejos; invalidar bien es difícil.'},
    {id:'cdn',n:'CDN',c:2,fx:[1,2,1,1],ga:'Quioscos cerca de cada cliente sirven fotos y páginas estáticas.',sa:'Solo ayuda con lo estático, cuesta por tráfico y hay que purgar al cambiar algo.'}]},
  {id:'seg',t:'Muralla',q:'¿Cómo te defiendes?',de:'Alguien va a intentar entrar. La pregunta es dónde lo paras.',op:[
    {id:'basica',n:'TLS y contraseña',c:0,fx:[0,0,1,0],ga:'Lo mínimo: tráfico cifrado y acceso con usuario.',sa:'Si alguien entra, se mueve libre por todo el edificio.'},
    {id:'waf',n:'Gateway y WAF',c:2,fx:[1,0,2,1],ga:'La muralla filtra ataques conocidos y abuso antes de que lleguen.',sa:'Un salto más de latencia, reglas que mantener y algún falso positivo.'},
    {id:'zt',n:'Confianza cero (mTLS)',c:3,fx:[0,0,3,2],ga:'Cada puerta pide credencial: un intruso dentro no pasa de la primera.',sa:'Certificados por todas partes, más complejidad y algo de latencia.'}]},
  {id:'resil',t:'Terreno',q:'¿Qué pasa si se cae un edificio entero?',de:'Un centro de datos también se queda sin luz. La pregunta es si tienes otro.',op:[
    {id:'unazona',n:'Una zona',c:0,fx:[0,0,0,0],ga:'Lo más barato y sencillo.',sa:'Si cae la zona, cae la tienda hasta que vuelva.'},
    {id:'multiaz',n:'Gemelo en otra zona',c:3,fx:[3,1,0,1],ga:'Un edificio gemelo al lado toma el relevo en segundos.',sa:'Casi el doble de infraestructura y datos que hay que mantener iguales.'},
    {id:'region',n:'Gemelo en otra región',c:5,fx:[3,1,0,3],ga:'Sobrevives hasta a un desastre regional y sirves cerca de clientes lejanos.',sa:'Lo más caro y lo más difícil: datos entre continentes y decidir qué cedes, consistencia o disponibilidad.'}]},
  {id:'obs',t:'Vigía',q:'¿Cómo sabes lo que pasa dentro?',de:'Cuando algo falle a las 3 de la mañana, alguien tiene que verlo y entenderlo.',op:[
    {id:'logs',n:'Solo registros',c:0,fx:[0,0,0,0],ga:'Gratis y suficiente para empezar.',sa:'Te enteras por los clientes, y buscar la causa lleva horas.'},
    {id:'completa',n:'Métricas, trazas y alertas',c:1,fx:[1,0,1,1],ga:'La torre de vigía avisa antes que los clientes y señala dónde está el fallo.',sa:'Cuesta montarla, almacenar datos y decidir qué alerta despierta a alguien.'}]}
];
const OBP=Object.fromEntries(OBRA.map(s=>[s.id,s]));
const obOpt=(sid,oid)=>(OBP[sid].op.find(o=>o.id===oid)||null);

/* Pruebas de la inspección: P son las elecciones {paso: opción}. ok(P) dice si pasa; why(P) lo explica;
   fix es la decisión que hay que revisar si falla; vis, el efecto en la maqueta. */
const OB_PRU=[
  {id:'terremoto',n:'Terremoto',de:'Se cae la zona entera donde está tu edificio.',vis:'shake',fix:'resil',
    ok:P=>P.resil!=='unazona'&&P.datos!=='sql',
    why:P=>P.resil==='unazona'?'Todo estaba en una zona: la tienda cae hasta que vuelva la luz.'
      :P.datos==='sql'?'El gemelo arranca, pero los datos solo vivían en la zona caída: sin réplica, abre vacío.'
      :`El gemelo ${P.resil==='region'?'de la otra región':'de la zona vecina'} toma el relevo con los datos replicados.`},
  {id:'multitud',n:'Multitud',de:'Campaña: llega diez veces más gente de lo normal.',vis:'crowd',fix:'escala',
    ok:P=>(P.escala!=='una'||P.estilo==='serverless')&&(P.com==='cola'||P.rapidez!=='nada'),
    why:P=>P.escala==='una'&&P.estilo!=='serverless'?'Una sola instancia se llena y la gente se queda en la puerta.'
      :P.com!=='cola'&&P.rapidez==='nada'?'Hay sitio arriba, pero cada visita baja hasta los cimientos y la base de datos se ahoga.'
      :`Las plantas aguantan y ${P.com==='cola'?'el montacargas ordena el trabajo':'la azotea sirve lo repetido'}.`},
  {id:'asalto',n:'Asalto',de:'Un ataque desde fuera y, a la vez, una credencial robada dentro.',vis:'attack',fix:'seg',
    ok:P=>P.seg!=='basica',
    why:P=>P.seg==='basica'?'Nada filtra en la entrada y quien entra recorre el edificio entero.'
      :P.seg==='waf'?'La muralla frena el ataque de fuera. El intruso de dentro sigue suelto: lo para la vigilancia, no la muralla.'
      :'Cada puerta pide credencial: el intruso se queda en la primera sala.'},
  {id:'incidente',n:'Incidente a las 3 a. m.',de:'Algo va lento y los clientes empiezan a quejarse.',vis:'beacon',fix:'obs',
    ok:P=>P.obs==='completa',
    why:P=>P.obs==='completa'?'La alerta salta antes que las quejas y la traza señala la pieza lenta.'
      :P.estilo==='micro'?'Con microservicios y solo registros, buscar la causa entre tantas torres lleva la noche entera.'
      :'Te enteras por los clientes y buscas a mano en los registros.'},
  {id:'cobro',n:'Cobro doble',de:'Dos peticiones de pago del mismo pedido llegan casi a la vez.',vis:'data',fix:'datos',
    ok:P=>P.datos!=='nosql',
    why:P=>P.datos==='nosql'?'Con consistencia eventual, las dos escrituras se aceptan: el cliente paga dos veces.'
      :'La transacción relacional deja pasar una y rechaza la otra.'}
];
const OBN=OBRA.length,OBT=OB_PRU.length; // pasos: 0..OBN-1 decisiones, OBN..OBN+OBT-1 pruebas, OBN+OBT resumen

/* ───────── Estado (prog.obra) ───────── */
function ob(){const o=prog.obra||(prog.obra={pick:{},i:0,best:0});
  // el guardado puede traer opciones que ya no existen: se descartan
  for(const k in o.pick)if(!OBP[k]||!obOpt(k,o.pick[k]))delete o.pick[k];
  if(!Number.isInteger(o.i)||o.i<0||o.i>OBN+OBT)o.i=0;o.i=Math.min(o.i,obReach());return o;}
const obCost=P=>OBRA.reduce((a,s)=>a+(P[s.id]?obOpt(s.id,P[s.id]).c:0),0);
// hasta dónde se puede ir: la primera decisión sin tomar; con todas tomadas y en presupuesto, hasta el resumen
function obReach(){const P=(prog.obra||{}).pick||{},k=OBRA.findIndex(s=>!P[s.id]);return k>=0?k:obCost(P)>OB_PRES?OBN-1:OBN+OBT;}
const obFx=P=>OBRA.reduce((a,s)=>{const o=P[s.id]&&obOpt(s.id,P[s.id]);if(o)o.fx.forEach((v,i)=>a[i]+=v);return a;},[0,0,0,0]);
// máximo alcanzable de cada medida (la mejor opción de cada paso): las barras se escalan sobre él
const OBMAX=[0,1,2,3].map(k=>OBRA.reduce((a,s)=>a+Math.max(...s.op.map(o=>o.fx[k])),0));
const obStars=P=>{const n=OB_PRU.filter(t=>t.ok(P)).length;return n>=4?3:n===3?2:n===2?1:0;};

/* ───────── Acciones ───────── */
function obPick(sid,oid){snd('pick');const o=ob();o.pick[sid]=oid;o.last=sid;saveProg();update();}
function obGo(i){obKey=''; // ir a un paso, aunque sea el mismo, vuelve a reproducir su animación
  const o=ob();o.i=Math.max(0,Math.min(i,obReach()));o.last='';
  if(o.i!==OBN+OBT)snd('step');
  if(o.i===OBN+OBT){const st=obStars(o.pick),first=!o.done;snd(st?'done':'fail');o.done=1;if(st>(o.best||0)){o.best=st;toast(`Obra terminada: ${'★'.repeat(st)}${'☆'.repeat(3-st)}${first?' · +'+st*30+' XP':''}`);}}
  saveProg();update();}
function obReset(){prog.obra={pick:{},i:0,best:(prog.obra||{}).best||0,done:(prog.obra||{}).done};saveProg();update();}

/* ───────── Panel ───────── */
// «a», «a y b», «a, b y c»
const obList=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' y '+L[L.length-1];
const dots=(v,k)=>{const n=Math.round(v/OBMAX[k]*5);return '●'.repeat(n)+'○'.repeat(5-n);};
function renderObra(){
  if(state.rtab!=='obra')return;
  const o=ob(),P=o.pick,i=o.i,spent=obCost(P),F=obFx(P),reach=obReach();
  $('rqtop').innerHTML=[['Monedas',`${spent} / ${OB_PRES}`,spent>OB_PRES?'bad':spent===OB_PRES?'warn':''],['Disponibilidad',dots(F[0],0),''],['Escala',dots(F[1],1),''],['Seguridad',dots(F[2],2),''],['Complejidad',dots(F[3],3),F[3]/OBMAX[3]>.6?'warn':'']]
    .map(([l,v,c])=>`<div><span>${l}</span><b${c?` style="color:var(--${c})"`:''}>${v}</b></div>`).join('');
  const lbl=k=>k<OBN?OBRA[k].t:k<OBN+OBT?OB_PRU[k-OBN].n:'Resumen';
  $('rqbot').innerHTML=`<div class="hd"><span>La obra</span><span>${i<OBN?'Decisión '+(i+1)+' de '+OBN:i<OBN+OBT?'Inspección '+(i-OBN+1)+' de '+OBT:'Resumen'}</span></div>
    <div class="dots" role="group" aria-label="Pasos de la obra">${Array.from({length:OBN+OBT+1},(_,k)=>`<button type="button" data-obi="${k}" class="${k<i?'y':''}" ${k===i?'aria-current="step"':''} ${k>reach?'disabled':''} title="${lbl(k)}">${k<OBN?k+1:k<OBN+OBT?'⚑':'Σ'}</button>`).join('')}</div>
    <div class="cur">${lbl(i)}</div>`;
  const head=`<div class="lzh"><div class="lzt"><span class="th">Laboratorio · La obra</span><button class="linkb" data-free="1">Salir al modo libre</button></div><h2>Construye tu arquitectura</h2><p class="sub">${OB_CASO}</p><div class="chips"><span>${OB_PRES} monedas</span><span>${OBN} decisiones</span><span>${OBT} pruebas</span>${o.best?`<span>Mejor: ${'★'.repeat(o.best)}${'☆'.repeat(3-o.best)}</span>`:''}</div></div>`;
  const nav=(prev,next,nextOk,why)=>`<div class="rqnav"><button class="btn ghost" data-obi="${prev}" ${i?'':'disabled'}>← Atrás</button><button class="btn" data-obi="${next}" ${nextOk?'':'disabled'}>${why}</button></div>`;
  let body;
  if(i<OBN){const s=OBRA[i],cur=P[s.id],rest=OB_PRES-(spent-(cur?obOpt(s.id,cur).c:0));
    const card=op=>{const sel=cur===op.id,falta=op.c-rest;return `<button type="button" class="obop${sel?' on':''}" data-ob="${s.id}:${op.id}" aria-pressed="${sel}" ${falta>0&&!sel?'disabled':''}>
      <span class="obh"><b>${op.n}</b><span class="obc">${op.c?op.c+' moneda'+(op.c>1?'s':''):'gratis'}</span></span>
      <span class="obg"><span class="th g">Ganas</span> ${op.ga}</span><span class="obs"><span class="th s">Cedes</span> ${op.sa}</span>
      ${falta>0&&!sel?`<span class="obf">Te falta${falta>1?'n':''} ${falta} moneda${falta>1?'s':''}: suelta algo en una decisión anterior.</span>`:''}</button>`;};
    const last=i===OBN-1,over=spent>OB_PRES;
    body=`<div class="stp"><span class="k">DECISIÓN ${i+1} / ${OBN}</span><span class="pill" style="color:var(--accent)">${s.t}</span><h3>${s.q}</h3></div><p>${s.de}</p>
      <div class="obops">${s.op.map(card).join('')}</div>
      ${over?`<div class="hintbox"><p>Te has pasado ${spent-OB_PRES} moneda${spent-OB_PRES>1?'s':''} del presupuesto: vuelve atrás y suelta algo antes de la inspección.</p></div>`:''}
      ${nav(i-1,i+1,!!cur&&!(last&&over),last?'Pasar la inspección →':'Siguiente decisión →')}`;}
  else if(i<OBN+OBT){const t=OB_PRU[i-OBN],pass=t.ok(P),fx=OBP[t.fix];
    body=`<div class="stp"><span class="k">INSPECCIÓN ${i-OBN+1} / ${OBT}</span><span class="pill" style="color:var(--${pass?'ok':'bad'})">${pass?'Aguanta':'Se rompe'}</span><h3>${t.n}</h3></div>
      <p>${t.de}</p><p><b>${t.why(P)}</b></p>
      ${pass?'':`<div class="hintbox"><p>Lo decide «${fx.t}»: elegiste ${obOpt(fx.id,P[fx.id]).n.toLowerCase()}.</p><div><button class="linkb" data-obi="${OBRA.indexOf(fx)}">Cambiar esa decisión</button></div></div>`}
      ${nav(i-1,i+1,true,i+1<OBN+OBT?'Siguiente prueba →':'Ver el resumen →')}`;}
  else{const st=obStars(P),fail=OB_PRU.filter(t=>!t.ok(P));
    body=`<div class="stp"><span class="k">RESUMEN</span><span class="pill" style="color:var(--accent)">${'★'.repeat(st)}${'☆'.repeat(3-st)} · ${OBT-fail.length} de ${OBT} pruebas</span><h3>Tu edificio</h3></div>
      <div class="tbl" style="grid-template-columns:minmax(0,.8fr) minmax(0,1.4fr)"><span class="h">Prueba</span><span class="h">Resultado</span>
        ${OB_PRU.map(t=>`<span><b>${t.n}</b></span><span style="color:var(--${t.ok(P)?'ok':'bad'})">${t.ok(P)?'Aguanta':'Se rompe'} · <span style="color:var(--ink)">${t.why(P)}</span></span>`).join('')}</div>
      <div class="tgrp"><div class="th">Lo que has sacrificado</div><ul class="obsac">${OBRA.map(s=>`<li><b>${s.t}:</b> ${obOpt(s.id,P[s.id]).sa}</li>`).join('')}</ul></div>
      <div class="hintbox"><p><b>Nota del mentor.</b> Con ${OB_PRES} monedas ningún edificio pasa las cinco pruebas: no existe la arquitectura perfecta, solo la que elige bien qué ceder. ${fail.length?`Tú elegiste ceder en ${obList(fail.map(t=>'<b>'+t.n.toLowerCase()+'</b>'))}${/\.$/.test(fail[fail.length-1].n)?'':'.'} Pregúntate si es lo que menos daño le hace a esta tienda.`:''} Te sobran ${OB_PRES-spent} moneda${OB_PRES-spent===1?'':'s'}.</p></div>
      <div class="rqnav"><button class="btn ghost" data-obi="0">Revisar las decisiones</button><button class="btn" data-obreset="1">Empezar otra obra</button></div>`;}
  $('pane-obra').innerHTML=`${head}<div class="mis act">${body}</div><p class="note">Monedas, puntos y pruebas son un modelo orientativo para comparar decisiones; no son costes ni mediciones reales.</p>`;
}

/* ───────── Escena: el edificio ─────────
   obraBuild monta el edificio con las elecciones hechas. Cada parte es un grupo con su base en el suelo de esa parte.
   Las animaciones van en una línea de tiempo (fx.ob.acts): cada acto empieza en `a` segundos, dura `d`, recibe
   su avance k (0→1) en f(k), puede sonar (`s`) y ejecutar algo al empezar (`on`). Los actos deben poder saltar
   directamente a k=1: si la escena se reconstruye sin que cambie nada (tema, etiquetas), o con movimiento
   reducido, se muestra el estado final sin repetir la animación ni los sonidos. */
const OBF=1.1; // alto de una planta
const eOut=k=>1-Math.pow(1-k,3);
const eBounce=k=>{const n=7.5625,d=2.75;if(k<1/d)return n*k*k;if(k<2/d)return n*(k-=1.5/d)*k+.75;if(k<2.5/d)return n*(k-=2.25/d)*k+.9375;return n*(k-=2.625/d)*k+.984375;};
const obAct=(a,d,f,s,on)=>fx.ob.acts.push({a,d,f,s,on});
const obArc=(out,a,b,h,k)=>{out.lerpVectors(a,b,k);out.y+=Math.sin(Math.PI*k)*h;return out;};
const obAdd=m=>{root.add(m);return m;};
const V=(x,y,z)=>new T.Vector3(x,y,z);
let obKey='';
// rompe una pieza como en las lecciones; al saltar al final, sin fragmentos y ya inclinada
function obBreak(m){if(!m||!m.material)return;const ob=fx.ob;
  if(ob.skip){const junk=[];breakMesh(m,root,junk);junk.forEach(q=>root.remove(q.m));m.userData.brk=1.2;breakTick(m,0);}
  else breakMesh(m,root,fx.deb);
  (fx.tg=fx.tg||[]).push(m);}
// chispas o polvo que salen de un punto y se apagan
function obBurst(p,color,n=10,{sp=3,up=2.5,d=.7,r=.09,flat=false}={}){const mt=new T.MeshBasicMaterial({color,transparent:true,opacity:.45}),g=new T.SphereGeometry(r,6,5);
  const P=Array.from({length:n},(_,i)=>{const m=obAdd(new T.Mesh(g,mt)),a=i/n*Math.PI*2+Math.random()*.4;m.position.copy(p);m.visible=false;return {m,v:V(Math.cos(a)*sp*(.6+Math.random()*.6),flat?Math.random()*.4:up*(.5+Math.random()),Math.sin(a)*sp*(.6+Math.random()*.6))};});
  return k=>P.forEach(q=>{q.m.visible=k<1;q.m.position.set(p.x+q.v.x*k*d,p.y+q.v.y*k*d-(flat?0:4.5*k*k*d*d),p.z+q.v.z*k*d);q.m.scale.setScalar(1-k*.7);mt.opacity=.45*(1-k);});}
// una persona pequeña: cuerpo y cabeza
const OBPG={b:null,h:null};
function obPerson(color){OBPG.b=OBPG.b||new T.CylinderGeometry(.08,.14,.36,8);OBPG.h=OBPG.h||new T.SphereGeometry(.1,10,8);
  const g=new T.Group(),m=new T.MeshStandardMaterial({color,roughness:.7}),b=new T.Mesh(OBPG.b,m),h=new T.Mesh(OBPG.h,m);b.position.y=.18;h.position.y=.46;g.add(b,h);return g;}

function obraBuild(){
  root.position.set(0,0,0);
  const o=ob(),P=o.pick,line=new T.Color(tok('--line')),E={},tests=o.i>=OBN&&o.i<OBN+OBT?OB_PRU[o.i-OBN]:null;
  const C=r=>ROLE[r].c,mat=(c,x={})=>new T.MeshStandardMaterial(Object.assign({color:c,metalness:.35,roughness:.5,envMapIntensity:.7},x));
  const gold=mat(0xb8955a,{metalness:.85,roughness:.25}),dark=mat(0x3d3428,{metalness:.1,roughness:.8}),doorM=dark.clone();
  const win=mat(0xfff2cc,{emissive:0xffe2a0,emissiveIntensity:.45,roughness:.3}),winT=win.clone();
  const part=(k,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);root.add(g);(E[k]=E[k]||[]).push(g);return g;};
  const box=(g,w,h,d,x,y,z,m)=>{const b=Math.min(.05,h*.2,w*.15,d*.15),me=new T.Mesh(bevel(rrect(w-2*b,d-2*b,Math.min(.08,(Math.min(w,d)-2*b)*.3)),h,b),m);me.position.set(x,y+h/2,z);g.add(me);return me;};
  const cube=(g,w,h,d,x,y,z,m)=>{const me=new T.Mesh(new T.BoxGeometry(w,h,d),m);me.position.set(x,y+h/2,z);g.add(me);return me;};
  const cylm=(g,r,h,x,y,z,m,n=20)=>{const me=new T.Mesh(new T.CylinderGeometry(r,r,h,n),m);me.position.set(x,y+h/2,z);g.add(me);return me;};
  const grid=new T.GridHelper(160,80,line,line);grid.material.transparent=true;grid.material.opacity=.5;grid.position.y=-.02;root.add(grid);

  // solar y cimientos
  const plot=(x)=>{const g=part('solar',x,0,0);box(g,12,.3,9,0,0,0,mat(new T.Color(tok('--raise')),{metalness:.05,roughness:.7}));cube(g,12.06,.04,9.06,0,.02,0,gold);return g;};
  plot(0);
  const top0=.9; // altura sobre los cimientos
  if(P.datos){const g=part('datos',0,.3,0),m=mat(C('data'));
    if(P.datos==='nosql')[-1,1].forEach(a=>[-1,1].forEach(b=>box(g,4.1,.6,2.85,a*2.2,0,b*1.55,m)));
    else{box(g,9.2,.6,6.2,0,0,0,m);cube(g,9.26,.06,6.26,0,.45,0,gold);}
    if(P.datos==='sqlrep'){box(g,4,.5,1.8,0,-.3,-5.6,m);const pipe=new T.Mesh(new T.CylinderGeometry(.08,.08,2.1,10),gold);pipe.rotation.x=Math.PI/2;pipe.position.set(0,.2,-3.95);g.add(pipe);}
    g.material=m;}

  // estructura: torres (o pabellones) con plantas; se usa también para el gemelo (con sus propias ventanas)
  const nf=P.escala==='una'?2:P.escala?3:2;
  function towers(k,x0,wm){const out=[];if(!P.estilo)return out;const m=mat(C('app'));
    const T1=(x,z,w,d,n)=>{const g=part(k,x0+x,top0,z);
      for(let f=0;f<n;f++){box(g,w,OBF-.08,d,0,f*OBF,0,m);cube(g,w+.06,.08,d+.06,0,f*OBF+OBF-.08,0,gold);cube(g,w*.78,.34,.03,0,f*OBF+.36,d/2+.01,wm);cube(g,.03,.34,d*.7,w/2+.01,f*OBF+.36,0,wm);}
      cube(g,w*.6,.12,d*.6,0,n*OBF,0,dark);g.material=m;g.userData.h=n*OBF;g.userData.w=w;g.userData.d=d;out.push(g);return g;};
    if(P.estilo==='modular')T1(0,0,4.6,3.4,nf);
    else if(P.estilo==='micro')[[-2.9,nf],[0,nf+1],[2.9,nf]].forEach(([x,n])=>T1(x,0,2.1,2.6,n));
    else [[-2.8,-1.2],[0,-1.2],[2.8,-1.2],[-2.8,1.3],[0,1.3],[2.8,1.3]].forEach(([x,z])=>{const g=T1(x,z,1.7,1.7,1);const d=new T.Mesh(new T.SphereGeometry(.6,16,8,0,Math.PI*2,0,Math.PI/2),gold);d.position.y=OBF;g.add(d);});
    return out;}
  const TW=towers('estilo',0,win),main=TW.slice(),hmax=Math.max(0,...TW.map(t=>t.userData.h));
  const front=TW.length?Math.max(...TW.map(t=>t.position.z+t.userData.d/2)):1.7,left=TW.length?Math.min(...TW.map(t=>t.position.x-t.userData.w/2)):-2.3,right=TW.length?Math.max(...TW.map(t=>t.position.x+t.userData.w/2)):2.3;
  let hook=null,car=null,bolas=null,beam=null;const rings=[];

  // plantas: puerta, portal con balanceador o grúa
  if(P.escala&&TW.length){const g=part('escala',0,top0,front+.05);
    if(P.escala==='una')cube(g,.7,.9,.08,0,0,0,doorM);
    else{cube(g,3.4,1.5,.16,0,0,.1,gold);[-1,0,1].forEach(a=>cube(g,.8,1.15,.2,a*1.05,0,.12,doorM));}
    if(P.escala==='auto'){const t=TW[Math.floor(TW.length/2)],c=part('escala',t.position.x+t.userData.w/2-.4,top0+t.userData.h,t.position.z),m=mat(C('infra'));
      cube(c,.18,3,.18,0,0,0,m);cube(c,3.6,.16,.16,-1.2,3,0,m);cube(c,.5,.4,.4,.7,2.8,0,dark);const cab=cube(c,.03,1.2,.03,-2.6,1.8,0,dark);hook={m:cube(c,.35,.3,.35,-2.6,1.5,0,gold),cab};}}

  // comunicación: escaleras, montacargas o tubos de eventos
  if(P.com&&TW.length){const g=part('com',0,top0,0);
    if(P.com==='rest'){const m=mat(C('port'));
      if(TW.length>1)for(let k=0;k+1<TW.length;k++){const a=TW[k],b=TW[k+1],y=Math.min(a.userData.h,b.userData.h)*.6;const s=cube(g,b.position.x-a.position.x-a.userData.w/2-b.userData.w/2+.2,.1,.5,(a.position.x+b.position.x)/2,y,a.position.z,m);s.rotation.z=.25;}
      else for(let f=0;f<nf;f++){const s=cube(g,.5,.08,1.6,right+.35,f*OBF+.5,0,m);s.rotation.x=f%2?.55:-.55;}}
    else if(P.com==='cola'){const m=mat(C('bus'));const h=Math.max(1.5,hmax)+.4;
      const sh=new T.Mesh(new T.BoxGeometry(.9,h,.9),new T.MeshStandardMaterial({color:0xd8e6e2,transparent:true,opacity:.28,roughness:.1}));sh.position.set(left-.6,h/2,0);g.add(sh);
      [-1,1].forEach(a=>[-1,1].forEach(b=>cube(g,.06,h,.06,left-.6+a*.45,0,b*.45,gold)));
      car={m:cube(g,.7,.5,.7,left-.6,0,0,m),h:h-.6};}
    else{const m=mat(C('bus'));cylm(g,.55,1.1,left-1.4,0,0,m,16);const y=Math.max(.8,hmax*.55),x1=Math.max(...TW.map(t=>t.position.x));
      const tube=new T.Mesh(new T.CylinderGeometry(.1,.1,x1-(left-1.4)+.6,12),mat(0xd8e6e2,{transparent:true,opacity:.6}));tube.rotation.z=Math.PI/2;tube.position.set(((left-1.4)+x1)/2,y,0);g.add(tube);
      bolas={x0:left-1.4,x1,L:[0,1,2].map(k=>{const s=new T.Mesh(new T.SphereGeometry(.12,10,8),mat(0xc9a043,{emissive:0xc9a043,emissiveIntensity:.6}));s.position.set(left-1.4,y,0);g.add(s);return {s,k};})};}}

  // azotea: depósito de caché o quioscos de CDN
  if(P.rapidez&&P.rapidez!=='nada'){
    if(P.rapidez==='cache'){const t=TW.length?TW.reduce((a,b)=>b.userData.h>a.userData.h?b:a):null,g=part('rapidez',t?t.position.x:right+1.4,top0+(t?t.userData.h:0)+.12,t?t.position.z:0),m=mat(C('data'));
      [-1,1].forEach(a=>[-1,1].forEach(b=>cube(g,.07,.5,.07,a*.4,0,b*.4,dark)));cylm(g,.62,.85,0,.5,0,m);cylm(g,.66,.06,0,1.15,0,gold);g.material=m;}
    else[[-4.6,3.6],[4.6,3.6],[0,4.1]].forEach(([x,z])=>{const g=part('rapidez',x,.3,z),m=mat(C('port'));box(g,.9,.7,.7,0,0,0,m);cube(g,1.1,.1,.9,0,.7,0,gold);cube(g,.6,.25,.03,0,.32,.36,win);g.material=m;});}

  // muralla
  let wallM=null;
  if(P.seg){const g=part('seg',0,.3,0),m=wallM=mat(C('bus'));
    if(P.seg==='basica'){cube(g,.15,1,.15,-1,0,4.3,gold);cube(g,.15,1,.15,1,0,4.3,gold);cube(g,2,.12,.08,0,.85,4.3,gold);wallM=null;}
    else{[[0,-4.3,11.6,.3],[-5.8,0,.3,8.9],[5.8,0,.3,8.9],[-3.6,4.3,4.4,.3],[3.6,4.3,4.4,.3]].forEach(([x,z,w,d])=>box(g,w,.9,d,x,0,z,m));
      const gt=part('seg',1.6,.3,4.3);box(gt,.9,1.6,.9,0,0,0,m);cube(gt,1.1,.12,1.1,0,1.6,0,gold);gt.material=m;}
    if(P.seg==='zt')TW.forEach(t=>{const l=part('seg',t.position.x,top0,t.position.z),rm=mat(0x6fd3a8,{emissive:0x6fd3a8,emissiveIntensity:.8}),r=new T.Mesh(new T.TorusGeometry(Math.max(t.userData.w,t.userData.d)*.62,.04,6,32),rm);r.rotation.x=Math.PI/2;r.position.y=.05;l.add(r);cube(l,.3,.3,.12,0,.6,t.userData.d/2+.08,gold);rings.push({rm,R:Math.max(t.userData.w,t.userData.d)*.62,t});});
    g.material=m;}

  // terreno: gemelo en otra zona (al lado) o en otra región (al otro lado del río)
  let twin=[],twinDb=null;const dx=P.resil==='region'?24:P.resil==='multiaz'?13.5:0;
  if(dx){plot(dx);E.resil=E.resil||[];
    const pd=twinDb=part('resil',dx,.3,0);pd.material=mat(C('data'));box(pd,9.2,.6,6.2,0,0,0,pd.material);
    twin=towers('resil',dx,winT);
    if(P.resil==='region'){const r=part('resil',dx/2,0,0),w=new T.Mesh(new T.BoxGeometry(dx-12.4,.06,40),mat(0x7aa7b5,{metalness:.2,roughness:.2,transparent:true,opacity:.75}));w.position.y=.03;r.add(w);}}

  // vigía: farol o torre con baliza
  let lamp=null;
  if(P.obs){const g=part('obs',-5.2,.3,-3.6);
    if(P.obs==='logs'){cube(g,.1,1.6,.1,0,0,0,dark);lamp=new T.Mesh(new T.SphereGeometry(.18,12,8),mat(0xfff2cc,{emissive:0xffe2a0,emissiveIntensity:1}));lamp.position.y=1.7;g.add(lamp);}
    else{const m=mat(C('infra')),h=Math.max(4,hmax+2.2);[-1,1].forEach(a=>[-1,1].forEach(b=>cube(g,.1,h,.1,a*.35,0,b*.35,m)));box(g,1.3,.15,1.3,0,h,0,m);cube(g,1.4,.08,1.4,0,h+.15,0,gold);
      const bz=new T.Mesh(new T.SphereGeometry(.22,14,10),mat(0x6fd3a8,{emissive:0x6fd3a8,emissiveIntensity:1.2}));bz.position.y=h+.5;g.add(bz);
      const bm=new T.Mesh(new T.ConeGeometry(.9,4,16,1,true),new T.MeshBasicMaterial({color:0x6fd3a8,transparent:true,opacity:.18,side:T.DoubleSide,depthWrite:false}));bm.rotation.z=Math.PI/2;bm.position.set(2,h+.5,0);const piv=new T.Group();piv.add(bm);g.add(piv);beam={piv,bm};}}

  // etiqueta: solo lo último que has construido
  if(o.last&&E[o.last]&&P[o.last]){const g=E[o.last][0],b=new T.Box3().setFromObject(g);addLabel(`${OBP[o.last].t} · ${obOpt(o.last,P[o.last]).n}`,new T.Vector3((b.min.x+b.max.x)/2,Math.max(b.max.y,1)+.9,(b.min.z+b.max.z)/2),'lz',hx(C('domain')));}

  // lo mismo que la última vez → sin repetir animación ni sonidos
  const key=JSON.stringify([o.i,o.last,P]),skip=key===obKey||reduced;
  fx.ob={E,t:skip?1e4:0,skip,acts:[],main,twin,twinDb,P,win,winT,doorM,wallM,rings,hook,car,bolas,beam,lamp,front,dx,top0,carSp:1.2};
  if(reduced&&key!==obKey)snd(tests?(tests.ok(P)?'chime':'fail'):o.last?'tock':'step');
  obKey=key;
  if(o.last&&E[o.last])obRise(E[o.last]);
  if(tests&&tests.ok(P))musStart();else musStop();
  if(tests)obTestStart(tests,P);
  const fk='obra'+dx;
  if(fitKey!==fk){fitKey=fk;cam.th=.62;cam.ph=1.0;cam.t.set(dx/2,1.6,0);fit(8+dx/2,3);}
  addGround();sunFit(dx/2,0,10+dx/2);shadowAll();sceneInfo={x:dx/2,y:1.5,R:7+dx/2,cr:2};dirty=true;}

/* Construcción: cada pieza cae desde arriba y rebota al asentarse, planta a planta (de abajo arriba);
   suena un golpe por planta y, al terminar, polvo en la base y un acorde. */
function obRise(groups){const it=[];
  groups.forEach(g=>{const b=new T.Box3().setFromObject(g);g.userData.base=b;g.children.forEach(c=>it.push({c,lv:Math.max(0,Math.floor((c.position.y+g.position.y-fx.ob.top0+.05)/OBF))}));});
  const seen={},idx={};let end=0;
  it.sort((a,b)=>a.lv-b.lv).forEach(({c,lv})=>{const y0=c.position.y,i=idx[lv]=(idx[lv]||0)+1,a=lv*.2+Math.min(.25,i*.012),first=!seen[lv];seen[lv]=1;
    c.visible=false;end=Math.max(end,a+.5);
    obAct(a,.5,k=>{c.position.y=y0+(1-eBounce(k))*2.4;},first?'tock':null,()=>{c.visible=true;});});
  groups.forEach(g=>{const b=g.userData.base,p=V((b.min.x+b.max.x)/2,Math.max(.32,b.min.y),(b.min.z+b.max.z)/2),w=Math.max(1,b.max.x-b.min.x,b.max.z-b.min.z);
    obAct(.42,1.1,obBurst(p,0xcbb994,14,{sp:w*.9,flat:true,d:1,r:.16}));
    const ring=obAdd(new T.Mesh(new T.RingGeometry(.9,1,48),new T.MeshBasicMaterial({color:0xc9a043,transparent:true,opacity:.45,side:T.DoubleSide,depthWrite:false})));ring.rotation.x=-Math.PI/2;ring.position.copy(p);ring.visible=false;
    obAct(end,.8,k=>{ring.visible=k<1;ring.scale.setScalar(w*.5+k*w*.6);ring.material.opacity=.45*(1-k);});});
  obAct(end,0,null,'done');}

/* Pruebas en la maqueta: se ve la causa y después el efecto. Lo que falla se rompe (obBreak); lo que aguanta brilla. */
function obTestStart(t,P){const ob=fx.ob,pass=t.ok(P),M=ob.main,act=obAct,top0=ob.top0;
  const brkAll=(a,L)=>L.forEach((m,i)=>act(a+i*.3,0,null,i?null:'crash',()=>obBreak(m)));
  const glow=(m,c,a,d,peak=.9,end=0)=>m&&act(a,d,k=>{m.emissive.setHex(c);m.emissiveIntensity=k<1?peak*Math.sin(Math.PI*Math.min(1,k*1.3))+end*k:end;});
  const dim=(m,a,d)=>m&&act(a,d,k=>{m.emissiveIntensity=k<1?(Math.random()<.55?.45:.06)*(1-k)+.03:.03;});
  const mid=t=>V(t.position.x,top0+t.userData.h*.5,t.position.z);

  if(t.vis==='shake'){
    // la zona entera tiembla (el gemelo no), se abre una grieta y se va la luz
    const zone=[];root.children.forEach(g=>{if(g.isGroup&&g.position.x<7)zone.push({g,p:g.position.clone()});});
    act(0,0,null,'rumble');
    const cr=obAdd(new T.Mesh(new T.BoxGeometry(10,.03,.14),new T.MeshBasicMaterial({color:0x2a2015})));cr.position.set(0,.33,3.2);cr.rotation.y=.3;cr.scale.x=.001;
    act(.3,.8,k=>{cr.scale.x=Math.max(.001,eOut(k));});
    act(.1,2.4,k=>{const amp=k<1?.2*(1-k)*Math.min(1,k*6):0;zone.forEach(({g,p},i)=>{g.position.set(p.x+Math.sin(ob.t*53+i)*amp,p.y+Math.abs(Math.sin(ob.t*37+i))*amp*.3,p.z+Math.cos(ob.t*41+i*2)*amp*.6);});});
    dim(ob.win,1.1,1);
    if(!ob.dx){brkAll(1.4,M);act(2.8,0,null,'fail');return;}
    // el relevo viaja al gemelo
    const orb=obAdd(new T.Mesh(new T.SphereGeometry(.28,14,10),new T.MeshBasicMaterial({color:0xc9a043})));orb.visible=false;const A=V(0,1.4,0),B=V(ob.dx,1.4,0);
    act(1.3,1.1,k=>{orb.visible=k<1;obArc(orb.position,A,B,4,eOut(k));},'whoosh');
    act(2.4,.8,k=>{ob.winT.emissive.setHex(0xb5f5d4);ob.winT.emissiveIntensity=.45+.9*k;},pass?'chime':null);
    if(!pass&&ob.twinDb){glow(ob.twinDb.material,0xb3261e,3,1,1,.3);act(3.2,0,null,'fail',()=>obBreak(ob.twinDb));act(3.3,.8,k=>{ob.winT.emissiveIntensity=k<1?1.35*(1-k)+.05:.05;});}
    return;}

  if(t.vis==='crowd'){
    // la multitud llega; con una sola instancia hace cola; sin cola ni caché, entra pero ahoga la base de datos
    const blocked=P.escala==='una'&&P.estilo!=='serverless',doors=!P.escala||P.escala==='una'?[0]:[-1.05,0,1.05],fz=ob.front+.25,cols=[0x8c6510,0x6b5a44,0xa86b4a,0x4f6b5e];
    act(0,0,null,'crowd');ob.carSp=3.5;
    for(let i=0;i<36;i++){const p=obAdd(obPerson(cols[i%4])),s0=V((Math.random()-.5)*11,0,10+Math.random()*7),dx=doors[i%doors.length],q=Math.floor(i/doors.length);
      const tg=blocked?V(dx+(Math.random()-.5)*.6,0,fz+.5+q*.4):V(dx,0,fz),dist=s0.distanceTo(tg),a=i*.045,d=dist/(3.6+Math.random()*1.4);
      p.position.copy(s0);p.rotation.y=Math.atan2(tg.x-s0.x,tg.z-s0.z);
      act(a,d,k=>{p.position.lerpVectors(s0,tg,k);p.position.y=k<1?Math.abs(Math.sin(k*dist*3.2))*.13:0;});
      if(blocked)act(a+d,3.5,k=>{p.position.y=k<1?Math.abs(Math.sin(k*28+i))*.09*(1-k):0;});
      else act(a+d,.3,k=>{p.scale.setScalar(Math.max(.001,1-k));});}
    if(blocked){const mk=obAdd(new T.Mesh(new T.SphereGeometry(.22,12,10),new T.MeshBasicMaterial({color:0xb3261e})));mk.position.set(0,top0+1.9,ob.front+.4);mk.visible=false;
      act(2.3,3,k=>{mk.visible=k<1;mk.scale.setScalar(1+.35*Math.sin(k*30));},'fail');glow(ob.doorM,0xb3261e,2.3,1.6,.9,.4);brkAll(3.1,M);return;}
    glow(ob.doorM,0x2e7d5b,.8,2.6,.8,.25);
    if(pass){const r=ob.E.rapidez&&ob.E.rapidez[0];if(r)glow(r.material,0xc9a043,1.2,2,.7);act(3.4,0,null,'chime');return;}
    const D=ob.E.datos&&ob.E.datos[0];if(D){glow(D.material,0xb3261e,2.2,1.2,1,.3);act(3.2,0,null,'fail',()=>obBreak(D));}return;}

  if(t.vis==='attack'){
    // una catapulta lanza desde fuera; la muralla para los golpes; luego un intruso con credencial robada
    const cat=new T.Group(),cm=new T.MeshStandardMaterial({color:0x5a4632,roughness:.8});cat.position.set(-17.5,0,0);obAdd(cat);
    const base=new T.Mesh(new T.BoxGeometry(1.6,.4,1.1),cm);base.position.y=.2;cat.add(base);const arm=new T.Group();arm.position.set(0,.5,0);cat.add(arm);
    const bar=new T.Mesh(new T.BoxGeometry(.14,2,.14),cm);bar.position.y=1;arm.add(bar);arm.rotation.z=.9;
    const wall=!!ob.wallM,hits=[];
    for(let i=0;i<5;i++){const a=.5+i*.55,tw=M[i%Math.max(1,M.length)],zj=(Math.random()-.5)*5;
      const B=wall?V(-5.95,.95,zj):tw?V(tw.position.x-tw.userData.w/2,top0+tw.userData.h*(.3+Math.random()*.5),tw.position.z+(Math.random()-.5)*tw.userData.d*.6):V(0,1,0),A=V(-16.6,2.6,0);
      const pr=obAdd(new T.Mesh(new T.SphereGeometry(.22,10,8),new T.MeshStandardMaterial({color:0xb3261e,emissive:0xb3261e,emissiveIntensity:.6})));pr.visible=false;
      act(a-.25,.25,k=>{arm.rotation.z=.9-1.6*eOut(k);});act(a,.35,k=>{arm.rotation.z=-.7+1.6*k;});
      act(a,1.1,k=>{pr.visible=k<1;obArc(pr.position,A,B,3.5,k);},'whoosh');
      act(a+1.1,.6,obBurst(B,wall?0xffd27a:0xb3261e,12,{sp:2.2,up:2}),'thud');
      if(wall)act(a+1.1,0,null,'ting'),glow(ob.wallM,0xffd27a,a+1.1,.45,.9);hits.push(a+1.1);}
    if(!wall)brkAll(hits[2]+.1,M);
    // el intruso de dentro: con confianza cero se queda en el anillo
    const T0=M[0];if(!T0)return;const it=obAdd(obPerson(0xb3261e)),s0=V(1.6,.3,4.8),ring=ob.rings.find(r=>r.t===T0);
    const stop=ring?V(T0.position.x,.3,T0.position.z+ring.R+.25):V(T0.position.x,.3,T0.position.z+T0.userData.d/2+.1);it.visible=false;
    act(3.6,1.6,k=>{it.visible=true;it.position.lerpVectors(s0,stop,k);it.position.y=.3+(k<1?Math.abs(Math.sin(k*14))*.12:0);it.rotation.y=Math.atan2(stop.x-s0.x,stop.z-s0.z);});
    if(ring){glow(ring.rm,0xffffff,5.2,.6,1.6,.8);act(5.2,0,null,'ting');act(5.3,.9,k=>{it.position.z=stop.z+eOut(k)*1.2;it.scale.setScalar(Math.max(.001,1-k));});}
    else act(5.2,.3,k=>{it.scale.setScalar(Math.max(.001,1-k));});
    if(pass&&!ring)act(5.4,0,null,'hum');
    if(!pass)act(5.4,0,null,'fail');
    return;}

  if(t.vis==='beacon'){
    // algo va lento en una torre; la vigía la encuentra y el aviso llega antes que las quejas
    const S=M[Math.floor(M.length/2)];if(!S)return;
    const gm=new T.MeshBasicMaterial({color:0xe0a43a,transparent:true,opacity:0,depthWrite:false}),gl=obAdd(new T.Mesh(new T.BoxGeometry(S.userData.w+.2,S.userData.h+.1,S.userData.d+.2),gm));gl.position.copy(mid(S));
    act(.3,2.8,k=>{gm.opacity=k<1?.14+.1*Math.sin(ob.t*7):.2;},'hum');
    if(pass&&ob.beam){const o=ob.E.obs[0],th=Math.atan2(-(S.position.z-o.position.z),S.position.x-o.position.x),r0=ob.beam.piv.rotation.y%(Math.PI*2);ob.beamHold=true;
      act(.8,1.4,k=>{ob.beam.piv.rotation.y=r0+(th+Math.PI*4-r0)*eOut(k);ob.beam.bm.material.opacity=.18+.25*k;},'whoosh');
      const mk=obAdd(new T.Mesh(new T.TorusGeometry(Math.max(S.userData.w,S.userData.d)*.7,.06,8,40),new T.MeshBasicMaterial({color:0xb3261e})));mk.rotation.x=Math.PI/2;mk.position.set(S.position.x,top0+.08,S.position.z);mk.visible=false;
      act(2.2,1.2,k=>{mk.visible=true;mk.scale.setScalar(1+.15*Math.sin(k*20));},'ting');
      act(3.4,1,k=>{gm.color.setHex(0x30a46c);gm.opacity=.3*(1-k);mk.material.color.setHex(0x30a46c);},'chime');return;}
    // solo registros: el farol parpadea, las luces se van y nadie sabe dónde mirar
    if(ob.lamp)act(.6,2.4,k=>{ob.lamp.material.emissiveIntensity=k<1?(Math.random()<.5?1:.15):.2;});
    dim(ob.win,1.2,1.6);act(3.1,.6,k=>{gm.color.setHex(0xb3261e);gm.opacity=.15+.15*k;},'fail');return;}

  if(t.vis==='data'){
    // dos cobros del mismo pedido llegan casi a la vez a los cimientos
    const D=ob.E.datos&&ob.E.datos[0];if(!D)return;const cm=new T.MeshStandardMaterial({color:0xd4af37,metalness:.9,roughness:.25,emissive:0x6b4f10,emissiveIntensity:.4}),cg=new T.CylinderGeometry(.32,.32,.08,24);
    const coin=(i)=>{const c=obAdd(new T.Mesh(cg,cm.clone()));c.rotation.x=Math.PI/2;c.visible=false;return c;};
    const A=[V(-2,1.4,8),V(2,1.4,8)],B=[V(-.35,1.05,.6),V(.35,1.05,.6)],cs=[coin(0),coin(1)];
    cs.forEach((c,i)=>act(i*.18,1,k=>{c.visible=true;obArc(c.position,A[i],B[i],2.6,k);c.rotation.z=k*12;},'coin'));
    // el primero entra
    act(1,.35,k=>{cs[0].position.y=1.05-k*.6;cs[0].scale.setScalar(Math.max(.001,1-k));});
    if(pass){glow(D.material,0x30a46c,1,.9,.9);act(1.05,0,null,'chime');
      act(1.18,.9,k=>{cs[1].material.color.setHex(0xb3261e);obArc(cs[1].position,B[1],V(2.6,.4,5),1.6,k);cs[1].rotation.z=-k*10;},'ting');return;}
    act(1.18,.35,k=>{cs[1].position.y=1.05-k*.6;cs[1].scale.setScalar(Math.max(.001,1-k));},'coin');
    glow(D.material,0xb3261e,1.2,1,1,.3);act(1.9,0,null,'fail',()=>obBreak(D));}
}

function obraTick(dt){const ob=fx.ob;if(!ob)return;ob.t+=dt;
  for(const x of ob.acts){if(ob.t<x.a||x.fin)continue;
    if(!x.st){x.st=1;if(x.s&&!ob.skip)snd(x.s);if(x.on)x.on();}
    const k=x.d?Math.min(1,(ob.t-x.a)/x.d):1;if(x.f)x.f(k);if(k>=1)x.fin=1;}
  // vida en reposo: montacargas, mensajes por el tubo, grúa, baliza y anillos de confianza cero
  const s=reduced?0:1;
  if(ob.car)ob.car.m.position.y=.25+(Math.sin(ob.t*ob.carSp*s)*.5+.5)*ob.car.h;
  if(ob.bolas&&s)ob.bolas.L.forEach(b=>{b.s.position.x=ob.bolas.x0+(ob.bolas.x1-ob.bolas.x0)*((ob.t*.35+b.k/3)%1);});
  if(ob.hook&&s){const y=1.5+Math.sin(ob.t*1.3)*.35;ob.hook.m.position.y=y+.15;ob.hook.cab.scale.y=(3-y-.3)/1.2;ob.hook.cab.position.y=y+.3+(3-y-.3)/2;}
  if(ob.beam&&!ob.beamHold&&s)ob.beam.piv.rotation.y+=dt*1.4;
  if(s)ob.rings.forEach(r=>{if(r.rm.emissive.getHex()===0x6fd3a8)r.rm.emissiveIntensity=.6+.35*Math.sin(ob.t*2.4);});
  dirty=true;}
