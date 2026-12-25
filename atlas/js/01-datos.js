/* Atlas de Arquitectura · Datos: roles, piezas, estilos, patrones, requisitos y tecnologías.
   Scripts clásicos que comparten el ámbito global; el orden de carga importa (ver atlas-arquitectura.html). */
'use strict';
const $=id=>document.getElementById(id);
const fmt=n=>n.toFixed(1).replace('.',',');

/* ───────── Datos: roles ───────── */
const ROLE={
  domain:{c:0xc9a24a,n:'Dominio',d:'Reglas de negocio puras. No depende de nada exterior.'},
  app:{c:0xb0713a,n:'Aplicación',d:'Orquesta los casos de uso y coordina el dominio.'},
  port:{c:0x6f9a8b,n:'Puertos y contratos',d:'Interfaces que definen cómo se entra y cómo se sale.'},
  adapter:{c:0x6c86a6,n:'Adaptadores',d:'Traducen entre el mundo exterior y los puertos.'},
  infra:{c:0x7d828a,n:'Infraestructura',d:'Plataforma, frameworks y entorno de ejecución.'},
  data:{c:0x8a7aa0,n:'Datos',d:'Almacenamiento y estado persistente.'},
  bus:{c:0xa4474a,n:'Mensajería',d:'Transporte de mensajes y eventos.'},
  ext:{c:0xc9c6bd,n:'Externo',d:'Actores y sistemas fuera del límite del sistema.'}
};
const hx=c=>'#'+c.toString(16).padStart(6,'0');

/* ───────── Datos: constructores de piezas ───────── */
const rad=d=>d*Math.PI/180;
const pol=(deg,r,y)=>[r*Math.sin(rad(deg)),y,r*Math.cos(rad(deg))];
const hex=(id,r,label,w,h,p,o)=>Object.assign({id,s:'hex',r,label,w,h,p},o);
const cyl=(id,r,label,w,h,p,o)=>Object.assign({id,s:'cyl',r,label,w,h,p},o);
const box=(id,r,label,z,p,o)=>Object.assign({id,s:'box',r,label,w:z[0],h:z[1],d:z[2],p},o);
const sph=(id,r,label,w,p,o)=>Object.assign({id,s:'sph',r,label,w,h:w*2,p},o);

/* ───────── Datos: estilos ───────── */
function hexagonalNodes(){
  const n=[
    hex('infra','infra','Infraestructura',7.6,.5,[0,.25,0],{lp:[0,.5,6.85],desc:'Frameworks, servidores, drivers y red. Es lo que más cambia, por eso queda en el borde exterior.'}),
    hex('adap','adapter','Adaptadores',6.1,.6,[0,.8,0],{lp:[0,1.1,5.35],desc:'Implementaciones concretas de los puertos. Los primarios conducen la aplicación; los secundarios son conducidos por ella.'}),
    hex('port','port','Puertos',4.6,.6,[0,1.4,0],{lp:[0,1.7,3.9],desc:'Interfaces que pertenecen al núcleo. De entrada: lo que la aplicación ofrece. De salida: lo que la aplicación necesita.'}),
    hex('app','app','Aplicación · casos de uso',3.2,.7,[0,2.05,0],{lp:[0,2.4,2.5],desc:'Servicios de aplicación. Orquestan el dominio y hablan solo con puertos, nunca con tecnología concreta.'}),
    hex('dom','domain','Dominio',1.8,.9,[0,2.85,0],{desc:'Entidades, objetos de valor y reglas de negocio. Se prueba sin base de datos ni red.'})
  ];
  const drv=[[210,'REST / GraphQL','Web y móvil','Recibe peticiones HTTP y las convierte en llamadas a un puerto de entrada.'],
             [270,'Consumidor de eventos','Otro sistema','Escucha mensajes de otros sistemas y dispara casos de uso.'],
             [330,'CLI / tareas','Planificador','Lanza casos de uso por línea de comandos o por horario.']];
  const dvn=[[30,'Repositorio SQL','Base de datos','Implementa el puerto de persistencia sobre una base relacional.','cyl'],
             [90,'Publicador de eventos','Broker de mensajes','Implementa el puerto de notificación sobre un broker.','box'],
             [150,'Cliente HTTP','API de terceros','Implementa el puerto hacia un servicio externo.','box']];
  const e=[];
  drv.forEach((a,i)=>{
    n.push(box('da'+i,'adapter',a[1],[1.7,.5,.9],pol(a[0],4.65,1.35),{ry:rad(a[0]),desc:'Adaptador primario (conductor). '+a[3]}));
    n.push(sph('pi'+i,'port',i===0?'Puerto de entrada':'',.22,pol(a[0],3.4,1.92),{desc:'Puerto de entrada: interfaz que expone un caso de uso.'}));
    n.push(box('xe'+i,'ext',a[2],[1.8,1,1.2],pol(a[0],10.6,1.2),{ry:rad(a[0])}));
    e.push(['xe'+i,'da'+i],['da'+i,'pi'+i]);
  });
  dvn.forEach((a,i)=>{
    n.push(box('sa'+i,'adapter',a[1],[1.7,.5,.9],pol(a[0],4.65,1.35),{ry:rad(a[0]),desc:'Adaptador secundario (conducido). '+a[3]}));
    n.push(sph('po'+i,'port',i===0?'Puerto de salida':'',.22,pol(a[0],3.4,1.92),{desc:'Puerto de salida: interfaz que el núcleo define y la infraestructura implementa.'}));
    n.push(a[4]==='cyl'?cyl('xs'+i,'data',a[2],1,1.3,pol(a[0],10.6,1.2)):box('xs'+i,'ext',a[2],[1.8,1,1.2],pol(a[0],10.6,1.2),{ry:rad(a[0])}));
    e.push(['po'+i,'sa'+i],['sa'+i,'xs'+i]);
  });
  return {n,e};
}
function microNodes(){
  const names=['Pedidos','Catálogo','Pagos','Clientes','Envíos'], n=[], e=[];
  n.push(sph('cli','ext','Clientes',.8,[0,1,11]));
  n.push(box('gw','port','API Gateway',[6,.8,1.4],[0,1,7],{desc:'Entrada única: enruta, autentica y limita peticiones hacia los servicios.'}));
  n.push(box('disc','infra','Descubrimiento y configuración',[3.4,.8,1.4],[8.2,1,7]));
  n.push(box('bus','bus','Bus de eventos',[19,.5,1.2],[0,.25,-6.5],{desc:'Los servicios se avisan con eventos en lugar de llamarse en cadena.'}));
  names.forEach((nm,i)=>{const x=-8+i*4;
    n.push(hex('h'+i,'adapter','',1.9,.4,[x,.4,1.5]));
    n.push(hex('s'+i,'domain',nm,1.2,.9,[x,1.05,1.5],{desc:'Servicio autónomo con su propio ciclo de despliegue. Por dentro puede ser un hexágono completo.'}));
    n.push(cyl('d'+i,'data',i===0?'Una BD por servicio':'',.9,1,[x,.5,-2.8],{desc:'Cada servicio es dueño de sus datos. Nadie más los toca directamente.'}));
    e.push(['gw','s'+i],['s'+i,'d'+i],['d'+i,'bus']);
  });
  e.push(['cli','gw'],['disc','gw']);
  return {n,e};
}
function p2pNodes(){
  const n=[],e=[],k=7;
  for(let i=0;i<k;i++){ n.push(sph('p'+i,'app','Par '+'ABCDEFG'[i],.9,pol(i*360/k,7,i%2?2.6:1.1),{desc:'Cada par es cliente y servidor a la vez. No hay nodo central.'})); }
  for(let i=0;i<k;i++){ e.push(['p'+i,'p'+(i+1)%k],['p'+i,'p'+(i+3)%k]); }
  return {n,e};
}
const slab=(id,r,label,y,desc)=>box(id,r,label,[9,.7,6],[0,y,0],{lp:[0,y,3.05],desc});
const tier=(id,r,label,w,h,y,z,desc)=>cyl(id,r,label,w,h,[0,y,0],{lp:[0,y+h/2,z],desc});

