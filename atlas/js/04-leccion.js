/* Atlas de Arquitectura · Lecciones paso a paso (recorrido de una petición) y su escena isométrica.
   Scripts clásicos que comparten el ámbito global; el orden de carga importa (ver atlas-arquitectura.html). */
'use strict';
/* ───────── Recorrido de una petición: adónde se va el tiempo ───────── */
// Modelo heurístico: viajes de ida y vuelta típicos (20 ms en la misma región, 160 ms entre continentes) y tiempos de trabajo habituales. No son mediciones.
function reqTrace(A,far,warm){
  const N=state.need,ss=[state.style,state.mix],dist=ss.some(x=>x&&STY[x]&&STY[x].fam==='dist'),sls=ss.includes('serverless'),
    cdn=A.has('cdn'),mr=A.has('multiregion'),O=far?(mr?25:160):20,E=15,term=cdn?E:O,hit=A.has('cache')&&!!warm,H=[];
  const add=(k,n,ms,ty,at,de,pat,alt)=>H.push({k,n,ms:Math.round(ms),ty,at,de,pat:pat&&A.has(pat)?pat:'',alt:(alt||[]).filter(id=>!A.has(id))});
  add('dns','Buscar la dirección',warm?0:far?30:20,'red','dns',warm?'El navegador aún recuerda la IP de la visita anterior: este tramo no cuesta nada.':'El navegador pregunta a un resolvedor DNS qué IP tiene tu dominio. La respuesta queda en caché unos minutos; por eso la segunda visita se lo ahorra.');
  add('con','Abrir la conexión',(warm?1:2)*term,'red',cdn?'cdn':'app',(warm?'Se reanuda la sesión TLS anterior: un solo viaje de ida y vuelta.':'TCP y TLS necesitan dos viajes de ida y vuelta antes de enviar un solo byte útil.')+` Cada viaje cuesta ${term} ms ${cdn?'hasta el nodo de la CDN más cercano.':far?(mr?'hasta la región más cercana.':'hasta tu servidor, al otro lado del océano.'):'hasta tu servidor.'}`,cdn?'cdn':far?'multiregion':'',far?['cdn','multiregion']:['cdn']);
  add('ida','Llevar la petición',cdn?E+O:O,'red','app',cdn?`La petición entra por el nodo de la CDN (${E} ms) y este la reenvía a tu servidor por una conexión que ya tenía abierta (${O} ms). El contenido dinámico no se libra del viaje al origen.`:`Ida y vuelta hasta tu servidor: ${O} ms. Es física: la luz en la fibra tarda unos 5 ms por cada 1.000 km, y ningún servidor más rápido lo recorta.`,far?'multiregion':'',far?['multiregion']:[]);
  if(A.has('waf'))add('waf','Pasar el WAF',2,'srv','waf','El cortafuegos de aplicación compara la petición con reglas de ataque conocidas antes de dejarla entrar.','waf');
  if(A.has('lb'))add('lb','Elegir instancia',1,'srv','lb','El balanceador elige una instancia sana y le pasa la petición.','lb');
  if(A.has('gateway'))add('gw','Cruzar la API Gateway',4,'srv','gateway','La puerta única valida el token, aplica límites de peticiones y enruta al servicio que toca.','gateway');
  if(sls&&!warm)add('cold','Arranque en frío',250,'srv','app','No había ninguna instancia caliente: la plataforma levanta una antes de atenderte. Pasa tras unos minutos sin tráfico, justo con los primeros usuarios del día. Es el precio de no pagar servidores ociosos.');
  add('app','Ejecutar tu código',15,'srv','app','El backend interpreta la petición, comprueba la sesión y aplica las reglas de negocio. Suele ser la parte más pequeña del total.');
  if(dist)add('svc','Llamadas entre servicios',3*(2+(A.has('mtls')?1.5:0)),'red','svc',`Tu estilo reparte el caso de uso entre servicios: tres llamadas internas por la red${A.has('mtls')?', cada una con su verificación mTLS':''}. En un monolito serían llamadas en memoria, casi gratis.`,'mtls');
  if(A.has('cache'))add('cache',hit?'Leer de la caché':'Consultar la caché',1,'srv','cache',hit?'Acierto: el dato estaba en memoria. Ni la base de datos ni lo que hay detrás se enteran de esta petición.':'Fallo: es la primera vez que alguien pide este dato y hay que ir a la base de datos. El siguiente lo encontrará aquí.','cache');
  if(!hit)add('db','Consultar la base de datos',12,'srv','db','Una consulta que usa un índice. Sin índice, o con millones de filas, este tramo pasa de milisegundos a segundos.'+(A.has('readrep')?' Las réplicas de lectura reparten la carga entre más nodos, pero no hacen más rápida una consulta suelta.':''),'',['cache']);
  if(N.legacy!=='no'&&!hit)add('leg','Esperar al sistema heredado',180,'srv','leg','Tu caso de uso le pide un dato al sistema viejo, que tarda lo que tarda. No controlas su latencia, solo cuánto dependes de ella.','',['cache']);
  if(N.ai!=='no'&&!(N.ai==='extract'&&A.has('queue')))add('ai','Esperar al modelo de IA',{chat:900,agent:4000,extract:1500}[N.ai],'srv','llm',{chat:'El modelo genera la respuesta palabra a palabra. Con streaming el usuario ve la primera en unos 300 ms, pero la respuesta completa tarda esto.',agent:'El agente piensa, llama a herramientas y vuelve a pensar: varios viajes al modelo encadenados mientras el usuario espera.',extract:'La extracción se hace mientras el usuario espera. Con una cola se haría aparte y la página respondería en cuanto recibe el documento.'}[N.ai],'',N.ai==='extract'?['queue']:[]);
  if(A.has('queue'))add('queue','Encolar lo lento',2,'srv','queue','Correos, facturas'+(N.ai==='extract'?' y la extracción con IA':'')+' se dejan en una cola y se hacen después: la respuesta no los espera.','queue');
  add('down','Descargar la página',(cdn?E:O)+10,'red','usr',cdn?`El HTML vuelve y los estilos, scripts e imágenes salen del nodo de la CDN, a ${E} ms.`:`El HTML vuelve y el navegador pide estilos, scripts e imágenes al mismo servidor: otro viaje de ${O} ms más unos 10 ms de transferencia.`,cdn?'cdn':'',['cdn']);
  const tot=H.reduce((a,h)=>a+h.ms,0),red=H.filter(h=>h.ty==='red').reduce((a,h)=>a+h.ms,0);
  return {H,tot,red,srv:tot-red};}
// umbrales clásicos de percepción: 0,1 s se siente inmediato, 1 s mantiene el hilo
const latWord=t=>t<=100?['se siente instantánea','ok']:t<=300?['fluida','ok']:t<=1000?['se nota la espera','warn']:['el usuario se distrae','bad'];
function latDelta(A,id,far,warm){const B=new Set(A);B.has(id)?B.delete(id):B.add(id);return reqTrace(B,far,warm).tot-reqTrace(A,far,warm).tot;}
/* ───────── Lecciones: catálogo y motor común ─────────
   Cada lección da sus pasos H (k, n, ms, ty 'red'|'srv', at = pieza, from?, de, msg?, pat?, alt?, c? contadores, brk? rompe la pieza),
   la tira de métricas, lo que se aprende y el resumen. El motor pinta panel, tira, puntos y escena isométrica. */
const RQST=['Consulta DNS','Conexión','Petición + servidor','Descarga','Total'],rqStage=k=>k==='dns'?0:k==='con'?1:k==='down'?3:2;
const CSTEPS=[
 {k:'c1',n:'Primera petición',ms:20,ty:'red',at:'app',msg:'GET /producto/42',de:'Alguien abre la ficha del producto 42. La petición viaja hasta tu servidor.'},
 {k:'c2',n:'Mirar en la caché',ms:1,ty:'srv',at:'cache',from:'app',msg:'¿producto:42? · no está',c:{miss:1},de:'Antes de molestar a la base de datos, el servidor pregunta a la caché, que vive en memoria. Es la primera vez que alguien pide este dato: fallo.'},
 {k:'c3',n:'Ir a la base de datos',ms:12,ty:'srv',at:'db',from:'app',msg:'SELECT … WHERE id = 42',c:{db:1},de:'Sin copia en memoria, toca la consulta completa. Con muchas filas o sin índice, este tramo pasa de milisegundos a segundos.'},
 {k:'c4',n:'Guardar una copia',ms:1,ty:'srv',at:'cache',from:'app',msg:'SET producto:42 · caduca en 60 s',de:'El servidor deja una copia en la caché con un tiempo de vida (TTL). Durante 60 segundos, quien lo pida lo tendrá sin pasar por la base de datos.'},
 {k:'c5',n:'Segunda petición',ms:20,ty:'red',at:'app',msg:'GET /producto/42',de:'Otra persona pide el mismo producto un momento después.'},
 {k:'c6',n:'Acierto',ms:1,ty:'srv',at:'cache',from:'app',msg:'¿producto:42? · está',c:{hit:1},de:'Esta vez la caché lo tiene: responde en 1 ms y la base de datos ni se entera. Con miles de lecturas del mismo dato, esto es lo que te deja crecer sin comprar más base de datos.'},
 {k:'c7',n:'Alguien cambia el precio',ms:12,ty:'srv',at:'db',from:'app',msg:'UPDATE precio = 19,90',c:{db:1},de:'Un administrador baja el precio en la base de datos. La caché no se entera: sigue guardando la copia con el precio anterior.'},
 {k:'c8',n:'Un dato viejo',ms:1,ty:'srv',at:'cache',from:'app',msg:'devuelve 24,90 · dato viejo',c:{hit:1,stale:1},pat:'cache',de:'Un cliente ve el precio antiguo hasta que caduque la copia. Es el sacrificio central de una caché: cambias frescura del dato por velocidad. Se acota con un TTL más corto o borrando la copia al escribir, y las dos cosas tienen coste.'},
 {k:'c9',n:'La caché se cae',ms:0,ty:'srv',at:'cache',from:'app',msg:'caché sin respuesta',brk:1,de:'Un nodo de caché se reinicia y pierde lo que tenía en memoria. Por sí solo no es grave: la caché es una copia, no la fuente de verdad.'},
 {k:'c10',n:'Avalancha sobre la base de datos',ms:480,ty:'srv',at:'db',from:'app',msg:'×50 consultas a la vez',c:{db:50},de:'Todas las peticiones que antes acertaban van a la vez a la base de datos, que se satura justo en el peor momento. Se mitiga dejando que una sola petición recargue cada dato y calentando la caché antes de abrir el tráfico.'}];
const LES={
 peticion:{t:'Cómo viaja una petición por tu sistema',sh:'Cómo viaja una petición',sub:'Sigue la carga de una página salto a salto y descubre adónde se va de verdad el tiempo.',min:10,niv:'Principiante',mis:'m10',cases:true,
  steps:A=>reqTrace(A,state.rq.far,state.rq.warm).H,
  strip:(H,upto,fin,s)=>{const st=[0,0,0,0],seen=[0,0,0,0];H.slice(0,upto).forEach(h=>{const g=rqStage(h.k);st[g]+=h.ms;seen[g]=1;});
    const cur=fin?4:rqStage(H[s].k),tot=st.reduce((a,b)=>a+b,0),V=latWord(H.reduce((a,h)=>a+h.ms,0));
    return RQST.map((l,i)=>({l,on:i===cur,v:i<4?(seen[i]?st[i]+' ms':'—'):tot+' ms',col:i===4&&fin?V[1]:''}));},
  learn:(H,n,mx)=>{const T2=state.rqTried||{};return [['Qué hace el DNS y por qué se guarda en caché',mx>=1],['Por qué abrir una conexión cuesta viajes de ida y vuelta',mx>=2],['El camino: navegador → servidor → datos → vuelta',mx>=n-1],['Adónde se va el tiempo de carga de una página',!!(prog.lec||{}).peticion],['Casos: un usuario lejano y una visita repetida',T2.far&&T2.warm]];},
  sum:(A,H)=>{const R=reqTrace(A,state.rq.far,state.rq.warm),V=latWord(R.tot),big=H.slice().sort((a,b)=>b.ms-a.ms)[0],mx=big.ms||1,c=[[0,0],[0,1],[1,0],[1,1]].map(([f,w])=>reqTrace(A,f,w).tot);
    return [`${R.tot} ms · ${V[0]}`,V[1],`<p>De ${R.tot} ms, <b>${R.red} ms</b> son espera en la red: ningún servidor más rápido los recorta. Se recortan acercando el sistema al usuario o haciendo menos viajes. El tramo más largo es «${big.n.toLowerCase()}» (${Math.round(big.ms/Math.max(1,R.tot)*100)} %).</p>
     <div class="tbl" style="grid-template-columns:minmax(0,1.3fr) minmax(50px,1fr) auto">${H.map(h=>`<span>${h.n}</span><span class="m2"><i class="${h.ty}" style="width:${Math.round(h.ms/mx*100)}%"></i></span><span class="v">${h.ms} ms</span>`).join('')}</div>
     <div class="tbl" style="grid-template-columns:auto 1fr 1fr"><span></span><span class="h">Primera visita</span><span class="h">Repetida</span><span class="h">Cerca</span><span class="v">${c[0]} ms</span><span class="v">${c[1]} ms</span><span class="h">En otro continente</span><span class="v">${c[2]} ms</span><span class="v">${c[3]} ms</span></div>`];},
  note:'Sale de tu diseño: activa o quita una opción y el recorrido cambia contigo. Cifras orientativas: viajes de ida y vuelta típicos (20 ms dentro de la misma región, 160 ms entre continentes) y tiempos de trabajo habituales. No son mediciones: el dato real sale de trazas distribuidas.'},
 cache:{t:'Qué hace una caché (y lo que cuesta)',sh:'Qué hace una caché',sub:'Pide el mismo dato dos veces, cámbialo y tumba la caché. Mira qué ganas y qué aceptas a cambio.',min:8,niv:'Principiante',mis:'m2',
  steps:()=>CSTEPS,
  strip:(H,upto,fin,s)=>{const c={hit:0,miss:0,db:0,stale:0};H.slice(0,upto).forEach(h=>{for(const k in h.c||{})c[k]+=h.c[k];});const ck=fin?{}:(H[s].c||{});
    return [['Aciertos','hit',''],['Fallos','miss',''],['Consultas a la BD','db',c.db>10?'bad':''],['Datos viejos','stale',c.stale?'warn':'']].map(([l,k,col])=>({l,v:String(c[k]),on:k in ck,col}))
      .concat({l:'Esta petición',v:fin?'—':(H[s].ms+' ms'),on:false,col:''});},
  learn:(H,n,mx)=>[['Qué es un acierto y un fallo',mx>=5],['Por qué la segunda vez es más rápida',mx>=6],['Qué es un dato viejo y para qué sirve el TTL',mx>=8],['Qué pasa cuando la caché se cae',mx>=9],['Qué ganas y qué cedes con una caché',!!(prog.lec||{}).cache]],
  sum:A=>['Copia rápida, dato con retraso','warn',`<p>La primera lectura costó 33 ms y pasó por la base de datos; la segunda, 21 ms, y la base de datos no trabajó. A cambio aceptaste un dato viejo durante el TTL y una pieza más que, al caer, empuja toda la carga sobre la base de datos.</p>
     <div class="tbl" style="grid-template-columns:auto minmax(0,1fr)"><span class="th g">Ganas</span><span>Latencia baja en lecturas repetidas y una base de datos descargada.</span><span class="th s">Cedes</span><span>Frescura del dato, una pieza más que operar y el riesgo de avalancha si se vacía.</span></div>
     <div class="tbl" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><span class="h">Cómo se acota</span><span class="h">Qué cuesta</span>
      <span>Borrar la copia al escribir (invalidación)</span><span>Más código y carreras entre escritura y lectura</span>
      <span>TTL más corto</span><span>Menos aciertos: más carga en la base de datos</span>
      <span>Una sola recarga por dato</span><span>Complejidad en el cliente de la caché</span></div>
     ${A.has('cache')?'<p>Tu diseño ya tiene caché. Revisa en Probar → Datos qué anomalías aceptas por ella.</p>':'<p><button class="btn ghost" data-tog="cache">Activar la caché en tu diseño</button></p>'}`],
  note:'Cifras orientativas de un caso típico (consulta con índice de 12 ms, memoria de 1 ms). No son mediciones de tu sistema.'}};
