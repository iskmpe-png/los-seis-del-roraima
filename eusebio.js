'use strict'
// Propuesta 27 · Don Eusebio y su último álbum. Primero retrata al grupo por las plazas; después se le van los nombres
// y pide ayuda: once fotos viejas que se comparan con el mapa de hoy parándose donde él se paró.
FASE8.modulo((()=>{
 const ID='eusebio',DON='f8-eusebio-don',NUEVO='#8fd0ff',L=FASE8.lapiz,de=()=>FASE8.de(ID)
 const nom=()=>s.lider==='ayari'?'Ayari':'Yaco'

 // ───── Las plazas donde retrata, en orden, con la casilla donde se planta.
 const RUTA=[['saman',22,21],['coro',20,28],['barquisimeto',28,31],['andes',24,41]]
 const PUEBLOS={saman:'El Samán',coro:'Coro',barquisimeto:'Barquisimeto',andes:'Mérida',maracaibo:'Maracaibo',elorza:'Elorza',porlamar:'Porlamar',bocono:'Boconó',caracas:'Caracas',escuela:'la escuela',costa:'la costa'}
 const POSES=['Muy serios, como pa’ la cédula','Todos montados unos encima de otros','Cada quien mirando pa’ un lado']

 // ───── El álbum. x,y: donde hay que pararse mirando arriba. fue/queda: punto en la foto (288×192).
 // a,b: dónde esperan los dos que se acuerdan. quien[0] es el nombre bueno.
 const FOTOS=[
  {l:'saman',x:23,y:16,a:[18,16],b:[27,16],n:'La del columpio',fue:[60,126,'El columpio ya no cuelga'],queda:[144,70,'El hueco del samán sigue ahí'],
   dorso:'Tres casabes me debe el del cuatro. El chiquito lloraba porque no le tocaba el columpio.',
   quien:['El viejo Arteaga y sus dos nietos','Perucho Arteaga y sus sobrinas','Unos excursionistas de Valencia'],
   v:[['abuela','Señora Ofelia','0:Ese del cuatro es Perucho Arteaga, chica. Vino con las dos sobrinas, se lo juro por mi madre.|3:¿O eran dos varones? Ay, no. El columpio lo guindó él, de eso sí respondo.'],
      ['llanero','Señor Baudilio','1:¡Perucho todavía gateaba, mi doña! Ese es el papá, el viejo Arteaga, con la nieta y el nieto.|0:Pagaba todo en casabe. Cuando lo pagaba.']],
   eco:'Arteaga… Pagaba en casabe. Me quedó debiendo tres tortas y un cuatro afinado.'},
  {l:'coro',x:18,y:26,a:[14,27],b:[23,27],n:'La del burro cargado',fue:[210,128,'La carreta de las tinajas'],queda:[145,66,'La fuente'],
   dorso:'El burro tiene nombre de dulce. Ella, de Rosario. Me regaló un trago antes de cobrar.',
   quien:['Ña Chayo, la aguatera, con su burro Canelo','Petronila, la de los dulces de leche','Don Lucho, el lechero'],
   v:[['cocinera','Señora Petra','0:Esa carreta era de Petronila, la de los dulces. El burro se llamaba Canelo. Seguro.'],
      ['abuelo','Don Higinio','0:Con todo respeto: Petronila no soltaba su dulcera ni para dormir. En esas tinajas iba agua.|0:La aguatera era Chayo. Rosario de pila. El burro, Pelón.']],
   eco:'Chayo. El agua de ella sabía a tinaja nueva. Y el burro… Canelo. Ese burro salía mejor que la gente.'},
  {l:'barquisimeto',x:29,y:26,a:[25,27],b:[33,27],n:'La del andamio',fue:[196,70,'El andamio de palo'],queda:[126,112,'Las gradas del obelisco'],
   dorso:'No quiso salir sin el carrito. El ingeniero no bajó del andamio ni pa’ saludar.',
   quien:['Segundo, el heladero, y sus ahijados','El ingeniero del obelisco','Tito, el que armaba andamios'],
   v:[['tendero','Señor Cheo','1:¡Na’guará! Ese es el ingeniero, el que midió el obelisco con una cabuya. Salía en todo.'],
      ['bodeguera','Señora Nelly','0:Ah mundo, Cheo. El ingeniero vivía trepado. El del carrito es Segundo, el de los helados de guanábana.|1:A los ahijados les fiaba la barquilla sin galleta.']],
   eco:'Segundo… Le dije «quítese del carrito» y me contestó que primero me quitaba yo de Barquisimeto.'},
  {l:'maracaibo',x:65,y:21,a:[62,20],b:[70,21],n:'La de la gaita',fue:[58,152,'El carrito de cepillados'],queda:[65,34,'El reloj de Santa Lucía'],
   dorso:'Tocaron hasta que el hielo se hizo agua. El nombre lo llevaban pintado en el furro.',
   quien:['Los Furros de Santa Lucía','La parranda La Cañonera','Una banda que vino de Cabimas'],
   v:[['gaitero','Señor Eudo','1:¡Qué molleja! Vení, mirá: esa es La Cañonera. Yo cargaba el agua pa’ ellos.'],
      ['tamborera','Señora Ligia','4:¡Vos no cargabais ni la cédula! La Cañonera era de otra cuadra.|0:Ese furro decía «Los Furros de Santa Lucía», en azul. Lo pintó mi tía, y le quedó torcido.']],
   eco:'El furro torcido. Claro. Salió torcido en la foto y me reclamaron a mí.'},
  {l:'andes',x:25,y:36,a:[21,37],b:[29,37],n:'La de la mula',fue:[62,142,'La mula cargada'],queda:[145,70,'El Libertador a caballo'],
   dorso:'Bajó del páramo con papas y queso. La mula, Paloma, posó mejor que él.',
   quien:['Don Crisanto, el arriero, con su gente','Un doctor que vino de Caracas','El primer guía del teleférico'],
   v:[['andino','Don Ramiro','0:Ese, a la orden, era un guía del teleférico. Muy cumplido el hombre, usted viera.'],
      ['andina','Doña Sixta','0:¿Qué teleférico, Ramiro? Todavía no habían tendido ni una cabuya.|0:Ese es don Crisanto, el arriero. Vendía queso de a locha y regañaba a la mula en voz bajita, pa’ que no la oyeran.']],
   eco:'Crisanto. Me pagó el retrato con un queso. El queso duró más que la mula.'},
  {l:'elorza',x:21,y:19,a:[17,19],b:[25,19],n:'La de antes de la tarima',fue:[234,146,'La carreta de bueyes'],queda:[120,22,'El arpa'],
   dorso:'Cantaron en el suelo pelado. La muchacha era hija de la señora. Me pidieron dos copias.',
   quien:['Doña Eloína Carrasquel y su muchacha','La reina de las fiestas de Achaguas','El arpista Ño Bravo'],
   v:[['llanera','Señora Yajaira','1:Camarita, esa es la reina de Achaguas. Mire cómo se para: esa mujer estaba coronada.'],
      ['llanero','Cuñao Nicasio','0:No, cuñao. Se paraba así porque le apretaban las alpargatas.|0:Es Eloína Carrasquel con la hija. Cantaban cuando aquí no había ni un palo pa’ tarima.']],
   eco:'Eloína. Cantaba tan duro que el arpista le pedía permiso. La muchacha, más pasito.'},
  {l:'porlamar',x:43,y:28,a:[39,29],b:[46,32],n:'La del peñero',fue:[74,146,'El peñero varado'],queda:[232,96,'El faro'],
   dorso:'Los tres salieron a pescar esa madrugada. La señora del sombrero era la que mandaba.',
   quien:['Chela Marcano y sus pescadores','Unos temporadistas de Caracas','El farero y su familia'],
   v:[['pescador','Compai Toño','0:Mijo, ese es el farero con la mujer y el muchacho. Vivían arriba, mareaos de tanta escalera.'],
      ['margarita','Comadre Lourdes','1:¡Muchacho! El farero era solterón y le tenía rabia a los niños.|0:Esa es Chela Marcano, la dueña del peñero. Pintó el casco de azul pa’ que la Virgen lo viera de lejos.']],
   eco:'Chela. Me montó en el peñero y me mareé. La foto la hice acostado.'},
  {l:'bocono',x:21,y:15,a:[17,16],b:[25,16],n:'La del bucare',fue:[58,86,'El bucare grande'],queda:[144,30,'La puerta de San Alejo'],
   dorso:'Domingo. La de la tejedora es la cesta de mamá. El de la gorra no se quedaba quieto.',
   quien:['La familia Paredes: la de don Eusebio','La familia del sacristán','Unos tejedores de Tostós'],
   v:[['tejedora','Doña Benilde','0:Eso es gente de Tostós, sí, pues. Los tejedores. Venían los domingos con sus cestas.'],
      ['abuelo','Don Ananías','0:Perdone, Benilde. Mire bien al muchachito de la gorra: esa oreja es la del fotógrafo.|3:Son los Paredes. La familia de Eusebio. La última vez que se sentaron todos debajo del bucare.']],
   eco:'Mamá… La tuve un mes en la mano y la estaba llamando «la señora de la cesta».'},
  {l:'caracas',x:8,y:20,a:[3,21],b:[12,22],n:'La del kiosco',fue:[62,128,'El kiosco de periódicos'],queda:[128,92,'La estatua de la plaza'],
   dorso:'Me fiaba el periódico. Cuando tumbaron el kiosco nadie preguntó pa’ dónde se fue.',
   quien:['Chucho, el del kiosco','El doctor de la esquina','Un ministro comprando el diario'],
   v:[['ejecutiva','Señora Ivonne','0:Chamo, ese era un ministro. Mi abuela decía que un ministro compraba ahí todas las mañanas.'],
      ['beisbolista','El Catire Wilmer','1:El ministro mandaba a comprar, pana. El que no salía de ahí era Chucho.|0:Te cambiaba barajitas repetidas y siempre salía ganando él.']],
   eco:'Chucho. Le debo… ¿cuánto le debo? Póngale que mucho. Póngalo así.'},
  {l:'escuela',x:14,y:15,a:[9,16],b:[21,16],n:'La de la campana',fue:[60,104,'La campana de llamar a clase'],queda:[144,40,'La puerta de la escuela'],
   dorso:'Primer día. Ella no quería salir: decía que la foto era de los niños. Traía una lámpara para cuando se iba la luz.',
   quien:['La maestra Aurora, muy joven','La hija del director','Una muchacha de Mérida que iba de paso'],
   v:[['abuelo','Don Hilario','0:La muchacha de la trenza iba de paso. Se quedó una semanita, si acaso.'],
      ['abuela','Señora Cleotilde','1:La semanita le duró cuarenta años, Hilario. Esa es Aurora, el primer día que abrió la escuela.|0:Tocaba la campana ella misma, porque no había quien.']],
   eco:'Aurora. De ella no se me olvida nada. Mire qué cosa: se me olvida el pan en el horno, y de ella, nada.'},
  {l:'costa',x:20,y:13,a:[16,14],b:[24,14],n:'La que no tiene nada detrás',fue:[64,138,'La red puesta a secar'],queda:[82,36,'El campanario de Santa Clara'],
   dorso:'(Está en blanco.)',quien:null,
   v:[['pescador','Señor Ñeco','3:Esa gente… Le miro la cara a la señora y no me viene nada. Y yo conozco hasta los perros.'],
      ['curiarera','Señora Damelis','0:La red sí: era del muelle viejo. La niña tiene un lazo. De ellos, mi rey, no le puedo inventar.']]},
 ]
 const SIN={inventar:['Ponerle un nombre bonito, inventado','Familia Buenaventura','3:Buenaventura… Suena bien. Demasiado bien. Si alguien la reconoce, lo tacha, ¿oyó? No vaya a ser que la borremos dos veces.'],
  blanco:['Dejarla en blanco y escribir lo que sí se sabe','Muelle viejo de la costa: una señora, una niña con lazo y una red','1:Eso. El muelle, el lazo, la red. No sabemos quiénes, pero sabemos que estuvieron. Eso El Olvido no se lo lleva.'],
  cartel:['Colgarla con un cartel: «¿La conoce?»','¿La conoce? Pregunte en la plaza','1:Póngalo grande. Las fotos sin nombre no se guardan: se enseñan. Alguno que pase va a decir «¡esa es mi abuela!».']}

 const datos=n=>{const d=de();return d.f[n]||(d.f[n]={en:false,fue:false,queda:false,oido:[],listo:false})}
 const hechas=()=>FOTOS.filter((_,n)=>de().f[n]?.listo).length
 const aqui=()=>FOTOS.findIndex(f=>f.l===s.lugar)
 const enAlbum=()=>de().paso===2
 const pendienteAqui=()=>{const n=aqui();return enAlbum()&&n>=0&&!datos(n).listo?n:-1}
 const nombreDe=n=>n===10?SIN[de().sin]?.[1]||'':FOTOS[n].quien[0]
 const mezclados=n=>{const k=FASE8.azar('eus'+n,3);return [0,1,2].map(i=>FOTOS[n].quien[(i+k)%3])}
 const cerrar=()=>{RONDA.salir();save();sync()}
 const habla=(texto,v,luego)=>{say(texto,DON,'Don Eusebio',v);dialogue.luego=luego||null}

 // ───── Retratos por las plazas: cada vez se le escapa un poco más.
 const SALUDOS=[
  '1:¡Buenas, a la orden! Eusebio Paredes, fotógrafo, de Boconó. Retrato bautizos, burros y gente seria.|0:Ustedes no son ninguna de las tres cosas. Igual quedan bonitos.',
  '0:¡Los muchachos de la otra vez! Usted es… {N}. ¿Ve? No se me va una.|3:Aquí en Barquisimeto… no, qué digo. Esto es Coro, con su calor y todo. Fue el sol.',
  '0:A la orden. Venga, Toñito, párese ahí.|3:Toñito es mi hijo. Vive lejos. Disculpe: usted tiene la misma manera de pararse.',
  '0:A la orden, joven. ¿Ya los retraté? Tengo la impresión de que sí, pero la impresión no sale en el papel.']
 // Solo salen los que ya andan con usted: ni quien no se ha unido, ni quien se marchó disgustado.
 const van=()=>s.heroes.map((h,i)=>!i||h.unido&&!FASE8.de('conflictos').fuera?.[heroIds[i]]?heroe(i):null).filter(Boolean)
 const APODO={chelo:'Chelo',maru:'Maru',goyo:'Goyo',rosi:'Rosi',kaiy:'Kaiy'},lista=q=>q.length<2?q.join(''):q.slice(0,-1).join(', ')+(/^[Ii]/.test(q.at(-1))?' e ':' y ')+q.at(-1)
 const adios=k=>{const g=van().slice(1).map(i=>APODO[i]),antes=g.filter(n=>n==='Chelo'||n==='Maru');return ADIOS[k].replace('{G}',lista([nom(),...g])).replace('{D}',g.includes('Goyo')?[nom(),...antes].join(', ')+', el muchacho alto… Goyo, eso':lista([nom(),...g])+', eso').replace('{N}',nom())}
 const ADIOS=[
  '1:Listo. {G}. Queda anotado por detrás, que foto sin nombre es estampita.|0:Mañana me pongo en la plaza de Coro, sí, pues.',
  '0:Listo. Por detrás pongo: {D}.|0:Me voy pa’ Barquisimeto. Lo apunto en la mano, por si acaso.',
  '3:Se me quedó la tapa del… del redondo ese, donde entra la luz. El lente. La tapa del lente.|0:Espérenme tantico, que quiero preguntarles una cosa.']
 function pedirAyuda(v){
  habla('3:Mire, {N}. Se me están yendo los nombres. Primero los de la gente, después los de las calles.|0:Dicen que El Olvido se traga pueblos enteros. A mí me tocó uno chiquito, por dentro.|0:Tengo un álbum sin terminar: once fotos de toda una vida. Atrás casi ninguna dice quién.|3:¿Me ayuda a ponérselos antes de que no quede quien los sepa?'.replace('{N}',nom()),v,()=>MENU.abrir('El álbum de don Eusebio',[
   {n:'Cuente conmigo',f:()=>{const d=de();d.paso=2;d.mano=0;save();poblar();sound('win')
    habla('1:Que Dios se lo pague. Tome el álbum.|0:Cada foto se hizo desde un sitio. Párese ahí mismo, levántela y compare: lo que ya no está y lo que sigue.|0:Después pregunte, que la gente se acuerda. Cada quien a su manera. Yo lo espero en Boconó, en mi banco.',null,()=>album())}},
   {n:'Todavía no',f:()=>habla('0:No se apure. Yo tampoco. Bueno, un poquito sí.',v)}]))
 }
 function posar(v){
  MENU.abrir('¿Cómo se ponen?',POSES.map((p,i)=>({n:p,f:()=>camara(v,i)})))
 }
 function escena(c,r,sepia){
  const im=ART['lugar-'+r.l+'-suelo']||(urge('lugar-'+r.l+'-suelo'),null)
  L.caja(c,0,0,640,416,'#d8c29a')
  if(im)c.drawImage(im,Math.max(0,Math.min(im.width-320,r.x*32-144)),Math.max(0,Math.min(im.height-208,r.y*32-150)),320,208,0,0,640,416)
  const gente=r.gente||van(),n=gente.length
  const sitios=[
   gente.map((_,i)=>[320+(i-(n-1)/2)*68,330,0]),
   n<4?gente.map((_,i)=>[320+(i-(n-1)/2)*80,350,0]):[[240,350,0],[320,350,0],[400,350,0],[280,292,0],[360,292,0],[320,234,0]],
   gente.map((_,i)=>[320+(i-(n-1)/2)*72,300+(i%2)*46,[1,3,2,0,3,1][i]])][r.pose]
  gente.map((id,i)=>[id,...sitios[i]]).sort((a,b)=>a[2]-b[2]).forEach(([id,x,y,dir])=>L.figura(c,id,x,y,dir,false,2))
  if(sepia){
   c.save();c.globalCompositeOperation='color';L.caja(c,0,0,640,416,'#9a6a3c');c.restore()
   L.caja(c,0,0,640,14,'#f0e6cc');L.caja(c,0,402,640,14,'#f0e6cc');L.caja(c,0,0,14,416,'#f0e6cc');L.caja(c,626,0,14,416,'#f0e6cc')
  }
 }
 function camara(v,pose){
  const d=de(),r={l:s.lugar,x:v.x,y:v.y,pose,dia:FASE8.jornada(),gente:van()}
  RONDA.mostrar({titulo:'No se muevan',subtitulo:'Plaza de '+PUEBLOS[r.l],texto:'Don Eusebio mete la cabeza debajo del trapo. «Miren al pajarito… ¿Cómo se llama el pajarito? No importa, mírenlo».',volver:null,
   pintar:c=>escena(c,r,false),
   acciones:[['¡Que dispare!',()=>{
    d.retratos.push(r);d.paso=Math.max(d.paso,1);save();sound('menu')
    const k=Math.min(3,d.retratos.length)
    RONDA.mostrar({titulo:'El retrato',subtitulo:'Guardado en el álbum del grupo',texto:[r.gente.includes('goyo')?'Salieron todos. Goyo, con los ojos cerrados.':'Salió bien. Un poquito serio, como en las fotos de antes.','Salió movida una esquina: don Eusebio se quedó pensando antes de apretar.','La foto tiene un dedo en el borde. Él no lo ve.'][k-1],volver:null,
     pintar:c=>escena(c,r,true),
     acciones:[['Guardarla',()=>{cerrar();poblar()
      habla(adios(k-1),null,k>=3?()=>pedirAyuda(v):null)}]]})
   }]]})
 }
 function retratista(v){
  const d=de(),k=d.retratos.length
  if(k>=3)return pedirAyuda(v)
  habla(SALUDOS[k].replace('{N}',nom()),v,()=>MENU.abrir('Don Eusebio, fotógrafo',[{n:'Que nos retrate',f:()=>posar(v)},{n:'Otro día',f:()=>{}}]))
 }

 // ───── Con el álbum en la mano: cómo está él, según cuánto se ha recuperado.
 function charla(v){
  const h=hechas()
  if(h<3)return habla('0:Cada foto tiene su sitio. Párese donde yo me paré y mire pa’ arriba: lo que se fue y lo que se quedó.|3:Si no sabe dónde es, lea por detrás. Yo escribía de todo menos lo importante.',v)
  if(h<6)return habla(datos(9).listo?'1:La de la campana. Ella me dijo: «Eusebio, retrate a los niños, que yo voy a estar aquí siempre».|0:Y estuvo. Hasta que hubo que ir a buscarla. Ustedes la fueron a buscar, ¿verdad?':'0:Hay una con una campana. No me diga nada. Esa quiero acordarme yo… La muchacha tenía una lámpara.',v)
  if(h<9)return habla('3:Perdone, joven. ¿Usted es del pueblo?|0:{N}. Claro. El de las fotos. Me lo anoté aquí en el ala del sombrero, mire: «{N}, buena gente».'.replaceAll('{N}',nom()),v)
  return habla('0:Qué fotos tan buenas. ¿Las tomó usted?|1:No me conteste. Me está mirando como si la respuesta fuera que no.',v)
 }
 function hablarDon(v){
  const d=de()
  if(d.paso<2)return retratista(v)
  if(d.paso===3)return final_(v)
  if(d.paso===4)return habla(d.donde==='plaza'?'1:Mire cuánta gente. Se paran y dicen nombres. Yo no los oigo todos, pero los oye la plaza.':'1:Los muchachos pasan las hojas con el dedo limpio. Casi limpio.',v,d.retratos.length?()=>MENU.abrir('Don Eusebio',[{n:'Ver nuestros retratos',f:()=>retratos(0)},{n:'Seguir paseando',f:()=>{}}]):null)
  MENU.abrir('Don Eusebio · '+hechas()+' de 11 con nombre',[{n:'Abrir el álbum',f:()=>album()},{n:'¿Cómo está, don Eusebio?',f:()=>charla(v)},{n:'Ya vuelvo',f:()=>{}}])
 }
 function final_(v){
  habla('1:Once. Las once. Yo tenía miedo de que este álbum se cerrara conmigo.|3:Una foto sin quien ponga el nombre es un papel con sombras. Con el nombre es alguien.|0:Contra El Olvido grande hay faroles. Contra el mío, no: esto no me lo van a devolver. Pero lo escrito se queda aunque yo me vaya.|0:¿Dónde las ponemos? Guardadas no: guardado es como se empiezan a perder las cosas.',v,()=>MENU.abrir('¿Dónde va el álbum?',[
   {n:'Exposición en la plaza de El Samán',f:()=>inaugurar('plaza')},{n:'El álbum, en un atril de la escuela',f:()=>inaugurar('escuela')}]))
 }
 function inaugurar(donde){
  const d=de();d.paso=4;d.donde=donde;COMERCIO.ganar(s,50);save();poblar();sound('win')
  avisar(donde==='plaza'?'La exposición queda en la plaza de El Samán · +50 cacaos':'El álbum queda en la escuela · +50 cacaos')
  habla(donde==='plaza'?'1:En la plaza, pues. Que el que pase diga el nombre en voz alta. Vaya y mire cómo quedó.|3:Ah, y una cosa… esa del bucare, ¿quién la tomó?|1:La tomó usted, don Eusebio. ¿Yo? Caramba. Me quedó bien.':'1:En la escuela. Ahí enseñan a leer, y que aprendan a leer caras también.|3:Y dígame: esas fotos, ¿quién las tomó?|1:Usted, don Eusebio. ¿Yo? Caramba. Me quedaron bien.',null)
 }

 // ───── El álbum: cuadrícula, una foto en grande y los retratos del grupo.
 const foto=n=>{const k='f8-eusebio-foto-'+n;urge(k);return ART[k]}
 function album(){
  const d=de(),celda=n=>[18+(n%4)*153,8+(n/4|0)*136]
  RONDA.mostrar({titulo:'El álbum de don Eusebio',subtitulo:hechas()+' de 11 con nombre'+(d.mano>=0?' · En la mano: '+FOTOS[d.mano].n:''),texto:'Toque una foto para verla en grande y llevarla en la mano.',volver:null,
   pintar(c){
    L.caja(c,0,0,640,416,'#3a2630')
    FOTOS.forEach((f,n)=>{const [x,y]=celda(n),im=foto(n);if(d.mano===n)L.caja(c,x-4,y-4,152,108,'#f7be46');if(im)c.drawImage(im,x,y,144,100)
     L.letra(c,datos(n).listo?'✓':String(n+1),x+8,y+118,{tam:15,color:datos(n).listo?'#9be37a':'#fff3d4'});L.letra(c,f.n,x+26,y+118,{tam:11,max:118})})
   },
   tocar(x,y){const n=Math.floor((y-4)/136)*4+Math.floor((x-14)/153);if(x>14&&n>=0&&n<11){sound('menu');grande(n)}},
   tecla(k){if(k==='escape'){cerrar();return true}const i=+k;if(i>=1&&i<=9){grande(i-1);return true}if(k==='0'){grande(9);return true}return false},
   acciones:[...FOTOS.map((f,n)=>[(datos(n).listo?'✓ ':'')+(n+1)+'. '+f.n,()=>grande(n)]),...d.retratos.length?[['Nuestros retratos',()=>retratos(0)]]:[],['Cerrar el álbum',cerrar]]})
 }
 function grande(n){
  const d=de(),f=FOTOS[n],q=datos(n)
  RONDA.mostrar({titulo:f.n,subtitulo:q.listo?nombreDe(n):'Sin nombre todavía',texto:'Por detrás, a lápiz: «'+f.dorso+'»',volver:album,
   pintar(c){L.caja(c,0,0,640,416,'#3a2630');const im=foto(n);if(im)c.drawImage(im,16,0,608,416)},
   tecla(k){if(k==='enter'){d.mano=n;save();cerrar();return true}return false},
   acciones:[['Llevar esta en la mano',()=>{d.mano=n;save();cerrar();avisar('En la mano: '+f.n+(s.lugar===f.l?'':' · Busque dónde se tomó'))}],['Volver al álbum',album]]})
 }
 function retratos(i){
  const d=de(),r=d.retratos[i]
  RONDA.mostrar({titulo:'Nuestro retrato en '+PUEBLOS[r.l],subtitulo:(i+1)+' de '+d.retratos.length,texto:POSES[r.pose]+'.',volver:album,pintar:c=>escena(c,r,true),
   acciones:[...d.retratos.length>1?[['El siguiente',()=>retratos((i+1)%d.retratos.length)]]:[],['Volver al álbum',album]]})
 }

 // ───── El visor: la foto y el hoy, desde donde está parado el jugador.
 let vista='foto',mira=[144,96],aviso=''
 const enSitio=n=>{const f=FOTOS[n];return s.lugar===f.l&&s.x===f.x&&s.y===f.y&&s.dir===3}
 function pista(n){
  const f=FOTOS[n],dx=f.x-s.x,dy=f.y-s.y
  if(!dx&&!dy)return 'Está en el punto. Falta mirar pa’ arriba, como la cámara.'
  if(Math.abs(dx)+Math.abs(dy)>6)return 'Nada coincide todavía. Camine y vuelva a levantarla.'
  const p=[]
  if(dx)p.push('pa’ la '+(dx>0?'derecha':'izquierda'));if(dy)p.push('pa’ '+(dy>0?'abajo':'arriba'))
  return (Math.abs(dx)+Math.abs(dy)<=2?'Casi. Un pasito ':'Se parece. Camine ')+p.join(' y ')+'.'
 }
 function hoy(c){
  const x0=(s.x-4)*32,y0=(s.y-5)*32
  L.caja(c,32,16,576,384,'#1a1424')
  for(const capa of ['suelo','frente']){const k=hojaDe(capa),im=ART[k]||(urge(k),null);if(!im)continue
   const x=Math.max(0,x0),y=Math.max(0,y0),w=Math.min(im.width,x0+288)-x,h=Math.min(im.height,y0+192)-y
   if(w>0&&h>0)c.drawImage(im,x,y,w,h,32+(x-x0)*2,16+(y-y0)*2,w*2,h*2)}
 }
 function toca(n,u,v){
  const f=FOTOS[n],q=datos(n)
  if(!q.en||q.queda)return
  const cual=q.fue?'queda':'fue',otra=q.fue?'fue':'queda',cerca=p=>Math.hypot(p[0]-u,p[1]-v)<30
  if(cerca(f[cual])){q[cual]=true;save();sound('win');aviso=f[cual][2]+'.'}
  else if(!q.fue&&cerca(f[otra]))aviso='Eso todavía está. Toque algo que se haya ido. Compare con «hoy».'
  else aviso='Ahí no. Cambie entre la foto y hoy, y busque la diferencia.'
  visor(n)
 }
 function visor(n){
  const d=de(),f=FOTOS[n],q=datos(n),aca=s.lugar===f.l,apunta=aca&&q.en&&!q.queda
  let texto
  if(q.listo)texto=nombreDe(n)+'. Ya tiene nombre.'
  else if(!aca)texto='Esta no es de aquí: nada se parece. Por detrás dice: «'+f.dorso+'»'
  else if(!q.en){
   if(enSitio(n)){q.en=true;save();poblar();sound('win');texto='¡Encaja! Aquí mismo se paró don Eusebio. Ahora toque en la foto algo que ya NO está.'}
   else texto=pista(n)
  }
  else if(!q.fue)texto='Toque en la foto algo que ya NO está.'
  else if(!q.queda)texto='Ahora toque algo que SIGUE ahí.'
  else if(q.oido.length<2)texto=f.fue[2]+'; '+f.queda[2].toLowerCase()+'. Falta preguntar: aquí hay quien se acuerda ('+f.v.filter((_,i)=>!q.oido.includes(i)).map(x=>x[1]).join(' y ')+').'
  else texto='Ya oyó a los dos. Por detrás: «'+f.dorso+'»'
  if(q.en&&!q.listo)aviso&&(texto=aviso+' '+texto)
  aviso=''
  const cambia=()=>{vista=vista==='foto'?'hoy':vista==='hoy'?'encima':'foto';sound('menu');visor(n)}
  RONDA.mostrar({titulo:f.n,subtitulo:'Viendo: '+{foto:'la foto vieja',hoy:'lo que hay hoy',encima:'las dos encimadas'}[vista]+(apunta?' · Toque, o mueva la mira con las flechas y Enter':''),texto,volver:null,
   pintar(c){
    L.caja(c,0,0,640,416,'#2b1f28')
    const im=foto(n)
    if(vista!=='foto')hoy(c)
    if(im&&vista==='foto')c.drawImage(im,16,0,608,416)
    if(im&&vista==='encima'){c.globalAlpha=.5;c.drawImage(im,16,0,608,416);c.globalAlpha=1}
    for(const k of ['fue','queda'])if(q[k]){const [u,v]=f[k],x=32+u*2,y=16+v*2;L.letra(c,k==='fue'?'✗ se fue':'✓ sigue',x,y,{tam:16,lado:'center',color:k==='fue'?'#ff9a86':'#9be37a'})}
    if(apunta){const x=32+mira[0]*2,y=16+mira[1]*2;for(const [w,color] of [[6,'#21192b'],[2,'#f7be46']]){c.strokeStyle=color;c.lineWidth=w;c.strokeRect(x-22,y-22,44,44)}}
   },
   tocar(x,y){if(!apunta){cambia();return}mira=[Math.round((x-32)/2),Math.round((y-16)/2)];toca(n,...mira)},
   tecla(k){
    if(k==='escape'){cerrar();return true}
    if(k===' '||k==='x'){cambia();return true}
    if(!apunta)return false
    const m={arrowleft:[-16,0],arrowright:[16,0],arrowup:[0,-16],arrowdown:[0,16]}[k]
    if(m){mira=[Math.max(0,Math.min(288,mira[0]+m[0])),Math.max(0,Math.min(192,mira[1]+m[1]))];visor(n);return true}
    if(k==='enter'){toca(n,...mira);return true}
    return false
   },
   acciones:[[vista==='foto'?'Mirar lo de hoy':vista==='hoy'?'Encimarlas':'Ver la foto',cambia],
    ...aca&&q.queda&&!q.listo?[['Ponerle nombre',()=>nombrar(n),q.oido.length<2]]:[],
    ['Cambiar de foto',album],['Guardarla',cerrar]]})
 }
 function nombrar(n,falla=''){
  const f=FOTOS[n],q=datos(n),dicho=f.v.map(x=>'— '+x[1]+': '+x[2].replace(/\d:/g,'').replaceAll('|',' ')).join('\n')
  const listo=(eco)=>{q.listo=true;const d=de()
   const sig=FOTOS.findIndex((_,i)=>!d.f[i]?.listo);d.mano=sig
   const todas=hechas()===11;if(todas)d.paso=3
   COMERCIO.ganar(s,10);save();cerrar();poblar();sound('win')
   say(eco,DON,'Don Eusebio, en su memoria de usted')
   dialogue.luego=()=>avisar(todas?'Las once tienen nombre. Don Eusebio espera en Boconó.':nombreDe(n)+' · '+hechas()+' de 11 · +10 cacaos')
  }
  RONDA.mostrar({titulo:n===10?'La que no tiene nombre':'¿Quiénes son?',subtitulo:'Detrás: «'+f.dorso+'»',texto:(falla?falla+'\n':'')+dicho,volver:()=>visor(n),
   pintar(c){L.caja(c,0,0,640,416,'#3a2630');const im=foto(n);if(im)c.drawImage(im,16,0,608,416)},
   acciones:n===10?Object.entries(SIN).map(([k,[rot,,eco]])=>[rot,()=>{de().sin=k;listo(eco)}])
    :mezclados(n).map(nombre=>[nombre,()=>{if(nombre===f.quien[0])listo('1:'+f.eco);else{sound('menu');nombrar(n,'No cuadra. Lea otra vez lo de atrás: uno de los dos se acuerda de la mitad.')}}])})
 }

 // ───── Lo que hay en el mundo.
 const dondeDon=()=>{const d=de()
  if(d.paso<2)return d.retratos.length?[RUTA[Math.min(3,d.retratos.length)]]:RUTA
  if(d.paso<4)return [['bocono',18,19]]
  return d.donde==='plaza'?[['saman',22,21]]:[['escuela',15,18]]
 }
 function vecinos(l){
  const d=de(),r=[]
  for(const [id,x,y] of dondeDon())if(l.id===id)r.push({x,y,id:DON,nombre:'Don Eusebio',dice:'0:A la orden.',pasea:d.paso<2,lejos:2,f8:'eusebio:don'})
  const n=aqui()
  if(n>=0&&d.paso>=2&&d.paso<4){const f=FOTOS[n],q=datos(n)
   if(q.en&&!q.listo)f.v.forEach(([cara,nombre],i)=>{const [x,y]=i?f.b:f.a;r.push({x,y,id:cara,nombre,dice:'0:…',pasea:false,lejos:2,f8:'eusebio:'+n+':'+i})})}
  return r
 }
 function hablar(v){
  const k=v.g.f8
  if(!k?.startsWith('eusebio:'))return false
  if(k==='eusebio:don'){hablarDon(v);return true}
  const [,n,i]=k.split(':').map(Number),f=FOTOS[n],q=datos(n)
  if(!q.oido.includes(i)){q.oido.push(i);save()}
  say(f.v[i][2],v.g.id,v.g.nombre,v)
  return true
 }
 function llama(v){
  const k=v.g.f8;if(!k?.startsWith('eusebio:'))return null
  if(k==='eusebio:don')return de().paso<4?NUEVO:null
  const [,n,i]=k.split(':').map(Number);return datos(n).oido.includes(i)?null:NUEVO
 }
 // La exposición: caballetes en la plaza o el atril de la escuela. Estorban y se miran.
 const CABALLETES=[[15,22],[17,22],[23,22],[25,22],[27,22]],ATRIL=[12,18]
 const mirarExpuesta=n=>{
  const nombres=nombreDe(n),f=FOTOS[n]
  RONDA.mostrar({titulo:f.n,subtitulo:nombres,texto:n===10?({inventar:'El letrero dice «Familia Buenaventura», y debajo, en letra chiquita: «nombre puesto por cariño; corríjalo quien sepa».',blanco:'Debajo solo dice lo que se sabe. Alguien agregó con otra tinta: «la red era de mi abuelo».',cartel:'El cartel pregunta «¿La conoce?». Ya hay tres papelitos clavados, con tres nombres distintos.'}[de().sin]||''):'«'+f.dorso+'»',volver:null,
   pintar(c){L.caja(c,0,0,640,416,'#3a2630');const im=foto(n);if(im)c.drawImage(im,16,0,608,416)},
   acciones:[['La siguiente',()=>mirarExpuesta((n+1)%11)],['Seguir paseando',cerrar]]})
 }
 function expuestas(l){
  const d=de();if(d.paso!==4)return []
  if(d.donde==='plaza')return l.id==='saman'?CABALLETES.map(([x,y],i)=>({x,y,n:[9,7,0,3,10][i]})):[]
  return l.id==='escuela'?[{x:ATRIL[0],y:ATRIL[1],n:9,atril:true}]:[]
 }
 const cosas=l=>expuestas(l).map(e=>({tipo:'sitio',x:e.x,y:e.y,n:e.atril?'Hojear el álbum':'Mirar la foto',lejos:1,o:{usar:()=>mirarExpuesta(e.n)}}))
 function figuras(l){
  return expuestas(l).map(e=>{
   const x=e.x*32+16,y=e.y*32+28
   const figura=()=>{
    const im=ART['f8-eusebio-mini']||(pide('f8-eusebio-mini'),null)
    if(e.atril){box(x-3,y-22,6,22,'#4d2d38');box(x-12,y-2,24,4,'#4d2d38');box(x-22,y-42,44,24,'#21192b');box(x-20,y-40,19,20,'#f0e6cc');box(x+1,y-40,19,20,'#f0e6cc')
     if(im){ctx.drawImage(im,e.n*38,0,38,26,x-19,y-36,17,12);ctx.drawImage(im,7*38,0,38,26,x+2,y-36,17,12)}}
    else{for(const a of [-14,11])box(x+a,y-20,3,20,'#4d2d38');box(x-2,y-14,3,14,'#714534');box(x-21,y-46,42,30,'#4d2d38')
     if(im)ctx.drawImage(im,e.n*38,0,38,26,x-19,y-44,38,26)}
   }
   return {x,y,figura,dibuja(){oval(ctx,x,y+1,18,4,'#1a113050');figura()}}
  })
 }
 function aMano(){
  const n=aqui()
  if(!enAlbum()||n<0||datos(n).listo)return null
  const [a,b]=frente()
  return {tipo:'sitio',x:s.x+a,y:s.y+b,n:'Levantar la foto',lejos:1,o:{usar:()=>abrirVisor()}}
 }
 function abrirVisor(){const d=de();vista='foto';mira=[144,96];aviso='';d.mano>=0&&d.mano<11?visor(d.mano):album()}
 function tecla(k){if(k!=='x'||!enAlbum())return false;abrirVisor();return true}
 // Ficha en la esquina: la foto que se lleva y cuánto se parece lo que se tiene delante.
 function encima(){
  const d=de(),n=d.mano
  if(!enAlbum()||n<0||mode!=='world'||dialogue||aqui()<0||datos(n).listo)return
  const im=foto(n),f=FOTOS[n],x=8,y=narrow()?122:114
  const lejos=Math.abs(f.x-s.x)+Math.abs(f.y-s.y),frio=s.lugar!==f.l?'NO ES AQUÍ':datos(n).en?'ENCAJÓ':!lejos?(s.dir===3?'¡AQUÍ!':'MIRE ARRIBA'):lejos<=2?'CALIENTE':lejos<=6?'TIBIO':'FRÍO'
  box(x,y,116,104,'#120b1fe0')
  if(im)ctx.drawImage(im,x+4,y+4,108,74)
  FASE8.lapiz.letra(ctx,frio,x+58,y+97,{tam:16,max:108,lado:'center',color:frio==='¡AQUÍ!'||frio==='ENCAJÓ'?'#9be37a':frio==='CALIENTE'?'#ffb070':'#fff3d4'})
 }
 const secretos=l=>{const d=de(),f=FOTOS[d.mano];return d.paso===2&&f&&l.id===f.l&&!datos(d.mano).en?[{x:f.x,y:f.y,luz:'azul'}]:[]}
 const noticias=()=>{const d=de()
  if(d.paso===4)return [d.donde==='plaza'?'En El Samán hay once fotos en caballetes y cola para decir nombres.':'En la escuela pasan lista también a las fotos de don Eusebio.']
  if(d.paso===1)return ['Don Eusebio, el fotógrafo, anda retratando en la plaza de '+PUEBLOS[RUTA[Math.min(3,d.retratos.length)][0]]+'.']
  return []}
 const diario=()=>[{n:'El álbum de don Eusebio',cara:()=>DON,si:()=>de().paso>0,dice:()=>{const d=de()
  if(d.paso===1)return ['Don Eusebio retrata al grupo por las plazas. Llevamos '+d.retratos.length+'.','Ahora está en la plaza de '+PUEBLOS[RUTA[Math.min(3,d.retratos.length)][0]]+'.']
  if(d.paso===4)return ['Las once fotos tienen nombre, o lo más parecido que se pudo.',d.donde==='plaza'?'Están expuestas en la plaza de El Samán.':'El álbum está en un atril de la escuela.','Preguntó quién las tomó. Se lo dijimos.']
  if(d.paso===3)return ['Las once tienen nombre. Don Eusebio espera en Boconó para decidir dónde van.']
  const n=d.mano>=0&&!datos(d.mano).listo?d.mano:FOTOS.findIndex((_,n)=>!datos(n).listo),f=FOTOS[n]
  return [hechas()+' de 11 fotos con nombre. Se levantan donde se tomaron.',...f?[(n+1)+'. '+f.n+': «'+f.dorso+'»']:[]]
 }}]
 const final=()=>{const d=de();if(d.paso!==4)return []
  const plaza=d.donde==='plaza',l=plaza?'saman':'escuela'
  return [{orden:44,quien:'Don Eusebio',texto:plaza?'Las fotos de don Eusebio siguen en la plaza. La gente se para, mira y dice un nombre en voz alta, por si acaso.':'El álbum de don Eusebio vive en la escuela. Cada lunes un niño dice los nombres de una página.',lugar:l,x:plaza?22:14,y:plaza?22:17,pueblo:l},
   {orden:45,quien:'Don Eusebio',texto:{inventar:'La foto sin nombre tiene uno prestado, con lápiz, para que lo borre quien sepa el de verdad.',blanco:'La foto sin nombre dice lo que se sabe: un muelle, un lazo, una red. Estuvieron.',cartel:'Bajo la foto sin nombre sigue el cartel: «¿La conoce?». Todavía llegan papelitos.'}[d.sin]||'Hay fotos que se salvan con un nombre, y otras con que alguien las siga mirando.',lugar:'costa',x:20,y:14,pueblo:'costa'}]}
 return {id:ID,nuevo:()=>({paso:0,retratos:[],mano:-1,f:{},sin:'',donde:''}),vecinos,hablar,llama,cosas,figuras,aMano,tecla,encima,secretos,noticias,diario,final,van,adios,camara,FOTOS,RUTA,album,visor,
  // Para las pruebas y el diario: el estado de una foto.
  foto:datos,hechas}
})())
const EUSEBIO=FASE8.mods.find(m=>m.id==='eusebio')
