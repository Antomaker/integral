/* Atlas de Arquitectura · Análisis: escenarios ATAM, ataques, código heredado, SLO y costes, consistencia de datos.
   Scripts clásicos que comparten el ámbito global; el orden de carga importa (ver atlas-arquitectura.html). */
'use strict';
/* ───────── Escenarios de atributos de calidad (ATAM) ───────── */
const RPS=['10','500','10 mil','100 mil'];
const ATN={d:['Disponibilidad','disp'],e:['Escalabilidad','esc'],s:['Seguridad','seg'],m:['Modificabilidad','int'],i:['IA','accent']};
// c: cuándo aplica · st: estímulo · rs: respuesta y medida · nd: opciones de las que depende ('a|b' = cualquiera)
const SCN=[
 {id:'a1',at:'d',ref:'Cae una instancia',c:()=>true,st:()=>'Una instancia del backend deja de responder en hora punta.',
  rs:R=>['El servicio vuelve a mano en menos de 30 minutos.','Otra instancia toma el relevo en menos de 2 minutos, sin intervención.','Las demás instancias siguen atendiendo; recuperación en menos de 10 segundos y ninguna petición perdida.','Las demás instancias siguen atendiendo; recuperación en menos de 10 segundos y ninguna petición perdida.'][R.d-1],
  nd:R=>R.d===1?['health']:R.d===2?['health','lb','failover|activo']:['health','lb','activo']},
 {id:'a2',at:'d',ref:'Cae una zona entera',c:R=>R.d>=3,st:()=>'Un centro de datos del proveedor queda inaccesible.',rs:()=>'El servicio continúa desde las otras zonas en menos de 1 minuto, sin perder datos confirmados.',nd:()=>['multiaz','dbrep','activo']},
 {id:'a3',at:'d',ref:'Cae una región',c:R=>R.d===4,st:()=>'Una región completa del proveedor deja de estar disponible.',rs:()=>'La otra región atiende en menos de 5 minutos (RTO) y se pierden como mucho 5 segundos de datos (RPO).',nd:()=>['multiregion','chaos']},
 {id:'a4',at:'d',ref:'Dependencia externa lenta',c:R=>R.d>=2,st:()=>'Un servicio de terceros tarda 30 segundos en responder.',rs:R=>'El resto de funciones sigue respondiendo y el usuario recibe un error claro o una alternativa en menos de 2 segundos.',nd:R=>R.d>=3?['timeout','circuit','degrade']:['timeout','retry']},
 {id:'a5',at:'d',ref:'Despliegue defectuoso',c:R=>R.d>=3,st:()=>'Una versión nueva introduce errores en producción.',rs:()=>'Menos del 5 % de los usuarios la ve y se vuelve a la versión anterior en menos de 1 minuto.',nd:()=>['bluegreen','health']},
 {id:'a6',at:'d',ref:'Borrado accidental de datos',c:()=>true,st:()=>'Alguien borra por error una tabla o una colección.',rs:R=>R.d>=2?'Se restaura a un instante anterior perdiendo como mucho 5 minutos de datos.':'Se restaura la copia de la noche anterior.',nd:()=>['backup']},
 {id:'e1',at:'e',ref:'Carga sostenida',c:()=>true,st:R=>`Llegan ${RPS[R.e-1]} peticiones por segundo de forma sostenida.`,rs:()=>'El 95 % de las peticiones responde en menos de 300 ms.',
  nd:R=>R.e===1?[]:R.e===2?['lb','autoscale']:R.e===3?['lb','autoscale','cache','readrep']:['lb','autoscale','cache','readrep','shard']},
 {id:'e2',at:'e',ref:'Pico de diez veces la carga',c:(R,N)=>R.e>=2||N.load==='peak',st:()=>'El tráfico se multiplica por diez en cinco minutos.',rs:()=>'Se añade capacidad en menos de 2 minutos, el 95 % responde en menos de 1 segundo y no hay errores de servidor.',nd:R=>R.e>=3?['autoscale','queue','backp']:['autoscale','lb']},
 {id:'e3',at:'e',ref:'Los datos crecen diez veces',c:R=>R.e>=3,st:()=>'El volumen almacenado se multiplica por diez en un año.',rs:()=>'Las consultas principales siguen respondiendo en menos de 300 ms.',nd:R=>R.e===4?['readrep','shard','cqrs']:['readrep','cache']},
 {id:'e4',at:'e',ref:'Conexiones en tiempo real',c:(R,N)=>N.load==='rt',st:R=>`Hay ${['mil','10 mil','100 mil','un millón de'][R.e-1]} conexiones abiertas a la vez.`,rs:()=>'Cada mensaje llega a su destinatario en menos de 200 ms.',nd:()=>['queue|pubsub','autoscale'],ok:()=>state.tech.be!=='laravel',why:'el backend elegido sostiene mal muchas conexiones abiertas'},
 {id:'s1',at:'s',ref:'Credenciales robadas',c:()=>true,st:()=>'Un atacante consigue la contraseña de un usuario.',rs:R=>R.s>=2?'No entra sin el segundo factor y, si lo logra, solo alcanza los permisos de esa cuenta.':'No entra sin el segundo factor.',nd:R=>R.s>=2?['authn','rbac']:['authn']},
 {id:'s2',at:'s',ref:'Ataque web desde Internet',c:R=>R.s>=2,st:()=>'Llegan peticiones con inyección SQL y un intento de saturación.',rs:R=>R.s>=3?'Se bloquean en el borde, quedan registradas y generan una alerta en menos de 5 minutos.':'La entrada se valida en la puerta y la vulnerabilidad se habría detectado en el pipeline.',nd:R=>R.s>=3?['gateway','devsec','waf','audit']:['gateway','devsec']},
 {id:'s3',at:'s',ref:'Servicio interno comprometido',c:R=>R.s>=3,st:()=>'Un atacante toma el control de un servicio dentro de la red.',rs:()=>'No puede llamar a otros servicios ni leer sus secretos; el movimiento lateral queda cortado.',nd:()=>['mtls','segment','secrets']},
 {id:'s4',at:'s',ref:'Auditoría del regulador',c:R=>R.s>=3,st:()=>'Un auditor pide demostrar quién accedió a un dato sensible.',rs:()=>'Se entrega la evidencia completa en menos de un día.',nd:R=>R.s===4?['audit','encrypt','hsm','dlp']:['audit','encrypt']},
 {id:'s5',at:'s',ref:'Secreto filtrado',c:R=>R.s>=2,st:()=>'Una clave de producción aparece en un repositorio.',rs:()=>'Se rota en menos de una hora sin redesplegar a mano.',nd:()=>['secrets']},
 {id:'m1',at:'m',ref:'Cambiar de base de datos o proveedor',c:(R,N)=>N.time==='y'||N.change==='high',st:()=>'El negocio decide cambiar de base de datos o de proveedor externo.',rs:()=>'Se sustituye un adaptador en menos de dos semanas y las reglas de negocio no se tocan.',nd:()=>[],sty:['hexagonal','onion','cqrs'],why:'el estilo actual mezcla el negocio con la tecnología'},
 {id:'m2',at:'m',ref:'Nueva función de negocio',c:(R,N)=>N.change==='high',st:()=>'El negocio pide una función nueva.',rs:()=>'Está en producción en menos de dos semanas tocando un solo módulo o servicio.',nd:()=>[],sty:['hexagonal','onion','modular','micro','microkernel','serverless','eda'],why:'en el estilo actual un cambio cruza todo el sistema'},
 {id:'m3',at:'m',ref:'Varios equipos despliegan a la vez',c:(R,N)=>N.team==='l',st:()=>'Dos equipos quieren publicar el mismo día.',rs:()=>'Cada uno despliega lo suyo sin coordinarse con el otro.',nd:()=>[],sty:['micro','eda','serverless'],why:'el estilo actual se despliega como una sola pieza'},
 {id:'l1',at:'m',ref:'El sistema heredado no responde',c:(R,N)=>N.legacy!=='no',st:()=>'El sistema heredado se cae o tarda minutos en contestar.',rs:()=>'El sistema nuevo sigue funcionando con datos en caché o en modo reducido y avisa del fallo.',nd:()=>['acl','circuit','timeout']},
 {id:'l2',at:'m',ref:'Una función migrada falla',c:(R,N)=>N.legacy==='migrate'||N.legacy==='rewrite',st:()=>'Una función recién movida al sistema nuevo da resultados distintos al viejo.',rs:()=>'El tráfico de esa función vuelve al sistema viejo en menos de 5 minutos.',nd:()=>['strangler','bluegreen']},
 {id:'i1',at:'i',ref:'Inyección de prompt',c:(R,N)=>N.ai==='chat'||N.ai==='agent',st:()=>'Un documento recuperado contiene instrucciones ocultas para el modelo.',rs:()=>'El modelo las trata como datos, no las ejecuta, y el intento queda registrado.',nd:()=>[],lay:'Instrucciones separadas de los datos'},
 {id:'i2',at:'i',ref:'Proveedor del modelo caído',c:(R,N)=>N.ai!=='no',st:()=>'La API del modelo devuelve errores durante diez minutos.',rs:()=>'Se responde con un modelo de respaldo en menos de 5 segundos o con una versión sin IA.',nd:()=>['retry'],ok:()=>state.req.d>=2,why:'con este nivel de disponibilidad no hay modelo de respaldo'},
 {id:'i3',at:'i',ref:'Acción irreversible del agente',c:(R,N)=>N.ai==='agent',st:()=>'El agente decide borrar datos o enviar un pago.',rs:()=>'La acción espera la confirmación de una persona y queda registrada.',nd:()=>[],lay:'Mínimo privilegio en herramientas'},
 {id:'i4',at:'i',ref:'Datos personales en el prompt',c:(R,N)=>N.ai!=='no'&&R.s>=2,st:()=>'Un usuario pega datos personales de un cliente en la conversación.',rs:()=>'Se enmascaran antes de salir hacia el modelo.',nd:()=>[],lay:'Filtro de entrada'}
];
function scenarios(A){const R=state.req,N=state.need;
  return SCN.filter(s=>s.c(R,N)).map(s=>{const nd=s.nd(R,N),miss=[],dep=[];
    nd.forEach(x=>{const al=x.split('|'),hit=al.find(i=>A.has(i));dep.push(hit||al[0]);if(!hit)miss.push(al[0]);});
    const why=[];if(miss.length)why.push('faltan '+miss.map(i=>PID[i].nm).join(', '));
    if(s.sty&&!s.sty.includes(state.style))why.push(s.why);
    if(s.lay&&!aiLayers().some(l=>l[0]===s.lay))why.push('falta la capa de IA «'+s.lay+'»');
    if(s.ok&&!s.ok())why.push(s.why);
    const cx=dep.reduce((a,i)=>a+PID[i].b[1],0),lvl=s.at==='d'?R.d:s.at==='e'?R.e:s.at==='s'?R.s:2;
    return {s,dep,miss,why,ok:!why.length,imp:state.imp[s.id]||(lvl>=3?'A':lvl===2?'M':'B'),dif:cx<.6?'B':cx<1.5?'M':'A',st:s.st(R,N),rs:s.rs(R,N)};});}