// Cuando cae la base de datos: los pasos dependen de si hay réplica, si es síncrona, si la conmutación es automática y si hay copias
function dbCase(A){return !(A.has('failover')||A.has('activo')||A.has('dbrep'))?'none':A.has('dbrep')?'sync':'async';}
function dbSteps(A){const c=dbCase(A),rep=c!=='none',sync=c==='sync',auto=A.has('failover')||A.has('activo'),hc=A.has('health'),bk=A.has('backup'),S=[],add=o=>S.push(o);
  add({k:'d1',n:'Un pedido nuevo',ms:20,ty:'red',at:'app',msg:'POST /pedido 1001',de:'Un cliente confirma un pedido. La petición llega a tu servidor.'});
  add({k:'d2',n:'Se guarda en la primaria',ms:5,ty:'srv',at:'db',from:'app',msg:'INSERT pedido 1001',c:{w:1},de:'La base de datos principal escribe el pedido en disco. Hasta aquí existe una sola copia.'});
  if(rep)add({k:'d3',n:sync?'Copia síncrona a la réplica':'Copia asíncrona a la réplica',ms:sync?4:0,ty:'red',at:'rep',from:'db',msg:sync?'¿tienes el 1001? · sí':'1001 · se copiará enseguida',pat:'dbrep',alt:sync?[]:['dbrep'],
    de:sync?'La primaria espera a que la réplica, en otra zona, confirme la escritura antes de responder al cliente. Cada escritura paga ese viaje extra, pero ninguna confirmada vive en un solo disco.':'La primaria responde al cliente enseguida y copia a la réplica después. Las escrituras son rápidas, pero la réplica va siempre unos milisegundos por detrás.'});
  else add({k:'d3',n:'Una sola copia',ms:0,ty:'srv',at:'db',msg:'sin réplica',alt:['failover','dbrep'],de:'Tu diseño no tiene réplica: todo lo confirmado vive en un único servidor. Es lo más barato y lo más simple de operar, mientras ese servidor aguante.'});
  add({k:'d4',n:'Llegan más pedidos',ms:10,ty:'srv',at:'db',from:'app',msg:'INSERT 1002 y 1003',c:{w:2,lag:c==='async'?2:0},
    de:c==='async'?'Se confirman dos pedidos más. La réplica todavía no los tiene: es el retraso de replicación, normalmente de milisegundos, a veces de segundos bajo carga.':'Se confirman dos pedidos más.'+(sync?' La réplica ya los tiene: cada confirmación esperó por ella.':'')});
  add({k:'d5',n:'La primaria cae',ms:0,ty:'srv',at:'db',from:'app',msg:'disco roto · sin respuesta',brk:1,de:'Se rompe el disco del servidor principal. Desde este momento, cada segundo cuenta como caída para tus usuarios.'});
  add({k:'d6',n:'Detectar la caída',ms:hc?15000:180000,ty:'srv',at:'app',from:'db',msg:hc?'3 comprobaciones fallidas':'llegan quejas de usuarios',down:1,pat:'health',alt:['health'],
    de:hc?'Las comprobaciones de salud fallan tres veces seguidas y salta la alarma en unos 15 segundos.':'Nada vigila la base de datos: te enteras cuando los usuarios se quejan, unos minutos después.'});
  if(rep){add({k:'d7',n:'Promover la réplica',ms:auto?30000:900000,ty:'srv',at:'rep',msg:auto?'réplica → nueva primaria':'cambio manual de configuración',down:1,pat:auto?(A.has('activo')?'activo':'failover'):'',alt:auto?[]:['failover'],
      de:auto?'La conmutación automática convierte la réplica en primaria y redirige el tráfico en unos 30 segundos.':'Hay réplica, pero nadie la promueve solo: la persona de guardia tiene que hacerlo a mano, con suerte en un cuarto de hora.'});
    add({k:'d8',n:'Volver a escribir',ms:20,ty:'red',at:'rep',from:'app',msg:'POST /pedido 1004',c:{w:1},de:'El servicio vuelve: los pedidos nuevos se escriben en la antigua réplica.'});
    add({k:'d9',n:sync?'Revisar los pedidos':'Faltan pedidos',ms:0,ty:'srv',at:'rep',msg:sync?'1002 y 1003 · están':'1002 y 1003 · no existen',c:sync?{}:{lost:2,lag:-2},
      de:sync?'Todo lo confirmado antes de la caída está en la nueva primaria: no se pierde nada. Lo pagaste en cada escritura, con algo más de latencia.':'Los dos pedidos que el cliente vio confirmados no llegaron a la réplica. Se han perdido, o hay que rescatarlos del disco roto. Es el precio de la copia asíncrona.'});}
  else{add({k:'d7',n:bk?'Restaurar la copia de anoche':'No hay copia',ms:bk?7200000:0,ty:'srv',at:'bkp',from:'db',msg:bk?'restaurando la copia de anoche':'nada que restaurar',down:1,pat:bk?'backup':'',alt:['backup','failover'],c:{lost:3},
      de:bk?'Sin réplica, toca montar un servidor nuevo y restaurar la última copia. Tardas horas y pierdes todo lo escrito desde esa copia.':'Sin réplica ni copias, los datos del disco roto se han ido. Es el peor caso: el negocio pierde su historial.'});
    add({k:'d8',n:'Volver a escribir',ms:20,ty:'red',at:'bkp',from:'app',msg:'POST /pedido 1004',c:{w:1},de:bk?'El servicio vuelve sobre el servidor restaurado, con un hueco en los datos.':'El servicio vuelve sobre una base de datos vacía.'});}
  return S;}
function dbCount(H,upto){const c={w:0,lag:0,lost:0,down:0};H.slice(0,upto).forEach(h=>{for(const k in h.c||{})c[k]+=h.c[k];if(h.down)c.down+=h.ms;});return c;}
LES.bd={t:'Cuando cae la base de datos',sh:'Cuando cae la base de datos',sub:'Rompe la base de datos principal y mira cuánto tardas en volver y cuántos pedidos pierdes. Sale de tu diseño.',min:10,niv:'Intermedio',mis:'m3',
  steps:A=>dbSteps(A),
  strip:(H,upto,fin,s)=>{const c=dbCount(H,upto),ck=fin?{}:(H[s].c||{});
    return [{l:'Pedidos confirmados',v:String(c.w),on:'w' in ck,col:''},{l:'Sin copiar en la réplica',v:String(c.lag),on:'lag' in ck,col:c.lag?'warn':''},{l:'Pedidos perdidos',v:String(c.lost),on:'lost' in ck,col:c.lost?'bad':''},
      {l:'Sin servicio',v:c.down?fms(c.down):'—',on:!fin&&!!H[s].down,col:c.down>600000?'bad':c.down?'warn':''},{l:'Esta operación',v:fin?'—':(H[s].ms?fms(H[s].ms):'—'),on:false,col:''}];},
  learn:(H,n,mx)=>[['Qué es una réplica y para qué sirve',mx>=2],['Copia síncrona frente a asíncrona',mx>=3],['RTO: cuánto tardas en volver',mx>=6],['RPO: cuántos datos pierdes',mx>=n-1],['Qué compras con cada opción y qué cedes',!!(prog.lec||{}).bd]],
  sum:A=>{const H=dbSteps(A),c=dbCount(H,H.length),cs=dbCase(A),bad=c.lost||c.down>600000;
    const row=id=>{const p=PID[id],on=A.has(id);return `<span><b>${p.nm}</b>${on?' · en tu diseño':''}</span><span>${p.sa}</span><span><button class="linkb" data-tog="${id}">${on?'Quitar':'Probar'}</button></span>`;};
    return [`RTO ${c.down?fms(c.down):'—'} · RPO ${c.lost?c.lost+' pedidos':'0'}`,bad?'bad':'ok',
     `<p>Con tu diseño (${{none:'sin réplica',async:'réplica asíncrona',sync:'réplica síncrona'}[cs]}) estuviste <b>${fms(c.down)}</b> sin servicio y perdiste <b>${c.lost?c.lost+' pedidos confirmados':'ningún pedido'}</b>. El RTO dice cuánto tardas en volver; el RPO, cuántos datos aceptas perder. Bajar cualquiera de los dos cuesta dinero, latencia o complejidad.</p>
     <div class="tbl" style="grid-template-columns:minmax(0,1fr) minmax(0,1.3fr) auto"><span class="h">Opción</span><span class="h">Qué cedes</span><span></span>${['dbrep','failover','health','backup'].map(row).join('')}</div>`];},
  ctlT:'Prueba otro diseño de datos',
  ctl:A=>{const cs=dbCase(A),b=(k,l)=>`<button type="button" data-dbc="${k}" aria-pressed="${cs===k}">${l}</button>`;
    return `<div class="choice">${b('none','Sin réplica')}${b('async','Réplica asíncrona')}${b('sync','Réplica síncrona')}</div><p class="sub">Cambia las opciones de tu diseño y la lección vuelve a empezar.</p>`;},
  note:'Tiempos orientativos de un caso típico (comprobaciones cada 5 s, conmutación automática en ~30 s, restauración de copia en ~2 h). Tus cifras reales salen de un simulacro de conmutación.'};
// Colas y picos: 2 instancias de 150 peticiones/s; la campaña pasa de 100/s a 1.000/s durante 3 minutos.
// El autoescalado tarda 90 s en sumar 6 instancias. Heurístico: órdenes de magnitud, no mediciones.
function qModel(A){const q=A.has('queue'),au=A.has('autoscale'),rl=A.has('backp'),base=100,peak=1000,dur=180,ta=90,c0=300,c1=1200,M={q,au,rl,base,peak,dur,ta,c0,c1,inst:au?8:2};
  if(q){M.err=0;M.lat=5;M.back=au?(peak-c0)*ta:(peak-c0)*dur;const left=au?Math.max(0,M.back-(c1-peak)*(dur-ta)):M.back;M.drain=Math.round(left/((au?c1:c0)-base));}
  else{const over=rl?peak-c0:peak-c0/2,t=au?ta:dur;M.err=over*t;M.lat=rl?50:30000;M.back=0;M.drain=0;}
  return M;}
