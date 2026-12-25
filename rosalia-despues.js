'use strict'
// Santa Rosalía después de Barragán: cuatro episodios que aparecen cuando el pueblo está libre.
// Lo que se guarda vive entero en s.barragan.despues, y se crea solo en partidas viejas.
const ROSALIA_DESPUES=(()=>{
  const kit=BARRAGAN.kit
  const {escena,visitar,calle,volver,letras,caminante,rostro,equipos,lugares,colores}=kit
  const {oro,marfil,jade,tinta}=colores
  // Todo lo que se pinta por código va en el mismo píxel de 2×2 que las láminas.
  const par=v=>Math.round(v/2)*2
  const punto=(g,x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(par(x),par(y),par(w),par(h))}
  // La placa del pueblo, con canto claro arriba y sombra abajo.
  function bloque(g,x,y,w,h,fondo,borde){
    x=par(x);y=par(y);w=par(w);h=par(h)
    kit.bloque(g,x,y,w,h,fondo,borde)
    if(w<10||h<10)return
    punto(g,x,y,w,2,'#fff2d060');punto(g,x,y,2,h,'#fff2d030');punto(g,x,y+h-4,w,4,'#1c0c3058');punto(g,x+w-2,y,2,h,'#1c0c3040')
  }
  const BAYER=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
  // Resplandor tramado, más fuerte en el centro.
  function brillo(g,cx,cy,rx,ry,color){
    for(let y=par(cy-ry);y<cy+ry;y+=2)for(let x=par(cx-rx);x<cx+rx;x+=2){
      const d=Math.hypot((x-cx)/rx,(y-cy)/ry)
      if(d<1&&BAYER[(y>>1)&3][(x>>1)&3]<(1-d)*20)punto(g,x,y,2,2,color)
    }
  }
  function sombraPie(g,x,y,ancho){
    for(let j=-2;j<=2;j++){const w=par(ancho*Math.sqrt(1-(j/2.6)**2));punto(g,x-w+2,y+(j-1)*2,w*2,2,'#160c2c60')}
  }
  // Don Eulogio de civil, del tamaño de cualquier vecino: de pie, o sentado en su silla, apoyado en (x,y).
  function eulogio(g,sentado,x,y){
    if(!sentado){caminante(g,'lolo',x,y,0,2);return}
    const im=ART['lolo-figura']
    if(!im)return
    sombraPie(g,x,y,28)
    g.drawImage(im,par(x-40),par(y-86),80,88)
  }
  // Recortes de assets/barragan-despues-cosas.png. arte/rosalia-despues.mjs lee esta misma tabla.
  const SP = {
    estatua0:[0,0,64,80],estatua1:[64,0,64,80],estatua2:[128,0,64,80],estatua3:[192,0,64,80],estatua4:[256,0,64,80],estatua5:[320,0,64,80],estatua6:[384,0,64,80],estatua7:[448,0,64,80],estatua8:[512,0,64,80],
    carreta:[0,80,60,34],campana:[60,80,48,64],columpio:[108,80,60,56],banco:[168,80,52,28],
    lavadero:[220,80,64,42],tizas:[284,80,40,52],mascaras:[324,80,72,36],pizarron:[396,80,40,50],
    radio:[436,80,30,30],arpa:[466,80,32,46],silla:[498,80,22,30],olla:[520,80,36,32],
    burro:[0,148,56,44],cartel:[56,148,76,50],queso:[132,148,32,22],pesa:[164,148,20,22],
    medallita:[184,148,12,12],mata:[196,148,48,64],
    puesto0:[0,214,56,60],puesto1:[56,214,56,60],puesto2:[112,214,56,60],puesto3:[168,214,56,60],puesto4:[224,214,56,60]
  }
  const episodios=[
    {nombre:'El agua por turnos',sitio:4,cacao:40,
      aviso:'La quebrada da agua doce horas al día y hay cuatro barrios con el pipote vacío. La maestra llamó a asamblea en la plaza.'},
    {nombre:'Nueve estatuas pa’ algo',sitio:8,cacao:45,
      aviso:'Las nueve estatuas están arrumadas en el patio de la quinta. Altagracia quiere sembrar cilantro y no tiene dónde.'},
    {nombre:'Se abren las santamarías',sitio:7,cacao:50,
      aviso:'El sábado reabre el mercado. Hay cinco puestos, un solo pasillo y cada quien quiere el suyo en un sitio distinto.'},
    {nombre:'La primera verbena',sitio:6,cacao:60,
      aviso:'Don Tobías tiene la prensa caliente. Falta el programa de la verbena, y que alguien se atreva con el arpa.'}
  ]
  const BARRIOS_AGUA=['La Enramada','El Cerro','El Mercado','Las Acacias']
  const MINIMOS=[4,3,2,2]
  const LLAVEROS=[['beisbolista','Julián Reyes'],['nino','los muchachos de la maestra'],['llanero','Don Pancho y su burro']]
  // 0 bronce, 1 piedra, 2 yeso: cuál es cada una no se ve, hay que tocarla.
  const MATERIAL=[2,0,1,0,2,1,1,2,0]
  const CARRETAS=['bronce','piedra','yeso']
  const VENDEDORES=['El pescado de Doña Chepa','El queso de Ramón','Las empanadas de Misia Carmen','Las telas de Yuraima','Las verduras de Néstor']
  const CORTOS=['pescado','queso','empanadas','telas','verduras']
  const PESAS=[500,200,200,100,50]
  const ACTOS=[
    ['nino','El baile del araguaney'],['tendero','El contrapunteo'],['abuela','El arpa «A mi Lolo»'],
    ['cocinera','El sancocho'],['llanero','Los cohetes de Don Pancho'],['abuela','Las palabras de bienvenida']
  ]
  const ARPISTAS=[['nina','Luz Marina'],['abuelo','Don Tobías'],['beisbolista','Julián']]
  const MELODIA=[1,3,2,4]

  function datos(){
    const b=s.barragan
    if(!Number.isInteger(b.despues?.ep))b.despues={ep:0,pago:[],agua:{oidos:[],h:[0,0,0,0]},estatuas:{listas:[],usos:[]},mercado:{puestos:[],pesas:[]},verbena:{programa:[],cuerdas:[]}}
    return b.despues
  }
  const hoja=()=>ART['barragan-despues-cosas']
  function cargar(){
    pide('barragan-despues-cosas','barragan-despues-plano','paisaje-llanos-dia','paisaje-llanos-tarde','paisaje-llanos-noche','lolo-figura','anda-lolo','cara-lolo','habla-lolo',
      ...['andina','llanero','nina','abuela','tendero','artesana','estudiante','nino','abuelo','cocinera','beisbolista'].flatMap(id=>['cara-'+id,'anda-'+id]))
  }
  // Un recorte puesto de pie sobre (x,y).
  function cosa(g,nombre,x,y,k=2){
    const im=hoja()
    if(!im)return
    const [a,b,w,h]=SP[nombre]
    g.drawImage(im,a,b,w,h,par(x-w*k/2),par(y-h*k),w*k,h*k)
  }
  function paisaje(g,hora){
    const im=ART['paisaje-llanos-'+hora]
    if(im)g.drawImage(im,0,0,320,208,0,0,640,416)
    else{g.fillStyle=hora==='noche'?'#1c2450':'#9fc8d8';g.fillRect(0,0,640,200);g.fillStyle=hora==='noche'?'#1f3a3c':'#86a842';g.fillRect(0,200,640,216)}
  }
  function franja(g,quien,nombre,pie){
    bloque(g,2,322,636,92,'#34253e',oro)
    rostro(g,quien,10,318,0)
    letras(g,nombre,112,354,510,oro,26)
    if(pie)letras(g,pie,112,393,507,jade,21)
  }
  function pagina({titulo,texto,acciones=[],dibujo,quien,nombre,pie,tocar,tecla}){
    cargar()
    RONDA.mostrar({titulo,subtitulo:subtitulo(),texto:nombre?nombre+' · '+texto:texto,
      acciones:[...acciones,['Salir a la calle',volver]],volver,tocar,tecla,
      pintar(g,t){dibujo(g,t);if(quien)franja(g,quien,nombre,pie)}})
  }
  const subtitulo=()=>{const d=datos();return d.ep<4?'Después de Barragán · '+(d.ep+1)+' de 4':'Santa Rosalía libre'}
  // Conversación dentro de un local, con la lámina del sitio.
  const charla=(i,quien,nombre,texto,acciones,pie)=>escena(i,texto,acciones,{persona:[quien,nombre],leyendo:true,pie:pie||'Después de Barragán'})

  function cerrarEpisodio(n){
    const d=datos()
    if(!d.pago[n]){d.pago[n]=true;COMERCIO.ganar(s,episodios[n].cacao)}
    d.ep=Math.max(d.ep,n+1)
    save()
    return 'Ganó '+episodios[n].cacao+' cacaos.'
  }
  const siguiente=()=>{const d=datos();return d.ep<4?[['Siguiente · '+lugares[episodios[d.ep].sitio][0],()=>calle(episodios[d.ep].sitio)]]:[]}

  // ═════════ 1 · El agua por turnos (Plaza) ═════════
  const PROPUESTAS=[
    ['artesana','Yuraima','En La Enramada somos treinta casas y ni un tanque. Si no nos llega el agua cuatro horas, por lo menos, no se llenan los pipotes. Y se lo digo sin pelear: yo he cosido uniformes con la cara sin lavar y no se lo recomiendo a nadie.','al menos 4 horas'],
    ['abuela','Maestra Clara','El Cerro queda arriba, {mijo|mija}, y el agua sube con una pereza que da pena. La primera hora se va en llenar la tubería. Con menos de tres horas a la escuela no llega ni el chorrito, y el limonero ya está más amarillo que un queso.','al menos 3 horas'],
    ['tendero','Don Néstor','Yo soy sencillo. Al mercado le bastan dos horas: el piso, los mesones y la olla del mondongo. Con menos, eso huele a lo que usted ya sabe y la gente se va a comprar a Guanare. Si sobra, bienvenido; pero por esa no peleo.','al menos 2 horas'],
    ['andina','Doña Eduvigis','Yo no pedí la casa del coronel: me la dieron con mosquitero y todo. Tiene un tanque de los grandes, que en dos horas se llena. Si le echan más, se derrama por el balcón y baña al que pasa. Con una sola, mis once nietos se bañan por sorteo.','exactamente 2 horas']
  ]
  function asamblea(){
    const d=datos()
    if(d.agua.listo){llave();return}
    if(d.agua.oidos.length===4){plano();return}
    const pendientes=[0,1,2,3].filter(n=>!d.agua.oidos.includes(n))
    charla(4,'nina','Luz Marina',d.agua.oidos.length?'Ya van '+d.agua.oidos.length+' de cuatro. La gente está sentada en los bancos y en el piso. ¿A quién le damos la palabra?':'Camarita, se armó. La toma de la quebrada da agua de seis a seis, doce horas, y por los tubos de Barragán casi toda terminaba en la piscina de la quinta. Anoche le cerraron esa llave. Ahora hay agua pa’ los barrios, y cuatro barrios que la quieren. La maestra dice que primero se oye y después se raya el plano.',
      pendientes.map(n=>['Oír a '+PROPUESTAS[n][1]+' · '+BARRIOS_AGUA[n],()=>oir(n)]),'Asamblea del agua · '+d.agua.oidos.length+' de 4 barrios oídos')
  }
  function oir(n){
    const d=datos(),[quien,nombre,texto,pide_]=PROPUESTAS[n]
    if(!d.agua.oidos.includes(n))d.agua.oidos.push(n)
    save()
    const fin=d.agua.oidos.length===4
    charla(4,quien,nombre,texto+(fin?'\nEn ese momento Cipriano, el burro de Don Pancho, se come el primer plano. La maestra, que lo conoce, tenía otro.':''),
      [[fin?'Abrir el plano sobre la mesa':'Volver a la asamblea',fin?plano:asamblea]],BARRIOS_AGUA[n]+' pide '+pide_)
  }
  const CAJAS=[[20,192],[180,52],[340,224],[476,56]]
  function plano(aviso){
    const d=datos(),h=d.agua.h,total=h.reduce((a,b)=>a+b,0)
    const mover=(n,v)=>{
      const q=h[n]+v
      if(q<0||total+v>12)return
      h[n]=q;save();plano()
    }
    const leer=()=>{
      const falta=[
        'Yuraima saca la cuenta con los dedos. «Con eso llenamos el pipote de la esquina y ya. ¿Y las otras veintinueve casas?».',
        'La maestra Clara niega con la cabeza. «Con eso el agua sube hasta la mitad del cerro y se devuelve».',
        'Don Néstor se rasca la nuca. «Con eso lavo un mesón. El otro que se las arregle solo».',
        'Doña Eduvigis levanta las dos manos. «¡Once nietos, le dije!».']
      const corto=MINIMOS.findIndex((m,n)=>h[n]<m)
      if(total<12){plano('Quedan '+(12-total)+(12-total===1?' hora':' horas')+' sin dueño. Agua que nadie pide se la vuelve a beber la piscina.');return}
      if(h[3]>MINIMOS[3]){plano('Doña Eduvigis se persigna. «Eso se me derrama por el balcón y le cae encima al señor cura».');return}
      if(corto>=0){plano(falta[corto]);return}
      d.agua.listo=true
      d.agua.extra=h.findIndex((v,n)=>v>MINIMOS[n])
      save()
      llave()
    }
    pagina({titulo:'El plano del agua',
      texto:(aviso||'Reparta las doce horas. Toque + o − en cada barrio, o use los botones (del 1 al 4 suman).')+'\nLo que pidieron: La Enramada, 4 o más. El Cerro, 3 o más. El Mercado, 2 o más. Las Acacias, 2 justas.\n'+(12-total)+' de 12 horas por repartir.',
      acciones:[...BARRIOS_AGUA.map((n,i)=>['+1 '+n,()=>mover(i,1),total>=12]),
        ...BARRIOS_AGUA.map((n,i)=>['−1 '+n,()=>mover(i,-1),!h[i]]),['Leer el reparto en la plaza',leer]],
      tocar(x,y){
        const n=CAJAS.findIndex(([a,b])=>x>=a&&x<a+144&&y>=b&&y<b+108)
        if(n>=0)mover(n,x<CAJAS[n][0]+72?-1:1)
      },
      tecla(k){if(!/^[1-4]$/.test(k))return false;mover(+k-1,1);return true},
      dibujo(g){
        const im=ART['barragan-despues-plano']
        if(im)g.drawImage(im,0,0)
        else{g.fillStyle='#e8d8b0';g.fillRect(0,0,640,416)}
        CAJAS.forEach(([x,y],n)=>{
          bloque(g,x,y,144,108,'#34253e',oro)
          letras(g,BARRIOS_AGUA[n],x+72,y+22,138,oro,18,'center')
          for(let i=0;i<8;i++)bloque(g,x+12+i*16,y+34,10,18,i<h[n]?'#62c8e8':'#5a4a6a')
          bloque(g,x+10,y+66,34,32,'#7a4a5a',marfil);letras(g,'−',x+27,y+90,30,marfil,26,'center')
          bloque(g,x+100,y+66,34,32,'#2f7a68',marfil);letras(g,'+',x+117,y+90,30,marfil,26,'center')
          letras(g,h[n]+' h',x+72,y+90,56,jade,22,'center')
        })
        bloque(g,232,372,176,32,tinta,oro)
        letras(g,'Sobran '+(12-total)+' h',320,395,170,marfil,19,'center')
      }
    })
  }
  function llave(){
    const d=datos()
    const extra=['La Enramada se queda con la hora que sobraba. Yuraima dice que va a lavar hasta las cortinas.',
      'El Cerro se queda con la hora que sobraba. La maestra ya piensa en un huerto de ají dulce.',
      'El Mercado se queda con la hora que sobraba. Don Néstor, que no iba a pelear por ella, la recibe muy serio.'][d.agua.extra]||''
    charla(4,'abuela','Maestra Clara','Aprobado a mano alzada, y Cipriano no votó. '+extra+' Ahora falta lo más delicado: ¿quién abre y cierra la llave de la toma? Quien la tenga se levanta a las seis y aguanta los reclamos.',
      LLAVEROS.map(([quien,nombre],n)=>[(n===1?'Que la lleven ':'Que la lleve ')+nombre,()=>{
        d.agua.llave=n
        const cacao=cerrarEpisodio(0)
        const dice=[
          'Julián se queda mirando la llave un rato largo. «Yo cargué lo que no era mío. Esta la cargo con gusto». Se la cuelga del cuello con un cordón de zapato.',
          'Los muchachos hacen una lista de turnos para la llave, con dibujos. El primer día llegan los catorce a las cinco y media y la abren entre todos.',
          'Don Pancho acepta con una condición: que Cipriano lo acompañe. Desde mañana la llave abre cuando el burro quiera caminar, que es a las seis en punto, porque desayuna después.'][n]
        charla(4,quien,n===1?'Los muchachos':n===2?'Don Pancho':'Julián',dice+' '+cacao,siguiente(),'El cartel de turnos ya cuelga en la plaza')
      }]),'El reparto quedó aprobado')
  }

  // ═════════ 2 · Las nueve estatuas (La quinta) ═════════
  const SONIDOS=[
    'Pof. Se le queda el nudillo blanco, como de amasar arepa.',
    'Talaaán. La estatua se queda cantando un rato y Cipriano para las orejas.',
    'Toc. Seco y cortico. Le duele la mano.',
    'Taaan. Un sonido largo y redondo, de campana de pueblo.',
    'Pof. Se le cae una ceja y del hueco sale un ratón muy ofendido.',
    'Toc. Ni se entera. Julián cuenta que pa’ subirla al pedestal hicieron falta ocho hombres y una mula.',
    'Toc. Tiene el dedo apuntando al cielo y los pies de puro peñasco.',
    'Pof. Adentro cruje un papel: es la factura de la pintura. Trescientos cuarenta cacaos en «verde bronce».',
    'Talán. Con los brazos abiertos y todo, nunca había sonado tan bien.'
  ]
  const sitioEstatua=n=>n<5?[72+124*n,224]:[134+124*(n-5),318]
  function patio(aviso){
    const d=datos(),listas=d.estatuas.listas
    if(listas.length===9){usar();return}
    const quedan=[...Array(9).keys()].filter(n=>!listas.includes(n))
    pagina({titulo:'El patio de la quinta',
      texto:aviso||(listas.length?'Siga con las que quedan.':'Don Eulogio mandó pintarlas todas del mismo verde pa’ que parecieran de bronce. A simple vista no hay quien las distinga. Toque cada una con los nudillos, oiga cómo suena y mándela a su carreta.'),
      acciones:quedan.map(n=>['Tocar la estatua '+(n+1),()=>golpear(n)]),
      tocar(x,y){
        const n=quedan.find(q=>{const [a,b]=sitioEstatua(q);return Math.abs(x-a)<36&&y<b+16&&y>b-100})
        if(n!==undefined)golpear(n)
      },
      tecla(k){const n=+k-1;if(!/^[1-9]$/.test(k)||!quedan.includes(n))return false;golpear(n);return true},
      dibujo(g){pintarPatio(g,quedan)}
    })
  }
  function pintarPatio(g,quedan,elegida){
    const d=datos()
    paisaje(g,'dia')
    // El resplandor de la escogida va debajo de todas, para no tapar los números.
    if(quedan.includes(elegida)){const [x,y]=sitioEstatua(elegida);brillo(g,x,y-78,86,110,'#ffe28ac0')}
    for(const n of quedan){
      const [x,y]=sitioEstatua(n)
      cosa(g,'estatua'+n,x,y)
      bloque(g,x-11,y-2,22,18,tinta,oro);letras(g,String(n+1),x,y+13,20,oro,16,'center')
    }
    CARRETAS.forEach((c,m)=>{
      const x=110+210*m,dentro=d.estatuas.listas.filter(n=>MATERIAL[n]===m)
      dentro.forEach((n,i)=>cosa(g,'estatua'+n,x-32+32*i,386,1))
      cosa(g,'carreta',x,406)
      bloque(g,x-52,388,104,22,tinta,oro);letras(g,c.toUpperCase()+' '+dentro.length+'/3',x,405,100,marfil,16,'center')
    })
  }
  function golpear(n){
    const d=datos()
    const quedan=[...Array(9).keys()].filter(q=>!d.estatuas.listas.includes(q))
    const mandar=m=>{
      if(MATERIAL[n]!==m){golpear2('¡Epa! Esa no iba ahí. Julián la baja de la carreta sin decir nada, que es peor. Vuelva a oírla: '+SONIDOS[n]);return}
      d.estatuas.listas.push(n)
      save()
      patio(['Bronce. Julián la acomoda con cuidado, porque esta sí vale.','Piedra. Julián la mira, se mira la espalda y busca unos troncos pa’ rodarla.','Yeso. Julián la levanta con una mano y por primera vez en la mañana sonríe.'][m])
    }
    const golpear2=texto=>pagina({titulo:'Estatua '+(n+1),texto,
      acciones:[...CARRETAS.map((c,m)=>['A la carreta de '+c,()=>mandar(m)]),['Dejarla y tocar otra',()=>patio()]],
      tocar(x,y){if(y>322)mandar(Math.min(2,Math.floor(x/(640/3))))},
      dibujo(g){pintarPatio(g,quedan,n)}
    })
    golpear2(SONIDOS[n]+'\nPiedra: toc, seco. Bronce: queda sonando. Yeso: pof.')
  }
  const USOS=[
    ['De las tres de bronce sale algo grande. La maestra quiere una campana, porque desde hace un año llama a clase golpeando una paila. Los muchachos quieren cadenas y herrajes pa’ unos columpios.',
      [['Una campana pa’ la escuela','La campana sale un poquito torcida y suena en re. La maestra dice que así se sabe que es de aquí.'],['Columpios pa’ los muchachos','Los columpios quedan altísimos. El primero en probarlos es Don Néstor, que asegura que era nada más pa’ revisarlos.']]],
    ['Tres de piedra pesan lo que pesa un toro. Se pueden picar pa’ hacer bancos en la plaza, o llevarlas a la quebrada pa’ un lavadero con techo.',
      [['Bancos pa’ la plaza','El cantero les deja a los bancos una bota tallada en cada pata. Doña Eduvigis ya apartó uno.'],['Un lavadero en la quebrada','El lavadero queda con cuatro bateas. A la semana ya es el sitio donde primero se sabe todo.']]],
    ['Quedan las de yeso, que molidas sirven pa’ dos cosas: tizas pa’ la escuela, o moldes de máscaras de diablo pa’ los bailes.',
      [['Tizas pa’ la escuela','Salen trescientas tizas. La primera que se gasta es en una boina con verruga, dibujada en el pizarrón.'],['Máscaras pa’ los bailes','Salen máscaras con cuernos, lengua y una nariz que a todos les resulta conocida. Nadie comenta.']]]
  ]
  function usar(){
    const d=datos(),m=d.estatuas.usos.length
    if(m===3){obra();return}
    const [texto,opciones]=USOS[m]
    pagina({titulo:'Qué se hace con el '+['bronce','material de piedra','yeso'][m],quien:'cocinera',nombre:'Señora Altagracia',texto,pie:'Decisión '+(m+1)+' de 3',
      acciones:opciones.map(([n,logro],v)=>[n,()=>{
        d.estatuas.usos.push(v);save()
        pagina({titulo:'Decidido',quien:'cocinera',nombre:'Señora Altagracia',texto:logro,pie:n,acciones:[[m<2?'Seguir':'Ver cómo quedó',usar]],dibujo:g=>pintarUsos(g)})
      }]),
      dibujo:g=>pintarUsos(g)
    })
  }
  function pintarUsos(g,hora='tarde'){
    const d=datos(),[a,b,c]=d.estatuas.usos
    paisaje(g,hora)
    if(a!==undefined)cosa(g,a?'columpio':'campana',110,304)
    if(b!==undefined)cosa(g,b?'lavadero':'banco',326,308)
    if(c!==undefined)cosa(g,c?'mascaras':'tizas',532,c?246:304)
    if(a===undefined)for(const n of [0,2,4,6,8,1,3,5,7])cosa(g,'estatua'+n,80+60*n,300+(n%2)*18)
  }
  function obra(){
    const cacao=cerrarEpisodio(1)
    pagina({titulo:'Dos semanas después',quien:'cocinera',nombre:'Señora Altagracia',pie:'Ya hay cilantro en el patio',
      texto:'Mírelas. Ni se parecen. Don Eulogio pasó por la acera, se quedó mirando un buen rato y preguntó cuál había quedado en qué. Le dije que no me acordaba. Mentira: me acuerdo perfectamente, pero esas cosas se le cuentan a uno con un café delante. '+cacao,
      acciones:siguiente(),dibujo:g=>{pintarUsos(g);caminante(g,'nino',214,314,0,2);caminante(g,'nina',432,318,0,2)}})
  }

  // ═════════ 3 · El mercado ═════════
  const QUEJAS='Doña Chepa, pescado: «Yo voy al fondo, pegada a la quebrada, que el pescado quiere agua fría».\nRamón, queso: «Al lado del pescado no, que el queso coge el olor».\nMisia Carmen, empanadas: «Yo en el primer puesto o en el segundo, que el olor jale gente desde la calle».\nYuraima, telas: «Junto a las empanadas ni loca: el humo se me mete en la tela».\nDon Néstor, verduras: «Yo al lado del queso, que nos compramos el uno al otro».'
  function revisar(p){
    const de=n=>p.indexOf(n),junto=(a,b)=>Math.abs(de(a)-de(b))===1
    if(de(0)!==4)return 'Doña Chepa arrastra su cava hasta el final. «¿Y la quebrada? ¿Le traigo el agua en una taparita?».'
    if(junto(1,0))return 'Ramón huele un queso, lo vuelve a oler y mira al pescado con rencor.'
    if(de(2)>1)return 'Misia Carmen se planta con el caldero. «De aquí atrás no me huele ni el gato».'
    if(junto(3,2))return 'Yuraima estira un corte de tela y sale oliendo a fritura. «No, mi vida. No».'
    if(!junto(4,1))return 'Don Néstor mira de lejos el queso, con la yuca en la mano y cara de viudo.'
    return ''
  }
  function puestos(aviso){
    const d=datos(),p=d.mercado.puestos
    if(d.mercado.abierto){balanza();return}
    const abrir=()=>{
      const mal=revisar(p)
      if(mal){puestos(mal);return}
      d.mercado.abierto=true;save()
      balanza('¡Arriba las santamarías! Nadie protesta, que en este pueblo ya es un aplauso. ')
    }
    const poner=n=>{if(p.length<5&&!p.includes(n)){p.push(n);save();puestos()}}
    pagina({titulo:'Cinco puestos y un pasillo',
      texto:(aviso?aviso+'\n\n':'')+'Coloque los puestos en orden, desde la calle (1) hasta la quebrada (5).\n'+QUEJAS,
      acciones:[...VENDEDORES.map((n,i)=>['Poner: '+n,()=>poner(i),p.includes(i)]),
        ['Quitar el último',()=>{p.pop();save();puestos()},!p.length],['Abrir las santamarías',abrir,p.length<5]],
      tocar(x,y){
        if(y>=322){poner(Math.min(4,Math.floor(x/128)));return}
        if(p.length&&Math.abs(x-puestoX(p.length-1))<50){p.pop();save();puestos()}
      },
      tecla(k){if(!/^[1-5]$/.test(k))return false;poner(+k-1);return true},
      dibujo(g){
        paisaje(g,'dia')
        pintarQuebrada(g)
        for(let i=0;i<5;i++){
          const x=puestoX(i)
          if(p[i]!==undefined){sombraPie(g,x,276,54);cosa(g,'puesto'+p[i],x,276)}
          else bloque(g,x-44,236,88,32,'#34253e99',oro)
          bloque(g,x-11,280,22,20,tinta,oro);letras(g,String(i+1),x,296,20,oro,17,'center')
        }
        letras(g,'CALLE',14,316,90,marfil,17)
        letras(g,'QUEBRADA',626,316,110,marfil,17,'right')
        bloque(g,0,322,640,94,'#34253e',oro)
        VENDEDORES.forEach((n,i)=>{
          if(!p.includes(i))cosa(g,'puesto'+i,64+128*i,396,1)
          letras(g,CORTOS[i],64+128*i,412,120,p.includes(i)?'#8a7a9a':jade,15,'center')
        })
      }
    })
  }
  const puestoX=i=>68+118*i
  function pintarQuebrada(g){
    for(let y=186;y<322;y+=2){
      const x=par(618+Math.sin(y/17)*6)
      punto(g,x-6,y,6,2,y%8?'#a88c60':'#c8a878');punto(g,x,y,2,2,'#1c4c70');punto(g,x+2,y,640-x,2,'#3c88b0')
      punto(g,x+8+(y*7)%14,y,y%6?0:8,2,'#c8f0f8');punto(g,x+4,y,4,2,y%10<4?'#80c8dc':'#3c88b0')
    }
  }
  function balanza(antes=''){
    const d=datos(),m=d.mercado
    if(m.pesado){cuentas();return}
    const total=m.pesas.reduce((a,n)=>a+PESAS[n],0)
    const poner=n=>{
      const i=m.pesas.indexOf(n)
      if(i>=0)m.pesas.splice(i,1);else m.pesas.push(n)
      save();balanza()
    }
    const cobrar=()=>{
      if(total!==750){balanza(total<750?'La señora Ñema mira el plato del queso, que ni se ha despegado de la tabla. «Me está faltando peso, mi amor». ':'El plato de las pesas pega contra el mesón. «¡Epa! Yo pedí tres cuartos, no la vaca entera». ');return}
      m.pesado=true;save()
      cuentas('Quedan los dos platos parejitos. La señora Ñema revisa por arriba, por debajo y por detrás, porque la costumbre no se quita en una semana. Después paga. ')
    }
    const boton=m.medalla?PESAS.map((v,n)=>[(m.pesas.includes(n)?'Quitar ':'Poner ')+v+' g'+(n===2?' (la otra)':''),()=>poner(n)]):
      [['Revisar debajo del plato de las pesas',()=>{m.medalla=true;save();balanza('Pegada con melao, debajo del plato, aparece una medallita con la cara del comandante. Pesa cien gramos cabales. Cada kilo de este pueblo salió de novecientos. Don Néstor la despega, la mira y la echa en el frasco de los botones. ')}],
        ['Pesar así nomás',()=>balanza('La señora Ñema cruza los brazos. «Esa balanza está caída y no le han puesto nada. Yo espero». ')]]
    pagina({titulo:'La pesa justa',
      texto:antes+(m.medalla?'Primera clienta: tres cuartos de queso, 750 gramos. Ponga pesas hasta que los platos queden parejos. Del 1 al 5 también sirven.':'Antes de vender el primer queso, fíjese en la balanza: está vacía y el lado de las pesas ya está abajo.'),
      acciones:[...boton,...(m.medalla?[['Cobrarle a la señora',cobrar]]:[])],
      tocar(x,y){
        if(!m.medalla){if(x>360&&y>120&&y<330)boton[0][1]();return}
        if(y>=330){const n=Math.floor((x-20)/120);if(n>=0&&n<5)poner(n)}
      },
      tecla(k){if(!m.medalla||!/^[1-5]$/.test(k))return false;poner(+k-1);return true},
      dibujo(g){
        paisaje(g,'dia')
        // El mesón de tablas.
        sombraPie(g,320,320,290)
        bloque(g,40,262,560,54,'#7a4a34',tinta)
        bloque(g,40,262,560,10,'#b07a4c',tinta)
        for(let x=80;x<600;x+=46){punto(g,x,274,2,42,'#3c2030');punto(g,x+2,274,2,42,'#c8966050')}
        for(let x=52;x<590;x+=37)punto(g,x,284+(x*7)%24,18,2,'#3c203060')
        // Caído el plato que más pesa.
        const dif=!m.medalla?100:total-750
        const bajo=dif>0?16:dif<0?-16:0
        bloque(g,312,122,16,140,'#c8965a',tinta)
        punto(g,314,122,4,140,'#f0c888')
        bloque(g,276,250,88,14,'#8a6a4a',tinta)
        for(let x=-160;x<=160;x+=2){const y=par(120+bajo*x/160);punto(g,320+x,y-2,2,10,tinta);punto(g,320+x,y,2,2,'#fff2c0');punto(g,320+x,y+2,2,2,oro);punto(g,320+x,y+4,2,2,'#b8842c')}
        bloque(g,310,110,20,20,oro,tinta)
        for(const [x,y] of [[160,206-bajo],[480,206+bajo]]){
          const arriba=123+(x<320?-bajo:bajo)
          for(let k=0,i=0;k<=1;k+=.035,i++)for(const l of [-1,1])punto(g,x+l*60*k,arriba+(y-arriba)*k,2,4,i%2?'#d8d4e8':'#4c4860')
          punto(g,x-70,y-2,140,8,tinta);punto(g,x-68,y,136,4,'#d8d4dc');punto(g,x-68,y,136,2,'#fff8f0');punto(g,x-52,y+6,104,4,tinta);punto(g,x-50,y+6,100,2,'#9c94a8')
        }
        if(m.medalla)cosa(g,'queso',160,208-bajo)
        m.pesas.forEach((n,i)=>{
          const x=438+i%3*42,y=206+bajo-Math.floor(i/3)*42
          cosa(g,'pesa',x,y+2);letras(g,String(PESAS[n]),x,y-10,32,marfil,14,'center')
        })
        if(!m.medalla){bloque(g,444,222+bajo,72,28,tinta,oro);letras(g,'mirar',480,242+bajo,68,jade,16,'center')}
        caminante(g,'abuela',56,318,0,2)
        caminante(g,'tendero',584,318,0,2)
        if(m.medalla){
          bloque(g,0,322,640,94,'#34253e',oro)
          PESAS.forEach((v,n)=>{
            const x=80+120*n
            if(!m.pesas.includes(n))cosa(g,'pesa',x,388)
            letras(g,v+' g',x,408,110,m.pesas.includes(n)?'#8a7a9a':marfil,18,'center')
          })
          bloque(g,262,44,116,34,tinta,oro);letras(g,total+' g',320,68,110,jade,22,'center')
        }else{bloque(g,0,322,640,94,'#34253e',oro);letras(g,'La balanza está vacía',320,376,600,marfil,24,'center')}
      }
    })
  }
  function cuentas(antes=''){
    const d=datos()
    const elegir=v=>{
      d.mercado.cuentas=v;save()
      const cacao=cerrarEpisodio(2)
      charla(7,v?'estudiante':'tendero',v?'Ninoska':'Don Néstor',
        (v?'Los sábados a las cinco leo las cuentas al aire: lo que entró, lo que salió y en qué se gastó. La primera vez me equivoqué en una yuca y me llamaron once personas. Nunca había tenido tanta audiencia.':'Ahí queda, en la puerta, con tiza y letra grande. Cualquiera que pase puede sumar, y el que no sepa sumar le pide a un muchacho. Ayer un señor se quedó una hora y me encontró un cacao de más. Se lo devolví con la cara colorada.')+' '+cacao,
        siguiente(),'El mercado abrió')
    }
    charla(7,'tendero','Don Néstor',antes+'Falta una cosa. La caja es de los cinco puestos, y aquí ya sabemos lo que pasa con una caja que nadie mira. ¿Cómo enseñamos las cuentas?',
      [['En un pizarrón, en la puerta',()=>elegir(0)],['Leídas por la radio los sábados',()=>elegir(1)]],'La caja de la cooperativa')
  }

  // ═════════ 4 · La primera verbena ═════════
  function programa(aviso){
    const d=datos(),v=d.verbena,p=v.programa
    if(v.impreso){v.arpista===undefined?arpista():noche();return}
    const poner=n=>{if(p.length<4&&!p.includes(n)){p.push(n);save();programa()}}
    const imprimir=()=>{
      const mal=!p.includes(2)?'«¿Verbena sin arpa? Eso es una reunión de condominio».':
        !p.includes(3)?'«Sin sancocho no viene ni el señor cura. No gasto tinta».':
        p.indexOf(0)>0?'«Los muchachos van de primeros o no van: a las ocho ya están dormidos encima de las sillas».':
        p.indexOf(3)<2?'«La leña prende tarde. El sancocho no está antes del tercer número».':
        p.includes(4)&&p.indexOf(4)!==3?'«Los cohetes, al final. Si truenan antes, Cipriano se mete en la tarima y no lo saca nadie».':''
      if(mal){programa('Don Tobías lee la prueba y la rompe en cuatro. '+mal);return}
      v.impreso=true;save();arpista()
    }
    charla(6,'abuelo','Don Tobías',(aviso?aviso+' ':'La Hormiga vuelve a imprimir algo que no tiene la cara de nadie. Cuatro números caben en la hoja, y los quiero en orden. El arpa y el sancocho no se discuten. Los muchachos, si van, de primeros. La leña es lenta. Y los cohetes, si van, de últimos.')+(p.length?'\nVa quedando así: '+p.map((n,i)=>(i+1)+'. '+ACTOS[n][1]).join(' · '):''),
      [...ACTOS.map(([,n],i)=>['Anunciar: '+n,()=>poner(i),p.includes(i)||p.length>=4]),
        ['Borrar el último',()=>{p.pop();save();programa()},!p.length],['Imprimir el programa',imprimir,p.length<4]],
      'Programa de la verbena · '+p.length+' de 4')
  }
  function arpista(){
    const d=datos(),cinta=s.barragan.rosalia?.e?.arpa
    const recuerdo=cinta?.fin?(cinta.d==='hoy'?' Medio pueblo ya la oyó sonar de niño, en la cinta de Ninoska.':' La misma del niño de la cinta, la que Ninoska guarda en la lata.'):''
    charla(6,'abuelo','Don Tobías','Salió derechito. Ahora, el arpa: es la que don Eulogio dejó en la radio, con su «A mi Lolo» por dentro.'+recuerdo+' Cuerdas nuevas ya tiene. Manos, hay tres que se ofrecen: Luz Marina, que está aprendiendo y se equivoca bonito; yo, que tocaba de joven y ahora me tiembla el pulso; y Julián, que dice que su mamá le enseñó dos piezas.',
      ARPISTAS.map(([,n],i)=>['Que toque '+(i===1?'Don Tobías':n),()=>{d.verbena.arpista=i;d.verbena.turno=0;save();noche()}]),
      '¿Quién toca?')
  }
  function pintarNoche(g,t,{arpa,silla,lejos,sinMaru}={}){
    const d=datos()
    paisaje(g,'noche')
    guirnalda(g,t)
    if(lejos){eulogio(g,false,542,278);cosa(g,'mata',596,290)}
    if(silla)eulogio(g,true,528,312)
    if(arpa){
      sombraPie(g,300,308,34);cosa(g,'arpa',300,308)
      caminante(g,ARPISTAS[d.verbena.arpista][0],356,308,0,2)
    }
    for(const [id,x,y] of [['andina',60,304],['llanero',122,312],['nina',184,318]])caminante(g,id,x,y,0,2)
    caminante(g,s.lider,232,320,0,2)
    if(!silla&&!sinMaru)caminante(g,'maru',452,318,0,2)
  }
  function guirnalda(g,t){
    const pal=['#f7be46','#4c8cd8','#e05048','#fff2dd','#4caa93']
    for(let i=0;i<40;i++){
      const x=i*16,y=par(26+Math.sin(Math.PI*(i%20)/20)*16)
      punto(g,x,y,16,2,tinta)
      for(let k=0;k<6;k++){punto(g,x+2+(k>>1)*2,y+2+k*2,12-(k>>1)*4,2,pal[i%5]);punto(g,x+2+(k>>1)*2,y+2+k*2,2,2,'#fff2d060')}
      if(i%5===2){
        const viva=!motion.matches&&t%1200<600&&i%2
        brillo(g,x+8,y+20,18,18,'#ffd87090')
        punto(g,x+6,y+12,4,4,'#4c3440');punto(g,x+4,y+16,8,8,viva?'#fff8e0':'#ffd870');punto(g,x+6,y+24,4,2,'#f0a838')
      }
    }
  }
  function noche(){
    const d=datos(),v=d.verbena,p=v.programa
    if(v.turno>=p.length){foto(true);return}
    const n=p[v.turno]
    if(n===2&&v.silla===undefined){lolo();return}
    if(n===2){v.tocada?finArpa():arpa();return}
    const [agua,[,piedra,yeso]]=[d.agua,[0,d.estatuas.usos[1],d.estatuas.usos[2]]]
    const textos=[
      (yeso?'Salen catorce diablitos amarillos con las máscaras nuevas. Uno se la puso al revés y baila de memoria.':'Salen catorce araguaneyes con botones amarillos. Antes pintaron el piso con las tizas nuevas, y a media danza están todos blancos hasta las rodillas.')+' Al final saludan tres veces, porque las mamás no paran de aplaudir.',
      'Don Néstor arranca: «Yo vendo yuca en la plaza / y la vendo sin engaño». Yuraima contesta sin pararse de la silla: «¿Sin engaño? Será ahora, / que con medalla fue un año». Néstor pide revancha, la pierde, y pide otra.',
      '',
      'El sancocho es de gallina y de verdad, con el agua de '+(agua.extra===2?'la hora de más que se ganó el mercado':'los turnos nuevos')+'. Se sirve en totumas. Doña Eduvigis reparte por orden de estatura de sus nietos y después al resto del pueblo.',
      'Don Pancho prende el primer cohete, que sale derecho, y el segundo, que sale a buscar a Cipriano. El burro atraviesa la plaza con una guirnalda de corbata. No hay heridos; hay cuentos para un año.',
      'La maestra Clara habla lo que dura un reloj de arena de la escuela, contado por el público. Dice gracias, nombra a las veintitrés costureras y se sienta cuando cae el último grano. Hay quien llora de puro alivio por la brevedad.'
    ]
    pagina({titulo:ACTOS[n][1],quien:ACTOS[n][0],nombre:['Los muchachos','El contrapunteo','','La olla grande','Don Pancho','Maestra Clara'][n],
      pie:'Número '+(v.turno+1)+' de 4',texto:textos[n],
      acciones:[[v.turno<3?'Sigue el programa':'Juntar a todos pa’ la foto',()=>{v.turno++;save();noche()}]],
      dibujo(g,t){
        pintarNoche(g,t,{silla:v.silla===1&&v.tocada,arpa:v.tocada,sinMaru:n===3||n===4})
        if(n===0)for(let i=0;i<4;i++)caminante(g,i%2?'nina':'nino',260+52*i,268+(motion.matches?0:par(Math.sin(t/160+i*2)*3)),t+i*90,2)
        if(n===1){caminante(g,'tendero',282,268,0,2);caminante(g,'artesana',366,268,0,2)}
        if(n===3){cosa(g,'olla',412,314);caminante(g,'cocinera',470,314,0,2)}
        if(n===4){cosa(g,'burro',436+(motion.matches?0:par(Math.sin(t/300)*24)),320);for(const [x,y] of [[140,96],[420,70],[520,120]])for(let k=0;k<8;k++){const r=motion.matches?20:8+(t/40+x)%26;for(const [q,w] of [[1,4],[.65,2]])punto(g,x+Math.cos(k*.785)*r*q,y+Math.sin(k*.785)*r*q,w,w,k%2?oro:'#ff8a6a')}}
        if(n===5)caminante(g,'abuela',330,286,0,2)
      }
    })
  }
  function lolo(){
    const d=datos()
    const decidir=v=>{
      d.verbena.silla=v;save()
      pagina({titulo:v?'Una silla':'Desde la mata de mango',quien:'lolo',nombre:'Don Eulogio',pie:v?'Sentado a la orilla':'De pie, al fondo',
        texto:v?'Se queda mirando la silla como si fuera a morderlo. Se sienta en la puntica, la arrima medio metro hacia afuera y se pone las manos sobre las rodillas. Doña Eduvigis, que está al lado, recoge su cartera, lo piensa, y la vuelve a dejar donde estaba.':'«Claro. Allá está bien. Allá se oye». Camina hasta la mata, se para donde no le da la luz y se cruza las manos atrás. Don Néstor le echa una mirada larga y después mira pa’l arpa. Nadie más voltea.',
        acciones:[['Que suene el arpa',noche]],
        dibujo:(g,t)=>pintarNoche(g,t,{silla:!!v,lejos:!v,arpa:true})})
    }
    pagina({titulo:'Alguien pide permiso',quien:'lolo',nombre:'Don Eulogio',pie:'Sin uniforme y sin escolta',
      texto:'Viene de liquiliqui, planchado por él mismo, se nota. La boina no se la quitó. «Buenas noches. No vengo a hablar». Traga. «Me dijeron que hoy tocan esa arpa. Si no es molestia, quisiera oírla desde allá, lejos. Si es molestia, me voy y ya».\nLa plaza se quedó callada y lo está mirando a usted.',
      acciones:[['Acercarle una silla',()=>decidir(1)],['Que oiga desde la mata de mango',()=>decidir(0)]],
      dibujo:(g,t)=>pintarNoche(g,t,{lejos:true,arpa:true})})
  }
  function finArpa(){
    const v=datos().verbena,nombre=v.arpista===1?'Don Tobías':ARPISTAS[v.arpista][1]
    const final=v.silla?
      'La frase sale entera. Don Eulogio tiene la cara quieta y le corre agua por los cachetes. No aplaude hasta que aplauden todos. Luz Marina le pone una totuma de sancocho en las piernas sin preguntarle. «Mañana, si me dejan», dice él, «vengo a afinarla. Nada más a afinarla».':
      'La frase sale entera. Cuando empiezan los aplausos ya no hay nadie en la mata de mango. En el tronco quedó clavado, con una espina, un caballo dibujado a lápiz en la parte de atrás del programa.'
    pagina({titulo:'«A mi Lolo»',quien:ARPISTAS[v.arpista][0],nombre,pie:'La frase completa',texto:final,
      acciones:[['Sigue el programa',()=>{v.turno++;save();noche()}]],
      dibujo:(g,t)=>pintarNoche(g,t,{silla:!!v.silla,arpa:true})})
  }
  function arpa(aviso){
    const d=datos(),v=d.verbena,[,quien]=ARPISTAS[v.arpista]
    const nombre=v.arpista===1?'Don Tobías':quien
    const pista=v.silla?'Desde la silla, sin levantar la voz, don Eulogio dice: «Mi mamá la cantaba así. Arranca en la más gorda, salta por encima de una, se devuelve un pasito y vuelve a saltar por encima de una».':'La maestra mete la mano en la caja del arpa y saca un papelito amarillo: «Pa’ cuando se te olvide: arranca en la más gorda, salta por encima de una, devuélvete un pasito y vuelve a saltar por encima de una».'
    const pulsar=n=>{
      if(n!==MELODIA[v.cuerdas.length]){v.cuerdas=[];save();arpa('Suena a puerta sin aceite. '+nombre+' respira y arranca la frase otra vez. ');return}
      v.cuerdas.push(n)
      if(v.cuerdas.length<4){save();arpa();return}
      v.tocada=true;save()
      finArpa()
    }
    pagina({titulo:'La tercera frase',
      texto:(aviso||'Van dos frases preciosas y en la tercera a '+nombre+' se le borra la cabeza. ')+pista+'\nToque las cuerdas en orden. Del 1 (la gorda) al 4 (la flaquita).',
      acciones:['1 · la gorda','2 · la segunda','3 · la tercera','4 · la flaquita'].map((n,i)=>['Cuerda '+n,()=>pulsar(i+1)]),
      tocar(x,y){const n=Math.round((x-176)/96)+1;if(y>50&&y<340&&n>=1&&n<=4)pulsar(n)},
      tecla(k){if(!/^[1-4]$/.test(k))return false;pulsar(+k);return true},
      dibujo(g){
        paisaje(g,'noche')
        // La caja del arpa, con su clavijero.
        bloque(g,108,40,424,316,'#8a5434',tinta)
        for(let y=52;y<346;y+=14)for(let x=114+(y*5)%30;x<506;x+=64){punto(g,x,y,20,2,'#5c3430');punto(g,x+8,y+2,22,2,'#b87c48')}
        bloque(g,124,56,392,284,'#34253e',oro)
        // Dentro, la madera de la tapa armónica a la luz de los faroles, con sus bocas.
        brillo(g,320,210,190,150,'#7a3c3cc0')
        for(const x of [224,416])for(const [r,c] of [[14,'#c8965a'],[10,'#160c2c']])for(let y=-r;y<r;y+=2){const w=par(Math.sqrt(r*r-y*y));punto(g,x-w,250+y,w*2,2,c)}
        for(let i=0;i<4;i++){
          const x=176+96*i,tocada=v.cuerdas.includes(i+1),ancho=8-i*2
          if(tocada)brillo(g,x,196,30,130,'#80efd4a0')
          punto(g,x-par(ancho/2)-2,70,ancho+4,254,tinta);punto(g,x-par(ancho/2),70,ancho,254,tocada?jade:'#e8d498')
          for(let y=74;y<322;y+=8)punto(g,x-par(ancho/2),y,2,4,'#fff8e0')
          for(const y of [62,318]){bloque(g,x-8,y,16,12,'#f7be46',tinta);punto(g,x-2,y+4,4,4,'#5c3430')}
          bloque(g,x-16,344,32,28,tinta,oro);letras(g,String(i+1),x,366,28,tocada?jade:oro,22,'center')
        }
        bloque(g,156,374,328,32,tinta,oro)
        letras(g,'Notas: '+v.cuerdas.length+' de 4',320,397,320,marfil,19,'center')
      }
    })
  }

  // ═════════ La foto ═════════
  const seis=()=>s.heroes.map((h,i)=>({h,id:i?equipos[i]:s.lider})).filter(q=>q.h.unido).map(q=>q.id)
  function pintarFoto(g){
    const d=datos(),[bronce,piedra,yeso]=d.estatuas.usos,v=d.verbena
    paisaje(g,'tarde')
    guirnalda(g,0)
    // Al fondo, los cinco puestos con su gente; delante, lo que salió de las estatuas, los vecinos y los héroes.
    d.mercado.puestos.forEach((n,i)=>cosa(g,'puesto'+n,70+108*i,228))
    cosa(g,'cartel',556,136)
    letras(g,'AGUA',556,70,116,oro,18,'center')
    letras(g,d.agua.h.join(' · ')+' h',556,94,116,marfil,16,'center')
    cosa(g,bronce?'columpio':'campana',62,286)
    cosa(g,yeso?'mascaras':'tizas',yeso?90:562,yeso?160:290)
    if(!v.silla){
      // Al fondo, medio tapado por una mata de mango.
      eulogio(g,false,498,280);cosa(g,'mata',552,292)
    }
    for(const [id,x] of [['abuela',140],['artesana',196],['tendero',346],['cocinera',404]])caminante(g,id,x,288,0,2)
    cosa(g,'arpa',262,296)
    caminante(g,ARPISTAS[v.arpista][0],296,300,0,2)
    cosa(g,piedra?'lavadero':'banco',80,336)
    cosa(g,d.mercado.cuentas?'radio':'pizarron',598,338)
    if(v.silla)eulogio(g,true,492,332)
    const grupo=seis()
    grupo.forEach((id,i)=>caminante(g,id,320+(i-(grupo.length-1)/2)*56,384,0,2))
    for(const [id,x,y] of [['andina',34,378],['nino',88,388],['llanero',142,376],['nina',498,388],['estudiante',554,378]])caminante(g,id,x,y,0,2)
    cosa(g,'burro',582,396)
    if(ARPISTAS[v.arpista][0]!=='abuelo')caminante(g,'abuelo',452,300,0,2)
    bloque(g,120,392,400,22,tinta,oro)
    letras(g,'Santa Rosalía · la primera verbena',320,408,392,marfil,16,'center')
  }
  function foto(recien){
    const d=datos(),cacao=recien?cerrarEpisodio(3):''
    pagina({titulo:'La foto del pueblo entero',
      texto:(recien?'Ninoska pide que nadie se mueva. Cipriano se mueve. Se repite cuatro veces y sale buena la quinta. ':'La foto está pegada en la puerta de la escuela, con un poquito de almidón. ')+
        (d.verbena.silla?'En la orilla, en su silla, don Eulogio no mira a la cámara: mira el arpa.':'Si se fija bien al fondo, a la derecha, junto a una mata, hay una boina roja. Alguien volvió a ver.')+
        ' '+cacao,
      acciones:[],dibujo:pintarFoto})
  }

  // ═════════ Lo que se comenta por el pueblo ═════════
  function comentario(i){
    const d=datos(),n=d.ep,a=d.agua,[bronce,piedra,yeso]=d.estatuas.usos,v=d.verbena
    const frases={
      0:['abuela','Maestra Clara',[
        n>0&&'Al Cerro le tocan '+a.h[1]+' horas. El limonero volvió en sí y ayer dio un limón, uno solo, que se rifó.',
        n>1&&(bronce?'Los columpios están en el patio. El recreo dura ahora lo que aguante mi garganta.':'Desde que hay campana, los muchachos llegan puntuales nada más por jalar la cuerda.'),
        n>1&&(yeso?'Las máscaras cuelgan en la pared del salón. Dividir con un diablo mirando rinde mucho más.':'Con las tizas alcanza hasta julio, si nadie vuelve a dibujarme a mí.')]],
      1:['abuela','Secretaria del concejo',[
        n>0&&(a.llave===0?'Julián abre la toma a las seis en punto. Trae el reloj de su hermano.':a.llave===1?'La llave la llevan los muchachos. El acta del agua viene con dibujos y la archivamos igual.':'La llave la lleva Don Pancho. En el acta, Cipriano figura como acompañante sin voto.'),
        n>1&&'En el libro quedó escrito: nueve estatuas salieron, '+(bronce?'unos columpios':'una campana')+' y '+(piedra?'un lavadero':'unos bancos')+' entraron.']],
      2:['andina','Doña Eduvigis',[
        n>0&&'Mis dos horas, clavadas. Los once nietos huelen a jabón y no los reconozco.',
        n>1&&(piedra?'Yo me voy hasta el lavadero aunque tengo tanque. Allá está el chisme fresco.':'Me aparté un banco. Le puse una almohada y ya es mío por costumbre.'),
        n>3&&(v.silla?'Ese señor se me sentó al lado en la verbena. Le presté el abanico. Me lo devolvió.':'Lo vi parado solo en la mata. Me dieron ganas de llevarle un taburete, pero ya se había ido.')]],
      3:['artesana','Yuraima',[
        n>0&&'La Enramada tiene '+a.h[0]+' horas de agua. Mire los pipotes: llenos y con tapa.',
        n>2&&'Me tocó el puesto '+(d.mercado.puestos.indexOf(3)+1)+'. Vendo más retazos que en toda mi vida y la tela no huele a nada.',
        n>3&&(v.silla?'Don Eulogio vino a preguntarme si le cosía un botón. Se lo cosí. Le cobré, como a todo el mundo.':'Dejó un caballo dibujado en la mata. Yo lo guardé en la lata de los hilos, no sé bien pa’ qué.')]],
      5:['estudiante','Ninoska',[
        n>2&&(d.mercado.cuentas?'El sábado las cuentas tuvieron más oyentes que el béisbol.':'El pizarrón del mercado me quitó la primicia: cuando leo una cifra ya la saben.'),
        n>3&&'Grabé la tercera frase del arpa. La pongo al cerrar la transmisión y llaman pa’ pedirla otra vez.']],
      6:['abuelo','Don Tobías',[
        n>0&&'Imprimí los turnos del agua en letra de afiche. Se entienden hasta sin anteojos.',
        n>3&&(v.arpista===1?'Me quedaron temblando los dedos tres días. Y ojalá me vuelvan a temblar así.':ARPISTAS[v.arpista][1]+' quiere aprender la cuarta frase. Yo no sé si existe, pero la vamos a buscar.')]],
      7:['tendero','Don Néstor',[
        n>0&&'Al mercado le tocan '+a.h[2]+' horas. El piso brilla tanto que ya se resbaló el señor cura.',
        n>2&&(d.mercado.cuentas?'Los sábados cierro un rato pa’ oír las cuentas. Me pongo nervioso aunque estén bien.':'Ese pizarrón lo suma medio pueblo. Nunca había estado tan derecho en mi vida.'),
        n>2&&'La medallita de la balanza sigue en el frasco de los botones. Sirve pa’ que no se me olvide.']]
    }[i]
    if(!frases)return null
    const dice=frases[2].filter(Boolean)
    return dice.length?[frases[0],frases[1],dice.join('\n')]:null
  }

  // ═════════ Puertas de entrada ═════════
  function empezar(n){
    cargar()
    const d=datos()
    if(n!==d.ep){volver();return}
    if(n===0)asamblea()
    else if(n===1){
      if(d.estatuas.listas.length){patio();return}
      charla(8,'cocinera','Señora Altagracia','El concejo votó bajar las nueve estatuas, y ahí las tiene. La segunda votación, la de quién las cargaba, la perdió Julián. Me están ocupando el sitio del cilantro. Antes de decidir qué se hace con ellas hay que saber de qué está hecha cada una, porque con yeso no se funde una campana.',
        [['Salir al patio',()=>patio()]],'Las nueve estatuas')
    }else if(n===2){
      if(d.mercado.puestos.length||d.mercado.abierto){puestos();return}
      charla(7,'tendero','Don Néstor','Se acabó la santamaría abajo. Ahora somos cooperativa: cinco puestos y una sola caja. Lo difícil no fue conseguir la mercancía, fue que cada quien me dijo dónde se quiere poner, y me lo dijo gritando. Acomódelos usted, que de usted no se van a atrever a quejarse. Mucho.',
        [['Oír las cinco quejas',()=>puestos()]],'El mercado reabre')
    }else programa()
  }
  function anuncio(){
    const d=datos(),e=episodios[d.ep]
    charla(4,'nina','Luz Marina',e.aviso+' Eso es en '+lugares[e.sitio][1]+'.',
      [['Caminar a '+lugares[e.sitio][0],()=>calle(e.sitio)]],'Lo que toca: '+e.nombre)
  }
  function tareas(i){
    const d=datos(),botones=[]
    if(d.ep<4){
      const e=episodios[d.ep]
      if(i===e.sitio)botones.push(['Episodio '+(d.ep+1)+' · '+e.nombre,()=>empezar(d.ep)])
      else if(i===4)botones.push(['Episodio '+(d.ep+1)+' · '+e.nombre+' ('+lugares[e.sitio][0]+')',anuncio])
    }else if(i===4)botones.push(['La foto de la verbena',()=>foto(false)])
    const c=comentario(i)
    if(c)botones.push(['Qué dice '+c[1],()=>charla(i,c[0],c[1],c[2],[['Seguir la visita',()=>visitar(i)]],'Lo que se comenta')])
    return botones
  }
  // [sitio, encargo] del episodio que toca, para la flecha del mapa.
  function recado(){
    const e=episodios[s.barragan.despues?.ep??0]
    return e?[e.sitio,'Toca «'+e.nombre+'», en '+lugares[e.sitio][1]+'.']:null
  }
  return {tareas,recado}
})()
