'use strict'
const ALBUM=(()=>{
 const clave=()=>typeof PARTIDAS==='undefined'?'roraima.v1.fotos':PARTIDAS.fotos(),cache=new Map(),papel='#fff3d4',oro='#eec177'
 const lista=a=>Array.isArray(a)?a:[]
 const corta=(a,n=24)=>[...String(a??'').replace(/[\r\n]/g,' ')].slice(0,n).join('')
 const limite=(n,a,b)=>Math.max(a,Math.min(b,Math.round(Number.isFinite(n)?n:a)))
 // Cada letra ocupa un bloque de dos por dos en el original de 16 px.
 const tintas={a:'#ffc945',r:'#ed5143',b:'#2584bc',v:'#41ad77',c:'#8ee5e3',p:'#ea82b7',m:'#a95235',o:'#38263c',w:papel}
 const dibujos=[
 'aaaaaaaa/aaaaaaaa/aaaaaaaa/bbwwwwbb/bwbbbbwb/rrrrrrrr/rrrrrrrr',
 '..aaaa../.awwwwa./awawwwwa/awwwawwa/ammmmmma/.aaaaaa./..mmmm..',
 '.....mm./.....am./....am../..mmam../.aaam.../maooam../maaaam../.mmmm...',
 '.rr..aa./rar.aara/rrr.aaa./.m...m../..m.m.../...m..../..m.m...',
 '.pp..pp./pppwwppp/.wppppw./..paap../.ppwwpp./..pppp../...vv...',
 '...ooo../..oowoaa/..oaoo../.bbaaa../bbowwaa./bboaaa../bo.aa.../...m.m..',
 '.mmmmmm./.rmmrrm./.mrmcrm./mmrmcrmm/mrrmcrrm/vvvmccvv/vvvvccvv',
 '..rrr.../.rrwwoo./.rrwoo../.araa.../.bbar.../.bbrr.../bb.r..../b.......',
 '...r..../..rrb.../.rrrbb../aaawbbb./.aavvv../..avv.../...v.r../....r...',
 'a..aa..a/.aaaaaa./.awaaaa./aaawaaaa/aaaaaaaa/.aaaaaa./.aaaaaa./a..aa..a',
 '....aaa./...aaa../..aaa.../.aaaaaa./....aa../...aa.../..aa..../.a......',
 'aa....aa/aoaaaaoa/aaaoaaaa/aowaawoa/aaawwwaa/.awoo wa./..awwa..',
 '...p..../..pppp../.ppppop./ppwwwwpp/pw....../p......./pp......',
 '....vvv./...mv.../..marm../.mararm./.mararm./.maram../..mmm...',
 '...aa.../..awaa../..aaaa../..rrrr../.aaaaaa./aaaaaaaa/.mmmmmm.',
 '..aaaa../.awwwwa./.mmmmmm./.rawaar./.rwaar r./.rawaar./.mmmmmm./..aaaa..',
 '...w..../..www.../..wbw.w./.bwbwww./.bbbbwb./bbbbbbbb/vvvvvvvv',
 '.vv.vvv./vvvavvvv/..vamvv./.v..m.v./...mm.../...m..../..mm..../.aaaaaa.',
 '.rrrrrr./rccccccr/rcoccocr/rbbbb bbr/raawwaar/rrrrrrrr/.oo..oo.',
 '......oo/...ooo../ooo.m.../..rrrr../.rccccr./.rcoccr./.rrrrrr./..oooo..',
 'm......m/mr....rm/mar..ram/mbarra bm/.vbaabv./..vvvv..',
 '.rr..rr./rwrrrrrr/rwrrrrrr/rrrrrrrr/.rrrrrr./..rrrr../...rr...',
 '...aa.../...aa.../aaaaaaaa/.awaaaa./..aaaa../..aaaa../.aa..aa./.a....a.',
 '.aaaaaa./aa....aa/a.aaa..a/a.a.aa.a/a.a....a/a.aaaaaa/a......./.aaaaaaa'
 ].map(t=>t.replaceAll(' ','').split('/').flatMap(f=>{
  const fila=[...f.padEnd(8,'.')].map(c=>c+c).join('')
  return [fila,fila]
 }).concat(Array(16).fill('.'.repeat(16))).slice(0,16))
 const nombres='Bandera|Arepa|Cuatro|Maracas|Orquídea|Turpial|Tepuy|Guacamaya|Papagayo|Sol|Relámpago|Jaguar|Tonina|Cacao|Sombrero|Tambor|Montaña|Palmera|Por puesto|Teleférico|Chinchorro|Corazón|Estrella|Espiral'.split('|')
 function desbloqueadas(g){
  const campos=['visitados','vencidos','calmados','recuerdos','fichas','fiestas']
  const verbos=['Visita lugares','Gana combates','Calma espantos','Reúne recuerdos','Consigue fichas','Celebra fiestas']
  return nombres.map((n,id)=>{
   const i=id<2?0:(id-2)%6,a=g[campos[i]],meta=id<2?0:1+Math.floor((id-2)/6)
   const cantidad=i===4?Object.values(a||{}).filter(v=>v>0).length:lista(a).length
   return {id,n,tipo:'calco',como:meta?verbos[i]+' ('+cantidad+'/'+meta+')':'De regalo',libre:cantidad>=meta}
  })
 }
 let abierto=false,hoja=0,tab=0,indice=0,mano=null,elegida=null,origen=null,aviso='',campo=null,seda=0
 const ancho=p=>p.tipo==='calco'?48:168
 const alto=p=>p.tipo==='calco'?48:p.tipo==='postal'?112:128
 function situar(p,x,y){
  const w=ancho(p)/2+10,h=alto(p)/2+10
  p.x=limite(x,w,300-w)
  p.y=limite(y,h,240-h)
  return p
 }
 function preparar(g){
  const paginas=lista(g.album?.paginas)
  g.album={paginas:Array.from({length:12},(_,i)=>lista(paginas[i]).filter(p=>p&&
   (p.tipo==='calco'?Number.isInteger(p.id)&&!!dibujos[p.id]:['foto','postal'].includes(p.tipo)&&typeof p.id==='string'&&p.id.length>0&&p.id.length<128))
   .slice(0,6).map(p=>situar({tipo:p.tipo,id:p.id,giro:[-1,1].includes(p.giro)?p.giro:0,pie:p.tipo==='foto'?corta(p.pie):''},p.x,p.y)))}
  return g
 }
 function leer(){
  const a=JSON.parse(localStorage.getItem(clave())||'[]')
  if(!Array.isArray(a))throw Error()
  return a.filter(f=>typeof f?.id==='string'&&/^data:image\/(png|webp);base64,/.test(f.src))
 }
 function fotos(){try{return leer()}catch{return []}}
 function lienzo(w,h){
  const c=document.createElement('canvas')
  c.width=w
  c.height=h
  c.getContext('2d').imageSmoothingEnabled=false
  return c
 }
 function guardarFoto(canvas,{lugar,fecha}={}){
  try{
   const a=leer()
   if(a.length>=24)return {ok:false,msg:'Ya hay 24 fotos. Borra una para continuar.'}
   const c=lienzo(320,208)
   c.getContext('2d').drawImage(canvas,0,0,320,208)
   const src=c.toDataURL('image/webp',.9),id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
   if(!/^data:image\/(png|webp);base64,/.test(src))throw Error()
   const json=JSON.stringify([...a,{id,lugar:corta(lugar,60),fecha:corta(fecha,60),src}])
   if(json.length>2500000||typeof TextEncoder!=='undefined'&&new TextEncoder().encode(json).length>2500000)return {ok:false,msg:'Las fotos ocupan 2,5 MB. Libera espacio.'}
   localStorage.setItem(clave(),json)
   return {ok:true,id}
  }catch{return {ok:false,msg:'El navegador no pudo guardar la foto.'}}
 }
 function borrarFoto(id){
  try{
   const a=leer()
   if(!a.some(f=>f.id===id))return false
   localStorage.setItem(clave(),JSON.stringify(a.filter(f=>f.id!==id)))
   cache.delete(id)
   if(typeof s!=='undefined'&&s?.album)for(const pagina of s.album.paginas)
    for(const p of [...pagina])if(p.tipo==='foto'&&p.id===id)pagina.splice(pagina.indexOf(p),1)
   if(mano?.id===id||elegida?.id===id)limpiar()
   if(tab===0)indice=Math.max(0,Math.min(indice,a.length-2))
   return true
  }catch{return false}
 }
 function piezas(){
  if(tab===2)return desbloqueadas(s)
  if(tab===1)return [...new Set(lista(s.visitados))].filter(id=>LUGARES[id]&&LUGARES[id].postal!==false)
   .map(id=>({id,n:LUGARES[id].nombre,tipo:'postal'}))
  return fotos().map(f=>({tipo:'foto',id:f.id,n:f.lugar+' '+f.fecha}))
 }
 function limpiar(){
  campo?.remove()
  campo=mano=elegida=origen=null
  aviso=''
 }
 function abrir(){
  preparar(s)
  abierto=true
  hoja=indice=0
  tab=fotos().length?0:lista(s.visitados).length?1:2
  limpiar()
 }
 function cerrar(){limpiar()
  abierto=false
 }
 const pagina=i=>s.album.paginas[i]
 const lado=p=>pagina(hoja).includes(p)?0:1
 let derecha=0
 function tomar(p){
  limpiar()
  if(!p||p.libre===false){aviso=p?.como||'Sin recortes'
   return}
  derecha=pagina(hoja).length===6?1:0
  mano=situar({id:p.id,tipo:p.tipo,giro:0,pie:''},150,120)
 }
 function pegar(){
  const a=pagina(hoja+derecha),vieja=elegida&&pagina(hoja+lado(elegida))
  if(a.length>=6&&vieja!==a){aviso='Página llena'
   return}
  if(vieja)vieja.splice(vieja.indexOf(elegida),1)
  a.push(mano)
  elegida=mano
  mano=null
  aviso=''
  if(a.length===6&&vieja!==a)api.alCompletar?.(hoja+derecha)
 }
 function aceptar(){
  if(mano)return pegar()
  if(elegida){derecha=lado(elegida)
   mano={...elegida}
  }else tomar(piezas()[indice])
 }
 function mover(dx,dy){
  aviso=''
  if(!mano){
   elegida=null
   if(dy){tab=(tab+dy+3)%3
    indice=0}
   const n=piezas().length||1
   indice=(indice+dx+n)%n
   return
  }
  const x=mano.x+dx*8
  if(dx&&derecha!==Number(dx>0)&&(x<ancho(mano)/2+10||x>290-ancho(mano)/2)){
   derecha=1-derecha
   situar(mano,dx>0?0:300,mano.y)
  }else situar(mano,x,mano.y+dy*8)
 }
 function ponerPie(t){
  const p=mano||elegida
  if(p?.tipo!=='foto')return false
  p.pie=corta(t)
  return true
 }
 function editar(){
  const p=mano||elegida,panel=document.getElementById?.('panel')
  if(p?.tipo!=='foto'||!panel||campo)return
  const el=campo=document.createElement('input')
  el.value=p.pie
  el.maxLength=24
  el.placeholder='Pie de foto'
  el.setAttribute('aria-label','Pie de foto')
  el.onkeydown=e=>{
   e.stopPropagation()
   if(e.key==='Escape'){el.onblur=null
    el.remove()
    campo=null}
   if(e.key==='Enter')el.blur()
  }
  el.onblur=()=>{p.pie=corta(el.value)
   el.remove()
   campo=null}
  panel.appendChild(el)
  el.focus()
 }
 function tecla(k){
  k=k.toLowerCase()
  const d={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]}[k]
  const p=mano||elegida
  if(Array.isArray(d))mover(...d)
  else if(k==='enter')aceptar()
  else if(k==='x'){
   if(elegida){const a=pagina(hoja+lado(elegida))
    a.splice(a.indexOf(elegida),1)}
   limpiar()
  }else if(k==='q'||k==='e'){if(p)p.giro=limite(p.giro+(k==='q'?-1:1),-1,1)}
  else if(k==='p')editar()
  else if(k==='pageup'||k==='pagedown'){limpiar()
   hoja=(hoja+(k==='pageup'?10:2))%12
   if(typeof now==='function'&&!(typeof motion!=='undefined'&&motion.matches))seda=now()+340}
  else if(k==='escape'){if(p)limpiar()
   else cerrar()}
  else if(k==='tab'){
   const a=[...pagina(hoja),...pagina(hoja+1)],i=a.indexOf(elegida)
   limpiar()
   elegida=a[i+1]||null
  }else return false
  return true
 }
 const base=i=>12+316*i
 function apuntar(x,y){
  derecha=Number(x>=320)
  situar(mano,x-base(derecha),y-48)
 }
 function tocar(x,y){
  if(y<44){
   if(x<60)return tecla('pageup')
   if(x>=580)return tecla('pagedown')
   if(x>=380)return api.alExportar?.(exportar())??'exportar'
   return
  }
  if(y<292){
   if(mano){apuntar(x,y)
    return pegar()}
   const i=Number(x>=320)
   elegida=pagina(hoja+i).slice().reverse().find(p=>Math.abs(x-base(i)-p.x)<=ancho(p)/2&&Math.abs(y-48-p.y)<=alto(p)/2)
   aviso=''
   return
  }
  if(y<340){
   if(x<420){limpiar()
    tab=Math.floor(x/140)
    indice=0}
   else tecla(['q','e','p','x'][Math.floor((x-420)/55)])
   return
  }
  if(x<60||x>=580){limpiar()
   return mover(x<60?-1:1,0)}
  const i=Math.floor(indice/5)*5+Math.floor((x-60)/104)
  if(piezas()[i]){indice=i
   tomar(piezas()[i])}
 }
 function arrastrar(x,y,fase){
  if(fase==='baja'){origen={x,y}
   return}
  if(!origen)return false
  const o=origen
  if(!o.activa&&Math.hypot(x-o.x,y-o.y)>5){
   if(o.y>=340&&o.x>=60&&o.x<580)tocar(o.x,o.y)
   else if(o.y>=44&&o.y<292&&!mano){tocar(o.x,o.y)
    if(elegida)aceptar()}
   else if(!mano){origen=null
    return false}
   o.activa=true
   origen=o
  }
  if(o.activa&&mano)apuntar(x,y)
  if(fase==='sube'){
   origen=null
   if(!o.activa)tocar(x,y)
   else if(mano&&y>=44&&y<292)pegar()
   else limpiar()
  }
  return true
 }
 function dice(){
  const p=mano||elegida||piezas()[indice]
  return ['Álbum de '+(s.heroes?.[0]?.n||'viaje'),'Páginas '+(hoja+1)+' y '+(hoja+2),
   aviso||p?.n||p?.pie||p?.tipo,p?.como,mano?'Flechas para mover. Enter para pegar.':'Tab selecciona. P escribe. X despega.'].filter(Boolean).join('. ')
 }
 function rect(c,x,y,w,h,t){c.fillStyle=t
  c.fillRect(x,y,w,h)}
 function rotulo(c,t,x,y,w,color=papel,k=14){
  if(typeof font!=='undefined'&&font?.glyph&&ART.fuente&&typeof tintedFont==='function')return letrero(c,t,x,y,w,color,k)
  c.font='bold '+k+'px monospace'
  c.fillStyle=color
  c.textAlign='center'
  c.fillText(t,x,y,w)
 }
 // Letra del juego también aquí y en la página que se exporta (c puede ser otro lienzo).
 function letrero(c,t,x,y,w,color,k){
  const paso=font.glyph[0]+1,letras=[...(font.mayusculas?String(t).toUpperCase():String(t)).replace('‹','<').replace('›','>')],e=k>18?3:2,largo=paso*e*letras.length,z=Math.min(1,(w||largo)/largo),im=tintedFont(color)
  c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x-largo*z/2),Math.round(y+3));c.scale(z,1)
  letras.forEach((ch,i)=>{const n=font.chars.indexOf(ch);if(n>=0&&ch!==' ')c.drawImage(im,n%16*8,(n>>4)*10,8,10,i*paso*e,-10*e,8*e,10*e);else if(ch!==' '){c.fillStyle=color;c.font='bold '+12*e+'px system-ui';c.textAlign='left';c.fillText(ch,i*paso*e-4,-1)}})
  c.restore()
 }
 function pieza(c,p,x,y,mini=false){
  c.save()
  c.translate(x,y)
  c.rotate((p.giro||0)*.105)
  if(p.tipo==='calco'){
   dibujos[p.id].forEach((fila,j)=>[...fila].forEach((v,i)=>{
    if(tintas[v])rect(c,i*3-24,j*3-24,3,3,tintas[v])
   }))
  }else{
   if(mini)c.scale(.5,.5)
   const postal=p.tipo==='postal',y0=postal?-56:-64
   rect(c,-84,y0,168,alto(p),papel)
   if(postal)for(let i=-80;i<84;i+=8)for(const j of [-58,56])rect(c,i,j,4,2,papel)
   let im
   if(postal){
    im=ART['postal-'+p.id]
    if(!im)pide('postal-'+p.id)
   }else{
    if(!cache.has(p.id)){
     const f=fotos().find(a=>a.id===p.id)
     if(f&&typeof Image!=='undefined'){const img=new Image()
      img.src=f.src
      cache.set(p.id,img)}
    }
    im=cache.get(p.id)
   }
   if(im&&im.complete!==false&&im.naturalWidth!==0)c.drawImage(im,-80,y0+4,160,104)
   else{rect(c,-80,y0+4,160,104,'#496773')
    rotulo(c,postal?LUGARES[p.id]?.nombre||p.id:'Foto local',0,0,150)}
   if(postal){rect(c,54,-48,22,26,papel)
    rect(c,57,-45,16,20,'#b64439')
    rotulo(c,'V',65,-30,14)}
   else if(p.pie)rotulo(c,p.pie,0,58,156,'#372c49')
  }
  c.restore()
 }
 function libro(c,edicion){
  c.imageSmoothingEnabled=false
  rect(c,0,0,640,416,'#572f2c')
  rect(c,4,42,632,252,'#ab6544')
  for(const i of [0,1]){
   const x=base(i)
   rect(c,x,48,300,240,'#1e202b')
   for(let j=0;j<240;j+=6)rect(c,x+(i?0:292),48+j,8,4,'#47404a')
   for(const a of [0,1])for(const b of [0,1])for(let j=0;j<5;j++)
    rect(c,x+(a?280+j*4:0),48+(b?236-j*4:j*4),20-j*4,4,oro)
   if(!hoja&&!i&&!pagina(0).length){
    rotulo(c,'Á L B U M',162,146,238,oro,26)
    rotulo(c,s.heroes?.[0]?.n||'De viaje',162,183,240,papel,20)
   }
   rotulo(c,hoja+i+1,x+150,282,42,oro)
   for(const p of pagina(hoja+i)){
    if(edicion&&p===elegida&&mano)continue
    if(edicion&&p===elegida)rect(c,x+p.x-ancho(p)/2-3,45+p.y-alto(p)/2,ancho(p)+6,alto(p)+6,oro)
    pieza(c,p,x+p.x,48+p.y)
   }
  }
  rect(c,312,48,16,240,'#322333')
  for(let y=54;y<288;y+=12)rect(c,314,y,12,3,oro)
  if(edicion&&seda){
   const w=Math.min(300,Math.round((seda-now())*300/340))
   if(w>0){
    c.globalAlpha=.35
    rect(c,328,48,w,240,papel)
    for(let j=0;j<w;j+=7)rect(c,328+j,48,1,240,papel)
    c.globalAlpha=1
   }else seda=0
  }
  if(edicion&&mano)pieza(c,mano,base(derecha)+mano.x,48+mano.y)
 }
 function exportar(){
  const canvas=lienzo(1280,832),c=canvas.getContext('2d')
  c.scale(2,2)
  libro(c,false)
  rotulo(c,'Álbum de '+(s.heroes?.[0]?.n||'viaje'),320,345,520,oro,24)
  return canvas
 }
 function pintar(){
  ctx.save()
  libro(ctx,true)
  const a=piezas(),p=a[indice],k=narrow()?18:15
  function boton(x,y,w,h,t,activo){
   rect(ctx,x+1,y+1,w-2,h-2,activo?'#32716c':'#352736')
   rotulo(ctx,t,x+w/2,y+h/2+6,w-10,activo?papel:oro,k)
  }
  boton(0,0,60,44,'‹')
  boton(580,0,60,44,'›')
  boton(380,0,200,44,'Exportar página')
  rotulo(ctx,aviso||p?.como&&p.libre===false&&p.como||p?.n||'Álbum de viaje',220,28,304,papel,k)
  const pestañas=['Fotos','Postales','Calcomanías'],acciones=['↶','↷','Pie','X']
  pestañas.forEach((t,i)=>boton(i*140,292,140,48,t,i===tab))
  acciones.forEach((t,i)=>boton(420+i*55,292,55,48,t))
  boton(0,340,60,76,'‹')
  boton(580,340,60,76,'›')
  a.slice(Math.floor(indice/5)*5,Math.floor(indice/5)*5+5).forEach((p,i)=>{
   boton(60+i*104,340,104,76,'',i===indice%5)
   ctx.globalAlpha=p.libre===false?.35:1
   pieza(ctx,p,112+104*i,378,true)
   ctx.globalAlpha=1
  })
  ctx.restore()
 }
 const api={get abierto(){return abierto},preparar,abrir,cerrar,pintar,mover,aceptar,tocar,arrastrar,dice,tecla,guardarFoto,borrarFoto,ponerPie,desbloqueadas,exportar,alCompletar:null,alExportar:null}
 return api
})()
