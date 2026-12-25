'use strict';
// Plano local. El terreno y los alfileres son fijos; el grupo y la misión se mueven.
const PLANO=(()=>{
 const K=5,cache=[],tinta='#211b35',sol='#ffcf52',menta='#76ffda'
 const tipo={'int-hospital':'salud','int-ambulatorio':'salud','int-abasto':'compras','int-bodega':'compras',
  'int-metro':'metro','int-museo':'museo','int-posada':'posada','int-iglesia':'iglesia'}
 const color={salud:'#ff7376',compras:sol,bus:'#65c1ff',mito:'#ce91ff',metro:'#87e3da',museo:'#ffad75',posada:'#ffacc6',iglesia:'#fff0c4',camino:'#e0a070'}
 const clase=p=>tipo[p.a]||(/^mercado-/.test(p.a)?'compras':/^metro-/.test(p.a)?'metro':p.a.endsWith('-1')?'mito':p.camino?'camino':null)
 const suelo={'+':'#fff0bd',e:'#e2b57b',w:'#318fa5',r:'#80d2ce',t:'#397663',g:'#71a659',b:'#996853',o:'#8b8274','#':'#47405a',m:'#9782bf'}
 const limitar=(v,a,b)=>Math.max(a,Math.min(v,b))
 let estado=0,destino=null,seleccion=null
 function vigente(){
  if(destino&&(s.lugar!==destino.lugar||dist(s,destino)<=1))destino=null
  return destino
 }
 function disponible(){vigente();return afuera()}
 function cerrar(){estado=0;seleccion=null}
 function alternar(){if(disponible()){if(estado===2)cerrar();else estado++}}
 function guia(){return vigente()?[destino.x,destino.y,destino.n]:null}

 // Cada puerta tiñe su parte de la manzana, incluso en los edificios compartidos.
 function terreno(l){
  const {w,h,rejilla,puertas}=l,im=surface(w*K,h*K),g=im.getContext('2d')
  const pintar=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)}
  const techo=new Array(w*h),cola=[]
  for(const p of puertas){
   const i=p.y*w+p.x
   if(p.camino)continue
   techo[i]=color[clase(p)]||'#ce8065';cola.push(i)
  }
  for(const i of cola){
   for(const j of [i-w,i+w,i-1,i+1])if(!techo[j]&&rejilla[Math.floor(j/w)]?.[j%w]==='h'&&Math.abs(i%w-j%w)<=1){
    techo[j]=techo[i];cola.push(j)
   }
  }
  const base=l.tipo==='pueblo'?'#bad18a':'#e2cb9d'
  pintar(0,0,im.width,im.height,base)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const t=rejilla[y][x],a=x*K,b=y*K
   if(suelo[t])pintar(a,b,K,K,suelo[t])
   if(t==='g'||t==='t'){
    if(rejilla[y-1]?.[x]!==t)pintar(a,b,K,1,t==='t'?'#6da76c':'#a9ca67')
    if((x+2*y)%5===0)pintar(a+1,b+2,3,1,t==='t'?'#478870':'#589750')
   }
   if(t==='w'&&(x+3*y)%7===0)pintar(a,b+2,4,1,'#68bfca')
   if(t==='e')for(let j=0;j<K;j+=2)pintar(a,b+j,K,1,'#996853')
  }
  for(const {eje,fila} of l.trafico||[]){
   const horizontal=eje==='x'
   for(let i=0;i<(horizontal?w:h);i++){
    const x=horizontal?i:fila,y=horizontal?fila:i
    if(!'.+'.includes(rejilla[y]?.[x]))continue
    pintar(x*K,y*K,K,K,'#807887')
    if(i%2===0)pintar(x*K+(horizontal?0:2),y*K+(horizontal?2:0),horizontal?K:1,horizontal?1:K,'#ffe7a4')
   }
  }
  const casa=(x,y)=>rejilla[y]?.[x]==='h'||rejilla[y]?.[x]==='d'
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(casa(x,y)){
   const a=x*K,b=y*K,c=techo[y*w+x]||'#b58a75'
   pintar(a+1,b+1,K,K,'#33243c88');pintar(a,b,K,K,c)
   if(!casa(x,y-1)){pintar(a,b,K,1,'#643e47');pintar(a,b+1,K,1,'#fff2c459')}
   if(!casa(x-1,y))pintar(a,b,1,K,'#643e47')
   if(!casa(x+1,y))pintar(a+K-1,b,1,K,'#643e47')
   if(!casa(x,y+1))pintar(a,b+K-1,K,1,'#643e47')
   if(rejilla[y][x]==='d')pintar(a+1,b+2,K-2,K-2,tinta)
  }
  return im
 }
 function hoja(){
  const l=plano()
  if(cache[0]?.l===l)return cache[0]
  const i=cache.findIndex(m=>m.l===l)
  if(i>=0)cache.unshift(cache.splice(i,1)[0])
  else{
   const puntos=[]
   for(const p of l.puertas){
    const t=clase(p)
    // Las carreteras ocupan dos o tres casillas del borde: basta un número por camino.
    if(t&&!(t==='camino'&&puntos.some(q=>q.t===t&&q.n===p.rotulo)))puntos.push({x:p.x,y:p.y,n:p.rotulo,t})
   }
   if(l.parada)puntos.push({x:l.parada.x,y:l.parada.y,n:'Por puesto',t:'bus'})
   puntos.sort((a,b)=>a.y-b.y||a.x-b.x)
   if(cache.length===3)cache.pop()
   cache.unshift({l,puntos,im:terreno(l)})
  }
  return cache[0]
 }

 function yo(x,y,r=5){
  const c=motion.matches||Math.floor(now()/420)%2?'#ffffff':menta
  for(let i=0;i<r;i+=2){
   box(x-r+i,y-i-1,2*(r-i)+1,2*i+3,tinta)
  }
  for(let i=0;i<r-2;i+=2)box(x-r+i+2,y-i,2*(r-i)-3,2*i+1,c)
 }
 function aro(x,y,r,c){
  for(let i=-1;i<=1;i+=2){
   box(x-r,y+i*r-1,2*r+1,3,tinta);box(x+i*r-1,y-r,3,2*r+1,tinta)
   box(x-r+1,y+i*r,2*r-1,1,c);box(x+i*r,y-r+1,1,2*r-1,c)
  }
 }
 function esquina(){
  const p=posicion()
  return p.x-cam.x<194&&p.y-cam.y>278?462:10
 }
 function chico({im,puntos}){
  const x=esquina(),y=282,w=160,h=116
  const a=limitar(s.x*K+2-w/2,0,im.width-w),b=limitar(s.y*K+2-h/2,0,im.height-h)
  const u=x+6-a,v=y+6-b
  ctx.globalAlpha=.88;marco(x,y,w+8,h+8)
  ctx.drawImage(im,a,b,w,h,x+4,y+4,w,h);ctx.globalAlpha=1
  ctx.beginPath();ctx.rect(x+4,y+4,w,h);ctx.clip()
  for(const p of puntos)if(p.t==='salud'||p.t==='compras'||p.t==='bus'||p.t==='mito'){
   const X=u+p.x*K,Y=v+p.y*K
   box(X-4,Y-4,9,9,tinta);box(X-2,Y-2,5,5,color[p.t])
  }
  const [ox,oy]=objective()
  if(ox!==null)aro(limitar(u+ox*K,x+12,x+155),limitar(v+oy*K,y+12,y+111),6,sol)
  if(destino)aro(limitar(u+destino.x*K,x+13,x+154),limitar(v+destino.y*K,y+13,y+110),8,menta)
  yo(u+s.x*K,v+s.y*K)
 }

 // La lista reserva un renglón por cada veinte letras. El mismo trazado sirve al tacto.
 function distribuir(m,k){
  // Los caminos largos de norte a sur mandan por la altura; los demás, por el ancho.
  const {l,puntos}=m,z=Math.min(288/l.w,246/l.h),w=Math.round(l.w*z),x=34+Math.round((288-w)/2),y=Math.round(182-l.h*z/2)
  const X=a=>x+Math.round((a+.5)*z),Y=b=>y+Math.round((b+.5)*z)
  const filas=puntos.map(p=>renglones(p.n,20)),paso=Math.max(10*k,300/filas.flat().length)
  let j=0
  const marcas=[],rx=4*k,ry=5*k,px=X(s.x),py=Y(s.y)
  for(const [i,p] of puntos.entries()){
   const textos=filas[i],arriba=58+Math.round(j*paso)
   j+=textos.length
   const abajo=58+Math.round(j*paso),a=X(p.x),b=Y(p.y)
   // Desplazar solo la chapa si dos puertas son vecinas. El pie señala la casilla.
   let u=a,v=b-ry-6,mejor=Infinity
   for(let i=0;i<=48;i++)for(const dy of [-ry-6,0,ry+6,-ry-18,ry+18,-ry-36,ry+36]){
    const dx=(i%2?-1:1)*Math.ceil(i/2)*4
    const coste=dx*dx+dy*dy+(dy<0?0:dy?140:220)
    if(coste>=mejor||a+dx<36+rx||a+dx>320-rx||b+dy<62+ry||b+dy>303-ry)continue
    if(Math.abs(px-a-dx)<rx+10&&Math.abs(py-b-dy)<ry+10)continue
    if(marcas.some(q=>Math.abs(q.u-a-dx)<2*rx+6&&Math.abs(q.v-b-dy)<2*ry+7))continue
    if(puntos.some(q=>Math.abs(X(q.x)-a-dx)<rx+6&&Math.abs(Y(q.y)-b-dy)<ry+6))continue
    u=a+dx;v=b+dy;mejor=coste
   }
   marcas.push({p,a,b,u,v,arriba,abajo,textos,num:String(i+1)})
  }
  return {x,y,w,X,Y,k,marcas,h:Math.round(l.h*z),sx:s.x,sy:s.y,largo:j*paso}
 }
 // En las ciudades con muchos sitios la lista se corre sola para que el elegido quede a la vista.
 function corrida(v){
  const q=v.marcas.includes(seleccion)?seleccion:v.marcas[0]
  return v.largo>301&&q?Math.round(limitar((q.arriba+q.abajo)/2-208,0,v.largo-300)):0
 }
 const enLista=(q,d)=>q.arriba-d>=57&&q.abajo-d<=359
 function grande(){
  const m=hoja(),k=narrow()?3:2
  if(m.vista?.k!==k||m.vista.sx!==s.x||m.vista.sy!==s.y)m.vista=distribuir(m,k)
  const v=m.vista,[x,y,n]=objective()
  let meta=x===null?null:v.marcas.find(q=>q.p.x===x&&q.p.y===y)
  if(x!==null&&!meta){
   // La misión también puede señalar a una persona, sin puerta ni número.
   meta=v.persona??={p:{}}
   Object.assign(meta.p,{x,y,n});meta.u=meta.a=v.X(x);meta.v=meta.b=v.Y(y)
  }
  const lista=meta&&!meta.num?[...v.marcas,meta]:v.marcas
  if(!lista.includes(seleccion))seleccion=lista.find(q=>destino&&!dist(q.p,destino))||meta||lista[0]
  return {m,v,meta,lista}
 }
 function texto(n,x,y,k,c,w,align='left'){
  const ancho=font&&ART.fuente?n.length*(font.glyph?.[0]+1||8)*k:ctx.measureText?.(n)?.width||n.length*8*k
  ctx.save();ctx.translate(x,y)
  if(ancho>w)ctx.scale(w/ancho,1)
  pixelText(n,0,0,{color:c,escala:k,align});ctx.restore()
 }
 function completo(){
  const {m,v,meta}=grande(),{x,y,w,h,k,marcas}=v
  box(0,0,640,416,'#130e28aa');marco(20,22,600,372)
  ctx.font='bold '+11*k+'px system-ui'
  box(38,42,564,2,'#947055');box(312-m.l.nombre.length*3*k,39,16+m.l.nombre.length*6*k,10,'#241c38')
  texto(m.l.nombre,320,42+5*k,k,gold,530,'center')
  box(x-3,y-3,w+6,h+6,tinta);box(x-1,y-1,w+2,h+2,'#a78064')
  ctx.drawImage(m.im,x,y,w,h)
  for(const {a,b,u,v,p} of marcas){
   raya([[a,b],[u,v]],3,tinta,1)
   box(a-2,b-2,5,5,tinta);box(a-1,b-1,3,3,color[p.t])
  }
  const d=corrida(v)
  if(d>0)for(let i=0;i<4;i++)box(604-i,50+i,1+2*i,1,sol)
  if(v.largo-300-d>1)for(let i=0;i<4;i++)box(604-i,364-i,1+2*i,1,sol)
  for(const q of marcas){
   const {p,u,v,num,textos}=q,arriba=q.arriba-d,abajo=q.abajo-d,ve=enLista(q,d),c=color[p.t],sel=q===seleccion,r=4*k
   if(sel&&ve)box(330,arriba,280,abajo-arriba,'#493960')
   if(ve){
   const cy=Math.round((arriba+abajo)/2)
   box(334,cy-4*k,3,8*k,sel?menta:c)
   texto(num,350,cy+5*k,k,c,22,'center')
   const alto=(abajo-arriba)/textos.length
   // En el teléfono el botón del plano ocupa la esquina: los renglones de arriba se estrechan para no quedar debajo.
   textos.forEach((t,i)=>{const b=Math.round(arriba+(i+.5)*alto)+5*k;texto(t,366,b,k,sel?'#ffffff':cream,k===3&&b<105?194:242)})
   }
   box(u-r-2,v-5*k-2,2*r+4,10*k+4,tinta)
   box(u-r,v-5*k,2*r,10*k,c)
   texto(num,u,v+5*k,k,tinta,2*r,'center')
   if(q===meta){
    box(u-r-3,v-5*k-2,3,10*k+4,sol);box(u+r,v-5*k-2,3,10*k+4,sol)
   }
   if(sel||destino&&!dist(destino,p)){
    box(u-r-2,v-5*k-3,2*r+4,3,menta);box(u-r-2,v+5*k,2*r+4,3,menta)
   }
  }
  if(meta){if(!meta.num&&meta===seleccion)aro(meta.a,meta.b,11,menta);aro(meta.a,meta.b,7,sol)}
  yo(v.X(s.x),v.Y(s.y),7)
  const pie=326
  yo(54,pie,7);texto('Tú',69,pie+5*k,k,cream,45)
  aro(137,pie,7,sol);texto('Objetivo',154,pie+5*k,k,cream,160)
  box(34,358,572,2,'#675074')
  for(const [a,t,n,w] of [[35,'salud','Salud',96],[155,'compras','Compras',130],[311,'bus','Por puesto',182],[519,'mito','Mito',73]]){
   box(a,368,12,12,color[t]);texto(n,a+18,374+5*k,k,cream,w)
  }
 }
 function pintar(){
  if(!disponible()||!estado)return
  ctx.save();ctx.imageSmoothingEnabled=false
  if(estado===1)chico(hoja());else completo()
  ctx.restore()
 }
 function marcar({p}){
  destino={lugar:s.lugar,x:p.x,y:p.y,n:p.n};cerrar();vigente()
 }
 function tocar(x,y){
  if(!disponible()||!estado)return false
  if(estado===1){
   const a=esquina()
   if(x<a||x>=a+168||y<282||y>=406)return false
   alternar();return true
  }
  if(x<20||x>=620||y<22||y>=394){cerrar();return true}
  const {v,meta,lista}=grande()
  const d=corrida(v),fila=x>=330&&x<610&&v.marcas.find(q=>enLista(q,d)&&y>=q.arriba-d&&y<q.abajo-d)
  const punto=lista.find(q=>Math.hypot(x-q.a,y-q.b)<=6)
  const chapa=lista.find(q=>Math.abs(q.u-x)<=4*v.k+3&&Math.abs(q.v-y)<=5*v.k+3)
  const elegido=fila||punto||chapa||(meta&&x>=126&&x<=315&&y>=309&&y<=343&&meta)
  if(elegido)marcar(elegido)
  return true
 }
 function mover(a,b){
  if(!disponible()||estado!==2)return false
  const {lista}=grande(),p=seleccion.p
  let mejor=Infinity
  for(const q of lista){
   const x=q.p.x-p.x,y=q.p.y-p.y,avance=a*x+b*y
   if(avance<=0)continue
   const coste=Math.hypot(x,y)+Math.abs(a*y-b*x)
   if(coste<mejor){mejor=coste;seleccion=q}
  }
  return true
 }
 function aceptar(){
  if(!disponible()||estado!==2)return false
  grande();marcar(seleccion);return true
 }
 return {get estado(){return estado},get destino(){return vigente()},alternar,cerrar,disponible,pintar,tocar,guia,mover,aceptar}
})()
