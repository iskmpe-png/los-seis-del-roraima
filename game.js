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
const map=[
 'tttttttttttttttttttt',
 't......t..gggg....wt',
 't.hh.hh..hh.gg...wwt',
 't.hh.hh..hh.gg..wwwt',
 't.++++++.......www.t',
 't..+o..+......ww..gt',
 't..++++++++++ww..ggt',
 't..+......gg+ww..ggt',
 't..+.gggg.gg+..ggggt',
 't..+.gggg...+++ggggt',
 't....gggg.tt..+....t',
 't..t......gggg+..t.t',
 'tttttttttttttttttttt'];
function box(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
function oval(c,x,y,w,h,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()}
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
// ---- Arte en píxeles (assets/*.png). Si no cargan, se usa el dibujo antiguo.
const ART={}
const CID=['chiguirolo','floripana','patirrosa','brasacora','caimandon','toniluz','manchafuego','frontemonte','silbajito','sayabruma','ruedasusto','lagrimora'],EVO={0:'chiguirrey',1:'araguenon',3:'corollama'}
if(typeof Image!=='undefined'){
 const names=['ayari','chelo','maru','goyo','rosi','kaiy'].flatMap(a=>[a,a+'-batalla','retrato-'+a]).concat(CID.concat(Object.values(EVO)).map(i=>'criatura-'+i),['tiles','porpuesto','fondo-llanos','arbol','palma','arbusto','roca','pozo','casa','escuela','torre','ui-panel','iconos','fuente','jefe-frontemonte','plataforma','casa-g','escuela-g','farol','arbol-fino','arbol-grande','arbol-joven','pino','arbol-s','detalles','acantilado-0','acantilado-1','monte-0','monte-1','fondo-llanos-noche','fondo-tepuy','fondo-torre','efectos','ambiente','portada',
 'casa-g-1','casa-g-2','luz-casa','luz-escuela','luz-halo','objetos-pueblo','puesto','ribera','efectos-g',
 'fondo-torre-0','fondo-torre-1','fondo-torre-2','tiles-t1','tiles-t2','nubes-portada','cascada'])
 names.forEach(k=>{const im=new Image();im.onload=()=>{ART[k]=im;terrainTick=-1};im.src='assets/'+k+'.png'})
}
const tick=n=>Math.floor(now()/n)
function spr(c,im,sx,sy,sw,sh,dx,dy,k=1,flip=false){if(!im)return;c.save();c.imageSmoothingEnabled=false;c.translate(dx,dy);if(flip)c.scale(-1,1);c.drawImage(im,sx,sy,sw,sh,flip?-sw*k:0,0,sw*k,sh*k);c.restore()}
const towerStyle=level=>level>=5?2:level>=3?1:0
const TILE=(c,i,x,y,atlas=ART.tiles)=>spr(c,atlas,i%16*32,Math.floor(i/16)*32,32,32,x,y)
function drawCreature(c,m,x,y,scale,flip,pose){
 const id=nameOf(m)!==species[m.id][0]&&EVO[m.id]||CID[m.id],im=ART['criatura-'+id]
 if(im){
  const k=pose?scale:scale<1?.75:1.5,f=pose?pose.frame:tick(300)%4
  if(!pose)oval(c,x,y+24,18*k,4*k,'#1a113040')
  spr(c,im,f*48,(pose?.row||0)*48,48,48,x-24*k,y+(pose?0:28)-48*k,k,flip)
  return
 }
 const i=m.id,p='#'+species[i][2],ink='#233339',cream='#fff0bb';
 c.save();c.translate(x,pose?y-22*scale:y);c.scale(pose&&!flip?-scale:scale,scale);
 const dot=(a,b,w,h,f=p)=>oval(c,a,b,w,h,f);
 const line=(a,b,d,e,f=ink,w=3)=>{c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()};
 dot(0,22,22,4,'#102e3240');
 if(i===1){
  line(0,21,0,-12,'#784830',9);
  for(let j=0;j<7;j++)dot(14*Math.cos(j),-9+11*Math.sin(j),9,9,j%2?p:'#e89a28');
  dot(0,-7,14,13);
 }else if(i===2||i===3){
  line(-4,3,-4,22);line(3,3,8,21);dot(-4,0,15,9);dot(-8,0,9,5,'#b33750');
  line(7,1,13,-16,p,6);dot(13,-16,7,7);line(18,-15,26,-11);
 }else if(i===10){
  line(-21,-10,20,-10,p,10);line(-16,0,16,0,p,10);line(15,0,28,6);
  for(const a of [-12,12]){dot(a,11,11,11,ink);dot(a,11,6,6,'#efad58');dot(a,11,2,2,ink)}
 }else if(i>=8){
  for(const a of [-12,0,12])dot(a,8,7,12+a/4);
  dot(0,-4,18,19);dot(0,-4,13,12,ink);
  if(i===8){dot(0,-20,22,4,'#ce9142');dot(0,-24,12,5,'#efbb59')}
  if(i===9)for(const a of [-16,16])dot(a,0,5,21,'#513858');
  if(i===11)for(const a of [-6,6])dot(a,3,2,6,'#5acaff');
 }else{
  if(i===5){dot(-18,-6,6,12);dot(-20,5,7,12);dot(18,1,11,4)}
  else{for(const a of [-11,9])dot(a,14,5,8);dot(-15,-4,5,5)}
  dot(-3,4,19,12);dot(9,-5,13,12);
  if(i===4){dot(14,1,15,6);for(let a=-19;a<1;a+=6)dot(a,-7,3,5,'#355d3d')}
  if(i!==5&&i!==4){dot(3,-15,5,5);dot(15,-14,4,5);dot(17,0,8,6,cream);dot(22,-2,3,2,ink)}
  if(i===6)for(let a=-16;a<1;a+=6)dot(a,a%5+4,2,3,ink);
  if(i===7)dot(10,-6,8,7,cream);
 }
 if(i>=8&&i!==10){for(const a of [-6,6])dot(a,-6,2,3,cream)}
 else dot([1,10].includes(i)?4:12,i===2||i===3?-17:-7,2,2,ink);
 if(nameOf(m)!==species[i][0])for(const a of [-7,0,7])dot(a,-23,4,6,'#ffec70');
 c.restore()
}
function person(x,y,rosa,who='ayari',dir=0,blink=false){
 const im=ART[who]
 if(im){
  const moving=who==='ayari'&&mode==='world'&&!motion.matches&&stride&&now()-stride.at<210
  const phase=moving?Math.floor((now()-stride.at)/70):0
  const f=moving?[1,2,3][phase]:0,tilt=moving?(s.steps%2?1:-1):0
  const top=y*32-3-(moving&&phase!==1?1:0)
  ctx.save();ctx.translate(x*32+16,y*32+27);ctx.rotate(.09*tilt)
  oval(ctx,0,0,12,4,'#1a113060');ctx.restore()
  if(moving){
   spr(ctx,im,f*32,dir*32,32,17,x*32+tilt,top)
   spr(ctx,im,f*32,dir*32+17,32,15,x*32,top+17)
  }else spr(ctx,im,0,dir*32,32,32,x*32,top)
  if(blink&&!dir)for(const off of [12,18]){
   box(x*32+off,y*32+8,3,3,'#da8854');box(x*32+off,y*32+10,3,1,ink)
  }
  return
 }
 x=x*32+16;y=y*32+16;
 oval(ctx,x,y+12,12,4,'#32543d66');
 box(x-7,y+6,14,7,'#293e52');box(x-9,y-2,18,12,rosa?'#b43855':'#176587');
 box(x-7,y-10,14,11,'#bd713f');box(x-4,y-6,2,blink?1:3,'#222');box(x+3,y-6,2,blink?1:3,'#222');
 oval(ctx,x,y-10,15,4,'#925531');oval(ctx,x,y-12,13,4,'#ffd678');box(x-7,y-18,14,6,'#f4ba50')
}
function groundArt(){
 const grid=s.zone===0?school:map,H=grid.length,hs=(a,b,k)=>{let v=(a*73856093)^(b*19349663)^(k*83492791);v=(v^(v>>>13))*1274126177;return((v^(v>>>16))>>>0)/4294967295}
 const at=(r,k)=>grid[r]?.[k]
 const fr=tick(450)%4
 grid.forEach((row,r)=>[...row].forEach((ch,k)=>{
  const x=k*32,y=r*32,edge=!r||!k||r===H-1||k===19
  if(!s.zone){
   if(edge){TILE(ctx,8+tick(900)%2,x,y);if(r===H-1&&ART['acantilado-0'])spr(ctx,ART['acantilado-'+(k%2)],0,0,32,32,x,y-14);return}
   TILE(ctx,6+(hs(k,r,2)<.5?0:1),x,y);return
  }
  if(ch==='t'&&edge&&ART['monte-0'])spr(ctx,ART['monte-'+(hs(k,r,5)<.5?0:1)],0,0,32,32,x,y)
  else if(ch==='+'){const m=(at(r-1,k)==='+'?1:0)|(at(r,k+1)==='+'?2:0)|(at(r+1,k)==='+'?4:0)|(at(r,k-1)==='+'?8:0);TILE(ctx,16+m,x,y)}
  else if(ch==='w'){const w=(a,b)=>at(a,b)===undefined||at(a,b)==='w';const m=(w(r-1,k)?1:0)|(w(r,k+1)?2:0)|(w(r+1,k)?4:0)|(w(r,k-1)?8:0);TILE(ctx,32+fr*16+m,x,y)}
  else if(ch==='g')TILE(ctx,4+tick(500)%2,x,y)
  else{const q=hs(k,r,1);TILE(ctx,q<.07?3:Math.floor(q*3),x,y)}
 }))
}
// Una sola lista para la huella de los muebles y su dibujo. Los carteles son decorativos.
const houses=[[48,48,'casa-g'],[144,48,'casa-g-1'],[272,48,'casa-g-2']]
const furniture=[
 [1,2,1],[1,3,1],[1,4,0],[4,3,1],[6,5,5],[8,3,1],[11,3,1],[11,4,0],
 [1,8,2],[2,8,3],[1,9,3],[1,10,0],[2,10,0],[2,6,4],[9,7,4],
 [9,5,8],[12,4,6],[11,5,5],[4,8,6],[7,7,7],[13,10,7]
]
const lamps=[[2,5],[8,7],[12,10]]
const solidFurniture=(x,y)=>furniture.some(([a,b,i])=>i!==7&&b===y&&(a===x||i===8&&a+1===x))
function buildings(){
 const list=s.zone?houses:[[128,34,'escuela-g']]
 for(const [x,y,key] of list){
  const im=ART[key]||ART[s.zone?'casa-g':'escuela-g'],old=ART[s.zone?'casa':'escuela']
  if(im)spr(ctx,im,0,0,im.width,im.height,x,y)
  else if(old)spr(ctx,old,0,0,64,64,x+(s.zone?16:32),64)
  else{
   const w=s.zone?84:116
   box(x+6,76,w,52,'#ffe3a0');box(x+2,57,w+8,24,'#bd5035')
   box(x+w/2,99,15,29,'#774336')
   for(const a of [17,w-10])box(x+a,95,12,13,'#327078')
  }
 }
 if(!s.zone)return
 for(const [a,b,i] of furniture){
  const x=a*32,y=b*32
  if(i===8&&ART.puesto)spr(ctx,ART.puesto,0,0,64,48,x,y-16)
  else if(i!==8&&ART['objetos-pueblo'])spr(ctx,ART['objetos-pueblo'],32*i,0,32,32,x,y)
  else{
   box(x+2,y+12,i===8?60:28,16,i===2||i===3?'#549437':'#986042')
   box(x+2,y+8,i===8?60:28,6,i===8?'#d94438':'#f6bf80')
  }
 }
}
function riverside(){
 const im=ART.ribera
 if(!im)return
 const shore=[[18,1,1],[17,2,2],[18,3,0],[16,3,3],[17,4,4],[15,4,5],[14,5,0],[15,5,6],[13,6,1],[14,7,3],[13,7,4]]
 for(const [x,y,i] of shore){
  const offset=Math.floor(visualSeed(x+y*20)*12)
  spr(ctx,im,i*16,0,16,16,x*32+offset,y*32+3+offset)
 }
 // El recorrido sigue el centro del cauce incluso al doblar.
 const path=[[588,83],[560,108],[528,114],[513,145],[493,151],[475,180],[459,203],[442,232]]
 const t=motion.matches?0:now()/2100%(2*(path.length-1)),back=t>path.length-1
 const u=back?2*(path.length-1)-t:t,i=Math.floor(u),a=path[i],b=path[i+1]||a
 const pos=k=>Math.round(a[k]+(u-i)*(b[k]-a[k]))-8
 spr(ctx,im,112,0,16,16,pos(0),pos(1),1,back)
}
function halo(x,y){
 ctx.save()
 ctx.globalAlpha=(night()?.94:.42)+(motion.matches?0:.05*Math.sin(now()/133+x))
 if(ART['luz-halo'])spr(ctx,ART['luz-halo'],0,0,48,48,x-24,y-24)
 else oval(ctx,x,y,16,16,'#ffbd4d55')
 ctx.restore()
}
function lighting(){
 if(s.zone===2){
  for(let i=3;i<20;i+=5)halo(i*32+16,9)
 }else if(!s.zone){
  if(night())spr(ctx,ART['luz-escuela'],0,0,128,96,128,34)
 }else{
  if(night())for(const [x,y] of houses)spr(ctx,ART['luz-casa'],0,0,96,80,x,y)
  for(const [a,b] of lamps){
   const x=a*32+8,y=b*32
   if(s.x===a&&s.y===b)continue
   halo(x,y+7)
   if(ART.farol)spr(ctx,ART.farol,0,0,16,32,x,y)
   else{box(x+6,y+8,4,24,ink);box(x+3,y+3,10,10,gold)}
  }
 }
}
function objectsArt(){
 const grid=s.zone===0?school:map
 grid.forEach((row,r)=>[...row].forEach((ch,k)=>{
  const edge=!r||!k||r===grid.length-1||k===19
  if(ch==='o')spr(ctx,ART.pozo,0,0,32,32,k*32,r*32)
  if(ch==='t'&&(s.zone||!edge)){const q=(k*7+r*13+(k*r))%5,V=[['arbol-s',32,48],['arbol-fino',32,56],['arbol-grande',48,56],['pino',32,56],['arbol-joven',32,40]][q],im=ART[V[0]]||ART.arbol;im===ART.arbol?spr(ctx,im,0,0,32,48,k*32,r*32+32-48):spr(ctx,im,0,0,V[1],V[2],k*32+16-V[1]/2,r*32+32-V[2]+2)}
  else if(ch==='.'&&ART.detalles&&s.zone){const q=(k*31+r*17+k*r*3)%23;if(q<4)spr(ctx,ART.detalles,((k+r)%8)*16,0,16,16,k*32+8+(q%2)*4,r*32+8)}
 }))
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
  for(let i=0;i<count;i++){
   const p=seeds[i],x=(p.x+t*.083*p.v)%664-12,y=p.y+13*Math.sin(i+t/520)
   if(i%4)box(x,y,3,2,'#fff6baa0')
   else leaf(x,y,i+Math.floor(t/190))
  }
 }else{
  const storm=kind==='Tormenta'
  box(0,0,640,416,storm?'#27215028':'#344e831d')
  ctx.beginPath();ctx.strokeStyle='#c1edffad';ctx.lineWidth=storm?2:1
  for(let i=0;i<count;i++){
   const p=seeds[i],d=t*p.v*(storm?.51:.32),x=(p.x+640-d*.31%640)%640,y=(p.y+d)%446-18
   ctx.moveTo(x,y);ctx.lineTo(x-(storm?6:4),y+(storm?18:12))
   if(i%4===0&&y>180&&y%53<13){
    ctx.moveTo(x-9,y+8);ctx.lineTo(x-4,y+11);ctx.lineTo(x+2,y+7)
   }
  }
  ctx.stroke()
  if(storm&&!motion.matches&&t%7100<130){
   ctx.globalAlpha=1-t%7100/130;box(0,0,640,416,'#fffaff29')
   ctx.strokeStyle=cream;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(420,0);ctx.lineTo(382,55)
   ctx.lineTo(405,51);ctx.lineTo(355,118);ctx.stroke()
  }
 }
 ctx.restore()
}
function daylight(){
 const h=s.clock%18
 ctx.save();ctx.globalCompositeOperation='multiply'
 box(0,0,640,416,night()?'#66569db0':h<2?'#ffe9db22':h>=7?'#ffb3942c':'#fff4d51a')
 ctx.restore()
}
function leaf(x,y,i){
 const f=i&1
 if(ART.ambiente)spr(ctx,ART.ambiente,40+4*f,0,4,4,Math.round(x),Math.round(y),2)
 else{box(x,y,6,3,'#628b43');box(x+f*3,y-2,4,3,'#c8de69')}
}
let grassStep=null,stride=null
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
  if(bird)spr(ctx,ART.ambiente,16+12*f,0,12,8,x,y,2)
  else if(!s.zone)leaf(x,y,f)
  else spr(ctx,ART.ambiente,8*f,0,8,8,x,y,2)
 }
 if(grassStep&&!motion.matches){
  const p=(t-grassStep.at)/380
  if(p>=1||!s.zone)grassStep=null
  else for(let i=0;i<6;i++)leaf(grassStep.x+(i-2.5)*11*p,grassStep.y-65*p*(1-p)*seeds[i].v,i+Math.floor(4*p))
 }
}
const npcIds={Director:'goyo',Cocinera:'rosi',Criandera:'kaiy'}
function npc(a,b,n){
 const t=motion.matches?0:now()+a*713,bob=motion.matches?0:Math.round(Math.sin(t/490))
 const dir=motion.matches||t%5400<3900?0:1+Math.floor(t/5400)%3
 person(a,b+bob/32,true,npcIds[n],dir,!motion.matches&&t%3200<140)
}
// El terreno cambia por fotogramas de las baldosas. Los personajes se pintan aparte.
const terrain=surface(640,416)
let terrainZone=-1,terrainTick=-1
function paintTerrain(){
 if(ART.tiles&&ART.arbol){groundArt();objectsArt()}
 else (s.zone===0?school:map).forEach((row,r)=>[...row].forEach((t,k)=>{
  const x=k*32,y=r*32,n=(r*17+k*13)%19;
  box(x,y,32,32,({'+':'#e6bb78',w:'#419faa',g:'#60a352'})[t]||'#98c868');
  box(x+n,y+7,5,3,t==='+'?'#cc995d':t==='w'?'#89dcd1':'#80b75c');
  if(t==='w')box(x+12,y+23,15,3,'#64c4c6');
  if(t==='g')for(let j=0;j<6;j++){
   const a=x+j%3*10,b=y+Math.floor(j/3)*15;
   box(a+2,b+6,8,8,'#317848');box(a,b+2,3,8,'#327e45');box(a+6,b,3,10,'#c6da57')
  }
  if(t==='t'){box(x+12,y+17,8,15,'#744936');oval(ctx,x+16,y+15,16,15,'#276248');oval(ctx,x+13,y+11,12,10,'#448951');box(x+8,y+5,9,4,'#65a958')}
  if(t==='o'){oval(ctx,x+16,y+16,15,14,'#89775c');oval(ctx,x+16,y+13,11,9,'#285870')}
 }));
 buildings()
 if(!s.zone&&!ART.tiles){
  for(let i=0;i<20;i++)for(const y of [0,416])oval(ctx,i*34,y,42,24+i%3*6,'#fff0cf')
 }
}
function world(){
 const frame=tick(100)
 if(terrainZone!==s.zone||terrainTick!==frame){
  terrainZone=s.zone;terrainTick=frame
  paintTerrain()
  terrain.getContext('2d').drawImage(ctx.canvas,0,0)
 }else ctx.drawImage(terrain,0,0)
 if(s.zone)riverside()
 for(const [a,b,n] of places()){
  const x=a*32,y=b*32
  if(n==='Por puesto'&&ART.porpuesto){const f=tick(220)%4;spr(ctx,ART.porpuesto,f*64,0,64,56,x-16,y-26)}
  else if(n==='Torre'&&ART.torre)spr(ctx,ART.torre,0,0,64,96,x-16,y+32-93)
  else if(n==='Por puesto'){
   oval(ctx,x+16,y+27,29,5,'#46354266')
   for(const k of [-12,44])oval(ctx,x+k,y+6,16,6,'#fff3cf')
   box(x-8,y-7,48,25,'#d94c37');box(x-8,y-9,48,5,'#ffc554')
   for(let j=0;j<3;j++)box(x-5+j*15,y-3,12,10,'#9bdfdb')
   for(const j of [1,30])oval(ctx,x+j,y+18,6,6,'#362433')
  }else if(n==='Torre'){
   box(x-4,y-15,40,47,'#805141');box(x+9,y+8,15,24,'#312439')
   for(let i=0;i<3;i++)box(x-4+i*15,y-24,10,12,'#ba7450')
  }else npc(a,b,n)
 }
}
function nearestPlace(){
 let closest,minimum=3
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
 const target=!s.zone?(!s.briefed?'Director':'Por puesto'):!s.won?'Torre':s.eggs&&!s.hatch?'Criandera':null
 if(!target)return [null,null,s.hatch?'Camine para incubar el huevo':'Explore El Samán']
 const [a,b]=places().find(p=>p[2]===target)
 return [a,b,({Director:'Hable con el director','Por puesto':'Suba al por puesto',Torre:'Entre en la torre',Criandera:'Hable con la criandera'})[target]]
}
function mapHints(){
 const [a,b]=objective()
 if(a!==null){
  const x=a*32+16,y=b*32+19
  const X=Math.max(15,Math.min(625,x)),Y=Math.max(15,Math.min(401,y))
  ctx.save();ctx.translate(X,Y)
  if(x===X&&y===Y){
   const radius=19+(motion.matches?0:2*Math.sin(now()/380))
   for(const [color,width] of [[ink,5],[gold,3]]){
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.ellipse(0,5,radius,10,0,0,2*Math.PI);ctx.stroke()
   }
  }else{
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
 const half=tagWidth(name)/2,center=u*32+16
 const top=v*32-(name==='Torre'?72:name==='Por puesto'?37:14)
 const actors=[[s.x,s.y],...places().filter(p=>npcIds[p[2]])]
 for(let y=top;y>=26;y-=8){
  for(const shift of [0,24,-24,48,-48,72,-72,96,-96]){
   const x=Math.max(half+3,Math.min(637-half,center+shift))
   if(actors.some(([a,b])=>Math.abs(a*32+16-x)<half+18&&y+7>b*32-6&&y-24<b*32+31))continue
   if(!s.zone&&name==='Cocinera'&&x-half<218&&y>34)continue
   return [x,y]
  }
 }
 return [center,26]
}
const school=map.map((row,y)=>[...row].map((c,x)=>{
 if(y>=2&&y<=3&&x>=4&&x<=7)return 'h'
 return 'hwg'.includes(c)?'.':c
}).join(''))
const pick=n=>Math.floor(Math.random()*n), dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)
const weather=['Sequía','Lluvia','Neblina','Brisa','Tormenta']
;[1,5,3,0,5,4,0,5,2,2,4,1].forEach((t,i)=>species[i][1]=t)
const pet=id=>({...create(id,2),n:species[id][0],t:species[id][1],max:28})
const fresh=()=>({zone:0,x:7,y:6,clock:0,eggs:0,hatch:0,team:[pet(0),pet(1)],reserve:[],
 heroes:['Ayari','Chelo','Maru'].map((n,i)=>({n,t:[4,0,3][i],hp:64,max:64,back:i===2}))})
let s=fresh(),mode='intro',msg='',timing=null,dialogue=null
function pages(text){
 const result=[]
 for(const word of text.trim().split(/\s+/)){
  if(!result.length||result.at(-1).length+word.length>=84)result.push(word)
  else result[result.length-1]+=' '+word
 }
 return result
}
function say(text){
 dialogue={lines:pages(text),at:now(),full:false}
}
function spoken(){
 const line=dialogue.lines[0]
 return motion.matches||dialogue.full?line:line.slice(0,Math.floor((now()-dialogue.at)*.038))
}
function nextLine(){
 if(spoken()!==dialogue.lines[0])dialogue.full=true
 else if(dialogue.lines.length>1){
  dialogue.lines.shift();dialogue.at=now();dialogue.full=false
 }else{dialogue=null;msg=''}
 sync()
}
const locations=[[[3,5,'Director'],[7,4,'Cocinera'],[11,5,'Criandera'],[14,6,'Por puesto']],
 [[3,5,'Cocinera'],[7,4,'Criandera'],[5,7,'Por puesto'],[14,9,'Torre']]]
const places=()=>locations[s.zone===0?0:1]
const near=()=>places().find(([x,y])=>dist(s,{x,y})<=1)
const allies=()=>[...s.heroes,...s.team], live=a=>a.filter(m=>m.hp>0)
const sky=()=>Math.floor(s.clock/3)%5, night=()=>Math.floor(s.clock/9)%2
const narrow=()=>el('scene').clientWidth>0&&el('scene').clientWidth<510
function tagWidth(n,icon=false){
 const scale=narrow()?2.5:2
 const px=font?.glyph&&ART.fuente?6*scale:Math.ceil(7.5*scale)
 return n.length*px+16+(icon?20:0)
}
function tag(n,x,y,t){
 const icon=t!==undefined&&ART.iconos,large=narrow(),scale=large?2.5:2
 const w=tagWidth(n,icon),h=large?28:23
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
 Object.assign(s,{zone:2,x:1,y:6,level,rows:rows.map(r=>r.join('')),egg:true,
 mobs:level===5?[{x:17,y:6,id:7,boss:true}]:[6,14].map(x=>({x,y:1+pick(11),id:pick(12)}))})
 if(level===3)s.power=true
 msg=level===3?'¡Aprendió Relámpago del Catatumbo! Cuidado con los panas.':'Busque la escalera dorada a la derecha. Cada paso mueve a los guardianes.'
}
function tower(){
 const atlas=ART['tiles-t'+towerStyle(s.level)]||ART.tiles
 s.rows.forEach((r,j)=>[...r].forEach((t,i)=>{
  const x=i*32,y=j*32
  if(atlas){TILE(ctx,t==='#'?12:10+(i+j)%2,x,y,atlas);if(t==='#'&&!j&&i%5===3)TILE(ctx,13+tick(250)%2,x,y,atlas);return}
  box(x,y,32,32,t==='#'?'#39283a':'#905844')
  box(x+1,y+1,30,26,t==='#'?'#604052':(i+j)%2?'#b97852':'#b16e4b')
  if(t==='#')box(x+3,y+3,26,3,'#856070')
 }))
 for(let i=0;i<5;i++)box(576+i*3,220-i*6,32-i*6,5,'#ffdb79')
 if(s.egg){oval(ctx,112,208,11,15,'#fff1c1');oval(ctx,112,211,6,5,'#47a9a0')}
 for(const m of s.mobs)drawCreature(ctx,m,m.x*32+16,m.y*32+16,m.boss?1.2:.62)
}
function restore(){for(const m of [...allies(),...s.reserve])m.hp=m.max}
function village(){Object.assign(s,{zone:1,x:6,y:7,mobs:[],fight:null});stride=grassStep=null}
function interact(){
 if(mode!=='world')return
 if(dialogue){nextLine();return}
 if(victory){
  victory=null
  if(s.zone===2&&(s.x!==18||s.y!==6)){sync();return}
 }
 const speaker=s.zone!==2&&near()?.[2]
 if(s.zone===2){
  if(s.x!==18||s.y!==6)return
  if(s.level<5)floor(s.level+1)
  else if(s.mobs.length)msg='El guardián custodia la salida.'
  else{village();s.won=true;msg='¡Torre superada! Una nota de Aurora dice «Sigan la neblina hacia los Andes». Fin de la demo. Puede seguir explorando.'}
 }else switch(speaker){
  case 'Director':s.briefed=true;msg='Los otros tres siguen otra pista. Tomen el por puesto a El Samán y sigan el camino hasta la torre. Busquen a Doña Aurora en el quinto piso.';break
  case 'Cocinera':restore();msg='¡Salud al máximo! La arepa va por la casa.';break
  case 'Criandera':
   if(s.hatch)msg='Ya hay un huevo calentito.'
   else if(s.eggs){s.eggs--;s.hatch=12;msg='En doce pasos sale del cascarón.'}
   else msg='Tráigame un Huevo de Espíritu de la torre.';break
  case 'Por puesto':
   if(s.zone){s.zone=0;s.x=13;s.y=6;msg='De vuelta entre las nubes.'}
   else{village();msg='Pueblo de El Samán. Busque criaturas en la hierba o siga el camino hasta la torre.'}break
  case 'Torre':floor(1);break
  default:msg='Acérquese a una persona o al por puesto.'
 }
 if(npcIds[speaker])say(msg)
 sync()
}
function join(m){
 if(s.team.length===2)s.reserve.push(s.team.pop())
 s.team.push(m)
}
const walkable=(x,y)=>s.zone===2?s.rows[y]?.[x]==='.':'.g+'.includes((s.zone?map:school)[y]?.[x])&&!places().some(p=>p[0]===x&&p[1]===y)&&(!s.zone||!solidFurniture(x,y))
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
function step(a,b){
 if(mode!=='world'||!walkable(s.x+a,s.y+b))return
 victory=null;dialogue=null
 stride={at:now(),x:s.x*32+16,y:s.y*32+26};sound('step')
 s.x+=a;s.y+=b;msg='';s.dir=b>0?0:b<0?3:a<0?1:2;s.steps=(s.steps||0)+1
 if(s.hatch && --s.hatch===0){const m=pet(pick(12));join(m);msg='¡Nació '+m.n+' y se unió al equipo!'}
 if(s.zone===2){
  if(s.egg&&s.x===3&&s.y===6){s.egg=false;s.eggs++;msg+=' Huevo de Espíritu recogido.'}
  pursue()
 }else if(s.zone&&map[s.y][s.x]==='g'){
  grassStep={x:s.x*32+13,y:s.y*32+23,at:now()}
  if(!pick(4))start({id:pick(12)})
 }
 if(!s.fight)sync()
}
// La presentación no forma parte del guardado ni consume turnos.
const FRAME=120,CAST=4*FRAME,BATTLE_SCALE=2
const poses=new WeakMap(),hits=[]
let arrival=null,victory=null,transition=null
function animate(m,row,at=now()){
 const state=poseOf(m,at)
 state.row=row;state.since=at;state.frame=0
}
function poseOf(m,t=now()){
 let state=poses.get(m)
 if(!state){state={row:0,frame:0,since:0,happy:-Infinity};poses.set(m,state)}
 if(state.row&&t-state.since>=CAST){
  state.row=0;state.since=0
 }
 state.frame=Math.max(0,Math.floor((t-state.since)/(state.row?FRAME:260)))%4
 return state
}
function expression(m,t=now()){
 if(victory)return 1
 const pose=poseOf(m,t)
 if(pose.row===2)return 2
 if(m.hp<m.max*.3)return 3
 return pose.row===3||t-pose.happy<780?1:0
}
// Las coordenadas de los pies sirven también de referencia para impactos y rótulos.
const heroX=m=>96+s.heroes.indexOf(m)*112-(m.back?26:0),heroY=i=>171+i*42
const petX=i=>107+i*147,petY=394,foeX=502,foeY=i=>169+i*192
function impact(m,dmg,t,critical=false){
 const at=now()
 animate(m,2,at)
 if(hits.length===MAX_HITS)hits.shift()
 const hero=s.heroes.indexOf(m),pet=s.team.indexOf(m)
 const x=hero>=0?heroX(m):pet>=0?petX(pet):foeX
 const feet=hero>=0?heroY(hero):pet>=0?petY:foeY(s.fight.foes.indexOf(m))
 hits.push({x,y:feet-(m.boss?70:48),at,t,critical,strong:dmg>=20,text:'-'+dmg})
}
function start(m){
 victory=null;dialogue=null;stride=null;hits.length=0;grassStep=null
 for(const ally of allies())poses.delete(ally)
 const boss=!!m.boss, hp=boss?190:s.zone===2?40+s.level*4:34
 const enemy={...pet(m.id),hp,max:hp,boss}
 if(boss)enemy.n='Raíz Ancestral'
 const foes=[enemy]
 if(boss||!pick(2))foes.push(pet(pick(12)))
 s.fight={foes,turn:0,log:foes.map(m=>m.n+' · '+types[m.t]).join(' / '),source:m.x===undefined?null:{x:m.x,y:m.y}}
 arrival={at:now(),title:'¡Aparece '+enemy.n+'!'}
 advance()
}
function strike(a,b,power,t=a.t,critical=false){
 const dmg=Math.round(power*(sky()===t?1.5:1)*(night()&&t===2?1.3:1)*((t+1)%6===b.t?1.5:1))
 b.hp=Math.max(0,b.hp-dmg)
 if(s.fight){
  sound('hit',t);animate(a,1);poseOf(a).happy=now()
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
 if(!live(s.heroes).length){village();restore();msg='La cocinera los rescató. ¡A comer y volver!';sound('loss');sync('world');return true}
 if(live(f.foes).length)return false
 if(f.source)s.mobs=s.mobs.filter(m=>dist(m,f.source)>0)
 const xp=s.team.filter(m=>m.lv<50).length
 victory={at:now(),fight:f,xp,caught:f.caught||[]}
 arrival=null
 msg=f.log+' ¡Victoria! +8 de salud. +'+xp+' EXP en total.'+(f.caught?' Captura: '+f.caught.join(', ')+'.':'')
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
   f.log+=' '+a.n+' → '+b.n+' −'+strike(a,b,(a.boss?30:14)*(good ? 0.4 : 1))+'.'
  }
  f.turn=0;s.clock++;advance()
 })
}
const actor=()=>s.heroes[s.fight.turn]
function attack(t,special=false){
 const f=s.fight,a=actor()
 if(t===undefined&&a.back)return
 timed('Ataque',good=>{
  const targets=live(f.foes).slice(0,a.back||special?2:1)
  f.log=a.n+(good?' ¡Justo!':'')+' '+targets.map(b=>b.n+' −'+strike(a,b,(special?65:t===undefined?14:11)*(good?1.6:1),t,good)).join(', ')
  if(special){
   for(const m of allies())if(m.hp){
    m.hp=Math.max(0,m.hp-12);impact(m,12,4)
   }
   animate(a,1);f.log+=' Grupo −12.'
  }
  f.turn++;s.clock++;advance()
 })
}
function chance(){const m=live(s.fight.foes)[0];return Math.min(100,Math.round(45+70*(1-m.hp/m.max)))}
function capture(){
 const f=s.fight,m=live(f.foes)[0]
 if(m.boss)return
 animate(actor(),1)
 if(pick(100)<chance()){
  poseOf(actor()).happy=now()
  join(pet(m.id));m.hp=0
  f.caught??=[];f.caught.push(m.n);f.log='¡'+m.n+' se unió al equipo!'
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
function combatant(m,x,feet,hero,ally,t){
 const pose=poseOf(m,t),k=BATTLE_SCALE,active=!victory&&m===actor()
 if(!m.hp&&pose.row!==2&&pose.row!==3)return
 if(active)oval(ctx,x,feet-4,54,14,gold)
 if(ART.plataforma)spr(ctx,ART.plataforma,0,0,48,16,x-48,feet-21,k)
 else oval(ctx,x,feet-5,46,10,'#29193470')
 if(hero>=0){
  const im=ART[heroIds[hero]+'-batalla']
  if(im)spr(ctx,im,pose.frame*32,pose.row*40,32,40,x-32,feet-80,k)
  else{
   ctx.save();ctx.translate(x-32,feet-60);ctx.scale(k,k)
   person(0,0,hero===2,heroIds[hero]);ctx.restore()
  }
 }else if(m.boss&&ART['jefe-frontemonte']){
  spr(ctx,ART['jefe-frontemonte'],pose.frame*64,0,64,64,x-64,feet-128,k)
 }else drawCreature(ctx,m,x,feet,k,ally,pose)
}
function particles(hit,p){
 const {x,y,t}=hit
 ctx.save();ctx.globalAlpha=1-p;ctx.lineWidth=3;ctx.strokeStyle=colors[t];ctx.beginPath()
 const count=hit.strong||hit.critical?SPARKS:10
 for(let i=0;i<count;i++){
  const a=i*2.4,r=(16+54*p)*seeds[i].v
  const dx=Math.cos(a)*r,dy=Math.sin(a)*r,X=x+dx,Y=y+dy
  switch(t){
   case 0:box(X,Y+18*p*p,5,5,i%2?gold:colors[t]);box(X+2,Y-4+18*p*p,2,9,cream);break
   case 1:ctx.moveTo(X,Y-14+30*p*p);ctx.lineTo(X-4,Y+30*p*p);break
   case 2:oval(ctx,X,Y*.75+y*.25-20*p,18,8,'#eadeff75');break
   case 3:ctx.moveTo(x+r*Math.cos(a+p*5),y+r*Math.sin(a+p*5))
    ctx.arc(x,y,r,a+p*5,a+p*5+.35);break
   case 4:ctx.moveTo(X,Y);ctx.lineTo(X-8,Y+12);ctx.lineTo(X+1,Y+10);ctx.lineTo(X-6,Y+23);break
   case 5:leaf(X,Y+18*p,i+Math.floor(p*5));break
  }
 }
 ctx.stroke();ctx.restore()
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
  else if(ART.efectos)spr(ctx,ART.efectos,Math.floor(p*4)*32,hit.t*32,32,32,hit.x-48,hit.y-48,3)
  particles(hit,p)
 }
 if(flash>0){ctx.save();ctx.globalAlpha=.35*flash;box(0,0,640,416,flashColor);ctx.restore()}
 for(let i=0;i<hits.length;i++){
  const hit=hits[i],p=(t-hit.at)/850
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
 box(x,175,640,54,'#22182efa');box(x,176,640,3,gold);box(x,225,640,3,gold)
 pixelText(arrival.title,x+320,214,{color:gold,escala:2,align:'center',sombra:true})
}
function battle(){
 const t=now(),fight=s.fight||victory.fight
 ctx.save()
 if(!motion.matches&&hits.some(h=>h.strong&&t-h.at<160)){
  ctx.translate(tick(28)%2?3:-3,tick(40)%2?2:-2)
 }
 const fk=s.zone===2?'fondo-torre-'+towerStyle(s.level):!s.zone?'fondo-tepuy':night()?'fondo-llanos-noche':'fondo-llanos'
 const bg=ART[fk]||(s.zone===2?ART['fondo-torre']:ART['fondo-llanos'])
 if(bg)spr(ctx,bg,0,0,320,208,0,0,2)
 else{
 box(0,0,640,416,night()?'#503d63':'#ffb76a')
 oval(ctx,510,96,48,48,'#fff1c0')
 for(let i=0;i<12;i++)oval(ctx,i*62,169,78,32+i%4*9,'#757948')
 box(0,173,640,243,'#c98a50')
 for(let i=0;i<70;i++)box(i*91%635,183+i*43%220,13,3,'#da9e60')}
 if(night()&&!(bg&&bg===ART['fondo-llanos-noche']))box(0,0,640,416,'#1b103a70')
 if(s.zone!==2)drawWeather(ctx)
 for(let i=0;i<s.heroes.length;i++){
  const m=s.heroes[i],x=heroX(m),y=heroY(i)
  combatant(m,x,y,i,true,t)
  if(m.hp&&!narrow()&&m.n.length<=6)tag(m.n,x,y+28)
 }
 for(let i=0;i<s.team.length;i++)combatant(s.team[i],petX(i),petY,-1,true,t)
 for(let i=0;i<fight.foes.length;i++){
  const m=fight.foes[i],y=foeY(i)
  if(!m.hp&&poseOf(m,t).row!==2)continue
  combatant(m,foeX,y,-1,false,t)
  if(!narrow())tag(types[m.t],foeX,y-(m.boss?140:106),m.t)
  tag(narrow()?(m.boss?'Raíz':m.n)+' '+m.hp:m.n+' · '+m.hp,foeX,y+25,narrow()?m.t:undefined)
  box(foeX-72,y+32,144,10,ink);box(foeX-70,y+34,Math.round(140*m.hp/m.max),6,hpColor(m))
 }
 ctx.restore()
 effects(t);announce(t)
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
 let next='intro'
 try{
  const data=JSON.parse(localStorage.getItem(key))
  if(data){
   for(const m of [...data.team,...data.reserve]){
    m.lv??=2;m.xp??=0
   }
   s=data;msg='¡De vuelta!';next=s.fight?'fight':'world'
   // Una partida antigua puede situar a Ayari donde ahora hay mobiliario.
   if(s.zone!==2&&!walkable(s.x,s.y)){
    const cells=[]
    for(let y=1;y<12;y++)for(let x=1;x<19;x++)if(walkable(x,y))cells.push({x,y})
    Object.assign(s,cells.sort((a,b)=>dist(s,a)-dist(s,b))[0])
   }
  }
 }catch{notice('No se pudo cargar la partida.')}
 timing=dialogue=victory=arrival=stride=grassStep=null;hits.length=0
 previousZone=null;wasFighting=false;lastSave=now()
 sync(next)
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
function portrait(c,i,face,x=0,y=0){
 const id=heroIds[i],im=ART['retrato-'+id]
 if(im)spr(c,im,face*64,0,64,64,x,y,.75)
 else if(ART[id])spr(c,ART[id],4,0,24,24,x,y,2)
 else{
  c.fillStyle='#be774e';c.fillRect(x+10,y+12,28,30)
  c.fillStyle=gold;c.fillRect(x+4,y+9,40,8);c.fillRect(x+12,y+3,24,8)
  c.fillStyle=ink;c.fillRect(x+16,y+22,4,5);c.fillRect(x+28,y+22,4,5)
  c.fillRect(x+20,y+33,8,face===2?6:2)
 }
}
function faceCanvas(m){
 const c=surface(48,48),i=s.heroes.indexOf(m)
 c.className='portrait';c.setAttribute('aria-hidden','true')
 faces.push({c:c.getContext('2d'),m,i});return c
}
function refreshFaces(){
 const t=now()
 for(const f of faces){
  const id=heroIds[f.i],img=ART['retrato-'+id]||ART[id],face=expression(f.m,t)
  if(face!==f.last||img!==f.img){
   f.c.clearRect(0,0,48,48);portrait(f.c,f.i,face);f.last=face;f.img=img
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
  const c=surface(48,48);c.className='portrait';c.setAttribute('aria-hidden','true')
  drawCreature(c.getContext('2d'),m,24,17,.75,true);div.append(c)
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
  for(const hero of s.heroes)animate(hero,3,v.at+(motion.matches?0:CAST))
  v.celebrating=true
 }
 box(0,0,640,416,'#130e21a6')
 box(50,46,540,324,gold);box(54,50,532,316,ink);box(60,56,520,304,'#3b2d49')
 pixelText('¡Victoria!',320,112,{escala:4,color:gold,align:'center',sombra:true})
 for(let i=0;i<s.heroes.length;i++){
  const m=s.heroes[i],x=158+i*162,pose=poseOf(m,t)
  box(x-26,129,52,52,gold);box(x-24,131,48,48,ink);portrait(ctx,i,1,x-24,131)
  pixelText(m.n,x,205,{align:'center',escala:1.5})
  const im=ART[heroIds[i]+'-batalla']
  if(im)spr(ctx,im,pose.frame*32,pose.row*40,32,40,x-32,204,BATTLE_SCALE)
 }
 pixelText('+'+v.xp+' EXP en total  ·  +8 de salud',320,314,{escala:2,align:'center',color:gold})
 pixelText(v.caught.length?'Captura: '+v.caught.join(', '):'¡El equipo sigue adelante!',320,341,{escala:1.5,align:'center'})
}
function cover(){
 const t=motion.matches?0:now()
 if(ART.portada){
  spr(ctx,ART.portada,0,0,640,416,0,0)
  spr(ctx,ART.cascada,Math.floor(t/150)%4*8,0,8,220,268,80)
  const offset=Math.floor(t/82)%640
  for(const x of [offset-640,offset])spr(ctx,ART['nubes-portada'],0,0,640,64,x,16)
 }
 else{
  if(ART['fondo-llanos'])spr(ctx,ART['fondo-llanos'],0,0,320,208,0,0,2)
  else{
   box(0,0,640,416,'#785471');box(0,110,640,306,'#ed9068');oval(ctx,320,210,76,76,'#ffde98')
   for(let i=0;i<12;i++)oval(ctx,i*64,310,88,68+i%3*20,'#514058')
   box(0,300,640,116,'#322943')
  }
  for(let i=0;i<6;i++)spr(ctx,ART[heroIds[i]],0,0,32,32,72+i*80,218+(i%3)*8,3)
 }
 box(0,0,640,116,'#20162d9c')
 const title=color=>pixelText('LOS SEIS DEL RORAIMA',320,68,{escala:font?.glyph&&ART.fuente?4:3,color,align:'center',sombra:color===gold})
 title(gold)
 if(!motion.matches){
  const x=t%6200*.19-65
  for(const [w,alpha] of [[100,.22],[58,.35],[24,.55]]){
   ctx.save();ctx.globalAlpha=alpha;ctx.beginPath();ctx.rect(x-w/2,20,w,56);ctx.clip();title('#fffce7');ctx.restore()
  }
 }
 pixelText('El cielo se apaga',320,101,{escala:2,align:'center',sombra:true})
 box(195,173,250,42,'#21152eef');box(199,213,242,2,'#be8758')
 ctx.save();ctx.globalAlpha=motion.matches?1:.8+.2*Math.sin(now()/420)
 pixelText('Pulse Comenzar',320,205,{escala:2,align:'center',color:gold,sombra:true});ctx.restore()
}
function paintWorld(){
 if(s.fight)return
 if(s.zone===2)tower();else world()
 dust()
 oval(ctx,s.x*32+16,s.y*32+27,17,6,'#ffe682');person(s.x,s.y,false,'ayari',s.dir||0)
 if(s.zone!==2)ambient()
 daylight();drawWeather(ctx);lighting();mapHints()
}
const previous=surface(640,416)
let sceneKey=null
function changeScene(){
 const next=mode==='intro'?'intro':s.fight||victory?'battle':s.zone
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
 else if(s.fight||victory)battle()
 else paintWorld()
 drawTransition()
 if(timing?.ctx)meter(timing.ctx)
 refreshFaces()
}
function update(){
 if(dialogue&&mode==='world'){
  const text=spoken()
  if(el('msg').textContent!==text)el('msg').textContent=text
 }
 if(noticeUntil&&now()>=noticeUntil){el('status').textContent='';noticeUntil=0}
 if(mode==='world'&&!victory&&now()-lastSave>=60000)save()
 music()
}
function frame(){
 update();paint();requestAnimationFrame(frame)
}
function sync(next=mode){
 mode=next
 const zone=s.zone===2?'torre-'+s.level:s.zone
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
 const intro=mode==='intro',worldMode=mode==='world'
 el('objective').hidden=!worldMode||!!victory
 el('objective').textContent=worldMode?('◆ '+objective()[2]):''
 el('party').hidden=intro
 el('title').className=intro?'intro':''
 el('pad').style.display=worldMode&&!victory?'grid':'none'
 el('book').disabled=!worldMode||!!victory;el('save').disabled=!worldMode&&mode!=='fight'
 el('tools').hidden=intro;el('turn').hidden=!s.fight||!actor()
 el('help').textContent=victory?'E o Continuar para volver al mapa.':worldMode?'Flechas o WASD para caminar · E o ✓ para hablar':timing?'Toque la escena o pulse Espacio en la franja dorada.':'Cada elemento vence al siguiente en el ciclo.'
 changeScene()
 if(!intro)for(const m of allies())card(m)
 if(s.fight&&actor()){
  const m=actor(),name=document.createElement('b'),detail=document.createElement('span')
  name.textContent=m.n;detail.append(name,icon(m.t),types[m.t]+' · '+m.hp+'/'+m.max)
  el('turn').append(faceCanvas(m),detail)
 }
 paint()
 const place=['Escuela del Roraima','Los Llanos · El Samán','Torre del Samán · '+s.level+'/5'][s.zone]
 el('title').textContent=intro?'Los seis aprendices':place+' · '+(night()?'Noche':'Día')+' · '+weather[sky()]
 const info=el('msg')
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
 if(worldMode){
  const stairs=s.zone===2&&s.x===18&&s.y===6
  info.textContent=(msg|| (s.zone===2?'Huevo blanco · Escalera dorada al este':'Use las flechas y pulse ✓ al lado de alguien.'))+' · Huevos '+s.eggs+(s.hatch?' · Nace en '+s.hatch+' pasos':'')
  if(dialogue){
   info.textContent=spoken()
   button('Continuar ✓',interact)
  }else if(victory)button('Continuar',()=>{victory=null;sync()})
  else if(s.zone!==2)button(near()?.[2]||'Hablar ✓',interact,!near())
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
  const face=surface(48,48);face.className='portrait';portrait(face.getContext('2d'),i,0)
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
el('pad').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>i===2?interact():step(...dirs[i]))
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){transition=null;arrival=null}
 if(el('catalog').open||mode==='intro'||e.target?.type==='range'&&e.code!=='Space')return
 const i=['arrowup','arrowleft','e','arrowright','arrowdown','w','a','e','d','s'].indexOf(e.key.toLowerCase())%5
 if(i>=0&&mode==='world'){e.preventDefault();if(i===2){if(!e.repeat)interact()}else step(...dirs[i])}
 if(mode==='timing'&&e.code==='Space'){e.preventDefault();if(!e.repeat)tap()}
})
load()
requestAnimationFrame(frame)

