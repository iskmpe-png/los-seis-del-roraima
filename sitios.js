'use strict'
// Cada cosa en su sitio: quién cuenta una historia, dónde se pesca, dónde está el fogón.
// Una sola tabla dice en qué lugar vive cada opción; el motor la trata como a cualquier vecino u objeto.
const SITIOS=(()=>{
 const NUEVO='#8fd0ff'
 const ciudad=l=>l.tipo==='ciudad'||l.tipo==='metropoli'
 const puerta=(l,re)=>{const p=l.puertas.find(p=>re.test(p.rotulo||'')||re.test(p.a||''));return p&&[p.x,p.y+2]}
 const junto=l=>l.parada?[l.parada.x+3,l.parada.y+1]:[l.entrada.x+3,l.entrada.y+1]
 // Orilla que se alcanza a pie más cercana a la entrada.
 function orilla(l){
  let mejor=null,nota=1e9
  for(let y=2;y<l.h-2;y++)for(let x=2;x<l.w-2;x++){
   if(!'.+'.includes(l.rejilla[y][x]))continue
   if(![[0,1],[1,0],[-1,0],[0,-1]].some(([a,b])=>l.rejilla[y+b][x+a]==='w'))continue
   const d=Math.hypot(x-l.entrada.x,y-l.entrada.y);if(d<nota){nota=d;mejor=[x,y]}
  }
  return mejor
 }
 const conAgua=l=>!l.navega&&l.tipo!=='interior'&&l.tipo!=='mitico'&&(l.orilla||['maracaibo','canaima','costa','porlamar','ruta-morrocoy','elorza','saman','amazonas','tucupita','cabimas'].includes(l.id))
 const corte=()=>VIAJES.corte()
 const enCorte=l=>{const q=corte();return !!q&&(l.id===q[0]||l.puertas.some(p=>p.a===q[0]))}
 const CORTES=['ruta-ayacucho','ruta-paramo','ruta-puente']
 const lejosDeTodo=l=>l.tipo==='ruta'||l.tipo==='pueblo'
 const final=()=>s.vencidos.includes('roraima')

 // ───── Objetos: columna y fila en assets/sitios.png, ancho en casillas a cada lado, y lo que hacen.
 const OBJETOS=[
  {k:'fogon',en:l=>lejosDeTodo(l)||l.tipo==='mitico'&&l.sala===1&&!l.terror,cerca:l=>l.tipo==='ruta'?[Math.round(l.w/2),Math.round(l.h/2)]:l.tipo==='mitico'?[l.entrada.x,l.entrada.y]:[l.entrada.x-7,l.entrada.y+6],
   n:()=>'Fogón',arte:[0,0],vivo:()=>luzAhora().noche>.25?[1+cuadro(140)%4,0]:null,luz:true,usar:()=>PANDILLA.fogata()},
  {k:'quiosco',en:ciudad,cerca:l=>[junto(l)[0]+3,junto(l)[1]+3],ancho:1,n:()=>'Leer el periódico',arte:[0,1],vivo:()=>[cuadro(900)%2,1],usar:prensa},
  {k:'terminal',en:l=>!!l.parada&&VIAJES.hayLinea(l.id),cerca:l=>[l.parada.x-3,l.parada.y+1],ancho:1,n:()=>'Terminal de pasajeros',arte:[2,1],usar:()=>VIAJES.terminal()},
  {k:'pizarron',en:l=>l.id==='escuela',cerca:()=>[21,28],ancho:1,n:()=>'Practicar',arte:[3,1],usar:()=>PANDILLA.escuela(),pide:()=>!(s.pandilla?.diploma)},
  {k:'playa',en:l=>['costa','porlamar','ruta-morrocoy'].includes(l.id),cerca:l=>orilla(l)||junto(l),ancho:1,n:()=>'Bajar a la playa',arte:[4,1],usar:()=>VIAJES.costa()},
  {k:'pesca',en:conAgua,cerca:l=>orilla(l)||junto(l),n:()=>'Pescar aquí',arte:[3,2],usar:()=>VIAJES.pescar()},
  {k:'valla',en:l=>CORTES.some(c=>l.id===c||l.puertas.some(p=>p.a===c)),cerca:l=>{const p=l.puertas.find(p=>CORTES.includes(p.a));return p&&!CORTES.includes(l.id)?[p.x,p.y]:[l.entrada.x,l.entrada.y]},ancho:1,
   si:enCorte,n:()=>'Brigada de vialidad',arte:[0,2],usar:()=>VIAJES.brigada()},
  {k:'moto',en:l=>ZAMUROS.SITIOS.includes(l.id),cerca:l=>[l.entrada.x-5,l.entrada.y+4],ancho:1,si:l=>ZAMUROS.andan(l.id)&&!AVENTURAS.trioAqui(l),n:()=>'La moto de Los Zamuros',arte:[1,2],usar:()=>ZAMUROS.encontrar()},
  {k:'perros',en:l=>l.tipo==='metropoli',cerca:l=>[l.entrada.x+8,l.entrada.y+4],ancho:1,n:()=>'El carrito de Lalo',arte:[2,2],figura:['tendero',-30],usar:()=>BARRIOS.abrir.carrito()},
  {k:'escalera',en:l=>l.id==='caracas',cerca:()=>[47,37],pared:true,ancho:1,n:()=>'Subir al barrio',arte:[4,2],usar:()=>BARRIOS.abrir.barrio(),pide:()=>!s.barrios?.techo},
  {k:'eco',en:l=>l.id in PANDILLA.ECOS,cerca:l=>{const p=l.puertas.find(p=>LUGARES[p.a]?.mito===PANDILLA.ECOS[l.id]);return p?[p.x,p.y+3]:junto(l)},si:l=>final()&&!PANDILLA.vencido(PANDILLA.ECOS[l.id]),
   n:()=>'Un eco de la reliquia',usar:()=>{const j=PANDILLA.ECOS[s.lugar];say('1:La reliquia guardó un recuerdo aquí, y el recuerdo tiene dientes.|0:'+guardianes[j].n+' despierta otra vez.',s.lider,s.heroes[0].n);dialogue.luego=()=>MENU.abrir('El eco',[{n:'Desafiarlo',f:()=>PANDILLA.reto(j)},{n:'Ahora no'}])},pide:()=>true},
  // Después de la cumbre: el primer farol de Aurora, a la orilla de la laguna, y lo que nadie anotó.
  {k:'laguna',en:l=>l.id==='ruta-paramo',cerca:()=>[16,42],si:final,n:()=>'El primer farol de Aurora',arte:[0,3],vivo:()=>PANDILLA.enLaguna()?[1,3]:null,luz:true,usar:()=>PANDILLA.laguna(),pide:()=>PANDILLA.enLaguna()<3},
  {k:'banca',en:l=>l.id==='escuela',cerca:l=>[l.entrada.x+6,l.entrada.y+4],ancho:1,si:()=>PANDILLA.escondido('banca'),n:()=>'Una banca pesada',arte:[2,3],usar:()=>PANDILLA.secreto('banca')},
  {k:'medano',en:l=>l.id==='coro',cerca:()=>[27,6],si:()=>PANDILLA.escondido('medano'),n:()=>'Algo asoma en la arena',arte:[3,3],usar:()=>PANDILLA.secreto('medano')},
  {k:'salto',en:l=>l.id==='canaima',cerca:()=>[42,12],si:()=>PANDILLA.escondido('salto'),n:()=>'Algo envuelto en hojas',arte:[4,3],usar:()=>PANDILLA.secreto('salto')}
 ]

 // ───── Gente: quien abre cada historia. «dice» puede cambiar cuando la historia ya se contó.
 const cap=(id,quien)=>({...quien,k:'cap-'+id,abre:()=>CRONICAS.capitulo(id),pide:()=>!s.cronicas?.logros?.[id]})
 const dilema=(id,quien)=>({...quien,k:'dilema-'+id,en:l=>l.id===id,abre:()=>PANDILLA.dilema(id),pide:()=>!PANDILLA.decidido(id)})
 const GENTE=[
  cap('actas',{en:l=>l.id==='caracas',cerca:l=>puerta(l,/Casa Natal/)||junto(l),id:'tejedora',nombre:'Candelaria',dice:'1:¡Cuidado con el ventilador, que se me vuelan los papeles!|0:Soy archivera. Tengo tres hojas de la plaza Mayor sin fecha, y dos fechas que todo el mundo confunde.'}),
  cap('sierra',{en:l=>l.id==='coro',cerca:l=>puerta(l,/Ventanas de Hierro|Arcaya/)||junto(l),id:'guia-coro',nombre:'Digna',dice:'0:Estoy armando una exposición sobre la sierra y me faltan tres referencias.|1:En los libros hay un renglón. En mi familia hay una noche entera de cuentos.'}),
  cap('callao',{en:l=>l.id==='gransabana',cerca:l=>[l.entrada.x+6,l.entrada.y-5],id:'criandera',nombre:'Madama Eloísa',dice:'1:Come, come, my darling! En El Callao el carnaval se cose todo el año.|0:Me faltan manos y me sobra tela. ¿Se quedan a ayudarme con la falda?'}),
  cap('hato',{en:l=>l.id==='elorza',cerca:l=>puerta(l,/Hato La Corocora/)||junto(l),id:'llanero',nombre:'Caporal Jacinto',dice:'1:¿Ustedes son los que andan con Chelo? ¡Ese muchacho aprendió a cantar arreando!|0:Hoy hay que mover el ganado, y una vaca no camina si uno no le canta bonito.'}),
  dilema('saman',{cerca:l=>[l.entrada.x+12,l.entrada.y+3],id:'abuelo',nombre:'Carpintero Ovidio',dice:'0:Me queda una tabla. Una sola. Y me la pidieron dos personas buenas el mismo día.'}),
  dilema('andes',{cerca:l=>[l.entrada.x+8,l.entrada.y-4],id:'andino',nombre:'Refugiero Fermín',dice:'0:En el páramo el frío no espera. Tengo una ruana y dos cristianos tiritando.'}),
  dilema('caracas',{cerca:()=>[50,34],id:'ejecutiva',nombre:'Vocera Marlene',dice:'1:La asamblea lleva tres horas discutiendo la cancha del sábado.|0:Ustedes que son de afuera, a ver si nos sacan de este zaperoco.'}),
  {k:'nena',en:l=>l.id==='maracaibo',cerca:l=>puerta(l,/Santa Lucía/)||[65,21],id:'abuela',nombre:'Señora Nena',dice:'1:¡Qué molleja de calor! Vení, sentate, que ya va a empezar la pelota.',abre:()=>BARRIOS.abrir.santa(),pide:()=>!s.barrios?.agua},
  {k:'jefa',en:l=>CORTES.some(c=>l.id===c||l.puertas.some(p=>p.a===c)),cerca:(l,r)=>{const [x,y]=r.get('valla');return [x+3,y]},si:enCorte,id:'llanera',nombre:'Capataz Nohelia',dice:'1:¡Paso cerrado, mi gente!|0:Tengo el cable, tengo la gente y me falta quien ponga orden.',abre:()=>VIAJES.brigada(),pide:()=>true},
  {k:'paula',en:l=>l.tipo==='pueblo',cerca:l=>[l.entrada.x+4,l.entrada.y+3],si:()=>mes()===12,id:'abuela',nombre:'Doña Paula',dice:'1:¡Llegó diciembre! Hay patinata en la cuadra, y falta quien amarre los patines.',abre:()=>VIAJES.navidad(),pide:()=>(s.paseante?.navidad||0)<5},
  ...PANDILLA.SEDES.map(([id,lugar,copa])=>({k:'sede-'+id,en:l=>l.id===lugar,cerca:l=>[l.entrada.x-5,l.entrada.y-3],si:final,id:'beisbolista',nombre:'Anotador Chucho',dice:'1:¡Se anota gente para la '+copa+'!|0:Aquí cada plaza juega con sus reglas. Léalas antes, que después no hay reclamo.',abre:()=>PANDILLA.sede(id),pide:()=>!PANDILLA.ganadas().includes(id)})),
  ...['severo','brasa','morocho'].map((id,i)=>({k:'banda-'+id,en:l=>ZAMUROS.SITIOS.includes(l.id),cerca:(l,r)=>{const [x,y]=r.get('moto');return [x+[-2,2,0][i],y+(i>1?2:0)]},si:l=>ZAMUROS.andan(l.id)&&!AVENTURAS.trioAqui(l),id,nombre:['Severo','Brasa','Morocho'][i],
   dice:['0:Ustedes otra vez. Tranquilos, que hoy no venimos a pelear.','1:¡Miren quiénes son! Severo, guarda el discurso, que hay visita.','0:Buenas. ¿Trajeron comida?'][i],abre:()=>ZAMUROS.encontrar(),pide:()=>!s.zamuros?.final})),
  {k:'reyes',en:l=>l.id==='barinas',cerca:l=>[l.entrada.x+5,l.entrada.y+4],id:'andina',nombre:'Señora Reyes',dice:'0:Mi hijo Julián es soldado en Santa Rosalía, el pueblo que está entre Guanare y El Samán.|0:Me dice que duerme bien. Yo lo parí: sé cuándo miente.|1:Si el por puesto los deja allá, pregúntenle a Luz Marina, la niña de la plaza.',
   abre:()=>{BARRAGAN.oido();avisar('◆ Santa Rosalía ya está anotada en La Senda.')},pide:()=>!s.barragan&&!s.av.rosalia}
 ]
 // Dentro de los locales: quien atiende, detrás de su mostrador.
 const CENTROS={caracas:/Parque Central/,maracaibo:/Torre del Lago/,barquisimeto:/Edificio Nacional|Oficinas/,valencia:/Centro de Comercio/}
 const MOSTRADOR={
  'int-posada':()=>({k:'posadera',x:3,y:3,lejos:2,id:'bodeguera',nombre:'Posadera Carmela',dice:'1:¡Bienvenidos! Hay camas tendidas, agua caliente y café a las seis.',abre:posadera}),
  'int-lobby':()=>CENTROS[aqui()]?.test(rotulo())?{k:'centro',x:3,y:4,lejos:2,id:'ejecutiva',nombre:'Recepcionista Yajaira',dice:'1:¡Bienvenidos a '+BARRIOS.centro()+'! La fuente está abajo, el cine arriba y la feria de comida en el medio.',abre:()=>BARRIOS.abrir.comercial()}:null
 }
 const rotulo=()=>{const v=s.vuelta;return v&&LUGARES[v.lugar]?.puertas.find(p=>p.x===v.x&&p.y===v.y)?.rotulo||''}

 // ───── Dónde cabe cada quien: casilla con aire alrededor, lejos de puertas y de los demás.
 const planes=new Map()
 function plan(l){
  if(planes.has(l.id))return planes.get(l.id)
  const r=new Map();planes.set(l.id,r)
  // Lo que tiene casilla propia (interiores y lugares hechos a medida) no busca hueco.
  for(const o of [...OBJETOS,...GENTE])if(o.fijo&&o.en(l)){const q=o.fijo(l);if(q)r.set(o.k,q)}
  if(l.tipo==='interior'||!l.rejilla)return r
  const quiere=[...OBJETOS.filter(o=>!o.fijo&&o.en(l)).map(o=>[o,o.ancho||0]),...GENTE.filter(g=>!g.fijo&&g.en(l)).map(g=>[g,0])]
  if(!quiere.length)return r
  const fijos=[...l.gente,...l.cofres,...l.carteles||[],...l.secretos||[],...l.recursos||[],...l.fieras||[],...l.miradores||[],l.parada,l.teleferico,l.juego,l.entrada,
   ...(l.metro?.puertas||[]).map(([x,y])=>({x,y})),...Object.values(l.puntos||{}).flat().filter(p=>p.x!==undefined&&!p.w),
   ...FIESTAS.filter(f=>f.lugar===l.id).flatMap(f=>[...(f.solidas||[]).map(([x,y])=>({x,y})),...f.gente||[],...f.comparsa||[]])].filter(Boolean)
  // De lo fijo se reserva toda la planta: su ancho y, en los edificios (fondo), las filas de detrás.
  const planta=o=>{const [x,y]=r.get(o.k),a=o.ancho||0,q=[];for(let b=0;b<=(o.fondo||0);b++)for(let i=-a;i<=a;i++)q.push((y-b)*1000+x+i);return q}
  const lleno=new Set([...fijos.map(p=>p.y*1000+p.x),...[...OBJETOS,...GENTE].filter(o=>r.has(o.k)).flatMap(planta)]),puertas=l.puertas
  const vale=(x,y)=>'.+'.includes(l.rejilla[y]?.[x]||'#')&&!(l.trafico||[]).some(v=>(v.eje==='x'?y:x)===v.fila)&&!(l.parcelas||[]).some(p=>x>=p.x-1&&x<=p.x+p.w&&y>=p.y-1&&y<=p.y+p.h)
  // Nada corta el paso: lo que rodea al sitio elegido sigue unido sin dar un rodeo largo.
  const pasa=(x,y)=>'.+gd'.includes(l.rejilla[y]?.[x]||'#')&&!lleno.has(y*1000+x)
  function estorba(x,y,ancho){
   const suyo=(a,b)=>b===y&&Math.abs(a-x)<=ancho,lados=[]
   for(let a=x-ancho;a<=x+ancho;a++)for(const [u,w] of [[a,y-1],[a,y+1]])if(pasa(u,w))lados.push([u,w])
   for(const u of [x-ancho-1,x+ancho+1])if(pasa(u,y))lados.push([u,y])
   if(!lados.length)return true
   const cola=[lados[0]],visto=new Set([lados[0][1]*1000+lados[0][0]])
   for(const [a,b] of cola)for(const [da,db] of dirs){const u=a+da,w=b+db,k=w*1000+u;if(Math.abs(u-x)<=ancho+3&&Math.abs(w-y)<=3&&!visto.has(k)&&!suyo(u,w)&&pasa(u,w)){visto.add(k);cola.push([u,w])}}
   return lados.some(([u,w])=>!visto.has(w*1000+u))
  }
  for(const [o,ancho] of quiere){
   const [cx,cy]=o.cerca(l,r)
   // Mejor con aire por los cuatro lados; si para eso hay que irse lejos, basta el frente libre.
   let elegido=null,gana=1e9
   for(const aire of o.pared?[0]:[1,0]){
    let mejor=null,nota=1e9
    for(let y=2;y<l.h-2;y++)for(let x=2;x<l.w-2;x++){
     // En la ciudad la calzada es de los carros: antes una acera algo más lejos.
     let d=Math.hypot(x-cx,y-cy)
     if(ciudad(l)&&!o.pared&&l.rejilla[y].slice(x-ancho,x+ancho+1).includes('+'))d+=8
     if(d>=nota||d>26)continue
     let libre=true
     for(let b=-aire;b<=1&&libre;b++)for(let a=-1-ancho;a<=1+ancho;a++)if(!vale(x+a,y+b)||Math.abs(a)<=ancho+1&&(aire||b>=0)&&lleno.has((y+b)*1000+x+a)){libre=false;break}
     // Delante del por puesto no se planta nadie: tiene que poder arrancar.
     if(!libre||l.parada&&Math.abs(l.parada.x-x)<=ancho+1&&y>=l.parada.y&&y-l.parada.y<4||puertas.some(p=>Math.abs(p.x-x)<=ancho+1&&Math.abs(p.y-y)<3)||estorba(x,y,ancho))continue
     mejor=[x,y];nota=d
    }
    if(mejor&&nota<gana-(aire?0:4)){elegido=mejor;gana=nota}
   }
   if(!elegido)continue
   r.set(o.k,elegido)
   for(let a=-ancho;a<=ancho;a++)lleno.add(elegido[1]*1000+elegido[0]+a)
  }
  return r
 }
 // Quien ya no tiene nada que hacer aquí se retira en cuanto se cierra su historia: la banda, la capataz, la abuela de diciembre.
 let visto=0
 function repasar(){
  if(dialogue||RONDA.abierto())return
  const l=plano(),sobra=v=>v.g.sitio?.si&&!v.g.sitio.si(l)
  if(vecinos.some(sobra))vecinos=vecinos.filter(v=>!sobra(v))
  // Y quien acaba de tener algo que hacer aquí aparece sin salir y volver a entrar.
  if(now()-visto<700)return
  visto=now()
  for(const g of suya(l,plan(l)))if(!vecinos.some(v=>v.g.sitio===g.sitio)&&(s.x!==g.x||s.y!==g.y)){pide('anda-'+g.id,'cara-'+g.id,'habla-'+g.id);vecinos.push(vecinoNuevo(g))}
 }
 // Para que nadie más se coloque encima (aventuras.js y cronicas.js).
 const ocupadas=l=>[...plan(l)].map(([,[x,y]])=>({x,y}))
 function gente(l){
  const p=plan(l)
  if(l.tipo==='interior'){const f=MOSTRADOR[l.id.replace(/^(int-(?:posada|lobby)).*/,'$1')],g=f?.();return [...g?[{...g,sitio:g}]:[],...suya(l,p)]}
  return suya(l,p).concat(BARRAGAN.gente(l))
 }
 const suya=(l,p)=>GENTE.filter(g=>p.has(g.k)&&(!g.si||g.si(l))).map(g=>({id:g.id,nombre:g.nombre,dice:g.dice,x:p.get(g.k)[0],y:p.get(g.k)[1],sitio:g}))
 const presentes=l=>{const p=plan(l);return OBJETOS.filter(o=>p.has(o.k)&&(!o.si||o.si(l)))}
 const cosas=l=>presentes(l).map(o=>({tipo:'sitio',x:plan(l).get(o.k)[0],y:plan(l).get(o.k)[1],n:o.n(),o,lejos:1}))
 // Lo ancho tapa también las casillas de los lados.
 function tapar(o){const l=plano(),p=plan(l);for(const q of presentes(l)){const [x,y]=p.get(q.k);for(let a=-(q.ancho||0);a<=(q.ancho||0);a++)o.add(y*1000+x+a)}return o}
 // Mirando al agua se lanza la línea desde cualquier orilla.
 function aMano(){
  const l=plano()
  if(l.tipo==='interior'||l.tipo==='mitico'||l.id==='f8-roques-mar'||ANDANZAS.montado()||!VIAJES.agua())return null
  const [a,b]=frente()
  return embarcado()||celda(s.x+a,s.y+b)==='w'?{tipo:'sitio',x:s.x+a,y:s.y+b,n:'Pescar',o:OBJETOS.find(o=>o.k==='pesca'),lejos:1}:null
 }
 function usar(c){soltar();ruta=null;sound('menu');c.o.usar()}

 const hayPuerta=re=>LUGARES[aqui()].puertas.some(p=>re.test(p.rotulo+' '+p.a))
 // ───── Hablar.
 function hablar(v){
  const g=v.g
  if(BARRAGAN.hablar(v))return true
  if(g.sitio){
   say(typeof g.dice==='function'?g.dice():g.dice,g.id,g.nombre,v);dialogue.luego=g.sitio.abre
   return true
  }
  // Quien atiende un local ofrece, además de lo suyo, lo que antes estaba en el menú.
  if(g.hace==='tienda'&&/^int-(bodega|abasto)/.test(s.lugar)){
   MENU.abrir(rotulo()||g.nombre,[{n:'Comprar',f:()=>tienda(v)},{n:'La libreta de fiado',f:()=>BARRIOS.abrir.bodega()},
    // Donde ninguna puerta dice «Panadería», el horno está al lado del abasto.
    ...hayPuerta(/Panadería/)?[]:[{n:'Pasar a la panadería de al lado',f:()=>BARRIOS.abrir.panaderia()}],{n:'Nada más'}])
   return true
  }
  if(g.hace==='cura'&&s.lugar.startsWith('int-arepera')){
   restore();sound('win')
   const local=rotulo()
   say(CRONICAS.acento(v,g.dice),g.id,g.nombre,v)
   dialogue.luego=()=>/Panadería/.test(local)?BARRIOS.abrir.panaderia():MENU.abrir(local||'Arepera',[
    ...night()?[{n:'La barra de madrugada',f:()=>BARRIOS.abrir.arepera()}]:[],{n:'El plato de la región',f:()=>BARRIOS.abrir.restaurante()},{n:'Aprender una receta',f:()=>VIAJES.cocina('',true)},{n:'Así está bien, gracias'}])
   return true
  }
  if(s.lugar==='coro'&&g.nombre==='Arquitecta Mariela'){say(g.dice,g.id,g.nombre,v);dialogue.luego=()=>BARRIOS.abrir.restaurar();return true}
  if(g.deTemporada&&mes()===12&&(s.paseante?.navidad||0)<5){say(g.dice,g.id,g.nombre,v);dialogue.luego=()=>VIAJES.navidad();return true}
  return false
 }
 function posadera(){
  MENU.abrir('Posada',[{n:'Escoger habitación',f:()=>BARRIOS.abrir.posada()},{n:'Quedarse hasta el otro mes',f:()=>VIAJES.quedarse()},...mes()!==12?[{n:'Quedarse hasta diciembre',f:()=>VIAJES.quedarse(12)}]:[],
   ...hayPuerta(/int-arepera/)?[]:[{n:'Comer lo que hay en la olla',f:()=>BARRIOS.abrir.restaurante()},{n:'Aprender una receta',f:()=>VIAJES.cocina('',true)}],{n:'Solo de paso'}])
 }
 // Seña azul sobre quien tiene una historia por contar.
 function llama(v){
  const g=v.g
  if(g.rosalia)return BARRAGAN.llama(g)
  if(g.sitio)return g.sitio.pide?.()?NUEVO:null
  if(s.lugar==='coro'&&g.nombre==='Arquitecta Mariela')return (s.barrios?.taller||0)<3?NUEVO:null
  return !g.hace&&!g.reto&&!g.av&&CRONICAS.pendiente(g)?NUEVO:null
 }

 // ───── El periódico del quiosco.
 function prensa(){
  const lista=VIAJES.noticias(),foto='postal-'+aqui()
  urge(foto)
  RONDA.mostrar({titulo:'El Correo del Camino',subtitulo:plano().nombre+' · '+fechaLarga(),texto:lista.join('\n\n'),
   pintar(c){
    const B=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
    const tinta='#2c2430',papel='#efe4cc'
    B(0,0,640,416,'#6b4636');for(let y=0;y<416;y+=52){B(0,y,640,2,'#4c2f28');B(0,y+2,640,2,'#805844')}
    B(58,14,532,402,'#2a1c22');B(50,8,532,408,papel);B(50,8,532,2,'#fff8e4');B(314,8,4,408,'#d8caae')
    const letra=(t,x,y,tam,max,lado='left')=>{c.font='bold '+tam+'px monospace';c.textAlign=lado;c.fillStyle=tinta;c.fillText(t,x,y,max)}
    letra('EL CORREO DEL CAMINO',316,48,34,500,'center')
    B(66,58,500,4,tinta);B(66,66,500,2,tinta)
    letra(LUGARES[aqui()].nombre+' · '+nombreMes(mes()),316,86,16,480,'center')
    B(66,94,500,2,tinta)
    const im=ART[foto]
    B(66,106,240,160,tinta);if(im)c.drawImage(im,27,3,234,154,69,109,234,154);else B(69,109,234,154,'#9cc0b8')
    // La foto va en tinta sepia, como salida de la prensa.
    c.globalAlpha=.35;B(69,109,234,154,'#c8a470');c.globalAlpha=1
    const renglones=(t,x,y,ancho,tam,max)=>{let r='',n=0;for(const p of (t+' ').split(' ')){if((r+' '+p).trim().length>ancho||p===''){if(r&&n<max)letra(r,x,y+n++*(tam+5),tam,244);r=p}else r=(r+' '+p).trim()}return y+n*(tam+5)}
    let y=renglones(lista[0],328,126,23,17,6)
    for(const t of lista.slice(1)){if(y>360)break;B(328,y-6,238,2,'#8a7a68');y=renglones(t,328,y+16,26,15,Math.min(5,Math.floor((400-y)/20)))+2}
    // Columnas de relleno bajo la foto.
    for(let k=0;k<7;k++)for(let q=0;q<2;q++)B(66+q*124,282+k*16,k===6?70:112-(k*37+q*19)%26,6,'#a8987f')
   },acciones:[]})
 }

 // ───── Dibujo.
 function figuras(l){
  const p=plan(l),r=[]
  for(const h of new Set(presentes(l).map(o=>o.hoja||'sitios')))pide(h)
  for(const o of presentes(l)){
   const [x,y]=p.get(o.k),X=x*T+16,Y=pies(y)
   if(!seVe(X,Y,96))continue
   if(o.figura)pide('anda-'+o.figura[0])
   r.push({x:X,y:Y,ancho:24,dibuja(){
    const im=ART[o.hoja||'sitios'],M=o.medida||64
    // Lo que no cabe en una casilla de hoja se pinta solo: dibuja(X,Y) con los pies en (X,Y).
    if(o.dibuja)o.dibuja(X,Y,l)
    else if(o.k==='eco'){
     const t=motion.matches?0:now()/600
     halo(X,Y-22,2.2,.9)
     // Un rombo de luz con borde, para que se vea también de día sobre la hierba.
     const alto=Y-22+Math.round(Math.sin(t*1.6)*2),rombo=(r,color)=>{for(let k=-r;k<=r;k+=2){const w=r-Math.abs(k);box(X-w-1,alto+k-1,w*2+2,2,color)}}
     rombo(14,ink);rombo(12,'#4aa8ff');rombo(8,'#bfe8ff');rombo(4,'#fffbe6')
     for(let i=0;i<6;i++){const a=t+i*1.05,u=Math.round(X+Math.cos(a)*22),v=Math.round(alto+Math.sin(a*1.3)*16);box(u-2,v-2,5,5,ink);box(u-1,v-1,3,3,i%2?'#fff1a8':'#8fd0ff')}
    }else{
     oval(ctx,X,Y+1,o.ancho?27:16,5,'#1a113060')
     if(o.figura)person(o.figura[0],X+o.figura[1],Y-3,0,0)
     const [col,fila]=o.vivo?.()||o.arte||[0,0]
     if(o.luz&&col)halo(X+9,Y-14,2.6,.7)
     if(im)spr(ctx,im,col*M,fila*M,M,M,X-M/2,Y-M+4)
    }
    if(o.pide?.()&&!dialogue&&o.k!=='eco')seña(X,Y-(o.alto||(o.ancho?62:44)),NUEVO,x)
   }})
  }
  return r.concat(BARRAGAN.figuras(l))
 }
 function seña(x,y,color,semilla=0){
  const Y=y+(motion.matches?0:Math.round(1.5*Math.sin(now()/260+semilla)))
  box(x-3,Y-9,6,10,ink);box(x-3,Y+2,6,6,ink);box(x-1,Y-7,2,6,color);box(x-1,Y+4,2,2,color)
 }
 return {OBJETOS,GENTE,plan,repasar,ocupadas,gente,cosas,tapar,aMano,usar,hablar,llama,figuras,seña,prensa}
})()
