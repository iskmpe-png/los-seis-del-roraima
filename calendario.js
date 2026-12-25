'use strict';
// El calendario del viaje: meses, verano e invierno del llano, fiestas, horarios, vecinos que vuelven a casa, perros, palomas, huellas y globos.
// Se carga después de vivo.js; igual que él, usa las funciones de dibujo de game.js cuando ya está todo cargado.
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre']
const FIESTAS=Array.isArray(DATOS.fiestas)?DATOS.fiestas:[],ESTACIONES=DATOS.estaciones||{},HUELLAS=DATOS.huellas||{}
// Cada jornada de 18 horas de juego es un mes. El viaje empieza en mayo, con el Velorio de la Cruz bajo el samán.
const JORNADA=18,mes=(c=s.clock)=>(4+Math.floor(c/JORNADA))%12+1,nombreMes=m=>MESES[m-1],mayuscula=t=>t[0].toUpperCase()+t.slice(1)
const fiestasDe=m=>FIESTAS.filter(f=>f.mes===m)
const temporadaDe=(id,m=mes())=>!ESTACIONES[id]?null:m<=3?'seca':m>=6&&m<=9?'lluvia':null
// Lo que hay en el lugar se fija al llegar: ni la sabana se inunda ni la fiesta aparece bajo los pies del grupo.
let vista={lugar:null,temporada:null,fiesta:null}
const fiestaAqui=()=>vista.lugar===s.lugar?vista.fiesta:null
const temporadaAqui=(id=s.lugar)=>vista.lugar===id?vista.temporada:temporadaDe(id)
function fijarFecha(id=s.lugar){
 vista={lugar:id,temporada:temporadaDe(id),fiesta:fiestasDe(mes()).find(f=>f.lugar===id)||null}
}
// Pasa la fecha sin moverse del sitio (esperar la noche): solo si nada nuevo cae encima del grupo.
function mudarFecha(){
 const antes=vista
 if(temporadaDe(s.lugar)===antes.temporada&&fiestasDe(mes()).find(f=>f.lugar===s.lugar)===(antes.fiesta||undefined))return
 fijarFecha()
 if(estorbos().has(s.y*1000+s.x)||!SE_PISA.includes(celda(s.x,s.y))){vista=antes;return}
 pedirLugar(s.lugar);poblar();poblarVias(plano())
 if(vista.fiesta&&vista.fiesta!==antes.fiesta)llegarAFiesta()
}
// ---- Sabana inundada: en invierno parte de la hierba alta es agua que se vadea.
const aguas=new Map()
function anegada(l,x,y){
 if(vista.temporada!=='lluvia'||vista.lugar!==l.id)return false
 if(!aguas.has(l.id))aguas.set(l.id,new Set((ESTACIONES[l.id].agua||[]).map(c=>{const [a,b]=c.split(',').map(Number);return b*1000+a})))
 return aguas.get(l.id).has(y*1000+x)
}
// Nueve horas de 80 s de luz y nueve de 40 s de noche. Sólo avanza mientras se juega.
const RELOJ=(()=>{
 let anterior=null,partida=null
 const duracion=()=>night()?40000:80000
 const fraccion=()=>Math.min(.99999,(s.restoHora||0)/duracion())
 function avanzar(t){
  const dt=anterior===null||partida!==s?0:Math.max(0,t-anterior)
  anterior=t;partida=s
  if(document.hidden===true||mode==='intro'||mode==='elegir'||hayDialogo()||panel()||PLANO.estado===2)return
  s.jugado=(s.jugado||0)+dt
  s.restoHora=(s.restoHora||0)+dt
  while(s.restoHora>=duracion()){
   s.restoHora-=duracion()
   s.clock++
   if(s.clock%18===0&&mode==='world'&&!s.fight)mudarFecha()
   if(mode==='world')el('title').textContent=plano().nombre+' · '+hora()+' · '+weather[sky()]
  }
 }
 function amanecer(){s.clock=(Math.floor(s.clock/18)+1)*18;s.restoHora=0;mudarFecha()}
 function tiempo(){
  const id=aqui(),zona=LUGARES[id]?.paisaje,dia=Math.floor(s.clock/18)
  const humedad=['amazonas','gransabana'].includes(zona)?.67:zona==='coro'?.06:zona==='costa'?.19:zona==='andes'?.38:.28
  const p=zona==='llanos'?(mes()<=3?0:mes()>=6&&mes()<=9?.52:.16):humedad
  // La ventana de lluvia se comparte entre regiones: salir de una casa no relanza el sorteo.
  const horaLocal=s.clock%18+fraccion(),fase=4+Math.floor(visualSeed(dia+451)*5)
  if(horaLocal>=fase&&horaLocal<fase+.85&&visualSeed(732+dia)<p)
   return zona==='maracaibo'||visualSeed(dia+67)<.2?4:1
  if(zona==='andes'&&(horaLocal<1.6||horaLocal>=13))return 2
  return (dia+Math.floor(horaLocal/5))%3===0&&!(zona==='llanos'&&mes()>=6&&mes()<=9)?0:3
 }
 document.addEventListener('visibilitychange',()=>{anterior=null})
 return {avanzar,fraccion,amanecer,tiempo}
})()
// Nombre de cada capa del lugar, con la de su temporada si la tiene.
const hojaDe=(n,id=s.lugar)=>{if(id==='santarosalia')return 'lugar-'+id+(n!=='vida'&&BARRAGAN.medalla()?'-libre-':'-')+n;const t=(n==='suelo'||n==='frente')&&temporadaAqui(id);return 'lugar-'+id+'-'+n+(t?'-'+t:'')}
// ---- Fiestas: capas sobre el mapa, comparsa que baila y gente de visita.
const clavesFiesta=f=>['suelo','frente','luz'].filter(c=>f[c]).map(c=>'fiesta-'+f.lugar+'-'+c).concat(f.vida?.length?['fiesta-'+f.lugar+'-vida']:[],[...new Set((f.comparsa||[]).map(c=>'comparsa-'+c.id))])
function capaFiesta(n,g=ctx){
 const f=fiestaAqui(),im=f?.[n]&&ART['fiesta-'+f.lugar+'-'+n]
 if(!im)return
 const {x,y}=f[n],a=Math.max(0,cam.x-x),b=Math.max(0,cam.y-y),w=Math.min(im.width-a,VISTA.w+Math.min(0,cam.x-x)),h=Math.min(im.height-b,VISTA.h+Math.min(0,cam.y-y))
 if(w>0&&h>0)g.drawImage(im,a,b,w,h,x+a,y+b,w,h)
}
const estorbos=()=>{const f=fiestaAqui(),o=new Set();if(f){for(const [x,y] of f.solidas||[])o.add(y*1000+x);for(const c of f.comparsa||[])o.add(c.y*1000+c.x)}return o}
function comparsa(){
 return (fiestaAqui()?.comparsa||[]).filter(c=>seVe(c.x*T,c.y*T)).map((c,i)=>{
  const im=ART['comparsa-'+c.id],w=im?im.width/8:48,x=c.x*T+16,y=pies(c.y),k=motion.matches?0:Math.floor((now()+(i%3)*37)/(c.ms||150))%8
  const figura=()=>im&&spr(ctx,im,k*w,0,w,56,x-w/2,y-52)
  return {x,y,ancho:w/2,figura,dibuja(){oval(ctx,x,y,w*.3,5,'#1a113060');figura()}}
 })
}
// La primera vez que se vive cada fiesta alguien brinda algo de la tierra.
const BRINDIS={barquisimeto:'chivo',andes:'pisca',elorza:'cachapa',caracas:'golfeado',saman:'papelon',valencia:'tequenos',costa:'pescado',bocono:'guayoyo',porlamar:'empanada',barinas:'cachapa',maracaibo:'patacon',cabimas:'hallaca',canaima:'besitos'}
function llegarAFiesta(soloNueva){
 const f=fiestaAqui()
 if(!f||soloNueva&&s.fiestas.includes(f.lugar))return
 const nueva=!s.fiestas.includes(f.lugar),don=BRINDIS[f.lugar]
 presentar('¡Fiesta! '+f.nombre,f.dato||'')
 if(!nueva)return
 s.fiestas.push(f.lugar)
 if(COMERCIO.OBJETOS[don]&&COMERCIO.dar(s,don))avisarLuego('¡'+f.nombre+'! Les brindan '+COMERCIO.OBJETOS[don].n.toLowerCase()+'.')
}
// Aviso al cambiar de mes: qué se celebra y cómo está la sabana.
let mesVisto=null
function anunciarMes(){
 const m=mes()
 if(mesVisto===m)return
 if(mesVisto===null){mesVisto=m;return}
 if(dialogue||victory||ocupado()||brindis||porDecir.length)return
 mesVisto=m
 const f=fiestasDe(m),sabana=m===1?' La sabana se seca.':m===6?' La sabana se inunda.':''
 avisar(mayuscula(nombreMes(m))+'. '+(f.length?f.map(f=>f.nombre+' en '+LUGARES[f.lugar].nombre).join(' y ')+'.':'Mes tranquilo.')+sabana)
}
const fechaLarga=()=>{const m=mes(),f=fiestasDe(m);return mayuscula(nombreMes(m))+(f.length?': '+f.map(f=>f.nombre+' en '+LUGARES[f.lugar].nombre).join(' y '):'')}
// ---- Horarios: de noche cierran tiendas, talleres y museos. Salud, iglesias, posadas y areperas siguen abiertas.
const CIERRAN=/^(int-(abasto|bodega|museo|aula|taller|musica|capitolio|panteon|juares|casapaez|baralt)$|mercado-)/
// A lo oscuro solo se entra de noche.
const cerrado=p=>p.noche?!night():night()===1&&CIERRAN.test(p.a)
const avisoCierre=p=>p.noche?'De día no hay nada aquí… pero el aire huele raro. Quizá de noche.':'Cerrado hasta el amanecer. '+(/abasto|bodega/.test(p.a)?'Vuelva de día, o espere en el menú.':'De noche atienden la arepera, la posada y el hospital.')
function letrerosCierre(){
 if(!night()||!afuera())return
 for(const p of plano().puertas)if(cerrado(p)&&seVe(p.x*T,p.y*T,40)){
  const x=p.x*T+16,y=p.y*T+4
  box(x-25,y-8,50,14,ink);box(x-24,y-7,48,12,'#a8322e');box(x-24,y-7,48,1,'#e8705e');pixelText('Cerrado',x,y+4,{align:'center',escala:1,color:cream})
 }
}
// ---- Vecinos que vuelven a casa al caer la noche y salen por la mañana.
const HOGAR=/^int-(humilde|colonial|andina|costa|apto|posada)/
const seRecoge=g=>g.pasea&&!g.reto&&!g.hace&&!/^guia-/.test(g.id)&&visualSeed(g.x*131+g.y*17)<.72
const hogares=new Map()
// La casa de cada quien: la puerta de vivienda más cercana andando por la acera.
function hogarDe(l,g){
 const k=l.id+':'+g.x+','+g.y
 if(!hogares.has(k)){
  const camino=senda(l,g,(x,y)=>{const p=puertaEn(x,y,l);return p&&HOGAR.test(p.a)})
  hogares.set(k,camino?{x:camino.at(-1)[0],y:camino.at(-1)[1]}:null)
 }
 return hogares.get(k)
}
// Camino más corto por el suelo del lugar hasta la primera casilla que cumpla «meta».
function senda(l,de,meta,tope=1400){
 const visto=new Map([[de.y*1000+de.x,null]]),q=[{x:de.x,y:de.y}]
 for(const p of q){
  if(meta(p.x,p.y)&&(p.x!==de.x||p.y!==de.y)){const r=[];for(let c=p;c;c=visto.get(c.y*1000+c.x))r.unshift([c.x,c.y]);return r}
  if(q.length>tope||p!==q[0]&&celda(p.x,p.y,l)==='d')continue
  for(const i of [4,1,3,0]){const x=p.x+dirs[i][0],y=p.y+dirs[i][1],k=y*1000+x;if(!visto.has(k)&&'.+ed'.includes(celda(x,y,l))){visto.set(k,p);q.push({x,y})}}
 }
 return null
}
let recogidos=[]
const vecinoNuevo=g=>({g,x:g.x,y:g.y,a:0,b:0,at:-1e9,dir:0,prox:now()+1200+visualSeed(g.x*97+g.y)*2600})
// Al llegar de noche, quien se recoge ya está en casa.
function repartirNoche(l){
 recogidos=[]
 if(!afuera(l)||!night()||fiestaAqui())return
 vecinos=vecinos.filter(v=>{
  if(!seRecoge(v.g)||!hogarDe(l,v.g))return true
  recogidos.push(v);return false
 })
}
// Quién duerme tras esa puerta, para encontrarlo dentro.
const enCasa=(l,p)=>afuera(l)&&night()&&!fiestasDe(mes()).some(f=>f.lugar===l.id)?l.gente.filter(g=>{if(!seRecoge(g))return false;const h=hogarDe(l,g);return h&&h.x===p.x&&h.y===p.y}):[]
function recogerse(){
 if(!afuera()||fiestaAqui())return
 const l=plano(),t=now(),noche=night()===1
 if(noche)for(const v of vecinos){
  if(v.rumbo||!seRecoge(v.g)||dialogue?.v===v)continue
  const h=hogarDe(l,v.g)
  if(h){v.rumbo=senda(l,v,(x,y)=>x===h.x&&y===h.y);v.prox=t+visualSeed(v.g.x*7+v.g.y*3)*9000;if(!v.rumbo)v.rumbo=[];else v.rumbo.shift()}
 }
 else if(recogidos.length&&t>=(recogidos.prox||0)){
  recogidos.prox=t+700
  const v=recogidos.shift(),h=hogarDe(l,v.g)
  if(!ocupada(h.x,h.y+1)&&!ocupada(h.x,h.y)){
   Object.assign(v,{x:h.x,y:h.y,a:0,b:0,at:-1e9,rumbo:senda(l,h,(x,y)=>x===v.g.x&&y===v.g.y)||[],vuelve:true,prox:t+200});v.rumbo.shift();vecinos.push(v)
  }else recogidos.push(v)
 }
 for(const v of [...vecinos]){
  if(!v.rumbo||t<v.prox)continue
  // Si cambió la luz a medio camino, da la vuelta.
  if(!!v.vuelve===noche){
   v.rumbo=noche?null:senda(l,v,(x,y)=>x===v.g.x&&y===v.g.y);v.vuelve=!!v.rumbo;v.rumbo?.shift();continue
  }
  const paso=v.rumbo[0]
  if(!paso){
   if(noche&&celda(v.x,v.y)==='d'){vecinos.splice(vecinos.indexOf(v),1);recogidos.push(v);if(seVe(v.x*T,v.y*T,0))sound('puerta')}
   else{v.rumbo=noche?[]:null;v.vuelve=false;v.prox=t+1500}
   continue
  }
  v.prox=t+(motion.matches?200:430)
  const [x,y]=paso,a=x-v.x,b=y-v.y
  if(Math.abs(a)+Math.abs(b)!==1){v.rumbo=noche?null:[];continue}
  v.dir=b>0?0:b<0?3:a<0?1:2
  if(ocupada(x,y)||enVia(x,y)&&pisado(x,y)){v.tropiezo=(v.tropiezo||0)+1;if(v.tropiezo<7)continue}
  v.tropiezo=0;v.rumbo.shift();Object.assign(v,{x,y,a,b,at:t,n:(v.n||0)+1})
 }
}
const ocupada=(x,y)=>s.x===x&&s.y===y||estela.slice(0,seguidores().length).some(e=>e.x===x&&e.y===y)||vecinos.some(v=>v.x===x&&v.y===y)
// ---- Huecos de plaza: casillas rodeadas de suelo por los ocho lados, donde algo puede estar sin cerrar el paso.
const huecosDe=new Map()
function huecos(l){
 if(!huecosDe.has(l.id)){
  const o=[],seco=(x,y)=>'.+'.includes(celda(x,y,l)),vias=trazarVias(l),via=(x,y)=>vias.some(v=>(v.h?y:x)===v.fila)
  const visto=new Set([l.entrada.y*1000+l.entrada.x]),q=[{...l.entrada,d:0}]
  for(const p of q){
   const {x,y,d}=p;let libre=d>3&&!via(x,y)&&!(GRANDE(l)&&celda(x,y,l)==='+')
   for(let b=-1;b<2&&libre;b++)for(let a=-1;a<2;a++)if(!seco(x+a,y+b))libre=false
   if(libre&&![...l.gente,...l.cofres,...l.carteles,...(l.parada?[l.parada]:[]),...(l.teleferico?[l.teleferico]:[])].some(c=>dist(c,p)<3)&&!l.puertas.some(c=>dist(c,p)<3)
    &&!FIESTAS.some(f=>f.lugar===l.id&&[...(f.solidas||[]).map(([x,y])=>({x,y})),...(f.comparsa||[]),...(f.gente||[])].some(c=>dist(c,p)<2)))o.push({x,y,d})
   for(const [a,b] of dirs){const k=(y+b)*1000+x+a;if(!visto.has(k)&&'.+e'.includes(celda(x+a,y+b,l))){visto.add(k);q.push({x:x+a,y:y+b,d:d+1})}}
  }
  huecosDe.set(l.id,o)
 }
 return huecosDe.get(l.id)
}
// Varios sitios separados entre sí, siempre los mismos en cada lugar.
function reparto(l,n,semilla,lejos=7,usados=[]){
 const lista=huecos(l).map(p=>({p,o:visualSeed(semilla+p.x*37+p.y*1009)})).sort((a,b)=>a.o-b.o),r=[]
 for(const {p} of lista)if(r.length<n&&![...r,...usados].some(q=>dist(p,q)<(q.r||lejos)))r.push(p)
 return r
}
const PRIMO=l=>[...l.id].reduce((a,c)=>a*31+c.charCodeAt(0)&0xffff,7)
const GRANDE=l=>['ciudad','metropoli'].includes(l.tipo)
// ---- Bandadas: picotean en la plaza y levantan vuelo cuando alguien se acerca.
let bandadas=[],perros=[]
function poblarAnimales(l){
 bandadas=[];perros=[]
 if(!alAire(l)||l.tipo==='rio'||typeof l.rejilla==='undefined')return
 // La llamita de Aurora elige primero: los animales no se le ponen encima.
 const n=PRIMO(l),luz=(RECUERDOS[l.id]?reparto(l,1,n+900,8):[]).map(p=>({...p,r:4}))
 for(const p of reparto(l,l.tipo==='metropoli'?3:l.tipo==='ciudad'?2:1,n,7,luz)){
  const m=5+Math.floor(visualSeed(n+p.x)*3)
  bandadas.push({x:p.x*T+16,y:p.y*T+20,estado:'suelo',at:-1e9,aves:Array.from({length:m},(_,i)=>({x:Math.round((visualSeed(n+i*7+p.x)-.5)*70),y:Math.round((visualSeed(n+i*11+p.y)-.5)*44),z:visualSeed(n+i*13),d:visualSeed(n+i*17)<.5?-1:1}))})
 }
 if(afuera(l))for(const p of reparto(l,l.tipo==='metropoli'?2:1,n+5000,9,[...luz,...bandadas.map(b=>({x:b.x>>5,y:b.y>>5,r:4}))]))
  perros.push({id:1+(n+perros.length)%4,x:p.x,y:p.y,ox:p.x,oy:p.y,px:p.x*T+16,py:pies(p.y),dir:0,at:-1e9,estado:'pasea',prox:now()+2000,cansado:0})
 if(bandadas.length)pide('paloma');for(const p of perros)pide('perro-'+p.id)
}
const VUELO=1700,ATERRIZA=1000
function revolotear(){
 const t=now(),yo=posicion(),noche=luzAhora().noche>.6
 for(const b of bandadas){
  const lejos=Math.hypot(yo.x-b.x,yo.y-b.y)
  if(b.estado==='suelo'&&(lejos<74||noche)){b.estado='vuelo';b.at=t;b.hacia=yo.x<b.x?1:-1;if(lejos<200)sound('aleteo')}
  else if(b.estado==='vuelo'&&t-b.at>VUELO){b.estado='lejos';b.at=t}
  else if(b.estado==='lejos'&&t-b.at>11000&&lejos>190&&!noche){b.estado='baja';b.at=t}
  else if(b.estado==='baja'&&t-b.at>ATERRIZA){b.estado='suelo';b.at=t}
 }
}
function palomas(aire){
 const im=ART.paloma
 if(!im)return []
 const t=motion.matches?0:now(),lista=[]
 for(const b of bandadas){
  if(b.estado==='lejos'||(b.estado!=='suelo')!==aire||!seVe(b.x,b.y,260))continue
  for(const a of b.aves){
   const x=b.x+a.x,y=b.y+a.y
   if(!aire){
    const q=(t/1000+a.z*9)%6,anda=q>4.4,k=anda?4+Math.floor(t/110+a.z*4)%4:q<2.6?Math.floor(t/170+a.z*4)%4:0
    lista.push({x,y,ancho:8,dibuja(){oval(ctx,x,y,6,2,'#1a113050');spr(ctx,im,k*24,0,24,24,x-12,y-22,1,a.d<0)}})
   }else{
    const p=b.estado==='vuelo'?(t-b.at)/VUELO:1-(t-b.at)/ATERRIZA,u=Math.max(0,Math.min(1,p*1.15-a.z*.15)),X=Math.round(x+b.hacia*(u*230+a.z*60*u)),Y=Math.round(y-190*u*(1.3-.5*u)-24*u*a.z)
    if(motion.matches)continue
    lista.push({x,y,dibuja(){ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,(1-u)*3));spr(ctx,im,Math.floor(now()/62+a.z*8)%8*24,24,24,24,X-12,Y-22,1,b.hacia*(b.estado==='baja'?-1:1)<0);ctx.restore()}})
   }
  }
 }
 return lista
}
// ---- Perros de la calle: pasean, siguen un rato a quien pasa y se dejan acariciar.
const SIGUE=60
function moverPerro(p,x,y){
 const de=lugarPerro(p);p.dir=rumbo(x-p.x,y-p.y,p.dir);Object.assign(p,{px:de.x,py:de.y,x,y,at:now()})
}
function lugarPerro(p){
 const X=p.x*T+16,Y=pies(p.y),k=motion.matches?1:Math.min(1,(now()-p.at)/(p.estado==='sigue'?190:430))
 return {x:Math.round(p.px+(X-p.px)*k),y:Math.round(p.py+(Y-p.py)*k),anda:k<1&&(X!==p.px||Y!==p.py)}
}
function pasearPerros(){
 const t=now()
 for(const p of perros){
  const noche=night()===1
  if(p.estado==='sigue'){
   // Camina al final del séquito, como uno más.
   const e=estela[seguidores().length]
   if(s.steps>=p.hasta||!afuera()){p.estado='sentado';p.at=-1e9;p.px=p.x*T+16;p.py=pies(p.y);p.prox=t+7000;p.cansado=t+25000;p.dir=0;continue}
   if(e&&(e.x!==p.x||e.y!==p.y)&&t-p.at>150&&'.+eg'.includes(celda(e.x,e.y)))moverPerro(p,e.x,e.y)
   continue
  }
  if(p.estado==='sentado'){if(t>p.prox&&!noche)p.estado='pasea';if(noche&&t-(p.zeta||0)>6000&&dist(p,s)<8){p.zeta=t;globo('dormido',()=>{const q=lugarPerro(p);return {x:q.x,y:q.y-20}})}}
  else if(noche){p.estado='sentado';p.prox=t+3000;p.dir=0;continue}
  if(!noche&&dist(p,s)<=2&&t>p.cansado&&!enBici()&&estela.length>seguidores().length){amigarse(p);continue}
  if(p.estado!=='pasea'||t<p.prox)continue
  p.prox=t+900+azar()*2600
  const [a,b]=[[0,1],[-1,0],[1,0],[0,-1]][Math.floor(azar()*4)],x=p.x+a,y=p.y+b
  if(Math.abs(x-p.ox)>4||Math.abs(y-p.oy)>3||!'.+'.includes(celda(x,y))||solidas().has(y*1000+x)||enVia(x,y)||s.x===x&&s.y===y)continue
  moverPerro(p,x,y)
 }
}
function amigarse(p){
 p.estado='sigue';p.hasta=s.steps+SIGUE;p.prox=0;globo('corazon',()=>{const q=lugarPerro(p);return {x:q.x,y:q.y-20}});sound('ladra')
}
function perro(p){
 const im=ART['perro-'+p.id],{x,y,anda}=lugarPerro(p),t=motion.matches?0:now(),k=p.estado==='sentado'||!anda&&p.estado==='sigue'?4+Math.floor(t/260)%2:anda?Math.floor(t/95)%4:0
 const figura=()=>im&&spr(ctx,im,k*32,p.dir*32,32,32,x-16,y-29)
 return {x,y,ancho:12,figura,dibuja(){if(!im)return;oval(ctx,x,y,10,3,'#1a113060');figura()}}
}
// ---- Huellas: en la arena, la nieve y la tierra suelta quedan unos segundos.
const TINTA_HUELLA={arena:'#a97b4a',nieve:'#8fa3cc',tierra:'#7a4f38'},DURA_HUELLA=15000
let huellas=[]
const dejaHuella=(x,y)=>HUELLAS[s.lugar]?.filas?.[y]?.[x]==='x'
function pisarEn(x,y,dir){
 const [a,b]=casillaDe(x,y);if(!dejaHuella(a,b))return
 huellas.push({x:Math.round(x),y:Math.round(y)-1,dir,at:now(),n:s.steps});if(huellas.length>70)huellas.shift()
}
function pintaHuellas(){
 if(!huellas.length)return
 const t=now(),c=TINTA_HUELLA[HUELLAS[s.lugar]?.tipo]||TINTA_HUELLA.tierra
 huellas=huellas.filter(h=>t-h.at<DURA_HUELLA)
 ctx.save()
 for(const h of huellas){
  if(!seVe(h.x,h.y,20))continue
  const vertical=h.dir===0||h.dir===3
  ctx.globalAlpha=.7*Math.min(1,(DURA_HUELLA-(t-h.at))/5000)
  // Dos pisadas por casilla: quien va delante y quien lo sigue.
  for(const [i,u] of [[0,-9],[1,1]])for(const lado of [-1,1]){
   const paso=u+(lado>0?5:0)+i,X=vertical?h.x+lado*4-1+i*lado:h.x+paso,Y=vertical?h.y+paso-4:h.y+lado*3-3+i*lado
   if(vertical){box(X,Y,3,4,c);box(X,Y+4,3,1,'#fff6d8')}else{box(X,Y,4,2,c);box(X,Y+2,4,1,'#fff6d8')}
  }
 }
 ctx.restore()
}
// ---- Globos de emoción sobre las cabezas.
const GLOBOS=['exclama','pregunta','corazon','nota','gota','enojo','dormido','idea','risa','hambre','frio','puntos','estrella','ayuda']
let globos=[]
// «ancla» devuelve el punto del mapa donde apoya la punta; sigue a quien se mueve.
function globo(tipo,ancla,dura=2100){
 if(globos.length>5)globos.shift()
 pide('globos');globos.push({f:Math.max(0,GLOBOS.indexOf(tipo)),ancla,at:now(),dura})
}
function pintaGlobos(){
 const t=now(),im=ART.globos;globos=globos.filter(g=>t-g.at<g.dura)
 if(!im||dialogue)return
 for(const g of globos){
  const p=g.ancla(),e=t-g.at
  if(!p||!seVe(p.x,p.y,30))continue
  const k=motion.matches?2:e<110?0:e<220?1:g.dura-e<110?1:2+Math.floor(e/320)%2
  spr(ctx,im,k*24,g.f*24,24,24,Math.round(p.x-12),Math.round(p.y-24))
 }
}
const cabezaDe=v=>()=>{if(!vecinos.includes(v))return null;const f=vecino(v);return {x:f.x+10,y:f.y-36}}
const cabezaMia=()=>{const f=jugador();return {x:f.x+10,y:f.y-36}}
// Un compañero del séquito; si no se ve ninguno, quien encabeza.
const cabezaAmiga=(i=0)=>()=>{const f=sequito()[i];return f?{x:f.x+10,y:f.y-36}:cabezaMia()}
const ANIMO={1:'nota',3:'gota',4:'enojo'}
let sentirAt=0,quieto=0,ultimoPaso=-1
// Una vez cada medio segundo se mira si alguien tiene algo que sentir.
function sentir(){
 const t=now()
 if(t-sentirAt<500)return
 sentirAt=t
 if(s.steps!==ultimoPaso){ultimoPaso=s.steps;quieto=t}
 for(const v of vecinos)if(!v.saludo&&dist(v,s)<=3&&!v.rumbo?.length){
  v.saludo=true
  const g=v.g,tono=+(/^(\d):/.exec(g.dice||'')?.[1]||0)
  if(g.reto&&!s.retos.includes(claveDe(g.x,g.y)))globo('enojo',cabezaDe(v))
  else if(g.hace==='cura')globo('ayuda',cabezaDe(v))
  else if(night()&&g.pasea)globo('dormido',cabezaDe(v))
  else globo(fiestaAqui()?'nota':ANIMO[tono]||(visualSeed(g.x+g.y*53)<.4?'puntos':'risa'),cabezaDe(v))
  return
 }
 if(t-(sentir.libre||0)<14000)return
 const l=plano(),e=espanto(),cerca=e&&dist({x:apartado(l,'gr')[0],y:apartado(l,'gr')[1]},s)<7
 const que=cerca?'exclama':/^aguilas/.test(l.id)?'frio':fiestaAqui()?'nota':t-quieto>24000?'dormido':/arepera|posada/.test(l.id)?'hambre':afuera()&&mojado>.7?'gota':s.team.concat(s.heroes).some(m=>m.hp<m.max*.35)?'ayuda':null
 if(que){sentir.libre=t;globo(que,cabezaAmiga(Math.floor(azar()*2)))}
}
// ---- Todo lo anterior, una vez por fotograma en el mundo.
function vivirCalendario(){
 anunciarMes();revolotear()
 if(!dialogue&&!postal){recogerse();pasearPerros()}
 if(!dialogue&&!postal&&!victory)sentir()
}
