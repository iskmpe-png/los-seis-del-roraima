'use strict'
// Fase 08 · Propuesta 08: Residencias La Guacamaya, ocho pisos en Caracas con vecinos que tienen horario, quejas y memoria,
// cinco encargos del conserje y la puerta 7B, cerrada hace nueve años.
const EDIFICIO=(()=>{
 const mio=()=>FASE8.de('edificio')
 const PB='f8-edificio-pb',AZOTEA='f8-edificio-azotea'
 const piso=n=>'f8-edificio-'+'piso-p'+n
 const APTO={jubilados:['f8-edificio-jubilados',6,4,'6A'],familia:['f8-edificio-familia',3,4,'3A'],estudiante:['f8-edificio-estudiante',2,8,'2B'],musico:['f8-edificio-musico',5,11,'5C'],senora:['f8-edificio-senora',8,4,'8A'],cerrado:['f8-edificio-cerrado',7,8,'7B']}
 const pisoDe=l=>{const m=/^f8-edificio-piso-p([1-8])$/.exec(l?.id||'');return m?+m[1]:0}
 const dentro=id=>typeof id==='string'&&id.startsWith('f8-edificio-')
 const hora=()=>s.clock%18
 // mañana · mediodía · tarde · noche
 const franja=()=>hora()<4?0:hora()<8?1:hora()<12?2:3
 const FRANJA=['mañana','mediodía','tarde','noche']
 const hoy=()=>FASE8.jornada()
 const hecho=k=>mio().hecho[k]
 const resueltos=()=>Object.keys(mio().hecho).length
 const charla=(cara,nombre,texto,luego)=>{say(texto,cara,nombre);if(luego)dialogue.luego=luego}
 const paga=n=>{s.cacao=(s.cacao||0)+n;avisar('+'+n+' cacaos');sound('win')}
 const recuerda=t=>{const q=mio();if(!q.recuerdos.includes(t))q.recuerdos.push(t)}

 // ───── Los vecinos: quiénes son y dónde están en cada franja. [lugar, x, y] o null si salió.
 const casa=(k,x,y)=>[APTO[k][0],x,y]
 const reunion=()=>franja()===3&&(mio().reunion===hoy()||hoy()%3===0)
 const V={
  cornelio:{id:'abuelo',n:'Don Cornelio',de:'6A',adulto:true,en:f=>[[PB,5,8],casa('jubilados',7,6),[AZOTEA,11,7],casa('jubilados',7,6)][f]},
  amparo:{id:'abuela',n:'Doña Amparo',de:'6A',adulto:true,en:f=>[casa('jubilados',4,5),casa('jubilados',4,5),[PB,5,6],casa('jubilados',4,5)][f]},
  yelitza:{id:'ejecutiva',n:'Yelitza',de:'3A',adulto:true,en:f=>f<2?null:casa('familia',5,4)},
  wilmer:{id:'petrolero',n:'Wilmer',de:'3A',adulto:true,en:f=>f<3?null:casa('familia',8,5)},
  dani:{id:'nino',n:'Dani',de:'3A',en:f=>f<2?null:casa('familia',6,8)},
  ori:{id:'nina',n:'Ori',de:'3A',en:f=>f<2?null:f===2?[AZOTEA,8,6]:casa('familia',7,7)},
  santi:{id:'nino',n:'Santi',de:'3A',en:f=>mio().enc.nino?.paso===1?null:f<2?null:casa('familia',4,7)},
  gabriela:{id:'estudiante',n:'Gabriela',de:'2B',adulto:true,en:f=>f===2&&hoy()%2?[AZOTEA,4,8]:casa('estudiante',9,5)},
  jhonatan:{id:'musico',n:'Jhonatan',de:'5C',adulto:true,en:f=>f===2&&hecho('musico')!=='bolero'?[PB,9,5]:f===3&&hecho('musico')==='azotea'?[AZOTEA,8,4]:casa('musico',5,4)},
  eufemia:{id:'tejedora',n:'Señora Eufemia',de:'8A',adulto:true,en:f=>[[piso(1),5,4],casa('senora',6,4),[AZOTEA,13,8],casa('senora',6,4)][f]}
 }
 const SITIO_REUNION={cornelio:[5,6],amparo:[5,7],yelitza:[6,6],wilmer:[6,8],gabriela:[1,6],jhonatan:[1,7],eufemia:[5,8]}
 function donde(k){
  if(reunion()&&SITIO_REUNION[k])return [PB,...SITIO_REUNION[k]]
  return V[k].en(franja())
 }

 // ───── Lo que dice cada quien: primero lo que recuerda de usted, después su queja de la hora.
 const DICE={
  cornelio:()=>hecho('musico')==='bolero'?'1:Desde lo del bolero duermo como un bendito. Y Amparo canta. Canta mal.'
   :hecho('musico')==='azotea'?'0:Ese muchacho ahora ensaya allá arriba. Se oye igual, pero ya no es mi pared.'
   :hecho('musico')==='nueve'?'0:A las nueve se calla. A las nueve y dos sigo oyendo el eco, chamo.'
   :franja()===0?'0:El periódico de ayer. El de hoy lo tiene la del 3A, y no lo devuelve.'
   :franja()===3?'4:¡Ese violín de la madrugada! Yo me tomo la pastilla a las ocho, ¿y para qué?'
   :'0:Doble seis no se guarda, mijo. Se suelta. Sesenta años diciéndoselo a Amparo.',
  amparo:()=>hecho('musico')==='bolero'?'1:A las siete me siento con mi cafecito y él toca «mi» bolero. Mío.'
   :franja()===2?'0:En la planta baja se entera uno de todo. Yo no pregunto: me siento y ya.'
   :franja()===3?'3:Cornelio dice que no puede dormir. Yo digo que no quiere. Son cosas distintas.'
   :'0:Pasa, pasa. Esas tres fotos son los nietos. El de la derecha no saluda.',
  yelitza:()=>hecho('nino')==='juntos'?'1:Santi ya no se esconde. Ahora nos grita las cosas. ¡Progreso!'
   :hecho('nino')==='secreto'?'1:No sé qué le dijo usted, pero bajó solito y pidió perdón. Gracias.'
   :franja()===3?'4:¿Sabe lo que es tres chamos y un baño? Es un sistema de gobierno.'
   :'0:La señora de arriba riega las matas y me moja la ropa del balcón. Cada vez.',
  wilmer:()=>resueltos()>=3?'1:Usted ha hecho por este edificio más que la junta en diez años. Sin ofender.'
   :hecho('ascensor')?'1:¡El ascensor sube! Con las bolsas del mercado eso es una bendición.'
   :'4:Ocho pisos con bolsas y el ascensor parado. Y la cuota del condominio, puntualita.',
  dani:()=>hecho('nino')?'1:Santi me prestó la patineta. Algo raro le pasó.':'0:Ori dice que la puerta del 7B respira. Mentira. Yo puse la oreja y ronronea.',
  ori:()=>hecho('nino')?'1:Ahora somos tres en la azotea. La ropa tendida ya no sirve de escondite.':'0:Desde aquí se ve todo el Ávila. Y al señor del 6A haciendo trampa en el dominó.',
  santi:()=>hecho('nino')==='secreto'?'1:No le dije a nadie que usted sabía. Ni a mi mamá. Ni a Ori.':hecho('nino')?'0:Ahora me preguntan qué pienso. Cansa un poco.':'0:Yo no estoy. Estoy, pero no estoy.',
  gabriela:()=>hecho('tesis')==='bien'?'1:¡Aprobé! Mención publicación. El jurado preguntó por don Cornelio.'
   :hecho('tesis')?'0:Pasé raspando. Pero pasé. Con esa nota igual se gradúa una.'
   :franja()===3?'3:El viernes defiendo y Jhonatan está afinando desde las ocho. Afinando.'
   :'0:Mi tesis es sobre el agua de este edificio. Spoiler: se va por donde nadie mira.',
  jhonatan:()=>hecho('musico')==='bolero'?'1:Doña Amparo me corrige la letra. Tiene razón siempre, qué rabia.'
   :hecho('musico')==='azotea'?'1:Arriba la acústica es el cerro entero. Se me quitó la pena de tocar.'
   :franja()===0?'3:Shhh... son las ocho de la mañana. Para mí son las tres de la madrugada.'
   :franja()===3?'1:Tengo concurso de boleros. Si no ensayo de noche, ¿cuándo? ¿Cuándo?'
   :'0:Don Cornelio me pega con la escoba en la pared. Lleva buen compás, la verdad.',
  eufemia:()=>hecho('matas')==='bien'?'1:Mis matas amanecieron contentas. Usted les habló, ¿verdad? Se les nota.'
   :franja()===0?'0:Riego el piso uno primero, que es el que más sol aguanta y menos gracias da.'
   :franja()===2?'0:Desde aquí arriba las veo a todas. Y a los chamos que me pisan la sábila.'
   :'0:Las matas no se riegan todas igual. La gente tampoco se trata toda igual.'
 }

 // ───── Encargos. paso: 1 andando. q.hecho.K guarda cómo quedó.
 const enc=k=>mio().enc[k]||(mio().enc[k]={paso:0})
 const ENCARGOS=[
  {k:'musico',n:'El músico y los jubilados',pide:'4:El 6A y el 5C se van a matar. Bueno, a gritar. Hable con los dos y busque arreglo.'},
  {k:'matas',n:'Regar por la señora Eufemia',pide:'3:Eufemia se torció la muñeca. Súbale al 8A, que ella le dice cómo es cada mata.'},
  {k:'tesis',n:'La defensa de Gabriela',pide:'0:La muchacha del 2B defiende la tesis y está que llora. Déle una mano, anda.'},
  {k:'nino',n:'El tercer hijo',pide:'3:¡Los del 3A no encuentran a Santi! Del edificio no salió: yo estoy en la puerta.'},
  {k:'ascensor',n:'El ascensor',pide:'4:El ascensor. Otra vez. El cuarto de máquinas está en la azotea. ¿Se atreve?'}
 ]
 const activos=()=>ENCARGOS.filter(e=>mio().enc[e.k]?.paso===1&&!hecho(e.k))
 function cumplir(k,como,cacaos){mio().hecho[k]=como;enc(k).paso=2;paga(cacaos);recuerda(k+':'+como);save()}

 function conserje(){
  const q=mio()
  const opciones=[]
  const nuevo=ENCARGOS.find(e=>!q.enc[e.k]?.paso)
  if(nuevo)opciones.push({n:'¿Hay algo que hacer?',f:()=>charla('tendero','Don Ubaldo',nuevo.pide,()=>{enc(nuevo.k).paso=1;if(nuevo.k==='nino')q.escondite=FASE8.azar('santi'+hoy(),3);avisar('◆ Encargo: '+nuevo.n);save();poblar()})})
  if(activos().length)opciones.push({n:'¿Qué tenía pendiente?',f:()=>charla('tendero','Don Ubaldo','0:Pendiente tiene: '+activos().map(e=>e.n.toLowerCase()).join(', ')+'.')})
  opciones.push({n:'¿Cómo van las peleas?',f:()=>charla('tendero','Don Ubaldo',disputas())})
  opciones.push({n:'¿Y el apartamento 7B?',f:siete})
  if(pistas()>=4&&!q.abierto)opciones.push({n:'Contarle lo que sé del 7B',f:reconstruir})
  if(q.abierto&&!q.destino)opciones.push({n:'Convocar reunión por el 7B',f:asamblea})
  opciones.push({n:'Hasta luego'})
  MENU.abrir('Don Ubaldo, conserje',opciones)
 }
 function disputas(){
  const l=[]
  if(!hecho('musico'))l.push('4:El 6A contra el 5C, por la bulla de la noche.')
  l.push(hecho('nino')?'0:Los del 3A, tranquilos por ahora. Récord.':'0:Los del 3A contra Eufemia, porque el riego les moja la ropa.')
  if(!hecho('ascensor'))l.push('4:Todos contra el ascensor. Y el ascensor contra todos.')
  l.push('0:Y la junta contra mí, pero eso ya es tradición.')
  return l.join('|')
 }
 // ───── El 7B: pistas en varios pisos.
 const PISTAS={
  sobres:['Los sobres del 7B','Nueve años de sobres sin remite en el buzón. Dentro, la cuota del condominio.'],
  foto:['La foto del vestido','Rosaura prendiendo alfileres en el vestido de novia de Yelitza.'],
  boton:['El botón de nácar','En la azotea, donde ella tendía las telas. Es de un vestido sin terminar.'],
  cancion:['La canción de Tomás','«Me voy, mamá, pero el cuatro se queda». Firmada: T. Méndez, abril.'],
  acta:['El acta del condominio','9 de abril: «La sra. Méndez pide que no se toque su puerta. Volverá».'],
  llave:['La llave en la maceta','Eufemia riega una mata del 7B por la ventana. La llave está en la tierra.']
 }
 const pistas=()=>Object.keys(mio().pistas).filter(k=>PISTAS[k]).length
 function pista(k){
  const q=mio();if(q.pistas[k])return
  q.pistas[k]=true;avisar('◆ 7B: '+PISTAS[k][0]+' ('+pistas()+'/6)');sound('win');save()
 }
 function siete(){
  const q=mio()
  if(q.destino)return charla('tendero','Don Ubaldo','1:El 7B ya tiene su gente. Nueve años mirando esa puerta y mírela ahora.')
  if(q.abierto)return charla('tendero','Don Ubaldo','0:Ya se abrió. Ahora falta que el edificio decida qué se hace con eso.')
  q.preguntado=true
  charla('tendero','Don Ubaldo',pistas()?'0:Lleva '+pistas()+' cosas juntas. Con cuatro ya me cuenta usted la historia.'
   :'3:Esa puerta no se toca. Cada mes llega un sobre sin remite a su buzón.|0:Mírelo ahí. Y pregunte arriba: cada piso se acuerda de un pedazo.')
 }
 const PREGUNTAS=[
  {t:'¿Quién vivía en el 7B?',o:['Una costurera y su hijo','Un señor solo, muy raro','Nadie: nunca se vendió'],ok:0,no:'La foto y el botón dicen otra cosa: ahí se cosía y había un muchacho.'},
  {t:'¿Por qué se cerró aquel 9 de abril?',o:['La echaron por deudas','El hijo se fue y ella fue tras él','Murió adentro y nadie supo'],ok:1,no:'Alguien que paga la cuota cada mes ni debe ni está muerta.'},
  {t:'¿Qué quería ella que pasara?',o:['Que botaran todo','Que no la buscaran nunca','Que no tocaran nada: pensaba volver'],ok:2,no:'Lea otra vez el acta. Y piense por qué alguien sigue regando esa mata.'}
 ]
 let tabla=null
 function reconstruir(){
  tabla={i:0,fallo:''};pintarTabla()
 }
 function pintarTabla(){
  const p=PREGUNTAS[tabla.i]
  RONDA.mostrar({titulo:'La mesa del conserje',subtitulo:'Pregunta '+(tabla.i+1)+' de 3',texto:tabla.fallo||p.t,
   acciones:p.o.map((o,j)=>[o,()=>responder(j)]),volver:()=>{tabla=null;RONDA.salir()},
   pintar(c){
    const L=FASE8.lapiz;L.caja(c,0,0,640,416,'#4a2e28');L.caja(c,16,16,608,384,'#8a5a3a');L.caja(c,28,28,584,360,'#3a6a5a')
    L.letra(c,p.t,320,70,{tam:20,lado:'center',max:560})
    Object.keys(PISTAS).filter(k=>mio().pistas[k]).forEach((k,i)=>{const x=46+(i%3)*190,y=100+Math.floor(i/3)*140;L.caja(c,x,y,172,120,'#f4ecd8');L.caja(c,x,y,172,6,'#c8443c');L.letra(c,PISTAS[k][0],x+86,y+30,{tam:13,lado:'center',max:164,color:'#3a2838',borde:null});renglones(c,PISTAS[k][1],x+10,y+52,152)})
   }})
 }
 function renglones(c,t,x,y,ancho){
  c.font='12px "Lucida Console",monospace';c.fillStyle='#4a3a48';c.textAlign='left';let l=''
  for(const p of t.split(' ')){if((l+' '+p).length*7.2>ancho&&l){c.fillText(l,x,y,ancho);y+=15;l=p}else l=l?l+' '+p:p}
  c.fillText(l,x,y,ancho)
 }
 function responder(j){
  const p=PREGUNTAS[tabla.i]
  if(j!==p.ok){tabla.fallo=p.no;tone(150,90,.22,'square',.05);return pintarTabla()}
  tabla.fallo='';sound('menu')
  if(++tabla.i<3)return pintarTabla()
  tabla=null;RONDA.salir();mio().sabido=true;save()
  charla('tendero','Don Ubaldo','1:Eso es. Rosaura se fue detrás de su Tomás y prometió volver.|0:'+(mio().pistas.llave?'Y usted tiene la llave. Suba. Pero entre con respeto.':'La llave la cuida Eufemia. Vaya y pídasela bonito.'))
 }
 function puerta7(){
  const q=mio()
  if(q.destino||q.abierto)return entrar(APTO.cerrado[0])
  if(q.sabido&&q.pistas.llave)return charla(null,'Puerta 7B','0:La llave gira dura, pero gira. Huele a alcanfor y a tela guardada.',()=>{q.abierto=true;save();entrar(APTO.cerrado[0])})
  charla(null,'Puerta 7B',q.pistas.llave?'0:Tiene la llave, pero abrir sin saber por qué se cerró sería meterse.':'0:Cerrada. Hay una palma bendita seca y, debajo de la puerta, ni una carta.|3:Adentro algo suena, como una máquina de coser. O un gato.')
 }
 // Lo que hay dentro del 7B la primera vez.
 function cartaRosaura(){
  const q=mio()
  if(q.carta)return charla(null,'La carta','0:«Si alguien abre, que no sea para botar. Úsenlo para lo que haga falta».')
  charla(null,'Carta sobre la máquina','0:«Vecinos: me voy a cuidar a Tomás. No sé cuánto. Pago mi cuota».|3:«El vestido de la niña del 3A quedó sin botones. Perdonen».|0:«Si alguien abre, que no sea para botar. Úsenlo para lo que haga falta».',()=>{q.carta=true;save();charla('tejedora','Señora Eufemia','1:Ella me llama en Navidad. Está en Porlamar, viejita, con el hijo sano.|0:Me hizo jurar que no dijera nada mientras nadie preguntara con cariño.',()=>{avisar('◆ Ahora decide el edificio: convoque reunión con el conserje.');save()})})
 }
 // ───── La asamblea: el grupo propone y el edificio vota.
 const DESTINOS={taller:'Taller de costura de las vecinas',estudio:'Sala para estudiar y ensayar',espera:'Tenerlo limpio hasta que Rosaura vuelva'}
 const CASAS=[
  {k:'6A',quien:'cornelio',n:'Los Camacaro',gusta:'espera',enc:['musico'],ya:'musico'},
  {k:'3A',quien:'yelitza',n:'Los Ramírez',gusta:'taller',enc:['nino','ascensor']},
  {k:'2B',quien:'gabriela',n:'Gabriela',gusta:'estudio',enc:['tesis']},
  {k:'5C',quien:'jhonatan',n:'Jhonatan',gusta:'estudio',enc:['musico']},
  {k:'8A',quien:'eufemia',n:'Eufemia',gusta:'espera',enc:['matas']}
 ]
 // Quien le debe un favor y habló con usted vota lo que usted propone.
 const voto=(c,prop)=>mio().apoyo[c.k]===prop?prop:c.gusta
 const puedePedir=c=>c.enc.some(hecho)
 function asamblea(){
  MENU.abrir('¿Qué propone para el 7B?',[...Object.entries(DESTINOS).map(([k,n])=>({n,f:()=>votar(k)})),{n:'Todavía no'}])
 }
 function votar(prop){
  const q=mio(),votos=CASAS.map(c=>[c,voto(c,prop)]),si=votos.filter(([,v])=>v===prop).length
  q.reunion=hoy()
  const relacion=votos.map(([c,v])=>(v===prop?'1:':'3:')+c.n+': '+(v===prop?'a favor.':'prefiere '+DESTINOS[v].toLowerCase()+'.')).join('|')
  charla('tendero','Don Ubaldo','0:Reunión de condominio. Punto único: el 7B.|'+relacion,()=>{
   if(si<3){save();return charla('tendero','Don Ubaldo','3:'+si+' de cinco. No pasa. Hable con los vecinos que le deban un favor y vuelva.')}
   q.destino=prop;save();sound('win')
   charla('tendero','Don Ubaldo','1:¡'+si+' de cinco! Queda aprobado: '+DESTINOS[prop].toLowerCase()+'.|'+({taller:'1:Yelitza ya subió la máquina de coser. Va a terminar aquel vestido.',estudio:'1:Gabriela puso una mesa y Jhonatan colgó cartones. Santi pinta en el piso.',espera:'1:Eufemia abrió las ventanas y avisó por teléfono. Rosaura viene en diciembre.'})[prop],()=>paga(60))
  })
 }
 function pedirApoyo(c){
  const q=mio()
  MENU.abrir('Pedirle el voto a '+V[c.quien].n,[...Object.entries(DESTINOS).map(([k,n])=>({n,f:()=>{q.apoyo[c.k]=k;save();charla(V[c.quien].id,V[c.quien].n,k===c.gusta?'1:Con eso ya iba, pero cuente conmigo.':'0:No era lo mío... pero por usted, va. Levanto la mano.')}})),{n:'Ahora no'}])
 }

 // ───── Hablar con un vecino.
 function hablarCon(k){
  const v=V[k],q=mio()
  const normal=()=>charla(v.id,v.n,DICE[k]())
  const casaVoto=q.abierto&&!q.destino&&CASAS.find(c=>c.quien===k)
  if(casaVoto&&puedePedir(casaVoto))return MENU.abrir(v.n,[{n:'Conversar',f:normal},{n:'Pedirle el voto para el 7B',f:()=>pedirApoyo(casaVoto)}])
  if(casaVoto)return charla(v.id,v.n,'0:¿Del 7B? Yo pienso: '+DESTINOS[casaVoto.gusta].toLowerCase()+'.|3:Y no me pida favores, que usted todavía no me ha hecho ninguno.')
  // Los encargos que pasan por hablar.
  if((k==='cornelio'||k==='amparo'||k==='jhonatan')&&mio().enc.musico?.paso===1&&!hecho('musico'))return mediar(k)
  if(k==='eufemia'){
   if(q.preguntado&&!q.pistas.llave&&pistas()>=3)return charla(v.id,v.n,'0:Anda juntando cosas de Rosaura... Mire en la maceta de mi ventana.|3:La riego por ella. Si va a abrir, abra con cariño.',()=>pista('llave'))
   if(mio().enc.matas?.paso===1&&!hecho('matas'))return charla(v.id,v.n,q.regadera?'0:Ya tiene la regadera. Mire cada mata antes de echarle nada.':'3:La muñeca, mijo. Tome la regadera. Regla: se mira y después se riega.|0:Hoja arrugada no es sed. Tierra mojada no quiere más. La orquídea, rocío.',()=>{q.regadera=true;save()})
   if(q.preguntado&&!q.pistas.llave)return hecho('matas')?charla(v.id,v.n,'0:Usted me cuidó las matas. Hay una más, la de Rosaura: en mi maceta.|3:Ahí está su llave. Si va a abrir, abra con cariño.',()=>pista('llave')):charla(v.id,v.n,'3:¿El 7B? Yo no sé nada de esa puerta.|0:Vuelva cuando sepa quién era ella y no solo que está cerrada.')
  }
  if(k==='gabriela'&&mio().enc.tesis?.paso===1&&!hecho('tesis'))return tesis()
  if(k==='gabriela'&&q.preguntado&&!q.pistas.acta)return charla(v.id,v.n,'0:Revisando actas viejas para la tesis encontré una del 9 de abril.|3:«La sra. Méndez pide que no se toque su puerta. Volverá».',()=>pista('acta'))
  if(k==='amparo'&&q.preguntado&&!q.pistas.foto)return charla(v.id,v.n,'1:¡Rosaura! Mire esta foto: cosiéndole el vestido de novia a Yelitza.|3:Cosía hasta las dos. El muchacho la acompañaba tocando cuatro.',()=>pista('foto'))
  if(k==='jhonatan'&&q.preguntado&&!q.pistas.cancion)return charla(v.id,v.n,'0:Detrás de mi rodapié había un papel: una canción de un tal T. Méndez.|1:«Me voy, mamá, pero el cuatro se queda». La ensayo. Es buenísima.',()=>pista('cancion'))
  if(k==='cornelio'&&q.preguntado&&!q.cornelio7)return q.cornelio7=true,charla(v.id,v.n,'0:El muchacho del 7B se fue con un morral. La mamá lloró un mes.|3:Después se fue ella. Sin escándalo. Dejó la cuota pagada, fíjese.')
  if(k==='dani'&&mio().enc.nino?.paso===1)return charla(v.id,v.n,['0:Santi dijo que quería estar donde huele a jabón.','0:Santi se fue hacia donde suena el motor, allá arriba.','0:Santi andaba contando escalones. De para abajo.'][q.escondite||0])
  if(k==='ori'&&mio().enc.nino?.paso===1)return charla(v.id,v.n,['0:La sábana mojada tenía dos zapatos debajo. O eran medias.','0:Yo oí un estornudo en la casita del ascensor.','0:Debajo de la escalera falta mi linterna. Ahí lo dejo.'][q.escondite||0])
  if((k==='yelitza'||k==='wilmer')&&mio().enc.nino?.paso===1)return charla(v.id,v.n,'3:¡Santiago Ramírez! Discutimos lo de la mudanza y se nos perdió.|0:Pregunte a los hermanos. Ellos saben y a nosotros no nos dicen.')
  normal()
 }
 // Encargo 1: mediar. Primero se oye a las dos partes; la mejor salida exige saber lo del bolero.
 function mediar(k){
  const e=enc('musico'),v=V[k],q=mio()
  const oido={cornelio:'4:A las ocho me tomo la pastilla de la tensión. A las nueve quiero dormir.|0:Que toque, pero que no me toque la pared.',jhonatan:'3:El concurso es en dos semanas. Trabajo de día; o ensayo de noche o no voy.|0:Me serviría otro lugar, o una hora que no le pese a nadie.',amparo:'0:Entre usted y yo: el bolero que repite es el de nuestra boda.|1:Si lo tocara temprano, yo me siento y Cornelio se aguanta.'}
  if(!e[k]){e[k]=true;save();return charla(v.id,v.n,oido[k])}
  if(!(e.cornelio&&e.jhonatan))return charla(v.id,v.n,k==='jhonatan'?'0:Ya le conté lo mío. Vaya a oír al 6A.':'0:Ya le dije. Ahora vaya y dígaselo al muchacho del 5C.')
  MENU.abrir('¿Qué arreglo propone?',[
   {n:'Que se calle a las nueve',f:()=>{cumplir('musico','nueve',15);charla(v.id,v.n,'0:Bueno... se acepta. Pero nadie quedó contento, que conste.')}},
   {n:'Que ensaye en la azotea',f:()=>{cumplir('musico','azotea',25);charla(v.id,v.n,'1:¡Arriba! Los tanques no se quejan. Yo tampoco, si no llueve.')}},
   ...e.amparo?[{n:'El bolero de Amparo a las siete',f:()=>{cumplir('musico','bolero',40);charla('abuela','Doña Amparo','1:¡A las siete y con cafecito! Y a las nueve, todo el mundo a dormir.')}}]:[],
   {n:'Pensarlo mejor'}])
 }
 // Encargo 2: seis matas, cada una con lo suyo.
 const GESTOS=['Un balde','Un chorrito','Rociar las hojas','Nada hoy']
 const MATAS=[
  {l:PB,x:1,y:2,n:'La palma de la entrada',ve:'Puntas secas y la tierra dura como piedra.',ok:0},
  {l:piso(1),x:6,y:2,n:'El orégano orejón',ve:'Hojas gorditas; la tierra apenas seca arriba.',ok:1},
  {l:piso(2),x:6,y:2,n:'La sábila',ve:'Gorda, verde y la tierra todavía oscura de ayer.',ok:3},
  {l:piso(4),x:6,y:2,n:'El helecho',ve:'Puntas marrones y crujientes; la tierra está húmeda.',ok:2},
  {l:piso(6),x:10,y:2,n:'La orquídea de Amparo',ve:'Raíces plateadas, sin tierra, pegada a un palo.',ok:2},
  {l:piso(8),x:6,y:2,n:'La cayena',ve:'Las flores caídas y las hojas como trapo mojado, seca.',ok:0}
 ]
 function regar(i){
  const q=mio(),m=MATAS[i]
  if(hecho('matas'))return charla(null,m.n,'1:Se ve feliz. Eufemia le habla todas las mañanas.')
  if(!q.regadera)return charla(null,m.n,'0:'+m.ve)
  const e=enc('matas');e.riego=e.riego||{}
  if(e.riego[i]!==undefined)return charla(null,m.n,'0:Esta ya la atendió hoy.')
  say('0:'+m.ve,null,m.n)
  dialogue.luego=()=>MENU.abrir(m.n,[...GESTOS.map((g,j)=>({n:g,f:()=>{
   e.riego[i]=j;sound('menu');save()
   const hechas=Object.keys(e.riego).length
   if(hechas<MATAS.length)return avisar('Regadas '+hechas+' de '+MATAS.length)
   const mal=MATAS.filter((m,k)=>e.riego[k]!==m.ok)
   if(!mal.length){cumplir('matas','bien',40);q.regadera=false;return charla('tejedora','Señora Eufemia','1:Las seis. Ni una ahogada. Usted tiene mano de abuela, mijo.')}
   e.riego=Object.fromEntries(MATAS.map((m,k)=>[k,e.riego[k]]).filter(([k,v])=>v===MATAS[k].ok));save()
   charla('tejedora','Señora Eufemia','3:Ay, no. Revise '+mal.map(m=>m.n.toLowerCase()).join(' y ')+'.|0:Mírelas con calma y vuelva a probar. Ellas perdonan una vez.')
  }})),{n:'Después'}])
 }
 // Encargo 3: ordenar la defensa y decidir cómo ayudarla.
 const FICHAS=['El problema: en los pisos altos no llega agua','Los datos: el tanque se vacía de noche','La causa: un flotante roto que nadie revisa','La propuesta: cambiarlo y turnarse la bomba']
 const MEZCLA=[2,0,3,1]
 let defensa=null
 function tesis(){
  const e=enc('tesis')
  if(!e.ayuda)return charla('estudiante','Gabriela','3:El viernes defiendo. Tengo las láminas revueltas y un sueño criminal.|0:¿Me ayuda a ordenar la historia? Que el jurado la entienda.',()=>{
   MENU.abrir('¿Cómo ayuda primero?',[{n:'Traerle café',f:()=>{e.ayuda='cafe';save();charla('estudiante','Gabriela','1:¡Café! Eso no es ayuda, es un milagro. A ordenar.',ordenar)}},
    {n:'Pedirle silencio a Jhonatan',f:()=>{e.ayuda='silencio';save();charla('musico','Jhonatan','0:¿Por la tesis? Vale. Hoy toco con sordina. No se lo diga al 6A.',ordenar)}},
    {n:'Sentarse a escucharla ensayar',f:()=>{e.ayuda='oir';save();charla('estudiante','Gabriela','1:Nadie me había oído entera. Se me quitó el temblor.',ordenar)}},{n:'Después'}])
  })
  ordenar()
 }
 function ordenar(){defensa=[];pintarDefensa('Toque las láminas en el orden en que las diría.')}
 function pintarDefensa(texto){
  RONDA.mostrar({titulo:'La defensa de Gabriela',subtitulo:defensa.length+' de 4 en orden',texto,
   acciones:MEZCLA.map(i=>[FICHAS[i].split(':')[0],()=>ficha(i),defensa.includes(i)]),volver:()=>{defensa=null;RONDA.salir()},
   pintar(c){
    const L=FASE8.lapiz;L.caja(c,0,0,640,416,'#3a2c50');L.caja(c,20,20,600,376,'#f4ecd8')
    for(let p=0;p<4;p++){const y=44+p*86,i=defensa[p];L.caja(c,44,y,552,70,i===undefined?'#d8ccc0':'#fff8ec');L.caja(c,44,y,8,70,['#c8443c','#e8b03c','#4a8a5a','#3a6ab8'][p]);L.letra(c,(p+1)+'. '+(i===undefined?'...':FICHAS[i]),66,y+42,{tam:14,max:520,color:'#3a2838',borde:null})}
   }})
 }
 function ficha(i){
  defensa.push(i);sound('menu')
  if(defensa.length<4)return pintarDefensa(FICHAS[i])
  const mal=defensa.findIndex((v,p)=>v!==p),e=enc('tesis')
  if(mal>=0){e.fallos=(e.fallos||0)+1;defensa=[];tone(150,90,.22,'square',.05);return pintarDefensa('El jurado se perdió en la lámina '+(mal+1)+'. Primero qué pasa, luego cómo se sabe.')}
  defensa=null;RONDA.salir()
  const bien=!e.fallos;cumplir('tesis',bien?'bien':'justo',bien?45:25)
  charla('estudiante','Gabriela',bien?'1:¡A la primera! Si el jurado pregunta, digo que fui yo. Gracias.':'1:Ya quedó. Si me trabo, miro a la puerta y me acuerdo del orden.')
 }
 // Encargo 4: el escondite de Santi.
 const ESCONDITES=[
  {l:AZOTEA,x:8,y:7,n:'La ropa tendida',vacio:'Solo sábanas que huelen a jabón azul.'},
  {l:AZOTEA,x:14,y:6,n:'El cuarto de máquinas',vacio:'Grasa, cables y un bombillo. Nadie.'},
  {l:PB,x:16,y:2,n:'Debajo de la escalera',vacio:'Cajas, una escoba y una linterna sin pilas.'}
 ]
 function buscar(i){
  const q=mio(),e=ESCONDITES[i]
  if((q.escondite||0)!==i){tone(150,90,.22,'square',.05);return charla(null,e.n,'0:'+e.vacio+'|3:Aquí no. Pregunte otra vez a los hermanos.')}
  charla('nino','Santi','3:No diga nada. Si bajo, me van a preguntar de la mudanza.|0:Yo no quiero irme. Aquí tengo mi cuarto y mi azotea.',()=>MENU.abrir('¿Qué hace?',[
   {n:'Llamar a sus papás',f:()=>{cumplir('nino','juntos',30);poblar();charla('ejecutiva','Yelitza','3:¡Santiago! Ven acá. Nadie se muda sin hablar contigo, ¿oíste?')}},
   {n:'Guardar el secreto y convencerlo',f:()=>{cumplir('nino','secreto',40);poblar();charla('nino','Santi','0:¿Usted no dice que me halló? Bueno... bajo solo. Y les cuento yo.')}}]))
 }
 // Encargo 5: el tablero del ascensor. Cuatro cables que se cambian de borne.
 const COLOR=['rojo','azul','verde','amarillo'],HEX=['#e8403c','#3a78d8','#4ab060','#ffd23e']
 let tablero=null
 function maquinas(){
  const q=mio()
  if(hecho('ascensor'))return charla(null,'Cuarto de máquinas','1:El motor ronronea parejo. Hay una estampita nueva pegada en el tablero.')
  if(q.enc.ascensor?.paso!==1)return charla(null,'Cuarto de máquinas','0:Grasa, cables y olor a hierro caliente. No es asunto suyo, todavía.')
  tablero={c:[1,3,0,2],marca:null};pintarTablero('Una etiqueta vieja explica el orden. Toque dos cables para cambiarlos.')
 }
 const REGLAS=['El verde va primero.','El rojo, justo después del verde.','El azul nunca al final.']
 function pintarTablero(texto){
  RONDA.mostrar({titulo:'El tablero del ascensor',subtitulo:'Bornes 1 a 4',texto,
   acciones:[...tablero.c.map((c,i)=>[(tablero.marca===i?'» ':'')+(i+1)+' '+COLOR[c],()=>mover(i)]),['Subir la palanca',probar]],volver:()=>{tablero=null;RONDA.salir()},
   pintar:pintaCables,tocar:(x,y)=>{if(y>130&&y<380){const i=Math.floor((x-60)/130);if(i>=0&&i<4)mover(i)}}})
 }
 function pintaCables(c){
  const L=FASE8.lapiz;L.caja(c,0,0,640,416,'#3a3448');L.caja(c,30,20,580,380,'#8a869a');L.caja(c,40,30,560,360,'#5a5468')
  L.caja(c,60,40,520,80,'#e8dcc0');REGLAS.forEach((r,i)=>L.letra(c,r,320,64+i*22,{tam:14,lado:'center',color:'#3a2838',borde:null}))
  tablero.c.forEach((k,i)=>{const x=80+i*130;L.caja(c,x,140,90,34,'#2a2438');L.letra(c,String(i+1),x+45,164,{tam:18,lado:'center'});for(let y=174;y<350;y+=4){const q=Math.round(Math.sin(y/40+k)*10);L.caja(c,x+38+q,y,14,4,HEX[k])}L.caja(c,x+24,348,42,30,'#c8c4d0');L.letra(c,COLOR[k],x+45,396,{tam:13,lado:'center'});if(tablero.marca===i){L.caja(c,x-4,136,98,4,'#fff6c0');L.caja(c,x-4,380,98,4,'#fff6c0')}})
 }
 function mover(i){
  const t=tablero
  if(t.marca===null)t.marca=i;else{[t.c[i],t.c[t.marca]]=[t.c[t.marca],t.c[i]];t.marca=null;sound('menu')}
  pintarTablero(t.marca===null?'Cambiados. Lea la etiqueta antes de subir la palanca.':'Ahora toque el borne con el que lo cambia.')
 }
 function probar(){
  const c=tablero.c
  if(!(c[0]===2&&c[1]===0&&c[3]!==1)){tone(150,90,.22,'square',.05);return pintarTablero('¡Chispa! Saltó el fusible y don Ubaldo gritó desde abajo. Revise el orden.')}
  tablero=null;RONDA.salir();sound('win')
  charla('tendero','Don Ubaldo','1:¡Sube! Ahora falta la pieza gastada: el contactor está pidiendo retiro.',()=>MENU.abrir('El contactor',[
   {n:'Comprar uno nuevo (30 cacaos)',f:()=>{if((s.cacao||0)<30){avisar('No alcanza el cacao. Vuelva o remiende.');return}s.cacao-=30;cumplir('ascensor','nuevo',50);charla('petrolero','Wilmer','1:¿Pieza nueva y sin cuota extra? Usted es un prócer.')}},
   {n:'Remendarlo con un alambre',f:()=>{cumplir('ascensor','remiendo',20);charla('tendero','Don Ubaldo','0:Servirá. Se trancará de vez en cuando, como para no perder la costumbre.')}},
   {n:'Lo pienso'}]))
 }

 // ───── Moverse por el edificio.
 function entrar(a,en){
  const l=LUGARES[a];if(!l){avisar('Está cerrado por ahora.');return}
  const [u,v]=frente()
  s.vuelta={lugar:s.lugar,x:s.x+u,y:s.y+v,pie:[s.x,s.y],de:s.vuelta}
  colocar(a,en,3);presentar(l.nombre,l.dato||'');soltar();sound('puerta');sync()
 }
 const SITIO_PISO={[PB]:[3,2]}
 function irA(n,como){
  const a=n?piso(n):PB,l=LUGARES[a];if(!l)return
  while(s.vuelta&&dentro(s.vuelta.lugar))s.vuelta=s.vuelta.de||null
  const en=como==='escalera'?[n?12:14,3]:[2,2]
  colocar(a,en,0);presentar(l.nombre,'');soltar();sound(como==='escalera'?'puerta':'ascensor');sync();save()
 }
 const trancado=()=>!hecho('ascensor')?FASE8.azar('asc'+hoy()+':'+mio().viajes,3)===0:hecho('ascensor')==='remiendo'&&FASE8.azar('asc'+hoy()+':'+mio().viajes,8)===0
 function ascensor(){
  const aqui=pisoDe(plano())
  MENU.abrir('Ascensor',[...[0,1,2,3,4,5,6,7,8].filter(n=>n!==aqui).map(n=>({n:n?'Piso '+n:'Planta baja',f:()=>subir(n)})),{n:'Mejor no'}])
 }
 function subir(n){
  const q=mio();q.viajes++
  if(trancado())return charla(null,'Ascensor','4:Clac. Se apagó la luz entre dos pisos. Huele a perfume ajeno.',()=>MENU.abrir('Trancado',[
   {n:'Tocar la alarma',f:()=>charla('tendero','Don Ubaldo','0:¡Voy! Le doy a la manivela. Quieto ahí.',()=>irA(n))},
   {n:'Forzar la puerta y seguir a pie',f:()=>charla(null,'Ascensor','3:La puerta cede medio metro. Sale uno gateando y con la dignidad abollada.',()=>irA(Math.max(0,n-1),'escalera'))},
   {n:'Esperar cantando',f:()=>charla('abuela','Doña Amparo','1:¿Quién canta ahí? Ah, es usted. Siga, siga, que ya lo mueven.',()=>irA(n))}]))
  // A veces sube alguien con usted.
  const quejas=[['abuelo','Don Cornelio','4:¿Sube? Yo también. A contarle al 5C lo que pienso de su saxo. No tiene saxo.'],['petrolero','Wilmer','0:La cuota subió. El ascensor no.'],['tejedora','Señora Eufemia','0:Si ve chamos en mi cantero, me avisa.'],['estudiante','Gabriela','3:Voy al quinto a pedir silencio. Por tercera vez.']]
  if(FASE8.azar('viaje'+q.viajes,4)===1){const [c,nom,t]=quejas[FASE8.azar('queja'+q.viajes,quejas.length)];return charla(c,nom,t,()=>irA(n))}
  irA(n)
 }
 function escalera(){
  const n=pisoDe(plano()),o=[]
  if(n<8)o.push({n:n?'Subir al piso '+(n+1):'Subir al piso 1',f:()=>irA(n+1,'escalera')})
  if(n===8)o.push({n:'Subir a la azotea',f:()=>entrar(AZOTEA,[2,9])})
  if(n>0)o.push({n:n>1?'Bajar al piso '+(n-1):'Bajar a la planta baja',f:()=>irA(n-1,'escalera')})
  MENU.abrir('Escalera',[...o,{n:'Quedarse'}])
 }
 const OTRAS={'1A':'Huele a caraotas. Nadie abre.','1B':'Un perrito ladra con voz de grande.','1C':'«¡No estoy!», grita alguien que sí está.','2A':'Un cartel: se cortan cabellos, preguntar después de las tres.','2C':'La radio narra un juego de pelota. Nadie oye el timbre.','3B':'Una palma cruzada en la puerta. Silencio.','3C':'Se oye una licuadora eterna.','4A':'El piso cuatro anda de viaje. Hasta el gato lo sabe.','4B':'Nadie. Una silla guarda el puesto de alguien.','4C':'Una nota: «el paquete, donde Ubaldo».','5A':'Aquí duermen de día. Turno de noche en el hospital.','5B':'Tapones para los oídos en una bolsita colgada.','6B':'Huele a torta. No invitan.','6C':'Un niño pregunta la contraseña. No la sabe.','7A':'«El 7B pena», dice por la rendija. Y cierra.','7C':'Nadie contesta. La maceta está seca.','8B':'Matas y más matas delante. Es la sucursal de Eufemia.','8C':'El tanque se oye gorgotear detrás.'}
 function tocar(rot){
  const k=Object.keys(APTO).find(k=>APTO[k][3]===rot)
  if(!k){sound('timbre');return charla(null,'Puerta '+rot,'0:'+(OTRAS[rot]||'Nadie contesta.'))}
  if(k==='cerrado')return puerta7()
  sound('timbre')
  const gente=Object.keys(V).filter(p=>donde(p)?.[0]===APTO[k][0])
  if(!gente.length&&!(k==='senora'&&mio().enc.matas?.paso===1))return charla(null,'Puerta '+rot,'0:Nadie abre. A esta hora '+({jubilados:'andan en la azotea o en la planta baja.',familia:'están en el trabajo y en la escuela.',estudiante:'anda en la azotea, despejándose.',musico:'bajó, o está arriba con el cuatro.',senora:'anda regando o en la azotea.'})[k])
  if(k==='musico'&&franja()===0)return charla('musico','Jhonatan','3:Mmm... ¿quién? Pase, pero hablando bajito.',()=>entrar(APTO[k][0]))
  entrar(APTO[k][0])
 }

 // ───── Lo que se puede usar en cada lugar.
 const cosa=(x,y,n,usar,lejos=1)=>({tipo:'sitio',x,y,n,lejos,o:{usar}})
 function cosas(l){
  if(!dentro(l?.id))return []
  const q=mio(),r=[],n=pisoDe(l)
  MATAS.forEach((m,i)=>{if(m.l===l.id)r.push(cosa(m.x,m.y,m.n,()=>regar(i)))})
  if(q.enc.nino?.paso===1)ESCONDITES.forEach((e,i)=>{if(e.l===l.id)r.push(cosa(e.x,e.y,e.n,()=>buscar(i),2))})
  if(n){
   r.push(cosa(2,1,'Ascensor',ascensor),cosa(13,3,'Escalera',escalera,2))
   for(const [x,let_] of [[4,'A'],[8,'B'],[11,'C']])r.push(cosa(x,1,(n+let_==='7B'?'Puerta 7B':'Tocar en '+n+let_),()=>tocar(n+let_)))
  }
  if(l.id===PB){
   r.push(cosa(3,1,'Ascensor',ascensor),cosa(15,2,'Escalera',escalera,2),cosa(6,1,'Buzones',buzones),cosa(10,1,'Cartelera',cartelera))
  }
  if(l.id===AZOTEA){
   if(q.enc.nino?.paso!==1)r.push(cosa(14,6,'Cuarto de máquinas',maquinas,2))
   else r.push(cosa(13,6,'Tablero del ascensor',maquinas,2))
   if(q.preguntado&&!q.pistas.boton)r.push(cosa(3,5,'Entre los tanques',()=>charla(null,'Entre los tanques','1:Un botón de nácar, grande, envuelto en un trapito de encaje.',()=>pista('boton')),2))
  }
  if(l.id===APTO.cerrado[0]&&!q.destino)r.push(cosa(2,4,'La carta',cartaRosaura,2))
  if(l.id===APTO.cerrado[0]&&q.destino)r.push(cosa(2,4,'La máquina de Rosaura',()=>charla(null,'Máquina de coser',({taller:'1:Hay un dobladillo a medias y una taza de café. Esto está vivo.',estudio:'1:Apuntes, un cuatro y un dibujo de Santi. Huele a tiza y a café.',espera:'1:Sábanas lavadas y flores frescas. La cama está tendida para alguien.'})[q.destino])))
  return r
 }
 function buzones(){
  const q=mio()
  if(q.preguntado&&!q.pistas.sobres)return charla(null,'Buzón 7B','0:Sobres sin remite. Todos con matasellos de Margarita y la cuota exacta.',()=>pista('sobres'))
  charla(null,'Buzones','0:Recibos, un volante de pollo en brasas y el 7B reventando de sobres.')
 }
 function cartelera(){
  const q=mio()
  charla(null,'Cartelera del condominio','0:'+(reunion()?'HOY reunión en planta baja. Traiga su silla y su paciencia.':'Próxima reunión: cada tres noches, aquí abajo. Traiga su silla.')+'|'+(q.destino?'1:7B: '+DESTINOS[q.destino]+'. Aprobado en asamblea.':hecho('ascensor')?'1:ASCENSOR OPERATIVO. No meter bicicletas, Santiago.':'4:ASCENSOR EN OBSERVACIÓN. Se ruega no patearlo.'))
 }

 // ───── Música que se oye según la hora y el piso.
 const ensaya=()=>{const h=hecho('musico');return !reunion()&&(h==='bolero'?franja()===2:franja()===3&&(h!=='nueve'||hora()<14))}
 const NOTAS=[294,349,440,392,349,330,294,0,262,330,392,349,330,294,277,0]
 let proxima=0,nota=0
 function volumen(l){
  if(!dentro(l?.id)||!ensaya())return 0
  const arriba=hecho('musico')==='azotea'
  if(l.id===APTO.musico[0])return arriba?.012:.1
  if(l.id===AZOTEA)return arriba?.09:.012
  const n=pisoDe(l);const d=Math.abs((l.id===PB?0:n||(Object.values(APTO).find(a=>a[0]===l.id)||[0,5])[1])-5)
  return Math.max(0,.075-d*.02)
 }
 function vivir(dt,t){
  if(!s||!dentro(s.lugar))return
  if(t<proxima)return
  proxima=t+430
  const v=volumen(plano());if(!v)return
  const f=NOTAS[nota++%NOTAS.length];if(f)tone(f,f*.995,.38,'triangle',v)
 }
 function cielo(l){
  if(!dentro(l?.id)||!ensaya())return
  const n=pisoDe(l);if(n!==5&&n!==4&&n!==6)return
  const x=11*32+16,y=n===5?34:n===4?18:60
  ctx.fillStyle='#fff3b0'
  for(let i=0;i<3;i++){const f=motion.matches?i/3:(now()/1600+i/3)%1,px=Math.round(x+10+Math.sin(f*6+i)*8+i*6),py=Math.round(y+30-f*34);ctx.fillRect(px,py,4,3);ctx.fillRect(px+3,py-8,2,9);ctx.fillRect(px+4,py-8,4,2)}
 }

 // ───── Gente en cada lugar.
 function vecinos(l){
  if(!dentro(l?.id))return []
  const r=[]
  if(l.id===PB)r.push({x:13,y:3,id:'tendero',nombre:'Don Ubaldo',dice:'0:A la orden.',lejos:3,edif:'conserje',pasea:false})
  for(const k in V){const d=donde(k);if(d&&d[0]===l.id)r.push({x:d[1],y:d[2],id:V[k].id,nombre:V[k].n,dice:DICE[k](),edif:k,pasea:false,lejos:2})}
  if(l.id===APTO.cerrado[0]&&mio().destino){const d=mio().destino;r.push(d==='taller'?{x:5,y:4,id:'ejecutiva',nombre:'Yelitza',dice:'1:Le faltaban doce botones. Ya van once.',edif:'fin',pasea:false,lejos:2}:d==='estudio'?{x:5,y:4,id:'estudiante',nombre:'Gabriela',dice:'1:Aquí sí se puede estudiar. Hasta que llega el del cuatro.',edif:'fin',pasea:false,lejos:2}:{x:5,y:4,id:'abuela',nombre:'Doña Rosaura',dice:'1:Nueve años, y mi mata viva. ¿Quién la regaba? No me diga. Yo sé.|3:Gracias por abrir con cariño.',edif:'fin',pasea:false,lejos:2})}
  return r
 }
 function hablar(v){
  const k=v?.g?.edif;if(!k)return false
  if(k==='conserje'){conserje();return true}
  if(k==='fin'){charla(v.g.id,v.g.nombre,v.g.dice);return true}
  if(!V[k])return false
  hablarCon(k);return true
 }
 let ultima=-1
 function pisar(){
  if(!dentro(s.lugar))return
  // La gente cambia de sitio con la hora, también estando usted dentro.
  const f=franja()+hoy()*4
  if(f!==ultima){ultima=f;poblar()}
 }
 function llegar(l){
  if(!dentro(l?.id))return
  ultima=franja()+hoy()*4
  const q=mio()
  if(l.id===PB&&!q.intro){q.intro=true;save();charla('tendero','Don Ubaldo','1:¡Bienvenido a La Guacamaya! Ocho pisos, un ascensor con carácter.|0:Cualquier cosa, me pregunta. Aquí se sabe todo, y lo que no, se inventa.')}
  if(l.id===APTO.cerrado[0]&&!q.carta)avisar('◆ Sobre la máquina de coser hay una carta.')
 }
 function secretos(l){
  const q=mio(),r=[],pon=(x,y)=>r.push({x,y,luz:'azul'})
  if(!q.preguntado||q.abierto)return r
  if(l.id===PB&&!q.pistas.sobres)pon(6,2)
  if(l.id===AZOTEA&&!q.pistas.boton)pon(3,6)
  return r
 }
 const final=()=>{
  if(!s?.f8?.edificio)return []
  const q=mio(),r=[]
  if(q.destino)r.push({orden:12,quien:'La Guacamaya, piso 7',texto:{taller:'En el 7B se cose otra vez: Yelitza terminó el vestido que Rosaura dejó sin botones.',estudio:'En el 7B se estudia y se ensaya: el cuatro de Tomás volvió a sonar en el pasillo.',espera:'Rosaura volvió en diciembre y halló su mata viva y la cama tendida por sus vecinos.'}[q.destino],lugar:APTO.cerrado[0],pueblo:'caracas',x:6,y:4,gente:{taller:['ejecutiva','tejedora'],estudio:['estudiante','musico'],espera:['abuela','tejedora']}[q.destino],hora:4})
  if(resueltos()>=3)r.push({orden:13,quien:'Los vecinos de La Guacamaya',texto:hecho('musico')==='bolero'?'A las siete suena un bolero en La Guacamaya y nadie toca la pared.':'En La Guacamaya todavía se pelean, pero ahora se tocan la puerta antes.',lugar:PB,pueblo:'caracas',x:8,y:6,gente:['abuela','abuelo','musico','tendero'],hora:11})
  return r.slice(0,2)
 }
 const diario=()=>{
  if(!s?.f8?.edificio)return []
  const q=mio()
  return [{n:'La Guacamaya',cara:'tendero',si:()=>mio().intro,
   dice:()=>'Encargos hechos: '+resueltos()+' de 5. '+(q.destino?'El 7B quedó: '+DESTINOS[q.destino].toLowerCase()+'.':q.abierto?'El 7B está abierto; falta la asamblea.':q.preguntado?'7B: '+pistas()+' de 6 pistas.':'Hay una puerta cerrada en el piso 7.')}]
 }
 const noticias=()=>s?.f8?.edificio?.destino?['En La Guacamaya, una puerta cerrada nueve años ya tiene la luz prendida.']:s?.f8?.edificio?.hecho?.ascensor?['El ascensor de La Guacamaya sube. Los vecinos no salen de su asombro.']:[]

 FASE8.modulo({id:'edificio',
  nuevo:()=>({intro:false,hecho:{},enc:{},pistas:{},apoyo:{},recuerdos:[],preguntado:false,sabido:false,abierto:false,carta:false,destino:'',reunion:-1,viajes:0,escondite:0,regadera:false,cornelio7:false}),
  objetos:[{k:'porton',en:l=>l.id==='caracas',fijo:()=>[2,51],pared:true,n:()=>'Residencias La Guacamaya',arte:[0,0],vivo:()=>s.f8?.edificio?.destino?[1,0]:null,luz:true,alto:54,
   usar:()=>FASE8.pasar(PB,[8,8],'Residencias La Guacamaya'),pide:()=>!s.f8?.edificio?.intro}],
  vecinos,hablar,cosas,vivir,cielo,pisar,llegar,secretos,final,diario,noticias})
 return {APTO,V,donde,franja,pistas,piso,ENCARGOS,MATAS,CASAS,PREGUNTAS,volumen,irA,conserje}
})()