const STY={
 hexagonal:{nm:'Hexagonal · puertos y adaptadores',fam:'mono',b:[3,4,3],ce:[9,8,10],bu:[3,3,2,0,3],
  re:'El negocio queda en el centro y la tecnología en el borde. Todo lo externo entra o sale por un puerto, y cada puerto tiene adaptadores intercambiables.',
  us:'El dominio es complejo y va a vivir años, o esperas cambiar de base de datos, de framework o de canal de entrada.',
  ga:'Núcleo que se prueba sin infraestructura, tecnología reemplazable, límites claros.',
  sa:'Más interfaces y mapeos entre capas; resulta excesivo para un CRUD simple. No escala por sí sola: define la estructura interna, no el despliegue.',
  ...hexagonalNodes()},
 capas:{nm:'En capas (N-tier)',fam:'mono',b:[3,3,3],ce:[8.5,6.5,10],bu:[2,1,2,0,1],
  re:'Capas horizontales apiladas. Cada una solo habla con la que tiene debajo.',
  us:'Aplicaciones de gestión corrientes, equipos pequeños, plazos cortos.',
  ga:'La conoce todo el mundo, arranca rápido, es fácil de explicar.',
  sa:'El dominio acaba dependiendo de la base de datos, los cambios cruzan todas las capas y solo escala como un bloque.',
  n:[sph('usr','ext','Usuarios',.7,[0,6.6,0]),
     slab('pres','adapter','Presentación',4.5,'Pantallas, controladores y validación de entrada.'),
     slab('apl','app','Aplicación · servicios',3.3,'Coordina operaciones y transacciones.'),
     slab('neg','domain','Lógica de negocio',2.1,'Reglas y cálculos del negocio.'),
     slab('per','port','Persistencia',.9,'Acceso a datos: consultas y mapeo de objetos.'),
     cyl('db','data','Base de datos',1.4,1.2,[7.5,.6,0])],
  e:[['usr','pres'],['pres','apl'],['apl','neg'],['neg','per'],['per','db']]},
 onion:{nm:'Cebolla · Clean Architecture',fam:'mono',b:[3,4,3],ce:[9,8,10],bu:[3,3,2,0,3],
  re:'Anillos concéntricos con una sola regla: las dependencias apuntan siempre hacia el centro.',
  us:'Mismos casos que la hexagonal, cuando quieres una regla de dependencia estricta entre varias capas internas.',
  ga:'Independencia de frameworks, de la interfaz y de la base de datos; reglas de negocio muy fáciles de probar.',
  sa:'Mucho código de paso entre anillos y una curva de aprendizaje real para el equipo.',
  n:[tier('fw','infra','Frameworks y drivers',7,.5,.25,6.2,'Web, base de datos, dispositivos. Detalles reemplazables.'),
     tier('ia','adapter','Adaptadores de interfaz',5.4,.6,.8,4.6,'Controladores, presentadores y gateways que convierten formatos.'),
     tier('uc','app','Casos de uso',3.8,.7,1.45,2.95,'Reglas específicas de la aplicación.'),
     tier('en','domain','Entidades',2.1,.9,2.25,0,'Reglas de negocio de toda la empresa.'),
     box('o1','infra','Interfaz web',[1.5,.5,.8],pol(70,6.2,.75),{ry:rad(70)}),
     box('o2','data','Base de datos',[1.5,.5,.8],pol(130,6.2,.75),{ry:rad(130)}),
     box('o3','infra','Dispositivos',[1.5,.5,.8],pol(230,6.2,.75),{ry:rad(230)}),
     box('o4','infra','Servicios externos',[1.5,.5,.8],pol(290,6.2,.75),{ry:rad(290)})],
  e:[['o1','uc'],['o2','uc'],['o3','uc'],['o4','uc']]},
 modular:{nm:'Monolito modular',fam:'mono',b:[3,4,3],ce:[8.5,7.5,10],bu:[2,2,1,0,2],
  re:'Un solo desplegable dividido en módulos de negocio con fronteras estrictas y API interna.',
  us:'Quieres orden de dominio sin pagar todavía el coste de un sistema distribuido.',
  ga:'Transacciones locales, un único despliegue, y un camino claro hacia microservicios si hiciera falta.',
  sa:'Se escala y se despliega todo junto; mantener las fronteras exige disciplina y herramientas.',
  n:[box('base','infra','Un solo desplegable',[13,.4,9],[0,.2,0],{lp:[0,.4,4.3]}),
     ...['Pedidos','Catálogo','Pagos','Clientes','Envíos','Notificaciones'].map((m,i)=>box('m'+i,'domain',m,[3.6,1.5,3.6],[-4.2+(i%3)*4.2,1.15,i<3?-2.1:2.1],{desc:'Módulo con su propio modelo. Los demás solo usan su API pública.'})),
     cyl('db','data','BD compartida · un esquema por módulo',1.5,1.2,[9,.6,0])],
  e:[['m0','m2'],['m0','m4'],['m3','m0'],['m2','m5'],['m1','db'],['m2','db']]},
 microkernel:{nm:'Microkernel · plug-ins',fam:'mono',b:[3,3,2.6],ce:[8,6.5,9],bu:[2,2,1,0,2],
  re:'Un núcleo mínimo y estable al que se enchufan extensiones independientes.',
  us:'Productos que cada cliente personaliza: editores, IDE, motores de reglas, sistemas de nómina.',
  ga:'Extensible sin tocar el núcleo; las funciones se añaden y se quitan en caliente.',
  sa:'El contrato de plug-ins es difícil de cambiar después, el núcleo es un punto único de fallo y un plug-in ajeno es un riesgo de seguridad.',
  n:[cyl('reg','port','Registro de plug-ins',3.4,.4,[0,.2,0],{lp:[0,.4,3]}),
     cyl('core','domain','Núcleo',2.4,1.4,[0,1.1,0],{desc:'Funcionalidad mínima y el contrato que deben cumplir las extensiones.'}),
     ...['impuestos','informes','pagos','idiomas','exportar','temas'].map((m,i)=>box('pl'+i,'adapter','Plug-in: '+m,[2,1,1.6],pol(i*60+30,6.5,.5),{ry:rad(i*60+30)}))],
  e:[0,1,2,3,4,5].map(i=>['core','pl'+i])},
 pipes:{nm:'Tuberías y filtros',fam:'mono',b:[3.5,5,3],ce:[9,9,9.5],bu:[3,3,4,1,3],
  re:'Los datos atraviesan una cadena de pasos independientes. Cada filtro hace una sola transformación.',
  us:'ETL, procesamiento de medios, compiladores, flujos de datos por lotes o en streaming.',
  ga:'Filtros reutilizables y recombinables; cada etapa escala por separado.',
  sa:'Mala para la interacción con usuarios, la latencia se acumula etapa a etapa y los errores a mitad de cadena son difíciles de tratar.',
  n:[sph('src','ext','Fuente',.9,[-9,1,0]),
     box('f1','app','Filtro: validar',[2.4,1.6,2.4],[-4.5,1,0]),
     box('f2','app','Filtro: transformar',[2.4,1.6,2.4],[0,1,0]),
     box('f3','app','Filtro: enriquecer',[2.4,1.6,2.4],[4.5,1,0]),
     cyl('snk','data','Sumidero',1.2,1.4,[9,1,0]),
     box('f4','app','Filtro: auditar',[2.4,1.6,2.4],[4.5,1,4.8]),
     cyl('arc','data','Archivo',1.1,1.2,[9,1,4.8])],
  e:[['src','f1'],['f1','f2'],['f2','f3'],['f3','snk'],['f2','f4'],['f4','arc']]},
 cliserv:{nm:'Cliente-servidor',fam:'mono',b:[2.5,3,3],ce:[7.5,6,9.5],bu:[1,1,2,0,1],
  re:'Los clientes piden y un servidor central responde y guarda el estado.',
  us:'Aplicaciones internas, herramientas sencillas, primeras versiones.',
  ga:'Lo más simple que funciona: un solo lugar para los datos y para el control.',
  sa:'El servidor es cuello de botella y punto único de fallo.',
  n:[box('c1','adapter','Cliente web',[2,1.2,1.6],[-8,1,-3.6]),box('c2','adapter','Cliente móvil',[2,1.2,1.6],[-8,1,0]),box('c3','adapter','Cliente de escritorio',[2,1.2,1.6],[-8,1,3.6]),
     box('srv','app','Servidor',[3.2,2.4,3.2],[0,1.2,0]),cyl('db','data','Base de datos',1.3,1.4,[7,.7,0])],
  e:[['c1','srv'],['c2','srv'],['c3','srv'],['srv','db']]},
 micro:{nm:'Microservicios',fam:'dist',b:[5,6.5,2.6],ce:[10,10,9.5],bu:[7,8,5,6,6],
  re:'Servicios pequeños alineados con el negocio, cada uno con sus datos y su despliegue.',
  us:'Varios equipos que deben entregar por separado y partes del sistema con cargas muy distintas.',
  ga:'Despliegue y escalado independientes, aislamiento de fallos, libertad tecnológica por servicio.',
  sa:'Consistencia eventual, operación muy compleja (observabilidad, red, versiones), más latencia y más superficie de ataque.',
  ...microNodes()},
 eda:{nm:'Orientada a eventos',fam:'dist',b:[5,6.5,2.6],ce:[10,10,9.5],bu:[6,7,4,7,6],
  re:'Los componentes no se llaman: publican hechos y reaccionan a los de otros a través de un broker.',
  us:'Flujos asíncronos, picos de carga, integración de muchos sistemas, tiempo casi real.',
  ga:'Desacoplamiento máximo, absorbe picos, es fácil añadir consumidores nuevos.',
  sa:'Cuesta seguir un flujo de punta a punta; hay que resolver orden, duplicados y consistencia eventual.',
  n:[cyl('top','port','Temas y streams',3.8,.3,[0,.15,0],{lp:[0,.3,3.4]}),
     cyl('brk','bus','Broker de eventos',2.6,1.2,[0,.9,0],{desc:'Recibe, guarda y reparte eventos. Productores y consumidores no se conocen.'}),
     ...['pedidos','pagos','sensores'].map((m,i)=>box('pr'+i,'app','Productor: '+m,[2.4,1.2,1.8],[-9,.8,-4+i*4])),
     ...['facturación','envíos','analítica','avisos'].map((m,i)=>box('co'+i,'adapter','Consumidor: '+m,[2.4,1.2,1.8],[9,.8,-5.4+i*3.6])),
     cyl('es','data','Almacén de eventos',1.4,1.2,[0,.6,-7.5])],
  e:[['pr0','brk'],['pr1','brk'],['pr2','brk'],['brk','co0'],['brk','co1'],['brk','co2'],['brk','co3'],['brk','es']]},
 soa:{nm:'SOA con bus empresarial',fam:'dist',b:[4,4.5,3],ce:[9,8.5,9.5],bu:[7,6,5,3,6],
  re:'Servicios de negocio grandes y reutilizables, integrados por un bus que enruta y transforma.',
  us:'Grandes empresas que integran sistemas heredados y paquetes comerciales.',
  ga:'Reutilización entre áreas, integración de sistemas heterogéneos, gobierno central.',
  sa:'El bus se vuelve cuello de botella y acumula lógica; el gobierno pesado frena los cambios.',
  n:[box('esb','bus','Bus de servicios empresarial',[16,.7,2],[0,1.6,0],{lp:[0,1.95,0]}),
     ...['clientes','pedidos','facturación'].map((m,i)=>box('sv'+i,'app','Servicio: '+m,[3.4,1.2,2],[-6+i*6,1.6,-5])),
     ...['ERP','CRM','Mainframe'].map((m,i)=>box('lg'+i,'infra',m,[3.4,1.2,2],[-6+i*6,1.6,5])),
     sph('pt','ext','Portal',.8,[-10.5,1.6,0]),sph('b2b','ext','Socios B2B',.8,[10.5,1.6,0]),
     cyl('db','data','BD corporativa',1.3,1.2,[0,.6,-9.2])],
  e:[['sv0','esb'],['sv1','esb'],['sv2','esb'],['lg0','esb'],['lg1','esb'],['lg2','esb'],['pt','esb'],['b2b','esb'],['sv1','db']]},
 serverless:{nm:'Serverless',fam:'dist',b:[5.5,7,3],ce:[9.5,10,9.5],bu:[4,5,5,5,3],
  re:'Funciones efímeras que se ejecutan por evento, apoyadas en servicios gestionados por el proveedor.',
  us:'Carga irregular o impredecible, equipos pequeños, productos que deben salir rápido.',
  ga:'Escala sola hasta cero, pagas por uso, casi no operas servidores.',
  sa:'Arranques en frío, dependencia del proveedor, límites de ejecución, y depurar en local es difícil.',
  n:[sph('cli','ext','Clientes',.8,[0,1,10]),
     box('gw','port','API Gateway',[5,.7,1.4],[0,1,6]),
     box('idp','infra','Identidad gestionada',[3,.8,1.4],[8,1,6]),
     ...['crearPedido','cobrar','notificar','redimensionar','informe','webhook'].map((m,i)=>box('fn'+i,'app','λ '+m,[1.3,1.3,1.3],[-4+(i%3)*4,1.6,i<3?2.4:-1],{desc:'Función sin estado. Vive lo que dura una invocación.'})),
     cyl('db','data','BD gestionada',1.2,1.2,[-6,.6,-6]),
     box('obj','data','Almacén de objetos',[2.6,1.2,1.8],[0,.6,-6]),
     box('q','bus','Cola de eventos',[3,.6,1.4],[6,.3,-6])],
  e:[['cli','gw'],['gw','idp'],['gw','fn0'],['gw','fn1'],['gw','fn2'],['fn0','db'],['fn1','q'],['q','fn5'],['obj','fn3'],['fn4','db'],['q','fn2']]},
 space:{nm:'Basada en espacios',fam:'dist',b:[6,8,2.6],ce:[10,10,9],bu:[9,9,1,7,8],
  re:'Quita la base de datos del camino de la petición: las unidades de proceso trabajan con datos en memoria replicados.',
  us:'Picos extremos e impredecibles: venta de entradas, subastas, apuestas.',
  ga:'Elasticidad casi lineal y latencia mínima; la base de datos deja de ser el cuello de botella.',
  sa:'Muy cara y difícil de probar; riesgo de perder datos en memoria y colisiones de datos entre réplicas.',
  n:[sph('usr','ext','Usuarios',.8,[0,1.6,8.6]),
     box('mw','bus','Middleware virtualizado',[17,.6,5],[0,.6,1],{lp:[0,.6,3.55],desc:'Mallas de mensajería, de datos y de proceso. Reparte peticiones y sincroniza las réplicas en memoria.'}),
     ...[0,1,2,3].map(i=>box('pu'+i,'app',i===0?'Unidad de proceso':'',[3,1.4,3],[-6+i*4,1.6,1],{desc:'Contiene la lógica y su propia copia de los datos en memoria.'})),
     ...[0,1,2,3].map(i=>box('mg'+i,'data',i===0?'Datos en memoria':'',[2.4,.5,2.4],[-6+i*4,2.55,1])),
     box('dm','infra','Gestor de despliegue',[4,.8,1.4],[-6,.4,-5]),
     box('pump','port','Bomba de datos asíncrona',[4,.8,1.4],[2,.4,-5]),
     cyl('db','data','BD persistente',1.3,1.2,[8.5,.6,-5])],
  e:[['usr','mw'],['mw','pump'],['pump','db'],['dm','mw']]},
 cqrs:{nm:'CQRS con event sourcing',fam:'dist',b:[4,5.5,3],ce:[9.5,9.5,10],bu:[6,8,3,7,7],
  re:'Escribir y leer usan modelos distintos. El estado se guarda como una secuencia de eventos y las lecturas se proyectan aparte.',
  us:'Dominios con auditoría obligatoria, muchas más lecturas que escrituras, o vistas muy distintas de los mismos datos.',
  ga:'Historial completo, lecturas optimizadas que escalan aparte, reconstrucción del estado en cualquier fecha.',
  sa:'Las lecturas van con retraso, evolucionar los eventos es delicado y hay el doble de modelos que mantener.',
  n:[sph('cli','ext','Cliente',.8,[0,1,9]),
     box('ca','port','API de comandos',[3.4,.8,1.6],[-5,1,5]),box('ch','app','Manejador de comandos',[3.4,1.2,2],[-5,1,1.5]),
     hex('ag','domain','Agregado',1.5,1,[-5,1,-2.2],{desc:'Valida el comando y emite eventos. Es la única fuente de verdad.'}),
     cyl('es','data','Almacén de eventos',1.4,1.3,[-5,.65,-6.5]),
     box('pj','bus','Proyecciones',[3.4,.8,1.6],[0,.6,-6.5],{desc:'Consumen eventos y actualizan los modelos de lectura, con cierto retraso.'}),
     cyl('rm','data','Modelo de lectura',1.4,1.3,[5,.65,-6.5]),
     box('qh','app','Manejador de consultas',[3.4,1.2,2],[5,1,1.5]),box('qa','port','API de consultas',[3.4,.8,1.6],[5,1,5])],
  e:[['cli','ca'],['ca','ch'],['ch','ag'],['ag','es'],['es','pj'],['pj','rm'],['rm','qh'],['qh','qa'],['qa','cli']]},
 p2p:{nm:'Entre pares (P2P)',fam:'dist',b:[5,6,1.5],ce:[9.5,9.5,7],bu:[2,6,4,6,6],
  re:'Todos los nodos son iguales: cada uno ofrece y consume recursos sin coordinador central.',
  us:'Distribución de contenido, redes descentralizadas, colaboración sin servidor.',
  ga:'Sin punto único de fallo; la capacidad crece con cada nodo que se une.',
  sa:'La confianza y la seguridad son difíciles, el rendimiento es impredecible y no hay una vista global coherente.',
  ...p2pNodes()},
 agentic:{nm:'Agéntica · agentes con herramientas',fam:'dist',b:[4,5,2],ce:[9,9,8.5],bu:[7,7,7,5,5],
  re:'Un modelo de lenguaje decide los pasos. Un orquestador planifica, llama a una herramienta, observa el resultado y repite; cuando hace falta, reparte trabajo entre subagentes.',
  us:'Tareas abiertas de varios pasos cuyo camino no se conoce de antemano: investigar, operar sistemas, programar, atender casos con muchas excepciones.',
  ga:'Resuelve tareas que no caben en un flujo fijo y crece añadiendo herramientas, sin reescribir la lógica.',
  sa:'No es determinista, cada tarea cuesta dinero y segundos, es difícil de probar y un texto malicioso puede desviar al agente. Si un flujo fijo resuelve el caso, el flujo fijo es mejor.',
  how:['Empieza sin agente: intenta el caso con una sola llamada al modelo dentro de un flujo fijo. Sube a agente solo si no alcanza.',
   'Escribe veinte o treinta tareas reales con su resultado esperado. Son tus evaluaciones: sin ellas no sabrás si un cambio mejora o empeora.',
   'Define pocas herramientas, con nombres y descripciones claras y entradas validadas contra un esquema. Exponlas por contrato: function calling o MCP.',
   'Programa el bucle: el modelo propone una acción, tu código la ejecuta, le devuelve el resultado y repite. Pon tope de pasos, de tiempo y de gasto.',
   'Da a cada herramienta el permiso mínimo y ejecuta las acciones en un entorno aislado. Lo irreversible espera la confirmación de una persona.',
   'Trata lo que llega de documentos, webs y herramientas como datos, nunca como órdenes.',
   'Guarda el estado fuera del modelo: memoria de la tarea, resultados intermedios y un punto desde el que reanudar.',
   'Registra una traza por paso y pasa las evaluaciones antes de publicar cada cambio de prompt, de herramienta o de modelo.',
   'Divide en subagentes solo cuando la tarea no quepa en un contexto o haya trabajo que pueda ir en paralelo: cada subagente multiplica el coste y los puntos de fallo.'],
  n:[sph('usr','ext','Usuario',.8,[0,1,10.5]),
     box('gr','port','Barandillas de entrada y salida',[6,.7,1.4],[0,1,6.5],{desc:'Filtran lo que entra y validan lo que sale. La respuesta del modelo nunca se ejecuta sin pasar por aquí.'}),
     hex('orq','domain','Orquestador · bucle del agente',2.3,1.2,[0,1.2,1.5],{desc:'Planifica, llama a una herramienta, observa el resultado y repite hasta terminar o agotar su presupuesto de pasos, tiempo y gasto.'}),
     ...['investigar','ejecutar','revisar'].map((m,i)=>hex('sa'+i,'app','Subagente: '+m,1.3,.9,[-5+i*5,.9,-3.8],{desc:'Recibe una subtarea acotada con su propio contexto y devuelve solo el resultado. Úsalo cuando el trabajo no quepa en un contexto o pueda ir en paralelo.'})),
     box('gw','infra','Pasarela de modelos',[3.4,.8,1.6],[-7.5,1,1.5],{desc:'Único punto por el que salen las llamadas al modelo: claves, registro, tope de gasto y cambio de proveedor.'}),
     sph('llm','ext','Modelo de lenguaje',.9,[-11.5,1.2,1.5]),
     box('tools','adapter','Herramientas · MCP',[3.4,.8,1.6],[7.5,1,1.5],{desc:'Lista cerrada de acciones que el agente puede pedir. Cada una valida su entrada y tiene el permiso mínimo.'}),
     box('sbx','infra','Entorno aislado',[3,.8,1.6],[11.6,1,1.5],{desc:'Donde se ejecutan las acciones y el código del agente, sin acceso al resto del sistema.'}),
     box('hum','ext','Aprobación humana',[2.8,.8,1.4],[7.5,1,6.5]),
     cyl('mem','data','Memoria y estado',1.2,1.2,[0,.6,-8.5],{desc:'Estado de la tarea y resultados intermedios, fuera del modelo, para poder reanudar y auditar.'}),
     box('obs','infra','Trazas y evaluaciones',[3.6,.6,1.4],[-7.5,.3,-8.5],{desc:'Una traza por paso y un conjunto de tareas de referencia que se pasa antes de cada cambio.'})],
  e:[['usr','gr'],['gr','orq'],['orq','gw'],['gw','llm'],['orq','tools'],['tools','sbx'],['orq','hum'],['orq','sa0'],['orq','sa1'],['orq','sa2'],['sa1','mem'],['orq','obs']]}
};
// arquitectura mixta: el estilo principal manda en la estructura; el segundo aporta su mejor base y sus topes, y suma su carga
function sty(sid){const a=STY[sid],m=sid===state.style&&state.mix&&STY[state.mix];if(!m)return a;
  return {b:a.b.map((v,i)=>Math.max(v,m.b[i])),ce:a.ce.map((v,i)=>Math.max(v,m.ce[i])),bu:a.bu.map((v,i)=>Math.max(v,m.bu[i])+(i===1||i===4?1:0))};}