function tradeoffs(L){const seen={},out=[];L.forEach(x=>x.dep.forEach(i=>{if(seen[i])return;seen[i]=1;const p=PID[i],h=[];
  if(p.b[2]>=.3)h.push('la latencia');if(p.b[3]>=.5)h.push('la consistencia de datos');if(p.b[0]>=.8)h.push('el costo');
  if(h.length)out.push(`<b>${p.nm}</b> sostiene «${x.s.ref.toLowerCase()}» pero empeora ${h.join(' y ')}.`);}));return out;}
function renderScn(A){
  const L=scenarios(A),IMP={A:'Alta',M:'Media',B:'Baja'},ord={A:0,M:1,B:2},risk=L.filter(x=>!x.ok),tr=tradeoffs(L);
  $('pane-scn').innerHTML=`<div><h2 class="sec-t">Escenarios de calidad</h2><p class="sub">El método ATAM convierte cada requisito en un escenario medible: un estímulo, una respuesta y una medida. Aquí salen de tus niveles y de tu análisis; marca la importancia que les da el negocio.</p></div>
   <div class="sum3"><div><b>${L.length}</b>escenarios</div><div><b style="color:var(--ok)">${L.length-risk.length}</b>cubiertos</div><div><b style="color:var(--bad)">${risk.length}</b>en riesgo</div></div>
   ${risk.length?`<div><div class="th" style="color:var(--bad)">Riesgos, por importancia</div><ul class="tl">${risk.sort((a,b)=>ord[a.imp]-ord[b.imp]).map(x=>`<li><b>${x.s.ref}</b> (${IMP[x.imp].toLowerCase()}): ${x.why.join('; ')}.</li>`).join('')}</ul></div>`:'<p class="hintbox">Sin riesgos abiertos: todos los escenarios tienen respuesta con las opciones actuales.</p>'}
   ${Object.keys(ATN).map(a=>{const l=L.filter(x=>x.s.at===a).sort((p,q)=>ord[p.imp]-ord[q.imp]);if(!l.length)return '';
     return `<div><div class="eyebrow" style="color:var(--${ATN[a][1]});padding-top:6px">${ATN[a][0]}</div>${l.map(x=>`<div class="scn">
       <h3>${x.s.ref}<span class="pill ${x.ok?'ok':'bad'}">${x.ok?'Cubierto':'En riesgo'}</span></h3>
       <p><span class="th">Estímulo</span><br>${x.st}</p><p><span class="th">Respuesta y medida</span><br>${x.rs}</p>
       ${x.dep.length?`<p class="sub"><span class="th">Punto de sensibilidad</span><br>Depende de: ${x.dep.map(i=>PID[i].nm).join(', ')}.</p>`:''}
       ${x.ok?'':`<p class="sub" style="color:var(--bad)">${x.why.map(w=>w[0].toUpperCase()+w.slice(1)).join('. ')}.</p>`}
       <div class="meta"><label for="imp-${x.s.id}">Importancia</label><select class="isel" id="imp-${x.s.id}" data-imp="${x.s.id}">${['A','M','B'].map(k=>`<option value="${k}"${k===x.imp?' selected':''}>${IMP[k]}</option>`).join('')}</select><span>Dificultad: ${IMP[x.dif].toLowerCase()}</span>
       ${x.miss.length?`<button class="linkb" data-fix="${x.miss.join(',')}">Activar lo que falta</button>`:''}</div></div>`).join('')}</div>`;}).join('')}
   ${tr.length?`<div><h2 class="sec-t">Puntos de compromiso</h2><p class="sub">Opciones que sostienen un escenario a costa de otro atributo. Son las decisiones que hay que discutir con el negocio.</p></div><ul class="tl">${tr.map(t=>`<li>${t}</li>`).join('')}</ul>`:''}`;
}
/* ───────── Ataques ───────── */
// must: sin ellas quedas expuesto · also: reducen el daño · L = capas de IA
const ATK=[
 {id:'ddos',n:'Denegación de servicio (DDoS)',de:'Una avalancha de tráfico falso intenta agotar tus recursos.',must:['backp','lb'],also:['waf','cdn','autoscale'],hit:'El sistema se satura y deja de atender a los usuarios reales.',ok:'El borde absorbe y filtra el tráfico; el sistema limita el exceso y escala.',
  pre:['Fija topes de gasto y alertas de facturación: escalar ante un ataque cuesta dinero.','Ten escrito el plan de respuesta y el contacto del proveedor.','Comprueba con una prueba de carga cuánto aguantas de verdad.']},
 {id:'sqli',n:'Inyección (SQL, NoSQL, comandos)',de:'La entrada del usuario se cuela como parte de una consulta o de un comando.',must:['devsec','gateway'],also:['waf','rbac','encrypt'],hit:'El atacante lee o modifica la base de datos entera.',ok:'La entrada se valida, las consultas van parametrizadas y la cuenta de base de datos tiene permisos mínimos.',
  pre:['Consultas siempre parametrizadas; nunca concatenar entrada del usuario.','La cuenta de la aplicación no debe poder borrar ni alterar tablas.']},
 {id:'creds',n:'Relleno de credenciales y fuerza bruta',de:'Se prueban en masa contraseñas filtradas de otros sitios.',must:['authn'],also:['backp','waf','audit'],hit:'Cuentas reales quedan tomadas sin que nadie lo note.',ok:'El segundo factor detiene el acceso y el límite de intentos frena la automatización.',
  pre:['Rechaza contraseñas que aparezcan en listas de filtradas.','Avisa al usuario de cada inicio de sesión desde un dispositivo nuevo.','Bloqueo progresivo y temporal, para no dejar fuera al usuario legítimo.']},
 {id:'xss',n:'XSS y robo de sesión',de:'Un script ajeno se ejecuta en el navegador del usuario dentro de tu aplicación.',must:['tls','devsec'],also:['waf','authn'],hit:'El atacante actúa como el usuario y se lleva su sesión.',ok:'La salida se escapa, las cookies no son legibles por scripts y el navegador bloquea código ajeno.',
  pre:['Cookies HttpOnly, Secure y SameSite.','Content-Security-Policy estricta.','Sesiones cortas con renovación.']},
 {id:'mitm',n:'Interceptación del tráfico',de:'Alguien situado en la red escucha o altera lo que viaja.',must:['tls'],also:['mtls','secrets'],hit:'Contraseñas, tokens y datos viajan a la vista.',ok:'Todo viaja cifrado y cada extremo verifica la identidad del otro.',
  pre:['HSTS y solo TLS 1.2 o superior.','Renovación automática de certificados.','Cifra también el tráfico interno, no solo el del borde.']},
 {id:'lateral',n:'Movimiento lateral',de:'Tras comprometer una pieza, el atacante salta a las demás.',must:['segment','rbac'],also:['mtls','secrets','audit'],hit:'Quien compromete una pieza alcanza todas las demás y sus datos.',ok:'Cada pieza solo habla con lo imprescindible y debe identificarse en cada llamada.',
  pre:['Una identidad y unos permisos por servicio, nunca compartidos.','Sin acceso directo a producción: todo pasa por un salto auditado.','Revisa las reglas de red cada trimestre.']},
 {id:'ransom',n:'Ransomware y destrucción de datos',de:'El atacante cifra o borra los datos y pide un rescate.',must:['backup','rbac'],also:['segment','audit','multiregion'],hit:'Los datos se pierden y no hay forma de volver atrás.',ok:'Se restaura desde copias que el atacante no pudo tocar.',
  pre:['Copias inmutables y guardadas en otra cuenta.','Ensaya la restauración: una copia que no se ha probado no cuenta.','Mide cuánto tardas en restaurar de verdad.']},
 {id:'supply',n:'Cadena de suministro',de:'Una dependencia, una imagen o el propio pipeline llegan comprometidos.',must:['devsec'],also:['secrets','segment','audit'],hit:'Código ajeno se ejecuta dentro de tu sistema con tus permisos.',ok:'El pipeline detecta la dependencia y, si se cuela, no encuentra secretos ni red por la que salir.',
  pre:['Versiones fijadas con archivo de bloqueo.','Lista de componentes (SBOM) en cada entrega.','El pipeline de construcción no tiene credenciales de producción.']},
 {id:'insider',n:'Abuso interno',de:'Una persona con acceso legítimo extrae o altera datos.',must:['rbac','audit'],also:['dlp','hsm','secrets'],hit:'Ocurre sin dejar rastro y se descubre tarde o nunca.',ok:'Cada acceso queda registrado y nadie tiene más permisos de los necesarios.',
  pre:['Dos personas para las acciones críticas.','Accesos temporales que caducan solos.','Revisión periódica de permisos.']},
 {id:'exfil',n:'Exfiltración de datos',de:'Datos sensibles salen del sistema hacia el exterior.',must:['encrypt','segment'],also:['dlp','audit','hsm'],hit:'Los datos salen en claro y nadie lo detecta.',ok:'Lo que sale va cifrado o tokenizado y una salida anómala genera una alerta.',
  pre:['Guarda solo los datos que necesitas.','Controla el tráfico de salida, no solo el de entrada.','Clasifica los datos para saber qué proteger primero.']},
 {id:'apiabuse',n:'Abuso de la API',de:'Se cambian identificadores o se automatizan llamadas para acceder a lo ajeno.',must:['gateway','rbac'],also:['backp','authn','audit'],hit:'Cambiando un número en la URL se leen datos de otros usuarios.',ok:'Cada petición comprueba que el recurso pertenece a quien lo pide y el exceso se limita.',
  pre:['Autorización por objeto en cada punto de entrada.','Identificadores que no se puedan adivinar.','Inventario de todas las API expuestas, incluidas las antiguas.']},
 {id:'secret',n:'Secreto filtrado',de:'Una clave acaba en un repositorio, un registro o una captura.',must:['secrets'],also:['audit','devsec','rbac'],hit:'La clave da acceso directo a producción durante meses.',ok:'El secreto se rota en minutos y su alcance era mínimo.',
  pre:['Escaneo de secretos antes de cada commit.','Claves de vida corta.','Nunca la misma clave en dos entornos.']},
 {id:'prompt',c:N=>N.ai!=='no',n:'Inyección de prompt',de:'Un texto malicioso, del usuario o de un documento, intenta dar órdenes al modelo.',must:[],also:[],mustL:['Instrucciones separadas de los datos','Validación de salida'],alsoL:['Filtro de entrada','Pasarela de modelos','Auditoría y pruebas de ataque'],hit:'El modelo filtra datos o ejecuta acciones que nadie autorizó.',ok:'El contenido externo se trata como datos y la salida se valida antes de usarse.',
  pre:['Nunca pongas secretos en el prompt.','El modelo actúa con los permisos del usuario, no con los del sistema.','Añade casos de ataque a las evaluaciones.']},
 {id:'legacy',c:N=>N.legacy!=='no',n:'Sistema heredado sin parches',de:'Una vulnerabilidad conocida del sistema viejo, que ya no recibe actualizaciones.',must:['segment','acl'],also:['waf','gateway','audit'],hit:'El sistema viejo es la puerta de entrada al resto.',ok:'Queda aislado tras una frontera que filtra lo que entra y lo que sale.',
  pre:['Parche virtual en el WAF mientras no se pueda actualizar.','Cuentas propias para el sistema viejo, sin compartir con el nuevo.','Inventario de versiones sin soporte y fecha de retirada.']}
];
function atkNote(id){const st=STY[state.style],mono=st.fam==='mono';
  if(id==='lateral')return mono?'En un solo desplegable no hay red interna que cruzar: quien entra en el proceso lo tiene todo. La segmentación protege la base de datos y lo que lo rodea.':'Con piezas separadas el atacante debe saltar de una a otra: cada frontera es una oportunidad de pararlo, si exige identidad.';
  if(id==='ddos')return state.style==='serverless'?'Serverless escala solo, y la factura también: pon topes de gasto y de concurrencia.':mono?'Un solo desplegable escala entero: basta saturar la función más lenta para arrastrar a todo el sistema.':'Puedes aislar y escalar solo la pieza atacada, pero hay más puntos de entrada que proteger.';
  if(id==='supply')return state.tech.be==='node'?'Node arrastra muchas dependencias pequeñas: audítalas y fija versiones.':state.tech.be==='laravel'?'Composer trae menos paquetes que npm, pero hay que revisarlos igual.':'Fija y verifica la versión de cada biblioteca externa, y construye desde un repositorio de artefactos propio.';
  if(id==='sqli'&&state.tech.db==='mongo')return 'En MongoDB la inyección llega como operadores ($where, $ne) dentro del JSON: valida tipos y rechaza claves que empiecen por $.';
  if(id==='mitm'||id==='apiabuse')return mono?'':'Hay más API y más tráfico interno que proteger que en un monolito.';
  if(id==='ransom')return state.req.d>=3?'Cuidado: las réplicas copian también el borrado. La redundancia no sustituye a las copias de seguridad.':'';
  return '';}
