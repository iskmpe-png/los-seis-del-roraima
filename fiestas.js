'use strict'
// Fase 08 · Cumpleaños y reuniones familiares (propuesta 23). Seis anfitriones de seis regiones; la amistad se lleva en la
// misma libreta de conversaciones de cronicas.js (s.cronicas.visitas). La fiesta es en su patio y el regalo se queda allí.
FASE8.modulo((()=>{
 const de=()=>FASE8.de('fiestas')
 const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre']
 const REGALOS=[
  {n:'una gorra de pelota',precio:10},{n:'una charrasca',precio:10},{n:'una greca pa’l café',precio:10},
  {n:'un juego de cuerdas',precio:10},{n:'un rollo de nailon',precio:10},{n:'una matica de sábila',precio:10},
 ]
 const puertaDe=(re)=>l=>{const p=l.puertas.find(p=>re.test(p.a));return p?[p.x+2,p.y+2]:[l.entrada.x+5,l.entrada.y+3]}
 const H=[
  {id:'caracas',pueblo:'caracas',mes:3,cara:'motorizado',nombre:'Wilmer Pérez',regalo:0,cerca:puertaDe(/humilde/),
   saludo:'1:¡Epa, chamo! ¿Qué más? Yo estoy aquí cuadrando la moto.',
   pistas:['1:Anoche el Caracas perdió en el noveno. ¡Qué arrechera tan burda, pana!','0:Mi gorra del equipo se me voló en la Cota Mil. Iba a fondo y… chao.','1:Yo de chamo quería ser receptor. Todavía me agacho y me suenan las rodillas.'],
   invita:'1:¡Hoy es mi cumple, pana! Hay torta, piñata y salsa brava. ¡Lléguese ya!',luego:'0:Yo cumplo en marzo. Le mando un papelito, no me vaya a embarcar.',
   fiesta:'1:¡Llegó {el invitado|la invitada}! Pase, que mi mamá no deja picar la torta sin usted.',
   bien:'1:¡Una gorra! ¡Chévere burda! Me la pongo y no me la quito ni pa’ dormir.',mal:'0:Ah… qué detalle, chamo. Lo guardo por ahí. ¡Coma torta, pues!'},
  {id:'maracaibo',pueblo:'maracaibo',mes:11,cara:'guia-maracaibo',nombre:'Yelitza Urdaneta',regalo:1,cerca:puertaDe(/costa/),
   saludo:'1:¡Qué molleja de calor! Vení, sentate un ratico.',
   pistas:['1:Desde agosto yo ya estoy cantando gaitas. A los vecinos que se aguanten.','0:En mi conjunto falta quien raspe: la que había la dobló mi primo sentándose.','1:Vos sabéis que una gaita sin ese chiqui-chiqui de hierro no es gaita.'],
   invita:'1:¡Hoy cumplo yo! Vení pa’l patio, que hay gelatina y el tambor prendío.',luego:'0:Yo cumplo en noviembre, pegaíto a la Chinita. Te mando el papelito.',
   fiesta:'1:¡Viniste! Sentate, que la piñata la hizo mi tía y pesa más que yo.',
   bien:'1:¡Una charrasca! ¡Vergüenza ajena las otras fiestas! Oí cómo suena.',mal:'0:Gracias, mi amor, qué bonito. Comete un quesillo, anda.'},
  {id:'bocono',pueblo:'bocono',mes:1,cara:'andino',nombre:'Don Ramón Briceño',regalo:2,cerca:puertaDe(/andina/),
   saludo:'0:Buenas, mano. Siga, que el frío está bravo, ¿sí o qué?',
   pistas:['0:Yo sin café no soy gente, mano. Me tomo el primero a las cinco.','3:La cafetera se me rajó en la candela. Estoy colando con una media, figúrese.','1:Usted pruebe el grano de aquí y me dice si eso no resucita a un muerto.'],
   invita:'1:Hoy cumplo, mano. Mi hija armó bulla en el patio. Entre, ¿sí o qué?',luego:'0:Yo cumplo en enero. Le hago llegar la invitación con el arriero.',
   fiesta:'1:¡Qué gusto que vino! Arrímese a la candela, que hay chicha y quesillo.',
   bien:'1:¡Una greca! Ahora sí. Mija, ¡ponga agua, que la estrenamos ya!',mal:'0:Muy formal de su parte, mano. Pase y coma algo.'},
  {id:'elorza',pueblo:'elorza',mes:9,cara:'llanero',nombre:'Florentino Coroza',regalo:3,cerca:puertaDe(/humilde/),
   saludo:'1:¡Camarita! Desensille y eche un cuento, que el sol está picoso.',
   pistas:['1:En las noches yo contrapunteo con el que se atreva, cuñao.','3:¡Ah malaya! Se me reventó la prima del cuatro a mitad de un pasaje.','0:Aquí no hay quien venda cuerdas. Toco con tres y la gente se hace la loca.'],
   invita:'1:¡Hoy cumplo, camarita! Hay ternera y joropo hasta que cante el gallo.',luego:'0:Yo cumplo en septiembre. Le mando el papel con el chalanero.',
   fiesta:'1:¡Ese es mi cuñao! Pase pa’ dentro, que ya van a bajar la piñata.',
   bien:'1:¡Cuerdas nuevas! ¡Ahora sí que me oyen hasta en San Fernando!',mal:'0:Se agradece, camarita. Póngalo allí y agarre carne.'},
  {id:'porlamar',pueblo:'porlamar',mes:7,cara:'guia-costa',nombre:'Chica Marcano',regalo:4,cerca:puertaDe(/costa/),
   saludo:'1:¡Mijo, bienvenido! ¿Ya comiste? ’Tá bueno el pescado hoy.',
   pistas:['0:Yo salgo a pescar antes que el sol, compai. Desde carajita.','4:Un mero me rompió el aparejo ayer. ¡Muchacho ’er cará, se llevó todo!','1:El que me quiera ver contenta, que me ayude a armar el cordel.'],
   invita:'1:¡Hoy es mi día, mijo! Hay sancocho y torta en la enramada. ¡Entra!',luego:'0:Yo cumplo en julio. Te aviso con un papelito, no te me pierdas.',
   fiesta:'1:¡Llegaste! Siéntate, que la Virgen nos dio buena pesca y hay de sobra.',
   bien:'1:¡Nailon del bueno! Ese mero me la va a pagar. ¡Gracias, mijo!',mal:'0:Ay, mijo, qué lindo. Lo pongo en la repisa. Come torta.'},
  {id:'carora',pueblo:'carora',mes:5,cara:'artesana',nombre:'Doña Eufemia Meléndez',regalo:5,cerca:puertaDe(/colonial/),
   saludo:'1:¡Ah mundo! Visita. Pase, mijo, que aquí hay sombra.',
   pistas:['0:Con el horno prendido todo el día, yo vivo con las manos quemadas.','3:La matica que me curaba se secó en Semana Santa. ¡Na’ guará de sol!','1:Para una quemada no hay como esa penca baboseta, vaya pues.'],
   invita:'1:¡Hoy cumplo, y no diga cuántos! Pase al solar, que hay quesillo.',luego:'0:Yo cumplo en mayo. Le mando su invitación escrita, con letra bonita.',
   fiesta:'1:¡Na’ guará, sí vino! Mis nietos le apartaron puesto.',
   bien:'1:¡Una sábila! ¡Vaya pues, qué muchacho tan atento! Va al lado del horno.',mal:'0:Muy bonito, mijo. Ahí lo dejo. Sírvase, que se enfría la fiesta.'},
 ]
 const patio=h=>'f8-fiestas-'+h.id,deP=l=>H.find(h=>patio(h)===l.id)
 const anio=()=>Math.floor((FASE8.jornada()+4)/12)
 // La amistad es la de la libreta de conversaciones, con la misma clave que usa cronicas.js.
 const clave=h=>[h.pueblo,h.pueblo,undefined,undefined,h.nombre,h.cara].join('/')
 const libreta=h=>{const c=s.cronicas??={};c.visitas??={};return c.visitas[clave(h)]??={veces:0}}
 const veces=h=>s.cronicas?.visitas?.[clave(h)]?.veces||0,amigo=h=>veces(h)>=3
 const festejado=h=>de().fiestas[h.id]?.anio===anio(),cumpleHoy=h=>mes()===h.mes&&amigo(h)&&!festejado(h)

 // ───── Conversar en el pueblo.
 function charla(h){
  const r=libreta(h);r.veces++;r.mes=mes();save()
  const di=(t,luego)=>{say(t,h.cara,h.nombre);if(luego)dialogue.luego=luego}
  if(r.veces<3)return di(r.veces===1?h.saludo+'|'+h.pistas[0]:h.pistas[r.veces-1])
  const extra=reuniones(h)
  if(cumpleHoy(h)){de().invitado[h.id]=anio();return di(h.invita,()=>MENU.abrir('¡Invitación de palabra!',[
   {n:'Pasar a la fiesta',f:()=>entrar(h,'cumple')},{n:'Primero el regalo',f:()=>avisar('El carrito de regalos está por aquí mismo en '+LUGARES[h.pueblo].nombre+'.')},...extra]))}
  const opciones=[...extra]
  if(festejado(h))opciones.unshift({n:'Pasar al patio',f:()=>entrar(h,'visita')})
  else if(mes()!==h.mes)opciones.push({n:'Esperar hasta '+MESES[h.mes-1],f:()=>{VIAJES.quedarse(h.mes);poblar();if(mes()===h.mes)avisar('Ya es '+MESES[h.mes-1]+'. Vuelva a saludar a '+h.nombre.split(' ')[0]+'.')}})
  const base=r.veces===3?h.pistas[2]+(mes()===h.mes?'':'|'+h.luego):festejado(h)?h.pistas[r.veces%3]:r.veces%2?h.pistas[r.veces%3]:h.luego
  return di(base,opciones.length?()=>MENU.abrir(h.nombre,[...opciones,{n:'Seguir camino'}]):null)
 }
 function reuniones(h){
  const r=[]
  if(h.id==='caracas'||h.id==='carora')r.push({n:'Echar un dominó',f:()=>entrar(h,'domino')})
  if(h.id==='bocono'&&mes()===12&&de().hallacas!==anio())r.push({n:'Ayudar con las hallacas',f:()=>entrar(h,'hallacas')})
  if(h.id==='elorza'&&mes()===4&&de().bautizo!==anio())r.push({n:'Ir al bautizo',f:()=>entrar(h,'bautizo')})
  return r
 }
 // Lo que ya se hizo en esa fiesta este año no se repite por salir y volver a entrar.
 const yaFue=(h,k)=>de().jugado[h.id+':'+k]===anio(),queFue=(h,k)=>{de().jugado[h.id+':'+k]=anio()}
 function entrar(h,tipo){
  const l=LUGARES[patio(h)];if(!l)return avisar('Hoy no hay nadie en la casa.')
  const q=de();q.modo={h:h.id,tipo,anio:anio(),regalado:festejado(h),pinata:festejado(h)||yaFue(h,'pinata'),torta:festejado(h)||yaFue(h,'torta'),hecho:false};save()
  FASE8.pasar(patio(h),[l.entrada.x,l.entrada.y],l.nombre)
 }
 const modoDe=l=>{const h=deP(l),m=de().modo;return h&&m?.h===h.id?{h,m}:null}

 // ───── El patio: quién está y qué dice.
 const FRASES={
  caracas:['1:¡Mi hermano baila salsa como si estuviera matando cucarachas!','0:Quédese quieto, que la foto sale movida, chamo.','1:¡Yo agarré tres caramelos y uno es de coco!'],
  maracaibo:['1:¡Vos no habéis probado la gelatina de mi tía! Tiembla sola.','0:Pegate más, que no cabéis en la foto, primo.','1:¡La piñata me la pido yo, yo, yo!'],
  bocono:['0:Tómese una chichita, que de aquí nadie sale en ayunas, mano.','1:Sonría, pues, que este rollo no se consigue.','1:¡Mi papá escondió los tequeños pa’ él solo!'],
  elorza:['1:¡Cuñao, aquí el que no zapatea, carga las sillas!','0:Quietecito, camarita, que se me acaba la luz.','1:¡Yo tumbo esa piñata de un garrochazo!'],
  porlamar:['1:Come, mijo, que ese quesillo lo hice yo. ’Tá bueno.','0:Mira pa’cá, compai, sin cerrar los ojos.','1:¡La Chica dice que hay sorpresa en la piñata!'],
  carora:['1:¡Ah mundo, cómo crecen esos muchachos! Ayer gateaban.','0:Vaya pues, júntense, que no salen todos.','1:¡Na’ guará de torta! Yo quiero la flor de azúcar.'],
 }
 function vecinosP(l){
  const x=modoDe(l);if(!x)return []
  const {h}=x,g=(x,y,id,nombre,rol,o={})=>({x,y,id,nombre,dice:'0:…',pasea:false,f8fiesta:rol,...o})
  return [g(12,6,h.cara,h.nombre,'anfitrion'),g(3,8,'abuela','La tía','tia'),g(16,8,'turista','El primo de la cámara','foto'),
   g(6,9,'nino','Juancho','nino'),g(13,9,'nina','Yurimar','nina')]
 }
 function hablarV(v){
  const dueno=v.g.sitio?.mod==='fiestas'&&H.find(h=>'fiestas-'+h.id===v.g.sitio.k)
  if(dueno){charla(dueno);return true}
  const rol=v.g.f8fiesta;if(!rol)return false
  const x=modoDe(plano());if(!x)return false
  const {h,m}=x,F=FRASES[h.id]
  if(rol==='anfitrion'){
   if(m.tipo==='cumple'&&!m.regalado){entregar(h,m);return true}
   say(m.tipo==='visita'?(de().dado[h.id]!==undefined?'1:Mire dónde puse '+REGALOS[de().dado[h.id]].n+': en la mesa buena.':h.saludo):m.tipo==='cumple'?h.fiesta:h.saludo,h.cara,h.nombre);return true
  }
  if(rol==='foto'){say(F[1],'turista',v.g.nombre);dialogue.luego=()=>foto(h);return true}
  say(rol==='tia'?F[0]:F[2],v.g.id,v.g.nombre);return true
 }
 function entregar(h,m){
  const q=de(),tiene=REGALOS.map((r,i)=>i).filter(i=>q.regalos[i]>0)
  const da=i=>{
   m.regalado=true;q.fiestas[h.id]={anio:anio(),bien:i===h.regalo}
   if(i!==null){q.regalos[i]--;q.dado[h.id]=i}
   if(i===h.regalo){sound('win');COMERCIO.ganar(s,20);COMERCIO.dar(s,'quesillo',2);say(h.bien+'|1:Tome, veinte cacaos pa’l camino y quesillo pa’ llevar.',h.cara,h.nombre)}
   else{sound('menu');say(i===null?'0:¿Sin regalo? No importa, usted es el regalo. Pase, pase.':h.mal,h.cara,h.nombre)}
   save()
  }
  say(h.fiesta,h.cara,h.nombre)
  dialogue.luego=()=>MENU.abrir('¿Qué le entrega?',[...tiene.map(i=>({n:REGALOS[i].n,f:()=>da(i)})),{n:'Llegar con las manos vacías',f:()=>da(null)},{n:'Todavía no'}])
 }

 // ───── El carrito de regalos.
 function carrito(){
  const q=de()
  RONDA.mostrar({titulo:'Carrito de regalos',subtitulo:'Lleva '+s.cacao+' cacaos · cada uno vale 10',
   texto:'«¡Regalos, regalos! Para acertar hay que haber parado la oreja, mi gente.»',
   pintar:c=>{FASE8.lapiz.lamina(c,'f8-fiestas-lamina-patio');REGALOS.forEach((r,i)=>{const x=80+i%3*180,y=100+Math.floor(i/3)*140;FASE8.lapiz.celda(c,'f8-fiestas',4+i,0,64,64,x,y,2);if(q.regalos[i])FASE8.lapiz.letra(c,'x'+q.regalos[i],x+96,y+26)})},
   acciones:REGALOS.map((r,i)=>[r.n[0].toUpperCase()+r.n.slice(1),()=>{if(s.cacao<r.precio){avisar('No le alcanzan los cacaos.');return}s.cacao-=r.precio;q.regalos[i]++;sound('win');save();carrito()},s.cacao<r.precio])})
 }

 // ───── Piñata con los ojos vendados: un primo dice la verdad y el otro embroma.
 const LADOS=['a la izquierda','al centro','a la derecha']
 function pinata(h,m){
  const embustero=FASE8.azar(h.id+anio(),2),quien=['Juancho','Yurimar']
  let turno=0,golpes=0,ult='Le vendan los ojos y le ponen el palo en la mano.'
  const paso=()=>{
   const p=FASE8.azar(h.id+':'+anio()+':'+turno,3),dice=i=>i===embustero?LADOS[(p+1)%3]:LADOS[p]
   RONDA.mostrar({titulo:'¡Dale, dale, dale!',subtitulo:'Golpes: '+golpes+' de 3 · turno '+(turno+1)+' de 8',
    texto:ult+' Juancho grita: «¡'+dice(0)+'!» Yurimar grita: «¡'+dice(1)+'!»',
    pintar:c=>{FASE8.lapiz.lamina(c,'f8-fiestas-lamina-patio');FASE8.lapiz.caja(c,0,0,640,416,'#160c2cb0');FASE8.lapiz.caja(c,0,150,640,60,'#7a2c34');FASE8.lapiz.letra(c,'VENDADO · oiga bien a los dos',320,188,{lado:'center',tam:22})
     for(let i=0;i<golpes;i++)FASE8.lapiz.letra(c,'¡PAF!',160+i*160,300,{lado:'center',tam:30,color:'#ffd23e'})},
    acciones:LADOS.map((n,i)=>['Pegar '+n,()=>{
     if(i===p){golpes++;sound('timbre');ult='¡PAF! Le dio. La piñata estaba '+LADOS[p]+'.'}else{sound('menu');ult='Al aire. La piñata estaba '+LADOS[p]+'.'}
     turno++
     if(golpes>=3||turno>=8)return fin(golpes>=3)
     paso()}]),volver:null})
  }
  const fin=roto=>{
   m.pinata=true;queFue(h,'pinata');const n=roto?3:1;COMERCIO.dar(s,'cocada',n);sound('win');save()
   RONDA.mostrar({titulo:roto?'¡Se rompió!':'La tumbó el primo grande',subtitulo:'Cocadas: '+n,
    texto:roto?'Llueven caramelos y papelillo. Usted se quedó con tres cocadas y ya sabe quién embroma: '+quien[embustero]+'.':'Al noveno palo la remató otro. Igual alcanzó una cocada.',
    pintar:c=>{FASE8.lapiz.lamina(c,'f8-fiestas-lamina-patio');FASE8.lapiz.celda(c,'f8-fiestas',1,0,64,64,224,110,3)},acciones:[['A recoger',()=>RONDA.cerrar()]]})
  }
  paso()
 }
 // ───── Cantar: seguir las palmas, sin apuro. Tres tandas y el anfitrión sopla.
 function torta(h,m){
  let ronda=0,i=0
  const serie=n=>Array.from({length:n},(_,k)=>FASE8.azar(h.id+anio()+':'+ronda+':'+k,2)),NOMBRE=['Palma','Chasquido']
  const lamina=c=>{FASE8.lapiz.lamina(c,'f8-fiestas-lamina-patio');FASE8.lapiz.celda(c,'f8-fiestas',2,0,64,64,224,170,3)}
  const mira=t=>RONDA.mostrar({titulo:'A cantar cumpleaños',subtitulo:'Tanda '+(ronda+1)+' de 3',texto:(t||'La tía marca el compás. Apréndaselo:')+' '+serie(3+ronda).map(v=>NOMBRE[v]).join(' · ')+'.',pintar:lamina,acciones:[['Ya me lo sé',()=>{i=0;sigue()}]]})
  const sigue=()=>RONDA.mostrar({titulo:'A cantar cumpleaños',subtitulo:'Tanda '+(ronda+1)+' de 3 · '+i+' de '+(3+ronda),texto:'Todos lo miran. ¿Qué sigue?',pintar:lamina,
   acciones:NOMBRE.map((n,v)=>[n,()=>{
    if(v!==serie(3+ronda)[i]){sound('menu');return mira('Se le fue el compás y todos se ríen. Otra vez:')}
    sound(v?'menu':'timbre');i++
    if(i<3+ronda)return sigue()
    if(++ronda<3)return mira('¡Eso! Ahora más largo:')
    m.torta=true;queFue(h,'torta');sound('win');COMERCIO.dar(s,'quesillo',1);save()
    RONDA.mostrar({titulo:'¡Que pida un deseo!',subtitulo:h.nombre,texto:h.nombre.split(' ')[0]+' sopla las velas de un solo viaje. Reparten torta y le apartan un quesillo.',pintar:c=>{FASE8.lapiz.lamina(c,'f8-fiestas-lamina-patio');FASE8.lapiz.celda(c,'f8-fiestas',3,0,64,64,224,170,3);FASE8.lapiz.figura(c,h.cara,200,330,0,false,3)},acciones:[['¡Salud!',()=>RONDA.cerrar()]]})
   }])})
  mira()
 }
 const PICA=['Un tequeño: el queso se estira hasta la otra silla.','Gelatina de fresa: tiembla más que un recluta.','Quesillo: con huequitos, como manda la abuela.','Pasapalos de jamón endiablado sobre galleta. Vuela.']
 function picar(){const q=de();q.picadas++;sound('menu');avisar(PICA[q.picadas%PICA.length]);for(const x of allies())x.hp=Math.min(x.max,x.hp+Math.round(x.max*.1));save()}
 function foto(h){
  de().fotos++;sound('win');save()
  RONDA.mostrar({titulo:'¡Foto familiar!',subtitulo:LUGARES[patio(h)].nombre,texto:motion.matches?'El primo aprieta el botón. Salieron todos.':'¡Flash! El primo jura que nadie cerró los ojos. Mentira.',
   pintar:c=>{FASE8.lapiz.caja(c,0,0,640,416,'#f4ecd8');FASE8.lapiz.lamina(c,'f8-fiestas-lamina-patio',30,24,580,330);[['abuela',140],[h.cara,260],['nino',350],['nina',420],[heroe(s.activos[0]),510]].forEach(([id,x],i)=>FASE8.lapiz.figura(c,id,x,i===2||i===3?345:320,0,false,i===2||i===3?3:4));FASE8.lapiz.letra(c,h.nombre+' y familia',320,395,{lado:'center',color:'#3a2a40',borde:null})},
   acciones:[['Guardar el recuerdo',()=>RONDA.cerrar()]]})
 }

 // ───── Dominó de verdad: doble seis, siete piedras, se roba del pozo.
 function domino(h){
  let n=0;const baraja=[];for(let a=0;a<=6;a++)for(let b=a;b<=6;b++)baraja.push([a,b])
  const sem=h.id+':'+s.clock+':'+de().partidas
  for(let i=baraja.length-1;i>0;i--){const j=FASE8.azar(sem+':'+i,i+1);[baraja[i],baraja[j]]=[baraja[j],baraja[i]]}
  const yo=baraja.splice(0,7),el_=baraja.splice(0,7),mesa=[];let pasadas=0,msg=h.nombre.split(' ')[0]+' revuelve las piedras. Usted sale.'
  const puntas=()=>[mesa[0][0],mesa[mesa.length-1][1]]
  const cabe=p=>!mesa.length?[1]:puntas().map((v,l)=>p.includes(v)?l:-1).filter(l=>l>=0)
  const pon=(mano,i,lado)=>{const [a,b]=mano.splice(i,1)[0];if(!mesa.length)mesa.push([a,b]);else if(lado===0){const v=puntas()[0];mesa.unshift(b===v?[a,b]:[b,a])}else{const v=puntas()[1];mesa.push(a===v?[a,b]:[b,a])}pasadas=0;sound('timbre')}
  const suma=m=>m.reduce((t,[a,b])=>t+a+b,0)
  function rival(){
   let k=el_.map((p,i)=>i).filter(i=>cabe(el_[i]).length).sort((a,b)=>suma([el_[b]])-suma([el_[a]]))[0]
   while(k===undefined&&baraja.length){el_.push(baraja.pop());if(cabe(el_[el_.length-1]).length)k=el_.length-1}
   if(k===undefined){pasadas++;msg='Pasa. «¡Cónchale!»'}else{const p=el_[k];pon(el_,k,cabe(p)[0]);msg=h.nombre.split(' ')[0]+' tira el '+p[0]+'-'+p[1]+' con un golpe que tiembla la mesa.'}
   if(!el_.length)return fin(false)
   if(pasadas>=2)return fin(suma(yo)<=suma(el_),true)
   pinta()
  }
  const piedra=(c,x,y,a,b,k=1)=>{const L=FASE8.lapiz,w=40*k,al=20*k;L.caja(c,x-2,y-2,w+4,al+4,'#21192b');L.caja(c,x,y,w,al,'#f4ecd8');L.caja(c,x+w/2-1,y+3,2,al-6,'#6a6070')
   const PT={0:[],1:[[1,1]],2:[[0,0],[2,2]],3:[[0,0],[1,1],[2,2]],4:[[0,0],[2,0],[0,2],[2,2]],5:[[0,0],[2,0],[1,1],[0,2],[2,2]],6:[[0,0],[2,0],[0,1],[2,1],[0,2],[2,2]]}
   for(const [v,ox] of [[a,0],[b,w/2]])for(const [i,j] of PT[v])L.caja(c,x+ox+3*k+i*5*k,y+3*k+j*5*k,3*k,3*k,'#21192b')}
  function pinta(){
   const acciones=[]
   yo.forEach((p,i)=>{const l=cabe(p);for(const lado of l)acciones.push([p[0]+'-'+p[1]+(mesa.length&&l.length>1?lado?' (derecha)':' (izquierda)':''),()=>{pon(yo,i,lado);if(!yo.length)return fin(true);rival()}])})
   if(!acciones.length)acciones.push(baraja.length?['Robar del pozo',()=>{yo.push(baraja.pop());msg='Roba una piedra.';sound('menu');pinta()}]:['Pasar',()=>{pasadas++;if(pasadas>=2)return fin(suma(yo)<=suma(el_),true);rival()}])
   RONDA.mostrar({titulo:'Dominó con '+h.nombre.split(' ')[0],subtitulo:'Sus piedras: '+yo.length+' · las del otro: '+el_.length+' · pozo: '+baraja.length,texto:msg,
    pintar:c=>{FASE8.lapiz.caja(c,0,0,640,416,'#1e5a3c');FASE8.lapiz.caja(c,8,8,624,400,'#2a7a50')
     const v=mesa.slice(-24);v.forEach(([a,b],i)=>piedra(c,26+i%6*100,40+Math.floor(i/6)*40,a,b,1.6))
     if(mesa.length)FASE8.lapiz.letra(c,'Puntas: '+puntas().join(' y '),320,230,{lado:'center',tam:22});yo.forEach(([a,b],i)=>piedra(c,26+i%7*86,290+Math.floor(i/7)*46,a,b,1.6))},acciones,volver:null})
  }
  function fin(gana,tranca){
   const q=de();q.partidas++;if(gana){q.ganadas++;if(q.premioDomino!==FASE8.jornada()){q.premioDomino=FASE8.jornada();COMERCIO.ganar(s,10)}sound('win')}else sound('menu')
   save()
   RONDA.mostrar({titulo:gana?'¡Dominó!':'Le ganaron la mano',subtitulo:tranca?'Se trancó el juego: cuentan las pintas':'Partidas ganadas: '+q.ganadas,
    texto:gana?'Golpea la última piedra en la mesa. Hoy cobra diez cacaos.':'«¡Vaya a practicar, pues!» Hay revancha cuando quiera.',
    pintar:c=>{FASE8.lapiz.lamina(c,'f8-fiestas-lamina-patio');FASE8.lapiz.celda(c,'f8-fiestas',11,0,64,64,224,150,3)},acciones:[['Otra mano',()=>domino(h)],['Levantarse',()=>RONDA.cerrar()]]})
  }
  pinta()
 }
 // La hallaca sobre la mesa, paso a paso: hoja con nervios, masa, guiso, adornos, doblez y pabilo (píxel de 2×2).
 function mesaHallaca(c,paso){
  const R=FASE8.lapiz.caja,ova=(x,y,a,b,color)=>{for(let j=-b;j<b;j+=2){const w=Math.round(a*Math.sqrt(1-((j+1)/b)**2)/2)*2;R(c,x-w,y+j,w*2,2,color)}}
  R(c,140,176,360,204,'#3a2030');R(c,146,182,348,192,'#a86a40');for(let y=190;y<370;y+=22)R(c,146,y,348,2,'#8a5434')
  const hoja=(a,b)=>{ova(320,278,a+4,b+4,'#21192b');ova(320,278,a,b,'#3e8a44');ova(320,272,a-14,b-16,'#4ea050');R(c,320-a+8,276,a*2-16,4,'#8ac060')
   for(let i=-5;i<=5;i++)for(let k=0;k<b-20;k+=4){const x=320+i*24+k;if(((x-318)/a)**2+((k+6)/b)**2>.82)break;R(c,x,274-k,4,2,'#2e7038');R(c,x,282+k,4,2,'#2e7038')}}
  if(!paso){R(c,230,236,180,84,'#2e7038');for(let y=242;y<320;y+=10)R(c,230,y,180,2,'#4ea050');return}
  if(paso<5){
   hoja(150,82)
   if(paso>1){ova(320,278,94,52,'#c89038');ova(320,276,90,48,'#f0c860');ova(300,262,40,18,'#ffdc80')}
   if(paso>2){ova(320,278,52,28,'#6a3020');for(let i=0;i<26;i++){const x=280+i*37%80,y=262+i*23%30;R(c,x,y,8,6,['#a8502c','#d08040','#8a3a24','#e8b060'][i%4]);R(c,x,y,4,2,'#f0c890')}}
   if(paso>3){for(const [x,y] of [[292,270],[338,288]]){ova(x,y,10,8,'#21192b');ova(x,y,8,6,'#90b040');R(c,x-4,y-4,4,2,'#d0e890')}for(const [x,y] of [[316,262],[300,290],[344,268]]){R(c,x,y,26,6,'#e83c3c');R(c,x,y,26,2,'#ff8a70')}}
  }else{
   R(c,206,222,228,116,'#21192b');R(c,210,226,220,108,'#3e8a44');R(c,210,226,220,12,'#5aaa58');R(c,210,322,220,12,'#2e7038')
   for(let x=222;x<420;x+=16)R(c,x,240,2,80,'#2e7038');R(c,210,276,220,4,'#8ac060')
   if(paso>5){for(const x of [274,362]){R(c,x,220,6,120,'#f4e8c0');R(c,x+4,220,2,120,'#c8b080')}R(c,202,254,236,6,'#f4e8c0');R(c,202,300,236,6,'#f4e8c0')}
  }
 }
 // ───── Hallacas en cadena (diciembre): a cada una le falta el paso siguiente.
 const PASOS=['Extender la hoja','Untar la masa','Poner el guiso','Adornar con aceituna y pimentón','Doblar la hoja','Amarrar con pabilo']
 function hallacas(h,m){
  let paso=0,hechas=0,msg='La familia hace la cadena. A usted le pasan cada hallaca y sigue lo que toca.'
  const pinta=()=>{
   const orden=PASOS.map((_,i)=>(i*5+hechas+2)%6)
   RONDA.mostrar({titulo:'La cadena de las hallacas',subtitulo:'Hallaca '+(hechas+1)+' de 3 · van '+paso+' pasos',texto:msg,
    pintar:c=>{FASE8.lapiz.lamina(c,'f8-fiestas-lamina-patio');mesaHallaca(c,paso);for(let i=0;i<hechas;i++)FASE8.lapiz.celda(c,'f8-fiestas',12,0,64,64,20+i*90,40,1)},
    acciones:orden.map(i=>[PASOS[i],()=>{
     if(i!==paso){sound('menu');msg='«¡Ay, mijo, así no!», dice la tía. Fíjese qué le falta.';return pinta()}
     sound('timbre');paso++;msg='Muy bien. Pásela.'
     if(paso===6){paso=0;hechas++;msg='¡Una lista! A la olla.'}
     if(hechas===3){m.hecho=true;de().hallacas=anio();COMERCIO.dar(s,'hallaca',2);sound('win');save()
      return RONDA.mostrar({titulo:'A la olla',subtitulo:'Tres hallacas suyas',texto:'Don Ramón se prueba una: «Esta la amarró usted, mano. Se nota, pero sabe buena». Le guardan dos.',pintar:c=>{FASE8.lapiz.lamina(c,'f8-fiestas-lamina-patio');FASE8.lapiz.celda(c,'f8-fiestas',12,0,64,64,224,160,3)},acciones:[['¡Feliz Navidad!',()=>RONDA.cerrar()]]})}
     pinta()}]),volver:null})
  }
  pinta()
 }
 // ───── Bautizo: la vela, el cebo para los muchachos y la foto.
 function bautizo(h,m){
  const lamina=c=>{FASE8.lapiz.lamina(c,'f8-fiestas-lamina-patio');FASE8.lapiz.celda(c,'f8-fiestas',13,0,64,64,224,160,3)}
  const vela=msg=>RONDA.mostrar({titulo:'El bautizo de la niña',subtitulo:'Usted carga la vela',texto:msg||'El abuelo pregunta: «¿Y qué hace un padrino, camarita?»',pintar:lamina,
   acciones:[['Llevar regalos y ya',()=>vela('«¡Eso lo hace cualquiera!», dice el abuelo. Piense otra vez.')],['Estar pendiente del ahijado toda la vida',cebo],['Aparecer en las fotos',()=>vela('Se ríen todos. El abuelo levanta la ceja: otra respuesta.')]]})
  const cebo=()=>RONDA.mostrar({titulo:'¡El cebo, padrino!',subtitulo:'Lleva '+s.cacao+' cacaos',texto:'Los muchachos rodean la puerta gritando «¡padrino pelao!». ¿Cuántas monedas lanza?',pintar:lamina,
   acciones:[...[2,5,10].map(n=>['Lanzar '+n+' cacaos',()=>{s.cacao-=n;tras(n)},s.cacao<n]),['No tengo sencillo',()=>tras(0)]]})
  const tras=n=>{m.hecho=true;de().bautizo=anio();sound('win');if(n)COMERCIO.dar(s,'flores',1);save()
   RONDA.mostrar({titulo:n?'¡Viva el padrino!':'¡Padrino pelao!',subtitulo:'La niña ni se enteró',texto:n>=10?'Un niño sale con tres cacaos en cada puño. La madrina le regala flores.':n?'Se tiran al piso por las monedas. La madrina le regala flores.':'Le cantan «pelao» hasta la esquina. Otro año será.',pintar:lamina,acciones:[['Volver al patio',()=>RONDA.cerrar()]]})}
  vela()
 }

 // ───── Lo que se toca y se ve en el patio.
 function cosas(l){
  const x=modoDe(l);if(!x)return []
  const {h,m}=x,c=(x,y,n,f)=>({tipo:'secreto',x,y,n,q:{f8fiesta:f},lejos:1})
  const r=[c(15,6,'Picar pasapalos',picar)]
  if(m.tipo==='cumple'){
   if(!m.pinata)r.push(c(5,5,'¡A la piñata!',()=>pinata(h,m)))
   if(!m.torta)r.push(c(9,5,'Cantar cumpleaños',()=>torta(h,m)))
  }
  if(m.tipo==='domino'||m.tipo==='visita'&&(h.id==='caracas'||h.id==='carora'))r.push(c(3,7,'Jugar dominó',()=>domino(h)))
  if(m.tipo==='hallacas'&&!m.hecho)r.push(c(9,5,'Armar hallacas',()=>hallacas(h,m)))
  if(m.tipo==='bautizo'&&!m.hecho)r.push(c(9,5,'Acompañar a la niña',()=>bautizo(h,m)))
  return r
 }
 const celda=(n,x,y,k=1)=>{pide('f8-fiestas');if(ART['f8-fiestas'])spr(ctx,ART['f8-fiestas'],n*64,0,64,64,Math.round(x-32*k),Math.round(y-58*k),k)}
 function figuras(l){
  const r=[],q=de()
  // El regalo se queda a la vista en su casa.
  for(const h of H)if(h.pueblo===l.id&&q.dado[h.id]!==undefined){const [X,Y]=lugarH(h);r.push({x:X*32-10,y:pies(Y)-1,dibuja(){celda(4+q.dado[h.id],X*32-8,pies(Y)+2,.7)}})}
  const x=modoDe(l);if(!x)return r
  const {h,m}=x,en=(px,py,y,n,k=1)=>r.push({x:px,y,dibuja(){celda(n,px,py,k)}})
  if(m.tipo==='cumple'){
   const px=5*32+16,alto=m.pinata?pies(5)+4:pies(5)-18
   r.push({x:px,y:pies(5),dibuja(){
    // Cuelga de un mecate tendido entre dos horcones, no del cielo.
    const y0=pies(5)-104,comba=u=>Math.round(12*(1-(u/64)**2))
    for(const u of [-66,64]){box(px+u-1,y0-6,6,108,ink);box(px+u,y0-5,4,106,'#8a5a3a');box(px+u,y0-5,1,106,'#c08a5a')}
    for(let u=-62;u<=62;u+=2){box(px+u,y0+comba(u),2,2,'#e8e0d0');if(u%16===2)box(px+u,y0+comba(u)+2,6,7,['#ff6a7a','#ffd23e','#5ac8a0','#8a7ae0'][(u+62)/16&3])}
    if(!m.pinata)box(px-1,y0+12,2,alto-44-y0-12,'#e8e0d0')
    celda(m.pinata?1:0,px,alto)}})
   en(9*32+16,5*32+22,pies(5)+2,m.torta?3:2)
  }
  // Los muchachos corren en redondo por el patio (quietos si se pidió menos movimiento).
  if(m.tipo!=='domino')for(const [i,id] of ['nino','nina'].entries()){const t=motion.matches?i*3:now()/800+i*2.4,px=10*32+Math.cos(t)*190,py=8*32+22+Math.sin(t)*30
   r.push({x:px,y:py,dibuja(){pide('anda-'+id);const im=ART['anda-'+id];if(im)spr(ctx,im,motion.matches?0:[1,2,3,2][Math.floor(now()/110+i)%4]*32,(motion.matches?0:Math.sin(t)>0?1:2)*40,32,40,Math.round(px-16),Math.round(py-38),1)}})}
  if(q.dado[h.id]!==undefined)en(10*32+24,5*32+22,pies(5)+3,4+q.dado[h.id])
  if(m.tipo==='domino'||h.id==='caracas'||h.id==='carora')en(4*32,7*32+24,pies(7)+2,11)
  if(m.tipo==='hallacas')en(9*32+24,5*32+22,pies(5)+2,12)
  if(m.tipo==='bautizo')en(9*32+24,5*32+24,pies(5)+2,13)
  return r
 }
 // Fogonazo del primo fotógrafo, de vez en cuando.
 function encima(l){
  if(motion.matches||!modoDe(l)||mode!=='world'||dialogue)return
  const t=now()%5200;if(t<90)box(0,0,640,416,'#ffffff38')
 }
 const lugarH=h=>SITIOS.plan(LUGARES[h.pueblo]).get('fiestas-'+h.id)

 // ───── La invitación en papel llega estando uno lejos.
 function llegar(l){
  if(!afuera(l))return
  for(const h of H)if(cumpleHoy(h)&&de().invitado[h.id]!==anio()&&l.id!==h.pueblo&&!deP(l)){
   de().invitado[h.id]=anio();save()
   avisar('Un muchacho le entrega un papelito: «'+h.nombre+' cumple en '+MESES[h.mes-1]+'. Lo esperamos en '+LUGARES[h.pueblo].nombre+'».')
  }
 }
 const gente=H.map(h=>({k:h.id,en:l=>l.id===h.pueblo,cerca:h.cerca,id:h.cara,nombre:h.nombre,dice:h.saludo,abre:()=>charla(h),pide:()=>cumpleHoy(h)}))
 const objetos=H.map(h=>({k:'carrito-'+h.id,hoja:'f8-fiestas',en:l=>l.id===h.pueblo,cerca:l=>[l.entrada.x-6,l.entrada.y+4],ancho:1,arte:[10,0],n:()=>'Carrito de regalos',usar:carrito}))
 const base=AVENTURAS.hallar;AVENTURAS.hallar=q=>q.f8fiesta?q.f8fiesta():base(q)
 const diario=()=>H.map(h=>({n:'Cumpleaños de '+h.nombre,cara:h.cara,si:()=>veces(h)>0,
  dice:()=>'Cumple en '+MESES[h.mes-1]+', en '+LUGARES[h.pueblo].nombre+'. '+(de().fiestas[h.id]?'Ya fueron a su fiesta.':amigo(h)?'Cuentan con ustedes. Recuerde lo que le ha contado.':'Converse más para que lo inviten.')}))

 return {id:'fiestas',nuevo:()=>({modo:null,regalos:[0,0,0,0,0,0],invitado:{},fiestas:{},jugado:{},dado:{},picadas:0,fotos:0,partidas:0,ganadas:0,premioDomino:-1,hallacas:-1,bautizo:-1}),
  objetos,gente,vecinos:vecinosP,hablar:hablarV,cosas,figuras,encima,llegar,diario,H,REGALOS,amigo,veces}
})())