const nfmt=n=>Math.round(n).toLocaleString('es');
function qCase(A){return A.has('queue')?'queue':A.has('backp')?'rl':'none';}
function qSteps(A){const M=qModel(A),S=[],add=o=>S.push(o),sn=(traf,cap,err,lat,back)=>({traf,cap,err,lat,back});
  add({k:'q1',n:'Un día normal',ms:50,ty:'red',at:'app',msg:'100 peticiones/s',snap:sn(100,300,0,50,0),de:'Tu tienda recibe 100 peticiones por segundo. Dos instancias aguantan 300: vas sobrado y cada respuesta tarda 50 ms.'});
  add({k:'q2',n:'Empieza la campaña',ms:50,ty:'red',at:'app',msg:'×10 · 1.000 peticiones/s',snap:sn(1000,300,0,50,0),de:'Marketing lanza la campaña y el tráfico se multiplica por diez durante tres minutos. Caben 300 por segundo; llegan 1.000. Lo que pase con las 700 de más lo decidiste antes, al diseñar.'});
  if(M.q){add({k:'q3',n:'Se encola el trabajo',ms:5,ty:'srv',at:'queue',from:'app',msg:'202 · pedido recibido',pat:'queue',snap:sn(1000,300,0,5,nfmt(700*30)),de:'El servidor no hace el trabajo en el momento: deja cada pedido en una cola y responde al instante «lo hemos recibido». Nadie recibe un error, pero el trabajo se acumula.'});
    add({k:'q4',n:'Los trabajadores procesan',ms:0,ty:'srv',at:'wrk',from:'queue',msg:`${M.au?'300 → 1.200':'300'} pedidos/s · cola creciendo`,pat:'autoscale',alt:['autoscale'],snap:sn(1000,M.au?1200:300,0,5,nfmt(M.back)),
      de:M.au?'Los trabajadores sacan pedidos a 300 por segundo. A los 90 s el autoescalado suma instancias y suben a 1.200: la cola deja de crecer y empieza a bajar.':`Los trabajadores sacan pedidos a 300 por segundo mientras entran 1.000. La cola llega a ${nfmt(M.back)} mensajes.`});
    add({k:'q5',n:'Se guardan los pedidos',ms:12,ty:'srv',at:'db',from:'wrk',msg:'escrituras a ritmo constante',snap:sn(1000,M.au?1200:300,0,5,nfmt(M.back)),de:'La base de datos recibe escrituras al ritmo de los trabajadores, no al del pico. Esa es la gran ventaja: la cola protege todo lo que hay detrás.'});
    add({k:'q6',n:'Fin del pico',ms:50,ty:'red',at:'app',msg:'vuelve a 100/s',snap:sn(100,M.au?1200:300,0,5,nfmt(M.au?Math.max(0,M.back-(1200-1000)*90):M.back)),de:'La campaña termina. La gente ya se fue, pero su trabajo sigue en la cola.'});
    add({k:'q7',n:'Vaciar la cola',ms:M.drain*1000,ty:'srv',at:'wrk',from:'queue',msg:`queda ${fms(M.drain*1000)} de trabajo`,snap:sn(100,M.au?1200:300,0,5,'0'),
      de:`Los trabajadores tardan ${fms(M.drain*1000)} en ponerse al día. Durante ese tiempo, el correo de confirmación llega tarde: el cliente vio «recibido» pero el pedido aún no está procesado. Es consistencia eventual, y obliga a que procesar dos veces el mismo mensaje no cobre dos veces (idempotencia).`});}
  else{if(M.rl)add({k:'q3',n:'El límite rechaza el exceso',ms:2,ty:'srv',at:'app',msg:'429 · inténtalo en un momento',pat:'backp',alt:['queue'],snap:sn(1000,300,nfmt(700*30),50,0),de:'El límite de peticiones deja pasar las 300 por segundo que caben y rechaza el resto al instante con un 429. Los que entran van rápido; los rechazados tienen que reintentar.'});
    else add({k:'q3',n:'El servidor se satura',ms:30000,ty:'srv',at:'app',msg:'700 peticiones/s de más',brk:1,alt:['backp','queue'],snap:sn(1000,150,nfmt(850*30),30000,0),de:'Sin nada que frene el exceso, el servidor acepta todo, se queda sin memoria ni hilos y rinde aún menos: de 300 baja a unas 150 por segundo. Todo el mundo espera hasta 30 s y la mayoría acaba en error.'});
    add({k:'q4',n:M.au?'Llegan más instancias':'Nadie ayuda',ms:M.au?90000:0,ty:'srv',at:'app',msg:M.au?'+6 instancias · a los 90 s':'siguen 2 instancias',fix:M.au?1:0,pat:'autoscale',alt:['autoscale'],snap:sn(1000,M.au?1200:M.rl?300:150,nfmt(M.err),M.au?50:M.lat,0),
      de:M.au?'El autoescalado detecta la carga y arranca instancias nuevas, pero tarda unos 90 s en tenerlas listas. Para entonces el pico ya hizo daño: sirve para cargas que crecen, no para golpes repentinos.':'No hay autoescalado: las mismas dos instancias aguantan todo el pico.'});
    add({k:'q5',n:M.rl||M.au?'La base de datos aguanta':'La base de datos se ahoga',ms:M.rl||M.au?12:30000,ty:'srv',at:'db',from:'app',msg:M.rl||M.au?'carga dentro de lo previsto':'conexiones agotadas',brk:M.rl||M.au?0:1,snap:sn(1000,M.au?1200:M.rl?300:150,nfmt(M.err),M.au?50:M.lat,0),
      de:M.rl||M.au?'Solo le llega lo que cabe, así que responde con normalidad.':'Cada petición que espera en el servidor tiene abierta una conexión a la base de datos. Se agotan, y el fallo se contagia a cualquier otra parte del sistema que use la misma base de datos.'});
    add({k:'q6',n:'Fin del pico',ms:50,ty:'red',at:'app',msg:'vuelve a 100/s',fix:1,snap:sn(100,M.au?1200:300,nfmt(M.err),50,0),de:`La campaña termina. Resultado: ${nfmt(M.err)} peticiones fallidas${M.rl?', pero rechazadas al momento y sin tirar nada':', y un rato de caída para todos'}.`});}
  return S;}
LES.pico={t:'Colas y picos de tráfico',sh:'Colas y picos de tráfico',sub:'Multiplica el tráfico por diez durante tres minutos y mira qué cede tu sistema: errores, espera o retraso.',min:10,niv:'Intermedio',mis:'m2',
  steps:A=>qSteps(A),
  strip:(H,upto,fin,s)=>{const sn=(fin?H[H.length-1]:H[s]).snap,M=qModel(active());
    return [{l:'Tráfico',v:nfmt(sn.traf)+'/s',on:false,col:sn.traf>sn.cap?'warn':''},{l:'Capacidad',v:nfmt(sn.cap)+'/s',on:false,col:sn.cap<sn.traf?'bad':''},
      {l:'Errores',v:String(sn.err||0),on:false,col:sn.err&&sn.err!=='0'?'bad':''},{l:'Respuesta',v:fms(sn.lat),on:false,col:sn.lat>1000?'bad':''},{l:'Pendiente en cola',v:M.q?String(sn.back):'—',on:false,col:M.q&&sn.back!=='0'&&sn.back!==0?'warn':''}];},
  learn:(H,n,mx)=>[['Qué pasa cuando llega más tráfico del que cabe',mx>=2],['Rechazar a tiempo frente a colapsar',mx>=3],['Por qué el autoescalado llega tarde a un pico',mx>=4],['Qué compra una cola y qué cuesta',mx>=n-1],['Elegir entre cola, límite y autoescalado',!!(prog.lec||{}).pico]],
  sum:A=>{const M=qModel(A),bad=M.err>0&&!M.rl;
    const row=id=>{const p=PID[id],on=A.has(id);return `<span><b>${p.nm}</b>${on?' · en tu diseño':''}</span><span>${p.sa}</span><span><button class="linkb" data-tog="${id}">${on?'Quitar':'Probar'}</button></span>`;};
    return [M.q?`0 errores · ${fms(M.drain*1000)} de retraso`:`${nfmt(M.err)} errores`,M.q?'warn':bad?'bad':'warn',
     `<p>${M.q?`Nadie vio un error y la base de datos trabajó a ritmo constante. A cambio, la cola llegó a ${nfmt(M.back)} mensajes y tardó ${fms(M.drain*1000)} en vaciarse: hubo clientes con «recibido» y sin confirmación durante ese rato.`:M.rl?`El límite rechazó ${nfmt(M.err)} peticiones al momento, pero el sistema siguió sano y los que entraron fueron atendidos en 50 ms.`:`El sistema colapsó: ${nfmt(M.err)} peticiones fallaron, las demás esperaron hasta 30 s y la base de datos se quedó sin conexiones.`} Usaste hasta ${M.inst} instancias.</p>
     <div class="tbl" style="grid-template-columns:minmax(0,1fr) minmax(0,1.3fr) auto"><span class="h">Opción</span><span class="h">Qué cedes</span><span></span>${['queue','backp','autoscale'].map(row).join('')}</div>
     <p class="sub">No hay respuesta única: un pago no puede esperar diez minutos en una cola, y un correo de bienvenida sí. Lo normal es combinar límite delante, cola para lo que admite retraso y autoescalado para la carga que crece despacio.</p>`];},
  ctlT:'Prueba otro diseño',
  ctl:A=>{const cs=qCase(A),b=(k,l)=>`<button type="button" data-qc="${k}" aria-pressed="${cs===k}">${l}</button>`,t=(id,l)=>`<button type="button" data-tog="${id}" aria-pressed="${A.has(id)}">${l}</button>`;
    return `<div class="choice">${b('none','Sin protección')}${b('rl','Límite de peticiones')}${b('queue','Cola')}</div><div class="choice">${t('autoscale','Autoescalado')}</div><p class="sub">Cambia las opciones de tu diseño y la lección vuelve a empezar.</p>`;},
  note:'Modelo orientativo: dos instancias de 150 peticiones/s, pico de 1.000/s durante 3 minutos, autoescalado listo a los 90 s. Las cifras reales salen de una prueba de carga.'};
// La red se parte: dos réplicas en zonas distintas y la última unidad de un producto. Tu decisión CAP (state.cons, la misma de Probar → Datos)
// decide si la zona aislada acepta la venta (conflicto) o la rechaza (error). Cierra con PACELC: sin partición, latencia o frescura.
function partSteps(A){const c=state.cons||'c',sync=A.has('dbrep'),S=[],add=o=>S.push(o);
  add({k:'p1',n:'Todo va bien',ms:20,ty:'red',at:'rA',from:'usr',msg:'stock del producto: 1',de:'Tu base de datos tiene dos réplicas, una en cada zona. Queda una sola unidad de un producto y las dos réplicas lo saben.'});
  add({k:'p2',n:'Las réplicas se hablan',ms:2,ty:'red',at:'rB',from:'rA',msg:'sincronizadas',de:'Cada cambio en una réplica viaja a la otra. Mientras la red funciona, las dos cuentan la misma historia.'});
  add({k:'p3',n:'La red se parte',ms:0,ty:'srv',at:'rB',from:'rA',msg:'sin conexión entre zonas',cut:1,de:'Se corta el enlace entre las dos zonas. Las dos réplicas siguen vivas y cada una atiende a sus clientes, pero ya no se ven. Una partición no es un «si pasa»: es un «cuándo».'});
  add({k:'p4',n:'Un cliente compra en la zona A',ms:5,ty:'srv',at:'rA',from:'usr',msg:'compra la última unidad',c:{ok:1},de:'La zona A tiene la réplica principal y acepta la venta. El stock en A pasa a 0; B no se entera.'});
  if(c==='a')add({k:'p5',n:'Otro cliente compra en la zona B',ms:5,ty:'srv',at:'rB',from:'usr2',msg:'también la compra',c:{ok:1,conf:1},de:'Cediste consistencia: B sigue aceptando escrituras para no dar errores. Para B todavía queda una unidad, así que la vende. Nadie vio un error… y has vendido dos veces la misma unidad.'});
  else add({k:'p5',n:'Otro cliente intenta comprar en la zona B',ms:5,ty:'srv',at:'rB',from:'usr2',msg:'503 · inténtalo en un momento',c:{rej:1},de:'Cediste disponibilidad: B está aislada y rechaza escrituras hasta que vuelva la red. Este cliente ve un error, pero nadie vende lo que no existe.'});
  add({k:'p6',n:'La red vuelve',ms:2,ty:'red',at:'rB',from:'rA',msg:'se intercambian los cambios',heal:1,de:'El enlace vuelve y las réplicas comparan lo que hicieron por separado.'});
  if(c==='a')add({k:'p7',n:'Reconciliar el conflicto',ms:0,ty:'srv',at:'rB',msg:'2 ventas · 1 unidad',de:'Hay dos ventas de una unidad. Con «gana la última escritura» se pierde una venta en silencio; si no, toca compensar: devolver el dinero a un cliente y pedir disculpas. Esa lógica de reconciliación es el coste real de ceder consistencia.'});
  else add({k:'p7',n:'Nada que reconciliar',ms:0,ty:'srv',at:'rB',msg:'stock: 0 en las dos',de:'Las réplicas coinciden: una venta y stock cero. Lo que pagaste fueron los minutos en que la zona B no pudo vender.'});
  add({k:'p8',n:'Sin partición, también eliges',ms:sync?4:0,ty:'red',at:'rB',from:'rA',msg:sync?'cada escritura espera a la otra zona · +4 ms':'B lee un dato de hace unos milisegundos',pat:'dbrep',alt:sync?[]:['dbrep'],
    de:'PACELC completa a CAP: cuando no hay partición sigues eligiendo entre latencia y consistencia. '+(sync?'Tu réplica es síncrona: cada escritura espera a la otra zona y nadie lee un dato viejo.':'Tu réplica es asíncrona: las escrituras son rápidas, pero una lectura en B puede ver un dato de hace unos milisegundos.')});
  return S;}
