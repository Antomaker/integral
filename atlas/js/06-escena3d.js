/* Atlas de Arquitectura · Maqueta 3D: render, cámara, piezas, animaciones de flujo y ataques.
   Scripts clásicos que comparten el ámbito global; el orden de carga importa (ver atlas-arquitectura.html). */
'use strict';
/* ───────── 3D ───────── */
const T=window.THREE,view=$('view'),cv=$('gl'),lblEl=$('labels');
let hoverPat='',renderer=null,scene,camera,root,sun=null,labels=[],pick=[],dirty=true,fitKey='';
const cam={th:.55,ph:1.02,r:34,t:null};
let patPos={},patMesh={},flowSegs=[],sceneInfo=null,lastT=0;
const fx={parts:[],flow:[],core:null,cb:null,hits:0,n:0,deb:[],tg:null,bi:0,nb:0,step:1};
function tok(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim()||'#888888';}

function init3D(){
  if(!T)return fail();
  try{renderer=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});}catch(e){return fail();}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
  scene=new T.Scene();camera=new T.PerspectiveCamera(38,1,.1,600);cam.t=new T.Vector3();
  scene.add(new T.HemisphereLight(0xfffaf0,0x8a7a5e,.6));
  // sol con sombras suaves; en pantallas pequeñas, mapa de sombras más ligero
  sun=new T.DirectionalLight(0xfff4e0,.8);sun.position.set(12,24,14);sun.castShadow=true;const sz=Math.min(view.clientWidth||800,innerWidth)<700?1024:2048;
  sun.shadow.mapSize.set(sz,sz);sun.shadow.bias=-.0005;sun.shadow.normalBias=.02;scene.add(sun);scene.add(sun.target);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  // reflejos: un estudio pequeño con techo y paneles cálidos, convertido en mapa de entorno
  try{const pm=new T.PMREMGenerator(renderer),st=new T.Scene(),bx=new T.BoxGeometry(1,1,1);
    st.add(new T.Mesh(new T.BoxGeometry(20,10,20),new T.MeshBasicMaterial({color:0x6b5a44,side:T.BackSide})));
    [[0,4.9,0,12,.1,12,0xfff6e0,2.2],[-9.9,2,0,.1,6,10,0xffe7b8,1.4],[9.9,2,-2,.1,5,8,0xfff1d6,1.1],[0,2,9.9,10,5,.1,0xf6e2c0,.9]].forEach(p=>{
      const m=new T.Mesh(bx,new T.MeshBasicMaterial({color:new T.Color(p[6]).multiplyScalar(p[7])}));m.position.set(p[0],p[1],p[2]);m.scale.set(p[3],p[4],p[5]);st.add(m);});
    scene.environment=pm.fromScene(st,.04).texture;pm.dispose();}catch(e){}
  root=new T.Group();scene.add(root);
  loadKit(); // piezas de Blender: llegan en segundo plano
  new ResizeObserver(resize).observe(view);resize();
  // órbita
  const pts=new Map();let moved=0,pd=0;
  // al pasar por encima de un patrón se muestra su nombre
  const hrc=new T.Raycaster();let hT=0;
  cv.addEventListener('pointermove',e=>{if(e.buttons||fx.lz||e.timeStamp-hT<60)return;hT=e.timeStamp;const r=cv.getBoundingClientRect();
    hrc.setFromCamera(new T.Vector2(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1),camera);const h=hrc.intersectObjects(pick,false)[0],id=h&&h.object.userData.pat||'';
    if(id!==hoverPat){hoverPat=id;dirty=true;}});
  cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId);}catch(err){}pts.set(e.pointerId,[e.clientX,e.clientY]);moved=0;stopSpin();});
  cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const p=pts.get(e.pointerId),dx=e.clientX-p[0],dy=e.clientY-p[1];
    if(pts.size===1){cam.th-=dx*.006;cam.ph=Math.min(1.52,Math.max(.12,cam.ph-dy*.006));moved+=Math.abs(dx)+Math.abs(dy);}
    pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(pts.size===2){const a=[...pts.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(pd)zoom(pd/d);pd=d;moved=99;}
    dirty=true;});
  const up=e=>{if(pts.size===1&&moved<6)click(e);pts.delete(e.pointerId);pd=0;};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{pts.delete(e.pointerId);pd=0;});
  cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0012));stopSpin();},{passive:false});
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>rebuild());
  new MutationObserver(()=>rebuild()).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  requestAnimationFrame(loop);
}
function fail(){renderer=null;lblEl.innerHTML='<p style="position:absolute;inset:0;display:grid;place-items:center;padding:24px;text-align:center;color:var(--muted)">Este navegador no pudo iniciar WebGL, así que la maqueta 3D no se muestra. El catálogo y el configurador funcionan igual.</p>';}
function zoom(f){cam.r=Math.min(160,Math.max(7,cam.r*f));dirty=true;}
function stopSpin(){if(state.spin){state.spin=false;$('t-spin').setAttribute('aria-pressed','false');}}
function resize(){if(!renderer)return;const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true;}
function loop(ts){requestAnimationFrame(loop);const dt=Math.min(.05,((ts||0)-lastT)/1000)||0;lastT=ts||0;
  fxTick(dt);if(fx.ob)obraTick(dt);
  if(state.spin&&!fx.lz){cam.th+=.0016;dirty=true;}
  if(!dirty)return;dirty=false;
  const s=Math.sin(cam.ph);camera.position.set(cam.t.x+cam.r*s*Math.sin(cam.th),cam.t.y+cam.r*Math.cos(cam.ph),cam.t.z+cam.r*s*Math.cos(cam.th));
  camera.lookAt(cam.t);renderer.render(scene,camera);place();}
