'use strict'
// Fase 08 · 18. Un cielo con vida propia, encima de todo lo que ya pasa (no toca el ritmo de día, noche y lluvia): amaneceres
// distintos, la luna que sigue el calendario, estrellas fugaces y lluvias de meteoros, arcoíris al escampar y aves de paso.
// Se ve en el mapa (reflejos, sombras, resplandor) y entero desde azoteas, playas y miradores. Y el telescopio de la escuela,
// con los acertijos que Aurora dejó en su cuaderno.
;(()=>{
const Q=()=>FASE8.de('cielo'),dia=()=>FASE8.jornada(),HOJA='f8-cielo',MIRADOR='f8-cielo-mirador'
const fase=(j=dia())=>(j*3+1)%8
const LUNAS=['Luna nueva','Luna creciente fina','Cuarto creciente','Creciente gibosa','Luna llena','Menguante gibosa','Cuarto menguante','Luna menguante fina']
const LLUVIAS={5:'las Eta Acuáridas',8:'las Perseidas',10:'las Oriónidas',11:'las Leónidas',12:'las Gemínidas'}
const AVES=m=>m>=9&&m<=11?{n:'golondrinas que bajan del norte',col:'#2a2a52',pecho:'#f4ecd8',cuantas:11}:m===12||m<=3?{n:'patos barraquete en formación',col:'#6a4a38',pecho:'#8ac8e8',cuantas:7}:m<=5?{n:'playeros de regreso',col:'#8a8078',pecho:'#fff8e8',cuantas:13}:{n:'tijeretas sabaneras',col:'#33304a',pecho:'#e8e4f0',cuantas:5}
const amanece=()=>!night()&&((s.clock%18)+18)%18<2
const ALBAS=[['#ff8ab0','rosado, con las nubes en hilachas'],['#ff9a3a','naranja encendido'],['#a88ae8','lila y con neblina baja'],['#ffd24a','dorado y limpio']]
const alba=()=>ALBAS[FASE8.azar('alba'+dia(),4)]
const arco=()=>!night()&&!llueve()&&(s.clock<Q().arco||mojado>.35)
const fuera=l=>!!l&&alAire(l)&&!recuerdo

// ───── Constelaciones de verdad, todas visibles desde Venezuela (posiciones en un cielo de 1280×720).
const CONST=[
 {n:'Orión',c:[250,230],e:[[-52,-70],[40,-62],[-14,-4],[0,0],[14,4],[-34,78],[52,66],[-2,-96]],l:[[0,2],[1,4],[2,3],[3,4],[2,5],[4,6],[0,7],[7,1]]},
 {n:'Cruz del Sur',c:[660,560],e:[[0,-52],[4,50],[-34,-2],[32,-12]],l:[[0,1],[2,3]]},
 {n:'Escorpión',c:[1030,470],e:[[-66,-84],[-38,-92],[-52,-56],[-22,-30],[-6,0],[2,44],[18,74],[50,88],[80,76],[84,50],[68,40]],l:[[0,2],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10]]},
 {n:'Can Mayor',c:[190,520],e:[[0,-58],[-44,-44],[14,4],[-8,52],[36,58],[-40,62]],l:[[1,0],[0,2],[2,3],[2,4],[3,5]]},
 {n:'Tauro y las Pléyades',c:[520,170],e:[[-4,42],[-30,20],[22,24],[-78,-36],[58,-50],[70,-64],[84,-56],[76,-48],[92,-70],[64,-52],[80,-76]],l:[[0,1],[0,2],[1,3],[2,4]]},
 {n:'Osa Mayor',c:[860,110],e:[[-86,-6],[-52,-20],[-20,-12],[10,4],[12,38],[66,46],[74,10]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3]]},
 {n:'Casiopea',c:[1150,160],e:[[-60,-18],[-30,20],[0,-6],[32,24],[60,-20]],l:[[0,1],[1,2],[2,3],[3,4]]},
 {n:'Leo',c:[730,330],e:[[-70,22],[-30,-4],[34,-6],[50,30],[62,-30],[44,-52],[20,-44],[-32,30]],l:[[0,1],[1,2],[2,3],[2,4],[4,5],[5,6],[0,7],[7,3]]},
 {n:'El Cisne',c:[980,260],e:[[0,-62],[0,-18],[0,58],[-58,-8],[56,-30]],l:[[0,1],[1,2],[3,1],[1,4]]}
]
// Los acertijos del cuaderno, en orden. caja = dónde deja enterrado el premio [lugar, casillas desde la entrada].
const ACERTIJOS=[
 {r:0,t:'«Tres hermanitas en fila que la abuela llama las Tres Marías. ¿En el cinturón de quién viven?»',caja:['saman',4,4],da:['golfeado',2],nota:'«Las cosí en tu primera cobija. Ahora mira cuatro clavos.»'},
 {r:1,t:'«Cuatro clavos que señalan por dónde no sale nunca el sol. Con ellos no se pierde nadie.»',caja:['coro',-6,-4],da:['vela',2],nota:'«Quien sabe dónde queda el sur sabe volver. Lo que sigue pica.»'},
 {r:2,t:'«El que picó al cazador, y por eso nunca salen juntos. Tiene el corazón colorado.»',caja:['costa',-5,4],da:['coral',2],nota:'«No todo lo que pica es malo. Ahora, quien ladra y brilla.»'},
 {r:3,t:'«La estrella más encendida de la noche la lleva un perro en el pecho. Ponle nombre al perro.»',caja:['escuela',6,6],da:['campanita',1],nota:'«Le puse Sirio a un cachorro y no me hizo caso nunca. Cuenta hermanas.»'},
 {r:4,t:'«Siete hermanas que casi todos cuentan seis. Viajan en la frente de alguien con cuernos.»',caja:['porlamar',6,3],da:['perla',1],nota:'«La séptima es la que uno busca. La última pista es un cucharón.»'},
 {r:5,t:'«Un cucharón grandote que sirve el norte. Cuando lo halles, sube: te dejo mi sitio.»',nota:'«El camino a mi mirador está al lado del telescopio.»'}
]
const resueltos=()=>ACERTIJOS.filter((_,i)=>Q().resueltos>>i&1).length
const actual=()=>{for(let i=0;i<ACERTIJOS.length;i++)if(!(Q().resueltos>>i&1))return i;return -1}