const MIXN={'micro+hexagonal':'Cada microservicio es un hexágono por dentro. Es la combinación más habitual: un estilo decide el despliegue y el otro el orden interno.',
 'modular+eda':'Módulos que se avisan por eventos dentro de un solo desplegable. Es el paso previo natural a microservicios: pruebas las fronteras sin pagar la red.',
 'micro+eda':'Servicios que se avisan con eventos en lugar de llamarse en cadena: menos acoplamiento a cambio de consistencia eventual.',
 'cqrs+hexagonal':'El lado de escritura es un hexágono con dominio rico; el de lectura son proyecciones simples.',
 'serverless+eda':'Funciones que reaccionan a eventos: escala sola y pagas por uso, pero seguir un flujo de punta a punta cuesta.',
 'modular+hexagonal':'Cada módulo es un hexágono pequeño. Mucho orden y bastante código de paso.',
 'agentic+hexagonal':'El agente vive detrás de un puerto de salida. El dominio sigue siendo determinista y probado, y el modelo es un adaptador más que se puede cambiar.',
 'agentic+modular':'El agente es un módulo más con su propia frontera: el resto del monolito lo llama por su API y no sabe que dentro hay un modelo.',
 'agentic+eda':'Los agentes reaccionan a eventos y publican resultados. Absorbe tareas largas sin bloquear a nadie; el orden y los duplicados son problema tuyo.',
 'agentic+micro':'Cada agente es un servicio con su contrato. Solo compensa con varios equipos: sumas la complejidad de dos estilos distribuidos.'};