const v3=T?new T.Vector3():null;
function place(){const w=view.clientWidth,h=view.clientHeight;
  for(const L of labels){v3.copy(L.p).project(camera);let vis=state.labels&&!L.off&&v3.z<1&&v3.z>-1;
    if(vis&&L.pid)vis=state.tab==='pat'||(state.sel.t==='pat'&&state.sel.id===L.pid)||L.pid===hoverPat;
    L.el.hidden=!vis;
    if(vis)L.el.style.transform=`translate(${((v3.x*.5+.5)*w).toFixed(1)}px,${((-v3.y*.5+.5)*h).toFixed(1)}px) translate(-50%,-115%)`;}}
function click(e){const r=cv.getBoundingClientRect(),m=new T.Vector2(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);
  const rc=new T.Raycaster();rc.setFromCamera(m,camera);const hit=rc.intersectObjects(pick,false)[0];if(!hit)return;
  const u=hit.object.userData;if(u.goto){state.rtab=u.goto;renderRTab();return;}if(u.pat)select({t:'pat',id:u.pat});else if(u.node)select({t:'node',node:u.node});}

/* Piezas modeladas en Blender (3d/atlas-piezas.json, el glTF en texto que genera .claude/glb-a-json.py a partir del .glb exportado, porque el Artifact no sirve .glb; fuente y convenciones en «modelos blender/»). Se cargan una vez al arrancar.
   Mientras no llegan, o si fallan (sin red, archivo ausente), las lecciones usan las piezas hechas con código. */
const KIT={ready:false,done:false,P:{}};
function loadKit(){
  if(!T.GLTFLoader){KIT.done=true;return;}
  new T.GLTFLoader().load('3d/atlas-piezas.json',g=>{
    g.scene.children.slice().forEach(o=>{o.position.set(0,0,0);o.traverse(c=>{if(c.geometry)c.geometry.userData.kit=1;});KIT.P[o.name]=o;});
    KIT.ready=KIT.done=true;if(fx.lz){rebuild();rqAnim();}},
    undefined,e=>{KIT.done=true;console.warn('[atlas] sin piezas de Blender, uso las de código',e);});}
/* Copia una pieza del kit. La geometría se comparte; los materiales son propios de la copia, uno por nombre,
   y tint[nombre](m) los ajusta (el «Cuerpo» toma el color del papel). La copia guarda en .material su
   material principal: así breakMesh/mendMesh la rompen entera, como a una pieza de código. */
function kitPiece(name,tint){const o=KIT.P[name].clone(true),own={};
  o.traverse(c=>{if(!c.isMesh)return;const n=c.material.name;
    if(!own[n]){own[n]=c.material.clone();own[n].envMapIntensity=.7;if(tint&&tint[n])tint[n](own[n]);}c.material=own[n];});
  o.material=own.Cuerpo||own.Carcasa||Object.values(own)[0];return o;}

/* Piezas con volumen: cantos biselados, cilindros torneados y materiales que reflejan un estudio de luz */
function rrect(w,d,r){const s=new T.Shape(),x=-w/2,y=-d/2;r=Math.max(.001,Math.min(r,w/2,d/2));
  s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+d-r);s.quadraticCurveTo(x+w,y+d,x+w-r,y+d);
  s.lineTo(x+r,y+d);s.quadraticCurveTo(x,y+d,x,y+d-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;}
