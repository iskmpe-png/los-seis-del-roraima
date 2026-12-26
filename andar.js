'use strict';
// El paso: se camina suelto en ocho direcciones, con teclado, botones o arrastrando el dedo por la escena.
// Se carga después de paseos.js. La casilla (s.x, s.y) sigue mandando en puertas, encuentros y partidas guardadas;
// aquí se lleva la posición fina, en píxeles, el rastro que pisa el séquito y lo que levantan los pies.
let pos={x:0,y:0,lugar:null,cx:-1,cy:-1},rastro=[],empuje=null,palanca=null
const marcha={at:-1e9,ultimo:-1e9,seguido:0,dist:0,pisada:0,v:0}
// Posición fina de quien encabeza. Si la casilla cambió por otra causa (una puerta, una partida cargada), se centra en ella.
function mio(){
 if(pos.lugar!==s.lugar||pos.cx!==s.x||pos.cy!==s.y)pos={x:s.x*T+16,y:pies(s.y),lugar:s.lugar,cx:s.x,cy:s.y}
 return pos
}
const casillaDe=(x,y)=>[Math.floor(x/T),Math.floor((y-7)/T)]
// ---- Voluntad: hacia dónde quiere ir el jugador. Manda la última tecla de cada eje.
function voluntad(){
 if(palanca?.activa){const {dx,dy}=palanca,n=Math.hypot(dx,dy);return n<8?[0,0]:[dx/Math.max(n,34),dy/Math.max(n,34)]}
 let a=0,b=0
 for(const i of sostenida!==null&&!pulsadas.includes(sostenida)?[...pulsadas,sostenida]:pulsadas){const d=dirs[i];if(d[0])a=d[0];if(d[1])b=d[1]}
 return [a,b]
}
// ---- Qué cabe dónde. La caja de los pies es pequeña (14×12): entre dos objetos separados por una casilla sobra sitio.
let fijas=null,recta=true
function abre(i,j){
 const c=celda(i,j),p=c==='d'&&puertaEn(i,j)
 if(!pisable(c)||fijas.has(j*1000+i))return i===s.x&&j===s.y
 // A una casa se entra de frente: pasar en diagonal por delante de la puerta no mete a nadie adentro.
 return !p||!cerrado(p)&&(p.camino===true||recta)
}
function cabe(x,y){
 const x0=Math.floor((x-7)/T),x1=Math.floor((x+6.9)/T),y0=Math.floor((y-13)/T),y1=Math.floor((y-1)/T),t=now()
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++)if(!abre(i,j))return false
 // La gente ocupa solo lo que ocupan sus pies, y quien ya está encima siempre puede apartarse.
 for(const v of vecinos){
  if(v.permiso>t)continue
  const u=lugarVecino(v),n=Math.max(Math.abs(x-u.x)/14,Math.abs(y-u.y)/9)
  if(n<1&&n<Math.max(Math.abs(pos.x-u.x)/14,Math.abs(pos.y-u.y)/9))return false
 }
 for(const c of coches)if(!c.fuera&&c.quieto<=3){
  const r=cuerpo(c,c.v>6?14:4,2),toca=(X,Y)=>X-7<r.x1&&X+7>r.x0&&Y-13<r.y1-6&&Y-1>r.y0+6
  if(toca(x,y)&&!toca(pos.x,pos.y))return false
 }
 return true
}
// Esquinas redondas: si lo que estorba es solo un canto, el paso se desliza hacia el hueco.
function deslizar(a,b,paso){
 const [cx,cy]=casillaDe(pos.x,pos.y)
 if(a){
  for(const j of [cy,pos.y-7<cy*T+16?cy-1:cy+1]){
   const meta=Math.max(j*T+14,Math.min(j*T+32,pos.y)),d=meta-pos.y
   if(!d||Math.abs(d)>14||!abre(cx+a,j)||!abre(cx,j))continue
   const y=pos.y+Math.sign(d)*Math.min(Math.abs(d),paso);if(cabe(pos.x,y)){pos.y=y;return true}
  }
 }else for(const i of [cx,pos.x<cx*T+16?cx-1:cx+1]){
  const meta=Math.max(i*T+8,Math.min(i*T+24,pos.x)),d=meta-pos.x
  if(!d||Math.abs(d)>14||!abre(i,cy+b)||!abre(i,cy))continue
  const x=pos.x+Math.sign(d)*Math.min(Math.abs(d),paso);if(cabe(x,pos.y)){pos.x=x;return true}
 }
 return false
}
// Ritmo de cada manera de moverse: al arrancar y ya lanzado, en píxeles por segundo.
const RITMOS={pie:[172,264],bici:[280,390],rio:[176,236],bestia:[230,330],agua:[190,260]}
const modoDePaso=()=>embarcado()?'rio':montando()?celda(s.x,s.y)==='w'?'agua':'bestia':enBici()?'bici':'pie'
const montando=()=>ANDANZAS.montado()
function andar(){
 // Al volante manda vehiculos.js (fase 08).
 if(typeof VEHICULOS!=='undefined'&&VEHICULOS.enMarcha()){marcha.seguido=0;return}
 const t=now(),dt=t-marcha.ultimo>120?.016:Math.max(0,(t-marcha.ultimo)/1000);marcha.ultimo=t
 const [a,b]=voluntad()
 if(!a&&!b||mode!=='world'||!listo()||cine||recuerdo||postal){marcha.seguido=0;empuje=null;return}
 if(stride&&t-stride.at<stride.dura)return
 mio();stride=null
 const sigue=t-marcha.at<90;marcha.seguido=sigue?marcha.seguido+dt:0
 // Se mira hacia donde se va; en diagonal se conserva la cara que ya apuntaba a ese lado.
 const caras=[b>.38?0:b<-.38?3:-1,a<-.38?1:a>.38?2:-1].filter(d=>d>=0)
 if(caras.length&&!caras.includes(s.dir))s.dir=Math.abs(a)>=Math.abs(b)?a<0?1:2:b<0?3:0
 const [v0,v1]=RITMOS[modoDePaso()],n=Math.hypot(a,b),fuerza=Math.min(1,n),v=(v0+(v1-v0)*Math.max(0,Math.min(1,(marcha.seguido-.35)/.45)))*fuerza
 marcha.v=v;recta=Math.abs(a)<.25||Math.abs(b)<.25;fijas=bloques()
 const L=v*dt,k=Math.max(1,Math.ceil(L/5)),dx=a/n*L/k,dy=b/n*L/k,x0=pos.x,y0=pos.y,lugar=s.lugar
 for(let i=0;i<k;i++){
  const antes=pos.x+pos.y*1e4
  if(dx&&cabe(pos.x+dx,pos.y))pos.x+=dx;else if(dx&&(!dy||Math.abs(dy)<.3*Math.abs(dx)))deslizar(Math.sign(dx),0,Math.abs(dx))
  if(dy&&cabe(pos.x,pos.y+dy))pos.y+=dy;else if(dy&&(!dx||Math.abs(dx)<.3*Math.abs(dy)))deslizar(0,Math.sign(dy),Math.abs(dy))
  if(antes===pos.x+pos.y*1e4)break
  const [cx,cy]=casillaDe(pos.x,pos.y)
  if(cx!==s.x||cy!==s.y){
   pos.cx=cx;pos.cy=cy;posar(cx,cy,t)
   if(s.lugar!==lugar||mode!=='world'||s.fight){marcha.seguido=0;return}
  }
 }
 const d=Math.hypot(pos.x-x0,pos.y-y0)
 if(d<.2*L||d<.05){empujar(t);return}
 empuje=null;marcha.at=t;marcha.dist+=d
 if(!rastro.length||Math.hypot(rastro[0].x-pos.x,rastro[0].y-pos.y)>=5)anotar(pos.x,pos.y)
 if(marcha.dist-marcha.pisada>=32){marcha.pisada=marcha.dist;pisada()}
 // En los sitios míticos lo que ronda ataca al tocarlo.
 const f=s.fieras.find(f=>!f.jefe&&Math.hypot(f.x*T+16-pos.x,pies(f.y)-pos.y)<(f.espanto?30:22));if(f&&!s.calma&&!s.amparo)start(f)
}
// Lo que de verdad cierra el paso: cofres, por puesto, guardianes... La gente y los perros se apartan.
function bloques(){
 const o=ANDANZAS.tapar(estorbos());for(const c of cosas())if(c.tipo!=='gente'&&!ANDANZAS.blandas.includes(c.tipo))o.add(c.y*1000+c.x);for(const c of plano().cofres)o.add(c.y*1000+c.x);return o
}
// Empujar contra algo: una puerta cerrada avisa, un guardián despierta, un vecino deja pasar y un carro frena.
function empujar(t){
 const [u,v]=frente(),x=s.x+u,y=s.y+v
 marcha.seguido=0
 if(!empuje||empuje.x!==x||empuje.y!==y)empuje={x,y,at:t}
 const p=celda(x,y)==='d'&&puertaEn(x,y)
 if(p&&cerrado(p)){stride=dialogue=null;soltar();ruta=null;sound('menu');avisar(avisoCierre(p));sync();return}
 const jefe=s.fieras.find(f=>(f.jefe||f.espanto)&&f.x===x&&f.y===y)
 if(jefe){if(t-empuje.at>120)start(jefe);return}
 if(pisado(x,y))pedirPaso(x,y)
 if(t-empuje.at>200)for(const w of vecinos){const q=lugarVecino(w);if(Math.abs(q.x-pos.x)<30&&Math.abs(q.y-pos.y)<24)w.permiso=t+1400}
}
// ---- Rastro: por donde pasó quien encabeza el grupo pasan los demás.
function anotar(x,y){rastro.unshift({x,y});if(rastro.length>70)rastro.length=70}
function rastroA(d){
 let {x,y}=posicion()
 for(const q of rastro){
  const L=Math.hypot(q.x-x,q.y-y)
  if(L>=d&&L){const k=d/L;return {x:x+(q.x-x)*k,y:y+(q.y-y)*k,a:x-q.x,b:y-q.y}}
  d-=L;x=q.x;y=q.y
 }
 return null
}
// ---- Pisadas: huella, sonido y lo que levantan los pies según el suelo.
let polvo=[]
const TIERRA={arena:'#e6c48c',nieve:'#ffffff',tierra:'#b98a62'}
function pisada(x=pos.x,y=pos.y){
 const c=celda(s.x,s.y),modo=modoDePaso(),charco=mojado>.3&&alAire()&&charcosDe(plano()).some(q=>Math.abs(q.x-x)<q.rx&&Math.abs(q.y-y)<q.ry+6&&q.z<mojado)
 marcha.par=!marcha.par
 if(modo==='rio'||modo==='agua'){if(marcha.par)sound('remo');remar(x,y-8);return}
 if(modo!=='bici'||marcha.par)sound(modo==='bici'?'cadena':c==='r'||charco||alAire()&&AMBIENTE.mojada(plano(),x,y,now())?'chapoteo':c==='g'?'hierba':'step')
 pisarEn(x,y,s.dir)
 const suelo=dejaHuella(s.x,s.y)&&HUELLAS[s.lugar]?.tipo,tipo=c==='r'||charco?'agua':c==='g'?'hoja':suelo||(marcha.v>230&&marcha.par&&alAire()?'tierra':null)
 if(alAire())AMBIENTE.pisada(x,y,marcha.v>225,c);else if(tipo)salpicar(x,y,tipo,tipo==='agua'||tipo==='hoja'?6:4)
}
function salpicar(x,y,tipo,n=5,fuerza=1){
 if(motion.matches)return
 for(let i=0;i<n;i++){const z=azar(),w=azar();polvo.push({x:x+(z-.5)*12,y:y-1,vx:(z-.5)*70*fuerza,vy:-(tipo==='agua'?70:tipo==='hoja'?52:22)*(.5+w)*fuerza,tipo,at:now(),dura:260+240*w,z:w})}
 if(polvo.length>120)polvo.splice(0,polvo.length-120)
}
function pintaPolvo(){
 const t=now();polvo=polvo.filter(p=>t-p.at<p.dura)
 if(!polvo.length)return
 ctx.save()
 for(const p of polvo){
  const e=(t-p.at)/1000,u=(t-p.at)/p.dura,g=p.tipo==='agua'||p.tipo==='hoja'?260:-8,x=Math.round(p.x+p.vx*e),y=Math.round(Math.min(p.y+2,p.y+p.vy*e+g*e*e))
  if(p.tipo==='agua'){ctx.globalAlpha=.9*(1-u);box(x,y,2,p.z>.5?3:2,p.z>.6?'#ffffff':'#bfe9f5')}
  else if(p.tipo==='hoja'){ctx.globalAlpha=1-u*u;box(x,y,p.z>.5?3:2,2,p.z>.6?'#c8de6e':p.z>.3?'#7fb24e':'#4d8a45')}
  else{ctx.globalAlpha=.5*(1-u);oval(ctx,x,y,2+4*u,1.5+2.5*u,TIERRA[p.tipo]||TIERRA.tierra)}
 }
 ctx.restore()
}
// ---- Palanca: se apoya el dedo en cualquier punto de la escena y se arrastra. Un toque corto sigue siendo «ir ahí».
function agarrar(e){
 if(mode!=='world'||cine||recuerdo||postal||panel()||dialogue||victory||hayDialogo()||PLANO.estado===2||FOTO.abierto)return
 const p=enEscena(e);palanca={x:p.x,y:p.y,dx:0,dy:0,id:e.pointerId,activa:false}
}
function arrastrar(e){
 if(!palanca||palanca.id!==e.pointerId)return
 const p=enEscena(e);palanca.dx=p.x-palanca.x;palanca.dy=p.y-palanca.y
 const n=Math.hypot(palanca.dx,palanca.dy)
 if(!palanca.activa&&n>13){palanca.activa=true;ruta=null;el('scene').setPointerCapture?.(e.pointerId)}
 // Si el dedo se aleja mucho, la base lo sigue: girar siempre cuesta lo mismo.
 if(n>58){palanca.x+=palanca.dx*(1-58/n);palanca.y+=palanca.dy*(1-58/n);palanca.dx*=58/n;palanca.dy*=58/n}
}
let sueltaAt=-1e9
function soltarPalanca(){if(palanca?.activa)sueltaAt=now();palanca=null}
const recienArrastrado=()=>now()-sueltaAt<60
function pintaPalanca(){
 if(!palanca?.activa)return
 const {x,y,dx,dy}=palanca,n=Math.hypot(dx,dy)||1,k=Math.min(1,34/n)
 ctx.save();ctx.globalAlpha=.34;oval(ctx,x,y,42,42,ink);ctx.globalAlpha=.6;aro(x,y,42,cream);ctx.globalAlpha=.85;oval(ctx,x+dx*k,y+dy*k,17,17,ink);oval(ctx,x+dx*k,y+dy*k,14,14,gold);ctx.restore()
}
// Primer impulso de una tecla: cierra lo que estuviera abierto; caminar lo hace andar() en cada fotograma.
function empezar(i){
 if(mode!=='world'||cine||recuerdo||panel()||PLANO.estado===2&&!dialogue&&!victory&&!postal){caminar(i);return}
 if(!listo())return
 if(postal){cerrarPostal();return}
 if(victory&&cerrar())return
 if(dialogue){dialogue=null;sync()}
}
