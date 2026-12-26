'use strict'
// Fase 08 · Propuesta 06: seis edificios abandonados en seis regiones. Se entra a oscuras, con linterna que sigue la mirada;
// se reparan fusibles, se prenden las luces por zonas, se abre lo cerrado (en cada edificio de una manera) y se reconstruye
// lo que pasó ordenando cosas.
// Tres terminan en algo del folclore y tres en un secreto de familia; por fuera y al entrar no se distinguen.
const ABANDONADOS=(()=>{
 const est=()=>FASE8.de('abandonados')
 const lugar=k=>'f8-abandonados-'+k
 // Dónde está cada cosa en cada edificio: el mismo plano que dibuja arte/f8-abandonados-planos.mjs.
 const PLANO={
  hospital:{w:26,h:15,sale:13,zonas:[[2,17,0,25,5],[1,0,0,25,8]],fusibles:[10,9],luzB:[15,6],luzC:[22,1],mesa:[15,12],pistas:[[3,11],[2,3],[14,3],[24,4]],puerta:[[21,6]],mira:'h',vuelve:[12,11],huidas:[[7,12],[23,11],[6,4]]},
  hotel:{w:22,h:16,sale:10,zonas:[[2,11,0,16,4],[1,0,0,21,8]],fusibles:[4,9],luzB:[9,5],luzC:[14,1],mesa:[6,13],pistas:[[2,11],[2,3],[14,3],[20,3]],puerta:[[13,5]],mira:'h',vuelve:[15,12],casillero:[17,9]},
  estacion:{w:30,h:11,sale:4,zonas:[[2,17,6,29,10],[1,13,0,29,10]],fusibles:[8,1],luzB:[15,1],luzC:[20,6],mesa:[8,5],pistas:[[2,4],[27,3],[25,8],[10,8]],puerta:[[23,6]],mira:'h',vuelve:[15,4],campana:[18,1],reglamento:[5,1]},
  fabrica:{w:24,h:14,sale:11,zonas:[[2,17,0,23,13],[1,0,0,16,7]],fusibles:[7,8],luzB:[9,1],luzC:[20,1],mesa:[14,11],pistas:[[2,11],[2,4],[21,10],[15,5]],puerta:[[17,10],[17,11]],mira:'v',vuelve:[12,10],valvulas:[[5,1],[12,1],[15,1]]},
  mansion:{w:22,h:18,sale:10,zonas:[[2,14,0,21,4],[1,0,0,21,13]],fusibles:[6,14],luzB:[6,5],luzC:[16,1],mesa:[16,16],pistas:[[3,16],[2,3],[19,3],[11,3]],puerta:[[18,5]],mira:'h',vuelve:[8,16],luna:[7,8,14,11],matas:[[1,8],[20,8],[1,12],[20,12],[4,7],[16,12]]},
  cine:{w:20,h:18,sale:7,zonas:[[2,13,12,19,17],[1,0,0,19,11]],fusibles:[5,12],luzB:[2,1],luzC:[16,12],mesa:[3,15],pistas:[[17,15],[10,14],[6,15],[18,10]],puerta:[[13,14],[13,15]],mira:'v',vuelve:[8,14],proyector:[10,11],filas:[5,7,9],butacas:[3,4,5,6,7,8,11,12,13,14,15,16]}
 }
 // Zona de luz de una casilla: la 0 es la entrada; la 2, lo que queda detrás de la puerta cerrada.
 const zona=(k,x,y)=>{for(const [z,a,b,c,d] of PLANO[k].zonas)if(x>=a&&x<=c&&y>=b&&y<=d)return z;return 0}
 // orden: índices de las cosas, de la más vieja a la más nueva.
 const SITIO={
  hospital:{pueblo:'bocono',casa:[7,11],n:'Hospital del Páramo',col:0,amp:[10,30,15],
   rumor:'El hospital viejo. Dicen que de noche se oyen risitas en los pasillos.',
   cosas:[['Cuaderno del enfermero','«Los obreros desviaron la quebrada para la caldera nueva. La laguna amaneció turbia».'],['Piedras mojadas','Puestas en fila en el pasillo vacío. Les creció musgo de años sin que nadie pasara.'],['Flores de frailejón','Cortadas esta misma mañana, sobre una cama sin sábanas. Alguien todavía viene.'],['Orden de cierre','«Los pacientes se quejan de zapatos escondidos y agua en el piso. Se evacúa».']],
   orden:[0,3,1,2],
   que:['Una epidemia que nadie quiso contar','Los momoyes: les quitaron el agua de su laguna','Un director que vendió las medicinas'],ok:1,
   no:['Ningún papel habla de enfermos graves: hablan de zapatos y de agua.','Las medicinas siguen en la vitrina. Nadie vendió nada.'],
   sobre:true,acciones:['Abrir la llave de paso y devolverle el agua a la quebrada','Dejar una ofrenda y no tocar la caldera'],
   fin:['1:El agua vuelve a bajar. Se oye un chapoteo y una risita que se aleja.','3:Las risitas paran un rato. Las piedras mojadas siguen ahí, pero quietas.'],
   vuelve:{id:'enfermera',n:'Enfermera Trina',d:'1:Vuelvo a abrir el ambulatorio. Y la quebrada no la toca nadie, ¿oyó?'},
   final:'El hospital de Boconó reabrió como ambulatorio; la quebrada volvió a su cauce y nadie la desvía.',noticia:'En Boconó reabre el hospital del páramo: la quebrada corre otra vez.'},
  hotel:{pueblo:'porlamar',casa:[35,30],n:'Hotel Bella Mar',col:1,amp:[15,10,30],
   rumor:'El Bella Mar. Cuentan que la habitación 7 prende sola y que alguien camina arriba.',
   cosas:[['Foto de la inauguración','Dos hermanos con la misma guayabera, abrazados bajo el letrero.'],['Recibo de una clínica','Una operación de cadera, pagada completa y en efectivo. A nombre de la mamá.'],['Carta sin enviar','«Beto: antes de que me reclames, la plata fui yo. No te dije para que no vendieras tu lancha».'],['Llavero partido','Partida el día que cerraron: Beto la botó contra la pared y no volvió a entrar.']],
   orden:[0,1,2,3],
   que:['Un muerto que no quiere dejar su habitación','Ramón sacó la plata para operar a la mamá y nunca se atrevió a decirlo','Ramón se jugó la caja en las apuestas'],ok:1,
   no:['En la 7 no hay nada raro: la ventana no cierra y el viento prende el bombillo flojo.','El recibo de la clínica cuadra con el hueco de la caja, al bolívar.'],
   sobre:false,acciones:['Llevarle la carta a Beto','Llamar a los dos y leerla juntos'],
   fin:['1:Beto lee la carta dos veces. «¡Muchacho ’er cará!», dice, y sale corriendo.','1:Los dos se quedan mudos un rato. Después discuten quién pinta la fachada.'],
   vuelve:{id:'pescador',n:'Beto, del Bella Mar',d:'1:Mi hermano está lijando las puertas. Nueve años perdidos por no hablar, compai.'},
   final:'Los hermanos del Bella Mar volvieron a abrir su hotel en Porlamar, y la carta quedó enmarcada en la recepción.',noticia:'El Hotel Bella Mar de Porlamar vuelve a recibir huéspedes.'},
  estacion:{pueblo:'carora',casa:[32,20],n:'Estación de Aregue',col:2,amp:[30,15,10],
   rumor:'La estación vieja. A las nueve se oye un tren, y hace muchísimo que no hay rieles buenos.',
   cosas:[['Horario de trenes','El de las nueve, tachado. Al margen: «que no se olvide la vela».'],['Cabos de vela','Cientos, derretidos uno sobre otro en un nicho junto al andén.'],['Silbato del jefe','Colgado con un lazo, como quien se despide del oficio.'],['Nota en la taquilla','«Ya colgué el silbato. Hoy se me acabó la cera y no queda quien la prenda. Perdóname».']],
   orden:[0,1,2,3],
   que:['El Ánima Sola pide la vela que le prometieron y nadie prende','Un contrabandista usa la estación de noche','El jefe de estación se volvió loco'],ok:0,
   no:['El polvo del andén está intacto: ahí no descarga nadie.','La letra de la nota es serena. Era alguien cumpliendo una promesa.'],
   sobre:true,acciones:['Prender la vela en el nicho','Prenderla y dejar encargo de que no le falte cera'],
   fin:['1:La llama se queda derecha. A lo lejos, un pito de tren dice adiós.','1:El pueblo anota turnos. La llama se queda derecha y el pito no vuelve.'],
   vuelve:{id:'abuela',n:'Doña Ramona',d:'0:Mi abuelo era el jefe de estación. Ahora la vela me toca a mí, ¡na’guará!'},
   final:'En la estación de Aregue hay una vela prendida cada noche, y el pueblo se turna para que no falte cera.',noticia:'Vecinos de Carora se turnan para mantener una luz en la vieja estación.'},
  fabrica:{pueblo:'cabimas',casa:[27,33],n:'Fábrica de Hielo El Lago',col:3,amp:[15,30,10],
   rumor:'La fábrica de hielo. Los vecinos juran que de madrugada golpean los tubos.',
   cosas:[['Foto del abuelo','Don Eudo sonríe junto al compresor, con un niño sentado en los hombros.'],['Carta del banco','La deuda vence en diciembre. Alguien subrayó la fecha con rabia.'],['Aceitera tibia','Todavía tibia: la usaron hace menos de una hora.'],['Zapato de trabajo','Talla 38, con grasa reseca de hace semanas. El abuelo calzaba 44.']],
   orden:[0,1,3,2],
   que:['El alma del abuelo sigue trabajando','Unos ladrones desarman las máquinas','El nieto viene de noche a cuidar el compresor, soñando reabrir'],ok:2,
   no:['Un ánima no usa zapato 38 ni calienta aceiteras.','No falta una tuerca: las máquinas están mejor que las paredes.'],
   sobre:false,acciones:['Contarle a la familia lo que hace el muchacho','Ayudarlo a armar las cuentas antes de decir nada'],
   fin:['1:La mamá llora y ríe: «¡Vergüenza me da no haberte preguntado, mijo!».','1:Con los números en la mano, la familia pide un plazo. Se lo dan.'],
   vuelve:{id:'petrolero',n:'Eudo nieto',d:'1:¡Qué molleja! Ya salió la primera panela de hielo. Vení, tocá, para que creáis.'},
   final:'En Cabimas vuelve a salir hielo de El Lago: el nieto de don Eudo arrancó el compresor que cuidaba de noche.',noticia:'Cabimas celebra: la fábrica de hielo El Lago arranca de nuevo.'},
  mansion:{pueblo:'coro',casa:[41,5],n:'Casona de los Ventanales',col:4,amp:[10,15,30],
   rumor:'La casona de los Ventanales. Se oye arrastrar un hierro cuando sopla el viento.',
   cosas:[['Cuaderno de la hacienda','«Se manean las patas de la mula para que no escape de noche».'],['Herradura gastada','Gastada de un solo lado, de tanto dar vueltas en el mismo sitio.'],['Maneas de hierro','Dos grilletes y una cadena, todavía cerrados.'],['Foto de la familia','Todos en el zaguán, con maletas. Detrás: «la dejamos amarrada. Que Dios perdone».']],
   orden:[0,1,3,2],
   que:['Un tesoro enterrado que cuida un difunto','La Mula Maniá: la dejaron amarrada y sigue arrastrando las maneas','El viento mueve una reja suelta'],ok:1,
   no:['Nadie cavó en ningún lado, y aquí nadie era rico.','Las rejas están firmes. El ruido viene de adentro, y pisa.'],
   sobre:true,acciones:['Abrir las maneas y enterrar la herradura con respeto','Abrirlas y colgar la herradura en la puerta'],
   fin:['1:Un relincho corto, cascos que se alejan hacia los médanos y silencio.','1:Los cascos cruzan el zaguán una última vez y la herradura deja de temblar.'],
   vuelve:{id:'tejedora',n:'Señorita Carmen Inés',d:'0:Mi bisabuela no pudo perdonarse. Vine a abrir la casa. Gracias.'},
   final:'La casona de Coro abrió sus ventanales como casa de la cultura y ya no se oye ningún hierro.',noticia:'Coro abre la Casona de los Ventanales como casa de la cultura.'},
  cine:{pueblo:'barinas',casa:[16,39],n:'Cine Llano Lindo',col:5,amp:[30,10,15],
   rumor:'El cine viejo. El proyector se prende solo y sale la misma mujer en la pantalla.',
   cosas:[['Vestido de actriz','Un vestido rosado, de extra, con un alfiler y el nombre «Zulay».'],['Carrete marcado','Una sola escena: un baile de joropo. Está rayado de tanto pasarlo.'],['Boleto sin usar','«Para mi hija, el día del estreno». El estreno fue un domingo de lluvia.'],['Termo de café','Todavía tibio. Alguien estuvo aquí hace un rato.']],
   orden:[0,2,1,3],
   que:['Una aparecida que sale de la pantalla','Un proyector con un corto en el cable','Una hija viene a ver a su mamá, que sale bailando en la película'],ok:2,
   no:['Las aparecidas no toman café.','El cable está sano. Alguien enhebra el carrete a mano.'],
   sobre:false,acciones:['Organizar una función para todo el pueblo','Acompañarla a verla, sin contarle a nadie'],
   fin:['1:¡Ah malaya! Medio Barinas aplaude a Zulay. La hija llora de pie.','1:La ven dos veces. Al salir ella deja prendida la marquesina.'],
   vuelve:{id:'llanera',n:'Yoleida, la hija',d:'1:Mi mamá baila cada sábado a las siete, camarita. Ya no la veo sola.'},
   final:'El Cine Llano Lindo de Barinas volvió a dar función, y cada sábado Zulay baila en la pantalla.',noticia:'El Cine Llano Lindo vuelve a encender su marquesina en Barinas.'}
 }
 const CLAVES=Object.keys(SITIO)
 const NUEVO=()=>({visto:false,fusible:false,llave:false,abierta:false,luzB:false,luzC:false,cosas:[],resuelto:'',fallos:0,huida:0,suerte:Math.floor(Math.random()*5040),niv:[0,3,3],foco:false,luna:false})
 const de=k=>{const q=est();const a=q.l[k]||(q.l[k]={}),n=NUEVO();for(const c in n)if(a[c]===undefined)a[c]=n[c];return a}
 const cual=l=>{const m=/^f8-abandonados-([a-z]+)$/.exec(l?.id||'');return m&&SITIO[m[1]]?m[1]:null}
 const resueltos=()=>CLAVES.filter(k=>s?.f8?.abandonados?.l?.[k]?.resuelto)
 const charla=(cara,nombre,texto,luego)=>{say(texto,cara,nombre);if(luego)dialogue.luego=luego}
 const falla=()=>tone(150,90,.22,'square',.05)
 // La zona 0, 1 o 2 tiene luz.
 const luzZona=(k,z)=>{const q=de(k);return !!q.resuelto||[q.fusible,q.fusible&&q.luzB,q.fusible&&q.luzC][z]}

 // ───── La caja de fusibles: tres portafusibles, tres amperajes y la etiqueta medio borrada en la tapa.
 const AMP=[10,15,30],CIRCUITO=['Bombillos','Timbre y enchufes','El motor']
 let caja=null
 function fusibles(k){
  const q=de(k)
  if(q.fusible)return charla(null,'Caja de fusibles','0:Los tres fusibles están firmes. Zumba bajito, como debe.')
  caja={k,puesto:[0,0,0],n:0};pintarCaja('En la tapa dice qué pide cada circuito. Toque un portafusible para probar.')
 }
 function pintarCaja(texto){
  const c=caja,e=SITIO[c.k]
  RONDA.mostrar({titulo:'La caja de fusibles',subtitulo:c.puesto.filter(Boolean).length+' de 3 puestos',texto,
   acciones:[...c.puesto.map((v,i)=>[CIRCUITO[i]+': '+(v?v+' A':'vacío'),()=>probarFusible(i)]),['Subir la palanca',palanca]],volver:()=>{caja=null;RONDA.salir()},
   pintar(g){
    const L=FASE8.lapiz;L.caja(g,0,0,640,416,'#2a2438');L.caja(g,40,24,560,368,'#6a6478');L.caja(g,56,40,528,120,'#e8dcc0')
    L.letra(g,'«No poner de más: se quema la casa»',320,66,{tam:14,lado:'center',color:'#8a3a30',borde:null})
    CIRCUITO.forEach((t,i)=>L.letra(g,t+' .......... '+pista(e,i),320,96+i*24,{tam:15,lado:'center',color:'#3a2838',borde:null}))
    c.puesto.forEach((v,i)=>{const x=96+i*170;L.caja(g,x,200,120,150,'#3a3448');L.caja(g,x+36,226,48,96,v?'#d8d4e0':'#1c1826');if(v){L.caja(g,x+36,226,48,14,'#c8a454');L.caja(g,x+36,308,48,14,'#c8a454');L.letra(g,v+' A',x+60,280,{tam:17,lado:'center',color:'#3a2838',borde:null})}L.letra(g,CIRCUITO[i],x+60,372,{tam:12,lado:'center',max:150})})
   },
   tocar:(x,y)=>{if(y>190&&y<360){const i=Math.floor((x-86)/170);if(i>=0&&i<3)probarFusible(i)}}})
 }
 // Lo que la etiqueta deja leer: nunca el número, siempre algo para deducirlo.
 function pista(e,i){
  const v=e.amp[i],otros=e.amp.filter((_,j)=>j!==i)
  return v===30?'el mayor de los tres':v===10?'el menor de los tres':'ni el mayor ni el menor'
 }
 function probarFusible(i){
  const c=caja;c.puesto[i]=AMP[(AMP.indexOf(c.puesto[i])+1)%3];sound('menu')
  pintarCaja(CIRCUITO[i]+': puso uno de '+c.puesto[i]+' A. Toque otra vez para cambiarlo.')
 }
 function palanca(){
  const c=caja,e=SITIO[c.k],q=de(c.k)
  const mal=e.amp.findIndex((v,i)=>v!==c.puesto[i])
  if(mal>=0){falla();q.fallos++;c.puesto[mal]=0;save();return pintarCaja('¡Chispazo en «'+CIRCUITO[mal]+'»! Ese fusible no era. Lea la tapa.')}
  q.fusible=true;caja=null;RONDA.salir();sound('win');avisar('La luz volvió a la entrada.');save()
 }
 function interruptor(k,z){
  const q=de(k),campo=z===1?'luzB':'luzC'
  if(!q.fusible){sound('menu');return charla(null,'Interruptor','0:Clic. Nada. No llega corriente: falta arreglar la caja de fusibles.')}
  q[campo]=!q[campo]||!!q.resuelto;sound('menu');save()
  charla(null,'Interruptor',q[campo]?'1:Parpadea dos veces y se queda prendido.':'0:Apagado otra vez.')
 }
 // ───── Abrir lo cerrado: cada edificio tiene su manera.
 function hallar(k,texto){
  const q=de(k);q.llave=true;sound('win');save()
  charla(null,'La llave',texto)
 }
 const CERRADA={
  hospital:'0:Está con llave. Del clavo de al lado gotea agua, y la llave no está.',
  hotel:'0:La 7, con llave. En recepción tiene que estar el casillero.',
  estacion:'0:El vagón tiene una tranca de hierro que no se mueve a mano. Un cable sube hasta la campana del andén.',
  fabrica:'0:Un portón de presión. Sin fuerza en los tubos no lo mueven ni cinco hombres. Hay tres válvulas junto a los tanques.',
  mansion:'0:Cerradura de las grandes. En estas casas la llave dormía escondida en una mata.',
  cine:'0:Con llave. Hay un papel pegado: «Pregúntele a la película».'
 }
 function puerta(k){
  const q=de(k)
  if(!q.llave){sound('menu');return charla(null,'Puerta cerrada',CERRADA[k])}
  q.abierta=true;sound('puerta');save();avisar('La puerta cede.')
 }
 // Hospital: la llave se mueve. Algo se la lleva cuando uno se acerca, y deja un reguero de agua hasta donde se esconde.
 let carrera=null
 function pisar(x,y){
  const k=cual(plano());if(k!=='hospital')return
  const q=de(k),H=PLANO.hospital.huidas,p=H[q.huida]
  if(q.llave||q.huida>=H.length-1||Math.max(Math.abs(p[0]-x),Math.abs(p[1]-y))>2)return
  q.huida++;carrera={de:p,a:H[q.huida],t:now()};sound('menu');save();soltar()
  charla(null,'¡Eh!',q.huida===1?'3:Algo chiquito agarró la llave y salió corriendo.|0:Dejó un reguero de agua en el piso.':'1:¡Otra vez! Se oye una risita, o una tubería. Quién sabe.')
 }
 // Casillas de un sitio a otro, por donde se puede andar.
 const rutas=new Map()
 function ruta(l,a,b){
  const c=l.id+a+'>'+b;if(rutas.has(c))return rutas.get(c)
  const pasa=(x,y)=>x===b[0]&&y===b[1]||'.+g'.includes(l.rejilla[y]?.[x]||'#'),ante=new Map([[a+'',null]]),cola=[a]
  for(const p of cola){if(p[0]===b[0]&&p[1]===b[1])break;for(const [u,v] of dirs){const n=[p[0]+u,p[1]+v];if(!ante.has(n+'')&&pasa(...n)){ante.set(n+'',p);cola.push(n)}}}
  const r=[];if(ante.has(b+''))for(let p=b;p;p=ante.get(p+''))r.unshift(p)
  rutas.set(c,r);return r
 }
 // Hotel: ocho llaves en el casillero y tres renglones en el libro. Solo una cumple los tres.
 const LLAVES=[...Array(8).keys()].map(i=>({redonda:!!(i&1),azul:!!(i&2),tres:!!(i&4)}))
 const ganchos=q=>{const r=[...Array(8).keys()];let n=q.suerte;for(let i=7;i>0;i--){const j=n%(i+1);n=Math.floor(n/(i+1))+i*7;[r[i],r[j]]=[r[j],r[i]]}return r}
 function casillero(k,texto){
  const q=de(k),orden=ganchos(q)
  if(q.llave)return charla(null,'El casillero','0:La 7 ya la tiene usted. Las demás abren cuartos vacíos.')
  RONDA.mostrar({titulo:'El casillero de llaves',subtitulo:'Ocho ganchos sin número',texto:texto||'El libro de huéspedes está abierto al lado. Lea y escoja la de la 7.',
   acciones:orden.map((_,g)=>['Gancho '+(g+1),()=>escoger(k,g)]),volver:()=>RONDA.salir(),
   pintar(g){
    const L=FASE8.lapiz;L.caja(g,0,0,640,416,'#4a2e28');L.caja(g,16,12,608,246,'#7a4a34');L.caja(g,22,18,596,234,'#97653e')
    orden.forEach((n,i)=>{const e=LLAVES[n],x=60+i%4*150,y=34+Math.floor(i/4)*116
     L.letra(g,String(i+1),x-24,y+16,{tam:15,color:'#ffe28a'});L.caja(g,x+26,y,4,8,'#ffe28a')
     L.caja(g,x+24,y+8,8,24,e.azul?'#3a78c8':'#c8443c');L.caja(g,x+20,y+28,16,12,e.azul?'#2a5a9a':'#982c30')
     if(e.redonda){oval(g,x+28,y+56,18,18,'#5a3a2a');oval(g,x+28,y+56,15,15,'#e8d8a8')}else{L.caja(g,x+10,y+40,36,34,'#5a3a2a');L.caja(g,x+13,y+43,30,28,'#e8d8a8')}
     L.caja(g,x+46,y+53,54,6,'#c8c4d0');L.caja(g,x+46,y+53,54,2,'#f4f0ff');for(let d=0;d<(e.tres?3:2);d++)L.caja(g,x+92-d*12,y+59,6,10,'#c8c4d0')})
    L.caja(g,40,266,560,140,'#f4ecd8');L.caja(g,318,266,4,140,'#d8c8a8')
    L.letra(g,'LIBRO DE HUÉSPEDES',320,290,{tam:15,lado:'center',color:'#8a3a30',borde:null})
    ;['Las que dan al mar llevan borla azul.','Las del fondo del pasillo, ficha redonda.','A la 7 se le cambió la cerradura: tres dientes.'].forEach((r,i)=>L.letra(g,r,60,318+i*26,{tam:14,max:520,color:'#4a3a48',borde:null}))
   },
   tocar:(x,y)=>{if(y>26&&y<256){const c=Math.floor((x-30)/150);if(c>=0&&c<4)escoger(k,c+(y>146?4:0))}}})
 }
 function escoger(k,g){
  const q=de(k),e=LLAVES[ganchos(q)[g]]
  if(e.redonda&&e.azul&&e.tres){RONDA.salir();return hallar(k,'1:Pesa más que las otras. En la ficha, casi borrado, un siete.')}
  falla();q.fallos++;save()
  casillero(k,!e.azul?'Esa borla es roja: da a la calle, no al mar.':!e.redonda?'Ficha cuadrada: es de las de la escalera.':'Dos dientes: es la cerradura vieja. Ya no abre.')
 }
 // Estación: la tranca del vagón se suelta con el toque de campana correcto, que está en el reglamento de la sala de espera.
 const TOQUES=['corto, corto, largo','largo, corto, corto','corto, largo, corto','largo, largo, corto'],AVISOS=['Llega tren','Vía libre','Peligro','Cambio de guardia']
 const toqueDe=(q,i)=>TOQUES[(i+q.suerte)%4]
 function reglamento(k){const q=de(k);charla(null,'Reglamento de toques','0:«'+AVISOS[0]+': '+toqueDe(q,0)+'. '+AVISOS[1]+': '+toqueDe(q,1)+'.|0:'+AVISOS[2]+': '+toqueDe(q,2)+'. '+AVISOS[3]+': '+toqueDe(q,3)+'.»|0:«Ningún vagón se abre sin dar antes la vía libre».')}
 let toques=null
 function campana(k,texto){
  const q=de(k)
  if(q.llave)return charla(null,'La campana del andén','1:Suena sola un poquito cuando pasa el viento. Ya cumplió.')
  toques=toques||[]
  RONDA.mostrar({titulo:'La campana del andén',subtitulo:'Tres toques',texto:texto||'La cuerda está tiesa. Una placa dice: «La campana suelta la tranca».',
   acciones:[['Toque corto',()=>tocar(k,'corto')],['Toque largo',()=>tocar(k,'largo')]],volver:()=>{toques=null;RONDA.salir()},
   pintar(g){
    const L=FASE8.lapiz,d=toques?.t?now()-toques.t:9999,a=d<900&&!motion.matches?Math.round(Math.sin(d/70)*(1-d/900)*14):0
    L.caja(g,0,0,640,416,'#1c1830');L.caja(g,0,300,640,116,'#5a4a4a');for(let x=0;x<640;x+=52)L.caja(g,x,316,30,84,'#4a2e28');L.caja(g,0,330,640,8,'#a8a4b8');L.caja(g,0,376,640,8,'#a8a4b8')
    L.caja(g,150,40,340,16,'#7a4a34');L.caja(g,150,40,340,4,'#b87a50');L.caja(g,160,40,14,262,'#5a3a2e');L.caja(g,466,40,14,262,'#5a3a2e')
    const x=320+a;L.caja(g,312,56,16,16,'#8a869a');oval(g,x,120,52,50,'#8a5a24');oval(g,x-4,118,46,46,'#d8a83c');L.caja(g,x-52,118,104,56,'#d8a83c');L.caja(g,x-52,118,16,56,'#f8dc8a');L.caja(g,x+36,118,16,56,'#a87428');L.caja(g,x-64,170,128,14,'#f0cc6a');L.caja(g,x-64,182,128,4,'#8a5a24');oval(g,x-a*2,196,14,14,'#5a3a24')
    L.caja(g,x-a*2-2,208,4,80,'#d8c8a0')
    ;[0,1,2].forEach(i=>{const v=toques?.[i];L.caja(g,214+i*76,252,60,30,'#2a2438');if(v)L.caja(g,v==='largo'?222+i*76:238+i*76,262,v==='largo'?44:12,10,'#ffd86a')})
   }})
 }
 function tocar(k,v){
  const q=de(k);toques.push(v);toques.t=now();tone(v==='largo'?392:523,v==='largo'?700:180,.5,'sine',.08)
  if(toques.length<3)return campana(k,'Queda sonando. '+(3-toques.length===1?'Falta un toque.':'Faltan dos toques.'))
  const dado=toques.join(', ')
  if(dado===toqueDe(q,1)){toques=null;RONDA.salir();q.llave=q.abierta=true;sound('puerta');save();return charla(null,'La campana','1:Clac. La tranca del vagón se suelta.|3:Muy lejos, contesta un pito de tren. O el viento en la loma.')}
  const i=[0,2,3].find(i=>toqueDe(q,i)===dado);toques=[];q.fallos++;falla();save()
  campana(k,i===undefined?'Ese toque no es ninguno. El reglamento está en la sala de espera.':'Eso fue «'+AVISOS[i]+'». La tranca pide «Vía libre».')
 }
 // Fábrica: cada rueda sube la aguja propia y la de al lado. Las tres en verde levantan el portón.
 function valvula(k,i){
  const q=de(k)
  if(q.llave)return charla(null,'Válvula','0:Las tres agujas están en verde. Mejor no tocarla.')
  if(!q.fusible)return charla(null,'Válvula','0:Gira, pero no pasa nada. La bomba no tiene corriente.')
  q.niv[i]=(q.niv[i]+1)%4;const j=(i+1)%3;q.niv[j]=(q.niv[j]+1)%4;sound('puerta');save()
  if(q.niv.every(n=>n===2)){q.llave=q.abierta=true;sound('win');save();return charla(null,'Las tres en verde','1:Los tubos tiemblan, golpean dos veces y el portón sube solo.')}
  avisar('Agujas: '+q.niv.map(n=>['baja','media','verde','roja'][n]).join(' · '))
 }
 // Casona: en el patio hay huellas de polvo que se borran de la vista con la luz encima. Llevan a la mata donde está la llave.
 const mataBuena=q=>q.suerte%6
 function escarbar(k,i){
  const q=de(k)
  if(q.llave)return charla(null,'Una mata','0:Tierra removida. Aquí ya no hay nada.')
  if(i===mataBuena(q))return hallar(k,'1:Entre las raíces, envuelta en un trapo: una llave de hierro del tamaño de una mano.')
  q.fallos++;sound('menu');save();charla(null,'Una mata','0:'+['Tierra seca y una lagartija que se va.','Raíces y un botón de camisa. Nada más.','Un caracol. No le gustó la visita.'][i%3])
 }
 function huellas(l,q){
  const P=PLANO.mansion,m=P.matas[mataBuena(q)],lado=dirs.map(([a,b])=>[m[0]+a,m[1]+b]).filter(([x,y])=>'.+'.includes(l.rejilla[y]?.[x]||'#')),r=[]
  const paso=[[11,13],[8,11],[9,8],[12,8],[13,11],[9,12]];for(let i=1;i<paso.length;i++)r.push(...ruta(l,paso[i-1],paso[i]).slice(1))
  let fin=null;for(const p of lado){const c=ruta(l,[9,12],p);if(c.length&&(!fin||c.length<fin.length))fin=c}
  return r.concat(fin||[])
 }
 // Cine: el proyector está desenfocado y descuadrado. Cuando se ve nítido, la película dice en qué puesto buscar.
 const puestoDe=q=>{const P=PLANO.cine,n=q.suerte%36;return {fila:Math.floor(n/12),n:n%12,x:P.butacas[n%12],y:P.filas[Math.floor(n/12)]}}
 let lente=null
 function proyector(k,texto){
  const q=de(k)
  if(!q.luzB&&!q.resuelto)return charla(null,'El proyector','0:Tiene el carrete puesto, pero está muerto. La sala no tiene corriente.')
  const meta=2+q.suerte%6;lente=lente||{f:(meta+4)%10,c:q.suerte%2?2:-2}
  const listo=()=>lente.f===meta&&lente.c===0,p=puestoDe(q)
  const gira=(f,c)=>()=>{lente.f=Math.max(0,Math.min(9,lente.f+f));lente.c=Math.max(-3,Math.min(3,lente.c+c));sound('menu')
   if(listo()&&!q.foco){q.foco=true;sound('win');save()}
   proyector(k,listo()?'¡Nítido! «Zulay: tu llave, donde siempre». Fila '+(p.fila+1)+', puesto '+(p.n+1)+'.':Math.abs(lente.f-meta)<2?'Casi. '+(lente.c?'La imagen está corrida de cuadro.':'Un pelo más de foco.'):'Se mueve algo rosado, pero no se distingue.')}
  RONDA.mostrar({titulo:'El proyector',subtitulo:'Foco y cuadro',texto:texto||'La máquina arranca con un ronquido. En la pantalla hay una mancha rosada.',
   acciones:[['Foco −',gira(-1,0),lente.f===0],['Foco +',gira(1,0),lente.f===9],['Subir el cuadro',gira(0,-1),lente.c===-3],['Bajar el cuadro',gira(0,1),lente.c===3]],volver:()=>{lente=null;RONDA.salir()},
   pintar(g){
    const L=FASE8.lapiz,b=Math.abs(lente.f-meta),dy=lente.c*44,t=motion.matches?0:now()/260
    L.caja(g,0,0,640,416,'#120c1c');L.caja(g,0,0,54,416,'#7a1e30');L.caja(g,586,0,54,416,'#7a1e30');for(let y=0;y<54;y+=14){L.caja(g,y,0,4,416,'#a82c3a');L.caja(g,590+y,0,4,416,'#a82c3a')}
    g.save();g.beginPath();g.rect(70,24,500,300);g.clip();L.caja(g,70,24,500,300,'#d8cdb4')
    for(const e of [-300,0,300]){const y=24+dy+e;L.caja(g,70,y-6,500,12,'#1a1420')
     const n=Math.min(5,b)+1;for(let i=0;i<n;i++){g.globalAlpha=1/n+.08;const o=(i-(n-1)/2)*b*3
      L.caja(g,70+o,y+216,500,84,'#8a7a62');const x=220+o+Math.sin(t)*10,v=y+84+(i%2?b*2:-b*2)
      L.caja(g,x-12,v,24,24,'#a8745a');L.caja(g,x-16,v-10,32,16,'#3a2430');L.caja(g,x+10,v-14,10,10,'#e84a6a');L.caja(g,x-14,v+24,28,40,'#c84a8a');for(let r=0;r<6;r++)L.caja(g,x-18-r*7+Math.sin(t*2)*r*2,v+62+r*11,36+r*14,12,r%2?'#e87ab0':'#c84a8a');L.caja(g,x-44,v+26+Math.sin(t)*8,30,8,'#a8745a');L.caja(g,x+14,v+26-Math.sin(t)*8,30,8,'#a8745a')
      if(b<4){L.letra(g,'FILA '+(p.fila+1),440+o,y+120+(i%2?b*2:-b*2),{tam:30,lado:'center',color:'#3a2430',borde:null});L.letra(g,'PUESTO '+(p.n+1),440+o,y+158+(i%2?b*2:-b*2),{tam:30,lado:'center',color:'#3a2430',borde:null})}
      else L.caja(g,360+o,y+96,160,64,'#a89880')}
     g.globalAlpha=1}
    if(!motion.matches)for(let i=0;i<5;i++)L.caja(g,90+FASE8.azar('r'+i+Math.floor(now()/120),460),24,2,300,'#fff8e030')
    g.restore();L.caja(g,70,344,500,54,'#3a3448');L.letra(g,'FOCO',90,378,{tam:15});for(let i=0;i<10;i++)L.caja(g,156+i*16,362,10,18,i===lente.f?'#ffd86a':'#5a5468');L.letra(g,'CUADRO',350,378,{tam:15});for(let i=-3;i<4;i++)L.caja(g,440+(i+3)*16,362,10,18,i===lente.c?'#ffd86a':i?'#5a5468':'#7a8a6a')
   }})
 }
 function butaca(k,fila,n){
  const q=de(k),p=puestoDe(q)
  if(p.fila===fila&&p.n===n)return hallar(k,'1:Pegada con cinta debajo del asiento: una llave chiquita y un pétalo de tela rosada.')
  q.fallos++;sound('menu');save();charla(null,'Fila '+(fila+1)+', puesto '+(n+1),'0:'+['Un chicle de cuando el cine era a color nuevo.','Media cotufa petrificada.','Nada. Un resorte que protesta.'][(fila+n)%3])
 }
 function mirar(k,i){
  const q=de(k),[n,t]=SITIO[k].cosas[i]
  if(!q.cosas.includes(i)){q.cosas.push(i);sound('menu');avisar('◆ '+n+' ('+q.cosas.length+'/4)');save()}
  charla(null,n,'0:'+t)
 }

 // ───── La mesa: ordenar las cuatro cosas y proponer qué pasó.
 let mesa=null
 function reconstruir(k){
  const q=de(k),e=SITIO[k]
  if(q.resuelto)return charla(null,'La mesa','1:Las cuatro cosas siguen en orden. Aquí ya se sabe lo que pasó.')
  if(q.cosas.length<4)return charla(null,'La mesa','0:Una mesa limpia para armar la historia. Le faltan '+(4-q.cosas.length)+' cosas.')
  mesa={k,orden:[]};pintarMesa('Ponga las cosas de la más vieja a la más reciente.')
 }
 const MEZCLA=[2,0,3,1]
 function pintarMesa(texto){
  const {k,orden}=mesa,e=SITIO[k]
  RONDA.mostrar({titulo:'¿Qué pasó aquí?',subtitulo:orden.length+' de 4 en orden',texto,
   acciones:MEZCLA.map(i=>[e.cosas[i][0],()=>colocarCosa(i),orden.includes(i)]),volver:()=>{mesa=null;RONDA.salir()},pintar:g=>tarjetas(g,e,orden,'Antes','Ahora')})
 }
 function tarjetas(g,e,orden,a,b){
  const L=FASE8.lapiz;L.caja(g,0,0,640,416,'#4a2e28');L.caja(g,16,16,608,384,'#8a5a3a')
  L.letra(g,a+'  →  '+b,320,46,{tam:16,lado:'center'})
  for(let p=0;p<4;p++){const y=62+p*84,i=orden[p];L.caja(g,32,y,576,74,i===undefined?'#c8b8a0':'#f4ecd8');L.letra(g,String(p+1),52,y+44,{tam:20,color:'#8a3a30',borde:null})
   if(i!==undefined){L.letra(g,e.cosas[i][0],84,y+24,{tam:15,max:510,color:'#3a2838',borde:null});renglones(g,e.cosas[i][1],84,y+44,510)}}
 }
 function renglones(c,t,x,y,ancho){
  c.font='12px "Lucida Console",monospace';c.fillStyle='#4a3a48';c.textAlign='left';let l=''
  for(const p of t.split(' ')){if((l+' '+p).length*7.3>ancho&&l){c.fillText(l,x,y,ancho);y+=15;l=p}else l=l?l+' '+p:p}
  c.fillText(l,x,y,ancho)
 }
 function colocarCosa(i){
  const e=SITIO[mesa.k],q=de(mesa.k)
  mesa.orden.push(i);sound('menu')
  if(mesa.orden.length<4)return pintarMesa('Siga: ¿qué vino después?')
  const mal=mesa.orden.findIndex((v,p)=>v!==e.orden[p])
  if(mal>=0){falla();q.fallos++;mesa.orden=[];save();return pintarMesa('Algo no cuadra en el puesto '+(mal+1)+'. Lea otra vez qué dice cada cosa.')}
  proponer('El orden cuadra. ¿Qué pasó aquí?')
 }
 function proponer(texto){
  const {k,orden}=mesa,e=SITIO[k]
  RONDA.mostrar({titulo:'¿Qué pasó aquí?',subtitulo:'Su explicación',texto,
   acciones:e.que.map((t,j)=>[t,()=>opinar(j)]),volver:()=>{mesa=null;RONDA.salir()},pintar:g=>tarjetas(g,e,orden,'Antes','Ahora')})
 }
 function opinar(j){
  const {k}=mesa,e=SITIO[k],q=de(k)
  if(j!==e.ok){falla();q.fallos++;save();const malas=[0,1,2].filter(x=>x!==e.ok);return proponer(e.no[malas.indexOf(j)])}
  mesa=null;RONDA.salir();sound('win')
  MENU.abrir(e.sobre?'Eso no era de este mundo':'Era cosa de familia',e.acciones.map((n,i)=>({n:n.length>44?n.slice(0,n.lastIndexOf(' ',42))+'…':n,f:()=>cerrar(k,i)})))
 }
 function cerrar(k,i){
  const q=de(k),e=SITIO[k]
  q.resuelto=String(i);q.luzB=q.luzC=q.fusible=true
  const premio=q.fallos?30:50;s.cacao=(s.cacao||0)+premio;save()
  charla(null,e.n,'0:'+e.acciones[i]+'.|'+e.fin[i],()=>{avisar('+'+premio+' cacaos · La luz se queda prendida.');sound('win');poblar()})
 }

 // ───── Lo que se puede usar dentro.
 const cosa=(x,y,n,usar,lejos=1)=>({tipo:'sitio',x,y,n,lejos,o:{usar}})
 // Lo que cuelga de un muro solo se alcanza por su cara, no por detrás.
 const cara=([x,y],n,usar)=>y<2||s.y>y?[cosa(x,y,n,usar,2)]:[]
 function cosas(l){
  const k=cual(l);if(!k)return []
  const q=de(k),P=PLANO[k],r=[...cara(P.fusibles,'Caja de fusibles',()=>fusibles(k)),...cara(P.luzB,'Interruptor',()=>interruptor(k,1)),...cara(P.luzC,'Interruptor',()=>interruptor(k,2)),cosa(...P.mesa,'Armar la historia',()=>reconstruir(k),2)]
  P.pistas.forEach(([x,y],i)=>r.push(cosa(x,y,q.cosas.includes(i)?SITIO[k].cosas[i][0]:'Mirar',()=>mirar(k,i))))
  const i=q.huida
  if(k==='hospital'&&!q.llave)r.push(cosa(...P.huidas[i],'Algo brilla',()=>i!==q.huida?null:i<P.huidas.length-1?pisar(s.x,s.y):hallar(k,'1:La soltó en un charquito, junto a la pared. Está fría y mojada.')))
  if(k==='hotel')r.push(...cara(P.casillero,'El casillero',()=>casillero(k)))
  if(k==='estacion')r.push(cosa(...P.campana,'Tocar la campana',()=>campana(k),2),cosa(...P.reglamento,'Reglamento de toques',()=>reglamento(k),2))
  if(k==='fabrica')P.valvulas.forEach((v,i)=>r.push(cosa(...v,'Girar la válvula',()=>valvula(k,i),2)))
  if(k==='mansion')P.matas.forEach((v,i)=>r.push(cosa(...v,'Mirar la mata',()=>escarbar(k,i))))
  if(k==='cine'){r.push(cosa(...P.proyector,'El proyector',()=>proyector(k)));if(q.foco&&!q.llave)P.filas.forEach((y,f)=>P.butacas.forEach((x,n)=>r.push(cosa(x,y,'Fila '+(f+1)+' · Puesto '+(n+1),()=>butaca(k,f,n)))))}
  if(!q.abierta)P.puerta.forEach(p=>r.push(cosa(...p,'Puerta cerrada',()=>puerta(k))))
  return r
 }
 // Por fuera, la fachada ocupa tres casillas de fondo; por dentro, la puerta cierra el paso.
 function tapa(l){
  const k=cual(l);if(k)return de(k).abierta?[]:PLANO[k].puerta
  return CLAVES.filter(k=>SITIO[k].pueblo===l.id).flatMap(k=>{const [x,y]=SITIO[k].casa;return [-1,0,1].flatMap(a=>[[x+a,y-1],[x+a,y-2]])})
 }
 function llegar(l){
  const k=cual(l);if(!k)return
  const q=de(k)
  carrera=toques=lente=null
  if(!q.visto){q.visto=true;save();charla(null,SITIO[k].n,'3:Todo oscuro. Apenas se ve lo que alumbra la linterna.|0:Primero, la caja de fusibles. Algo en esta sala tiene que tenerla.')}
 }

 // ───── La linterna: oscuridad en cuadros de 8 px, con un cono hacia donde mira y un redondel a los pies.
 const C=8
 function sombraEn(k,x,y,px,py,vx,vy,r){
  // x,y centro del cuadro; devuelve 0 claro, 1 penumbra, 2 oscuro
  const P=PLANO[k];if(luzZona(k,zona(k,x>>5,y>>5)))return 0
  const dx=x-px,dy=y-py,d=Math.hypot(dx,dy)
  if(d<30)return 0
  if(d<48)return 1
  const c=(dx*vx+dy*vy)/d
  if(c>.84&&d<r)return d<r*.72?0:1
  if(c>.7&&d<r*.9)return 1
  if(P.luna&&x>P.luna[0]*32-70&&x<P.luna[2]*32+102&&y>P.luna[1]*32-70&&y<P.luna[3]*32+102)return 1
  return Math.hypot(x-(P.sale*32+16),y-(P.h-1)*32)<30?1:2
 }
 const TONO=['','rgba(20,14,34,.55)','rgba(10,7,20,.94)']
 // De noche, los edificios ya arreglados brillan por la puerta y las ventanas.
 function brillan(l,L){
  if(!(L>.1))return
  for(const k of resueltos())if(SITIO[k].pueblo===l.id){
   const [x,y]=SITIO[k].casa,X=x*32+16,Y=y*32+26;if(!seVe(X,Y-40,120))continue
   halo(X,Y-20,3.4,.8*L);halo(X-34,Y-34,2.2,.6*L);halo(X+34,Y-34,2.2,.6*L);if(k==='cine'||k==='hotel')halo(X,Y-84,2.8,.7*L)
  }
 }
 function luces(l,L){
  const k=cual(l);if(!k)return brillan(l,L)
  const q=de(k)
  if(!(luzZona(k,0)&&luzZona(k,1)&&luzZona(k,2))){
   const d=[[0,1],[-1,0],[1,0],[0,-1]][s.dir||0],m=mio(),px=m.x,py=m.y-14
   // Con movimiento reducido el haz no tiembla y es algo más ancho de alcance.
   const r=motion.matches?200:176+Math.round(Math.sin(now()/130)*4)
   const X0=Math.max(0,Math.floor(cam.x/C)*C),Y0=Math.max(0,Math.floor(cam.y/C)*C),W=Math.min(l.w*32,X0+VISTA.w+C),H=Math.min(l.h*32,Y0+VISTA.h+C)
   for(let y=Y0;y<H;y+=C){let desde=X0,antes=-1
    for(let x=X0;x<=W;x+=C){const v=x<W?sombraEn(k,x+4,y+4,px,py,d[0],d[1],r):-1
     if(v!==antes){if(antes>0){ctx.fillStyle=TONO[antes];ctx.fillRect(desde,y,x-desde,C)}desde=x;antes=v}}}
   // Las huellas de polvo se ven de refilón: con la linterna o el bombillo encima desaparecen.
   if(k==='mansion'&&!q.llave&&!luzZona(k,1))huellas(l,q).forEach(([x,y],i)=>{
    const u=x*32+(i%2?19:9),v=y*32+16;if(sombraEn(k,u,v,px,py,d[0],d[1],r)!==1||Math.hypot(u-px,v-py)<48)return
    ctx.fillStyle='#e8dcc0';ctx.fillRect(u-4,v-4,2,8);ctx.fillRect(u+2,v-4,2,8);ctx.fillRect(u-2,v-6,4,2)})
  }
  // Lo que falta por hallar da un destello, para no andar a ciegas.
  const f=motion.matches?1:(Math.floor(now()/420)%3?1:0)
  const brillo=([x,y])=>{const u=x*32+16,v=y*32+6;ctx.fillStyle='#fff3b0';ctx.fillRect(u-1,v-4-f,2,8+f*2);ctx.fillRect(u-4-f,v-1,8+f*2,2)}
  const P=PLANO[k]
  P.pistas.forEach((p,i)=>{if(!q.cosas.includes(i))brillo(p)})
  if(!q.fusible)brillo(P.fusibles)
  if(!q.llave){
   if(k==='hospital')llaveMojada(l,q,brillo)
   else if(k==='fabrica'){if(q.fusible)P.valvulas.forEach(brillo)}
   else if(k==='cine'?!q.foco&&q.luzB:k!=='mansion')brillo(P.casillero||P.campana||P.proyector)
  }
  if(q.resuelto)espiritu(k)
 }
 function llaveMojada(l,q,brillo){
  let [x,y]=PLANO.hospital.huidas[q.huida]
  if(carrera){
   const r=ruta(l,carrera.de,carrera.a),n=(now()-carrera.t)/(motion.matches?1:90)
   if(n<r.length){const p=r[Math.floor(n)],u=p[0]*32+16,v=p[1]*32+20;ctx.fillStyle='#3a5a6a';ctx.fillRect(u-4,v-6,8,8);ctx.fillStyle='#8ac8e0';ctx.fillRect(u-2,v-4,2,2);ctx.fillStyle='#d8b050';ctx.fillRect(u+4,v-8,6,4);return}
  }
  const u=x*32+10,v=y*32+20;ctx.fillStyle='#d8b050';ctx.fillRect(u,v,6,6);ctx.fillRect(u+6,v+2,10,2);ctx.fillRect(u+12,v+4,2,4);brillo([x,y])
 }
 // La puerta cerrada se pinta aquí; abierta, queda la hoja arrimada. También el agua del hospital y las agujas de la fábrica.
 function suelo(l){
  const k=cual(l);if(!k)return
  const q=de(k),P=PLANO[k],on=q.abierta,[tx,ty]=P.puerta[0],m=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  if(k==='hospital'&&!q.llave&&q.huida)for(let i=0;i<q.huida;i++)ruta(l,P.huidas[i],P.huidas[i+1]).forEach(([x,y],j)=>{const u=x*32+(j%2?10:18),v=y*32+18;m('#5a8aa0a0',u,v,8,4);m('#bfe8ffa0',u+2,v,2,2)})
  if(k==='fabrica')P.valvulas.forEach(([x],i)=>{const u=x*32-8,v=30,n=q.llave?2:q.niv[i];oval(ctx,u,v,10,10,'#21192b');oval(ctx,u,v,8,8,'#f4f0e0');m('#c8443c',u+4,v-4,3,8);m('#4a9a5a',u,v-7,4,3);const [a,b]=[[-5,2],[-4,-4],[2,-6],[6,0]][n];ctx.strokeStyle='#21192b';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(u,v+1);ctx.lineTo(u+a,v+b);ctx.stroke()})
  if(P.mira==='v'){
   const x=tx*32+8,y=ty*32-12
   if(k==='fabrica'){if(on){m('#21192b',x-1,y-3,18,8);m('#8a98a8',x,y-2,16,5)}else{m('#21192b',x-1,y-1,18,78);m('#7a8898',x,y,16,76);for(let i=4;i<74;i+=9)m('#4a5668',x,y+i,16,2);m('#e8b83c',x+2,y+60,12,8);for(let i=0;i<12;i+=6)m('#21192b',x+3+i,y+60,3,8)}return}
   m('#21192b',x-1,y-1,on?7:18,78);m('#8a5a3a',x,y,on?5:16,76)
   if(!on){m('#a8744a',x,y,3,76);m('#5a3a2a',x,y+24,16,3);m('#5a3a2a',x,y+52,16,3);m('#ffd86a',x+10,y+38,4,5)}
   return
  }
  const x=tx*32,y=ty*32-14,c=k==='estacion'?['#7a2e34','#a84a4c','#4a1c26']:k==='hospital'?['#5a8a7a','#8ab8a4','#33584e']:['#8a5a3a','#b87e50','#5a3a2a']
  if(on){m('#21192b',x-1,y-1,8,47);m(c[0],x,y,6,45);m(c[1],x,y,2,45);return}
  m('#21192b',x-1,y-1,34,47);m(c[0],x,y,32,45);m(c[1],x,y,32,2);m(c[1],x,y,2,45);m(c[2],x+30,y,2,45)
  for(const v of [6,26]){m(c[2],x+5,y+v,9,14);m(c[2],x+18,y+v,9,14);m(c[1],x+5,y+v+13,9,1);m(c[1],x+18,y+v+13,9,1)}
  m('#ffd86a',x+25,y+22,4,4)
  if(k==='estacion'){m('#21192b',x-4,y+20,40,6);m('#a8a4b8',x-3,y+21,38,4)}
 }
 // Después de resolver, algo pequeño se queda: lucecitas de agua, la vela, la herradura, la pantalla…
 function espiritu(k){
  const t=motion.matches?0:now()/700,m=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
  if(k==='estacion'){m('#f4f0e0',24*32+14,2*32+14,4,12);m('#ffd86a',24*32+15,2*32+7+Math.round(Math.sin(t*3)),2,7);halo(24*32+16,2*32+10,2.4,.8)}
  else if(k==='hospital')for(let i=0;i<5;i++){const x=21*32+Math.cos(t+i*1.3)*60,y=3*32+Math.sin(t*1.4+i)*22;m('#bfe8ff',x,y,4,4);m('#ffffff',x+1,y+1,2,2)}
  else if(k==='mansion'){const x=11*32-10,y=14*32-12;m('#8a869a',x,y,4,14);m('#8a869a',x+14,y,4,14);m('#8a869a',x+2,y-4,14,4);m('#d8d4e0',x,y,1,12)}
  else if(k==='cine'){const x=9*32+16+Math.round(Math.sin(t*2)*10);m('#a8745a',x-3,18,6,6);m('#3a2430',x-4,15,8,4);m('#c84a8a',x-5,24,10,8);m('#e87ab0',x-9,31,18,6);m('#c84a8a',x-12,37,24,6);halo(x,34,3,.5)}
 }
 function vecinos(l){
  const r=[],k=cual(l)
  if(k&&de(k).resuelto){const v=SITIO[k].vuelve;r.push({x:PLANO[k].vuelve[0],y:PLANO[k].vuelve[1],id:v.id,nombre:v.n,dice:v.d,aband:k,pasea:false,lejos:2})}
  return r
 }
 function hablar(v){
  const k=v?.g?.aband;if(!k)return false
  charla(v.g.id,v.g.nombre,SITIO[k].vuelve.d);return true
 }
 // Lo que el farol de Aurora deja ver: las cosas que faltan y dónde está lo que abre la puerta.
 function dondeLlave(k){
  const q=de(k),P=PLANO[k];if(q.llave)return []
  if(k==='hospital')return [P.huidas[q.huida]]
  if(k==='fabrica')return P.valvulas
  if(k==='mansion')return [P.matas[mataBuena(q)]]
  if(k==='cine')return q.foco?[[puestoDe(q).x,puestoDe(q).y]]:[P.proyector]
  return [P.casillero||P.campana]
 }
 function secretos(l){
  const k=cual(l);if(!k)return []
  const q=de(k)
  return [...PLANO[k].pistas.filter((_,i)=>!q.cosas.includes(i)).map(([x,y])=>({x,y,luz:'azul'})),...dondeLlave(k).map(([x,y])=>({x,y,luz:'oro'}))]
 }
 // Las escenas de despedida: una de folclore y una de familia, si las ganó.
 const final=()=>{
  const r=[]
  for(const sobre of [true,false]){const k=resueltos().find(k=>SITIO[k].sobre===sobre);if(k){const e=SITIO[k];r.push({orden:sobre?14:15,quien:e.n,texto:e.final,lugar:lugar(k),pueblo:e.pueblo,x:PLANO[k].vuelve[0],y:PLANO[k].vuelve[1]+1,gente:[e.vuelve.id],hora:4})}}
  return r
 }
 const diario=()=>{
  if(!s?.f8?.abandonados)return []
  return [{n:'Casas cerradas',cara:'andina',si:()=>CLAVES.some(k=>s.f8.abandonados.l[k]?.visto),
   dice:()=>{const vistos=CLAVES.filter(k=>s.f8.abandonados.l[k]?.visto&&!s.f8.abandonados.l[k].resuelto);return 'Resueltos '+resueltos().length+' de 6.'+(vistos.length?' Pendiente: '+vistos.map(k=>SITIO[k].n).join(', ')+'.':'')}}]
 }
 const noticias=()=>{const r=resueltos();return r.length?[SITIO[r[r.length-1]].noticia]:[]}

 FASE8.modulo({id:'abandonados',nuevo:()=>({l:{}}),
  objetos:CLAVES.map(k=>{const e=SITIO[k];return {k,en:l=>l.id===e.pueblo,fijo:()=>e.casa,ancho:1,fondo:2,medida:128,
   n:()=>e.n,arte:[e.col,0],vivo:()=>s.f8?.abandonados?.l?.[k]?.resuelto?[e.col,1]:null,alto:122,
   usar:()=>{if(s.f8?.abandonados?.l?.[k]?.visto)return FASE8.pasar(lugar(k),null,e.n);charla(null,e.n,'3:'+e.rumor,()=>MENU.abrir(e.n,[{n:'Entrar con la linterna',f:()=>FASE8.pasar(lugar(k),null,e.n)},{n:'Ahora no'}]))},
   pide:()=>!s.f8?.abandonados?.l?.[k]?.resuelto}}),
  cosas,tapa,llegar,pisar,luces,suelo,vecinos,hablar,secretos,final,diario,noticias})
 return {SITIO,PLANO,CLAVES,de,luzZona,zona,resueltos,sombraEn,dondeLlave,ganchos,LLAVES,toqueDe,puestoDe,ruta}
})()