function ngon(n,r,rot){const s=new T.Shape();for(let i=0;i<n;i++){const a=rot+i*2*Math.PI/n;i?s.lineTo(r*Math.cos(a),r*Math.sin(a)):s.moveTo(r*Math.cos(a),r*Math.sin(a));}s.closePath();return s;}
// extruye la forma en vertical con bisel b; la altura total es h y queda centrada en 0
function bevel(shape,h,b){const g=new T.ExtrudeGeometry(shape,{depth:Math.max(.01,h-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:8});
  g.rotateX(-Math.PI/2);g.translate(0,-(h-2*b)/2,0);g.computeVertexNormals();return g;}
function lathe(r,h,b){const P=[new T.Vector2(0,-h/2)];
  for(let i=0;i<=4;i++){const a=-Math.PI/2+i*Math.PI/8;P.push(new T.Vector2(r-b+b*Math.cos(a),-h/2+b+b*Math.sin(a)));}
  for(let i=0;i<=4;i++){const a=i*Math.PI/8;P.push(new T.Vector2(r-b+b*Math.cos(a),h/2-b+b*Math.sin(a)));}
  P.push(new T.Vector2(0,h/2));return new T.LatheGeometry(P,48);}
function geom(n){const d=n.d||n.w,b=Math.max(.02,Math.min(.14,n.h*.28,n.w*.18,d*.18));
  switch(n.s){case 'hex':return bevel(ngon(6,n.w-b,-Math.PI/2),n.h,b);case 'cyl':return lathe(n.w,n.h,b);
  case 'sph':return new T.SphereGeometry(n.w,32,20);default:return bevel(rrect(n.w-2*b,d-2*b,Math.min(.12,(Math.min(n.w,d)-2*b)*.3)),n.h,b);}}
// metal y rugosidad por papel: lo dorado y el bronce brillan; contratos, datos y externos quedan más mates
const MET={domain:[.65,.3],app:[.6,.32],bus:[.5,.35],infra:[.55,.4],port:[.25,.45],adapter:[.25,.45],data:[.3,.38],ext:[.1,.6]};
// detalles que dicen qué es cada pieza: anillos en los almacenes, ranuras y piloto en los equipos
function detail(m,n){const gold=new T.MeshStandardMaterial({color:0xb8955a,metalness:.85,roughness:.25});
  if(n.s==='cyl'&&n.r==='data'&&n.h>=.8){[-.25,.25].forEach(f=>{const t=new T.Mesh(new T.TorusGeometry(n.w+.01,.035,8,48),gold);t.rotation.x=Math.PI/2;t.position.y=n.h*f;m.add(t);});}
  if(n.s==='box'&&(n.r==='app'||n.r==='adapter'||n.r==='infra')&&n.h>=.8&&n.w>=1.2){const d=n.d||n.w,dark=new T.MeshStandardMaterial({color:0x3d3428,roughness:.8});
    [-.22,0,.22].forEach(f=>{const sl=new T.Mesh(new T.BoxGeometry(n.w*.55,.05,.02),dark);sl.position.set(-n.w*.1,n.h*f,d/2+.004);m.add(sl);});
    const led=new T.Mesh(new T.BoxGeometry(.09,.09,.02),new T.MeshStandardMaterial({color:0x6fd3a8,emissive:0x6fd3a8,emissiveIntensity:1}));led.position.set(n.w/2-.22,n.h*.22,d/2+.006);m.add(led);}}
function addGround(){const g=new T.Mesh(new T.PlaneGeometry(400,400),new T.ShadowMaterial({opacity:isDark()?.4:.2}));g.rotation.x=-Math.PI/2;g.position.y=.01;g.receiveShadow=true;root.add(g);}
function sunFit(cx,cz,R){if(!sun)return;sun.target.position.set(cx,0,cz);sun.position.set(cx+R*.5,R*1.4+8,cz+R*.6);const c=sun.shadow.camera;c.left=-R;c.right=R;c.top=R;c.bottom=-R;c.near=.5;c.far=R*4+40;c.updateProjectionMatrix();}
function shadowAll(){root.traverse(o=>{if(!o.isMesh||o.material.isShadowMaterial)return;const sol=!(o.material.transparent&&o.material.opacity<.5);o.castShadow=sol;o.receiveShadow=sol;});}
/* Iconos de tecnología: [monograma, color de marca, tinta, nombre]. Son distintivos propios con el color de cada marca, no logotipos oficiales. */
const TK={laravel:['Lv','#ff2d20','#fff','PHP · Laravel'],node:['JS','#5fa04e','#0d1a0a','Node.js'],java:['Jv','#e76f00','#1a0d00','Java · Spring'],cpp:['C++','#00599c','#fff','C++'],
 kotlin:['Kt','#7f52ff','#fff','Kotlin'],rn:['RN','#087ea4','#fff','React Native'],rust:['Rs','#ce422b','#fff','Rust'],
 sql:['SQL','#336791','#fff','PostgreSQL / MySQL'],mongo:['Mg','#00684a','#fff','MongoDB'],
 aws:['AWS','#ff9900','#16191f','AWS'],gcp:['GCP','#4285f4','#fff','Google Cloud'],azure:['Az','#0078d4','#fff','Azure'],
 react:['Re','#087ea4','#fff','React · Next.js'],angular:['Ng','#dd0031','#fff','Angular'],ssr:['HT','#e34f26','#fff','HTML del servidor'],three:['3D','#049ef4','#04121c','Three.js'],
 redis:['Rd','#dc382d','#fff','Redis'],llm:['IA','#8f9dff','#10131a','Modelo de lenguaje']};
const tk=(k,why)=>[k,TK[k][3]+(why?' · '+why:'')];
const tiHtml=ic=>ic.map(i=>`<span class="ti" style="--b:${TK[i[0]][1]};--k:${TK[i[0]][2]}" title="${i[1]}">${TK[i[0]][0]}</span>`).join('');
// qué tecnología de tu selección implementa cada pieza del estilo
function nodeTech(n){const t=state.tech,L=n.label||'';
  if(!L)return [];
  if(/móvil/i.test(L))return state.need.mobile!=='no'?[tk(t.mb)]:[];
  if(/^Clientes?$|^Cliente web|Portal|Interfaz web|Presentación/.test(L))return [tk(t.fe)];
  if(/^Clientes?$|^Cliente web|escritorio|Portal|Usuarios|Socios|Fuente|terceros|Otro sistema|Planificador|Dispositivos|Servicios externos|Interfaz web|Presentación|^Par /.test(L))return [];
  if(/Base de datos|BD |Almacén de eventos|Modelo de lectura|Repositorio|Persistencia|Memoria y estado/.test(L))return n.r==='data'||n.r==='ext'?[tk(t.db)]:[tk(t.be),tk(t.db)];
  if(/Gateway/.test(L))return [tk(t.cl,svc('gateway'))];
  if(/Broker/.test(L)||n.r==='bus')return [tk(t.cl,svc(/Cola/.test(L)?'queue':'pubsub'))];
  return n.r==='data'||n.r==='infra'?[tk(t.cl)]:n.r==='ext'?[]:[tk(t.be)];}
// qué servicio o tecnología pone en marcha cada patrón
function patTech(id){const t=state.tech,L=SV[id]?[tk(t.cl,svc(id))]:[tk(t.be,'se resuelve en el código')];
  if(['failover','dbrep','readrep','shard','dbps','backup'].includes(id))L.unshift(tk(t.db));if(id==='cache')L.unshift(tk('redis'));return L;}
function addLabel(text,p,cls,color,onClick,ic){const el=document.createElement(onClick?'button':'span');el.className='lb '+(cls||'');el.textContent=text;
  if(ic&&ic.length){el.insertAdjacentHTML('beforeend',tiHtml(ic));el.title=text+': '+ic.map(i=>i[1]).join(', ');}
  if(color)el.style.setProperty('--c',color);if(onClick){el.type='button';el.addEventListener('click',onClick);}
  lblEl.appendChild(el);labels.push({el,p});}
function extent(st){let R=0,H=0;st.n.forEach(n=>{const rr=n.s==='box'?Math.hypot(n.w,n.d)/2:n.w;R=Math.max(R,Math.hypot(n.p[0],n.p[2])+rr);H=Math.max(H,n.p[1]+n.h/2);});return {R,H};}
function buildStyle(st,ghost,off,ink){
  const g=new T.Group();g.position.copy(off);const byId={};
  st.n.forEach(n=>{ if(ghost&&n.r==='ext')return;
    const ge=geom(n),m=new T.Mesh(ge,new T.MeshStandardMaterial({color:ROLE[n.r].c,emissive:ROLE[n.r].c,emissiveIntensity:.05,metalness:(MET[n.r]||[.3])[0],roughness:(MET[n.r]||[.3,.45])[1],envMapIntensity:.7,transparent:ghost,opacity:ghost?.2:1,depthWrite:!ghost}));
    m.position.set(n.p[0],n.p[1],n.p[2]);if(n.ry)m.rotation.y=n.ry;
    if(n.s!=='sph')m.add(new T.LineSegments(new T.EdgesGeometry(ge,35),new T.LineBasicMaterial({color:ink,transparent:true,opacity:ghost?.1:.18})));if(!ghost)detail(m,n);
    g.add(m);byId[n.id]=n;
    if(!ghost){m.userData.node=n;pick.push(m);
      if(n.label){const lp=n.lp||[n.p[0],n.p[1]+n.h/2,n.p[2]];addLabel(n.label,new T.Vector3(lp[0],lp[1],lp[2]).add(off),'',hx(ROLE[n.r].c),()=>select({t:'node',node:n}),nodeTech(n));}}
  });
  const pts=[];st.e.forEach(([a,b])=>{const A=byId[a],B=byId[b];if(!A||!B)return;pts.push(new T.Vector3(...A.p),new T.Vector3(...B.p));if(!ghost)flowSegs.push([new T.Vector3(...A.p).add(off),new T.Vector3(...B.p).add(off)]);});
  if(pts.length)g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:ink,transparent:true,opacity:ghost?.15:.6})));
  return g;
}
function rebuild(A){
  if(!renderer)return;A=A||active();
  while(root.children.length){const o=root.children.pop();o.traverse(c=>{if(c.geometry&&!c.geometry.userData.kit)c.geometry.dispose();if(c.material)c.material.dispose();});}
  labels=[];pick=[];lblEl.innerHTML='';patPos={};patMesh={};flowSegs=[];fx.parts=[];fx.flow=[];fx.core=null;fx.cb=null;fx.deb=[];fx.tg=null;fx.rq=null;fx.lz=null;fx.lzGoal=null;fx.ob=null;
  if(state.rtab==='ruta'){lzBuild(A);return;}
  if(state.rtab==='obra'){obraBuild();return;}
  if(fitKey.indexOf('lz')===0){cam.th=.55;cam.ph=1.02;}
  const st=STY[state.style],ink=new T.Color(tok('--ink')),line=new T.Color(tok('--line'));
  let floors=1;if(A.has('failover')||A.has('activo'))floors=2;if(A.has('multiaz'))floors=3;if(A.has('autoscale'))floors=Math.min(4,floors+1);
  const regions=A.has('multiregion')?2:1,ex=extent(st),gap=1.1,y0=(floors-1)*gap;
  const xs=regions===2?[-(ex.R+1.5),ex.R+1.5]:[0];
  const grid=new T.GridHelper(120,60,line,line);grid.material.transparent=true;grid.material.opacity=.45;grid.position.y=-.12;root.add(grid);
  xs.forEach((x,ri)=>{
    root.add(buildStyle(st,ri>0,new T.Vector3(x,y0,0),ink));
    for(let f=0;f<floors-1;f++){
      const sg=new T.CylinderGeometry(ex.R+.6,ex.R+.6,.5,6),sm=new T.Mesh(sg,new T.MeshStandardMaterial({color:ROLE.infra.c,transparent:true,opacity:.32,depthWrite:false}));
      sm.position.set(x,f*gap+.25,0);sm.add(new T.LineSegments(new T.EdgesGeometry(sg,25),new T.LineBasicMaterial({color:ink,transparent:true,opacity:.4})));root.add(sm);
      if(ri===0)addLabel('Réplica'+(A.has('multiaz')?' · zona '+'cba'[f]:''),new T.Vector3(x-ex.R-.4,f*gap+.5,0),'g');}
    const pl=new T.Mesh(new T.CylinderGeometry(ex.R+1,ex.R+1,.08,6),new T.MeshBasicMaterial({color:line,transparent:true,opacity:.5}));pl.position.set(x,-.06,0);root.add(pl);
    if(regions===2)addLabel(ri===0?'Región A':'Región B · réplica completa',new T.Vector3(x,0,ex.R+1.4),'g');
  });
  // anillo de opciones activas
  const ringR=(regions===2?2*ex.R+1.5:ex.R)+3.6;let any=false;
  Object.keys(CAT).forEach(c=>{const items=PAT.filter(p=>p.cat===c&&A.has(p.id));if(!items.length)return;any=true;
    const col=new T.Color(tok('--'+c)),css=tok('--'+c),ctr=CAT[c].a,step=Math.min(80/items.length,11),arc=[];
    for(let a=ctr-41;a<=ctr+41;a+=3)arc.push(new T.Vector3(...pol(a,ringR,.02)));
    root.add(new T.Line(new T.BufferGeometry().setFromPoints(arc),new T.LineBasicMaterial({color:col})));
    addLabel(CAT[c].s,new T.Vector3(...pol(ctr,ringR+2.2,0)),'s',css);
    const poles=[];
    items.forEach((p,i)=>{const a=ctr+(i-(items.length-1)/2)*step,y=.5+(i%3)*1.3,pos=pol(a,ringR,y);
      const m=new T.Mesh(geom({s:'box',w:.9,h:.9,d:.9}),new T.MeshStandardMaterial({color:col,roughness:.4,metalness:.35}));m.position.set(pos[0],pos[1],pos[2]);m.rotation.y=rad(a);
      m.userData.pat=p.id;pick.push(m);root.add(m);patPos[p.id]=m.position.clone();patMesh[p.id]=m;poles.push(new T.Vector3(pos[0],0,pos[2]),new T.Vector3(pos[0],y,pos[2]));
      addLabel(p.sh,new T.Vector3(pos[0],y+.45,pos[2]),'t',css,()=>select({t:'pat',id:p.id}),patTech(p.id));labels[labels.length-1].pid=p.id;});
    root.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(poles),new T.LineBasicMaterial({color:col,transparent:true,opacity:.6})));
  });
  // arquitectura mixta: el segundo estilo se dibuja detrás, unido al principal
  let mixR=0;if(state.mix){const m2=STY[state.mix],e2=extent(m2),oz=-(ringR+e2.R+3);mixR=ringR+2*e2.R+5;
    root.add(buildStyle(m2,false,new T.Vector3(xs[0],0,oz),ink));addLabel('Combinado con: '+m2.nm,new T.Vector3(xs[0],e2.H+2.2,oz),'s',tok('--accent'));
    root.add(new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(xs[0],.3,0),new T.Vector3(xs[0],.3,oz)]),new T.LineBasicMaterial({color:new T.Color(tok('--accent'))})));}
  // capa de IA: pasarela, modelos y anillos de seguridad sobre el sistema
  const ai=state.need.ai,AL=aiLayers();
  if(ai!=='no'&&state.style!=='agentic'){
    const acc=new T.Color(tok('--accent')),accCss=tok('--accent'),segc=new T.Color(tok('--seg')),x0=xs[0],gy=y0+ex.H+4.6,go=()=>{state.rtab='ia';renderRTab();};
    const put=(g,col,x,y,z,label)=>{const m=new T.Mesh(g,new T.MeshStandardMaterial({color:col,roughness:.55}));m.position.set(x,y,z);m.userData.goto='ia';pick.push(m);root.add(m);
      if(label)addLabel(label,new T.Vector3(x,y+.7,z),'t',accCss,go,/^Modelo/.test(label)?[tk('llm',CLAI[state.tech.cl])]:/Pasarela|Herramientas/.test(label)?[tk(state.tech.be)]:[tk(state.tech.cl)]);return m;};
    put(new T.CylinderGeometry(1.9,1.9,.45,6),acc,x0,gy,0,'Pasarela de modelos');
    const ms=ai==='extract'?['Modelo rápido']:ai==='chat'?['Modelo intermedio','Modelo rápido']:['Modelo capaz','Modelo rápido'];
    ms.forEach((n,i)=>put(new T.SphereGeometry(i?.55:.8,24,16),acc,x0+(i-(ms.length-1)/2)*2.4,gy+2.1,0,n));
    if(ai==='chat')put(new T.CylinderGeometry(.7,.7,.9,32),ROLE.data.c,x0+5.2,gy,0,'Base vectorial');
    if(ai==='agent')put(new T.BoxGeometry(1.5,.8,1.1),ROLE.adapter.c,x0+5.2,gy,0,'Herramientas');
    if(ai==='extract')put(new T.BoxGeometry(1.5,.5,1.1),ROLE.bus.c,x0+5.2,gy,0,'Cola de trabajos');
    AL.forEach((l,i)=>{const t=new T.Mesh(new T.TorusGeometry(2.6+i*.38,.05,8,72),new T.MeshBasicMaterial({color:segc}));t.rotation.x=Math.PI/2;t.position.set(x0,gy,0);root.add(t);});
    addLabel(AL.length+' capas de seguridad de IA',new T.Vector3(x0-2.6-AL.length*.38,gy,0),'s',tok('--seg'));
    const ln=[new T.Vector3(x0,gy,0),new T.Vector3(x0,y0+ex.H,0)];if(ai!=='extract'||true)ln.push(new T.Vector3(x0,gy,0),new T.Vector3(x0+5.2,gy,0));
    ms.forEach((n,i)=>ln.push(new T.Vector3(x0,gy,0),new T.Vector3(x0+(i-(ms.length-1)/2)*2.4,gy+2.1,0)));
    root.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(ln),new T.LineBasicMaterial({color:acc})));
  }
  // sistema heredado: bloque fuera del anillo, unido por la capa anticorrupción
  const lg=state.need.legacy;
  if(lg!=='no'){const lr=ringR+4,lp=pol(225,lr,1.1),ap=pol(225,ringR-1.6,.6),goL=()=>{state.rtab='leg';renderRTab();};
    const lm=new T.Mesh(new T.BoxGeometry(3.4,2.2,2.6),new T.MeshStandardMaterial({color:0x6f6a60,roughness:.9}));lm.position.set(lp[0],lp[1],lp[2]);lm.rotation.y=rad(225);lm.userData.goto='leg';
    lm.add(new T.LineSegments(new T.EdgesGeometry(lm.geometry),new T.LineBasicMaterial({color:ink,transparent:true,opacity:.55})));pick.push(lm);root.add(lm);
    addLabel('Sistema heredado',new T.Vector3(lp[0],2.3,lp[2]),'',hx(0x6f6a60),goL);
    const hasAcl=A.has('acl'),lpts=[new T.Vector3(lp[0],.6,lp[2]),new T.Vector3(ap[0],.6,ap[2]),new T.Vector3(ap[0],.6,ap[2]),new T.Vector3(xs[0],.6,0)];
    if(hasAcl){const am=new T.Mesh(new T.BoxGeometry(1.8,1.2,.5),new T.MeshStandardMaterial({color:ROLE.port.c,roughness:.6}));am.position.set(ap[0],ap[1],ap[2]);am.rotation.y=rad(225);am.userData.goto='leg';pick.push(am);root.add(am);
      addLabel('Capa anticorrupción',new T.Vector3(ap[0],1.3,ap[2]),'',hx(ROLE.port.c),goL);}
    else addLabel('Sin frontera: acoplado',new T.Vector3(ap[0],.9,ap[2]),'s',tok('--bad'));
    root.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(lpts),new T.LineBasicMaterial({color:hasAcl?ink:new T.Color(tok('--bad'))})));}
  const key=state.style+'|'+floors+'|'+regions+'|'+any+'|'+(ai!=='no')+'|'+(lg!=='no')+'|'+state.mix;
  if(key!==fitKey){fitKey=key;fit(Math.max(mixR,lg!=='no'?ringR+6:any?ringR+2.5:ex.R+2),y0+ex.H+(ai!=='no'?6:0));}
  addGround();sunFit(xs[0],state.mix?-mixR/2:0,Math.max(mixR,ringR+3,regions===2?2*ex.R+6:0));shadowAll();
  sceneInfo={x:xs[0],y:y0+ex.H*.55,R:ringR,cr:Math.max(2.5,ex.R*.5)};if(state.flow)fxFlow();
  dirty=true;
}
let lastFit=[14,4];
function fit(R,H){if(R){lastFit=[R,H];}else{R=lastFit[0];H=lastFit[1];}
  const asp=camera.aspect||1;cam.t.set(0,H*.5,0);cam.r=Math.max(R*2.9,H*2.9)*Math.max(1,1.25/asp);dirty=true;}