const mixNote=(a,b)=>MIXN[a+'+'+b]||MIXN[b+'+'+a]||'Combinación poco habitual. Asegúrate de que cada estilo resuelve un problema distinto y deja escrito dónde acaba uno y empieza el otro.';
const FAM={mono:'Un solo desplegable',dist:'Distribuidos'};
const SORDER=['hexagonal','onion','capas','modular','microkernel','pipes','cliserv','micro','eda','cqrs','soa','serverless','space','p2p','agentic'];

/* ───────── Datos: patrones (opciones) ───────── */
const CAT={disp:{n:'Disponibilidad y resiliencia',s:'Disponibilidad',a:270},esc:{n:'Escalabilidad y rendimiento',s:'Escalabilidad',a:90},seg:{n:'Seguridad',s:'Seguridad',a:0},int:{n:'Integración y evolución',s:'Integración',a:180}};
// g: [disp, esc, seg]   b: [costo, complejidad, latencia, consistencia, entrega]
const PAT=[
 ['backup','Backups','Copias de seguridad con recuperación a un punto','disp',[.3,0,.1],[.4,.2,0,0,.1],'Copias periódicas más registro continuo para volver a cualquier instante.','Recuperas datos tras un borrado o una corrupción.','Coste de almacenamiento y simulacros de restauración que hay que hacer de verdad.'],
 ['health','Health checks','Comprobaciones de salud y auto-reparación','disp',[.5,0,0],[.1,.2,0,0,.1],'La plataforma sondea cada instancia y reemplaza la que no responde.','Los fallos de instancia se curan solos en segundos.','Poco: hay que definir bien qué significa estar sano.'],
 ['retry','Reintentos','Reintentos con backoff e idempotencia','disp',[.3,0,0],[0,.3,.3,.1,.2],'Reintentar fallos transitorios con espera creciente, sobre operaciones idempotentes.','Los errores pasajeros de red dejan de verse.','Peor latencia en la cola, y cada operación debe poder repetirse sin efectos dobles.'],
 ['timeout','Bulkheads','Timeouts y compartimentos estancos','disp',[.4,.1,0],[.2,.4,0,0,.2],'Plazos máximos y recursos separados por dependencia.','Una dependencia lenta no hunde todo el sistema.','Recursos reservados que a veces sobran y valores que hay que ajustar con datos.'],
 ['failover','Activo-pasivo','Redundancia activo-pasivo','disp',[1.2,0,0],[1,.5,0,.2,.2],'Una segunda instancia en espera toma el relevo si la principal cae.','Sobrevives a la caída de un nodo con una interrupción breve.','Pagas una instancia que casi nunca trabaja; el cambio no es instantáneo.'],
 ['activo','Activo-activo','Redundancia activo-activo','disp',[1.2,.4,0],[1.2,.7,0,.5,.3],'Varias instancias atienden a la vez; si una cae, las otras siguen.','Sin interrupción al perder un nodo, y además reparte carga.','El estado compartido se complica: sesiones, bloqueos y escrituras concurrentes.'],
 ['multiaz','Multi-AZ','Varias zonas de disponibilidad','disp',[1,0,0],[.8,.4,.1,0,.1],'Réplicas en centros de datos separados de la misma región.','Aguantas la caída de un centro de datos entero.','Más infraestructura y tráfico entre zonas que se factura.'],
 ['circuit','Circuit breaker','Cortacircuitos','disp',[.5,0,0],[0,.4,0,0,.2],'Tras varios fallos, deja de llamar a una dependencia y responde rápido con error o alternativa.','Evitas fallos en cascada y das tiempo a recuperarse.','Umbrales que afinar y un camino alternativo que diseñar y probar.'],
 ['dbrep','Réplica síncrona','Replicación síncrona de la base de datos','disp',[.8,0,0],[.8,.4,.6,0,.1],'Cada escritura se confirma en dos nodos antes de responder.','No pierdes datos confirmados si cae el primario.','Cada escritura es más lenta y pagas una segunda base de datos.'],
 ['bluegreen','Blue-green','Despliegue blue-green o canary','disp',[.4,0,0],[.6,.4,0,0,.2],'La versión nueva convive con la vieja y recibe tráfico poco a poco.','Despliegas sin corte y vuelves atrás en segundos.','Infraestructura duplicada durante el despliegue y cambios de esquema compatibles hacia atrás.'],
 ['degrade','Degradación','Degradación elegante','disp',[.4,0,0],[0,.4,0,.2,.4],'Si falta una pieza, el sistema ofrece una versión reducida en lugar de un error.','El usuario sigue trabajando aunque algo esté caído.','Hay que diseñar y probar cada modo reducido; a veces se muestran datos viejos.'],
 ['multiregion','Multi-región','Despliegue en varias regiones','disp',[1.5,.3,0],[2,1.4,.3,1.2,.6],'El sistema completo vive en dos o más regiones geográficas.','Sobrevives a la caída de una región y acercas el servicio a los usuarios.','El coste casi se duplica y los datos entre regiones son eventualmente consistentes.'],
 ['chaos','Caos','Ingeniería del caos','disp',[.5,0,0],[.4,.3,0,0,.5],'Provocar fallos a propósito para comprobar que la recuperación funciona.','Descubres los fallos antes que tus usuarios.','Tiempo de ingeniería y un riesgo controlado en producción.'],

 ['lb','Balanceador','Balanceador de carga','esc',[.3,.5,0],[.3,.2,.1,0,.1],'Reparte peticiones entre instancias y aparta las que fallan.','Puedes sumar instancias y sobrevivir a la caída de una.','Un salto de red más y otro componente crítico que mantener redundante.'],
 ['autoscale','Autoescalado','Servicios sin estado con autoescalado','esc',[.3,1,0],[.5,.4,0,.1,.3],'Las instancias no guardan sesión, así que se crean y destruyen según la carga.','La capacidad sigue a la demanda sin intervención.','Todo el estado sale a un almacén externo; la factura deja de ser predecible.'],
 ['cache','Caché','Caché (cache-aside)','esc',[.1,.8,0],[.4,.4,-.6,.8,.2],'Guardar en memoria las lecturas frecuentes delante de la base de datos.','Lecturas mucho más rápidas y menos carga en la base de datos.','Puedes servir datos viejos; invalidar bien la caché es difícil.'],
 ['cdn','CDN','Red de distribución de contenido','esc',[.2,.4,.1],[.3,.2,-.4,.3,.1],'Servir contenido estático desde nodos cercanos al usuario.','Menos latencia global y menos tráfico al origen.','Las actualizaciones tardan en propagarse; hay que gestionar la purga.'],
 ['queue','Colas','Colas y procesamiento asíncrono','esc',[.3,.8,0],[.4,.6,.3,.8,.4],'El trabajo pesado se encola y se procesa aparte de la petición.','Absorbes picos y desacoplas productores de consumidores.','El resultado ya no es inmediato: consistencia eventual, duplicados y mensajes fallidos que tratar.'],
 ['readrep','Réplicas lectura','Réplicas de lectura','esc',[.2,.8,0],[.7,.4,0,.7,.1],'Copias de la base de datos que solo atienden consultas.','Las lecturas escalan sin tocar el primario.','Retraso de replicación: puedes no leer lo que acabas de escribir.'],
 ['backp','Rate limiting','Límite de peticiones y contrapresión','esc',[.2,.3,.2],[0,.2,0,0,.1],'Rechazar o frenar el exceso antes de que sature el sistema.','El sistema aguanta la sobrecarga y frena abusos.','Algunos usuarios legítimos reciben un rechazo en los picos.'],
 ['shard','Sharding','Particionado horizontal (sharding)','esc',[0,1.2,0],[.8,1.4,.1,.8,.9],'Repartir los datos entre varias bases según una clave.','Las escrituras escalan casi sin límite.','Las consultas y transacciones entre particiones se vuelven difíciles; rebalancear es doloroso.'],
 ['cqrs','CQRS','Separación de comandos y consultas','esc',[0,.8,0],[.4,.9,0,.9,.6],'Un modelo para escribir y otro, optimizado, para leer.','Lecturas y escrituras escalan y evolucionan por separado.','Dos modelos que mantener sincronizados y lecturas con retraso.'],
 ['dbps','BD por servicio','Base de datos por servicio','esc',[.3,.6,.1],[.6,.8,.2,1,.4],'Cada servicio es dueño exclusivo de su almacén.','Servicios realmente independientes para desplegar y escalar.','Adiós a los joins y a las transacciones entre servicios.'],

 ['tls','TLS','Cifrado en tránsito (TLS)','seg',[0,0,.6],[.1,.1,.1,0,0],'Todo el tráfico viaja cifrado.','Nadie lee ni altera los datos por el camino.','Gestión de certificados y un coste mínimo de CPU.'],
 ['authn','OIDC + MFA','Identidad centralizada con OIDC y MFA','seg',[0,0,.8],[.3,.3,.1,0,.2],'Un proveedor de identidad emite tokens; el acceso exige segundo factor.','Autenticación sólida y única para todo el sistema.','Dependes del proveedor de identidad y añades fricción al inicio de sesión.'],
 ['rbac','Mínimo privilegio','Autorización de mínimo privilegio (RBAC/ABAC)','seg',[0,0,.6],[0,.3,0,0,.3],'Cada identidad tiene solo los permisos que necesita.','Una cuenta comprometida hace poco daño.','Modelar y mantener permisos lleva tiempo y genera peticiones de acceso.'],
 ['secrets','Secretos','Gestor de secretos con rotación','seg',[0,0,.6],[.2,.3,0,0,.1],'Claves y contraseñas en una bóveda, con rotación automática.','Ningún secreto en el código ni en la configuración.','Otra dependencia crítica en el arranque de cada servicio.'],
 ['gateway','API Gateway','API Gateway','seg',[0,.2,.5],[.3,.3,.3,0,.1],'Una puerta única que autentica, valida y limita antes de llegar a los servicios.','Los controles se aplican en un solo sitio.','Un salto más y un componente por el que pasa todo.'],
 ['devsec','DevSecOps','Seguridad en el pipeline (DevSecOps)','seg',[0,0,.5],[.3,.2,0,0,.5],'Análisis de código, de dependencias y de imágenes en cada entrega.','Las vulnerabilidades se detectan antes de producción.','Pipelines más lentos y hallazgos que alguien tiene que clasificar.'],
 ['encrypt','Cifrado reposo','Cifrado en reposo','seg',[0,0,.5],[.2,.1,.2,0,0],'Discos, bases de datos y copias cifrados.','Un disco o un backup robado no expone datos.','Gestión de claves y una pequeña pérdida de rendimiento.'],
 ['waf','WAF','WAF y protección anti-DDoS','seg',[.2,0,.6],[.6,.2,.2,0,.1],'Filtrado de tráfico malicioso en el borde.','Frenas ataques web comunes y avalanchas de tráfico.','Coste mensual y falsos positivos que bloquean a usuarios reales.'],
 ['mtls','mTLS','Zero trust: mTLS y malla de servicios','seg',[0,0,.8],[.6,.9,.4,0,.3],'Cada servicio demuestra su identidad en cada llamada; la red interna no se da por segura.','Un intruso dentro de la red no puede moverse entre servicios.','Malla de servicios que operar, proxies en cada llamada y más difícil de depurar.'],
 ['segment','Segmentación','Segmentación de red','seg',[0,0,.6],[.3,.5,0,0,.3],'Redes separadas por función con reglas explícitas entre ellas.','Reduces el alcance de una intrusión.','Reglas de red que mantener; cada integración nueva pide abrir un camino.'],
 ['audit','Auditoría','Auditoría inmutable y SIEM','seg',[0,0,.4],[.8,.3,.1,0,.1],'Registro inalterable de quién hizo qué, con detección de anomalías.','Detectas incidentes y puedes demostrar lo ocurrido.','Mucho almacenamiento y alertas que alguien debe atender.'],
 ['hsm','HSM','HSM y tokenización de datos sensibles','seg',[0,0,.6],[1.2,.5,.3,0,.3],'Las claves viven en hardware dedicado y los datos sensibles se sustituyen por tokens.','Los datos más delicados nunca circulan en claro.','Hardware o servicio caro y una llamada extra por cada dato sensible.'],
 ['dlp','DLP','Clasificación de datos y prevención de fugas','seg',[0,0,.4],[.5,.3,.1,0,.4],'Etiquetar los datos por sensibilidad y vigilar su salida.','Sabes dónde están los datos críticos y evitas que se escapen.','Trabajo continuo de clasificación y trabas al intercambio legítimo.'],

 ['saga','Saga','Saga','int',[.2,.3,0],[0,.9,.2,.6,.6],'Una transacción de negocio repartida en pasos locales, cada uno con su compensación.','Coherencia de negocio entre servicios sin bloqueos distribuidos.','No hay aislamiento: se ven estados intermedios y hay que programar cada compensación.'],
 ['outbox','Outbox','Outbox transaccional','int',[.3,0,0],[.1,.5,.2,-.4,.3],'El evento se guarda en la misma transacción que el dato y se publica después.','Nunca cambias un dato sin publicar su evento, ni al revés.','Un proceso de reenvío que operar y consumidores que deben tolerar duplicados.'],
 ['pubsub','Pub/Sub','Publicar-suscribir','int',[.2,.5,0],[.2,.5,.1,.6,.2],'Un emisor publica y cualquier número de suscriptores recibe.','Añades consumidores sin tocar al emisor.','Menos control sobre quién depende de qué; orden y entrega son eventuales.'],
 ['es','Event sourcing','Event sourcing','int',[.2,.3,.3],[.5,1,0,.6,.7],'Guardar cada cambio como un evento y derivar el estado de ellos.','Auditoría completa y estado reconstruible en cualquier fecha.','Versionar eventos es delicado y las consultas requieren proyecciones.'],
 ['bff','BFF','Backend para cada frontend','int',[0,.2,.2],[.3,.4,0,0,.3],'Un backend a medida por tipo de cliente.','Cada cliente recibe justo lo que necesita.','Más servicios y lógica que tiende a duplicarse entre ellos.'],
 ['sidecar','Sidecar','Sidecar','int',[.1,0,.2],[.3,.4,.1,0,.1],'Un proceso auxiliar junto a cada servicio se ocupa de red, seguridad o telemetría.','Capacidades comunes sin tocar el código del servicio.','Más consumo por instancia y otro elemento que versionar.'],
 ['acl','Anticorrupción','Capa anticorrupción','int',[0,0,.1],[0,.4,.1,0,.3],'Una capa traduce el modelo de un sistema ajeno al tuyo.','Tu dominio no se contamina con conceptos heredados.','Código de traducción que mantener a cada cambio del otro lado.'],
 ['strangler','Strangler fig','Estrangulamiento gradual (strangler fig)','int',[.2,0,0],[.4,.5,.1,0,.3],'Sustituir un sistema viejo pieza a pieza detrás de una fachada.','Migras sin un gran salto y con marcha atrás.','Dos sistemas conviviendo durante meses o años.'],
 ['discovery','Discovery','Descubrimiento de servicios','int',[.3,.3,0],[.1,.4,0,0,.1],'Los servicios se registran y se encuentran por nombre.','Las instancias aparecen y desaparecen sin reconfigurar nada.','El registro pasa a ser una pieza crítica.']
].map(p=>({id:p[0],sh:p[1],nm:p[2],cat:p[3],g:p[4],b:p[5],de:p[6],ga:p[7],sa:p[8]}));
const PID=Object.fromEntries(PAT.map(p=>[p.id,p]));

