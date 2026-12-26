'use strict'
// Andanzas: lo que se hace andando por el mapa además de pelear. Montar criaturas grandes, tomar el metro, batear en el estadio,
// recoger materiales, levantar la casa propia, ver cómo se restaura la escuela y encontrar criaturas de colores raros.
const ANDANZAS=(()=>{
 const dia=()=>Math.floor(s.clock/18)
 const casillaLibre=(l,x,y)=>'.+gre'.includes(celda(x,y,l))
 // ---- Monturas: quién carga a quién, por dónde, y en qué punto del lomo va sentado el jinete (hoja aliado-ID, celda de 96).
 const MONTURAS={
  caimandon:{n:'Caimandón',agua:true,tierra:true,asiento:[42,64],hunde:12},chiguirrey:{n:'Chigüirrey',agua:true,tierra:true,asiento:[46,43],hunde:16},
  toniluz:{n:'Toniluz',agua:true,asiento:[42,29],hunde:4},manchafuego:{n:'Manchafuego',tierra:true,asiento:[44,55]},
  frontemonte:{n:'Frontemonte',tierra:true,asiento:[34,44]},araguenon:{n:'Araguenón',tierra:true,asiento:[38,53]}
 }
 // Al volante (vehiculos.js) también se va «montado»: sin encuentros y con el dibujo del vehículo en vez del jinete.
 const alVolante=()=>typeof VEHICULOS!=='undefined'&&VEHICULOS.enMarcha()
 const monta=()=>alVolante()?{n:'',tierra:true,asiento:[0,0]}:s.monta&&MONTURAS[s.monta]&&afuera()?MONTURAS[s.monta]:null
 const montado=()=>!!monta()
 const nada=()=>!!monta()?.agua
 // Quien viaja con criaturas monta las suyas; quien va solo con los Seis llama a las que ya calmó alguna vez.
 const establo=()=>[...new Set(soloSeis()?Object.keys(MONTURAS).filter(e=>s.fichas[e]===2):[...s.team,...s.reserve].map(especie).filter(e=>MONTURAS[e]))]
 const orilla=()=>[...dirs,[0,0],[1,1],[-1,1],[1,-1],[-1,-1]].map(([a,b])=>[s.x+a,s.y+b]).find(([x,y])=>celda(x,y)==='w')
 function subirse(e){
  const q=MONTURAS[e],w=orilla()
  if(!q.tierra){if(!w){avisar(q.n+' solo nada: llámela desde la orilla.');sync();return}s.x=w[0];s.y=w[1];stride=null}
  s.monta=e;s.montado=false;ruta=null;pide('aliado-'+e);sound('magia');salpicar(mio().x,mio().y,celda(s.x,s.y)==='w'?'agua':'tierra',10,1.4)
  avisar(q.n+(q.agua&&q.tierra?' los carga por tierra y por agua.':q.agua?' los lleva por el agua.':' los carga: nadie se les atraviesa en el monte.')+' V para bajarse.');save();sync()
 }
 function bajarse(dicho){const q=MONTURAS[s.monta];s.monta=null;sound('hierba');avisar(dicho||(q?q.n+' se queda pastando cerca.':''));sync()}
 function montar(){
  if(mode!=='world'||dialogue||victory||ocupado())return
  if(alVolante()){VEHICULOS.tipo()==='taxi'?VEHICULOS.llegoTaxi():VEHICULOS.bajar();return}
  if(montado()){if(celda(s.x,s.y)==='w'){avisar('Aquí está hondo. Primero lleguen a la orilla.');sync();return}bajarse();return}
  if(!afuera()){avisar('Aquí no cabe una criatura tan grande.');sync();return}
  const lista=establo()
  if(!lista.length){avisar(soloSeis()?'Calmen a un Caimandón, un Frontemonte o un Manchafuego: después vendrán cuando los llamen.':'Ninguna de sus criaturas es tan grande. Caimandón, Toniluz, Manchafuego y Frontemonte sí los cargan.');sync();return}
  if(lista.length===1){subirse(lista[0]);return}
  MENU.abrir('¿A quién llaman?',lista.map(e=>({n:MONTURAS[e].n+(MONTURAS[e].agua?MONTURAS[e].tierra?' · tierra y agua':' · agua':' · monte'),f:()=>subirse(e)})));sound('menu');sync()
 }
 let mira=2
 function jinete(){
  if(alVolante())return VEHICULOS.figuraMia()
  const q=monta(),{x,y,anda,ciclo}=posicion(),e=s.monta,agua=celda(s.x,s.y)==='w';if(s.dir===1||s.dir===2)mira=s.dir
  const izq=mira===1,salto=anda&&!motion.matches?Math.round(3*Math.abs(Math.sin(ciclo*Math.PI*2))):0,[ax,ay]=q.asiento,h=agua?q.hunde:0,Y=y-90+h-salto,X=x-48
  // Al redibujar por encima de techos y copas (solo=true) basta con quien va montado.
  const figura=solo=>{
   const im=arte('aliado-'+e),yo=arte('anda-'+s.lider),k=motion.matches?0:Math.floor(now()/(anda?95:240))%4
   ctx.save();if(h){ctx.beginPath();ctx.rect(x-64,y-140,128,137);ctx.clip()}
   if(solo===true);else if(im)spr(ctx,im,k*96,0,96,96,X,Y,1,izq);else oval(ctx,x,y-18,30,14,'#6a5a48')
   if(yo)spr(ctx,yo,0,mira*40,32,27,x+(izq?48-ax:ax-48)-16,Y+ay-27)
   ctx.restore()
  }
  return {x,y,ancho:30,figura,dibuja(sombra=true){
   if(agua){if(sombra){ctx.save();ctx.globalAlpha=.75;const r=motion.matches?0:Math.round(2*Math.sin(now()/260));oval(ctx,x,y-3,34+r,7,'#d9f6ff');oval(ctx,x,y-4,30+r,5,'#5fb6cf');ctx.restore()}}
   else if(sombra){oval(ctx,x,y,32,8,'#ffe68250');oval(ctx,x,y,28,6,'#1a113060')}
   figura(!sombra)
  }}
 }
 // Lo que pasa al pisar una casilla nueva yendo montado.
 function pisar(x,y,c){
  const q=monta();if(!q||alVolante())return
  if(!q.tierra&&c!=='w'){bajarse('La tonina los deja en la orilla y da una vuelta de despedida.');return}
  if(c!=='w')return
  const l=plano(),k='botella-'+l.id
  if(l.tipo==='metropoli'&&!s.av.fuente){s.av.fuente=1;avisar('«¡Señor! ¡Sáqueme ese animal de ahí!», grita alguien desde la acera.');return}
  if(s.av[k]!==dia()&&!pick(34)){
   s.av[k]=dia();sound('win');const g=20+pick(5)*10;COMERCIO.ganar(s,g)
   avisar(['Una botella con un mensaje: «Si la encuentra, tómese un café a mi nombre».','Una botella con un mapa al revés… y unas pepas de cacao.','Flotaba un coco con una carita pintada. Adentro sonaba algo.','Un barquito de papel con carga y todo.'][pick(4)]+' +'+g+' cacaos.')
  }
 }
 // ---- Escuela: cada reliquia recuperada devuelve un pedazo. La sexta parte vuelve con la luz.
 const etapa=()=>Math.min(6,reliquias()+(s.vencidos.includes('roraima')?1:0))
 const AVANCES=['','Volvió el techo del salón y ya no gotea.','Los estudiantes remendaron las barandas y sembraron el huerto.','Pintaron los petroglifos del patio, uno por reliquia.','Los faroles de la escuela prendieron otra vez.','El campanario suena a la hora exacta. Bueno, casi.','La escuela quedó como en las fotos viejas. Mejor: ahora están ustedes.']
 function parches(n,g=ctx){
  const l=plano(),im=(l.terror||l.etapas)&&ART['lugar-'+l.id+'-cambia'];if(!im)return
  for(const c of l.terror?TERROR.parches():l.etapas.slice(0,etapa()).flat())if(c.capa===n&&c.x<cam.x+VISTA.w&&c.x+c.w>cam.x&&c.y<cam.y+VISTA.h&&c.y+c.h>cam.y)g.drawImage(im,0,c.v,c.w,c.h,c.x,c.y,c.w,c.h)
 }
 // ---- Metro: el tren llega solo; se sube por la puerta abierta y se baja en la estación que toque.
 const terminal=d=>METRO.ESTACIONES[d>0?METRO.ESTACIONES.length-1:0].nombre
 const andando=()=>s.lugar==='metro-vagon'
 function metroSano(){if(!andando())return;if(!s.metro)s.metro={de:'capitolio',dir:1,desde:now()};if(s.metro.desde>now())s.metro.desde=now()}
 let dicho=null
 function moverMetro(){
  if(!andando()||mode!=='world')return
  metroSano();const t=now(),v=METRO.vagon(s,t),k=v.siguiente+v.parado
  if(dicho===k)return
  dicho=k
  if(v.parado){for(let i=0;i<3;i++)tone(740,740,.09,'sine',.04,i*.16);avisar(METRO.fantasma(s,t)?'El tren se detiene donde no hay estación. Nadie baja. Nadie respira. Las puertas no abren.':METRO.letrero(s,t)+'. Bajen por la puerta.')}
  else{presentar(METRO.letrero(s,t),METRO.situacion(s,t));tone(60,110,1.6,'sawtooth',.02,0,240)}
 }
 function abordar(){
  const l=plano(),e=METRO.estado(l.id,now()),r=METRO.subir(s,l.id,e.dir,{noche:!!night()});if(!r)return
  const v=s.vuelta;colocar(r.lugar,[r.x,r.y],3);s.vuelta=v;dicho=null;soltar();sound('puerta');cortinilla=now();sync()
 }
 // Devuelve true si la puerta del vagón ya quedó resuelta (se baje o no).
 function bajarDelMetro(){
  if(!andando())return false
  metroSano();const r=METRO.bajar(s,now())
  if(!r){avisar(METRO.fantasma(s,now())?'Las puertas de esta estación no abren desde hace años.':'Las puertas abren al llegar a la estación.');s.y--;stride=null;estela.shift();pos.lugar=null;soltar();sync();return true}
  const ciudad=Object.values(LUGARES).find(l=>afuera(l)&&l.puertas.some(p=>p.a===r.lugar)),p=ciudad?.puertas.find(p=>p.a===r.lugar)
  s.vuelta=p?{lugar:ciudad.id,x:p.x,y:p.y}:s.vuelta;colocar(r.lugar,[r.x,r.y],0);soltar();cortinilla=now();sound('puerta');presentar(plano().nombre,plano().dato||'');sync();return true
 }
 // ---- Estadio y mesas de juego.
 const CASA={'int-estadio-lara':0,'int-estadio-zulia':1,'int-estadio-valencia':2,'int-estadio':3}
 function batear(){
  const equipo=CASA[s.lugar]??3,juega=nivel=>()=>BEISBOL.abrir({equipo,rival:(equipo+1+pick(3))%4,nivel})
  MENU.abrir('Noche de béisbol',[{n:'A batear en serio',f:juega(1)},{n:'A batear suave',f:juega(0)},{n:'Mejor miro desde la grada',f:()=>avisar('¡Cotufas, tequeños, malta bien fría! La grada entera baila entre innings.')}]);sound('menu')
 }
 BEISBOL.alTerminar=r=>{
  COMERCIO.ganar(s,r.cacao||0);marcar('jonrones',r.jonrones||0);marcar('hits',r.hits||0);s.marcas.mejorJuego=Math.max(s.marcas.mejorJuego||0,r.carreras||0)
  avisar(r.carreras+(r.carreras===1?' carrera':' carreras')+(r.jonrones?', '+r.jonrones+(r.jonrones===1?' jonrón':' jonrones'):'')+'. +'+(r.cacao||0)+' cacaos.');sound(r.carreras?'win':'loss');AVENTURAS.revisar();save();sync()
 }
 JUEGOS.alTerminar=r=>{
  COMERCIO.ganar(s,r.cacao||0);if(r.gana){marcar('mesas');if(s.av.mesa)s.av['g-'+s.av.mesa]=(s.av['g-'+s.av.mesa]||0)+1}
  avisar((r.gana?'¡Ganó la partida! ':'Esta vez no fue. ')+'+'+(r.cacao||0)+' cacaos.');sound(r.gana?'win':'loss');AVENTURAS.revisar();save();sync()
 }
 // ---- Miradores a pie: una vista que ocupa toda la pantalla.
 PASEOS.angel={n:'Kerepakupai Vená · Salto Ángel',directo:true,dice:['Novecientos setenta y nueve metros. El agua sale entera y llega hecha llovizna.','El nombre pemón quiere decir «salto del lugar más profundo».','Nadie habla. No hace falta.']}
 const mirador=id=>{pide('mirador-'+id,'mirador-'+id+'-anim');proyectar({tipo:'paseo',id,luz:luzAhora(),luego(){if(!s.paseos.includes(id)){s.paseos.push(id);restore();avisar('El grupo entero respira hondo. Quedaron como nuevos.')}sync()}})}
 // ---- Materiales del camino y parcela propia.
 const agotado=(l,r)=>{const d=s.recogido?.[l.id+':'+r.x+','+r.y];return d!==undefined&&dia()-d<3}
 const parcela=()=>OBRA.parcelaEn(plano(),s.x,s.y)
 const CAMAS=['cama','chinchorro']
 function muebles(l){
  const lista=[]
  for(const p of l.parcelas||[])for(const [k,id] of Object.entries(s.obras?.[p.id]?.pieza||{})){
   const [x,y]=k.split(',').map(Number)
   if(CAMAS.includes(id))lista.push({tipo:'cama',x,y,n:'Descansar',p,lejos:1})
   else if(id==='conuco'){const m=s.obras[p.id].siembra[k],e=m===undefined?0:Math.min(3,Math.max(1,meses()-m+1));lista.push({tipo:'conuco',x,y,n:!e?'Sembrar':e<3?'Maíz creciendo':'Cosechar',p,e,lejos:1})}
   else if(id==='radio')lista.push({tipo:'radio',x,y,n:'Radio',p,lejos:1})
  }
  return lista
 }
 const meses=()=>Math.floor(s.clock/JORNADA)
 function tapar(o){for(const p of plano().parcelas||[])for(const [k,id] of Object.entries(s.obras?.[p.id]?.pieza||{}))if(OBRA.PIEZAS[id]?.solida){const [x,y]=k.split(',').map(Number);for(let i=0;i<OBRA.PIEZAS[id].w;i++)o.add(y*1000+x+i)}return o}
 // Quien se muda a una casa bien hecha, y lo que cuenta en la puerta.
 const INQUILINOS=[{id:'musico',nombre:'Toño Cuatro',dice:'1:Con esta brisa el cuatro se afina solo.|0:Si oye música tarde, no soy yo. Es la casa, que está contenta.'},{id:'cocinera',nombre:'Misia Pura',dice:'1:Le dejé caraotas en el fogón. ¡No me venga con que ya comió!'},{id:'pescador',nombre:'Chuíto',dice:'0:Yo tenía casa. Se la llevó la creciente.|1:Esta la hizo gente que sabe. No se la lleva nadie.'},{id:'tejedora',nombre:'Ramona',dice:'1:Le estoy tejiendo un chinchorro nuevo. Este ya tiene la forma de usted.'}]
 function gente(l){
  const r=[]
  for(const p of l.parcelas||[]){
   const v=s.obras?.[p.id]?.vecino;if(!v)continue
   const o=tapar(new Set()),q=[];for(let y=p.y+p.h-1;y>=p.y;y--)for(let x=p.x;x<p.x+p.w;x++)if(casillaLibre(l,x,y)&&!o.has(y*1000+x)&&!s.obras[p.id].techo[x+','+y])q.push([x,y])
   const c=q[Math.floor(q.length/3)];if(c)r.push({...INQUILINOS.find(i=>i.id===v.id)||{id:v.id,nombre:v.nombre,dice:'1:¡Buenas! Aquí se vive sabroso.'},x:c[0],y:c[1],inquilino:true})
  }
  return r
 }
 // ---- Lo que hay a mano en el mapa.
 function cosas(l){
  const r=[],t=now()
  for(const q of l.recursos||[])if(!agotado(l,q))r.push({tipo:'recurso',x:q.x,y:q.y,n:'Recoger '+(COMERCIO.OBJETOS[q.tipo]?.n||q.tipo).toLowerCase(),q,lejos:1})
  if(l.metro?.puertas)for(const [x,y] of l.metro.puertas)if(METRO.puede(l.id,x,y,t))r.push({tipo:'metro',x,y,n:'Dirección '+terminal(METRO.estado(l.id,t).dir),lejos:1})
  if(l.juego?.tipo==='beisbol')r.push({tipo:'juego',x:l.juego.x,y:l.juego.y,n:'Tomar el bate',lejos:1})
  for(const m of l.miradores||[])r.push({tipo:'mirador',x:m.x,y:m.y,n:'Contemplar',id:m.id,lejos:1})
  if(l.parcelas)r.push(...muebles(l))
  return r
 }
 const aMano=()=>{const p=parcela();return p&&!montado()?{tipo:'obra',x:s.x,y:s.y,n:'Construir',p,lejos:1}:null}
 function usar(c){
  const di=q=>{avisar(q.msg);if(q.ok){sound('win');save()}else sound('menu');return q.ok}
  switch(c.tipo){
   case 'recurso':{const q=OBRA.recoger(s,s.lugar,c.q,dia());if(di(q)){salpicar(c.x*T+16,pies(c.y)-6,c.q.tipo==='palma'||c.q.tipo==='fibra'?'hoja':'tierra',9,1.3);marcar('materiales',q.n)}break}
   case 'metro':abordar();break
   case 'juego':batear();break
   case 'mirador':mirador(c.id);break
   case 'cama':if(di(OBRA.descansar(s,c.p))){RELOJ.amanecer();cortinilla=now();poblar()}break
   case 'conuco':di(c.e===0?OBRA.sembrar(s,c.p,c.x,c.y,meses()):OBRA.cosechar(s,c.p,c.x,c.y,meses()));break
   case 'radio':encendida=!encendida;sound('menu');avisar(encendida?'La radio de la casa agarra señal.':'La radio se queda callada.');break
   case 'obra':soltar();ruta=null;if(OBRA.abrir(s.lugar,c.p)){sound('menu');if(!s.av.obra){s.av.obra=1;avisarLuego('Junten materiales por el camino y en las ferreterías. Una casa habitable pide piso, techo, puerta, luz y cama.')}}break
  }
 }
 // ---- Radio: suena en el viaje y en la casa propia.
 let encendida=true
 const radioCerca=()=>mode==='world'&&encendida&&!s.fight&&(plano().parcelas||[]).some(p=>Object.entries(s.obras?.[p.id]?.pieza||{}).some(([k,id])=>{if(id!=='radio')return false;const [x,y]=k.split(',');return Math.hypot(x-s.x,y-s.y)<9}))
 // ---- Colores raros: nacen donde el cielo no para de relampaguear.
 const TONOS=[45,120,170,210,290],enRelampago=()=>['maracaibo','cabimas'].includes(s.lugar)||plano().mito==='relampago'
 raroAhora=()=>{const n=enRelampago()&&(night()||plano().mito)?12:night()&&llueve()?90:0;return n&&!pick(n)?TONOS[pick(TONOS.length)]:0}
 function nace(){const m=pet(pick(12));if(enRelampago()&&!pick(3))m.raro=TONOS[pick(TONOS.length)];return m}
 // ---- Dibujo.
 const COLUMNA=['madera','palma','piedra','barro','hierro','fibra']
 function actores(l){
  const r=[]
  for(const q of l.recursos||[])if(seVe(q.x*T,q.y*T))r.push({y:pies(q.y),dibuja(){
   const im=arte('recursos'),X=q.x*T,Y=q.y*T,no=agotado(l,q);oval(ctx,X+16,Y+27,12,4,'#1a113040')
   if(im)spr(ctx,im,COLUMNA.indexOf(q.tipo)*32,no?48:0,32,48,X,Y-17)
   if(!no&&!motion.matches){const u=(now()+q.x*631)/2600%1;if(u<.22){const k=Math.sin(u/.22*Math.PI);ctx.save();ctx.globalAlpha=k;box(X+21,Y-8,2,8,'#fffbe0');box(X+18,Y-5,8,2,'#fffbe0');ctx.restore()}}
  }})
  if(l.parcelas)for(const f of OBRA.figuras(l))r.push({y:f.base,dibuja(){f.pinta(ctx,{x:cam.x,y:cam.y,mundo:true})}})
  return r
 }
 // Linderos de la parcela: estacas y cuerda, para saber dónde se puede levantar algo.
 function suelo(l){
  parches('suelo');if(l.metro?.puertas)METRO.pintarVia(l.id,now(),{x:0,y:0})
  if(l.metro?.vagon){metroSano();METRO.pintarVentanas(ctx,s,now(),{x:0,y:0})}
  for(const p of l.parcelas||[]){
   if(!seVe((p.x+p.w/2)*T,(p.y+p.h/2)*T,p.w*20))continue
   const x=p.x*T,y=p.y*T,w=p.w*T,h=p.h*T
   if(!Object.keys(s.obras?.[p.id]?.pieza||{}).length&&!Object.keys(s.obras?.[p.id]?.piso||{}).length){
    ctx.save();ctx.globalAlpha=.9;for(let i=0;i<=p.w;i++)for(const Y of [y,y+h])if(i%3===0){box(x+i*T-2,Y-9,4,11,'#7a4e34');box(x+i*T-1,Y-9,2,3,'#ffe0a0')}
    for(let j=0;j<=p.h;j++)for(const X of [x,x+w])if(j%3===0){box(X-2,y+j*T-9,4,11,'#7a4e34');box(X-1,y+j*T-9,2,3,'#ffe0a0')}
    ctx.globalAlpha=.55;for(let i=0;i<w;i+=6){box(x+i,y-5,4,1,'#fff1cf');box(x+i,y+h-5,4,1,'#fff1cf')}for(let j=0;j<h;j+=6){box(x,y+j-5,1,4,'#fff1cf');box(x+w,y+j-5,1,4,'#fff1cf')}ctx.restore()
   }
  }
  if(l.parcelas)OBRA.pintarPiso(ctx,l,{x:cam.x,y:cam.y,mundo:true})
 }
 function techo(l){if(l.parcelas)OBRA.pintarTecho(ctx,l,{x:cam.x,y:cam.y,mundo:true})}
 function luces(l,k){if(l.parcelas&&k>.15)for(const q of OBRA.luces(l))if(seVe(q.x,q.y))halo(q.x,q.y,q.r/26,.8*k)}
 // ---- Al llegar a un lugar.
 function llegar(l){
  if(l.recursos)pide('recursos');if(l.parcelas)pide('obra');if(l.etapas)pide('lugar-'+l.id+'-cambia');if(l.metro)pide('metro-tren')
  if(s.monta&&afuera(l))pide('aliado-'+s.monta)
  if(l.etapas){const n=etapa();if(n>(s.av.escuela||0)){s.av.escuela=n;avisarLuego(AVANCES[n])}}
  for(const p of l.parcelas||[])if(s.obras?.[p.id]){
   const antes=!!s.obras[p.id].vecino,q=OBRA.vecinoNuevo(s,p,INQUILINOS,dia());if(q.ok&&(!antes||q.regalo))avisarLuego(q.msg)
  }
 }
 ALBUM.alCompletar=n=>{s.album.premios??=[];if(s.album.premios.includes(n))return;s.album.premios.push(n);COMERCIO.ganar(s,60);sound('win');avisar('¡Página completa! +60 cacaos.')}
 ALBUM.alExportar=c=>{
  try{const a=document.createElement('a');a.download='album-roraima.png';a.href=c.toDataURL('image/png');document.body.append(a);a.click();a.remove();sound('camara');avisar('La página del álbum quedó guardada como imagen.')}catch{avisar('Este navegador no dejó guardar la imagen.')}
  return true
 }
 AMBIENTE.visto(id=>{const k='fauna-'+id;if(s.lugar.startsWith('f8-recuerdos'))return false;if(s.av[k])return;s.av[k]=1;marcar('fauna');avisarLuego({tonina:'¡Toninas! Saltan para mirarlos a ustedes.',garza:'Una garza. Se deja ver, no se deja tocar.',guacamaya:'¡Guacamayas! Siempre de dos en dos.',corocoro:'Una bandada de corocoras pinta el cielo de rojo.',chiguiro:'Chigüires. Los más tranquilos de todo el llano.'}[id]||'')})
 const blandas=['ambulante','cartel','perro','secreto','metro','conuco','mirador','juego','obra']
 return {MONTURAS,montado,nada,establo,montar,jinete,pisar,etapa,parches,moverMetro,bajarDelMetro,andando,cosas,aMano,usar,tapar,gente,actores,suelo,techo,luces,llegar,nace,radioCerca,mirador,blandas,meses,dia}
})()
