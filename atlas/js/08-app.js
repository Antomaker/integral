/* Atlas de Arquitectura · Coordinación: update(), eventos y arranque. Se carga el último.
   Scripts clásicos que comparten el ámbito global; el orden de carga importa (ver atlas-arquitectura.html). */
'use strict';

/* ───────── Coordinación ───────── */
function select(s){
  state.sel=s;renderFicha();if(state.tab==='pat')renderCat();
  // la cámara se desliza hacia la pieza elegida, sin cambiar la distancia
  if(renderer&&!fx.lz){
    const m=s.t==='pat'?patMesh[s.id]:s.t==='node'?pick.find(x=>x.userData.node===s.node):null;
    if(m){const v=new T.Vector3();m.getWorldPosition(v);fx.lzGoal={t:v,r:cam.r};}
  }
}

/* Todo lo que se vuelve a pintar tras un cambio, en orden. Cada paso va aislado: si un panel falla,
   los demás se pintan igual y el fallo queda en la consola y en atlasErrores (las pruebas lo leen). */
const RENDER=[
  ['requisitos',A=>renderReqs(score(state.style,A))],['sacrificio',renderBurden],['ranking',renderRank],['opciones',renderOpts],
  ['tecnología',renderTech],['archivos',renderFiles],['necesidad',renderNeed],['método',()=>renderMet()],['ia',()=>renderIA()],
  ['escenarios',renderScn],['ataques',renderAtk],['heredado',renderLeg],['números',renderNum],['datos',renderDat],
  ['petición',renderRuta],['obra',()=>renderObra()],['decisión',renderADR],['misiones',renderMis],
  ['fases',()=>renderRTab()],['catálogo',()=>renderCat()],['ficha',()=>renderFicha()],['leyenda',()=>renderLegend()],
  ['maqueta 3D',rebuild],['animación',()=>rqAnim()]
];
const atlasErrores=window.atlasErrores=[];
function update(){
  const A=active();
  RENDER.forEach(([n,f])=>{try{f(A);}catch(e){atlasErrores.push(n+': '+e.message);console.error('[atlas] falla «'+n+'»',e);}});
}

function setStyle(id){
  if(id==='agentic'&&state.need.ai==='no')state.need.ai='agent';
  if(state.mix===id)state.mix='';
  state.style=id;state.sel={t:'style'};
  // el backend sigue al estilo hasta que el usuario elige uno a mano (state.tech.man)
  if(!state.tech.man){const b=tpick('be',id);if(b!==state.tech.be){state.tech.be=b;toast('Backend sugerido para este estilo: '+TECH.be.o[b].n+' · cámbialo en Diseñar → Tecnología');}}
  update();
}
function toggle(id){const P=preset(),want=!active().has(id);if(P.has(id)===want)delete state.ov[id];else state.ov[id]=want;update();}
// vuelve a poner en los selectores de Requisitos lo que diga state.req
const syncReqInputs=()=>{for(const k in REQ)$('rq-'+k).value=state.req[k];};
// lecciones que cambian el diseño desde sus botones: aplican el cambio y vuelven al primer paso
const lesFix=ov=>{Object.assign(state.ov,ov);state.rqs=0;update();};

/* ───────── Clics ─────────
   Un único escuchador. Busca la acción en este orden y ejecuta solo la primera que encaja:
   1. la tarjeta de una lección, 2. el id exacto (ACC_ID), 3. el prefijo del id (rt-, rg-),
   4. ACC: atributos data-* y contenedores, en el orden en que aparecen.
   Para añadir un botón: dale un id o un data-* y añade su línea aquí; no hace falta otro escuchador. */
const catTab=t=>{state.tab=t.id.slice(4);renderCat();dirty=true;};
const ACC_ID={
  'tab-est':catTab,'tab-pat':catTab,'tab-lec':catTab,
  'adr-copy':()=>{
    const tx=$('adr-txt').textContent,done=m=>{$('adr-msg').textContent=m;};
    const sel=()=>{const rg=document.createRange();rg.selectNodeContents($('adr-txt'));const s=getSelection();s.removeAllRanges();s.addRange(rg);done('Texto seleccionado: pulsa Ctrl+C.');};
    try{navigator.clipboard.writeText(tx).then(()=>done('Copiado.'),sel);}catch(err){sel();}},
  't-hud':()=>{state.rtab='mis';renderRTab();$('rnav').scrollIntoView({block:'nearest'});},
  'drill':()=>drill(),
  't-flow':t=>{state.flow=!state.flow;t.setAttribute('aria-pressed',state.flow);fxFlow();},
  't-tema':()=>temaSet(isDark()?'light':'dark'), // la maqueta se reconstruye sola (observa data-theme)
  't-snd':t=>sndToggle(t), // sonido de la obra y las lecciones (02-interfaz)
  't-labo':()=>{state.rtab='obra';update();$('view').scrollIntoView({block:'start'});}, // el laboratorio es ahora la obra (07-obra)
  'st-reset':()=>{Object.assign(state,JSON.parse(DEF),{mis:'',rtab:'nec',tab:'est'});syncReqInputs();update();toast('Diseño nuevo: has vuelto al punto de partida.');},
  'px-reset':()=>{state.px={};update();},
  'mis-reset':()=>{Object.assign(prog,{done:{},lv:{},streak:0,best:0,tut:0,tutXp:false});state.mis='';saveProg();update();},
  'reset-ov':()=>{state.ov={};update();},
  't-lab':t=>{state.labels=!state.labels;t.setAttribute('aria-pressed',state.labels);dirty=true;},
  't-spin':t=>{state.spin=!state.spin;t.setAttribute('aria-pressed',state.spin);},
  't-fit':()=>{cam.th=.55;cam.ph=1.02;if(renderer)fit();}
};
const ACC_PREFIJO={
  'rt-':t=>{state.rtab=t.id.slice(3);renderRTab();},           // subpestaña
  'rg-':t=>{state.rtab=RG[t.id.slice(3)][0];renderRTab();}      // fase: abre su primera subpestaña
};

