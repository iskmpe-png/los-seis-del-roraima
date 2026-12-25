'use strict'
// Los tres paneles comparten la tipografía y los rectángulos de dibujo y de toque.
// Los datos de game.js se consultan al abrir, después de arrancar los scripts clásicos.
const {CUADERNO,MIMOS,FOTO}=(()=>{
 const papel='#fff2cd',tinta='#382637',rojo='#893d31',verde='#1b5b52'
 const escala=()=>narrow()?3:2
 const ciclo=(i,n)=>(i+n)%n
 function texto(n,x,y,w,c=cream,k=escala()){
  ctx.save()
  ctx.font='bold '+11*k+'px system-ui'
  const ancho=font&&ART.fuente?(font.glyph[0]+1)*k*[...n].length:ctx.measureText(n).width
  ctx.translate(Math.round(x),Math.round(y+5*k))
  if(ancho>w)ctx.scale(w/ancho,1)
  pixelText(n,0,0,{align:'center',color:c,escala:k})
  ctx.restore()
 }
 function boton(x,y,w,h,n,hacer,activo=false){
  return {x,y,w,h,n,hacer,activo}
 }
 function pintarBotones(lista){
  for(const {x,y,w,h,n,activo} of lista){
   marco(x,y,w,h,activo?'#91f7d1':'#d9ab66')
   if(activo)box(x+5,y+5,w-10,h-10,'#255052')
   const lineas=n.split('\n'),k=escala()
   lineas.forEach((t,i)=>texto(t,x+w/2,y+h/2+(i-(lineas.length-1)/2)*(10*k+2),w-16,i?gold:activo?'#adffe3':cream,k))
  }
 }
 function toque(lista,x,y){
  lista.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)?.hacer()
  return true
 }

 const CUADERNO=(()=>{
  const secciones=['Criaturas','Guardianes','Espantos']
  const notas={
   chiguirolo:'Vi al chigüire nadar con la nariz fuera del agua.',
   chiguirrey:'Conté una familia de chigüires. Viven en grupos.',
   floripana:'Un venadito con flores en la frente. Comió de mi mano.',
   araguenon:'En sus cuernos florece el araguaney, hasta en sequía.',
   patirrosa:'Vi al flamenco filtrar agua con el pico al revés.',
   brasacora:'Vi una guacamaya abrir una nuez con el pico.',
   corollama:'Le conté dos dedos adelante y dos atrás a la guacamaya.',
   caimandon:'Vi al caimán del Orinoco tomar el sol en la arena.',
   toniluz:'Oí a la tonina salir a respirar. Es un mamífero.',
   olvido:'En la cima, la piedra recordó su nombre al oír los nuestros.',
   manchafuego:'Distinguí al jaguar por sus manchas en roseta.',
   frontemonte:'Vi al oso frontino trepar a comer fruta.',
   silbajito:'En el llano me contaron del silbo del Silbón.',
   sayabruma:'Oí el cuento de la Sayona, que asusta a los infieles.',
   ruedasusto:'En el viaje oí crujir la rueda de la carreta fantasma.',
   lagrimora:'En el cuento que oí, la Llorona llora por sus hijos.',
   raiz:'Vi raíces sujetar la tierra a la orilla del río.',
   aguilas:'En Mérida oí el relato de las cinco águilas blancas.',
   autana:'Vi a un jaguar cruzar el río a nado.',
   guacharo:'Oí al guácharo guiarse con ecos en la oscuridad.',
   relampago:'Vi tormentas nocturnas sobre el lago de Maracaibo.',
   silbon:'Me dijeron que si el silbo suena lejos, él está cerca.',
   sayona:'Oí varias versiones de la Sayona vestida de blanco.',
   llorona:'Me contaron que su lamento se oye junto al agua.',
   candileja:'En el relato que oí, la Candileja es una bola de fuego.',
   jinete:'En el viaje oí del jinete sin cabeza de la duna.'
  }
  let abierto=false,grupos,grupo=0,pos=0,reverso=false
  function catalogo(){
   const lugares=Object.values(LUGARES)
   function ficha(id,n,t,i,jefe,alma){
    const sitios=lugares.filter(l=>jefe?l.fieras?.some(f=>f.jefe===jefe):alma?l.espanto===id:
     l.fauna?.includes(i)||l.fieras?.some(f=>f.id===i))
    // Las evoluciones se crían con el equipo. La zona corresponde a la forma inicial.
    sitios.sort((a,b)=>Number(afuera(b))-Number(afuera(a))||a.nombre.length-b.nombre.length)
    const zona=sitios.slice(0,2).map(l=>l.nombre).join(' y ')
    const entrada=jefe&&lugares.find(l=>afuera(l)&&l.puertas.some(p=>p.a===jefe+'-1'))
    const golpes=new Set([DATOS.golpes[id]?.n])
    if(!jefe&&!alma){golpes.add(species[i][3]);golpes.add(species[i][4])}
    return {id,n,t,zona,entrada:entrada?.nombre,golpes:[...golpes].filter(Boolean).join(' · '),evo:EVO[i]===id,alma,jefe}
   }
   return [CID.flatMap((id,i)=>especieDe(i).map(e=>ficha(e,species[i][e===id?0:6],species[i][1],i))),
    Object.entries(guardianes).map(([j,g])=>ficha(arteMito(j),g.n,g.t,g.id,j)),
    Object.entries(espantos).map(([id,[n,i,t]])=>ficha(id,n,t,i,null,true))]
  }
  const actual=()=>grupos[grupo][pos]
  function preparar(){
   const id=actual().id
   pide('lapiz-'+id,'bicho-'+id)
  }
  function abrir(id){
   grupos=catalogo();abierto=true;grupo=pos=0;reverso=false
   if(typeof id==='number')id=CID[id]
   if(typeof id==='string')id=arteMito(id)
   grupos.forEach((lista,i)=>{
    const j=lista.findIndex(f=>f.id===id)
    if(j>=0){grupo=i;pos=j}
   })
   pide('cuaderno');preparar()
  }
  function cerrar(){abierto=false}
  function seccion(i){grupo=i;pos=0;reverso=false;preparar()}
  function mover(a,b){
   if(!abierto)return false
   if(b)seccion(ciclo(grupo+b,3))
   else{pos=ciclo(pos+a,grupos[grupo].length);preparar()}
   return true
  }
  function aceptar(){
   if(!abierto)return false
   if(narrow())reverso=!reverso
   else cerrar()
   return true
  }
  const cuenta=()=>grupos.flat().filter(a=>s.fichas?.[a.id]).length+' de '+grupos.flat().length+' anotadas'
  function botones(){
   const h=narrow()?80:48,y=416-h
   const lista=secciones.map((n,i)=>boton(4+i*172,0,170,h,n,()=>seccion(i),grupo===i))
   lista.push(boton(520,0,116,h,'Cerrar',cerrar),
    boton(40,y,104,h,'<',()=>mover(-1,0)),boton(496,y,104,h,'>',()=>mover(1,0)))
   if(narrow())lista.push(boton(150,y,340,h,(reverso?'Dibujo':'Notas')+'\n'+cuenta(),aceptar))
   return lista
  }
  function hojas(){
   box(0,0,640,416,'#523538')
   if(ART.cuaderno)spr(ctx,ART.cuaderno,0,0,640,416,0,0)
   else for(const x of [38,326]){
    box(x-4,31,284,354,'#b48258');box(x,34,276,348,papel)
    box(x+6,38,264,2,'#d9b786');box(x+6,378,264,2,'#d9b786')
   }
   if(narrow()){
    box(10,78,620,260,'#c38d51');box(14,80,612,256,papel)
    for(let i=0;i<8;i++)box(23,91+i*32,6,12,'#ba8459')
   }
  }
  const sombras=new WeakMap()
  function dibujo(f,vista,x,y){
   const im=ART['lapiz-'+f.id],bicho=ART['bicho-'+f.id],d=128
   const z=narrow()?1.25:1
   if(vista&&im){spr(ctx,im,0,0,184,168,x-92*z,y-84*z,z);return}
   if(bicho){
    if(!vista&&!sombras.has(bicho)){
     const a=surface(d,d),g=a.getContext('2d')
     g.drawImage(bicho,0,0,d,d,0,0,d,d)
     g.globalCompositeOperation='source-in';g.fillStyle=tinta;g.fillRect(0,0,d,d);sombras.set(bicho,a)
    }
    spr(ctx,vista?bicho:sombras.get(bicho),0,0,d,d,x-d*z/2,y-d*z/2,z)
   }else{
    oval(ctx,x,y,55,52,tinta);oval(ctx,x-32,y-39,16,19,tinta);oval(ctx,x+32,y-39,16,19,tinta)
    if(vista){
     oval(ctx,x,y,51,48,colors[f.t])
     for(const a of [-20,20])oval(ctx,x+a,y-6,5,8,tinta)
     box(x-7,y+14,14,4,tinta)
    }else texto('?',x,y,40,papel,4)
   }
   if(!vista)raya([[x-61,y+62],[x+61,y-60]],6,rojo)
  }
  function apuntes(f,vista){
   const movil=narrow(),x=movil?324:463,w=movil?578:250,k=escala(),lineas=[]
   function anotar(n,c=tinta){
    for(const t of renglones(n,movil?32:20))lineas.push([t,c])
   }
   if(!vista){
    anotar('Pista de Aurora',rojo)
    if(f.entrada)anotar('Busque la entrada en '+f.entrada+'.')
    else anotar((f.alma?'De noche en ':f.evo?'Busque su primera forma en ':'Busque en ')+f.zona+'.')
   }else{
    anotar((movil?f.n+' · ':'Elemento · ')+types[f.t],verde)
    anotar('Golpes · '+f.golpes)
    anotar((f.evo?'Origen · ':f.alma?'De noche · ':'Zona · ')+f.zona,verde)
    anotar(notas[f.id],rojo)
    if(vista===2)anotar('Use '+types[(f.t+5)%6]+' en combate.',verde)
    else anotar('Falta mi consejo...',rojo)
   }
   const paso=Math.min(movil?34:26,Math.floor((movil?254:304)/lineas.length))
   lineas.forEach(([n,c],i)=>texto(n,x,208+Math.round((i-(lineas.length-1)/2)*paso),w,c,k))
  }
  function pintar(){
   if(!abierto)return
   const f=actual(),vista=s.fichas?.[f.id],movil=narrow(),x=movil?320:177
   hojas()
   if(!movil||!reverso){
    if(!movil)texto('Doña Aurora',x,78,242,rojo)
    dibujo(f,vista,x,movil?189:186)
    texto(vista?f.n:'Sin ver todavía',x,movil?315:298,movil?560:246,tinta)
    if(!movil)texto((pos+1)+' de '+grupos[grupo].length,x,336,240,verde)
   }
   if(!movil||reverso)apuntes(f,vista)
   if(!movil){marco(180,368,280,48);texto(cuenta(),320,392,262,gold)}
   pintarBotones(botones())
  }
  // La ficha entera en texto, para lectores de pantalla.
  function dice(){
   const f=actual(),vista=s.fichas?.[f.id]
   return 'Cuaderno de campo, '+secciones[grupo]+', '+(pos+1)+' de '+grupos[grupo].length+'. '+(vista
    ?f.n+'. Elemento '+types[f.t]+'. Golpes: '+f.golpes+'. '+f.zona+'. '+notas[f.id]+(vista===2?' Use '+types[(f.t+5)%6]+' en combate.':'')
    :'Sin ver todavía. '+(f.entrada?'Busque la entrada en '+f.entrada:(f.alma?'De noche en ':'Busque en ')+f.zona)+'.')
  }
  return {get abierto(){return abierto},abrir,cerrar,pintar,mover,aceptar,dice,tocar:(x,y)=>abierto&&toque(botones(),x,y)}
 })()

 const FOTO=(()=>{
  const filtros=[
   ['Natural'],
   ['Sepia',['color','#a67342',.85],['soft-light','#f4be78',.32]],
   ['Atardecer',['multiply','#ffb49a',.42],['soft-light','#ff8645',.48]],
   ['Noche clara',['multiply','#8597d9',.64],['color','#8597d9',.25],['soft-light','#b5deff',.24]]
  ]
  let abierto=false,dx=0,dy=0,filtro=0,marcada=false,flash=-Infinity,error=false,toma=0
  function abrir(){
   abierto=true;dx=dy=filtro=0;marcada=error=false;flash=-Infinity;toma++
   pide('sellos')
  }
  function cerrar(){abierto=false;dx=dy=0}
  function mover(a,b){
   if(!abierto)return false
   dx=Math.max(-160,Math.min(160,dx+a*16));dy=Math.max(-112,Math.min(112,dy+b*16))
   return true
  }
  // El mismo revelado, en coordenadas del juego, en el visor y en el papel.
  function revelar(g,x,y,k){
   g.save();g.translate(x,y);g.scale(k,k)
   for(const [modo,color,alfa] of filtros[filtro].slice(1)){
    g.globalCompositeOperation=modo;g.globalAlpha=alfa;g.fillStyle=color;g.fillRect(0,0,640,416)
   }
   if(marcada){
    g.globalCompositeOperation='source-over';g.globalAlpha=1
    for(const [d,b,c] of [[0,7,papel],[7,2,rojo],[11,1,papel]]){
     g.fillStyle=c
     for(const i of [d,640-d-b])g.fillRect(i,d,b,416-2*d)
     for(const j of [d,416-d-b])g.fillRect(d,j,640-2*d,b)
    }
   }
   g.restore()
  }
  function rotular(g,n,x,y,w,k,c){
   g.fillStyle=c;g.font='bold '+10*k+'px monospace'
   if(!font||!ART.fuente){g.fillText(n,x,y+10*k,w);return}
   const letras=[...(font.mayusculas?n.toUpperCase():n)],im=tintedFont(c)
   const paso=font.glyph[0]+1,z=Math.min(k,w/(letras.length*paso+2))
   letras.forEach((letra,i)=>{
    if(letra===' ')return
    const j=font.chars.indexOf(letra),u=x+Math.round(i*paso*z)
    if(j<0)g.fillText(letra,u,y+10*k,paso*z)
    else g.drawImage(im,j%16*8,(j>>4)*10,8,10,u,y,Math.round(8*z),10*k)
   })
  }
  function componer(lienzo){
   const l=plano(),c=surface(1408,1000),g=c.getContext('2d')
   g.imageSmoothingEnabled=false
   g.fillStyle=papel;g.fillRect(0,0,1408,1000)
   g.fillStyle=tinta;g.fillRect(60,40,1288,840)
   g.drawImage(lienzo,64,44,1280,832);revelar(g,64,44,2)
   rotular(g,l.nombre,64,890,834,4,rojo)
   if(l.dato)rotular(g,l.dato,64,945,1158,3,tinta)
   const luz={dia:'Día',tarde:'Tarde',noche:'Noche'}[hora()]
   rotular(g,luz+' · '+s.heroes[0].n,920,896,332,3,verde)
   if(ART.sellos){
    const zona=l.id==='escuela'?'escuela':l.paisaje||LUGARES[aqui()]?.paisaje
    const i=Math.max(0,['amazonas','andes','costa','coro','maracaibo','llanos','escuela'].indexOf(zona))
    g.drawImage(ART.sellos,i*32,0,32,40,1276,898,64,80)
   }
   return c
  }
  function guardar(lienzo){
   const id=++toma
   error=false
   function fallo(){if(toma===id)error=true}
   try{
    if(!lienzo)throw Error()
    const c=componer(lienzo),nombre='roraima-'+s.lugar+'.png'
    function bajar(url){
     const a=document.createElement('a')
     a.download=nombre;a.href=url
     try{document.body.append(a);a.click()}finally{a.remove()}
    }
    function respaldo(){
     try{bajar(c.toDataURL('image/png'))}catch{fallo()}
    }
    if(typeof c.toBlob!=='function')return respaldo()
    try{
     c.toBlob(blob=>{
      if(!blob)return respaldo()
      try{
       const url=URL.createObjectURL(blob)
       try{bajar(url)}finally{setTimeout(()=>URL.revokeObjectURL(url),30000)}
      }catch{respaldo()}
     },'image/png')
    }catch{respaldo()}
   }catch{fallo()}
  }
  function aceptar(){
   if(!abierto)return false
   try{guardar(FOTO.alDisparar?.())}catch{toma++;error=true}
   flash=now()
   return true
  }
  function botones(){
   return [boton(2,336,164,80,'Disparar',aceptar,true),
    boton(170,336,202,80,'Filtro\n'+filtros[filtro][0],()=>{filtro=ciclo(filtro+1,filtros.length)}),
    boton(376,336,132,80,'Marco\n'+(marcada?'Sí':'No'),()=>{marcada=!marcada}),
    boton(512,336,126,80,'Cerrar',cerrar)]
  }
  function pintar(){
   if(!abierto)return
   revelar(ctx,0,0,1)
   for(const x of [22,615])for(const y of [22,311]){
    box(x,y,3,3,cream);box(x===22?x:x-22,y,25,3,cream);box(x,y===22?y:y-22,3,25,cream)
   }
   if(!motion.matches&&now()-flash<140)box(0,0,640,416,'#fffbeaab')
   if(error){marco(40,128,560,80);texto('No se pudo guardar la foto',320,168,534,gold)}
   pintarBotones(botones())
  }
  const dice=()=>error?'No se pudo guardar la foto.':'Modo foto. Filtro '+filtros[filtro][0]+', '+(marcada?'con':'sin')+' marco. Flechas para encuadrar, E para disparar.'
  return {get abierto(){return abierto},get dx(){return dx},get dy(){return dy},dice,
   abrir,cerrar,pintar,mover,aceptar,guardar,tocar:(x,y)=>abierto&&toque(botones(),x,y)}
 })()

 const MIMOS=(()=>{
  // El gusto y los dos gestos se conservan al evolucionar.
  const gustos=[
   ['cachapa','¡Qué sabroso ese cariñito!','Se le duerme en el regazo.'],
   ['papelon','Le regala una flor amarilla.','Le hace cosquillas con una hoja.'],
   ['cocada','Baila en una sola pata.','Le peina la manga con el pico.'],
   ['arepa','¡Qué alboroto de alas!','Le presta una pluma de fuego.'],
   ['pescado','Cierra los ojos y da la pata.','Golpea el suelo con la cola.'],
   ['empanada','¡Le mojó hasta las cejas!','Le canta bajito al oído.'],
   ['pabellon','Ronronea como un motorcito.','Le ofrece la otra mejilla.'],
   ['pisca','Le da un abrazo de oso.','Esconde la nariz en su mano.'],
   ['tequenos','Le silba un joropo.','¡Por fin le salió la nota!'],
   ['golfeado','Se arropa con su sombra.','Asoma la cara entre la bruma.'],
   ['patacon','Da una vuelta de alegría.','¡Ya ni le cruje la rueda!'],
   ['cazabe','Se seca la última lagrimita.','Le deja una gota de rocío.']
  ]
  let abierto=false,pos=0,opcion=0,bolsa=false,fila=0,gesto=null,vez=0
  const actual=()=>s.team[pos]
  const comidas=()=>Object.keys(COMERCIO.OBJETOS).filter(id=>COMERCIO.OBJETOS[id].tipo==='comida'&&COMERCIO.tener(s,id))
  function elegir(i){
   pos=i;gesto=null;bolsa=false
   if(actual()){
    const id=especie(actual())
    pide('bicho-'+id,'mimo-'+id,'globos')
   }
  }
  function abrir(m){
   abierto=true;opcion=0
   elegir(Math.max(0,s.team.indexOf(m)))
  }
  function cerrar(){abierto=false;gesto=null;bolsa=false}
  function cuidar(id){
   const m=actual(),[favorita,a,b]=gustos[m.id],antes=m.carino||0
   let frase
   if(id){
    const o=COMERCIO.OBJETOS[id]
    if(o?.tipo!=='comida'||!COMERCIO.quitar(s,id))return
    const hp=m.hp
    m.hp=Math.min(m.max,hp+o.cura)
    m.carino=Math.min(5,antes+(id===favorita?2:1))
    frase=(id===favorita?'¡Su comida favorita!':'¡Qué rico!')+(m.hp>hp?' +'+(m.hp-hp)+' PV':'')
    bolsa=false
   }else{
    const dia=Math.floor(s.clock/18)
    if(m.mimo!==dia&&antes<5){m.mimo=dia;m.carino=antes+1}
    frase=vez++%2?b:a
   }
   gesto={at:now(),comiendo:!!id,frase}
   if(id||m.carino>antes)MIMOS.alCambiar?.()
  }
  function accion(i){
   opcion=i
   if(!i)cuidar()
   else if(i===1){fila=0;bolsa=true}
   else cerrar()
  }
  function cambiarPagina(a){
   const n=Math.ceil(comidas().length/3)
   if(n)fila=3*ciclo(Math.floor(Math.min(fila,3*n-1)/3)+a,n)
  }
  function mover(a,b){
   if(!abierto)return false
   if(actual()){
    if(bolsa){
     if(a)cambiarPagina(a)
     else fila=ciclo(fila+b,comidas().length+1)
    }else if(a)elegir(ciclo(pos+a,s.team.length))
    else opcion=ciclo(opcion+b,3)
   }
   return true
  }
  function aceptar(){
   if(!abierto)return false
   if(!actual())cerrar()
   else if(!bolsa)accion(opcion)
   else if(fila===comidas().length)bolsa=false
   else cuidar(comidas()[fila])
   return true
  }
  function botones(){
   const lista=[boton(510,0,128,80,'Cerrar',cerrar)]
   if(!actual())return lista
   if(bolsa){
    const ids=comidas(),pag=Math.floor(Math.min(fila,Math.max(0,ids.length-1))/3)
    ids.slice(pag*3,pag*3+3).forEach((id,j)=>{
     const o=COMERCIO.OBJETOS[id],cura=o.cura===Infinity?'Todos los PV':'+'+o.cura+' PV'
     const n=o.n+' x'+COMERCIO.tener(s,id)+'\n'+cura+(id===gustos[actual().id][0]?' · Favorita ♥♥':' · ♥')
     lista.push(boton(26,84+j*84,588,80,n,()=>cuidar(id),fila===pag*3+j))
    })
    if(ids.length>3)lista.push(boton(26,336,108,80,'<',()=>cambiarPagina(-1)),boton(506,336,108,80,'>',()=>cambiarPagina(1)))
    lista.push(boton(140,336,360,80,'Volver',()=>{bolsa=false},fila===ids.length))
   }else{
    if(s.team.length>1)lista.push(boton(12,142,88,84,'<',()=>mover(-1,0)),boton(540,142,88,84,'>',()=>mover(1,0)))
    for(const [i,x,w,n] of [[0,2,204,'Acariciar'],[1,210,248,'Dar de comer'],[2,462,176,'Volver']])
     lista.push(boton(x,336,w,80,n,()=>accion(i),opcion===i))
   }
   return lista
  }
  function corazon(x,y,k,lleno){
   for(const [i,f] of ['0110110','1111111','1111111','0111110','0011100','0001000'].entries())
    for(let j=0;j<7;j++)if(f[j]==='1')box(x+j*k,y+i*k,k,k,lleno?'#ff7585':'#85748b')
   if(lleno)box(x+k,y+k,k,k,'#ffe8b7')
  }
  function criatura(m){
   const id=especie(m),t=gesto?now()-gesto.at:Infinity,anim=t<3400&&ART['mimo-'+id]
   const im=anim||ART['bicho-'+id],c=anim?96:128,fila=anim?(t>=2200?2:gesto.comiendo?1:0):0
   oval(ctx,320,283,108,14,'#170f2855')
   conLuz(()=>{
    if(im)spr(ctx,im,cuadro(180)*c,fila*c,c,c,320-c*1.5,296-c*3,3)
    else mancha(ctx,m,320,274,86)
   })
   if(t<3400){
    for(let i=0;i<3;i++){
     const y=motion.matches?115+i*42:235-Math.floor((t+i*510)%1550/10),x=[176,429,122][i]
     if(ART.globos)spr(ctx,ART.globos,48,48,24,24,x,y,2)
     else corazon(x,y,5,true)
    }
    box(16,261,608,36,'#20182ef2');texto(gesto.frase,320,279,594,gold)
   }
  }
  function pintar(){
   if(!abierto)return
   if(!fondo()){box(0,0,640,416,'#629597');box(0,215,640,201,'#50805b')}
   const m=actual()
   if(m&&!bolsa)criatura(m)
   if(bolsa||!m)box(0,0,640,416,'#140c23b8')
   if(!m){
    marco(24,156,592,92);texto('No hay criaturas en el equipo.',320,202,564)
   }else{
    // Dejar libre toda la cabeza, incluso las alas de Corollama.
    const x=bolsa?135:92,w=bolsa?244:162
    marco(2,0,bolsa?504:180,bolsa?80:110)
    texto(m.n||nameOf(m),x,23,w,gold);texto(m.hp+'/'+m.max+' PV',x,56,w)
    for(let i=0;i<5;i++)corazon(bolsa?274+i*45:17+i*32,bolsa?24:78,bolsa?5:3,i<(m.carino||0))
    if(bolsa){
     if(!comidas().length)texto('No queda comida en la bolsa.',320,204,582)
    }else{
     box(0,298,640,37,ink)
     texto('5 ♥ · Aguanta con 1 PV una vez por combate',320,316,622)
    }
   }
   pintarBotones(botones())
  }
  function dice(){
   const m=actual()
   if(!m)return 'No hay criaturas en el equipo.'
   const ids=comidas(),marca=bolsa?fila===ids.length?'Volver':COMERCIO.OBJETOS[ids[fila]].n:['Acariciar','Dar de comer','Volver'][opcion]
   return (m.n||nameOf(m))+', '+m.hp+' de '+m.max+' PV, cariño '+(m.carino||0)+' de 5. '+(gesto?gesto.frase+' ':'')+'Opción: '+marca+'.'
  }
  return {get abierto(){return abierto},abrir,cerrar,pintar,mover,aceptar,dice,tocar:(x,y)=>abierto&&toque(botones(),x,y)}
 })()
 return {CUADERNO,MIMOS,FOTO}
})()
