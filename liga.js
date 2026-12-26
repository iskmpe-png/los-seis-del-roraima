'use strict'
// Fase 08 · La liga venezolana de béisbol (propuesta 20). Encima del turno al bate que ya había (beisbol.js) y de los
// cuatro estadios: ocho equipos inventados, temporada de siete fechas, semifinales y final, uniformes, cromos y gradas.
const LIGA=(()=>{
 const E=(n,corto,ciudad,c1,c2,mascota,grito,f,nombres)=>({n,corto,ciudad,c1,c2,mascota,grito,f,nombres})
 // Mismo orden que BEISBOL.equipos y que las hojas de arte/f8-liga.mjs.
 const EQUIPOS=[
  E('Chivos de Barquisimeto','Chivos','Barquisimeto','#c8342c','#f4e8c8','Don Barbas, el chivo','¡Na’guará de chivo!',2,['Wuilmer Sivira','Yorbis Peraza','Ramón «Cují» Alvarado','Nelo Querales']),
  E('Picures del Lago','Picures','Maracaibo','#f4a41c','#1c6a5a','Goyito, el picure','¡Qué molleja de picures!',3,['Eudo Urdaneta','Neiro Boscán','Ciro «Relámpago» Ferrer','Ángel Villalobos']),
  E('Gallos de Valencia','Gallos','Valencia','#e8701a','#24306a','Kikirí, el gallo','¡Kikiriquí y pa’ la calle!',1,['Deivis Ojeda','Franklin Tovar','Alexis «Naranjita» Pinto','Maiker Sequera']),
  E('Dantas del Ávila','Dantas','Caracas','#2f5fc0','#f4c430','Doña Tana, la danta','¡Dantas, chamo, dantas!',2,['Jhonder Machado','Kleiber Istúriz','Rafa «Teleférico» Blanco','Yeison Aponte']),
  E('Loros de Coro','Loros','Coro','#2f8a5a','#ffd23a','Pacho, el loro','¡Loro viejo sí aprende!',1,['Euclides Chirinos','Wilfer Lugo','José «Médano» Zárraga','Argenis Colina']),
  E('Pargos de Porlamar','Pargos','Porlamar','#1a90a8','#ff9a7a','Capitán Escama, el pargo','¡Muchacho, qué pargo!',2,['Chuíto Marcano','Luis Vásquez Salazar','Toño «Peñero» Rosas','Cheo Millán']),
  E('Frailejones de Mérida','Frailejones','Mérida','#8a4ab0','#cbd862','Felpudo, el frailejón','¡Arriba los frailejones, mano!',0,['Ramiro Dugarte','Edixon Paredes','Juan «Páramo» Albornoz','Yohan Rangel']),
  E('Corocoras de Barinas','Corocoras','Barinas','#e8406a','#2a1c28','Colorada, la corocora','¡Ah malaya, corocora!',1,['Yorman Camacho','Darwin Laya','Simón «Arpa» Tapia','Cristian Heredia'])
 ]
 const DIAS=15,COSTO=45,SOBRE=12
 const az=(t,n)=>FASE8.azar('liga:'+t,n)
 const J=()=>FASE8.jornada()
 function mio(){
  const q=FASE8.de('liga')
  if(q.inicio<0)q.inicio=J()
  while(J()-q.inicio>=DIAS){q.inicio+=DIAS;q.temp++;q.jugados={}}
  return q
 }
 const dia=()=>J()-mio().inicio

 // ───── Calendario y resultados: misma temporada, mismo marcador, siempre.
 // Siete fechas de todos contra todos (método del círculo).
 const FIXTURE=Array.from({length:7},(_,r)=>{const v=[0,...Array.from({length:7},(_,i)=>1+(i+r)%7)];return [0,1,2,3].map(i=>r%2?[v[7-i],v[i]]:[v[i],v[7-i]])})
 function entrada(t,r,eq,n){const h=az(t+':'+r+':'+eq+':'+n,100),c=73-EQUIPOS[eq].f*3;if(h<c)return 0;const x=(h-c)/(100-c);return x<.58?1:x<.82?2:x<.93?3:4}
 const carreras=(t,r,eq)=>Array.from({length:9},(_,n)=>entrada(t,r,eq,n)).reduce((a,b)=>a+b,0)
 function juego(t,r,a,b){
  const g=mio().jugados[t+':'+r]
  if(t===mio().temp&&g){if(g[0]===a&&g[1]===b)return {a,b,ra:g[2],rb:g[3]};if(g[0]===b&&g[1]===a)return {a,b,ra:g[3],rb:g[2]}}
  let ra=carreras(t,r,a),rb=carreras(t,r,b)
  if(ra===rb){if(az(t+':'+r+':extra'+a+b,2))ra++;else rb++}
  return {a,b,ra,rb}
 }
 const gana=g=>g.ra>g.rb?g.a:g.b
 function tabla(t,hasta=7){
  const f=EQUIPOS.map((_,i)=>({i,g:0,p:0,d:0}))
  for(let r=0;r<Math.min(hasta,7);r++)for(const [a,b] of FIXTURE[r]){const q=juego(t,r,a,b),w=gana(q),l=w===a?b:a,d=Math.abs(q.ra-q.rb);f[w].g++;f[l].p++;f[w].d+=d;f[l].d-=d}
  return f.sort((x,y)=>y.g-x.g||y.d-x.d||x.i-y.i)
 }
 const ganados=(t,[a,b],desde,hasta)=>{let x=0,y=0;for(let r=desde;r<hasta;r++){if(x>1||y>1)break;const w=gana(juego(t,r,a,b));if(w===a)x++;else y++}return [x,y]}
 const semis=t=>{const f=tabla(t).map(x=>x.i);return [[f[0],f[3]],[f[1],f[2]]]}
 const pasa=(t,par,desde)=>{const [x,y]=ganados(t,par,desde,desde+3);return x>y?par[0]:par[1]}
 const laFinal=t=>semis(t).map(p=>pasa(t,p,7))
 const campeon=t=>pasa(t,laFinal(t),10)
 // Los juegos de la fecha r (0-6 temporada, 7-9 semifinales, 10-12 final). Una serie ya ganada no juega más.
 function partidos(t,r){
  if(r<0||r>12)return []
  const pares=r<7?FIXTURE[r]:(r<10?semis(t):[laFinal(t)]).filter(p=>Math.max(...ganados(t,p,r<10?7:10,r))<2)
  return pares.map(([a,b])=>juego(t,r,a,b))
 }
 const fase=r=>r<7?'Fecha '+(r+1)+' de 7':r<10?'Semifinal, juego '+(r-6):r<13?'Gran final, juego '+(r-9):'Descanso entre temporadas'
 const marcador=g=>EQUIPOS[g.a].corto+' '+g.ra+' - '+g.rb+' '+EQUIPOS[g.b].corto

 // ───── El juego en vivo: media entrada por media entrada, contado como fue.
 let vivo=null,ultimo=null
 function hoy(){const q=mio(),d=dia(),ps=partidos(q.temp,d);return ps.find(g=>g.a===q.fav||g.b===q.fav)||ps[0]||null}
 const yaVisto=()=>!!mio().jugados[mio().temp+':'+dia()]
 function empezar(){
  const q=mio()
  if(q.fav<0)return escoger(empezar)
  const g=hoy()
  if(!g)return say('0:Hoy no hay juego: se barre la grada. La pelota vuelve en un par de días.',NARRA(),'Narrador Cheo')
  if(yaVisto())return say('0:El juego de hoy ya se cantó completo. Vuelva otro día y le guardo el puesto.',NARRA(),'Narrador Cheo')
  const a=g.a===q.fav||g.b!==q.fav?g.a:g.b,b=a===g.a?g.b:g.a
  vivo={t:q.temp,r:dia(),a,b,h:0,marc:[0,0],prox:now()+1800,linea:'¡Buenas noches! '+fase(dia())+': '+EQUIPOS[b].corto+' visita a '+EQUIPOS[a].corto+'.',salta:-1,ofrecido:-1,jugando:false,lugar:s.lugar,mio:a===q.fav}
  RONDA.abierto()&&RONDA.salir();avisar('Empieza el juego. Mire la grada; el narrador canta cada entrada.')
 }
 const ORD=['1ro','2do','3ro','4to','5to','6to','7mo','8vo','9no','10mo']
 function cuenta(eq,n,c,quien){
  const e=EQUIPOS[eq],j=e.nombres[az('bat'+eq+n+c,4)],tres=['Tres abanicos y a la grama.','Roletazo, elevado y ponche.','Se quedó el hombre en segunda.'][az('cero'+eq+n,3)]
  const txt=c===0?tres:c===1?j+' empuja una con sencillo.':c===2?'¡Doblete de '+j+'! Dos adentro.':c===3?'¡Jonrón de '+j+' con dos a bordo!':'¡Fiesta de '+e.corto+'! '+c+' carreras.'
  return (n<9?(quien?'Cierre':'Apertura')+' del '+ORD[n]+': ':'')+txt
 }
 // Avanza media entrada. La visita abre; su equipo cierra. En el cierre del 8vo o del 9no, si está apretado, le toca a usted.
 function avanza(){
  const c=vivo;if(!c||c.jugando)return
  const n=c.h>>1,casa=c.h&1,dif=c.marc[1]-c.marc[0]
  if(c.h===17&&dif<0)return cierra()
  if(c.h>=18)return cierra()
  if(casa&&c.mio&&(n===7||n===8)&&c.ofrecido<n&&dif>=-1&&dif<=3){c.ofrecido=n;return turno(n)}
  const eq=casa?c.a:c.b,x=entrada(c.t,c.r,eq,n)
  sumar(x,casa,cuenta(eq,n,x,casa))
 }
 function sumar(x,casa,linea){
  const c=vivo;c.marc[casa?0:1]+=x;c.linea=linea;c.h++;c.prox=now()+3200
  if(x){c.salta=casa?c.a:c.b;c.saltaHasta=now()+2600;sound('win')}
 }
 function turno(n){
  const c=vivo,dif=c.marc[1]-c.marc[0],falta=dif+1
  RONDA.mostrar({titulo:'Le toca a usted',subtitulo:'Cierre del '+ORD[n]+' · '+EQUIPOS[c.a].corto+' '+c.marc[0]+', '+EQUIPOS[c.b].corto+' '+c.marc[1],
   texto:'El mánager lo mira. '+(falta>0?'Con '+falta+(falta===1?' carrera':' carreras')+' pasan adelante.':'Van arriba: a rematar.')+' Son tres outs.',
   pintar:g=>escena(g,c.a,c.b,c.marc),
   acciones:[['¡Dame el bate!',()=>batear(n,falta)],['Que batee '+EQUIPOS[c.a].nombres[0],()=>{RONDA.salir();const x=entrada(c.t,c.r,c.a,n);sumar(x,1,cuenta(c.a,n,x,1))}]],volver:null})
 }
 function batear(n,falta){
  const c=vivo;c.jugando=true;c.entrada=n;RONDA.salir();pide('f8-liga-bateador')
  BEISBOL.abrir({equipo:EQUIPOS[c.a].n,rival:Math.max(1,falta),nivel:1,meta:falta>0?'Haga '+falta+' para pasar adelante':'Remate la ventaja'})
 }
 function llega(r){
  const c=vivo;c.jugando=false
  sumar(r.carreras,1,r.carreras?'¡Usted empujó '+r.carreras+' en el '+ORD[c.entrada]+'! '+EQUIPOS[c.a].grito:'Tres outs y nada. La grada se queda muda en el '+ORD[c.entrada]+'.')
 }
 function cierra(){
  const c=vivo,q=mio()
  if(c.marc[0]===c.marc[1]){const casa=az(c.t+':'+c.r+':extra'+c.a+c.b,2);c.marc[casa?0:1]++}
  const gano=c.marc[0]>c.marc[1],g={a:c.a,b:c.b,ra:c.marc[0],rb:c.marc[1]}
  q.jugados[c.t+':'+c.r]=[c.a,c.b,c.marc[0],c.marc[1]];q.vistos++
  let premio=''
  if(c.mio&&gano){COMERCIO.ganar(s,10);const id=nuevoCromo('victoria'+c.t+c.r);premio=' +10 cacaos y el cromo de '+nombre(id)+'.'}
  if(c.r>=10){const p=laFinal(c.t);if(Math.max(...ganados(c.t,p,10,c.r+1))>=2&&campeon(c.t)===q.fav&&!q.titulos.includes(c.t))q.titulos.push(c.t)}
  ultimo={linea:'Se acabó: '+marcador(g)+'.'+premio,hasta:now()+9000,lugar:s.lugar}
  vivo=null;save();sound(gano?'win':'menu')
  avisar(ultimo.linea)
 }
 function escena(g,a,b,marc){
  const L=FASE8.lapiz
  pide('beisbol-fondo')
  if(ART['beisbol-fondo'])g.drawImage(ART['beisbol-fondo'],0,0,320,208,0,0,640,416)
  else L.caja(g,0,0,640,416,'#171430')
  L.caja(g,148,4,344,78,'#21192b');L.caja(g,152,8,336,70,'#1f4a38')
  ;[a,b].forEach((e,i)=>{escudo(g,e,164,16+i*32,1);L.letra(g,EQUIPOS[e].corto.toUpperCase(),198,36+i*32,{tam:18});L.letra(g,String(marc[i]),474,36+i*32,{tam:22,lado:'right',color:'#ffd86a'})})
 }
 const escudo=(g,e,x,y,k=2)=>FASE8.lapiz.celda(g,'f8-liga-escudos',e,0,24,24,x,y,k)
 const NARRA=()=>'musico'

 // ───── Elegir equipo y ver la tabla.
 function escoger(luego){
  MENU.abrir('¿A quién le va?',EQUIPOS.map((e,i)=>({n:e.n,f:()=>{mio().fav=i;save();sound('win');say('1:¡'+e.corto+'! La mascota es '+e.mascota+'.|0:'+e.grito,NARRA(),'Narrador Cheo');dialogue.luego=luego||null}})))
 }
 function verTabla(){
  const q=mio(),d=dia(),t=q.temp,jug=d+(yaVisto()?1:0),post=jug>=7
  const ayer=partidos(t,Math.min(12,jug-1))
  RONDA.mostrar({titulo:'La pizarra de la liga',subtitulo:'Temporada '+t+' · '+fase(d),
   texto:(ayer.length?'Último: '+ayer.map(marcador).join(' · ')+'. ':'Todavía no se ha jugado. ')+(hoy()&&!yaVisto()?'Hoy: '+EQUIPOS[hoy().a].corto+' contra '+EQUIPOS[hoy().b].corto+'.':'')+(jug>=13?' Campeones: '+EQUIPOS[campeon(t)].n+'.':''),
   pintar:g=>{const L=FASE8.lapiz
    L.caja(g,0,0,640,416,'#714534');L.caja(g,12,12,616,392,'#1f4a38');L.caja(g,12,12,616,4,'#4a8a68')
    L.letra(g,'EQUIPO',70,42,{tam:15,color:'#ffe066'});L.letra(g,'G',300,42,{tam:15,lado:'right',color:'#ffe066'});L.letra(g,'P',336,42,{tam:15,lado:'right',color:'#ffe066'})
    tabla(t,Math.min(7,jug)).forEach((f,i)=>{const y=74+i*40;if(f.i===q.fav)L.caja(g,22,y-24,324,36,'#2f6a4a');escudo(g,f.i,26,y-20,1);L.letra(g,EQUIPOS[f.i].corto,70,y,{tam:17});L.letra(g,String(f.g),300,y,{tam:17,lado:'right'});L.letra(g,String(f.p),336,y,{tam:17,lado:'right'});if(i===3)L.caja(g,22,y+14,324,3,'#ffe066')})
    L.letra(g,'ELIMINATORIAS',370,42,{tam:15,color:'#ffe066'})
    const cruce=(par,desde,x,y)=>{const [a,b]=ganados(t,par,desde,Math.max(desde,Math.min(jug,desde+3)));par.forEach((e,i)=>{L.caja(g,x,y+i*30,220,26,'#10281e');escudo(g,e,x+2,y+1+i*30,1);L.letra(g,EQUIPOS[e].corto,x+32,y+19+i*30,{tam:14});L.letra(g,String(i?b:a),x+208,y+19+i*30,{tam:15,lado:'right',color:'#ffd86a'})})}
    if(post){semis(t).forEach((p,i)=>cruce(p,7,384,62+i*80));if(jug>=10){L.letra(g,'GRAN FINAL',370,250,{tam:15,color:'#ffe066'});cruce(laFinal(t),10,384,266)}}
    else{L.letra(g,'Pasan los cuatro',384,100,{tam:15});L.letra(g,'primeros: 1º-4º',384,124,{tam:15});L.letra(g,'y 2º-3º, al mejor',384,148,{tam:15});L.letra(g,'de tres juegos.',384,172,{tam:15})}},
   acciones:[],volver:null})
 }

 // ───── Uniformes.
 function utilera(){
  const q=mio()
  RONDA.mostrar({titulo:'La utilería',subtitulo:'Camisas y gorras · usted tiene '+s.cacao+' cacaos',
   texto:q.puesto<0?'Escoja camisa. La de su equipo sale más barata.':'Lleva puesta la de '+EQUIPOS[q.puesto].corto+'.',
   pintar:g=>{const L=FASE8.lapiz
    L.caja(g,0,0,640,416,'#8a5a3a');for(let x=0;x<640;x+=40)L.caja(g,x,0,2,416,'#6a4030')
    L.caja(g,0,54,640,6,'#c8ccd8');L.caja(g,0,234,640,6,'#c8ccd8')
    EQUIPOS.forEach((e,i)=>{const x=20+(i%4)*156,y=58+Math.floor(i/4)*180,D=(a,b,w,h,c)=>L.caja(g,x+a,y+b,w,h,c)
     D(60,0,6,14,'#c8ccd8');D(16,10,94,108,'#21192b');D(2,14,20,40,'#21192b');D(104,14,20,40,'#21192b');D(20,14,86,100,e.c1);D(6,18,14,32,e.c1);D(106,18,14,32,e.c1);D(50,14,26,12,e.c2);D(62,26,3,88,e.c2);D(20,104,86,5,e.c2)
     escudo(g,i,x+70,y+36,1);L.letra(g,String(az('num'+i,89)+10),x+30,y+90,{tam:22,color:e.c2})
     L.letra(g,e.corto,x+63,y+136,{tam:14,lado:'center'});L.letra(g,q.uniformes.includes(i)?q.puesto===i?'PUESTA':'suya':precio(i)+' cacaos',x+63,y+156,{tam:13,lado:'center',color:'#ffe066'})})},
   tocar:(x,y)=>camisa(Math.floor(x/160)+(y>236?4:0)),
   acciones:[...EQUIPOS.map((e,i)=>[q.uniformes.includes(i)?'Ponerse '+e.corto:'Comprar '+e.corto+' ('+precio(i)+')',()=>camisa(i),!q.uniformes.includes(i)&&s.cacao<precio(i)]),...q.puesto>=0?[['Quitarse el uniforme',()=>{q.puesto=-1;vestir();save();utilera()}]]:[]],volver:null})
 }
 const precio=i=>i===mio().fav?COSTO-10:COSTO
 function camisa(i){
  const q=mio();if(!EQUIPOS[i])return
  if(!q.uniformes.includes(i)){if(s.cacao<precio(i))return avisar('No le alcanza para esa camisa.');s.cacao-=precio(i);q.uniformes.push(i);sound('win')}
  q.puesto=i;vestir();save();utilera()
 }
 // La camisa y la gorra se cosen en la hoja del líder: así vale para caminar, correr, la silueta tras los árboles y las escenas.
 const cosidas={}
 function vestir(){
  const q=FASE8.de('liga');BEISBOL.uniforme=q.puesto>=0?q.puesto:null
  if(q.puesto>=0)pide('f8-liga-bateador')
  for(const h of ['anda-yaco','anda-ayari','pasos-yaco','pasos-ayari']){
   const c=cosidas[h],hay=ART[h]&&(FASE8.debajo.get(ART[h])||ART[h]),quiere=q.puesto>=0&&h.endsWith(s.lider)?q.puesto:-1
   if(quiere<0){if(c&&hay===c.lista)ART[h]=c.base;continue}
   const base=c&&hay===c.lista?c.base:hay
   if(!base||c&&hay===c.lista&&c.equipo===quiere)continue
   const camisa=ART['f8-liga-uni-'+h]
   if(!camisa){pide('f8-liga-uni-'+h);continue}
   const lista=document.createElement('canvas');lista.width=base.width;lista.height=base.height
   const g=lista.getContext('2d');g.drawImage(base,0,0);g.drawImage(camisa,0,quiere*base.height,base.width,base.height,0,0,base.width,base.height)
   cosidas[h]={base,lista,equipo:quiere};ART[h]=lista
  }
 }

 // ───── Cromos.
 const nombre=id=>EQUIPOS[id>>2].nombres[id&3]
 const datos=id=>id%4===2?'Lanzador · efectividad '+(2+az('ef'+id,30)/10).toFixed(2)+' · '+(40+az('k'+id,90))+' ponches':['Primera base','Jardinero','','Campocorto','Receptor'][id%4===0?0:id%4===1?1:az('pos'+id,2)+3]+' · .'+(225+az('av'+id,120))+' · '+(2+az('hr'+id,24))+' jonrones'
 function nuevoCromo(semilla){
  const q=mio(),n=q.sobres++
  // La primera carta de cada equipo es la estrella: sale menos.
  let id=az('cromo'+semilla+n,32);if(id%4===0&&az('raro'+semilla+n,3))id+=1+az('otro'+semilla+n,3)
  q.album[id]=(q.album[id]||0)+1;return id
 }
 const repetidos=()=>Object.keys(mio().album).map(Number).filter(id=>mio().album[id]>1)
 const tengo=()=>Object.keys(mio().album).filter(id=>mio().album[id]>0).length
 function carta(g,id,x,y,hay=true){
  const L=FASE8.lapiz,e=EQUIPOS[id>>2]
  L.caja(g,x,y,152,226,'#21192b');L.caja(g,x+3,y+3,146,220,hay?id%4===0?'#ffd23a':'#f4e8c8':'#4a4458')
  L.caja(g,x+4,y+22,144,168,e.c1)
  if(hay)L.celda(g,'f8-liga-cromos',id&3,id>>2,48,56,x+4,y+22,3)
  else L.letra(g,'?',x+76,y+130,{tam:64,lado:'center'})
  L.letra(g,e.corto.toUpperCase(),x+76,y+18,{tam:13,lado:'center'})
  L.letra(g,hay?nombre(id):'Falta',x+76,y+205,{tam:11,max:142,lado:'center'})
  if(hay)L.letra(g,id%4===2?'EF '+(2+az('ef'+id,30)/10).toFixed(2):'.'+(225+az('av'+id,120))+' · '+(2+az('hr'+id,24))+' HR',x+76,y+219,{tam:11,max:142,lado:'center',color:'#ffe066'})
  escudo(g,id>>2,x+122,y+164,1)
 }
 function album(pag=Math.max(0,mio().fav),elegido=-1){
  pide('f8-liga-cromos','f8-liga-escudos')
  const q=mio(),ids=[0,1,2,3].map(n=>pag*4+n)
  RONDA.mostrar({titulo:'Álbum de la liga',subtitulo:EQUIPOS[pag].n+' · tiene '+tengo()+' de 32',
   texto:elegido>=0&&q.album[elegido]?nombre(elegido)+'. '+datos(elegido)+'. Tiene '+q.album[elegido]+'.':'Toque un cromo para leerlo. Los repetidos se cambian con los chamos.',
   pintar:g=>{FASE8.lapiz.caja(g,0,0,640,416,'#2b4a38');for(let y=0;y<416;y+=32)FASE8.lapiz.caja(g,0,y,640,2,'#244030')
    ids.forEach((id,i)=>{carta(g,id,8+i*158,80,!!q.album[id]);if(q.album[id]>1)FASE8.lapiz.letra(g,'x'+q.album[id],148+i*158,102,{tam:15,lado:'right'})})
    FASE8.lapiz.letra(g,EQUIPOS[pag].mascota,320,48,{tam:17,lado:'center'});escudo(g,pag,30,20,2);escudo(g,pag,562,20,2)},
   tocar:x=>album(pag,ids[Math.max(0,Math.min(3,Math.floor((x-8)/158)))]),
   tecla:k=>{if(k==='arrowleft'||k==='arrowright'){album((pag+(k==='arrowright'?1:7))%8);return true}return false},
   acciones:[['◀ Equipo',()=>album((pag+7)%8)],['Equipo ▶',()=>album((pag+1)%8)],...ids.filter(id=>q.album[id]).map(id=>['Leer '+nombre(id),()=>album(pag,id)])],volver:null})
 }
 function sobre(){
  if(s.cacao<SOBRE)return avisar('El sobre cuesta '+SOBRE+' cacaos.')
  s.cacao-=SOBRE;pide('f8-liga-cromos','f8-liga-escudos')
  const salen=[0,1,2].map(()=>nuevoCromo('sobre'));save();sound('win')
  RONDA.mostrar({titulo:'Tres cromos nuevos',subtitulo:'Sobre de la liga',texto:salen.map(id=>nombre(id)+(mio().album[id]>1?' (repetido)':' ¡nuevo!')).join(' · '),
   pintar:g=>{FASE8.lapiz.caja(g,0,0,640,416,'#43334c');salen.forEach((id,i)=>carta(g,id,42+i*202,96))},
   acciones:[['Otro sobre ('+SOBRE+')',sobre,s.cacao<SOBRE],['Ver el álbum',()=>album(salen[0]>>2)]],volver:null})
 }
 // Cambio de repetidos: cada chamo ofrece uno que a usted le falta, por el repetido que usted quiera. Dos por día.
 function cambiar(quien,titulo){
  pide('f8-liga-cromos','f8-liga-escudos')
  const q=mio(),c=q.trueques[quien]||(q.trueques[quien]={j:-1,n:0})
  if(c.j!==J()){c.j=J();c.n=0}
  const faltan=Array.from({length:32},(_,i)=>i).filter(i=>!q.album[i]),dup=repetidos()
  if(!faltan.length)return say('1:¡Álbum lleno! Usted es una leyenda. Fírmeme este, porfa.','nino',titulo)
  if(c.n>=2)return say('0:Por hoy no cambio más, que mi mamá me cuenta los cromos. Vuelva otro día.','nino',titulo)
  const ofrece=faltan[az('oferta'+quien+J()+c.n,faltan.length)]
  RONDA.mostrar({titulo,subtitulo:'Cambio de repetidos',texto:dup.length?'«Tengo a '+nombre(ofrece)+'. ¿Cuál me da?»':'«Tengo a '+nombre(ofrece)+', pero usted no trae repetidos. Compre sobres y vuelva.»',
   pintar:g=>{FASE8.lapiz.caja(g,0,0,640,416,'#c09558');carta(g,ofrece,244,96);FASE8.lapiz.letra(g,'SE CAMBIA',320,60,{tam:24,lado:'center'})},
   acciones:dup.slice(0,6).map(id=>['Dar a '+nombre(id),()=>{q.album[id]--;q.album[ofrece]=1;c.n++;save();sound('win');avisar('Cambio hecho: '+nombre(ofrece)+' va para su álbum.');cambiar(quien,titulo)}]),volver:null})
 }

 // ───── La gente del estadio y los chamos que cambian.
 const estadio=l=>/^int-estadio/.test(l.id)
 const menu=(t,l)=>MENU.abrir(t,[...l,{n:'Nada más',f:()=>{}}])
 function cheo(){
  if(vivo)return menu('Narrador Cheo',[{n:'¡Que siga el juego!',f:avanza},{n:'Me voy antes del final',f:()=>{vivo=null}}])
  menu('Narrador Cheo',[{n:'Ver el juego de hoy',f:empezar},{n:'Cómo va la liga',f:verTabla},{n:mio().fav<0?'Escoger mi equipo':'Cambiar de equipo',f:()=>escoger()}])
 }
 const gente=[
  {k:'cheo',en:estadio,fijo:()=>[11,15],id:'musico',nombre:'Narrador Cheo',dice:()=>vivo?'1:¡Siéntese, que esto está que arde! '+vivo.linea.slice(0,40):mio().fav<0?'1:¡Bienvenido a la pelota! Aquí se grita por alguien. ¿A quién le va usted?':yaVisto()?'0:Hoy ya se cantó el juego. Mañana hay más, con el favor de Dios.':'1:¡Se va a jugar! '+fase(dia())+'. Póngase cómodo que yo narro.',abre:cheo,pide:()=>!vivo&&!yaVisto()&&!!hoy()},
  {k:'lupe',en:estadio,fijo:()=>[13,15],id:'abuela',nombre:'Comentarista Lupe',dice:()=>{const t=tabla(mio().temp,Math.min(7,dia()))[0];return dia()?'0:Puntean '+EQUIPOS[t.i].corto+', con '+t.g+' ganados.|1:Yo no digo nada, pero mire quién viene calentando.':'0:Arranca la temporada: ocho equipos y un solo campeón.|1:Yo llevo cuarenta años comentando y nunca acierto.'},abre:verTabla},
  {k:'utilera',en:estadio,fijo:()=>[23,19],id:'artesana',nombre:'Utilera Migdalia',dice:'1:Camisas, gorras y cromos, mi amor. Aquí todo el mundo sale con su color.',abre:()=>menu('Utilera Migdalia',[{n:'Ver los uniformes',f:utilera},{n:'Un sobre de cromos ('+SOBRE+' cacaos)',f:sobre},{n:'Mi álbum',f:()=>album()}])},
  {k:'cromero',en:estadio,fijo:()=>[7,22],id:'nino',nombre:'Chamo Yoendry',dice:'1:¡Cambio repetidos! Tengo hasta los que no salen.',abre:()=>cambiar('yoendry','Chamo Yoendry'),pide:()=>repetidos().length>0},
  {k:'cromera',en:l=>l.id==='maracaibo',cerca:l=>[l.entrada.x+10,l.entrada.y+10],id:'nina',nombre:'Maryori',dice:'1:¡Vos tenéis repetidos? Cambiame, que me faltan tres picures.',abre:()=>cambiar('maryori','Maryori'),pide:()=>repetidos().length>0}
 ]
 const objetos=[
  {k:'pizarra',hoja:'sitios',en:estadio,fijo:()=>[15,19],ancho:0,n:()=>'La pizarra de la liga',usar:verTabla,
   dibuja(X,Y){box(X-22,Y-40,44,30,'#21192b');box(X-20,Y-38,40,26,'#1f4a38');for(let i=0;i<4;i++){box(X-16,Y-34+i*6,20,2,'#e8e4f0');box(X+10,Y-34+i*6,6,2,'#ffd86a')}box(X-18,Y-10,3,12,'#714534');box(X+15,Y-10,3,12,'#714534')}}
 ]

 // ───── Vendedores que pasan.
 const VENDE=[{id:'cocinera',pregon:'¡Tequeños, tequeños calientes!',item:'tequenos',precio:14,fila:19,v:2400},{id:'chivero',pregon:'¡Papelón con limón, bien frío!',item:'papelon',precio:8,fila:15,v:3100}]
 function puesto(v,i){const u=((now()/v.v+i*9)%48),x=u<24?u:48-u;return {x:4+x,dir:u<24?2:1}}
 function comprar(v){
  if(s.cacao<v.precio)return avisar('Cuesta '+v.precio+' cacaos.')
  if(!COMERCIO.dar(s,v.item))return avisar('No le cabe más en el morral.')
  s.cacao-=v.precio;save();sound('menu');avisar(COMERCIO.OBJETOS[v.item].n+' al morral.')
 }
 const cosas=l=>estadio(l)?VENDE.map((v,i)=>({tipo:'sitio',x:Math.round(puesto(v,i).x),y:v.fila,n:'Comprar: '+v.pregon.replace(/[¡!]/g,'').split(',')[0]+' ('+v.precio+')',o:{usar:()=>comprar(v)},lejos:1})):[]
 const bandos=()=>vivo?[vivo.a,vivo.b]:(()=>{const g=hoy();return g?[g.a,g.b]:[3,1]})()

 function figuras(l){
  const r=[]
  if(!estadio(l))return r
  const [a,b]=bandos(),salta=e=>vivo&&vivo.salta===e&&now()<vivo.saltaHasta&&!motion.matches?Math.abs(Math.sin(now()/90))*7|0:0
  pide('f8-liga-escudos','f8-liga-fan-nino','f8-liga-fan-patineta')
  // Dos bandos en las tribunas: los de casa a la izquierda, la visita a la derecha, cada uno con su camisa y su bandera.
  ;[[a,[4,6,7,13]],[b,[21,23,28,29]]].forEach(([e,xs],lado)=>xs.forEach((tx,i)=>{
   const X=tx*T+16,Y=17*T+22+(i%2)*20,hoja='f8-liga-fan-'+(i%2?'patineta':'nino')
   if(!seVe(X,Y,96))return
   const pinta=()=>{const y=Y-salta(e),h=ART[hoja],alto=h?h.height/8:0
    if(h){oval(ctx,X,Y,10,4,'#21192b55');spr(ctx,h,salta(e)?32:0,e*alto+3*40,32,40,X-16,y-38)}
    if(i===1||i===2){const w=motion.matches?0:Math.round(Math.sin(now()/220+i+lado*2)*3);box(X+9,y-58,2,34,'#c8c4d8');box(X+11,y-58+w,24,8,EQUIPOS[e].c1);box(X+11,y-50+w,24,7,EQUIPOS[e].c2)}}
   r.push({x:X,y:Y,figura:pinta,dibuja:pinta})
  }))
  VENDE.forEach((v,i)=>{
   const p=puesto(v,i),X=p.x*T+16,Y=pies(v.fila)
   if(!seVe(X,Y,96))return
   pide('anda-'+v.id)
   const pinta=()=>{person(v.id,X,Y,p.dir,motion.matches?0:[1,2,3,2][Math.floor(now()/150)%4],true);box(X-11,Y-22,22,8,'#21192b');box(X-9,Y-20,18,5,'#c8ccd8');for(let k=0;k<4;k++)box(X-8+k*5,Y-24,3,5,i?'#c8a060':'#e8a83c')
    if((now()/1000+i*4)%9<3)globo(X,Y-48,v.pregon)}
   r.push({x:X,y:Y,figura:pinta,dibuja:pinta})
  })
  return r
 }
 // izq = borde izquierdo de lo que se ve: cam.x sobre el mapa, 0 en la capa de pantalla.
 function globo(x,y,t,izq=cam.x){
  const w=Math.min(300,t.length*7.4+14),X=Math.round(Math.max(izq+w/2+4,Math.min(izq+636-w/2,x)))
  box(X-w/2-2,y-16,w+4,22,'#21192b');box(X-w/2,y-14,w,18,'#fff6e8');box(x-3,y+6,6,5,'#21192b')
  ctx.font='bold 11px "Lucida Console",monospace';ctx.textAlign='center';ctx.fillStyle='#21192b';ctx.fillText(t,X,y-1,w-8)
 }

 // ───── La gente en la calle comenta la jornada.
 const HABLA={maracaibo:['¡Primo! ¿Vos visteis el juego de los ','¡Qué molleja! ¿Vos visteis a los '],cabimas:['¿Vos visteis a los ','¡Qué molleja con los '],caracas:['Chamo, ¿viste a los ','Burda de juego el de los '],barquisimeto:['¡Na’guará! ¿Supo de los ','¡Ah mundo! Los '],carora:['¡Na’guará! ¿Supo de los ','¡Ah mundo! Los '],quibor:['¡Na’guará con los ','Vaya pues, los '],andes:['¿Usted vio a los ','Mano, qué juego el de los '],bocono:['¿Usted vio a los ','Mano, qué juego el de los '],porlamar:['Mijo, ¿viste a los ','¡Muchacho ’er cará! Los '],elorza:['Camarita, ¿supo de los ','¡Ah malaya! Los '],barinas:['Cuñao, ¿supo de los ','¡Ah malaya! Los ']}
 const ESPERA={maracaibo:['¡Primo, ya viene la pelota! ¿Vos compraste la entrada?','¡Qué molleja de temporada nos viene!'],cabimas:['¿Vos vais a ir al estadio o la oís por radio?','¡Primo, ya huele a pelota!'],
  caracas:['Chamo, ya arranca la pelota.','Este año sí, pana. Lo digo todos los años.'],barquisimeto:['¡Na’guará, ya viene la temporada!','Vaya pues, a desempolvar la gorra.'],andes:['Mano, ya casi empieza la pelota.','¿Usted a quién le va este año?'],
  porlamar:['¡Mijo, ya viene la pelota!','Muchacho, guárdame puesto en la grada.'],elorza:['Camarita, en el hato hay radio pa’ la pelota.','¡Ah malaya un juego esta noche!'],
  otros:['Ya arranca la pelota. ¡Esta temporada sí!','¿Y usted a quién le va?','Mañana salen los cromos nuevos.','Dicen que este año hay zurdo bueno.']}
 function comentario(){
  const q=mio(),d=dia(),ayer=partidos(q.temp,Math.min(12,d-1))
  // Antes del primer juego cada región espera la temporada a su manera.
  if(!ayer.length){const f=ESPERA[aqui()]||ESPERA.otros;return f[az('espera'+Math.floor(now()/20000),f.length)]}
  const g=ayer[az('calle'+Math.floor(now()/20000),ayer.length)],w=gana(g),l=w===g.a?g.b:g.a,f=HABLA[aqui()]||['¿Vio a los ','Qué juego el de los ']
  return az('frase'+Math.floor(now()/20000),2)?f[0]+EQUIPOS[w].corto+'? '+Math.max(g.ra,g.rb)+' a '+Math.min(g.ra,g.rb)+'.':f[1]+EQUIPOS[l].corto+'. Perdieron con '+EQUIPOS[w].corto+'.'
 }
 let charla=null,proxima=0,donde=''
 // Con un juego de la plaza corriendo, nadie interrumpe.
 const jugando=()=>typeof INFANCIA!=='undefined'&&!!INFANCIA.carrera()
 function vivir(){
  if(vivo){
   if(s.lugar!==vivo.lugar){vivo=null;avisar('Se fue del estadio. El juego siguió sin usted.')}
   else if(vivo.jugando){if(!BEISBOL.abierto){vivo.jugando=false;vivo.ofrecido--}}
   else if(!dialogue&&!RONDA.abierto()&&!MENU.abierto&&now()>=vivo.prox)avanza()
  }
  vestir()
  // Al llegar a un pueblo, alguien suelta el comentario al ratico.
  if(donde!==s.lugar){donde=s.lugar;proxima=now()+1200}
  if(now()<proxima||dialogue||vivo||jugando()||!['ciudad','metropoli','pueblo'].includes(plano().tipo))return
  proxima=now()+24000
  const v=vecinos.find(v=>Math.abs(v.x-s.x)+Math.abs(v.y-s.y)<=7&&!v.g.reto)
  if(v)charla={v,t:comentario(),lugar:s.lugar,hasta:now()+5500};else proxima=now()+3000
 }
 function encima(l){
  if(charla&&charla.lugar===l.id&&now()<charla.hasta&&!dialogue&&!jugando()&&!near())globo(charla.v.x*T+16-cam.x,pies(charla.v.y)-46-cam.y,charla.t,0)
  if(!estadio(l))return
  const L=FASE8.lapiz,x=320,y=352
  if(vivo){
   box(x-250,y,500,54,'#21192be8');pide('f8-liga-escudos')
   escudo(ctx,vivo.a,x-244,y+3,1);escudo(ctx,vivo.b,x+220,y+3,1)
   L.letra(ctx,EQUIPOS[vivo.a].corto+' '+vivo.marc[0]+'   '+vivo.marc[1]+' '+EQUIPOS[vivo.b].corto,x,y+19,{tam:17,lado:'center',color:'#ffd86a'})
   L.letra(ctx,vivo.linea,x,y+43,{tam:13,max:486,lado:'center'})
  }else if(ultimo&&ultimo.lugar===l.id&&now()<ultimo.hasta){box(x-260,y,520,28,'#21192be8');L.letra(ctx,ultimo.linea,x,y+19,{tam:13,max:506,lado:'center'})}
 }
 const noticias=()=>{const q=mio(),d=dia(),ayer=partidos(q.temp,Math.min(12,d-1));if(!ayer.length)return ['Pelota: ocho equipos estrenan temporada.'];const g=ayer[0];return [d>=13?'Pelota: '+EQUIPOS[campeon(q.temp)].n+', campeones de la temporada.':'Pelota, '+fase(Math.min(12,d-1)).toLowerCase()+': '+marcador(g)+'.']}
 const diario=()=>{const q=mio();return q.fav>=0?[{n:'La temporada de pelota',cara:'beisbolista',si:()=>true,dice:()=>'Le van a '+EQUIPOS[q.fav].n+'. Juegos vistos: '+q.vistos+'. Cromos: '+tengo()+' de 32.'}]:[]}
 const final=()=>{const q=mio();return q.titulos.length?[{orden:9,quien:'La grada de '+EQUIPOS[q.fav].corto,texto:'Fueron campeones con usted en la grada, y Cheo todavía narra esa noche cuando hay poca gente.',lugar:'int-estadio',x:12,y:15,gente:['musico','abuela','nino','artesana'],hora:13,baila:true}]:[]}

 const antes=BEISBOL.alTerminar
 BEISBOL.alTerminar=r=>{antes?.(r);if(vivo?.jugando)llega(r)}

 FASE8.modulo({id:'liga',nuevo:()=>({temp:1,inicio:-1,fav:-1,jugados:{},uniformes:[],puesto:-1,album:{},sobres:0,trueques:{},vistos:0,titulos:[]}),
  gente,objetos,cosas,figuras,encima,vivir,noticias,diario,final})
 return {EQUIPOS,DIAS,tabla,partidos,semis,laFinal,campeon,juego,hoy,empezar,avanza,escoger,verTabla,utilera,camisa,sobre,album,cambiar,nuevoCromo,repetidos,comentario,vivo:()=>vivo,charlando:()=>charla,estado:mio}
})()