/* ───────── Animaciones: flujo de datos y ataques ───────── */
function fxFlow(){if(!renderer)return;fx.flow.forEach(f=>root.remove(f.m));fx.flow=[];if(!state.flow)return;
  const col=new T.Color(tok('--accent'));
  flowSegs.forEach(s=>{for(let k=0;k<2;k++){const m=new T.Mesh(new T.SphereGeometry(.17,10,8),new T.MeshBasicMaterial({color:col}));root.add(m);fx.flow.push({m,a:s[0],b:s[1],t:Math.random()});}});dirty=true;}
// rotura de piezas cuando un ataque pasa: sacudida, inclinación, tinte rojo y fragmentos que saltan
function breakMesh(m,parent,list){const u=m.userData;if(u.brk)return;u.brk=.001;m.material.emissiveIntensity=1;u.y0=m.position.y;u.r0=[m.rotation.x,m.rotation.y,m.rotation.z];if(reduced)return;
  const wp=new T.Vector3();m.getWorldPosition(wp);parent.worldToLocal(wp);
  for(let i=0;i<10;i++){const d=new T.Mesh(new T.BoxGeometry(.3,.3,.3),new T.MeshBasicMaterial({color:m.material.color.getHex()}));d.position.copy(wp);parent.add(d);
    list.push({m:d,v:new T.Vector3((Math.random()-.5)*8,3+Math.random()*5,(Math.random()-.5)*8),t:0});}}