function attacks(A){const LY=aiLayers().map(l=>l[0]);
  return ATK.filter(a=>!a.c||a.c(state.need)).map(a=>{
    const mm=a.must.filter(i=>!A.has(i)),am=a.also.filter(i=>!A.has(i)),ml=(a.mustL||[]).filter(l=>!LY.includes(l)),al=(a.alsoL||[]).filter(l=>!LY.includes(l));
    const on=[...a.must,...a.also].filter(i=>A.has(i)).map(i=>PID[i].nm).concat([...(a.mustL||[]),...(a.alsoL||[])].filter(l=>LY.includes(l)));
    const v=mm.length||ml.length?2:am.length||al.length?1:0;
    return {a,v,on,miss:[...mm,...am],missN:[...mm,...am].map(i=>PID[i].nm).concat(ml,al),crit:mm.map(i=>PID[i].nm).concat(ml)};}).sort((x,y)=>y.v-x.v);}
function renderAtk(A){
  const L=attacks(A),V=[['Resiste','ok'],['Daño limitado','warn'],['Expuesto','bad']],cnt=v=>L.filter(x=>x.v===v).length;
  $('pane-atq').innerHTML=`<div><h2 class="sec-t">Ataques</h2><p class="sub">Cómo responde la configuración actual (${STY[state.style].nm}, seguridad ${REQ.s.tk[state.req.s-1].toLowerCase()}) ante cada tipo de ataque. Cambia opciones o el nivel de seguridad y mira cómo varía.</p></div>
   <div class="sum3"><div><b style="color:var(--ok)">${cnt(0)}</b>resiste</div><div><b style="color:var(--warn)">${cnt(1)}</b>daño limitado</div><div><b style="color:var(--bad)">${cnt(2)}</b>expuesto</div></div>
   <div>${L.map(x=>{const nt=atkNote(x.a.id);return `<div class="scn"><h3>${x.a.n}<span class="pill ${V[x.v][1]}">${V[x.v][0]}</span></h3>
     <p><span class="th">Cómo ataca</span><br>${x.a.de}</p>
     <div><button class="btn ghost" data-anim="${x.a.id}">Ver el ataque en 3D</button></div>
     <p><span class="th">Cómo reacciona tu configuración</span><br>${x.v===2?x.a.hit+' Falta lo esencial: '+x.crit.join(', ')+'.':x.v===1?x.a.ok+' Aun así, parte del ataque pasa porque falta: '+x.missN.join(', ')+'.':x.a.ok}</p>
     ${x.on.length?`<p class="sub"><span class="th g">Te protege</span><br>${x.on.join(', ')}.</p>`:''}
     ${nt?`<p class="sub"><span class="th">En esta arquitectura</span><br>${nt}</p>`:''}
     <div><span class="th">Precauciones</span><ul class="tl">${x.a.pre.map(p=>`<li>${p}</li>`).join('')}</ul></div>
     ${x.miss.length?`<div class="meta"><button class="linkb" data-fix="${x.miss.join(',')}">Activar lo que falta</button></div>`:x.v?'<p class="sub">Para cerrarlo, sube el nivel de seguridad en Requisitos.</p>':''}</div>`;}).join('')}</div>
   <p class="note">La valoración se basa en qué defensas están activas, no en una prueba de intrusión. Úsala para decidir qué revisar primero.</p>`;
}

