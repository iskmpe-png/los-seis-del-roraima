'use strict'
// Fase 08 · El farol de Aurora como brújula (propuesta 05). El farol se tiñe del color de lo escondido más cercano y
// alumbra más al acercarse. Cada color lleva además su propia forma (estrella, gota, luna, hoja, triángulo).
FASE8.modulo((()=>{
 const de=()=>FASE8.de('farol'),tengo=()=>de().tengo
 const TIPOS={
  oro:{n:0,palabra:'TESORO',color:'#ffd23e'},azul:{n:1,palabra:'RECUERDO',color:'#4aa8ff'},morado:{n:2,palabra:'ESPANTO',color:'#b060f0'},
  verde:{n:3,palabra:'CAMINO',color:'#58d060'},rojo:{n:4,palabra:'PELIGRO',color:'#ff4838'},
 }
 // ───── Los escondites. donde = [fracción del ancho, fracción del alto]: se busca la casilla libre más cercana.
 const oro=(id,lugar,donde,da,cuenta,o)=>({id,lugar,donde,luz:'oro',da,cuenta,...o})
 const azul=(id,lugar,donde,cuenta,o)=>({id,lugar,donde,luz:'azul',cuenta,...o})
 const morado=(id,lugar,donde,cuenta,opciones,bien,si,no,o)=>({id,lugar,donde,luz:'morado',cuenta,opciones,bien,si,no,...o})
 const rojo=(id,lugar,donde,cuenta,seguro,loco,si,no,o)=>({id,lugar,donde,luz:'rojo',cuenta,opciones:[seguro,loco],bien:0,si,no,...o})
 const verde=(id,lugar,donde,a,cuenta,titulo)=>({id,lugar,donde,luz:'verde',a,cuenta,titulo})
 const C=[
  // Tesoros: siete. Algunos tienen dueño.
  oro('alcancia','caracas',[.12,.72],{cacao:30},'Una alcancía de cochino, enterrada a flor de tierra. Dice «PARA EL GRADO».',{dueno:'Es de alguien que quería graduarse. ¿Qué hacen?',devolver:'La dejan en la escuela de la esquina. La maestra llora y les llena la mochila.',premio:{item:'golfeado',n:3}}),
  oro('lata-zulia','maracaibo',[.82,.66],{cacao:20},'Una lata de leche con fichas de dominó de hueso y veinte cacaos.'),
  oro('botija-andes','andes',[.18,.3],{item:'queso-mano',n:2},'Una botija tapada con cera de abeja: queso ahumado, todavía bueno. ¡Ave María!'),
  oro('morocota','coro',[.8,.25],{cacao:40},'Una morocota de las de antes, envuelta en un pañuelo bordado con unas iniciales.',{dueno:'Las iniciales son de una familia del pueblo.',devolver:'La señora besa el pañuelo de su mamá y les da lo que tiene: conservas de coco.',premio:{item:'conserva-coco',n:3}}),
  oro('carreto','ruta-semiarido',[.45,.3],{item:'cocada',n:3},'Debajo de un carreto roto, tres cocadas en papel de estraza. Algún arriero goloso.'),
  oro('tapara','ruta-guayana',[.6,.45],{cacao:25},'Una tapara colgada a la altura de nadie, con veinticinco cacaos y una pluma azul.'),
  oro('maletin','ruta-yaracuy',[.35,.6],{cacao:35},'Un maletín de vendedor ambulante. Muestras de peines y treinta y cinco cacaos.'),
  // Memoria: siete.
  azul('columpio','valencia',[.2,.25],'0:Un columpio de cabuya que ya nadie usa. La rama guarda la medida de tres niños.|1:El farol se queda quieto, azul, como quien se acuerda de algo bueno.',{da:{item:'trompo'}}),
  azul('carta','bocono',[.15,.75],'0:Una carta sin enviar entre piedras: «Teresa, floreó el café y usted no vuelve».|3:La doblan igualita y la dejan donde estaba. Hay cosas que no son de uno.'),
  azul('silla','elorza',[.7,.25],'0:Un taburete de cuero mirando al río. Aquí alguien esperaba la curiara del correo.|1:Se sientan un rato. El río pasa sin apuro, igual que entonces.'),
  azul('tambor','cabimas',[.25,.3],'0:Un cuero de tambor rajado, con una cinta de San Benito todavía amarrada.|1:Cuando el viento le pega, suena bajito. Cada diciembre alguien viene a saludarlo.',{da:{item:'vela'}}),
  azul('arbol','barquisimeto',[.85,.8],'0:Un corazón en la corteza: «Yoly y Chucho, 1976». Debajo, más nuevo: «Siguen».|4:«¡Siguen y peleando por el control del radio!», dice otra letra. ¡Na\'guará!'),
  azul('escuelita','quibor',[.2,.7],'0:Una pizarrita rota enterrada a medias. Aún se lee: «m-a ma, m-a ma».|1:Con esa letra redonda aprendió a escribir medio pueblo.',{da:{item:'perinola'}}),
  azul('remo','canaima',[.3,.6],'0:Un remo tallado a mano, clavado de pie. Así se avisa que el dueño volvió con bien.|1:Lo dejan como está. El remo está contando algo y no se le interrumpe.'),
  // Ánimas y espantos: cinco, con respeto.
  morado('anima','ruta-llano',[.55,.25],'Una casita de ánima a la orilla del camino, con la vela apagada. Algo suspira.',['Prenderle la vela','Silbarle para saludar','Coger las monedas'],0,'La llama agarra sola. En la casita aparecen monedas «pa los viajeros».','¡Al llano de noche no se le silba! Un frío en la espalda y a correr.',{da:{cacao:25}}),
  morado('llorona','ruta-apure',[.3,.55],'Junto al caño hay un pañal tendido que no se seca nunca. Se oye un llanto bajito.',['Doblarlo y ponerlo alto','Gritar: ¿quién llora?','Meterse al caño'],0,'El llanto se apaga como quien se queda dormido. En la orilla queda un azabache.','El llanto suena ahora detrás de ustedes. ¡Ah malaya! Mejor no preguntar.',{da:{item:'azabache'}}),
  morado('muerto','ruta-piedemonte',[.6,.3],'Un fogón frío con tres tazas puestas. El farol, morado: alguien no tomó café.',['Servirle un guayoyo','Recoger las tazas','Contar un chiste'],0,'La taza del medio amanece vacía. Debajo, unos cacaos: el difunto era cumplido.','Las tazas tintinean solas. Se ofendió: no le gustan los confianzudos.',{da:{cacao:30}}),
  morado('campana','ruta-aragua',[.4,.35],'Una campanita sin badajo que igual repica al pasar. Morado clarito: ánima sin apuro.',['Amarrarle una cinta','Guardarla en el morral','Sacudirla duro'],0,'Repica dos veces, como dando las gracias. A sus pies queda una ramita de ruda.','Repica tan fuerte que espanta los pájaros. Esa no quería viajar.',{da:{item:'ruda',n:2}}),
  morado('jinete','ruta-oriente',[.5,.7],'Huellas de casco que empiezan de la nada y acaban en una cerca. Huele a tabaco.',['Quitarse el sombrero','Seguir las huellas','Plantarse en medio'],0,'Pasa un airón, «¡buenas, mi gente!», y cae una pluma de su sombrero.','El airón los revuelca en el monte. ¡Muchacho \'er cará, se quita uno!',{da:{item:'pluma'}}),
  // Peligros: cinco. Marcarlos también es un premio.
  rojo('pozo','coro',[.3,.75],'Un pozo viejo tapado con tablas podridas, justo donde juegan los niños.','Taparlo con estacas','Asomarse a ver si hay algo','Lo dejan cercado con un trapo rojo. Una vecina les paga con dulce y bendiciones.','Cruje la tabla. Salen raspados y con el orgullo hecho leña.',{da:{item:'majarete',n:2}}),
  rojo('avispas','ruta-cafetales',[.55,.25],'Un matajey del tamaño de un coco colgando sobre el paso de la mula.','Ahumarlo de lejos','Tumbarlo de una pedrada','El enjambre se muda monte adentro. En el hueco quedó un panal con miel.','¡Corran, mano! Las avispas no perdonan.',{da:{item:'miel'}}),
  rojo('derrumbe','ruta-paramo',[.7,.6],'La orilla del camino está hueca: una piedra la sostiene de puro milagro.','Cercar y avisar','Brincarle encima','Quedan las estacas puestas. El arriero del páramo les deja un queso ahumado.','Se va media orilla y uno queda guindando del frailejón.',{da:{item:'queso-mano'}}),
  rojo('cable','maracaibo',[.2,.35],'Un cable pelado echando chispas en un charco, junto a la parada.','Cerrar el paso y llamar','Apartarlo con la mano','La cuadrilla llega «¡al toque!». Se ganaron las gracias y unos patacones, primo.','¡Qué molleja de corrientazo! Se les paró hasta el pelo.',{da:{item:'patacon',n:2}}),
  rojo('raya','ruta-morrocoy',[.5,.6],'En el agua bajita se mueve una sombra plana con aguijón: una raya.','Clavar un palo de aviso','Meter el pie a ver qué es','Los bañistas aplauden. Un pescador les regala coco fresco.','El aguijón roza el tobillo. Se arrastran los pies, ¡siempre!',{da:{item:'agua-coco',n:2}}),
  // Caminos ocultos: cuatro.
  verde('pozo-azul','bocono',[.06,.25],'f8-farol-pozo','Entre dos matas hay piedritas en fila. El caminito baja hacia un ruido de agua.','Pozo Encantado'),
  verde('duna','coro',[.55,.06],'f8-farol-aljibe','La arena dejó al aire un empedrado viejo que se mete entre los cardones.','Aljibe de los Cardones'),
  verde('garcero','ruta-llano',[.3,.85],'f8-farol-garzas','Por aquí bajan las garzas. Detrás del monte hay una trocha de ganado.','Garcero de Camoruco'),
  verde('uveros','porlamar',[.85,.85],'f8-farol-caleta','Los uveros hacen un túnel que huele a salitre. Alguien lo camina descalzo.','Caleta de los Botes'),
  // Dentro de los rincones nuevos.
  azul('espiral','f8-farol-pozo',[.72,.62],'0:La espiral pintada está fresca: alguien la repasa todos los años.|1:En Boconó dicen que el agua quieta guarda lo que uno le cuenta.',{da:{item:'semilla'}}),
  oro('tinaja-vieja','f8-farol-aljibe',[.25,.4],{cacao:30},'Bajo una tinaja rota, monedas envueltas en hoja de maíz. Treinta cacaos.'),
  azul('promesa','f8-farol-caleta',[.3,.65],'0:Un barquito de madera a los pies de la Virgen del Valle: una promesa cumplida.|1:«Volvimos todos», dice la quilla. Le dejan su flor al lado.',{da:{item:'campanita'}}),
  oro('nido-oro','f8-farol-garzas',[.22,.7],{cacao:25},'En el chinchorro del caney, un atado olvidado: cacaos y un anzuelo de plata.'),
 ]
 const porId=Object.fromEntries(C.map(c=>[c.id,c]))

 const puestos=new Map()
 function sitio(c){
  let p=puestos.get(c.id);if(p)return p
  const l=LUGARES[c.lugar],libre=(x,y)=>y>0&&x>0&&y<l.h-1&&x<l.w-1&&'.+ge'.includes(l.rejilla[y][x])
  // Solo cuenta lo que se alcanza desde la entrada.
  const v=new Set([l.entrada.y*1000+l.entrada.x]),q=[[l.entrada.x,l.entrada.y]]
  for(const [x,y] of q)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,k=Y*1000+X;if(X>=0&&Y>=0&&X<l.w&&Y<l.h&&!v.has(k)&&SE_PISA.includes(l.rejilla[Y][X])){v.add(k);if(l.rejilla[Y][X]!=='d')q.push([X,Y])}}
  const no=new Set([...l.gente,...l.cofres,...l.carteles||[],...l.puertas,...l.secretos||[],l.parada,l.teleferico,l.entrada].filter(Boolean).map(g=>g.y*1000+g.x))
  const ax=c.donde[0]*l.w,ay=c.donde[1]*l.h;let mejor=1e9
  for(const [x,y] of q){
   const d=(x-ax)**2+(y-ay)**2
   if(d<mejor&&libre(x,y)&&!no.has(y*1000+x)&&!no.has((y-1)*1000+x)&&[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>libre(x+a,y+b)).length>2){mejor=d;p=[x,y]}
  }
  puestos.set(c.id,p||=[l.entrada.x,l.entrada.y]);return p
 }
 const falta=c=>!de().hallados[c.id]
 const aqui_=l=>C.filter(c=>c.lugar===l.id)

 // ───── Qué señala el farol: lo suyo, lo de los otros módulos y lo que ya había en el mundo.
 function fuentes(l){
  const r=[...FASE8.secretos(l)]
  for(const c of l.cofres)if(!abierto(c))r.push({x:c.x,y:c.y,luz:'oro'})
  for(const q of AVENTURAS.secretos(l))r.push({x:q.x,y:q.y,luz:'oro'})
  const m=sitioRecuerdo(l);if(m)r.push({x:m.x,y:m.y,luz:'azul'})
  if(l.espanto&&afuera()&&night()&&!s.calmados.includes(l.espanto)){const [x,y]=apartado(l,'gr');r.push({x,y,luz:'morado'})}
  for(const f of s.fieras){if(f.espanto)r.push({x:f.x,y:f.y,luz:'morado'});else if(f.jefe)r.push({x:f.x,y:f.y,luz:'rojo'})}
  return r
 }
 function senal(l=plano()){
  if(!tengo())return null
  let mejor=null,d0=1e9
  for(const q of fuentes(l)){const d=Math.hypot(q.x-s.x,q.y-s.y)-(q.luz==='rojo'?.6:0);if(d<d0){d0=d;mejor=q}}
  if(!mejor||d0>14)return null
  return {...mejor,d:Math.max(0,d0),nivel:d0<=2.5?3:d0<=7?2:1}
 }

 // ───── Encontrar.
 const dar=da=>{if(!da)return;if(da.cacao)COMERCIO.ganar(s,da.cacao);if(da.item)COMERCIO.dar(s,da.item,da.n||1)}
 const cierra=(c,como)=>{de().hallados[c.id]=como;save()}
 const narra=(t,luego)=>{say(t.includes(':')&&/^\d:/.test(t)?t:'0:'+t,null,'El farol');if(luego)dialogue.luego=luego}
 function herir(){for(const h of allies())h.hp=Math.max(1,h.hp-Math.round(h.max*.15))}
 function hallar(c){
  if(!falta(c))return
  if(c.luz==='verde'){
   cierra(c,'abierto');sound('magia')
   return narra(c.cuenta.slice(0,84),()=>avisar('Camino descubierto. Tóquelo para entrar a '+c.titulo+'.'))
  }
  if(c.luz==='azul'){cierra(c,'visto');dar(c.da);sound('magia');return narra(c.cuenta)}
  if(c.luz==='oro'){
   const tomar=()=>{cierra(c,'tomado');dar(c.da);sound('win');avisar(c.da.cacao?'+'+c.da.cacao+' cacaos.':'Guardado en la mochila.')}
   sound('menu')
   if(!c.dueno){cierra(c,'tomado');dar(c.da);sound('win');return narra(c.cuenta.slice(0,84))}
   return narra(c.cuenta.slice(0,84)+'|0:'+c.dueno,()=>{MENU.abrir('Tiene dueño. ¿Qué hacen?',[
    {n:'Buscar al dueño',f:()=>{cierra(c,'devuelto');dar(c.premio);sound('win');narra(c.devolver.slice(0,84))}},
    {n:'Quedárselo',f:tomar},
    {n:'Dejarlo por ahora'},
   ])})
  }
  // Ánimas y peligros: se lee la situación y se escoge. Si sale mal, se puede volver.
  const orden=FASE8.azar(c.id,c.opciones.length)
  return narra(c.cuenta.slice(0,84),()=>MENU.abrir(c.luz==='rojo'?'¡Cuidado! ¿Qué hacen?':'¿Qué hacen?',[
   ...c.opciones.map((_,i)=>{const k=(i+orden)%c.opciones.length;return {n:c.opciones[k],f:()=>{
    if(k===c.bien){cierra(c,'bien');dar(c.da);sound('win');return narra(c.si.slice(0,100))}
    sound('timbre');if(c.luz==='rojo')herir();else for(const h of allies())h.hp=Math.max(1,h.hp-Math.round(h.max*.08))
    save();narra(c.no.slice(0,100))}}}),
   {n:'Alejarse despacio'},
  ]))
 }
 const entrar=c=>{const l=LUGARES[c.a];if(l)FASE8.pasar(c.a,[l.entrada.x,l.entrada.y],c.titulo);else avisar('El monte tapó la trocha.')}

 // ───── Recoger el farol: cuelga junto a la puerta de la escuela.
 const NOTA='0:«Este farol no alumbra: señala. Si se tiñe, hay algo cerca que nadie ha mirado.»|1:«Dorado, cosas guardadas. Azul, memoria. Morado, ánimas. Verde, caminos.»|3:«Rojo es que ande con cuidado. Mientras más alumbre, más cerca está.»'
 const AURORA='1:Tenga mi farolito viejo, mijo. No alumbra mucho: lo que hace es señalar.|0:Dorado es cosa guardada; azul, recuerdo; morado, ánima; verde, camino.|3:Y si se pone rojo, ande con cuidado. Mientras más brille, más cerca está.'
 function recoger(){
  de().tengo=true;sound('magia');save()
  const fin=s.vencidos.includes('roraima')
  say(fin?AURORA:NOTA,'aurora',fin?'Doña Aurora':'Nota de doña Aurora')
  dialogue.luego=()=>avisar('Lleva el farol de Aurora. El color dice qué hay; la forma, también.')
 }

 function cosas(l){
  if(!tengo())return []
  return aqui_(l).flatMap(c=>{
   const [x,y]=sitio(c)
   if(falta(c))return [{tipo:'secreto',x,y,n:c.luz==='oro'?'Escarbar aquí':'Mirar bien',q:{f8farol:()=>hallar(c)},lejos:1}]
   if(c.luz==='verde')return [{tipo:'secreto',x,y,n:'Entrar a '+c.titulo,q:{f8farol:()=>entrar(c)},lejos:1}]
   return []
  })
 }
 const CELDA={oro:1,azul:2,morado:3,rojo:4,verde:5}
 function figuras(l){
  const r=[]
  for(const c of aqui_(l))if(!falta(c)){
   const [x,y]=sitio(c),X=x*T+16,Y=pies(y)
   r.push({x:X,y:Y-(c.luz==='verde'?14:6),dibuja(){pide('f8-farol');if(ART['f8-farol'])spr(ctx,ART['f8-farol'],CELDA[c.luz]*64,0,64,64,X-32,Y-58)}})
  }
  const q=senal(l)
  if(tengo()){
   // El farolito en la mano: la llama se inclina hacia lo escondido.
   const p=posicion(),lado=s.dir===1?-13:13
   r.push({x:p.x+lado,y:p.y+1,dibuja(){
    const X=p.x+lado-5,Y=p.y-22,color=q?TIPOS[q.luz].color:'#fff0c0',dx=q?Math.sign(q.x-s.x)*2:0
    box(X+3,Y-4,4,3,ink);box(X,Y-1,10,13,ink);box(X+1,Y,8,11,'#c8943c');box(X+2,Y+2,6,7,'#2a1c34');box(X+3+dx,Y+3,4,5,color);box(X+4+dx,Y+4,2,2,'#fffbe8')
   }})
  }
  return r
 }
 function luces(l){
  const q=senal(l);if(!q)return
  pide('f8-farol-luz');const im=ART['f8-farol-luz'];if(!im)return
  const p=posicion(),n=TIPOS[q.luz].n,cerca=Math.max(0,1-q.d/14),lado=160*(.6+cerca*1.3)
  const dx=Math.sign(q.x-s.x)*10*cerca,dy=Math.sign(q.y-s.y)*10*cerca,antes=ctx.globalAlpha??1
  ctx.globalAlpha=Math.min(1,.45+cerca*.45+(motion.matches?0:Math.sin(now()/(520-cerca*260))*.08))
  ctx.drawImage(im,n*160,0,160,160,Math.round(p.x+dx-lado/2),Math.round(p.y-16+dy-lado/2),lado,lado)
  ctx.globalAlpha=antes
 }
 // La marca: forma, palabra y tres puntos de cercanía. Sirve sin ver colores y sin movimiento.
 function encima(l){
  const q=senal(l);if(!q||mode!=='world'||dialogue)return
  pide('f8-farol-hud');const im=ART['f8-farol-hud'],t=TIPOS[q.luz],x=8,y=narrow()?70:62
  box(x,y,150,46,'#120b1fe0');box(x,y,150,2,t.color)
  if(im)ctx.drawImage(im,t.n*24,0,24,24,x+4,y+6,32,32)
  pixelText(q.d<=1.5?'AQUÍ':t.palabra,x+40,y+25,{escala:2,color:'#fff3d4'})
  for(let i=0;i<3;i++){const X=x+42+i*18;box(X,y+31,14,10,ink);box(X+2,y+33,10,6,i<q.nivel?t.color:'#3a2e50')}
 }
 const secretos=l=>aqui_(l).filter(falta).map(c=>{const [x,y]=sitio(c);return {x,y,luz:c.luz}})
 const objetos=[{k:'colgado',en:l=>l.id==='escuela',fijo:()=>[11,12],si:()=>s.briefed&&!tengo(),ancho:0,arte:[0,0],hoja:'f8-farol',n:()=>'Descolgar el farol de Aurora',usar:recoger,pide:()=>true}]
 const base=AVENTURAS.hallar;AVENTURAS.hallar=q=>q.f8farol?q.f8farol():base(q)
 const diario=()=>[{n:'El farol de Aurora',cara:'aurora',si:()=>tengo(),
  dice:()=>{const k=C.filter(c=>!falta(c)).length;return 'Escondites hallados: '+k+' de '+C.length+'. Dorado tesoro, azul recuerdo, morado ánima, verde camino, rojo peligro.'}}]

 return {id:'farol',nuevo:()=>({tengo:false,hallados:{}}),objetos,cosas,figuras,luces,encima,secretos,diario,sitios:{C,porId,sitio},senal,hallar}
})())
