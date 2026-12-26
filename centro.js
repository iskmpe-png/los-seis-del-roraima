'use strict';
// Fase 08 · Recorrer el centro de Caracas (propuesta 07). Tres calles que se caminan (casco, avenidas y cerro), cuatro
// interiores y algo que hacer en cada sitio: hallar un libro por lo que recuerda el cliente, colgar una exposición,
// llevar al voceador la noticia cierta, servir la mesa de siempre, ordenar la cola de una oficina y escribir cartas.
const CENTRO=(()=>{
 const ID='centro',CASCO='f8-centro-casco',AVENIDA='f8-centro-avenida',CERRO='f8-centro-cerro'
 const LIBRERIA='f8-centro-libreria',CAFE='f8-centro-cafe',GALERIA='f8-centro-galeria',OFICINA='f8-centro-oficina'
 const de=()=>FASE8.de(ID)
 const hoy=()=>FASE8.jornada()
 const n=(t,max)=>FASE8.azar('centro:'+t,max)
 const L=()=>FASE8.lapiz
 const momento=()=>{const h=((s.clock%18)+18)%18;return h<3?0:h<6?1:h<9?2:3} // mañana, mediodía, tarde, noche
 const barajar=(l,k)=>{const r=[...l];for(let i=r.length-1;i>0;i--){const j=n(k+':'+i,i+1);[r[i],r[j]]=[r[j],r[i]]}return r}
 const envolver=(t,ancho)=>{const r=[''];for(const p of t.split(' ')){if((r[r.length-1]+' '+p).trim().length>ancho)r.push(p);else r[r.length-1]=(r[r.length-1]+' '+p).trim()}return r}
 const pagar=(k,cuanto)=>{const q=de();if(q.pagado[k]===hoy())return 0;q.pagado[k]=hoy();s.cacao+=cuanto;return cuanto}
 const cobro=c=>c?' Son '+c+' cacaos.':' (Por este mes ya cobró; queda el gusto.)'
 function globo(c,t,x,y,ancho){
  const r=envolver(RONDA.concuerda(t),ancho).slice(0,5),w=ancho*11+24
  L().caja(c,x,y,w,r.length*22+18,'#21192b');L().caja(c,x+3,y+3,w-6,r.length*22+12,'#fff6e0')
  r.forEach((l,k)=>L().letra(c,l,x+14,y+25+k*22,{tam:17,color:'#2b2036',borde:null}))
 }

 // ═════ Librería: el libro que el cliente recuerda a medias
 const TEMAS={mar:'del mar',monte:'del monte',cocina:'de cocina',espanto:'de espantos',pelota:'de béisbol',musica:'de música'}
 const LIBROS=[
  {t:'La sal de los martes',tema:'mar',color:'#2a78b0',cosa:'bote'},{t:'Marea de agosto',tema:'mar',color:'#c8443c',cosa:'bote'},
  {t:'El frailejón terco',tema:'monte',color:'#4a8a4a',cosa:'luna'},{t:'Caminos de neblina',tema:'monte',color:'#2a78b0',cosa:'farol'},
  {t:'Hervido sin apuro',tema:'cocina',color:'#e8a83c',cosa:'olla'},{t:'La olla de tía Pura',tema:'cocina',color:'#c8443c',cosa:'gato'},
  {t:'Silbidos de la sabana',tema:'espanto',color:'#4a3a6a',cosa:'luna'},{t:'El farol que no se apaga',tema:'espanto',color:'#4a8a4a',cosa:'farol'},
  {t:'Noveno sin outs',tema:'pelota',color:'#e8a83c',cosa:'pelota'},{t:'El cuatro del abuelo',tema:'musica',color:'#c8443c',cosa:'cuatro'},
  {t:'Gaita para un gato',tema:'musica',color:'#4a3a6a',cosa:'gato'},{t:'La guataca',tema:'musica',color:'#e8a83c',cosa:'cuatro'},
 ]
 const COLOR={'#2a78b0':'azul','#c8443c':'rojo','#4a8a4a':'verde','#e8a83c':'amarillo','#4a3a6a':'morado'}
 const COSA={bote:'un bote',luna:'una luna',farol:'un farol',olla:'una olla',gato:'un gato',pelota:'una pelota',cuatro:'un cuatro'}
 const LECTORES=[['abuelo','Don Ramiro'],['ejecutiva','La señora Belkis'],['estudiante','Un muchacho de liceo'],['criandera','Doña Fela'],['tendero','El señor de la zapatería']]
 function caso(){
  const k='libro:'+hoy()+':'+de().libros,estante=barajar(LIBROS,k).slice(0,8),b=estante[n(k+':cual',8)],[cara,quien]=LECTORES[n(k+':quien',LECTORES.length)]
  const pistas=[
   'Era '+(b.tema==='cocina'?'uno de cocina, me dio hambre en la página tres.':b.tema==='espanto'?'de espantos: lo leí con la luz prendida.':b.tema==='mar'?'de mar. Olía a sal, o era mi primo.':b.tema==='monte'?'del monte, con mucho frío y mucha mata.':b.tema==='pelota'?'de béisbol, y yo no entiendo de béisbol.':'de música: uno lo leía y movía el pie.'),
   'La tapa era '+COLOR[b.color]+'. O como '+COLOR[b.color]+' después de llevar sol.',
   'En la tapa había '+COSA[b.cosa]+'. Eso sí lo juro por mi mamá.']
  return {k,estante,b,cara,quien,pistas}
 }
 function cosaTapa(c,cosa,x,y){
  const b=(a,d,w,h,col)=>L().caja(c,x+a,y+d,w,h,col),o=(a,d,rx,ry,col)=>oval(c,x+a,y+d,rx,ry,col)
  if(cosa==='bote'){b(-18,6,36,8,'#f4ecd8');b(-12,14,24,4,'#c8965a');b(-1,-18,3,24,'#f4ecd8');b(2,-16,14,14,'#ffd23e')}
  else if(cosa==='luna'){o(0,-2,15,15,'#fff2c8');o(7,-7,12,12,'#00000055')}
  else if(cosa==='farol'){b(-8,-12,16,22,'#21192b');b(-5,-9,10,16,'#ffd86a');b(-2,-20,4,8,'#21192b');b(-2,10,4,10,'#21192b')}
  else if(cosa==='olla'){o(0,4,18,12,'#3a3448');b(-20,-4,40,5,'#8a8698');for(const a of [-8,2,10])b(a,-18+(a&3),3,10,'#f4f0e8')}
  else if(cosa==='gato'){o(0,4,13,11,'#21192b');o(0,-9,10,9,'#21192b');b(-10,-21,6,8,'#21192b');b(4,-21,6,8,'#21192b');b(-5,-11,3,3,'#ffd23e');b(3,-11,3,3,'#ffd23e')}
  else if(cosa==='pelota'){o(0,0,15,15,'#f4f0e8');for(let k=-10;k<=10;k+=5){b(-9,k,3,2,'#c8443c');b(7,k,3,2,'#c8443c')}}
  else{o(0,8,12,11,'#c8803c');o(0,-4,9,8,'#c8803c');o(0,6,3,3,'#3a2030');b(-2,-24,4,18,'#8a5a34')}
 }
 function libreria(dice){
  const q=de(),c=caso()
  if(q.casoK!==c.k){q.casoK=c.k;q.pistas=1;q.fallos=0}
  const vale=()=>Math.max(8,34-(q.pistas-1)*9-q.fallos*7)
  const texto=dice||'«'+c.pistas.slice(0,q.pistas).join(' ')+'»'
  const elegir=x=>{
   if(x===c.b){const p=pagar('libro',vale());q.libros++;sound('win');save()
    return RONDA.mostrar({titulo:'¡Ese era!',subtitulo:c.quien,texto:'«¡'+x.t+'! Treinta años buscándolo… bueno, desde el martes.»'+cobro(p),volver:null,acciones:[['Que lo disfrute',()=>RONDA.cerrar()]],
     pintar(g){L().caja(g,0,0,640,416,'#3a2a3a');L().busto(g,c.cara,60,110,1);portada(g,x,400,100,2)}})}
   q.fallos++;save()
   const no=x.tema!==c.b.tema&&q.pistas>=1?'Ese es '+TEMAS[x.tema]+'. El mío era '+TEMAS[c.b.tema]+'.':x.color!==c.b.color?'No, no: ese no tiene la tapa '+COLOR[c.b.color]+'.':'Casi, pero el mío tenía '+COSA[c.b.cosa]+' y no '+COSA[x.cosa]+'.'
   libreria('«'+no+'»')
  }
  const acciones=c.estante.map(x=>[x.t,()=>elegir(x)])
  acciones.push(['«¿Qué más recuerda?»',()=>{q.pistas++;save();libreria()},q.pistas>=3])
  RONDA.mostrar({titulo:'¿Qué libro era?',subtitulo:c.quien+' · paga '+vale()+' cacaos',texto,volver:null,acciones,
   pintar(g){L().caja(g,0,0,640,416,'#5a3a2a');L().busto(g,c.cara,8,8,q.fallos?3:0,1);globo(g,texto,112,8,44)
    c.estante.forEach((x,k)=>portada(g,x,20+(k%4)*155,150+Math.floor(k/4)*132,1))
    L().caja(g,0,272,640,8,'#c8965a');L().caja(g,0,404,640,12,'#c8965a')},
   tocar(x,y){if(y<150)return;const k=Math.floor((x-10)/155)+4*(y>=282?1:0);if(c.estante[k])elegir(c.estante[k])},
  })
 }
 function portada(g,x,px,py,k){
  const w=104*k,h=118*k
  L().caja(g,px,py,w,h,'#21192b');L().caja(g,px+3,py+3,w-6,h-6,x.color);L().caja(g,px+3,py+3,10*k,h-6,'#00000040');L().caja(g,px+18*k,py+10*k,w-28*k,3,'#ffe8b0')
  cosaTapa(g,x.cosa,px+w/2+5,py+h*.42)
  envolver(x.t,13).slice(0,3).forEach((l,i)=>L().letra(g,l,px+w/2+5,py+h-38*k+i*14*k,{tam:11*k,lado:'center',max:w-16}))
 }

 // ═════ Galería: cinco cuadros y un criterio
 const EXPOS=[
  {id:'dia',n:'Un día entero',pide:'«Cuélguelos del amanecer a la noche, de izquierda a derecha.»',cuadros:['amanecer','mediodia','tarde','anochecer','noche']},
  {id:'altura',n:'De la orilla al pico',pide:'«De lo más bajo a lo más alto: primero el fondo del mar, al final las estrellas.»',cuadros:['fondo','playa','llano','cerro','nevado']},
  {id:'agua',n:'Como un aguacero',pide:'«Cuente un aguacero: antes, cuando se arma, cuando truena, cuando cae y cuando pasa.»',cuadros:['sol','nubes','rayo','lluvia','arcoiris']},
 ]
 const expo=()=>EXPOS[de().expos%EXPOS.length]
 function lienzoArte(g,id,x,y,w,h){
  const b=(a,d,an,al,col)=>L().caja(g,x+a*w,y+d*h,an*w,al*h,col),o=(a,d,rx,ry,col)=>oval(g,x+a*w,y+d*h,rx*w,ry*h,col)
  L().caja(g,x-4,y-4,w+8,h+8,'#c8922c');L().caja(g,x-2,y-2,w+4,h+4,'#7a5418')
  const cielo={amanecer:'#f4a8a0',mediodia:'#5ac0f4',tarde:'#f4a040',anochecer:'#7a4a8a',noche:'#1a1a3a',fondo:'#123a6a',playa:'#8ad0f0',llano:'#b8e0f4',cerro:'#a8d0f0',nevado:'#2a3a7a',sol:'#5ac0f4',nubes:'#9aa0b8',rayo:'#3a3a58',lluvia:'#6a7490',arcoiris:'#8ad0f0'}[id]
  b(0,0,1,1,cielo)
  if(['amanecer','mediodia','tarde','anochecer','noche'].includes(id)){
   const sol={amanecer:[.18,.7,'#fff0a0'],mediodia:[.5,.18,'#fff8c0'],tarde:[.74,.45,'#ffe070'],anochecer:[.85,.72,'#e8605a'],noche:[.7,.25,'#f4f0e0']}[id]
   o(sol[0],sol[1],.11,.15,sol[2]);if(id==='noche'){o(.75,.22,.09,.12,cielo);for(const [a,d] of [[.15,.2],[.3,.4],[.45,.15],[.9,.5]])b(a,d,.03,.04,'#fff8e0')}
   b(0,.72,1,.28,id==='noche'?'#0c1428':id==='anochecer'?'#3a2a4a':'#3a7a4a');b(.3,.55,.18,.2,'#5a3a2a');b(.34,.6,.1,.08,id==='noche'||id==='anochecer'?'#ffd86a':'#8ab0c8')
  }else if(id==='fondo'){for(const [a,d] of [[.25,.3],[.6,.55],[.75,.25]]){o(a,d,.1,.08,'#ff8a2a');b(a+.08,d-.08,.05,.16,'#ff8a2a')}b(0,.86,1,.14,'#c8b078');for(const a of [.15,.45,.85])b(a,.55,.03,.35,'#3a9a5a')}
  else if(id==='playa'){b(0,.45,1,.25,'#2a78b0');b(0,.7,1,.3,'#f4d890');b(.72,.3,.04,.5,'#8a5a34');o(.74,.3,.17,.1,'#3a9a4a')}
  else if(id==='llano'){b(0,.62,1,.38,'#c8b048');o(.3,.45,.2,.16,'#4a8a3a');b(.28,.55,.04,.2,'#6a4a2a');for(const a of [.55,.68,.8])b(a,.68,.08,.1,'#8a4a34')}
  else if(id==='cerro'){o(.4,1,.55,.6,'#4a8a5a');o(.82,1,.35,.45,'#3a6a4a');for(const [a,d] of [[.3,.62],[.42,.55],[.52,.66]])b(a,d,.08,.1,'#e8744c')}
  else if(id==='nevado'){o(.5,1.05,.55,.75,'#6a7aa0');o(.5,.4,.14,.14,'#f4f8ff');for(const [a,d] of [[.1,.12],[.22,.3],[.8,.16],[.92,.34],[.65,.08]])b(a,d,.03,.05,'#fff8e0')}
  else{b(0,.76,1,.24,id==='sol'?'#c8b048':'#4a6a4a');b(.2,.58,.18,.2,'#e8a070');b(.18,.52,.22,.08,'#b8543a')
   if(id==='sol')o(.72,.2,.13,.18,'#fff0a0')
   else if(id!=='arcoiris')for(const [a,d] of [[.3,.2],[.5,.14],[.7,.24]])o(a,d,.18,.14,id==='nubes'?'#e8e8f0':'#5a5a78')
   if(id==='rayo')for(const [a,d] of [[.56,.3],[.5,.42],[.58,.44],[.52,.56]])b(a,d,.05,.14,'#ffe860')
   if(id==='lluvia')for(let k=0;k<14;k++)b((k*.071+.03)%1,.35+(k%3)*.12,.015,.12,'#c8e8ff')
   if(id==='arcoiris')['#e8403c','#ff8a2a','#ffd23e','#5ac060','#3a88d8','#8a5ac8'].forEach((col,k)=>{g.strokeStyle=col;g.lineWidth=4;g.beginPath();g.arc(x+w*.5,y+h*.78,w*(.44-k*.045),Math.PI,0);g.stroke()})}
 }
 function galeria(nota){
  const q=de(),e=expo()
  if(q.pared.id!==e.id){q.pared={id:e.id,sitios:[null,null,null,null,null],intentos:0}}
  const p=q.pared,sueltos=barajar(e.cuadros,'galeria:'+e.id+':'+q.expos).filter(c=>!p.sitios.includes(c))
  let mano=q.mano&&sueltos.includes(q.mano)?q.mano:null
  const texto=nota||(mano?'Ya lo tiene en la mano. Escoja en qué clavo va.':sueltos.length?e.pide+' Tome un cuadro.':'Los cinco están colgados. ¿Inauguramos?')
  const tomar=c=>{q.mano=c;sound('menu');galeria()},colgar=k=>{if(mano){p.sitios[k]=mano;q.mano=null;sound('puerta')}else if(p.sitios[k]){q.mano=p.sitios[k];p.sitios[k]=null}save();galeria()}
  const inaugurar=()=>{
   const bien=p.sitios.filter((c,i)=>c===e.cuadros[i]).length;p.intentos++
   if(bien<5){save();return galeria(bien>=3?'«Ya casi: '+bien+' están en su sitio. Mírelos con calma.»':'«Uy. Solo '+bien+' en su sitio. El pintor está sudando.»')}
   const paga=pagar('galeria',Math.max(15,50-(p.intentos-1)*10));q.colgada={id:e.id,sitios:[...p.sitios]};q.expos++;q.pared={id:'',sitios:[],intentos:0};sound('win');save()
   RONDA.mostrar({titulo:'¡Inaugurada!',subtitulo:'«'+e.n+'» queda en la pared',texto:'«Así da gusto. Se entiende sin explicarlo, que es lo difícil.»'+cobro(paga),volver:null,acciones:[['A ver la sala',()=>RONDA.cerrar()]],
    pintar(g){L().caja(g,0,0,640,416,'#f0ece4');q.colgada.sitios.forEach((c,i)=>lienzoArte(g,c,20+i*124,130,104,84));L().letra(g,e.n,320,290,{tam:24,lado:'center'});L().busto(g,'musico',272,304,1,1)}})
  }
  const acciones=[...sueltos.map((c,k)=>['Tomar el cuadro '+(k+1),()=>tomar(c),c===mano]),...[0,1,2,3,4].map(k=>[(p.sitios[k]?'Descolgar del ':'Colgar en el ')+'clavo '+(k+1),()=>colgar(k),!mano&&!p.sitios[k]]),['Inaugurar',inaugurar,sueltos.length>0],['Dejarlo para luego',()=>RONDA.cerrar()]]
  RONDA.mostrar({titulo:'Colgar la exposición',subtitulo:'«'+e.n+'»',texto,volver:null,acciones,
   pintar(g){L().caja(g,0,0,640,416,'#f0ece4');L().caja(g,0,200,640,6,'#8a8698')
    p.sitios.forEach((c,i)=>{const x=20+i*124;if(c)lienzoArte(g,c,x,70,104,84);else{L().caja(g,x,70,104,84,'#dcd6cc');L().caja(g,x+49,76,6,6,'#4a4458')}L().letra(g,String(i+1),x+52,186,{tam:18,lado:'center'})})
    L().caja(g,0,206,640,210,'#c8965a');sueltos.forEach((c,i)=>{const x=20+i*124;lienzoArte(g,c,x,252,104,84);if(c===mano){L().caja(g,x-6,344,116,8,'#e8403c')}L().letra(g,String(i+1),x+52,380,{tam:18,lado:'center'})})},
   tocar(x,y){const i=Math.floor((x-14)/124);if(i<0||i>4)return;if(y<200)colgar(i);else if(y>240&&sueltos[i])tomar(sueltos[i])},
  })
 }

 // ═════ El voceador: tres cuentos, uno cierto
 const TIEMPOS=['sequía','lluvia','neblina','brisa','tormenta']
 const MOMENTOS=['la mañana','el mediodía','la tarde','la noche']
 function datosDeHoy(){
  const m=mes(),f=fiestasDe(m),fiesta=f.length?f[0].nombre:'ninguna fiesta grande'
  return {mes:nombreMes(m),fiesta,tiempo:TIEMPOS[sky()]||'brisa'}
 }
 function cuentos(){
  const k='voz:'+hoy(),d=datosDeHoy(),cual=n(k,3)
  const otrasFiestas=[...new Set(Array.from({length:12},(_,i)=>fiestasDe(i+1)[0]?.nombre).filter(x=>x&&x!==d.fiesta))]
  const fiestaFalsa=otrasFiestas[n(k+':f',Math.max(1,otrasFiestas.length))]||'el Carnaval del Callao'
  const mesFalso=nombreMes((mes()+3+n(k+':m',6))%12+1),climaFalso=TIEMPOS[(TIEMPOS.indexOf(d.tiempo)+1+n(k+':c',3))%5]
  const l=[
   {quien:'Señora Ligia',t:['Este mes se celebra '+d.fiesta+'.','Este mes se celebra '+fiestaFalsa+'.']},
   {quien:'El mototaxista',t:['El parte del día dice: '+d.tiempo+' sobre la ciudad.','El parte del día dice: '+climaFalso+' sobre la ciudad.']},
   {quien:'El bedel del liceo',t:['El calendario ya va por '+d.mes+'.','El calendario ya va por '+mesFalso+'.']},
  ]
  return l.map((x,i)=>({quien:x.quien,t:x.t[i===cual?0:1],cierto:i===cual}))
 }
 function voceador(nota){
  const q=de()
  if(q.dia===hoy()&&q.titular){say('1:¡Extra, extra! '+q.titular+'|0:Vuelva el mes que entra, que la noticia de hoy ya voló.','tendero','Voceador Ramón');return}
  const l=cuentos()
  const texto=nota||'«Tres cuentos me llegaron y solo uno es verdad. Pregunte en la plaza, mire la cartelera y tráigame el cierto.»'
  RONDA.mostrar({titulo:'¿Cuál es la noticia?',subtitulo:'Quiosco del casco · '+MOMENTOS[momento()],texto,volver:null,
   acciones:[...l.map(c=>['«'+c.t+'»',()=>{
    if(!c.cierto){q.cuela=(q.cuela||0)+1;sound('menu');save();return voceador('«¡Eso es un cuento! Si lo grito me tiran los periódicos. Mire la cartelera.»')}
    const paga=pagar('voz',Math.max(12,32-(q.cuela||0)*10));q.dia=hoy();q.titular=c.t;q.portadas++;q.cuela=0;sound('win');save()
    RONDA.cerrar();say('1:¡Extra, extra! '+c.t+'|1:Con esa sí vendo.'+cobro(paga),'tendero','Voceador Ramón')}]),['Voy a averiguar',()=>RONDA.cerrar()]],
   pintar(g){L().caja(g,0,0,640,416,'#d8cdb8');L().caja(g,40,30,560,356,'#f4f0e0');L().letra(g,'EL PREGÓN DEL CASCO',320,74,{tam:28,lado:'center',color:'#21192b',borde:null});L().caja(g,60,88,520,4,'#21192b')
    l.forEach((c,i)=>{const y=108+i*90;L().letra(g,c.quien+' dice:',70,y+14,{tam:14,color:'#8a3a3a',borde:null});envolver(c.t,46).slice(0,2).forEach((r,k)=>L().letra(g,r,70,y+38+k*22,{tam:17,color:'#2b2036',borde:null}));L().caja(g,60,y+70,520,2,'#a89c88')})},
  })
 }
 function cartelera(){
  const d=datosDeHoy()
  say('0:CARTELERA DE LA PLAZA. Mes en curso: '+d.mes+'.|0:Fiesta del mes: '+d.fiesta+'.|0:El tiempo de hoy: '+d.tiempo+'.','abuelo','La cartelera')
 }

 // ═════ Café: la mesa de siempre
 const CAFES={guayoyo:'Un guayoyo',negrito:'Un negrito',marron:'Un marrón',conleche:'Un café con leche',tetero:'Un tetero'}
 const PIDE={guayoyo:['«A mí clarito, que se pueda leer el periódico a través.»','«Aguadito y grande, que voy a conversar largo.»'],negrito:['«El mío corto y negro, como la conciencia del árbitro.»','«Fuerte, sin leche: de ese que resucita.»'],marron:['«Ni negro ni blanco: que se quede a medio camino, tirando a oscuro.»','«Con su gotica de leche, sin ahogarlo.»'],conleche:['«Mitad y mitad, como se hacen las cosas justas.»','«Con bastante leche, pero que se note el café.»'],tetero:['«Casi pura leche, con el café de lejitos.»','«Blanquito, que si no, no duermo hasta diciembre.»']}
 const MESA=[
  [['abuelo','Don Teófilo'],['abuela','Doña Carmen'],['tendero','Don Lucho'],'«¿La arepa se abre con cuchillo o con la mano?»',['«Con cuchillo, pero caliente.»','«Con la mano, como manda la prisa.»','«Depende de quién la hizo, y yo no me meto con la cocinera.»']],
  [['ejecutiva','Licenciada Yuly'],['ejecutiva','La contadora Nancy'],['enfermera','La enfermera Paty'],'«¿Se puede decir que el almuerzo fue corto si hubo sobremesa?»',['«Sí: la sobremesa no cuenta.»','«No: cuenta doble.»','«La sobremesa es parte del almuerzo, y el jefe que opine después.»']],
  [['estudiante','Jhonatan'],['turista','Mariana'],['musico','El profe Gil'],'«¿Qué es mejor para estudiar: la plaza o la biblioteca?»',['«La biblioteca, y punto.»','«La plaza, donde pasa la vida.»','«La biblioteca para leer y la plaza para entender lo leído.»']],
  [['musico','Maestro Nicanor'],['artesana','La cantora Yesi'],['abuelo','Don Teófilo'],'«¿El joropo se baila mejor que la gaita, o qué?»',['«El joropo, sin discusión.»','«La gaita, y lo digo cantando.»','«Cada uno en su fiesta: yo bailo lo que suene.»']],
 ]
 function mesa(){
  const q=de(),mo=momento(),t=MESA[mo],gente=t.slice(0,3),k='cafe:'+hoy()+':'+mo
  const ids=Object.keys(CAFES),pedidos=gente.map((_,i)=>ids[n(k+':'+i,5)])
  let paso=0,aciertos=0
  const fiel=q.cafes>=2?'«¡Llegó {el de los cafés|la de los cafés}! Siéntese, que aquí no se le cobra el cuento.» ':''
  const fin=r=>{
   const bien=r===2,paga=pagar('cafe',10+aciertos*6+(bien?8:0));q.cafes++;sound('win');save()
   RONDA.mostrar({titulo:'La mesa de siempre',subtitulo:aciertos+' de 3 cafés en su sitio',texto:(bien?'«¡Eso es hablar sin pelearse con nadie!»':'«Uy, se armó. ¡Muchacho, otra ronda para calmarlos!»')+cobro(paga),volver:null,acciones:[['Levantarse',()=>RONDA.cerrar()]],
    pintar(g){fondoMesa(g,gente,bien?[1,1,1]:[3,3,0])}})
  }
  const debate=()=>RONDA.mostrar({titulo:'La discusión de '+MOMENTOS[mo],subtitulo:'Le piden su voto',texto:t[3],volver:null,acciones:t[4].map((r,i)=>[r,()=>fin(i)]),pintar(g){fondoMesa(g,gente,[0,0,0]);globo(g,t[3],60,250,46)}})
  const turno=nota=>{
   const [cara,nom]=gente[paso],ped=pedidos[paso],frase=PIDE[ped][n(k+':f:'+paso,2)]
   RONDA.mostrar({titulo:'La mesa de siempre',subtitulo:nom+' pide',texto:(paso===0?fiel:'')+(nota?nota+' ':'')+frase,volver:null,
    acciones:ids.map(c=>[CAFES[c],()=>{const ok=c===ped;if(ok)aciertos++;sound('menu');const dijo=ok?'«Ese mismo.»':'«Yo no pedí eso… pero me lo tomo.»';paso++;if(paso<3)turno(dijo);else debate()}]),
    pintar(g){fondoMesa(g,gente,[0,1,2].map(i=>i===paso?0:1),paso);globo(g,frase,60,250,46)}})
  }
  turno()
 }
 function fondoMesa(g,gente,gestos,habla){
  L().caja(g,0,0,640,416,'#8a5a4a');L().caja(g,0,0,640,230,'#e8d8b8')
  gente.forEach(([cara,nom],i)=>{const x=40+i*200;if(i===habla)L().caja(g,x-6,30,172,172,'#e8a83c');L().caja(g,x,36,160,160,'#6a4a3a');L().busto(g,cara,x-16,20,gestos[i]);L().letra(g,nom,x+80,220,{tam:14,lado:'center',max:180})})
  oval(g,320,384,300,40,'#f0ece8');for(const x of [180,320,460]){oval(g,x,378,28,12,'#fff8f0');oval(g,x,375,20,8,'#7a4424')}
 }

 // ═════ Oficina: ordenar la cola
 const COLA=[
  {quien:'Doña Eulalia, 78 años, con bastón',cara:'abuela',pri:true,asunto:'Vengo a pagar el recibo.',taq:1},
  {quien:'Señora con barriga de ocho meses',cara:'criandera',pri:true,asunto:'Se me venció el carnet.',taq:2},
  {quien:'Papá con un bebé en brazos',cara:'tendero',pri:true,asunto:'Me cobraron dos veces y quiero protestar.',taq:3},
  {quien:'Estudiante con la carpeta',cara:'estudiante',asunto:'Necesito sacar el carnet estudiantil.',taq:2},
  {quien:'Señor de corbata, apuradísimo',cara:'turista',asunto:'Yo solo voy a pagar y me voy, ¿sí?',taq:1},
  {quien:'Motorizado con casco puesto',cara:'motorizado',asunto:'El pago salió con otro nombre. Un reclamo.',taq:3},
  {quien:'Doña Rosa, 81, que ya vino ayer',cara:'abuela',pri:true,asunto:'Ayer me cobraron de más y no me voy sin mi vuelto.',taq:3},
  {quien:'Muchacha con la foto en la mano',cara:'ejecutiva',asunto:'Traigo la foto para el carnet.',taq:2},
 ]
 const TAQ=['','Pagos','Carnet','Reclamos']
 function colaDeHoy(){
  const k='cola:'+hoy(),todos=barajar(COLA,k),pri=todos.filter(p=>p.pri).slice(0,2),resto=todos.filter(p=>!p.pri).slice(0,3)
  return barajar([...pri,...resto],k+':turno').map((p,i)=>({...p,turno:12+i}))
 }
 function oficina(){
  const cola=colaDeHoy(),q=de()
  let quedan=[...cola],fallos=0,elegido=null,nota='Primero abuelos, embarazadas y gente con niños. Después, por número de turno. Y cada quien a su taquilla.'
  const toca=()=>[...quedan].sort((a,b)=>(b.pri?1:0)-(a.pri?1:0)||a.turno-b.turno)[0]
  const pintar=g=>{L().caja(g,0,0,640,416,'#c8d4dc');L().caja(g,0,0,640,40,'#3a5a7a');L().letra(g,'PRIMERO: ABUELOS, EMBARAZADAS Y NIÑOS · LUEGO EL TURNO',320,26,{tam:14,lado:'center'})
   quedan.forEach((p,i)=>{const x=10+i*126;L().caja(g,x,70,118,190,p===elegido?'#ffd86a':'#f4f0e8');L().busto(g,p.cara,x+11,76,fallos?3:0,1);L().letra(g,'Turno '+p.turno,x+59,192,{tam:14,lado:'center',color:'#2b2036',borde:null});envolver(p.quien,13).slice(0,4).forEach((r,k)=>L().letra(g,r,x+59,210+k*15,{tam:11,lado:'center',color:'#5a3a4a',borde:null}))})
   if(elegido)globo(g,'«'+elegido.asunto+'»',60,290,46)}
  const fin=()=>{const paga=pagar('oficina',Math.max(10,40-fallos*8));q.colas++;sound('win');save()
   RONDA.mostrar({titulo:'¡Cola despachada!',subtitulo:fallos?fallos+(fallos===1?' reclamo':' reclamos'):'Ni un solo reclamo',texto:(fallos?'«Quedamos vivos, que ya es bastante.»':'«¡Ni en diciembre había visto esto! El almuerzo lo pago yo.»')+cobro(paga),volver:null,acciones:[['A la orden',()=>RONDA.cerrar()]],pintar(g){L().caja(g,0,0,640,416,'#c8d4dc');L().busto(g,'ejecutiva',224,100,1)}})}
  const pantalla=()=>{
   if(!quedan.length)return fin()
   const acciones=elegido?[1,2,3].map(t=>['Taquilla '+t+': '+TAQ[t],()=>{
     if(t!==elegido.taq){fallos++;sound('menu');nota='«¡Aquí no es! Me mandaron a otra cola.» Piense en lo que pidió.'}
     else{quedan=quedan.filter(p=>p!==elegido);sound('menu');nota='Pasó. ¿Quién sigue?';elegido=null}
     pantalla()}]):quedan.map(p=>['Turno '+p.turno+': '+p.quien,()=>{
     if(p!==toca()){fallos++;sound('menu');nota=toca().pri&&!p.pri?'«¡Epa! ¿Y la preferencia? Hay quien no puede estar parado.»':'«¡Se está coleando! El turno es el turno.»'}
     else{elegido=p;nota='«'+p.asunto+'» ¿A qué taquilla va?'}
     pantalla()}])
   RONDA.mostrar({titulo:'La cola de la mañana',subtitulo:quedan.length+' en espera',texto:nota,volver:null,acciones:[...acciones,['Salir de la cola',()=>RONDA.cerrar()]],pintar,
    tocar(x,y){if(elegido||y<70||y>260)return;const p=quedan[Math.floor((x-10)/126)];if(p)acciones[quedan.indexOf(p)][1]()}})
  }
  pantalla()
 }

 // ═════ Pasaje: el escribiente y las cartas
 const CARTAS=[
  {para:'la novia que se fue a Maracaibo',cara:'estudiante',cliente:'Yorman',pide:'«Es pa mi novia. Que se note que la extraño, pero sin llorar.»',tono:0},
  {para:'el jefe, para pedir un permiso',cara:'enfermera',cliente:'Yajaira',pide:'«Necesito el viernes libre. Con respeto, que el hombre es delicado.»',tono:1},
  {para:'la abuela en el pueblo',cara:'andina',cliente:'Don Cipriano',pide:'«Pa mi mamá grande, que está en el páramo. Cariñosa y que se entienda clarito.»',tono:2},
  {para:'el compadre que no paga',cara:'tendero',cliente:'Don Goyo',pide:'«Mi compadre me debe desde Semana Santa. Cóbrele sin perder el compadre.»',tono:3},
 ]
 const FRASES=[
  [['Mi cielo:','Estimado señor:','Bendición, abuela:','Compadre querido:']],
  [['Desde que te fuiste, hasta el café sabe a poquito.','Me permito solicitar el día viernes, con reposición de horas.','Aquí estamos bien; el gato engordó y la mata de mango cargó.','Me acordé de usted… y de aquello que quedó pendiente desde abril.']],
  [['Te abrazo fuerte y te espero en diciembre.','Quedo atenta a su respuesta. Atentamente.','La quiere y le pide la bendición, su muchacho.','Cuando pueda, pase por la casa: hay café y cuentas claras.']],
 ]
 function cartas(){
  const q=de(),c=CARTAS[n('carta:'+hoy()+':'+q.cartas,4)],elegidas=[]
  const rotulos=['El saludo','El meollo','La despedida']
  const paso=()=>{
   const i=elegidas.length
   if(i===3){
    const malas=elegidas.map((t,k)=>t===c.tono?null:rotulos[k].toLowerCase()).filter(Boolean)
    const carta=elegidas.map((t,k)=>FRASES[k][0][t]).join(' ')
    if(malas.length){sound('menu');return RONDA.mostrar({titulo:'Don Ulises relee',subtitulo:c.cliente,texto:'«'+carta+'» — «¡Ay, no! Revíseme '+malas.join(' y ')+': eso no es para '+c.para+'.»',volver:null,acciones:[['Romper y empezar otra',()=>{elegidas.length=0;paso()}],['Dejarlo',()=>RONDA.cerrar()]],pintar:g=>papel(g,elegidas,c,3)})}
    const paga=pagar('carta',26);q.cartas++;sound('win');save()
    return RONDA.mostrar({titulo:'Carta sellada',subtitulo:'Para '+c.para,texto:'«'+carta+'» — «Así mismo lo quería decir y no me salía.»'+cobro(paga),volver:null,acciones:[['Que llegue bien',()=>RONDA.cerrar()]],pintar:g=>papel(g,elegidas,c,1)})
   }
   const orden=barajar([0,1,2,3],'carta:'+hoy()+':'+q.cartas+':'+i)
   RONDA.mostrar({titulo:rotulos[i],subtitulo:c.cliente+' dicta · para '+c.para,texto:c.pide,volver:null,acciones:[...orden.map(t=>[FRASES[i][0][t],()=>{elegidas.push(t);sound('menu');paso()}]),['Dejarlo',()=>RONDA.cerrar()]],pintar:g=>papel(g,elegidas,c,0)})
  }
  paso()
 }
 function papel(g,elegidas,c,gesto){
  L().caja(g,0,0,640,416,'#8a5a34');L().caja(g,170,20,450,376,'#f8f0d8')
  for(let y=70;y<380;y+=28)L().caja(g,190,y,410,2,'#d8c8a8')
  L().busto(g,c.cara,8,60,gesto,1);L().letra(g,c.cliente,58,180,{tam:14,lado:'center'})
  let y=64;elegidas.forEach((t,k)=>{envolver(FRASES[k][0][t],36).forEach(r=>{L().letra(g,r,196,y,{tam:16,color:'#3a2a6a',borde:null});y+=28});y+=28})
 }

 // ═════ La calle comercial: armar el tarantín de la buhonera según cómo esté el cielo
 const MERCANCIA=['Paraguas','Gorras','Agua fría','Bolsas plásticas','Abanicos','Medias gruesas','Papagayos','Linternas','Bufandas','Termo de café']
 const CALLE=[[1,2,4],[0,3,7],[5,8,9],[6,1,2],[0,7,3]] // sequía, lluvia, neblina, brisa, tormenta
 function tarantin(){
  const q=de(),cielo=sky(),bien=CALLE[cielo]||CALLE[3],k='calle:'+hoy()+':'+cielo
  const otros=barajar(MERCANCIA.map((_,i)=>i).filter(i=>!bien.includes(i)),k).slice(0,3),caja=barajar([...bien,...otros],k+':caja')
  let mesa=[]
  const pintar=g=>{L().caja(g,0,0,640,416,'#c8d4dc');L().caja(g,0,230,640,186,'#8a5a34');L().busto(g,'artesana',16,30,0,1);globo(g,'Mire ese cielo y ponga adelante tres cosas que la gente vaya a pedir.',150,50,40)
   for(let i=0;i<3;i++){const x=60+i*190;L().caja(g,x,250,150,110,'#f4ecd8');L().letra(g,mesa[i]===undefined?'(vacío)':MERCANCIA[mesa[i]],x+75,310,{tam:14,lado:'center',color:'#2b2036',borde:null,max:140})}}
  const paso=nota=>RONDA.mostrar({titulo:'El tarantín de Yubirí',subtitulo:'Cielo de hoy: '+TIEMPOS[cielo],texto:nota||'«Ayúdeme, mi reina, mi rey: ¿qué saco hoy? Tres cosas, que la mesa es chiquita.»',volver:null,pintar,
   acciones:[...caja.map(i=>[MERCANCIA[i],()=>{
    mesa.push(i);sound('menu');if(mesa.length<3)return paso('En la mesa: '+mesa.map(x=>MERCANCIA[x]).join(', ')+'.')
    const van=mesa.filter(x=>bien.includes(x)).length
    if(van<3){mesa=[];return paso('«Con ese cielo solo '+(van===1?'una cosa se vende':van+' cosas se venden')+'. Recoja y arme otra vez.»')}
    const p=pagar('calle',22);q.ventas++;save();sound('win')
    RONDA.mostrar({titulo:'¡Se lo quitan de las manos!',subtitulo:'Tarantín armado',texto:'«¡Vendí hasta la mesa! Usted nació en Sabana Grande.»'+cobro(p),volver:null,acciones:[['A la orden',()=>RONDA.cerrar()]],pintar})},mesa.includes(i)]),['Dejarlo',()=>RONDA.cerrar()]]})
  paso()
 }

 // ═════ La gente, según la zona y la hora
 const G=(x,y,id,nombre,dice,extra)=>({x,y,id,nombre,dice,...extra})
 const GENTE={
  [CASCO]:[
   [G(10,15,'abuelo','Don Abundio','0:A esta hora la plaza es de los que no tenemos apuro.'),G(16,15,'abuela','Doña Chepa','1:Le echo maíz a las palomas y ellas me echan cuentos.'),G(17,8,'turista','Visitante','1:Busco la casa natal y ya van tres que me mandan a la iglesia.')],
   [G(14,10,'estudiante','Liceísta','1:Salimos temprano. O nos salimos temprano, depende de quién pregunte.'),G(10,15,'abuelo','Don Abundio','0:El mediodía se pasa debajo del apamate, mijo.'),G(18,9,'ejecutiva','Guía del casco','0:Mire los aleros: hacían sombra antes de que existiera el aire acondicionado.')],
   [G(10,15,'abuelo','Don Abundio','1:Dominó a las cinco. Si no llego, búsquenme.'),G(16,12,'nino','Chamito','1:¡Las palomas me ganaron otra vez!'),G(15,9,'abuela','Doña Chepa','0:La campana de la tarde suena y todo el mundo se acuerda del mandado.'),G(19,15,'cocinera','La de las conservas','1:Coco y guayaba, chamo. Endulce la caminata.')],
   [G(14,10,'musico','El del cuatro','1:De noche la plaza suena mejor: hay eco y no hay cornetas.'),G(8,9,'ejecutiva','Vecina','0:Los faroles los prenden tarde, pero los prenden.')],
  ],
  [AVENIDA]:[
   [G(5,9,'ejecutiva','Oficinista apurada','3:Voy tarde. El ascensor, el tráfico y el café conspiran.'),G(18,9,'ejecutiva','Cajera del banco','0:Hoy la cola le da la vuelta a la cuadra.'),G(12,16,'tendero','Vendedor de lentes','1:¡Lentes, lentes! Pa ver el sueldo más grande.'),G(14,15,'motorizado','Mototaxista','1:¿Pa dónde, jefe? Por la avenida llego volando y sin volar.')],
   [G(6,9,'ejecutiva','Oficinista','1:Hora de almuerzo: se oye el ruido de cuarenta viandas.'),G(17,16,'estudiante','Universitaria','0:Aquí se sacan copias como si el papel fuera gratis.'),G(20,9,'tendero','Heladero','1:¡Barquillas! Que con este sol se piensan derretidas.'),G(26,16,'cocinera','La de los perros','1:Con todo y papitas. Con todo es con TODO.')],
   [G(11,9,'turista','Turista','1:Las torres reflejan el cerro. ¡Le tomé foto a las dos cosas!'),G(5,16,'estudiante','Muchacho de gorra','1:Cambur que no, mano: los zapatos se miran primero.'),G(24,9,'ejecutiva','Secretaria','3:Se me quedó la cartera. Otra vez.')],
   [G(6,9,'llanero','Vigilante','0:De noche la avenida descansa. Yo no.'),G(14,15,'musico','Saxofonista','1:Toco en el paso peatonal. Los carros aplauden con las luces.')],
  ],
  [CERRO]:[
   [G(8,23,'abuela','Doña Yuraima','0:A las seis se lava, a las ocho se tiende y a las diez llueve.'),G(15,10,'tendero','El bodeguero','1:Fiado no. Bueno… a la comadre sí.'),G(14,29,'estudiante','Muchacha con bolso','0:Ciento ochenta escalones hasta la parada. Los tengo contados.'),G(10,17,'motorizado','Mototaxista','1:Hasta aquí sube la moto. De aquí pa arriba, piernas y fe.')],
   [G(9,16,'cocinera','Señora de las caraotas','1:¿Huele? Caraotas en leña. Venga con plato.'),G(9,6,'nino','Chamo','1:Desde aquí se ve mi escuela. Ojalá ella no me vea.'),G(23,16,'tendero','El barbero','1:Corte bajito, barba y chisme: todo por el mismo precio.'),G(4,22,'criandera','Vecina de la 14','0:Mi casa empezó con un cuarto. Cada hijo le puso su piso.')],
   [G(24,29,'nino','Jeison','1:¡Metra! Pepa y palmo, y se la gana el que sabe.'),G(13,6,'nina','Dayana','1:Desde el mirador vuelan los papagayos más altos.'),G(22,6,'beisbolista','El Gato','1:El aro es de cabilla, pero la cesta vale igual. La caimanera, el domingo.'),G(5,6,'abuelo','Don Chucho','0:El Ávila se pone morado a esta hora. Mire y no hable.'),G(18,16,'artesana','La del mural','1:La guacamaya la pintamos entre treinta. Por eso tiene tantas plumas.')],
   [G(5,6,'abuelo','Don Chucho','0:De noche, toda Caracas prendida. Esa es mi televisión.'),G(18,17,'musico','El salsero','1:Una bocina, dos vecinos y ya es rumba.'),G(21,23,'abuela','Doña Yuraima','0:Le prendo su velita a la Virgen para que nadie se resbale en la escalera.')],
  ],
 }
 function vecinos(l){
  const mo=momento()
  if(GENTE[l.id]){
   const r=[...GENTE[l.id][mo]]
   if(l.id===CASCO){
    r.push(G(5,12,'tendero','Voceador Ramón','1:¡Extra! Bueno, casi: ayúdeme a escoger.'))
    r.push(G(25,9,'abuelo','Don Ulises','1:Escribo cartas, dedicatorias y disculpas. Las disculpas son más caras.'))
    const c=cuentos()
    r.push(G(12,9,'abuela','Señora Ligia','1:'+c[0].t+' Me lo dijo mi prima.'),G(21,14,'motorizado','El mototaxista','0:'+c[1].t),G(5,19,'tendero','El bedel del liceo','0:'+c[2].t))
   }
   if(l.id===CERRO)r.push(senora())
   if(l.id===AVENIDA&&mo<3)r.push(G(20,16,'artesana','Buhonera Yubirí','1:Según el cielo, sube el paraguas. ¿Me ayuda a armar la mesa?'))
   return r
  }
  if(l.id===CAFE){const m=MESA[mo];return [G(12,4,m[0][0],m[0][1],'1:Siéntese en la mesa y pregunte qué tomamos.'),G(15,4,m[1][0],m[1][1],'0:En esta mesa se arregla el país antes del segundo sorbo.'),G(13,3,m[2][0],m[2][1],'1:Aquí cada quien tiene su silla y su manía.')]}
  return []
 }

 // ═════ El cerro: subirle la bolsa a la señora Carmen antes de que se derrita el helado. Cuatro terrazas, dos escaleras en casi todas,
 // y cada mes ella espera en otra punta del mirador: hay que escoger por dónde subir.
 const MIRADOR=[[3,6],[27,6],[12,6]],ABAJO=[16,29]
 const meta=()=>MIRADOR[n('mandado:'+hoy(),3)]
 const rutas={}
 function pasosHasta([x1,y1]){
  const k=x1+','+y1;if(rutas[k])return rutas[k]
  const g=LUGARES[CERRO].rejilla,visto=new Set([ABAJO.join()]),q=[[...ABAJO,0]]
  for(const [x,y,d] of q){if(Math.abs(x-x1)+Math.abs(y-y1)<=1)return rutas[k]=d
   for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const c=(x+a)+','+(y+b);if(!visto.has(c)&&'.+e'.includes(g[y+b]?.[x+a]||'#')){visto.add(c);q.push([x+a,y+b,d+1])}}}
  return rutas[k]=60
 }
 const cargando=()=>{const b=s.f8?.centro?.bolsa;return b&&b.dia===hoy()?b:null}
 function senora(){
  const b=cargando(),[x,y]=b?meta():ABAJO
  return {...G(x,y,'criandera','Señora Carmen',b?'1:¡Aquí arriba, mi amor!':'0:Cuatro terrazas con la compra. Y dicen que caminar es gratis.'),pasea:false}
 }
 function mandado(){
  const q=de(),b=cargando(),quien='Señora Carmen'
  if(!b){
   if(q.pagado.mandado===hoy())return say('1:Ya la compra está guardada. El helado también, pero en mi barriga.','criandera',quien)
   const lado=['al lado de los bancos','junto a la canchita','frente a la bodeguita'][MIRADOR.indexOf(meta())]
   say('0:Llevo la compra del mes, y un helado que no perdona.|1:Yo subo por casa de la comadre. ¿Me la lleva hasta el mirador, '+lado+'?','criandera',quien)
   dialogue.luego=()=>MENU.abrir('La bolsa de la señora Carmen',[{n:'Subirle la bolsa',f(){q.bolsa={dia:hoy(),pasos:0,tope:pasosHasta(meta())+9};poblar();save();avisar('Escoja bien las escaleras: el helado aguanta '+q.bolsa.tope+' pasos.')}},{n:'Ahora no'}])
   return
  }
  const bien=b.pasos<=b.tope;q.bolsa=null;q.mandados++
  const c=pagar('mandado',bien?14:6);sound(bien?'win':'menu');poblar();save()
  say(bien?'1:¡Todavía está duro! Usted sube como quien nació en un cerro.|1:Tome, para que se refresque.'+cobro(c):'0:Bueno… el helado llegó hecho chicha. Pero llegó.|1:La próxima, no me agarre por la escalera larga.'+cobro(c),'criandera',quien)
 }
 function pisar(x,y){const b=cargando();if(b&&s.lugar===CERRO&&++b.pasos===b.tope+1)avisar('El helado ya gotea.')}
 function llegar(l){const q=s.f8?.centro;if(q?.bolsa&&l.id!==CERRO){q.bolsa=null;avisar('Le devolvió la bolsa a la señora Carmen.')}}
 function bolsa(){
  const b=cargando();if(!b||mode!=='world')return []
  const m=mio(),lado=s.dir===1?-1:1
  return [{y:m.y+(s.dir===3?-1:1),dibuja(){const x=Math.round(m.x+lado*11),y=Math.round(m.y-3),f=b.tope-b.pasos
   box(x-6,y-13,13,14,'#21192b');box(x-5,y-12,11,12,'#f4ecd8');box(x-5,y-8,11,3,'#3a9a5c');box(x-3,y-16,2,4,'#21192b');box(x+2,y-16,2,4,'#21192b');box(x-2,y-17,2,5,'#d8a860');box(x+2,y-15,3,4,f<0?'#ffb0c8':'#ff6a9a')
   if(f<0&&!motion.matches&&Math.floor(now()/300)%2)box(x+3,y+1,2,3,'#ffb0c8')
   L().letra(ctx,f<0?'¡gotea!':f+'',Math.round(m.x),Math.round(m.y)-48,{tam:13,lado:'center',color:f<6?'#ff9fb0':'#fff2d6'})}}]
 }

 // ═════ Entradas desde Caracas, cosas con las que se actúa y lo que se ve cambiado
 function poste(X,Y,t,col){box(X-2,Y-30,5,30,'#3a2c44');const w=t.length*7+14;box(X-w/2-2,Y-50,w+4,22,'#21192b');box(X-w/2,Y-48,w,18,col);L().letra(ctx,t,X,Y-35,{tam:11,lado:'center',borde:null});oval(ctx,X,Y+1,12,4,'#1a113060')}
 const entrada=(k,x,y,rotulo,letrero,col,a,titulo)=>({k,en:l=>l.id==='caracas',fijo:()=>[x,y],ancho:1,hoja:'sitios',n:()=>rotulo,dibuja:(X,Y)=>poste(X,Y,letrero,col),usar:()=>FASE8.pasar(a,null,titulo)})
 function cosas(l){
  const c=(x,y,nombre,usar)=>({tipo:'sitio',x,y,n:nombre,o:{usar},lejos:1})
  if(l.id===CASCO)return [c(3,17,'Leer la cartelera',cartelera),c(25,10,'La mesa del escribiente',cartas)]
  if(l.id===CAFE)return [c(13,4,'Sentarse en la mesa de siempre',mesa)]
  return []
 }
 const HABLAR={'Don Aurelio':[LIBRERIA,()=>libreria()],'Curadora Inés':[GALERIA,()=>galeria()],'Voceador Ramón':[CASCO,()=>voceador()],'Don Ulises':[CASCO,cartas],'Licenciada Marta':[OFICINA,oficina],'Mesonero Fausto':[CAFE,mesa],'Buhonera Yubirí':[AVENIDA,tarantin],'Señora Carmen':[CERRO,mandado]}
 function hablar(v){
  const h=v?.g&&HABLAR[v.g.nombre];if(!h||plano().id!==h[0])return false
  h[1]();return true
 }
 function llama(v){
  const h=v?.g&&HABLAR[v.g.nombre];if(!h||plano().id!==h[0])return null
  const k={[LIBRERIA]:'libro',[GALERIA]:'galeria',[OFICINA]:'oficina',[CAFE]:'cafe'}[h[0]]||(v.g.nombre==='Don Ulises'?'carta':v.g.nombre==='Buhonera Yubirí'?'calle':v.g.nombre==='Señora Carmen'?'mandado':'voz')
  return de().pagado[k]===hoy()?null:'#ff9fb0'
 }
 // La exposición que usted colgó se queda en la pared de la galería.
 function pared(l){
  if(l.id!==GALERIA)return
  const c=de().colgada;if(!c.id)return
  c.sitios.forEach((id,i)=>lienzoArte(ctx,id,(2+i*3)*T+10,18,44,32))
 }
 // El titular del día, colgado junto al quiosco.
 function figuras(l){
  if(l.id===CERRO)return bolsa()
  if(l.id!==CASCO)return []
  const q=de();if(q.dia!==hoy()||!q.titular)return []
  return [{y:14*T+8,dibuja(){const r=envolver(q.titular,22).slice(0,3),x=2*T,y=13*T+14;box(x-2,y-2,168,r.length*15+26,'#21192b');box(x,y,164,r.length*15+22,'#f4f0e0');L().letra(ctx,'¡EXTRA!',x+82,y+15,{tam:13,lado:'center',color:'#c8443c',borde:null});r.forEach((t,k)=>L().letra(ctx,t,x+82,y+31+k*15,{tam:11,lado:'center',color:'#21192b',borde:null}))}}]
 }

 FASE8.modulo({id:ID,
  nuevo:()=>({pagado:{},libros:0,casoK:'',pistas:1,fallos:0,expos:0,pared:{id:'',sitios:[],intentos:0},mano:'',colgada:{id:'',sitios:[]},dia:-1,titular:'',portadas:0,cuela:0,cafes:0,colas:0,cartas:0,ventas:0,mandados:0,bolsa:null}),
  objetos:[entrada('casco',12,21,'Caminar al casco histórico','CASCO','#7a3a2c',CASCO,'El casco histórico'),entrada('avenida',44,21,'Caminar a las avenidas','AVENIDAS','#2458a0',AVENIDA,'Las avenidas')],
  vecinos,hablar,llama,cosas,cielo:pared,figuras,pisar,llegar,
  noticias(){const q=de();return q.dia===hoy()&&q.titular?['En el casco vocean: '+q.titular]:[]},
  diario:()=>[{n:'El centro, a pie',cara:'tendero',si:()=>{const q=de();return q.libros+q.expos+q.portadas+q.cafes+q.colas+q.cartas+q.ventas+(q.mandados||0)>0},
   cuenta(){const q=de();return [[q.libros,'libro','s'],[q.expos,'exposici','ones','ón'],[q.portadas,'titular','es'],[q.cafes,'mesa','s'],[q.colas,'cola','s'],[q.cartas,'carta','s'],[q.ventas,'tarant','ines','ín'],[q.mandados,'mandado','s']].filter(([n])=>n).map(([n,a,mu,uno=''])=>n+' '+a+(n===1?uno:mu)).join(', ')+'.'},
   dice:()=>{const q=de();return q.libros&&q.expos&&q.portadas&&q.cafes&&q.colas&&q.cartas&&q.ventas?'Del alero a la platabanda, ya no hay esquina del centro que no le salude.':'Caracas se entiende caminándola: del casco a las avenidas y de ahí, escalera arriba, al cerro.'}}],
  final(){const q=de(),r=[]
   if(q.expos>0)r.push({orden:62,quien:'La Galería Orinoco',texto:'La exposición que usted colgó sigue en pie, y el pintor Baudilio ya no suda: firma autógrafos.',lugar:GALERIA,x:9,y:5,gente:['ejecutiva','musico'],hora:5,pueblo:'caracas'})
   if(q.cafes>1)r.push({orden:63,quien:'La mesa de siempre',texto:'En el Café La Esquina hay una silla más en la mesa de siempre, y nadie se atreve a ocuparla: es la suya.',lugar:CAFE,x:13,y:6,gente:['abuelo','abuela'],hora:7,pueblo:'caracas'})
   return r},
 })
 return {MIRADOR,meta,mandado,pasosHasta,MERCANCIA,CALLE,tarantin,LIBROS,EXPOS,COLA,CARTAS,FRASES,MESA,CAFES,PIDE,caso,libreria,galeria,expo,cuentos,voceador,cartelera,mesa,oficina,colaDeHoy,cartas,vecinos,momento,datosDeHoy}
})()