/* ───────── Código heredado ───────── */
const LEG={
 wrap:{n:'Convivir con el sistema heredado',de:'El sistema viejo sigue funcionando y siendo dueño de sus datos. El nuevo lo usa a través de una frontera que traduce y protege.',pat:['acl','circuit','timeout','cache','segment'],
  st:['Haz inventario: qué hace, quién lo usa, qué versiones corre y cuáles ya no tienen soporte.','Escribe pruebas de caracterización que fijen su comportamiento actual, errores incluidos.','Pon una capa anticorrupción: tu dominio nunca usa los nombres ni los formatos del sistema viejo.','Envuelve cada llamada con plazo máximo, cortacircuitos y caché, porque se caerá.','Aíslalo en su propio segmento de red con cuentas propias.'],
  sa:'Tu disponibilidad y tu latencia quedan atadas a las suyas mientras lo llames en línea, y mantienes código de traducción para siempre.'},
 migrate:{n:'Migrarlo por partes (strangler fig)',de:'Una fachada recibe todo el tráfico y lo reparte: cada función se mueve al sistema nuevo cuando está lista, y el viejo se va vaciando.',pat:['strangler','acl','outbox','bluegreen','gateway','circuit'],
  st:['Pon una fachada delante del sistema viejo sin cambiar nada todavía.','Escribe pruebas de caracterización de la primera función que vas a mover; elige una pequeña y poco arriesgada.','Constrúyela en el sistema nuevo detrás de una capa anticorrupción.','Sincroniza los datos con captura de cambios u outbox; evita que los dos sistemas escriban la misma tabla.','Desvía el tráfico poco a poco comparando resultados, con marcha atrás lista.','Apaga la parte vieja de esa función y repite con la siguiente.'],
  sa:'Meses o años con dos sistemas en producción, datos duplicados que sincronizar y un coste doble de operación.'},
 rewrite:{n:'Reescribirlo de una vez',de:'Se construye el sistema nuevo completo y se cambia en una fecha. Es la opción con más riesgo: el negocio no ve valor hasta el final y las reglas ocultas del sistema viejo aparecen tarde.',pat:['bluegreen','acl','backup'],
  st:['Antes de decidir, comprueba si puedes migrar por partes: casi siempre se puede y es más seguro.','Congela las funciones del sistema viejo; si sigue cambiando, nunca lo alcanzarás.','Extrae las reglas reales con pruebas de caracterización, no con la documentación.','Ensaya la migración de datos varias veces con datos reales.','Mantén el viejo en paralelo y con marcha atrás durante semanas tras el cambio.'],
  sa:'Todo el riesgo se concentra en un día, y durante la reescritura pagas dos equipos sin entregar nada nuevo al negocio.'}
};
const LEGF={l:`app/Integrations/Legacy/
  LegacyClient.php  # única clase que habla con el sistema viejo
  LegacyOrderTranslator.php  # capa anticorrupción
  LegacyOrderDto.php  # su formato, que no sale de aquí
tests/Characterization/LegacyOrdersTest.php  # fija el comportamiento actual
infra/routing.tf  # fachada: qué ruta va a cada sistema
docs/migracion/inventario.md
docs/migracion/plan-de-retirada.md`,
 n:`src/integrations/legacy/
  legacy.client.ts  # único módulo que habla con el sistema viejo
  legacy-order.translator.ts  # capa anticorrupción
  legacy-order.dto.ts  # su formato, que no sale de aquí
test/characterization/legacy-orders.spec.ts  # fija el comportamiento actual
infra/routing.tf  # fachada: qué ruta va a cada sistema
docs/migracion/inventario.md
docs/migracion/plan-de-retirada.md`};
function renderLeg(A){
  const g=state.need.legacy,Q=NQ.find(q=>q[0]==='legacy')[2];
  const sel=`<div class="choice">${Object.keys(Q).map(k=>`<button type="button" data-need="legacy:${k}" aria-pressed="${g===k}">${Q[k]}</button>`).join('')}</div>`;
  if(g==='no'){$('pane-leg').innerHTML=`<div><h2 class="sec-t">Código heredado</h2><p class="sub">Indica si hay un sistema anterior con el que convivir o que sustituir, y verás la estrategia, los pasos y lo que sacrificas.</p></div>${sel}`;return;}
  const K=LEG[g],miss=K.pat.filter(i=>!A.has(i)),hex=['hexagonal','onion'].includes(state.style);
  $('pane-leg').innerHTML=`<div><h2 class="sec-t">Código heredado</h2><p class="sub">${K.de}</p></div>${sel}
   ${g==='rewrite'?'<p class="hintbox" style="border-color:var(--bad)">Las reescrituras completas son la forma más frecuente de que una modernización fracase. Úsala solo si el sistema es pequeño o migrar por partes es imposible.</p>':''}
   <div class="tgrp"><div class="th">Pasos, en orden</div><ol class="tl">${K.st.map(s=>`<li>${s}</li>`).join('')}</ol></div>
   <div class="tgrp"><div class="th">Patrones que necesitas</div><div class="svc">${K.pat.map(i=>`<span>${PID[i].nm}</span><span>${A.has(i)?'<span style="color:var(--ok)">Activo</span>':'<span style="color:var(--bad)">Falta</span>'}</span>`).join('')}</div>
     ${miss.length?`<div class="meta"><button class="linkb" data-fix="${miss.join(',')}">Activar lo que falta</button></div>`:''}
     <div class="th">En ${STY[state.style].nm}</div><p>${hex?'El sistema viejo es un adaptador secundario más detrás de un puerto de salida. Cuando lo retires, cambias el adaptador y el dominio no se entera.':STY[state.style].fam==='dist'?'Dale al sistema viejo su propio servicio de fachada: los demás lo ven como un servicio más y solo ese conoce sus rarezas.':'Concentra todo el acceso al sistema viejo en un único módulo de integración; ningún otro lo importa.'}</p>
     <p class="req-s"><b>Sacrificas:</b> ${K.sa}</p></div>
   <div class="tgrp"><div class="th">Precauciones</div><ul class="tl"><li>No compartas su base de datos para escribir. Si necesitas leerla, hazlo por vistas o réplicas de solo lectura.</li><li>Su disponibilidad limita la tuya: si lo llamas en línea, no podrás prometer más de lo que él da.</li><li>Trátalo como un riesgo de seguridad: suele carecer de segundo factor, de cifrado y de parches. Mira el ataque «Sistema heredado sin parches».</li><li>Las reglas de negocio reales están en su código, no en su documentación.</li><li>Acuerda con el negocio una fecha de retirada; sin ella, la convivencia se vuelve permanente.</li></ul></div>
   <div><h2 class="sec-t">Archivos · ${TECH.be.o[state.tech.be].n}</h2></div><div class="tree">${(state.tech.be==='laravel'?LEGF.l:LEGF.n).split('\n').map(l=>fline(l)).join('')}</div>`;
}
function adrText(A){
  const st=STY[state.style],t=state.tech,N=state.need,r=state.req,sc=score(state.style,A),mt=methods()[0],add=[0,0,0,0,0];
  A.forEach(id=>PID[id].b.forEach((v,i)=>add[i]+=v));
  const word=v=>v<3?'bajo':v<5.5?'medio':v<7.5?'alto':'muy alto',nm=k=>TECH[k].o[t[k]].n;
  const alt=k=>Object.keys(TECH[k].o).filter(id=>id!==t[k]).map(id=>`${TECH[k].o[id].n} (${Math.round(matrix(k,id)*100)} % frente a ${Math.round(matrix(k,t[k])*100)} %)`).join(', ');
  const miss=sc.filter(s=>!s.ok).map(s=>`- ${REQ[s.k].n}: alcanza ${fmt(s.ach)} y el objetivo pide ${fmt(s.tg)}${s.capped?' (tope del estilo)':''}`);
  const L=[`# ADR-001: ${st.nm} con ${nm('be')}, ${nm('db')} y ${nm('cl')}`,'',`Fecha: ${new Date().toISOString().slice(0,10)}`,'Estado: propuesta','','## Contexto',
   ...NQ.map(q=>`- ${q[1]}: ${q[2][N[q[0]]].toLowerCase()}`),
   `- Disponibilidad: ${REQ.d.tk[r.d-1]}, ${REQ.d.v[r.d-1]}`,`- Escala: ${REQ.e.tk[r.e-1]} ${REQ.e.v[r.e-1]}`,`- Seguridad: ${REQ.s.tk[r.s-1].toLowerCase()}, ${REQ.s.v[r.s-1]}`,'',
   '## Decisión',`- Estilo: ${st.nm}. ${st.re}`,...(state.mix?[`- Arquitectura mixta: combinado con ${STY[state.mix].nm}. ${mixNote(state.style,state.mix)} Sacrificamos además: ${STY[state.mix].sa}`]:[]),`- Backend: ${nm('be')}`,`- Interfaz web: ${nm('fe')}`,`- Base de datos: ${nm('db')}`,`- Nube: ${nm('cl')}`,...(N.mobile!=='no'?[`- App móvil: ${nm('mb')}`]:[]),`- Metodología: ${mt.m.n}`,
   ...(N.ai!=='no'?[`- IA: ${AIK[N.ai].n}, con ${aiLayers().length} capas de seguridad (${aiLayers().map(l=>l[0].toLowerCase()).join(', ')})`]:[]),'',
   `## Opciones de diseño activas (${A.size})`,...Object.keys(CAT).map(c=>{const l=PAT.filter(p=>p.cat===c&&A.has(p.id));return l.length?`- ${CAT[c].s}: ${l.map(p=>p.nm).join('; ')}`:null;}).filter(Boolean),'',
   '## Redundancia',...RED.map(x=>[x[0],x[1]()]).filter(x=>x[1]).map(x=>`- ${x[0]}: ${x[1][r.d-1].toLowerCase()}`),'',
   '## Consecuencias','Ganamos:',`- ${st.ga}`,'Sacrificamos:',`- ${st.sa}`,...BUR.map((b,i)=>`- ${b}: ${word(sat(sty(state.style).bu[i]+add[i]))}`),'',
   '## Alternativas consideradas',...rankAll(A).filter(x=>x.id!==state.style).slice(0,2).map(x=>`- ${STY[x.id].nm}: cumple ${x.ok} de 3 requisitos. Se descarta porque sacrifica: ${STY[x.id].sa}`),
   `- Backend: ${alt('be')}`,`- Interfaz web: ${alt('fe')}`,`- Base de datos: ${alt('db')}`,`- Nube: ${alt('cl')}`,...(N.mobile!=='no'?[`- App móvil: ${alt('mb')}`]:[]),'',
   '## Escenarios de calidad',...scenarios(A).map(x=>`- [${x.ok?'cubierto':'EN RIESGO'}] ${x.s.ref} (importancia ${x.imp}, dificultad ${x.dif}): ${x.rs}${x.ok?'':' Motivo: '+x.why.join('; ')+'.'}`),'',
   '## SLO y coste',(()=>{const S=slo(A);return `- Presupuesto de error: ${mins((1-S.t)*43200)} cada 30 días. Disponibilidad compuesta teórica: ${pct(S.comp)} frente a un objetivo de ${pct(S.t)}. Eslabón más débil: ${S.weak.n.toLowerCase()}.`;})(),
   (()=>{const C=costs(A);return `- Coste mensual estimado (orden de magnitud): ${usd(C.tot)}, de los que ${usd(C.L[C.L.length-1][1])} son personas para operarlo.`;})(),'',
   '## Latencia de una petición (orientativa)',...(()=>{const c=[[0,0],[0,1],[1,0],[1,1]].map(([f,w])=>reqTrace(A,f,w)),big=c[2].H.slice().sort((a,b)=>b.ms-a.ms)[0];
     return [`- Usuario cercano: ${c[0].tot} ms la primera visita, ${c[1].tot} ms la repetida.`,`- Usuario en otro continente: ${c[2].tot} ms la primera visita, ${c[3].tot} ms la repetida; ${c[2].red} ms son espera en la red. Tramo más largo: ${big.n.toLowerCase()}.`,'- Cifras de un modelo de viajes de ida y vuelta, no mediciones: validar con trazas distribuidas.'];})(),'',
   '## Consistencia de datos',...(()=>{const M=dataModel(A);return [`- Ante una partición: ${CONS[M.c][0].toLowerCase()}${state.cons?'':' (sin decidir: comportamiento por defecto)'}. ${M.rep?'Posición PACELC: '+M.P+'/'+M.E+'.':'Un solo nodo de datos, sin réplicas.'}`,`- Pérdida máxima de datos (orientativa): ${M.rpo}. Vuelta al servicio: ${M.rto}.`,
     ...M.L.filter(x=>x.by.length).map(x=>`- Anomalía aceptada: ${x.d.n} (${x.by.join(', ')})`)];})(),'',
   '## Exposición a ataques',...attacks(A).map(x=>`- [${['resiste','daño limitado','EXPUESTO'][x.v]}] ${x.a.n}${x.missN.length?': falta '+x.missN.join(', '):''}`),'',
   ...(N.legacy!=='no'?['## Sistema heredado',`- Estrategia: ${LEG[N.legacy].n}`,`- Sacrificamos: ${LEG[N.legacy].sa}`,'']:[]),
   '## Pesos de la matriz de tecnologías',...['be','fe','db','cl'].map(k=>`- ${TECH[k].n}: ${TECH[k].cr.map((c,i)=>c[0]+' ×'+weights(k)[i]).join(', ')}`),'',
   '## Requisitos sin cubrir',...(miss.length?miss:['- Ninguno con las opciones actuales.']),'',
   '## Pendiente de validar','- Las puntuaciones son heurísticas: confirmar con pruebas de carga, una estimación de costes y un modelado de amenazas.'];
  return L.join('\n');}
