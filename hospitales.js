'use strict'
// Fase 08 · 10. El Hospital Central de Valencia (planta baja, consultas y cuartos) y el ambulatorio ampliado de Quíbor,
// con su gente por horas, cuatro encargos y la historia de Don Eustoquio y su hermana Clemencia.
// Arte: arte/f8-hospitales.mjs y arte/lugares/f8-hospitales-*.mjs. Tono digno: aquí nadie se burla de estar enfermo.
const HOSPITALES=(()=>{
 const mio=()=>FASE8.de('hospitales')
 const PB='f8-hospitales-pb',CONS='f8-hospitales-consulta',CUARTOS='f8-hospitales-cuartos',QUI='f8-hospitales-quibor'
 const hora=()=>s.clock%18,hoy=()=>FASE8.jornada()
 // Cinco franjas: la mañana, la visita, el cambio de turno, la tarde y la guardia de noche.
 const franja=()=>{const h=hora();return h<5?'manana':h<8?'visita':h<9.5?'relevo':h<12?'tarde':'guardia'}
 const F={manana:0,visita:1,relevo:2,tarde:3,guardia:4}
 const id=k=>'f8-hospitales-'+k
 const decir=(cara,nombre,texto,luego)=>{say(texto,cara,nombre);if(luego)dialogue.luego=luego}
 const paga=n=>{COMERCIO.ganar(s,n);avisar('+'+n+' cacaos');sound('win')}
 const mal=()=>tone(150,90,.2,'square',.05)

 // ───── La gente: dónde está en cada franja y lo que va contando. charla[] avanza cada vez que se le habla.
 const GENTE={
  milagros:{fig:'maru',n:'Recepcionista Milagros',donde:{[PB]:{manana:[9,2],visita:[9,2],relevo:[10,2],tarde:[9,2],guardia:[9,2]}},
   saludo:{guardia:'0:De noche hay una sola ventanilla y muchísimo café.',visita:'1:Hora de visita: de dos en dos, por favor, y sin comida para el paciente.'},
   charla:['1:Bienvenidos al Hospital Central. Consultas a la izquierda, cuartos a la derecha.','0:Sigan la línea amarilla o la verde. Quien no la sigue termina en la cocina.','0:Aquí una aprende a dar malas noticias con silla y las buenas de pie.','1:Ya los conozco. Pasen, pero avísenme si ven a alguien llorando solo.']},
  marisol:{fig:'artesana',n:'Señora Marisol',donde:{[PB]:{manana:[4,6],visita:[4,6],relevo:[4,6],tarde:[4,7],guardia:[4,6]}},
   charla:['3:Mi esposo está en observación. Llevo desde temprano mirando esa puerta.','0:Uno cuenta baldosas. Van trescientas doce, si no me equivoqué.','0:Cuando él tose, yo sé si es de susto o de verdad. Treinta años de oído.','1:Ya me dijeron que mejora. Ahora sí me va a saber el café.']},
  chela:{fig:'cocinera',n:'Doña Chela',donde:{[PB]:{manana:[19,4],visita:[19,4],relevo:[19,4],tarde:[19,4]}},
   charla:['1:Cafecito, mi amor, que el susto no se cura con el estómago vacío.','0:Aquí se fía el café al que espera. La empanada no: la empanada se paga.','0:Los médicos del turno de noche comen de pie. Los regaño y siguen de pie.']},
  ramiro:{fig:'abuelo',n:'Señor Ramiro',donde:{[PB]:{visita:[6,6]}},
   charla:['1:Vengo a ver a mi compadre. Le traigo el periódico y le leo solo lo bueno.','0:La visita dura poco. Por eso uno trae los cuentos ensayados.']},
  yamilet:{fig:id('yamilet'),n:'Dra. Yamilet',donde:{[CONS]:{manana:[3,3],visita:[3,3],relevo:[5,5],tarde:[3,3]}},
   charla:['0:Siéntense. Lo primero que receto es que me cuenten sin apuro qué sienten.','0:Mi letra es un secreto de Estado. La farmacéutica tiene la clave.','1:Entré a medicina porque mi mamá se cayó y yo no supe qué hacer. Ahora sé.','0:Hoy llevo doce consultas. La número trece me va a encontrar sonriendo.']},
  lisbeth:{fig:'ejecutiva',n:'Bioanalista Lisbeth',donde:{[CONS]:{manana:[12,3],visita:[12,3],relevo:[13,7],tarde:[12,3],guardia:[12,3]}},
   charla:['1:Este es mi reino: tubos, rótulos y una neverita que no se toca.','0:Una muestra batida miente. Por eso se trae caminando, sin carreras.','0:El microscopio y yo llevamos ocho años. Nunca me ha contestado mal.']},
  omaira:{fig:'abuela',n:'Señora Omaira',donde:{[CONS]:{manana:[7,6],visita:[7,6],tarde:[7,6]}},
   charla:['3:La doctora me escribió la receta y no entiendo ni mi nombre.','1:Vine por un chequeo y ya conozco a tres señoras de mi cuadra.']},
  argimiro:{fig:'tendero',n:'Don Argimiro, del depósito',si:()=>mio().sum.paso===1,donde:{[CONS]:{manana:[15,6],visita:[15,6],relevo:[15,6],tarde:[15,6],guardia:[15,6]}},charla:['0:Del depósito no sale nada sin razón. Ni con razón, a veces.']},
  eustoquio:{fig:id('eustoquio'),n:'Don Eustoquio',donde:{[CUARTOS]:{manana:[3,4],visita:[3,4],relevo:[3,4],tarde:[3,4],guardia:[3,4]}},
   saludo:{guardia:'0:De noche uno piensa de más. Siéntese, que no tengo sueño.'},
   charla:['0:Ochenta y un años y me tienen aquí por una pulmonía terca.','0:La enfermera me obliga a tomar agua. Yo obedezco, pero con dignidad.','1:Yo era carpintero. Hacía trompos que daban el doble de vueltas.']},
  coromoto:{fig:'enfermera',n:'Enfermera Coromoto',donde:{[CUARTOS]:{manana:[11,7],visita:[11,7],relevo:[11,7],tarde:[11,7]}},
   saludo:{relevo:'0:Josué, cama uno ya tomó su medicina; la dos pide cobija; la tres, visita a las seis.'},
   charla:['1:Turno de día. Camino como veinte mil pasos y ninguno de ejercicio.','0:Cada paciente es una historia. Yo anoto la medicina y me aprendo lo otro.','0:Cuando entrego el turno, entrego nombres, no números de cama.']},
  josue:{fig:id('josue'),n:'Enfermero Josué',donde:{[CUARTOS]:{relevo:[12,7],guardia:[11,7]},[PB]:{tarde:[14,6]}},
   saludo:{relevo:'0:Copiado, Coromoto. Vaya a descansar, que mañana me lo cuenta.',guardia:'0:Guardia de noche. Hablamos bajito, que aquí el sueño es medicina.'},
   charla:['1:De noche soy enfermero, mensajero, electricista y oreja.','0:A las tres de la mañana todo suena más grande. Uno revisa dos veces.','0:Mi abuela fue curandera. Me enseñó a sentarme al lado, que también cura.']},
  baptista:{fig:'doctor',n:'Dr. Baptista',donde:{[CUARTOS]:{guardia:[7,6]},[CONS]:{tarde:[14,6]}},
   saludo:{guardia:'0:Ronda de noche. Si ronca, va bien; si no ronca, también hay que mirar.'},
   charla:['0:Treinta guardias al año desde hace veinte. No me pidan la cuenta.','1:El mejor remedio para el médico de guardia es un café de Doña Chela.']},
  anyelina:{fig:'nina',n:'Anyelina',donde:{[CUARTOS]:{visita:[6,5]}},
   charla:['1:Le hice un dibujo a mi abuela. Ella dice que es un caballo. Es un perro.','0:No me dejan correr aquí. Camino rápido, que no es correr.']},
  chayo:{fig:'abuela',n:'Doña Chayo, enfermera jubilada',donde:{[QUI]:{manana:[13,6],visita:[13,6],tarde:[13,6]}},
   charla:['1:¡Na\'guará! Cuarenta años poniendo inyecciones y todavía me saludan sobándose.','0:Vaya pues: aquí las muchachas hacían de todo, desde barrer hasta partear.']},
  medico:{fig:'doctor',n:'Dr. Yépez',donde:{[QUI]:{manana:[3,4],visita:[3,4],relevo:[3,4],tarde:[3,4],guardia:[14,7]}},
   charla:['0:¡Ah mundo! Uno solo para todo el municipio, y el municipio madruga.','0:Si hay parto de noche, me buscan en moto. Si hay moto.']},
  nelida:{fig:'enfermera',n:'Enfermera Nélida',donde:{[QUI]:{manana:[7,7],visita:[7,7],relevo:[7,7],tarde:[7,7],guardia:[12,5]}},
   charla:['1:Vaya pues, tome su numerito. Aquí el primero es el que más lo necesita.','0:El cafetín lo pusimos entre todas: cada una trajo una olla.']},
  yrma:{fig:'bodeguera',n:'Señora Yrma, del cafetín',donde:{[QUI]:{manana:[17,3],visita:[17,3],relevo:[17,3],tarde:[17,3]}},
   charla:['1:Arepita pelada y suero de leche, que el de beber del otro lo da la enfermera.','0:En este ambulatorio se cura con paciencia y con papelón.']},
  // Los que solo aparecen cuando la búsqueda los pide.
  hermocrates:{fig:'abuelo',n:'Don Hermócrates',si:()=>{const p=mio().busca.paso;return p===2||p===3},donde:{carora:'calle'},charla:[]},
  clemencia:{fig:id('clemencia'),n:'Doña Clemencia',si:()=>{const p=mio().busca.paso;return p>=3&&p<=4||p>=6},donde:{bocono:'calle',[CUARTOS]:{manana:[2,5],visita:[2,5],relevo:[2,5],tarde:[2,5],guardia:[2,5]}},charla:['1:Yo que pensaba que ya no me quedaban sorpresas, mire usted.']}
 }
 const EN_CALLE={carora:[-2,3],bocono:[-2,1]}
 function posDe(k,l){
  const g=GENTE[k],d=g.donde[l.id]
  if(!d)return null
  if(g.si&&!g.si())return null
  // Clemencia está en su pueblo mientras se la busca; en el hospital, solo después del abrazo.
  if(k==='clemencia'&&(l.id===CUARTOS)!==(mio().busca.paso>=6))return null
  if(d==='calle'){const e=l.entrada,[a,b]=EN_CALLE[l.id];return [e.x+a,e.y+b]}
  return d[franja()]||null
 }
 function vecinos(l){
  if(!l?.id)return []
  const r=[]
  for(const k in GENTE){
   const p=posDe(k,l);if(!p)continue
   const g=GENTE[k]
   r.push({x:p[0],y:p[1],id:g.fig,nombre:g.n,dice:g.charla[0]||'0:…',hosp:k,pasea:false,lejos:k==='milagros'?3:2})
  }
  return r
 }
 function conversar(k){
  const g=GENTE[k],q=mio(),i=q.charlas[k]||0,fr=franja()
  const marca=k+':'+fr+':'+hoy()
  const saludo=g.saludo?.[fr]&&!q.saludos[marca]?g.saludo[fr]:''
  if(saludo){q.saludos[marca]=true;save();return decir(g.fig,g.n,saludo)}
  q.charlas[k]=i+1;save()
  decir(g.fig,g.n,g.charla[Math.min(i,g.charla.length-1)])
 }

 // ═════ Encargo 1: conseguir suero (negociando) y repartir lo que hay (a quién primero y por qué).
 const TRATO=[
  ['0:¿Suero? Me quedan pocas bolsas y tres salas pidiendo. ¿Por qué se las daría?',[['Le traigo la lista de pacientes y sus signos',2,'1:Eso sí es pedir. Con lista, uno sabe.'],['Porque sí, es urgente',0,'3:Aquí todo es urgente, muchacho.'],['Se lo pido por favor',1,'0:La cortesía ayuda. No llena bolsas.']]],
  ['0:Y si le doy más, la otra sala se queda corta. ¿Qué propone?',[['Que las guarde y ya veremos',0,'3:Ya veremos no es un plan.'],['Cambiamos: les llevo sales de rehidratación oral y ellos ceden bolsas',2,'1:¡Ajá! Para quien puede beber, las sales sirven igual. Bien pensado.'],['Que la otra sala se arregle',0,'3:La otra sala también tiene gente.']]],
  ['0:Última: ¿me devuelve las que sobren?',[['Las que sobren vuelven hoy mismo, anotadas',2,'1:Anotado y firmado. Así da gusto.'],['Si sobran, por ahí quedan',0,'3:Lo que queda por ahí, se vence.'],['Le invito un café y hablamos',1,'0:El café se lo acepto. La respuesta, después.']]]
 ]
 const CASOS=[
  {k:'nina',n:'Niña de 4 años',que:'Diarrea desde anoche, boca seca y llora sin lágrimas.',pq:'Los niños se secan muy rápido y ya da señales',otras:['Llegó primero','Su mamá es la que más pide'],u:1},
  {k:'abuelo',n:'Señor de 82',que:'Fiebre alta, confundido y no quiere tomar nada.',pq:'Es mayor, está confundido y no puede beber',otras:['Es el de más edad y punto','Está en la cama más cercana'],u:2},
  {k:'embarazada',n:'Embarazada',que:'Vomita todo lo que bebe desde ayer.',pq:'No retiene líquidos y son dos a cuidar',otras:['Para que se vaya tranquila','Porque vino con la familia'],u:3},
  {k:'obrero',n:'Muchacho insolado',que:'Mareado por el sol. Puede beber a sorbos.',pq:'Puede beber: sales y sombra, y suero solo si sobra',otras:['Es joven y fuerte, que aguante','Que se vaya a su casa'],u:4},
  {k:'cansado',n:'Señor cansado',que:'Dice que un suerito «le da ánimo». Come y bebe bien.',pq:'No lo necesita: se le explica con respeto',otras:['Se le pone para que no moleste','No se le atiende'],u:5}
 ]
 let trato=null,reparto=null
 function negociar(){
  trato={i:0,puntos:0,dicho:''};verTrato()
 }
 function verTrato(){
  const t=trato,[pregunta,ops]=TRATO[t.i]
  RONDA.mostrar({titulo:'El depósito',subtitulo:'Negocie con Don Argimiro · '+(t.i+1)+' de 3',texto:(t.dicho?t.dicho+' ':'')+pregunta.slice(2),volver:()=>{trato=null;RONDA.salir()},
   acciones:ops.map(([txt,pts,resp])=>[txt,()=>{t.puntos+=pts;t.dicho=resp.slice(2);sound('menu');if(++t.i<3)return verTrato()
    const q=mio(),n=t.puntos>=5?4:3;q.sum.paso=2;q.sum.bolsas=n;q.sum.dadas=[];save();const dicho=t.dicho;trato=null;RONDA.salir();poblar()
    decir('tendero','Don Argimiro, del depósito','0:'+dicho+'|'+(n===4?'1:Llévese cuatro bolsas. Y vuelva cuando quiera negociar así.':'0:Tres bolsas. Es lo que hay. Repártanlas con cabeza.'),()=>avisar('◆ Lleve el suero a la enfermería y decida a quién primero.'))}]),
   pintar(c){
    const L=FASE8.lapiz;L.caja(c,0,0,640,416,'#4a5a6a');for(let y=40;y<300;y+=70){L.caja(c,20,y+46,600,10,'#8a6a4a');for(let x=30;x<600;x+=46){L.caja(c,x,y+10+(x%3)*4,30,36-(x%3)*4,['#d8f0f4','#e8e0c8','#c8e0c0'][(x+y)%3]);L.caja(c,x+8,y+4+(x%3)*4,14,8,'#3a7a8a')}}
    L.caja(c,0,300,640,116,'#8a5a3a');L.busto(c,'tendero',60,208,Math.min(3,trato&&trato.puntos>=3?1:0),2);L.figura(c,s.lider,450,390,3,false,3)
    L.caja(c,240,330,220,40,'#f4efe0');L.letra(c,'Confianza: '+'■'.repeat(trato?.puntos||0)+'□'.repeat(Math.max(0,6-(trato?.puntos||0))),350,357,{tam:16,lado:'center',color:'#2b2545',borde:null})
   }})
 }
 function repartir(){
  reparto={elegido:null,msg:''};verReparto()
 }
 function verReparto(){
  const q=mio().sum,r=reparto,quedan=q.bolsas-q.dadas.length,pend=CASOS.filter(c=>!q.dadas.includes(c.k))
  const el_=r.elegido&&CASOS.find(c=>c.k===r.elegido)
  const acc=el_?[...[el_.pq,...el_.otras].sort((a,b)=>FASE8.azar(a+el_.k,89)-FASE8.azar(b+el_.k,89)).map(t=>[t,()=>razonar(el_,t)]),['Pensarlo mejor',()=>{r.elegido=null;verReparto()}]]
   :pend.map(c=>[c.n,()=>{r.elegido=c.k;r.msg='';verReparto()}])
  RONDA.mostrar({titulo:'¿A quién primero?',subtitulo:'Quedan '+quedan+' bolsas de suero',texto:(r.msg?r.msg+' ':'')+(el_?el_.n+': '+el_.que+' ¿Por qué ahora?':'Elija a quién atender ahora. Toque uno para leer su caso.'),volver:()=>{reparto=null;RONDA.salir()},acciones:acc,
   pintar(c){
    const L=FASE8.lapiz;L.caja(c,0,0,640,416,'#d4e0e4');L.caja(c,0,0,640,60,'#2f8a9a');L.letra(c,'ENFERMERÍA',320,38,{tam:20,lado:'center'})
    CASOS.forEach((k,i)=>{const y=72+i*68,hecho=q.dadas.includes(k.k);L.caja(c,16,y,608,60,k.k===r.elegido?'#ffe8a0':hecho?'#b8d8b0':'#f8fcfc');L.caja(c,16,y,8,60,'#2f8a9a')
     L.letra(c,k.n+(hecho?' · atendido':''),36,y+22,{tam:15,color:'#1c3848',borde:null});L.letra(c,k.que,36,y+46,{tam:12,color:'#3a5868',borde:null,max:570})})
    for(let i=0;i<quedan;i++){L.caja(c,600-i*24,14,16,30,'#d8f0f4');L.caja(c,604-i*24,8,8,8,'#fff8ec')}
   },
   tocar(x,y){const i=Math.floor((y-72)/68),k=CASOS[i];if(k&&!q.dadas.includes(k.k)){r.elegido=k.k;r.msg='';verReparto()}}})
 }
 function razonar(caso,razon){
  const q=mio().sum,r=reparto,urgente=Math.min(...CASOS.filter(c=>!q.dadas.includes(c.k)).map(c=>c.u))
  if(caso.u!==urgente){mal();r.elegido=null;r.msg='Coromoto niega con la cabeza: hay alguien que no puede esperar más que '+caso.n.toLowerCase()+'.';return verReparto()}
  if(razon!==caso.pq){mal();r.msg='«El orden está bien; la razón, piénsela otra vez», dice Coromoto.';return verReparto()}
  q.dadas.push(caso.k);sound('menu');r.elegido=null;r.msg='Bien: '+caso.n.toLowerCase()+', atendido.';save()
  if(q.dadas.length<q.bolsas)return verReparto()
  q.paso=3;save();reparto=null;RONDA.salir();poblar()
  decir('enfermera','Enfermera Coromoto','1:Así se reparte: primero quien más lo necesita, y al resto se le explica.|0:'+(q.bolsas===4?'Alcanzó hasta para el muchacho. Buen trato hizo usted.':'Al muchacho le di sales, sombra y agua a sorbos. Está mejor.'),()=>paga(40))
 }

 // ═════ Encargo 2: la muestra, a tiempo y sin correr (batida no sirve).
 const TOPE=14,PASOS=110
 function pisar(x,y){
  const q=s?.f8?.hospitales;if(!q||q.muestra.paso!==1)return
  const m=q.muestra
  m.pasos++
  if(posicion().corre){m.batida++;if(m.batida===5)avisar('El tubo se bate: pare un momento, o vaya paso a paso.')}
  else if(m.batida>0)m.batida--
  if(m.batida>=TOPE){m.paso=0;mal();avisar('La muestra se batió. Pídale otra a Coromoto, con calma.');save()}
  else if(m.pasos>PASOS){m.paso=0;mal();avisar('Se pasó la hora de la muestra. Vaya por otra, sin dar vueltas.');save()}
 }
 function darMuestra(){
  const m=mio().muestra;m.paso=1;m.pasos=0;m.batida=0;save()
  decir('enfermera','Enfermera Coromoto','0:Lleve este tubo al laboratorio, con Lisbeth.|0:Sin carreras: si se bate, pare a que se asiente. Y no se entretenga por ahí.',()=>avisar('◆ Lleve la muestra al laboratorio sin correr.'))
 }
 function entregar(){
  const m=mio().muestra;m.paso=2;save()
  decir('ejecutiva','Bioanalista Lisbeth','1:Entera, rotulada y sin espuma. ¡Así da gusto!|0:Ya la meto. El resultado sube a sala en la tarde.',()=>paga(25))
 }

 // ═════ Encargo 3: traducir la letra del médico.
 const RECETA=[
  ['Amoxic. 500 mg · 1 cáps. c/8h x 7d','¿Cómo se toma la amoxicilina?',['Una cápsula cada 8 horas, 7 días seguidos','8 cápsulas una vez, el día 7','Una cada 7 horas durante 8 días'],'«c/8h x 7d» es cada ocho horas por siete días, aunque ya se sienta bien.'],
  ['Paracet. 500 mg VO · SOS si T° > 38','¿Y el paracetamol?',['Por la boca, solo si la fiebre pasa de 38','A las 38 horas, pase lo que pase','Solo si llama al SOS de emergencias'],'«VO» es por la boca y «SOS», solo si hace falta.'],
  ['Control en 72h · abund. líquidos','¿Qué más dice abajo?',['Volver en tres días y tomar bastante líquido','Volver en 72 días y no tomar nada','Controlar 72 líquidos distintos'],'Setenta y dos horas son tres días.']
 ]
 let letra=null
 function traducir(){letra={i:0,fallos:0,msg:''};verLetra()}
 function garabato(c,t,x,y){
  // La frase escrita a la carrera: cada letra baila y se une con la siguiente.
  c.font='italic bold 24px "Segoe Script","Comic Sans MS",cursive';c.textAlign='left';c.fillStyle='#1c2a6a'
  let u=x;for(let i=0;i<t.length;i++){const d=((i*37)%9)-4;c.fillText(t[i],u,y+d);u+=c.measureText(t[i]).width-1.5}
  c.strokeStyle='#1c2a6a';c.lineWidth=1.5;c.beginPath();c.moveTo(x,y+10);for(let i=x;i<u;i+=16)c.quadraticCurveTo?.(i+8,y+10+((i*13)%11)-5,i+16,y+9);c.stroke()
 }
 function verLetra(){
  const L=letra,[escrito,preg,ops,expl]=RECETA[L.i]
  RONDA.mostrar({titulo:'La letra del médico',subtitulo:'Renglón '+(L.i+1)+' de 3',texto:(L.msg?L.msg+' ':'')+preg,volver:()=>{letra=null;RONDA.salir()},
   acciones:[...[0,1,2].sort((a,b)=>FASE8.azar(escrito+a,71)-FASE8.azar(escrito+b,71)).map(i=>[ops[i],()=>{
     if(i){L.fallos++;mal();L.msg='La señora Omaira frunce el ceño: eso no puede ser. '+expl;return verLetra()}
     sound('menu');L.msg='¡Eso es!';if(++L.i<RECETA.length)return verLetra()
     const q=mio();q.letra.paso=2;save();const limpio=!L.fallos;letra=null;RONDA.salir()
     decir('abuela','Señora Omaira','1:¡Ahora sí! Lo copio en letra de cristiano y lo pego en la nevera.'+(limpio?'|1:A la primera. Usted debería ser farmacéutico.':''),()=>paga(limpio?30:20))
    }]),['Preguntar a la farmacéutica',()=>{L.msg=expl;L.fallos++;verLetra()}]],
   pintar(c){
    const P=FASE8.lapiz;P.caja(c,0,0,640,416,'#8a6a4a');P.caja(c,40,20,560,376,'#fbf8ee');P.caja(c,40,20,560,54,'#d8e8f0')
    P.letra(c,'HOSPITAL CENTRAL · RÉCIPE',320,54,{tam:18,lado:'center',color:'#1c3848',borde:null})
    RECETA.forEach((r,i)=>{const y=140+i*90;if(i===L.i)P.caja(c,52,y-34,536,58,'#fff0a8');P.caja(c,64,y+24,512,1,'#c8d8e0');garabato(c,r[0],70,y)})
   }})
 }

 // ═════ Encargo 4: acompañar a quien espera.
 const RATOS=[
  ['Marisol se retuerce las manos. «¿Y si es algo malo?»',[['Sentarse a su lado y dejarla hablar',2,'Habla de cómo se conocieron en una fiesta patronal. Respira mejor.'],['Decirle que seguro no es nada',0,'«Usted no sabe eso», contesta. Y tiene razón.'],['Cambiar de tema enseguida',1,'Contesta por cortesía, mirando la puerta.']]],
  ['Lleva desde temprano sin comer nada.',[['Traerle un café y una galleta',2,'Se lo toma a sorbos. «Ni me había dado cuenta del hambre».'],['Recordarle que tiene que ser fuerte',0,'Aprieta los labios y no dice más.'],['Ofrecerle su asiento',1,'«Gracias, mijo, así está bien».']]],
  ['«Quisiera preguntarle cosas a la doctora y después se me olvidan».',[['Anotar juntos las preguntas en un papel',2,'Salen cinco. La tercera la hace sonreír.'],['Buscar por su cuenta qué enfermedad es',0,'Se asusta más con cada nombre.'],['Decirle que la doctora ya sabe qué hacer',1,'Asiente, sin convencerse.']]],
  ['Se le aguan los ojos. No dice nada.',[['Quedarse callado, sin irse',2,'Al rato ella habla: «Gracias por no preguntarme nada».'],['Contarle un chiste',1,'Sonríe a medias.'],['Dejarla sola para no molestar',0,'Cuando vuelve, sigue mirando la puerta.']]]
 ]
 let rato=null
 function acompanar(){rato={i:0,calma:0,msg:''};verRato()}
 function verRato(){
  const r=rato,[t,ops]=RATOS[r.i]
  RONDA.mostrar({titulo:'En la sala de espera',subtitulo:'Con la señora Marisol',texto:(r.msg?r.msg+' ':'')+t,volver:()=>{rato=null;RONDA.salir()},
   acciones:ops.map(([txt,pts,resp])=>[txt,()=>{r.calma+=pts;r.msg=resp;sound('menu');if(++r.i<RATOS.length)return verRato()
    const q=mio(),bien=r.calma>=6;q.espera.paso=2;q.espera.calma=r.calma;save();rato=null;RONDA.salir()
    decir(id('yamilet'),'Dra. Yamilet','1:Señora Marisol: su esposo está estable. Mañana desayuna en casa.|1:'+(bien?'Y veo que no esperó sola. Eso también ayuda a curar.':'Venga, pase a verlo. Lo está pidiendo.'),()=>paga(bien?30:15))}]),
   pintar(c){
    const P=FASE8.lapiz;P.caja(c,0,0,640,416,'#c8dce0');P.caja(c,0,260,640,156,'#b8ccd4');P.caja(c,440,40,130,220,'#2b2545');P.caja(c,446,46,118,214,'#4a8a9a');P.caja(c,540,150,10,10,'#e8b83c')
    for(const x of [90,190,290]){P.caja(c,x,250,80,20,'#3a7ab0');P.caja(c,x+6,190,68,60,'#4a8ac0');P.caja(c,x+10,270,8,40,'#5a5468');P.caja(c,x+62,270,8,40,'#5a5468')}
    P.figura(c,'artesana',230,330,0,false,3);P.figura(c,s.lider,r.calma>=2?312:380,330,1,false,3)
    const h=Math.floor(3+r.i*2);P.caja(c,60,50,70,70,'#f8fcfc');P.letra(c,h+':00',95,94,{tam:20,lado:'center',color:'#1c3848',borde:null})
    for(let i=0;i<8;i++)P.caja(c,200+i*24,30,18,18,i<r.calma?'#ffd23e':'#8aa0a8')
   }})
 }

 // ═════ La historia: Don Eustoquio y su hermana Clemencia, separados desde 1986.
 function eustoquio(){
  const q=mio(),b=q.busca,n=GENTE.eustoquio.n,cara=id('eustoquio')
  if(b.paso===0&&(q.charlas.eustoquio||0)>=1)return decir(cara,n,'0:¿Sabe qué me quita el sueño? Mi hermana Clemencia.|0:No la veo desde hace cuarenta años.|3:Mamá murió, ella se fue a Lara de auxiliar y yo me vine. Se perdieron las cartas.|0:La última decía que estaba en un ambulatorio, en Quíbor. ¿Usted que anda tanto…?',()=>{b.paso=1;save();avisar('◆ Busque el archivo del ambulatorio de Quíbor.')})
  if(b.paso===3)return decir(cara,n,'3:¿En Boconó? ¿Y no le cree? Normal. A mí me han prometido muchas cosas.|1:Llévele esto: el trompo que le tallé cuando cumplió diez. Este es el mío, el gemelo.|0:El de ella tiene una C por debajo. Si lo guardó, va a saber.',()=>{b.paso=4;save();poblar();avisar('◆ Lleve el trompo a Boconó.')})
  if(b.paso>=1&&b.paso<6)return decir(cara,n,['','0:En Quíbor, en el ambulatorio. Allí guardan hasta las pulgas en carpetas.','0:¿Carora? Ella hacía un dulce de leche que callaba a la gente.','','0:El trompo, en Boconó. Con cuidado, que tiene la punta vieja.','1:¿Ya viene? Ay, Dios. Pásenme el peine.'][b.paso])
  if(b.paso>=6)return decir(cara,n,'1:Cuarenta años, y todavía me regaña por no abrigarme. Qué felicidad.')
  conversar('eustoquio')
 }
 function archivo(){
  const b=mio().busca
  if(b.paso<1)return decir(null,'Archivo','0:Carpetas amarradas con pabilo, una por familia. Huelen a tiempo.')
  const primera=b.paso===1
  RONDA.mostrar({titulo:'El archivo viejo',subtitulo:'Personal del ambulatorio, 1986',texto:'Una ficha amarillenta con foto: «Rondón, Clemencia. Auxiliar». Y al margen, a lápiz: «Se fue a Carora, a casa de Don Hermócrates, el del dulce».',volver:()=>cerrar(),acciones:[['Copiar el dato',()=>cerrar()]],
   pintar(c){const P=FASE8.lapiz;P.caja(c,0,0,640,416,'#6a4a3a');P.caja(c,90,30,460,356,'#e8d8a8');P.caja(c,120,70,120,140,'#c8b488');P.figura(c,id('clemencia'),180,200,0,false,3)
    P.letra(c,'RONDÓN, Clemencia',270,100,{tam:20,color:'#3a2418',borde:null});P.letra(c,'Cargo: auxiliar',270,140,{tam:15,color:'#3a2418',borde:null});P.letra(c,'Ingreso: 1984',270,170,{tam:15,color:'#3a2418',borde:null});P.letra(c,'Egreso: 1986',270,200,{tam:15,color:'#3a2418',borde:null})
    P.letra(c,'→ Carora, donde Don Hermócrates',320,300,{tam:16,lado:'center',color:'#2a3a8a',borde:null});P.letra(c,'(el del dulce de leche)',320,330,{tam:14,lado:'center',color:'#2a3a8a',borde:null})}})
  function cerrar(){RONDA.salir();if(primera){b.paso=2;save();poblar();avisar('◆ Pregunte por Don Hermócrates en Carora.')}}
 }
 function hermocrates(){
  const b=mio().busca,n=GENTE.hermocrates.n
  if(b.paso===2)return decir('abuelo',n,'1:¡Ah mundo! ¿Clemencia, la del dulce de leche? Aquí vivió dos años.|0:Venía del ambulatorio con las manos oliendo a alcohol y se ponía a batir la paila.|0:Se me fue a Boconó, detrás de un trabajo de partera. Allá la neblina y allá ella.',()=>{b.paso=3;save();poblar();avisar('◆ Búsquela en Boconó.')})
  decir('abuelo',n,'0:En Boconó, mano. Pregunte por la que hace el dulce y regaña sabroso.')
 }
 function clemencia(){
  const b=mio().busca,n=GENTE.clemencia.n,cara=id('clemencia')
  if(b.paso===3)return decir(cara,n,'3:¿Eustoquio? Usted perdone, pero a ese nombre yo lo enterré hace años.|0:Cualquiera viene con un cuento. Si de verdad lo conoce, tráigame algo de él.',()=>{b.visto=true;save();avisar('◆ Vuelva con Don Eustoquio y cuéntele.')})
  if(b.paso===4)return decir(cara,n,'0:A ver… un trompo.|3:Espere.|1:Mire el mío. La C. Treinta y pico de años en la cartera.|1:Deme una hora para cerrar la casa. Me voy para Valencia hoy mismo.',()=>{b.paso=5;save();poblar();avisar('◆ Clemencia va en camino. Espérela en los cuartos del hospital.')})
  if(b.paso>=6)return decir(cara,n,'1:Me quedo hasta que le den de alta. Y después, ya veremos quién cuida a quién.')
  conversar('clemencia')
 }
 // El encuentro se ve: entra por la puerta, camina hasta la cama y entonces se abrazan.
 let llegada=null
 const RUTA=[[8,1],[8,2],[8,5],[5,5],[4,5],[4,4]]
 function caminante(){
  const t=motion.matches?1:Math.min(1,(now()-llegada.t)/4200),n=RUTA.length-1,i=Math.min(n-1,Math.floor(t*n)),k=t*n-i,a=RUTA[i],b=RUTA[i+1]
  const dx=b[0]-a[0],dy=b[1]-a[1]
  return {t,x:(a[0]+dx*k)*32+16,y:(a[1]+dy*k)*32+28,dir:t>=1?1:dx<0?1:dx>0?2:dy<0?3:0}
 }
 function figuras(l){
  // En Quíbor, la puerta a la ampliación se ve en la pared del ambulatorio.
  if(/^int-ambulatorio/.test(l?.id||'')&&s&&aqui()==='quibor'){
   const puerta=()=>{const c=(x,y,w,h,k)=>{ctx.fillStyle=k;ctx.fillRect(x,y,w,h)}
    c(352,18,32,46,'#21192b');c(354,20,28,44,'#3a7a6a');c(357,24,10,16,'#a8dce4');c(369,24,10,16,'#a8dce4');c(357,44,22,16,'#2f6a5a');c(377,42,3,4,'#e8b83c')
    c(342,6,52,13,'#21192b');c(343,7,50,11,'#f4f8fa');ctx.font='bold 8px monospace';ctx.textAlign='center';ctx.fillStyle='#2f6a5a';ctx.fillText('AMPLIACIÓN',368,15)}
   return [{x:368,y:64,figura:puerta,dibuja:puerta}]
  }
  if(l?.id!==CUARTOS||!s?.f8?.hospitales)return []
  pide('anda-'+id('clemencia'))
  const r=[]
  // Pacientes acostados en sus camas: la cabeza en la almohada.
  for(const [x,piel,pelo] of [[5,'#c4814f','#2a1a26'],[14,'#e2ac86','#d4d0dc']]){
   const paint=()=>{const X=x*32+16,Y=3*32+8;oval(ctx,X,Y,8,8,pelo);oval(ctx,X,Y+3,6,6,piel);ctx.fillStyle='#3a2438';ctx.fillRect(X-4,Y+2,2,1);ctx.fillRect(X+2,Y+2,2,1)}
   r.push({x:x*32+16,y:3*32+30,figura:paint,dibuja:paint})
  }
  if(llegada){const p=caminante(),paint=()=>{const im=ART['anda-'+id('clemencia')];oval(ctx,p.x,p.y,11,4,'#1a113060');if(im)spr(ctx,im,(p.t<1&&!motion.matches?[1,2,3,2][Math.floor(now()/150)%4]:0)*32,p.dir*40,32,40,Math.round(p.x-16),Math.round(p.y-38))};r.push({x:p.x,y:p.y,figura:paint,dibuja:paint})}
  return r
 }
 function encuentro(){
  RONDA.mostrar({titulo:'Cuarenta años después',subtitulo:'Sala A del Hospital Central',texto:'Eustoquio dice «¿Clemen?». Ella le arregla el cuello de la pijama, como antes, y ya no pueden soltarse.',volver:()=>fin(),acciones:[['Dejarlos solos',()=>fin()]],
   pintar(c){FASE8.lapiz.lamina(c,'f8-hospitales-lamina-encuentro')}})
  function fin(){RONDA.salir();llegada=null;mio().busca.paso=6;save();poblar()
   decir(id('eustoquio'),GENTE.eustoquio.n,'1:Cuarenta años, muchacho. Yo ya no lo esperaba.|1:Gracias. El trompo suyo se lo queda usted: ya no lo necesitamos para reconocernos.',()=>paga(60))}
 }
 // Quieto, el tubo se asienta: andar en tramos cortos es lo que hace un buen mensajero.
 function asentar(){
  const m=s.f8?.hospitales?.muestra
  if(!m||m.paso!==1||!m.batida||posicion().anda){quieto=0;return}
  if(!quieto)quieto=now();else if(now()-quieto>160){quieto=now();m.batida--}
 }
 let quieto=0
 function vivir(){
  if(!s)return
  asentar()
  if(llegada&&!llegada.hecho&&s.lugar===CUARTOS&&!dialogue&&!RONDA.abierto()&&caminante().t>=1){llegada.hecho=true;decir(id('eustoquio'),GENTE.eustoquio.n,'3:…¿Clemen?|1:¡Clemen! ¡Estás igualita! Mentira: estás vieja. ¡Igualita!',encuentro)}
  if(llegada&&s.lugar!==CUARTOS)llegada=null
  const l=s.lugar
  if(![PB,CONS,CUARTOS,QUI].includes(l)){ultima='';return}
  const f=franja()+hoy()
  if(f!==ultima){const antes=ultima;ultima=f;if(antes){poblar();avisar({manana:'Amanece en la sala: ronda de la mañana.',visita:'Hora de visita.',relevo:'Cambio de turno.',tarde:'Turno de la tarde.',guardia:'Empieza la guardia de noche.'}[franja()])}}
 }
 let ultima=''
 function llegar(l){
  llegada=null
  if(![PB,CONS,CUARTOS,QUI].includes(l?.id)){ultima='';return}
  const q=mio()
  ultima=franja()+hoy()
  if(!q.visitas.includes(hoy())){q.visitas.push(hoy());if(q.visitas.length>8)q.visitas.shift();save()}
  if(l.id===CUARTOS&&q.busca.paso===5)llegada={t:now(),hecho:false}
 }

 // ───── Hablar.
 function menuDe(k){
  const g=GENTE[k],q=mio(),op=[{n:'Conversar',f:()=>conversar(k)}]
  if(k==='coromoto'){
   if(q.sum.paso===0)op.push({n:'¿Hace falta algo?',f:()=>{q.sum.paso=1;save();poblar();decir(g.fig,g.n,'3:Se acabó el suero en la sala y hay cinco esperando.|0:Don Argimiro, del depósito, está en el laboratorio. Vaya a pedirle, con argumentos.',()=>avisar('◆ Negocie el suero en el laboratorio.'))}})
   if(q.sum.paso===2)op.push({n:'Repartir el suero',f:repartir})
   if(q.muestra.paso===0)op.push({n:'Llevar una muestra',f:darMuestra})
  }
  if(k==='josue'&&q.sum.paso===2)op.push({n:'Repartir el suero',f:repartir})
  if(k==='lisbeth'&&q.muestra.paso===1)return entregar()
  if(k==='argimiro')return negociar()
  if(k==='omaira'&&q.letra.paso<2)op.push({n:'Ayudarla con la receta',f:traducir})
  if(k==='marisol'&&q.espera.paso<2)op.push({n:'Acompañarla un rato',f:acompanar})
  if(op.length===1)return conversar(k)
  op.push({n:'Hasta luego'})
  MENU.abrir(g.n,op)
 }
 function hablar(v){
  const k=v?.g?.hosp
  if(!k)return false
  if(k==='eustoquio')eustoquio()
  else if(k==='hermocrates')hermocrates()
  else if(k==='clemencia')clemencia()
  else menuDe(k)
  return true
 }
 function llama(v){
  const k=v?.g?.hosp;if(!k)return null
  const q=mio(),b=q.busca.paso
  if(k==='coromoto'&&(q.sum.paso===0||q.sum.paso===2||q.muestra.paso===0))return '#92efda'
  if(k==='lisbeth'&&q.muestra.paso===1)return '#92efda'
  if(k==='argimiro'||k==='omaira'&&q.letra.paso<2||k==='marisol'&&q.espera.paso<2)return '#92efda'
  if(k==='eustoquio'&&(b===0||b===3)||k==='hermocrates'&&b===2||k==='clemencia'&&(b===3||b===4))return '#8fd0ff'
  return null
 }

 // ───── Cosas y puertas.
 const cosa=(x,y,n,usar,lejos=2)=>({tipo:'sitio',x,y,n,lejos,o:{usar}})
 const entrar=(a,en,titulo)=>FASE8.pasar(a,en,titulo)
 function cosas(l){
  if(!l?.id)return []
  if(/^int-hospital/.test(l.id)&&aqui()==='valencia')return [cosa(10,2,'Ascensor a hospitalización',()=>entrar(PB,[10,11],'Hospital Central'))]
  if(/^int-ambulatorio/.test(l.id)&&aqui()==='quibor')return [cosa(11,2,'Pasillo de la ampliación',()=>entrar(QUI,[9,11],'Ambulatorio de Quíbor'))]
  if(l.id===QUI)return [cosa(14,5,'Archivo viejo',archivo),cosa(17,4,'Cafetín',()=>merienda('Señora Yrma, del cafetín','bodeguera')),cosa(6,3,'Laboratorio',()=>decir(null,'Laboratorio','0:Un microscopio prestado, tubos lavados y un cuaderno donde se anota todo.'))]
  if(l.id===PB)return [cosa(19,5,'Cafetín',()=>merienda('Doña Chela','cocinera')),cosa(14,1,'Cartelera',()=>decir(null,'Cartelera','0:Jornada de vacunación el sábado. Se busca donante de sangre O positivo.|0:Visitas: de dos en dos y con las manos lavadas.'))]
  if(l.id===CONS)return [cosa(12,4,'Mesón del laboratorio',()=>mio().muestra.paso===1?entregar():decir(null,'Laboratorio','0:Frascos rotulados en fila. Cada uno es alguien esperando una respuesta.'))]
  return []
 }
 function merienda(nombre,cara){
  if(franja()==='guardia')return decir(cara,nombre,'0:De noche solo queda el termo. Sírvase usted, y deje la tapa puesta.')
  MENU.abrir(nombre,[{n:'Café (5 cacaos)',f:()=>compra(5,cara,nombre,'1:Recién colado. Con eso aguanta hasta el relevo.')},{n:'Arepa (15 cacaos)',f:()=>compra(15,cara,nombre,'1:Calientica y con queso. Coma sentado, que de pie no alimenta.',restore)},{n:'Nada, gracias'}])
 }
 function compra(precio,cara,nombre,dice,f){
  if((s.cacao||0)<precio)return avisar('No alcanza el cacao.')
  s.cacao-=precio;f?.();sound('menu');save();decir(cara,nombre,dice)
 }
 function secretos(l){
  if(l?.id!==QUI||mio().busca.paso!==1)return []
  return [{x:14,y:5,luz:'azul'}]
 }
 function final(){
  const q=s?.f8?.hospitales;if(!q)return []
  const r=[]
  if(q.busca.paso>=6)r.push({orden:16,quien:'Eustoquio y Clemencia',texto:'Don Eustoquio salió del hospital del brazo de su hermana. Ahora discuten por el dulce de leche.',lamina:'f8-hospitales-lamina-encuentro',gente:[id('eustoquio'),id('clemencia')],pueblo:'valencia'})
  if(q.sum.paso===3||q.espera.paso===2)r.push({orden:17,quien:'El Hospital Central',texto:'En la guardia de noche todavía cuentan cómo se repartió el suero: primero quien más lo necesitaba.',lugar:CUARTOS,x:8,y:8,gente:[id('josue'),id('yamilet')],hora:14,pueblo:'valencia'})
  return r.slice(0,2)
 }
 const diario=()=>{
  if(!s?.f8?.hospitales)return []
  return [{n:'Hospital y ambulatorio',cara:'enfermera',si:()=>mio().visitas.length>0,
   dice:()=>{const b=mio().busca.paso;return ['Hay camas, turnos y gente esperando.','Don Eustoquio busca a su hermana. Pista: el ambulatorio de Quíbor.','Pista: Carora, donde Don Hermócrates.','Clemencia está en Boconó.','Llevar el trompo a Clemencia, en Boconó.','Clemencia va en camino a los cuartos del hospital.','Eustoquio y Clemencia se reencontraron.'][b]}}]
 }
 const noticias=()=>s?.f8?.hospitales?.busca.paso>=6?['En Valencia, dos hermanos se reencontraron después de cuarenta años. Dicen que alguien caminó mucho.']:[]

 FASE8.modulo({id:'hospitales',
  nuevo:()=>({visitas:[],charlas:{},saludos:{},sum:{paso:0,bolsas:0,dadas:[]},muestra:{paso:0,pasos:0,batida:0},letra:{paso:0},espera:{paso:0,calma:0},busca:{paso:0,visto:false}}),
  objetos:[{k:'consulta',en:l=>l.id==='valencia',fijo:()=>[17,34],alto:72,n:()=>'Consulta y hospitalización',arte:[0,0],usar:()=>entrar(PB,[10,11],'Hospital Central'),pide:()=>!mio().visitas.length}],
  cosas,vecinos,hablar,llama,figuras,vivir,pisar,llegar,secretos,final,diario,noticias,
  imagenes:['anda-'+id('clemencia')]})
 return {franja,GENTE,CASOS,TRATO,RECETA,RATOS,TOPE,llegando:()=>llegada}
})()
