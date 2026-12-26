'use strict'
// Propuesta 28 · El regreso del comandante. Liberada Santa Rosalía, Barragán está apartado en una finca, sin uniforme ni
// escoltas. Cinco retratos cuentan cómo llegó a tomar el pueblo; después, cuatro caminos y los vecinos, que no se ponen de acuerdo.
// Todo es ficción: nada de nombres ni hechos de personas reales.
FASE8.modulo((()=>{
 const ID='finca',EL='f8-finca-barragan',NUEVO='#8fd0ff',L=FASE8.lapiz,de=()=>FASE8.de(ID)
 const PUEBLO='santarosalia',PATIO='f8-finca-patio',CASA='f8-finca-casa'
 const libre=()=>typeof BARRAGAN!=='undefined'&&BARRAGAN.medalla()
 const b=()=>({favores:{},prensa:'',voz:'',...s.barragan})
 const cerrar=()=>{RONDA.salir();save();sync()}
 const dice=(texto,v,luego)=>{say(texto,EL,'Comandante Barragán',v);dialogue.luego=luego||null}
 const foto=n=>{const k='f8-finca-foto-'+n;urge(k);return ART[k]}
 const lamina=(c,n)=>{L.caja(c,0,0,640,416,'#2b1f28');const im=foto(n);if(im)c.drawImage(im,16,0,608,416)}

 // ───── Los retratos, en el orden en que pasaron. pared: en qué cuadro de la casa está colgado.
 const RECUERDOS=[
  {n:'El niño del arpa',pared:6,dorso:'«A mi Lolo, ocho añitos. Toca y se callan las gallinas».',texto:'Lolo tocaba y la sala entera se quedaba quieta. La mamá lo miraba como se mira un aguacero después de la sequía. Ese día aprendió que un cuarto callado se siente sabroso.',el:'1:Ocho años. Tocaba tres piezas y media. La media era la mejor, porque la inventaba.'},
  {n:'El concurso',pared:10,dorso:'«Fiestas patronales. Segundo lugar. Doce años».',texto:'El trofeo se lo dieron al hijo del señor del jurado. Lolo no rompió el arpa: la guardó debajo de la cama y empezó a dibujar caballos con charreteras. Nadie le pidió que volviera a tocar, y él tampoco se ofreció.',el:'3:Segundo. El primero desafinaba como puerta de gallinero. Uno aprende que el jurado se compra o se asusta. Yo no tenía con qué comprar.'},
  {n:'El recluta',pared:2,dorso:'«Ya con boina. Diecinueve. Mande plata si puede».',texto:'Descubrió que si gritaba primero, los demás bajaban la cabeza. Le gustó. Pudo haber gritado menos. Eligió gritar más.',el:'1:¡Epa! La primera vez que grité, hasta el sargento se cuadró. Compatriotas, eso es mejor que el arequipe.'},
  {n:'La mesa puesta',pared:4,dorso:'«Tu plato está. Vuelva a comer, Lolo. Treinta años cumple hoy».',texto:'La mamá le escribió once diciembres. Él leyó las once cartas. Están abiertas, planchadas y sin contestar, amarradas con un pabilo.',el:'3:…Iba a contestar. Uno siempre va a contestar el mes que viene. Siga, siga mirando, que eso no es un discurso.'},
  {n:'La placa del puente',pared:8,dorso:'«Inauguración. Treinta y cinco. Mi nombre no salió».',texto:'Fue el capataz del puente. En la placa pusieron tres apellidos y el suyo no. Esa noche un hombre sin cara le prometió un monumento por cada nombre que borrara. Nadie lo obligó: dijo que sí antes de que terminaran de ofrecerle.',el:'4:¡Tres apellidos! ¡Y ninguno cargó una piedra! Yo dije: a este pueblo le voy a enseñar quién se llama cómo.'},
 ]
 const ordenados=()=>de().orden
 function ver(i){
  const d=de(),r=RECUERDOS[i]
  if(!d.vistos.includes(i)){d.vistos.push(i);save()}
  RONDA.mostrar({titulo:r.n,subtitulo:'Por detrás: '+r.dorso,texto:r.texto,volver:null,pintar:c=>lamina(c,i),
   acciones:[['Seguir mirando',()=>{cerrar();if(plano().id===CASA)dice(r.el,null,d.vistos.length===5&&!d.orden?()=>ordenar([]):null)}]]})
 }
 const BARAJA=[2,4,0,3,1]
 function ordenar(puestos,aviso=''){
  RONDA.mostrar({titulo:'¿Qué pasó primero?',subtitulo:'Toque los retratos del más viejo al más nuevo · '+puestos.length+' de 5',texto:(aviso||'La edad está escrita detrás. Ordénelos y se entiende cómo un muchacho llegó a tomar un pueblo.')+'\n'+BARAJA.filter(i=>!puestos.includes(i)).map(i=>'· '+RECUERDOS[i].n+': '+RECUERDOS[i].dorso).join('\n'),volver:null,
   pintar(c){L.caja(c,0,0,640,416,'#3a2630')
    BARAJA.forEach((i,k)=>{const x=12+(k%3)*208,y=14+(k/3|0)*200,im=foto(i),p=puestos.indexOf(i);if(p>=0)L.caja(c,x-4,y-4,208,143,'#f7be46');if(im)c.drawImage(im,x,y,200,135)
     L.letra(c,(p>=0?(p+1)+'° · ':'')+RECUERDOS[i].n,x+100,y+154,{tam:14,lado:'center',max:200});})},
   tocar(x,y){const k=Math.floor(y/200)*3+Math.floor((x-8)/208);if(BARAJA[k]!==undefined&&!puestos.includes(BARAJA[k]))pon(BARAJA[k])},
   tecla(k){const i=BARAJA[+k-1];if(i!==undefined&&!puestos.includes(i)){pon(i);return true}return false},
   acciones:[...BARAJA.map(i=>[RECUERDOS[i].n,()=>pon(i),puestos.includes(i)]),['Empezar de nuevo',()=>ordenar([]),!puestos.length],['Después',cerrar]]})
  function pon(i){
   const p=[...puestos,i];sound('menu')
   if(p.length<5)return ordenar(p)
   if(p.some((v,k)=>v!==k))return ordenar([],'El comandante carraspea desde la puerta: «Así no fue. Si así hubiera sido, yo sería presidente». Fíjese en las edades de atrás.')
   const d=de();d.orden=true;d.paso=Math.max(2,d.paso);save();cerrar();sound('win')
   dice('3:Ahí está. De tocar el arpa a mandar callar. Puesto así, en fila, parece que no hubo otro camino.|0:Sí lo hubo. En cada retrato hubo otro camino. No me mire con lástima, que no se la pedí.|1:¿Y ahora qué? ¿Me van a fusilar con una arepa? Hablen con su pueblo, a ver qué quiere el soberano.',null,()=>avisar('Vaya a Santa Rosalía: los vecinos tienen algo que decir.'))
  }
 }

 // ───── Los vecinos opinan según lo que pasó en la liberación. No están de acuerdo y eso pesa.
 const CAMINOS={reparar:'Que repare el daño',devolver:'Que devuelva lo que se llevó',investigar:'Destapar lo que sigue oculto',reconstruir:'Que ayude a reconstruir, calladito'}
 const VECINOS={
  clara:{id:'abuela',nombre:'Maestra Clara',x:12,y:24,dice(){return b().voz==='Clara'
    ?['reconstruir','0:A mí me dieron la primera voz cuando volvió la radio, ¿se acuerda? No la usé pa’ insultarlo.|0:Que ponga las manos en la escuela. Sin discurso y sin aplauso. El que cerró un salón, que lije pupitres.']
    :['reparar','3:Que responda por lo suyo delante de todos. Escuela cerrada, escuela reparada.|0:Las cuentas del corazón las hace cada quien; las de los pupitres las hago yo.']}},
  nestor:{id:'tendero',nombre:'Don Néstor',x:17,y:25,dice(){return b().prensa==='Las cuentas sin nombres'
    ?['reparar','0:Imprimimos las cuentas sin nombres, pa’ no prender candela. Yo acepté.|3:Pero el daño sí tiene nombre. Que lo pague con el lomo, a la orden del pueblo.']
    :['devolver','4:Imprimimos la guía firmada y ahí está: doce sacos, faltan siete.|0:Yo no quiero que llore ni que pida perdón. Quiero mi maíz. El perdón no se muele.']}},
  yuraima:{id:'artesana',nombre:'Yuraima',x:31,y:25,dice(){return Object.keys(b().favores).length>=3
    ?['devolver','0:A las costureras nos puso a coserle pancartas de día y a remendarle cortinas de noche.|1:Que devuelva las telas. Con eso visto a veintitrés muchachitos pa’ la verbena.']
    :['investigar','3:Ese hombre se llevó cosas que nadie ha contado. Yo vi salir cajas de la quinta de madrugada.|4:Antes de perdonar o de cobrar, hay que saber. Busque, mija, mijo: busque.']}},
  julian:{id:'julian',nombre:'Julián Reyes',x:36,y:24,dice(){return b().voz==='Néstor'
    ?['investigar','0:Yo le cargué las cajas. No pregunté qué había adentro, y esa es mi parte.|3:Destápelas. Aunque salga mi firma en algún papel.']
    :['reconstruir','0:Yo fui soldado suyo y aquí me dejaron pegar ladrillo. Nadie me pidió un discurso.|0:Déjenlo pegar. Si aguanta una semana sin hablar, ya es un milagro.']}},
  altagracia:{id:'cocinera',nombre:'Señora Altagracia',x:26,y:12,dice(){return (s.barragan?.despues?.ep||0)>0
    ?['reconstruir','0:Ya repartimos el agua y el mercado entre nosotros, sin él. No le tengo miedo.|0:Que cargue piedra donde no estorbe. Mientras sude, no perora.']
    :['reparar','3:Cuarenta almuerzos le serví en la quinta sin ver un centavo.|4:Que repare. Y que empiece por mi fogón.']}},
 }
 const oidos=()=>Object.keys(de().consulta).length
 const apoyo=camino=>Object.values(de().consulta).filter(c=>c===camino).length
 function consultar(k,v){
  const q=VECINOS[k],[camino,texto]=q.dice(),d=de(),nuevo=!d.consulta[k]
  d.consulta[k]=camino;save()
  say(texto,q.id,q.nombre,v)
  dialogue.luego=()=>avisar(q.nombre+' quiere: '+CAMINOS[camino]+(nuevo&&oidos()===3?' · Ya puede volver a la finca.':''))
 }

 // ───── La primera conversación y la elección.
 function saludo(v){
  const d=de(),q=b()
  const memoria=q.voz==='Néstor'?'Y el bodeguero con micrófono. ¡Un bodeguero!':'Y la maestrica con micrófono, dictándole el pueblo al pueblo.'
  const prensa=q.prensa==='Las cuentas sin nombres'?'Publicaron mis cuentas sin mi nombre. Eso duele más: ni en el delito salgo.':'Publicaron la guía con mi firma. Bonita firma, por cierto.'
  dice('1:¡Epa, epa! Camarita, mire quién vino. Sin escolta, sin boina y sin audiencia. Siéntese en el suelo.|3:'+prensa+'|0:'+memoria+'|1:Voy a ser breve. Punto número uno, de cuarenta y ocho: yo no estoy preso. Estoy descansando del pueblo.|0:Pase a la casa si quiere. Mire los retratos. Con los ojos, no con las manos.',v,()=>{d.paso=Math.max(1,d.paso);save()})
 }
 const RELATOS=[
  '1:¿Ya les conté del gallo que aprendió a decir «mi comandante»? Lo ascendí a cabo. Se me fue con otro.',
  '0:Aquí me levanto a las cinco a arriar gallinas. No obedecen. He probado decretos.',
  '3:¿Ustedes oyeron ese silencio? Antes ese silencio era mío. Ahora es de las chicharras.',
  '4:No me mire así. Cansado sí. Arrepentido es otra palabra, y esa todavía no la he firmado.']
 function hablarEl(v){
  const d=de()
  if(d.fin)return dice(FINALES[d.fin].el,v)
  if(!d.paso)return saludo(v)
  if(!d.orden)return d.vistos.length===5?ordenar([]):dice('0:Los retratos están en la pared de adentro. Cinco. Lleva vistos '+d.vistos.length+'. No se salte ninguno, que se pierde el hilo.',v)
  if(d.camino)return seguir(v)
  if(oidos()<3)return dice('1:¿Y el soberano qué dice? Vaya, pregunte. Con tres que hablen me conformo, que antes me conformaba con ninguno.|0:Lleva '+oidos()+'.',v)
  dice(RELATOS[FASE8.jornada()%4]+'|3:Bueno. Ya oyó a su gente, que no se pone de acuerdo ni pa’ pedir. ¿Qué van a hacer conmigo?',v,elegir)
 }
 function elegir(){
  MENU.abrir('¿Qué se hace con él?',[...Object.entries(CAMINOS).map(([k,n])=>({n:n+' ('+apoyo(k)+' a favor)',f:()=>empezar(k)})),{n:'Pensarlo más',f:()=>{}}])
 }
 function empezar(k){
  const d=de();d.camino=k;d.paso=3;save();poblar();sound('menu')
  dice({reparar:'4:¿Reparar? ¡Exprópiese esa idea! …Está bien. Traiga la lista. Jornales tengo seis, que la espalda no da pa’ más.',
   devolver:'1:¿Devolver? Yo no me llevé nada: lo puse a mi resguardo. Convénzame, a ver. Le advierto que hablo muy bien.',
   investigar:'4:Busque lo que quiera. Aquí no hay nada. Y lo que no hay, está muy bien guardado.',
   reconstruir:'0:¿Ayudar? ¿Sin que se sepa? ¿Sin placa?|3:…De noche, pues. Si me ve la Señora Hortensia me muero, y no de viejo.'}[k],null,()=>seguir())
 }
 const seguir=v=>({reparar,devolver,investigar,reconstruir})[de().camino](v)

 // ───── Camino 1: seis jornales contra seis daños, y una excusa en cada uno.
 const DANOS={
  escuela:['La escuela que cerró',3,'Las escuelas crían preguntones.','Preguntones son los que después arreglan los puentes.','Eso lo dice porque no tiene maestra que lo regañe.'],
  puente:['El puente partido',3,'El puente se partió solo, de la emoción.','Se partió con la plata puesta en otra parte. Usted era capataz: sabe.','Los puentes no se emocionan, comandante.'],
  mercado:['Los puestos del mercado',2,'Vender es vicio capitalista.','Capitalista será: con eso come Altagracia y comía usted.','No sea antipático.'],
  radio:['La antena de la radio',1,'Esa antena me daba sombra.','Sombra no: le daba miedo que hablara otro.','Cómprese un sombrero.'],
  telas:['El taller de las costureras',1,'Cosieron con gusto. Yo las vi.','Las vio con un escolta en la puerta. Eso no es gusto.','Nadie cose con gusto de noche.'],
  mural:['El mural tapado con su cara',2,'Era un retrato muy logrado.','Debajo están los nombres del pueblo. Su cara los tapaba.','No se le parecía.'],
 }
 function reparar(v,elegidos=[]){
  const gasto=elegidos.reduce((n,k)=>n+DANOS[k][1],0)
  RONDA.mostrar({titulo:'Seis jornales',subtitulo:'Gastados '+gasto+' de 6',texto:'Elija qué se arregla primero. Para todo no alcanza, y lo que no se elija queda esperando.',volver:null,
   pintar(c){L.caja(c,0,0,640,416,'#e8d8b0');L.letra(c,'LA LISTA DEL DAÑO',320,40,{tam:24,lado:'center',color:'#5a2c34',borde:null})
    Object.entries(DANOS).forEach(([k,[n,j]],i)=>{const y=72+i*54,si=elegidos.includes(k);L.caja(c,40,y,560,44,si?'#8aa860':'#d0bc90');L.letra(c,(si?'✓ ':'· ')+n,56,y+29,{tam:19,color:'#2a1a22',borde:null,max:420});for(let q=0;q<j;q++)L.caja(c,556-q*30,y+12,20,20,'#c8443c')})},
   tocar(x,y){const k=Object.keys(DANOS)[Math.floor((y-72)/54)];if(k)marca(k)},
   acciones:[...Object.entries(DANOS).map(([k,[n,j]])=>[(elegidos.includes(k)?'✓ ':'')+n+' · '+j,()=>marca(k),!elegidos.includes(k)&&gasto+j>6]),['Que empiece el trabajo',()=>excusas(elegidos,0),gasto<5],['Dejarlo por hoy',cerrar]]})
  function marca(k){const si=elegidos.includes(k);if(!si&&gasto+DANOS[k][1]>6)return;reparar(v,si?elegidos.filter(q=>q!==k):[...elegidos,k])}
 }
 function excusas(elegidos,i,aviso=''){
  if(i>=elegidos.length){de().obras=elegidos;terminar('reparar');return}
  const [n,,excusa,buena,mala]=DANOS[elegidos[i]],par=[[buena,true],[mala,false]];if(FASE8.azar('ex'+elegidos[i],2))par.reverse()
  RONDA.mostrar({titulo:n,subtitulo:'Excusa '+(i+1)+' de '+elegidos.length,texto:(aviso?aviso+'\n':'')+'Barragán, con la pala en el aire: «'+excusa+'»',volver:null,pintar:c=>careo(c,aviso?1:0),
   acciones:par.map(([t,ok])=>[t,()=>{if(ok){sound('menu');excusas(elegidos,i+1)}else excusas(elegidos,i,'«¡Ajá! ¡Punto para la patria!». Y se sienta a celebrar. Pruebe con algo que no pueda discutir.')}])})
 }
 function careo(c,gesto){L.caja(c,0,0,640,416,'#c8a870');L.caja(c,0,300,640,116,'#8a5a40');urge('cara-'+EL);L.busto(c,EL,128,24,gesto,4)}

 // ───── Camino 2: tres rondas de argumentos, y después cada cosa a su dueño, a pie.
 const RONDAS=[
  ['«El maíz era un préstamo del pueblo a su comandante».','Néstor tiene la libreta: doce sacos entraron, siete faltan, y nadie le prestó nada.','El maíz es muy sabroso en arepa.','Usted de niño tocaba el arpa.'],
  ['«Las telas me las gané con discursos. Discursos largos».','Las costureras cosieron con un escolta en la puerta. Eso no se paga hablando.','Sus discursos no eran tan largos.','La mesa de su mamá sigue puesta.'],
  ['«La radio la tengo por cuidarla. Si no, se la roban».','Ya se la robaron: usted. Ninoska la busca desde que se apagó la emisora.','Las radios se cuidan solas.','En el concurso quedó de segundo.'],
 ]
 const COSAS={maiz:{n:'Los sacos de maíz',lugar:CASA,x:15,y:2,a:'Don Néstor',gracias:'1:Cinco sacos… y dos que se comió el gorgojo. Van a la olla de la verbena. Dígale que los conté delante de usted.'},
  telas:{n:'Las telas de las costureras',lugar:CASA,x:14,y:4,a:'Yuraima',gracias:'1:¡Mis telas! La amarilla todavía tiene mi alfiler. Con esto salen veintitrés vestidos y sobra pa’ un mantel.'},
  radio:{n:'La radio de la emisora',lugar:CASA,x:9,y:5,a:'Ninoska',gracias:'1:¡Chama, la radio! Todavía está en el dial de nosotros. Esta noche suena, y él que la oiga desde su hamaca.'}}
 function devolver(v){
  const d=de()
  if(d.ronda<3)return ronda()
  const faltan=Object.keys(COSAS).filter(k=>!d.entregas.includes(k))
  dice('0:Están donde están: el maíz y las telas en el cuarto del fondo, la radio en la mesa. Falta llevar: '+faltan.map(k=>COSAS[k].n.toLowerCase()+' ('+COSAS[k].a+')').join(', ')+'.',v)
 }
 function ronda(aviso=''){
  const d=de(),[dicho,...r]=RONDAS[d.ronda],k=FASE8.azar('r'+d.ronda,3),op=[0,1,2].map(i=>(i+k)%3)
  RONDA.mostrar({titulo:'Convencerlo',subtitulo:'Argumento '+(d.ronda+1)+' de 3',texto:(aviso?aviso+'\n':'')+dicho,volver:null,pintar:c=>careo(c,aviso?1:2),
   acciones:[...op.map(i=>[r[i],()=>{if(i)return ronda('Le dio cuerda: veinte minutos de perorata sobre la soberanía del maíz. Conteste con lo que se puede comprobar.')
     d.ronda++;save();sound('menu');if(d.ronda<3)return ronda();cerrar();dice('3:…Está bien. No porque usted hable mejor. Porque eso se puede contar, y no me salen las cuentas.|0:Lléveselo usted. Yo no voy a cargar un saco por la plaza pa’ que me miren.',null)}]),['Respirar y volver después',cerrar]]})
 }
 function recoger(k){const d=de();d.carga.push(k);save();poblar();sound('win');avisar(COSAS[k].n+' · llévelos a '+COSAS[k].a)}
 function entregar(k,v){
  const d=de(),q=COSAS[k]
  d.carga=d.carga.filter(x=>x!==k);d.entregas.push(k);save()
  say(q.gracias,v.g.id,v.g.nombre,v)
  dialogue.luego=()=>{if(d.entregas.length===3)terminar('devolver');else{avisar('Devuelto · '+d.entregas.length+' de 3');poblar()}}
 }

 // ───── Camino 3: cuatro pruebas escondidas y cuatro mentiras que se caen con ellas.
 const PRUEBAS={lista:{n:'La lista de nombres',lugar:PATIO,x:6,y:8,mira:'La base del pedestal suena hueca. Adentro, enrollada, una lista de nombres tachados uno por uno.'},
  libreta:{n:'La libreta del puente',lugar:PATIO,x:5,y:5,mira:'Pegada por debajo del tanque, en una bolsa: la libreta de pagos del puente. El mismo jornal cobrado tres veces.'},
  recibos:{n:'Los recibos del maíz',lugar:PATIO,x:2,y:10,mira:'En el gallinero, debajo de la paja: recibos de venta. El maíz de la verbena salió del pueblo en un camión.'},
  papeles:{n:'Los papeles de los terrenos',lugar:CASA,x:2,y:5,mira:'En la gaveta del mesón: títulos de cinco conucos de vecinos, todos con la misma letra redonda.'}}
 const MENTIRAS=[['«Yo no borré a nadie. Los nombres se van solos, como las matas».','lista'],['«Ese puente lo terminé poniendo plata de mi bolsillo».','libreta'],['«El maíz se repartió todito en la verbena».','recibos'],['«Lo único mío en este mundo es esta finquita».','papeles']]
 const halladas=()=>de().pruebas.length
 function hallar(k){
  const d=de(),q=PRUEBAS[k]
  if(!d.pruebas.includes(k)){d.pruebas.push(k);save();sound('win')}
  say('0:'+q.mira,s.lider,q.n);dialogue.luego=()=>avisar(q.n+' · '+d.pruebas.length+' de 4'+(d.pruebas.length===4?' · Enfréntelo.':''))
 }
 function investigar(v){
  if(halladas()<4)return dice('1:¿Todavía buscando? Van '+halladas()+'. Le recomiendo el cielo: ahí tampoco va a encontrar nada.|0:(Las cuatro cosas están entre el patio y la casa.)',v)
  careos()
 }
 function careos(aviso=''){
  const d=de(),[mentira,prueba]=MENTIRAS[d.careo]
  RONDA.mostrar({titulo:'El careo',subtitulo:'Mentira '+(d.careo+1)+' de 4',texto:(aviso?aviso+'\n':'')+'Él, con su mejor voz de balcón: '+mentira,volver:null,pintar:c=>careo(c,aviso?1:d.careo===3?3:0),
   acciones:[...Object.entries(PRUEBAS).map(([k,q])=>[q.n,()=>{if(k!==prueba)return careos('Mira el papel, se ríe y arranca un cuento de su tío el que domaba morrocoyes. Esa prueba no es la de esta mentira.')
     d.careo++;save();sound('menu');if(d.careo<4)return careos();cerrar();terminar('investigar')}]),['Guardar las pruebas',cerrar]]})
 }

 // ───── Camino 4: de noche, por turnos. Tres faroles hacen su ronda; nada depende de la rapidez.
 const RONDINES=[[[2,0],[2,1],[2,2],[2,3],[2,4],[2,3],[2,2],[2,1]],[[4,1],[5,1],[6,1],[6,2],[6,3],[5,3],[4,3],[4,2]],[[3,5],[4,5],[5,5],[4,5]]]
 const OBRAS=[[7,0,'La escuela'],[7,5,'El puente'],[0,0,'El banco de la plaza']],SALIDA=[0,5]
 const alumbra=t=>RONDINES.flatMap(r=>[r[t%r.length],r[(t+1)%r.length]])
 const noche={x:0,y:5,t:0}
 function paso(dx,dy){
  const d=de(),x=Math.max(0,Math.min(7,noche.x+dx)),y=Math.max(0,Math.min(5,noche.y+dy))
  noche.x=x;noche.y=y;noche.t++
  if(alumbra(noche.t).some(([a,c])=>a===x&&c===y)){Object.assign(noche,{x:SALIDA[0],y:SALIDA[1],t:0});sound('menu');return reconstruir(null,'¡Lo alumbraron! «Ando buscando una gallina», dice él, y se devuelve. Lo hecho queda hecho.')}
  const o=OBRAS.findIndex(([a,c])=>a===x&&c===y)
  if(o>=0&&!d.noches.includes(o)){d.noches.push(o);save();sound('win');if(d.noches.length===3){cerrar();terminar('reconstruir');return}return reconstruir(null,OBRAS[o][2]+': hecho, sin un solo discurso. Faltan '+(3-d.noches.length)+'.')}
  sound('menu');reconstruir()
 }
 function reconstruir(v,aviso=''){
  const d=de()
  RONDA.mostrar({titulo:'De noche, calladitos',subtitulo:d.noches.length+' de 3 obras · paso '+noche.t,texto:aviso||'Llévelo a las tres obras. Cada vez que usted da un paso, los faroles dan otro. Lo amarillo claro es lo que van a alumbrar después.',volver:null,
   pintar(c){
    L.lamina(c,'f8-finca-l-noche')
    const luz=([x,y],n)=>trozo(c,n*32,0,32,32,66+x*64,18+y*64)
    for(const r of RONDINES)for(const n of [2,1,0])luz(r[(noche.t+n)%r.length],n)
    OBRAS.forEach(([x,y],i)=>{const hecha=d.noches.includes(i);trozo(c,i*32+(hecha?96:0),32,32,32,66+x*64,18+y*64);L.letra(c,hecha?'✓':String(i+1),118+x*64,38+y*64,{tam:18,lado:'center',color:hecha?'#b8e878':'#ffe066'})})
    const gente=[...RONDINES.map((r,i)=>[['andina','llanero','tendero'][i],r[noche.t%r.length],0]),[EL,[noche.x,noche.y],3]].sort((a,b)=>a[1][1]-b[1][1])
    for(const [id,[x,y],dir] of gente){oval(c,98+x*64,74+y*64,16,5,'#0a0a2055');L.figura(c,id,98+x*64,76+y*64,dir,false,2)}
   },
   tocar(x,y){const a=Math.floor((x-66)/64),c=Math.floor((y-18)/64),dx=a-noche.x,dy=c-noche.y;if(Math.abs(dx)+Math.abs(dy)<=1)paso(dx,dy)},
   tecla(k){const m={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1],a:[-1,0],d:[1,0],w:[0,-1],s:[0,1],' ':[0,0]}[k];if(!m)return false;paso(...m);return true},
   acciones:[['↑',()=>paso(0,-1)],['↓',()=>paso(0,1)],['←',()=>paso(-1,0)],['→',()=>paso(1,0)],['Esperar',()=>paso(0,0)],['Dejarlo por esta noche',()=>{Object.assign(noche,{x:0,y:5,t:0});cerrar()}]]})
 }

 // ───── Los finales.
 const FINALES={
  reparar:{n:'El daño, reparado a pala',el:'3:Me duele un músculo que no sabía que tenía. No se lo diga a nadie, que van a creer que trabajo.',
   texto:'Barragán paga con jornales. Lo arreglado tiene tabla con fecha; lo que no alcanzó sigue en la lista, pegada en la plaza.',noticia:'En Santa Rosalía hay un señor de sombrero pegando ladrillo y discutiendo con el ladrillo.'},
  devolver:{n:'Cada cosa a su dueño',el:'0:Se ve grande el cuarto del fondo. Demasiado. Voy a criar gallinas ahí, que por lo menos hacen bulla.',
   texto:'El maíz volvió a la bodega, las telas al taller y la radio a la emisora. Él no pidió perdón; tampoco pidió recibo.',noticia:'La radio de Santa Rosalía volvió a sonar. Dicen que en una finca le suben el volumen.'},
  investigar:{n:'Lo oculto, a la luz',el:'4:Ya pegaron mis papeles en la plaza. Con mi letra, que al menos es bonita. Aquí espero al juez, sentado y peinado.',
   texto:'Las cuatro pruebas quedaron en la cartelera de la plaza, para que las lea quien quiera. Cinco familias recuperan sus conucos.',noticia:'Santa Rosalía puso un archivo en plena calle: nombres, pagos, recibos y terrenos.'},
  reconstruir:{n:'Las obras de nadie',el:'1:¿Vio la pizarra nueva? Yo tampoco. Yo no he visto nada. Estuve durmiendo.|3:…El niño de Hortensia ya escribió en ella.',
   texto:'La escuela, el puente y el banco amanecieron arreglados. La placa dice «Nadie sabe quién fue», y él pasa sin mirarla. Casi.',noticia:'Milagro en Santa Rosalía: amanecen cosas arregladas y nadie dio un discurso.'},
 }
 function terminar(camino){
  const d=de();d.fin=camino;d.paso=4;d.carga=[];const a=apoyo(camino);d.apoyo=a
  COMERCIO.ganar(s,40);save();if(RONDA.abierto())cerrar();poblar();sound('win')
  RONDA.mostrar({titulo:FINALES[camino].n,subtitulo:a>=2?'El pueblo lo acompañó · +40 cacaos':'Se hizo, con medio pueblo de brazos cruzados · +40 cacaos',
   texto:FINALES[camino].texto+'\n'+(a>=2?'Los que pidieron esto salieron a verlo, y hasta los otros se asomaron.':'No todos quedaron conformes, y lo dicen en voz alta. Así también se vive.'),volver:null,
   pintar:c=>lamina(c,camino==='reparar'||camino==='reconstruir'?4:camino==='devolver'?3:2),acciones:[['Ir a ver cómo quedó',cerrar]]})
 }

 // ───── Lo que hay en el mundo.
 const sitioDeEl=()=>de().fin==='reparar'?[PUEBLO,20,13]:[PATIO,9,7]
 const FIGURA=(x,y,id,nombre,f8,extra={})=>({x,y,id,nombre,dice:'0:…',pasea:false,lejos:2,f8,...extra})
 function vecinos(l){
  const d=de(),r=[]
  if(!libre())return r
  const [lugar,x,y]=sitioDeEl()
  if(l.id===lugar)r.push(FIGURA(x,y,EL,'Comandante Barragán','finca:el'))
  if(l.id===PUEBLO){
   const enConsulta=d.orden&&!d.fin,entrega=k=>d.carga.includes(k)
   for(const [k,q] of Object.entries(VECINOS)){
    const lleva=k==='nestor'&&entrega('maiz')||k==='yuraima'&&entrega('telas')
    const apoya=d.fin&&d.consulta[k]===d.fin
    if(enConsulta||lleva||apoya)r.push(FIGURA(q.x,q.y,q.id,q.nombre,'finca:'+k))
   }
  }
  return r
 }
 function hablar(v){
  const d=de(),k=v.g.f8
  // Ninoska ya está en la calle: cuando se le trae la radio, la recibe.
  if(s.lugar===PUEBLO&&v.g.nombre==='Ninoska'&&d.carga.includes('radio')){entregar('radio',v);return true}
  if(typeof k!=='string'||!k.startsWith('finca:'))return false
  if(k==='finca:el'){hablarEl(v);return true}
  const q=k.slice(6)
  if(q==='nestor'&&d.carga.includes('maiz'))entregar('maiz',v)
  else if(q==='yuraima'&&d.carga.includes('telas'))entregar('telas',v)
  else if(d.fin)say(d.apoyo>=2?'1:Vine a mirar. No a aplaudir. Bueno, un aplausito.':'0:Yo dije lo que dije. Ahí está hecho lo que se hizo.',v.g.id,v.g.nombre,v)
  else consultar(q,v)
  return true
 }
 function llama(v){
  const k=v.g.f8,d=de()
  if(s.lugar===PUEBLO&&v.g.nombre==='Ninoska'&&d.carga.includes('radio'))return NUEVO
  if(typeof k!=='string'||!k.startsWith('finca:'))return null
  if(k==='finca:el')return d.fin?null:NUEVO
  return !d.fin&&!d.consulta[k.slice(6)]||d.carga.length?NUEVO:null
 }
 // Las cosas que se miran o se recogen.
 const sitio=(x,y,n,usar)=>({tipo:'sitio',x,y,n,lejos:1,o:{usar}})
 function cosas(l){
  const d=de(),r=[]
  if(!libre())return r
  if(l.id===PUEBLO){
   r.push(sitio(44,37,d.fin==='investigar'?'Camino al archivo':'Camino a la finca',()=>FASE8.pasar(PATIO,[10,14],'La finca')))
   for(const o of obras())r.push(sitio(o.x,o.y,o.n,()=>{say('0:'+o.dice,s.lider,o.n)}))
  }
  if(l.id===CASA){
   RECUERDOS.forEach((q,i)=>r.push(sitio(q.pared,2,q.n,()=>d.paso?ver(i):say('3:Primero salude al dueño de la casa, que está en el patio.',s.lider,q.n))))
   if(d.orden)r.push(sitio(7,2,'Ordenar los retratos',()=>ordenar([])))
  }
  if(d.camino==='devolver'&&d.ronda>=3&&!d.fin)for(const [k,q] of Object.entries(COSAS))if(l.id===q.lugar&&!d.carga.includes(k)&&!d.entregas.includes(k))r.push(sitio(q.x,q.y,'Recoger '+q.n.toLowerCase(),()=>recoger(k)))
  if(d.camino==='investigar'&&!d.fin)for(const [k,q] of Object.entries(PRUEBAS))if(l.id===q.lugar&&!d.pruebas.includes(k))r.push(sitio(q.x,q.y,'Registrar',()=>hallar(k)))
  if(l.id===PATIO&&!(d.camino==='investigar'&&!d.fin&&!d.pruebas.includes('lista')))r.push(sitio(6,8,'El pedestal',()=>{say('0:Un pedestal de monumento, rajado y sin estatua. La placa está en blanco.',s.lider,'El pedestal')}))
  return r
 }
 // El pueblo cambia según el final: [x,y,dibujo,nombre,lo que dice].
 function obras(){
  const d=de();if(!d.fin)return []
  const o=(x,y,k,n,dice)=>({x,y,k,n,dice})
  if(d.fin==='reparar'){const FILA=[[14,13],[17,13],[23,13],[26,13],[29,13],[32,13]]
   return (d.obras||[]).map((k,i)=>o(...FILA[i],k,DANOS[k][0]+', reparado','Tabla clavada: «'+DANOS[k][0]+'. Arreglado con jornales de E. Barragán». Abajo, a lápiz: «y regañado por todos».'))}
  if(d.fin==='devolver')return [o(14,13,'maiz','El maíz de vuelta','Cinco sacos en la puerta de la bodega. Néstor los cuenta cada vez que pasa.'),o(23,13,'telas','Las telas al sol','Las telas de las costureras, tendidas y lavadas. Huelen a jabón azul.'),o(29,13,'radio','La radio en la calle','La radio suena en una mesa, en plena calle. Ninoska no deja que nadie toque el dial.')]
  if(d.fin==='investigar')return [o(20,13,'archivo','La cartelera del archivo','Cuatro papeles clavados: la lista de nombres, la libreta del puente, los recibos del maíz y los cinco terrenos. Alguien le puso un vidrio.'),o(27,13,'mesa','La mesa de los conucos','Cinco familias firman aquí para recuperar lo suyo. La primera firmó con el dedo y con mucha calma.')]
  return [o(14,13,'escuela','La pizarra nueva','Una pizarra lijada y pintada. Ya alguien escribió: «GRASIAS SEÑOR NADIE».'),o(23,13,'puente','Las tablas del puente','Tablas nuevas, bien clavadas. El que sabe de puentes sabe quién fue.'),o(29,13,'banco','El banco con placa','El banco de la plaza, derecho otra vez. La placa dice: «Nadie sabe quién fue».')]
 }
 // Recortes de arte/f8-finca-laminas.mjs, a escala 2 en las ventanas y a 1 en la casa.
 const trozo=(c,sx,sy,w,h,x,y,k=2)=>{urge('f8-finca-piezas');const im=ART['f8-finca-piezas'];if(im)spr(c,im,sx,sy,w,h,x,y,k)}
 const AJENO={maiz:[14,1,2,2,0],telas:[14,3,2,2,72],radio:[9,4,1,2,144]}
 const queda=k=>{const d=de();return d.fin!=='devolver'&&!d.entregas.includes(k)&&!d.carga.includes(k)}
 const tapa=l=>l.id!==CASA?[]:Object.keys(AJENO).filter(queda).flatMap(k=>{const [x,y,w,h]=AJENO[k];return Array.from({length:w},(_,i)=>[x+i,y+h-1])})
 function prop(k,x,y){
  const cosa=(i)=>{pide('f8-finca-cosas');const im=ART['f8-finca-cosas'];if(im)ctx.drawImage(im,i*64,0,64,64,x-32,y-60,64,64)}
  const t='#21192b'
  if(k==='poste')cosa(0)
  else if(k==='maiz'||k==='mercado'){cosa(1);if(k==='mercado'){box(x-24,y-44,48,8,'#d8503c');for(let i=-24;i<24;i+=12)box(x+i,y-44,6,8,'#f4ecd8');box(x-22,y-36,3,30,'#714534');box(x+19,y-36,3,30,'#714534')}}
  else if(k==='radio'){box(x-16,y-16,32,4,'#714534');box(x-13,y-12,3,12,'#4d2d38');box(x+10,y-12,3,12,'#4d2d38');box(x-12,y-34,24,18,t);box(x-10,y-32,20,14,'#a8683c');box(x-8,y-30,8,8,'#f0d8a8');box(x+3,y-28,5,5,'#2a1a22');box(x+6,y-44,2,10,'#8a869a')}
  else if(k==='telas'){box(x-28,y-46,3,46,'#714534');box(x+25,y-46,3,46,'#714534');box(x-27,y-44,54,2,t);['#e8c020','#c8443c','#3a76b0','#4a8a5a'].forEach((c,i)=>{box(x-24+i*12,y-42,11,24,t);box(x-23+i*12,y-42,9,22,c)})}
  else if(k==='archivo'||k==='mesa'){if(k==='mesa'){box(x-24,y-22,48,6,'#97653e');box(x-20,y-16,4,16,'#4d2d38');box(x+16,y-16,4,16,'#4d2d38');box(x-10,y-28,20,6,'#f4ecd8')}else{box(x-30,y-4,4,4,t);box(x-28,y-52,56,40,t);box(x-26,y-50,52,36,'#97653e');box(x-22,y-14,4,14,'#714534');box(x+18,y-14,4,14,'#714534');for(let i=0;i<4;i++){box(x-23+i*12,y-45,10,14+i%2*6,'#f4ecd8');box(x-21+i*12,y-42,6,2,'#8a6a7a')}}}
  else if(k==='puente'){for(let i=0;i<5;i++){box(x-30+i*12,y-14,11,14,t);box(x-29+i*12,y-13,9,12,i%2?'#c29256':'#97653e')}box(x-30,y-20,60,4,'#714534')}
  else if(k==='escuela'){box(x-22,y-42,44,30,t);box(x-20,y-40,40,26,'#2a5a48');box(x-14,y-34,18,2,'#e8f0e0');box(x-14,y-26,26,2,'#e8f0e0');box(x-18,y-12,3,12,'#714534');box(x+15,y-12,3,12,'#714534')}
  else if(k==='banco'){box(x-26,y-18,52,6,'#97653e');box(x-26,y-30,52,8,'#c29256');box(x-22,y-12,4,12,t);box(x+18,y-12,4,12,t);box(x-7,y-29,14,6,'#e8c060')}
  else if(k==='mural'){box(x-30,y-48,60,48,t);box(x-28,y-46,56,44,'#f0e6cc');box(x-28,y-18,56,16,'#6a8a58');box(x-18,y-38,10,10,'#e8b838');for(let i=0;i<4;i++)box(x-20+i*11,y-12,8,2,'#2a1a22')}
  else cosa(3)
 }
 function figuras(l){
  if(l.id===CASA)return Object.keys(AJENO).filter(queda).map(k=>{const [tx,ty,w,h,sx]=AJENO[k],x=tx*32,y=ty*32,figura=()=>trozo(ctx,sx,68,w*32,h*32,x,y,1);return {x:x+w*16,y:y+h*32-4,figura,dibuja:figura}})
  if(!libre()||l.id!==PUEBLO)return []
  const lista=[{x:44,y:37,k:'poste'},...obras()]
  return lista.map(o=>{const x=o.x*32+16,y=o.y*32+28,figura=()=>prop(o.k,x,y);return {x,y,figura,dibuja(){oval(ctx,x,y+1,18,4,'#1a113050');figura()}}})
 }
 const secretos=l=>{const d=de();if(!libre())return []
  if(!d.paso&&l.id===PUEBLO)return [{x:44,y:37,luz:'azul'}]
  if(d.camino==='investigar'&&!d.fin)return Object.entries(PRUEBAS).filter(([k,q])=>q.lugar===l.id&&!d.pruebas.includes(k)).map(([,q])=>({x:q.x,y:q.y,luz:'azul'}))
  return []
 }
 const noticias=()=>{const d=de();if(!libre())return []
  return [d.fin?FINALES[d.fin].noticia:d.paso?'En la finca de abajo, en Santa Rosalía, hay alguien dando discursos a las gallinas.':'Dicen en Santa Rosalía que al comandante se le ve en una finca, por el camino de abajo.']}
 const PENDIENTE={'':'Hay que decidir qué hacer con él.',reparar:'Tiene seis jornales y una excusa para cada daño.',devolver:'Que devuelva lo que se llevó, y cada cosa a su dueño.',investigar:'Cuatro pruebas escondidas en la finca.',reconstruir:'Tres obras de noche, sin que nadie lo vea.'}
 const diario=()=>[{n:'El regreso del comandante',cara:()=>EL,si:()=>libre()&&de().paso>0,dice:()=>{const d=de()
  if(d.fin)return ['Decidimos: '+CAMINOS[d.fin].toLowerCase()+'.',FINALES[d.fin].texto,d.apoyo>=2?'Buena parte de los consultados pedía esto.':'No era lo que pedía la mayoría de los consultados.']
  if(!d.orden)return ['Barragán vive en una finca al final de Santa Rosalía.','Retratos mirados en la casa: '+d.vistos.length+' de 5.']
  return ['Los retratos, en orden: el arpa, el concurso, la boina, las cartas sin contestar y la placa.','Vecinos consultados: '+oidos()+' de 5.',PENDIENTE[d.camino]]}}]
 const final=()=>{const d=de();if(!d.fin)return []
  return [{orden:46,quien:'Comandante Barragán',texto:{reparar:'En Santa Rosalía hay tablas con fecha donde hubo daño. Él todavía discute con los ladrillos.',devolver:'El maíz, las telas y la radio volvieron a sus dueños. En la finca sobra cuarto.',investigar:'Los papeles siguen en la plaza, bajo vidrio. Nadie puede decir que no sabía.',reconstruir:'La placa del banco dice «Nadie sabe quién fue». Todo el pueblo sabe.'}[d.fin],lugar:PUEBLO,x:23,y:14,pueblo:PUEBLO},
   {orden:47,quien:'Comandante Barragán',texto:d.apoyo>=2?'No pidió perdón. Sacó el arpa al corredor, tocó tres piezas y media, y no mandó callar a nadie.':'No pidió perdón. Medio pueblo tampoco se lo ha dado. El arpa sigue en el cuarto del fondo.',lugar:PATIO,x:10,y:9,pueblo:PUEBLO}]}
 return {id:ID,nuevo:()=>({paso:0,vistos:[],orden:false,consulta:{},camino:'',ronda:0,entregas:[],carga:[],pruebas:[],careo:0,noches:[],obras:[],fin:'',apoyo:0}),
  vecinos,hablar,llama,cosas,figuras,tapa,secretos,noticias,diario,final,RECUERDOS,VECINOS,DANOS,RONDAS,COSAS,PRUEBAS,MENTIRAS,RONDINES,OBRAS,alumbra}
})())
const FINCA=FASE8.mods.find(m=>m.id==='finca')
