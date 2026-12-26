'use strict'
// Fase 08 · La gran expedición al Salto Ángel (Kerepakupai Merú), por etapas y andando: guía y equipo en el puerto,
// el río en curiara, la noche en hamaca, la selva y el mirador. s.f8.angel guarda dónde va el viaje.
const ANGEL=(()=>{
 const mio=()=>FASE8.de('angel')
 const PUERTO='f8-angel-puerto',CAMPO='f8-angel-campamento',SELVA='f8-angel-selva',LAIME='f8-angel-laime'
 const CUPO=4

 // ───── Los tres guías. Cada uno sabe una cosa distinta, y eso cambia el viaje.
 const GUIAS={
  cipriano:{n:'Don Cipriano',id:'abuelo',piedra:'morrocoy',
   consejo:'0:La lengua lisa con la punta hacia uno es agua honda. La espuma es piedra.|0:Yo le señalo con el canalete dónde está la piedra. Lo demás lo mira usted.',
   gracia:'Ve las piedras antes que nadie: en cada raudal señala un canal malo.',
   cuento:['0:Mi abuelo subía este río a pura palanca, sin motor y sin apuro.|0:En la selva, antes de la laja, el camino se parte en dos.','0:Coja por el lado donde hay una piedra que parece un morrocoy echado.|1:El otro lado también parece camino. Parece.']},
  yulimar:{n:'Yulimar',id:'estudiante',piedra:'cara',
   consejo:'1:Agua oscura es agua honda, ¡y por ahí se mete uno sin pedir permiso!|1:Yo remo delante: con Yulimar el canalete cansa la mitad.',
   gracia:'Rema como dos: remar cuesta la mitad de fuerza.',
   cuento:['1:Yo de chiquita me perdí allá arriba como una hora. ¡Una hora entera!|0:Antes de la laja el camino se abre en dos, como una horqueta.','1:Hay una piedra con cara de señor bravo. Por ese lado es.|1:No le digan bravo en voz alta, que se pone peor.']},
  wilson:{n:'Wilson',id:'cestero',piedra:'torres',
   consejo:'0:Yo escucho. Agua que suena gorda tiene piedra debajo.|0:Si pegamos, pongo el hombro: conmigo un golpe cuesta la mitad.',
   gracia:'Sabe recibir el golpe: una piedra gasta la mitad.',
   cuento:['0:De noche la quebrada habla. La ranita de cristal canta donde hay algo guardado.|0:Con linterna se le ve.','0:Y mañana, donde el camino se abre, coja donde hay tres piedras montadas.|1:Las montó mi tío. Se le caen y las vuelve a montar, terco.']}
 }
 const EQUIPO=[
  ['chinchorro','Chinchorro con mosquitero','Se duerme de verdad: se amanece en el mirador temprano.',[1,0]],
  ['capa','Capa de lluvia','El aguacero del río no le quita fuerza.',[2,0]],
  ['botas','Botas con suela','En las piedras mojadas no se resbala.',[3,0]],
  ['cuerda','Cuerda','Sirve para cruzar el caño hondo sin dar la vuelta.',[4,0]],
  ['linterna','Linterna','De noche deja buscar en la quebrada.',[5,0]],
  ['casabe','Casabe y pescado seco','Un alto en el río para reponer fuerzas.',[6,0]],
  ['remo','Canalete de repuesto','Si se parte uno en un raudal, hay otro.',[0,1]]
 ]
 const lleva=k=>mio().equipo.includes(k)
 const guia=()=>GUIAS[mio().guia]
 const en=(...ls)=>l=>ls.includes(l.id)
 const persona=()=>s.heroes[0].n
 const habla=(k,t,luego)=>{const g=GUIAS[k];say(t,g.id,g.n);dialogue.luego=luego||null}

 // ───── Puerto: escoger guía y equipo.
 function conGuia(k){
  const q=mio(),g=GUIAS[k]
  if(q.etapa&&q.etapa!=='puerto'){
   if(q.guia!==k)return habla(k,'0:Esta salida ya tiene guía. A la próxima me busca, que aquí estoy.')
   return habla(k,'0:Vamos por donde íbamos. Lo del motor y el agua es cosa mía.',()=>MENU.abrir(g.n,[{n:'Seguir la expedición',f:seguir},{n:'Todavía no'}]))
  }
  habla(k,g.consejo,()=>MENU.abrir(g.n+' · '+g.gracia,[{n:'Que nos guíe '+g.n,f:()=>{q.guia=k;q.etapa='puerto';save();sound('win');habla(k,'1:Trato hecho. Escoja en la mesa: en la curiara caben '+CUPO+' cosas, ni una más.')}},{n:'Déjeme pensarlo'}]))
 }
 function cosa(k,n,d){
  const q=mio()
  if(q.etapa&&q.etapa!=='puerto')return avisar('El equipo ya está amarrado en la curiara.')
  const puesta=lleva(k)
  MENU.abrir(n+' · '+d,[{n:puesta?'Dejar en la mesa':'Meter en la curiara ('+q.equipo.length+' de '+CUPO+')',f:()=>{
   if(puesta)q.equipo=q.equipo.filter(x=>x!==k)
   else if(q.equipo.length>=CUPO)return avisar('No cabe nada más: son '+CUPO+' cosas. Deje algo primero.')
   else q.equipo.push(k)
   sound('menu');save();avisar((puesta?'Se queda: ':'Va en la curiara: ')+n+' ('+q.equipo.length+' de '+CUPO+')')}},{n:'Dejarlo como está'}])
 }
 function embarcadero(){
  const q=mio()
  if(q.etapa&&q.etapa!=='puerto')return MENU.abrir('La curiara',[{n:'Seguir la expedición',f:seguir},{n:'Abandonar y empezar otra',f:()=>{reinicia();avisar('La salida queda anulada. Escoja guía otra vez.')}},{n:'Todavía no'}])
  if(!q.guia){sound('menu');return avisar('Sin guía no se sube el Carrao. Hable con Cipriano, Yulimar o Wilson.')}
  const seco=mes()>=12||mes()<=4
  MENU.abrir((seco?'Sequía: el río viene bajito':'Lluvias: el río viene crecido')+' · '+q.equipo.length+' de '+CUPO+' cosas',[
   {n:'Zarpar con '+guia().n,f:()=>zarpar(seco)},{n:'Revisar la mesa'}])
 }
 function reinicia(){const q=mio();Object.assign(q,{etapa:'',guia:'',equipo:[],rio:null,cuento:false,colgado:false,rana:false,tronco:false,cuerda:false});save()}
 function zarpar(seco){
  const q=mio()
  q.etapa='rio';q.seco=seco;q.mes=mes()
  q.rio={n:0,luz:12,fuerza:10,golpes:0,sinRemo:false,comido:false,canal:1,dice:'El motor arranca a la tercera. Atrás queda Canaima; delante, el Carrao.'}
  save();raudal()
 }
 function seguir(){
  const q=mio()
  if(q.etapa==='rio')return raudal()
  if(q.etapa==='campo')return FASE8.pasar(CAMPO,[10,11],'Campamento de la isla')
  if(q.etapa==='selva')return FASE8.pasar(SELVA,[14,20],'La selva del Churún')
  if(q.etapa==='mirador')return FASE8.pasar(LAIME,[3,11],'Mirador Laime')
 }

 // ───── El río: cinco raudales. Se lee el agua, se escoge canal y se decide entre remar o ir por la orilla.
 const CANALES=['de arriba','del medio','de abajo']
 const RAUDALES=['Raudal de la Boca','Raudal Arenal','Raudal del Medio','Boca del Churún','Raudal de la Vuelta']
 // h = lengua honda, p = piedra bajo la espuma, b = bajo de arena, a = lengua al revés (piedra detrás)
 function canales(n){
  const q=mio(),r=FASE8.azar('angel-raudal-'+q.salidas.length+'-'+n+'-'+q.guia,6)
  const orden=[['h','p','b'],['h','b','p'],['p','h','b'],['b','h','p'],['p','b','h'],['b','p','h']][r].slice()
  if(n>=2){const i=orden.indexOf(n%2?'p':'b');orden[i]='a'}
  if(q.seco&&n===2)return orden.map(c=>c==='h'?'b':c)
  return orden
 }
 const SENAS={h:'lisa y oscura, con una V que apunta hacia la curiara',p:'espuma revuelta; algo negro asoma y se esconde',b:'agua clara, color miel: se ven las piedritas del fondo',a:'lisa, pero la V apunta al revés, río arriba'}
 function raudal(){
  const q=mio(),r=q.rio,n=r.n,orden=canales(n),seco=q.seco&&n===2,g=guia()
  const malo=orden.indexOf('p')>=0?orden.indexOf('p'):orden.indexOf('a')
  const pista=q.guia==='cipriano'?'Don Cipriano señala con el canalete el canal '+CANALES[malo]+': «Ahí hay piedra».':
   q.guia==='wilson'?'Wilson ladea la cabeza: «El canal '+CANALES[malo]+' suena gordo».':
   n<2?'Yulimar: «Agua oscura y lisa, por ahí. La clarita es puro cascajo».':'Yulimar: «¡Ojo con la V al revés, que engaña!»'
  const ficha='Luz '+r.luz+' de 12 · Fuerza '+r.fuerza+' de 10'+(r.sinRemo?' · con el canalete partido':'')
  const texto=(r.dice?r.dice+'\n\n':'')+(seco?'El río está tan bajo que no hay canal que pase remando: toca bajarse y empujar desde la orilla.\n':'')+
   'Canal '+CANALES[r.canal]+': '+SENAS[orden[r.canal]]+'.\n'+pista
  const vuelve=f=>()=>{f();sound('menu');raudal()}
  const acciones=[
   ['▲ Canal de arriba',vuelve(()=>{r.canal=Math.max(0,r.canal-1);r.dice=''}),r.canal===0],
   ['▼ Canal de abajo',vuelve(()=>{r.canal=Math.min(2,r.canal+1);r.dice=''}),r.canal===2],
   ['Remar por el canal '+CANALES[r.canal],()=>pasa(true),seco||r.fuerza<=0],
   ['Buscar la orilla y palanquear',()=>pasa(false)]]
  if(lleva('casabe')&&!r.comido)acciones.push(['Comer casabe (+4 de fuerza)',vuelve(()=>{r.comido=true;r.fuerza=Math.min(10,r.fuerza+4);r.dice='Casabe, pescado seco y agua del río. Vuelve el alma al cuerpo.'})])
  RONDA.mostrar({titulo:(n<3?'Río Carrao · ':'Río Churún · ')+RAUDALES[n],subtitulo:(n+1)+' de 5 · '+ficha+' · '+g.n,texto,acciones,
   pintar:(c,t)=>pintaRio(c,t,orden,n),
   tocar:(x,y)=>{if(y<236)return;const k=Math.max(0,Math.min(2,Math.floor((y-236)/60)));if(k===r.canal&&!seco&&r.fuerza>0)pasa(true);else{r.canal=k;r.dice='';sound('menu');raudal()}},
   tecla:k=>{
    if(k==='arrowup'||k==='w')vuelve(()=>{r.canal=Math.max(0,r.canal-1);r.dice=''})()
    else if(k==='arrowdown'||k==='s')vuelve(()=>{r.canal=Math.min(2,r.canal+1);r.dice=''})()
    else if(k==='arrowright'||k==='d'){if(!seco&&r.fuerza>0)pasa(true)}
    else if(k==='arrowleft'||k==='a')pasa(false)
    else return false
    return true}})
 }
 function pasa(remando){
  const q=mio(),r=q.rio,n=r.n,clase=canales(n)[r.canal],partes=[]
  if(remando){
   r.fuerza-=q.guia==='yulimar'?1:2;r.luz-=1
   if(r.sinRemo)r.fuerza-=2
   if(clase==='h')partes.push('La curiara entra por la lengua como por su casa. ¡Limpiecito!')
   else if(clase==='b'){r.luz-=1;r.fuerza-=1;partes.push('Arrastra en el bajo: todos al agua a empujar, con el agua por la rodilla.')}
   else{
    const mitad=q.guia==='wilson';r.golpes++;r.fuerza-=mitad?1:2;r.luz-=mitad?1:2
    partes.push(clase==='a'?'La V engañaba: detrás había una laja. ¡Pácata!':'Había piedra bajo la espuma. ¡Pácata!')
    if(r.golpes===1){
     if(lleva('remo'))partes.push('Un canalete se parte, pero va el de repuesto.')
     else{r.sinRemo=true;partes.push('Se parte un canalete y no hay otro: remar cansa el doble.')}
    }
   }
  }else{
   r.luz-=3;r.fuerza-=1
   partes.push('Por la orilla, con la palanca y la soga. Despacio, pero sin un rasguño.')
  }
  if(n===3&&!q.seco){
   if(lleva('capa'))partes.push('Cae un palo de agua; la capa aguanta.')
   else{r.fuerza-=2;partes.push('Cae un palo de agua y no hay capa: llegan ensopados.')}
  }
  r.fuerza=Math.max(0,r.fuerza);r.luz=Math.max(0,r.luz);r.n++;r.dice=partes.join(' ');r.canal=1
  sound(remando&&(clase==='p'||clase==='a')?'chapoteo':'remo')
  if(r.n<5){save();return raudal()}
  llegaCampo()
 }
 function llegaCampo(){
  const q=mio(),r=q.rio,tarde=r.luz<=2
  q.etapa='campo';s.clock=Math.max(s.clock,FASE8.jornada()*18+13);relojVisto=null;save()
  RONDA.mostrar({titulo:'El campamento',subtitulo:(tarde?'Llegan con la linterna en la boca':'Llegan con luz todavía')+' · '+r.golpes+' golpe'+(r.golpes===1?'':'s')+' en el casco',
   texto:r.dice+'\n\nEn un recodo del Churún hay un techo de palma, dos chinchorros y un fogón. Se amarra la curiara.',volver:null,
   pintar:(c,t)=>pintaRio(c,t,null,5),acciones:[['Bajar al campamento',()=>{RONDA.salir();FASE8.pasar(CAMPO,[10,11],'Campamento de la isla')}]]})
 }

 // Las orillas que pasan y el agua con sus señas.
 function pintaRio(c,t,orden,n){
  const q=mio(),r=q.rio||{canal:1},quieto=motion.matches,T=quieto?0:t
  const {caja}=FASE8.lapiz,paisaje='f8-angel-capa-'+(n<3?'carrao':'churun')
  const tarde=(r.luz??12)<=3
  ;[[0,tarde?'#3c4c8c':'#5ca8dc'],[60,tarde?'#a86c8c':'#94ccec'],[120,tarde?'#f0a070':'#c8e8f4']].forEach(([y,col])=>caja(c,0,y,640,60,col))
  caja(c,0,180,640,56,tarde?'#f0b880':'#e0f0ec')
  urge(paisaje);const im=ART[paisaje]
  if(im){const x=-((n*128+T*.012)%640|0);c.drawImage(im,x,0);c.drawImage(im,x+640,0)}
  // Agua de té: el Carrao es oscuro de raíces.
  caja(c,0,236,640,180,'#6a3c28');caja(c,0,236,640,4,'#e8c890')
  for(let i=0;i<90;i++){const y=242+(i*37%170),x=640-((i*71+T*(.05+(y-236)/2600))%680);caja(c,x,y&~1,18+(i%4)*8,2,i%5?'#8a5434':'#b47c4c')}
  if(!orden){curiara(c,T,250,330);return}
  orden.forEach((clase,k)=>{
   const y=236+k*60
   if(k===r.canal){caja(c,0,y+2,640,2,'#ffe878');caja(c,0,y+56,640,2,'#ffe878')}
   const x0=380
   if(clase==='h'||clase==='a'){
    const s2=clase==='h'?1:-1
    for(let i=0;i<26;i++){const u=s2>0?i:25-i,x=x0+u*7;caja(c,x,y+28-i*(s2>0?.8:.8),10,3,'#f8e8c0');caja(c,x,y+30+i*.8,10,3,'#f8e8c0')}
    caja(c,x0+40,y+24,120,12,'#2c1420')
    const d=quieto?0:(t/14)%40;for(let i=0;i<3;i++)caja(c,x0+150-i*40-(s2>0?d:-d),y+29,14,2,'#a87858')
   }else if(clase==='p'){
    for(let i=0;i<60;i++){const u=(i*53)%170,v=(i*29)%44,salta=quieto?0:((t/90+i)|0)%3*2;caja(c,x0+u&~1,y+10+v-salta&~1,6,4,i%3?'#fff4e8':'#d8c8c0')}
    if(quieto||Math.floor(t/600)%3){caja(c,x0+70,y+24,34,16,'#2c2030');caja(c,x0+76,y+20,20,6,'#4c3c48')}
   }else{
    caja(c,x0,y+10,180,40,'#b4743c');caja(c,x0+14,y+16,150,28,'#d89c50')
    for(let i=0;i<34;i++){const u=(i*47)%160,v=(i*23)%26;caja(c,x0+10+u&~1,y+17+v&~1,8,4,i%2?'#8c6450':'#f0c880')}
   }
  })
  curiara(c,T,96,266+r.canal*60)
 }
 function curiara(c,t,x,y){
  const q=mio(),{caja,figura}=FASE8.lapiz,vaiven=motion.matches?0:Math.round(Math.sin(t/240))*2
  for(let i=0;i<70;i++){const h=Math.round(Math.sin(i/70*Math.PI)*12)+4;caja(c,x-70+i*2,y+vaiven+(16-h),2,h,'#3c2018');caja(c,x-70+i*2,y+vaiven+(16-h),2,4,'#d89c6c')}
  const G=guia();figura(c,G?.id||'abuelo',x-42,y+vaiven+10,2);figura(c,'ayari',x+2,y+vaiven+10,2);figura(c,'chelo',x+40,y+vaiven+10,2)
  for(let i=0;i<60;i++)caja(c,x-60+i*2,y+vaiven+12,2,6,'#97603c')
  const d=motion.matches?0:(t/60|0)%10;caja(c,x-92-d*2,y+vaiven+18,22,2,'#e8d8c0')
 }

 // ───── Campamento: cuento en el fogón, chinchorro, quebrada con linterna y a dormir.
 function cuento(){
  const q=mio(),g=guia()
  if(!g)return
  habla(q.guia,g.cuento[0],()=>{habla(q.guia,g.cuento[1]);q.cuento=true;save()})
 }
 function colgar(){const q=mio();q.colgado=true;save();sound('menu');avisar('El chinchorro queda colgado, con su mosquitero bien metido por debajo.')}
 function linterna(){
  const q=mio()
  if(!lleva('linterna'))return avisar('Se oye una ranita, pero sin linterna no se ve ni la mano.')
  if(q.rana)return avisar('La ranita sigue en su hoja, cantando como si nada.')
  const meta=FASE8.azar('angel-rana-'+q.salidas.length,12),estado={x:1,y:1,dice:'Mueva la luz y escuche: la ranita canta más duro cuando la tiene cerca.'}
  const donde=i=>[i%4,Math.floor(i/4)]
  const oido=()=>{const [a,b]=donde(meta),d=Math.abs(a-estado.x)+Math.abs(b-estado.y);return d===0?'¡Pip! Está aquí mismo.':d===1?'PIP, PIP… está pegadita.':d===2?'pip, pip… no anda lejos.':'(pip)… se oye allá, lejos.'}
  const mueve=(a,b)=>{estado.x=Math.max(0,Math.min(3,a));estado.y=Math.max(0,Math.min(2,b));estado.dice=oido();sound('menu');pinta()}
  const mira=()=>{
   if(estado.y*4+estado.x!==meta){estado.dice='Ahí solo hay hojas. '+oido();return pinta()}
   q.rana=true;save();sound('win')
   estado.dice='Una ranita de cristal, del tamaño de una uña, con el corazón que se le ve. '+(q.guia==='wilson'?'Wilson susurra: «Donde canta, mañana mire entre las raíces».':'Canta mirando hacia el monte, donde sigue el camino.');pinta(true)}
  function pinta(hallada){
   RONDA.mostrar({titulo:'La quebrada de noche',subtitulo:'Con la linterna',texto:estado.dice,
    pintar:(c,t)=>{const {caja}=FASE8.lapiz;caja(c,0,0,640,416,'#060c18')
     for(let j=0;j<3;j++)for(let i=0;i<4;i++){const X=40+i*150,Y=40+j*124,luz=i===estado.x&&j===estado.y;if(luz){oval(c,X+56,Y+52,86,62,'#e8f0a81c');oval(c,X+56,Y+52,62,46,'#e8f0a824')}
      for(let k=0;k<9;k++)oval(c,X+16+(k*37%84),Y+22+(k*53%64),18,8,luz?(k%2?'#3c7c48':'#5ca058'):'#10201c')
      if(luz&&j*4+i===meta){oval(c,X+56,Y+56,14,9,'#8cd870');oval(c,X+56,Y+58,7,5,'#d8f4c0');for(const d of [-8,8]){oval(c,X+56+d,Y+47,5,5,'#f4f0a0');caja(c,X+55+d,Y+46,3,3,'#101820')}oval(c,X+56,Y+58,2,2,'#e84c5c')}
      else if(!luz&&(Math.floor(t/700)+i*3+j)%7===0){caja(c,X+50,Y+50,3,3,'#8c9c58');caja(c,X+62,Y+50,3,3,'#8c9c58')}}},
    tocar:hallada?undefined:(x,y)=>{const i=Math.max(0,Math.min(3,Math.floor((x-20)/150))),j=Math.max(0,Math.min(2,Math.floor((y-30)/124)));if(i===estado.x&&j===estado.y)mira();else mueve(i,j)},
    tecla:k=>{if(hallada)return false;if(k==='arrowleft'||k==='a')mueve(estado.x-1,estado.y);else if(k==='arrowright'||k==='d')mueve(estado.x+1,estado.y);else if(k==='arrowup'||k==='w')mueve(estado.x,estado.y-1);else if(k==='arrowdown'||k==='s')mueve(estado.x,estado.y+1);else if(k==='enter'||k==='e')mira();else return false;return true},
    acciones:hallada?[['Volver al fogón',()=>RONDA.salir()]]:[['◀',()=>mueve(estado.x-1,estado.y),estado.x===0],['▶',()=>mueve(estado.x+1,estado.y),estado.x===3],['▲',()=>mueve(estado.x,estado.y-1),estado.y===0],['▼',()=>mueve(estado.x,estado.y+1),estado.y===2],['Mirar aquí',mira]]})
  }
  pinta()
 }
 function dormir(){
  const q=mio()
  MENU.abrir(q.cuento?'A dormir':'¿Sin oír el cuento de '+guia().n+'?',[{n:'Dormir hasta mañana',f:()=>{
   const bien=q.colgado
   q.etapa='selva';s.clock=(FASE8.jornada()+1)*18+(bien?1:6);relojVisto=null;save()
   FASE8.pasar(SELVA,[14,20],'La selva del Churún')
   avisar(bien?'Amanece con araguatos. Se durmió como un lirón: el mirador los va a coger temprano.':'Mala noche y puro zancudo. Salen tarde, casi a mediodía.')}},{n:'Todavía no'}])
 }

 // ───── La selva: piedras, tronco, cuerda y la horqueta del camino.
 const RANAS=[[10.6*32,18.3*32,-22],[17.6*32,16.4*32,24],[13.4*32,10.5*32,-20],[21.5*32,9.6*32,26],[11.5*32,4.6*32,-24],[18.8*32,14.6*32,22]]
 const PIEDRAS=[];for(let y=16;y<18;y++)for(let x=12;x<17;x++)PIEDRAS.push([x,y])
 // El paso seco cambia en cada salida: entra por c1, corre por la fila de abajo y sale por c2.
 function secas(){
  const q=mio(),c1=12+FASE8.azar('angel-p1-'+q.salidas.length,5),c2=12+(FASE8.azar('angel-p2-'+q.salidas.length,4)+c1-11)%5
  const r=new Set();for(let x=Math.min(c1,c2);x<=Math.max(c1,c2);x++)r.add('17,'+x);r.add('16,'+c2);return {r,c1,c2}
 }
 const correcto=()=>FASE8.azar('angel-horqueta-'+mio().salidas.length,2)// 0 izquierda, 1 derecha
 function pisar(x,y){
  if(s.lugar!==SELVA)return
  const q=mio()
  if(q.etapa!=='selva')return
  if((y===16||y===17)&&x>=12&&x<=16&&!lleva('botas')&&!secas().r.has(y+','+x)){
   s.x=14;s.y=18;s.dir=3;ruta=null;soltar();sound('chapoteo')
   return avisar('¡Zuas! Piedra con musgo. Vuelven a la orilla. Las secas y grises sí aguantan.')
  }
  if(y===1){
   const lado=x<14?0:1
   if(lado===correcto()){q.etapa='mirador';save();FASE8.pasar(LAIME,[3,11],'Mirador Laime');return}
   s.y=4;s.x=lado?19:10;ruta=null;soltar();sound('menu')
   avisar('Por aquí el monte se cierra: no era. Acuérdese de la piedra del cuento.')
  }
 }
 function tronco(){
  const q=mio(),PASOS=['izquierda','derecha'],orden=[0,1,2,3,4].map(i=>FASE8.azar('angel-tronco-'+q.salidas.length+'-'+i,2))
  let k=0,fase='mira'
  const pon=(dice)=>RONDA.mostrar({titulo:'El tronco sobre el caño',subtitulo:fase==='mira'?'Mire bien dónde está el musgo':'Paso '+(k+1)+' de 5',texto:dice,
   pintar:(c)=>{const {caja,figura}=FASE8.lapiz;caja(c,0,0,640,416,'#12282c');caja(c,0,260,640,156,'#6a3c28');for(let i=0;i<40;i++)caja(c,i*97%640,270+i*31%140,26,2,'#a87048')
    caja(c,20,200,600,44,'#714534');caja(c,20,200,600,8,'#a87c50');caja(c,20,238,600,6,'#3c2420')
    for(let i=0;i<5;i++){const X=80+i*108;if(fase==='mira'){oval(c,X+(orden[i]?24:-24),212,22,9,'#5c8c3c');oval(c,X+(orden[i]?24:-24),209,14,5,'#98c454');FASE8.lapiz.letra(c,String(i+1),X,262,{lado:'center'})}else if(i<k){oval(c,X,214,8,4,'#e8d8a0')}}
    figura(c,'ayari',fase==='mira'?36:80+k*108,212,2)},
   acciones:fase==='mira'?[['Ya me lo sé: a cruzar',()=>{fase='cruza';pon('Pise del lado SIN musgo, paso por paso, igual que lo vio. Sin apuro: nadie cuenta el tiempo.')}]]:[['Cargar a la izquierda',()=>paso(0)],['Cargar a la derecha',()=>paso(1)],['Volver a mirar',()=>{fase='mira';k=0;pon('Otra miradita, que no cuesta nada.')}]],
   tecla:t=>{if(fase==='mira'){if(t==='enter'||t==='e'){fase='cruza';pon('Pise del lado sin musgo, paso por paso.');return true}return false}if(t==='arrowleft'||t==='a')paso(0);else if(t==='arrowright'||t==='d')paso(1);else return false;return true}})
  function paso(lado){
   if(lado===orden[k]){k=0;fase='mira';sound('chapoteo');return pon('¡Al agua, patos! Del lado del musgo se resbala. Se sube otra vez y se mira con calma.')}
   k++;sound('menu')
   if(k<5)return pon(['Firme.','Va bien, no mire el agua.','Ya por la mitad.','Falta el último.'][k-1])
   q.tronco=true;save();sound('win');RONDA.salir();avisar('Al otro lado, secos. El tronco ya no asusta a nadie.')
  }
  pon('El tronco tiene musgo de un lado en cada tramo. Cuando cruce, cargue el peso al lado limpio.')
 }
 function amarrar(){
  const q=mio()
  if(!lleva('cuerda'))return habla(q.guia,'3:Sin cuerda por aquí no pasa nadie: el caño está hondo.|0:Hay que dar la vuelta por las lajas, río abajo. Es más largo y ya.')
  q.cuerda=true;save();sound('win');habla(q.guia,'1:Amarrada de horcón a horcón. Agárrese con las dos manos y no mire el agua.')
 }
 function hallazgo(){
  const q=mio()
  q.secreto=true;s.cacao+=30;save();sound('win')
  say('0:Una lata de galletas entre las raíces, sellada con cera. Dentro hay un papelito.|0:«Si llegaste hasta aquí, no saques nada todavía. Primero mira. — Aurora»|1:Y debajo, envueltas en hoja de plátano, unas monedas de cacao. (30)',s.lider,persona())
 }

 // ───── El mirador: la escena grande. Sin texto ni botones; el encuadre se abre solo.
 const ABRE=11000,SIGUE=13000
 let cuadroDesde=null,conEstilo=false
 function estilo(){
  if(conEstilo)return
  try{
   const st=document.createElement('style')
   st.textContent='#ronda[data-mudo] header,#ronda[data-mudo] #ronda-contenido{display:none!important}'+
    '#ronda[data-mudo]{width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;border-radius:0;background:#05060c;overflow:hidden}'+
    '#ronda[data-mudo]>*{height:100dvh;display:flex;justify-content:center;align-items:center;margin:0;padding:0;gap:0}'+
    '#ronda[data-mudo] #ronda-arte{width:auto!important;height:auto!important;max-width:100vw!important;max-height:100dvh!important;aspect-ratio:640/896;min-height:min(100dvh,140vw);margin:0 auto;border:0;border-radius:0}'
   document.head?.append(st);conEstilo=true
  }catch{}
 }
 function destapa(){
  if(cuadroDesde===null)return
  cuadroDesde=null
  const v=el('ronda'),l=el('ronda-arte')
  delete v.dataset.mudo;l.width=640;l.height=416
 }
 function asomarse(){
  const q=mio()
  if(q.etapa!=='mirador'&&!q.salidas.length)return avisar('Desde aquí se oye caer el agua, pero falta llegar con la expedición.')
  estilo()
  for(const n of ['muro','niebla','frente'])urge('f8-angel-capa-'+n)
  cuadroDesde=now()
  const lienzo=el('ronda-arte');lienzo.width=640;lienzo.height=896;el('ronda').dataset.mudo='si'
  const hora=((s.clock%18)+18)%18,seco=q.etapa==='mirador'?q.seco:(mes()>=12||mes()<=4),lluvia=llueve()
  const fin=()=>{destapa();RONDA.salir();q.visto=(q.visto||0)+1;save();sync()}
  const sigue=()=>{if(cuadroDesde!==null&&!motion.matches&&now()-cuadroDesde<SIGUE)cuadroDesde=now()-SIGUE;else fin()}
  RONDA.mostrar({titulo:'Kerepakupai Merú',volver:null,pintar:(c,t)=>pintaSalto(c,t,{hora,seco,lluvia}),tocar:sigue,
   tecla:k=>{if(k==='escape')fin();else if(k==='enter'||k==='e'||k===' ')sigue();return true}})
 }
 const azar=i=>{const v=Math.sin(i*91.7+13.1)*43758.5453;return v-Math.floor(v)}
 const HEROES_COLOR=[['#2c1c28','#e8584f'],['#21192b','#2a78b0'],['#5a3420','#f4c030'],['#21192b','#3a9c6a'],['#8a3c1c','#c46cb0'],['#2c2030','#f4f0e4']]
 function pintaSalto(c,t,{hora,seco,lluvia}){
  const quieto=motion.matches,paso=quieto?SIGUE:t-(cuadroDesde??t),T=quieto?0:t
  const {caja}=FASE8.lapiz
  const noche=hora>=12.5&&hora<17.5,alba=hora<2||hora>=17.5,dorada=hora>=10&&hora<12.5
  c.save()
  // La cámara: empieza pegada a las seis espaldas y se abre hasta la cascada entera.
  const u=Math.min(1,paso/ABRE),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,k=Math.pow(5,1-e),fy=846+(448-846)*e
  const tx=320-320*k,ty=Math.max(896-896*k,Math.min(0,448-fy*k))
  c.setTransform(k,0,0,k,tx,ty)
  const cielo=noche?['#05081c','#0c1434','#1a2450']:alba?['#4c5c9c','#c88ca0','#f8c890']:dorada?['#4c7cc0','#e8a878','#ffd890']:lluvia?['#6c7c94','#94a4b4','#b8c4cc']:['#3c84d0','#6cace4','#b4dcf4']
  cielo.forEach((col,i)=>caja(c,0,i*48,640,49,col));caja(c,0,144,640,752,cielo[2])
  if(noche)for(let i=0;i<60;i++)if(quieto||Math.floor(t/500+i)%9)caja(c,Math.floor(azar(i)*320)*2,Math.floor(azar(i+99)*56)*2,2,2,'#e8ecff')
  else if(!lluvia)for(let i=0;i<5;i++){const x=((i*173+T*.004)%780)-120,y=14+i*17%60;for(let j=0;j<5;j++)caja(c,(x+j*22)&~1,(y-((j===2)?8:j%2*4))&~1,44,12,'#ffffffa0')}
  const lam=n=>{const im=ART['f8-angel-capa-'+n];if(!im)urge('f8-angel-capa-'+n);return im}
  const muro=lam('muro');if(muro)c.drawImage(muro,0,0,640,896)
  // El agua: un chorro que arriba cae entero y abajo se deshace en rocío. En sequía baja mucho menos.
  const ancho=seco?.45:1,LAB=110
  // El chorro entero hasta media pared; de ahí para abajo se va deshilachando en mechones.
  for(let y=LAB;y<600;y+=2){const a=Math.max(2,Math.round((6+(y-LAB)/15)*ancho*(seco&&y>250?.6:1)))&~1,x=(320-a/2+Math.round(Math.sin(y/23+Math.sin(y/61))*2)*2)&~1,rota=Math.max(0,(y-260)/340)
   for(let q=0;q<a;q+=2){const f=Math.floor((y-T*.09+azar(q+5)*40)/(10+(q%3)*4))
    if(azar(f*7+q*13)<rota*.85+(q<2||q>=a-2?.25:0)+(seco?.15:0))continue
    caja(c,x+q,y,2,2,q<2?'#c4d8f0':q>=a-2?'#a8c0e0':azar(f+q)>.6?'#ffffff':y>420?'#e4f0fcc0':'#e4f0fc')}}
  const N=seco?320:900
  for(let i=0;i<N;i++){const v=(T/(2600+azar(i)*1500)+azar(i+7))%1,y=LAB+60+Math.pow(v,1.25)*500,abre=(6+Math.pow(v,1.6)*96)*ancho,x=320+(azar(i+3)+azar(i+17)-1)*abre*.72+Math.sin(v*9+i)*v*5
   caja(c,x&~1,y&~1,2,v<.6?10:v<.82?6:2,v<.5?(i%3?'#ffffff':'#c8dcf4'):v<.82?'#f0f8ffb0':'#f0f8ff80')}
  const niebla=lam('niebla')
  if(niebla){const x=-((T*.006)%640|0);c.drawImage(niebla,x,0,640,896);c.drawImage(niebla,x+640,0,640,896)}
  // El agua pulverizada al pie.
  for(let i=0;i<(seco?160:520);i++){const v=(T/(3200+azar(i+11)*2600)+azar(i+31))%1,x=320+(azar(i+41)-.5)*(70+v*210)*ancho,y=655-v*100*azar(i+51)+azar(i+61)*36
   caja(c,x&~1,y&~1,v>.6?2:4,2,v>.66?'#ffffff50':'#ffffffa8')}
  // Arcoíris en el rocío: solo de mañanita o por la tarde, con sol.
  if(!noche&&!lluvia&&(hora>=1&&hora<4.5||hora>=8&&hora<11.5)){
   ['#f05c5c','#f8a040','#f8e050','#6cd070','#50b0f0','#7878e0','#b070d0'].forEach((col,i)=>{const R=150-i*4;for(let a=0;a<=Math.PI;a+=.006){const x=320+Math.cos(a)*R*1.15,y=690-Math.sin(a)*R;if(Math.sin(a)>.08){caja(c,x&~1,y&~1,2,2,col+(Math.sin(a)<.45?'24':'44'));caja(c,x&~1,(y&~1)+2,2,2,col+(Math.sin(a)<.45?'24':'44'))}}})
  }
  // Vencejos y guacamayas cruzando.
  if(!noche){
   for(let i=0;i<9;i++){const x=((azar(i+70)*700+T*(.018+azar(i)*.014))%760)-60,y=150+azar(i+80)*330+Math.sin(T/700+i)*10,al=quieto?0:Math.floor(T/160+i)%2
    const X=x&~1,Y=y&~1;caja(c,X,Y,4,2,'#181426');caja(c,X-4,Y-(al?2:-2),4,2,'#181426');caja(c,X+4,Y-(al?2:-2),4,2,'#181426')}
   for(let i=0;i<2;i++){const x=760-((T*.03+i*30+200)%900),y=520+i*16+Math.sin(T/400+i)*6,al=quieto?0:Math.floor(T/220+i)%2,X=x&~1,Y=y&~1
    caja(c,X,Y,10,4,'#d83c2c');caja(c,X+10,Y+2,10,2,'#2a78c0');caja(c,X+2,Y+(al?4:-6),6,6,'#2a78c0');caja(c,X-4,Y,4,4,'#f4f0e4')}
  }
  const frente=lam('frente');if(frente)c.drawImage(frente,0,0,640,896)
  // La hora tiñe todo menos a los que miran, que se recortan contra el agua.
  if(noche||alba||dorada){c.globalCompositeOperation='multiply';caja(c,0,0,640,896,noche?'#4c5c9c':alba?'#e8c4d4':'#ffd8a8');c.globalCompositeOperation='source-over'}
  if(noche){caja(c,300,30,26,26,'#f4f0d8');caja(c,308,26,10,34,'#f4f0d8');caja(c,296,38,34,10,'#f4f0d8')}
  // Los Seis, diminutos, de espaldas.
  const unidos=s.heroes.map((m,i)=>[m,i]).filter(([m])=>m.unido)
  unidos.forEach(([m,i],j)=>{const [pelo,ropa]=HEROES_COLOR[i%6],x=320+Math.round((j-(unidos.length-1)/2)*11)*2,y=850+(j%2)*2+(i===0?-2:0),O='#120c1c'
   const p=(a,b,w,h,col)=>caja(c,x+a*2,y+b*2,w*2,h*2,col)
   p(-3,-12,6,6,O);p(-2,-13,4,1,O);p(-2,-12,4,5,pelo);p(-4,-6,8,5,O);p(-3,-6,6,4,ropa);p(-2,-5,4,3,i%2?'#5a3c2c':'#3c4c6c');p(-3,-2,2,3,O);p(1,-2,2,3,O);p(-2,-7,4,1,'#c8885c');p(-2,-11,1,2,'#ffffff30')})
  c.restore()
  // La seña de seguir: tres puntitos en una esquina, y solo al final.
  if(paso>=SIGUE&&(quieto||Math.floor(t/700)%3))for(let i=0;i<3;i++){caja(c,588+i*14,868,8,8,'#21192b');caja(c,590+i*14,870,4,4,'#fff4d8')}
 }
 function bajar(){
  const q=mio()
  if(q.etapa!=='mirador')return avisar('La curiara está abajo. Se baja por la selva, por donde se vino.')
  if(!q.visto&&!q.salidas.length)return avisar('¿Sin asomarse? Acérquese a la baranda primero.')
  habla(q.guia,'0:Río abajo es más rápido: el agua trabaja sola.|1:Cuando quiera volver, en otro tiempo y con otra gente, el salto no se muda.',()=>{
   q.salidas.push({guia:q.guia,mes:q.mes,seco:!!q.seco,golpes:q.rio?.golpes||0,secreto:!!q.secreto})
   reinicia();RONDA.salir();s.vuelta=null
   // Se desembarca al lado del puerto de curiaras.
   const [px,py]=SITIOS.plan(LUGARES.canaima).get('angel-puerto'),R=LUGARES.canaima.rejilla
   colocar('canaima',[[0,1],[0,-1],[-1,0],[1,0]].map(([a,b])=>[px+a,py+b]).find(([x,y])=>SE_PISA.includes(R[y][x])),0);mode='world';sync('world');presentar('Canaima','De vuelta del Salto Ángel');save()})
 }
 function tablero(){
  const q=mio()
  if(!q.salidas.length)return avisar('El tablero de salidas está en blanco. Todavía no han subido.')
  MENU.abrir('Salidas hechas: '+q.salidas.length,[...q.salidas.slice(-5).map(e=>({n:(e.seco?'En sequía':'En lluvias')+' con '+GUIAS[e.guia].n+' · '+e.golpes+' golpe'+(e.golpes===1?'':'s')})),{n:'Cerrar'}])
 }

 // ───── La tabla del mundo.
 const fijo=(x,y)=>()=>[x,y]
 const enEtapa=e=>()=>mio().etapa===e
 const objetos=[
  {k:'puerto',en:en('canaima'),cerca:()=>[31,30],ancho:1,n:()=>'Puerto de curiaras al Salto Ángel',arte:[0,0],usar:()=>FASE8.pasar(PUERTO,[4,11],'Puerto de curiaras'),pide:()=>!mio().salidas.length},
  ...EQUIPO.map(([k,n,d,arte],i)=>({k:'eq-'+k,en:en(PUERTO),fijo:fijo(7+i*2,9),arte,n:()=>n+(lleva(k)?' (va)':''),usar:()=>cosa(k,n,d)})),
  {k:'zarpar',en:en(PUERTO),fijo:fijo(14,4),arte:[0,0],n:()=>mio().etapa&&mio().etapa!=='puerto'?'Seguir la expedición':'La curiara',usar:embarcadero,pide:()=>mio().etapa==='puerto'&&!!mio().guia},
  {k:'tablero',en:en(PUERTO),fijo:fijo(10,6),arte:[1,1],n:()=>'Salidas hechas',usar:tablero},
  {k:'fogon',en:en(CAMPO),fijo:fijo(15,8),arte:[2,1],luz:true,si:()=>!!mio().guia,n:()=>'Sentarse al fogón',usar:cuento,pide:()=>mio().etapa==='campo'&&!mio().cuento},
  {k:'colgar',en:en(CAMPO),fijo:fijo(9,7),arte:[1,0],si:()=>mio().etapa==='campo'&&lleva('chinchorro')&&!mio().colgado,n:()=>'Colgar el chinchorro',usar:colgar,pide:()=>true},
  {k:'rana',en:en(CAMPO),fijo:fijo(17,5),arte:[5,1],si:enEtapa('campo'),n:()=>'Algo canta en la quebrada',usar:linterna},
  {k:'dormir',en:en(CAMPO),fijo:fijo(7,7),arte:[1,0],si:enEtapa('campo'),n:()=>'Acostarse en la hamaca',usar:dormir},
  {k:'tronco',en:en(SELVA),fijo:fijo(17,12),arte:[4,1],si:()=>mio().etapa==='selva'&&!mio().tronco,n:()=>'Cruzar el tronco',usar:tronco,pide:()=>true},
  {k:'cuerda',en:en(SELVA),fijo:fijo(14,7),arte:[4,1],si:()=>mio().etapa==='selva'&&!mio().cuerda,n:()=>'Amarrar la cuerda',usar:amarrar,pide:()=>lleva('cuerda')},
  {k:'lata',en:en(SELVA),fijo:fijo(19,10),arte:[6,1],si:()=>mio().etapa==='selva'&&mio().rana&&!mio().secreto,n:()=>'Algo entre las raíces',usar:hallazgo},
  {k:'asomarse',en:en(LAIME),fijo:fijo(11,5),arte:[3,1],n:()=>'Asomarse',usar:asomarse,pide:()=>mio().etapa==='mirador'&&!mio().visto},
  {k:'bajar',en:en(LAIME),fijo:fijo(13,9),arte:[0,0],si:enEtapa('mirador'),n:()=>'Bajar a Canaima',usar:bajar}
 ]
 // Cada guía tiene su casilla: solo sale la del que se escogió.
 const conEl=(k,l,x,y,dice,si)=>({k:k+'-'+l.split('-').pop(),en:en(l),fijo:fijo(x,y),si:()=>mio().guia===k&&si(),id:GUIAS[k].id,nombre:GUIAS[k].n,dice,abre:()=>{},pide:()=>false})
 const gente=[
  ...[['cipriano',8,7],['yulimar',12,8],['wilson',19,8]].map(([k,x,y])=>({k,en:en(PUERTO),fijo:fijo(x,y),id:GUIAS[k].id,nombre:GUIAS[k].n,dice:()=>k==='cipriano'?'0:Cuarenta años subiendo el Carrao. El río no se apura y yo tampoco.':k==='yulimar'?'1:¡Epa! ¿Van para el salto? Yo subí el martes y vuelvo feliz.':'0:Buenas. Yo hablo poco. Oigo bastante.',abre:()=>conGuia(k),pide:()=>!mio().guia})),
  ...Object.keys(GUIAS).flatMap((k,i)=>[
   conEl(k,CAMPO,12+i,9,'0:Cuelgue su hamaca, arrímese al fogón y después se duerme. En ese orden.',enEtapa('campo')),
   {...conEl(k,SELVA,[13,15,16][i],20,()=>mio().tronco?'0:En la horqueta mande usted. Acuérdese de la piedra que le conté.':'0:Primero las piedras: las grises y secas aguantan, las verdes no.|0:Después el tronco y el caño hondo.',enEtapa('selva'))},
   conEl(k,LAIME,6+i,9,'0:Kerepakupai Merú. Así se llama en pemón.|0:Aquí uno no habla mucho. Asómese.',enEtapa('mirador'))
  ])
 ]

 // ───── Lo que se pinta sobre los lugares.
 function suelo(l){
  if(l.id!==SELVA)return
  const q=mio(),r=secas().r
  for(const [x,y] of PIEDRAS){const X=x*32+16,Y=y*32+18,seca=r.has(y+','+x)
   oval(ctx,X,Y+4,15,8,'#10283060');oval(ctx,X,Y,14,10,seca?'#6c626c':'#4c5448');oval(ctx,X-2,Y-3,11,6,seca?'#c8bcb4':'#5c8c4c')
   if(!seca){ctx.fillStyle='#a8d068';ctx.fillRect(X-8,Y-5,4,2);ctx.fillRect(X+2,Y-3,6,2)}
  }
  // Las ranas de la orilla: cantan inflando la garganta y brincan al agua si alguien se les arrima.
  const T=motion.matches?0:now(),yo=[s.x*32+16,s.y*32+16]
  RANAS.forEach(([rx,ry,dx],i)=>{
   const cerca=Math.hypot(yo[0]-rx,yo[1]-ry)<84,X=Math.round(rx+(cerca?dx:0)),Y=Math.round(ry+(cerca?(ry>15*32?-8:8):0)),canta=!cerca&&Math.floor(T/380+i*3)%7<2
   if(cerca){oval(ctx,X,Y+2,9,3,'#e8c89060');return}
   oval(ctx,X,Y,8,5,'#1c3418');oval(ctx,X,Y-1,6,4,i%2?'#8cd848':'#f4c030');ctx.fillStyle='#21192b';ctx.fillRect(X-5,Y-6,3,3);ctx.fillRect(X+2,Y-6,3,3)
   if(canta){oval(ctx,X,Y+2,4,3,'#f8f4c8');ctx.fillStyle='#f8f4c8';ctx.fillRect(X+10,Y-12,2,2);ctx.fillRect(X+14,Y-16,2,2)}
  })
  // El tronco y la cuerda.
  ctx.fillStyle='#3c2420';ctx.fillRect(17*32+4,11*32-6,24,76);ctx.fillStyle='#8a5c3c';ctx.fillRect(17*32+6,11*32-6,20,76);ctx.fillStyle='#b48858';ctx.fillRect(17*32+9,11*32-6,4,76);ctx.fillStyle='#5c8c3c';for(const [a,b] of [[18,8],[7,30],[19,52]])ctx.fillRect(17*32+a,11*32+b,7,5)
  if(q.cuerda){ctx.fillStyle='#d8b068';for(let i=0;i<64;i+=2)ctx.fillRect(14*32-4+Math.round(Math.sin(i/20)*2),6*32+i,3,2)}
  // Las piedras de la horqueta: la del cuento, al lado bueno.
  const bueno=correcto(),mia=guia()?.piedra||'morrocoy',otras=['morrocoy','cara','torres'].filter(p=>p!==mia)
  piedra(bueno?21:8,3,mia);piedra(bueno?8:21,3,otras[FASE8.azar('angel-otra-'+q.salidas.length,2)])
 }
 function piedra(x,y,cual){
  const X=x*32+16,Y=y*32+22,O='#21192b'
  oval(ctx,X,Y+6,22,8,'#10202860')
  if(cual==='morrocoy'){oval(ctx,X,Y-4,21,15,O);oval(ctx,X,Y-5,18,12,'#8a7a70');for(const [a,b] of [[-8,-8],[2,-11],[8,-3],[-2,-2]])oval(ctx,X+a,Y+b,6,4,'#b4a498');oval(ctx,X+20,Y,8,7,O);oval(ctx,X+20,Y-1,6,5,'#a89488');ctx.fillStyle=O;ctx.fillRect(X+21,Y-3,3,3);for(const a of [-14,8]){oval(ctx,X+a,Y+9,6,4,O);oval(ctx,X+a,Y+8,4,3,'#8a7a70')}}
  else if(cual==='cara'){oval(ctx,X,Y-10,18,21,O);oval(ctx,X,Y-11,15,18,'#94847c');ctx.fillStyle=O;ctx.fillRect(X-10,Y-20,8,3);ctx.fillRect(X+2,Y-20,8,3);ctx.fillRect(X-8,Y-16,4,4);ctx.fillRect(X+4,Y-16,4,4);ctx.fillRect(X-7,Y-2,14,3);ctx.fillRect(X-9,Y,3,3);ctx.fillRect(X+6,Y,3,3);oval(ctx,X,Y-9,4,6,'#c0aca0')}
  else for(const [a,b,rx,ry] of [[0,0,19,9],[2,-14,13,8],[-1,-25,8,6]]){oval(ctx,X+a,Y+b,rx+2,ry+2,O);oval(ctx,X+a,Y+b-1,rx,ry,'#8a7a84');oval(ctx,X+a-3,Y+b-4,rx*.5,ry*.4,'#c8bcc0')}
 }
 function figuras(l){
  if(l.id===PUERTO)return EQUIPO.map(([k],i)=>[k,i]).filter(([k])=>lleva(k)).map(([,i])=>{const X=(7+i*2)*32+16,Y=9*32+32
   return {x:X,y:Y+1,figura(){},dibuja(){ctx.fillStyle='#21192b';ctx.fillRect(X+2,Y-40,16,14);ctx.fillStyle='#8ce060';for(const [a,b] of [[0,4],[2,6],[4,8],[6,6],[8,4],[10,2]])ctx.fillRect(X+4+a,Y-39+b,3,3)}}})
  if(l.id===CAMPO&&mio().colgado){const X=9*32,Y=6*32+20
   return [{x:X,y:Y,figura(){},dibuja(){for(let i=0;i<60;i+=2){const h=Math.sin(i/60*Math.PI)*14;ctx.fillStyle=i%12<6?'#e8584f':'#f4e0b0';ctx.fillRect(X+i,Y-28+h,2,9)}ctx.fillStyle='#dce8e440';ctx.fillRect(X+2,Y-46,56,30)}}]}
  return []
 }
 function cielo(l){
  if(l.id!==SELVA&&l.id!==LAIME)return
  const T=motion.matches?0:now()
  for(let i=0;i<14;i++){const x=((i*263+T*(.006+i%3*.003))%(l.w*32+200))-100,y=(i*197)%(l.h*32)
   for(let j=0;j<3;j++)oval(ctx,x+j*26,y+(j%2)*5,44,10,'#e8f0f014')}
 }
 function tapa(l){
  if(l.id!==SELVA)return []
  const q=mio(),r=[]
  if(q.etapa==='selva'&&!q.tronco)r.push([17,11])
  if(q.etapa==='selva'&&!q.cuerda)r.push([14,6])
  return r
 }
 const secretos=l=>l.id===SELVA&&mio().etapa==='selva'&&mio().rana&&!mio().secreto?[{x:19,y:10,luz:'azul'}]:[]
 function vivir(){if(cuadroDesde!==null&&(!RONDA.abierto()||el('ronda-titulo').textContent!=='Kerepakupai Merú'))destapa()}
 const diario=()=>[{n:'La expedición al Salto Ángel',cara:()=>GUIAS[mio().guia||mio().salidas.at(-1)?.guia||'cipriano'].id,
  si:()=>!!(mio().etapa||mio().salidas.length),
  dice:()=>{const q=mio(),u=q.salidas.at(-1)
   return [u?'Subimos '+(u.seco?'en sequía':'en lluvias')+' con '+GUIAS[u.guia].n+'. Van '+q.salidas.length+' salida'+(q.salidas.length===1?'':'s')+'.':'La salida está en marcha.',
    {'':'El puerto de curiaras de Canaima sigue ahí.',puerto:'Guía escogido; falta equipo y zarpar.',rio:'Vamos río arriba, raudal por raudal.',campo:'Noche en el campamento del Churún.',selva:'Caminando: piedras, tronco, caño y horqueta.',mirador:'En el mirador Laime.'}[q.etapa]]}}]
 const noticias=()=>mio().salidas.length?['En Canaima cuentan que hubo quien subió al salto y se quedó callado un buen rato.']:[]
 function final(){
  const q=mio(),u=q.salidas.at(-1)
  if(!u)return []
  return [{orden:40,quien:'Mirador Laime',texto:'Subieron al Kerepakupai Merú '+(u.seco?'en sequía':'en plena lluvia')+' con '+GUIAS[u.guia].n+'. Arriba nadie dijo nada.',lugar:LAIME,pueblo:'canaima',x:11,y:7,gente:[GUIAS[u.guia].id],hora:2}]
 }
 FASE8.modulo({id:'angel',
  nuevo:()=>({etapa:'',guia:'',equipo:[],seco:false,mes:1,rio:null,cuento:false,colgado:false,rana:false,tronco:false,cuerda:false,secreto:false,visto:0,salidas:[]}),
  objetos,gente,pisar,suelo,figuras,cielo,tapa,secretos,vivir,diario,noticias,final})
 return {GUIAS,EQUIPO,canales,secas,correcto,asomarse,pintaSalto}
})()
