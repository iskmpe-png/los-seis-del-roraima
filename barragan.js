'use strict'
// Santa Rosalía se visita como una excursión. Al cerrar el cuaderno se vuelve
// al mismo punto del viaje. Solo los datos de la partida viven en s.barragan.
const BARRAGAN = (() => {
  const lugares = [
    ['Escuela','Grupo Escolar Amada Gil','escuela','abuela','Maestra Clara'],
    ['Alcaldía','Palacio Municipal','alcaldia','comandante','Eulogio Barragán'],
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
  const nombres = [...lugares.map(l=>l[2]),'comandante','pueblo','libre','concejo','clase','refugio','mural','julian','guardia']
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
  const volver = () => mapa()
  // La medalla es un accesorio de verdad: entra en la mochila y protege a quien la lleve puesta.
  const MEDALLA='medalla-dignidad', equipos=['lider','chelo','maru','goyo','rosi','kaiy']
  if(COMERCIO.OBJETOS&&!COMERCIO.OBJETOS[MEDALLA])COMERCIO.OBJETOS[MEDALLA]={n:'Medalla de la Dignidad',tipo:'equipo',precio:0,
    dato:'Se la prendieron los vecinos de Santa Rosalía. Quien la lleva no se achica ni se enreda: no le entran ni el miedo ni el aturdimiento.',
    icono:COMERCIO.OBJETOS.collar?.icono,bonos:{defensa:2}}
  function entregar(){
    if(!COMERCIO.OBJETOS?.[MEDALLA]||!COMERCIO.tener||COMERCIO.tener(s,MEDALLA))return
    if(!equipos.some(h=>s.equipo?.[h]?.pieza===MEDALLA))COMERCIO.dar(s,MEDALLA)
  }
  function abrir() {
    if (!Number.isInteger(s.barragan?.paso) || s.barragan.paso<0 || s.barragan.paso>camino.length) {
      s.barragan = {paso:0,favores:{},sitio:4,prensa:'',voz:'',apuntes:[]}
    }
    const amigos = [...new Set([...pobladores,'maru','chelo','ayari','yaco','cocinera','abuelo',...s.heroes.map((_,i)=>equipos[i]==='lider'?s.lider:equipos[i])])].filter(Boolean)
    pide(...[...nombres,'jefe','mercado-libre'].map(id=>'barragan-'+id),...amigos.flatMap(id=>['cara-'+id,'anda-'+id]))
    if(medalla()){entregar();save()}
    mapa()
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
  function caminante(g,id,x,y,t=0,k=1,fila=0){
    const im=ART[id==='julian'?'barragan-guardia':'anda-'+id]
    if(!im)return
    const f=motion.matches||id==='julian'?0:Math.floor(t/210)%4
    g.drawImage(im,32*f,40*(id==='julian'?0:fila),32,40,Math.round(x-16*k),Math.round(y-40*k),32*k,40*k)
  }
  // El comandante de cuerpo entero: 0 quieto, 1 y 2 discurso, 3 enfado, 4 brazos abiertos, 5 vencido.
  function cuerpo(g,gesto,x,y,k=2){
    const im=ART['barragan-jefe']
    if(im)g.drawImage(im,48*gesto,0,48,64,Math.round(x-24*k),Math.round(y-64*k),48*k,64*k)
  }
  const discursea=t=>motion.matches?1:1+Math.floor(t/520)%2
  function rostro(g,id,x,y,t){
    const local=id==='comandante'||id==='julian'
    const im=ART[(local?'barragan-':'cara-')+id]
    if(!im)return
    const parpadeo=!motion.matches && !local && t%3600<130
    g.drawImage(im,parpadeo?96:0,0,96,96,x,y,96,96)
  }
  // ---- El pueblo se recorre: el grupo anda por las calles de verdad, con flechas o tocando.
  const PUERTAS=[[80,142],[320,142],[528,142],[96,270],[268,192],[528,270],[80,398],[320,398],[560,398]]
  const CALLES=[[8,136,632,158],[8,264,632,286],[8,392,632,412],[186,136,226,412],[414,136,454,412],[236,158,404,286]]
  const ESTORBOS=[[288,170,352,262],[224,226,288,250],[352,226,416,250]]
  const dentroDe=(r,x,y)=>x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3]
  const pisable=(x,y)=>CALLES.some(r=>dentroDe(r,x,y))&&!ESTORBOS.some(r=>dentroDe(r,x,y))
  // Camino más corto por una cuadrícula de 8 píxeles.
  function ruta(x,y,u,v){
    const celda=(a,b)=>Math.floor(b/8)*80+Math.floor(a/8), ini=celda(x,y)
    let fin=celda(u,v), cerca=Infinity
    const de=new Map([[ini,ini]]), cola=[ini]
    for(let i=0;i<cola.length;i++){
      const c=cola[i], cx=c%80*8+4, cy=Math.floor(c/80)*8+4, d=Math.hypot(cx-u,cy-v)
      if(d<cerca){cerca=d;fin=c}
      if(d<6)break
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const a=cx+8*dx, b=cy+8*dy, n=celda(a,b)
        if(a>0&&a<640&&b>0&&b<416&&!de.has(n)&&pisable(a,b)){de.set(n,c);cola.push(n)}
      }
    }
    const pasos=[]
    for(let c=fin;c!==ini;c=de.get(c))pasos.unshift([c%80*8+4,Math.floor(c/80)*8+4])
    if(pisable(u,v)&&Math.hypot(fin%80*8+4-u,Math.floor(fin/80)*8+4-v)<9)pasos.push([u,v])
    return pasos
  }
  const puertaCerca=(x,y,r=20)=>PUERTAS.findIndex(([a,b])=>Math.hypot(a-x,b-y)<=r)
  const seguir=()=>s.heroes.map((h,i)=>({h,id:i?equipos[i]:s.lider})).filter(q=>q.h.unido).slice(1,3).map(q=>q.id)
  // Vecinos que andan por la calle: [figura, x0, x1, y, velocidad, frase]
  const transeuntes=[
    ['abuela',20,170,148,.022,'«Yo compré un bombillo y me preguntaron para quién era la luz».'],
    ['tendero',450,620,276,.03,'«Los sacos salieron de noche. Yo oí el camión de la estrella».'],
    ['artesana',190,190,300,.02,'«Me mandaron coser cien banderas. Con esa tela vestía a la escuela entera».'],
    ['llanero',20,400,404,.04,'«La radio dice que hay abundancia. La radio no ha visto mi olla».']
  ]
  const fiesta=[
    ['nino',240,400,278,.08,'«¡La lleva usted!».'],['nina',20,180,404,.07,'«Mire el mural: ese de la mata es mi primo».'],
    ['andina',460,620,148,.025,'«Hoy sí hay papas. Lleve, que están bonitas».'],['estudiante',430,430,190,.03,'«A las cinco leemos el periódico del pueblo».']
  ]
  const vaivenDe=(a,b,v,t)=>{
    if(a===b)return [0,0]
    const L=b-a, u=(t*v)%(2*L)
    return [u<L?a+u:b-(u-L), u<L?1:-1]
  }
  const andante=([id,x0,x1,y,v],t)=>{
    if(x0===x1){const [p,d]=vaivenDe(y-60,y+60,v,motion.matches?0:t);return {id,x:x0,y:p||y,fila:d<0?3:0}}
    const [p,d]=vaivenDe(x0,x1,v,motion.matches?0:t)
    return {id,x:p||x0,y,fila:d<0?1:2}
  }
  // Rondas de guardia: [x0,y0,x1,y1,velocidad,desfase]. Miran hacia donde caminan.
  const RONDAS=[[150,148,420,148,.05,0],[240,274,600,274,.06,300],[206,180,206,380,.045,90],[150,402,520,402,.055,520],[434,150,434,390,.04,200]]
  function guardiaEn([x0,y0,x1,y1,v,fase],t){
    const L=Math.hypot(x1-x0,y1-y0), u=(t*v+fase)%(2*L), ida=u<L, k=(ida?u:2*L-u)/L
    return {x:x0+(x1-x0)*k,y:y0+(y1-y0)*k,dx:Math.sign(x1-x0)*(ida?1:-1),dy:Math.sign(y1-y0)*(ida?1:-1)}
  }
  const teVe=(q,x,y,alcance)=>{
    const a=(x-q.x)*q.dx+(y-q.y)*q.dy, l=Math.abs((x-q.x)*q.dy-(y-q.y)*q.dx)
    return a>-10&&a<alcance&&l<20
  }
  // juego: {titulo,texto,metas:[sitios],hechas,guardias,noche,vecinos,alTocar,alTerminar}
  function mapa(destino,juego,previo){
    const b=s.barragan
    const libre=medalla()
    if(!b.pos||!pisable(b.pos.x,b.pos.y)){const [x,y]=PUERTAS[b.sitio]||PUERTAS[4];b.pos={x,y}}
    const salida={...b.pos}
    let camino=[], meta=null, antes=null, reloj=0, fila=0, aviso='', hasta=0, habla=null
    if(previo)({camino,meta,reloj,fila,aviso,hasta,habla}=previo)
    const rastro=[]
    const testigos=!juego&&!libre&&b.paso===0&&(b.pistas?.length||0)<3
    const gente=libre?[...transeuntes,...fiesta]:transeuntes
    const activos=()=>(juego?.guardias||[]).length&&!(b.vistas>=3&&b.ayudaRonda)
    function irA(i){
      meta=i
      camino=ruta(b.pos.x,b.pos.y,...PUERTAS[i])
      if(!camino.length)llegar()
    }
    function llegar(){
      const i=meta
      meta=null
      if(i===null||i===undefined)return
      b.sitio=i
      if(!juego){visitar(i);return true}
      if(!juego.metas.includes(i)||juego.hechas.includes(i))return
      juego.hechas.push(i)
      save()
      if(juego.metas.every(m=>juego.hechas.includes(m))){juego.alTerminar();return true}
      aviso='Listo en '+lugares[i][0]+'. Faltan '+(juego.metas.length-juego.hechas.length)+'.'
      hasta=reloj+2500
    }
    // Devuelve true cuando la escena cambió y no hay que seguir pintando.
    function mirar(){
      const {x,y}=b.pos
      if(activos()&&juego.guardias.some(n=>teVe(guardiaEn(RONDAS[n],reloj),x,y,b.vistas>=3?48:74))){
        b.vistas=(b.vistas||0)+1
        b.pos={...salida}
        camino=[];meta=null;rastro.length=0
        aviso='«¡Alto ahí!». Se escabullen y vuelven a empezar.';hasta=reloj+2500
        if(b.vistas===3){save();mapa(undefined,juego);return true}
        return false
      }
      if(testigos)for(const [n,q] of gente.entries()){
        const a=andante(q,reloj)
        if(Math.hypot(a.x-x,a.y-y)<24&&(b.pistas??=[]).length<3&&!b.pistas.includes(n)){
          b.pistas.push(n)
          b.apuntes.push('Testimonio: '+q[5])
          save()
          habla={id:q[0],dice:q[5]};hasta=reloj+4200
          aviso=b.pistas.length<3?'Testimonios: '+b.pistas.length+' de 3.':'Ya son tres. Luz Marina los espera en la plaza.'
          // Con el tercero cambia el encargo: se rehace el plano y se conserva lo que se está diciendo.
          if(b.pistas.length===3){mapa(undefined,undefined,{camino,meta,reloj,fila,aviso,hasta,habla});return true}
        }
      }
      return false
    }
    function paso(dx,dy){
      const x=b.pos.x+dx, y=b.pos.y+dy
      fila=dy<0?3:dy>0?0:dx<0?1:2
      if(!pisable(x,y))return false
      rastro.unshift({...b.pos,fila})
      rastro.length=Math.min(rastro.length,9)
      b.pos={x,y}
      return true
    }
    function entrar(){
      const i=puertaCerca(b.pos.x,b.pos.y,26)
      if(i>=0){meta=i;camino=[];llegar();return}
      const cerca=PUERTAS.map((p,i)=>[Math.hypot(p[0]-b.pos.x,p[1]-b.pos.y),i]).sort((a,c)=>a[0]-c[0])[0][1]
      irA(cerca)
    }
    const objetivoEn=juego?juego.metas.find(m=>!juego.hechas.includes(m)):testigos?undefined:actual()?.[1]??despuesDe()?.[0]
    const encargado=!juego&&!libre&&typeof ROSALIA!=='undefined'&&ROSALIA.marcas().length>0
    const acciones=[]
    if(objetivoEn!==undefined)acciones.push(['Caminar a '+lugares[objetivoEn][0],()=>irA(objetivoEn)])
    if(juego){
      if(b.vistas>=3&&juego.guardias.length&&!b.ayudaRonda)acciones.push(['Que Yuraima entretenga la ronda',()=>{b.ayudaRonda=true;save();mapa(undefined,juego)}])
      acciones.push(['Dejarlo para luego',()=>mapa()])
    }else acciones.push(['Entrar por la puerta',entrar],['Ver las nueve paradas',indice],['Cuaderno y favores',notas])
    RONDA.mostrar({
      titulo:juego?.titulo||'Santa Rosalía del Monte',
      subtitulo:etapa()+' · '+(actual()?.[0]??6)+' de 6 resueltas',
      texto:juego?juego.texto:testigos?'El pueblo anda callado. Arrímese a tres vecinos en la calle y escúchelos. Flechas para andar, o toque adonde quiere ir.':objetivo()+' Camine con las flechas o toque adonde quiere ir; E entra por la puerta.'+(encargado?' El rombo ◇ marca el encargo de un vecino.':''),
      acciones,
      tocar(x,y){
        const i=PUERTAS.findIndex(([a,c])=>Math.abs(x-a)<52&&y>c-96&&y<c+6)
        if(i>=0){irA(i);return}
        meta=null
        camino=ruta(b.pos.x,b.pos.y,x,y)
      },
      tecla(k){
        const d={arrowup:[0,-8],arrowdown:[0,8],arrowleft:[-8,0],arrowright:[8,0]}[k]
        if(d){
          camino=[];meta=null
          const i=puertaCerca(b.pos.x,b.pos.y,18)
          if(!paso(...d)&&k==='arrowup'&&i>=0){meta=i;llegar()}
          else mirar()
        }else if(k==='e'||k==='enter')entrar()
        else if(/^[1-9]$/.test(k))irA(+k-1)
        else return false
        return true
      },
      pintar(g,t){
        const dt=antes===null?0:Math.min(100,Math.max(0,t-antes))
        antes=t;reloj+=dt
        let queda=dt*.15
        while(camino.length&&queda>0){
          const [u,v]=camino[0], dx=u-b.pos.x, dy=v-b.pos.y, d=Math.hypot(dx,dy)
          if(d<=queda){
            fila=Math.abs(dy)>Math.abs(dx)?(dy<0?3:0):(dx<0?1:2)
            rastro.unshift({x:b.pos.x,y:b.pos.y,fila});rastro.length=Math.min(rastro.length,9)
            b.pos={x:u,y:v};camino.shift();queda-=d
          }else{
            fila=Math.abs(dy)>Math.abs(dx)?(dy<0?3:0):(dx<0?1:2)
            rastro.unshift({x:b.pos.x,y:b.pos.y,fila});rastro.length=Math.min(rastro.length,9)
            b.pos={x:b.pos.x+dx/d*queda,y:b.pos.y+dy/d*queda};queda=0
          }
          if(mirar())return
        }
        if(!camino.length&&meta!==null&&llegar())return
        if(mirar())return
        fondo(g,libre?'libre':'pueblo')
        const x=b.pos.x, y=b.pos.y
        // Banderas, agua de la pila y humo de las cocinas.
        if(!motion.matches){
          g.fillStyle='#fff8ee88'
          for(const [hx,hy] of libre?[[138,174],[134,302],[330,302]]:[[138,174]])for(let i=0;i<3;i++){const u=(t/2400+i/3)%1;g.fillRect(Math.round(hx+Math.sin(u*7+i)*5),Math.round(hy-u*30),4+i,4)}
        }
        // En el balcón, el comandante no para de hablarle a la calle.
        if(!libre&&!juego?.noche)cuerpo(g,Math.hypot(x-320,y-142)<70?3:[1,2,4][motion.matches?0:Math.floor(t/900)%3],320,131,1)
        const figuras=[]
        if(!juego)for(const q of gente){const a=andante(q,reloj);figuras.push([a.y,()=>caminante(g,a.id,a.x,a.y,t,1,a.fila)])}
        seguir().forEach((id,i)=>{const p=rastro[i*4+3]||{x:x-18-i*16,y,fila};figuras.push([p.y-1,()=>caminante(g,id,p.x,p.y,camino.length?t:0,1,p.fila)])})
        figuras.push([y,()=>caminante(g,s.lider,x,y,camino.length?t:0,1,fila)])
        const guardias=activos()?juego.guardias.map(n=>guardiaEn(RONDAS[n],reloj)):[]
        if(!juego&&!libre)guardias.push({x:262,y:158,dx:0,dy:1,fijo:1},{x:384,y:158,dx:0,dy:1,fijo:1})
        for(const q of guardias)figuras.push([q.y,()=>caminante(g,'julian',q.x,q.y,t)])
        figuras.sort((a,c)=>a[0]-c[0]).forEach(f=>f[1]())
        if(juego?.noche){
          g.fillStyle='#0c0e3c99';g.fillRect(0,0,640,416)
          g.fillStyle='#ffd87022'
          for(const [fx,fy] of [[240,170],[400,170],[80,120],[528,120],[320,376]]){g.beginPath?.();g.ellipse?.(fx,fy,34,18,0,0,7);g.fill?.()}
        }
        const alcance=b.vistas>=3?48:74
        for(const q of guardias)if(!q.fijo){
          g.fillStyle='#ffe25a55'
          if(q.dx)g.fillRect(Math.round(q.dx>0?q.x:q.x-alcance),Math.round(q.y-30),alcance,40)
          else g.fillRect(Math.round(q.x-20),Math.round(q.dy>0?q.y:q.y-alcance),40,alcance)
        }
        if(juego?.noche)caminante(g,s.lider,x,y,camino.length?t:0,1,fila)
        const dy=motion.matches?0:Math.round(Math.sin(t/300)*3)
        for(const i of juego?juego.metas.filter(m=>!juego.hechas.includes(m)):objetivoEn===undefined?[]:[objetivoEn]){
          const [a,c]=PUERTAS[i]
          bloque(g,a-9,c-72+dy,18,22,tinta,oro);letras(g,'!',a,c-55+dy,16,oro,19,'center')
        }
        if(testigos)gente.forEach((q,n)=>{
          if(b.pistas?.includes(n))return
          const a=andante(q,reloj)
          bloque(g,a.x-8,a.y-58+dy,16,19,tinta,jade);letras(g,'?',a.x,a.y-44+dy,14,jade,17,'center')
        })
        if(!juego&&!libre&&typeof ROSALIA!=='undefined')for(const m of ROSALIA.marcas()){
          const [a,c]=PUERTAS[m]
          // Un rombo al lado de la puerta, sin tapar el rótulo.
          for(let k=-10;k<=10;k+=2){const w=11-Math.abs(k);g.fillStyle=tinta;g.fillRect(a+28-w-2,c-24+k+dy,w*2+4,2);g.fillStyle=jade;g.fillRect(a+28-w,c-24+k+dy,w*2,2)}
        }
        const i=puertaCerca(x,y,30)
        if(i>=0){bloque(g,Math.min(470,Math.max(6,x-82)),y-68,164,22,tinta,oro);letras(g,lugares[i][0]+' · E',Math.min(552,Math.max(88,x)),y-51,156,marfil,16,'center')}
        if(aviso&&reloj<hasta){
          bloque(g,20,4,600,habla?88:28,tinta,oro)
          if(habla){rostro(g,habla.id,24,-4,t);renglones(habla.dice,50).forEach((r,k)=>letras(g,r,124,28+k*20,488,marfil,16));letras(g,aviso,124,80,488,jade,16)}
          else letras(g,aviso,320,25,580,oro,18,'center')
        }else if(juego)letras(g,'Pendientes: '+juego.metas.filter(m=>!juego.hechas.includes(m)).map(m=>lugares[m][0]).join(' · '),320,24,600,marfil,17,'center')
      }
    })
    if(destino!==undefined)irA(destino)
  }
  function indice(){
    RONDA.mostrar({titulo:'Las nueve paradas',subtitulo:'Santa Rosalía del Monte',texto:objetivo(),
      acciones:lugares.map(([n],i)=>[(i+1)+' · '+n+(actual()?.[1]===i?' ◆':'')+(!medalla()&&typeof ROSALIA!=='undefined'&&ROSALIA.marcas().includes(i)?' ◇':''),()=>mapa(i)]),volver})
  }
  function notas(){
    const b=s.barragan
    const lista=misiones.map((m,i)=>((actual()?.[0]??6)>i?'✓ ':actual()?.[0]===i?'◆ ':'· ')+m)
    const diario = [...lista,'',...b.apuntes]
    if(medalla())diario.push('Medalla de la Dignidad · quien la lleve puesta no sufre miedo ni aturdimiento.')
    else diario.push('','Ayude a los vecinos: cada uno que ayude le quita apoyo a Barragán. En el plano, ◇ marca un encargo.',...(typeof ROSALIA!=='undefined'?ROSALIA.notas():[]))
    RONDA.mostrar({titulo:'Cuaderno de Santa Rosalía',subtitulo:ayudados()+' de '+TOTAL+' vecinos · '+etapa(),
      texto:diario.join('\n'),acciones:[['Abrir plano',volver],['Nueve paradas',indice]],volver})
  }
  const gestoHumor=t=>[4,3,discursea(t)][(s.barragan.humor||0)%3]
  function visita(g,t,i,id){
    const liberadas={0:'clase',1:'concejo',4:'mural',7:'mercado-libre',8:'refugio'}
    const lamina=medalla()&&liberadas[i]||lugares[i][2]
    fondo(g,lamina)
    if(i===4){
      if(medalla())pobladores.forEach((id,j)=>caminante(g,id,145+48*j,117+(j%2)*52,t+j*95))
      else for(const x of [70,506]){
        bloque(g,x,67,62,70,'#7f3941',oro)
        const cara=ART['barragan-comandante']
        if(cara)g.drawImage(cara,x,74,62,62)
        bloque(g,x+27,140,8,36,'#653830')
        caminante(g,'julian',x+32,221,t,1.5)
      }
    }
    if(i===0&&medalla())for(const x of [3,6,13,16])caminante(g,x%2?'nina':'nino',x*32+12,197)
    if(i===7&&medalla())['andina','llanero','nina'].forEach((q,j)=>caminante(g,q,150+j*180,250+(j%2)*14,t+j*130,1.5))
    if(id==='comandante')cuerpo(g,gestoHumor(t),320,246)
    else caminante(g,id,318,206,t,1.5)
    caminante(g,s.lider,281,265,0,1.5)
    caminante(g,'maru',353,269,0,1.5)
  }
  // Recuerdos que se descubren examinando el mobiliario.
  const objetos=[
    [205,76,'Globo terráqueo','Una aguja con hilo rojo une Santa Rosalía y una ciudad al otro lado del mar. «Mi hermana», escribió Luz con letra de molde.'],
    [413,94,'Banda de gala','En el dobladillo asoma un turpial de hilo. Yuraima bordó detrás los nombres de las veintitrés costureras del barrio.'],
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
      acciones:[...acciones,...extras,['Plano del pueblo',volver]],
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
    escena(b.sitio,aviso+' '+objetivo(),[['Ir a '+lugares[destino][0],()=>mapa(destino)]],persona?{persona}:{})
  }
  const bien=(n,dice,persona)=>[n,()=>avanzar(dice,persona)]
  function opcion(i,n,dice){
    return [n,()=>escena(i,dice,[['Intentar de nuevo',()=>visitar(i)]])]
  }
  const vecinos = [
    '{Mijito|Mijita}, hace un mes yo enseñaba fracciones con una arepa. Ahora me dicen que el salón hace más falta para guardar sacos.',
    '¡Ajá! ¿Y estos quiénes son? Aquí todo el mundo es libre de pensar lo que quiera, siempre y cuando piense como yo.',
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
    b.pos={x:PUERTAS[i][0],y:PUERTAS[i][1]}
    if(b.duelo && i===1){batalla();return}
    const turno=i===actual()?.[1],tarea=favores[i]
    const acciones=[]
    if(tarea&&!b.favores[i]&&!medalla())acciones.push(['Favor · '+tarea[0],()=>favor(i)])
    // Encargos de los demás vecinos (rosalia.js) y lo que viene después de liberar el pueblo (rosalia-despues.js).
    if(!medalla()&&typeof ROSALIA!=='undefined')acciones.push(...ROSALIA.favor(i))
    if(medalla()&&typeof ROSALIA_DESPUES!=='undefined')acciones.push(...ROSALIA_DESPUES.tareas(i))
    if(!turno){
      if(!medalla())acciones.push(['Ir a '+lugares[actual()[1]][0],()=>mapa(actual()[1])])
      if(i===1&&!medalla()){despacho(b.humor||0,acciones);return}
      escena(i,medalla()?dicho(i,true)||despues[i]:i===2&&b.paso>=11?'Ya declaré. Ahora falta que Eulogio entregue las llaves. Vayan, que yo de aquí no me muevo.':dicho(i)||vecinos[i],acciones)
      return
    }
    switch(b.paso){
      case 0:
        if((b.pistas?.length||0)<3){
          escena(i,'¿Ustedes vienen del otro lado del río? Yo sola no hablo. Arrímense a tres vecinos en la calle; si ellos se atreven, yo también.',[['Salir a escuchar',()=>mapa()],...acciones])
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
        escena(i,'¿Que quieren entrar en mi despacho? ¡Pero si el pueblo entero es mi despacho! ¡A mí la historia me va a recordar! ¡Aunque tenga que escribirla yo mismo!\nContraataquen en la pausa, cúbranse ante el gran discurso y junten voces para el golpe del pueblo.'+(sueltos?'\nOjo: en el cuaderno '+(sueltos===1?'queda un asunto':'quedan '+sueltos+' asuntos')+' de vecinos sin atender. Cuando caiga Barragán ya no se podrán hacer.':''),[
          ['Enfrentar a Barragán',comenzarDuelo],['Revisar los favores',notas],...acciones])
        break
    }
  }
  function reparto(titulo,metas,guardias,texto,alTerminar,noche=true){
    const b=s.barragan
    b.vistas=0;delete b.ayudaRonda
    b.pos={x:PUERTAS[b.sitio][0],y:PUERTAS[b.sitio][1]}
    save()
    mapa(undefined,{titulo,texto,metas,guardias,noche,hechas:[],alTerminar})
  }
  // El humor del comandante da vueltas: de la sonrisa al puñetazo en un suspiro.
  function despacho(n,acciones){
    const b=s.barragan
    b.humor=n%3
    const dichos=[
      dicho(1)||'¡Ajá! ¿Y ustedes son los famosos muchachitos que andan recorriendo el país? ¡Vengan, vengan, que aquí hay abrazo para todos!',
      'Aquí todo el mundo es libre de pensar lo que quiera, siempre y cuando piense como yo. ¡¿Quién dejó entrar ese sombrero?!',
      'Siéntense, que voy a ser breve. Punto primero de cuarenta y ocho: yo. Punto segundo: también yo.']
    const otra=k=>()=>despacho(b.humor+k,acciones)
    escena(1,dichos[b.humor],[['Aplaudirle',()=>{b.humor=0;escena(1,'¡Eso! ¡Más fuerte! ¡Que se oiga hasta en la capital del estado! Mañana los nombro Aplaudidores de Primera.',acciones)}],
      ['No aplaudir',()=>{b.humor=1;escena(1,'¿Y ese silencio? ¡Ese silencio me lo apuntan! ¡A mí la historia me va a recordar, aunque tenga que escribirla yo mismo!',acciones)}],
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
          bloque(g,96,190,448,96,tinta,oro)
          ;['IZQUIERDA','MEDIO','DERECHA'].forEach((n,i)=>{
            const x=176+i*144
            bloque(g,x-16,206,32,32,'#8d8494',marfil)
            if(puestos[i]){bloque(g,x-6,216,12,70,colores[i][1])}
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
          bloque(g,86,199,468,94,tinta,oro)
          for(let i=0;i<11;i++){
            const x=120+40*i
            bloque(g,x,253,2,i%5?11:22,marfil)
            if(i%5===0)letras(g,(94+i/10).toFixed(1),x,286,54,marfil,16,'center')
          }
          letras(g,frecuencia,320,237,240,jade,30,'center')
          bloque(g,119+40*(dial-940),245,5,26,oro)
          if(!motion.matches && dial===947)bloque(g,474,214,10,10,t%700<350?oro:jade)
        },
        tocar(x,y){if(y>=215&&y<305)ajustar(940+Math.round((x-120)/40))}
      })
  }

  // Los golpes de Barragán son contra el ánimo del pueblo. La fase y los
  // recursos se conservan al cerrar, sin consumir vida ni objetos del viaje.
  const mandatos = {
    cadena:['Cadena interminable','Confunde y debilita el próximo golpe.',13],
    quitar:['¡Expropiado!','Se lleva una merienda si queda alguna.',12],
    orden:['Orden superior','Convoca escoltas que cortan el ataque.',17],
    aplauso:['Aplauso obligatorio','Levanta un escudo durante un turno.',12],
    promesa:['Promesas de abundancia','Recupera 14 de fuerza.',11],
    discurso:['El último discurso','Cúbrase. El comandante se agota después.',51],
    pausa:['Le falla la voz','¡Los ataques hacen el doble!',0]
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
      comida:b.favores[7]?2:1,relato:'Su retrato se mueve. Una sombra quiere tragarse la plaza.'+(encargos()?' Detrás de usted vienen vecinos que no se olvidan de un favor.':'')}
    save()
    batalla()
  }
  const proxima=d=>ruedas[d.fase][d.turno%ruedas[d.fase].length]
  function jugar(accion){
    const b=s.barragan,d=b.duelo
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
    noticias.push(nombre+(dano?' · −'+dano+' de ánimo.':'.'))
    const fase=d.fuerza<=100?2:d.fuerza<=200?1:0
    if(fase>d.fase){
      d.fase=fase
      d.turno=0
      noticias.push(fase===1?'«¡Que me traigan la banda de gala!»':'«¿Y si mañana nadie se acuerda de mí?»')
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
        for(let i=0;i<3;i++)caminante(g,[s.lider,'chelo','maru'][i],125+i*57,183+i*48,t+i*98,2)
        const orden=proxima(d)
        const gesto={cadena:discursea(t),quitar:3,orden:3,aplauso:4,promesa:4,discurso:discursea(t),pausa:5}[orden]
        const salto=!motion.matches&&orden==='discurso'?Math.round(Math.sin(t/90)*3):0
        cuerpo(g,gesto,471+salto,286,d.fase===2?3:2)
        if(d.escudo===12)for(const x of [360,582])caminante(g,'julian',x,290,t,1.8)
        if(d.freno){const x=d.aparece?252:300;caminante(g,d.freno,x,300,t,2);bloque(g,x-32,200,64,22,tinta,jade);letras(g,'¡No!',x,217,58,jade,18,'center')}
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
    escena(1,'La sombra se desprende de la boina. «Eulogio, yo sí me acuerdo de usted. Era el único de la clase que sabía dibujar caballos. Ahora entregue las llaves». Barragán se sienta y obedece.',[
      ['Volver a la plaza',()=>{
        const voz=b.voz==='Clara'?'Clara pasa lista frente al mural. Esta vez están todos.':'Don Néstor cuenta siete sacos. Ahora sí le cuadran las cuentas.'
        escena(4,voz+' Julián acompaña a Barragán a declarar. Luz le prende una estrella de ocho puntas en la camisa. «Ahora es de todos». Ganó 180 cacaos y la Medalla de la Dignidad: póngasela a alguien desde la mochila y no le entrarán el miedo ni el aturdimiento.\nY esto no se acabó: la maestra ya está llamando a asamblea, que hay que repartir el agua.',[
          ['Quedarse a la asamblea',()=>visitar(4)],['Visitar la escuela',()=>visitar(0)],['Ver el mercado',()=>visitar(7)],['Continuar el viaje',()=>RONDA.cerrar()]
        ],{pie:'Medalla de la Dignidad · +180 cacaos'})
      }]
    ])
  }
  // Lo que usan las ampliaciones de la campaña.
  const kit={lugares,PUERTAS,escena,visitar,mapa,volver,reparto,fondo,letras,renglones,bloque,caminante,cuerpo,rostro,discursea,medalla,apoyo,actual,equipos,colores:{oro,marfil,jade,tinta}}
  return {abrir,medalla,kit}
})()

