'use strict'
// La última vuelta por Venezuela (propuesta 30). Doña Aurora la ofrece en la escuela cuando el Relámpago ya volvió:
// el por puesto recorre el mapa y se detiene donde esta partida dejó algo cambiado. Luego Aurora abre el cuaderno
// y la cámara se aleja hasta el Roraima al amanecer. No mueve al grupo, no gasta tiempo y se puede repetir.
const DESPEDIDA=(()=>{
 const PARADAS=14,TRAMO=1900,ALEJA=2600,SUBE=15000,ALBA=684
 const LAMINA='f8-despedida-lamina-cuaderno',CIELO='f8-despedida-amanecer'
 const contado=id=>!!s.cronicas?.logros?.[id]
 // ───── Lo que ya existía antes de la fase 08. El resto lo cuenta cada módulo con su final().
 function propias(){
  const r=[],si=(q,e)=>{if(q)r.push(e)},z=s.zamuros?.final
  si(contado('regreso'),{orden:10,quien:'La familia de Lucía',lugar:'caracas',gente:['abuela','estudiante','margarita'],texto:'En Caracas, Tere ya no guarda notas de voz. Lucía le contesta desde la cocina.'})
  si(contado('gallos'),{orden:14,quien:'Benilde y Rubén',lugar:'andes',gente:['andina','llanero'],texto:'En casa de Benilde el teléfono suena también los martes, y ya nadie se asusta.'})
  si(BARRAGAN.medalla(),{orden:12,quien:'Santa Rosalía',lugar:'santarosalia',gente:['arpista','abuela','nina','llanero','cocinera','nino'],baila:true,texto:'En Santa Rosalía tocan arpa en la plaza hasta tarde. Nadie pide permiso.'})
  si(z==='redencion',{orden:18,quien:'Los Zamuros',lugar:'valencia',gente:['severo','brasa','morocho',s.lider],texto:'Severo, Brasa y Morocho arreglan corotos en Valencia. A ustedes no les cobran.'})
  si(z==='tregua',{orden:18,quien:'Los Zamuros',lugar:'barinas',gente:['severo','brasa','morocho'],texto:'La moto de Los Zamuros pasa por Barinas, frena, toca corneta y sigue.'})
  si((s.barrios?.taller||0)>=3,{orden:20,quien:'La casa de Mariela',lugar:'coro',gente:['artesana','nina'],texto:'En Coro, la casa de Mariela volvió a tener techo, zaguán y ventanas que miran a la calle.'})
  si(s.pandilla?.sedes?.length,{orden:40,quien:'Las copas',lugar:'elorza',gente:['llanera','chelo','nino'],texto:'En Elorza hay una foto del equipo con la copa. Chelo salió con los ojos cerrados.'})
  // Los cinco sitios donde el Olvido se llevó algo.
  const V=s.vencidos
  si(V.includes('raices'),{orden:60,quien:'El Samán',lugar:'saman',gente:['abuelo','nina','nino'],texto:'Bajo El Samán, una niña pregunta cuántos años tiene el árbol. Todavía le están contestando.'})
  si(V.includes('aguilas'),{orden:61,quien:'Mérida',lugar:'andes',gente:['andino','andina'],texto:'En Mérida volvieron a mirar hacia arriba. Las águilas también miran.'})
  si(V.includes('autana'),{orden:62,quien:'Amazonas',lugar:'amazonas',gente:['guia-amazonas','cestero','nina'],texto:'En Amazonas cuentan otra vez la historia del árbol de todos los frutos, y la cuentan sin bajar la voz.'})
  si(V.includes('guacharo'),{orden:63,quien:'Caripe',lugar:'caripe',gente:['musico','nino'],texto:'En Caripe los guácharos salen a las siete en punto. El pueblo entero sale a verlos salir.'})
  si(V.includes('relampago'),{orden:64,quien:'El Catatumbo',lugar:'maracaibo',hora:12,gente:['pescador','gaitero'],texto:'Sobre el lago relampaguea otra vez. Los pescadores guardaron las linternas.'})
  return r
 }
 FASE8.modulo({id:'despedida',nuevo:()=>({vueltas:0}),final:propias,imagenes:[LAMINA,CIELO]})

 // ───── La parada del mapa que le toca a cada sitio, aunque sea un interior o un paraje.
 let raices=null
 function raiz(id){
  if(parada(id))return id
  if(!raices){raices={};for(const a in LUGARES)for(const p of LUGARES[a].puertas||[])if(p.a)(raices[p.a]??=[]).push(a)}
  const vistos=new Set([id]);let fila=[id]
  for(let n=0;n<5&&fila.length;n++){
   const otra=[]
   for(const x of fila)for(const a of raices[x]||[]){if(parada(a))return a;if(!vistos.has(a)){vistos.add(a);otra.push(a)}}
   fila=otra
  }
  return null
 }
 const sano=e=>e&&typeof e.texto==='string'&&e.texto&&(e.lamina||LUGARES[e.lugar])
 // Todo lo que esta partida se ganó, en orden; el viaje toma las primeras y el cuaderno las guarda todas.
 const memorias=()=>FASE8.final().filter(sano).map(e=>({...e,casa:raiz(e.pueblo||e.lugar)})).sort((a,b)=>(a.orden??50)-(b.orden??50))
 // La vuelta sale de la escuela y va siempre a la parada más cercana que falte.
 function ruta(lista){
  const quedan=lista.slice(0,PARADAS),r=[];let p=parada('escuela')
  while(quedan.length){
   const lejos=e=>{const q=parada(e.casa);return q?Math.hypot(q.x-p.x,q.y-p.y):0}
   let i=0;for(let j=1;j<quedan.length;j++)if(lejos(quedan[j])<lejos(quedan[i])-1e-6)i=j
   const [e]=quedan.splice(i,1);p=parada(e.casa)||p;r.push(e)
  }
  return r
 }
 // Gente alrededor de un punto, cada quien en una casilla despejada: que se pise, que nada la tape y con espacio para verse.
 function corro(l,x,y,n){
  const libre=(a,b)=>{const q=l.rejilla[b]?.[a];return !!q&&SE_PISA.includes(q)&&!'rem'.includes(q)}
  const claro=(a,b)=>l.rejilla[b]?.[a]!=='+'&&[-1,0,1].every(i=>[-1,0,1,2].every(j=>libre(a+i,b+j)))
  for(const vale of [claro,libre]){
   const visto=new Set([y*1000+x]),fila=[[x,y]],r=[]
   while(fila.length&&r.length<n&&visto.size<(vale===claro?240:900)){
    const [a,b]=fila.shift()
    if(vale(a,b)&&r.every(([c,d])=>Math.abs(c-a)>1||Math.abs(d-b)>1))r.push([a,b])
    for(const [i,j] of dirs){const c=a+i,d=b+j,k=d*1000+c;if(c>=0&&d>=0&&c<l.w&&d<l.h&&!visto.has(k)){visto.add(k);fila.push([c,d])}}
   }
   if(r.length>=n||vale===libre)return r
  }
 }
 function puesta(e){
  if(e.puesta||!e.lugar)return e.puesta||[]
  const l=LUGARES[e.lugar],b=l.parada||l.entrada||{x:l.w>>1,y:l.h>>1}
  e.x??=b.x;e.y??=b.y+(l.parada?2:1)
  const gente=[e.gente||[]].flat(),sueltos=gente.filter(g=>typeof g==='string'),lugares=corro(l,Math.round(e.x),Math.round(e.y),sueltos.length)
  let i=0
  e.puesta=gente.map(g=>typeof g==='string'?lugares[i]&&[g,...lugares[i++],0]:g).filter(Boolean)
  // La foto del cuaderno se encuadra donde sale más gente junta.
  const junto=([,a,b])=>e.puesta.filter(([,c,d])=>Math.abs(c-a)<=2.2&&Math.abs(d-b)<=1)
  const mejor=e.puesta.map(junto).sort((p,q)=>q.length-p.length)[0],medio=j=>mejor.reduce((n,g)=>n+g[j],0)/mejor.length
  e.foto??=mejor?[medio(1),medio(2)]:[e.x,e.y]
  return e.puesta
 }
 const hoja=(id,c)=>'lugar-'+id+(id==='santarosalia'&&BARRAGAN.medalla()?'-libre-':'-')+c
 function pedir(e){
  if(!e)return
  if(e.lamina)pide(e.lamina)
  if(e.lugar)pide(...['suelo','frente','luz'].map(c=>hoja(e.lugar,c)),...puesta(e).filter(g=>typeof g[0]==='string').map(g=>'anda-'+g[0]))
 }
 const luzDe=h=>{const antes=relojVisto;relojVisto=h;try{return luzAhora()}finally{relojVisto=antes}}
 // Un pedazo de mundo de w×h píxeles con el centro en la casilla (x,y), con su gente y la luz de la hora h.
 function mundo(id,x,y,w,h,gente,hora,t,{dx=0,baila}={}){
  const l=LUGARES[id],suelo=ART[hoja(id,'suelo')]
  if(!suelo)return false
  const W=suelo.width,H=suelo.height,par=v=>Math.round(v/2)*2,fija=(v,a,b)=>b<a?par((a+b)/2):par(Math.max(a,Math.min(b,v)))
  const cx=fija(x*32+16-w/2+dx,0,W-w),cy=fija(y*32+8-h/2,0,H-h),L=['interior','mitico'].includes(l.tipo)?{tono:l.aire||null,figuras:null,faros:1}:luzDe(hora)
  const a=Math.max(0,cx),b=Math.max(0,cy),aw=Math.min(W,cx+w)-a,ah=Math.min(H,cy+h)-b
  ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();box(0,0,w,h,'#120d1c');ctx.translate(-cx,-cy)
  try{
   ctx.drawImage(suelo,a,b,aw,ah,a,b,aw,ah)
   if(L.tono){ctx.save();ctx.globalCompositeOperation='multiply';box(a,b,aw,ah,L.tono);ctx.restore()}
   tinte=L.figuras
   for(const [i,g] of [...gente].sort((p,q)=>p[2]-q[2]).entries()){
    const [quien,gx,gy,dir=0,anda]=g,salta=baila&&!motion.matches?Math.round(Math.abs(Math.sin(t/210+i*1.7))*3)*2:0,px=gx*32+16,py=gy*32+26
    if(salta)oval(ctx,px,py,11,4,'#1a113060')
    if(typeof quien==='function'){quien(px,py);continue}
    person(quien,px,py-salta,baila&&!motion.matches?[0,1,0,2][Math.floor(t/420+i)%4]:dir,anda&&!motion.matches?{ciclo:t/900+i*.3}:0,!salta)
   }
   tinte=null
   const f=ART[hoja(id,'frente')];if(f)trozo(f,a,b,aw,ah,L.tono)
   const luz=ART[hoja(id,'luz')];if(luz&&L.faros>.05){ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=L.faros;ctx.drawImage(luz,a,b,aw,ah,a,b,aw,ah);ctx.restore()}
  }finally{tinte=null;ctx.restore()}
  return true
 }
 // pedazo() del motor trabaja a tamaño de pantalla; al alejar la cámara hace falta el doble.
 let paño=null
 function trozo(im,x,y,w,h,color){
  if(!color){ctx.drawImage(im,x,y,w,h,x,y,w,h);return}
  if(!paño||paño.width<w||paño.height<h)paño=surface(Math.max(w,paño?.width||0),Math.max(h,paño?.height||0))
  const g=paño.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.drawImage(im,x,y,w,h,0,0,w,h)
  g.globalCompositeOperation='multiply';g.fillStyle=color;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';g.drawImage(im,x,y,w,h,0,0,w,h)
  ctx.drawImage(paño,0,0,w,h,x,y,w,h)
 }

 // ───── La escuela: Aurora con el cuaderno delante de la puerta y los Seis en medio círculo.
 const patio=()=>{
  const seis=heroIds.map((_,i)=>heroe(i)),PIE=[[14,17.3],[15.2,17.3],[12.8,17],[16.4,17],[11.7,16.4],[17.5,16.4]]
  return [['aurora',14.6,14.5,0],...seis.map((id,i)=>[id,...PIE[i],3])]
 }
 function pintaPatio(t,k=1){
  ctx.save();if(k!==1)ctx.scale(k,k)
  const ok=mundo('escuela',14.6,k===1?16:19,640/k,416/k,patio(),.35,t);ctx.restore()
  if(ok&&k===1){const x=320,y=162;box(x-10,y,20,12,'#21192b');box(x-8,y+2,16,8,'#f0dcae');box(x-1,y+2,2,8,'#a87a58')}
  if(!ok)box(0,0,640,416,'#f0c8a8')
  return ok
 }

 // ───── Las hojas del cuaderno: cuatro recuerdos por cada par de páginas.
 const FOTO={w:176,h:86}
 function pintaHojas(c,p,t){
  const im=ART[LAMINA];box(0,0,640,416,'#5a3428');if(im)ctx.drawImage(im,0,0)
  p.hojas.forEach((e,i)=>{
   const n=motion.matches?1:Math.min(1,Math.max(0,(t-200-i*260)/420));if(!n)return
   const x=[106,358][i>>1],y=[64,212][i%2]
   ctx.save();ctx.globalAlpha=n;box(x-4,y-2,FOTO.w+12,FOTO.h+12,'#6a402c50');box(x-6,y-6,FOTO.w+12,FOTO.h+12,'#fdf6e0')
   ctx.translate(x,y);ctx.beginPath();ctx.rect(0,0,FOTO.w,FOTO.h);ctx.clip()
   const l=e.lamina&&ART[e.lamina]
   if(l)ctx.drawImage(l,320-FOTO.w/2,208-FOTO.h/2,FOTO.w,FOTO.h,0,0,FOTO.w,FOTO.h)
   else if(!e.lugar||!mundo(e.lugar,...(puesta(e),e.foto),FOTO.w,FOTO.h,e.puesta,e.hora??4,0))box(0,0,FOTO.w,FOTO.h,'#c8a878')
   ctx.globalCompositeOperation='multiply';box(0,0,FOTO.w,FOTO.h,'#ffe9c4');ctx.restore()
   ctx.save();ctx.globalAlpha=n;box(x+66,y-12,44,12,'#e8c87cc0')
   const lin=renglones(RONDA.concuerda(e.quien),17).slice(0,2);lin.forEach((r,j)=>pixelText(r,x+FOTO.w/2,y+FOTO.h+24+j*20,{align:'center',color:'#5a2c34'}));ctx.restore()
  })
 }

 // ───── El por puesto cruza el mapa de una parada a otra.
 function pintaTramo(p,t){
  const u=motion.matches?1:Math.min(1,t/TRAMO),q=u*u*(3-2*u),{de,a}=p,pos={x:de.x+(a.x-de.x)*q,y:de.y+(a.y-de.y)*q},v=encuadre(pos),z=lupa(),im=ART['mapa-venezuela']
  const cx=Math.round(v.x/2)*2,cy=Math.round(v.y/2)*2,X=n=>Math.round((n-cx)*z),Y=n=>Math.round((n-cy)*z)
  if(im)spr(ctx,im,cx,cy,640/z,416/z,0,0,z);else box(0,0,640,416,'#3f8f8a')
  for(let i=1;i<26;i++){const w=i/26;if(w<q)box(X(de.x+(a.x-de.x)*w)-3,Y(de.y+(a.y-de.y)*w)-3,6,4,cream)}
  const x=X(pos.x),y=Y(pos.y),izq=a.x<de.x
  oval(ctx,x,y,18,6,'#1a113055');if(ART['bus-mapa'])spr(ctx,ART['bus-mapa'],cuadro(170)*32,0,32,32,x+(izq?32:-32),y-64,2,izq)
  franjas(20);tag(a.nombre,320,382)
 }

 // ───── El guion entero, paso a paso.
 function guion(lista){
  const pasos=[],fin=memorias();let en=parada('escuela')
  lista.forEach((e,i)=>{
   const p=parada(e.casa);if(p&&p!==en){pasos.push({k:'tramo',de:en,a:p,trae:e});en=p}
   pasos.push({k:'escena',e,hora:e.hora??1+12*(lista.length>1?i/(lista.length-1):0)})
  })
  if(en!==parada('escuela'))pasos.push({k:'tramo',de:en,a:parada('escuela')})
  pasos.push({k:'patio',texto:'Amanece en la escuela. Doña Aurora abre el cuaderno: ya no le queda una hoja en blanco.'})
  for(let i=0;i<fin.length;i+=4)pasos.push({k:'hojas',hojas:fin.slice(i,i+4)})
  pasos.push({k:'patio',quien:'Doña Aurora',cara:1,texto:'«Cuando salieron de aquí, les pedí que me buscaran. Y miren todo lo que encontraron por el camino».'},
   {k:'patio',quien:'Doña Aurora',cara:1,texto:'«Un país entero, muchachos. Un país entero».'},{k:'lejos'},{k:'alba'})
  return pasos
 }
 const paso=c=>c.pasos[c.i]
 // El autobús no se baja hasta que el paisaje haya cargado (o pasen ocho segundos): nunca se llega a una escena en negro.
 const llego=e=>!e||typeof Image==='undefined'||!!ART[e.lamina||hoja(e.lugar,'suelo')]
 function entra(c,t){
  c.ini=t;c.frase=t;c.completa=false
  const p=paso(c);pedir(p.e);pedir(p.trae);for(const e of p.hojas||[])pedir(e)
  for(const q of c.pasos.slice(c.i+1,c.i+4)){pedir(q.e);for(const e of q.hojas||[])pedir(e)}
  if(p.k==='tramo')sound('motor');else if(p.k==='hojas')sound('menu');else if(p.k==='alba')sound('magia')
 }
 function sigue(c,t){if(c.i>=c.pasos.length-1)return true;c.i++;entra(c,t);return false}
 CINES.despedida={
  musica:c=>paso(c).k==='alba'||paso(c).k==='patio'?'escuela':'dia',
  dice(c){const p=paso(c);return p.e?p.e.quien+'. '+p.e.texto:p.texto||(p.k==='tramo'?'Rumbo '+aSitio(p.a.nombre)+'.':p.k==='hojas'?'Hoja del cuaderno: '+p.hojas.map(e=>e.quien).join(', ')+'.':'El Roraima, al amanecer.')},
  empieza(c){c.i=0;entra(c,0)},
  toca(c,t){
   const p=paso(c),v=t-c.ini
   if(p.k==='escena'||p.k==='patio'){if(letrasEn(c,t)<p.largo&&!c.completa){c.completa=true;return false}return sigue(c,t)}
   if(p.k==='alba'&&v<SUBE&&!motion.matches){c.ini=t-SUBE;return false}
   return sigue(c,t)
  },
  pinta(c,t){
   let p=paso(c),v=t-c.ini
   if(p.k==='tramo'&&v>TRAMO+500&&(llego(p.trae)||v>TRAMO+8000)||p.k==='lejos'&&(v>ALEJA||motion.matches)){sigue(c,t);p=paso(c);v=0}
   if(p.k==='tramo')pintaTramo(p,v)
   else if(p.k==='hojas'){pintaHojas(c,p,v);if(v>1500||motion.matches)invita(618,410)}
   else if(p.k==='escena'){
    const e=p.e;p.largo=e.texto.length;puesta(e)
    if(e.lamina){const im=ART[e.lamina];box(0,0,640,416,'#0a0614');if(im)ctx.drawImage(im,0,0)}
    else if(!mundo(e.lugar,e.x,e.y+1.5,640,416,e.puesta,p.hora,v,{dx:motion.matches?0:Math.round(Math.min(1,v/9000)*48-24),baila:e.baila}))box(0,0,640,416,'#0a0614')
    e.pinta?.(ctx,v)
    if(v<500&&!motion.matches){ctx.save();ctx.globalAlpha=1-v/500;box(0,0,640,416,'#0a0614');ctx.restore()}
    box(0,0,640,20,'#05030a');rotular(c,t,RONDA.concuerda(e.texto),e.quien)
   }else if(p.k==='patio'){
    p.largo=p.texto.length;pintaPatio(v);box(0,0,640,20,'#05030a')
    if(p.cara&&ART['cara-aurora']){marco(500,34,112,112);spr(ctx,ART['cara-aurora'],96*(p.cara===1&&letrasEn(c,t)<p.largo&&Math.floor(t/140)%2?1:0),0,96,96,508,42,1)}
    rotular(c,t,p.texto,p.quien)
   }else if(p.k==='lejos'){
    // Se retira de la escuela por mitades exactas, para no romper el píxel, y luego sube sobre el país.
    const u=v/ALEJA;pintaPatio(v,.5)
    if(u<.35){ctx.save();ctx.globalAlpha=1-u/.35;pintaPatio(v);ctx.restore()}
    if(u>.68&&ART[CIELO]){ctx.save();ctx.globalAlpha=Math.min(1,(u-.68)/.3);ctx.drawImage(ART[CIELO],0,ALBA,640,416,0,0,640,416);ctx.restore()}
   }else{
    const u=motion.matches?1:Math.min(1,v/SUBE),q=u<.5?4*u*u*u:1-(-2*u+2)**3/2,y=Math.round(ALBA*(1-q)/2)*2,im=ART[CIELO]
    box(0,0,640,416,'#e89080');if(im)ctx.drawImage(im,0,y,640,416,0,0,640,416)
    // Una bandada cruza a contraluz delante del tepuy.
    if(!motion.matches&&u>.62)for(let i=0;i<7;i++){
     const r=(v-SUBE*.62)/22-Math.abs(i-3)*22-(i>3?10:0),x=Math.round((-30+r)/2)*2,h=Math.round((250+(i-3)*11-r*.16+Math.sin(v/420+i)*4)/2)*2,ala=[-4,-2,0,2,0,-2][Math.floor(v/110+i*2)%6]
     if(x>-20&&x<660){box(x-2,h,6,2,'#3a1c48');for(const l of [-1,1]){box(x+(l<0?-6:4),h+ala/2,4,2,'#3a1c48');box(x+(l<0?-10:8),h+ala,4,2,'#3a1c48')}}
    }
    if(u>=1&&(v>SUBE+2200||motion.matches))invita(618,410)
   }
  }
 }
 // ───── Se empieza hablando con Aurora.
 function empezar(luego){
  const lista=ruta(memorias());FASE8.de('despedida').vueltas++;save()
  pide('mapa-venezuela','bus-mapa',LAMINA,CIELO,'cara-aurora','anda-aurora',...['suelo','frente','luz'].map(c=>hoja('escuela',c)),...patio().map(g=>'anda-'+g[0]))
  proyectar({tipo:'despedida',pasos:guion(lista),i:0,luego:()=>{presentar('Los Seis del Roraima','El camino sigue abierto.');luego?.()}})
 }
 function ofrecer(charla){
  MENU.abrir('¿Y ahora, muchachos?',[{n:'Dar la última vuelta por el país',f:()=>empezar()},{n:'Hablar de los ecos',f:charla},{n:'Seguir camino',f:()=>{}}])
 }
 return {empezar,ofrecer,memorias,ruta,raiz,guion,propias,puesta}
})()