function renderADR(A){$('pane-adr').innerHTML=`<div><h2 class="sec-t">Registro de decisión de arquitectura</h2><p class="sub">Un ADR con todo lo que has elegido, listo para pegar en el repositorio (docs/adr/0001.md) y discutir con el equipo.</p></div>
  <div style="display:flex;gap:8px;align-items:center"><button class="btn" id="adr-copy">Copiar</button><span class="sub" id="adr-msg" aria-live="polite"></span></div>
  <pre class="adr" id="adr-txt">${adrText(A).replace(/&/g,'&amp;').replace(/</g,'&lt;')}</pre>`;}
/* ───────── SLO, presupuesto de error y costes ───────── */
const AVO=[99,99.5,99.9,99.95,99.99],TGT=[.99,.999,.9999,.99999],USERS=[1e3,5e4,1e6,1e7];
const pct=x=>x>=.9999995?'> 99,9999 %':(x*100).toFixed(x>=.9999?4:x>=.999?3:2).replace('.',',')+' %';
const mins=m=>m<1?Math.round(m*60)+' s':m<120?(m<10?m.toFixed(1).replace('.',','):Math.round(m))+' min':(m/60).toFixed(1).replace('.',',')+' h';
const usd=v=>'$ '+Math.round(v).toLocaleString('es');
function sloParts(A){const d=state.req.d-1,N=state.need,P=[['ent','Entrada y balanceador',99.95,[1,2,3,6][d],''],['be','Backend',99.5,[1,2,3,6][d],''],['db','Base de datos',99.9,[1,2,2,3][d],'']];
  if(N.legacy!=='no')P.push(['leg','Sistema heredado',99.5,1,A.has('circuit')&&(A.has('cache')||A.has('degrade'))?'desacoplado por el cortacircuitos y el modo reducido':'']);
  if(N.ai!=='no')P.push(['llm','Proveedor del modelo',99.5,[1,1,2,2][d],A.has('degrade')?'hay respuesta sin IA si falla':'']);
  return P.map(p=>{const a=(state.av[p[0]]||p[2])/100;return {id:p[0],n:p[1],a:a*100,k:p[3],eff:1-Math.pow(1-a,p[3]),skip:p[4]};});}
