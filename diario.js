'use strict'
// El diario del grupo: un cuaderno abierto que solo se lee. Recoge lo ya contado y dice quién espera y dónde;
// lo que falta por vivir se vive en la calle.
const DIARIO=(()=>{
 let hoja=0
 const TINTA='#3a2434',GRANATE='#8a2f3c',GRIS='#8a7460'
 const hecho=id=>!!s.cronicas?.logros?.[id]
 // Cada capítulo: título, cara, lo que se escribe en la página y, si tiene más hojas, adónde lleva pasarla.
 const CAPITULOS=[
  {n:'Lo último',cara:()=>s.lider,dice:()=>VIAJES.noticias().slice(0,3)},
  {n:'Las hojas de Aurora',cara:()=>'aurora',mas:()=>CRONICAS.cuaderno(),dice:()=>{
   const q=CRONICAS.porContar('hojas');return ['Hojas: '+q.van+' de '+q.total+'.',...q.falta.slice(0,3)]}},
  {n:'La cuadra',cara:()=>'abuela',mas:()=>CRONICAS.vecindario(),dice:()=>{
   const q=CRONICAS.porContar('cuadra');return ['Recuerdos: '+q.van+' de '+q.total+'.',...q.falta.slice(0,3)]}},
  {n:'Familias repartidas',cara:()=>'abuelo',mas:()=>CRONICAS.familias(),dice:()=>{
   const q=CRONICAS.porContar('familias');return ['Reencuentros: '+q.van+' de '+q.total+'.',...q.falta]}},
  {n:'Los Seis',cara:()=>'chelo',mas:()=>PANDILLA.lazos(),dice:()=>['Por el camino van '+s.heroes.filter(h=>h.unido).length+' de 6.','De noche, junto a un fogón, cada quien cuenta lo suyo.']},
  {n:'Los Zamuros',cara:()=>'severo',si:()=>ZAMUROS.presentados(),mas:()=>ZAMUROS.abrir(),dice:()=>[ZAMUROS.noticia()||'La banda anda por ahí, en una moto que suena a olla.']},
  {n:'Bitácora de pesca',cara:()=>'pescador',mas:()=>VIAJES.bitacora(),dice:()=>{
   const n=Object.keys(s.paseante?.capturas||{}).length;return [n?'Especies anotadas: '+n+'.':'Todavía no ha picado nada.','La caña está a la orilla del agua. Con las lluvias y de noche pican otros peces.']}},
  {n:'Santa Rosalía',cara:()=>'julian',si:()=>!!s.barragan||!!s.av?.rosalia,mas:()=>BARRAGAN.notas(),dice:()=>[BARRAGAN.medalla()?'El pueblo volvió a ser de todos.':'Un pueblo callado, entre Guanare y El Samán. Se llega en por puesto.']}
 ]
 const capitulos=()=>[...CAPITULOS,...FASE8.diario()].filter(c=>!c.si||c.si())
 const letra=(g,t,x,y,max,color=TINTA,tam=17,lado='left')=>{g.font='bold '+tam+'px "Lucida Console",monospace';g.textAlign=lado;g.fillStyle=color;g.fillText(t,x,y,max)}
 function renglones(t,ancho){
  const r=['']
  for(const p of t.split(' '))if((r.at(-1)+' '+p).trim().length>ancho)r.push(p);else r[r.length-1]=(r.at(-1)+' '+p).trim()
  return r
 }
 const RENGLON=32,ARRIBA=120,FILAS=8
 // El índice enseña ocho renglones; con más capítulos acompaña a la hoja abierta.
 const desde=n=>Math.max(0,Math.min(hoja-Math.floor(FILAS/2),n-FILAS))
 function pagina(n=hoja){
  const lista=capitulos()
  hoja=(n+lista.length)%lista.length
  const c=lista[hoja],lineas=c.dice().map(t=>RONDA.concuerda(t)),cara='cara-'+c.cara()
  urge('diario',cara)
  RONDA.mostrar({titulo:'Diario de viaje',subtitulo:c.n+' · '+fechaLarga(),texto:lineas.join('\n'),
   acciones:[['◀ Hoja anterior',()=>pagina(hoja-1)],['Hoja siguiente ▶',()=>pagina(hoja+1)],...c.mas?[['Leer «'+c.n+'»',c.mas]]:[]],
   volver:null,
   tecla(k){
    const d={arrowleft:-1,arrowup:-1,arrowright:1,arrowdown:1}[k]
    if(d){sound('menu');pagina(hoja+d);return true}
    if((k==='enter'||k==='e')&&c.mas){c.mas();return true}
    return k==='r'&&(RONDA.cerrar(),true)
   },
   tocar(x,y){
    const f=Math.floor((y-ARRIBA+22)/RENGLON),i=f+desde(lista.length)
    if(x>50&&x<314&&f>=0&&f<FILAS&&i<lista.length){sound('menu');pagina(i)}
    else if(x>330&&x<596&&c.mas)c.mas()
   },
   pintar(g){
    g.fillStyle='#4c2f38';g.fillRect(0,0,640,416)
    const im=ART.diario
    if(im)g.drawImage(im,0,0);else{g.fillStyle='#efdfb4';g.fillRect(44,40,552,330)}
    // Izquierda: el índice, escrito a mano.
    letra(g,'Diario de '+s.heroes[0].n,66,80,240,GRANATE,20)
    g.fillStyle=GRANATE;g.fillRect(66,88,236,2)
    const primera=desde(lista.length)
    if(primera)letra(g,'▲',292,ARRIBA-14,20,GRIS,12);if(primera+FILAS<lista.length)letra(g,'▼',292,ARRIBA+FILAS*RENGLON-20,20,GRIS,12)
    lista.slice(primera,primera+FILAS).forEach((q,f)=>{
     const i=f+primera,y=ARRIBA+f*RENGLON
     if(i===hoja){g.fillStyle='#e8b85a70';g.fillRect(58,y-20,250,28);g.fillStyle=GRANATE;for(let k=0;k<6;k++)g.fillRect(62+k*2,y-12+k,2,12-k*2)}
     letra(g,q.n,80,y,222,i===hoja?TINTA:GRIS,17)
    })
    // Derecha: el retrato pegado con cinta y lo que se anotó.
    const foto=ART[cara]
    g.fillStyle='#2a1a2850';g.fillRect(348,62,84,84);g.fillStyle='#fbf3dc';g.fillRect(344,58,84,84)
    if(foto){g.save();g.beginPath();g.rect(350,64,72,72);g.clip();g.fillStyle='#b7d3c8';g.fillRect(350,64,72,72);g.drawImage(foto,0,0,96,96,338,48,96,96);g.restore()}
    g.fillStyle='#e8d490c0';g.fillRect(370,52,34,12)
    renglones(c.n,12).forEach((t,i)=>letra(g,t,440,88+i*24,150,GRANATE,19))
    // Si lo anotado no cabe con letra grande, se escribe más apretado, como en cualquier cuaderno.
    const fondo=c.mas?330:348,largo=(ancho,alto)=>lineas.reduce((n,t)=>n+renglones(t,ancho).length*alto+8,0)
    const [ancho,alto,tam]=172+largo(25,20)-28<=fondo?[25,20,17]:[31,16,13]
    let y=172
    for(const t of lineas){
     for(const r of renglones(t,ancho)){if(y>fondo)break;letra(g,r,342,y,240,TINTA,tam);y+=alto}
     y+=alto>16?8:6
    }
    if(c.mas)letra(g,'pase la hoja ▶',582,350,200,GRANATE,16,'right')
   }})
 }
 function abrir(){
  if(mode!=='world'||dialogue||victory||viaje||postal)return
  RONDA.hojear(()=>pagina())
  pagina()
 }
 return {abrir,capitulos}
})()
