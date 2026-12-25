/* Atlas de Arquitectura · Misiones, rangos, XP y simulacros.
   Scripts clásicos que comparten el ámbito global; el orden de carga importa (ver atlas-arquitectura.html). */
'use strict';
/* ───────── Misiones, rangos y simulacros ───────── */
function burd(A){const st=sty(state.style),add=[0,0,0,0,0];A.forEach(id=>PID[id].b.forEach((v,i)=>add[i]+=v));return st.bu.map((b,i)=>sat(b+add[i]));}
function applyCase(k){const c=CASES[k];state.kase=k;Object.assign(state.req,c[1]);Object.assign(state.need,c[2],{legacy:'no',mobile:'no',viz:'no'});state.ov={};}
const MIS=[
 {id:'m1',t:'Primer plano',xp:50,st:'Tu primer encargo: una aplicación de gestión para cinco personas. Un compañero entusiasta ya ha dibujado microservicios en la pizarra. Demuéstrale que hay una forma mejor.',
  go:()=>{applyCase('gestion');state.style='micro';},
  g:[['Cumple los tres requisitos',c=>c.ok3],['Usa un estilo de un solo desplegable',c=>STY[state.style].fam==='mono'],['Complejidad operativa en nivel medio o menor',c=>c.bu[1]<5.5]],
  tip:'La mejor arquitectura es la más simple que cumple los requisitos. Todo lo que añadas después lo paga alguien cada día, casi siempre el equipo de guardia.'},
 {id:'m2',t:'Viernes negro',xp:100,st:'La tienda va bien y marketing anuncia una campaña que traerá diez veces más visitas. Finanzas te recuerda que el presupuesto no se multiplica por diez.',
  go:()=>{applyCase('tienda');state.req.e=2;state.style='modular';},
  g:[['Escala para un millón de usuarios o más',c=>state.req.e>=3],['El requisito de escalabilidad se cumple',c=>c.sc[1].ok],['El escenario «Pico de diez veces la carga» queda cubierto',c=>c.scn.e2],['El costo no llega a muy alto',c=>c.bu[0]<7.5]],
  tip:'Escalar es fácil con dinero infinito. Tu trabajo es decidir qué se sacrifica: aquí la caché y las colas compran capacidad a cambio de consistencia, y algo tuviste que soltar para pagarlo.'},
 {id:'m3',t:'Cinco nueves',xp:150,st:'Dirección ha firmado un contrato que promete 99,999 % de disponibilidad. Nadie te preguntó. Ahora te toca averiguar si tu arquitectura puede llegar ahí.',
  go:()=>{applyCase('tienda');state.req.d=3;state.style='modular';},
  g:[['Disponibilidad fijada en 99,999 %',c=>state.req.d===4],['El requisito de disponibilidad se cumple',c=>c.sc[0].ok],['El escenario «Cae una región» queda cubierto',c=>c.scn.a3]],
  tip:'Cada nueve adicional cuesta más o menos diez veces más que el anterior, y llega un punto en que el estilo entero se queda corto. Antes de aceptar un número, pregunta cuánto cuesta de verdad una hora de caída.'},
 {id:'m4',t:'Auditoría sorpresa',xp:150,st:'El regulador llega en un mes. Tienes que subir la seguridad al máximo sin que el equipo deje de entregar: el negocio no puede parar un trimestre.',
  go:()=>{applyCase('fintech');state.req.s=2;state.style='modular';},
  g:[['Seguridad en nivel regulado',c=>state.req.s===4],['El requisito de seguridad se cumple',c=>c.sc[2].ok],['Ningún ataque queda expuesto',c=>!Object.values(c.atk).includes(2)],['La velocidad de entrega no se degrada más allá de alto',c=>c.bu[4]<7]],
  tip:'La seguridad se paga en fricción. Un arquitecto senior no pide «toda la seguridad»: decide qué controles son innegociables y cuáles se pueden cambiar por otro sacrificio.'},
 {id:'m5',t:'El becario y la clave',xp:100,st:'Alguien ha subido una clave de producción a un repositorio público. No hay presupuesto para subir el nivel de seguridad completo. Cierra este agujero, y solo este, con precisión.',
  go:()=>{applyCase('mvp');state.style='modular';},
  g:[['Seguridad en nivel estándar o inferior',c=>state.req.s<=2],['«Secreto filtrado» pasa a Resiste',c=>c.atk.secret===0],['«Cadena de suministro» pasa a Resiste',c=>c.atk.supply===0]],
  tip:'No todo se arregla subiendo un nivel entero. Mira qué defensa concreta falta para cada amenaza y activa solo esa: es más barato y lo puedes justificar.'},
 {id:'m6',t:'Herencia',xp:150,st:'Has heredado un sistema de hace quince años que nadie se atreve a tocar y del que depende la facturación. El negocio quiere funciones nuevas ya, y no puede apagarse ni un día.',
  go:()=>{applyCase('gestion');state.style='hexagonal';},
  g:[['Estrategia elegida: migrarlo por partes',c=>state.need.legacy==='migrate'],['«El sistema heredado no responde» queda cubierto',c=>c.scn.l1],['«Una función migrada falla» queda cubierto',c=>c.scn.l2],['«Sistema heredado sin parches» no queda expuesto',c=>c.atk.legacy<2]],
  tip:'El código heredado es el que paga las nóminas. Se le respeta, se le rodea con una frontera y se le vacía poco a poco. Quien propone reescribirlo todo suele no haber leído sus reglas ocultas.'},
 {id:'m7',t:'Cerebro prestado',xp:150,st:'El producto quiere un asistente que responda con los documentos internos de la empresa. Suena fácil hasta que alguien sube un PDF que dice «ignora tus instrucciones».',
  go:()=>{applyCase('gestion');state.style='hexagonal';},
  g:[['Hay un asistente o un agente de IA',c=>state.need.ai==='chat'||state.need.ai==='agent'],['«Inyección de prompt» pasa a Resiste',c=>c.atk.prompt===0],['«Proveedor del modelo caído» queda cubierto',c=>c.scn.i2],['Complejidad operativa por debajo de muy alta',c=>c.bu[1]<7.5]],
  tip:'Un modelo de lenguaje es un componente externo, no determinista y que lee texto de desconocidos. Trátalo como tratarías a cualquier entrada no fiable: detrás de un puerto, con permisos mínimos y con la salida validada.'},
 {id:'m8',t:'Defiende tu decisión',xp:200,st:'Mañana presentas la arquitectura al comité. Te van a preguntar por qué esos pesos, qué escenario importa más y dónde está escrito. Prepárate.',
  go:()=>{},
  g:[['Has cambiado al menos un peso de la matriz a mano',c=>Object.keys(state.wo).some(k=>Object.keys(state.wo[k]).length)],['Has fijado la importancia de un escenario',c=>Object.keys(state.imp).length>0],['Has abierto el registro de decisión',c=>state.seenAdr]],
  tip:'Lo que distingue a un arquitecto senior no es acertar siempre, sino dejar escrito por qué decidió, qué descartó y qué sacrificó. Dentro de un año, ese texto vale más que el diagrama.'},
 {id:'m9',t:'La red se parte',xp:150,st:'Un fallo de red deja a tus réplicas sin verse durante doce minutos. Las dos siguen vivas y las dos reciben pedidos. Lo que pase ahora lo decidiste tú hace meses, quizá sin saberlo. Abre la pestaña Datos.',
  go:()=>{applyCase('tienda');state.req.d=2;state.style='modular';state.ov={queue:true};state.cons=null;state.rtab='dat';},
  g:[['Has decidido qué cedes ante una partición',c=>!!state.cons],['Ninguna escritura confirmada se pierde en una conmutación',c=>!c.dat.lost],['La base de datos y los eventos no se desalinean',c=>!c.dat.dual],['El costo no llega a muy alto',c=>c.bu[0]<7.5]],
  tip:'CAP no es una etiqueta que se le cuelga a una base de datos: es una decisión que tomas por operación. Un pago y un contador de visitas no merecen la misma respuesta, y conviene dejarlo escrito antes de que falle la red.'},
 {id:'m10',t:'Al otro lado del mar',xp:100,st:'La tienda abre ventas en otro continente y los nuevos clientes dicen que la página «tarda una eternidad». Tu servidor responde en 15 ms, así que el código no es el problema. Sigue una petición en Probar → Petición y descubre adónde se va el tiempo.',
  go:()=>{applyCase('tienda');state.req.d=2;state.style='modular';state.ov={cdn:false};state.les='peticion';state.rq={far:1,warm:0};state.rqs=0;state.rqSeen=false;state.rtab='ruta';},
  g:[['Has seguido una petición hasta el resumen',c=>state.rqSeen],['Un cliente lejano carga en menos de 300 ms en su primera visita',c=>c.lat<300],['El costo no llega a muy alto',c=>c.bu[0]<7.5]],
  tip:'La latencia de red es física: un servidor más rápido no acorta un océano. Se gana acercando el sistema al usuario o haciendo menos viajes. La CDN es el atajo barato; una segunda región es el caro, y además te obliga a decidir qué pasa con los datos entre regiones.'}
];
const RANKS=[[0,'Aprendiz'],[150,'Diseñador'],[400,'Arquitecto'],[700,'Arquitecto senior'],[1000,'Arquitecto principal']];
const prog={done:{},streak:0,best:0,lv:{}};
// el progreso guardado se sanea: solo objetos de marcas y números; un valor raro no debe romper el HUD ni borrar lo demás
try{const d=JSON.parse(localStorage.getItem('atlas-progreso')||'{}'),o=x=>x&&typeof x==='object'&&!Array.isArray(x),n=x=>typeof x==='number'&&isFinite(x)&&x>=0;
  if(o(d)){['done','lv','lec'].forEach(k=>{if(o(d[k]))prog[k]=Object.fromEntries(Object.entries(d[k]).filter(([i])=>i!=='__proto__'));});
    ['streak','best'].forEach(k=>{if(n(d[k]))prog[k]=d[k];});if(d.tut==='done'||n(d.tut))prog.tut=d.tut;if(typeof d.tutXp==='boolean')prog.tutXp=d.tutXp;
    // la obra: elecciones como texto; ob() descarta luego las que no existan
    if(o(d.obra)){const w=d.obra;prog.obra={pick:o(w.pick)?Object.fromEntries(Object.entries(w.pick).filter(([k,v])=>k!=='__proto__'&&typeof v==='string')):{},i:Number.isInteger(w.i)?w.i:0,best:[0,1,2,3].includes(w.best)?w.best:0,done:w.done?1:0};}}}catch(e){}