function slo(A){const P=sloParts(A),on=P.filter(p=>!p.skip),comp=on.reduce((a,p)=>a*p.eff,1),t=TGT[state.req.d-1];return {P,comp,t,ok:comp>=t,weak:on.slice().sort((a,b)=>a.eff-b.eff)[0]};}
const PX={inst:['Instancia de backend al mes',70],dbn:['Nodo de base de datos al mes',250],cch:['Nodo de caché al mes',60],eng:['Ingeniero al mes',6000],aiq:['Una consulta de IA',0],aiday:['Consultas de IA al día',0]};
function px(k){if(state.px[k]!=null)return state.px[k];if(k==='aiq')return {no:0,chat:.01,extract:.002,agent:.08}[state.need.ai];if(k==='aiday')return state.need.ai==='no'?0:[200,5e3,5e4,5e5][state.req.e-1];return PX[k][1];}
function costs(A){const e=state.req.e-1,d=state.req.d-1,reg=A.has('multiregion')?2:1,L=[];
  const inst=Math.max([1,2,6,24][e],[1,2,3,3][d])*reg;L.push(['Backend',inst*px('inst'),inst+' instancias']);
  const dbn=(1+(A.has('failover')||A.has('activo')||A.has('dbrep')?1:0)+(A.has('readrep')?[0,1,2,4][e]:0))*(A.has('shard')?4:1)*reg;L.push(['Base de datos',dbn*px('dbn'),dbn+' nodos']);
  if(A.has('cache')){const c=[1,1,2,6][e]*(d>=2?2:1)*reg;L.push(['Caché',c*px('cch'),c+' nodos']);}
  const net=(A.has('lb')?25*reg:0)+(A.has('cdn')?[5,30,300,3000][e]:0)+(A.has('queue')||A.has('pubsub')?40*[1,1,3,10][e]:0)+(A.has('gateway')?[5,30,200,1500][e]:0);if(net)L.push(['Red, colas y entrega',net,'balanceador, CDN, mensajería, API']);
  const sec=(A.has('waf')?40*reg:0)+(A.has('secrets')?10:0)+(A.has('audit')?[20,80,400,2000][e]:0)+(A.has('hsm')?1500:0)+(A.has('dlp')?200:0)+(A.has('mtls')?inst*px('inst')*.1:0);if(sec)L.push(['Seguridad',sec,'WAF, bóveda, auditoría, HSM, malla']);
  if(A.has('backup'))L.push(['Copias y almacenamiento',[5,30,200,1500][e]*reg,'crece con los datos']);
  const infra=L.reduce((a,l)=>a+l[1],0);L.push(['Observabilidad',infra*.1,'10 % de la infraestructura']);
  if(state.need.ai!=='no')L.push(['Modelos de IA',px('aiday')*30*px('aiq'),Math.round(px('aiday')).toLocaleString('es')+' consultas al día']);
  const bu=burd(A)[1],fte=(bu<3?.05:bu<5.5?.25:bu<7.5?1:2.5)+(state.need.legacy!=='no'?.5:0);L.push(['Personas para operarlo',fte*px('eng'),String(fte).replace('.',',')+' ingenieros de dedicación']);
  const tot=L.reduce((a,l)=>a+l[1],0);return {L,tot,per:tot/USERS[e],fte};}
