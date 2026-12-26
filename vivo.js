'use strict';
// Lo que da vida al mundo: luz que cambia poco a poco, charcos, tráfico, teleférico, séquito, ropa, fondos en capas, postales y marcos.
// Se carga después de mundo.js y antes de game.js; usa las funciones de dibujo de este último cuando ya está todo cargado.
const rgbDe=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))
const mezclar=(a,b,t)=>{const A=rgbDe(a),B=rgbDe(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
// Azar propio: no altera la suerte de los encuentros.
let sorteo=0
const azar=()=>visualSeed(++sorteo*7919)
// ---- Luz: 18 horas de juego. Cada fila: hora, tono del aire, tinte de las figuras, farol del grupo, luces encendidas y cuánto hay de noche.
const LUCES=[
 [0,'#f6d9d2','#fbeae4',.12,.3,.25],[1,'#fff2ea','#ffffff',0,.05,0],[2,'#fffefb','#ffffff',0,0,0],[5,'#fffefb','#ffffff',0,0,0],
 [6.4,'#ffdcae','#fff0dc',.1,.25,.05],[8,'#ffb98a','#ffdcc0',.3,.65,.2],[9.2,'#cf9cae','#e2c8d6',.48,.88,.6],[10.4,'#958abb','#c0b9e4',.6,1,1],
 [16.2,'#958abb','#c0b9e4',.6,1,1],[17.2,'#b9a0c2','#d9cbe6',.42,.7,.7],[18,'#f6d9d2','#fbeae4',.12,.3,.25]
]
let relojVisto=null,relojAt=0,luzVista=null
// El reloj del juego salta (combates, viajes, esperas); el que se ve lo alcanza sin brusquedad.
function avanzarReloj(t){
 const meta=s.clock+RELOJ.fraccion(),dt=Math.min(.1,Math.max(0,(t-relojAt)/1000));relojAt=t
 if(relojVisto===null||motion.matches||Math.abs(meta-relojVisto)>14)relojVisto=meta
 else{const d=meta-relojVisto,paso=Math.min(3.2,Math.max(.25,Math.abs(d)*1.5))*dt;relojVisto=Math.abs(d)<=paso?meta:relojVisto+Math.sign(d)*paso}
}
function luzAhora(){
 const q=BARRAGAN.deNoche()?13.5:Math.round((relojVisto??s.clock)*8)/8
 if(luzVista?.q===q)return luzVista
 const h=(q%18+18)%18,i=LUCES.findIndex((f,n)=>h<LUCES[n+1][0]),a=LUCES[i],b=LUCES[i+1],p=(h-a[0])/(b[0]-a[0]),n=k=>a[k]+(b[k]-a[k])*p,c=k=>{const v=mezclar(a[k],b[k],p);return v==='#ffffff'?null:v}
 return luzVista={q,tono:c(1),figuras:c(2),farol:n(3),faros:n(4),noche:n(5)}
}
// Lo que solo sale a cierta hora (guácharos de noche, mariposas de día) o según esté Santa Rosalía, ocupada o libre.
const aSuHora=v=>!v.cuando||(v.cuando==='libre'||v.cuando==='ocupado'?BARRAGAN.medalla()===(v.cuando==='libre'):(luzAhora().noche>.5)===(v.cuando==='noche'))
// ---- Lluvia: el suelo se moja poco a poco y los charcos reflejan a quien pasa.
let mojado=0
const llueve=()=>['Lluvia','Tormenta'].includes(weather[sky()])
function mojar(dt){
 const meta=alAire()&&llueve()?1:0
 mojado=motion.matches?meta:meta>mojado?Math.min(1,mojado+dt/5):Math.max(0,mojado-dt/14)
}
const charcosDeLugar=new Map()
function charcosDe(l){
 if(!charcosDeLugar.has(l.id)){
  const lista=[],n=[...l.id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7),seco=(x,y)=>'.+'.includes(celda(x,y,l))
  for(let y=2;y<l.h-1;y++)for(let x=1;x<l.w-2;x++){
   const z=i=>visualSeed(n+y*911+x*13+i*5003)
   if(z(0)<.075&&seco(x,y)&&seco(x+1,y)&&!l.puertas.some(p=>dist(p,{x,y})<3)&&!lista.some(c=>Math.abs(c.x-x*T-32)<120&&Math.abs(c.y-y*T-16)<56))
    lista.push({x:x*T+30+Math.round(z(1)*8),y:y*T+12+Math.round(z(2)*8),rx:18+Math.round(z(3)*14),ry:6+Math.round(z(4)*4),z:z(5)})
  }
  charcosDeLugar.set(l.id,lista)
 }
 return charcosDeLugar.get(l.id)
}
// Contorno del charco en filas de 2 píxeles: dos óvalos montados.
function orilla(c,k){
 const filas=[],ry=Math.max(2,Math.round(c.ry*k/2)*2),rx=c.rx*k
 for(let v=-ry;v<ry;v+=2){
  const u=(v+1)/ry,a=Math.sqrt(Math.max(0,1-u*u)),b=Math.sqrt(Math.max(0,1-(u*1.5-.4)**2))
  const x0=Math.round(Math.min(-rx*a,rx*.35-rx*.95*b)/2)*2,x1=Math.round(Math.max(rx*a,b?rx*.35+rx*.95*b:0)/2)*2
  if(x1>x0)filas.push([c.x+x0,c.y+v,x1-x0])
 }
 return filas
}
function charcos(gente){
 if(mojado<.05)return
 const t=motion.matches?0:now(),L=luzAhora(),im=ART[hojaDe('luz')],cielo=mezclar(mezclar('#a9cfe0','#e8a98c',L.faros*(1-L.noche)),'#36438a',L.noche)
 for(const c of charcosDe(plano())){
  const k=Math.min(1,mojado*1.7-c.z*.7)
  if(k<.3||!seVe(c.x,c.y,50))continue
  const filas=orilla(c,k)
  ctx.save();ctx.globalAlpha=.34;for(const [x,y,w] of filas)box(x-2,y-1,w+4,3,'#241f3c')
  ctx.beginPath();for(const [x,y,w] of filas)ctx.rect(x,y,w,2)
  ctx.clip();ctx.globalAlpha=.62;box(c.x-70,c.y-14,140,28,cielo)
  ctx.globalAlpha=.5
  for(const a of gente)if(a.figura&&Math.abs(a.x-c.x)<c.rx*1.4+(a.ancho||16)&&a.y<=c.y+c.ry&&a.y+42>=c.y-c.ry){ctx.save();ctx.translate(0,2*a.y);ctx.scale(1,-1);a.figura();ctx.restore()}
  // Los faroles encendidos también se miran en el agua.
  if(im&&L.faros>.1){
   const x=Math.max(0,c.x-c.rx-14),y=Math.max(0,c.y-3*c.ry),w=Math.min(im.width-x,2*c.rx+44),h=2*c.ry
   ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=L.faros;ctx.translate(0,2*(c.y-c.ry));ctx.scale(1,-1);ctx.drawImage(im,x,y,w,h,x,y,w,h);ctx.restore()
  }
  ctx.globalAlpha=.55;const o=Math.round(2*Math.sin(t/620+c.x));box(c.x-c.rx+8+o,c.y-c.ry+3,12,1,'#ffffff');box(c.x+4-o,c.y+1,9,1,'#ffffff')
  if(llueve()&&t)for(let i=0;i<2;i++){
   const p=(t/760+c.z*3+i*.5)%1,n=Math.floor(t/760+c.z*3+i*.5),X=c.x+(visualSeed(n*3+i+c.x)-.5)*1.3*c.rx,Y=c.y+(visualSeed(n*5+i+c.y)-.5)*c.ry
   ctx.globalAlpha=.75*(1-p);raya(Array.from({length:13},(_,j)=>[X+(2+9*p)*Math.cos(j*Math.PI/6),Y+(1+4*p)*Math.sin(j*Math.PI/6)]),1,'#f2fbff',1)
  }
  ctx.restore()
 }
}
// ---- Tráfico: cada carril va de borde a borde; los vehículos frenan ante la gente, guardan distancia y ceden en los cruces.
const RITMO={moto:120,'moto-reparto':106,bici:58,carreta:34,autobus:66,buseta:74,camion:62,rustico:84}
let coches=[],vias=[]
const viasDe=new Map()
function trazarVias(l){
 if(!viasDe.has(l.id)){
  // Las filas pegadas de una misma calzada forman un grupo; un cruce es el encuentro de dos grupos.
  const grupo=eje=>{const f=[...new Set((l.trafico||[]).filter(c=>c.eje===eje).map(c=>c.fila))].sort((a,b)=>a-b),g=[];for(const n of f)if(g.length&&n-g.at(-1).at(-1)<=1)g.at(-1).push(n);else g.push([n]);return g}
  const gx=grupo('x'),gy=grupo('y')
  // En las calles viejas las puertas dan a la calzada: el carril pegado a las casas queda para la gente, salvo que sea el único.
  const libres=(l.trafico||[]).filter(c=>c.eje!=='x'||!l.puertas.some(p=>p.y===c.fila-1))
  viasDe.set(l.id,(libres.length?libres:l.trafico||[]).map(c=>{
   const h=c.eje==='x',largo=(h?l.w:l.h)*T,otros=h?gy:gx,mio=(h?gx:gy).findIndex(g=>g.includes(c.fila))
   const cruces=otros.map((g,i)=>{const a=g[0]*T,b=(g.at(-1)+1)*T;return {id:h?mio+':'+i:i+':'+mio,a:c.sentido>0?a:largo-b,b:c.sentido>0?b:largo-a}}).sort((a,b)=>a.a-b.a)
   return {h,fila:c.fila,sentido:c.sentido>0?1:-1,largo,cruces}
  }))
 }
 return viasDe.get(l.id)
}
const enVia=(x,y)=>vias.some(v=>(v.h?y:x)===v.fila)
const aLoLargo=(x,y,a,b)=>vias.some(v=>v.h?a&&y===v.fila:b&&x===v.fila)
// Trozo de carril que ocupa, en píxeles del mapa.
function cuerpo(c,delante=0,detras=0){
 const {h,fila,sentido,largo}=c.via,a=c.d-c.largo-detras,b=c.d+delante,x0=sentido>0?a:largo-b,x1=sentido>0?b:largo-a
 return h?{x0,x1,y0:fila*T,y1:fila*T+T}:{x0:fila*T,x1:fila*T+T,y0:x0,y1:x1}
}
function matricular(c,ids){
 c.id=ids[Math.floor(azar()*ids.length)];c.largo=(DATOS.moviles[c.id]?.largo||2)*T-8;c.vmax=(RITMO[c.id]||92)*(.9+azar()*.2);c.v=c.vmax;c.pito=0;c.espera=0;c.quieto=0
}
function poblarVias(l){
 // Durante una fiesta la calle se cierra a los carros.
 vias=(afuera(l)||l.trafico?.length)&&!motion.matches&&!fiestaAqui()?trazarVias(l):[];coches=[]
 if(!vias.length)return
 const ids=l.vehiculos?.length?l.vehiculos:['carro-rojo','taxi']
 urge(...ids.map(i=>'movil-'+i))
 for(const via of vias){
  const n=Math.max(1,Math.round(via.largo/(13*T)))
  for(let i=0;i<n;i++){
   const c={via,sale:0,fuera:false};matricular(c,ids);c.d=via.largo*(i+.2+azar()*.5)/n
   const r=cuerpo(c,70,20),libre=!gentio().some(p=>p.x*T<r.x1&&p.x*T+T>r.x0&&p.y*T<r.y1&&p.y*T+T>r.y0)&&!via.cruces.some(z=>c.d>z.a-8&&c.d-c.largo<z.b+8)&&!coches.some(o=>o.via===via&&c.d-c.largo<o.d+20&&c.d>o.d-o.largo-20)
   if(!libre)Object.assign(c,{d:-24,fuera:true,sale:now()+1200+azar()*6000})
   coches.push(c)
  }
 }
}
// Quien quiere cruzar pide paso: los que vienen frenan antes de esa casilla.
let cede=null
const pedirPaso=(x,y)=>{cede={x,y,at:now()}}
// Todo el que puede estar en la calzada: el grupo, los vecinos y la casilla de la que vienen.
function gentio(){
 const l=[{x:s.x,y:s.y},...estela.slice(0,seguidores().length),...vecinos]
 if(stride&&now()-stride.at<stride.dura)l.push({x:s.x-stride.a,y:s.y-stride.b})
 else for(const [x,y] of [[pos.x-7,pos.y-13],[pos.x+7,pos.y-1]])if(pos.lugar===s.lugar)l.push({x:Math.floor(x/T),y:Math.floor(y/T)})
 return l
}
// Entre carros detenidos más de tres segundos se puede pasar: nadie queda encerrado en un atasco.
const pisado=(x,y)=>coches.some(c=>{if(c.fuera||c.quieto>3)return false;const r=cuerpo(c,c.v>6?26:4,2);return x*T<r.x1&&x*T+T>r.x0&&y*T<r.y1&&y*T+T>r.y0})
function circular(dt){
 if(!coches.length)return
 const t=now(),gente=gentio(),dueno=new Map(),ids=plano().vehiculos||['carro-rojo','taxi'],noche=luzAhora().noche>.5
 // Los que esperan fuera del mapa entran de uno en uno, cuando la boca del carril está libre.
 for(const c of coches)if(c.fuera&&c.sale<=t){if(coches.some(o=>!o.fuera&&o.via===c.via&&o.d-o.largo<34))c.sale=t+400+azar()*700;else c.fuera=false}
 const rodando=coches.filter(c=>!c.fuera)
 for(const c of rodando)for(const z of c.via.cruces)if(c.d>z.a&&c.d-c.largo<z.b)dueno.set(z.id,c.via.h)
 for(const c of rodando){
  const v=c.via;let hueco=1e6,quien=false
  for(const p of cede&&t-cede.at<1600?[...gente,cede]:gente)if((v.h?p.y:p.x)===v.fila){
   const a=(v.h?p.x:p.y)*T,g=(v.sentido>0?a:v.largo-a-T)-c.d
   if(g>(p===cede?4:-T-c.largo)&&g<hueco){hueco=g;quien=p!==cede}
  }
  let cola=1e6,lento=false
  for(const o of rodando)if(o!==c&&o.via===v){const g=o.d-o.largo-c.d;if(o.d>c.d&&g<cola){cola=g;lento=o.v<14}}
  if(cola-8<hueco){hueco=cola-8;quien=false}
  const z=v.cruces.find(z=>c.d<=z.a+2)
  if(z&&z.a-c.d<90){
   const ajeno=dueno.has(z.id)&&dueno.get(z.id)!==v.h,sinSalida=lento&&c.d+cola<z.b+c.largo+12
   if(ajeno||sinSalida){if(z.a-c.d-2<hueco){hueco=z.a-c.d-2;quien=false}}
   else if(z.a-c.d<34)dueno.set(z.id,v.h)
  }
  const meta=hueco<8?0:Math.min(c.vmax,Math.sqrt(620*(hueco-8)))
  c.v=meta<c.v?Math.max(meta,c.v-900*dt):Math.min(meta,c.v+110*dt)
  c.d+=c.v*dt
  c.quieto=c.v<4?c.quieto+dt:0
  // Si alguien se queda en medio, toca la bocina de vez en cuando.
  c.espera=c.v<4&&quien?c.espera+dt:0
  if(quien&&c.espera>1.4&&t-c.pito>4200){c.pito=t;const r=cuerpo(c);if(seVe((r.x0+r.x1)/2,r.y1,0)&&mode==='world')sound('bocina')}
  if(c.d-c.largo>v.largo+30){matricular(c,ids);c.d=-24;c.fuera=true;c.sale=t+900+azar()*(noche?15000:6500)}
 }
}
function coche(c){
 const r=cuerpo(c),{h,sentido,fila}=c.via,x=Math.round(h?(r.x0+r.x1)/2:fila*T+16),y=Math.round(h?fila*T+27:r.y1-3),im=ART['movil-'+c.id]
 const figura=()=>{
  const w=im.width/4,a=im.height/3;const px=(c.v>4?Math.floor(now()/90)%4:0)*w,X=Math.round(x-w/2),Y=y-a+5,l=h&&sentido<0&&DATOS.moviles[c.id]?.letrero
  spr(ctx,im,px,(h?0:sentido>0?1:2)*a,w,a,X,Y,1,h&&sentido<0)
  if(l)spr(ctx,im,px+l[0],l[1],l[2],l[3],X+w-l[0]-l[2],Y+l[1])
 }
 return {x,y,ancho:h?c.largo/2:16,figura:im?figura:()=>{},dibuja(){
  if(!im)return
  if(h)oval(ctx,x+3,y,c.largo/2,5,'#1a113058');else box(x-13,r.y0+8,30,r.y1-r.y0-8,'#1a113040')
  figura()
  if(now()-c.pito<900&&c.pito)tagMapa('¡Piiip!',x,y-(h?40:54))
 }}
}
// Rótulo pequeño en coordenadas del mapa.
function tagMapa(n,x,y){ctx.save();ctx.translate(cam.x,cam.y);tag(n,x-cam.x,y-cam.y);ctx.restore()}
function faros(L){
 for(const c of coches)if(!c.fuera&&DATOS.moviles[c.id]?.luz!==false){
  const r=cuerpo(c),{h,sentido}=c.via,x=h?(sentido>0?r.x1+16:r.x0-16):(r.x0+r.x1)/2,y=h?r.y0+20:sentido>0?r.y1+10:r.y0-4
  if(seVe(x,y,40))halo(x,y,1.7,.75*L.faros)
 }
}
// ---- Teleférico: dos cables con cabinas que suben y bajan; al pasar sobre el grupo se vuelven casi transparentes.
function cables(){
 const l=plano()
 if(!l.cables)return
 const yo=posicion(),t=motion.matches?0:now(),L=luzAhora(),tapa=(x,y)=>Math.abs(x-yo.x)<54&&y>yo.y-78&&y<yo.y+30
 for(const c of l.cables)for(const lado of [0,1]){
  const en=u=>[c.x0+(c.x1-c.x0)*u,c.y0+(c.y1-c.y0)*u+4*(c.cae||0)*u*(1-u)+lado*14-7],n=Math.max(8,Math.ceil(Math.hypot(c.x1-c.x0,c.y1-c.y0)/24))
  for(let i=0;i<n;i++){
   const [a,b]=en(i/n),[x,y]=en((i+1)/n)
   if(!seVe((a+x)/2,(b+y)/2,40))continue
   ctx.save();ctx.globalAlpha=tapa((a+x)/2,(b+y)/2)?.22:.9;raya([[a,b+1],[x,y+1]],2,'#1c1528',1);raya([[a,b],[x,y]],1,'#a9a4b8',1);ctx.restore()
  }
  const im=arte(c.cabina)
  for(let i=0;i<c.n;i++){
   const u=((t/c.ms+(i+lado*.5)/c.n)%1+1)%1,[x,y]=en(lado?1-u:u).map(Math.round)
   if(!seVe(x,y,60))continue
   ctx.save();ctx.globalAlpha=.5;oval(ctx,x+16,y+112,17,5,'#1a113060')
   ctx.globalAlpha=tapa(x,y+30)?.3:1
   if(im)spr(ctx,im,(motion.matches?0:Math.floor(t/260+i)%4)*48,0,48,56,x-24,y-2);else box(x-14,y+12,28,26,'#c8443c')
   if(L.faros>.3)halo(x,y+30,1.1,.5*L.faros)
   ctx.restore()
  }
 }
}
// ---- Séquito: los demás y la primera criatura pisan por donde pasó quien encabeza el grupo.
// «estela» guarda las últimas casillas; el dibujo sigue el rastro fino de andar.js.
let estela=[]
const seguidores=()=>[...s.activos.slice(1).map(i=>({id:heroe(i)})),...s.team.slice(0,1).map(m=>({m}))]
const rumbo=(a,b,d=0)=>a>0?2:a<0?1:b>0?0:b<0?3:d
function sequito(){
 if(embarcado()||montando()&&celda(s.x,s.y)==='w')return []
 const {anda,ciclo,corre}=posicion(),ancho=enBici()?1.4:1
 return seguidores().flatMap((quien,i)=>{
  const q=rastroA((30+28*i)*ancho)
  if(!q)return []
  const dir=Math.abs(q.a)>Math.abs(q.b)*1.2?q.a<0?1:2:q.b<0?3:0,[cx,cy]=casillaDe(q.x,q.y)
  return [andante({...quien,cx,cy,x:Math.round(q.x),y:Math.round(q.y)-1,dir,anda,ciclo:(ciclo+i*.37)%1,corre,i})]
 })
}
// Figura que camina: elige el cuadro, y en la hierba alta o el agua se le tapan los pies.
function andante(o){
 const {x,y,cx,cy}=o,im=ART[hojaDe('suelo')],c=celda(cx,cy),alto=!im?0:c==='g'?o.anda?9:12:c==='r'?8:0
 const figura=()=>{
  if(o.m)mini(o.m,x,y-(o.anda&&!motion.matches?Math.round(3*Math.abs(Math.sin(o.ciclo*4*Math.PI))):0),false,o.dir===2)
  else if(enBici())ciclista(o.id,x,y,o.dir,o.anda?o.ciclo:undefined)
  else person(o.id,x,y,o.dir,o.anda?{ciclo:o.ciclo,corre:o.corre}:0,false)
 }
 return {x,y,figura,dibuja(){
  oval(ctx,x,y,11,4,'#1a113060');figura()
  if(alto)taparPies(im,alto,x,y)
 }}
}
function taparPies(im,alto,x,y){
 const X=Math.max(0,x-15),Y=y+5-alto,w=Math.min(30,im.width-X),h=Math.min(alto,im.height-Y)
 ctx.save();ctx.beginPath();ctx.rect(X,Y,w,h);ctx.clip()
 pedazo(im,X,Y,w,h,X,Y,luzSuelo);farolear(x,y);ctx.restore()
}
// ---- Apariencia de quien encabeza: piel, cabello, ropa y sombrero cambian de color; el peinado trae su hoja y el accesorio va encima.
const LOOK=DATOS.apariencia||{},crudas={}
const PIEZAS_TRAJE={piel:'piel',pelo:'pelo',ropa:'ropa',gorro:'gorro',peinado:'peinados',accesorio:'accesorios'}
// El cabello no trae muestra: se toma de su tono medio, ya cambiado.
const TONO_PELO={ayari:'7a3a28',yaco:'463566'}
for(const id in LOOK)for(const p of LOOK[id].pelo||[])p.c??='#'+(p.cambia[TONO_PELO[id]]||TONO_PELO[id])
const opcionesTraje=(id,p)=>LOOK[id]?.[PIEZAS_TRAJE[p]]||[]
const trajeSano=(id,t)=>Object.fromEntries(Object.keys(PIEZAS_TRAJE).map(p=>[p,Number.isInteger(t?.[p])&&t[p]>=0&&t[p]<Math.max(1,opcionesTraje(id,p).length)?t[p]:0]))
const trajeDe=id=>mode==='elegir'?eleccion.lider===id?eleccion.traje:null:s.lider===id?s.traje:null
const hojasDe=id=>['anda','pasos','cara','habla','enfado','busto','ficha'].map(h=>h+'-'+id).concat([1,2,3].map(r=>'lucha-'+id+'-'+r))
const vestidas=new Map()
function vestir(id){
 const t=trajeSano(id,trajeDe(id)),acc=opcionesTraje(id,'accesorio')[t.accesorio]?.id,cambia=Object.assign({},...['piel','pelo','ropa','gorro'].map(p=>opcionesTraje(id,p)[t[p]]?.cambia))
 const colores=new Map(Object.entries(cambia).map(([a,b])=>[enteroDe(a),enteroDe(b)]))
 for(const k of hojasDe(id)){
  if(!crudas[k])continue
  const p=t.peinado?k+'-p'+t.peinado:k,a=acc&&acc!=='ninguno'?k+'-a'+acc:null
  if(t.peinado)pide(p);if(a)pide(a)
  const base=crudas[p]||crudas[k],encima=a&&crudas[a],firma=[crudas[p]?p:k,encima?a:'',t.piel,t.pelo,t.ropa,t.gorro].join()
  if(vestidas.get(k)===firma)continue
  vestidas.set(k,firma)
  if(!colores.size&&!encima){ART[k]=base;continue}
  const c=surface(base.width,base.height),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(base,0,0)
  if(colores.size)try{repintar(g,base.width,base.height,colores)}catch{} // sin permiso para leer píxeles se queda el color de fábrica
  if(encima)g.drawImage(encima,0,0)
  ART[k]=c
 }
}
const enteroDe=h=>{const n=parseInt(h,16);return n>>16|n&0xff00|(n&255)<<16} // #rrggbb tal como queda en memoria
function repintar(g,w,h,colores){
 const d=g.getImageData(0,0,w,h),q=new Uint32Array(d.data.buffer)
 let antes=-1,pone=-1
 for(let i=0;i<q.length;i++){const p=q[i];if(p>>>24<255)continue;const c=p&0xffffff;if(c!==antes){antes=c;pone=colores.get(c)??-1}if(pone>=0)q[i]=0xff000000|pone}
 g.putImageData(d,0,0)
}
// Aviso de que llegó una imagen: si es de Ayari o de Yaco, se viste.
function llego(k,im){
 const m=/^(?:anda|pasos|cara|habla|enfado|busto|ficha|lucha)-(ayari|yaco)(-|$)/.exec(k)
 if(!m)return
 crudas[k]=im;vestidas.delete(k.replace(/-(p\d|a[a-z]+)$/,''));vestir(m[1])
}
// ---- Retratos que parpadean y mueven la boca. (x,y) esquina, k aumento, g gesto.
function boca(){
 if(!dialogue||motion.matches)return 0
 const dicho=spoken(),linea=dialogue.lines[0]
 return dicho===linea||/[\s.,;:!?¡¿…]/.test(dicho.at(-1)||' ')?0:[1,2,1,0][Math.floor(dicho.length/2)%4]
}
const parpadea=(id,t=now())=>!motion.matches&&(t+visualSeed(id.length*31+id.charCodeAt(0)+id.charCodeAt(id.length-1)*7)*4000)%3700<130
function caraViva(id,g,x,y,k,habla=0){
 const im=ART['cara-'+id],hoja=ART['habla-'+id]
 if(!im)return false
 const fila=!hoja?-1:habla?habla:parpadea(id)?0:-1
 if(fila<0)spr(ctx,im,g*96,0,96,96,x,y,k);else spr(ctx,hoja,g*96,fila*96,96,96,x,y,k)
 return true
}
// ---- Sitios míticos: el abismo tiene fondo lejano, plano intermedio y niebla que pasa por delante.
function lejanias(l){
 box(cam.x,cam.y,640,416,'#120d1c')
 const plano=(im,k,vaiven)=>{if(!im)return;const x=Math.max(0,Math.min(im.width-640,Math.round(cam.x*k+vaiven))),y=Math.max(0,Math.min(im.height-416,Math.round(cam.y*k)));ctx.drawImage(im,x,y,640,416,cam.x,cam.y,640,416)}
 plano(ART['capa-'+l.fondo+'-lejos'],.2,0);plano(ART['capa-'+l.fondo+'-medio'],.5,motion.matches?0:3*Math.sin(now()/2600))
}
function niebla(k,fuerza=1,deriva=0){
 const im=ART['capa-'+k+'-niebla']
 if(!im)return
 const u=((Math.round(deriva+(motion.matches?0:now()*.014))%640)+640)%640,y=motion.matches?0:Math.round(4*Math.sin(now()/3100))
 ctx.save();ctx.globalAlpha=fuerza;ctx.drawImage(im,u,0,640-u,416,0,y,640-u,416);if(u)ctx.drawImage(im,0,0,u,416,640-u,y,u,416);ctx.restore()
}
function primerTermino(k,empuje=0){
 const im=ART['capa-'+k+'-cerca']
 if(im)spr(ctx,im,0,0,320,208,Math.round((motion.matches?0:5*Math.sin(now()/2300))+empuje)*1,0,2)
}
// ---- Postal al llegar por primera vez a cada lugar.
let postal=null
const POSTAL=5600
function recibirPostal(id){
 if(!poblado(LUGARES[id])||s.visitados.includes(id))return false
 s.visitados.push(id);pide('postal-'+id,'postal-'+id+'-anim','sellos');postal={id,at:now(),bici:!tieneBici()};regalarBici();soltar();ruta=null;rotulo=null
 return true
}
function cerrarPostal(){
 if(!postal)return
 const l=LUGARES[postal.id],nuevas=postal.bici&&tieneBici();postal=null;presentar(l.nombre,l.id==='escuela'&&!s.briefed?'Flechas para caminar, E para hablar. Siga el anillo dorado.':l.dato||'')
 if(l.tipo==='metropoli'&&!nuevas)avisar('Ciudad grande: P abre el plano'+(tieneBici()?' y B saca las bicicletas.':'.'))
 llegarAFiesta();sync()
}
function pintaPostal(){
 if(!postal)return
 const t=now()-postal.at,l=LUGARES[postal.id],im=ART['postal-'+postal.id],anim=ART['postal-'+postal.id+'-anim']
 // Sin dibujo no hay postal: se espera un momento a que llegue y, si no, se sigue.
 if(!im&&t<2500){box(0,0,640,416,'#140d24b0');return}
 if(!im||t>POSTAL){cerrarPostal();return}
 postal.desde??=now()
 const e=now()-postal.desde,k=motion.matches?1:Math.min(1,e/420),y=Math.round(10+(1-k*(2-k))*420),X=20
 box(0,0,640,416,'#140d24c0')
 box(X+6,y+8,600,392,'#0d081880');box(X,y,600,392,'#cdb48a');box(X+2,y+2,596,388,'#fdf4dd');box(X+10,y+10,580,324,'#8a7358')
 spr(ctx,im,0,0,288,160,X+12,y+12,2)
 if(anim)spr(ctx,anim,cuadro(220)*288,0,288,160,X+12,y+12,2)
 pixelText('Saludos desde',X+30,y+48,{color:'#fff4d6',sombra:true})
 const n=l.nombre,z=Math.max(2,Math.min(5,Math.floor(410/(6*n.length))));for(const [a,b] of [[-3,0],[3,0],[0,-3],[0,3],[3,4]])pixelText(n,X+30+a,y+56+z*10+b,{escala:z,color:ink});pixelText(n,X+30,y+56+z*10,{escala:z,color:gold})
 const datos=renglones(l.dato||'Un rincón de Venezuela.',narrow()?30:44).slice(0,narrow()?1:2);datos.forEach((r,i)=>pixelText(r,X+18,y+358+i*24,{color:'#5a3f4c',escala:narrow()?3:2}))
 if(e>520){
  // El sello cae de golpe, con su matasellos.
  const g=motion.matches?1:Math.min(1,(e-520)/140),q=['amazonas','andes','costa','coro','maracaibo','llanos','escuela'].indexOf(l.id==='escuela'?'escuela':l.paisaje),dy=Math.round((1-g)*-60)
  if(g===1&&!postal.sellada){postal.sellada=true;sound('sello')}
  if(ART.sellos)spr(ctx,ART.sellos,Math.max(0,q)*32,0,32,40,X+514,y+20+dy,2)
  if(g===1)for(let i=0;i<4;i++)raya(Array.from({length:9},(_,j)=>[X+452+j*11,y+60+i*9+3*Math.sin(j*1.4)]),2,'#2a2036a0')
 }
 if(e>1400&&(motion.matches||tick(500)%2)){const m=narrow()?'Toque para seguir':'E o toque para seguir',w=m.length*12+20;box(X+590-w,y+306,w,28,'#241c38e0');pixelText(m,X+590-w/2,y+327,{align:'center',color:gold})}
}
// ---- Marcos de conversación con adornos de la región.
const REGIONES=['amazonas','andes','costa','coro','maracaibo','llanos','escuela','mito','gransabana'],FILETE={gransabana:'#e89a7a',amazonas:'#d9a25a',andes:'#9fb8d8',costa:'#5fc8c0',coro:'#d98a54',maracaibo:'#f0a83c',llanos:'#e8c04a',escuela:'#e8c06a',mito:'#a98ae0'}
const region=()=>plano().tipo==='mitico'?'mito':aqui()==='escuela'?'escuela':LUGARES[aqui()].paisaje
function marcoRegion(x,y,w,h){
 const r=region(),im=ART.marcos,f=(r==='gransabana'?6:REGIONES.indexOf(r))*20
 marco(x,y,w,h,FILETE[r])
 if(!im||h<80||w<120)return
 const pon=(sx,sw,sh,X,Y,a=1,b=1)=>{ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(X,Y);ctx.scale(a,b);ctx.drawImage(im,sx,f,sw,sh,0,0,sw*2,sh*2);ctx.restore()}
 for(let i=x+40;i<x+w-40;i+=40){const n=Math.min(20,Math.floor((x+w-40-i)/2));if(n>0){pon(20,n,6,i,y);pon(20,n,6,i,y+h,1,-1)}}
 for(let i=y+40;i<y+h-40;i+=40){const n=Math.min(20,Math.floor((y+h-40-i)/2));if(n>0){pon(40,6,n,x,i);pon(40,6,n,x+w,i,-1,1)}}
 pon(0,20,20,x,y);pon(0,20,20,x+w,y,-1,1);pon(0,20,20,x,y+h,1,-1);pon(0,20,20,x+w,y+h,-1,-1)
 return ()=>pon(60,20,20,x+w-84,y-22)
}
// ---- Paso del tiempo para todo lo anterior: una vez por fotograma, solo en el mundo (lo llama update).
let vivoAt=0
function vivir(){
 const t=now(),dt=Math.min(.1,Math.max(0,(t-vivoAt)/1000));vivoAt=t
 avanzarReloj(t);mojar(dt);if(!ocupado()&&!hayDialogo())circular(dt)
 vivirCalendario();SITIOS.repasar();seguirRecuerdo();AMBIENTE.mover(dt,t);ANDANZAS.moverMetro();FASE8.cada('vivir',dt,t)
}
