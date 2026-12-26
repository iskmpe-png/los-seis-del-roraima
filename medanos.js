'use strict'
// Fase 08 · 15. Los Médanos en movimiento. Las dunas amanecen cada jornada en otro sitio (siempre igual para el mismo día),
// tapan y destapan lo que se tragaron, el viento borra las huellas, hay espejismos, un ventarrón que se vence mirando
// las banderas y noches para buscar el sur en las estrellas.
;(()=>{
const PLAYA='f8-medanos-dunas',CASA='f8-medanos-casa',TONA='f8-medanos-tona',HOJA='f8-medanos'
// Lo que la arena guarda: casilla, celda de la hoja y los días (jornada%3) en que asoma.
const HUECOS={llave:{p:[8,17],col:3,dias:[0],n:'una llave de cobre'},medalla:{p:[25,13],col:4,dias:[1],n:'una medallita'},retrato:{p:[28,7],col:5,dias:[2],n:'un retrato'},
 ancla:{p:[15,9],col:7,dias:[0,2],n:'un ancla'},tinaja:{p:[32,20],col:6,dias:[1,2],n:'una tinaja'},campana:{p:[13,22],col:11,dias:[0,1],n:'una campanita'}}
const RESTOS=['llave','medalla','retrato'],MUROS=[[20,11,1,[0,2]],[24,19,2,[1]]]
// Dónde duerme cada duna: tapando su hueco o corrida cuatro casillas a sotavento.
const BANDERAS=[[18,21],[15,15],[11,11]],RANCHO=[7,10],UMBRAL=[22,16],ESTERA=[33,7],JAGUEY=[31,12],FALSOS=[{p:[24,6],col:0},{p:[9,13],col:1},{p:[33,23],col:0}]
const Q=()=>FASE8.de('medanos'),dia=()=>FASE8.jornada()
const asoma=k=>HUECOS[k].dias.includes(dia()%3)
const viento=()=>FASE8.azar('viento'+dia(),2)?1:-1
const aqui_=()=>s.lugar===PLAYA
const farol=()=>FASE8.tiene('farol')&&!!FASE8.de('farol').tengo
const hay=k=>asoma(k)&&!Q().sacado[k]
let huellas=[],granos=[],pasos=0,ventoso=false
const habla=(t,f)=>{say(t,TONA,'Misia Toña');if(f)dialogue.luego=f}
const reposa=k=>{const h=HUECOS[k],[x,y]=h.p,tapa=!asoma(k);return [x*32+16+(tapa?0:viento()*132),y*32+40+(tapa?0:(k.length%2?-26:30))]}
const vaiven=(i,t)=>motion.matches?0:Math.sin(t/2600+i*2.1)*7

// ───── Las cosas enterradas
function sacar(k){
 const q=Q();if(q.sacado[k])return
 q.sacado[k]=1;sound('win')
 if(k==='ancla'){COMERCIO.ganar(s,15);say('0:Un ancla en mitad de la arena. Aquí hubo mar, o alguien muy perdido.|1:Debajo había quince cacaos.',s.lider,'')}
 else if(k==='campana'){COMERCIO.dar(s,'campanita',1);say('1:¡Una campanita de chivo! Todavía suena.',s.lider,'')}
 else say(k==='llave'?'0:Una llave de cobre, tibia del sol. Tiene una M grabada.|0:Misia Toña querrá verla.':k==='medalla'?'0:Una medallita con la Virgen de Guadalupe de El Carrizal.|0:Alguien la perdió barriendo arena.':'0:Un retrato: un señor serio delante de una puerta con marco de madera.|1:¡Se parece a Misia Toña!',s.lider,'')
 sync();save()
}
function tinaja(){
 const q=Q();if(q.tinaja===dia()){avisar('La tinaja ya está vacía. Cuando la arena la vuelva a tapar y destapar, quién sabe.');return}
 q.tinaja=dia();const n=8+FASE8.azar('tinaja'+dia(),18),que=['agua-coco','conserva-coco','vela','semilla'][FASE8.azar('cosa'+dia(),4)]
 COMERCIO.ganar(s,n);COMERCIO.dar(s,que,1);sound('win');avisar('◆ Dentro de la tinaja: '+n+' cacaos y algo más para la mochila.');sync();save()
}
function muro(i){
 const q=Q();q.ruinas|=1<<i;sound('menu')
 say(i?'0:Medio arco de ladrillo. En la clave dice «1926» y debajo, con navaja, «aquí se baila».|3:Mañana no va a estar.':'0:Un pedazo de pared con su ventana. Del lado de adentro todavía hay pintura azul.|0:La arena la presta unos días y la vuelve a guardar.',s.lider,'');save()
}

// ───── Misia Toña
const completos=()=>RESTOS.filter(k=>Q().sacado[k]).length
function tona(){
 const q=Q()
 const cuenta=()=>{q.visto=1;save();habla('0:Mi abuelo Nicanor tenía casa de piedra y molino. Vino un año de brisa y el médano se la comió.|0:No de golpe: un dedo cada noche. Él barría y barría.|3:Se quedaron adentro la llave, mi medalla de niña y el retrato de él.|1:La arena devuelve, pero por turnos. Vuelvan otro día y busquen donde ayer había loma.')}
 if(!q.visto)return habla('0:Buenas. Si vienen a ver la arena, mírenla bien, que mañana es otra.',cuenta)
 MENU.abrir('Misia Toña, chivera de los médanos',[
  {n:completos()===3&&!q.abierta?'Entregar la llave, la medalla y el retrato':'Lo que busca ('+completos()+' de 3)',f:()=>{MENU.cerrar()
    if(q.abierta)return habla('1:La casa ya respira. Está pasando los cardones, hacia el naciente. Entren sin miedo.')
    if(completos()<3)return habla('0:Faltan '+(3-completos())+'. Hoy '+(RESTOS.filter(hay).length?'el viento dejó algo destapado. Caminen.':'está todo tapado. Duerman y miren mañana.'))
    q.abierta=1;save();habla('1:¡La llave del abuelo! Entonces es verdad que la casa sigue ahí.|0:Anoche soñé con el marco de la puerta asomando donde va a salir el sol.|0:Vayan. Yo tengo las rodillas para chivos, no para médanos.')}},
  {n:'¿Cómo se orienta uno aquí?',f:()=>{MENU.cerrar();habla('0:La arena miente, el viento no. Las banderas las puse yo: el trapo señala para donde sopla.|0:Cuando hay ventarrón, sopla para mi rancho. Sigan el trapo y llegan al fogón.')}},
  {n:'¿Y esa agua que se ve allá?',f:()=>{MENU.cerrar();habla('0:Puro reverbero. Uno camina y el agua camina.|1:Menos el jagüey. Ese es terco: los días pares está ahí y se deja beber.')}},
  {n:'Dormir hasta que amanezca',f:()=>{MENU.cerrar();restore();RELOJ.amanecer();huellas=[];q.pasos=0;pasos=0;sync();save();avisar('Amanece en Coro. El viento trabajó toda la noche: las lomas están en otra parte.')}},
  {n:night()?'Mirar el cielo (la estera está arriba, al naciente)':'Esperar la noche',f:()=>{MENU.cerrar();if(night())return habla('1:Suban al médano alto y échense en la estera. Esa es mejor que cualquier cine.');esperar()}},
 ])
}

// ───── La noche y el sur
const CRUZ=[{n:'Gacrux',x:300,y:112},{n:'Ácrux',x:322,y:220},{n:'Mimosa',x:262,y:176},{n:'Imai',x:356,y:154}],RUIDO=[{x:170,y:120},{x:452,y:96},{x:510,y:210},{x:130,y:230}]
function cielo(){
 if(!night())return MENU.abrir('La estera del médano',[{n:'Echarse a esperar las estrellas',f:()=>{MENU.cerrar();esperar();cielo()}},{n:'Ahora no',f:()=>MENU.cerrar()}])
 let toco=[],cursor=0,fase=Q().sur?2:0,dice='Toque las cuatro puntas de la Cruz del Sur.'
 const estrellas=[...CRUZ,...RUIDO]
 const toca=i=>{if(fase)return;if(i>3){dice='Esa no. La cruz es pequeña, apretada y muy brillante.';sound('menu');return}
  if(!toco.includes(i)){toco.push(i);sound('menu')}
  if(toco.length===4){fase=1;dice='Alargue el palo largo, de Gacrux a Ácrux, unas cuatro veces y media. ¿Qué marca queda debajo?';sound('magia');pinta()}else dice=estrellas[i].n+'. Van '+toco.length+' de 4.'}
 const elige=i=>{if(i!==1){dice='Por ahí no. Siga la línea del palo largo hasta el suelo.';sound('menu');return}
  fase=2;if(!Q().sur){Q().sur=1;COMERCIO.ganar(s,20);save();sync()}dice='Ahí está el sur. Con esto no se pierde nadie de noche. +20 cacaos';sound('win');pinta()}
 function pinta(){RONDA.mostrar({titulo:'Estrellas sobre los médanos',subtitulo:fase===2?'El sur, encontrado':'Buscar el sur',texto:'',
  acciones:fase===1?[['El rancho de la izquierda',()=>elige(0)],['El cardón solo',()=>elige(1)],['La loma partida',()=>elige(2)]]:[[fase?'Seguir mirando':'Levantarse',()=>fase?pinta():RONDA.salir()],...fase?[['Levantarse',()=>RONDA.salir()]]:[]],
  tocar:(x,y)=>{const i=estrellas.findIndex(e=>Math.hypot(e.x-x,e.y-y)<22);if(i>=0)toca(i)},
  tecla:k=>{if(fase===1)return false;const d={arrowleft:-1,a:-1,arrowup:-1,w:-1,arrowright:1,d:1,arrowdown:1,s:1}[k];if(d){cursor=(cursor+d+8)%8;return true}if(k==='enter'||k==='e'){toca([4,2,0,5,3,1,6,7][cursor]);return true}return false},
  pintar:(c,t)=>{const L=FASE8.lapiz;L.lamina(c,'f8-cielo-l-medanos')
   for(let i=0;i<170;i++){const x=FASE8.azar('x'+i,320)*2,y=FASE8.azar('y'+i,140)*2,tit=motion.matches?1:(Math.floor(t/400)+i)%11?1:0;if(tit)L.caja(c,x,y,2,2,i%7?'#8a96c8':'#fff3d4')}
   estrellas.forEach((e,i)=>{const r=i<4?6:4;oval(c,e.x,e.y,r+4,r+4,'#fff3d422');const col=toco.includes(i)?'#ffd86a':'#f4f8ff',br=r+4+(motion.matches?0:Math.round(Math.sin(t/300+i)*2));L.caja(c,e.x-br,e.y-1,br*2,2,col+'aa');L.caja(c,e.x-1,e.y-br,2,br*2,col+'aa');L.caja(c,e.x-r+1,e.y-r+3,r*2-2,r*2-6,col);L.caja(c,e.x-r+3,e.y-r+1,r*2-6,r*2-2,col);if([4,2,0,5,3,1,6,7][cursor]===i&&fase===0){c.strokeStyle='#ffd86a';c.lineWidth=2;c.strokeRect(e.x-14,e.y-14,28,28)}})
   if(fase){c.strokeStyle='#ffd86a';c.lineWidth=2;c.setLineDash([6,6]);c.beginPath();c.moveTo(300,112);c.lineTo(322,220);c.lineTo(fase===2?368:322,fase===2?300:220);c.stroke();c.setLineDash([])}
   if(!motion.matches&&Math.floor(t/3200)%3===1){const k=t%3200/3200;if(k<.25)for(let i=0;i<14;i++)L.caja(c,470+k*520-i*7,40+k*220-i*3,4,2,i<3?'#fff8e0':'#8a96c8')}
   L.letra(c,dice,320,398,{lado:'center',tam:14,max:620})}})}
 pinta()
}

// ───── Umbral, casa, jagüey y banderas
function umbral(){FASE8.pasar(CASA,null,'La casa bajo la arena')}
function carta(){
 const q=Q();if(q.carta){avisar('La carta sigue en el baúl. Se la sabe de memoria.');return}
 q.carta=1;COMERCIO.ganar(s,40);COMERCIO.dar(s,'azabache',1);sound('win');save();sync()
 say('0:Una carta: «Si alguien lee esto, barrí hasta que pude. La piedra de moler es para quien tenga maíz».|0:«Nicanor». Y debajo, cuarenta cacaos amarrados en un pañuelo y un azabache.|1:La piedra hay que llevársela a Toña.',s.lider,'')
}
function jaguey(){
 const q=Q();if(q.jaguey===dia()){avisar('El agua sabe a barro y a gloria. Ya bebieron hoy.');return}
 q.jaguey=dia();restore();sound('win');sync();save();say('1:¡Agua de verdad! Fría por debajo. Los chivos ya lo sabían.',s.lider,'')
}
function bandera(){if(ventoso)return agacharse()
 say('0:El trapo apunta '+(viento()>0?'hacia el naciente':'hacia el poniente')+': para allá corre hoy la arena.|0:Las lomas se habrán corrido para ese lado.',s.lider,'')}

// ───── El ventarrón: se entra, se orienta uno con las banderas y se sale al llegar al rancho. Nunca encierra.
const tocaTormenta=()=>dia()%3===1&&Q().calmada!==dia()
function calma(premio){
 if(!ventoso)return
 ventoso=false;Q().calmada=dia();if(premio){Q().vencidas++;COMERCIO.ganar(s,12);sound('win');avisar('◆ Llegaron al rancho guiados por las banderas. Pasó el ventarrón. +12 cacaos')}else avisar('Pasó el ventarrón.')
 sync();save()
}
function agacharse(){MENU.abrir('El trapo apunta derecho al rancho',[{n:'Taparse la cara y esperar a que pase',f:()=>{MENU.cerrar();calma(false)}},{n:'Seguir las banderas',f:()=>MENU.cerrar()}])}

FASE8.modulo({id:'medanos',
 nuevo:()=>({visto:0,sacado:{},abierta:0,carta:0,ruinas:0,sur:0,tinaja:-1,jaguey:-1,calmada:-1,vencidas:0,llegado:0,majarete:-1}),
 objetos:[
  {k:'estaca',en:l=>l.id==='coro',cerca:()=>[44,16],n:()=>'Camino a las dunas',arte:[0,0],usar:()=>{if(FASE8.pasar(PLAYA,null,'Médanos de Coro adentro')&&!Q().llegado){Q().llegado=1;save()}}},
  ...Object.entries(HUECOS).map(([k,h])=>({k,en:l=>l.id===PLAYA,fijo:()=>h.p,si:()=>k==='tinaja'?asoma(k):hay(k),n:()=>k==='tinaja'?'Mirar la tinaja':'Recoger '+h.n,arte:[h.col,0],usar:()=>k==='tinaja'?tinaja():sacar(k)})),
  ...MUROS.map(([x,y,col,dias],i)=>({k:'muro'+i,en:l=>l.id===PLAYA,fijo:()=>[x,y],si:()=>dias.includes(dia()%3),n:()=>'Ruina que asoma',arte:[col,0],usar:()=>muro(i)})),
  {k:'umbral',en:l=>l.id===PLAYA,fijo:()=>UMBRAL,si:()=>!!Q().abierta,n:()=>'Entrar a la casa enterrada',arte:[8,0],usar:umbral},
  {k:'estera',en:l=>l.id===PLAYA,fijo:()=>ESTERA,n:()=>'Mirar las estrellas',arte:[9,0],usar:cielo},
  {k:'piedra',en:l=>l.id===PLAYA,fijo:()=>[8,10],si:()=>!!Q().carta,n:()=>'La piedra de moler de Nicanor',arte:[10,0],usar:()=>habla('1:¡Volvió la piedra! Esta noche hay arepa de maíz pilado, como Dios manda.',()=>{if(Q().majarete===FASE8.jornada())return;if(COMERCIO.dar(s,'majarete',1)){Q().majarete=FASE8.jornada();avisar('◆ Toña le puso en la mochila un majarete.')}save()})},
 ],
 gente:[{k:'tona',en:l=>l.id===PLAYA,fijo:()=>RANCHO,id:TONA,nombre:'Misia Toña',dice:()=>Q().carta?'1:Cuarenta años soñando con esa puerta. Siéntense, que el guarapo está caliente.':ventoso?'3:¡Entren, muchachos, que la brisa trae cuchillo!':night()?'0:De noche la arena canta bajito. Óiganla.':'0:Buen día. El médano amaneció andariego.',abre:tona,pide:()=>!Q().visto||completos()===3&&!Q().abierta}],
 cosas(l){
  if(l.id===CASA)return [{tipo:'sitio',x:12,y:5,n:'Abrir el baúl de Nicanor',o:{usar:carta},lejos:1}]
  if(l.id!==PLAYA)return []
  const r=BANDERAS.map(([x,y])=>({tipo:'sitio',x,y,n:'Mirar la bandera',o:{usar:bandera},lejos:1}))
  if(dia()%2===0)r.push({tipo:'sitio',x:JAGUEY[0],y:JAGUEY[1],n:'Beber del jagüey',o:{usar:jaguey},lejos:1})
  return r
 },
 llegar(l){huellas=[];granos=[];pasos=0;ventoso=false;if(l.id===PLAYA){pide(HOJA+'-duna');pide(HOJA+'-espejismo')}},
 pisar(x,y){
  if(!aqui_())return
  pasos++;huellas.push({x:x*32+16,y:y*32+26,at:now(),lado:pasos%2?-5:5});if(huellas.length>90)huellas.shift()
  if(!ventoso&&pasos>=14&&tocaTormenta()&&x>13){ventoso=true;sound('menu');avisar('¡Se levantó el ventarrón! No se ve nada: busquen las banderas, que el trapo señala al rancho.')}
  else if(ventoso&&Math.abs(x-RANCHO[0])+Math.abs(y-RANCHO[1])<=4)calma(true)
 },
 suelo(l){
  if(l.id!==PLAYA)return
  const t=now(),dura=ventoso?2500:14000,d=viento()
  // huellas que el viento va borrando
  for(const h of huellas){const v=1-(t-h.at)/dura;if(v<=0)continue;ctx.globalAlpha=Math.min(.75,v);box(h.x+h.lado-3,h.y,6,4,'#b87430');box(h.x+h.lado-3,h.y+4,6,2,'#ffe29a')}
  ctx.globalAlpha=1
  // las lomas andariegas
  const im=ART[HOJA+'-duna']
  if(im){let i=0;for(const k in HUECOS){const [x,y]=reposa(k),cel=(d>0?0:2)+i%2;spr(ctx,im,cel*256,0,256,112,Math.round(x-128+vaiven(i,t)*(asoma(k)?1:.3)),y-100,1);i++}}
  else pide(HOJA+'-duna')
  // banderas
  for(const [bx,by] of BANDERAS){const X=bx*32+16,Y=by*32+28,a=ventoso?Math.sign(RANCHO[0]-bx)||-1:d,f=motion.matches?0:Math.floor(t/(ventoso?90:220)+bx)%3
   oval(ctx,X+4,Y,10,3,'#7a4a2044');box(X-2,Y-52,4,52,'#21192b');box(X-1,Y-51,2,50,'#c49a68')
   for(let i=0;i<6;i++){const x=X+a*(2+i*4)-(a<0?4:0),y=Y-50+Math.round(Math.sin(i+f*2)*(ventoso?3:1.5))+(ventoso?0:i);box(x,y,4,13-i,'#21192b');box(x,y+1,4,11-i,i%3?'#d8443c':'#ff7a5a')}}
  if(dia()%2===0){const im2=ART[HOJA+'-espejismo'];if(im2)spr(ctx,im2,320,0,160,112,JAGUEY[0]*32-64,JAGUEY[1]*32-60,1)}
 },
 figuras(l){
  if(l.id!==PLAYA||night()||ventoso)return []
  const im=ART[HOJA+'-espejismo'];if(!im)return []
  const p=posicion()
  return FALSOS.map((f,i)=>{const x=f.p[0]*32+16,y=f.p[1]*32+28,d=Math.hypot(p.x-x,p.y-y)/32,a=Math.min(.82,Math.max(0,(d-4)/5))
   return {y,x,figura(){},dibuja(){if(a<=0){if(d<4&&!Q()['vio'+i]){Q()['vio'+i]=1;avisar('El agua se deshizo en aire caliente. Era un espejismo.')}return}
    ctx.globalAlpha=a;const t=now()
    for(let j=0;j<112;j+=4)spr(ctx,im,f.col*160,j,160,4,Math.round(x-80+(motion.matches?0:Math.sin(t/260+j/9+i)*(1+(1-a)*5))),Math.round(y-90+j),1)
    ctx.globalAlpha=1}}})
 },
 vivir(dt){
  if(!aqui_())return
  const cuantos=motion.matches?0:ventoso?120:34
  while(granos.length<cuantos)granos.push({x:Math.random()*1,y:Math.random(),v:.6+Math.random()})
  if(granos.length>cuantos)granos.length=cuantos
  for(const g of granos){g.x=(g.x+viento()*g.v*dt*(ventoso?.0009:.00016)+1)%1;g.y=(g.y+dt*.00002*g.v)%1}
 },
 encima(l){
  if(l.id!==PLAYA)return
  for(const g of granos)box(g.x*640,g.y*416,ventoso?14:6,2,ventoso?'#fff0bcaa':'#ffe29a88')
  if(!ventoso)return
  // Cortina de arena con un claro alrededor del grupo; con el farol se ve más lejos.
  const r=farol()?150:92,cx=320,cy=208
  for(let y=0;y<416;y+=16)for(let x=0;x<640;x+=16){const d=Math.hypot(x+8-cx,y+8-cy);if(d<r)continue;box(x,y,16,16,d<r+40?'#d9a04a88':'#c98e44e0')}
  FASE8.lapiz.letra(ctx,'El trapo de las banderas señala al rancho (E en una bandera para esperar)',320,400,{lado:'center',tam:14})
 },
 secretos:l=>l.id!==PLAYA?[]:Object.entries(HUECOS).filter(([k])=>k!=='tinaja'&&hay(k)).map(([k,h])=>({x:h.p[0],y:h.p[1],luz:RESTOS.includes(k)?'azul':'oro'})),
 noticias:()=>Q().visto&&!Q().abierta&&RESTOS.some(hay)?['En los médanos de Coro el viento destapó algo esta jornada.']:[],
 diario:()=>[{n:'La casa bajo el médano',cara:()=>TONA,si:()=>!!Q().visto,dice:()=>Q().carta?['Entraron a la casa de Nicanor y la piedra de moler volvió al rancho.','La arena se la volverá a llevar, y la volverá a prestar.']:Q().abierta?['El umbral asoma al naciente de las dunas.']:['Misia Toña busca tres cosas de su abuelo: '+completos()+' de 3.','Cada día la arena destapa algo distinto.']}],
 final:()=>Q().carta?[{orden:45,quien:'Misia Toña, en los médanos',texto:'Volvió a moler maíz en la piedra del abuelo. La casa sigue yendo y viniendo, y ella ya no barre.',lugar:PLAYA,pueblo:'coro',x:8,y:12,gente:[TONA],hora:17}]:[],
 sitios:{HUECOS,asoma,hay,tocaTormenta,ventarron:v=>{if(v!==undefined)ventoso=v;return ventoso},huellas:()=>huellas,cielo,tona,RANCHO}
})
})()
