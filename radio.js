'use strict'
const RADIO=(()=>{
 const datos=[
 ['joropo','Radio Baquiano',88.3,'El llano enseña','Nela Gavilán','#efad54','escuela','6/8',.22,
 '¡Buenos días, escuela! Saquen el cuatro, guarden la tarea.|El arpa madrugó. El arpista viene en el segundo bus.|Si se pierde, pregúntele al que viene de vuelta.|Una garza pidió la parada en mitad del estero.|Alpargata nueva, ampolla segura.|El bajo va por tres y las maracas por seis. ¡Parejo!|Huele a café. Ya se despertó hasta la sabana.|Saludamos al chigüire que viaja sin pagar.'],
 ['gaita','La Voz del Lago',91.7,'De orilla a orilla','Chela Muelle','#73dada','maracaibo','6/8',.25,
 '¡Qué molleja de cola! El puente amaneció de paseo.|Ese ronquido es el furro. El chofer está despierto.|Mandá hielo, que el lago parece un hervido.|Por Cabimas preguntan si la tambora tiene freno.|Un relámpago acaba de salir en la foto sin permiso.|El patacón de hoy necesita dos platos.|Si veis una nube, apartame un poquito de sombra.|¡Repique, primo, que ya se ve la otra orilla!'],
 ['tambor','Onda Tambor',94.5,'Sal en el cuero','Yara Caracol','#fe8962','costa','4/4',.5,
 'El mar lleva el pulso. Nosotros llegamos tarde.|¡Repica, que la lancha ya viene doblando!|Pescado fresco y cuento de ayer en el muelle.|La ola se llevó una chola. Se busca la otra.|Al coco frío se le acabó el frío.|El tambor grande pregunta. El pequeño es un respondón.|Un cangrejo acaba de estacionar de lado.|Si va a la playa, traiga de vuelta su basura.'],
 ['vals','Páramo Estéreo',97.1,'Tres pasos entre nubes','Milo Ruana','#acbbef','andes','3/4',.4,
 'La neblina viene en el asiento de adelante.|Un pasito, dos, tres. Cuidado con la curva.|Traigan cobija para el tiple, que está temblando.|En Boconó se enfrió la sopa de tanto soplarla.|Al frailejón se le mira y se le deja tranquilo.|Arepita de trigo para el que suba hasta aquí.|El eco pidió otra pieza. Otra pieza. Otra pieza.|Por fin salió el sol. Ya se volvió a meter.'],
 ['calipso','Radio Calipso',100.3,'Guayana de colores','Lila Papelón','#ffca49','orinoco','4/4',.5,
 '¡Abre paso, que la comparsa no tiene retroceso!|El río se llevó mi sombrero rumbo al delta.|Ese brillo en la batea era una lentejuela.|La campana entró a destiempo y salió bailando.|Papelillo hasta en la guantera, mi gente.|La madama lleva un arcoíris en la falda.|¡Que suene el hierro hasta la otra ribera!|El último de la fila ya alcanzó al primero.'],
 ['merengue','La Merenguera',104.9,'Cinco por la capital','Tito Esquina','#fd9ab2','caracas','5/8',.2,
 '¡Cinco corcheas y un solo puesto libre!|La cola va por donde ayer empezaba.|A la pareja del fondo, dejen bailar al pasillo.|Una guacamaya acaba de pedir la parada.|Pase el sencillo hacia adelante, por caridad.|La ciudad se peinó con cables esta mañana.|Suba al techo y mire quién anda por las alturas.|La trompeta llegó primero. El bajo busca dónde parar.'],
 ['noticias','Noticiero del Camino',107.7,'Su parada al día','Ada Brújula','#8ae1ae','camino','4/4',.5,
 'Parte vial. El hueco de ayer ya tiene un hermanito.|Si cae neblina, guíese por los letreros.|Al anochecer cambian las visitas del monte.|Un techo alto sirve de mirador. Busque el ascensor.|Si truena, deje el paseo por el agua para después.|El reloj avanza mientras espera. Mire el cielo al salir.|Revise la parada antes de echar a andar.|Última hora. Apareció el vuelto debajo del asiento.'],
 ['cero','La 0.0',0,'No mire por el vidrio','Nadie','#bea2dc','noche','4/4',.5,
 'Conté los puestos. Sobra una sombra.|Ese silbido lejano… ya está aquí.|No le diga al espejo dónde se baja.|Si oye llorar junto al río, no conteste.|El pasajero de blanco se bajó hace veinte años.|Tres luces en el monte. Apague la suya.|La radio está apagada. ¿Cómo me oye?|No voltee. Acaba de sentarse a su lado.']
 ]
 const EMISORAS=datos.map(([id,n,mhz,lema,locutor,color,region,compas,pulso,t])=>({id,n,mhz,lema,locutor,pista:id,color,region,frases:t.split('|')}))
 // Los cortes del máster de Sound se expresan en segundos.
 const PISTAS=datos.map(([id,,,,,,,compas,pulso],i)=>({id,pulso,compas,voces:[],inicio:i*6,largo:6}))
 const lista=a=>Array.isArray(a)?a:[]
 const existe=id=>EMISORAS.some(e=>e.id===id)
 function desbloqueadas(g){
  const v=lista(g.visitados)
  return EMISORAS.filter((e,i)=>i===7?Math.floor((g.clock||0)/9)%2===1:
   [0,2,6].includes(i)||v.includes(e.region)||i===1&&v.includes('cabimas')||i===3&&v.includes('bocono')||
   i===4&&v.some(id=>['guayana','delta','tucupita'].includes(id))||
   typeof COMERCIO!=='undefined'&&COMERCIO.tener(g,'cinta-'+e.id))
 }
 function preparar(g){
  const r=g.radio,a=desbloqueadas(g)
  g.radio={emisora:a.find(e=>e.id===r?.emisora)?.id||a[0].id,encendida:r?.encendida!==false,
   oidas:[...new Set(lista(r?.oidas).filter(existe))]}
  return g
 }
 let area,canal,master,turno=-1,mensaje='',cambio=true
 const reloj=()=>typeof now==='function'?now():Date.now()
 function actual(){
  const e=EMISORAS.find(e=>e.id===s.radio.emisora)
  if(e&&e.id!=='cero'||e&&desbloqueadas(s).includes(e))return e
  preparar(s)
  cambio=true
  return EMISORAS[0]
 }
 function frase(e){
  const t=Math.floor(reloj()/8500)
  if(t!==turno||!mensaje){
   const noticias=lista(api.alPedirNoticias?.()).filter(n=>typeof n==='string'&&n)
   mensaje=noticias.length&&(e.id==='noticias'||t%3===2)?noticias[t%noticias.length]:e.frases[t%e.frases.length]
   turno=t
  }
  return mensaje
 }
 function dice(){
  const e=actual()
  return s.radio.encendida?e.n+' '+e.mhz.toFixed(1)+' FM. '+e.locutor+': '+frase(e):'Radio apagada'
 }
 function mover(dx){
  const e=actual(),a=desbloqueadas(s)
  s.radio.emisora=a[(a.indexOf(e)+Math.sign(dx)+a.length)%a.length].id
  s.radio.encendida=true
  mensaje=''
  cambio=true
 }
 function tocar(x,y){
  if(!area)return false
  const [u,v,w,h]=area
  x-=u
  if(x<0||x>=w||y<v||y>=v+h)return false
  if(x<136){s.radio.encendida=!s.radio.encendida
   if(!s.radio.encendida)callar()}
  else mover(x<(w+136)/2?-1:1)
  return true
 }
 function callar(){
  if(!canal)return
  const {ac,g,nodos}=canal,t=ac.currentTime
  g.gain.cancelScheduledValues(t)
  g.gain.setTargetAtTime(0,t,.009)
  for(const n of nodos)n.stop(t+.06)
  canal=null
 }
 function cargar(buffer){
  if(!(buffer?.duration>=47.99))return false
  callar()
  master=buffer
  return true
 }
 function sonar(ac,salida,t=ac.currentTime){
  if(!s.radio.encendida)return callar()
  const e=actual(),p=PISTAS.find(p=>p.id===e.id)
  if(cambio||canal?.id!==e.id||canal.ac!==ac||canal.salida!==salida){
   callar()
   const g=ac.createGain()
   g.connect(salida)
   g.gain.setValueAtTime(0,t)
   g.gain.linearRampToValueAtTime(.17,t+.03)
   canal={ac,g,salida,id:e.id,nodos:new Set(),proximo:t+(cambio?.5:0)}
   if(cambio){
    const ruido=ac.createBuffer(1,Math.floor(ac.sampleRate*.5),ac.sampleRate),d=ruido.getChannelData(0)
    for(let i=0;i<d.length;i++)d[i]=(Math.random()-.5)*.45*(1-i/d.length)
    reproducir(canal,ruido,t,0,.5)
   }
   cambio=false
  }
  if(!s.radio.oidas.includes(e.id))s.radio.oidas.push(e.id)
  // Cada emisora tiene su propia pieza; el disco compartido queda de respaldo.
  const propia=typeof MUSICA!=='undefined'&&MUSICA.pista(ac,e.id),pieza=propia||master,inicio=propia?0:p.inicio,largo=propia?propia.duration:p.largo
  if(!pieza)return
  if(canal.proximo<t)canal.proximo=t
  while(canal.proximo<t+.25){
   reproducir(canal,pieza,canal.proximo,inicio,largo)
   canal.proximo+=largo
  }
 }
 function reproducir({ac,g,nodos},buffer,t,inicio,duracion){
  const n=ac.createBufferSource(),v=ac.createGain()
  n.buffer=buffer
  n.connect(v)
  v.connect(g)
  v.gain.setValueAtTime(0,t)
  v.gain.linearRampToValueAtTime(1,t+.012)
  v.gain.setValueAtTime(1,t+duracion-.02)
  v.gain.linearRampToValueAtTime(0,t+duracion)
  nodos.add(n)
  n.onended=()=>nodos.delete(n)
  n.start(t,inicio,duracion)
 }
 function estampa(i,x,y,c,f){
  const r=(a,b,w,h,t)=>box(x+a,y+b,w,h,t)
  const oscuro='#29233a',luz='#fff2bf',rojo='#ca5144',mar='#24738a'
  function linea(a,b,u,v,t,k=3){
   const n=Math.max(Math.abs(u-a),Math.abs(v-b))
   for(let j=0;j<=n;j++)r(Math.round(a+(u-a)*j/n),Math.round(b+(v-b)*j/n),k,k,t)
  }
  function tambor(a,b){
   r(a,b,24,33,rojo)
   r(a,b,24,6,luz)
   for(let j=0;j<3;j++)linea(a+8*j,b+7,a+8*j+4,b+29,oscuro)
   r(a,b+29,24,4,oscuro)
  }
  r(0,0,128,84,i===7?'#161631':c)
  r(90,8+f*2,16,16,luz)
  r(0,47,128,37,[1,2].includes(i)?mar:i===7?oscuro:'#507860')
  if(i===0||i===3){
   if(!i){r(64,35,48,21,luz)
    r(58,29,60,8,rojo)
    r(85,40,9,16,oscuro)
    r(81,59,19,16,rojo)
    linea(90,64,111,25,oscuro,5)
    r(88,63,6,6,oscuro)
   }else for(const a of [72,99]){
    r(a,41,7,31,'#8a5336')
    for(let j=-2;j<=2;j++)linea(a,44,a+j*10,20+j*j*5+f,luz,5)
   }
   for(let a=18;a<56;a+=6)r(a,14,2,Math.round((a-10)*1.22),luz)
   linea(8,10,55,72,oscuro,6)
   r(9,10,51,6,oscuro)
   r(55,10,6,65,oscuro)
  }else if(i===1||i===2){
   for(let j=0;j<5;j++)r(4+j*24+f*4,55+j%2*9,13,3,luz)
   if(i===1){
    for(const a of [61,99]){
     r(a,14,5,50,oscuro)
     for(const d of [-20,20])linea(a,14,a+d,40,luz,2)
    }
    r(0,40,128,5,oscuro)
    tambor(13,44)
    r(23,8+f*4,4,39,oscuro)
   }else for(const a of [16,49,82]){
    tambor(a,40)
    linea(a+10,35-f*7,a+23,12,oscuro)
   }
  }else if(i===4||i===5){
   if(i===5)for(let a=0;a<128;a+=16){
    r(a,8+a%19,14,42,mar)
    for(let b=28;b<47;b+=8)r(a+4,b,5,4,luz)
   }
   for(const a of i===4?[24,60,96]:[45,77]){
    const b=26+(a%3?f:1-f)*4
    if(i===4)for(let j=-2;j<=2;j++)linea(a,b,a+j*7,b-18+j*j, [mar,rojo,luz,mar,rojo][j+2],5)
    r(a-5,b,12,12,oscuro)
    r(a-7,b+12,16,22,a<60?rojo:luz)
    for(const d of [-1,1]){
     linea(a,b+18,a+16*d,b+7+f*9,oscuro)
     linea(a,b+32,a+d*(6+f*5),74,oscuro,4)
    }
   }
  }else if(i===6){
   r(51,6,69,44,mar)
   for(const [a,b,w] of [[59,12,18],[65,18,42],[71,24,38],[77,30,19],[76,36,10]])r(a,b,w,7,luz)
   r(9,47,110,29,oscuro)
   r(15,51,94,5,rojo)
   r(24,18,5,30,oscuro)
   r(18,13,17,20,mar)
   r(60+f*6,42,38,5,luz)
  }else{
   for(const a of [16,67])linea(42,8,a,77,'#857fa6')
   for(let j=0;j<5;j++)r(39-j*4,18+12*j,8+j*8,3,c)
   r(40,5,6,6,f?rojo:luz)
   for(const a of [81,103])r(a,58,10,f?2:6,rojo)
  }
 }
 function pintar(x,y,w,h){
  area=[x,y,w,h]
  const e=actual(),i=EMISORAS.indexOf(e),on=s.radio.encendida,c=on?e.color:'#978775'
  const t=typeof motion!=='undefined'&&motion.matches?0:reloj(),f=on?Math.floor(t/520)%2:0
  y+=Math.floor((h-96)/2)
  const a=x+190,b=x+w-76,d=b-a,k=narrow()?3:2
  ctx.save()
  box(x,y,w,96,'#633c31')
  box(x+3,y+3,w-6,90,'#241f29')
  estampa(i,x+6,y+6,c,f)
  for(const u of [x+142,b+9]){
   box(u,y+13,40,36,'#967960')
   box(u+4,y+9,32,44,'#cfb397')
   box(u+5,y+15,30,32,'#443634')
   box(u+17,y+15,5,13,c)
  }
  box(a,y+7,d,43,'#143639')
  for(let j=0;j<=40;j++)box(a+Math.floor(j*(d-2)/40),y+9,2,j%5?5:10,c)
  for(let j=0;j<5;j++)pixelText(String(88+j*5),a+22+Math.floor(j*(d-44)/4),y+45,{color:c,escala:k,align:'center'})
  box(a+Math.floor((e.mhz?e.mhz-88:0)*(d-4)/20),y+7,4,43,'#ff553e')
  for(let j=0;j<5;j++)box(b+6,y+59+j*6,57,3,'#937864')
  box(b+55,y,2,32,cream)
  box(b+48+f*2,y+26,15,20,c)
  box(b+53+f*2,y+30,5,11,'#82302b')
  ctx.beginPath()
  ctx.rect(x+140,y+54,w-218,36)
  ctx.clip()
  const texto=on?e.n+' · '+e.locutor+' · '+frase(e):'Radio apagada'
  const paso=t%8500/8500
  pixelText(texto,x+143-Math.floor(paso*Math.max(0,texto.length*7*k-w+240)),y+83,{color:c,escala:k})
  ctx.restore()
 }
 const api={EMISORAS,PISTAS,preparar,desbloqueadas,pintar,tocar,mover,dice,sonar,callar,cargar,alPedirNoticias:null}
 return api
})()
