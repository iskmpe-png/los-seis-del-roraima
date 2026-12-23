'use strict';
const el=id=>document.getElementById(id), ctx=el('scene').getContext('2d');
const types=['Sequía','Lluvia','Neblina','Brisa','Relámpago','Monte'];
const species=[
 ['Chigüirolo',0,'b97b48','Chapuzón','Barrial',3,'Chigüirrey'],
 ['Floripana',2,'ffcb32','Lluvia de oro','Raíces',3,'Aragüenón'],
 ['Patirrosa',0,'ff8894','Salpicón','Danza lunar',4],
 ['Brasacora',1,'ed4935','Ala candela','Vendaval verde',2,'Corollama'],
 ['Caimandón',3,'689c52','Coletazo','Remolino',0],
 ['Toniluz',0,'db92c1','Oleaje','Eco del río',4],
 ['Manchafuego',1,'efa039','Garra ardiente','Derrumbe',3],
 ['Frontemonte',2,'485259','Bambuzal','Pisotón',3],
 ['Silbajito',4,'99aabe','Silbo lejano','Ventisca',0],
 ['Sayabruma',4,'b986db','Velo nocturno','Fogarada',1],
 ['Ruedasusto',3,'985346','Rodadura','Crujido',4],
 ['Lagrimora',4,'74d2ce','Lamento','Aguacero',0]
];
const key='roraima.v1', maxHP=m=>18+5*m.lv, nameOf=m=>m.lv>=4&&species[m.id][6]||species[m.id][0];
function create(id,lv){const m={id,lv,xp:0};m.hp=maxHP(m);return m}
// Mapas de casillas y lugares del viaje: datos.js, generado por arte/datos.mjs.
const map=DATOS.mundo.saman.rejilla,school=DATOS.mundo.escuela.rejilla
const paseo=Array.from({length:13},(_,y)=>y<10||y>11?'#'.repeat(20):'#'+'.'.repeat(9)+'g'.repeat(9)+'#')
// Las regiones se visitan con el por puesto. La fauna son índices de species.
const regiones={
 amazonas:{n:'Amazonas',guia:'Baquiano',fauna:[6,5,3,1],espanto:'sayona',dice:'1:¡Bienvenidos a la selva!|0:Aquel cerro es el Autana: para mi pueblo, el tronco que quedó del árbol de todos los frutos.|3:De noche, si una mujer lo llama por su nombre, no conteste. Es la Sayona.'},
 andes:{n:'Los Andes',guia:'Paramera',fauna:[7,9,1],espanto:'candileja',dice:'4:¡Abríguese, que esto es páramo!|1:El frailejón tiene pelitos para el frío y usted no.|3:Si de noche ve una bola de candela rodando por la ladera, es la Candileja.',
  pista:'0:¿Doña Aurora? Pasó por aquí con su farol, preguntando por el Relámpago.|3:Dijo que en el Catatumbo cada noche caen menos rayos, y siguió camino sin dormir.|1:¡Vayan con cuidado, muchachos!|0:Aquí termina la demo. El viaje sigue en la próxima parte.'},
 costa:{n:'La Costa',guia:'Pescador',fauna:[2,5,11],espanto:null,dice:'0:Esta arena la conozco desde carajito, y el cacao de Chuao, que crece ahí al lado, más todavía.|1:¿Espantos? Aquí lo único que asusta es la cuenta. Coman, que invita la casa.'},
 coro:{n:'Coro',guia:'Chivera',fauna:[2,10,6],espanto:'jinete',dice:'0:Los médanos caminan con el viento: hoy están aquí y mañana quién sabe.|3:De noche pasa un jinete sin cabeza por la duna.|1:Mis chivos no lo saludan.'},
 maracaibo:{n:'Maracaibo',guia:'Gaitero',fauna:[4,11,10],espanto:'llorona',dice:'1:¡Qué molleja, primo!|0:Antes el relámpago caía casi todas las noches allá en el Catatumbo.|4:¡Ahora hay noches que ni un chispazo!|3:Y la Llorona anda por los palafitos, más triste que nunca.'}
}
const espantos={silbon:['El Silbón',8,3],sayona:['La Sayona',9,2],llorona:['La Llorona',11,1],candileja:['La Candileja',6,0],jinete:['El Jinete',10,4]}
const gente={Director:'director',Cocinera:'cocinera',Criandera:'criandera',Baquiano:'guia-amazonas',Paramera:'guia-andes',Pescador:'guia-costa',Chivera:'guia-coro',Gaitero:'guia-maracaibo'}
function box(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
// Todo se dibuja con cuadrados: ni curvas ni bordes suavizados junto al píxel art.
function oval(c,x,y,w,h,color){
 c.fillStyle=color;const g=w>=12?2:1,X=Math.round(x/g)*g,Y=Math.round(y/g)*g
 for(let v=-Math.ceil(h/g)*g;v<h;v+=g){
  const u=Math.round(w*Math.sqrt(Math.max(0,1-((v+g/2)/h)**2))/g)*g
  if(u)c.fillRect(X-u,Y+v,2*u,g)
 }
}
// Línea quebrada de cuadrados de lado «w» sobre una rejilla de «g» píxeles.
function raya(puntos,w,color,g=2){
 ctx.fillStyle=color;const hechos=new Set(),m=Math.floor(w/2/g)*g
 for(let i=0;i<puntos.length;i++){
  const [a,b]=puntos[i],[x,y]=puntos[i+1]||puntos[i],n=Math.max(1,Math.ceil(Math.max(Math.abs(x-a),Math.abs(y-b))/g))
  for(let k=0;k<n;k++){
   const X=Math.round((a+(x-a)*k/n)/g)*g,Y=Math.round((b+(y-b)*k/n)/g)*g,id=X*4096+Y
   if(!hechos.has(id)){hechos.add(id);ctx.fillRect(X-m,Y-m,w,w)}
  }
 }
}
const now=()=>performance.now()
const motion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false}
const heroIds=['ayari','chelo','maru','goyo','rosi','kaiy']
const ink='#20182e',cream='#fff4d6',gold='#ffda80'
const colors=['#ff9956','#78daff','#e1caff','#89f4dd','#ffe571','#b7ed69']
function surface(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
let font=null
const tints=new Map()
if(typeof fetch==='function')fetch('assets/fuente.json').then(r=>r.ok?r.json():null).then(data=>{
 if(data?.cell?.[0]===8&&data.cell[1]===10&&typeof data.chars==='string')font=data
}).catch(()=>{})
function tintedFont(color){
 if(tints.has(color))return tints.get(color)
 const im=ART.fuente,c=surface(im.width,im.height),g=c.getContext('2d')
 g.drawImage(im,0,0);g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,c.width,c.height)
 tints.set(color,c);return c
}
// Coordenadas en la línea base. Se conservan las letras que falten en la hoja.
function pixelText(texto,x,y,{color=cream,escala=2,align='left',sombra=false}={}){
 const sheet=font&&ART.fuente,w=(sheet&&font.glyph?font.glyph[0]+1:8)*escala,h=10*escala
 if(sheet&&font.mayusculas)texto=texto.toUpperCase()
 ctx.save();ctx.imageSmoothingEnabled=false
 if(!sheet){
  ctx.font='bold '+Math.round(escala*11)+'px system-ui';ctx.textAlign=align
  if(sombra){ctx.fillStyle=ink;ctx.fillText(texto,x+2,y+2)}
  ctx.fillStyle=color;ctx.fillText(texto,x,y);ctx.restore();return
 }
 x=Math.round(x-w*texto.length*(align==='center'?.5:align==='right'?1:0));y=Math.round(y-h)
 for(let pass=sombra?1:0;pass>=0;pass--){
  const tint=pass?ink:color,im=tintedFont(tint),dy=y+pass*2
  for(let i=0;i<texto.length;i++){
   const ch=texto[i],idx=font.chars.indexOf(ch),dx=x+i*w+pass*2
   if(ch===' ')continue
   if(idx>=0)ctx.drawImage(im,idx%16*8,(idx>>4)*10,8,10,dx,dy,8*escala,h)
   else{ctx.fillStyle=tint;ctx.font='bold '+h+'px monospace';ctx.fillText(ch,dx,dy+h,w)}
  }
 }
 ctx.restore()
}
function label(s,x,y,size=16,color=cream){pixelText(s,x,y,{color,escala:size/10,sombra:true})}
// ---- Arte en píxeles (assets/*.png; medidas en arte/CONTRATO.md). Si algo no carga, queda un dibujo sencillo.
const ART={}
const CID=['chiguirolo','floripana','patirrosa','brasacora','caimandon','toniluz','manchafuego','frontemonte','silbajito','sayabruma','ruedasusto','lagrimora'],EVO={0:'chiguirrey',1:'araguenon',3:'corollama'}
const menores=[...CID,...Object.values(EVO)],vidas=[...DATOS.mundo.escuela.vida,...DATOS.mundo.saman.vida]
if(typeof Image!=='undefined'){
 const horas=['dia','tarde','noche'],names=['portada-roraima','portada-roraima-anim','fuente','iconos','luz-halo','ambiente','porpuesto','efectos','efectos-g','mapa-venezuela','bus-mapa',
  ...heroIds.flatMap(i=>['anda-'+i,'cara-'+i,'heroe-'+i,'enfado-'+i]),
  ...Object.values(gente).flatMap(i=>['anda-'+i,'cara-'+i,'enfado-'+i]),'grande-silbon','grande-raiz',
  ...menores.flatMap(i=>['bicho-'+i,'aliado-'+i,'mini-'+i]),
  ...['raiz',...Object.keys(espantos)].flatMap(i=>['bicho-'+i,'mini-'+i]),
  ...['escuela','saman'].flatMap(z=>[z+'-suelo',z+'-frente',z+'-luz']),...new Set(vidas.map(v=>'vida-'+v.id)),
  ...[...Object.keys(regiones),'llanos'].flatMap(r=>horas.flatMap(h=>['paisaje-'+r+'-'+h,'paisaje-'+r+'-'+h+'-anim'])),
  ...[0,1,2].flatMap(n=>['torre-combate-'+n,'torre-combate-'+n+'-anim','torre-piso-'+n])]
 names.forEach(k=>{const im=new Image();im.onload=()=>{ART[k]=im};im.src='assets/'+k+'.png'})
}
const tick=n=>Math.floor(now()/n),cuadro=n=>motion.matches?0:tick(n)%4
// Las figuras toman la luz del paisaje: cada imagen se tiñe una sola vez por hora del día y se guarda la copia.
let tinte=null
const tintes={dia:null,tarde:'#ffdcbc',noche:'#adb3e2'},tenidas=new Map()
function tenida(im){
 if(!tinte||typeof OffscreenCanvas==='undefined')return im
 // Se conservan las copias de los tres últimos tonos: el pueblo usa dos a la vez.
 if(!tenidas.has(tinte)){if(tenidas.size>2)tenidas.delete(tenidas.keys().next().value);tenidas.set(tinte,new Map())}
 const copias=tenidas.get(tinte);let copia=copias.get(im)
 if(!copia){
  copia=new OffscreenCanvas(im.width,im.height);const g=copia.getContext('2d')
  g.drawImage(im,0,0);g.globalCompositeOperation='multiply';g.fillStyle=tinte;g.fillRect(0,0,im.width,im.height)
  g.globalCompositeOperation='destination-in';g.drawImage(im,0,0);copias.set(im,copia)
 }
 return copia
}
// Silueta de un solo color, para el filo de luna de las figuras en la noche.
const siluetas=new Map()
function silueta(im){
 if(!im||typeof OffscreenCanvas==='undefined')return null
 if(!siluetas.has(im)){
  const c=new OffscreenCanvas(im.width,im.height),g=c.getContext('2d')
  g.drawImage(im,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#a9c4ff';g.fillRect(0,0,im.width,im.height);siluetas.set(im,c)
 }
 return siluetas.get(im)
}
function conLuz(dibujo){tinte=s.zone===2?null:tintes[hora()];try{dibujo()}finally{tinte=null}}
function spr(c,im,sx,sy,sw,sh,dx,dy,k=1,flip=false){if(!im)return;im=tenida(im);c.save();c.imageSmoothingEnabled=false;c.translate(dx,dy);if(flip)c.scale(-1,1);c.drawImage(im,sx,sy,sw,sh,flip?-sw*k:0,0,sw*k,sh*k);c.restore()}
const towerStyle=level=>level>=5?2:level>=3?1:0
const especie=m=>m.esp||(m.boss?'raiz':nameOf(m)!==species[m.id][0]&&EVO[m.id]||CID[m.id])
// Silueta de respaldo mientras carga una criatura. (x,y) son los pies.
function mancha(c,m,x,y,r){
 const p='#'+species[m.id][2]
 oval(c,x,y-r,r,r,ink);oval(c,x,y-r,r-2,r-2,p);oval(c,x-r*.3,y-r*1.2,2,3,ink);oval(c,x+r*.3,y-r*1.2,2,3,ink)
}
// Criatura en el mapa: 32×32, pies en la línea 30.
function mini(m,x,y,k=1,sombra=true){
 const e=especie(m),im=ART['mini-'+e],grande=k===1&&ART['grande-'+e],G=e==='raiz'?64:48
 if(sombra)oval(ctx,x,y,(grande?G*.36:11)*k,(grande?6:4)*k,'#1a113060')
 // El Silbón y el jefe tienen su propia figura grande para no estirar los píxeles.
 if(grande)spr(ctx,grande,cuadro(200)*G,0,G,G,x-G/2,y-(G===64?61:46))
 else if(im)spr(ctx,im,cuadro(180)*32,0,32,32,x-16*k,y-30*k,k);else mancha(ctx,m,x,y,12*k)
}
// Persona en el mapa: 32×40, cuatro direcciones (frente, izquierda, derecha, espalda) y cuatro pasos.
function person(id,x,y,dir=0,paso=0,k=1,sombra=true){
 const im=ART['anda-'+id]
 if(sombra)oval(ctx,x,y,11*k,4*k,'#1a113060')
 if(im){spr(ctx,im,paso*32,dir*40,32,40,x-16*k,y-38*k,k);return}
 box(x-7*k,y-9*k,14*k,9*k,'#293e52');box(x-9*k,y-20*k,18*k,12*k,'#176587');box(x-7*k,y-31*k,14*k,12*k,'#bd713f')
 if(dir<3)for(const a of [-4,2])box(x+a*k,y-27*k,2*k,3*k,ink)
 oval(ctx,x,y-31*k,14*k,4*k,'#ffd678')
}
const grid=()=>s.zone===2?s.rows:s.zone===3?paseo:s.zone?map:school
// Tamaño de las figuras y línea de los pies según la escena.
const talla=()=>s.zone===3?2:1,pies=y=>y*32+(s.zone===3?30:27)
const STEP=170
let grassStep=null,stride=null
function jugador(){
 const k=talla(),p=stride&&!motion.matches?Math.min(1,(now()-stride.at)/STEP):1
 const x=Math.round(s.x*32+16-(1-p)*32*(stride?.a||0)),y=Math.round(pies(s.y)-(1-p)*32*(stride?.b||0))
 return {x,y,dibuja(sombra=true){
  if(sombra)oval(ctx,x,y,15*k,5*k,'#ffe68270')
  person('ayari',x,y,s.dir||0,p<1?p<.55?(s.steps%2?1:3):2:0,k,sombra)
  // La hierba alta tapa los pies.
  const suelo=ART['saman-suelo']
  if(p===1&&s.zone===1&&suelo&&map[s.y][s.x]==='g')spr(ctx,suelo,s.x*32,s.y*32+20,32,12,s.x*32,s.y*32+20)
 }}
}
function npc([a,b,n]){
 const k=talla(),x=a*32+16,y=pies(b),t=motion.matches?0:now()+a*713,cerca=dist(s,{x:a,y:b})<=2
 const dir=cerca?Math.abs(s.x-a)>Math.abs(s.y-b)?s.x<a?1:2:s.y<b?3:0:t%5400<3900?0:1+Math.floor(t/5400)%2
 return {y,dibuja:()=>person(gente[n],x,y,dir,0,k)}
}
function bus([a,b]){
 const k=talla(),x=a*32+16,y=pies(b)+(motion.matches?0:Math.round(1.5*Math.sin(now()/420))*k)
 return {y,dibuja(){
  oval(ctx,x,pies(b)+2,28*k,5*k,'#1a113050')
  if(ART.porpuesto)spr(ctx,ART.porpuesto,cuadro(220)*64,0,64,56,x-32*k,y-48*k,k)
  else{box(x-24*k,y-30*k,48*k,24*k,'#d94c37');for(let j=0;j<3;j++)box(x+(j*15-20)*k,y-26*k,12*k,10*k,'#9bdfdb');for(const j of [-14,14])oval(ctx,x+j*k,y-5*k,6*k,6*k,'#362433')}
 }}
}
function actores(){
 const lista=[jugador()]
 for(const p of places()){
  if(p[2]==='Por puesto')lista.push(bus(p))
  else if(gente[p[2]])lista.push(npc(p))
  else if(p[2]!=='Torre'){const y=pies(p[1]);lista.push({y,dibuja:()=>mini({esp:espanto(),id:espantos[espanto()][1]},p[0]*32+16,y,talla())})}
 }
 lista.sort((a,b)=>a.y-b.y).forEach(a=>a.dibuja())
}
const zona=()=>s.zone?'saman':'escuela'
function casillas(){
 const c={'+':'#e6bb78',w:'#419faa',g:'#60a352',e:'#d8c29a',b:'#8a6148',t:'#2c6b48',h:'#a8734f',o:'#89775c'}
 grid().forEach((row,r)=>[...row].forEach((t,k)=>box(k*32,r*32,32,32,c[t]||'#98c868')))
}
function vida(capa){
 for(const v of DATOS.mundo[zona()].vida)if(v.capa===capa)spr(ctx,ART['vida-'+v.id],cuadro(v.ms)*v.w,0,v.w,v.h,v.x,v.y)
}
function pueblo(){
 const z=zona()
 if(ART[z+'-suelo'])spr(ctx,ART[z+'-suelo'],0,0,640,416,0,0);else casillas()
 vida('suelo');daylight()
 // De noche el farol alumbra el suelo; las figuras van encima, menos oscuras que el paisaje, para que se lean.
 const h=hora(),yo=jugador(),fuerza={noche:.6,tarde:.3,dia:0}[h],figuras={noche:'#c0b9e4',tarde:'#ffdcc0',dia:null}[h]
 if(fuerza)halo(yo.x,yo.y-4,2.5,fuerza)
 dust();anillo()
 tinte=figuras;actores()
 tinte=h==='dia'?null:aire();vida('frente');spr(ctx,ART[z+'-frente'],0,0,640,416,0,0);ambient()
 tinte=figuras
 // Detrás de copas y techos se adivina la silueta.
 ctx.save();ctx.globalAlpha=.6;yo.dibuja(false)
 const p=places().find(p=>p[2]===espantos[espanto()]?.[0])
 if(p)mini({esp:espanto(),id:espantos[espanto()][1]},p[0]*32+16,pies(p[1]),1,false)
 ctx.restore();tinte=null
}
// Tras una derrota la escena sigue siendo la del combate aunque el grupo ya esté en el pueblo.
const lugar=()=>victory?.lugar||s
function fondo(){
 const l=lugar(),k=l.zone===2?'torre-combate-'+towerStyle(l.level):'paisaje-'+(l.zone===3?l.region:'llanos')+'-'+(l.hora||hora())
 if(!ART[k])return false
 spr(ctx,ART[k],0,0,320,208,0,0,2)
 if(ART[k+'-anim'])spr(ctx,ART[k+'-anim'],cuadro(210)*320,0,320,208,0,0,2)
 return true
}
function region(){
 if(!fondo()){box(0,0,640,220,'#7fb4d8');box(0,220,640,196,'#b99a62')}
 dust();anillo();conLuz(actores)
}
function halo(x,y,k=1,fuerza=1){
 ctx.save();ctx.globalCompositeOperation='screen'
 ctx.globalAlpha=fuerza*(motion.matches?.9:.85+.1*Math.sin(now()/133+x))
 if(ART['luz-halo'])spr(ctx,ART['luz-halo'],0,0,48,48,x-24*k,y-24*k,k)
 else oval(ctx,x,y,16*k,16*k,'#ffbd4d55')
 ctx.restore()
}
// Luz cálida del pueblo: plena de noche, tenue al atardecer.
function lighting(){
 const fuerza={noche:1,tarde:.65,dia:0}[hora()]
 if(!fuerza)return
 ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=fuerza*(motion.matches?1:.95+.05*Math.sin(now()/190))
 spr(ctx,ART[zona()+'-luz'],0,0,640,416,0,0);ctx.restore()
}
// Semilla visual independiente de los encuentros y de la generación de la torre.
function visualSeed(i){
 let n=Math.imul(i+2917,0x45d9f3b)
 n=Math.imul(n^(n>>>16),0x45d9f3b)
 return ((n^(n>>>16))>>>0)/4294967296
}
const MAX_WEATHER=92,MAX_AMBIENT=5,MAX_HITS=8,SPARKS=15
const seeds=Array.from({length:MAX_WEATHER},(_,i)=>({x:visualSeed(i)*640,y:visualSeed(i+100)*416,v:.7+visualSeed(i+200)*.6}))
const weatherCounts=[12,46,6,26,MAX_WEATHER]
function drawWeather(ctx){
 const t=motion.matches?0:now(),kind=weather[sky()],count=weatherCounts[sky()]
 ctx.save()
 if(kind==='Sequía'){
  if(!motion.matches)for(let i=0;i<count;i++){
   const p=seeds[i],x=(p.x+t*.025*p.v)%640,y=150+p.y*.55+7*Math.sin(t/570+i)
   box(x,y,4,2,'#ffe8b478')
   if(i%3===0)oval(ctx,x+6,y+6,17,1,'#ffefc85a')
  }
  box(0,0,640,416,'#fff1c007')
 }else if(kind==='Neblina'){
  box(0,0,640,416,'#dcd6f110')
  for(let i=0;i<count;i++){
   const p=seeds[i],x=(p.x*2+t*.025*p.v)%1280-320
   oval(ctx,x,30+i*72+9*Math.sin(i+t/1700),330,38,'#f3edff0e')
  }
 }else if(kind==='Brisa'){
  if(night())ctx.globalAlpha=.45
  for(let i=0;i<count;i++){
   const p=seeds[i],x=(p.x+t*.083*p.v)%664-12,y=p.y+13*Math.sin(i+t/520)
   if(i%4)box(x,y,3,2,'#fff6baa0')
   else if(s.zone===3&&s.region!=='amazonas')box(x,y,2,2,s.region==='coro'?'#e8c890':'#f4f1ff')
   else leaf(x,y,i+Math.floor(t/190))
  }
 }else{
  const storm=kind==='Tormenta'
  box(0,0,640,416,storm?'#27215028':'#344e831d')
  const g=mode==='world'&&s.zone!==3?1:2,largo=storm?18:12,cae=storm?6:4,tono=g>1?'#c1edff8c':'#c1edffad'
  for(let i=0;i<count;i++){
   const p=seeds[i],d=t*p.v*(storm?.51:.32),x=(p.x+640-d*.31%640)%640,y=(p.y+d)%446-18
   for(let k=0;k<3;k++)box(Math.round((x-cae*k/3)/g)*g,Math.round((y+largo*k/3)/g)*g,g,largo/3,tono)
   if(i%4===0&&y>180&&y%53<13){
    const X=Math.round(x/2)*2,Y=Math.round(y/2)*2+8;box(X-10,Y,2,2,tono);box(X-6,Y+2,4,2,tono);box(X,Y,2,2,tono)
   }
  }
  if(storm&&!motion.matches&&t%7100<130){
   ctx.globalAlpha=1-t%7100/130;box(0,0,640,416,'#fffaff29')
   raya([[420,0],[382,55],[405,51],[355,118]],4,cream)
  }
 }
 ctx.restore()
}
const hora=()=>night()?'noche':s.clock%18>=6?'tarde':'dia'
const aire=()=>night()?'#958abb':s.clock%18<2?'#fffcfa':hora()==='tarde'?'#ffc08f':'#fffefb'
function daylight(){
 ctx.save();ctx.globalCompositeOperation='multiply'
 box(0,0,640,416,aire())
 ctx.restore()
}
function leaf(x,y,i){
 const f=i&1
 if(ART.ambiente)spr(ctx,ART.ambiente,40+4*f,0,4,4,Math.round(x),Math.round(y),s.fight||victory?2:talla())
 else{box(x,y,6,3,'#628b43');box(x+f*3,y-2,4,3,'#c8de69')}
}
function dust(){
 if(!stride||motion.matches)return
 const p=(now()-stride.at)/300
 if(p>=1){stride=null;return}
 ctx.save();ctx.globalAlpha=.7*(1-p)
 for(let i=0;i<5;i++)oval(ctx,stride.x+seeds[i].v*(i-2)*6*p,stride.y-12*p*seeds[i].v,2+2*p,2,'#ffdfaa')
 ctx.restore()
}
function ambient(){
 const t=motion.matches?0:now()
 if(ART.ambiente&&(!s.zone||!night()))for(let i=0;i<MAX_AMBIENT;i++){
  const p=seeds[i],bird=i<2,f=Math.floor(t/(bird?155:105)+i)%2
  const x=Math.round((p.x+t*p.v*(bird?.055:.023))%700)-30
  const y=Math.round((bird?25+38*i:140+p.y*.55)+16*Math.sin(i*3+t/740))
  if(bird)spr(ctx,ART.ambiente,16+12*f,0,12,8,x,y,talla())
  else if(!s.zone)leaf(x,y,f)
  else spr(ctx,ART.ambiente,8*f,0,8,8,x,y,talla())
 }
 if(grassStep&&!motion.matches){
  const p=(t-grassStep.at)/380
  if(p>=1||!s.zone)grassStep=null
  else for(let i=0;i<6;i++)leaf(grassStep.x+(i-2.5)*11*p,grassStep.y-65*p*(1-p)*seeds[i].v,i+Math.floor(4*p))
 }
}
const antorcha=(x,y)=>!y&&x%4===2
function tower(){
 const atlas=ART['torre-piso-'+towerStyle(s.level)],muro=(x,y)=>(s.rows[y]?.[x]??'#')==='#'
 const pon=(n,x,y)=>spr(ctx,atlas,n*32,0,32,32,x*32,y*32)
 s.rows.forEach((r,y)=>[...r].forEach((t,x)=>{
  if(!atlas){box(x*32,y*32,32,32,t==='#'?'#4a3346':(x+y)%2?'#b97852':'#b16e4b');return}
  if(t==='#'){
   const cara=!muro(x,y+1)
   pon(cara?antorcha(x,y)?6+(motion.matches?0:tick(210)%2):4:5,x,y)
   if(cara&&!antorcha(x,y)&&atlas.width>=512&&visualSeed(x*7+y*53+s.level*91)<.22)pon(14,x,y)
   return
  }
  pon(Math.floor(visualSeed(x*31+y*17)*4),x,y)
  const azar=visualSeed(x+y*20+s.level*300),amplio=atlas.width>=512
  if(azar<.04)pon(11,x,y);else if(amplio&&azar>.975)pon(15,x,y)
  // El muro da sombra hacia abajo y a la derecha.
  if(muro(x,y-1))box(x*32,y*32,32,8,'#0c071a55')
  if(muro(x-1,y))box(x*32,y*32,8,32,'#0c071a55')
  if(t==='c'||t==='j'){
   if(atlas.width>=512)pon(t==='c'?12:13,x,y);else{oval(ctx,x*32+16,y*32+26,11,4,'#1a113060');box(x*32+8,y*32+4,16,22,'#8d6a55')}
  }
 }))
 if(atlas)pon(8,18,6);else for(let i=0;i<5;i++)box(576+i*3,220-i*6,32-i*6,5,'#ffdb79')
 if(s.egg){
  if(atlas)pon(9,3,6);else oval(ctx,112,208,11,15,'#fff1c1')
 }
 // Penumbra: solo alumbran las antorchas, la escalera, el huevo y el farol de Ayari.
 ctx.save();ctx.globalCompositeOperation='multiply';box(0,0,640,416,['#b9acd6','#a9ccce','#d3a4ae'][towerStyle(s.level)]);ctx.restore()
 const {x,y}=jugador()
 for(let i=2;i<20;i+=4){halo(i*32+16,14);halo(i*32+16,30,3,.45)}
 halo(x,y-14,4,.5);halo(592,208,2,.6)
 if(s.egg)halo(112,208,2,.6)
 // Las figuras se pintan después de la penumbra, apenas teñidas, para que se lean bien.
 dust();anillo()
 const figuras=[jugador(),...s.mobs.map(m=>({y:pies(m.y),dibuja:()=>mini(m,m.x*32+16,pies(m.y))}))]
 for(const m of s.mobs)halo(m.x*32+16,pies(m.y)-14,2,.3)
 tinte=['#e2daf0','#d8ebec','#f0dade'][towerStyle(s.level)]
 try{figuras.sort((a,b)=>a.y-b.y).forEach(a=>a.dibuja())}finally{tinte=null}
}
function nearestPlace(){
 let closest,minimum=s.zone===3?5:3
 for(const p of places()){
  const d=dist(s,{x:p[0],y:p[1]})
  if(d<minimum){minimum=d;closest=p}
 }
 return closest
}
function objective(){
 if(s.zone===2){
  const guard=s.level===5&&s.mobs[0]
  return guard?[guard.x,guard.y,'Venza al guardián']:[18,6,s.level===5?'Salga de la torre':'Baje por la escalera']
 }
 const donde=n=>places().find(p=>p[2]===n)
 if(s.zone===3){
  const {guia,espanto:e,pista}=regiones[s.region],n=espanto()&&espantos[e][0]
  if(!s.visto?.includes(s.region)||pista&&s.won&&!s.pista)return [...donde(guia).slice(0,2),'Hable con '+(guia==='Paramera'||guia==='Chivera'?'la ':'el ')+guia.toLowerCase()]
  // Si el grupo está justo en su sitio, el espanto no aparece hasta que se aparten.
  if(n&&donde(n))return [...donde(n).slice(0,2),'Calme a '+n]
  return [null,null,e&&!s.calmados?.includes(e)?'Explore o espere la noche':'Explore hacia el este o siga viaje']
 }
 const target=!s.zone?(!s.briefed?'Director':'Por puesto'):!s.won?'Torre':!s.pista?'Mérida':s.eggs&&!s.hatch?'Criandera':null
 if(!target)return [null,null,s.hatch?'Camine para incubar el huevo':'Viaje en el por puesto']
 if(target==='Mérida')return [...donde('Por puesto').slice(0,2),'Viaje a Mérida, en los Andes']
 return [...donde(target).slice(0,2),({Director:'Hable con el director','Por puesto':'Suba al por puesto',Torre:'Entre en la torre',Criandera:'Hable con la criandera'})[target]]
}
function anillo(){
 const [a,b,n]=objective()
 if(a===null||dialogue)return
 const k=n==='Suba al por puesto'||n.startsWith('Viaje a')?1.6*talla():talla()
 aro(a*32+16,pies(b)-1,(19+(motion.matches?0:2*Math.sin(now()/380)))*k,gold)
}
function mapHints(){
 const [a,b]=objective()
 if(a!==null){
  const x=a*32+16,y=b*32+19
  const X=Math.max(15,Math.min(625,x)),Y=Math.max(15,Math.min(401,y))
  ctx.save();ctx.translate(X,Y)
  if(x!==X||y!==Y){
   ctx.rotate(Math.atan2(y-Y,x-X));ctx.fillStyle=gold;ctx.strokeStyle=ink;ctx.lineWidth=3
   ctx.beginPath();ctx.moveTo(12,0);ctx.lineTo(-9,-10);ctx.lineTo(-6,0);ctx.lineTo(-9,10);ctx.closePath();ctx.fill();ctx.stroke()
  }
  ctx.restore()
 }
 const p=s.zone!==2&&nearestPlace()
 if(!p)return
 const [x,y]=mapLabel(p)
 tag(p[2],x,y)
 const anchor=p[0]*32+16
 if(x!==anchor){
  const half=tagWidth(p[2])/2-6,tip=Math.max(x-half,Math.min(x+half,anchor))
  for(let i=0;i<4;i++)box(tip-4+i+Math.sign(anchor-tip)*i*2,y+7+i*2,9-2*i,2,gold)
 }
}
// Apartar el rótulo de otras figuras, también si se llega desde arriba.
function mapLabel([u,v,name]){
 const k=talla(),half=tagWidth(name)/2,center=u*32+16
 const top=pies(v)-(name==='Torre'?99:name==='Por puesto'?62*k:gente[name]?44*k:70)
 const actors=[[s.x,s.y],...places().filter(p=>gente[p[2]])]
 for(let y=top;y>=26;y-=8){
  for(const shift of [0,24,-24,48,-48,72,-72,96,-96]){
   const x=Math.max(half+3,Math.min(637-half,center+shift))
   if(actors.some(([a,b])=>Math.abs(a*32+16-x)<half+16*k&&y+7>pies(b)-38*k&&y-24<pies(b)))continue
   return [x,y]
  }
 }
 return [Math.max(half+3,Math.min(637-half,center)),26]
}
const pick=n=>Math.floor(Math.random()*n), dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)
const weather=['Sequía','Lluvia','Neblina','Brisa','Tormenta']
;[1,5,3,0,5,4,0,5,2,2,4,1].forEach((t,i)=>species[i][1]=t)
const pet=id=>({...create(id,2),n:species[id][0],t:species[id][1],max:28})
const fresh=()=>({zone:0,x:7,y:6,clock:0,eggs:0,hatch:0,team:[pet(0),pet(1)],reserve:[],
 heroes:['Ayari','Chelo','Maru'].map((n,i)=>({n,t:[4,0,3][i],hp:64,max:64,back:i===2}))})