function breakTick(m,dt){const u=m.userData;if(!u.brk||u.brk>=1.6)return false;u.brk+=dt;const k=Math.min(1,u.brk/1.2);
  m.material.emissive.setRGB(.8*Math.max(.4,1-k*.6),0,0);
  if(!reduced){m.position.y=u.y0-k*.35+(u.brk<.5?Math.sin(u.brk*70)*.08:0);m.rotation.z=u.r0[2]+k*.3;m.rotation.x=u.r0[0]+k*.14;}
  return true;}
function mendMesh(m){const u=m.userData;if(!u.brk)return;u.brk=0;m.position.y=u.y0;m.rotation.set(u.r0[0],u.r0[1],u.r0[2]);if(u.node){m.material.emissive.setHex(ROLE[u.node.r].c);m.material.emissiveIntensity=.05;}else m.material.emissive.setRGB(0,0,0);}
function debTick(list,parent,dt){for(let i=list.length-1;i>=0;i--){const q=list[i];q.t+=dt;q.v.y-=14*dt;q.m.position.addScaledVector(q.v,dt);q.m.rotation.x+=dt*6;q.m.rotation.z+=dt*4;
  if(q.t>1.6||q.m.position.y<-1){parent.remove(q.m);list.splice(i,1);}}return list.length>0;}