function renderNum(A){
  const S=slo(A),C=costs(A),bud=(1-S.t)*43200,exp=(1-S.comp)*43200,mx=Math.max(...C.L.map(l=>l[1]));
  $('pane-num').innerHTML=`<div><h2 class="sec-t">Presupuesto de error</h2><p class="sub">Un objetivo de ${REQ.d.tk[state.req.d-1]} no es una promesa de perfección: es un permiso para fallar un tiempo concreto cada mes.</p></div>
   <div class="sum3"><div><b>${mins(bud)}</b>de caída permitida cada 30 días</div><div><b style="color:var(--${S.ok?'ok':'bad'})">${mins(exp)}</b>de caída esperada</div><div><b>${mins(bud*.02)}</b>gastados en 1 hora disparan la alerta</div></div>
   <p class="sub">La alerta salta cuando se gasta el 2 % del presupuesto en una hora, es decir, a un ritmo 14,4 veces superior al sostenible. Mientras quede presupuesto se puede publicar; cuando se agota, se congelan los cambios y se trabaja en fiabilidad.</p>
   <div class="tgrp"><h2 class="sec-t" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">Disponibilidad compuesta<span class="pill ${S.ok?'ok':'bad'}">${S.ok?'Alcanza el objetivo':'No alcanza el objetivo'}</span></h2>
     <p class="sub">Las piezas en serie se multiplican; las réplicas en paralelo solo fallan si fallan todas. Cambia la disponibilidad de un nodo de cada pieza con el dato real de tu proveedor.</p>
     <div class="tbl" style="grid-template-columns:minmax(0,1.4fr) auto auto auto">
       <span class="h">Pieza</span><span class="h">Un nodo</span><span class="h">Réplicas</span><span class="h" style="text-align:right">Resultado</span>
       ${S.P.map(p=>`<span class="${p.skip?'off':''}">${p.n}</span><select class="isel" id="av-${p.id}" data-av="${p.id}" aria-label="Disponibilidad de un nodo de ${p.n}">${AVO.map(o=>`<option value="${o}"${o===p.a?' selected':''}>${String(o).replace('.',',')} %</option>`).join('')}</select><span class="v">× ${p.k}</span><span class="v ${p.skip?'off':''}">${pct(p.eff)}</span>${p.skip?`<span class="sub" style="grid-column:1/-1">No cuenta: ${p.skip}.</span>`:''}`).join('')}
       <span><b>Sistema completo</b></span><span></span><span></span><span class="v"><b>${pct(S.comp)}</b></span>
       <span>Objetivo</span><span></span><span></span><span class="v">${pct(S.t)}</span>
     </div>
     <p class="hintbox">El eslabón más débil es <b>${S.weak.n.toLowerCase()}</b> (${pct(S.weak.eff)}). ${S.ok?'Añadir réplicas a otras piezas ya no mejora el total de forma apreciable.':'Hasta que no mejores esa pieza, el sistema no puede llegar al objetivo: sube el nivel de disponibilidad, o desacóplala para que su caída no tumbe el resto.'}</p>
     <p class="note">Es un techo teórico: supone fallos independientes y conmutación instantánea. Los fallos reales suelen ser comunes a varias piezas (un despliegue, una configuración, una región), así que espera un resultado peor.</p></div>
   <div><h2 class="sec-t">Coste mensual estimado</h2><p class="sub">Un orden de magnitud para comparar decisiones, no un presupuesto. Los precios unitarios son valores de partida míos: sustitúyelos por los de la calculadora de tu proveedor.</p></div>
   <div class="sum3"><div><b>${usd(C.tot)}</b>al mes</div><div><b>${C.per<.01?'< $ 0,01':'$ '+C.per.toFixed(2).replace('.',',')}</b>por usuario y mes</div><div><b>${Math.round(C.L[C.L.length-1][1]/C.tot*100)} %</b>son personas</div></div>
   <div class="tbl" style="grid-template-columns:minmax(0,1fr) auto">${C.L.map(l=>`<span>${l[0]} <span class="sub">· ${l[2]}</span></span><span class="v">${usd(l[1])}</span><span class="cbar"><i style="width:${l[1]/mx*100}%"></i></span>`).join('')}</div>
   <div class="tgrp" style="border:0"><div class="th">Precios unitarios, en dólares</div>
     <div class="tbl" style="grid-template-columns:minmax(0,1fr) auto">${Object.keys(PX).filter(k=>state.need.ai!=='no'||(k!=='aiq'&&k!=='aiday')).map(k=>`<label for="px-${k}">${PX[k][0]}</label><input class="pxin" type="number" min="0" step="any" id="px-${k}" data-px="${k}" value="${px(k)}">`).join('')}</div>
     ${Object.keys(state.px).length?'<p class="note"><button class="linkb" id="px-reset">Volver a los precios de partida</button></p>':''}</div>
   <p class="note">Lo que más mueve la factura: el número de instancias (lo fijan la escala y las réplicas), la segunda región (lo duplica casi todo) y las personas que hacen falta para operar la complejidad que has elegido.</p>`;
}

