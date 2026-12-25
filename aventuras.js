'use strict'
// Aventuras: compañeros que se unen, encargos de vecinos, misterios que atan los hallazgos escondidos, el trío de los Zamuros,
// vecinos a los que les cambia la vida con los meses, juegos de plaza y guiños. Se carga antes de game.js.
const AVENTURAS=(()=>{
 const HECHA=99,tiene=(id,n=1)=>COMERCIO.tener(s,id)>=n,meses=()=>Math.floor(s.clock/JORNADA),marca=k=>s.marcas[k]||0
 const da=l=>{for(const [id,n=1] of l||[])COMERCIO.dar(s,id,n)}
 // ---- Misiones. «de» es el lugar y el nombre de quien la encarga; cada paso trae su frase y cómo se sabe que está hecho.
 const MISIONES=[
  {id:'goyo',tipo:'grupo',n:'La vela del páramo',de:['andes','Goyo'],
   pide:'0:Goyo, para servirle. Rezandero del páramo y dueño de este farol.|3:Anoche se apagaron las velas de la laguna, y allá arriba alguien llora.|1:Tráigame dos velas y me voy con ustedes. Lo que me sobra es fe.',
   pasos:[{d:'Consiga 2 velas en un mercado o una bodega',ok:()=>tiene('vela',2)},{d:'Lléveselas a Goyo, en Mérida',en:['andes','Goyo'],al:()=>COMERCIO.quitar(s,'vela',2)}],
   fin:'1:¡Benditas velas! Una para la laguna, otra para el camino.|0:Yo curo con palabras y con luz. Y si sale un espanto, déjemelo a mí.',une:3},
  {id:'rosi',tipo:'grupo',n:'El tambor sin voz',de:['costa','Rosi'],
   pide:'1:¡Epa! Soy Rosi. Este tambor era de mi abuela, y sabe hablarle a la mar.|3:Pero se le aflojó el cuero y hoy no asusta ni a una mosca.|0:Con dos mazos de fibra lo templo. Hay por la costa y a la orilla de los caminos.',
   pasos:[{d:'Recoja 2 de fibra: crece junto a los caminos',ok:()=>tiene('fibra',2)},{d:'Lléveselas a Rosi, en la costa',en:['costa','Rosi'],al:()=>COMERCIO.quitar(s,'fibra',2)}],
   fin:'1:¡Oiga eso! ¡Pum, pum! La marea acaba de contestar.|0:Los espero a bordo: adonde vaya el tambor, voy yo.',une:4},
  {id:'kaiy',tipo:'grupo',n:'La macana de palo de hierro',de:['gransabana','Kaiy'],
   pide:'4:¿Suben al tepuy? Arriba no llega quien no sabe cuidar a su gente.|0:Soy Kaiy. Mi macana pesa más que las palabras.|1:Ganen tres peleas y vuelvan. Después hablamos.',
   pasos:[{d:'Gane 3 peleas',ok:()=>marca('ganadas')-(s.av.kaiy??0)>=3,cuenta:()=>[Math.min(3,marca('ganadas')-(s.av.kaiy??0)),3]},{d:'Vuelva con Kaiy, en la Gran Sabana',en:['gransabana','Kaiy']}],
   alEmpezar:()=>{s.av.kaiy=marca('ganadas')},fin:'1:Pelean como quien defiende su casa. Eso sirve.|0:Yo voy delante. Lo que venga, que me pegue a mí primero.',une:5},
  {id:'hallacas',tipo:'encargo',n:'Hallacas en cadena',de:['saman','Doña Paula'],
   pide:'1:¡Llegaron en buen momento! Quiero hacer hallacas para media Venezuela.|0:Me faltan maíz, dos manos de palma para el fogón y fibra para amarrar.|1:Uno las amarra, otro las lleva y todos comen. Así es la cadena.',
   pasos:[{d:'Consiga maíz, 2 de palma y 1 de fibra',ok:()=>tiene('semilla-maiz')&&tiene('palma',2)&&tiene('fibra')},{d:'Vuelva con Doña Paula, en El Samán',en:['saman','Doña Paula'],al:()=>{COMERCIO.quitar(s,'semilla-maiz');COMERCIO.quitar(s,'palma',2);COMERCIO.quitar(s,'fibra');s.av.hallacas=3},dice:'1:¡Amarradas y calientes! Tres van de encargo.|0:Una para Don Eloy en Mérida, otra para Doña Elsa en Maracaibo y otra para el Señor Chucho en la costa.'},
    {d:'Reparta las tres hallacas',reparte:[['andes','Don Eloy','1:¿De Paula? ¡Todavía le pone la aceituna entera! Dígale que la quiero mucho.'],['maracaibo','Doña Elsa','1:¡Qué molleja de hallaca! Paulita y yo estudiamos juntas, {mijo|mija}.'],['costa','Señor Chucho','1:Treinta años sin probarla… Sabe al diciembre en que la conocí.']]},{d:'Cuéntele a Doña Paula cómo le fue',en:['saman','Doña Paula']}],
   fin:'1:¿Chucho dijo eso? ¡Ay, ese hombre!|0:Tenga: hallacas para el camino. Y si pasa por la costa… salúdelo otra vez.',premio:{cacao:90,da:[['hallaca',4]]}},
  {id:'cartas',tipo:'encargo',n:'Cartas que llegaron tarde',de:['caracas','Chofer Wilson'],
   pide:'3:Debajo de este asiento aparecieron tres cartas de hace veinte años.|0:Una dice Porlamar, otra Carora y otra Elorza. Yo no salgo de la capital.|1:¿Me hace la vuelta? Las cartas tarde también son cartas.',
   pasos:[{d:'Entregue las tres cartas viejas',reparte:[['porlamar','Señora Petra','3:Es la letra de mi hermano, el que se fue en el barco…|1:«Volví por Morrocoy. Guárdame puesto en la mesa». ¡Está vivo!'],['carora','Don Pastor','1:¡La receta del queso de mi mamá! La di por perdida hace años.|0:Venga la semana que viene. Le guardo un pedazo.'],['elorza','Coplero','1:Una copla sin terminar… y la última línea la sé yo.|1:«…que el que se va por el llano, por el llano ha de volver».']]},{d:'Vuelva con el Chofer Wilson, en Caracas',en:['caracas','Chofer Wilson']}],
   fin:'1:¿Las tres? ¡Y yo que casi las boto!|0:Tenga este morral. Era del cartero, y ahora el cartero es usted.',premio:{cacao:110,da:[['morral']]}},
  {id:'remedio',tipo:'encargo',n:'El remedio de la Cocinera',de:['escuela','Cocinera'],
   pide:'3:El Director tiene tres días tosiendo y no suelta el telescopio.|0:Malojillo, miel y manzanilla: con eso se levanta un burro.|1:Las yerbateras de los mercados venden las tres.',
   pasos:[{d:'Consiga malojillo, miel y manzanilla',ok:()=>tiene('malojillo')&&tiene('miel')&&tiene('manzanilla')},{d:'Lléveselo a la Cocinera, en la escuela',en:['escuela','Cocinera'],al:()=>{for(const k of ['malojillo','miel','manzanilla'])COMERCIO.quitar(s,k)}}],
   fin:'1:¡Santo remedio! Ya está otra vez contando estrellas y regañando gente.|0:Guarde este sancocho. El cariño también se lleva en termo.',premio:{cacao:60,da:[['sancocho',2],['guayoyo',2]]}},
  {id:'techo',tipo:'encargo',n:'Un techo propio',de:['costa','Señora Coromoto'],
   pide:'0:Al final de la playa hay un terreno que no es de nadie: Playa de los Cocos.|1:Con madera, palma y paciencia ahí cabe una casa. ¡Póngale su nombre!|0:Muros, puerta, piso y techo. Y una cama, que el mar cansa.',
   pasos:[{d:'Levante una casa completa en cualquier terreno',ok:()=>typeof OBRA!=='undefined'&&Object.entries(LUGARES).some(([k,l])=>(l.parcelas||[]).some(p=>OBRA.casas(s,p).some(c=>c.ok)))},{d:'Invite a la Señora Coromoto, en la costa',en:['costa','Señora Coromoto']}],
   fin:'1:¡Qué casa tan bonita! Se ve que la hizo quien la va a vivir.|0:Le traje el plano de los muros encalados. Con eso queda como de cuento.',premio:{cacao:80,da:[['plano-muro-encalado']]}},
  {id:'jonron',tipo:'encargo',n:'El jonrón prometido',de:['caracas','Fanático'],
   pide:'3:Le prometí a mi sobrino una pelota de jonrón, y mi equipo ni la toca.|1:Usted tiene brazo. Métase al estadio y saque tres del parque.|0:Hay estadio en Caracas, Valencia, Maracaibo y Barquisimeto.',
   pasos:[{d:'Conecte 3 jonrones en el estadio',ok:()=>marca('jonrones')>=3,cuenta:()=>[Math.min(3,marca('jonrones')),3]},{d:'Vuelva con el Fanático, en Caracas',en:['caracas','Fanático']}],
   fin:'1:¡Se fue, se fue, se fue! El muchacho va a dormir con la pelota.|0:Estos guantes eran míos. Me quedaron chiquitos de tanto aplaudir.',premio:{cacao:100,da:[['guantes']]}},
  {id:'gaita',tipo:'encargo',n:'La gaita que faltaba',de:['maracaibo','Gaitero'],
   pide:'0:Estoy armando una gaita con aires de todo el país.|1:Tráigame la cinta del joropo, la del vals y la del tambor.|0:Las venden donde hay música. Aquí se le pone el furro.',
   pasos:[{d:'Consiga las cintas de joropo, vals y tambor',ok:()=>['joropo','vals','tambor'].every(k=>tiene('cinta-'+k)),cuenta:()=>[['joropo','vals','tambor'].filter(k=>tiene('cinta-'+k)).length,3]},{d:'Llévelas al Gaitero, en Maracaibo',en:['maracaibo','Gaitero']}],
   fin:'1:¡Escuche! El arpa, el cuatro, el cumaco… ¡y el furro mandando!|0:La grabé en esta cinta. Suena en cualquier por puesto.',premio:{cacao:90,da:[['cinta-gaita']]}},
  {id:'cuaderno',tipo:'encargo',n:'Doce páginas',de:['valencia','Cronista Luis'],
   pide:'0:Los libros viejos dibujan mal a las criaturas. Las copiaron de oídas.|1:Llene doce fichas del cuaderno y me las enseña.',
   pasos:[{d:'Complete 12 fichas del cuaderno',ok:()=>Object.values(s.fichas).filter(n=>n>1).length>=12,cuenta:()=>[Math.min(12,Object.values(s.fichas).filter(n=>n>1).length),12]},{d:'Enséñelas al Cronista Luis, en Valencia',en:['valencia','Cronista Luis']}],
   fin:'1:¡Con manchas, plumas y mal genio! Esto sí es una criatura.|0:Este collar es de semillas. Póngaselo a quien más corra.',premio:{cacao:120,da:[['collar']]}},
  {id:'vuelta',tipo:'encargo',n:'La vuelta a Venezuela',de:['saman','Chofer Wilfredo'],
   pide:'1:Yo he manejado por todo el país menos por donde se acaba la carretera.|0:A que no conoce veinte pueblos. ¡A que sí! Vaya y me cuenta.',
   pasos:[{d:'Pise 20 pueblos y ciudades',ok:()=>pueblos()>=20,cuenta:()=>[Math.min(20,pueblos()),20]},{d:'Cuéntele al Chofer Wilfredo, en El Samán',en:['saman','Chofer Wilfredo']}],
   fin:'1:¡Veinte! Usted ya maneja mejor que yo, y sin volante.|0:La capa es para la lluvia de Caripe. Esa no avisa.',premio:{cacao:200,da:[['capa']]}}
 ]
 const pueblos=()=>new Set([...s.visitados,s.lugar].filter(id=>LUGARES[id]&&poblado(LUGARES[id]))).size
 // ---- Misterios: varios hallazgos de lugares distintos cuentan una sola historia.
 const MISTERIOS=[
  {id:'luzverde',n:'La luz verde',c:'#7ff0b0',pistas:['ferry-salvavidas','ferry-escotilla','morrocoy-botella','apure-luces','morros-avioneta','tucupita-encanto'],basta:5,
   dice:'Luces verdes en el agua, un carguero varado y alguien que contesta desde adentro.',
   fin:'0:Las fechas cuadran: el Terco encalló una noche de luz verde.|3:Los que contestan desde la bodega repiten siempre el último golpe.|1:Era un eco de guácharos en el casco… Casi todos los golpes, al menos.',premio:{cacao:160,da:[['farol-cobre']]}},
  {id:'espantapajaros',n:'El espantapájaros que camina',c:'#f2c14e',pistas:['llano-espanta','llano-mudado','semiarido-espanta','oriente-palo','oriente-espantapajaros'],basta:4,
   dice:'Palos vacíos, rastros de paja y una naiboa mordida.',
   fin:'0:Los rastros van todos hacia el mismo sitio: el camino de vuelta a casa.|1:No espanta a nadie. Anda buscando el maizal donde lo hicieron.|0:En la última huella dejó su sombrero. Es para usted.',premio:{cacao:120,da:[['sombrero-cogollo']]}},
  {id:'espirales',n:'La misma espiral',c:'#e8b060',pistas:['canaima-espiral','ayacucho-espiral','pittier-piedra','valencia-piedra','amazonas-serpiente'],basta:5,
   dice:'Cinco piedras a cientos de leguas, y la misma mano.',
   fin:'0:Puestas en el mapa, las cinco piedras dibujan otra espiral.|3:En el centro queda el Roraima.|1:Quien las talló dejó un camino. Y un trazo que nadie enseña en la escuela.',premio:{cacao:150,da:[['baston-petroglifos']]}},
  {id:'botellas',n:'Cartas del mar',c:'#78c8ff',pistas:['costa-botella','porlamar-botella','petrolera-orilla','puente-botella','faro-botella'],basta:4,
   dice:'Botellas con papeles de la misma letra.',
   fin:'0:Todas llevan la misma letra, redonda, de maestra.|1:«Para mis muchachos, por si pasan». ¡Es la letra de doña Aurora!|0:Las fue dejando para que el camino no les quedara tan solo.',premio:{cacao:140,da:[['cocada',3],['agua-coco',2]]}},
  {id:'velas',n:'¿Quién prende las velas?',c:'#ffd08a',pistas:['andes-vela','carora-vela','caripe-capilla','sotano-lampara','jinete-lapida'],basta:4,
   dice:'Velas encendidas donde no hay nadie.',
   fin:'3:Las velas se prenden siempre una noche antes de que ustedes lleguen.|0:El Vigía las mira y sonríe: «Son de las Ánimas. Alumbran al que va, no al que se quedó».|1:Desde hoy, alguna se prenderá también para usted.',premio:{cacao:120,da:[['vela',4],['azabache']]}},
  {id:'enanos',n:'Los dueños chiquitos del monte',c:'#a8e070',pistas:['cafetales-momoyes','paramo-hueca','paramo-laguna','yaracuy-danta','piedemonte-laguna'],basta:4,
   dice:'Sombreritos, lagunas que oyen y huellas que cuidan flores.',
   fin:'0:Los momoyes del páramo no se dejan ver, pero revisan el morral.|1:Encontraron su basura recogida y ni una flor cortada.|1:En el fondo del morral le dejaron un regalo envuelto en frailejón.',premio:{cacao:130,da:[['botas']]}}
 ]
 // ---- El trío de los Zamuros: aparece cuando la historia avanza, siempre un paso detrás (o delante).
 const TRIO=[
  {si:()=>s.won,en:['andes'],n:2,fase:1,dice:'4:¡Quietos ahí! Somos Los Zamuros: donde hay algo caído, llegamos nosotros.|1:Esa raíz que llevan vale una fortuna en la capital.|4:Brasa, enséñales cómo se recoge una reliquia.',luego:'3:Bueno… estaba resbaloso el piso.|4:¡Esto no se queda así! Brasa, recoge tu orgullo y vámonos.'},
  {si:()=>reliquias()>=2,en:['maracaibo','caripe','amazonas','caracas','valencia'],n:3,fase:1,dice:'1:¡Otra vez ustedes! Hoy vinimos los tres.|0:Morocho no habla mucho. Pega.|4:Las reliquias, por las buenas. O por las de Morocho.',luego:'0:Morocho dice que pelean bonito.|4:¡Morocho no dijo nada! ¿O sí? …Vámonos.'},
  {si:()=>reliquias()>=3,ruta:true,n:3,fase:1,dice:'3:Se nos accidentó la moto. ¡No se rían!|4:Mientras Morocho cambia el caucho, ustedes nos deben una revancha.',luego:'3:¿Y si en vez de quitarles las reliquias… les preguntamos para qué son?|4:¡Severo no pregunta! Severo… después pregunta.'},
  {si:()=>reliquias()>=5,en:['gransabana'],n:3,fase:2,dice:'0:Nosotros crecimos vendiendo lo que otros dejaban botado.|3:Un hombre sin cara prometió devolverle la memoria a la abuela por ese farol.|4:Última vez. Y esta va en serio.',luego:'3:El hombre sin cara… no se acordaba ni de mi nombre. Ni yo del suyo.|0:Se llama El Olvido, y está arriba. Vayan. Nosotros cuidamos el camino.'},
  {si:()=>s.trio>=4,en:['roraima-1'],n:0,dice:'0:Llegamos primero, para variar.|1:Tomen: azabache y café. Morocho lo coló él solo.|1:Suban tranquilos. De aquí para abajo no pasa ni la niebla.',regalo:[['azabache'],['guayoyo',3]]}
 ]
 // ---- La vida sigue: a estos vecinos les cambia con los meses.
 const VIDAS={
  'saman|Milagros':[[0,'1:Juan Bautista me canta coplas desde la cerca. Yo me hago la sorda.'],[3,'1:Le contesté una copla. ¡Una sola! Y ya anda diciendo que somos novios.'],[6,'1:¡Nos casamos debajo del samán! Bailó hasta el caballo.'],[10,'1:Viene un muchachito en camino. Si es niña, se llama Copla.']],
  'saman|Juan Bautista':[[0,'3:Llevo tres coplas para Milagros y ninguna me rima.|1:¿Usted sabe qué rima con «alcaraván»?'],[3,'1:¡Me contestó! ¡Me contestó cantando! Hoy no hay toro que me tumbe.'],[6,'0:Desde que me casé, el café me queda bueno. Será la compañía.'],[10,'3:Estoy haciendo una cuna de cedro. Me ha quedado chueca dos veces.']],
  'costa|Joseíto':[[0,'3:Todavía no me meto donde no piso.'],[2,'1:¡Ya floto! Trago agua, pero floto.'],[5,'1:Crucé la bahía con mi papá al lado. ¡Al lado, no agarrado!'],[9,'1:Hoy pesqué solo. Era chiquito, y lo devolví. Que crezca, como yo.']],
  'andes|Marifé':[[0,'3:Mi tesis es sobre frailejones. Crecen un centímetro al año… como mi tesis.'],[4,'0:Subí doce veces al páramo. Los frailejones ya me saludan.'],[7,'1:¡Me aprobaron! Con mención y con catarro.'],[10,'1:Ahora doy clases. A mis alumnos los siembro despacio.']],
  'maracaibo|Don Régulo':[[0,'0:A mis setenta me anoté en la escuela de noche. Ya sé firmar.'],[3,'1:Leí solo el letrero del abasto. ¡Decía que estaba cerrado!'],[6,'3:Leí las cartas que me mandó mi hija. Todas. Quince años de cartas.'],[9,'1:Le contesté. Dos páginas, y sin una falta. Bueno: una.']],
  'cabimas|Operador':[[0,'0:Veinte años en el balancín. Y lo que me gusta es amasar.'],[3,'1:Los domingos vendo pan en la puerta. Se acaba antes de misa.'],[6,'3:Pedí la cuenta. Mi mujer no me habla… pero amasa conmigo.'],[9,'1:¡Abrimos la panadería! El primer cachito es suyo.']],
  'caracas|El Catire':[[0,'1:Reparto lo que sea, menos malas noticias.'],[3,'3:Me robaron la moto. Hoy reparto a pie: conozco mejor la ciudad.'],[6,'1:Los del edificio hicieron una vaca y me compraron otra. ¡Lloré con casco y todo!'],[10,'1:Ya somos cinco repartidores. El que llora paga el café.']],
  'porlamar|Señora Petra':[[0,'3:Mi hermano se fue en un barco hace veinte años. Yo pongo su plato.'],[5,'0:Hoy soñé con él. Venía mojado y muerto de la risa.'],[9,'1:¡Tocaron la puerta! Flaco, canoso y con el mismo chiste malo.']],
  'tucupita|Yaneiris':[[0,'1:¡Se me aflojó este diente! ¡Mire!'],[3,'1:Ya se me cayeron tres. Silbo sin querer.'],[6,'1:Mi mamá me dejó llevar la curiara. Hacia los lados, pero la llevo.'],[10,'1:Hoy llevé a la maestra hasta el otro caño. ¡Ida y vuelta!']],
  'elorza|Lucerito':[[0,'3:Todavía piso a mi pareja cuando bailo joropo.'],[4,'1:Ya no lo piso. Ahora me pisa él.'],[8,'1:¡Bailo en las fiestas de marzo! Mi abuela me cose la falda.'],[11,'1:Zapateé tanto que se me gastaron las alpargatas. ¡Valió la pena!']],
  'valencia|Camila':[[0,'0:Llevo cuarenta caídas en este truco. Las cuento para que valgan.'],[3,'1:¡Me salió! Una vez. Nadie lo vio, pero me salió.'],[6,'1:Les enseño a las chiquitas. Primera lección: caerse bien.'],[9,'1:Gané en la capital. En la foto salgo con las dos rodillas peladas.']],
  'bocono|Andrés':[[0,'0:El violinista me prestó un violín. Los perros se fueron del pueblo.'],[3,'1:Ya volvió un perro.'],[6,'1:Toqué en la paradura del Niño. Mi mamá lloró… de la buena.'],[10,'1:Compuse un vals. Se llama «Los perros volvieron».']]
 }
 // ---- Mesas de juego y retos amistosos en las plazas.
 const MESAS={'caracas|Don Silverio':'domino','valencia|Don Chucho':'domino','andes|Don Aniceto':'domino','barinas|Pescador Lino':'bolas','elorza|Don Eustoquio':'bolas','carora|Viñatero':'bolas','bocono|Don Hilario':'bolas','quibor|Wilmer':'perinola','barquisimeto|Valentina':'perinola','coro|Goyito':'perinola','maracaibo|Kleiver':'perinola'}
 const INVITA={domino:'1:Falta uno para el dominó. ¿Se sienta?',bolas:'1:Tengo las bolas criollas y el patio. Falta contrincante.',perinola:'1:¿A que no la ensarta más veces que yo?'}
 const clave=v=>s.lugar+'|'+v.g.nombre
 // ---- Gente que ponen las aventuras: se le busca un claro donde no estorbe el paso.
 const claros=new Map()
 function claro(l,cerca,i=0){
  const k=l.id+cerca+i
  if(!claros.has(k)){
   const [cx,cy]=cerca,tapado=[...l.gente,...l.cofres,...l.carteles||[],...l.puertas,...l.secretos||[],...l.recursos||[],...l.fieras||[],...(l.parada?[l.parada]:[]),l.entrada,...SITIOS.ocupadas(l)],usados=[...claros].filter(([q])=>q.startsWith(l.id)).map(([,v])=>v)
   const fiestas=FIESTAS.filter(f=>f.lugar===l.id).flatMap(f=>[...(f.solidas||[]),...[...(f.gente||[]),...(f.comparsa||[])].map(g=>[g.x,g.y])])
   let mejor=null,nota=1e9
   for(let y=2;y<l.h-2;y++)for(let x=2;x<l.w-2;x++){
    const d=Math.hypot(x-cx,y-cy)
    if(d>=nota||!'.+'.includes(celda(x,y,l)))continue
    let libre=true;for(let a=-1;a<2&&libre;a++)for(let b=-1;b<2;b++)if(!'.+gre'.includes(celda(x+a,y+b,l))){libre=false;break}
    if(!libre||tapado.some(p=>dist(p,{x,y})<3)||usados.some(p=>dist(p,{x,y})<2)||fiestas.some(([a,b])=>Math.abs(a-x)+Math.abs(b-y)<2))continue
    nota=d;mejor={x,y}
   }
   claros.set(k,mejor||{x:-9,y:-9})
  }
  return claros.get(k)
 }
 const junto=l=>l.parada?[l.parada.x+5,l.parada.y+3]:[l.entrada.x+4,l.entrada.y]
 // Los tres del trío van juntos, en fila, cerca de la entrada del lugar.
 const trioAqui=l=>{const e=TRIO[s.trio];return e&&e.si()&&(e.ruta?l.tipo==='ruta':e.en.includes(l.id))?e:null}
 function gente(l){
  const r=[],pon=(id,nombre,cerca,extra,i=0)=>{const c=claro(l,cerca,i);if(c.x>0)r.push({id,nombre,x:c.x,y:c.y,dice:'0:…',av:true,...extra})}
  for(const [i,id,m] of [[3,'goyo','goyo'],[4,'rosi','rosi'],[5,'kaiy','kaiy']]){
   const q=MISIONES.find(x=>x.id===m)
   if(!s.heroes[i].unido&&q.de[0]===l.id)pon(id,q.de[1],junto(l),{compa:i})
  }
  if(trioAqui(l))[['severo','Severo'],['brasa','Brasa'],['morocho','Morocho']].forEach(([id,n],i)=>pon(id,n,[l.entrada.x+(l.entrada.x>l.w/2?-6:6),l.entrada.y+2],{trio:true},i))
  if(s.vencidos.includes('roraima')&&(l.id==='escuela'||l.id==='roraima-3'))pon('aurora','Doña Aurora',l.id==='escuela'?[l.entrada.x+2,l.entrada.y+3]:[15,5],{aurora:true})
  return r
 }
 // ---- Estado y pasos.
 const paso=id=>s.misiones[id]??-1,hecha=id=>paso(id)>=HECHA
 const pasoDe=m=>m.pasos[paso(m.id)]
 const visible=m=>m.tipo!=='historia'
 function anunciar(m,t){avisar(t);sound('magia')}
 function avanza(m){
  const n=paso(m.id)+1
  s.misiones[m.id]=n
  if(n<m.pasos.length){s.sigue=m.id;avisarLuego('◆ '+m.n+': '+m.pasos[n].d)}
 }
 function cerrarMision(m){
  s.misiones[m.id]=HECHA;if(s.sigue===m.id)s.sigue=null
  if(m.premio){if(m.premio.cacao)COMERCIO.ganar(s,m.premio.cacao);da(m.premio.da)}
  if(m.une!==undefined){unir(m.une);pide('lucha-'+heroIds[m.une]+'-1');poblar()}
  sound('win')
  avisarLuego(m.une!==undefined?'¡'+guerra(s.heroes[m.une])+' se une al grupo! '+oficioDe(s.heroes[m.une]).rol+'.':'¡Encargo cumplido! '+[m.premio?.cacao?'+'+m.premio.cacao+' cacaos':'',...(m.premio?.da||[]).map(([id,n=1])=>COMERCIO.OBJETOS[id].n+(n>1?' ×'+n:''))].filter(Boolean).join(' · '))
  save()
 }
 // Lo que se consigue solo (materiales, victorias, casas) se revisa cada poco.
 function revisar(){
  for(const m of MISIONES){const p=paso(m.id)>=0&&!hecha(m.id)&&pasoDe(m);if(p?.ok?.())avanza(m)}
  for(const q of MISTERIOS)if(!s.resueltos.includes(q.id)&&vistas(q)>=q.basta&&mode==='world'&&!dialogue&&!cine&&!victory&&!panel()){resolver(q);break}
 }
 const vistas=q=>q.pistas.filter(p=>s.hallados.includes(p)).length
 function resolver(q){
  s.resueltos.push(q.id);COMERCIO.ganar(s,q.premio.cacao);da(q.premio.da)
  say(q.fin,s.lider,'Misterio resuelto: '+q.n);sound('magia')
  dialogue.luego=()=>avisar('◆ '+q.n+' · +'+q.premio.cacao+' cacaos'+(q.premio.da||[]).map(([id,n=1])=>' · '+COMERCIO.OBJETOS[id].n+(n>1?' ×'+n:'')).join(''))
  save();sync()
 }
 // Hablar con un vecino: devuelve true si la aventura tomó la palabra.
 function hablar(v){
  const g=v.g,k=clave(v)
  if(g.trio){encararTrio();return true}
  if(g.aurora){const fin=s.lugar==='escuela'&&!s.av.fin;if(fin)s.av.fin=1;say(s.lugar==='escuela'?'1:Mis muchachos… Se fueron tres y volvieron seis.|0:El Relámpago no se apagaba por falta de luz. Se apagaba porque ya nadie lo contaba.|1:Así que cuenten. Cuéntenlo todo, y si exageran, mejor.':'1:Yo sabía que iban a leer todas mis botellas.|0:Vayan bajando. Yo los alcanzo en la escuela, que ese farol pesa.','aurora','Doña Aurora',v);if(fin&&dialogue)dialogue.luego=()=>presentar('Los Seis del Roraima','Fin del cuento. El camino sigue abierto.');else if(dialogue&&s.lugar==='escuela')dialogue.luego=()=>PANDILLA.epilogo();return true}
  for(const m of MISIONES){
   const n=paso(m.id),aqui=m.de[0]===s.lugar&&m.de[1]===g.nombre
   if(n<0){if(aqui&&(m.tipo==='grupo'||s.briefed&&puedeDarse(m))){s.misiones[m.id]=0;m.alEmpezar?.();s.sigue=m.id;say(m.pide,g.id,g.nombre,v);dialogue.luego=()=>{anunciar(m,'◆ '+m.n+': '+m.pasos[paso(m.id)]?.d);revisar();save()};return true}continue}
   if(hecha(m.id))continue
   const p=pasoDe(m)
   if(p.reparte){
    const i=p.reparte.findIndex(([l,q])=>l===s.lugar&&q===g.nombre),yo=m.id+i
    if(i>=0&&!s.av[yo]){s.av[yo]=1;say(p.reparte[i][2],g.id,g.nombre,v);dialogue.luego=()=>{const van=p.reparte.filter((_,j)=>s.av[m.id+j]).length;if(van>=p.reparte.length)avanza(m);else avisar('◆ '+m.n+': '+van+' de '+p.reparte.length);save()};return true}
   }
   if(p.en&&p.en[0]===s.lugar&&p.en[1]===g.nombre){
    p.al?.()
    if(paso(m.id)+1>=m.pasos.length){say(m.fin,g.id,g.nombre,v);dialogue.luego=()=>cerrarMision(m)}
    else{say(p.dice||'0:¡Muy bien!',g.id,g.nombre,v);dialogue.luego=()=>avanza(m)}
    return true
   }
   if(aqui&&m.tipo==='grupo'){say('0:'+p.d+'. Aquí los espero.',g.id,g.nombre,v);return true}
  }
  if(typeof JUEGOS!=='undefined'&&MESAS[k]&&!g.reto){
   say(INVITA[MESAS[k]],g.id,g.nombre,v)
   dialogue.luego=()=>MENU.abrir(g.nombre,[{n:'Una partidita',f:()=>{JUEGOS.abrir(MESAS[k],{rival:g.nombre,nivel:Math.min(3,1+(s.av['g-'+k]||0))});s.av.mesa=k}},{n:'Ahora no',f:()=>{}}])
   return true
  }
  // La bendición de las abuelas: una por jornada y por abuela.
  if(g.id==='abuela'&&s.av['b-'+k]!==meses()&&allies().some(m=>m.hp<m.max)){
   s.av['b-'+k]=meses();for(const m of allies())m.hp=Math.min(m.max,Math.max(1,m.hp)+Math.ceil(m.max*.25))
   say('1:Dios me los bendiga y me los cuide, que vienen golpeados.|'+(fraseDe(v)||g.dice),g.id,g.nombre,v);sound('win');return true
  }
  const f=fraseDe(v)
  if(f){say(f,g.id,g.nombre,v);return true}
  return false
 }
 const puedeDarse=m=>MISIONES.filter(x=>x.tipo==='encargo'&&paso(x.id)>=0&&!hecha(x.id)).length<6&&m.tipo==='encargo'
 function fraseDe(v){const l=VIDAS[clave(v)];return l&&l.filter(([n])=>n<=meses()).at(-1)[1]}
 const novedad=v=>{const l=VIDAS[clave(v)];return !!l&&l.filter(([n])=>n<=meses()).length-1!==(s.av['v-'+clave(v)]??0)}
 // ¿Lleva algo que decir? Lo usa el globo sobre la cabeza.
 function llama(v){
  const g=v.g
  if(g.trio||g.compa!==undefined&&paso(['goyo','rosi','kaiy'][g.compa-3])<0)return 'nuevo'
  for(const m of MISIONES){
   const aqui=m.de[0]===s.lugar&&m.de[1]===g.nombre
   if(paso(m.id)<0){if(aqui&&s.briefed&&(m.tipo==='grupo'||puedeDarse(m)))return 'nuevo'}
   else if(!hecha(m.id)){const p=pasoDe(m);if(p.en&&p.en[0]===s.lugar&&p.en[1]===g.nombre||p.reparte?.some(([l,q],i)=>l===s.lugar&&q===g.nombre&&!s.av[m.id+i]))return 'sigue'}
  }
  return ''
 }
 // Tras cada encuentro se marchan los tres en su moto con sidecar, levantando polvo.
 let fuga=null
 function arrancar(){
  const v=vecinos.find(v=>v.g.trio)
  if(!v||motion.matches)return
  pide('moto-zamuros')
  fuga={l:s.lugar,x:v.x*T+16,y:pies(v.y),d:mio().x>v.x*T+16?-1:1,at:0,polvo:0}
 }
 function figuras(){
  if(!fuga)return []
  if(fuga.l!==s.lugar){fuga=null;return []}
  if(!fuga.at&&!dialogue&&!s.fight&&mode==='world'){fuga.at=now();sound('motor')}
  const f=fuga,t=f.at?(now()-f.at)/1000:0,x=Math.round(f.x+f.d*(40*t+190*t*t))
  if(t>5||x-cam.x<-80||x-cam.x>720){fuga=null;return []}
  if(f.at&&now()-f.polvo>110){f.polvo=now();salpicar(x-f.d*26,f.y-2,'tierra',4,.8)}
  return [{y:f.y,dibuja(){
   const im=arte('moto-zamuros')
   if(!im)return
   oval(ctx,x,f.y-1,27,5,'#1a113050')
   ctx.save();ctx.translate(x,f.y-61-(f.at&&now()%160<80?1:0));ctx.scale(f.d,1)
   spr(ctx,im,(f.at?Math.floor(now()/90)%4:0)*64,0,64,64,-32,0)
   ctx.restore()
  }}]
 }
 function encararTrio(){
  const e=trioAqui(plano())
  if(!e||dialogue)return
  if(e.n&&['redencion','tregua'].includes(s.zamuros?.final)){
   say('3:Hoy no hay pelea: lo prometido es lo prometido.|4:Pero no se acostumbren.','severo','Severo')
   dialogue.luego=()=>{s.trio++;arrancar();poblar();save()};sync();return
  }
  const n=s.trio
  say(e.dice,'severo','Severo')
  dialogue.luego=()=>{
   if(!e.n){da(e.regalo);s.trio=n+1;poblar();avisar('Los Zamuros le dieron azabache y café.');save();return}
   start({zamuros:{n:e.n,fase:e.fase,luego:()=>{s.trio=Math.max(s.trio,n+1);arrancar();poblar();say(e.luego,'severo','Severo');save()}}})
  }
  sync()
 }
 // Al pasar cerca, el trío sale al paso una sola vez por visita.
 let visto=''
 function rondar(){
  if(mode!=='world'||dialogue||cine||victory||panel()||s.fight)return
  const v=vecinos.find(v=>v.g.trio)
  if(v&&dist(v,s)<=3&&visto!==s.lugar+s.trio){visto=s.lugar+s.trio;soltar();ruta=null;encararTrio()}
 }
 // ---- Hallazgos escondidos.
 const secretos=(l=plano())=>(l.secretos||[]).filter(q=>!s.hallados.includes(q.id)&&(!q.noche||night())&&(!q.mes||q.mes===mes()))
 const misterioDe=id=>MISTERIOS.find(q=>q.pistas.includes(id))
 function hallar(q){
  s.hallados.push(q.id)
  if(q.cacao)COMERCIO.ganar(s,q.cacao)
  if(q.da)COMERCIO.dar(s,q.da,q.n||1)
  sound('magia');say(/^\d:/.test(q.dice)?q.dice:'0:'+q.dice,null,'Hallazgo')
  const o=COMERCIO.OBJETOS[q.da],m=misterioDe(q.id)
  dialogue.luego=()=>{avisar([q.cacao?'+'+q.cacao+' cacaos':'',o?o.n+((q.n||1)>1?' ×'+q.n:''):''].filter(Boolean).join(' · ')||'Anotado en la senda');if(m&&!s.resueltos.includes(m.id))avisarLuego('◆ '+m.n+': '+vistas(m)+' de '+m.pistas.length+' pistas');revisar();save()}
 }
 // ---- La ñapa: quien compra bastante se lleva algo de más.
 function napa(gasto){
  if(gasto<25)return false
  s.av.gasto=(s.av.gasto||0)+gasto
  if(s.av.gasto<90)return false
  s.av.gasto=0;const id=['besitos','cocada','golfeado','papelon'][pick(4)];COMERCIO.dar(s,id,1);marcar('napas')
  avisar('¡Y la ñapa! Le regalaron '+COMERCIO.OBJETOS[id].n+'.');sound('win');return true
 }
 // ---- Lo que enseña la senda y el objetivo en pantalla.
 function historia(){
  const n=reliquias()
  return [
   {d:'Hable con el Director en la escuela',va:s.briefed},{d:'Baje al Corazón del Samán',va:s.won},{d:'Siga la pista de Aurora en Mérida',va:s.pista},
   {d:'Reúna las cinco reliquias',va:n>=5,cuenta:[n,5]},{d:'Suba al Roraima desde la Gran Sabana',va:s.lugar==='roraima-3'||s.vencidos.includes('roraima')},{d:'Enfrente al Olvido en la cumbre',va:s.vencidos.includes('roraima')}
  ]
 }
 const activas=()=>MISIONES.filter(m=>paso(m.id)>=0&&!hecha(m.id))
 const cumplidas=()=>MISIONES.filter(m=>hecha(m.id))
 // Rumbo de la misión elegida: casilla en este mapa o cómo llegar.
 function guia(){
  const m=s.sigue&&MISIONES.find(m=>m.id===s.sigue)
  if(!m||paso(m.id)<0||hecha(m.id))return null
  const p=pasoDe(m),c=p.cuenta?.(),meta=p.en?[p.en]:p.reparte?.filter((_,i)=>!s.av[m.id+i])||[],aca=meta.find(([l])=>l===s.lugar),v=aca&&vecinos.find(v=>v.g.nombre===aca[1])
  const t=p.reparte?p.d+' · '+meta.map(([l])=>LUGARES[l].nombre).join(', '):p.d+(c?' · '+c[0]+' de '+c[1]:'')
  return [v?.x??null,v?.y??null,t]
 }
 function preparar(p){
  const sano=(k,v)=>{if(p[k]===undefined||p[k]===null||Array.isArray(p[k])!==Array.isArray(v)||typeof p[k]!==typeof v)p[k]=v}
  sano('misiones',{});sano('hallados',[]);sano('resueltos',[]);sano('av',{});sano('trio',0);p.sigue??=null
  return p
 }
 return {figuras,MISIONES,MISTERIOS,TRIO,VIDAS,MESAS,HECHA,preparar,gente,hablar,llama,rondar,secretos,hallar,revisar,resolver,vistas,misterioDe,napa,historia,activas,cumplidas,guia,paso,pasoDe,hecha,claro,trioAqui,meses,pueblos}
})()