// ───── Pintar cielo.
const caja=(c,x,y,w,h,col)=>FASE8.lapiz.caja(c,x,y,w,h,col)
function estrella(c,x,y,r,col='#fff8e0'){caja(c,x-r,y-1,r*2,2,col);caja(c,x-1,y-r,2,r*2,col);caja(c,x-2,y-2,4,4,'#ffffff')}
// Piezas de arte/f8-cielo-laminas.mjs, centradas en (x,y) y a escala 2; «encima» no borra lo ya pintado.
const REC={nube0:[0,0,64,28],nube1:[64,0,64,28],alba0:[128,0,64,28],alba1:[192,0,64,28],noche0:[256,0,64,28],noche1:[320,0,64,28],sol:[0,32,44,44]}
const pieza=(c,n,x,y,k=2)=>{urge('f8-cielo-piezas');const im=ART['f8-cielo-piezas'],[a,b,w,h]=REC[n];if(im)spr(c,im,a,b,w,h,Math.round(x-w*k/2),Math.round(y-h*k/2),k)}
const encima=(c,n)=>{urge(n);if(ART[n])c.drawImage(ART[n],0,0,640,416)}
function luna(c,x,y,r,p=fase()){
 const cs=Math.cos(p/8*Math.PI*2)
 oval(c,x,y,r+8,r+8,'#e8ecff14');oval(c,x,y,r,r,'#2c3054')
 for(let j=-r;j<r;j+=2){const w=Math.sqrt(Math.max(0,r*r-j*j)),t=w*cs,a=p<4?t:-w,b=p<4?w:-t;if(b-a>1)caja(c,x+a,y+j,b-a,2,'#f4f0d8')}
 if(p===4)for(const [a,b,rr] of [[-.3,-.2,.18],[.25,.1,.24],[-.1,.45,.14]])oval(c,x+a*r,y+b*r,rr*r,rr*r,'#d8d4c4')
}
function arcoiris(c,cx,cy,r,g=7,a=.55){
 const col=['#e8483c','#f08a30','#ffd23e','#5ac050','#3a9ad8','#4a5ac8','#8a58b8'];c.globalAlpha=a;c.lineWidth=g
 col.forEach((k,i)=>{c.strokeStyle=k;c.beginPath();c.arc(cx,cy,r-i*g,Math.PI,Math.PI*2);c.stroke()});c.globalAlpha=1
}
function ave(c,x,y,a,A,k=1){const al=Math.round(Math.sin(a)*4)*k;caja(c,x-2*k,y,6*k,3*k,A.col);caja(c,x+4*k,y,2*k,2*k,A.pecho);for(let i=1;i<4;i++){caja(c,x-i*2*k,y-al*i/3,3*k,2*k,A.col);caja(c,x+i*2*k,y-al*i/3,3*k,2*k,A.col)}}
// Fugaces: la misma noche, el mismo cielo.
function fugaz(t){
 if(!night()||llueve())return null
 const lluvia=!!LLUVIAS[mes()],P=lluvia?2400:14000,n=Math.floor(t/P),k=(t%P)/800
 if(k>1||!lluvia&&FASE8.azar('fugaz'+dia()+':'+n,3))return null
 return {n,k,x:80+FASE8.azar('fx'+dia()+':'+n,460),y:20+FASE8.azar('fy'+dia()+':'+n,90),gorda:!FASE8.azar('bola'+dia()+':'+n,7)}
}
function trazoFugaz(c,f,s_=1){for(let i=0;i<16;i++){const x=f.x+(f.k*150-i*6)*s_,y=f.y+(f.k*70-i*2.8)*s_;c.globalAlpha=Math.max(0,(1-i/16)*(1-f.k*.6));caja(c,x,y,f.gorda?6:4,f.gorda?4:2,i<3?'#fffdf0':'#b8c8ff')}c.globalAlpha=1;if(f.gorda)oval(c,f.x+f.k*150*s_,f.y+f.k*70*s_,9,9,'#fff0a044')}

