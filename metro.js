'use strict'
const METRO=(()=>{
 const ESTACIONES=[
  {id:'capitolio',nombre:'Capitolio',color:'#b8763c',casilla:[16,5]},
  {id:'plazavenezuela',nombre:'Plaza Venezuela',color:'#3f8a56',casilla:[16,5]},
  {id:'altamira',nombre:'Altamira',color:'#2f6ab8',casilla:[16,5]}
 ]
 const situaciones=[
  'Un músico afina el cuatro y todo el vagón le marca el compás.',
  '¡Chucherías, mi gente! El vendedor lleva la tienda en una caja.',
  'Una señora aconseja guardar una sonrisa para la subida.',
  'Alguien se quedó dormido en tu hombro. Hasta ronca en clave.',
  'Un niño cuenta los bombillos del túnel. Va por trescientos.',
  'Se abre una bolsa y el vagón entero huele a pan de guayaba.',
  'Dos panas discuten cuál es la mejor arepera de Caracas.',
  'Una muchacha dibuja el Ávila en el vidrio empañado.',
  'Un abuelo cede el puesto a una mamá con morochos.',
  'Una pelota de goma rueda de zapato en zapato.'
 ]
 const mapa=l=>typeof l==='string'?LUGARES[l]:l
 const indice=l=>ESTACIONES.findIndex(e=>e.id===mapa(l)?.metro?.estacion)
 const limitar=x=>Math.max(0,Math.min(1,x))
 const sentido=(i,d)=>i===0?1:i===2?-1:d<0?-1:1
 function estado(lugar,t){
  const ciclo=Math.floor(t/14000),u=t-ciclo*14000,dir=ciclo%2?-1:1
  const fase=u<3000?'tunel':u<6000?'entra':u<6500?'abre':u<11500?'abierto':u<12000?'cierra':'sale'
  const desplazamiento=u<6000?-(limitar((6000-u)/3000)**2):limitar((u-12000)/2000)**2
  return {fase,dir,abierto:fase==='abierto',x:96+dir*800*desplazamiento,
   luz:limitar(u/3000),viento:limitar(u/3000)*limitar((6000-u)/3000),ciclo}
 }
 function puede(l,x,y,t){
  return !!mapa(l)?.metro?.puertas?.some(([a,b])=>x===a&&y===b)&&estado(l,t).abierto
 }
 function subir(s,l,dir,{noche=s.noche}={}){
  const i=indice(l)
  if(i<0)return null
  const v=LUGARES['metro-vagon'],p=v.entrada||{x:11,y:5}
  s.metro={de:ESTACIONES[i].id,dir:sentido(i,dir?.dir??dir),desde:now()}
  if((noche||dir?.noche)&&Math.random()<1/8)s.metro.misterio=true
  return {lugar:'metro-vagon',x:p.x,y:p.y}
 }
 // Cada tramo dura ocho segundos de viaje y seis de parada. Rebote en cabeceras.
 function vagon(s,t){
  const m=s.metro||{de:ESTACIONES[0].id,dir:1,desde:t},i=ESTACIONES.findIndex(e=>e.id===m.de)
  const tiempo=Math.max(0,t-m.desde),n=Math.floor(tiempo/14000),u=tiempo%14000
  const k=(i+sentido(i,m.dir)*((n+1-Number(!!m.misterio))%4)+4)%4
  const siguiente=m.misterio&&!n?'fantasma':ESTACIONES[2-Math.abs(2-k)].id
  return {siguiente,llega:m.desde+n*14000+8000,parado:u>=8000,abierto:u>=8500&&u<13500,falta:Math.max(0,8000-u)}
 }
 function fantasma(s,t){
  if(!s.metro)return false
  const v=vagon(s,t)
  return v.siguiente==='fantasma'&&v.parado
 }
 function bajar(s,t){
  if(!s.metro)return null
  const v=vagon(s,t)
  if(!v.abierto||fantasma(s,t))return null
  const lugar='metro-'+v.siguiente,l=LUGARES[lugar],a=l.metro.puertas
  const [x,y]=a?.[Math.floor(a.length/2)]||ESTACIONES.find(e=>e.id===v.siguiente).casilla
  delete s.metro
  return {lugar,x,y}
 }
 function letrero(s,t){
  const v=vagon(s,t),e=ESTACIONES.find(e=>e.id===v.siguiente)
  return (v.parado?'Estación: ':'Próxima estación: ')+(e?.nombre||'La que no está en el mapa')
 }
 const situacion=(s,t)=>situaciones[Math.floor(vagon(s,t).llega/14000)%situaciones.length]
 let aviso=''
 function pintarVia(l,t,cam){
  const a=estado(l,t),m=mapa(l).metro,x=Math.round(a.x-cam.x),y=m.via-96-cam.y
  pide('metro-tren')
  if(a.fase==='tunel'||a.fase==='entra'){
   const borde=(a.dir>0?0:896)-cam.x
   oval(ctx,borde,y+52,Math.round(115*a.luz),28,'#ffee9944')
   if(!motion.matches)for(let i=0;i<8;i++)box(borde+a.dir*((t*.17+i*51)%230),y+9*i,25*a.viento,2,'#b1cfda')
  }
  const fila=a.abierto?2:['abre','cierra'].includes(a.fase)?1:0
  const clave=m.estacion+a.ciclo
  if(a.fase==='abre'&&aviso!==clave){
   aviso=clave
   for(let i=0;i<3;i++)tone(740,740,.09,'sine',.045,i*.14)
  }
  if(ART['metro-tren'])return spr(ctx,ART['metro-tren'],0,fila*96,704,96,x,y)
  box(x,y+5,704,85,'#d7d9d4')
  box(x,y+55,704,12,'#bc3e32')
  box(x,y+86,704,10,'#252537')
  for(let i=0;i<16;i++)box(x+7+i*44,y+16,31,31,'#33485e')
  for(const [a] of m.puertas){
   const b=x+a*32+16-96
   box(b-24,y+10,48,76,'#7c8a93')
   box(b-1-fila*9,y+12,2+fila*18,74,'#17182a')
  }
 }
 function ventanillas(s,t){
  const v=vagon(s,t),u=8000-v.falta
  const sale=u<4000,previa=!s.metro||t-s.metro.desde<14000?s.metro?.de||ESTACIONES[0].id:vagon(s,t-14000).siguiente
  const anden=sale?previa:v.siguiente,e=ESTACIONES.find(e=>e.id===anden)
  const velocidad=Math.min(1,u/1600,v.falta/1600)
  const distancia=u<1600?u*u/3200:u<6400?u-800:6400-v.falta**2/3200
  return {...v,velocidad,distancia,anden,sale,color:e?.color||'#292436'}
 }
 function meneo(s,t){
  return motion.matches?0:Math.round(2*ventanillas(s,t).velocidad*Math.sin(t/145))
 }
 function pintarVentanas(c,s,t,cam){
  const v=ventanillas(s,t)
  for(const p of LUGARES['metro-vagon'].ventanas||[]){
   c.save()
   c.translate(p.x-cam.x,p.y-cam.y)
   c.beginPath()
   c.rect(0,0,p.w,p.h)
   c.clip()
   const rect=(x,y,w,h,color)=>{
    c.fillStyle=color
    c.fillRect(x,y,w,h)}
   rect(0,0,p.w,p.h,'#101327')
   for(const y of [5,9,23])rect(0,y,p.w,2,'#424257')
   const avance=motion.matches?0:Math.floor(v.distancia*.36)
   for(let x=-(p.x+avance)%120;x<p.w;x+=120)rect(x,3,25,5,'#ffecab')
   const andén=motion.matches&&!v.parado?900:Math.round((v.sale?-v.distancia:6400-v.distancia)*.8)
   if(andén<p.x+p.w&&andén+704>p.x){
    c.translate(andén-p.x,0)
    const oscuro=v.anden==='fantasma'
    rect(0,0,704,p.h,oscuro?'#151324':'#e6d7bb')
    rect(0,p.h*.55,704,9,v.color)
    for(let x=0;x<704;x+=80){
     rect(x,0,6,p.h,v.color)
     if(oscuro){
      rect(x+34,4,18,18,'#aeac93')
      rect(x+42,6,2,9,'#171528')
      rect(x+42,13,6,2,'#171528')
     }else rect(x+12,2,54,4,'#fffada')
    }
   }
   c.restore()
  }
 }
 return {ESTACIONES,situaciones,situacion,estado,puede,subir,bajar,vagon,fantasma,letrero,pintarVia,ventanillas,pintarVentanas,meneo}
})()
