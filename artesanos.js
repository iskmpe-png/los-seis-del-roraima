'use strict'
// Fase 08 · Festival de artesanos (propuesta 24). Seis puestos en la plaza de Quíbor en agosto y diciembre; el resto del año,
// tres talleres abiertos en su pueblo. Cada oficio se hace con las manos y la pieza queda dibujada tal como se hizo.
const ARTESANOS=(()=>{
 const mio=()=>FASE8.de('artesanos')
 const L=FASE8.lapiz
 const tope=(n,a,b)=>Math.max(a,Math.min(b,n))
 const MESES_F=[8,12],PLAZA='quibor',CASA='f8-artesanos-casa'
 const hayFestival=()=>MESES_F.includes(mes())
 // Puesto (dos casillas) y, al lado, quien atiende.
 const PUESTOS=[[13,10],[21,9],[18,12],[24,12],[9,13],[13,13]]
 const COLORES=[['rojo','#d8443c','#8a2430'],['amarillo','#f0c040','#a87818'],['verde','#4a9a54','#26603c'],['azul','#3a76b0','#22467a'],['crema','#f4e8c8','#b8a480'],['negro','#3a2c34','#1c1420'],['fucsia','#d85a98','#8a2a60'],['naranja','#e88838','#a04c1c']]

 const OFICIOS={
  sombrero:{n:'sombrero de cogollo',art:'un sombrero',maestro:'Señora Petra Salazar',cara:'margarita',region:'Margarita',
   hola:'1:¡Muchacho, arrímate! En Margarita el cogollo se seca, se trenza y se cose.|0:La trenza va en espiral. Si la puntada se sale, el sombrero queda tuerto.',precio:26},
  chinchorro:{n:'chinchorro',art:'un chinchorro',maestro:'Señora Ana González',cara:'wayuu',region:'La Guajira',
   hola:'0:Bienvenido. Soy wayuu, y en mi familia tejer se aprende mirando a las mayores.|0:El secreto es la tensión: cada hilo pide la suya para que la orilla salga recta.',precio:40},
  cesta:{n:'cesta de moriche',art:'una cesta',maestro:'Señor Ramón Moraleda',cara:'cestero',region:'Delta Amacuro',
   hola:'0:Soy warao, del Delta. El moriche nos da la fibra, y la palma se respeta.|0:Primero se piensa el dibujo. Después se teje de memoria, vuelta por vuelta.',precio:30},
  madera:{n:'talla en madera',art:'una talla',maestro:'Don Eligio Dávila',cara:'andino',region:'Mérida',
   hola:'0:A la orden, mano. La figura ya está dentro del trozo, ¿sí o qué?|1:Uno no más le quita lo que sobra. El problema es saber qué sobra.',precio:32},
  ceramica:{n:'vasija de barro',art:'una vasija',maestro:'Doña Chayo Colmenárez',cara:'locero',region:'Quíbor',
   hola:'1:¡Na’guará, ayudante nuevo! En Lara el barro se amasa con paciencia.|0:Suba la pared parejita: si un anillo se sale mucho, se le viene abajo.',precio:28},
  mascara:{n:'máscara de papel maché',art:'una máscara',maestro:'Maestro Cirilo Aponte',cara:'abuelo',region:'Miranda',
   hola:'0:En Yare los Diablos Danzantes pagan promesa; esa máscara no se juega.|0:Aquí hacemos una de adorno. Pinte un lado y repítalo igualito en el otro.',precio:36}
 }
 const TIPOS=Object.keys(OFICIOS)
 const TALLERES={ceramica:'quibor',cesta:'tucupita',sombrero:'porlamar'}

 // ═════════════ El dibujo de cada pieza: una rejilla de 32×32 puntos. Lo que se hizo es lo que se ve.
 function dibujar(c,p,x,y,k){
  const d=p.d,B=(u,v,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x+u*k),Math.round(y+v*k),Math.ceil(w*k),Math.ceil(h*k))},T_='#21192b'
  if(p.tipo==='sombrero'){
   const [ancho,alto]=[[13,8],[10,13],[16,6]][d.copa],base=22,pa=['#e8d090','#c8a860','#fff0c0']
   // Ala ancha y ovalada, copa redondeada: que de lejos se lea sombrero y no caja.
   B(16-ancho+2,base-2,ancho*2-4,8,T_);B(16-ancho,base-1,ancho*2,6,T_)
   B(16-ancho+1,base,ancho*2-2,4,pa[0]);B(16-ancho+3,base-1,ancho*2-6,6,pa[0]);B(16-ancho+3,base+4,ancho*2-6,1,pa[1]);B(16-ancho+2,base,4,1,pa[2])
   const t=base-alto
   B(11,t-1,10,2,T_);B(9,t,14,2,T_);B(8,t+1,16,alto-1,T_)
   B(11,t,10,1,pa[2]);B(10,t+1,12,1,pa[0]);B(9,t+2,14,alto-2,pa[0]);B(9,t+2,3,alto-2,pa[2]);B(20,t+2,3,alto-2,pa[1])
   if(d.copa===0)B(13,t,6,2,pa[1])
   B(9,base-4,14,3,COLORES[d.cinta][1]);B(9,base-2,14,1,COLORES[d.cinta][2])
   // Las puntadas, donde de verdad cayó la aguja.
   d.puntos.forEach((e,i)=>{const fila=Math.floor(i/6),u=16-ancho+2+(i%6)*((ancho*2-5)/5),v=fila?base-6-((i%6)%2):base+1;B(fila?10+(i%6)*2.4:u,v+e,1,1,'#7a5a28')})
  }else if(p.tipo==='chinchorro'){
   B(0,6,2,3,T_);B(30,6,2,3,T_)
   for(let i=0;i<9;i++){const u=1+i*.5;B(u,8+i*.6,1,1,'#c8b088');B(31-u,8+i*.6,1,1,'#c8b088')}
   for(let u=4;u<28;u++){
    const t=(u-4)/23,cae=Math.sin(t*Math.PI)*8,i=Math.min(7,Math.floor(t*8)),col=COLORES[d.bandas[i]],e=d.tension[i]
    B(u,11+cae-e-1,1,9+e*2+1,T_);B(u,11+cae-e,1,8+e*2,col[1]);if(u%2)B(u,13+cae,1,1,col[2]);B(u,16+cae+e,1,2,col[2])
    if(u%3===0)B(u,19+cae+e,1,3,col[1])
   }
  }else if(p.tipo==='cesta'){
   B(8,3,16,2,T_);B(7,4,2,8,T_);B(23,4,2,8,T_);B(9,4,14,1,'#a87838')
   B(3,11,26,18,T_);B(4,12,24,16,'#d8b068')
   for(let v=12;v<28;v+=2)for(let u=4;u<28;u+=2)if((u+v)%4===0)B(u,v,2,1,'#b88c48')
   d.g.forEach((on,i)=>{if(on){const u=4+(i%6)*4,v=13+Math.floor(i/6)*3;B(u,v,4,3,COLORES[d.c][1]);B(u,v+2,4,1,COLORES[d.c][2])}})
   B(2,10,28,3,'#a87838');B(2,10,28,1,'#e8c888')
  }else if(p.tipo==='madera'){
   B(4,28,24,3,T_);B(5,28,22,2,'#6a4428')
   const col=COLORES[d.color]
   d.g.forEach((on,i)=>{if(!on)return;const u=4+(i%12)*2,v=8+Math.floor(i/12)*2;B(u-.4,v-.4,2.8,2.8,T_)})
   d.g.forEach((on,i)=>{if(!on)return;const a=i%12,b=Math.floor(i/12),u=4+a*2,v=8+b*2;B(u,v,2,2,on===2?col[1]:'#c89058');B(u,v,2,.5,'#ffffff55');if((a+b*3)%5===0)B(u,v+1,2,.5,'#00000033')})
  }else if(p.tipo==='ceramica'){
   const col=COLORES[d.glaze]
   d.r.forEach((r,i)=>{const v=28-(i+1)*3;B(16-r*1.7-1,v-.5,r*3.4+2,4,T_)})
   d.r.forEach((r,i)=>{const v=28-(i+1)*3,w=r*3.4,u=16-r*1.7;B(u,v,w,3,col[1]);B(u,v,w*.22,3,'#ffffff44');B(u+w*.72,v,w*.28,3,col[2])
    if(d.banda&&(i===2||i===4)){for(let a=0;a<w-1;a+=2)B(u+a,v+(d.banda===1?1:(a/2)%2+.5),1,1,'#fff3d4');if(d.banda===3)B(u,v+1.5,w,.5,T_)}})
   const top=d.r[7];B(16-top*1.7,3.5,top*3.4,1,T_)
  }else{
   const cuernos=d.cuernos
   for(const s_ of [-1,1]){
    const cx=16+s_*8
    if(cuernos===0)for(let i=0;i<7;i++){B(cx+s_*i*.8-1,8-i,3,2,T_);B(cx+s_*i*.8-.5,8-i,2,1.5,i%2?'#f4e8c8':'#d8443c')}
    else if(cuernos===1)for(let i=0;i<8;i++){const a=i/7*4.2;B(cx+s_*(4-Math.cos(a)*4)-1,6-Math.sin(a)*5,3,3,T_);B(cx+s_*(4-Math.cos(a)*4)-.5,6.5-Math.sin(a)*5,2,2,'#f0c040')}
    else for(let j=0;j<3;j++)for(let i=0;i<4+j;i++)B(cx+s_*(j*2+i*.3)-1,9-i-j,2,2,i===3+j?'#fff3d4':T_)
   }
   B(7,7,18,24,T_);B(5,10,22,17,T_)
   d.g.forEach((v,i)=>{const col=v<0?'#e8c8a0':COLORES[v][1];B(8+(i%8)*2,8+Math.floor(i/8)*2.2,2,2.3,col)})
   for(const u of [10,19]){B(u,13,4,3,T_);B(u+1,14,2,1,'#fff3d4')}
   B(11,24,10,4,T_);for(let i=0;i<4;i++){B(12+i*2.4,24,1,2,'#fff8ec');B(12.8+i*2.4,26,1,2,'#fff8ec')}
  }
 }
 const calidad=q=>q>=.8?'de maestro':q>=.55?'bien hecha':'de aprendiz'
 const nombrePieza=p=>OFICIOS[p.tipo].n+' '+calidad(p.q)
 const valor=p=>Math.round(OFICIOS[p.tipo].precio*(.45+p.q*.85))
 const enMorral=()=>mio().piezas.filter(p=>p.estado==='morral')

 // ═════════════ Hacer una pieza. «obra» es el trabajo a medias; no se guarda hasta terminar.
 let obra=null
 const EMPEZAR={
  sombrero:()=>({paso:'forma',d:{copa:0,cinta:0,puntos:[]},u:320,v:100,errores:[]}),
  chinchorro:()=>({paso:'colores',d:{bandas:[],tension:[]},deriva:0,mal:0}),
  cesta:()=>({paso:'dibujo',d:{g:Array(30).fill(0),c:0},fila:0,vista:[],mirar:false,miradas:0,cur:0}),
  madera:()=>({paso:'figura',d:{g:Array(120).fill(1),figura:0,color:3},cur:0,dano:0,ancha:false}),
  ceramica:()=>({paso:'torno',d:{r:[4,4,4,4,4,4,4,4],glaze:3,banda:0},fila:3}),
  mascara:()=>({paso:'cuernos',d:{cuernos:0,g:Array(80).fill(-1)},color:0,cur:0})
 }
 function crear(tipo){
  obra={tipo,...EMPEZAR[tipo]()}
  urge('f8-artesanos-lamina-mesa');pantalla()
 }
 function acabar(q){
  const o=obra,m=mio();obra=null
  const pieza={n:++m.serie,tipo:o.tipo,d:o.d,q:Math.round(tope(q,0,1)*100)/100,estado:'morral',mes:mes()}
  m.piezas.push(pieza);if(m.piezas.length>24){const i=m.piezas.findIndex(p=>p.estado==='vendida'||p.estado==='regalada');if(i>=0)m.piezas.splice(i,1)}
  m.hechas[o.tipo]=(m.hechas[o.tipo]||0)+1;sound('win');save()
  const M=OFICIOS[o.tipo],frase=q>=.8?'Eso no lo hace cualquiera. Ya tiene manos.':q>=.55?'Está bien. La segunda le sale mejor.':'Quedó torcidita, pero es suya. Se aprende.'
  RONDA.mostrar({titulo:'Su '+M.n,subtitulo:'Pieza '+calidad(pieza.q)+' · vale unos '+valor(pieza)+' cacaos',texto:'«'+frase+'» — '+M.maestro+'. La pieza va en el morral.',volver:null,
   pintar:c=>{fondo(c);dibujar(c,pieza,192,70,8)},
   acciones:[['Llevarla a la casa de los Seis',()=>{colocarEnCasa(pieza);RONDA.cerrar()}],['Regalarla a alguien',()=>{llevar(pieza);RONDA.cerrar()}],['Venderla aquí',()=>{vender(pieza);RONDA.cerrar()}],['Guardarla en el morral',()=>RONDA.cerrar()]]})
 }
 const fondo=c=>{L.lamina(c,'f8-artesanos-lamina-mesa')}
 const dejar=['Dejar el trabajo',()=>{obra=null;RONDA.cerrar()}]
 function pon(titulo,sub,texto,acciones,extra){RONDA.mostrar({titulo,subtitulo:sub,texto,volver:null,acciones:[...acciones,dejar],...extra})}
 function pantalla(){
  const o=obra;if(!o)return
  const M=OFICIOS[o.tipo],t=M.maestro
  ;({sombrero:pSombrero,chinchorro:pChinchorro,cesta:pCesta,madera:pMadera,ceramica:pCeramica,mascara:pMascara})[o.tipo](o,t)
 }
 const paleta=(f,sel,lista=[0,1,2,3,6,7])=>lista.map(i=>[(i===sel?'● ':'')+'Color '+COLORES[i][0],()=>f(i)])
 const flechas={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]}
 const ok=k=>k==='e'||k==='enter'||k===' '

 // ── Sombrero: forma y cinta, y dieciséis puntadas siguiendo la espiral.
 const GUIA=Array.from({length:12},(_,i)=>{const a=i*.62,r=150-i*9;return [Math.round(320+Math.cos(a)*r),Math.round(208+Math.sin(a)*r*.8)]})
 function puntada(){
  const o=obra,[a,b]=GUIA[o.errores.length],lejos=Math.hypot(o.u-a,o.v-b)
  o.errores.push(Math.round(lejos));o.d.puntos.push(lejos<14?0:lejos<30?1:2);sound(lejos<20?'menu':'sello')
  if(o.errores.length===GUIA.length)return acabar(1-Math.max(0,o.errores.reduce((x,y)=>x+y,0)/GUIA.length-8)/45)
  pantalla()
 }
 function pSombrero(o,t){
  if(o.paso==='forma')return pon('Sombrero de cogollo',t,'Escoja la forma y el color de la cinta. Así mismo va a quedar.',
   [...['Copa redonda','Copa alta','Ala ancha'].map((n,i)=>[(o.d.copa===i?'● ':'')+n,()=>{o.d.copa=i;pantalla()}]),...paleta(i=>{o.d.cinta=i;pantalla()},o.d.cinta),['Coser',()=>{o.paso='coser';pantalla()}]],
   {pintar:c=>{fondo(c);dibujar(c,{tipo:'sombrero',d:o.d},192,70,8)}})
  pon('Coser la trenza',t+' · puntada '+(o.errores.length+1)+' de '+GUIA.length,'Lleve la aguja al punto que brilla y clávela. Toque el punto o use flechas y E.',[['Clavar la aguja',puntada]],{
   tocar:(x,y)=>{o.u=x;o.v=y;puntada()},
   tecla:k=>{const d=flechas[k];if(d){o.u=tope(o.u+d[0]*8,0,640);o.v=tope(o.v+d[1]*8,0,416);return true}if(ok(k)){puntada();return true}return false},
   pintar:(c,ahora)=>{fondo(c)
    for(let i=150;i>40;i-=18){c.fillStyle=(i/18|0)%2?'#e8d090':'#d8bc74';c.beginPath?.();c.ellipse?.(320,208,i+14,(i+14)*.8,0,0,7);c.fill?.()}
    GUIA.forEach(([a,b],i)=>{const hecho=i<o.errores.length;L.caja(c,a-4,b-4,8,8,hecho?'#7a5a28':'#a8884a')})
    for(let i=1;i<o.errores.length;i++)for(let j=0;j<=8;j++){const [a,b]=GUIA[i-1],[u,v]=GUIA[i];L.caja(c,a+(u-a)*j/8+o.d.puntos[i]*4,b+(v-b)*j/8+o.d.puntos[i]*4,4,4,'#7a5a28')}
    const [a,b]=GUIA[o.errores.length],brilla=motion.matches||Math.floor(ahora/300)%2;L.caja(c,a-9,b-9,18,18,'#21192b');L.caja(c,a-7,b-7,14,14,brilla?'#fff3a0':'#ffc040')
    for(let k=0;k<9;k++)L.caja(c,o.u+k*4,o.v-k*4,4,4,'#e8ecf4');L.caja(c,o.u-3,o.v-3,6,6,'#21192b')}})
 }

 // ── Chinchorro: ocho franjas de color y la tensión justa para cada una.
 const GRUESO=[1,0,-1,0,-1,1,1,0]   // Cuánto ensancha cada color: hilo grueso (1), parejo (0) o fino (-1).
 function apretar(f){
  const o=obra,i=o.d.tension.length,e=tope(GRUESO[o.d.bandas[i]]+f,-2,2)
  o.d.tension.push(e);o.mal+=Math.abs(e);sound(e?'sello':'menu')
  if(o.d.tension.length===8)return acabar(1-o.mal/9)
  pantalla()
 }
 function pChinchorro(o,t){
  const vista={tipo:'chinchorro',d:{bandas:Array.from({length:8},(_,i)=>o.d.bandas[i]??4),tension:Array.from({length:8},(_,i)=>o.d.tension[i]??0)}}
  if(o.paso==='colores'){
   return pon('El chinchorro',t+' · franja '+Math.min(8,o.d.bandas.length+1)+' de 8','Arme la trama, franja por franja. Los colores quedan en ese orden.',
    [...o.d.bandas.length<8?paleta(i=>{o.d.bandas.push(i);pantalla()},-1,[0,1,2,3,4,5,6,7]):[['Montar el telar',()=>{o.paso='tejer';pantalla()}]],['Quitar la última',()=>{o.d.bandas.pop();pantalla()}]],
    {pintar:c=>{fondo(c);dibujar(c,vista,192,70,8)}})
  }
  const i=o.d.tension.length,g=GRUESO[o.d.bandas[i]]
  pon('Tejer la franja '+(i+1),t,'Hilo '+COLORES[o.d.bandas[i]][0]+': '+['finito, se afloja solo','parejo, noble','gordo, ensancha'][g+1]+'. ¿Cómo lo aprieta?',
   [['Aflojar',()=>apretar(1)],['Normal',()=>apretar(0)],['Apretar',()=>apretar(-1)]],
   {tecla:k=>{const f={arrowleft:1,arrowup:0,arrowright:-1}[k];if(f===undefined)return false;apretar(f);return true},
    pintar:c=>{fondo(c);dibujar(c,vista,192,70,8);const u=192+(4+i*3)*8;L.caja(c,u,70+6*8,24,4,'#fff3a0');L.letra(c,'▼',u+12,70+6*8-6,{lado:'center',tam:18,color:'#fff3a0'})}})
 }

 // ── Cesta: dibuje el motivo y téjalo de memoria, vuelta por vuelta.
 const CELDA={x:176,y:60,w:48,h:48}
 const celdaCesta=(x,y)=>{const a=Math.floor((x-CELDA.x)/CELDA.w),b=Math.floor((y-CELDA.y)/CELDA.h);return a>=0&&a<6&&b>=0&&b<5?b*6+a:-1}
 function marcar(i){
  const o=obra
  if(i<0)return
  o.cur=i
  if(o.paso==='dibujo'){o.d.g[i]^=1;sound('menu')}
  else if(Math.floor(i/6)===o.fila){const a=i%6;o.vista[a]=o.vista[a]?0:1;sound('menu')}
  pantalla()
 }
 function pasarVuelta(){
  const o=obra,pedida=o.d.g.slice(o.fila*6,o.fila*6+6),hecha=Array.from({length:6},(_,i)=>o.vista[i]||0)
  o.fallos=(o.fallos||0)+pedida.filter((v,i)=>v!==hecha[i]).length
  o.tejido??=[];o.tejido.push(...hecha);o.vista=[];o.fila++;sound('menu')
  if(o.fila<5){o.cur=o.fila*6;return pantalla()}
  o.d={g:o.tejido,c:o.d.c};acabar(1-o.fallos/12-o.miradas*.07-(o.pedido<5?.3:0))
 }
 function pCesta(o,t){
  const rejilla=c=>{fondo(c);L.caja(c,CELDA.x-10,CELDA.y-10,CELDA.w*6+20,CELDA.h*5+20,'#21192b');L.caja(c,CELDA.x-6,CELDA.y-6,CELDA.w*6+12,CELDA.h*5+12,'#a87838')
   for(let i=0;i<30;i++){const b=Math.floor(i/6),x=CELDA.x+(i%6)*CELDA.w,y=CELDA.y+b*CELDA.h
    const on=o.paso==='dibujo'||o.mirar?o.d.g[i]:b<o.fila?o.tejido[i]:b===o.fila?o.vista[i%6]:0,velado=o.paso==='tejer'&&!o.mirar&&b>o.fila
    L.caja(c,x+2,y+2,CELDA.w-4,CELDA.h-4,velado?'#8a6430':on?COLORES[o.d.c][1]:'#e8c888');L.caja(c,x+2,y+CELDA.h-12,CELDA.w-4,6,'#00000022');for(let k=10;k<40;k+=12)L.caja(c,x+k,y+6,3,CELDA.h-12,'#ffffff30')}
   if(o.paso==='tejer'&&!o.mirar){const y=CELDA.y+o.fila*CELDA.h;L.caja(c,CELDA.x-20,y+18,12,12,'#fff3a0')}
   const x=CELDA.x+(o.cur%6)*CELDA.w,y=CELDA.y+Math.floor(o.cur/6)*CELDA.h;for(const [a,b,w,h] of [[0,0,48,3],[0,45,48,3],[0,0,3,48],[45,0,3,48]])L.caja(c,x+a,y+b,w,h,'#fff3a0')}
  const comun={tocar:(x,y)=>marcar(celdaCesta(x,y)),tecla:k=>{const d=flechas[k];if(d){const a=tope(o.cur%6+d[0],0,5),b=o.paso==='tejer'?o.fila:tope(Math.floor(o.cur/6)+d[1],0,4);o.cur=b*6+a;return true}if(ok(k)){marcar(o.cur);return true}return false},pintar:rejilla}
  if(o.paso==='dibujo'){
   const n=o.d.g.filter(Boolean).length
   return pon('El motivo de la cesta',t+' · '+n+' cuadros marcados','Toque los cuadros del dibujo (o flechas y E). Con cinco o más ya se ve.',
    [...paleta(i=>{o.d.c=i;pantalla()},o.d.c,[0,2,5,7]),['Tejer de memoria',()=>{o.pedido=n;o.paso='tejer';o.fila=0;o.cur=0;pantalla()},n<2]],comun)
  }
  pon('Vuelta '+(o.fila+1)+' de 5',t,o.mirar?'Mírelo bien…':'Marque esta vuelta como la dibujó. No se ve: está en su cabeza.',
   [['Apretar la vuelta',pasarVuelta],[o.mirar?'Tapar el dibujo':'Mirar el dibujo',()=>{o.mirar=!o.mirar;if(o.mirar)o.miradas++;pantalla()}]],comun)
 }

 // ── Madera: la figura está dentro del trozo; hay que quitar lo que sobra.
 const FIGURAS=[
  {n:'Tonina',m:['............','............','.....##.....','...######...','..########.#','#########.##','..##########','...##....###','............','............']},
  {n:'Turpial',m:['............','......###...','.....####...','.....#####..','...######...','..######....','.######.....','###..#.#....','.....#.#....','............']},
  {n:'Cuatro',m:['.....##.....','.....##.....','.....##.....','.....##.....','...######...','...######...','....####....','..########..','..########..','...######...']}
 ]
 const forma=n=>FIGURAS[n].m.join('').split('').map(c=>c==='#')
 const TALLA={x:176,y:48,k:24}
 function gubia(i){
  const o=obra,f=forma(o.d.figura)
  if(i<0)return
  o.cur=i
  const lote=o.ancha?[i,i+1,i+12,i+13].filter((j,n)=>j<120&&(n%2===0||i%12<11)):[i]
  let mal=false
  for(const j of lote)if(o.d.g[j]){o.d.g[j]=0;if(f[j]){o.dano++;mal=true}}
  sound(mal?'sello':'menu');pantalla()
 }
 function lijar(){
  const o=obra,f=forma(o.d.figura),sobra=o.d.g.filter((v,i)=>v&&!f[i]).length
  o.sobra=sobra;o.paso='pintar';pantalla()
 }
 function pMadera(o,t){
  if(o.paso==='figura')return pon('Escoja la figura',t,'¿Qué va a sacar de este trozo de cedro?',FIGURAS.map((f,i)=>[f.n,()=>{o.d.figura=i;o.paso='tallar';pantalla()}]),{pintar:c=>{fondo(c);FIGURAS.forEach((f,n)=>{const g=forma(n);g.forEach((v,i)=>{if(v)L.caja(c,48+n*200+(i%12)*12,130+Math.floor(i/12)*12,12,12,'#c89058')});L.letra(c,f.n,120+n*200,290,{lado:'center'})})}})
  if(o.paso==='pintar')return pon('A pintar',t,o.dano?'Se le fue la gubia '+o.dano+(o.dano===1?' vez':' veces')+'. Escoja el color y entréguela.':'Ni un mordisco de más. Escoja el color.',
   [...paleta(i=>{o.d.color=i;o.d.g=o.d.g.map(v=>v?2:0);pantalla()},o.d.color),['Terminar',()=>{o.d.g=o.d.g.map(v=>v?2:0);acabar(1-o.dano/14-o.sobra/40)}]],{pintar:c=>{fondo(c);dibujar(c,{tipo:'madera',d:o.d},192,40,8)}})
  const f=forma(o.d.figura)
  pon('Tallar: '+FIGURAS[o.d.figura].n,t+' · mordiscos a la figura: '+o.dano,'Quite la madera de fuera del trazo. Toque el trozo, o flechas y E.',
   [[o.ancha?'Cambiar a gubia fina':'Cambiar a gubia ancha',()=>{o.ancha=!o.ancha;pantalla()}],['Lijar (ya está)',lijar]],
   {tocar:(x,y)=>{const a=Math.floor((x-TALLA.x)/TALLA.k),b=Math.floor((y-TALLA.y)/TALLA.k);if(a>=0&&a<12&&b>=0&&b<10)gubia(b*12+a)},
    tecla:k=>{const d=flechas[k];if(d){o.cur=tope(Math.floor(o.cur/12)+d[1],0,9)*12+tope(o.cur%12+d[0],0,11);return true}if(ok(k)){gubia(o.cur);return true}return false},
    pintar:c=>{fondo(c);L.caja(c,TALLA.x-6,TALLA.y-6,300,252,'#21192b')
     o.d.g.forEach((v,i)=>{const a=i%12,b=Math.floor(i/12),x=TALLA.x+a*24,y=TALLA.y+b*24
      if(v){L.caja(c,x,y,24,24,'#c89058');L.caja(c,x,y+(a*7+b*3)%18+2,24,2,'#a86c3c');L.caja(c,x,y,24,2,'#e8b880')}else{L.caja(c,x,y,24,24,'#5a3a2a');if(f[i])L.caja(c,x+4,y+4,16,16,'#8a2430')}
      // El trazo a lápiz de la figura.
      if(f[i]){const borde=(dx,dy,w,h)=>L.caja(c,x+dx,y+dy,w,h,'#2a1c34');if(a===0||!f[i-1])borde(0,0,3,24);if(a===11||!f[i+1])borde(21,0,3,24);if(b===0||!f[i-12])borde(0,0,24,3);if(b===9||!f[i+12])borde(0,21,24,3)}})
     const x=TALLA.x+(o.cur%12)*24,y=TALLA.y+Math.floor(o.cur/12)*24,w=o.ancha?48:24;for(const [a,b,u,v] of [[0,0,w,3],[0,w-3,w,3],[0,0,3,w],[w-3,0,3,w]])L.caja(c,x+a,y+b,u,v,'#fff3a0')}})
 }

 // ── Cerámica: el perfil que usted suba en el torno es el de la vasija.
 const desploma=r=>r.findIndex((v,i)=>i&&Math.abs(v-r[i-1])>2)
 function ancho(fila,r){const o=obra;o.fila=fila;o.d.r[fila]=tope(r,1,7);sound('menu');pantalla()}
 function hornear(){
  const o=obra,r=o.d.r
  if(r.every(v=>v===r[0])){sound('sello');o.aviso='Eso todavía es un cilindro. Dele barriga, cuello o boca antes de meterlo al horno.';return pantalla()}
  if(desploma(r)>0){o.avisos=(o.avisos||0)+1;sound('sello');o.aviso='¡Se le viene abajo! Entre un anillo y otro no puede haber tanto salto.';return pantalla()}
  // Lo que pide el horno: pared pareja y una forma con intención.
  const saltos=r.slice(1).reduce((n,v,i)=>n+Math.abs(v-r[i]),0),gracia=Math.max(...r)-Math.min(...r),giros=r.slice(2).filter((v,i)=>(v-r[i+1])*(r[i+1]-r[i])<0).length
  acabar(.55+Math.min(.35,gracia*.1)+Math.min(.1,saltos*.012)-giros*.1-(o.avisos||0)*.12)
 }
 function pCeramica(o,t){
  const caido=desploma(o.d.r)
  pon('El torno',t+' · anillo '+(o.fila+1)+' de 8',o.aviso||'Arrastre el borde de cada anillo (o flechas). Panza, cuello y boca: usted decide.',
   [['Más ancho',()=>ancho(o.fila,o.d.r[o.fila]+1)],['Más angosto',()=>ancho(o.fila,o.d.r[o.fila]-1)],['Anillo de arriba',()=>{o.fila=Math.min(7,o.fila+1);pantalla()}],['Anillo de abajo',()=>{o.fila=Math.max(0,o.fila-1);pantalla()}],
    ...paleta(i=>{o.d.glaze=i;pantalla()},o.d.glaze,[0,3,4,7]),...['Sin greca','Puntos','Zigzag','Raya'].map((n,i)=>[(o.d.banda===i?'● ':'')+n,()=>{o.d.banda=i;pantalla()}]),['Al horno',hornear]],
   {trazo:(x,y,fase)=>{const i=Math.floor((294-y)/24);if(fase==='fin')return pantalla();if(i>=0&&i<8){o.fila=i;o.d.r[i]=tope(Math.round(Math.abs(x-320)/13.6),1,7);o.aviso=''}},
    tecla:k=>{const d=flechas[k];if(d){o.aviso='';if(d[0])ancho(o.fila,o.d.r[o.fila]+d[0]);else{o.fila=tope(o.fila-d[1],0,7);pantalla()}return true}if(ok(k)){hornear();return true}return false},
    pintar:(c,ahora)=>{fondo(c);L.caja(c,200,300,240,20,'#21192b');L.caja(c,204,302,232,14,'#8a7a84')
     const giro=motion.matches?0:Math.floor(ahora/90)%8;for(let i=giro;i<29;i+=8)L.caja(c,206+i*8,304,6,3,'#c8b8b8')
     dibujar(c,{tipo:'ceramica',d:o.d},192,70,8)
     const v=270-o.fila*24,w=o.d.r[o.fila]*13.6;for(const s_ of [-1,1])L.caja(c,320+s_*w+(s_>0?2:-12),v+6,10,12,'#fff3a0')
     if(caido>0)L.letra(c,'¡SE VA A DESPLOMAR!',320,48,{lado:'center',tam:18,color:'#ff8a6a'})}})
 }

 // ── Máscara: cuernos, un lado libre y el otro igualito.
 const CARA={x:192,y:56,k:32,h:30}
 function brocha(i){
  const o=obra;if(i<0)return
  const a=i%8,izq=a<4
  if(o.paso==='izquierda'?!izq:izq)return
  o.cur=i;o.d.g[i]=o.d.g[i]===o.color?-1:o.color;sound('menu');pantalla()
 }
 function secar(){
  const o=obra;let igual=0,pintados=0
  for(let b=0;b<10;b++)for(let a=0;a<4;a++){const v=o.d.g[b*8+a],w=o.d.g[b*8+7-a];if(v>=0){pintados++;if(v===w)igual++}else if(w>=0)pintados++}
  const variedad=new Set(o.d.g.filter(v=>v>=0)).size
  acabar(pintados?igual/pintados*.85+Math.min(3,variedad)*.05:0)
 }
 function pMascara(o,t){
  if(o.paso==='cuernos')return pon('Los cuernos',t,'Primero los cuernos, que mandan en toda la cara.',[...['Largos y rayados','Enroscados','De tres puntas'].map((n,i)=>[(o.d.cuernos===i?'● ':'')+n,()=>{o.d.cuernos=i;pantalla()}]),['A pintar',()=>{o.paso='izquierda';o.cur=0;pantalla()}]],{pintar:c=>{fondo(c);dibujar(c,{tipo:'mascara',d:o.d},192,70,8)}})
  const izq=o.paso==='izquierda'
  pon(izq?'El lado izquierdo':'Ahora el derecho, en espejo',t+' · pintando en '+COLORES[o.color][0],izq?'Pinte libre esta mitad. Toque los cuadros (o flechas y E).':'Repita en este lado lo mismo, como en un espejo.',
   [...paleta(i=>{o.color=i;pantalla()},o.color,[0,1,2,3,4,5]),izq?['Pasar al otro lado',()=>{o.paso='derecha';o.cur=4;pantalla()},!o.d.g.some(v=>v>=0)]:['Secar al sol',secar]],
   {tocar:(x,y)=>{const a=Math.floor((x-CARA.x)/CARA.k),b=Math.floor((y-CARA.y)/CARA.h);if(a>=0&&a<8&&b>=0&&b<10)brocha(b*8+a)},
    tecla:k=>{const d=flechas[k];if(d){o.cur=tope(Math.floor(o.cur/8)+d[1],0,9)*8+tope(o.cur%8+d[0],izq?0:4,izq?3:7);return true}if(ok(k)){brocha(o.cur);return true}return false},
    pintar:c=>{fondo(c);L.caja(c,CARA.x-8,CARA.y-8,272,316,'#21192b')
     o.d.g.forEach((v,i)=>{const x=CARA.x+(i%8)*32,y=CARA.y+Math.floor(i/8)*30;L.caja(c,x,y,31,29,v<0?'#e8c8a0':COLORES[v][1]);L.caja(c,x,y+24,31,5,'#00000018')})
     L.caja(c,CARA.x+127,CARA.y-20,3,340,'#fff3a0')
     const x=CARA.x+(o.cur%8)*32,y=CARA.y+Math.floor(o.cur/8)*30;for(const [a,b,u,v] of [[0,0,31,3],[0,26,31,3],[0,0,3,29],[28,0,3,29]])L.caja(c,x+a,y+b,u,v,'#fff')}})
 }

 // ═════════════ Qué se hace con las piezas.
 function colocarEnCasa(p){
  if(mio().piezas.filter(q=>q.estado==='casa'&&q.tipo===p.tipo).length>=EN_CASA[p.tipo].p.length){avisar('En la sala ya no cabe '+OFICIOS[p.tipo].art+' más. La pieza sigue en el morral.');return}
  p.estado='casa';save();avisar('Su '+OFICIOS[p.tipo].n+' ya está en la sala de los Seis, en la escuela.')}
 function llevar(p){mio().mano=p.n;save();avisar('Lleva '+OFICIOS[p.tipo].art+' en la mano. Hable con quien quiera regalársela.')}
 const pieza=n=>mio().piezas.find(p=>p.n===n)
 // Dos piezas al día se venden a su precio; de ahí en adelante la clientela ya compró.
 function vender(p){
  const m=mio(),d=FASE8.jornada();if(m.ventas?.dia!==d)m.ventas={dia:d,n:0}
  const k=m.ventas.n++,v=Math.max(2,Math.round((valor(p)+(hayFestival()&&aqui()===PLAZA?8:0))*(k<2?1:k<4?.4:.1)));p.estado='vendida';if(mio().mano===p.n)mio().mano=null;COMERCIO.ganar(s,v);mio().vendidas++;sound('win');save();avisar('Vendida: '+nombrePieza(p)+'. +'+v+' cacaos.'+(k>1?' Por hoy ya vendió bastante: mañana pagan mejor.':''))}
 function elegirPieza(titulo,f){MENU.abrir(titulo,[...enMorral().map(p=>({n:nombrePieza(p),f:()=>f(p)})),{n:'Ninguna'}])}
 // Cada quien recibe a su manera, según el oficio de la pieza y de dónde sea.
 const REGION={maracaibo:'1:¡Qué molleja de regalo! Vení, que te brindo un fresco.',cabimas:'1:¡Vos sí sois detallista, primo!',andes:'1:Muy amable, mano. Dios se lo pague, ¿sí o qué?',bocono:'1:Ay, tan querido. Siéntese y se toma un cafecito.',
  barquisimeto:'1:¡Na’guará de bonito! Vaya pues, muchas gracias.',quibor:'1:¡Ah mundo! ¿Para mí? Se le agradece, pues.',carora:'1:¡Na’guará! Esto va en la sala.',elorza:'1:¡Ah malaya, camarita! Eso no se desprecia.',saman:'1:¡Cuñao, qué regalazo! Cuélguelo ahí mismo.',
  porlamar:'1:¡Muchacho ’er cará! ’Tá precioso, mijo.',tucupita:'1:Gracias, mijo. Aquí se sabe lo que cuesta hacerlo.',coro:'0:Bonito trabajo. Se agradece de verdad.',caracas:'1:¡Chévere burda, pana! Me lo llevo ya.',valencia:'1:¡Qué detallazo, chamo!',canaima:'1:Gracias. Lo voy a cuidar.'}
 const clave=v=>s.lugar+'/'+v.g.nombre
 function regalar(v,p){
  const m=mio(),f=p.q>=.8?'0:Esto lo hizo una mano buena. Se le nota en cada detalle.':p.q>=.55?'0:Y hecho por usted. Eso vale más que comprado.':'0:Está chuequito… pero con cariño, y eso se ve.'
  p.estado='regalada';p.para=v.g.nombre;p.donde=s.lugar;m.mano=null;m.regalos[clave(v)]=p.n;sound('win');save()
  say((REGION[aqui()]||'1:¡Gracias! Qué bonito detalle.')+'|'+f,v.g.id,v.g.nombre,v)
 }
 let sigue=null
 function hablarV(v){
  if(sigue===v)return false
  const g=v.g,m=mio()
  if(g.f8puesto){puesto(g.f8puesto);return true}
  if(g.sitio?.mod==='artesanos'||g.sitio?.mod==='turnos'||g.f8mesa!==undefined)return false
  const normal={n:'Conversar',f:()=>{sigue=v;hablar(v);sigue=null}}
  const p=m.mano!==null&&pieza(m.mano)
  if(p&&p.estado==='morral'){MENU.abrir(g.nombre,[{n:'Regalarle '+OFICIOS[p.tipo].art,f:()=>regalar(v,p)},normal,{n:'Guardar el regalo',f:()=>{m.mano=null;save()}}]);return true}
  const dado=m.regalos[clave(v)]
  if(dado&&!m.gracias.includes(clave(v))){m.gracias.push(clave(v));save();const q=pieza(dado);say('1:¡Usted! '+(q?'Su '+OFICIOS[q.tipo].n.split(' ')[0]:'El regalo')+' lo tengo donde todo el que entra lo ve.',g.id,g.nombre,v);return true}
  if(s.lugar.startsWith('mercado-')&&enMorral().length){MENU.abrir(g.nombre,[{n:'Ofrecerle una pieza suya',f:()=>elegirPieza('¿Cuál vende?',vender)},normal]);return true}
  return false
 }
 // En un puesto o un taller: aprender, hacer otra o vender.
 function puesto(tipo){
  const M=OFICIOS[tipo],m=mio(),nuevo=!m.hechas[tipo]
  const menu=()=>MENU.abrir(M.maestro,[{n:nuevo?'Aprender el oficio':'Hacer otra pieza',f:()=>crear(tipo)},...enMorral().length?[{n:'Venderle una pieza',f:()=>elegirPieza('¿Cuál vende?',vender)}]:[],{n:'Seguir mirando'}])
  say(nuevo?M.hola:'1:¡Volvió! Las manos no se olvidan, ¿verdad?',M.cara,M.maestro);dialogue.luego=menu
 }

 // ═════════════ La plaza.
 function comite(){
  if(hayFestival())return say('1:¡Es festival! Seis puestos en la plaza y cada maestro enseña lo suyo.|0:Lo que haga es suyo: para la casa, para regalar o para vender.','ejecutiva','Nohemí, del comité')
  say('0:El festival de artesanos es en agosto y en diciembre, aquí en la plaza.|0:Mientras tanto: barro en Quíbor, cestas en Tucupita y sombreros en Porlamar.','ejecutiva','Nohemí, del comité')
  dialogue.luego=()=>MENU.abrir('El festival',[{n:'Esperar al festival',f:()=>{VIAJES.quedarse([8,12].find(x=>x>mes())||8);poblar()}},{n:'Ya volveré'}])
 }
 const taller=(tipo,cerca)=>({k:'taller-'+tipo,en:l=>l.id===TALLERES[tipo],cerca,si:()=>!(tipo==='ceramica'&&hayFestival()),id:OFICIOS[tipo].cara,nombre:OFICIOS[tipo].maestro,dice:'0:Pase al taller.',abre:()=>{},pide:()=>!mio().hechas[tipo]})
 const junto=(re,dx,dy)=>l=>{const p=l.puertas.find(p=>re.test(p.rotulo||''));return p?[p.x+dx,p.y+dy]:[l.entrada.x,l.entrada.y]}
 const gente=[
  {k:'comite',en:l=>l.id===PLAZA,cerca:l=>[l.entrada.x+4,l.entrada.y-5],id:'ejecutiva',nombre:'Nohemí, del comité',dice:'0:…',abre:()=>{},pide:()=>hayFestival()&&!Object.keys(mio().hechas).length},
  taller('ceramica',junto(/Taller de barro/,3,2)),taller('cesta',junto(/moriche/,3,2)),taller('sombrero',junto(/tejedora/,3,2))
 ]
 const objetos=[{k:'casa',en:l=>l.id==='escuela',cerca:l=>[l.entrada.x-9,l.entrada.y-6],ancho:1,si:()=>mio().piezas.length>0,n:()=>'La sala de los Seis',usar:()=>entrarCasa(),
  dibuja(X,Y){pide('f8-artesanos');const im=ART['f8-artesanos'];oval(ctx,X,Y,40,6,'#1a113060');if(im)spr(ctx,im,6*96,0,96,96,X-48,Y-88)}}]
 function entrarCasa(){const l=LUGARES[CASA];if(l)FASE8.pasar(CASA,[l.entrada.x,l.entrada.y],'La sala de los Seis')}

 // ═════════════ La casa del grupo: cada cosa en su clavo y en su repisa. Coordenadas de f8-artesanos-casa.
 const EN_CASA={
  sombrero:{k:2,p:[[64,44],[136,44],[208,44]]},mascara:{k:2,p:[[304,30],[376,30],[448,30]]},chinchorro:{k:4,p:[[60,170],[324,170]]},
  cesta:{k:2,p:[[40,306],[108,306],[176,306]]},madera:{k:2,p:[[312,106],[376,106],[440,106]]},ceramica:{k:2,p:[[64,106],[136,106],[208,106]]}
 }
 const enCasa=()=>{const n={};return mio().piezas.filter(p=>p.estado==='casa').map(p=>{const q=EN_CASA[p.tipo],i=n[p.tipo]=(n[p.tipo]??-1)+1;return {p,k:q.k,en:q.p[i%q.p.length],oculta:i>=q.p.length}}).filter(x=>!x.oculta)}
 function verPieza(p){
  MENU.abrir(nombrePieza(p),[{n:'Mirar de cerca',f:()=>RONDA.mostrar({titulo:'Su '+OFICIOS[p.tipo].n,subtitulo:'Pieza '+calidad(p.q),texto:'La hizo usted, en '+nombreMes(p.mes)+'.',pintar:c=>{urge('f8-artesanos-lamina-mesa');fondo(c);dibujar(c,p,192,70,8)},acciones:[['Volver',()=>RONDA.cerrar()]]})},
   {n:'Llevar para regalar',f:()=>{p.estado='morral';llevar(p)}},{n:'Guardar en el morral',f:()=>{p.estado='morral';save()}},{n:'Dejar ahí'}])
 }
 function cosas(l){
  const r=[],pon_=(x,y,n,usar)=>r.push({tipo:'sitio',x,y,n,o:{usar},lejos:1})
  if(l.id===PLAZA&&hayFestival())PUESTOS.forEach(([x,y],i)=>{for(const d of [0,1])pon_(x+d,y,'Puesto: '+OFICIOS[TIPOS[i]].n,()=>puesto(TIPOS[i]))})
  if(l.id===CASA){
   for(const q of enCasa()){const ancho_=q.k*16,x=Math.floor((q.en[0]+ancho_)/32),y={sombrero:2,mascara:2,ceramica:5,madera:5,chinchorro:7,cesta:11}[q.p.tipo];pon_(x,y,nombrePieza(q.p),()=>verPieza(q.p))}
   pon_(14,9,'El baúl de las piezas',()=>enMorral().length?elegirPieza('¿Qué pone en la sala?',colocarEnCasa):avisar('No trae piezas nuevas en el morral.'))
  }
  return r
 }
 // Quien tiene un taller abierto en su pueblo atiende directo, sin frase de paso.
 for(const g of gente)if(g.k.startsWith('taller-'))g.abre=()=>{},g.tipo=g.k.slice(7)
 function hablarTodo(v){
  if(sigue===v)return false
  const q=v.g.sitio
  if(q?.mod==='artesanos'){if(q.tipo)puesto(q.tipo);else comite();return true}
  return hablarV(v)
 }
 function vecinos_(l){
  if(l.id!==PLAZA||!hayFestival())return []
  return PUESTOS.map(([x,y],i)=>{const M=OFICIOS[TIPOS[i]];return {x:x+2,y,id:M.cara,nombre:M.maestro,dice:'0:…',pasea:false,f8puesto:TIPOS[i]}})
 }
 const tapa=l=>l.id===PLAZA&&hayFestival()?PUESTOS.flatMap(([x,y])=>[[x,y],[x+1,y]]):[]
 function figuras(l){
  if(l.id!==PLAZA||!hayFestival())return []
  pide('f8-artesanos')
  return PUESTOS.map(([x,y],i)=>{const X=x*32+32,Y=y*32+28
   return {x:X,y:Y,dibuja(){if(!seVe(X,Y,128))return;const im=ART['f8-artesanos'];oval(ctx,X,Y,40,6,'#1a113060');if(im)spr(ctx,im,i*96,0,96,96,X-48,Y-90)}}})
 }
 function suelo(l){
  if(l.id===CASA){pide('f8-artesanos');for(const q of enCasa())dibujar(ctx,q.p,q.en[0],q.en[1],q.k)}
  // Guirnaldas de papel de un lado a otro de la plaza.
 }
 function encima(l){
  if(l.id!==PLAZA||!hayFestival())return
  for(const [x0,x1,y] of [[8*32,17*32,8*32],[19*32,27*32,8*32+10]])for(let x=x0,i=0;x<x1;x+=14,i++){const v=y+Math.round(Math.sin((x-x0)/(x1-x0)*Math.PI)*18);if(!seVe(x,v,20))continue;box(x,v,14,1,'#21192b');box(x+3,v+1,8,6,COLORES[i%4][1]);box(x+5,v+7,4,3,COLORES[i%4][1])}
 }
 let anunciado=-1
 function llegar(l){obra=null;if(l.id===PLAZA&&hayFestival()){const t=FASE8.jornada();if(anunciado!==t){anunciado=t;presentar('Festival de artesanos','Seis oficios en la plaza de Quíbor. Toque un puesto.')}}}
 const noticias=()=>hayFestival()?['En Quíbor hay festival de artesanos: sombreros, chinchorros, cestas, tallas, barro y máscaras.']:[]
 const diario=()=>[{n:'Manos de artesano',cara:'locero',si:()=>mio().serie>0,
  dice:()=>{const m=mio(),h=TIPOS.filter(t=>m.hechas[t]);return 'Oficios aprendidos: '+h.length+' de 6. Piezas hechas: '+m.serie+'. Regaladas: '+m.piezas.filter(p=>p.estado==='regalada').length+'. Vendidas: '+m.vendidas+'.'}}]
 const final=()=>{
  const m=mio(),casa=m.piezas.filter(p=>p.estado==='casa').length,dadas=m.piezas.filter(p=>p.estado==='regalada')
  const r=[]
  if(casa)r.push({orden:45,quien:'La sala de los Seis',texto:casa+(casa===1?' pieza hecha':' piezas hechas')+' con las manos cuelga en la sala. La casa ya tiene dueño.',lugar:CASA,pueblo:'escuela',x:8,y:6,hora:5,gente:['locero','cestero']})
  if(dadas.length){const p=dadas[dadas.length-1];r.push({orden:46,quien:p.para.slice(0,34),texto:'Todavía enseña '+OFICIOS[p.tipo].art+' que usted le hizo, y cuenta quién se la dio.',lugar:PLAZA,pueblo:PLAZA,x:20,y:13,hora:8,gente:['wayuu','margarita']})}
  return r.slice(0,2)
 }
 FASE8.modulo({id:'artesanos',nuevo:()=>({piezas:[],serie:0,hechas:{},regalos:{},gracias:[],mano:null,vendidas:0}),gente,objetos,vecinos:vecinos_,hablar:hablarTodo,cosas,tapa,figuras,suelo,encima,llegar,noticias,diario,final})
 return {crear,obra:()=>obra,dibujar,puesto,vender,llevar,colocarEnCasa,entrarCasa,enMorral,hayFestival,PUESTOS,OFICIOS,TIPOS,EN_CASA,enCasa,forma,GUIA,puntada,apretar,GRUESO,marcar,pasarVuelta,gubia,lijar,hornear,ancho,brocha,secar}
})()