function runAttack(id){
  if(!renderer)return;
  const A=active(),x=attacks(A).find(v=>v.a.id===id);if(!x||!sceneInfo)return;rebuild(A);
  fx.parts.forEach(p=>root.remove(p.m));fx.parts=[];
  const defs=[...x.a.must,...x.a.also].filter(i=>A.has(i)&&patPos[i]),n=28,S=sceneInfo,frac=x.v===0?0:x.v===1?.3:defs.length?.75:1;
  const ctr=new T.Vector3(S.x,S.y,0);
  if(!fx.core){fx.core=new T.Mesh(new T.SphereGeometry(S.cr,24,16),new T.MeshBasicMaterial({color:0xe5484d,transparent:true,opacity:0,depthWrite:false}));fx.core.position.copy(ctr);root.add(fx.core);}
  const order=[...Array(n).keys()].sort(()=>Math.random()-.5);
  for(let i=0;i<n;i++){const pass=order[i]<Math.round(n*frac),a=new T.Vector3(...pol(Math.random()*360,S.R+11,3+Math.random()*7)),def=pass?null:defs.length?defs[Math.floor(Math.random()*defs.length)]:null;
    const b=pass?ctr.clone():def?patPos[def].clone():a.clone().lerp(ctr,.55);
    const m=new T.Mesh(new T.SphereGeometry(.3,10,8),new T.MeshBasicMaterial({color:0xe5484d}));m.visible=false;root.add(m);fx.parts.push({m,a,b,t:-i*.09,pass,def});}
  fx.tg=pick.filter(m=>m.userData.node&&['data','domain','app','adapter'].includes(m.userData.node.r)).sort((a,b)=>(b.userData.node.r==='data')-(a.userData.node.r==='data'));
  fx.bi=0;fx.nb=Math.min(fx.tg.length,[0,1,4][x.v]);fx.step=Math.max(1,Math.round(n*frac)/Math.max(1,fx.nb));
  fx.hits=0;fx.n=n;fx.cb=['Resiste','Daño limitado','Expuesto'][x.v]+': '+x.a.n;
  toast('Ataque en curso: '+x.a.n);view.scrollIntoView({block:'nearest'});dirty=true;}