/* ───────── Datos: requisitos ───────── */
const REQ={
 d:{n:'Disponibilidad',cat:'disp',i:0,tg:[3.5,5.5,8,9.5],tk:['99%','99,9%','99,99%','99,999%'],
    v:['hasta 3 días y 15 h de caída al año','hasta 8 h 46 min de caída al año','hasta 52 min de caída al año','hasta 5 min 15 s de caída al año'],
    s:['casi nada. Aceptas caídas largas y recuperación manual.','una segunda instancia en espera que pagas aunque no trabaje.','infraestructura duplicada o triplicada y escrituras más lentas por la réplica síncrona.','el coste casi se duplica y aceptas consistencia eventual entre regiones.'],
    pre:[['backup','health'],['backup','health','retry','timeout','lb','failover'],
         ['backup','health','retry','timeout','lb','activo','multiaz','circuit','dbrep','bluegreen','degrade'],
         ['backup','health','retry','timeout','lb','activo','multiaz','circuit','dbrep','bluegreen','degrade','multiregion','chaos']]},
 e:{n:'Escalabilidad',cat:'esc',i:1,tg:[3,5,7.5,9.5],tk:['1 mil','50 mil','1 millón','10 M+'],
    v:['usuarios · unas 10 peticiones/s','usuarios · unas 500 peticiones/s','usuarios · unas 10 mil peticiones/s','usuarios · más de 100 mil peticiones/s'],
    s:['nada. Una sola instancia basta.','la app debe quedar sin estado y la caché puede servir datos viejos.','consistencia eventual por lo asíncrono y más piezas que operar.','consultas y transacciones entre particiones; el modelo de datos se complica mucho.'],
    pre:[[],['lb','autoscale','cache'],['lb','autoscale','cache','cdn','queue','readrep','backp'],['lb','autoscale','cache','cdn','queue','readrep','backp','shard','cqrs']]},
 s:{n:'Seguridad',cat:'seg',i:2,tg:[4,6,8,9.5],tk:['Básica','Estándar','Alta','Regulada'],
    v:['TLS e inicio de sesión con segundo factor','OWASP Top 10, mínimo privilegio y secretos gestionados','zero trust, WAF, segmentación y auditoría','PCI-DSS o HIPAA: HSM, tokenización y DLP'],
    s:['un poco de fricción al iniciar sesión.','fricción diaria para el equipo: permisos, secretos y controles en el pipeline.','operación más compleja y latencia añadida en cada llamada interna.','coste alto y entregas más lentas por el cumplimiento.'],
    pre:[['tls','authn'],['tls','authn','rbac','secrets','gateway','devsec','encrypt'],
         ['tls','authn','rbac','secrets','gateway','devsec','encrypt','waf','mtls','segment','audit'],
         ['tls','authn','rbac','secrets','gateway','devsec','encrypt','waf','mtls','segment','audit','hsm','dlp']]}
};
const BUR=['Costo','Complejidad operativa','Latencia','Consistencia de datos','Velocidad de entrega'];
const BURN=['','','','más lleno = más eventual','más lleno = entregas más lentas'];

