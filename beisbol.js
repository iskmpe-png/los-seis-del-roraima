'use strict'
const BEISBOL=(()=>{
 const SITIOS={lanzador:[304,123],bateador:[94,166],mano:[330,139],zona:[320,259],luces:[504,60]}
 // Los ocho de la liga (liga.js). Los cuatro primeros son los de cada plaza: Lara, Zulia, Valencia y Caracas, como sus pizarras.
 const equipos=['Chivos de Barquisimeto','Picures del Lago','Gallos de Valencia','Dantas del Ávila','Loros de Coro','Pargos de Porlamar','Frailejones de Mérida','Corocoras de Barinas']
 const tipos=['Recta','Curva','Cambio','Tenedor'],momentos=['Temprano','A tiempo','Tarde']
 const voces={
  Bola:['¡Ni con una escalera!','Esa iba para la tribuna.','Buen ojo, pues.'],
  Strike:['¡Pintó la esquina!','Le pasó como un rayo.','Se quedó con las ganas.'],
  Foul:['¡Cuidado con las cotufas!','La peinó de ladito.','Esa se llevó una gorra.'],
  Ponche:['¡Abanico y a sentarse!','Le bajaron la santamaría.','Tres y se acabó el cuento.'],
  Boleto:['A primera sin despeinarse.','¡Pasaje gratis!','Cuatro malas hacen una buena.'],
  Roletazo:['De un bote a primera.','La aspiró el campocorto.','La tierra se quedó con esa.'],
  Elevado:['El jardinero pidió la bola.','Cayó mansita en el guante.','Mucho cielo y poca calle.'],
  Sencillo:['¡Un cohete por el medio!','Por la raya y a correr.','Encontró el huequito.'],
  Doble:['¡De pie en segunda!','Contra la cerca de aire.','Dos bases de un solo viaje.'],
  Triple:['¡Prendió los motores!','De cabeza en tercera.','¡Qué piernas tiene ese muchacho!'],
  Jonrón:['¡Pídanle la bola al vecino!','¡Esa va rumbo al Ávila!','¡Se fue con todo y costuras!']
 }
 const azar=a=>a[Math.floor(Math.random()*a.length)]
 const tope=(x,a,b)=>Math.max(a,Math.min(b,x))
 let j=null
 function abrir({equipo=equipos[0],rival=2,nivel=1,meta='Iguale o supere al rival',uniforme=api.uniforme}={}){
  pide(...['fondo','fondo-anim','lanzador','bateador','pelota'].map(k=>'beisbol-'+k))
  const [x,y]=SITIOS.zona
  j={meta,uniforme,equipo:equipos.includes(equipo)?equipo:equipos[Number(equipo)]||equipos[0],
   rival:Math.max(0,Number(rival)||0),facil:nivel==='facil'||nivel==='Fácil'||nivel===0,
   turnos:motion.matches,x,y,bases:0,bolas:0,strikes:0,outs:0,
   r:{carreras:0,hits:0,jonrones:0,ponches:0,cacao:0},fase:'inicio',voz:'Tres outs. Cuatro bolas dan base. Tres strikes, ponche.'}
 }
 function lanzar(){
  const tipo=Math.floor(Math.random()*4),[x,y]=SITIOS.zona
  const dx=Math.round((Math.random()-.5)*166),dy=Math.round((Math.random()-.5)*172)
  j.p={tipo,x:x+dx,y:y+dy,buena:Math.abs(dx)<=64&&Math.abs(dy)<=68,
   inicio:now()+1850,duracion:[920,1270,1470,1130][tipo]*(j.facil?1.65:1)}
  j.fase='vuelo'
  j.momento=0
  j.voz=tipos[tipo]+' · Apunte y batee al llenar la barra'
  tone(86,105,.65,'triangle',.022)
 }
 function avanzar(n){
  // El boleto sólo empuja a los corredores forzados.
  if(!n){
   if(j.bases===7)j.r.carreras++
   j.bases=(j.bases|(j.bases+1))&7
   return
  }
  j.r.hits++
  if(n===4)j.r.jonrones++
  const todos=((j.bases<<1)|1)<<n
  j.bases=(todos>>1)&7
  for(let b=todos>>4;b;b>>=1)j.r.carreras+=b&1
 }
 function resolver(tipo,tiempo=''){
  if(tipo==='Bola'&&++j.bolas===4)tipo='Boleto'
  if(tipo==='Strike'&&++j.strikes===3)tipo='Ponche'
  if(tipo==='Foul'&&j.strikes<2)j.strikes++
  const n=['Boleto','Sencillo','Doble','Triple','Jonrón'].indexOf(tipo)
  if(n>=0)avanzar(n)
  else if(['Ponche','Elevado','Roletazo'].includes(tipo)){
   j.outs++
   if(tipo==='Ponche')j.r.ponches++
  }
  if(n>=0||['Ponche','Elevado','Roletazo'].includes(tipo))j.bolas=j.strikes=0
  j.voz=tipo+' · '+(tiempo?tiempo+' · ':'')+azar(voces[tipo])
  j.fase='pausa'
  j.tipo=tipo
  j.desde=now()
  j.fin=j.desde+(tipo==='Jonrón'?5200:3350)
  if(['Bola','Strike','Ponche','Boleto'].includes(tipo))tone(132,42,.13,'triangle',.13)
  else tone(620,107,.085,'square',.065)
  if(n>0)for(let i=0;i<7;i++)tone(180+i*42,380+i*53,.55,'sawtooth',.012,i*.055)
  if(n===4)tone(410,495,.72,'square',.043,.3)
 }
 function batear(){
  const p=j.p,dt=j.turnos?(j.momento-1)*.142:(now()-p.inicio)/p.duracion-1
  const error=Math.hypot(j.x-p.x,j.y-p.y)/(j.facil?64:48)+Math.abs(dt)/.24
  const tiempo=momentos[dt<-.07?0:dt>.07?2:1]
  const q=Math.random()+error*.38
  resolver(error>1.17?'Strike':error>.83||Math.random()<.30+Math.min(.26,error*.55)?'Foul':q<.11?'Jonrón':q<.15?'Triple':q<.29?'Doble':q<.62?'Sencillo':q<.86?'Elevado':'Roletazo',tiempo)
 }
 function actualizar(){
  if(j.fase==='vuelo'&&!j.turnos&&now()>j.p.inicio+j.p.duracion*1.24)resolver(j.p.buena?'Strike':'Bola')
  if(j.fase==='pausa'&&now()>=j.fin){
   if(j.outs<3)return lanzar()
   j.fase='fin'
   j.voz=j.r.carreras>=j.rival?'¡Objetivo cumplido!':'Se acabó la entrada.'
   j.r.cacao=j.r.hits+2*j.r.carreras+(j.r.carreras>=j.rival?5:0)
  }
 }
 function cerrar(){j=null}
 function aceptar(){
  if(!j)return
  actualizar()
  if(j.fase==='pausa'&&now()-j.desde>550){
   j.fin=now()
   actualizar()
  }else if(j.fase==='inicio')lanzar()
  else if(j.fase==='vuelo')batear()
  else if(j.fase==='fin'){
   const r=j.r
   cerrar()
   api.alTerminar?.(r)
  }
 }
 function apuntar(x,y){
  const [a,b]=SITIOS.zona
  j.x=tope(x,a-84,a+84)
  j.y=tope(y,b-86,b+86)
 }
 function mover(dx,dy){if(j)apuntar(j.x+dx*10,j.y+dy*10)}
 function tecla(k){
  if(!j)return false
  const key=k.toLowerCase()
  if(key==='f'&&j.fase==='inicio')j.facil=!j.facil
  else if(key==='m'&&j.turnos&&j.fase==='vuelo')j.momento=(j.momento+1)%3
  else if(key==='p'&&j.fase==='vuelo'&&j.turnos)resolver(j.p.buena?'Strike':'Bola')
  else if([' ','enter'].includes(key))aceptar()
  else if(key==='escape')cerrar()
  else if(key.startsWith('arrow'))mover((key==='arrowright')-(key==='arrowleft'),(key==='arrowdown')-(key==='arrowup'))
  else return false
  return true
 }
 function arrastrar(x,y,fase){
  if(!j||y>=350)return false
  apuntar(x,y)
  return true
 }
 function tocar(x,y){
  if(!j)return false
  if(y>=378&&x<210&&j.fase==='inicio')return tecla('f')
  if(y>=378&&j.turnos&&j.fase==='vuelo'&&x<400)return tecla(x<210?'m':'p')
  if(y<350&&j.fase==='vuelo')apuntar(x,y)
  aceptar()
  return true
 }
 function dice(){
  return j?j.equipo+' '+j.r.carreras+' a '+j.rival+'. '+j.outs+' outs, '+j.bolas+' bolas, '+j.strikes+' strikes. '+j.voz+(j.turnos&&j.fase==='vuelo'?'. '+momentos[j.momento]:''):''
 }
 function texto(s,x,y,k=1,c=cream){pixelText(s,x,y,{align:'center',escala:k,color:c,sombra:true})}
 function hoja(k,f,w,h,x,y,z=1){
  const im=ART['beisbol-'+k]
  if(im)spr(ctx,im,f*w,0,w,h,x,y,z)
  return !!im
 }
 function marcador(n,x){
  const cifras=String(n).padStart(2,'0')
  for(const d of cifras){
   box(x,5,21,34,'#303346')
   box(x,21,21,2,ink)
   texto(d,x+11,32,2,gold)
   x+=23
  }
 }
 function estadio(t){
  if(hoja('fondo',0,320,208,0,0,2)){
   hoja('fondo-anim',Math.floor(t/190)%4,320,208,0,0,2)
   return
  }
  box(0,0,640,416,'#142044')
  for(let i=0;i<420;i++)box((i*47+i*i*3)%640,73+(i*19+Math.floor(i/11)*7)%54,5,5,[gold,cream,'#cf5270','#438bb1'][i%4])
  for(const x of [100,490]){
   box(x+23,56,5,65,cream)
   for(let i=0;i<12;i++)box(x+i%6*9,48+Math.floor(i/6)*9,7,7,'#fff6ba')
  }
  box(0,128,640,288,'#216950')
  for(let i=0;i<8;i++)box(0,133+i*32,640,16,'#287655')
  oval(ctx,320,174,106,20,'#bc7954')
  oval(ctx,320,343,236,48,'#bf8058')
  for(const x of [0,640])raya([[x,162],[320,341]],4,cream)
  box(300,332,40,9,cream)
 }
 function jugador(k,f,w,h,z,color){
  const [x,y]=SITIOS[k]
  // Con uniforme comprado, el bateador sale con la camisa de su equipo (assets/f8-liga-bateador.png).
  const u=k==='bateador'&&Number.isInteger(j.uniforme)&&ART['f8-liga-bateador']
  if(u){spr(ctx,u,f*w,j.uniforme*h,w,h,x,y,z);return}
  if(hoja(k,f,w,h,x,y,z))return
  const a=x+w*z/2,b=y+h*z,r=z===2?4:1
  oval(ctx,a,b,15*r,3*r,'#17383c')
  for(const d of [-1,1])raya([[a,b-19*r],[a+d*7*r,b]],6*r,cream)
  box(a-7*r,b-34*r,14*r,18*r,color)
  box(a-5*r,b-42*r,10*r,9*r,'#c28259')
  box(a-6*r,b-45*r,14*r,5*r,color)
  raya([[a,b-30*r],[a+9*r,b-26*r]],4*r,'#da996a')
  if(z===2)raya([[a+30,b-102],f===3?[340,b-96]:[a+8,b-193]],10,'#eeb368')
  else raya([[a,b-30],[a+12+(j.p?.tipo||0)*3,b-44+(j.p?.tipo||0)*7]],5,cream)
 }
 function pintar(){
  if(!j)return
  actualizar()
  const t=j.turnos?0:now(),p=j.p,vuelo=j.fase==='vuelo',pausa=j.fase==='pausa'
  const u=vuelo?(j.turnos?1:(t-p.inicio)/p.duracion):0
  const a=pausa&&!j.turnos?tope((t-j.desde)/3000,0,1):0
  const hr=pausa&&j.tipo==='Jonrón'&&!j.turnos
  ctx.save()
  if(hr)ctx.translate(0,Math.round(75*Math.sin(a*Math.PI)))
  estadio(t)
  jugador('lanzador',vuelo?u<-.6?1:u<0?2:u<.14?3:u<.6?4:5:0,32,48,1,'#b73347')
  jugador('bateador',pausa?(a<.065?3:a<.16?4:5):vuelo&&u>.65?2:vuelo?1:0,96,96,2,'#174392')
  ctx.restore()
  if(hr){
   const [x,y]=SITIOS.luces,b=Math.min(1,a/.84)
   if(b<1)oval(ctx,320+(x-320)*b,260+(y-260)*b+75*Math.sin(a*Math.PI)-68*Math.sin(b*Math.PI),9-6*b,9-6*b,cream)
   else if(a<.92)oval(ctx,x,y+75*Math.sin(a*Math.PI),23,18,cream)
   if(a>.65)for(let i=0;i<92;i++)box(i*73%640,((t*.16+i*51)%400),5,8,[cream,gold,'#ee5267'][i%3])
  }
  if(vuelo){
   const [x,y]=SITIOS.zona
   raya([[x-64,y-68],[x+64,y-68],[x+64,y+68],[x-64,y+68],[x-64,y-68]],2,cream)
   if(u>=0){
    const [hx,hy]=SITIOS.mano,b=u*(1-u),r=4+u*9
    const X=Math.round(hx+(p.x-hx)*u+[0,176,-42,15][p.tipo]*b)
    const Y=Math.round(hy+(p.y-hy)*u-[55,105,82,215][p.tipo]*b)
    oval(ctx,X,181+u*157,r+3,4,'#352c3b')
    if(!hoja('pelota',Math.min(3,Math.floor(u*4)),16,16,X-16,Y-16,2))oval(ctx,X,Y,r,r,cream)
    const g=u*[22,-12,8,4][p.tipo]
    box(X+Math.round(Math.cos(g)*r*.55)-2,Y+Math.round(Math.sin(g)*r*.55)-2,4,4,'#b33642')
   }
   for(const d of [-1,1]){
    box(j.x+d*15-5,j.y-2,10,4,gold)
    box(j.x-2,j.y+d*15-5,4,10,gold)
   }
   box(220,346,200,6,ink)
   box(220,346,Math.round(200*tope(u,0,1)),6,gold)
  }
  box(0,0,640,44,ink)
  texto(j.equipo,105,17,1,gold)
  texto(j.meta,105,34)
  marcador(j.r.carreras,215)
  texto('VS',276,27)
  marcador(j.rival,292)
  texto('B '+j.bolas+'   S '+j.strikes+'   OUT '+j.outs,445,28)
  for(let i=0;i<3;i++){
   const x=604-i*19,y=i===1?10:29
   raya([[x,y-6],[x+6,y],[x,y+6],[x-6,y],[x,y-6]],3,cream)
   if(j.bases&(1<<i))box(x-4,y-4,9,9,gold)
  }
  box(0,354,640,62,ink)
  texto(j.voz,320,371,1,gold)
  if(j.fase==='inicio'){
   texto('F Fácil '+(j.facil?'sí':'no'),104,400)
   texto('Flechas o dedo para apuntar · Aceptar para jugar',415,400)
  }
  else if(vuelo&&j.turnos){
   texto('M '+momentos[j.momento],104,401)
   texto('P Dejar pasar',303,401)
   texto('Batear',518,401,2)
  }else texto(vuelo?'Batear':pausa?j.tipo:'Final · '+j.r.cacao+' cacao · Salir',320,401,2)
 }
 const api={uniforme:null,equipos,get abierto(){return !!j},abrir,cerrar,pintar,mover,aceptar,tocar,arrastrar,dice,tecla,alTerminar:null}
 return api
})()
