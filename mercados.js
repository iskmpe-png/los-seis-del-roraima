'use strict';
// Fase 08 · Mercados populares grandes (propuesta 11): Quinta Crespo (Caracas), Las Pulgas (Maracaibo) y Terepaima (Lara).
// La planta, los toldos y la gente los pinta arte/lugares/_f8-mercados-comun.mjs; aquí están el género, los precios que
// cambian cada jornada, mirar-tocar-oler, el regateo, la libreta de precios, lo que llega un mes concreto y los encargos.
const MERCADOS=(()=>{
 const ID='mercados'
 const COLS=[2,8,17,23],FILAS=[4,8,12,16]
 // Sentidos: lo que se puede hacer con cada clase de género y lo que se nota según esté (de peor a mejor).
 const SENTIDOS={
  pez:[['Mirarle el ojo',['Ojo hundido y blanco, como con sueño.','Ojo opaco y la piel sin brillo.','Ojo normalito, escamas regulares.','Ojo claro y escamas que brillan.','Ojo saltón y negro: parece que va a contestar.']],
   ['Apretar la carne',['El dedo se queda marcado.','Cede blandita y vuelve a medias.','Ni dura ni floja.','Vuelve enseguida al apretar.','Firme como recién sacado del agua.']],
   ['Olerlo',['Huele desde el otro pasillo.','Huele fuerte, a nevera apagada.','Huele a pescado, sin más.','Huele a mar, suavecito.','Huele a brisa de madrugada.']]],
  carne:[['Mirar el color',['Gris por los bordes.','Oscura y reseca arriba.','Color corriente.','Roja y con la grasa blanca.','Roja viva, recién cortada.']],
   ['Tocarla',['Pegajosa. Mejor lavarse la mano.','Algo babosa.','Se siente pasable.','Seca y firme.','Firme y fría, como debe.']],
   ['Olerla',['Agria.','Huele a encierro.','No dice nada.','Huele limpia.','Huele a carne de hoy, punto.']]],
  queso:[['Mirar la tapa',['Amarilla y cuarteada.','Con los bordes secos.','Pareja, sin gracia.','Blanca y húmeda.','Blanca, brillante y sudando frío.']],
   ['Pellizcarlo',['Se desmorona seco.','Duro como suela.','Aguanta.','Suave y elástico.','Se estira: queso de hoy.']],
   ['Pedir la prueba',['Pica de viejo.','Está salado de más.','Cumple.','Sabroso y fresco.','Uno cierra los ojos. Uff.']]],
  seco:[['Mirar el color',['Color apagado, con polvillo.','Algo pálido.','Normal.','Color vivo.','Color encendido, de cosecha nueva.']],
   ['Coger un puñado',['Hecho polvo y con palitos.','Muchos granos rotos.','Regular.','Entero y limpio.','Entero, pesado y sin una basurita.']],
   ['Olerlo',['No huele a nada.','Huele a gaveta.','Huele poco.','Huele bien.','Uno estornuda de puro bueno.']]],
  flor:[['Mirar los pétalos',['Pétalos caídos en el balde.','Bordes marrones.','Abiertas del todo, ya de ayer.','Frescas y derechas.','Medio cerradas, con gotas todavía.']],
   ['Tocar el tallo',['Tallo aguado.','Tallo blando.','Tallo aguantando.','Tallo firme.','Tallo que cruje de fresco.']],
   ['Oler el ramo',['Huele a agua de florero vieja.','Casi no huele.','Huele apenas.','Huele rico.','Perfuma el pasillo entero.']]],
  obra:[['Mirar el acabado',['Torcido y con pintura corrida.','Con rebabas.','Pasable, de turista.','Bien terminado.','Cada detalle en su sitio: mano de maestro.']],
   ['Probar el peso',['Liviano como de mentira.','Desbalanceado.','Regular.','Sólido.','Pesa justo lo que debe.']],
   ['Hacerlo sonar',['Suena a roto.','Suena sordo.','Suena corriente.','Suena limpio.','Suena como campana.']]],
  tela:[['Mirar la costura',['Hilos sueltos por todos lados.','Una manga más larga que otra.','Costura sencilla.','Costura doble y pareja.','Costura que aguanta tres generaciones.']],
   ['Frotar la tela',['Raspa como saco.','Tiesa de apresto.','Normalita.','Suave.','Fresca y suave, da gusto.']],
   ['Mirarla al sol',['Se transparenta el mercado.','El color destiñe en el dedo.','Color aceptable.','Color firme.','El color no lo tumba ni el lavadero.']]],
 }
 const PRUEBA_FRUTA=[['Mirar la concha',['Verde pareja: le faltan días.','Pintona, con sus parches de color.','Color completo, sin un golpe.','Manchas oscuras y arrugas.']],
  ['Apretar suavecito',['Dura como piedra de río.','Cede un poquito.','Cede justo: para comer hoy.','Se hunde el dedo y chorrea.']],
  ['Olerla en el cabo',['No huele todavía.','Empieza a oler.','Huele dulce y redondo.','Huele a fermento, a guarapo.']]]
 const P=(n,tipo,base,da)=>({n,tipo,base,da})
 const GENERO={
  pargo:P('Pargo','pez',22),carite:P('Carite','pez',18),sardina:P('Sardinas','pez',8),bocachico:P('Bocachico','pez',14),corvina:P('Corvina','pez',20),mero:P('Mero','pez',24),camaron:P('Camarones del lago','pez',30),
  res:P('Carne de res','carne',20),gallina:P('Gallina','carne',16),chorizo:P('Chorizo','carne',12),chivo:P('Chivo','carne',22),salada:P('Carne salada','carne',18),
  mano:P('Queso de mano','queso',14,'queso-mano'),llanero:P('Queso duro','queso',13,'queso-llanero'),
  mango:P('Mangos','fruta',8),cambur:P('Cambures','fruta',6),aguacate:P('Aguacate','fruta',9),platano:P('Plátanos','fruta',7),tomate:P('Tomates','fruta',7),semeruco:P('Semerucos','fruta',16),fresa:P('Fresas de Galipán','fruta',18),
  comino:P('Comino','seco',7),onoto:P('Onoto','seco',6),aji:P('Ají dulce','seco',8),caraota:P('Caraotas','seco',9),maiz:P('Maíz pelado','seco',8),papelon:P('Papelón','seco',9,'papelon'),
  girasol:P('Girasoles','flor',14,'flores'),clavel:P('Claveles','flor',10,'flores'),cayena:P('Cayenas','flor',8,'flores'),rosa:P('Rosas','flor',16,'flores'),
  trompo:P('Trompo','obra',18,'trompo'),perinola:P('Perinola','obra',16,'perinola'),muneca:P('Muñeca de trapo','obra',28,'muneca'),maracas:P('Maracas','obra',30),vasija:P('Vasija de barro','obra',34),chinchorro:P('Chinchorro','obra',48),mochila:P('Mochila tejida','obra',40),papagayo:P('Papagayo','obra',15,'papagayo'),
  franela:P('Franela','tela',18),alpargatas:P('Alpargatas','tela',36,'alpargatas'),sombrero:P('Sombrero de cogollo','tela',30,'sombrero-cogollo'),manta:P('Manta guajira','tela',38),cobija:P('Cobija de telar','tela',34),guayabera:P('Guayabera','tela',32),
 }
 const pares=(...l)=>l.flatMap(x=>[x,x])
 const MERCADO={
  'mercado-caracas':{nombre:'Quinta Crespo',
   puestos:['Pescadero','Rubén el de La Guaira','Carnicero Goyito','Carnicera Marbella','Quesera Nancy','Charcutero','Frutera Yolanda','Frutero Wilmer','Yerbatera','Doña Especias','Florista Dayana','Florista Chabela','Artesana Milagros','Locera Berta','Ropera Yusmary','Ropero Kelvin'],
   genero:pares(['pargo','carite','sardina'],['res','gallina','chorizo'],['mano','llanero','chorizo'],['mango','cambur','aguacate'],['comino','onoto','aji'],['girasol','clavel','rosa'],['trompo','perinola','muneca'],['franela','alpargatas','sombrero']),
   especial:{i:6,pid:'fresa'},quien:'Doña Carmela'},
  'mercado-maracaibo':{nombre:'Las Pulgas',
   puestos:['Pescador del lago','La China Pescadora','Carnicero Ender','Doña Chiva','La Negra Ofelia','Carnicero Alexis','Frutera Maigualida','Platanero Ciro','Especiera Lula','Grancito','Florista Zulay','Florista Ramira','Tejedora Ana Uriana','Señora wayúu','La de la ropa','Guayabero Tito'],
   genero:pares(['bocachico','corvina','sardina'],['chivo','res','chorizo'],['mano','llanero','salada'],['mango','platano','aguacate'],['comino','aji','caraota'],['cayena','rosa','girasol'],['chinchorro','mochila','papagayo'],['manta','guayabera','franela']),
   especial:{i:0,pid:'camaron'},quien:'El fondero Pachico'},
  'mercado-barquisimeto':{nombre:'Terepaima',
   puestos:['Pescadero Lucho','Pescadera Yolimar','Chivero Pastor','Carnicero Henry','La del suero','Salador Ramiro','Frutera Zoraida','Hortelano Eloy','Especiera Ramona','Grano Josefa','Florista Yenni','Florista Cira','La locera de Quíbor','El cuatrista','La tejedora','El de las alpargatas'],
   genero:pares(['pargo','mero','sardina'],['chivo','res','salada'],['mano','llanero','chorizo'],['mango','tomate','aguacate'],['onoto','comino','caraota'],['girasol','cayena','clavel'],['vasija','maracas','muneca'],['cobija','alpargatas','franela']),
   especial:{i:6,pid:'semeruco'},quien:'La señora Tomasa'},
 }
 // Tienda de siempre de quien además vende lo que ya vendía.
 const TIENDA_FIJA={'Pescadero':'Aparejos de pesca','Charcutero':'Lo demás del puesto','Frutera Yolanda':'Lo demás del puesto','Yerbatera':'Ver las hierbas','Pescador del lago':'Aparejos de pesca','Señora wayúu':'Ver su artesanía','La de la ropa':'Probarse ropa','La locera de Quíbor':'Ver su artesanía','El cuatrista':'Instrumentos y discos','La tejedora':'Probarse ropa','El de las alpargatas':'Probarse ropa'}
 // Encargos: q = calidad mínima (frescura o factura), m = madurez pedida, tope = lo más que se puede pagar.
 const E=(pid,pide,tope,paga,txt)=>({pid,...pide,tope,paga,txt})
 const ENCARGOS={
  'mercado-caracas':[E('pargo',{q:4},30,30,'0:Necesito un pargo para el domingo.|1:Fresco de verdad, mi amor: ojo brillante. Y no pase de 30.'),E('mango',{m:[2]},12,20,'1:Mangos para la merienda de HOY.|0:En su punto: ni verdes ni pasados. Máximo 12.'),E('aguacate',{m:[0,1]},13,24,'0:Aguacate para más adelante, mijo.|1:Que venga verde o pintón, que en casa termina de madurar. Hasta 13.'),E('fresa',{m:[1,2]},24,45,'1:¡Antojo de fresas de Galipán!|0:No siempre hay: pregúntele a la frutera Yolanda cuándo llegan. Hasta 24.')],
  'mercado-maracaibo':[E('bocachico',{q:4},19,28,'0:Mirá, pa la fonda quiero un bocachico fresquito.|1:Que no huela a ayer, primo. Y no me paséis de 19.'),E('platano',{m:[0,1]},10,20,'1:Plátano pa tostones de la semana que viene.|0:Verde o pintón, ¿oísteis? Hasta 10.'),E('chivo',{q:4},30,34,'0:El sábado hay chivo en la fonda.|1:Firme y sin olor raro. Treinta es mi tope.'),E('camaron',{q:4},38,50,'1:¡Cuando lleguen los camarones del lago, me traéis!|0:Preguntale al Pescador del lago qué mes. Hasta 38.')],
  'mercado-barquisimeto':[E('chivo',{q:4},30,32,'0:Chivo pa el almuerzo, mijo.|1:Que esté firme y huela limpio. No me pase de 30.'),E('tomate',{m:[2]},10,20,'1:Tomates en su punto, pa hoy mismo.|0:Hasta diez cacaos, vaya pues.'),E('vasija',{q:4},46,40,'0:Se me rompió la vasija del agua.|1:Que suene como campana al darle. Hasta 46.'),E('semeruco',{m:[2]},22,45,"1:¡Na'guará, lo que daría por unos semerucos!|0:Pregunte a la frutera Zoraida cuándo le llegan. Hasta 22.")],
 }
 const de=()=>FASE8.de(ID)
 const hoy=()=>FASE8.jornada()
 const hora=()=>((s.clock%18)+18)%18
 const n=(t,max)=>FASE8.azar('mercados:'+t,max)
 const mesDe=j=>nombreMes((4+j)%12+1)
 const perece=t=>t==='pez'||t==='carne'||t==='flor'||t==='fruta'||t==='queso'
 const llegaHoy=(m,i)=>{const a=de().aviso[m];return a&&a.dia===hoy()&&MERCADO[m].especial.i===i?a:null}
 const listaDe=(m,i)=>[...llegaHoy(m,i)?[MERCADO[m].especial.pid]:[],...MERCADO[m].genero[i]]
 // Calidad de hoy: 1..5; la fruta además tiene madurez 0..3. Los puestos pares suelen ser finos y los nones baratos,
 // pero hay días en que se voltea: por eso hay que mirar.
 function estado(m,i,pid,j=hoy()){
  const k=m+':'+i+':'+pid+':'+j,fino=(i%2===0)!==(n(m+':vuelta:'+i+':'+j,5)===0)
  if(llegaHoy(m,i)&&pid===MERCADO[m].especial.pid)return {q:5,mad:2}
  if(GENERO[pid].tipo==='fruta'){const mad=n(k+':m',4);return {q:[2,4,5,2][mad],mad}}
  return {q:Math.max(1,Math.min(5,1+n(k+':q',4)+(fino?1:0))),mad:null}
 }
 // Nada que también compren las tiendas se consigue por debajo de lo que ellas pagan: si no, sería dinero sin fin.
 const piso=g=>g.da&&COMERCIO.OBJETOS[g.da]?Math.floor(COMERCIO.OBJETOS[g.da].precio*.5):0
 function precio(m,i,pid){
  const g=GENERO[pid],{q}=estado(m,i,pid),j=hoy()
  let p=g.base*(i%2?.86:1.1)*(.9+.04*q)*(.9+n(m+':'+i+':'+pid+':'+j+':p',21)/100)
  if(hora()>=6&&perece(g.tipo))p*=.85
  const a=llegaHoy(m,i);if(a&&a.senal&&pid===MERCADO[m].especial.pid)p=p*.8-5
  return Math.max(3,piso(g),Math.round(p))
 }
 const humor=(m,i)=>['contento','normal','atravesado'][n(m+':humor:'+i+':'+hoy(),3)]
 const lealtad=(m,i)=>Math.min(4,de().fiel[m+':'+i]||0)
 // ───── La libreta: precios vistos hoy (y calidad si se revisó).
 function apuntar(m,i,pid,p,q){
  const v=de().visto,k=m+'|'+pid
  if(!v[k]||v[k].j!==hoy())v[k]={j:hoy(),e:{}}
  const antes=v[k].e[i]
  v[k].e[i]=[p,q||antes&&antes[1]||0]
 }
 // El más barato visto hoy en OTRO puesto.
 function otroVisto(m,i,pid){
  const v=de().visto[m+'|'+pid];if(!v||v.j!==hoy())return null
  let mejor=null
  for(const k in v.e)if(+k!==i&&(!mejor||v.e[k][0]<mejor.p))mejor={i:+k,p:v.e[k][0],q:v.e[k][1]}
  return mejor
 }
 // ───── El canasto: lo perecedero envejece y la fruta madura con las jornadas.
 function ahora(c,j=hoy()){
  const g=GENERO[c.pid],d=Math.max(0,j-c.dia)
  if(g.tipo==='fruta')return {...c,mad:c.mad+d,q:[2,4,5,2][Math.min(3,c.mad+d)]}
  return {...c,q:c.q-(perece(g.tipo)?d:0)}
 }
 const sirve=c=>GENERO[c.pid].tipo==='fruta'?c.mad<=3:c.q>0
 function limpiarCanasto(){const q=de(),antes=q.canasto.length;q.canasto=q.canasto.filter(c=>sirve(ahora(c)));return antes-q.canasto.length}
 const MADUREZ=['verde','pintón','en su punto','pasado']
 const comoEsta=c=>GENERO[c.pid].tipo==='fruta'?MADUREZ[Math.min(3,c.mad)]:['malo','flojo','regular','bueno','de primera'][Math.max(1,c.q)-1]

 // ───── Encargos
 const encargoDe=m=>{const q=de().encargos;return q[m]||(q[m]={n:0,activo:false})}
 const pedido=m=>ENCARGOS[m][encargoDe(m).n%ENCARGOS[m].length]
 function cumple(c,e){
  const a=ahora(c)
  return a.pid===e.pid&&c.pagado<=e.tope&&sirve(a)&&(e.q?a.q>=e.q:true)&&(e.m?e.m.includes(a.mad):true)
 }
 function darEncargo(m){
  const M=MERCADO[m],q=encargoDe(m),e=pedido(m),id=m==='mercado-barquisimeto'?'abuela':m==='mercado-maracaibo'?'cocinera':'abuela'
  if(!q.activo){
   say(e.txt,id,M.quien)
   dialogue.luego=()=>{q.activo=true;avisar('Encargo: '+GENERO[e.pid].n.toLowerCase()+', hasta '+e.tope+' cacaos.');save()}
   return true
  }
  limpiarCanasto()
  const k=de().canasto.findIndex(c=>cumple(c,e))
  if(k>=0){
   const c=de().canasto.splice(k,1)[0],ahorro=c.pagado<=Math.round(e.tope*.8),paga=e.paga+(ahorro?10:0)
   s.cacao+=paga+c.pagado;q.activo=false;q.n++;de().servidos++
   sound('win')
   say('1:¡Eso es! '+GENERO[e.pid].n+' como lo pedí.|1:'+(ahorro?'Y barato: usted sabe regatear. Aquí tiene '+(paga+c.pagado)+'.':'Le devuelvo lo suyo y la propina: '+(paga+c.pagado)+' cacaos.'),id,M.quien)
   save();return true
  }
  const tiene=de().canasto.filter(c=>c.pid===e.pid)
  if(tiene.length){
   const c=ahora(tiene[0])
   say('3:Mmm, eso no es lo que pedí.|0:'+(c.pagado>e.tope?'Le costó '+c.pagado+' y mi tope es '+e.tope+'.':e.m?'Está '+comoEsta(c)+' y yo lo quiero '+e.m.map(x=>MADUREZ[x]).join(' o ')+'.':'Está '+comoEsta(c)+': mire y apriete antes de pagar.'),id,M.quien)
   return true
  }
  say('0:Todavía espero mis '+GENERO[e.pid].n.toLowerCase()+'.|1:Compare puestos, y no pase de '+e.tope+' cacaos.',id,M.quien)
  return true
 }

 // ───── La lámina del puesto
 const L=()=>FASE8.lapiz
 // El género dibujado; visto=true muestra cómo está de verdad (antes de mirar, todo parece bien).
 function genero(c,pid,x,y,q=5,mad=2,visto=false){
  const g=GENERO[pid],l=L(),b=(a,b2,w,h,col)=>l.caja(c,x+a,y+b2,w,h,col),o=(a,b2,rx,ry,col)=>oval(c,x+a,y+b2,rx,ry,col)
  const bien=!visto||q>=4,mal=visto&&q<=2
  if(g.tipo==='pez'){
   if(pid==='camaron'||pid==='sardina'){for(let k=0;k<5;k++){const a=-34+k*17,d=(k%2)*14;o(a,d,12,7,pid==='camaron'?(mal?'#c8a8a0':'#f08860'):(mal?'#8a94a0':'#b8d0e0'));o(a-7,d-1,2,2,'#21192b')}return}
   const cu=mal?'#98a0a0':pid==='pargo'?'#e8706a':pid==='mero'?'#9a8a6a':'#a8c4dc'
   o(-4,0,38,17,cu);o(-4,6,30,8,mal?'#b8b8b0':'#e8eef4');l.caja(c,x+30,y-14,12,28,cu);b(36,-6,8,12,'#2b2036')
   o(-28,-4,7,7,'#fff8e8');o(-28,-4,bien?4:3,bien?4:2,mal?'#c8a0a0':'#21192b');if(bien)b(-30,-7,3,3,'#ffffff')
   for(let k=0;k<4;k++)b(-10+k*9,-8+(k%2)*4,4,3,mal?'#808890':'#ffffff')
  }else if(g.tipo==='carne'){
   if(pid==='chorizo'){for(let k=0;k<4;k++){o(-30+k*20,k%2*6,9,16,mal?'#7a4a3a':'#b8362c');b(-31+k*20,-22+k%2*6,3,7,'#e8dcc0')}return}
   const col=mal?'#8a6a68':q>=4||!visto?'#c0343c':'#a84448'
   o(0,2,36,20,col);o(-6,-4,18,8,mal?'#a08880':'#e06a68');o(14,6,8,8,'#f4ecd8');o(14,6,3,3,'#c8a890');b(-30,12,44,4,mal?'#c8b888':'#f8f0e0')
  }else if(g.tipo==='queso'){
   const col=mal?'#e8cc78':pid==='llanero'?'#f4e4b0':'#fff6dc'
   o(0,8,36,16,'#c8a868');o(0,0,36,16,col);o(-8,-3,16,6,mal?'#f0dc98':'#ffffff')
   if(mal){b(-4,-8,2,16,'#a88838');b(12,-2,2,12,'#a88838')}else if(visto&&q===5)for(const [a,d] of [[-20,2],[14,-6],[22,6]])b(a,d,3,4,'#bce0f4')
  }else if(g.tipo==='fruta'){
   const M=!visto?2:Math.min(3,mad),col={mango:['#6a9a3a','#c8b83a','#ff9a2a','#b8702a'],cambur:['#7aa83a','#c8d048','#ffd83a','#9a7a2a'],aguacate:['#7ab04a','#5a9038','#3a6a2a','#3a3a22'],platano:['#5a8a2a','#a8b038','#e8b830','#5a4420'],tomate:['#8ab048','#e89838','#e83c2c','#9a2c24'],semeruco:['#a8b848','#f0783c','#d81c34','#7a1424'],fresa:['#c8d8a0','#f08868','#e82c40','#8a1c2c']}[pid][M]
   if(pid==='cambur'||pid==='platano')for(let k=0;k<4;k++){o(-24+k*15,k*2,7,20,col);b(-26+k*15,-22+k*2,5,6,'#6a5428')}
   else{const r=pid==='semeruco'||pid==='fresa'?9:pid==='tomate'?13:15;for(const [a,d] of r<12?[[-24,6],[-8,8],[8,6],[24,8],[-16,-6],[0,-4],[16,-6],[0,-16]]:[[-22,6],[10,8],[-6,-10]]){o(a,d,r,pid==='aguacate'?r+4:r,col);b(a-r/2,d-r/2,4,3,'#ffffff80');b(a-1,d-r-4,3,5,'#3f6a2a')}}
   if(M===3)for(const [a,d] of [[-20,4],[4,6],[14,-2],[-4,-10]])o(a,d,3,3,'#3a2418')
  }else if(g.tipo==='seco'){
   const col={comino:'#b8862c',onoto:'#c83c24',aji:'#e8602c',caraota:'#2a2230',maiz:'#f4d868',papelon:'#8a5424'}[pid],c2=mal?'#a89880':col
   b(-34,2,68,20,'#c8a870');b(-34,2,68,4,'#e8d0a0');o(0,2,32,8,c2);o(0,-4,22,9,c2);o(0,-11,10,6,c2)
   for(let k=0;k<12;k++)b(-24+((k*17)%48),-10+((k*7)%14),3,3,mal?'#6a5a3a':k%2?'#ffffff50':'#00000040')
  }else if(g.tipo==='flor'){
   b(-16,6,32,22,'#7a8aa0');b(-16,6,7,22,'#c8d8e0')
   const col={girasol:'#ffd23e',clavel:'#e884c0',cayena:'#e8403c',rosa:'#d81c4c'}[pid]
   for(let k=0;k<7;k++){const a=-30+k*10,d=-24+(k%3)*9+(mal?14+(k%2)*8:0);b(a*.3,d,3,8-d,'#3f7a34');o(a,d,9,mal?6:9,mal?'#a8785a':col);o(a,d,3,3,pid==='girasol'?'#6a3a1a':'#ffd23e')}
  }else if(g.tipo==='obra'){
   if(pid==='trompo'){o(0,-2,20,18,'#c8703c');b(-20,-6,40,5,'#ffd23e');b(-20,2,40,4,'#3a76a0');b(-2,-28,5,10,'#8a5a34');b(-2,16,4,12,'#8a8a98')}
   else if(pid==='perinola'){b(-3,-2,7,30,'#8a5a34');o(14,-12,11,14,'#c83c3c');b(4,-12,20,4,'#ffd23e');b(1,-4,12,2,'#f4ecd8')}
   else if(pid==='muneca'){o(0,-16,11,11,'#e8b890');b(-11,-28,22,9,'#2a1a20');b(-4,-18,3,3,'#21192b');b(3,-18,3,3,'#21192b');b(-14,-5,28,28,'#e8589a');b(-14,6,28,4,'#ffd23e');b(-24,-4,10,5,'#e8b890');b(14,-4,10,5,'#e8b890')}
   else if(pid==='maracas'){for(const a of [-14,14]){b(a-2,-2,5,28,'#8a5a34');o(a,-12,11,15,'#a86a34');b(a-11,-13,22,4,a<0?'#ffd23e':'#e8403c')}}
   else if(pid==='vasija'){o(0,6,24,22,'#b8683c');o(-8,0,7,8,'#e8a070');b(-9,-24,18,12,'#a85a30');o(0,-24,12,4,'#5a2c24');b(-23,6,46,4,'#f4e0b0')}
   else if(pid==='chinchorro'){for(const x0 of [-44,40])b(x0,-30,5,56,'#8a5a34');for(let x0=-38;x0<=36;x0+=4){const k=1-(x0/38)**2;b(x0,-20+k*22,4,6+k*14,Math.floor((x0+38)/8)%2?'#e8584f':'#3a76a0');b(x0,-20+k*22+6+k*14,4,2,'#f4ecd8')}for(const x0 of [-38,36])b(x0,-26,3,10,'#f4ecd8')}
   else if(pid==='mochila'){o(0,6,22,22,'#e8d8b0');b(-22,0,44,6,'#c8443c');b(-20,12,40,5,'#2a5a7a');b(-16,-28,4,22,'#8a5a34');b(12,-28,4,22,'#8a5a34');b(-16,-28,32,4,'#8a5a34')}
   else{for(let k=0;k<24;k++){b(-k,-26+k,k*2+2,1,'#e8403c');b(-24+k,-2+k,48-k*2,1,'#ffd23e')}b(-1,-26,2,52,'#3a76a0')}
   if(mal){b(-4,-8,2,10,'#21192b');b(-2,2,2,9,'#21192b');b(0,11,2,6,'#21192b')}
  }else{
   const col={franela:'#e8584f',alpargatas:'#e8d8b0',sombrero:'#e8c870',manta:'#c85a9a',cobija:'#3a5a8a',guayabera:'#d8ecf4'}[pid]
   if(pid==='alpargatas'){for(const a of [-18,18]){o(a,6,14,22,'#b89060');o(a,4,12,20,col);b(a-12,-4,24,8,a<0?'#3a2430':'#3a2430')}}
   else if(pid==='sombrero'){o(0,8,38,12,col);o(0,-6,20,18,col);b(-20,0,40,6,'#8a3a2c')}
   else if(pid==='cobija'||pid==='manta'){b(-32,-22,64,44,col);for(let k=0;k<4;k++)b(-32,-16+k*11,64,4,k%2?'#ffd23e':'#f4ecd8')}
   else{b(-20,-22,40,46,col);b(-32,-22,12,18,col);b(20,-22,12,18,col);b(-7,-22,14,7,'#2b2036');if(pid==='guayabera')for(const a of [-11,9])b(a,-14,3,36,'#8ab0c0')}
   if(mal){b(8,22,2,9,col);b(12,22,2,12,col);b(-14,8,7,7,'#00000040')}
  }
 }
 function envolver(t,ancho){const r=[''];for(const p of t.split(' ')){if((r[r.length-1]+' '+p).trim().length>ancho)r.push(p);else r[r.length-1]=(r[r.length-1]+' '+p).trim()}return r}
 function fondo(c,m,i,cara,gesto,dice){
  const l=L(),col=['#2a78b0','#2a5a7a','#8a3a2c','#7a2c2c','#c89a48','#8a3a2c','#3a7a4a','#4a7a2c','#7a5a3a','#6a4a2a','#3a7a4a','#3a6a5a','#8a5a34','#a86a3a','#6a4a8a','#3a5a8a'][i]
  l.caja(c,0,0,640,416,m==='mercado-caracas'?'#d8d4c4':m==='mercado-maracaibo'?'#f4c430':'#d8905a')
  for(let y=80;y<260;y+=24)for(let x=(y/24%2)*24;x<640;x+=48)l.caja(c,x,y,22,2,'#00000018')
  for(let x=0;x<640;x+=48){l.caja(c,x,0,48,40,x/48%2?col:'#f4f0e8');oval(c,x+24,40,24,14,x/48%2?col:'#f4f0e8')}
  l.caja(c,0,54,640,6,'#00000025')
  l.caja(c,24,82,196,196,'#21192b');l.caja(c,26,84,192,192,'#8a6a5a');l.busto(c,cara,26,84,gesto)
  const r=envolver(RONDA.concuerda(dice),31).slice(0,6)
  l.caja(c,234,82,388,30+r.length*24,'#21192b');l.caja(c,238,86,380,22+r.length*24,'#fff6e0')
  l.caja(c,222,130,16,8,'#fff6e0')
  r.forEach((t,k)=>l.letra(c,t,250,112+k*24,{tam:18,color:'#2b2036',borde:null}))
  l.caja(c,0,290,640,126,'#8a5a34');l.caja(c,0,290,640,8,'#c8965a');l.caja(c,0,382,640,34,'#6a4228')
 }
 function pizarra(c,x,y,t,color='#fff6e0'){const l=L(),w=Math.max(70,t.length*11+16);l.caja(c,x-w/2,y,w,26,'#c8965a');l.caja(c,x-w/2+3,y+3,w-6,20,'#24382c');l.letra(c,t,x,y+19,{tam:16,lado:'center',color,borde:null,max:w-10})}
 const xDe=(k,t)=>Math.round(640/t*(k+.5))

 const persona=(m,i)=>(LUGARES[m].gente||[]).find(g=>g.nombre===MERCADO[m].puestos[i])||{id:'tendero',nombre:MERCADO[m].puestos[i]}
 const gestoHumor={contento:1,normal:0,atravesado:3}
 function saludo(m,i){
  const h=humor(m,i),fiel=lealtad(m,i)>=2
  if(fiel&&h!=='atravesado')return '¡'+(m==='mercado-maracaibo'?'Mi cliente fijo, primo':m==='mercado-barquisimeto'?'Vaya, volvió mi cliente':'Epa, mi cliente')+'! Pa usted siempre hay algo.'
  if(h==='contento')return m==='mercado-maracaibo'?'¡Vení, mirá qué mercancía! Hoy amanecí de buenas.':m==='mercado-barquisimeto'?"¡Na'guará de día bueno! Pregunte, mijo.":'¡Hoy se vende solo, chamo! Pregunte lo que quiera.'
  if(h==='atravesado')return m==='mercado-maracaibo'?'Qué molleja de calor. Decime qué querés.':m==='mercado-barquisimeto'?'Ah mundo, qué mañanita. Diga, pues.':'Vale, vale... ¿va a llevar o va a mirar?'
  return m==='mercado-maracaibo'?'A la orden, primo. Los precios están a la vista.':m==='mercado-barquisimeto'?'Vaya pues, los precios ahí están.':'A la orden, pana. Ahí están los precios.'
 }

 function puesto(m,i,dice){
  const M=MERCADO[m],g=persona(m,i),lista=listaDe(m,i),a=de().aviso[m],esp=M.especial,h=humor(m,i)
  for(const pid of lista)apuntar(m,i,pid,precio(m,i,pid))
  const elegir=pid=>producto(m,i,pid)
  const acciones=lista.map(pid=>[GENERO[pid].n+' · '+precio(m,i,pid),()=>elegir(pid)])
  if(esp.i===i&&!(a&&a.dia===hoy()))acciones.push(['¿Cuándo llegan '+GENERO[esp.pid].n.toLowerCase()+'?',()=>cuando(m,i)])
  if(llegaHoy(m,i))acciones.push(['¡Llegaron '+GENERO[esp.pid].n.toLowerCase()+'!',()=>elegir(esp.pid)])
  acciones.push(['Libreta de precios',()=>libreta(m,()=>puesto(m,i))],['Mi canasto',()=>canasto(()=>puesto(m,i))])
  if(TIENDA_FIJA[g.nombre]&&g.vende)acciones.push([TIENDA_FIJA[g.nombre],()=>{RONDA.cerrar();tienda({g})}])
  const t=dice||saludo(m,i)
  RONDA.mostrar({titulo:M.puestos[i],subtitulo:M.nombre+' · '+s.cacao+' cacaos'+(hora()>=6&&perece(GENERO[lista[0]].tipo)?' · ya cae la tarde: rebaja':''),volver:null,
   texto:t+' — Toque un producto para revisarlo.',acciones,
   pintar(c){
    fondo(c,m,i,g.id,dice?0:gestoHumor[h],t)
    lista.forEach((pid,k)=>{const x=xDe(k,lista.length),e=estado(m,i,pid);genero(c,pid,x,336,e.q,e.mad);pizarra(c,x,368,precio(m,i,pid)+' cacaos');L().letra(c,GENERO[pid].n,x,410,{tam:lista.length>3?12:14,lado:'center',max:620/lista.length})
     if(llegaHoy(m,i)&&pid===esp.pid)pizarra(c,x,262,'RECIÉN LLEGADO','#ffd23e')})
   },
   tocar(x,y){if(y>290){const k=Math.floor(x/(640/lista.length));if(lista[k])elegir(lista[k])}},
   tecla(k){const x=+k-1;if(lista[x]){elegir(lista[x]);return true}return false},
  })
 }
 // ───── Lo que llega un mes concreto
 function cuando(m,i){
  const M=MERCADO[m],esp=M.especial,q=de(),g=GENERO[esp.pid]
  let a=q.aviso[m],pre=''
  if(a&&a.dia<hoy()){if(a.senal){s.cacao+=5;pre='Llegaron y usted no vino: le devuelvo su señal. '}else pre='Llegaron y volaron, mijo. ';a=null}
  if(!a){a=q.aviso[m]={dia:hoy()+1+n(m+':llega:'+hoy(),2),senal:false};save()}
  const mes=mesDe(a.dia),t=pre+'En '+mes+' me llegan '+g.n.toLowerCase()+'. Venga ese mes; antes no hay y después tampoco.'
  const acciones=[]
  if(!a.senal)acciones.push(['Apárteme lo mío (señal de 5)',()=>{if(s.cacao<5)return;s.cacao-=5;a.senal=true;save();puesto(m,i,'Apartado. En '+mes+' se lo tengo, y a mejor precio.')},s.cacao<5])
  acciones.push(['Apuntado, vuelvo en '+mes,()=>puesto(m,i)])
  RONDA.mostrar({titulo:M.puestos[i],subtitulo:'Estamos en '+mesDe(hoy())+' · llegan en '+mes,texto:t,volver:()=>puesto(m,i),acciones,
   pintar(c){const p=persona(m,i);fondo(c,m,i,p.id,1,t);genero(c,esp.pid,320,338);pizarra(c,320,372,'LLEGAN EN '+mes.toUpperCase(),'#ffd23e')}})
 }
 // ───── Revisar un producto
 function producto(m,i,pid,nota){
  const M=MERCADO[m],g=GENERO[pid],e=estado(m,i,pid),p=persona(m,i),p0=precio(m,i,pid)
  const sentidos=g.tipo==='fruta'?PRUEBA_FRUTA:SENTIDOS[g.tipo]
  const clave=m+':'+i+':'+pid+':'+hoy()
  const q=de();if(q.dia!==hoy()){q.dia=hoy();q.revisado={};q.harto={};q.pacto={}}
  const hechas=q.revisado[clave]||(q.revisado[clave]=[])
  const texto=nota||(hechas.length?hechas.map(k=>sentidos[k][1][g.tipo==='fruta'?e.mad:e.q-1]).join(' '):'Está ahí, a la vista. Antes de pagar, revíselo.')
  const actual=q.pacto[clave]||p0
  apuntar(m,i,pid,p0,hechas.length?e.q:0)
  const acciones=sentidos.map(([nom],k)=>[nom,()=>{if(!hechas.includes(k))hechas.push(k);sound('menu');producto(m,i,pid)},hechas.includes(k)])
  acciones.push(['Regatear',()=>regateo(m,i,pid),!!q.harto[m+':'+i]],['Llevarlo por '+actual,()=>comprar(m,i,pid,actual),s.cacao<actual],['Volver al puesto',()=>puesto(m,i)])
  const visto=hechas.length>0
  RONDA.mostrar({titulo:g.n,subtitulo:M.puestos[i]+' · pide '+actual+' · tiene '+s.cacao+' cacaos',texto,volver:()=>puesto(m,i),acciones,
   pintar(c){fondo(c,m,i,p.id,gestoHumor[humor(m,i)],texto);genero(c,pid,320,338,e.q,e.mad,visto);pizarra(c,320,372,actual+' cacaos')
    const o=otroVisto(m,i,pid);if(o)L().letra(c,'En la libreta: '+o.p+' donde '+M.puestos[o.i],320,412,{tam:12,lado:'center',max:600})},
   tocar(x,y){if(y>290){const k=hechas.length;if(k<3){hechas.push([0,1,2].find(z=>!hechas.includes(z)));producto(m,i,pid)}}},
  })
 }
 // ───── El regateo, que es una conversación
 function regateo(m,i,pid){
  const g=GENERO[pid],h=humor(m,i),e=estado(m,i,pid),q=de(),clave=m+':'+i+':'+pid+':'+hoy()
  if(q.harto[m+':'+i])return producto(m,i,pid,'«Ya no discuto más por hoy.»')
  const pide=q.pacto[clave]||precio(m,i,pid)
  let suelo=(h==='contento'?.74:h==='normal'?.82:.92)-(hora()>=6&&perece(g.tipo)?.05:0)-.02*lealtad(m,i)
  const d={precio:pide,suelo:Math.max(2,piso(g),Math.round(precio(m,i,pid)*suelo)),pac:(h==='contento'?5:h==='normal'?4:3)+(lealtad(m,i)>=2?1:0),usado:{},cerrado:false,
   dice:h==='atravesado'?'«¿Regatear? Hoy no estoy pa eso. Diga a ver.»':h==='contento'?'«¡Vamos a hablar, pues! Para eso está el mercado.»':'«Diga usted, que escuchando se entiende la gente.»',gesto:gestoHumor[h]}
  turno(m,i,pid,d)
 }
 function turno(m,i,pid,d){
  const M=MERCADO[m],g=GENERO[pid],p=persona(m,i),e=estado(m,i,pid),q=de(),clave=m+':'+i+':'+pid+':'+hoy(),ref=m+':'+i
  const sigue=(dice,gesto)=>{d.dice=dice;d.gesto=gesto
   if(d.pac<=0){q.harto[ref]=true;d.precio=precio(m,i,pid);delete q.pacto[clave];d.dice='«¡Se acabó la conversadera! Vale '+d.precio+' y punto. Lo toma o lo deja.»';d.gesto=3}
   else if(d.precio<precio(m,i,pid))q.pacto[clave]=d.precio
   save();turno(m,i,pid,d)}
  const ofrecer=of=>{
   if(of>=d.suelo){d.precio=of;d.cerrado=true;sound('win');return sigue('«'+(of<=Math.round(d.suelo*1.04)?'Me está dejando en los huesos... pero hecho.':'Hecho. Trato es trato.')+' '+of+' cacaos.»',1)}
   d.usado.of=(d.usado.of||0)+1
   if(of>=d.suelo*.86){d.pac--;d.precio=Math.max(d.suelo,Math.round((d.precio+of)/2));return sigue('«Ni usted ni yo: '+d.precio+'.»',0)}
   d.pac-=2;return sigue('«¿'+of+'? ¡Ni la concha le doy por eso!»',3)
  }
  const acciones=[]
  if(!d.cerrado&&d.pac>0){
   if(!d.usado.saludo)acciones.push(['«¿Y cómo va la venta?»',()=>{d.usado.saludo=1;const h=humor(m,i);if(h==='atravesado'){d.pac++;return sigue('«Mal, pero gracias por preguntar. Siga.»',0)}d.pac++;d.precio=Math.max(d.suelo,d.precio-1);return sigue('«Ahí vamos, gracias. Mire, ya le bajo una puntica: '+d.precio+'.»',1)}])
   const ofertas=[...new Set([.62,.76,.88].map(f=>Math.max(2,Math.round(d.precio*f))))].filter(x=>x<d.precio)
   for(const of of ofertas)acciones.push(['Le ofrezco '+of,()=>ofrecer(of)])
   const o=otroVisto(m,i,pid),sirveVisto=o&&o.p<d.precio
   if(!d.usado.otro)acciones.push([sirveVisto?'«Donde '+M.puestos[o.i]+' está en '+o.p+'»':'«Al lado lo dan más barato»',()=>{d.usado.otro=1
    if(!sirveVisto){d.pac-=2;return sigue('«¿Al lado? ¿A cuánto, ah? No invente, que yo conozco a mis vecinos.»',3)}
    if(o.q&&o.q<e.q-0){d.pac--;d.precio=Math.max(d.suelo,d.precio-1);return sigue('«¿Y vio cómo está aquello? Compare la calidad. '+d.precio+' y vamos bien.»',3)}
    d.suelo=Math.min(d.suelo,Math.max(o.p,Math.round(d.suelo*.9)));d.precio=Math.max(d.suelo,Math.min(d.precio,o.p+1));return sigue('«¿Allá a '+o.p+'? Bueno, bueno: '+d.precio+', pa que no se me vaya.»',0)}])
   const rev=(q.revisado[clave]||[]).length
   if(!d.usado.pega&&rev)acciones.push(['«Mírelo bien: no está para ese precio»',()=>{d.usado.pega=1
    if(e.q<=2){d.suelo=Math.max(2,Math.round(d.suelo*.82));d.precio=Math.max(d.suelo,Math.round(d.precio*.82));return sigue('«...Tiene buen ojo. Se lo dejo en '+d.precio+'.»',3)}
    if(e.q===3){d.precio=Math.max(d.suelo,d.precio-1);return sigue('«Está bueno, no exagere. Le quito uno: '+d.precio+'.»',0)}
    d.pac-=2;return sigue('«¿Cómo dice? ¡Esto está de primera! Se me ofende la mercancía.»',3)}])
   if(!d.usado.voy)acciones.push(['Hacer que me voy',()=>{d.usado.voy=1
    if(d.precio>d.suelo*1.04){d.pac--;d.precio=Math.max(d.suelo,Math.round(d.suelo*1.04));return sigue('«¡Epa, epa, venga acá! '+d.precio+' y no le digo a nadie.»',1)}
    return puesto(m,i,'«Vaya con Dios. Ese es mi último precio.»')}])
  }
  acciones.push(['Llevarlo por '+d.precio,()=>comprar(m,i,pid,d.precio),s.cacao<d.precio],['Dejarlo así',()=>producto(m,i,pid)])
  const paciencia=d.pac>=4?'con toda la paciencia':d.pac===3?'tranquilo':d.pac===2?'mirando el reloj':d.pac===1?'a punto de cansarse':'harto'
  RONDA.mostrar({titulo:'Regateo: '+g.n,subtitulo:M.puestos[i]+' · pide '+d.precio+' · se le ve '+paciencia,texto:d.dice,volver:()=>producto(m,i,pid),acciones,
   pintar(c){fondo(c,m,i,p.id,d.gesto,d.dice);genero(c,pid,200,338,e.q,e.mad,!!(q.revisado[clave]||[]).length);pizarra(c,200,372,d.precio+' cacaos')
    L().letra(c,'Paciencia',430,330,{tam:14});for(let k=0;k<5;k++){L().caja(c,430+k*30,340,24,18,'#21192b');L().caja(c,433+k*30,343,18,12,k<d.pac?['#e8403c','#ff8a2a','#ffd23e','#8cbb45','#4ac88a'][Math.max(0,d.pac-1)]:'#5a4a5a')}}})
 }
 function comprar(m,i,pid,cuanto){
  const q=de(),g=GENERO[pid],e=estado(m,i,pid),enc=encargoDe(m),paraEncargo=enc.activo&&pedido(m).pid===pid
  if(s.cacao<cuanto)return producto(m,i,pid,'No le alcanzan los cacaos.')
  limpiarCanasto()
  let donde
  if(!paraEncargo&&g.da&&COMERCIO.OBJETOS[g.da]&&COMERCIO.dar(s,g.da,1))donde='Va a la mochila.'
  else{if(q.canasto.length>=10)return producto(m,i,pid,'El canasto va lleno: entregue o coma algo primero.')
   q.canasto.push({pid,m,q:e.q,mad:e.mad===null?0:e.mad,pagado:cuanto,dia:hoy()});donde=paraEncargo?'Guardado en el canasto para '+MERCADO[m].quien+'.':'Va al canasto.'}
  s.cacao-=cuanto;q.fiel[m+':'+i]=(q.fiel[m+':'+i]||0)+1;q.compras++
  if(llegaHoy(m,i)&&pid===MERCADO[m].especial.pid)q.llegados++
  sound('win');save()
  puesto(m,i,'«¡Gracias! '+g.n+' por '+cuanto+'.» '+donde)
 }
 function libreta(m,volver){
  const v=de().visto,M=MERCADO[m],filas=Object.keys(v).filter(k=>k.startsWith(m+'|')&&v[k].j===hoy()).map(k=>{const pid=k.split('|')[1];return GENERO[pid].n+': '+Object.entries(v[k].e).sort((a,b)=>a[1][0]-b[1][0]).map(([i,[p,q]])=>p+' ('+M.puestos[i]+(q?', '+['','malo','flojo','regular','bueno','de primera'][q]:'')+')').join(' · ')})
  RONDA.mostrar({titulo:'Libreta de precios',subtitulo:M.nombre+' · '+mesDe(hoy()),texto:filas.join(' — ')||'Todavía no ha visto precios hoy.',volver,acciones:[['Cerrar la libreta',volver]]})
 }
 function canasto(volver){
  const caidos=limpiarCanasto(),q=de()
  const texto=(caidos?'Algo se echó a perder y hubo que botarlo. ':'')+(q.canasto.map(c=>{const a=ahora(c);return GENERO[c.pid].n+' ('+comoEsta(a)+', pagó '+c.pagado+')'}).join(' · ')||'El canasto está vacío.')
  const comibles=q.canasto.map((c,k)=>[c,k]).filter(([c])=>['fruta','queso'].includes(GENERO[c.pid].tipo))
  RONDA.mostrar({titulo:'Mi canasto',subtitulo:q.canasto.length+' de 10',texto,volver,acciones:[...comibles.slice(0,4).map(([c,k])=>['Comerse: '+GENERO[c.pid].n,()=>{q.canasto.splice(k,1);save();avisar(['¡Uy! Estaba verde y le trabó la boca.','Pintón: se deja comer.','Dulcísimo. Valió cada cacao.','Pasado... pero para jugo servía.'][Math.min(3,ahora(c).mad)]);canasto(volver)}]),['Volver',volver]]})
 }

 // ───── En el mundo: pizarras de precio, lo recién llegado, el cartel del encargo y los pregones.
 const aqui=()=>MERCADO[plano().id]?plano().id:null
 function figuras(l){
  const m=l.id;if(!MERCADO[m])return []
  const q=de(),r=[]
  for(let i=0;i<16;i++){
   const x=COLS[i%4]*T+8,y=FILAS[Math.floor(i/4)]*T,pid=MERCADO[m].genero[i][0]
   r.push({y:y+31,dibuja(){box(x-2,y+9,30,20,'#c8965a');box(x,y+11,26,16,'#24382c');L().letra(ctx,precio(m,i,pid),x+13,y+24,{tam:13,lado:'center',color:'#fff6e0',borde:null})}})
  }
  const a=q.aviso[m]
  if(a&&a.dia===hoy()){const i=MERCADO[m].especial.i,x=COLS[i%4]*T+80,y=FILAS[Math.floor(i/4)]*T
   r.push({y:y+32,dibuja(){box(x-62,y+2,30,18,'#8a5a34');box(x-60,y-4,26,8,'#e82c40');box(x-56,y-7,8,5,'#3f7a34');box(x-60,y-72,124,20,'#21192b');box(x-58,y-70,120,16,'#ffd23e');L().letra(ctx,'RECIÉN LLEGADO',x+2,y-57,{tam:12,lado:'center',color:'#5a1a20',borde:null})}})}
  // La pizarra junto a la entrada: lo que va cocinando quien hace los encargos.
  const n0=encargoDe(m).n
  if(n0){const x=(m==='mercado-caracas'?11:m==='mercado-maracaibo'?16:12)*T,y=(m==='mercado-barquisimeto'?18:19)*T
   r.push({y:y+20,dibuja(){box(x,y-6,28,30,'#8a5a34');box(x+3,y-3,22,20,'#24382c');L().letra(ctx,'x'+n0,x+14,y+12,{tam:12,lado:'center',color:'#ffd23e',borde:null});box(x+2,y+24,4,6,'#5a3a24');box(x+22,y+24,4,6,'#5a3a24')}})}
  return r
 }
 const GRITOS={'mercado-caracas':['¡{n} a {p}, chamo!','¡Lleve {n}, a {p}!','¡{n}! ¡A {p} y se acaban!'],'mercado-maracaibo':['¡{n} a {p}, primo!','¡Vení por {n}! ¡A {p}!','¡Mirá {n}, a {p}!'],'mercado-barquisimeto':["¡Na'guará! {n} a {p}",'¡{n} a {p}, vaya pues!','¡A {p} {n}, mijo!']}
 function pregon(){
  const m=aqui();if(!m)return null
  const turno=motion.matches?0:Math.floor(now()/3500),cerca=[]
  for(let i=0;i<16;i++){const x=COLS[i%4]+2,y=FILAS[Math.floor(i/4)]-1;if(Math.abs(x-s.x)<=8&&Math.abs(y-s.y)<=5)cerca.push(i)}
  if(!cerca.length)return null
  const i=cerca[turno%cerca.length],l=listaDe(m,i),pid=llegaHoy(m,i)?l[0]:l[turno%l.length]
  return {i,t:GRITOS[m][turno%3].replace('{n}',GENERO[pid].n).replace('{p}',precio(m,i,pid))}
 }
 function techo(){
  if(dialogue)return
  const r=pregon();if(!r)return
  const x=COLS[r.i%4]*T+80,y=FILAS[Math.floor(r.i/4)]*T-62,w=r.t.length*8+16
  box(x-w/2-2,y-2,w+4,24,'#21192b');box(x-w/2,y,w,20,'#fff6e0');box(x-4,y+20,8,5,'#fff6e0')
  L().letra(ctx,r.t,x,y+15,{tam:13,lado:'center',color:'#5a1a2a',borde:null})
 }
 function hablar(v){
  const m=aqui();if(!m||!v?.g)return false
  const i=MERCADO[m].puestos.indexOf(v.g.nombre)
  if(i>=0){puesto(m,i);return true}
  if(v.g.nombre===MERCADO[m].quien)return darEncargo(m)
  return false
 }
 function llama(v){
  const m=aqui();if(!m||v?.g?.nombre!==MERCADO[m].quien)return null
  const q=encargoDe(m);return !q.activo?'#ff9fb0':de().canasto.some(c=>cumple(c,pedido(m)))?'#92efda':null
 }

 FASE8.modulo({id:ID,
  nuevo:()=>({visto:{},revisado:{},harto:{},pacto:{},dia:-1,fiel:{},canasto:[],aviso:{},encargos:{},compras:0,servidos:0,llegados:0}),
  hablar,llama,figuras,cielo:techo,
  noticias(){
   const a=de().aviso
   for(const m in a)if(MERCADO[m]&&a[m].dia>=hoy())return [a[m].dia===hoy()?'¡Hoy llegaron '+GENERO[MERCADO[m].especial.pid].n.toLowerCase()+' a '+MERCADO[m].nombre+'!':'En '+MERCADO[m].nombre+' esperan '+GENERO[MERCADO[m].especial.pid].n.toLowerCase()+' para '+mesDe(a[m].dia)+'.']
   return []
  },
  diario:()=>[{n:'Los mercados grandes',cara:'bodeguera',si:()=>de().compras>0,
   cuenta:()=>'Encargos cumplidos: '+de().servidos+'. Compras: '+de().compras+'.',
   dice:()=>de().servidos>=6?'En Quinta Crespo, Las Pulgas y Terepaima ya le guardan el puesto y la confianza.':'Mirar, apretar y comparar antes de pagar: en el mercado el que apura paga doble.'}],
  final:()=>{const q=de();return q.servidos>=2?[{orden:61,quien:'Doña Carmela',texto:'El sancocho del domingo salió completo: usted escoge mejor que yo, y regatea sin que nadie se ofenda.',lugar:'mercado-caracas',x:12,y:12,gente:['abuela'],hora:9,pueblo:'caracas'}]:[]},
 })
 return {MERCADO,GENERO,ENCARGOS,estado,precio,humor,puesto,producto,regateo,comprar,cuando,darEncargo,libreta,canasto,pregon,figuras,hablar,ahora,pedido,encargoDe}
})()
