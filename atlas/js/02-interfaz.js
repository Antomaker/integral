/* Atlas de Arquitectura · Estado guardado e interfaz: catálogo, requisitos, ficha, tecnología, necesidad, método e IA.
   Scripts clásicos que comparten el ámbito global; el orden de carga importa (ver atlas-arquitectura.html). */
'use strict';
/* ───────── Estado ───────── */
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
// tema: sigue al sistema salvo que el usuario lo fije con el botón Oscuro/Claro (atlas-tema). Se aplica antes de pintar nada.
const isDark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;};
function temaBtn(){const b=$('t-tema');if(!b)return;const d=isDark();b.textContent=d?'Claro':'Oscuro';b.setAttribute('aria-pressed',d);b.setAttribute('aria-label',d?'Tema claro':'Tema oscuro');b.title=d?'Pasar a tema claro':'Pasar a tema oscuro';}
function temaSet(t){document.documentElement.dataset.theme=t;try{localStorage.setItem('atlas-tema',t);}catch(e){}temaBtn();}
{const t=localStorage.getItem('atlas-tema');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t;temaBtn();matchMedia('(prefers-color-scheme: dark)').addEventListener('change',temaBtn);}
const state={les:'peticion',style:'hexagonal',tab:'lec',req:{d:2,e:2,s:2},ov:{},sel:{t:'style'},labels:true,spin:!reduced,rtab:'ruta',kase:'',wo:{},imp:{},av:{},px:{},mis:'',mix:'',cons:null,dep:'compose',seenAdr:false,drill:null,rq:{far:0,warm:0},rqs:0,rqSeen:false,need:{team:'s',time:'m',load:'crud',data:'rel',change:'high',ai:'no',legacy:'no',mobile:'no',viz:'no'},tech:{be:'laravel',fe:'ssr',db:'sql',cl:'aws',mb:'rn'}};
// lo que se guarda del diseño en este navegador (atlas-diseno); DEF es el punto de partida para «Empezar un diseño nuevo»
const SAVE=['les','style','req','ov','need','tech','wo','imp','av','px','kase','cons','mix','rtab','dep'],pickState=()=>JSON.stringify(Object.fromEntries(SAVE.map(k=>[k,state[k]]))),DEF=pickState();
const saveState=()=>{try{localStorage.setItem('atlas-diseno',pickState());}catch(e){}};
const CLI={aws:0,gcp:1,azure:2};
const svc=id=>SV[id]?SV[id][CLI[state.tech.cl]]:'Se resuelve en el código';
const pfiles=id=>{const f=PF[id]||{};return [...(f.i||[]),...(f[state.tech.be==='laravel'?'l':'n']||[])];};

function preset(){const s=new Set();for(const k in REQ)REQ[k].pre[state.req[k]-1].forEach(id=>s.add(id));return s;}
function active(){const s=preset();for(const id in state.ov){state.ov[id]?s.add(id):s.delete(id);}return s;}
function score(sid,A){
  const st=sty(sid),raw=st.b.slice();
  A.forEach(id=>{const g=PID[id].g;for(let i=0;i<3;i++)raw[i]+=g[i];});
  return ['d','e','s'].map((k,i)=>{const tg=REQ[k].tg[state.req[k]-1],ach=Math.min(raw[i],st.ce[i],10);
    return {k,raw:raw[i],ach,tg,ce:st.ce[i],ok:ach>=tg-1e-9,capped:raw[i]>=tg-1e-9&&st.ce[i]<tg};});
}
const sat=x=>10*(1-Math.exp(-Math.max(0,x)/7));

/* ───────── Interfaz: catálogo ───────── */
function renderCat(){
  const el=$('cat');
  if(state.tab==='lec'){const P=prog.lec||{};
    el.innerHTML=COURSES.map(co=>`<div class="grp"><div class="eyebrow">${co.n}</div>${co.ids.map((id,i)=>`<div class="item lec${state.rtab==='ruta'&&state.les===id?' on':''}" data-les="${id}"><button type="button"><span class="ln">${i+1}</span><span class="lt">${LES[id].sh}<small>${LES[id].min} min · ${LES[id].niv}</small></span>${P[id]?'<span class="ck" aria-label="completada">✓</span>':''}</button></div>`).join('')}
      </div>`).join('')+`
      <div class="grp"><div class="eyebrow">Modo libre</div><p class="sub">Diseña tu propio sistema con estilos y patrones, y ponlo a prueba en las fases de la derecha.</p><button class="btn ghost" data-free="1">Ir al modo libre</button></div>`;
  }else if(state.tab==='est'){
    el.innerHTML=['mono','dist'].map(f=>`<div class="grp"><div class="eyebrow">${FAM[f]}</div>${
      SORDER.filter(id=>STY[id].fam===f).map(id=>`<div class="item${id===state.style?' on':''}" data-sty="${id}"><button type="button">${STY[id].nm}</button></div>`).join('')}</div>`).join('');
  }else{
    const A=active();
    el.innerHTML=Object.keys(CAT).map(c=>`<div class="grp"><div class="eyebrow" style="color:var(--${c})">${CAT[c].n}</div>${
      PAT.filter(p=>p.cat===c).map(p=>`<div class="item${state.sel.t==='pat'&&state.sel.id===p.id?' on':''}" data-pat="${p.id}"><input type="checkbox" id="ck-${p.id}" aria-label="Activar ${p.nm}" ${A.has(p.id)?'checked':''}><button type="button">${p.nm}</button></div>`).join('')}</div>`).join('');
  }
  $('tab-lec').setAttribute('aria-selected',state.tab==='lec');
  $('tab-est').setAttribute('aria-selected',state.tab==='est');
  $('tab-pat').setAttribute('aria-selected',state.tab==='pat');
}

/* ───────── Interfaz: requisitos ───────── */
function buildReqs(){
  $('reqs').innerHTML=Object.keys(REQ).map(k=>{const r=REQ[k];return `<div class="req" style="--c:var(--${r.cat})">
    <div class="req-h"><label for="rq-${k}"><span class="dot"></span>${r.n}</label><span class="pill" id="pl-${k}"></span></div>
    <input type="range" id="rq-${k}" min="1" max="4" step="1" value="${state.req[k]}">
    <div class="ticks">${r.tk.map(t=>`<span>${t}</span>`).join('')}</div>
    <p class="req-v" id="rv-${k}"></p>
    <div class="meter-w"><div class="meter"><i class="fill" id="mf-${k}"></i><i class="cap" id="mc-${k}"></i></div><i class="tgt" id="mt-${k}"></i></div>
    <p class="req-s" id="rs-${k}"></p></div>`;}).join('');
  for(const k in REQ){ $('rq-'+k).addEventListener('input',e=>{state.req[k]=+e.target.value;update();}); }
}
function renderReqs(sc){
  sc.forEach(s=>{const r=REQ[s.k],lv=state.req[s.k]-1,pl=$('pl-'+s.k);
    pl.className='pill '+(s.ok?'ok':s.capped?'warn':'bad');
    pl.textContent=s.ok?'Cumple':s.capped?'Tope del estilo':'Faltan opciones';
    $('rv-'+s.k).innerHTML=`<b>${r.tk[lv]}</b> · ${r.v[lv]}`;
    $('mf-'+s.k).style.width=(s.ach*10)+'%';
    $('mc-'+s.k).style.width=((10-s.ce)*10)+'%';
    $('mt-'+s.k).style.left=(s.tg*10)+'%';
    $('rs-'+s.k).innerHTML=s.ok||!s.capped?`<b>Sacrificas:</b> ${r.s[lv]}`
      :`<b>Este estilo no llega:</b> su tope es ${fmt(s.ce)} y el objetivo pide ${fmt(s.tg)}. Mira los estilos que mejor encajan.`;
  });
}
function renderBurden(A){
  const st=sty(state.style),add=[0,0,0,0,0],by={};
  A.forEach(id=>{const b=PID[id].b;let t=0;b.forEach((v,i)=>{add[i]+=v;t+=Math.max(0,v);});by[id]=t;});
  const word=v=>v<3?'Bajo':v<5.5?'Medio':v<7.5?'Alto':'Muy alto';
  const rows=BUR.map((n,i)=>{const fs=sat(st.bu[i]),ft=sat(st.bu[i]+add[i]),a=Math.min(fs,ft),b=Math.max(0,ft-fs);
    return `<div class="bar-row"><span class="nm">${n}${BURN[i]?` <span class="sub">· ${BURN[i]}</span>`:''}</span><span class="vl">${word(ft)}</span>
      <div class="bar" role="img" aria-label="${n}: ${word(ft)}"><span class="b1" style="width:${a*10}%"></span><span class="b2" style="width:${b*10}%"></span></div></div>`;}).join('');
  const top=Object.keys(by).sort((a,b)=>by[b]-by[a]).slice(0,3).filter(id=>by[id]>0);
  $('burden').innerHTML=rows+(top.length?`<p class="note">Lo que más te cuesta ahora: ${top.map(id=>`<button class="linkb" data-show="${id}">${PID[id].nm}</button>`).join(', ')}.</p>`:'');
}
function renderRank(A){
  const rows=rankAll(A).slice(0,6);
  $('rank').innerHTML=rows.map(r=>`<button type="button" data-sty="${r.id}" class="${r.id===state.style?'on':''}">
    <span class="pill ${r.ok===3?'ok':r.ok===2?'warn':'bad'}">${r.ok}/3</span><span>${STY[r.id].nm}</span><span class="n">sacrificio ${r.bu}</span></button>`).join('');
}
function renderOpts(A){
  const P=preset();
  $('opt-t').textContent=`Opciones activas (${A.size})`;
  const off=[...P].filter(id=>!A.has(id));
  let h=Object.keys(CAT).map(c=>{const l=PAT.filter(p=>p.cat===c&&A.has(p.id));if(!l.length)return '';
    return `<div class="eyebrow" style="color:var(--${c});padding:10px 0 4px">${CAT[c].n}</div>`+l.map(p=>`<div class="opt"><input type="checkbox" checked id="op-${p.id}" data-tog="${p.id}" aria-label="Quitar ${p.nm}">
      <div class="nm"><button class="linkb" style="color:inherit;text-decoration:none;font-size:inherit;font-weight:500" data-show="${p.id}">${p.nm}</button><span class="tag">${P.has(p.id)?'por requisito':'añadida por ti'}</span></div>
      <div class="sx"><b>Sacrificas:</b> ${p.sa}</div></div>`).join('');}).join('');
  if(!A.size)h='<p class="note">Ninguna. Sube un requisito o activa patrones desde el catálogo.</p>';
  if(off.length)h+=`<p class="note" style="padding-top:10px">Quitadas por ti: ${off.map(id=>PID[id].nm).join(', ')}.</p>`;
  if(Object.keys(state.ov).length)h+='<p style="padding-top:8px"><button class="linkb" id="reset-ov">Restablecer las opciones de los requisitos</button></p>';
  $('opts').innerHTML=h;
}