let s=fresh(),mode='intro',msg='',timing=null,dialogue=null
// Reparte la frase en cajas parejas de hasta 84 letras, sin dejar una palabra sola al final.
function pages(text){
 const result=[],n=Math.ceil(text.trim().length/84),tope=n<2?84:Math.min(84,Math.ceil(text.trim().length/n)+9)
 for(const word of text.trim().split(/\s+/)){
  if(!result.length||result.at(-1).length+word.length>=tope)result.push(word)
  else result[result.length-1]+=' '+word
 }
 return result
}
function say(text,who){
 // Cada tramo separado por | puede empezar con su gesto: 0 neutro, 1 alegre, 3 preocupado, 4 enojado.
 const lines=[],gestos=[]
 for(const tramo of text.split('|')){
  const g=/^(\d):/.exec(tramo),frase=g?tramo.slice(2):tramo
  for(const linea of pages(frase)){lines.push(linea);gestos.push(g?+g[1]:/[¡!]/.test(linea)?1:0)}
 }
 dialogue={lines,gestos,who,at:now(),full:false}
}
function spoken(){
 const line=dialogue.lines[0]
 return motion.matches||dialogue.full?line:line.slice(0,Math.floor((now()-dialogue.at)*.038))
}
function nextLine(){
 if(spoken()!==dialogue.lines[0])dialogue.full=true
 else if(dialogue.lines.length>1){
  dialogue.lines.shift();dialogue.gestos.shift();dialogue.at=now();dialogue.full=false
 }else{dialogue=null;msg=''}
 sync()
}
const renglones=(text,n)=>text.split(' ').reduce((r,p)=>{
 if(r.length&&r.at(-1).length+p.length<n)r[r.length-1]+=' '+p;else r.push(p)
 return r
},[])
function marco(x,y,w,h,borde='#e8c06a'){
 box(x+2,y,w-4,h,ink);box(x,y+2,w,h-4,ink);box(x+4,y+2,w-8,h-4,borde);box(x+2,y+4,w-4,h-8,borde)
 box(x+4,y+4,w-8,h-8,'#241c38');box(x+4,y+4,w-8,2,'#3b2f56')
}
// Conversación: retrato grande y caja de texto sobre el mapa.
function charla(){
 if(!dialogue)return
 const k=narrow()?3:2,n=Math.floor(588/(6*k)),alto=narrow()?122:84,y=410-alto,im=ART['cara-'+dialogue.who]
 box(0,0,640,416,'#140d2466')
 const g=dialogue.gestos[0],enojo=g===4&&ART['enfado-'+dialogue.who]
 if(im)spr(ctx,enojo||im,enojo?0:g%4*96,0,96,96,18,y-188,2)
 marco(8,y,624,alto)
 const quien=(Object.entries(gente).find(e=>e[1]===dialogue.who)||[''])[0]
 if(quien){const w=quien.length*12+24;marco(im?216:20,y-18,w,28);pixelText(quien,(im?216:20)+12,y+6,{color:gold})}
 let quedan=spoken().length
 renglones(dialogue.lines[0],n).forEach((r,i)=>{
  if(quedan>0)pixelText(r.slice(0,quedan),26,y+(k===3?48:40)+i*(k===3?34:28),{escala:k})
  quedan-=r.length+1
 })
 if(spoken()===dialogue.lines[0]&&(motion.matches||tick(400)%2))for(let i=0;i<4;i++)box(604+i*2,y+alto-20+i*2,16-i*4,2,gold)
}
const locations=[[[3,5,'Director'],[7,4,'Cocinera'],[11,5,'Criandera'],[14,6,'Por puesto']],
 [[3,5,'Cocinera'],[7,4,'Criandera'],[5,7,'Por puesto'],[14,9,'Torre']]]
