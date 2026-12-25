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
 // Tres láminas van sin fondo: detrás va la calle de noche, el páramo o la sabana al atardecer.
 const DETRAS={esquina:()=>'calle-'+(CAPITULOS[0].donde.includes(aqui())?aqui():'valencia')+'-noche',paramo:()=>'paisaje-andes-noche',encrucijada:()=>'paisaje-gransabana-tarde'}
 function preparar(fondo){
  if(DETRAS[fondo])pide(DETRAS[fondo]())
  pide('estampa-zamuro-'+fondo,...BANDA.flatMap(id=>['anda-'+id,'cara-'+id]),'anda-'+s.lider,'anda-maru')
 }
 // Todo lo que se pinta por código va en el píxel de las láminas: coordenadas nativas, al doble.
 const px=(c,x,y,color,w=1,h=1)=>{c.fillStyle=color;c.fillRect(Math.round(x)*2,Math.round(y)*2,w*2,h*2)}
 function apoyo(c,cx,cy,rx){
  for(let j=-3;j<=3;j++)for(let i=-rx;i<=rx;i++){const d=Math.hypot(i/rx,j/3.4);if(d<.7||(d<1&&(cx+i+cy+j)&1))px(c,cx+i,cy+j,'#160c2c6e')}
 }
 function persona(c,id,x,y,fila=0,paso=0,k=2,salto=0){
  const im=arte('anda-'+id)
  if(!im)return
  apoyo(c,x/2+1,y/2-1,13)
  spr(c,im,paso*32,fila*40,32,40,Math.round(x/2-8*k)*2,Math.round(y/2-20*k+salto/2)*2,k)
 }
 // Zamuros planeando en el cielo de cada parada.
 const CIELO={patio:[200,16],taller:[112,48],encrucijada:[212,34],paramo:[58,54]}
 function planeo(c,t,fondo){
  if(!CIELO[fondo])return
  const [cx,cy]=CIELO[fondo]
  for(let i=0;i<2;i++){
   const u=t/(5200+i*1300)+i*2.6,x=Math.round(cx+Math.cos(u)*(26+i*12)),y=Math.round(cy+Math.sin(u)*(6+i*3))+i*5,a=Math.sin(t/320+i*3)>.55?1:-1
   for(const [dx,dy] of [[-5,a],[-4,a],[-3,0],[-2,0],[-1,1],[0,1],[1,1],[2,0],[3,0],[4,a],[5,a],[0,2]])px(c,x+dx,y+dy,'#160c2c')
   px(c,x,y,'#8c8494')
  }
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
   const respira=i=>quieto?0:Math.round(Math.sin(t/480+i*2))*2
   if(!quieto)planeo(c,t,fondo)
   const patio=fondo==='patio'
   const golpea=patio&&!quieto?Math.floor(t/300)%2*2:0
   persona(c,'morocho',patio?320:96,patio?262:372,patio?0:2,0,2,patio?golpea:respira(2))
   persona(c,'severo',patio?120:150,330,2,0,2,respira(0))
   persona(c,'brasa',patio?180:220,352,2,0,2,respira(1))
   persona(c,s.lider,460,344,1,0,2,respira(3))
   persona(c,'maru',524,364,1,0,2,respira(4))
   // Latas, humo y luces van por delante de la gente.
   extra?.(c,t)
   if(!quieto&&fondo!=='paramo')for(let i=0;i<7;i++){const u=(t/6400+i/7)%1;px(c,u*320,128+Math.sin(u*17+i*2)*34,i%2?'#fff4da66':'#ffd89055')}
  }
 }
 function mostrar(titulo,texto,acciones,fondo,extra,opciones={}){
  RONDA.mostrar({titulo,subtitulo:opciones.sub||'Los Zamuros · '+plano().nombre,texto,acciones,pintar:escena(fondo,extra),volver:opciones.volver,tocar:opciones.tocar,tecla:opciones.tecla})
 }
 const dice=(quien,t)=>NOMBRE[quien]+': «'+t+'»'
 function cerrarCapitulo(puntos,nota,texto){
  const d=datos(),c=CAPITULOS[d.cap]
  d.cap++;d.puntos+=puntos;d.notas.push(nota);save()
  const sigue=CAPITULOS[d.cap]
  mostrar(c.n,texto+(sigue?'\n\nSe corre la voz: la próxima vez andarán por '+sitios(sigue)+'.':''),[['Seguir el camino',()=>RONDA.cerrar()]],c.fondo)
 }
 function abrir(){
  const d=datos(),c=CAPITULOS[d.cap]
  const lista=CAPITULOS.map((q,i)=>(i<d.cap?'✓ ':i===d.cap&&!d.final?'◆ ':'· ')+(i<=d.cap?q.n:'Por saber')).join('\n')
  mostrar('Los Zamuros',(d.final?'Quedaron así: '+FINALES[d.final]+'.':c?'Búsquelos en '+sitios(c)+'.':'')+'\n'+lista+(d.notas.length?'\n\n'+d.notas.join('\n'):''),
   [],d.final==='rivales'?'taller':c?c.fondo:'encrucijada',null,{sub:'Lo que se sabe de la banda'})
 }
 function jugar(){
  if(!aca())return RONDA.regreso()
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
 const LETRA={T:'31,4,4,4,4,4,4',O:'14,17,17,17,17,17,14',Q:'14,17,17,17,21,18,13',U:'17,17,17,17,17,17,14',E:'31,16,16,30,16,16,31',D:'30,17,17,17,17,17,30',
  0:'14,17,19,21,25,17,14',1:'4,12,4,4,4,4,14',2:'14,17,1,2,4,8,31',3:'30,1,1,14,1,1,30',4:'2,6,10,18,31,2,2',5:'31,16,30,1,1,17,14','·':'0,0,0,4,0,0,0'}
 function letras(c,t,x,y,color,sombra='#160c24'){
  [...t].forEach((ch,n)=>LETRA[ch]?.split(',').forEach((fila,j)=>{for(let i=0;i<5;i++)if(+fila&(16>>i)){if(sombra)px(c,x+n*6+i+1,y+j+1,sombra);px(c,x+n*6+i,y+j,color)}}))
 }
 // Una lata vieja con su etiqueta: cilindro con luz a la izquierda, borde y número. Se hunde al sonar.
 function lata(c,cx,color,i,suena){
  const top=143+(suena?3:0),base=174,R=14
  apoyo(c,cx+3,base+1,18)
  for(let dx=-R;dx<=R;dx++){
   const k=dx/R,tapa=Math.round(Math.sqrt(1-k*k)*4),luz=k<-.72?'#8c84a0':k<-.38?'#f0ecf8':k<.1?'#c4bed4':k<.55?'#948ca8':'#5c5474'
   for(let y=top+4-tapa;y<=base-4+tapa;y++){
    const enEtiqueta=y>top+9&&y<base-7
    px(c,cx+dx,y,enEtiqueta?color:(y===top+9||y===base-7)?'#3c3450':luz)
    if(enEtiqueta&&k>.3)px(c,cx+dx,y,k>.68?'#160c2c80':'#160c2c48')
    if(enEtiqueta&&k>-.66&&k<-.42)px(c,cx+dx,y,'#fff6dc59')
   }
   px(c,cx+dx,base-3+tapa,'#21192b');px(c,cx+dx,top+3-tapa,'#21192b')
   for(let y=top+4-tapa;y<=top+4+tapa;y++)px(c,cx+dx,y,y===top+4+tapa||y===top+4-tapa?'#fbf8ff':suena?'#fff2b0':k<0?'#8c84a0':'#6c6488')
  }
  px(c,cx-R-1,top+4,'#21192b',1,base-top-7);px(c,cx+R+1,top+4,'#21192b',1,base-top-7)
  px(c,cx-5,top+12,'#21192b',11,11);px(c,cx-4,top+13,'#fff4da',9,9);letras(c,String(i+1),cx-2,top+14,'#3c2440','')
  if(suena)for(const lado of [-1,1])for(const [dx,dy] of [[18,6],[19,7],[20,8],[20,9],[19,10],[18,11],[22,3],[23,4],[24,5],[25,7],[25,8],[25,9],[25,10],[24,12],[23,13],[22,14]])px(c,cx+lado*dx,top+dy,'#fff4da')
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
   LATAS.forEach(([,color],i)=>lata(c,121+i*39,color,i,viva===i))
   const rotulo='TOQUE '+(vuelta+1)+' DE 3 · '+puesto+' DE '+orden.length,ancho=rotulo.length*6+9,x0=160-Math.round(ancho/2)
   px(c,x0-1,6,'#21192b',ancho+2,15);px(c,x0,7,'#8a5434',ancho,13);px(c,x0+1,8,'#3c2440',ancho-2,11);px(c,x0+1,8,'#54345c',ancho-2,1)
   letras(c,rotulo,x0+5,10,'#ffdb81')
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
   for(let i=0;i<5;i++){
    const u=(t/1600+i/5)%1,x=Math.round(136-u*16),y=Math.round(167-u*16),r=1+Math.round(u*3)
    for(let j=-r;j<=r;j++)for(let k=-r;k<=r;k++)if(k*k+j*j<=r*r&&(u<.55||(x+k+y+j)&1))px(c,x+k,y+j,j<-r/3?'#f4f0f8cc':'#b8b0c8bb')
   }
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
   for(let i=0;i<10;i++){const u=(t/2600+i/10)%1,x=Math.round(80+u*43+Math.sin(u*9+i)*6),y=Math.round(136-u*46+Math.cos(u*7+i)*5);px(c,x,y,i%3?'#c8b0ff':'#ffffff');if(i%3===0){px(c,x-1,y,'#8a68d8');px(c,x+1,y,'#8a68d8');px(c,x,y-1,'#8a68d8');px(c,x,y+1,'#8a68d8')}}
  })
 }
 function encrucijada(){
  const d=datos()
  const fin=(final,texto,premio)=>()=>{
   d.final=final;d.cap=CAPITULOS.length;d.notas.push('Final: '+FINALES[final]+'.');premio();save()
   mostrar(FINALES[final],texto,[['Seguir el camino',()=>RONDA.cerrar()]],'encrucijada')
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
   mostrar(titulo,msj||'«Sin cacaos no hay trueque», dice Brasa.',[['Listo',RONDA.cerrar]],'taller')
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
 // Con quién se topa uno en la calle: la parada de su historia o, al final, donde se quedaron.
 const QUEDARON=['valencia','barinas','maracaibo']
 const andan=id=>presentados()&&(datos().final?QUEDARON.includes(id):!!CAPITULOS[datos().cap]?.donde.includes(id))
 function encontrar(){
  const d=datos()
  if(!d.final)return jugar()
  mostrar('Los Zamuros',d.final==='rivales'?dice('brasa','Miren quiénes vienen. ¿Otra vez, o ya se cansaron?'):dice('severo','¡Epa! Arrímense, que aquí hay puesto.'),amistad(),'taller')
 }
 function noticia(){
  const d=datos()
  if(d.final==='redencion')return 'Severo, Brasa y Morocho abrieron un puesto de corotos arreglados. Mandan saludos.'
  if(d.final==='tregua')return 'Los Zamuros saludan de lejos: la tregua sigue en pie.'
  if(d.final==='rivales')return 'Los Zamuros andan diciendo que la próxima la ganan ellos.'
  if(aca())return 'Vieron la moto de Los Zamuros por aquí.'
  return d.cap?'Los Zamuros andarán por '+sitios(CAPITULOS[d.cap])+'.':''
 }
 return {abrir,encontrar,andan,presentados,noticia,SITIOS:[...new Set([...CAPITULOS.flatMap(c=>c.donde),...QUEDARON])]}
})()
