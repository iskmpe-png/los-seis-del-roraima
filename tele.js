'use strict'
// Fase 08 · Propuestas 21 y 22. Los televisores enseñan el canal según el reloj del juego; «El secreto de la hacienda»
// avanza un capítulo por jornada, la comentan en la calle y en el estudio de Caracas se le puede echar una mano.
const TELE=(()=>{
 const mio=()=>FASE8.de('tele')
 const NUEVO='#8fd0ff'
 // ───── El reloj. El juego cuenta 18 horas por jornada (9 de luz desde el amanecer y 9 de noche): 24 h, con el alba a las 6.
 const hora=(c=s.clock+RELOJ.fraccion())=>(6+(c%18)*4/3)%24
 const horaTexto=(h=hora())=>String(Math.floor(h)).padStart(2,'0')+':'+String(Math.floor(h%1*60/10)*10).padStart(2,'0')
 const PROGRAMAS=[
  {id:'buenosdias',de:7,n:'Buenos días, Venezuela',cara:'turista',quien:'Animadora Keila'},
  {id:'cocina',de:10,n:'La cocina de doña Mercedes',cara:'cocinera',quien:'Doña Mercedes'},
  {id:'noticiero',de:13,n:'El noticiero del país',cara:'ejecutiva',quien:'Narradora Ada'},
  {id:'dibujos',de:16,n:'Aventuras infantiles',cara:'nino',quien:'Pepe Tucán'},
  {id:'deportes',de:18,n:'Deportes al día',cara:'beisbolista',quien:'Comentarista Chalo'},
  {id:'novela',de:20,n:'La novela de la noche',cara:'f8-tele-leonor',quien:'El secreto de la hacienda'},
  {id:'espantos',de:23,n:'Cuentos de espantos',cara:'abuelo',quien:'Don Crispín'}
 ]
 // Antes de las 7 sigue lo último de la noche.
 const programaDe=(h=hora())=>[...PROGRAMAS].reverse().find(p=>h>=p.de)||PROGRAMAS.at(-1)
 const dia=()=>FASE8.jornada()

 // ───── La novela.
 const ACTOR={leonor:'Doña Leonor',aristides:'Don Arístides',mariana:'Mariana',rafael:'Rafael',narra:'Narrador',extra:'El mensajero'}
 const cap=(t,fondo,lineas,gancho,comentan)=>({t,fondo,lineas:lineas.map(l=>l.split('|')),gancho,comentan})
 const NOVELA=[
  cap('La carta del notario','hacienda',['narra|Hacienda La Ceiba. Doña Leonor manda a llamar al notario.','leonor|Escriba: La Ceiba queda para mis dos nietos.','mariana|¿Dos, abuela? Yo soy su única nieta.','leonor|Eso creía yo hasta anoche, mija.'],
   '¿Quién es el otro heredero?',['1:¿Vio la novela? ¡Dos nietos! Esa señora tenía su guardadito.','0:Yo digo que el otro nieto es el notario. Tiene la misma nariz.','3:Pobre muchacha. Acostarse única y amanecer repartida.']),
  cap('El peón del medio medallón','patio',['rafael|Busco trabajo, señora. Sé ordeñar, herrar y callarme.','mariana|¿Y ese medallón partido?','rafael|Lo traía puesto cuando me recogieron en el río.','leonor|Acérquese a la luz, muchacho…'],
   'A Doña Leonor se le cae la taza de las manos.',['1:¡Ese peón es! Con medio medallón no se anda por ahí de adorno.','4:¡Y la vieja botando la taza! Con lo cara que está la loza.','1:El muchacho está buen mozo. Lo digo por la historia, ¿oyó?']),
  cap('La oferta del vecino','hacienda',['aristides|Le compro La Ceiba con vacas, ceiba y fantasmas.','leonor|Antes se la regalo al río, Arístides.','aristides|El río no le escribía cartas como las que yo guardo.','mariana|¿Cartas? ¿Qué cartas, abuela?'],
   'Don Arístides saca una carta vieja con la letra de Doña Leonor.',['4:Ese Don Arístides es más malo que el hambre.','1:Aquí hubo noviazgo. Se lo firmo donde quiera.','0:Si a mí me sacan una carta vieja, niego hasta la letra.']),
  cap('Las dos mitades','patio',['mariana|Mi mamá me dejó esto. Es medio medallón.','rafael|Acérquelo… casi encaja.','aristides|¡Buenas tardes! ¿Interrumpo una cosa de familia?','leonor|Usted interrumpe desde mil novecientos.'],
   'Cuando voltean, el medallón de Mariana ha desaparecido.',['3:¡Se perdió el medallón! Yo no dormí.','0:Fue el gato. En las novelas nadie sospecha del gato.','4:¡Fue el viejo! Lo vi meterse la mano en el liquiliqui.']),
  cap('El joropo de la cosecha','noche',['narra|La hacienda celebra la cosecha con arpa, cuatro y maracas.','aristides|¿Todavía baila, Leonor? ¿O ya solo manda?','leonor|Bailo. Y mando mientras bailo.','mariana|Abuela… tiene los ojos aguados.'],
   'Un grito en el corredor: ¡Se quema el archivo de la casa!',['1:¡Bailaron! Yo sabía. Esos dos se quisieron.','3:¿Y el archivo? Uno bailando y los papeles cogiendo candela.','1:Qué joropo tan bueno. Hasta me paré a zapatear en la sala.']),
  cap('El baúl entre el humo','hacienda',['narra|Rafael sale del humo con el baúl de la familia al hombro.','rafael|Pesa como un remordimiento.','leonor|Ábralo. Ya no me quedan fuerzas para esconder.','mariana|Es una partida de nacimiento… rota por la mitad.'],
   'En la mitad que queda se lee: «varón, nacido la misma noche que Mariana».',['1:¡Gemelos! Se lo dije a mi marido y él dormido.','0:Ese muchacho se ganó la herencia solo por cargar el baúl.','3:La misma noche… Ay, no. Ya estoy llorando.']),
  cap('La acusación','patio',['mariana|Usted vino por la tierra. No me mire así.','rafael|Vine por trabajo. La familia me la encontré.','mariana|Pues váyase por donde vino.','rafael|Por el río, entonces. Él sí me recibió.'],
   'Doña Leonor grita desde el balcón: «¡No lo dejen irse, es tu hermano!».',['4:¡Muchacha grosera! Con su propio hermano.','3:Si ese muchacho se va por el río, boto el televisor.','1:¡Por fin lo dijo la vieja! Siete capítulos tragando saliva.']),
  cap('Hermanos','noche',['mariana|Perdóneme. Uno no sabe querer lo que no conoce.','rafael|Tenga. Lo encontré en el comedero de las gallinas: su mitad.','mariana|Ahora sí encaja. Entera.','aristides|Muy bonito. El testamento vale si aparece antes del domingo.'],
   '¿Dónde escondió alguien el testamento firmado?',['1:¡En el comedero! Las gallinas sabían todo.','1:Lloré con el medallón. No le diga a nadie.','4:¿Antes del domingo? Ese viejo sabe dónde está el papel.']),
  cap('La capilla','hacienda',['narra|Los hermanos revisan la capilla vieja, piedra por piedra.','rafael|Aquí suena hueco.','mariana|Alguien movió esta loza. Hay huellas de bota fina.','aristides|Busquen, busquen. Yo les alumbro.'],
   'Detrás de la loza hay un nicho… y está vacío.',['3:¡Vacío! Casi tiro la arepa.','0:Las botas finas son del viejo. Aquí el único que se lustra es él.','1:Que alguien le quite la linterna a ese señor.']),
  cap('El secreto de la hacienda','noche',['aristides|Lo saqué hace cuarenta años, Leonor. Para que no la obligaran a vender.','leonor|¿Y me dejó creerlo ladrón toda la vida?','aristides|Era la única forma de que me siguiera hablando.','mariana|La Ceiba es de los dos. Y el café, de todos.'],
   'Fin. Doña Leonor y Don Arístides se sientan bajo la ceiba, sin hablar.',['1:¡Era bueno! El viejo malo era bueno. Ya no sé ni en quién confiar.','1:Terminó preciosa. ¿Y ahora qué veo yo de noche?','3:Cuarenta años callado… Voy a llamar a alguien que me debe una carta.'])
 ]
 const ULTIMO=NOVELA.length
 // Lo que cambia en el capítulo siguiente según cómo salió la ayuda en el estudio. [línea bien, línea mal, vecino bien, vecino mal]
 const CAMBIO={
  guion:[['mariana','Encontré las cartas en orden: la última dice «no vendas».'],['aristides','Abuela, me caso con la vaca. …¿Quién barajó este guion?'],'1:Anoche salió una carta que amarraba todo. ¡Qué bien escrita!','1:¿Oyó al viejo pidiendo matrimonio a una vaca? El libreto venía revuelto.'],
  continuidad:[['narra','La taza, el sombrero y el retrato siguen donde los dejaron.'],['narra','El sombrero cambia de cabeza tres veces en una sola escena.'],'0:No le pillé ni un fallo al capítulo. Y mire que yo busco.','1:¡El sombrero brincando de cabeza en cabeza! Lo vio el país.'],
  apuntador:[['rafael','Una casa no se hereda, señora: se barre, se cuida y se vuelve.'],['rafael','Una casa no se hereda, señora: se… se alquila los domingos.'],'1:Qué frase la del peón. La anoté en la libreta del fiado.','1:«Se alquila los domingos». Me reí hasta que me dio hipo.'],
  reemplazo:[['extra','Traigo carta del río, señora. Y no trae estampilla.'],['extra','Traigo carta del… ¡uy! La alfombra.'],'1:Salió un mensajero nuevo. Se parece muchísimo a usted, ¿sabe?','1:El mensajero nuevo se fue de boca. ¿No era usted, por casualidad?']
 }
 // Cuántos capítulos se han emitido: uno por jornada, a las ocho de la noche, desde que el grupo llegó.
 function emitidos(){
  const q=mio();if(q.inicio<0)q.inicio=dia()
  const h=hora();return Math.max(0,Math.min(ULTIMO,dia()-q.inicio+(h>=20||h<6?1:0)))
 }
 const cambioDe=n=>mio().cambios[n]
 function lineasDe(n){
  const c=NOVELA[n-1],r=c.lineas.slice(),q=cambioDe(n)
  if(q)r.splice(2,0,CAMBIO[q.m][q.ok?0:1])
  return r
 }
 // Lo que dicen en la calle del capítulo que vaya.
 function comentario(i=0){
  const n=emitidos();if(!n)return null
  const q=cambioDe(n)
  if(q&&i%2===0)return CAMBIO[q.m][q.ok?2:3]
  return NOVELA[n-1].comentan[i%3]
 }
 const resumenTelefono=()=>{const n=emitidos();return n?'Anoche salió el '+n+': «'+NOVELA[n-1].t+'». Venga por el estudio, que andan cortos de manos.':'La novela estrena esta noche. Venga por el estudio, que andan cortos de manos.'}

 // ───── La programación: cambia cada jornada y algunos programas dan datos ciertos.
 const elige=(l,sal=0)=>l[(dia()+sal)%l.length]
 const RECETAS=[['la arepa rellena','escuela','harina, pollo y aguacate'],['la cachapa','saman','maíz tierno y queso de mano'],['la pisca','andes','papa, cilantro y huevo'],['el patacón','maracaibo','plátano, carne y repollo'],['el pescado frito','costa','pescado fresco, limón y plátano'],['el chivo en coco','coro','chivo, coco y ají'],['la hallaca','caracas','masa, guiso y hojas']]
 function espantosSueltos(){
  return Object.values(LUGARES).filter(l=>l.espanto&&!s.calmados.includes(l.espanto)).map(l=>[espantos[l.espanto][0],l.nombre])
 }
 function contenido(id=programaDe().id){
  const clima=weather[sky()].toLowerCase()
  if(id==='buenosdias'){
   const f=fiestasDe(mes())
   return [elige(['1:¡Buenos días, Venezuela! Café colado y la cobija a un lado.','1:¡Arriba, arriba! El que madruga consigue pan caliente.','1:¡Buenos días! Hoy amanecimos con ganas y sin azúcar.']),
    '0:El cielo de hoy por aquí: '+clima+'.',f.length?'1:Este mes hay fiesta: '+(f[0].n||f[0].nombre||'en la plaza')+'.':elige(['0:Consejo del día: la totuma se lava, no se guarda sucia.','0:Saludos a la señora de la esquina, que nos ve sin volumen.','0:Si va a salir, lleve agua. Y avise, que se preocupan.'],1),
    emitidos()?'0:Anoche en la novela: «'+NOVELA[emitidos()-1].t+'». ¡Qué capítulo!':'1:Esta noche estrena «El secreto de la hacienda». A las ocho.']
  }
  if(id==='cocina'){
   const [plato,lugar,ing]=elige(RECETAS)
   return ['1:¡Hola, mis muchachos! Hoy hacemos '+plato+'.','0:Se necesita '+ing+'. Y paciencia, que no se vende.',
    '0:Esa receta se aprende de verdad en '+LUGARES[lugar].nombre+', donde nació.',elige(['1:Truco: pruebe antes de salar. Y después también, que sabroso es.','0:Si se le quema, raspe y diga que es «tostadito».','1:Saludos a mi comadre, que todavía me debe una olla.'],2)]
  }
  if(id==='noticiero'){
   const n=VIAJES.noticias().slice(0,2).map(t=>'0:'+t),sec=FASE8.secretos(plano()).length
   return ['0:Muy buenas tardes. Estas son las noticias del país.',...n,sec?'0:Fuentes cercanas aseguran que en esta misma casa hay algo sin revisar.':'0:'+TRASTOS.pistaCofre('tele'+dia())]
  }
  if(id==='dibujos'){
   return ['1:¡Soy Pepe Tucán! ¿Listos para explorar, amiguitos?',elige(['1:Hoy el Tucán cruza el río en una concha de coco.','1:Hoy el Tucán busca la media perdida de un tepuy.','1:Hoy el Tucán aprende a bailar trompo sin marearse.']),
    '1:Mapa del tesoro, atención. '+TRASTOS.pistaCofre('tucan'+dia()).replace('Pista: ',''),elige(['0:Y recuerden: el guaral del trompo se enrolla apretadito.','0:Antes de salir a buscar, pidan permiso en casa.','0:El papagayo se vuela con viento, no con regaños.'],1)]
  }
  if(id==='deportes'){
   const eq=LIGA.EQUIPOS.map(e=>e.n),a=elige(eq),b=eq[(eq.indexOf(a)+1+dia()%4)%8]
   const liga=typeof LIGA!=='undefined'&&LIGA.tele?LIGA.tele():null
   const copa=s.vencidos.includes('roraima')?PANDILLA.SEDES.find(([id])=>!PANDILLA.ganadas().includes(id)):null
   return ['1:¡Se va, se va, se va! Buenas noches, fanaticada.',...liga?[liga]:['0:'+a+' '+(2+dia()%6)+', '+b+' '+(dia()*3%5)+'. Se definió en el noveno.'],
    copa?'0:Se anota gente para la '+copa[2]+' en '+LUGARES[copa[1]].nombre+'.':'0:El mánager pide calma. Y un catcher que no se duerma.',
    elige(['1:El vendedor de tostones fue declarado jugador más valioso.','1:Un espontáneo corrió el campo en chancletas. Llegó a segunda.','0:Mañana juegan de nuevo, si la grama aguanta.'],2)]
  }
  if(id==='espantos'){
   const l=espantosSueltos(),e=l.length?l[dia()%l.length]:null
   return ['3:Apaguen un bombillo… y arrímense, que esto se cuenta bajito.',elige(['3:Mi compadre volvía del baile cuando oyó el silbido… lejos. Muy lejos.','3:La ventana se abrió sola tres veces. A la cuarta, mi abuela le sirvió café.','3:En el paso del río una candela caminaba contra el viento.']),
    e?'3:Y no es cuento: en '+e[1]+' dicen que de noche anda '+e[0]+'.':'1:Este año ni un espanto suelto. Alguien los dejó mansos, y yo sin material.',
    '0:Si lo oye cerca, está lejos. Si lo oye lejos… no voltee.']
  }
  const n=emitidos()
  return n?['1:«El secreto de la hacienda». Capítulo '+n+': «'+NOVELA[n-1].t+'».','0:'+NOVELA[n-1].gancho]:['1:«El secreto de la hacienda» estrena hoy a las ocho.','0:Herencias, hermanos que no se conocen y un vecino de mucho cuidado.']
 }

 // ───── La pantalla grande.
 const limpia=t=>t.replace(/^\d:/,'').replace(/\|\d:/g,' ')
 const LAMINA={buenosdias:'plato',cocina:'cocina',noticiero:'noticiero',dibujos:'dibujos',deportes:'deportes',novela:'hacienda',espantos:'espantos'}
 const lamina=f=>'f8-tele-lamina-'+f
 const EN_LA_NOVELA=['f8-tele-leonor','f8-tele-aristides','f8-tele-mariana','f8-tele-rafael']
 const idActor=a=>a==='extra'?s.lider:a==='narra'?null:'f8-tele-'+a
 // Primer plano de televisión: el busto del reparto a 2×, moviendo la boca si le toca hablar.
 function busto(c,id,x,y,gesto=0,habla=false){
  urge('cara-'+id,'habla-'+id)
  const t=motion.matches?0:Math.floor(now()/170)%4,h=ART['habla-'+id],fila=habla?[0,1,2,1][t]:0
  if(fila&&h)spr(c,h,gesto*96,fila*96,96,96,Math.round(x),Math.round(y),2)
  else FASE8.lapiz.busto(c,id,Math.round(x),Math.round(y),gesto,2)
 }
 const figura=(c,id,x,y,dir=0,anda=false)=>FASE8.lapiz.figura(c,id,x,y,dir,anda,2)
 // Cada programa con su escena y su movimiento.
 function escena(c,id,paso=0,habla=null){
  const B=FASE8.lapiz.caja,t=motion.matches?0:now(),fondo=id==='novela'?habla?.fondo||'hacienda':LAMINA[id]
  urge(lamina(fondo))
  if(!FASE8.lapiz.lamina(c,lamina(fondo)))return
  const sube=(i,v=260)=>motion.matches?0:Math.round(Math.sin(t/v+i*2))*2
  if(id==='buenosdias'){
   busto(c,'turista',112,152+sube(0),1,true);busto(c,'musico',336,152+sube(1,320),1)
   urge(lamina('plato-mesa'));const m=ART[lamina('plato-mesa')];if(m)c.drawImage(m,0,0,640,416)
  }else if(id==='cocina'){
   busto(c,'cocinera',224+(motion.matches?0:Math.round(Math.sin(t/900)*24)*2),122,paso===3?1:0,true)
   urge(lamina('cocina-mesa'));const m=ART[lamina('cocina-mesa')];if(m)c.drawImage(m,0,0,640,416)
   for(let i=0;i<6;i++){c.globalAlpha=.6;B(c,470+Math.sin(t/200+i)*9,270-((t/30+i*17)%80),8,8,'#ffffff');c.globalAlpha=1}
  }else if(id==='noticiero'){
   busto(c,'ejecutiva',224,150,0,true)
   urge(lamina('noticiero-mesa'));const m=ART[lamina('noticiero-mesa')];if(m)c.drawImage(m,0,0,640,416)
   const cinta='ÚLTIMA HORA · '+VIAJES.noticias().slice(0,3).join(' · ').toUpperCase()+'  ·  '
   FASE8.lapiz.letra(c,cinta,640-((t/14)%(cinta.length*10+640)),390,{tam:16,max:cinta.length*10,borde:null})
  }else if(id==='dibujos'){
   for(let i=0;i<4;i++){const nx=((i*190-t/30)%760+760)%760-60;B(c,nx,70+i*24,54,14,'#ffffff');B(c,nx+14,62+i*24,26,10,'#ffffff')}
   const x=motion.matches?270:((t/11)%760)-120,y=110+Math.sin(t/260)*26
   urge('f8-tele');const im=ART['f8-tele'];if(im)spr(c,im,Math.floor(t/150)%2*64,64,64,64,Math.round(x),Math.round(y),2)
   figura(c,'nino',150+((t/40)%80),380+sube(2,180),2,true);figura(c,'nina',470-((t/55)%80),384+sube(1,200),1,true)
  }else if(id==='deportes'){
   figura(c,'beisbolista',300,330,2);figura(c,'turista',516,334+sube(1),1)
   const u=motion.matches?.4:(t%1900)/1900;B(c,322+u*190,268-Math.sin(u*3.14)*150,8,8,'#fff8ec')
   busto(c,'beisbolista',26,212,1,true)
  }else if(id==='espantos'){
   c.globalAlpha=motion.matches?.16:.12+.08*Math.sin(t/190);oval(c,330,340,160,60,'#ffb14a');c.globalAlpha=1
   busto(c,'abuelo',70,190,0,true);figura(c,'nina',450,372,1);figura(c,'nino',540,366,1)
   if(motion.matches||Math.floor(t/2600)%3===0){B(c,520,126,8,4,'#ffe066');B(c,542,126,8,4,'#ffe066')}
  }else{
   const quien=habla?.quien
   if(!habla){['leonor','aristides','rafael','mariana'].forEach((a,i)=>busto(c,'f8-tele-'+a,4+i*146,190+(i%2)*8,0));return}
   if(quien&&quien!=='narra'){
    const otro=habla.reparto.slice(0,paso+1).reverse().find(a=>a!==quien&&a!=='narra')||habla.reparto.find(a=>a!==quien&&a!=='narra')
    if(otro){c.globalAlpha=.99;busto(c,idActor(otro),372,176,0);c.globalAlpha=1}
    busto(c,idActor(quien),96,160+sube(0,200),/¿|!/.test(habla.dice||'')?2:0,true)
   }else [...new Set(habla.reparto)].filter(a=>a!=='narra').slice(0,3).forEach((a,i)=>figura(c,idActor(a),200+i*120,372,i===0?2:i===2?1:0))
  }
 }
 function marco(c,titulo){
  const B=FASE8.lapiz.caja
  B(c,0,0,640,14,'#21192b');B(c,0,402,640,14,'#21192b');B(c,0,0,14,416,'#21192b');B(c,626,0,14,416,'#21192b')
  B(c,4,4,632,4,'#4a4058');B(c,4,408,632,4,'#4a4058')
  FASE8.lapiz.letra(c,titulo,28,38,{tam:18,max:430})
  FASE8.lapiz.letra(c,'CANAL 8 · '+horaTexto(),612,38,{tam:14,lado:'right',color:'#ffd86a'})
 }
 let vista=null
 function ver(paso=0){
  const q=mio(),p=programaDe(),lineas=contenido(p.id),i=Math.min(paso,lineas.length-1),n=emitidos()
  q.visto[p.id]=1;vista={p:p.id}
  if(!q.encendidos)q.encendidos=1
  urge(lamina(LAMINA[p.id]),'anda-'+p.cara,...p.id==='novela'?EN_LA_NOVELA.map(a=>'anda-'+a):[])
  if(p.id==='noticiero')urge(lamina('noticiero-mesa'))
  const acciones=[]
  if(i<lineas.length-1)acciones.push(['Seguir mirando',()=>ver(i+1)])
  if(p.id==='novela'&&n)acciones.push([q.vistos.includes(n)?'Repetir el capítulo':'Ver el capítulo '+n,()=>capitulo(n)])
  if(n>1||p.id!=='novela'&&n)acciones.push(['Capítulos de la novela',archivo])
  acciones.push(['Apagar',()=>RONDA.salir()])
  RONDA.mostrar({titulo:p.n,subtitulo:p.quien+' · '+horaTexto(),volver:null,texto:limpia(lineas[i]),
   pintar:c=>{escena(c,p.id,i);marco(c,p.n)},acciones,
   tecla(k){if((k==='e'||k==='arrowright')&&i<lineas.length-1){ver(i+1);return true}return false}})
 }
 function archivo(){
  const n=emitidos()
  RONDA.mostrar({titulo:'El secreto de la hacienda',subtitulo:'Capítulos que ya salieron',volver:null,texto:'Si se le pasó alguno, el canal lo repite a cualquier hora.',
   pintar:c=>{escena(c,'novela');marco(c,'Repeticiones')},
   acciones:[...Array.from({length:n},(_,i)=>[(i+1)+'. '+NOVELA[i].t+(mio().vistos.includes(i+1)?' ✓':''),()=>capitulo(i+1)]),['Apagar',()=>RONDA.salir()]]})
 }
 function capitulo(n,i=0){
  const c0=NOVELA[n-1],lineas=lineasDe(n),fin=i>=lineas.length,q=mio()
  const [quien,dice]=fin?['narra',c0.gancho]:lineas[i]
  urge(lamina(c0.fondo),...[...new Set(lineas.map(l=>idActor(l[0])).filter(Boolean))].map(a=>'anda-'+a))
  if(fin&&!q.vistos.includes(n)){q.vistos.push(n);sound('win')}
  const habla={fondo:c0.fondo,quien,dice,reparto:lineas.map(l=>l[0])}
  const sigue=()=>capitulo(n,i+1)
  RONDA.mostrar({titulo:'Capítulo '+n+' · '+c0.t,subtitulo:fin?(n===ULTIMO?'Gran final':'Continuará…'):ACTOR[quien],volver:null,texto:fin?c0.gancho:(quien==='narra'?'':'«')+dice+(quien==='narra'?'':'»'),
   pintar:c=>{escena(c,'novela',i,habla);marco(c,fin?(n===ULTIMO?'FIN':'CONTINUARÁ…'):'El secreto de la hacienda')},
   acciones:[...fin?[]:[['Siguiente',sigue]],[fin?'Apagar':'Dejarlo aquí',()=>RONDA.salir()]],
   tecla(k){if((k==='e'||k==='arrowright'||k==='arrowdown')&&!fin){sigue();return true}return false},
   tocar:fin?undefined:sigue})
 }

 // ───── Los televisores: el dibujado en las casas y el del mostrador de posadas, areperas y vestíbulos.
 const HOSPEDA=/^int-(posada|arepera)/
 function televisores(l){
  if(l.tipo!=='interior'||!l.muebles)return []
  const r=l.muebles.filter(m=>m[0]==='televisor').map(m=>({x:m[1],y:m[2],w:2,sx:m[1]*32+10,sy:m[2]*32-20}))
  if(HOSPEDA.test(l.id)){
   const m=l.muebles.find(m=>m[0]==='mostrador')
   if(m){const lejos=x=>Math.min(9,...(l.gente||[]).map(g=>Math.abs(g.x-x)))
    const x=lejos(m[1]+m[3]-1)>=lejos(m[1]+1)?m[1]+m[3]-1:m[1]+1
    r.push({x,y:m[2],w:1,sx:x*32-5,sy:m[2]*32-34,propio:true})}
  }
  return r
 }
 // La pantalla chiquita de la sala: la misma escena encogida y con algo que se mueve.
 function mini(c,x,y){
  const p=programaDe(),B=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x+a),Math.round(y+b),w,h)}
  const fondo=lamina(LAMINA[p.id]),im=ART[fondo];if(!im)urge(fondo)
  if(im)c.drawImage(im,0,0,640,416,x,y,42,25);else B(0,0,42,25,'#3a6ab0')
  const t=motion.matches?0:now(),v=Math.floor(t/300)%2,n=dia()%3
  const mono=(a,piel,ropa,salta=0)=>{B(a,9-salta,6,6,'#21192b');B(a+1,10-salta,4,4,piel);B(a,15-salta,6,8,ropa)}
  if(p.id==='novela'){mono(9,'#c88a62','#5a3a88',v);mono(26,'#a86a48','#c8443c',1-v);B(19,6,3,3,'#ff6a8a')}
  else if(p.id==='cocina'){mono(16,'#a86a48','#fff8ec');B(27,17,9,5,'#3a3448');B(29+v*2,11-v*2,3,3,'#ffffff')}
  else if(p.id==='noticiero'){mono(17,'#c88a62','#3a5a88',0);B(0,19,42,6,'#8a2f3c');for(let i=0;i<6;i++)B((i*9-t/60%9+42)%42,21,5,2,'#fff3d4')}
  else if(p.id==='dibujos'){const a=(t/50+n*9)%48-8;B(a,8+v*2,9,7,'#21192b');B(a+1,9+v*2,6,5,'#2a2438');B(a+6,10+v*2,6,3,'#ffb030')}
  else if(p.id==='deportes'){mono(6,'#a86a48','#f4f4f8',0);const u=(t%1400)/1400;B(12+u*26,14-Math.sin(u*3.14)*11,3,3,'#ffffff')}
  else if(p.id==='espantos'){mono(8,'#c88a62','#4a4458',0);if(motion.matches||Math.floor(t/1100)%2){B(30,10,3,2,'#ffe066');B(36,10,3,2,'#ffe066')}}
  else{mono(12,'#c88a62','#e8b03c',v);mono(25,'#a86a48','#3a8a5a',0)}
  c.globalAlpha=.25;B(0,(t/40)%25,42,2,'#ffffff');c.globalAlpha=1
  B(2,2,3,8,'#ffffff55')
 }

 // ───── El estudio y lo que se puede hacer en el rodaje.
 const ESTUDIO='f8-tele-estudio'
 const GENTE=[
  {k:'director',x:10,y:8,id:'f8-tele-director',nombre:'Director Armando'},
  {k:'leonor',x:4,y:6,id:'f8-tele-leonor',nombre:'Yolanda Paredes'},
  {k:'aristides',x:8,y:5,id:'f8-tele-aristides',nombre:'Gilberto Mujica'},
  {k:'mariana',x:13,y:9,id:'f8-tele-mariana',nombre:'Daniela Ríos'},
  {k:'rafael',x:16,y:5,id:'f8-tele-rafael',nombre:'Kelvin Ojeda'}
 ]
 const HOJAS=[[2,8,'Debajo del sofá del decorado'],[11,4,'Detrás de la cámara'],[17,4,'En el tocador']]
 const QUIEN={director:'guion',mariana:'continuidad',rafael:'apuntador',aristides:'reemplazo'}
 const siguiente=()=>emitidos()+1
 const libre=()=>siguiente()<=ULTIMO&&!cambioDe(siguiente())
 function resultado(m,ok,voz,id,nombre){
  const q=mio(),n=siguiente()
  q.cambios[n]={m,ok};q.ayudas++;q.hojas=[]
  if(ok){COMERCIO.ganar(s,25);sound('win')}else sound('loss')
  RONDA.abierto()&&RONDA.salir()
  say(voz+'|0:Eso sale así en el capítulo '+n+'.'+(ok?'|1:Tome, de la caja chica: veinticinco cacaos.':''),id,nombre)
 }
 const PRESENTA={
  leonor:['1:Ay, mi vida, ¿un caramelo de coco? Los hago yo.','0:En la tele soy Doña Leonor y no perdono una. Aquí tejo escarpines entre escena y escena.'],
  aristides:['3:Perdón… ¿me estaba mirando? Es que me da pena.','0:Hago de Don Arístides, el malo. Ayer lloré porque pisé sin querer una mariposa.'],
  mariana:['1:¡Epa! Un momentico, que le estoy apretando un tornillo a la cámara.','0:Mariana se desmaya cada tres capítulos. Yo arreglo motos y no me desmayo ni con hambre.'],
  rafael:['1:¿Me ve bien el copete? Es el lado bueno.','0:Rafael es un peón humilde. Yo tardo una hora en despeinarme como humilde.'],
  director:['4:¡Silencio en el estudio! …Ah, visita. Pasen, pasen.','0:Aquí se graba de día lo que el país llora de noche.']
 }
 function habla(v){
  const k=v.g.f8;if(!k?.startsWith('tele:'))return false
  const a=k.slice(5),q=mio(),intro=PRESENTA[a][q.conocidos.includes(a)?1:0]
  if(!q.conocidos.includes(a))q.conocidos.push(a)
  const oficio=QUIEN[a]
  say(intro+(oficio&&!libre()?'|0:Por hoy está todo grabado. Vuelva cuando salga el capítulo nuevo.':''),v.g.id,v.g.nombre,v)
  if(oficio&&libre())dialogue.luego=()=>MENISIONES[oficio](v)
  return true
 }
 const encargo=(v,texto,si)=>MENU.abrir(texto,[{n:'Sí, cuente conmigo',f:si},{n:'Ahora no'}])
 const ORDEN=['Leonor: «¿Quién dejó esta carta sobre la mesa?»','Rafael: «Yo, señora. Venía con el río.»','Mariana: «Ábrala usted, abuela.»','Leonor: «Traigan los lentes… y una silla.»']
 function guion(v){
  const q=mio()
  if(q.hojas.length<3){
   if(q.buscando!==siguiente())return encargo(v,'¿Busca las hojas del guion?',()=>{q.buscando=siguiente();q.hojas=[];say('3:Tres hojas sueltas, en algún rincón del estudio. ¡Sin ellas no hay capítulo!',v.g.id,v.g.nombre,v)})
   return say('3:Van '+q.hojas.length+' de 3. Busque en el decorado, por la cámara y en el tocador.',v.g.id,v.g.nombre,v)
  }
  ordenar([])
 }
 const BARAJA=[2,0,3,1]
 function ordenar(puesto){
  if(puesto.length===4){const ok=puesto.every((n,i)=>n===i);return resultado('guion',ok,ok?'1:¡Perfecto! Pregunta, río, carta y silla. Así se escribe.':'3:Así no… pero la luz se va. ¡Se graba como está!','f8-tele-director','Director Armando')}
  RONDA.mostrar({titulo:'El guion perdido',subtitulo:'Toque las frases en el orden de la escena · '+(puesto.length+1)+' de 4',volver:null,
   texto:'Alguien deja una carta. Preguntan quién, responde quien la trajo, se pide abrirla y al final la abuela se prepara.\n\n'+puesto.map((n,i)=>(i+1)+'. '+ORDEN[n]).join('\n'),
   pintar:c=>{escena(c,'novela',0,{fondo:'hacienda',quien:null,reparto:['narra']});const B=FASE8.lapiz.caja
    for(let i=0;i<4;i++){const x=70+i*135,y=150+i%2*26;B(c,x-2,y-2,112,142,'#21192b');B(c,x,y,108,138,i<puesto.length?'#fff8e8':'#c8b898');for(let j=0;j<7;j++)B(c,x+10,y+28+j*14,i<puesto.length?88-(j*17+i*11)%30:40,4,'#8a7a68');FASE8.lapiz.letra(c,String(i+1),x+54,y+20,{lado:'center',color:'#8a2f3c',borde:null})}},
   acciones:[...BARAJA.filter(n=>!puesto.includes(n)).map(n=>[ORDEN[n],()=>ordenar([...puesto,n])]),['Dejarlo para luego',()=>RONDA.salir()]]})
 }
 const COSAS=['La taza','El sombrero','El retrato','La vela','El florero','El reloj']
 const cambiados=n=>{const a=FASE8.azar('cont'+n,6),r=[a,(a+2)%6,(a+3+FASE8.azar('c2'+n,2)*2)%6];return [...new Set(r)].length===3?r:[a,(a+2)%6,(a+4)%6]}
 function toma(c,malos,titulo){
  const B=FASE8.lapiz.caja;urge(lamina('hacienda'));FASE8.lapiz.lamina(c,lamina('hacienda'))
  B(c,40,278,560,14,'#21192b');B(c,42,280,556,10,'#a8683c')
  const d=i=>malos.includes(i)
  // Cada objeto, como se dejó o como apareció.
  const x=[80,170,262,356,450,540]
  const caja=(a,b,w,h,col)=>{B(c,a-2,b-2,w+4,h+4,'#21192b');B(c,a,b,w,h,col)}
  caja(x[0]-14+(d(0)?28:0),252,26,26,'#f4f0e8');caja(x[0]+12+(d(0)?28:-0)-(d(0)?36:0),258,8,12,'#f4f0e8')
  if(d(1)){caja(x[1]-18,250,36,28,'#3a2a20');caja(x[1]-28,270,56,8,'#3a2a20')}else{caja(x[1]-16,256,32,22,'#d8b070');caja(x[1]-30,270,60,8,'#d8b070')}
  caja(x[2]-26,210,52,64,'#c8922c');caja(x[2]-20,216,40,52,'#e8d8b8');caja(x[2]-10,226,20,18,'#c88a62');caja(x[2]-14,246,28,22,'#3a5a88');if(d(2)){caja(x[2]-12,240,24,5,'#4a3440')}
  caja(x[3]-6,232,12,46,'#f4ecd8');if(!d(3))caja(x[3]-5,218,10,12,'#ffb030');else caja(x[3]-1,226,2,5,'#21192b')
  caja(x[4]-14,246,28,32,'#3a76a0');for(const [a,col] of [[-12,'#e8584f'],[0,'#ffd23e'],[12,d(4)?'#c08aff':'#ff8ab8']])caja(x[4]+a-5,222,10,10,col)
  caja(x[5]-24,226,48,52,'#8a5a3a');caja(x[5]-16,234,32,32,'#fff6e0');B(c,x[5]-1,238,3,14,'#21192b');B(c,x[5]-(d(5)?14:0),250,15,3,'#21192b')
  x.forEach((a,i)=>FASE8.lapiz.letra(c,COSAS[i].split(' ')[1],a,312,{lado:'center',tam:13,max:86}))
  marco(c,titulo)
 }
 function continuidad(v){
  const n=siguiente()
  RONDA.mostrar({titulo:'Continuidad',subtitulo:'Toma 1 · Mírela bien',volver:null,texto:'Daniela: «Así quedó antes del almuerzo. Fíjese en todo, que después nadie se acuerda».',
   pintar:c=>toma(c,[],'TOMA 1'),acciones:[['Ya la tengo',()=>revisar(n,[])],['Dejarlo para luego',()=>RONDA.salir()]]})
 }
 function revisar(n,marcadas){
  const malos=cambiados(n)
  if(marcadas.length===3){const ok=marcadas.every(i=>malos.includes(i));return resultado('continuidad',ok,ok?'1:¡Qué ojo! Las tres. Usted debería cobrar por mirar.':'3:Se nos escapó algo. El público sí lo va a ver, se lo juro.','f8-tele-mariana','Daniela Ríos')}
  RONDA.mostrar({titulo:'Continuidad',subtitulo:'Toma 2 · Señale las tres cosas que cambiaron ('+marcadas.length+' de 3)',volver:null,texto:marcadas.length?'Señaladas: '+marcadas.map(i=>COSAS[i]).join(', ')+'.':'Después del almuerzo alguien movió tres cosas.',
   pintar:c=>{toma(c,malos,'TOMA 2');for(const i of marcadas){const x=[80,170,262,356,450,540][i];FASE8.lapiz.caja(c,x-30,322,60,6,'#ffd86a')}},
   tocar(x,y){const i=[80,170,262,356,450,540].findIndex(a=>Math.abs(a-x)<44);if(i>=0&&y>190&&y<340&&!marcadas.includes(i)){sound('menu');revisar(n,[...marcadas,i])}},
   acciones:[...COSAS.map((t,i)=>[t,()=>revisar(n,[...marcadas,i]),marcadas.includes(i)]),['Dejarlo para luego',()=>RONDA.salir()]]})
 }
 const LIBRETO=[['«Yo no vine a quitarle nada a nadie…»','«…vine a ganarme el plato.»',['«…vine a ganarme el plato.»','«…vine a comerme el plato.»','«…vine a buscar mi mula.»']],
  ['«El río me dejó en la orilla…»','«…y la orilla fue mi mamá.»',['«…y la orilla estaba fría.»','«…y la orilla fue mi mamá.»','«…y me fui caminando.»']],
  ['«Si esta casa me quiere…»','«…que me abra la puerta.»',['«…que me mande un café.»','«…que me pague el pasaje.»','«…que me abra la puerta.»']]]
 function apuntador(v){
  RONDA.mostrar({titulo:'Apuntador',subtitulo:'Repase el libreto de Kelvin',volver:null,texto:LIBRETO.map(([a,b],i)=>(i+1)+'. '+a+' '+b).join('\n'),
   pintar:c=>{escena(c,'novela',0,{fondo:'patio',quien:'rafael',reparto:['rafael']});marco(c,'ENSAYO')},
   acciones:[['¡Acción! (ya no se mira el papel)',()=>soplar(0,0)],['Dejarlo para luego',()=>RONDA.salir()]]})
 }
 function soplar(i,bien){
  if(i===3){const ok=bien>=2;return resultado('apuntador',ok,ok?'1:¡Ni se notó! Kelvin cree que se lo sabía. Déjelo que lo crea.':'3:Kelvin repitió lo que oyó. Y lo que oyó no era.','f8-tele-rafael','Kelvin Ojeda')}
  const [a,b,op]=LIBRETO[i]
  RONDA.mostrar({titulo:'Kelvin se quedó en blanco',subtitulo:'Escena '+(i+1)+' de 3 · Sóplele la frase',volver:null,texto:'Kelvin: '+a+'\n(Mira de reojo al foso, sudando.)',
   pintar:c=>{escena(c,'novela',0,{fondo:'patio',quien:'rafael',reparto:['rafael','mariana']});marco(c,'GRABANDO')},
   acciones:op.map(t=>[t,()=>{const ok=t===b;sound(ok?'menu':'loss');soplar(i+1,bien+(ok?1:0))}])})
 }
 const PLAN=[['¿Por dónde entra?',['Por la puerta','Por la ventana','Por detrás del sofá'],0],['¿Qué hace con el sombrero?',['Se lo deja puesto','Se lo quita','Lo lanza al perchero'],1],['¿Adónde mira?',['A la cámara','A Doña Leonor','Al techo'],1]]
 function reemplazo(v){
  RONDA.mostrar({titulo:'Reemplazo',subtitulo:'Notas del director',volver:null,
   texto:'Gilberto no para de estornudar y falta el mensajero. Las notas dicen: «Entra como la gente, por la puerta. Con respeto: sombrero en la mano. Y por lo que más quiera, que mire a la señora, no a la cámara».',
   pintar:c=>{escena(c,'novela',0,{fondo:'hacienda',quien:'extra',reparto:['extra','leonor']});marco(c,'PRUEBA DE VESTUARIO')},
   acciones:[['A escena',()=>actuar(0,0)],['Dejarlo para luego',()=>RONDA.salir()]]})
 }
 function actuar(i,bien){
  if(i===3){const ok=bien===3;return resultado('reemplazo',ok,ok?'1:¡Corten! Qué naturalidad. ¿Seguro que no ha salido en la tele?':'3:Corten… Se queda así, que alquilar la alfombra otra vez sale caro.','f8-tele-director','Director Armando')}
  const [preg,op,buena]=PLAN[i]
  RONDA.mostrar({titulo:preg,subtitulo:'Toma única · '+(i+1)+' de 3',volver:null,texto:'La luz roja está encendida. Doña Leonor espera en su sillón.',
   pintar:c=>{escena(c,'novela',0,{fondo:'hacienda',quien:'extra',reparto:['extra','leonor']});marco(c,'● GRABANDO')},
   acciones:op.map((t,j)=>[t,()=>{sound('menu');actuar(i+1,bien+(j===buena?1:0))}])})
 }
 const MENISIONES={
  guion,
  continuidad:v=>encargo(v,'¿Revisa la continuidad?',()=>continuidad(v)),
  apuntador:v=>encargo(v,'¿Le sopla a Kelvin?',()=>apuntador(v)),
  reemplazo:v=>encargo(v,'¿Hace usted de mensajero?',()=>reemplazo(v))
 }
 function hoja(i){
  const q=mio()
  if(q.buscando!==siguiente()||q.hojas.includes(i))return say('0:'+['Cojines, una peineta y polvo de utilería.','Cables enrollados y un sánduche a medias.','Polvos, rulos y una foto de la abuela de alguien.'][i],s.lider,s.heroes[0].n)
  q.hojas.push(i);sound('win')
  say('1:¡Una hoja del guion! Van '+q.hojas.length+' de 3.'+(q.hojas.length===3?'|0:Ahora, al director.':''),s.lider,s.heroes[0].n)
 }

 // ───── Alta.
 const callejero=g=>!g.hace&&!g.reto&&!g.vende&&!g.sitio&&!g.av&&!g.rosalia&&!g.f8&&!g.deFiesta&&!g.visita&&!g.mb
 FASE8.modulo({id:'tele',
  nuevo:()=>({inicio:-1,vistos:[],cambios:{},visto:{},dicho:{},conocidos:[],hojas:[],buscando:0,ayudas:0,encendidos:0}),
  gente:[{k:'portero',en:l=>l.id==='caracas',cerca:l=>[l.entrada.x+4,l.entrada.y-4],id:'f8-tele-portero',nombre:'Portero del Canal',
   dice:()=>'1:Canal del Cerro, a la orden. Aquí graban la novela de la noche.|0:Pase, chamo, que adentro siempre falta un par de manos.',
   abre:()=>FASE8.pasar(ESTUDIO,[10,11],'Canal del Cerro'),pide:()=>libre()}],
  llegar(l){emitidos();const t=televisores(l);if(t.length)pide('f8-tele',lamina(LAMINA[programaDe().id]));if(l.id===ESTUDIO)pide(...GENTE.flatMap(g=>['anda-'+g.id,'cara-'+g.id,'habla-'+g.id]),lamina('hacienda'),lamina('patio'))},
  aMano(){
   const l=plano();if(l.tipo!=='interior')return null
   const [a,b]=frente(),x=s.x+a,y=s.y+b,t=televisores(l).find(t=>y===t.y&&x>=t.x&&x<t.x+t.w)
   return t?{tipo:'sitio',x,y,n:'Ver la televisión',lejos:1,o:{usar:()=>ver()}}:null
  },
  cosas(l){return l.id===ESTUDIO?HOJAS.map(([x,y],i)=>({tipo:'sitio',x,y,n:['El sofá','La cámara','El tocador'][i],lejos:1,o:{usar:()=>hoja(i)}})):[]},
  vecinos(l){return l.id===ESTUDIO?GENTE.map(g=>({x:g.x,y:g.y,id:g.id,nombre:g.nombre,dice:'0:…',f8:'tele:'+g.k})):[]},
  hablar(v){
   if(habla(v))return true
   const g=v.g,q=mio()
   if(!afuera()||!callejero(g)||FASE8.azar(g.nombre,2)||CRONICAS.pendiente(g))return false
   const n=emitidos(),k=s.lugar+'/'+g.nombre
   if(!n||q.dicho[k]===n)return false
   q.dicho[k]=n
   say(comentario(FASE8.azar(k,3)),g.id,g.nombre,v)
   dialogue.luego=()=>hablar(v)
   return true
  },
  llama(v){const k=v.g.f8;return k?.startsWith('tele:')&&QUIEN[k.slice(5)]&&libre()?NUEVO:null},
  cielo(l){
   if(l.tipo!=='interior')return
   for(const t of televisores(l)){
    if(t.propio){const im=ART['f8-tele'];if(im)spr(ctx,im,0,0,64,64,t.sx-11,t.sy-10,1)}
    mini(ctx,t.sx,t.sy)
   }
  },
  secretos(l){const q=mio();return l.id===ESTUDIO&&q.buscando===siguiente()?HOJAS.filter((_,i)=>!q.hojas.includes(i)).map(([x,y])=>({x,y,luz:'azul'})):[]},
  noticias(){const n=emitidos();return n?['En la novela de anoche: '+NOVELA[n-1].gancho]:[]},
  diario(){return [{n:'La novela',cara:()=>'f8-tele-leonor',si:()=>mio().vistos.length>0||mio().ayudas>0,dice:()=>{const q=mio(),n=emitidos()
   return ['«El secreto de la hacienda».','Capítulos vistos: '+q.vistos.length+' de '+ULTIMO+'.',...n?['Último: «'+NOVELA[n-1].t+'».',NOVELA[n-1].gancho]:[],...q.ayudas?['Ayudas en el estudio: '+q.ayudas+'.']:[]]}}]},
  final(){const q=mio();return q.ayudas?[{orden:45,quien:'Director Armando',lugar:ESTUDIO,pueblo:'caracas',x:LUGARES[ESTUDIO].w>>1,y:LUGARES[ESTUDIO].h>>1,gente:GENTE.slice(0,3).map(g=>g.id),hora:13,texto:'En Caracas, los créditos de «El secreto de la hacienda» terminan con los nombres de los Seis.'}]:q.vistos.length>=ULTIMO?[{orden:45,quien:'Doña Leonor',lugar:'caracas',gente:['abuela','abuelo','tendero'],hora:9,texto:'La novela se acabó, y en la plaza todavía discuten si Don Arístides merecía perdón.'}]:[]}
 })

 return {hora,horaTexto,PROGRAMAS,programaDe,programaAhora:()=>programaDe(),contenido,NOVELA,emitidos,lineasDe,comentario,resumenTelefono,ver,capitulo,televisores,GENTE,HOJAS,cambiados,ORDEN,LIBRETO,PLAN}
})()