/* ───────── Interfaz: ficha ───────── */
function renderFicha(){renderFicha0();fichaMin();}
// la ficha se puede plegar hasta su título; se recuerda en este navegador
function fichaMin(){const el=$('ficha'),m=fichaMin.on;el.classList.toggle('min',m);
  el.insertAdjacentHTML('afterbegin',`<button type="button" class="fmin" aria-expanded="${!m}" aria-label="${m?'Desplegar la ficha':'Minimizar la ficha'}" title="${m?'Desplegar':'Minimizar'}">${m?'+':'–'}</button>`);}
try{fichaMin.on=localStorage.getItem('atlas-ficha-min')==='1';}catch(e){fichaMin.on=false;}
function renderFicha0(){
  const el=$('ficha'),s=state.sel,A=active();
  if(s.t==='pat'){const p=PID[s.id],on=A.has(p.id);
    el.innerHTML=`<div class="eyebrow" style="color:var(--${p.cat})">Patrón · ${CAT[p.cat].n}</div><h2>${p.nm}</h2><p>${p.de}</p>
      <dl><div><dt class="g">Ganas</dt><dd>${p.ga}</dd></div><div><dt class="s">Sacrificas</dt><dd>${p.sa}</dd></div>
      <div><dt>En ${TECH.cl.o[state.tech.cl].n}</dt><dd>${svc(p.id)}</dd></div>
      ${pfiles(p.id).length?`<div><dt>Archivos · ${TECH.be.o[state.tech.be].n}</dt><dd class="mono">${pfiles(p.id).map(f=>f.split('  # ')[0].replace(/</g,'&lt;')).join('<br>')}</dd></div>`:''}</dl>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn${on?' ghost':''}" data-tog="${p.id}">${on?'Quitar del sistema':'Añadir al sistema'}</button><button class="btn ghost" data-back="1">Ver el estilo</button></div>`;
  }else if(s.t==='node'){const n=s.node,r=ROLE[n.r];
    el.innerHTML=`<div class="eyebrow">Pieza · ${r.n}</div><h2>${n.label||r.n}</h2><p>${n.desc||r.d}</p>
      ${nodeTech(n).length?`<dl><div><dt>Con tu selección de tecnología</dt><dd>${nodeTech(n).map(i=>tiHtml([i])+i[1]).join('<br>')}</dd></div></dl>`:''}
      <button class="btn ghost" data-back="1">Ver el estilo</button>`;
  }else{const st=STY[state.style],E=sty(state.style),mx=state.mix&&STY[state.mix];
    el.innerHTML=`<div class="eyebrow">Estilo · ${FAM[st.fam]}${mx?' · mixto':''}</div><h2>${st.nm}${mx?' + '+mx.nm:''}</h2><p>${st.re}</p>
      <dl><div><dt>Úsalo cuando</dt><dd>${st.us}</dd></div><div><dt class="g">Ganas</dt><dd>${st.ga}</dd></div><div><dt class="s">Sacrificas</dt><dd>${st.sa}</dd></div></dl>
      ${st.how?`<dl><div><dt>Cómo se construye, en orden</dt><dd><ol class="tl">${st.how.map(h=>`<li>${h}</li>`).join('')}</ol></dd></div></dl>`:''}
      <div class="mixbox"><label class="th" for="mix-sel">Arquitectura mixta · combinar con</label>
        <select class="isel" id="mix-sel" data-mix="1"><option value="">Sin combinar</option>${SORDER.filter(id=>id!==state.style).map(id=>`<option value="${id}"${id===state.mix?' selected':''}>${STY[id].nm}</option>`).join('')}</select>
        ${mx?`<p>${mixNote(state.style,state.mix)}</p><p class="sub"><b style="color:var(--ok)">Ganas:</b> la mejor base y los topes de los dos estilos.</p><p class="sub"><b style="color:var(--sac)">Sacrificas:</b> en cada eje cargas con el peor de los dos, y además sube la complejidad y bajan las entregas por mantener dos formas de trabajar. ${mx.sa}</p>`:'<p class="sub">Los sistemas reales suelen mezclar: un estilo decide el despliegue y otro el orden interno. Elige el segundo y mira qué cambia en requisitos y sacrificios.</p>'}</div>
      <div class="nums"><span>Disponibilidad <b>${fmt(E.b[0])}</b> · tope ${fmt(E.ce[0])}</span><span>Escalabilidad <b>${fmt(E.b[1])}</b> · tope ${fmt(E.ce[1])}</span><span>Seguridad <b>${fmt(E.b[2])}</b> · tope ${fmt(E.ce[2])}</span></div>
      <button class="btn ghost" data-goto="arc">Ver archivos de este estilo</button>`;
  }
  el.scrollTop=0;
}
function renderLegend(){
  const used=[...new Set(STY[state.style].n.map(n=>n.r))];
  $('legend').innerHTML=used.map(r=>`<span><i class="dot" style="--c:${hx(ROLE[r].c)}"></i>${ROLE[r].n}</span>`).join('');
}

/* ───────── Interfaz: tecnología y archivos ───────── */
function techHint(k,A){
  const st=STY[state.style],t=state.tech;
  if(k==='be'){const dist=st.fam==='dist'||state.req.e>=3;
    return dist?`Con ${st.nm} y esta escala, Node.js encaja mejor: servicios pequeños, eventos y muchas conexiones.`
               :`Con ${st.nm} y esta escala, Laravel te da más hecho de serie y llegas antes.`;}
  if(k==='db'){if(A.has('shard')||state.req.e===4)return 'Tienes sharding o escala máxima: MongoDB lo trae integrado; en SQL lo tendrías que construir.';
    if(['eda','cqrs'].includes(state.style))return 'Eventos y proyecciones se guardan cómodos como documentos; mantén en SQL lo que mueva dinero.';
    return 'A esta escala una base relacional basta y te ahorra cuidar la integridad en el código. Elige MongoDB si tus datos cambian mucho de forma.';}
  return 'Las tres nubes cubren estos requisitos. Decide por lo que tu equipo ya conoce, los contratos de la empresa y los servicios concretos de la lista de abajo.';
}
function comboNote(){const t=state.tech,a=[];
  if(t.be==='laravel'&&t.db==='sql')a.push('Laravel con SQL es la combinación por defecto: todo el ecosistema funciona sin ajustes.');
  if(t.be==='laravel'&&t.db==='mongo')a.push('Laravel con MongoDB funciona con el paquete oficial mongodb/laravel-mongodb, pero parte del ecosistema está pensado para SQL.');
  if(t.be==='node'&&t.db==='mongo')a.push('Node con MongoDB usa JSON de punta a punta; la integridad de los datos queda en tu código.');
  if(t.be==='node'&&t.db==='sql')a.push('Node con SQL es sólido; el ORM o constructor de consultas lo eliges tú.');
  if(t.db==='mongo')a.push('MongoDB Atlas se ofrece gestionado en las tres nubes.');
  return a.join(' ');}