LES.red={t:'La red se parte',sh:'La red se parte',sub:'Corta la red entre dos réplicas y vende la última unidad en los dos lados. Tu decisión de CAP dice qué pasa.',min:10,niv:'Intermedio',mis:'m9',
  steps:A=>partSteps(A),
  strip:(H,upto,fin,s)=>{const c={ok:0,rej:0,conf:0};let cut=false;H.slice(0,upto).forEach(h=>{for(const k in h.c||{})c[k]+=h.c[k];if(h.cut)cut=true;if(h.heal)cut=false;});const ck=fin?{}:(H[s].c||{});
    return [{l:'Ventas aceptadas',v:String(c.ok),on:'ok' in ck,col:''},{l:'Rechazadas',v:String(c.rej),on:'rej' in ck,col:c.rej?'warn':''},{l:'Ventas en conflicto',v:String(c.conf),on:'conf' in ck,col:c.conf?'bad':''},
      {l:'Red entre zonas',v:cut?'partida':'conectada',on:false,col:cut?'bad':''},{l:'Tu decisión',v:(state.cons||'c')==='a'?'cedo consistencia':'cedo disponibilidad',on:false,col:''}];},
  learn:(H,n,mx)=>[['Qué es una partición de red',mx>=2],['Qué pasa si cedes disponibilidad',mx>=4&&(state.cons||'c')==='c'||!!(state.redTried||{}).c],['Qué pasa si cedes consistencia',mx>=4&&state.cons==='a'||!!(state.redTried||{}).a],['PACELC: latencia frente a consistencia sin partición',mx>=n-1],['Decidir por operación, no por sistema',!!(prog.lec||{}).red]],
  sum:A=>{const c=state.cons||'c',M=dataModel(A);
    return [c==='a'?'Sin errores · 1 venta en conflicto':'Sin conflictos · 1 venta rechazada',c==='a'?'bad':'warn',
     `<p>${CONS[c][1]}</p>
     <div class="tbl" style="grid-template-columns:minmax(0,.9fr) minmax(0,1fr) minmax(0,1fr)"><span class="h">Ante una partición</span><span class="h">Ganas</span><span class="h">Cedes</span>
       <span><b>Cedo disponibilidad</b>${c==='c'?' · tu decisión':''}</span><span>Nunca ves datos contradictorios ni vendes lo que no hay.</span><span>El lado aislado da errores hasta que vuelve la red.</span>
       <span><b>Cedo consistencia</b>${c==='a'?' · tu decisión':''}</span><span>Nadie ve un error.</span><span>Conflictos que hay que reconciliar o compensar, y escrituras descartadas.</span></div>
     <p>${M.rep?`Tu posición PACELC hoy: <b>${M.P}/${M.E}</b>.`:'Hoy tu diseño tiene un solo nodo de datos: CAP todavía no te pide nada, pero en cuanto añadas una réplica tendrás que decidirlo.'} No elijas para todo el sistema: un pago o un stock merecen ceder disponibilidad; un contador de visitas o un carrito pueden ceder consistencia.</p>`];},
  ctlT:'Tu decisión ante una partición',
  ctl:A=>`<div class="choice">${Object.keys(CONS).map(k=>`<button type="button" data-cons="${k}" aria-pressed="${(state.cons||'c')===k}">${CONS[k][0]}</button>`).join('')}</div>
    <div class="choice"><button type="button" data-tog="dbrep" aria-pressed="${A.has('dbrep')}">Réplica síncrona</button></div><p class="sub">Es la misma decisión que en Probar → Datos: cambiarla aquí la cambia allí.</p>`,
  note:'Caso simplificado de dos réplicas y una unidad de stock. Las bases de datos reales resuelven esto con quórum, líderes y relojes, pero la elección de fondo es la misma.'};
// Presupuesto de error: un mes de 30 días con tu objetivo de disponibilidad y tres incidentes cuyo coste en minutos depende del diseño.
// Minutos orientativos: despliegue malo 20 min (1 con despliegue gradual), base de datos 120 / 15 / 1, proveedor caído 30 / 5 / 0.
function sloModel(A){const t=TGT[state.req.d-1],bud=(1-t)*43200,bg=A.has('bluegreen'),fo=A.has('failover')||A.has('activo'),sy=A.has('dbrep'),ci=A.has('circuit'),dg=A.has('degrade');
  const dep=bg?1:20,db=fo?1:sy?15:120,pr=ci&&dg?0:ci?5:30,tot=dep+db+pr;return {t,bud,bg,fo,ci,dg,dep,db,pr,tot,left:bud-tot};}
function sloSteps(A){const M=sloModel(A),S=[],add=o=>S.push(o),pc=x=>String(+(x*100).toFixed(3)).replace('.',',')+' %';
  add({k:'s1',n:'Tu presupuesto del mes',ms:0,ty:'srv',at:'app',msg:`objetivo ${pc(M.t)} · ${mins(M.bud)} de caída`,used:0,
    de:`Prometiste ${pc(M.t)} de disponibilidad. No es una promesa de perfección: es un permiso para fallar ${mins(M.bud)} cada 30 días. Ese margen es tu presupuesto de error, y se gasta.`});
  add({k:'s2',n:'Día 3: un despliegue con un fallo',ms:M.dep*60000,ty:'srv',at:'ci',from:'app',msg:M.bg?'el 5 % lo ve · vuelta atrás sola':'todos lo ven · 20 min hasta revertir',used:M.dep,pat:'bluegreen',alt:['bluegreen'],
    de:M.bg?'La versión nueva solo recibe una parte del tráfico. Las métricas empeoran, el despliegue vuelve atrás solo y apenas se nota.':'La versión nueva llega a todos a la vez. Hasta que alguien se da cuenta y revierte pasan unos 20 minutos de errores.'});
  add({k:'s3',n:'Día 11: cae la base de datos',ms:M.db*60000,ty:'srv',at:'db',from:'app',msg:M.fo?'conmutación automática':M.db===15?'promoción manual':'restaurar copia',used:M.db,brk:1,pat:M.fo?(A.has('activo')?'activo':'failover'):'',alt:['failover'],
    de:M.fo?'La réplica toma el relevo sola en menos de un minuto.':M.db===15?'Hay réplica, pero alguien tiene que promoverla a mano.':'Sin réplica, toca restaurar la última copia: un par de horas.'});
  add({k:'s4',n:'Día 19: se cae el proveedor de pagos',ms:M.pr*60000,ty:'srv',at:'dep',from:'app',msg:M.ci&&M.dg?'pago diferido · nadie se queda colgado':M.ci?'cortacircuitos abierto':'hilos bloqueados esperando',used:M.pr,pat:'circuit',alt:['circuit','degrade'],
    de:M.ci&&M.dg?'El cortacircuitos deja de llamar al proveedor y el modo reducido acepta el pedido para cobrarlo después. Para el usuario no hay caída.':M.ci?'El cortacircuitos corta las llamadas y falla rápido: los pagos no van, pero el resto de la tienda sigue.':'Cada petición espera al proveedor hasta agotar el tiempo. Los hilos se llenan y cae la tienda entera, no solo el pago.'});
  const used=M.dep+M.db+M.pr,quick=used/M.bud>.5;
  add({k:'s5',n:'Día 24: salta la alarma de consumo',ms:0,ty:'srv',at:'app',msg:quick?`gastado el ${Math.round(used/M.bud*100)} %`:'consumo dentro de lo previsto',used:0,
    de:quick?'La alerta de consumo rápido avisa de que el presupuesto se está agotando antes de tiempo. La regla acordada: si se acaba, se congelan los despliegues de funciones y el equipo se dedica a la fiabilidad.':'El consumo va por debajo del ritmo previsto: el equipo puede seguir desplegando con normalidad.'});
  add({k:'s6',n:'Fin de mes',ms:0,ty:'srv',at:'usr',from:'app',msg:M.left>=0?`sobran ${mins(M.left)}`:`te pasaste ${mins(-M.left)}`,used:0,
    de:M.left>=0?'Cerraste el mes dentro del presupuesto. El margen que sobra no es un premio: es permiso para arriesgar más, desplegar más a menudo o probar fallos a propósito.':'Te pasaste del presupuesto: incumpliste lo prometido. Toca congelar funciones nuevas y pagar la deuda de fiabilidad antes de volver a acelerar.'});
  return S;}
LES.slo={t:'Presupuesto de error',sh:'Presupuesto de error',sub:'Pasa un mes con tu objetivo de disponibilidad y tres incidentes. Mira cuántos minutos gasta cada uno y qué decides cuando se acaban.',min:10,niv:'Intermedio',mis:'m3',
  steps:A=>sloSteps(A),
  strip:(H,upto,fin,s)=>{const M=sloModel(active()),u=H.slice(0,upto).reduce((a,h)=>a+(h.used||0),0),left=M.bud-u,cur=fin?0:(H[s].used||0);
    return [{l:'Objetivo',v:String(+(M.t*100).toFixed(3)).replace('.',',')+' %',on:false,col:''},{l:'Presupuesto',v:mins(M.bud),on:false,col:''},{l:'Gastado',v:u?mins(u):'0',on:!!cur,col:u>M.bud?'bad':u>M.bud/2?'warn':''},
      {l:'Queda',v:left>=0?mins(left):'−'+mins(-left),on:false,col:left<0?'bad':left<M.bud/2?'warn':'ok'},{l:'Este incidente',v:cur?mins(cur):'—',on:false,col:''}];},
  learn:(H,n,mx)=>[['Qué es un SLO y su presupuesto de error',mx>=1],['Cómo un despliegue gasta presupuesto',mx>=2],['Por qué la conmutación y el cortacircuitos ahorran minutos',mx>=4],['Qué hacer cuando el presupuesto se agota',mx>=n-1],['Usar el presupuesto para elegir entre velocidad y fiabilidad',!!(prog.lec||{}).slo]],
  sum:A=>{const M=sloModel(A),ok=M.left>=0;
    const row=id=>{const p=PID[id],on=A.has(id);return `<span><b>${p.nm}</b>${on?' · en tu diseño':''}</span><span>${p.sa}</span><span><button class="linkb" data-tog="${id}">${on?'Quitar':'Probar'}</button></span>`;};
    return [ok?`Te sobran ${mins(M.left)}`:`Te pasaste ${mins(-M.left)}`,ok?'ok':'bad',
     `<p>Gastaste ${mins(M.tot)} de ${mins(M.bud)}: despliegue ${mins(M.dep)}, base de datos ${mins(M.db)}, proveedor ${M.pr?mins(M.pr):'0'}. ${ok?'Ese margen se puede invertir en ir más rápido.':'Con este diseño, este objetivo no se sostiene: o bajas el objetivo o pagas más fiabilidad.'}</p>
     <div class="tbl" style="grid-template-columns:minmax(0,1fr) minmax(0,1.3fr) auto"><span class="h">Opción</span><span class="h">Qué cedes</span><span></span>${['bluegreen','failover','circuit','degrade'].map(row).join('')}</div>
     <p class="sub">Cada nueve de más divide el presupuesto entre diez. Antes de prometer un objetivo, pregunta cuánto cuesta de verdad una hora de caída: a veces el 99,9 % es la decisión correcta.</p>`];},
  ctlT:'Prueba otro objetivo y otro diseño',
  ctl:A=>`<div class="choice">${REQ.d.tk.map((x,i)=>`<button type="button" data-reqd="${i+1}" aria-pressed="${state.req.d===i+1}">${x}</button>`).join('')}</div>
    <div class="choice">${[['bluegreen','Despliegue gradual'],['failover','Conmutación automática'],['circuit','Cortacircuitos'],['degrade','Degradación']].map(([id,l])=>`<button type="button" data-tog="${id}" aria-pressed="${A.has(id)}">${l}</button>`).join('')}</div>
    <p class="sub">El objetivo es el mismo que en Requisitos: al cambiarlo se activan las opciones que suele pedir.</p>`,
  note:'Minutos orientativos de tres incidentes típicos en un mes. Tu presupuesto real sale de tus métricas: lo que cuenta es la disponibilidad que ven los usuarios.'};
/* ───────── Curso 02 · Seguridad ───────── */
// fila de la tabla «opción · qué cedes · probar/quitar» que usan los resúmenes
function optRows(A,ids){return ids.map(id=>{const p=PID[id],on=A.has(id);return `<span><b>${p.nm}</b>${on?' · en tu diseño':''}</span><span>${p.sa}</span><span><button class="linkb" data-tog="${id}">${on?'Quitar':'Probar'}</button></span>`;}).join('');}
const optTbl=(A,ids)=>`<div class="tbl" style="grid-template-columns:minmax(0,1fr) minmax(0,1.3fr) auto"><span class="h">Defensa</span><span class="h">Qué cedes</span><span></span>${optRows(A,ids)}</div>`;
const fdur=m=>m<60?mins(m):m<2880?Math.round(m/60)+' h':Math.round(m/1440)+' días';
const cnt=(H,upto)=>{const c={};H.slice(0,upto).forEach(h=>{for(const k in h.c||{})c[k]=(c[k]||0)+h.c[k];});return c;};
const defTog=(A,list)=>`<div class="choice">${list.map(([id,l])=>`<button type="button" data-tog="${id}" aria-pressed="${A.has(id)}">${l}</button>`).join('')}</div><p class="sub">Activa o quita defensas en tu diseño y mira qué cambia.</p>`;
// STRIDE: [letra, amenaza, defensa, pieza atacada, origen, mensaje, qué pasa]
const STRIDE=[['S','Suplantación','authn','app','atk','entra con la contraseña de otro','Alguien usa una contraseña robada para entrar como otro cliente.'],
 ['T','Manipulación','tls','app','atk','cambia el importe por el camino','Alguien en medio de la red altera el pedido mientras viaja.'],
 ['R','Repudio','audit','log','usr','«yo no hice ese pedido»','Un cliente niega haber hecho una compra. Sin un registro fiable, no puedes demostrar nada.'],
 ['I','Revelación de información','encrypt','db','atk','se lleva una copia del disco','Una copia de la base de datos acaba fuera: un disco viejo, una copia de seguridad mal guardada.'],
 ['D','Denegación de servicio','waf','app','atk','100.000 peticiones basura por segundo','Un ataque inunda la tienda de peticiones para tirarla.'],
 ['E','Elevación de privilegios','rbac','db','atk','un cliente usa la ruta de administración','Un usuario normal descubre una ruta de administración y la usa.']];
