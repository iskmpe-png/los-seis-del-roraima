'use strict'
// Fase 08 · Propuesta 02. Lo que ya está dibujado en los interiores se abre, se enciende y se registra (FASE8.mueble);
// en la calle, timbres, bancos de plaza y teléfonos públicos; y en Boconó una gaveta que guarda la foto de un cuarto cerrado.
const TRASTOS=(()=>{
 const mio=()=>FASE8.de('objetos')
 const T_=32,NUEVO='#8fd0ff'
 // ───── La región manda en el habla.
 const REGION={caracas:'caracas',valencia:'costa',costa:'costa','ruta-morrocoy':'costa','ruta-pittier':'costa','ruta-aragua':'costa','ruta-yaracuy':'costa',
  maracaibo:'zulia',cabimas:'zulia','ruta-petrolera':'zulia','ruta-puente':'zulia',andes:'andes',bocono:'andes','ruta-paramo':'andes','ruta-cafetales':'andes','ruta-piedemonte':'andes',
  barquisimeto:'lara',quibor:'lara',carora:'lara','ruta-semiarido':'lara',barinas:'llano',elorza:'llano',saman:'llano',santarosalia:'llano','ruta-llano':'llano','ruta-apure':'llano',
  porlamar:'oriente',tucupita:'oriente',delta:'oriente',caripe:'oriente','ruta-oriente':'oriente','ruta-morros':'oriente','ruta-ferry':'oriente','ruta-delta':'oriente',
  coro:'coro','ruta-cardones':'coro','ruta-falcon':'coro',canaima:'guayana',gransabana:'guayana',amazonas:'guayana',orinoco:'guayana','ruta-guayana':'guayana','ruta-ayacucho':'guayana',escuela:'guayana'}
 const region=(id=aqui())=>REGION[id]||'llano'

 // ───── Hallazgos: [clase, región ('*' cualquiera), texto, premio]. Premio: {da,n} objeto, {cacao}, {tarjeta}, {carta}, {pista}.
 const H=[]
 const h=(k,r,t,p)=>H.push({id:k+'.'+r+'.'+H.length,k,r,t,p})
 // Neveras: lo que hay detrás de la puerta dice quién come aquí.
 h('nevera','*','1:Un pote de mayonesa. Adentro no hay mayonesa: hay caraotas de ayer.')
 h('nevera','*','0:Una jarra de papelón con limón, sudando.|1:Hay una notica: «Deje algo, que no está solo».',{da:'papelon'})
 h('nevera','*','1:Media hallaca de diciembre, envuelta como un tesoro.|0:Aquí no se bota nada.',{da:'hallaca'})
 h('nevera','caracas','1:Un cachito mordido y un papel: «Era mi desayuno, chamo. NO.»',{da:'cachito'})
 h('nevera','caracas','0:Quesillo entero. Alguien cumple años burda de pronto.',{da:'quesillo'})
 h('nevera','zulia','1:Mandocas listas para la sartén. ¡Qué molleja de olor a papelón!',{da:'mandocas'})
 h('nevera','zulia','0:Patacón de ayer. Recalentado sabe a gloria, primo.',{da:'patacon'})
 h('nevera','andes','0:Queso ahumado de páramo y una trucha en salmuera. Aquí se madruga.',{da:'trucha'})
 h('nevera','andes','1:Moras en almíbar, tapadas con un platico para que nadie las vea.',{da:'moras'})
 h('nevera','lara','1:Dulce de leche de cabra escondido detrás de la lechuga.|0:¡Na’guará de escondite!',{da:'leche-cabra'})
 h('nevera','llano','0:Queso llanero duro como el verano. Con suero, camarita, se ablanda uno.',{da:'queso-llanero'})
 h('nevera','llano','1:Carne en vara envuelta en hoja de topocho. Alguien vuelve del hato.',{da:'carne-vara'})
 h('nevera','oriente','0:Empanadas de cazón crudas, contaditas. Si falta una, se sabe.',{da:'empanada'})
 h('nevera','oriente','1:Jugo de merey recién hecho, mijo. ¡’Tá bueno!',{da:'jugo-merey'})
 h('nevera','coro','0:Agua en botella de refresco y queso de cabra. Sobrio, como el cují.',{da:'leche-cabra'})
 h('nevera','costa','1:Majarete con canela y una cocada. Aquí el dulce manda, mi amor.',{da:'majarete'})
 h('nevera','guayana','0:Casabe con catara. Un bocado y se despierta el más dormido.',{da:'casabe-catara'})
 h('nevera','guayana','1:Jugo de manaca morado, como el atardecer del río.',{da:'manaca'})
 h('neveraVidrio','*','0:Frío sabroso y botellas en fila.|1:Se mira con los ojos: eso se paga en la caja.')
 h('neveraVidrio','*','1:Se empaña el vidrio. Alguien dibujó un corazón con el dedo.')
 h('neveraVidrio','*','0:Atrás hay una bolsita con hielo para un golpe de béisbol.|1:«No tocar, es de Wuilker».')
 h('neveraVidrio','*','1:La puerta suspira y el calor se asusta. Cierre, que se gasta la luz.')
 // Cofres y baúles.
 h('cofre','*','0:Sábanas dobladas con olor a naftalina y, debajo, un sobre.|1:Dice «Para una emergencia». Quedan veinte cacaos.',{cacao:20})
 h('cofre','*','0:Una vela bendita envuelta en un pañuelo.|1:La de cuando se va la luz.',{da:'vela'})
 h('cofre','*','1:Un trompo sin guaral y una perinola sin palito.|0:La infancia, por partes.',{da:'trompo'})
 h('cofre','*','0:Un atado de cartas viejas. La primera empieza: «Mamá, aquí se come bien, no llore».',{carta:'hijo'})
 h('cofre','*','1:Un diploma de «Mejor compañero, sexto grado». Está forrado en plástico.')
 h('cofre','caracas','0:Una gorra de beisbol firmada por nadie famoso.|1:Pero «firmada», vale.',{cacao:12})
 h('cofre','zulia','1:Un traje de gaitero con lentejuelas. Vos brillarías desde el puente.')
 h('cofre','andes','0:Una ruana que huele a fogón. Doblada con un respeto que da pena tocarla.')
 h('cofre','lara','1:Las cuerdas de repuesto de un cuatro y una estampita.|0:Aquí se toca y se reza.')
 h('cofre','llano','0:Un par de alpargatas nuevas, sin estrenar. Guardadas para el joropo grande.',{da:'alpargatas'})
 h('cofre','oriente','1:Perlas de fantasía y un caracol que todavía suena a mar.',{cacao:15})
 h('cofre','coro','0:Un mapa de salinas dibujado a lápiz, con una equis junto a un cují.',{pista:true})
 h('cofre','costa','1:Cueros de repuesto para un tambor de San Juan. Huelen a fiesta.')
 h('cofre','guayana','0:Cestas pequeñas de fibra, tejidas con paciencia. No se tocan sin permiso.')
 // Escritorios.
 h('escritorio','*','0:En la gaveta: gomas, un lápiz mordido y una tarjeta telefónica a medio usar.',{tarjeta:3})
 h('escritorio','*','1:Una lista: «Pagar la luz. Llamar a la tía. NO llamar a Ramoncito».',{carta:'lista'})
 h('escritorio','*','0:Una carta sin enviar: «Si vuelves, la mata de mango te guarda sombra».',{carta:'mango'})
 h('escritorio','*','0:Recibos amarrados con liga. Debajo, unos cacaos para el pasaje.',{cacao:18})
 h('escritorio','*','1:Un crucigrama resuelto a la mitad. En una casilla dice «ni idea».')
 h('escritorio','caracas','0:Boletos del metro viejos y una nota: «Capitolio a las 5, sin falta».')
 h('escritorio','zulia','1:La letra de una gaita tachada mil veces. El coro dice «¡Qué molleja!».',{carta:'gaita'})
 h('escritorio','andes','0:Un cuaderno de recetas de pisca, con manchas de caldo como firma.')
 h('escritorio','lara','1:Un dibujo de un obelisco con un solazo encima.|0:Alguien quiere mucho su ciudad.')
 h('escritorio','llano','0:Una libreta de ganado: «La Pintada parió. Le puse Aurora, como la maestra».')
 h('escritorio','oriente','0:Un horario de peñeros con una nota: «Si hay mar de leva, ni preguntes».')
 h('escritorio','coro','0:Fotos de las ventanas de hierro, fechadas una por una. Alguien las cuenta.')
 // Libreros.
 h('librero','*','1:Entre dos libros, un billete prensado. Lo guardó y se le olvidó.',{cacao:25})
 h('librero','*','0:Una foto de una fiesta: todos con gorritos, uno llorando.|1:El cumpleañero.')
 h('librero','*','1:Un recetario con la página de la cachapa doblada y engrasada.|0:Página 12, la favorita.')
 h('librero','*','0:«Cuentos de la sabana». Un capítulo subrayado: «El Silbón se oye lejos cuando está cerca».')
 h('librero','*','0:Cae una flor seca de un diccionario, justo en la palabra «regresar».',{carta:'flor'})
 h('librero','caracas','1:Un álbum de barajitas casi completo. Falta la 47. Siempre falta la 47.')
 h('librero','zulia','0:Un libro sobre el puente del lago con la dedicatoria: «Para que no te vayáis».')
 h('librero','andes','0:Versos al frailejón, copiados a mano con letra muy derechita.',{carta:'frailejon'})
 h('librero','llano','1:Un libro de coplas lleno de papelitos. Cada papelito, una respuesta a otra copla.')
 h('librero','oriente','0:Un libro de la Virgen del Valle con estampitas de todos los años.')
 h('librero','coro','0:Un tomo sobre médanos. Alguien anotó al margen: «y sin embargo se mueven».')
 h('librero','guayana','0:Un cuaderno con nombres de ríos y de la gente que los cruza.')
 // Camas: debajo de la almohada.
 h('cama','*','1:Bajo la almohada, un sobre con la plata de las arepas del mes.|0:Mejor no preguntar cuánto.',{cacao:30})
 h('cama','*','0:Un diario con candado y una notica: «Si lo abres, te sale el Coco».')
 h('cama','*','1:Una media sola. Lleva meses buscando pareja.')
 h('cama','andes','0:Debajo del colchón, hojas de eucalipto contra el catarro.',{da:'eucalipto'})
 h('cama','zulia','1:Un abanico de palma. Sin él, vos no dormís en este calor.')
 h('cama','llano','0:Un pañuelo con un nudo. Adentro, un azabache para espantar el mal.',{da:'azabache'})
 h('cama','coro','0:Una foto de un marinero detrás del colchón. Guardada bien.',{carta:'marinero'})
 h('cama','oriente','1:Un caracol chiquito. Para oír el mar cuando uno anda lejos.')
 // Mesas.
 h('mesa','*','1:Debajo del mantel, una mancha de café del tamaño de un estado.')
 h('mesa','*','0:Un dominó a medio jugar. El doble seis lleva horas esperando su turno.')
 h('mesa','*','1:Unas monedas sobre la tabla y una nota: «para el que venga con hambre».',{cacao:10})
 h('mesa','caracas','0:Una guayoyera tibia. ¿Quién dijo que en Caracas nadie tiene tiempo?',{da:'guayoyo'})
 h('mesa','zulia','1:Restos de una partida de truco zuliano. Alguien hizo trampa y firmó.')
 h('mesa','andes','0:Papas de páramo en el centro, humeando. Sírvase, mano.',{da:'papas'})
 h('mesa','lara','1:Un cuatro de juguete sobre la mesa. Le falta una cuerda y le sobra cariño.')
 h('mesa','llano','0:Un pocillo de café cerrero y un sombrero esperando que escampe.')
 h('mesa','oriente','1:Espinas de pescado en un plato limpiecito. Aquí se come hasta el gusto.')
 h('mesa','coro','0:Sal en grano en un frasco, por si hace falta espantar algo.',{da:'sal'})
 h('mesa','guayana','0:Una torta de casabe partida en cuatro: alguien cuenta bocas.',{da:'cazabe'})
 // Asientos: entre los cojines o bajo la mecedora.
 h('asiento','*','1:Entre los cojines, tres cacaos, un botón y el control que todos buscaban.',{cacao:8})
 h('asiento','*','0:Se sienta un momento. Cruje como contando un chisme viejo.')
 h('asiento','*','1:Debajo, un tejido a medio hacer con las agujas clavadas.|0:No las pise.')
 h('asiento','llano','0:El chinchorro aún guarda el calor de la siesta. Camarita, aquí nadie madruga dos veces.')
 h('asiento','zulia','1:La mecedora suena a gaita si se mece en seis por ocho.')
 h('asiento','oriente','1:Un anzuelo clavado en el cabo. ¡Muchacho ’er cará, con cuidado!',{da:'fibra'})
 // Sacos y cestas: la despensa.
 h('saco','*','0:Mete la mano entre los granos: frío y suavecito. Sale una moneda perdida.',{cacao:6})
 h('saco','*','1:Semillas de maíz escogidas, las mejores del año.',{da:'semilla-maiz'})
 h('saco','andes','0:Papas negras, rosadas y moradas. Cada color tiene su sopa.',{da:'papas'})
 h('saco','llano','0:Cacao seco que huele a chocolate antes de serlo.',{da:'cacao-bolas'})
 h('cesta','*','1:Frutas maduras. La de arriba tiene un papelito: «la mía».',{da:'papelon-mango'})
 h('cesta','*','0:Ovillos de lana y una tijera. Alguien está tejiendo algo grande.')
 h('cesta','guayana','0:Fibra recién torcida, lista para trenzar.',{da:'fibra'})
 // Cuadros: detrás.
 h('cuadro','*','1:Detrás del cuadro hay un rectángulo más claro… y un billete.|0:El escondite de siempre.',{cacao:22})
 h('cuadro','*','0:En el reverso: «Pintado por el tío. No se rían, fue su primera vez».')
 h('cuadro','*','0:Detrás, una foto de niños en un columpio. Uno saca la lengua.',{carta:'columpio'})

 // ───── Frases de los dueños. [me pillan, permiso concedido, se enoja, gracias por cerrar]
 const DUENO={
  caracas:[['4:¡Épale! ¿Qué es la vaina, chamo? Esa nevera tiene dueño.','4:¡Ey! ¿Tú registras así en tu casa?'],['1:Vale, dale, pana. Pero cierra bien, que la luz está cara.'],['4:¡Qué burda de abuso! Hoy no abres más nada aquí.'],['1:Así sí. Chévere la gente educada.']],
  zulia:[['4:¡Mirá vos! ¿Qué buscáis en mi gaveta, mijo?','4:¡Qué molleja! ¿Y vos quién os creéis, el dueño?'],['1:Bueno, vení, mirá. Pero no me desordenéis nada, primo.'],['4:¡Ah no! Cerrá eso y no me volvái a tocar nada hoy.'],['1:Eso, con respeto. Vos sí tenéis crianza.']],
  andes:[['3:Ay, mano, ¿y usted qué se le perdió ahí?','3:A la orden… pero primero se pregunta, chino.'],['1:Siendo así, mire sin pena. Y cuide lo que halle, ¿sí o qué?'],['4:No, señor. Con eso no. Hoy no le muestro nada más.'],['1:Muy amable usted. Siéntese, que hay guarapo.']],
  lara:[['4:¡Na’guará! ¿Y esa confianza?','3:¡Ah mundo! Uno se voltea y ya le están abriendo el baúl.'],['1:Vaya pues, mire. Pero deje todo como estaba.'],['4:¡Na’guará de atrevido! Se acabó la visita a mis cosas.'],['1:Vaya pues, así da gusto.']],
  llano:[['4:¡Ah malaya! ¿Camarita, y ese registro?','4:Cuñao, en el hato ajeno no se abre ni la puerta del corral.'],['1:Dele, pues. Pero lo que no es suyo, se queda en su potrero.'],['4:¡Cámara! Recoja las manos, que hoy no hay más paso.'],['1:Así es la gente seria, camarita.']],
  oriente:[['4:¡Muchacho ’er cará! ¿Qué estás fisgoneando?','3:Ay, mijo, ¿y tú no tienes casa?'],['1:’Tá bueno, compai, mira. Pero me lo dejas igualito.'],['4:¡Ya! Se acabó. Hoy no toques más na’.'],['1:’Tá bueno. Así se porta un hijo de buena madre.']],
  coro:[['3:Eso no es suyo.','3:Primero el saludo. Después la gaveta.'],['0:Mire, si quiere. Cierre contra el viento.'],['4:Hasta aquí. Hoy no.'],['0:Gracias. Así se hace.']],
  costa:[['4:¡Mi amor! ¿Y eso de registrar lo ajeno?','4:Ay, mi negro, se le van las manos.'],['1:Ay, dale, pues. Pero con cariño, que es de mi mamá.'],['4:¡Ni un cajón más, mi vida!'],['1:Qué lindo, mi amor. Así sí.']],
  guayana:[['3:Disculpe, eso es de la casa. ¿Buscaba algo?','3:Aquí se pide antes de tocar, ¿sabe?'],['0:Puede mirar. Cuídelo como si fuera de su familia.'],['4:No, por hoy no. Las cosas de la gente se respetan.'],['1:Gracias por el respeto.']]
 }
 const PRIVADO=new Set(['nevera','cofre','escritorio','librero','cama','saco','cesta'])
 const GRUPO={tinaja:'tinajero',sofa:'asiento',mecedora:'asiento',chinchorro:'asiento',cocina:'fogon',arpa:'piano'}
 const NOMBRE={nevera:'Abrir la nevera',neveraVidrio:'Abrir la nevera',cofre:'Abrir el cofre',escritorio:'Abrir la gaveta',librero:'Sacar un libro',cama:'Mirar bajo la almohada',mesa:'Revisar la mesa',
  asiento:'Sentarse un rato',saco:'Meter la mano',cesta:'Revisar la cesta',cuadro:'Mirar el cuadro',radio:'La radio',lamparaPie:'La lámpara',ventilador:'El ventilador',ventanaInterior:'La ventana',
  reloj:'Mirar la hora',tinajero:'Beber agua',maquinaCoser:'Máquina de coser',piano:'Tocar',pecera:'Los peces',gato:'Acariciar',fogon:'Destapar la olla',altar:'Encender una vela'}
 // Algunos muebles ocupan dos casillas aunque la lista anote una.
 const ANCHOS={escritorio:2,piano:2,pecera:2,televisor:2}
 function delante(l=plano()){
  if(!l.muebles)return null
  const [a,b]=frente(),x=s.x+a,y=s.y+b,m=l.muebles.find(m=>y===m[2]&&x>=m[1]&&x<m[1]+Math.max(m[3],ANCHOS[m[0]]||1)&&NOMBRE[GRUPO[m[0]]||m[0]])
  return m?{k:m[0],g:GRUPO[m[0]]||m[0],x:m[1],y:m[2],w:Math.max(m[3],ANCHOS[m[0]]||1),px:x,clave:claveDe_(m)}:null
 }
 const claveDe_=m=>s.lugar+'@'+FASE8.casaActual()+':'+m[1]+','+m[2]
 const casa=()=>s.lugar+'@'+FASE8.casaActual()

 // Lo abierto ahora mismo (no se guarda: al salir se cierra).
 let abiertos=new Map(),salta=null,cache=null
 const abierto=c=>abiertos.has(c)
 const hoy=()=>FASE8.jornada()

 // ───── Qué hay dentro: siempre lo mismo para la misma casa; la nevera se vuelve a surtir a los tres días.
 function contenido(m){
  const g=m.g,r=region(),lote=g==='nevera'?Math.floor(hoy()/3):0
  const propios=H.filter(e=>e.k===g&&e.r===r),generales=H.filter(e=>e.k===g&&e.r==='*')
  if(!propios.length&&!generales.length)return null
  // Dos de cada tres casas enseñan algo de su tierra.
  const n=FASE8.azar(m.clave+'|r'+lote,3),lista=n&&propios.length?propios:generales.length?generales:propios
  return lista[FASE8.azar(m.clave+'|h'+lote,lista.length)]
 }
 const llave=(m,e)=>m.clave+(m.g==='nevera'?'|'+Math.floor(hoy()/3):'')
 const tomado=(m,e)=>!!mio().tomado[llave(m,e)]

 function premiar(e){
  const p=e.p;if(!p)return null
  if(p.da){if(!COMERCIO.dar(s,p.da,p.n||1)){avisar('No cabe más en la mochila.');return false}return {icono:'comida',texto:'＋ '+COMERCIO.OBJETOS[p.da].n}}
  if(p.cacao){COMERCIO.ganar(s,p.cacao);return {icono:'moneda',texto:'＋ '+p.cacao+' cacaos'}}
  if(p.tarjeta){mio().tarjeta+=p.tarjeta;return {icono:'tarjeta',texto:'＋ Tarjeta telefónica ('+p.tarjeta+' llamadas)'}}
  if(p.carta){if(!mio().cartas.includes(p.carta))mio().cartas.push(p.carta);return {icono:'carta',texto:'Carta guardada en la memoria'}}
  if(p.pista){return {icono:'carta',texto:pistaCofre()}}
  return null
 }
 // Una pista verdadera: un cofre sin abrir del pueblo en que se está (o de otro cercano).
 function pistaCofre(semilla=casa()){
  const sinAbrir=id=>(LUGARES[id]?.cofres||[]).filter(c=>!s.abiertos.includes(id+':'+c.x+','+c.y)&&!c.hace&&!c.reliquia)
  let id=aqui(),lista=sinAbrir(id)
  if(!lista.length){
   const otros=Object.keys(LUGARES).filter(k=>['ciudad','pueblo','metropoli'].includes(LUGARES[k].tipo)&&sinAbrir(k).length)
   if(!otros.length)return 'La pista está gastada: ya no queda cofre escondido que contar.'
   id=otros[FASE8.azar(semilla+'|p',otros.length)];lista=sinAbrir(id)
  }
  const c=lista[FASE8.azar(semilla+'|c',lista.length)],l=LUGARES[id]
  const ns=c.y<l.h*.34?'al norte':c.y>l.h*.66?'al sur':'a media altura',eo=c.x<l.w*.34?'por el oeste':c.x>l.w*.66?'por el este':'cerca del centro'
  return 'Pista: en '+l.nombre+' queda un cofre '+ns+', '+eo+'.'
 }

 // ───── El dueño de casa.
 const duenoAqui=()=>{
  const v=vecinos.find(v=>v.g.visita)
  if(v)return v
  return /^int-(posada|arepera|bodega|abasto|colonial|andina|humilde|apto|costa|dulceria)/.test(s.lugar)?vecinos.find(v=>!v.g.sitio&&!v.g.reto&&!v.g.deFiesta&&!v.g.av&&!v.g.f8&&/posader|tendero|bodeg|arepera|due/i.test(v.g.nombre))||null:null
 }
 const frase=(r,i,semilla)=>{const l=(DUENO[r]||DUENO.llano)[i];return l[FASE8.azar(semilla,l.length)]}

 function usar(m){
  if(m.g==='nevera'||m.g==='neveraVidrio'||m.g==='cofre'||m.g==='escritorio'||m.g==='librero'||m.g==='cama'||m.g==='cuadro'){
   if(abierto(m.clave)){abiertos.delete(m.clave);sound('puerta');return}
  }
  const q=mio(),d=PRIVADO.has(m.g)?duenoAqui():null
  if(!d||q.permiso[casa()]===hoy())return revelar(m)
  const r=region(),nombre=d.g.nombre
  if(q.enojo[casa()]===hoy()){say(frase(r,2,casa()),d.g.id,nombre,d);return}
  say(frase(r,0,m.clave),d.g.id,nombre,d)
  dialogue.luego=()=>MENU.abrir(nombre+' lo mira',[
   {n:'Pedirle permiso con educación',f:()=>{q.permiso[casa()]=hoy();say(frase(r,1,casa()),d.g.id,nombre,d);dialogue.luego=()=>revelar(m)}},
   {n:'Hacerse el loco y tratar de abrir',f:()=>{q.enojo[casa()]=hoy();q.pillado++;say(frase(r,2,casa()),d.g.id,nombre,d);sound('loss')}},
   {n:'Cerrar y pedir disculpas',f:()=>{say(frase(r,3,casa()),d.g.id,nombre,d)}}])
 }

 function revelar(m){
  const q=mio()
  if(m.g==='radio'){
   q.radios[m.clave]=q.radios[m.clave]?0:1;sound(q.radios[m.clave]?'win':'menu')
   if(historia.radio(m))return
   if(!q.radios[m.clave])return avisar('Apagó la radio. Se oye el gallo del vecino.')
   const e=RADIO.EMISORAS.filter(e=>e.id!=='cero'),g=e[FASE8.azar(m.clave+'|em',e.length)]
   return say('1:«'+g.n+' '+g.mhz.toFixed(1)+'». '+g.locutor+' dice:|0:'+g.frases[(hoy()+FASE8.azar(m.clave,9))%g.frases.length],s.lider,s.heroes[0].n)
  }
  if(m.g==='lamparaPie'){const c=casa();q.luces[c]=q.luces[c]===m.clave?'':m.clave;sound('menu');return avisar(q.luces[c]?'Apagó la lámpara. La sala se queda con la luz de la ventana.':'Encendió la lámpara. La sala vuelve a ser de casa.')}
  if(m.g==='ventilador'){q.aspas[m.clave]=q.aspas[m.clave]?0:1;sound('menu');return avisar(q.aspas[m.clave]?'El ventilador se para. Ahora sí se siente el calor.':'Vuelve el fresquito. Se vuela una servilleta.')}
  if(m.g==='ventanaInterior'){
   q.ventanas[m.clave]=q.ventanas[m.clave]?0:1;sound('puerta')
   if(!q.ventanas[m.clave])return avisar('Cerró la ventana. Adentro, silencio.')
   sound(night()?'aleteo':'timbre');return say(afueraSuena(m.clave),s.lider,s.heroes[0].n)
  }
  if(m.g==='reloj'){const t=TELE.horaTexto(),p=TELE.programaAhora();sound('cadena');return say('0:El reloj marca las '+t+'.|1:A esta hora dan «'+p.n+'».',s.lider,s.heroes[0].n)}
  if(m.g==='gato'){
   sound('magia');salta={x:m.x,y:m.y,icono:'corazon',at:now()}
   return avisar(['El gato ronronea como un motor viejo.','El gato abre un ojo, lo mide y vuelve a dormir.','El gato le pone la pata en la mano. Trato hecho.','El gato se estira más que un chinchorro.'][FASE8.azar(m.clave+hoy(),4)])
  }
  if(m.g==='tinajero'){sound('chapoteo');salta={x:m.x,y:m.y,icono:'gota',at:now()};return avisar(['Agua de tinajero: fría sin nevera, con gusto a piedra.','Bebe en totuma. Refresca hasta el humor.','El filtro gotea despacito. La paciencia sabe a agua limpia.'][FASE8.azar(m.clave,3)])}
  if(m.g==='pecera'){sound('chapoteo');salta={x:m.x+.5,y:m.y,icono:'gota',at:now()};return avisar(['Les echa hojuelas. El anaranjado come primero, como siempre.','Los peces hacen fila. Uno se cuela: el más vivo.'][FASE8.azar(m.clave+hoy(),2)])}
  if(m.g==='maquinaCoser'){sound('cadena');salta={x:m.x,y:m.y,icono:'nota',at:now()};return avisar('Pedalea un tramo. Traca-traca: sale un dobladillo casi derecho.')}
  if(m.g==='piano'){const n=[[392,440,494,523],[523,494,440,392],[330,392,440,392],[294,370,440,587]][FASE8.azar(m.clave,4)];n.forEach((hz,i)=>tone(hz,hz,.32,'triangle',.12,i*.22));salta={x:m.x+.5,y:m.y,icono:'nota',at:now()};return avisar(m.k==='arpa'?'El arpa suena a sabana abierta. Alguien aplaude desde la cocina.':'Cuatro notas. Dos salieron bien. El gato opina que una.')}
  if(m.g==='fogon'){sound('hierba');salta={x:m.x,y:m.y,icono:'vapor',at:now()};return avisar({caracas:'Huele a caraotas con un golpe de comino.',zulia:'Coco y plátano. Ese mojito en coco no se le niega a nadie.',andes:'Pisca hirviendo: cilantro, papa y un huevo esperando.',lara:'Mondongo de domingo. ¡Na’guará!',llano:'Sancocho de res que se oye burbujear desde el patio.',oriente:'Caldo de pescado. El que pruebe, se queda a dormir.',coro:'Chivo en coco. Se cocina sin apuro.',costa:'Coco rallado y canela. Va a salir majarete.',guayana:'Humo de leña y pescado envuelto en hoja.'}[region()])}
  if(m.g==='altar'){sound('menu');q.velas[m.clave]=1;return avisar('Encendió una velita con respeto. La llama se queda firme.')}
  const e=contenido(m)
  if(!e)return
  if(!['neveraVidrio','asiento','mesa','saco','cesta'].includes(m.g))abiertos.set(m.clave,{m,at:now()})
  else if(m.g==='neveraVidrio'){abiertos.set(m.clave,{m,at:now()})}
  sound(m.g==='nevera'||m.g==='neveraVidrio'?'puerta':'menu')
  const ya=e.p&&tomado(m,e)
  let premio=null
  if(!ya){
   if(!q.hallados.includes(e.id))q.hallados.push(e.id)
   if(e.p){premio=premiar(e);if(premio===false)premio=null;else q.tomado[llave(m,e)]=1}
  }
  if(premio){salta={x:m.x+(m.w-1)/2,y:m.y,icono:premio.icono,at:now()};sound('win')}
  const texto=ya?(m.g==='nevera'?'0:Lo bueno ya se lo llevó. Volverán a surtirla otro día.':'0:Ya revisó aquí. Queda la marca en el polvo donde estaba.'):e.t
  say(texto+(premio?'|1:'+premio.texto:''),s.lider,s.heroes[0].n)
 }
 function afueraSuena(c){
  const r=region(),lluvia=llueve(),noche=night()
  if(lluvia)return '0:Entra el olor a tierra mojada. El agua suena en las láminas como un tambor.'
  if(noche)return {llano:'0:Ranas, grillos y, lejos, un silbido que nadie quiere contar.',andes:'0:Frío de páramo. Un tiple suena dos casas más allá.',zulia:'0:Brisa del lago y una radio con gaita. Alguien discute de pelota.',oriente:'0:Se oye el mar y un señor roncando en la hamaca de al lado.',caracas:'0:Cornetas lejanas y una guacharaca despistada.'}[r]||'0:Grillos, un perro que contesta a otro y una sola ventana encendida.'
  const de={caracas:['1:«¡Aguacate, a dos por medio!». Un señor con carretilla, sin apuro.','0:Motorizados, pájaros y un vecino preguntando la hora a gritos.'],
   zulia:['1:«¡Cepillado, primo!». El calor entra con el grito.','0:Dos señoras hablan de la novela. Una está indignada, vos sabéis.'],
   andes:['0:Huele a pan recién horneado. Pasa una mula con sacos de papa.','1:«¿Sí o qué, mano?». Alguien cierra un trato en la esquina.'],
   lara:['0:Un cuatro practica el mismo compás por décima vez.','1:«¡Na’guará de sol!», dice una voz que no se ve.'],
   llano:['1:Un muchacho arrea con copla. El ganado le hace caso a medias.','0:Gallos, una bicicleta y el olor del café colado.'],
   oriente:['1:«¡Fresco el pescao!». Pasa el peñero… por la calle no: por la voz.','0:El viento salado mueve la cortina.'],
   coro:['0:Viento, arena fina y el chirrido de una ventana de enfrente.'],
   costa:['1:Tambores ensayando. Se mueven los vidrios.','0:Olor a coco y a mar.'],
   guayana:['0:Guacamayas en bandada y el río, siempre el río.']}[r]||['0:Se oye el pueblo.']
  return de[(FASE8.azar(c,7)+hoy())%de.length]
 }

 // ───── La historia: el cuarto de Abigaíl (Casa de los Briceño, Boconó).
 const CASA='bocono:3,11',GAV=[5,2],PUERTA=[7,1]
 const enCasa=()=>s.lugar.startsWith('int-andina')&&FASE8.casaActual()===CASA
 const hablaOfelia=(t,v)=>say(t,'criandera','Señora Ofelia',v)
 const ofelia=()=>vecinos.find(v=>v.g.nombre==='Señora Ofelia')
 const historia={
  radio(m){
   const q=mio().foto
   if(!enCasa()||q.fase!==2)return false
   q.fase=3;salta={x:m.x,y:m.y,icono:'llave',at:now()};sound('magia')
   say('0:Detrás de la radio vieja, pegada con cera, hay una llave pequeña.|1:La llave de Abigaíl. Ahora, la puerta.',s.lider,s.heroes[0].n)
   return true
  },
  gaveta(){
   const q=mio().foto
   abiertos.set('gaveta',{at:now()});sound('menu')
   if(q.fase===0){
    q.fase=1;salta={x:GAV[0],y:GAV[1],icono:'foto',at:now()}
    return verFoto()
   }
   say(q.fase<6?'0:Queda el papel de forrar y un lazo de violín. La foto ya la tiene.':'0:La gaveta huele a lavanda. Ahora guarda cartas nuevas.',s.lider,s.heroes[0].n)
  },
  puerta(){
   const q=mio().foto,v=ofelia()
   if(q.fase>=4){FASE8.pasar('f8-objetos-cuarto',[5,7],'El cuarto de Abigaíl');return}
   if(q.fase===3){q.fase=4;sound('puerta');say('0:La llave gira con pereza. Sale un olor a madera y a flores secas.',s.lider,s.heroes[0].n);dialogue.luego=()=>FASE8.pasar('f8-objetos-cuarto',[5,7],'El cuarto de Abigaíl');return}
   sound('loss')
   if(v&&q.fase===0)return hablaOfelia('3:Ese cuarto no se abre, mano. Hace años que no.|0:Si quiere sentarse, hay silla. Si quiere preguntar, hoy no.',v)
   say(q.fase===2?'0:Cerrada. Doña Ofelia dijo que la llave está donde sonaba la música.':'3:Puerta cerrada con candado. Alguien la barre por fuera cada día.',s.lider,s.heroes[0].n)
  },
  hablar(v){
   const q=mio().foto
   if(!enCasa()||v.g.nombre!=='Señora Ofelia'||q.fase!==1)return false
   q.fase=2
   hablaOfelia('3:¿De dónde sacó esa foto?… Es mi hermana Abigaíl.|0:Tocaba violín en las paraduras. Se fue a estudiar a Caracas y no volvió a escribir.|3:Cerré su cuarto para no pasar mirando la cama tendida.|1:La llave la dejó donde ella ponía la música. Si la halla… ábralo usted, chino.',v)
   return true
  },
  cuarto(cual){
   const q=mio().foto
   if(cual==='violin'){
    ;[[659,0],[587,.28],[523,.56],[587,.84],[659,1.12],[784,1.4]].forEach(([hz,d])=>tone(hz,hz,.34,'sine',.1,d));salta={x:7,y:3,icono:'nota',at:now()}
    return say(q.fase>=6?'1:Doña Ofelia afina de oído. «Ella lo dejaba medio tono bajo», dice.':'0:El violín de Abigaíl. Una cuerda floja, las otras tres todavía responden.',s.lider,s.heroes[0].n)
   }
   if(cual==='cartas'){
    if(!q.leida){q.leida=true;sound('win');salta={x:3,y:3,icono:'carta',at:now()}
     return say('0:Cartas atadas con una cinta. La última no tiene estampilla:|1:«Ofelia: si un día abres la ventana, deja que entre el frío y toca mi vals.|0:Yo lo oiré desde donde esté dando clases. Te quiere, Abi».',s.lider,s.heroes[0].n)}
    return say('0:La letra de Abigaíl sube en las esquinas, como quien canta mientras escribe.',s.lider,s.heroes[0].n)
   }
   if(cual==='ventana'){
    if(q.fase>=5)return say('0:El frío del páramo entra limpio. Se ven los frailejones, quietos como oyendo.',s.lider,s.heroes[0].n)
    if(!q.leida)return say('3:Las hojas de la ventana están trabadas. Alguien la cerró con mucha fuerza.|0:Quizá sus cartas digan algo.',s.lider,s.heroes[0].n)
    q.fase=5;sound('magia');poblar()
    ;[[523,0],[659,.4],[784,.8],[659,1.2]].forEach(([hz,d])=>tone(hz,hz,.5,'sine',.09,d))
    return say('1:La ventana cruje, se abre y entra la luz del páramo.|0:Detrás se oyen pasos: Doña Ofelia, con las manos en el delantal.',s.lider,s.heroes[0].n)
   }
   if(cual==='cama')return say('0:La colcha andina de rombos. Tendida y sin una arruga desde hace años.',s.lider,s.heroes[0].n)
   if(cual==='retrato')return say('0:Abigaíl de uniforme de maestra, riéndose del fotógrafo.',s.lider,s.heroes[0].n)
  },
  final(v){
   const q=mio().foto
   if(q.fase!==5)return false
   q.fase=6;q.dia=hoy();sound('win');COMERCIO.ganar(s,40)
   hablaOfelia('3:Ay, mi Abi… «deja que entre el frío». Siempre tan terca.|1:Pues entra. Y esta puerta no vuelve a tener candado.|0:Tome, para el camino. Y vuelva: voy a escribirle a Caracas.',v)
   dialogue.luego=()=>avisar('Doña Ofelia deja abierto el cuarto. ＋40 cacaos.')
   return true
  }
 }
 function verFoto(){
  urge('f8-objetos-lamina-foto')
  RONDA.mostrar({titulo:'Una foto en la gaveta',subtitulo:'Casa de los Briceño · Boconó',volver:null,
   texto:'Una muchacha con violín junto a una ventana de páramo. Atrás, en tinta azul:\n«Abigaíl, en su cuarto, la tarde antes de irse».\nUsted no ha visto ese cuarto. Pero en la sala hay una puerta cerrada.',
   pintar:c=>FASE8.lapiz.lamina(c,'f8-objetos-lamina-foto'),
   acciones:[['Guardar la foto',()=>RONDA.salir()]]})
 }

 // ───── Timbres de las casas.
 const CASAS=/^int-(colonial|andina|apto|humilde|costa)/
 const timbresDe=new Map()
 function timbres(l){
  let t=timbresDe.get(l.id)
  if(!t){t=[];if(l.rejilla&&l.puertas&&l.tipo!=='interior')for(const p of l.puertas){if(!CASAS.test(p.a||'')||p.camino)continue
   const x=[p.x+1,p.x-1].find(x=>l.rejilla[p.y]?.[x]&&'h#o'.includes(l.rejilla[p.y][x]));if(x!==undefined)t.push({x,p})}
   timbresDe.set(l.id,t)}
  return t
 }
 const TIMBRE={
  caracas:{si:['1:¡Ya voooy! Ah, es usted. Pase cuando quiera, pana.','0:Si es por el agua, no ha llegado, chamo.'],no:['0:Nadie. Se oye la licuadora… y se apaga.','1:Una voz por el intercomunicador: «¡No estamos!».'],noche:['4:¿Quién es a esta hora? ¡Chamo, mañana!'],harto:['4:¡Ya va! ¿Tú crees que esto es un juguete?']},
  zulia:{si:['1:¡Primo! Vení mañana, que hoy estoy en bata.','0:¿Vos traéis hielo? ¿No? Entonces no sois el que espero.'],no:['0:No responden. Se escapa olor a mojito en coco.','1:Un loro contesta: «¡Qué molleja!».'],noche:['4:¿Vos estáis loco? ¡A esta hora tocan los espantos!'],harto:['4:¡Dejá ese timbre quieto, muchacho!']},
  andes:{si:['1:A la orden. Siga, que hay guarapo caliente.','0:¿Me trae el pan? Ah, no. Igual, mucho gusto.'],no:['0:Silencio. Sale humo por el techo: están en la cocina.','0:Ladra un perro muy educado.'],noche:['3:¿Quién vive? Con este frío, mano, solo abre uno por urgencia.'],harto:['4:Chino, con una vez basta. Le oímos.']},
  lara:{si:['1:¡Na’guará, visita! Pase otro día que haya acemitas.','0:Vaya pues, ¿y ese milagro?'],no:['0:Nadie. Adentro alguien afina un cuatro y no oye.'],noche:['4:¡Ah mundo! ¿Y usted no duerme?'],harto:['4:¡Na’guará! ¿Se le pegó el dedo?']},
  llano:{si:['1:Pase adelante, camarita, que la puerta está sin tranca.','0:¿Vio pasar un becerro pintado? Si lo ve, avise.'],no:['0:Nadie contesta. El sombrero no está colgado: salió.'],noche:['3:¿Quién silba… digo, quién toca? ¡Diga su nombre, cuñao!'],harto:['4:¡Ah malaya! Más insiste que mosca en sancocho.']},
  oriente:{si:['1:¡Mijo! Si vienes por empanadas, se acabaron a las ocho.','0:’Tá bueno, compai. ¿Y la familia?'],no:['0:Nadie. La hamaca se mece sola con la brisa.'],noche:['4:¡Muchacho ’er cará! ¡Que hay gente durmiendo!'],harto:['4:¡Ya te oí! ¡Ya!']},
  coro:{si:['0:Diga.','0:Pase luego. Ahora hay viento.'],no:['0:Nadie. La puerta guarda bien su silencio.'],noche:['3:De noche no se abre.'],harto:['4:Con una basta.']},
  costa:{si:['1:¡Ay, mi negro! Pásate en San Juan, que hay tambor.','1:Mi amor, ¿vienes a probar el dulce o qué?'],no:['0:Nadie. Suena un tambor bajito, ensayando.'],noche:['4:Mi vida, mañana. Mañana todo.'],harto:['4:¡Ay, ya, que se quema el dulce!']},
  guayana:{si:['1:Bienvenido. ¿Viene bajando del río?','0:Buenos días. Si trae noticias, se escuchan.'],no:['0:No hay nadie. Están en el conuco.'],noche:['3:¿Sucede algo? La gente descansa.'],harto:['4:Con respeto, por favor. Ya se oyó.']}
 }
 function tocar(x,p){
  const q=mio(),k=s.lugar+':'+p.x+','+p.y,v=q.timbres[k]?.d===hoy()?q.timbres[k]:q.timbres[k]={d:hoy(),n:0}
  v.n++;q.timbrazos++;sound('timbre');salta={x,y:p.y,icono:'nota',at:now()}
  const t=TIMBRE[region()],g=p.gente?.[0],e=(a,n)=>a[FASE8.azar(k+n+hoy(),a.length)]
  if(v.n>=3){say(e(t.harto,'h'),g?.id||s.lider,g?.nombre||'Una voz');return}
  if(night()){say(e(t.noche,'n'),g?.id||s.lider,g?.nombre||'Una voz');return}
  if(!g){say(e(t.no,'v'),s.lider,s.heroes[0].n);return}
  let texto=e(t.si,'s'+v.n)
  // Una casa de cada cuatro tiene la mano suelta, una vez.
  if(v.n===1&&FASE8.azar(k+'|regalo',4)===0&&!q.tomado['timbre:'+k]){const da={caracas:'golfeado',zulia:'mandocas',andes:'pastelitos',lara:'leche-cabra',llano:'cachapa',oriente:'empanada',coro:'conserva-coco',costa:'besitos',guayana:'cazabe'}[region()];if(COMERCIO.dar(s,da)){q.tomado['timbre:'+k]=1;texto+='|1:Tome, para que no se vaya con las manos vacías.';avisar('＋ '+COMERCIO.OBJETOS[da].n)}}
  else if(v.n===2)texto+='|0:'+pistaCofre(k)
  say(texto,g.id,g.nombre)
 }

 // ───── Teléfonos públicos.
 const DESTINOS=[
  ['La escuela',()=>['1:Director: ¿Todo bien, muchachos? Aquí el café se enfría esperándolos.','0:Director: La maestra diría que anoten lo que ven. Anótenlo.','1:Director: Los de segundo preguntan si ya vieron el Salto. Díganles que sí.'][hoy()%3]],
  ['Información',()=>'0:Telefonista: Información, buenas. Le leo lo que tengo anotado:|1:'+pistaCofre('info'+hoy())],
  ['El canal de televisión',()=>'1:Portero: Canal del Cerro. '+TELE.resumenTelefono()],
  ['Doña Paula, por la receta',()=>['1:Ay, mijo, la hallaca se dobla por las puntas hacia adentro. Ni se te ocurra al revés.','0:La pisca lleva el huevo al final, para que quede tierno.','1:Para la cachapa, el maíz tierno. Si está duro, haz arepa y ya.','0:El quesillo se enfría solo. Quien lo apura, lo llora.'][hoy()%4]]
 ]
 const ENTRANTES=[
  '1:¿Aló? ¿Es la pizzería? ¿No? …¿Y por qué contestó, pues?',
  '0:Soy la señora del 3B. Si ve a mi loro, dígale que la jaula sigue abierta.',
  '3:¿Aló? …(un silbido largo, muy largo)… y cuelgan.',
  '1:¡Ganó! Ganó el derecho a seguir esperando en esta esquina.',
  '0:Buenas, llamo de la bodega: ya llegó la harina. No le diga a todo el mundo.',
  '1:Mamá, ya comí. Sí. Dos platos. …Ah, usted no es mi mamá.',
  '0:Aquí el profesor: si oye música bajo un samán, no interrumpa. Es ensayo.',
  '1:¡Camarita! El caballo que buscaba apareció solo en la cocina.',
  '0:Le habla el número equivocado. Un placer, de verdad.',
  '1:¿Vos sois el de la novela? ¡No me cortéis, que os tengo que reclamar!',
  '0:Señor, la tubería ya está. Mentira, mañana. O pasado.',
  '3:Si hablan de Don Eusebio, díganle que sus fotos no se pierdan.'
 ]
 function telefono(){
  const q=mio()
  if(sonando){sonando=0;const i=(FASE8.azar(s.lugar+hoy(),ENTRANTES.length)+q.llamadas)%ENTRANTES.length;q.llamadas++;q.ultima=s.lugar+':'+hoy()
   return say(ENTRANTES[i]+(q.llamadas%3===0?'|0:Antes de colgar: '+pistaCofre('tel'+q.llamadas):''),s.lider,'Teléfono')}
  const pagar=conTarjeta=>{if(conTarjeta){if(q.tarjeta<1)return false;q.tarjeta--}else{if(s.cacao<1)return false;s.cacao--}return true}
  const pag=(conTarjeta)=>RONDA.mostrar({titulo:'¿A quién llama?',subtitulo:(conTarjeta?'Tarjeta: '+q.tarjeta+' llamadas':'Monedas: '+s.cacao+' cacaos'),texto:'El auricular pesa y huele a sol.',pintar:pintaTelefono,volver:telefono,
   acciones:DESTINOS.map(([n,f])=>[n,()=>{if(!pagar(conTarjeta))return telefono();sound('timbre');const t=f();RONDA.salir();say(t,s.lider,'Teléfono')}])})
  RONDA.mostrar({titulo:'Teléfono público',subtitulo:'Tarjeta: '+q.tarjeta+' · Cacaos: '+s.cacao,texto:'Una llamada cuesta un cacao en moneda o una unidad de tarjeta. Las tarjetas aparecen en las gavetas de algunas casas.',volver:null,pintar:pintaTelefono,
   acciones:[['Meter una moneda (1 cacao)',()=>pag(false),s.cacao<1],['Usar la tarjeta',()=>pag(true),q.tarjeta<1],['Colgar',()=>RONDA.salir()]]})
 }
 function pintaTelefono(c){
  const B=FASE8.lapiz.caja
  urge('f8-objetos','postal-'+aqui())
  B(c,0,0,640,416,'#2b2036');const fondo=ART['postal-'+aqui()];if(fondo){c.drawImage(fondo,0,0,640,356);c.globalAlpha=.45;B(c,0,0,640,356,'#21192b');c.globalAlpha=1}
  B(c,0,356,640,60,'#8a7a88');for(let x=0;x<640;x+=64)B(c,x,356,2,60,'#6a5a70');B(c,0,356,640,3,'#c8b8c0')
  if(ART['f8-objetos'])spr(c,ART['f8-objetos'],64,0,64,64,190,40,6)
 }

 // ───── Sentarse en un banco de la plaza: la vista, la gente que pasa y lo que se oye.
 const OYE={
  caracas:[['Señor con periódico','0:Ese edificio antes era verde. Burda de verde.'],['Señora con bolsas','1:Chamo, el aguacate está a precio de oro.']],
  zulia:[['Señora del abanico','1:¡Qué molleja de calor! Ni el lago quiere moverse.'],['Don Nerio','0:Vos decís lo que queráis, pero el puente es el puente.']],
  andes:[['Don Lucio','0:El frailejón crece un dedo al año, mano. Un dedo.'],['Señora Ramona','1:Si aclara temprano, llueve por la tarde. ¿Sí o qué?']],
  lara:[['Coplero','1:¡Na’guará! Le compuse un golpe al obelisco y no vino.'],['Misia','0:El atardecer de aquí no se paga con nada.']],
  llano:[['Viejo coplero','0:Ganado que no se cuenta, ganado que se pierde, camarita.'],['Comadre','1:Cuando la garza vuela bajo, saque el techo de la ropa.']],
  oriente:[['Pescador','0:Hoy la mar ’tá brava. Mañana, quién sabe, compai.'],['Vendedora','1:¡Mijo, la catalina está recién hecha!']],
  coro:[['Hombre de sombrero','0:El médano se movió otra vez. Siempre hacia el mismo lado.'],['Mujer de negro','0:Cierre bien en la tarde. El viento entra por donde puede.']],
  costa:[['Tamborero','1:Ensayo a las seis, mi pana, y el que llegue tarde toca la maraca.'],['Señora','0:Ay, mi amor, el mar se oye más cuando no hay luna.']],
  guayana:[['Abuela','0:El tepuy se tapa cuando quiere estar solo.'],['Bonguero','0:El río sube. La gente sube con él, sin pelear.']]
 }
 function banco(){
  const q=mio(),n=q.sentadas++,r=region(),a=OYE[r][n%2],t=TELE.comentario(n)
  // Lo que se oye: primero la tierra; luego la novela; y de vez en cuando, un dato que sirve.
  const otras=[['Vecina',t||'1:En la tele de la posada dan una novela nueva. Dicen que es de hacienda.'],['Muchacho en bici',pistaCofre('banco'+s.lugar+hoy())]]
  const tramos=[a,otras[n%2===0?0:1]]
  sound('menu')
  RONDA.mostrar({titulo:'Desde el banco',subtitulo:plano().nombre+' · '+TELE.horaTexto()+(llueve()?' · llueve':''),volver:null,
   texto:tramos.map(([quien,t])=>quien+': '+t.replace(/^\d:/,'').replace(/\|\d:/g,' ')).join('\n'),
   pintar:pintaBanco,
   acciones:[['Quedarse otro rato',banco],['Levantarse',()=>RONDA.salir()]]})
 }
 const PASAN=['abuela','nino','bodeguera','estudiante','tendero','musico','artesana','llanero','nina','ejecutiva','pescador','abuelo']
 function pintaBanco(c){
  const B=FASE8.lapiz.caja,id='postal-'+aqui()
  urge(id,'f8-objetos','anda-'+s.lider)
  B(c,0,0,640,416,'#2b2036');const fondo=ART[id];if(fondo)c.drawImage(fondo,0,0,640,320)
  // La acera y la jardinera delante de la vista.
  B(c,0,320,640,96,'#a89488');for(let y=320;y<416;y+=24){B(c,0,y,640,2,'#8a7470');for(let x=(y/24%2)*32;x<640;x+=64)B(c,x,y,2,24,'#8a7470')}
  B(c,0,316,640,6,'#5a4a58');B(c,0,316,640,2,'#d8c8b0')
  const t=motion.matches?0:now(),n=hoy()+FASE8.azar(s.lugar,7)
  const gente=[0,1,2].map(i=>({id:PASAN[(n+i*5)%PASAN.length],x:((i*260+(i===1?-1:1)*t/(28+i*9))%720+720)%720-40,y:338+i*9,dir:i===1?1:2}))
  for(const p of gente.slice(0,2)){const k='anda-'+p.id;urge(k);if(ART[k]){oval(c,p.x,p.y,26,6,'#1a113050');spr(c,ART[k],(motion.matches?0:[1,2,3,2][Math.floor(t/180)%4])*32,p.dir*40,32,40,Math.round(p.x-48),Math.round(p.y-112),3)}}
  if(ART['f8-objetos']){spr(c,ART['f8-objetos'],0,0,64,64,224,205,3)}
  const yo=ART['anda-'+s.lider];if(yo){spr(c,yo,0,0,32,31,272,262,3);spr(c,yo,0,31,32,9,272,361,3)}
  const p=gente[2],k='anda-'+p.id;urge(k);if(ART[k]){const x=(p.x+320)%720-40;oval(c,x,412,30,6,'#1a113050');spr(c,ART[k],(motion.matches?0:[1,2,3,2][Math.floor(t/150)%4])*32,p.dir*40,32,40,Math.round(x-64),262,4)}
  const L=luzAhora().noche;if(L>.05){c.globalAlpha=L*.5;B(c,0,0,640,416,'#1c1c5a');c.globalAlpha=1}
  if(llueve()){c.globalAlpha=.5;for(let i=0;i<70;i++){const x=(i*97+t/6)%660,y=(i*61+t/2)%416;B(c,x,y,2,9,'#c8e0ff')}c.globalAlpha=1}
 }

 // ───── Dibujo sobre los muebles. Hoja f8-objetos-abiertos: casillas de 64×96, apoyadas en (x*32, y*32+32-96).
 const CELDA={nevera:0,neveraVidrio:1,cofre:2,cofre2:3,escritorio:4,librero:5,cama:6,cuadro:7,lamparaOff:8,aspas:9,vela:10,neveraVidrio2:11}
 function muebles(l){
  const k=casa()
  if(!cache||cache.k!==k)cache={k,lista:(l.muebles||[]).map(m=>({k:m[0],x:m[1],y:m[2],w:m[3],clave:claveDe_(m)}))}
  return cache.lista
 }
 function pon(c,n,x,y){const im=ART['f8-objetos-abiertos'];if(im)spr(c,im,n%8*64,Math.floor(n/8)*96,64,96,x*T_,y*T_+32-96,1)}
 // Una pasada completa bajo la gente y otra, recortada a lo alto, por encima de la capa del frente.
 function pintaMuebles(c,l,arriba){
  const q=mio()
  for(const m of muebles(l)){
   let n=null,x=m.x
   if(abiertos.has(m.clave))n=m.k==='cofre'&&m.w>1?CELDA.cofre2:CELDA[m.k]
   else if(m.k==='ventilador'&&q.aspas[m.clave])n=CELDA.aspas
   else if(m.k==='lamparaPie'&&q.luces[k0()]===m.clave)n=CELDA.lamparaOff
   else if(m.k==='altar'&&q.velas[m.clave])n=CELDA.vela
   if(n===null||n===undefined)continue
   if(arriba){c.save();c.beginPath();c.rect(x*T_-32,m.y*T_-72,128,74);c.clip()}
   pon(c,n,x,m.y);if(m.k==='neveraVidrio'&&m.w>1)pon(c,CELDA.neveraVidrio2,x+1,m.y)
   if(arriba)c.restore()
  }
 }
 const k0=()=>casa()
 function pintaVentanas(c,l){
  const q=mio()
  for(const m of muebles(l)){
   if(m.k!=='ventanaInterior'||!q.ventanas[m.clave])continue
   const x0=m.x*T_+4,w=m.w*T_-9,y0=15,alto=29,L=luzAhora().noche,t=motion.matches?0:now(),lluvia=llueve(),h=(s.clock%18)
   const B=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))}
   const cielo=L>.5?'#252c6a':lluvia?'#7a8cae':h>=6?'#f8a070':'#8fd8ff'
   B(x0,y0,w,alto,cielo)
   if(L>.5){B(x0+w-9,y0+4,5,5,'#fff4c0');for(let i=0;i<7;i++)B(x0+2+(i*13)%w,y0+2+(i*7)%12,1,1,'#ffffff')}
   else if(!lluvia)for(let i=0;i<2;i++)B(x0+((t/240+i*23)%(w+10))-8,y0+4+i*5,10,3,'#ffffff')
   B(x0,y0+19,w,10,L>.5?'#26304a':'#6aa24a');B(x0,y0+24,w,5,L>.5?'#1a1c34':'#c8a070')
   // Alguien pasa por la acera.
   const px_=x0+((t/55+FASE8.azar(m.clave,60))%(w+34))-17
   c.save();c.beginPath();c.rect(x0,y0,w,alto);c.clip()
   B(px_,y0+14,6,6,'#8a5a3a');B(px_-1,y0+20,8,7,['#c8443c','#3a76a0','#e8b03c','#4a8a5a'][FASE8.azar(m.clave,4)]);B(px_+1,y0+27,2,3,'#2a2438');B(px_+4,y0+27,2,3,'#2a2438')
   if(lluvia)for(let i=0;i<14;i++)B(x0+(i*11+t/14)%w,y0+(i*9+t/9)%alto,1,4,'#d8ecff')
   c.restore()
   // Las hojas abiertas hacia dentro y el marco.
   for(const [x,s_] of [[x0-7,1],[x0+w+1,-1]]){B(x-1,y0-2,8,alto+5,'#21192b');B(x,y0-1,6,alto+3,'#97653e');B(x+1,y0+2,4,10,'#c8965a');B(x+1,y0+16,4,10,'#c8965a');B(x+(s_>0?4:1),y0+13,1,3,'#ffd86a')}
   B(x0-1,y0-2,w+2,2,'#21192b');B(x0-1,y0+alto,w+2,2,'#21192b')
   // La luz que entra cambia con la hora.
   c.globalAlpha=L>.5?.16:.24;c.fillStyle=L>.5?'#8aa0ff':h>=6?'#ffb070':'#fff2b8'
   for(let i=0;i<9;i++){c.fillRect(Math.round(x0+i*4),64+i*7,w,7)}
   c.globalAlpha=1
  }
 }
 function icono(c,tipo,x,y){
  const B=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x+a),Math.round(y+b),w,h)},caja=(w,h,col)=>{B(-w/2-1,-h/2-1,w+2,h+2,'#21192b');B(-w/2,-h/2,w,h,col)}
  if(tipo==='moneda'){caja(10,10,'#e8b83c');B(-2,-3,3,6,'#fff2a0')}
  else if(tipo==='comida'){caja(12,9,'#f0d090');B(-6,0,12,3,'#c8803c');B(-3,-3,3,2,'#8cbb45')}
  else if(tipo==='tarjeta'){caja(14,9,'#4ab0e8');B(-5,-2,4,3,'#ffd86a');B(-6,2,10,1,'#e8f8ff')}
  else if(tipo==='carta'){caja(14,10,'#fff8ec');B(-6,-4,6,1,'#c8443c');B(0,-4,6,1,'#c8443c');B(-2,-2,4,3,'#c8443c')}
  else if(tipo==='foto'){caja(14,12,'#f4ecd8');B(-5,-4,10,7,'#a88a6a');B(-2,-3,4,3,'#4a3440')}
  else if(tipo==='llave'){caja(6,6,'#ffd86a');B(-1,3,3,8,'#ffd86a');B(2,7,3,2,'#ffd86a');B(-1,-1,2,2,'#21192b')}
  else if(tipo==='corazon'){B(-6,-4,5,5,'#ff6a8a');B(1,-4,5,5,'#ff6a8a');B(-4,0,8,3,'#ff6a8a');B(-2,3,4,2,'#ff6a8a')}
  else if(tipo==='nota'){for(const [a,b,col] of [[-7,2,'#ff6a9a'],[5,-4,'#ffd23e']]){B(a,b,4,3,col);B(a+3,b-8,2,9,col);B(a+4,b-8,4,2,col)}}
  else if(tipo==='gota'){B(-2,-3,3,6,'#a8e4f4');B(-3,0,5,3,'#a8e4f4');B(4,3,2,3,'#d8f8fc')}
  else if(tipo==='vapor'){c.globalAlpha=.7;for(let i=0;i<3;i++)B(-6+i*5+Math.sin(now()/150+i)*2,-i*4,4,4,'#f0ecf0');c.globalAlpha=1}
 }
 function pintaSalta(c){
  if(!salta)return
  const t=(now()-salta.at)/1700;if(t>=1){salta=null;return}
  icono(c,salta.icono,salta.x*T_+16,salta.y*T_-18-(motion.matches?12:Math.min(1,t*2)*20))
 }
 function pintaGaveta(c){
  const im=ART['f8-objetos'];if(!im)return
  const [x,y]=GAV;spr(c,im,abiertos.has('gaveta')?64:0,64,64,64,x*T_-16,y*T_-32,1)
 }
 function pintaPuerta(c){
  const im=ART['f8-objetos'];if(!im)return
  const [x]=PUERTA,f=mio().foto.fase;spr(c,im,f>=4?192:128,64,64,64,x*T_-16,2,1)
  if(f>=6){for(const [a,col] of [[-9,'#ffd23e'],[36,'#e8d060']]){c.fillStyle='#6a8a5a';c.fillRect(x*T_+a,54,8,8);c.fillStyle=col;c.fillRect(x*T_+a+1,50,6,5)}}
 }

 // ───── Teléfono que suena.
 let sonando=0,fono=null,proximo=0
 function vivir(dt,t){
  if(!fono)return
  if(!sonando){
   if(mio().ultima===s.lugar+':'+hoy()||Math.abs(s.x-fono[0])+Math.abs(s.y-fono[1])>7||FASE8.azar(s.lugar+'|'+hoy(),3)!==0)return
   sonando=now()+14000;proximo=0;avisar('¡El teléfono público está sonando!')
  }
  if(now()>sonando){sonando=0;mio().ultima=s.lugar+':'+hoy();return}
  if(now()>proximo){proximo=now()+1800;sound('timbre')}
 }

 // ───── Alta.
 const plaza=l=>['ciudad','metropoli','pueblo'].includes(l.tipo)&&!l.terror
 FASE8.modulo({id:'objetos',
  nuevo:()=>({tomado:{},hallados:[],cartas:[],permiso:{},enojo:{},pillado:0,luces:{},aspas:{},radios:{},ventanas:{},velas:{},tarjeta:0,llamadas:0,ultima:'',timbres:{},timbrazos:0,sentadas:0,foto:{fase:0,leida:false}}),
  imagenes:['f8-objetos-abiertos','f8-objetos-lamina-foto'],
  objetos:[
   {k:'banco',en:plaza,cerca:l=>[l.entrada.x-9,l.entrada.y+2],ancho:1,n:()=>'Sentarse en el banco',arte:[0,0],usar:banco},
   {k:'telefono',en:l=>['ciudad','metropoli'].includes(l.tipo),cerca:l=>[l.entrada.x+11,l.entrada.y+1],n:()=>sonando?'¡Contestar!':'Teléfono público',arte:[1,0],vivo:()=>sonando?[2+Math.floor(now()/200)%2,0]:null,usar:telefono,pide:()=>!!sonando,alto:60}
  ],
  llegar(l){abiertos=new Map();salta=null;cache=null;sonando=0;fono=null;if(l.tipo!=='interior'){const p=SITIOS.plan(l).get('objetos-telefono');fono=p||null}else pide('f8-objetos','f8-objetos-abiertos')},
  aMano(){
   if(!s.lugar.startsWith('int-'))return null
   const m=delante();if(!m)return null
   return {tipo:'sitio',x:m.px,y:m.y,n:abiertos.has(m.clave)?'Cerrar':NOMBRE[m.g],lejos:1,o:{usar:()=>usar(m)}}
  },
  cosas(l){
   const r=[]
   if(l.tipo==='interior'){
    if(l.id==='f8-objetos-cuarto')for(const [k,x,y,n] of [['violin',7,3,'El violín'],['cartas',3,3,'Las cartas'],['ventana',5,1,'La ventana'],['cama',9,4,'La cama'],['retrato',8,1,'El retrato']])r.push({tipo:'sitio',x,y,n,lejos:1,o:{usar:()=>historia.cuarto(k)}})
    else if(enCasa()){
     r.push({tipo:'sitio',x:GAV[0],y:GAV[1],n:'Abrir la gaveta',lejos:1,o:{usar:historia.gaveta}})
     r.push({tipo:'sitio',x:PUERTA[0],y:PUERTA[1],n:mio().foto.fase>=4?'El cuarto de Abigaíl':'Puerta cerrada',lejos:1,o:{usar:historia.puerta}})
    }
   }else for(const t of timbres(l))r.push({tipo:'sitio',x:t.x,y:t.p.y,n:'Tocar el timbre',lejos:1,o:{usar:()=>tocar(t.x,t.p)}})
   return r
  },
  tapa:()=>enCasa()?[GAV]:[],
  vecinos(l){
   if(l.id!=='f8-objetos-cuarto'||mio().foto.fase<5)return []
   return [{x:6,y:4,id:'criandera',nombre:'Señora Ofelia',f8:'ofelia',dice:mio().foto.fase>=6?'1:Ayer le escribí. Si contesta, se lo cuento al primero que toque el timbre.':'3:Siga, siga… yo no me atrevía a entrar.'}]
  },
  hablar(v){return v.g.f8==='ofelia'?historia.final(v):historia.hablar(v)},
  llama(v){const f=mio().foto.fase;return f===1&&v.g.nombre==='Señora Ofelia'&&enCasa()||f===5&&v.g.f8==='ofelia'?NUEVO:null},
  vivir,
  suelo(l){
   if(l.tipo!=='interior')return
   if(l.id==='f8-objetos-cuarto'){pintaCuarto(ctx);return}
   if(enCasa())pintaPuerta(ctx)
   if(l.muebles)pintaVentanas(ctx,l)
  },
  figuras(l){
   const r=[]
   if(l.tipo!=='interior'){for(const t of timbres(l)){const p=t.p,x=t.x*T_+(t.x>p.x?2:22),y=p.y*T_+6
     if(seVe(x,y,48))r.push({y:pies(p.y),x,ancho:4,dibuja(){box(x,y,9,13,'#21192b');box(x+1,y+1,7,11,'#c8a860');box(x+1,y+1,7,1,'#fff0b0');box(x+3,y+4,3,3,'#5a3a44');box(x+3,y+4,1,1,'#ff9a8a')}})}
    return r}
   if(!l.muebles)return r
   if(enCasa())r.push({y:pies(GAV[1])-1,x:GAV[0]*T_+16,ancho:24,dibuja:()=>pintaGaveta(ctx)})
   const bajo=abiertos.size||muebles(l).length
   if(bajo)for(const m of muebles(l)){if(!(abiertos.has(m.clave)||m.k==='ventilador'||m.k==='lamparaPie'||m.k==='altar'))continue
    r.push({y:m.y*T_+28,x:m.x*T_+16,ancho:30,dibuja(){const q=mio();let n=abiertos.has(m.clave)?(m.k==='cofre'&&m.w>1?CELDA.cofre2:CELDA[m.k]):m.k==='ventilador'&&q.aspas[m.clave]?CELDA.aspas:m.k==='lamparaPie'&&q.luces[k0()]===m.clave?CELDA.lamparaOff:m.k==='altar'&&q.velas[m.clave]?CELDA.vela:undefined
     if(n===undefined)return;pon(ctx,n,m.x,m.y);if(m.k==='neveraVidrio'&&m.w>1)pon(ctx,CELDA.neveraVidrio2,m.x+1,m.y)}})}
   return r
  },
  cielo(l){if(l.tipo==='interior'&&l.muebles)pintaMuebles(ctx,l,true)},
  luces(l){
   if(l.tipo!=='interior'||!mio().luces[casa()])return
   ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=night()?.8:.5;box(0,0,l.w*T_,l.h*T_,'#4a4478');ctx.restore()
  },
  encima(l){
   if(l.tipo!=='interior'&&!salta)return
   const c=camara();ctx.save();ctx.translate(-c.x,-c.y);pintaSalta(ctx);ctx.restore()
  },
  secretos(l){
   if(l.tipo!=='interior'||l.id!==s.lugar)return []
   const r=[],q=mio().foto
   if(enCasa()){if(q.fase===0)r.push({x:GAV[0],y:GAV[1],luz:'azul'});if(q.fase===3)r.push({x:PUERTA[0],y:PUERTA[1],luz:'azul'})}
   for(const m of muebles(l)){const g=GRUPO[m.k]||m.k;if(g!=='cofre'&&g!=='escritorio'&&g!=='librero'&&g!=='cama'&&g!=='cuadro')continue
    const x={...m,g},e=contenido(x);if(e?.p&&!tomado(x,e))r.push({x:m.x,y:m.y,luz:e.p.carta?'azul':'oro'})}
   return r
  },
  noticias(){return mio().foto.fase>=6?['En Boconó volvió a oírse un violín en la casa de los Briceño.']:[]},
  diario(){return [{n:'El cuarto cerrado',cara:()=>'criandera',si:()=>mio().foto.fase>0,dice:()=>{const f=mio().foto.fase
   return ['Casa de los Briceño, en Boconó.','Una foto: Abigaíl, con su violín.',...f>=2?['Es hermana de Doña Ofelia. Se fue a Caracas.']:['Preguntar a Doña Ofelia quién es.'],...f===2?['La llave está donde sonaba la música.']:[],...f>=4?['El cuarto se abrió.']:[],...f>=6?['Doña Ofelia le escribe a su hermana.']:[]]}}]},
  final(){return mio().foto.fase>=6?[{orden:40,quien:'Señora Ofelia',lugar:'bocono',gente:['criandera'],hora:10,texto:'En Boconó, el cuarto de Abigaíl quedó abierto y por las tardes vuelve a sonar su vals.'}]:[]}
 })
 // La ventana del cuarto de Abigaíl: cerrada hasta que alguien se atreva.
 function pintaCuarto(c){
  const f=mio().foto.fase,im=ART['f8-objetos'];if(!im)return
  if(f<5){spr(c,im,256,64,64,64,160,4,1);return}
  const L=luzAhora().noche
  c.globalAlpha=L>.5?.14:.22;c.fillStyle=L>.5?'#8aa0ff':'#fff0c0'
  for(let i=0;i<12;i++)c.fillRect(164+i*5,66+i*9,56,9)
  c.globalAlpha=1
 }

 return {region,H,delante,contenido,pistaCofre,abierto,historia,telefono,banco,tocar,timbres,CASA,GAV,PUERTA,get sonando(){return sonando}}
})()
