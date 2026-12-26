'use strict'
// Fase 08 · 29. Don Laureano Montenegro, el Coleccionista. Antagonista opcional.
// Su mano se ve andando (casas vendidas, dueños con pena, un tasador que llega antes), se le conoce en Caracas,
// se sube a su hacienda desde Mérida y se le vence probando la procedencia de doce piezas y devolviéndolas.
const COLECCIONISTA=(()=>{
 const ID='coleccionista',P='f8-coleccionista',LAU=P+'-laureano',ISMAEL=P+'-ismael',BENITEZ=P+'-benitez'
 const CAMINO=P+'-camino',BIBLIO=P+'-biblioteca',ALTA=P+'-alta',COMEDOR=P+'-comedor',COCHERA=P+'-cochera',JARDIN=P+'-jardin',MUSEO=P+'-museo',DESPACHO=P+'-despacho',BOVEDA=P+'-boveda'
 const Q=()=>FASE8.de(ID)
 // Cada línea «g:texto» es un tramo: 0 sereno, 1 contento, 3 preocupado, 4 molesto.
 const habla=(cara,nombre,lineas,luego,v)=>{say(lineas.join('|'),cara,nombre,v);if(luego)dialogue.luego=luego}
 const DON='Don Laureano'
 const lau=(lineas,luego,v)=>habla(LAU,DON,lineas,luego,v)

 // ───────── las doce piezas ─────────
 // zonas: [nombre, lo que se ve, x, y] sobre el dibujo de 120×100; prueba = la zona que identifica.
 // derecho: false = la vendió quien no podía; true = la vendió su dueño con apuro (y le pesa). usada: sigue en uso.
 const PIEZAS=[
  {id:'cuatro',n:'El cuatro llanero',pueblo:'elorza',puerta:/coplera/i,anda:'llanero',quien:'Don Ramón Tovar',deja:[-2,2],derecho:false,usada:true,
   ficha:'Cuatro de cedro, llanos de Apure. Adquirido al señor Chucho Rivas.',vendedor:'Chucho Rivas, parrandero',otro:'La coplera del pueblo',
   testimonio:['0:Camarita, ese cuatro era de mi taita. Sonaba de aquí al paso del Arauca.','3:Se le rajó la tapa, y él le metió una cuña de cedro clarito junto al puente.','4:Chucho Rivas me lo pidió prestado pa\' un velorio. Todavía lo estoy esperando.'],
   zonas:[['El clavijero','Cuatro clavijas negras, todas iguales. No dicen nada.',60,6],['La boca','Una etiqueta de taller borrada por los años.',60,58],['Junto al puente','Una cuña de madera más clara, pegada a mano, con sus puntadas de cola.',73,78]],prueba:2,
   entrega:['1:¡Mi cuatro, camarita! Mire la cuña: ahí están los dedos del viejo.','0:Aguántese, que hay que ver si todavía se acuerda del joropo.','1:...Se acuerda. Esta noche lo cuelgo donde él lo colgaba, y que Chucho ni se asome.'],sonido:'win'},
  {id:'molinillo',n:'El molinillo de cacao',pueblo:'bocono',puerta:/Brice/i,anda:'andina',quien:'Doña Eduvigis',derecho:true,usada:true,
   ficha:'Molinillo de madera, Trujillo. Adquirido a una señora de Boconó.',vendedor:'El encargado de la posada',otro:'La dueña del trapiche',
   testimonio:['3:Usted disculpe... ese molinillo lo vendí yo, con mi propia boca.','3:Se me había caído el techo, y el señor puso los billetes encima de la mesa.','0:Mi mamá, Rosaura Briceño, le grabó sus iniciales en el cacho. R y B, sumercé.'],
   zonas:[['El cacho','Dos letras grabadas a punta de cuchillo: R. B.',60,41],['Las aspas','Gastadas de batir, con olor a chocolate todavía.',60,72],['La argolla de arriba','Una bolita torneada, como la de cualquier molinillo.',60,5]],prueba:0,
   entrega:['0:Pase, pase, que está en su casa. Siéntese que hay cacao.','1:Mire cómo sube la espuma. Así la levantaba mi mamá, sin apuro.','3:La plata se me fue en el techo. Esto no se me vuelve a ir, ni que me llueva adentro.'],sonido:'menu',regalo:['cacao',20]},
  {id:'recetario',n:'El recetario de cocina',pueblo:'coro',puerta:/Biblioteca/i,anda:'abuela',quien:'Doña Olimpia',derecho:false,usada:true,
   ficha:'Cuaderno manuscrito de dulces corianos. Adquirido a la familia.',vendedor:'Un sobrino de la señora',otro:'La bibliotecaria',
   testimonio:['0:Seco se lo digo: mi sobrino lo vendió sin preguntar.','0:A ese cuaderno le falta la hoja doce. La arranqué yo y aquí la tengo.','4:La del dulce de leche. Esa no se le da a nadie, ni a un señor con anillos.'],
   zonas:[['La cinta roja','Un marcador de tela, descolorido en la punta.',60,92],['Las manchas','Lunares de almíbar. Cualquier cocina los deja.',92,34],['El lomo','Un borde dentado: después de la hoja 11 viene la 13. Falta una.',63,54]],prueba:2,
   entrega:['0:A ver... Ajá. Encaja. La hoja doce vuelve a su sitio, pelo por pelo.','0:No llore, mija, que esto es un cuaderno.','1:Bueno. Llore un poquito. Mañana hay dulce de leche y usted lo prueba primero.'],sonido:'sello'},
  {id:'brujula',n:'La brújula de bronce',pueblo:'porlamar',puerta:/pescadores/i,anda:'pescador',quien:'Ño Chico Marval',derecho:false,usada:false,
   ficha:'Brújula de marinero. Adquirida a un comprador de chatarra.',vendedor:'Un comprador de chatarra',otro:'Euclides, de Cabimas',
   testimonio:['0:Mijo, esa brújula e de mi papá, José Marval, que en gloria esté.','0:Se le dio contra la borda un día de marejá y quedó la tapa hundía.','3:Y tiene su letra grabá: J.M. Se me perdió del bote, ¡y no se fue sola!'],
   zonas:[['La aguja','Aguja roja y azul. Todas las brújulas la tienen así.',72,44],['La tapa','Una abolladura honda en el borde y dos letras: J.M.',24,32],['La esfera','Las marcas de los rumbos, limpias y completas.',86,66]],prueba:1,
   entrega:['1:¡Ay, mi madre! La abolladura de papá. Le paso el dedo y lo veo.','0:Venga a la orilla. Mire la aguja: el norte sigue donde él lo dejó.','1:Cuando quiera salir a la mar, me avisa. Usted ya no paga pasaje en mi bote.'],sonido:'win',regalo:['cacao',20]},
  {id:'reloj',n:'El reloj de bolsillo',pueblo:'barinas',puerta:/Rosa/i,anda:'llanera',quien:'Rosa Amelia',derecho:false,usada:false,sitio:'boveda',
   ficha:'Reloj de bolsillo, defectuoso. Adquirido a un nieto.',vendedor:'Un nieto, por su cuenta',otro:'El administrador del palacio',
   testimonio:['0:Ese reloj no anda ni hace falta. Era de mi abuelo Pausides.','1:Perdió el minutero en una vaquería y nunca quiso ponérselo.','0:Decía que en el llano con la hora basta. Los minutos son cosa de gente apurada.'],
   zonas:[['La corona','La argolla donde va la cadena, sin nada raro.',60,13],['La esfera','Una sola aguja: el minutero no está, queda apenas el muñón.',62,54],['La cadena','Eslabones corrientes, de los que venden en cualquier feria.',14,62]],prueba:1,
   entrega:['0:...Es este. Mírele la cara mocha.','3:Mi primo lo sacó de la mesa de noche mientras velábamos al viejo.','1:Se lo cuelgo al chinchorro, como antes. Que marque las horas sin apuro.'],sonido:'menu'},
  {id:'album',n:'El álbum de familia',pueblo:'maracaibo',puerta:/Saladillo/i,anda:'bodeguera',quien:'La señora Nerva',derecho:true,usada:false,
   ficha:'Álbum fotográfico del Saladillo. Adquirido a su propietaria.',vendedor:'Un anticuario del muelle',otro:'El director del teatro',
   testimonio:['3:Vos sabéis lo que es un mes malo. Se lo vendí yo, ¡y todavía no me lo perdono!','1:Pero antes saqué la foto de mi mamá, la de abajo. ¡Molleja, la tengo en la cartera!','0:Así que el álbum mío es el que tiene el hueco con los cuatro esquineros.'],
   zonas:[['La foto de tres','Tres personas muy serias. Podrían ser de cualquiera.',34,40],['El cartón de abajo','Cuatro esquineros y un hueco oscuro: aquí sacaron una foto.',34,68],['El lomo','Cosido con hilo negro, sin nada escrito.',60,60]],prueba:1,
   entrega:['1:¡Mirá! La foto calza justico. Mi mamá volvió a su silla.','0:Esta es la calle antes de que la pintaran. Este soy yo, con un solo diente.','1:Cuando vengáis, hay patacón. Y el álbum no se presta ni al gobernador.'],sonido:'win',regalo:['cacao',20]},
  {id:'vasija',n:'La vasija de los dos peces',pueblo:'quibor',puerta:/barro/i,anda:'artesana',quien:'Señora Pastora',derecho:true,usada:true,
   ficha:'Vasija de barro, estilo antiguo. Adquirida en taller.',vendedor:'El museo del pueblo',otro:'El dueño del taller vecino',
   testimonio:['3:Se la vendí, sí. Él decía que en mi taller se iba a romper.','0:¡Na\'guará! Esa la hizo mi abuela: dos peces encontrados.','1:Uno era ella y el otro su hermana. Mírele la barriga y no hay pérdida.'],
   zonas:[['La cenefa','Triángulos pintados, como en media Lara.',60,40],['La base','Un anillo de barro sin sello.',60,94],['La barriga','Dos peces que se cruzan, uno para cada lado.',60,62]],prueba:2,
   entrega:['1:¡Na\'guará! Mis peces. Nadando pa\' lados contrarios, como mi abuela y mi tía.','0:Le voy a echar agua, que para eso es. Toque: la pone fresquita.','1:En vitrina se seca, mijo. Aquí trabaja.'],sonido:'sello'},
  {id:'cesta',n:'La cesta de moriche',pueblo:'tucupita',puerta:/moriche/i,anda:'curiarera',quien:'La señora Dalia',derecho:false,usada:true,sagrada:true,sitio:'boveda',
   ficha:'Cestería del Delta. «Pieza etnográfica». Adquirida a un intermediario.',vendedor:'Un intermediario de la lancha',otro:'La encargada del muelle',
   testimonio:['0:Mi madre tejió esa cesta en el caño, el año que nació mi hermano.','0:Dejó una vuelta al revés, a propósito, para acordarse de ese día.','4:Eso no es para estar detrás de un vidrio. Es de la casa y de la comunidad.'],
   zonas:[['El asa','Fibra torcida, firme. Así tejen muchas manos.',60,14],['La boca','El borde rematado, sin diferencias.',60,40],['La banda de abajo','En la fila oscura hay una vuelta tejida al revés.',76,81]],prueba:2,
   entrega:['0:Gracias por traerla en las manos y no en una caja.','0:Hoy no hay fotos, por favor. Primero la va a ver mi hermano.','1:Siéntese un rato con nosotras. No hace falta decir nada.'],sonido:'menu'},
  {id:'tambor',n:'El tambor de San Juan',pueblo:'costa',puerta:/Tambor/i,anda:'tamborera',quien:'Yuraima',derecho:false,usada:true,sagrada:true,sitio:'boveda',
   ficha:'Tambor afrocostero. «Colección reservada». Adquirido a un particular.',vendedor:'Un particular que lo guardaba',otro:'La señora Tomasa',
   testimonio:['4:Ese tambor no es de una persona, mi amor. Es de la cofradía.','0:Tiene un remiendo con tres tachuelas que le puso el maestro Eleuterio.','0:Lo clavó la víspera de San Juan, a las carreras, para que sonara esa noche.'],
   zonas:[['El cuero de arriba','Cuero curtido, parejo, como en cualquier tambor.',60,14],['Las cuerdas','Amarre cruzado, el de siempre en la costa.',42,28],['El costado','Un remiendo cuadrado clavado con tres tachuelas.',66,56]],prueba:2,
   entrega:['1:¡Muchacho! ¡Trajo al viejo! ¡Cofradía, salgan, que llegó!','0:Tres tachuelas. Una, dos y tres. Ahí están las manos de Eleuterio.','1:Esta noche suena. Y el que quiera oírlo que venga, que no se presta: se toca.'],sonido:'win'},
  {id:'maquina',n:'La máquina de escribir',pueblo:'valencia',puerta:/Celis/i,anda:'abuelo',quien:'Don Fermín Celis',derecho:true,usada:true,
   ficha:'Máquina de escribir de redacción. Adquirida a su autor.',vendedor:'El periódico, al cerrar',otro:'La maestra Celis',
   testimonio:['3:La vendí cuando cerró el periódico. Pensé que ya no tenía nada que decir.','0:Con ella escribí cuarenta años. La e me salía torcida, siempre.','1:Valencia entera sabía que era yo por esa e. Eso no lo tiene otra máquina.'],
   zonas:[['El rodillo','Negro y gastado, como todos.',24,36],['Una tecla','La tecla de la e está torcida, montada de medio lado.',42,66],['El papel','Una hoja en blanco, puesta para la foto.',60,16]],prueba:1,
   entrega:['0:Déjeme probar. «El pueblo»... ¡Ahí está la e, borracha como siempre!','1:Tenía yo algo que decir, caramba. Lo primero es de un señor de lino.','1:Y no es insulto: es la lista de lo que tiene y de quién era.'],sonido:'sello',regalo:['cacao',20]},
  {id:'guante',n:'El guante cosido con cabuya',pueblo:'cabimas',puerta:/Casa del pescador/i,anda:'beisbolista',quien:'Wilmer',derecho:false,usada:true,
   ficha:'Guante de béisbol antiguo. Adquirido al delegado deportivo.',vendedor:'El delegado deportivo',otro:'Euclides, del taller',
   testimonio:['0:Primo, ese guante es de la escuelita. Era del profe Aníbal.','0:Se descosió entre el pulgar y el dedo, y lo cosimos con cabuya. ¡No había más!','4:El delegado lo vendió diciendo que estaba botado. ¡Botado tu abuela!'],
   zonas:[['La muñequera','Cuero liso, sin nombre.',58,94],['El bolsillo','Hondo y oscuro de atrapar mil pelotas.',56,62],['La costura del pulgar','Un costurón gordo de cabuya clara, nada de taller.',80,54]],prueba:2,
   entrega:['1:¡La cabuya! ¡Chamos, apareció el guante del profe!','0:El primero que lo usa hoy es el más chiquito. Regla del profe.','1:Cuando haya juego, usted batea de cuarto. Aunque no sepa.'],sonido:'win'},
  {id:'balanza',n:'La balanza del café',pueblo:'caripe',puerta:/caf/i,anda:'criandera',quien:'Doña Nieves',derecho:true,usada:true,
   ficha:'Balanza de platillos, juego incompleto. Adquirida en la hacienda.',vendedor:'La cooperativa del café',otro:'El dueño del beneficio',
   testimonio:['3:Se la vendí el año de la plaga, mijo, cuando el café no dio ni para el fósforo.','0:Con ella pesó café mi gente toda la vida. Le falta la pesa del medio.','1:¡La tengo yo! La dejé calzando la puerta, que sin puerta abierta no se vive.'],
   zonas:[['El juego de pesas','Entre las pesas hay un hueco redondo vacío: falta una.',64,87],['La aguja','Marca bien, apenas un poco ladeada.',60,14],['Los platillos','Bronce con granos de café pegados.',20,62]],prueba:0,
   entrega:['1:¡Pese, pese! Aquí va la que faltaba, derechita a su hueco.','0:Medio kilo justo. Ni la cooperativa pesa así de honrado.','1:Llévese su cafecito, que este no está a la venta: se regala.'],sonido:'menu',regalo:['cacao',20]},
 ]
 const POR=id=>PIEZAS.findIndex(p=>p.id===id)
 const MUSEO_ORDEN=['cuatro','molinillo','recetario','brujula','album','vasija','maquina','guante','balanza']
 const VITRINAS=[[3,4],[7,4],[12,4],[16,4],[3,8],[7,8],[12,8],[16,8],[10,5]]
 const BOVEDA_SITIOS={cesta:[4,5],tambor:[13,5],reloj:[4,8]}

 const oida=p=>Q().oidos.includes(p.id),probada=p=>Q().probadas.includes(p.id),devuelta=p=>Q().devueltas.includes(p.id)
 const pon=(lista,v)=>{if(!lista.includes(v))lista.push(v)}

 // ───────── dibujos ─────────
 const hoja=n=>{urge(P+n);return ART[P+n]}
 function dibujoPieza(c,i,x,y,k=1){const im=hoja('-piezas');if(im)spr(c,im,(i%4)*240,(i/4|0)*200,240,200,x,y,k)}
 function dibujoFoto(c,i,x,y,k=1){const im=hoja('-fotos');if(im)spr(c,im,(i%4)*240,(i/4|0)*180,240,180,x,y,k)}
 function icono(c,i,x,y,k=1){const im=hoja('-iconos');if(im)spr(c,im,i*40,0,40,34,x,y,k)}
 const celda=(n,X,Y)=>{const im=ART[P];if(im)spr(ctx,im,n*64,0,64,64,X-32,Y-60);else pide(P)}
 const mesaRonda=c=>{c.fillStyle='#2a1c30';c.fillRect(0,0,640,416);c.fillStyle='#5a3a30';c.fillRect(0,300,640,116);c.fillStyle='#8a5a34';c.fillRect(0,300,640,8)}

 // ───────── lo que se ve por el mundo ─────────
 const enPuerta=(re,dx=0,dy=2)=>l=>{const p=l.puertas.find(p=>re.test((p.rotulo||'')+' '+p.a));return p?[p.x+dx,p.y+dy]:[l.entrada.x+dx*2+4,l.entrada.y-3]}
 const VENDIDOS=[
  {l:'coro',re:/Arcaya/i,texto:'VENDIDO, con todo lo de adentro. Debajo, a lápiz: «y los recuerdos, ¿quién los vendió?»'},
  {l:'caracas',re:/Casa colonial/i,texto:'VENDIDO a la sociedad L.M. La casa tiene tres siglos; el letrero, tres días.'},
  {l:'barinas',re:/Marqu/i,texto:'VENDIDO el mobiliario completo. Comprador: un caballero de lino que paga de contado.'},
 ]
 const vendido=(v,i)=>()=>{pon(Q().vendidos,v.l);avisar(v.texto);sound('menu')}

 function objetosDeja(){
  return PIEZAS.map((p,i)=>({k:'deja-'+p.id,en:l=>l.id===p.pueblo,cerca:enPuerta(p.puerta,...(p.deja||[2,2])),si:()=>devuelta(p),
   n:()=>p.sagrada?'Saludar en la casa':'Mirar '+p.n.toLowerCase(),arte:[p.sagrada?9:8,0],
   dibuja(X,Y){oval(ctx,X,Y+1,18,5,'#1a113060');celda(p.sagrada?9:8,X,Y);if(!p.sagrada)icono(ctx,i,X-20,Y-52)},
   usar(){
    if(p.sagrada)return avisar('Un paño tejido y un cartelito: «Aquí no se retrata. Lo nuestro vive con nosotros».')
    avisar(p.n+', donde siempre estuvo. Un papelito dice: «'+p.quien+'. No se vende».')
   }}))
 }
 const objetos=[
  ...VENDIDOS.map((v,i)=>({k:'vendido'+i,en:l=>l.id===v.l,cerca:enPuerta(v.re,1,2),n:()=>'Leer el letrero',arte:[0,0],si:()=>Q().final!=='casa',usar:vendido(v,i)})),
  {k:'mojon',en:l=>l.id==='andes',cerca:enPuerta(/Frailej/i,-3,2),ancho:1,n:()=>'Camino a La Memoria',arte:[1,0],usar:subir,pide:()=>Q().conocido&&!Q().cenado},
  ...objetosDeja(),
 ]
 function subir(){
  if(!Q().conocido)return habla(ISMAEL,'Un hombre de negro',['0:Buenas. Ese camino es de la hacienda La Memoria, y es privado.','0:Don Laureano recibe a quien él invita. Ahora mismo anda por Caracas.'])
  FASE8.pasar(CAMINO,[16,23],'Camino de La Memoria')
 }

 // ───────── dueños, tasador y el primer encuentro ─────────
 function escuchar(p,i){
  const q=Q()
  if(devuelta(p))return habla(p.anda,p.quien,[p.sagrada?'0:Está en casa y está bien. Gracias por no contarlo como hazaña.':'1:Ahí está, mírela. Ya no se me va de la vista.'])
  if(probada(p))return entregar(p,i)
  const primera=!oida(p)
  pon(q.oidos,p.id)
  const extra=primera&&q.oidos.length===1?['3:Y le aviso: hoy es el segundo que pregunta. Llegó antes un señor de lentes.']:[]
  habla(p.anda,p.quien,[...p.testimonio,...extra],()=>{verFoto(i);if(primera&&q.oidos.length===2&&!q.conocido)avisar('Se comenta que don Laureano Montenegro está en Caracas, comprando la casa colonial.')})
 }
 function entregar(p,i){
  const q=Q()
  habla(p.anda,p.quien,p.entrega,()=>{
   q.probadas=q.probadas.filter(x=>x!==p.id);pon(q.devueltas,p.id);sound(p.sonido)
   if(p.regalo){s.cacao+=p.regalo[1];avisar(p.n+' volvió a casa. Le ponen en la mano '+p.regalo[1]+' cacaos.')}else avisar(p.n+' volvió a casa. Van '+q.devueltas.length+' de '+PIEZAS.length+'.')
   SITIOS.repasar();save()
  })
 }
 function verFoto(i){
  const p=PIEZAS[i]
  RONDA.mostrar({titulo:'La fotografía de '+p.quien,subtitulo:'Guardada en la memoria del grupo',texto:'Fíjese bien en lo que tiene esta y no tendría otra igual.',acciones:[['Guardarla',()=>RONDA.cerrar()]],volver:null,
   pintar(c){mesaRonda(c);dibujoFoto(c,i,80,28,2)}})
 }
 const gente=[
  ...PIEZAS.map((p,i)=>({k:'duenio-'+p.id,en:l=>l.id===p.pueblo,cerca:enPuerta(p.puerta,0,2),id:p.anda,nombre:p.quien,
   dice:()=>devuelta(p)?'1:Pase adelante, que aquí se le recuerda.':probada(p)?'3:¿Y eso que trae ahí envuelto...?':oida(p)?'3:¿Supo algo de lo mío?':'3:Ay, si usted supiera lo que se llevó ese señor de mi casa.',
   abre:()=>escuchar(p,i),pide:()=>!devuelta(p)&&(probada(p)||!oida(p))})),
  {k:'claimant',en:l=>l.id==='cabimas',cerca:enPuerta(/Taller/i,1,2),id:'petrolero',nombre:'Euclides',si:()=>!devuelta(PIEZAS[3]),
   dice:'1:¿La brújula del señor de lino? ¡Vos sabéis que esa era de mi agüelo!',
   abre:()=>habla('petrolero','Euclides',['0:Mi agüelo navegaba el Lago. Tenía una brújula de bronce con la aguja roja.','3:¿Abollada? Qué va, primo, él la cuidaba como a un niño. ¿Letras? Ninguna.'])},
  {k:'laureano',en:l=>l.id==='caracas',cerca:enPuerta(/Casa colonial/i,-2,2),id:LAU,nombre:DON,si:()=>!Q().conocido&&Q().oidos.length>=2,
   dice:'0:Acérquese. Llevo rato viéndole preguntar por mis cosas.',abre:conocer,pide:()=>true},
 ]
 function conocer(){
  const q=Q()
  lau(['0:Laureano Montenegro. Compro casas viejas antes de que se caigan.',
   '0:Muchacho, todo el mundo tiene un precio. Hasta los recuerdos.',
   '0:Lo único que cambia es cuánto tarda uno en averiguarlo.',
   '1:No se ofenda. Esta casa tenía el techo podrido. ¿Quién la iba a arreglar? ¿Usted?',
   '3:Usted cree que me los llevé. Yo los compré, y varios me dieron las gracias.',
   '0:Venga a La Memoria. Suba por Mérida, pasada la posada. Cenamos y mira lo que tengo.',
   '4:Y si va a decir que algo no es mío, tráigame pruebas. La indignación no se enmarca.'],()=>{q.conocido=true;save();SITIOS.repasar();avisar('Don Laureano le invita a su hacienda. El camino sale de Mérida, junto a la posada.')})
 }
 // Una casilla libre junto a quien ya está puesto en el mundo.
 function alLado(l,k){
  const q=SITIOS.plan(l).get(k);if(!q)return null
  return [[2,0],[-2,0],[2,1],[-2,1],[0,2],[1,1],[-1,1],[3,0],[-3,0]].map(([a,b])=>[q[0]+a,q[1]+b]).find(([x,y])=>'.+'.includes(l.rejilla[y]?.[x]||'#')&&!(l.id==='quibor'&&ARTESANOS.PUESTOS.some(([c,d])=>y===d&&(x===c||x===c+1)))&&!l.puertas.some(p=>p.x===x&&p.y===y))||null
 }
 // El tasador llega antes que usted a la puerta de cada dueño todavía no visitado, hasta que hable con usted.
 function vecinos(l){
  const q=Q(),r=[]
  const p=PIEZAS.find(p=>p.pueblo===l.id&&!oida(p))
  if(p&&!q.oferta){const c=alLado(l,'coleccionista-duenio-'+p.id);if(c){const [x,y]=c;r.push({x,y,id:BENITEZ,nombre:'Benítez, tasador',dice:'0:Yo ya pasé por aquí. Siempre paso antes.'})}}
  if(l.id===CAMINO&&q.final==='casa')PIEZAS.filter(devuelta).slice(0,6).forEach((p,i)=>r.push({x:[9,10,14,20,23,26][i],y:[12,15,12,13,12,13][i],id:p.anda,nombre:p.quien,dice:p.sagrada?'0:Vinimos a ver. Lo nuestro sigue en casa.':'1:Aquí cada cosa dice de quién es. Así sí da gusto.'}))
  if(l.id===CAMINO&&q.final==='guia')r.push({x:13,y:11,id:LAU,nombre:DON,dice:'3:Estoy rehaciendo las fichas. «Perteneció a». Cuesta más de lo que parece.'})
  return r
 }
 function hablar(v){
  if(v.g?.id!==BENITEZ)return false
  habla(BENITEZ,'Benítez, tasador',['1:¡Mire quién llegó! El que anda preguntando. Benítez, tasador, a la orden.','0:Don Laureano me manda adelante: llego, taso, pago, y cuando usted llega, ya está.','1:Y a usted le ofrezco: la hoja del cuaderno de Aurora que carga. Sesenta cacaos.'],ofrecer,v)
  return true
 }
 function ofrecer(){
  MENU.abrir('Sesenta cacaos por la hoja de Aurora',[
   {n:'Venderla',f:()=>{const q=Q();q.oferta='si';s.cacao+=60;sound('win');save();habla(BENITEZ,'Benítez, tasador',['1:Sabia decisión. Papel viejo, plata nueva.','0:Si la quiere ver, don Laureano la va a tener en su despacho. Con ficha y todo.'])}},
   {n:'No está en venta',f:()=>{Q().oferta='no';save();habla(BENITEZ,'Benítez, tasador',['3:¿No? Qué raro. Casi siempre es sí al segundo billete.','0:Lo voy a anotar: «no tiene precio todavía». Él subraya la palabra «todavía».'])}},
  ])
 }

 // ───────── dentro de la hacienda ─────────
 // Las puertas con condición no son del mapa: se abren con la mano, y la estancia queda dentro de la misma visita.
 const estancia=(id,en,titulo)=>{sound('puerta');colocar(id,en,3);presentar(titulo,'');soltar();sync()}
 const cosa=(x,y,n,usar)=>({tipo:'sitio',x,y,n,o:{usar},lejos:1})
 const CARROS=[
  [4,5,'Mirar el Cóndor 8','Un sedán verde de ocho puestos. La tapicería todavía trae el plástico. Nunca ha rodado.'],
  [15,5,'Mirar el Araguaney','Un descapotable amarillo, encerado como un espejo. Las gomas están sin una piedrita.'],
  [4,9,'Mirar el Tepuy','Un landó azul con cortinillas. Huele a naftalina. El odómetro marca once kilómetros.'],
 ]
 function guantera(){
  const q=Q()
  if(q.bitacora)return avisar('La guantera está vacía: la bitácora del chofer la tiene usted.')
  habla(ISMAEL,'La camioneta Relámpago',['0:Tiene barro rojo de Coro hasta las puertas. A esta sí la usan.','0:En la guantera hay una bitácora de chofer, escrita a lápiz.','3:«Coro, los muebles. La caja de loza llegó rota. El patrón dice: no se anota».','4:«Delta: la cesta viajó bajo la lluvia». «Lago: se cayó el baúl al descargar».'],()=>{q.bitacora=true;sound('win');save();avisar('Guardó la bitácora del chofer: prueba de cómo viaja lo que él «cuida».')})
 }
 // Estatuas: cada una vigila a la siguiente, como anda el reloj. 0 abajo, 1 izquierda, 2 derecha, 3 arriba.
 const ESTATUAS=[[7,6],[22,6],[7,15],[22,15]],MIRADA=[2,0,3,1],GIRO=[1,3,0,2]
 const fuenteAbierta=()=>Q().estatuas.every((d,i)=>d===MIRADA[i])
 function girar(i){
  const q=Q()
  if(q.carta)return avisar('Ya cumplieron. Mejor dejarlas vigilándose.')
  q.estatuas[i]=GIRO.indexOf(q.estatuas[i])<0?0:GIRO[(GIRO.indexOf(q.estatuas[i])+1)%4];sound('sello')
  if(fuenteAbierta()){sound('win');avisar('Las cuatro se miran en rueda. Algo se destraba al pie de la fuente.')}
  else avisar(['La estatua gira y raspa la piedra. Ahora mira '+['hacia abajo','a la izquierda','a la derecha','hacia arriba'][q.estatuas[i]]+'.'][0])
  save()
 }
 function fuente(){
  const q=Q()
  if(q.carta)return avisar('El hueco quedó vacío. El agua sigue sonando igual.')
  if(!fuenteAbierta())return avisar('Grabado en el borde: «A mí nadie me mira. Cada cual vigila a la siguiente, como anda el reloj».')
  habla(ISMAEL,'La fuente',['0:En el hueco hay una tarjeta de cartón, guardada en un sobre encerado.','3:«REMATE. Baúl de la costurera Amparo M. Lote 14: trastos. Precio: tres reales».','3:Detrás, con letra de niño: «Ella no era de la mala vida. Yo la vi coser».'],()=>{q.carta=true;sound('win');save();avisar('Guardó la tarjeta del remate. Es de la madre de don Laureano.')})
 }
 // La cena: se conversa y se observa.
 const MIRAR={manos:'Dos anillos en la mano del bastón. Uno es de mujer, muy gastado, en el meñique.',baston:'Antes de contestar, golpea el piso: dos golpes largos y uno corto. Siempre igual.',silla:'En la otra punta hay un puesto servido para nadie, con un dedal junto al plato.',retrato:'El retrato es de una mujer con una cinta métrica al cuello. No tiene nombre.'}
 function sentarse(){
  const q=Q()
  if(q.cenado)return avisar('La mesa sigue puesta para tres. Ya cenó aquí una vez.')
  cena(0,[],'«Siéntese. En esta casa primero se come y después se discute».')
 }
 function cena(paso,visto,texto){
  const q=Q(),pinta=c=>FASE8.lapiz.lamina(c,P+'-lamina-cena'),m=(t,sub,acciones)=>RONDA.mostrar({titulo:t,subtitulo:sub,texto,acciones,volver:null,pintar:pinta})
  if(paso===0)return m('La cena','Don Laureano pregunta: «¿Qué viene a buscar a mi casa?»',[
   ['«Lo que no es suyo»',()=>cena(1,visto,'«Entonces va a volver con las manos vacías, a menos que sepa probar de quién es cada cosa».')],
   ['«Ver la colección»',()=>cena(1,visto,'«Curioso. Bien. El que mira con calma encuentra más que el que grita».')],
   ['«Entender por qué lo hace»',()=>cena(1,visto,'Se queda con la cuchara en el aire. «Hace años que nadie pregunta eso. Coma».')]])
  if(paso===1){
   const ver=k=>[({manos:'Mirarle las manos',baston:'Mirar el bastón',silla:'Mirar la otra cabecera',retrato:'Mirar el retrato'})[k],()=>{if(k==='baston'){q.ritmo=true;save()}sound('menu');cena(1,[...visto,k],MIRAR[k])},visto.includes(k)]
   return m('La cena','Mientras él sirve, usted observa',[ver('manos'),ver('baston'),ver('silla'),ver('retrato'),['Seguir conversando',()=>cena(2,visto,'«¿Usted cuánto cree que vale un recuerdo?», pregunta, y espera.'),visto.length<2]])
  }
  if(paso===2)return m('La cena','«¿Cuánto vale un recuerdo?»',[
   ['«No tiene precio»',()=>cena(3,visto,'«Eso dicen todos antes de que se les caiga el techo. No se lo reprocho».')],
   ['«Lo que diga su dueño»',()=>cena(3,visto,'«Buena respuesta. El problema es averiguar quién es el dueño. De eso vivo».')],
   ['«¿Y el suyo?»',()=>cena(3,visto,'Golpea dos veces largo y una corta. «Tres reales», dice muy bajo, y cambia de tema.')]])
  texto+=' Luego añade: «Pasee por donde quiera. En mi jardín cada cual vigila a la siguiente, como anda el reloj».'
  m('La cena','Ismael recoge los platos',[['Levantarse de la mesa',()=>{q.cenado=true;RONDA.cerrar();sound('win');save();avisar('Ismael le deja en la mano la llave de la cochera: «Órdenes del señor».')}]])
 }
 // Los lomos: seis libros con un símbolo; el orden está en la rueda que solo se ve desde arriba.
 const LOMOS=[['flor','R','#b83a5a'],['sol','A','#c8641c'],['monte','P','#4a6a3a'],['estrella','O','#a87a10'],['rio','M','#2c6a9a'],['luna','A','#5a4a8a']]
 const CLAVE=['sol','rio','monte','luna','flor','estrella']
 function signo(c,k,x,y,r){
  c.fillStyle=c.strokeStyle='#f4e4b0';c.lineWidth=3;c.beginPath()
  if(k==='sol'){c.arc(x,y,r*.5,0,7);c.fill();for(let a=0;a<8;a++){c.beginPath();c.moveTo(x+Math.cos(a*.785)*r*.7,y+Math.sin(a*.785)*r*.7);c.lineTo(x+Math.cos(a*.785)*r,y+Math.sin(a*.785)*r);c.stroke()}return}
  if(k==='luna'){c.arc(x,y,r,.9,5.4);c.arc(x+r*.5,y,r*.7,4.6,1.7,true);c.fill();return}
  if(k==='rio'){for(const d of [-r*.5,0,r*.5]){c.beginPath();for(let u=-r;u<=r;u+=2)c[u===-r?'moveTo':'lineTo'](x+u,y+d+Math.sin(u/r*5)*r*.2);c.stroke()}return}
  if(k==='monte'){c.moveTo(x-r,y+r*.6);c.lineTo(x-r*.3,y-r*.7);c.lineTo(x+r*.1,y-r*.1);c.lineTo(x+r*.45,y-r*.45);c.lineTo(x+r,y+r*.6);c.fill();return}
  if(k==='estrella'){for(let i=0;i<10;i++){const a=-1.5708+i*.6283,l=i%2?r*.45:r;c[i?'lineTo':'moveTo'](x+Math.cos(a)*l,y+Math.sin(a)*l)}c.fill();return}
  for(let i=0;i<5;i++){c.beginPath();c.arc(x+Math.cos(-1.57+i*1.2566)*r*.55,y+Math.sin(-1.57+i*1.2566)*r*.55,r*.38,0,7);c.fill()}
 }
 function lomos(sacados=[],texto='Seis lomos gordos, cada uno con un dibujo. Se salen del estante, como palancas.'){
  const q=Q()
  const sacar=k=>{
   const n=[...sacados,k];sound('menu')
   if(CLAVE[n.length-1]!==k)return lomos([],'Clac. Todos vuelven a su sitio de golpe. Ese no era el orden.')
   if(n.length<6)return lomos(n,'El libro queda afuera. Algo cede dentro de la pared.')
   q.lomos=true;sound('win');save()
   RONDA.mostrar({titulo:'Los seis afuera',subtitulo:'Los lomos, en ese orden, deletrean un nombre',texto:'A-M-P-A-R-O. Seis cerrojos se corren en la puerta del despacho.',acciones:[['Ir a la puerta',()=>{RONDA.cerrar();SITIOS.repasar()}]],volver:null,pintar:c=>pintaLomos(c,CLAVE,true)})
  }
  RONDA.mostrar({titulo:'El estante de los seis lomos',subtitulo:sacados.length+' de 6 afuera',texto,
   acciones:[...LOMOS.map(([k])=>['Sacar el del '+({sol:'sol',rio:'río',monte:'monte',luna:'cuarto de luna',flor:'dibujo de flor',estrella:'lucero'})[k],()=>sacar(k),sacados.includes(k)]),['Dejarlo',()=>RONDA.cerrar()]],
   volver:null,pintar:c=>pintaLomos(c,sacados),tocar:(x,y)=>{const i=Math.floor((x-44)/94);if(i>=0&&i<6&&y>40&&y<380&&!sacados.includes(LOMOS[i][0]))sacar(LOMOS[i][0])}})
 }
 function pintaLomos(c,sacados,letras=false){
  c.fillStyle='#2a141c';c.fillRect(0,0,640,416);c.fillStyle='#714534';c.fillRect(20,20,600,376);c.fillStyle='#3a1e22';c.fillRect(34,34,572,348)
  const orden=letras?CLAVE.map(k=>LOMOS.find(l=>l[0]===k)):LOMOS
  orden.forEach(([k,letra,color],i)=>{const x=50+i*94,fuera=!letras&&sacados.includes(k),y=fuera?86:56;c.fillStyle='#14090c';c.fillRect(x+6,y+6,72,300);c.fillStyle=color;c.fillRect(x,y,72,300);c.fillStyle='#ffffff33';c.fillRect(x+4,y,8,300);c.fillStyle='#e8b83c';c.fillRect(x,y+24,72,8);c.fillRect(x,y+262,72,8);signo(c,k,x+36,y+80,22);if(letras){c.fillStyle='#fff6d0';c.font='bold 44px monospace';c.fillText(letra,x+24,y+200)}})
  c.fillStyle='#8a5a34';c.fillRect(34,382,572,14)
 }
 function mirarAbajo(){
  RONDA.mostrar({titulo:'Desde la barandilla',subtitulo:'Lo que abajo eran piedritas sueltas',texto:'Una rueda de seis medallones. Una flechita en el borde marca por cuál se empieza, y van como anda el reloj.',acciones:[['Retenerlo',()=>RONDA.cerrar()]],volver:null,pintar:c=>FASE8.lapiz.lamina(c,P+'-lamina-lomos')})
 }
 // Despacho: tres paneles, uno hueco, y el ritmo del bastón. Ismael hace ronda; si le ve, le acompaña sin más.
 const ronda=()=>Math.floor(now()/1000)%24<8
 function panel(n){
  const q=Q()
  if(n<2){sound('sello');return avisar('Toc. Macizo. La llama de la vela de al lado ni se mueve.')}
  if(!q.panel){q.panel=true;sound('sello');save();return avisar('Tummm. Hueco. Y la vela se inclina hacia la rendija: por ahí corre aire.')}
  if(api.enRonda())return habla(ISMAEL,'Ismael',['0:¿Se le ofrece algo? El señor no gusta que le toquen la madera.','1:Venga, le acompaño a ver los libros. Yo vuelvo a bajar al rato. Suelo tardar.'],()=>{colocar(casaDe(ALTA),[10,4],0);presentar('Galería alta','Ismael le acompañó sin una mala cara')})
  golpes([])
 }
 function golpes(dados,texto='El panel está hueco, pero no cede a la fuerza. Parece esperar una manera de llamar.'){
  const q=Q(),dar=k=>{
   const n=[...dados,k];sound('sello')
   if('LLC'[n.length-1]!==k)return golpes([],'Nada. Silencio. Habrá que pensar cómo llama a las puertas el dueño.')
   if(n.length<3)return golpes(n,'Suena dentro, como si algo contara con usted.')
   q.pasadizo=true;RONDA.cerrar();sound('puerta');save();avisar('El panel gira sobre su eje. Detrás bajan unos escalones de piedra.')
  }
  RONDA.mostrar({titulo:'Llamar al panel',subtitulo:q.ritmo?'Usted recuerda el bastón en la cena':'¿Cómo llamaría el dueño de la casa?',texto:texto+(dados.length?' ('+dados.map(k=>k==='L'?'largo':'corto').join(', ')+')':''),
   acciones:[['Golpe largo',()=>dar('L')],['Golpe corto',()=>dar('C')],['Dejarlo',()=>RONDA.cerrar()]],volver:null,
   pintar(c){c.fillStyle='#3a4a3a';c.fillRect(0,0,640,416);c.fillStyle='#5a3428';c.fillRect(170,30,300,360);c.fillStyle='#8a5a34';c.fillRect(200,60,240,300);c.fillStyle='#714534';c.fillRect(228,88,184,244);c.fillStyle='#e8b83c';c.fillRect(304,194,32,32);dados.forEach((k,i)=>{c.fillStyle='#fff0c0';c.fillRect(230+i*70,366,k==='L'?48:18,10)})}})
 }

 // ───────── reconocer una pieza ─────────
 function examinar(i){
  const p=PIEZAS[i]
  if(!oida(p))return RONDA.mostrar({titulo:p.n,subtitulo:'Ficha de la casa',texto:p.ficha+' No dice de quién era. Todavía nadie le ha contado cómo reconocerla.',acciones:[['Dejarla',()=>RONDA.cerrar()]],volver:null,pintar:c=>{mesaRonda(c);dibujoPieza(c,i,80,10,2)}})
  comparar(i,-1)
 }
 function comparar(i,z){
  const p=PIEZAS[i],pinta=c=>{
   mesaRonda(c);dibujoPieza(c,i,20,70,1.25);dibujoFoto(c,i,360,60,1.1)
   c.fillStyle='#f4ecd8';c.font='bold 16px monospace';c.fillText('LA PIEZA',120,44);c.fillText('LA FOTO VIEJA',420,44)
   if(z>=0){const [, ,x,y]=p.zonas[z];c.strokeStyle='#ffe066';c.lineWidth=4;c.beginPath();c.arc(20+x*2.5,70+y*2.5,26,0,7);c.stroke()}
  }
  RONDA.mostrar({titulo:p.n,subtitulo:p.quien+' la describió así',
   texto:z<0?p.testimonio.map(t=>t.slice(2)).join(' ')+' ¿Qué parte de la pieza lo prueba?':p.zonas[z][1],
   acciones:[...p.zonas.map((q,n)=>['Mirar: '+q[0].toLowerCase(),()=>{sound('menu');comparar(i,n)},n===z]),...(z>=0?[['Esa es la prueba',()=>{if(z===p.prueba)atribuir(i);else fallo(i,'La marca que señaló no está en el testimonio. Don Laureano cobraría por esa prueba.')}]]:[]),['Dejarla',()=>RONDA.cerrar()]],
   volver:null,pintar:pinta,tocar:(x,y)=>{const n=p.zonas.findIndex(q=>Math.hypot(20+q[2]*2.5-x,70+q[3]*2.5-y)<30);if(n>=0)comparar(i,n)}})
 }
 function fallo(i,texto){
  const q=Q(),p=PIEZAS[i];q.fallos[p.id]=(q.fallos[p.id]||0)+1;sound('sello');save()
  RONDA.mostrar({titulo:'No alcanza',subtitulo:'La pieza se queda donde está',texto,acciones:[['Volver a mirar',()=>comparar(i,-1)],['Dejarla por ahora',()=>RONDA.cerrar()]],volver:null,pintar:c=>{mesaRonda(c);dibujoPieza(c,i,200,60,1.5);FASE8.lapiz.busto(c,LAU,8,208,0,2)}})
 }
 function atribuir(i){
  const p=PIEZAS[i],nombres=[p.quien,p.vendedor,p.otro],r=FASE8.azar(p.id,3),orden=[0,1,2].map(n=>nombres[(n+r)%3])
  RONDA.mostrar({titulo:'¿De quién es?',subtitulo:p.n,texto:'La prueba cuadra. Ahora el nombre: quien la tuvo no siempre es quien podía venderla.',
   acciones:[...orden.map(n=>[n,()=>{
    if(n!==p.quien)return fallo(i,n===p.vendedor?'Ese es quien se la vendió, no su dueño. El recibo dice eso, y nada más.':'Nada une a esa persona con la marca. Hay que volver a mirar.')
    const q=Q();pon(q.probadas,p.id);sound('win');save()
    const sigue=()=>{RONDA.cerrar();SITIOS.repasar();avisar('Lleva consigo '+p.n.toLowerCase()+'. Entréguela en persona: '+p.quien+'.')}
    RONDA.mostrar({titulo:'Procedencia probada',subtitulo:p.quien,texto:'Don Laureano asiente despacio: «Yo compro; no robo. Si prueba que no era de quien me la vendió, o que la malvendió, vuelve. Lléveselo usted».',acciones:[['Envolverla con cuidado',sigue]],volver:null,pintar:c=>{mesaRonda(c);dibujoPieza(c,i,200,60,1.5);FASE8.lapiz.busto(c,LAU,8,208,0,2)}})
   }]),['Todavía no',()=>RONDA.cerrar()]],volver:null,pintar:c=>{mesaRonda(c);dibujoPieza(c,i,80,10,2)}})
 }

 // ───────── el enfrentamiento: argumentos y pruebas ─────────
 const RONDAS=[
  {dice:'«Cada peso que pagué está en un recibo. Pagué, y pagué a quien era».',vale:(k,p)=>p&&!p.derecho,cede:'Lee el nombre del recibo y el del dueño. No son el mismo. Se acomoda el anillo.'},
  {dice:'«Varios me la vendieron con su propia mano. Nadie les puso un arma».',vale:(k,p)=>p&&p.derecho,cede:'«El apuro no es un precio», le contestan desde atrás. Él no discute con quien le vendió.'},
  {dice:'«Conmigo están mejor cuidadas que en cualquiera de esas casas».',vale:k=>k==='bitacora',cede:'Pasa las hojas del chofer: loza rota, lluvia, un baúl al suelo. «No se anota», lee, y calla.'},
  {dice:'«Sin mí esas historias se habrían muerto. Nadie las usaba».',vale:(k,p)=>p&&p.usada,cede:'Volvió a sonar, a batir, a pesar. Lo que se usa no se ha muerto. Golpea el piso, una sola vez.'},
  {dice:'«El que tiene el papel cuenta la historia. Así ha sido siempre».',vale:k=>k==='carta',cede:'«Tres reales. Trastos». Toma la tarjeta con las dos manos. Por primera vez no tiene frase.'},
 ]
 const puedeDisputar=()=>{const q=Q();return q.devueltas.length>=3&&q.bitacora&&q.carta&&(!q.final||q.final==='porton'&&q.devueltas.length>q.intentos||q.final==='guia'&&q.devueltas.length>=10&&q.oferta!=='si')}
 function disputa(){
  const q=Q()
  if(q.final==='casa')return lau(['0:La casa ya no es mía. Vine por el dedal. Se me había quedado.'])
  if(q.final==='guia'&&!puedeDisputar())return lau(['0:Voy por la ficha cuarenta. «Perteneció a». Tengo mala letra para eso.'])
  if(q.final&&!puedeDisputar())return lau(['0:Ya hablamos. Traiga más y volvemos a hablar.'])
  if(q.devueltas.length<3)return lau(['0:¿Disputar? ¿Con qué? Devolvió '+q.devueltas.length+'. Tres, por lo menos.','1:Suba cuando tenga quien le respalde. Aquí abajo las opiniones no pesan.'])
  if(!q.bitacora||!q.carta)return lau(['0:Trae gente, bien. Pero le falta conocer la casa.',q.bitacora?'3:Pregúntele a mis estatuas lo que yo no le voy a contar.':'0:Yo cuido lo mío. Si cree otra cosa, búsquelo en la cochera.'])
  lau(['0:Entonces vamos. Yo afirmo y usted me contradice con algo que se pueda tocar.'],()=>asalto(0,0,'Detrás de usted están los que recuperaron lo suyo.'))
 }
 function pruebas(){
  return [...PIEZAS.filter(devuelta).map(p=>[p.id,p.n+' ('+p.quien+')',p]),['bitacora','La bitácora del chofer'],['carta','La tarjeta del remate de Amparo M.']]
 }
 const rondasDe=()=>RONDAS.filter(r=>pruebas().some(([k,,p])=>r.vale(k,p)))
 function pintaDisputa(c,gesto){
  const im=(urge(P+'-lamina-boveda'),ART[P+'-lamina-boveda']);if(im)c.drawImage(im,0,0);else mesaRonda(c)
  FASE8.lapiz.busto(c,LAU,424,20,gesto,2)
  PIEZAS.filter(devuelta).slice(0,6).forEach((p,i)=>FASE8.lapiz.busto(c,p.anda,8+i*104,312,1,1))
 }
 function asalto(n,errores,texto){
  const q=Q(),lista=rondasDe(),vendio=q.oferta==='si',total=lista.length+(vendio?1:0)
  if(n>=total)return desenlace()
  const sube=(t,e=errores)=>{
   if(e>=3)return RONDA.mostrar({titulo:'Se le fue la tarde',subtitulo:'Don Laureano se pone de pie',texto:'«Tres veces me ha traído algo que no viene al caso. Vuelva con la cabeza fría. Yo no me muevo».',acciones:[['Retirarse',()=>RONDA.cerrar()]],volver:null,pintar:c=>pintaDisputa(c,1)})
   asalto(n,e,t)
  }
  if(n>=lista.length)return RONDA.mostrar({titulo:'«Y usted me vendió la suya»',subtitulo:'Pone sobre la mesa la hoja de Aurora',texto:'«Sesenta cacaos. Tardó poco en averiguar su precio». Todos le miran.',
   acciones:[['«Es verdad. Me equivoqué y la quiero de vuelta»',()=>{sound('win');asalto(n+1,errores,'Nadie se ríe. Una de las que recuperó lo suyo dice: «Yo también vendí».')}],['«Eso fue distinto»',()=>{sound('sello');sube('«¿Distinto? Todos fueron distintos, según cada quien».',errores+1)}],['«Yo no vendí nada»',()=>{sound('sello');sube('Enseña el recibo con su letra. Mentirle a él es regalarle la razón.',errores+1)}]],volver:null,pintar:c=>pintaDisputa(c,1)})
  const r=lista[n]
  RONDA.mostrar({titulo:r.dice,subtitulo:'Argumento '+(n+1)+' de '+total+(errores?' · fallos '+errores+' de 3':''),texto:texto+' ¿Con qué le contradice?',
   acciones:[...pruebas().map(([k,nombre,p])=>[nombre,()=>{
    if(r.vale(k,p)){sound('win');asalto(n+1,errores,r.cede)}else{sound('sello');sube('«Eso no contradice lo que acabo de decir», responde sin alzar la voz.',errores+1)}
   }]),['Dejarlo para otro día',()=>RONDA.cerrar()]],volver:null,pintar:c=>pintaDisputa(c,texto===r.cede?3:0)})
 }
 function desenlace(){
  const q=Q(),n=q.devueltas.length,f=n>=10&&q.oferta!=='si'?'casa':n>=7?'guia':'porton'
  RONDA.cerrar()
  const porque=['0:Cuando yo tenía ocho años remataron el baúl de mi madre. Tres reales.','0:Ese señor contó que ella era una cualquiera. Tenía el papel. Le creyeron.','3:Lo que colecciono no son cosas, muchacho. Colecciono la última palabra.','4:No le pido que me disculpe. Hice con otros lo que me hicieron, y con recibo.']
  const fin={
   casa:['0:Quédese con la casa. Que cada ficha diga de quién fue y quién la contó.','0:Yo me bajo a Mérida. Me llevo el dedal, que ese sí es mío.'],
   guia:['0:Déjeme quedarme de escribiente. Sé de dónde salió cada cosa, hasta las que mentí.',q.oferta==='si'?'0:Y tome su hoja. Ponga usted la ficha.':'0:Las fichas nuevas las firmo yo y las corrige el que sepa.'],
   porton:['0:Abriré el portón los domingos, con los nombres de los dueños a la vista.','0:Lo demás no. Si prueba más, vuelva. Aquí estaré.'],
  }[f]
  lau([...porque,...fin],()=>{
   q.final=f;q.intentos=n;if(f==='guia'&&q.oferta==='si')q.hoja=true;sound('win');save();SITIOS.repasar()
   avisar({casa:'La hacienda es ahora la Casa de las Memorias. Se puede volver cuando quiera.',guia:'La Memoria abre sus puertas, con las fichas en rehacer.',porton:'La Memoria abrirá los domingos. Falta devolver más.'}[f])
  })
 }

 function cosas(l){
  const q=Q(),id=l.id
  if(id===CAMINO){
   const r=[]
   r.push(cosa(29,10,q.cenado?'Entrar a la cochera':'Puerta de la cochera',()=>{if(!Q().cenado)return avisar('Cerrada con llave. La llave la tiene Ismael, y no la suelta antes de la cena.');FASE8.pasar(COCHERA,[10,11],'Cochera')}))
   if(q.final==='casa')r.push(cosa(20,9,'Leer el letrero nuevo',()=>avisar('CASA DE LAS MEMORIAS. Entrada libre. «Cada cosa con el nombre de quien la vivió».')))
   return r
  }
  if(id===BIBLIO)return [cosa(10,7,'Mirar las teselas',()=>avisar('De cerca son piedritas de colores, sin pies ni cabeza. Habría que verlas desde más arriba.'))]
  if(id===ALTA){const r=[cosa(10,9,'Asomarse a la barandilla',mirarAbajo),cosa(2,6,'El estante de los seis lomos',()=>q.lomos?avisar('Los seis siguen afuera: A-M-P-A-R-O.'):lomos())]
   r.push(cosa(10,1,'Puerta del despacho',()=>{if(!Q().lomos)return avisar('No tiene cerradura: tiene seis cerrojos por dentro, y un cable que va al estante.');estancia(DESPACHO,[8,8],'Despacho')}))
   return r}
  if(id===COMEDOR)return [cosa(3,6,'Sentarse a la mesa',sentarse),cosa(5,2,'Mirar el retrato',()=>avisar(MIRAR.retrato))]
  if(id===COCHERA)return [...CARROS.map(([x,y,n,t])=>cosa(x,y,n,()=>avisar(t))),cosa(15,9,'Abrir la guantera del Relámpago',guantera)]
  if(id===JARDIN)return [...ESTATUAS.map(([x,y],i)=>cosa(x,y,'Girar la estatua',()=>girar(i))),cosa(15,11,'Mirar la fuente',fuente)]
  if(id===MUSEO){
   const r=MUSEO_ORDEN.map((k,n)=>{const i=POR(k),p=PIEZAS[i],[x,y]=VITRINAS[n];return probada(p)||devuelta(p)?cosa(x,y,'Vitrina vacía',()=>avisar('Queda la sombra en el terciopelo. La ficha sigue mintiendo: '+p.ficha)):cosa(x,y,'Examinar '+p.n.toLowerCase(),()=>examinar(i))})
   return r
  }
  if(id===DESPACHO){
   const r=[cosa(2,2,'Tocar el panel',()=>panel(0)),cosa(7,2,'Tocar el panel',()=>panel(1)),cosa(8,5,'Mirar el escritorio',()=>avisar(q.oferta==='si'&&!q.hoja?'Bajo el cristal, la hoja de Aurora. Ficha: «Adquirida por sesenta cacaos».':'Fichas en blanco, tinta y un dedal de costurera usado como pisapapeles.'))]
   r.push(cosa(12,1,q.pasadizo?'Bajar por el pasadizo':'Tocar el panel',()=>Q().pasadizo?estancia(BOVEDA,[9,9],'Bóveda'):panel(2)))
   return r
  }
  if(id===BOVEDA){
   const r=[cosa(11,5,'Hablar con don Laureano',disputa)]
   for(const k in BOVEDA_SITIOS){const i=POR(k),p=PIEZAS[i],[x,y]=BOVEDA_SITIOS[k];if(!probada(p)&&!devuelta(p))r.push(cosa(x,y,'Examinar '+p.n.toLowerCase(),()=>examinar(i)))}
   return r
  }
  return []
 }

 function figuras(l){
  const q=Q(),r=[],id=l.id
  const quien=(id,x,y,dir=0,paso=0)=>({x,y,dibuja(){pide('anda-'+id);person(id,x,y,dir,paso)}})
  const paso=()=>motion.matches?0:[1,2,3,2][Math.floor(now()/220)%4]
  if(id===CAMINO){
   // Los perros de la casa ladran cuando alguien se acerca; no muerden.
   for(const [tx,ty] of [[24,11],[7,14]]){const X=tx*T+16,Y=pies(ty);r.push({x:X,y:Y,dibuja(){const cerca=Math.abs(s.x-tx)+Math.abs(s.y-ty)<5;celda(cerca&&Math.floor(now()/260)%2?7:6,X,Y)}})}
   const t=now()/9000%2,u=t<1?t:2-t;r.push(quien(ISMAEL,Math.round((11+u*9)*T),pies(14),t<1?2:1,paso()))
  }
  if(id===COMEDOR){r.push(quien(LAU,16*T+14,pies(6)-2,1));r.push(quien(ISMAEL,17*T+16,pies(8),1))}
  if(id===MUSEO){
   MUSEO_ORDEN.forEach((k,n)=>{const i=POR(k),p=PIEZAS[i],[x,y]=VITRINAS[n];if(probada(p)||devuelta(p))return
    r.push({x:x*T+16,y:pies(y)+1,dibuja(){const X=x*T+16,Y=pies(y);icono(ctx,i,X-20,Y-64);ctx.globalAlpha=.22;box(X-17,Y-66,34,36,'#d8f8ff');ctx.globalAlpha=1;box(X-13,Y-62,2,14,'#ffffff')}})})
   const t=now()/11000%2,u=t<1?t:2-t;r.push(quien(ISMAEL,Math.round((4+u*11)*T),pies(6),t<1?2:1,paso()))
  }
  if(id===BOVEDA){
   r.push(quien(LAU,11*T+16,pies(5),q.final?0:1))
   for(const k in BOVEDA_SITIOS){const i=POR(k),p=PIEZAS[i],[x,y]=BOVEDA_SITIOS[k];if(!probada(p)&&!devuelta(p))r.push({x:x*T+16,y:pies(y)+1,dibuja(){icono(ctx,i,x*T-4,pies(y)-66)}})}
   PIEZAS.filter(devuelta).slice(0,5).forEach((p,i)=>{if(puedeDisputar())r.push(quien(p.anda,(6+i*1.6)*T|0,pies(8),3))})
  }
  if(id===DESPACHO){
   if(api.enRonda()&&!q.pasadizo)r.push(quien(ISMAEL,11*T+16,pies(4),3))
   if(q.pasadizo)r.push({x:13*T,y:2*T,dibuja(){box(12*T+4,14,56,50,'#140c14');for(let k=0;k<4;k++)box(12*T+8+k*3,34+k*8,48-k*6,4,['#8a8288','#6a6472','#4a4458','#2a2634'][k])}})
  }
  if(id===JARDIN){
   ESTATUAS.forEach(([x,y],i)=>r.push({x:x*T+16,y:pies(y)+1,dibuja(){celda(2+q.estatuas[i],x*T+16,pies(y)-18)}}))
   if(fuenteAbierta()&&!q.carta)r.push({x:15*T+16,y:pies(11)+2,dibuja(){box(15*T+4,pies(11)-10,24,12,'#140c14');box(15*T+9,pies(11)-7,14,7,'#f4ecd8')}})
  }
  return r
 }

 function secretos(l){
  const q=Q()
  if(l.id===JARDIN&&!q.carta)return [{x:15,y:11,luz:'azul'}]
  if(l.id===COCHERA&&!q.bitacora)return [{x:15,y:9,luz:'morado'}]
  if(l.id===DESPACHO&&!q.pasadizo)return [{x:12,y:2,luz:'oro'}]
  return []
 }
 const noticias=()=>{const q=Q();return q.final==='casa'?['La hacienda La Memoria, en Mérida, es ahora casa abierta: cada pieza lleva el nombre de su gente.']
  :q.final?['Don Laureano Montenegro admite errores en sus fichas y abre su hacienda al público.']
  :q.devueltas.length?['Vuelven a sus casas piezas que estaban en una colección privada de Mérida.']:[]}
 const diario=()=>[{n:'El Coleccionista',cara:()=>LAU,si:()=>Q().oidos.length>0||Q().vendidos.length>0||Q().conocido,
  dice:()=>{const q=Q(),van=PIEZAS.filter(p=>oida(p)&&!devuelta(p));return ['Piezas devueltas: '+q.devueltas.length+' de '+PIEZAS.length+'.',
   ...probadas().map(p=>'Lleva consigo '+p.n.toLowerCase()+': es de '+p.quien+'.'),
   ...van.filter(p=>!probada(p)).slice(0,5).map(p=>p.quien+' busca '+p.n.toLowerCase()+'.'),
   !q.conocido?'Todavía no le ha visto la cara.':!q.cenado?'Le espera a cenar: el camino sale de Mérida.':!q.lomos?'En la biblioteca hay algo que solo se ve desde arriba.':!q.pasadizo?'El despacho suena hueco en alguna parte.':q.final?'Quedó contado quién era dueño de qué.':'Espera abajo, en la bóveda.',...q.final?['Él coleccionaba la última palabra: a su madre se la quitaron con un recibo.']:[]]}}]
 const probadas=()=>PIEZAS.filter(probada)
 function final(){
  const q=Q();if(!q.final)return []
  const p=PIEZAS.find(p=>devuelta(p)&&!p.sagrada)
  const r=[]
  if(p){const [x,y]=enPuerta(p.puerta,0,3)(LUGARES[p.pueblo]);r.push({orden:74,quien:p.quien,texto:p.n+' está donde estuvo siempre. Los nietos ya saben quién la usó.',lugar:p.pueblo,x,y,gente:[p.anda],hora:10})}
  r.push(q.final==='casa'?{orden:75,quien:'Casa de las Memorias',texto:'El portón quedó abierto. Cada ficha empieza igual: «Esto es de», y sigue un nombre.',lamina:P+'-lamina-casa',lugar:CAMINO,x:16,y:13,gente:[ISMAEL],hora:11,baila:true,pueblo:'andes'}
   :{orden:75,quien:q.final==='guia'?DON:'Ismael',texto:q.final==='guia'?'Don Laureano tacha «adquirido» y escribe «perteneció a». Va por la ficha cuarenta.':'Los domingos se abre el portón, con los nombres de los dueños a la vista.',lugar:CAMINO,x:16,y:13,gente:[q.final==='guia'?LAU:ISMAEL],hora:16,pueblo:'andes'})
  return r
 }
 function llegar(l){
  if(l.id.startsWith(P)){pide(P,P+'-iconos','anda-'+LAU,'anda-'+ISMAEL);if(l.id===MUSEO||l.id===BOVEDA)pide(P+'-piezas',P+'-fotos')}
 }

 const api={PIEZAS,MUSEO_ORDEN,VITRINAS,BOVEDA_SITIOS,CLAVE,MIRADA,enRonda:ronda,examinar,disputa,rondasDe,pruebas,puedeDisputar}
 FASE8.modulo({id:ID,
  nuevo:()=>({vendidos:[],oidos:[],probadas:[],devueltas:[],fallos:{},oferta:'',conocido:false,cenado:false,ritmo:false,lomos:false,estatuas:[0,3,1,2],carta:false,bitacora:false,panel:false,pasadizo:false,final:'',intentos:0,hoja:false}),
  objetos,gente,vecinos,hablar,cosas,figuras,secretos,noticias,diario,final,llegar,
  imagenes:[],
 })
 return api
})()
