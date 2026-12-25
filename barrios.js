'use strict'
// Interiores y recorridos de barrio. El estado de una casa pertenece a su puerta,
// aunque dos casas usen la misma planta o el jugador llegue desde el cuaderno.
const BARRIOS=(()=>{
 const estado=()=>s.barrios??={}
 const dia=()=>Math.floor(s.clock/18)
 const ciudad=()=>LUGARES[aqui()]
 const portal=()=>s.vuelta&&ciudad()?.puertas.find(p=>p.x===s.vuelta.x&&p.y===s.vuelta.y)
 // Una dulcería o panadería no es casa de familia aunque use la planta de una.
 const local=()=>/^int-/.test(s.lugar)&&/^(Dulcería|Panadería)/.test(portal()?.rotulo||'')
 const vivienda=()=>/^int-(humilde|andina|colonial|apto|costa|janoko|churuata|caney)/.test(s.lugar)&&!local()
 const clave=()=>vivienda()?aqui()+'-'+s.vuelta?.x+'-'+s.vuelta?.y:aqui()
 const semilla=t=>Array.from(t).reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,0)
 const tono=['#dc6943','#f6ba50','#43bdb1','#a2c464','#d96983','#719ddd']
 const tinta='#292339',madera='#733f3d',marfil='#fff0c1',oro='#ffca55'
 const region=()=>({
  maracaibo:'Zulia',cabimas:'Zulia',andes:'Andes',bocono:'Andes',
  porlamar:'Margarita',caripe:'Oriente',costa:'Costa',tucupita:'Delta',
  barquisimeto:'Lara',quibor:'Lara',carora:'Lara',coro:'Falcón',
  barinas:'Llano',saman:'Llano',elorza:'Llano',gransabana:'Bolívar',
  canaima:'Bolívar',amazonas:'Amazonas'
 }[aqui()]||'Centro')
 function premio(id,n){
  const b=estado()
  if(b[id])return ''
  b[id]=true
  COMERCIO.ganar(s,n)
  save()
  return ' Ganó '+n+' cacaos.'
 }
 function comprar(id){
  const q=COMERCIO.comprar(s,id)
  if(!q.ok)return q.msg
  save()
  return 'En la mochila · '+COMERCIO.OBJETOS[id].n
 }
 function opcionesDeVenta(ids,accion){
  return ids.map(id=>{
   const o=COMERCIO.OBJETOS[id]
   return [o.n+' · '+o.precio,()=>accion(id)]
  })
 }
 function aLaMesa(precio,cura){
  if(s.cacao<precio)return 'Le faltan cacaos.'
  const invitados=allies().filter(m=>m.hp>0&&m.hp<m.max)
  if(!invitados.length)return 'El grupo ya está lleno de energía. Guarde sus cacaos.'
  s.cacao-=precio
  for(const m of invitados)m.hp=Math.min(m.max,m.hp+cura)
  save()
  return '¡Buen provecho! Hasta '+cura+' de vida para cada integrante en pie.'
 }
 // ───────── Láminas (arte/estampas-casas.mjs y estampas-mesa.mjs) ─────────
 // Se dibujan a 640 × 416; las personas son los mismos sprites que caminan por el mapa.
 const sprite=(c,k,sx,sy,w,h,x,y,ancho=w,alto=h)=>{
  pide(k)
  if(ART[k])c.drawImage(ART[k],sx,sy,w,h,Math.round(x),Math.round(y),ancho,alto)
 }
 const lamina=(c,nombre,parte=0,tipo='casa')=>{
  const k='estampa-'+tipo+'-'+nombre
  pide(k)
  const im=ART[k]
  if(im){c.drawImage(im,0,416*parte,640,416,0,0,640,416);return}
  c.fillStyle='#e8c49a';c.fillRect(0,0,640,120)
  c.fillStyle='#8a5a4a';c.fillRect(0,110,640,14)
  c.fillStyle='#a8785c';c.fillRect(0,124,640,292)
  rotulo(c,'Abriendo la puerta…',320,230,22)
 }
 // Las piezas sueltas (olla, tobo, dominó y mesón) viven bajo la lámina del patio.
 const pieza=(c,sx,w,x,y)=>{
  const im=ART['estampa-casa-patio']
  pide('estampa-casa-patio')
  if(im)c.drawImage(im,sx,416,w,96,Math.round(x),Math.round(y),w,96)
 }
 const bloque=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
 function rotulo(c,texto,x,y,tam=18,color=marfil,ancho=600){
  c.font='bold '+tam+'px monospace'
  c.textAlign='center'
  c.fillStyle=tinta
  c.fillText(texto,x+2,y+2,ancho)
  c.fillStyle=color
  c.fillText(texto,x,y,ancho)
 }
 const quieto=t=>motion.matches?0:t
 const par=v=>Math.round(v/2)*2
 function alguien(c,id,x,y,t=0,{k=1.5,fila=0,anda=false,mitad=false}={}){
  const hoja='anda-'+id
  pide(hoja)
  x=par(x);y=par(y)
  if(!mitad){
   const a=par(8*k)
   bloque(c,x-a+4,y-4,2*a-8,2,'#24143a55');bloque(c,x-a,y-2,2*a,4,'#24143a55');bloque(c,x-a+4,y+2,2*a-8,2,'#24143a55')
  }
  const im=ART[hoja]
  if(!im)return
  const f=anda?Math.floor(quieto(t)/180)%4:0
  const sube=anda?0:Math.floor((quieto(t)+x*7)/520)%2*2
  const alto=mitad?24:40
  c.drawImage(im,32*f,40*fila,32,alto,Math.round(x-16*k),Math.round(y-40*k)-sube,32*k,alto*k)
 }
 // Las figuras de casas y salas van todas a 2x: el mismo píxel que las láminas.
 const vecino=(c,id,x,y,t,o)=>alguien(c,id,x,y,t,{k:2,...o})
 // Busto de «cara-» al doble: el mismo píxel de 2 × 2 que la lámina.
 const busto=(c,id,x,y,t,gesto=0)=>sprite(c,'cara-'+id,96*gesto,0,96,96,x,y+Math.floor(quieto(t)/700)%2*2,192,192)
 // Recorte de estampa-local-piezas (medidas de la hoja en píxeles de lámina, de 2 × 2).
 const suelta=(c,sx,sy,w,h,x,y)=>sprite(c,'estampa-local-piezas',sx*2,sy*2,w*2,h*2,x,y)
 function vapor(c,x,y,t){
  for(let i=0;i<5;i++){
   const v=(quieto(t)/1400+i/5)%1,g=v>.5?6:4
   bloque(c,par(x+Math.sin(v*7+i)*5),par(y-v*34),g,4,'rgba(255,248,240,'+(.6*(1-v)).toFixed(2)+')')
  }
 }
 const llama=(c,x,y,t)=>{
  const a=Math.floor(quieto(t)/120+x)%3*2
  x=par(x);y=par(y)
  bloque(c,x-2,y-4-a,6,6+a,'#ff9a30');bloque(c,x,y-6-a,2,6+a,'#ffd23e');bloque(c,x,y-2,2,4,'#fff8d0')
 }
 function aspas(c,x,y,r,t){
  for(let i=0;i<3;i++){
   const a=quieto(t)/90+i*2.094
   for(let d=4;d<=r;d+=2)bloque(c,par(x+Math.cos(a)*d),par(y+Math.sin(a)*d),4,4,d>r-6?'#a8bcd8':'#eef8ff')
  }
  bloque(c,x-2,y-2,6,6,tinta)
 }
 // El televisor: el juego de pelota, con su pasto, su tierra y la bola en el aire.
 function pantalla(c,x,y,w,h,t){
  bloque(c,x,y,w,h,'#3d825a')
  for(let a=0;a<w;a+=12)bloque(c,x+a,y,Math.min(6,w-a),h-8,'#4a9466')
  bloque(c,x,y+h-8,w,8,'#c08050');bloque(c,x,y+h-8,w,2,'#e0a870')
  const m=par(x+w/2)
  bloque(c,m-2,y+h-14,4,8,marfil);bloque(c,m-2,y+h-18,4,4,'#c88a62')
  const u=(quieto(t)/900)%1
  bloque(c,par(x+2+u*(w-8)),par(y+h-10-Math.sin(u*Math.PI)*(h-14)),4,4,'#ffffff')
  bloque(c,x,y,w,2,'#ffffff44')
 }
 // Gallina en píxeles de 2x2; mira=1 a la derecha.
 const GALLINA=[['..........rr....','.........rrrk...','.........kkkk...','.kk.....knnknk..','knnk....knnnnyy.','knnnk..knnnnnky.','knnnnkknnnnnrk..','.knnnnnnnnnnk...','.knnoooonnnnk...','..knnoooonnk....','...kknnnnkk.....','.....ykkyk......','.....y...y......','....yyy.yyy.....'],
  ['................','................','................','.kk.............','knnk............','knnnk..kkkk.....','knnnnkknnnnkkk..','.knnnnnnnnnnnrr.','.knnoooonnnnnnk.','..knnoooonnknknk','...kknnnnkk..kyy','.....ykkyk....y.','.....y...y......','....yyy.yyy.....']]
 function gallina(c,px,py,mira,pica){
  const color={k:tinta,r:'#d8363a',n:'#e9924a',o:'#b8603c',y:'#ffd23e'},x=par(px),y=par(py)
  bloque(c,x-14,y-2,28,4,'#24143a55')
  GALLINA[pica?1:0].forEach((f,j)=>{for(let i=0;i<16;i++)if(color[f[i]])bloque(c,x+mira*(i*2-14)-(mira<0?2:0),y-28+j*2,2,2,color[f[i]])})
 }
 // Flecha dorada con contorno que señala lo que toca.
 function flecha(c,x,y){
  x=par(x);y=par(y)
  bloque(c,x-6,y-2,12,10,tinta);bloque(c,x-10,y+6,20,4,tinta);bloque(c,x-6,y+10,12,4,tinta);bloque(c,x-2,y+14,4,4,tinta)
  bloque(c,x-4,y,8,8,oro);bloque(c,x-8,y+8,16,2,oro);bloque(c,x-4,y+10,8,2,oro);bloque(c,x-2,y+12,4,2,oro);bloque(c,x-4,y,2,8,marfil)
 }
 const oscurece=c=>{if(night())bloque(c,0,0,640,416,'rgba(28,20,78,.38)')}
 // Las zonas [x,y,ancho,alto,acción] se tocan en la lámina; el número también vale en el teclado.
 function estampa(titulo,texto,dibujo,acciones,{volver=abrir,zonas=[]}={}){
  const usar=z=>{if(z&&acciones[z[4]]&&!acciones[z[4]][2])acciones[z[4]][1]()}
  RONDA.mostrar({
   titulo,subtitulo:ciudad().nombre+' · '+s.cacao+' cacaos',texto,acciones,volver,
   pintar(c,t){
    c.save()
    dibujo(c,t)
    zonas.forEach(([x,y,w],i)=>{
     bloque(c,x+w-9,y-7,17,17,tinta)
     bloque(c,x+w-7,y-5,13,13,oro)
     c.font='bold 12px monospace';c.textAlign='center';c.fillStyle=tinta
     c.fillText(String(i+1),x+w-1,y+6)
    })
    c.restore()
   },
   tocar(x,y){usar(zonas.find(([a,b,w,h])=>x>=a-6&&x<=a+w+6&&y>=b-6&&y<=b+h+6))},
   tecla(k){if(!/^[1-9]$/.test(k)||!zonas[k-1])return false;usar(zonas[k-1]);return true}
  })
 }

 // ───────── Las familias ─────────
 const saludos={
  Zulia:'¡Mirá quién llegó! Sentate, que vos venís {derretido|derretida}.',
  Andes:'Pase adelante, con confianza. ¿Le provoca un cafecito?',
  Margarita:'{Mijo|Mija}, sacúdete la arena y entra, que acabo de coletear.',
  Oriente:'¡{Compái|Comái}, qué gusto! Arrímate acá, {mijo|mija}.',
  Lara:'¡Na’guará, tanto tiempo! Pasen, pues.',
  Falcón:'Pasen. Aquí entra brisa por los dos patios.',
  Llano:'¡Epa, pariente! Guinde el sombrero y arrímese.',
  Bolívar:'Pasen, que ya enfrío la jarra de merey.',
  Amazonas:'Arrímense. A quien toca a la puerta se le ofrece casabe.',
  Delta:'¡Qué bueno que llegaron! Dejen las chancletas al sol.',
  Costa:'¿Cómo está la cosa? Pasen con confianza.',
  Centro:'¡Epa, {chamo|chama}! Entra y deja el morral ahí al ladito.'
 }
 const apellidos=['Paredes','Díaz','Salas','Rivas','Guerra','Linares','Perdomo','Acosta','Suárez','León','Molina','Fuenmayor','Urdaneta','Quintero','Marcano','Brito','Aponte','Cordero','Yépez','Zerpa','Tovar','Bello','Narváez','Colmenares']
 // Quién vive en cada casa: cómo se presenta, con quién se habla y quiénes salen en la sala.
 const hogares=[
  ['La abuela Carmen y sus dos nietos','Carmen',['abuela','nino','nina']],
  ['Don Eusebio, su hija y un loro que opina','don Eusebio',['abuelo','tejedora']],
  ['Yelitza y sus mellizos','Yelitza',['artesana','nino','nino']],
  ['Ramón y Coromoto, casados desde siempre','Coromoto',['cocinera','tendero']],
  ['La maestra Nilda y un sobrino que estudia de noche','Nilda',['ejecutiva','estudiante']],
  ['Tres hermanos músicos y la mamá, que manda','doña Ana',['cocinera','musico','gaitero']],
  ['Wilfredo el chofer, su esposa y la suegra','Wilfredo',['chofer','artesana','abuela']],
  ['La enfermera Dayana y su papá jubilado','Dayana',['enfermera','abuelo']],
  ['Los primos que iban a quedarse una semana, hace dos años','Yorman',['patineta','estudiante','nina']],
  ['Doña Pura, sola de lunes a viernes y con la casa llena el domingo','doña Pura',['abuela']],
  ['El beisbolista retirado y sus tres hijas','Argenis',['beisbolista','nina','nina']],
  ['Zoraida, costurera, y el niño que no suelta el trompo','Zoraida',['tejedora','nino']]
 ]
 // Cada historia: lo que cuenta la foto, lo que hay escondido y el secreto.
 const historias=[
  ['Los novios posan bajo un arco de flores de papel. En una esquina del marco está escrito el número 32.','una postal que dice «Bus 32, vuelta de las seis»','Se conocieron en esa cola. En vez de limusina, el chofer les adornó la camionetica de flores.','fiesta'],
  ['El bisabuelo sonríe con su diploma de sexto grado. Ya tenía cuatro hijos.','una cartilla manchada de café','Aprendió a leer de noche, en esta misma sala. Después enseñó a media cuadra sin cobrarle a nadie.','casa'],
  ['Seis muchachas con uniforme de softbol y un solo guante entre todas.','una pelota hecha de retazos','La tía fundó el equipo. Como no había pelotas, las cosía con las camisas viejas de los novios.','campo'],
  ['Una niña abraza un cuatro más grande que ella.','una cuerda vieja enrollada con un papelito','Ese cuatro se cambió una vez por dos sacos de maíz. La abuela tardó un año en recuperarlo.','casa'],
  ['Toda la familia empapada y muerta de risa frente a la puerta.','un tapón de tobo pintado de rojo','Fue el día que por fin llegó el agua después de un mes. Se celebra todavía, con o sin agua.','fiesta'],
  ['Un señor muy serio carga una torta de tres pisos torcida.','una receta con las medidas tachadas','La torta se cayó dos veces. La foto se tomó del lado bueno y nadie lo confesó en treinta años.','fiesta'],
  ['Una mujer joven al lado de una maleta, en la puerta de un barco.','un boleto de ferry doblado en cuatro','Se iba por un año y se devolvió desde el muelle. Dice que se le olvidó la plancha. Todos saben que fue por el vecino.','mar'],
  ['Un perro sentado en el puesto de honor, con corbata.','una medallita con el nombre «Capitán»','Capitán avisó de noche que se quemaba el fogón del vecino. Por eso come primero los domingos.','casa'],
  ['Tres generaciones delante de una mata de mango recién sembrada.','una pepa de mango seca dentro de un frasco','La mata se sembró el día que nació la mayor. Nadie puede podarla sin pedirle permiso.','campo'],
  ['Una fila de muchachos disfrazados de diablos, con las máscaras en la mano.','un cascabel envuelto en un pañuelo','El abuelo prometió bailar si su hija se curaba. Cumplió la promesa veinte años seguidos.','fiesta'],
  ['Dos hermanos dentro de una curiara, con un pescado enorme.','una escama guardada en un sobre','El pescado lo sacó la hermana. El hermano sostuvo la caña para la foto.','mar'],
  ['Una señora con casco de obrera frente a una pared a medio frisar.','una cuchara de albañil oxidada','Ella levantó esta sala los fines de semana, bloque a bloque. El último lo puso con la barriga de ocho meses.','casa'],
  ['Un conjunto de gaitas en un camión, saludando.','una baqueta partida con cinco firmas','Los cinco juraron volver a tocar juntos. Todos los diciembres falta uno, y le guardan la silla.','fiesta'],
  ['Un niño con uniforme escolar planchado, al pie de un cerro.','una lonchera de lata con un botón adentro','Su mamá lavaba ajeno para el uniforme. Hoy ese niño es el médico que viene gratis los sábados.','campo'],
  ['La pareja frente a una nevera nueva, como si fuera un santo.','el primer recibo de la cuota, con veinticuatro cruces','Pagaron la nevera vendiendo helados hechos en esa misma nevera.','casa'],
  ['Una abuela en bicicleta, sin manos en el manubrio.','un timbre de bicicleta que todavía suena','A los sesenta aprendió a montar, para no pedirle la cola a nadie. Todavía apuesta carreras.','campo']
 ]
 const detalles=['La mecedora de la bisabuela tiene una tabla de una caja de fruta.','La taza más bonita está reservada para la maestra de los martes.','La primera llave de esta casa sigue debajo del florero.','El ventilador gira cuando le da la gana. El tío jura que mañana lo arregla.']
 const casasDe=l=>l.puertas.filter(p=>/^int-(humilde|andina|colonial|apto|costa|janoko|churuata|caney)/.test(p.a||''))
 // El orden de las puertas decide la familia: así dos casas del mismo poblado no se repiten.
 function familia(){
  const puertas=casasDe(ciudad())
  let i=vivienda()?puertas.findIndex(p=>p.x===s.vuelta?.x&&p.y===s.vuelta?.y):-1
  if(i<0)i=puertas.length
  const n=semilla(aqui())+i
  const [quienes,nombre,figuras]=hogares[n%hogares.length]
  const [foto,cosa,secreto,fondo]=historias[n%historias.length]
  return {apellido:apellidos[n%apellidos.length],quienes,nombre,figuras,foto,cosa,secreto,fondo,n}
 }
 // Cada sala: lámina, recorte, tres sitios donde mirar (nombre, zona y «dónde»), el retrato y la puerta del patio.
 const repisa=zona=>['La repisa',zona,'Detrás de la estampa de la repisa']
 const salas={
  ciudad:['salas-1',0,[repisa([360,76,60,56]),['La nevera',[494,124,52,112],'Debajo de un imán de la nevera'],['La mecedora',[432,228,56,76],'Bajo el cojín de la mecedora']],[92,60,64,52],[168,84,44,132]],
  zulia:['salas-1',1,[repisa([468,56,60,56]),['La nevera',[496,124,52,112],'Debajo de un imán de la nevera'],['La mecedora',[144,252,56,76],'Entre las patas de la mecedora']],[88,56,60,52],[284,80,60,136]],
  andes:['salas-2',0,[repisa([390,76,60,56]),['El cofre',[32,232,68,48],'En el fondo del cofre'],['La mecedora',[124,232,56,76],'Bajo la ruana de la mecedora']],[96,64,64,52],[328,84,48,132]],
  llano:['salas-2',1,[repisa([372,76,60,56]),['El tinajero',[512,160,62,120],'Detrás del tinajero'],['El chinchorro',[20,236,192,68],'Amarrado en una punta del chinchorro']],[92,64,64,52],[452,80,56,136]],
  colonial:['salas-3',0,[repisa([380,80,60,56]),['El baúl',[80,198,76,46],'Dentro del baúl'],['El piano',[8,236,108,104],'Debajo de la tapa del piano']],[92,68,60,56],[236,64,80,152]],
  agua:['salas-3',1,[repisa([436,92,60,56]),['La red',[352,40,112,56],'Enredado en la red de la pared'],['El radio',[228,176,56,40],'Junto a las pilas del radio']],[84,56,52,48],[508,76,52,140]],
  caney:['salas-4',0,[repisa([228,80,60,56]),['La cesta',[96,208,48,36],'En el fondo de la cesta'],['El chinchorro',[16,252,188,72],'Tejido entre los hilos del chinchorro']],[92,68,60,52],[288,72,92,144]]
 }
 function salaDe(){
  const l=vivienda()?s.lugar:''
  if(l.startsWith('int-apto'))return 'ciudad'
  if(l.startsWith('int-colonial'))return 'colonial'
  if(l.startsWith('int-andina'))return 'andes'
  if(l.startsWith('int-costa'))return 'agua'
  if(/^int-(janoko|churuata|caney)/.test(l))return 'caney'
  return {Zulia:'zulia',Andes:'andes',Oriente:'andes',Llano:'llano',Falcón:'colonial',Lara:'colonial',Margarita:'agua',Costa:'agua',Delta:'agua',Amazonas:'agua',Bolívar:'caney'}[region()]||'ciudad'
 }
 function vidaDeSala(c,tipo,t){
  if(tipo==='ciudad'){pantalla(c,536,272,40,28,t);aspas(c,500,176,20,t);vapor(c,472,140,t);llama(c,368,106,t);llama(c,410,106,t)}
  if(tipo==='zulia'){pantalla(c,56,172,40,28,t);aspas(c,176,176,20,t);llama(c,476,86,t);llama(c,518,86,t)}
  if(tipo==='andes'){vapor(c,532,160,t);llama(c,492,234,t);llama(c,506,230,t);llama(c,398,106,t);llama(c,440,106,t)}
  if(tipo==='llano'){vapor(c,592,300,t);llama(c,558,372,t);llama(c,380,106,t);llama(c,422,106,t)}
  if(tipo==='caney'){vapor(c,532,286,t);llama(c,522,340,t);llama(c,542,342,t);llama(c,108,342,t);llama(c,236,110,t);llama(c,278,110,t)}
  if(tipo==='agua'){
   vapor(c,472,280,t);llama(c,444,122,t);llama(c,486,122,t)
   for(let i=0;i<5;i++)bloque(c,par(164+(i*29+quieto(t)/90)%118),120+i*8,8,2,'#e8ffff')
  }
  if(tipo==='colonial'){vapor(c,530,284,t);llama(c,388,110,t);llama(c,430,110,t)}
 }
 // La foto se mira de cerca: las caras de la casa sobre el fondo de aquel día.
 function retrato(f,t,c){
  lamina(c,'retrato',['fiesta','casa','campo','mar'].indexOf(f.fondo))
  const n=f.figuras.length,paso=n>2?136:160
  c.save()
  c.beginPath();c.rect(96,56,448,250);c.clip()
  f.figuras.forEach((id,i)=>{
   const k='cara-'+id
   pide(k)
   if(ART[k])c.drawImage(ART[k],0,0,96,96,par(320+(i-(n-1)/2)*paso-96),114+(n>2&&i===1?0:6),192,192)
  })
  bloque(c,96,56,448,250,'rgba(150,100,40,.16)')
  c.restore()
  rotulo(c,'Los '+f.apellido,320,352,24,'#7a4a34',300)
 }
 function casa(){
  const b=estado(),relatos=b.retratos??={},visitas=b.visitas??={}
  const id=clave(),f=familia(),tipo=salaDe(),[hojaSala,parte,sitios,zonaFoto,zonaPatio]=salas[tipo]
  const v=visitas[id]??={n:0,d:-1}
  if(v.d!==dia()){v.n++;v.d=dia();save()}
  const deCasa=v.n>=3||b.segunda===id
  const quien=portal()?.gente?.[0]?.nombre||f.nombre
  // La historia vive siempre en el mismo mueble de esta casa.
  const [adorno,zona,donde]=sitios[f.n%3]
  const nombre=deCasa?'Su otra casa · los '+f.apellido:vivienda()&&portal()?.rotulo?portal().rotulo+' · los '+f.apellido:'Casa de los '+f.apellido
  function mirarFoto(){
   relatos[id]=(relatos[id]||0)|1
   save()
   estampa('El retrato de los '+f.apellido,f.foto,(c,t)=>retrato(f,t,c),[['Volver a la sala',()=>sala(f.foto)]],{volver:()=>sala()})
  }
  function mirar(i){
   const [n,,d]=sitios[i]
   if(i===f.n%3){
    relatos[id]=(relatos[id]||0)|2
    save()
    sala(d+' aparece '+f.cosa+'.')
   }else sala(n+': '+detalles[(f.n+i)%4])
  }
  function conversar(){
   const parte=relatos[id]||0
   if(parte<3){sala(parte===0?quien+' · «Mire la foto y curiosee por la sala, con confianza».':parte===1?quien+' · «Algo falta. Fíjese en '+adorno.toLowerCase()+'».':quien+' · «Antes de contarle, mire con calma el retrato».');return}
   sala(quien+' · «'+f.secreto+'»'+premio('relato-'+id,12))
  }
  function comer(){
   if(v.comio===dia()){sala('«¡{Mijo|Mija}, si ya repitió! Vuelva mañana y le guardo la presa».');return}
   v.comio=dia()
   for(const m of allies())if(m.hp>0)m.hp=Math.min(m.max,m.hp+25)
   save()
   sala('Le sirven en su puesto de siempre, sin preguntar. El grupo recupera hasta 25 de vida.')
  }
  function dormir(){
   RELOJ.amanecer();restore();save()
   sala('Amanece con olor a café. Dejaron las cobijas dobladas y una arepa envuelta para el camino. El grupo recuperó la vida.')
  }
  function sala(texto){
   const parte2=relatos[id]||0
   const botones=[
    [(parte2&1?'✓ ':'')+'El retrato',mirarFoto],
    ...sitios.map(([n],i)=>[(i===f.n%3&&parte2&2?'✓ ':'')+n,()=>mirar(i)]),
    ['Hablar con '+quien,conversar],
    ['Patio y matas',()=>patio(f.n,()=>sala())]
   ]
   if(deCasa)botones.push(['Sentarse en su puesto',comer],['Quedarse a descansar',dormir])
   if(RONDA.domingo())botones.push(['Almuerzo del domingo',()=>domingo(id)])
   const bienvenida=deCasa?'«¡Llegaron los muchachos! El puesto de ustedes está guardado».':'«'+saludos[region()]+'»'
   estampa(nombre,texto||f.quienes+'. '+quien+' · '+bienvenida,
    (c,t)=>{
     lamina(c,hojaSala,parte)
     vidaDeSala(c,tipo,t)
     f.figuras.forEach((g,i)=>vecino(c,g,[292,366,234][i],[268,292,334][i],t))
    },botones,{zonas:[[...zonaFoto,0],...sitios.map(([,z],i)=>[...z,i+1]),[...zonaPatio,4]]})
  }
  sala()
 }
 function patio(n,volver){
  const plantas=[['Sábila','Las pencas son de la mata que trajo la abuela el día de la mudanza.'],['Mango','Donde cae un mango se arma un partido. Se juega con hueso y todo.'],['Lechosa','La de las hojas grandes. La tía guarda dos verdes para el dulce de diciembre.']]
  const b=estado(),hecho='riego-'+clave()
  function visitar(texto){
   const botones=plantas.map(([nombre,dato],i)=>[
    nombre+' · Regar',()=>{
     const riegos=b.riegos??={}
     riegos[clave()]=(riegos[clave()]||0)|(1<<i)
     const recogio=riegos[clave()]===7&&premio(hecho,6)
     save()
     visitar(dato+(recogio?' Gracias por regarlas todas.'+recogio:''))
    }])
   estampa('El patio',texto||'Sábila, mango, lechosa, la ropa tendida y las gallinas. ¿Nos da una mano con la regadera?',(c,t)=>{
    lamina(c,'patio')
    ;[[488,344],[80,202],[542,198]].forEach(([x,y],i)=>{
     if(!(b.riegos?.[clave()]&(1<<i)))return
     bloque(c,x-24,y-4,48,2,'#34768f99');bloque(c,x-34,y-2,68,6,'#34768f99');bloque(c,x-24,y+4,48,2,'#34768f99')
     for(let j=0;j<5;j++)bloque(c,x-24+j*12,y-10-(j+Math.floor(quieto(t)/200))%4*4,4,4,'#a8e4f4')
    })
    for(let i=0;i<3;i++){
     const u=quieto(t)/2600+i*2.1+n
     gallina(c,220+i*90+Math.sin(u)*42,338+i%2*34,Math.cos(u)>0?1:-1,Math.floor(quieto(t)/400+i)%3===0)
    }
    oscurece(c)
   },botones,{volver,zonas:[[428,296,120,48,0],[16,40,128,150,1],[500,40,90,150,2]]})
  }
  visitar()
 }

 // ───────── Domingo en familia ─────────
 function domino(alTerminar){
  const todas=[]
  for(let a=0;a<=6;a++)for(let d=a;d<=6;d++)todas.push([a,d])
  let r=semilla(aqui()+dia())+1
  for(let i=todas.length-1;i>0;i--){
   r=(Math.imul(r,1664525)+1013904223)>>>0
   const j=(r>>>16)%(i+1)
   ;[todas[i],todas[j]]=[todas[j],todas[i]]
  }
  const mano=todas.slice(0,5),abuelo=todas.slice(5,10),fila=[todas[10]]
  let pases=0
  const puntas=()=>[fila[0][0],fila[fila.length-1][1]]
  const cabe=p=>puntas().some(n=>p.includes(n))
  function poner(p){
   const [izq,der]=puntas()
   if(p.includes(der))fila.push(p[0]===der?p:[p[1],p[0]])
   else fila.unshift(p[1]===izq?p:[p[1],p[0]])
   pases=0
  }
  const suma=m=>m.reduce((a,p)=>a+p[0]+p[1],0)
  function ficha(c,[a,d],x,y,w=40){
   const h=w/2
   x=par(x);y=par(y)
   bloque(c,x-2,y-2,w+4,h+4,tinta);bloque(c,x,y,w,h,'#fff8e8');bloque(c,x,y,w,2,'#ffffff');bloque(c,x,y+h-4,w,4,'#c8b49c');bloque(c,x+par(h)-2,y+4,2,h-8,'#8a7a80')
   ;[a,d].forEach((n,k)=>{
    const puntos=[[],[[1,1]],[[0,0],[2,2]],[[0,0],[1,1],[2,2]],[[0,0],[2,0],[0,2],[2,2]],[[0,0],[2,0],[1,1],[0,2],[2,2]],[[0,0],[1,0],[2,0],[0,2],[1,2],[2,2]]][n]
    for(const [u,v] of puntos)bloque(c,x+k*h+par(h*(.15+u*.27)),y+par(h*(.12+v*.27)),4,4,tinta)
   })
  }
  function turno(aviso){
   const fin=!mano.length||!abuelo.length||pases>=2
   const gano=fin&&(!mano.length||abuelo.length&&suma(mano)<=suma(abuelo))
   function responde(dije){
    const p=abuelo.filter(cabe).sort((a,d)=>d[0]+d[1]-a[0]-a[1])[0]
    if(!mano.length){turno(dije);return}
    if(!p){pases++;turno(dije+' El abuelo golpea la mesa: «¡Paso!»');return}
    abuelo.splice(abuelo.indexOf(p),1);poner(p)
    turno(dije+' El abuelo pone el '+p[0]+'·'+p[1]+'.')
   }
   const jugables=mano.filter(cabe)
   const botones=fin?[['Servir el sancocho',alTerminar]]:jugables.length?jugables.map(p=>['Poner '+p[0]+'·'+p[1],()=>{
    mano.splice(mano.indexOf(p),1);poner(p);responde('Puso el '+p[0]+'·'+p[1]+'.')
   }]):[['Pasar',()=>{pases++;responde('Usted pasa.')}]]
   const texto=fin?(gano?'«¡Me ganaron en mi propia mesa! Esta se anota en la nevera».':'«¡Capicúa de viejo zorro! La revancha, el domingo que viene».')+(gano?premio('domino-'+aqui()+'-'+Math.floor(dia()/7),10):''):(aviso||'«Las puntas están en '+puntas()[0]+' y '+puntas()[1]+'. Juegue, que la olla no espera».')
   estampa('La mesa de dominó',texto,(c,t)=>{
    lamina(c,'domino')
    oscurece(c)
    vecino(c,'abuelo',320,108,t)
    for(let i=0;i<abuelo.length;i++){const x=372+i*24;bloque(c,x-2,60,24,40,tinta);bloque(c,x,62,20,36,'#e8dcc4');bloque(c,x,62,20,4,'#fff8e8');bloque(c,x+8,78,4,4,'#a8987c')}
    fila.forEach((p,i)=>ficha(c,p,50+(i%11)*50,150+Math.floor(i/11)*34,44))
    mano.forEach((p,i)=>ficha(c,p,142+i*74,334,64))
    rotulo(c,'Sus fichas · el abuelo tiene '+abuelo.length,320,404,16)
   },botones,{zonas:fin?[]:jugables.map((p,i)=>[142+mano.indexOf(p)*74,334,64,32,i])})
  }
  turno()
 }
 function domingo(anfitriona){
  const b=estado()
  if(!RONDA.domingo()){abrir();return}
  const ronda=Math.floor(dia()/7)
  const pasos=b.semana===ronda?b.almuerzo:0
  const historias=[
   '{Mijo|Mija}, ese sancocho primero pide candela. Acérqueme algo del patio para el fogón.',
   '¡Los muchachos vienen empapados! Dejaron el tobo lleno de agua en medio del paso.',
   'Mientras hierve la olla, el abuelo baraja las piedras. «¿Quién se atreve conmigo?»',
   '¡Sirvan en los platos hondos! A usted le toca la presa grande. Desde hoy tiene silla en la mesa.'
  ]
  function avanzar(){
   b.semana=ronda;b.almuerzo=pasos+1
   if(b.almuerzo===3){
    b.domingoEnCasa=true
    if(typeof anfitriona==='string')b.segunda=anfitriona
    restore()
    COMERCIO.dar(s,'sancocho')
   }
   save()
   domingo(anfitriona)
  }
  function servir(aviso){
   const tareas=[['La manguera','Un haz de leña','El mantel'],['Recoger el tobo','Esconder la olla','Correr con el cuchillo']]
   const botones=(tareas[pasos]||[]).map((accion,i)=>[accion,()=>{
    if(i!==[1,0][pasos]){servir('«¡Mire que usted es ocurrente!» '+historias[pasos]);return}
    avanzar()
   }])
   if(pasos===2)botones.push(['Sentarse a la mesa de dominó',()=>domino(avanzar)])
   if(!botones.length)botones.push(['Ver las fotos de familia',casa])
   estampa(b.domingoEnCasa?'En casa, como todos los domingos':'Un domingo en familia',
    aviso||historias[pasos]+(pasos===3?' El grupo recuperó toda la vida.':''),
    (c,t)=>{
     lamina(c,'patio')
     vecino(c,'abuela',486,390,t)
     pieza(c,0,96,356,300)
     if(pasos>0){vapor(c,390,328,t);vapor(c,408,330,t+500);llama(c,384,382,t);llama(c,402,384,t)}
     if(pasos===3){
      ;['abuelo','maru','chelo','artesana'].forEach((g,i)=>vecino(c,g,148+i*56,296,t))
      pieza(c,320,220,128,266)
      vecino(c,s.lider,240,398,t,{fila:0})
      vapor(c,190,300,t);vapor(c,270,300,t+300);vapor(c,330,300,t+700)
      return
     }
     vecino(c,'abuelo',260,278,t)
     pieza(c,192,128,196,248)
     // Los muchachos se corretean con el agua.
     ;['nino','nina'].forEach((g,i)=>{
      const u=quieto(t)/1100+i*3.1
      const x=190+Math.sin(u)*130,y=378+i*26
      vecino(c,g,x,y,t,{anda:true,fila:Math.cos(u)>0?2:1})
      for(let j=0;j<7;j++)bloque(c,par(x+(Math.cos(u)>0?-1:1)*(24+j*6)),par(y-42+((j*5+Math.floor(quieto(t)/90))%14)),4,4,'#a8e4f4')
     })
     pieza(c,96,64,pasos===1?258:40,pasos===1?316:300)
    },botones)
  }
  servir()
 }

 // ───────── El barrio en el cerro ─────────
 // Los dos extremos del atajo vuelven a la acera real de Caracas.
 function salirPor(id){
  const lugar=ciudad(),p=lugar.puertas.find(q=>q.a===id)
  if(!p)return
  s.vuelta=null
  colocar(lugar.id,fuera({lugar:lugar.id,x:p.x,y:p.y}))
  soltar();sync('world');RONDA.cerrar()
  presentar(p.rotulo,'Por los techos del barrio')
 }
 function cerro(i=0,aviso=''){
  const titulos=['Cancha de La Escalera','El descansito']
  const parlamentos=[
   '«¡{Chamo|Chama}! Si vas a subir, coge aire: son doscientos doce escalones y el último es trampa».',
   '«Desde aquí se sigue por las platabandas. Saluda antes de pisar, que cada techo tiene su dueño».'
  ]
  const rutas=[
   [['Subir las escaleras',()=>cerro(1)],['Preguntar al señor del jeep',()=>cerro(0,'«Sube y cruza por los techos. Al que ayudes te abre paso, así funciona esto».')]],
   [['Salir a las azoteas',()=>azoteas()],['Bajar a la cancha',()=>cerro(0)]]
  ]
  estampa(titulos[i],aviso||parlamentos[i],(c,t)=>{
   lamina(c,'cerro')
   oscurece(c)
   if(i===0){
    ;['nino','patineta'].forEach((g,j)=>vecino(c,g,120+Math.sin(quieto(t)/900+j*3)*70,366+j*30,t,{anda:true,fila:Math.cos(quieto(t)/900+j*3)>0?2:1}))
    const bx=par(108+Math.sin(quieto(t)/300)*30),by=par(370-Math.abs(Math.sin(quieto(t)/210))*30)
    ;[[6,2],[10,4],[12,6],[14,8],[14,10],[12,12],[10,14],[6,16]].forEach(([a,v])=>bloque(c,bx+2-a/2*1-(a%4?1:0),by-10+v,a+(a%4?2:0),2,tinta))
    ;[[4,4],[8,6],[12,8],[12,10],[8,12],[4,14]].forEach(([a,v])=>bloque(c,bx+2-a/2,by-10+v,a,2,'#ff7a24'))
    bloque(c,bx-2,by-4,4,2,'#ffc060');bloque(c,bx+2,by-6,2,8,'#a83c18')
    vecino(c,'chofer',420,404,t)
    vecino(c,s.lider,322,404,t,{fila:3})
   }else{
    vecino(c,'artesana',392,306,t)
    vecino(c,s.lider,320,262,t,{fila:3})
   }
  },rutas[i],{volver:i?()=>cerro(0):abrir,zonas:i?[[304,150,36,90,0]]:[[298,250,48,110,0],[396,344,48,60,1]]})
 }
 const techos=[[92,340],[110,214],[104,90],[296,122],[300,286],[498,326],[506,194],[496,72]]
 const azotea=[
  ['La escalera','Doña Petra','abuela','«Sin pena, pasa. Nada más no me pises el ají que tengo secando».'],
  ['El tendedero','Yajaira','artesana','«Mira ese nublado. Si me ayudas con la ropa, te pongo el tablón para pasar donde Wilmer».'],
  ['Los tanques','la señora Olga','tejedora','«Llena el tobo aquí, que hoy sí llegó agua. Y detrás del tanque azul cae de todo».'],
  ['El jardín','don Chuo','abuelo','«Mis matas se me secan y yo no puedo cargar. Tráeme un tobo y te bajo la escalerita».'],
  ['La antena','Wilmer','nino','«¿No has visto mi balón? Sin balón no hay juego y sin juego no abro la reja».'],
  ['Los papagayos','Yeferson','patineta','«El secreto del papagayo es la cola. Aquí abajo está la bajada a Quinta Crespo».'],
  ['La ropa limpia','Maigualida','cocinera','«Siéntate un ratico. Desde aquí se huele quién está friendo tajadas».'],
  ['El mirador','el señor Rubén','chofer','«Toda Caracas y el Ávila. Por esta escalera sales derechito al Metro Altamira».']
 ]
 // Pasos libres y atajos que se abren haciendo favores.
 const pasos=[[0,1],[1,2],[2,3],[3,4],[5,6],[6,7],[1,4,'ropa'],[3,7,'agua'],[4,5,'balon']]
 function azoteas(aviso=''){
  const b=estado(),a=b.azotea??={en:0,favores:{},lleva:''}
  if(b.techo)a.favores.balon=true
  let desde=a.en,hora=-1e9
  const abierto=p=>!p[2]||a.favores[p[2]]
  function ver(texto){
   const [sitio,vecino,,frase]=azotea[a.en]
   const vecinas=pasos.filter(p=>abierto(p)&&(p[0]===a.en||p[1]===a.en)).map(p=>p[0]===a.en?p[1]:p[0])
   function cruzar(n){desde=a.en;hora=now();a.en=n;save();ver()}
   const botones=vecinas.map(n=>[('Cruzar a '+azotea[n][0].toLowerCase()).replace(' a el ',' al '),()=>cruzar(n)])
   const zonas=vecinas.map((n,j)=>[techos[n][0]-60,techos[n][1]-40,120,70,j])
   const favor=(nombre,fn)=>botones.push([nombre,fn])
   const abrirAtajo=(k,texto)=>{a.favores[k]=true;a.lleva='';if(k==='balon')b.techo=true;save();ver(texto+premio('azotea-'+k,8))}
   if(a.en===1&&!a.favores.ropa)favor('Recoger la ropa antes del palo de agua',()=>abrirAtajo('ropa','¡Justo a tiempo! Yajaira tiende un tablón hasta la antena.'))
   if(a.en===2&&!a.favores.agua&&a.lleva!=='agua')favor('Llenar el tobo',()=>{a.lleva='agua';save();ver('El tobo va lleno. Pesa como un primo dormido.')})
   if(a.en===2&&!a.favores.balon&&a.lleva!=='balon')favor('Buscar detrás del tanque',()=>{a.lleva='balon';save();ver('Ahí estaba el balón, con dos chapas y una chancleta sin dueño.')})
   if(a.en===3&&!a.favores.agua&&a.lleva==='agua')favor('Regar las matas de don Chuo',()=>abrirAtajo('agua','«¡Eso es, {hijo|hija}!» Don Chuo baja la escalerita hasta el mirador.'))
   if(a.en===4&&!a.favores.balon&&a.lleva==='balon')favor('Devolver el balón',()=>abrirAtajo('balon','«¡Mi balón!» Wilmer abre la reja hacia los papagayos.'))
   if(a.en===7)favor('Bajar al Metro Altamira',()=>salirPor('metro-altamira'))
   if(a.en===5)favor('Bajar a Quinta Crespo',()=>salirPor('mercado-caracas'))
   const lleva=a.lleva==='agua'?' Lleva un tobo de agua.':a.lleva==='balon'?' Lleva el balón.':''
   estampa('Azoteas · '+sitio,(texto||vecino+' · '+frase)+lleva,(c,t)=>{
    lamina(c,'azoteas')
    for(const p of pasos){
     const [x,y]=techos[p[0]],[X,Y]=techos[p[1]],n=Math.round(Math.hypot(X-x,Y-y)/11)
     for(let j=4;j<n-3;j++){
      const u=x+(X-x)*j/n,v=y+(Y-y)*j/n
      if(!abierto(p)){if(j%2===0)bloque(c,par(u)-2,par(v)-2,4,4,'#ffffff77');continue}
      const a=par(u),b=par(v)
      bloque(c,a-8,b-6,16,12,tinta);bloque(c,a-6,b-4,12,8,p[2]?'#e8b03c':'#a8784c');bloque(c,a-6,b-4,12,2,p[2]?'#ffe090':'#d0a470');bloque(c,a-6,b+2,12,2,p[2]?'#a87024':'#6c4430')
     }
    }
    azotea.forEach(([,, g],i)=>alguien(c,g,techos[i][0]+28,techos[i][1]+28,t,{k:1}))
    const k=motion.matches?1:Math.max(0,Math.min(1,(t-hora)/600))
    const [x,y]=techos[desde],[X,Y]=techos[a.en]
    const u=x+(X-x)*k-16,v=y+(Y-y)*k+24-Math.sin(k*Math.PI)*30
    alguien(c,s.lider,u,v,t,{anda:k<1,fila:X<x?1:2})
    flecha(c,u,v-68)
    oscurece(c)
   },botones,{volver:()=>cerro(1),zonas})
  }
  ver(aviso)
 }

 // ───────── Santa Lucía y la sala de Nena ─────────
 function santa(mensaje=''){
  const b=estado()
  function traer(){
   if(b.agua){santa('«¡Ya llenaste la jarra, {mijo|mija}! Ahora vení a sentarte».');return}
   b.agua=true
   save()
   santa('«¡Qué molleja de calor! Pasame el vaso grandote. Andá, a ver cómo van las Águilas».')
  }
  estampa('Santa Lucía · La cuadra de Nena',mensaje||'«¿Vos sabéis qué me provoca? Una jarra de agua fría. Mové esa mecedora pa’ la sombra y avisame si empieza la pelota».',(c,t)=>{
   lamina(c,'santa')
   pantalla(c,418,172,44,32,t)
   vecino(c,'abuela',76,318,t)
   vecino(c,'gaitero',174,322,t)
   vecino(c,'tejedora',354,318,t)
   vecino(c,'nino',300+Math.sin(quieto(t)/1500)*90,392,t,{anda:true,fila:Math.cos(quieto(t)/1500)>0?2:1})
   vecino(c,s.lider,560,372,t)
   llama(c,509,178,t)
  },[['Traer la jarra',traer],['Ver la pelota con Nena',()=>casaNena('juego'),!b.agua],['Pasar a la sala de Nena',()=>casaNena()]],
  {zonas:[[228,266,56,50,0],[402,150,76,82,1],[328,176,44,106,2]]})
 }
 function casaNena(modo='',mensaje=''){
  const b=estado()
  function batear(i){
   if(i!==1){casaNena('juego','«¡No, {mijo|mija}! Contá bien: el bateador también corre».');return}
   casaNena('','«¡Sí, señor! Tres pa’ las Águilas. Si vos sabéis más que el narrador». Nena le guarda una silla junto al televisor.'+premio('beisbolZulia',24))
  }
  const jugando=modo==='juego'
  const botones=jugando?[['Una',()=>batear(0)],['Tres',()=>batear(1)],['Dos',()=>batear(2)]]:[
   ['La foto de Nena',()=>casaNena('','«Esa soy yo, de novia, en una lancha. Toño se mareó y dijo que sí dos veces, por si acaso».')],
   ['La nevera',()=>casaNena('','Entre imanes de ferias hay un papel: «Toño, la jarra no se llena sola». Tiene fecha de hace once años.')],
   ['La mecedora',()=>casaNena('','«En esa mecedora dormí a mis cuatro muchachos. Cruje en el mismo sitio desde el primero».')],
   ['Ver la pelota',()=>casaNena('juego'),!b.agua],
   ['Volver a la cuadra',()=>santa()]
  ]
  estampa(jugando?'La novena entrada':'La sala de Nena',mensaje||(jugando?'«¡Mirá! Dos corredores en base, cero a cero. La pelota pasó la cerca. ¿Cuántas carreras entran?»':'«Pasá, que aquí en mi casa el ventilador sí sirve. ¿Vos ya almorzasteis?»'),(c,t)=>{
   lamina(c,'salas-1',1)
   vidaDeSala(c,'zulia',t)
   vecino(c,'abuela',260,232,t,{})
   vecino(c,'maru',372,296,t)
   vecino(c,s.lider,230,330,t)
   if(jugando){
    bloque(c,358,86,210,140,tinta);bloque(c,360,88,206,136,'#7a4a34');bloque(c,360,88,206,2,'#c89060');pantalla(c,366,94,194,124,t)
    for(const [x,y] of [[462,200],[510,166],[412,166]]){bloque(c,x-4,y+8,20,4,marfil);bloque(c,x,y+6,12,2,marfil);vecino(c,'beisbolista',x+5,y+8,t,{k:1})}
    rotulo(c,'ÁGUILAS 0 · 0 VISITA',463,112,14,marfil,180)
   }
  },botones,{volver:()=>santa(),zonas:jugando?[]:[[88,56,60,52,0],[496,124,52,112,1],[144,252,56,76,2],[48,168,60,44,3]]})
 }

 // ───────── La casona de Coro ─────────
 const obras=[
  ['«Primero el techo, que se nos moja todo. ¿Con qué lo armamos aquí?»',['Zinc nuevo','Caña brava y barro','Placa de concreto'],'¡Quedó el techo de caña brava, barro y teja!','El cuarto de costura','Bajo el techo nuevo aparece un cuarto de costura. En el dedal grabaron «Para Rufina, que vistió a todo el barrio».'],
  ['«Ahora el friso. Este tabique es de madera y caña amarrada, relleno de barro. ¿Cómo se llama?»',['Adobe','Bahareque','Tapia'],'¡Frisado el bahareque! El zaguán vuelve a tener portón.','El zaguán','En el zaguán hay rayitas con nombres y fechas: ahí medían a los muchachos cada Año Nuevo. La última dice «Ya me pasó, carajito».'],
  ['«Faltan las ventanas. ¿Qué les ponemos a una casa como esta?»',['Aluminio corrido','Balaustres de madera torneada','Vidrio ahumado'],'¡Ventanas de madera en su sitio! La casa vuelve a mirar a la calle.','El poyo de la ventana','Dentro del poyo había una caja de galletas con cartas y la llave del cuarto del fotógrafo.']
 ]
 const zonasObra=[[0,40,640,96],[30,136,300,236],[330,136,290,236]]
 function restaurar(aviso=''){
  const b=estado(),i=b.taller||0
  function elegir(j){
   if(j!==1){restaurar('Mariela · «Fíjese primero en lo que queda en pie». '+obras[i][0]);return}
   b.taller=i+1
   const gano=b.taller===3?premio('casona',35):''
   save()
   restaurar(obras[i][2]+' '+(obras[i+1]?.[0]||'Adobe, bahareque y tapia: en Coro la tierra todavía sabe sostener casas.')+gano)
  }
  const botones=i<3?obras[i][1].map((n,j)=>[n,()=>elegir(j)]):[['Cuarto del fotógrafo',()=>fotografo()],['Entrar al obrador',()=>panaderia(true,()=>restaurar())]]
  const desde=botones.length
  obras.slice(0,i).forEach(o=>botones.push(['Asomarse · '+o[3],()=>restaurar(o[4])]))
  estampa('Mariela · La casa de las dos aguas',aviso||(i<3?obras[i][0]:'La casona quedó de pie. «Pase, que ahora sí se puede entrar a todas partes».'),(c,t)=>{
   const ruina='estampa-casa-casona'
   lamina(c,'casona')
   const im=ART[ruina]
   if(im)for(const [x,y,w,h] of zonasObra.slice(0,i))c.drawImage(im,x,416+y,w,h,x,y,w,h)
   vecino(c,'guia-coro',108,398,t)
   vecino(c,s.lider,452,402,t,{fila:3})
   if(i<3){const [x,y,w]=zonasObra[i];flecha(c,x+w/2,y+6+Math.floor(quieto(t)/300)%2*6)}
   oscurece(c)
  },botones,{zonas:i<3?obras.slice(0,i).map((o,j)=>[zonasObra[j][0]+120,zonasObra[j][1]+40,56,48,desde+j]):[[146,190,80,182,0],[354,178,214,132,1]]})
 }
 function fotografo(aviso=''){
  estampa('El cuarto del fotógrafo',aviso||'Huele a químicos viejos. «Aquí trabajaba el maestro Ildemaro. Retrató a medio Coro y casi nunca cobró completo».',(c,t)=>{
   lamina(c,'salas-4',1)
   vecino(c,'guia-coro',250,330,t)
   vecino(c,s.lider,420,320,t,{fila:1})
  },[
   ['La cámara de fuelle',()=>fotografo('Todavía tiene puesta una placa. En el borde escribió a lápiz: «No moverse hasta que yo cuente tres y medio».')],
   ['Las fotos colgadas',()=>fotografo('Bodas, primeras comuniones y un burro con sombrero. Detrás del burro: «Pagó su dueño. El retratado no opinó».')],
   ['Las cubetas de revelar',()=>fotografo('En el fondo de una cubeta quedó la foto de esta casa recién pintada. Mariela la usa para escoger el color.'+premio('fotografo',8))],
   ['Volver a la casona',()=>restaurar()]
  ],{volver:()=>restaurar(),zonas:[[264,144,140,128,0],[68,38,218,66,1],[70,192,136,68,2]]})
 }

 // ───────── Centros comerciales ─────────
 const centros={
  caracas:['Galerías Guacamaya',['LA FRANELA','ZAPATOS','FLORES'],'#c8384c','En los pasillos suena una salsa vieja.','Una de las seis'],
  valencia:['Paseo El Naranjal',['NARANJA MODA','PATINES','EL VIVERO'],'#d87820','Huele a jugo recién exprimido desde la entrada.','Los patines de Rosa'],
  maracaibo:['Centro El Relámpago',['GUAYABERAS','CHANCLETAS','FLORES'],'#2868a8','El aire acondicionado está tan fuerte que vos pedís cobija.','La lancha del trueno'],
  barquisimeto:['Galerías Crepúsculo',['CUATROS','ALPARGATAS','FLORES'],'#7a3c98','Alguien afina un cuatro al lado de la fuente.','El último crepúsculo']
 }
 const centroDe=()=>centros[aqui()]||centros.caracas
 const finde=()=>dia()%7===0||dia()%7===6
 function gentio(c,t,filas){
  const tipos=['estudiante','patineta','nina','artesana','turista','nino','ejecutiva','beisbolista']
  const n=finde()?8:3
  for(let i=0;i<n;i++){
   const u=quieto(t)/(3400+i*260)+i*1.7,[x,y,largo]=filas[i%filas.length]
   vecino(c,tipos[i],x+Math.sin(u)*largo,y,t,{anda:true,fila:Math.cos(u)>0?2:1})
  }
 }
 function marquesina(c,texto,color){
  bloque(c,150,2,340,34,tinta);bloque(c,154,6,332,26,color);bloque(c,154,6,332,2,'#ffffff88');bloque(c,154,28,332,4,'#00000044')
  for(let x=158;x<482;x+=18){bloque(c,x,8,4,4,oro);bloque(c,x+8,28,4,4,marfil)}
  rotulo(c,texto.toUpperCase(),320,25,18,marfil,320)
 }
 function publico(c,t,gente){
  const im=ART['estampa-casa-centro-1']
  ;[...gente].sort((a,b)=>a[2]-b[2]).forEach(([g,x,y,o])=>{
   vecino(c,g,x,y-8,t,{mitad:true,...o})
   if(im)c.drawImage(im,x-32,416+y-40,64,26,x-32,y-40,64,26)
  })
 }
 function comercial(piso=0,aviso=''){
  const [nombre,tiendas,color,ambiente,peli]=centroDe()
  const titulos=['La fuente y las tiendas','El cine','La feria y las maquinitas']
  const charlas=[
   ambiente+(finde()?' Es fin de semana y los tres liceos quedaron en verse junto a la fuente.':' Entre semana se camina sin tropezar.'),
   '«Hoy pasan «'+peli+'». Las butacas del medio son las buenas, apúrese».',
   '«¿Carritos o comida primero? Aquí cada quien tiene su religión».'
  ]
  const opciones=[
   [['Sentarse junto a la fuente',()=>comercial(0,'La señora de la limpieza busca un carrito perdido desde el cumpleaños del hijo de la florista. Se lo encuentra y ella le regala un vale.'+premio('fuente',8))],
    ['Probar otra franela',()=>{
     const colores=opcionesTraje(s.lider,'ropa')
     if(!colores.length)return
     s.traje.ropa=(s.traje.ropa+1)%colores.length
     vestir(s.lider);save()
     comercial(0,'Saldrá con la franela '+colores[s.traje.ropa].n+'. La costurera le ajusta el dobladillo.')
    }],
    ['Bajo las palmas · Café',()=>panaderia(false,()=>comercial(0))],
    ['Subir al cine',()=>comercial(1)]],
   [['Cine de la tarde',()=>cineLocal()],
    ['Cotufas para todos · 6',()=>comercial(1,aLaMesa(6,8))],
    ['Subir a la feria',()=>comercial(2)],
    ['Bajar una planta',()=>comercial(0)]],
   [['Maquinitas',maquinita],['Feria de comida',()=>restaurante(0,'',()=>comercial(2))],['Dulcería de la feria',()=>panaderia(true,()=>comercial(2))],['Bajar una planta',()=>comercial(1)]]
  ]
  const zonas=[
   [[158,228,204,122,0],[14,48,140,134,1],[470,90,154,200,3]],
   [[108,32,424,175,0]],
   [[462,60,170,104,0],[6,32,440,126,1]]
  ]
  estampa(nombre+' · '+titulos[piso],aviso||charlas[piso],(c,t)=>{
   lamina(c,piso<2?'centro-1':'centro-2',piso===1?1:0)
   if(piso===0){
    tiendas.forEach((v,i)=>rotulo(c,v,[84,234,384][i],69,14,marfil,120))
    for(let i=0;i<22;i++){
     const u=(quieto(t)/900+i/22)%1,k=i%2?1:-1
     bloque(c,par(260+k*u*(20+i%3*9)),par(232-Math.sin(u*Math.PI)*26+u*u*62),4,4,'#d8f8ff')
    }
    for(let i=0;i<4;i++){const u=(quieto(t)/2600+i/4)%1;bloque(c,par(498+u*112),par(292-u*188),20,2,'#fff4a8')}
    marquesina(c,nombre,color)
    gentio(c,t,[[150,200,110],[420,374,160],[130,402,90],[470,330,60]])
    vecino(c,s.lider,366,362,t)
   }else if(piso===1){
    rotulo(c,'HOY',320,84,22,color)
    rotulo(c,peli.toUpperCase(),320,128,28,color,400)
    rotulo(c,'matiné y vespertina',320,160,16,'#54485e')
    const n=finde()?10:3
    publico(c,t,[['estudiante',60,270],['nina',470,270],['abuela',130,304],['patineta',540,304],['nino',200,344],['artesana',420,344],['turista',96,392],['chofer',506,392],['enfermera',586,344],['beisbolista',164,270]].slice(0,n))
    marquesina(c,nombre,color)
   }else{
    marquesina(c,nombre,color)
    ;['cocinera','tendero','artesana'].forEach((g,i)=>vecino(c,g,74+i*146,136,t,{mitad:true}))
    gentio(c,t,[[190,200,140],[320,306,230],[210,406,130],[500,210,80]])
    vecino(c,s.lider,560,214,t,{fila:3})
   }
  },opciones[piso],{volver:piso?()=>comercial(piso-1):abrir,zonas:zonas[piso]})
 }
 function maquinita(){
  let aciertos=0,velocidad=1
  const paso=()=>motion.matches?0.5:(now()/1750*velocidad)%1
  function frenar(){
   if(Math.abs(paso()-.5)>.14){
    aciertos=0
    jugar('Se le pasó el carrito. Otra vuelta, desde el principio.')
   }else if(++aciertos===3)comercial(2,'¡Récord de la feria! Le ganaron a los muchachos del liceo.'+premio('maquinita',18))
   else{
    velocidad+=.25
    jugar('¡Justico! '+aciertos+' de 3. Ahora un poquito más rápido.')
   }
  }
  function jugar(texto){
   estampa('Carrera de carritos',texto||'Pulse Freno cuando el carrito esté en la franja amarilla. Pare en el centro tres veces seguidas.',(c,t)=>{
    lamina(c,'maquinita')
    vecino(c,s.lider,56,392,t,{fila:2})
    vecino(c,'patineta',588,392,t,{fila:1})
    rotulo(c,'PARADA · '+aciertos+' / 3',320,124,22)
    bloque(c,256,138,128,148,'#e8b83c44');bloque(c,256,138,4,148,'#ffd860aa');bloque(c,380,138,4,148,'#ffd860aa')
    const x=par(96+paso()*448)
    bloque(c,x-28,244,56,4,'#10082c88')
    bloque(c,x-14,198,28,18,tinta);bloque(c,x-28,212,56,24,tinta)
    bloque(c,x-10,202,20,12,'#65c5dc');bloque(c,x-10,202,20,2,'#d8f8ff');bloque(c,x,202,2,12,tinta)
    bloque(c,x-24,214,48,18,'#fc6a45');bloque(c,x-24,214,48,4,'#ffa478');bloque(c,x-24,228,48,4,'#b83c34')
    bloque(c,x+18,218,6,6,'#fff4a8');bloque(c,x-24,218,4,6,'#8a1c30')
    for(const d of [-22,8]){bloque(c,x+d,228,14,14,tinta);bloque(c,x+d+4,232,6,6,'#a8a4b8')}
    rotulo(c,'CARRITOS DE LA FERIA',320,392,18,oro)
   },[['Freno',frenar]],{volver:()=>comercial(2),zonas:[[256,136,128,150,0]]})
  }
  jugar()
 }
 const peliculas={
  caracas:[['Antes del primer jeep, Luz subió sola con su trompeta para que nadie la oyera equivocarse.',
    'Desde la otra punta del cerro le contestaron con una olla y dos cucharas.',
    'Esa misma noche, en la cancha, se fundó la banda más tempranera del barrio.'],
   ['¡Tarááá!','¡Tacatá, tacatá!','¡Otra! ¡Otra!'],['musico','cocinera','nino','gaitero','nina']],
  valencia:[['Rosa heredó unos patines de cuatro ruedas y una avenida que los domingos se queda sin carros.',
    'La abuela le apostó un jugo de naranja a que no llegaba al parque sin caerse. Se cayó dos veces.',
    'A la tercera la siguió la cuadra entera. El jugo alcanzó para todos, con pitillo.'],
   ['¡Ruuuum!','¡Ay, mi rodilla!','¡Dale, Rosa!'],['patineta','abuela','nina','estudiante','nino']],
  maracaibo:[['Al viejo Tulio se le quedó la lancha sin motor en medio del lago, y sin luna.',
    '«No te asustéis, que aquí el cielo presta los bombillos». Y el relámpago prendió de punta a punta.',
    'Remaron de fogonazo en fogonazo. Tulio jura que el último relámpago le guiñó un ojo.'],
   ['¡Se apagó, primo!','¡Buuum!','¡Tierra, qué molleja!'],['pescador','gaitero','nino','cocinera','nina']],
  barquisimeto:[['Un pintor quería el último crepúsculo del año, pero se le había acabado el naranja.',
    'La vendedora de semeruco machacó una taza. «Pruebe con este, que ese sí es de aquí».',
    'El cuadro quedó torcido, dulce y lleno de hormigas. Se lo pelearon tres museos.'],
   ['¡Me falta naranja!','¡Machuque ahí!','¡Qué tarde, vale!'],['artesana','cocinera','musico','nina','abuela']]
 }
 function cineLocal(escenaActual=0){
  const [,,color,,peli]=centroDe()
  const [historia,gritos,reparto]=peliculas[centros[aqui()]?aqui():'caracas']
  estampa('Matiné · '+peli,historia[escenaActual],(c,t)=>{
   lamina(c,'centro-1',1)
   c.save()
   c.beginPath();c.rect(108,32,424,175);c.clip()
   bloque(c,108,32,424,175,['#f0a878','#7ac0d8','#3c3478'][escenaActual])
   for(let x=108;x<532;x+=8){const h=par(46+Math.sin(x/47)*22+Math.sin(x/19)*7);bloque(c,x,208-h,8,h,'#3a5a50');bloque(c,x,208-h,8,4,'#6c9a6c');bloque(c,x,208-h/2,8,h/2,'#2c4844')}
   vecino(c,reparto[0],220+escenaActual*20,180,t,{})
   rotulo(c,gritos[escenaActual],360,64+Math.floor(quieto(t)/300)%2*4,20)
   if(escenaActual>0)vecino(c,reparto[1],430,190,t,{})
   if(escenaActual===2)reparto.slice(2).forEach((g,i)=>vecino(c,g,150+i*110,206,t,{}))
   c.restore()
   ;publico(c,t,[['estudiante',90,304],['abuela',218,344],['patineta',430,344],['artesana',548,304],[s.lider,166,392,{fila:3}]])
   rotulo(c,escenaActual===2?'FIN':'CINE',320,232,16,color)
  },escenaActual<2?[['Seguir la función',()=>cineLocal(escenaActual+1)]]:[['Salir del cine',()=>comercial(1,'Guardó la entrada de su primera función.'+premio('matine',6))]],{volver:()=>comercial(1)})
 }

 // ───────── Comedores regionales (arte/estampas-mesa.mjs) ─────────
 const mesas={
  Zulia:['El Ventarrón','«¿Qué queréis, mi amor? El plátano acaba de salir. Si te descuidáis se lo come el de la otra mesa».','Patacón zuliano','Mandocas','Pastelitos de queso'],
  Andes:['La piedra de niebla','«¿Me hace el favor de correr esa silla? Le traigo la pisca, con el huevo enterito».','Pisca andina','Arepa de trigo','Trucha del páramo'],
  Lara:['La mesa de Chío','«¡Na’guará! Ya se acabó la primera olla, pero espere tantico que traigo la otra».','Mute larense','Acemitas tocuyanas','Arepa con queso de cabra'],
  Margarita:['La vuelta del peñero','«¿Otra empanada, mi amor? Esta lleva el cazón que trajo mi hermano anoche».','Empanada de cazón','Pastel de chucho','Pescado con tostones'],
  Oriente:['El cafetal de Olga','«Vente antes que se tape el cerro, {mijo|mija}, que voy a repartir los bollos».','Hervido de res','Bollo de maíz','Arepa de chicharrón'],
  Costa:['Los dos tambores','«Pase con las cholas, que aquí todito el mundo viene de la playa».','Pescado frito','Empanada de cazón','Tostones con queso'],
  Llano:['El parador de Camilo','«Corte un pedacito de la punta, {compañero|compañera}. Allá tiene suero en la totuma».','Carne en vara','Cachapa con queso de mano','Hervido de res'],
  Centro:['El mantel de cuadros','«{Chamo|Chama}, si vas a pedir pabellón me avisas para ir friendo las tajadas».','Asado negro','Pabellón criollo','Golfeado con queso','Hallaca'],
  Bolívar:['El patio guayanés','«La que trae ensalada es la sapoara. Si quiere, le picamos un merey mientras espera».','Sapoara frita','Casabe con ajicero','Dulce de merey'],
  Falcón:['La sombra del cují','«Póngase cómodo. El chivo se lo sirvo con bastante salsa para que moje la arepa».','Chivo en coco','Dulce de leche de cabra','Arepa pelada'],
  Amazonas:['La mesa del puerto','«En esa totuma puse la catara. Pruebe un poquito primero».','Casabe con catara','Pescado de río','Mañoco con túpiro'],
  Delta:['La orilla de Teresa','«Ponga las chancletas a secar, que hay tiempo. La curiara espera».','Pescado del Delta','Casabe con pescado','Bollos de maíz']
 }
 // Mismo orden que las celdas de estampa-mesa-platos (6 por fila, 200 × 130).
 const platosDibujados=['Patacón zuliano','Mandocas','Pastelitos de queso','Pisca andina','Arepa de trigo','Trucha del páramo',
  'Mute larense','Acemitas tocuyanas','Arepa con queso de cabra','Empanada de cazón','Pastel de chucho','Pescado con tostones',
  'Bollo de maíz','Arepa de chicharrón','Pescado frito','Tostones con queso','Carne en vara','Cachapa con queso de mano',
  'Hervido de res','Asado negro','Pabellón criollo','Golfeado con queso','Hallaca','Sapoara frita',
  'Casabe con ajicero','Dulce de merey','Chivo en coco','Dulce de leche de cabra','Arepa pelada','Casabe con catara',
  'Pescado de río','Mañoco con túpiro','Pescado del Delta','Casabe con pescado','Bollos de maíz']
 const comedores={
  Margarita:['comedor-1',0],Costa:['comedor-1',0],Llano:['comedor-1',1],
  Andes:['comedor-2',0],Oriente:['comedor-2',0],Zulia:['comedor-2',1],
  Lara:['comedor-3',0],Falcón:['comedor-3',0],Bolívar:['comedor-3',1],Amazonas:['comedor-3',1],Delta:['comedor-3',1],
  Centro:['comedor-4',0]
 }
 const comensales={Zulia:['gaitero','abuela'],Andes:['andino','andina'],Oriente:['abuelo','artesana'],Lara:['musico','tejedora'],Margarita:['pescador','margarita'],Costa:['tamborera','pescador'],Llano:['llanero','llanera'],Centro:['estudiante','ejecutiva'],Bolívar:['turista','cestero'],Falcón:['chivero','locero'],Amazonas:['curiarera','turista'],Delta:['curiarera','nina']}
 function restaurante(i=0,aviso='',volver=abrir){
  const lugar=region(),[nombre,voz,...platos]=mesas[lugar]
  const precio=[16,10,14,18][i],vida=precio+8,[hoja,parte]=comedores[lugar]
  const acciones=platos.map((p,j)=>[(i===j?'✓ ':'')+p,()=>restaurante(j,'',volver)])
  acciones.push(['Comer · '+precio+' cacaos',()=>{
   restaurante(i,aLaMesa(precio,vida),volver)
  }])
  estampa(nombre+' · '+lugar,aviso||voz+' '+platos[i]+' · +'+vida+' de vida al grupo.',(c,t)=>{
   lamina(c,hoja,parte,'local')
   const [a,b]=comensales[lugar]
   vecino(c,a,112,244,t)
   vecino(c,b,528,244,t)
   vecino(c,'cocinera',320,226,t)
   const n=platosDibujados.indexOf(platos[i])
   sprite(c,'estampa-mesa-platos',n%6*200,Math.floor(n/6)*130,200,130,220,250)
   if(/Pisca|Mute|Hervido|Chivo|Carne|Pabellón|Hallaca|Asado|frit/.test(platos[i])){vapor(c,292,298,t);vapor(c,342,296,t+600)}
   if(parte===1&&hoja==='comedor-1'){llama(c,424,222,t);llama(c,446,224,t);llama(c,466,220,t)}
   if(hoja==='comedor-2'&&!parte){llama(c,428,194,t);llama(c,448,192,t)}
   rotulo(c,platos[i],320,405,17,marfil,384)
  },acciones,{volver,zonas:[[240,270,160,90,platos.length]]})
 }

 // ───────── Panadería portuguesa y dulcería ─────────
 // Un local y un panadero distintos en cada ciudad.
 const panaderos={
  caracas:['Dos Hermanos','don Joaquim','tendero'],maracaibo:['Flor de Madeira','don Agostinho','abuelo'],
  valencia:['La Espiga de Oporto','doña Fátima','cocinera'],barquisimeto:['La Acemita','don Amílcar','chofer'],
  andes:['El Trigal de Funchal','doña Lurdes','tejedora'],bocono:['La Neblina','don Arlindo','abuelo'],
  coro:['La Carabela','doña Graça','artesana'],carora:['San Gonzalo','don Belmiro','tendero'],
  quibor:['El Horno de Barro','doña Idalina','abuela'],cabimas:['Estrella del Lago','don Abílio','chofer'],
  porlamar:['La Gaviota','don Nélio','pescador'],caripe:['Flor del Valle','doña Zélia','ejecutiva'],
  costa:['La Marea','don Duarte','musico'],tucupita:['Las Dos Orillas','doña Olívia','enfermera'],
  barinas:['La Sabanera','don Firmino','llanero'],saman:['El Samán Dorado','doña Celeste','artesana'],
  elorza:['La Madrugadora','don Serafim','chivero'],gransabana:['El Tepuy','don Valdemar','tendero'],
  canaima:['La Cascada','doña Aurélia','cocinera'],amazonas:['El Raudal','don Teodósio','abuelo'],
  escuela:['La Primera','don Ilídio','tendero']
 }
 const panaderiaDe=()=>panaderos[aqui()]||['Lisboa','don Joaquim','tendero']
 // Las bandejas de la vitrina: dos filas de tres.
 const bandeja=(i,accion)=>[28+i%3*148,214+Math.floor(i/3)*84,140,58,accion]
 function panaderia(dulce=false,volver=abrir){
  const b=estado(),coriana=dulce&&aqui()==='coro'
  const [casaPan,panadero,figura]=panaderiaDe()
  const ids=dulce?['leche-cabra','quesillo','conserva-coco','besitos','bienmesabe','torta-burrera']:['cachito','golfeado','pan-jamon']
  const nombre=coriana?'Dulcería coriana':dulce?(/^Dulcería/.test(portal()?.rotulo||'')&&!vivienda()?portal().rotulo:'La esquina dulce'):'Panadería '+casaPan
  // Cada visita en un día distinto cuenta, y solo en este local.
  let ficha={n:0}
  if(!dulce){
   ficha=(b.panaderias??={})[aqui()]??={n:0,d:-1}
   if(ficha.d!==dia()){ficha.n++;ficha.d=dia();save()}
  }
  const conocido=ficha.n>=3
  const saludo=dulce?'«¡Pase, mi amor! El dulce lo hacemos aquí atrás. ¿Cuál le envuelvo?»':
   conocido?'«¡'+s.heroes[0].n+'! Ya le conozco la cara. '+(ficha.ultimo?'¿Lo de siempre?':'¿Qué le aparto hoy?')+'»':
   ficha.n===2?'«Usted vino el otro día, ¿verdad? Pase adelante, que los cachitos están saliendo».':
   '«Soy '+panadero+'. Sin pena, dígame qué le aparto. Los cachitos están calienticos».'
  function fondo(c,t){
   lamina(c,dulce?'dulceria':'panaderia',0,'local')
   suelta(c,0,semilla(aqui())%6*18,132,18,350,56)
   rotulo(c,(dulce?'Dulces criollos':casaPan).toUpperCase(),480,39,17,marfil,232)
   busto(c,dulce?'artesana':figura,144,8,t)
   if(dulce){vapor(c,546,204,t);vapor(c,582,204,t+500);llama(c,552,336,t);llama(c,576,338,t)}
   else{vapor(c,536,142,t);vapor(c,580,142,t+700)}
  }
  function llevar(id){
   const q=COMERCIO.comprar(s,id)
   if(!q.ok){vitrina(q.msg);return}
   if(!dulce)ficha.ultimo=id
   save()
   vitrina('«Le puse una servilletica en la bolsa». En la mochila · '+COMERCIO.OBJETOS[id].n)
  }
  function vitrina(aviso=''){
   const acciones=opcionesDeVenta(ids,llevar)
   const zonas=dulce?ids.map((_,i)=>bandeja(i,i)):[bandeja(0,0),bandeja(5,1)]
   if(!dulce){
    if(conocido&&ids.includes(ficha.ultimo))acciones.unshift(['Lo de siempre · '+COMERCIO.OBJETOS[ficha.ultimo].n,()=>llevar(ficha.ultimo)])
    const desde=acciones.length-ids.length
    zonas.forEach(z=>z[4]+=desde)
    zonas.push(...[1,2,3,4].map(i=>bandeja(i,acciones.length)))
    zonas.sort((a,b)=>a[1]-b[1]||a[0]-b[0])
   }
   acciones.push(['Comer en la barra',barra],['Pasar al obrador',()=>obrador(0)])
   estampa(nombre,aviso||saludo,fondo,acciones,{volver,zonas})
  }
  function barra(aviso=''){
   const extra=dulce?['Dulce de lechosa','Majarete','Cafecito']:['Bomba de crema','Milhojas','Palmera','Canilla','Café de la máquina']
   estampa(nombre+' · En la barra',aviso||'Algo de la casa para comer aquí mismo. Cada porción devuelve hasta 12 de vida por persona.',fondo,
    extra.map(p=>[p+' · 8',()=>barra(p+' · '+aLaMesa(8,12))]),{volver:vitrina,zonas:dulce?[]:[1,2,3,4].map((n,i)=>bandeja(n,i))})
  }
  function obrador(paso,aviso=''){
   const pasos=dulce?['Remover la leche','Extender el dulce','Cortar las conservas']:['Estirar la masa','Enrollar el jamón','Hornear los cachitos']
   if(paso===3){
    vitrina('«Qué manos tiene. El primer encargo de la mañana quedó listo». '+premio(dulce?'dulcera':'obrador',16))
    return
   }
   estampa(dulce?'Junto a la paila':'Tras la vitrina',aviso||'Ayude a completar el pedido en orden · '+paso+' de 3.',(c,t)=>{
    if(dulce)fondo(c,t)
    else{
     lamina(c,'panaderia',1,'local')
     busto(c,figura,256,58,t,paso?1:0)
     llama(c,100,222,t);llama(c,128,216,t);llama(c,158,222,t)
     if(paso>=2){vapor(c,112,180,t);vapor(c,150,180,t+500)}
    }
    suelta(c,136,0,48,16,538,376)
    rotulo(c,paso+' de 3',586,398,18,oro,84)
   },[2,0,1].map(i=>[pasos[i],()=>obrador(paso+(i===paso?1:0),i===paso?'':'«Se nos adelantó un poco. ¿Qué hacemos antes?»'),i<paso]),{volver:vitrina})
  }
  vitrina()
 }
 // ───────── Posadas ─────────
 // Cada tierra tiene su posada: lámina, hueco de la ventana, cuartos, vista y desayuno.
 const posadas={
  piedra:{hoja:'posada-1',parte:0,postigo:0,hueco:[256,52,128,92],
   saludo:'«Pase adelante, {mijo|mija}. La chimenea ya está prendida y las cobijas son de lana de verdad».',
   cuartos:['el cuarto de la chimenea','el del ventanuco de la neblina'],vistas:['el valle de neblina','las huertas'],
   desayuno:'Pisca andina, arepa de trigo y chocolate caliente'},
  patio:{hoja:'posada-1',parte:1,postigo:1,hueco:[236,56,168,96],
   saludo:'«Bienvenidos a la casona. Los dos cuartos dan al patio; el aljibe no es para asomarse».',
   cuartos:['el cuarto de los arcos','el del tinajero'],vistas:['el patio de las trinitarias','la calle de ventanas'],
   desayuno:'Arepa pelada, queso de cabra y dulce de leche'},
  mar:{hoja:'posada-2',parte:0,postigo:2,hueco:[192,48,256,108],
   saludo:'«{Mijo|Mija}, deja las cholas afuera. Desde la cama se ve llegar el peñero».',
   cuartos:['el balcón grande','el cuartico de la brisa'],vistas:['el mar de frente','las lanchas del muelle'],
   desayuno:'Empanada de cazón, jugo de guayaba y café'},
  hamacas:{hoja:'posada-2',parte:1,postigo:3,hueco:[208,60,224,116],
   saludo:'«Aquí se duerme guindado. Cuelgue su chinchorro donde le guste, menos encima del perro».',
   cuartos:['la churuata grande','el corredor del arpa'],vistas:['la sabana abierta','el morichal'],
   desayuno:'Cachapa, casabe, queso de mano y suero'}
 }
 const tipoPosada=()=>({Andes:'piedra',Oriente:'piedra',Margarita:'mar',Costa:'mar',Zulia:'mar',Llano:'hamacas',Bolívar:'hamacas',Amazonas:'hamacas',Delta:'hamacas'}[region()]||'patio')
 function posada(){
  const b=estado(),p=posadas[tipoPosada()]
  const nombre=/^int-posada/.test(s.lugar)&&portal()?.rotulo||'Posada de '+ciudad().nombre
  // El segundo cuarto es el mismo espacio en espejo.
  function fondo(c,t,indice,abierta){
   c.save()
   if(indice){c.translate(640,0);c.scale(-1,1)}
   lamina(c,p.hoja,p.parte)
   const [x,y,w,h]=p.hueco
   if(!abierta)lamina(c,'postigos',p.postigo)
   else{
    if(tipoPosada()==='mar')for(let i=0;i<9;i++)bloque(c,par(x+(i*53+quieto(t)/60)%(w-20)),110+i%4*10,12,2,'#e8ffff')
    if(night())bloque(c,x,y,w,h,'rgba(20,16,70,.5)')
    if(night()||tipoPosada()==='hamacas')for(let i=0;i<6;i++)if((Math.floor(quieto(t)/350)+i)%3)bloque(c,par(x+(i*97)%(w-8)),par(y+10+(i*23)%(h-16)),4,4,night()?'#c8ff6a':'#fff4a8')
   }
   if(tipoPosada()==='piedra'){llama(c,500,224,t);llama(c,518,206,t);llama(c,534,224,t)}
   c.restore()
  }
  function habitacion(indice,abierta,aviso=''){
   const precio=indice?10:16
   const acciones=[
    [abierta?'Cerrar la ventana':'Abrir la ventana',()=>habitacion(indice,!abierta)],
    ['Descansar hasta el amanecer · '+precio,()=>{
     if(s.cacao<precio){habitacion(indice,abierta,'Faltan cacaos para la habitación.');return}
     s.cacao-=precio
     b.desayuno=aqui()
     RELOJ.amanecer()
     restore();save()
     desayuno()
    }],
    ['Volver a la recepción',posada]
   ]
   const [x,y,w,h]=p.hueco
   estampa('Cuarto '+(indice+1)+' · '+p.cuartos[indice],aviso||(abierta?'Por la ventana entra el fresco y se ve '+p.vistas[indice]+'.':('La ventana da a '+p.vistas[indice]).replace(' a el ',' al ')+'. El desayuno está incluido.'),
    (c,t)=>{fondo(c,t,indice,abierta);vecino(c,s.lider,indice?400:240,280,t)},
    acciones,{volver:posada,zonas:[[indice?640-x-w:x,y,w,h,0],[indice?442:66,164,132,80,1]]})
  }
  function desayuno(){
   const viajeros=[['turista','Una viajera de Quíbor · «En Coro, pregunte por la casa que restaura Mariela. A mí me guardó una llave».'],
    ['estudiante','Un fotógrafo · «En Caracas hay un barrio donde se camina por los techos. Tiene que ver ese paisaje».'],
    ['tejedora','Una muchacha del Zulia · «Decile a Nena que la sigo esperando pa’ ver el juego en Santa Lucía».']]
   const [viajero,cuento]=viajeros[dia()%3]
   estampa('El desayuno de la casa',p.desayuno+'. '+cuento,(c,t)=>{
    fondo(c,t,0,true)
    vecino(c,viajero,262,300,t)
    vecino(c,s.lider,330,300,t)
    vecino(c,'maru',398,300,t)
    pieza(c,320,220,222,268)
    vapor(c,270,300,t);vapor(c,390,300,t+600)
   },[['Despedirse y bajar',()=>{delete b.desayuno;save();RONDA.cerrar()}]],{volver:posada})
  }
  const botones=p.vistas.map((v,i)=>[('Vista a '+v).replace(' a el ',' al ')+' · '+(i?10:16),()=>habitacion(i,false)])
  if(b.desayuno===aqui())botones.push(['Compartir el desayuno',desayuno])
  estampa(nombre,p.saludo,(c,t)=>{
   fondo(c,t,0,true)
   vecino(c,'cocinera',320,250,t,{})
   vecino(c,s.lider,300,344,t,{fila:3})
  },botones,{zonas:[[66,164,132,80,0],[...p.hueco,1]]})
 }
 // ───────── Arepera de madrugada ─────────
 const rellenos=['Reina pepiada','Pelúa','Dominó','Pernil']
 const charlas=[
  '«¡Qué molleja de noche!», dice uno que vino de Maracaibo. «Cinco bodas tocamos y todavía me piden otra».',
  'La muchacha de los tacones en la mano: «No digas que me viste. Mi mamá cree que estoy estudiando».',
  '«Aquí se arregla el país del béisbol todas las madrugadas, y a las seis nadie se acuerda de la alineación».'
 ]
 function arepera(aviso=''){
  const b=estado(),mis=b.recado||0,noche=night()
  function fondo(c,t){
   lamina(c,'arepera',noche?0:1,'local')
   const parpadea=noche&&Math.floor(quieto(t)/2300)%5===4
   rotulo(c,'LA TRASNOCHADA',328,23,19,parpadea?'#8a3a78':noche?'#ff9ae0':marfil,240)
   rotulo(c,'AREPAS · 24 HORAS',328,40,11,noche?'#7af0e0':oro,240)
   busto(c,'cocinera',274,80,t)
   vapor(c,212,232,t);vapor(c,240,228,t+400);vapor(c,268,232,t+900)
  }
  function comer(pedido=''){
   estampa('La barra · Con malta fría',pedido||'Arepa y malta por 14 cacaos. Hasta 24 de vida para cada integrante en pie.',fondo,
    rellenos.map(p=>[p,()=>comer(p+' · '+aLaMesa(14,24))]),{volver:()=>arepera()})
  }
  function taxista(){
   if(!mis){
    b.recado=1;save()
    arepera('Taxista · «Un estudiante dejó una libreta de dibujo en mi carro. En la primera hoja pintó al del carrito de perros». Vaya al carrito de Lalo.')
   }else if(mis===1)carrito()
   else if(mis===2){
    b.recado=3
    arepera('Luis, el estudiante · «¡Mi cuaderno! Mañana es mi entrega. Mire, todas estas son las fachadas de mi cuadra».'+premio('libreta',30))
   }else arepera('Luis pasa las hojas: su cuadra, el carrito de Lalo y, en la última, el grupo de ustedes comiendo de pie.')
  }
  function enfermera(dicho=''){
   const g=b.guardia||0
   if(g===2){arepera('Dayana, la enfermera · «La guardia cenó caliente. El doctor hasta sonrió, y eso no está en ningún libro».');return}
   if(!g){b.guardia=1;save()}
   const bolsa=[]
   const pedido='Dayana, la enfermera · «En la guardia no han cenado. El doctor quiere pelúa, el camillero dominó y yo, reina pepiada. ¿Me arma la bolsa?»'
   function armar(texto){
    const botones=rellenos.map((r,i)=>[(bolsa.includes(i)?'✓ ':'')+r,()=>{
     const j=bolsa.indexOf(i)
     if(j<0)bolsa.push(i)
     else bolsa.splice(j,1)
     armar(bolsa.length?'En la bolsa van: '+bolsa.map(k=>rellenos[k]).join(', ')+'.':pedido)
    }])
    botones.push(['Cerrar la bolsa',()=>{
     if(bolsa.length!==3||![0,1,2].every(k=>bolsa.includes(k))){armar('«Ay, así no. Acuérdese: pelúa, dominó y reina pepiada, ni una más».');return}
     b.guardia=2;save()
     arepera('«¡Usted tiene memoria de triaje! Me voy corriendo antes de que se enfríen».'+premio('guardia',22))
    }])
    estampa('La bolsa de la guardia',texto,(c,t)=>{
     fondo(c,t)
     vecino(c,'enfermera',140,340,t)
     suelta(c,136,20,56,56,284,258)
     bolsa.forEach((k,i)=>suelta(c,136,80,18,14,292+i*30,250+i%2*6))
     c.font='bold 12px monospace';c.textAlign='center';c.fillStyle=tinta
     c.fillText(bolsa.length+' de 3',342,338,56)
    },botones,{volver:()=>arepera()})
   }
   armar(dicho||pedido)
  }
  function obreros(dicho=''){
   if(b.vianda){arepera('El maestro Ramón · «El muchacho se comió el golfeado en dos mordiscos y pegó treinta bloques seguidos».');return}
   const tiene=COMERCIO.tener(s,'golfeado')
   const botones=tiene?[['Entregar un golfeado',()=>{
    if(!COMERCIO.quitar(s,'golfeado')){obreros();return}
    b.vianda=true;save()
    arepera('«¡Eso es un compañero! Tome, de la colecta de la cuadrilla».'+premio('vianda',26))
   }]]:[['Buscar un golfeado en la panadería',()=>panaderia(false,()=>arepera())]]
   estampa('La cuadrilla de la placa',dicho||'El maestro Ramón · «Vaciamos placa toda la noche y al nuevo se le quedó la vianda. Con un golfeado de la panadería revive».'+(tiene?' Usted lleva uno en la mochila.':''),(c,t)=>{
    fondo(c,t)
    vecino(c,'petrolero',150,344,t)
    vecino(c,'chivero',240,350,t)
    vecino(c,'nino',470,350,t)
    vecino(c,s.lider,390,354,t,{fila:1})
   },botones,{volver:()=>arepera()})
  }
  function rumba(){
   b.rumba=(b.rumba||0)+1;save()
   arepera(charlas[b.rumba%3])
  }
  const botones=[['Sentarse a la barra',()=>comer()]]
  if(noche)botones.push([['Hablar con el taxista','Buscar a Lalo','Entregar la libreta','Ver los dibujos'][mis],taxista],
   ['Hablar con la enfermera',()=>enfermera()],['Saludar a los obreros',()=>obreros()],['La gente de la rumba',rumba])
  const ambiente=[
   'Madrugada: la plancha no para. Hay un taxista, una enfermera de guardia, una cuadrilla de obreros y gente que viene de bailar.',
   'El muchacho del último taburete busca algo bajo la barra. Todavía no sabe usted de quién es la libreta: pregunte en el carrito de Lalo.',
   'El muchacho del último taburete sigue buscando bajo la barra. Usted ya sabe de quién es la libreta.',
   'La plancha no para y el neón zumba. Luis dibuja en su taburete.'
  ]
  estampa('Arepera La Trasnochada',aviso||(noche?ambiente[Math.min(mis,3)]:'«De noche caen el taxista, la gente de guardia y los que vienen de la rumba. Usted vuelva más tarde».'),(c,t)=>{
   fondo(c,t)
   if(!noche){alguien(c,'abuelo',210,340,t,{k:2});return}
   alguien(c,'chofer',186,388,t,{k:2})
   alguien(c,'enfermera',118,340,t,{k:2})
   alguien(c,'petrolero',438,346,t,{k:2})
   alguien(c,'chivero',484,352,t,{k:2})
   alguien(c,'ejecutiva',546,338,t,{k:2})
   alguien(c,'musico',596,348,t,{k:2})
   if(mis<3)alguien(c,'estudiante',266,344,t,{k:2,fila:3})
   else alguien(c,'estudiante',266,344,t,{k:2})
  },botones,{zonas:noche?[[230,250,180,50,0],[162,312,48,70,1],[94,264,48,70,2],[416,270,90,76,3],[524,262,96,80,4]]:[[180,230,280,70,0]]})
 }

 // ───────── Perros calientes ─────────
 const aderezos=['Papitas','Repollo','Cebolla','Queso','Salsa de ajo','Guasacaca','Salsa rosada']
 // Capa de estampa-local-perro de cada aderezo y el orden en que caen sobre el pan.
 const capaDe=[4,1,2,3,5,6,7],orden=[1,2,4,5,6,3,0]
 const pedidos=[
  ['«Mi pana: papitas, repollo, queso, ajo y guasacaca. Sin cebolla, que voy a buscar a la novia».',[0,1,3,4,5]],
  ['«Solo papitas, queso y bastante guasacaca, por favor».',[0,3,5]],
  ['«Repollo, cebolla y salsa de ajo. ¡Sin más nada!»',[1,2,4]],
  ['«El mío con todo, rosada incluida. Anoche salí sin cenar».',[0,1,2,3,4,5,6]],
  ['«Papitas y salsa rosada, como cuando era chamo».',[0,6]],
  ['«Queso, cebolla y rosada. Y no me mire así».',[2,3,6]]
 ]
 const clientela=['estudiante','ejecutiva','patineta','enfermera','chofer','abuelo','beisbolista','artesana']
 function carrito(){
  const b=estado()
  const preferidos=[]
  function servir(aviso=''){
   const [pedido,receta]=pedidos[(b.perros||0)%pedidos.length]
   function elegir(i){
    const j=preferidos.indexOf(i)
    if(j>=0)preferidos.splice(j,1)
    else preferidos.push(i)
    servir()
   }
   function entregar(){
    if(receta.length!==preferidos.length||!receta.every(i=>preferidos.includes(i))){
     b.racha=0;save()
     servir('Lalo · «Revise bien el pedido, que ese no es».');return
    }
    b.perros=(b.perros||0)+1
    b.racha=(b.racha||0)+1
    // Lalo paga seis perros por jornada; los demás se sirven por gusto.
    if(b.lalo?.d!==dia())b.lalo={d:dia(),n:0}
    b.lalo.n++
    const propina=Math.min(b.racha-1,4),paga=b.lalo.n>6?0:8+propina
    COMERCIO.ganar(s,paga)
    preferidos.length=0
    const recado=b.recado===1
    if(recado)b.recado=2
    save()
    const gano=!paga?' Lalo ya pagó el jornal de hoy; este fue por cariño.':' Ganó '+paga+' cacaos'+(propina?', con '+propina+' de propina.':'.')
    servir(recado?'«El de los dibujos es Luis, el del último taburete. Llévele la libreta a la arepera de noche».'+gano:'«¡Sabroso!»'+gano)
   }
   const botones=aderezos.map((n,i)=>[(preferidos.includes(i)?'✓ ':'')+n,()=>elegir(i)])
   botones.push(['Entregar perro',entregar])
   if(b.recado===2)botones.push(['Volver a la arepera',()=>arepera()])
   estampa('El carrito de Lalo · '+(b.perros||0)+' servidos',(aviso?aviso+' ':'')+pedido,(c,t)=>{
    lamina(c,'calle',0,'local')
    carroGrande(c,6,14,104)
    vecino(c,'tendero',272,290,t)
    for(let i=2;i>=0;i--)vecino(c,clientela[((b.perros||0)+i)%8],368+i*84,290+i*5,t,{fila:i?1:0})
    // El pedido, en el globo del primero de la fila.
    suelta(c,0,136,186,54,259,40)
    const nombres=receta.map(i=>aderezos[i]),mitad=Math.ceil(nombres.length/2)
    ;[nombres.slice(0,mitad),nombres.slice(mitad)].forEach((f,j)=>{
     c.font='bold 13px monospace';c.textAlign='center';c.fillStyle=tinta
     c.fillText(f.join(' · '),445,78+j*22,340)
    })
    rotulo(c,'Racha '+(b.racha||0),566,28,18,oro,120)
    suelta(c,0,192,196,58,124,296)
    sprite(c,'estampa-local-perro',0,0,360,120,140,292)
    for(const i of orden)if(preferidos.includes(i))sprite(c,'estampa-local-perro',0,capaDe[i]*120,360,120,140,292)
   },botones,{zonas:[[140,320,360,80,aderezos.length]]})
  }
  servir()
 }

 // ───────── La bodega ─────────
 const bodegueros=[['doña Chela','bodeguera'],['don Pancho','tendero'],['don Toño','abuelo'],['doña Mireya','cocinera']]
 function bodega(aviso=''){
  const b=estado(),fiado=b.fiado??={},cuenta=fiado[aqui()]??={turno:0,debe:0}
  const [quien,figura]=bodegueros[semilla(aqui())%4]
  const rotuloPuerta=portal()?.rotulo||''
  const nombre=/^(Bodega|Abasto)/.test(rotuloPuerta)?rotuloPuerta:'La bodega de '+quien
  const pendientes=[
   ['«Ayúdeme a bajar las cajas del camión, que la de arriba trae botellas. ¿Cuál guardamos donde el sol no pega?»',['Escobas','Queso fresco','Tapas de olla'],1],
   ['«Ponga la harina lejos del agua. ¿Dónde queda seca?»',['Repisa alta','Debajo del lavaplatos','En el patio'],0],
   ['«Faltan dos paquetes de harina. Hay un caminito de huellas blancas hasta el patio. ¿Dónde miramos?»',['En la calculadora','Detrás del mostrador','En la cesta del perro'],2]
  ]
  function fondo(c,t,gesto){
   lamina(c,'bodega',0,'local')
   rotulo(c,nombre.toUpperCase(),320,31,14,marfil,196)
   busto(c,figura,224,40,t,gesto)
   c.font='bold 11px monospace';c.textAlign='center';c.fillStyle=tinta
   c.fillText('FIADO',296,280,56)
   c.fillText(cuenta.turno<3?'sin ficha':'Debe '+cuenta.debe,296,298,56)
   c.fillText(cuenta.turno<3?cuenta.turno+' de 3':'Tope 48',358,280,56)
   if(cuenta.turno>=3&&!cuenta.debe)c.fillText('¡Al día!',358,298,56)
  }
  function tarea(){
   const [pedido,opciones,correcta]=pendientes[cuenta.turno]
   function elegir(i){
    if(i!==correcta){bodega('«Mire otra vez, no se afane». '+pedido);return}
    cuenta.turno++
    save()
    bodega(cuenta.turno===3?'«¡Firulais hizo cama con las bolsas! Gracias, ya le abrí ficha al grupo. Le fío hasta 48 cacaos».':'«¡Muy bien! Le guardé otro encarguito».')
   }
   estampa('Una mano en la bodega',pedido,(c,t)=>fondo(c,t,0),opciones.map((n,i)=>[n,()=>elegir(i)]),{volver:()=>bodega()})
  }
  function pedir(id){
   const o=COMERCIO.OBJETOS[id]
   if(o.precio+cuenta.debe>48){bodega('«No caben más cuentas en la hoja. Abóneme alguito, mi amor».');return}
   if(!COMERCIO.dar(s,id)){bodega('No cabe más en la mochila.');return}
   cuenta.debe+=o.precio
   save()
   bodega('«Le anoté '+o.n.toLowerCase()+'. Cuando vuelva por aquí, me paga».')
  }
  function pagar(){
   const n=Math.min(s.cacao,cuenta.debe)
   if(!n)return
   s.cacao-=n
   cuenta.debe-=n
   save()
   bodega('Abonó '+n+' cacaos.'+(cuenta.debe?' Le quedan '+cuenta.debe+'.':' ¡Cuenta saldada!'))
  }
  const tareas=['Recibir mercancía','Ordenar el almacén','Seguir el rastro']
  const botones=cuenta.turno<3?[[tareas[cuenta.turno],tarea]]:[...opcionesDeVenta(['papelon','arepa','tequenos'],pedir),['Abonar lo que pueda',pagar,!cuenta.debe||!s.cacao]]
  const registro=cuenta.turno<3?'Confianza · '+cuenta.turno+' de 3':'Fiado en '+ciudad().nombre+' · Debe '+cuenta.debe+' de 48 cacaos'
  const gesto=/No caben|otra vez|No cabe/.test(aviso)?2:/Gracias|saldada|Muy bien/.test(aviso)?1:0
  estampa(nombre,registro+'. '+(aviso||quien[0].toUpperCase()+quien.slice(1)+' · «Yo le entrego la mercancía y usted vuelve cuando pueda. Pero primero nos tenemos que conocer».'),
   (c,t)=>fondo(c,t,gesto),botones,{zonas:[[262,262,130,68,cuenta.turno<3?0:botones.length-1]]})
 }

 // ───────── Vendedores ambulantes ─────────
 // Cada uno con su carrito (estampa-local-carritos, en este mismo orden), su pregón y su figura.
 const pregones=[
  ['El raspadero','«¡Cepillao! De colita, de limón, con leche condensada por encima».','raspao',null,'abuelo','¡Cepillaaao!'],
  ['La chichera','«¡Chicha bien fría, de arroz, con canelita!»','chicha',null,'cocinera','¡Chiiicha!'],
  ['El cocotero','«¡Coco frío! Cuando se termine el agua, me lo trae y le saco la pulpa».','agua-coco',null,'pescador','¡Coco frío!'],
  ['La de los mangos','«¡Mango verde con sal! ¿Le echo un chorrito de limón?»','papelon-mango','Mango con sal','artesana','¡Mango con sal!'],
  ['El heladero','«¡Helados, paletas de coco y de parchita, para los chamos!»','conserva-coco','Paleta de coco','chofer','¡Heladooos!'],
  ['El de los dulces','«¡Obleas con arequipe! ¡Algodón de azúcar, rosado y azul!»','besitos','Oblea','tendero','¡Obleas!']
 ]
 function carroGrande(c,i,x,y){sprite(c,'estampa-local-carritos',i%3*240,Math.floor(i/3)*200,240,200,x,y)}
 // El recorrido es el tramo despejado más largo de cada acera; el carro no estorba el paso.
 const rutas=new WeakMap(),andanzas=new WeakMap()
 function puestos(l){
  if(rutas.has(l))return rutas.get(l)
  const fijos=new Set([...l.gente,...l.puertas,...l.carteles,...l.cofres,...l.recursos||[],l.parada,l.teleferico,l.entrada].filter(Boolean).map(p=>p.y*1000+p.x))
  const tramos=[]
  for(let y=2;y<l.h-1;y++){
   let n=0
   for(let x=1;x<l.w;x++){
    const libre=x<l.w-1&&l.rejilla[y][x]==='.'&&!fijos.has(y*1000+x)&&!(l.trafico||[]).some(v=>(v.eje==='x'?y:x)===v.fila)
      &&!(l.parcelas||[]).some(p=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h)
    if(libre){n++;continue}
    if(n>=2)tramos.push({x:x-n,y,n})
    n=0
   }
  }
  tramos.sort((a,b)=>b.n-a.n||dist(a,l.entrada)-dist(b,l.entrada))
  rutas.set(l,tramos)
  return tramos
 }
 function vendedor(){
  const p=semilla(aqui())%6
  return pregones[(p+dia()+Math.floor(s.clock%18/3))%pregones.length]
 }
 function puesto(l,t){
  if(!poblado(l)||night())return null
  const tramos=puestos(l)
  if(!tramos.length)return null
  const a=tramos[(dia()+(llueve()?1:0))%Math.min(3,tramos.length)],largo=a.n-1
  const v=andanzas.get(l)??{u:0,t,x:a.x}
  andanzas.set(l,v)
  // Si el grupo se acerca, el vendedor se detiene a atender.
  const atiende=s.lugar===l.id&&Math.abs(s.x-v.x)<=1&&Math.abs(s.y-a.y)<=1
  if(!atiende&&!motion.matches)v.u=(v.u+Math.min(2000,Math.max(0,t-v.t))/900)%(2*largo)
  v.t=t
  const u=v.u%(2*largo),p=u<largo?u:2*largo-u
  v.x=a.x+Math.round(p)
  return {x:v.x,y:a.y,pixel:a.x*32+Math.round(p*32),ida:u<largo}
 }
 function cosas(l){
  const q=puesto(l,now())
  if(!q||l.puertas.some(p=>Math.abs(p.x-q.x)+Math.abs(p.y-q.y)<2))return []
  return [{tipo:'ambulante',x:q.x,y:q.y,n:vendedor()[0],lejos:1}]
 }
 function ambulante(aviso=''){
  if(night()){arepera();return}
  const [nombre,texto,id,especial,figura,grito]=vendedor(),i=pregones.indexOf(vendedor())
  const acciones=opcionesDeVenta([id],item=>ambulante(comprar(item)))
  if(especial)acciones.unshift([especial+' · 6',()=>ambulante(aLaMesa(6,9))])
  if(nombre==='El de los dulces')acciones.push(['Algodón de azúcar · 5',()=>ambulante(aLaMesa(5,8))])
  if(nombre==='El heladero')acciones.push(['Paleta de parchita · 6',()=>ambulante(aLaMesa(6,9))])
  acciones.push(['Carrito de perros',carrito])
  estampa(nombre,aviso||texto+(llueve()?' «Hoy me puse donde hay techo».':''),(c,t)=>{
   lamina(c,'calle',0,'local')
   vecino(c,figura,196,340,t)
   carroGrande(c,i,220,170)
   // Los muchachos salen corriendo al oír el pregón.
   ;['nino','nina'].forEach((g,j)=>{
    const llega=Math.min(1,quieto(t)%9000/2600+j*.08)
    vecino(c,g,motion.matches?500+j*70:690+j*60-llega*(190-j*10),372+j*20,t,{anda:llega<1,fila:llega<1?1:0})
   })
   const salto=Math.floor(quieto(t)/500)%2*4
   suelta(c,0,108,134,26,186,46-salto)
   c.font='bold 17px monospace';c.textAlign='center';c.fillStyle=tinta
   c.fillText(grito,320,71-salto,240)
   if(i===4&&Math.floor(quieto(t)/250)%2)rotulo(c,'♪',460,150,24,oro,30)
  },acciones,{zonas:[[240,180,200,150,0]]})
 }
 function pintar(c,t){
  const l=plano()
  if(poblado(l)){
   const q=puesto(l,t)
   if(!q||!seVe(q.pixel,q.y*32))return
   const v=vendedor(),i=pregones.indexOf(v),dir=q.ida?1:-1,pie=q.y*32+30,cx=q.pixel+16
   const figurita=(id,x,fila,paso)=>{
    const hoja='anda-'+id
    pide(hoja)
    if(!ART[hoja])return
    bloque(c,x-9,pie-3,18,5,'#24143a55')
    c.drawImage(ART[hoja],32*(paso?Math.floor(quieto(t)/170)%4:0),40*fila,32,40,Math.round(x-16),pie-40,32,40)
   }
   pide('estampa-local-carritos')
   figurita(v[4],cx-dir*24,dir>0?2:1,!motion.matches)
   bloque(c,cx-22,pie-2,44,5,'#24143a55')
   if(ART['estampa-local-carritos'])c.drawImage(ART['estampa-local-carritos'],i*56,600,56,56,cx-28,pie-54,56,56)
   // Dos muchachos le corren detrás desde media cuadra.
   ;['nino','nina'].forEach((g,j)=>{
    const u=(quieto(t)/5200+j*.45)%1,lejos=Math.max(0,1-u*1.8)
    const x=cx-dir*(52+j*24+lejos*110)
    if(l.rejilla[q.y]?.[Math.floor(x/32)]==='.')figurita(g,x,dir>0?2:1,lejos>0||!motion.matches)
   })
   // De cerca ya sale su nombre: el pregón es para llamar de lejos.
   if(Math.floor(quieto(t)/1800)%3===0&&Math.abs(s.x-q.x)+Math.abs(s.y-q.y)>2){
    c.font='bold 10px monospace';c.textAlign='center'
    const ancho=v[5].length*6+10
    // Globo de esquinas mordidas, con su sombra por dentro y el pico hacia el carrito.
    const gx=Math.round(cx-ancho/2),gy=pie-74
    bloque(c,gx+2,gy,ancho-4,17,tinta);bloque(c,gx,gy+2,ancho,13,tinta);bloque(c,gx+1,gy+1,ancho-2,15,tinta)
    bloque(c,gx+2,gy+1,ancho-4,15,marfil);bloque(c,gx+1,gy+2,ancho-2,13,marfil);bloque(c,gx+2,gy+14,ancho-4,2,'#d8c094')
    for(let k=0;k<4;k++){bloque(c,cx-4+k,gy+16+k,8-k*2,1,tinta);if(k<3)bloque(c,cx-3+k,gy+15+k,6-k*2,1,'#d8c094')}
    c.fillStyle=tinta;c.fillText(v[5],cx,pie-61)
   }
   return
  }
  if(l.tipo!=='interior')return
  if(vivienda()){
   // Los retratos de la sala son de quienes viven en la casa.
   const {figuras,n}=familia()
   ;[figuras[0],figuras[1]||s.lider].forEach((id,k)=>{
    const x=(k?73:40)+n%4*32,[claro,hondo]=[['#9cc0d0','#6c90ac'],['#f4c484','#d08c58'],['#a4d4b0','#68a48c']][(n+k)%3],hoja='anda-'+id
    pide(hoja)
    bloque(c,x+13,9,2,2,'#f4d078');bloque(c,x+9,12,3,1,tinta);bloque(c,x+16,12,3,1,tinta);bloque(c,x+12,11,1,1,tinta);bloque(c,x+15,11,1,1,tinta)
    bloque(c,x+2,45,28,3,'#24143a55')
    bloque(c,x-1,13,30,32,tinta);bloque(c,x,14,28,30,madera);bloque(c,x,14,28,1,'#d89c5c');bloque(c,x,14,1,30,'#d89c5c');bloque(c,x,43,28,1,'#5a3426');bloque(c,x+27,14,1,30,'#5a3426')
    bloque(c,x+3,17,22,24,'#ffe9b7');bloque(c,x+3,17,22,1,'#c8a878');bloque(c,x+4,18,20,22,claro);bloque(c,x+4,32,20,8,hondo)
    for(let i=0;i<20;i+=2){bloque(c,x+4+i,30,1,1,hondo);bloque(c,x+5+i,31,1,1,hondo)}
    if(ART[hoja])c.drawImage(ART[hoja],6,2,20,22,x+4,18,20,22)
    bloque(c,x+20,19,2,1,'#ffffff90');bloque(c,x+18,20,2,1,'#ffffff90');bloque(c,x+16,21,2,1,'#ffffff90')
   })
  }
 }
 function hablar(v){
  const letrero=portal()?.rotulo||''
  if(!/^int-/.test(s.lugar)||!/Dulcería|Panadería/.test(letrero)||v.g.id!=='cocinera')return false
  // La atención de la antigua cocinera también restauraba al grupo.
  restore()
  panaderia(letrero.startsWith('Dulcería'))
  return true
 }
 function acciones(){
  if(!poblado(ciudad()))return []
  const l=s.lugar,n=portal()?.rotulo||''
  if(local())return [[n,()=>panaderia(n.startsWith('Dulcería'))]]
  if(l.startsWith('int-arepera')){
   if(/Heladería/.test(n))return []
   return night()?[['La barra de madrugada',()=>arepera()]]:[['Probar el plato regional',()=>restaurante()]]
  }
  if(/^int-(bodega|abasto)/.test(l))return [['Pedir fiado',()=>bodega()]]
  if(l.startsWith('int-posada'))return [['Escoger habitación',posada]]
  if(vivienda())return [['Conocer a la familia',casa]]
  if(!poblado())return []
  switch(aqui()){
   case 'caracas':return [['Subir al barrio',()=>estado().techo?azoteas():cerro()]]
   case 'maracaibo':return [['Visitar Santa Lucía',()=>santa()]]
   case 'coro':return [['Restaurar la casa de Mariela',()=>restaurar()]]
   case 'barquisimeto':return [['Panadería La Acemita',()=>panaderia()]]
   case 'valencia':return [[centroDe()[0],()=>comercial()]]
   default:return []
  }
 }
 function abrir(){
  const a=acciones()
  if(!poblado(ciudad())){
   RONDA.mostrar({titulo:'Casas, oficios y sabores',texto:'Vuelva a un poblado para visitar las familias y sus comercios. Hay una casona que restaurar en Coro, un barrio entre los cerros de Caracas y un partido en casa de Nena, en Maracaibo.'})
   return
  }
  if(!vivienda())a.push(['Casa de familia',casa])
  if(RONDA.domingo())a.push(['Almuerzo del domingo',domingo])
  if(!s.lugar.startsWith('int-posada'))a.push(['Posada · Habitaciones',posada])
  if(!/^int-(bodega|abasto)/.test(s.lugar))a.push(['Bodega · La libreta',()=>bodega()])
  if(['caracas','maracaibo','barquisimeto'].includes(aqui()))a.push([centroDe()[0],()=>comercial()])
  if(aqui()==='coro')a.push(['Dulcería coriana',()=>panaderia(true)])
  if(!a.some(([n])=>n.startsWith('Panadería')))a.push(['Panadería '+panaderiaDe()[0],()=>panaderia()])
  a.push(['Mesa regional · '+region(),()=>restaurante()],['Perros calientes · Trabajar',carrito])
  if(!night())a.push([vendedor()[0]+' · Ambulante',()=>ambulante()])
  a.push(['Arepera 24 horas',()=>arepera()])
  RONDA.mostrar({titulo:'Casas, oficios y sabores',subtitulo:ciudad().nombre+' · '+s.cacao+' cacaos',
   texto:'«'+saludos[region()]+'»'+(RONDA.domingo()?' Hoy se almuerza en familia.':'')+(estado().recado===2?' ¡De noche hay que devolverle la libreta al estudiante de la arepera!':''),
   acciones:a})
 }
 return {abrir,acciones,pintar,cosas,hablar,ambulante}
})()
