'use strict'
// Fase 08 · Propuesta 12: la carretera. Paradas entre ciudades (con fonda, perro y gente de paso), algo que hacer en cada
// una y tres parajes que no salen en el mapa, cada uno con su historia.
const CARRETERAS=(()=>{
 const mio_=()=>FASE8.de('carretera')
 const hoy=()=>FASE8.jornada()
 // El azar de la carretera cambia con cada jornada.
 const dado=(t,n)=>FASE8.azar(t+':'+hoy(),n)
 const PIEZAS=['bomba','fonda-llano','fonda-lara','fonda-andes','fonda-oriente','fonda-yaracuy','fonda-guayana','cachapas','frutas','cauchera','casita','monumento','mirador','senal','mesa','mangos','carro','camion']
 const HOJA='f8-carretera-paradas'
 const hecho=id=>mio_().hechos[id]===hoy()
 function premio(id,n,texto){const q=mio_();q.hechos[id]=hoy();q.veces++;COMERCIO.ganar(s,n);sound('win');avisar(texto+' (+'+n+' cacaos)');save();sync()}
 const gastar=n=>{if((s.cacao||0)<n){avisar('No alcanza: son '+n+' cacaos.');return false}s.cacao-=n;return true}
 const rodando=()=>typeof VEHICULOS!=='undefined'&&VEHICULOS.enMarcha()
 // ¿Tengo aquí mi vehículo (manejándolo o parqueado en este lugar)?
 function tengo(...tipos){const v=FASE8.de('vehiculos');return tipos.includes(v.tipo)&&(v.conduce||v.lugar===s.lugar)}

 // ───── Actividades de cada parada.
 function pasos(id,titulo,texto,correctos,revueltos,n,final,pintar){
  if(hecho(id)){avisar('Por hoy ya está hecho. Mañana habrá otro apurado.');return}
  let i=0,fallo=''
  const ver=()=>RONDA.mostrar({titulo,subtitulo:'Paso '+(i+1)+' de '+correctos.length,texto:fallo||texto,volver:null,pintar:(c,t)=>pintar(c,i,motion.matches?0:t||0),
   acciones:revueltos.map(k=>[correctos[k],()=>{
    if(k===i){i++;fallo='';sound('menu');if(i===correctos.length){RONDA.salir();premio(id,n,final);return}}
    else{fallo=k<i?'Eso ya está hecho.':'Todavía no: falta algo antes. Piense en qué se le caería encima.';sound('menu')}
    ver()
   },k<i])})
  ver()
 }
 const L=()=>FASE8.lapiz
 // Las láminas de los oficios (arte/f8-carretera-laminas.mjs) y sus piezas sueltas, todo a escala 2.
 const LAMINAS='f8-carretera-l-',SUELTAS='f8-carretera-piezas'
 const lamina=(c,n)=>L().lamina(c,LAMINAS+n)
 const RECORTE={rojo:[0,0,176,80],azul:[176,0,176,80],rueda:[0,80,44,80],gato:[94,80,50,80],calza:[144,80,32,80],mango:[180,80,34,42],verde:[220,80,34,42],humo0:[269,130,20,20],humo1:[283,111,26,26],humo2:[298,88,32,32],agua:[331,118,20,41],plataforma:[0,240,300,64]}
 const suelta=(c,n,x,y,k=2)=>{urge(SUELTAS);const im=ART[SUELTAS],[a,b,w,h]=RECORTE[n]||[(+n%3)*58+(+n>2?176:0),160,58,80];if(im)spr(c,im,a,b,w,h,Math.round(x),Math.round(y),k)}
 const sombra=(c,x,y,rx,ry)=>oval(c,x,y,rx,ry,'#1a113050')
 function caucho(){pasos('caucho','La cauchera de Chúo','«Cámbiele el caucho a ese carro y le pago. Pero en orden, que aquí ya se nos cayó uno encima».',
  ['Calzar las ruedas y poner el freno','Aflojar las tuercas en el piso','Levantar el carro con el gato','Sacar el caucho malo','Poner el bueno y apretar en cruz'],[2,4,0,3,1],30,'«¡Na’guará! Ni un tornillo sobrante».',
  (c,i)=>{lamina(c,'cauchera');const alza=i===3||i===4
   sombra(c,330,372,170,16);if(i>=4)suelta(c,'rueda',26,228)
   c.save();c.translate(426,372);if(alza)c.rotate(.07);c.translate(-426,-372)
   if(i<4){if(i<3){const im=ART[SUELTAS];if(im)c.drawImage(im,0,126,44,34,190,328,88,46)}else suelta(c,'rueda',190,216)}else if(i===5)suelta(c,'rueda',190,216)
   suelta(c,'rueda',382,216);suelta(c,'rojo',154,216);c.restore()
   if(i<5)suelta(c,'rueda',540,222);if(i>=1)suelta(c,'calza',458,218);if(alza)suelta(c,'gato',262,226)
   L().figura(c,'petrolero',i===4?150:96,392,2,false,3)})}
 function radiador(){pasos('radiador','El carro que hierve','El señor del carrito azul mira el humo con cara de entierro. «Chino, ¿usted sabe de esto?»',
  ['Orillarlo y apagar el motor','Esperar que el radiador enfríe','Abrir la tapa despacio, con un trapo','Echar el agua poco a poco','Prender y revisar que no gotee'],[3,0,4,2,1],25,'«Usted me salvó el viaje. ¡Qué Dios se lo pague, y yo también!».',
  (c,i,t)=>{lamina(c,'radiador');const y=i?232:262
   sombra(c,310,y+158,176,14);for(const x of [170,362])suelta(c,'rueda',x,y);suelta(c,'azul',134,y)
   for(let k=0;k<6-i*1.4;k++){const s=((t/2600+k/6)%1);c.globalAlpha=1-s;suelta(c,'humo'+Math.min(2,Math.floor(s*3)),398+Math.sin(k*2+s*5)*14,y+20-s*150);c.globalAlpha=1}
   if(i>=3)suelta(c,'agua',i===3?430:500,i===3?y-20:y+76);L().figura(c,'turista',560,406,1,false,3)})}
 // Tumbar mangos: se escoge, no se corre.
 function mangos(){
  if(hecho('mangos')){avisar('La mata quedó pelada por hoy. Mañana amanecen más.');return}
  const r=dado('mangos',997),M=Array.from({length:9},(_,i)=>({x:190+(i%3)*130+((r>>i)&1)*30,y:78+Math.floor(i/3)*56+((r>>(i+3))&1)*12,maduro:(i*5+r)%9<4,cae:false}))
  let n=0,falta=4,dice='Doña Coromoto: «Los amarillos, mijo. El verde déjelo, que da dolor de barriga».'
  const tumbar=i=>{const m=M[i];if(!m||m.cae)return;m.cae=true;if(m.maduro){n++;falta--;sound('menu');dice='¡Plof! Ese está dulcito. Faltan '+falta+'.'}else{sound('menu');dice='«¡Ese estaba verde, muchacho!»'}
   if(!falta){RONDA.salir();premio('mangos',20,'Llenaron el guacal de mangos');COMERCIO.dar(s,'arepa',1);return}ver()}
  const ver=()=>RONDA.mostrar({titulo:'La mata de mango',subtitulo:'Toque los maduros (o teclas 1 al 9)',texto:dice,volver:null,
   pintar:(c,t)=>{lamina(c,'mango');L().figura(c,'abuela',90,392,2,false,3)
    M.forEach((m,i)=>{const x=m.x-20,mece=motion.matches||m.cae?0:Math.sin((t||0)/700+i)*2,y=m.cae?318+(i%3)*18:m.y-46;if(m.cae)sombra(c,m.x,y+74,20,6);suelta(c,m.maduro?'mango':'verde',x+mece,y);if(!m.cae)L().letra(c,i+1,m.x+mece,m.y+8,{tam:15,lado:'center'})})},
   tocar:(x,y)=>{const i=M.findIndex(m=>!m.cae&&Math.hypot(x-m.x,y-m.y)<34);if(i>=0)tumbar(i)},tecla:k=>{if(k>='1'&&k<='9'){tumbar(+k-1);return true}return false},
   acciones:[['Dejar la mata quieta',()=>RONDA.salir()]]})
  ver()
 }
 // Contar los kilómetros con el camionero.
 function kilometros(){
  if(hecho('km')){avisar('Goyito ya echó sus cuentas hoy. «Mañana le pongo otra».');return}
  const a=40+dado('km-a',9)*7,b=12+dado('km-b',6)*4,v=60,preg=[
   {t:'«Voy en el kilómetro '+a+' y la carga la entrego en el '+(a+b*5)+'. ¿Cuánto me falta, compai?»',r:b*5,u:' km'},
   {t:'«A '+v+' por hora, sin parar ni pa’ un café… ¿cuántos minutos son esos '+b*5+' kilómetros?»',r:b*5,u:' minutos'},
   {t:'«El camión se traga un litro cada 4 kilómetros. ¿Cuántos litros pa’ los '+b*4+' que hay de aquí al puerto?»',r:b,u:' litros'}]
  let i=0,dice=''
  const ver=()=>{const p=preg[i];RONDA.mostrar({titulo:'Las cuentas de Goyito',subtitulo:'Pregunta '+(i+1)+' de 3',texto:dice+p.t,volver:null,
   pintar:c=>{lamina(c,'via');sombra(c,380,352,150,12);L().celda(c,HOJA,1,4,160,128,216,110,2);L().figura(c,'chofer',176,404,0,false,3)
    L().caja(c,54,196,76,112,'#21192b');L().caja(c,58,200,68,104,'#f4f0e4');L().caja(c,58,200,68,26,'#2f6a4a');L().caja(c,58,200,5,104,'#ffffff');L().caja(c,120,226,6,78,'#c8c0b0');L().letra(c,'KM',92,220,{lado:'center',borde:null});L().letra(c,a+i*b,92,274,{tam:28,lado:'center',color:'#2a2430',borde:null})},
   acciones:[p.r+b,p.r,p.r-Math.ceil(b/2)].sort((x,y)=>(x*7+i)%11-(y*7+i)%11).map(o=>[o+p.u,()=>{if(o!==p.r){dice='«Na’ guará… no. Cuente con calma, con los dedos si hace falta». ';sound('menu');ver();return}sound('menu');dice='«¡Esa es!» ';if(++i===3){RONDA.salir();premio('km',30,'«Usted sirve pa’ avance de camión, mijo»');return}ver()}])})}
  ver()
 }
 // El guacal: que la curiara del camión pese igual a los dos lados.
 function guacal(){
  if(hecho('guacal')){avisar('La carga ya va pareja. «Vuelva mañana».');return}
  const C=[['casabe',2],['merey',3],['ocumo',5],['ají',1],['plátano',4],['cacao',3]],lado=C.map(()=>0)
  const peso=l=>C.reduce((n,[,p],i)=>n+(lado[i]===l?p:0),0)
  // Dónde va cada guacal (108×64 en pantalla): en el piso, o apilado de a tres a cada lado de la plataforma.
  const sitio=()=>{const pos=[0,0,0];return C.map((_,i)=>{const l=lado[i],k=pos[l]++;return l?{x:(l===1?24:322)+(k%3)*98,y:154-Math.floor(k/3)*66}:{x:2+i*106,y:346}})}
  const ver=dice=>RONDA.mostrar({titulo:'La carga de Don Belisario',subtitulo:'Toque cada guacal para pasarlo: izquierda, derecha o piso',texto:dice||'«Los seis arriba y los dos lados iguales, o en la primera curva quedamos regados».',volver:null,
   pintar:c=>{lamina(c,'carga');const d=Math.max(-3,Math.min(3,peso(2)-peso(1)));sombra(c,320,316,290,12)
    c.save();c.translate(320,314);c.rotate(d*.008);c.translate(-320,-314);suelta(c,'plataforma',20,192);const S=sitio(),pon=(l)=>S.forEach(({x,y},i)=>{if(!!lado[i]!==l)return;suelta(c,i,x,y-90);L().letra(c,C[i][0],x+54,y+22,{tam:15,lado:'center'});L().letra(c,C[i][1]+' kg',x+54,y+44,{tam:15,lado:'center'})})
    pon(true);c.restore();pon(false)
    L().letra(c,'Izquierda: '+peso(1)+' kg',150,34,{lado:'center'});L().letra(c,'Derecha: '+peso(2)+' kg',490,34,{lado:'center'})},
   tocar:(x,y)=>{const i=sitio().findIndex(q=>x>=q.x&&x<=q.x+106&&y>=q.y-16&&y<=q.y+66);if(i>=0)mueve(i)},
   tecla:k=>{if(k>='1'&&k<='6'){mueve(+k-1);return true}return false},
   acciones:[...C.map(([n,p],i)=>[n+' ('+p+'): '+['en el piso','izquierda','derecha'][lado[i]],()=>mueve(i)]),['Dejarlo así',()=>RONDA.salir()]]})
  const mueve=i=>{lado[i]=(lado[i]+1)%3;sound('menu');if(!peso(0)&&peso(1)===peso(2)){RONDA.salir();premio('guacal',30,'«Parejito. Con esa mano usted llega a Santa Elena»');return}ver()}
  ver()
 }
 // A quién dar la cola.
 const COLAS=[
  {n:'Doña Berta y su gallina',d:'«Voy pa’l hato de mi comadre, camarita. La gallina no paga pasaje».',g:'«La gallina puso un huevo en el asiento. Considérelo propina».',p:15},
  {n:'El arpista Lisandro',d:'«Tengo parranda a las seis y el arpa no cabe en ninguna parte».',g:'Tocó un pajarillo todo el camino. Nadie quiso que llegaran.',p:20},
  {n:'El maestro Ovidio',d:'«Treinta muchachos me esperan. Si no llego, hoy no hay clase».',g:'«Treinta muchachos le dan las gracias. Veintinueve: uno quería asueto».',p:25},
  {n:'Un becerrero con fiebre',d:'«Cuñao, ando maluco. El ambulatorio queda lejísimo a pie».',g:'Lo dejaron en el ambulatorio. Mandó queso con un primo.',p:25},
  {n:'La vendedora de catalinas',d:'«Si me dejan en el cruce vendo todo antes de que se pongan duras».',g:'Repartió catalinas por el pasaje. Quedaron cuatro, felices.',p:10},
  {n:'Un turista perdido',d:'«¿Falta mucho para la playa?» Está en pleno Llano.',g:'Lo dejaron mirando garzas. Dice que es mejor que la playa.',p:15}]
 function cola(){
  if(hecho('cola')){avisar('Ya no queda nadie en la orilla. Mañana habrá otros.');return}
  const r=dado('cola',6),gente=[0,2,3].map(k=>COLAS[(r+k)%6]),propio=tengo('camioneta','pickup'),cupo=propio?tengo('camioneta')?2:2:1,van=[]
  const ver=()=>RONDA.mostrar({titulo:'¿A quién le damos la cola?',subtitulo:propio?'En su carro caben '+cupo:'Goyito, el camionero, tiene un solo puesto',texto:gente.map(g=>g.n+': '+g.d).join('  '),volver:null,
   pintar:c=>{lamina(c,'via');if(!propio){sombra(c,490,352,150,12);L().celda(c,HOJA,1,4,160,128,326,110,2)}
    gente.forEach((g,i)=>{if(van.includes(g))return;const x=propio?130+i*190:70+i*112;L().figura(c,['abuela','arpista','abuelo','llanero','bodeguera','turista'][COLAS.indexOf(g)],x,404,0,false,3);L().letra(c,i+1,x,276,{tam:20,lado:'center'})})},
   acciones:[...gente.map(g=>['Súbase, '+g.n,()=>{van.push(g);sound('puerta');if(van.length<cupo){ver();return}fin()},van.includes(g)]),['Hoy no se puede',()=>RONDA.salir()]]})
  const fin=()=>{const q=mio_();q.colas+=van.length;RONDA.salir();premio('cola',van.reduce((n,g)=>n+g.p,0),van.map(g=>g.g).join(' '))}
  ver()
 }
 // Cachapas al gusto de cada quien: hay que oírlo bien.
 function cachapas(){
  if(hecho('cachapas')){avisar('Se acabó el maíz por hoy.');return}
  const P=[['«Con queso de mano, y sin nada de cochino, que hice una promesa».',0],['«Con todo lo que tenga, que vengo de manejar desde anoche».',2],['«La mía solita, con su mantequillita. Estoy a dieta… hasta la segunda».',1],['«Cochino frito, pero el queso me cae mal».',3]]
  const R=['Cachapa con queso de mano','Cachapa con mantequilla','Cachapa con queso y cochino','Cachapa con cochino, sin queso'],orden=[0,1,2,3].map(i=>P[(i+dado('cachapa',4))%4]).slice(0,3)
  let i=0,dice=''
  const ver=()=>RONDA.mostrar({titulo:'El budare de Misia Charo',subtitulo:'Pedido '+(i+1)+' de 3',texto:dice+orden[i][0],volver:null,
   pintar:(c,t)=>{lamina(c,'budare');if(!motion.matches)for(let k=0;k<5;k++){const s=((t||0)/3200+k/5)%1;c.globalAlpha=.55*(1-s);oval(c,250+k*36+Math.sin(s*6+k)*8,280-s*110,7+s*12,5+s*9,'#fff8ec');c.globalAlpha=1}
    L().figura(c,'cocinera',590,408,1,false,3);L().figura(c,['chofer','llanero','turista','motorizado'][P.indexOf(orden[i])],54,408,2,false,3)},
   acciones:R.map((n,k)=>[n,()=>{if(k!==orden[i][1]){dice='«Eso no fue lo que dije, corazón». ';sound('menu');ver();return}sound('menu');dice='«¡Gloria!» ';if(++i===3){RONDA.salir();premio('cachapas',25,'Tres clientes contentos y uno chupándose los dedos');return}ver()}])})
  ver()
 }
 // La bomba: tanque lleno, vidrios limpios y fletes.
 function bomba(){
  const q=mio_(),ops=[]
  if(q.flete)ops.push({n:'Entregar los guacales de la frutería',f:()=>{if(!tengo('pickup','camioneta')){avisar('Los guacales quedaron en la camioneta. Tráigala hasta la bomba.');return}q.flete=false;premio('flete',35,'Guacales entregados sin un mango magullado')}})
  if(tengo('moto','pickup','camioneta','todoterreno'))ops.push({n:'Llenar el tanque · 5 cacaos (anda más alegre hoy)',f:()=>{if(!gastar(5))return;VEHICULOS.llenar();sound('win');avisar('«Full. Hoy esa máquina va que vuela».');save();sync()}})
  ops.push({n:'Limpiar parabrisas un rato',f:()=>hecho('vidrios')?avisar('No queda un vidrio sucio en la carretera.'):premio('vidrios',10,'«Quedó que provoca chocarlo de puro brillante»')})
  ops.push({n:'Preguntar por el camino',f:()=>say('1:Pa’ allá, Maracay; pa’ allá, los morros. Pa’ los lados no pregunte: puro monte.|0:Aunque hay gente viviendo donde el mapa no dice nada. Busque tablas pintadas.','chofer','Bombero Yonder')})
  ops.push({n:'Seguir viaje',f:()=>{}});MENU.abrir('Bomba La Encrucijada',ops)
 }
 function fruteria(){
  const q=mio_(),ops=[{n:'Tumbar mangos',f:mangos}]
  if(tengo('pickup','camioneta')&&!q.flete&&hecho('flete'))ops.push({n:'«Por hoy ya salió todo. Mañana hay más guacales»',f:()=>avisar('«Vuelva mañana, que esta noche cargan».')})
  else if(tengo('pickup','camioneta'))ops.push({n:q.flete?'Ya lleva los guacales: entréguelos en la bomba de Aragua':'Cargar un flete para la bomba de Aragua',f:()=>{if(!q.flete){q.flete=true;sound('menu');avisar('Guacales arriba. La bomba está en la carretera de Aragua.');save()}}})
  else ops.push({n:'«Con una pick-up o camioneta le doy un flete»',f:()=>avisar('«Aquí se la pasan buscando quien cargue. Traiga con qué».')})
  ops.push({n:'Comprar fruta · 6 cacaos',f:()=>{if(!gastar(6))return;COMERCIO.dar(s,'arepa',1);sound('win');avisar('Cambur, mango y una arepa de ñapa.');save();sync()}},{n:'Seguir viaje',f:()=>{}})
  MENU.abrir('Frutas de Doña Coromoto',ops)
 }
 function mirador(){
  if(hecho('mirador')){say('0:Los morros siguen donde mismo. Eso tienen: paciencia.','abuelo','Don Eustaquio');return}
  const ver=dice=>RONDA.mostrar({titulo:'El mirador de los Morros',subtitulo:'Don Eustaquio presta el catalejo',texto:dice||'«Si me dice qué es aquello que brilla y se mueve despacio allá abajo, le regalo algo».',volver:null,
   pintar:(c,t)=>{lamina(c,'mirador');const im=ART[LAMINAS+'mirador'],X=440,Y=196,R=128
    if(im){c.save();c.beginPath();c.arc(X,Y,R,0,7);c.clip();c.imageSmoothingEnabled=false;c.drawImage(im,194,136,44,44,X-R,Y-R,R*2,R*2)
     for(let k=0;k<9;k++){const b=motion.matches?1:Math.sin((t||0)/260+k*2.1);if(b>.2){const x=X-104+k*26,y=Y+44+Math.sin((194+(x-X+R)/5.8)/13)*36+(k%3)*7;L().caja(c,x-5*b,y,10*b,2,'#fff');L().caja(c,x-1,y-5*b,2,10*b,'#fff')}}c.restore()}
    c.lineWidth=20;c.strokeStyle='#21192b';c.beginPath();c.arc(X,Y,R+4,0,7);c.stroke();c.lineWidth=10;c.strokeStyle='#8a6a3a';c.beginPath();c.arc(X,Y,R+4,0,7);c.stroke();c.lineWidth=3;c.strokeStyle='#e8c878';c.beginPath();c.arc(X,Y,R+7,3.4,5.2);c.stroke()
    L().figura(c,'abuelo',120,410,2,false,3)},
   acciones:[['La candela de una quema',()=>ver('«No hay humo, muchacho. Mire bien».')],['Un caño con el sol encima',()=>{RONDA.salir();premio('mirador',20,'«Ese es. De chiquito yo me bañaba ahí, con babas y todo»')}],['Una carretera recién pintada',()=>ver('«¿Recién pintada? Usted es optimista».')],['Volver',()=>RONDA.salir()]]})
  ver()
 }
 function monumento(){
  MENU.abrir('El obelisco del camino',[
   {n:'Leer la placa',f:()=>RONDA.mostrar({titulo:'La placa',subtitulo:'Bronce, con excrementos de paloma',texto:'«A los que abrieron este camino a pico, y a las mujeres que les llevaron la comida. Ellas no salen en la foto porque estaban cocinando».',volver:null,acciones:[['Cerrar',()=>RONDA.salir()]]})},
   {n:'Dejar una piedra en el montón',f:()=>{if(hecho('piedra'))avisar('Con una piedra al día basta.');else{premio('piedra',10,'Dejó su piedra. Debajo había cacao de otro viajero')}}},
   {n:'Seguir viaje',f:()=>{}}])
 }

 // ───── Las paradas: dónde van, qué se ve y quién atiende. El sitio exacto se busca solo en el mapa de la ruta.
 const PARADAS=[
  {id:'fonda-llano',ruta:'ruta-llano',x:.7,pieza:'fonda-llano',nombre:'La Fonda de Ña Pastora',fonda:'f8-carretera-fonda-llano',mesa:true,host:{id:'chofer',nombre:'Goyito, camionero',n:'La cola de Goyito',f:cola}},
  {id:'bomba',ruta:'ruta-aragua',x:.35,pieza:'bomba',nombre:'Bomba La Encrucijada',host:{id:'motorizado',nombre:'Bombero Yonder',n:'La bomba',f:bomba}},
  {id:'cachapas',ruta:'ruta-aragua',x:.75,pieza:'cachapas',nombre:'Cachapas de Misia Charo',mesa:true,host:{id:'cocinera',nombre:'Misia Charo',n:'Ayudar en el budare',f:cachapas}},
  {id:'fonda-yaracuy',ruta:'ruta-yaracuy',x:.3,pieza:'fonda-yaracuy',nombre:'Cachapas La Yaracuyana',fonda:'f8-carretera-fonda-yaracuy',mesa:true},
  {id:'mangos',ruta:'ruta-yaracuy',x:.7,pieza:'mangos',nombre:'La mata de mango',puesto:'frutas',host:{id:'abuela',nombre:'Doña Coromoto',n:'Frutas y mangos',f:fruteria}},
  {id:'fonda-lara',ruta:'ruta-semiarido',x:.45,pieza:'fonda-lara',nombre:'El Chivo Alegre',fonda:'f8-carretera-fonda-lara',mesa:true},
  {id:'cauchera',ruta:'ruta-semiarido',x:.8,pieza:'cauchera',nombre:'La cauchera de Chúo',host:{id:'petrolero',nombre:'Chúo, cauchero',n:'Cambiar un caucho',f:()=>cauchero()}},
  {id:'fonda-andes',ruta:'ruta-paramo',x:.2,y:.7,pieza:'fonda-andes',nombre:'La Posada del Frailejón',fonda:'f8-carretera-fonda-andes',mesa:true},
  {id:'radiador',ruta:'ruta-paramo',x:.3,y:.3,pieza:'carro',nombre:'El carrito recalentado',host:{id:'turista',nombre:'El señor del carrito',n:'Echar una mano',f:radiador}},
  {id:'fonda-oriente',ruta:'ruta-oriente',x:.45,pieza:'fonda-oriente',nombre:'La Sazón de Cheo',fonda:'f8-carretera-fonda-oriente',mesa:true},
  {id:'camion',ruta:'ruta-oriente',x:.8,pieza:'camion',nombre:'El camión de Goyito',host:{id:'chofer',nombre:'Goyito, camionero',n:'Contar kilómetros',f:kilometros}},
  {id:'fonda-guayana',ruta:'ruta-guayana',x:.4,y:.3,pieza:'fonda-guayana',nombre:'El Caney de Guayana',fonda:'f8-carretera-fonda-guayana',mesa:true,host:{id:'abuelo',nombre:'Don Belisario',n:'Acomodar la carga',f:guacal}},
  {id:'mirador',ruta:'ruta-morros',x:.5,y:.3,pieza:'mirador',nombre:'Mirador de los Morros',host:{id:'abuelo',nombre:'Don Eustaquio',n:'Mirar con el catalejo',f:mirador}},
  {id:'casa-sola',ruta:'ruta-morros',x:.3,y:.75,pieza:'casita',nombre:'La casa de la orilla',puerta:'int-humilde',host:{id:'llanera',nombre:'Señora Yajaira',n:'Saludar',f:()=>say('1:Pase, mi amor, que aquí el café no se le niega a nadie.|0:Yo vivo sola en la orilla y me sé la vida de todos los carros que pasan.','llanera','Señora Yajaira')}},
  {id:'monumento',ruta:'ruta-falcon',x:.7,pieza:'monumento',nombre:'El obelisco del camino',cosa:monumento}
 ]
 // Desvíos: tablas pintadas a mano (y trochas de rústico) hacia donde el mapa no dice nada.
 const DESVIOS=[
  {id:'totumo',ruta:'ruta-llano',x:.25,a:'f8-carretera-totumo',n:'Tabla pintada: «EL TOTUMO»'},
  {id:'neblinosa',ruta:'ruta-paramo',x:.8,y:.55,a:'f8-carretera-neblinosa',n:'Tabla pintada: «LA NEBLINOSA»'},
  {id:'salinas',ruta:'ruta-semiarido',x:.15,a:'f8-carretera-salinas',n:'Trocha: «SALINAS»',rustico:true},
  {id:'danta',ruta:'ruta-guayana',x:.6,y:.75,a:'f8-vehiculos-danta',n:'Trocha: «PASO DE LA DANTA»',rustico:true},
  {id:'laguna',ruta:'ruta-paramo',x:.5,y:.1,a:'f8-vehiculos-laguna',n:'Trocha: «LAGUNA CALLADA»',rustico:true}
 ]
 function cauchero(){
  const q=mio_()
  MENU.abrir('La cauchera de Chúo',[{n:'Cambiar un caucho',f:caucho},
   {n:q.totumo===1?'Pedir goma para la correa del molino · 8 cacaos':'Comprar un retazo de goma · 8 cacaos',f:()=>{if(q.totumo!==1){avisar('«¿Y eso pa’ qué? Vuelva cuando sepa pa’ qué la quiere».');return}if(!gastar(8))return;q.totumo=2;sound('win');avisar('«Lleve: banda de caucho de camión. Eso no se rompe ni con rabia».');save();sync()}},
   {n:'Seguir viaje',f:()=>{}}])
 }

 // ───── Buscar sitio: un rectángulo de suelo libre con borde libre alrededor, así nada queda cortado.
 const sitios=new Map()
 function plan(l){
  if(!sitios.has(l.id)){
   const m=new Map(),ocupado=new Set([...(l.gente||[]),...(l.carteles||[]),...(l.cofres||[]),...(l.puertas||[]),...(l.recursos||[]),...(l.secretos||[]),...(l.entrada?[l.entrada]:[]),...(l.parada?[l.parada]:[])].map(q=>q.y*1000+q.x)),puestos=[]
   const cabe=(x,y,w,h)=>{if(x<1||y<1||x+w>=l.w-1||y+h>=l.h-1)return false;for(let j=-1;j<=h;j++)for(let i=-1;i<=w;i++){const c=l.rejilla[y+j][x+i],dentro=i>=0&&j>=0&&i<w&&j<h;if(!(dentro?'.g':'.+eg').includes(c)||ocupado.has((y+j)*1000+x+i))return false}
    return !puestos.some(p=>x<p.x+p.w+1&&x+w+1>p.x&&y<p.y+p.h+1&&y+h+1>p.y)}
   const poner=(k,o,w,h)=>{const px_=o.x*l.w,py_=(o.y??.5)*l.h;let mejor=null,nota=1e9;for(let y=1;y<l.h-h;y++)for(let x=1;x<l.w-w;x++){const d=Math.hypot(x-px_,y-py_);if(d<nota&&cabe(x,y,w,h)){nota=d;mejor={x,y,w,h}}}if(mejor){m.set(k,mejor);puestos.push(mejor)}}
   for(const p of PARADAS)if(p.ruta===l.id)poner(p.id,p,4,3)
   for(const p of DESVIOS)if(p.ruta===l.id)poner('d-'+p.id,p,2,2)
   sitios.set(l.id,m)
  }
  return sitios.get(l.id)
 }
 // Lo que ocupa cada parada: dos filas de construcción, la mesa y quien atiende.
 function tapa(l){
  if(l.id.startsWith('f8-carretera-fonda'))return [[2,4],...viajeros(l).map(v=>[v.x,v.y])]
  if(l.tipo==='paraje')return historiaTapa(l)
  const r=[];const m=plan(l)
  for(const p of PARADAS){const q=m.get(p.id);if(!q)continue
   for(let i=0;i<q.w;i++)for(let j=0;j<2;j++)r.push([q.x+i,q.y+j])
   if(p.mesa)r.push([q.x+2,q.y+2],[q.x+3,q.y+2])
   if(p.host)r.push([q.x,q.y+2])
  }
  for(const d of DESVIOS){const q=m.get('d-'+d.id);if(q)r.push([q.x,q.y],[q.x+1,q.y])}
  return r
 }
 const cosa=(x,y,n,usar,id)=>({tipo:'sitio',x,y,n,id,o:{usar}})
 function entrar(p){
  const l=LUGARES[p.fonda];FASE8.pasar(p.fonda,[l.entrada.x,l.entrada.y],p.nombre)
 }
 function desviar(d){
  if(d.rustico){
   const v=FASE8.de('vehiculos'),cerca=v.tipo==='todoterreno'&&!v.conduce&&v.lugar===s.lugar&&Math.hypot(v.x-mio().x,v.y-mio().y)<260
   if(VEHICULOS.tipo()==='todoterreno'){if(!VEHICULOS.bajar(true))return}
   else if(!cerca){say('3:El camino se vuelve pura zanja y barro hasta la rodilla. A pie no se pasa.|0:Con un rústico sí. Se consiguen en Mérida, en Elorza o en Tucupita.',s.lider,'');return}
  }
  const l=LUGARES[d.a];mio_().visto[d.id]=true;FASE8.pasar(d.a,[l.entrada.x,l.entrada.y],l.nombre);save()
 }
 function cosasRuta(l){
  const m=plan(l),r=[]
  for(const p of PARADAS){const q=m.get(p.id);if(!q)continue
   if(p.fonda)r.push(cosa(q.x+1,q.y+1,p.nombre+' (entrar)',()=>entrar(p),p.id))
   if(p.puerta)r.push(cosa(q.x+1,q.y+1,p.nombre,()=>FASE8.pasar(p.puerta,[LUGARES[p.puerta]?.entrada?.x??7,LUGARES[p.puerta]?.entrada?.y??9],p.nombre),p.id+'-casa'))
   if(p.cosa)r.push(cosa(q.x+1,q.y+1,p.nombre,p.cosa,p.id))
   if(p.puesto)r.push(cosa(q.x+3,q.y+1,p.nombre,p.host.f,p.id+'-puesto'))
   if(p.host)r.push(cosa(q.x,q.y+2,p.host.n,p.host.f,p.id+'-host'))
   for(const v of paso(p,q))r.push(cosa(v.x,v.y,'Hablar',()=>say(v.dice,v.id,v.nombre),p.id+'-paso'))
  }
  for(const d of DESVIOS){const q=m.get('d-'+d.id);if(q)r.push(cosa(q.x,q.y,d.n,()=>desviar(d),d.id),cosa(q.x+1,q.y,d.n,()=>desviar(d),d.id))}
  return r
 }
 // Gente de paso: cambia cada jornada.
 const DE_PASO=[
  {id:'turista',nombre:'Mochilero',dice:'1:Voy a Venezuela entera a pie y en cola. Llevo tres meses y sigo en el mismo estado.'},
  {id:'chofer',nombre:'Autobusero',dice:'0:Quince minutos de parada, señores. Que son cuarenta y todos lo sabemos.'},
  {id:'llanero',nombre:'Arriero',dice:'0:Camarita, yo no paro por hambre: paro porque la mula se declara en huelga.'},
  {id:'bodeguera',nombre:'Vendedora de paso',dice:'1:Llevo papelón, ajonjolí y un chisme fresco de Barquisimeto. ¿Cuál quiere primero?'},
  {id:'gaitero',nombre:'Gaitero',dice:'1:¡Mirá! Vos no sabéis lo que es viajar con un furro. Ocupa puesto y no paga.'},
  {id:'andina',nombre:'Señora con encargos',dice:'0:A la orden. Llevo fresas, una ruana y una carta que no es mía.'},
  {id:'pescador',nombre:'Pescador',dice:'0:Mijo, voy tierra adentro a ver a mi hija. Huelo a sardina, dispense.'},
  {id:'estudiante',nombre:'Estudiante',dice:'3:Tengo examen mañana y el autobús se quedó sin frenos ayer. O sea, voy tarde.'}]
 function paso(p,q){
  if(!p.mesa)return []
  const n=dado('paso-'+p.id,8)
  return [{...DE_PASO[n],x:q.x+4,y:q.y+2},...(hoy()%2?[{...DE_PASO[(n+3)%8],x:q.x+4,y:q.y+3}]:[])].filter(v=>v.x<plano().w-1)
 }
 const figura=(x,y,dibuja,ancho=20)=>({x,y,ancho,figura:dibuja,dibuja(){oval(ctx,x,y-1,11,4,'#1a113050');dibuja()}})
 const persona=(id,i,j,dir=0)=>{const x=i*T+16,y=pies(j)-1;return figura(x,y,()=>{pide('anda-'+id);person(id,x,y,dir,0,false)})}
 function pieza(n,cx,y,alto=true){
  const k=PIEZAS.indexOf(n),f=()=>{urge(HOJA);const im=ART[HOJA];if(im)spr(ctx,im,(k%4)*160,Math.floor(k/4)*128,160,128,Math.round(cx-80),Math.round(y-124))}
  return {x:cx,y:alto?y-4:y,ancho:n==='senal'||n==='mesa'?80:150,figura:f,dibuja:f}
 }
 function figurasRuta(l){
  const m=plan(l),r=[]
  for(const p of PARADAS){const q=m.get(p.id);if(!q||!seVe((q.x+2)*T,(q.y+2)*T,200))continue
   const base=(q.y+2)*T
   r.push(pieza(p.pieza,(q.x+2)*T,base))
   if(p.puesto)r.push(pieza(p.puesto,(q.x+3)*T+8,base+6))
   if(p.mesa)r.push(pieza('mesa',(q.x+3)*T,(q.y+3)*T-4,false))
   if(p.host)r.push(persona(p.host.id,q.x,q.y+2))
   for(const v of paso(p,q))r.push(persona(v.id,v.x,v.y,v.x>q.x+3?1:3))
  }
  for(const d of DESVIOS){const q=m.get('d-'+d.id);if(q&&seVe((q.x+1)*T,q.y*T,120))r.push(pieza('senal',(q.x+1)*T,(q.y+1)*T-2))}
  return r
 }

 // De noche, cada parada prende sus ventanas (o su bombillo) y se ve desde lejos.
 const CON_LUZ={bomba:[[-28,-60],[20,-60]],cachapas:[[0,-40]],frutas:[[0,-40]],mirador:[]}
 function luces(l,f){
  if(l.tipo!=='ruta'||!(f>.05))return
  const m=plan(l)
  for(const p of PARADAS){const q=m.get(p.id);if(!q||!seVe((q.x+2)*T,(q.y+2)*T,200))continue
   const cx=(q.x+2)*T,y=(q.y+2)*T,puntos=/^fonda|casita|cauchera/.test(p.pieza)?p.pieza==='cauchera'?[[-41,-21],[25,-21]]:[[-52,-21],[7,-21],[43,-21]]:CON_LUZ[p.pieza]||[]
   for(const [a,b] of puntos){if(CON_LUZ[p.pieza]){halo(cx+a,y+b,2.6,f*.8);continue}
    ctx.globalAlpha=Math.min(1,f*.9);for(const i of [-1,1]){box(cx+a+i*5-4,y+b-6,8,13,'#ffd87a');box(cx+a+i*5-4,y+b-6,8,3,'#fff0b8')}ctx.globalAlpha=1;halo(cx+a,y+b+4,1.5,f*.6)}
  }
 }

 // ───── Dentro de la fonda: cocinera, viajeros, conversaciones ajenas y música.
 const FONDAS={
  llano:{cocina:'Ña Pastora',cara:'llanera',saludo:'1:¡Ah malaya, qué caras de hambre! Siéntense, camaritas, que la vara ya está dorando.',platos:[['Ternera en vara con yuca',14],['Queso de mano con arepa',8]],son:[392,440,494,587,494,440],charla:[['Ese río creció anoche.','No creció: se mudó.'],['Yo vi al Silbón en la curva.','Lo que vio fue a mi compadre, que silba feo.']]},
  lara:{cocina:'Don Chepo',cara:'chivero',saludo:'1:¡Na’guará de gentío! Pasen, que el mondongo de chivo no espera a nadie, ¿oyó?',platos:[['Mondongo de chivo',12],['Suero con arepa pelada',7]],son:[330,392,440,392,330,294],charla:[['Ah mundo, con este calor.','Calor no: es el sol, que le tiene cariño.'],['Mi chivo se comió la factura.','Entonces no debe nada.']]},
  andes:{cocina:'Doña Trina',cara:'andina',saludo:'0:Siga, siga, que viene entumido. A la orden: la pisca cura hasta el despecho.',platos:[['Pisca andina',10],['Arepa de trigo con cuajada',7]],son:[523,494,440,392,440,494],charla:[['¿Sí o qué, que hiela esta noche?','Si no hiela, me devuelve la cobija.'],['Subí en mula.','¿Y la mula qué opina?']]},
  oriente:{cocina:'Cheo',cara:'pescador',saludo:'1:¡Mijo! Llegaron en buena hora: el pargo está que habla y el casabe lo acompaña.',platos:[['Pargo frito con tostones',15],['Sancocho de pescado',11]],son:[440,554,659,554,494,440],charla:[['Ese pescado era así de grande.','Ayer era la mitad. Crece solo.'],['’Tá bueno el picante.','Está llorando usted.']]},
  yaracuy:{cocina:'La Yaracuyana',cara:'cocinera',saludo:'1:Cachapa caliente, mi amor. Al que la deje enfriar lo pongo a fregar.',platos:[['Cachapa con queso de mano',9],['Cachapa con cochino',13]],son:[392,494,587,659,587,494],charla:[['El maíz de este año salió dulce.','Será que le hablan bonito.'],['¿Se comió tres?','Dos y media. La otra media se hizo sola.']]},
  guayana:{cocina:'Señora Nazaret',cara:'criandera',saludo:'0:Pasen. Hay casabe, picante y jugo de merey. El picante se prueba con respeto.',platos:[['Pescado en hoja con casabe',12],['Jugo de merey y domplinas',8]],son:[294,349,440,349,392,294],charla:[['La carretera a la Sabana está buena.','Buena de dónde, si hay huecos con nombre.'],['Anoche se oyó el mono araguato.','Ese era mi marido roncando.']]}
 }
 const region=l=>l.id.slice('f8-carretera-fonda-'.length)
 function viajeros(l){
  if(!FONDAS[region(l)])return []
  const n=dado('fonda-'+region(l),8),puestos=[[6,7],[13,7],[9,6]]
  return puestos.slice(0,2+hoy()%2).map(([x,y],i)=>({...DE_PASO[(n+i*3)%8],x,y}))
 }
 function comer(f){
  MENU.abrir('¿Qué les sirvo?',[...f.platos.map(([n,p])=>({n:n+' · '+p+' cacaos',f:()=>{if(!gastar(p))return;const q=mio_();q.comidas++;for(const m of allies())m.hp=m.max;sound('win');say('1:'+n+', servido. Coman sin apuro, que la carretera no se va.|1:Todos quedaron como nuevos.',f.cara,f.cocina);save();sync()}})),{n:'Ahorita no',f:()=>{}}])
 }
 function cosasFonda(l){
  const f=FONDAS[region(l)],r=[]
  if(!f)return r
  const carta=region(l)==='andes'&&mio_().neblinosa===1
  const atender=()=>{if(carta){mio_().neblinosa=2;say('3:¡Ay! Llegó esta carta para una tal Eloína, en La Neblinosa. Nadie sube para allá.|1:¿Ustedes van? Llévenla. Y díganle que aquí hay pisca cuando quiera bajar.',f.cara,f.cocina);dialogue.luego=()=>avisar('Ahora llevan una carta para La Neblinosa.');save();return}say(f.saludo,f.cara,f.cocina);dialogue.luego=()=>comer(f)}
  for(const i of [1,2,3])r.push(cosa(i,5,'Pedir de comer',atender,'cocina'))
  r.push(cosa(2,4,'Pedir de comer',atender,'cocina'))
  for(const v of viajeros(l))r.push(cosa(v.x,v.y,'Hablar',()=>say(v.dice,v.id,v.nombre),'viajero'))
  r.push(cosa(12,9,'El perro',()=>{sound('menu');avisar('El perro abre un ojo, golpea la cola dos veces y sigue durmiendo.')},'perro'))
  return r
 }
 function figurasFonda(l){
  const f=FONDAS[region(l)];if(!f)return []
  const r=[persona(f.cara,2,4)],frase=f.charla[Math.floor(now()/11000)%2],turno=Math.floor(now()/3200)%3
  viajeros(l).forEach((v,i)=>{const g=persona(v.id,v.x,v.y,i%2?1:2);if(i<2&&turno===i){const d=g.dibuja;g.dibuja=()=>{d();tagMapa(frase[i],g.x+(i?-30:30),g.y-46)}}r.push(g)})
  return r
 }
 let son=0,nota=0
 function vivirFonda(l,t){
  const f=FONDAS[region(l)]
  if(!f||mode!=='world'||dialogue||t<son)return
  tone(f.son[nota%6],f.son[nota%6]*.99,.22,'triangle',.018)
  if(nota%3===0)tone(f.son[0]/2,f.son[0]/2,.3,'sine',.02)
  nota++;son=t+(nota%6?330:1500)
 }

 // ───── Los tres parajes: una historia cada uno, con cambio a la vista.
 const CHIVOS=[[4,13],[24,5],[11,17]]
 const historiaTapa=l=>l.id==='f8-carretera-totumo'?[[7,10],[21,15]]:l.id==='f8-carretera-neblinosa'?[[7,8]]:l.id==='f8-carretera-salinas'?[[7,11],...CHIVOS.filter((c,i)=>!mio_().chivos[i])]:[]
 function eufemia(){
  const q=mio_()
  if(q.totumo===0){q.totumo=1;say('3:El molino se paró en Semana Santa. Agua a balde, y las reses reclamando.|0:Chicho dice que es la correa. Goma buena hay en la cauchera, por la vía de Lara.','abuela','Misia Eufemia')}
  else if(q.totumo===1)say('0:La cauchera de Chúo, mijo. Pasando el semiárido. Dígale que es para mí.','abuela','Misia Eufemia')
  else if(q.totumo===2)say('1:¡Trajeron la goma! Llévenla al molino, que Chicho ya engrasó el eje.','abuela','Misia Eufemia')
  else say('1:¡Óiganlo! Chirria como gente vieja, pero echa agua. Esta noche hay queso para todos.','abuela','Misia Eufemia')
  save()
 }
 function molino(){
  const q=mio_()
  if(q.totumo<2){avisar(q.totumo?'El molino sigue mudo: falta la goma para la correa.':'Un molino parado. El tanque está seco y cuarteado.');return}
  if(q.totumo===2){q.totumo=3;q.hechos.molino=hoy();q.veces++;COMERCIO.ganar(s,60);sound('win');say('1:¡Arrancó! Crac, crac, crac… y el chorro cayendo en el tanque.|1:Misia Eufemia llora y dice que es el polvo.','petrolero','Chicho Lata');save();sync()}
  else avisar('Las aspas giran despacito y el tanque está lleno.')
 }
 function eloina(){
  const q=mio_()
  if(q.neblinosa===0){q.neblinosa=1;say('0:Siéntense un ratico. Yo estoy aquí esperando que suba una carta.|3:Mi muchacho se fue hace dos meses. Si hay algo en la posada, me lo trae, ¿sí?','andina','Doña Eloína')}
  else if(q.neblinosa===1)say('0:Abajo, en la Posada del Frailejón. Ahí paran los que suben… cuando suben.','andina','Doña Eloína')
  else if(q.neblinosa===2){q.neblinosa=3;q.veces++;COMERCIO.ganar(s,50);sound('win');say('1:¡Es su letra! «Mamá, estoy bien. Extraño su arepa. Bajo en diciembre».|1:Voy a prender la luz. Que la vea desde la carretera, así sea de lejos.','andina','Doña Eloína');sync()}
  else say('1:La he leído veintisiete veces. Coman algo, chinos, que hoy sí provoca cocinar.','andina','Doña Eloína')
  save()
 }
 function chayo(){
  const q=mio_(),n=q.chivos.filter(Boolean).length
  if(q.salinas===0){q.salinas=1;say('3:¡Me dejaron el portón abierto y los tres chivos cogieron monte!|0:Pelusa, Turrón y el Licenciado, entre los cardones. Arréenmelos, por vida suya.','chivero','Doña Chayo')}
  else if(q.salinas===1&&n<3)say('0:Van '+n+' de 3. El Licenciado siempre se esconde donde hay más espina.','chivero','Doña Chayo')
  else if(q.salinas===1){q.salinas=2;q.veces++;COMERCIO.ganar(s,60);COMERCIO.dar(s,'arepa',2);sound('win');say('1:¡Los tres! Tomen: suero, arepa y unas moneditas que tenía en el pote de la sal.','chivero','Doña Chayo');sync()}
  else say('1:Ahí los tiene, comiéndose el cercado. Pero adentro, que es lo que importa.','chivero','Doña Chayo')
  save()
 }
 function chivo(i){const q=mio_();if(q.salinas!==1){avisar('Un chivo suelto lo mira como si usted fuera el perdido.');return}q.chivos[i]=true;tone(520,380,.3,'sawtooth',.03);avisar('¡Beee! '+['Pelusa','Turrón','El Licenciado'][i]+' trota solo para el corral.');save();sync()}
 function cabra(x,y,i){
  const f=()=>{const c=['#e8e0d0','#8a5a3a','#4a3a44'][i],p=(a,b,w,h,k)=>box(Math.round(x+a),Math.round(y+b),w,h,k)
   p(-11,-16,20,10,ink);p(-10,-15,18,8,c);for(const a of [-9,-4,3,6])p(a,-7,2,7,ink);p(6,-23,10,10,ink);p(7,-22,8,8,c);p(8,-27,2,5,'#e8d8a8');p(13,-27,2,5,'#e8d8a8');p(12,-20,2,2,ink);p(8,-13,2,4,ink);p(-13,-19,3,5,c)}
  return {x,y,ancho:28,figura:f,dibuja(){oval(ctx,x,y-1,13,4,'#1a113050');f()}}
 }
 function cosasParaje(l){
  const q=mio_()
  if(l.id==='f8-carretera-totumo')return [cosa(7,10,'Misia Eufemia',eufemia,'eufemia'),cosa(14,6,'El molino',molino,'molino'),cosa(15,6,'El molino',molino,'molino'),cosa(16,6,'El molino',molino,'molino'),cosa(21,15,'Chicho Lata',()=>say(q.totumo>=3?'1:Arreglado. Y sin cobrar, cuñao, que me pagaron en queso.':'0:Yo arreglo lo que sea, cuñao, si me traen la pieza. Ahora: la correa del molino.','petrolero','Chicho Lata'),'chicho')]
  if(l.id==='f8-carretera-neblinosa')return [cosa(7,8,'Doña Eloína',eloina,'eloina')]
  if(l.id==='f8-carretera-salinas')return [cosa(7,11,'Doña Chayo',chayo,'chayo'),...CHIVOS.flatMap(([x,y],i)=>q.chivos[i]?[]:[cosa(x,y,'Arrear al chivo',()=>chivo(i),'chivo-'+i)])]
  return []
 }
 function figurasParaje(l){
  const q=mio_(),r=[]
  if(l.id==='f8-carretera-totumo'){
   r.push(persona('abuela',7,10),persona('petrolero',21,15,1))
   // aspas girando y tanque lleno cuando ya está arreglado
   if(q.totumo===3){const x=15*T+16,y=6*T+26-112,f=()=>{const a=motion.matches?0:now()/300;ctx.strokeStyle='#f4f0ff';ctx.lineWidth=5;for(let i=0;i<8;i++){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a+i*.785)*29,y+Math.sin(a+i*.785)*29);ctx.stroke()}box(x-4,y-4,8,8,'#c8443c');oval(ctx,17*T+28,6*T+16,18,6,'#4ab8e0')};r.push({x,y:6*T+30,ancho:80,figura:f,dibuja:f})}
  }
  if(l.id==='f8-carretera-neblinosa'){
   r.push(persona('andina',7,8))
   if(q.neblinosa===3){const x=4*T+16,y=6*T+20,f=()=>{box(x-34,y-20,14,14,'#ffd870');box(x+22,y-20,14,14,'#ffd870')};r.push({x,y:6*T+30,ancho:90,figura:f,dibuja:f})}
  }
  if(l.id==='f8-carretera-salinas'){
   r.push(persona('chivero',7,11))
   CHIVOS.forEach(([x,y],i)=>r.push(q.chivos[i]?cabra((4+i*1.4)*T,(14)*T+(i%2)*12,i):cabra(x*T+16,pies(y)-1,i)))
  }
  return r
 }

 // ───── Enganches del módulo.
 const esFonda=l=>l.id.startsWith('f8-carretera-fonda')
 function cosas(l){return l.tipo==='ruta'?cosasRuta(l):esFonda(l)?cosasFonda(l):l.tipo==='paraje'?cosasParaje(l):[]}
 function figuras(l){return l.tipo==='ruta'?figurasRuta(l):esFonda(l)?figurasFonda(l):l.tipo==='paraje'?figurasParaje(l):[]}
 // Manejando: la parada que queda a mano se usa bajándose.
 function alPaso(){
  const l=plano();if(l.tipo!=='ruta'||!rodando()||VEHICULOS.taxiVivo())return null
  const p=mio();let mejor=null,nota=84
  for(const c of cosasRuta(l)){const d=Math.hypot(c.x*T+16-p.x,c.y*T+20-p.y);if(d<nota){nota=d;mejor=c}}
  if(!mejor)return null
  const todo=mejor.n.startsWith('Trocha')&&VEHICULOS.tipo()==='todoterreno'
  return {tipo:'sitio',x:s.x,y:s.y,n:(todo?'':'Parar: ')+mejor.n,o:{usar:()=>{if(todo){mejor.o.usar();return}if(VEHICULOS.bajar())mejor.o.usar()}}}
 }
 FASE8.modulo({id:'carretera',nuevo:()=>({hechos:{},veces:0,colas:0,comidas:0,flete:false,visto:{},totumo:0,neblinosa:0,salinas:0,chivos:[false,false,false]}),
  cosas,figuras,tapa,vivir(dt,t){const l=plano();if(esFonda(l))vivirFonda(l,t)},
  luces,
  llegar(l){if(l.tipo==='ruta'&&plan(l).size)urge(HOJA)},
  diario:()=>{const q=mio_(),r=[];if(q.veces||q.comidas)r.push({n:'La carretera',cara:'chofer',si:()=>true,dice:()=>'Comimos '+q.comidas+' veces en fondas, hicimos '+q.veces+' favores de camino y dimos '+q.colas+' colas.'})
   const n=Object.keys(q.visto).length;if(n)r.push({n:'Lo que no está en el mapa',cara:'abuela',si:()=>true,dice:()=>'Hemos encontrado '+n+' de 5 sitios que ningún mapa dibuja.'})
   return r},
  noticias:()=>{const q=mio_(),r=[];if(q.totumo===3)r.push('LLANO: vuelve a girar el molino de El Totumo, paraje que este noticiero no sabía que existía.');if(q.neblinosa===3)r.push('PÁRAMO: automovilistas reportan una luz prendida en La Neblinosa. «Espera a alguien», explican.');return r},
  secretos:l=>l.tipo==='ruta'?DESVIOS.filter(d=>d.ruta===l.id&&!mio_().visto[d.id]).flatMap(d=>{const q=plan(l).get('d-'+d.id);return q?[{x:q.x,y:q.y,luz:'verde'}]:[]}):[],
  final:()=>{const q=mio_(),r=[]
   if(q.neblinosa===3)r.push({orden:40,quien:'Doña Eloína, La Neblinosa',texto:'El muchacho bajó en diciembre. Ahora son dos los que esperan arepa en la mesa.',lugar:'f8-carretera-neblinosa',pueblo:'mucuchies',x:12,y:12,gente:['andina'],hora:18})
   if(q.totumo===3)r.push({orden:41,quien:'Misia Eufemia, El Totumo',texto:'El molino sigue chirriando. Nadie lo quiere engrasar: dicen que así saben que hay agua.',lugar:'f8-carretera-totumo',pueblo:'calabozo',x:12,y:12,gente:['abuela'],hora:17})
   return r},
  imagenes:[]
 })
 return {alPaso,PARADAS,DESVIOS,plan,viajeros,paso,FONDAS,cosas}
})()
