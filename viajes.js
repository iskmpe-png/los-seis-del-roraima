'use strict'
// Desvíos y fiestas que siguen la hora del mismo mundo. Los recursos de comida pasan a la mochila habitual.
const VIAJES=(()=>{
 const jornada=()=>Math.floor(s.clock/18)
 const estado=()=>s.paseante??={capturas:{},pasajeros:[],brigadas:[],navidad:0}
 const playa=()=>['costa','porlamar','ruta-morrocoy'].includes(aqui())
 const agua=()=>playa()||plano().navega||plano().orilla||['maracaibo','canaima','orinoco','delta','ruta-ferry'].includes(s.lugar)
 // Dibujo: láminas propias (arte/estampas-viajes.mjs), paisajes del juego y las personas animadas encima.
 const quieto=()=>motion.matches
 const lam=(c,id,sx,sy,w,h,dx,dy)=>{const im=ART['estampa-viaje-'+id];if(im)c.drawImage(im,sx,sy,w,h,dx,dy,w,h)}
 const laminas=(...ids)=>pide(...ids.map(id=>'estampa-viaje-'+id))
 const ZONAS=['amazonas','andes','coro','costa','gransabana','llanos','maracaibo']
 const PARECIDAS={aguilas:'andes',autana:'amazonas',guacharo:'amazonas',raices:'llanos',relampago:'maracaibo',roraima:'gransabana',lara:'coro',valencia:'costa',zulia:'maracaibo'}
 const zonaDe=id=>{const z=LUGARES[id]?.paisaje;return ZONAS.includes(z)?z:PARECIDAS[z]||'llanos'}
 function paisajeDe(c,zona,dx=0,dy=0){
  const im=arte('paisaje-'+zona+'-'+hora())
  c.fillStyle=night()?'#232850':'#8ed0e8';c.fillRect(0,0,640,416)
  if(!im)return
  // Para que no se vea la costura, cada segunda copia va en espejo.
  const paso=Math.floor(dx/640),resto=Math.round(dx-paso*640)
  for(let i=0;i<2;i++)spr(c,im,0,0,320,208,i*640-resto,dy,2,!!((paso+i)&1))
 }
 // Cuadro de 32×40 de una figura, apoyada en (x,y). Fila 0 de frente, 1 y 2 de lado, 3 de espaldas.
 function persona(c,id,x,y,{fila=0,paso=0,k=2,alto=40}={}){
  const im=arte('anda-'+id)
  if(im)spr(c,im,paso*32,fila*40,32,alto,Math.round(x-16*k),Math.round(y-alto*k),k)
 }
 // Sentada: el tronco y, un poco más abajo, las piernas.
 function sentado(c,id,x,y,fila=0){
  const im=arte('anda-'+id)
  if(!im)return
  spr(c,im,0,fila*40,32,31,Math.round(x-32),Math.round(y-76),2)
  spr(c,im,0,fila*40+31,32,9,Math.round(x-32),Math.round(y-8),2)
 }
 const unidos=()=>s.heroes.flatMap((m,i)=>m.unido?[heroe(i)]:[])
 const vaiven=(t,i,v=110)=>quieto()?0:Math.round(Math.sin(t/v+i*1.7))
 const incidentes=[
  ['ruta-ayacucho','Crecida del Orinoco','El agua cubrió el embarcadero. La lancha de doña Irene espera del otro lado.','Llevar un cabo en curiara','Amarrar la pontona','Habilitar el paso'],
  ['ruta-paramo','Derrumbe en el páramo','La neblina esconde un talud caído. Están esperando los camiones de hortalizas.','Señalizar la curva','Avisar a la cuadrilla','Pasar por turnos'],
  ['ruta-puente','Tormenta sobre el lago','El viento tumbó unas láminas sobre el acceso. Los vecinos esperan resguardados.','Cerrar el acceso','Pedir ayuda al muelle','Revisar el paso']
 ]
 function corte(){
  const dia=jornada(),evento=incidentes[dia%3]
  // La tormenta solo tumba láminas cuando de verdad está lloviendo.
  if(s.paseante?.brigadas?.includes(dia)||s.clock%18>=15||dia%3===2&&![1,4].includes(sky()))return null
  return evento
 }
 function noticias(){
  const lista=[],evento=corte()
  if(s.pandilla?.decisiones?.saman===0)lista.push('El Samán estrena pupitre gracias a los muchachos de la escuela.')
  if(s.paseante?.brigadas?.includes(jornada()))lista.push('Servicio restablecido. La brigada agradece la mano que le echaron los Seis.')
  if(typeof BARRAGAN!=='undefined'&&BARRAGAN.medalla())lista.push('Santa Rosalía vuelve a transmitir las voces de los vecinos.')
  const banda=ZAMUROS.noticia();if(banda)lista.push(banda)
  if(s.vencidos.length)lista.push('Última hora · '+s.heroes[0].n+' y su gente vencieron a '+guardianes[s.vencidos.at(-1)]?.n+'.')
  if(evento)lista.push(evento[1]+' · Se necesitan voluntarios en '+LUGARES[evento[0]].nombre+'.')
  if(!s.vencidos.includes('roraima'))lista.push('La escuela busca a doña Aurora. La última pista apunta a '+(s.pista?'las reliquias':s.won?'Mérida':'El Samán')+'.')
  if(mes()===12)lista.push('¡Llegó diciembre! Hay patinata y cena en la escuela.')
  if(night())lista.push('En el Catatumbo dicen que aparecen criaturas de otro color. Vayan con cuidado.')
  lista.push('Desde '+LUGARES[aqui()].nombre+' · '+weather[sky()]+' · '+nombreMes(mes())+'.')
  return lista
 }
 function acciones(){
  const lista=[]
  if(agua())lista.push(['Pescar aquí',pescar])
  if(playa())lista.push(['Bajar a la playa',costa])
  if(mes()===12)lista.push(['Diciembre en familia',navidad])
  if(corte()&&(s.lugar===corte()[0]||plano().puertas.some(p=>p.a===corte()[0])))lista.push(['Brigada · '+corte()[1],()=>brigada()])
  const h=huella()
  if(h?.sendero&&lejos(h.x,h.y)<=4)lista.push([h.sendero[1],()=>cruzar(h.sendero)])
  if(night())lista.push(['Acampar con los Seis',()=>PANDILLA.fogata()])
  return lista
 }
 function abrir(){
  const p=estado(),q=corte()
  RONDA.mostrar({titulo:'Rutas, pesca y fogón',subtitulo:plano().nombre+' · '+nombreMes(mes()),texto:noticias().join('\n\n'),
   acciones:[...acciones(),['Recetas y mercado',()=>cocina('',false)],['Terminal de pasajeros',terminal,!poblado()],
    ['Bitácora de pesca · '+Object.keys(p.capturas).length,bitacora],...(q?[['Aviso de vialidad',()=>brigada()]]:[]),['Calendario de viaje',calendario]]})
 }
 function calendario(){
  RONDA.mostrar({titulo:'Un año en la carretera',texto:'Una jornada de juego equivale a un mes. Avanzar al amanecer cambia las fiestas y la estación.\n\n'+fechaLarga(),
   acciones:[['Dormir hasta el siguiente mes',()=>{RELOJ.amanecer();save();calendario()}],
    ['Pasar a diciembre',()=>{while(mes()!==12)RELOJ.amanecer();save();navidad()},mes()===12],
    ...(mes()===12?[['Navidad',navidad]]:[])],volver:abrir})
 }
 function brigada(destino,paso=0,mensaje=''){
  const evento=corte()
  if(!evento)return abrir()
  const [id,nombre,descripcion,...orden]=evento
  const cerca=destino||s.lugar===id||plano().puertas.some(p=>p.a===id)
  function resolver(i){
   if(i!==paso)return brigada(destino,paso,'La jefa de la brigada pide otro orden. Piense en qué debe ir primero.')
   if(paso<2)return brigada(destino,paso+1)
   // La paga es una por jornada de verdad: dormir de corrido no la repite.
   const p=estado(),paga=(s.jugado||0)-(p.cobro??-1e9)>=1080000
   p.brigadas.push(jornada());if(paga){p.cobro=s.jugado||0;COMERCIO.ganar(s,45)}save()
   RONDA.mostrar({titulo:'¡Vía libre!',texto:'La gente aplaude desde la buseta. '+(paga?'+45 cacaos. ':'Hoy la vialidad ya pagó su jornal. ')+'El paso queda abierto y la radio lo anuncia.',acciones:[['Seguir viaje',()=>destino?bajar(destino):RONDA.cerrar()]],volver:abrir})
  }
  RONDA.mostrar({titulo:nombre,subtitulo:LUGARES[id].nombre,texto:descripcion+'\n'+(cerca?mensaje||'Organice el trabajo de la brigada. Paso '+(paso+1)+' de 3.':'Acérquese a la vía o tome una conexión local desde el terminal.'),
   acciones:cerca?[...[1,2,0].filter(i=>i>=paso).map(i=>[orden[i],()=>resolver(i)]),...(destino?[['Tomar el desvío sin cobrar',()=>bajar(destino)]]:[])]:[],volver:abrir})
 }
 function bajar(id){
  RONDA.salir();s.montado=false;s.monta=null;s.vuelta=null;colocar(id)
  sync('world')
  if(!recibirPostal(id)){presentar(plano().nombre,plano().dato||'');llegarAFiesta()}
  save()
 }
 const lineas=[
  ['Camionetica del centro',['caracas','valencia','barquisimeto','quibor','carora'],'La señora del asiento de atrás lleva una caja de dulces de leche.','«Dale puesto a la caja, {mijo|mija}. Esa sí pagó pasaje».'],
  ['Jeep de montaña',['barinas','andes','bocono','quibor'],'Una florista protege sus orquídeas de las curvas.','«En Boconó le aparto una, si me ayuda a bajar el canasto».'],
  ['Expreso nocturno',['maracaibo','cabimas','coro','caracas','caripe','tucupita'],'El conductor de relevo comparte su termo.','«Váyase durmiendo, que yo le aviso cuando lleguemos».'],
  ['Buseta del sur',['saman','elorza','amazonas','tucupita','escuela','gransabana','canaima'],'Un muchacho repasa el nombre de cada tepuy.','«En la escuela siempre guardan un plato para el que llega tarde».'],
  ['Autobús y ferry',['porlamar','caripe','caracas','costa','valencia'],'Una abuela cose el ruedo de un vestido frente a la ventana.','«¡Ay, mi amor! El mar me marea menos que este chofer».']
 ]
 function terminal(){
  const acciones=[]
  for(const [i,[nombre,paradas]] of lineas.entries()){
   const origen=paradas.indexOf(aqui())
   if(origen<0)continue
   for(const sentido of [-1,1]){
    const ruta=sentido>0?paradas.slice(origen+1):paradas.slice(0,origen).reverse()
    if(!ruta.length)continue
    acciones.push([nombre+' → '+LUGARES[ruta.at(-1)].nombre,()=>asiento(i,ruta),i===2&&!night()])
   }
  }
  if(!night())acciones.push(['Esperar al expreso nocturno',()=>{esperar();terminal()}])
  RONDA.mostrar({titulo:'Terminal de pasajeros',subtitulo:LUGARES[aqui()].nombre,texto:'Escoja línea y sentido. Para bajar, avise al chofer en la parada. El expreso sale de noche. Las demás conexiones están en el por puesto.',acciones,volver:abrir})
 }
 function asiento(i,ruta){
  RONDA.mostrar({titulo:lineas[i][0],texto:'Recorrido · '+ruta.map(id=>LUGARES[id].nombre).join(' → '),acciones:['Ventanilla','Pasillo','Junto al chofer'].map(a=>[a,()=>viajarLocal(i,ruta,a)]),volver:terminal})
 }
 // Quién comparte el viaje en cada línea y qué lámina es su carro.
 const carros=[['camioneta','bodeguera','estudiante','abuela'],['jeep','artesana','andino','chivero'],['expreso','enfermera','morocho','ejecutiva'],['buseta','llanero','nino','musico'],['buseta','abuela','turista','tendero']]
 const carroDe=(i,id)=>i===4&&(id==='porlamar'||aqui()==='porlamar')?['ferry','turista','margarita','pescador']:carros[i]
 function interior(c,t,i,id,asiento){
  const [carro,...pasajeros]=carroDe(i,id),zona=carro==='ferry'?'costa':zonaDe(id),anda=quieto()?0:t/(carro==='ferry'?38:carro==='expreso'?7:11)
  paisajeDe(c,zona,anda,-70)
  lam(c,carro,0,0,640,416,0,0)
  const [yo,...otros]=unidos(),puestos=[72,180,288,396],mio=asiento==='Ventanilla'?0:asiento==='Pasillo'?3:-1
  const gente=[...pasajeros.slice(0,otros.length>1?2:3),...otros]
  for(const [n,x] of puestos.entries()){
   const q=n===mio?yo:gente.shift()
   if(q)sentado(c,q,x+(n===mio&&n===3?18:0),322+vaiven(t,n))
  }
  if(mio<0){lam(c,carro,112,416,104,96,410,246);sentado(c,yo,462,326+vaiven(t,4))}
  sentado(c,'chofer',566,322+vaiven(t,5),2)
  lam(c,carro,0,416,104,96,562,262+vaiven(t,6,160))
  // Los que no cupieron delante van de espaldas en la última fila.
  for(const [n,q] of gente.slice(0,4).entries()){
   const x=70+n*120,v=vaiven(t,n+7)
   persona(c,q,x,362+v,{fila:3,alto:30})
   lam(c,carro,112,416,104,96,x-52,324+v)
  }
  if(carro==='expreso'){c.fillStyle='#0c0a2440';c.fillRect(0,0,640,416)}
  if(carro==='jeep'&&!quieto()){c.fillStyle='#f4e8c830';for(let n=0;n<9;n++)c.fillRect(par((n*83+Math.floor(t/4))%660-20),200+par(n*7%30),14,2)}
 }
 const charlas=[
  ['«{Mijo|Mija}, si la caja de dulces se cae, no me digan nada: recójanla».','«Yo me bajo dos paradas antes, pero el chofer nunca me oye».'],
  ['«Agárrese bien en la curva, que este jeep no perdona».','«En el páramo la neblina baja de golpe. Uno espera y pasa, así de sencillo».'],
  ['«¿Usted duerme en bus? Yo cuento alcabalas y nada».','«Si ve que amanece y sigo roncando, me toca el hombro».'],
  ['«Allá en el hato uno aprende: el que se apura, se espina».','«Ese tepuy tiene nombre. Pregúntele a la señora de atrás».'],
  ['«¡Ay, mi amor! Traje empanadas para medio pasaje».','«Asómese por la banda: a veces las toninas saludan».']
 ]
 function viajarLocal(i,ruta,asiento,charla=false,dicho=''){
  const [nombre,,encuentro,frase]=lineas[i],id=ruta[0],p=estado(),evento=corte()
  const tramo=evento&&LUGARES[evento[0]].puertas.some(p=>p.a===id)
  const acciones=[['¡En la próxima, por favor!',()=>tramo?brigada(id):bajar(id)]]
  if(ruta.length>1)acciones.push(['Quedarme a bordo',()=>viajarLocal(i,ruta.slice(1),asiento)])
  if(!charla)acciones.push(['Echar un cuento',()=>{
   if(!p.pasajeros.includes(i)){p.pasajeros.push(i);COMERCIO.dar(s,'guayoyo');save()}
   viajarLocal(i,ruta,asiento,true)
  }])
  else acciones.push(['Saludar a los de atrás',()=>viajarLocal(i,ruta,asiento,true,charlas[i][dicho===charlas[i][0]?1:0])])
  const [carro,...pasajeros]=carroDe(i,id),zona=carro==='ferry'?'costa':zonaDe(id)
  laminas(carro)
  pide('paisaje-'+zona+'-'+hora(),'anda-chofer',...[...pasajeros,...unidos()].map(q=>'anda-'+q))
  RONDA.mostrar({titulo:nombre,subtitulo:asiento+' · Próxima parada · '+LUGARES[id].nombre,texto:(dicho||(charla?frase:encuentro))+'\n'+(tramo?'El chofer frena: adelante la vía está cortada. ':'')+(asiento==='Ventanilla'?(LUGARES[id].dato||'El sol cruza los vidrios').replace(/([^.!?…])$/,'$1.'):asiento==='Junto al chofer'?noticias()[0]:'Alguien pasa cobrando los pasajes.'),
   pintar:(c,t)=>interior(c,t,i,id,asiento),acciones,volver:terminal})
 }
 const recetas=[
  ['arepa','escuela',['harina','pollo','aguacate'],'Abrir la arepa y rellenarla','Batirlo todo','La masa se cocina sola. El pollo y el aguacate van al final.'],
  ['cachapa','saman',['maíz tierno','queso de mano'],'Moler el maíz','Hervir el queso','Trabaja el maíz antes de abrir el queso.'],
  ['pisca','andes',['papa','cilantro','huevo'],'Escalfar el huevo','Freír la papa','La papa va al caldo, el huevo entra suave.'],
  ['patacon','maracaibo',['plátano','carne','repollo'],'Aplastar y volver a freír','Batir la carne','Dos tapas de plátano crocante.'],
  ['pescado','costa',['pescado fresco','limón','plátano'],'Freír y servir con tostones','Congelar la guarnición','Que los tostones lleguen calientes.'],
  ['chivo','coro',['chivo','coco','ají'],'Guisar en leche de coco','Tostar el coco seco','Dale tiempo a la salsa para que espese.'],
  ['hallaca','caracas',['masa','guiso','hojas'],'Envolver y amarrar','Hornear sin hojas','Doña Paula doblaba las puntas hacia adentro.']
 ]
 // Hace falta candela: una cocina de casa o posada, el comedor de la escuela, el fogón de la playa o el campamento.
 let acampado=false
 const tieneFogon=()=>acampado||playa()||s.lugar==='escuela'||/^int-(arepera|posada|apto|andina|colonial|costa|humilde|refugio|valle)|churuata|caney|janoko/.test(s.lugar)
 // Lo comprado para un plato cuesta más de lo que se saca vendiéndolo: cocinar alimenta, no fabrica cacaos.
 function precioDe([id,,ingredientes]){
  const venta=Math.floor(COMERCIO.OBJETOS[id].precio/2),comprados=ingredientes.filter(k=>k!=='pescado fresco').length
  return Math.ceil(venta*(s.pandilla?.decisiones?.caracas===1?1.05:1.4)/comprados)
 }
 function cocina(aviso='',campamento){
  if(campamento!==undefined)acampado=campamento
  const p=s.cocina??={sabidas:['arepa'],despensa:{}}
  const acciones=recetas.map(r=>{
   const [id,lugar]=r,n=COMERCIO.OBJETOS[id].n
   if(p.sabidas.includes(id))return [n,()=>preparar(r)]
   return ['Aprender · '+n+' en '+LUGARES[lugar].nombre,()=>{p.sabidas.push(id);save();preparar(r)},aqui()!==lugar]
  })
  const puesto=p.efecto&&s.clock<p.efecto.hasta?'Sazón puesta · '+COMERCIO.OBJETOS[p.efecto.id]?.sazon?.[1]+'\n':''
  RONDA.mostrar({titulo:'Recetario de viaje',subtitulo:s.cacao+' cacaos · '+p.sabidas.length+(p.sabidas.length===1?' receta':' recetas'),texto:aviso||puesto+'Cada receta se aprende donde nació. '+(tieneFogon()?'Aquí hay candela: compre y cocine.':'Aquí no hay fogón: puede comprar, pero se cocina en una casa o posada, en la escuela, en la playa o acampando.'),acciones,volver:acampado?()=>PANDILLA.fogata():abrir})
 }
 function preparar(r,aviso=''){
  const [id,,ingredientes,bien,mal,pista]=r,d=s.cocina.despensa,o=COMERCIO.OBJETOS[id]
  const faltan=ingredientes.filter(k=>!d[k]),precio=precioDe(r)
  function servir(){
   if(!COMERCIO.dar(s,id))return preparar(r,'La mochila está llena.')
   for(const k of ingredientes)d[k]--
   s.cocina.efecto={id,hasta:s.clock+9}
   save();cocina('¡A comer! '+o.n+' en la mochila. '+o.sazon[0]+': '+o.sazon[1]+' para todo el grupo por un rato.')
  }
  const acciones=faltan.map(k=>['Comprar '+k+' · '+precio,()=>{s.cacao-=precio;d[k]=1;save();preparar(r)},s.cacao<precio||k==='pescado fresco'])
  if(!faltan.length){
   const sin=!tieneFogon()
   acciones.push([bien,servir,sin],[mal,()=>preparar(r,pista),sin])
   if(id.length%2)acciones.reverse()
   if(sin)aviso='Todo listo en la despensa. Falta la candela: busque una cocina, un fogón o acampe de noche.'
  }else if(faltan.includes('pescado fresco'))aviso=aviso||'El pescado fresco no se compra: hay que pescarlo.'
  RONDA.mostrar({titulo:o.n,subtitulo:s.cacao+' cacaos · '+o.sazon[0]+': '+o.sazon[1],texto:ingredientes.map(k=>(d[k]?'✓ ':'· ')+k).join('   ')+'\n'+(aviso||pista),acciones,volver:()=>cocina()})
 }
 function bitacora(){
  const lista=Object.entries(estado().capturas)
  RONDA.mostrar({titulo:'Bitácora de pesca',texto:lista.map(([n,v])=>n+' · '+v.lugar+' · '+v.peso+' kg').join('\n')||'Busque un río, una curiara, una costa o un muelle. Las especies cambian según la luz y el mes.',acciones:agua()?[['Lanzar la línea',pescar]]:[],volver:abrir})
 }
 const AGUAS={
  rio:{n:'río',color:['#3f8a78','#1c4a52'],base:'curiara'},lago:{n:'lago',color:['#2f86a8','#173f66'],base:'muelle'},
  paramo:{n:'páramo',color:['#5a8aa8','#2a4668'],base:'orilla'},mar:{n:'mar',color:['#27a6b8','#12547a'],base:'muelle'}
 }
 const aguaDe=()=>playa()||s.lugar==='ruta-ferry'?'mar':['maracaibo','cabimas','ruta-puente'].includes(s.lugar)||plano().paisaje==='maracaibo'?'lago':plano().paisaje==='andes'?'paramo':'rio'
 // Nombre y casilla en la lámina del mapa; cambia con la hora y con las lluvias.
 function pezDe(tipo){
  const lluvias=mes()>=5&&mes()<=10,noche=night()
  if(tipo==='mar')return noche?['Róbalo',4]:mes()>=6&&mes()<=9?['Carite',5]:['Pargo',4]
  if(tipo==='paramo')return ['Trucha',3]
  if(tipo==='lago')return noche?['Bagre',2]:lluvias?['Manamana',2]:['Bocachico',5]
  return noche?['Bagre',2]:lluvias?['Cachama',1]:['Pavón',0]
 }
 const fondoAgua=tipo=>tipo==='mar'?'costa':tipo==='lago'?'maracaibo':tipo==='paramo'?'andes':zonaDe(aqui())==='amazonas'?'amazonas':'llanos'
 // Agua en píxeles de 2×2: refleja el paisaje en franjas que ondean, se oscurece hacia delante y destella bajo el astro.
 const par=v=>Math.round(v/2)*2
 function ondas(c,t,y0,colores,zona){
  const im=arte('paisaje-'+zona+'-'+hora()),alto=416-y0,fase=quieto()?0:t/520
  c.fillStyle=colores[0];c.fillRect(0,y0,640,alto)
  if(im){
   c.imageSmoothingEnabled=false
   for(let j=0;j<alto/2;j++){
    const dx=par(Math.sin(j*.7+fase)*(2+j/11)+Math.sin(j*.23-fase*.6)*3),sy=Math.max(0,y0/2-2-Math.round(j*1.25))
    for(const d of [dx,dx+(dx>0?-640:640)])c.drawImage(im,0,sy,320,1,d,y0+j*2,640,2)
   }
  }
  // tinte del agua, cada vez más hondo
  for(let n=0;n<6;n++){
   const y=y0+par(alto*n/6),h=y0+par(alto*(n+1)/6)-y
   c.globalAlpha=.34+n*.1;c.fillStyle=colores[n<3?0:1];c.fillRect(0,y,640,h)
  }
  // orillita de espuma, rayas de corriente y destellos
  c.globalAlpha=1
  for(let x=0;x<640;x+=8){c.fillStyle='#e4f6ee77';c.fillRect(x,y0+(Math.floor(x/8+(quieto()?0:t/400))%3?0:2),6,2)}
  for(let i=0;i<70;i++){
   const lejos=visualSeed(i+91),y=y0+6+par(lejos*lejos*(alto-12)),largo=par(6+lejos*26+i%7)
   const x=par((visualSeed(i)*660+(quieto()?0:t/(50+i%5*14)))%690)-40
   c.fillStyle=i%3?'#bfe8e088':'#ffffffcc';c.fillRect(x,y,largo,2)
   c.fillStyle='#0c183a55';c.fillRect(x+4,y+2,largo,2)
  }
  for(let i=0;i<26;i++){
   if(!quieto()&&(Math.floor(t/260)+i*5)%7>2)continue
   const y=y0+4+i*6,x=par((night()?520:400)+Math.sin(i*2.3)*(8+i*2))
   if(y>414)break
   c.fillStyle=night()?'#cfe0ff':'#fff6c0';c.fillRect(x,y,4+i%3*4,2)
  }
 }
 // Línea en bloques de 2×2 (caña, hilo, red).
 function trazo(c,x0,y0,x1,y1,color,g=2){
  const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))/2)||1
  c.fillStyle=color
  for(let i=0;i<=n;i++)c.fillRect(par(x0+(x1-x0)*i/n),par(y0+(y1-y0)*i/n),g,g)
 }
 // Sombra de contacto, en bloques de 2×2.
 function pie(c,x,y,r=20){
  c.fillStyle='#1c0c3c55'
  for(const [dy,m] of [[-4,.6],[-2,.9],[0,1],[2,.7]])c.fillRect(par(x-r*m),par(y+dy),par(r*m*2),2)
 }
 // Una pieza de la hoja del mapa, al doble.
 function doble(c,[sx,sy,w,h],x,y){
  const im=ART['estampa-viaje-mapa']
  if(im)spr(c,im,sx,sy,w,h,par(x),par(y),2)
 }
 // El pescador es quien encabeza; al lado acompaña otro del grupo. Devuelve dónde sujeta la caña.
 function escenaAgua(c,t,tipo){
  const [yo,otro]=unidos(),a=AGUAS[tipo],bamb=quieto()?0:Math.round(Math.sin(t/420)*3)
  paisajeDe(c,fondoAgua(tipo))
  ondas(c,t,244,a.color,fondoAgua(tipo))
  lam(c,a.base,0,0,640,416,0,0)
  if(tipo==='rio'){
   if(otro)persona(c,otro,92,376+bamb,{alto:32})
   persona(c,yo,236,378+bamb,{fila:2})
   lam(c,a.base,0,416,360,96,6,par(322+bamb))
   return [252,322+bamb]
  }
  if(otro){pie(c,104,358,24);sentado(c,otro,104,358)}
  pie(c,216,354,22);persona(c,yo,216,354,{fila:2})
  return [232,310]
 }
 function cana(c,[x,y],bx,by){
  trazo(c,x,y+2,x+78,y-90,'#21192b',6);trazo(c,x,y,x+78,y-92,'#c8964a',4);trazo(c,x,y,x+78,y-92,'#f0c878')
  for(let i=1;i<4;i++){c.fillStyle='#6a3c2a';c.fillRect(par(x+19.5*i),par(y-23*i),4,4)}
  trazo(c,x+78,y-92,bx,by,'#f4f4ec')
 }
 function pescar(){
  const inicio=now(),tipo=aguaDe(),[pez,icono]=pezDe(tipo)
  const margen=s.pandilla?.decisiones?.saman===1||COMERCIO.tener(s,'red')?106:66
  const boya=t=>320+Math.round(227*Math.sin((t-inicio)/600-1.6))
  laminas(AGUAS[tipo].base,'mapa')
  pide('paisaje-'+fondoAgua(tipo)+'-'+hora(),...unidos().map(q=>'anda-'+q))
  function recoger(){
   const exito=Math.abs(boya(now())-320)<=margen||s.sinTiempo||motion.matches
   if(!exito)return RONDA.mostrar({titulo:'¡Se zafó!',texto:'Espere a que el flotador esté dentro de la marca amarilla.',pintar:(c,t)=>{escenaAgua(c,t,tipo)},acciones:[['Otra vez',pescar]],volver:bitacora})
   const registro=estado().capturas,peso=(.3+pick(55)/10).toFixed(1)
   if(!registro[pez]||+registro[pez].peso<+peso)registro[pez]={peso,lugar:plano().nombre}
   s.cocina??={sabidas:['arepa'],despensa:{}}
   const d=s.cocina.despensa
   d['pescado fresco']=(d['pescado fresco']||0)+1
   save()
   RONDA.mostrar({titulo:pez+' · '+peso+' kg',texto:'Anotado en la bitácora. Hay pescado fresco en la despensa.',acciones:[['Volver a pescar',pescar],['Ver bitácora',bitacora]],volver:abrir,
    pintar(c,t){
     escenaAgua(c,t,tipo)
     const salto=quieto()?0:Math.round(Math.abs(Math.sin(t/260))*14)
     doble(c,[icono%3*96,256+Math.floor(icono/3)*48,96,48],276,132-salto)
    }})
  }
  RONDA.mostrar({titulo:'Pesca en el '+AGUAS[tipo].n,subtitulo:plano().nombre,texto:'Recoja la línea cuando la boya entre en la marca dorada. Con una red hay más margen.',
   pintar(c,t){
    const mano=escenaAgua(c,t,tipo),x=s.sinTiempo||motion.matches?320:boya(t),y=392+(quieto()?0:Math.round(Math.sin(t/150)*2))
    const arriba=par(y)-18
    c.fillStyle='#ffe39044';c.fillRect(320-margen,arriba+4,margen*2,32)
    for(const [l,d] of [[320-margen,1],[316+margen,-1]]){
     c.fillStyle='#21192b';c.fillRect(l-2,arriba-2,8,44);c.fillStyle='#ffe390';c.fillRect(l,arriba,4,40);c.fillRect(d>0?l:l-8,arriba,12,4);c.fillRect(d>0?l:l-8,arriba+36,12,4)
    }
    cana(c,mano,x,y-12)
    c.fillStyle='#e4f6ee';for(const d of [-22,14])c.fillRect(par(x+d),par(y)+10,10,2)
    doble(c,[272,352,16,24],x-16,y-26)
   },acciones:[['¡Recoger!',recoger]],tocar:recoger,volver:bitacora})
 }
 // La orilla: toldos abiertos de día; al atardecer se cierran y quedan los pescadores.
 function playita(c,t,tarde){
  const anim=arte('paisaje-costa-'+hora()+'-anim')
  paisajeDe(c,'costa')
  if(anim)spr(c,anim,(quieto()?0:Math.floor(t/260)%4)*320,0,320,208,0,0,2)
  lam(c,'playa',0,0,640,416,0,0)
  for(const x of [96,330,552])lam(c,'playa',tarde?200:0,416,tarde?60:180,144,tarde?x-30:x-90,244)
  if(tarde){
   pie(c,210,352,24);sentado(c,'pescador',210,352);persona(c,'curiarera',300+(quieto()?0:Math.round(Math.sin(t/900)*30)),342,{fila:1+(Math.floor(t/2800)%2),paso:quieto()?0:Math.floor(t/220)%4})
   for(const [i,q] of unidos().slice(0,3).entries()){pie(c,420+i*64,396,24);sentado(c,q,420+i*64,396,3)}
   return
  }
  const [yo,a,b,d,e,f]=unidos()
  for(const [q,x,y] of [['cocinera',70,394],[yo,126,400],[a,354,396],[b,528,396],[d,590,400]])if(q){pie(c,x,y,24);sentado(c,q,x,y+vaiven(t,x,600))}
  pie(c,228,400);pie(c,318,402)
  // Los chamos entierran a su papá; el vendedor va y viene; la pelota vuela.
  persona(c,'nino',228,400+vaiven(t,1,200));persona(c,'nina',318,402+vaiven(t,4,200),{fila:1})
  const ida=quieto()?0:(t/28)%900,x=ida<450?ida+60:960-ida
  pie(c,x,322,18);persona(c,'tendero',x,322,{fila:ida<450?2:1,paso:quieto()?0:Math.floor(t/180)%4})
  const fase=quieto()?.5:(t/900)%2,u=fase<1?fase:2-fase,by=Math.round(300-Math.sin(u*Math.PI)*46)
  pie(c,408,372);pie(c,516,368)
  persona(c,e||'turista',408,372);persona(c,f||'margarita',516,368,{fila:1})
  doble(c,[256,352,16,16],406+u*84,by-16)
 }
 function costa(){
  const tarde=hora()!=='dia'
  laminas('playa')
  pide('paisaje-costa-'+hora(),'paisaje-costa-'+hora()+'-anim',...[...unidos(),'cocinera','nino','nina','tendero','turista','margarita','pescador','curiarera'].map(q=>'anda-'+q))
  RONDA.mostrar({titulo:'Un día de playa',subtitulo:plano().nombre,texto:tarde?'Cierran los toldos. Los pescadores desenredan las redes y preparan la salida de madrugada.':'Las familias llegan con sus cavas. Los chamos entierran a su papá y la señora Nena reparte pescado frito.',
   pintar:(c,t)=>playita(c,t,tarde),
   acciones:[['La línea de los pescadores',pescar],['Una cocada · 7 cacaos',()=>{if(COMERCIO.dar(s,'cocada'))s.cacao-=7;save();costa()},tarde||s.cacao<7],
    ['Partido de playa',()=>partido(0,0),tarde]],volver:abrir})
 }
 function partido(puntos,ronda){
  if(ronda===5){
   const premio=puntos>=3&&estado().playa!==jornada()
   if(premio){estado().playa=jornada();COMERCIO.ganar(s,15)}
   save();return RONDA.mostrar({titulo:puntos+' de 5 devoluciones',texto:puntos>=3?'El equipo invita un refresco.'+(premio?' +15 cacaos.':' La apuesta de hoy ya la cobraron.'):'Chelo se sacude la arena. «¡La revancha es mañana, camarita!»',pintar:(c,t)=>playita(c,t,false),volver:costa})
  }
  const lado=pick(3),opciones=['Izquierda','Centro','Derecha']
  RONDA.mostrar({titulo:'Pelota de playa · '+(ronda+1)+'/5',texto:'La pelota va '+['a su izquierda','por el centro','a su derecha'][lado]+'.',acciones:opciones.map((n,i)=>[n,()=>partido(puntos+Number(i===lado),ronda+1)]),volver:costa,
   pintar(c,t){
    paisajeDe(c,'costa');const [yo]=unidos(),x=[150,320,490][lado],u=quieto()?.6:(t/700)%1
    pie(c,320,290);persona(c,'turista',320,290)
    // Malla de vóley: dos postes de madera, cinta blanca y cuadrícula.
    for(let i=60;i<=580;i+=20)trazo(c,i,262,i,322,'#f4ecd888')
    for(let j=276;j<=318;j+=14)trazo(c,60,j,580,j,'#f4ecd888')
    c.fillStyle='#21192b';c.fillRect(58,258,524,8);c.fillStyle='#fff6e4';c.fillRect(60,260,520,4)
    for(const px of [48,580]){pie(c,px+6,360,18);c.fillStyle='#21192b';c.fillRect(px-2,244,16,116);c.fillStyle='#a8743c';c.fillRect(px,246,12,112);c.fillStyle='#e8b878';c.fillRect(px+2,246,4,112)}
    pie(c,320,410,26);persona(c,yo,320,410,{fila:3})
    pie(c,320+(x-320)*u,392,14)
    doble(c,[256,352,16,16],304+(x-320)*u,214+u*140-Math.sin(u*Math.PI)*90)
   }})
 }
 const diciembre=[
  ['Patinata','Doña Paula cierra la cuadra. Los chamos se amarran los patines bajo los bombillitos.','Despejar la calle','patinata'],
  ['El pesebre','El Niño no aparece en el nacimiento. Maru lo escondió detrás de la montaña de papel arrugado.','Ponerlo en el pesebre','pesebre'],
  ['Nochebuena','Hay hallacas, pan de jamón y ensalada de gallina. La mesa se estira para que quepan los vecinos.','Compartir las hallacas','nochebuena'],
  ['El intercambio','Una nota en el regalo dice «Para quien nos hizo volver a casa». Cada amigo trajo algo.','Abrir regalos','intercambio'],
  ['Faltan cinco','Todos se paran de la mesa con sus doce uvas. Desde la calle se oye el conteo. ¡Feliz año, mi gente!','Dar el abrazo de Año Nuevo','patinata']
 ]
 function fuegos(c,t){
  for(let n=0;n<5;n++){
   const u=quieto()?.6:(t/1500+n*.21)%1,x=70+n*128+(n%2)*20,y=60+(n*47)%70
   c.fillStyle=['#ffe08b','#f25951','#92ebae','#89cbff','#ff8ab8'][n]
   if(u<.3){c.fillRect(par(x),par(y+(.3-u)*500),2,10);continue}
   const g=u>.8?2:4
   for(let i=0;i<20;i++){const a=i*Math.PI/10,r=(u-.3)*(i%2?110:70);c.fillRect(par(x+Math.cos(a)*r),par(y+Math.sin(a)*r+(u-.3)*(u-.3)*60),g,g)}
  }
 }
 function vapor(c,t,x,y){
  c.fillStyle='#fff8ee66'
  for(let i=0;i<3;i++){const u=quieto()?i/3:(t/1400+i/3)%1;c.fillRect(par(x+Math.sin(u*9+i)*5),par(y-u*30),4,6)}
 }
 // Cada paso tiene su lámina y están todos los que ya se unieron.
 function fiesta(c,t,n){
  const lamina=diciembre[Math.min(n,4)][3],todos=unidos()
  c.fillStyle='#241735';c.fillRect(0,0,640,416)
  lam(c,lamina,0,0,640,416,0,0)
  if(!ART['estampa-viaje-'+lamina])luces(c,32,64,t,36)
  if(n===0){
   for(const [i,q] of [...todos,'nino','nina'].entries()){
    const u=quieto()?i*170%1400:(t/(9+i%3*3)+i*170)%1400,x=u<700?u-30:1370-u,y=322+(i%4)*24
    pie(c,x,y+4);persona(c,q,x,y+vaiven(t,i,90),{fila:u<700?2:1,paso:quieto()?0:Math.floor(t/260+i)%2})
    for(const d of [-22,-2])doble(c,[288,384,12,8],x+d,y-8)
   }
   pie(c,320,270);persona(c,'abuela',320,270)
  }else if(n===1){
   const xs=[56,128,512,584,200,440]
   for(const [i,q] of todos.entries()){pie(c,xs[i],412);persona(c,q,xs[i],412+vaiven(t,i,500),{fila:xs[i]<320?2:1})}
   if(!quieto()){c.fillStyle='#fff6c8';for(let i=0;i<8;i++)if((Math.floor(t/300)+i)%5===0){const x=par(300+i*7),y=par(116+i*29%46);c.fillRect(x-2,y,6,2);c.fillRect(x,y-2,2,6)}}
  }else if(n===2){
   const gente=['abuela',...todos],paso=Math.min(100,520/gente.length)
   for(const [i,q] of gente.entries())persona(c,q,Math.round(320-(gente.length-1)*paso/2+i*paso),318+vaiven(t,i,420))
   lam(c,'nochebuena',0,416,600,144,20,280)
   for(const x of [86,138,502,554])vapor(c,t,x,312)
  }else if(n===3){
   const pos=[[150,330],[476,330],[96,392],[540,392],[220,404],[414,404]]
   for(const [i,q] of todos.entries()){
    const [x,y]=pos[i],rx=x<320?x+8:x-40;pie(c,x,y);persona(c,q,x,y+vaiven(t,i,380),{fila:x<320?2:1})
    doble(c,[288+i%3*16,352+Math.floor(i/3)*16,16,16],rx,y-46+vaiven(t,i,380))
   }
  }else{
   fuegos(c,t)
   for(const [i,q] of todos.entries()){pie(c,100+i*88,372,24);persona(c,q,100+i*88,372-(quieto()?0:par(Math.abs(Math.sin(t/240+i))*8)))}
   // Las doce uvas: se van apagando con las campanadas.
   c.fillStyle='#1c1030cc';c.fillRect(194,380,252,30);c.fillStyle='#f7be46';c.fillRect(194,380,252,2);c.fillRect(194,408,252,2)
   for(let i=0;i<12;i++)doble(c,[quieto()||i>Math.floor(t/600)%13-1?330:320,384,10,12],200+i*20,382)
  }
 }
 function navidad(){
  const p=estado(),n=p.navidad
  laminas('patinata','pesebre','nochebuena','intercambio')
  pide(...[...unidos(),'abuela','nino','nina'].map(q=>'anda-'+q))
  if(n>=diciembre.length)return RONDA.mostrar({titulo:'¡Feliz año!',texto:'Quedó la foto familiar. Los regalos están en la mochila. ¡Que les rinda lo que queda de diciembre!',pintar:(c,t)=>fiesta(c,t,4),volver:abrir})
  const [titulo,texto,b]=diciembre[n]
  RONDA.mostrar({titulo,subtitulo:'Fiestas de diciembre · '+(n+1)+'/5',texto,acciones:[[b,()=>{
   if(n===2)COMERCIO.dar(s,'hallaca')
   if(n===3)s.heroes.forEach((m,i)=>{if(m.unido)COMERCIO.dar(s,['papelon','queso-mano','mandocas','pisca','cocada','guayoyo'][i])})
   p.navidad++;save();navidad()
  }]],pintar:(c,t)=>fiesta(c,t,n),volver:abrir})
 }
 function luces(c,x,y,t,n){
  for(let i=0;i<n;i++){
   const alto=Math.round(7*Math.sin(Math.PI*(i%9)/9))
   c.fillStyle='#312334';c.fillRect(x+16*i,y+alto,16,3)
   c.fillStyle=['#ffe08b','#f25951','#92ebae','#89cbff'][(i+(motion.matches?0:Math.floor(t/520)))%4]
   c.fillRect(x+16*i+4,y+alto+3,6,8)
  }
 }
 // ── Lo que se ve en el mapa: caminos cortados, huellas de las decisiones y fauna ──
 const lejos=(x,y)=>Math.hypot(s.x-x,s.y-y)
 // Casilla de tierra firme más cercana a la pedida.
 function firme(l,x,y){
  for(let r=0;r<9;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
   if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue
   const c=celda(x+dx,y+dy,l)
   if(c!=='w'&&SE_PISA.includes(c))return [x+dx,y+dy]
  }
  return [x,y]
 }
 // Una pieza de la lámina del mapa, apoyada en la casilla.
 function pieza(c,[sx,sy,w,h],tx,ty,espejo=false){
  const im=ART['estampa-viaje-mapa'],x=Math.round(tx*T+16-w/2),y=Math.round(ty*T+T-h)
  if(im&&seVe(x,y,96))spr(c,im,sx,sy,w,h,x,y,1,espejo)
 }
 const P={rocas:[0,0,64,48],tronco:[64,0,96,32],laminas:[160,0,64,40],aviso:[224,0,40,48],pupitre:[264,0,40,32],olla:[304,0,48,48],
  pasarela:[0,64,96,24],flecha:[96,64,64,48],farol:[160,64,24,56],club:[184,64,96,40],lema:[280,64,96,40]}
 function corteVisible(c,t,l,[id]){
  // Junto a cada entrada del camino, para que se vea venga uno de donde venga. Es solo dibujo: nunca cierra el paso.
  const dentro=(v,max)=>Math.min(Math.max(v,3),max-4),puntos=[l.entrada,...l.puertas].map(p=>firme(l,dentro(p.x,l.w),dentro(p.y,l.h)))
  // Las entradas vecinas comparten el mismo destrozo.
  for(const [x,y] of puntos.filter(([x,y],i)=>!puntos.slice(0,i).some(([a,b])=>Math.abs(a-x)+Math.abs(b-y)<8))){
   if(id==='ruta-ayacucho'){
    const charcos=[0,1,2,3,4,5,6].map(i=>[(x+[-2,-1,0,1,2,-1,1][i])*T+16,(y+[0,1,0,1,0,-1,-1][i])*T+20])
    for(const [ax,ay] of charcos)if(seVe(ax-36,ay-20,96)&&ART['estampa-viaje-mapa'])spr(c,ART['estampa-viaje-mapa'],128,128,72,40,Math.round(ax-36),Math.round(ay-20),1)
    c.fillStyle='#d4f2ee'
    for(const [i,[ax,ay]] of charcos.entries())c.fillRect(Math.round(ax-14+(quieto()?0:Math.floor(t/90+i*7)%24)),ay-3+i%3*3,9,2)
    pieza(c,P.tronco,x+(quieto()?0:Math.sin(t/1400)*.6),y)
   }else if(id==='ruta-paramo'){
    pieza(c,P.rocas,x-1,y);pieza(c,P.rocas,x+1,y+1,true);pieza(c,P.tronco,x,y-1)
    c.fillStyle='#8a6a5266';for(let i=0;i<5;i++){const u=quieto()?i/5:(t/1800+i/5)%1;c.fillRect((x-2)*T+i*33,y*T+10-Math.round(u*22),5,4)}
   }else{
    pieza(c,P.laminas,x-1,y);pieza(c,P.laminas,x+1,y+1,true);pieza(c,P.tronco,x+1,y-1,true)
   }
   pieza(c,P.aviso,x-3,y)
  }
  if(id!=='ruta-puente')return
  // Aguacero y relámpago sobre lo que se está viendo.
  c.fillStyle='#10163c3a';c.fillRect(cam.x,cam.y,VISTA.w,VISTA.h)
  if(quieto())return
  c.fillStyle='#cfe4ff99'
  for(let i=0;i<70;i++)c.fillRect(cam.x+Math.floor((visualSeed(i)*VISTA.w+t/9)%VISTA.w),cam.y+Math.floor((visualSeed(i+31)*VISTA.h+t/3)%VISTA.h),2,9)
  const rayo=t%4700
  if(rayo<130){
   c.fillStyle='#eef4ff33';c.fillRect(cam.x,cam.y,VISTA.w,VISTA.h)
   let x=cam.x+120+Math.floor(t/4700)*173%400;c.fillStyle='#fff8c8'
   for(let y=0;y<150;y+=14){c.fillRect(x,cam.y+y,4,16);x+=y%28?13:-9}
  }
 }
 // Lo que cambió en el pueblo por lo que se decidió. Devuelve el lugar y el sendero que haya abierto.
 function huella(l=plano()){
  const i=s.pandilla?.decisiones?.[l.id]
  if(i===undefined||!['saman','andes','caracas'].includes(l.id))return null
  const [pz,saludo,sendero]={
   saman:[[P.pupitre,'¡Epa! Ahí van los del pupitre.'],[P.pasarela,'Camarita, la pasarela quedó firme.',['elorza','Cruzar la pasarela a Elorza']]],
   andes:[[P.flecha,'Siga por aquí, que la trocha ya está limpia.',['bocono','Tomar el sendero a Boconó']],[P.farol,'En la posada le guardan cama, a la orden.']],
   caracas:[[P.club,'¡Habla! El sábado hay juego, vente.'],[P.lema,'Pasa, que la olla ya está montada.']]
  }[l.id][i]
  const [x,y]=firme(l,l.entrada.x+5,l.entrada.y+(l.id==='saman'?-1:1))
  return {i,pz,saludo,sendero,x,y}
 }
 let pisado='',saludado=''
 const cruzar=([destino,titulo])=>RONDA.mostrar({titulo,texto:'El camino que abrió aquella decisión. Se va andando y no cuesta nada.',acciones:[['Echar a andar',()=>bajar(destino)]],volver:null})
 function decisionVisible(c,t,l){
  const h=huella(l)
  if(!h)return
  pieza(c,h.pz,h.x,h.y)
  if(h.pz===P.lema)pieza(c,P.olla,h.x+2,h.y)
  // Quien pasa por delante saluda de otra manera, una vez por visita.
  if(lejos(h.x,h.y)>6){if(saludado===l.id)saludado=''}
  else if(saludado!==l.id&&lejos(h.x,h.y)<=3&&mode==='world'){saludado=l.id;avisarLuego(h.saludo)}
  if(!h.sendero)return
  if(s.x!==h.x||s.y!==h.y)pisado=''
  else if(pisado!==l.id&&mode==='world'&&!ocupado()&&!hayDialogo()){pisado=l.id;cruzar(h.sendero)}
 }
 // Fauna con su costumbre: el mono salta de mata en mata, el babo toma sol y se zambulle, la iguana huye.
 const mapas={}
 function casillas(l){
  return mapas[l.id]??=(()=>{
   const arboles=[],orilla=[],piedras=[]
   for(let y=2;y<l.h-2;y++)for(let x=2;x<l.w-2;x++){
    const c=celda(x,y,l)
    if(c==='t'){if(!l.fondo||y>5)arboles.push([x,y])}
    else if(c!=='w'&&SE_PISA.includes(c)){
     if(celda(x+1,y,l)==='w'&&celda(x+2,y,l)==='w')orilla.push([x,y,1])
     else if(celda(x-1,y,l)==='w'&&celda(x-2,y,l)==='w')orilla.push([x,y,-1])
     else if((x*7+y*13)%29===0)piedras.push([x,y])
    }
   }
   const cerca=lista=>lista.sort((a,b)=>Math.hypot(a[0]-l.entrada.x,a[1]-l.entrada.y)-Math.hypot(b[0]-l.entrada.x,b[1]-l.entrada.y))
   return {arboles,orilla:cerca(orilla)[0],piedra:cerca(piedras)[Math.min(2,piedras.length-1)]}
  })()
 }
 let mono=null,susto=null
 function monito(c,t,l){
  const {arboles}=casillas(l)
  if(!arboles.length)return
  const alPaso=p=>lejos(p[0],p[1])
  if(!mono||mono.l!==l.id||alPaso(mono.a)>11){
   const a=arboles.reduce((q,p)=>Math.abs(alPaso(p)-4)<Math.abs(alPaso(q)-4)?p:q)
   mono={l:l.id,de:a,a,t,n:0}
  }
  if(t-mono.t>2600){
   const vecinos=arboles.filter(p=>{const d=Math.hypot(p[0]-mono.a[0],p[1]-mono.a[1]);return d>=2&&d<=4&&alPaso(p)<9})
   mono={l:l.id,de:mono.a,a:vecinos[(++mono.n*7)%vecinos.length]||mono.a,t,n:mono.n}
  }
  const u=quieto()?1:Math.min(1,Math.max(0,(t-mono.t-1700)/900)),salta=u>0&&u<1,[ax,ay]=mono.de,[bx,by]=mono.a
  // Antes de saltar espera en el árbol de salida.
  const v=u,x=(ax+(bx-ax)*v)*T,y=(ay+(by-ay)*v)*T-22-Math.sin(v*Math.PI)*46
  const im=ART['estampa-viaje-mapa'],cuadro=salta?(v<.6?2:3):Math.floor(t/520)%4?0:1
  if(im&&seVe(x,y,96))spr(c,im,cuadro*32,128,32,32,Math.round(x),Math.round(y),1,bx<ax)
 }
 function babo(c,t,l){
  const o=casillas(l).orilla,im=ART['estampa-viaje-mapa']
  if(!o)return
  const [x,y,lado]=o,cerca=lejos(x,y)<=3.2,noche=night()
  if(!cerca&&lejos(x,y)>5)susto=null
  else if(cerca&&susto?.l!==l.id)susto={l:l.id,t}
  const u=noche?1:susto?.l===l.id?(quieto()?1:Math.min(1,(t-susto.t)/900)):0
  const px=(x+lado*u*1.6)*T-24,py=y*T+2
  if(!im||!seVe(px,py,96))return
  if(u<1){
   const boca=!quieto()&&t%5200<900?80:0
   spr(c,im,boca,160,80,32,Math.round(px),Math.round(py),1,lado<0)
  }else spr(c,im,160,160,80,32,Math.round(px),Math.round(py+(quieto()?0:Math.round(Math.sin(t/600)*2))),1,lado<0)
  if(u>0){c.fillStyle='#d8f4ec';for(let i=-1;i<2;i++)c.fillRect(Math.round(px)+34+i*(14+Math.floor(t/200)%8),Math.round(py)+29,10,2)}
 }
 function iguana(c,t,l){
  const p=casillas(l).piedra,im=ART['estampa-viaje-mapa']
  if(!p||night()||!im)return
  const [x,y]=p,d=lejos(x,y),huye=d<=2.5,corre=huye?Math.min(3,(2.5-d)*2+1):0,lado=s.x>x?-1:1
  const px=Math.round((x+lado*corre)*T-16),py=Math.round(y*T+2),cuadro=quieto()?0:Math.floor(t/(huye?110:900))%2
  if(seVe(px,py,96))spr(c,im,cuadro*64,224,64,32,px,py,1,lado<0)
 }
 function paisaje(c,t,l){
  if(mes()===12&&poblado(l))for(const p of l.puertas){
   const x=p.x*T-14,y=p.y*T-42
   if(!p.camino&&seVe(x,y))luces(c,x,y,t,4)
  }
  if(!alAire(l))return
  const ev=corte(),afectado=ev&&(l.id===ev[0]||l.puertas.some(p=>p.a===ev[0])),zona=l.paisaje
  if(afectado||huella(l)||['amazonas','gransabana','llanos','coro','costa','autana','guacharo'].includes(zona))laminas('mapa')
  decisionVisible(c,t,l)
  if(ev&&l.id===ev[0]){
   corteVisible(c,t,l,ev)
   const p=estado()
   if(mode==='world'&&p.avisado!==jornada()){p.avisado=jornada();avisarLuego('La radio avisa: '+ev[1]+'. Abra la guía para ayudar a la brigada.')}
  }else if(afectado)for(const p of l.puertas.filter(p=>p.a===ev[0])){
   const dentro=(v,max)=>Math.min(Math.max(v,2),max-3)
   pieza(c,P.aviso,...firme(l,dentro(p.x,l.w)+1,dentro(p.y,l.h)))
  }
  if(['amazonas','gransabana','autana','guacharo'].includes(zona))monito(c,t,l)
  if(['llanos','amazonas'].includes(zona))babo(c,t,l)
  if(['coro','costa','llanos'].includes(zona))iguana(c,t,l)
 }
 RADIO.alPedirNoticias=noticias
 return {acciones,abrir,noticias,bajar,cocina,terminal,paisaje,brigada,corte,navidad,pescar,costa,sentado,persona,paisajeDe,zonaDe}
})()
