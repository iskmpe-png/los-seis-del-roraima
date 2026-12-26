'use strict'
// Fase 08 · 17. El Catatumbo desde el agua. En la lancha de Chinco se sale de noche: cada destello alumbra las nubes, el lago,
// los palafitos y las caras del grupo. Algunas noches los relámpagos hablan en orden: se mira, se recuerda, se rema detrás
// y al final está la Abuela Lucera, a la que no se pelea: se le gana la confianza o se la mira y ya.
;(()=>{
const CHINCO='f8-catatumbo-chinco',PUEBLOS=['cabimas','maracaibo']
const Q=()=>FASE8.de('catatumbo'),dia=()=>FASE8.jornada()
const buena=()=>dia()%3===0,faltan=()=>(3-dia()%3)%3
const habla=(t,f)=>{say(t,CHINCO,'Chinco');if(f)dialogue.luego=f}
// La orilla: la casilla pisable pegada al agua más cercana a la entrada.
const orillas=new Map()
function orilla(l){
 if(orillas.has(l.id))return orillas.get(l.id)
 const R=l.rejilla,e=l.entrada;let mejor=[e.x+3,e.y+3],d=1e9
 for(let y=2;y<R.length-2;y++)for(let x=2;x<R[0].length-2;x++){
  if(!SE_PISA.includes(R[y][x])||![[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>R[y+b][x+a]==='w'))continue
  if(l.puertas?.some(p=>Math.abs(p.x-x)+Math.abs(p.y-y)<3))continue
  const n=Math.abs(x-e.x)+Math.abs(y-e.y);if(n<d&&n>4){d=n;mejor=[x,y]}
 }
 orillas.set(l.id,mejor);return mejor
}

// ───── Lo que se ve desde la lancha.
let rayos=[],proximo=0
const suave=()=>motion.matches
function destello(zona){if(rayos.length&&now()-rayos[rayos.length-1].at<400)return
 rayos.push({at:now(),zona,semilla:rayos.length+Math.floor(now()/97)});if(rayos.length>6)rayos.shift()}
// Cuánta luz hay ahora (0 a 1). Con movimiento reducido sube y baja despacio, sin parpadeo.
function luz(t){
 let f=0
 for(const r of rayos){const d=t-r.at;if(d<0)continue
  const v=suave()?(d<1800?Math.sin(Math.PI*d/1800)*.7:0):d<90?d/90:d<190?1:d<760?1-(d-190)/570:0
  f=Math.max(f,v)}
 return f
}
const ZX=[120,336,520]
const grupo=()=>s.heroes.map((h,i)=>h.unido?heroe(i):null).filter(Boolean).slice(0,4)
let pincel=null
function cara(c,id,x,y,f){
 const n='cara-'+id;urge(n);const im=ART[n];if(!im)return
 pincel||=surface(96,96);const g=pincel.getContext('2d')
 g.globalCompositeOperation='source-over';g.clearRect(0,0,96,96);g.drawImage(im,f>.6?96:0,0,96,96,0,0,96,96)
 g.globalCompositeOperation='source-atop';g.globalAlpha=.74*(1-f);g.fillStyle='#0a0c2c';g.fillRect(0,0,96,96)
 g.globalAlpha=f*.22;g.fillStyle='#d8c8ff';g.fillRect(0,0,96,96);g.globalAlpha=1
 c.drawImage(pincel,x,y,144,144)
}
function escena(c,t,o={}){
 const Z=FASE8.lapiz,f=luz(t)
 Z.lamina(c,'f8-catatumbo-lamina-noche')
 urge('f8-catatumbo-lamina-luz');const l=ART['f8-catatumbo-lamina-luz']
 if(l&&f>0){c.globalAlpha=f;c.drawImage(l,0,0,640,416);c.globalAlpha=1}
 const r=rayos[rayos.length-1]
 if(r&&t-r.at<(suave()?1800:240)){ // el trazo del rayo, en su lado del cielo
  let x=ZX[r.zona],y=36;c.globalAlpha=suave()?f:1
  for(let i=0;i<9;i++){const a=x+(FASE8.azar('r'+r.semilla+':'+i,9)-4)*7,b=y+16;for(let k=0;k<8;k++){const px=x+(a-x)*k/8,py=y+(b-y)*k/8;Z.caja(c,px-3,py,8,3,'#b8a0ff88');Z.caja(c,px,py,3,3,'#fffdf0')}
   if(i===4)for(let k=1;k<6;k++)Z.caja(c,a+k*7,b+k*9,3,3,'#e8dcff');x=a;y=b}
  c.globalAlpha=1}
 if(o.lucera!==undefined){urge('f8-catatumbo-lucera');const im=ART['f8-catatumbo-lucera'],y=168+(1-o.lucera)*80+(suave()?0:Math.sin(t/900)*4)
  oval(c,320,y+126,190,24,'#c8fff022');oval(c,320,y+126,130,15,'#fff8c833')
  if(im){c.globalAlpha=.55+.45*o.lucera;spr(c,im,0,0,384,150,128,Math.round(y),1);c.globalAlpha=1}}
 const g=grupo();g.forEach((id,i)=>cara(c,id,320-g.length*66+i*132-6,272,f))
}
const cerrar=()=>{rayos=[];RONDA.salir()}
// Mirar el relámpago, sin más.
function contemplar(){
 rayos=[];destello(1);proximo=now()+1800
 const q=Q();q.salidas++;save()
 const frases=['El lago se queda quieto entre rayo y rayo.','Por un instante se ve hasta la ropa tendida en los palafitos.','Ni un trueno: relámpago mudo, como dicen aquí.','Las caras salen blancas y vuelven a lo oscuro.']
 RONDA.mostrar({titulo:'El Catatumbo desde el agua',subtitulo:'Noche en el lago',texto:frases[q.salidas%4],acciones:[['Volver al muelle',cerrar]],volver:cerrar,
  pintar:(c,t)=>{if(t>=proximo){destello(FASE8.azar('z'+Math.floor(t/100),3));proximo=t+(suave()?2600:900)+FASE8.azar('p'+Math.floor(t/77),1600)}escena(c,t)}})
}

// ───── La secuencia: tres vueltas, cada una un relámpago más larga.
const NOMBRE=['oeste','centro','este']
const secuencia=r=>Array.from({length:3+r},(_,i)=>FASE8.azar('lucera'+dia()+':'+r+':'+i,3))
function seguir(vuelta=0){
 const S=secuencia(vuelta),paso=()=>suave()?2400:1100
 let fase='mirar',desde=now()+500,i=0,van=0,dice='Mire dónde cae cada uno, en orden. Luego se rema para allá.'
 const otra=()=>{fase='mirar';desde=now()+500;i=0;van=0;rayos=[];dice='Otra vez, sin apuro.';pinta()}
 function remar(z){
  if(fase==='mirar'){fase='remar';rayos=[]}
  if(S[van]!==z){van=0;dice='Por ahí no era. El agua se puso ciega. Vuelva a mirar o empiece la remada de nuevo.';sound('menu');return pinta()}
  van++;destello(z);sound('menu')
  if(van<S.length){dice='Remada '+van+' de '+S.length+'. Sigue.';return pinta()}
  if(vuelta<2){sound('win');return seguir(vuelta+1)}
  encuentro()
 }
 function pinta(){RONDA.mostrar({titulo:'La senda de relámpagos',subtitulo:'Tramo '+(vuelta+1)+' de 3 · '+S.length+' destellos',texto:dice,
  acciones:[['◀ Al oeste',()=>remar(0)],['▲ Al centro',()=>remar(1)],['Al este ▶',()=>remar(2)],['Mirar otra vez',otra],['Volver al muelle',cerrar]],volver:cerrar,
  tecla:k=>{const z={arrowleft:0,a:0,arrowup:1,w:1,arrowright:2,d:2}[k];if(z===undefined)return false;remar(z);return true},
  pintar:(c,t)=>{const Z=FASE8.lapiz
   if(fase==='mirar'&&t>=desde){if(i<S.length){destello(S[i]);i++;desde=t+paso()}else fase='remar'}
   escena(c,t)
   for(let k=0;k<S.length;k++){Z.caja(c,320-S.length*11+k*22,8,16,8,'#21192b');Z.caja(c,322-S.length*11+k*22,10,12,4,k<van?'#ffd86a':'#4a4470')}
   const r=rayos[rayos.length-1];if(suave()&&fase==='mirar'&&r&&t-r.at<1800)Z.letra(c,i+': al '+NOMBRE[r.zona],320,40,{lado:'center',tam:20})
   else if(fase==='mirar')Z.letra(c,'Mirando…',320,40,{lado:'center',tam:14})}})}
 pinta()
}

// ───── La Abuela Lucera: primero quietos, después la taruya, al final la gaita.
const GESTOS=[['Quedarse quietos','Nadie mueve el remo. Ella sube un poco el hocico y resopla.'],['Ofrecerle taruya','Coge el lirio de agua con los labios, despacito, y lo mastica.'],['Tararear una gaita','Cierra los ojos. El lomo se le enciende entero, punto por punto.']]
function encuentro(){
 let confianza=Q().lucera?3:0,dice=Q().lucera?'La Abuela Lucera los reconoce y arrima el lomo a la lancha.':'Ahí está: la Abuela Lucera, la manatí que se traga los rayos. No la asusten.'
 sound('magia');destello(1)
 let pulso=now()+2200
 function gesto(i){
  if(i<confianza){dice='Eso ya lo hizo. Lo mira esperando otra cosa.';return pinta()}
  if(i!==confianza){dice=i===2&&confianza===0?'Se asustó del canto y se hundió a medias. Primero, calma.':'Todavía no. Huele, duda y se queda lejos. Primero hay que estarse quietos, después convidarla.';sound('menu');return pinta()}
  confianza++;dice=GESTOS[i][1];sound(confianza===3?'win':'menu');destello(i)
  if(confianza===3){const q=Q();if(!q.lucera){q.lucera=1;COMERCIO.ganar(s,40);COMERCIO.dar(s,'azabache',1);dice='Les deja en la borda una escama que alumbra y un azabache del fondo. +40 cacaos. Ya son de los suyos.';save();sync()}}
  pinta()
 }
 function pinta(){const q=Q();RONDA.mostrar({titulo:'La Abuela Lucera',subtitulo:q.lucera?'Amiga del lago':'Confianza '+confianza+' de 3',texto:dice,
  acciones:[...confianza<3?GESTOS.map(([n],i)=>[n,()=>gesto(i)]):[],[confianza<3?'Solo mirarla y volver':'Volver al muelle',()=>{if(!Q().vista){Q().vista=1;save()}cerrar()}]],volver:()=>{Q().vista=1;save();cerrar()},
  pintar:(c,t)=>{if(t>=pulso){destello(FASE8.azar('lu'+Math.floor(t/90),3));pulso=t+(suave()?3200:2000)}escena(c,t,{lucera:.45+confianza*.18})}})}
 const q=Q();q.encuentros++;q.vista=1;save();pinta()
}

// ───── Chinco y la lancha.
function salir(){
 const q=Q()
 if(!night())return MENU.abrir('De día el relámpago no se ve',[{n:'Esperar a que anochezca',f:()=>{MENU.cerrar();esperar();salir()}},{n:'Volver más tarde',f:()=>MENU.cerrar()}])
 MENU.abrir('La lancha de Chinco',[
  {n:'Salir a contemplar el relámpago',f:()=>{MENU.cerrar();contemplar()}},
  {n:q.oido?buena()?'Seguir la senda de la Abuela Lucera':'La senda de la Lucera (esta noche no)':'¿Qué más hay en el lago?',f:()=>{MENU.cerrar()
    if(!q.oido){q.oido=1;save();return habla('0:Mi mamá la llamaba la Abuela Lucera: una manatí vieja que come relámpago.|0:Cuando le da hambre, los rayos caen en orden. Uno los sigue remando y la halla.|3:No la persigáis ni la puyéis, ¡qué molleja de delicada es! Vení en noche buena.')}
    if(!buena())return habla('0:Hoy caen regados, sin orden. Vení en '+(faltan()===1?'una jornada':faltan()+' jornadas')+' y los veréis hacer fila.')
    seguir(0)}},
  {n:'Mejor otro día',f:()=>MENU.cerrar()},
 ])
}
FASE8.modulo({id:'catatumbo',
 nuevo:()=>({oido:0,salidas:0,encuentros:0,vista:0,lucera:0}),
 objetos:PUEBLOS.map(p=>({k:p,en:l=>l.id===p,fijo:orilla,n:()=>'La lancha de Chinco',arte:[1,0],usar:salir})),
 gente:[{k:'chinco',en:l=>l.id==='cabimas',fijo:l=>{const [x,y]=orilla(l);return [[1,0],[-1,0],[0,-1],[0,1],[1,-1],[-1,-1],[2,0],[-2,0]].map(([a,b])=>[x+a,y+b]).find(([a,b])=>SE_PISA.includes(l.rejilla[b]?.[a]))||[x,y]},id:CHINCO,nombre:'Chinco',dice:()=>Q().lucera?'1:¡La Lucera os saludó! En este lago eso vale más que un título.':night()?'1:¡Mirá cómo alumbra hoy! Vení, que la lancha está lista.':'0:De noche salgo. Vos sabéis: el faro de aquí no lo prende nadie, se prende solo.',abre:salir,pide:()=>!Q().oido}],
 cielo(l){
  if(!PUEBLOS.includes(l.id)||!night()||!Q().lucera)return
  const [x,y]=orilla(l),R=l.rejilla,d=[[0,1],[1,0],[-1,0],[0,-1]].find(([a,b])=>R[y+b]?.[x+a]==='w')||[0,1],im=ART['f8-catatumbo']
  if(!im){pide('f8-catatumbo');return}
  ctx.globalAlpha=motion.matches?.7:.5+.4*Math.sin(now()/800);spr(ctx,im,128,0,64,64,(x+d[0]*2)*32-16,(y+d[1]*2)*32-32,1);ctx.globalAlpha=1
 },
 noticias:()=>Q().oido&&!Q().lucera&&buena()?['Chinco dice que esta noche los relámpagos caen en fila sobre el lago.']:[],
 diario:()=>[{n:'La Abuela Lucera',cara:()=>CHINCO,si:()=>!!Q().oido,dice:()=>{const q=Q();return q.lucera?['Les ganaron la confianza: quietos, taruya y gaita.','De noche se le ve alumbrar junto a la orilla.']:q.vista?['La vieron entre los destellos.','Todavía no se les arrima.']:['Chinco cuenta que come relámpagos.','Cada tres jornadas caen en orden.']}}],
 final:()=>Q().lucera?[{orden:48,quien:'Chinco, en el lago',texto:'Cuando el cielo se prende apaga el motor y saluda al agua. A veces el agua le contesta.',lugar:'cabimas',x:22,y:20,gente:[CHINCO],hora:15}]:[],
 sitios:{orilla,secuencia,salir,contemplar,seguir,luz,destello,rayos:()=>rayos,buena}
})
})()