const strideOn=(A,d)=>A.has(d)||(d==='waf'&&A.has('backp'));
function strideSteps(A){return STRIDE.map(([l,n,d,at,from,msg,de],i)=>{const on=strideOn(A,d);
  return {k:'t'+i,n:`${l} · ${n}`,ms:0,ty:'srv',at,from,msg:`${msg} · ${on?'frenado':'pasa'}`,c:on?{cov:1}:{open:1},brk:on?0:1,tag:on?'Frenado':'Pasa',tagc:on?'ok':'bad',pat:d,alt:[d],de:de+(on?' Tu diseño lo frena.':' Tu diseño no lo frena: la pieza queda comprometida.')};});}
LES.stride={t:'Modela las amenazas de un pedido',sh:'Modela las amenazas (STRIDE)',sub:'Recorre las seis familias de amenazas de STRIDE sobre un pedido y mira cuáles frena tu diseño y cuáles no.',min:10,niv:'Intermedio',mis:'m4',
  steps:A=>strideSteps(A),
  strip:(H,upto,fin,s)=>{const c=cnt(H,upto),h=fin?null:H[s];
    return [{l:'Cubiertas',v:String(c.cov||0),on:!!(h&&h.c.cov),col:''},{l:'Abiertas',v:String(c.open||0),on:!!(h&&h.c.open),col:c.open?'bad':''},{l:'Amenaza',v:h?h.n.split(' · ')[1]:'—',on:false,col:''},
      {l:'Este paso',v:h?(h.c.cov?'frenado':'pasa'):'—',on:false,col:h?(h.c.cov?'ok':'bad'):''},{l:'Seguridad pedida',v:REQ.s.tk[state.req.s-1],on:false,col:''}];},
  learn:(H,n,mx)=>[['Qué es STRIDE y para qué sirve',mx>=1],['Suplantación y manipulación',mx>=2],['Repudio y revelación de información',mx>=4],['Denegación de servicio y elevación de privilegios',mx>=n-1],['Decidir qué amenazas cubrir y cuáles aceptar',!!(prog.lec||{}).stride]],
  sum:A=>{const ok=STRIDE.filter(x=>strideOn(A,x[2])).length;
    return [`${ok} de 6 cubiertas`,ok===6?'ok':ok>=4?'warn':'bad',
     `<p>STRIDE no es una nota: es una lista para no olvidarte de ninguna familia de amenazas. Cubrir las seis cuesta dinero y fricción; lo que importa es decidir cuáles cubres y dejar escrito por qué aceptas las demás.</p>
     <div class="tbl" style="grid-template-columns:auto minmax(0,1fr) minmax(0,1.2fr) auto"><span class="h"></span><span class="h">Amenaza y defensa</span><span class="h">Qué cedes con la defensa</span><span></span>
      ${STRIDE.map(([l,n,d])=>{const on=strideOn(A,d),p=PID[d];return `<span class="v" style="color:var(--${on?'ok':'bad'})"><b>${l}</b></span><span>${n}<br><small>${p.nm}${on?' · en tu diseño':''}</small></span><span>${p.sa}</span><span><button class="linkb" data-tog="${d}">${A.has(d)?'Quitar':'Probar'}</button></span>`;}).join('')}</div>`];},
  ctlT:'Defensas de tu diseño',ctl:A=>defTog(A,[['authn','MFA'],['tls','TLS'],['audit','Auditoría'],['encrypt','Cifrado en reposo'],['waf','WAF'],['rbac','Mínimo privilegio']]),
  note:'Cada amenaza se cubre aquí con una sola defensa típica. En la realidad se combinan varias y ninguna es total: STRIDE sirve para preguntar, no para certificar.'};
// Una clave filtrada: alcance según mínimo privilegio, exposición según auditoría y bóveda con rotación
function leakSteps(A){const sc=A.has('devsec'),rb=A.has('rbac'),au=A.has('audit'),va=A.has('secrets'),det=au?15:30240,rot=va?5:2880,S=[],add=o=>S.push(o);
  add({k:'k1',n:'Una clave en el repositorio',ms:0,ty:'red',at:'repo',from:'usr',msg:sc?'git push · rechazado: hay una clave':'git push · .env con la clave de producción',pat:'devsec',alt:['devsec'],
    de:sc?'El análisis de secretos del pipeline detecta la clave y bloquea la subida. Primera línea de defensa: funciona casi siempre.':'Alguien sube por error un archivo de configuración con la clave de la base de datos de producción.'});
  add({k:'k2',n:sc?'Se filtra por otro camino':'Un bot la encuentra',ms:0,ty:'red',at:'atk',from:'repo',msg:sc?'portátil robado con la clave':'escaneo automático · 4 minutos',c:{exp:1},
    de:sc?'Ninguna barrera es perfecta: la misma clave estaba en un portátil que alguien robó. Supón siempre que una clave acabará fuera.':'Hay bots que leen cada subida a repositorios públicos buscando claves. Tardan minutos.'});
  add({k:'k3',n:'Usa la clave',ms:0,ty:'srv',at:'db',from:'atk',msg:rb?'solo puede leer la tabla de informes':'acceso total a la base de datos',brk:1,pat:'rbac',alt:['rbac'],c:{reach:rb?1:9},
    de:rb?'La clave pertenece a una cuenta que solo lee informes. El atacante entra, pero se lleva poco: el mínimo privilegio limita el radio de explosión.':'La clave es de una cuenta con todos los permisos. El atacante puede leer, cambiar y borrar cualquier dato.'});
  add({k:'k4',n:'El cifrado en reposo no ayuda',ms:0,ty:'srv',at:'db',from:'atk',msg:'clave válida · lee los datos en claro',
    de:'El cifrado en reposo protege discos y copias robadas, no accesos con credenciales válidas: la base de datos descifra para quien tiene permiso. Conviene saber de qué protege cada defensa y de qué no.'});
  add({k:'k5',n:'Alguien se da cuenta',ms:det*60000,ty:'srv',at:'log',from:'db',msg:au?'alerta: acceso desde un país raro':'te avisa un cliente',pat:'audit',alt:['audit'],c:{det},
    de:au?'El registro de auditoría detecta un patrón de acceso anómalo y salta la alerta en unos 15 minutos.':'Nadie mira los accesos: te enteras cuando un cliente encuentra sus datos en internet, semanas después.'});
  add({k:'k6',n:'Rotar la clave',ms:rot*60000,ty:'srv',at:'vault',from:'log',msg:va?'nueva clave en la bóveda · 5 min':'la clave está copiada en 6 servicios',pat:'secrets',alt:['secrets'],c:{rot},fix:1,
    de:va?'La bóveda genera una clave nueva y los servicios la recogen solos. La vieja deja de valer en minutos.':'La clave está pegada en la configuración de seis servicios. Cambiarla exige tocar y redesplegar cada uno: dos días con la puerta abierta.'});
  return S;}
LES.secreto={t:'Una clave filtrada',sh:'Una clave filtrada',sub:'Una clave de producción acaba en el repositorio. Mira hasta dónde llega el atacante y cuánto tiempo tiene la puerta abierta.',min:8,niv:'Intermedio',mis:'m5',
  steps:A=>leakSteps(A),
  strip:(H,upto,fin,s)=>{const c=cnt(H,upto),A=active();
    return [{l:'Clave expuesta',v:c.exp?'sí':'no',on:false,col:c.exp?'bad':''},{l:'Alcance',v:c.reach?(c.reach>1?'toda la BD':'una tabla'):'—',on:false,col:c.reach>1?'bad':c.reach?'warn':''},
      {l:'Hasta detectar',v:c.det?fdur(c.det):'—',on:false,col:c.det>60?'bad':c.det?'warn':''},{l:'Hasta rotar',v:c.rot?fdur(c.rot):'—',on:false,col:c.rot>60?'bad':c.rot?'ok':''},
      {l:'Puerta abierta',v:c.det||c.rot?fdur((c.det||0)+(c.rot||0)):'—',on:false,col:(c.det||0)+(c.rot||0)>120?'bad':''}];},
  learn:(H,n,mx)=>[['Por qué una clave acabará fuera tarde o temprano',mx>=2],['Radio de explosión y mínimo privilegio',mx>=3],['De qué protege el cifrado en reposo y de qué no',mx>=4],['Detectar y rotar: el tiempo con la puerta abierta',mx>=n-1],['Defensa en profundidad',!!(prog.lec||{}).secreto]],
  sum:A=>{const au=A.has('audit'),va=A.has('secrets'),rb=A.has('rbac'),open=(au?15:30240)+(va?5:2880);
    return [`${fdur(open)} con la puerta abierta`,open>120?'bad':'ok',
     `<p>El atacante llegó a <b>${rb?'una tabla de informes':'toda la base de datos'}</b> y tuvo acceso durante <b>${fdur(open)}</b>. Ninguna defensa sola basta: el análisis del pipeline reduce las filtraciones, el mínimo privilegio limita el daño, la auditoría acorta el tiempo hasta enterarte y la bóveda acorta el tiempo hasta cerrar.</p>${optTbl(A,['devsec','rbac','audit','secrets'])}`];},
  ctlT:'Defensas de tu diseño',ctl:A=>defTog(A,[['devsec','Análisis en el pipeline'],['rbac','Mínimo privilegio'],['audit','Auditoría'],['secrets','Bóveda con rotación']]),
  note:'Tiempos orientativos: detección con alertas en ~15 min frente a semanas sin ellas; rotación con bóveda en minutos frente a días a mano.'};
// Movimiento lateral: el atacante ya está dentro; zero trust decide cuántos saltos consigue
function latSteps(A){const ds=A.has('devsec'),mt=A.has('mtls'),sg=A.has('segment'),rb=A.has('rbac'),au=A.has('audit'),S=[],add=o=>S.push(o);
  add({k:'v1',n:'Entra por una dependencia',ms:0,ty:'red',at:'svc',from:'atk',msg:ds?'fallo de día cero en una librería':'fallo conocido desde hace meses',brk:1,c:{in:1},pat:'devsec',alt:['devsec'],
    de:ds?'Tu pipeline parchea los fallos conocidos, pero este es nuevo: nadie lo conocía. El servicio de informes queda en manos del atacante. Hay que diseñar suponiendo que algo caerá.':'El servicio de informes usa una librería con un fallo publicado hace meses. Nadie la actualizó y el atacante entra.'});
  add({k:'v2',n:'Llama a la API interna',ms:0,ty:'red',at:'app',from:'svc',msg:mt?'rechazado · sin certificado válido':'aceptado · la red interna confía en todos',brk:mt?0:1,c:mt?{stop:1}:{hop:1},tag:mt?'Frenado':'Consigue',tagc:mt?'ok':'bad',pat:'mtls',alt:['mtls'],
    de:mt?'Con mTLS cada servicio demuestra quién es en cada llamada. El servicio de informes no tiene permiso para hablar con la API de pedidos: llamada rechazada.':'Dentro de la red, cualquier servicio puede llamar a cualquier otro. El atacante usa la API de pedidos como si fuera de la casa.'});
  add({k:'v3',n:'Busca la base de datos',ms:0,ty:'red',at:'db',from:'svc',msg:sg?'bloqueado · otra red':'conectado al puerto de la base de datos',brk:sg?0:1,c:sg?{stop:1}:{hop:1},tag:sg?'Frenado':'Consigue',tagc:sg?'ok':'bad',pat:'segment',alt:['segment'],
    de:sg?'La base de datos vive en una red aparte y solo acepta conexiones de la API. Desde el servicio de informes ni siquiera se ve.':'Todo está en la misma red plana: desde el servicio comprometido se llega directamente a la base de datos.'});
  add({k:'v4',n:'Prueba la cuenta del servicio',ms:0,ty:'srv',at:'db',from:'svc',msg:rb?'solo puede leer informes':'permisos de administrador',c:rb?{stop:1}:{hop:1},tag:rb?'Frenado':'Consigue',tagc:rb?'ok':'bad',pat:'rbac',alt:['rbac'],
    de:rb?'La cuenta del servicio solo lee la vista de informes. Aunque llegue, no puede tocar pedidos ni clientes.':'La cuenta del servicio se creó con permisos de administrador «para no tener problemas». Ahora el problema es otro.'});
  add({k:'v5',n:'Alguien se da cuenta',ms:(au?15:20160)*60000,ty:'srv',at:'log',from:'svc',msg:au?'tráfico interno raro · alerta':'nadie mira los registros',pat:'audit',alt:['audit'],
    de:au?'La auditoría detecta llamadas internas que nunca habían ocurrido y salta la alarma.':'Sin nadie mirando, el atacante tiene semanas para moverse a su ritmo.'});
  return S;}
