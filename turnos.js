'use strict'
// Fase 08 · Trabajos temporales (propuesta 04). Siete oficios en siete lugares, cada uno con su mecánica y sus clientes fijos:
// mototaxi (Valencia), mecánico (Caracas), barbero (Elorza), fotógrafa (Mérida), encomiendas (Maracaibo), mesonero (Porlamar) y guía (Coro).
const TURNOS=(()=>{
 const mio=()=>FASE8.de('turnos')
 const L=FASE8.lapiz
 const tope=(n,a,b)=>Math.max(a,Math.min(b,n))
 const al=t=>t.startsWith('el ')?'al '+t.slice(3):'a '+t

 // ───── Clientes fijos. trato: cómo quedaron la última vez (0 mal, 1 regular, 2 bien); veces: turnos ya hechos con usted.
 const ficha=id=>mio().clientes[id]??={veces:0,trato:null}
 // Cada oficio alterna a sus dos clientes.
 const toca=(oficio,lista)=>lista[(mio().hechos[oficio]||0)%lista.length]
 const capitulo=c=>c.cap[Math.min(ficha(c.id).veces,c.cap.length-1)]
 const saluda=c=>{const q=ficha(c.id);return q.trato===null?c.nuevo:q.trato===2?c.bien:q.trato===1?c.regular:c.mal}
 const cuento=c=>saluda(c)+'|'+capitulo(c).cuento

 // Lo que se paga y lo que queda. nota de 0 a 1.
 function pagar(oficio,c,nota,detalle,extra){
  const q=mio(),f=ficha(c.id),trato=nota>=.75?2:nota>=.45?1:0,d=FASE8.jornada()
  // Un trabajo sin hacer no se cobra, y al tercer turno del día en el mismo oficio ya solo cae la propina.
  if(q.pagas?.dia!==d)q.pagas={dia:d}
  const van=q.pagas[oficio]=(q.pagas[oficio]||0)+1,pago=nota<.2?0:van>2?Math.round(tope(nota,0,1)*8):Math.round(10+tope(nota,0,1)*40)
  f.veces++;f.trato=trato;q.hechos[oficio]=(q.hechos[oficio]||0)+1;q.activo=null
  COMERCIO.ganar(s,pago);q.ganado+=pago;sound(trato?'win':'menu');save()
  const frase=c.fin[trato]
  RONDA.mostrar({titulo:['Turno flojo','Turno cumplido','¡Turnazo!'][trato],subtitulo:c.nombre+(pago?' · +'+pago+' cacaos'+(van>2?' de propina':''):' · sin paga'),
   texto:(detalle?detalle+' ':'')+'«'+frase.replace(/^\d:/,'')+'»',volver:null,
   pintar:t=>{fondoFin(t,c,oficio);L.busto(t,c.cara,224,96,trato===2?1:trato===1?0:2,2);L.letra(t,pago?'+'+pago+' cacaos':'Sin paga',320,340,{lado:'center',tam:28,color:'#ffd23e'})},
   acciones:[['Listo',()=>RONDA.cerrar()]]})
  extra?.(trato)
  return pago
 }
 function fondoFin(t,c,oficio){L.caja(t,0,0,640,416,'#3a2a48');for(let i=0;i<14;i++)L.caja(t,0,i*32,640,16,i%2?'#45325a':'#4c3762');L.caja(t,208,84,224,216,'#21192b');L.caja(t,212,88,216,208,'#e8d0a0');L.caja(t,212,250,216,46,'#8a5a34');L.letra(t,c.nombre,320,66,{lado:'center',tam:22})}

 // ═════════════ 1. Mototaxi, por las calles de Valencia de verdad.
 const CIUDAD='valencia',VEL=[0,2.2,3.8,5.6],PASOS=[[0,1],[-1,0],[1,0],[0,-1]]
 const RODABLE=(x,y,l=LUGARES[CIUDAD])=>'.+'.includes(l.rejilla[y]?.[x]||'#')
 // Los huecos, los reductores y las colas están siempre en el mismo sitio: quien repite se los aprende.
 const obstaculo=(x,y)=>{const c=LUGARES[CIUDAD].rejilla[y]?.[x];return !'.+'.includes(c||'#')?null:!FASE8.azar('h'+x+','+y,c==='.'?7:22)?'hueco':c==='+'&&!FASE8.azar('r'+x+','+y,13)?'reductor':c==='+'&&!FASE8.azar('k'+x+','+y,17)?'cola':null}
 const cercano=(x,y)=>{for(let r=0;r<8;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(RODABLE(x+a,y+b))return [x+a,y+b];return [x,y]}
 const puerta=re=>{const p=LUGARES[CIUDAD].puertas.find(p=>re.test(p.rotulo||''));return cercano(p.x,p.y+2)}
 // Camino más barato según lo que cueste cada casilla.
 function ruta_(de,a,coste){
  const l=LUGARES[CIUDAD],W=l.w,dist=new Map([[de[1]*W+de[0],0]]),prev=new Map(),cola=[[0,de[0],de[1]]]
  while(cola.length){
   let m=0;for(let i=1;i<cola.length;i++)if(cola[i][0]<cola[m][0])m=i
   const [d,x,y]=cola[m];cola[m]=cola[cola.length-1];cola.pop()
   if(x===a[0]&&y===a[1]){const r=[[x,y]];let k=y*W+x;while(prev.has(k)){k=prev.get(k);r.unshift([k%W,Math.floor(k/W)])}return r}
   if(d>dist.get(y*W+x))continue
   for(const [u,v] of PASOS){const X=x+u,Y=y+v;if(!RODABLE(X,Y))continue;const n=d+coste(X,Y,l.rejilla[Y][X]),k=Y*W+X;if(!(dist.get(k)<=n)){dist.set(k,n);prev.set(k,y*W+x);cola.push([n,X,Y])}}
  }
  return []
 }
 const CAMINOS=[
  {id:'avenida',n:'Por las avenidas',color:'#4ab0ff',coste:(x,y,c)=>c==='+'?1:3.4},
  {id:'atajo',n:'El atajo por las veredas',color:'#ffd23e',coste:()=>1},
  {id:'calma',n:'Sin huecos ni colas',color:'#7ae08a',coste:(x,y,c)=>(c==='+'?1.4:1)+(obstaculo(x,y)?9:0)}
 ]
 const PASAJEROS=[
  {id:'oriana',nombre:'Oriana Rivas',cara:'ejecutiva',gusto:'corre',
   nuevo:'0:Buenas, chamo. Voy tarde, pero entera quiero llegar.',bien:'1:¡Mi chofer! Desde aquel viaje no me monto con más nadie.',regular:'0:Tú otra vez. Hoy sin tanto brinco, ¿vale?',mal:'3:Ay, tú… Todavía me duele la nalga. Dale con cariño.',
   cap:[{a:/Torre Centro/,donde:'la Torre Centro',cuento:'0:Tengo entrevista de trabajo en la Torre Centro y estoy burda de nerviosa.',
     preg:[['¿Y si me preguntan por mis defectos, qué digo?',['Diga uno de verdad y cómo lo arregla','Diga que es perfeccionista, como todo el mundo']],['¿Se me ve el pelo aplastado con el casco?',['Se arregla en el ascensor, tranquila','Uy, sí: quedó como una arepa']]]},
    {a:/Banco del centro/,donde:'el Banco del centro',cuento:'1:¡Me dieron el puesto! Hoy voy al banco a abrir la cuenta de la nómina.',
     preg:[['¿Mi primer sueldo en qué se me va, según tú?',['Guarde un poquito antes de gastar','Fiesta hasta que no quede nada']],['Mi jefa habla rapidísimo. ¿Qué hago?',['Anote y pregunte sin pena','Diga que sí a todo y después ve']]]},
    {a:/Capitolio/,donde:'el Capitolio de Carabobo',cuento:'1:Hoy me toca llevar unos papeles al Capitolio. ¡Y ya tengo gente a mi cargo!',
     preg:[['La muchacha nueva llega tarde. ¿La regaño?',['Pregúntele primero qué le pasa','Regáñela delante de todos']],['¿Sigo en moto o ya me compro carro?',['La moto y yo la llevamos igual','Compre, y páguese el puesto carísimo']]]}],
   fin:['4:Llegué con el estómago en la garganta. Toma, y bájale dos.','0:Llegamos. Un par de brincos, pero llegamos. Gracias, pana.','1:¡Ni me despeiné! Eres una nota. Guárdame el puesto mañana.']},
  {id:'chela',nombre:'Doña Chela',cara:'abuela',gusto:'suave',
   nuevo:'0:Mijo, yo me monto de ladito y despacio, que la cadera es prestada.',bien:'1:¡El muchacho que no me brinca! Le traje un caramelo de coco.',regular:'0:Usted otra vez. Acuérdese de los policías acostados, mijo.',mal:'3:Con usted me quedó la cadera cantando. A ver si hoy aprendió.',
   cap:[{a:/Hospital Central/,donde:'el Hospital Central',cuento:'0:Voy al hospital a ver a mi comadre, que la operaron de la vesícula.',
     preg:[['¿Le llevo flores o le llevo caldo?',['El caldo, si el médico lo deja','Flores, que el caldo se lo toma usted']],['¿Usted cree en los sueños, mijo? Soñé con un gallo.',['Cuénteselo a ella, que se ríe','Ese sueño anuncia cosas feas']]]},
    {a:/Mercado de Valencia/,donde:'el Mercado de Valencia',cuento:'1:La comadre ya camina. Le prometí un hervido: voy al mercado por la verdura.',
     preg:[['¿El ocumo lo pongo antes o después de la yuca?',['Pregúntele a la verdulera, que ella sabe','Échelo todo junto y que se arregle solo']],['Mi nieto no quiere auyama. ¿Qué hago?',['Licuada en la sopa ni se entera','Que se quede sin comer una semana']]]},
    {a:/Teatro Municipal/,donde:'el Teatro Municipal',cuento:'1:Hoy canta mi nieto en el Teatro Municipal. ¡Si llego brincada se me corre el colorete!',
     preg:[['¿Cree que llore cuando lo oiga?',['Llore tranquila, que para eso fue','No, usted es de las duras']],['¿Aplaudo entre canción y canción?',['Aplauda cuando aplaudan los demás','Grite el nombre del nieto bien duro']]]}],
   fin:['3:Ay, mijo, me bajo rezando. Tome, pero aprenda a frenar.','0:Llegué. Un brinquito por aquí y otro por allá. Dios lo cuide.','1:¡Como en mecedora! Dios me lo bendiga. Tome y cómase algo.']}
 ]
 let moto=null
 function ofreceMoto(){
  const c=toca('moto',PASAJEROS),cap=capitulo(c)
  say(cuento(c),c.cara,c.nombre);dialogue.luego=()=>elegirRuta(c,cap)
 }
 function elegirRuta(c,cap){
  urge('lugar-'+CIUDAD+'-suelo');urge('movil-moto');urge('movil-carro-crema');urge('anda-'+c.cara)
  const l=LUGARES[CIUDAD],de=cercano(l.parada.x+6,l.parada.y+3),a=puerta(cap.a)
  const caminos=CAMINOS.map(k=>{const r=ruta_(de,a,k.coste);return {...k,r,huecos:r.filter(p=>obstaculo(...p)==='hueco').length,muros:r.filter(p=>obstaculo(...p)==='reductor').length,colas:r.filter(p=>obstaculo(...p)==='cola').length}})
  const k=Math.min(640/(l.w*32),416/(l.h*32)),W=l.w*32*k,H=l.h*32*k,X=(640-W)/2,Y=(416-H)/2
  RONDA.mostrar({titulo:'¿Por dónde nos vamos?',subtitulo:c.nombre+' va '+al(cap.donde),
   texto:caminos.map(m=>m.n+': '+m.r.length+' casillas, '+m.huecos+(m.huecos===1?' hueco, ':' huecos, ')+m.muros+(m.muros===1?' policía acostado, ':' policías acostados, ')+m.colas+(m.colas===1?' cola.':' colas.')).join(' · '),
   pintar:t=>{L.caja(t,0,0,640,416,'#21192b');const im=ART['lugar-'+CIUDAD+'-suelo'];if(im)t.drawImage(im,X,Y,W,H);L.caja(t,0,0,640,416,'#140c2040')
    caminos.forEach((m,i)=>{for(const [x,y] of m.r)L.caja(t,X+(x*32+8+i*6)*k-1,Y+(y*32+8+i*6)*k-1,4,4,m.color)})
    const P=([x,y],col,txt)=>{const u=X+(x*32+16)*k,v=Y+(y*32+16)*k;L.caja(t,u-6,v-6,12,12,'#21192b');L.caja(t,u-4,v-4,8,8,col);L.letra(t,txt,u,v-10,{lado:'center',tam:14})}
    P(de,'#fff3d4','AQUÍ');P(a,'#ff6a5a',cap.donde.replace(/^(la|el) /,'').toUpperCase())
    caminos.forEach((m,i)=>{L.caja(t,8,8+i*24,14,14,m.color);L.letra(t,m.n,28,21+i*24,{tam:13})})},
   acciones:caminos.map(m=>[m.n,()=>arrancar(c,cap,de,a,m)])})
 }
 function arrancar(c,cap,de,a,camino){
  // Distancia a destino por calle, para saber cuánto falta aunque usted se salga de la ruta.
  const dist=new Map([[a.join(),0]]),cola=[a]
  for(const [x,y] of cola)for(const [u,v] of PASOS){const X=x+u,Y=y+v,k=X+','+Y;if(RODABLE(X,Y)&&!dist.has(k)){dist.set(k,dist.get(x+','+y)+1);cola.push([X,Y])}}
  const sig=camino.r[1]||a,dir=PASOS.findIndex(([u,v])=>u===sig[0]-de[0]&&v===sig[1]-de[1])
  moto={c,cap,camino,a,dist,x:de[0],y:de[1],p:0,dir:Math.max(0,dir),quiere:Math.max(0,dir),v:0,bruscos:0,charla:0,aciertos:0,pregunta:null,dicho:'1:¡Arranque pues!',t:0,freno:-9,ultimo:0,total:Math.max(1,dist.get(de.join())||camino.r.length)}
  pantallaMoto()
 }
 function brusco(q){moto.bruscos++;moto.dicho=q;moto.cuando=moto.t;sound('sello')}
 const libre=d=>RODABLE(moto.x+PASOS[d][0],moto.y+PASOS[d][1])
 function girar(d){
  if(!moto)return
  moto.quiere=d
  if(moto.p===0&&libre(d))moto.dir=d
  // Devolverse se puede en cualquier momento.
  else if(moto.p>0&&d===3-moto.dir){if(moto.v>1)brusco('4:¡Epa! ¿Se devolvió así, de golpe?');moto.x+=PASOS[moto.dir][0];moto.y+=PASOS[moto.dir][1];moto.dir=d;moto.p=1-moto.p}
 }
 function acelerar(){if(moto&&moto.v<3){moto.v++;sound('menu')}}
 function frenar(){
  if(!moto||!moto.v)return
  if(moto.t-moto.freno<.45&&moto.v>=1)brusco('4:¡Los frenos, chamo! Casi salgo volando.')
  moto.v--;moto.freno=moto.t;sound('menu');llegada()
 }
 const falta=()=>moto.dist.get(moto.x+','+moto.y)??99
 function llegada(){if(moto&&moto.v===0&&falta()<=1){finMoto();return true}return false}
 function avanzar(dt){
  const m=moto;if(!m||m.pregunta)return
  m.t+=dt
  if(!m.v)return
  if(m.p===0&&m.quiere!==m.dir&&libre(m.quiere)){if(m.v>=3)brusco('3:¡Curva a toda! Me abracé a usted por puro miedo.');m.dir=m.quiere}
  if(m.p===0&&!libre(m.dir)){if(m.v>=2)brusco('4:¡Frenazo contra la acera! Bájele, pues.');m.v=0;llegada();return}
  m.p+=VEL[m.v]*dt
  if(m.p<1)return
  m.p=0;m.x+=PASOS[m.dir][0];m.y+=PASOS[m.dir][1]
  const o=obstaculo(m.x,m.y)
  if(o&&m.v>1)brusco({hueco:'4:¡Ese hueco! Se me subió el almuerzo.',reductor:'3:¡El policía acostado! Por ahí se pasa suavecito.',cola:'4:¡Casi le damos a ese carro! Despacio en la cola.'}[o])
  const hecho=1-falta()/m.total
  if(m.charla<2&&hecho>=[.25,.6][m.charla]){
   const [q,r]=m.cap.preg[m.charla],orden=FASE8.azar(m.c.id+ficha(m.c.id).veces+m.charla,2)
   m.pregunta={q,bien:r[0],op:orden?[r[1],r[0]]:r};pantallaMoto()
  }
 }
 function contestar(texto){
  const m=moto;if(!m?.pregunta)return
  const ok=texto===m.pregunta.bien;if(ok)m.aciertos++
  m.dicho=ok?'1:Ah, pues sí. Me gustó ese consejo.':'3:Mmm… mejor maneje y no aconseje.';m.cuando=m.t;m.pregunta=null;m.charla++;sound(ok?'win':'menu');pantallaMoto()
 }
 function pantallaMoto(){
  const m=moto
  RONDA.mostrar({titulo:'Mototaxi · '+m.c.nombre,subtitulo:estado(),volver:null,
   texto:m.pregunta?'«'+m.pregunta.q+'»':'Flechas o toque hacia dónde doblar. E acelera, Q frena. Para llegar, deténgase frente a la bandera.',
   pintar:pintaMoto,
   tocar:(x,y)=>{if(!moto||moto.pregunta)return;const dx=x-320,dy=y-208;if(Math.hypot(dx,dy)<30){frenar();return}girar(Math.abs(dx)>Math.abs(dy)?dx<0?1:2:dy<0?3:0);if(!moto.v)acelerar()},
   tecla:k=>{const d={arrowdown:0,s:0,arrowleft:1,a:1,arrowright:2,d:2,arrowup:3,w:3}[k];if(d!==undefined){girar(d);return true}if(k==='e'||k==='enter'||k===' '){acelerar();return true}if(k==='q'||k==='shift'){frenar();return true}return false},
   acciones:m.pregunta?m.pregunta.op.map(o=>[o,()=>contestar(o)]):[['Acelerar',acelerar],['Frenar',frenar],['◀ Izquierda',()=>girar(1)],['▲ Arriba',()=>girar(3)],['▼ Abajo',()=>girar(0)],['Derecha ▶',()=>girar(2)],['Dejar el viaje',()=>{moto=null;RONDA.cerrar();avisar('El pasajero se baja y busca otra moto. Aquí se queda la suya.')}]]})
 }
 const estado=()=>'Velocidad '+['parada','suave','buena','a fondo'][moto.v]+' · faltan '+falta()+' · sustos '+moto.bruscos
 function pintaMoto(t,ahora){
  const m=moto;if(!m)return
  const dt=m.ultimo?tope((ahora-m.ultimo)/1000,0,.1):0;m.ultimo=ahora
  avanzar(dt)
  if(!moto)return
  if(typeof el!=='undefined')el('ronda-sub').textContent=estado()
  const l=LUGARES[CIUDAD],px=(m.x+PASOS[m.dir][0]*m.p)*32+16,py=(m.y+PASOS[m.dir][1]*m.p)*32+28
  const cx=Math.round(tope(px-320,0,l.w*32-640)),cy=Math.round(tope(py-220,0,l.h*32-416))
  const capa=n=>{const im=ART['lugar-'+CIUDAD+'-'+n];if(im)t.drawImage(im,cx,cy,640,416,0,0,640,416)}
  L.caja(t,0,0,640,416,'#4a6a3a');capa('suelo')
  // La ruta elegida, a puntos, y lo que hay en la calle.
  for(const [x,y] of m.camino.r){const u=x*32-cx+13,v=y*32-cy+13;if(u>-20&&u<650&&v>-20&&v<430){L.caja(t,u,v,6,6,'#21192b');L.caja(t,u+1,v+1,4,4,m.camino.color)}}
  for(let y=Math.floor(cy/32);y<=Math.floor(cy/32)+13;y++)for(let x=Math.floor(cx/32);x<=Math.floor(cx/32)+20;x++){
   const o=obstaculo(x,y);if(!o)continue;const u=x*32-cx,v=y*32-cy
   if(o==='hueco'){L.caja(t,u+4,v+14,24,12,'#3a2a30');L.caja(t,u+8,v+10,16,20,'#3a2a30');L.caja(t,u+9,v+16,14,8,'#1a1018');L.caja(t,u+6,v+12,6,2,'#c8a078')}
   else if(o==='reductor'){for(let i=0;i<8;i++)L.caja(t,u+i*4,v+12,4,10,i%2?'#ffd23e':'#2a2030');L.caja(t,u,v+22,32,2,'#00000060')}
   else L.celda(t,'movil-carro-crema',0,0,80,70,u-24,v-40,1)
  }
  const [ax,ay]=m.a,bx=ax*32-cx+16,bv=ay*32-cy+28
  L.caja(t,bx-1,bv-46,3,46,'#21192b');L.caja(t,bx+2,bv-46,22,14,'#21192b');L.caja(t,bx+2,bv-44,20,10,'#ff6a5a');L.caja(t,bx-12,bv-2,24,4,'#ff6a5a')
  dibujaMoto(t,px-cx,py-cy,m.dir,m.c.cara,m.v&&!motion.matches?Math.floor(ahora/110)%4:0)
  const im=ART['lugar-'+CIUDAD+'-frente'];if(im){t.save();t.globalAlpha=.55;t.drawImage(im,cx,cy,640,416,0,0,640,416);t.restore()}
  if(night())L.caja(t,0,0,640,416,'#10143a70')
  // Flecha al destino cuando queda fuera de la vista.
  if(bx<0||bx>640||bv<0||bv>416){const g=Math.atan2(bv-208,bx-320),u=320+Math.cos(g)*180,v=208+Math.sin(g)*140;L.caja(t,u-7,v-7,14,14,'#21192b');L.caja(t,u-5,v-5,10,10,'#ff6a5a')}
  const dice=m.pregunta?m.pregunta.q:m.dicho&&m.t-(m.cuando||0)<3.5?m.dicho.replace(/^\d:/,''):''
  if(dice){L.caja(t,70,8,562,60,'#21192b');L.caja(t,73,11,556,54,'#fff3d4');L.busto(t,m.c.cara,8,4,m.pregunta?0:m.dicho[0]==='1'?1:2,.66)
   const lineas=[''];for(const p of dice.split(' ')){const i=lineas.length-1;if((lineas[i]+' '+p).length>52)lineas.push(p);else lineas[i]=(lineas[i]+' '+p).trim()}
   lineas.slice(0,2).forEach((q,i)=>L.letra(t,q,84,34+i*22,{tam:15,color:'#2a1c34',borde:null}))}
 }
 // La moto de la calle (assets/movil-moto.png) con quien la lleva y su parrillero detrás.
 function dibujaMoto(t,x,y,dir,cara,paso,k=1){
  const hoja=ART['movil-moto'],yo=ART['anda-'+cara]
  if(!hoja)return
  L.caja(t,x-16*k,y-3*k,32*k,5*k,'#1a113055')
  const fila=dir===0?1:dir===3?2:0,izq=dir===1
  const par=(du,dv)=>{if(yo)spr(t,yo,0,(dir===0?0:dir===3?3:dir===1?1:2)*40,32,30,Math.round(x+du*k-16*k),Math.round(y+dv*k-48*k),k)}
  if(dir===0)par(0,-9)
  spr(t,hoja,paso*48,fila*60,48,60,Math.round(x-24*k),Math.round(y-56*k),k,izq)
  if(dir===3)par(0,6);else if(dir===1)par(11,0);else if(dir===2)par(-11,0)
 }
 function finMoto(){
  const m=moto;moto=null
  const suave=tope(1-m.bruscos*(m.c.gusto==='suave'?.25:.16),0,1),rapido=tope(1.6-m.t/(m.total/2.4),0,1),charla=m.aciertos/2
  const gusta=m.c.gusto==='suave'?m.camino.id!=='atajo':m.camino.id!=='calma'||m.camino.r.length<m.total*1.2
  const nota=m.c.gusto==='suave'?suave*.6+rapido*.1+charla*.2+(gusta?.1:0):suave*.4+rapido*.3+charla*.2+(gusta?.1:0)
  pagar('moto',m.c,nota,'Llegaron '+al(m.cap.donde)+' con '+m.bruscos+(m.bruscos===1?' susto.':' sustos.'))
 }

 // ═════════════ 2. Mecánico, en el taller de Caracas: oír, mirar, escoger la pieza y el orden.
 // Los puntos de la lámina f8-turnos-lamina-taller.
 const PARTES={bateria:{n:'Batería',p:[132,236]},filtro:{n:'Filtro de aire',p:[318,172]},bujias:{n:'Bujías',p:[318,232]},correa:{n:'Correa',p:[462,240]},radiador:{n:'Radiador',p:[320,338]},aceite:{n:'Aceite',p:[222,192]}}
 const AVERIAS=[
  {id:'bornes',parte:'bateria',ruido:[[1400,0,.03],[1400,0,.03],[1400,0,.03]],oye:'«Tac, tac, tac» y el motor ni voltea. Las luces del tablero, muy débiles.',humo:null,temp:.3,
   ve:{bateria:'Los bornes están forrados de un polvo verdoso y flojos.'},pasos:['Apagar todo y sacar la llave','Quitar primero el cable negativo','Limpiar los bornes con cepillo','Poner el positivo y apretarlo','Poner el negativo al final'],trampa:'Echarle agua de chorro a la batería'},
  {id:'bujia',parte:'bujias',ruido:[[90,50,.12],[60,40,.05],[95,55,.12],[40,30,.04]],oye:'Tose y brinca: «prum… prum, fff, prum». Tiembla el carro entero.',humo:'#9a9aa8',temp:.4,
   ve:{bujias:'Una bujía sale negra y mojada, con el electrodo gastado.'},pasos:['Apagar y dejar enfriar el motor','Quitar el cable de la bujía','Sacar la bujía vieja con su llave','Enroscar la nueva a mano','Apretar y conectar su cable'],trampa:'Meterla a martillazos hasta que entre'},
  {id:'correa',parte:'correa',ruido:[[2100,2600,.25],[2300,2000,.2]],oye:'Un chillido agudo apenas prende, peor al acelerar: «iiiiii».',humo:null,temp:.45,
   ve:{correa:'La correa está cuarteada, brillante y floja: se hunde con un dedo.'},pasos:['Apagar y sacar la llave','Aflojar el tensor','Sacar la correa vieja','Calzar la nueva en las poleas','Tensar y probar con el dedo'],trampa:'Untarle grasa para que no chille'},
  {id:'manguera',parte:'radiador',ruido:[[300,900,.5],[700,200,.4]],oye:'Un «shhhh» largo de vapor, y huele dulzón. La aguja se va al rojo.',humo:'#f0f4f8',temp:.95,
   ve:{radiador:'La manguera de arriba tiene una grieta y gotea verde.'},pasos:['Apagar y esperar a que enfríe','Abrir la tapa despacio con un trapo','Cambiar la manguera y las abrazaderas','Rellenar con refrigerante','Prender y vigilar la aguja'],trampa:'Abrir la tapa en caliente de una vez'},
  {id:'aire',parte:'filtro',ruido:[[70,45,.2],[55,35,.2]],oye:'Suena ahogado, como con gripe: «bu… bu… buu». No agarra fuerza.',humo:'#2a2a34',temp:.5,
   ve:{filtro:'El filtro está tapado de tierra: ni la luz lo atraviesa.'},pasos:['Apagar el motor','Soltar los ganchos de la caja','Sacar el filtro sucio','Limpiar la caja por dentro','Poner el filtro nuevo y cerrar'],trampa:'Rodar el carro sin filtro'},
  {id:'aceite',parte:'aceite',ruido:[[180,170,.04],[185,175,.04],[180,170,.04],[185,175,.04],[180,170,.04]],oye:'Un golpeteo seco y parejo arriba del motor: «tiqui-tiqui-tiqui».',humo:'#6a7aa8',temp:.7,
   ve:{aceite:'La varilla sale casi seca: apenas una manchita negra abajo.'},pasos:['Parquear en plano y apagar','Esperar unos minutos','Medir con la varilla limpia','Echar aceite poquito a poco','Volver a medir y tapar'],trampa:'Llenar hasta que rebose'}
 ]
 const SANO={bateria:'La batería se ve limpia y bien apretada.',filtro:'El filtro está razonablemente limpio.',bujias:'Las bujías salen secas y color canela.',correa:'La correa está tensa y sin grietas.',radiador:'Mangueras secas y el agua en su nivel.',aceite:'La varilla marca justo en la raya.'}
 const CARROS=[
  {id:'efrain',nombre:'Don Efraín',cara:'abuelo',nuevo:'0:Buenas. Este carro se llama La Perla y tiene más años que usted, pana.',bien:'1:¡Mi mecánico! La Perla preguntó por usted.',regular:'0:Vuelvo, chamo. La otra vez quedó andando… a medias.',mal:'3:Regresé porque soy terco. La otra vez salí en grúa.',
   cap:[{cuento:'0:Le prometí a los nietos llevarlos a Morrocoy, y vea cómo suena.'},{cuento:'1:Los nietos quieren ir otra vez, y La Perla amaneció brava.'},{cuento:'1:Ahora es el viaje grande: hasta Mérida. No me deje en el páramo.'},{cuento:'0:Mi nieta está aprendiendo a manejar en La Perla. Cuídela.'}],
   fin:['3:Bueno… empujando también se llega. Será otro día.','0:Anda, con su tosecita, pero anda. Gracias.','1:¡Suena como de agencia! Los nietos le van a mandar dibujo.']},
  {id:'yelitza',nombre:'Profe Yelitza',cara:'estudiante',nuevo:'0:Hola. Doy clases en el liceo y sin carro llego al segundo timbre.',bien:'1:¡Salvador! Les conté a mis alumnos de usted.',regular:'0:Yo otra vez. Hoy con más calma, por favor.',mal:'3:Los muchachos todavía se ríen de cómo llegué. Con cuidado.',
   cap:[{cuento:'3:Hoy tengo consejo de profesores y mire lo que hace este bicho.'},{cuento:'0:Voy a llevar a tres alumnos a la feria de ciencias. Tiene que quedar fino.'},{cuento:'1:¡Ganaron la feria! Y ahora el carro quiso celebrar a su manera.'}],
   fin:['3:Me voy en metro. Lo intentamos luego.','0:Me sirve para llegar. Gracias.','1:¡Impecable! Voy a poner esto de ejemplo de método científico.']}
 ]
 let mec=null
 function ofreceMec(){
  const c=toca('mecanico',CARROS)
  say(cuento(c),c.cara,c.nombre);dialogue.luego=()=>{
   const q=mio(),f=AVERIAS[FASE8.azar(c.id+':'+ficha(c.id).veces+':'+(q.hechos.mecanico||0),AVERIAS.length)]
   mec={c,f,vistos:[],oido:0,errores:0,fallos:0,fase:'mirar',hechos:[],humoT:-9,dice:'Prenda el motor y escuche. Después destape lo que sospeche.'};taller()}
 }
 function suena(){mec.f.ruido.forEach(([a,b,d],i)=>tone(a,b||a,d,a>1000?'square':'sawtooth',.05,i*.22,a>1000?3000:900))}
 function taller(){
  const m=mec;if(!m)return
  urge('f8-turnos-lamina-taller')
  const acciones=[]
  if(m.fase==='mirar'){
   acciones.push(['Prender el motor',()=>{m.oido++;m.humoT=now();suena();m.dice=m.f.oye;taller()}])
   for(const [id,p] of Object.entries(PARTES))acciones.push(['Revisar: '+p.n,()=>revisarParte(id)])
   acciones.push(['Ya sé qué es',()=>{m.fase='pieza';m.dice='¿Cuál pieza tiene la falla?';taller()}])
  }else if(m.fase==='pieza'){
   for(const [id,p] of Object.entries(PARTES))acciones.push(['Es '+p.n.toLowerCase(),()=>escogerParte(id)])
   acciones.push(['Volver a revisar',()=>{m.fase='mirar';m.dice='Mire otra vez, sin apuro.';taller()}])
  }else{
   const todos=[...m.f.pasos,m.f.trampa].sort((a,b)=>FASE8.azar(m.f.id+a,97)-FASE8.azar(m.f.id+b,97))
   for(const p of todos)if(!m.hechos.includes(p))acciones.push([p,()=>paso(p)])
  }
  RONDA.mostrar({titulo:'Taller de Chúo',subtitulo:m.c.nombre+' · '+(m.fase==='orden'?'paso '+(m.hechos.length+1)+' de '+m.f.pasos.length:'destapadas '+m.vistos.length+' de 6'),texto:m.dice,volver:null,
   tocar:(x,y)=>{const q=Object.entries(PARTES).find(([,p])=>Math.hypot(x-p.p[0],y-p.p[1])<46);if(!q)return;if(m.fase==='mirar')revisarParte(q[0]);else if(m.fase==='pieza')escogerParte(q[0])},
   pintar:(t,ahora)=>{
    L.lamina(t,'f8-turnos-lamina-taller')
    for(const [id,p] of Object.entries(PARTES)){const v=m.vistos.includes(id);L.caja(t,p.p[0]-7,p.p[1]-7,14,14,'#21192b');L.caja(t,p.p[0]-5,p.p[1]-5,10,10,v?m.f.ve[id]?'#ff6a5a':'#7ae08a':'#ffd23e')}
    // La aguja de la temperatura y el humo también cuentan, para quien juega sin sonido.
    const oye=m.oido>0;L.caja(t,520,24,96,20,'#21192b');L.caja(t,523,27,90,14,'#fff3d4');L.caja(t,586,27,27,14,'#e8584f');if(oye)L.caja(t,523+Math.round(m.f.temp*84),24,5,20,'#21192b');L.letra(t,'TEMP',568,62,{lado:'center',tam:13})
    if(oye&&m.f.humo){const k=motion.matches?0:Math.floor(ahora/220)%5;for(let i=0;i<5;i++){const y=150-((i*28+k*6)%140);L.caja(t,360+Math.round(Math.sin(i*1.7+k)*16),y,18-i*2,14-i,m.f.humo)}}
    if(oye){const forma=m.f.ruido;for(let i=0;i<60;i++){const q=forma[Math.floor(i/60*forma.length*2)%forma.length],h=Math.max(2,Math.round(q[2]*70*(.5+Math.abs(Math.sin(i*(q[0]>1000?2.6:.6))))));L.caja(t,40+i*4,40-h/2,3,h,'#7ae0ff')}L.letra(t,'RUIDO',40,72,{tam:13})}
    m.hechos.forEach((p,i)=>L.caja(t,16+i*26,388,20,20,'#7ae08a'))
   },acciones})
 }
 function revisarParte(id){const m=mec;if(!m.vistos.includes(id))m.vistos.push(id);m.dice=m.f.ve[id]||SANO[id];sound(m.f.ve[id]?'win':'menu');taller()}
 function escogerParte(id){
  const m=mec
  if(id===m.f.parte){m.fase='orden';m.dice='Esa es. Ahora, ¿en qué orden se arregla?';sound('win')}
  else{m.errores++;m.fase='mirar';m.dice=m.errores>=2?'«Chamo, ya cambiamos dos piezas buenas…» Revise antes de escoger.':'La cambiaron y sigue igual. Vuelva a oír y a mirar.';sound('sello')}
  taller()
 }
 function paso(p){
  const m=mec
  if(p===m.f.pasos[m.hechos.length]){m.hechos.push(p);sound('menu')
   if(m.hechos.length===m.f.pasos.length){mec=null
    const nota=tope(1-m.errores*.25-m.fallos*.12-Math.max(0,m.vistos.length-2)*.05,0,1)
    return pagar('mecanico',m.c,nota,'Era '+PARTES[m.f.parte].n.toLowerCase()+'. '+(m.errores+m.fallos===0?'A la primera y sin un solo paso en falso.':'Errores: '+(m.errores+m.fallos)+'.'))}
   m.dice='Bien. ¿Y ahora?'}
  else{m.fallos++;sound('sello');m.dice=p===m.f.trampa?'«¡Eso no, muchacho! Así se daña más.»':'Todavía no: antes falta otra cosa.'}
  taller()
 }

 // ═════════════ 3. Barbero de Elorza: la tijera sobre la cabeza, mechón por mechón.
 const CELDA=20,CABEZA={x:220,y:40}
 // Zonas en celdas sobre la cabeza: c,r de la esquina y ancho, alto. La nuca se ve en el espejito de la derecha.
 const ZONAS={copete:{n:'arriba',c:1,r:0,w:8,h:3},pollina:{n:'la pollina',c:2,r:3,w:6,h:1},izq:{n:'el lado izquierdo',c:0,r:3,w:2,h:4},der:{n:'el lado derecho',c:8,r:3,w:2,h:4},patIzq:{n:'la patilla izquierda',c:0,r:7,w:1,h:2},patDer:{n:'la patilla derecha',c:9,r:7,w:1,h:2},nuca:{n:'la nuca',c:13,r:3,w:3,h:4}}
 const CELDAS=Object.entries(ZONAS).flatMap(([z,q])=>Array.from({length:q.w*q.h},(_,i)=>({z,c:q.c+i%q.w,r:q.r+Math.floor(i/q.w)})))
 const HERRAMIENTAS=[{n:'Tijera (baja un punto)',f:v=>Math.max(1,v-1)},{n:'Máquina (deja corto)',f:v=>Math.min(v,1)},{n:'Navaja (rapa)',f:()=>0}]
 const LARGO=['rapado','corto','medio','largo']
 const CLIENTES=[
  {id:'wilmar',nombre:'Coplero Wilmar',cara:'llanero',nuevo:'0:Camarita, vengo por un corte, que parezco un matorral.',bien:'1:¡Mi barbero! Con su corte hasta afino mejor.',regular:'0:Aquí otra vez, cuñao. Hoy más parejito.',mal:'3:¡Ah malaya! Pasé un mes con sombrero por usted. Con cuidado.',
   cap:[{cuento:'1:Canto en el contrapunteo. Arriba largo para peinármelo, y a los lados corto.',pide:{copete:3,pollina:2,izq:1,der:1,patIzq:2,patDer:2,nuca:1}},
    {cuento:'1:Pasé a la final. Lados rapados, arriba medio y las patillas largas de galán.',pide:{copete:2,pollina:2,izq:0,der:0,patIzq:3,patDer:3,nuca:0}},
    {cuento:'3:Me caso, cuñao. Todo medio y decente. La nuca corta. Las patillas, cortas.',pide:{copete:2,pollina:2,izq:2,der:2,patIzq:1,patDer:1,nuca:1}}],
   fin:['4:Cuñao, parezco potro trasquilado. Tome, y practique.','0:Se deja ver, camarita. Con el sombrero queda fino.','1:¡Ni el día del bautizo quedé así! Me voy a cantarle a la sabana.']},
  {id:'yonaiker',nombre:'Yonaiker',cara:'nino',nuevo:'0:Mi mamá dice que no salga de aquí pareciendo un espantapájaros.',bien:'1:¡El señor del corte bueno! En la escuela me lo copiaron.',regular:'0:Otra vez yo. Sin jalarme las orejas, ¿sí?',mal:'3:Me tapé con la gorra una semana. Despacito hoy.',
   cap:[{cuento:'0:Mañana es la foto de la escuela: arriba medio, pollina corta y lados cortos.',pide:{copete:2,pollina:1,izq:1,der:1,patIzq:1,patDer:1,nuca:1}},
    {cuento:'1:Quiero como el jinete: arriba largo, un lado rapado y el otro corto. ¡Porfa!',pide:{copete:3,pollina:3,izq:0,der:1,patIzq:0,patDer:1,nuca:1}},
    {cuento:'1:Salgo de abanderado. Todo cortico, pero la pollina medio para un ladito.',pide:{copete:1,pollina:2,izq:1,der:1,patIzq:1,patDer:1,nuca:1}}],
   fin:['3:Mi mamá lo va a venir a ver… y no contenta.','0:Está bien. Un poquito chueco, pero bien.','1:¡Quedé burda de fino! Me voy a ver en todos los vidrios.']}
 ]
 let bar=null
 function ofreceBarba(){
  const c=toca('barbero',CLIENTES),cap=capitulo(c)
  say(cuento(c),c.cara,c.nombre);dialogue.luego=()=>{bar={c,pide:cap.pide,dice:cap.cuento.replace(/^\d:/,''),largo:CELDAS.map(()=>3),h:0,cur:0,trazo:new Set(),repite:0,tocado:0};silla()}
 }
 const celdaEn=(x,y)=>CELDAS.findIndex(q=>x>=CABEZA.x+q.c*CELDA&&x<CABEZA.x+(q.c+1)*CELDA&&y>=CABEZA.y+q.r*CELDA*(q.z==='nuca'?1:1)&&y<CABEZA.y+(q.r+1)*CELDA)
 function cortar(i){
  if(!bar||i<0)return
  bar.cur=i
  const v=HERRAMIENTAS[bar.h].f(bar.largo[i])
  if(v===bar.largo[i])return
  bar.largo[i]=v;bar.tocado++;sound(bar.h===1?'sello':'menu')
 }
 // Lo que pidió, zona por zona, en palabras de barbería.
 const pedido=()=>Object.entries(bar.pide).map(([z,v])=>ZONAS[z].n+' '+LARGO[v]).join(', ')
 function silla(){
  const b=bar;if(!b)return
  urge('f8-turnos-lamina-barberia')
  RONDA.mostrar({titulo:'La silla de Toñito',subtitulo:b.c.nombre+' · con '+HERRAMIENTAS[b.h].n.split(' ')[0].toLowerCase(),volver:null,
   texto:b.repite?'«Le repito, mire: '+pedido()+'.»':b.tocado?'Pase la herramienta por encima del pelo. Si no se acuerda, pregúntele otra vez.':'«'+b.dice+'»',
   pintar:pintaCabeza,
   trazo:(x,y,fase)=>{if(fase==='inicio')b.trazo.clear();if(fase==='fin')return silla();const i=celdaEn(x,y);if(i>=0&&!b.trazo.has(i)){b.trazo.add(i);cortar(i);if(typeof el!=='undefined')el('ronda-sub').textContent=b.c.nombre+' · '+ZONAS[CELDAS[i].z].n}},
   tecla:k=>{const d={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]}[k]
    if(d){mueveTijera(...d);return true}
    if(k==='e'||k==='enter'||k===' '){cortar(b.cur);return true}
    if(k==='q'){b.h=(b.h+1)%3;silla();return true}
    return false},
   acciones:[...HERRAMIENTAS.map((h,i)=>[(i===b.h?'● ':'')+h.n,()=>{b.h=i;silla()}]),['¿Cómo era que lo quería?',()=>{b.repite++;silla()}],['¡Listo! Que se vea en el espejo',entregarCorte]]})
 }
 // Las flechas saltan a la celda más cercana en esa dirección.
 function mueveTijera(a,b){
  const q=CELDAS[bar.cur];let mejor=bar.cur,nota=1e9
  CELDAS.forEach((p,i)=>{const du=p.c-q.c,dv=p.r-q.r,delante=du*a+dv*b;if(delante<=0)return;const n=delante+Math.abs(du*b-dv*a)*3;if(n<nota){nota=n;mejor=i}})
  bar.cur=mejor
 }
 const coincide=()=>CELDAS.reduce((n,q,i)=>{const d=Math.abs(bar.largo[i]-bar.pide[q.z]);return n+(d===0?1:d===1?.4:0)},0)/CELDAS.length
 function entregarCorte(){
  const b=bar,n=coincide();bar=null
  const nota=tope((n-.45)/.5-Math.max(0,b.repite-1)*.08,0,1)
  pagar('barbero',b.c,nota,'Quedó parecido a lo pedido en un '+Math.round(n*100)+'%.')
 }
 function pintaCabeza(t){
  const b=bar;if(!b)return
  L.lamina(t,'f8-turnos-lamina-barberia')
  const B=(x,y,w,h,c)=>L.caja(t,x,y,w,h,c),X=CABEZA.x,Y=CABEZA.y,piel=b.c.id==='wilmar'?['#8a5236','#b8744a','#d89a66']:['#96603e','#c8885a','#e8ac74']
  // Cuello, cara y orejas, a bloques de 4: la misma mano que las figuras.
  B(X+52,Y+190,96,70,'#21192b');B(X+56,Y+190,88,70,piel[0]);B(X+8,Y+300-44,184,80,'#21192b');B(X+12,Y+260,176,80,b.c.id==='wilmar'?'#3a76a0':'#c8443c');B(X+76,Y+260,48,20,'#f4ecd8')
  for(const u of [-20,196]){B(X+u,Y+112,24,48,'#21192b');B(X+u+4,Y+116,16,40,piel[1])}
  B(X-4,Y+28,208,152,'#21192b');B(X+12,Y+12,176,196,'#21192b');B(X+32,Y+204,136,20,'#21192b');B(X,Y+32,200,144,piel[1]);B(X+16,Y+16,168,188,piel[1]);B(X+36,Y+204,128,16,piel[1]);B(X+40,Y+80,120,60,piel[2])
  for(const u of [52,120]){B(X+u,Y+108,28,6,'#2a1c22');B(X+u+4,Y+122,20,16,'#fff8ec');B(X+u+10,Y+124,8,12,'#2a1c22');B(X+u+10,Y+124,3,3,'#ffffff')}
  B(X+92,Y+130,16,32,piel[0]);B(X+92,Y+130,6,28,piel[2]);B(X+72,Y+176,56,8,'#6a2a2a');B(X+80,Y+184,40,4,piel[0])
  // Espejito de atrás con la nuca.
  B(X+252,Y+40,96,120,'#21192b');B(X+256,Y+44,88,112,'#8ab0c8');B(X+264,Y+56,72,100,piel[1]);L.letra(t,'ATRÁS',X+300,Y+34,{lado:'center',tam:13})
  CELDAS.forEach((q,i)=>{
   const v=b.largo[i],u=X+q.c*CELDA,w=Y+q.r*CELDA
   if(q.z==='copete'){const alza=v*9;B(u,w-alza*(q.r===0?1:0),CELDA,CELDA+alza*(q.r===0?1:0),v?'#2a1a24':piel[1])}
   else B(u,w,CELDA,CELDA+(q.z==='pollina'?v*5:v>1?v*2:0),v>1?'#2a1a24':v===1?'#4a3038':piel[1])
   if(v===0)for(let k=0;k<4;k++)B(u+3+k*4,w+4+(k*7)%12,2,2,'#7a5040')
   else if(v===1)for(let k=0;k<7;k++)B(u+2+(k*5)%16,w+2+(k*7)%16,2,2,piel[0])
   else for(let k=0;k<v;k++){B(u+3+k*5,w+3+k%2*4,2,10+v*2,'#5a3a44');B(u+5+k*5,w+5,1,6,'#8a5a58')}
  })
  const q=CELDAS[b.cur],u=X+q.c*CELDA,w=Y+q.r*CELDA
  for(const [a,c,d,e] of [[0,0,CELDA,3],[0,CELDA-3,CELDA,3],[0,0,3,CELDA],[CELDA-3,0,3,CELDA]])B(u+a,w+c,d,e,'#ffd23e')
  // La herramienta en la mano, junto al cursor.
  if(b.h===0){for(let k=0;k<8;k++){B(u+20+k*3,w-6-k*3,4,4,'#e8ecf4');B(u+20+k*3,w+8+k,4,4,'#c8ccd8')}B(u+44,w-32,12,10,'#21192b');B(u+44,w+14,12,10,'#21192b')}
  else if(b.h===1){B(u+22,w-4,20,38,'#21192b');B(u+25,w,14,30,'#c8443c');for(let k=0;k<5;k++)B(u+24+k*4,w-10,2,7,'#e8ecf4')}
  else{B(u+22,w+4,34,8,'#21192b');B(u+24,w+6,30,4,'#e8ecf4');B(u+46,w+10,10,24,'#8a5a34')}
  L.letra(t,ZONAS[q.z].n.toUpperCase()+': '+LARGO[b.largo[b.cur]].toUpperCase(),320,404,{lado:'center',tam:17})
 }

 // ═════════════ 4. Fotógrafa de Mérida: encargos de encuadre con el modo foto de siempre.
 const casaDe_=re=>{const l=LUGARES.andes,p=l.puertas.find(p=>re.test(p.rotulo||''));return [p.x*32-64,p.y*32-96,p.x*32+96,p.y*32+32]}
 const vecino_=n=>{const v=vecinos.find(v=>v.g.nombre===n);return v?[v.x*32,v.y*32-24,v.x*32+32,v.y*32+32]:null}
 const FOTOS={
  catedral:{pide:'1:Quiero la Catedral entera, bien en el medio, sin cortarle las torres.',caja:()=>{const [a,b,c,d]=casaDe_(/Catedral/);return [a-32,b-64,c+32,d]},que:'la Catedral'},
  heladeria:{pide:'1:Fotografíeme la heladería de los mil sabores, con la puerta a un tercio del cuadro.',caja:()=>casaDe_(/Heladería/),que:'la heladería',punto:[213,208]},
  teleferico:{pide:'0:El teleférico, de noche y con sus luces. Espere a que oscurezca, pues.',caja:()=>casaDe_(/TELEF/),que:'el teleférico',noche:true},
  eloy:{pide:'0:Un retrato de Don Eloy. Él no se queda quieto: acérquese y céntrelo.',caja:()=>vecino_('Don Eloy'),que:'Don Eloy',dia:true},
  posada:{pide:'1:La Posada El Frailejón, de día, centrada. Es para pegarla en la recepción.',caja:()=>casaDe_(/Frailej/),que:'la posada',dia:true},
  dulceria:{pide:'1:La dulcería, pero que salga a la derecha y a la izquierda se vea la calle.',caja:()=>casaDe_(/^Dulcería/),que:'la dulcería',punto:[427,208]}
 }
 const RETRATADOS=[
  {id:'eloy',nombre:'Don Eloy',cara:'andino',nuevo:'0:Buenas, mano. Quiero mandarle postales a mi nieta, que estudia lejos.',bien:'1:Mi nieta pegó su foto en la nevera. ¿Me hace otra, mano?',regular:'0:La nieta dijo que se veía un poquito torcida. Otra, ¿sí o qué?',mal:'3:La muchacha creyó que era la foto de un poste. Con cariño hoy.',
   cap:[{foto:'catedral',cuento:'0:La primera tiene que ser la Catedral, que ella se bautizó ahí.'},{foto:'heladeria',cuento:'1:De chiquita pedía helado de queso. Mándele la heladería.'},{foto:'teleferico',cuento:'0:Dice que sueña con el teleférico prendido. Vamos a dárselo.'},{foto:'posada',cuento:'1:¡Viene en diciembre! Quiere ver dónde va a dormir.'}],
   fin:['3:Eso no se entiende, mano. Guárdela usted.','0:Está pasable. Le pongo su estampilla.','1:¡Ah, caramba! Hasta huele a páramo. Ella va a llorar.']},
  {id:'benilde',nombre:'Señora Benilde',cara:'andina',nuevo:'0:A la orden. Estoy armando el álbum del barrio antes de que cambie todo.',bien:'1:Su foto quedó de portada del álbum. Siga, siga.',regular:'0:La puse en una esquinita. A ver si esta sí va grande.',mal:'3:Salió cortada, mijo. Mire bien antes de apretar.',
   cap:[{foto:'eloy',cuento:'0:Empecemos por la gente: Don Eloy lleva cuarenta años en esta esquina.'},{foto:'dulceria',cuento:'1:La dulcería de mi comadre, que hizo los dulces de mis quince.'},{foto:'catedral',cuento:'0:Y al final, la Catedral, que sin ella no es Mérida.'}],
   fin:['3:No, mijo, esa no la puedo pegar.','0:Sirve para el álbum, en hoja de adentro.','1:¡Preciosa! Va con letra dorada debajo.']}
 ]
 function ofreceFoto(){
  const c=toca('foto',RETRATADOS),cap=capitulo(c),f=FOTOS[cap.foto]
  say(cuento(c)+'|'+f.pide,c.cara,c.nombre)
  dialogue.luego=()=>{mio().activo={oficio:'foto',c:c.id,foto:cap.foto,nota:null,tomas:0};save();avisar('Encargo: '+f.que+'. Busque el sitio y abra la cámara (F).')}
 }
 // Cuánto se parece el cuadro a lo pedido: entero, en su lugar y a su hora.
 function medir(q){
  const f=FOTOS[q.foto],r=f.caja()
  if(s.lugar!=='andes'||!r)return {nota:0,porque:'Ahí no sale '+f.que+'.'}
  const [a,b,c,d]=[r[0]-cam.x,r[1]-cam.y,r[2]-cam.x,r[3]-cam.y]
  const dentro=Math.max(0,Math.min(c,640)-Math.max(a,0))*Math.max(0,Math.min(d,416)-Math.max(b,0))/((c-a)*(d-b))
  if(dentro<.6)return {nota:0,porque:dentro?'Salió cortado: '+f.que+' se sale del cuadro.':'Ahí no sale '+f.que+'.'}
  if(f.noche&&!night())return {nota:.2,porque:'Era de noche como la quería.'}
  if(f.dia&&night())return {nota:.3,porque:'Con esta oscuridad no se le ve la cara.'}
  const [px,py]=f.punto||[320,208],lejos=Math.hypot(((a+c)/2-px)/1.3,(b+d)/2-py)
  const nota=tope(1-Math.max(0,lejos-30)/190,0,1)*(dentro>.98?1:.7)
  return {nota,porque:nota>.75?'Encuadre redondito.':nota>.45?'Se ve, aunque quedó corrida.':'Quedó muy a un lado. Muévase o corra el cuadro.'}
 }
 function alDisparar(){
  const q=mio().activo;if(q?.oficio!=='foto')return
  const m=medir(q);q.tomas++
  if(m.nota>0&&(q.nota===null||m.nota>q.nota)){q.nota=m.nota;q.porque=m.porque}
  avisar(m.porque+(q.nota!==null?' Cuando quiera, llévela.':''));save()
 }
 function entregarFoto(){
  const q=mio().activo,c=RETRATADOS.find(r=>r.id===q.c),f=FOTOS[q.foto]
  if(q.nota===null)return say('0:Todavía no veo '+f.que+'. '+'|'+f.pide,c.cara,c.nombre)
  const usar_=()=>pagar('foto',c,q.nota-Math.max(0,q.tomas-4)*.05,q.porque)
  say(q.nota>.75?'1:¡A ver, a ver esa foto!':'0:Muéstreme qué salió.',c.cara,c.nombre);dialogue.luego=usar_
 }

 // ═════════════ 5. Encomiendas en Maracaibo: la tinta se corrió; hay que leer rótulos y preguntar.
 const DIRECCIONES=[
  {re:/Casa La Roja/,placa:'«Familia Urdaneta · Casa La Roja». Del marco cuelga un tambor de gaita chiquito.',media:'Casa La …',pistas:['La que buscáis tiene un tambor de gaita guindao en la puerta, primo.','Es la primera de la hilera de colores, viniendo de la Basílica.']},
  {re:/Casa de la Gaita/,placa:'«Casa de la Gaita · ensayos los viernes». Se oye una charrasca adentro.',media:'Casa de la …ita',pistas:['¿La de los viernes? Vos vais por la bulla y llegáis solito.','Queda entre la casa roja y el taller de cuatros, mijo.']},
  {re:/Casa Verde/,placa:'«Casa Verde · se hacen hallacas por encargo». Huele a guiso.',media:'Casa V… (guiso)',pistas:['Seguí el olor a guiso y allí es, verídico.','Está pegaíta a la Posada Carabobo.']},
  {re:/Casa del Zaguán/,placa:'«Los Morales · Casa del Zaguán». El zaguán está fresco y recién barrido.',media:'Casa del Z…',pistas:['La del corredor largo y fresquito, en la segunda fila.','Es la del principio de la calle de abajo, antes de la escuelita.']},
  {re:/Casa Morada/,placa:'«Doña Nurys · Casa Morada». Una mata de cayena tapa medio número.',media:'Casa M…ada',pistas:['La de la señora Nurys, la de la cayena, ¿la habéis visto?','Entre la escuelita y la casa celeste, mirá.']},
  {re:/Casa Celeste/,placa:'«Casa Celeste · los Fuenmayor». Hay una pelota de goma en el techo.',media:'Casa …leste',pistas:['La de los muchachos que botan la pelota al techo.','Color de cielo, al ladito de la dulcería.']},
  {re:/Palafito de Yajaira/,placa:'«Yajaira · se remiendan atarrayas». Una red secándose en la baranda.',media:'Palafito de Ya…',pistas:['Sobre el agua, donde cuelgan las redes, hacia el poniente.','El primer palafito, primo, el de la señora que remienda.']},
  {re:/Palafito del pescador/,placa:'«Palafito del pescador». En el pilote, amarrada, una curiara azul.',media:'Palafito …dor',pistas:['Donde está amarrada la curiara azul, ¡molleja de bonita!','El del medio del agua, que no es el de Yajaira.']}
 ]
 const DESTINATARIOS=[
  {id:'chiquinquira',nombre:'Señora Chiquinquirá',cara:'abuela',nuevo:'0:¿Encomienda pa’ mí? Entregá, mijo, entregá.',bien:'1:¡El muchacho que sí llega! Sentate, que hay conservita.',regular:'0:Vos otra vez. La otra llegó dando vueltas, ¿ah?',mal:'3:La anterior terminó en casa ajena. Leé bien, primo.',
   cap:[{cuento:'0:Debe ser el paquete de mi hijo, que trabaja en Punto Fijo.'},{cuento:'1:¡Otra de mi muchacho! Dijo que venía el hilo pa’ mi mantel.'},{cuento:'1:Esta trae el pasaje: ¡viene pa’ la Feria de la Chinita!'}],
   fin:['3:Con tanta vuelta se me enfrió la alegría. Gracias igual.','0:Gracias, mijo. Llegó, que es lo que importa.','1:¡Qué molleja de rápido! Vos sois de los buenos.']},
  {id:'regulo',nombre:'Don Régulo',cara:'abuelo',nuevo:'0:Mandado mío son tres cajitas. Yo no puedo caminar con esta rodilla.',bien:'1:¡Primo! Con vos las cosas llegan antes que el chisme.',regular:'0:Tratá de no marearte con los colores de las casas hoy.',mal:'3:Me llamaron reclamando. Fijate bien en los rótulos, ¿sí?',
   cap:[{cuento:'0:Son repuestos de cuatro pa’ mis antiguos alumnos.'},{cuento:'1:Hoy van partituras: estamos armando un conjunto de gaita.'},{cuento:'1:¡Invitaciones! Vuelvo a tocar, y quiero que vayan todos.'}],
   fin:['3:Bueno, otro día será mejor.','0:Llegaron. Con su rodeo, pero llegaron.','1:¡Fino, fino! Venite a oírnos, que hay puesto pa’ vos.']}
 ]
 const puertaMa=d=>LUGARES.maracaibo.puertas.find(p=>d.re.test(p.rotulo))
 // El rótulo está a un lado de la puerta, y nunca donde va el timbre (objetos.js lo pone a la derecha si hay pared).
 const rotuloEn=p=>[p.x+('h#o'.includes(LUGARES.maracaibo.rejilla[p.y][p.x+1])?-1:1),p.y]
 function ofreceReparto(){
  const c=toca('reparto',DESTINATARIOS)
  say('0:¡Epa! Tres paquetes y a los tres se les corrió la tinta con la lluvia.|'+cuento(c),c.cara,c.nombre)
  dialogue.luego=()=>{
   const q=mio(),n=q.hechos.reparto||0,orden=DIRECCIONES.map((d,i)=>i).sort((a,b)=>FASE8.azar(n+':'+DIRECCIONES[a].re,101)-FASE8.azar(n+':'+DIRECCIONES[b].re,101))
   q.activo={oficio:'reparto',c:c.id,cajas:orden.slice(0,3).map(d=>({d,listo:false,pistas:0})),errores:0,pasos:s.steps,preguntas:0};save()
   avisar('Lleva 3 paquetes. Lea los rótulos de las puertas y pregúntele a la gente.')}
 }
 const paquete=i=>'paquete '+(i+1)+': '+DIRECCIONES[mio().activo.cajas[i].d].media
 function enPuerta(d){
  const q=mio().activo,D=DIRECCIONES[d]
  if(q?.oficio!=='reparto')return
  MENU.abrir('La puerta',[{n:'Leer el rótulo',f:()=>say('0:'+D.placa,null,'El rótulo')},
   ...q.cajas.map((k,i)=>k.listo?null:{n:'Entregar '+paquete(i),f:()=>tocarPuerta(d,i)}).filter(Boolean),{n:'Seguir'}])
 }
 function tocarPuerta(d,i){
  const q=mio().activo,k=q.cajas[i],c=DESTINATARIOS.find(x=>x.id===q.c)
  if(k.d!==d){q.errores++;save();sound('sello');return say('3:Aquí no es, mijo. Ese nombre ni me suena. ¿Ya preguntaste por ahí?',null,'Desde la ventana')}
  k.listo=true;sound('timbre');save()
  const faltan=q.cajas.filter(x=>!x.listo).length
  if(faltan)return say('1:¡Sí es aquí! Gracias, primo. Te faltan '+faltan+'.',null,'Desde la ventana')
  const andado=s.steps-q.pasos,nota=tope(1-q.errores*.2-Math.max(0,andado-260)/600-Math.max(0,q.preguntas-4)*.05,0,1)
  pagar('reparto',c,nota,'Tres de tres'+(q.errores?', con '+q.errores+(q.errores===1?' puerta equivocada.':' puertas equivocadas.'):', sin fallar una puerta.'))
 }
 function preguntar(v){
  const q=mio().activo
  MENU.abrir(v.g.nombre,[...q.cajas.map((k,i)=>k.listo?null:{n:'Buscar '+paquete(i),f:()=>{
    const p=DIRECCIONES[k.d].pistas[FASE8.azar(v.g.nombre+k.d,2)];q.preguntas++;k.pistas++;save();say('0:'+p,v.g.id,v.g.nombre,v)}}).filter(Boolean),
   {n:'Conversar de otra cosa',f:()=>{sigue=v;hablar(v);sigue=null}}])
 }

 // ═════════════ 6. Mesonero en la enramada de Doña Chepina: tomar, cantar la comanda y servir en orden.
 const COMEDOR='f8-turnos-comedor'
 const PLATOS=['empanada de cazón','pastel de chucho','sancocho de pescado','pargo frito','papelón con limón','jugo de parchita']
 // Casilla desde la que se atiende cada mesa y donde se sientan.
 const MESAS=[{x:4,y:6},{x:13,y:6},{x:4,y:9},{x:13,y:9}]
 const BARRA={x:8,y:4}
 const COMENSALES=[
  [{id:'pescador',nombre:'Perlero Ramón',cap:['0:Treinta años sacando perlas y hoy solo quiero comer sentado.','1:Mi hijo ya sale conmigo a la mar. ¡Hoy se come doble!','1:El muchacho sacó su primera perla. ¡Muchacho ’er cará!','0:La perla es pa’ la mamá. A la barriga que le toque lo de siempre.']},{id:'margarita',nombre:'Doña Lourdes',cap:['1:Mijo, anota bien, que este señor cambia de idea.','0:Ese hombre no se cansa de contar la misma pesca.','1:Lloré, para qué te voy a mentir.','1:Me la voy a poner el día de la Virgen.']}],
  [{id:'turista',nombre:'Señor Humberto',cap:['0:Venimos de Caracas. ¿Qué es eso del chucho, pana?','1:Volvimos solo por el pastel, chamo. En serio.','0:Estamos buscando casa aquí. No le digas a mi suegra.','1:¡Nos mudamos! Ya digo “compai” y todo.']},{id:'ejecutiva',nombre:'Señora Ligia',cap:['3:Él se quemó como un cangrejo, mírelo.','1:La niña pide la misma empanada desde enero.','0:La casa tiene una mata de mango. Con eso me convencieron.','1:Somos margariteños de a poquito.']}],
  [{id:'musico',nombre:'Cuatrista Alí',cap:['1:Ensayo de galerón: con la barriga llena sale mejor.','0:Me salió un contrato pa’ la fiesta de la Virgen.','1:¡Toqué hasta que amaneció! Traigo un hambre de burro.','1:Estoy enseñando a un carajito. Ya rasga derecho.']},{id:'tamborera',nombre:'Nazareth',cap:['1:Yo marco y él canta, compai.','1:Le dije que cobrara bien esta vez.','0:No oyó nada de lo que dije. Cobró en empanadas.','1:El carajito toca mejor que él, no se lo digas.']}],
  [{id:'nino',nombre:'Ronny',cap:['0:Mi mamá me dejó venir solo con mi prima. ¡Como grandes!','1:Saqué diecinueve en el examen. ¡Celebramos!','1:Estoy juntando conchas pa’ un collar.','0:El collar era pa’ mi abuela. No le cuentes.']},{id:'nina',nombre:'Gabi',cap:['1:Yo pago con lo de mi alcancía.','0:Él copió una pregunta. Una sola.','1:Yo llevo la cuenta de las conchas: van cuarenta.','1:La abuela ya sabe. Se hizo la sorprendida.']}]
 ]
 const SALA=[{id:'familia',nombre:'La mesa de Don Ramón'},{id:'caracas',nombre:'La familia de Caracas'},{id:'alia',nombre:'Los músicos'},{id:'primos',nombre:'Los primos'}]
 const CHEPINA={id:'chepina',nombre:'Doña Chepina',cara:'cocinera',nuevo:'1:¡Mijo, te necesito! El mesonero se fue a una boda. ¿Me atiendes las mesas?',bien:'1:¡Volvió mi mano derecha! Las mesas preguntaron por ti.',regular:'0:Vente, compai. La otra vez se enfriaron dos platos.',mal:'3:Ay, mijo, la otra vez repartiste sancocho como barajitas. Con calma.',
  cap:[{cuento:'0:Toma el pedido mesa por mesa, me lo cantas en la barra y sirves en orden.'},{cuento:'0:Hoy viene más gente. El primero que pide es el primero que come.'},{cuento:'1:Estás aprendiendo. Ni libreta necesitas ya.'}],
  fin:['3:Bueno, nadie nace sabiendo. Cómete algo antes de irte.','0:Salió el almuerzo. Con dos tropiezos, pero salió.','1:¡Ni un plato cambiado! Cuando quieras te doy el delantal.']}
 function ofreceMesas(){
  const c=CHEPINA
  say(cuento(c),c.cara,c.nombre)
  dialogue.luego=()=>{
   const q=mio(),n=q.hechos.mesas||0,cuantas=n?4:3,dia=n+':'+FASE8.jornada()
   q.activo={oficio:'mesas',mesas:Array.from({length:cuantas},(_,m)=>({pide:[0,1].map(p=>FASE8.azar(dia+':'+m+':'+p,6)),orden:null,comanda:[],servida:false})),fase:'pedir',turno:0,fallos:0,repite:0};save()
   entrarComedor()}
 }
 function entrarComedor(){const l=LUGARES[COMEDOR];if(l)FASE8.pasar(COMEDOR,[l.entrada.x,l.entrada.y],'La enramada de Chepina')}
 function tomarPedido(m){
  const q=mio().activo,k=q.mesas[m],g=COMENSALES[m],cap=(mio().hechos.mesas||0)%g[0].cap.length
  const otra=k.orden!==null
  if(otra)q.repite++
  else k.orden=q.mesas.filter(x=>x.orden!==null).length
  save()
  say(otra?'3:¿Otra vez, mijo? Bueno: '+PLATOS[k.pide[0]]+'.':g[0].cap[cap]+'|0:Para mí, '+PLATOS[k.pide[0]]+'.',g[0].id,g[0].nombre)
  dialogue.luego=()=>{say((otra?'0:Y yo, ':g[1].cap[cap]+'|0:A mí, ')+PLATOS[k.pide[1]]+'.',g[1].id,g[1].nombre);dialogue.luego=()=>{
   if(!otra&&q.mesas.every(x=>x.orden!==null))avisar('Ya están todas. Cante la comanda en la barra.')}}
 }
 let pluma=0
 // En la barra se canta de memoria: mesa por mesa, en el orden en que pidieron.
 function comanda(){
  const q=mio().activo,orden=[...q.mesas.keys()].sort((a,b)=>q.mesas[a].orden-q.mesas[b].orden),m=orden[pluma],k=q.mesas[m]
  RONDA.mostrar({titulo:'La comanda',subtitulo:'Mesa '+(m+1)+' · '+SALA[m].nombre+' · plato '+(k.comanda.length+1)+' de 2',
   texto:'«Cántame, mijo: ¿qué pidió la mesa '+(m+1)+'?»',
   pintar:t=>{L.caja(t,0,0,640,416,'#6a4430');for(let i=0;i<13;i++)L.caja(t,0,i*32,640,3,'#4a2c22');L.caja(t,120,40,400,336,'#21192b');L.caja(t,126,46,388,324,'#fff3d4')
    L.letra(t,'MESA '+(m+1),320,88,{lado:'center',tam:30,color:'#8a3a3a',borde:null})
    orden.forEach((n,i)=>L.letra(t,(n===m?'> ':'  ')+'Mesa '+(n+1)+': '+(q.mesas[n].comanda.map(p=>PLATOS[p]).join(', ')||'…'),140,140+i*44,{tam:14,max:360,color:'#2a1c34',borde:null}))},
   acciones:[...PLATOS.map((p,i)=>[p[0].toUpperCase()+p.slice(1),()=>{
     k.comanda.push(i);sound('menu')
     if(k.comanda.length===2){pluma++
      if(pluma>=q.mesas.length){q.fase='servir';q.turno=0;pluma=0;save();RONDA.cerrar();sound('timbre');return avisar('¡Sale la comida! Sirva en el orden en que pidieron.')}}
     save();comanda()}]),['Borrar esta mesa',()=>{k.comanda.length=0;comanda()}]]})
 }
 function enBarra(){
  const q=mio().activo
  if(q.mesas.some(k=>k.orden===null))return say('0:Todavía hay mesas sin pedir, mijo. Camina, camina.','cocinera','Doña Chepina')
  if(q.fase==='pedir'){pluma=0;for(const k of q.mesas)k.comanda=[];return comanda()}
  say('1:Ahí está todo en la bandeja. ¡Que se enfría!','cocinera','Doña Chepina')
 }
 const mismos=(a,b)=>[...a].sort().join()===[...b].sort().join()
 function servir(m){
  const q=mio().activo,k=q.mesas[m],g=COMENSALES[m]
  if(k.orden!==q.turno){q.fallos++;save();sound('sello');return say('4:¡Epa! Esos que pidieron antes están mirando pa’cá.',g[1].id,g[1].nombre)}
  k.servida=true;q.turno++
  const bien=mismos(k.comanda,k.pide)
  if(!bien)q.fallos++
  sound(bien?'win':'menu');save()
  say(bien?'1:¡Así mismo era! ’Tá bueno, compai.':'3:Mijo, esto no fue lo que pedimos… pero se ve sabroso.',g[0].id,g[0].nombre)
  if(q.turno===q.mesas.length)dialogue.luego=()=>pagar('mesas',CHEPINA,tope(1-q.fallos*.2-q.repite*.08,0,1),q.fallos?'Hubo '+q.fallos+' tropiezos en el comedor.':'Todo a su mesa y en su orden.')
 }

 // ═════════════ 7. Guía turístico por Coro: hitos de verdad, el grupo detrás y preguntas en el camino.
 const HITOS=[
  {id:'catedral',re:/Catedral de Coro/,n:'la Catedral',tema:'fe',cierto:'Es de las más antiguas del país: empezó a levantarse en el siglo XVI.',falso:['La armaron entera en una sola noche de luna llena.','Es un centro comercial con campanario, inaugurado ayer.']},
  {id:'cruz',punto:[36,17],n:'la Cruz de San Clemente',tema:'historia',cierto:'La tradición la une a la fundación de Coro. Es de madera y se cuida mucho.',falso:['La trajo un turista en la maleta el año pasado.','Es de plástico y se cambia cada carnaval.']},
  {id:'rejas',re:/Ventanas de Hierro/,n:'las Ventanas de Hierro',tema:'fachadas',cierto:'Le dan nombre sus rejas de hierro forjado, y la portada es de gusto barroco.',falso:['Las rejas son de chocolate y por eso hay que visitarla de noche.','Se llama así porque aquí funcionó una fábrica de neveras.']},
  {id:'arcaya',re:/Arcaya/,n:'el Balcón de los Arcaya',tema:'fachadas',cierto:'Casona colonial con balcón de madera: desde ahí se veía pasar la calle.',falso:['El balcón se construyó para aterrizar helicópteros.','Es la casa más alta de Venezuela: cuarenta pisos.']},
  {id:'dulce',re:/Dulcería coriana/,n:'la Dulcería coriana',tema:'sabores',cierto:'En Falcón el dulce de leche de cabra es cosa seria.',falso:['Aquí inventaron la pasta con salmón noruego.','Los dulces se hacen con arena de los médanos.']},
  {id:'parque',punto:[38,22],n:'los Médanos',tema:'naturaleza',cierto:'Son dunas que mueve el viento; por eso el paisaje cambia de forma.',falso:['Es arena pintada que renuevan cada lunes.','Son los restos de una pista de nieve.']}
 ]
 const DUDAS={
  fe:['¿Se puede entrar en traje de baño a la iglesia?',['Mejor con ropa y en silencio: hay gente rezando','Claro, y con la cava']],
  historia:['¿Coro fue importante de verdad?',['Sí: fue la primera capital de la provincia de Venezuela','No, aquí nunca pasó nada']],
  fachadas:['¿De qué están hechas estas paredes gruesas?',['De adobe y bahareque: por eso adentro está fresco','De cartón piedra']],
  sabores:['¿Puedo llevar dulces para mi casa?',['Sí, las conservas aguantan el viaje si no les da sol','Guárdelos en el bolsillo del pantalón']],
  naturaleza:['¿Vamos a las dunas ahora, a pleno mediodía?',['Mejor temprano o al atardecer: la arena quema','Sí, y descalzos, que se siente sabroso']]
 }
 const GUSTOS={fe:'las iglesias',historia:'la historia vieja',fachadas:'las casas coloniales',sabores:'comer algo dulce',naturaleza:'ver la arena'}
 const GRUPOS=[
  {id:'familia-paz',nombre:'La familia Paz',cara:'turista',figuras:['turista','nina','ejecutiva'],nuevo:'1:¡Hola! Venimos de Maracay con la niña y poco tiempo.',bien:'1:¡Nuestro guía! La niña todavía repite lo que usted contó.',regular:'0:Otra vuelta, pero sin tanto sol, por favor.',mal:'3:La vez pasada la niña terminó perdida. Cuéntenos despacio.',
   cap:[{cuento:'1:Queremos ver casas coloniales, algo de historia y un dulcito.',gustos:['fachadas','historia','sabores']},{cuento:'1:Volvimos con la abuela: iglesias, historia y la arena.',gustos:['fe','historia','naturaleza']},{cuento:'0:La niña hace una tarea sobre Coro. Necesita datos de verdad.',gustos:['historia','fachadas','naturaleza']}],
   fin:['3:Nos vamos con más dudas que antes. Será.','0:Bonito paseo. La niña se cansó, pero bonito.','1:¡Espectacular! Lo vamos a recomendar en Maracay.']},
  {id:'lucia',nombre:'Profesora Lucía y sus alumnos',cara:'ejecutiva',figuras:['ejecutiva','estudiante','nino'],nuevo:'0:Buenas. Traigo dos alumnos y la condición de que no invente nada.',bien:'1:¡El guía que no inventa! Los muchachos sacaron veinte.',regular:'0:Aquí otra vez. Los datos, verificados, ¿sí?',mal:'3:Un alumno escribió lo de las rejas de chocolate. Con seriedad hoy.',
   cap:[{cuento:'0:Hoy toca fe y arquitectura de la colonia.',gustos:['fe','fachadas','historia']},{cuento:'1:Hoy, geografía y sabores de Falcón.',gustos:['naturaleza','sabores','historia']}],
   fin:['3:Tendré que desmentir medio paseo en clase.','0:Cumplió. Repasaremos un par de cosas.','1:Clase magistral. ¿Seguro no es maestro?']}
 ]
 let grupo=[],rastro=[]
 const puntoHito=h=>{if(h.punto)return h.punto;const p=LUGARES.coro.puertas.find(p=>h.re.test(p.rotulo));return [p.x,p.y+2]}
 function ofreceGuia(){
  const c=toca('guia',GRUPOS),cap=capitulo(c)
  say(cuento(c),c.cara,c.nombre)
  dialogue.luego=()=>{mio().activo={oficio:'guia',c:c.id,gustos:cap.gustos,vistos:[],aciertos:0,puntos:0,pasos:s.steps};grupo=[];rastro=[];save();avisar('Lleve al grupo a 3 sitios que les gusten: '+cap.gustos.map(g=>GUSTOS[g]).join(', ')+'.')}
 }
 const rezagado=()=>grupo.some(g=>Math.hypot(g.x-(s.x*32+16),g.y-(s.y*32+28))>32*5)
 function enHito(h){
  const q=mio().activo
  if(q?.oficio!=='guia')return
  const c=GRUPOS.find(x=>x.id===q.c)
  if(q.vistos.includes(h.id))return say('0:Este ya nos lo contó, guía. ¿Vamos a otro?',c.cara,c.nombre)
  if(rezagado())return say('3:¡Guía, espérenos! Venimos atrás con este solazo.',c.cara,c.nombre)
  const n=FASE8.azar(c.id+h.id+ficha(c.id).veces,3),op=[...h.falso];op.splice(n,0,h.cierto)
  RONDA.mostrar({titulo:'Frente a '+h.n,subtitulo:c.nombre+' espera su explicación',texto:'Escoja lo que les va a contar. Si no está seguro, los letreros de la ciudad ayudan.',volver:null,
   acciones:op.map(t=>[t,()=>{const ok=t===h.cierto;sound(ok?'win':'sello');dudaHito(h,c,ok)}])})
 }
 function dudaHito(h,c,ok){
  const q=mio().activo,[pregunta,[buena,mala]]=DUDAS[h.tema],n=FASE8.azar(h.id+c.id,2),op=n?[mala,buena]:[buena,mala]
  RONDA.mostrar({titulo:'Una pregunta del grupo',subtitulo:ok?'«¡Qué interesante!»':'«Mmm… eso suena raro.»',texto:'«'+pregunta+'»',volver:null,
   acciones:op.map(t=>[t,()=>{
    if(t===buena)q.puntos++
    if(ok)q.aciertos++
    q.vistos.push(h.id);sound(t===buena?'win':'menu');save();RONDA.cerrar()
    if(q.vistos.length<3)return avisar('Van '+q.vistos.length+' de 3. '+(q.gustos.includes(h.tema)?'Les encantó.':'No era lo que más querían ver.'))
    const gusto=q.vistos.filter(v=>q.gustos.includes(HITOS.find(x=>x.id===v).tema)).length
    grupo=[];pagar('guia',c,tope(q.aciertos/3*.45+q.puntos/3*.25+Math.min(3,gusto)/3*.3,0,1),'Datos ciertos: '+q.aciertos+' de 3. Sitios de su gusto: '+Math.min(3,gusto)+'.')}])})
 }
 // El grupo camina más despacio que usted: sigue sus pasos.
 function caminaGrupo(dt){
  const q=mio().activo
  if(q?.oficio!=='guia')return
  const c=GRUPOS.find(x=>x.id===q.c)
  if(!grupo.length)grupo=c.figuras.map((id,i)=>({id,x:s.x*32+16+(i-1)*14,y:s.y*32+28+6,i:0,dir:0,anda:false}))
  const yo=[s.x*32+16,s.y*32+28],ult=rastro[rastro.length-1]
  if(!ult||ult[0]!==yo[0]||ult[1]!==yo[1]){rastro.push(yo);if(rastro.length>400){rastro.shift();for(const g of grupo)g.i=Math.max(0,g.i-1)}}
  grupo.forEach((g,n)=>{
   const meta=rastro[Math.min(g.i,rastro.length-1)];g.anda=false
   if(!meta||rastro.length-1-g.i<1+n&&Math.hypot(g.x-meta[0],g.y-meta[1])<3)return
   const dx=meta[0]-g.x,dy=meta[1]-g.y,d=Math.hypot(dx,dy),paso=Math.min(d,(128-n*8)*dt)
   if(d>1){g.x+=dx/d*paso;g.y+=dy/d*paso;g.anda=true;g.dir=Math.abs(dx)>Math.abs(dy)?dx<0?1:2:dy<0?3:0}
   if(d<4&&g.i<rastro.length-1-n)g.i++
  })
 }

 // ═════════════ Quién da cada trabajo, y lo que el motor pregunta.
 const OFICIOS={moto:ofreceMoto,mecanico:ofreceMec,barbero:ofreceBarba,foto:ofreceFoto,reparto:ofreceReparto,mesas:ofreceMesas,guia:ofreceGuia}
 const NOMBRES_={moto:'el mototaxi',mecanico:'el taller',barbero:'la barbería',foto:'el encargo de fotos',reparto:'las encomiendas',mesas:'las mesas',guia:'el paseo'}
 function pedir(k){
  const q=mio().activo
  if(q&&q.oficio!==k)return MENU.abrir('Ya tiene un turno a medias',[{n:'Terminar primero '+NOMBRES_[q.oficio]},{n:'Dejarlo y empezar este',f:()=>{mio().activo=null;grupo=[];OFICIOS[k]()}}])
  if(q&&k==='foto')return MENU.abrir('El encargo',[{n:'Entregar la foto',f:entregarFoto},{n:'¿Qué era que quería?',f:()=>say(FOTOS[q.foto].pide,'ejecutiva','Doña Aura')},{n:'Dejar el encargo',f:()=>{mio().activo=null;save()}},{n:'Sigo buscando'}])
  if(q&&k==='mesas')return MENU.abrir('Las mesas',[{n:'Volver al comedor',f:entrarComedor},{n:'Dejar el turno',f:()=>{mio().activo=null;save()}}])
  if(q)return MENU.abrir(NOMBRES_[k],[{n:'Seguir con el turno'},{n:'Dejar el turno',f:()=>{mio().activo=null;grupo=[];save()}}])
  OFICIOS[k]()
 }
 const trabajo=(k,lugar,cerca,id,nombre,dice)=>({k,en:l=>l.id===lugar,cerca,id,nombre,dice,abre:()=>pedir(k),pide:()=>mio().activo?.oficio!==k})
 const junto=(re,dx,dy)=>l=>{const p=l.puertas.find(p=>re.test(p.rotulo||''));return p?[p.x+dx,p.y+dy]:[l.entrada.x,l.entrada.y]}
 const gente=[
  trabajo('moto','valencia',l=>[l.parada.x+5,l.parada.y+2],'motorizado','Jefe de parada Rubén','1:¡Epa! Parada La Rápida. Me falta un piloto y sobra gente apurada.|0:La moto es de la línea. Sin brincos, que la clientela habla.'),
  trabajo('mecanico','caracas',junto(/Taller mecánico/,3,2),'petrolero','Maestro Chúo','0:Aquí se oye primero y se desarma después, chamo.|1:¿Me das una mano con el carro que acaba de entrar?'),
  trabajo('barbero','elorza',junto(/Barbería/,3,2),'abuelo','Maestro Toñito','1:¡Camarita! Mi pulso ya no es el de antes, pero el suyo sí.|0:Atienda la silla y la propina es suya.'),
  trabajo('foto','andes',junto(/Catedral/,4,2),'ejecutiva','Doña Aura','0:A la orden. Tengo el estudio lleno de encargos y las rodillas vencidas.|1:Usted pone el ojo y las piernas, ¿sí o qué?'),
  trabajo('reparto','maracaibo',junto(/Posada Carabobo/,3,2),'tendero','Don Hermógenes','1:¡Qué molleja de paquetes! Vení, que me quedé sin repartidor.'),
  trabajo('mesas','porlamar',junto(/Empanadas/,3,2),'cocinera','Doña Chepina','1:¡Mijo! La enramada está llena y yo no tengo sino dos manos.'),
  trabajo('guia','coro',l=>[l.entrada.x-5,l.entrada.y-2],'guia-coro','Licenciada Yusmary','0:Oficina de turismo, que hoy es una mesa y una sombrilla.|1:Llegó gente y no hay guía. ¿Se anima?')
 ]
 // La parada de motos, a la vista junto a quien la manda.
 const objetos=[{k:'parada',hoja:'movil-moto',en:l=>l.id==='valencia',cerca:l=>[l.parada.x+8,l.parada.y+2],ancho:1,n:()=>'Parada de mototaxis',usar:()=>pedir('moto'),
  dibuja(X,Y){pide('movil-moto');const im=ART['movil-moto'];oval(ctx,X,Y,28,6,'#1a113060');if(im){spr(ctx,im,0,0,48,60,X-34,Y-54);spr(ctx,im,48,0,48,60,X-12,Y-48)}box(X+22,Y-58,3,58,ink);box(X+8,Y-70,34,16,ink);box(X+10,Y-68,30,12,'#ffd23e');pixelText('MOTO',X+25,Y-59,{align:'center',escala:1,color:ink})}}]

 function vivir(dt){
  if(!envuelto&&typeof FOTO!=='undefined'&&FOTO.alDisparar){const base=FOTO.alDisparar;FOTO.alDisparar=()=>{const r=base();alDisparar();return r};envuelto=true}
  if(s.lugar!=='coro')return
  if(mio().activo?.oficio==='guia')caminaGrupo(Math.min(.1,dt||.016))
 }
 let envuelto=false,sigue=null
 function vecinos_(l){
  if(l.id!==COMEDOR||mio().activo?.oficio!=='mesas')return []
  return mio().activo.mesas.flatMap((k,m)=>[[-1,0],[1,0]].map(([a],i)=>({x:MESAS[m].x+a*1+(i?1:0),y:MESAS[m].y-1,id:COMENSALES[m][i].id,nombre:COMENSALES[m][i].nombre,dice:'0:…',pasea:false,f8mesa:m})))
 }
 function hablarV(v){
  if(sigue===v)return false
  if(v.g.f8mesa!==undefined){const q=mio().activo;if(q.fase==='servir'){q.mesas[v.g.f8mesa].servida?say('1:Comiendo, mijo. No me hables con la boca llena.',v.g.id,v.g.nombre,v):servir(v.g.f8mesa)}else tomarPedido(v.g.f8mesa);return true}
  const q=mio().activo
  if(q?.oficio==='reparto'&&s.lugar==='maracaibo'&&!v.g.sitio){preguntar(v);return true}
  return false
 }
 function cosas(l){
  const q=mio().activo,r=[],pon=(x,y,n,usar)=>r.push({tipo:'sitio',x,y,n,o:{usar},lejos:1})
  if(l.id===COMEDOR&&q?.oficio==='mesas'){
   q.mesas.forEach((k,m)=>{if(!k.servida)for(const d of [0,1])pon(MESAS[m].x+d,MESAS[m].y,q.fase==='servir'?'Servir la mesa '+(m+1):'Pedido de la mesa '+(m+1),()=>q.fase==='servir'?servir(m):tomarPedido(m))})
   for(const d of [0,1])pon(BARRA.x+d,BARRA.y,'La barra de la cocina',enBarra)
  }
  if(l.id==='maracaibo'&&q?.oficio==='reparto')DIRECCIONES.forEach((D,d)=>{const p=puertaMa(D);if(p)pon(...rotuloEn(p),'Rótulo de la puerta',()=>enPuerta(d))})
  if(l.id==='coro'&&q?.oficio==='guia')for(const h of HITOS){const [x,y]=puntoHito(h);pon(x,y,'Explicar '+h.n,()=>enHito(h))}
  return r
 }
 function figuras(l){
  const r=[],q=mio().activo
  if(l.id==='coro'&&q?.oficio==='guia'){
   grupo.forEach(g=>{pide('anda-'+g.id);const x=Math.round(g.x),y=Math.round(g.y),p=g.anda&&!motion.matches?{ciclo:(now()/420+x/50)%1}:0
    r.push({x,y,figura:()=>person(g.id,x,y,g.dir,p,false),dibuja(){oval(ctx,x,y,11,4,'#1a113060');person(g.id,x,y,g.dir,p)}})})
   for(const h of HITOS){if(q.vistos.includes(h.id))continue;const [a,b]=puntoHito(h),x=a*32+16,y=b*32+28
    r.push({x,y:y-40,dibuja(){if(seVe(x,y,80))SITIOS.seña(x,y-34,q.gustos.includes(h.tema)?'#ffd23e':'#8fd0ff',a)}})}
  }
  if(l.id===COMEDOR&&q?.oficio==='mesas')q.mesas.forEach((k,m)=>{
   const x=MESAS[m].x*32+32,y=MESAS[m].y*32-6
   r.push({x,y:y+2,dibuja(){
    box(x-9,y-52,18,16,ink);box(x-8,y-51,16,14,cream);pixelText(String(m+1),x,y-39,{align:'center',escala:1,color:ink})
    if(k.servida)for(const i of [0,1]){const u=x-18+i*24;oval(ctx,u+6,y-12,9,4,'#fff3d4');oval(ctx,u+6,y-13,6,3,['#e8a83c','#c87838','#d8a060','#e87850','#ffe070','#ffd23e'][k.pide[i]])}
    else if(k.orden===null||q.fase==='servir')SITIOS.seña(x,y-54,q.fase==='servir'?'#ffd23e':'#8fd0ff',m)
   }})
  })
  return r
 }
 function llegar(l){grupo=[];rastro=[];moto=null}
 const noticias=()=>{const n=mio().ganado;return n>=60?['Dicen que hay alguien que igual maneja moto que sirve mesas. Y cumple.']:[]}
 const diario=()=>[{n:'Turnos y clientela',cara:'motorizado',si:()=>Object.keys(mio().clientes).length>0,
  dice:()=>'Trabajos hechos: '+Object.entries(mio().hechos).map(([k,n])=>NOMBRES_[k]+' ('+n+')').join(', ')+'. Ganado: '+mio().ganado+' cacaos.'}]
 const final=()=>{
  const q=mio(),fieles=Object.entries(q.clientes).filter(([,f])=>f.veces>=2&&f.trato===2)
  return fieles.length?[{orden:40,quien:'La clientela de siempre',texto:'En Valencia, en Coro y en Margarita todavía preguntan cuándo vuelve ese que trabaja bien.',lugar:'porlamar',pueblo:'porlamar',gente:['cocinera','motorizado','ejecutiva'],x:20,y:27,hora:5}]:[]
 }
 FASE8.modulo({id:'turnos',nuevo:()=>({clientes:{},hechos:{},activo:null,ganado:0}),gente,objetos,vivir,vecinos:vecinos_,hablar:hablarV,cosas,figuras,llegar,noticias,diario,final})
 // Para las pruebas.
 return {pedir,girar,acelerar,frenar,avanzar,contestar,cortar,medir,moto:()=>moto,mec:()=>mec,bar:()=>bar,grupo:()=>grupo,caminaGrupo,CELDAS,PARTES,AVERIAS,DIRECCIONES,HITOS,puntoHito,MESAS,BARRA,obstaculo,RODABLE,dibujaMoto,rotuloEn}
})()