// [cómo se reconoce, qué hace]. Una cadena es el nombre de un data-* que debe tener valor.
const ACC=[
  // lección «cae la BD»: fija réplica y conmutación en el diseño
  ['dbc',t=>{const k=t.dataset.dbc;lesFix(k==='none'?{failover:false,activo:false,dbrep:false}:{failover:true,dbrep:k==='sync'});}],
  // lección «picos»: fija cola o límite de peticiones
  ['qc',t=>{const k=t.dataset.qc;lesFix({queue:k==='queue',backp:k==='rl'});}],
  // lección «presupuesto de error»: cambia el objetivo de disponibilidad (el mismo de Requisitos)
  ['reqd',t=>{state.req.d=+t.dataset.reqd;$('rq-d').value=state.req.d;update();}],
  ['free',()=>{state.rtab='nec';state.tab='est';update();}],
  ['wreset',t=>{delete state.wo[t.dataset.wreset];update();}],
  ['fix',t=>{const P=preset();t.dataset.fix.split(',').forEach(id=>{if(P.has(id))delete state.ov[id];else state.ov[id]=true;});update();}],
  ['need',t=>{const [k,v]=t.dataset.need.split(':');state.need[k]=v;state.kase='';update();}],
  ['case',t=>{const c=CASES[t.dataset.case];state.kase=t.dataset.case;Object.assign(state.req,c[1]);Object.assign(state.need,c[2]);state.ov={};syncReqInputs();update();}],
  ['anim',t=>runAttack(t.dataset.anim)],
  // la obra: elegir una opción, ir a un paso, empezar otra
  [t=>t.closest('[data-ob]'),t=>{const [s,o]=t.closest('[data-ob]').dataset.ob.split(':');obPick(s,o);}],
  [t=>t.dataset.obi!=null&&t.tagName==='BUTTON',t=>obGo(+t.dataset.obi)],
  ['obreset',()=>obReset()],
  // lección «Docker o Kubernetes»: cambia de plataforma y vuelve al primer paso
  ['dk',t=>{state.dep=t.dataset.dk;(state.depTried=state.depTried||{})[state.dep]=1;state.rqs=0;update();}],
  ['cons',t=>{state.cons=t.dataset.cons;(state.redTried=state.redTried||{})[state.cons]=1;update();}],
  ['mis',t=>startMission(t.dataset.mis)],
  ['apply',()=>{const b=rankAll(active())[0].id;state.tech={be:tpick('be',b),fe:tpick('fe',b),db:tpick('db',b),cl:tpick('cl',b),mb:tpick('mb',b)};setStyle(b);}],
  ['tech',t=>{const [k,v]=t.dataset.tech.split(':');state.tech[k]=v;if(k==='be')state.tech.man=1;update();}],
  [t=>t.dataset.rqs!=null&&t.tagName==='BUTTON',t=>rqGo(+t.dataset.rqs)],
  ['rq',t=>{const [k,v]=t.dataset.rq.split(':');state.rq[k]=+v;if(+v)(state.rqTried=state.rqTried||{})[k]=1;renderRuta(active());rebuild();rqAnim();}],
  ['goto',t=>{const nxt=!!t.closest('#rnext');state.rtab=t.dataset.goto;renderRTab();if(nxt)$('rpanel').scrollTop=0;$('rnav').scrollIntoView({block:'nearest'});}],
  // plegar o desplegar la ficha
  [t=>t.closest('.fmin')||(fichaMin.on&&t.closest('#ficha h2')),()=>{fichaMin.on=!fichaMin.on;try{localStorage.setItem('atlas-ficha-min',fichaMin.on?'1':'0');}catch(err){}renderFicha();}],
  ['back',()=>select({t:'style'})],
  ['show',t=>select({t:'pat',id:t.dataset.show})],
  [t=>t.dataset.tog&&t.tagName==='BUTTON',t=>toggle(t.dataset.tog)],
  [t=>t.closest('[data-sty]'),t=>setStyle(t.closest('[data-sty]').dataset.sty)],
  [t=>t.tagName==='BUTTON'&&t.closest('[data-pat]'),t=>select({t:'pat',id:t.closest('[data-pat]').dataset.pat})]
];

