'use strict'
// Fase 08 · Adoptar un perro callejero (propuesta 03). El perro es uno de los que ya andan por los pueblos
// (calendario.js): se gana con comida, paciencia y volviendo otro día. Después camina, huele, escarba y avisa.
FASE8.modulo((()=>{
 const NOMBRES=['Canela','Tizón','Papelón','Onoto','Mamón','Cocuy','Guayoyo','Arepita','Trueno','Pelusa','Cachapo','Luna']
 const COMIDAS=['pan','arepa','empanada','cachapa','queso-mano']
 const de=()=>FASE8.de('perro'),adoptado=()=>!!de().nombre,nombre=()=>de().nombre,pelaje=()=>de().pelaje
 const hoja=()=>'f8-perro-'+(pelaje()+1),calle=()=>'perro-'+(pelaje()+1)

 // ───── Sitios: la casilla pisable más cercana a una querencia, siempre la misma.
 const fijosDe=l=>new Set([...l.gente,...l.cofres,...l.carteles||[],...l.puertas,...l.secretos||[],l.parada,l.teleferico,l.entrada].filter(Boolean).map(p=>p.y*1000+p.x))
 const libre=(x,y,l)=>y>0&&x>0&&y<l.h-1&&x<l.w-1&&'.+ge'.includes(l.rejilla[y][x])
 function junto(l,[ax,ay]){
  const no=fijosDe(l);ax=Math.max(1,Math.min(l.w-2,ax));ay=Math.max(1,Math.min(l.h-2,ay))
  for(let r=0;r<Math.max(l.w,l.h);r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
   const x=ax+i,y=ay+j
   if(Math.max(Math.abs(i),Math.abs(j))===r&&libre(x,y,l)&&!no.has(y*1000+x)&&[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>libre(x+a,y+b,l)).length>2)return [x,y]
  }
  return [l.entrada.x,l.entrada.y]
 }
 const puestos=new Map()
 const punto=(clave,lugar,ancla)=>{let p=puestos.get(clave);if(!p){const l=LUGARES[lugar];puestos.set(clave,p=junto(l,typeof ancla==='function'?ancla(l):ancla))}return p}
 const cerca=(x,y)=>Math.abs(s.x-x)+Math.abs(s.y-y)

 // ───── Lo que el perro tiene enterrado por ahí.
 const E=(id,lugar,ancla,da,texto)=>({id,lugar,ancla,da,texto})
 const ENTERRADOS=[
  E('chancleta','maracaibo',l=>[l.entrada.x+9,l.entrada.y+7],{cacao:10},'Una chancleta guarimbera. Debajo, diez cacaos que alguien escondió del marido.'),
  E('metra','caracas',l=>[l.entrada.x-9,l.entrada.y+5],{cacao:15},'Un pote de leche con metras y quince cacaos. El tesoro de un chamo de otra época.'),
  E('hueso','bocono',l=>[l.entrada.x-10,l.entrada.y-6],{item:'papelon',n:2},'Un hueso viejísimo y, al lado, dos panelas de papelón envueltas en hoja de cambur.'),
  E('lata','coro',l=>[l.entrada.x-14,l.entrada.y-10],{cacao:20},'Una lata de galletas con veinte cacaos y una nota: «Pa cuando llueva».'),
  E('botija','elorza',l=>[l.entrada.x+10,l.entrada.y+5],{item:'queso-mano',n:2},'Una tinajita sellada con cera: dos quesos de mano todavía envueltos.'),
  E('cascabel','porlamar',l=>[l.entrada.x+14,l.entrada.y+10],{cacao:15},'Un cascabel de plata negra y quince cacaos. El perro se queda con el cascabel.'),
  E('trompo','carora',l=>[l.entrada.x+12,l.entrada.y-8],{item:'cocada',n:2},'Un trompo sin guaral y dos cocadas en un frasco bien tapado.'),
  E('llave','barinas',l=>[l.entrada.x-8,l.entrada.y+6],{cacao:12},'Una llave que no abre nada conocido, amarrada a doce cacaos.'),
  E('alpargata','andes',l=>[l.entrada.x+7,l.entrada.y+7],{item:'arepa',n:3},'Una alpargata sola y tres arepas andinas envueltas en un paño. Frías, pero buenas.'),
  E('pelota','saman',l=>[l.entrada.x-9,l.entrada.y+7],{cacao:25},'La pelota de la caimanera perdida y veinticinco cacaos de una apuesta sin cobrar.'),
 ]
 const porSacar=l=>ENTERRADOS.filter(e=>e.lugar===l.id&&!de().enterrados.includes(e.id))
 const sitioDe=e=>punto('ent-'+e.id,e.lugar,e.ancla)

 // ───── Rastros: dos personas perdidas. Cada paso está en un lugar de verdad y se sigue a pie.
 const RASTROS=[
  {id:'chuito',pueblo:'bocono',quien:'Misia Eloína',cara:'abuela',ancla:l=>[l.entrada.x+5,l.entrada.y-4],perdido:'Chuíto',hallado:'nino',premio:{cacao:40,item:'queso-mano',n:2},
   pide:'0:Ay, mi señor, mi nieto Chuíto se fue atrás de un chivo y no aparece.|1:Usted que anda con ese animalito tan despierto, ¿no me lo pone a oler?|3:Aquí tiene la cachucha del muchacho. ¡Que Dios me lo cuide, pues!',
   sinPerro:'0:Mi nieto Chuíto no aparece desde el almuerzo, y yo con estas rodillas.|1:Si tuviera un perrito que oliera bien... Vuelva si consigue uno, ¿sí o qué?',
   gracias:'3:¡Chuíto! ¡Muérgano, casi me mata del susto!|4:Gracias, mijo. Tome, para usted y para el perro, que se lo ganó primero.',
   halla:'1:¡El chivo se metió aquí y yo me quedé cuidándolo, mano!|3:No estaba perdido, el perdido era el chivo. ¿Mi abuela está muy brava?',
   pasos:[
    {lugar:'bocono',ancla:l=>[l.w-7,16],t:'Mordiscos de chivo y una huella de alpargata chiquita. Van hacia el páramo.'},
    {lugar:'ruta-paramo',ancla:[10,5],t:'Aquí se sentó: conchas de cambur. El rastro baja por el lado de la quebrada.'},
    {lugar:'ruta-paramo',ancla:[16,22],perdido:[[8,27],[24,17],[25,31]],t:'El perro da vueltas: el agua borró el olor. Busque y mire cuándo para las orejas.',
     no:['Puro frailejón y viento. El perro ni se inmuta.','Una cueva vacía que huele a musgo. Por aquí no pasó.'],si:'¡Pelos de chivo enredados en el alambre! El perro pega un ladrido: es por aquí.'},
    {lugar:'ruta-paramo',ancla:[22,42],persona:1,t:''},
   ]},
  {id:'eusebio',pueblo:'coro',quien:'Señora Chela',cara:'tejedora',ancla:l=>[l.entrada.x-6,l.entrada.y-5],perdido:'Don Eusebio',hallado:'abuelo',premio:{cacao:60},
   pide:'0:Eusebio salió a medianoche en piyama. Dice que iba a cerrar la bodega.|1:La bodega la vendimos hace quince años. Se le enreda la memoria.|0:Aquí está su pañuelo. Póngaselo en la nariz al perro, por favor.',
   sinPerro:'0:Mi marido Eusebio anda perdido desde anoche, y la arena borra todo.|1:Haría falta un perro que sepa oler. Si tiene uno, vuelva. No tarde.',
   gracias:'4:Eusebio, viejo terco, la próxima me despiertas y vamos los dos.|3:Gracias. Sesenta cacaos, que eran para el pasaje de buscarlo más lejos.',
   halla:'1:¿Ya abrieron? Yo estoy esperando al del hielo desde temprano.|0:Ah, carrizo... no hay hielo, ¿verdad? Lléveme con la Chela, pues.',
   pasos:[
    {lugar:'coro',ancla:[10,20],t:'Chancletazos juntos en la arena, de quien camina despacio. Van al camino viejo.'},
    {lugar:'ruta-falcon',ancla:[54,13],t:'Un botón de piyama junto a un cardón. El perro lo huele y tira hacia el oeste.'},
    {lugar:'ruta-falcon',ancla:[34,15],perdido:[[44,8],[22,20],[18,8]],t:'El viento barrió las huellas. Busque alrededor y fíjese en el perro.',
     no:['Un chivo lo mira como preguntando qué se le perdió. Aquí no es.','Solo tunas. El perro estornuda y sigue.'],si:'¡El sombrero de Don Eusebio, encima de una piedra! Y el perro ya no quiere esperar.'},
    {lugar:'ruta-falcon',ancla:[9,12],persona:1,t:''},
   ]},
 ]
 const enc=id=>{const q=de().encargos;return q[id]||(q[id]={estado:'',paso:0})}
 const pasoDe=r=>{const e=enc(r.id);return e.estado==='rastro'?r.pasos[e.paso]:null}
 const sitioPaso=(r,i)=>punto('ras-'+r.id+i,r.pasos[i].lugar,r.pasos[i].ancla)
 const activo=l=>{for(const r of RASTROS){const p=pasoDe(r);if(p&&p.lugar===l.id)return {r,p,i:enc(r.id).paso}}return null}
 const dar=p=>{if(p.cacao)COMERCIO.ganar(s,p.cacao);if(p.item)COMERCIO.dar(s,p.item,p.n||1)}

 function pedir(r){
  const e=enc(r.id)
  if(e.estado==='hecho')return say('3:Aquí andamos, gracias a ustedes. ¡Y a ese perro, que no se le olvide!',r.cara,r.quien)
  if(e.estado==='hallado'){e.estado='hecho';dar(r.premio);sound('win');save();return say(r.gracias,r.cara,r.quien)}
  if(!adoptado()||de().modo!=='va')return say(adoptado()?'0:¿Y el perrito? Sin él no hay quien huela. Vaya a buscarlo a su casa.':r.sinPerro,r.cara,r.quien)
  if(e.estado==='rastro')return say('1:¿Nada todavía? Siga el perro, que él sabe más que todos nosotros.',r.cara,r.quien)
  if(!sabe('rastro')){say('0:Huele la prenda y se sienta. A ese perro nadie le ha enseñado a seguir un rastro. ¿Y si aprende aquí mismo?',r.cara,r.quien);dialogue.luego=()=>ensenar('rastro',()=>pedir(r));return}
  e.estado='rastro';e.paso=0;save()
  say(r.pide,r.cara,r.quien);dialogue.luego=()=>avisar(nombre()+' huele la prenda, para las orejas y arranca. Sígalo.')
 }
 function revisar(r,i){
  const e=enc(r.id),p=r.pasos[i]
  if(p.persona){e.estado='hallado';sound('win');ladrar();say(r.halla,r.hallado,r.perdido);dialogue.luego=()=>avisar(r.perdido+' está bien. Avise a '+r.quien+'.');save();return}
  e.paso++;sound('menu');save();guia=null
  say('0:'+p.t.slice(0,84),null,nombre())
 }
 function tantear(r,i,j){
  const e=enc(r.id),p=r.pasos[i]
  if(j){avisar(p.no[j-1]);return}
  e.paso++;sound('win');ladrar();save();guia=null;avisar(p.si)
 }

 // ───── Ganárselo: paciencia leyendo al perro, comida y otra visita.
 const SENAS=[
  ['Orejas gachas, la cola metida y mirándolo de reojo.',0],
  ['Levanta una oreja y ladea la cabeza. Quiere saber quién es usted.',1],
  ['Estira el hocico y olfatea el aire en dirección a su mano.',2],
  ['Barre el suelo con la cola y saca media lengua.',3],
 ]
 const GESTOS=['Quedarse quieto y mirar a otro lado','Agacharse de medio lado','Ofrecer la mano, palma abajo','Rascarle detrás de la oreja']
 let trato=null
 const claveDe=p=>s.lugar+':'+p.id
 function acercar(p){
  const clave=claveDe(p),c=de().confianza[clave]||(de().confianza[clave]={n:0,j:-9})
  if(c.j===FASE8.jornada()){amigarse(p);avisar('Ya lo reconoce, pero por hoy fue bastante. Vuelva otro día (una noche en la posada sirve).');return}
  p.estado='sentado';p.prox=now()+60000;p.cansado=now()+60000
  trato={p,clave,c,turno:0,aciertos:0,fallos:0,comio:false,msg:c.n?'Se acuerda de usted: ya no se esconde. Con calma, otra vez.':'Un perro de la calle. No se lo gana a la carrera: mírelo antes de moverse.'}
  pintarTrato()
 }
 const sena=()=>SENAS[FASE8.azar(trato.clave+':'+trato.c.n+':'+trato.turno,4)]
 const fondo=(c,gesto,extra)=>{
  FASE8.lapiz.lamina(c,'f8-perro-lamina-esquina')
  c.fillStyle='#160c2c55';c.beginPath?.();c.fillRect(196,356,250,14)
  FASE8.lapiz.celda(c,'f8-perro-cerca',gesto,trato?trato.p.id-1:pelaje(),96,96,176,92,3)
  extra?.(c)
 }
 function pintarTrato(){
  const t=trato,[texto,bueno]=sena(),listo=t.aciertos>=3
  const hay=COMIDAS.filter(i=>COMERCIO.tener(s,i))
  const acciones=listo?[]:GESTOS.map((g,i)=>[g,()=>{
   if(i===bueno){t.aciertos++;t.msg='Bien leído. Se acerca un paso.';sound('menu')}
   else{t.fallos++;t.msg='Eso lo asustó un poco. Respire y mírelo mejor.';sound('ladra')}
   t.turno++
   if(t.fallos>1){const p=t.p;trato=null;RONDA.mostrar({titulo:'Se apartó',subtitulo:'Sin apuro',texto:'El perro se echó bajo un banco. No pasa nada: vuelva con más calma.',pintar:c=>{FASE8.lapiz.lamina(c,'f8-perro-lamina-esquina');FASE8.lapiz.celda(c,'f8-perro-cerca',0,p.id-1,96,96,304,200,2)},acciones:[],volver:null});return}
   pintarTrato()
  }])
  if(!t.comio)acciones.push([hay.length?'Ponerle comida ('+COMERCIO.OBJETOS[hay[0]].n+')':'No trae comida (pan, arepa, empanada o queso)',()=>{
   COMERCIO.quitar(s,hay[0],1);t.comio=true;t.msg='Se lo come en dos bocados y se relame.';sound('menu');save();pintarTrato()},!hay.length])
  if(listo&&t.comio)acciones.push([t.c.n?'Ponerle nombre':'Despedirse hasta otro día',cerrarTrato])
  acciones.push([listo?'Dejarlo por hoy':'Solo acariciarlo y seguir',()=>{const p=t.p;trato=null;RONDA.cerrar();amigarse(p)}])
  RONDA.mostrar({titulo:'El perro de la calle',subtitulo:'Paciencia '+Math.min(3,t.aciertos)+' de 3 · '+(t.comio?'ya comió':'con hambre')+' · visita '+(t.c.n+1)+' de 2',
   texto:t.msg+' '+(listo?t.comio?'Se deja tocar y no le quita los ojos de encima.':'Confía, pero tiene las costillas marcadas. Algo de comer.':texto),
   pintar:c=>fondo(c,listo?3:bueno),acciones,volver:null})
 }
 function cerrarTrato(){
  const t=trato
  if(!t.c.n){t.c.n=1;t.c.j=FASE8.jornada();trato=null;save();RONDA.cerrar();amigarse(t.p);say('0:Los acompaña media cuadra y se queda mirando. Mañana habrá que volver.',null,'El perro');return}
  bautizar(t)
 }
 function bautizar(t){
  let escrito=''
  const poner=n=>{
   n=String(n).replace(/[^\p{L}\p{N} ]/gu,'').replace(/\s+/g,' ').trim().slice(0,12)
   if(!n){avisar('Escriba un nombre o escoja uno.');return}
   const q=de();q.nombre=n[0].toUpperCase()+n.slice(1);q.pelaje=t.p.id-1;q.origen=t.clave;q.modo='va';trato=null;cuerpo=null
   quitarDeLaCalle();sound('win');save();RONDA.cerrar()
   say('3:'+q.nombre+' mueve la cola con todo el cuerpo. Ya no es de la calle.|0:En la escuela del Roraima le harán un rincón. Tóquelo para enseñarle cosas.',null,q.nombre)
  }
  RONDA.mostrar({titulo:'¿Cómo se va a llamar?',subtitulo:'Escoja uno o escríbalo',texto:'Se sienta delante de usted a esperar su nombre.',
   pintar:c=>{FASE8.lapiz.lamina(c,'f8-perro-lamina-esquina');FASE8.lapiz.celda(c,'f8-perro-cerca',3,t.p.id-1,96,96,176,92,3)},
   acciones:[...NOMBRES.slice(0,8).map(n=>[n,()=>poner(n)]),['Ponerle el nombre escrito',()=>poner(escrito)]],volver:null})
  const caja=document.createElement('input');caja.maxLength=12;caja.placeholder='Escriba otro nombre';caja.autocomplete='off'
  caja.setAttribute?.('aria-label','Nombre del perro')
  caja.oninput=()=>{escrito=caja.value};caja.onkeydown=e=>{e.stopPropagation?.();if(e.key==='Enter'){e.preventDefault?.();poner(escrito)}}
  if(caja.style)caja.style.minHeight='44px'
  el('ronda-lista').append(caja)
 }
 const quitarDeLaCalle=()=>{const o=de().origen;if(!o)return;for(let i=perros.length-1;i>=0;i--)if(s.lugar+':'+perros[i].id===o)perros.splice(i,1)}

 // ───── El cuerpo del perro en el mundo (no se guarda: al cargar aparece detrás).
 let cuerpo=null,guia=null,ladraHasta=0,quieto=0,oliendo=null,visto='',avisoEspanto='',enMorral=''
 const ladrar=(ms=1400)=>{ladraHasta=now()+ms;sound('ladra')}
 const enCasaRincon=()=>SITIOS.plan(LUGARES.escuela).get('perro-rincon')
 const querencia=()=>[16,12]
 const techado=l=>l.tipo==='interior'&&!l.id.includes('metro')
 const metro=l=>l.id.includes('metro')
 const aCuestas=l=>metro(l)
 // En los recuerdos de infancia nadie tenía todavía perro, y bajo el agua no hay quien lo acompañe.
 const ajeno=l=>/^f8-(recuerdos|roques-mar)/.test(l.id)
 const acompana=l=>adoptado()&&de().modo==='va'&&!aCuestas(l)&&!techado(l)&&!ajeno(l)
 const nada=()=>embarcado()||montando()&&celda(s.x,s.y)==='w'
 // Ruta a pie de casilla en casilla, para que no atraviese paredes cuando va adelante.
 function camino(a,b,l){
  const k=(x,y)=>y*1000+x,de0=new Map([[k(...a),null]]),cola=[a]
  for(let i=0;i<cola.length&&i<4000;i++){
   const [x,y]=cola[i]
   if(x===b[0]&&y===b[1]){const r=[];for(let c=cola[i];c;c=de0.get(k(...c)))r.unshift(c);return r.slice(1)}
   for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+u,Y=y+v;if(X>=0&&Y>=0&&X<l.w&&Y<l.h&&!de0.has(k(X,Y))&&SE_PISA.includes(l.rejilla[Y][X])){de0.set(k(X,Y),cola[i]);cola.push([X,Y])}}
  }
  return []
 }
 const tile=c=>[Math.floor(c.x/T),Math.floor((c.y-7)/T)]
 function alLado(){
  const [a,b]=frente()
  for(const [u,v] of [[-b,-a],[b,a],[-a,-b]]){const x=s.x+u,y=s.y+v;if((u||v)&&pisable(celda(x,y))&&!puertaEn(x,y))return {x:x*T+16,y:pies(y)}}
  return {x:s.x*T+16,y:pies(s.y)+2}
 }
 function poner(c){cuerpo={x:c.x,y:c.y,dir:s.dir,pose:'sentado',anda:false,lugar:s.lugar}}
 function andarHacia(m,dt,v){
  const dx=m.x-cuerpo.x,dy=m.y-cuerpo.y,d=Math.hypot(dx,dy)
  if(d<2){cuerpo.anda=false;return true}
  const paso=Math.min(d,v*dt);cuerpo.x+=dx/d*paso;cuerpo.y+=dy/d*paso;cuerpo.anda=true
  cuerpo.dir=Math.abs(dx)>Math.abs(dy)*1.1?dx<0?1:2:dy<0?3:0
  return false
 }
 // Qué le llama la nariz: primero el rastro, luego lo enterrado, y lo escondido si se le pide.
 function meta(l){
  const a=activo(l)
  if(a){const [x,y]=a.p.perdido?sitioPaso(a.r,a.i):sitioPaso(a.r,a.i);
   if(a.p.perdido){const [bx,by]=punto('tan-'+a.r.id+0,a.p.lugar,a.p.perdido[0]);return cerca(bx,by)<8?{x:bx,y:by,haz:'ladra',k:'si'}:null}
   return {x,y,haz:'ladra',k:'rastro'}}
  if(sabe('busca'))for(const e of porSacar(l)){const [x,y]=sitioDe(e);if(cerca(x,y)<=6||guia?.k==='ent-'+e.id)return {x,y,haz:'escarba',k:'ent-'+e.id,e}}
  return guia?.lugar===l.id?guia:null
 }
 function vivir(dt,t){
  if(!adoptado()){cuerpo=null;return}
  const l=plano();dt=Math.min(.1,dt||.016)
  quitarDeLaCalle()
  if(de().modo==='casa'){if(l.id!=='escuela'){cuerpo=null;return}const [x,y]=enCasaRincon();if(!cuerpo||cuerpo.lugar!==l.id)poner({x:x*T+44,y:pies(y)});cuerpo.anda=false;cuerpo.pose=night()?'dormido':'echado';cuerpo.dir=0;return}
  if(!acompana(l)){
   cuerpo=null
   if(aCuestas(l)&&enMorral!==s.lugar){enMorral=s.lugar;avisar(nombre()+' viaja en el morral. Asoma el hocico en cada estación.')}
   return
  }
  if(tarde){
   if(now()<tarde){cuerpo=null;return}
   tarde=0;ladrar()
   if(tardeDia!==FASE8.jornada()){tardeDia=FASE8.jornada();avisar(nombre()+' vuelve corriendo desde la esquina. Todavía no sabe esperar en la puerta.')}
  }
  if(!cuerpo||cuerpo.lugar!==s.lugar)poner(rastroA(34)||alLado())
  const p=posicion(),lider={x:p.x,y:p.y},lejos=Math.hypot(lider.x-cuerpo.x,lider.y-cuerpo.y),m=afuera()||l.tipo==='mitico'?meta(l):null
  quieto=p.anda?0:quieto+dt
  if(lejos>420){poner(rastroA(34)||alLado());oliendo=null}
  if(m){
   const clave=m.k+':'+s.lugar+':'+m.x+','+m.y,destino={x:m.x*T+16,y:pies(m.y)}
   if(!oliendo||oliendo.clave!==clave)oliendo={clave,r:camino(tile(cuerpo),[m.x,m.y],l),llego:false}
   // Va adelante, pero no se pierde de vista: espera mirando atrás.
   if(!oliendo.llego&&lejos>T*7&&Math.hypot(lider.x-destino.x,lider.y-destino.y)>T*3){cuerpo.anda=false;cuerpo.pose='ladra';cuerpo.dir=rumbo(lider.x-cuerpo.x,0,0);return}
   const n=oliendo.r[0],sig=n?{x:n[0]*T+16,y:pies(n[1])}:destino
   if(andarHacia(sig,dt,235)){
    if(n)oliendo.r.shift()
    else{if(!oliendo.llego){oliendo.llego=true;ladrar()}cuerpo.pose=m.haz}
   }else cuerpo.pose='anda'
   return
  }
  oliendo=null
  if(nada()){andarHacia(rastroA(40)||alLado(),dt,420);cuerpo.pose='nada';return}
  if(quieto<1.2){
   const n=seguidores().length,d=(30+28*n+4)*(enBici()?1.4:1),q=rastroA(d)||rastroA(30)||lider
   cuerpo.pose=andarHacia(q,dt,Math.max(180,Math.hypot(q.x-cuerpo.x,q.y-cuerpo.y)*6))?cuerpo.anda?'anda':'sentado':'anda'
  }else{
   const q=alLado()
   if(!andarHacia(q,dt,190))cuerpo.pose='anda'
   else{cuerpo.pose=quieto>26?'dormido':quieto>10?'echado':quieto>6&&quieto<8?'olfatea':'sentado';if(cuerpo.pose==='sentado')cuerpo.dir=0}
  }
  if(now()<ladraHasta)cuerpo.pose='ladra'
  if(sabe('gente'))reconocer(l)
  if(sabe('aviso'))avisarEspanto(l)
 }
 // Reconoce a quien ya conversó con ustedes (la libreta de cronicas.js).
 function reconocer(l){
  const vis=s.cronicas?.visitas;if(!vis)return
  for(const v of vecinos){
   if(Math.abs(v.x-s.x)+Math.abs(v.y-s.y)>3)continue
   const k=[aqui(),s.lugar,s.vuelta?.x,s.vuelta?.y,v.g.nombre,v.g.id].join('/'),dia=k+'@'+FASE8.jornada()
   if(!vis[k]?.veces||visto===dia||de().saludados.includes(dia))continue
   visto=dia;de().saludados=[...de().saludados.slice(-40),dia];ladrar(900)
   globo('corazon',()=>({x:v.x*T+16,y:v.y*T-14}))
   avisar(nombre()+' reconoce a '+v.g.nombre+' y le menea la cola.')
   return
  }
 }
 // Avisa antes: al atardecer, o de noche cuando todavía están lejos de donde sale.
 function sitioEspanto(l){
  const f=s.fieras.find(f=>f.espanto);if(f)return [f.x,f.y,'f'+f.esp]
  const e=l.espanto;if(!e||!afuera()||s.calmados.includes(e))return null
  return [...apartado(l,'gr'),e]
 }
 function avisarEspanto(l){
  const e=sitioEspanto(l);if(!e)return
  const n=luzAhora().noche,[x,y,id]=e,d=cerca(x,y),antes=n>.03&&n<.95,aviso=s.lugar+':'+id+':'+FASE8.jornada()
  if(avisoEspanto===aviso||!(antes||night()&&d>5&&d<=14))return
  avisoEspanto=aviso;ladrar(2600);cuerpo.dir=rumbo(x*T-cuerpo.x,y*T-cuerpo.y,0)
  avisar(nombre()+' gruñe hacia '+(Math.abs(x-s.x)>Math.abs(y-s.y)?x<s.x?'el oeste':'el este':y<s.y?'el norte':'el sur')+': '+(antes?'al caer la noche ahí va a salir algo.':'por ahí ronda algo. Todavía no los ha visto.'))
 }

 // ───── Enseñarle. Nada le sale solo: cada cosa se le enseña en tres pasos, leyendo lo que hace, y se le queda para siempre.
 // Cada paso: lo que hace el perro, lo que ayuda y dos cosas que no, con lo que pasa si se escogen.
 const LECCIONES={
  busca:{n:'Encontrar lo enterrado',fin:'ya sabe buscar. Dígale «¡Busca!» donde crea que hay algo.',r:[
   ['Usted entierra un hueso mientras él mira. Mira el hoyo, le mira la cara y vuelve al hoyo.','Señalarle el hoyo y esperar',['Sacarlo usted','Se sienta a ver cómo trabaja usted.'],['Decirle que no','Baja las orejas: cree que hizo algo malo.']],
   ['Ahora lo entierra a escondidas. Él pega la nariz al suelo, da dos vueltas y se distrae con una hoja.','Callar y dejarlo oler',['Llevarlo hasta el sitio','Llegó sin usar la nariz.'],['Llamarlo a cada rato','Levanta la cabeza cada vez y pierde el olor.']],
   ['¡Escarba con las dos patas! La tierra le cae a usted en los zapatos.','Celebrarle ahí mismo',['Quitarle el hueso primero','Gruñe bajito. Primero el premio, después el hueso.'],['Sacudirse los zapatos','Deja de escarbar para mirarle los zapatos.']]]},
  rastro:{n:'Seguir un rastro',fin:'ya sabe seguir un rastro. Si alguien se pierde, denle a oler una prenda.',r:[
   ['Le acerca un pañuelo ajeno. Lo huele por un lado y voltea la cara.','Dejarlo oler sin apuro',['Ponérselo en el hocico','Estornuda tres veces. Ahora todo le huele a estornudo.'],['Amarrárselo de collar','Se ve muy elegante y no aprendió nada.']],
   ['La dueña del pañuelo caminó hasta la esquina. Él arranca y se para donde el camino se parte.','Darle tiempo para escoger',['Decirle por dónde es','Le hace caso a usted, no a la nariz.'],['Correr adelante','Ahora lo que sigue es a usted.']],
   ['Dobló bien y la encontró detrás de un árbol. Ladra una sola vez.','Premiarlo junto a ella',['Regañarlo por ladrar','Ese ladrido era el aviso.'],['Esconderla otra vez','Se sienta. A los perros también les gusta que les crean.']]]},
  aviso:{n:'Avisar de los espantos',fin:'ya sabe avisar. Si gruñe al caer la tarde, hágale caso.',r:[
   ['Cae la tarde. Mira hacia lo oscuro, tieso y con el lomo erizado. Usted no ve nada.','Mirar hacia donde él mira',['Reírse y seguir','Lo sigue de mala gana, volteando a cada paso.'],['Taparle los ojos','Ahora se asustó de usted.']],
   ['Gruñe muy bajito y no se mueve.','Decirle «bien» en voz baja',['Mandarlo a callar','Se calla. La próxima vez no va a avisar.'],['Lanzar una piedra a lo oscuro','Lo que estaba allá ya sabe dónde están ustedes.']],
   ['Da un paso atrás y le toca la pierna con el hocico.','Retroceder con él',['Empujarlo adelante','Clava las cuatro patas en el suelo.'],['Cargarlo y correr','Patalea: así no puede oler ni oír.']]]},
  gente:{n:'Reconocer a los amigos',fin:'ya reconoce a la gente con la que ustedes conversan.',r:[
   ['Pasa una vecina conocida. Él se esconde detrás de sus piernas.','Saludarla usted primero',['Empujarlo hacia ella','Se sienta y no hay quien lo mueva.'],['Irse por la otra acera','Aprendió que de la gente se huye.']],
   ['La vecina se agacha. Él estira el cuello y le huele la mano desde lejos.','Pedirle a ella que espere',['Que ella lo cargue','Demasiado pronto: se escurre y vuelve a esconderse.'],['Jalarlo para atrás','Iba solo y usted lo frenó.']],
   ['Le mueve la cola: primero la punta y después el cuerpo entero.','Repetirle el nombre de ella',['Llamarlo para irse','Se va sin saber a quién saludó.'],['Darle la arepa a ella','La vecina agradece la arepa. Él no entiende nada.']]]},
  espera:{n:'Esperar en la puerta',fin:'ya sabe esperar. Cuando entren a una casa, se queda en la puerta.',r:[
   ['Usted le dice «espera» y da un paso. Él da otro.','Volver y empezar de nuevo',['Seguir caminando','Lo sigue feliz: para él es un paseo.'],['Cerrarle la puerta','Rasca la puerta y llora bajito.']],
   ['Ahora se queda sentado, pero le tiembla una pata de las ganas.','Volver enseguida a premiarlo',['Aguantar a que se pare','Se paró. Lo último que aprendió fue eso.'],['Esconderse a ver qué hace','Sale a buscarlo por toda la cuadra.']],
   ['Usted entra, cuenta hasta veinte y sale. Ahí sigue, con la vista en la puerta.','Salir con calma y acariciarlo',['Salir gritando su nombre','Se le olvida que estaba esperando y salta.'],['Entrar otra vez sin mirarlo','Se echa y suspira. Hay que decirle que lo hizo bien.']]]},
 }
 const sabe=k=>!!de().sabe[k]
 function ensenar(k,luego){
  const L=LECCIONES[k];let i=0,dice='',mal=0
  const ver=()=>{
   const [texto,bien,...no]=L.r[i],ops=[[bien,()=>{sound('menu');dice='¡Eso! ';mal=0;if(++i<L.r.length)return ver();de().sabe[k]=1;save();RONDA.salir();sound('win');ladrar();avisar(nombre()+' '+L.fin);luego?.()}],
    ...no.map(([n,r])=>[n,()=>{sound('sello');mal++;dice=r+' ';ver()}])]
   for(let n=FASE8.azar(nombre()+k+i,3);n--;)ops.push(ops.shift())
   RONDA.mostrar({titulo:L.n,subtitulo:nombre()+' · paso '+(i+1)+' de '+L.r.length,texto:dice+texto,pintar:c=>fondo(c,mal?0:i+1),acciones:[...ops,['Dejarlo para otro rato',()=>RONDA.salir()]],volver:null})
  }
  ver()
 }

 // ───── Órdenes.
 function escondido(l){
  let mejor=null,d0=1e9
  for(const q of FASE8.secretos(l)){const d=cerca(q.x,q.y);if(d<d0){d0=d;mejor=q}}
  for(const q of AVENTURAS.secretos(l)){const d=cerca(q.x,q.y);if(d<d0){d0=d;mejor=q}}
  return mejor
 }
 function buscar(){
  const l=plano(),q=escondido(l)
  if(!q){ladraHasta=0;avisar(nombre()+' huele por todas partes y vuelve. Aquí no queda nada escondido.');return}
  const e=porSacar(l).find(e=>{const [x,y]=sitioDe(e);return x===q.x&&y===q.y})
  guia=e?{x:q.x,y:q.y,haz:'escarba',k:'ent-'+e.id,lugar:l.id,e}:{x:q.x,y:q.y,haz:'olfatea',k:'olfato',lugar:l.id}
  oliendo=null;sound('ladra');avisar(nombre()+' pega la nariz al suelo y arranca. Sígalo.')
 }
 const mimos=['se tira panza arriba y patalea feliz.','le lame la muñeca y estornuda.','trae una ramita y no la suelta.','apoya la cabeza en su pierna un buen rato.']
 const porAprender=()=>Object.keys(LECCIONES).filter(k=>!sabe(k))
 function menu(){
  const l=plano(),r=RASTROS.find(r=>pasoDe(r))
  MENU.abrir(nombre(),[
   ...sabe('busca')?[{n:'¡Busca! (olfatear lo escondido)',f:()=>{buscar()}}]:[],
   ...porAprender().length?[{n:'Enseñarle algo ('+(5-porAprender().length)+' de 5)',f:()=>MENU.abrir('¿Qué le enseña a '+nombre()+'?',[...porAprender().map(k=>({n:LECCIONES[k].n,f:()=>ensenar(k)})),{n:'Ahora no'}])}]:[],
   ...r?[{n:'¿Por dónde va el rastro?',f:()=>{const p=pasoDe(r);avisar(nombre()+' mira hacia '+(p.lugar===s.lugar?'donde está el rastro: sígalo.':LUGARES[p.lugar].nombre+'. Hay que ir allá.'))}}]:[],
   {n:'Acariciar',f:()=>{ladrar(700);globo('corazon',()=>({x:cuerpo?.x??s.x*T+16,y:(cuerpo?.y??pies(s.y))-22}));avisar(nombre()+' '+mimos[FASE8.azar(nombre()+s.steps,mimos.length)])}},
   {n:'Quédate en casa',f:()=>{de().modo='casa';cuerpo=null;guia=null;save();avisar(nombre()+' trota hacia la escuela. Lo espera en su rincón.')}},
   {n:'Nada, vamos',f:()=>{guia=null;oliendo=null}},
  ])
 }
 function salirDeCasa(){de().modo='va';poner(alLado());guia=null;save();ladrar();avisar('¡Vámonos! '+nombre()+' se estira y sale detrás de ustedes.')}
 function rincon(){
  if(de().modo==='casa')return salirDeCasa()
  say('0:Su rincón: casita de tablas, cojín de retazos y la totuma del agua.|1:De noche '+nombre()+' duerme aquí si ustedes le dicen que se quede.',null,nombre())
 }
 function sacar(e){
  if(de().enterrados.includes(e.id))return
  de().enterrados.push(e.id);dar(e.da);guia=null;oliendo=null;sound('win');save()
  say('3:'+e.texto,null,nombre())
 }

 // ───── Lo que el motor pregunta.
 function cosas(l){
  const r=[]
  if(!adoptado()){
   if(s.briefed)for(const p of perros)r.push({tipo:'secreto',x:p.x,y:p.y,n:'Acercarse al perro',q:{f8perro:()=>acercar(p)},lejos:1})
   return r
  }
  for(const e of porSacar(l)){const [x,y]=sitioDe(e);if(oliendo?.llego&&oliendo.clave.startsWith('ent-'+e.id+':'))r.push({tipo:'secreto',x,y,n:'Sacar lo enterrado',q:{f8perro:()=>sacar(e)},lejos:1})}
  const a=activo(l)
  if(a){
   if(a.p.perdido)a.p.perdido.forEach((c,j)=>{const [x,y]=punto('tan-'+a.r.id+j,a.p.lugar,c);r.push({tipo:'secreto',x,y,n:'Buscar aquí',q:{f8perro:()=>tantear(a.r,a.i,j)},lejos:1})})
   else{const [x,y]=sitioPaso(a.r,a.i);r.push({tipo:'secreto',x,y,n:a.p.persona?'Hablar con '+a.r.perdido:'Revisar el rastro',q:{f8perro:()=>revisar(a.r,a.i)},lejos:1})}
  }
  if(cuerpo&&!cuerpo.anda){const [x,y]=tile(cuerpo);if(!r.some(c=>c.x===x&&c.y===y))r.push({tipo:'secreto',x,y,n:nombre(),q:{f8perro:de().modo==='casa'?salirDeCasa:menu},lejos:1})}
  return r
 }
 function dibujarPerro(x,y,dir,pose,parte=0){
  const calma=motion.matches,t=calma?0:now(),im=ART[hoja()],an=ART[calle()]
  pide(hoja(),calle())
  const orden={echado:0,dormido:1,escarba:2,ladra:3,olfatea:4}[pose]
  if(orden!==undefined){
   if(!im)return
   const k=calma?0:Math.floor(t/(pose==='escarba'?130:pose==='dormido'?900:300))%2
   spr(ctx,im,k*32,(orden*4+dir)*32,32,32,x-16,y-29)
  }else{
   if(!an)return
   const k=pose==='sentado'?4+Math.floor(t/420)%2:pose==='anda'||pose==='nada'?Math.floor(t/95)%4:0
   spr(ctx,an,k*32,dir*32,32,parte||32,x-16,y-29+(parte?32-parte:0))
  }
 }
 function figura(x,y,dir,pose){
  const agua=pose==='nada'
  return {x,y,ancho:12,figura:()=>dibujarPerro(x,y,dir,pose,agua?20:0),dibuja(){
   if(!agua)oval(ctx,x,y,10,3,'#1a113060')
   dibujarPerro(x,y,dir,pose,agua?20:0)
   if(agua){box(x-11,y-9,22,2,'#d8f4f4');box(x-7,y-6,14,2,'#9ad8e0')}
  }}
 }
 function figuras(l){
  const r=[]
  for(const e of ENTERRADOS)if(e.lugar===l.id){
   const [x,y]=sitioDe(e),fuera=de().enterrados.includes(e.id),ve=fuera||oliendo?.llego&&oliendo.clave.startsWith('ent-'+e.id+':')
   if(ve)r.push({x:x*T+16,y:pies(y)-6,dibuja(){pide('f8-perro');if(ART['f8-perro'])spr(ctx,ART['f8-perro'],(fuera?3:2)*64,0,64,64,x*T+16-32,pies(y)-56)}})
  }
  const a=activo(l)
  if(a&&a.p.persona){const [x,y]=sitioPaso(a.r,a.i);r.push({x:x*T+16,y:pies(y),dibuja(){person(a.r.hallado,x*T+16,pies(y),0,0)}})}
  if(!adoptado())return r
  if(cuerpo&&cuerpo.lugar===s.lugar)r.push(figura(Math.round(cuerpo.x),Math.round(cuerpo.y),cuerpo.dir,cuerpo.pose))
  else if(de().modo==='va'&&techado(l)&&!ajeno(l)&&sabe('espera')){
   // Espera fuera: se le ve sentado en la puerta por donde se sale.
   const p=l.puertas.find(p=>p.a==='salir')
   if(p){const X=p.x*T+40,Y=p.y*T+22;r.push(figura(X,Y,3,night()?'echado':'sentado'))}
  }else if(de().modo==='va'&&metro(l)){
   const p=posicion();r.push({x:p.x,y:p.y+1,dibuja(){const im=ART[calle()];pide(calle());if(im)spr(ctx,im,4*32,0,32,17,p.x-4,p.y-34)}})
  }
  return r
 }
 // Huellitas que marcan por dónde va el rastro.
 function suelo(l){
  const a=adoptado()&&activo(l);if(!a||a.p.perdido||!oliendo||!cuerpo)return
  for(const [x,y] of oliendo.r.filter((_,i)=>i%2===0).slice(0,14)){box(x*T+10,pies(y)-6,4,3,'#21192b88');box(x*T+18,pies(y)-12,4,3,'#21192b88')}
 }
 let tarde=0,tardeDia=-1,dentro=false
 function llegar(l){
  guia=null;oliendo=null;cuerpo=null;quieto=0
  if(!adoptado())return
  tarde=dentro&&!techado(l)&&!sabe('espera')?now()+5000:0;dentro=techado(l)
  quitarDeLaCalle()
  if(l.id==='escuela'){
   const [x,y]=enCasaRincon()
   // Recibe al volver: sale disparado desde su rincón.
   if(de().ultimo!=='escuela'){poner({x:x*T+44,y:pies(y)});if(de().modo==='va'){ladrar(2000);avisar(nombre()+' se adelanta ladrando: ¡llegamos a la casa!')}else{ladrar(2000);avisar(nombre()+' sale de su rincón a recibirlos.')}
    if(de().modo==='casa')cuerpo.pose='ladra'}
  }
  if(!techado(l)&&!metro(l))de().ultimo=l.id
 }
 const secretos=l=>porSacar(l).map(e=>{const [x,y]=sitioDe(e);return {x,y,luz:'oro'}})
 const objetos=[{k:'rincon',hoja:'f8-perro',en:l=>l.id==='escuela',fijo:()=>querencia(),si:adoptado,ancho:1,arte:[0,0],n:()=>de().modo==='casa'?'Llamar a '+nombre():'El rincón de '+nombre(),usar:rincon}]
 const gente=RASTROS.map(r=>({k:r.id,en:l=>l.id===r.pueblo,cerca:r.ancla,id:r.cara,nombre:r.quien,dice:r.sinPerro,abre:()=>pedir(r),pide:()=>adoptado()&&enc(r.id).estado!=='hecho'}))
 const base=AVENTURAS.hallar;AVENTURAS.hallar=q=>q.f8perro?q.f8perro():base(q)
 const diario=()=>[{n:'Lo que sabe '+(nombre()||'el perro'),cara:'nino',si:adoptado,dice:()=>{const f=porAprender();return f.length?'Le falta aprender: '+f.map(k=>LECCIONES[k].n.toLowerCase()).join(', ')+'.':'Busca, rastrea, avisa, reconoce y espera. Y ronca.'}},...RASTROS.map(r=>({n:'Buscar a '+r.perdido,cara:r.cara,si:()=>!!enc(r.id).estado,
  dice:()=>{const e=enc(r.id);return e.estado==='hecho'?r.perdido+' volvió a casa.':e.estado==='hallado'?'Avise a '+r.quien+' en '+LUGARES[r.pueblo].nombre+'.':'El rastro sigue en '+LUGARES[pasoDe(r).lugar].nombre+'.'}}))]
 // En la última vuelta duerme en su rincón de la escuela.
 const final=()=>{
  if(!adoptado())return []
  const [x,y]=enCasaRincon()||querencia()
  return [{orden:6,quien:nombre(),lugar:'escuela',x,y,hora:15,gente:[[(X,Y)=>{pide('f8-perro');if(ART['f8-perro'])spr(ctx,ART['f8-perro'],0,0,64,64,X-32,Y-56);oval(ctx,X-30,Y+2,11,3,'#1a113060');dibujarPerro(X-30,Y+2,0,'dormido')},x,y,0]],texto:nombre()+' duerme en su rincón de la escuela. Cuando oye pasos, abre un ojo y mueve la cola.'}]
 }

 return {id:'perro',nuevo:()=>({nombre:'',pelaje:0,origen:'',modo:'va',ultimo:'',confianza:{},enterrados:[],encargos:{},saludados:[],sabe:{}}),
  objetos,gente,cosas,figuras,suelo,llegar,vivir,secretos,diario,final,
  // Para las pruebas y para quien quiera saber dónde anda.
  estado:()=>cuerpo&&{...cuerpo},sitios:{ENTERRADOS,sitioDe,RASTROS,sitioPaso,punto,rincon:enCasaRincon},buscar,menu,LECCIONES,ensenar}
})())