// ───── El cielo entero, desde donde se ve de lleno.
function queHay(){
 const r=[]
 if(night()){r.push(llueve()?'Las nubes tapan casi todo.':LUNAS[fase()]+'.');if(LLUVIAS[mes()]&&!llueve())r.push('Están cayendo '+LLUVIAS[mes()]+'.')}
 else{if(amanece())r.push('Amanecer '+alba()[1]+'.');r.push('Pasan '+AVES(mes()).n+'.');if(arco())r.push('Hay arcoíris.')}
 return r.join(' ')
}
function mirar(){
 const l=plano(),mar=['costa','porlamar','ruta-morrocoy'].includes(l.id),techo=l.tipo==='azotea';let dice=queHay()
 Q().miradas++;save()
 const pintar=(c,t)=>{const noche=night(),q=motion.matches?0:t
  FASE8.lapiz.lamina(c,'f8-cielo-l-'+(llueve()?noche?'noche':'lluvia':noche?'noche':amanece()?'alba':'dia'))
  if(!noche&&amanece()&&!llueve()){c.globalAlpha=.22;caja(c,0,120,640,170,alba()[0]);c.globalAlpha=1}
  if(noche){
   if(!llueve()){for(let i=0;i<150;i++){const x=FASE8.azar('sx'+i,320)*2,y=FASE8.azar('sy'+i,150)*2;if(motion.matches||(Math.floor(q/500)+i)%13){caja(c,x,y,2,2,i%6?'#c8d0f4':'#fff3d4');if(i%19===0){caja(c,x-2,y,6,2,'#fff3d4');caja(c,x,y-2,2,6,'#fff3d4')}}}
    for(const k of CONST.slice(0,4))for(const [a,b] of k.e)caja(c,k.c[0]/2+a*.6,k.c[1]/2+b*.6,3,3,'#fff8e0')
    luna(c,mar?400:510,78,34);const f=fugaz(t);if(f)trazoFugaz(c,f)}
  }else{
   if(!llueve())pieza(c,'sol',110,amanece()?262:80)
   if(!llueve())for(let i=0;i<5;i++)pieza(c,(amanece()?'alba':'nube')+i%2,(i*170+q/90)%800-80,50+i*37%120)
   if(arco())arcoiris(c,320,370,300,9)
   const A=AVES(mes()),bx=(q/22)%900-100
   for(let i=0;i<A.cuantas;i++){const k=Math.ceil(i/2),l_=i%2?1:-1;ave(c,bx-k*24,150+l_*k*13,q/120+i,A,2)}
  }
  // lo de abajo según el sitio
  encima(c,'f8-cielo-l-'+(mar?'mar':techo?'techos':'campo')+(noche?'-noche':'-dia'))
  if(mar){for(let i=0;i<34;i++){const x=(FASE8.azar('o'+i,640)+q/60)%640,y=304+i%16*4;if(!motion.matches&&(i+Math.floor(q/500))%3)caja(c,x,y,16,2,noche?'#6a7ac0':'#e8fbff')}if(noche&&!llueve()&&fase())for(let i=0;i<14;i++)caja(c,400-14+Math.sin(i*2+q/400)*8,302+i*5,30-i,2,'#f4f0d8')}
  if(llueve())for(let i=0;i<90;i++){const x=(FASE8.azar('ll'+i,640)-q/9%640+640)%640,y=(FASE8.azar('lm'+i,416)+q/2.2)%416;caja(c,x,y,2,10,noche?'#8a9ad055':'#dce8f888')}
  const g=s.heroes.map((h,i)=>h.unido?heroe(i):null).filter(Boolean).slice(0,3)
  g.forEach((id,i)=>FASE8.lapiz.figura(c,id,258+i*62,410,3))
 }
 const pinta=()=>RONDA.mostrar({titulo:'El cielo desde aquí',subtitulo:night()?'Noche':'Día',texto:dice,
  acciones:[...night()&&!llueve()?[['Pedir un deseo',()=>{const f=fugaz(now()),q=Q();if(!f){dice='Espere a que cruce una y pida rápido.';return pinta()}if(q.deseo!==dia()){q.deseo=dia();q.deseos++;COMERCIO.ganar(s,3);save();sync();dice='Deseo pedido. Al rato aparecieron tres cacaos en el bolsillo.'}else dice='Un deseo por noche, que las estrellas no son bodega.';sound('magia');pinta()}]]:[],
   [night()?'Esperar el amanecer':'Esperar la noche',()=>{esperar();dice=queHay();pinta()}],['Bajar la vista',()=>RONDA.salir()]],pintar})
 pinta()
}

