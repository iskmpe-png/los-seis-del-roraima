const COMERCIO=(()=>{
 const OBJETOS=Object.create(null), platos=Object.create(null)
 let indice=0
 function registrar(id,n,tipo,precio,dato,extra){
  OBJETOS[id]={n,tipo,precio,dato,icono:indice++,...extra}
 }
 for(const [id,n,cura,precio,dato] of [
  ['papelon','Papelón con limón',15,8,'El papelón se obtiene del jugo de la caña de azúcar.'],
  ['arepa','Arepa reina pepiada',35,18,'Su relleno combina pollo y aguacate.'],
  ['empanada','Empanada de cazón',28,15,'En las costas venezolanas se rellena con cazón desmenuzado.'],
  ['cachapa','Cachapa con queso de mano',55,30,'La cachapa se hace con maíz tierno molido.'],
  ['pabellon','Pabellón criollo',Infinity,70,'Reúne arroz, caraotas negras, carne mechada y tajadas.'],
  ['pisca','Pisca andina',50,28,'Esta sopa de los Andes suele llevar papa, huevo y cilantro.'],
  ['tequenos','Tequeños',25,14,'Tiras de masa envuelven bastones de queso blanco.'],
  ['patacon','Patacón zuliano',65,36,'Dos capas de plátano frito y aplanado abrazan el relleno.'],
  ['golfeado','Golfeado',32,17,'Este pan enrollado lleva papelón y anís.'],
  ['cocada','Cocada',22,12,'La pulpa del coco da cuerpo a esta bebida de playa.'],
  ['cazabe','Casabe',20,11,'El casabe es una torta delgada de yuca.'],
  ['pescado','Pescado frito de playa',48,26,'En la costa suele acompañarse con tostones.'],
  ['chivo','Chivo en coco',60,33,'La leche de coco forma la base de este guiso del occidente venezolano.']
 ]) registrar(id,n,'comida',precio,dato,{cura})
 // Lo que da cada plato de viaje al cocinarlo: nombre, texto para la ficha y bonos del grupo.
 const SAZON={
  arepa:['Barriga llena','Fuerza y Defensa +2',{fuerza:2,defensa:2}],
  cachapa:['Ojo de maíz tierno','Suerte +8 (más golpes críticos)',{suerte:8}],
  pisca:['Calor de páramo','Defensa +5 contra golpes y frío',{defensa:5}],
  patacon:['Empuje del lago','Fuerza +5',{fuerza:5}],
  pescado:['Cabeza fresca','Brío +4',{brio:4}],
  chivo:['Candela coriana','Fuerza +3 y Suerte +5',{fuerza:3,suerte:5}],
  hallaca:['Mesa compartida','Fuerza y Defensa +3, Brío +2',{fuerza:3,defensa:3,brio:2}]
 }
 // Habilidades de pareja (fogata de los Seis): rigen mientras los dos vayan en el grupo.
 const LAZOS={
  'chelo+maru':[{brio:2},{fuerza:2}],'goyo+rosi':[{suerte:6},{defensa:3}],
  'lider+kaiy':[{defensa:3},{suerte:6}],'maru+goyo':[{brio:2},{defensa:2}]
 }
 const OFICIO=['lider','chelo','maru','goyo','rosi','kaiy']
 registrar('guayoyo','Café guayoyo','reanima',45,'El guayoyo es un café negro ligero.')
 registrar('sancocho','Sancocho de leña','todos',95,'En el sancocho se cuecen juntas distintas verduras y carnes.',{cura:45})
 registrar('hallaca','Hallaca','todos',220,'En Navidad muchas familias se reúnen para envolverlas en hojas de plátano.',{cura:Infinity})
 registrar('lazo','Lazo llanero','lazo',25,'El lazo es una herramienta del trabajo ganadero en los llanos.',{bono:15})
 registrar('chinchorro','Red de moriche','lazo',70,'Las hojas del moriche proporcionan fibras para tejer.',{bono:35})
 registrar('ruda','Ramito de ruda','amuleto',40,'La ruda tiene un aroma intenso.',{pasos:120})
 registrar('azabache','Azabache','amuleto',90,'El azabache pulido tiene un brillo negro característico.',{pasos:300})
 for(const [lugar,n,precio,plato,dato] of [
  ['escuela','Piedrita de jaspe',45,'cazabe','En la Gran Sabana hay cascadas sobre lechos de jaspe.'],
  ['saman','Vaina de samán',40,'cachapa','El samán da sombra con su amplia copa.'],
  ['andes','Ruana',110,'pisca','La ruana abriga en los páramos andinos.'],
  ['amazonas','Cesta de mamure',90,'cazabe','Las fibras de mamure se emplean en la cestería indígena.'],
  ['costa','Tambor',120,'pescado','Los tambores acompañan las fiestas de San Juan en la costa.'],
  ['coro','Dulce de leche coriano',50,'chivo','En Falcón se preparan dulces con leche de cabra.'],
  ['maracaibo','Furro gaitero',100,'patacon','En la gaita zuliana el furro suena al frotar una vara.'],
  ['barquisimeto','Cuatro',150,'chivo','Las cuatro cuerdas del cuatro acompañan el golpe tocuyano.'],
  ['valencia','Naranja de Carabobo',40,'tequenos','En los valles de Carabobo se cultivan cítricos.'],
  ['caracas','Réplica del teleférico',105,'golfeado','El teleférico sube desde Caracas al Ávila.'],
  ['barinas','Sombrero llanero',80,'cachapa','El ala ancha protege del sol durante las faenas del llano.'],
  ['porlamar','Perla',160,'empanada','Margarita es conocida como la Perla del Caribe.'],
  ['quibor','Vasija de barro',75,'chivo','Quíbor es conocido por su alfarería.'],
  ['carora','Queso de cabra',55,'chivo','La cría de cabras es tradicional en las zonas secas de Lara.'],
  ['cabimas','Balancín en miniatura',85,'patacon','Los balancines accionan bombas para extraer petróleo.'],
  ['bocono','Café de altura',65,'pisca','En las montañas de Trujillo se cultiva café.'],
  ['elorza','Maracas',70,'cachapa','Las maracas marcan el ritmo del joropo llanero.'],
  ['tucupita','Chinchorro de moriche',130,'cazabe','En el delta del Orinoco el pueblo warao teje con fibra de moriche.']
 ]){
  platos[lugar]=plato
  registrar('rec-'+lugar,n,'recuerdo',precio,dato,{lugar})
 }
 for(const [id,n,dato] of [
  ['pluma','Pluma de águila blanca','Las cinco águilas blancas son parte de la tradición oral merideña.'],
  ['semilla','Semilla del árbol de la vida','Para el pueblo piaroa, el Autana es el tronco del árbol de todos los frutos.'],
  ['chispa','Chispa del Catatumbo','Sobre el lago de Maracaibo son frecuentes las tormentas eléctricas.'],
  ['eco','Eco del guácharo','El guácharo se orienta en la oscuridad con ecos.'],
  ['raiz','Corazón de raíz','Las raíces sujetan los árboles al suelo y absorben agua.']
 ]) registrar(id,n,'llave',0,dato)

 // A partir del índice 43. El orden también lo usa el dibujante de la hoja.
 for(const [id,n,cura,precio,dato,brio] of [
  ['carne-vara','Carne en vara',68,38,'En los llanos se asa la carne ensartada en varas.'],
  ['mandocas','Mandocas',34,19,'Estos aros zulianos combinan plátano maduro, maíz y papelón.'],
  ['bollitos','Bollitos',24,13,'La masa de maíz se envuelve en hojas antes de hervirla.'],
  ['pan-jamon','Pan de jamón',48,27,'Pasas y aceitunas acompañan al jamón en este pan navideño.'],
  ['quesillo','Quesillo',32,18,'El caramelo baña este postre de leche y huevo.'],
  ['bienmesabe','Bienmesabe',38,21,'El bienmesabe venezolano lleva capas de bizcocho y crema de coco.'],
  ['chicha','Chicha de arroz',26,19,'La chicha de arroz suele servirse fría con canela.',4],
  ['papelon-mango','Papelón de mango',20,16,'El papelón endulza la pulpa del mango.',3],
  ['casabe-catara','Casabe con catara',32,18,'La catara es una salsa picante del sur de Venezuela.'],
  ['pastelitos','Pastelitos andinos',40,22,'En los Andes se rellenan con guisos de carne y arroz.'],
  ['trucha','Trucha del páramo',58,32,'En Mérida la trucha también se prepara ahumada.'],
  ['asado-negro','Asado negro',70,39,'El azúcar caramelizado da color a la salsa de este asado.'],
  ['cachito','Cachito de jamón',30,16,'La masa se enrolla sobre el jamón picado.'],
  ['conserva-coco','Conserva de coco',22,12,'Se cocina el coco rallado con azúcar o papelón.'],
  ['majarete','Majarete',29,16,'El maíz espesa este dulce de leche de coco.'],
  ['torta-burrera','Torta burrera',36,20,'El papelón y las especias perfuman esta torta oscura.'],
  ['besitos','Besitos de coco',24,13,'Estos dulces de coco y papelón se hornean en pequeñas porciones.'],
  ['raspao','Raspao',18,10,'El hielo raspado se baña con jarabe de sabores.'],
  ['jugo-merey','Jugo de merey',24,14,'La parte carnosa del merey se aprovecha para hacer jugo.'],
  ['bachacos','Bachacos',20,12,'En Amazonas se usan bachacos para preparar catara.'],
  ['tupiro','Jugo de túpiro',25,14,'El túpiro se usa en jugos y salsas en la Amazonía.'],
  ['manaca','Jugo de manaca',28,16,'La palma de manaca da pequeños frutos de color morado.'],
  ['queso-mano','Queso de mano',30,17,'El queso de mano se forma en discos blandos y elásticos.'],
  ['queso-llanero','Queso llanero con suero',35,19,'El queso llanero duro se puede rallar sobre las arepas.'],
  ['leche-cabra','Dulce de leche de cabra',26,15,'En Falcón se prepara en pequeños cuadros de color caramelo.'],
  ['abrillantados','Dulces abrillantados',22,13,'Los dulceros andinos moldean figuras y las cubren de azúcar.'],
  ['papas','Papas de páramo',28,15,'En los Andes se cultivan papas de distintos colores.'],
  ['huevos-chimbos','Huevos chimbos',34,19,'Estos bocados de yema se sumergen en almíbar.'],
  ['cacao-bolas','Chocolate de cacao en bolas',31,23,'El cacao molido se moldea en bolas para preparar chocolate.',5],
  ['moras','Moras en almíbar',23,13,'En los Andes también se prepara vino de mora con esta fruta.']
 ]) registrar(id,n,'comida',precio,dato,brio?{cura,brio}:{cura})

 for(const [id,n,precio,limpia,cura,dato] of [
  ['sabila','Sábila',16,['ardor'],12,'Las hojas carnosas de la sábila almacenan agua.'],
  ['malojillo','Malojillo',15,['empapado'],10,'Sus hojas desprenden un aroma a limón.'],
  ['eucalipto','Eucalipto',18,['aturdido','empapado'],0,'Las hojas del eucalipto contienen aceites aromáticos.'],
  ['miel','Miel de abeja',22,['veneno'],15,'Las abejas transforman el néctar de las flores en miel.'],
  ['manzanilla','Manzanilla',18,['miedo'],10,'Las flores de manzanilla se usan en infusiones.'],
  ['agua-coco','Agua de coco',19,['ardor'],18,'El agua de coco se encuentra dentro del fruto.'],
  ['sal-grano','Sal en grano',14,['veneno'],0,'En las salinas el sol evapora el agua y queda la sal.'],
  ['vela','Vela bendita',28,['miedo','aturdido'],0,'En las procesiones se suelen llevar velas encendidas.']
 ]) registrar(id,n,'remedio',precio,dato,{limpia,cura})

 for(const [id,n,precio,dato,efecto,valor,extra] of [
  ['coheton','Cohetón de feria',35,'Los fuegos artificiales iluminan muchas fiestas patronales.','dano',18,{todos:true}],
  ['sal','Puñado de sal',20,'En relatos populares se atribuye a la sal un poder protector.','espanta',1,{contra:'espanto'}],
  ['cocuy','Frasco de cocuy en llamas',48,'El cocuy es un destilado de agave de Lara y Falcón.','dano',45],
  ['red','Red de pesca',30,'Las mallas de las redes se tejen con hilos anudados.','frena',2,{todos:true}],
  ['espejito','Espejito',22,'Un espejo devuelve la luz que recibe.','aturde',2],
  ['campanita','Campanita',38,'El badajo golpea el interior de la campana para hacerla sonar.','espanta',1,{todos:true,contra:'espanto'}]
 ]) registrar(id,n,'combate',precio,dato,{efecto,valor,...extra})

 const heroes={lider:'Líder',chelo:'Chelo',maru:'Maru',goyo:'Goyo',rosi:'Rosi',kaiy:'Kaiy'}
 for(const [heroe,primera,n1,d1,segunda,n2,d2] of [
  ['lider','baston-araguaney','Bastón de araguaney','El araguaney florece en racimos amarillos.',
   'baston-petroglifos','Bastón de los petroglifos','Los petroglifos son figuras grabadas en piedra.'],
  ['chelo','garrocha','Garrocha de guayacán','La madera de guayacán es muy densa.',
   'lanza-queseras','Lanza de Las Queseras','Las Queseras del Medio fue escenario de una batalla en Apure.'],
  ['maru','china-gomas','China de dos gomas','En Venezuela se llama china a la honda de ligas.',
   'china-bobina','China de bobina','Una bobina permite enrollar hilo o cuerda.'],
  ['goyo','farol-cobre','Farol de cobre','El cobre tiene un característico brillo rojizo.',
   'farol-paramo','Farol del páramo','La neblina es frecuente en los páramos andinos.'],
  ['rosi','tambor-aguacate','Tambor de aguacate','El tronco ahuecado sirve de caja de resonancia en muchos tambores.',
   'tambor-marea','Tambor de la marea','Las mareas cambian el nivel del mar a lo largo del día.'],
  ['kaiy','macana-hierro','Macana de palo de hierro','La macana tradicional se talla en madera dura.',
   'macana-tepuy','Macana del tepuy','Muchos tepuyes tienen paredes escarpadas y cimas planas.']
 ]){
  registrar(primera,n1,'arma',160,d1,{heroe,fuerza:6})
  registrar(segunda,n2,'arma',340,d2,{heroe,fuerza:12})
 }
 for(const [id,n,precio,bonos,dato] of [
  ['alpargatas','Alpargatas',65,{suerte:2},'Las alpargatas acompañan el zapateo del joropo.'],
  ['botas','Botas de goma',85,{defensa:3},'La goma impermeable mantiene los pies secos en el barro.'],
  ['ruana-gruesa','Ruana gruesa',135,{vida:16,defensa:2},'La abertura central de la ruana deja pasar la cabeza.'],
  ['sombrero-cogollo','Sombrero de cogollo',80,{vida:10,suerte:1},'Las hojas tiernas de palma se trenzan para hacer sombreros.'],
  ['faja','Faja tejida',90,{fuerza:2,defensa:1},'Las fajas son bandas de tejido que se ciñen a la cintura.'],
  ['collar','Collar de peonías',105,{suerte:4},'Las semillas de peonía usadas en collares son tóxicas si se comen.'],
  ['panuelo','Pañuelo de colores',70,{brio:3},'Los pañuelos de tela se pueden anudar al cuello.'],
  ['guantes','Guantes de cuero',115,{fuerza:3,defensa:1},'El cuero protege las manos del roce de las herramientas.'],
  ['morral','Morral wayúu',145,{brio:4,suerte:2},'Las tejedoras wayúu crean motivos geométricos de muchos colores.'],
  ['capa','Capa de lluvia',100,{defensa:4},'La capa desvía el agua de lluvia hacia el suelo.']
 ]) registrar(id,n,'equipo',precio,dato,{bonos})

 for(const [id,n,precio,dato] of [
  ['madera','Madera',10,'Las vigas de madera sostienen techos y entrepisos.'],
  ['palma','Palma',6,'Las hojas superpuestas forman techos de palma.'],
  ['piedra','Piedra',8,'Los muros de piedra se levantan hilada a hilada.'],
  ['barro','Barro',5,'En el bahareque, el barro recubre un entramado de varas.'],
  ['hierro','Hierro',18,'La humedad favorece la oxidación del hierro.'],
  ['fibra','Fibra',7,'Las fibras vegetales torcidas forman cordeles.'],
  ['tabla','Tabla',16,'Las tablas se obtienen al aserrar la madera.'],
  ['ladrillo','Ladrillo',12,'El ladrillo de arcilla se endurece al cocerlo.'],
  ['clavos','Clavos',9,'La cabeza del clavo recibe los golpes del martillo.'],
  ['semilla-maiz','Semilla de maíz',5,'Cada grano de maíz contiene el embrión de una planta.']
 ]) registrar(id,n,'material',precio,dato)
 for(const [obra,n,precio,dato] of [
  ['techo-teja','Techo de teja',90,'Las tejas de arcilla se solapan para evacuar la lluvia.'],
  ['techo-zinc','Techo de zinc',75,'Las ondas de las láminas metálicas les dan rigidez.'],
  ['muro-piedra','Muro de piedra',95,'Una base firme reparte el peso del muro.'],
  ['muro-encalado','Muro encalado',80,'La cal da a las paredes un acabado blanco.'],
  ['nevera','Nevera',150,'El aislamiento de la nevera ayuda a conservar el frío.'],
  ['vitrina','Vitrina',110,'Una vitrina protege los objetos a la vista tras un vidrio.']
 ]) registrar('plano-'+obra,'Plano · '+n,'plano',precio,dato,{obra})
 for(const [pista,n,dato] of [
  ['joropo','Joropo','El arpa, el cuatro y las maracas acompañan el joropo llanero.'],
  ['gaita','Gaita','La gaita de furro es una tradición musical zuliana.'],
  ['tambor','Tambor','En la costa central se celebra San Juan al son de los tambores.'],
  ['vals','Vals','El vals venezolano se escribe en compás de tres tiempos.'],
  ['calipso','Calipso','El calipso acompaña las comparsas del carnaval de El Callao.'],
  ['merengue','Merengue','El merengue caraqueño se suele escribir en cinco octavos.']
 ]) registrar('cinta-'+pista,'Cinta · '+n,'cinta',65,dato,{pista})
 for(const [id,n,precio,dato] of [
  ['flores','Flores de Galipán',32,'En Galipán, en la montaña sobre Caracas, se cultivan flores.'],
  ['trompo','Trompo',18,'Una cuerda enrollada hace girar el trompo al lanzarlo.'],
  ['papagayo','Papagayo',27,'En Venezuela se llama papagayo a la cometa de papel.'],
  ['muneca','Muñeca de trapo',35,'Los retazos de tela sirven para coser muñecas.'],
  ['perinola','Perinola',20,'El juego consiste en encajar la pieza suelta en el palito.'],
  ['pan','Pan recién hecho',12,'La levadura produce el gas que esponja la masa.']
 ]) registrar(id,n,'regalo',precio,dato)
 platos.gransabana='jugo-merey'
 platos.canaima='casabe-catara'
 registrar('rec-gransabana','Tepuy en miniatura','recuerdo',125,'El Roraima se alza sobre la Gran Sabana.',{lugar:'gransabana'})
 registrar('rec-canaima','Postal del Salto Ángel','recuerdo',85,'El Salto Ángel cae desde el Auyantepuy en Canaima.',{lugar:'canaima'})


 const limite=Number.MAX_SAFE_INTEGER
 const entero=n=>Number.isSafeInteger(n)&&n>0
 const cantidad=n=>Number.isFinite(n)?Math.max(0,Math.min(limite,Math.floor(n))):0
 for(const [id,v] of Object.entries(SAZON))OBJETOS[id].sazon=v
 const lista=()=>Object.keys(OBJETOS)
 const unico=o=>o.tipo==='plano'||o.tipo==='cinta'
 const tope=id=>unico(OBJETOS[id])?1:99
 const esHeroe=h=>typeof h==='string'&&Object.hasOwn(heroes,h)
 const ranura=o=>o?.tipo==='arma'?'arma':o?.tipo==='equipo'?'pieza':null
 function admite(id,h,lugar){
  const o=OBJETOS[id]
  return typeof id==='string'&&ranura(o)===lugar&&(lugar!=='arma'||o.heroe===h)
 }
 function preparar(p){
  p.cacao=p.cacao==null?60:cantidad(p.cacao)
  const b=p.bolsa
  p.bolsa=b&&typeof b==='object'&&!Array.isArray(b)
   ?Object.fromEntries(Object.entries(b).filter(([id,n])=>OBJETOS[id]&&cantidad(n)).map(([id,n])=>[id,Math.min(tope(id),cantidad(n))]))
   :{arepa:2,papelon:1}
  const equipo={}
  for(const h of Object.keys(heroes)){
   const par=p.equipo?.[h]
   for(const lugar of ['arma','pieza']){
    const id=par?.[lugar]
    if(admite(id,h,lugar)){
     equipo[h]??={}
     equipo[h][lugar]=id
    }
   }
  }
  p.equipo=equipo
  return p
 }
 function ganar(p,n){
  p.cacao=Math.min(limite,cantidad(p.cacao)+(entero(n)?n:0))
 }
 const tener=(p,id)=>OBJETOS[id]?Math.min(tope(id),cantidad(p.bolsa?.[id])):0
 function dar(p,id,n=1){
  const total=tener(p,id)+ (entero(n)?n:0)
  if(!OBJETOS[id]||!entero(n)||total>tope(id))return false
  p.bolsa[id]=total
  return true
 }
 function quitar(p,id,n=1){
  const quedan=tener(p,id)
  if(!entero(n)||n>quedan)return false
  if(n===quedan)delete p.bolsa[id]
  else p.bolsa[id]=quedan-n
  return true
 }
 const error=msg=>({ok:false,msg}), bien=msg=>({ok:true,msg})
 const venta=(o,lugar)=>Math.floor(o.precio*(o.tipo==='recuerdo'&&platos[lugar]&&lugar!==o.lugar?1.5:0.5))
 function comprar(p,id,n=1){
  const o=OBJETOS[id]
  if(!o||o.tipo==='llave'||!entero(n))return error('Compra no válida.')
  if(unico(o)){
   if(tener(p,id))return error('Ya lo tiene.')
   if(n!==1)return error('Solo se compra una vez.')
  }
  if(o.tipo==='recuerdo'&&tener(p,id)+n>5)return error('Con cinco iguales ya no caben en el morral.')
  const coste=o.precio*n
  if(cantidad(p.cacao)<coste)return error('Faltan cacaos.')
  if(!dar(p,id,n))return error('Solo caben 99 de cada objeto.')
  p.cacao-=coste
  return bien('Compra realizada por '+coste+' cacaos.')
 }
 function vender(p,id,n=1,lugar){
  const o=OBJETOS[id]
  if(!o||o.tipo==='llave'||unico(o)||!quitar(p,id,n))return error('Venta no válida.')
  const ingreso=venta(o,lugar)*n
  ganar(p,ingreso)
  return bien('Recibió '+ingreso+' cacaos.')
 }
 function equipar(p,id,heroe){
  const lugar=ranura(OBJETOS[id])
  if(!esHeroe(heroe)||!lugar||!tener(p,id))return error('No se puede equipar.')
  if(!admite(id,heroe,lugar))return error('Esa arma es de '+heroes[OBJETOS[id].heroe]+'.')
  const anterior=p.equipo[heroe]?.[lugar]
  if(anterior===id)return error('Ya lo lleva puesto.')
  if(anterior&&!dar(p,anterior))return error('No cabe el equipo anterior en la mochila.')
  quitar(p,id)
  p.equipo[heroe]??={}
  p.equipo[heroe][lugar]=id
  return bien(heroes[heroe]+' lleva '+OBJETOS[id].n+'.')
 }
 function desequipar(p,heroe,lugar){
  if(!esHeroe(heroe)||!['arma','pieza'].includes(lugar))return error('Equipo no válido.')
  const par=p.equipo[heroe],id=par?.[lugar]
  if(!id)return error('No lleva nada ahí.')
  if(!dar(p,id))return error('No cabe en la mochila.')
  delete par[lugar]
  if(!par.arma&&!par.pieza)delete p.equipo[heroe]
  return bien(OBJETOS[id].n+' vuelve a la mochila.')
 }
 function sumarBonos(par){
  const b={vida:0,fuerza:0,defensa:0,brio:0,suerte:0,...OBJETOS[par?.pieza]?.bonos}
  b.fuerza+=OBJETOS[par?.arma]?.fuerza||0
  return b
 }
 function bonos(p,heroe){
  const b=sumarBonos(esHeroe(heroe)?p.equipo?.[heroe]:null)
  if(!esHeroe(heroe))return b
  const mas=extra=>{for(const [k,v] of Object.entries(extra||{}))b[k]+=v}
  const plato=p.cocina?.efecto
  if(plato&&p.clock<plato.hasta)mas(SAZON[plato.id]?.[2])
  const g=p.pandilla,activos=(p.activos||[]).map(i=>OFICIO[i])
  // Cómo se le respondió junto al fuego deja su huella en ese compañero.
  if(g?.tonos?.[heroe]!==undefined)mas(g.tonos[heroe]?{defensa:2}:{brio:1})
  for(const [par,i] of Object.entries(g?.lazos||{})){
   const dos=par.split('+')
   if(dos.includes(heroe)&&dos.every(q=>activos.includes(q)))mas(LAZOS[par]?.[i])
  }
  return b
 }
 function usar(p,id,miembro){
  if(!tener(p,id))return error('No queda en la mochila.')
  const o=OBJETOS[id], t=o.tipo
  let msg
  if(t==='amuleto'){
   if(p.amparo>=o.pasos)return error('Ya tiene suficiente amparo.')
   p.amparo=o.pasos
   msg='Amparo durante '+o.pasos+' pasos.'
  }else if(['comida','remedio','reanima','todos'].includes(t)){
   const grupo=t==='todos'?miembro:[miembro]
   if(!Array.isArray(grupo))return error('Elija el grupo.')
   let puntos=0,brio=0
   const limpios=[]
   for(const m of grupo){
    if(!m||!Number.isFinite(m.max)||m.max<=0||!Number.isFinite(m.hp))continue
    const antes=m.hp
    if(t==='reanima'&&antes===0)m.hp=Math.ceil(m.max/2)
    if(t!=='reanima'&&antes>0){
     if(antes<m.max)m.hp=Math.min(m.max,antes+o.cura)
     if(o.brio&&Number.isFinite(m.brio)&&Number.isFinite(m.brioMax)&&m.brio<m.brioMax){
      brio=Math.min(o.brio,m.brioMax-m.brio)
      m.brio+=brio
     }
     for(const estado of o.limpia||[]){
      if(m.estados?.[estado]>0){
       delete m.estados[estado]
       limpios.push(estado)
      }
     }
    }
    puntos+=m.hp-antes
   }
   const cambios=[]
   if(puntos)cambios.push('recuperó '+puntos+' PV')
   if(brio)cambios.push('recuperó '+brio+' de brío')
   if(limpios.length)cambios.push('se libró de '+limpios.join(' y '))
   if(!cambios.length){
    if(t==='reanima')return error('Elija a alguien agotado.')
    return error(o.limpia||o.brio?'No tendría efecto.':'Nadie puede recuperar PV así.')
   }
   msg=(t==='todos'?'El grupo':miembro.n||'El personaje')+' '+cambios.join(' y ')+'.'
  }else return error('No se usa desde la mochila.')
  quitar(p,id)
  return bien(msg)
 }

 const porTipo=t=>lista().filter(id=>OBJETOS[id].tipo===t)
 const palabras=s=>s.split(' ')
 const especialidades={
  comida:[...porTipo('comida'),'guayoyo','sancocho','hallaca'],
  hierbas:[...porTipo('remedio'),'ruda','azabache'],
  artesania:[...porTipo('recuerdo'),...porTipo('regalo'),'collar','morral','sombrero-cogollo','faja','alpargatas','panuelo'],
  ferreteria:[...porTipo('material'),...porTipo('plano')],
  ropa:porTipo('equipo'),
  musica:[...porTipo('cinta'),'campanita','tambor-aguacate','tambor-marea'],
  dulces:palabras('quesillo bienmesabe conserva-coco majarete besitos raspao golfeado torta-burrera leche-cabra abrillantados huevos-chimbos cacao-bolas moras chicha papelon-mango cocada jugo-merey tupiro manaca'),
  pesca:palabras('red chinchorro pescado empanada trucha sal-grano botas capa lazo fibra tabla guantes agua-coco'),
  armas:[...porTipo('arma'),...porTipo('combate')]
 }
 // Los primeros productos nuevos de cada zona también llegan al comercio general.
 const zonas={
  guayana:'jugo-merey casabe-catara manaca sabila cinta-calipso macana-tepuy piedra hierro plano-muro-piedra botas red',
  amazonas:'casabe-catara bachacos tupiro manaca malojillo cinta-calipso macana-hierro fibra palma plano-techo-zinc capa chinchorro',
  delta:'manaca tupiro casabe-catara agua-coco cinta-calipso red botas palma fibra plano-techo-zinc chinchorro',
  llanos:'carne-vara queso-llanero queso-mano bollitos malojillo cinta-joropo garrocha lanza-queseras alpargatas semilla-maiz madera plano-vitrina papelon-mango lazo',
  andes:'pastelitos trucha papas abrillantados eucalipto cinta-vals farol-paramo ruana-gruesa piedra plano-muro-piedra plano-techo-teja moras',
  zulia:'mandocas huevos-chimbos chicha morral sal-grano cinta-gaita espejito tabla plano-nevera red',
  occidente:'leche-cabra queso-llanero torta-burrera sabila cinta-joropo cocuy faja barro plano-muro-encalado guantes',
  costa:'conserva-coco besitos cacao-bolas agua-coco cinta-tambor tambor-aguacate tambor-marea panuelo madera plano-techo-zinc pescado',
  oriente:'majarete raspao agua-coco sombrero-cogollo sal-grano cinta-tambor red palma plano-vitrina empanada',
  centro:'asado-negro cachito pan-jamon bienmesabe manzanilla cinta-merengue china-gomas flores guantes ladrillo plano-nevera plano-muro-encalado'
 }
 const lugares={
  guayana:'escuela gransabana canaima bolivar guayana',
  amazonas:'amazonas amazonia selva',delta:'tucupita delta',
  llanos:'saman barinas elorza llano llanos apure',andes:'andes bocono merida paramo',
  zulia:'maracaibo cabimas zulia lago',occidente:'coro barquisimeto quibor carora lara falcon occidente',
  costa:'costa barlovento litoral',oriente:'porlamar margarita oriente insular',centro:'valencia caracas centro capital'
 }
 const regiones=new Map(Object.entries(lugares).flatMap(([zona,s])=>palabras(s).map(k=>[k,zona])))
 function regionDe(s){
  return regiones.get(String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^(los|la) /,'').replaceAll(' ',''))
 }
 const distintos=ids=>[...new Set(ids.filter(id=>OBJETOS[id]))]
 function surtido(lugar,clase,region=undefined){
  const zona=regionDe(region)||regionDe(lugar)||'centro'
  const locales=palabras(zonas[zona]), plato=platos[lugar], recuerdo='rec-'+lugar
  if(Object.hasOwn(especialidades,clase)){
   const familia=especialidades[clase]
   const cerca=regionDe(lugar)===zona?[plato,recuerdo]:[]
   const ids=distintos([...cerca,...locales,...familia]).filter(id=>
    familia.includes(id)&&(OBJETOS[id].tipo!=='recuerdo'||id===recuerdo))
   return ids.slice(0,clase==='comida'?12:14)
  }
  const ids=['arepa','papelon','lazo','guayoyo',plato,recuerdo,'ruda']
  if(clase==='abasto')ids.push('chinchorro','azabache','pabellon','sancocho','hallaca')
  const extras=locales.filter(id=>!ids.includes(id)&&OBJETOS[id].icono>=43)
  return distintos([...ids,...extras.slice(0,clase==='abasto'?6:4)])
 }
 const FAMILIAS={...especialidades}
 for(const clase of ['bodega','abasto']){
  FAMILIAS[clase]=distintos(Object.keys(platos).flatMap(lugar=>surtido(lugar,clase)))
 }

 const categorias={
  Comida:['comida','reanima','todos'],Remedios:['remedio'],Útiles:['lazo','amuleto','combate','regalo','cinta'],
  Equipo:['equipo','arma'],Materiales:['material','plano'],Recuerdos:['recuerdo'],Reliquias:['llave']
 }
 const nombres={comida:'Comida',reanima:'Reanimación',todos:'Para el grupo',remedio:'Remedios',lazo:'Lazos',
  amuleto:'Amuletos',combate:'Combate',regalo:'Regalos',cinta:'Cintas',equipo:'Ropa',arma:'Armas',
  material:'Materiales',plano:'Planos',recuerdo:'Recuerdos',llave:'Reliquias'}
 const atributos={vida:'Vida',fuerza:'Fuerza',defensa:'Defensa',brio:'Brío',suerte:'Suerte'}
 const pelea=['comida','remedio','combate','reanima','todos','lazo']
 function efecto(o){
  switch(o.tipo){
   case 'comida':return (o.cura===Infinity?'Recupera todos los PV':'Recupera '+o.cura+' PV')+(o.brio?' y '+o.brio+' de brío':'')+'.'+(o.sazon?' Cocinado en el fogón: '+o.sazon[1]+' un rato.':'')
   case 'todos':return (o.cura===Infinity?'Todos los PV':o.cura+' PV')+' para cada miembro en pie.'+(o.sazon?' Cocinada en el fogón: '+o.sazon[1]+' un rato.':'')
   case 'reanima':return 'Reanima con la mitad de los PV.'
   case 'remedio':return 'Quita '+o.limpia.join(' y ')+(o.cura?' y recupera '+o.cura+' PV':'')+'.'
   case 'lazo':return 'Captura +'+o.bono+' % en combate.'
   case 'amuleto':return 'Ahuyenta criaturas durante '+o.pasos+' pasos.'
   case 'recuerdo':return 'Vale más fuera de su lugar de origen.'
   case 'llave':return 'Reliquia de un lugar mítico.'
   case 'arma':return heroes[o.heroe]+' · Fuerza +'+o.fuerza
   case 'equipo':return Object.entries(o.bonos).map(([k,v])=>atributos[k]+' +'+v).join(' · ')
   case 'regalo':return 'Para regalar a un vecino.'
   case 'cinta':return 'Para la radio · Compra única.'
   case 'plano':return 'Para construir · Compra única.'
   case 'material':return o===OBJETOS['semilla-maiz']?'Para sembrar.':'Para construir.'
   case 'combate':{
    const v=o.valor,accion={dano:v+' de daño',aturde:'Aturde',frena:'Frena',espanta:'Espanta'}[o.efecto]
    const duracion=['aturde','frena'].includes(o.efecto)?' · '+v+' turnos':''
    return 'En pelea · '+accion+duracion+(o.todos?' · Todos':' · Uno')+(o.contra?' · Solo espantos':'')
   }
  }
 }

 // Mientras se amplía la lámina, las casillas nuevas llevan la inicial del objeto.
 let hoja
 function icono(el,o){
  const i=nodo(el,'span','objeto')
  i.style.backgroundPosition=(-64*(o.icono%8))+'px '+(-64*Math.floor(o.icono/8))+'px'
  i.setAttribute('aria-hidden','true')
  if(o.icono<43||typeof Image==='undefined')return
  if(!hoja){
   hoja=new Image()
   hoja.src='assets/objetos.png'
  }
  function comprobar(){
   if(hoja.naturalHeight===192||hoja.naturalHeight<32*(1+Math.floor(o.icono/8))){
    i.className+=' provisional'
    i.textContent=o.n[0]
   }
  }
  if(hoja.complete)comprobar()
  else hoja.addEventListener('load',comprobar,{once:true})
 }
 function nodo(padre,tag,estilo='',texto=''){
  const el=document.createElement(tag)
  el.className=estilo
  el.textContent=texto
  padre.append(el)
  return el
 }
 function boton(padre,texto,accion){
  const b=nodo(padre,'button','',texto)
  b.type='button'
  b.onclick=accion
  return b
 }
 function selector(padre,titulo,opciones,valor,cambiar){
  const etiqueta=nodo(padre,'label','selector',titulo)
  const el=nodo(etiqueta,'select')
  for(const [k,n] of opciones)nodo(el,'option','',n).value=k
  el.value=valor
  el.onchange=()=>cambiar(el.value)
  return el
 }
 function pantalla({p,lugar,clase,region,nombre,grupo=[],combate,sinLazo,alUsar,alCerrar,alSonar},tienda){
  preparar(p)
  const titulo=tienda?nombre||'Tienda':'Mochila'
  const d=nodo(document.body,'dialog','cuadro comercio')
  d.setAttribute('aria-label',titulo)
  const etiquetas=tienda?['Comprar','Vender']:Object.keys(categorias).filter(k=>!combate||categorias[k].some(t=>pelea.includes(t)))
  const opciones=grupo.map(m=>[m.idHeroe||m.heroe||m.id,m.n]).filter(([h])=>esHeroe(h))
  if(!opciones.length)opciones.push(...Object.entries(heroes))
  let cerrado=false,tab=0,id,filtro='',heroe=opciones[0][0]
  function cerrar(){
   if(cerrado)return
   cerrado=true
   if(d.open)d.close()
   d.remove()
   alCerrar?.()
  }
  d.onclose=cerrar
  d.oncancel=e=>{
   e.preventDefault()
   cerrar()
  }
  const cab=nodo(d,'header')
  nodo(cab,'h2','',titulo)
  const saldo=nodo(cab,'span','saldo')
  boton(cab,'Cerrar',cerrar)
  const tabs=nodo(d,'div','categorias'), controles=nodo(d,'div','controles'), panel=nodo(d,'div','panel')
  const filas=nodo(panel,'div','lista'), ficha=nodo(panel,'section','ficha')
  const aviso=nodo(d,'div','aviso')
  aviso.setAttribute('aria-live','polite')
  const enEquipo=()=>etiquetas[tab]==='Equipo'
  const botones=etiquetas.map((t,i)=>boton(tabs,t,()=>{
   tab=i
   filtro=''
   reiniciar()
   alSonar?.('menu')
  }))
  const precio=o=>tab?venta(o,lugar):o.precio
  function reiniciar(){
   id=null
   aviso.textContent=''
   filas.scrollTop=0
   pintar()
  }
  function inventario(){
   if(tienda&&!tab)return surtido(lugar,clase,region)
   return lista().filter(k=>{
    const o=OBJETOS[k],t=o.tipo
    if(!tener(p,k))return false
    if(tienda)return t!=='llave'&&!unico(o)
    return categorias[etiquetas[tab]].includes(t)&&(!combate||pelea.includes(t))&&!(sinLazo&&t==='lazo')
   })
  }
  function pintar(){
   saldo.textContent=p.cacao+' cacaos'
   botones.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===tab)))
   let ids=inventario()
   controles.replaceChildren()
   if(tienda&&ids.length>12){
    const tipos=new Set(ids.map(k=>OBJETOS[k].tipo))
    if(!tipos.has(filtro))filtro=''
    const opciones=[['','Todos'],...Array.from(tipos,t=>[t,nombres[t]])]
    selector(controles,'Tipo',opciones,filtro,v=>{
     filtro=v
     reiniciar()
     controles.querySelector('select')?.focus()
    })
    if(filtro)ids=ids.filter(k=>OBJETOS[k].tipo===filtro)
   }else filtro=''
   if(enEquipo())selector(controles,'Héroe',opciones,heroe,v=>{
    heroe=v
    aviso.textContent=''
    detalle()
   })
   if(!ids.includes(id))id=ids[0]
   const y=filas.scrollTop
   filas.replaceChildren()
   for(const k of ids){
    const o=OBJETOS[k], b=boton(filas,'',()=>{
     aviso.textContent=''
     id=k
     detalle()
     alSonar?.('menu')
    })
    b.value=k
    icono(b,o)
    nodo(b,'span','nombre',o.n)
    const pie=nodo(b,'small','')
    if(tienda)nodo(pie,'span','precio',precio(o)+' cacaos')
    nodo(pie,'span','cantidad',unico(o)&&tener(p,k)?'Ya lo tiene':'Lleva '+tener(p,k))
   }
   if(!id)nodo(filas,'p','vacio','Sin objetos.')
   filas.scrollTop=y
   detalle()
  }
  filas.onkeydown=e=>{
   if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return
   const items=[...filas.children],i=items.indexOf(e.target)
   if(i<0||!id)return
   e.preventDefault()
   const j=e.key==='Home'?0:e.key==='End'?items.length-1:(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length
   items[j].focus()
   items[j].click()
  }
  function detalle(){
   for(const b of filas.children)if(b.value){
    b.setAttribute('aria-pressed',String(b.value===id))
    b.tabIndex=b.value===id?0:-1
   }
   ficha.replaceChildren()
   ficha.scrollTop=0
   const k=id,o=OBJETOS[k],t=o?.tipo
   function accion(texto,fn,destino){
    const b=boton(ficha,texto,()=>{
     const r=fn()
     aviso.textContent=r.msg
     if(!r.ok)return
     alSonar?.('win')
     if(!tienda&&!enEquipo()){
      if(combate)cerrar()
      alUsar?.(k,destino,r.msg)
     }
     if(!cerrado){
      pintar()
      const siguiente=[...ficha.querySelectorAll('button')].find(el=>el.value===b.value)
      const foco=siguiente||filas.querySelector('[aria-pressed="true"]')||botones[tab]
      foco.focus()
     }
    })
    b.value=texto
    return b
   }
   if(o){
    icono(ficha,o)
    nodo(ficha,'h3','',o.n)
    nodo(ficha,'p','dato',o.dato)
    nodo(ficha,'p','efecto',efecto(o))
   }
   if(enEquipo()){
    const par=p.equipo[heroe], lugar=ranura(o)
    if(o&&admite(k,heroe,lugar)){
     const antes=bonos(p,heroe),despues=sumarBonos({...par,[lugar]:k})
     const cambios=nodo(ficha,'div','cambios')
     for(const [a,n] of Object.entries(atributos)){
      const dif=despues[a]-antes[a]
      if(dif)nodo(cambios,'span',dif>0?'sube':'baja',n+' '+(dif>0?'▲':'▼')+Math.abs(dif))
     }
     accion('Equipar',()=>equipar(p,k,heroe))
    }else if(o)nodo(ficha,'p','','Solo puede llevarla '+heroes[o.heroe]+'.')
    nodo(ficha,'h3','puesto','Equipo de '+heroes[heroe])
    for(const [slot,n] of [['arma','Arma'],['pieza','Pieza']]){
     const actual=OBJETOS[par?.[slot]]
     if(actual)accion('Quitar · '+actual.n,()=>desequipar(p,heroe,slot))
     else nodo(ficha,'p','hueco',n+' libre')
    }
   }else if(!o)return
   else if(tienda){
    nodo(ficha,'p','precio',precio(o)+' cacaos por unidad')
    if(tab)accion('Vender',()=>vender(p,k,1,lugar))
    else if(unico(o)&&tener(p,k))nodo(ficha,'p','efecto','Ya lo tiene.')
    else for(const n of unico(o)?[1]:[1,5])accion('Comprar '+n,()=>comprar(p,k,n))
   }else if((t==='lazo'||t==='combate')&&combate){
    boton(ficha,t==='lazo'?'Lanzar':'Usar',()=>{
     cerrar()
     alUsar?.(k,null,'')
    })
   }else if(['comida','remedio','reanima'].includes(t)){
    nodo(ficha,'p','','¿A quién?')
    for(const [i,m] of grupo.entries()){
     const b=accion(m.n+' · '+m.hp+'/'+m.max+' PV',()=>usar(p,k,m),m)
     b.value='miembro-'+i
     const barra=nodo(b,'progress')
     barra.max=m.max
     barra.value=m.hp
     barra.setAttribute('aria-label','PV de '+m.n)
     if(o.brio&&Number.isFinite(m.brio)&&Number.isFinite(m.brioMax))nodo(b,'small','',m.brio+'/'+m.brioMax+' de brío')
     if(t==='remedio')nodo(b,'small','',Object.keys(m.estados||{}).filter(e=>m.estados[e]>0).join(' · '))
    }
   }else if(t==='todos'||t==='amuleto'){
    const destino=t==='todos'?grupo:null
    accion(t==='todos'?'Usar en el grupo':'Usar',()=>usar(p,k,destino),destino)
   }
  }
  pintar()
  d.showModal()
  alSonar?.('menu')
 }
 return {OBJETOS,preparar,ganar,tener,dar,quitar,comprar,vender,usar,surtido,lista,FAMILIAS,equipar,desequipar,bonos,
  abrirTienda:op=>pantalla(op,true),abrirMochila:op=>pantalla(op,false)}
})()