LES.lateral={t:'Movimiento lateral',sh:'Movimiento lateral',sub:'Un atacante ya está dentro. Mira cuántos saltos consigue hasta los datos y qué lo frena.',min:8,niv:'Avanzado',mis:'m4',
  steps:A=>latSteps(A),
  strip:(H,upto,fin,s)=>{const c=cnt(H,upto),A=active(),last=H.slice(0,upto).filter(h=>h.c&&h.c.hop).pop();
    return [{l:'Piezas tomadas',v:String((c.in||0)+(c.hop||0)),on:false,col:(c.hop||0)?'bad':(c.in?'warn':'')},{l:'Saltos frenados',v:String(c.stop||0),on:false,col:c.stop?'ok':''},
      {l:'Hasta dónde llega',v:!c.in?'—':last?(last.at==='db'?'base de datos':'API interna'):'servicio de informes',on:false,col:last&&last.at==='db'?'bad':''},
      {l:'Detección',v:upto>=H.length?fdur(A.has('audit')?15:20160):'—',on:false,col:upto>=H.length&&!A.has('audit')?'bad':''},{l:'Este paso',v:fin?'—':H[s].c&&H[s].c.stop?'frenado':H[s].c&&H[s].c.hop?'consigue':'—',on:false,col:''}];},
  learn:(H,n,mx)=>[['Suponer que algo caerá',mx>=1],['mTLS: identidad en cada llamada',mx>=2],['Segmentación de red',mx>=3],['Mínimo privilegio para servicios',mx>=n-1],['Zero trust: qué compras y qué cuesta',!!(prog.lec||{}).lateral]],
  sum:A=>{const hops=['mtls','segment','rbac'].filter(id=>!A.has(id)).length;
    return [`${hops} de 3 saltos conseguidos`,hops===0?'ok':hops===1?'warn':'bad',
     `<p>${hops?`El atacante pasó de un servicio secundario a ${hops>=2?'tus datos':'otra pieza interna'}.`:'El atacante se quedó encerrado en el servicio de informes.'} Zero trust significa no fiarse de nada por estar «dentro»: cada llamada se identifica, cada red se separa y cada cuenta tiene lo justo. Cuesta latencia, certificados que rotar y más configuración que operar.</p>${optTbl(A,['mtls','segment','rbac','audit'])}`];},
  ctlT:'Defensas de tu diseño',ctl:A=>defTog(A,[['mtls','mTLS'],['segment','Segmentación'],['rbac','Mínimo privilegio'],['audit','Auditoría']]),
  note:'Recorrido simplificado de un ataque real. Los tiempos de detección son órdenes de magnitud habituales, no mediciones.'};
// cursos del índice
/* ───────── Lección «Docker o Kubernetes» (curso 03 · Operación) ─────────
   La misma tienda (web, API y trabajadores) en dos plataformas: una máquina con Docker Compose o un clúster
   gestionado de Kubernetes. state.dep elige el caso. La base de datos es un servicio gestionado aparte en los dos,
   para comparar solo la plataforma. Cifras orientativas (ver note), no mediciones. */
const DKN={aws:'ECS con Fargate o App Runner',gcp:'Cloud Run',azure:'Azure Container Apps'},DKK={aws:'EKS',gcp:'GKE',azure:'AKS'};
function dkModel(){const k8=state.dep==='k8s';
  return k8?{k8,maq:3,run:'6 pods',fall:0,move:5,deploy:0,peak:3,cost:210,parts:'10+'}
           :{k8,maq:1,run:'4 contenedores',fall:30,move:0,deploy:.3,peak:15,cost:40,parts:'3'};}
function dkSteps(){const M=dkModel(),S=[],add=o=>S.push(o),c=DKK[state.tech.cl]||'EKS';
  let bad=0;const sn=(maq,run,b)=>{bad+=b||0;return {maq,run,bad:+bad.toFixed(1),cost:M.cost,parts:M.parts};};
  add({k:'d1',n:'Empaquetar la aplicación',ms:90000,ty:'srv',at:'reg',from:'usr',msg:'docker build + push · tienda:1.4',tag:'Imagen',tagc:'esc',snap:sn(0,'—'),
    de:'Este paso es igual en los dos caminos. Un Dockerfile describe cómo se monta tu aplicación; <b>docker build</b> crea una imagen (tu código con todo lo que necesita para correr) y la subes a un registro. Una imagen en marcha es un contenedor. Lo importante: <b>Kubernetes también ejecuta contenedores</b>. No compiten: Docker hace la caja; la pregunta es quién la mueve.'});
  if(!M.k8){
    add({k:'d2',n:'Arrancar en una máquina',ms:20000,ty:'srv',at:'host',from:'reg',msg:'docker compose up -d',tag:'Arranque',tagc:'esc',snap:sn(1,'4 contenedores'),
      de:'Docker Compose lee un archivo <b>compose.yaml</b> de unas 40 líneas y arranca en una sola máquina cuatro contenedores: un proxy delante (Caddy o nginx), la web, la API y los trabajadores. Lo entiendes entero en una tarde, y si algo falla entras a la máquina y lo ves.'});
    add({k:'d3',n:'Llega el tráfico',ms:60,ty:'red',at:'host',from:'usr',also:['db'],msg:'GET /productos',snap:sn(1,'4 contenedores'),
      de:'El proxy recibe la petición y la pasa al contenedor que toca. Todo vive en la misma máquina: las llamadas entre contenedores son rapidísimas y no hay red que configurar. Los datos van a la base de datos gestionada, fuera de la máquina.'});
    add({k:'d4',n:'Se cae la máquina',ms:30*60000,ty:'srv',at:'host',brk:1,msg:'la máquina no responde',snap:sn(0,'0',30),
      de:'Falla el disco a las 3 de la mañana. <b>restart: always</b> relanza un contenedor si su proceso muere, pero no puede hacer nada si muere la máquina. Todo estaba en ella: la tienda entera cae hasta que alguien ve la alerta, crea otra máquina y la arranca. Media hora, si hay alguien de guardia.'});
    add({k:'d5',n:'Levantarla a mano',ms:0,ty:'srv',at:'host',from:'usr',fix:1,msg:'máquina nueva + docker compose up',tag:'Recuperación',snap:sn(1,'4 contenedores'),
      de:'Vuelve a funcionar, pero la recuperación dependió de una persona. Podrías poner dos máquinas y un balanceador… y entonces empiezas a construir tu propio orquestador, con scripts.'});
    add({k:'d6',n:'Versión nueva',ms:20000,ty:'srv',at:'host',from:'reg',msg:'docker compose up -d · se recrean',tag:'Despliegue',tagc:'warn',snap:sn(1,'4 contenedores',.3),
      de:'Compose para el contenedor viejo y arranca el nuevo: unos 20 s sin servicio en cada despliegue. Si la versión nueva falla, vuelves a la anterior a mano. Con un despliegue a la semana es asumible; con diez al día, no.'});
    add({k:'d7',n:'Pico de tráfico ×5',ms:15*60000,ty:'red',at:'host',from:'usr',msg:'CPU al 100 % · capacidad fija',tag:'Pico',tagc:'warn',snap:sn(1,'4 contenedores',15),
      de:'La capacidad es la de la máquina. Para crecer hay que cambiarla por una más grande, y eso pide reiniciarla: unos 15 minutos lenta y con errores. Puedes subir réplicas con <b>--scale</b>, pero siguen en la misma máquina.'});
  }else{
    add({k:'d2',n:'Declarar lo que quieres',ms:2000,ty:'srv',at:'cp',from:'usr',msg:'kubectl apply -f tienda/',tag:'Arranque',tagc:'esc',snap:sn(3,'—'),
      de:`No dices «arranca esto aquí»: declaras el estado que quieres («dos copias de cada servicio, con 512 MB cada una») en manifiestos YAML: Deployment, Service, Ingress, HPA, ConfigMap, Secret. El <b>plano de control</b> lo apunta y trabaja sin parar para que la realidad se parezca a lo declarado. En ${c} el plano de control lo opera tu nube.`});
    add({k:'d3',n:'El planificador reparte',ms:30000,ty:'srv',at:'n2',from:'cp',also:['n1','n3'],msg:'6 pods en 3 nodos',snap:sn(3,'6 pods'),
      de:'El planificador coloca seis <b>pods</b> (un pod envuelve uno o más contenedores) en tres nodos, separando las copias de un mismo servicio en máquinas distintas. Ya no eliges dónde corre cada cosa: lo decide él.'});
    add({k:'d4',n:'Llega el tráfico',ms:60,ty:'red',at:'ing',from:'usr',also:['db'],msg:'GET /productos → un pod sano',snap:sn(3,'6 pods'),
      de:'El Ingress recibe la petición y el Service la manda a un pod sano, esté en el nodo que esté. Solo entran en el reparto los pods que pasan su <b>sonda de disponibilidad</b> (readiness).'});
    add({k:'d5',n:'Se cae un nodo',ms:0,ty:'srv',at:'n2',brk:1,msg:'nodo 2 caído · sigue la otra copia',tag:'Fallo · sin caída',tagc:'bad',snap:sn(2,'4 pods'),
      de:'Falla el disco del nodo 2. Como cada servicio tenía otra copia en otro nodo, los usuarios no lo notan: el Service deja de mandar tráfico a los pods perdidos. Pero vas justo: si cae otro nodo ahora, sí hay corte.'});
    add({k:'d6',n:'Los pods se mudan',ms:5*60000,ty:'srv',at:'n3',from:'cp',msg:'pods del nodo 2 → nodos 1 y 3',tag:'Recuperación',snap:sn(2,'6 pods'),
      de:'Pasados unos 5 minutos (el plazo por defecto), el plano de control da el nodo por perdido y vuelve a crear sus pods en los otros dos. Nadie se despertó. El precio es que los nodos que quedan tienen que tener sitio libre: pagas capacidad de reserva.'});
    add({k:'d7',n:'Versión nueva',ms:0,ty:'srv',at:'n1',from:'cp',msg:'actualización gradual · un pod cada vez',tag:'Despliegue',tagc:'ok',snap:sn(2,'6 pods'),
      de:'Actualización gradual (rolling update): arranca un pod nuevo, espera a que pase su sonda y solo entonces retira uno viejo. Cero cortes. Si la versión nueva no pasa las sondas, el despliegue se detiene y vuelves atrás con <b>kubectl rollout undo</b>. Ojo: una sonda mal escrita reinicia pods sanos en bucle.'});
    add({k:'d8',n:'Pico de tráfico ×5',ms:4*60000,ty:'red',at:'n2',from:'cp',fix:1,msg:'HPA 6 → 15 pods · +1 nodo',tag:'Pico',tagc:'warn',snap:sn(3,'15 pods',3),
      de:'El autoescalado de pods (HPA) añade copias en cerca de un minuto. Cuando ya no caben, el autoescalado de nodos pide una máquina nueva, que tarda de 3 a 5 minutos: un rato lento, no una caída. Al bajar el pico, se retiran solas.'});
  }
  add({k:'d9',n:'La factura y el equipo',ms:0,ty:'srv',at:'usr',msg:M.k8?`≈ ${M.cost} USD/mes · 10+ conceptos`:`≈ ${M.cost} USD/mes · 3 archivos`,tag:'Coste',tagc:'warn',snap:sn(M.maq,M.k8?'6 pods':'4 contenedores'),
    de:M.k8?`Pagas el plano de control (en ${c}, unos 70 USD/mes), tres nodos en vez de una máquina y un balanceador: unos ${M.cost} USD/mes. Y sobre todo pagas en conocimiento: manifiestos, redes del clúster, permisos (RBAC), sondas, límites de recursos, y actualizar el clúster varias veces al año porque cada versión tiene soporte limitado. Hace falta alguien que lo domine.`
      :`Una máquina mediana: unos ${M.cost} USD/mes. Tres archivos que cualquiera del equipo entiende (Dockerfile, compose.yaml y la configuración de la máquina). El coste escondido es otro: cada caída y cada pico dependen de que una persona actúe.`});
  return S;}
