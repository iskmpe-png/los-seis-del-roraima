'use strict'
// Fase 08 · Los Roques. Se llega en lancha desde Choroní, se maneja el peñero entre los cayos, se bucea de verdad y el
// cuaderno de fauna se llena con las fotos que uno toma abajo. Se mira y no se toca. s.f8.roques
const ROQUES=(()=>{
 const mio=()=>FASE8.de('roques')
 const GRAN='f8-roques-gran',MAR='f8-roques-mar',ESTACION='f8-roques-estacion'
 const PASAJE=30

 // ───── Las especies (en el orden de las filas de f8-roques-fauna.png). z: F Francisquí, C Crasquí, A Cayo de Agua, P el barco.
 const E=(n,z,modo,prof,dato,noche)=>({n,z,modo,prof,dato,noche:!!noche})
 const ESPECIES=[
  E('Tortuga verde','C','nada',.55,'De adulta come sobre todo hierba marina y algas. Le dicen verde por el color de su grasa.'),
  E('Tortuga carey','F','nada',.5,'Con su pico de halcón come esponjas entre el coral. Está en peligro crítico de extinción.'),
  E('Estrella cojín','C','quieta',1,'La estrella grande del Caribe. Para comer saca el estómago por la boca, sobre la arena.'),
  E('Pez loro','F','nada',.75,'Raspa algas del coral con su pico. Buena parte de la arena blanca salió de su barriga.'),
  E('Pez ángel reina','F','nada',.6,'De pequeño limpia parásitos a otros peces; de grande come sobre todo esponjas.'),
  E('Cirujano azul','FA','nada',.45,'A cada lado de la cola lleva una espina filosa como bisturí. De joven es amarillo.'),
  E('Mariposa cuatro ojos','F','nada',.7,'La mancha junto a la cola parece un ojo: el que caza no sabe para dónde va a salir.'),
  E('Sargento mayor','FCA','nada',.3,'El macho cuida los huevos pegados a la roca y se le enfrenta a cualquiera.'),
  E('Pez trompeta','F','quieta',.65,'Se queda parado como una rama para acercarse a su comida sin que lo vea.'),
  E('Barracuda','A','nada',.35,'Abre y cierra la boca para respirar, no para amenazar. Mira mucho y sigue de largo.'),
  E('Pulpo de arrecife','F','fondo',.92,'Tiene tres corazones y cambia de color en un instante. Sale a cazar de noche.',true),
  E('Raya águila','A','nada',.4,'Lunares blancos y hocico de pato. A veces salta entera fuera del agua.'),
  E('Raya látigo americana','A','fondo',.97,'Se tapa con arena. En la orilla se camina arrastrando los pies para no pisarla.'),
  E('Langosta del Caribe','C','fondo',.95,'No tiene pinzas. Cuando se muda de sitio camina con las otras en fila.',true),
  E('Morena verde','P','quieta',.8,'No es verde: su piel es gris azulada y la cubre un moco amarillo.'),
  E('Caballito de mar','C','quieta',.88,'El macho carga los huevos en una bolsa de la barriga y es quien pare las crías.'),
  E('Botuto','C','quieta',1,'En Venezuela está prohibido sacarlo. Las montañas de conchas viejas cuentan por qué.'),
  E('Calamar de arrecife','C','nada',.35,'Conversa cambiando de color y puede salir disparado por encima del agua.',true),
  E('Pez león','P','quieta',.55,'Llegó de otro océano y casi nadie se lo come. Si lo ve, avise a la estación.'),
  E('Tiburón gata','A','fondo',.9,'De día duerme bajo las rocas: puede respirar quieto, bombeando agua.',true),
  E('Erizo diadema','F','quieta',1,'En 1983 casi desapareció del Caribe, y sin él las algas empezaron a ahogar el coral.'),
  E('Pez cofre','A','nada',.8,'Lleva armadura de placas pegadas: por eso nada moviendo solo las aletas.')]
 const ZONAS={
  F:{n:'Francisquí',w:1280,h:960,lamina:'francisqui',suelo:x=>710+Math.sin(x/180)*50+(x>1000?(x-1000)*.45:0),corrientes:[[380,300,640,520,46,0]]},
  C:{n:'Crasquí',w:1280,h:960,lamina:'crasqui',suelo:x=>780+Math.sin(x/260)*36,corrientes:[[640,420,960,700,-38,0]]},
  A:{n:'Cayo de Agua',w:1280,h:960,lamina:'agua',suelo:x=>x<380?500+x*.55:x<600?620+(x-380)*1.9:835,corrientes:[[420,330,700,640,55,26],[900,240,1180,430,-48,0]]},
  P:{n:'Dentro de la goleta',w:1280,h:832,lamina:'pecio',suelo:()=>750,corrientes:[]}}
 const ESCOTILLA=[856,780],BOQUETE=[120,690],LATA=[1060,628],SUP=56
 const CAYOS={'f8-roques-francisqui':'F','f8-roques-crasqui':'C','f8-roques-cayoagua':'A'}

 const noche=()=>((s.clock%18)+18)%18>=12
 const az=FASE8.azar
 // Lo que hay hoy en cada fondo: dos de cada especie de la zona, en su altura, según la hora.
 function poblar(z){
  const Z=ZONAS[z],dia=FASE8.jornada(),r=[]
  ESPECIES.forEach((e,i)=>{
   if(!e.z.includes(z)||e.noche!==noche()&&e.noche)return
   const cuantos=e.modo==='nada'?2:1
   for(let k=0;k<cuantos;k++){
    const t='roques-'+z+'-'+i+'-'+k+'-'+dia,x=170+(az(t+'x',940)),fondo=Z.suelo(x)-(e.modo==='nada'?60:e.modo==='fondo'?22:26)
    const y=z==='P'?(i===14?690:420):e.modo==='nada'?Math.min(fondo,SUP+110+e.prof*(fondo-SUP-110)+(az(t+'y',90)-45)):fondo
    r.push({e:i,x:z==='P'?(i===14?360:820):x,y,bx:0,by:0,ox:0,oy:0,fase:az(t+'f',628)/100,amp:e.modo==='nada'?60+az(t+'a',90):0,flip:az(t+'d',2)===1})
   }
  })
  for(const b of r){b.bx=b.x;b.by=b.y}
  return r
 }
 const BASURA=['Botella','Bolsa','Lata','Pedazo de red','Tapa']
 function basuraDe(z){
  if(z==='P')return []
  const Z=ZONAS[z],dia=FASE8.jornada(),q=mio()
  return [0,1,2].map(i=>{const t='roques-bas-'+z+'-'+i+'-'+dia,x=130+i*360+az(t,220);return {k:z+dia+'-'+i,x,y:Z.suelo(x)-14,q:az(t+'q',BASURA.length)}}).filter(b=>!q.limpio.includes(b.k))
 }

 // ───── El buceo.
 let B=null
 const cerca=(a,b,d)=>Math.hypot(a[0]-b[0],a[1]-b[1])<d
 function sumergir(z){
  B={z,x:640,y:SUP+20,vx:0,vy:0,dir:1,aire:100,meta:null,bichos:poblar(z),t:null,dice:'Con calma: flechas o tocando el agua. Arriba se respira.',flash:0,subiendo:false}
  if(z==='A')B.x=330
  for(const n of ['fauna','buzo','fondo-'+ZONAS[z].lamina])urge('f8-roques-'+n)
  abre()
 }
 function empuja(a,b){if(!B)return;B.meta=null;if(B.subiendo)return;B.vx=Math.max(-190,Math.min(190,B.vx+a*80));B.vy=Math.max(-190,Math.min(190,B.vy+b*80));if(a)B.dir=a}
 function avanza(dt){
  const Z=ZONAS[B.z]
  if(B.meta&&!B.subiendo){const dx=B.meta[0]-B.x,dy=B.meta[1]-B.y,d=Math.hypot(dx,dy);if(d<14)B.meta=null;else{const v=Math.min(120,d*1.6);B.vx=dx/d*v;B.vy=dy/d*v;if(Math.abs(dx)>10)B.dir=Math.sign(dx)}}
  let cx=0,cy=0
  for(const [a,b,c,d,vx,vy] of Z.corrientes)if(B.x>a&&B.x<c&&B.y>b&&B.y<d){cx=vx;cy=vy}
  if(B.subiendo){B.vy=-90;B.vx*=.9}
  B.x=Math.max(40,Math.min(Z.w-40,B.x+(B.vx+cx)*dt));B.y=Math.max(B.z==='P'?150:SUP,Math.min(Z.suelo(B.x)-18,B.y+(B.vy+cy)*dt))
  const freno=Math.pow(.18,dt);B.vx*=freno;B.vy*=freno
  const prof=Math.max(0,(B.y-SUP)/(Z.h-SUP))
  if(B.y<=SUP+12&&B.z!=='P'){B.aire=Math.min(100,B.aire+34*dt);if(B.subiendo&&B.aire>=100){B.subiendo=false;B.dice='Aire nuevo. Cuando quiera, abajo otra vez.'}else if(B.subiendo&&B.aire>40){B.subiendo=false}}
  else if(!B.subiendo){
   B.aire=Math.max(0,B.aire-(.7+prof*1.1)*dt)
   if(B.aire<=0){
    B.meta=null
    if(B.z==='P'){B.dice='Sin aire: sale por el boquete y sube sin apuro.';entra('A',ESCOTILLA[0],ESCOTILLA[1]-60)}
    B.subiendo=true;B.dice='Se acaba el aire. Suba tranquilo: abajo nada se va a ir.'}
  }
  const rapido=Math.hypot(B.vx,B.vy)>95
  for(const b of B.bichos){
   b.fase+=dt*(b.amp?.5:1.2)
   const bx=b.bx+Math.sin(b.fase)*b.amp,by=b.by+Math.sin(b.fase*2.1)*(b.amp?10:0)
   if(b.amp)b.flip=Math.cos(b.fase)<0
   const d=Math.hypot(B.x-bx-b.ox,B.y-by-b.oy)
   // Se asustan si uno llega encima o de golpe.
   if(ESPECIES[b.e].modo!=='quieta'&&(d<46||d<110&&rapido)){const u=(bx+b.ox-B.x)/(d||1),w=(by+b.oy-B.y)/(d||1);b.ox+=u*190*dt;b.oy+=w*110*dt;if(Math.abs(u)>.2)b.flip=u<0}
   else{const f=Math.pow(.6,dt);b.ox*=f;b.oy*=f}
   b.x=Math.max(30,Math.min(Z.w-30,bx+b.ox));b.y=Math.max(SUP+40,Math.min(Z.suelo(b.x)-14,by+b.oy))
  }
 }
 function entra(z,x,y){
  B.z=z;B.x=x;B.y=y;B.vx=B.vy=0;B.meta=null;B.bichos=poblar(z);urge('f8-roques-fondo-'+ZONAS[z].lamina)
 }
 const basuraCerca=()=>basuraDe(B.z).find(b=>cerca([b.x,b.y],[B.x,B.y],64))
 function accion(){
  if(B.z==='A'&&cerca(ESCOTILLA,[B.x,B.y],70))return ['Entrar por la escotilla',()=>{entra('P',BOQUETE[0]+90,BOQUETE[1]-60);B.dice='Adentro huele a nada y se ve azul. Las tablas crujen con la corriente.';sound('puerta');abre()}]
  if(B.z==='P'&&cerca(BOQUETE,[B.x,B.y],110))return ['Salir por el boquete',()=>{entra('A',ESCOTILLA[0]-80,ESCOTILLA[1]-40);B.dice='Otra vez al agua abierta.';sound('puerta');abre()}]
  if(B.z==='P'&&cerca(LATA,[B.x,B.y],110))return ['Abrir la lata del camarote',lata]
  const b=basuraCerca()
  if(b)return ['Recoger: '+BASURA[b.q].toLowerCase(),()=>{const q=mio();q.limpio=[...q.limpio,b.k].slice(-30);q.basura++;save();sound('menu');B.dice=BASURA[b.q]+' a la bolsa. Van '+q.basura+'. Coral no se arranca: eso no es basura.';abre()}]
  return null
 }
 function lata(){
  const q=mio()
  q.secreto=true;save();sound('win')
  B.dice='Dentro, envuelta en hule, una libreta: «Si la Santa Inés se va al fondo, que nadie culpe a Fulgencio: él me dijo que no saliera. Ramón». La deja como estaba.'
  abre()
 }

 // ───── La cámara: encuadre por delante; cuenta quién sale, qué tan centrado y a qué distancia.
 const MARCO=[240,176]
 const marco=()=>{const Z=ZONAS[B.z];return [Math.round(Math.max(120,Math.min(Z.w-120,B.x+B.dir*140))),Math.round(Math.max(88,Math.min(Z.h-88,B.y)))]}
 function foto(){
  const [mx,my]=marco(),q=mio()
  const salen=B.bichos.filter(b=>Math.abs(b.x-mx)<MARCO[0]/2&&Math.abs(b.y-my)<MARCO[1]/2)
  B.flash=1;sound('camara')
  if(!salen.length){B.dice='Salió agua, muy bonita. Sin nadie adentro.';return abre()}
  const todo=salen.map(b=>[b.e,Math.round(b.x-mx),Math.round(b.y-my),b.flip?1:0]),dice=[]
  for(const b of salen){
   const estrellas=1+(Math.hypot(b.x-mx,b.y-my)<46?1:0)+(Math.hypot(b.x-B.x,b.y-B.y)<185?1:0),antes=q.fotos[b.e]
   if(!antes||estrellas>antes.estrellas){
    q.fotos={...q.fotos,[b.e]:{z:B.z,x:mx,y:my,cosas:todo,estrellas,noche:noche(),dia:FASE8.jornada()}}
    dice.push((antes?'Mejor foto de ':'Nueva en el cuaderno: ')+ESPECIES[b.e].n+' '+'★'.repeat(estrellas))
   }
  }
  B.dice=dice.length?[...new Set(dice)].join(' · ')+'.':'De esa ya tiene una igual de buena.'
  save();abre()
 }
 function abre(){
  const a=accion()
  B.boton=a?.[0]||''
  RONDA.mostrar({titulo:'Bajo el agua · '+ZONAS[B.z].n,subtitulo:'Cuaderno: '+Object.keys(mio().fotos).length+' de '+ESPECIES.length+(noche()?' · de noche':''),texto:B.dice,volver:null,
   pintar:pintaBuceo,
   tocar:(x,y)=>{if(B.subiendo)return;const [cx,cy]=camara();B.meta=[cx+x,cy+y]},
   tecla:k=>{
    if(k==='arrowleft'||k==='a')empuja(-1,0);else if(k==='arrowright'||k==='d')empuja(1,0);else if(k==='arrowup'||k==='w')empuja(0,-1);else if(k==='arrowdown'||k==='s')empuja(0,1)
    else if(k==='enter'||k===' '||k==='f')foto()
    else if(k==='e'){accion()?.[1]()}
    else return false
    return true},
   acciones:[['📷 Tomar la foto',foto],...a?[a]:[],['◀',()=>empuja(-1,0)],['▶',()=>empuja(1,0)],['▲ Subir',()=>empuja(0,-1)],['▼ Bajar',()=>empuja(0,1)],['Cuaderno',()=>cuaderno(0,abre)],['Salir del agua',()=>{B=null;RONDA.salir();save();sync()}]]})
 }
 const camara=()=>{const Z=ZONAS[B.z];return [Math.round(Math.max(0,Math.min(Z.w-640,B.x-320+B.dir*60))),Math.round(Math.max(0,Math.min(Z.h-416,B.y-200)))]}
 function pintaBuceo(c,t){
  if(!B)return
  const dt=B.t===null?0:Math.min(.1,Math.max(0,(t-B.t)/1000));B.t=t
  avanza(dt)
  if((accion()?.[0]||'')!==B.boton)return abre()
  const {caja,letra,celda}=FASE8.lapiz,Z=ZONAS[B.z],[cx,cy]=camara(),T=motion.matches?0:t,N=noche()
  const agua=N?['#14305c','#102850','#0c2044','#081838','#06122c','#040c20']:['#5cd0d8','#38b0cc','#2490bc','#1c74a8','#165a90','#104478']
  agua.forEach((col,i)=>caja(c,0,i*160-cy,640,161,col))
  // Superficie y rayos de sol que se apagan con la profundidad.
  if(B.z!=='P'){
   caja(c,0,-cy,640,SUP-14,N?'#1c2c54':'#bcecf4')
   for(let x=-((cx)%48);x<640;x+=48){const o=Math.round(Math.sin((x+cx)/70+T/500)*4);caja(c,x,SUP-14-cy+o,30,4,N?'#4c6ca0':'#ffffff')}
   if(!N)for(let i=0;i<7;i++){const x=((i*211+Math.sin(T/1900+i)*40-cx*.6)%800+800)%800-80;for(let y=0;y<440;y+=8)caja(c,x+y*.3,SUP+y-cy,18-y/30,4,'#ffffff'+['22','1c','16','12','0c','06'][Math.min(5,y/70|0)])}
  }
  const im=ART['f8-roques-fondo-'+Z.lamina]
  if(im)c.drawImage(im,-cx,-cy);else urge('f8-roques-fondo-'+Z.lamina)
  // Corrientes: hilitos que van hacia donde empujan.
  for(const [a,b,d,e,vx,vy] of Z.corrientes)for(let i=0;i<26;i++){const w=d-a,h=e-b,x=a+(((i*97+T*vx/600)%w)+w)%w,y=b+(((i*61+T*vy/600)%h)+h)%h;caja(c,x-cx,y-cy,14,2,'#e0fcff70')}
  for(const b of basuraDe(B.z)){const x=b.x-cx,y=b.y-cy;caja(c,x-10,y-6,20,14,'#0c1430');caja(c,x-8,y-4,16,10,['#8ce4d0','#e8ecf0','#c8ccd8','#d8a060','#e84c3c'][b.q]);caja(c,x-6,y-4,4,4,'#ffffff')}
  if(B.z==='P'&&!mio().secreto&&Math.floor(T/600)%2){caja(c,LATA[0]-cx-2,LATA[1]-cy-36,4,10,'#ffe878');caja(c,LATA[0]-cx-5,LATA[1]-cy-33,10,4,'#ffe878')}
  for(const b of B.bichos){const x=b.x-cx,y=b.y-cy;if(x>-50&&x<690&&y>-40&&y<460)celda(c,'f8-roques-fauna',Math.floor(T/320+b.fase)%2,b.e,64,48,x-32,y-24,1,b.flip)}
  celda(c,'f8-roques-buzo',Math.floor(T/(Math.hypot(B.vx,B.vy)>30?130:420))%4,0,64,48,B.x-cx-32,B.y-cy-24,1,B.dir<0)
  if(!motion.matches)for(let i=0;i<5;i++){const v=(T/900+i*.2)%1;caja(c,B.x-cx+B.dir*14+Math.sin(T/200+i)*4,B.y-cy-12-v*70,3+(i%2)*2,3+(i%2)*2,'#e0fcffa0')}
  // Menos luz hacia abajo; de noche manda la linterna.
  const prof=(B.y-SUP)/(Z.h-SUP),px=B.x-cx+B.dir*60,py=B.y-cy
  if(N)for(let y=0;y<416;y+=16)for(let x=0;x<640;x+=16){const d=Math.hypot(x+8-px,(y+8-py)*1.35),a=d<90?0:d<130?.3:d<180?.52:.68;if(a)caja(c,x,y,16,16,'rgba(2,6,22,'+a+')')}
  else if(prof>.3)caja(c,0,0,640,416,'rgba(4,14,48,'+Math.min(.34,(prof-.3)*.55).toFixed(2)+')')
  // Encuadre.
  const [mx,my]=marco(),x0=mx-cx-MARCO[0]/2,y0=my-cy-MARCO[1]/2
  for(const [a,b,sx,sy] of [[x0,y0,1,1],[x0+MARCO[0],y0,-1,1],[x0,y0+MARCO[1],1,-1],[x0+MARCO[0],y0+MARCO[1],-1,-1]]){caja(c,sx<0?a-22:a,sy<0?b-4:b,22,4,'#ffffffc0');caja(c,sx<0?a-4:a,sy<0?b-22:b,4,22,'#ffffffc0')}
  // Aire.
  caja(c,14,12,210,22,'#0c1430');caja(c,19,17,200,12,'#2c3c60');caja(c,19,17,Math.round(B.aire*2)&~1,12,B.aire>35?'#8ce4f0':B.aire>15?'#f4d060':'#f48060')
  letra(c,'AIRE',232,29,{tam:15})
  if(B.boton)letra(c,'(E) '+B.boton,320,404,{lado:'center',tam:16})
  if(B.flash>0){caja(c,0,0,640,416,'rgba(255,255,255,'+Math.min(.85,B.flash).toFixed(2)+')');B.flash-=dt*3.5}
 }

 // ───── El cuaderno: cada foto se vuelve a ver tal como se tomó.
 function revelar(c,f,x,y,k){
  const {caja,celda}=FASE8.lapiz,[w,h]=MARCO
  c.save();c.translate(x,y);c.scale(k,k)
  c.beginPath();c.rect(0,0,w,h);c.clip()
  caja(c,0,0,w,h,f.noche?'#0c2044':'#2490bc')
  const n='f8-roques-fondo-'+ZONAS[f.z].lamina;urge(n);const im=ART[n]
  if(im)c.drawImage(im,f.x-w/2,f.y-h/2,w,h,0,0,w,h)
  for(const [e,dx,dy,flip] of f.cosas)celda(c,'f8-roques-fauna',0,e,64,48,w/2+dx-32,h/2+dy-24,1,!!flip)
  if(f.noche)caja(c,0,0,w,h,'rgba(2,6,30,.22)')
  c.restore()
 }
 function cuaderno(sel,volver){
  const q=mio(),n=ESPECIES.length,e=ESPECIES[sel],f=q.fotos[sel],tiene=Object.keys(q.fotos).length
  urge('f8-roques-fauna')
  const va=d=>()=>cuaderno((sel+d+n)%n,volver)
  RONDA.mostrar({titulo:'Cuaderno de fauna marina',subtitulo:tiene+' de '+n+' especies · '+(sel+1)+'/'+n,
   texto:f?e.n+' '+'★'.repeat(f.estrellas)+'☆'.repeat(3-f.estrellas)+' · '+ZONAS[f.z].n+(f.noche?', de noche':'')+'\n'+e.dato:
    'Falta: '+e.n+'.\nSe ve en '+[...e.z].map(z=>ZONAS[z].n).join(', ')+(e.noche?', solo de noche':'')+'.',
   volver,
   pintar:c=>{const {caja,letra}=FASE8.lapiz
    caja(c,0,0,640,416,'#5a3428');caja(c,8,8,624,400,'#f4ecd4');caja(c,318,8,4,400,'#c8b090')
    ESPECIES.forEach((o,i)=>{const x=18+(i%4)*74,y=18+Math.floor(i/4)*64,p=q.fotos[i]
     caja(c,x,y,68,54,i===sel?'#e8603c':'#c8b090');caja(c,x+3,y+3,62,48,p?'#ffffff':'#e4d8bc')
     if(p)revelar(c,p,x+4,y+4,.25);else letra(c,'?',x+34,y+36,{lado:'center',color:'#a08c6c',borde:null,tam:22})})
    if(f){caja(c,334,40,292,230,'#ffffff');revelar(c,f,344,50,272/240);caja(c,450,32,60,18,'#e8d890c0')}
    else{caja(c,334,40,292,230,'#e4d8bc');letra(c,'sin foto',480,162,{lado:'center',color:'#a08c6c',borde:null})}
    letra(c,e.n,480,304,{lado:'center',color:'#3c2430',borde:null,tam:19,max:286})
    if(f)letra(c,'★'.repeat(f.estrellas),480,336,{lado:'center',color:'#e0a020',borde:'#3c2430',tam:22})},
   tocar:(x,y)=>{const i=Math.floor((y-18)/64)*4+Math.floor((x-18)/74);if(x>=18&&x<314&&y>=18&&i>=0&&i<n)cuaderno(i,volver)},
   tecla:k=>{if(k==='arrowleft'||k==='a')va(-1)();else if(k==='arrowright'||k==='d')va(1)();else if(k==='arrowup'||k==='w')va(-4)();else if(k==='arrowdown'||k==='s')va(4)();else if(k==='escape')volver?volver():RONDA.salir();else return false;return true},
   acciones:[['◀ Anterior',va(-1)],['Siguiente ▶',va(1)],[volver?'Volver al agua':'Cerrar',()=>volver?volver():RONDA.salir()]]})
 }

 // ───── La bióloga Marielba: pide fotos y fondo limpio, de uno en uno.
 const cuantas=()=>Object.keys(mio().fotos).length
 const ENCARGOS=[
  {t:'Tráigame tres especies distintas. De la que sea, pero mírelas con calma.',listo:()=>cuantas()>=3,paga:20},
  {t:'Ahora la tortuga verde, en Crasquí, bien tomada: dos estrellas o más. Sin perseguirla.',listo:()=>mio().fotos[0]?.estrellas>=2,paga:30},
  {t:'De noche sale otra gente: pulpo, langosta, calamar o el tiburón gata. Con una me basta.',listo:()=>ESPECIES.some((e,i)=>e.noche&&mio().fotos[i]),paga:30},
  {t:'El fondo tiene basura que no es de ahí. Saque cinco cosas. Basura sí; coral no.',listo:()=>mio().basura>=5,paga:30},
  {t:'Me dicen que hay pez león dentro de la goleta de Cayo de Agua. Necesito la foto para el registro.',listo:()=>!!mio().fotos[18],paga:40},
  {t:'Ya casi está el cuaderno. Llegue a dieciséis especies y lo mandamos a la estación grande.',listo:()=>cuantas()>=16,paga:60}]
 const habla=(t,luego)=>{say(t,'doctor','Bióloga Marielba');dialogue.luego=luego||null}
 function biologa(){
  const q=mio()
  if(q.encargo>=ENCARGOS.length)return habla('1:Ese cuaderno ya está completo de lo que pedí. Lo que falte, mírelo por gusto.',()=>MENU.abrir('Estación marina',[{n:'Ver el cuaderno',f:()=>cuaderno(0)},{n:'Hasta luego'}]))
  const e=ENCARGOS[q.encargo]
  if(q.pedido&&e.listo()){q.encargo++;q.pedido=false;s.cacao+=e.paga;save();sound('win');return habla('1:¡Eso es! Anotado en el registro. Tome, para el pasaje y la empanada. ('+e.paga+' de cacao)',biologa)}
  const primera=!q.pedido&&q.encargo===0
  q.pedido=true;save()
  habla((primera?'0:Aquí se mira y no se toca: ni estrella en la mano, ni coral en el bolsillo.|':'')+'0:'+partir(e.t),()=>MENU.abrir('Estación marina',[{n:'Ver el cuaderno',f:()=>cuaderno(0)},{n:'Voy saliendo'}]))
 }
 // Las frases del diálogo caben de a 84 letras.
 const partir=t=>{const r=[''];for(const p of t.split(' ')){if((r.at(-1)+' '+p).length>80)r.push(p);else r[r.length-1]+=(r.at(-1)?' ':'')+p}return r.join('|0:')}

 // ───── El lanchero de Choroní, el peñero y el buceo desde cada cayo.
 function lanchero(){
  const q=mio()
  const ir=()=>{q.viajes++;save();say('0:Son tres horas de mar abierto. Agárrese de la borda y no se me pare.|1:Cuando vea el agua color de botella clara, ahí es. ¡Muchacho ’er cará, qué belleza!','pescador','Lanchero Evelio');dialogue.luego=()=>FASE8.pasar(GRAN,[14,15],'El Gran Roque')}
  MENU.abrir('Lancha a Los Roques',[
   {n:'Pagar el viaje ('+PASAJE+' de cacao)',f:()=>{if(s.cacao<PASAJE)return avisar('No le alcanza. Evelio acepta que se gane el puesto achicando.');s.cacao-=PASAJE;ir()}},
   {n:'Ganarse el puesto achicando agua',f:achicar},{n:'Otro día'}])
  function achicar(){
   let balde=0
   const pon=()=>RONDA.mostrar({titulo:'Achicar la lancha',subtitulo:balde+' de 8 totumadas',texto:'Meta la totuma y bote el agua por la borda hasta que se vean las tablas.',
    pintar:c=>{const {caja}=FASE8.lapiz;caja(c,0,0,640,416,'#5ca8dc');caja(c,0,200,640,216,'#2490bc');caja(c,90,160,460,190,'#8a5a3c');caja(c,110,176,420,156,'#c29256');const n=140-balde*17;caja(c,110,332-n,420,n,'#6fd8cc');for(let i=0;i<balde;i++)oval(c,560+(i%3)*18,260+i*9,12,4,'#b4f0d8')},
    tocar:saca,tecla:k=>{if(k!=='enter'&&k!=='e'&&k!==' ')return false;saca();return true},acciones:[['Sacar una totumada',saca]]})
   function saca(){balde++;sound('chapoteo');if(balde<8)return pon();RONDA.salir();ir()}
   pon()
  }
 }
 function zarpar(){FASE8.pasar(MAR,[15,16],'Aguas de Los Roques')}
 function bucear(z){
  const hora=h=>{s.clock=(h<=((s.clock%18)+18)%18?FASE8.jornada()+1:FASE8.jornada())*18+h;relojVisto=null;save()}
  MENU.abrir('Bucear en '+ZONAS[z].n,[
   {n:noche()?'Tirarse de noche, con linterna':'Tirarse al agua',f:()=>sumergir(z)},
   {n:noche()?'Esperar a que amanezca y bucear':'Esperar la noche y bucear',f:()=>{hora(noche()?3:13);sumergir(z)}},
   {n:'Ver el cuaderno',f:()=>cuaderno(0)},{n:'Todavía no'}])
 }

 const fijo=(x,y)=>()=>[x,y],en=id=>l=>l.id===id
 const objetos=[
  {k:'muelle',en:en('costa'),cerca:()=>[20,30],n:()=>'La lancha a Los Roques',arte:[0,0],usar:lanchero},
  {k:'penero',en:en(GRAN),fijo:fijo(15,17),arte:[0,0],n:()=>'Manejar el peñero a los cayos',usar:zarpar,pide:()=>!cuantas()},
  {k:'cuaderno',en:en(ESTACION),fijo:fijo(10,6),arte:[2,0],n:()=>'Cuaderno de fauna marina',usar:()=>cuaderno(0)},
  ...Object.entries(CAYOS).map(([l,z])=>({k:'bucear-'+z,en:en(l),fijo:fijo(12,9),arte:[1,0],n:()=>'Tirarse a bucear',usar:()=>bucear(z),pide:()=>!Object.values(mio().fotos).some(f=>f.z===z)}))]
 const gente=[
  {k:'lanchero',en:en('costa'),cerca:()=>[19,28],id:'pescador',nombre:'Lanchero Evelio',dice:'1:¡Mi amor, mi negra! ¿Los Roques? Eso no se llega caminando ni con ganas.|0:Yo llevo y traigo. Allá hay cayos, tortugas y una bióloga que no deja tocar nada.',abre:lanchero,pide:()=>!mio().viajes},
  {k:'biologa',en:en(ESTACION),fijo:fijo(8,5),id:'doctor',nombre:'Bióloga Marielba',dice:'1:¡Pase, pase! Cuidado con las chapaletas.',abre:biologa,pide:()=>{const q=mio();return q.encargo<ENCARGOS.length&&(!q.pedido||ENCARGOS[q.encargo].listo())}}]

 const esViejo=v=>v?.g?.nombre==='Viejo Fulgencio'&&s.lugar===GRAN&&mio().secreto&&!mio().contado
 function hablar(v){
  if(!esViejo(v))return false
  say('0:¿La Santa Inés? ¿La vio de verdad? Siéntese, {mijo|mija}.|3:Treinta años pensando que Ramón salió por mi culpa...|1:¿Y eso dejó escrito? Ay, compadre. Gracias. Tome, que esto no se paga, pero tome. (40)',v.g.id,v.g.nombre,v)
  dialogue.luego=()=>{mio().contado=true;s.cacao+=40;save();sound('win')}
  return true
 }
 const llama=v=>esViejo(v)?'#ff9fb0':null
 const secretos=l=>l.id==='f8-roques-cayoagua'&&!mio().secreto?[{x:12,y:9,luz:'azul'}]:[]
 const diario=()=>[{n:'Los Roques bajo el agua',cara:()=>'doctor',si:()=>mio().viajes>0||cuantas()>0,
  dice:()=>{const q=mio();return ['Fotos en el cuaderno: '+cuantas()+' de '+ESPECIES.length+'.','Basura sacada del fondo: '+q.basura+'.',...q.secreto?[q.contado?'Fulgencio ya sabe lo que escribió Ramón.':'La libreta de la goleta dice algo que Fulgencio tiene que oír.']:[]]}}]
 const noticias=()=>mio().basura>=5?['En Los Roques dicen que los fondos de los cayos amanecieron con menos basura.']:[]
 function final(){
  const q=mio(),r=[]
  if(q.encargo>=1)r.push({orden:42,quien:'Estación marina del Gran Roque',texto:'El cuaderno de Marielba quedó con '+cuantas()+' especies, fotografiadas sin tocar ni una.',lugar:ESTACION,pueblo:'roques',x:8,y:6,gente:['doctor']})
  if(q.contado)r.push({orden:43,quien:'Viejo Fulgencio',texto:'Fulgencio volvió a salir a pescar: ya sabe que Ramón no le echó la culpa.',lugar:GRAN,pueblo:'roques',x:23,y:10,gente:['abuelo'],hora:11})
  return r
 }
 FASE8.modulo({id:'roques',
  nuevo:()=>({viajes:0,fotos:{},basura:0,limpio:[],secreto:false,contado:false,encargo:0,pedido:false}),
  objetos,gente,hablar,llama,secretos,diario,noticias,final,
  imagenes:['barca-f8-roques']})
 return {ESPECIES,ZONAS,ENCARGOS,ESCOTILLA,BOQUETE,LATA,buceo:()=>B,sumergir,avanza,foto,accion,cuaderno,poblar,basuraDe}
})()