// ───── El telescopio y el cuaderno.
const foco=()=>FASE8.azar('foco'+dia(),7)-3
function telescopio(){
 if(!night())return MENU.abrir('El telescopio de la escuela',[{n:'Esperar a que oscurezca',f:()=>{MENU.cerrar();esperar();telescopio()}},{n:'Releer el cuaderno de Aurora',f:()=>{MENU.cerrar();const i=actual();say(i<0?'0:El cuaderno está completo. En la última hoja hay una luna dibujada.':'0:'+ACERTIJOS[i].t,s.lider,'')}},{n:'Dejarlo quieto',f:()=>MENU.cerrar()}])
 const meta=foco();let x=640,y=360,f=meta+(meta>0?-3:3),eligiendo=false,previo=null,dice=''
 const enMira=()=>CONST.findIndex(k=>Math.hypot(k.c[0]-x,k.c[1]-y)<46)
 const mueve=(a,b)=>{x=Math.max(120,Math.min(1160,x+a));y=Math.max(80,Math.min(640,y+b));eligiendo=false;dice='';pinta()}
 const enfoca=d=>{f=Math.max(-4,Math.min(4,f+d));dice=f===meta?'¡Nítido!':'Todavía borroso.';pinta()}
 function nombra(k,n){
  const q=Q();eligiendo=false
  if(n!==CONST[k].n){dice='No cuadra con el dibujo del cuaderno. Mire la forma.';sound('menu');return pinta()}
  const i=actual(),nueva=!(q.vistas>>k&1);q.vistas|=1<<k
  if(nueva)COMERCIO.ganar(s,3)
  dice=n+', anotada'+(nueva?' (+3 cacaos).':'.')
  if(i>=0&&ACERTIJOS[i].r===k){q.resueltos|=1<<i;sound('win');COMERCIO.ganar(s,10);const a=ACERTIJOS[i];dice='¡Acertijo resuelto! '+a.nota+(a.caja?' Hay una caja enterrada en '+(LUGARES[a.caja[0]]?.nombre||a.caja[0])+'.':'')}else sound('magia')
  save();sync();pinta()
 }
 function pinta(){
  const k=enMira(),i=actual()
  let acciones
  if(eligiendo&&k>=0){const otras=[1,4].map(d=>CONST[(k+d+FASE8.azar('o'+k,2))%CONST.length].n),op=[CONST[k].n,...otras],g=FASE8.azar('g'+k+dia(),3);acciones=[...op.slice(g),...op.slice(0,g)].map(n=>[n,()=>nombra(k,n)])}
  else acciones=[['◀',()=>mueve(-60,0)],['▶',()=>mueve(60,0)],['▲',()=>mueve(0,-60)],['▼',()=>mueve(0,60)],['Enfoque −',()=>enfoca(-1)],['Enfoque +',()=>enfoca(1)],['¿Qué es esto?',()=>{if(k<0){dice='No hay ninguna figura en el centro. Siga buscando.';return pinta()}if(f!==meta){dice='Así borroso no se distingue. Enfoque.';return pinta()}eligiendo=true;dice='¿Cuál es?';pinta()}]]
  RONDA.mostrar({titulo:'El telescopio de la escuela',subtitulo:i<0?'Cuaderno completo':'Acertijo '+(i+1)+' de '+ACERTIJOS.length,texto:(dice?dice+' ':'')+(i<0?'':ACERTIJOS[i].t),acciones,
   tecla:t=>{const m={arrowleft:[-30,0],a:[-30,0],arrowright:[30,0],d:[30,0],arrowup:[0,-30],w:[0,-30],arrowdown:[0,30],s:[0,30]}[t];if(m){mueve(...m);return true}if(t==='+'||t==='r'){enfoca(1);return true}if(t==='-'||t==='f'){enfoca(-1);return true}return false},
   trazo:(px,py,paso)=>{if(paso==='end'||paso==='fin'||paso===2){previo=null;return}if(previo){x=Math.max(120,Math.min(1160,x-(px-previo[0])));y=Math.max(80,Math.min(640,y-(py-previo[1])));eligiendo=false}previo=[px,py]},
   pintar:(c,t)=>{caja(c,0,0,640,416,'#06071a')
    const borroso=Math.abs(f-meta),ox=320-x,oy=208-y
    for(let j=0;j<420;j++){const a=FASE8.azar('cx'+j,1400)-60+ox,b=FASE8.azar('cy'+j,840)-60+oy;if(a>0&&a<640&&b>0&&b<416)caja(c,a,b,2+borroso,2+borroso,j%9?'#5a649a':'#c8d0f4')}
    for(const [n,k] of CONST.entries()){const sabida=Q().vistas>>n&1
     if(sabida){c.strokeStyle='#7a8ac888';c.lineWidth=2;c.beginPath();for(const [a,b] of k.l){c.moveTo(k.c[0]+k.e[a][0]+ox,k.c[1]+k.e[a][1]+oy);c.lineTo(k.c[0]+k.e[b][0]+ox,k.c[1]+k.e[b][1]+oy)}c.stroke();FASE8.lapiz.letra(c,k.n,k.c[0]+ox,k.c[1]+oy+116,{lado:'center',tam:13,color:'#9ab0f0'})}
     k.e.forEach(([a,b],m)=>{const X=k.c[0]+a+ox,Y=k.c[1]+b+oy,col=(n===2&&m===3)?'#ff7a5a':n===3&&m===0?'#c8e8ff':'#fff8e0',r=n===3&&m===0?11:n===4&&m>4?3:6
      if(X<-20||X>660||Y<-20||Y>436)return
      if(borroso){oval(c,X,Y,r+borroso*4,r+borroso*4,col+'2a');oval(c,X,Y,r/2+borroso,r/2+borroso,col+'55')}else estrella(c,X,Y,r,col)})}
    // el ocular
    encima(c,'f8-cielo-l-telescopio')
    c.strokeStyle=enMira()>=0?'#ffd86a':'#6a5a8a';c.lineWidth=2;c.beginPath();c.arc(320,206,56,0,Math.PI*2);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){c.moveTo(320+a*48,206+b*48);c.lineTo(320+a*66,206+b*66)}c.stroke()
    FASE8.lapiz.letra(c,'Enfoque '+'▮'.repeat(Math.max(0,5-borroso))+'▯'.repeat(Math.min(5,borroso)),320,388,{lado:'center',tam:13})}})
 }
 pinta()
}
// ───── Las cajas de Aurora y su mirador.
const sitios_=new Map()
function hueco(l,dx,dy){
 const k=l.id+':'+dx+','+dy;if(sitios_.has(k))return sitios_.get(k)
 const R=l.rejilla,ex=l.entrada.x+dx,ey=l.entrada.y+dy;let mejor=[l.entrada.x,l.entrada.y],d=1e9
 for(let y=2;y<R.length-2;y++)for(let x=2;x<R[0].length-2;x++){
  if(!SE_PISA.includes(R[y][x])||l.puertas?.some(p=>Math.abs(p.x-x)+Math.abs(p.y-y)<3))continue
  if([[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>SE_PISA.includes(R[y+b]?.[x+a])).length<4)continue
  const n=Math.abs(x-ex)+Math.abs(y-ey);if(n<d){d=n;mejor=[x,y]}}
 sitios_.set(k,mejor);return mejor
}
const enterradas=id=>ACERTIJOS.map((a,i)=>({a,i})).filter(({a,i})=>a.caja?.[0]===id&&Q().resueltos>>i&1&&!(Q().cajas>>i&1))
function abre(i){
 const a=ACERTIJOS[i],q=Q();if(q.cajas>>i&1)return
 q.cajas|=1<<i;COMERCIO.ganar(s,20);COMERCIO.dar(s,...a.da);sound('win');save();sync()
 say('0:Una cajita de lata con letra de Aurora. Adentro, veinte cacaos y un regalito.|0:Y un papel: '+a.nota,s.lider,'')
}
function atril(){
 const q=Q();if(!q.carta){q.carta=1;COMERCIO.ganar(s,50);COMERCIO.dar(s,'pluma',1);sound('win');save();sync()}
 say('0:«Si llegaste aquí es porque miraste con paciencia. Yo venía cuando no podía dormir».|0:«El cielo no se hereda: se comparte. Súbelos a todos alguna noche». Firma: Aurora.',s.lider,'')
}
const MIRADEROS=['azotea-barquisimeto','azotea-caracas','azotea-maracaibo','azotea-valencia','costa','porlamar','ruta-morrocoy','canaima',MIRADOR]
const AGUA=new Map()
function agua(l){
 if(AGUA.has(l.id))return AGUA.get(l.id)
 const R=l.rejilla,r=[]
 for(let y=1;y<R.length-1&&r.length<40;y+=2)for(let x=1+(y%4);x<R[0].length-1&&r.length<40;x+=4)if(R[y][x]==='w'&&R[y+1][x]==='w')r.push([x*32+16,y*32+10])
 AGUA.set(l.id,r);return r
}

FASE8.modulo({id:'cielo',
 nuevo:()=>({arco:0,llovia:0,miradas:0,deseo:-1,deseos:0,vistas:0,resueltos:0,cajas:0,carta:0}),
 objetos:[
  {k:'telescopio',en:l=>l.id==='escuela',cerca:l=>[l.entrada.x+5,l.entrada.y+3],n:()=>'El telescopio de Aurora',arte:[0,0],usar:telescopio},
  {k:'subida',en:l=>l.id==='escuela',cerca:l=>[l.entrada.x+8,l.entrada.y+3],si:()=>!!(Q().resueltos>>5&1),n:()=>'El sendero del mirador',arte:[1,0],usar:()=>FASE8.pasar(MIRADOR,null,'El mirador de Aurora')},
  ...MIRADEROS.map(id=>({k:'mirar-'+id,en:l=>l.id===id,...id===MIRADOR?{fijo:()=>[14,8]}:{cerca:l=>[l.entrada.x+3,l.entrada.y+2]},n:()=>'Mirar el cielo',arte:[1,0],usar:mirar})),
  {k:'atril',en:l=>l.id===MIRADOR,fijo:()=>[11,7],n:()=>'El atril de Aurora',arte:[3,0],usar:atril},
 ],
 cosas(l){
  return enterradas(l.id).map(({a,i})=>{const [x,y]=hueco(l,a.caja[1],a.caja[2]);return {tipo:'sitio',x,y,n:'Desenterrar la caja de Aurora',o:{usar:()=>abre(i)},lejos:1}})
 },
 suelo(l){
  if(!fuera(l))return
  const t=motion.matches?0:now(),p=posicion()
  // la luna en el agua
  if(night()&&!llueve()&&fase()){const f=1-Math.abs(4-fase())/4
   for(const [x,y] of agua(l)){if(Math.abs(x-p.x)>360||Math.abs(y-p.y)>260)continue;ctx.globalAlpha=.25+.55*f;for(let i=0;i<4;i++)box(x-9+i*2+Math.sin(t/420+i*2+x)*3,y+i*5,18-i*4,2,'#f4f0d8');ctx.globalAlpha=1}}
  // el arco repetido en los charcos
  if(arco()&&mojado>.2)for(const c of charcosDe(l)){if(c.rx<12||Math.abs(c.x-p.x)>360||Math.abs(c.y-p.y)>260)continue
   ctx.save();ctx.beginPath();ctx.ellipse(c.x,c.y,c.rx,c.ry,0,0,Math.PI*2);ctx.clip();arcoiris(ctx,c.x,c.y+c.ry,c.rx*.95,2,.6);ctx.restore()}
 },
 pisar(){},
 vivir(){
  if(!s?.f8)return
  const ll=llueve()?1:0,q=Q();if(ll!==q.llovia){q.llovia=ll;if(!ll&&!night()){q.arco=s.clock+2;if(fuera(plano()))avisar('Escampó, y quedó un arcoíris colgado.')}}
 },
 llegar(l){
  if(!fuera(l))return
  pide(HOJA)
  const q=Q();if(q.aviso!==dia()&&night()&&LLUVIAS[mes()]&&!llueve()){q.aviso=dia();avisar('Esta noche llueven estrellas: '+LLUVIAS[mes()]+'. Miren arriba.')}
 },
 encima(l){
  if(!fuera(l)||mode!=='world')return
  const t=motion.matches?0:now()
  if(amanece()&&!llueve()){ctx.globalAlpha=.16;box(0,0,640,416,alba()[0]);ctx.globalAlpha=.10;box(0,0,640,120,alba()[0]);ctx.globalAlpha=1}
  if(night()){
   if(!llueve()){if(fase()===4){ctx.globalAlpha=.07;box(0,0,640,416,'#b8c8ff');ctx.globalAlpha=1}
    luna(ctx,424,26,13)
    if(!motion.matches){const f=fugaz(t);if(f){trazoFugaz(ctx,f);if(f.gorda){ctx.globalAlpha=.08*(1-f.k);box(0,0,640,416,'#fff0c0');ctx.globalAlpha=1}}}}
  }else{
   if(arco())arcoiris(ctx,320,190,230,6,.3)
   // bandada de paso: cruza cada tanto y su sombra barre el suelo
   const P=38000,k=(t%P)/9000
   if(!llueve()&&k<1&&!motion.matches){const A=AVES(mes()),bx=-140+k*900,by=80+FASE8.azar('b'+Math.floor(t/P),90)
    for(let i=0;i<A.cuantas;i++){const n=Math.ceil(i/2),lado=i%2?1:-1,x=bx-n*20,y=by+lado*n*12
     ctx.globalAlpha=.22;oval(ctx,x-24,y+150,9,3,'#1a1130');ctx.globalAlpha=1;ave(ctx,x,y,t/110+i,A,1)}}
  }
 },
 figuras(l){
  const r=enterradas(l.id);if(!r.length)return []
  const im=ART[HOJA];if(!im){pide(HOJA);return []}
  return r.map(({a})=>{const [x,y]=hueco(l,a.caja[1],a.caja[2]),X=x*32+16,Y=y*32+27;return {y:Y,x:X,figura(){},dibuja(){spr(ctx,im,128,0,64,64,X-32,Y-60,1)}}})
 },
 secretos:l=>enterradas(l.id).map(({a})=>{const [x,y]=hueco(l,a.caja[1],a.caja[2]);return {x,y,luz:'azul'}}),
 noticias:()=>actual()===0?['En la escuela quedó el telescopio con el cuaderno de Aurora abierto.']:[],
 diario:()=>[{n:'El cuaderno de Aurora',cara:()=>'chelo',si:()=>Q().vistas>0||Q().miradas>0,dice:()=>{const q=Q(),n=CONST.filter((_,i)=>q.vistas>>i&1).length;return ['Constelaciones anotadas: '+n+' de '+CONST.length+'.','Acertijos resueltos: '+resueltos()+' de '+ACERTIJOS.length+'.',q.carta?'Leyeron la carta del mirador.':q.resueltos>>5&1?'El sendero del mirador está en la escuela.':'El siguiente acertijo espera en el telescopio.','Deseos pedidos: '+q.deseos+'.']}}],
 final:()=>Q().carta?[{orden:49,quien:'El mirador de Aurora',texto:'Una noche despejada subieron los Seis. Nadie habló en un buen rato, que ya es decir.',lugar:MIRADOR,pueblo:'escuela',x:12,y:10,hora:15}]:[],
 sitios:{CONST,ACERTIJOS,MIRADEROS,fase,foco,fugaz,arco,hueco,telescopio,mirar,abre,atril,actual,luna}
})
})()
