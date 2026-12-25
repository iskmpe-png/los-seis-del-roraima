'use strict'
// Encargos de los vecinos de Santa Rosalía que faltaban por ayudar: seis historias cortas,
// dos sombras del Olvido y lo que cada vecino aporta en el duelo. Todo se guarda en s.barragan.rosalia.
const ROSALIA=(()=>{
 const K=BARRAGAN.kit
 const {oro,marfil,jade,tinta}=K.colores
 const datos=()=>{
  const d=s.barragan.rosalia
  return d&&typeof d==='object'&&d.e?d:(s.barragan.rosalia={e:{},som:{}})
 }
 const suyo=k=>datos().e[k]||{p:0}
 const poner=(k,cambios)=>{datos().e[k]={...suyo(k),...cambios};save()}

 // ---- Gente. [figura, nombre]
 const CLARA=['abuela','Maestra Clara'], WILMER=['nino','Wilmer'], EVARISTO=['director','Señor Evaristo'], TOBIAS=['abuelo','Don Tobías'],
  NESTOR=['tendero','Don Néstor'], YELITZA=['llanera','Yelitza'], YOLANDA=['bodeguera','Doña Yolanda'], CHAYO=['tejedora','Señora Chayo'],
  DULCE=['enfermera','Enfermera Dulce'], ALTA=['cocinera','Señora Altagracia'], NINOSKA=['estudiante','Ninoska'], LUZ=['nina','Luz Marina'], PUEBLO=['','Santa Rosalía']
 const GENTE=[CLARA,WILMER,EVARISTO,TOBIAS,NESTOR,YELITZA,YOLANDA,CHAYO,DULCE,ALTA,NINOSKA,LUZ]
 const pedir=()=>{
  pide(...GENTE.flatMap(([id])=>['cara-'+id,'anda-'+id]),'anda-nina','anda-artesana','anda-abuela',
   ...['patio','azoteas','azoteas-tarde','jardin','corral','balcon','cosas'].map(n=>'barragan-rosalia-'+n))
 }

 // ---- Pintura común.
 const sala=id=>g=>K.fondo(g,id)
 // Una cosa de la hoja suelta: 0 gallo, 1 gallo cantando, 2 cuatro, 3 arpa.
 function cosa(g,n,x,y,k=2){
  const im=ART['barragan-rosalia-cosas']
  const [sx,w]=[[0,32],[32,32],[64,32],[96,48]][n]
  if(im)g.drawImage(im,sx,0,w,48,Math.round(x-w*k/2),Math.round(y-46*k),w*k,48*k)
 }
 const tarde=t=>motion.matches?0:t
 // Todo lo que se pinta por código va en el mismo píxel de 2×2 que las láminas.
 const par=v=>Math.round(v/2)*2
 const punto=(g,x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(par(x),par(y),par(w),par(h))}
 const BAYER=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
 // Placa con volumen: contorno, canto claro arriba y a la izquierda, sombra abajo y a la derecha.
 function bulto(g,x,y,w,h,color){
  x=par(x);y=par(y);w=par(w);h=par(h)
  punto(g,x-2,y,w+4,h,tinta);punto(g,x,y-2,w,h+4,tinta);punto(g,x,y,w,h,color)
  punto(g,x,y,w,2,'#fff2d070');punto(g,x,y,2,h,'#fff2d040');punto(g,x,y+h-4,w,4,'#1c0c3060');punto(g,x+w-2,y,2,h,'#1c0c3048')
 }
 // Tablero de madera con vetas y clavos, para los juegos de mesa.
 function tablero(g,x,y,w,h,color){
  bulto(g,x,y,w,h,color)
  for(let j=y+10;j<y+h-6;j+=16)for(let i=x+6+(j*7)%40;i<x+w-30;i+=74){punto(g,i,j,22,2,'#1c0c3048');punto(g,i+10,j+2,26,2,'#fff2d026')}
  for(const a of [x+6,x+w-10])for(const b of [y+6,y+h-10]){punto(g,a,b,4,4,tinta);punto(g,a,b,2,2,'#c4c0d0')}
 }
 // Dibujito hecho a letras (una letra = un píxel de 2×2), con su contorno.
 function dibujo(g,x,y,filas,paleta){
  x=par(x);y=par(y)
  filas.forEach((f,j)=>[...f].forEach((c,i)=>{if(c!=='.')punto(g,x+i*2-2,y+j*2,6,2,tinta),punto(g,x+i*2,y+j*2-2,2,6,tinta)}))
  filas.forEach((f,j)=>[...f].forEach((c,i)=>{if(c!=='.')punto(g,x+i*2,y+j*2,2,2,paleta[c])}))
 }
 const nota=(g,x,y)=>dibujo(g,x,y,['...oooo.','...oCCoo','...o..oo','...o....','...o....','.ooo....','oCooo...','oooo....','.oo.....'],{o:oro,C:'#fff2c0'})
 // Haz de luz tramado, de (x0,y0) con ancho a0 a (x1,y1) con ancho a1.
 function haz(g,x0,y0,a0,x1,y1,a1,color){
  for(let y=par(Math.min(y0,y1));y<Math.max(y0,y1);y+=2){
   const k=(y-y0)/(y1-y0),c=x0+(x1-x0)*k,a=a0+(a1-a0)*k
   for(let x=par(c-a/2);x<c+a/2;x+=2){
    const borde=1-Math.abs(x-c)/(a/2+1),lleno=Math.min(1,borde*2)*(1-k*.55)*13
    if(BAYER[(y>>1)&3][(x>>1)&3]<lleno)punto(g,x,y,2,2,color)
   }
  }
 }
// Figura, mochila de la líder y Maru, en el sitio que toque.
 const reparto=quien=>(g,t)=>{
  if(quien)K.caminante(g,quien,320,284,t,2)
  K.caminante(g,s.lider,224,314,0,2,2)
  K.caminante(g,'maru',416,314,0,2,1)
 }
 const alado=quien=>(g,t)=>{
  if(quien)K.caminante(g,quien,344,316,t,2)
  K.caminante(g,s.lider,236,318,0,2,2)
  K.caminante(g,'maru',166,320,0,2,2)
 }
 // La página: lámina, figuras y el rótulo con el retrato.
 function cuadro(titulo,persona,texto,acciones,o={}){
  pedir()
  const [id,nombre]=persona
  RONDA.mostrar({titulo,subtitulo:o.sub||'Santa Rosalía del Monte',texto:(id?nombre+' · ':'')+texto,
   acciones:[...acciones,['Salir a la calle',K.volver]],volver:K.volver,tocar:o.tocar,tecla:o.tecla,
   pintar(g,t){
    ;(o.fondo||sala('plaza'))(g,t)
    ;(o.figuras===undefined?reparto(id):o.figuras)?.(g,t)
    o.pintar?.(g,t)
    K.bloque(g,2,322,636,92,'#34253e',oro)
    if(id)K.rostro(g,id,10,318,t)
    K.letras(g,nombre,id?112:24,354,510,oro,26)
    K.letras(g,o.pie||'Vecinos ayudados: '+(K.apoyo()+hechos())+' de 9',id?112:24,393,600-(id?112:24),jade,20)
   }})
 }
 // Una conversación por turnos; al último turno salen las decisiones.
 function charla(titulo,turnos,fin=[],o={},i=0){
  const [persona,texto,extra]=turnos[i]
  const ultimo=i===turnos.length-1
  cuadro(titulo,persona,texto,ultimo?fin:[['Adelante',()=>charla(titulo,turnos,fin,o,i+1)]],{...o,...extra})
 }

 // ---- Los seis encargos. sitio: dónde se retoma cada momento.
 const titulo=e=>'Encargo · '+e.n
 const en=(e,p)=>{const q=e.pasos[p][0];return typeof q==='function'?q(suyo(e.k)):q}
 // Pasa al momento siguiente y lleva al grupo por la calle.
 function seguir(k,cambios,recado,o={}){
  const e=ENCARGOS.find(q=>q.k===k)
  poner(k,{p:suyo(k).p+1,...cambios})
  const sitio=en(e,suyo(k).p)
  if(sitio===s.barragan.sitio){momento(k);return}
  K.reparto(titulo(e),[sitio],o.guardias||[],recado,()=>momento(k),!!o.noche)
 }
 const ir=(k,sitio,cambios,recado,o)=>['Ir a '+K.lugares[sitio][0],()=>seguir(k,cambios,recado,o)]
 function momento(k){
  const e=ENCARGOS.find(q=>q.k===k),p=suyo(k).p
  s.barragan.sitio=en(e,p)
  e.pasos[p][1]()
 }
 function cerrar(k){poner(k,{fin:true});s.barragan.apuntes.push(ENCARGOS.find(q=>q.k===k).logro());save()}
 const final=(k,sitio)=>[['Seguir hablando',()=>K.visitar(sitio)]]

 // ================= La coral (Escuela) =================
 const VOCES=['baja','media','alta']
 const TARIMAS=[[180,276,'nino'],[320,250,'nina'],[460,224,'nina']]
 const VERSOS=[[2,0,1],[1,2,0,2],[0,2,1,1,0,2]]
 const patio=sala('rosalia-patio')
 function coro(g,t,luz=-1){
  TARIMAS.forEach(([x,y,id],i)=>{
   const viva=luz===i, salto=viva&&!motion.matches?8:0
   if(viva){haz(g,x,y-136,26,x,y+6,104,'#fff0a0b0')}
   K.caminante(g,id,x,y-salto,viva?t:0,2)
   bulto(g,x-34,y+14,68,20,viva?oro:'#34253e')
   K.letras(g,VOCES[i].toUpperCase(),x,y+29,66,viva?tinta:marfil,14,'center')
   if(viva)nota(g,x+26,y-96)
  })
 }
 function ensayo(aviso=''){
  const d=suyo('coral'),n=d.v||0,verso=VERSOS[n]
  let j=0,cero=null,tocada=-1,hasta=0,ahora=0
  const cantar=i=>{
   tocada=i;hasta=ahora+500
   if(i!==verso[j]){ensayo('Yuleisi se dobla de la risa: esa voz no era. No pasa nada, ahí va el verso otra vez.');return}
   if(++j<verso.length)return
   if(n<VERSOS.length-1){poner('coral',{v:n+1});ensayo(['¡Así! Ese verso estaba derechito.','Eso estuvo mejor que en la escuela. Falta el largo.'][n]);return}
   seguir('coral',{v:n+1},'')
  }
  cuadro('Encargo · La coral del turpial',WILMER,(aviso?aviso+' ':'')+'Verso '+(n+1)+' de 3, con '+verso.length+' entradas. Mire quién canta y repítalo en el mismo orden: toque las tarimas o use los botones.',
   [...VOCES.map((v,i)=>['Voz '+v,()=>cantar(i)]),['Oír otra vez',()=>ensayo()]],{fondo:patio,figuras:null,
    pie:motion.matches?'Orden: '+verso.map(i=>VOCES[i]).join(', '):'Verso '+(n+1)+' de 3',
    tocar(x,y){const i=TARIMAS.findIndex(q=>Math.abs(x-q[0])<52&&y>q[1]-100&&y<q[1]+40);if(i>=0)cantar(i)},
    tecla(k){const i=['1','2','3'].indexOf(k);if(i<0)return false;cantar(i);return true},
    pintar(g,t){
     ahora=t;cero??=t
     let luz=-1
     if(t<hasta)luz=tocada
     else if(!j&&!motion.matches){
      const u=(t-cero)%(verso.length*900+1400)-500
      if(u>=0&&u<verso.length*900&&u%900<650)luz=verso[Math.floor(u/900)]
     }
     coro(g,t,luz)
     for(let i=0;i<verso.length;i++)bulto(g,320-verso.length*13+i*26,14,18,18,i<j?oro:'#34253e')
    }})
 }
 const coralClara=()=>charla('Encargo · La coral del turpial',[
  [CLARA,'{Mijo|Mija}, venga, que le voy a pedir algo y no quiero que me oiga el cuadro. Aquí había una coral: catorce muchachos y yo, que no sé cantar pero sé mandar callar.'],
  [CLARA,'En octubre llegó un papel. La coral cantaría únicamente el Himno al Comandante. Cuarenta y dos estrofas. La primera dice que él es alto como un samán. La segunda, que es más alto que el samán.'],
  [CLARA,'Llegaron hasta la octava y Wilmer levantó la mano pa’ preguntar si el samán no se ofendía. Esa misma tarde cerraron la coral «por falta de entusiasmo».'],
  [CLARA,'Yo sé que siguen ensayando: en un patio del barrio, entre las sábanas de Yuraima. Se les está perdiendo la canción del turpial, la de aquí, porque sin alguien que les marque se va cada quien por su tono.'],
  [CLARA,'Vaya usted, que a usted no lo siguen. A mí me tienen puesto un guardia que me cuenta hasta los estornudos.']
 ],[ir('coral',3,{},'El patio de la coral está detrás de las casas del barrio.')],{fondo:sala('escuela')})
 const coralPatio=()=>{
  if(suyo('coral').v){ensayo('Seguimos donde quedamos.');return}
  charla('Encargo · La coral del turpial',[
   [WILMER,'¡Alto! Santo y seña. Mentira, no tenemos, lo estábamos pensando. Pase, que usted trae cara de no saber cantar y eso tranquiliza.'],
   [WILMER,'Yo soy Wilmer, el bajo. Tengo nueve años. Me quedé ronco con la gripe de agosto, no se me quitó y me ascendieron.'],
   [WILMER,'Rosmary va en el medio y se come la letra. Yuleisi es la alta. Alta de voz, no se confunda, que es la más chiquita. Cada quien tiene su tarima pa’ que se note.'],
   [WILMER,'El problema es que nadie se acuerda de quién entra cuándo. La maestra lo marcaba con la mano: abajo, en el medio, arriba. Nosotros cantamos, usted mira y después nos lo marca. Si se equivoca, Yuleisi se ríe. Pero ella se ríe de todo.']
  ],[['Levantar la mano',()=>ensayo()]],{fondo:patio,figuras:(g,t)=>{coro(g,t);K.caminante(g,s.lider,92,318,0,2,2)}})
 }
 const coralDecide=()=>charla('Encargo · La coral del turpial',[
  [WILMER,'Así mismito lo hacía la maestra, pero ella además ponía cara. Ya la canción está entera, desde el turpial hasta las moras.'],
  [WILMER,'Ahora la cosa seria. Nos la sabemos y no se la podemos cantar a nadie. Rosmary quiere cantarla debajo del balcón, pa’ que él oiga lo que es bueno.'],
  [WILMER,'Yuleisi dice que en la cola del mercado, que las señoras llevan dos horas paradas y no tienen ni quién les converse. Yo soy bajo: yo canto donde me digan. Usted es el público de prueba. Decida.']
 ],[['Debajo del balcón',()=>seguir('coral',{d:'balcon'},'Catorce muchachos en fila india hasta la plaza. Que la ronda no los desarme antes de empezar.')],
   ['En la cola del mercado',()=>seguir('coral',{d:'cola'},'Catorce muchachos en fila india hasta el mercado, con las camisas de gala al revés pa’ no llamar la atención.')]],
  {fondo:patio,figuras:(g,t)=>{coro(g,t);K.caminante(g,s.lider,92,318,0,2,2)}})
 // El balcón del Palacio Municipal: la lámina, el comandante asomado y la balaustrada otra vez por delante.
 function balconada(g){
  K.cuerpo(g,3,320,180,2)
  const im=ART['barragan-rosalia-balcon']
  if(im)g.drawImage(im,240,130,160,66,240,130,160,66)
 }
 const coralCanta=()=>{
  const balcon=suyo('coral').d==='balcon'
  const figuras=(g,t)=>{
   if(balcon)balconada(g);else{K.caminante(g,'tendero',92,270,t,2);K.caminante(g,'abuela',548,270,t,2)}
   for(let i=0;i<7;i++){const x=176+i*48,y=(balcon?288:278)+i%2*16;K.caminante(g,i%2?'nina':'nino',x,y,tarde(t+i*130),2,balcon?3:0)}
   K.caminante(g,s.lider,76,316,0,2,balcon?2:0);K.caminante(g,'maru',564,316,0,2,balcon?1:0)
  }
  charla('Encargo · La coral del turpial',balcon?[
   [PUEBLO,'Se paran los catorce debajo del balcón. Barragán sale con la boina torcida y los brazos abiertos. «¡Epa! ¿Eso es pa’ mí? ¡Canten, pues, canten, que hoy estoy de buenas!»'],
   [PUEBLO,'Empiezan. Es una canción sobre un turpial que le guarda las moras más maduras a quien llega tarde. A la mitad, el comandante ya no sonríe: está moviendo los labios.'],
   [PUEBLO,'Se da cuenta de que se la sabe, se tapa la boca y ordena cerrar el balcón. Nadie obedece. El encargado de las puertas está ocupado sonándose la nariz.'],
   [WILMER,'¿Vio? Se la sabe. Y quien se sabe esa canción no puede ser malo del todo. Bueno, sí puede. Pero le cuesta más. Cuando usted nos necesite, avise, que la coral ya no se vuelve a guardar.']
  ]:[
   [PUEBLO,'Cantan en la cola del mercado. Nadie aplaude, porque todos tienen las bolsas en la mano. Una señora le cuida el puesto a otra pa’ que se ponga adelante.'],
   [PUEBLO,'Don Néstor sale con el delantal y baja media santamaría para que rebote el sonido. Un señor que iba de mal humor desde el año pasado pide la parte del turpial otra vez.'],
   [PUEBLO,'La de la punta dice que ya lleva dos horas en la cola y que, por ella, se demoren otro tanto.'],
   [WILMER,'Nos pagaron con un cambur. Uno. Lo partimos en catorce y a mí me tocó la punta negra, por bajo. Cuando usted nos necesite, avise, que la coral ya no se vuelve a guardar.']
  ],[['Aplaudir a la coral',()=>{cerrar('coral');cuadro('Encargo · La coral del turpial',WILMER,'Aplauso voluntario. El primero en meses. Lo vamos a anotar.',final('coral',balcon?4:7),{fondo:sala(balcon?'rosalia-balcon':'mercado'),figuras})}]],
  {fondo:sala(balcon?'rosalia-balcon':'mercado'),figuras})
 }

 // ================= El recado en papagayos (Alcaldía) =================
 const COLORIN={Rojo:'#e05048',Amarillo:'#f7be46',Verde:'#3ca46c',Azul:'#4c8cd8',Blanco:'#f4f0e4',Morado:'#8c58b8',Naranja:'#f08434',Rosado:'#f098bc',Negro:'#38303c'}
 const CLAVE=[['QUÉ PASA',{Rojo:'requisan',Amarillo:'regalan',Verde:'prestan'}],['QUÉ COSA',{Azul:'instrumentos',Blanco:'libros',Morado:'gallinas'}],['CUÁNDO',{Naranja:'el jueves',Rosado:'el domingo',Negro:'hoy'}]]
 const VUELTA=[['DÓNDE',{Verde:'en los sacos',Azul:'en el pozo',Rojo:'bajo la cama'}],['QUIÉN',{Amarillo:'las señoras',Blanco:'los muchachos',Morado:'usted'}],['PREGUNTA',{Naranja:'¿y al jefe?',Rosado:'¿quién paga?',Negro:'¿hay café?'}]]
 function papagayo(g,x,y,color,t,i){
  x=par(x+(motion.matches?0:Math.sin(t/500+i*2)*6));y=par(y+(motion.matches?0:Math.cos(t/420+i)*4))
  // La cola de pabilo con sus lazos.
  for(let k=0;k<46;k++)punto(g,x+Math.sin(k/6+i)*7-k*1.3,y+28+k*2,2,2,marfil)
  for(let k=1;k<4;k++){const q=k*14;dibujo(g,x+Math.sin(q/6+i)*7-q*1.3-6,y+28+q*2-4,['A...B','AA.BB','AAoBB','AA.BB','A...B'],{A:'#f7be46',B:'#e05048',o:'#fff2c0'})}
  // El rombo en cuatro paños: dos con luz y dos en sombra.
  for(let k=-28;k<=28;k+=2){
   const w=par(k<-4?(28+k)*1.05:(28-k)*.78)
   punto(g,x-w-2,y+k,w*2+4,2,tinta);punto(g,x-w,y+k,w*2,2,color)
   if(k<-4){punto(g,x-w,y+k,w,2,'#fff2d060');punto(g,x,y+k,w,2,'#1c0c3030')}
   else{punto(g,x-w,y+k,w,2,'#1c0c3038');punto(g,x,y+k,w,2,'#1c0c3068')}
  }
  punto(g,x-2,y-30,4,2,tinta);punto(g,x-2,y+30,4,2,tinta)
  punto(g,x,y-28,2,56,'#6a4030');punto(g,x-22,y-4,44,2,'#6a4030')
 }
 function carrete(g,tabla){
  tabla.forEach(([n,m],c)=>{
   const x=14+c*206
   tablero(g,x,222,200,88,'#f4e4c0')
   K.letras(g,n,x+100,239,190,'#7a2c3c',15,'center')
   Object.entries(m).forEach(([color,q],i)=>{
    bulto(g,x+9,249+i*20,14,13,COLORIN[color])
    K.letras(g,color+': '+q,x+32,261+i*20,162,tinta,13)
   })
  })
 }
 const textoClave=tabla=>tabla.map(([n,m])=>n+' — '+Object.entries(m).map(([c,q])=>c+': '+q).join(', ')).join('. ')+'.'
 const cielo=sala('rosalia-azoteas'), cieloTarde=sala('rosalia-azoteas-tarde')
 function volar(puestos=[],aviso=''){
  const n=puestos.length
  const elegir=c=>{
   const van=[...puestos,c]
   if(van.length<3){volar(van);return}
   if(van.join()==='Rojo,Azul,Naranja'){seguir('papagayo',{},'El recado ya va en el aire. Crucen por las calles de atrás hasta el techo del mercado, donde Don Néstor va a contestar.',{guardias:[0]});return}
   const dice=van.map((q,i)=>CLAVE[i][1][q]).join(' ')
   volar([], 'Tobías entrecierra los ojos: «Ahí dice: '+dice+'. Néstor se me va a aparecer con un saco». Se bajan y se vuelven a armar.')
  }
  cuadro('Encargo · Recado en papagayos',TOBIAS,(aviso?aviso+' ':'')+'El recado es: «El jueves requisan los instrumentos». Van en este orden: qué pasa, con qué cosa y cuándo. Papagayo '+(n+1)+' de 3. La clave del carrete: '+textoClave(CLAVE),
   [...Object.keys(CLAVE[n][1]).map(c=>[c,()=>elegir(c)]),...n?[['Bajar los papagayos',()=>volar()]]:[]],
   {fondo:cielo,figuras:(g,t)=>{K.caminante(g,'abuelo',80,222,t,2);K.caminante(g,s.lider,148,222,0,2,2)},pie:'Papagayos en el aire: '+n+' de 3',
    pintar(g,t){puestos.forEach((c,i)=>papagayo(g,236+i*104,66+i%2*26,COLORIN[c],t,i));carrete(g,CLAVE)}})
 }
 function leer(aviso=''){
  const opciones=['En el pozo, los muchachos. ¿Hay café?','En los sacos, las señoras. ¿Y al jefe?','Bajo la cama, usted. ¿Quién paga?']
  cuadro('Encargo · Recado en papagayos',NESTOR,(aviso?aviso+' ':'')+'Tobías ya contestó que sí llegó. Ahora me toca leer a mí, pero dejé los lentes en la bodega. Allá arriba van tres: verde, amarillo y naranja. La clave de vuelta es otra: '+textoClave(VUELTA)+' ¿Qué dicen?',
   opciones.map((o,i)=>[o,()=>{if(i===1)decidirCuatros();else leer('«No, {mijo|mija}, eso no puede ser. A '+(i?'mí debajo de la cama no me cabe nada':'ese pozo le cae agua')+'». Mire otra vez, color por color.')}]),
   {fondo:cieloTarde,figuras:(g,t)=>{K.caminante(g,'tendero',528,222,t,2);K.caminante(g,s.lider,460,222,0,2,1)},
    pintar(g,t){['Verde','Amarillo','Naranja'].forEach((c,i)=>papagayo(g,130+i*104,66+i%2*26,COLORIN[c],t,i));carrete(g,VUELTA)}})
 }
 const decidirCuatros=()=>charla('Encargo · Recado en papagayos',[
  [NESTOR,'Los cuatros de verdad van en los sacos vacíos, debajo de las conchas de yuca. Las señoras de la cola se los llevan uno por uno, como quien carga mercado.'],
  [NESTOR,'El detalle es que si la ronda no consigue ni uno, voltean el pueblo al revés. Yo tengo en el depósito treinta cuatricos de cartón, de una piñata que nadie pagó.'],
  [NESTOR,'¿Qué le decimos al jefe? ¿Le entregamos los de cartón, muy serios, o le decimos que aquí no queda ninguno?']
 ],[['Entregarle los de cartón',()=>seguir('papagayo',{d:'carton'},'Lleven la respuesta a la alcaldía, donde Evaristo está esperando con el acta en blanco.',{guardias:[3]})],
   ['Decirle que no queda ninguno',()=>seguir('papagayo',{d:'nada'},'Lleven la respuesta a la alcaldía. Evaristo espera con la máquina puesta.',{guardias:[3]})]],
  {fondo:cieloTarde,figuras:(g,t)=>{K.caminante(g,'tendero',350,318,t,2);K.caminante(g,s.lider,260,318,0,2);for(let i=0;i<3;i++)cosa(g,2,432+i*56,318)}})
 const evaristo=()=>charla('Encargo · Recado en papagayos',[
  [EVARISTO,'Buenas. Tome asiento y no se siente. Soy Evaristo Paredes, mecanógrafo de esta alcaldía desde que la cinta se mojaba con saliva. He pasado a máquina cinco alcaldes, tres puentes y ningún puente terminado.'],
  [EVARISTO,'Esta mañana me dictaron esto. Léalo de reojo: «Decreto Ochenta y Siete. Se requisa todo cuatro, tambora, maraca y furruco. El único instrumento autorizado es el aplauso».'],
  [EVARISTO,'Pasan a recogerlos el jueves. Yo no lo puedo decir: el teléfono tiene un zumbido que antes no tenía y en cada pared hay un retrato con los ojos muy bien pintados.'],
  [EVARISTO,'Pero de muchacho yo volaba papagayos con Tobías, con Néstor y con la difunta mamá de Yuraima, y teníamos clave de colores. Nadie mira pa’ arriba en un pueblo donde todo el mundo camina mirando el piso.'],
  [EVARISTO,'Llévele estos tres a Tobías, a la azotea de la imprenta. Por las calles de atrás, {mijo|mija}, y que la ronda no sospeche.']
 ],[ir('papagayo',6,{},'Con los papagayos debajo del brazo hasta la imprenta. Que no los alumbre la ronda.',{guardias:[3]})],{fondo:sala('alcaldia')})
 const azotea=()=>charla('Encargo · Recado en papagayos',[
  [TOBIAS,'¿Evaristo? ¿Todavía está vivo ese bicho? Traiga pa’ acá. La clave la pintamos en el carrete hace cuarenta años. Si no la borró la lluvia, ahí está.'],
  [TOBIAS,'Primero sale el grande: qué pasa. Después, con qué cosa. De último, el día. Usted escoge los colores y yo corro, que todavía corro. Poquito.']
 ],[['Armar los papagayos',()=>volar()]],{fondo:cielo,figuras:(g,t)=>{K.caminante(g,'abuelo',360,318,t,2);K.caminante(g,s.lider,270,318,0,2)}})
 const acta=()=>{
  const carton=suyo('papagayo').d==='carton'
  const figuras=(g,t)=>{K.cuerpo(g,carton?4:3,318,286);if(carton)cosa(g,2,386,290);K.caminante(g,'director',478,290,t,2);K.caminante(g,s.lider,168,312,0,2,2);K.caminante(g,'maru',96,314,0,2,2)}
  charla('Encargo · Recado en papagayos',carton?[
   [PUEBLO,'Pasan los días. El jueves la ronda entra a la alcaldía con la caja. Barragán saca un cuatro, lo rasguea y suena a galleta. «Ajá… Ese es un sonido muy patriótico, compatriotas. ¡Muy patriótico! Tráiganme otro».'],
   [EVARISTO,'Redacté el acta así: «Recibidos treinta instrumentos de cartón en perfecto estado». No mentí en una sola palabra. Cuarenta años de oficio.'],
   [EVARISTO,'Y los de verdad andan por ahí, durmiendo en los sacos. El día que haga falta música, va a sobrar. Dígale a Tobías que me debe un carrete.']
  ]:[
   [PUEBLO,'Pasan los días. El jueves la ronda no consigue ni una cuerda. «¿Cómo es la cosa? ¿Un pueblo entero y ni un cuatro? ¿Por qué?». Le contestan que por la situación. Barragán se queda callado: esa frase es de él.'],
   [EVARISTO,'Me pidió un informe. Le entregué veintidós páginas. Va por la tercera y se ha dormido dos veces.'],
   [EVARISTO,'Y los de verdad andan por ahí, durmiendo en los sacos. El día que haga falta música, va a sobrar. Dígale a Tobías que me debe un carrete.']
  ],[['Guardar el acta',()=>{cerrar('papagayo');cuadro('Encargo · Recado en papagayos',EVARISTO,'Archivado. En la letra C, de «cosas que no pasaron».',final('papagayo',1),{fondo:sala('alcaldia')})}]],{fondo:sala('alcaldia'),figuras})
 }

 // ================= Las tarjetas (Imprenta) =================
 const SIMETRICAS='AÁHIMOTUVWXY'
 const PALABRAS={BODA:'BODA',PARRANDA:'PARRANDA',DOMINGO:'DOMINGO',CALLADITOS:'CALLADITOS'}
 // Los tipos de la bandeja: cada letra con su cara de plomo (al revés) y dos trampas al derecho.
 function bandeja(palabra){
  const letras=[...new Set(palabra)],trampas=letras.filter(l=>!SIMETRICAS.includes(l)).slice(0,2)
  return [...letras.map(l=>({l,esp:true})),...trampas.map(l=>({l,esp:false}))].sort((a,b)=>peso(a)-peso(b))
 }
 const peso=q=>(q.l.charCodeAt(0)*37+(q.esp?0:13))%29
 function glifo(g,l,x,y,espejo,color,tam){
  g.save();g.translate(x,y);if(espejo&&!SIMETRICAS.includes(l))g.scale(-1,1)
  K.letras(g,l,0,0,tam,color,tam,'center')
  g.restore()
 }
 function componer(palabra,listo,puesto=[],prueba=false,aviso=''){
  const tipos=bandeja(palabra),n=palabra.length
  const sacada=[...puesto].reverse()
  const bien=puesto.length===n&&sacada.every((q,i)=>q.l===palabra[i]&&(q.esp||SIMETRICAS.includes(q.l)))
  const poner1=i=>{if(!prueba&&puesto.length<n)componer(palabra,listo,[...puesto,tipos[i]])}
  const acciones=prueba?(bien?[['Colgar a secar',listo]]:[['Desarmar y volver',()=>componer(palabra,listo)]])
   :[...tipos.map((q,i)=>['Tipo '+(i+1)+' · '+q.l,()=>poner1(i),puesto.length>=n]),
    ['Quitar el último',()=>componer(palabra,listo,puesto.slice(0,-1)),!puesto.length],['Sacar prueba',()=>componer(palabra,listo,puesto,true),puesto.length<n]]
  const paso=Math.min(56,Math.floor(560/n)),x0=320-paso*n/2
  const texto=prueba?(bien?'¡Salió limpiecita! «'+palabra+'», derechita y sin una letra volteada.':'Mire lo que salió. Lo que entra primero en el plomo sale de último en el papel, y la letra al derecho imprime al revés.')
   :(aviso?aviso+' ':'')+'Componga «'+palabra+'». El componedor se llena de izquierda a derecha y el papel lo lee como en un espejo: la última letra va de primera y cada tipo al revés. Mire bien la cara de cada tipo antes de tomarlo: los botones llevan el mismo número.'
  cuadro('Encargo · Tarjetas sin padrino',TOBIAS,texto,acciones,{fondo:sala('imprenta'),figuras:null,pie:'Palabra: '+palabra,
   tecla(k){
    if(k==='backspace'){if(prueba||!puesto.length)return false;componer(palabra,listo,puesto.slice(0,-1));return true}
    const i=+k-1
    if(!/^[1-9]$/.test(k)||i>=tipos.length)return false
    poner1(i);return true
   },
   tocar(x,y){
    if(y>=196&&y<290){const i=Math.floor((x-(320-tipos.length*32))/64);if(i>=0&&i<tipos.length)poner1(i)}
   },
   pintar(g){
    tablero(g,24,22,592,150,'#6a4434')
    K.letras(g,prueba?'PRUEBA EN PAPEL':'COMPONEDOR',320,45,560,oro,16,'center')
    if(prueba){
     bulto(g,x0-14,60,paso*n+28,94,'#fbf4dc')
     sacada.forEach((q,i)=>glifo(g,q.l,Math.round(x0+i*paso+paso/2),126,!q.esp,tinta,Math.min(44,paso)))
    }else{
     bulto(g,x0-10,142,paso*n+20,12,'#c8a060')
     for(let i=0;i<n;i++){
      const x=Math.round(x0+i*paso),q=puesto[i]
      bulto(g,x+4,72,paso-8,68,q?'#a8a4b4':'#52343c')
      if(q)glifo(g,q.l,x+Math.round(paso/2),120,q.esp,tinta,Math.min(36,paso-10))
     }
    }
    if(prueba)return
    tipos.forEach((q,i)=>{
     const x=320-tipos.length*32+i*64
     bulto(g,x+6,198,52,80,'#8d8898')
     bulto(g,x+10,204,44,50,'#c4c0d0')
     punto(g,x+6,260,52,2,'#1c0c3060')
     glifo(g,q.l,x+32,242,q.esp,tinta,34)
     K.letras(g,String(i+1),x+32,273,50,marfil,15,'center')
    })
   }})
 }
 const novia=reparto('llanera')
 const tarjetas=()=>charla('Encargo · Tarjetas sin padrino',[
  [TOBIAS,'Siéntese en esa caja, que la silla la tiene ocupada el plomo. Yelitza y Argenis se casan el sábado y me pidieron las tarjetas antes que la bendición, como debe ser.'],
  [TOBIAS,'El caso es que hay una ordenanza: toda invitación del municipio empieza con «El Comandante tiene el honor de invitarle», con la cara de él arriba. Y el que invita, habla. Cuatro horas de discurso con el sancocho montado.'],
  [TOBIAS,'Yo las puedo hacer sin eso, pero me faltan ojos: los míos ya trabajan por turnos. Aquí el tipo se arma al revés, como la letra en un espejo, y la última va de primera. Usted lo pone en el componedor y yo saco la prueba.']
 ],[['Arremangarse',()=>seguir('tipos',{},'')]],{fondo:sala('imprenta')})
 const primeras=()=>{
  if(suyo('tipos').v){componer(PALABRAS.PARRANDA,llevar,[],false,'«BODA» ya está seca. Falta la palabra que de verdad importa.');return}
  componer(PALABRAS.BODA,()=>{poner('tipos',{v:1});primeras()},[],false,'Primero la grande.')
 }
 const llevar=()=>seguir('tipos',{},'Yelitza está en la plaza esperando ver la prueba. Llévensela antes de que se manche.')
 const yelitza=()=>charla('Encargo · Tarjetas sin padrino',[
  [YELITZA,'¿Usted es el cajista nuevo? Le quedó preciosa la P. Ahora escúcheme una cosa: yo no me caso con ese señor de padrino de discurso.'],
  [YELITZA,'Argenis dice que lo dejemos hablar, que total... Argenis le dice «total» a todo. Total, me le tuve que declarar yo.'],
  [YELITZA,'Tobías propone dos salidas. Una: le imprimimos a él una tarjeta aparte, con su cara y con el domingo, y a la gente la verdad. La otra: a él no se le manda nada y se avisa de boca en boca, calladitos. ¿Usted qué haría?']
 ],[['Una tarjeta aparte con el domingo',()=>seguir('tipos',{d:'domingo'},'Volvamos a la imprenta: falta componer la última palabra.')],
   ['Ni una tarjeta para él',()=>seguir('tipos',{d:'boca'},'Volvamos a la imprenta: falta componer la última palabra.')]],{figuras:novia})
 const ultima=()=>{
  if(suyo('tipos').u){boda();return}
  const boca=suyo('tipos').d==='boca'
  componer(boca?PALABRAS.CALLADITOS:PALABRAS.DOMINGO,()=>{poner('tipos',{u:1});boda()},[],false,boca?'La tarjeta de los invitados lleva un recado abajo, bien grande.':'La tarjeta del Comandante lleva el día equivocado, bien grande.')
 }
 function boda(){
  const boca=suyo('tipos').d==='boca'
  charla('Encargo · Tarjetas sin padrino',boca?[
   [PUEBLO,'Pasa la semana. No se imprime nada para él. Las tarjetas dicen «calladitos», y así llegan: por el fondo, de dos en dos, con las ollas envueltas en toallas.'],
   [PUEBLO,'La parranda fue en silencio hasta que la abuela de Argenis dijo que ella no había llegado a vieja pa’ bailar sin bulla. Prendieron el radio a todo volumen.'],
   [TOBIAS,'Yelitza pregunta si usted baila. Le dije que sí. Si no sabe, ahí aprende. Y yo me apunto pa’ lo que venga, que todavía me queda tinta.']
  ]:[
   [PUEBLO,'La tarjeta del Comandante dice «domingo». Las otras sesenta dicen sábado y viajan escondidas dentro de las arepas.'],
   [PUEBLO,'Llega el sábado y la boda sale completa, con sancocho caliente y sin un solo discurso.'],
   [PUEBLO,'El domingo él llega con la banda de gala a un patio donde solo quedan una olla lavada y el perro de la casa. Le habla al perro cuarenta minutos. El perro es el primero que se para.'],
   [TOBIAS,'Yelitza dice que fue la mejor boda de Santa Rosalía: la de verdad y la otra. Yo me apunto pa’ lo que venga, que todavía me queda tinta.']
  ],[['Brindar con los novios',()=>{cerrar('tipos');cuadro('Encargo · Tarjetas sin padrino',TOBIAS,'Guarde una prueba de recuerdo. Con la letra al derecho, se entiende.',final('tipos',6),{fondo:sala('imprenta')})}]],{fondo:sala('imprenta')})
 }

 // ================= El Mariscal (Las Acacias) =================
 const HECHOS=[['Peñita sale y deja la puerta sin pasador','LA PUERTA'],['Peñita habla con su mamá en la bodega','LA LLAMADA'],['El Mariscal se va detrás de la gallina','LA GALLINA'],['El gallo se monta en el camión del aseo','EL CAMIÓN'],['El Mariscal canta en el mercado','EL CANTO']]
 const PISTAS=['Néstor dijo que lo del teléfono fue «bastante antes», y pa’ llegar al teléfono el muchacho tuvo que salir por algún lado.','Chayo vio la puerta golpeando cuando a él ya se le oía en la bodega.','Chayo vio al gallo mirando la puerta antes de que pasara ninguna gallina.','La gallina pasó primero; el camión venía llegando detrás.','Cuando cantó, ya olía a camión del aseo.']
 function ordenar(van=[],aviso=''){
  const poner1=i=>{
   if(van.includes(i))return
   if(i!==van.length){ordenar(van,'Yolanda niega con el abanico. «'+PISTAS[van.length]+'»');return}
   if(van.length+1===HECHOS.length){seguir('gallo',{},'');return}
   ordenar([...van,i])
  }
  const orden=[2,4,0,3,1]
  cuadro('Encargo · El gallo del capitán',YOLANDA,(aviso?aviso+' ':'')+'Ordene la noche desde lo primero que pasó. Néstor: el muchacho pidió el teléfono bastante antes; el gallo cantó después del aseo. Chayo: el muchacho salió por el patio y la puerta golpeaba mientras él hablaba; el gallo la miraba antes de ver a la gallina; el camión llegó detrás de ella. Vamos por el hecho '+(van.length+1)+' de 5.',
   orden.map(i=>[HECHOS[i][0],()=>poner1(i),van.includes(i)]),{fondo:sala('oficiales'),figuras:null,pie:'La noche del Mariscal: '+van.length+' de 5 hechos',
    tocar(x,y){const c=orden.findIndex((_,c)=>Math.abs(x-(70+c*125))<58&&y>190&&y<300);if(c>=0)poner1(orden[c])},
    pintar(g){
     tablero(g,14,18,612,126,'#f4e4c0')
     K.letras(g,'LA NOCHE, DE PRINCIPIO A FIN',320,40,580,'#7a2c3c',16,'center')
     for(let c=0;c<5;c++){
      const x=26+c*119
      bulto(g,x,52,112,80,c<van.length?'#fff8e0':'#d8c49c')
      K.letras(g,String(c+1),x+56,80,40,'#7a2c3c',20,'center')
      if(c<van.length){K.letras(g,HECHOS[van[c]][1],x+56,114,106,tinta,14,'center')}
     }
     orden.forEach((i,c)=>{
      const x=16+c*125,usada=van.includes(i)
      bulto(g,x,196,108,100,usada?'#6a5c70':oro)
      K.renglones(HECHOS[i][1],9).forEach((r,k,l)=>K.letras(g,r,x+54,250-(l.length-1)*9+k*18,102,usada?'#b8aabc':tinta,15,'center'))
     })
    }})
 }
 const corral=sala('rosalia-corral')
 const enCorral=(g,t)=>{K.caminante(g,'maru',292,318,0,2,2);K.caminante(g,s.lider,348,318,0,2,2);K.caminante(g,'bodeguera',420,314,t,2);gallo(g,t,486)}
 const gallo=(g,t,x=330,y=312)=>cosa(g,!motion.matches&&t%2200<500?1:0,x,y,2)
 const yolanda=()=>charla('Encargo · El gallo del capitán',[
  [YOLANDA,'Pase, pase, y no me pise el alpiste. Yolanda de Urdaneta, esposa del capitán, madre de nadie y mamá del Mariscal. El Mariscal es un gallo. Tiene su cojín.'],
  [YOLANDA,'Anoche desapareció. Mi marido ya resolvió el caso como resuelve todo, sin levantarse: el culpable es Peñita, el recluta que estaba de guardia, y le tocan quince días de calabozo.'],
  [YOLANDA,'Peñita tiene dieciocho años y llora con las novelas. Ese muchacho no se roba ni una sombra. Pero a mí me cuentan tres cosas distintas y el capitán se acuerda de la que le conviene.'],
  [YOLANDA,'Pregunte en el mercado y en el barrio qué vieron y en qué orden. Con la noche armada, mi marido no puede decir que son chismes.']
 ],[ir('gallo',7,{},'Don Néstor madruga más que todo el pueblo. Algo habrá visto.')],{fondo:corral,figuras:(g,t)=>enCorral(g,t)})
 const testigo1=()=>charla('Encargo · El gallo del capitán',[
  [NESTOR,'¿El gallo de la señora? Yo de gallos no sé nada. Sé que uno me cantó encima de un saco vacío y me espantó la clientela, que eran dos.'],
  [NESTOR,'Eso fue después de que pasó el camión del aseo, porque el animal olía a camión del aseo. Tampoco había que ser detective.'],
  [NESTOR,'Y antes de eso, bastante antes, un muchacho de uniforme me tocó la ventana pa’ que le prestara el teléfono. Que era pa’ la mamá. Yo no cobro las llamadas a la mamá. No me pregunte por las otras.'],
  [NESTOR,'La que lava en Las Acacias es Chayo, la del barrio. Ella entra por el patio. Dígale que me debe un jabón.']
 ],[ir('gallo',3,{},'Chayo tiene la ropa tendida desde temprano.')],{fondo:sala('mercado')})
 const testigo2=()=>charla('Encargo · El gallo del capitán',[
  [CHAYO,'Yo lavo en Las Acacias. Cuando fui a llevar las camisas, la puerta del patio estaba sin pasador y pegando golpes. El muchacho no andaba: se oía en la bodega, diciendo «sí, mamá, sí estoy comiendo».'],
  [CHAYO,'El gallo todavía estaba adentro, mirando esa puerta como quien mira una oferta.'],
  [CHAYO,'Al rato pasó la gallina pintada de los Rojas por delante, y ese gallo salió caminando detrás, con el pecho afuera. Ahí venía llegando el camión del aseo.'],
  [CHAYO,'La pintada se encaramó en la parrilla, él detrás. En la esquina ella se bajó. Él no. Así son: el que más pinta, menos sabe dónde bajarse.']
 ],[ir('gallo',2,{},'Ya está la noche completa. Volvamos donde Doña Yolanda, antes de que baje el capitán.')],{fondo:sala('barrio')})
 const armar=()=>ordenar()
 const capitan=()=>charla('Encargo · El gallo del capitán',[
  [YOLANDA,'Eso cuadra. Cuadra tanto que me da rabia con la pintada. Néstor mandó al Mariscal en un saco: ahí viene, con olor a todo el municipio.'],
  [YOLANDA,'Ahora viene mi marido. Si cuenta todo, Peñita queda limpio de ladrón, pero dejó la guardia pa’ llamar. Si cuenta solamente la escapada del gallo, el muchacho sale enterito, pero el capitán va a seguir creyendo que aquí se mete gente.']
 ],[['Contarlo todo, con la llamada',()=>sentencia('todo')],['Contar solo la escapada',()=>sentencia('gallo')]],{fondo:corral,figuras:enCorral})
 function sentencia(d){
  poner('gallo',{d})
  const figuras=enCorral
  charla('Encargo · El gallo del capitán',d==='todo'?[
   [PUEBLO,'El capitán oye hasta el final, y pregunta qué le dijo la mamá. Peñita contesta que le preguntó si estaba comiendo. El capitán tose un rato largo.'],
   [YOLANDA,'Sentencia: un mes lavando el gallinero. Y los domingos, media hora de teléfono, por orden superior. Lo dijo mirando pa’ otro lado. Él tampoco ha llamado a la suya.'],
   [YOLANDA,'Y al Mariscal usted le cayó bien: no se le quiere bajar del hombro. Cuando haga falta un grito de verdad, se lo presto.']
  ]:[
   [PUEBLO,'El capitán oye que el Mariscal se fue detrás de una gallina y declara que eso es deserción. Ordena guardia doble en el gallinero.'],
   [YOLANDA,'Peñita sale libre y le toca la primera guardia, de noche, con otro que tampoco ha llamado a su casa. Se andan prestando las fichas del teléfono.'],
   [YOLANDA,'Y al Mariscal usted le cayó bien: no se le quiere bajar del hombro. Cuando haga falta un grito de verdad, se lo presto.']
  ],[['Recibir un huevo de regalo',()=>{cerrar('gallo');cuadro('Encargo · El gallo del capitán',YOLANDA,'No es del Mariscal, que no se le ocurra. Es de la pintada. Vino a pedir perdón.',final('gallo',2),{fondo:corral,figuras})}]],{fondo:corral,figuras})
 }

 // ================= Las tres lámparas (La quinta) =================
 const DESTINOS=['RADIO DEL JEFE','REFLECTORES','NEVERA DE DULCE','LICUADORA']
 const ENREDOS=[[2,3,1,0],[1,2,0,3]]
 const jardin=sala('rosalia-jardin')
 // Entre lámpara y lámpara, sin taparlas.
 const enJardin=(g,t)=>{K.caminante(g,'maru',98,318,0,2,2);K.caminante(g,s.lider,255,318,0,2,2);K.caminante(g,'cocinera',386,318,t,2)}
 // Los reflectores encendidos: haz tramado hacia el retrato y el lente en blanco.
 const rayos=(g,cuales)=>{
  cuales.forEach(x=>{
   haz(g,x+(320-x)*.96,70,84,x,264,20,'#fff2a040')
   for(const [w,y,c] of [[28,262,'#e8b84890'],[36,264,'#fff2a0'],[36,266,'#ffffff'],[28,268,'#fff2a0']])punto(g,x-w/2,y,w,2,c)
  })
 }
 function cables(vuelta=0,aviso=''){
  const perm=ENREDOS[vuelta],objetivo=vuelta?2:1,Y=i=>70+i*66
  const tirar=i=>{
   if(perm[i]===objetivo){if(vuelta){seguir('luces',{v:2},'')}else{poner('luces',{v:1});cables(1,'Ese era: se apagan las tres lámparas. Ahora hay que pasarle la corriente a la nevera.')}return}
   const oye=['El radio del jefe se queda mudo y se oye un «¡¿Quién fue?!» desde adentro.','Se apagan las lámparas sin querer y se vuelven a prender.','La nevera de Dulce deja de sonar. Rápido, a ponerlo donde estaba.','La licuadora de Altagracia arranca sola con la tapa suelta.'][perm[i]]
   cables(vuelta,oye)
  }
  cuadro('Encargo · Las tres lámparas',ALTA,(aviso?aviso+' ':'')+(vuelta?'¿Cuál enchufe va hasta la nevera de Dulce?':'¿Cuál enchufe alimenta los reflectores?')+' Siga el cable con la vista, desde el enchufe hasta su letrero.',
   ['A','B','C','D'].map((l,i)=>['Enchufe '+l,()=>tirar(i)]),{fondo:jardin,figuras:null,pie:'Enredo '+(vuelta+1)+' de 2',
    tocar(x,y){const i=Math.floor((y-Y(0)+30)/66);if(x<170&&i>=0&&i<4)tirar(i)},
    pintar(g){
     tablero(g,30,34,580,268,'#cdbfa4')
     const trazo=(i,ancho,color,dy=0)=>{
      const a=Y(i),b=Y(perm[i])
      for(let u=0;u<=1;u+=1/260){
       const q=u*u*(3-2*u), y=a+(b-a)*q+Math.sin(u*Math.PI*(2+i%3))*(i%2?20:-22)*Math.sin(u*Math.PI)
       punto(g,112+u*330-ancho/2,y-ancho/2+dy,ancho,ancho,color)
      }
     }
     for(let i=0;i<4;i++){trazo(i,6,'#1c0c3030',6);trazo(i,10,'#cdbfa4');trazo(i,6,'#2c2838');trazo(i,2,'#77708a',-2)}
     for(let i=0;i<4;i++){
      bulto(g,48,Y(i)-19,62,38,oro);K.letras(g,'ABCD'[i],79,Y(i)+8,40,tinta,22,'center')
      bulto(g,444,Y(i)-19,156,38,i===objetivo?'#fff2c0':'#8d8898')
      K.letras(g,DESTINOS[i],522,Y(i)+5,150,tinta,13,'center')
     }
    }})
 }
 const altagracia=()=>charla('Encargo · Las tres lámparas',[
  [ALTA,'Baje la voz y alce los pies, que acabo de pasar coleto. ¿Usted ve las tres lámparas del jardín? Son pa’ que el retrato se vea de noche desde la carretera.'],
  [ALTA,'El retrato es de él, el jardín es de él y la luz es de todos. Cuando las prende, se cae la corriente en medio barrio.'],
  [ALTA,'Mi comadre Dulce, la enfermera, me mandó un papelito: «Tengo las vacunas de cincuenta carajitos en una nevera que se apaga a las siete».'],
  [ALTA,'Vaya y vea con sus ojos, que si se lo cuento yo va a creer que exagero. Yo exagero, pero hoy no.']
 ],[ir('luces',3,{},'El ambulatorio es la casita del final del barrio.')],{fondo:sala('quinta')})
 const dulce=()=>charla('Encargo · Las tres lámparas',[
  [DULCE,'Pase con cuidado, que no se ve. Esto es el ambulatorio: una camilla, un ventilador de adorno y esa nevera, que es lo más serio que hay en este pueblo.'],
  [DULCE,'Le meto hielo en bolsas. El hielo se lo pido a Néstor, Néstor lo pide en la quinta y la nevera de la quinta está en la misma línea. O sea que el remedio depende de la enfermedad.'],
  [DULCE,'Altagracia tiene la llave del tablero. Lo que no sabe es cuál cable es cuál, porque el electricista los puso todos negros. Por elegancia, dice.'],
  [DULCE,'Vayan de noche, cuando él ya cenó y está ensayando frente al espejo. Yo me quedo aquí, con la mano en la puerta de la nevera.']
 ],[ir('luces',8,{},'De noche hasta la quinta, sin que el jardín los delate.',{noche:true,guardias:[1]})],
  {fondo:sala('barrio'),figuras:(g,t)=>{reparto('enfermera')(g,t);g.fillStyle='#10143888';g.fillRect(0,0,640,322)}})
 const noche=()=>{
  if(suyo('luces').v){cables(1,'Las lámparas ya están apagadas.');return}
  charla('Encargo · Las tres lámparas',[
   [ALTA,'Ahí los tiene, alumbrando como si hubiera juego de pelota. El tablero está detrás de la mata. Son dos jalones: primero se apaga lo que sobra y después se prende lo que falta.'],
   [ALTA,'Si se equivoca, no se asuste. Lo peor que puede pasar es que él salga, y sale lento, porque tiene que ponerse la boina.']
  ],[['Abrir el tablero',()=>cables()]],{fondo:jardin,figuras:(g,t)=>{rayos(g,[190,320,450]);enJardin(g,t)}})
 }
 const lamparas=()=>charla('Encargo · Las tres lámparas',[
  [PUEBLO,'En el barrio se oye el brinco de la nevera al arrancar. Dulce grita por encima de tres patios: «¡Está fría!».'],
  [ALTA,'Ahora la decisión. Puedo dejar las tres apagadas, y que mire su cara con una vela. O dejo una prendida, torcidita, pa’ que no note mucho la falta. Usted manda, que yo nada más cocino.']
 ],[['Apagar las tres',()=>lampara('tres')],['Dejar una torcida',()=>lampara('una')]],{fondo:jardin,figuras:enJardin})
 function lampara(d){
  poner('luces',{d})
  const figuras=(g,t)=>{if(d==='una')rayos(g,[190]);enJardin(g,t)}
  charla('Encargo · Las tres lámparas',d==='tres'?[
   [PUEBLO,'Por primera vez en un año la quinta queda a oscuras. Se ven las estrellas, que no las habían requisado. Barragán sale en pijama y con botas. «¡Epa! ¿Y mi cara? ¿Quién me apagó la cara? ¡Me la prenden!»'],
   [ALTA,'Le dije que fue la luna, que está brillando muy duro y le hace competencia. Se quedó mirándola con un rencor...'],
   [ALTA,'Y guardo el secreto del tablero. Si algún día hay que alumbrarlo a él de frente, yo sé cuál es el cable.']
  ]:[
   [PUEBLO,'Queda una lámpara. Altagracia la tuerce hasta que solo alumbra la nariz del retrato. Desde la carretera parece una fruta. Barragán no dice nada porque cree que es arte.'],
   [ALTA,'Una pa’l retrato y dos pa’ la nevera. Es la primera vez que en esta casa se reparte algo.'],
   [ALTA,'Y guardo el secreto del tablero. Si algún día hay que alumbrarlo a él de frente, yo sé cuál es el cable.']
  ],[['Dar las buenas noches',()=>{cerrar('luces');cuadro('Encargo · Las tres lámparas',ALTA,'Que descanse. Dulce dice que la nevera lleva toda la noche zumbando y que la escucha como quien oye respirar a un muchacho que ya no tiene fiebre.',final('luces',8),{fondo:jardin,figuras})}]],{fondo:jardin,figuras})
 }

 // ================= La cinta del arpa (La radio) =================
 const NOTA={do:'#e05048',re:'#f08434',mi:'#f7be46',fa:'#3ca46c',sol:'#4c8cd8',la:'#8c58b8',si:'#f098bc'}
 const TROZOS=[['sol','re'],['mi','la'],['fa','do'],['do','mi'],['sol','si'],['mi','sol'],['re','fa']]
 function pegar(van=[],aviso=''){
  const fin=van.length?TROZOS[van.at(-1)][1]:'do'
  const poner1=i=>{
   if(van.includes(i))return
   const [a,b]=TROZOS[i]
   if(a!==fin){pegar(van,'¡Eso brinca! El pedazo nuevo tiene que empezar en '+fin+'.');return}
   const n=[...van,i]
   if(n.length===5){if(b==='do')seguir('arpa',{},'');else pegar(van,'La canción tiene que acabar en do, donde empezó.');return}
   if(!TROZOS.some(([x],j)=>x===b&&!n.includes(j))){pegar(van,'Ahí se queda colgada: no hay pedazo que empiece en '+b+'. Se despega ese último.');return}
   pegar(n)
  }
  cuadro('Encargo · La cinta de Lolo',NINOSKA,(aviso?aviso+' ':'')+'Empieza en do, cada pedazo arranca en la nota donde quedó el anterior y son cinco hasta volver al do. Sobran dos, que son de una cuña de jabón. Lleva '+van.length+' de 5.',
   [...TROZOS.map(([a,b],i)=>['Trozo '+(i+1)+' · '+a+' a '+b,()=>poner1(i),van.includes(i)]),['Despegar todo',()=>pegar(),!van.length]],{fondo:sala('radio'),figuras:null,
    pie:'La próxima nota: '+fin,
    tocar(x,y){if(y<170)return;const c=Math.floor((x-26)/147),f=Math.floor((y-170)/68),i=f*4+c;if(c>=0&&c<4&&i<7)poner1(i)},
    pintar(g){
     const tira=(x,y,w,i,apagada)=>{
      const [a,b]=TROZOS[i],m=Math.round(w/2)
      bulto(g,x,y,w,56,apagada?'#6a5c70':'#4a2c28')
      for(let k=4;k<w-6;k+=10){punto(g,x+k,y+4,6,4,'#e8d8c0');punto(g,x+k,y+48,6,4,'#e8d8c0')}
      ;[a,b].forEach((n,j)=>{bulto(g,x+6+j*(m-4),y+13,m-8,28,apagada?'#8d8494':NOTA[n]);K.letras(g,n,x+6+j*(m-4)+(m-8)/2,y+34,m-8,tinta,19,'center')})
     }
     tablero(g,12,28,616,112,'#f4e4c0')
     K.letras(g,'LA CINTA, DE CORRIDO',320,50,580,'#7a2c3c',16,'center')
     for(let c=0;c<5;c++){const x=22+c*120;if(c<van.length)tira(x,66,116,van[c]);else bulto(g,x,66,116,56,'#d8c49c')}
     TROZOS.forEach((_,i)=>{const x=30+i%4*147,y=176+Math.floor(i/4)*68;tira(x,y,138,i,van.includes(i));bulto(g,x-4,y-2,20,18,oro);K.letras(g,String(i+1),x+6,y+12,18,tinta,14,'center')})
    }})
 }
 // La lámina de la radio ya trae el arpa colgada en la pared.
 const arpista=reparto('estudiante')
 const ninoska=()=>charla('Encargo · La cinta de Lolo',[
  [NINOSKA,'¡Cierre la puerta! No, así no, que suena. Ahí. Mire lo que salió del fondo del depósito, debajo de unos discos de aguinaldos: una cinta. Dice «Lolo, arpa, nueve años».'],
  [NINOSKA,'Se la puse al aparato y se me partió en cinco. O ya venía partida. Vamos a decir que ya venía partida.'],
  [NINOSKA,'Antes de pegarla hay que saber cómo iba. Yo de música no sé nada; yo sé de repuestos de moto, que es lo que anuncio. La maestra Clara lo tuvo en su salón. Si alguien se acuerda, es ella.']
 ],[ir('arpa',0,{},'La maestra Clara recoge sus cosas en la escuela. Vayan antes de que pase la ronda.')],{fondo:sala('radio'),figuras:arpista})
 const recuerdoClara=()=>charla('Encargo · La cinta de Lolo',[
  [CLARA,'Ay. ¿Dónde sacaron eso? «El pasaje del caballo blanco». Lo tocaba con la lengua afuera. No alcanzaba las cuerdas largas y se montaba en la gaveta de mi escritorio.'],
  [CLARA,'Él empezaba siempre en do, y cada pedacito arrancaba en la misma nota donde había quedado el anterior. Yo le decía: «Lolo, no brinque». Y no brincaba.'],
  [CLARA,'Una tarde el salón se rio. Una sola vez, y no era de él: a Tobías se le había caído un mango por dentro de la camisa. Pero Eulogio guardó el arpa. Uno no sabe cuál risa es la que se le queda a un muchacho.'],
  [CLARA,'Póngale cuidado, que también grabamos ese día la cuña del jabón, y esa termina donde le da la gana.']
 ],[ir('arpa',5,{},'Ninoska tiene la cinta pegante lista en la cabina.')],{fondo:sala('escuela')})
 const empalme=()=>pegar()
 const queHacer=()=>charla('Encargo · La cinta de Lolo',[
  [PUEBLO,'El aparato da dos vueltas, carraspea y suena. Es un niño tocando con muchísimo cuidado. Al fondo, una señora dice bajito: «Eso, Lolo, eso».'],
  [NINOSKA,'...Espere, que me entró algo. Es el polvo del depósito.'],
  [NINOSKA,'Bueno. ¿La pongo al aire ya, pa’ que todo el pueblo oiga quién era ese muchacho, o la guardo pa’ cuando él esté en lo peor?']
 ],[['Ponerla al aire hoy',()=>emitir('hoy')],['Guardarla para él',()=>emitir('guardar')]],{fondo:sala('radio'),figuras:arpista})
 function emitir(d){
  poner('arpa',{d})
  charla('Encargo · La cinta de Lolo',d==='hoy'?[
   [PUEBLO,'Suena en todas las cocinas. Nadie se burla. Néstor apaga el fogón pa’ oír. En la alcaldía un radio cae al piso, y después se oye que alguien lo recoge y le sube el volumen.'],
   [NINOSKA,'Han llamado diecisiete señoras. Todas dicen que ellas sabían que ese niño tocaba bonito. Ninguna se lo había dicho.'],
   [NINOSKA,'La cinta se queda aquí, al alcance de la mano. Si el hombre se pone muy bravo, le repito al muchacho.']
  ]:[
   [PUEBLO,'Ninoska la envuelve en una media limpia y la mete en la lata de galletas donde esconde el café.'],
   [NINOSKA,'Cuando ese señor se ponga más grande que el pueblo, se la pongo. A ver si cabe.'],
   [NINOSKA,'Mientras, ni una palabra. Usted no sabe nada de ningún arpa. Y yo menos, que soy de repuestos.']
  ],[['Cerrar la lata',()=>{cerrar('arpa');cuadro('Encargo · La cinta de Lolo',NINOSKA,'Quedó. ¡Cuña! «Repuestos El Chivo: si su moto suena a arpa, algo tiene suelto».',final('arpa',5),{fondo:sala('radio'),figuras:arpista})}]],{fondo:sala('radio'),figuras:arpista})
 }

 const ENCARGOS=[
  {k:'coral',n:'La coral del turpial',desde:1,pasos:[[0,coralClara],[3,coralPatio],[3,coralDecide],[d=>d.d==='balcon'?4:7,coralCanta]],
   logro:()=>'La coral de la escuela volvió a cantar '+(suyo('coral').d==='balcon'?'debajo del balcón.':'en la cola del mercado.')},
  {k:'papagayo',n:'Recado en papagayos',desde:2,pasos:[[1,evaristo],[6,azotea],[7,()=>leer()],[1,acta]],
   logro:()=>'Los cuatros durmieron en los sacos del mercado antes de la requisa.'},
  {k:'tipos',n:'Tarjetas sin padrino',desde:3,pasos:[[6,tarjetas],[6,primeras],[4,yelitza],[6,ultima]],
   logro:()=>'Yelitza y Argenis se casaron sin discurso, con tarjetas compuestas a mano.'},
  {k:'gallo',n:'El gallo del capitán',desde:4,pasos:[[2,yolanda],[7,testigo1],[3,testigo2],[2,armar],[2,capitan]],
   logro:()=>'El recluta Peñita no fue al calabozo: el Mariscal se había ido solo.'},
  {k:'luces',n:'Las tres lámparas',desde:6,pasos:[[8,altagracia],[3,dulce],[8,noche],[8,lamparas]],
   logro:()=>'La nevera de las vacunas volvió a tener corriente.'},
  {k:'arpa',n:'La cinta de Lolo',desde:9,pasos:[[5,ninoska],[0,recuerdoClara],[5,empalme],[5,queHacer]],
   logro:()=>'La cinta de Lolo con su arpa volvió a sonar.'}
 ]
 const hechos=()=>ENCARGOS.filter(e=>datos().e[e.k]?.fin).length
 // Nunca más de tres a la vez: primero lo empezado, después lo que ya toca.
 function abiertos(){
  const d=datos(),falta=ENCARGOS.filter(e=>!d.e[e.k]?.fin&&s.barragan.paso>=e.desde)
  const empezados=falta.filter(e=>d.e[e.k])
  // Frente a Barragán salen todos los que falten: es la última oportunidad.
  return [...empezados,...falta.filter(e=>!d.e[e.k])].slice(0,s.barragan.paso>=11?falta.length:Math.max(3,empezados.length))
 }
 const pendientes=()=>abiertos().map(e=>({k:e.k,n:e.n,sitio:en(e,suyo(e.k).p)}))

 // ---- Sombras del Olvido: dos peleas de verdad. Perder no quita nada.
 const SOMBRAS=[
  {id:1,sitio:4,desde:3,equipo:[9,11],boton:'Sombra · Los nombres de las puertas',
   antes:'Mire las puertas. Donde estaba el nombre de cada familia hay una mancha gris, y la señora del dos ya no sabe si se llama Rosa o Rosario. Eso no es pintura: es una sombra del Olvido que se quedó con hambre.',
   gano:'Los nombres vuelven a las puertas, y uno de más: alguien aprovechó pa’ ponerle rótulo al perro.'},
  {id:2,sitio:7,desde:8,equipo:[9,11,8],boton:'Sombra · Las libretas en blanco',
   antes:'Las libretas del mercado amanecieron en blanco. Nadie sabe quién debe, quién prestó ni de quién es la olla grande. Algo debajo del mostrador pasa las hojas y se las traga.',
   gano:'Las cuentas regresan completas, con todas sus deudas. Néstor dice que nunca algo lo había alegrado tanto y tan poquito.'}
 ]
 // La victoria se guarda al ganar; si se recarga antes de cerrar el resumen, aquí se salda una sola vez.
 function saldar(q){
  const d=datos(),k='rosalia-'+q.id
  if(!d.som[q.id]){d.som[q.id]=true;s.barragan.apuntes.push(q.gano)}
  if(s.retos.includes(k))s.retos=s.retos.filter(o=>o!==k)
 }
 const sombrasHoy=()=>{
  for(const q of SOMBRAS)if(s.retos?.includes('rosalia-'+q.id))saldar(q)
  return SOMBRAS.filter(q=>s.barragan.paso>=q.desde&&!datos().som[q.id])
 }
 // La sombra del Olvido: un bulto que humea, con el borde tramado y dos ojos.
 const oscura=(g,t)=>{
  const u=motion.matches?0:par(Math.sin(t/400)*6)
  for(const [x,y,r] of [[320,150,62],[264,184,34],[382,178,40]])for(let k=-r;k<r;k+=2){
   const j=y+par(k)+u,w=par(Math.sqrt(r*r-k*k)+Math.sin(k/7+t/(motion.matches?1e9:260))*5)
   punto(g,x-w,j,w*2,2,'#191029d8')
   punto(g,x-w,j,4,2,'#6c4c98')
   for(let i=2;i<=8;i+=2){if((i+j/2)&2)punto(g,x-w-i,j,2,2,'#191029c0'),punto(g,x+w+i-2,j,2,2,'#191029c0')}
  }
  for(const x of [294,332]){dibujo(g,x,134+u,['.ooooo.','ooCCooo','.ooooo.'],{o:jade,C:'#ffffff'})}
 }
 function sombra(q){
  cuadro('Sombra del Olvido',PUEBLO,q.antes,[['Enfrentar la sombra',()=>pelear(q)]],
   {fondo:sala(q.id===1?'plaza':'mercado'),figuras:(g,t)=>{oscura(g,t);for(const [i,id] of [s.lider,'maru','chelo'].entries())K.caminante(g,id,244+i*76,308,0,2,3)},pie:'Si no sale bien, se puede volver cuando quiera.'})
 }
 function pelear(q){
  datos().antes={lugar:s.lugar,x:s.x,y:s.y,vuelta:s.vuelta}
  save()
  RONDA.salir()
  start({k:'rosalia-'+q.id,nombre:'Sombra del Olvido',quien:'director',reto:{equipo:q.equipo,cacao:40,luego:'1:La sombra se deshace.'}})
  for(const f of s.fight.foes)f.n='Sombra del Olvido'
  sync()
 }
 // De vuelta de la pelea, gane o pierda, se vuelve a Santa Rosalía al mismo punto.
 const previo=alGanar
 alGanar=v=>{
  previo?.(v)
  const k=v?.fight?.reto?.k
  if(!k?.startsWith('rosalia-'))return
  const q=SOMBRAS.find(o=>'rosalia-'+o.id===k),d=datos(),a=d.antes
  dialogue=null
  s.retos=s.retos.filter(o=>o!==k)
  if(!v.lost)saldar(q)
  else if(a){colocar(a.lugar,[a.x,a.y]);s.vuelta=a.vuelta}
  delete d.antes
  s.barragan.sitio=q.sitio
  save()
  cuadro('Sombra del Olvido',PUEBLO,v.lost?'La sombra se queda un rato con lo suyo. Nadie salió lastimado y no se perdió nada: descansen y vuelvan cuando quieran.':q.gano,
   v.lost?[['Intentarlo otra vez',()=>sombra(q)]]:[['Seguir por el pueblo',()=>K.visitar(q.sitio)]],{fondo:sala(q.id===1?'plaza':'mercado'),figuras:(g,t)=>{if(v.lost)oscura(g,t);for(const [i,id] of [s.lider,'maru','chelo'].entries())K.caminante(g,id,244+i*76,308,0,2)}})
 }

 // ---- Lo que usa barragan.js.
 function favor(i){
  pedir()
  const lista=[]
  for(const p of pendientes())if(p.sitio===i)lista.push(['Encargo · '+p.n,()=>momento(p.k)])
  for(const q of sombrasHoy())if(q.sitio===i)lista.push([q.boton,()=>sombra(q)])
  return lista
 }
 const marcas=()=>[...new Set([...pendientes().map(p=>p.sitio),...sombrasHoy().map(q=>q.sitio)])]
 const notas=()=>[...pendientes().map(p=>'◇ Encargo pendiente: '+p.n+' — '+K.lugares[p.sitio][0]),...sombrasHoy().map(q=>'◇ '+q.boton+' — '+K.lugares[q.sitio][0])]
 // Lo que se decidió se nota en lo que dice la gente, antes y después de liberar el pueblo.
 const DICHOS={
  coral:{balcon:[4,'Desde que cantaron debajo del balcón, el comandante duerme con las ventanas cerradas. Con este calor. Ahí lo tiene.','Los domingos la coral canta debajo del balcón, ya sin nadie arriba. Por costumbre, dicen. Por gusto, digo yo.'],
    cola:[7,'¡Lo que fue esa cantadera en la cola! Todavía me preguntan a qué hora repiten. Pa’ mí que vienen por el cambur.','La coral canta los sábados en el mercado. Ahora la paga son catorce cambures. Uno cada quien, sin partir nada.']},
  papagayo:{carton:[1,'¡Epa! ¿Ustedes tocan cuatro? El secretario me entregó treinta cuatros y no afina ni uno, compatriotas. ¡Ni uno! Fíjense ustedes la calidad. ¿Quién los hizo? ¡Que me lo busquen! Y que me traiga uno que sí suene, que yo quiero cantar.','El concejo conserva un cuatro de cartón en una vitrina. Abajo dice «Entregado en perfecto estado». Firma: Evaristo Paredes.'],
    nada:[1,'A ver, compatriotas, explíquenme ustedes una cosa: ¿un pueblo entero sin un solo cuatro? ¿Ah? ¿Y entonces qué es lo que suena de noche? ¡Que me averigüen qué es lo que suena de noche! Y si es bonito, ¡exprópiese!','Desde el primer miércoles libre, el concejo abre la sesión con un cuatro. Evaristo lleva el acta y el compás.']},
  tipos:{domingo:[6,'El Comandante mandó a decir que la próxima boda se la avisen con un mes, pa’ que no se le escape otra vez el perro.','Yelitza mandó a enmarcar la tarjeta del domingo. La tiene en la sala, al lado de la del sábado.'],
    boca:[6,'Desde la boda, aquí todo se avisa calladito. Hasta el cumpleaños de Néstor. Néstor no se ha enterado.','Yelitza y Argenis esperan muchacho. Se enteró todo el pueblo de boca en boca, en veinte minutos.']},
  gallo:{todo:[2,'¿Ya supo? Desde lo de Peñita el capitán deja el teléfono libre los domingos. Yo me anoté de primero.','El teléfono de la bodega ahora tiene un banco al lado y una lista pa’ los domingos. La letra de arriba es la del capitán.'],
    gallo:[2,'Ahora hay dos guardando un gallo. El gallo no se ha querido ir más. Los que se quieren ir son ellos.','Peñita volvió con su mamá. Doña Yolanda le mandó de regalo un pollito. Macho, para que sufra.']},
  luces:{tres:[8,'De noche esta casa es una boca de lobo. Él sale a buscar su cara con una vela y yo me hago la dormida.','Ahora la quinta apaga a las ocho y los niños del hospital salen a contar estrellas.'],
    una:[8,'La lámpara torcida sigue alumbrando la nariz. Ayer vinieron unos turistas a tomarle foto.','Dejamos la lámpara torcida, pero alumbrando la piscina. De noche se ve bonito sin ofender a nadie.']},
  arpa:{hoy:[5,'Desde que sonó la cinta llaman pa’ pedir «el niño del arpa». Y cuelgan antes de que les pregunte el nombre.','A las cinco, después del periódico, ponemos al niño del arpa. Un señor mayor llama a veces para decir que ahí se equivocó.'],
    guardar:[5,'Yo no sé de qué arpa me habla. Y la lata de galletas tiene galletas. No la abra.','La cinta duerme otra vez en su lata, con café nuevo. La maestra la pidió pa’ la escuela y Ninoska se la presta con recibo.']}
 }
 function dicho(i,libre=false){
  const van=[]
  for(const [k,m] of Object.entries(DICHOS)){
   const d=datos().e[k], q=d?.fin&&m[d.d]
   if(q&&q[0]===i)van.push(q[libre?2:1])
  }
  return van.at(-1)||null
 }
 // Cada vecino ayudado aparece una vez en el duelo.
 const AYUDAS={
  luces:{quien:'cocinera',si:(o,d)=>d.fase>=1,golpe:14,dice:'¡Altagracia le voltea las tres lámparas a la cara! Barragán no se ve ni la verruga. «¡Epa! ¿Quién apagó? ¡Prendan eso!» −14.'},
  arpa:{quien:'estudiante',si:(o,d)=>d.fase===2,golpe:14,anula:true,dice:'Por todos los radios suena un arpa de nueve años. Barragán se queda con la boca abierta y se le va el turno. −14.'},
  coral:{quien:'nino',si:o=>o==='orden'||o==='discurso',mitad:true,dice:'La coral se planta adelante y canta lo del turpial: los escoltas se quedan oyendo y el golpe llega a medias.'},
  gallo:{quien:'bodeguera',si:o=>o==='cadena',anula:true,dice:'¡Kikirikí! El Mariscal canta encima de la cadena y Barragán pierde el hilo completo.'},
  papagayo:{quien:'director',si:o=>o==='aplauso'||o==='promesa',anula:true,dice:'Salen los cuatros de los sacos. Con esa música no se oye ni el aplauso: la orden de Barragán se pierde.'},
  tipos:{quien:'abuelo',si:o=>o==='quitar',anula:true,dice:'Tobías levanta un «Acta de devolución» recién impresa, con sello y todo. No se llevan nada.'}
 }
 function duelo(orden,d){
  d.usadas??={}
  delete d.aparece
  const k=Object.keys(AYUDAS).find(k=>datos().e[k]?.fin&&!d.usadas[k]&&AYUDAS[k].si(orden,d))
  if(!k)return {}
  d.usadas[k]=true
  d.aparece=k
  return AYUDAS[k]
 }
 function pintarDuelo(g,t,d){
  const k=d.aparece,a=AYUDAS[k]
  if(!a)return
  pedir()
  const u=motion.matches?0:Math.round(Math.sin(t/240)*3)
  if(k==='luces')for(const x of [40,110,180])haz(g,471,166,64,x,316,12,'#fff6b070')
  K.caminante(g,a.quien,344,314,t,2)
  if(k==='coral'){
   K.caminante(g,'nina',294,318,t+200,2);K.caminante(g,'nina',396,318,t+400,2)
   for(let i=0;i<4;i++)nota(g,296+i*32,206+(i%2)*14+u)
  }
  if(k==='gallo')cosa(g,motion.matches||t%900<600?1:0,404,314+u,2)
  if(k==='papagayo'){cosa(g,2,296,316+u);cosa(g,2,396,316-u)}
  if(k==='tipos'){bulto(g,362,238+u,62,44,'#fbf4dc');for(let j=264;j<276;j+=4)punto(g,370,j+u,j===272?20:46,2,'#8a7a8c');K.letras(g,'ACTA',393,256+u,56,tinta,15,'center');dibujo(g,408,270+u,['.ooo.','ooCoo','oCCCo','ooCoo','.ooo.'],{o:'#c0303c',C:'#ff8a7a'})}
  if(k==='arpa')cosa(g,3,400,316,2)
 }
 const faltan=()=>pendientes().length+sombrasHoy().length
 return {faltan,bandeja,favor,hechos,marcas,notas,dicho,duelo,pintarDuelo,pendientes,total:ENCARGOS.length}
})()
