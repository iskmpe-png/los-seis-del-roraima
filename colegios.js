'use strict'
// Fase 08 · 09. Dos escuelas: la Santa Lucía de Maracaibo y La Corocora de Elorza. Se entra por su portón según la hora
// (clase, recreo, acto o ya cerrado) y por dentro hay patio, salón, dirección, cantina y cancha. Arte: arte/f8-colegios.mjs
// y arte/lugares/f8-colegios-*.mjs.
const COLEGIOS=(()=>{
 const mio=()=>FASE8.de('colegios')
 const lug=(r,k)=>'f8-colegios-'+r+'-'+k
 const R=id=>/^f8-colegios-(mcbo|elorza)-/.exec(id||'')?.[1]||''
 const sala=id=>/-(patio|salon|direccion)$/.exec(id||'')?.[1]||''
 const hora=()=>s.clock%18,hoy=()=>FASE8.jornada()
 // Clases 0-3½ y 6-8½, recreo 3½-6, acto cultural 8½-11 y de ahí en adelante, cerrado.
 const franja=()=>{const h=hora();return h<3.5?'clase':h<6?'recreo':h<8.5?'clase':h<11?'acto':'cerrado'}
 const ESCUELAS={
  mcbo:{pueblo:'maracaibo',n:'Escuela Santa Lucía',corto:'la Santa Lucía',maestra:'Maestra Nereida',cara:'tejedora',direc:['ejecutiva','Directora Ismenia'],cantina:['cocinera','Señora Tibisay'],bedel:['abuelo','Bedel Chicho']},
  elorza:{pueblo:'elorza',n:'Escuela La Corocora',corto:'La Corocora',maestra:'Maestro Anselmo',cara:'llanero',direc:['tendero','Director Ramón'],cantina:['bodeguera','Doña Rafaela'],bedel:['abuelo','Bedel Pancho']}
 }
 // Los niños con nombre: figura propia, fila de uniforme en la hoja y su pupitre.
 const NINOS={
  yorgelis:{e:'mcbo',n:'Yorgelis',f:3,puesto:[3,5]},anderson:{e:'mcbo',n:'Anderson',f:2,puesto:[10,7]},dayana:{e:'mcbo',n:'Dayana',f:5,puesto:[13,9]},kleiver:{e:'mcbo',n:'Kleiver',f:0,puesto:[5,9]},
  marianyela:{e:'elorza',n:'Marianyela',f:7,puesto:[5,5]},wilfredo:{e:'elorza',n:'Wilfredo',f:4,puesto:[11,7]},yuleisi:{e:'elorza',n:'Yuleisi',f:1,puesto:[2,9]}
 }
 const deEscuela=e=>Object.keys(NINOS).filter(k=>NINOS[k].e===e)
 const id=k=>'f8-colegios-'+k
 const visitas=e=>(mio().visitas[e]||[]).length
 const etapa=e=>Math.min(3,Math.max(0,visitas(e)-1))
 const decir=(cara,nombre,texto,luego)=>{say(texto,cara,nombre);if(luego)dialogue.luego=luego}
 // El premio es uno por escuela y jornada. Las partidas anteriores guardaban un solo texto.
 const cobrado=(m,e)=>typeof m.pagado==='string'?m.pagado===e+hoy():m.pagado[e]===hoy(),cobrar=(m,e)=>{if(typeof m.pagado==='string')m.pagado={};m.pagado[e]=hoy()}
 const paga=n=>{COMERCIO.ganar(s,n);avisar('+'+n+' cacaos');sound('win')}

 // ───── Lo que dice cada quien: una frase por visita, cuatro días de historia.
 const CHARLA={
  yorgelis:['1:¿Vos sos nuevo? Sentate aquí, que la maestra no muerde. Casi nunca.','0:Hoy me toca borrar el pizarrón. Vos no sabéis la molleja de tiza que sale.','0:Mi abuela dice que en esa escuela rayaban los pupitres. ¡Y yo que no puedo!','1:¡Ya sé qué voy a ser! Maestra. Pero de las que dejan hablar.'],
  anderson:['0:Yo juego de delantero. En el recreo te enseño: la pared es el secreto.','3:Me raspé el examen de tablas. El siete por ocho me tiene loco, primo.','1:¡Siete por ocho, cincuenta y seis! Lo aprendí contando empanadas.','1:Mirá: ya no me da pena cantar. Pero si vos te reís, se acabó la amistad.'],
  dayana:['0:Yo leo en el recreo. Alguien tiene que saber qué dice el periódico.','0:La maestra guarda cartas de sus alumnos viejos. Una me hizo llorar. Disimulá.','3:Dicen que la maestra Nereida se jubila. ¿Quién va a regañar tan bonito?','1:Le escribimos una carta entre todos. No le digáis: es sorpresa.'],
  kleiver:['1:¡Mirá mi raspón! No dolió. Dolió un poquito. Dolió bastante.','0:Yo tengo una piedra que es de la suerte. La del lago. No se presta.','1:Hoy canté solo. Bueno, con Anderson al lado, pero casi solo.','0:Cuando sea grande voy a tener una cantina. Con la empanada más grande.'],
  marianyela:['1:¡Buenas, camarita! Aquí se llega a pie o en curiara, según el caño.','0:Mi papá arrea ganado. Yo cuento las reses y también cuento las tablas.','3:Si llueve mucho no viene nadie. Y el maestro igualito pasa el caño.','1:Cuñao, yo voy a ser veterinaria. Ya le curé una pata a un chivo.'],
  wilfredo:['0:Yo soy portero. No entra ni un mosquito. Bueno, los mosquitos sí.','1:¡Ah malaya! Que el balón se fue al caño y lo pescó un caimán de mentira.','0:Mi mamá dice que estudie, que el ganado no espera pero tampoco corre.','1:Aprendí a tocar un son en el cuatro. Uno. Lo toco doce veces seguidas.'],
  yuleisi:['1:Yo tengo cinco. Bueno, cuatro y medio, pero ya casi cinco.','0:La sopa de ayer tenía un tizón. El maestro dijo que era cilantro.','1:Sembré una pepa de mango. Todavía no sale. Seguro está dormida.','1:¡Vení a ver! Ya sé poner la Y de Yuleisi. Tiene dos brazos.']
 }
 const MAESTRA={
  mcbo:['1:¡Qué molleja, visita! Sentate.|0:Treinta años dando clases y todavía me pongo nerviosa.|0:Aquí se canta, se suma y se suda. En ese orden.',
   '0:Me dicen que ya me toca jubilarme. ¿Y yo qué hago en la casa, mirando el ventilador?|0:Ayudame con la exposición, que así veo si todavía sirvo.',
   '0:Guardo una caja con papelitos de mis muchachos viejos.|0:Hay uno que todavía no entiendo.|1:Lean los pupitres: ahí está medio Santa Lucía.',
   '1:¿Sabéis qué? Me quedo un año más. Con esta muchachera no se puede una ir.'],
  elorza:['1:¡Buenas, camarita! Yo paso el caño en curiara cada mañana. Trece años así.|0:Si hay un muchacho esperando, no hay creciente que valga.',
   '0:En sequía los muchachos ayudan en la casa y vienen tarde.|0:Aquí nadie se regaña por eso.|0:Lo que sí quiero es que siembren algo aquí, que sea de ellos.',
   '0:Los pupitres de atrás son más viejos que yo.|0:Ahí grabó su nombre gente que hoy es abuela.|1:Léanlos, que los muchachos se ríen y aprenden.',
   '1:Me ofrecieron una plaza en la ciudad. Les dije: allá no hay garzas en la ventana.']
 }
 // ───── Pupitres rayados: cada nombre es de alguien que ya creció y está en el mundo.
 const PUPITRES={
  mcbo:[{k:'nena',x:2,y:5,n:'Pupitre de la ventana',t:'«NENA ♥ LA GAITA · 4to grado»',de:'Señora Nena',dice:'1:¡Mi pupitre! ¿Todavía dice gaita? Me costó un recreo entero y un castigo.'},
   {k:'yajaira',x:6,y:9,n:'Pupitre del medio',t:'«YAJAIRA R. · PROHIBIDO COPIARSE»',de:'Recepcionista Yajaira',dice:'1:¡Lo leyó! Yo era la delegada del salón. Ahora mando en un vestíbulo, casi igual.'},
   {k:'nohelia',x:13,y:7,n:'Pupitre rayado',t:'«AQUÍ MANDA NOHELIA»',de:'Capataz Nohelia',dice:'1:¿Eso sigue ahí? Desde los ocho años mando, mijo. Ahora mando en la carretera.'}],
  elorza:[{k:'jacinto',x:3,y:5,n:'Pupitre viejo',t:'«JACINTO · 4TO GRADO + UNA VACA»',de:'Caporal Jacinto',dice:'1:¡La vaca! Se metió en el salón y yo quedé de culpable. Las vacas no saben de actas.'},
   {k:'ovidio',x:10,y:9,n:'Pupitre remendado',t:'«OVIDIO» tallado, con mucha paciencia',de:'Carpintero Ovidio',dice:'0:Ese fue mi primer tallado. El segundo fue el pupitre nuevo, para reponer el daño.'},
   {k:'carmela',x:14,y:7,n:'Pupitre del rincón',t:'«CARMELA TIENE HAMBRE» con una arepa dibujada',de:'Posadera Carmela',dice:'1:¡Ay, qué pena! Por eso puse posada: para que nadie tenga hambre en clase.'}]
 }
 function leer(e,p){
  const q=mio(),nuevo=!q.pupitres[e+':'+p.k]
  if(nuevo){q.pupitres[e+':'+p.k]=true;save()}
  decir(null,p.n,'0:'+p.t,()=>nuevo&&avisar('◆ Cuando vea a '+p.de+', cuéntele lo que leyó.'))
 }
 const porContar=nombre=>{
  const q=s?.f8?.colegios;if(!q)return null
  for(const e in PUPITRES)for(const p of PUPITRES[e])if(p.de===nombre&&q.pupitres[e+':'+p.k]&&!q.contados[p.k])return p
  return null
 }

 // ───── La cartelera de efemérides cambia con el mes.
 const EFEMERIDES=[
  ['6 de enero: Día de Reyes','En los Andes se celebran las Paraduras del Niño'],
  ['12 de febrero: Día de la Juventud','Recuerda la batalla de La Victoria, 1814'],
  ['10 de marzo: Día del Médico','Ese día de 1786 nació José María Vargas'],
  ['19 de abril de 1810','Primer paso hacia la independencia'],
  ['29 de mayo: Día del Árbol','El araguaney es el árbol nacional desde 1948'],
  ['24 de junio de 1821','Batalla de Carabobo. Y los tambores de San Juan'],
  ['5 de julio de 1811','Se firma el Acta de la Independencia'],
  ['3 de agosto: Día de la Bandera','Recuerda la bandera de Miranda en 1806'],
  ['8 de septiembre','Fiesta de la Virgen del Valle en Margarita'],
  ['28 de octubre de 1769','Nace en Caracas el maestro Simón Rodríguez'],
  ['29 de noviembre de 1781','Nace en Caracas Andrés Bello, poeta y maestro'],
  ['Diciembre: aguinaldos','Hallacas, pesebre y parrandas en toda la casa']
 ]
 const efemeride=()=>EFEMERIDES[mes()-1]
 function cartelera(e){
  const [t,d]=efemeride(),q=mio(),a=q.acto[e]
  RONDA.mostrar({titulo:'La cartelera de '+ESCUELAS[e].corto,subtitulo:nombreMes(mes()),texto:t+'. '+d+'.'+(a?.hecho?' Abajo, la foto del acto: usted '+ROLES[a.rol].foto+'.':''),acciones:[['Cerrar',()=>RONDA.salir()]],volver:()=>RONDA.salir(),
   pintar(c){
    const L=FASE8.lapiz;L.caja(c,0,0,640,416,'#4a2e28');L.caja(c,22,22,596,372,'#c89458');for(let i=0;i<260;i++)L.caja(c,24+FASE8.azar('x'+i,590),24+FASE8.azar('y'+i,366),2,2,'#a87040')
    L.caja(c,70,46,500,86,'#fff4d8');L.caja(c,70,46,500,10,'#c8443c');L.letra(c,t,320,92,{tam:19,lado:'center',max:480,color:'#3a2448',borde:null});L.letra(c,d,320,118,{tam:14,lado:'center',max:480,color:'#5a4a68',borde:null})
    const col=['#a8e0f0','#f8b8c8','#c8e890','#ffd23e']
    for(let i=0;i<4;i++){const x=60+i*138,y=160+(i%2)*16;L.caja(c,x,y,110,128,col[(i+mes())%4]);L.caja(c,x+48,y-6,14,14,'#e8483c');L.celda(c,'f8-colegios-ninos',18,(i*2+mes())%8,32,40,x+22,y+26,2)}
    if(a?.hecho){L.caja(c,250,300,140,90,'#f8f4ea');L.caja(c,256,306,128,66,'#5a9ac8');L.figura(c,s.lider,320,370,0,false,1.6);L.letra(c,'EL ACTO',320,386,{tam:11,lado:'center',color:'#3a2448',borde:null})}
   }})
 }
 // ───── El mapa, con la Guayana Esequiba rayada. Se toca un punto y se aprende.
 const SITIOS_MAPA=[['Caracas, la capital',.45,.24],['Maracaibo, junto a su lago',.13,.19],['Mérida, con el pico Bolívar',.2,.4],['Elorza, en el llano de Apure',.3,.53],['Salto Ángel, el más alto del mundo',.68,.55],['Guayana Esequiba, en reclamación',.86,.64]]
 function mapa(e){
  let sel=-1
  const CONT=[[.02,.30],[.08,.20],[.13,.08],[.20,.06],[.17,.16],[.14,.24],[.19,.31],[.24,.26],[.23,.14],[.29,.14],[.34,.24],[.45,.26],[.55,.20],[.63,.22],[.66,.17],[.72,.21],[.70,.30],[.77,.34],[.79,.42],[.72,.50],[.76,.64],[.70,.66],[.63,.62],[.65,.76],[.58,.88],[.50,.90],[.45,.80],[.47,.66],[.42,.56],[.33,.60],[.22,.56],[.12,.52],[.08,.42]]
  const ESEQ=[[.79,.42],[.92,.38],[.97,.52],[.92,.68],[.96,.82],[.86,.90],[.80,.80],[.76,.64],[.72,.50]]
  const X=u=>40+u*560,Y=v=>30+v*370
  const ver=()=>RONDA.mostrar({titulo:'El mapa de Venezuela',subtitulo:'Con la Guayana Esequiba rayada',texto:sel<0?'Toque un punto, o elija abajo.':SITIOS_MAPA[sel][0]+'.',
   acciones:SITIOS_MAPA.map((p,i)=>[p[0].split(',')[0],()=>{sel=i;ver()}]),volver:()=>RONDA.salir(),
   tocar:(x,y)=>{const i=SITIOS_MAPA.findIndex(p=>Math.hypot(X(p[1])-x,Y(p[2])-y)<40);if(i>=0){sel=i;sound('menu');ver()}},
   pintar(c){
    const L=FASE8.lapiz;L.caja(c,0,0,640,416,'#3a7ab0');for(let y=12;y<416;y+=26)L.caja(c,0,y,640,2,'#4a8ac0')
    const pol=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach(([u,v],i)=>c[i?'lineTo':'moveTo'](X(u),Y(v)));c.closePath();c.fill();c.strokeStyle='#4a2a30';c.lineWidth=3;c.stroke()}
    pol(ESEQ,'#f0dca0');c.save();c.beginPath();ESEQ.forEach(([u,v],i)=>c[i?'lineTo':'moveTo'](X(u),Y(v)));c.clip();c.strokeStyle='#c87838';c.lineWidth=4;for(let k=-200;k<700;k+=14){c.beginPath();c.moveTo(k,416);c.lineTo(k+220,0);c.stroke()}c.restore()
    pol(CONT,'#e8c860')
    SITIOS_MAPA.forEach((p,i)=>{L.caja(c,X(p[1])-7,Y(p[2])-7,14,14,'#21192b');L.caja(c,X(p[1])-5,Y(p[2])-5,10,10,i===sel?'#fff4a0':'#e8483c')})
    L.letra(c,'ESEQUIBO',X(.86),Y(.72),{tam:13,lado:'center'})
    if(sel>=0){L.caja(c,20,368,600,34,'#21192bd0');L.letra(c,SITIOS_MAPA[sel][0],320,390,{tam:16,lado:'center',max:580})}
   }})
  ver()
 }

 // ───── La competencia de conocimientos: preguntas con datos ciertos.
 const PREGUNTAS=[
  ['¿Cuál es el árbol nacional?','El araguaney','El samán','La ceiba'],
  ['¿Cuál es la flor nacional?','La orquídea','La cayena','El girasol'],
  ['¿Cuál es el ave nacional?','El turpial','La guacamaya','El zamuro'],
  ['¿Cuál es el río más largo del país?','El Orinoco','El Apure','El Caroní'],
  ['¿Cuál es la montaña más alta?','El pico Bolívar','El Ávila','El Roraima'],
  ['¿En qué estado está el Salto Ángel?','Bolívar','Amazonas','Mérida'],
  ['¿En qué año se firmó el Acta de Independencia?','1811','1821','1810'],
  ['¿Dónde nació Simón Bolívar?','En Caracas','En Coro','En Valencia'],
  ['¿En qué año fue la batalla de Carabobo?','1821','1813','1830'],
  ['¿Cuál es la capital del estado Lara?','Barquisimeto','Carora','Quíbor'],
  ['¿Cuál es la capital del estado Apure?','San Fernando','Elorza','Guasdualito'],
  ['¿Dónde quedan los Médanos?','En Falcón','En Zulia','En Sucre'],
  ['¿Cuál es el roedor más grande del mundo?','El chigüire','La lapa','El picure'],
  ['¿Cómo se llama el delfín de río del Orinoco?','Tonina','Manatí','Morrocoy'],
  ['¿En qué estado cae el relámpago del Catatumbo?','En Zulia','En Táchira','En Delta Amacuro'],
  ['¿Qué ciudad colonial de Falcón es Patrimonio Mundial?','Coro','Trujillo','Cumaná']
 ]
 let quiz=null
 function concurso(e){
  const base=FASE8.azar('quiz'+e+hoy()+':'+mio().quiz.jugados,PREGUNTAS.length),rival=e==='mcbo'?'La Corocora':'La Santa Lucía'
  quiz={e,i:0,yo:0,otro:0,pr:Array.from({length:5},(_,k)=>PREGUNTAS[(base+k*5)%PREGUNTAS.length]),ult:'',rival}
  preguntar()
 }
 function preguntar(){
  const q=quiz,p=q.pr[q.i],orden=[1,2,3].sort((a,b)=>FASE8.azar(p[0]+a+q.i,97)-FASE8.azar(p[0]+b+q.i,97))
  RONDA.mostrar({titulo:'Competencia de saber',subtitulo:'Pregunta '+(q.i+1)+' de 5 · '+ESCUELAS[q.e].n+' '+q.yo+' · '+q.rival+' '+q.otro,texto:(q.ult?q.ult+' ':'')+p[0],
   acciones:orden.map(j=>[p[j],()=>responder(j)]),volver:()=>{quiz=null;RONDA.salir()},
   pintar(c){
    const L=FASE8.lapiz;L.caja(c,0,0,640,416,'#7a4a34');L.caja(c,30,30,580,190,'#2c5448');L.letra(c,p[0],320,110,{tam:19,lado:'center',max:560})
    for(let k=0;k<5;k++)L.caja(c,230+k*40,160,28,28,k<q.i?'#ffd23e':'#1c3830')
    L.caja(c,0,330,640,86,'#a86c48')
    deEscuela(q.e).slice(0,3).forEach((n,k)=>L.celda(c,'f8-colegios-ninos',18,NINOS[n].f,32,40,30+k*80,246,2.4))
    ;[4,5,6].forEach((f,k)=>L.celda(c,'f8-colegios-ninos',0,f,32,40,380+k*80,246,2.4))
    L.letra(c,String(q.yo),150,240,{tam:26,lado:'center'});L.letra(c,String(q.otro),500,240,{tam:26,lado:'center'})
   }})
 }
 function responder(j){
  const q=quiz,p=q.pr[q.i]
  if(j===1){q.yo++;q.ult='¡Correcto!';sound('menu')}else{q.ult='No: era «'+p[1]+'».';tone(150,90,.2,'square',.05)}
  if(FASE8.azar('rival'+q.e+hoy()+':'+q.i+':'+mio().quiz.jugados,10)<6)q.otro++
  if(++q.i<5)return preguntar()
  const m=mio().quiz,gano=q.yo>q.otro
  m.jugados++;if(gano)m.ganados++;m.mejor=Math.max(m.mejor,q.yo)
  const premio=gano&&!cobrado(m,q.e);if(premio){cobrar(m,q.e);paga(30)}
  quiz=null;save()
  const E=ESCUELAS[q.e]
  RONDA.mostrar({titulo:gano?'¡Gana '+E.corto+'!':q.yo===q.otro?'Empate':'Gana '+q.rival,subtitulo:q.yo+' a '+q.otro,texto:q.ult+' '+(gano?'Los muchachos lo cargan en hombros. Bueno, lo intentan.':'Los muchachos dicen que la próxima estudian con usted.'),
   acciones:[['Otra ronda',()=>concurso(q.e)],['Salir',()=>RONDA.salir()]],volver:()=>RONDA.salir()})
 }

 // ───── El partido: por turnos, con posición, pases que se pueden interceptar y portero que se mueve.
 const COLS=7,FILAS=4
 let j=null
 function nuevoPartido(e){
  const mates=deEscuela(e).slice(0,2)
  j={e,gol:0,contra:0,turno:0,nos:[{x:2,y:1,yo:true},{x:3,y:0,k:mates[0]},{x:2,y:3,k:mates[1]}],def:[{x:4,y:1},{x:5,y:2}],tiene:0,portero:1,pase:false,msg:'Lleva usted el balón. Muévase, pase o remate desde la mitad rival.',fin:false}
 }
 const portador=()=>j.nos[j.tiene]
 const nombreJ=i=>i?NINOS[j.nos[i].k].n:'usted'
 const ocupadaNos=(x,y,menos)=>j.nos.some((p,i)=>i!==menos&&p.x===x&&p.y===y)
 const distSeg=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,n=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/n));return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)}
 const cortaPase=(a,b)=>j.def.some(d=>distSeg(d,a,b)<.55&&!(d.x===a.x&&d.y===a.y))
 function mover(dx,dy){
  if(!j||j.fin)return
  const p=portador(),x=p.x+dx,y=p.y+dy
  if(x<0||y<0||x>=COLS||y>=FILAS||ocupadaNos(x,y,j.tiene)){j.msg='Por ahí no hay paso.';return verPartido()}
  p.x=x;p.y=y;j.pase=false;j.msg=nombreJ(j.tiene)==='usted'?'Avanza con el balón.':nombreJ(j.tiene)+' conduce.'
  if(j.def.some(d=>d.x===x&&d.y===y))return robo('¡Se metió entre los pies! Balón perdido.')
  turnoRival()
 }
 function pasar(i){
  if(!j||j.fin||i===j.tiene)return
  const a=portador(),b=j.nos[i]
  if(Math.abs(a.x-b.x)>4){j.msg='Queda muy lejos para un pase. Acerque las líneas.';return verPartido()}
  if(cortaPase(a,b))return robo('El defensa estaba en la línea y cortó el pase a '+nombreJ(i)+'.')
  j.tiene=i;j.pase=true;sound('menu');j.msg='¡Pase a '+nombreJ(i)+'! El portero quedó mirando para otro lado.'
  turnoRival()
 }
 function rematar(fila){
  if(!j||j.fin)return
  const p=portador(),arco={x:COLS,y:fila}
  if(p.x<4){j.msg='Muy lejos para rematar. Pase de la mitad.';return verPartido()}
  tone(220,110,.09,'square',.05)
  if(j.def.some(d=>distSeg(d,p,arco)<.55&&d.x>=p.x))return robo('El remate chocó en la pierna del defensa.')
  if(j.portero===fila)return robo('¡La atajó el portero! Estaba plantado en ese palo.')
  j.gol++;sound('win');j.msg='¡GOOOL de '+nombreJ(j.tiene)+'! El patio entero grita.'
  if(j.gol>=2)return terminar()
  sacar();verPartido()
 }
 function sacar(){
  const m=j.msg;j.nos[0].x=2;j.nos[0].y=1;j.nos[1].x=3;j.nos[1].y=0;j.nos[2].x=2;j.nos[2].y=3;j.def=[{x:4,y:1},{x:5,y:2}];j.tiene=0;j.portero=1;j.pase=false;j.msg=m
 }
 function robo(texto){
  j.msg=texto;tone(150,90,.2,'square',.05)
  // El contragolpe entra una de cada dos veces.
  if(FASE8.azar('contra'+j.e+hoy()+':'+j.turno+':'+mio().futbol.jugados,2)===0){j.contra++;j.msg+=' Contragolpe… y gol de ellos.'}
  if(j.contra>=2)return terminar()
  sacar();j.turno++;verPartido()
 }
 function turnoRival(){
  j.turno++
  const p=portador()
  // Los compañeros se abren: uno arriba y otro abajo, un paso por delante del balón.
  j.nos.forEach((m,i)=>{
   if(i===j.tiene)return
   const mx=Math.max(0,Math.min(6,p.x+1)),my=i===1||(i===0&&j.tiene===2)?0:3
   const x=m.x+Math.sign(mx-m.x),y=x===m.x?m.y+Math.sign(my-m.y):m.y
   if(!ocupadaNos(x,y,i)&&!j.def.some(d=>d.x===x&&d.y===y))m.x=x,m.y=y
   else{const v=m.y+Math.sign(my-m.y);if(v!==m.y&&!ocupadaNos(m.x,v,i)&&!j.def.some(d=>d.x===m.x&&d.y===v))m.y=v}
  })
  // El marcador persigue el balón; el otro tapa líneas de pase un turno sí y otro no.
  const libre=(x,y,k)=>x>=0&&y>=0&&x<COLS&&y<FILAS&&!j.def.some((d,i)=>i!==k&&d.x===x&&d.y===y)
  const hacia=(d,k,t)=>{const dx=t.x-d.x,dy=t.y-d.y,op=Math.abs(dx)>=Math.abs(dy)?[[Math.sign(dx),0],[0,Math.sign(dy)]]:[[0,Math.sign(dy)],[Math.sign(dx),0]]
   for(const [a,b] of op)if((a||b)&&libre(d.x+a,d.y+b,k)){d.x+=a;d.y+=b;return}}
  if(!(p.yo&&j.turno===1))hacia(j.def[0],0,p)
  if(j.def[0].x===p.x&&j.def[0].y===p.y)return robo('El defensa le quitó el balón a '+nombreJ(j.tiene)+'.')
  if(j.turno%2===0){const m=j.nos[(j.tiene+1)%3];hacia(j.def[1],1,{x:Math.max(3,Math.round((p.x+m.x)/2)),y:Math.round((p.y+m.y)/2)})}
  if(j.def[1].x===p.x&&j.def[1].y===p.y)return robo('El segundo defensa llegó a tiempo.')
  // El portero sigue el balón, salvo justo después de un pase.
  if(!j.pase)j.portero=p.y<=1?1:2
  if(j.turno>=24)return terminar()
  verPartido()
 }
 function terminar(){
  j.fin=true
  const m=mio().futbol,gano=j.gol>j.contra
  m.jugados++;if(gano)m.ganados++;else if(j.gol<j.contra)m.perdidos++
  m.ultimo={e:j.e,gol:j.gol,contra:j.contra,dia:hoy()}
  const premio=gano&&!cobrado(m,j.e);if(premio){cobrar(m,j.e);paga(25)}
  save();verPartido()
 }
 const XY=(x,y)=>[40+x*80,46+y*84]
 function verPartido(){
  const g=j,acc=g.fin?[['Jugar otro',()=>{nuevoPartido(g.e);verPartido()}],['Salir',salirPartido]]:[
   ['Subir ▲',()=>mover(0,-1)],['Bajar ▼',()=>mover(0,1)],['Atrás ◀',()=>mover(-1,0)],['Adelante ▶',()=>mover(1,0)],
   ...g.nos.map((p,i)=>i===g.tiene?null:['Pase a '+nombreJ(i),()=>pasar(i)]).filter(Boolean),
   ['Rematar arriba',()=>rematar(1),portador().x<4],['Rematar abajo',()=>rematar(2),portador().x<4],['Salir',salirPartido]]
  RONDA.mostrar({titulo:'Recreo en la cancha',subtitulo:ESCUELAS[g.e].n+' '+g.gol+' · Los de sexto '+g.contra+' · a dos goles',texto:g.msg,acciones:acc,volver:salirPartido,
   tecla(k){
    const d={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]}[k]
    if(d){mover(...d);return true}
    if(k==='1'||k==='2'){const otros=g.nos.map((p,i)=>i).filter(i=>i!==g.tiene);pasar(otros[+k-1]);return true}
    if(k==='q'){rematar(1);return true}if(k==='e'||k===' '){rematar(2);return true}
    return false
   },
   tocar(x,y){
    if(g.fin)return
    if(x>590){rematar(y<214?1:2);return}
    const cx=Math.floor(x/80),cy=Math.floor((y-46+42)/84+0)
    const fila=Math.max(0,Math.min(3,Math.floor((y-4)/84))),col=Math.max(0,Math.min(6,Math.floor(x/80)))
    const i=g.nos.findIndex(p=>p.x===col&&p.y===fila),p=portador()
    if(i>=0&&i!==g.tiene)return pasar(i)
    const dx=col-p.x,dy=fila-p.y
    if(dx||dy)Math.abs(dx)>=Math.abs(dy)?mover(Math.sign(dx),0):mover(0,Math.sign(dy))
   },
   pintar(c,t){
    const L=FASE8.lapiz,tierra=g.e==='elorza'
    L.caja(c,0,0,640,416,tierra?'#a87848':'#2f6a58');L.caja(c,0,4,604,336,tierra?'#c89460':'#c86858')
    for(let i=0;i<7;i+=2)L.caja(c,i*80,4,80,336,tierra?'#be8a58':'#bc5f50')
    c.fillStyle='#fff4dc';c.fillRect(0,4,604,3);c.fillRect(0,337,604,3);c.fillRect(0,4,3,336);c.fillRect(600,4,3,336);c.fillRect(280,4,2,336);c.fillRect(440,88,2,168);c.fillRect(440,88,160,2);c.fillRect(440,254,160,2)
    // el arco y el portero en su palo
    L.caja(c,604,88,32,168,'#e8e4f4');for(let y=92;y<254;y+=8)L.caja(c,606,y,28,1,'#8a86a0');L.caja(c,604,88,32,4,'#21192b');L.caja(c,604,252,32,4,'#21192b');L.caja(c,604,170,32,2,'#8a86a0')
    L.celda(c,'f8-colegios-ninos',4,6,32,40,572,g.portero===1?70:154,2)
    // rivales y los nuestros: a quien lleva el balón se le marca el suelo
    const quien=portador()
    const todos=[...g.def.map(d=>({...d,fila:6,col:4})),...g.nos.map((p,i)=>({...p,i,fila:p.k?NINOS[p.k].f:-1,col:8}))].sort((a,b)=>a.y-b.y)
    for(const p of todos){
     const x=p.x*80+40,y=p.y*84+78
     if(p.i===g.tiene){c.strokeStyle='#ffe03c';c.lineWidth=4;c.beginPath();c.ellipse(x,y,30,11,0,0,6.3);c.stroke()}
     if(p.fila<0)L.figura(c,s.lider,x,y,2,false,2)
     else L.celda(c,'f8-colegios-ninos',p.col,p.fila,32,40,x-32,y-74,2)
     if(p.i!==undefined&&p.k)L.letra(c,NINOS[p.k].n,x,y+14,{tam:12,lado:'center'})
    }
    const bx=quien.x*80+66,by=quien.y*84+76;L.caja(c,bx-6,by-8,12,12,'#f8f4ea');L.caja(c,bx-2,by-4,4,4,'#21192b');L.caja(c,bx-7,by-9,14,1,'#21192b')
    L.caja(c,0,346,640,70,'#21192be0');L.letra(c,'Toque casilla: mover. Toque un compañero: pase.',320,368,{tam:14,lado:'center'});L.letra(c,'Toque el arco (arriba o abajo) para rematar.',320,390,{tam:14,lado:'center'})
   }})
 }
 const salirPartido=()=>{j=null;RONDA.salir()}
 function jugar(e){
  if(franja()!=='recreo')return decir(...ESCUELAS[e].bedel,'0:La cancha es del recreo. En hora de clase el balón está preso en dirección.')
  nuevoPartido(e);verPartido()
 }

 // ───── La cantina: empanadas y jugos, y a veces un fiado.
 const JUGOS=[['guayaba','#f06a7a'],['parchita','#ffc83c'],['tamarindo','#a86c3c'],['melón','#b8e070']]
 function cantina(e){
  const E=ESCUELAS[e],[cara,n]=E.cantina,fr=franja()
  if(fr!=='recreo'&&fr!=='acto')return decir(cara,n,e==='mcbo'?'0:En hora de clase no vendo, mijo. Volvé en el recreo, que hay de queso.':'0:La paila está fría, camarita. Vuelva en el recreo.')
  const compra=(precio,que,f)=>()=>{if((s.cacao||0)<precio){avisar('No alcanza el cacao.');return}s.cacao-=precio;f();sound('menu');save();decir(cara,n,que)}
  const q=mio(),[jugo]=JUGOS[FASE8.azar('jugo'+e+hoy(),4)]
  const op=[{n:'Empanada de '+(e==='mcbo'?'queso':'carne')+' (18 cacaos)',f:compra(18,e==='mcbo'?'1:¡Calientica! Soplala, que quema. Y no la mordáis por la punta.':'1:Con su ají dulce, como se debe. Coma, que está flaco.',()=>{restore();q.comidas++})},
   {n:'Jugo de '+jugo+' (8 cacaos)',f:compra(8,'1:Bien frío. El de hoy es de '+jugo+', que el papelón se acabó.',()=>{q.comidas++})}]
  const pobre=deEscuela(e)[deEscuela(e).length-1]
  if(!q.fiado[e])op.push({n:'Pagarle la empanada a '+NINOS[pobre].n+' (12)',f:compra(12,'1:Qué bonito. El muchacho se olvidó la plata y no quiso decirlo.',()=>{q.fiado[e]=true;avisar('◆ '+NINOS[pobre].n+' le guiña un ojo con la boca llena.')})})
  op.push({n:'Nada, gracias'})
  MENU.abrir(n,op)
 }

 // ───── El proyecto: decidir, juntar materiales por la escuela, armar y ver la exposición.
 const PROY={
  palafito:{e:'mcbo',n:'La maqueta del palafito',elige:[
    ['pilotes','Los pilotes',[['mangle','De mangle, altos'],['cana','De caña, bajitos']]],
    ['techo','El techo',[['enea','De enea tejida'],['zinc','De lata (zinc)'],['carton','De cartón pintado']]],
    ['detalle','El detalle',[['curiara','Una curiara amarrada'],['hamaca','Un chinchorro colgado'],['tonina','Una tonina en el agua']]]],
   juntar:[['paletas','Paletas de helado','cantina'],['cola','Cola blanca','direccion'],['azul','Agua pintada de azul','tinaja']],
   armar:['Clavar los pilotes','Poner el piso','Levantar las paredes','Poner el techo']},
  volcan:{e:'mcbo',n:'El volcán de la feria de ciencias',elige:[
    ['color','El color de la lava',[['roja','Lava roja'],['morada','Lava morada'],['verde','Lava verde moco']]],
    ['polvo','El bicarbonato',[['1','Una cucharada'],['2','Dos cucharadas'],['4','Cuatro cucharadas']]],
    ['vinagre','El vinagre',[['poco','Un chorrito'],['medio','Medio vaso'],['todo','La botella entera']]]],
   juntar:[['vinagre','Vinagre de la cantina','cantina'],['papel','Papel viejo','direccion'],['agua','Agua para la pasta','tinaja']],
   armar:['Armar el cono con papel','Pegar y dejar secar','Pintarlo de marrón','Meter el vaso adentro']},
  huerto:{e:'elorza',n:'El huerto de la escuela',elige:[
    ['uno','La primera siembra',[['yuca','Yuca'],['topocho','Topocho'],['cilantro','Cilantro']]],
    ['dos','La segunda',[['aji','Ají dulce'],['auyama','Auyama'],['maiz','Maíz']]],
    ['riego','El riego',[['tarde','Cada tarde, poquito'],['mucho','Mucha agua al mediodía'],['lluvia','Que lo riegue la lluvia']]]],
   juntar:[['semillas','Semillas guardadas','direccion'],['abono','Abono del potrero','mango'],['agua','Agua de la tinaja','tinaja']],
   armar:['Limpiar el monte','Aflojar la tierra','Sembrar en hileras','Regar y poner la cerca']}
 }
 const proy=k=>mio().proy[k]||(mio().proy[k]={paso:0,sel:{},tiene:{},orden:0,dia:0})
 const activos=e=>Object.keys(PROY).filter(k=>PROY[k].e===e&&mio().proy[k]?.paso>0)
 const nom=(k,campo,v)=>PROY[k].elige.find(c=>c[0]===campo)[2].find(o=>o[0]===v)?.[1]||''
 // La nota del jurado sale de lo que se decidió.
 function veredicto(k){
  const x=mio().proy[k]?.sel||{}
  if(k==='palafito')return x.pilotes==='cana'?'1:Muy bonito, pero cuando sube el lago se mete en la sala.':x.techo==='carton'?'0:Buenos pilotes. El techo de cartón no aguanta un aguacero.':'1:¡Palafito como los de verdad! Pilotes altos y techo que aguanta.'
  if(k==='volcan'){const p=+x.polvo||1;return p>=4&&x.vinagre==='todo'?'1:¡Erupción! Se bañó la mesa, la directora y medio salón.':p>=2&&x.vinagre!=='poco'?'1:Buena erupción, pareja. Todos aplaudieron.':'0:Hizo «fff» y salió una burbuja. Muy tímido el volcancito.'}
  return x.uno==='cilantro'&&x.riego==='mucho'?'3:El cilantro se quemó al sol con tanta agua al mediodía.':x.riego==='lluvia'?'0:En sequía no llueve, camarita. Salió poco, pero salió.':x.riego==='tarde'?'1:Huerto parejo y verde: regado de tarde se pierde poca agua.':'0:Salió, aunque al mediodía el sol se bebe media agua.'
 }
 function mesaExpo(e){
  const q=mio(),hechos=activos(e),E=ESCUELAS[e]
  const en=hechos.find(k=>q.proy[k].paso<3)
  if(en)return seguirProyecto(en)
  const nuevos=Object.keys(PROY).filter(k=>PROY[k].e===e&&!q.proy[k]?.paso)
  if(!hechos.length&&!nuevos.length)return
  MENU.abrir('Mesa de la exposición',[
   ...hechos.map(k=>({n:'Ver: '+PROY[k].n,f:()=>verProyecto(k)})),
   ...nuevos.map(k=>({n:'Ayudar: '+PROY[k].n,f:()=>disenar(k)})),{n:'Después'}])
 }
 function disenar(k){
  const p=proy(k),P=PROY[k],paso=P.elige.find(c=>!p.sel[c[0]])
  if(!paso){p.paso=1;p.dia=hoy();save();return decir(ESCUELAS[P.e].cara,ESCUELAS[P.e].maestra,'1:¡Decidido! Ahora a juntar: '+P.juntar.map(x=>x[1].toLowerCase()).join(', ')+'.|0:Busquen por la escuela: cantina, dirección y lo que haya en el patio.',()=>avisar('◆ Proyecto: '+P.n))}
  MENU.abrir(P.n+': '+paso[1],paso[2].map(([v,n])=>({n,f:()=>{p.sel[paso[0]]=v;disenar(k)}})))
 }
 const faltan=k=>PROY[k].juntar.filter(x=>!mio().proy[k].tiene[x[0]])
 function seguirProyecto(k){
  const P=PROY[k],p=proy(k),E=ESCUELAS[P.e]
  if(faltan(k).length)return decir(E.cara,E.maestra,'0:Todavía falta: '+faltan(k).map(x=>x[1].toLowerCase()).join(', ')+'.|0:'+(faltan(k).some(x=>x[2]==='tinaja')?'La tinaja está junto al salón.':'Pregunten en la cantina y en dirección.'))
  armar(k)
 }
 function conseguir(k,m){
  const p=proy(k),P=PROY[k];p.tiene[m]=true;sound('win');save()
  avisar('◆ Conseguido: '+P.juntar.find(x=>x[0]===m)[1]+(faltan(k).length?' · faltan '+faltan(k).length:' · a armar en la mesa'))
 }
 function armar(k){
  const P=PROY[k],p=proy(k)
  const mezcla=[2,0,3,1]
  RONDA.mostrar({titulo:P.n,subtitulo:'Armar, paso '+(p.orden+1)+' de 4',texto:p.fallo||'¿Qué se hace ahora?',
   acciones:mezcla.map(i=>[P.armar[i],()=>{
    if(i!==p.orden){p.fallo='Todavía no: eso se cae. Primero va otra cosa.';tone(150,90,.2,'square',.05);return armar(k)}
    p.fallo='';p.orden++;sound('menu')
    if(p.orden<4){save();return armar(k)}
    p.paso=3;p.dia=hoy();p.orden=0;save();RONDA.salir();sound('win')
    const E=ESCUELAS[P.e]
    decir(E.cara,E.maestra,veredicto(k),()=>{paga(30);avisar('◆ Quedó en la mesa de la exposición.')})
   },i<p.orden]),volver:()=>RONDA.salir(),
   pintar(c){const L=FASE8.lapiz;L.caja(c,0,0,640,416,'#5a3a48');L.caja(c,30,290,580,100,'#b87a48');L.caja(c,30,290,580,8,'#e8b878');maqueta(c,k,320,292,4,p.orden/4)}})
 }
 function verProyecto(k){
  const p=mio().proy[k],P=PROY[k]
  RONDA.mostrar({titulo:P.n,subtitulo:'En la exposición de '+ESCUELAS[P.e].corto,texto:P.elige.map(c=>nom(k,c[0],p.sel[c[0]])).join(' · ')+'. '+veredicto(k).replace(/\d:/g,''),acciones:[['Cerrar',()=>RONDA.salir()]],volver:()=>RONDA.salir(),
   pintar(c){const L=FASE8.lapiz;L.caja(c,0,0,640,416,'#e0c8a0');L.caja(c,30,300,580,100,'#b87a48');L.caja(c,30,300,580,8,'#e8b878');maqueta(c,k,320,302,4,1)}})
 }
 // Dibuja el proyecto tal como quedó. (x,y) = centro de la base; k = tamaño de un punto; av = cuánto va armado.
 function maqueta(c,clave,x,y,k,av){
  const x0=mio().proy[clave]?.sel||{}
  const P=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x+a*k),Math.round(y+b*k),Math.round(w*k),Math.round(h*k))}
  if(clave==='palafito'){
   const alto=x0.pilotes==='cana'?5:12,col=x0.pilotes==='cana'?'#c8b060':'#7a4a30'
   P(-30,-6,60,6,'#3f86ac');for(let i=-28;i<28;i+=9)P(i,-4,4,1,'#c8f4f0')
   if(av>=.25)for(const a of [-18,-6,6,17])P(a,-alto-3,2,alto+1,col)
   if(av>=.5)P(-21,-alto-5,42,3,'#a86c3c')
   if(av>=.75){P(-17,-alto-17,34,12,x0.pilotes==='cana'?'#f0b848':'#2fa0b0');P(-5,-alto-13,7,8,'#3a2a30');P(7,-alto-14,6,5,'#fff4d8')}
   if(av>=1){const t={enea:['#b89048','#d8b868'],zinc:['#8a9aa8','#c8d4e0'],carton:['#a87848','#c89868']}[x0.techo]||['#b89048','#d8b868'];for(let f=0;f<6;f++)P(-23+f*3,-alto-18-f,46-f*6,1,t[f%2])
    if(x0.detalle==='curiara'){P(19,-7,11,3,'#c8443c');P(21,-8,7,1,'#ffd23e')}if(x0.detalle==='hamaca'){P(-15,-alto-9,1,4,'#21192b');P(-7,-alto-9,1,4,'#21192b');P(-14,-alto-7,7,2,'#e8584f')}if(x0.detalle==='tonina'){P(-27,-7,8,3,'#f4a8b8');P(-20,-9,3,3,'#f4a8b8')}}
  }else if(clave==='volcan'){
   const lava={roja:'#e8483c',morada:'#9a4ac8',verde:'#8ac83c'}[x0.color]||'#e8483c',alto=Math.round(22*Math.min(1,av+.25))
   for(let f=0;f<alto;f++)P(-(26-f),-f-1,2*(26-f),1,av>=.75?(f%5?'#7a4a34':'#5a3428'):'#d8d0c0')
   if(av>=1){const n=(+x0.polvo||1)*(x0.vinagre==='todo'?3:x0.vinagre==='medio'?2:1),t=motion.matches?0:Math.floor(now()/200)%4
    P(-4,-alto-2,8,3,lava);for(let i=0;i<Math.min(14,n+2);i++){const a=((i*7)%15)-7,h=(i*5+t*2)%(4+n);P(a,-alto-3-h,2,2,lava)}for(let i=0;i<Math.min(6,n);i++){const a=i%2?3+i:-6-i;P(a,-alto+3+i,2,6+i*2,lava)}}
  }else{
   P(-32,-9,64,9,'#8a5a34');P(-32,-9,64,2,'#a8743c')
   const planta=(a,cual,g)=>{const col={yuca:'#4a8a4a',topocho:'#70b040',cilantro:'#8ac860',aji:'#3f7a3a',auyama:'#5a9a3a',maiz:'#78a848'}[cual]||'#4a8a4a',h=Math.round((cual==='maiz'||cual==='topocho'?18:cual==='yuca'?15:cual==='cilantro'?5:8)*g)
     if(h<1)return;P(a,-9-h,1,h,'#5a7a30');P(a-3,-9-h,7,3,col);P(a-2,-9-h-2,5,2,col);if(h>6)P(a-4,-9-Math.round(h/2),9,2,col)
     if(g>=1&&cual==='aji'){P(a-2,-12,2,2,'#e8483c');P(a+2,-14,2,2,'#ffd23e')}if(g>=1&&cual==='auyama')P(a-4,-10,6,4,'#e8a030');if(g>=1&&cual==='maiz')P(a+1,-9-h+5,2,5,'#ffd23e')}
   const dias=Math.max(0,hoy()-(mio().proy.huerto?.dia||0)),g=av<1?av*.4:Math.min(1,.35+dias*.33)
   if(av>=.75)for(let i=0;i<4;i++){planta(-26+i*9,x0.uno,g);planta(9+i*6,x0.dos,g)}
   if(av>=1)for(let a=-32;a<=30;a+=7)P(a,-13,1,7,'#c89460'),P(a-1,-11,8,1,'#c89460')
  }
 }

 // ───── El acto cultural: se elige papel, se ensaya y a la hora se sube a la tarima.
 const ROLES={
  declamar:{n:'Declamar',foto:'declamó sin trabarse',pasos:['En la sabana amanece','y el araguaney se enciende,','el turpial lo despierta','con un canto que se aprende.'],
   pista:'Los versos riman: el segundo con el cuarto.'},
  cuatro:{n:'Tocar el cuatro',foto:'marcó el compás en el cuatro',pasos:['Rasgueo abajo','Rasgueo arriba','Chasquido','Cierre abajo'],pista:'Abajo, arriba, chas, y abajo para cerrar.'},
  bailar:{n:'Bailar joropo',foto:'bailó joropo de punta a punta',pasos:['Valsiao','Escobillao','Zapateao','Vuelta'],pista:'Primero se valsea suave; la vuelta es lo último.'}
 }
 const MEZ=[2,0,3,1]
 function elegirPapel(e){
  const q=mio(),a=q.acto[e]
  if(a?.hecho&&a.mes===mes())return decir(ESCUELAS[e].cara,ESCUELAS[e].maestra,'1:Ya salió en el acto de este mes. ¡Y salió en la cartelera!')
  MENU.abrir('¿Qué papel toma en el acto?',[...Object.entries(ROLES).map(([k,r])=>({n:r.n,f:()=>{q.acto[e]={rol:k,ensayado:false,hecho:false,mes:mes()};save();ensayar(e)}})),{n:'Ninguno, gracias'}])
 }
 function ensayar(e,escenario){
  const a=mio().acto[e],r=ROLES[a.rol];let n=0,mal=''
  const ver=()=>RONDA.mostrar({titulo:(escenario?'En la tarima: ':'Ensayo: ')+r.n.toLowerCase(),subtitulo:n+' de 4',texto:mal||(escenario?'El patio está callado. Vaya en orden.':r.pista),
   acciones:MEZ.map(i=>[r.pasos[i],()=>{
    if(i!==n){mal=escenario?'Se le fue. Un niño le sopla: «respire y vuelva a empezar».':'Ese no va todavía. Desde el principio.';n=0;tone(150,90,.2,'square',.05);return ver()}
    mal='';n++;sound('menu')
    if(n<4)return ver()
    RONDA.salir()
    if(escenario){a.hecho=true;a.mes=mes();save();sound('win');paga(35);return decir(ESCUELAS[e].cara,ESCUELAS[e].maestra,'1:¡Aplausos! Mírenlo: '+r.foto+'.|0:Esto va a la cartelera, con foto y todo.')}
    a.ensayado=true;save();decir(ESCUELAS[e].cara,ESCUELAS[e].maestra,'1:Ya le sale. Ahora a la tarima, cuando toquen el acto.',()=>avisar('◆ Acto: súbase a la tarima a la hora del acto.'))
   },i<n]),volver:()=>RONDA.salir(),
   pintar(c){
    const L=FASE8.lapiz;L.caja(c,0,0,640,416,escenario?'#2b3a6a':'#7a5a48');L.caja(c,0,300,640,116,'#a86c3c');for(let y=316;y<416;y+=18)L.caja(c,0,y,640,3,'#7a4a30')
    for(let i=0;i<8;i++)L.celda(c,'f8-colegios-ninos',18+(n+i)%2,i,32,40,24+i*76,170,2)
    L.figura(c,s.lider,320,360,0,false,3)
    L.letra(c,n?r.pasos[n-1]:'...',320,80,{tam:22,lado:'center',max:600})
    if(a.rol==='cuatro'){L.caja(c,352,300,34,26,'#c8843c');L.caja(c,384,306,40,8,'#7a4a30')}
   }})
  ver()
 }
 function tarima(e){
  const a=mio().acto[e],fr=franja()
  if(fr!=='acto')return decir(...ESCUELAS[e].bedel,'0:La tarima se usa a la hora del acto. Ahora hay un cable suelto y un perro dormido.')
  if(!a||a.mes!==mes())return elegirPapel(e)
  if(a.hecho)return decir(ESCUELAS[e].cara,ESCUELAS[e].maestra,'1:Usted ya pasó. Ahora le toca aplaudir, que también es un arte.')
  if(!a.ensayado)return ensayar(e)
  ensayar(e,true)
 }

 // ───── Entrar por el portón de la calle.
 function entrar(e){
  const E=ESCUELAS[e]
  if(franja()==='cerrado')return decir(...E.bedel,e==='mcbo'?'0:¡Muchacho, a esta hora! Se cerró ya. Venga mañana, que aquí se madruga.':'0:Ya se fueron los muchachos, camarita. La reja se abre con el sol.',()=>avisar('La escuela está cerrada hasta mañana.'))
  FASE8.pasar(lug(e,'patio'),[11,13],E.n)
 }
 const PORTON=(e,col,sitio)=>({k:'porton-'+e,en:l=>l.id===ESCUELAS[e].pueblo,...sitio,alto:52,n:()=>franja()==='cerrado'?'Escuela cerrada':'Entrar a la escuela',arte:[col,0],vivo:()=>[col+(franja()==='cerrado'?1:0),0],usar:()=>entrar(e),pide:()=>!mio().visitas[e]?.length})

 // ───── Lo que se usa dentro.
 const cosa=(x,y,n,usar,lejos=1)=>({tipo:'sitio',x,y,n,lejos,o:{usar}})
 function cosas(l){
  const e=R(l?.id);if(!e)return []
  const k=sala(l.id),r=[],fr=franja(),E=ESCUELAS[e],q=mio()
  if(k==='patio'){
   r.push(cosa(11,4,'Cantina',()=>cantina(e),2),cosa(12,10,'El balón',()=>jugar(e)),cosa(2,10,'Exposición',()=>mesaExpo(e),2),cosa(19,6,'La tarima',()=>tarima(e),2))
   for(const [key,p] of Object.entries(q.proy))if(PROY[key].e===e&&p.paso===1){
    for(const [m,n,donde] of PROY[key].juntar)if(!p.tiene[m]){
     if(donde==='tinaja')r.push(cosa(7,4,n+' (tinaja)',()=>conseguir(key,m),2))
     if(donde==='mango')r.push(cosa(2,8,n+' (bajo el mango)',()=>conseguir(key,m),2))
    }
   }
  }
  if(k==='salon'){
   r.push(cosa(2,1,'Mapa',()=>mapa(e),2),cosa(6,1,'Pizarrón',()=>{
    if(fr!=='clase'&&fr!=='recreo')return decir(...E.bedel,'0:El concurso es con la maestra presente. Ahora solo queda la tiza.')
    MENU.abrir('Pizarrón',[{n:'Competencia de saber',f:()=>concurso(e)},{n:'Leer lo escrito',f:()=>decir(null,'Pizarrón','0:'+(e==='mcbo'?'Venezuela tiene 23 estados y el Distrito Capital.':'El Arauca baja de los Andes y muere en el Orinoco.'))},{n:'Nada'}])
   },2),cosa(11,1,'Cartelera',()=>cartelera(e),2))
   for(const p of PUPITRES[e])r.push(cosa(p.x,p.y,p.n,()=>leer(e,p)))
   if(fr==='clase')for(const n of deEscuela(e))r.push(cosa(...NINOS[n].puesto,NINOS[n].n,()=>hablarNino(n)))
  }
  if(k==='direccion'){
   r.push(cosa(9,3,'El archivo',()=>decir(null,'Archivo','0:Libretas de calificaciones desde hace cuarenta años, amarradas con pabilo.'),2))
  }
  for(const [key,p] of Object.entries(q.proy))if(PROY[key].e===e&&p.paso===1)for(const [m,n,donde] of PROY[key].juntar)if(!p.tiene[m]){
   if(donde==='direccion'&&k==='direccion')r.push(cosa(10,7,n,()=>conseguir(key,m),2))
   if(donde==='cantina'&&k==='patio')r.push(cosa(10,4,n,()=>conseguir(key,m),2))
  }
  return r
 }

 // ───── Gente: de pie en el patio, en la dirección; sentados en el salón (esos son cosas).
 const persona=(x,y,cara,nombre,dice,col,pasea)=>({x,y,id:cara,nombre,dice,col,pasea:!!pasea,lejos:2})
 const PUESTOS={recreo:{yorgelis:[6,7],anderson:[15,10],dayana:[2,12],kleiver:[8,6],marianyela:[6,7],wilfredo:[15,10],yuleisi:[8,6]},acto:{yorgelis:[18,9],anderson:[19,9],dayana:[20,9],kleiver:[21,9],marianyela:[18,9],wilfredo:[19,9],yuleisi:[21,9]}}
 function vecinos(l){
  const e=R(l?.id);if(!e)return []
  const k=sala(l.id),fr=franja(),E=ESCUELAS[e],r=[],nino=(n,x,y,dir)=>({x,y,id:id(n),nombre:NINOS[n].n,dice:CHARLA[n][etapa(e)],col:'nino:'+n,pasea:false,lejos:1,dir})
  if(k==='patio'){
   if(fr==='recreo')for(const n of deEscuela(e))r.push(nino(n,...PUESTOS.recreo[n]))
   if(fr==='acto'){for(const n of deEscuela(e))r.push(nino(n,...PUESTOS.acto[n]));r.push(persona(17,7,E.cara,E.maestra,'',  'maestra'))}
   if(fr==='recreo')r.push(persona(15,5,E.cara,E.maestra,'','maestra'))
   if(fr==='clase'||fr==='cerrado')r.push(persona(13,12,...E.bedel,'0:'+(fr==='clase'?'Están en clase. Si va al salón, entre pasito.':'Ya no hay nadie, mijo. Apago las luces y cierro.'),'bedel',true))
   if(fr!=='clase'&&fr!=='cerrado')r.push(persona(13,5,...E.cantina,e==='mcbo'?'1:¡Vení, que están calienticas! De queso y de papa con carne.':'1:¡A la orden! Empanada de carne y jugo fresquito.','cantina'))
  }
  if(k==='salon'&&(fr==='clase'||fr==='recreo'))r.push(persona(fr==='clase'?9:4,fr==='clase'?3:3,E.cara,E.maestra,'','maestra'))
  if(k==='direccion'&&fr!=='cerrado')r.push(persona(4,3,...E.direc,e==='mcbo'?'0:Aquí firmamos, pegamos y sellamos todo. Hasta la paciencia.':'0:La dirección es este cuartico y este cafecito. Siéntese.','direc'))
  return r
 }
 function hablarNino(n){
  const e=NINOS[n].e,extra=mio().futbol.ultimo?.e===e&&mio().futbol.ultimo.dia===hoy()?(mio().futbol.ultimo.gol>mio().futbol.ultimo.contra?'|1:¡Y qué partidazo! Todo el salón habla de su gol.':'|0:En la cancha nos fue regular. Mañana la revancha.'):''
  decir(id(n),NINOS[n].n,CHARLA[n][etapa(e)]+extra)
 }
 function hablarMaestra(e){
  const E=ESCUELAS[e],q=mio(),fr=franja()
  const hablar=()=>decir(E.cara,E.maestra,MAESTRA[e][etapa(e)])
  const op=[{n:'Conversar',f:hablar}]
  if(fr==='clase')op.push({n:'Competencia de saber',f:()=>concurso(e)})
  if(Object.values(PROY).some(p=>p.e===e)&&(activos(e).some(k=>q.proy[k].paso<3)||Object.keys(PROY).some(k=>PROY[k].e===e&&!q.proy[k]?.paso)))op.push({n:'Ayudar con un proyecto',f:()=>mesaExpo(e)})
  op.push({n:'Participar en el acto',f:()=>{const a=q.acto[e];if(a&&a.mes===mes()&&!a.hecho)return ensayar(e);elegirPapel(e)}},{n:'Hasta luego'})
  if(!q.saludo[e]){q.saludo[e]=true;save();return decir(E.cara,E.maestra,MAESTRA[e][etapa(e)],()=>MENU.abrir(E.maestra,op))}
  MENU.abrir(E.maestra,op)
 }
 function hablar(v){
  const g=v?.g
  if(!g)return false
  const p=porContar(g.nombre)
  if(p){mio().contados[p.k]=true;save();decir(g.id,g.nombre,p.dice);return true}
  if(!R(s.lugar)||!g.col)return false
  const e=R(s.lugar),E=ESCUELAS[e]
  if(g.col.startsWith('nino:'))hablarNino(g.col.slice(5))
  else if(g.col==='maestra')hablarMaestra(e)
  else if(g.col==='cantina')cantina(e)
  else decir(g.id,g.nombre,g.dice)
  return true
 }

 // ───── Lo que se ve moverse: sentados en clase, corriendo en el recreo, en fila cantando.
 const HOJA='f8-colegios-ninos'
 const sprite=(col,fila,x,y,flip)=>{const im=ART[HOJA];if(im)spr(ctx,im,col*32,fila*40,32,40,Math.round(x-16),Math.round(y-38),1,flip)}
 const sombra=(x,y)=>oval(ctx,x,y,9,3,'#1a113050')
 // Vueltas de los que corren: cada uno da su circuito por la cancha y el patio.
 const PISTAS=[[5,8,9,12,0],[14,8,18,12,.3],[9,11,13,13,.6],[2,4,7,6,.1],[15,4,18,6,.5],[6,9,12,12,.8]]
 function enCircuito(i,t){
  const [x0,y0,x1,y1,f]=PISTAS[i],w=(x1-x0)*32,h=(y1-y0)*32,L=2*(w+h),d=(((motion.matches?0:t/1000*(80+i*9))+f*L)%L+L)%L
  if(d<w)return [x0*32+16+d,y0*32+24,2]
  if(d<w+h)return [x1*32+16,y0*32+24+d-w,0]
  if(d<2*w+h)return [x1*32+16-(d-w-h),y1*32+24,1]
  return [x0*32+16,y1*32+24-(d-2*w-h),3]
 }
 function figuras(l){
  const e=R(l?.id);if(!e)return []
  const k=sala(l.id),fr=franja(),r=[],mios=deEscuela(e)
  pide(HOJA)
  const figura=(x,y,col,fila,flip)=>r.push({y,x,figura(){sombra(x,y);sprite(col,fila,x,y,flip)},dibuja(){sombra(x,y);sprite(col,fila,x,y,flip)}})
  if(k==='salon'&&fr==='clase'){
   const otros=[[2,7,0],[5,7,1],[6,5,3],[11,5,2],[13,5,4],[14,9,7],[3,9,5],[10,9,6]]
   const t=Math.floor(now()/1400)
   for(const n of mios){const [x,y]=NINOS[n].puesto;figura(x*32+16,y*32+30,(!motion.matches&&(t+n.length*3)%9===0)?17:16,NINOS[n].f)}
   for(const [x,y,fila] of otros)if(!mios.some(n=>NINOS[n].puesto[0]===x&&NINOS[n].puesto[1]===y))figura(x*32+16,y*32+30,(!motion.matches&&(t+x*5+y)%11===0)?17:16,fila)
  }
  if(k==='patio'){
   const t=now()
   if(fr==='recreo')for(let i=0;i<6;i++){const [x,y,dir]=enCircuito(i,t),p=motion.matches?0:Math.floor(t/120+i)%4;figura(x,y,dir*4+p,[2,0,3,4,1,6][i])}
   if(fr==='clase'){const [x,y,dir]=enCircuito(3,t*.35);figura(x,y,dir*4+(motion.matches?0:Math.floor(t/220)%4),0)}
   if(fr==='acto')for(let i=0;i<8;i++){const x=19*32+4+(i%4)*32+(i>3?14:0),y=(i>3?7:6)*32+16,canta=!motion.matches?18+(Math.floor(t/380+i)%2):18;figura(x,y,canta,i)}
  }
  // el proyecto terminado, sobre la mesa del patio
  if(k==='patio'){const hechos=Object.entries(mio().proy).filter(([key,p])=>PROY[key].e===e&&p.paso===3)
   hechos.forEach(([key],i)=>{const x=(hechos.length>1?1.6+i*2:2.5)*32,y=10*32+8,paint=()=>{c_maqueta(key,x,y)};r.push({y:y+22,x,figura:paint,dibuja:paint})})}
  return r
 }
 const c_maqueta=(key,x,y)=>maqueta(ctx,key,x,y,1,1)
 function cielo(l){
  // Notas que suben cuando cantan o ensayan.
  const e=R(l?.id);if(!e||sala(l.id)!=='patio'||franja()!=='acto')return
  ctx.fillStyle='#fff3b0'
  for(let i=0;i<5;i++){const f=motion.matches?i/5:(now()/1800+i/5)%1,px=Math.round(19*32+i*30+Math.sin(f*7+i)*6),py=Math.round(6*32-20-f*50);ctx.fillRect(px,py,5,4);ctx.fillRect(px+4,py-10,2,11);ctx.fillRect(px+5,py-10,5,2)}
 }
 let ultima=''
 function vivir(){
  if(!s||!R(s.lugar))return
  const f=franja()+hoy()
  if(f===ultima)return
  const antes=ultima;ultima=f
  if(antes){poblar();sound('timbre');avisar({clase:'¡Sonó el timbre! A clase.',recreo:'¡Recreo! El patio se llena de gritos.',acto:'Empieza el acto cultural en la tarima.',cerrado:'La escuela cerró. Queda el bedel.'}[franja()])}
 }
 function llegar(l){
  const e=R(l?.id);if(!e)return
  ultima=franja()+hoy()
  if(sala(l.id)==='patio'){const v=mio().visitas[e]||(mio().visitas[e]=[]);if(!v.includes(hoy())){v.push(hoy());if(v.length>8)v.shift();save()};if(v.length===1&&!mio().saludo[e])avisar(franja()==='clase'?'Están en clase: el salón, por la puerta de la izquierda.':franja()==='recreo'?'Es recreo: la cancha y la cantina están abiertas.':'Hay acto: la tarima está a la derecha.')}
 }
 function llama(v){return porContar(v?.g?.nombre)?'#8fd0ff':null}
 function secretos(l){
  const e=R(l?.id);if(!e||sala(l.id)!=='salon')return []
  return PUPITRES[e].filter(p=>!mio().pupitres[e+':'+p.k]).map(p=>({x:p.x,y:p.y,luz:'azul'}))
 }
 const hechoAlgo=()=>{const q=s?.f8?.colegios;return q&&(Object.values(q.proy).some(p=>p.paso===3)||Object.values(q.acto).some(a=>a.hecho)||q.futbol.ganados)}
 function final(){
  const q=s?.f8?.colegios;if(!q)return []
  const r=[]
  for(const [key,p] of Object.entries(q.proy))if(p.paso===3){
   const e=PROY[key].e
   r.push({orden:14,quien:ESCUELAS[e].n,texto:{palafito:'En la Santa Lucía todavía se exhibe el palafito que armaron entre todos, con su techo y sus pilotes.',volcan:'En la Santa Lucía se sigue contando la erupción del volcán de la feria.',huerto:'El huerto de La Corocora ya da para la sopa de la cantina. Lo sembraron con usted.'}[key],lugar:lug(e,'patio'),x:4,y:11,gente:[id(e==='mcbo'?'yorgelis':'marianyela'),id(e==='mcbo'?'anderson':'wilfredo')],hora:4,pueblo:ESCUELAS[e].pueblo})
   break
  }
  for(const [e,a] of Object.entries(q.acto))if(a.hecho&&r.length<2){
   r.push({orden:15,quien:'El acto de '+ESCUELAS[e].corto,texto:'Los muchachos recuerdan el acto en que usted '+ROLES[a.rol].foto+'.',lugar:lug(e,'patio'),x:20,y:8,gente:deEscuela(e).slice(0,3).map(id),hora:9,baila:true,pueblo:ESCUELAS[e].pueblo})
  }
  return r.slice(0,2)
 }
 const diario=()=>{
  if(!s?.f8?.colegios)return []
  return [{n:'Dos escuelas',cara:'tejedora',si:()=>visitas('mcbo')+visitas('elorza')>0,
   dice:()=>{const q=mio(),leidos=Object.keys(q.pupitres).length;return 'Pupitres leídos: '+leidos+' de 6. Partidos ganados: '+q.futbol.ganados+'. '+(Object.values(q.proy).some(p=>p.paso===3)?'Hay proyecto en la exposición.':'La mesa de la exposición espera un proyecto.')}}]
 }
 const noticias=()=>hechoAlgo()?['En la escuela, los muchachos no paran de hablar de quien los ayudó.']:[]

 FASE8.modulo({id:'colegios',
  nuevo:()=>({visitas:{},saludo:{},pupitres:{},contados:{},quiz:{jugados:0,ganados:0,mejor:0,pagado:''},futbol:{jugados:0,ganados:0,perdidos:0,pagado:'',ultimo:null},proy:{},acto:{},fiado:{},comidas:0}),
  objetos:[PORTON('mcbo',0,{fijo:()=>[31,25]}),PORTON('elorza',2,{fijo:()=>[30,15]})],
  cosas,vecinos,hablar,llama,figuras,cielo,vivir,llegar,secretos,final,diario,noticias,
  imagenes:['f8-colegios-ninos']})
 return {franja,ESCUELAS,NINOS,PUPITRES,PROY,PREGUNTAS,ROLES,efemeride,etapa,concurso,jugar,mover,pasar,rematar,mesaExpo,conseguir,faltan,veredicto,entrar,tarima,
  partido:()=>j}
})()