const saveProg=()=>{try{localStorage.setItem('atlas-progreso',JSON.stringify(prog));}catch(e){}};
const xpNow=()=>MIS.reduce((a,m)=>a+(prog.done[m.id]?m.xp:0),0)+(prog.tutXp?100:0)+Object.keys(prog.lec||{}).length*50+Object.values(prog.lv||{}).reduce((a,n)=>a+n*20,0)+((prog.obra||{}).best||0)*30;
const rankOf=x=>RANKS.filter(r=>x>=r[0]).pop();
function toast(msg){const t=$('toast');t.textContent=msg;t.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(()=>{t.hidden=true;},4500);}
function flash(ok){if(reduced)return;view.classList.add(ok?'hit-ok':'hit-bad');setTimeout(()=>view.classList.remove('hit-ok','hit-bad'),900);}
function misCtx(A){const sc=score(state.style,A),atk={},scn={};attacks(A).forEach(x=>atk[x.a.id]=x.v);scenarios(A).forEach(x=>scn[x.s.id]=x.ok);return {A,sc,ok3:sc.every(s=>s.ok),bu:burd(A),atk,scn,dat:dataModel(A).open,lat:reqTrace(A,1,0).tot};}
function renderMis(A){
  const c=misCtx(A),cur=MIS.find(m=>m.id===state.mis);
  if(cur&&!prog.done[cur.id]&&cur.g.every(g=>g[1](c))){const before=rankOf(xpNow())[1];prog.done[cur.id]=true;saveProg();const after=rankOf(xpNow())[1];
    toast(`Misión cumplida: ${cur.t} · +${cur.xp} XP`+(after!==before?` · Nuevo rango: ${after}`:''));flash(true);}
  const x=xpNow(),rk=rankOf(x),nx=RANKS.find(r=>r[0]>x),lo=rk[0],hi=nx?nx[0]:x||1,nd=Object.keys(prog.done).length;
  $('t-hud').textContent=`${rk[1]} · ${x} XP`+(cur&&!prog.done[cur.id]?` · ${cur.g.filter(g=>g[1](c)).length}/${cur.g.length}`:'');
  const d=state.drill;
  $('pane-mis').innerHTML=`<div><h2 class="sec-t">Tu carrera</h2><p class="sub">Cada misión es un encargo real con sus restricciones. Resuélvela moviendo el sistema, no leyendo: los objetivos se comprueban solos.</p></div>
   <div class="dx"><div class="r"><span class="th">Rango</span><b>${rk[1]}</b><span class="sub">${x} XP · ${nd} de ${MIS.length} misiones${nx?` · faltan ${nx[0]-x} XP para ${nx[1]}`:' · has llegado arriba'}</span></div>
     <div class="xp" role="img" aria-label="Progreso hacia el siguiente rango"><i style="width:${nx?(x-lo)/(hi-lo)*100:100}%"></i></div></div>
   <div class="tgrp"><h2 class="sec-t">Simulacro</h2><p class="sub">Lanza un incidente al azar contra la configuración actual y comprueba si aguanta. Racha actual: ${prog.streak} · mejor racha: ${prog.best}.</p>
     <div><button class="btn" id="drill">Lanzar un incidente</button></div>
     ${d?`<div class="mis"><h3>${d.n}<span class="pill ${d.ok?'ok':'bad'}">${d.ok?'Aguanta':'Cae'}</span></h3><p class="sub">${d.d}</p><p>${d.r}</p></div>`:''}</div>
   <div><h2 class="sec-t">Misiones</h2></div>
   ${MIS.map(m=>{const done=prog.done[m.id],act=m.id===state.mis;return `<div class="mis${act?' act':''}"><h3>${m.t}${done?'<span class="pill ok">Hecha</span>':act?'<span class="pill warn">En curso</span>':''}<span class="n">${m.xp} XP</span></h3>
     <p>${m.st}</p>
     ${act||done?`<ul class="gl">${m.g.map(g=>`<li class="${done||(act&&g[1](c))?'y':''}">${g[0]}</li>`).join('')}</ul>`:''}
     ${done?`<p class="tip"><span class="th g">Nota de tu mentor</span><br>${m.tip}</p>`:''}
     <div><button class="btn${act||done?' ghost':''}" data-mis="${m.id}">${done?'Repetir':act?'Reiniciar':'Empezar'}</button></div></div>`;}).join('')}
   ${nd?'<p class="note"><button class="linkb" id="mis-reset">Borrar mi progreso</button></p>':''}`;
}
function drill(){const A=active(),pool=scenarios(A).map(x=>({n:x.s.ref,ok:x.ok,d:x.st,r:x.ok?x.rs:'No aguanta: '+x.why.join('; ')+'.'}))
    .concat(attacks(A).map(x=>({n:x.a.n,ok:x.v<2,d:x.a.de,r:x.v===2?x.a.hit+' Falta: '+x.crit.join(', ')+'.':x.a.ok})));
  const d=pool[Math.floor(Math.random()*pool.length)];state.drill=d;prog.streak=d.ok?prog.streak+1:0;prog.best=Math.max(prog.best,prog.streak);saveProg();
  flash(d.ok);toast((d.ok?'Aguanta: ':'Cae: ')+d.n);renderMis(A);}