// El espanto de cada región sale de noche hasta que el grupo lo calma.
function espanto(){
 const e=s.zone===3?regiones[s.region].espanto:s.zone===1?'silbon':null
 return e&&night()&&!s.calmados?.includes(e)?e:null
}
const guarida=(()=>{
 let mejor=[1,1],lejos=-1
 map.forEach((r,y)=>[...r].forEach((c,x)=>{const d=dist({x,y},{x:6,y:7});if(c==='g'&&d>lejos&&[[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>'.g+e'.includes(map[y+b][x+a]))){lejos=d;mejor=[x,y]}}))
 return mejor
})()
function places(){
 const lista=s.zone===3?[[2,8,'Por puesto'],[8,8,regiones[s.region].guia]]:locations[s.zone===0?0:1],e=espanto()
 const [x,y]=s.zone===3?[15,8]:guarida
 return e&&(s.x!==x||s.y!==y)?[...lista,[x,y,espantos[e][0]]]:lista
}
// En las regiones las figuras son el doble de grandes: se habla desde más lejos.
const near=()=>places().find(([x,y,n])=>s.zone===3?Math.abs(s.x-x)<=(n==='Por puesto'?2:1)&&Math.abs(s.y-y)<=2:dist(s,{x,y})<=1)
const allies=()=>[...s.heroes,...s.team], live=a=>a.filter(m=>m.hp>0)
const sky=()=>Math.floor(s.clock/3)%5, night=()=>Math.floor(s.clock/9)%2
const narrow=()=>el('scene').clientWidth>0&&el('scene').clientWidth<510
function tagWidth(n,icon=false){
 const scale=narrow()?3:2
 const px=font?.glyph&&ART.fuente?6*scale:Math.ceil(7.5*scale)
 return n.length*px+16+(icon?20:0)
}
function tag(n,x,y,t){
 const icon=t!==undefined&&ART.iconos,large=narrow(),scale=large?3:2
 const w=tagWidth(n,icon),h=large?33:23
 x=Math.round(Math.max(w/2+3,Math.min(637-w/2,x)))
 box(x-w/2,y+5-h,w,h,'#251d34fa');box(x-w/2+2,y+5,w-4,2,'#ac8169')
 if(icon)spr(ctx,icon,t*16,0,16,16,x-w/2+6,y-15)
 pixelText(n,x+(icon?10:0),y+3,{align:'center',escala:font?.glyph&&ART.fuente?scale:scale*.8})
}
function floor(level){
 const rows=Array.from({length:13},(_,y)=>Array.from({length:20},(_,x)=>!x||!y||x===19||y===12?'#':'.'))
 for(let x=4;x<18;x+=4){
  const gap=1+pick(10)
  for(let y=1;y<=11;y++)if(y!==gap&&y!==gap+1)rows[y][x]='#'
 }
 // Columnas (c) y tinajas (j) en los rincones: nunca cierran un paso, que siempre mide dos casillas.
 for(const y of [1,11])for(const x of [1,3,5,7,9,11,13,15,18])if(!pick(2))rows[y][x]=pick(2)?'c':'j'
 Object.assign(s,{zone:2,x:1,y:6,level,rows:rows.map(r=>r.join('')),egg:true,
 mobs:level===5?[{x:17,y:6,id:7,boss:true}]:[6,14].map(x=>({x,y:1+pick(11),id:pick(12)}))})
 if(level===3)s.power=true
 msg=level===3?'¡Ayari aprendió Relámpago del Catatumbo! Cuidado con los panas.':'Busque la escalera dorada a la derecha. Cada paso mueve a los guardianes.'
}
function restore(){for(const m of [...allies(),...s.reserve])m.hp=m.max}
function village(){Object.assign(s,{zone:1,x:6,y:7,mobs:[],fight:null});stride=grassStep=null}
// ---- Viaje: ventana de 640×416 sobre el mapa de Venezuela.
const paradas=DATOS.mapa.paradas,TRIP=1900
let viaje=null
const parada=id=>paradas.find(p=>p.id===id)
const aqui=()=>s.zone===3?s.region:s.zone?'saman':'escuela'
// En pantallas estrechas el mapa se ve al doble para poder leer los rótulos.
const lupa=()=>narrow()?2:1
const encuadre=p=>{const z=lupa();return {x:Math.max(0,Math.min(DATOS.mapa.ancho-640/z,p.x-320/z)),y:Math.max(0,Math.min(DATOS.mapa.alto-416/z,p.y-190/z))}}
function abrirMapa(){
 const p=parada(aqui());viaje={sel:p,cam:encuadre(p),meta:encuadre(p),ida:null}
 dialogue=null;menu('viaje')
}
function elegir(p){if(!viaje||viaje.ida||!p)return;viaje.sel=p;viaje.meta=encuadre(p);sync()}
// Flechas: la parada más cercana en esa dirección, penalizando el desvío.
function apuntar(a,b){
 const o=viaje?.sel
 if(!o)return
 const coste=p=>{const u=p.x-o.x,v=p.y-o.y,d=u*a+v*b;return d<=8?Infinity:d+2.2*Math.abs(u*b-v*a)}
 const p=paradas.filter(p=>p!==o).sort((x,y)=>coste(x)-coste(y))[0]
 if(coste(p)<Infinity)elegir(p)
}
function viajar(p=viaje.sel){
 if(viaje.ida||p.tipo!=='viaje'||p.id===aqui())return
 viaje.sel=p;viaje.ida={de:parada(aqui()),a:p,at:now()};sound('menu')
 if(motion.matches)llegar();else sync()
}
function llegar(){
 const id=viaje.ida.a.id
 viaje=null;s.clock+=2
 if(id==='escuela'){Object.assign(s,{zone:0,x:13,y:6,mobs:[]});msg='De vuelta entre las nubes.'}
 else if(id==='saman'){village();msg='Pueblo de El Samán. Busque criaturas en la hierba o siga el camino hasta la torre.'}
 else{Object.assign(s,{zone:3,region:id,x:4,y:10,dir:2,mobs:[]});msg='Llegaron a '+regiones[id].n+'. Hacia el este andan criaturas sueltas.'}
 stride=grassStep=null;menu('world')
}
function trayecto(t){
 const {de,a,at}=viaje.ida,p=Math.max(0,Math.min(1,(t-at)/TRIP)),u=p*p*(3-2*p),alto=Math.min(120,Math.hypot(a.x-de.x,a.y-de.y)*.22)
 return {x:de.x+(a.x-de.x)*u,y:de.y+(a.y-de.y)*u-alto*4*u*(1-u),izq:a.x<de.x}
}
function pintaMapa(){
 const t=now(),v=viaje,pos=v.ida?trayecto(t):{...parada(aqui())},meta=v.ida?encuadre(pos):v.meta
 if(motion.matches)v.cam={...meta};else for(const e of 'xy')v.cam[e]+=(meta[e]-v.cam[e])*.16
 v.cam=encuadre({x:v.cam.x+320/lupa(),y:v.cam.y+190/lupa()}) // por si acaba de girar el móvil
 const cx=Math.round(v.cam.x/2)*2,cy=Math.round(v.cam.y/2)*2,im=ART['mapa-venezuela'],z=lupa()
 const X=p=>Math.round((p.x-cx)*z),Y=p=>Math.round((p.y-cy)*z)
 if(im)spr(ctx,im,cx,cy,640/z,416/z,0,0,z)
 else{
  box(0,0,640,416,'#3f8f8a')
  for(const p of paradas){oval(ctx,X(p),Y(p),7,5,p.tipo==='viaje'?gold:cream);pixelText(p.nombre,X(p),Y(p)-10,{align:'center'})}
 }
 if(v.ida){
  ctx.save();ctx.globalAlpha=.9
  for(let i=1;i<24;i++){const q=trayecto(v.ida.at+TRIP*i/24);if(v.ida.at+TRIP*i/24<t)box(X(q)-3,Y(q)-3,6,4,cream)}
  ctx.restore()
 }else{
  for(const p of paradas)if(p.tipo==='viaje'&&p!==v.sel)aro(X(p),Y(p),17*z,gold)
  aro(X(v.sel),Y(v.sel),20*z+(motion.matches?0:3*Math.sin(t/260)),v.sel.tipo==='viaje'?'#ff8a5c':'#9fe8ff')
 }
 const x=X(pos),y=Y(pos)
 oval(ctx,x,y,18,6,'#1a113055')
 if(ART['bus-mapa'])spr(ctx,ART['bus-mapa'],cuadro(170)*32,0,32,32,x+(pos.izq?32:-32),y-64,2,pos.izq);else box(x-16,y-26,32,18,'#d94c37')
 const p=v.ida?v.ida.a:v.sel,k=narrow()?3:2,lin=z>1?[]:renglones(v.ida?'Rumbo a '+p.nombre+'...':p.dato,Math.floor(596/(6*k)))
 const alto=z>1?48:38+lin.length*24,arriba=Y(v.sel)>230&&!v.ida
 const V=arriba?6:410-alto
 marco(6,V,628,alto,p.tipo==='viaje'?'#e8c06a':'#8fc6d8')
 pixelText(p.nombre,22,V+(z>1?35:30),{color:gold,escala:k})
 if(p.tipo==='viaje'&&!v.ida)pixelText(p.id===aqui()?'Están aquí':'Parada',616,V+(z>1?35:30),{align:'right',color:'#92efda',escala:k})
 lin.forEach((r,i)=>pixelText(r,22,V+54+i*24))
}
function aro(x,y,r,color){
 const n=Math.max(16,Math.ceil(r)),p=Array.from({length:n+1},(_,i)=>[x+r*Math.cos(i*2*Math.PI/n),y+r*.5*Math.sin(i*2*Math.PI/n)])
 if(mode==='world'&&s.zone!==3){raya(p,5,ink,1);raya(p,3,color,1)}else{raya(p,6,ink);raya(p,4,color)}
}
function interact(){
 if(mode==='viaje'){viajar();return}
 if(mode!=='world')return
 if(dialogue){nextLine();return}
 if(victory){
  cerrar()
  if(s.zone!==2||s.x!==18||s.y!==6)return
 }
 const speaker=s.zone!==2&&near()?.[2]
 if(s.zone===2){
  if(s.x!==18||s.y!==6)return
  if(s.level<5)floor(s.level+1)
  else if(s.mobs.length)msg='El guardián custodia la salida.'
  else{village();s.won=true;msg='¡Torre superada! Una nota de Aurora dice «Pregunten por mí en los Andes». Tomen el por puesto a Mérida.'}
 }else if(speaker&&speaker===espantos[espanto()]?.[0]){start({esp:espanto()});return}
 else switch(speaker){
  case 'Director':s.briefed=true;msg='0:Los otros siguen otra pista. Tomen el por puesto a El Samán y busquen la torre.|3:Busquen a Doña Aurora en el quinto piso.';break
  case 'Cocinera':restore();msg='¡Salud al máximo! La arepa va por la casa.';break
  case 'Criandera':
   if(s.hatch)msg='Ya hay un huevo calentito.'
   else if(s.eggs){s.eggs--;s.hatch=12;msg='En doce pasos sale del cascarón.'}
   else msg='Tráigame un Huevo de Espíritu de la torre.';break
  case 'Por puesto':abrirMapa();return
  case 'Torre':floor(1);break
  case undefined:msg='Acérquese a una persona o al por puesto.';break
  default:
   restore();s.visto??=[]
   if(s.won&&regiones[s.region].pista){msg=regiones[s.region].pista;s.pista=true}else msg=regiones[s.region].dice
   if(!s.visto.includes(s.region))s.visto.push(s.region)
 }
 if(gente[speaker])say(msg,gente[speaker])
 sync()
}
// Pasar el rato hasta que cambie la luz: de noche salen los espantos.
function esperar(){s.clock=(Math.floor(s.clock/9)+1)*9;msg=night()?'Cae la noche. Se oye algo entre las sombras.':'Amanece. Huele a café recién colado.';sync()}
// Los nuevos no desplazan a nadie: con el equipo completo esperan en la reserva.
function recibir(m){
 if(s.team.length<2){s.team.push(m);return m.n+' se unió al equipo!'}
 s.reserve.push(m);return m.n+' espera en la reserva! Cámbielo en Equipo.'
}
function join(m){
 if(s.team.length===2)s.reserve.push(s.team.pop())
 s.team.push(m)
}
const walkable=(x,y)=>'.+ge'.includes(grid()[y]?.[x]??'#')&&(s.zone===2||!places().some(p=>p[0]===x&&p[1]===y))
const dirs=[[0,-1],[-1,0],[0,0],[1,0],[0,1]]
// Distancias desde el jugador para rodear muros sin atravesar otros guardianes.
function pursue(){
 const q=[s],d=new Map([[s.y*20+s.x,0]])
 for(const p of q)for(const [a,b] of dirs){
  const x=p.x+a,y=p.y+b,k=y*20+x
  if(walkable(x,y)&&!d.has(k)){d.set(k,d.get(p.y*20+p.x)+1);q.push({x,y})}
 }
 const score=p=>d.get(p.y*20+p.x)
 const contact=s.mobs.find(m=>!dist(m,s))
 for(const m of s.mobs){
  const next=dirs.map(([a,b])=>({x:m.x+a,y:m.y+b})).filter(p=>walkable(p.x,p.y)&&!s.mobs.some(o=>o!==m&&!dist(o,p))).sort((a,b)=>score(a)-score(b))[0]
  if(next&&score(next)<score(m))Object.assign(m,next)
 }
 const foe=contact||s.mobs.find(m=>!dist(m,s))
 if(foe)start(foe)
}
const faunaLlanos=[0,1,3,4,8,9]
function step(a,b){
 if(mode!=='world')return
 const dir=b>0?0:b<0?3:a<0?1:2
 if(!walkable(s.x+a,s.y+b)){if(!victory)s.dir=dir;return}
 if(victory&&cerrar())return
 dialogue=null
 stride={at:now(),a,b,x:s.x*32+16,y:pies(s.y)-1};sound('step')
 s.x+=a;s.y+=b;msg='';s.dir=dir;s.steps=(s.steps||0)+1
 if(s.hatch && --s.hatch===0){msg='¡Nació! ¡'+recibir(pet(pick(12)))}
 if(s.zone===2){
  if(s.egg&&s.x===3&&s.y===6){s.egg=false;s.eggs++;msg+=' Huevo de Espíritu recogido.'}
  pursue()
 }else if(grid()[s.y][s.x]==='g'){
  if(s.zone===1)grassStep={x:s.x*32+13,y:s.y*32+23,at:now()}
  const fauna=s.zone===3?regiones[s.region].fauna:faunaLlanos
  if(!pick(s.zone===3?8:5))start({id:fauna[pick(fauna.length)]})
 }
 if(!s.fight)sync()
}
// La presentación no forma parte del guardado ni consume turnos.
const FRAME=120,CAST=4*FRAME,CUT=720
const poses=new WeakMap(),hits=[]
let arrival=null,victory=null,transition=null
function animate(m,row,at=now()){
 const state=poseOf(m,at)
 state.row=row;state.since=at;state.frame=0
}
function poseOf(m,t=now()){
 let state=poses.get(m)
 if(!state){state={row:0,frame:0,since:0,happy:-Infinity};poses.set(m,state)}
 if(state.row&&state.row!==3&&t-state.since>=CAST){
  state.row=0;state.since=0
 }
 const paso=Math.max(0,Math.floor((t-state.since)/(state.row===3?180:state.row?FRAME:260)))
 // La victoria se celebra una vez entera y sigue en vaivén hasta continuar.
 state.frame=state.row===3&&paso>3?[2,1,2,3][paso%4]:paso%4
 return state
}
function expression(m,t=now()){
 if(victory)return victory.lost?3:1
 const pose=poseOf(m,t)
 if(pose.row===2)return 2
 if(m.hp<m.max*.3)return 3
 return pose.row===3||t-pose.happy<780?1:0
}
// Cierra el resumen del combate. Tras una derrota recibe la cocinera; devuelve true si alguien habla.
function cerrar(){
 const perdida=victory?.lost
 victory=null
 for(const m of s.heroes)poses.delete(m)
 if(perdida)say('4:¿Otra vez peleando sin desayunar?|1:Los traje cargados hasta El Samán. ¡Coman y vuelvan!','cocinera')
 sync()
 return !!perdida
}
// Combate «codo a codo»: posiciones de los pies en píxeles nativos (se amplían ×2).
const suelo={heroes:[[96,139],[61,151],[26,164]],team:[[137,175],[166,154]],uno:[[252,162]],dos:[[224,172],[269,150]],jefe:[[256,170],[204,148]]} // el jefe pelea solo; el segundo sitio es para partidas guardadas con escolta
function sitio(m){
 let i=s.heroes.indexOf(m)
 if(i>=0){const [x,y]=suelo.heroes[i];return {x:2*(x-(m.back?8:0)),y:2*y,alto:96,lado:1}}
 i=s.team.indexOf(m)
 if(i>=0){const [x,y]=suelo.team[i];return {x:2*x,y:2*y,alto:56,lado:1}}
 const {foes}=s.fight||victory.fight,p=(foes.length<2?suelo.uno:foes[0].boss?suelo.jefe:suelo.dos)[Math.max(0,foes.indexOf(m))]
 return {x:2*p[0],y:2*p[1],alto:m.boss&&!m.esp?150:104,lado:-1}
}
// Un petroglifo certero abre con un primer plano; lo demás espera a que termine.
let corte=null,espera=0
function impact(m,dmg,t,critical=false){
 const at=now()+espera
 animate(m,2,at)
 if(hits.length===MAX_HITS)hits.shift()
 const {x,y,alto}=sitio(m)
 hits.push({x,y:y-alto,at,t,critical,strong:dmg>=20,text:'-'+dmg})
}
function start(m){
 victory=null;dialogue=null;stride=null;hits.length=0;grassStep=null;corte=null
 for(const ally of allies())poses.delete(ally)
 const boss=!!(m.boss||m.esp), hp=m.esp?200:boss?320:s.zone===2?46+s.level*6:38
 const enemy={...pet(m.esp?espantos[m.esp][1]:m.id),hp,max:hp,boss}
 if(m.esp)Object.assign(enemy,{esp:m.esp,n:espantos[m.esp][0],t:espantos[m.esp][2]})
 else if(boss)enemy.n='Raíz Ancestral'
 const foes=[enemy]
 if(!boss&&!pick(2))foes.push(pet(pick(12)))
 s.fight={foes,turn:0,log:foes.map(m=>m.n+' · '+types[m.t]).join(' / '),source:m.x===undefined?null:{x:m.x,y:m.y}}
 arrival={at:now(),title:'¡Aparece '+enemy.n+'!'}
 advance()
}
function strike(a,b,power,t=a.t,critical=false){
 const dmg=Math.round(power*(sky()===t?1.5:1)*(night()&&t===2?1.3:1)*((t+1)%6===b.t?1.5:1))
 b.hp=Math.max(0,b.hp-dmg)
 if(s.fight){
  sound('hit',t);animate(a,1,now()+espera);poseOf(a).happy=now()+espera
  impact(b,dmg,t,critical)
 }
 return dmg
}
function reward(m){
 if(m.lv>=50||++m.xp<3)return
 m.xp=0;m.lv++
 m.max=maxHP(m);m.hp+=5
 m.n=nameOf(m)
 msg+=' '+m.n+' subió al nivel '+m.lv+'.'
}
function finish(){
 const f=s.fight
 if(!live(s.heroes).length){
  const {zone,region,level}=s
  victory={at:now()+espera,fight:f,xp:0,caught:[],lost:true,lugar:{zone,region,level,hora:hora()}}
  arrival=null;village();restore();msg='';sound('loss');sync('world');return true
 }
 if(live(f.foes).length)return false
 if(f.source)s.mobs=s.mobs.filter(m=>dist(m,f.source)>0)
 const alma=f.foes.find(m=>m.esp)?.esp
 if(alma)(s.calmados??=[]).push(alma)
 const xp=s.team.filter(m=>m.lv<50).length
 victory={at:now()+espera,fight:f,xp,caught:f.caught||[]}
 arrival=null
 msg=f.log+(alma?' '+espantos[alma][0]+' descansa en paz.':'')+' ¡Victoria! +8 de salud. +'+xp+' EXP en total.'+(f.caught?' Captura: '+f.caught.join(', ')+'.':'')
 for(const m of s.team)reward(m)
 for(const m of allies())m.hp=Math.min(m.max,m.hp+8)
 s.fight=null;sound('win');sync('world');return true
}
function advance(){
 const f=s.fight
 if(finish())return
 while(f.turn<3&&!s.heroes[f.turn].hp)f.turn++
 if(f.turn<3){sync('fight');return}
 for(const m of live(s.team)){
  const b=live(f.foes)[0]
  if(b)f.log+=' '+m.n+' −'+strike(m,b,6+m.lv-2)+'.'
 }
 if(finish())return
 timed('Defienda',good=>{
  for(const a of live(f.foes)){
   const targets=live(allies()),b=targets[pick(targets.length)]
   if(!b)break
   f.log+=' '+a.n+' → '+b.n+' −'+strike(a,b,(a.boss?50:16)*(good ? 0.4 : 1))+'.'
  }
  f.turn=0;s.clock++;advance()
 })
}
const actor=()=>s.heroes[s.fight.turn]
const grito={0:'¡Sequía!',2:'¡Neblina!',3:'¡Brisa!',4:'¡Relámpago!'}
function attack(t,special=false){
 const f=s.fight,a=actor()
 if(t===undefined&&a.back)return
 timed('Ataque',good=>{
  if(t!==undefined&&(good||special)&&!motion.matches){corte={at:now(),hero:s.heroes.indexOf(a),t,text:special?'¡Catatumbo!':grito[t]};espera=CUT}
  const targets=live(f.foes).slice(0,a.back||special?2:1)
  f.log=a.n+(good?' ¡Justo!':'')+' '+targets.map(b=>b.n+' −'+strike(a,b,(special?65:t===undefined?14:11)*(good?1.6:1),t,good)).join(', ')
  if(special){
   for(const m of allies())if(m.hp){
    m.hp=Math.max(0,m.hp-12);impact(m,12,4)
   }
   animate(a,1,now()+espera);f.log+=' Grupo −12.'
  }
  f.turn++;s.clock++;advance();espera=0
 })
}
function chance(){const m=live(s.fight.foes)[0];return Math.min(100,Math.round(45+70*(1-m.hp/m.max)))}
function capture(){
 const f=s.fight,m=live(f.foes)[0]
 if(m.boss)return
 animate(actor(),1)
 if(pick(100)<chance()){
  poseOf(actor()).happy=now()
  f.log='¡'+recibir(pet(m.id));m.hp=0
  f.caught??=[];f.caught.push(m.n)
 }
 else f.log='¡Se zafó! Baje su salud para mejorar el lazo.'
 f.turn++;s.clock++;advance()
}
function timed(text,fn){
 timing={text,fn,start:now()};sync('timing')
}
function position(){return 1-Math.abs(1-(now()-timing.start)%1800/900)}
function tap(){
 if(!timing)return
 const good=Math.abs(position()-.5)<=.16,fn=timing.fn
 timing=null;fn(good)
}
function meter(c){
 c.fillStyle='#ffcb68';c.fillRect(102,0,96,38)
 c.clearRect(0,0,102,38);c.clearRect(198,0,102,38)
 c.fillStyle='#fff';c.fillRect(position()*294,0,6,38)
}
// La vida que se ve baja poco a poco y espera al golpe.
const vidaVista=new WeakMap()
function visible(m){
 let v=vidaVista.get(m)??m.hp
 if(!corte)v=motion.matches||Math.abs(m.hp-v)<1?m.hp:v+(m.hp-v)*.14
 vidaVista.set(m,v);return v
}
function combatant(m,t){
 const pose=poseOf(m,t),{x:X,y,lado}=sitio(m),hero=s.heroes.indexOf(m),foe=lado<0,id=foe||hero<0?especie(m):heroIds[hero]
 if(!m.hp&&pose.row!==2&&pose.row!==3)return
 const empuje=motion.matches?0:pose.row===1?[-10,34,58,18][pose.frame]:pose.row===2&&t>=pose.since?[-12,-16,-8,0][pose.frame]:0
 const x=X+lado*empuje,T=hero>=0?0:foe?m.boss&&!m.esp?128:96:64
 const im=ART[(hero>=0?'heroe-':foe?'bicho-':'aliado-')+id],r=hero>=0?26:T*.36
 // Los espantos traen su propia luz para no fundirse con la noche.
 if(m.esp&&m.hp){ctx.save();ctx.globalCompositeOperation='screen';for(let i=9;i;i--)oval(ctx,x,y-86,44+i*8,38+i*7,colors[m.t]+'07');ctx.restore()}
 oval(ctx,x,y,2*r,.42*r,'#140b2670')
 if(!victory&&m===actor())aro(x,y,2*r,gold)
 ctx.save()
 if(!m.hp)ctx.globalAlpha=Math.max(0,Math.min(1,1.25-(t-pose.since)/CAST))
 const salto=hero<0&&pose.row===3&&!motion.matches?[0,-10,-14,-4][pose.frame]:0,fila=hero<0&&pose.row===3?0:pose.row
 const pinta=()=>{
  if(!im)mancha(ctx,hero>=0?{id:[1,6,2,8,11,4][hero]}:m,x,y,hero>=0?34:T*.6)
  else if(hero>=0)spr(ctx,im,pose.frame*64,fila*80,64,80,x-64,y-152,2)
  else spr(ctx,im,pose.frame*T,fila*T,T,T,x-T,y+salto-2*(T===64?61:T-4),2)
 }
 const l=lugar(),luna=!m.esp&&l.zone!==2&&(l.hora||hora())==='noche'&&silueta(im)
 if(luna){
  const claro=tinte;tinte=null
  if(hero>=0)spr(ctx,luna,pose.frame*64,fila*80,64,80,x-62,y-154,2)
  else spr(ctx,luna,pose.frame*T,fila*T,T,T,x-T+2,y+salto-2*(T===64?61:T-4)-2,2)
  tinte=claro
 }
 pinta()
 if(im&&pose.row===2&&t>=pose.since&&t-pose.since<110&&!motion.matches){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.7;pinta()}
 ctx.restore()
}
// Flecha sobre la cabeza: dorada para quien actúa, coral para el objetivo.
function flecha(m,color){
 const {x,y,alto}=sitio(m),Y=y-alto-(m.boss&&!m.esp?86:s.heroes.includes(m)?72:88)+(motion.matches?0:Math.round(2*Math.sin(now()/210))*2)
 for(let i=0;i<5;i++){box(x-12+i*2,Y+i*2,24-i*4,4,ink)}
 for(let i=0;i<4;i++){box(x-8+i*2,Y+i*2,16-i*4,2,color)}
}
function barra(x,y,w,m){
 const v=visible(m)
 box(x,y,w,8,'#0e0918');box(x+2,y+2,Math.max(0,Math.round((w-4)*v/m.max/2)*2),4,hpColor(m))
}
// Nombre y vida siempre en la franja de abajo, fuera de la escena.
function marcador(foes){
 marco(6,352,406,60)
 const orden=[...s.heroes].reverse(),turno=!victory&&actor()
 orden.forEach((m,i)=>{
  const x=20+i*132
  pixelText(m.n.length>9?m.n.slice(0,8)+'.':m.n,x,384,{color:!m.hp?'#8d7f9c':m===turno?gold:cream,escala:narrow()&&m.n.length<7?3:2});barra(x,390,116,m)
 })
 const dos=foes.length>1;marco(416,dos?346:352,218,dos?66:60,'#e0705e')
 foes.forEach((m,i)=>{
  const y=dos?373+i*26:384,x=430
  const chico=dos||m.n.length>12
  if(ART.iconos&&m.hp)spr(ctx,ART.iconos,m.t*16,0,16,16,chico?612:588,chico?y-17:y-27,chico?1:2)
  pixelText(m.n,x,y,{color:m.hp?'#ffd9c8':'#8d7f9c',escala:narrow()&&!dos&&m.n.length<10?3:2});barra(x,y+(dos?1:6),190,m)
 })
}
function particles(hit,p){
 const {x,y,t}=hit
 ctx.save();ctx.globalAlpha=1-p
 const count=hit.strong||hit.critical?SPARKS:10
 for(let i=0;i<count;i++){
  const a=i*2.4,r=(16+54*p)*seeds[i].v
  const dx=Math.cos(a)*r,dy=Math.sin(a)*r,X=x+dx,Y=y+dy
  switch(t){
   case 0:box(X,Y+18*p*p,5,5,i%2?gold:colors[t]);box(X+2,Y-4+18*p*p,2,9,cream);break
   case 1:raya([[X,Y-14+30*p*p],[X-4,Y+30*p*p]],2,colors[t]);break
   case 2:oval(ctx,X,Y*.75+y*.25-20*p,18,8,'#eadeff75');break
   case 3:raya([0,.12,.24,.35].map(d=>[x+r*Math.cos(a+p*5+d),y+r*Math.sin(a+p*5+d)]),2,colors[t]);break
   case 4:raya([[X,Y],[X-8,Y+12],[X+1,Y+10],[X-6,Y+23]],2,colors[t]);break
   case 5:leaf(X,Y+18*p,i+Math.floor(p*5));break
  }
 }
 ctx.restore()
}
function effects(t){
 let flash=0,flashColor
 while(hits.length&&t-hits[0].at>=850)hits.shift()
 for(let i=0;i<hits.length;i++){
  const hit=hits[i],p=(t-hit.at)/CAST
  if(p<0||p>=1||motion.matches)continue
  const big=hit.strong||hit.critical
  if(big&&1-4*p>flash){flash=1-4*p;flashColor=colors[hit.t]}
  if(big&&ART['efectos-g'])spr(ctx,ART['efectos-g'],Math.floor(p*4)*64,hit.t*64,64,64,hit.x-64,hit.y-64,2)
  else if(ART.efectos)spr(ctx,ART.efectos,Math.floor(p*4)*32,hit.t*32,32,32,hit.x-32,hit.y-32,2)
  particles(hit,p)
 }
 if(flash>0){ctx.save();ctx.globalAlpha=.35*flash;box(0,0,640,416,flashColor);ctx.restore()}
 for(let i=0;i<hits.length;i++){
  const hit=hits[i],p=(t-hit.at)/850
  if(p<0)continue
  let offset=0
  for(let j=0;j<i;j++)if(hits[j].x===hit.x&&hits[j].y===hit.y)offset+=48
  ctx.save();ctx.globalAlpha=Math.min(1,2*(1-p))
  pixelText(hit.text,hit.x+34-offset,Math.max(28,hit.y+10-(motion.matches?0:p*48)),{color:hit.critical?gold:cream,escala:hit.critical?3:2,align:'center',sombra:true})
  ctx.restore()
 }
}
function announce(t){
 if(!arrival)return
 const age=t-arrival.at
 if(age>=1250){arrival=null;return}
 const x=motion.matches?0:Math.round(640*(Math.max(0,(age-1030)/220)-Math.max(0,1-age/300)))
 box(x,40,640,54,'#22182ef0');box(x,42,640,2,gold);box(x,90,640,2,gold)
 pixelText(arrival.title,x+320,78,{color:gold,escala:2,align:'center',sombra:true})
}
// Trazos de los petroglifos en un cuadro de 100×100, para el primer plano.
const trazos={
 3:[Array.from({length:44},(_,i)=>[50+i*1.05*Math.cos(i*.31),50+i*1.05*Math.sin(i*.31)])],
 4:[[[12,8],[74,8],[26,50],[78,46],[34,96]]],
 0:[Array.from({length:33},(_,i)=>[50+40*Math.cos(i*Math.PI/16),50+40*Math.sin(i*Math.PI/16)]),[[46,50],[54,50]]],
 2:[[[50,4],[50,96]],[[6,42],[94,42]]]
}
function primerPlano(t){
 if(!corte)return
 const p=(t-corte.at)/CUT
 if(p>=1||motion.matches){corte=null;return}
 const entra=Math.min(1,p*6),sale=Math.max(0,(p-.86)/.14),c=colors[corte.t],largo=640*entra+90,ini=760*sale
 box(0,0,640,416,'#0d081a88')
 for(let y=0;y<184;y+=4){
  const x0=ini-(y*.5),x1=largo-y*.5
  if(x1<=x0)continue
  box(x0,74+y,x1-x0,4,y<4||y>176?c:y<92?'#2b2150':'#221a42')
  if(y%20===8&&y>4&&y<176)for(let i=0;i<4;i++){const u=(i*230+y*37-t*1.1)%900;const X=u<-200?u+900:u;if(X>x0&&X+90<x1)box(X,74+y,90,2,'#6d5cae')}
 }
 const X=Math.round(-200+226*entra-(sale?0:0)+ini),cara=ART['enfado-'+heroIds[corte.hero]]
 ctx.save();ctx.beginPath();ctx.rect(0,78,640,172);ctx.clip()
 if(cara)spr(ctx,cara,0,0,96,96,X,72,2)
 ctx.restore()
 if(entra<1||sale)return
 pixelText(s.heroes[corte.hero].n,216,122,{color:cream,sombra:true})
 pixelText(corte.text,212,172,{color:c,escala:4,sombra:true})
 // El símbolo se va trazando.
 const avance=Math.min(1,(p-.16)/.42)
 for(const [color,w] of [[ink,14],[c,10],['#fffbe6',2]])for(const r of trazos[corte.t]||[])raya(r.slice(0,Math.max(2,Math.ceil(r.length*avance))).map(([a,b])=>[512+a,112+b]),w,color)
}
function battle(){
 const t=now(),fight=s.fight||victory.fight
 ctx.save()
 if(!motion.matches&&hits.some(h=>h.strong&&t>=h.at&&t-h.at<160)){
  ctx.translate(tick(28)%2?3:-3,tick(40)%2?2:-2)
 }
 if(!fondo()){box(0,0,640,416,night()?'#503d63':'#ffb76a');oval(ctx,510,96,48,48,'#fff1c0');box(0,212,640,204,'#c98a50')}
 if(lugar().zone!==2)drawWeather(ctx)
 const figuras=[...s.heroes,...s.team,...fight.foes]
 figuras.map(m=>[sitio(m).y,m]).sort((a,b)=>a[0]-b[0]).forEach(([,m])=>m.esp?combatant(m,t):conLuz(()=>combatant(m,t)))
 if(s.fight&&!corte&&mode!=='world'){
  if(actor())flecha(actor(),gold)
  const foco=live(fight.foes)[0]
  if(foco&&timing?.text!=='Defienda')flecha(foco,'#ff8468')
 }
 ctx.restore()
 effects(t);marcador(fight.foes);primerPlano(t);announce(t)
 if(victory)drawVictory(t)
}
const spells=['Espiral · Brisa','Zigzag · Relámpago','Círculo con punto · Sequía','Cruz · Neblina']
const elements=[3,4,0,2]
const vector=(a,b)=>({x:b.x-a.x,y:b.y-a.y})
const lengthOf=v=>Math.hypot(v.x,v.y)
const cross=(a,b)=>a.x*b.y-a.y*b.x
const dot=(a,b)=>a.x*b.x+a.y*b.y
// Simplificar según el tamaño del dibujo para ignorar el temblor del dedo.
function corners(r,tol,depth=0){
 const a=r[0],b=r.at(-1),v=vector(a,b)
 let best=tol,k=0
 for(let i=1;i<r.length-1;i++){
  const u=vector(a,r[i]),t=Math.max(0,Math.min(1,dot(u,v)/(dot(v,v)||1)))
  const d=Math.hypot(u.x-t*v.x,u.y-t*v.y)
  if(d>best){best=d;k=i}
 }
 if(!k||depth>=8)return [a,b]
 return [...corners(r.slice(0,k+1),tol,depth+1).slice(0,-1),...corners(r.slice(k),tol,depth+1)]
}
function recognize(strokes){
 if(!strokes.length||strokes.length>2||strokes.some(r=>!r.length))return -1
 const pts=strokes.flat(),xs=pts.map(p=>p.x),ys=pts.map(p=>p.y)
 const left=Math.min(...xs),top=Math.min(...ys)
 const w=Math.max(...xs)-left,h=Math.max(...ys)-top,size=Math.max(w,h)
 if(size<12)return -1
 const center={x:left+w/2,y:top+h/2}
 const radius=p=>lengthOf(vector(center,p))/size
 let path=pts
 if(strokes.length===2){
  const spot=strokes.find(r=>r.every(p=>radius(p)<.2&&lengthOf(vector(r[0],p))<size*.115))
  if(spot)path=strokes.find(r=>r!==spot)
  else{
   const [a,b]=strokes,[u,v]=strokes.map(r=>vector(r[0],r.at(-1)))
   const d=cross(u,v),gap=vector(a[0],b[0])
   if(Math.abs(d)<.55*lengthOf(u)*lengthOf(v)||!d)return -1
   // Intersección en coordenadas relativas a cada brazo, sin depender de los ejes.
   if([cross(gap,v)/d,cross(gap,u)/d].some(t=>t<.06||t>.94))return -1
   return strokes.every((r,i)=>{
    const len=lengthOf(i?v:u)
    return len>=Math.max(5,size*.12)&&corners(r,Math.max(3,len*.17)).length===2
   })?3:-1
  }
 }
 const simple=corners(path,size*.055)
 let angle=0,total=0
 for(let i=1;i<simple.length;i++){
  const u=vector(center,simple[i-1]),v=vector(center,simple[i])
  const turn=Math.atan2(cross(u,v),dot(u,v))
  angle+=turn;total+=Math.abs(turn)
 }
 const sweep=Math.abs(angle),gap=lengthOf(vector(path[0],path.at(-1)))/size
 if(strokes.length===2)return gap<.32&&sweep>4.7&&total<8&&path.every(p=>radius(p)>.21)?2:-1
 if(sweep>7&&sweep>.78*total&&Math.min(radius(path[0]),radius(path.at(-1)))<.32&&gap>.16)return 0
 if(sweep>4.8&&total<8&&Math.min(radius(path[0]),radius(path.at(-1)))<.17)return 2
 const z=corners(path,size*.14)
 if(z.length<4||z.length>10||gap<.44)return -1
 let prev=0
 for(let i=2;i<z.length;i++){
  const u=vector(z[i-2],z[i-1]),v=vector(z[i-1],z[i])
  const turn=cross(u,v)
  if(prev*turn>0||Math.abs(turn)<.22*lengthOf(u)*lengthOf(v))return -1
  prev=turn
 }
 return 1
}
function glyph(){
 const pad=canvas(300,190),c=pad.getContext('2d'),strokes=[]
 let line
 const point=e=>{const r=pad.getBoundingClientRect();return {x:(e.clientX-r.left)*300/r.width,y:(e.clientY-r.top)*190/r.height}}
 pad.onpointerdown=e=>{
  pad.setPointerCapture(e.pointerId);const p=point(e);line=[p];strokes.push(line)
  oval(c,p.x,p.y,4,4,'#ffda80');c.beginPath();c.moveTo(p.x,p.y)
 }
 pad.onpointermove=e=>{
  if(!line)return
  const p=point(e);line.push(p);c.strokeStyle='#ffda80';c.lineWidth=4;c.lineTo(p.x,p.y);c.stroke()
 }
 pad.onpointerup=e=>{if(line)line.push(point(e));line=null}
 pad.onpointercancel=()=>{if(line)strokes.pop();line=null}
 button('Lanzar trazo',()=>{
  const i=recognize(strokes)
  if(i<0){el('msg').textContent='Trazo dudoso. Borre y repita o use un botón.';return}
  attack(elements[i])
 })
 button('Borrar',()=>sync())
 spells.forEach((n,i)=>spellButton(n,elements[i],()=>attack(elements[i])))
 button('Volver',()=>menu('fight'))
}
function button(n,fn,disabled=false,parent=el('actions')){
 const b=document.createElement('button');b.textContent=n;b.onclick=fn;b.disabled=disabled;parent.append(b)
 return b
}
function icon(t){
 const node=document.createElement('span');node.className='icon';node.style.backgroundPosition=-16*t+'px 0'
 node.setAttribute('aria-hidden','true');return node
}
function spellButton(n,t,fn){
 const b=button('',fn);b.append(icon(t),n)
}
function canvas(w,h){
 const c=surface(w,h);el('panel').append(c);return c
}
function menu(next){sound('menu');sync(next)}
let pendiente=null // modo en que quedó la partida guardada, hasta que se pulse Continuar
let lastSave=0,noticeUntil=0,previousZone=null,wasFighting=false
function notice(text,ms=3200){
 el('status').textContent=text;noticeUntil=now()+ms
}
function save(){
 lastSave=now()
 try{localStorage.setItem(key,JSON.stringify(s));notice('Guardado',1900)}
 catch{notice('No se pudo guardar en este navegador.',6000)}
}
function load(){
 pendiente=null
 try{
  const data=JSON.parse(localStorage.getItem(key))
  if(data){
   for(const m of [...data.team,...data.reserve]){
    m.lv??=2;m.xp??=0
   }
   s=data;msg='¡De vuelta!';pendiente=s.fight?'fight':'world'
   // Una partida antigua puede situar a Ayari donde ahora hay mobiliario.
   if(s.zone!==2&&!walkable(s.x,s.y)){
    const cells=[]
    for(let y=1;y<12;y++)for(let x=1;x<19;x++)if(walkable(x,y))cells.push({x,y})
    Object.assign(s,cells.sort((a,b)=>dist(s,a)-dist(s,b))[0])
   }
  }
 }catch{notice('No se pudo cargar la partida.')}
 timing=dialogue=victory=arrival=stride=grassStep=viaje=corte=null;espera=0;hits.length=0
 previousZone=null;wasFighting=false;lastSave=now()
 sync('intro')
}
// Web Audio se desbloquea con un gesto. Las preferencias tienen su propia clave.
const soundKey=key+'.sonido'
const audio={enabled:true,volume:.35,context:null,track:'',beat:0,next:0}
try{
 const prefs=JSON.parse(localStorage.getItem(soundKey))
 if(typeof prefs?.enabled==='boolean')audio.enabled=prefs.enabled
 if(Number.isFinite(prefs?.volume))audio.volume=Math.max(0,Math.min(1,prefs.volume))
}catch{}
function unlockAudio(event){
 if(!audio.enabled||event?.isTrusted===false)return
 const Audio=globalThis.AudioContext||globalThis.webkitAudioContext
 if(!Audio)return
 try{
  if(!audio.context){
   const ac=new Audio(),gain=ac.createGain()
   gain.gain.value=audio.volume;gain.connect(ac.destination)
   audio.context=ac;audio.master=gain
  }
  if(audio.context.state==='suspended')audio.context.resume().catch(()=>{})
 }catch{notice('Sonido no disponible.')}
}
function audioControls(persist=false){
 el('sound').setAttribute('aria-pressed',String(audio.enabled))
 el('sound').textContent=audio.enabled?'Sonido · Sí':'Sonido · No'
 el('volume').value=Math.round(audio.volume*100)
 if(audio.master)audio.master.gain.value=audio.enabled?audio.volume:0
 if(persist)try{
  localStorage.setItem(soundKey,JSON.stringify({enabled:audio.enabled,volume:audio.volume}))
 }catch{notice('No se pudo guardar el ajuste de sonido.')}
}
function tone(hz,end,duration,wave='sine',volume=.1,delay=0,filterHz=0){
 const ac=audio.context
 if(!ac||!audio.enabled||!audio.volume)return
 const start=ac.currentTime+delay,osc=ac.createOscillator(),gain=ac.createGain()
 osc.type=wave;osc.frequency.setValueAtTime(hz,start)
 osc.frequency.exponentialRampToValueAtTime(end,start+duration)
 gain.gain.setValueAtTime(.0001,start)
 gain.gain.linearRampToValueAtTime(volume,start+Math.min(.025,duration/5))
 gain.gain.exponentialRampToValueAtTime(.0001,start+duration)
 if(filterHz){
  const filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=filterHz
  osc.connect(filter);filter.connect(gain)
 }else osc.connect(gain)
 gain.connect(audio.master);osc.start(start);osc.stop(start+duration+.01)
}
const timbres=[
 [145,40,.35,'sawtooth',.16,0,320],[1320,310,.27,'triangle',.24,0,840],
 [440,392,.6,'sine',.13],[880,1760,.28,'sine',.16],
 [1680,85,.09,'square',.095],[230,51,.14,'triangle',.28]
]
function sound(event,t){
 if(event==='step')tone(155,76,.075,'triangle',.08)
 else if(event==='hit')tone(...timbres[t])
 else{
  const notes={menu:[523,784],win:[392,494,587,784],loss:[330,294,220,165]}[event]
  notes.forEach((hz,i)=>tone(hz,hz,event==='menu'?.11:.35,'triangle',.15,i*(event==='menu'?.06:.14)))
 }
}
const tunes={
 escuela:[.72,392,494,587,0,659,587,494,0],
 dia:[.51,330,392,440,523,494,440,392,0],
 noche:[.95,220,330,392,0,294,247,0,0],
 torre:[.68,147,220,175,147,0,165,233,0],
 combate:[.29,196,294,392,294,220,330,392,440]
}
function music(){
 if(!audio.context||!audio.enabled||mode==='intro'||victory||document.hidden)return
 const track=s.fight?'combate':!s.zone?'escuela':s.zone===2?'torre':night()?'noche':'dia'
 const time=audio.context.currentTime
 if(track!==audio.track){audio.track=track;audio.beat=0;audio.next=time}
 if(time<audio.next)return
 const [period,...notes]=tunes[track],hz=notes[audio.beat++%notes.length]
 if(hz)tone(hz,hz,period*1.6,s.fight?'triangle':'sine',.06)
 audio.next=time+period
}
document.addEventListener('pointerdown',unlockAudio,true)
document.addEventListener('click',unlockAudio,true)
document.addEventListener('keydown',unlockAudio,true)
el('sound').onclick=()=>{
 audio.enabled=!audio.enabled;unlockAudio();audioControls(true);sound('menu')
}
el('volume').oninput=e=>{audio.volume=+e.target.value/100;audioControls(true)}
audioControls()
const faces=[]
// En las fichas se recorta la cara a tamaño real para no deformar los píxeles.
function portrait(c,i,face){
 const im=ART['cara-'+heroIds[i]]
 if(im){spr(c,im,face*96+16,14,64,64,0,0);return}
 c.fillStyle='#be774e';c.fillRect(16,18,32,36)
 c.fillStyle=gold;c.fillRect(6,14,52,8);c.fillRect(16,6,32,10)
 c.fillStyle=ink;c.fillRect(23,32,4,5);c.fillRect(37,32,4,5);c.fillRect(27,44,10,face===2?6:2)
}
function faceCanvas(m){
 const c=surface(64,64),i=s.heroes.indexOf(m)
 c.className='portrait';c.setAttribute('aria-hidden','true')
 faces.push({c:c.getContext('2d'),m,i});return c
}
function refreshFaces(){
 const t=now()
 for(const f of faces){
  const img=ART['cara-'+heroIds[f.i]],face=expression(f.m,t)
  if(face!==f.last||img!==f.img){
   f.c.clearRect(0,0,64,64);portrait(f.c,f.i,face);f.last=face;f.img=img
  }
 }
}
function hpColor(m){return m.hp<m.max*.3?'#ff665f':m.hp<m.max*.6?'#ffc458':'#72dd9d'}
function card(m,parent=el('party')){
 const div=document.createElement('div'),detail=document.createElement('span'),name=document.createElement('b')
 const hero=m.id===undefined
 div.className='card'+(s.fight&&m===actor()?' active':'')
 if(hero)div.append(faceCanvas(m))
 else{
  const c=surface(64,64),im=ART['aliado-'+especie(m)],g=c.getContext('2d');c.className='portrait';c.setAttribute('aria-hidden','true')
  if(im)spr(g,im,0,0,64,64,0,0);else mancha(g,m,32,56,22)
  div.append(c)
 }
 name.textContent=m.n
 detail.append(name,icon(m.t),types[m.t],document.createElement('br'),hero?m.back?'Atrás':'Frente':'IA · Nv. '+m.lv)
 const health=document.createElement('span'),bar=document.createElement('span'),fill=document.createElement('span')
 health.className='health';bar.className='bar'
 bar.setAttribute('role','meter');bar.setAttribute('aria-label','Vida de '+m.n)
 bar.setAttribute('aria-valuemin',0);bar.setAttribute('aria-valuemax',m.max);bar.setAttribute('aria-valuenow',m.hp)
 fill.style.width=m.hp*100/m.max+'%';fill.style.backgroundColor=hpColor(m)
 bar.append(fill);health.append(bar,m.hp+'/'+m.max);div.append(detail,health);parent.append(div)
}
function drawVictory(t){
 const v=victory,age=t-v.at
 if(!motion.matches&&age<CAST)return
 if(!v.celebrating){
  if(!v.lost)for(const hero of s.heroes)animate(hero,3,v.at+(motion.matches?0:CAST))
  v.celebrating=true
 }
 box(0,0,640,416,'#130e21a6')
 marco(50,40,540,336)
 pixelText(v.lost?'¡Qué golpiza!':'¡Victoria!',320,100,{escala:4,color:v.lost?'#ff9d84':gold,align:'center',sombra:true})
 for(let i=0;i<s.heroes.length;i++){
  const m=s.heroes[i],x=158+i*162,pose=poseOf(m,t),im=ART['heroe-'+heroIds[i]]
  oval(ctx,x,282,46,10,'#120a2290')
  if(im)spr(ctx,im,(v.lost?3:motion.matches?2:pose.frame)*64,(v.lost?2:pose.row)*80,64,80,x-64,130,2);else mancha(ctx,{id:i},x,282,34)
  pixelText(m.n,x,312,{align:'center',color:gold})
 }
 pixelText(v.lost?'La cocinera los lleva a El Samán.':'+'+v.xp+' EXP en total  ·  +8 de salud',320,338,{align:'center'})
 pixelText(v.lost?'No se pierde nada de lo ganado.':v.caught.length?'Captura: '+v.caught.join(', '):'¡El equipo sigue adelante!',320,362,{align:'center',color:'#92efda'})
}
function cover(){
 const t=motion.matches?0:now()
 if(ART['portada-roraima']){
  spr(ctx,ART['portada-roraima'],0,0,640,416,0,0)
  spr(ctx,ART['portada-roraima-anim'],cuadro(210)*640,0,640,416,0,0)
 }else{
  box(0,0,640,416,'#785471');box(0,110,640,306,'#ed9068');oval(ctx,320,210,76,76,'#ffde98')
  box(180,170,300,130,'#8d5870');box(0,300,640,116,'#322943')
  pixelText('LOS SEIS DEL RORAIMA',320,68,{escala:font?.glyph&&ART.fuente?4:3,color:gold,align:'center',sombra:true})
 }
 for(let i=0;i<4;i++)box(54+i*8,370+i*2,216-i*16,30-i*4,'#150d2466')
 ctx.save();ctx.globalAlpha=motion.matches?1:.8+.2*Math.sin(t/420)
 pixelText(pendiente?'Pulse Continuar':'Pulse Comenzar',162,392,{align:'center',color:'#fff3c4',sombra:true});ctx.restore()
}
function paintWorld(){
 if(s.fight)return
 if(s.zone===2)tower()
 else if(s.zone===3){region();drawWeather(ctx)}
 else{pueblo();drawWeather(ctx);lighting()}
 if(!dialogue)mapHints()
 charla()
}
const previous=surface(640,416)
let sceneKey=null
function changeScene(){
 const next=mode==='intro'?'intro':mode==='viaje'?'viaje':s.fight||victory?'battle':s.zone===3?s.region:s.zone
 if(next!==sceneKey){
  if(sceneKey!==null&&!motion.matches){
   previous.getContext('2d').drawImage(el('scene'),0,0)
   transition={at:now(),blinds:next==='battle'||sceneKey==='battle',color:colors[sky()]}
  }else transition=null
  sceneKey=next
 }
}
function drawTransition(){
 if(!transition)return
 const p=(now()-transition.at)/420
 if(p>=1||motion.matches){transition=null;return}
 ctx.save()
 if(transition.blinds){
  for(let i=0;i<13;i++){
   const x=Math.min(640,Math.max(0,Math.round(p*880-i*20)))
   if(x<640)ctx.drawImage(previous,x,i*32,640-x,32,x,i*32,640-x,32)
   if(x>0&&x<640)box(x-6,i*32,8,32,transition.color)
  }
 }else{
  if(p<.5)ctx.drawImage(previous,0,0)
  ctx.globalAlpha=1-Math.abs(2*p-1);box(0,0,640,416,ink)
 }
 ctx.restore()
}
function paint(){
 if(mode==='intro')cover()
 else if(mode==='viaje'&&viaje)pintaMapa()
 else if(s.fight||victory)battle()
 else paintWorld()
 drawTransition()
 if(timing?.ctx)meter(timing.ctx)
 refreshFaces()
}
// Dirección mantenida en teclado o botones: el grupo camina al ritmo de sus pasos.
let sostenida=null
function caminar(i){
 if(mode==='viaje'){apuntar(...dirs[i]);return}
 if(mode!=='world'||stride&&!motion.matches&&now()-stride.at<STEP)return
 step(...dirs[i])
}
function update(){
 if(dialogue&&mode==='world'){
  const text=spoken()
  if(el('msg').textContent!==text)el('msg').textContent=text
 }
 if(viaje?.ida&&now()-viaje.ida.at>=TRIP)llegar()
 if(sostenida!==null&&mode==='world'&&!dialogue&&!victory)caminar(sostenida)
 if(noticeUntil&&now()>=noticeUntil){el('status').textContent='';noticeUntil=0}
 if(mode==='world'&&!victory&&now()-lastSave>=60000)save()
 music()
}
function frame(){
 requestAnimationFrame(frame);update();paint() // primero se pide el siguiente: un fallo de dibujo no congela el juego
}
function sync(next=mode){
 if(next!=='viaje')viaje=null
 mode=next
 const zone=s.zone===2?'torre-'+s.level:s.zone===3?s.region:s.zone
 if(previousZone!==null&&(previousZone!==zone||wasFighting&&!s.fight)){
  if(previousZone!==zone)stride=grassStep=null
  save()
 }
 previousZone=zone;wasFighting=!!s.fight
 const strikeBar=el('strike')
 const entering=mode==='timing'&&strikeBar.hidden
 strikeBar.hidden=mode!=='timing'
 if(mode!=='timing')timing=null

 for(const id of ['panel','actions','party','turn'])el(id).replaceChildren()
 faces.length=0
 const intro=mode==='intro',worldMode=mode==='world',enMapa=mode==='viaje'
 el('objective').hidden=!worldMode||!!victory
 el('objective').textContent=worldMode?('◆ '+objective()[2]):''
 el('party').hidden=intro
 el('title').className=intro?'intro':''
 el('pad').style.display=worldMode&&!victory||enMapa?'grid':'none'
 el('scene').style.touchAction=enMapa?'none':''
 el('book').disabled=!worldMode||!!victory;el('save').disabled=!worldMode&&mode!=='fight'
 el('tools').hidden=intro;el('turn').hidden=intro||!s.fight||!actor()
 el('help').textContent=enMapa?'Flechas o arrastrar para mirar el mapa · E o ✓ para viajar':victory?'E o Continuar para volver al mapa.':worldMode?'Flechas o WASD para caminar · E o ✓ para hablar':timing?'Toque la escena o pulse Espacio en la franja dorada.':'Cada elemento vence al siguiente en el ciclo.'
 changeScene()
 if(!intro)for(const m of allies())card(m)
 if(!intro&&s.fight&&actor()){
  const m=actor(),name=document.createElement('b'),detail=document.createElement('span')
  name.textContent=m.n;detail.append(name,icon(m.t),types[m.t]+' · '+m.hp+'/'+m.max)
  el('turn').append(faceCanvas(m),detail)
 }
 paint()
 const place=['Escuela del Roraima','Los Llanos · El Samán','Torre del Samán · '+s.level+'/5',regiones[s.region]?.n][s.zone]
 el('title').textContent=intro?'Los seis aprendices':enMapa?'Mapa de Venezuela':place+' · '+{dia:'Día',tarde:'Atardecer',noche:'Noche'}[hora()]+' · '+weather[sky()]
 const info=el('msg')
 if(intro&&pendiente){
  info.textContent='Partida guardada de '+s.heroes[0].n+'\n'+place+' · '+s.team.map(m=>m.n+' nv. '+m.lv).join(', ')+' · Huevos '+s.eggs
  button('Continuar',()=>{const modo=pendiente;pendiente=null;lastSave=now();menu(modo);el('stage').scrollIntoView?.({block:'nearest'})})
  button('Partida nueva',()=>{pendiente=null;s=fresh();msg='';previousZone=null;sync();notice('La partida anterior se reemplaza al guardar la nueva.',7000)})
  return
 }
 if(intro){
  info.textContent='Doña Aurora desapareció al investigar por qué se apaga el Relámpago del Catatumbo.\n\n3 + 3 · Ayari, Chelo y Maru parten a buscarla. Goyo, Rosi y Kaiy se unirán más adelante.'
  const input=document.createElement('input'),label=document.createElement('label')
  input.value='Ayari';input.maxLength=12;label.append('¿Cómo se llama usted?',input);el('panel').append(label)
  const begin=button('Comenzar',()=>{
   s.heroes[0].n=input.value.trim()||'Ayari';msg='Usted lleva sombrero y camisa azul. Siga el anillo dorado.'
   lastSave=now();menu('world');el('stage').scrollIntoView?.({block:'nearest'})
  })
  input.onkeydown=e=>{if(e.key==='Enter')begin.click()}
  return
 }
 if(enMapa){
  const p=viaje.sel,ir=p.tipo==='viaje'&&p.id!==aqui()
  info.textContent=viaje.ida?'¡Agárrense! Rumbo a '+viaje.ida.a.nombre+'...':p.nombre+'\n'+p.dato
  if(viaje.ida)return
  button(ir?'Viajar a '+p.nombre:p.tipo==='viaje'?'Están aquí':'Aquí no hay parada',()=>viajar(),!ir)
  for(const q of paradas)if(q.tipo==='viaje'&&q!==p&&q.id!==aqui())button(q.nombre,()=>elegir(q))
  button('Bajarse',()=>{msg='';menu('world')})
  return
 }
 if(worldMode){
  const stairs=s.zone===2&&s.x===18&&s.y===6
  info.textContent=(msg|| (s.zone===2?'Huevo blanco · Escalera dorada al este':'Use las flechas y pulse ✓ al lado de alguien.'))+' · Huevos '+s.eggs+(s.hatch?' · Nace en '+s.hatch+' pasos':'')
  if(dialogue){
   info.textContent=spoken()
   button('Continuar ✓',interact)
  }else if(victory)button('Continuar',cerrar)
  else if(s.zone!==2){
   button(near()?.[2]||'Hablar ✓',interact,!near())
   if(s.zone)button(night()?'Esperar el día':'Esperar la noche',esperar)
  }
  else{
   button(s.level===5?'Salir':'Bajar',interact,!stairs)
   button('Volver al pueblo',()=>{village();msg='Al regresar, la torre cambia de forma.';sync()})
  }
 }else{
  const f=s.fight,a=actor()
  info.textContent=f.log+'\n'+types[sky()]+' ×1,5'+(night()?' · Neblina ×1,3':'')+' · Cambio en '+(3-s.clock%3)
  const foes=document.createElement('span')
  foes.className='sr-only'
  foes.textContent=' Enemigos: '+live(f.foes).map(m=>m.n+', '+types[m.t]+', '+m.hp+' de '+m.max+' de vida').join('. ')
  el('panel').append(foes)
  if(mode==='timing'){
   info.textContent+='\nPulse en la franja dorada.'
   timing.ctx=el('meter').getContext('2d');meter(timing.ctx)
   el('hit').textContent=timing.text+' ¡ahora!'
   if(entering){
    const stage=el('stage')
    if(typeof innerWidth!=='undefined'&&innerWidth<=820){
     const top=stage.parentElement.getBoundingClientRect().top
     if(top<0||top+stage.offsetHeight>innerHeight)scrollBy(0,top-5)
    }else stage.scrollIntoView?.({block:'nearest',behavior:'instant'})
   }
  }else if(mode==='glyph'){
   info.textContent='Dibuje y pulse Lanzar trazo. Cruz y círculo con punto en dos trazos. También puede elegir abajo.'
   glyph()
  }else{
   info.textContent+='\nTurno de '+a.n+(a.back?' · Magia contra todos':' · Objetivo superior')
   button('Golpe',()=>attack(),a.back)
   button('Petroglifos',()=>menu('glyph'))
   button(a.back?'Ir al frente':'Ir atrás',()=>{a.back=!a.back;sync()})
   button('Lazo '+chance()+' %',capture,live(f.foes)[0].boss)
   if(s.power&&!f.turn)spellButton('Relámpago del Catatumbo · −12 al grupo',4,()=>attack(4,true))
   if(s.zone!==2)button('Huir',()=>{s.fight=null;msg='¡Patas pa’ qué te tengo!';menu('world')})
  }
 }
}
function book(){
 sync()
 const list=el('list');list.replaceChildren()
 const roster=el('roster');roster.replaceChildren()
 for(let i=0;i<6;i++){
  const m=s.heroes[i]
  if(m){card(m,roster);continue}
  const row=document.createElement('div'),detail=document.createElement('span'),name=document.createElement('b')
  const face=surface(64,64);face.className='portrait';portrait(face.getContext('2d'),i,0)
  row.className='card locked';name.textContent='🔒 '+['Goyo','Rosi','Kaiy'][i-3]
  detail.append(name,'Se une más adelante');row.append(face,detail);roster.append(row)
 }
 for(const m of [...s.team,...s.reserve]){
  const row=document.createElement('article')
  const detail=document.createElement('span')
  detail.append(m.n+' · Nv. '+m.lv+(m.lv<50?' · '+m.xp+'/3 victorias':'')+' · ',icon(m.t),types[m.t]+' · '+m.hp+' PV');row.append(detail)
  if(s.team.includes(m))button('A reserva',()=>{s.team.splice(s.team.indexOf(m),1);s.reserve.push(m);book()},false,row)
  else button('Llevar',()=>{s.reserve.splice(s.reserve.indexOf(m),1);join(m);book()},false,row)
  list.append(row)
 }
 if(!el('catalog').open){sound('menu');el('catalog').showModal()}
 refreshFaces()
}
el('catalog').onclose=()=>sync()
el('scene').onclick=()=>{if(timing)tap();else if(mode==='intro')el('actions').firstChild.click()}
el('hit').onclick=tap
el('book').onclick=book;el('save').onclick=save
el('pad').querySelectorAll('button').forEach((b,i)=>{
 b.onclick=e=>{if(i===2)interact();else if(!e?.detail)caminar(i)}
 if(i===2)return
 b.onpointerdown=()=>{caminar(i);sostenida=i}
 b.onpointerup=b.onpointerleave=b.onpointercancel=()=>{sostenida=null}
})
// En el mapa se arrastra para mirar y se toca un lugar para leerlo.
let arrastre=null
const enEscena=e=>{const c=el('scene'),r=c.getBoundingClientRect();return {x:(e.clientX-r.left)*640/r.width,y:(e.clientY-r.top)*416/r.height}}
el('scene').onpointerdown=e=>{if(mode==='viaje'&&!viaje.ida)arrastre={...enEscena(e),cam:{...viaje.cam},lejos:0}}
el('scene').onpointermove=e=>{
 if(!arrastre||mode!=='viaje')return
 const p=enEscena(e),z=lupa(),u=(arrastre.x-p.x)/z,v=(arrastre.y-p.y)/z
 arrastre.lejos=Math.max(arrastre.lejos,Math.hypot(u,v))
 viaje.cam=encuadre({x:arrastre.cam.x+u+320/z,y:arrastre.cam.y+v+190/z});viaje.meta={...viaje.cam}
}
el('scene').onpointerup=el('scene').onpointercancel=e=>{
 const a=arrastre;arrastre=null
 if(!a||mode!=='viaje'||e.type!=='pointerup'||a.lejos>8)return
 const p=enEscena(e),z=lupa(),x=p.x/z+viaje.cam.x,y=p.y/z+viaje.cam.y
 const cerca=paradas.map(q=>[Math.hypot(q.x-x,q.y-14-y),q]).sort((a,b)=>a[0]-b[0])[0]
 if(cerca[0]<44)elegir(cerca[1])
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){transition=null;arrival=null;if(mode==='viaje'&&!viaje.ida)menu('world')}
 if(el('catalog').open||mode==='intro'||e.target?.type==='range'&&e.code!=='Space')return
 const i=['arrowup','arrowleft','e','arrowright','arrowdown','w','a','e','d','s'].indexOf(e.key.toLowerCase())%5
 if(i>=0&&(mode==='world'||mode==='viaje')){
  e.preventDefault()
  if(e.repeat)return
  if(i===2)interact();else{caminar(i);if(mode==='world')sostenida=i}
 }
 if(mode==='timing'&&e.code==='Space'){e.preventDefault();if(!e.repeat)tap()}
})
document.addEventListener('keyup',()=>{sostenida=null})
load()
requestAnimationFrame(frame)
