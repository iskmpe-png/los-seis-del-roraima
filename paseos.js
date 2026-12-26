'use strict';
// Otras maneras de moverse: la bicicleta en las ciudades, la curiara y el bongo en los ríos, y el ascensor hasta la azotea.
// Se carga después de calendario.js; usa las funciones de dibujo de game.js cuando ya está todo cargado.
// ---- Bicicleta: se gana al llegar a la primera ciudad grande y sirve en todas.
const tieneBici=()=>s.bici===true
const sitioDeBici=(l=plano())=>['ciudad','metropoli','ruta'].includes(l.tipo)
const enBici=()=>s.montado===true&&!montando()&&tieneBici()&&sitioDeBici()&&'.+ed'.includes(celda(s.x,s.y))
function alternarBici(){
 if(mode!=='world'||dialogue||victory||ocupado())return
 if(typeof VEHICULOS!=='undefined'&&VEHICULOS.enMarcha()){avisar('Primero bájense del vehículo.');sync();return}
 if(!tieneBici()){avisar('Todavía no tienen bicicleta. En la primera ciudad grande les espera una.');sync();return}
 if(!sitioDeBici()){avisar(afuera()?'Estas calles son para caminar. La bicicleta va bien en las ciudades y en los caminos.':'Aquí adentro no se puede pedalear.');sync();return}
 if(montando()){if(celda(s.x,s.y)==='w'){avisar('En el agua no se pedalea.');sync();return}s.monta=null;s.montado=false}
 s.montado=!s.montado;if(s.montado){pide('bici');sound('timbre')}else sound('menu')
 avisar(s.montado?'¡A pedalear! B para bajarse.':'Bicicletas guardadas.');sync()
}
function regalarBici(){
 if(tieneBici()||plano().tipo!=='metropoli')return
 s.bici=true;pide('bici')
 avisarLuego('¡Bicicletas! Doña Aurora las dejó pagas en el terminal. Pulse B o el botón de la bicicleta.')
}
// Persona sobre la bicicleta. (x,y) es el suelo bajo las ruedas.
function ciclista(id,x,y,dir,ciclo){
 const im=ART.bici,hoja=arte('anda-'+id),k=ciclo===undefined?0:Math.floor(ciclo*4)%4,X=x-24,Y=y-45
 if(!im||!hoja){person(id,x,y,dir,ciclo===undefined?0:{ciclo,corre:true},false);return}
 spr(ctx,im,k*48,dir*48,48,48,X,Y);spr(ctx,hoja,0,dir*40,32,26,X+8,Y);spr(ctx,im,k*48,(dir+4)*48,48,48,X,Y)
}
// ---- Ríos: el grupo va siempre embarcado y solo se navega por el agua.
const embarcado=(l=plano())=>l.tipo==='rio'
let ondas=[]
function remar(x,y){
 ondas.push({x,y,at:now()});if(ondas.length>16)ondas.shift()
}
function pintaOndas(){
 const t=now();ondas=ondas.filter(o=>t-o.at<1700)
 if(motion.matches)return
 for(const o of ondas){
  const p=(t-o.at)/1700,r=14+30*p
  if(!seVe(o.x,o.y,60))continue
  ctx.save();ctx.globalAlpha=.5*(1-p)
  for(const lado of [-1,1])raya(Array.from({length:7},(_,i)=>{const a=(-.5+i/6)*1.7+(lado<0?Math.PI:0);return [o.x+r*Math.cos(a),o.y+r*.42*Math.sin(a)]}),2,'#e8fbff',2)
  ctx.restore()
 }
}
function barca(){
 const l=plano(),{x,y,anda}=posicion(),dir=s.dir||0,t=motion.matches?0:now(),im=ART['barca-'+l.navega],asientos=DATOS.barcas?.[l.navega]?.asientos?.[dir]||[[0,-4],[-14,-2],[14,-2]]
 const Y=y-9+(motion.matches?0:Math.round(1.5*Math.sin(t/520))),k=motion.matches?0:Math.floor(t/(anda?130:300))%4,gente=[s.lider,heroe(1),heroe(2)]
 const figura=()=>{
  if(im)spr(ctx,im,k*96,dir*80,96,80,x-48,Y-56);else{oval(ctx,x,Y,34,11,'#5a3a2c');oval(ctx,x,Y-2,30,8,'#8a5a3a')}
  gente.map((id,i)=>({id,a:asientos[i]})).sort((a,b)=>a.a[1]-b.a[1]).forEach(({id,a})=>{const h=arte('anda-'+id);if(h)spr(ctx,h,0,dir*40,32,26,x+a[0]-16,Y+a[1]-26)})
  if(im)spr(ctx,im,k*96,(dir+4)*80,96,80,x-48,Y-56)
 }
 return {x,y:Y+10,ancho:40,figura,dibuja(){figura()}}
}
// ---- Lista de opciones dentro de la escena: teclado, ratón y dedo.
const MENU=(()=>{
 let m=null
 const caja=()=>{const k=narrow()?3:2,alto=k*10+18,w=Math.min(600,Math.max(m.titulo.length*6*k+48,...m.lista.map(o=>o.n.length*6*k+64),300)),h=alto*(m.lista.length+1)+22;return {k,alto,w,h,x:Math.round(320-w/2),y:Math.round(208-h/2)}}
 return {
  get abierto(){return !!m},
  abrir(titulo,lista,sel=0){m={titulo,lista,sel};soltar();ruta=null},
  cerrar(){m=null},
  dice(){return m?m.titulo+' '+m.lista[m.sel].n:''},
  mover(a,b){if(!m)return false;const d=b||a,n=m.lista.length;if(d){m.sel=(m.sel+(d>0?1:-1)+n)%n;sound('menu')}return true},
  aceptar(){if(!m)return false;const o=m.lista[m.sel];m=null;o.f?.();return true},
  tocar(x,y){
   if(!m)return false
   const c=caja(),i=Math.floor((y-c.y-c.alto-10)/c.alto)
   if(x<c.x||x>c.x+c.w||y<c.y||y>c.y+c.h){m=null;return true}
   if(i>=0&&i<m.lista.length){m.sel=i;this.aceptar()}
   return true
  },
  pintar(){
   if(!m)return
   const {k,alto,w,h,x,y}=caja();box(0,0,640,416,'#140d2488');marco(x,y,w,h,FILETE[region()])
   pixelText(m.titulo,320,y+alto-2,{align:'center',escala:k,color:gold})
   m.lista.forEach((o,i)=>{
    const Y=y+10+alto*(i+1),yo=i===m.sel
    if(yo)box(x+10,Y,w-20,alto-4,'#4a3a66');pixelText(o.n,x+40,Y+k*10+5,{escala:k,color:yo?gold:cream})
    if(yo)for(let j=0;j<4;j++)box(x+20+j*2,Y+alto/2-8+j*2,2,12-j*4>0?12-j*4:2,gold)
   })
  }
 }
})()
// ---- Ascensor: vestíbulo, oficina, apartamento y azotea del mismo edificio.
const SIN_ASCENSOR=/^(Casa|Joyer|Tienda|Biblio|Club|Estaci)/
const puertaDeEdificio=()=>{const v=s.vuelta;return v&&puertaEn(v.x,v.y,LUGARES[v.lugar])}
function pisos(){
 const ciudad=s.vuelta?.lugar,puerta=puertaDeEdificio(),l=LUGARES[ciudad]
 if(!puerta||!l||!/^int-(lobby|apto)/.test(puerta.a))return []
 const base=casaDe(puerta.a,l),apto=/apto/.test(base),r=[{n:'Planta baja',a:base}]
 if(!apto){r.push({n:'Piso 6 · Oficinas',a:'int-oficina'},{n:'Piso 11 · Apartamento',a:casaDe('int-apto',l)})}
 r.push({n:apto?'Piso 9 · Azotea':'Piso 20 · Azotea',a:'azotea-'+ciudad})
 return r.filter(p=>LUGARES[p.a]?.ascensor?.length)
}
function llamarAscensor(){
 const l=pisos(),i=l.findIndex(p=>p.a===s.lugar)
 if(l.length<2||SIN_ASCENSOR.test(puertaDeEdificio()?.rotulo||'')){avisar('«Dañado hasta nuevo aviso». El papel ya está amarillo.');return}
 sound('timbre');for(const p of l)pedirLugar(p.a,false)
 MENU.abrir('¿A qué piso?',[...l.map((p,k)=>({n:p.n+(k===i?' (aquí)':''),f:()=>{if(k!==i)subirA(p,i<0?0:i,k,l)}})),{n:'Quedarse'}],i<0?0:i===l.length-1?0:i+1)
}
const pisoDe=p=>+(/\d+/.exec(p.n)?.[0]||0)
function subirA(p,i,k,l){
 proyectar({tipo:'ascensor',de:pisoDe(l[i]),a:pisoDe(p),n:p.n,luego(){
  const a=LUGARES[p.a].ascensor,c=a[Math.floor((a.length-1)/2)]
  colocar(p.a,[c.x,c.y+1],0)
  const tope=LUGARES[p.a].tipo==='azotea';presentar(tope?LUGARES[p.a].nombre:p.n,tope?LUGARES[p.a].dato||'':'');sync()
 }})
}
// Lo que ocupa las casillas nuevas: puertas de ascensor y taquillas.
function cosasDePaseo(l){
 const r=[]
 for(const a of l.ascensor||[])r.push({tipo:'ascensor',x:a.x,y:a.y,n:'Ascensor',lejos:1})
 if(l.teleferico)r.push({tipo:'teleferico',x:l.teleferico.x,y:l.teleferico.y,n:'Teleférico',lejos:1})
 return r
}
// Luces de la ciudad vista desde la azotea: se encienden con la tarde.
let lucero=null
function lucesLejanas(l,fuerza){
 const im=ART['capa-'+l.fondo+'-luces']
 if(!im||fuerza<=0)return
 const x=Math.max(0,Math.min(im.width-640,Math.round(cam.x*.5+(motion.matches?0:3*Math.sin(now()/2600))))),y=Math.max(0,Math.min(im.height-416,Math.round(cam.y*.5)))
 // El edificio las tapa: se recortan con el propio suelo antes de encenderlas.
 lucero??=surface(640,416);const g=lucero.getContext('2d'),suelo=ART[hojaDe('suelo')]
 g.globalCompositeOperation='source-over';g.clearRect(0,0,640,416);g.drawImage(im,x,y,640,416,0,0,640,416)
 if(suelo){g.globalCompositeOperation='destination-out';g.drawImage(suelo,-cam.x,-cam.y)}
 ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=fuerza;ctx.drawImage(lucero,cam.x,cam.y);ctx.restore()
}