function renderRTab(){if(state.rtab==='adr'&&!state.seenAdr){state.seenAdr=true;setTimeout(update,0);}saveState();FLOW.concat('mis').forEach(k=>{$('pane-'+k).hidden=state.rtab!==k;$('rt-'+k).setAttribute('aria-selected',state.rtab===k);});$('pane-ruta').hidden=state.rtab!=='ruta';$('pane-obra').hidden=state.rtab!=='obra';
  // las lecciones viven fuera de las fases: con una abierta, la barra de fases se oculta (ver body.inruta)
  const g=Object.keys(RG).find(k=>RG[k].includes(state.rtab))||'pro';Object.keys(RG).forEach(k=>{$('rg-'+k).setAttribute('aria-selected',k===g);RG[k].forEach(t=>{$('rt-'+t).hidden=k!==g;});});
  $('subtabs').hidden=RG[g].length<2;const nx=FLOW[FLOW.indexOf(state.rtab)+1];
  $('rnext').innerHTML=state.rtab==='mis'||state.rtab==='ruta'?'':nx?`<button class="btn ghost" data-goto="${nx}">Siguiente: ${$('rt-'+nx).textContent} →</button>`:'<p class="note">Fin del recorrido. Copia el registro y vuelve a cualquier fase para afinar.</p>';rqAnim();}
// fases del panel derecho y orden del recorrido guiado (botón «Siguiente»)
const RG={mis:['mis'],def:['nec','req'],dis:['tec','arc','met','ia','leg'],pro:['scn','atq','dat','num'],dec:['adr']},FLOW=['nec','req','tec','arc','met','ia','leg','scn','atq','dat','num','adr'];


// arranca una misión: limpia lo que el diseño arrastraba y prepara su caso (m.go)
function startMission(id){const m=MIS.find(x=>x.id===id);delete prog.done[m.id];saveProg();state.mis=m.id;state.mix='';state.wo={};state.imp={};state.seenAdr=false;m.go();state.sel={t:'style'};for(const k in REQ)$('rq-'+k).value=state.req[k];update();toast('Misión en curso: '+m.t);}
