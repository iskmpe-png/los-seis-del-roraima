'use strict'
// Fase 08 · 26. Amistades que atraviesan conflictos: dos con buenas razones, se oye a los dos, se escoge
// andando, se juega lo que venga y, si alguien se aparta, se le va a buscar y se le da lo que necesita.
const CONFLICTOS=(()=>{
 const mio=()=>FASE8.de('conflictos')
 const T_=32,RIO='f8-conflictos-rio',DIRS=[[0,1],[-1,0],[1,0],[0,-1]]
 const IDX={chelo:1,maru:2,goyo:3,rosi:4,kaiy:5},CASA={chelo:'elorza',maru:'maracaibo',goyo:'andes',rosi:'costa',kaiy:'gransabana'}
 const nom=h=>h==='lider'?s.heroes[0].n:s.heroes[IDX[h]].n
 const unido=h=>!!s.heroes[IDX[h]].unido

 // ───── Los cuatro desacuerdos. Cada plan: pasos que se hacen andando; «roto» en una respuesta hace que el otro se vaya.
 const C={
  cano:{pueblo:'saman',a:'chelo',b:'maru',quien:['llanera','Doña Eulalia'],titulo:'La familia del otro lado',
   pide:'3:¡Los Pérez no aparecen! El caño se salió y la casa de ellos quedó del otro lado.|3:Con esta tormenta nadie quiere cruzar. ¿Ustedes?',
   a_dice:'4:¡Se van ahora, camarita! Con gente en el techo no se espera a que escampe. Yo sé leer el paso.',
   b_dice:'3:¡Pará! Ese río trae palos enteros. Si nos arrastra, son dos familias. Primero una cuerda, primo.',
   a_plan:'Cruzar ya por el paso',b_plan:'Primero tender la cuerda'},
  niebla:{pueblo:'andes',a:'rosi',b:'goyo',quien:['andina','Señora Ligia'],titulo:'El niño de la neblina',
   pide:'3:Mi muchachito salió a buscar leña y bajó la neblina. Usted perdone, ¿me ayudan a encontrarlo?',
   a_dice:'3:Con el tambor lo llamo, mi amor. Un muchacho asustado camina pa\' donde suena algo conocido.',
   b_dice:'3:Con bulla no lo vamos a oír llorar, mano. Arriba se encuentra callado, parando y oyendo.',
   a_plan:'Subir tocando el tambor',b_plan:'Subir en silencio, parando a oír'},
  antena:{pueblo:'gransabana',a:'maru',b:'kaiy',quien:['criandera','Señora Ana'],titulo:'La antena de la loma',
   pide:'3:El río sube de noche y nadie avisa. La muchacha del lago dice que puede poner un aviso por radio.',
   a_dice:'3:Desde la loma la señal llega a todas las casas, ¿sabéis? Si esperamos, la próxima crecida agarra a la gente dormida.',
   b_dice:'0:A esa loma no se sube a clavar hierros sin preguntar. No es de nosotras dos. Primero se habla.',
   a_plan:'Montar la antena en la loma hoy',b_plan:'Pedir permiso primero'},
  lancha:{pueblo:'costa',a:'chelo',b:'rosi',quien:['margarita','Doña Chayo'],titulo:'La última lancha',
   pide:'3:Al viejo Tomás lo estamos velando esta noche. Y a Chuao hay que llevar unas medicinas antes que cierre la mar.',
   a_dice:'3:Las medicinas no esperan, cuñao. El muerto ya no se va pa\' ninguna parte y el enfermo sí.',
   b_dice:'3:A una viuda no se la deja sola la primera noche, mi amor. Aquí se canta o se canta. Eso no se repite.',
   a_plan:'Salir con las medicinas',b_plan:'Quedarse al velorio'}
 }
 const CS=Object.keys(C)

 // Pasos de cada plan en los pueblos. d = dónde, contando desde donde se decidió.
 const PLAN={
  niebla:{
   a:[{d:[5,-3],n:'Tocar aquí el tambor',elige:['¿Qué toque?',[['Lento, como para dormirlo',0,'0:Nada… pero un perro ladró hacia arriba.'],['Seguidito, como de fiesta',1,'3:¡Se oyó un grito! Se asustó y corrió más lejos.']]]},
      {d:[-6,-2],n:'Volver a tocar',dice:['nino','El eco','3:…maaaá…'],luego:'0:¡Contestó! Hacia la parte de abajo.'},
      {d:[2,5],n:'Un bulto entre las piedras',quien:'nino',dice:['nino','Josecito','3:Oí el tambor y me quedé quieto a esperarlo.']}],
   b:[{d:[5,-3],n:'Pararse a escuchar',elige:['No se oye nada todavía',[['Seguir callado otro rato',0,'0:…una piedrita rodó, hacia arriba.'],['Pegar un grito',1,'3:Solo contesta el eco. Y ya no se oye nada más.']]]},
      {d:[-6,-2],n:'Pararse otra vez',dice:['nino','Muy bajito','3:…snif…'],luego:'0:Está llorando pasito. Hacia abajo, junto a las piedras.'},
      {d:[2,5],n:'Un bulto entre las piedras',quien:'nino',dice:['nino','Josecito','3:Nadie gritaba. Los oí respirar y salí.']}]},
  antena:{
   a:[{d:[-5,2],n:'Cargar el mástil',dice:['maru','','0:Pesa, pero es un solo tubo. Vamos.']},
      {d:[4,3],n:'Cargar la radio y la batería',dice:['maru','','1:Con esta pila aguanta tres noches. ¡Qué molleja de buena!']},
      {d:[6,-4],n:'Plantar el mástil en la loma',elige:['Antes del primer golpe',[['Pararse un momento y pedir permiso en voz alta',0,'0:Nadie contesta. Se hace igual, pero despacio.'],['Clavar de una vez, que cae la noche',1,'1:¡Listo! Señal llena. Ni miraron pa\' los lados.']]]}],
   b:[{d:[-5,2],n:'Buscar al abuelo',quien:'abuelo',dice:['abuelo','El abuelo','0:La loma no. Pero la piedra de al lado del camino, sí: ahí nos paramos todos.'],elige:['El abuelo espera',[['Explicarle para qué sirve el aparato',0,'1:Entonces que grite el aparato. Pónganlo ahí.'],['Darle las gracias y no hablarle de cables',1,'0:Vayan, pues.']]]},
      {d:[6,-1],n:'Plantar la antena en la piedra del camino',dice:['kaiy','','0:Aquí sí. Desde aquí se ven las tres casas.']},
      {d:[1,4],n:'Probar el aviso desde la última casa',dice:['maru','','1:Se oye… con ruidito, pero se oye.']}]},
  lancha:{
   a:[{d:[-4,2],n:'Recoger la caja de medicinas',dice:['chelo','','0:Tres frascos y las gasas. Apriete el paso.']},
      {d:[5,3],n:'Entregar la caja al lanchero',quien:'pescador',dice:['pescador','El lanchero','0:Salgo ya. Si quieren, les espero un minuto.'],elige:['El velorio queda de camino',[['Pasar un minuto a abrazar a la viuda',0,'0:Un abrazo corto. Ella lo agradece.'],['Irse de una vez',1,'0:La puerta del velorio queda atrás, abierta.']]]}],
   b:[{d:[-4,2],n:'Colar el café',dice:['rosi','','1:Fuerte y dulce, que la noche es larga.']},
      {d:[3,-3],n:'Prender las velas',dice:['rosi','','0:Una por cada hijo, y una por él.']},
      {d:[5,3],n:'Hablar con el lanchero',quien:'pescador',dice:['pescador','El lanchero','0:Yo ya me iba. ¿No tienen nada que mandar?'],elige:['Las medicinas',[['Encargárselas con la dirección escrita',0,'1:Con mucho gusto. Llegan esta noche.'],['Ya se llevarán mañana',1,'0:Como digan. Mañana la mar amanece picada.']]]}]}
 }
 // Lo que necesita quien se fue: no es lo mismo para nadie.
 const PACES={
  chelo:{saluda:'0:Hum. ¿Qué se le perdió por acá? Tiene sed el caballo y el balde pesa.',titulo:'Chelo sigue en lo suyo',
   mal:['Disculparse largo y tendido','3:Guárdese el discurso, camarita. Palabras hay de sobra.'],bien:'Agarrar el otro balde sin decir nada',
   pasos:[0,1,2].flatMap(i=>[{d:[-4,1],n:'Llenar el balde ('+(i+1)+' de 3)'},{d:[3,2],n:'Vaciarlo en el bebedero'}]),
   fin:'1:…Ta bueno. Así sí se habla. Vámonos, que me hacían falta.'},
  maru:{saluda:'3:No estoy brava. Bueno, sí. Nadie quiso ver lo que podía pasar.',titulo:'Maru no quiere palabras bonitas',
   mal:['Decirle que todo salió bien al final','4:«Al final». ¡Qué molleja! Eso no es un dato.'],bien:'Proponerle medir juntos y anotar',
   pasos:[{d:[-5,0],n:'Anotar el nivel en la primera estaca'},{d:[4,-2],n:'Anotar el nivel en la segunda'},{d:[1,4],n:'Anotar el nivel en la tercera'}],
   fin:'1:Trece, quince, quince. Ahora sí sabemos cuándo parar. Gracias por medirlo conmigo, primo.'},
  goyo:{saluda:'0:…',titulo:'Goyo está mirando lejos',
   mal:['Explicarle por qué se hizo así','3:Ya lo sé, mano. No es eso.'],bien:'Sentarse al lado y no decir nada',callar:3,
   fin:'0:Gracias por no llenar el rato. Vamos, pues, que hace frío.'},
  rosi:{saluda:'3:Aquí estoy, tocando pa\' que se me pase. Y no se me pasa.',titulo:'Rosi y su tambor',
   mal:['Pedirle que ya lo deje así','4:¿Dejarlo así? Así no se deja nada, mi amor.'],bien:'Sentarse al tambor y contestarle el toque',toque:['TUM','ta','ta','TUM'],
   fin:'1:¡Eso! Me contestó. Con quien me contesta yo no me quedo brava.'},
  kaiy:{saluda:'0:Vine a cuidar a los míos. Alguien tiene que mirar el camino.',titulo:'Kaiy no se ha sentado',
   mal:['Aconsejarle que descanse','0:Fácil decirlo.'],bien:'Preguntarle qué necesita ella',
   pasos:[{d:[-5,-1],n:'Hacer su guardia: el camino de abajo'},{d:[5,-2],n:'Hacer su guardia: la orilla'},{d:[0,4],n:'Hacer su guardia: las casas'}],
   fin:'1:Dormí un rato. Hacía tiempo que nadie me cuidaba la guardia. Vuelvo con ustedes.'}
 }

 // ───── Estado.
 const enCurso=()=>mio().act
 const libre=id=>{const q=mio(),c=C[id];return !q.hechos[id]&&!q.act&&!Object.keys(q.fuera).length&&!Object.keys(q.frio).length&&unido(c.a)&&unido(c.b)}
 const apartado=h=>{const q=mio();return q.fuera[h]||q.frio[h]||null}
 const charla=(lineas,luego)=>{const [c,...r]=lineas;if(!c){luego?.();return}say(c[2],c[0],c[1]||nom(c[0]));dialogue.luego=()=>charla(r,luego)}
 const elegir=(titulo,ops)=>MENU.abrir(titulo,ops.map(([n,f])=>({n,f:()=>{MENU.cerrar();f()}})))
 // La casilla libre más cercana a la que se quiere (dentro del lugar en el que se está).
 function hueco(x,y,evita=[]){
  // Lejos de lo que ya se puede tocar (un puesto, un vecino, un cartel): que ningún vecino le robe el toque.
  const l=plano(),o=solidas(),otros=cosas().filter(c=>c.tipo!=='perro').map(c=>[c.x,c.y]),todo=[...evita,...otros]
  for(let r=0;r<14;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
   if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue
   const u=x+dx,v=y+dy
   if(u>1&&v>1&&u<l.w-2&&v<l.h-2&&!(u===s.x&&v===s.y)&&'.+'.includes(l.rejilla[v][u])&&walkable(u,v,o)&&!todo.some(p=>Math.max(Math.abs(p[0]-u),Math.abs(p[1]-v))<3)&&DIRS.filter(([a,b])=>walkable(u+a,v+b,o)).length>=3)return [u,v]
  }
  return [s.x,s.y]
 }

 // ───── Empezar: cada uno se planta a un lado.
 function abrir(id){
  const q=mio(),c=C[id]
  if(q.act===id){if(id==='cano'&&q.fase==='hacer')FASE8.pasar(RIO,[10,11],'El paso del caño');return}
  if(!libre(id))return
  const A=hueco(s.x-3,s.y+1),B=hueco(s.x+3,s.y+1,[A])
  Object.assign(q,{act:id,fase:'oir',paso:0,n:0,x:{ancla:[s.x,s.y],pa:A,pb:B,en:s.lugar}})
  pide('anda-'+c.a,'anda-'+c.b,'cara-'+c.a,'cara-'+c.b,'habla-'+c.a,'habla-'+c.b)
  charla([[c.a,'',c.a_dice],[c.b,'',c.b_dice]],()=>avisar('Vaya donde cada uno, óigalos y decida con los pies.'));save()
 }
 function oir(lado){
  const q=mio(),id=q.act,c=C[id],h=c[lado]
  if(!q.x['oyo'+lado]){
   q.x['oyo'+lado]=1;save()
   const MAS={cano:['Mi papá cruzaba ese paso con el agua al pecho. Cada minuto es un palmo más de río.','Contá conmigo: tres palos en un minuto. Uno nos da y no hay quien busque a nadie.'],
    niebla:['Mi abuela llamaba a los perdidos así. Al tambor la gente le contesta, hasta la brava.','A mi nono nadie lo oyó porque todos gritaban. Déjeme parar y oír.'],
    antena:['Yo solo quiero que la próxima vez se despierten a tiempo. Eso también es cuidar.','Cuidar a la gente es también cuidar lo que ellos respetan.'],
    lancha:['Cuando mi mamá se enfermó, la medicina llegó un día tarde. No me pida que espere.','Mi abuela enterró a tres y nunca estuvo sola. Eso no me lo salto yo por una lancha.']}[id][lado==='a'?0:1]
   say('0:'+MAS,h,nom(h));return
  }
  if(!(q.x.oyoa&&q.x.oyob)){say('0:Vaya y oiga también al otro. Después me dice.',h,nom(h));return}
  elegir(c[lado+'_plan']+'… ¿con '+nom(h)+'?',[['Sí, vamos así',()=>decidir(lado)],['Todavía no',()=>{}]])
 }
 function decidir(lado){
  const q=mio(),id=q.act,c=C[id],otro=c[lado==='a'?'b':'a']
  q.fase='hacer';q.x.lado=lado;q.paso=0;q.x.roto=0;q.x.pasos=0;sound('menu')
  charla([[c[lado],'','1:Así es. ¡Muévanse!'],[otro,'','3:Voy. Pero que conste que no me gusta.']],()=>{
   if(id==='cano'){q.x.fase=0;q.x.golpes=0;FASE8.pasar(RIO,[10,11],'El paso del caño');avisar(lado==='a'?'Cruce por el paso. Cuando venga un palo, aguante.':'Amarre la cuerda en la ceiba de esta orilla.')}
   else{q.x.pts=[];avisar(PLAN[id][lado][0].n+'.');puntos()}
   save()
  })
 }
 // Las casillas de los pasos se buscan una sola vez, en el pueblo.
 function puntos(){
  const q=mio(),id=q.act
  if(!q.x.pts.length)for(const p of PLAN[id][q.x.lado])q.x.pts.push(hueco(q.x.ancla[0]+p.d[0],q.x.ancla[1]+p.d[1],q.x.pts))
 }
 // Si la partida se guardó en plena charla, los pasos se buscan al volver.
 const reponer=q=>{if(q.act&&q.act!=='cano'&&q.fase==='hacer'&&!q.x.pts&&!dialogue&&q.x.ancla&&s.lugar===q.x.en){q.x.pts=[];puntos();avisar(PLAN[q.act][q.x.lado][q.paso].n+'.');save()}}
 function hacerPaso(){
  const q=mio(),id=q.act,p=PLAN[id][q.x.lado][q.paso]
  const seguir=()=>{q.paso++;sound('timbre');if(q.paso>=PLAN[id][q.x.lado].length)resolver(!!q.x.roto);else{avisar(PLAN[id][q.x.lado][q.paso].n+'.');save()}}
  const escoger=()=>{const [t,ops]=p.elige;elegir(t,ops.map(([n,roto,resp])=>[n,()=>{if(roto)q.x.roto=1;say(resp,s.lider,'');dialogue.luego=seguir}]))}
  if(p.dice){const [cara,n,t]=p.dice;say(t,cara,n||nom(cara));dialogue.luego=()=>{if(p.luego){say(p.luego,s.lider,s.heroes[0].n);dialogue.luego=seguir}else if(p.elige)escoger();else seguir()}}
  else escoger()
 }

 // ───── El caño: los palos bajan un puesto con cada paso que se da (no hay que ser rápido, hay que mirar).
 const DESFASE={8:0,7:3,6:1,5:4},VADO=11
 const palo=(fila,f)=>8+((f+DESFASE[fila])%6)
 const enVado=(x,y)=>x===VADO&&y>=5&&y<=8
 const conCuerda=q=>q.x.lado==='b'&&q.x.cuerda===2
 function golpe(){
  const q=mio();q.x.golpes++;sound('step');s.x=VADO;s.y=9;s.dir=3;ruta=null;soltar();if(q.x.familia)q.x.tras=[VADO,10]
  say('3:¡El palo! Al agua… y de vuelta a la orilla, con el susto y sin aire.',s.lider,s.heroes[0].n)
 }
 function corriente(){
  const q=mio();q.x.fase++
  if(!conCuerda(q)&&enVado(s.x,s.y)&&palo(s.y,q.x.fase)===VADO)golpe()
 }
 function marcasRio(q){
  const x=q.x,out=[]
  if(x.lado==='b'&&!x.cuerda)out.push({x:9,y:9,n:'Amarrar la cuerda en la ceiba',usar:()=>{x.cuerda=1;sound('puerta');say('0:Este nudo aguanta. Ahora hay que darle la vuelta por el puente viejo y templarla allá.','maru',nom('maru'));save()}})
  if(x.lado==='b'&&x.cuerda===1)out.push({x:9,y:4,n:'Templar la cuerda en la otra orilla',usar:()=>{x.cuerda=2;sound('win');say('1:¡Templada! Agarrados de ahí, ningún palo nos lleva.','chelo',nom('chelo'));save()}})
  if(!x.familia)out.push({x:15,y:4,n:'La familia Pérez',solido:1,dib:(X,Y)=>{person('criandera',X,Y,0);person('nino',X+24,Y+2,0)},usar:()=>{
   x.familia=1;x.tras=[15,4];say(x.lado==='a'?'1:¡Gracias a Dios! El agua ya está en la cocina. ¡Vámonos, vámonos!':'3:Tardaron… se nos fueron las gallinas. Pero estamos completos. Vámonos.','criandera','Señora Pérez');sound('timbre');save()}})
  // Si el paso siguiente tiene palo encima, se ofrece aguantar (si no, ese toque camina).
  const dy=x.familia?1:-1,ny=s.y+dy
  if(s.x===VADO&&enVado(VADO,ny)&&!conCuerda(q)&&!cerrado(q)&&palo(ny,x.fase+1)===VADO)out.push({x:VADO,y:ny,tipo:'tiento',n:'Aguantar: viene un palo',usar:()=>{x.fase++;sound('menu');if(enVado(s.x,s.y)&&palo(s.y,x.fase)===VADO)golpe();save()}})
  return out
 }
 const cerrado=q=>q.x.lado==='b'&&q.x.cuerda!==2
 function resolver(roto){
  const q=mio(),id=q.act,c=C[id],lado=q.x.lado,pierde=c[lado==='a'?'b':'a']
  q.hechos[id]={lado,roto:roto?1:0,paces:0}
  q.act='';q.fase='';q.paso=0;q.x={}
  apartar(pierde,id,roto)
  s.cacao+=25;sound('win')
  const FIN={cano:{a:'1:¡Los sacaron! Con la ropa hecha un asco, pero vivos.',b:'1:Completos los cinco. Lo de las gallinas se repone.'},
   niebla:{a:'1:¡Mi muchacho! Dios les pague.',b:'1:¡Mi muchacho! Dios les pague.'},
   antena:{a:'1:Esta noche dormimos con la radio prendida.',b:'1:Esta noche dormimos con la radio prendida.'},
   lancha:{a:'0:Las medicinas salieron. Doña Chayo veló con las vecinas.',b:'1:Qué velorio tan bonito. El viejo se fue cantado.'}}[id][lado]
  const DUELE=roto?'4:Yo así no sigo por unos días. Me voy pa\' mi casa. No me busquen todavía… o sí.':'3:Ya está hecho. Pero déjenme quieto un tiempo, que no se me pasa así nomás.'
  charla([[c.quien[0],c.quien[1],FIN],[pierde,'',DUELE.replace('quieto',['maru','rosi','kaiy'].includes(pierde)?'quieta':'quieto')]],()=>{
   avisar(roto?nom(pierde)+' se fue unos días. Averigüe dónde: pregunte en '+LUGARES[c.pueblo].nombre+' o mire el diario.':nom(pierde)+' anda aparte. Habrá que buscarle el lado.');save()})
 }
 function apartar(h,id,fuera){
  const q=mio(),i=IDX[h],v=s.pandilla?.vinculos,q0={c:id,d:FASE8.jornada(),activo:s.activos.includes(i)?1:0,v:v?v[h]||0:0}
  if(v)v[h]=Math.max(0,q0.v-1)
  if(fuera){q.fuera[h]=q0;s.activos=s.activos.filter(k=>k!==i);sync()}else q.frio[h]=q0
 }
 function regresa(h){
  const q=mio(),o=q.fuera[h],i=IDX[h]
  if(!o)return
  delete q.fuera[h]
  if(o.activo&&!s.activos.includes(i)&&s.activos.length+s.team.length<PUESTOS){s.activos.push(i);s.activos.sort((a,b)=>a-b)}
  sync()
 }

 // ───── Las paces: se le encuentra en su pueblo.
 function buscar(h){
  const q=mio(),P=PACES[h]
  if(q.x.paces===h&&P.pasos)return
  elegir(P.titulo,[[P.mal[0],()=>say(P.mal[1],h,nom(h))],[P.bien,()=>{
   Object.assign(q.x,{paces:h,ancla:[s.x,s.y],en:s.lugar,pts:[],callado:0});q.paso=0;sound('menu')
   if(P.pasos){for(const p of P.pasos.slice(0,h==='chelo'?2:9))q.x.pts.push(hueco(s.x+p.d[0],s.y+p.d[1],q.x.pts));avisar(P.pasos[0].n+'.')}
   else if(P.callar)callar_()
   else toca(0)
   save()
  }]])
 }
 function callar_(){
  const q=mio(),n=q.x.callado
  elegir(['Se sientan. Pasa una nube.','Se oye un burro, muy lejos.','Goyo suspira hondo.'][n],[['Seguir callado',()=>{q.x.callado++;sound('step');if(q.x.callado<PACES.goyo.callar){callar_();return}hecha('goyo')}],['Decir algo',()=>{q.x.paces='';say('0:…','goyo',nom('goyo'));save()}]])
 }
 function toca(i){
  const P=PACES.rosi.toque
  if(!i)say('1:Oiga: '+P.join(' · ')+'. Contésteme.','rosi',nom('rosi'))
  const g=()=>elegir('Golpe '+(i+1)+' de '+P.length,['TUM','ta'].map(n=>[n,()=>{sound(n==='TUM'?'menu':'step');if(n!==P[i]){mio().x.paces='';say('3:Ahí no, mi amor. Cuando quiera, vuelve a empezar.','rosi',nom('rosi'));return}if(++i<P.length)g();else hecha('rosi')}]))
  if(dialogue)dialogue.luego=g;else g()
 }
 function hecha(h){
  const q=mio(),o=apartado(h),v=s.pandilla?.vinculos
  if(!o)return
  if(v)v[h]=Math.min(2,o.v+1)
  if(q.hechos[o.c])q.hechos[o.c].paces=1
  if(q.fuera[h])regresa(h);else delete q.frio[h]
  q.x={};q.paso=0;q.pend=h;sound('win');s.cacao+=30
  say(PACES[h].fin,h,nom(h));dialogue.luego=()=>{avisar(nom(h)+' vuelve a caminar con ustedes. +30 de cacao.');save()};save()
 }
 function pasoPaces(){
  const q=mio(),h=q.x.paces,P=PACES[h],total=P.pasos.length
  q.paso++;sound(q.paso%2?'step':'timbre')
  if(q.paso>=total){hecha(h);return}
  avisar(P.pasos[q.paso].n+'.');save()
 }

 // ───── Lo que hay en el suelo ahora mismo.
 function marcas(){
  const q=mio(),x=q.x,out=[]
  if(q.act){
   const c=C[q.act]
   if(q.fase==='oir'&&s.lugar===x.en)for(const lado of ['a','b'])out.push({x:x['p'+lado][0],y:x['p'+lado][1],n:(x.oyoa&&x.oyob?'Irse con ':'Oír a ')+nom(c[lado]),solido:1,quien:c[lado],usar:()=>oir(lado)})
   if(q.fase==='hacer'&&q.act==='cano'&&s.lugar===RIO)out.push(...marcasRio(q))
   if(q.fase==='hacer'&&q.act!=='cano'&&s.lugar===x.en&&x.pts?.[q.paso]){const p=PLAN[q.act][x.lado][q.paso],[u,v]=x.pts[q.paso];out.push({x:u,y:v,n:p.n,quien:p.quien,solido:!!p.quien,usar:hacerPaso})}
  }else if(x.paces&&s.lugar===x.en&&PACES[x.paces].pasos?.[q.paso]){
   const P=PACES[x.paces],i=x.paces==='chelo'?q.paso%2:q.paso,p=x.pts[i]
   if(p)out.push({x:p[0],y:p[1],n:P.pasos[q.paso].n,usar:pasoPaces})
  }
  return out
 }
 function figuras(){
  const t=now()
  const out=marcas().filter(m=>!/^Aguantar/.test(m.n)).map(m=>{
   const X=m.x*T_+16,Y=m.y*T_+30,d=()=>{
    if(m.dib){m.dib(X,Y);return}
    if(m.quien){person(m.quien,X,Y,0);halo(X,Y-44,.35,.9);return}
    const b=motion.matches?0:Math.round(Math.sin(t/300+m.x)*3);halo(X,Y-12,.55,.8);box(X-2,Y-26+b,4,9,'#21192b');box(X-1,Y-25+b,2,7,'#fff08a');box(X-1,Y-15+b,2,2,'#fff08a')
   }
   return {x:X,y:Y,figura:d,dibuja:d}
  })
  const q=mio()
  if(s.lugar===RIO&&q.act==='cano'&&q.fase==='hacer'){
   if(!conCuerda(q))for(const fila of [5,6,7,8]){const X=palo(fila,q.x.fase)*T_+16,Y=fila*T_+20,d=()=>{oval(ctx,X,Y+5,19,6,'#3a2418');box(X-17,Y-3,34,9,'#6e4a30');box(X-17,Y-3,34,3,'#a87848');oval(ctx,X+17,Y+1,4,5,'#c89860');box(X-24,Y+6,8,2,'#e8d8a8');box(X-27,Y+1,6,2,'#e8d8a8')};out.push({x:X,y:Y-8,figura:d,dibuja:d})}
   else{const d=()=>{for(let y=4*T_+26;y<9*T_+8;y+=5){box(9*T_+14+Math.round((y-4*T_)/5/6),y,3,4,'#e8c878')}box(9*T_+12,4*T_+22,8,6,'#8a6a40');box(9*T_+12,9*T_+2,8,6,'#8a6a40')};out.push({x:9*T_,y:4*T_,figura:d,dibuja:d})}
   if(q.x.familia){const [u,v]=q.x.tras||[s.x,s.y],X=u*T_+16,Y=v*T_+30,d=()=>{persona0('nino',X+10,Y-3,0);persona0('criandera',X,Y,0)};out.push({x:X,y:Y,figura:d,dibuja:d})}
  }
  return out
 }
 function tapa(){
  const q=mio(),o=marcas().filter(m=>m.solido).map(m=>[m.x,m.y])
  if(s.lugar===RIO&&!(q.act==='cano'&&q.fase==='hacer'&&!cerrado(q)))for(let y=5;y<=8;y++)o.push([VADO,y])
  return o
 }
 function pisar(x,y){
  const q=mio()
  if(q.act!=='cano'||q.fase!=='hacer'||s.lugar!==RIO)return
  q.x.pasos++
  if(q.x.familia){q.x.tras=q.x.ult||[15,4];q.x.ult=[x,y]}else q.x.ult=[x,y]
  const golpes=q.x.golpes
  if(y>=5&&y<=8&&(x===VADO||!conCuerda(q)))corriente();else q.x.fase++
  if(q.x.golpes>golpes)return
  // De vuelta en la orilla del pueblo con la familia.
  if(q.x.familia&&s.y>=9&&s.x>=9){
   const roto=q.x.lado==='a'?q.x.golpes>=2:q.x.pasos>90
   const v=s.vuelta
   if(v){s.vuelta=v.de||null;colocar(v.lugar,v.pie||[v.x,v.y],0)}else colocar('saman')
   sync();resolver(roto)
  }
 }
 // Mientras discuten, los dos dejan la fila; quien está en lo de las paces, también.
 const fueraDeFila=()=>{const q=mio(),r=[];if(q.act&&q.fase==='oir'&&s.lugar===q.x.en)r.push(C[q.act].a,C[q.act].b);for(const h in q.frio)if(s.lugar===CASA[h])r.push(h);return r}
 const persona0=person,sequito0=sequito
 sequito=function(){
  const r=fueraDeFila();if(!r.length)return sequito0()
  const antes=s.activos;s.activos=antes.filter((i,k)=>!k||!r.includes(heroIds[i]))
  try{return sequito0()}finally{s.activos=antes}
 }
 // El día de la crecida llueve de verdad: el mismo cielo de tormenta del juego, con su ruido.
 const tiempo0=RELOJ.tiempo
 RELOJ.tiempo=()=>s?.lugar===RIO&&mio().act==='cano'?4:tiempo0()

 function llegar(l){
  const q=mio()
  if(l.id===RIO)pide('anda-criandera','cara-criandera','habla-criandera','anda-nino','cara-chelo','cara-maru','habla-chelo','habla-maru')
  // Si se salió a medias del paso, el caño vuelve a esperar en la orilla.
  if(q.act==='cano'&&q.fase==='hacer'&&l.id===RIO){q.x.tras=null;q.x.ult=null}
  if(l.tipo==='ruta'&&night()){const h=Object.keys(q.fuera)[0]||Object.keys(q.frio)[0];if(h)avisar(q.fuera[h]?'En el fogón sobra un pocillo: el de '+nom(h)+'.':nom(h)+' cena aparte, de espaldas al fogón.')}
 }
 let dicho=0
 function vivir(){
  reponer(mio())
  const q=mio()
  for(const h in q.fuera){const i=IDX[h]
   if(s.activos.includes(i)){s.activos=s.activos.filter(k=>k!==i);avisar(nom(h)+' todavía no ha vuelto.');sync()}
   // Vuelve sola a los días, pero sigue fría hasta que alguien haga las paces.
   if(FASE8.jornada()-q.fuera[h].d>=6&&!dialogue&&!s.fight){const o=q.fuera[h];regresa(h);q.frio[h]=o;avisar(nom(h)+' volvió sin decir mucho. Las paces quedan pendientes.');save()}
  }
  // En la pelea se nota: llega con menos brío.
  if(s.fight&&!s.fight.f8frio){s.fight.f8frio=1;for(const h in q.frio){const m=s.heroes[IDX[h]];if(s.activos.includes(IDX[h])){m.brio=Math.max(0,m.brio-25);avisar(nom(h)+' pelea con la cabeza en otra parte.')}}return}
  // Ya en paz, alguien lo dice.
  if(!q.pend||mode!=='world'||dialogue||cine||RONDA.abierto()||MENU.abierto||s.fight||victory||!(plano().parada||plano().tipo==='ruta'))return
  if(!dicho){dicho=now();return}
  if(now()-dicho<4000)return
  const h=q.pend;q.pend='';dicho=0;save()
  charla([[s.lider,s.heroes[0].n,'1:Se siente distinto el camino cuando no falta nadie.'],[h,'',{chelo:'1:No se me ponga sentimental. Y la próxima, agarre el balde de una.',maru:'1:La próxima la medimos antes de discutirla, ¿sí va?',goyo:'0:Usted sabe callar. Eso no se le olvida a uno.',rosi:'1:Quien contesta el toque, se queda. Ya lo sabe.',kaiy:'0:La próxima vez pregunto yo quién hace mi guardia.'}[h]]])
 }

 // ───── Gente: quien trae el problema, y quien se apartó, en su pueblo.
 const gente=[
  ...CS.map(id=>{const c=C[id];return {k:id,en:l=>l.id===c.pueblo,cerca:l=>[l.entrada.x-6,l.entrada.y+2],si:()=>libre(id)||mio().act===id||!!mio().hechos[id],id:c.quien[0],nombre:c.quien[1],
   dice:()=>{const q=mio(),h=q.hechos[id]
    if(q.act===id)return '3:Póngase de acuerdo, mijo, que el problema no espera.'
    if(!h)return c.pide
    const p=c[h.lado==='a'?'b':'a']
    if(!h.paces&&apartado(p))return '0:¿Buscan a '+nom(p)+'? Dijo que se iba pa\' '+LUGARES[CASA[p]].nombre+'. Iba con la cara larga.'
    return {cano:'1:Los Pérez preguntan por ustedes. Ya tienen gallinas nuevas.',niebla:'1:Josecito ahora no sale sin avisar. Y silba, por si acaso.',antena:'1:Anoche sonó el aviso. Todos arriba antes que el agua.',lancha:'1:En el pueblo todavía hablan de aquella noche.'}[id]
   },abre:()=>abrir(id),pide:()=>libre(id)}}),
  ...Object.keys(PACES).map(h=>({k:'paces-'+h,en:l=>l.id===CASA[h],cerca:l=>[l.entrada.x+6,l.entrada.y+3],si:()=>!!apartado(h),id:h,nombre:h,dice:()=>PACES[h].saluda,abre:()=>buscar(h),pide:()=>true}))
 ]
 const hechos=()=>Object.keys(mio().hechos).length
 const pendientes=()=>{const q=mio();return [...Object.keys(q.fuera),...Object.keys(q.frio)]}
 FASE8.modulo({id:'conflictos',
  nuevo:()=>({act:'',fase:'',paso:0,x:{},hechos:{},fuera:{},frio:{},pend:''}),
  gente,llegar,vivir,figuras,tapa,pisar,
  cosas:()=>marcas().map(m=>({tipo:m.tipo||'sitio',x:m.x,y:m.y,n:m.n,o:{usar:m.usar},lejos:1})),
  noticias:()=>{const h=pendientes()[0];if(h)return ['Se comenta que '+nom(h)+' anda por '+LUGARES[CASA[h]].nombre+' sin querer hablar mucho.'];const id=CS.find(libre);return id?['En '+LUGARES[C[id].pueblo].nombre+' andan buscando ayuda: '+C[id].titulo.toLowerCase()+'.']:[]},
  diario:()=>[{n:'Entre nosotros',cara:()=>pendientes()[0]||'chelo',si:()=>!!mio().act||hechos()>0||pendientes().length>0,
   cuenta(){const r=CS.filter(id=>mio().hechos[id]).map(id=>nom(C[id][mio().hechos[id].lado]));return r.length?'Las veces que tocó escoger se hizo lo de '+r.join(', ')+'.':''},
   dice:()=>{const q=mio();if(q.act)return ['Hay un desacuerdo sin resolver: '+C[q.act].titulo+'.'];const p=pendientes();return p.length?p.map(h=>nom(h)+(q.fuera[h]?' se fue a ':' anda fría. Quiere estar en ').replace('fría',['maru','rosi','kaiy'].includes(h)?'fría':'frío')+LUGARES[CASA[h]].nombre+'.'):[hechos()+' de 4 desacuerdos pasados.','Todos en la fila.']}}],
  final:()=>{const q=mio(),p=Object.values(q.hechos).filter(h=>h.paces).length;return p?[{orden:56,quien:'Los que discutieron',lugar:'saman',texto:'Se pelearon por cosas que valían la pena. Y alguien caminó hasta allá a buscar al que faltaba.',gente:['chelo','maru','rosi'],hora:12}]:[]}
 })
 // El nombre del héroe es el que tenga en la partida (se lee cuando hace falta, no al cargar).
 for(const g of SITIOS.GENTE)if(g.mod==='conflictos'&&g.k.startsWith('conflictos-paces-')){const h=g.id;Object.defineProperty(g,'nombre',{get:()=>nom(h),enumerable:true})}
 return {C,CS,PACES,PLAN,abrir,marcas,libre,apartado,palo,VADO}
})()