// controles de las lecciones que suenan al pulsarlos (los pasos suenan en rqGo)
const LES_SND=new Set(['fix','dbc','qc','reqd','dk','cons','rq']);
document.addEventListener('click',e=>{
  const t=e.target;
  const le=t.closest('[data-les]');if(le){lesOpen(le.dataset.les);return;}
  if(t.id&&ACC_ID[t.id]){ACC_ID[t.id](t,e);return;}
  for(const p in ACC_PREFIJO)if(t.id&&t.id.indexOf(p)===0){ACC_PREFIJO[p](t,e);return;}
  for(const [m,f] of ACC)if(typeof m==='string'?t.dataset[m]:m(t)){if(state.rtab==='ruta'&&LES_SND.has(m))snd('pick');f(t,e);return;}
});

// selectores y casillas
document.addEventListener('change',e=>{const t=e.target;
  const keepFocus=()=>{const f=$(t.id);if(f)f.focus();}; // update() repinta el panel: devuelve el foco al mismo control
  if(t.dataset.mix){state.mix=t.value;update();return;}
  if(t.dataset.w){const [k,i]=t.dataset.w.split(':');(state.wo[k]=state.wo[k]||{})[i]=+t.value;update();keepFocus();return;}
  if(t.dataset.av){state.av[t.dataset.av]=+t.value;update();keepFocus();return;}
  if(t.dataset.px){const v=parseFloat(t.value);if(v>=0)state.px[t.dataset.px]=v;update();return;}
  if(t.dataset.imp){state.imp[t.dataset.imp]=t.value;update();keepFocus();return;}
  if(t.type!=='checkbox')return;
  const id=t.dataset.tog||(t.closest('[data-pat]')||{dataset:{}}).dataset.pat;if(id)toggle(id);});

/* ───────── Diseño guardado ─────────
   Lo que viene de localStorage no es de fiar: puede ser de una versión anterior o estar dañado.
   Se valida campo a campo contra los catálogos; lo que no encaja se queda con su valor por defecto.
   Antes había campos sin comprobar (cons, imp, les…) y un valor raro rompía un panel en cada recarga. */
const isObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const num=(x,lo,hi)=>typeof x==='number'&&isFinite(x)&&x>=lo&&x<=hi;
// copia solo las claves propias que pasan el filtro (descarta __proto__ y similares)
const pickObj=(o,ok)=>{const r={};if(isObj(o))Object.keys(o).forEach(k=>{if(k!=='__proto__'&&ok(k,o[k]))r[k]=o[k];});return r;};
function loadDesign(d){
  if(!isObj(d))return;
  const S=state,scnIds=new Set(SCN.map(s=>s.id));
  if(own(STY,d.style))S.style=d.style;
  S.mix=own(STY,d.mix)&&d.mix!==S.style?d.mix:'';
  if(typeof d.rtab==='string'&&/^[a-z]+$/.test(d.rtab)&&$('pane-'+d.rtab))S.rtab=d.rtab;
  if(LESN.includes(d.les))S.les=d.les;
  if(isObj(d.req))for(const k in REQ)if(Number.isInteger(d.req[k])&&num(d.req[k],1,4))S.req[k]=d.req[k];
  if(isObj(d.tech)){for(const k in S.tech)if(TECH[k]&&own(TECH[k].o,d.tech[k]))S.tech[k]=d.tech[k];if(d.tech.man)S.tech.man=1;}
  if(isObj(d.need))NQ.forEach(q=>{if(own(q[2],d.need[q[0]]))S.need[q[0]]=d.need[q[0]];});
  S.ov=pickObj(d.ov,(k,v)=>own(PID,k)&&typeof v==='boolean');
  S.wo=pickObj(d.wo,(k,v)=>own(WT,k)&&isObj(v));for(const k in S.wo)S.wo[k]=pickObj(S.wo[k],(i,v)=>num(v,1,5));
  S.imp=pickObj(d.imp,(k,v)=>scnIds.has(k)&&['A','M','B'].includes(v));
  S.av=pickObj(d.av,(k,v)=>num(v,0,100));
  S.px=pickObj(d.px,(k,v)=>num(v,0,1e9));
  S.kase=own(CASES,d.kase)?d.kase:'';
  S.cons=own(CONS,d.cons)?d.cons:null;
  S.dep=d.dep==='k8s'?'k8s':'compose';
}

/* ───────── Arranque ───────── */
try{loadDesign(JSON.parse(localStorage.getItem('atlas-diseno')||'null'));}catch(e){}
if(state.rtab!=='ruta')state.tab='est';
$('t-spin').setAttribute('aria-pressed',state.spin);
buildReqs();init3D();update();
// pruebas automáticas: abre la página con #pruebas y mira la consola
if(location.hash==='#pruebas'){const sc=document.createElement('script');sc.src='js/09-pruebas.js';document.body.appendChild(sc);}
