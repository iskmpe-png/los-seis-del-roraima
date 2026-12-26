'use strict'
// Fase 08 · 16. Los Andes por alturas: el valle de las papas, la laguna de los frailejones y el paso de la nieve. Arriba los
// Seis se ponen chaqueta y bufanda en su propia figura, echan vapor al respirar y el frío cansa hasta que lo arregla un fogón
// o algo caliente. En cada estación del camino hay un oficio que hacer con las manos.
;(()=>{
const VALLE='f8-montana-valle',LAGUNA='f8-montana-laguna',CUMBRE='f8-montana-cumbre',CASA='f8-montana-casa',REFUGIO='f8-montana-refugio'
const RUFINA='f8-montana-rufina',EULOGIO='f8-montana-eulogio',YASMIN='f8-montana-yasmin'
const NIVEL={[VALLE]:1,[CASA]:1,[LAGUNA]:2,[REFUGIO]:2,[CUMBRE]:3,'ruta-paramo':2,'int-refugio':2}
const DENTRO=[CASA,REFUGIO,'int-refugio']
const ABRIGADOS=['ayari','yaco','chelo','maru','goyo','rosi','kaiy']
const MATAS=[[21,18],[23,20],[25,18],[27,19],[29,18],[30,20]],FLORES=[[30,13],[22,14],[31,12]],HITOS=[[17,7],[19,13],[14,17]]
const FRAILES=[[3,8,42],[16,10,96],[9,19,155],[28,15,73]]
const Q=()=>FASE8.de('montana'),dia=()=>FASE8.jornada(),nivel=(id=s.lugar)=>NIVEL[id]||0
const hoy=k=>{const q=Q();if(q.fecha!==dia()){q.fecha=dia();q.hecho={};q.matas=0;q.flores=0;q.hitos=0;q.lena=0}return k===undefined?q:!!q.hecho[k]}
const marca=k=>{hoy().hecho[k]=1;sync();save()}
const habla=(id,nombre,t,f)=>{say(t,id,nombre);if(f)dialogue.luego=f}
const listo=()=>MENU.cerrar()

// ───── El frío: sube andando por lo alto, más de noche y con agua; el fogón y lo caliente lo quitan.
function abriga(t){const q=Q();q.frio=0;q.helado=0;if(t)avisar(t);sync();save()}
function enfria(n){
 const q=Q(),antes=q.frio
 q.frio=Math.max(0,Math.min(100,q.frio+n*(q.ruana&&n>0?.5:1)))
 if(antes<70&&q.frio>=70)avisar('◆ Los dedos ya no responden. Busquen un fogón o algo caliente antes de ponerse a trabajar.')
 if(q.frio>=100&&!q.helado){q.helado=1;for(const h of s.heroes)if(h.hp>0)h.hp=Math.max(1,Math.round(h.hp*.8));sync();avisar('◆ El frío les cobró un poco de vida. Hay fogón en la casa de Rufina y en el refugio.')}
}
const puede=()=>{if(Q().frio<70)return true;habla(s.lider,'','3:Con las manos así de heladas no puedo. Primero algo caliente.');return false}

// ───── Valle: la cosecha de Rufina y la capillita.
function mata(i){
 if(!puede())return
 const q=hoy();q.matas|=1<<i;sound('menu');const n=MATAS.filter((_,j)=>q.matas>>j&1).length;enfria(4)
 avisar(n<MATAS.length?'Salieron papas. Al canasto: '+n+' de '+MATAS.length+' matas.':'El canasto está lleno. Llévenselo a Rufina.');save()
}
const cosechadas=()=>MATAS.filter((_,j)=>hoy().matas>>j&1).length
function rufina(){
 const q=hoy()
 MENU.abrir('Rufina, que siembra cuesta arriba',[
  {n:q.hecho.papas?'La cosecha de hoy (entregada)':cosechadas()===MATAS.length?'Entregar el canasto de papas':'Ayudar con la papa ('+cosechadas()+' de '+MATAS.length+')',f:()=>{listo()
    if(q.hecho.papas)return habla(RUFINA,'Rufina','0:Ya por hoy está. La tierra también descansa, sumercé.')
    if(cosechadas()<MATAS.length)return habla(RUFINA,'Rufina','0:Abajo, en los surcos de la derecha. Arranque las matas que ya están amarillas, ¿oyó?|1:La que está verde no se toca, que no se ha criado.')
    marca('papas');q.cosechas++;COMERCIO.ganar(s,22);sound('win');habla(RUFINA,'Rufina','1:¡Ave María, qué canasto! Usted sí sirve para el campo.|0:Tenga sus veintidós cacaos, que aquí el trabajo se paga.')}},
  {n:'Un guarapo caliente',f:()=>{listo();abriga();sound('win');habla(RUFINA,'Rufina','1:Guarapo de panela con hierbabuena. Tómelo soplado, que quema.')}},
  {n:'¿Y el telar?',f:()=>{listo();habla(RUFINA,'Rufina','0:Adentro está. Si saca la lista como es, se lleva la ruana puesta.|0:Era de mi taita. Abriga por dos.')}},
  {n:'¿Cómo se sube al pico?',f:()=>{listo();habla(RUFINA,'Rufina','0:Por las lajas, arriba, hasta la laguna, y de ahí otro tanto.|3:Y abríguese: allá arriba el frío no saluda, entra.')}},
 ])
}
function flor(i){const q=hoy();q.flores|=1<<i;sound('menu');avisar('Una flor de páramo caída. Van '+FLORES.filter((_,j)=>q.flores>>j&1).length+' de 3 para la capillita.');save()}
function capilla(){
 const q=hoy()
 if(q.hecho.capilla){avisar('La velita sigue prendida.');return}
 if(q.flores!==7){habla(s.lider,'','0:Una capillita de la Virgen con un frasco vacío. Hay flores de páramo caídas por ahí; tres harían un ramo.');return}
 marca('capilla');q.velas++;restore();abriga();sound('magia');habla(s.lider,'','1:Puse el ramo y prendí la velita. Se siente tibio, aquí al reparo.|0:◆ El grupo recuperó la vida y el calor.')
}

// ───── Casa: el telar. Se mira la lista de colores, se esconde y se repite.
const HILOS=[['Rojo','#c8443c'],['Amarillo','#ffd23e'],['Azul','#3a76a0'],['Blanco','#f4ecd8'],['Verde','#4a8a5a']]
const lista=()=>Array.from({length:6},(_,i)=>FASE8.azar('telar'+dia()+':'+i,5))
function telar(){
 if(!puede())return
 const L=lista();let puestas=[],mirando=true,dice='Mire bien la muestra: seis listas, en este orden.'
 function pon(i){
  if(L[puestas.length]!==i){puestas=[];dice='Esa no iba ahí. Se destejió: empiece otra vez (o mire la muestra).';sound('menu');return pinta()}
  puestas.push(i);sound('menu')
  if(puestas.length===6){const q=hoy();if(!q.ruana){q.ruana=1;dice='¡Igualita! Rufina le echa la ruana al hombro: el frío pega la mitad.';sound('win')}else if(!q.hecho.telar){COMERCIO.ganar(s,15);dice='Pareja y apretada. Quince cacaos.';sound('win')}else dice='Quedó bonita.';q.tejidos++;marca('telar')}
  pinta()
 }
 function pinta(){const fin=puestas.length===6;RONDA.mostrar({titulo:'El telar de Rufina',subtitulo:mirando?'La muestra':fin?'Terminado':'Lista '+(puestas.length+1)+' de 6',texto:dice,
  acciones:mirando?[['Ya me la sé',()=>{mirando=false;dice='Ahora de memoria, de arriba abajo.';pinta()}]]:fin?[['Levantarse del telar',()=>RONDA.salir()]]:[...HILOS.map(([n],i)=>[(i+1)+'. '+n,()=>pon(i)]),['Mirar la muestra',()=>{mirando=true;puestas=[];dice='La muestra otra vez.';pinta()}]],
  tecla:k=>{const i=+k-1;if(!mirando&&!fin&&i>=0&&i<5){pon(i);return true}return false},
  pintar:(c,t)=>{const Z=FASE8.lapiz;Z.lamina(c,'f8-cielo-l-telar')
   const ver=mirando?L:puestas
   ver.forEach((h,i)=>{const y=72+i*47;pieza(c,'lista'+h,144,y);if(mirando){Z.caja(c,270,y+9,100,24,'#21192b');Z.letra(c,HILOS[h][0],320,y+27,{lado:'center',tam:15,color:HILOS[h][1]})}})
   if(!mirando&&!fin){const y=72+puestas.length*47,k=motion.matches?.5:.5+.5*Math.sin(t/420);pieza(c,'lanzadera',150+k*250,y+6)}}})}
 pinta()
}

// ───── Laguna: contar años en los frailejones y marcar el camino con hitos.
function fraile(i){const [,,cm]=FRAILES[i];Q().medidos|=1<<i;save();habla(s.lider,'','0:Le medí con la cuerda: '+cm+' centímetros de pura hoja peluda, desde la tierra.|0:Crece como un centímetro al año.')}
function yasmin(){
 const q=hoy()
 MENU.abrir('Yasmín, guardaparques del refugio',[
  {n:'Un chocolate caliente ('+(q.hecho.chocolate?'4 cacaos':'el primero va por la casa')+')',f:()=>{listo();if(q.hecho.chocolate){if(s.cacao<4)return habla(YASMIN,'Yasmín','3:Hoy no le alcanza, chino. Arrímese a la estufa.');s.cacao-=4}marca('chocolate');abriga();sound('win');habla(YASMIN,'Yasmín','1:Chocolate con queso adentro. No me mire así y pruébelo.')}},
  {n:q.sabia?'Los frailejones':'¿Cuál es el frailejón más viejo?',f:()=>{listo()
    if(q.sabia)return habla(YASMIN,'Yasmín','1:Ciento cincuenta y cinco años. Ese ya estaba ahí cuando su bisabuela gateaba.|0:Por eso no se arrancan.')
    if(q.medidos!==15)return habla(YASMIN,'Yasmín','0:Afuera hay cuatro que tengo marcados. Mídalos y me dice cuántos años tiene el más viejo.|0:Pista: crecen un centímetro por año, más o menos.')
    MENU.abrir('¿Cuántos años tiene el más viejo?',[42,96,155,73].map(n=>({n:n+' años',f:()=>{listo();if(n!==155)return habla(YASMIN,'Yasmín','3:Mm, no. Compare otra vez las cuerdas.');q.sabia=1;COMERCIO.ganar(s,18);save();sync();sound('win');habla(YASMIN,'Yasmín','1:¡Eso! Siglo y medio creciendo callado. Dieciocho cacaos del fondo del parque.')}})))}},
  {n:q.lena===7?'La estufa ya quedó prendida':'¿En qué le ayudamos?',f:()=>{listo();habla(YASMIN,'Yasmín',q.lena===7?'1:Con esa candela duermo como una marmota.':'0:La estufa se apagó. La leña está afuera, al lado. Primero chamiza, después rama, y el tronco de último.')}},
 ])
}
const apilados=()=>HITOS.filter((_,j)=>hoy().hitos>>j&1).length
function hito(i){
 if(!puede())return
 const q=hoy();q.hitos|=1<<i;sound('menu');enfria(3)
 if(apilados()===3&&!q.hecho.hitos){marca('hitos');COMERCIO.ganar(s,14);sound('win');avisar('◆ El camino quedó marcado para el que suba con neblina. En el último hito había catorce cacaos.')}else avisar('Piedra sobre piedra: hito '+apilados()+' de 3.')
 save()
}

// ───── Refugio: la leña y la estufa.
function cargarLena(){const q=hoy();if(q.lena===7){avisar('Ya la estufa tiene con qué.');return}q.carga=1;sound('menu');enfria(3);avisar('Van cargados de chamiza, ramas y un tronco. A la estufa del refugio.');save()}
function estufa(){
 const q=hoy()
 if(q.lena===7){abriga('Se calientan las manos junto a la estufa.');return}
 if(!q.carga){habla(s.lider,'','3:La estufa está fría y sin leña. La pila está afuera, al lado del refugio.');return}
 const orden=['Chamiza seca','Ramas','El tronco']
 MENU.abrir('Armar la candela (queda '+(3-[1,2,4].filter(b=>q.lena&b).length)+' por poner)',[2,0,1].map(i=>({n:orden[i],f:()=>{listo()
  const van=[1,2,4].filter(b=>q.lena&b).length
  if(i!==van){q.lena=0;sound('menu');habla(s.lider,'',i===2?'3:El tronco encima de nada no prende. Humo y ya. Hay que armarla de nuevo.':'3:Así se ahoga la candela. De menor a mayor: otra vez.');return}
  q.lena|=1<<i;sound('menu')
  if(q.lena===7){q.carga=0;q.fuegos++;abriga();COMERCIO.dar(s,'vela',1);sound('win');habla(YASMIN,'Yasmín','1:¡Quedó rugiendo! Tenga una vela del cajón, por si la bajada se le hace noche.')}else{save();estufa()}}})))
}

// ───── Paso de la nieve: repartir la carga de la mula.
// Piezas de arte/f8-cielo-laminas.mjs, por su esquina y a escala 2.
const REC={mula:[48,32,112,112],lanzadera:[184,148,48,14]};for(let i=0;i<5;i++){REC['bulto'+i]=[168+i*40,32,36,32];REC['lista'+i]=[0,148+i*22,178,21]}
function pieza(c,n,x,y){urge('f8-cielo-piezas');const im=ART['f8-cielo-piezas'],[a,b,w,h]=REC[n];if(im)spr(c,im,a,b,w,h,Math.round(x),Math.round(y),2)}
const BULTOS=[['Papa',8],['Queso',3],['Panela',5],['Lana',4],['Trigo',6]]
function mula(){
 if(!puede())return
 const q=hoy();if(q.hecho.mula){avisar('La mula va pareja y contenta. Hasta mañana.');return}
 const lado=[0,0,0,0,0];let dice='Cinco bultos, dos costados. Si un lado pesa más, la mula se echa.'
 // En el suelo van en fila; en la mula se apilan sobre el costado que les toca.
 const sitio=i=>{const d=lado[i];if(!d)return [84+i*118,340];const n=lado.slice(0,i).filter(z=>z===d).length;return [(d===1?232:408)+(d===1?-1:1)*(n%2)*54,262-Math.floor(n/2)*50]}
 const peso=d=>BULTOS.reduce((a,b,i)=>a+(lado[i]===d?b[1]:0),0)
 function mueve(i){lado[i]=(lado[i]+1)%3;sound('menu');const a=peso(1),b=peso(2)
  if(!lado.includes(0)){if(a===b){marca('mula');q.cargas++;COMERCIO.ganar(s,26);COMERCIO.dar(s,'queso-mano',1);sound('win');dice='Trece y trece. La mula echa a andar sola. Eulogio paga 26 cacaos y un queso.'}else dice='Se ladea para el lado '+(a>b?'izquierdo':'derecho')+'. Cambie algún bulto.'}else dice='Izquierda '+a+' · derecha '+b+'.'
  pinta()}
 function pinta(){const fin=!!hoy().hecho.mula,a=peso(1),b=peso(2);RONDA.mostrar({titulo:'La carga de la mula',subtitulo:'Izquierda '+a+' kilos·derecha '+b,texto:dice,
  acciones:fin?[['Listo',()=>RONDA.salir()]]:BULTOS.map(([n,p],i)=>[(i+1)+'. '+n+' ('+p+') → '+['en el suelo','izquierda','derecha'][lado[i]],()=>mueve(i)]),
  tecla:k=>{const i=+k-1;if(!fin&&i>=0&&i<5){mueve(i);return true}return false},
  tocar:(x,y)=>{const i=BULTOS.findIndex((_,i)=>{const [a,b]=sitio(i);return Math.abs(a-x)<36&&Math.abs(b-y)<34});if(!fin&&i>=0)mueve(i)},
  pintar:c=>{const Z=FASE8.lapiz;Z.lamina(c,'f8-cielo-l-mula')
   // La mula se ladea hacia el costado que más pesa.
   c.save();c.translate(320,392);c.rotate(Math.max(-9,Math.min(9,(b-a)*1.1))*Math.PI/180);c.translate(-320,-392)
   pieza(c,'mula',208,172);BULTOS.forEach(([n],i)=>{if(lado[i]){const [x,y]=sitio(i);pieza(c,'bulto'+i,x-36,y-32)}});c.restore()
   BULTOS.forEach(([n,p],i)=>{const [x,y]=sitio(i);if(!lado[i]){oval(c,x,y+30,34,8,'#2a183a55');pieza(c,'bulto'+i,x-36,y-32);Z.letra(c,n+' '+p,x,y+48,{lado:'center',tam:13})}})
   for(const [x,v] of [[96,a],[544,b]]){Z.caja(c,x-52,18,104,34,'#21192b');Z.caja(c,x-50,20,100,30,fin?'#4a8a5a':'#6a4a5a');Z.letra(c,v+' kilos',x,41,{lado:'center',tam:17})}}})}
 pinta()
}
function mirador(){
 const q=Q();if(!q.cima){q.cima=1;COMERCIO.ganar(s,20);save();sync()}
 habla(s.lider,'','1:¡Miren eso! Las lagunas parecen monedas y Mérida, un pesebre.|0:'+(night()?'De noche se ven los pueblos como brasas.':'Al fondo, muy lejos, brilla el lago de Maracaibo.'))
}

// ───── La capa de abrigo: se cose sobre la hoja que cada quien lleve puesta y se quita al bajar.
const puestas=new Map()
function vestir(si){
 for(const id of ABRIGADOS)for(const k of ['anda','pasos']){
  const n=k+'-'+id,capa='f8-montana-abrigo-'+k+'-'+id,p=puestas.get(n)
  if(!si){if(p){if(ART[n]===p.puesta)ART[n]=p.base;puestas.delete(n)}continue}
  const base=ART[n]
  if(!base){pide(n);continue}
  if(p&&base===p.puesta)continue
  const ab=ART[capa];if(!ab){pide(capa);continue}
  const c=surface(ab.width,ab.height),g=c.getContext('2d');g.drawImage(base,0,0);g.drawImage(ab,0,0);ART[n]=c;puestas.set(n,{base,puesta:c});FASE8.debajo.set(c,base)
 }
}
let frioAl=0

FASE8.modulo({id:'montana',
 nuevo:()=>({frio:0,helado:0,ruana:0,fecha:-1,hecho:{},matas:0,flores:0,hitos:0,lena:0,carga:0,medidos:0,sabia:0,cosechas:0,velas:0,tejidos:0,cargas:0,fuegos:0,cima:0,subido:0}),
 objetos:[
  {k:'subida',en:l=>l.id==='andes',cerca:l=>[l.entrada.x-3,l.entrada.y-3],n:()=>'Camino de piedra al páramo',arte:[7,0],usar:()=>{if(FASE8.pasar(VALLE,null,'El camino de piedra')&&!Q().subido){Q().subido=1;save()}}},
  ...MATAS.map(([x,y],i)=>({k:'mata'+i,en:l=>l.id===VALLE,fijo:()=>[x,y],si:()=>!(hoy().matas>>i&1),n:()=>'Sacar las papas',arte:[0,0],usar:()=>mata(i)})),
  ...FLORES.map(([x,y],i)=>({k:'flor'+i,en:l=>l.id===VALLE,fijo:()=>[x,y],si:()=>!(hoy().flores>>i&1)&&!hoy('capilla'),n:()=>'Recoger la flor caída',arte:[1,0],usar:()=>flor(i)})),
  ...HITOS.map(([x,y],i)=>({k:'hito'+i,en:l=>l.id===LAGUNA,fijo:()=>[x,y],n:()=>hoy().hitos>>i&1?'Hito armado':'Armar un hito',arte:[6,0],usar:()=>hoy().hitos>>i&1?avisar('Este hito ya está firme.'):hito(i)})),
  {k:'mula',en:l=>l.id===CUMBRE,fijo:()=>[18,11],n:()=>'Acomodar la carga de la mula',arte:[2,0],usar:mula},
  {k:'canasto',en:l=>l.id===VALLE,fijo:()=>[10,7],si:()=>cosechadas()>0,n:()=>'El canasto',arte:[5,0],usar:()=>avisar('Matas cosechadas: '+cosechadas()+' de '+MATAS.length+'.')},
 ],
 gente:[
  {k:'rufina',en:l=>l.id===VALLE,fijo:()=>[9,7],id:RUFINA,nombre:'Rufina',dice:()=>Q().frio>=40?'3:¡Mírese esa nariz colorada! Venga, que hay guarapo.':night()?'0:Ya oscureció. Aquí se acuesta uno con las gallinas y se levanta con el frío.':'1:Buenas tardes le dé Dios. Siga, que está en su casa.',abre:rufina,pide:()=>!hoy('papas')&&cosechadas()===MATAS.length},
  {k:'eulogio',en:l=>l.id===CUMBRE,fijo:()=>[21,12],id:EULOGIO,nombre:'Eulogio',dice:()=>'0:Treinta años pasando queso por este filo. La mula sabe más que yo, pero no sabe contar.',abre:()=>MENU.abrir('Eulogio, arriero del paso',[
    {n:'Ayudar con la carga',f:()=>{listo();mula()}},
    {n:'Un sorbo de aguamiel caliente',f:()=>{listo();abriga();sound('win');habla(EULOGIO,'Eulogio','1:Del termo. Caliente hasta las uñas, ¿sí o qué?')}},
    {n:'¿Qué se ve desde la baranda?',f:()=>{listo();habla(EULOGIO,'Eulogio','0:Asómese. Si hay suerte y no hay neblina, se ve medio mundo, mano.')}}]),pide:()=>!hoy('mula')},
  {k:'yasmin',en:l=>l.id===REFUGIO,fijo:()=>[7,4],id:YASMIN,nombre:'Yasmín',dice:()=>Q().frio>=40?'3:Siéntese antes de que se me desmaye. El páramo no es juego.':'1:¡Bienvenidos! Anótense en el cuaderno, que así sé a quién ir a buscar.',abre:yasmin,pide:()=>!Q().sabia},
 ],
 cosas(l){
  const r=[],pon=(x,y,n,f)=>r.push({tipo:'sitio',x,y,n,o:{usar:f},lejos:1})
  if(l.id===VALLE){pon(26,11,'La capillita',capilla);pon(27,11,'La capillita',capilla)}
  if(l.id===CASA){pon(12,3,'Sentarse al telar',telar);pon(2,3,'Calentarse en el fogón',()=>abriga('Se calientan las manos en el fogón de leña.'))}
  if(l.id===LAGUNA){FRAILES.forEach(([x,y],i)=>pon(x,y,'Medir el frailejón',()=>fraile(i)));pon(26,13,'Cargar leña',cargarLena);pon(27,13,'Cargar leña',cargarLena)}
  if(l.id===REFUGIO)pon(2,3,'La estufa de leña',estufa)
  if(l.id===CUMBRE)for(const x of [18,20,22])pon(x,5,'Asomarse al mirador',mirador)
  return r
 },
 llegar(l){
  const n=NIVEL[l.id]
  vestir(!!n)
  if(n&&!Q().visto){Q().visto=1;avisar('◆ Aquí arriba el aire corta: los muchachos se echan la chaqueta y la bufanda.')}
  if(!n&&s.f8?.montana){Q().frio=0;Q().helado=0}
 },
 pisar(){const n=nivel();if(!n||DENTRO.includes(s.lugar))return;enfria(n*.22*(night()?1.7:1)*(llueve()?1.5:1))},
 vivir(dt){
  const n=nivel()
  vestir(!!n)
  if(n&&DENTRO.includes(s.lugar)&&(frioAl+=dt)>600){frioAl=0;if(Q().frio>0)enfria(-12)}
 },
 cielo(l){
  if(!NIVEL[l.id]||DENTRO.includes(l.id)||motion.matches)return
  const p=posicion(),t=now(),quienes=[{x:p.x,y:p.y,dir:s.dir},...sequito().map(f=>({x:f.x,y:f.y,dir:f.dir??s.dir}))]
  quienes.forEach((q,i)=>{const k=((t+i*710)%2300)/900;if(k>1)return
   const dx=q.dir===1?-1:q.dir===2?1:0,x=q.x+dx*(9+k*12)+(dx?0:4+k*5),y=q.y-19-k*9+(q.dir===3?-6:0)
   ctx.globalAlpha=.75*(1-k);oval(ctx,Math.round(x),Math.round(y),2+k*4,2+k*3,'#f4f8ff');oval(ctx,Math.round(x+dx*4+3),Math.round(y-2),1+k*3,1+k*2,'#ffffff');ctx.globalAlpha=1})
 },
 encima(l){
  if(!NIVEL[l.id]||mode!=='world')return
  const f=Q().frio,x=10,y=66,Z=FASE8.lapiz
  if(f<8)return
  if(f>=70)for(let i=0;i<24;i++){const k=i*27;box(k,0,14,4+(i*7)%9,'#dfe8fa88');box(626-k,412-(i*5)%9,14,4+(i*5)%9,'#dfe8fa88')}
  box(x,y,116,18,'#21192bdd');box(x+38,y+5,72,8,'#3a2e48');box(x+38,y+5,Math.round(72*f/100),8,f<40?'#8ac8e8':f<70?'#5a9ae8':'#c8d8ff')
  Z.letra(ctx,'Frío',x+6,y+13,{tam:11})
 },
 secretos:l=>l.id===CUMBRE&&!Q().cima?[{x:20,y:6,luz:'azul'}]:[],
 noticias:()=>Q().subido&&!Q().ruana?['Rufina, la del camino de piedra, tiene una ruana para quien sepa tejer.']:[],
 diario:()=>[{n:'El camino de piedra',cara:()=>RUFINA,si:()=>!!Q().subido,dice:()=>{const q=Q();return ['Cosechas: '+q.cosechas+' · tejidos: '+q.tejidos+' · cargas de mula: '+q.cargas+'.',q.ruana?'La ruana de Rufina abriga por dos.':'En el telar de Rufina falta una lista por aprender.',q.sabia?'El frailejón más viejo tiene 155 años.':'Yasmín quiere saber cuál frailejón es el más viejo.',q.cima?'Subieron hasta la baranda del paso.':'El paso de la nieve queda arriba de la laguna.']}}],
 final:()=>{const q=Q();return q.cosechas+q.tejidos+q.cargas+q.fuegos?[{orden:47,quien:'Rufina, en el páramo',texto:'Sembró la papa nueva y apartó la primera para los muchachos. La ruana, esa sí, no la pide de vuelta.',lugar:VALLE,pueblo:'andes',x:11,y:9,gente:[RUFINA],hora:8}]:[]},
 sitios:{NIVEL,MATAS,FLORES,HITOS,FRAILES,puestas,vestir,lista,rufina,yasmin,enfria,BULTOS}
})
})()
