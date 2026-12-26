'use strict';
const el=id=>document.getElementById(id), ctx=el('scene').getContext('2d');
const key='roraima.v1'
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
const ink='#20182e',cream='#fff4d6',gold='#ffda80'
const colors=['#ff9956','#78daff','#e1caff','#89f4dd','#ffe571','#b7ed69']
function surface(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
let font=null
const tints=new Map()
// El alojamiento gratuito rechaza a veces una petición suelta: se reintenta a los 0,5, 1, 2, 4 y 8 segundos.
const reintentar=(n,f)=>{if(n<5&&typeof setTimeout==='function')setTimeout(f,500*2**n)}
function cargarLetra(n=0){
 fetch('assets/fuente.json'+(n?'?r='+n:'')).then(r=>r.ok?r.json():Promise.reject()).then(data=>{
  if(data?.cell?.[0]===8&&data.cell[1]===10&&typeof data.chars==='string')font=data
 }).catch(()=>reintentar(n,()=>cargarLetra(n+1)))
}
if(typeof fetch==='function')cargarLetra()
function tintedFont(color){
 if(tints.has(color))return tints.get(color)
 const im=ART.fuente,c=surface(im.width,im.height),g=c.getContext('2d')
 g.drawImage(im,0,0);g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,c.width,c.height)
 tints.set(color,c);return c
}
// Coordenadas en la línea base. Se conservan las letras que falten en la hoja.
function pixelText(texto,x,y,{color=cream,escala=2,align='left',sombra=false}={}){
 texto=String(texto);const sheet=font&&ART.fuente,w=(sheet&&font.glyph?font.glyph[0]+1:8)*escala,h=10*escala
 if(sheet&&font.mayusculas)texto=texto.toUpperCase()
 ctx.save();ctx.imageSmoothingEnabled=false
 if(!sheet){
  ctx.font='bold '+Math.round(escala*11)+'px system-ui';ctx.textAlign=align
  if(sombra){ctx.fillStyle=ink;ctx.fillText(texto,x+2,y+2)}
  ctx.fillStyle=color;ctx.fillText(texto,x,y);ctx.restore();return
 }
 const letras=[...texto]
 x=Math.round(x-w*letras.length*(align==='center'?.5:align==='right'?1:0));y=Math.round(y-h)
 for(let pass=sombra?1:0;pass>=0;pass--){
  const tint=pass?ink:color,im=tintedFont(tint),dy=y+pass*2
  for(let i=0;i<letras.length;i++){
   const ch=letras[i],idx=font.chars.indexOf(ch),dx=x+i*w+pass*2
   if(ch===' ')continue
   if(idx>=0)ctx.drawImage(im,idx%16*8,(idx>>4)*10,8,10,dx,dy,8*escala,h)
   else{ctx.fillStyle=tint;ctx.font='bold '+h+'px monospace';ctx.fillText(ch,dx,dy+h,w)}
  }
 }
 ctx.restore()
}
function label(s,x,y,size=16,color=cream){pixelText(s,x,y,{color,escala:size/10,sombra:true})}
// ---- Arte en píxeles (assets/*.png; medidas en arte/CONTRATO.md). La carga vive en mundo.js. Si algo no llega, queda un dibujo sencillo.
// Lo imprescindible primero; el resto llega con cada lugar.
pide('portada-roraima','fuente','portada-roraima-anim','iconos','luz-halo','ambiente','porpuesto','bus-mapa','cofre','inicio-fondo',
 ...['ayari','yaco'].flatMap(i=>['lucha-'+i+'-1','anda-'+i,'cara-'+i]),...heroIds.slice(1,3).flatMap(i=>['anda-'+i,'cara-'+i]),'efectos-g','iconos-6',
 'marcos',...['ayari','yaco',...heroIds.slice(1,3)].flatMap(i=>['pasos-'+i,'habla-'+i,'enfado-'+i]),'mapa-venezuela')
