'use strict'
// La senda: una sola pantalla para saber quién viaja, qué sabe hacer cada quien, qué lleva puesto, qué falta y cuánto país queda por ver.
// Panel sobre el lienzo, como el cuaderno. Las zonas que se dibujan son las mismas que se tocan y por las que pasa el teclado.
const SENDA=(()=>{
 const PESTANAS=['Grupo','Oficio','Armas','Misiones','Mundo'],TONOS=['#ffda80','#e1caff','#ff9956','#92efda','#78daff']
 const REGIONES={llanos:['Los Llanos','#ffcb62'],costa:['La Costa','#6cd0ff'],andes:['Los Andes','#c9b6ff'],lago:['El Lago','#89f4dd'],coro:['El Semiárido','#ffb27a'],amazonas:['La Selva','#8fd66a'],gransabana:['La Gran Sabana','#ff9fb0']}
 const regionDe=l=>l.paisaje==='maracaibo'?'lago':REGIONES[l.paisaje]?l.paisaje:null
 let abierto=false,tab=0,foco='t0',zonas=[],quien6=0,hab=0,mis=0,region='llanos',desde=0,aviso='',pagina=0
 // ---- Piezas de dibujo.
 const letra=(t,x,y,ancho,o={})=>{const k=Math.min(o.escala||2,Math.max(1,ancho/(String(t).length*6)));pixelText(t,x,y,{...o,escala:k});return k}
 function placa(x,y,w,h,c,viva=false){
  const q=Math.min(8,Math.floor(h/6)*2)
  box(x+q,y,w-q,q,viva?mezclar(c,'#1d1433',.6):'#2a1f45');box(x,y+q,w,h-q*2,viva?mezclar(c,'#1d1433',.68):'#251b3e');box(x,y+h-q,w-q,q,viva?mezclar(c,'#1d1433',.74):'#20173a')
  box(x+q,y,w-q,2,viva?c:mezclar(c,'#1d1433',.45));box(x,y+h-2,w-q,2,viva?c:'#44345e')
  for(let k=0;k<q;k+=2){box(x+q-k-2,y+k,2,2,viva?c:'#5a4676');box(x+w-k-2,y+h-q+k,2,2,viva?c:'#44345e')}
 }
 // Cada zona se dibuja sabiendo si tiene el foco; «dice» es lo que se lee abajo y lo que oye quien no ve la pantalla.
 function zona(id,x,y,w,h,f,dice='',arriba=0){zonas.push({id,x,y,w,h,f,dice,arriba});return foco===id}
 function anillo(x,y,w,h,c=cream){const g=motion.matches?0:Math.round(Math.sin(now()/180));for(const [a,b,u,v] of [[x-3-g,y-3-g,14,2],[x-3-g,y-3-g,2,14],[x+w-11+g,y+h+1+g,14,2],[x+w+1+g,y+h-11+g,2,14],[x+w-11+g,y-3-g,14,2],[x+w+1+g,y-3-g,2,14],[x-3-g,y+h+1+g,14,2],[x-3-g,y+h-11+g,2,14]])box(a,b,u,v,c)}
 function barra(x,y,w,u,c,h=8){box(x,y,w,h,'#0e0918');box(x+2,y+2,w-4,h-4,'#3a2c50');box(x+2,y+2,Math.round((w-4)*Math.max(0,Math.min(1,u))),h-4,c);box(x+2,y+2,Math.round((w-4)*Math.max(0,Math.min(1,u))),2,'#ffffff40')}
 const parrafo=(t,x,y,ancho,o={})=>{const k=o.escala||(narrow()?2.5:2),l=renglones(t,Math.floor(ancho/(6*k)));l.forEach((r,i)=>pixelText(r,x,y+i*Math.round(k*9.5),{...o,escala:k}));return y+l.length*Math.round(k*9.5)}
 const cosa=(id,x,y)=>{const im=ART.objetos,n=COMERCIO.OBJETOS[id]?.icono;if(im&&n!==undefined)ctx.drawImage(im,n%8*32,Math.floor(n/8)*32,32,32,x,y,32,32)}
 const boton=(id,t,x,y,w,h,f,dice,c=gold,puesto=false)=>{const on=zona(id,x,y,w,h,f,dice);placa(x,y,w,h,c,on||puesto);letra(t,x+w/2,y+h/2+8,w-20,{align:'center',color:on||puesto?'#ffffff':cream,escala:narrow()?2.5:2});if(on)anillo(x,y,w,h)}
 function busto(i,r,x,y,w,h,apagado=false){
  const id=heroe(i),im=arte('busto-'+id),o=oficioDe(s.heroes[i]),c=o.c
  for(let k=0;k<h;k+=4)box(x,y+k,w,4,mezclar(mezclar(c,'#1a1230',.35),'#1a1230',.25+.7*k/h))
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()
  for(let k=-2;k<9;k++){ctx.globalAlpha=.12;for(let q=0;q<h;q+=4)box(x+k*34+(h-q)/3,y+q,14,4,'#ffffff')}ctx.globalAlpha=1
  if(im){ctx.imageSmoothingEnabled=false;ctx.drawImage(apagado?silueta(im,'#0f0a1e'):im,(r-1)*160,0,160,160,x+Math.round((w-160)/2),y+h-160,160,160)}
  ctx.restore()
 }
 const estrellas=(n,x,y,c)=>{for(let i=0;i<3;i++){const X=x+i*18;for(const [a,b,w,h] of [[6,0,4,4],[4,4,8,3],[0,5,16,3],[3,8,10,3],[2,11,4,3],[10,11,4,3]])box(X+a,y+b,w,h,i<n?c:'#43345f')}}
 const llamado=i=>AVENTURAS.MISIONES.find(m=>m.une===i)
 // ---- Grupo.
 function grupo(){
  const g=[...s.activos.map(i=>({h:i})),...s.team.map((m,i)=>({c:i,m}))]
  for(let i=0;i<PUESTOS;i++){
   const q=g[i],x=8+i*157,y=58,w=153,h=188,m=q&&(q.m||s.heroes[q.h]),o=m&&oficioDe(m),c=o?.c||(m?colors[m.t]:'#6c5a80')
   if(!q){const on=zona('p'+i,x,y,w,h,()=>{aviso='Elija abajo quién ocupa este puesto.'},'Puesto libre. Elija abajo a quién llevar.');placa(x,y,w,h,'#6c5a80',on);pixelText('Puesto libre',x+w/2,y+h/2,{align:'center',color:'#a08fbd'});if(on)anillo(x,y,w,h);continue}
   const on=zona('p'+i,x,y,w,h,()=>{
    if(q.h===0){aviso=guerra(m)+' encabeza el viaje: no puede quedarse.';return}
    if(q.h!==undefined)dejar(q.h);else s.reserve.push(s.team.splice(q.c,1)[0])
    aviso=guerra(m)+' espera por ahora.';sound('menu')
   },guerra(m)+'. '+(o?oficioNombre(m)+', '+o.rol:types[m.t])+', nivel '+m.lv+'. '+(q.h===0?'Encabeza el viaje.':'Toque para que espere.'))
   placa(x,y,w,h,c,true)
   if(q.h!==undefined)busto(q.h,m.rango,x+4,y+6,w-8,122)
   else{for(let k=0;k<122;k+=4)box(x+4,y+6+k,w-8,4,mezclar(mezclar(c,'#1a1230',.35),'#1a1230',k/122));const im=arte('aliado-'+especie(m));if(im)spr(ctx,im,cuadro(260)*96,0,96,96,x+w/2-54,y+28,1);else mancha(ctx,m,x+w/2,y+90,30)}
   box(x+2,y+126,w-4,2,c);letra(guerra(m),x+8,y+145,w-16,{escala:2,color:c,sombra:true})
   letra(o?o.rol.replace('Daño a distancia','Distancia'):types[m.t],x+8,y+163,w-72,{escala:2,color:'#d8c8e6'});pixelText('Nv.'+m.lv,x+w-8,y+163,{align:'right',color:cream})
   barraVida(x+8,y+169,w-16,10,m);if(on)anillo(x,y,w,h)
  }
  const espera=[...s.heroes.map((m,i)=>({h:i,m})).filter(q=>!s.activos.includes(q.h)),...s.reserve.map((m,i)=>({c:i,m}))],por=9,paginas=Math.max(1,Math.ceil(espera.length/por));pagina=Math.min(pagina,paginas-1)
  pixelText('Esperan',10,272,{color:gold});if(paginas>1)pixelText((pagina+1)+' de '+paginas,108,272,{color:'#a08fbd'})
  espera.slice(pagina*por,pagina*por+por).forEach((q,i)=>{
   const x=8+i*62,y=280,m=q.m,falta=q.h!==undefined&&!m.unido,o=oficioDe(m),c=falta?'#6c5a80':o?.c||colors[m.t]
   const on=zona('e'+i,x,y,56,56,()=>{
    if(falta){aviso=llamado(q.h).de[1]+' se une en '+LUGARES[llamado(q.h).de[0]].nombre+'.';return}
    if(q.h===undefined&&soloSeis()){aviso='En «Solo los Seis» las criaturas descansan.';return}
    if(q.h!==undefined)llevar(q.h);else{s.reserve.splice(s.reserve.indexOf(m),1);join(m)}
    aviso='¡'+guerra(m)+' va con ustedes!';sound('magia')
   },falta?'Todavía no viaja con ustedes: búsquele en '+LUGARES[llamado(q.h).de[0]].nombre:guerra(m)+', '+(o?o.rol:types[m.t])+', nivel '+m.lv+'. Toque para llevar.')
   placa(x,y,56,56,c,on)
   if(falta){const im=arte('ficha-'+heroe(q.h));if(im)ctx.drawImage(silueta(im,'#120c24'),0,0,48,48,x+4,y+4,48,48);pixelText('?',x+28,y+38,{align:'center',escala:3,color:'#8d7fb0'})}
   else caraChica(m,x+4,y+4,48,now())
   if(on)anillo(x,y,56,56)
  })
  if(paginas>1)boton('pag','▶',578,280,54,56,()=>{pagina=(pagina+1)%paginas},'Ver más')
  const libre=!soloSeis()
  boton('m1','Con criaturas',8,346,narrow()?250:206,38,()=>{ponerModo('criaturas');aviso='Las criaturas pueden viajar y pelear a su lado.';sound('menu')},'Con criaturas: enlace, críe y lleve criaturas en el grupo.','#8fd66a',libre)
  boton('m2','Solo los Seis',narrow()?266:222,346,narrow()?250:206,38,()=>{ponerModo('seis');aviso='Solo pelean los Seis. A las criaturas se las calma y vuelven al monte.';sound('menu')},'Solo los Seis: nada de capturas. Pelean las personas, y a las criaturas se las calma.','#ff9956',!libre)
 }
 // ---- Oficio.
 function chapas(){
  for(let i=0;i<6;i++){
   const m=s.heroes[i],x=8+i*38,y=58,on=zona('h'+i,x,y,34,34,()=>{quien6=i;hab=0;desde=0;sound('menu')},m.unido?guerra(m)+', '+oficioNombre(m):'Alguien que aún no conocen',1),yo=quien6===i
   box(x,y,34,34,yo?oficioDe(m).c:'#44345e')
   if(m.unido)caraChica({...m,hp:m.max},x+2,y+2,30,now(),i);else box(x+2,y+2,30,30,'#191130'),pixelText('?',x+17,y+25,{align:'center',color:'#8d7fb0'})
   if(on)anillo(x,y,34,34)
  }
 }
 function oficio(){
  chapas();const i=quien6,m=s.heroes[i],o=oficioDe(m),c=o.c,falta=!m.unido
  placa(8,98,224,288,c,true);busto(i,m.rango,12,104,216,150,falta);box(10,254,218,2,c)
  if(falta){letra('¿Quién será?',18,280,200,{escala:3,color:c});parrafo('Dicen que anda por '+LUGARES[llamado(i).de[0]].nombre+'.',18,306,204,{color:'#d8c8e6'});pixelText(o.rol,18,370,{color:c});return}
  letra(guerra(m),18,280,200,{escala:3,color:c,sombra:true});letra(i?m.n+' · '+rangoDe(m):rangoDe(m),18,300,204,{color:cream});estrellas(m.rango,18,308,c);letra(o.rol,80,322,146,{color:'#d8c8e6'})
  pixelText('Nv. '+m.lv,18,344);barra(84,336,138,m.lv>=NIVEL?1:m.xp/faltaPara(m),'#92efda',12)
  const z=cifras(m);[['Fue',z.fuerza],['Pod',z.poder],['Def',z.defensa],['Rap',z.rapidez]].forEach(([n,v],k)=>{const x=18+k*53;pixelText(n,x,362,{color:'#a08fbd',escala:1.5});pixelText(Math.round(v),x,381,{color:cream})})
  // Condición y habilidades.
  placa(240,58,392,54,c);letra(o.condicion.n,252,75,370,{color:c});parrafo(o.condicion.dice,252,92,374,{escala:1.5,color:'#e6d6f0'})
  o.habilidades.forEach((h,k)=>{
   const y=118+k*30,sabe=(h.rango||1)<=m.rango,on=zona('a'+k,240,y,392,27,()=>{hab=k;aviso=h.n+': '+h.dice},(sabe?'':'Se aprende en el rango '+h.rango+'. ')+h.n+': '+h.dice)
   if(on)hab=k
   placa(240,y,392,27,sabe?c:'#5a4676',on);if(ART.iconos&&h.t!==undefined)spr(ctx,ART.iconos,h.t*16,0,16,16,252,y+6);else{box(256,y+11,8,4,c);box(258,y+9,4,8,c)}
   letra(h.n,278,y+20,256,{color:sabe?cream:'#8d7fb0'});pixelText(sabe?h.c+' '+o.recurso:'Rango '+h.rango,620,y+20,{align:'right',color:sabe?c:'#8d7fb0',escala:1.5})
   if(on)anillo(240,y,392,27)
  })
  const p=pruebaDe(m);placa(240,272,392,114,gold)
  if(!p){letra('Rango máximo: '+rangoDe(m),254,298,360,{color:gold});parrafo('Ya no hay quien le enseñe. Ahora le toca enseñar.',254,322,360,{color:'#d8c8e6'});return}
  letra('Próximo: '+rangoDe(m,m.rango+1),254,294,narrow()?360:250,{color:gold})
  const nv=PASO[m.rango-1],va=Math.min(p.de,Math.floor(p.va()))
  letra('Nivel '+nv,254,318,150,{color:m.lv>=nv?'#92efda':cream});barra(470,308,150,m.lv/nv,'#92efda',12)
  const l=renglones(p.dice,34).slice(0,2);l.forEach((r,k)=>pixelText(r,254,338+k*17,{color:va>=p.de?'#92efda':cream,escala:1.75}));barra(254,l.length>1?364:350,270,va/p.de,gold,12);pixelText(va+' de '+p.de,620,l.length>1?376:362,{align:'right',color:'#d8c8e6'})
  if(puedeAscender(m))boton('sube','¡Ascender!',452,276,172,28,()=>{const antes=m.rango;ascender(m);const id=heroe(i);cerrar();proyectar({tipo:'ascenso',m,id,antes,rango:m.rango});sync()},'Ascender a '+rangoDe(m,m.rango+1),'#92efda',true)
 }
 // ---- Armas.
 const llano=b=>Object.entries({vida:'vida',fuerza:'fuerza',defensa:'defensa',brio:'recurso',suerte:'suerte'}).filter(([k])=>b?.[k]).map(([k,n])=>'+'+b[k]+' '+n).join(' ')
 const sumas=o=>llano(o.tipo==='arma'?{fuerza:o.fuerza}:o.bonos)
 function armas(){
  chapas();const i=quien6,m=s.heroes[i],o=oficioDe(m),c=o.c,k=m.oficio,par=s.equipo[k]||{}
  placa(8,98,224,288,c,true)
  const im=arte('lucha-'+heroe(i)+'-'+m.rango);for(let q=0;q<180;q+=4)box(12,104+q,216,4,mezclar(mezclar(c,'#1a1230',.4),'#1a1230',.2+.75*q/180))
  oval(ctx,118,278,58,12,'#0e091880')
  if(im)spr(ctx,m.unido?im:silueta(im,'#120c24'),(m.unido?cuadro(230)%2:0)*112,0,112,112,26,70,2)
  letra(m.unido?guerra(m):'¿Quién será?',18,308,200,{escala:3,color:c,sombra:true})
  const z=cifras(m);[['Vida',m.max],['Fuerza',z.fuerza],['Defensa',z.defensa],['Suerte',z.suerte]].forEach(([n,v],q)=>{const x=18+q%2*106,y=334+Math.floor(q/2)*24;pixelText(n,x,y,{color:'#a08fbd',escala:1.5});pixelText(Math.round(v),x+98,y,{align:'right',color:cream})})
  if(!m.unido)return
  ;[['arma','Arma',o.arma],['pieza','Prenda','Nada puesto']].forEach(([lugar,t,nada],q)=>{
   const x=240+q*198,id=par[lugar],e=COMERCIO.OBJETOS[id],on=zona('r'+lugar,x,58,194,74,()=>{if(!id){aviso=lugar==='arma'?'Pelea con '+nada.toLowerCase()+'. En los talleres venden mejores.':'Las prendas se compran donde hay ropa.';return}aviso=COMERCIO.desequipar(s,k,lugar).msg;ajustarTope(m);sound('menu')},e?e.n+': '+sumas(e)+'. Toque para guardarlo.':t+': '+nada)
   placa(x,58,194,74,c,on);pixelText(t,x+12,78,{color:c});if(e)cosa(id,x+154,62);letra(e?e.n:nada,x+12,102,176,{color:e?cream:'#a08fbd'});if(e)letra(sumas(e),x+12,122,176,{color:'#92efda'});if(on)anillo(x,58,194,74)
  })
  const lista=Object.keys(s.bolsa).filter(id=>{const e=COMERCIO.OBJETOS[id];return e.tipo==='arma'&&e.heroe===k||e.tipo==='equipo'}).sort((a,b)=>(COMERCIO.OBJETOS[a].tipo==='arma'?0:1)-(COMERCIO.OBJETOS[b].tipo==='arma'?0:1))
  pixelText('En la mochila',242,156,{color:gold})
  if(!lista.length){placa(240,164,392,90,'#6c5a80');parrafo('No llevan más equipo. Armas, en talleres y ferreterías; prendas, en los mercados.',254,190,366,{color:'#d8c8e6'});return}
  const caben=5;desde=Math.max(0,Math.min(desde,lista.length-caben))
  lista.slice(desde,desde+caben).forEach((id,q)=>{
   const y=164+q*44,e=COMERCIO.OBJETOS[id],viejo=COMERCIO.OBJETOS[par[e.tipo==='arma'?'arma':'pieza']],mejor=e.tipo==='arma'?e.fuerza-(viejo?.fuerza||0):0
   const on=zona('b'+(q+desde),240,y,392,40,()=>{aviso=COMERCIO.equipar(s,id,k).msg.replace(/^\S+ lleva/,guerra(m)+' lleva');ajustarTope(m);sound('magia')},e.n+': '+sumas(e)+'. '+e.dato)
   placa(240,y,392,40,c,on);cosa(id,250,y+4);letra(e.n,290,y+18,250,{color:cream});letra(sumas(e),290,y+34,250,{color:'#92efda',escala:1.75});pixelText('×'+s.bolsa[id],620,y+18,{align:'right',color:'#a08fbd'});if(mejor)pixelText((mejor>0?'▲':'▼')+Math.abs(mejor),620,y+34,{align:'right',color:mejor>0?'#92efda':'#ff9a8a'})
   if(on)anillo(240,y,392,40)
  })
  if(lista.length>caben)deslizar(lista.length,caben,636,164,216)
 }
 function deslizar(n,caben,x,y,h){box(x-2,y,3,h,'#2a1f45');box(x-2,y+h*desde/n,3,h*caben/n,gold)}
 // ---- Misiones y misterios.
 function filas(){
  const A=AVENTURAS,l=[{t:'historia',n:'El farol de Aurora',c:gold}]
  if(s.briefed)l.push({t:'rosalia',m:{id:'rosalia'},n:s.barragan?'Santa Rosalía':'Un pueblo callado',c:'#ff9fb0',hecha:BARRAGAN.medalla()})
  const de=m=>({t:'mision',m,n:m.n,c:m.tipo==='grupo'?'#ff9fb0':'#92efda',hecha:A.hecha(m.id)}),abiertas=A.activas()
  l.push(...abiertas.map(de))
  // Lo que se sabe de quienes faltan por unirse, aunque todavía no se les haya hablado.
  if(s.briefed)l.push(...A.MISIONES.filter(m=>m.tipo==='grupo'&&A.paso(m.id)<0).map(m=>({t:'rumor',m,n:'Un rumor en '+LUGARES[m.de[0]].nombre,c:'#a08fbd'})))
  l.push(...A.MISTERIOS.filter(q=>A.vistas(q)).map(q=>({t:'misterio',q,n:q.n,c:q.c,hecha:s.resueltos.includes(q.id)})),...A.cumplidas().map(de))
  return l
 }
 const MARCA=(x,y,c,hecha)=>{box(x,y,12,12,'#0e0918');box(x+2,y+2,8,8,hecha?c:'#3a2c50');if(hecha){box(x+3,y+5,2,3,'#0e0918');box(x+5,y+7,2,2,'#0e0918');box(x+7,y+3,2,4,'#0e0918')}}
 function misiones(){
  const l=filas(),caben=8;mis=Math.min(mis,l.length-1);desde=Math.max(0,Math.min(desde,l.length-caben))
  l.slice(desde,desde+caben).forEach((f,q)=>{
   const i=q+desde,y=58+q*41,sigue=f.t==='historia'?!s.sigue:f.m&&s.sigue===f.m.id,on=zona('m'+i,8,y,250,37,()=>{mis=i;if((f.t==='mision'||f.t==='rosalia')&&!f.hecha){s.sigue=s.sigue===f.m.id?null:f.m.id;aviso=s.sigue?'La flecha del mapa sigue ahora «'+f.n+'».':'La flecha vuelve a la historia.'}else if(f.t==='historia'){s.sigue=null;aviso='La flecha del mapa sigue la historia.'}sound('menu')},f.n+(f.hecha?', terminada':sigue?', la está siguiendo':''))
   if(on)mis=i
   placa(8,y,250,37,f.c,on||mis===i);MARCA(18,y+13,f.c,f.hecha);letra(f.n,38,y+25,190,{color:f.hecha?'#a08fbd':cream});if(sigue&&!f.hecha)for(let k=0;k<5;k++)box(238+k*2,y+12+k,2,12-k*2,gold)
   if(on)anillo(8,y,250,37)
  })
  if(l.length>caben)deslizar(l.length,caben,262,58,324)
  const f=l[mis],X=282,W=338;placa(268,58,364,328,f.c,true)
  let y=84;letra(f.n,X,y,W,{escala:3,color:f.c,sombra:true});y+=26
  const paso=(t,va,cuenta)=>{MARCA(X,y-12,'#92efda',va);y=parrafo(t+(cuenta?' · '+cuenta[0]+' de '+cuenta[1]:''),X+22,y,W-22,{color:va?'#92efda':cream})+8}
  if(f.t==='historia'){y=parrafo('Doña Aurora desapareció buscando por qué se apaga el Relámpago.',X,y,W,{color:'#d8c8e6'})+8;const h=AVENTURAS.historia(),n=h.findIndex(q=>!q.va);for(const [i,q] of h.entries())if(n<0||i<=n+1)i<=n||n<0?paso(q.d,q.va,!q.va&&q.cuenta):(MARCA(X,y-12,'#92efda',false),pixelText('…',X+22,y,{color:'#8d7fb0'}))}
  else if(f.t==='rosalia'){
   y=parrafo(f.hecha?'El pueblo volvió a ser de todos.':'Entre Guanare y El Samán hay un pueblo donde nadie levanta la voz.',X,y,W,{color:'#d8c8e6'})+8
   if(s.barragan)for(const p of BARRAGAN.pasos())paso(p.d,p.va)
   else paso('Tome un por puesto a Santa Rosalía',false)
  }
  else if(f.t==='rumor')parrafo('Alguien que no le tiene miedo a los espantos pregunta por ustedes. Pasen por allá.',X,y,W,{color:'#d8c8e6'})
  else if(f.t==='mision'){
   const n=AVENTURAS.paso(f.m.id);y=parrafo('Se lo pidió '+f.m.de[1]+', en '+LUGARES[f.m.de[0]].nombre+'.',X,y,W,{color:'#d8c8e6'})+8
   f.m.pasos.forEach((p,i)=>{if(i<=n)paso(p.d,i<n,i===n&&p.cuenta?.());if(i===n&&p.reparte)for(const [j,[lugar,nombre]] of p.reparte.entries()){const va=!!s.av[f.m.id+j];letra((va?'✓ ':'· ')+nombre+', '+LUGARES[lugar].nombre,X+22,y,W-22,{color:va?'#92efda':'#d8c8e6'});y+=20}})
   if(f.m.premio){pixelText(f.hecha?'Ganó':'Premio',X,350,{color:gold});let x=X;if(f.m.premio.cacao){letra(f.m.premio.cacao+' cacaos',X,372,150);x=X+160}for(const [id] of f.m.premio.da||[]){cosa(id,x,346);x+=38}}
   else if(f.m.une!==undefined)parrafo(f.hecha?'Ya viaja con ustedes.':'Se une al grupo.',X,366,W,{color:gold})
  }else{
   y=parrafo(f.q.dice,X,y,W,{color:'#d8c8e6'})+8
   for(const id of f.q.pistas){const l=dondeEsta(id),va=s.hallados.includes(id);MARCA(X,y-12,f.q.c,va);letra(va?l.nombre:'¿…?',X+22,y,W-22,{color:va?cream:'#8d7fb0'});y+=21}
   if(!f.hecha){const id=f.q.pistas.find(p=>!s.hallados.includes(p)),l=dondeEsta(id);parrafo('Algo parecido se cuenta por '+l.nombre+(l.noche?', de noche':'')+'.',X,Math.max(y+8,346),W,{color:f.q.c})}
   else parrafo('Resuelto.',X,Math.max(y+8,362),W,{color:f.q.c})
  }
 }
 let indice=null
 function dondeEsta(id){indice??=new Map(Object.values(LUGARES).flatMap(l=>(l.secretos||[]).map(q=>[q.id,{nombre:l.nombre,noche:q.noche,lugar:l.id}])));return indice.get(id)||{nombre:'algún camino'}}
 // ---- Mundo.
 let cuentas=null
 function contar(){
  const pisado=new Set([...s.visitados,...s.recorridos,s.lugar]),r={};let secretos=0
  for(const k in REGIONES)r[k]={sitios:[],hallados:0,secretos:0}
  for(const l of Object.values(LUGARES)){
   const q=regionDe(l);secretos+=(l.secretos||[]).length
   if(!q)continue
   if(afuera(l))r[q].sitios.push({n:l.nombre,va:pisado.has(l.id),ruta:l.tipo==='ruta'})
   for(const x of l.secretos||[]){r[q].secretos++;if(s.hallados.includes(x.id))r[q].hallados++}
  }
  const lineas=[['Pueblos y ciudades',AVENTURAS.pueblos(),Object.values(LUGARES).filter(l=>poblado(l)).length],['Caminos',s.recorridos.length,Object.values(LUGARES).filter(l=>l.tipo==='ruta').length],['Reliquias',reliquias(),5],['Hallazgos',s.hallados.length,secretos],['Criaturas',Object.values(s.fichas).filter(n=>n>1).length,CID.length+Object.keys(EVO).length+Object.keys(guardianes).length+Object.keys(espantos).length],['Espantos en paz',s.calmados.length,Object.keys(espantos).length],['Recuerdos de Aurora',s.recuerdos.length,Object.keys(RECUERDOS).length],['Encargos y misterios',AVENTURAS.cumplidas().length+s.resueltos.length,AVENTURAS.MISIONES.length+AVENTURAS.MISTERIOS.length]]
  return {r,lineas,total:Math.floor(100*lineas.reduce((n,[,a,b])=>n+Math.min(1,a/b),0)/lineas.length)}
 }
 function mundo(){
  cuentas??=contar();const {r,lineas,total}=cuentas
  placa(8,58,300,328,'#78daff',true);pixelText(total+' %',22,104,{escala:5,color:'#78daff',sombra:true});parrafo('del viaje',150,102,150,{color:'#d8c8e6'})
  lineas.forEach(([n,a,b],i)=>{const y=134+i*31;letra(n,22,y,200,{color:a>=b?'#92efda':cream});pixelText(a+'/'+b,296,y,{align:'right',color:a>=b?'#92efda':'#d8c8e6'});barra(22,y+4,274,a/b,a>=b?'#92efda':'#78daff')})
  Object.entries(REGIONES).forEach(([k,[n,c]],i)=>{
   const x=316+i%2*160,y=58+Math.floor(i/2)*42,q=r[k],va=q.sitios.filter(z=>z.va).length,on=zona('g'+k,x,y,156,38,()=>{region=k;sound('menu')},n+': '+va+' de '+q.sitios.length+' lugares, '+q.hallados+' de '+q.secretos+' hallazgos')
   if(on)region=k
   placa(x,y,156,38,c,on||region===k);letra(n,x+10,y+18,140,{color:region===k?'#ffffff':cream});barra(x+10,y+24,136,(va+q.hallados)/(q.sitios.length+q.secretos||1),c);if(on)anillo(x,y,156,38)
  })
  const q=r[region],[n,c]=REGIONES[region];placa(316,230,316,156,c,true);letra(n+' · hallazgos '+q.hallados+' de '+q.secretos,328,252,296,{color:c})
  const col=q.sitios.length>6?2:1,alto=Math.min(20,Math.floor(126/Math.ceil(q.sitios.length/col)))
  q.sitios.forEach((z,i)=>{const x=328+i%col*150,y=274+Math.floor(i/col)*alto;box(x,y-9,8,8,z.va?c:'#43345f');letra(z.va?z.n:z.ruta?'un camino':'un pueblo',x+14,y,col>1?132:280,{color:z.va?cream:'#8d7fb0',escala:1.75})})
 }
 const PAGINAS=[grupo,oficio,armas,misiones,mundo]
 function pintar(){
  zonas=[];const t=now()
  for(let y=0;y<416;y+=4)box(0,y,640,4,mezclar('#241840','#0f0a1e',y/416))
  ctx.save();ctx.globalAlpha=.07;const d=motion.matches?0:Math.floor(t/90)%64;for(let k=-8;k<14;k++)for(let y=0;y<416;y+=8)box(k*64+d+(416-y)/2.4,y,22,8,TONOS[tab]);ctx.restore()
  PESTANAS.forEach((n,i)=>{const x=6+i*117,on=zona('t'+i,x,6,113,40,()=>ir(i),n+(tab===i?', pestaña abierta':''),2);placa(x,6,113,40,TONOS[i],tab===i);letra(n,x+57,33,100,{align:'center',color:tab===i?'#ffffff':'#c8b8dc',escala:narrow()?2.5:2});if(on)anillo(x,6,113,40)})
  const cierra=zona('x',592,6,42,40,cerrar,'Cerrar la senda',2);placa(592,6,42,40,'#ff8468',cierra);for(let k=0;k<7;k++){box(604+k*2.5,18+k*2.5,4,4,cream);box(619-k*2.5,18+k*2.5,4,4,cream)}if(cierra)anillo(592,6,42,40)
  box(6,49,628,2,TONOS[tab])
  PAGINAS[tab]()
  const f=zonas.find(z=>z.id===foco)
  if(!f&&zonas.length)foco='t'+tab
  box(0,392,640,24,'#0e0918');const txt=aviso||f?.dice||'';letra(txt,320,410,624,{align:'center',color:aviso?gold:'#d8c8e6'})
 }
 function ir(i){tab=(i+5)%5;foco='t'+tab;desde=pagina=0;aviso='';cuentas=null;if(tab===3){const l=filas(),q=l.findIndex(f=>f.m&&f.m.id===s.sigue);mis=Math.max(0,q)}sound('menu');pedir()}
 function pedir(){pide('objetos','iconos',...s.heroes.flatMap((m,i)=>['busto-'+heroe(i),'ficha-'+heroe(i)]),...s.team.map(m=>'aliado-'+especie(m)),...s.reserve.slice(0,18).map(m=>'mini-'+especie(m)));if(tab===2)pide(...s.heroes.map((m,i)=>'lucha-'+heroe(i)+'-'+m.rango))}
 function abrir(i=0){abierto=true;tab=i;foco='t'+i;desde=pagina=0;aviso='';cuentas=null;AVENTURAS.revisar();pedir()}
 function cerrar(){if(!abierto)return;abierto=false;zonas=[];for(const m of s.heroes)ajustarTope(m);save()}
 // Las flechas saltan a la zona más cercana hacia ese lado.
 function mover(a,b){
  aviso='';const f=zonas.find(z=>z.id===foco)||zonas[0]
  if(!f)return
  if(f.arriba===2&&a){const l=zonas.filter(z=>z.arriba===2),n=l[(l.indexOf(f)+a+l.length)%l.length];if(n.id[0]==='t')ir(+n.id[1]);else foco=n.id;return}
  // En las listas largas, bajar del último renglón las desliza.
  const larga=tab===3?['m',8,filas().length]:tab===2?['b',5,1e3]:null
  if(larga&&b&&f.id[0]===larga[0]&&!f.arriba){const i=+f.id.slice(1)+b;if(i>=0&&i<larga[2]){if(i<desde)desde=i;else if(i>=desde+larga[1])desde=Math.min(i-larga[1]+1,Math.max(0,(tab===2?equipos():larga[2])-larga[1]));if(tab!==2||i<equipos()){foco=larga[0]+i;return}}}
  const cx=f.x+f.w/2,cy=f.y+f.h/2;let mejor=null,nota=1e9
  for(const z of zonas){
   if(z===f)continue
   const x=z.x+z.w/2-cx,y=z.y+z.h/2-cy,va=x*a+y*b,lado=Math.abs(x*b)+Math.abs(y*a)-(b?Math.min(f.w,z.w):Math.min(f.h,z.h))/2
   if(va<=4||a&&Math.abs(y)>Math.max(f.h,z.h)*.9&&z.arriba!==f.arriba)continue
   const n=va+Math.max(0,lado)*2.2
   if(n<nota){nota=n;mejor=z}
  }
  // Desde abajo del todo se vuelve a la pestaña abierta, no a la que quede encima.
  if(mejor)foco=mejor.arriba===2&&b<0?'t'+tab:mejor.id
 }
 const equipos=()=>Object.keys(s.bolsa).filter(id=>{const e=COMERCIO.OBJETOS[id];return e.tipo==='arma'&&e.heroe===s.heroes[quien6].oficio||e.tipo==='equipo'}).length
 function aceptar(){const z=zonas.find(z=>z.id===foco);aviso='';if(z?.arriba===2&&z.id[0]==='t'){mover(0,1);return}z?.f?.();cuentas=null}
 function tocar(x,y){const z=zonas.findLast(z=>x>=z.x-3&&x<=z.x+z.w+3&&y>=z.y-3&&y<=z.y+z.h+3);if(!z)return;aviso='';foco=z.id;z.f?.();cuentas=null}
 function tecla(k){if(k==='tab'||k==='q'){ir(tab+1);return true}if(/^[1-5]$/.test(k)){ir(+k-1);return true}return false}
 const dice=()=>'Senda, '+PESTANAS[tab]+'. '+(aviso||zonas.find(z=>z.id===foco)?.dice||'')
 return {get abierto(){return abierto},get pestana(){return tab},get zonas(){return zonas},get foco(){return foco},PESTANAS,REGIONES,regionDe,abrir,cerrar,pintar,mover,aceptar,tocar,tecla,dice,contar,filas}
})()
// ---- En el mundo, el grupo va arriba a la izquierda: caras, vida y a quién le toca ascender.
let hudVisto=0
function pintaGrupo(){
 const g=allies(),grande=narrow(),l=grande?40:30,herido=g.some(m=>m.hp<m.max),t=now()
 g.forEach((m,i)=>{
  const x=10+i*(l+10),y=8,c=oficioDe(m)?.c||colors[m.t]
  box(x-2,y,l+4,l+10,'#120b1fd8');box(x-2,y-2,l+4,2,c);caraChica(m,x,y,l,t)
  const v=m.hp/m.max;box(x,y+l+2,l,6,'#0e0918');box(x+1,y+l+3,Math.max(m.hp?2:0,Math.round((l-2)*v)),4,hpColor(m))
  if(m.oficio&&puedeAscender(m)&&(motion.matches||Math.floor(t/420)%2))for(let k=0;k<4;k++)box(x+l-6-k,y-6+k*2,2+k*2,2,gold)
 })
}
