'use strict'
// Fase 08 · 25. Los recuerdos de infancia de los Seis: al volver al pueblo de cada uno se juega un capítulo
// con su versión de niño (arte/f8-recuerdos-gente.mjs) en un lugar de aquel tiempo (arte/lugares/f8-recuerdos-*).
const CHAMOS=(()=>{
 const mio=()=>FASE8.de('recuerdos')
 const T_=32,PRE='f8-recuerdos-'
 const IDX={lider:0,chelo:1,maru:2,goyo:3,rosi:4,kaiy:5}
 const adulto=h=>h==='lider'?s.lider:h
 const hijo=h=>PRE+adulto(h)
 const nombre=h=>s.heroes[IDX[h]].n
 // pueblo al que hay que volver, casilla de entrada del recuerdo, qué se toca allí y cómo se llama
 const R={
  lider:{pueblo:'escuela',lugar:PRE+'cocuyos',en:[10,11],col:0,donde:[4,1],toca:'Un frasco olvidado',titulo:'La noche de los cocuyos',tinte:['#0b1038',.56],recuerdo:'el frasco de los cocuyos'},
  chelo:{pueblo:'elorza',lugar:PRE+'hato',en:[10,11],col:1,donde:[-4,2],toca:'Una silla de montar vieja',titulo:'Las riendas',tinte:['#ff9a58',.16],recuerdo:'la punta de aquella soga'},
  maru:{pueblo:'maracaibo',lugar:PRE+'lago',en:[10,9],col:2,donde:[3,2],toca:'Una libreta hinchada de lago',titulo:'La noche del relámpago',tinte:['#10184a',.42],recuerdo:'la primera libreta'},
  goyo:{pueblo:'andes',lugar:PRE+'paramo',en:[12,12],col:3,donde:[-3,2],toca:'Un palo de caminar y su sombrero',titulo:'La neblina',tinte:['#cfd8e4',.14],recuerdo:'una piedra del camino'},
  rosi:{pueblo:'costa',lugar:PRE+'tambor',en:[9,10],col:4,donde:[4,2],toca:'Un tambor chiquito',titulo:'El primer tambor',tinte:['#ffc860',.12],recuerdo:'el tambor chiquito'},
  kaiy:{pueblo:'gransabana',lugar:PRE+'sabana',en:[10,12],col:5,donde:[-4,1],toca:'Un cordón anudado',titulo:'La promesa',tinte:['#6a7a9a',.2],recuerdo:'el cordón de nudos'}
 }
 const HS=Object.keys(R)
 const deLugar=id=>HS.find(h=>R[h].lugar===id)
 const actual=()=>{if(!s||!s.lugar||!s.lugar.startsWith(PRE))return null;const h=deLugar(s.lugar);return h&&mio().en===h?h:null}
 const libre=h=>{const q=mio();return !q.hecho[h]&&!!s.heroes[IDX[h]].unido&&(!!q.ido[h]||q.en===h)}

 // ───── Hablar en cadena: [[cara,nombre,texto]…] y después lo que toque.
 function charla(lineas,luego){
  const [c,...resto]=lineas
  if(!c){luego?.();return}
  say(c[2],c[0],c[1]);dialogue.luego=()=>charla(resto,luego)
 }
 const yo=t=>{const h=actual();return [hijo(h),nombre(h)+', de chiquito'.replace('chiquito',['ayari','maru','rosi','kaiy'].includes(adulto(h))?'chiquita':'chiquito'),t]}
 const paso=(p,meta)=>{const q=mio();q.paso=p;q.n=0;if(meta)avisar(meta);save()}

 function empezar(h){
  const q=mio(),r=R[h],a=adulto(h)
  const ENTRADA={
   lider:'3:Este frasco… Yo me perdí una vez detrás de la escuela. Tendría como ocho años.',
   chelo:'0:La silla vieja de mi papá. ¡Ah malaya! Desde aquel amanecer no la tocaba.',
   maru:'1:¡Qué molleja! Mi primera libreta. Todavía huele a lago.',
   goyo:'3:El palo de mi nono… Lo vide por última vez una tarde de pura neblina.',
   rosi:'1:¡Mi amor, mi primer tambor! Cabe en una mano y todavía contesta.',
   kaiy:'0:Este cordón me lo até yo. Fue el invierno en que el río creció de noche.'
  }
  const seguir=()=>{q.en=h;FASE8.pasar(r.lugar,r.en,r.titulo)}
  if(q.en===h){seguir();return}
  say(ENTRADA[h],a,nombre(h));dialogue.luego=()=>MENU.abrir(r.titulo,[
   {n:'Acordarse (jugar el recuerdo)',f:()=>{MENU.cerrar();q.paso=0;q.n=0;q.x={};q.en=h;seguir();intro(h)}},
   {n:'Ahora no',f:()=>MENU.cerrar()}])
 }
 function salir(){
  const v=s.vuelta
  if(!v){colocar('escuela');return}
  s.vuelta=v.de||null;colocar(v.lugar,v.pie||[v.x,v.y],0);sync()
 }
 function terminar(h,eleccion,lineas){
  charla(lineas,()=>{
   const q=mio();q.hecho[h]=eleccion;q.en='';q.paso=0;q.x={};q.pend=h
   s.cacao+=30;sound('win');save();salir();avisar('Recuerdo guardado: '+R[h].recuerdo+'. +30 de cacao.')
  })
 }
 const elegir=(titulo,opciones)=>MENU.abrir(titulo,opciones.map(([n,f])=>({n,f:()=>{MENU.cerrar();f()}})))

 // ═════ Los seis capítulos. intro(), marcas(q) → [{x,y,n,usar,dib,solido,cerca}], y lo suyo al pisar.
 function intro(h){
  const L={
   lider:[[0,'Se fue el sol jugando a las escondidas. Nadie me encontró, y yo tampoco me encuentro.'],[0,'3:Allá hay lucecitas. Si junto bastantes en el frasco, veo el camino.']],
   chelo:[[1,'llanero','Su papá','0:Mijo, me voy a San Fernando a que me vean esta pierna. Vuelvo en tres días.'],[1,'llanero','Su papá','0:Las vacas al corral antes que apriete el sol. Las riendas quedan en sus manos.'],[0,'3:Ni ensillar sé, y él ya va lejos. Que no se me note.']],
   maru:[[1,'abuela','Su abuela','0:Mija, se fue la luz en toda la orilla. Quedate en las tablas, ¿sí?'],[0,'1:¡Mirá! El cielo sí tiene luz. Voy a contarla desde tres sitios, a ver si es la misma.']],
   goyo:[[1,'abuela','Su mamá','3:Goyito, su nono subió a buscar la vaca antes del almuerzo y mire la hora que es.'],[1,'abuela','Su mamá','0:Lleve mi farol. Siga las señas y no se salga de las piedras, mano.'],[0,'0:Él me enseñó: el que camina el páramo, deja señas. Voy a buscarlas.']],
   rosi:[[0,'1:¡Abuela, hoy es el día! Usted prometió que hoy hacemos mi tambor.'],[1,'abuela','La abuela','1:Lo prometido, mi negra. Pero el tronco lo escoge usted. Tóquelos y oiga.'],[1,'abuela','La abuela','0:El bueno no es el más bonito: es el que le contesta cuando usted le habla.']],
   kaiy:[[1,'abuela','Su abuela','3:Kaiy, el río viene crecido de arriba. Yo ya no corro: corre tú.'],[1,'abuela','Su abuela','0:Avisa en las tres casas y junta a tu primita. Todos a la piedra alta.'],[0,'0:A las tres casas. Y nadie se queda atrás.']]
  }[h]
  charla(L.map(l=>l.length===2?yo(l[1]):[l[1],l[2],l[3]]),()=>avisar(METAS[h]))
 }
 const METAS={lider:'Atrape cinco cocuyos: póngase al lado y pulse.',chelo:'Las vacas se apartan de usted: empújelas andando hasta el corral.',maru:'Vaya a tres puntas del muelle y cuente los relámpagos.',goyo:'Siga las señas del abuelo. Solo se ven de cerca.',rosi:'Toque los tres troncos y escoja el que contesta.',kaiy:'Avise en las tres casas.'}

 // ── 1 · Quien encabeza: cinco cocuyos, la señora del farol y la vuelta.
 const COCUYOS=[[6,9],[12,10],[16,7],[11,5],[8,3]]
 function marcasLider(q){
  const x=q.x,out=[]
  if(q.paso===0)COCUYOS.forEach((c,i)=>{
   if(x['c'+i])return
   const [cx,cy]=i===2&&x.huyo?[17,5]:c
   out.push({x:cx,y:cy,n:'Atrapar el cocuyo',dib:(X,Y,t)=>{const b=motion.matches?0:Math.sin(t/260+i)*5;halo(X+b,Y-18,.7,.95);box(X+b-2,Y-20,4,4,'#fff8a0')},usar:()=>{
    if(i===2&&!x.huyo){x.huyo=1;sound('step');say('3:¡Se fue! Allá arriba, junto al bambú.',hijo('lider'),nombre('lider'));return}
    x['c'+i]=1;q.n++;sound('timbre')
    if(q.n<5){avisar('Cocuyos en el frasco: '+q.n+' de 5');save();return}
    paso(1);charla([['aurora','Una señora del farol','1:¿Quién anda alumbrando el monte con un frasco? Camine hacia mi luz, sin correr.']],()=>avisar('Vaya hasta la luz del farol.'))
   }})
  })
  if(q.paso===1)out.push({x:13,y:6,n:'La señora del farol',solido:1,dib:(X,Y)=>{halo(X+10,Y-18,1.9,.9);person('aurora',X,Y,1)},usar:()=>{
   charla([['aurora','La señora del farol','0:Me llamo Aurora. Mañana abro escuela aquí mismo, y ya perdí a mi primer alumno.'],
    yo('3:Yo no me perdí. Es que el camino se puso oscuro.'),
    ['aurora','Doña Aurora','1:Tiene razón. Entonces no hay que buscar al niño, sino alumbrar el camino.']],()=>elegir('¿Qué hace con el frasco?',[
    ['Regalárselo a la señora, para que no se pierda ella',()=>{x.dado='dar';paso(2,'Vuelva con ella hasta la escuela.');charla([['aurora','Doña Aurora','1:Nadie me había regalado luz. Lo voy a poner en la ventana del salón.']])}],
    ['Abrirlo: que los cocuyos vuelvan a su monte',()=>{x.dado='soltar';paso(2,'Vuelva con ella hasta la escuela.');charla([['aurora','Doña Aurora','1:Bien hecho. Lo que alumbra no se guarda: se sigue. Se queda con el frasco para acordarse.']])}]]))
  }})
  if(q.paso===2){
   out.push({x:13,y:6,n:'Doña Aurora',dib:null,oculto:1})
   out.push({x:2,y:3,n:'La puerta de la escuela',usar:()=>terminar('lider',x.dado,[
    ['aurora','Doña Aurora','0:Aquí la puerta se queda sin llave, por si alguien llega de noche.'],
    yo(x.dado==='dar'?'1:¿Y va a dejar mis cocuyos en la ventana?':'1:¿Y mañana puedo venir a la escuela?'),
    ['aurora','Doña Aurora','1:Venga. Traiga preguntas, que cuadernos hay.']])})
  }
  return out
 }

 // ── 2 · Chelo: tres vacas, la tranquera y el becerro.
 const VACAS=[[6,8],[9,4],[8,10]],CORRAL=(x,y)=>x>=15&&x<=19&&y>=4&&y<=8
 const vacas=q=>q.x.v||(q.x.v=VACAS.map(([x,y])=>[x,y,1]))
 const ocupa=(q,x,y)=>vacas(q).some(v=>v[0]===x&&v[1]===y)
 function mueve(q,i){
  const v=vacas(q)[i],o=solidas(),lejos=(x,y)=>Math.abs(x-s.x)+Math.abs(y-s.y)
  const dentro=CORRAL(v[0],v[1]),vale=([dx,dy])=>{const x=v[0]+dx,y=v[1]+dy;return (!dentro||CORRAL(x,y))&&x>=6&&y>=2&&y<=10&&!(x===s.x&&y===s.y)&&!ocupa(q,x,y)&&walkable(x,y,o)}
  // hacia el lado contrario del niño; si hay palo delante, se corre hacia la tranquera
  const ax=Math.sign(v[0]-s.x),ay=Math.sign(v[1]-s.y),mas=Math.abs(v[0]-s.x)>=Math.abs(v[1]-s.y)
  const tr=Math.sign(6-v[1])
  const orden=(mas?[[ax,0],[0,ay],[0,tr],[ax?0:1,0]]:[[0,ay],[ax,0],[1,0],[0,tr]]).concat([[1,0],[0,1],[0,-1],[-1,0]])
  const d=orden.find(d=>(d[0]||d[1])&&vale(d)&&lejos(v[0]+d[0],v[1]+d[1])>=lejos(v[0],v[1]))
  if(!d)return false
  v[2]=d[0]?d[0]:v[2];v[0]+=d[0];v[1]+=d[1];return true
 }
 function arrear(){
  const q=mio();if(q.paso!==1)return
  let movio=false
  vacas(q).forEach((v,i)=>{if(!CORRAL(v[0],v[1])&&Math.abs(v[0]-s.x)+Math.abs(v[1]-s.y)<=1)movio=mueve(q,i)||movio})
  const dentro=vacas(q).filter(v=>CORRAL(v[0],v[1])).length
  if(movio&&!motion.matches)sound('step')
  if(dentro>q.n){q.n=dentro;sound('timbre');avisar('Vacas en el corral: '+dentro+' de 3')}
  if(dentro===3){paso(2,'Cierre la tranquera antes que se arrepientan.');sound('win')}
 }
 function marcasChelo(q){
  const x=q.x,out=[]
  if(q.paso===0)out.push({x:6,y:5,n:'Agarrar la soga de la silla',usar:()=>{paso(1,METAS.chelo);charla([yo('0:Pesa más que yo. Lucero, Pomarrosa, la Negra: ¡joooo, vacaaa!'),yo('3:Se quitan pa\'l lado contrario de uno. Hay que ponerse atrás, mijo, y cantarles.')])}})
  if(q.paso===1)vacas(q).forEach((v,i)=>{if(!CORRAL(v[0],v[1]))out.push({x:v[0],y:v[1],n:'Cantarle a '+['Lucero','Pomarrosa','la Negra'][i],usar:()=>{mueve(q,i);sound('menu');say('1:¡Jooo, '+['Luceeeroooo','Pomarrooosa','Negritaaa'][i]+'… camine, que ya amaneció!',hijo('chelo'),nombre('chelo'));arrear()}})})
  if(q.paso===2)out.push({x:14,y:6,n:'Cerrar la tranquera',usar:()=>{paso(3,'Algo muge junto al caño.');sound('puerta');charla([['llanero','Caporal Jacinto','3:Muchacho, Pomarrosa está mirando pa\'l caño. Parió anoche y el becerro no aparece.']])}})
  if(q.paso===3)out.push({x:7,y:10,n:'Un bulto en el barro',dib:(X,Y)=>{halo(X,Y-6,.7,.7);oval(ctx,X,Y-4,11,6,'#6e3424');oval(ctx,X+9,Y-10,5,5,'#b8603c')},usar:()=>{
   charla([yo('1:¡Aquí estás, vale! Embarrado hasta las orejas, pero vivo.'),['llanero','Caporal Jacinto','1:Lo sacó usted solo. Pues le toca ponerle nombre.']],()=>elegir('¿Cómo se llama el becerro?',[
    ['Sombrero, como el de papá los domingos',()=>fin('Sombrero')],['Susto, por el que pasé hoy',()=>fin('Susto')]]))
  }})
  const fin=n=>{x.nom=n;paso(4,'Su papá está en la puerta de la casa.')}
  if(q.paso===4)out.push({x:4,y:4,n:'Papá volvió',solido:1,dib:(X,Y)=>person('llanero',X,Y,0),usar:()=>terminar('chelo',x.nom,[
   ['llanero','Su papá','0:Vacas contadas, tranquera cerrada… y un becerro que se llama '+x.nom+'. ¿Todo bien, mijo?'],
   yo('1:Todo bien, papá. Facilito.'),
   ['llanero','Su papá','1:Ajá. Tiene las rodillas negras de barro. Guarde esa punta de soga: ya es suya.'],
   yo('1:…')])})
  return out
 }

 // ── 3 · Maru: tres puntas del muelle, contar, anotar.
 const PUNTAS=[{x:16,y:3,n:'la punta del norte',c:4},{x:3,y:8,n:'donde cuelga la red',c:3},{x:15,y:7,n:'el extremo del muelle',c:5}]
 function destello(n){mio().x.rayo={t:now(),n};sound('step')}
 function marcasMaru(q){
  const x=q.x,out=[]
  if(q.paso===0&&q.n>=3&&!dialogue&&!MENU.abierto)paso(1,'Vuelva con la libreta a la puerta de la casa.')
  if(q.paso===0)PUNTAS.forEach((p,i)=>{if(x['p'+i])return
   out.push({x:p.x,y:p.y,n:'Contar desde '+p.n,usar:()=>{
    destello(p.c)
    say('3:Allá va… abrí bien los ojos. No pestañees.',hijo('maru'),nombre('maru'))
    dialogue.luego=()=>elegir('¿Cuántos destellos seguidos contó?',[2,3,4,5,6].map(n=>[String(n),()=>{
     if(n!==p.c){sound('menu');say('4:No… se me fue uno. Esperá que vuelve: nunca falta.',hijo('maru'),nombre('maru'));return}
     x['p'+i]=p.c;x.rayo=null;q.n++;sound('timbre')
     say(['1:Cuatro, y después un rato largo de nada. Anotado con la uña en el margen.','1:Tres desde aquí. ¡El mismo relámpago se ve distinto según dónde te paréis!','1:Cinco. Y siempre del lado del Catatumbo, nunca del otro.'][i],hijo('maru'),nombre('maru'))
     if(q.n===3)dialogue.luego=()=>{paso(1,'Vuelva con la libreta a la puerta de la casa.')}
     else save()
    }]))
   }})
  })
  if(q.paso===1)out.push({x:5,y:3,n:'La puerta del palafito',usar:()=>charla([
   yo('1:Cuatro, tres, cinco y silencio. ¡Se repite! No se prende cuando quiere: tiene su manera.'),
   yo('0:La abuela está dormida. Si la despierto, lo ve. Si no, me lo quedo yo.')],()=>elegir('¿Qué hace?',[
    ['Despertar a la abuela para que lo vea',()=>terminar('maru','abuela',[['abuela','Su abuela','1:¿Me levantaste por un relámpago? …Vení, pues. Contá en voz alta, que yo anoto.'],yo('1:Cuatro… tres…'),['abuela','Su abuela','0:Mija, el que sabe contar la luz un día la va a saber cuidar.']])],
    ['Quedarse sola contando hasta que claree',()=>terminar('maru','sola',[yo('0:Ciento doce. Ciento trece…'),['abuela','Su abuela','1:¿Todavía ahí? Toda la orilla apagada y esta niña encendida.'],yo('1:Abuela, cuando sea grande voy a saber por qué.')])]]))})
  return out
 }

 // ── 4 · Goyo: cinco señas en la neblina.
 const SENAS=[
  {x:11,y:11,n:'Unas huellas de alpargata',t:'0:La del pie izquierdo más honda. Es él: así cojea desde que se cayó de la mula.'},
  {x:5,y:10,n:'Un frailejón doblado',t:'0:Doblado a propósito, apuntando pa\'rriba. «Por aquí voy», eso dice.'},
  {x:4,y:7,n:'La cajita de chimó',t:'3:Su cajita. El nono no bota el chimó ni dormido.'},
  {x:9,y:5,n:'Un hilo azul de la ruana',t:'3:Aquí se enganchó en la piedra. La neblina está cerrando más.'},
  {x:19,y:7,n:'El palo y el sombrero',t:'3:Su palo, clavado. El sombrero encima, derechito, para que no se moje.'}
 ]
 function marcasGoyo(q){
  const x=q.x,out=[]
  if(q.paso<5){const p=SENAS[q.paso],cerca=Math.abs(p.x-s.x)+Math.abs(p.y-s.y)<=4
   if(cerca)out.push({x:p.x,y:p.y,n:p.n,dib:(X,Y)=>{halo(X,Y-8,.8,.85);sena(q.paso,X,Y)},usar:()=>{sound('timbre');say(p.t,hijo('goyo'),nombre('goyo'));dialogue.luego=()=>paso(q.paso+1,q.paso===4?'La apacheta junto a la laguna.':'Siga buscando: la próxima seña no anda lejos.')}})
  }
  if(q.paso===5)out.push({x:20,y:6,n:'La apacheta',usar:()=>charla([
    yo('3:¡Nonooo!'),['abuelo','El eco','3:…nooo… nooo…'],
    yo('0:Las huellas llegan hasta aquí y no siguen. Puso una piedra encima de las otras. La última.')],()=>elegir('Se está haciendo de noche',[
    ['Dejar el farol prendido en la apacheta, por si vuelve',()=>{x.farol='dejar';paso(6,'Baje por donde vino: su mamá espera.')}],
    ['Poner su propia piedra y bajar con el farol de mamá',()=>{x.farol='llevar';paso(6,'Baje por donde vino: su mamá espera.')}]]))})
  if(q.paso===6)out.push({x:12,y:12,n:'Volver con mamá',usar:()=>terminar('goyo',x.farol,[
   ['abuela','Su mamá','3:¿Y su nono?'],yo('3:Dejó el palo y el sombrero, mamá. Bien puestos.'),
   ['abuela','Su mamá','0:…Entonces venga, que se me enfría. El farol del zaguán no se apaga esta noche.'],
   yo(x.farol==='dejar'?'0:Allá arriba también quedó uno prendido.':'0:Puse una piedra, mamá. Para que sepa que subimos.')])})
  return out
 }
 function sena(i,X,Y){
  if(i===0)for(const [a,b] of [[-8,-2],[0,-9],[7,-3]])oval(ctx,X+a,Y+b,3,5,'#3a2a34')
  else if(i===1){box(X-3,Y-14,5,14,'#9a7a5c');box(X,Y-19,12,5,'#b0c8a4');box(X+9,Y-22,6,5,'#d8e4c4')}
  else if(i===2){box(X-6,Y-8,12,7,'#21192b');box(X-5,Y-7,10,5,'#c8942a');box(X-5,Y-7,10,1,'#ffe28a')}
  else if(i===3){for(let k=0;k<8;k++)box(X-9+k*3,Y-8+(k%2)*2,3,2,'#2c5ac0')}
  else{box(X,Y-34,4,34,'#97653e');oval(ctx,X+2,Y-32,14,5,'#b89858');oval(ctx,X+2,Y-36,7,5,'#d8b878')}
 }

 // ── 5 · Rosi: tronco, cuero, cuñas al canto de la abuela y el toque.
 const CUNAS=[{x:9,y:6,n:'la cuña de la mata'},{x:10,y:7,n:'la cuña del mar'},{x:9,y:8,n:'la cuña de la casa'},{x:8,y:7,n:'la cuña del camino'}]
 const CANTO=[1,3,0,2],TOQUES=[['TUM','TUM','ta'],['TUM','ta','ta','TUM'],['ta','TUM','ta','TUM','TUM']]
 function toque(q){
  const r=q.x.r||0,p=TOQUES[r]
  say('1:Oiga, mi negra: '+p.join(' · ')+'. Ahora usted.','abuela','La abuela')
  let i=0
  const golpe=()=>elegir('Su turno: golpe '+(i+1)+' de '+p.length,['TUM','ta'].map(g=>[g==='TUM'?'TUM (mano llena, al centro)':'ta (dedos, a la orilla)',()=>{
   sound(g==='TUM'?'menu':'step')
   if(g!==p[i]){say('1:Casi. Ríase y vamos otra vez, que el cuero no se ofende.','abuela','La abuela');return}
   if(++i<p.length){golpe();return}
   q.x.r=r+1;save()
   if(r+1<TOQUES.length){sound('timbre');say('1:¡Eso! Ahora uno más largo.','abuela','La abuela');dialogue.luego=()=>toque(q);return}
   sound('win');paso(4)
   charla([['abuela','La abuela','1:Ese tambor ya habla. Falta que lleve algo suyo, pa\' que no se confunda con el mío.']],()=>pintarTambor())
  }]))
  dialogue.luego=golpe
 }
 // Aparte, para poder retomarlo si se cerró la pregunta o la partida a medias.
 function pintarTambor(){
  const fin=como=>terminar('rosi',como,[
   yo(como==='mano'?'1:Ahí está mi mano. Chiquita, pero mía.':'1:Una flor pa\' que se acuerde de usted.'),
   ['abuela','La abuela','0:Primero se le habla y después se le pega. Así no hay bravo que no venga.']])
  elegir('¿Qué le pinta?',[['Una cayena roja, como la de la abuela',()=>fin('cayena')],['La marca de su propia mano',()=>fin('mano')]])
 }
 function marcasRosi(q){
  const x=q.x,out=[{x:9,y:4,n:'La abuela',solido:1,dib:(X,Y)=>person('abuela',X,Y,0),usar:()=>{
   if(q.paso===3){toque(q);return}
   if(q.paso===4){pintarTambor();return}
   say(['1:Toque los tres troncos, uno por uno. El que contesta.','0:El cuero está secando en el bastidor, traígalo.','0:Las cuñas van en el orden del canto: mar, camino, mata y casa.','1:','0:'][q.paso]||'1:Vaya, mi amor.','abuela','La abuela')
  }}]
  if(q.paso===0)[0,1,2].forEach(i=>out.push({x:2+i,y:7,n:'Tocar el tronco '+['oscuro','amarillo','gris'][i],usar:()=>{
   sound(i===1?'timbre':'step')
   say(['3:«Toc». Seco. Suena como tocar una mesa.','1:«Tooom…». ¡Se quedó sonando! Como si me preguntara algo.','3:«Tic». Este es puro palo y no quiere hablar con nadie.'][i],hijo('rosi'),nombre('rosi'))
   dialogue.luego=()=>elegir('¿Este es el suyo?',[['Sí, este',()=>{
    if(i!==1){say('1:Ese está sordo, mi amor. Háblele a otro.','abuela','La abuela');return}
    paso(1,'Traiga el cuero del bastidor.');say('1:¡Ese! Lechoso hueco. Ahora el cuero, que está al sol.','abuela','La abuela')
   }],['Seguir probando',()=>{}]])
  }}))
  if(q.paso===1)out.push({x:13,y:5,n:'Bajar el cuero del bastidor',usar:()=>{paso(2,'Tense las cuñas en el orden del canto: mar, camino, mata y casa.');sound('puerta');charla([['abuela','La abuela','1:Póngalo encima del tronco y apriete cantando: el mar, el camino, la mata y la casa.']])}})
  if(q.paso===2)CUNAS.forEach((c,i)=>out.push({x:c.x,y:c.y,n:'Apretar '+c.n,usar:()=>{
   if(CANTO[q.n]!==i){q.n=0;sound('menu');say('1:Se torció el cuero. Aflojamos y cantamos desde el mar otra vez.','abuela','La abuela');return}
   q.n++;sound(q.n%2?'step':'menu')
   if(q.n<4){avisar(['«El mar…»','«…el camino…»','«…la mata…»'][q.n-1]);save();return}
   paso(3,'Hable con la abuela: toca repetir su toque.');sound('timbre');toque(q)
  }}))
  return out
 }

 // ── 6 · Kaiy: tres casas, la primita, el paso de piedras y la promesa.
 const CASAS=[[3,5,'abuela','La tía','3:¿Crecido? Agarro el budare y al viejo. ¡Anda a la otra casa!'],[8,5,'abuelo','Un anciano','0:Los oigo, niña: las ranas se callaron. Voy subiendo despacio.'],[5,12,'criandera','La vecina','3:¡Mi muchacho está dormido! Ya lo cargo. Gracias, Kaiy.']]
 // quince piedras sobre el río: solo estas aguantan; las demás se voltean (se averigua tanteando)
 const FIRMES=[[13,9],[14,9],[14,8],[14,7],[15,7],[16,7],[16,8],[16,9],[17,9]]
 const firme=(x,y)=>FIRMES.some(p=>p[0]===x&&p[1]===y)
 const vado=(x,y)=>x>=13&&x<=17&&y>=7&&y<=9
 function marcasKaiy(q){
  const x=q.x,out=[]
  if(q.paso===0&&q.n>=3&&!dialogue&&!MENU.abierto)paso(1,'Falta su primita Lupe. Le encanta esconderse entre las matas.')
  if(q.paso===0)CASAS.forEach(([cx,cy,id,n,t],i)=>{if(x['h'+i])return
   out.push({x:cx,y:cy,n:'Avisar en esta casa',usar:()=>{x['h'+i]=1;q.n++;sound('puerta');say(t,id,n);if(q.n===3)dialogue.luego=()=>paso(1,'Falta su primita Lupe. Le encanta esconderse entre las matas.');else save()}})})
  if(q.paso===1)out.push({x:8,y:8,n:'Algo se mueve entre los plátanos',usar:()=>{sound('timbre');say('3:Me escondí porque el río hace bulla. ¿Me vas a dejar?','nina','Lupe');dialogue.luego=()=>{paso(2,'Cruce por las piedras. Mire una antes de pisarla: algunas se voltean.');charla([yo('0:No te dejo. Pisa donde yo pise. Primero tanteo con el palo.')])}}})
  if(q.paso===2)for(let cx=13;cx<=17;cx++)for(const cy of [7,8,9])if(vado(cx,cy)&&Math.abs(cx-s.x)+Math.abs(cy-s.y)===1&&!x['t'+cx+'_'+cy])out.push({x:cx,y:cy,tipo:'tiento',n:'Tantear esta piedra con el palo',usar:()=>{x['t'+cx+'_'+cy]=1;sound(firme(cx,cy)?'timbre':'menu');say(firme(cx,cy)?'1:Firme. Ni se mueve.':'3:Baila. Esa no.',hijo('kaiy'),nombre('kaiy'))}})
  if(q.paso===3)out.push({x:18,y:4,n:'La piedra alta',usar:()=>charla([
    ['nina','Lupe','1:¡Desde aquí se ve todo! Allá vienen la tía y el viejo.'],
    ['abuela','Su abuela','3:El agua ya está en las casas. Subieron todos. ¿Quién les avisó?'],
    yo('0:Yo. Con este cordón me amarro lo que voy a decir.')],()=>elegir('¿Qué promete?',[
     ['«Siempre voy a avisar primero, aunque no me crean»',()=>fin('avisar')],
     ['«Nadie se me queda atrás, así tenga que volver»',()=>fin('volver')]]))})
  const fin=p=>terminar('kaiy',p,[['abuela','Su abuela','0:Un nudo, una palabra. Eso pesa, niña. No lo cargues sola.'],yo('0:Cuando sea grande, ya veremos quién me ayuda.')])
  return out
 }
 function pisaKaiy(q,x,y){
  if(q.paso!==2)return
  const L=q.x
  L.tras=L.ult||[x,y];L.ult=[x,y]
  if(vado(x,y)&&!firme(x,y)){
   sound('step');s.x=12;s.y=9;s.dir=2;ruta=null;soltar();L.tras=[12,8];L.ult=[12,9]
   say('3:¡Ay! Se volteó. Agua hasta la rodilla… Desde la orilla otra vez, tanteando.',hijo('kaiy'),nombre('kaiy'));return
  }
  if(x>=18){paso(3,'Lleve a Lupe a la piedra alta.');sound('win')}
 }

 const MARCAS={lider:marcasLider,chelo:marcasChelo,maru:marcasMaru,goyo:marcasGoyo,rosi:marcasRosi,kaiy:marcasKaiy}
 const marcas=()=>{const h=actual();if(!h)return [];const q=mio();q.x=q.x||{};return MARCAS[h](q)}

 // ───── Mientras dura el recuerdo, quien camina es el niño y va solo. Se resuelve desde aquí sin tocar el motor.
 const persona0=person,sequito0=sequito,grupo0=pintaGrupo
 person=function(id,...a){const h=actual();return persona0(h&&id===s.lider?hijo(h):id,...a)}
 sequito=function(){return actual()?[]:sequito0()}
 pintaGrupo=function(){if(!actual())grupo0()}

 // Las piedras se tantean sin que estorben el paso: se pisan después.
 ANDANZAS.blandas.push('tiento')
 const usar0=ANDANZAS.usar
 ANDANZAS.usar=c=>c.tipo==='tiento'?c.o.usar():usar0(c)
 const piezas=h=>['anda-','pasos-','cara-','habla-'].map(p=>p+hijo(h))
 const EXTRA={lider:['aurora'],chelo:['llanero','tendero'],maru:['abuela'],goyo:['abuela','abuelo'],rosi:['abuela'],kaiy:['abuela','abuelo','criandera','nina']}
 function llegar(l){
  const q=mio()
  // Volver es haber salido antes: cada pueblo se apunta cuando el grupo llega a otro.
  if(l.parada)for(const h of HS)if(R[h].pueblo!==l.id&&s.heroes[IDX[h]].unido)q.ido[h]=1
  const h=deLugar(l.id)
  if(h){q.en=h;pide(...piezas(h),...EXTRA[h].flatMap(a=>['anda-'+a,'cara-'+a,'habla-'+a]),'f8-recuerdos-vaca')}
 }
 let dicho=0
 function vivir(){
  const q=mio()
  if(!q.pend||mode!=='world'||dialogue||cine||RONDA.abierto()||MENU.abierto||s.fight||victory||!(plano().parada||plano().tipo==='ruta'))return
  if(!dicho){dicho=now();return}
  if(now()-dicho<4000)return
  const h=q.pend;q.pend='';dicho=0
  const otro=s.activos.map(i=>heroeDe(i)).find(a=>a!==adulto(h))||(adulto(h)===s.lider?'chelo':s.lider)
  const nom=a=>s.heroes[a===s.lider?0:IDX[a]].n
  const C={
   lider:['¿Y ese frasco vacío en el morral? Lo limpias como si tuviera algo.','Tuvo luz. '+(q.hecho.lider==='dar'?'Se la regalé a la maestra la primera noche.':'La maestra me enseñó a soltarla.')],
   chelo:['Primo, ¿por qué le dais vueltas a ese pedacito de soga cuando te preocupáis?','Pa\' acordarme que facilito no fue. Fue el día que conocí a '+(q.hecho.chelo||'Susto')+'.'],
   maru:['Antes de hablar contás con los dedos: cuatro, tres, cinco. ¿Qué es eso?','Mi primer relámpago. Cuando me da miedo, lo cuento.'],
   goyo:['Pusiste una piedrita en el montón del camino sin que nadie te dijera.','Es costumbre, mano. Para que el que viene atrás sepa que alguien pasó.'],
   rosi:['Antes de tocar le susurraste algo al tambor. Te vi.','Primero se le habla, mi amor. Eso no se discute.'],
   kaiy:['Te tocaste el cordón y después contaste si estábamos todos.','Siempre cuento. Me lo prometí '+(q.hecho.kaiy==='volver'?'para no dejar a nadie atrás.':'para avisar a tiempo.')]
  }[h]
  save();charla([[otro,nom(otro),'0:'+C[0]],[adulto(h),nombre(h),'1:'+C[1]]])
 }
 const heroeDe=i=>i?heroIds[i]:s.lider

 // ───── Lo que queda en el aire y en el suelo de cada recuerdo.
 function figuras(l){
  const h=actual(),out=[],t=now()
  if(!h)return out
  const q=mio()
  for(const m of marcas()){
   if(m.oculto)continue
   const X=m.x*T_+16,Y=m.y*T_+28
   const d=m.dib?()=>m.dib(X,Y,t):()=>{if(h==='chelo'&&q.paso===1)return;const b=motion.matches?0:Math.round(Math.sin(t/300+m.x)*3);halo(X,Y-12,.55,.8);box(X-2,Y-24+b,4,8,'#21192b');box(X-1,Y-23+b,2,6,'#fff08a')}
   out.push({x:X,y:Y,figura:d,dibuja:d})
  }
  if(h==='chelo'){const im=ART['f8-recuerdos-vaca'];vacas(q).forEach((v,i)=>{const X=v[0]*T_+16,Y=v[1]*T_+29,d=()=>{oval(ctx,X,Y,18,5,'#1a113060');if(im)spr(ctx,im,(motion.matches?0:Math.floor(t/500+i)%2)*48,i*36,48,36,X-24,Y-32,1,v[2]<0);else box(X-14,Y-18,28,14,'#e8dcc0')};out.push({x:X,y:Y,figura:d,dibuja:d})})}
  if(h==='lider'&&q.paso===2){const X=(s.x+1)*T_+12,Y=s.y*T_+30,d=()=>{halo(X+8,Y-18,1.6,.9);persona0('aurora',X,Y,1)};out.push({x:X,y:Y,figura:d,dibuja:d})}
  if(h==='kaiy'&&q.paso>=2){const p=q.x.tras||[8,8],X=p[0]*T_+16,Y=p[1]*T_+30,d=()=>persona0('nina',X,Y,2);out.push({x:X,y:Y,figura:d,dibuja:d})}
  if(h==='rosi'&&q.paso>=2){const X=9*T_+16,Y=7*T_+29,d=()=>{const im=ART['f8-recuerdos'];oval(ctx,X,Y,15,5,'#1a113060');if(im)spr(ctx,im,256,0,64,64,X-32,Y-58,1)};out.push({x:X,y:Y,figura:d,dibuja:d})}
  return out
 }
 function tapa(){
  const h=actual();if(!h)return []
  const q=mio(),o=marcas().filter(m=>m.solido).map(m=>[m.x,m.y])
  if(h==='chelo')o.push(...vacas(q).map(v=>[v[0],v[1]]))
  if(h==='rosi'&&q.paso>=2)o.push([9,7])
  return o
 }
 // Luz de aquel tiempo, neblina, noche con cocuyos y los destellos del Catatumbo.
 function encima(l){
  const h=actual();if(!h)return
  const q=mio(),[c,a]=R[h].tinte,p=posicion(),W=l.w*T_,H=l.h*T_
  // encima() llega en coordenadas de pantalla: se vuelve a las del mapa para que la niebla y la luz sigan al niño.
  ctx.save();ctx.translate(-cam.x,-cam.y);ctx.fillStyle=c
  if(h==='lider'||h==='goyo'){
   const radio=h==='lider'?56+q.n*16+(q.paso?60:0):104
   for(let y=0;y<H;y+=16)for(let x=0;x<W;x+=16){
    const d=Math.hypot(x+8-p.x,y+8-(p.y-12))
    const k=h==='lider'?Math.min(1,Math.max(0,(d-radio)/64))*a+.14:Math.min(1,Math.max(0,(d-radio)/96))*.72+a
    ctx.globalAlpha=k;ctx.fillRect(x,y,16,16)
   }
  }else{ctx.globalAlpha=a;ctx.fillRect(0,0,W,H)}
  const rayo=h==='maru'&&q.x.rayo
  if(rayo){
   const quieto=motion.matches,i=Math.floor((now()-rayo.t)/550),prende=!quieto&&i<rayo.n*1&&(now()-rayo.t)%550<200
   if(prende){ctx.globalAlpha=.35;ctx.fillStyle='#e8f0ff';ctx.fillRect(0,0,W,H)}
   ctx.globalAlpha=1;ctx.fillStyle='#fff6a0'
   // cada destello deja su trazo en el cielo, así también se cuenta sin parpadeos
   for(let n=0;n<(quieto?rayo.n:Math.min(rayo.n,i+1));n++){const x=Math.round(p.x-rayo.n*14+n*28),y=Math.round(p.y-96);for(const [dx,dy,w,h2] of [[6,0,5,8],[3,7,5,8],[0,14,9,4],[2,17,4,9]])ctx.fillRect(x+dx,y+dy,w,h2)}
  }
  ctx.restore()
 }

 const objetos=HS.map(h=>({k:h,en:l=>l.id===R[h].pueblo,cerca:l=>[l.entrada.x+R[h].donde[0],l.entrada.y+R[h].donde[1]],si:()=>libre(h),n:()=>R[h].toca,arte:[R[h].col,0],usar:()=>empezar(h),pide:()=>true,luz:true}))
 const cuantos=()=>HS.filter(h=>mio().hecho[h]).length
 FASE8.modulo({id:'recuerdos',
  nuevo:()=>({ido:{},hecho:{},en:'',paso:0,n:0,x:{},pend:''}),
  objetos,llegar,vivir,figuras,tapa,encima,
  cosas:()=>marcas().filter(m=>m.usar).map(m=>({tipo:m.tipo||'sitio',x:m.x,y:m.y,n:m.n,o:{usar:m.usar},lejos:1})),
  pisar(x,y){const h=actual();if(!h)return;if(h==='chelo')arrear();else if(h==='kaiy')pisaKaiy(mio(),x,y)},
  noticias:()=>{const h=HS.find(libre);return h?['En '+LUGARES[R[h].pueblo].nombre+' apareció algo que '+nombre(h)+' reconoce de cuando era chamo.']:[]},
  diario:()=>[{n:'Recuerdos',cara:()=>s.lider,si:()=>cuantos()>0||HS.some(libre),
   cuenta(){const r=HS.filter(h=>mio().hecho[h]).map(h=>R[h].recuerdo);return r.length?'Traemos '+r.join(', ')+'.':''},
   dice:()=>['Guardados: '+cuantos()+' de 6.',...HS.filter(libre).slice(0,1).map(h=>nombre(h)+': hay algo suyo en '+LUGARES[R[h].pueblo].nombre+'.')]}],
  final:()=>cuantos()<2?[]:[{orden:55,quien:'Los Seis, de chiquitos',lugar:'escuela',x:15,y:16,texto:'Cada quien guardó algo de cuando era niño. Ninguno lo enseña mucho, pero ninguno lo bota.',
   gente:HS.filter(h=>mio().hecho[h]).slice(0,4).map((h,i)=>[PRE+adulto(h),...[[14,16.6],[15.5,17],[12.5,17],[17,16.6]][i],0]),hora:13}]
 })
 return {R,HS,actual,libre,empezar,salir,marcas,arrear,firme,FIRMES,SENAS,CANTO,TOQUES,CUNAS}
})()