function renderTech(A){
  const grp=k=>{const G=TECH[k],ids=Object.keys(G.o),cur=state.tech[k],o=G.o[cur];
    const rec=tpick(k),cs=caseList(cur),W=weights(k),tot=Object.fromEntries(ids.map(id=>[id,Math.round(matrix(k,id)*100)]));
    return `<div class="tgrp"><h2 class="sec-t" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${G.n}<span class="pill ${rec===cur?'ok':'warn'}">${rec===cur?'Encaja con tu caso':'A tu caso le va mejor '+G.o[rec].n}</span></h2>
      <div class="choice">${ids.map(id=>`<button type="button" data-tech="${k}:${id}" aria-pressed="${id===cur}">${G.o[id].n}</button>`).join('')}</div>
      <div class="th g">Ventajas de ${o.n}</div><ul class="tl">${o.v.map(x=>`<li>${x}</li>`).join('')}</ul>
      <div class="th s">Sacrificas</div><ul class="tl">${o.s.map(x=>`<li>${x}</li>`).join('')}</ul>
      <div class="th">Elígelo cuando</div><p>${o.w}</p>
      <div class="cmp" style="grid-template-columns:minmax(0,1.5fr) auto repeat(${ids.length},minmax(0,1fr))">
        <span></span><span class="h">Peso</span>${ids.map(id=>`<span class="h${id===cur?' on':''}">${G.o[id].sh||G.o[id].n}</span>`).join('')}
        ${G.cr.map((c,ci)=>`<span>${c[0]}</span><select class="wsel${(state.wo[k]||{})[ci]?' man':''}" id="w-${k}-${ci}" data-w="${k}:${ci}" aria-label="Peso de ${c[0]}">${[1,2,3,4,5].map(n=>`<option${n===W[ci]?' selected':''}>${n}</option>`).join('')}</select>`+ids.map(id=>`<span class="m${id===cur?' on':''}" role="img" aria-label="${G.o[id].n}: ${c[1][id]} de 5"><i style="width:${c[1][id]*20}%"></i></span>`).join('')).join('')}
        <span><b>Total ponderado</b></span><span></span>${ids.map(id=>`<span class="h${id===rec?' on':''}" style="font-size:12px">${tot[id]} %</span>`).join('')}
      </div>
      ${Object.keys(state.wo[k]||{}).length?`<p class="note">Has cambiado pesos a mano. <button class="linkb" data-wreset="${k}">Volver a los pesos de tu caso</button></p>`:''}
      <div class="th">${o.n} en tu caso</div>
      ${cs.length?`<ul class="cl">${cs.map(x=>`<li class="${x[0]==='-'?'m':''}">${x.slice(1)}</li>`).join('')}</ul>`:'<p class="sub">Tus respuestas no inclinan la balanza ni a favor ni en contra.</p>'}</div>`;};
  const act=PAT.filter(p=>A.has(p.id)&&SV[p.id]);
  const lv=state.req.d-1,red=RED.map(r=>[r[0],r[1]()]).filter(r=>r[1]);
  $('pane-tec').innerHTML=`<div><h2 class="sec-t">Matriz de decisión ponderada</h2><p class="sub">Cada parte del proyecto se elige por separado. Cada criterio puntúa de 1 a 5 y se multiplica por su peso. Los pesos salen de la pestaña Necesidad y puedes cambiarlos: ponlos como los defenderías ante el negocio. Las puntuaciones son orientativas.</p></div>`+grp('be')+
    `<p class="hintbox">No hace falta un solo lenguaje. Lo habitual es un backend principal y, solo donde el rendimiento lo exige, un componente en C++ o Rust llamado desde él.</p>`+grp('fe')+grp('db')+grp('cl')+
    (state.need.mobile==='no'?`<div class="tgrp"><h2 class="sec-t">App móvil</h2><p class="sub">Indica en <button class="linkb" data-goto="nec">Necesidad</button> qué tipo de app móvil habrá para comparar Kotlin nativo, React Native y un núcleo en Rust.</p></div>`:grp('mb'))+
    `<div class="tgrp"><h2 class="sec-t">Redundancia por parte</h2><p class="sub">Lo que se duplica en cada parte para llegar al ${REQ.d.tk[lv]} de disponibilidad. Súbelo en Requisitos para ver cómo crece.</p>
      <div class="svc">${red.map(r=>`<span>${r[0]}</span><span>${r[1][lv]}</span>`).join('')}</div>
      <p class="req-s"><b>Sacrificas:</b> ${REQ.d.s[lv]}</p></div>`+
    (comboNote()?`<p class="hintbox">${comboNote()}</p>`:'')+
    `<div><h2 class="sec-t">Tus opciones en ${TECH.cl.o[state.tech.cl].n}</h2><p class="sub">El servicio que cubre cada opción activa. Las que faltan se resuelven en el código.</p></div>`+
    (act.length?`<div class="svc">${act.map(p=>`<span>${p.nm}</span><span>${svc(p.id)}</span>`).join('')}</div>`:'<p class="note">No hay opciones activas con servicio de nube.</p>');
}
function conv(nm){const be=state.tech.be;if(be!=='java'&&be!=='cpp')return nm;const J=be==='java';
  if(nm==='package.json')return J?'pom.xml':'CMakeLists.txt';
  if(nm==='.dependency-cruiser.js')return J?'src/test/java/app/ArchitectureTest.java':'tools/check_includes.py';
  nm=nm.replace(/^src\//,J?'src/main/java/app/':'src/').replace(/^test\//,J?'src/test/java/app/':'tests/');
  return nm.replace(/([^\/]+)\.ts$/,(q,b)=>{const w=b.split(/[-.]/);return J?w.map(x=>x[0].toUpperCase()+x.slice(1)).join('')+'.java':w.join('_')+'.cpp';});}
function fline(s,c,tag,raw){const m=s.match(/^(\s*)(.*?)(?:\s+# (.*))?$/),d=m[1].length/2,n0=m[2].replace('{R}',state.tech.db==='mongo'?'Mongo':'Eloquent').replace('{r}',state.tech.db==='mongo'?'mongo':'postgres'),nm=raw?n0:conv(n0);
  return `<div style="padding-left:${d*14}px"${c?` class="pt" style="--c:var(--${c})"`:''}><span class="${nm.endsWith('/')?'dir':''}"${c?` style="color:var(--${c})"`:''}>${nm.replace(/</g,'&lt;')}</span>${m[3]||tag?` <span class="cm"># ${[tag,m[3]].filter(Boolean).join(' · ')}</span>`:''}</div>`;}
const MBF={kotlin:`android/app/
  build.gradle.kts
  src/main/java/app/
    ui/orders/OrderScreen.kt  # Jetpack Compose
    ui/orders/OrderViewModel.kt
    data/OrderRepository.kt
    data/remote/ApiClient.kt
    data/local/OrderDao.kt  # copia local sin conexión
ios/  # otra app en Swift, o lógica común con Kotlin Multiplatform`,
 rn:`mobile/
  package.json
  src/
    screens/OrderScreen.tsx
    components/OrderCard.tsx
    api/client.ts  # tipos compartidos con el backend
    store/orders.ts
  android/  # proyecto nativo generado
  ios/
  modules/  # módulos nativos propios, si hacen falta`,
 rust:`core/
  Cargo.toml
  src/lib.rs  # lógica compartida por todas las plataformas
  src/sync.rs  # motor sin conexión
  src/crypto.rs
bindings/  # puente generado hacia Kotlin y Swift
android/app/src/main/java/app/ui/OrderScreen.kt  # interfaz nativa sobre el núcleo
ios/App/OrderView.swift
src-tauri/  # alternativa: empaquetar una interfaz web con Tauri`};
function renderFiles(A){
  const t=TR[state.style],lar=state.tech.be==='laravel',be=TECH.be.o[state.tech.be].n,src=t.x||(lar?t.l:t.n),note=lar?t.nl:t.nn;
  const extra=PAT.filter(p=>A.has(p.id)&&pfiles(p.id).length);
  $('pane-arc').innerHTML=`<div><h2 class="sec-t">Estructura base</h2><p class="sub">${STY[state.style].nm} con ${be} y ${TECH.db.o[state.tech.db].n}. Ejemplo sobre un dominio de pedidos; cambia la tecnología en la pestaña anterior.${['java','cpp'].includes(state.tech.be)?' Es la misma estructura que en Node, con los nombres adaptados a las convenciones de '+TECH.be.o[state.tech.be].sh+'.':''}</p></div>`+
    (note?`<p class="hintbox">${note}</p>`:'')+
    `<div class="tree">${src.split('\n').map(l=>fline(l)).join('')}</div>`+
    `<div><h2 class="sec-t">Archivos que añaden tus opciones</h2><p class="sub">Uno o dos archivos típicos por cada opción activa. Los de infra/ son plantillas de Terraform.</p></div>`+
    (extra.length?Object.keys(CAT).map(c=>{const l=extra.filter(p=>p.cat===c);if(!l.length)return '';
      return `<div class="tree"><div class="cm" style="color:var(--${c})"># ${CAT[c].n}</div>${l.map(p=>pfiles(p.id).map((f,i)=>fline(f,null,i===0?p.sh:'')).join('')).join('')}</div>`;}).join('')
      :'<p class="note">Ninguna opción activa todavía.</p>')+
    (state.need.mobile!=='no'?`<div><h2 class="sec-t">Archivos de la app móvil · ${TECH.mb.o[state.tech.mb].n}</h2></div><div class="tree">${MBF[state.tech.mb].split('\n').map(l=>fline(l,null,'',true)).join('')}</div>`:'')+
    (state.need.ai!=='no'?`<div><h2 class="sec-t">Archivos de la integración de IA</h2></div><div class="tree">${(lar?AIF.l:AIF.n).split('\n').map(l=>fline(l)).join('')}</div>`:'');
}
/* ───────── Necesidad, método e IA ───────── */
const NQ=[['team','Tamaño del equipo',{s:'1 a 5',m:'6 a 20',l:'Más de 20'}],['time','Plazo',{w:'Semanas',m:'Meses',y:'Producto de años'}],
 ['load','Tipo de carga',{crud:'Gestión y formularios',rt:'Tiempo real',data:'Datos y lotes',peak:'Picos de tráfico',cpu:'Cálculo intensivo'}],
 ['mobile','App móvil',{no:'Sin app',simple:'Pantallas y formularios',device:'Mucho hardware',perf:'Gráficos o cálculo'}],
 ['viz','3D en la interfaz',{no:'No hace falta',some:'Una vista 3D de apoyo',core:'El 3D es el producto'}],
 ['data','Forma de los datos',{rel:'Tablas relacionadas',doc:'Documentos variables'}],['change','Requisitos del negocio',{low:'Estables',high:'Cambian a menudo'}],
 ['ai','Uso de IA',{no:'Sin IA',chat:'Asistente',extract:'Extracción',agent:'Agente'}],
 ['legacy','Sistema heredado',{no:'No hay',wrap:'Convivir con él',migrate:'Migrarlo por partes',rewrite:'Reescribirlo'}]];
const CASES={
 gestion:['Gestión interna',{d:2,e:1,s:2},{team:'s',time:'m',load:'crud',data:'rel',change:'low',ai:'no'}],
 mvp:['MVP de startup',{d:1,e:1,s:1},{team:'s',time:'w',load:'crud',data:'rel',change:'high',ai:'no'}],
 tienda:['Tienda en línea',{d:3,e:3,s:3},{team:'m',time:'m',load:'peak',data:'rel',change:'high',ai:'no'}],
 chat:['Chat y tiempo real',{d:3,e:3,s:2},{team:'m',time:'m',load:'rt',data:'doc',change:'high',ai:'no'}],
 fintech:['Pagos y sector regulado',{d:4,e:3,s:4},{team:'l',time:'y',load:'crud',data:'rel',change:'low',ai:'no'}],
 datos:['Datos y analítica',{d:2,e:3,s:2},{team:'m',time:'m',load:'data',data:'doc',change:'low',ai:'extract'}],
 iot:['IoT y eventos',{d:3,e:4,s:3},{team:'m',time:'y',load:'rt',data:'doc',change:'low',ai:'no'}],
 asistente:['Asistente con IA',{d:2,e:2,s:3},{team:'s',time:'m',load:'rt',data:'doc',change:'high',ai:'chat'}]
};
function facts(sid){const N=state.need,r=state.req;sid=sid||state.style;
  return ['team:'+N.team,'time:'+N.time,'load:'+N.load,'data:'+N.data,'change:'+N.change,'ai:'+N.ai,'mob:'+N.mobile,'viz:'+N.viz,N.ai!=='no'?'ai:any':'',r.s>=3?'sec:hi':'',r.s===4?'sec:reg':'',r.e>=3?'esc:hi':'',r.d>=3?'disp:hi':'','fam:'+STY[sid].fam,'sty:'+sid].filter(Boolean);}
// ventajas (+) y pegas (-) de cada tecnología según el caso
const TC={
 laravel:{'load:crud':'+Formularios, validación, permisos y panel de administración salen casi hechos.','load:rt':'-El tiempo real no es su terreno: necesitas Reverb u Octane y más cuidado.','load:peak':'-Ante un pico brusco, cada petición ocupa un proceso entero.','load:data':'-Para cálculo y ciencia de datos lo habitual es Python; Laravel sirve para orquestar los lotes con sus colas.',
  'time:w':'+Con plazo de semanas, sus convenciones te ahorran decisiones.','team:s':'+Un equipo pequeño cubre todo el producto con un solo framework.','team:l':'-Con muchos equipos, un único proyecto Laravel acaba en cola de despliegues.','change:high':'+Migraciones y pruebas integradas abaratan cada cambio.',
  'load:cpu':'-PHP no está hecho para cálculo intensivo.','ai:chat':'-Transmitir la respuesta del modelo palabra a palabra retiene un proceso PHP por usuario.','ai:agent':'-Un agente hace llamadas largas: tendrás que moverlas a colas.','esc:hi':'-A gran escala pide más máquinas que Node para la misma carga de red.','fam:mono':'+Rinde más en un solo desplegable bien ordenado.','fam:dist':'-Arranca despacio para servicios muy pequeños o funciones.'},
 node:{'load:rt':'+WebSockets y streaming son su terreno: una instancia sostiene miles de conexiones.','load:peak':'+Arranca en milisegundos, así que escalar ante un pico tarda segundos.','load:crud':'-Para un sistema de gestión tendrás que montar validación, ORM y permisos tú mismo.','load:data':'-Las transformaciones pesadas bloquean el bucle de eventos; para ciencia de datos lo habitual es Python.',
  'load:cpu':'-Un cálculo largo bloquea el bucle de eventos y frena todas las peticiones.','time:w':'-Con plazo de semanas, elegir y unir las piezas consume tiempo.','team:s':'+El mismo lenguaje y el mismo equipo para frontend y backend.','team:l':'+Servicios pequeños por equipo con contratos tipados en TypeScript.',
  'ai:chat':'+El streaming de respuestas del modelo es natural y barato.','ai:agent':'+Los SDK de modelos y de herramientas (MCP) tienen versión oficial en TypeScript.','esc:hi':'+Mucha concurrencia de red con pocas máquinas.','fam:dist':'+Ligero y rápido de arrancar: encaja en servicios pequeños y funciones.'},
 java:{'team:l':'+Tipos, módulos y herramientas mantienen el orden entre muchos equipos.','time:y':'+Un código de muchos años se mantiene sano gracias al tipado y a las herramientas.','time:w':'-Demasiada ceremonia para un plazo de semanas.','sec:hi':'+Spring Security y un ecosistema de auditoría muy maduro.','sec:reg':'+Es el estándar de hecho en banca y sector regulado.',
  'load:cpu':'+La JVM rinde bien en cálculo sostenido y usa todos los núcleos.','load:peak':'-Arranca despacio: añadir capacidad ante un pico tarda más, salvo con imágenes nativas.','load:crud':'+Spring Data resuelve la gestión clásica, con más código que Laravel.','fam:dist':'+Spring Cloud cubre descubrimiento, configuración y resiliencia entre servicios.','team:s':'-Para un equipo pequeño pesa la configuración y el código de más.'},
 cpp:{'load:cpu':'+Es su terreno: máximo rendimiento por núcleo y control total de la memoria.','load:rt':'+Latencias de microsegundos y sin pausas.','load:crud':'-Escribir un sistema de gestión en C++ es lento y no aporta nada.','time:w':'-Inviable en un plazo de semanas.','team:s':'-Exige especialistas difíciles de encontrar.',
  'sec:hi':'-Los errores de memoria son la fuente clásica de vulnerabilidades.','change:high':'-Cambiar rápido es caro: compila despacio y perdona poco.','fam:dist':'-Pocas bibliotecas para servicios web y para la nube.','load:data':'+Útil para la etapa más pesada de la cadena, llamada desde otro lenguaje.'},
 react:{'viz:core':'+React Three Fiber permite escribir la escena como componentes junto al resto de la interfaz.','load:rt':'+Las pantallas que cambian en vivo son su terreno.','ai:chat':'+Mostrar la respuesta del modelo palabra a palabra es sencillo con componentes.','team:s':'-Un equipo pequeño pasa a mantener dos proyectos: interfaz y backend.','load:crud':'-Para formularios y listados montas mucha infraestructura que el servidor ya daba.','mob:simple':'+Comparte componentes y gente con React Native.'},
 angular:{'team:l':'+Su estructura fija evita que cada equipo invente la suya.','time:y':'+Pensado para durar: migraciones guiadas versión a versión.','time:w':'-Con plazo de semanas, su ceremonia pesa.','team:s':'-Demasiado marco para un equipo pequeño.'},
 ssr:{'viz:core':'-Una escena 3D vive en el navegador: el HTML del servidor solo puede alojarla, no ayudarte con ella.','load:crud':'+Formularios, listados y permisos salen directos desde el backend.','team:s':'+El mismo equipo hace backend e interfaz.','time:w':'+Es la vía más corta a algo usable.','load:rt':'-El tiempo real pide parches (WebSockets aparte) y se nota cada ida al servidor.','fam:dist':'-Con muchos servicios, alguien tiene que componer el HTML: acabas necesitando una pasarela o un frontend aparte.','mob:simple':'-La app móvil no puede reutilizar estas pantallas: necesitará una API.'},
 three:{'viz:core':'+El 3D es el producto: aquí es la herramienta natural, envuelta en un marco que ponga formularios y rutas.','viz:some':'+Para una vista 3D de apoyo basta cargarlo solo en esa pantalla.','viz:no':'-Has dicho que no hace falta 3D: sería coste sin retorno.','load:data':'+Grandes volúmenes de datos se entienden mejor en una vista espacial, si de verdad tienen forma espacial.','load:crud':'-Un sistema de gestión no gana nada con 3D y pierde accesibilidad.','team:s':'-Pide un perfil de gráficos que un equipo pequeño rara vez tiene.','time:w':'-Modelos, cámara y rendimiento no se afinan en semanas.','sec:reg':'-En sector regulado la accesibilidad suele ser obligatoria y el lienzo no la da solo.'},
 kotlin:{'mob:device':'+Sensores, Bluetooth y tareas en segundo plano funcionan sin intermediarios.','mob:perf':'+Rendimiento nativo y acceso directo a la GPU.','mob:simple':'-Para pantallas y formularios, mantener una app por plataforma es pagar dos veces.','team:s':'-Un equipo pequeño difícilmente sostiene Android e iOS por separado.','time:y':'+Una app de muchos años agradece seguir la plataforma sin capas intermedias.'},
 rn:{'mob:simple':'+Pantallas, formularios y contenido salen rápido y casi idénticos en las dos plataformas.','team:s':'+Un solo equipo cubre web, Android e iOS.','time:w':'+Es la vía más corta para estar en las dos tiendas.','mob:device':'-Cada sensor o función de sistema poco común pide un módulo nativo.','mob:perf':'-Gráficos y cálculo pesado no son su terreno.'},
 rust:{'mob:perf':'+El cálculo pesado corre a velocidad nativa en todas las plataformas.','sec:hi':'+El cifrado y los datos sensibles viven en un único núcleo auditable.','mob:simple':'-Para una app de formularios es complejidad sin retorno.','time:w':'-El puente entre lenguajes no se monta en semanas.','team:s':'-Pide perfiles escasos además de los de interfaz.','mob:device':'+El núcleo se combina con interfaz nativa, que sí llega a todo el hardware.'},
 sql:{'data:rel':'+Tus datos son tablas relacionadas: joins e integridad sin escribir código.','data:doc':'-Los datos de forma variable acaban en columnas JSON o en muchas tablas.','load:crud':'+Los informes y listados de gestión son consultas SQL directas.','load:data':'+SQL es el idioma natural de la analítica.',
  'sec:hi':'+Permisos por fila y columna y auditoría madura en la propia base.','esc:hi':'-Por encima de un solo nodo de escritura tocará particionar a mano.','change:high':'-Cada cambio de modelo exige una migración.','ai:any':'+Con PostgreSQL, pgvector guarda los embeddings junto a los datos, sin otra base.'},
 mongo:{'data:doc':'+Tus datos son documentos variables: se guardan tal cual, sin forzar tablas.','data:rel':'-Los datos muy relacionados acaban duplicados o unidos en tu código.','esc:hi':'+Sharding y réplicas integrados para crecer en horizontal.','change:high':'+El esquema evoluciona sin migraciones.',
  'load:rt':'+Los change streams avisan de cada cambio en tiempo real.','load:data':'-Los informes con muchas uniones son más lentos y difíciles.','load:crud':'-En gestión clásica echarás de menos joins y restricciones.','sec:hi':'-La integridad queda en tu código: hay más que revisar y auditar.','ai:any':'+Atlas incluye búsqueda vectorial y las conversaciones se guardan bien como documentos.'},
 aws:{'ai:any':'+Bedrock da acceso a modelos de varios proveedores, Claude entre ellos, con los permisos de AWS.','load:peak':'+Lambda y SQS absorben picos sin servidores que cuidar.','team:s':'-Para un equipo pequeño, la cantidad de configuración pesa.','sec:hi':'+Catálogo muy amplio de controles y certificaciones.','disp:hi':'+Muchas regiones y zonas para repartir el sistema.','fam:dist':'+Tiene un servicio gestionado para casi cada pieza distribuida.'},
 gcp:{'load:data':'+BigQuery y Pub/Sub son la referencia para datos y analítica.','ai:any':'+Vertex AI da acceso a Gemini y a modelos de terceros como Claude.','team:s':'+Cloud Run despliega un contenedor con muy poca configuración.','time:w':'+Poner algo en producción es rápido.','load:rt':'+Red global propia para conexiones de baja latencia.','team:l':'-Menos profesionales con experiencia en el mercado para un equipo grande.'},
 azure:{'sec:hi':'+Entra ID y Purview cubren identidad y control de datos corporativos.','sec:reg':'+Amplio catálogo de cumplimiento para sectores regulados.','ai:any':'+Azure AI Foundry ofrece los modelos de OpenAI dentro de tu suscripción y tu red.','load:crud':'+App Service y Azure SQL cubren una aplicación de gestión sin piezas extra.','team:s':'-El portal y el modelo de recursos tienen su curva para un equipo pequeño.','time:w':'-Arrancar suele llevar más preparación.'}
};
function caseList(id,sid){return facts(sid).map(f=>TC[id][f]).filter(Boolean);}
// matriz de decisión ponderada: el peso de cada criterio sube según el caso
const WT={
 be:[{'time:w':4,'time:m':3,'change:high':2},{'load:rt':3,'ai:chat':2,'ai:agent':2,'fam:dist':2},{'team:s':2,'load:crud':2},{'fam:dist':5,'load:peak':2},{'load:data':2,'load:cpu':4},{'team:l':3,'time:y':2},{'sec:hi':2,'sec:reg':3},{'team:s':4,'team:m':2}],
 fe:[{'load:rt':3,'ai:chat':2,'viz:some':2,'viz:core':5},{'time:w':4,'time:m':2},{'team:l':4,'time:y':2},{'load:peak':2},{'load:data':2,'viz:some':3,'viz:core':5},{'team:s':4,'fam:mono':2}],
 mb:[{'team:s':2,'time:w':2},{'mob:device':5},{'mob:perf':5},{'time:w':3,'time:m':2,'mob:simple':2},{'mob:simple':2},{'mob:perf':2,'sec:hi':2}],
 db:[{'data:rel':4,'sec:hi':2},{'data:doc':3,'change:high':2},{'esc:hi':2},{'data:rel':2,'load:crud':2,'load:data':2},{'data:doc':2}],
 cl:[{'fam:dist':2},{'fam:dist':2},{'load:data':3},{'sec:hi':2,'sec:reg':3},{'team:s':3,'time:w':2},{'team:l':3}]
};
function weights(k,sid){const F=facts(sid),o=state.wo[k]||{};return WT[k].map((w,i)=>o[i]||Object.keys(w).reduce((m,f)=>F.includes(f)?Math.max(m,w[f]):m,1));}
function matrix(k,id,sid){const W=weights(k,sid);let a=0,b=0;TECH[k].cr.forEach((c,i)=>{a+=W[i]*c[1][id];b+=W[i]*5;});return a/b;}
function tpick(k,sid){const ids=Object.keys(TECH[k].o);let best=ids[0],bs=-99;ids.forEach(id=>{const s=matrix(k,id,sid)*100+2*caseList(id,sid).reduce((a,x)=>a+(x[0]==='+'?1:-1),0);if(s>bs){bs=s;best=id;}});return best;}
// redundancia por parte del sistema según el nivel de disponibilidad (índice 0..3)
const RED=[
 ['Entrada',()=>['DNS directo a la instancia','Balanceador gestionado','Balanceador repartido en tres zonas','DNS con comprobación de salud entre regiones y un balanceador por región']],
 ['Backend',()=>['Una instancia que se reinicia sola','Dos instancias: una activa y otra en espera','Tres instancias activas en tres zonas','Tres instancias por región en dos regiones']],
 ['Base de datos',()=>state.tech.db==='mongo'?['Un nodo con copias diarias','Replica set de tres nodos','Replica set de tres nodos en tres zonas','Replica set repartido entre regiones']
   :['Una instancia con copias diarias','Primaria y réplica en espera con conmutación automática','Primaria, réplica síncrona en otra zona y réplicas de lectura','Lo anterior más una réplica asíncrona en otra región']],
 ['Caché y colas',()=>['Sin redundancia; se reconstruyen','Servicio gestionado con una réplica','Servicio gestionado multizona','Un clúster por región; las colas se replican entre regiones']],
 ['Modelos de IA',()=>state.need.ai==='no'?null:['Un proveedor, sin respaldo','Reintentos y un modelo de respaldo del mismo proveedor','Segundo proveedor o segunda región a través de la pasarela','Dos proveedores activos y una respuesta degradada sin IA']]
];
function needBonus(id){const N=state.need,st=STY[id],is=(...a)=>a.includes(id);let b=0;
  if(N.team==='s'&&st.fam==='dist')b-=4;if(N.team==='l'&&is('micro','soa','eda'))b+=4;
  if(N.time==='w'&&is('capas','cliserv','serverless','modular'))b+=3;if(N.time==='w'&&is('hexagonal','onion','cqrs','micro','space','soa'))b-=2;
  if(N.time==='y'&&is('hexagonal','onion','modular'))b+=3;if(N.change==='high'&&is('hexagonal','onion','modular'))b+=2;
  if(N.load==='rt'&&is('eda','micro'))b+=3;if(N.load==='data'&&is('pipes'))b+=5;if(N.load==='data'&&is('eda'))b+=2;
  if(N.load==='peak'&&is('serverless','space','eda'))b+=3;if(N.load==='crud'&&is('capas','modular','hexagonal'))b+=2;
  if(N.ai!=='no'&&is('hexagonal','onion','modular'))b+=1;if(N.legacy!=='no'&&is('hexagonal','onion','modular'))b+=1;if(is('p2p','space','microkernel','cliserv'))b-=2;if(is('agentic'))b+=N.ai==='agent'?6:-8;return b;}
function rankAll(A){return SORDER.map(id=>{const ok=score(id,A).filter(s=>s.ok).length,bu=STY[id].bu.reduce((a,b)=>a+b,0);
  return {id,ok,bu,t:ok*10-bu*.4+needBonus(id)};}).sort((a,b)=>b.t-a.t);}

const MT=[
 {id:'scrum',n:'Scrum',de:'Sprints de una a cuatro semanas con roles y reuniones fijas.',v:'Ritmo predecible y revisión frecuente con el negocio.',s:'Las reuniones pesan en equipos muy pequeños y encaja mal con trabajo que llega sin avisar.',
  r:[['change:high',2,'los requisitos cambian y conviene revisarlos en cada sprint'],['team:m',2,'un equipo mediano aprovecha los roles y las reuniones'],['team:s',1,'funciona en equipos pequeños si se aligera'],['fam:mono',1,'un solo desplegable se planifica bien por sprints'],['time:w',-1,'con plazo de semanas las reuniones consumen demasiado'],['disp:hi',-1,'la operación continua trae trabajo imprevisto que rompe el sprint'],['load:data',-1,'el trabajo con datos es exploratorio y cuesta estimarlo por sprint']]},
 {id:'kanban',n:'Kanban',de:'Flujo continuo con límite de trabajo en curso, sin sprints.',v:'Absorbe trabajo imprevisto, casi no tiene reuniones y deja ver los cuellos de botella.',s:'Sin compromisos por iteración cuesta planificar entregas grandes.',
  r:[['disp:hi',2,'la alta disponibilidad trae incidencias y operación continua'],['time:w',2,'con plazo corto conviene un flujo directo sin planificación pesada'],['team:s',1,'un equipo pequeño agradece menos ceremonia'],['sty:serverless',1,'las funciones pequeñas se entregan una a una'],['sty:eda',1,'productores y consumidores independientes fluyen pieza a pieza'],['team:l',-1,'con muchos equipos falta coordinación de entregas']]},
 {id:'xp',n:'XP (Programación Extrema)',de:'Prácticas de ingeniería: TDD, programación en pareja, integración continua y refactorización.',v:'Calidad interna alta y un diseño que aguanta los cambios. Se combina con Scrum o Kanban.',s:'Exige disciplina y gente con experiencia; trabajar en pareja parece caro al principio.',
  r:[['sty:hexagonal',2,'la hexagonal se apoya en pruebas del dominio y TDD encaja de forma natural'],['sty:onion',2,'la regla de dependencia se protege con pruebas y refactorización continua'],['sty:cqrs',2,'eventos y proyecciones necesitan una red de pruebas sólida'],['sty:modular',2,'las fronteras entre módulos se mantienen refactorizando'],['change:high',1,'el cambio frecuente pide código fácil de modificar'],['sec:hi',1,'la revisión continua del código ayuda a la seguridad'],['team:l',-1,'cuesta sostener las mismas prácticas en muchos equipos']]},
 {id:'scrumban',n:'Scrumban',de:'Planificación ligera de Scrum con el tablero y los límites de Kanban.',v:'Equilibra ritmo y flexibilidad cuando conviven evolución y mantenimiento.',s:'Si no se fijan reglas claras, se pierde lo mejor de ambos.',
  r:[['time:y',2,'un producto de años mezcla funciones nuevas y mantenimiento'],['team:s',1,'ligero para un equipo pequeño'],['disp:hi',1,'deja sitio a las incidencias sin perder la planificación'],['change:high',1,'permite replanificar sin esperar al siguiente sprint']]},
 {id:'safe',n:'Escalado ágil (SAFe, LeSS, Scrum de Scrums)',de:'Marcos que coordinan a varios equipos sobre un mismo producto.',v:'Alinea dependencias, fechas y arquitectura entre equipos.',s:'Muchos roles y reuniones; puede frenar la autonomía que buscan los microservicios.',
  r:[['team:l',4,'más de veinte personas necesitan coordinación entre equipos'],['sty:micro',1,'un equipo por servicio, con dependencias que alinear'],['sty:soa',2,'el gobierno central de SOA pide planificación conjunta'],['team:s',-4,'es excesivo para un equipo pequeño'],['team:m',-2,'un equipo mediano no necesita tanto marco']]},
 {id:'rup',n:'Cascada o RUP',de:'Fases planificadas con documentación y aprobaciones formales.',v:'Trazabilidad y evidencias para auditorías; alcance y coste acordados de antemano.',s:'Reacciona tarde a los cambios y el valor llega al final.',
  r:[['change:low',2,'los requisitos estables permiten planificar por fases'],['sec:reg',2,'un sector regulado exige documentación y aprobaciones formales'],['sty:soa',1,'los contratos de servicio se acuerdan por adelantado'],['change:high',-3,'los requisitos cambian demasiado para fijarlos al inicio'],['time:w',-2,'no hay tiempo para fases formales']]},
 {id:'crisp',n:'CRISP-DM',de:'Ciclo para proyectos de datos: negocio, datos, preparación, modelado, evaluación y despliegue.',v:'Pensado para la incertidumbre propia de los datos y los modelos.',s:'No cubre el desarrollo de producto; se combina con Scrum o Kanban.',
  r:[['load:data',4,'el trabajo gira en torno a datos y experimentos'],['ai:extract',2,'extraer y clasificar exige medir la calidad con datos etiquetados'],['ai:chat',1,'evaluar un asistente es un proceso experimental'],['ai:agent',1,'evaluar un agente es un proceso experimental'],['sty:pipes',1,'las etapas del ciclo se parecen a las de una cadena de filtros']]}
];
function methods(sid){const F=facts(sid);return MT.map(m=>{let t=0;const pro=[],con=[];m.r.forEach(r=>{if(F.includes(r[0])){t+=r[1];(r[1]>0?pro:con).push(r[2]);}});return {m,t,pro,con};}).sort((a,b)=>b.t-a.t);}

const AIK={no:{n:'Sin IA'},
 chat:{n:'Asistente con tus datos',de:'Un chat que responde apoyándose en tus documentos y datos (RAG).',mo:'Modelo intermedio, por ejemplo Claude Sonnet: buen equilibrio entre calidad, velocidad y coste para conversar con contexto recuperado.',
  pa:['Pasarela de modelos: un único punto por el que salen todas las llamadas.','Recuperación (RAG): busca los fragmentos relevantes antes de preguntar al modelo.','Plantillas de prompt versionadas junto al código.','Memoria de conversación con caducidad.','Evaluaciones automáticas con preguntas y respuestas de referencia.']},
 extract:{n:'Extracción y clasificación',de:'El modelo lee textos o documentos y devuelve datos estructurados o etiquetas.',mo:'Modelo pequeño y rápido, por ejemplo Claude Haiku: tareas acotadas y mucho volumen. Sube de nivel solo en los casos dudosos.',
  pa:['Pasarela de modelos.','Salida estructurada validada contra un esquema.','Cola de trabajos para procesar por lotes.','Revisión humana de los casos con poca confianza.','Evaluaciones con un conjunto etiquetado.']},
 agent:{n:'Agente con herramientas',de:'El modelo planifica y ejecuta pasos llamando a herramientas de tu sistema.',mo:'Modelo más capaz, por ejemplo Claude Opus, para planificar y usar herramientas; las subtareas simples van a un modelo pequeño.',
  pa:['Pasarela de modelos.','Herramientas expuestas por contrato (function calling o MCP).','Bucle del agente con límite de pasos, de tiempo y de gasto.','Entorno aislado para ejecutar acciones.','Confirmación humana antes de acciones irreversibles.','Evaluaciones de tareas completas.']}};
const CLAI={aws:'Amazon Bedrock',gcp:'Vertex AI',azure:'Azure AI Foundry'};
const LS=[
 ['Control de entrada','Autenticación, cuota por usuario y límite de tamaño en cada petición al modelo.','poco: algunos usuarios toparán con el límite.',()=>true],
 ['Filtro de entrada','Detecta intentos de inyección de prompt y enmascara datos personales antes de enviarlos.','algo de latencia y falsos positivos.',(a,s)=>s>=2],
 ['Instrucciones separadas de los datos','Lo que llega de documentos, webs o herramientas se trata como datos, nunca como órdenes.','prompts más rígidos y más trabajo de diseño.',()=>true],
 ['Recuperación con permisos','La búsqueda solo devuelve lo que ese usuario puede ver.','índices más complejos y búsquedas más lentas.',a=>a==='chat'],
 ['Mínimo privilegio en herramientas','Lista cerrada de herramientas, alcance acotado y confirmación humana en lo irreversible.','el agente es menos autónomo y más lento.',a=>a==='agent'],
 ['Ejecución aislada','Las acciones y el código del agente corren en un entorno sin acceso al resto.','infraestructura extra y arranques más lentos.',(a,s)=>a==='agent'&&s>=2],
 ['Validación de salida','La respuesta se valida contra un esquema y nunca se ejecuta como código, HTML o SQL.','algunas respuestas válidas se rechazan y hay que reintentar.',()=>true],
 ['Pasarela de modelos','Claves en la bóveda, registro de uso, tope de gasto y cambio de proveedor en un solo sitio.','un salto más y otra pieza que operar.',(a,s)=>s>=2],
 ['Privacidad de los datos','Contrato sin entrenamiento con tus datos, retención mínima y región de proceso fijada.','menos proveedores y modelos entre los que elegir.',(a,s)=>s>=3],
 ['Modelo dentro de tu perímetro','El modelo se consume desde tu propia nube o se autoaloja uno abierto.','más coste y operación; autoalojando, también menos calidad.',(a,s)=>s>=4],
 ['Auditoría y pruebas de ataque','Registro de prompts y respuestas con datos enmascarados, y pruebas de ataque en cada cambio.','almacenamiento, tiempo de ingeniería y entregas más lentas.',(a,s)=>s>=3]
];
const aiLayers=()=>state.need.ai==='no'?[]:LS.filter(l=>l[3](state.need.ai,state.req.s));
const AIF={l:`app/
  Application/Ports/Out/LanguageModel.php  # puerto: el negocio no ve al proveedor
  Infrastructure/Llm/
    GatewayLanguageModel.php  # adaptador hacia la pasarela
    Guardrails/InputFilter.php
    Guardrails/OutputValidator.php
    Retrieval/DocumentRetriever.php  # solo en asistente
    Tools/ToolRegistry.php  # solo en agente
config/llm.php  # modelo, límites y tope de gasto
resources/prompts/answer-question.v1.md
tests/Evals/AnswerQualityTest.php`,
 n:`src/
  application/ports/out/language-model.ts  # puerto: el negocio no ve al proveedor
  infrastructure/llm/
    gateway-language-model.ts  # adaptador hacia la pasarela
    guardrails/input-filter.ts
    guardrails/output-validator.ts
    retrieval/document-retriever.ts  # solo en asistente
    tools/tool-registry.ts  # solo en agente
  config/llm.ts  # modelo, límites y tope de gasto
prompts/answer-question.v1.md
evals/answer-quality.eval.ts`};

function renderNeed(A){
  const best=rankAll(A)[0],be=tpick('be',best.id),db=tpick('db',best.id),cl=tpick('cl',best.id),mt=methods(best.id)[0],N=state.need,r=state.req;
  const why=id=>{const c=caseList(id,best.id).find(x=>x[0]==='+');return c?c.slice(1):'Sin ventaja clara: decide por lo que el equipo ya conoce.';};
  const applied=state.style===best.id&&state.tech.be===be&&state.tech.db===db&&state.tech.cl===cl&&(N.mobile==='no'||state.tech.mb===tpick('mb',best.id));
  $('pane-nec').innerHTML=`<div><h2 class="sec-t">Análisis de necesidades</h2><p class="sub">Parte de un caso parecido al tuyo y ajusta las respuestas. El diagnóstico se recalcula solo.</p></div>
   <div class="tgrp"><div class="th">Caso de partida</div><div class="choice">${Object.keys(CASES).map(k=>`<button type="button" data-case="${k}" aria-pressed="${state.kase===k}">${CASES[k][0]}</button>`).join('')}</div></div>
   ${NQ.map(q=>`<div class="tgrp" style="border:0;padding:0"><div class="th">${q[1]}</div><div class="choice">${Object.keys(q[2]).map(v=>`<button type="button" data-need="${q[0]}:${v}" aria-pressed="${N[q[0]]===v}">${q[2][v]}</button>`).join('')}</div></div>`).join('')}
   <p class="note">Niveles actuales: disponibilidad ${REQ.d.tk[r.d-1]}, ${REQ.e.tk[r.e-1]} usuarios, seguridad ${REQ.s.tk[r.s-1].toLowerCase()}. <button class="linkb" data-goto="req">Cambiarlos en Requisitos</button> · Tu diseño se guarda solo en este navegador. <button class="linkb" id="st-reset">Empezar un diseño nuevo</button></p>
   <div><h2 class="sec-t">Diagnóstico</h2><p class="sub">Lo que mejor encaja con tus respuestas y tus requisitos.</p></div>
   <div class="dx">
    <div class="r"><span class="th">Estilo de arquitectura</span><b>${STY[best.id].nm}</b><span class="sub">${STY[best.id].us} Cumple ${best.ok} de 3 requisitos.</span></div>
    <div class="r"><span class="th">Backend</span><b>${TECH.be.o[be].n}</b><span class="sub">${why(be)}</span></div>
    <div class="r"><span class="th">Base de datos</span><b>${TECH.db.o[db].n}</b><span class="sub">${why(db)}</span></div>
    ${N.mobile!=='no'?`<div class="r"><span class="th">App móvil</span><b>${TECH.mb.o[tpick('mb',best.id)].n}</b><span class="sub">${why(tpick('mb',best.id))}</span></div>`:''}
    <div class="r"><span class="th">Nube · ventaja ligera</span><b>${TECH.cl.o[cl].n}</b><span class="sub">${why(cl)}</span></div>
    <div class="r"><span class="th">Metodología</span><b>${mt.m.n}</b><span class="sub">${mt.pro.length?'Porque '+mt.pro[0]+'.':mt.m.de}</span></div>
    <div class="r"><span class="th">Modelos de IA</span><b>${AIK[N.ai].n}</b><span class="sub">${N.ai==='no'?'No has indicado uso de IA.':aiLayers().length+' capas de seguridad de IA para este nivel.'}</span></div>
    ${applied?'<span class="pill ok" style="justify-self:start">Recomendación aplicada</span>':'<button class="btn" data-apply="1">Aplicar estilo y tecnología</button>'}
   </div>
   <p class="note">Ver el detalle en <button class="linkb" data-goto="tec">Tecnología</button>, <button class="linkb" data-goto="met">Método</button>, <button class="linkb" data-goto="ia">IA</button> o <button class="linkb" data-goto="arc">Archivos</button>.</p>`;
}
function renderMet(){
  const L=methods(),F=facts(),ex=[];
  if(F.includes('fam:dist')||F.includes('disp:hi'))ex.push('<b>DevOps y SRE</b>: con un sistema distribuido o alta disponibilidad, el equipo que construye también opera, con despliegue automatizado y objetivos de servicio medidos.');
  if(F.includes('sec:hi'))ex.push('<b>DevSecOps</b>: con seguridad alta, el modelado de amenazas y los análisis automáticos entran en cada entrega.');
  if(F.includes('ai:any'))ex.push('<b>Evaluaciones de IA</b>: cada cambio de prompt o de modelo pasa por un conjunto de pruebas antes de publicarse.');
  $('pane-met').innerHTML=`<div><h2 class="sec-t">Metodología</h2><p class="sub">Ordenadas según ${STY[state.style].nm}, tu equipo, el plazo y lo que cambian los requisitos.</p></div>`+
   L.map((x,i)=>`<div class="card"><h3>${x.m.n}${i===0?'<span class="pill ok">Recomendada</span>':x.t<0?'<span class="pill bad">Poco adecuada</span>':''}</h3><p>${x.m.de}</p>
     ${x.pro.length||x.con.length?`<ul class="cl">${x.pro.map(p=>`<li>${p[0].toUpperCase()+p.slice(1)}.</li>`).join('')}${x.con.map(p=>`<li class="m">${p[0].toUpperCase()+p.slice(1)}.</li>`).join('')}</ul>`:''}
     <p class="sub"><b style="color:var(--ok)">Ganas:</b> ${x.m.v}</p><p class="sub"><b style="color:var(--sac)">Sacrificas:</b> ${x.m.s}</p></div>`).join('')+
   (ex.length?`<div><h2 class="sec-t">Acompáñala con</h2></div><ul class="tl">${ex.map(e=>`<li>${e}</li>`).join('')}</ul>`:'');
}
function renderIA(){
  const a=state.need.ai,K=AIK[a],st=STY[state.style],lar=state.tech.be==='laravel';
  const sel=`<div class="choice">${Object.keys(AIK).map(k=>`<button type="button" data-need="ai:${k}" aria-pressed="${a===k}">${AIK[k].n}</button>`).join('')}</div>`;
  if(a==='no'){$('pane-ia').innerHTML=`<div><h2 class="sec-t">Modelos de IA</h2><p class="sub">Elige para qué usarías un modelo de lenguaje y verás cómo conectarlo y qué capas de seguridad necesita.</p></div>${sel}`;return;}
  const con=['hexagonal','onion','cqrs'].includes(state.style)?'Define un puerto de salida LanguageModel en la capa de aplicación y un adaptador en infraestructura. El dominio nunca ve el SDK del proveedor, así que cambiar de modelo es cambiar un adaptador.'
    :st.fam==='dist'?'Crea un servicio de IA propio detrás de la pasarela de modelos. Los demás servicios lo llaman por contrato o por eventos, y solo él guarda claves y prompts.'
    :'Encapsula todas las llamadas en un único servicio LlmService. Ninguna otra parte del código habla con el proveedor.';
  const ex=[];
  if(state.req.e>=3)ex.push('Con este volumen, enruta: modelo pequeño por defecto y el más capaz solo cuando haga falta, con caché de prompts.');
  if(state.need.load==='rt')ex.push('En tiempo real, transmite la respuesta en streaming para que el usuario no espere al final.');
  if(state.req.s>=4)ex.push(`Con datos regulados, consume el modelo desde tu nube (${CLAI[state.tech.cl]}) o autoaloja uno abierto si los datos no pueden salir.`);
  const vec=state.tech.db==='mongo'?'Atlas Vector Search':'pgvector sobre PostgreSQL',L=aiLayers();
  $('pane-ia').innerHTML=`<div><h2 class="sec-t">Modelos de IA</h2><p class="sub">${K.de}</p></div>${sel}
   <div class="tgrp"><div class="th">Qué modelo</div><p>${K.mo}</p>${ex.length?`<ul class="tl">${ex.map(e=>`<li>${e}</li>`).join('')}</ul>`:''}
     <p class="sub">Otros proveedores tienen niveles equivalentes (GPT, Gemini) y existen modelos abiertos (Llama, Mistral) para autoalojar.</p></div>
   <div class="tgrp"><div class="th">Cómo se conecta a ${st.nm}</div><p>${con}</p>
     <div class="th">Piezas</div><ul class="tl">${K.pa.map(p=>`<li>${p}</li>`).join('')}${a==='chat'?`<li>Base vectorial: ${vec}.</li>`:''}</ul>
     <div class="th">Dónde se consume en ${TECH.cl.o[state.tech.cl].n}</div><p>${CLAI[state.tech.cl]}, o la API directa del proveedor del modelo.</p></div>
   <div><h2 class="sec-t">Capas de seguridad (${L.length})</h2><p class="sub">Según el uso elegido y tu nivel de seguridad: ${REQ.s.tk[state.req.s-1].toLowerCase()}. Van de fuera hacia dentro.</p></div>
   <div>${L.map((l,i)=>`<div class="lay"><span class="k">${String(i+1).padStart(2,'0')}</span><div><b>${l[0]}</b><br>${l[1]}</div><div class="sx"><b>Sacrificas:</b> ${l[2]}</div></div>`).join('')}</div>
   <div><h2 class="sec-t">Archivos · ${TECH.be.o[state.tech.be].n}</h2></div><div class="tree">${(lar?AIF.l:AIF.n).split('\n').map(l=>fline(l)).join('')}</div>`;
}

/* ───────── Sonido (obra y lecciones) ─────────
   Todo se sintetiza en el navegador con Web Audio (osciladores y ruido filtrado): no hay archivos de audio
   ni licencias de terceros. Se apaga con «Sonido» en la esquina de la maqueta (se recuerda en atlas-sonido)
   y nunca suena durante las pruebas automáticas (#pruebas). */
const SND={on:localStorage.getItem('atlas-sonido')!=='0',ctx:null,out:null,buf:null,last:{}};
function sndCtx(){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;
  if(!SND.ctx){const c=SND.ctx=new A();SND.out=c.createGain();SND.out.gain.value=.4;SND.out.connect(c.destination);
    const n=c.sampleRate*2,b=SND.buf=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;}
  if(SND.ctx.state==='suspended')SND.ctx.resume();return SND.ctx;}
// envolvente: sube en atk segundos hasta v y cae hasta casi cero al final de d
function sndEnv(c,t,d,v,atk){const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+atk);g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(SND.out);return g;}
function tone(c,t0,f,d,{type='sine',v=.3,to=0,at=0,atk=.008}={}){const t=t0+at,o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);o.connect(sndEnv(c,t,d,v,atk));o.start(t);o.stop(t+d+.05);}
function noise(c,t0,d,{f=800,to=0,q=1,type='lowpass',v=.3,at=0,atk=.01}={}){const t=t0+at,s=c.createBufferSource(),bq=c.createBiquadFilter();s.buffer=SND.buf;s.loop=true;bq.type=type;bq.Q.value=q;bq.frequency.setValueAtTime(f,t);if(to)bq.frequency.exponentialRampToValueAtTime(to,t+d);s.connect(bq);bq.connect(sndEnv(c,t,d,v,atk));s.start(t,Math.random());s.stop(t+d+.05);}
const SFX={
  pick:(c,t)=>{tone(c,t,660,.09,{type:'triangle',v:.16});tone(c,t,990,.07,{v:.07,at:.03});},
  step:(c,t)=>tone(c,t,520,.08,{type:'triangle',v:.12}),
  tock:(c,t)=>{tone(c,t,190,.14,{to:95,v:.32});noise(c,t,.05,{f:2600,type:'bandpass',v:.1});},
  done:(c,t)=>[523,659,784,1047].forEach((f,i)=>tone(c,t,f,.4,{type:'triangle',v:.13,at:i*.08})),
  rumble:(c,t)=>{noise(c,t,2.4,{f:160,to:90,v:.6,atk:.25});tone(c,t,46,2.2,{v:.22,to:32,atk:.2});},
  crash:(c,t)=>{noise(c,t,.7,{f:1400,to:180,v:.42});tone(c,t,130,.45,{type:'sawtooth',to:45,v:.09});},
  chime:(c,t)=>{tone(c,t,880,1.4,{v:.12});tone(c,t,1318,1.1,{v:.07,at:.11});tone(c,t,1760,.9,{v:.05,at:.22});},
  fail:(c,t)=>{tone(c,t,330,.26,{type:'square',v:.055});tone(c,t,247,.5,{type:'square',v:.055,at:.22});},
  whoosh:(c,t)=>noise(c,t,.55,{f:350,to:2600,type:'bandpass',q:2.2,v:.22,atk:.12}),
  thud:(c,t)=>{tone(c,t,115,.28,{to:48,v:.38});noise(c,t,.12,{f:700,v:.16});},
  ting:(c,t)=>{tone(c,t,1568,.55,{type:'triangle',v:.1});tone(c,t,2349,.3,{v:.04});},
  coin:(c,t)=>{tone(c,t,988,.09,{type:'square',v:.05});tone(c,t,1319,.38,{type:'square',v:.05,at:.08});},
  crowd:(c,t)=>{noise(c,t,2.6,{f:650,q:.8,type:'bandpass',v:.2,atk:.4});noise(c,t,2.6,{f:1300,q:4,type:'bandpass',v:.07,atk:.5});},
  hum:(c,t)=>{tone(c,t,55,2.2,{type:'sawtooth',v:.04,atk:.3});tone(c,t,58.3,2.2,{type:'sawtooth',v:.04,atk:.3});}
};
function snd(n){if(!SND.on||location.hash==='#pruebas'||!SFX[n])return;const now=performance.now();if(now-(SND.last[n]||0)<45)return;SND.last[n]=now;
  try{const c=sndCtx();if(c)SFX[n](c,c.currentTime+.01);}catch(e){}}
function sndToggle(t){SND.on=!SND.on;if(!SND.on)musStop();localStorage.setItem('atlas-sonido',SND.on?'1':'0');t.setAttribute('aria-pressed',SND.on);if(SND.on)snd('pick');}
if($('t-snd'))$('t-snd').setAttribute('aria-pressed',SND.on);

/* ───────── Música de la inspección ─────────
   Pieza original compuesta para el atlas (no copia ninguna obra): re menor lento, bordón grave, acordes de cuerda
   con reverberación, ostinato de chelo, tambor grave y una melodía de campana. Suena mientras el edificio de la obra
   aguanta las pruebas y se apaga en cuanto una falla (07-obra llama a musStart/musStop). Respeta el botón «Sonido». */
const NT={C:0,'C#':1,D:2,Eb:3,E:4,F:5,'F#':6,G:7,Ab:8,A:9,Bb:10,B:11};
const hz=n=>{const m=/^([A-G][#b]?)(\d)$/.exec(n);return 440*Math.pow(2,(NT[m[1]]+12*(+m[2]+1)-69)/12);};
const MBEAT=60/72; // negra
const MPROG=[['D3','F3','A3'],['Bb2','D3','F3'],['G2','Bb2','D3'],['A2','C#3','E3'],['D3','F3','A3'],['F2','A2','C3'],['C3','E3','G3'],['A2','D3','E3']];
const MROOT=['D2','Bb1','G1','A1','D2','F1','C2','A1'];
const MOST=[0,0,7,0,12,0,7,3]; // ostinato del chelo, en semitonos sobre la raíz, por corcheas
// melodía: compás → [[corchea, nota, duración en negras]]
const MMEL=[[[4,'A4',2]],[[0,'F5',1.5],[3,'D5',1],[6,'E5',1]],[[0,'D5',2],[4,'Bb4',2]],[[0,'C#5',3]],
  [[2,'A4',1],[4,'D5',1],[6,'F5',1]],[[0,'A5',2],[4,'G5',1],[6,'F5',1]],[[0,'E5',2],[4,'C5',2]],[[0,'D5',4]]];
const MUS={play:false,g:null,rev:null,drone:[],timer:0,next:0,e:0};
function musVoice(c,t,f,d,{type='sawtooth',v=.04,atk=.02,cut=900,wet=.4,det=0}={}){
  const o=c.createOscillator(),bq=c.createBiquadFilter(),g=c.createGain();o.type=type;o.frequency.value=f;o.detune.value=det;bq.type='lowpass';bq.frequency.value=cut;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+atk);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(bq);bq.connect(g);g.connect(MUS.g);if(wet){const s=c.createGain();s.gain.value=wet;g.connect(s);s.connect(MUS.rev);}o.start(t);o.stop(t+d+.1);}
function musBoom(c,t,v=.3){const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(72,t);o.frequency.exponentialRampToValueAtTime(38,t+.6);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.9);o.connect(g);g.connect(MUS.g);o.start(t);o.stop(t+1);}
function musEighth(c,t,e){const bar=Math.floor(e/8)%8,pos=e%8,cyc=Math.floor(e/64),root=hz(MROOT[bar]);
  if(pos===0){MPROG[bar].forEach(n=>[-7,7].forEach(det=>musVoice(c,t,hz(n),MBEAT*4.2,{v:.022,atk:1.1,cut:1100,wet:.6,det})));musBoom(c,t,bar%4===0?.32:.2);}
  if(pos===4&&bar%2===1)musBoom(c,t,.14);
  if(cyc>0||bar>=2)musVoice(c,t,root*Math.pow(2,MOST[pos]/12),MBEAT*.48,{v:pos%4===0?.06:.04,cut:650,wet:.15});
  if(cyc%2===0||bar>=4)(MMEL[bar]||[]).forEach(([p,n,d])=>{if(p!==pos)return;const f=hz(n)*(cyc%2?2:1);
    musVoice(c,t,f,MBEAT*d+1.6,{type:'sine',v:.07,atk:.01,cut:6000,wet:.8});musVoice(c,t,f*2,MBEAT*d+.6,{type:'sine',v:.018,atk:.01,cut:8000,wet:.8});});}
function musStart(){if(MUS.play||!SND.on||location.hash==='#pruebas')return;const c=sndCtx();if(!c)return;MUS.play=true;
  MUS.g=c.createGain();MUS.g.gain.setValueAtTime(.0001,c.currentTime);MUS.g.gain.linearRampToValueAtTime(.9,c.currentTime+2.5);MUS.g.connect(SND.out);
  // reverberación de sala: respuesta de ruido que se apaga en 3,5 s
  MUS.rev=c.createConvolver();const L=c.sampleRate*3.5,ir=c.createBuffer(2,L,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,2.6);}
  MUS.rev.buffer=ir;MUS.rev.connect(MUS.g);
  // bordón de re y la, con el filtro respirando despacio
  const bq=c.createBiquadFilter(),dg=c.createGain(),lfo=c.createOscillator(),lg=c.createGain();bq.type='lowpass';bq.frequency.value=260;dg.gain.value=.035;
  lfo.frequency.value=.07;lg.gain.value=120;lfo.connect(lg);lg.connect(bq.frequency);bq.connect(dg);dg.connect(MUS.g);
  MUS.drone=[hz('D2'),hz('A2'),hz('D1')].map((f,i)=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=i?4:-4;o.connect(bq);o.start();return o;}).concat([lfo]);lfo.start();
  MUS.e=0;MUS.next=c.currentTime+.15;
  MUS.timer=setInterval(()=>{while(MUS.next<c.currentTime+.25){musEighth(c,MUS.next,MUS.e++);MUS.next+=MBEAT/2;}},40);}
function musStop(){if(!MUS.play)return;MUS.play=false;clearInterval(MUS.timer);const c=SND.ctx,g=MUS.g,dr=MUS.drone;
  g.gain.cancelScheduledValues(c.currentTime);g.gain.setValueAtTime(g.gain.value,c.currentTime);g.gain.linearRampToValueAtTime(.0001,c.currentTime+1.4);
  setTimeout(()=>{dr.forEach(o=>{try{o.stop();}catch(e){}});g.disconnect();},1600);}
