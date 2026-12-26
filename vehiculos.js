'use strict'
// Fase 08 · Propuesta 01: conducir dentro del mapa real. Moto, pick-up, camioneta y todoterreno se alquilan o se piden
// prestados andando; el taxi lleva por la calle a donde se diga. Se aparca donde no estorbe y se sigue a pie.
const VEHICULOS=(()=>{
 const mio_=()=>FASE8.de('vehiculos')
 // largo y ancho del hueco que ocupa (px), tope y empuje (px/s), casillas que aguanta y asientos [x, alto] por vista.
 const TIPOS={
  moto:{n:'la moto',largo:26,ancho:14,vmax:310,acel:430,pisa:'.+e',cacao:15,celda:[56,56],
   asientos:{lado:[[-3,21]],frente:[[0,22]],espalda:[[0,22]]}},
  pickup:{n:'la pick-up',largo:58,ancho:34,vmax:255,acel:280,pisa:'.+',cacao:25,celda:[96,80],
   asientos:{lado:[[10,29],[1,29],[-18,23],[-30,23]],frente:[[8,29],[-8,29],[-9,46],[10,46]],espalda:[[-7,32],[8,32],[-10,22],[10,22]]}},
  camioneta:{n:'la camioneta',largo:72,ancho:46,vmax:215,acel:200,pisa:'.+',cacao:35,celda:[104,88],
   asientos:{lado:[[40,32],[25,32],[6,32],[-13,32],[-33,32]],frente:[[12,31],[-12,31]],espalda:[[-9,33],[10,33]]}},
  todoterreno:{n:'el todoterreno',largo:52,ancho:28,vmax:230,acel:250,pisa:'.+gr',cacao:40,celda:[88,84],
   asientos:{lado:[[3,27],[-20,27],[-10,29]],frente:[[8,28],[-8,28]],espalda:[[-8,29],[8,29]]}}
 }
 const HOJAS=Object.keys(TIPOS).map(t=>'f8-vehiculos-'+t)
 // ───── Estado de un viaje en marcha (no se guarda: al cargar se está parado donde se estaba).
 let vx=0,vy=0,eje='h',cara=2,sonar=0,frenado=0,bocinaAt=-1e9,cruzando=false,camino=null,taxi=null,rueda=0,avisado=0,trabado=0,sacando=0,lugarVisto=null
 const conduce=()=>{const q=mio_();return !!(q.conduce&&TIPOS[q.tipo])}
 const tipo=()=>conduce()?mio_().tipo:taxi?'taxi':''
 const enMarcha=()=>conduce()||!!taxi

 // ───── Qué cabe dónde.
 const rect=(t,x,y,e)=>{const q=TIPOS[t]||TIPOS.moto,a=(e==='h'?q.largo:q.ancho)/2,b=(e==='h'?q.ancho:q.largo)/2;return {x0:x-a,x1:x+a,y0:y-11-b,y1:y-11+b}}
 const cruzan=(a,b)=>a.x0<b.x1&&a.x1>b.x0&&a.y0<b.y1&&a.y1>b.y0
 const casillas=r=>{const q=[];for(let j=Math.floor((r.y0+1)/T);j<=Math.floor((r.y1-1)/T);j++)for(let i=Math.floor((r.x0+1)/T);i<=Math.floor((r.x1-1)/T);i++)q.push([i,j]);return q}
 function suelo(t,i,j){
  // El largo del carro asoma fuera del mapa cuando ya está en la boca del camino: ahí se puede salir.
  const l=plano(),I=Math.max(0,Math.min(l.w-1,i)),J=Math.max(0,Math.min(l.h-1,j));if(I!==i||J!==j)return celda(I,J)==='d'&&suelo(t,I,J)
  const c=celda(i,j)
  if(c==='d'){const p=puertaEn(i,j);return !!(p&&p.camino&&!cerrado(p))}
  return TIPOS[t].pisa.includes(c)
 }
 // ¿Cabe el vehículo ahí? Lo que ya se esté tocando no cuenta: nadie queda atrapado.
 function cabeV(t,x,y,e,solidos=bloques(),ya=null){
  const r=rect(t,x,y,e),antes=ya?new Set(casillas(ya).map(([i,j])=>j*1000+i)):null
  for(const [i,j] of casillas(r)){const k=j*1000+i;if(antes?.has(k))continue;if(!suelo(t,i,j)||solidos.has(k))return false}
  return true
 }
 // Gente, perros y carros que hay delante: no se atropella a nadie.
 function estorbo(r,ya){
  for(const v of vecinos){const u=lugarVecino(v),c={x0:u.x-10,x1:u.x+10,y0:u.y-14,y1:u.y+2};if(cruzan(r,c)&&!(ya&&cruzan(ya,c)))return 'gente'}
  for(const p of perros){const u={x0:p.x*T+6,x1:p.x*T+26,y0:p.y*T+12,y1:p.y*T+28};if(cruzan(r,u)&&!(ya&&cruzan(ya,u)))return 'perro'}
  for(const c of coches)if(!c.fuera){const u=cuerpo(c,0,0),m={x0:u.x0+3,x1:u.x1-3,y0:u.y0+5,y1:u.y1-5};if(cruzan(r,m)&&!(ya&&cruzan(ya,m)))return 'carro'}
  return null
 }

 // ───── Semáforos: donde dos calzadas se cruzan. La luz es la misma para mi vehículo y para el tráfico.
 const cruceros=new Map()
 function esquinas(l=plano()){
  if(!cruceros.has(l.id)){
   const grupo=e=>{const f=[...new Set((l.trafico||[]).filter(c=>c.eje===e).map(c=>c.fila))].sort((a,b)=>a-b),g=[];for(const n of f)if(g.length&&n-g.at(-1).at(-1)<=1)g.at(-1).push(n);else g.push([n]);return g}
   cruceros.set(l.id,grupo('x').flatMap(h=>grupo('y').map(v=>({x0:v[0]*T,x1:(v.at(-1)+1)*T,y0:h[0]*T,y1:(h.at(-1)+1)*T}))))
  }
  return cruceros.get(l.id)
 }
 // 0: pasan los que van a lo ancho · 1: los que van a lo largo.
 const luz=()=>Math.floor(now()/7000)%2
 const rojo=(r,ya,e)=>(e==='h')===(luz()===1)&&esquinas().some(c=>cruzan(r,c)&&!cruzan(ya,c))
 // Los carros del mapa respetan la luz y frenan detrás de mí.
 function ordenar(){
  if(!coches.length)return
  const q=mio_(),parado=q.lugar===s.lugar&&!q.conduce&&TIPOS[q.tipo]
  const mia=enMarcha()?rect(tipo()==='taxi'?'pickup':q.tipo,mio().x,mio().y,eje):parado?rect(q.tipo,q.x,q.y,q.eje||'h'):null
  const hay=esquinas().length
  for(const c of coches){
   if(c.fuera)continue
   const v=c.via;let tope=1e9
   if(hay&&(v.h?luz()===1:luz()===0))for(const z of v.cruces)if(c.d<=z.a+1&&c.d>z.a-60){tope=Math.min(tope,z.a-2)}
   if(mia){
    const u=cuerpo(c,0,0),enCarril=v.h?mia.y0<u.y1-4&&mia.y1>u.y0+4:mia.x0<u.x1-4&&mia.x1>u.x0+4
    if(enCarril){
     const cerca=v.sentido>0?(v.h?mia.x0:mia.y0):v.largo-(v.h?mia.x1:mia.y1),lejos=v.sentido>0?(v.h?mia.x1:mia.y1):v.largo-(v.h?mia.x0:mia.y0)
     if(c.d<lejos&&c.d>cerca-70)tope=Math.min(tope,Math.max(c.d-1,cerca-12))
    }
   }
   if(c.d>=tope-24){c.v=Math.min(c.v,Math.max(0,tope-c.d)*4);if(c.d>tope)c.d=Math.max(tope,c.d-3)}
  }
 }

 // ───── Camino por casillas (para el taxi y para «llévelo ahí» con el dedo).
 function trazar(t,meta,solidos){
  const l=plano(),[sx,sy]=casillaDe(mio().x,mio().y),cubos=[[sy*1000+sx]],coste=new Map([[sy*1000+sx,0]]),de=new Map(),hecho=new Set()
  const vale=(i,j)=>{if(i<0||j<0||i>=l.w||j>=l.h)return false;if(!suelo(t,i,j)||solidos.has(j*1000+i))return false;const x=i*T+16,y=pies(j)-1;return t==='moto'||cabeV(t,x,y,'h',solidos)||cabeV(t,x,y,'v',solidos)}
  for(let n=0;n<cubos.length;n++)for(const k of cubos[n]||[]){
   if(hecho.has(k))continue
   hecho.add(k)
   const i=k%1000,j=(k-i)/1000
   if(meta(i,j)){const p=[];for(let c=k;c!==sy*1000+sx;c=de.get(c))p.unshift([c%1000,(c-c%1000)/1000]);return p}
   if(celda(i,j)==='d'&&(i!==sx||j!==sy))continue
   for(const [a,b] of dirs){
    const u=i+a,v=j+b,m=v*1000+u,c=n+(celda(u,v)==='+'?2:5)
    if((coste.get(m)??1e9)<=c||!vale(u,v))continue
    coste.set(m,c);de.set(m,k);(cubos[c]??=[]).push(m)
   }
  }
  return null
 }

 // ───── Subir y bajar.
 function subir(){
  const q=mio_()
  if(!TIPOS[q.tipo]||q.lugar!==s.lugar)return false
  soltar();ruta=null;s.monta=null;s.montado=false
  s.x=Math.floor(q.x/T);s.y=Math.floor((q.y-7)/T);pos={x:q.x,y:q.y,lugar:s.lugar,cx:s.x,cy:s.y};rastro=[];estela=[];stride=null
  q.conduce=true;visto=s.lugar;eje=q.eje||'h';cara=q.dir;vx=vy=0;camino=null
  urge('f8-vehiculos-'+q.tipo);sound('puerta');botones()
  avisar('Arriba todos. Flechas o arrastre el dedo · H bocina · V para bajarse.');sync();save();return true
 }
 // Por qué no se puede dejar ahí, o '' si está bien.
 function estorbaAqui(r){
  const l=plano()
  for(const p of l.puertas)if(cruzan(r,{x0:p.x*T-2,x1:p.x*T+34,y0:p.y*T,y1:(p.y+2)*T}))return 'Ahí tapa una puerta. Adelante un poquito.'
  if(l.parada&&cruzan(r,{x0:(l.parada.x-1)*T,x1:(l.parada.x+2)*T,y0:(l.parada.y-1)*T,y1:(l.parada.y+2)*T}))return 'Ese es el puesto del por puesto. ¡Ahí no!'
  const my=(r.y0+r.y1)/2,mx=(r.x0+r.x1)/2
  if((l.trafico||[]).some(c=>c.eje==='x'?Math.abs(my-(c.fila*T+16))<14:Math.abs(mx-(c.fila*T+16))<14))return 'En plena calzada estorba. Arrímese a la acera.'
  return ''
 }
 function bajar(forzado=false){
  const q=mio_()
  if(!conduce())return false
  const p=mio(),r=rect(q.tipo,p.x,p.y,eje),mal=!forzado&&estorbaAqui(r)
  if(mal){avisar(mal);sound('menu');sync();return false}
  const solidos=bloques(),[cx,cy]=casillaDe(p.x,p.y)
  const libre=(i,j)=>pisable(celda(i,j))&&celda(i,j)!=='d'&&!solidos.has(j*1000+i)&&!casillas(r).some(([a,b])=>a===i&&b===j)
  let donde=null,nota=1e9
  for(let j=cy-3;j<=cy+3;j++)for(let i=cx-3;i<=cx+3;i++){const d=Math.hypot(i-cx,j-cy)+(j<cy?.3:0);if(d<nota&&libre(i,j)){nota=d;donde=[i,j]}}
  if(!donde){if(!forzado){avisar('No hay por dónde abrir la puerta. Muévalo un pelín.');sync();return false}donde=[cx,cy]}
  Object.assign(q,{conduce:false,lugar:s.lugar,x:Math.round(p.x),y:Math.round(p.y),dir:cara,eje})
  s.x=donde[0];s.y=donde[1];pos.lugar=null;rastro=[];estela=[];stride=null;vx=vy=0;camino=null;soltar();ruta=null
  sound('puerta');botones();if(!forzado)avisar('Quedó parqueada. Sigan a pie; aquí los espera.');sync();save();return true
 }
 // Último sitio donde se puede dejar sin tapar nada: ahí queda si el grupo se va en autobús.
 function recordar(){
  const q=mio_(),p=mio();if(!conduce())return
  if(q.lugar===s.lugar&&visto===s.lugar&&estorbaAqui(rect(q.tipo,p.x,p.y,eje)))return
  visto=s.lugar;Object.assign(q,{lugar:s.lugar,x:Math.round(p.x),y:Math.round(p.y),dir:cara,eje})
 }
 let visto=null
 // El vehículo se deja donde estaba cuando se sale del mapa sin ser por un camino (autobús, puerta, sendero).
 function llegar(l){
  const q=mio_()
  if(q.conduce&&q.lugar&&q.lugar!==l.id&&!cruzando){q.conduce=false;vx=vy=0;camino=null}
  else if(q.conduce){q.lugar=l.id;urge('f8-vehiculos-'+q.tipo)}
  if(!cruzando)taxi=null
  camino=null;botones()
 }

 // ───── Conducir: una vez por fotograma.
 function andarAuto(dt,t){
  // Una meta señalada con el dedo (o el taxi) se sigue casilla a casilla.
  const p=mio()
  if(!camino?.length)return null
  const [i,j]=camino[0],x=i*T+16,y=pies(j)-1,d=Math.hypot(x-p.x,y-p.y)
  if(d<9){camino.shift();return camino.length?andarAuto(dt,t):null}
  return [(x-p.x)/d,(y-p.y)/d]
 }
 function mover(dt,t){
  const q=mio_(),tp=taxi?'moto':q.tipo,v=TIPOS[tp]
  if(ruta){// un toque en el mapa: se va manejando hasta allí
   const {x,y}=ruta;ruta=null
   if(!taxi){const so=bloques();camino=trazar(tp,(i,j)=>i===x&&j===y,so)||trazar(tp,(i,j)=>Math.abs(i-x)+Math.abs(j-y)<=1,so)}
  }
  let [a,b]=voluntad()
  if(dialogue||victory||mode!=='world'||ocupado()||hayDialogo())a=b=0
  else if(!taxi&&(a||b))camino=null
  if(!a&&!b){const c=andarAuto(dt,t);if(c)[a,b]=c;else if(taxi&&!dialogue&&!hayDialogo()){llegoTaxi();return}}
  const n=Math.hypot(a,b),tope=(taxi?210:v.vmax*(q.tanque===FASE8.jornada()?1.12:1))
  const mx=n?a/n*tope*Math.min(1,n):0,my=n?b/n*tope*Math.min(1,n):0
  // Se acelera poco a poco y se frena bastante más rápido; al girar, el morro va detrás de la mano.
  const paso=(de,a)=>{const freno=!a||Math.sign(a)!==Math.sign(de)&&de;const k=(freno?v.acel*2.6:v.acel)*dt*(camino?2:1);return de<a?Math.min(a,de+k):Math.max(a,de-k)}
  vx=paso(vx,mx);vy=paso(vy,my)
  const vel=Math.hypot(vx,vy)
  if(vel<4){vx=vy=0;return}
  // Hacia dónde mira: manda el eje con más velocidad, con un margen para que no tiemble.
  const nuevo=Math.abs(vx)>Math.abs(vy)*1.15?'h':Math.abs(vy)>Math.abs(vx)*1.15?'v':eje
  const solidos=bloques(),p=mio()
  if(nuevo!==eje&&cabeV(tp,p.x,p.y,nuevo,solidos,rect(tp,p.x,p.y,eje)))eje=nuevo
  cara=eje==='h'?vx<0?1:vx>0?2:cara===1?1:2:vy<0?3:vy>0?0:cara;s.dir=cara
  const pasos=Math.max(1,Math.ceil(vel*dt/6));frenado=Math.max(0,frenado-dt)
  for(let k=0;k<pasos;k++){
   let movio=false,espera=false // esperar detrás de alguien no es quedarse atascado: el camino se conserva
   for(const [dx,dy] of [[vx*dt/pasos,0],[0,vy*dt/pasos]]){
    if(!dx&&!dy)continue
    const ya=rect(tp,p.x,p.y,eje),r=rect(tp,p.x+dx,p.y+dy,eje),mira=rect(tp,p.x+dx+Math.sign(dx)*14,p.y+dy+Math.sign(dy)*14,eje)
    let quien=estorbo(mira,ya);const alto=rojo(mira,ya,dx?'h':'v')
    // Frente a un carro que tampoco se mueve, al rato se le saca el cuerpo; a la gente nunca.
    if(quien==='carro'&&(t<sacando||trabado>1.4)){if(t>=sacando)sacando=t+2200;quien=null}
    if(quien||alto){
     espera=true
     if(dx)vx=0;else vy=0
     trabado+=dt/pasos
     if(camino&&quien&&trabado>2&&now()-bocinaAt>2500)bocina()
     if(taxi&&trabado>7){llegoTaxi();return}
     if(t-avisado>5000){avisado=t;avisar(alto?'Semáforo en rojo. Se espera, que para eso está.':quien==='perro'?'¡El perrito! Se frenó solo.':quien==='gente'?'Frenó solo: primero pasa la gente. H para tocar corneta.':'Frenó solo detrás del carro.')}
     continue
    }
    if(cabeV(tp,p.x+dx,p.y+dy,eje,solidos,ya)){p.x+=dx;p.y+=dy;movio=true;trabado=Math.max(0,trabado-dt/pasos*.5);continue}
    // Esquina: si es solo un canto, se desliza hacia el centro de la casilla.
    const otro=dx?'y':'x',centro=otro==='y'?Math.round((p.y-26)/T)*T+26:Math.round((p.x-16)/T)*T+16,hueco=centro-p[otro],m=Math.sign(hueco)*Math.min(Math.abs(hueco),Math.abs(dx||dy))
    if(m&&cabeV(tp,p.x+(otro==='x'?m:dx),p.y+(otro==='y'?m:dy),eje,solidos,ya)){p[otro]+=m;movio=true}
    else if(m&&cabeV(tp,p.x+(otro==='x'?m:0),p.y+(otro==='y'?m:0),eje,solidos,ya)){p[otro]+=m;movio=true}
    else if(dx)vx*=.5;else vy*=.5
   }
   if(!movio){camino&&(camino.atasco=(camino.atasco||0)+(espera?.05:1))>40&&(camino=null);break}
   const [cx,cy]=casillaDe(p.x,p.y)
   if(cx!==s.x||cy!==s.y){
    p.cx=cx;p.cy=cy
    if(celda(cx,cy)==='d'){
     const lugar=s.lugar;cruzando=true;posar(cx,cy,t);cruzando=false
     if(s.lugar!==lugar){const u=mio();u.y-=1;rastro=[];estela=[];vx*=.6;vy*=.6;camino=null;cara=s.dir;eje=cara===1||cara===2?'h':'v';q.km+=1;recordar();if(taxi)seguirTaxi();return}
    }else{s.x=cx;s.y=cy;s.steps=(s.steps||0)+1;FASE8.cada('pisar',cx,cy,celda(cx,cy))}
    recordar()
   }
  }
  rueda+=vel*dt;detras(tp,vel,t)
 }
 // Polvo en tierra, chapoteo en charcos y el ronroneo del motor.
 function detras(tp,vel,t){
  const p=mio(),l=plano(),atras={x:p.x-Math.sign(vx)*TIPOS[tp].largo/2,y:p.y-Math.sign(vy)*16},c=celda(s.x,s.y)
  const charco=c==='r'||mojado>.3&&alAire()&&charcosDe(l).some(q=>Math.abs(q.x-p.x)<q.rx+8&&Math.abs(q.y-p.y)<q.ry+10&&q.z<mojado)
  if(t-sonar>190){
   sonar=t
   if(vel>60){
    if(charco){salpicar(p.x,p.y,'agua',8,1.3);sound('chapoteo')}
    else if(c==='g')salpicar(atras.x,atras.y,'hoja',4)
    else if(!['ciudad','metropoli'].includes(l.tipo))salpicar(atras.x,atras.y,'tierra',3,1.2)
   }
   if(tp!=='taxi'){const f=(tp==='moto'?92:tp==='camioneta'?48:62)+vel*.22;tone(f,f*.9,.13,'sawtooth',.008)}
  }
 }

 // ───── Bocina.
 function bocina(){
  bocinaAt=now();sound('bocina')
  if(!conduce()&&!taxi)return
  const p=mio(),ux=eje==='h'?cara===1?-1:1:0,uy=eje==='v'?cara===3?-1:1:0,solidos=bloques()
  // Quien está delante se quita con calma, si tiene para dónde.
  for(const v of vecinos){
   const u=lugarVecino(v),ad=(u.x-p.x)*ux+(u.y-p.y)*uy,lado=Math.abs((u.x-p.x)*uy-(u.y-p.y)*ux)
   if(ad<0||ad>96||lado>40)continue
   for(const [a,b] of [[uy,ux],[-uy,-ux],[ux,uy]]){const x=v.x+a,y=v.y+b;if((a||b)&&walkable(x,y,solidos)&&celda(x,y)!=='d'&&!vecinos.some(w=>w.x===x&&w.y===y)){v.a=a;v.b=b;v.x=x;v.y=y;v.at=now();break}}
  }
 }

 // ───── Taxi: a dónde se puede ir y cómo se ve el recorrido.
 const vias_=id=>[...new Set(LUGARES[id].puertas.filter(p=>p.camino&&LUGARES[p.a]).map(p=>p.a))]
 function destinos(){
  const l=plano(),vistos=new Set(),r=[]
  for(const p of l.puertas){const n=p.rotulo;if(!n||p.camino||vistos.has(n)||p.a==='salir'||r.length>=7)continue;vistos.add(n);r.push({n,lugar:l.id,x:p.x,y:p.y+1,cacao:5})}
  // Pueblos a los que llega un camino, con la carretera por medio.
  for(const a of vias_(l.id))for(const b of LUGARES[a].tipo==='ruta'?vias_(a):[a])if(b!==l.id&&LUGARES[b].tipo!=='ruta'&&LUGARES[b].tipo!=='mitico'&&!r.some(d=>d.lugar===b))r.push({n:'Hasta '+LUGARES[b].nombre,lugar:b,via:a===b?[b]:[a,b],cacao:12})
  return r
 }
 function pedirTaxi(desde){
  const lista=destinos()
  if(!lista.length){avisar('«De aquí no salgo yo, mi pana: no hay calle».');return}
  MENU.abrir('¿Para dónde, jefe?',[...lista.map(d=>({n:d.n+' · '+d.cacao+' cacaos',f:()=>montarTaxi(d,desde)})),{n:'Nada, gracias',f:()=>{}}]);sound('menu')
 }
 function montarTaxi(d,desde){
  if((s.cacao||0)<d.cacao){avisar('«Sin '+d.cacao+' cacaos no arranca, chamo».');return false}
  if(conduce()&&!bajar())return false
  s.cacao-=d.cacao
  const solidos=bloques(),cerca=desde||casillaDe(mio().x,mio().y)
  s.x=cerca[0];s.y=cerca[1];pos={x:s.x*T+16,y:pies(s.y)-1,lugar:s.lugar,cx:s.x,cy:s.y};rastro=[];estela=[];s.monta=null;s.montado=false
  taxi={d,espera:0,resto:d.via?d.via.slice():[],at:now()};vx=vy=0;eje='h';cara=2
  urge('movil-taxi');sound('puerta');botones();seguirTaxi()
  const frase={caracas:'«Agárrese, que la Libertador a esta hora es burda de brava».',maracaibo:'«Vos tranquilo, primo, que yo me sé los huecos por nombre».',porlamar:'«Muchacho, con esta brisa hasta el taxi va sabroso».',barquisimeto:'«¡Na’guará de cola! Menos mal que me sé el atajo».',coro:'«Voy despacio por las calles viejas. Son de piedra y de paciencia».'}
  avisar(frase[aqui()]||'«Súbase, que yo lo dejo en la puerta».');sync();return true
 }
 function seguirTaxi(){
  if(!taxi)return
  const {d}=taxi,sig=taxi.resto[0]
  if(sig===s.lugar){taxi.resto.shift();seguirTaxi();return}
  const solidos=bloques()
  let meta=null
  if(sig)meta=(i,j)=>{const p=puertaEn(i,j);return !!(p&&p.camino&&p.a===sig)}
  else if(d.x!==undefined)meta=(i,j)=>Math.abs(i-d.x)+Math.abs(j-d.y)<=1
  else{const e=LUGARES[d.lugar].parada||LUGARES[d.lugar].entrada;meta=(i,j)=>Math.abs(i-e.x)+Math.abs(j-e.y)<=3}
  camino=trazar('moto',meta,solidos)
  if(!camino)llegoTaxi()
 }
 // Se llega: rodando (ya se vio) o de un tirón con «Ya llegamos».
 function llegoTaxi(){
  if(!taxi)return
  const {d}=taxi;taxi=null;camino=null;vx=vy=0;trabado=0
  const lejos=s.lugar!==d.lugar||d.x!==undefined&&Math.abs(s.x-d.x)+Math.abs(s.y-d.y)>2
  if(lejos){
   const l=LUGARES[d.lugar],e=d.x!==undefined?d:{x:(l.parada||l.entrada).x,y:(l.parada||l.entrada).y+1}
   s.vuelta=null;colocar(d.lugar,[e.x,e.y],3)
  }
  const [cx,cy]=casillaDe(mio().x,mio().y),solidos=bloques()
  if(!walkable(cx,cy,solidos))for(const [a,b] of OCHO)if(walkable(cx+a,cy+b,solidos)){s.x=cx+a;s.y=cy+b;break}
  pos.lugar=null;rastro=[];estela=[];soltar();ruta=null;botones();sound('puerta')
  avisar('«Listo, aquí es. '+d.n.replace(/^Hasta /,'')+'. Que le vaya bonito».');sync();save()
 }

 // ───── Alquilar y devolver.
 function alquilar(t,precio,quien){
  const q=mio_()
  if((s.cacao||0)<precio){avisar('Faltan cacaos: son '+precio+'.');return false}
  s.cacao-=precio
  const [cx,cy]=casillaDe(mio().x,mio().y),solidos=bloques()
  // Se deja parada en el hueco más cercano donde quepa y no estorbe.
  let donde=null,nota=1e9
  // Primero un sitio de ley; si el pueblo es apretado, donde quepa.
  for(const estricto of [true,false]){
   for(let j=cy-12;j<=cy+12;j++)for(let i=cx-14;i<=cx+14;i++){
    const d=Math.hypot(i-cx,j-cy)
    if(d<1.4||d>=nota)continue
    for(const e of ['h','v'])for(const sube of [0,14]){const x=i*T+16,y=pies(j)-1+sube,r=rect(t,x,y,e)
     if(cabeV(t,x,y,e,solidos)&&(!estricto||!estorbaAqui(r))&&!estorbo(r)&&!casillas(r).some(([a,b])=>a===cx&&b===cy)){donde={x,y,eje:e};nota=d;break}}
   }
   if(donde)break
  }
  if(!donde){const y=pies(cy)-1;donde={x:cx*T+16,y,eje:'h'}}
  Object.assign(q,{tipo:t,lugar:s.lugar,conduce:false,dir:donde.eje==='h'?2:0,...donde});q.alquileres++
  urge('f8-vehiculos-'+t);sound('win');save();subir()
  avisar(quien);return true
 }
 function puesto(a){
  const q=mio_(),t=a.tipo,v=TIPOS[t],tiene=q.tipo===t&&q.lugar===s.lugar
  const ops=[]
  if(tiene)ops.push({n:'Subirse',f:subir})
  else ops.push({n:(a.prestada?'Pedirla prestada':'Alquilar '+v.n)+(a.cacao?' · '+a.cacao+' cacaos':''),f:()=>alquilar(t,a.cacao,a.entrega)})
  if(q.tipo&&q.lugar&&q.lugar!==s.lugar)ops.push({n:'Que me traigan '+TIPOS[q.tipo].n+' · 5 cacaos',f:()=>{if((s.cacao||0)<5){avisar('Faltan cacaos.');return}alquilar(q.tipo,5,'«Ahí se la trajo mi sobrino. Ni un rayón… nuevo».')}})
  if(tiene)ops.push({n:'Devolverla',f:()=>{Object.assign(q,{tipo:'',lugar:''});avisar('Entregada. «Cuando quiera, a la orden».');sound('menu');save();sync()}})
  ops.push({n:'Ahora no',f:()=>{}})
  MENU.abrir(a.titulo,ops)
 }
 const ALQUILERES=[
  {k:'moto-bqto',tipo:'moto',lugar:'barquisimeto',cacao:15,titulo:'Motos El Crepúsculo',id:'motorizado',nombre:'Yorman',dice:'1:¡Na’guará, cliente! La roja prende a la primera, casi siempre.|0:Se mete por donde una pick-up ni se asoma. Casco puesto y ojo con las señoras.',entrega:'«Vaya pues. Me la trae entera, ¿oyó?».'},
  {k:'moto-mcbo',tipo:'moto',lugar:'maracaibo',cacao:15,titulo:'Mototaxis La Chinita',id:'motorizado',nombre:'Neuro',dice:'1:¡Qué molleja de sol! En moto por lo menos te pega brisa, primo.|0:Vos la lleváis por los callejones y la dejáis sombreada. El asiento quema.',entrega:'«Andá pues, y no me la dejéis al sol».'},
  {k:'moto-pmv',tipo:'moto',lugar:'porlamar',cacao:15,titulo:'Motos de la Marina',id:'motorizado',nombre:'Chelías',dice:'1:Mijo, en esta isla todo queda cerquita si uno no va a pie.|0:’Tá bueno: me la trae antes que salga el ferry y sin arena en la cadena.',entrega:'«Llévesela, compai. Y sin arena, que después chilla».'},
  {k:'pickup-saman',tipo:'pickup',lugar:'saman',cacao:0,prestada:true,titulo:'La pick-up de Don Ulises',id:'llanero',nombre:'Don Ulises',dice:'0:Camarita, mi pick-up no se alquila: se presta a gente de palabra.|1:Las llaves están puestas. En la platabanda cabe lo que sea, hasta un becerro.',entrega:'«Trátela como a una vaca fina: sin apuro y sin golpes».'},
  {k:'pickup-quibor',tipo:'pickup',lugar:'quibor',cacao:25,titulo:'Fletes Doña Nina',id:'abuela',nombre:'Doña Nina',dice:'0:¡Ah mundo! Tengo la pick-up parada y las tinajas sin repartir.|1:Alquílela, mijo. Lo que quepa atrás, se puede cargar.',entrega:'«Vaya pues, y esquíveme los cardones».'},
  {k:'camioneta-val',tipo:'camioneta',lugar:'valencia',cacao:35,titulo:'Camionetas La Encrucijada',id:'chofer',nombre:'Señor Aquiles',dice:'1:Chamo, esta camioneta lleva un equipo de bolas criollas completo, con fanáticos.|0:Eso sí: en calle angosta no entra ni rezando. Avisado está.',entrega:'«Llévesela. Y no me monte más de los que caben… bueno, dos más».'},
  {k:'camioneta-ccs',tipo:'camioneta',lugar:'caracas',cacao:35,titulo:'Camionetas El Silencio',id:'chofer',nombre:'Wilmer',dice:'1:¿Qué es la vaina, pana? Camioneta grande, pa’ cargar a todo el combo.|0:Por la avenida vas fino. Por el callejón te quedas atorado y yo no respondo.',entrega:'«Dale, pues. Si se apaga, le das dos palmaditas».'},
  {k:'4x4-andes',tipo:'todoterreno',lugar:'andes',cacao:40,titulo:'El rústico de Eleuterio',id:'andino',nombre:'Don Eleuterio',dice:'0:A la orden, mano. Este rústico sube donde las mulas se sientan a pensar.|1:Trochas, barro, quebradas: lo que a pie está cerrado, con él se abre.',entrega:'«Vaya con calma, ¿sí o qué? La montaña no se apura».'},
  {k:'4x4-elorza',tipo:'todoterreno',lugar:'elorza',cacao:40,titulo:'Rústicos del Arauca',id:'llanero',nombre:'Guate Ramón',dice:'1:¡Ah malaya el invierno! Con este pasa el estero como Pedro por su casa.|0:Cámara, donde vea señal pintada a mano, métase. Hay gente que no sale en el mapa.',entrega:'«Arranque, camarita. Y si se hunde, me chifla».'},
  {k:'4x4-delta',tipo:'todoterreno',lugar:'tucupita',cacao:40,titulo:'Rústicos del Delta',id:'petrolero',nombre:'Señor Lisandro',dice:'0:Con las lluvias, al sur solo se pasa en doble. A pie ni lo intente.|1:Este aguanta. Lo manejé veinte años y los dos seguimos andando.',entrega:'«Con respeto por los caños y por quien vive en ellos».'}
 ]
 const TAXIS=[['caracas','Elvis, taxista','1:¿Taxi, mi pana? Taxímetro no hay, pero hay conversación incluida.'],['maracaibo','Nerio, taxista','1:¡Mirá! Montate, que con este calor nadie camina por gusto.'],['valencia','Gledys, taxista','1:¿Para dónde, corazón? Te llevo por la calle bonita.'],['barquisimeto','Argenis, taxista','1:¡Vaya pues! Dígame la dirección, o dígame «donde la mata», que también sé.'],['porlamar','Fucho, taxista','1:Mijo, súbase. Aquí conozco hasta los perros por el nombre.'],['coro','Segundo, taxista','0:Taxi. Sin aire. Con ventana.']]
 function pintaPuesto(a,X,Y){
  const q=mio_()
  // Si el vehículo anda por ahí, el puesto queda con su letrero.
  box(X-14,Y-34,28,16,ink);box(X-12,Y-32,24,12,a.tipo==='todoterreno'?'#4a7a48':a.tipo==='moto'?'#c8383c':a.tipo==='pickup'?'#c85a30':'#2f8a9a');box(X-2,Y-18,4,18,'#6a4634')
  ctx.fillStyle='#fff2d6';ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.fillText(a.prestada?'PRESTO':'ALQUILO',X,Y-23)
  if(!(q.tipo===a.tipo&&(q.lugar===s.lugar||q.conduce)))pintar(a.tipo,X+30,Y,'h',2,0,null)
 }

 // ───── Dibujo: capa de atrás, la gente sentada y la carrocería.
 function pintar(t,x,y,e,dir,cuadroR,gente){
  const h='f8-vehiculos-'+t;urge(h)
  const im=ART[h],[w,a]=TIPOS[t].celda,vista=e==='h'?0:dir===3?2:1,izq=e==='h'&&dir===1,nombre=['lado','frente','espalda'][vista]
  if(!im)return
  const Y=Math.round(y-a+5),X=Math.round(x-w/2),capa=k=>spr(ctx,im,cuadroR*w,(vista*2+k)*a,w,a,X,Y,1,izq)
  capa(0)
  if(gente){
   const sitios=TIPOS[t].asientos[nombre],fila=vista===0?izq?1:2:vista===1?0:3
   for(let i=Math.min(gente.length,sitios.length)-1;i>=0;i--){
    const [dx,alto]=sitios[i],px_=Math.round(x+(izq?-dx:dx)),base=Math.round(y-alto),q=gente[i]
    if(q.m){mini(q.m,px_,base+2,false,izq);continue}
    pide('anda-'+q.id);const yo=ART['anda-'+q.id]
    if(yo)spr(ctx,yo,0,fila*40,32,27,px_-16,base-27)
   }
  }
  capa(1)
 }
 const dentro=()=>[{id:s.lider},...seguidores()]
 function figuraMia(){
  const q=mio_(),p=posicion(),t=taxi?'taxi':q.tipo,anda=Math.hypot(vx,vy)>12,k=anda&&!motion.matches?Math.floor(rueda/9)%4:0
  const x=p.x,y=p.y+(t!=='taxi'&&t!=='moto'&&eje==='h'?3:0)
  const figura=()=>{
   if(t==='taxi'){
    urge('movil-taxi');const im=ART['movil-taxi'];if(!im)return
    const w=im.width/4,a=im.height/3,fila=eje==='h'?0:cara===3?2:1
    spr(ctx,im,k*w,fila*a,w,a,Math.round(x-w/2),Math.round(y-a+5),1,eje==='h'&&cara===1)
   }else if(t==='moto'){
    pintar('moto',x,y,eje,cara,k,[{id:s.lider}])
   }else pintar(t,x,y,eje,cara,k,dentro())
   if(now()-bocinaAt<700)tagMapa(t==='moto'?'¡Pi-pi!':'¡Piiip!',x,y-(t==='camioneta'?78:66))
  }
  return {x,y,ancho:34,figura,dibuja(){oval(ctx,x,y-1,eje==='h'?TIPOS[q.tipo]?.largo/2+4||30:18,eje==='h'?6:9,'#1a113058');figura()}}
 }
 function figuras(l){
  const q=mio_(),r=[]
  if(conduce()&&q.tipo==='moto'){
   // Los demás vienen detrás, cada quien en la suya.
   seguidores().filter(a=>a.id).slice(0,3).forEach((a,i)=>{
    const p=posicion(),atras=40+i*34,dx=eje==='h'?cara===1?atras:-atras:(i%2?16:-16),dy=eje==='v'?cara===3?atras:-atras:(i%2?9:-5),x=p.x+dx,y=p.y+dy
    if(celda(...casillaDe(x,y))!=='#'&&'.+ed'.includes(celda(...casillaDe(x,y))))r.push({x,y,ancho:20,figura(){pintar('moto',x,y,eje,cara,0,[a])},dibuja(){oval(ctx,x,y-1,14,5,'#1a113058');pintar('moto',x,y,eje,cara,motion.matches?0:Math.floor(rueda/9)%4,[a])}})
   })
  }
  if(!q.conduce&&TIPOS[q.tipo]&&q.lugar===l.id&&seVe(q.x,q.y,120))r.push({x:q.x,y:q.y,ancho:40,dibuja(){oval(ctx,q.x,q.y-1,(q.eje==='v'?20:TIPOS[q.tipo].largo/2+4),7,'#1a113058');pintar(q.tipo,q.x,q.y,q.eje||'h',q.dir,0,null)}})
  return r
 }
 function luces(l,k){
  if(k<=.15)return
  const q=mio_()
  if(enMarcha()){
   const p=posicion(),ux=eje==='h'?cara===1?-1:1:0,uy=eje==='v'?cara===3?-1:1:0
   halo(p.x+ux*52,p.y-12+uy*48,2.6,.9*k);halo(p.x+ux*96,p.y-12+uy*88,3.2,.55*k);halo(p.x+ux*24,p.y-22+uy*14,1,.8*k)
  }else if(!q.conduce&&q.lugar===l.id&&TIPOS[q.tipo])halo(q.x,q.y-20,1.2,.35*k)
 }
 // Los postes del semáforo, en dos esquinas de cada cruce.
 function postes(l){
  const r=[]
  for(const c of esquinas(l))for(const [x,y,h] of [[c.x0-6,c.y0-2,1],[c.x1+6,c.y1+26,0]]){
   if(!seVe(x,y,60))continue
   r.push({x,y,ancho:8,dibuja(){
    box(x-2,y-46,4,46,'#4a4458');box(x-6,y-66,12,22,ink)
    const verde=(h===1)===(luz()===0)
    box(x-3,y-63,6,6,verde?'#5a2430':'#ff5a4a');box(x-3,y-53,6,6,verde?'#62e88a':'#1f4a30')
   }})
  }
  return r
 }

 // ───── Lo que hay a mano.
 function cosas(l){
  const q=mio_(),r=[]
  if(!q.conduce&&TIPOS[q.tipo]&&q.lugar===l.id)for(const [i,j] of casillas(rect(q.tipo,q.x,q.y,q.eje||'h')))r.push({tipo:'sitio',x:i,y:j,n:'Subir a '+TIPOS[q.tipo].n,lejos:2,o:{usar:subir}})
  return r
 }
 // Parar un taxi que viene pasando no es una cosa sólida: no le corta el paso a nadie.
 function taxiCerca(){
  if(!coches.length)return null
  const p=mio()
  for(const c of coches)if(!c.fuera&&c.id==='taxi'){
   const u=cuerpo(c),x=(u.x0+u.x1)/2,y=u.y0+20
   if(Math.hypot(x-p.x,y-p.y)<76)return {tipo:'sitio',x:Math.floor(x/T),y:Math.floor(y/T),n:'Parar el taxi',o:{usar(){c.v=0;pedirTaxi()}}}
  }
  return null
 }
 function aMano(){
  if(taxi)return null
  if(!conduce())return taxiCerca()
  const t=typeof CARRETERAS!=='undefined'?CARRETERAS.alPaso():null;if(t)return t
  return {tipo:'sitio',x:s.x,y:s.y,n:'Bajarse (V)',o:{usar:()=>bajar()}}
 }
 let mando=null,baja=null
 function botones(){
  if(!mando){
   mando=document.createElement('div');mando.id='f8-mando';mando.style.cssText='position:absolute;left:10px;bottom:10px;gap:8px;z-index:3;display:none'
   const boton=(id,n,f)=>{const b=document.createElement('button');b.id=id;b.textContent=n;b.style.cssText='min-width:64px;min-height:44px;opacity:.9;font-size:13px';b.onclick=()=>{f();b.blur?.()};mando.append(b);return b}
   boton('f8-pito','Corneta',bocina);baja=boton('f8-baja','Bajarse',()=>taxi?llegoTaxi():bajar())
   el('stage')?.append(mando)
  }
  const ver=enMarcha()&&mode==='world'
  mando.style.display=ver?'flex':'none';baja.textContent=taxi?'Ya llegamos':'Bajarse'
 }
 let vistos=false
 function vivir(dt,t){
  if(mode!=='world')return
  if(lugarVisto!==s.lugar){lugarVisto=s.lugar;if(conduce()){mio_().lugar=s.lugar;urge('f8-vehiculos-'+mio_().tipo)}botones()}
  if(vistos!==enMarcha()){vistos=enMarcha();botones()}
  if(enMarcha()){
   if(!afuera()){if(conduce())mio_().conduce=false;taxi=null;return}
   s.calma=Math.max(s.calma||0,3)
   mover(Math.min(.05,dt),t)
  }
  ordenar()
 }
 function tecla(k){
  if(k==='h'&&enMarcha()){bocina();return true}
  if(k==='x'&&enMarcha()){taxi?llegoTaxi():bajar();return true}
  return false
 }
 function llenar(){mio_().tanque=FASE8.jornada()}

 FASE8.modulo({id:'vehiculos',nuevo:()=>({tipo:'',lugar:'',x:0,y:0,dir:2,eje:'h',conduce:false,alquileres:0,km:0,tanque:-1}),
  objetos:[
   ...ALQUILERES.map(a=>({k:a.k,en:l=>l.id===a.lugar,cerca:l=>l.parada?[l.parada.x-8,l.parada.y+3]:[l.entrada.x+7,l.entrada.y+2],ancho:0,n:()=>a.titulo,alto:58,hoja:'f8-vehiculos-'+a.tipo,
    dibuja:(X,Y)=>pintaPuesto(a,X,Y),usar:()=>puesto(a),pide:()=>!mio_().alquileres}))
  ],
  gente:[
   ...ALQUILERES.map(a=>({k:'due-'+a.k,en:l=>l.id===a.lugar,cerca:(l,r)=>{const p=r.get("vehiculos-"+a.k)||[l.entrada.x,l.entrada.y];return [p[0]-3,p[1]+1]},id:a.id,nombre:a.nombre,dice:a.dice,abre:()=>puesto(a),pide:()=>!mio_().alquileres})),
   ...TAXIS.map(([lugar,nombre,dice])=>({k:'taxi-'+lugar,en:l=>l.id===lugar,cerca:l=>[(l.parada||l.entrada).x+7,(l.parada||l.entrada).y],id:'chofer',nombre,dice,abre:()=>pedirTaxi(),pide:()=>false}))
  ],
  cosas,aMano,figuras:l=>afuera(l)?[...figuras(l),...postes(l)]:[],luces,llegar,vivir,tecla,
  tapa:l=>{const q=mio_();return !q.conduce&&TIPOS[q.tipo]&&q.lugar===l.id?casillas(rect(q.tipo,q.x,q.y,q.eje||'h')):[]},
  diario:()=>{const q=mio_();return q.alquileres?[{n:'Al volante',cara:'chofer',si:()=>true,dice:()=>'Manejamos '+(q.alquileres===1?'una vez':q.alquileres+' veces')+' y cruzamos '+q.km+' tramos de carretera. A la señora que cruzaba la esperamos como se debe.'}]:[]},
  noticias:()=>mio_().alquileres?['TRÁNSITO: se reporta un grupo de aprendices que frena en cada esquina. Los perros lo agradecen.']:[]
 })
 return {conduce,enMarcha,tipo,subir,bajar,alquilar,bocina,pedirTaxi,montarTaxi,destinos,llenar,figuraMia,TIPOS,HOJAS,rect,cabeV,trazar,luz,esquinas,llegoTaxi,taxiVivo:()=>taxi,velocidad:()=>Math.hypot(vx,vy),pintar,ALQUILERES}
})()
