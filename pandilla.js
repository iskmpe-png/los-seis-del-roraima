'use strict'
// Escuela, convivencias y la segunda expedición. La práctica nunca gasta objetos ni vida.
const PANDILLA=(()=>{
 const datos=()=>s.pandilla??={vinculos:{},charlas:{},decisiones:{},pruebas:[],retos:[],vueltas:0}
 const nombres=['','Chelo','Maru','Goyo','Rosi','Kaiy']
 // Quien se marchó tras un desacuerdo no está para charlar ni sale en la fogata hasta hacer las paces.
 const ausente=i=>typeof CONFLICTOS!=='undefined'&&!!mioFuera(i)
 const mioFuera=i=>FASE8.de('conflictos')?.fuera?.[heroIds[i]]
 const postales=[
  ['saman','Chelo','Cuando papá me dejó las riendas no sabía ni ensillar. Yo sonreía pa’ que no se diera cuenta.','¿Le contamos que hoy te seguimos todos?','Vamos a buscarlo a Elorza.','El viejo se ríe y le presta el sombrero de los domingos.'],
  ['maracaibo','Maru','¿Vos sabéis qué me da miedo? Que se apague la luz del lago y yo con todos estos cables sin poder hacer nada.','Armemos un faro a batería.','Enseñame a mirar el lago como vos.','Maru pega el primer esquema de su faro en el cuaderno.'],
  ['andes','Goyo','Mi mamá dejaba prendida la lámpara del zaguán. Yo la apago y todavía la veo allí, zurciendo.','Cuéntame algo que le hiciera gracia.','Dejemos un farol para el próximo caminante.','Una lucecita queda en la ventana del refugio.'],
  ['costa','Rosi','Mi abuela se sabía el cumpleaños de medio Choroní. Con el tambor llamaba hasta a los que estaban bravos.','¿Me enseñas a llamarlos?','Hagamos las paces con la vecina.','La vecina trae dos tazas. «Bueno, pues. Empieza tú».'],
  ['gransabana','Kaiy','Me dicen que cuide a todos. ¿Y si un día necesito yo que me cuiden?','Esta noche yo hago la guardia.','Repartamos los turnos entre los seis.','Kaiy deja la macana junto al catre y duerme hasta tarde.']
 ]
 // Página del diario: cómo se lleva cada quien y qué se decidió por el camino.
 function lazos(){
  const p=datos()
  RONDA.mostrar({titulo:'Los Seis',subtitulo:'Lazos y decisiones',
   texto:postales.map((f,i)=>f[1]+' · '+(s.heroes[i+1].unido?['Conocidos','Confianza','Inseparables'][p.vinculos[heroIds[i+1]]||0]:'Aún por conocer')).join('\n')+'\n\nSe conversa junto al fogón, de noche. Al hacerse inseparable, cada compañero gana un 10 % de potencia.\n\n'+
    opciones.map(([id,n,,,,uno,dos])=>p.decisiones[id]===undefined?'· '+n+' · alguien pide una mano en '+LUGARES[id].nombre+'.':'✓ '+n+' · '+[uno,dos][p.decisiones[id]]).join('\n'),acciones:[]})
 }
 function fogata(){
  if(!night())return RONDA.mostrar({titulo:'A la luz del fogón',texto:'Chelo prepara la leña. Podemos esperar a que oscurezca o volver más tarde.',acciones:[['Acampar hasta la noche',()=>{esperar();fogata()}]]})
  const acciones=postales.flatMap((f,i)=>s.heroes[i+1].unido&&!ausente(i+1)?[[f[1]+' · conversar',()=>charlar(i)]]:[])
  if(parejas.some(juntos))acciones.push(['Cosas entre ustedes',entreEllos])
  acciones.push(['Cocinar',()=>VIAJES.cocina('',true)],['Contar un espanto',espanto])
  // En poblado se duerme en la posada o en casa; al descampado, junto al fuego.
  const enPueblo=poblado()||!['mitico','ruta','rio'].includes(plano().tipo)&&poblado(LUGARES[aqui()])
  if(!enPueblo)acciones.push(['Dormir y sanar',()=>{restore();RELOJ.amanecer();RONDA.cerrar();avisar('¡Buenos días! La fogata es ceniza. El grupo recuperó la vida.')}])
  prepararCampamento()
  RONDA.mostrar({titulo:'Bajo las estrellas',subtitulo:'Campamento · '+plano().nombre,texto:'Una rama seca estalla. Alguien pasa el café de mano en mano y otro afina el cuatro.'+(enPueblo?' Para dormir y sanar, en el pueblo están la posada y el ambulatorio.':''),acciones,pintar:campamento})
 }
 function prepararCampamento(){
  pide('estampa-viaje-fogata','estampa-viaje-mapa','paisaje-'+VIAJES.zonaDe(aqui())+'-noche',...s.heroes.flatMap((m,i)=>m.unido?['anda-'+heroe(i)]:[]))
 }
 // El paisaje de noche trae su propia luna: aquí no se pinta otra.
 function campamento(c,t){
  const fondo=arte('paisaje-'+VIAJES.zonaDe(aqui())+'-noche'),im=ART['estampa-viaje-fogata'],quieto=motion.matches
  c.fillStyle='#24203f';c.fillRect(0,0,640,416)
  if(fondo)spr(c,fondo,0,0,320,208,0,0,2)
  c.fillStyle='#120f2c55';c.fillRect(0,0,640,416)
  if(im)c.drawImage(im,0,0,640,416,0,0,640,416)
  const pulso=quieto?0:Math.sin(t/170)
  // Resplandor y llamas en píxeles de 2×2, igual que el resto de la lámina.
  const par=v=>Math.round(v/2)*2
  const ovalo=(x,y,rx,ry,color)=>{c.fillStyle=color;for(let j=-par(ry);j<=ry;j+=2){const w=par(rx*Math.sqrt(Math.max(0,1-(j/ry)**2)));c.fillRect(par(x)-w,par(y)+j,w*2,2)}}
  for(const k of [1,.72,.46])ovalo(320,352,(150+pulso*8)*k,(48+pulso*3)*k,'#ff9b3c14')
  const sombraDe=(x,y)=>ovalo(x,y,24,5,'#160c2c66')
  const todos=s.heroes.flatMap((m,i)=>m.unido&&!ausente(i)?[heroe(i)]:[]),respira=i=>quieto?0:Math.round(Math.sin(t/600+i*2))
  const sitios=[[250,334,0],[390,334,0],[170,378,2],[466,380,1],[238,412,3],[400,412,3]]
  const puesto=i=>{const [x,y,fila]=sitios[i];if(todos[i]){sombraDe(x,y);VIAJES.sentado(c,todos[i],x,y+respira(i),fila)}}
  puesto(0);puesto(1)
  // Lenguas de fuego: anchas abajo, en punta arriba, de rojo a amarillo casi blanco.
  for(const [color,alto,ancho] of [['#b8301c',1,30],['#f0641c',.82,23],['#ffa428',.6,16],['#ffe068',.4,10],['#fff8d0',.2,6]]){
   c.fillStyle=color
   for(let i=-2;i<=2;i++){
    const h=(46-Math.abs(i)*11+(quieto?0:Math.sin(t/110+i*2.3)*8))*alto
    for(let j=0;j<h;j+=2){
     const u=j/h,w=Math.max(2,par(ancho*.45*(1-u)**.8*(1+.25*Math.sin(u*3)))),x=par(320+i*9*(1-u*.5)+(quieto?0:Math.sin(t/90+j/7+i)*u*5))
     c.fillRect(x-w,360-j,w*2,2)
    }
   }
  }
  if(im)c.drawImage(im,0,416,104,96,268,272,104,96)
  c.fillStyle='#fff8ee55'
  for(let i=0;i<4;i++){const u=quieto?i/4:(t/2000+i/4)%1;c.fillRect(par(316+Math.sin(u*8+i)*9),par(318-u*70),6,6)}
  c.fillStyle='#ffd872'
  for(let i=0;i<8;i++){const u=quieto?i/8:(t/1300+visualSeed(i))%1;c.fillRect(par(296+visualSeed(i+40)*50+Math.sin(u*7)*10),par(344-u*130),2,2)}
  puesto(2);puesto(3)
  for(const i of [4,5]){
   if(!todos[i])continue
   const [x,y]=sitios[i];sombraDe(x,y+14);VIAJES.persona(c,todos[i],x,y+respira(i),{fila:3,alto:32})
   if(im)c.drawImage(im,112,416,120,40,x-60,394,120,40)
  }
  // Del cuatro salen las notas.
  const hoja=ART['estampa-viaje-mapa']
  for(let i=0;i<3&&hoja;i++){const u=quieto?i/3:(t/2400+i/3)%1;c.drawImage(hoja,304,384,10,12,par(512+Math.sin(u*6+i)*14),par(252-u*80),20,24)}
 }
 // Roces y manías entre los propios compañeros; cada arreglo deja una habilidad de pareja.
 const parejas=[
  {par:'chelo+maru',n:'Chelo y Maru',cuerpo:'«Maru, esa corneta tuya me espanta las vacas», dice Chelo.\n«¿Qué molleja, Chelo? ¡Si vos cantáis más duro que ella!».',
   salidas:[['Que Maru la afine para llamar ganado','Silbo eléctrico','Brío +2','«Probala vos». La primera vaca que llega mira a Maru y se echa.'],['Que Chelo le enseñe a silbar','Paso sabanero','Fuerza +2','Maru sopla y no suena nada. Chelo se ríe hasta que suena. Fuerte.']]},
  {par:'goyo+rosi',n:'Goyo y Rosi',cuerpo:'«Con todo respeto, señorita: a las cinco de la mañana no se toca tambor».\n«¡Ay, Goyo! Si a esa hora ya usted está ordeñando».',
   salidas:[['Ensayar juntos al amanecer','Despertar parejo','Suerte +6','Goyo marca el compás con la totuma. No lo va a admitir, pero le gustó.'],['Cambiar el ensayo por la sobremesa','Sobremesa larga','Defensa +3','Rosi toca bajito y Goyo cuenta cosas de su mamá.']]},
  {par:'lider+kaiy',n:'Quien guía y Kaiy',cuerpo:'«Te quedaste despierto toda la guardia otra vez».\n«Alguien tiene que mirar el camino. Tú miras siempre para adelante».',
   salidas:[['Partir la guardia en dos','Guardia compartida','Defensa +3','Kaiy duerme de un tirón por primera vez en el viaje.'],['Aprender a leer el rastro','Rastro a dos','Suerte +6','Kaiy se agacha junto al barro. «Mira. Este pasó sin apuro».']]},
  {par:'maru+goyo',n:'Maru y Goyo',cuerpo:'«Le instalo un bombillo en la casa y listo, maestro».\n«Mija, el farol de mi mamá no se cambia. Se le echa kerosén y ya».',
   salidas:[['Un farol con batería por dentro','Farol terco','Brío +2','Por fuera es el mismo farol. Goyo lo prende tres veces para creerlo.'],['Una noche sin cables','Cuentos a oscuras','Defensa +2','Maru descubre que a oscuras se oyen cosas que no salen en ningún aparato.']]}
 ]
 const indiceDe=id=>id==='lider'?0:heroIds.indexOf(id)
 const juntos=p=>p.par.split('+').every(id=>s.heroes[indiceDe(id)]?.unido)
 const nombreDe=p=>p.par==='lider+kaiy'?s.heroes[0].n+' y Kaiy':p.n
 function entreEllos(){
  const p=datos()
  const acciones=parejas.filter(juntos).map(q=>[(p.lazos?.[q.par]!==undefined?'✓ ':'')+nombreDe(q),()=>roce(q)])
  RONDA.mostrar({titulo:'Cosas entre ustedes',subtitulo:'Campamento · '+plano().nombre,texto:'No todo es camino. A veces hay que meterse, con tacto, en lo de dos.\nLa habilidad de cada pareja rige cuando los dos van en el grupo de pelea.',acciones,pintar:campamento,volver:fogata})
 }
 function roce(q){
  const p=datos(),hecho=p.lazos?.[q.par]
  const cierre=i=>{const [,habilidad,efecto,fin]=q.salidas[i];RONDA.mostrar({titulo:habilidad,subtitulo:nombreDe(q)+' · '+efecto+' para los dos',texto:fin,pintar:campamento,acciones:[['Seguir junto al fuego',fogata]],volver:entreEllos})}
  if(hecho!==undefined)return cierre(hecho)
  RONDA.mostrar({titulo:nombreDe(q),texto:q.cuerpo,pintar:campamento,acciones:q.salidas.map((r,i)=>[r[0],()=>{(p.lazos??={})[q.par]=i;s.heroes.forEach(ajustarTope);save();cierre(i)}]),volver:entreEllos})
 }
 function espanto(){
  prepararCampamento()
  const relatos=['A la tercera curva la pasajera pidió bajar. El chofer miró el espejo. El asiento estaba vacío y en el vidrio, escrito desde afuera, decía «Gracias».','Mi tío oyó que alguien ordeñaba antes de amanecer. Entró con la lámpara. Había dos tobos llenos y todas las reses seguían en el potrero.','Del otro lado del río gritaban nuestros nombres. El abuelo hizo señas de callar. Cuando salió la luna, la otra orilla era la nuestra.']
  const p=datos(),i=(p.sustos||0)%relatos.length;p.sustos=i+1
  RONDA.mostrar({titulo:'Dicen que pasó aquí',texto:relatos[i],pintar:campamento,acciones:[['Otro cuento',espanto]],volver:fogata})
 }
 function charlar(i){
  const [lugar,nombre,frase,a,b,fin]=postales[i],p=datos(),id=heroIds[i+1],grado=p.vinculos[id]||0
  prepararCampamento()
  function responder(eleccion,tono){
   p.vinculos[id]=grado+1;p.charlas[id]=eleccion
   if(tono!==undefined){(p.tonos??={})[id]=tono;s.heroes.forEach(ajustarTope)}
   save()
   RONDA.mostrar({titulo:nombre,subtitulo:grado?'Inseparables · +10 % de potencia':'Confianza',texto:grado?fin:'«Gracias por escucharme». '+(tono?'Se le nota la calma: Defensa +2.':'Se le nota el ánimo: Brío +1.')+' Vuelva a acampar en '+LUGARES[lugar].nombre+' para terminar la historia.',acciones:[['Seguir junto al fuego',fogata]],volver:fogata})
  }
  if(grado===1&&aqui()!==lugar)return RONDA.mostrar({titulo:nombre,texto:'«'+(id==='maru'?'¿Te acordáis':id==='goyo'?'¿Se acuerda':'¿Te acuerdas')+' de lo que conversamos? Cuando estemos en '+LUGARES[lugar].nombre+(id==='goyo'?' le':' te')+' cuento el resto».',volver:fogata})
  RONDA.mostrar({titulo:nombre,pintar:campamento,texto:grado===0?frase:grado===1?'«Lo pensé bien. Me quedé con eso que '+(id==='maru'?'dijisteis':id==='goyo'?'dijo':'dijiste')+'… '+p.charlas[id]+'»':fin,acciones:grado===0?[[a,()=>responder(a,0)],[b,()=>responder(b,1)]]:grado===1?[['Cumplir mi promesa',()=>responder(p.charlas[id])]]:[],volver:fogata})
 }
 const opciones=[
  ['saman','La última tabla','La escuela necesita un pupitre. La familia del embarcadero quiere reparar la pasarela. Solo queda una tabla seca.','Armar el pupitre','Reabrir la pasarela','La maestra nos regala materiales de su taller.','Los lancheros nos enseñan dónde lanzar la línea.'],
  ['andes','El abrigo','En el refugio queda una última ruana. Esperan una caminante y el encargado de la posada.','Ayudar a la caminante','Ayudar al posadero','La caminante abre un atajo a Boconó.','El posadero ofrece descanso gratuito en Mérida.'],
  ['caracas','La cancha del barrio','La asamblea se reparte la cancha del sábado. ¿Quién se ocupa de la primera jornada?','El club de béisbol','La cooperativa de cocina','El club financia un torneo en la escuela.','Las cocineras abaratan la compra de ingredientes.']
 ]
 // Cada decisión se toma allí, con quien la pide.
 function dilema(id){
  const p=datos(),[,n,pregunta,a,b,uno,dos]=opciones.find(o=>o[0]===id),elegido=p.decisiones[id]
  const resolver=i=>()=>{
   p.decisiones[id]=i
   if(id==='saman'&&i===0)COMERCIO.dar(s,'madera',5)
   save();dilema(id)
  }
  const extras=[]
  if(id==='saman'&&elegido===1)extras.push(['Cruzar la pasarela a Elorza',()=>VIAJES.bajar('elorza')])
  if(id==='andes'&&elegido===0)extras.push(['Atajo a Boconó',()=>VIAJES.bajar('bocono')])
  if(id==='andes'&&elegido===1)extras.push(['Descansar en la posada',()=>{restore();RONDA.cerrar()}])
  RONDA.mostrar({titulo:n,subtitulo:LUGARES[id].nombre,texto:elegido===undefined?pregunta:[uno,dos][elegido],acciones:elegido===undefined?[[a,resolver(0)],[b,resolver(1)]]:extras})
 }
 // Patio, salón y ruedo: recortes de las láminas de la propia escuela.
 const AULAS=[['lugar-escuela-suelo',930,606],['lugar-int-aula-suelo',96,88],['lugar-escuela-suelo',494,676],['lugar-escuela-suelo',494,676]]
 function practica(){
  datos().practica={hp:s.heroes.map(m=>m.hp),criaturas:s.team.map(m=>m.hp),bolsa:{...s.bolsa}}
  RONDA.salir()
  start({k:'practica',nombre:'El muñeco de práctica',quien:'director',reto:{equipo:[0],cacao:0,luego:'1:Buen golpe. Lo demás se aprende andando.'}})
  for(const r of s.fight.foes){r.n='Muñeco de práctica';r.hp=r.max=30;r.nivel=1}
  s.practicar=true;sync()
 }
 // De vuelta del ruedo no queda ni un rasguño ni falta nada en la mochila.
 function recogerPractica(p){
  const antes=p.practica
  if(!antes||s.fight)return
  s.heroes.forEach((m,i)=>{m.hp=antes.hp[i]??m.hp});s.team.forEach((m,i)=>{m.hp=antes.criaturas[i]??m.hp});s.bolsa=antes.bolsa
  const gano=s.retos.includes('practica')
  s.retos=s.retos.filter(k=>k!=='practica');delete p.practica;delete s.practicar
  if(gano&&p.pruebas.length===2)p.pruebas.push(2)
  save()
 }
 function escuela(){
  const p=datos()
  recogerPractica(p)
  const n=p.pruebas.length
  pide(...AULAS.map(a=>a[0]),'anda-'+s.lider,'estampa-viaje-mapa')
  if(n>=4)return RONDA.mostrar({titulo:'Escuela de Aurora',texto:'Práctica completa. La próxima pista se la da el Director en el patio. En cada parada hay quien tiene algo que contar.',acciones:[['Volver a practicar',()=>{p.pruebas=[];escuela()}],['Salir al camino',RONDA.cerrar]]})
  let x=0,y=0,trazos=[],dibujando=false,animo=''
  function pasar(){
   p.pruebas.push(n)
   if(p.pruebas.length===4&&!p.diploma){COMERCIO.ganar(s,20);p.diploma=true;avisar('¡Aprendiz del farol! +20 cacaos.')}
   save();escuela()
  }
  function mover(dx,dy){
   x=Math.min(3,Math.max(0,x+dx));y=Math.min(2,Math.max(0,y+dy))
   if(x===3&&y===2)pasar()
  }
  // Todo en bloques de 2×2: marcos, letras del juego y las piezas de la hoja del mapa al doble.
  const par=v=>Math.round(v/2)*2
  const bloque=(c,a,b,w,h,color)=>{c.fillStyle=color;c.fillRect(a,b,w,h)}
  const tablilla=(c,a,b,w,h)=>{bloque(c,a-4,b-2,w+8,h+4,'#21192b');bloque(c,a-2,b-4,w+4,h+8,'#21192b');bloque(c,a-2,b-2,w+4,h+4,'#c7905c');bloque(c,a,b,w,h,'#2b2545');bloque(c,a,b,w,2,'#1a1430');bloque(c,a-2,b-2,w+4,2,'#f0c890')}
  // Letras de la fuente del juego sobre este lienzo (si aún no llegó, las del sistema).
  function letras(c,texto,cx,y,color='#ffeabc'){
   if(typeof tintedFont==='function'&&font&&ART.fuente){
    const ancho=(font.glyph?font.glyph[0]+1:8)*2,lista=[...(font.mayusculas?texto.toUpperCase():texto)]
    let x=par(cx-lista.length*ancho/2)
    for(const ch of lista){const i=font.chars.indexOf(ch);if(ch!==' '&&i>=0){c.drawImage(tintedFont('#21192b'),i%16*8,(i>>4)*10,8,10,x+2,y+2,16,20);c.drawImage(tintedFont(color),i%16*8,(i>>4)*10,8,10,x,y,16,20)}x+=ancho}
   }else{c.font='bold 20px monospace';c.textAlign='center';c.fillStyle=color;c.fillText(texto,cx,y+16);c.textAlign='left'}
  }
  const hoja=(c,[sx,sy,w,h],x,y)=>{const im=ART['estampa-viaje-mapa'];if(im)c.drawImage(im,sx,sy,w,h,par(x),par(y),w*2,h*2)}
  const apoyo=(c,x,y,r)=>{bloque(c,par(x-r),par(y-2),par(r*2),4,'#160c2c66');bloque(c,par(x-r*.7),par(y-4),par(r*1.4),8,'#160c2c44')}
  function pintar(c){
   const [lamina,ax,ay]=AULAS[n],fondo=arte(lamina)
   c.imageSmoothingEnabled=false
   bloque(c,0,0,640,416,'#243c41')
   if(fondo)spr(c,fondo,ax,ay,320,208,0,0,2)
   // Marco de madera de pizarra y la tablilla con la consigna.
   for(const [a,b,w,h] of [[0,0,640,12],[0,404,640,12],[0,0,12,416],[628,0,12,416]]){bloque(c,a,b,w,h,'#21192b');bloque(c,a+2,b+2,w-4,h-4,'#8a5434')}
   for(const [a,b,w,h] of [[4,4,632,2],[4,4,2,408]])bloque(c,a,b,w,h,'#c7905c')
   for(const [a,b] of [[2,2],[630,2],[2,406],[630,406]]){bloque(c,a,b,8,8,'#f4c848');bloque(c,a+2,b+2,2,2,'#fff6c0')}
   tablilla(c,70,30,500,36)
   letras(c,animo||['Llega al farol','Busca una pista','El rival va a embestir','Dibuja un relámpago'][n],320,38)
   if(n===0){
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
     const a=108+i*106,b=88+j*94
     bloque(c,a,b,104,92,(i+j)%2?'#2f5a5250':'#ffeabc2c')
     for(const [u,v,du,dv] of [[0,0,1,1],[102,0,-1,1],[0,90,1,-1],[102,90,-1,-1]]){bloque(c,a+u+(du<0?-10:0),b+v,12,2,'#ffeabc');bloque(c,a+u,b+v+(dv<0?-10:0),2,12,'#ffeabc')}
    }
    for(const [r,k] of [[46,'#ffd86a2c'],[30,'#ffd86a44'],[16,'#ffe89a55']])for(let j=-r;j<r;j+=2){const w=par(r*Math.sqrt(1-(j/r)**2));bloque(c,480-w,296+par(j*.9),w*2,2,k)}
    apoyo(c,480,346,26);hoja(c,[160,64,24,56],456,240)
    const im=arte('anda-'+s.lider)
    if(im){apoyo(c,160+x*106,166+y*94,22);spr(c,im,0,0,32,32,128+x*106,104+y*94,2)}
   }else if(n===1){
    for(const [i,nombre] of ['Banca','Cuaderno','Puerta'].entries()){
     const cx=127+i*190
     apoyo(c,cx,268,i===2?44:70)
     hoja(c,[[104,352,80,56],[188,352,64,48],[52,352,48,76]][i],cx-[80,64,48][i],[162,176,122][i])
     tablilla(c,cx-72,280,144,28);letras(c,nombre,cx,284)
    }
   }else if(n===2){
    // El muñeco de práctica se echa encima meciéndose.
    const embiste=motion.matches?0:par(Math.abs(Math.sin(now()/300))*26),mx=390-embiste
    apoyo(c,mx+48,300,44);hoja(c,[0,352,48,92],mx,120)
    if(embiste>8)for(let i=0;i<3;i++)bloque(c,mx+100+i*4,178+i*28,30-i*6,4,'#fff6da99')
    const yo=arte('anda-'+s.lider)
    apoyo(c,172,300,30);if(yo)spr(c,yo,0,80,32,40,140,222,2)
    tablilla(c,110,322,420,58)
    bloque(c,126,330,388,18,'#21192b');bloque(c,128,332,384,14,'#48b878');bloque(c,128,332,384,4,'#a8f0c0');for(let a=166;a<510;a+=38)bloque(c,a,332,2,14,'#21192b')
    letras(c,'Vida 50 / 50',320,354,'#f5ecd0')
   }else{
    // La Z de tiza sobre la pizarra y, encima, el trazo encendido del jugador.
    tablilla(c,150,86,340,296)
    const linea=(a,b,color,g)=>{const m=Math.ceil(Math.max(Math.abs(b.x-a.x),Math.abs(b.y-a.y))/2)||1;c.fillStyle=color;for(let i=0;i<=m;i++)c.fillRect(par(a.x+(b.x-a.x)*i/m-g/2),par(a.y+(b.y-a.y)*i/m-g/2),g,g)}
    const guia=[{x:420,y:110},{x:188,y:220},{x:430,y:220},{x:193,y:360}]
    for(let i=1;i<4;i++){linea(guia[i-1],guia[i],'#3c6a68',18);linea(guia[i-1],guia[i],'#629385',10);linea(guia[i-1],guia[i],'#a8d8c0',2)}
    for(const [i,p] of guia.entries()){bloque(c,p.x-10,p.y-10,20,20,'#21192b');bloque(c,p.x-8,p.y-8,16,16,i?'#c8e8d0':'#f9d675')}
    for(let i=1;i<trazos.length;i++){linea(trazos[i-1],trazos[i],'#c87828',10);linea(trazos[i-1],trazos[i],'#fff0a8',4)}
   }
  }
  function lanzar(){
   if(trazos.length>2&&recognize([trazos])===1)pasar()
   else{trazos=[];animo='Prueba de nuevo siguiendo la Z'}
  }
  const acciones=[
   [['Izquierda',()=>mover(-1,0)],['Arriba',()=>mover(0,-1)],['Abajo',()=>mover(0,1)],['Derecha',()=>mover(1,0)]],
   [['Mirar la banca',()=>{animo='Solo hay una lonchera'}],['Leer el cuaderno',pasar],['Salir',()=>{animo='Primero busca el cuaderno'}]],
   [['Golpe',()=>{animo='¡Cúbrase antes del impacto!'}],['Guardia',pasar],['Combate de práctica',practica]],
   [['Lanzar trazo',lanzar],['Borrar',()=>{trazos=[]}],['Usar el botón Zigzag',pasar]]
  ]
  RONDA.mostrar({titulo:'El farol perdido · '+(n+1)+'/4',subtitulo:'Escuela del Roraima',texto:['Camine con las flechas o toque la cuadrícula.','Toque el objeto que guarda las notas de Aurora.','Use Guardia para reducir el daño y recuperar brío, o pruébelo todo en un combate de práctica: no gasta nada.','Siga el zigzag con el dedo. Un trazo manual potencia el golpe.'][n],pintar,acciones:acciones[n],
   tocar:(a,b)=>{if(n===0)mover(Math.sign(a-(159+x*106)),Math.sign(b-(135+y*95)));if(n===1&&b>135&&b<315)acciones[1][Math.floor((a-35)/190)]?.[1]()},
   tecla:k=>{const i=['arrowleft','arrowup','arrowdown','arrowright'].indexOf(k);if(n||i===-1)return false;acciones[0][i][1]();return true},
   trazo:n===3?(a,b,fase)=>{if(fase==='inicio'){trazos=[];dibujando=true}if(dibujando)trazos.push({x:a,y:b});if(fase==='fin')dibujando=false}:null,
   })
 }
 // ---- Después de la cumbre: guardianes con maña, campeonatos, la laguna de Aurora y secretos.
 const ponerA=(lista,k,n)=>{for(const m of lista){(m.estados??={})[k]=n}}
 const MANAS={
  raices:['Retoña: recupera vida cada turno hasta caer.',f=>ponerA(f.foes,'regenera',99)],
  aguilas:['Abrigo de nieve: primero hay que romperle el escudo.',f=>{for(const r of f.foes)r.estados.escudo=Math.ceil(r.max*.4)}],
  guacharo:['Oscuridad de cueva: el grupo entra con miedo. La Medalla de la Dignidad lo quita.',()=>{for(const m of allies())ponerEstado(m,'miedo',3)}],
  autana:['Tronco firme: empieza en guardia y recibe la mitad.',f=>ponerA(f.foes,'guardia',4)],
  relampago:['Cae el Catatumbo: el grupo entra empapado y el relámpago le pega más.',()=>ponerA(allies(),'empapado',6)]
 }
 const SEDES=[
  ['zulia','maracaibo','Copa del Relámpago','Se juega bajo el aguacero: su grupo entra empapado y los rivales, con ánimo.',[6,8,10],f=>{ponerA(allies(),'empapado',6);ponerA(f.foes,'animo',6)}],
  ['llano','elorza','Coleo de Elorza','Los de casa salen de primeros, pero aguantan menos.',[1,3,5],f=>{for(const r of f.foes){r.rapidez=30;r.hp=r.max=Math.ceil(r.max*.75)}}],
  ['andes','andes','Torneo del Páramo','El frío frena a todo el mundo y los rivales llevan abrigo.',[2,4,6],f=>{ponerA([...allies(),...f.foes],'frenado',5);for(const r of f.foes)r.estados.escudo=Math.ceil(r.max*.25)}],
  ['oriente','porlamar','Marea de Margarita','Los rivales se reponen con cada marea: no los deje respirar.',[3,7,9],f=>ponerA(f.foes,'regenera',9)],
  ['guayana','gransabana','Reto del Tepuy','Se llega caminando: su grupo empieza con la vida a sesenta por ciento. Paga doble.',[8,10,11],()=>{for(const m of allies())if(m.hp)m.hp=Math.max(1,Math.ceil(Math.min(m.hp,m.max*.6)))},480],
  ['centro','caracas','Caimanera de Caracas','Nadie viene calentado: se arranca sin brío.',[5,9,11],()=>{for(const m of allies())if(m.oficio)m.brio=0}]
 ]
 const ganadas=()=>datos().sedes??=[]
 function campeonatos(){
  const acciones=SEDES.map(([id,lugar,n])=>[(ganadas().includes(id)?'✓ ':'')+n+' · '+LUGARES[lugar].nombre,()=>sede(id,campeonatos)])
  RONDA.mostrar({titulo:'Campeonatos regionales',subtitulo:ganadas().length+' de '+SEDES.length+' copas',
   texto:'Cada plaza juega a su manera. Toque una para leer sus reglas; hay que estar allá para anotarse. Con cinco copas, la escuela cuelga su nombre en la pared.',acciones,volver:epilogo})
 }
 function sede(id,volver){
  const [,lugar,nombre,regla,equipo,aplica,premio=240]=SEDES.find(q=>q[0]===id)
  RONDA.mostrar({titulo:nombre,subtitulo:LUGARES[lugar].nombre+(ganadas().includes(id)?' · copa ya ganada: revancha sin premio':' · premio '+premio+' cacaos'),texto:regla+(aqui()===lugar?'':'\nViaje a '+LUGARES[lugar].nombre+' para anotarse.'),
   acciones:aqui()===lugar?[['Anotarse',()=>{
    RONDA.salir()
    start({k:'sede-'+id,nombre,reto:{equipo,cacao:ganadas().includes(id)?0:premio}})
    const f=s.fight;f.leyenda='sede:'+id
    for(const r of f.foes){r.hp=r.max=Math.ceil(r.max*1.25);r.nivel+=2;r.estados??={}}
    aplica(f);sync()
   }]]:[],volver})
 }
 // La laguna donde Aurora encendió su primer farol.
 const FAROLES=[[186,266],[458,264],[512,316],[128,324],[320,356]]
 const ORDEN=[3,0,4,1,2]
 const lamina=(extra)=>(c,t)=>{
  const im=ART['barragan-aurora']
  const lejos=arte('paisaje-andes-tarde')
  if(im&&lejos){c.drawImage(lejos,0,0,320,208,0,0,640,416);c.drawImage(im,0,0)}
  else{c.fillStyle='#2c3c5c';c.fillRect(0,0,640,416);c.fillStyle='#2c5c80';c.fillRect(150,200,340,120)}
  if(!motion.matches){c.fillStyle='#e8f8ff66';for(let i=0;i<14;i++){const u=(t/6000+i/14)%1;c.fillRect(Math.round(190+u*250),Math.round(276+i*4+Math.sin(u*14+i)*3),9,2)}}
  const persona=(id,x,y,fila=0)=>{const a=arte('anda-'+id);if(a)spr(c,a,0,fila*40,32,40,x-32,y-80,2)}
  persona('aurora',84,316+(motion.matches?0:Math.round(Math.sin(t/600))));persona(s.lider,232,398,3);persona('maru',410,398,3)
  extra?.(c,t)
 }
 function laguna(){
  const p=datos(),paso=p.aurora??0
  pide('barragan-aurora','paisaje-andes-tarde','anda-aurora','cara-aurora','anda-'+s.lider,'anda-maru')
  if(paso===0)return faroles()
  if(paso===1)return memoria()
  if(paso===2)return RONDA.mostrar({titulo:'La niebla de la laguna',subtitulo:'La casa de Aurora',pintar:lamina(),
   texto:'«Lo que Tomás no terminó de decir se quedó aquí, hecho niebla. Se repone mientras tenga de qué callar. No la dejen descansar».',
   acciones:[['Enfrentar la niebla',()=>{
    RONDA.salir()
    start({k:'laguna',nombre:'La niebla de la laguna',reto:{equipo:[7,9,11],cacao:200}})
    const f=s.fight;f.leyenda='laguna'
    for(const r of f.foes){r.n='Niebla de la laguna';r.hp=r.max=Math.ceil(r.max*1.2);r.nivel+=3;(r.estados??={}).regenera=99}
    sync()
   }]]})
  RONDA.mostrar({titulo:'La laguna del farol',subtitulo:'La casa de Aurora',pintar:lamina(encendidos(5)),
   texto:'La niebla levantó. Aurora deja el farol de Tomás en la puerta, prendido. «El que llegue de noche ya sabe adónde tocar».'})
 }
 // Resplandor tramado de un farol, en píxeles de 2×2.
 const BRILLO=(()=>{
  const B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],q=[]
  for(let y=-34;y<36;y+=2)for(let x=-34;x<36;x+=2){
   const v=1-Math.hypot(x,y)/35
   // El cuerpo del farol queda limpio: la luz lo rodea.
   if(x>=-14&&x<14&&y>=-18&&y<30)continue
   if(v>0&&v*1.25>(B[(y/2&3)*4+(x/2&3)]+1)/17)q.push([x,y,v>.6?'#ffe89a99':v>.32?'#ffc45a77':'#f08a3a66'])
  }
  return q
 })()
 const encendidos=(n,viva=-1)=>(c)=>{
  FAROLES.forEach(([x,y],i)=>{
   if(ORDEN.indexOf(i)>=n&&i!==viva)return
   for(const [a,b,k] of BRILLO){c.fillStyle=k;c.fillRect(x+a,y-28+b,2,2)}
   // El vidrio encendido y su reflejo en el suelo.
   for(const [k,a,b,w,h] of [['#f09a34',-6,-34,12,14],['#ffd86a',-4,-32,8,10],['#fff6cc',-2,-30,4,6],['#21192b',0,-34,2,4],['#ffd86a88',-10,2,20,2],['#ffd86a55',-16,6,32,2]]){c.fillStyle=k;c.fillRect(x+a,y+b,w,h)}
  })
 }
 function faroles(van=0,aviso=''){
  let desde=null
  const pinta=(c,t)=>{
   desde??=t
   const u=Math.floor((t-desde-600)/700),viva=!van&&u>=0&&u<5&&(t-desde-600)%700<450?ORDEN[u]:-1
   encendidos(van,viva)(c)
   FAROLES.forEach(([x,y],i)=>{c.fillStyle='#21192b';c.fillRect(x-11,y+2,22,20);c.fillStyle='#ffdb81';c.font='bold 16px monospace';c.textAlign='center';c.fillText(String(i+1),x,y+18);c.textAlign='left'})
  }
  const prender=i=>{
   if(ORDEN[van]!==i)return faroles(0,'Se apagaron todos. Mire otra vez el orden.')
   if(van===4){datos().aurora=1;save();return memoria()}
   faroles(van+1,'Prendió. Van '+(van+1)+' de 5.')
  }
  RONDA.mostrar({titulo:'Los faroles de la orilla',subtitulo:'La casa de Aurora',pintar:lamina(pinta),
   texto:aviso||'«Aquí encendí mi primer farol, y mi primer alumno, Tomás, los prendía en un orden que era solo suyo». Los faroles parpadean una vez: repítalo.',
   acciones:[...FAROLES.map((_,i)=>['Farol '+(i+1),()=>prender(i)]),['Verlo otra vez',()=>faroles()]],
   tocar(x,y){const i=FAROLES.findIndex(([a,b])=>Math.abs(x-a)<32&&y>b-48&&y<b+30);if(i>=0)prender(i)}})
 }
 function memoria(aviso=''){
  const elegir=bien=>{
   if(!bien)return memoria('Aurora niega despacio. «No, eso lo diría yo. Él no».')
   datos().aurora=2;save();laguna()
  }
  RONDA.mostrar({titulo:'La libreta de Tomás',subtitulo:'La casa de Aurora',pintar:lamina(encendidos(5)),
   texto:aviso||'La libreta termina a media línea. «Maestra, me voy antes del acto porque en la casa hace falta quien pesque. No es que no quiera el diploma. Es que…». ¿Cómo terminaba?',
   acciones:[['«…usted enseña muy largo»',()=>elegir(false)],['«…me da pena que me vean llorar»',()=>elegir(true)],['«…los diplomas no se comen»',()=>elegir(false)]]})
 }
 const SECRETOS=[
  ['banca','escuela',true,'De noche, en la escuela, hay una banca que no quiere que la muevan.','Debajo de la banca, tallado a navaja: «A+T, primera promoción». Aurora se queda callada un buen rato.',['vela',2],60],
  ['medano','coro',false,'De día, en Coro, el viento destapa lo que la arena guarda.','Una botella con una receta de dulce de leche y una nota: «Para quien tenga paciencia».',['guayoyo',3],90],
  ['salto','canaima',false,'En Canaima, donde el agua no deja oír, alguien dejó algo seco.','Detrás de la cortina de agua, una piedra negra envuelta en hojas. Todavía está tibia.',['azabache',1],120]
 ]
 function secretos(){
  const p=datos(),van=p.secretos??=[]
  const texto=SECRETOS.map(q=>van.includes(q[0])?'✓ '+q[4]:'· '+q[3]).join('\n')
  RONDA.mostrar({titulo:'Lo que nadie anotó',subtitulo:van.length+' de '+SECRETOS.length+' secretos',texto,
   volver:epilogo})
 }
 // Se encuentra en su sitio, buscando con los pies.
 const escondido=k=>s.vencidos.includes('roraima')&&!datos().secretos?.includes(k)&&(k==='banca'?!!night():k!=='medano'||!night())
 function secreto(k){
  const q=SECRETOS.find(q=>q[0]===k),van=datos().secretos??=[]
  if(!van.includes(k)){van.push(k);const [id,n]=q[5];if(COMERCIO.OBJETOS[id])COMERCIO.dar(s,id,n);COMERCIO.ganar(s,q[6]);save();sound('win')}
  RONDA.mostrar({titulo:'Lo que nadie anotó',subtitulo:van.length+' de '+SECRETOS.length+' secretos',texto:q[4]+'\n+'+q[6]+' cacaos y '+(COMERCIO.OBJETOS[q[5][0]]?.n||q[5][0]).toLowerCase()+' ×'+q[5][1]+'.'})
 }
 // En la escuela Aurora solo cuenta dónde queda: el farol está a la orilla, en el camino del páramo (sitios.js).
 function lejana(){
  RONDA.mostrar({titulo:'La laguna de Aurora',subtitulo:LUGARES['ruta-paramo'].nombre,volver:epilogo,
   texto:datos().aurora===3?'«Tomás ya terminó su frase. El farol sigue prendido en la orilla, por si alguien llega de noche».':'«Mi primer farol lo encendí a la orilla de una laguna, en el camino del páramo, entre Mérida y Boconó. Ahí sigue. Vayan ustedes, que a mí todavía me duele».'})
 }
 function epilogo(){
  const p=datos(),activas=['saman','andes','caripe','amazonas','maracaibo'],jefes=['raices','aguilas','guacharo','autana','relampago']
  const acciones=[]
  if(aqui()==='escuela'&&(p.retos.length>=3||p.decisiones.caracas===0)&&!p.copa)acciones.push(['Torneo de la escuela',()=>reto('torneo')])
  acciones.push(['Campeonatos regionales · '+ganadas().length+'/'+SEDES.length,campeonatos],['La laguna de Aurora',lejana],['Secretos del camino',secretos])
  if(p.copa&&p.retos.length>=5)acciones.push(['Nueva Partida+ · conservar progresos',()=>RONDA.mostrar({titulo:'Otra vuelta al país',texto:'Vuelve a la escuela con tus niveles, criaturas, cacaos, mochila, armas, bicicleta, álbum, trajes, recetas y amistades. Las reliquias regresan a sus sitios. Se reinician la trama principal, los guardianes y los rivales. Se conserva la partida anterior en su espacio.',acciones:[['Comenzar en espacio libre',otraVuelta]],volver:epilogo})])
  RONDA.mostrar({titulo:'Aurora y los cinco ecos',texto:'«Me trajeron de vuelta. Ahora me toca acompañarlos. Busquemos las memorias que quedaron en las reliquias».\n'+activas.map((k,j)=>(p.retos.includes(jefes[j])?'✓ ':'· ')+LUGARES[k].nombre).join(' · ')+'\n'+(p.copa?'Copa escolar conseguida.':'El torneo de la escuela abre con tres ecos o el apoyo del club.'),acciones})
 }
 function reto(id){
  RONDA.salir()
  if(id==='torneo')start({k:'copa',nombre:'Selección escolar',reto:{equipo:[6,8,10],cacao:240}})
  else start({jefe:id})
  const f=s.fight;f.leyenda=id
  for(const r of f.foes){r.hp=r.max=Math.ceil(r.max*(id==='torneo'?1.35:1.2));r.nivel+=3;r.estados??={}}
  if(MANAS[id]){MANAS[id][1](f);f.log+=' '+MANAS[id][0];avisar(MANAS[id][0])}
  sync()
 }
 function victoria(id){
  const p=datos()
  if(id==='torneo')p.copa=true
  else if(id==='laguna')p.aurora=3
  else if(id.startsWith('sede:')){
   const k=id.slice(5),van=ganadas()
   if(!van.includes(k))van.push(k)
   if(van.length===5&&!p.campeon){p.campeon=true;COMERCIO.ganar(s,500);avisarLuego('Cinco copas. La escuela los cuelga en la pared. +500 cacaos.')}
   return
  }
  else if(!p.retos.includes(id))p.retos.push(id)
  COMERCIO.ganar(s,90);avisarLuego('Aurora guarda un recuerdo en el farol. +90 cacaos.')
 }
 function otraVuelta(){
  const n=[1,2,3].find(i=>!PARTIDAS.leer(i)&&PARTIDAS.clave()!==(i===1?'roraima.v1':'roraima.v1.'+i))
  if(!n)return RONDA.mostrar({titulo:'Nueva Partida+',texto:'Necesita un espacio libre para conservar esta partida.',volver:epilogo})
  if(!save())return
  const anterior=s,previo=PARTIDAS.numero(),nueva=fresh(s.lider)
  for(const k of ['traje','heroes','activos','team','reserve','modo','sinTiempo','suave','pandilla','cocina','fichas','cacao','bolsa','equipo','bici','album','paseante'])if(s[k]!==undefined)nueva[k]=JSON.parse(JSON.stringify(s[k]))
  nueva.pandilla??={vinculos:{},charlas:{},decisiones:{},pruebas:[],retos:[],vueltas:0}
  nueva.pandilla.retos=[];nueva.pandilla.copa=false;nueva.pandilla.sedes=[];nueva.pandilla.campeon=false;delete nueva.pandilla.aurora;nueva.pandilla.vueltas=(nueva.pandilla.vueltas||0)+1
  delete nueva.pandilla.practica
  // Quien ya va en el grupo no deja pendiente el encargo de buscarlo.
  for(const id of ['goyo','rosi','kaiy'])if(anterior.misiones?.[id]!==undefined)nueva.misiones[id]=anterior.misiones[id]
  // El reloj vuelve a empezar: caducan la sazón y las brigadas de la vuelta anterior.
  if(nueva.cocina)delete nueva.cocina.efecto
  if(nueva.paseante){nueva.paseante.brigadas=[];nueva.paseante.navidad=0;delete nueva.paseante.avisado;delete nueva.paseante.cobro;delete nueva.paseante.playa}
  for(const id of Object.keys(nueva.bolsa||{}))if(COMERCIO.OBJETOS[id]?.tipo==='llave')delete nueva.bolsa[id]
  let fotos=null
  try{fotos=localStorage.getItem(PARTIDAS.fotos())}catch{}
  PARTIDAS.elegir(n);s=nueva;restore();colocar('escuela')
  try{if(fotos)localStorage.setItem(PARTIDAS.fotos(),fotos)}catch{}
  if(!save()){s=anterior;PARTIDAS.elegir(previo);colocar(s.lugar,[s.x,s.y]);return}
  RONDA.cerrar();verEscena('partida')
 }
 return {lazos,escuela,victoria,fogata,epilogo,laguna,secreto,escondido,enLaguna:()=>datos().aurora??0,dilema,decidido:id=>datos().decisiones[id]!==undefined,sede,SEDES,ganadas,reto,ECOS:{saman:'raices',andes:'aguilas',caripe:'guacharo',amazonas:'autana',maracaibo:'relampago'},vencido:k=>datos().retos.includes(k)}
})()