/* ───────── Datos: tecnología ───────── */
const TECH={
 be:{n:'Backend',o:{
  laravel:{n:'PHP · Laravel',sh:'PHP',
   v:['Trae casi todo de serie: ORM, colas, autenticación, validación, migraciones y tareas programadas.','Convenciones claras: un equipo pequeño entrega muy rápido.','Alojamiento barato y abundante; mucha gente lo conoce.'],
   s:['Cada petición arranca el framework: peor para tiempo real y conexiones largas (Octane y Reverb lo alivian).','Eloquent mezcla el modelo con la base de datos; en hexagonal o Clean hay que separarlos a mano.','Encaja peor en funciones serverless y en servicios muy pequeños.'],
   w:'Aplicaciones de gestión, monolitos en capas o modulares, y producto que debe salir pronto.'},
  node:{n:'JS · Node.js',sh:'JS',
   v:['Entrada y salida sin bloqueo: maneja miles de conexiones abiertas, ideal para tiempo real y APIs.','Arranca en milisegundos: natural para microservicios, eventos y serverless.','Un solo lenguaje en frontend y backend, y tipos compartidos con TypeScript.'],
   s:['No trae estructura: eliges framework (Express, Fastify, NestJS), ORM y convenciones tú mismo.','Un cálculo pesado bloquea el bucle de eventos y frena a todos.','Muchas dependencias pequeñas: más mantenimiento y más riesgo en la cadena de suministro.'],
   w:'Microservicios, sistemas orientados a eventos, serverless y cualquier cosa en tiempo real.'},
  java:{n:'Java · Spring',sh:'Java',
   v:['Tipado fuerte y herramientas maduras: aguanta bases de código enormes y equipos grandes.','La JVM usa todos los núcleos, con hilos reales y virtuales: rinde bien de forma sostenida.','Ecosistema empresarial completo con Spring: transacciones, mensajería, seguridad y observabilidad.'],
   s:['Más ceremonia y arranque lento: pesa en prototipos y en serverless.','Cada instancia consume más memoria.','Spring y su configuración tienen una curva seria.'],
   w:'Sistemas empresariales de muchos años, banca y sector regulado, equipos grandes y microservicios con mucha lógica.'},
  cpp:{n:'C++',sh:'C++',
   v:['Máximo rendimiento y control total de la memoria.','Acceso directo a hardware, GPU y bibliotecas nativas.','Sin pausas de recolector: latencias predecibles.'],
   s:['Desarrollo lento y caro; casi no hay frameworks web.','Un error de memoria es un fallo de seguridad.','Difícil encontrar gente y fácil equivocarse.'],
   w:'Motores de cálculo, baja latencia, audio y vídeo, sistemas embebidos. Como componente del sistema, no como backend web entero.'}},
  cr:[['Velocidad de entrega',{laravel:5,node:3,java:2,cpp:1}],['Tiempo real y concurrencia',{laravel:2,node:5,java:4,cpp:5}],['Estructura de serie',{laravel:5,node:2,java:4,cpp:1}],['Serverless y microservicios',{laravel:2,node:5,java:3,cpp:1}],['Cálculo intensivo',{laravel:2,node:2,java:4,cpp:5}],['Equipos grandes, larga vida',{laravel:3,node:3,java:5,cpp:3}],['Seguridad de tipos y memoria',{laravel:3,node:4,java:5,cpp:1}],['Sencillez para equipo pequeño',{laravel:5,node:4,java:2,cpp:1}]]},
 fe:{n:'Interfaz web',o:{
  react:{n:'React · Next.js',sh:'React',
   v:['Componentes y un ecosistema enorme: casi cualquier pieza de interfaz ya existe.','Con Next.js renderiza en servidor: buena primera carga y buen posicionamiento.','Comparte lenguaje y tipos con un backend en Node, y equipo con React Native.'],
   s:['Es una biblioteca, no un marco completo: estado, datos y formularios los eliges tú.','Añade una compilación y un segundo despliegue que mantener junto al backend.','El ecosistema se mueve rápido: las actualizaciones mayores obligan a reescribir partes.'],
   w:'Producto con mucha interacción, equipo que ya sabe JavaScript, o cuando también habrá app en React Native.'},
  angular:{n:'Angular',sh:'Angular',
   v:['Marco completo y con opinión: rutas, formularios, inyección de dependencias y pruebas vienen de serie.','TypeScript obligatorio y estructura uniforme: muchos equipos escriben igual.','Versiones previsibles y migraciones guiadas por herramienta.'],
   s:['Curva de aprendizaje larga y más código para lo mismo.','Pesado para páginas sencillas o un producto que aún busca forma.','Menos gente disponible que con React.'],
   w:'Aplicaciones internas grandes y de muchos años, con varios equipos y gusto por las reglas fijas.'},
  ssr:{n:'HTML del servidor · Livewire / HTMX',sh:'HTML',
   v:['La interfaz sale del mismo backend: un solo proyecto, un solo despliegue, sin API intermedia.','Primera carga rápida y contenido visible para buscadores sin trabajo extra.','Un equipo de backend entrega pantallas sin especialistas de frontend.'],
   s:['Cada interacción pasa por el servidor: se nota con mala red y no funciona sin conexión.','Interfaces muy dinámicas (arrastrar, edición en vivo, lienzos) se vuelven incómodas.','Ata la interfaz al backend: una app móvil necesitará una API aparte.'],
   w:'Sistemas de gestión, paneles y formularios con equipo pequeño. Es el camino corto con Laravel (Livewire, Blade) y también vale con Node o Java usando HTMX.'},
  three:{n:'Three.js · WebGL 3D',sh:'Three.js',
   v:['Escenas 3D en el navegador sin instalar nada: maquetas, configuradores de producto, gemelos digitales, mapas.','Resuelve cámara, luces, materiales y carga de modelos glTF; dentro de React se usa con React Three Fiber.','Este atlas está hecho con Three.js: una biblioteca cargada desde un CDN y un solo archivo.'],
   s:['No es un marco de aplicación: formularios, rutas, estado y accesibilidad los pone otra pieza o los escribes tú.','Lo que se dibuja en el lienzo es invisible para lectores de pantalla y buscadores: hay que repetir la información en HTML.','Pesa en móviles modestos (batería, memoria gráfica, carga de modelos) y pide gente con base de gráficos.','Su API cambia entre versiones: fija la versión y reserva tiempo para migrar.'],
   w:'El 3D es parte del producto: visualizar, configurar o simular. Úsalo como capa dentro de una interfaz hecha con otra opción, no como interfaz entera. Ninguna pregunta de Necesidad detecta este caso: sube a mano el peso de «3D y visualización».'}},
  cr:[['Interactividad rica',{react:5,angular:5,ssr:2,three:4}],['Velocidad de entrega',{react:4,angular:2,ssr:5,three:2}],['Estructura para equipos grandes',{react:3,angular:5,ssr:3,three:1}],['Primera carga y buscadores',{react:4,angular:3,ssr:5,three:1}],['3D y visualización',{react:2,angular:2,ssr:1,three:5}],['Sin equipo de frontend aparte',{react:2,angular:1,ssr:5,three:1}]]},
 mb:{n:'App móvil',o:{
  kotlin:{n:'Kotlin nativo',sh:'Kotlin',
   v:['Acceso completo e inmediato a todo Android: cámara, Bluetooth, segundo plano, widgets.','El mejor rendimiento y la experiencia más cuidada, con Jetpack Compose.','Es el lenguaje que Google recomienda para Android.'],
   s:['Solo cubre Android: iOS pide otra app en Swift, o Kotlin Multiplatform para compartir la lógica.','Dos bases de código y dos equipos si quieres las dos plataformas.'],
   w:'La app se centra en Android, usa mucho hardware del dispositivo o la experiencia nativa es parte del producto.'},
  rn:{n:'React Native',sh:'RN',
   v:['Una sola base de código para Android e iOS, con componentes nativos.','El equipo web (JS, TypeScript, React) puede hacer la app.','Se itera rápido y se comparte código con la web.'],
   s:['Las funciones de hardware poco comunes necesitan módulos nativos escritos aparte.','Rinde algo menos en animaciones y listas muy pesadas.','Las actualizaciones del framework a veces rompen dependencias.'],
   w:'Necesitas las dos plataformas pronto con un equipo pequeño, y la app es sobre todo pantallas, formularios y contenido.'},
  rust:{n:'Núcleo en Rust',sh:'Rust',
   v:['La lógica crítica se escribe una vez y corre igual en Android, iOS, web y servidor.','Rendimiento nativo y seguridad de memoria sin recolector.','Se combina con interfaz nativa (Kotlin, Swift) encima, o con Tauri para empaquetar una interfaz web.'],
   s:['No resuelve la interfaz: sigues necesitando Kotlin y Swift, o una vista web.','Curva de aprendizaje alta y un puente entre lenguajes que mantener.','Compilaciones lentas y poca gente disponible.'],
   w:'Hay un núcleo exigente o sensible que debe ser idéntico en todas las plataformas: cifrado, motor sin conexión, audio, vídeo.'}},
  cr:[['Una base para Android e iOS',{kotlin:2,rn:5,rust:3}],['Acceso al dispositivo',{kotlin:5,rn:2,rust:3}],['Rendimiento',{kotlin:5,rn:3,rust:5}],['Velocidad de entrega',{kotlin:3,rn:5,rust:2}],['Aprovechar al equipo web',{kotlin:1,rn:5,rust:1}],['Lógica crítica compartida',{kotlin:3,rn:2,rust:5}]]},
 db:{n:'Base de datos',o:{
  sql:{n:'PostgreSQL / MySQL',sub:'relacional',sh:'SQL',
   v:['Transacciones ACID e integridad referencial garantizadas por la base de datos.','Joins y SQL: informes y consultas imprevistas sin rediseñar nada.','Décadas de madurez, herramientas y gente que la domina.'],
   s:['Repartir escrituras entre varias máquinas es difícil: el sharding es manual.','Cada cambio de esquema exige una migración coordinada.','Guardar estructuras anidadas o muy variables resulta incómodo.'],
   w:'Dinero, pedidos, inventario y todo lo que exija coherencia estricta e informes.'},
  mongo:{n:'MongoDB',sub:'documentos',sh:'MongoDB',
   v:['Esquema flexible: cada documento puede evolucionar sin migraciones.','Un documento equivale a un agregado: se lee y se escribe de una vez.','Réplicas y sharding integrados: las escrituras escalan en horizontal.'],
   s:['Las relaciones se resuelven en la aplicación; los joins ($lookup) son limitados y caros.','La integridad entre colecciones depende de tu código, no de la base de datos.','Las transacciones de varios documentos existen, pero cuestan más y se usan con cuidado.'],
   w:'Catálogos, contenidos, eventos, telemetría y datos de forma variable con mucho volumen.'}},
  cr:[['Transacciones e integridad',{sql:5,mongo:3}],['Esquema flexible',{sql:2,mongo:5}],['Escala de escrituras',{sql:2,mongo:5}],['Consultas e informes',{sql:5,mongo:2}],['Encaje con agregados',{sql:3,mongo:5}]]},
 cl:{n:'Nube',o:{
  aws:{n:'AWS',sub:'Amazon',sh:'AWS',
   v:['El catálogo más amplio y maduro: casi siempre existe un servicio para lo que necesitas.','La comunidad, la documentación y la oferta de profesionales más grandes.','Muchas opciones para cada pieza: cómputo, datos, redes y seguridad.'],
   s:['Tanta oferta abruma: elegir y configurar bien lleva tiempo.','La factura es difícil de predecir y de leer.','Los permisos (IAM) son potentes pero tienen una curva dura.'],
   w:'Necesitas servicios muy concretos, amplitud de opciones o contratar gente con experiencia fácilmente.'},
  gcp:{n:'Google Cloud',sub:'Google',sh:'Google',
   v:['Kubernetes y contenedores de referencia: GKE y Cloud Run son sencillos y sólidos.','Muy fuerte en datos y analítica: BigQuery, Pub/Sub, Spanner.','Red global propia y descuentos por uso sostenido sin compromiso previo.'],
   s:['Catálogo más corto y menos opciones por pieza.','Menos profesionales y socios con experiencia en el mercado.','Fama de retirar o cambiar productos; conviene mirar el ciclo de vida de cada servicio.'],
   w:'El peso está en datos, analítica o aprendizaje automático, o todo corre en contenedores.'},
  azure:{n:'Azure',sub:'Microsoft',sh:'Azure',
   v:['Se integra con lo que muchas empresas ya tienen: Entra ID, Microsoft 365, Windows, .NET.','Buena oferta híbrida para conectar centros de datos propios.','Amplio catálogo de certificaciones de cumplimiento y contratos empresariales.'],
   s:['Experiencia menos uniforme entre servicios; los nombres cambian a menudo.','Brilla con tecnología Microsoft; con otras pilas aporta menos ventaja.','El portal y el modelo de recursos tienen su propia curva.'],
   w:'La empresa ya vive en Microsoft, o el sector es regulado y exige identidad corporativa.'}},
  cr:[['Amplitud de catálogo',{aws:5,gcp:3,azure:4}],['Contenedores y Kubernetes',{aws:4,gcp:5,azure:4}],['Datos y analítica',{aws:4,gcp:5,azure:4}],['Identidad corporativa',{aws:3,gcp:3,azure:5}],['Sencillez para empezar',{aws:3,gcp:4,azure:3}],['Profesionales disponibles',{aws:5,gcp:3,azure:4}]]}
};
// servicio equivalente por nube: [AWS, Google Cloud, Azure]; null = se resuelve en el código
const SV={
 backup:['AWS Backup · RDS PITR','Cloud SQL backups y PITR','Azure Backup'],health:['ELB health checks · Auto Scaling','Autohealing en grupos de instancias','Sondeos de salud en VM Scale Sets'],
 retry:null,timeout:null,circuit:null,degrade:null,acl:null,
 failover:['RDS Multi-AZ en espera','Cloud SQL alta disponibilidad','Azure SQL failover groups'],activo:['ALB + Auto Scaling group','Cloud Load Balancing + grupos gestionados','Load Balancer + VM Scale Sets'],
 multiaz:['Zonas de disponibilidad','Zonas dentro de la región','Availability Zones'],dbrep:['Aurora · RDS Multi-AZ','Cloud SQL HA · Spanner','Azure SQL con redundancia de zona'],
 bluegreen:['CodeDeploy','Cloud Deploy · reparto de tráfico en Cloud Run','Deployment slots de App Service'],multiregion:['Route 53 · Aurora Global · DynamoDB global tables','Balanceador global · Spanner','Front Door · Cosmos DB'],
 chaos:['AWS Fault Injection Service','Sin servicio propio: Chaos Mesh o Litmus sobre GKE','Azure Chaos Studio'],
 lb:['Elastic Load Balancing','Cloud Load Balancing','Azure Load Balancer · Application Gateway'],autoscale:['ECS/Fargate · Auto Scaling','Cloud Run · GKE Autopilot','Container Apps · VM Scale Sets'],
 cache:['ElastiCache','Memorystore','Azure Cache for Redis'],cdn:['CloudFront','Cloud CDN','Azure Front Door'],queue:['SQS','Pub/Sub · Cloud Tasks','Service Bus · Queue Storage'],
 readrep:['Réplicas de lectura de RDS','Réplicas de lectura de Cloud SQL','Read scale-out de Azure SQL'],backp:['Throttling de API Gateway · reglas de WAF','Apigee · Cloud Armor','Políticas de API Management'],
 shard:['DynamoDB · Aurora Limitless','Spanner · Bigtable','Cosmos DB'],cqrs:['DynamoDB Streams + OpenSearch','Pub/Sub + BigQuery','Change feed de Cosmos DB + AI Search'],dbps:['Una instancia RDS o tabla DynamoDB por servicio','Una instancia Cloud SQL o Firestore por servicio','Una base Azure SQL o Cosmos DB por servicio'],
 tls:['Certificate Manager (ACM)','Certificate Manager','Key Vault · certificados gestionados'],authn:['Cognito · IAM Identity Center','Identity Platform','Microsoft Entra ID'],rbac:['IAM','Cloud IAM','Azure RBAC'],
 secrets:['Secrets Manager','Secret Manager','Key Vault'],gateway:['API Gateway','API Gateway · Apigee','API Management'],devsec:['Inspector · CodeGuru Security','Artifact Analysis · Security Command Center','Defender for Cloud'],
 encrypt:['KMS','Cloud KMS','Key Vault'],waf:['AWS WAF + Shield','Cloud Armor','Azure WAF + DDoS Protection'],mtls:['VPC Lattice · Istio sobre EKS','Cloud Service Mesh','Complemento Istio de AKS'],
 segment:['VPC + security groups','VPC + reglas de firewall','VNet + network security groups'],audit:['CloudTrail + Security Hub','Cloud Audit Logs + Security Command Center','Activity Log + Microsoft Sentinel'],
 hsm:['CloudHSM','Cloud HSM','Managed HSM'],dlp:['Macie','Sensitive Data Protection','Microsoft Purview'],
 saga:['Step Functions','Workflows','Durable Functions'],outbox:['DynamoDB Streams · DMS','Datastream','Change feed de Cosmos DB'],pubsub:['SNS · EventBridge','Pub/Sub','Event Grid'],
 es:['DynamoDB + Kinesis','Firestore + Pub/Sub','Cosmos DB + Event Hubs'],bff:['API Gateway + Lambda · AppSync','Cloud Run','API Management + Functions'],sidecar:['Contenedores auxiliares en ECS/EKS','Sidecars en GKE o Cloud Run','AKS · Dapr en Container Apps'],
 strangler:['Reglas de ruta en ALB o API Gateway','Mapas de URL del balanceador · Apigee','Front Door · API Management'],discovery:['Cloud Map','Service Directory','DNS de AKS · Container Apps']
};
// archivos por patrón: i = infraestructura (común), l = Laravel, n = Node
const PF={
 backup:{i:['infra/backup.tf  # política de copias y retención','docs/runbooks/restauracion.md']},
 health:{l:['routes/health.php','app/Http/Controllers/HealthController.php'],n:['src/http/health.routes.ts']},
 retry:{l:['app/Support/Retry.php','app/Http/Middleware/IdempotencyKey.php'],n:['src/shared/retry.ts','src/http/middleware/idempotency.ts']},
 timeout:{l:['config/timeouts.php','app/Support/Bulkhead.php'],n:['src/config/timeouts.ts','src/shared/bulkhead.ts']},
 failover:{i:['infra/database.tf  # instancia en espera','docs/runbooks/failover.md']},
 activo:{i:['infra/compute.tf  # mínimo dos instancias'],l:['config/session.php  # sesiones fuera del servidor'],n:['src/config/session.ts  # sesiones fuera del proceso']},
 multiaz:{i:['infra/network.tf  # subredes en tres zonas']},
 circuit:{l:['app/Support/CircuitBreaker.php'],n:['src/shared/circuit-breaker.ts']},
 dbrep:{i:['infra/database.tf  # réplica síncrona']},
 bluegreen:{i:['.github/workflows/deploy.yml','infra/deploy.tf  # dos entornos y reparto de tráfico']},
 degrade:{l:['app/Support/Fallback.php','config/features.php'],n:['src/shared/fallback.ts','src/config/features.ts']},
 multiregion:{i:['infra/regions/primary.tf','infra/regions/secondary.tf','infra/dns.tf  # enrutado según salud']},
 chaos:{i:['chaos/experiments/caida-de-zona.yml','docs/runbooks/dia-de-juego.md']},
 lb:{i:['infra/load-balancer.tf']},
 autoscale:{i:['Dockerfile','infra/autoscaling.tf']},
 cache:{l:['config/cache.php','app/Repositories/CachedProductRepository.php'],n:['src/infra/cache/redis.ts','src/infra/cache/cached-product.repository.ts']},
 cdn:{i:['infra/cdn.tf']},
 queue:{l:['config/queue.php','app/Jobs/ProcessOrder.php'],n:['src/infra/queue/queue.ts','src/workers/process-order.worker.ts']},
 readrep:{i:['infra/database.tf  # réplicas de lectura'],l:['config/database.php  # conexiones read y write'],n:['src/infra/db/pool.ts  # un pool de lectura y otro de escritura']},
 backp:{l:['app/Providers/AppServiceProvider.php  # RateLimiter::for(...)'],n:['src/http/middleware/rate-limit.ts']},
 shard:{l:['config/database.php  # una conexión por partición','app/Support/ShardResolver.php'],n:['src/infra/db/shard-resolver.ts']},
 cqrs:{l:['app/Commands/CreateOrder.php','app/Queries/GetOrderSummary.php','app/Projections/OrderSummaryProjector.php'],n:['src/commands/create-order.handler.ts','src/queries/get-order-summary.handler.ts','src/projections/order-summary.projector.ts']},
 dbps:{i:['services/<servicio>/migrations/','infra/databases.tf  # una base por servicio']},
 tls:{i:['infra/certificates.tf'],l:['app/Http/Middleware/ForceHttps.php'],n:['src/http/middleware/hsts.ts']},
 authn:{l:['config/auth.php','app/Http/Middleware/VerifyJwt.php'],n:['src/auth/oidc.ts','src/http/middleware/auth.ts']},
 rbac:{l:['app/Policies/OrderPolicy.php','database/seeders/RolesSeeder.php'],n:['src/auth/permissions.ts','src/http/middleware/authorize.ts']},
 secrets:{i:['infra/secrets.tf','.env.example  # solo nombres, nunca valores']},
 gateway:{i:['infra/api-gateway.tf','openapi.yaml']},
 devsec:{i:['.github/workflows/security.yml','.github/dependabot.yml']},
 encrypt:{i:['infra/kms.tf'],l:['app/Models/Customer.php  # atributos con cast cifrado'],n:['src/infra/crypto/field-encryption.ts']},
 waf:{i:['infra/waf.tf']},
 mtls:{i:['k8s/mesh/peer-authentication.yaml','k8s/mesh/authorization-policy.yaml']},
 segment:{i:['infra/network.tf  # subredes privadas','infra/firewall.tf']},
 audit:{i:['infra/audit.tf  # almacenamiento inmutable'],l:['app/Listeners/WriteAuditLog.php','config/logging.php'],n:['src/audit/audit-logger.ts']},
 hsm:{i:['infra/hsm.tf'],l:['app/Services/Tokenizer.php'],n:['src/security/tokenizer.ts']},
 dlp:{i:['docs/clasificacion-de-datos.md','infra/dlp.tf']},
 saga:{l:['app/Sagas/PlaceOrderSaga.php','app/Sagas/Steps/ReserveStock.php'],n:['src/sagas/place-order.saga.ts','src/sagas/steps/reserve-stock.ts']},
 outbox:{l:['database/migrations/create_outbox_table.php','app/Console/Commands/RelayOutbox.php'],n:['migrations/create_outbox','src/workers/outbox-relay.ts']},
 pubsub:{l:['app/Events/OrderPlaced.php','app/Listeners/SendInvoice.php'],n:['src/events/order-placed.ts','src/subscribers/send-invoice.ts']},
 es:{l:['app/Domain/Order/Events/OrderPlaced.php','app/EventStore/EventStore.php','app/Projections/OrderProjector.php'],n:['src/domain/order/events/order-placed.ts','src/event-store/event-store.ts','src/projections/order.projector.ts']},
 bff:{i:['apps/bff-web/','apps/bff-mobile/']},
 sidecar:{i:['k8s/deployment.yaml  # contenedor auxiliar junto al servicio']},
 acl:{l:['app/Integrations/Legacy/LegacyOrderTranslator.php'],n:['src/integrations/legacy/legacy-order.translator.ts']},
 strangler:{i:['infra/routing.tf  # reglas ruta a ruta entre lo viejo y lo nuevo']},
 discovery:{i:['infra/service-registry.tf']}
};
// árbol de archivos por estilo. {R}/{r} = adaptador de persistencia según la base de datos elegida
const TR={
 hexagonal:{l:`app/
  Domain/Order/
    Order.php  # entidad
    OrderStatus.php  # objeto de valor
    Events/OrderPlaced.php
  Application/
    UseCases/PlaceOrder.php
    Ports/In/PlaceOrderUseCase.php  # puerto de entrada
    Ports/Out/OrderRepository.php  # puerto de salida
    Ports/Out/PaymentGateway.php
  Infrastructure/
    Http/Controllers/OrderController.php  # adaptador primario
    Console/ImportOrdersCommand.php  # adaptador primario
    Persistence/{R}OrderRepository.php  # adaptador secundario
    Payment/HttpPaymentGateway.php
    Messaging/QueueEventPublisher.php
  Providers/HexagonServiceProvider.php  # une puertos con adaptadores
tests/Unit/Domain/OrderTest.php  # sin base de datos`,
  n:`src/
  domain/order/
    order.ts  # entidad
    order-status.ts  # objeto de valor
    events/order-placed.ts
  application/
    use-cases/place-order.ts
    ports/in/place-order.use-case.ts  # puerto de entrada
    ports/out/order.repository.ts  # puerto de salida
    ports/out/payment.gateway.ts
  infrastructure/
    http/order.controller.ts  # adaptador primario
    cli/import-orders.ts  # adaptador primario
    persistence/{r}-order.repository.ts  # adaptador secundario
    payment/http-payment.gateway.ts
    messaging/queue-event.publisher.ts
  main.ts  # une puertos con adaptadores
test/domain/order.spec.ts  # sin base de datos`},
 onion:{l:`app/
  Domain/Entities/Order.php  # anillo central
  Application/
    UseCases/PlaceOrder/PlaceOrder.php
    UseCases/PlaceOrder/PlaceOrderInput.php
    UseCases/PlaceOrder/PlaceOrderOutput.php
    Contracts/OrderGateway.php
  Interface/
    Controllers/OrderController.php
    Presenters/OrderPresenter.php
    Gateways/{R}OrderGateway.php
  Framework/
    Providers/BindingsServiceProvider.php
routes/api.php
tests/Architecture/DependencyRuleTest.php  # nada apunta hacia afuera`,
  n:`src/
  entities/order.ts  # anillo central
  use-cases/place-order/
    place-order.ts
    place-order.input.ts
    place-order.output.ts
    order.gateway.ts  # contrato
  interface-adapters/
    controllers/order.controller.ts
    presenters/order.presenter.ts
    gateways/{r}-order.gateway.ts
  frameworks/
    web/server.ts
    db/client.ts
.dependency-cruiser.js  # nada apunta hacia afuera`},
 capas:{l:`routes/web.php
app/
  Http/Controllers/OrderController.php  # presentación
  Http/Requests/StoreOrderRequest.php
  Services/OrderService.php  # negocio
  Repositories/OrderRepository.php  # persistencia
  Models/Order.php
resources/views/orders/index.blade.php
database/migrations/`,
  n:`src/
  routes/order.routes.ts  # presentación
  controllers/order.controller.ts
  services/order.service.ts  # negocio
  repositories/order.repository.ts  # persistencia
  models/order.model.ts
  app.ts`},
 modular:{l:`app/Modules/
  Orders/
    Api/OrdersFacade.php  # única puerta pública del módulo
    Domain/
    Http/
    Database/migrations/
    OrdersServiceProvider.php
  Catalog/
  Payments/
tests/Architecture/ModuleBoundariesTest.php  # vigila las fronteras`,
  n:`src/modules/
  orders/
    index.ts  # única puerta pública del módulo
    domain/
    http/
    db/
  catalog/
  payments/
src/main.ts
.dependency-cruiser.js  # vigila las fronteras`},
 microkernel:{l:`app/Core/
  Kernel.php
  PluginRegistry.php
  Contracts/Plugin.php  # contrato de las extensiones
plugins/
  Taxes/TaxesPlugin.php
  Taxes/plugin.json
  Reports/ReportsPlugin.php
config/plugins.php  # qué se carga`,
  n:`src/core/
  kernel.ts
  plugin-registry.ts
  plugin.ts  # contrato de las extensiones
plugins/
  taxes/index.ts
  taxes/plugin.json
  reports/index.ts
plugins.config.json  # qué se carga`},
 pipes:{l:`app/Pipelines/
  ImportOrdersPipeline.php  # encadena los filtros
  Filters/ValidateRow.php
  Filters/TransformRow.php
  Filters/EnrichRow.php
  Filters/AuditRow.php
  Sinks/OrderSink.php
app/Console/Commands/RunImport.php`,
  n:`src/pipeline/
  pipeline.ts  # encadena los filtros con streams
  sources/csv.source.ts
  filters/validate.ts
  filters/transform.ts
  filters/enrich.ts
  filters/audit.ts
  sinks/order.sink.ts
src/cli/run-import.ts`},
 cliserv:{l:`routes/api.php
app/
  Http/Controllers/Api/OrderController.php
  Http/Resources/OrderResource.php
  Models/Order.php
client/
  src/api/client.ts  # el cliente solo conoce la API`,
  n:`server/src/
  app.ts
  routes/order.routes.ts
  models/order.model.ts
client/
  src/api/client.ts  # el cliente solo conoce la API`},
 micro:{l:`services/
  orders/  # una aplicación Laravel completa
    app/
    routes/api.php
    database/migrations/  # su propia base de datos
    Dockerfile
  payments/
  catalog/
gateway/routes.yaml
contracts/order-placed.v1.json  # contrato entre servicios
docker-compose.yml
infra/`,
  n:`services/
  orders/
    src/
    package.json
    migrations/  # su propia base de datos
    Dockerfile
  payments/
  catalog/
gateway/routes.yaml
contracts/order-placed.v1.json  # contrato entre servicios
docker-compose.yml
infra/`},
 eda:{l:`app/
  Events/OrderPlaced.php
  Listeners/CreateInvoice.php
  Listeners/ReserveStock.php
  Messaging/BrokerPublisher.php
  Messaging/BrokerConsumer.php
  Console/Commands/ConsumeEvents.php  # proceso que escucha
contracts/events/order-placed.v1.json  # esquema versionado
config/queue.php`,
  n:`src/
  events/order-placed.ts
  producers/order.producer.ts
  consumers/invoice.consumer.ts
  consumers/stock.consumer.ts
  broker/client.ts
contracts/events/order-placed.v1.json  # esquema versionado`},
 cqrs:{l:`app/
  Commands/PlaceOrder.php
  Commands/PlaceOrderHandler.php
  Domain/Order/OrderAggregate.php
  Domain/Order/Events/OrderPlaced.php
  EventStore/EventStore.php
  Projections/OrderSummaryProjector.php
  Queries/GetOrderSummary.php
  Queries/GetOrderSummaryHandler.php
  ReadModels/OrderSummary.php`,
  n:`src/
  commands/place-order.ts
  commands/place-order.handler.ts
  domain/order/order.aggregate.ts
  domain/order/events/order-placed.ts
  event-store/event-store.ts
  projections/order-summary.projector.ts
  queries/get-order-summary.ts
  queries/get-order-summary.handler.ts
  read-models/order-summary.ts`},
 soa:{x:`services/
  customer-service/
  order-service/
  billing-service/
esb/
  routes/order-to-billing.xml  # enrutado
  transformations/order-to-invoice.xslt  # traducción de formatos
adapters/
  erp/
  mainframe/
contracts/
  order-service.wsdl
governance/service-catalog.md`},
 serverless:{l:`serverless.yml  # con Bref; o vapor.yml con Laravel Vapor
app/
  Http/Controllers/OrderController.php  # toda la app corre como una función
  Jobs/ChargeOrder.php  # función disparada por la cola
  Listeners/ResizeImage.php  # función disparada por un evento
routes/api.php`,
  nl:'Laravel no se parte en funciones sueltas: la aplicación entera se despliega como una función.',
  n:`functions/
  create-order/handler.ts
  charge/handler.ts
  notify/handler.ts
  resize-image/handler.ts
shared/
  db.ts
  events.ts
serverless.yml  # funciones, disparadores y permisos
events/order-placed.json  # evento de prueba`},
 space:{nl:'PHP no conserva datos en memoria entre peticiones, así que este estilo no encaja con Laravel. El árbol muestra la variante con Node.',
  x:`processing-unit/
  src/handlers/buy-ticket.ts
  src/grid/in-memory-store.ts  # datos replicados en memoria
middleware/
  messaging-grid.yaml
  data-grid.yaml
  deployment-manager.yaml  # arranca y apaga unidades
data-pump/
  src/pump.ts  # envía cambios a la base de datos
data-writer/
  src/writer.ts
data-reader/
  src/reader.ts  # recarga la memoria al arrancar`},
 p2p:{nl:'Un par necesita conexiones largas y escuchar por su cuenta, algo que no encaja con Laravel. El árbol muestra la variante con Node.',
  x:`src/peer/
  node.ts  # cliente y servidor a la vez
  discovery.ts  # encontrar otros pares
  protocol.ts  # mensajes entre pares
  storage.ts
  replication.ts
src/cli.ts`},
 agentic:{nl:'Un agente mantiene llamadas largas y en streaming: en Laravel el bucle tendría que correr en colas. El árbol muestra la variante con Node.',
  x:`agent/
  loop.ts  # planificar, actuar, observar; con tope de pasos, tiempo y gasto
  orchestrator.ts  # reparte trabajo entre subagentes
  subagents/researcher.ts
  subagents/reviewer.ts
  prompts/system.v1.md  # versionado junto al código
tools/
  registry.ts  # lista cerrada de herramientas y sus permisos
  search-orders.tool.ts  # entrada validada contra un esquema
  refund.tool.ts  # irreversible: pide confirmación humana
  mcp/server.ts  # las mismas herramientas expuestas por MCP
guardrails/
  input-filter.ts
  output-validator.ts
memory/
  task-state.ts  # estado para reanudar una tarea
sandbox/Dockerfile  # entorno aislado donde se ejecutan las acciones
evals/
  tasks/  # tareas reales con su resultado esperado
  run-evals.ts
observability/tracing.ts  # una traza por paso`}
};