LES.k8s={t:'Docker o Kubernetes',sh:'Docker o Kubernetes',sub:'Despliega la misma tienda en una máquina con Docker Compose y en un clúster de Kubernetes. Tira una máquina, publica una versión y manda un pico.',min:10,niv:'Intermedio',
  steps:()=>dkSteps(),
  // disposición propia: se ve la forma de cada plataforma, no una fila de piezas
  lay:()=>state.dep==='k8s'
    ?{P:{usr:[-9.5,.4],reg:[-6,-3.2],cp:[-2,-5.2],ing:[-2.4,1.4],n1:[2.4,-3.1],n2:[2.4,0],n3:[2.4,3.1],db:[6.8,0]},
      L:[['usr','reg'],['usr','cp'],['usr','ing'],['cp','n1'],['cp','n2'],['cp','n3'],['ing','n1'],['ing','n2'],['ing','n3'],['n1','db'],['n2','db'],['n3','db']]}
    :{P:{usr:[-7.5,1.6],reg:[-3.8,-2.2],host:[0.6,1],db:[5.2,-.8]},L:[['usr','reg'],['reg','host'],['usr','host'],['host','db']]},
  strip:(H,upto,fin,s)=>{const sn=(fin?H[H.length-1]:H[s]).snap;
    return [{l:'Máquinas',v:String(sn.maq),on:false,col:sn.maq===0?'bad':''},{l:'En marcha',v:sn.run,on:false,col:sn.run==='0'?'bad':''},
      {l:'Minutos malos',v:String(sn.bad).replace('.',','),on:false,col:sn.bad>=10?'bad':sn.bad>0?'warn':''},{l:'Coste / mes',v:'≈ '+sn.cost+' USD',on:false},{l:'Piezas que entender',v:sn.parts,on:false,col:sn.parts==='10+'?'warn':''}];},
  learn:(H,n,mx)=>[['Qué es una imagen y un contenedor',mx>=1],['Qué añade un orquestador',mx>=3],['Qué pasa cuando cae una máquina',mx>=5],['Desplegar sin cortar el servicio',mx>=n-2],
    ['Lo que cuesta Kubernetes: dinero y conocimiento',mx>=n],['Comparar los dos caminos',!!(state.depTried||{}).compose&&!!(state.depTried||{}).k8s]],
  sum:A=>{const M=dkModel(),c=DKK[state.tech.cl]||'EKS',mid=DKN[state.tech.cl]||DKN.aws,tm=state.need.team;
    const bad=M.fall+M.deploy+M.peak;
    const rec=tm==='s'?`Tu caso dice <b>equipo de 1 a 5</b>: Kubernetes probablemente te cueste más de lo que te da. Empieza con Compose o, si necesitas que se recupere solo, con un servicio de contenedores gestionado (${mid}).`
      :tm==='l'?`Tu caso dice <b>más de 20 personas</b>: con muchos equipos desplegando a la vez, Kubernetes (${c}) da un idioma común para desplegar, escalar y aislar. Ahí el coste se reparte.`
      :`Tu caso dice <b>equipo de 6 a 20</b>: zona gris. Lo habitual es un servicio de contenedores gestionado (${mid}): recuperación y despliegue gradual sin operar un clúster. Pasa a Kubernetes cuando sus límites te frenen.`;
    const r=(a,b,cc)=>`<span><b>${a}</b></span><span${!M.k8?' style="font-weight:600"':''}>${b}</span><span${M.k8?' style="font-weight:600"':''}>${cc}</span>`;
    return [`${String(bad).replace('.',',')} min malos · ≈ ${M.cost} USD/mes`,M.k8?'warn':bad>=10?'bad':'warn',
     `<p>${M.k8?`Con Kubernetes la tienda aguantó la caída de un nodo, el despliegue y el pico casi sin que nadie lo notara. Lo pagaste en dinero (unas cinco veces la factura) y, sobre todo, en conceptos que alguien del equipo tiene que dominar.`
       :`Con Compose todo es sencillo y barato, pero la máquina es un punto único de fallo: ${M.fall} minutos de caída, cortes en cada despliegue y un pico que no se puede absorber sin intervenir.`}</p>
     <div class="tbl" style="grid-template-columns:minmax(0,.9fr) minmax(0,1fr) minmax(0,1fr)"><span class="h"></span><span class="h">Docker Compose</span><span class="h">Kubernetes</span>
      ${r('Cae una máquina','Todo cae · ~30 min a mano','Sin corte si hay 2 copias · se reubica en ~5 min')}
      ${r('Desplegar','~20 s de corte','Gradual, sin corte · exige sondas bien hechas')}
      ${r('Pico ×5','Capacidad fija · ~15 min lenta','Pods en ~1 min, nodos en 3-5 min')}
      ${r('Coste / mes','≈ 40 USD','≈ 210 USD')}
      ${r('Qué hay que saber','Dockerfile y un YAML','Manifiestos, red, RBAC, sondas, actualizar el clúster')}
      ${r('Ganas','Sencillez y velocidad para empezar','Recuperación, despliegue y escalado automáticos')}
      ${r('Sacrificas','Disponibilidad: depende de una máquina y de una persona','Dinero, tiempo de aprendizaje y una plataforma más que operar')}</div>
     <p class="hintbox"><b>Nota del mentor.</b> ${rec}</p>
     <p class="sub">La opción del medio existe y se olvida: un servicio gestionado de contenedores (${mid}) usa las mismas imágenes, se recupera y despliega gradualmente, y no te obliga a operar un clúster. Cedes control fino y quedas más atado a tu nube.</p>`];},
  ctlT:'Elige la plataforma',
  ctl:()=>{const b=(k,l)=>`<button type="button" data-dk="${k}" aria-pressed="${state.dep===k}">${l}</button>`;
    return `<div class="choice">${b('compose','Docker Compose · una máquina')}${b('k8s','Kubernetes · clúster gestionado')}</div><p class="sub">Cambia de plataforma y la lección vuelve a empezar con la otra forma.</p>`;},
  note:'Modelo orientativo: una máquina mediana frente a un clúster gestionado de tres nodos; precios de lista aproximados sin descuentos; 5 min es el plazo por defecto de Kubernetes para reubicar los pods de un nodo perdido. Tiempos y costes reales dependen de tu nube y de tu carga: no son mediciones.'};

const COURSES=[{n:'01 · Fundamentos',ids:['peticion','cache','bd','pico','red','slo']},{n:'02 · Seguridad',ids:['stride','secreto','lateral']},{n:'03 · Operación',ids:['k8s']}];
const LESN=COURSES.flatMap(c=>c.ids),LES_SOON=[],lesCourse=id=>COURSES.find(c=>c.ids.includes(id))||COURSES[0];
const fms=ms=>ms<1000?ms+' ms':ms<60000?Math.round(ms/1000)+' s':ms<3600000?Math.round(ms/60000)+' min':String(+(ms/3600000).toFixed(1)).replace('.',',')+' h';
const les=()=>LES[state.les]||LES.peticion,lesSteps=A=>les().steps(A||active());
function renderRuta(A){
  const L=les(),q=state.rq,H=lesSteps(A),n=H.length;state.rqs=Math.max(0,Math.min(state.rqs,n));
  const s=state.rqs,fin=s===n,upto=fin?n:s+1,on=state.rtab==='ruta',li=LESN.indexOf(state.les),nxt=LESN[li+1];
  const guiado=on||state.rtab==='obra';document.body.classList.toggle('inruta',guiado);document.body.classList.toggle('enobra',state.rtab==='obra');$('rqtop').hidden=$('rqbot').hidden=!guiado;
  $('rqtop').innerHTML=L.strip(H,upto,fin,s).map(x=>`<div class="${x.on?'on':''}"><span>${x.l}</span><b${x.col?` style="color:var(--${x.col})"`:''}>${x.v}</b></div>`).join('');
  $('rqbot').innerHTML=`<div class="hd"><span>En esta lección</span><span>Paso ${s+1} de ${n+1}</span></div>
    <div class="dots" role="group" aria-label="Pasos de la lección">${H.map((h,i)=>`<button type="button" data-rqs="${i}" class="${i<s?'y':''}" ${i===s?'aria-current="step"':''} title="${h.n}">${i+1}</button>`).join('')}<button type="button" data-rqs="${n}" ${fin?'aria-current="step"':''} title="Resumen">Σ</button></div>
    <div class="cur">${fin?'Resumen':H[s].n}</div>
    <div class="lgd"><span><i style="background:var(--accent)"></i>petición</span><span><i style="background:var(--ok)"></i>respuesta</span><span><i class="hs"></i>conexión</span></div>`;
  const sw=(k,v,l)=>`<button type="button" data-rq="${k}:${v}" aria-pressed="${q[k]===v}">${l}</button>`;
  // cada opción que toca un paso enseña lo que se gana y lo que se cede; en «petición» además cuántos ms
  const box=(id,act)=>{const p=PID[id],d=L.cases?latDelta(A,id,q.far,q.warm):0;
    return `<div class="hintbox"><p><b>${p.nm}</b> ${L.cases?(act?(d>0?`te ahorra ${d} ms en este recorrido.`:'no cambia este recorrido.'):`recortaría ${-d} ms en total.`):(act?'está en tu diseño.':'no está en tu diseño.')}</p>${act||!L.cases?`<p><span class="th g">Ganas</span><br>${p.ga}</p>`:''}<p><span class="th s">${act?'Lo que estás cediendo':'Lo que cederías'}</span><br>${p.sa}</p><div><button class="linkb" data-tog="${id}">${act?'Quitarlo y ver la diferencia':'Probarlo'}</button></div></div>`;};
  let body;
  if(!fin){const h=H[s],A2=A||active(),pt=h.pat&&PID[h.pat];
    body=`<div class="stp"><span class="k">PASO ${s+1} / ${n+1}</span><span class="pill" style="color:var(--${h.tagc||(h.brk?'bad':h.ty==='red'?'esc':'disp')})">${h.tag?h.tag:h.brk?'Fallo':h.fix&&h.ms===0?'Recuperación':h.ty==='red'?'Red':'Trabajo'}${h.ms?' · +'+fms(h.ms):''}</span><h3>${h.n}</h3></div>
      <p>${h.de}</p>${pt?box(h.pat,A2.has(h.pat)):''}${(h.alt||[]).filter(id=>id!==h.pat&&!A2.has(id)&&(!L.cases||latDelta(A2,id,q.far,q.warm)<0)).map(id=>box(id,false)).join('')}`;}
  else{const S=L.sum(A||active(),H);
    body=`<div class="stp"><span class="k">PASO ${n+1} / ${n+1}</span><span class="pill" style="color:var(--${S[1]})">${S[0]}</span><h3>Resumen</h3></div>${S[2]}
     ${nxt?`<p><button class="btn" data-les="${nxt}">Siguiente lección: ${LES[nxt].sh} →</button></p>`:''}`;}
  const mm=L.mis&&MIS.find(m=>m.id===L.mis);
  $('pane-ruta').innerHTML=`<div class="lzh"><div class="lzt"><span class="th">${lesCourse(state.les).n} · lección ${lesCourse(state.les).ids.indexOf(state.les)+1} de ${lesCourse(state.les).ids.length}</span><button class="linkb" data-free="1">Salir al modo libre</button></div><h2>${L.t}</h2><p class="sub">${L.sub}</p><div class="chips"><span>${L.min} min</span><span>${L.niv}</span><span>${n+1} pasos</span></div></div>
   <div class="mis act">${body}
     <div class="rqnav"><button class="btn ghost" data-rqs="${s-1}" ${s?'':'disabled'}>← Atrás</button>${fin?'<button class="btn ghost" data-rqs="0">Repetir</button>':`<button class="btn" data-rqs="${s+1}">Siguiente: ${s+1<n?H[s+1].n:'Resumen'} →</button>`}</div>
     <div class="keys"><kbd>←</kbd> <kbd>→</kbd> paso</div></div>
   <div class="tgrp"><div class="th">Aprenderás</div><ul class="learn">${L.learn(H,n,state.rqMax||0).map(l=>`<li class="${l[1]?'y':''}">${l[0]}</li>`).join('')}</ul></div>
   ${L.cases?`<div class="tgrp"><div class="th">Prueba otros casos</div><div class="choice">${sw('far',0,'Usuario cerca')}${sw('far',1,'En otro continente')}</div><div class="choice">${sw('warm',0,'Primera visita')}${sw('warm',1,'Visita repetida')}</div></div>`:''}
   ${L.ctl?`<div class="tgrp"><div class="th">${L.ctlT||'Prueba otros casos'}</div>${L.ctl(A||active())}</div>`:''}
   <p class="note">${L.note}</p>
   ${mm&&!prog.done[mm.id]&&state.mis!==mm.id?`<p class="hintbox">Ponlo a prueba en la misión «${mm.t}». <button class="linkb" data-mis="${mm.id}">Empezarla</button></p>`:''}`;}
// el sonido de un paso dice qué ocurre: algo se rompe, se repara, una defensa frena, viaja por la red o trabaja un servidor
const rqSnd=(h,fin)=>fin?'done':!h?'step':h.brk?'crash':h.fix?'chime':h.tagc==='ok'?'ting':h.tagc==='bad'?'fail':h.ty==='red'?'whoosh':'tock';
function rqGo(i){const A=active(),H=lesSteps(A),n=H.length,prev=state.rqs;state.rqs=Math.max(0,Math.min(n,i));state.rqMax=Math.max(state.rqMax||0,state.rqs);
  if(state.rqs!==prev)snd(rqSnd(H[state.rqs],state.rqs===n));
  if(state.rqs===n){const P=prog.lec=prog.lec||{},first=!P[state.les];P[state.les]=1;if(state.les==='peticion')state.rqSeen=true;
    if(first){saveProg();toast('Lección completada: '+les().sh+' · +50 XP');}if(first||state.les==='peticion'){update();return;}}
  renderRuta(A);rqAnim();}
function lesOpen(id){state.les=LES[id]?id:'peticion';state.rqs=0;state.rqMax=0;state.rtab='ruta';state.tab='lec';update();const p=$('rpanel');if(p)p.scrollTop=0;}
// paquete que viaja por la maqueta: de la pieza del paso anterior a la de este; en los tramos de red, ida y vuelta
function rqMesh(at){if(fx.lz)return fx.lz.M[at]||null;if(patMesh[at])return patMesh[at];
  if(at==='leg'||at==='llm'){const g=at==='leg'?'leg':'ia';return pick.find(x=>x.userData.goto===g)||null;}
  const N=pick.filter(x=>x.userData.node),by=r=>N.filter(x=>x.userData.node.r===r);
  if(at==='usr'||at==='dns'){const e=by('ext');return e.find(x=>/usuari|client|naveg/i.test(x.userData.node.label||''))||e[0]||null;}
  if(at==='db')return by('data')[0]||null;
  const ap=by('app').concat(by('domain'),by('adapter'));return (at==='svc'&&ap[1])||ap[0]||null;}
