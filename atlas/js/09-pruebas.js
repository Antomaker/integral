/* Atlas de Arquitectura · Pruebas automáticas.
   Se cargan solo al abrir la página con #pruebas. Recorren estilos, patrones, misiones y lecciones,
   comprueban que nada lanza errores y que la misión m10 se puede ganar. Al terminar dejan el diseño
   y el progreso del jugador como estaban. Resultado en la consola (console.table) y en window.atlasResultado. */
'use strict';
function atlasPruebas(){
  const R=[],ok=(n,f)=>{atlasErrores.length=0;try{const v=f();R.push({prueba:n,resultado:atlasErrores.length?'ERROR en panel: '+atlasErrores[0]:v===false?'FALLA':'ok'});}catch(e){R.push({prueba:n,resultado:'ERROR: '+e.message});}};
  const guardado=pickState(),progAntes=JSON.stringify(prog),rtab=state.rtab,les=state.les,mis=state.mis;
  // 1. cada estilo se dibuja y el recorrido de una petición da tiempos positivos
  Object.keys(STY).forEach(id=>ok('estilo '+id,()=>{setStyle(id);const A=active();return reqTrace(A,0,0).tot>0&&reqTrace(A,1,0).tot>reqTrace(A,0,0).tot;}));
  // 2. cada patrón se activa y se quita sin errores
  setStyle('modular');PAT.forEach(p=>ok('patrón '+p.id,()=>{toggle(p.id);toggle(p.id);return true;}));
  // 3. cada misión arranca
  MIS.forEach(m=>ok('misión '+m.id+' arranca',()=>{startMission(m.id);return state.mis===m.id;}));
  // 4. la misión m10 se gana con CDN + soltar una pieza cara
  ok('misión m10 se puede ganar',()=>{delete prog.done.m10;startMission('m10');lesOpen('peticion');rqGo(99);toggle('cdn');if(!prog.done.m10)toggle('failover');return !!prog.done.m10;});
  // 5. cada lección se recorre hasta el resumen y se marca completada
  LESN.forEach(id=>ok('lección '+id,()=>{lesOpen(id);const n=lesSteps().length;for(let i=1;i<=n;i++)rqGo(i);return state.rqs===n&&!!(prog.lec||{})[id]&&!$('pane-ruta').hidden;}));
  // 5b. la lección de Kubernetes se recorre con las dos plataformas
  ['compose','k8s'].forEach(d=>ok('lección k8s · '+d,()=>{state.dep=d;lesOpen('k8s');const n=lesSteps().length;for(let i=1;i<=n;i++)rqGo(i);return state.rqs===n&&fx.lz&&fx.lz.lines.length>0;}));
  // 5c. las piezas de Blender cargan y la lección las usa (si el kit no llega, la prueba lo dice)
  ok('piezas de Blender en la lección',()=>{lesOpen('k8s');return KIT.ready&&!!fx.lz.M.usr.userData&&fx.lz.items.every(it=>it.objs[0].children.length>=2)&&!!fx.lz.M.reg.material;});
  // 5d. la obra: un edificio de 12 monedas pasa 4 de 5 pruebas (3 estrellas); pasarse del presupuesto bloquea la inspección
  ok('obra: se construye y se inspecciona',()=>{prog.obra={pick:{},i:0,best:0};state.rtab='obra';update();
    const sel={datos:'nosql',estilo:'modular',escala:'lb',com:'rest',rapidez:'cache',seg:'waf',resil:'multiaz',obs:'completa'};
    Object.entries(sel).forEach(([k,v],i)=>{obGo(i);obPick(k,v);});
    const piezas=Object.keys(fx.ob.E).length;for(let i=OBN;i<=OBN+OBT;i++)obGo(i);
    return obCost(prog.obra.pick)===12&&prog.obra.i===OBN+OBT&&prog.obra.best===3&&piezas>=8&&!$('pane-obra').hidden;});
  ok('obra: pasarse del presupuesto bloquea la inspección',()=>{prog.obra.pick.datos='sqlrep';prog.obra.pick.resil='region';const r=obReach();obGo(OBN+OBT);return obCost(prog.obra.pick)>OB_PRES&&r===OBN-1&&prog.obra.i===OBN-1;});
  // 6. un diseño guardado dañado no rompe nada: lo raro se descarta al cargar
  ok('guardado dañado se descarta',()=>{const g=pickState();loadDesign({style:'nada',cons:'q',les:'x',imp:{a1:'<b>'},ov:{cdn:'si',__proto__:{}},req:{d:9},tech:{be:'cobol'}});const bien=state.cons===null&&LESN.includes(state.les)&&STY[state.style]&&!state.imp.a1&&!('cdn' in state.ov)&&state.req.d<=4&&TECH.be.o[state.tech.be];Object.assign(state,JSON.parse(g));update();return !!bien;});
  // 7. salir de la lección devuelve la barra de fases y la maqueta
  ok('salir al modo libre',()=>{state.rtab='nec';state.tab='est';update();return !document.body.classList.contains('inruta')&&!fx.lz;});
  // restaurar lo que había
  Object.assign(prog,JSON.parse(progAntes));Object.keys(prog).forEach(k=>{if(!(k in JSON.parse(progAntes)))delete prog[k];});saveProg();
  Object.assign(state,JSON.parse(guardado),{mis,rtab,les});for(const k in REQ)$('rq-'+k).value=state.req[k];update();
  const mal=R.filter(r=>r.resultado!=='ok');console.table(R);console.log(mal.length?`Pruebas: ${mal.length} con fallos de ${R.length}`:`Pruebas: las ${R.length} pasan`);
  window.atlasResultado={total:R.length,fallos:mal};return window.atlasResultado;}
// espera a que el kit de Blender termine de cargar (o falle), como mucho 8 s
(function esperar(t0){if(KIT.done||Date.now()-t0>8000)atlasPruebas();else setTimeout(()=>esperar(t0),100);})(Date.now());
