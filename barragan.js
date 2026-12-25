'use strict'
// La campaña de Santa Rosalía ocurre en su pueblo, un lugar más del mapa: las visitas
// se abren al tocar cada puerta. Solo los datos de la partida viven en s.barragan.
const BARRAGAN = (() => {
  const lugares = [
    ['Escuela','Grupo Escolar Amada Gil','escuela','abuela','Maestra Clara'],
    ['Alcaldía','Palacio Municipal','alcaldia','barragan','Eulogio Barragán'],
    ['Las Acacias','Residencias de oficiales','oficiales','julian','Soldado Julián'],
    ['El barrio','Barrio La Enramada','barrio','artesana','Yuraima'],
    ['Plaza','Plaza Bolívar','plaza','nina','Luz Marina'],
    ['La radio','La Candelita 94.7 FM','radio','estudiante','Ninoska'],
    ['Imprenta','Tipografía La Hormiga','imprenta','abuelo','Don Tobías'],
    ['Mercado','Mercado de la quebrada','mercado','tendero','Don Néstor'],
    ['La quinta','Quinta El Lucero','quinta','cocinera','Señora Altagracia']
  ]
  const misiones = [
    'El pueblo en silencio','La maestra jubilada','La libreta del bodeguero',
    'Una voz en la madrugada','El soldado arrepentido','El último discurso'
  ]
  // Misión, lugar, encargo. Los recados también se leen desde el índice.
  const camino = [
    [0,4,'Pregunte en la plaza por qué el pueblo anda de puntillas.'],
    [0,3,'Siga el hilo de los retratos hasta la costurera del barrio.'],
    [1,0,'Busque los libros que guardaron en el salón de clases.'],
    [1,3,'Lleve los libros a la maestra Clara, que da clases en un patio del barrio.'],
    [2,7,'Compare la libreta de Néstor con lo que queda en el mercado.'],
    [2,8,'Busque en la quinta el recibo de los sacos de maíz.'],
    [2,6,'Lleve la prueba a la imprenta. Elija qué va a circular.'],
    [3,5,'Recupere la señal de la emisora de Ninoska.'],
    [3,5,'Elija la primera voz que escuchará el pueblo.'],
    [4,2,'Busque al soldado que firma las guías en Las Acacias.'],
    [4,4,'Reúna a los vecinos en la plaza y escuche a Julián.'],
    [5,1,'Encare a Barragán. Cada favor en el pueblo le quita apoyo.']
  ]
  const nombres = [...lugares.map(l=>l[2]),'comandante','concejo','clase','refugio','mural']
  const pobladores = ['nino','abuela','andina','llanero','nina','artesana','tendero','estudiante']
  const oro = '#ffdb81', marfil = '#fff4da', jade = '#80efd4', tinta = '#20192f'
  const medalla = () => s.barragan?.paso === camino.length
  const actual = () => camino[s.barragan.paso]
  const despuesDe = () => typeof ROSALIA_DESPUES!=='undefined'?ROSALIA_DESPUES.recado():null
  const objetivo = () => actual()?.[2] || despuesDe()?.[1] || 'La plaza vuelve a ser de todos.'
  const apoyo = () => Object.keys(s.barragan.favores).length
  // Los encargos de rosalia.js también cuentan: nueve vecinos en total.
  const encargos = () => typeof ROSALIA!=='undefined'?ROSALIA.hechos():0
  const ayudados = () => apoyo()+encargos()
  const TOTAL = 9
  const dicho = (i,libre) => typeof ROSALIA!=='undefined'&&ROSALIA.dicho(i,libre)
  const etapa = () => medalla() ? 'Santa Rosalía libre' : misiones[actual()[0]]
  const paisano = i => i===1 && medalla() ? ['abuela','Maestra Clara'] : lugares[i].slice(3)
  const volver = () => calle()
  // La medalla es un accesorio de verdad: entra en la mochila y protege a quien la lleve puesta.
  const MEDALLA='medalla-dignidad', equipos=['lider','chelo','maru','goyo','rosi','kaiy']
  if(COMERCIO.OBJETOS&&!COMERCIO.OBJETOS[MEDALLA])COMERCIO.OBJETOS[MEDALLA]={n:'Medalla de la Dignidad',tipo:'equipo',precio:0,
    dato:'Se la prendieron los vecinos de Santa Rosalía. Quien la lleva no se achica ni se enreda: no le entran ni el miedo ni el aturdimiento.',
    icono:COMERCIO.OBJETOS.collar?.icono,bonos:{defensa:2}}
  function entregar(){
    if(!COMERCIO.OBJETOS?.[MEDALLA]||!COMERCIO.tener||COMERCIO.tener(s,MEDALLA))return
    if(!equipos.some(h=>s.equipo?.[h]?.pieza===MEDALLA))COMERCIO.dar(s,MEDALLA)
  }
  function fondo(g,id) {
    const hoja = ART['barragan-'+id]
    g.fillStyle=tinta
    g.fillRect(0,0,640,416)
    if(hoja)g.drawImage(hoja,0,0)
    else{
      // Mientras carga: cielo, cerro y calle del pueblo.
      g.fillStyle='#8cc4d8';g.fillRect(0,0,640,150)
      g.fillStyle='#55835a';for(let x=0;x<640;x+=16){const h=Math.round(50+34*Math.sin(x/90));g.fillRect(x,150-h,16,h)}
      g.fillStyle='#b99a74';g.fillRect(0,150,640,266)
    }
  }
  function letras(g,t,x,y,max=500,color=marfil,tam=20,alinear='left'){
    g.font='bold '+tam+'px "Lucida Console",monospace'
    g.fillStyle=color
    g.textAlign=alinear
    g.fillText(t,x,y,max)
  }
  function renglones(t,ancho){
    const r=['']
    for(const p of t.split(' '))if((r.at(-1)+' '+p).trim().length>ancho)r.push(p);else r[r.length-1]=(r.at(-1)+' '+p).trim()
    return r
  }
  function bloque(g,x,y,w,h,fondo,borde=tinta){
    g.fillStyle=borde
    g.fillRect(x-2,y-2,w+4,h+4)
    g.fillStyle=fondo
    g.fillRect(x,y,w,h)
  }
  // Sombra apoyada en el suelo, en píxeles del tamaño de la figura.
  function sombra(g,x,y,ancho,k=2){
    g.fillStyle='#160c2c70'
    for(let j=-2;j<=2;j++){const w=Math.round(ancho*Math.sqrt(1-(j/2.6)**2)/k)*k;g.fillRect(Math.round(x)-w+k,Math.round(y)+(j-1)*k,w*2,k)}
  }
  function caminante(g,id,x,y,t=0,k=1,fila=0){
    const im=ART['anda-'+id]
    if(!im)return
    const f=motion.matches||!t?0:Math.floor(t/210)%4
    if(k>1)sombra(g,x,y,10*k,k)
    g.drawImage(im,32*f,40*fila,32,40,Math.round(x-16*k),Math.round(y-40*k),32*k,40*k)
  }
  // El comandante de cuerpo entero: 0 quieto, 1 y 2 discurso, 3 enfado, 4 brazos abiertos, 5 vencido.
  // Dos cuadros por gesto: en reposo parpadea; hablando, abre y cierra la boca.
  function cuerpo(g,gesto,x,y,k=2){
    const im=ART['barragan-jefe']
    if(!im)return
    const t=motion.matches?0:ahora(), alterno=gesto===0||gesto===5?t%3700<140:Math.floor(t/170)%5%2
    if(k>1)sombra(g,x,y,15*k,k)
    g.drawImage(im,64*gesto,alterno&&t?64:0,64,64,Math.round(x-32*k),Math.round(y-63*k),64*k,64*k)
  }
  const ahora=()=>typeof performance==='undefined'?0:performance.now()
  // El luchador grande, en espejo: 0 firme, 1 discurso, 2 promesa, 3 sin voz, 4 ¡exprópiese!
  function luchador(g,hoja,fila,cuadro,x,y,espejo=false){
    const im=ART[hoja]
    if(!im)return false
    sombra(g,x,y,44)
    g.save();g.translate(Math.round(x),0);if(espejo)g.scale(-1,1)
    g.drawImage(im,112*cuadro,112*fila,112,112,-92,Math.round(y)-212,224,224)
    g.restore()
    return true
  }
  // Quienes pelean, con su figura de combate: hasta tres del grupo.
  function hojasDuelo(){
    const tres=s.heroes.flatMap((m,i)=>m.unido?[['lucha-'+(equipos[i]==='lider'?s.lider:equipos[i])+'-'+(m.rango||1),m]]:[])
    return tres.slice(0,3)
  }
  const discursea=t=>motion.matches?1:1+Math.floor(t/520)%2
  // El retrato parpadea y mueve la boca a ratos. El comandante, además, se enfurece.
  function rostro(g,id,x,y,t=0){
    const quien=id==='comandante'?'barragan':id, furia=quien==='barragan'&&s.barragan?.humor===1&&ART['enfado-barragan']
    const im=furia||ART['cara-'+quien], hoja=ART['habla-'+quien]
    if(!im)return
    const boca=motion.matches||!hoja||furia?0:t%3600<130?-1:t%5200<2600?[1,2,1,0][Math.floor(t/130)%4]:0
    if(boca)g.drawImage(hoja,0,96*Math.max(0,boca),96,96,x,y,96,96)
    else g.drawImage(im,0,0,96,96,x,y,96,96)
  }
  // ---- El pueblo se recorre: el grupo anda por las calles de verdad, con flechas o tocando.
  // ───── El pueblo de verdad: se llega en por puesto, se camina y se entra por las puertas.
  const PUEBLO='santarosalia'
  // Vecinos con algo que contar: [figura, nombre, frase]
  const testigos=[
    ['abuela','Señora Eduvigis','Yo compré un bombillo y me preguntaron para quién era la luz.'],
    ['tendero','Don Rómulo','Los sacos salieron de noche. Yo oí el camión de la estrella.'],
    ['artesana','Costurera Alida','Me mandaron coser cien banderas. Con esa tela vestía a la escuela entera.'],
    ['llanero','Arriero Juvenal','La radio dice que hay abundancia. La radio no ha visto mi olla.']
  ]
  const fiesta=[
    ['nino','Pedrito','¡La lleva usted! ¡Corra, corra!'],['andina','Señora Hortensia','Hoy sí hay papas. Lleve, que están bonitas.'],
    ['estudiante','Ninoska','A las cinco leemos el periódico del pueblo. ¡Traiga silla!'],['musico','Arpista Ramón','Esta la aprendí de oído. La letra la pone la calle.']
  ]
  // Rondas de guardia por las calles, en casillas: [x0,y0,x1,y1,desfase]. Miran hacia donde caminan.
  const RONDAS=[[6,12.5,42,12.5,0],[17,24.5,45,24.5,6],[14.5,14,14.5,31,2],[6,32.5,42,32.5,10],[32.5,14,32.5,31,4]], PASO=2.2
  function guardiaEn([x0,y0,x1,y1,fase],t){
    const L=Math.hypot(x1-x0,y1-y0), u=(t/1000*PASO+fase)%(2*L), ida=u<L, k=(ida?u:2*L-u)/L
    return {x:x0+(x1-x0)*k,y:y0+(y1-y0)*k,dx:Math.sign(x1-x0)*(ida?1:-1),dy:Math.sign(y1-y0)*(ida?1:-1)}
  }
  // El encargo que se está haciendo por la calle: {titulo,metas:[sitios],hechas,guardias,noche,desde,salida,alTerminar}
  let juego=null
  const enPueblo=()=>s.lugar===PUEBLO
  const alcance=()=>s.barragan.vistas>=3?3:4.5
  const patrullas=()=>juego&&!s.barragan.ayudaRonda?juego.guardias.map(n=>guardiaEn(RONDAS[n],ahora()-juego.reloj)):[]
  const faltan=()=>juego.metas.filter(m=>!juego.hechas.includes(m))
  const marcados=()=>!medalla()&&typeof ROSALIA!=='undefined'?ROSALIA.marcas():[]
  const buscandoTestigos=()=>s.barragan.paso===0&&(s.barragan.pistas?.length||0)<3
  // Adónde toca ir ahora, si es una puerta o la plaza.
  const toca=()=>juego?faltan()[0]:buscandoTestigos()?undefined:actual()?.[1]??despuesDe()?.[0]
  const puertaDe=i=>i===4?LUGARES[PUEBLO].puntos.luz:LUGARES[PUEBLO].puertas.find(p=>p.visita===i)
  function preparar(){
    if (!Number.isInteger(s.barragan?.paso) || s.barragan.paso<0 || s.barragan.paso>camino.length) {
      s.barragan = {paso:0,favores:{},sitio:4,prensa:'',voz:'',apuntes:[]}
    }
    const amigos = [...new Set(['barragan','julian','escolta',...pobladores,'maru','chelo','ayari','yaco','cocinera','abuelo',...s.heroes.map((_,i)=>equipos[i]==='lider'?s.lider:equipos[i])])].filter(Boolean)
    pide(...[...nombres,'jefe','mercado-libre'].map(id=>'barragan-'+id),'lucha-barragan','enfado-barragan',...amigos.flatMap(id=>['cara-'+id,'habla-'+id,'anda-'+id]),...hojasDuelo().map(h=>h[0]))
    if(medalla())entregar()
  }
  // De vuelta a la calle; con destino, el grupo echa a andar hacia allá.
  function calle(destino){
    RONDA.cerrar()
    if(!enPueblo())return
    poblar()
    if(destino!==undefined){const p=puertaDe(destino);irA(p.x,p.y)}
  }
  // Quien vive y vigila en la calle.
  function gente(l){
    if(l.id!==PUEBLO||juego&&juego.de!==s.barragan)juego=null
    if(l.id!==PUEBLO)return []
    preparar()
    const p=l.puntos, en=(q,id,nombre,dice,rosalia,n)=>({id,nombre,dice,x:q.x,y:q.y,rosalia,n})
    const lista=[en(p.luz,'nina','Luz Marina','',juego&&!juego.metas.includes(4)?'callada':'luz')]
    if(medalla())fiesta.forEach((q,n)=>lista.push(en(p.fiesta[n],...q,'fiesta',n)))
    else if(!juego){
      testigos.forEach((q,n)=>lista.push(en(p.calle[n],...q,'testigo',n)))
      p.guardias.forEach(q=>lista.push(en(q,'escolta','Escolta','Circulen, circulen. Aquí nadie se reúne sin permiso del comandante.','guardia')))
    }
    return lista
  }
  function hablar(v){
    const g=v.g, b=s.barragan
    if(!g.rosalia)return false
    if(g.rosalia==='luz'){entrar(4);return true}
    if(g.rosalia==='callada'){say('0:Yo no los vi. Y si me preguntan, tampoco los oí.',g.id,g.nombre,v);if(juego?.desde===4)dialogue.luego=()=>entrar(4);return true}
    say((g.rosalia==='guardia'?'2:':g.rosalia==='fiesta'?'1:':'3:')+g.dice,g.id,g.nombre,v)
    if(g.rosalia==='testigo'&&buscandoTestigos()&&!(b.pistas??=[]).includes(g.n)){
      b.pistas.push(g.n)
      b.apuntes.push('Testimonio de '+g.nombre+': «'+g.dice+'»')
      save()
      avisar(b.pistas.length<3?'◆ Testimonios: '+b.pistas.length+' de 3.':'◆ Ya son tres. Luz Marina los espera en la plaza.')
    }
    return true
  }
  // Tocar una puerta: en medio de un encargo cuenta como entrega; si no, se visita.
  function entrar(i){
    if(!juego){visitar(i);return}
    if(faltan().includes(i)){
      juego.hechas.push(i)
      if(faltan().length){sound('win');avisar('◆ Listo en '+lugares[i][0]+'. Falta: '+faltan().map(m=>lugares[m][0]).join(', ')+'.');return}
      const {alTerminar}=juego
      juego=null;poblar();alTerminar()
    }else if(i===juego.desde)MENU.abrir(juego.titulo,[{n:'Seguir con el encargo'},{n:'Dejarlo para luego',f:()=>{juego=null;poblar();visitar(i)}}])
    else avisar(juego.metas.includes(i)?'Ahí ya pasaron.':'Esa puerta no es. Falta: '+faltan().map(m=>lugares[m][0]).join(', ')+'.')
  }
  // La linterna alcanza a quien se le cruce por delante.
  function rondar(){
    if(!juego||!enPueblo()||mode!=='world'||dialogue||RONDA.abierto()||MENU.abierto)return
    const b=s.barragan
    if(!patrullas().some(q=>{const a=(s.x-q.x)*q.dx+(s.y-q.y)*q.dy;return a>-.4&&a<alcance()&&Math.abs((s.x-q.x)*q.dy-(s.y-q.y)*q.dx)<.8}))return
    b.vistas=(b.vistas||0)+1
    Object.assign(s,juego.salida);juego.reloj=ahora()
    stride=ruta=null;estela=[];rastro=[];sound('timbre')
    avisar('«¡Alto ahí!». Se escabullen y vuelven a empezar.')
    if(b.vistas%3===0&&!b.ayudaRonda)MENU.abrir('La ronda ya los conoce',[{n:'Que Yuraima los entretenga',f:()=>{b.ayudaRonda=true;save();avisar('Yuraima sacó el café y los guardias se quedaron conversando.')}},{n:'Intentarlo otra vez'}])
    save();sync()
  }
  // Lo que indica la flecha del mapa: [x, y, texto]
  function rumbo(){
    if(!enPueblo())return s.sigue==='rosalia'&&!medalla()?[null,null,s.barragan?'Santa Rosalía · '+objetivo():'Tome un por puesto a Santa Rosalía, entre Guanare y El Samán']:null
    if(!s.barragan)return null
    if(buscandoTestigos()&&!juego){
      const n=testigos.map((_,n)=>n).filter(n=>!s.barragan.pistas?.includes(n)).map(n=>LUGARES[PUEBLO].puntos.calle[n]).sort((a,b)=>dist(a,s)-dist(b,s))[0]
      return [n.x,n.y,'El pueblo anda callado. Escuche a tres vecinos en la calle · '+(s.barragan.pistas?.length||0)+' de 3']
    }
    const i=toca()
    if(i===undefined)return null
    const p=puertaDe(i)
    return [p.x,p.y,juego?juego.titulo+' · Falta: '+faltan().map(m=>lugares[m][0]).join(', '):objetivo()]
  }
  function llama(g){
    if(g.rosalia==='testigo')return !juego&&buscandoTestigos()&&!s.barragan.pistas?.includes(g.n)?'#8fd0ff':null
    return g.rosalia==='luz'?toca()===4?oro:marcados().includes(4)?jade:null:null
  }
  // El haz de las linternas va en el suelo, debajo de la gente.
  function suelo(g){
    if(!enPueblo()||!s.barragan)return
    for(const q of patrullas()){
      const X=Math.round(q.x*T+16), Y=Math.round(q.y*T+16), L=alcance()*T
      for(let i=8;i<L;i+=4){
        const a=6+Math.round(i*.17)
        g.fillStyle=i>L-24?'#ffe88a40':'#ffe88a78'
        if(q.dx)g.fillRect(X+(q.dx>0?i:-i-4),Y-a,4,a*2);else g.fillRect(X-a,Y+(q.dy>0?i:-i-4),a*2,4)
      }
    }
  }
  // En el balcón, el comandante no para de hablarle a la calle. Va delante de la fachada, cortado por la baranda.
  function balcon(){
    if(!enPueblo()||!s.barragan||medalla()||juego?.noche)return
    const {balcon:{px,py},baranda}=plano().puntos, im=ART['barragan-jefe'], t=motion.matches?0:ahora()
    if(!im||!seVe(px,py,96))return
    const gesto=Math.hypot(s.x*T+16-px,s.y*T-py)<150?3:[1,2,4][Math.floor(t/900)%3], boca=Math.floor(t/170)%5%2
    spr(ctx,im,64*gesto,boca?64:0,64,baranda.y+2-(py-63),px-32,py-63)
  }
  function figuras(l){
    if(l.id!==PUEBLO||!s.barragan)return []
    const r=[]
    for(const q of patrullas()){
      const X=Math.round(q.x*T+16), Y=Math.round(q.y*T+28)
      r.push({x:X,y:Y,dibuja(){halo(X+q.dx*14,Y-16+q.dy*8,1.6,.6);oval(ctx,X,Y,10,4,'#1a113070');caminante(ctx,'escolta',X,Y,ahora(),1,q.dx?(q.dx<0?1:2):q.dy<0?3:0)}})
    }
    for(const p of l.puertas)if(p.visita!==undefined){
      const color=toca()===p.visita||juego&&faltan().includes(p.visita)?oro:!juego&&marcados().includes(p.visita)?jade:null
      if(color)r.push({x:p.x*T+16,y:p.y*T+40,dibuja(){if(!dialogue)SITIOS.seña(p.x*T+16,p.y*T-34,color,p.x)}})
    }
    return r
  }
  // Alguien de fuera les habló del pueblo: queda en La Senda.
  const oido=()=>{s.av.rosalia=1;s.sigue='rosalia';save()}
  // Las seis partes de la campaña, hasta la que toca, para La Senda.
  const pasos=()=>{const n=actual()?.[0]??6;return [...misiones.slice(0,n+1).map((d,i)=>({d,va:i<n})),...n<6?[{d:objetivo(),va:false}]:[]]}
  const deNoche=()=>!!juego?.noche&&enPueblo()
  function notas(volver=RONDA.regreso){
    preparar()
    const b=s.barragan
    const lista=misiones.map((m,i)=>((actual()?.[0]??6)>i?'✓ ':actual()?.[0]===i?'◆ ':'· ')+m)
    const diario = [...lista,'',...b.apuntes]
    if(medalla())diario.push('Medalla de la Dignidad · quien la lleve puesta no sufre miedo ni aturdimiento.')
    else diario.push('','Ayude a los vecinos: cada uno que ayude le quita apoyo a Barragán. La seña verde sobre una puerta marca un encargo.',...(typeof ROSALIA!=='undefined'?ROSALIA.notas():[]))
    RONDA.mostrar({titulo:'Santa Rosalía',subtitulo:ayudados()+' de '+TOTAL+' vecinos · '+etapa(),
      texto:diario.join('\n'),acciones:[],volver})
  }
  const gestoHumor=t=>[4,3,discursea(t),1,4][(s.barragan.humor||0)%5]
  function visita(g,t,i,id){
    const liberadas={0:'clase',1:'concejo',4:'mural',7:'mercado-libre',8:'refugio'}
    const lamina=medalla()&&liberadas[i]||lugares[i][2]
    fondo(g,lamina)
    if(i===4){
      if(medalla())pobladores.forEach((id,j)=>caminante(g,id,[52,116,180,244,396,460,524,588][j],246+j%2*12,t+j*95,2))
      else for(const x of [66,574])caminante(g,'escolta',x,262,0,2)
    }
    if(i===0&&medalla())[134,226,414,506].forEach((x,j)=>caminante(g,j%2?'nina':'nino',x,250,0,2))
    if(i===7&&medalla())[['andina',122,262],['llanero',500,264],['nina',566,272]].forEach(([q,x,y],j)=>caminante(g,q,x,y,t+j*130,2))
    if(id==='barragan')cuerpo(g,gestoHumor(t),320,286)
    else caminante(g,id,320,284,0,2)
    caminante(g,s.lider,226,312,0,2,2)
    caminante(g,'maru',414,312,0,2,1)
  }
  // Recuerdos que se descubren examinando el mobiliario.
  const objetos=[
    [205,76,'Globo terráqueo','Una aguja con hilo rojo une Santa Rosalía y una ciudad al otro lado del mar. «Mi hermana», escribió Luz con letra de molde.'],
    [434,112,'Banda de gala','En el dobladillo asoma un turpial de hilo. Yuraima bordó detrás los nombres de las veintitrés costureras del barrio.'],
    [364,87,'Radio de pilas','Julián pegó al radio un papelito. «La Candelita, 94.7. Los domingos a las cinco transmiten el juego de mamá».'],
    [179,189,'Máquina de coser','El cajoncito de las agujas guarda un botón de nácar por cada uniforme regalado. Hace años que no cierra.'],
    [318,104,'Pedestal','Detrás del caballo hay una marca diminuta. «Hasta aquí llegó el agua». Fue el año en que todo el pueblo se mudó al segundo piso de la escuela.'],
    [52,220,'Arpa','En la caja de resonancia se lee «A mi Lolo». El comandante la dejó aquí el día que decidió que tocar era cosa de muchachos.'],
    [204,87,'Prensa de pedal','Entre dos rodillos aparece una invitación amarillenta a una verbena de la escuela, de hace muchos años. Actuaba un niño prodigio del arpa llamado Eulogio.'],
    [289,105,'Nevera','Una etiqueta desteñida todavía ofrece helados de bolsita. La guanábana costaba el doble porque a Néstor le daba una flojera tremenda sacarle las semillas.'],
    [95,117,'Piano','En la banqueta, un sobre para Clara. «Maestra, yo hice el dibujo del caballo. Quería que usted se acordara de mí». Nunca lo entregó.']
  ]
  function escena(i,texto,acciones=[],opciones={}){
    const [id,nombre]=opciones.persona||paisano(i)
    const [x,y,detalle,historia]=objetos[i]
    const mirar=()=>escena(i,historia,[['Volver a la conversación',()=>escena(i,texto,acciones,opciones)]],
      {persona:['maru','Maru'],pie:detalle,leyendo:true})
    const observar=!opciones.leyendo&&!opciones.tocar
    const extras=observar?[['Mirar · '+detalle,mirar]]:[]
    RONDA.mostrar({
      titulo:lugares[i][1],subtitulo:etapa(),texto:nombre+' · '+texto,
      acciones:[...acciones,...extras,['Salir a la calle',volver]],
      volver, tocar:opciones.tocar||(observar?(u,v)=>{if(Math.hypot(u-x,v-y)<57)mirar()}:undefined),
      pintar(g,t){
        visita(g,t,i,id)
        if(observar){
          const dy=motion.matches?0:Math.round(Math.sin(t/350)*3)
          bloque(g,x-11,y-42+dy,22,25,tinta,oro)
          letras(g,'?',x,y-22+dy,22,oro,21,'center')
        }
        opciones.pintar?.(g,t)
        bloque(g,2,322,636,92,'#34253e',oro)
        rostro(g,id,10,318,t)
        letras(g,nombre,112,354,510,oro,26)
        letras(g,opciones.pie||lugares[i][0]+' · '+(medalla()?'Medalla de la Dignidad':ayudados()+' de '+TOTAL+' vecinos'),112,393,507,jade,22)
      }
    })
  }
  function avanzar(aviso,persona){
    const b=s.barragan
    b.paso++
    b.sub=0
    b.apuntes.push(aviso)
    save()
    const destino=actual()[1]
    escena(b.sitio,aviso+' '+objetivo(),[['Ir a '+lugares[destino][0],()=>calle(destino)]],persona?{persona}:{})
  }
  const bien=(n,dice,persona)=>[n,()=>avanzar(dice,persona)]
  function opcion(i,n,dice){
    return [n,()=>escena(i,dice,[['Intentar de nuevo',()=>visitar(i)]])]
  }
  const vecinos = [
    '{Mijito|Mijita}, hace un mes yo enseñaba fracciones con una arepa. Ahora me dicen que el salón hace más falta para guardar sacos.',
    '¡Epa! ¿Y estos quiénes son, compatriotas? Aquí cada quien piensa lo que le da la gana, ¡faltaba más! Siempre y cuando piense como yo.',
    'Me mandaron pa’cá de Guanare. El jueves llamé a mi mamá y le conté que por fin tengo cama. Que no duermo fue lo que no le dije.',
    'Aquí el que tiene dos cambures cuelga uno en la reja. Ahorita también cambiamos uniformes de la escuela y zapatos de pelotero.',
    'Antes me regañaban por cantar a la hora de la siesta. Ahora echo de menos que me regañen.',
    'Aquí creció don Eulogio. Mientras leía las dedicatorias de la tarde, él hacía los mandados. Ahora quiere que hasta las dedicatorias sean para él.',
    'Yo hacía talonarios, estampitas de primera comunión y cartones de bingo. Ahora trabajo bajito. Vaya a saber uno si la tinta hace ruido.',
    'Por esta puerta salían a diario veinte empanadas y una de ñapa pa’l primero. Ya ni aceite nos queda.',
    'En esa piscina cabría todo el equipo infantil. Tiene nueve estatuas de él mismo y un cuartico con plata pa’ una décima.'
  ]
  const despues = [
    '¡Pasen! Hoy leemos el cuento de una niña que pintaba casas para poder volver a ellas. Luz Marina escribió el final.',
    'El concejo se reúne los miércoles. La primera votación fue para bajar las nueve estatuas. La segunda, para ver quién las iba a cargar.',
    'Anoche llamé a mi mamá. Le dije la verdad. Durmió mejor que yo. Me toca declarar mañana, y aquí estoy.',
    'Ahora, en ese patio, cosemos los trajes para el acto de fin de año. El de araguaney es un gentío de botones amarillos.',
    '¡Epa! ¿Ve ese mural? Yo pinté la mata de mango. El que está subido, con los interiores rotos, es mi primo.',
    '¿Cómo que por dónde empezamos? ¡Por el cumpleaños de mi abuela, que ya van dos años sin mandarle el saludo!',
    '¿Le guardo una copia del primer periódico del pueblo? No me quedó ni una. Le guardo un abrazo, pues.',
    '¡Hay empanadas! Y hoy la de ñapa es pa’ usted. Cuídese, que el cazón sale hirviendo.',
    'Ahora la quinta es una casa de descanso para familias del hospital. A los muchachos les estoy enseñando a nadar.'
  ]
  const favores={
    3:['Un uniforme que crece','A Pedrito le quedan los pantalones por la rodilla. La mamá le dejó cuatro dedos de tela doblada en el ruedo. ¿Cómo hacemos?','Soltar el ruedo','Cortar las mangas','Yuraima remienda el uniforme y cose banderines. Se reduce el poder de la orden de Barragán.'],
    4:['Un mural para Luz','Guardé tiza azul y amarilla. ¿Qué mezclo para las hojas del mango?','Azul y amarilla','Azul y blanco','El barrio recuerda el mural de Luz. Los aplausos pierden fuerza.'],
    7:['La merienda','Quedan tres arepas y seis carajitos jugando pelota. ¿Cómo hacemos pa’ que coman parejito?','Seis mitades','Cuatro cuartos','Néstor comparte la merienda. Hay una cura extra durante el duelo.']
  }
  function favor(i){
    const [nombre,texto,acierto,fallo,logro]=favores[i]
    const opciones=[[acierto,()=>{
      s.barragan.favores[i]=true
      s.barragan.apuntes.push(logro)
      save()
      escena(i,logro,[['Seguir hablando',()=>visitar(i)]])
    }],[fallo,()=>escena(i,'¡Ay, no! Piénselo otra vez, que esto tiene su truco.',[[nombre,()=>favor(i)]])]]
    escena(i,texto,i===4?opciones:opciones.reverse())
  }
  function visitar(i){
    const b=s.barragan
    b.sitio=i
    if(b.duelo && i===1){batalla();return}
    const turno=i===actual()?.[1],tarea=favores[i]
    const acciones=[]
    if(tarea&&!b.favores[i]&&!medalla())acciones.push(['Favor · '+tarea[0],()=>favor(i)])
    // Encargos de los demás vecinos (rosalia.js) y lo que viene después de liberar el pueblo (rosalia-despues.js).
    if(!medalla()&&typeof ROSALIA!=='undefined')acciones.push(...ROSALIA.favor(i))
    if(medalla()&&typeof ROSALIA_DESPUES!=='undefined')acciones.push(...ROSALIA_DESPUES.tareas(i))
    if(!turno){
      if(!medalla())acciones.push(['Ir a '+lugares[actual()[1]][0],()=>calle(actual()[1])])
      if(i===1&&!medalla()){despacho(b.humor||0,acciones);return}
      escena(i,medalla()?dicho(i,true)||despues[i]:i===2&&b.paso>=11?'Ya declaré. Ahora falta que Eulogio entregue las llaves. Vayan, que yo de aquí no me muevo.':dicho(i)||vecinos[i],acciones)
      return
    }
    switch(b.paso){
      case 0:
        if((b.pistas?.length||0)<3){
          escena(i,'¿Ustedes vienen del otro lado del río? Yo sola no hablo. Arrímense a tres vecinos en la calle; si ellos se atreven, yo también.',[['Salir a escuchar',()=>calle()],...acciones])
          break
        }
        escena(i,'Bajito, que hasta el caballo de Bolívar tiene oídos. El comandante compró la radio, cerró la escuela y mandó a coser su cara en todas esas banderas.',[
          bien('¿Quién las cosió?','Luz señala la casa del chinchorro. «Yuraima borda un turpialcito amarillo en todo lo que hace. Fíjese».'),
          ...acciones])
        break
      case 1:
        escena(i,'Don Eulogio llegó ofreciendo arreglar el puente. Ahí sigue el hueco, con una placa que dice que ya lo arregló. La maestra Clara da clases aquí, entre la ponchera y el limonero.',[
          bien('Hablar con la maestra','Clara dejó los libros en el baúl que está justo debajo del mapa: el cuarto contando desde la ventana, en la fila de arriba.',['abuela','Maestra Clara']),
          ...acciones])
        break
      case 2: escuela(acciones);break
      case 3:
        if(b.sub)escena(i,'¡Repartidos y sin un rasguño! Venga acá. ¿Qué es esta hojita que se quedó entre las páginas? El muchachito de Néstor hace las cuentas del mercado en los márgenes.',[
          bien('Calcar la nota','La nota dice que descargaron doce sacos de maíz. El dibujo de una estrella de ocho puntas se repite en todas las guías.',['abuela','Maestra Clara'])],{persona:['abuela','Maestra Clara']})
        else escena(i,'¡Los libros! Ay, Dios, pero aquí no pueden quedarse todos juntos. Esta noche van uno por casa: el barrio, la radio y el mercado. Que no los vea la ronda.',[
          ['Salir de noche a repartir',()=>reparto('Libros bajo el brazo',[3,5,7],[0,1],'Toque cada casa marcada. Si un guardia los alumbra con la linterna, vuelven a empezar.',()=>{b.sub=1;save();visitar(3)})],
          ...acciones],{persona:['abuela','Maestra Clara']})
        break
      case 4:
        escena(i,'Mire la libreta. Entraron doce sacos. Repartimos tres entre las familias y aquí quedan dos. ¿Cuántos faltan? El camión subió derechito pa’ la quinta.',[
          opcion(i,'Cinco sacos','Esos son los que sí sabemos dónde están. Cuente los que nos faltan.'),
          bien('Siete sacos','Siete sacos se esfumaron. La libreta marca una estrella de ocho puntas.'),
          opcion(i,'Nueve sacos','Ahí, a mis pies, quedan dos. También hay que contarlos.'),
          ...acciones])
        break
      case 5:
        if(!b.sub){estatuas(acciones);break}
        escena(i,'¡Ese es el papel! Las guías salen con el sello de los botones de Barragán y el número que le falta al mercado. ¿Cuál busca?',[
          opcion(i,'Estrella de 7 · guía 8','La insignia en el retrato tiene ocho puntas.'),
          opcion(i,'Estrella de 8 · guía 12','Doce llegaron al pueblo. Mire cuántos salieron del mercado.'),
          bien('Estrella de 8 · guía 7','Altagracia rescata el recibo. Firma Julián Reyes. Al dorso, una frase escrita a lápiz. «Que nadie vuelva a llamarme Lolo. Que nunca olviden mi nombre».'),
          ...acciones])
        break
      case 6:{
        const volantes=()=>reparto('Volantes de madrugada',[0,3,5,7],[0,1,3],'Un volante por puerta: escuela, barrio, radio y mercado. Ojo con las linternas.',()=>avanzar(b.prensa==='La guía firmada'?'El pueblo conoce la firma del soldado. Tendrá que explicar por qué obedeció.':'Los volantes corren sin señalar al soldado. Su testimonio ayudará a demostrar lo que falta.'))
        if(b.sub){escena(i,'La tinta todavía mancha. «'+b.prensa+'», en primera plana. Falta que amanezca en cada puerta.',[['Salir a repartir',volantes],...acciones]);break}
        const imprimir=tipo=>[tipo,()=>{b.prensa=tipo;b.sub=1;save();visitar(6)}]
        escena(i,'La prensa de mi papá tiene más años que el samán y sigue aquí. Con esta tinta me alcanza para una tirada. ¿Qué ponemos en primera plana?',[
          imprimir('La guía firmada'),imprimir('Las cuentas sin nombres'),...acciones])
        break
      }
      case 7: b.sub?emisora(944,acciones):cables([],acciones);break
      case 8:{
        const emitir=(quien,t)=>[quien,()=>{b.voz=quien;avanzar(t)}]
        escena(i,'¡Buenos días, Santa Rosalía! Soy Ninoska. Ay, mandé a buscar café y me trajeron agua de azúcar. Me tiembla hasta la voz. Hay dos llamadas en espera. ¿A quién le doy paso?',[
          emitir('Clara','La maestra lee los nombres de los alumnos que esperan volver. El pueblo se planta firme contra las cadenas.'),
          emitir('Néstor','El bodeguero canta las cuentas. El pueblo se organiza para recuperar lo expropiado.'),...acciones])
        break
      }
      case 9: convencer(b.sub||0,acciones);break
      case 10:
        if(!b.sub){
          escena(i,'Julián quiere hablar, pero con la plaza vacía no vale. Vayan puerta por puerta: la escuela, el barrio, la imprenta y el mercado. Los de la ronda andan sueltos.',[
            ['Convocar al pueblo',()=>reparto('Puerta por puerta',[0,3,6,7],[1,2,4],'Toque cada puerta para avisar. Si la ronda los alcanza, hay que empezar otra vez.',()=>{b.sub=1;save();visitar(4)},false)],
            ...acciones],{persona:['julian','Julián Reyes']})
          break
        }
        escena(i,'Ahí están todos. Pues sí: Barragán era el muchacho de los recados. Un hombre sin cara le prometió un monumento por cada nombre que borrara del pueblo. Y él empezó por el de su mamá, que lo llamaba Lolo.',[
          bien('Dejar que Julián declare','Cae la primera pancarta. En el balcón de la alcaldía, una sombra se despega del comandante. ¡El Olvido ha estado escuchando!'),...acciones],{persona:['julian','Julián Reyes']})
        break
      case 11:
        const sueltos=typeof ROSALIA!=='undefined'?ROSALIA.faltan():0
        escena(i,'¿Entrar en mi despacho? ¡Pero si el pueblo entero es mi despacho, camarita! Pasen, pasen, y vayan avisando en su casa que no los esperen ni hoy ni mañana. ¡Que enciendan todas las radios! Voy a decir unas palabritas… y esta cadena no la apaga nadie, ¿oyeron? ¡Nadie!\nContraataquen en la pausa, cúbranse ante el gran discurso y junten voces para el golpe del pueblo.'+(sueltos?'\nOjo: en el cuaderno '+(sueltos===1?'queda un asunto':'quedan '+sueltos+' asuntos')+' de vecinos sin atender. Cuando caiga Barragán ya no se podrán hacer.':''),[
          ['Enfrentar a Barragán',comenzarDuelo],['Revisar los favores',()=>notas(()=>visitar(1))],...acciones])
        break
    }
  }
  // Un encargo por la calle: tocar unas puertas sin que alumbren las linternas.
  function reparto(titulo,metas,guardias,texto,alTerminar,noche=true){
    const b=s.barragan
    b.vistas=0;delete b.ayudaRonda
    juego={de:b,titulo,metas,guardias,noche,hechas:[],alTerminar,desde:b.sitio,reloj:ahora(),salida:{x:s.x,y:s.y}}
    save()
    calle(guardias.length?undefined:metas[0])
    avisar('◆ '+texto)
  }
  // El humor del comandante da vueltas: de la risa al regaño en un suspiro, y siempre en cadena.
  function despacho(n,acciones){
    const b=s.barragan
    const dichos=[
      dicho(1)||'¡Epa, epa, epa! ¿Y estos muchachitos? ¡Vengan acá! ¿Usted cómo se llama, camarita? ¿Y de dónde viene? Fíjense ustedes, compatriotas, qué cosa tan bonita: se vinieron caminando desde la frontera nada más que pa’ conocerme a mí.',
      'Aquí cada quien piensa lo que le da la gana, ¡faltaba más! Siempre y cuando piense como yo. ¡Secretario! ¿Y ese sombrero? ¿De quién es ese sombrero tan bonito? ¿Suyo? Era suyo, camarita. ¡Exprópiese!',
      'Voy a ser breve, ¿oyó? Punto número uno, de cuarenta y ocho. Estaba yo muchachito, allá en la quebrada, sin zapatos, y mi abuela me dice: «Eulogio…». ¿Ya se los conté? Bueno, no importa, se los cuento otra vez. ¿Por dónde iba? Ah, sí: punto número uno.',
      '«Yo soy como el gavilaaaán, que no pide permiso pa’ volaaar…». ¡Ja! ¿Verdad que canto sabroso? ¡Digan que sí, pues! A ver, jefe de aguas, párese. ¿Usted por qué no se está riendo? ¿Y el agua de la calle Miranda? ¡Eso era pa’ ayer! Siéntese. No, mejor quédese parado.',
      'El puente va, compatriotas. ¡Anótenlo! El puente va, y va con mi estatua en la punta. Que me critican el puente… ¡Que me lo critiquen! ¿Que no hay puente? Por ahora no hay puente. ¡Pero hay placa!']
    b.humor=n%dichos.length
    const otra=k=>()=>despacho(b.humor+k,acciones)
    escena(1,dichos[b.humor],[['Aplaudirle',()=>{b.humor=0;escena(1,'¡Eso es! ¡Más duro, que no oigo! ¡Que se oiga hasta en la capital del estado! Así me gusta la juventud, compatriotas. Secretario, anote: estos muchachitos quedan nombrados Aplaudidores de Primera… con sueldo de Segunda.',acciones)}],
      ['No aplaudir',()=>{b.humor=1;escena(1,'¿Y ese silencio? Ajá… ¿Ustedes oyeron ese silencio, compatriotas? ¡Ese silencio viene de afuera! ¡Ese silencio está pago! Me lo anotan con nombre y apellido. A mí la historia me va a recordar, ¿oyó? ¡Aunque tenga que escribirla yo mismo!',acciones)}],
      ['Seguir oyendo',otra(1)],...acciones])
  }
  // Seis estatuas y un recibo: hay que mirar los gestos.
  function estatuas(extra=[]){
    const b=s.barragan, XS=[56,120,184,456,520,584]
    const probar=n=>{
      if(n===4){b.sub=1;save();visitar(8);return}
      escena(8,'Hueca no está: esa suena a ladrillo. Fíjese en los brazos, {mijo|mija}. Yo les quito el polvo todos los días.',[['Buscar otra vez',()=>estatuas(extra)]])
    }
    escena(8,'Los sacos ni los he olido. Pero el recibo lo escondieron aquí mismo: dentro de la única estatua que abre los brazos como si repartiera algo.',
      [...XS.map((_,n)=>['Estatua '+(n+1),()=>probar(n)]),...extra],{
        pintar(g){XS.forEach((x,n)=>{bloque(g,x-11,301,22,18,tinta,oro);letras(g,String(n+1),x,316,18,oro,17,'center')})},
        tocar(x,y){const n=XS.findIndex(c=>Math.abs(x-c)<30);if(n>=0&&y>200&&y<322)probar(n)}
      })
  }
  // Los cables del transmisor, antes de buscar la frecuencia.
  // Consola de metal gastado, en píxeles de 2×2: marco, bisel, tornillos y rejilla.
  function consola(g,x,y,w,h){
    const c=(k,a,b,m,n)=>{g.fillStyle=k;g.fillRect(a,b,m,n)}
    c('#160c2c70',x+6,y+h,w,6)
    c(tinta,x-2,y-2,w+4,h+4);c('#5c5470',x,y,w,h);c('#a8a0b4',x,y,w,2);c('#a8a0b4',x,y,2,h);c('#3a3048',x,y+h-4,w,4);c('#3a3048',x+w-4,y,4,h)
    for(let j=6;j<h-8;j+=4)for(let i=6+j%8;i<w-8;i+=8)if((i*7+j*13)%11<4)c((i+j)%3?'#524a66':'#6a6280',x+i,y+j,2,2)
    for(const [a,b] of [[6,6],[w-12,6],[6,h-14],[w-12,h-14]]){c(tinta,x+a,y+b,6,6);c('#d8d0dc',x+a,y+b,4,4);c('#77708a',x+a+2,y+b+2,2,2)}
  }
  function cables(puestos=[],extra=[]){
    const b=s.barragan, colores=[['Rojo','#e05048'],['Amarillo','#f7be46'],['Azul','#4c8cd8']]
    const poner=nombre=>{
      const n=[...puestos,nombre]
      if(n.at(-1)!==colores[n.length-1][0]){escena(5,'¡Chispazo! Huele a cabello quemado. Otra vez desde el primer borne.',[['Volver a empezar',()=>cables()]]);return}
      if(n.length===3){b.sub=1;save();emisora();return}
      cables(n,extra)
    }
    escena(5,'La ronda nos arrancó los cables. Mi abuelo decía: por la izquierda entra la corriente, colorada como brasa; en el medio va la voz, amarillita como canario; y la tierra a la derecha, que es azul cuando llueve.',
      [...colores.map(([n])=>[n,()=>poner(n),puestos.includes(n)]),...extra],{pie:'Bornes conectados: '+puestos.length+' de 3',
        pintar(g,t){
          consola(g,96,190,448,96)
          ;['IZQUIERDA','MEDIO','DERECHA'].forEach((n,i)=>{
            const x=176+i*144
            // Borne: tuerca de bronce con su hueco; el cable baja en curva y brilla por la izquierda.
            for(const [k,a] of [[tinta,18],['#8a5a2c',16],['#e8b850',14],['#a86a24',10],[tinta,8]])for(let q=-a;q<a;q+=2){const m=Math.abs(q)>a-5?a-4:a;g.fillStyle=k;g.fillRect(x-m,222+q,m*2,2)}
            if(puestos[i])for(let q=0;q<66;q+=2){const m=x-6+Math.round(Math.sin(q/20)*4)*2;for(const [k,a,w] of [[tinta,-2,16],[colores[i][1],0,12],['#fff2c0',2,2],['#21192b55',8,4]]){g.fillStyle=k;g.fillRect(m+a,218+q,w,2)}}
            else if(!motion.matches&&t%700<350&&i===puestos.length)bloque(g,x-5,217,10,10,jade)
            letras(g,n,x,262,120,marfil,15,'center')
          })
        }})
  }
  // Julián no se convence con una sola frase.
  function convencer(ronda=s.barragan.sub||0,extra=[]){
    const b=s.barragan
    const vueltas=[
      [(b.prensa==='La guía firmada'?'Ya todo el mundo vio mi firma.':'En el papel me cuidaron el nombre.')+' Yo llevé esos sacos a la quinta. En mi casa no se desayuna desde el martes. Si hablo, ¿quién me cree?',
        ['Usted no tiene la culpa de nada','Con el recibo y la libreta, le creen','Si no habla, lo publicamos igual'],1],
      ['¿Y mi hermano? Él cree que aquí estoy cuidando al pueblo. Me da una pena que no quepo en la gorra.',
        ['Cuéntele usted, antes que se lo cuente otro','Eso se le olvida a la semana','Dígale que lo obligaron y ya'],0],
      ['Está bien. Pero solo, en esa plaza, me tiemblan las rodillas. ¿Qué hago?',
        ['Que se quede callado','Lea un papel y corra','Que lo cuente en la plaza, con nosotros al lado'],2]
    ]
    const [texto,opciones,bueno]=vueltas[ronda]
    escena(2,texto,[...opciones.map((o,n)=>[o,()=>{
      if(n!==bueno){escena(2,'Julián se cala la gorra hasta las cejas. «No, vale. Así no». Espera un rato y vuelve a mirarlos.',[['Intentarlo con calma',()=>convencer(ronda)]]);return}
      if(ronda<2){b.sub=ronda+1;save();convencer(ronda+1);return}
      avanzar('Julián entrega la lista de los depósitos y se quita la gorra. «Quiero que me oigan sin este uniforme».')
    }]),...extra],{pie:'Confianza de Julián '+'●'.repeat(ronda)+'○'.repeat(3-ronda)})
  }
  function escuela(extra=[]){
    const comprobar=n=>{
      if(n===3)avanzar('Dentro del baúl asoman el primer libro de lectura, un trompo y una flor de araguaney entre dos páginas.')
      else escena(0,n>3?'Esos son los de la fila de abajo. La maestra dijo pegado al mapa, en la de arriba.':'Aquí hay uniformes de gala y cajas de medallas. Cuente desde la ventana y busque el mapa.',[['Buscar otra vez',()=>escuela(extra)]])
    }
    const columnas=[80,176,400,496]
    escena(0,'La maestra dijo el cuarto desde la ventana, justo debajo del mapa. Toque el baúl o elija su letra.',[
      ...['A','B','C','D'].map((l,n)=>['Baúl '+l,()=>comprobar(n)]),...extra],{
      pintar(g){
        columnas.forEach((x,n)=>{
          bloque(g,x-13,130,26,25,tinta,oro)
          letras(g,'ABCD'[n],x,149,20,oro,21,'center')
        })
      },
      tocar(x,y){
        const n=columnas.findIndex(c=>Math.abs(x-c)<36)
        if(n>=0 && y>113 && y<273)comprobar(n+(y>208?4:0))
      }
    })
  }
  function emisora(dial=944,extra=[]){
    const ajustar = n=>emisora(Math.min(950,Math.max(940,n)),extra)
    const emitir = ()=>{
      if(dial===947)avanzar('«¡Al aire! Ninoska vuelve a la cabina. En cada ventana se enciende un radio».')
      else escena(5,'Pura estática. Afuera, en la fachada, todavía se lee nuestra frecuencia.',[['Seguir buscando',()=>emisora(dial,extra)]])
    }
    const frecuencia=(dial/10).toFixed(1)+' FM'
    escena(5,'¡Hay corriente! Pusieron un discurso grabado en todas las estaciones. Sintonice La Candelita para que podamos hablar en vivo.',[
      ['− 0,1',()=>ajustar(dial-1),dial<=940],['+ 0,1',()=>ajustar(dial+1),dial>=950],['Transmitir',emitir],...extra],{
        pie:frecuencia,
        pintar(g,t){
          consola(g,86,199,468,94)
          // Vidrio del dial, encendido por dentro.
          bloque(g,104,206,432,84,'#2c1c34',tinta)
          for(let j=0;j<78;j+=2){g.fillStyle=j<20?'#5a3440':j<48?'#4a2c40':'#3a2438';g.fillRect(107,209+j,426,2)}
          for(let i=0;i<11;i++){
            const x=120+40*i
            bloque(g,x,253,2,i%5?11:22,marfil)
            if(i%5===0)letras(g,(94+i/10).toFixed(1),x,286,54,marfil,16,'center')
          }
          letras(g,frecuencia,320,237,240,jade,30,'center')
          for(const [k,a,w] of [[tinta,-4,8],['#e05048',-2,4],['#ffb49c',-2,2]]){g.fillStyle=k;g.fillRect(120+40*(dial-940)+a,244,w,30)}
          if(!motion.matches && dial===947)bloque(g,474,214,10,10,t%700<350?oro:jade)
        },
        tocar(x,y){if(y>=215&&y<305)ajustar(940+Math.round((x-120)/40))}
      })
  }

  // Los golpes de Barragán son contra el ánimo del pueblo. La fase y los
  // recursos se conservan al cerrar, sin consumir vida ni objetos del viaje.
  const mandatos = {
    cadena:['Cadena de seis horas','Confunde y debilita el próximo golpe.',13],
    quitar:['¡Exprópiese!','Se lleva una merienda si queda alguna.',12],
    orden:['¡Escoltas, a mí!','Convoca escoltas que cortan el ataque.',17],
    aplauso:['¡De pie y aplaudiendo!','Levanta un escudo durante un turno.',12],
    promesa:['Promesas a montón','Recupera 14 de fuerza.',11],
    discurso:['El último discurso','Cúbrase. El comandante se agota después.',51],
    pausa:['Se quedó sin voz','¡Los ataques hacen el doble!',0]
  }
  // Lo que suelta con cada orden. Va rotando con los turnos.
  const arengas = {
    cadena:['«Compatriotas, muy buenas noches. Voy a ser breve». Tres horas después va por el saludo.','«A ver, jefe de abastos, párese. ¿Cuántas arepas se comió usted hoy? ¡Diga la verdad, que estamos en cadena!»','«Eso me recuerda un caballo que yo tenía… ¿Ya se los conté? No importa: se los cuento otra vez».'],
    quitar:['«¿Y eso tan bonito de quién es? ¿Suyo? Era suyo, camarita. ¡Exprópiese!»','«Fíjense ustedes: eso ahora es del pueblo. Y el pueblo, esta noche, soy yo».','«¡Exprópiese! ¿Que qué es? No sé. ¡Pero exprópiese!»'],
    orden:['«¡Epa! ¿Quién dejó entrar a esta gente? ¡Me buscan al responsable! Y si no hay, me nombran uno».','«¡Escoltas, firmes! Más firmes. ¡Más! Ahora sí, pues: procedan».','«Aquí mando yo hasta que se me canse la voz. Y a mí la voz no se me cansa».'],
    aplauso:['«¿Y ese aplausito? ¡Eso es un aplauso de flojos! Otra vez, y con cariño».','«Al primero que deje de aplaudir me le toman el nombre. Con cariño también».','«¡Qué bonito! Siento un calorcito aquí, compatriotas. ¡No me paren!»'],
    promesa:['«El puente va. ¡Anótenlo! Por ahora va en la maqueta».','«A cada familia, una vaca. Y a cada vaca, un retrato mío».','«Eso se los arreglo yo en tres meses. ¿Cuáles meses? Ya les avisará el almanaque».'],
    discurso:['«¡Y ahora sí empiezo, compatriotas, que lo de antes era la introducción!»','«¡Ni me callo, ni me canso, ni me siento! ¿Oyeron allá atrás?»'],
    pausa:['Se lleva la mano a la garganta. «Un cafecito… ¿Quién me trae un cafecito? Negrito y en taza grande».','«Por ahora… se me fue la voz. Por ahora, ¿oyeron?»']
  }
  const ruedas = [
    ['cadena','quitar','aplauso','orden'],
    ['orden','aplauso','promesa','cadena'],
    ['discurso','pausa','quitar','discurso','pausa']
  ]
  // Lo que el grupo lleva puesto ayuda en el duelo; lo expropiado no cuenta.
  const puestos=()=>equipos.flatMap((h,i)=>s.heroes[i]?.unido?Object.values(s.equipo?.[h]||{}).map(id=>({h,id})):[])
  const vivos=d=>puestos().filter(q=>!(d.req&&q.h===d.req.h&&q.id===d.req.id))
  const nombreObjeto=id=>COMERCIO.OBJETOS?.[id]?.n||id
  const dueno=h=>h==='lider'?s.heroes[0].n||'quien guía':h[0].toUpperCase()+h.slice(1)
  function comenzarDuelo(){
    const b=s.barragan, unidos=s.heroes.filter(h=>h.unido)
    const ayuda=unidos.reduce((n,h)=>n+Math.min(5,h.lv),0)
    const maximo=96+ayuda+apoyo()*9+encargos()*2
    b.duelo={animo:maximo,maximo,fuerza:300,fase:0,turno:0,voces:Math.min(5,apoyo()+Math.floor(encargos()/6)),confuso:false,escudo:0,
      comida:b.favores[7]?2:1,relato:'«¡Buenas noches, compatriotas! ¿Se oye? ¿Se oye allá atrás?» Su retrato se mueve. Una sombra quiere tragarse la plaza.'+(encargos()?' Detrás de usted vienen vecinos que no se olvidan de un favor.':'')}
    save()
    batalla()
  }
  const proxima=d=>ruedas[d.fase][d.turno%ruedas[d.fase].length]
  // El último golpe del grupo, para animarlo. No se guarda.
  const golpe={en:0,todos:false}
  function jugar(accion){
    const b=s.barragan,d=b.duelo
    golpe.en=accion==='golpe'||accion==='voces'?ahora():0
    golpe.todos=accion==='voces'
    const orden=proxima(d)
    const contar=accion==='voces', cubierto=accion==='cubrir'
    if((contar&&d.voces<3)||(accion==='curar'&&!d.comida))return
    const noticias=[]
    // Un vecino ayudado se mete una sola vez, cuando hace falta.
    const vecino=typeof ROSALIA!=='undefined'?ROSALIA.duelo(orden,d):{}
    if(vecino.dice){noticias.push(vecino.dice);d.fuerza=Math.max(0,d.fuerza-(vecino.golpe||0))}
    if(cubierto){
      d.voces=Math.min(5,d.voces+2)
      noticias.push('Se cubren y convocan a los vecinos.')
    }else if(accion==='curar'){
      d.comida--
      const n=Math.min(48,d.maximo-d.animo)
      d.animo+=n
      noticias.push('La merienda recupera '+n+' de ánimo.')
    }else{
      d.voces=contar?d.voces-3:Math.min(5,d.voces+1)
      const base=contar?62:22
      const golpe=Math.max(1,base*(orden==='pausa'?2:1)+Math.min(12,2*vivos(d).length)-(contar?0:d.escudo)-(d.confuso?12:0))
      d.fuerza=Math.max(0,d.fuerza-golpe)
      noticias.push((contar?'¡Todo el pueblo responde!':'Golpe del grupo.')+' −'+golpe+'.')
    }
    if(!d.fuerza){liberar();return}
    d.confuso=false
    d.escudo=0
    delete d.freno
    if(d.req&&--d.req.turnos<1){noticias.push('Recuperan '+nombreObjeto(d.req.id)+'.');delete d.req}
    const [nombre,,potencia]=mandatos[orden]
    // Cuando un favor del pueblo frena una orden, se cuenta y se ve.
    const frena=(quien,dice)=>{d.freno=quien;noticias.push(dice)}
    if(!cubierto&&!vecino.anula){
      if(orden==='cadena'){
        if(b.voz!=='Clara')d.confuso=true
        else frena('abuela','La maestra Clara pasa lista por la radio: la cadena no enreda a nadie.')
      }
      if(orden==='quitar'){
        if(b.voz==='Néstor')frena('tendero','Don Néstor canta las cuentas por la radio: no les quitan nada.')
        else{
          const q=vivos(d)
          if(q.length){
            const x=q[d.turno%q.length]
            d.req={h:x.h,id:x.id,turnos:3}
            noticias.push('Confiscan '+nombreObjeto(x.id)+' de '+dueno(x.h)+': tres turnos sin contar.')
          }else if(d.comida){
            d.comida--
            noticias.push('No llevan nada puesto: confisca una merienda.')
          }
        }
      }
      if(orden==='orden'){
        if(!b.favores[3])d.escudo=12
        else frena('artesana','Yuraima y las costureras atraviesan la puerta: los escoltas no pasan.')
      }
      if(orden==='aplauso'){
        if(!b.favores[4])d.escudo=18
        else frena('nina','Luz señala su mural y nadie aplaude: Barragán se queda sin escudo.')
      }
      if(orden==='promesa')d.fuerza=Math.min(300,d.fuerza+14)
    }
    const fuerte=vecino.anula?0:(cubierto?Math.floor(potencia/8):potencia)/(vecino.mitad?2:1)
    const dano=Math.max(0,Math.floor(fuerte)-apoyo()-Math.min(4,vivos(d).length))
    d.animo=Math.max(0,d.animo-dano)
    noticias.push(nombre.replace(/[.!]$/,m=>m==='!'?'!':'')+(dano?' · −'+dano+' de ánimo.':/!$/.test(nombre)?'':'.'))
    if(!d.freno&&!vecino.anula)noticias.push(arengas[orden][(d.turno+d.fase)%arengas[orden].length])
    const fase=d.fuerza<=100?2:d.fuerza<=200?1:0
    if(fase>d.fase){
      d.fase=fase
      d.turno=0
      noticias.push(fase===1?'«¡Ah, no! ¿Conque así es la cosa? ¡Que me traigan la banda de gala y me pongan la cadena otra vez!»':'«Epa… ¿y esas sillas vacías? ¿Y si mañana nadie se acuerda de mí, camarita?»')
    }else d.turno++
    d.relato=noticias.join(' ')
    save()
    batalla()
  }
  function batalla(){
    const b=s.barragan,d=b.duelo
    const [nombre,pista]=mandatos[proxima(d)]
    if(!d.animo){
      delete b.duelo
      save()
      escena(1,'La bulla de los altavoces los obliga a salir. «Respiren, mi gente. El café está listo. ¿Vamos otra vez?»',[
        ['Reintentar',comenzarDuelo],['Buscar más apoyo',notas]],{persona:['abuela','Maestra Clara']})
      return
    }
    function barra(g,x,y,w,v,max,color){
      bloque(g,x,y,w,12,'#321929',marfil)
      bloque(g,x,y,Math.round(w*v/max),12,color)
    }
    const efectos=[d.confuso?'Confusión −12':'',d.escudo?'Escudo '+d.escudo:'',d.req?'Expropiado: '+nombreObjeto(d.req.id)+' ('+d.req.turnos+')':''].filter(Boolean).join(' · ')
    RONDA.mostrar({
      titulo:'El último discurso',subtitulo:'Fase '+(d.fase+1)+' de 3 · '+nombre+' · '+pista,
      texto:d.relato+' '+efectos,
      acciones:[['Golpe · +1 voz',()=>jugar('golpe')],['Cubrirse · +2 voces',()=>jugar('cubrir')],
        ['¡El pueblo! · −3',()=>jugar('voces'),d.voces<3],
        ['Merienda · '+d.comida,()=>jugar('curar'),!d.comida||d.animo===d.maximo]],
      volver, pintar(g,t){
        fondo(g,'alcaldia')
        bloque(g,2,2,636,74,tinta,oro)
        letras(g,'Ánimo '+d.animo+'/'+d.maximo,18,33,280,jade,23)
        letras(g,'Barragán '+d.fuerza+'/300',622,33,290,oro,23,'right')
        barra(g,18,49,266,d.animo,d.maximo,jade)
        barra(g,356,49,266,d.fuerza,300,'#ed795e')
        const orden=proxima(d), viva=motion.matches?0:t
        // Los escoltas tapan el paso; delante, el comandante; a la izquierda, el grupo en guardia.
        if(d.escudo===12)for(const x of [388,600])caminante(g,'escolta',x,300,0,2)
        const [fila,ritmo]={cadena:[1,190],quitar:[4,170],orden:[4,170],aplauso:[2,210],promesa:[2,210],discurso:[1,120],pausa:[3,320]}[orden]
        const salto=viva&&orden==='discurso'?Math.round(Math.sin(t/90)*2)*2:0
        if(!luchador(g,'lucha-barragan',fila,viva?Math.floor(t/ritmo)%6:orden==='quitar'||orden==='orden'?2:0,496+salto,312,true))cuerpo(g,{cadena:1,quitar:3,orden:3,aplauso:4,promesa:4,discurso:2,pausa:5}[orden],496,300)
        const grupo=hojasDuelo(), dado=viva&&golpe.en?t-golpe.en:9e9
        grupo.forEach(([hoja],n)=>{
          const i=grupo.length-1-n, x=[196,120,50][i], y=[314,300,308][i], pega=dado<620&&(golpe.todos||i===0)
          luchador(g,hoja,pega?1:0,pega?Math.min(5,Math.floor(dado/104)):viva?Math.floor((t+i*130)/170)%6:0,x+(pega?Math.round(18*Math.sin(dado/620*Math.PI)/2)*2:0),y)
        })
        if(d.freno){const x=d.aparece?300:330;caminante(g,d.freno,x,314,0,2,2);bloque(g,x-32,206,64,22,tinta,jade);letras(g,'¡No!',x,223,58,jade,18,'center')}
        if(d.aparece&&typeof ROSALIA!=='undefined')ROSALIA.pintarDuelo(g,t,d)
        bloque(g,2,322,636,92,tinta,oro)
        letras(g,nombre,320,355,602,oro,25,'center')
        letras(g,'Voces '+d.voces+'/5 · Apoyo '+ayudados()+'/'+TOTAL,320,391,592,marfil,22,'center')
      }
    })
  }
  function liberar(){
    const b=s.barragan
    if(medalla())return
    delete b.duelo
    b.paso=camino.length
    b.apuntes.push('Julián declaró. Los vecinos recuperaron la escuela, el mercado y la alcaldía.')
    COMERCIO.ganar(s,180)
    entregar()
    save()
    pedirLugar(PUEBLO);poblar()
    escena(1,'La sombra se desprende de la boina. «Eulogio, yo sí me acuerdo de usted. Era el único de la clase que sabía dibujar caballos. Ahora entregue las llaves». Barragán abre la boca para contestar y, por primera vez en la vida, no le sale ni un «compatriotas». Se sienta y obedece.',[
      ['Volver a la plaza',()=>{
        const voz=b.voz==='Clara'?'Clara pasa lista frente al mural. Esta vez están todos.':'Don Néstor cuenta siete sacos. Ahora sí le cuadran las cuentas.'
        escena(4,voz+' Julián acompaña a Barragán a declarar. Luz le prende una estrella de ocho puntas en la camisa. «Ahora es de todos». Ganó 180 cacaos y la Medalla de la Dignidad: póngasela a alguien desde la mochila y no le entrarán el miedo ni el aturdimiento.\nY esto no se acabó: la maestra ya está llamando a asamblea, que hay que repartir el agua.',[
          ['Quedarse a la asamblea',()=>visitar(4)],['Visitar la escuela',()=>visitar(0)],['Ver el mercado',()=>visitar(7)],['Continuar el viaje',()=>RONDA.cerrar()]
        ],{pie:'Medalla de la Dignidad · +180 cacaos'})
      }]
    ])
  }
  // Lo que usan las ampliaciones de la campaña.
  const kit={lugares,escena,visitar,calle,volver,reparto,fondo,letras,renglones,bloque,caminante,cuerpo,rostro,discursea,medalla,apoyo,actual,equipos,colores:{oro,marfil,jade,tinta}}
  return {preparar,entrar,gente,hablar,llama,rondar,rumbo,suelo,balcon,figuras,deNoche,notas,oido,pasos,medalla,kit}
})()