function rqPos(at){if(fx.lz){const p=fx.lz.P[at];return p?p.clone():new T.Vector3();}const m=rqMesh(at),v=new T.Vector3();if(m){m.getWorldPosition(v);return v;}return sceneInfo?new T.Vector3(sceneInfo.x,sceneInfo.y,0):v;}
/* Escena de la lección: solo las piezas por las que pasa la petición, en isométrica y quieta, como una lámina */
const LZ={usr:['tú','ext'],dns:['DNS · resolvedor','domain'],cdn:['CDN · nodo cercano','port'],waf:['WAF','bus'],lb:['Balanceador','port'],gateway:['API Gateway','port'],app:['Servidor web','app'],svc:['Otros servicios','app'],cache:['Caché','data'],rep:['Réplica · otra zona','data'],wrk:['Trabajadores','app'],rA:['Réplica · zona A','data'],rB:['Réplica · zona B','data'],usr2:['otro cliente','ext'],atk:['Atacante','bus'],repo:['Repositorio','infra'],log:['Auditoría · SIEM','infra'],vault:['Bóveda de secretos','port'],ci:['Despliegue','infra'],dep:['Proveedor de pagos','ext'],bkp:['Copia de seguridad','infra'],db:['Base de datos','data'],leg:['Sistema heredado','infra'],llm:['Modelo de IA','domain'],queue:['Cola','bus'],reg:['Registro de imágenes','infra'],host:['Máquina · Docker Compose','app'],cp:['Plano de control','domain'],ing:['Ingress','port'],n1:['Nodo 1','app'],n2:['Nodo 2','app'],n3:['Nodo 3','app']};
const LZMSG={dns:'¿dónde está tu dominio?',con:'handshake TCP + TLS',ida:'GET /productos',waf:'¿viene limpia?',lb:'a una instancia sana',gw:'token y límites',cold:'levantando instancia…',app:'ejecuta el caso de uso',svc:'3 llamadas internas',cache:'¿está en memoria?',db:'SELECT … WHERE id = ?',leg:'esperando al sistema viejo',ai:'generando la respuesta',queue:'el correo, a la cola',down:'página lista'};
// qué pieza del kit representa cada elemento de LZ
const LZK=at=>at==='usr'||at==='usr2'?'portatil':['db','rep','rA','rB'].includes(at)?'almacen':at==='cache'?'cache':at==='llm'?'modelo':at==='queue'?'cola'
  :['bkp','ci','repo','log','reg'].includes(at)?'archivo':at==='cp'?'control':at==='host'||/^n[1-3]$/.test(at)?'maquina':'servidor';
function lzKit(at,p,col,pc,role){const g=new T.Group(),mt=MET[role]||[.3,.45];g.position.copy(p);
  g.add(kitPiece('pedestal',{Pedestal:m=>m.color.copy(pc)}));
  const body=kitPiece(LZK(at),{Cuerpo:m=>{m.color.setHex(col);m.metalness=mt[0];m.roughness=mt[1];}});g.add(body);
  // encima de la máquina van contenedores (Compose) y encima de cada nodo, pods (Kubernetes)
  if(LZK(at)==='maquina'){const k8=at!=='host',n=k8?2:3;
    for(let i=0;i<n;i++){const c=kitPiece(k8?'pod':'contenedor',{Cuerpo:m=>m.color.setHex([0xc9a043,0x7f9a8a,0xa86b4a][i%3])});c.position.set((i-(n-1)/2)*(k8?.9:.68),.535,0);body.add(c);}}
  root.add(g);return {g,body};}
function lzPiece(at,p,col,ink,pc,role){if(KIT.ready)return lzKit(at,p,col,pc,role);const g=new T.Group();g.position.copy(p);const mt=MET[role]||[.3,.45];
  const mk=(ge,c,y,metal)=>{const m=new T.Mesh(ge,new T.MeshStandardMaterial({color:c,metalness:metal?mt[0]:.05,roughness:metal?mt[1]:.7,envMapIntensity:.7}));m.position.y=y;
    m.add(new T.LineSegments(new T.EdgesGeometry(ge,35),new T.LineBasicMaterial({color:ink,transparent:true,opacity:.18})));g.add(m);return m;};
  const gold=new T.MeshStandardMaterial({color:0xb8955a,metalness:.85,roughness:.25}),ring=(r,y)=>{const t=new T.Mesh(new T.TorusGeometry(r,.04,8,48),gold);t.rotation.x=Math.PI/2;t.position.y=y;g.add(t);};
  mk(bevel(ngon(6,1.6,-Math.PI/2),.22,.06),pc,.11,false);let body;
  if(at==='usr'||at==='usr2'){body=mk(bevel(rrect(1.96,1.26,.1),.14,.05),0xb9b2a3,.3,true);const sc=mk(bevel(rrect(1.9,.04,.02),1.3,.02),0x3a3024,.95,false);sc.position.z=-.68;sc.rotation.x=-.22;
    const gl=new T.Mesh(new T.PlaneGeometry(1.7,1.1),new T.MeshStandardMaterial({color:0xfff2cc,emissive:0xfff2cc,emissiveIntensity:.35,roughness:.3}));gl.position.z=.045;sc.add(gl);}
  else if(at==='db'||at==='cache'||at==='rep'||at==='rA'||at==='rB'){const h=at==='cache'?.8:1.3,y=at==='cache'?.62:.87;body=mk(lathe(.95,h,.1),col,y,true);ring(.96,y-h*.22);ring(.96,y+h*.22);}
  else if(at==='host'||/^n[1-3]$/.test(at)){body=mk(bevel(rrect(2.3,1.7,.14),.32,.06),col,.28,true);const k8=at!=='host',n=k8?2:3;
    for(let i=0;i<n;i++){const c=mk(k8?bevel(ngon(6,.34,-Math.PI/2),.5,.05):bevel(rrect(.55,.55,.06),.5,.05),[0xc9a043,0x7f9a8a,0xa86b4a][i%3],.62,false);c.position.x=(i-(n-1)/2)*(k8?.9:.68);}}
  else if(at==='llm'){body=mk(new T.SphereGeometry(.85,32,20),col,1.05,true);ring(1.05,1.05);}
  else if(at==='queue'||at==='bkp'||at==='ci'||at==='repo'||at==='log'||at==='reg'){body=mk(bevel(rrect(1.8,.8,.12),.6,.08),col,.52,true);}
  else{body=mk(bevel(ngon(6,1.0,-Math.PI/2),.95,.1),col,.7,true);
    const band=new T.Mesh(bevel(ngon(6,1.06,-Math.PI/2),.07,.02),gold);band.position.y=.7;g.add(band);
    const led=new T.Mesh(new T.SphereGeometry(.07,12,8),new T.MeshStandardMaterial({color:0x6fd3a8,emissive:0x6fd3a8,emissiveIntensity:1}));led.position.set(0,.95,.92);g.add(led);}
  root.add(g);return {g,body};}
function lzBuild(A){const H=lesSteps(A),lay=les().lay?les().lay(A):null,ord=[{at:'usr',i:0}];
  // también las piezas de origen (el atacante solo aparece como «from»)
  H.forEach((h,i)=>{[h.from,h.at,...(h.also||[])].forEach(x=>{if(x&&!ord.find(o=>o.at===x))ord.push({at:x,i});});});
  const N=ord.length,sp=4.4,ink=new T.Color(tok('--ink')),line=new T.Color(tok('--line')),pc=new T.Color(tok('--raise')),P={},M={};
  const grid=new T.GridHelper(160,80,line,line);grid.material.transparent=true;grid.material.opacity=.5;grid.position.y=-.02;root.add(grid);
  const dash=(a,b)=>{const l=new T.Line(new T.BufferGeometry().setFromPoints([a.clone().setY(.25),b.clone().setY(.25)]),new T.LineDashedMaterial({color:ink,dashSize:.35,gapSize:.25,transparent:true,opacity:.45}));l.computeLineDistances();root.add(l);return l;},Q={};
  const items=ord.map((o,k)=>{const lp=lay&&lay.P[o.at],p=lp?new T.Vector3(lp[0],0,lp[1]):new T.Vector3((k-(N-1)/2)*sp,0,k%2?-1.8:1.8);Q[o.at]=p;const z=LZ[o.at]||[o.at,'app'],pz=lzPiece(o.at,p,ROLE[z[1]].c,ink,pc,z[1]);
    const ln=k&&!lay?dash(Q[ord[k-1].at],p):null;
    P[o.at]=p.clone().add(new T.Vector3(0,1,0));M[o.at]=pz.body;
    addLabel(z[0],p.clone().add(new T.Vector3(0,2.2,0)),'lz',hx(ROLE[z[1]].c));
    return {i:o.i,at:o.at,objs:[pz.g].concat(ln?[ln]:[]),lb:labels[labels.length-1]};});
  // con disposición propia, las líneas son las de lay.L y cada una se ve cuando se ven sus dos extremos
  const lines=lay?lay.L.filter(([a,b])=>Q[a]&&Q[b]).map(([a,b])=>({a,b,ln:dash(Q[a],Q[b])})):[];
  fx.lz={P,M,items,lines};
  const ext=lay?Math.max(...Object.values(Q).map(p=>Math.max(Math.abs(p.x),Math.abs(p.z))))+2.5:(N-1)*sp/2+2.5;
  const key='lz'+N+(lay?state.les+state.dep:'');if(fitKey!==key){fitKey=key;cam.th=.62;cam.ph=.98;fit(ext,2.5);}
  addGround();sunFit(0,0,ext+1.5);shadowAll();
  sceneInfo={x:0,y:1,R:ext-.5,cr:2};dirty=true;}
// las piezas aparecen cuando la petición llega a ellas
function lzShow(s){if(!fx.lz)return;const V=[],on=new Set();fx.lz.items.forEach(it=>{const v=it.i<=s;it.objs.forEach(o=>o.visible=v);it.lb.off=!v;if(v){V.push(it.objs[0].position);on.add(it.at);}});
  fx.lz.lines.forEach(l=>{l.ln.visible=on.has(l.a)&&on.has(l.b);});
  // encuadra lo visible a lo ancho y en profundidad (las lecciones con disposición propia ocupan las dos)
  const x0=Math.min(...V.map(p=>p.x)),x1=Math.max(...V.map(p=>p.x)),z0=Math.min(...V.map(p=>p.z)),z1=Math.max(...V.map(p=>p.z)),lay=!!les().lay,R=lay?Math.max(4,Math.hypot(x1-x0,z1-z0)/2+2.6)*1.12:Math.max(4,(x1-x0)/2+2.6),asp=camera.aspect||1;
  // con disposición propia, mira un poco más abajo a la izquierda: la escena sube y deja sitio a la caja de pasos
  fx.lzGoal={t:new T.Vector3((x0+x1)/2-(lay?.8:0),1,(z0+z1)/2+(lay?2.6:0)),r:R*2.1*Math.max(1,1.25/asp)};dirty=true;}
function rqStop(){if(!fx.rq)return;root.remove(fx.rq.m);if(fx.rq.lb){fx.rq.lb.el.remove();labels.splice(labels.indexOf(fx.rq.lb),1);}if(fx.rq.tm)fx.rq.tm.scale.setScalar(1);fx.rq=null;dirty=true;}
function rqAnim(){const on=state.rtab==='ruta';if(state.rtab!=='obra')musStop();const guiado=on||state.rtab==='obra';document.body.classList.toggle('inruta',guiado);document.body.classList.toggle('enobra',state.rtab==='obra');$('rqtop').hidden=$('rqbot').hidden=!guiado;if(!renderer)return;if(!!fx.lz!==on)rebuild();rqStop();if(!on)return;
  const H=lesSteps(),s=state.rqs;lzShow(s);
  // una pieza rota sigue rota en los pasos siguientes; al volver atrás se repara
  if(fx.lz){const bs=new Set();H.slice(0,s+1).forEach(x=>{if(x.brk)bs.add(x.at);if(x.fix)bs.delete(x.at);});const bk=[...bs].map(k=>fx.lz.M[k]).filter(Boolean);
    (fx.tg||[]).forEach(m=>{if(!bk.includes(m))mendMesh(m);});bk.forEach(m=>breakMesh(m,root,fx.deb));fx.tg=bk.length?bk:null;}
  if(fx.lz){let cut=false;H.slice(0,s+1).forEach(x=>{if(x.cut)cut=true;if(x.heal)cut=false;});
    fx.lz.items.forEach(it=>{const ln=it.objs[1];if(!ln)return;const on=cut&&it.at==='rB';ln.material.color.set(tok(on?'--bad':'--ink'));ln.material.opacity=on?.95:.45;});}
  if(s>=H.length)return;
  const h=H[s],b=rqPos(h.at),a=h.from?rqPos(h.from):fx.lz&&h.ty==='red'&&h.at!=='usr'?rqPos('usr'):s?rqPos(H[s-1].at):rqPos('usr');if(a.distanceTo(b)<.5)a.add(new T.Vector3(0,3,0));
  const ca=new T.Color(tok('--accent')),cb=new T.Color(tok('--ok')),m=new T.Mesh(new T.SphereGeometry(.38,14,10),new T.MeshBasicMaterial({color:ca}));m.position.copy(b);root.add(m);
  addLabel(fx.lz?`${h.msg||LZMSG[h.k]||h.n}${h.ms?' · +'+fms(h.ms):''}`:`+${h.ms} ms · ${h.n}`,fx.lz?a.clone().lerp(b,.5).add(new T.Vector3(0,2.9,0)):b.clone().add(new T.Vector3(0,1.2,0)),'rqb');
  fx.rq={m,a,b,ca,cb,rt:h.ty==='red',t:0,tm:rqMesh(h.at),lb:labels[labels.length-1]};dirty=true;}
document.addEventListener('keydown',e=>{if(state.rtab!=='ruta'||e.altKey||e.ctrlKey||e.metaKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
  const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();rqGo(state.rqs+d);});