// Quien encabeza el grupo es la muchacha o el muchacho que se eligió al empezar.
const heroe=i=>i?heroIds[i]:s.lider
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
function silueta(im,color='#a9c4ff'){
 if(!im||typeof OffscreenCanvas==='undefined')return null
 if(!siluetas.has(color))siluetas.set(color,new WeakMap())
 const hechas=siluetas.get(color)
 if(!hechas.has(im)){
  const c=new OffscreenCanvas(im.width,im.height),g=c.getContext('2d')
  g.drawImage(im,0,0);g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,im.width,im.height);hechas.set(im,c)
 }
 return hechas.get(im)
}
// Tras una derrota la escena sigue siendo la del combate aunque el grupo ya esté en el hospital.
const escena=()=>victory?.lugar||{lugar:plano().tipo==='interior'?aqui():s.lugar,hora:hora()}
const mitica=()=>LUGARES[escena().lugar].tipo==='mitico'
const CALLES=['escuela','saman','caracas','valencia','barquisimeto','maracaibo','andes','amazonas','coro','barinas','porlamar','costa','quibor','carora','cabimas','bocono','elorza','tucupita','caripe','delta','orinoco']
const claveFondo=({lugar,hora})=>{const l=LUGARES[lugar];return l.terror?'paisaje-terror-'+l.terror.id:CALLES.includes(lugar)?'calle-'+lugar+'-'+hora:'paisaje-'+(l.tipo==='mitico'?'mito-'+l.mito:(l.paisaje||'llanos')+'-'+hora)}
// Si atardece o anochece en pleno combate, el cielo nuevo entra poco a poco sobre el anterior.
let cielo=null
const CIELO=2200
function fondo(){
 const e=escena(),t=now(),nuevo=claveFondo(e),pinta=k=>{const im=arte(k),anim=arte(k+'-anim');if(!im)return false;spr(ctx,im,0,0,320,208,0,0,2);if(anim)spr(ctx,anim,cuadro(210)*320,0,320,208,0,0,2);return true}
 if(cielo?.lugar!==e.lugar||t-cielo.visto>1500||motion.matches)cielo={lugar:e.lugar,k:nuevo,hora:e.hora}
 else if(cielo.k!==nuevo&&arte(nuevo))cielo={lugar:e.lugar,k:nuevo,hora:e.hora,antes:cielo.k,horaAntes:cielo.hora,at:t}
 cielo.visto=t
 const p=cielo.antes?(t-cielo.at)/CIELO:1
 if(p>=1){cielo.antes=null;return pinta(cielo.k)}
 pinta(cielo.antes);ctx.save();ctx.globalAlpha=Math.round(p*12)/12;pinta(cielo.k);ctx.restore()
 return true
}
function conLuz(dibujo){
 const h=escena().hora
 tinte=mitica()?null:cielo?.antes?mezclar(tintes[cielo.horaAntes]||'#ffffff',tintes[h]||'#ffffff',Math.round(5*Math.min(1,(now()-cielo.at)/CIELO))/5):tintes[h]
 try{dibujo()}finally{tinte=null}
}
function spr(c,im,sx,sy,sw,sh,dx,dy,k=1,flip=false){if(!im)return;im=tenida(im);c.save();c.imageSmoothingEnabled=false;c.translate(dx,dy);if(flip)c.scale(-1,1);c.drawImage(im,sx,sy,sw,sh,flip?-sw*k:0,0,sw*k,sh*k);c.restore()}
const especie=m=>m.esp||(m.jefe?arteMito(m.jefe):nameOf(m)!==species[m.id][0]&&EVO[m.id]||CID[m.id])
// Silueta de respaldo mientras carga una criatura. (x,y) son los pies.
function mancha(c,m,x,y,r){
 const p='#'+species[m.id][2]
 oval(c,x,y-r,r,r,ink);oval(c,x,y-r,r-2,r-2,p);oval(c,x-r*.3,y-r*1.2,2,3,ink);oval(c,x+r*.3,y-r*1.2,2,3,ink)
}
function halo(x,y,k=1,fuerza=1){
 ctx.save();ctx.globalCompositeOperation='screen'
 ctx.globalAlpha=fuerza*(motion.matches?.9:.85+.1*Math.sin(now()/133+x))
 if(ART['luz-halo'])spr(ctx,ART['luz-halo'],0,0,48,48,x-24*k,y-24*k,k)
 else oval(ctx,x,y,16*k,16*k,'#ffbd4d55')
 ctx.restore()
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
  if(luzAhora().noche>.5)ctx.globalAlpha=.45
  for(let i=0;i<count;i++){
   const p=seeds[i],x=(p.x+t*.083*p.v)%664-12,y=p.y+13*Math.sin(i+t/520)
   if(i%4)box(x,y,3,2,'#fff6baa0')
   else if(['coro','andes'].includes(plano().paisaje))box(x,y,2,2,plano().paisaje==='coro'?'#e8c890':'#f4f1ff')
   else leaf(x,y,i+Math.floor(t/190))
  }
 }else{
  const storm=kind==='Tormenta'
  box(0,0,640,416,storm?'#27215028':'#344e831d')
  const g=s.fight||victory?2:1,largo=storm?18:12,cae=storm?6:4,tono=g>1?'#c1edff8c':'#c1edffad'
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
function leaf(x,y,i){
 const f=i&1
 if(ART.ambiente)spr(ctx,ART.ambiente,40+4*f,0,4,4,Math.round(x),Math.round(y),s.fight||victory?2:1)
 else{box(x,y,6,3,'#628b43');box(x+f*3,y-2,4,3,'#c8de69')}
}
function ambient(){
 const t=motion.matches?0:now()
 if(ART.ambiente&&luzAhora().noche<.5)for(let i=0;i<MAX_AMBIENT;i++){
  const p=seeds[i],bird=i<2,f=Math.floor(t/(bird?155:105)+i)%2,ancho=700
  // Aves y mariposas se quedan en su sitio del mapa: la cámara pasa junto a ellas.
  const x=Math.round((((p.x+t*p.v*(bird?.055:.023)-cam.x)%ancho)+ancho)%ancho)-30
  const y=Math.round((((bird?25+38*i:140+p.y*.55)-cam.y)%446+446)%446-15+16*Math.sin(i*3+t/740))
  spr(ctx,ART.ambiente,bird?16+12*f:8*f,0,bird?12:8,8,x,y)
 }
}
function pasto(){
 if(!grassStep||motion.matches)return
 const p=(now()-grassStep.at)/380
 if(p>=1){grassStep=null;return}
 for(let i=0;i<6;i++)leaf(grassStep.x-cam.x+(i-2.5)*11*p,grassStep.y-cam.y-65*p*(1-p)*seeds[i].v,i+Math.floor(4*p))
}
const pick=n=>Math.floor(Math.random()*n), dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)
const weather=['Sequía','Lluvia','Neblina','Brisa','Tormenta']
// Cada módulo pone al día su parte de la partida, sea nueva o guardada.
const completar=p=>{for(const m of [OBRA,ALBUM,RADIO,AVENTURAS])m.preparar(p);return p}
const SIN_TRAJE={ropa:0,gorro:0,piel:0,pelo:0,peinado:0,accesorio:0}
const fresh=(lider='ayari')=>{
 const {x,y}=LUGARES.escuela.entrada
 return completar(COMERCIO.preparar({v:2,lugar:'escuela',vuelta:null,x,y,dir:0,lider,clock:0,eggs:0,hatch:0,steps:0,calma:0,amparo:0,briefed:false,won:false,pista:false,power:false,
  fieras:[],abiertos:[],retos:[],vencidos:[],calmados:[],visitados:[],recorridos:[],expuestas:[],escenas:[],recuerdos:[],fiestas:[],paseos:[],fichas:{chiguirolo:2,floripana:2},bici:false,montado:false,union:0,traje:{...SIN_TRAJE},modo:'criaturas',activos:[0,1,2],marcas:{},sinTiempo:false,suave:false,team:[pet(0)],reserve:[pet(1)],fight:null,
  heroes:[lider==='yaco'?'Yaco':'Ayari','Chelo','Maru','Goyo','Rosi','Kaiy'].map((n,i)=>nuevoHeroe(i,n))}))
}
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
function say(text,who,nombre='',v=null){
 // Cada tramo separado por | puede empezar con su gesto: 0 neutro, 1 alegre, 3 preocupado, 4 enojado.
 const lines=[],gestos=[]
 for(const tramo of RONDA.concuerda(text).split('|')){
  const g=/^(\d):/.exec(tramo),frase=g?tramo.slice(2):tramo
  for(const linea of pages(frase)){lines.push(linea);gestos.push(g?+g[1]:/[¡!]/.test(linea)?1:0)}
 }
 if(who)pide('cara-'+who,'habla-'+who,...gestos.includes(4)?['enfado-'+who]:[])
 dialogue={lines,gestos,who,nombre,v,at:now(),full:false};ruta=null
}
function spoken(){
 const line=dialogue.lines[0]
 return motion.matches||dialogue.full?line:line.slice(0,Math.floor((now()-dialogue.at)*.045))
}
function nextLine(){
 if(spoken()!==dialogue.lines[0])dialogue.full=true
 else if(dialogue.lines.length>1){
  dialogue.lines.shift();dialogue.gestos.shift();dialogue.at=now();dialogue.full=false
 }else{const f=dialogue.luego;dialogue=null;msg='';if(f){f();return}}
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
 const k=narrow()?3:2,n=Math.floor(560/(6*k)),alto=narrow()?134:90,y=410-alto,im=ART['cara-'+dialogue.who]
 box(0,0,640,416,'#140d2466')
 const g=dialogue.gestos[0],enojo=g===4&&ART['enfado-'+dialogue.who]
 if(enojo)spr(ctx,enojo,0,0,96,96,18,y-188,2);else caraViva(dialogue.who,g%4,18,y-188,2,boca())
 const emblema=marcoRegion(8,y,624,alto)
 const quien=dialogue.nombre
 if(quien){const e=narrow()&&quien.length<18?3:2,w=quien.length*6*e+24;marco(im?216:20,y-14-7*e+7*2,w,6+11*e,FILETE[region()]);pixelText(quien,(im?216:20)+12,y+(e===3?9:6),{color:gold,escala:e})}
 let quedan=spoken().length
 renglones(dialogue.lines[0],n).forEach((r,i)=>{
  if(quedan>0)pixelText(r.slice(0,quedan),40,y+(k===3?48:42)+i*(k===3?33:26),{escala:k})
  quedan-=r.length+1
 })
 emblema?.()
 if(spoken()===dialogue.lines[0]&&(motion.matches||tick(400)%2))for(let i=0;i<4;i++)box(588+i*2,y+alto-24+i*2,16-i*4,2,gold)
}
// Cuaderno de campo: 1 la vieron, 2 la conocen (la llevan o la vencieron).
const fichar=(m,n)=>{const e=especie(m);if((s.fichas[e]||0)<n)s.fichas[e]=n}
const sky=()=>RELOJ.tiempo(), night=()=>Math.floor(s.clock/9)%2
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
function restore(){for(const m of [...s.heroes,...s.team,...s.reserve]){m.hp=m.max;m.estados={};if(m.oficio)m.brio=0}}
// ---- Viaje: ventana de 640×416 sobre el mapa de Venezuela.
const paradas=DATOS.mapa.paradas,RUTA_MAPA=1500,TRIP=15000
// Ya en la ventana del por puesto: se mira el paisaje y se mueve el dial de la radio.
const enVentana=()=>mode==='viaje'&&!!viaje?.ida&&now()-viaje.ida.at>=RUTA_MAPA
let viaje=null
const parada=id=>paradas.find(p=>p.id===id)
// En pantallas estrechas el mapa se ve al doble para poder leer los rótulos.
const lupa=()=>narrow()?2:1
const encuadre=p=>{const z=lupa();return {x:Math.max(0,Math.min(DATOS.mapa.ancho-640/z,p.x-320/z)),y:Math.max(0,Math.min(DATOS.mapa.alto-416/z,p.y-190/z))}}
function abrirMapa(){
 const p=parada(aqui());viaje={sel:p,cam:encuadre(p),meta:encuadre(p),ida:null}
 dialogue=ruta=null;menu('viaje')
}
const sePuedeIr=p=>p.tipo==='viaje'&&!!LUGARES[p.id]
function elegir(p){if(!viaje||viaje.ida||!p)return;viaje.sel=p;viaje.meta=encuadre(p);sync()}
// Flechas: la parada del por puesto más cercana en esa dirección, penalizando el desvío. Lo demás se lee tocándolo.
function apuntar(a,b){
 const o=viaje?.sel
 if(!o)return
 const coste=p=>{const u=p.x-o.x,v=p.y-o.y,d=u*a+v*b;return d<=8?Infinity:d+2.2*Math.abs(u*b-v*a)}
 const p=paradas.filter(p=>p!==o&&sePuedeIr(p)).sort((x,y)=>coste(x)-coste(y))[0]
 if(coste(p)<Infinity)elegir(p)
}
function viajar(p=viaje.sel){
 if(viaje.ida||!sePuedeIr(p)||p.id===aqui())return
 viaje.sel=p;viaje.ida={de:parada(aqui()),a:p,at:now()};pedirLugar(p.id,false);pedirVentana(aqui(),p.id);sound('menu')
 if(!s.visitados.includes(p.id))pide('postal-'+p.id,'postal-'+p.id+'-anim','sellos')
 if(motion.matches)llegar();else sync()
}
function llegar(){
 const id=viaje.ida.a.id
 viaje=null;s.vuelta=null;colocar(id)
 if(!recibirPostal(id)){presentar(plano().nombre,plano().dato||'');llegarAFiesta()}
 menu('world')
}
function trayecto(t){
 const {de,a,at}=viaje.ida,p=Math.max(0,Math.min(1,(t-at)/RUTA_MAPA)),u=p*p*(3-2*p),alto=Math.min(120,Math.hypot(a.x-de.x,a.y-de.y)*.22)
 return {x:de.x+(a.x-de.x)*u,y:de.y+(a.y-de.y)*u-alto*4*u*(1-u),izq:a.x<de.x}
}
function pintaMapa(){
 const t=now(),v=viaje
 if(v.ida&&t-v.ida.at>=RUTA_MAPA){pintaVentana(v,t);return}
 const pos=v.ida?trayecto(t):{...parada(aqui())},meta=v.ida?encuadre(pos):v.meta
 if(motion.matches)v.cam={...meta};else for(const e of 'xy')v.cam[e]+=(meta[e]-v.cam[e])*.16
 v.cam=encuadre({x:v.cam.x+320/lupa(),y:v.cam.y+190/lupa()}) // por si acaba de girar el móvil
 const cx=Math.round(v.cam.x/2)*2,cy=Math.round(v.cam.y/2)*2,im=ART['mapa-venezuela'],z=lupa()
 const X=p=>Math.round((p.x-cx)*z),Y=p=>Math.round((p.y-cy)*z)
 if(im)spr(ctx,im,cx,cy,640/z,416/z,0,0,z)
 else{
  box(0,0,640,416,'#3f8f8a')
  for(const p of paradas){oval(ctx,X(p),Y(p),7,5,sePuedeIr(p)?gold:cream);pixelText(p.nombre,X(p),Y(p)-10,{align:'center'})}
 }
 if(v.ida){
  ctx.save();ctx.globalAlpha=.9
  for(let i=1;i<24;i++){const q=trayecto(v.ida.at+RUTA_MAPA*i/24);if(v.ida.at+RUTA_MAPA*i/24<t)box(X(q)-3,Y(q)-3,6,4,cream)}
  ctx.restore()
 }else{
  for(const p of paradas)if(sePuedeIr(p)&&p!==v.sel)aro(X(p),Y(p),17*z,gold)
  aro(X(v.sel),Y(v.sel),20*z+(motion.matches?0:3*Math.sin(t/260)),sePuedeIr(v.sel)?'#ff8a5c':'#9fe8ff')
 }
 const x=X(pos),y=Y(pos)
 oval(ctx,x,y,18,6,'#1a113055')
 if(ART['bus-mapa'])spr(ctx,ART['bus-mapa'],cuadro(170)*32,0,32,32,x+(pos.izq?32:-32),y-64,2,pos.izq);else box(x-16,y-26,32,18,'#d94c37')
 const p=v.ida?v.ida.a:v.sel,k=narrow()?3:2,lin=z>1?[]:renglones(v.ida?'Rumbo '+aSitio(p.nombre)+'...':p.dato,Math.floor(596/(6*k)))
 const alto=z>1?48:38+lin.length*24,arriba=Y(v.sel)>230&&!v.ida
 const V=arriba?78:410-alto
 marco(6,V,628,alto,sePuedeIr(p)?'#e8c06a':'#8fc6d8')
 pixelText(p.nombre,22,V+(z>1?35:30),{color:gold,escala:k})
 if(sePuedeIr(p)&&!v.ida)pixelText(p.id===aqui()?'Están aquí':'Parada',616,V+(z>1?35:30),{align:'right',color:'#92efda',escala:k})
 lin.forEach((r,i)=>pixelText(r,22,V+54+i*24))
}
function aro(x,y,r,color){
 const n=Math.max(16,Math.ceil(r)),p=Array.from({length:n+1},(_,i)=>[x+r*Math.cos(i*2*Math.PI/n),y+r*.5*Math.sin(i*2*Math.PI/n)])
 if(mode==='world'&&!victory){raya(p,5,ink,1);raya(p,3,color,1)}else{raya(p,6,ink);raya(p,4,color)}
}
// Pasar el rato hasta que cambie la luz: de noche salen los espantos.
function esperar(){s.restoHora=0;s.clock=(Math.floor(s.clock/9)+1)*9;avisar(night()?'Cae la noche. Se oye algo entre las sombras.':'Amanece. Huele a café recién colado.');mudarFecha();sync()}
const dirs=[[0,-1],[-1,0],[0,0],[1,0],[0,1]]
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
 // El lienzo cubre la escena entera y es transparente: se dibuja encima de los rivales.
 const pad=canvas(640,416),c=pad.getContext('2d'),strokes=[]
 let line
 const point=e=>{const r=pad.getBoundingClientRect();return {x:(e.clientX-r.left)*640/r.width,y:(e.clientY-r.top)*416/r.height}}
 const repinta=()=>{
  c.clearRect(0,0,640,416);c.lineCap=c.lineJoin='round'
  for(const [color,w] of [[ink,15],['#ffb13d',10],['#fff3c4',4]]){
   c.strokeStyle=color;c.lineWidth=w
   for(const r of strokes){c.beginPath();c.moveTo(r[0].x,r[0].y);for(const p of r)c.lineTo(p.x,p.y);if(r.length<2)c.lineTo(r[0].x+.1,r[0].y);c.stroke()}
  }
 }
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);line=[point(e)];strokes.push(line);repinta()}
 pad.onpointermove=e=>{if(line){line.push(point(e));repinta()}}
 pad.onpointerup=e=>{if(line){line.push(point(e));repinta()}line=null}
 pad.onpointercancel=()=>{if(line){strokes.pop();repinta()}line=null}
 button('Lanzar trazo',()=>{
  const i=recognize(strokes)
  if(i<0){el('msg').textContent='Trazo dudoso. Borre y repita, o use un botón.';return}
  trazar(i,true)
 })
 button('Borrar',()=>sync())
 spells.forEach((n,i)=>{const h=trazable(i);spellButton(n+(h?'':' 🔒'),elements[i],()=>trazar(i,false));if(!h)el('actions').children.at?.(-1)&&([...el('actions').children].at(-1).disabled=true)})
 button('Volver',()=>menu('fight'))
}
// Un petroglifo trazado a mano pega un cuarto más que el del botón.
const TRAZOS=['espiral','zigzag','circulo','cruz'],trazable=i=>actor()&&habilidadesDe(actor()).find(h=>h.id===TRAZOS[i]&&alcanza(actor(),h))
function trazar(i,mano){
 const h=trazable(i)
 if(!h){el('msg').textContent='Falta '+oficioDe(actor()).recurso+' para ese petroglifo, o todavía no lo conoce.';return}
 sync('fight');ordenar(mano?{...h,x:h.x*1.25,trazado:true}:h)
}
function button(n,fn,disabled=false,parent=el('actions')){
 const b=document.createElement('button');b.textContent=n;b.onclick=fn;b.disabled=disabled;parent.append(b)
 return b
}
// Iconos de 24 puntos de assets/iconos-6.png, contados desde 1.
function icono6(n){const i=document.createElement('i');i.className='icono6';i.setAttribute('aria-hidden','true');i.style.backgroundPosition=-((n-1)%8*24)+'px '+-(Math.floor((n-1)/8)*24)+'px';return i}
function icon(t){
 const node=document.createElement('span');node.className='icon';node.style.backgroundPosition=-16*t+'px 0'
 node.setAttribute('aria-hidden','true');return node
}
function spellButton(n,t,fn){
 const b=button('',fn);b.append(icon(t),n)
}
function canvas(w,h){
 const c=surface(w,h);el('trazo').append(c);return c
}
function menu(next){sound('menu');sync(next)}
let pendiente=null // modo en que quedó la partida guardada, hasta que se pulse Continuar
let lastSave=0,noticeUntil=0,previousZone=null,wasFighting=false
function notice(text,ms=3200){
 el('status').textContent=text;noticeUntil=now()+ms
}
function save(){
 lastSave=now()
 try{PARTIDAS.guardar();notice('Guardado',1900);return true}
 catch{notice('No se pudo guardar en este navegador.',6000);return false}
}
// Las partidas de la primera versión usaban zonas numeradas: se llevan al lugar que les corresponde.
function mudar(data){
 if(data.v!==2){
  const lugar=data.zone===3&&LUGARES[data.region]?data.region:data.zone?'saman':'escuela',{x,y}=LUGARES[lugar].entrada
  if(data.won){data.vencidos=['raices'];data.briefed=true}
  for(const k of ['zone','region','level','rows','mobs','egg','visto'])delete data[k]
  Object.assign(data,{v:2,lugar,x,y,vuelta:null,fight:null})
 }
 if(Array.isArray(data.heroes)&&data.heroes.length===3&&!data.heroes[0]?.oficio)subirASeis(data)
 const base=fresh(data.lider),sinFichas=!data.fichas||typeof data.fichas!=='object'||Array.isArray(data.fichas)
 for(const k in base)if(data[k]===undefined||Array.isArray(base[k])!==Array.isArray(data[k])||typeof base[k]==='number'&&!Number.isFinite(data[k]))data[k]=base[k]
 const sanos=l=>Array.isArray(l)&&l.every(m=>m&&typeof m.n==='string'&&Number.isFinite(m.hp)&&m.max>0)
 if(![data.heroes,data.team,data.reserve].every(sanos)||data.heroes.length!==6||data.heroes.some((m,i)=>m.oficio!==claveHeroe(i)||!(m.lv>0)||!(m.rango>=1&&m.rango<=3)))throw Error('partida dañada')
 data.heroes[0].unido=true
 const sirve=new Set(data.activos.filter(i=>Number.isInteger(i)&&data.heroes[i]?.unido));sirve.add(0);data.activos=[...sirve].sort((a,b)=>a-b).slice(0,PUESTOS)
 if(!data.marcas||typeof data.marcas!=='object'||Array.isArray(data.marcas))data.marcas={}
 while(data.activos.length+data.team.length>PUESTOS)data.reserve.push(data.team.pop())
 data.traje=trajeSano(data.lider,data.traje)
 if(data.fight&&!(sanos(data.fight.foes)&&data.fight.foes.length&&Array.isArray(data.fight.cola)&&/^[hcf]\d$/.test(data.fight.toca)))data.fight=null
 for(const m of [...data.team,...data.reserve]){m.lv??=2;m.xp??=0;if(m.carino!==undefined&&!(m.carino>=0&&m.carino<=5))m.carino=0}
 if(sinFichas)data.fichas=Object.fromEntries([...data.team,...data.reserve].map(m=>[especie(m),2]))
 // Guardianes vencidos y espantos calmados no vuelven a salir: su ficha se da por hecha.
 for(const j of data.vencidos)data.fichas[arteMito(j)]=2
 for(const e of data.calmados)data.fichas[e]=2
 // Quien ya conocía una ciudad grande también tiene su bicicleta.
 if(data.visitados.some(id=>LUGARES[id]?.tipo==='metropoli'))data.bici=true
 if(!LUGARES[data.lugar]||data.vuelta&&(!LUGARES[data.vuelta.lugar]||data.vuelta.de&&!LUGARES[data.vuelta.de.lugar]))Object.assign(data,{lugar:'saman',vuelta:null,x:-1,y:-1})
 return completar(COMERCIO.preparar(data))
}
// Las partidas de tres aprendices sin oficio pasan a los seis: se les da un nivel acorde con lo andado.
function subirASeis(data){
 const lv=Math.max(1,Math.min(12,1+2*(data.vencidos?.length||0)+(data.calmados?.length||0)+Math.floor((data.retos?.length||0)/3))),viejos=data.heroes
 data.heroes=fresh(data.lider).heroes.map((m,i)=>{const n=nuevoHeroe(i,viejos[i]?.n||m.n,lv);n.hp=viejos[i]?Math.max(1,Math.round(n.max*Math.min(1,viejos[i].hp/viejos[i].max||1))):n.max;return n})
 for(const m of [...data.team||[],...data.reserve||[]])if(m&&species[m.id]){const p=Math.min(1,m.hp/m.max||1);m.max=maxHP(m);m.hp=Math.round(m.max*p);m.n=nameOf(m);m.t=species[m.id][1]}
 data.activos=[0,1,2];data.fight=null
}
function load(){
 pendiente=null
 try{
  const data=JSON.parse(localStorage.getItem(PARTIDAS.clave()))
  if(data){
   if(!Array.isArray(data.heroes)&&!('zone' in data))throw Error('Archivo incompleto')
   s=mudar(data);msg='¡De vuelta!';pendiente=s.fight?'fight':'world'
   fijarFecha();poblar()
   // El mapa pudo cambiar desde que se guardó: se busca la casilla libre más cercana.
   const l=plano(),o=solidas()
   // También si quedó en un rincón al que ahora no llega nadie: menos de seis casillas y ninguna puerta.
   const cercado=(x,y)=>{const v=new Set([y*1000+x]),f=[[x,y]];for(const [a,b] of f)for(const [i,j] of dirs){const c=a+i,d=b+j,k=d*1000+c;if(v.has(k))continue;if(celda(c,d)==='d'||f.length>5)return false;if(walkable(c,d,o)){v.add(k);f.push([c,d])}}return true}
   if(!walkable(s.x,s.y,o)||cercado(s.x,s.y)){
    const cells=[]
    for(let y=0;y<l.h;y++)for(let x=0;x<l.w;x++)if(walkable(x,y,o)&&celda(x,y)!=='d')cells.push({x,y})
    cells.sort((a,b)=>dist(s,a)-dist(s,b));Object.assign(s,cells.find(c=>!cercado(c.x,c.y))||cells[0])
   }
  }
 }catch{notice('No se pudo cargar la partida.');s=fresh()}
 aPortada()
}
function aPortada(){
 timing=dialogue=victory=arrival=stride=grassStep=viaje=corte=ruta=brindis=rotulo=entrada=postal=relojVisto=trio=cine=recuerdo=mesVisto=null;porDecir=[];espera=turno=0;carta='raiz';porElegir=null;fx.length=0;proyecciones.length=0;MENU.cerrar();MIMOS.cerrar();CUADERNO.cerrar();FOTO.cerrar();SENDA.cerrar();ALBUM.cerrar();OBRA.cerrar();if(BEISBOL.abierto)BEISBOL.cerrar();if(JUEGOS.abierto)JUEGOS.cerrar();RADIO.callar();fijarFecha();hits.length=gritos.length=0;estela=[]
 vestir(s.lider)
 previousZone=null;wasFighting=false;lastSave=now();llegada=now()
 pedirLugar(s.lugar);poblar();poblarVias(plano())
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
  if(audio.context.state!=='running')audio.context.resume().catch(()=>{})
 }catch{notice('Sonido no disponible.')}
}
function audioControls(persist=false){
 el('sound').setAttribute('aria-pressed',String(audio.enabled))
 el('sound').setAttribute('aria-label',audio.enabled?'Sonido: sí':'Sonido: no')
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
function sound(event,t,luego=0){
 if(event==='step')tone(155,76,.075,'triangle',.08)
 else if(event==='hierba')tone(1900,700,.06,'sawtooth',.012,0,2400)
 else if(event==='chapoteo'){tone(620,210,.09,'sine',.06,0,1500);tone(1400,500,.05,'triangle',.02,.03)}
 else if(event==='hit'){const [a,b,c,d,e,,f]=timbres[t];tone(a,b,c,d,e,luego,f)}
 else if(event==='bocina')for(const hz of [370,466])tone(hz,hz,.17,'square',.03)
 else if(event==='sello')tone(150,52,.13,'triangle',.3)
 else if(event==='camara'){tone(2400,900,.04,'square',.05);tone(1800,500,.05,'square',.05,.09)}
 else if(event==='remo'){tone(240,150,.16,'sine',.06,0,500);tone(90,60,.1,'triangle',.05,.05)}
 else if(event==='cadena')tone(900,700,.03,'square',.012)
 else if(event==='timbre')for(const i of [0,1])tone(1568,1560,.22,'sine',.09,i*.14)
 else if(event==='aleteo')for(let i=0;i<5;i++)tone(320-i*14,170,.05,'triangle',.06,i*.055,900)
 else if(event==='ladra')for(const i of [0,1])tone(420,210,.09,'square',.04,i*.17,1100)
 else if(event==='magia')[784,988,1175,1568].forEach((hz,i)=>tone(hz,hz,.4,'sine',.07,i*.09))
 else if(event==='motor')for(let i=0;i<9;i++)tone(62+i*9,48+i*8,.12,'sawtooth',.05,i*.13,420+i*60)
 else if(event==='ascensor'){tone(70,110,1.3,'triangle',.12,.1,300);tone(1175,1175,.3,'sine',.1,1.5)}
 else{
  const notes={menu:[523,784],puerta:[262,392],win:[392,494,587,784],loss:[330,294,220,165]}[event]
  notes.forEach((hz,i)=>tone(hz,hz,event==='menu'||event==='puerta'?.11:.35,'triangle',.15,i*(event==='menu'?.06:event==='puerta'?.09:.14)))
 }
}
const tunes={
 escuela:[.72,392,494,587,0,659,587,494,0],
 dia:[.51,330,392,440,523,494,440,392,0],
 ciudad:[.34,392,494,587,494,440,523,659,523,587,494,440,392,0,440,494,0],
 casa:[.62,349,440,523,440,392,466,523,0],
 fiesta:[.24,392,494,587,494,659,587,494,392,440,523,659,523,587,494,440,392],
 noche:[.95,220,330,392,0,294,247,0,0],
 mito:[.68,147,220,175,147,0,165,233,0],
 combate:[.29,196,294,392,294,220,330,392,440]
}
function music(){
 // La radio manda en el por puesto y en la casa propia; en la guarida de un espanto no hay música.
 const radio=audio.context&&audio.enabled&&!document.hidden&&(enVentana()||ANDANZAS.radioCerca())
 if(radio){RADIO.sonar(audio.context,audio.master);audio.track='radio';return}
 RADIO.callar()
 if(TERROR.activo()&&!s.fight){audio.track='terror';return}
 if(!audio.context||!audio.enabled||mode==='intro'||mode==='elegir'||victory||cine&&!CINES[cine.tipo].musica||document.hidden)return
 const l=plano(),track=cine?CINES[cine.tipo].musica(cine):s.fight?'combate':l.tipo==='mitico'?'mito':l.tipo==='interior'?'casa':s.lugar==='escuela'?'escuela':fiestaAqui()?'fiesta':night()?'noche':l.musica==='escuela'?'escuela':['pueblo','ruta','paraje'].includes(l.tipo)?'dia':'ciudad'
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
// Retrato a tamaño real, sin deformar los píxeles.
function portrait(c,i,face,cierra=false){
 const im=ART['cara-'+heroe(i)],hoja=cierra&&ART['habla-'+heroe(i)]
 if(im){spr(c,hoja||im,face*96+16,14,64,64,0,0);return}
 c.fillStyle='#be774e';c.fillRect(16,18,32,36)
 c.fillStyle=gold;c.fillRect(6,14,52,8);c.fillRect(16,6,32,10)
 c.fillStyle=ink;c.fillRect(23,32,4,5);c.fillRect(37,32,4,5);c.fillRect(27,44,10,face===2?6:2)
}
function hpColor(m){return m.hp<m.max*.3?'#ff665f':m.hp<m.max*.6?'#ffc458':'#72dd9d'}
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
// ---- Elegir quién encabeza el viaje.
const lideres={ayari:{n:'Ayari',t:'Muchacha',x:214},yaco:{n:'Yaco',t:'Muchacho',x:426}}
let eleccion={lider:'ayari',nombre:'Ayari',modo:'criaturas',traje:{...SIN_TRAJE}}
function escoger(lider){
 if(eleccion.lider===lider)return
 // El nombre propuesto cambia con la figura mientras no se haya escrito otro.
 if(!eleccion.nombre.trim()||eleccion.nombre===lideres[eleccion.lider].n)eleccion.nombre=lideres[lider].n
 eleccion.lider=lider;eleccion.traje=trajeSano(lider,eleccion.traje);for(const id in lideres)vestir(id)
 menu('elegir')
}
function escogerTraje(pieza,i){eleccion.traje[pieza]=i;vestir(eleccion.lider);menu('elegir')}
function comenzar(){
 s=fresh(eleccion.lider);s.heroes[0].n=eleccion.nombre.replace(/\|/g,'').trim()||lideres[eleccion.lider].n
 s.traje={...SIN_TRAJE,...eleccion.traje};if(eleccion.modo==='seis')ponerModo('seis');previousZone=null;colocar('escuela');lastSave=now()
 menu('world');vestir(s.lider);verEscena('partida',()=>{recibirPostal('escuela');sync()})
}
function pantallaInicio(){
 if(ART['inicio-fondo'])spr(ctx,ART['inicio-fondo'],0,0,640,416,0,0)
 else{box(0,0,640,416,'#3a2a48');box(0,230,640,186,'#6b4638')}
 for(const [id,l] of Object.entries(lideres)){
  const yo=id===eleccion.lider,im=ART['lucha-'+id+'-1']
  if(yo)halo(l.x,220,6,.5)
  oval(ctx,l.x,312,52,10,'#140b2670')
  if(yo)aro(l.x,312,58+(motion.matches?0:2*Math.sin(now()/300)),gold)
  tinte=yo?null:'#8d84a6'
  if(im)spr(ctx,im,(yo?motion.matches?0:tick(200)%6:0)*112,0,112,112,l.x-(id==='yaco'?132:92),100,2,id==='yaco');else mancha(ctx,{id:1},l.x,312,40)
  tinte=null
  const k=narrow()?3:2,w=l.t.length*6*k+24
  marco(l.x-w/2,338,w,k*10+14,yo?'#e8c06a':'#6c5a80');pixelText(l.t,l.x,338+k*10+7-(k===3?1:0),{align:'center',escala:k,color:yo?gold:'#b9a9c9'})
 }
 const k=narrow()?2.5:2
 marco(320-15*6*k-14,8,30*6*k+28,38);pixelText('¿Quién irá a buscar a Aurora?',320,35,{align:'center',escala:k,color:cream})
 pixelText(narrow()?'Toque para elegir':'Toque una figura o use ◀ ▶'.replace(' ◀ ▶',' las flechas'),320,402,{align:'center',color:'#d8c8e6',sombra:true})
}
// La escena mide 640×416; el lienzo se agranda en múltiplos enteros para que el píxel quede nítido en cualquier pantalla.
let escala=1
function ajustar(){
 const c=el('scene'),k=Math.max(1,Math.min(4,Math.ceil((c.clientWidth||640)*(globalThis.devicePixelRatio||1)/640-.02)))
 if(c.width!==640*k){c.width=640*k;c.height=416*k}
 escala=k;ctx.setTransform(k,0,0,k,0,0);ctx.imageSmoothingEnabled=false
}
const previous=surface(640,416)
let sceneKey=null
function changeScene(){
 const next=['intro','elegir','viaje'].includes(mode)?mode:s.fight||victory?'battle':'l:'+s.lugar
 if(next!==sceneKey){
  if(sceneKey!==null&&!motion.matches){
   const c=el('scene');previous.width=c.width;previous.height=c.height
   previous.getContext('2d').drawImage(c,0,0)
   transition={at:now(),cortina:next==='battle'?cortinaDe():null,blinds:sceneKey==='battle',color:colors[sky()]}
  }else transition=null
  sceneKey=next
 }
}
function drawTransition(){
 if(!transition)return
 const p=(now()-transition.at)/(transition.cortina?760:420),k=previous.width/640||1
 if(p>=1||motion.matches){transition=null;return}
 ctx.save()
 if(transition.cortina)cortina(p)
 else if(transition.blinds){
  for(let i=0;i<13;i++){
   const x=Math.min(640,Math.max(0,Math.round(p*880-i*20)))
   if(x<640)ctx.drawImage(previous,x*k,i*32*k,(640-x)*k,32*k,x,i*32,640-x,32)
   if(x>0&&x<640)box(x-6,i*32,8,32,transition.color)
  }
 }else{
  if(p<.5)ctx.drawImage(previous,0,0,640*k,416*k,0,0,640,416)
  ctx.globalAlpha=1-Math.abs(2*p-1);box(0,0,640,416,ink)
 }
 ctx.restore()
}
let pintado=0
function paint(){
 pintado=now();ajustar()
 if(mode==='intro')cover()
 else if(mode==='elegir')pantallaInicio()
 else if(mode==='viaje'&&viaje)pintaMapa()
 else if(s.fight||victory)battle()
 else if(cine)pintaCine()
 else paintWorld()
 drawTransition()
}
// Dirección mantenida en teclado o botones: el grupo camina al ritmo de sus pasos.
let sostenida=null,pulsadas=[],cruces=0
const soltar=()=>{sostenida=palanca=null;pulsadas=[];cruces++}
let pasoFoto={i:null,hasta:0}
const hayDialogo=()=>!!(RONDA.abierto()||el('opciones').open||tiendaAbierta)
function caminar(i){
 if(mode==='viaje'){apuntar(...dirs[i]);return}
 if(mode==='elegir'){if(i===1||i===3)escoger(i===1?'ayari':'yaco');return}
 if(mode!=='world'||cine||recuerdo)return
 const p=panel()
 if(p){
  if(postal)return
  if(p===FOTO){
   // Un toque, un paso; mantenida, espera un poco y luego repite.
   const t=now(),igual=pasoFoto.i===i
   if(igual&&t<pasoFoto.hasta)return
   pasoFoto={i,hasta:t+(igual?90:250)}
  }
  p.mover(...dirs[i]);paint();return
 }
 if(stride&&now()-stride.at<stride.dura)return
 if(PLANO.estado===2&&!dialogue&&!victory&&!postal&&PLANO.mover(...dirs[i])){paint();return}
 step(...dirs[i])
}
// Lo que la escena dice en este momento, para quien la escucha en vez de verla.
function narrar(){
 if(cine)return CINES[cine.tipo].dice(cine)
 if(postal)return 'Postal de '+LUGARES[postal.id].nombre+'. '+(LUGARES[postal.id].dato||'')
 const p=panel()
 if(p)return p.dice()
 if(dialogue)return (dialogue.nombre?dialogue.nombre+': ':'')+dialogue.lines[0]
 return victory?null:msg
}
function update(){
 RELOJ.avanzar(now())
 if(RONDA.abierto())return
 if(mode==='world'){
  const text=narrar()
  if(text!==null&&el('msg').textContent!==text)el('msg').textContent=text
 }
 if(viaje?.ida){const e=now()-viaje.ida.at;if(e>=TRIP||e>=RUTA_MAPA&&e<RUTA_MAPA+400&&!hayVentana(viaje.ida.de.id,viaje.ida.a.id))llegar()}
 if(mode==='world')vivir()
 if(mode==='world'&&s.practicar&&!ocupado()&&!hayDialogo()&&!dialogue&&!victory){delete s.practicar;PANDILLA.escuela();return}
 TERROR.mover()
 BARRAGAN.rondar()
 // Con el plano abierto solo queda su botón en la esquina: los demás taparían la lista.
 if(document.body&&document.body.dataset.plano!==String(PLANO.estado))document.body.dataset.plano=String(PLANO.estado)
 venceAro()
 if(mode==='world'&&!hayDialogo()&&(!ocupado()||FOTO.abierto&&!postal)){
  if(FOTO.abierto){if(sostenida===null)pasoFoto.i=null;else caminar(sostenida)}
  else if((sostenida!==null||palanca?.activa)&&!dialogue&&!victory&&PLANO.estado<2)andar()
  else if(ruta)seguirRuta()
  if(mode==='world'&&listo())pasear()
 }
 if(noticeUntil&&now()>=noticeUntil){el('status').textContent='';noticeUntil=0}
 if(mode==='world'&&!victory&&now()-lastSave>=60000)save()
 music()
}
function frame(){
 requestAnimationFrame(frame);update() // primero se pide el siguiente: un fallo de dibujo no congela el juego
 if(RONDA.abierto()){RONDA.pintar(now());return}
 // Las pantallas de leer se repintan diez veces por segundo; tocar algo las repinta al momento.
 if(mode==='world'&&(SENDA.abierto||ALBUM.abierto||CUADERNO.abierto)&&now()-pintado<95)return
 paint()
}
function sync(next=mode){
 if(next!=='viaje')viaje=null
 mode=next
 const inicio=mode==='intro'||mode==='elegir',worldMode=mode==='world',enMapa=mode==='viaje'
 if(document.body){document.body.dataset.modo=mode;document.body.dataset.pausa=worldMode&&(dialogue||victory||cine||recuerdo)?'si':'no'}
 if(!inicio){
  if(previousZone!==null&&(previousZone!==s.lugar||wasFighting&&!s.fight))save()
  previousZone=s.lugar
 }
 wasFighting=!!s.fight
 if(mode!=='timing')timing=null
 for(const id of ['panel','actions','turn','trazo'])el(id).replaceChildren()
 el('partidas-portada').hidden=mode!=='intro'
 el('trazo').hidden=mode!=='glyph'
 el('objective').hidden=!worldMode||!!victory
 el('objective').textContent=worldMode?'◆ '+objective()[2]:''
 if(document.body){document.body.dataset.postal=postal||cine?'si':'no';document.body.dataset.panel=panel()?'si':'no'}
 el('scene').style.touchAction=enMapa||worldMode?'none':''
 el('bag').hidden=!(worldMode||mode==='fight')
 el('ajustes').hidden=inicio;el('mapita').hidden=!worldMode||!afuera();el('senda').hidden=!worldMode||!!dialogue||!!victory
 el('aparte').hidden=!worldMode||!!dialogue||!!victory;el('bici').hidden=!worldMode||!tieneBici()||!sitioDeBici();el('bici').setAttribute('aria-pressed',String(enBici()));el('montar').hidden=!worldMode||!afuera()||!ANDANZAS.establo().length&&!montando();el('montar').setAttribute('aria-pressed',String(montando()))
 el('turn').hidden=inicio||!s.fight||!actor()||mode==='timing'
 el('help').textContent=enMapa?'Flechas o toque una parada · Arrastre para mirar · E para viajar':mode==='elegir'?'◀ ▶ para elegir · Enter para empezar':worldMode?victory?'E para continuar':'Flechas o toque el mapa para caminar · E hablar · G senda · I mochila · C cuaderno · L álbum · F foto · M menú':timing?'Toque la escena o pulse Espacio cuando los aros se junten':mode==='intro'?'':'Teclas 1 a 6 para elegir · Flechas cambian el blanco · I mochila'
 changeScene()
 if(!inicio&&s.fight&&actor()){
  const m=actor(),o=oficioDe(m),name=document.createElement('b'),detail=document.createElement('span')
  name.textContent=guerra(m);detail.append(name,o?o.rol+' · '+rangoDe(m):'Criatura · Nv. '+m.lv);detail.title=o?o.condicion.n+': '+o.condicion.dice:''
  el('turn').style.setProperty?.('--tono',o?.c||colors[m.t]);el('turn').append(detail)
 }
 paint()
 const lugarN=plano().nombre
 el('title').textContent=inicio?'Los Seis del Roraima':enMapa?'Mapa de Venezuela':lugarN+' · '+{dia:'Día',tarde:'Atardecer',noche:'Noche'}[BARRAGAN.deNoche()?'noche':hora()]+' · '+weather[sky()]
 const info=el('msg')
 if(mode==='intro'){
  if(pendiente){
   info.textContent=PARTIDAS.resumen()
   button('Continuar',()=>{const modo=pendiente;pendiente=null;lastSave=now();llegada=now();if(modo==='fight'){sound('menu');reanudar()}else menu(modo);if(modo==='world')presentar(plano().nombre,'')})
   button('Partida nueva',PARTIDAS.nueva)
  }else{
   info.textContent='Doña Aurora desapareció al investigar por qué se apaga el Relámpago del Catatumbo. Sus aprendices salen a buscarla.'
   button('Comenzar',PARTIDAS.nueva)
  }
  return
 }
 if(mode==='elegir'){
  info.textContent='Elija quién encabeza el grupo y escriba su nombre.'
  const input=document.createElement('input'),label=document.createElement('label')
  input.value=eleccion.nombre;input.maxLength=10;input.autocomplete='off';input.spellcheck=false
  input.oninput=()=>{eleccion.nombre=input.value}
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault?.();e.stopPropagation?.();if(!e.repeat)comenzar()}}
  label.append('Nombre',input);el('panel').append(label)
  // Muestrario de colores: ropa y sombrero.
  for(const [pieza,titulo] of [['piel','Piel'],['pelo','Cabello'],['ropa','Ropa'],['gorro','Sombrero'],['peinado','Peinado'],['accesorio','Detalle']]){
   const fila=document.createElement('div'),n=document.createElement('span'),lista=opcionesTraje(eleccion.lider,pieza),letra=pieza==='peinado'||pieza==='accesorio'
   if(lista.length<2)continue
   fila.className='colores'+(letra?' letras':'');n.textContent=titulo;fila.append(n)
   lista.forEach((c,i)=>{const b=button(letra?c.n:'',()=>escogerTraje(pieza,i),false,fila);if(!letra)b.style.backgroundColor=c.c;b.title=c.n;b.setAttribute('aria-label',titulo+': '+c.n);b.setAttribute('aria-pressed',String(i===eleccion.traje[pieza]))})
   el('panel').append(fila)
  }
  const modos=document.createElement('div'),aviso=document.createElement('span');modos.className='colores letras modos';aviso.textContent='Viaje';modos.append(aviso)
  for(const [id,n,dice] of [['criaturas','Con criaturas','Las criaturas enlazadas pelean a su lado.'],['seis','Solo los Seis','Pelean solo las personas: a los animales se les calma y siguen libres.']]){const b=button(n,()=>{eleccion.modo=id;menu('elegir')},false,modos);b.title=dice;b.setAttribute('aria-pressed',String(eleccion.modo===id))}
  el('panel').append(modos)
  button('¡A la aventura!',comenzar)
  button('Practicar en la escuela',()=>{comenzar();s.practicar=true})
  for(const [id,l] of Object.entries(lideres))button(l.t,()=>escoger(id)).setAttribute('aria-pressed',String(id===eleccion.lider))
  return
 }
 if(enMapa){
  const p=viaje.sel,ir=sePuedeIr(p)&&p.id!==aqui()
  info.textContent=viaje.ida?'¡Agárrense! Rumbo '+aSitio(viaje.ida.a.nombre)+'...':p.nombre+'\n'+p.dato
  if(viaje.ida){button('Llegar ya',()=>{if(viaje?.ida)llegar()});return}
  button(ir?'Viajar '+aSitio(p.nombre):p.id===aqui()?'Están aquí':'El por puesto no llega',()=>viajar(),!ir)
  button('Bajarse',()=>{msg='';menu('world')})
  return
 }
 if(worldMode){
  info.textContent=dialogue?(dialogue.nombre?dialogue.nombre+': ':'')+dialogue.lines[0]:msg
  if(victory)button('Continuar',cerrar)
  return
 }
 const f=s.fight,a=actor()
 info.textContent=f.log
 const foes=document.createElement('span')
 foes.className='sr-only'
 foes.textContent=' Enemigos: '+live(f.foes).map(m=>m.n+', '+types[m.t]+', '+m.hp+' de '+m.max+' de vida').join('. ')
 el('panel').append(foes)
 if(mode==='timing'){
  info.textContent=timing.text==='¡Esquive!'?(quien(f.toca)?.n||'El rival')+' ataca. Toque la escena cuando los dos aros se junten.':'Toque la escena cuando los dos aros se junten.'
  button(timing.text,pulsar).className='orden golpe'
 }else if(mode==='glyph'){
  info.textContent='Dibuje sobre la escena y pulse Lanzar trazo: a mano pega más. También puede elegirlo aquí. La cruz y el círculo con punto van en dos trazos.'
  glyph()
 }else{
  info.textContent=carta==='aliado'?porElegir.n+': elija a quién.':f.log+' · El cielo favorece '+(sky()===5?'al ':'la ')+types[sky()]+(night()?' y la noche, la Neblina':'')
  ordenes()
 }
}
// Menú: lo que antes ocupaba el lateral de la pantalla.
function opciones(){
 cerrarPostal()
 if(cine||recuerdo||hayDialogo()||mode==='intro'||mode==='elegir'||mode==='timing')return
 panel()?.cerrar();sostenida=ruta=null;pulsadas=[]
 const libre=mode==='world'&&!dialogue&&!victory
 el('resumen').textContent=plano().nombre+' · '+{dia:'de día',tarde:'atardecer',noche:'de noche'}[hora()]+'\n'+fechaLarga()+'\n'+s.cacao+' cacaos · Reliquias '+reliquias()+' de 5 · Recuerdos '+cuantosRecuerdos()+(s.eggs?' · Huevos '+s.eggs:'')+(s.hatch?' · Nace en '+s.hatch+' pasos':'')
 el('rutas-menu').disabled=!libre
 el('partidas-menu').disabled=!libre
 el('mochila').disabled=!(libre||mode==='fight');for(const id of ['book','abrir-cuaderno','abrir-mimos','abrir-foto','abrir-album'])el(id).disabled=!libre
 el('a-tiempo').checked=!s.sinTiempo;el('suave').checked=!!s.suave
 el('esperar').disabled=!libre||!afuera();el('esperar').textContent=night()?'Esperar el día':'Esperar la noche'
 sound('menu');el('opciones').showModal()
}
const cierra=f=>()=>{el('opciones').close?.();el('opciones').open=false;f()}
el('ajustes').onclick=opciones
el('rutas-menu').onclick=cierra(()=>DIARIO.abrir())
el('partidas-menu').onclick=cierra(()=>PARTIDAS.abrir())
el('partidas-portada').onclick=()=>PARTIDAS.abrir()
el('bag').onclick=mochila
function verPlano(){
 if(mode!=='world'||dialogue||victory||cine||recuerdo||panel()||hayDialogo())return
 cerrarPostal();if(!PLANO.disponible())return
 soltar();ruta=null;brindis=null;PLANO.alternar();sound('menu');paint()
}
// Cuaderno, mimos y foto se abren sobre el mundo, uno a la vez.
function abrirPanel(p,...a){
 if(mode!=='world'||dialogue||victory||cine||recuerdo||hayDialogo())return
 const abierto=panel()
 cerrarPostal()
 if(abierto){abierto.cerrar();if(abierto===p){sound('menu');sync();return}}
 if(p===MIMOS&&!s.team.length){avisar('Ahora mismo no viaja ninguna criatura con ustedes.');sync();return}
 if(PLANO.estado===2)PLANO.cerrar()
 soltar();ruta=brindis=null;p.abrir(...a);sound('menu');sync()
}
MIMOS.alCambiar=()=>{sound('magia');for(const m of s.team)fichar(m,2);save()}
CUADERNO.alCambiar=()=>sound('menu')
// La foto es el mundo sin letreros ni botones, tal como lo encuadra la cámara.
let fotoLimpia=false
FOTO.alDisparar=()=>{
 const c=el('scene'),copia=surface(640*Math.max(2,escala),416*Math.max(2,escala))
 fotoLimpia=true
 try{paint();const g=copia.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(c,0,0,copia.width,copia.height)}finally{fotoLimpia=false}
 const q=ALBUM.guardarFoto(copia,{lugar:plano().nombre,fecha:fechaLarga()});if(!q.ok)avisar(q.msg);else if(!s.av.foto){s.av.foto=1;avisar('La foto quedó también en el álbum. L para abrirlo.')}
 sound('camara');return copia
}
el('cuaderno').onclick=()=>abrirPanel(CUADERNO)
el('carino').onclick=()=>abrirPanel(MIMOS)
el('camara').onclick=()=>abrirPanel(FOTO)
el('bici').onclick=alternarBici
el('montar').onclick=ANDANZAS.montar
el('mapita').onclick=verPlano
el('mochila').onclick=cierra(mochila)
el('book').onclick=cierra(()=>abrirPanel(SENDA))
el('senda').onclick=()=>abrirPanel(SENDA)
el('abrir-album').onclick=cierra(()=>abrirPanel(ALBUM))
el('a-tiempo').onchange=()=>{s.sinTiempo=!el('a-tiempo').checked}
el('suave').onchange=()=>{s.suave=el('suave').checked}
el('abrir-cuaderno').onclick=cierra(()=>abrirPanel(CUADERNO))
el('abrir-mimos').onclick=cierra(()=>abrirPanel(MIMOS))
el('abrir-foto').onclick=cierra(()=>abrirPanel(FOTO))
el('save').onclick=cierra(()=>{avisar(save()?'Partida guardada.':'No se pudo guardar en este navegador.');sync()})
el('esperar').onclick=cierra(esperar)
el('portada').onclick=cierra(()=>{if(save())load();else{pendiente=s.fight?'fight':'world';aPortada()}})
// Con el ratón estos botones no toman el foco: Espacio y Enter siguen siendo del juego, también al cerrar la ventana que abren.
for(const id of ['sound','senda','mapita','bag','ajustes','bici','montar','cuaderno','carino','camara'])el(id).onmousedown=e=>e.preventDefault()
el('pad').querySelectorAll('button').forEach((b,i)=>{
 b.onclick=e=>{if(i===2)interact();else if(!e?.detail)caminar(i)}
 if(i===2)return
 b.onpointerdown=()=>{const n=cruces;ruta=null;empezar(i);if(n===cruces)sostenida=i}
 b.onpointerup=b.onpointerleave=b.onpointercancel=()=>{sostenida=null}
 b.oncontextmenu=e=>e.preventDefault()
})
// En el mapa de viaje se arrastra para mirar y se toca un lugar para leerlo.
let arrastre=null
let enEscena=e=>{const c=el('scene'),r=c.getBoundingClientRect();return {x:(e.clientX-r.left)*640/r.width,y:(e.clientY-r.top)*416/r.height}}
el('scene').onclick=e=>{
 if(recienArrastrado())return
 if(entrada){entrada=null;return}
 if(timing){pulsar();return}
 if(postal){cerrarPostal();return}
 if(cine){tocarCine();return}
 if(mode==='intro'){el('actions').firstChild.click();return}
 if(viaje?.ida){if(e?.clientX!==undefined&&enVentana()){const p=enEscena(e);if(RADIO.tocar(p.x,p.y)){paint();return}}interact();return}
 if(!e||e.clientX===undefined)return
 const p=enEscena(e),q=mode==='world'&&panel()
 if(q===ALBUM)return // el álbum atiende el dedo entero: bajar, llevar y soltar
 if(q){q.tocar(p.x,p.y);if(!q.abierto)sync();else paint();return}
 if(recuerdo&&!dialogue)return
 if(mode==='elegir')escoger(p.x<320?'ayari':'yaco')
 else if(mode==='fight'&&carta==='aliado'){
  // A quién va la ayuda: vale tocar la figura o su ficha.
  const i=allies().findIndex((m,i)=>{const f=plazaFicha(i);return p.x>=f.x&&p.x<f.x+f.w&&p.y>=f.y&&p.y<f.y+f.h}),m=allies()[i]||live(allies()).sort((a,b)=>Math.abs(sitio(a).x-p.x)-Math.abs(sitio(b).x-p.x))[0]
  if((i>=0||p.x<320)&&m?.hp){const h=porElegir;porElegir=null;ordenar(h,m)}
 }else if(mode==='fight')apuntarA(live(s.fight.foes).find(m=>{const {x,y}=sitio(m);return Math.abs(p.x-x)<44&&p.y<y+16&&p.y>y-210})||live(s.fight.foes).find(m=>Math.abs(p.x-sitio(m).x)<90&&p.x>360))
 else if(mode==='world'){
  if(dialogue||victory){interact();return}
  if(PLANO.tocar(p.x,p.y)){paint();return}
  if(listo())irA(Math.floor((p.x+cam.x)/T),Math.floor((p.y+cam.y)/T))
 }
}
let dedo=null
const alPanel=(e,fase)=>{const q=mode==='world'&&panel();if(!q?.arrastrar)return;const p=enEscena(e);q.arrastrar(p.x,p.y,fase);if(fase==='sube'&&!q.abierto)sync();else paint()}
el('scene').onpointerdown=e=>{agarrar(e);if(mode==='world'&&panel()?.arrastrar){dedo=e.pointerId;el('scene').setPointerCapture?.(dedo);alPanel(e,'baja')}if(mode==='viaje'&&!viaje.ida)arrastre={...enEscena(e),cam:{...viaje.cam},lejos:0}}
el('scene').onpointermove=e=>{
 arrastrar(e);if(dedo===e.pointerId||BEISBOL.abierto)alPanel(e,'mueve')
 if(!arrastre||mode!=='viaje')return
 const p=enEscena(e),z=lupa(),u=(arrastre.x-p.x)/z,v=(arrastre.y-p.y)/z
 arrastre.lejos=Math.max(arrastre.lejos,Math.hypot(u,v))
 viaje.cam=encuadre({x:arrastre.cam.x+u+320/z,y:arrastre.cam.y+v+190/z});viaje.meta={...viaje.cam}
}
el('scene').onpointerup=el('scene').onpointercancel=e=>{
 soltarPalanca();if(dedo===e.pointerId){dedo=null;alPanel(e,'sube')}
 const a=arrastre;arrastre=null
 if(!a||mode!=='viaje'||e.type!=='pointerup'||a.lejos>8)return
 const p=enEscena(e),z=lupa(),x=p.x/z+viaje.cam.x,y=p.y/z+viaje.cam.y
 const cerca=paradas.map(q=>[Math.hypot(q.x-x,q.y-14-y),q]).sort((a,b)=>a[0]-b[0])[0]
 if(cerca[0]<44)elegir(cerca[1])
}
const teclaDe=e=>['arrowup','arrowleft','e','arrowright','arrowdown','w','a','e','d','s'].indexOf(String(e.key).toLowerCase())%5
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey){soltar();return}
 if(e.repeat&&e.key==='Enter'&&(mode==='intro'||mode==='elegir')){e.preventDefault();return}
 if(hayDialogo())return
 const escribe=e.target?.tagName==='INPUT',boton=e.target?.tagName==='BUTTON',k=String(e.key).toLowerCase()
 const abierta=mode==='world'&&!cine&&!postal&&!escribe&&panel()
 if(abierta?.tecla&&(!e.repeat||k.startsWith('arrow'))&&abierta.tecla(k)){e.preventDefault();if(abierta.abierto)paint();else{sound('menu');sync()}return}
 if(e.key==='Escape'&&mode==='world'&&panel()){e.preventDefault();panel().cerrar();sound('menu');sync();return}
 if(e.key==='Escape'&&cine){e.preventDefault();if(!e.repeat)tocarCine();return}
 if(e.key==='Escape'&&mode==='world'&&PLANO.estado===2&&!dialogue){PLANO.cerrar();return}
 if(e.key==='Escape'){e.preventDefault();transition=null;arrival=null;if(mode==='viaje'&&!viaje.ida)menu('world');else if(mode==='glyph')menu('fight');else if(mode==='fight'&&carta!=='raiz'){carta=carta==='aliado'?'poderes':'raiz';porElegir=null;menu('fight')}else if(!e.repeat)opciones();return}
 if(escribe)return
 if(entrada){e.preventDefault();if(!e.repeat)entrada=null;return}
 if(mode==='elegir'){if(k==='arrowleft'||k==='arrowright'){e.preventDefault();escoger(k==='arrowleft'?'ayari':'yaco')}else if(k==='enter'&&!boton)comenzar();return}
 if(mode==='intro'){if(k==='enter'&&!boton)el('actions').firstChild.click();return}
 if(mode==='timing'){if(e.code==='Space'||k==='enter'||k==='e'){e.preventDefault();if(!e.repeat)pulsar()}return}
 if(k==='r'&&!e.repeat){DIARIO.abrir();return}
 if(mode==='world'&&!e.repeat&&FASE8.primero('tecla',k)){e.preventDefault();return}
 if(k==='m'&&!e.repeat){opciones();return}
 if(k==='i'&&!e.repeat){mochila();return}
 if(k==='p'&&!e.repeat){verPlano();return}
 if(mode==='world'&&!e.repeat&&'cfkbglv'.includes(k)&&k.length===1){e.preventDefault();if(k==='b')alternarBici();else if(k==='v')ANDANZAS.montar();else abrirPanel({c:CUADERNO,f:FOTO,k:MIMOS,g:SENDA,l:ALBUM}[k]);return}
 if(enVentana()&&(k==='arrowleft'||k==='arrowright')){e.preventDefault();RADIO.mover(k==='arrowleft'?-1:1);paint();return}
 if(mode==='fight'&&/^arrow/.test(k)){e.preventDefault();otroBlanco(k==='arrowleft'||k==='arrowup'?-1:1);return}
 if(mode==='fight'||mode==='glyph'){const b=el('actions').children[+k-1];if(/^[1-9]$/.test(k)&&b&&!b.disabled)b.click();else if((k==='enter'||k==='e'||e.code==='Space')&&!boton&&!e.repeat&&mode==='fight'){e.preventDefault();[...el('actions').children].find(b=>!b.disabled)?.click()}return}
 const i=(k==='enter'||e.code==='Space')&&!boton?2:teclaDe(e)
 if(i>=0){
  e.preventDefault()
  if(e.repeat)return
  if(i===2){interact();return}
  const n=cruces;ruta=null;empezar(i)
  if(mode==='world'&&n===cruces){pulsadas=[...pulsadas.filter(x=>x!==i),i];sostenida=i}
 }
})
document.addEventListener('keyup',e=>{const i=teclaDe(e);pulsadas=pulsadas.filter(x=>x!==i);sostenida=pulsadas.at(-1)??null})
globalThis.addEventListener?.('blur',()=>{pulsadas=[];sostenida=palanca=null})
load()
requestAnimationFrame(frame)
