'use strict'
// Los Zamuros fuera del combate: de dónde salieron, por qué le sirven a El Olvido y en qué paran.
// Cinco capítulos en cinco paradas; lo que se decide queda en s.zamuros.
const ZAMUROS=(()=>{
 const datos=()=>{
  const d=s.zamuros&&typeof s.zamuros==='object'?s.zamuros:(s.zamuros={})
  d.cap??=0;d.puntos??=0;d.final??='';d.notas??=[];d.ayuda??=-1
  return d
 }
 const BANDA=['severo','brasa','morocho'], NOMBRE={severo:'Severo',brasa:'Brasa',morocho:'Morocho'}
 const CAPITULOS=[
  {n:'La esquina',donde:['valencia','caracas','maracaibo'],fondo:'esquina'},
  {n:'El toque de Morocho',donde:['coro','costa','caripe'],fondo:'patio'},
  {n:'La moto de la abuela',donde:['elorza','saman','ruta-llano'],fondo:'taller'},
  {n:'El hombre sin cara',donde:['andes','bocono'],fondo:'paramo'},
  {n:'La encrucijada',donde:['gransabana','canaima'],fondo:'encrucijada'}
 ]
 const FINALES={redencion:'Redimidos',tregua:'En tregua',rivales:'Rivales'}
 const jornada=()=>Math.floor(s.clock/18)
 // Antes del primer encuentro en Mérida nadie sabe quiénes son.
 const presentados=()=>(s.trio||0)>0||datos().cap>0
 const aca=()=>{const d=datos();return presentados()&&!d.final&&CAPITULOS[d.cap]?.donde.includes(aqui())}
 const sitios=c=>c.donde.map(id=>LUGARES[id]?.nombre||id).join(', ')
 // Tres láminas llevan solo los objetos: detrás va la calle o el paisaje de donde se encuentran.
 const DETRAS={esquina:()=>'calle-'+(CAPITULOS[0].donde.includes(aqui())?aqui():'valencia')+'-tarde',paramo:()=>'paisaje-andes-noche',encrucijada:()=>'paisaje-gransabana-dia'}
 function preparar(fondo){
  if(DETRAS[fondo])pide(DETRAS[fondo]())
  pide('estampa-zamuro-'+fondo,...BANDA.flatMap(id=>['anda-'+id,'cara-'+id]),'anda-'+s.lider,'anda-maru')
 }
 function persona(c,id,x,y,fila=0,paso=0,k=2){
  const im=arte('anda-'+id)
  if(im)spr(c,im,paso*32,fila*40,32,40,Math.round(x-16*k),Math.round(y-40*k),k)
 }
 // La lámina y, encima, la banda y los nuestros respirando.
 function escena(fondo,extra){
  preparar(fondo)
  return (c,t)=>{
   const im=ART['estampa-zamuro-'+fondo],quieto=motion.matches
   const lejos=DETRAS[fondo]&&arte(DETRAS[fondo]())
   if(lejos)c.drawImage(lejos,0,0,320,208,0,0,640,416)
   if(im&&(lejos||!DETRAS[fondo]))c.drawImage(im,0,0)
   else{c.fillStyle='#3c3458';c.fillRect(0,0,640,416);c.fillStyle='#8c6c5c';c.fillRect(0,240,640,176)}
   const respira=i=>quieto?0:Math.round(Math.sin(t/480+i*2)*1.6)
   extra?.(c,t)
   if(fondo!=='patio')persona(c,'severo',150,330+respira(0),2)
   else persona(c,'severo',120,330+respira(0),2)
   persona(c,'brasa',fondo==='patio'?180:220,352+respira(1),2)
   const golpea=fondo==='patio'&&!quieto?Math.floor(t/300)%2:0
   persona(c,'morocho',fondo==='patio'?320:96,(fondo==='patio'?262:372)+respira(2)+golpea*2,fondo==='patio'?0:2)
   persona(c,s.lider,460,344+respira(3),1)
   persona(c,'maru',524,364+respira(4),1)
   if(!quieto){
    c.fillStyle='#fff8ee55'
    for(let i=0;i<6;i++){const u=(t/5200+i/6)%1;c.fillRect(Math.round(u*640),Math.round(300+Math.sin(u*20+i)*60),3,2)}
   }
  }
 }
 function mostrar(titulo,texto,acciones,fondo,extra,opciones={}){
  RONDA.mostrar({titulo,subtitulo:opciones.sub||'Los Zamuros · '+plano().nombre,texto,acciones,pintar:escena(fondo,extra),volver:opciones.volver||abrir,tocar:opciones.tocar,tecla:opciones.tecla})
 }
 const dice=(quien,t)=>NOMBRE[quien]+': «'+t+'»'
 function cerrarCapitulo(puntos,nota,texto){
  const d=datos(),c=CAPITULOS[d.cap]
  d.cap++;d.puntos+=puntos;d.notas.push(nota);save()
  const sigue=CAPITULOS[d.cap]
  mostrar(c.n,texto+(sigue?'\n\nSe corre la voz: la próxima vez andarán por '+sitios(sigue)+'.':''),[['Seguir el camino',()=>RONDA.cerrar()],['Su historia',abrir]],c.fondo)
 }
 function abrir(){
  const d=datos(),c=CAPITULOS[d.cap]
  const lista=CAPITULOS.map((q,i)=>(i<d.cap?'✓ ':i===d.cap&&!d.final?'◆ ':'· ')+(i<=d.cap?q.n:'Por saber')).join('\n')
  const acciones=[]
  if(aca())acciones.push(['Capítulo '+(d.cap+1)+' · '+c.n,jugar])
  if(d.final)acciones.push(...amistad())
  mostrar('Los Zamuros',(d.final?'Quedaron así: '+FINALES[d.final]+'.':c?'Búsquelos en '+sitios(c)+'.':'')+'\n'+lista+(d.notas.length?'\n\n'+d.notas.join('\n'):''),
   acciones,d.final==='rivales'?'taller':c?c.fondo:'encrucijada',null,{volver:RONDA.guia,sub:'Lo que se sabe de la banda'})
 }
 function jugar(){
  if(!aca())return abrir()
  ;[esquina,toque,moto,hombre,encrucijada][datos().cap]()
 }
 function esquina(){
  mostrar('La esquina',dice('severo','Aquí empezamos. Los tres, con mi abuela Chayo. Vendíamos lo que otros botaban: ollas sin asa, relojes sin agujas, un zapato solo.')+'\n'+
   dice('brasa','Yo les inventaba historia a los corotos para cobrar más. Morocho cargaba. El primero en llegar a la basura, comía. Por eso Zamuros.'),[
   ['Compartir la comida con los tres',()=>cerrarCapitulo(1,'Compartieron la comida en la esquina donde crecieron.',dice('severo','…Gracias. A nosotros siempre nos compraban, nunca nos invitaban.'))],
   ['Comprarle un coroto a Brasa',()=>{const paga=Math.min(10,s.cacao);s.cacao-=paga;cerrarCapitulo(paga?1:0,paga?'Le compraron a Brasa un reloj sin agujas.':'Miraron los corotos de Brasa.',dice('brasa',paga?'¿Un reloj sin agujas? Buen gusto: nunca se atrasa.':'Sin plata no hay reloj, {mi rey|mi reina}. Mire nomás.'))}],
   ['«Ladrones desde chiquitos»',()=>cerrarCapitulo(-1,'Los llamaron ladrones en su propia esquina.',dice('brasa','Lo botado no tiene dueño. Anote eso, que sabe tanto.'))]
  ],'esquina')
 }
 // Morocho no habla: toca. Se repite lo que toca en tres latas, cada vez más largo.
 function toque(){
  const COMPASES=[[0,1,0],[2,0,1,2],[1,1,2,0,2]], LATAS=[['Lata grave','#c8503c'],['Lata media','#f7be46'],['Lata aguda','#4c8cd8']]
  let vuelta=0,puesto=0,desde=null,golpe=-1,golpeHasta=0,fallos=0,reloj=0
  const latas=(c,t)=>{
   reloj=t
   desde??=t
   const u=Math.floor((t-desde-700)/650),orden=COMPASES[vuelta]
   const viva=u>=0&&u<orden.length&&(t-desde-700)%650<400?orden[u]:t<golpeHasta?golpe:-1
   LATAS.forEach(([,color],i)=>{
    const x=242+i*78,alto=viva===i?6:0
    c.fillStyle='#21192b';c.fillRect(x-28,286+alto,56,64-alto)
    c.fillStyle=viva===i?'#fff4da':color;c.fillRect(x-25,289+alto,50,58-alto)
    c.fillStyle='#21192b88';c.fillRect(x-25,304+alto,50,5);c.fillRect(x-25,328,50,5)
    c.fillStyle='#21192b';c.font='bold 20px monospace';c.textAlign='center';c.fillText(String(i+1),x,324+alto/2)
   })
   c.fillStyle='#21192bdd';c.fillRect(120,14,400,34);c.fillStyle='#ffdb81';c.font='bold 18px monospace';c.textAlign='center'
   c.fillText('Toque '+(vuelta+1)+' de 3 · '+puesto+' de '+orden.length,320,37,390)
   c.textAlign='left'
  }
  function tocar(i){
   golpe=i;golpeHasta=reloj+220;sound('step')
   if(COMPASES[vuelta][puesto]!==i){puesto=0;fallos++;desde=null;pinta('Morocho niega con la cabeza y lo repite desde el principio.');return}
   if(++puesto<COMPASES[vuelta].length)return
   puesto=0;desde=null
   if(++vuelta<COMPASES.length){pinta('Morocho levanta las cejas. Ahora uno más largo.');return}
   cerrarCapitulo(1,'Aprendieron el toque de Morocho: quiere decir «los míos».',dice('brasa','Ese toque era el de llamarnos cuando había comida. Nunca se lo había enseñado a nadie.'))
  }
  function pinta(texto){
   mostrar('El toque de Morocho',texto,[...LATAS.map(([n],i)=>[n,()=>tocar(i)]),['Oírlo otra vez',()=>{puesto=0;desde=null}],
    ...(fallos>2?[['Dejarlo así',()=>cerrarCapitulo(0,'No le agarraron el ritmo a Morocho.','Morocho guarda los palos sin rencor.')]]:[])],'patio',latas,{
    tocar(x,y){const i=LATAS.findIndex((_,i)=>Math.abs(x-(242+i*78))<34);if(i>=0&&y>270)tocar(i)},
    tecla(k){if(!/^[123]$/.test(k))return false;tocar(+k-1);return true}})
  }
  pinta('Morocho no habla: pone tres latas en el suelo, toca y los mira. Repita el compás con los botones, las teclas 1, 2 y 3 o tocando las latas.')
 }
 // La moto de la abuela: cuatro pasos en el orden que dicta Brasa.
 function moto(hechos=[]){
  const PASOS=['Limpiar la bujía','Ponerla y apretarla','Echar gasolina','Dar la patada']
  const orden=[2,0,3,1]
  const probar=i=>{
   if(i!==hechos.length){mostrar('La moto de la abuela',dice('brasa','¡Así no! La abuela decía: primero se limpia, después se pone, con sed no anda, y la patada de última.'),[['Empezar otra vez',()=>moto()]],'taller');return}
   const van=[...hechos,i]
   if(van.length<4)return moto(van)
   mostrar('¡Prendió!',dice('severo','Era de la abuela Chayo. Vendimos todo menos esto. ¿Qué le debemos?'),[
    ['Nada. Para eso se ayuda',()=>cerrarCapitulo(1,'Les arreglaron la moto de la abuela sin cobrarles.',dice('severo','Nada… Esa cuenta no la sé sacar.'))],
    ['Treinta cacaos por la mano de obra',()=>{s.cacao+=30;cerrarCapitulo(-1,'Les cobraron el arreglo de la moto.',dice('brasa','Hasta el último cacao. Así es que se aprende, ¿no?'))}]
   ],'taller',humo)
  }
  const humo=(c,t)=>{
   if(motion.matches)return
   c.fillStyle='#e8e4ec99'
   for(let i=0;i<5;i++){const u=(t/1200+i/5)%1;c.fillRect(Math.round(240-u*60),Math.round(352-u*50),6+Math.round(u*10),5+Math.round(u*8))}
  }
  mostrar('La moto de la abuela',dice('brasa','Se murió en plena vía. La abuela decía el orden: la bujía primero limpia y luego puesta; después que beba; la patada es lo último.')+'\nHecho: '+(hechos.length?hechos.map(i=>PASOS[i]).join(' → '):'nada todavía.'),
   orden.map(i=>[PASOS[i],()=>probar(i),hechos.includes(i)]),'taller')
 }
 function hombre(){
  mostrar('El hombre sin cara',dice('severo','La abuela Chayo se está olvidando de nosotros. A Morocho le dice «señor». El hombre del sombrero prometió devolverle todos sus recuerdos si le llevamos las reliquias.')+'\n'+
   'La figura no dice nada. Donde debería tener la cara, no hay de qué acordarse.',[
   ['Escribir juntos los recuerdos de la abuela',()=>cerrarCapitulo(2,'Llenaron un cuaderno con los recuerdos de la abuela Chayo.','Toda la noche dictan: el arroz con coco de los domingos, el zapato solo, la canción de la bujía. Cuando terminan, la figura ya no está.')],
   ['«El Olvido no devuelve nada»',()=>cerrarCapitulo(1,'Les dijeron la verdad sobre El Olvido.',dice('severo','Yo lo sospechaba. Uno se agarra de lo que sea, ¿sabe?'))],
   ['«Ese es problema de ustedes»',()=>cerrarCapitulo(-1,'Los dejaron solos frente a El Olvido.',dice('brasa','Siempre lo ha sido. Buenas noches.'))]
  ],'paramo',(c,t)=>{
   if(motion.matches)return
   c.fillStyle='#c8b0ff55'
   for(let i=0;i<10;i++){const u=(t/2600+i/10)%1;c.fillRect(Math.round(430-u*220+Math.sin(u*9+i)*14),Math.round(186+u*90),4,4)}
  })
 }
 function encrucijada(){
  const d=datos()
  const fin=(final,texto,premio)=>()=>{
   d.final=final;d.cap=CAPITULOS.length;d.notas.push('Final: '+FINALES[final]+'.');premio();save()
   mostrar(FINALES[final],texto,[['Seguir el camino',()=>RONDA.cerrar()],['Su historia',abrir]],'encrucijada')
  }
  const dar=(id,n)=>{if(COMERCIO.OBJETOS[id])COMERCIO.dar(s,id,n)}
  const acciones=[]
  if(d.puntos>=4)acciones.push(['«Dejen a ese hombre y vengan con nosotros»',fin('redencion','Severo suelta el farolito que les dio El Olvido y lo pisa. «La abuela tiene cuaderno. No necesitamos nada más de ese señor». Brasa les deja un azabache y 120 cacaos, ganados legalmente, aclara. Cuando quiera, le echan una mano.',()=>{dar('azabache',1);COMERCIO.ganar(s,120)})])
  if(d.puntos>=1)acciones.push(['«Cada quien su camino, sin trampas»',fin('tregua',dice('severo','Trato. Ni ustedes nos persiguen ni nosotros les metemos la mano en el morral. Y si hay trueque, hay trueque.')+' Morocho les pasa un termo de café.',()=>dar('guayoyo',2))])
  acciones.push(['«Nos vemos en la pelea»',fin('rivales',dice('brasa','¡Así me gusta! Sin lloradera. Vaya practicando, que Morocho ya desayunó.'),()=>{})])
  mostrar('La encrucijada',dice('severo','Para allá, el pueblo. Para allá, el tepuy y el hombre del sombrero. Ustedes ya saben quiénes somos. ¿Qué dicen?')+(d.puntos<1?'\nNo hay confianza para otra cosa que la pelea.':''),acciones,'encrucijada')
 }
 // Lo que queda después: ayuda, trueque o revancha, una vez por jornada.
 function amistad(){
  const d=datos(),ya=d.ayuda===jornada()
  const una=(texto,titulo,hacer)=>[texto+(ya?' · mañana':''),()=>{
   const msj=hacer()
   if(msj)d.ayuda=jornada()
   save()
   mostrar(titulo,msj||'«Sin cacaos no hay trueque», dice Brasa.',[['Listo',abrir]],'taller')
  },ya]
  if(d.final==='redencion')return [una('Pedirles una mano','Una mano',()=>{
   for(const m of [...s.heroes,...s.team])m.hp=m.max
   if(COMERCIO.OBJETOS.guayoyo)COMERCIO.dar(s,'guayoyo',1)
   return dice('severo','Siéntense. Morocho coló café y Brasa vigila el morral, que ahora lo hace por las buenas.')+' El grupo recuperó la vida y recibe un guayoyo.'
  })]
  if(d.final==='tregua')return [una('Trueque: vela por 10 cacaos','Trueque',()=>{
   if(s.cacao<10||!COMERCIO.OBJETOS.vela||!COMERCIO.dar(s,'vela',1))return ''
   s.cacao-=10
   return dice('brasa','Vela bendita, casi sin usar. Un gusto hacer negocios.')
  })]
  return [[ya?'Revancha · mañana':'Buscar la revancha',()=>{
   d.ayuda=jornada();save();RONDA.salir()
   start({zamuros:{n:3,fase:2,luego:()=>say('4:¡Mañana es mañana! Morocho, recoge a Severo.','severo','Severo')}})
   sync()
  },ya]]
 }
 function acciones(){
  const d=datos(),lista=[]
  if(aca())lista.push(['Los Zamuros andan aquí · '+CAPITULOS[d.cap].n,jugar])
  if(d.final)lista.push(...amistad().filter(a=>!a[2]))
  if(presentados())lista.push(['Los Zamuros · su historia',abrir])
  return lista
 }
 function noticia(){
  const d=datos()
  if(d.final==='redencion')return 'Severo, Brasa y Morocho abrieron un puesto de corotos arreglados. Mandan saludos.'
  if(d.final==='tregua')return 'Los Zamuros saludan de lejos: la tregua sigue en pie.'
  if(d.final==='rivales')return 'Los Zamuros andan diciendo que la próxima la ganan ellos.'
  if(aca())return 'Vieron la moto de Los Zamuros por aquí.'
  return d.cap?'Los Zamuros andarán por '+sitios(CAPITULOS[d.cap])+'.':''
 }
 return {abrir,acciones,noticia}
})()