function fxTick(dt){
  if(fx.flow.length){fx.flow.forEach(f=>{f.t=(f.t+dt*.45)%1;f.m.position.lerpVectors(f.a,f.b,f.t);});dirty=true;}
  if(fx.parts.length){dirty=true;
    fx.parts=fx.parts.filter(p=>{p.t+=dt*.55;if(p.t<0)return true;p.m.visible=true;
      if(p.t>=1){root.remove(p.m);if(p.pass){fx.hits++;fx.core.material.opacity=.6;if(fx.tg&&fx.bi<fx.nb&&fx.hits>=fx.bi*fx.step+1)breakMesh(fx.tg[fx.bi++],root,fx.deb);}else{if(p.def&&patMesh[p.def])patMesh[p.def].userData.pulse=1;}return false;}
      p.m.position.lerpVectors(p.a,p.b,p.t);if(!p.pass&&p.t>.85)p.m.material.color.set(0x30a46c);return true;});
    if(!fx.parts.length&&fx.cb){toast(`${fx.cb} · ${fx.hits} de ${fx.n} llegaron al núcleo`+(fx.bi?` · ${fx.bi} ${fx.bi===1?'pieza rota':'piezas rotas'}`:''));flash(fx.hits===0);fx.cb=null;}}
  if(fx.tg)fx.tg.forEach(m=>{if(breakTick(m,dt))dirty=true;});
  if(fx.deb.length){debTick(fx.deb,root,dt);dirty=true;}
  if(fx.core&&fx.core.material.opacity>0){fx.core.material.opacity=Math.max(0,fx.core.material.opacity-dt*.5);dirty=true;}
  if(fx.lzGoal){const g=fx.lzGoal,k=reduced?1:Math.min(1,dt*3.5);cam.t.lerp(g.t,k);cam.r+=(g.r-cam.r)*k;dirty=true;if(Math.abs(g.r-cam.r)<.05&&cam.t.distanceTo(g.t)<.05)fx.lzGoal=null;}
  if(fx.rq){const r=fx.rq;dirty=true;
    if(reduced)r.m.position.copy(r.b);
    else{r.t=(r.t+dt*(r.rt?.45:.6))%1;const back=r.rt&&r.t>=.5,k=r.rt?(back?2-r.t*2:r.t*2):Math.min(1,r.t*1.4);r.m.position.lerpVectors(r.a,r.b,k);r.m.material.color.copy(back?r.cb:r.ca);if(r.tm)r.tm.scale.setScalar(1+.12*Math.sin(r.t*Math.PI*2));}}
  for(const k in patMesh){const m=patMesh[k],u=m.userData;if(u.pulse>0){u.pulse=Math.max(0,u.pulse-dt*2);m.scale.setScalar(1+u.pulse*.9);dirty=true;}}
}