/* ───────── Consistencia de datos: CAP y PACELC ───────── */
// Cada anomalía: on(A,c,mongo) devuelve qué la causa (lista vacía = no ocurre). fx = patrón que la cierra; si no hay, alt y sa lo explican.
const DAN=[
 {id:'lost',n:'Escrituras confirmadas que se pierden',de:'El sistema responde «guardado», el nodo principal cae antes de copiar el dato y la réplica que toma el relevo nunca lo recibió. El cliente tiene un justificante de algo que ya no existe.',
  on:(A,c,mongo)=>{const L=A.has('dbrep')?[]:['failover','multiregion'].filter(i=>A.has(i)).map(i=>PID[i].sh+' con copia asíncrona');if(mongo&&c==='a'&&A.has('dbrep'))L.push('confirmar con un solo nodo (w: 1)');return L;},fx:'dbrep'},
 {id:'stale',n:'Lecturas obsoletas',de:'Un usuario guarda un cambio, recarga la página y ve el dato antiguo: la lectura sale de una copia que todavía no se ha enterado.',
  on:A=>['readrep','cache','cdn','cqrs','es'].filter(i=>A.has(i)).map(i=>PID[i].sh),
  alt:'Lee del nodo principal justo después de escribir e invalida la caché al guardar.',sa:'Más carga sobre el nodo principal y menos provecho de las copias: devuelves parte de la latencia que habías ganado.'},
 {id:'dual',n:'Base de datos y eventos desalineados',de:'Guardas el pedido y después publicas el evento. Si el proceso muere entre los dos pasos, el pedido existe y nadie se entera, o al revés.',
  on:A=>A.has('outbox')?[]:['queue','pubsub','es','cqrs'].filter(i=>A.has(i)).map(i=>PID[i].sh+' sin Outbox'),fx:'outbox'},
 {id:'dist',n:'Operaciones a medias entre servicios',de:'Cobrar, reservar stock y crear el envío viven en tres bases de datos. No hay transacción que las abarque: si falla el tercer paso, los dos primeros ya están hechos.',
  on:A=>A.has('dbps')&&!A.has('saga')?[PID.dbps.sh+' sin Saga']:[],fx:'saga'},
 {id:'split',n:'Dos regiones aceptan escrituras distintas',de:'Durante la partición, cada región sigue vendiendo la última unidad del mismo producto. Al volver la red hay dos verdades y solo cabe una.',
  on:(A,c)=>A.has('multiregion')&&c==='a'?['Multi-región eligiendo disponibilidad']:[],
  alt:'Elige consistencia ante la partición, o diseña la reconciliación: última escritura gana, o tipos de datos que convergen solos (CRDT).',sa:'Última escritura gana descarta datos en silencio. Los CRDT solo sirven para algunas operaciones y complican el modelo. Elegir consistencia deja a una región sin poder escribir.'},
 {id:'shard',n:'Operaciones que cruzan fragmentos',de:'Una transferencia entre dos clientes que viven en fragmentos distintos ya no es una transacción local: es lenta, o directamente no es atómica.',
  on:A=>A.has('shard')?[PID.shard.sh]:[],
  alt:'Elige la clave de reparto para que casi todas las operaciones caigan en un solo fragmento.',sa:'La clave se decide una vez y cambiarla es una migración completa. Los informes que cruzan todos los fragmentos se van a un almacén aparte.'}
];
function dataModel(A){const mongo=state.tech.db==='mongo',c=state.cons||'c',rep=['failover','dbrep','readrep','multiregion'].some(i=>A.has(i)),sync=A.has('dbrep');
  const L=DAN.map(d=>({d,by:d.on(A,c,mongo)})),open={};L.forEach(x=>open[x.d.id]=x.by.length>0);
  const stale=L.find(x=>x.d.id==='stale').by,el=!sync||stale.length>0;
  const rpo=open.lost?'segundos':sync?'0 s':rep?'segundos':A.has('backup')?'minutos':'hasta 24 h';
  const rto=A.has('failover')||A.has('multiregion')||sync?'1 a 2 min':A.has('backup')?'horas':'un día o más';
  return {mongo,c,rep,sync,L,open,stale,P:rep?(c==='c'?'PC':'PA'):'',E:rep?(el?'EL':'EC'):'',el,rpo,rto,n:Object.values(open).filter(Boolean).length};}
const CONS={c:['Cedo disponibilidad','El lado que queda en minoría rechaza las escrituras hasta que vuelve la red. Nadie ve datos contradictorios; una parte de los usuarios ve errores.'],
 a:['Cedo consistencia','Los dos lados siguen aceptando escrituras. Nadie ve errores; cuando la red vuelve hay que reconciliar, y alguna escritura se descarta.']};
function consNote(M){return M.mongo?(M.c==='c'?'En MongoDB esto es escribir con w: "majority" y leer con readConcern "majority". Cada escritura espera a la mayoría de los nodos.':'En MongoDB esto es confirmar con un solo nodo (w: 1). Es más rápido, y si ese nodo cae antes de replicar, la escritura se revierte.')
  :(M.c==='c'?'Es el comportamiento natural de PostgreSQL y MySQL: solo el nodo principal escribe, y sin él no se escribe.':'PostgreSQL y MySQL no trabajan así de serie: necesitas replicación con varios nodos principales, que pocos equipos operan bien. Si de verdad lo quieres, revisa la base de datos en Tecnología.');}
function renderDat(A){
  const M=dataModel(A),db=TECH.db.o[state.tech.db].n;
  $('pane-dat').innerHTML=`<div><h2 class="sec-t">Consistencia de datos</h2><p class="sub">El teorema CAP solo te obliga a elegir cuando la red se parte. PACELC añade la otra mitad: sin partición sigues eligiendo, en cada lectura y cada escritura, entre latencia y consistencia.</p></div>
   <div class="tgrp"><div class="th">Si la red se parte entre réplicas</div>
     <div class="choice">${Object.keys(CONS).map(k=>`<button type="button" data-cons="${k}" aria-pressed="${state.cons===k}">${CONS[k][0]}</button>`).join('')}</div>
     <p class="sub">${state.cons?CONS[M.c][1]:'Aún no lo has decidido. Mientras tanto se asume lo que hace '+db+' por defecto: ceder disponibilidad.'}</p>
     <p class="sub"><span class="th">Con ${db}</span><br>${consNote(M)}</p></div>
   <div class="sum3"><div><b>${M.rep?M.P+' / '+M.E:'1 nodo'}</b>${M.rep?'tu posición PACELC':'sin réplicas de datos'}</div><div><b>${M.rpo}</b>de datos que puedes perder</div><div><b style="color:var(--${M.n?'warn':'ok'})">${M.n}</b>anomalías que aceptas</div></div>
   ${M.rep?`<div class="tbl" style="grid-template-columns:auto minmax(0,1fr)">
     <span class="v"><b>${M.P}</b></span><span>Con partición ${M.c==='c'?'mantienes la consistencia y cedes disponibilidad':'mantienes la disponibilidad y cedes consistencia'}.</span>
     <span class="v"><b>${M.E}</b></span><span>Sin partición ${M.el?'ganas latencia y cedes frescura del dato'+(M.sync?'':': la réplica se copia en asíncrono')+(M.stale.length?'; lees de '+M.stale.join(', '):'')+'.':'cada escritura espera a la réplica y cada lectura va al dato confirmado: cedes latencia a cambio de no ver nunca un dato viejo.'}</span></div>`
    :`<p class="hintbox">Con un solo nodo no hay réplicas que puedan quedar separadas, así que CAP no te pide nada. Lo que cedes es disponibilidad: si ese nodo cae, cae todo, y vuelves desde la última copia. <button class="linkb" data-fix="failover,dbrep">Añadir réplica con copia síncrona</button></p>`}
   <p class="note">Tiempo para volver a aceptar escrituras tras perder el nodo principal: ${M.rto}. Son órdenes de magnitud habituales, no mediciones: el dato real sale de un simulacro de conmutación.</p>
   <div><h2 class="sec-t">Anomalías</h2><p class="sub">Lo que tus usuarios pueden llegar a ver con las opciones activas. Cerrar una anomalía siempre cuesta algo; aceptarla también es una decisión, si queda escrita.</p></div>
   <div>${M.L.map(x=>{const on=x.by.length>0,d=x.d,f=d.fx&&PID[d.fx];return `<div class="scn"><h3>${d.n}<span class="pill ${on?'warn':'ok'}">${on?'La aceptas':'No ocurre'}</span></h3>
     <p><span class="th">Qué ve el usuario</span><br>${d.de}</p>
     ${on?`<p><span class="th">Lo causa</span><br>${x.by.join(', ')}.</p>
     <p><span class="th g">Cómo se cierra</span><br>${f?f.nm+'. '+f.de:d.alt}</p>
     <p><span class="th s">Qué cuesta cerrarla</span><br>${f?f.sa:d.sa}</p>
     ${f&&!A.has(d.fx)?`<div class="meta"><button class="linkb" data-fix="${d.fx}">Activar ${f.sh}</button></div>`:''}`:''}</div>`;}).join('')}</div>
   <p class="note">CAP no clasifica bases de datos, clasifica decisiones: un pago y un contador de visitas pueden vivir en el mismo sistema con respuestas distintas. Este panel aplica una sola respuesta a todo el sistema para que veas el coste.</p>`;
}

