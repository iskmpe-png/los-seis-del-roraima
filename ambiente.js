'use strict'
// Todas las capas usan píxeles de mapa, con la cámara ya trasladada. t en ms, dt en segundos.
const AMBIENTE=(()=>{
 const {sin,cos,round,floor,min,max,abs,PI}=Math,tau=2*PI
 const limite=x=>max(0,min(1,x)),fase=x=>x-floor(x),par=x=>2*round(x/2)
 const dulce=l=>/^(llanos|amazonas|maracaibo|andes)$/.test(l.paisaje)
 const agua=(l,x,y)=>l.rejilla[y]?.[x]==='w'||l.rejilla[y]?.[x]==='r'
 const costas=new WeakMap()
 // Perfil en franjas de dos píxeles. Los huecos en la polilínea son puentes y muelles.
 function perfil(l){
  if(costas.has(l))return costas.get(l)
  const {lado,puntos}=l.orilla,e=+(lado==='izquierda'||lado==='derecha'),d=lado==='abajo'||lado==='derecha'?1:-1
  const ini=puntos[0][e],n=1+(puntos.at(-1)[e]-ini)/2
  const m={e,d,ini,n,rio:dulce(l),base:new Float32Array(n).fill(NaN),onda:new Float32Array(n),z:new Float32Array(n),
   borde:new Int16Array(n),humeda:new Int16Array(n),olas:new Int16Array(n*3),brillo:new Uint8Array(n*3)}
  for(let j=0;j<puntos.length;j++){
   const a=puntos[j],b=puntos[j+1],paso=b&&b[e]-a[e]===8?4:1
   for(let k=0;k<paso;k++){
    const i=(a[e]-ini)/2+k,u=ini+i*2,v=a[1-e]+(paso===1?0:(b[1-e]-a[1-e])*k/4)
    const c=l.rejilla[floor((e?u:v)/T)]?.[floor((e?v:u)/T)]
    if(c==='+'||c==='d')continue
    m.base[i]=v
    m.onda[i]=.07*sin(i*.045)+.028*cos(i*.12)+.012*sin(i*.31)+i*.0012
    m.z[i]=visualSeed(i*151+17)
   }
  }
  costas.set(l,m)
  return m
 }
 // Tres frentes separados por un tercio de ciclo. La marca de cada máximo
 // se desvanece durante el reflujo, incluso si la cámara llegó a mitad de ola.
 function oleaje(m,i,t,marea){
  const r=m.rio,u=t/11900+m.onda[i],base=m.base[i],d=m.d
  let punta=-100,marca=0
  for(let k=0;k<3;k++){
   const p=fase(u+k/3),a=.5-.5*cos(tau*p),alto=(r?2:8)+marea
   const h=alto-(1-a)*(r?15:55),j=i*3+k
   punta=max(punta,h)
   if(p>.5&&p<.83)marca=max(marca,alto*(1-((p-.5)/.33)**2))
   m.olas[j]=par(base-d*h)
   m.brillo[j]=a>.18&&m.z[i]+.23*sin(i*.32+k*7+t/540)>(r?.76:.33)?1:0
  }
  m.borde[i]=round(base)-d*par(max(0,punta))
  m.humeda[i]=round(base)-d*par(max(0,punta,marca))
 }
 const nivel=m=>(m.rio?1:3)*(1+cos(tau*(relojVisto??s.clock)/9))
 function mojada(l,x,y,t=now()){
  if(!l.orilla)return agua(l,floor(x/T),floor(y/T))
  const m=perfil(l),i=floor(((m.e?y:x)-m.ini)/2)
  // La margen opuesta de un río y los canales secundarios los decide la rejilla.
  if(i<0||i>=m.n||isNaN(m.base[i])||abs((m.e?x:y)-m.base[i])>T/2)return agua(l,floor(x/T),floor(y/T))
  oleaje(m,i,motion.matches?0:t,nivel(m))
  return ((m.e?x:y)-m.humeda[i])*m.d>=0
 }
 function pintarOrilla(l,t){
  if(!l.orilla)return
  if(motion.matches)t=0
  const m=perfil(l),{e,d,ini,n,rio}=m,a=e?cam.y:cam.x,b=e?cam.x:cam.y
  const i0=max(0,floor((a-ini)/2)),i1=min(n,i0+(e?210:322)),fin=b+(e?640:416)+60
  if(ini>a+(e?416:640)||i0>=n)return
  const M=nivel(m),noche=luzAhora().noche>.5
  ctx.save()
  for(let capa=0;capa<4;capa++){
   ctx.fillStyle=capa===0?'#52394c36':capa===1?(rio?'#44879a61':'#39b7bf82'):capa===2?(rio?'#bbf5ed89':noche?'#93cfffcc':'#effff4db'):'#e3faff'
   if(capa===3&&!noche)break
   for(let i=i0;i<i1;i++){
    const v=m.base[i],u=ini+i*2
    if(!(v>=b-60&&v<fin))continue
    if(!capa)oleaje(m,i,t,M)
    if(capa<2){
     const x=capa?m.borde[i]:m.humeda[i],w=(capa?par(v)+d*4:m.borde[i])-x
     if(w)e?ctx.fillRect(x,u,w,2):ctx.fillRect(u,x,2,w)
    }else for(let j=i*3;j<i*3+3;j++)if(m.brillo[j]){
     const x=m.olas[j]-(d<0?2:0)
     if(capa===2)e?ctx.fillRect(x,u,2,2):ctx.fillRect(u,x,2,2)
     else if(m.z[i]>.96&&sin(t/310+i)>.92){
      const X=e?x:u,Y=e?u:x
      ctx.fillRect(X-2,Y,6,1)
      ctx.fillRect(X,Y-2,1,6)
     }
    }
   }
  }
  ctx.restore()
 }

 // Una racha común. Integrar la velocidad evita que la sombra salte al cambiar de dirección.
 function viento(t){
  if(motion.matches)return 0
  const c=weather[sky()],f=c==='Brisa'||c==='Tormenta'?1:.58
  return f*(.32+.41*sin(t/6200)+.19*sin(t/1470)+.08*cos(t/480))
 }
 let nubes,deriva=0,opacidad=0,ultimo=null
 function nube(k){
  const im=surface(62,36),g=im.getContext('2d')
  g.fillStyle='#372f59'
  for(let y=0;y<36;y++)for(let x=0;x<62;x++){
   const a=(x-31)/25,b=(y-18)/13
   const r=1-a*a-b*b+.19*sin(x*.42+k*5+y*.16)+.14*cos(y*.68+x*.22)+.09*sin(x+y*.91)+.12*visualSeed(x+62*y+k)
   if(r>0){g.globalAlpha=limite(.16+floor(r*7)*.21);g.fillRect(x,y,1,1)}
  }
  return im
 }
 function pintarNubes(l,t){
  if(!alAire(l)||!/^(llanos|andes|gransabana|costa)$/.test(l.paisaje))return
  const c=weather[sky()],L=luzAhora(),sol=c==='Brisa'||c==='Sequía',quieto=motion.matches
  const dt=ultimo===null?0:limite((t-ultimo)/1000),meta=sol?1:0
  opacidad=quieto||ultimo===null?meta:opacidad+Math.sign(meta-opacidad)*min(abs(meta-opacidad),dt*.65)
  ultimo=t
  if(!quieto)deriva+=dt*(6+viento(t)*32)
  if(!opacidad||L.noche>=.5||c==='Tormenta')return
  nubes??=[nube(0),nube(1),nube(2)]
  ctx.save()
  ctx.imageSmoothingEnabled=false
  ctx.globalCompositeOperation='multiply'
  ctx.globalAlpha=.16*opacidad*limite(2-4*L.noche)
  const dx=quieto?0:deriva
  // Baldosa de cinco sombras, repetida sin discontinuidades en mapas grandes.
  for(let i=0;i<5;i++){
   const x=cam.x-496+1520*fase((i*611+dx*(1+i*.06)-cam.x+496)/1520)
   const y=cam.y-288+832*fase((i*181+dx*.23-cam.y+288)/832)
   if(seVe(x+248,y+144,250))ctx.drawImage(nubes[i%3],par(x),par(y),496,288)
  }
  ctx.restore()
 }

 // El marco, las rejas y hasta algunas macetas están en el propio suelo.
 // Se lee cada vano una sola vez y se guardan las carreras de vidrio en un Path2D.
 const cristales=new WeakMap(),vanos=new WeakMap()
 let muestra
 // En el Humboldt y la churuata el dato solo describe el centro del arco.
 function ventanas(l){
  if(!vanos.has(l))vanos.set(l,l.ventanas.map((v,i)=>{
   if(l.id==='int-humboldt')return {...v,x:v.x-29,y:22,w:145,h:142,vista:['ciudad','mar','montana'][i]}
   if(l.id==='int-churuata')return {...v,y:v.y-9,h:v.h+9}
   return v
  }))
  return vanos.get(l)
 }
 const esVitral=l=>/iglesia|catedral|chinita|baralt/.test(l.id)
 function transparente(l,vitral,i,j,r,g,b){
  if(vitral)return max(r,g,b)>128&&max(r,g,b)-min(r,g,b)>40
  const c=r*65536+g*256+b
  if(l.id==='int-humboldt')return j>=103*((i-72)/72)**2&&c!==0x4a4a58
  if(l.id==='int-refugio')return c!==0x8a5a38
  if(l.id==='int-churuata'&&(c===0x8a6a70||c===0x6a4c5c||c===0xc8c868||c===0x6a4a34))return true
  return b>g&&b>r+15&&g>96||g>r+12&&g>b&&g>85||min(r,g,b)>220
 }
 function vidrio(l,v){
  if(cristales.has(v))return cristales.get(v)
  const im=ART[hojaDe('suelo',l.id)]
  if(!im||typeof Path2D==='undefined')return null
  muestra??=surface(640,144)
  const g=muestra.getContext('2d',{willReadFrequently:true}),{x,y,w,h}=v
  g.clearRect(0,0,w,h)
  g.drawImage(im,x,y,w,h,0,0,w,h)
  const d=g.getImageData(0,0,w,h).data,p=new Path2D(),vitral=esVitral(l)
  for(let j=0;j<h;j++){
   let ini=-1
   for(let i=0;i<=w;i++){
    const a=4*(i+j*w)
    const pasa=i<w&&d[a+3]>200&&transparente(l,vitral,i,j,d[a],d[a+1],d[a+2])
    if(pasa&&ini<0)ini=i
    if(!pasa&&ini>=0){p.rect(x+ini,y+j,i-ini,1);ini=-1}
   }
  }
  cristales.set(v,p)
  return p
 }
 function horizonte(l,v,noche){
  const {w,h}=v,tipo=v.vista||l.paisaje,ciudad=tipo==='ciudad',mar=/mar|lago|costa/.test(tipo)
  const tepuy=tipo==='gransabana'||l.id==='int-churuata'||LUGARES[aqui()]?.paisaje==='gransabana'
  const cerro=/sierra|montana|andes/.test(tipo),base=floor(h*.74)
  ctx.fillStyle=noche?'#202349':mar?'#327e94':cerro?'#455b7a':'#286357'
  for(let x=0;x<w;x+=ciudad?9:2){
   const alto=ciudad?floor(h*(.16+.38*visualSeed(x+v.x))):mar?h-base:
    floor(h*(tepuy&&x>w*.21&&x<w*.64?.53:.23+.08*sin(x*.13)+.04*cos(x*.33)+(cerro?.18:0)))
   ctx.fillRect(x,h-alto,ciudad?9:2,alto)
   if(ciudad&&noche){
    for(let i=2;i<alto-2;i+=4)if(visualSeed(x*91+i)>.36)box(x+2,h-alto+i,2,2,'#ffce77')
    ctx.fillStyle='#202349'
   }
  }
  if(mar&&w>28){
   const x=floor(w*.23),y=base-8
   ctx.fillRect(x,y,2,12)
   ctx.fillRect(x-5,y,13,2)
   ctx.fillRect(x-3,y-2,7,2)
   ctx.fillRect(x-6,y+2,2,2)
   ctx.fillRect(x+6,y+2,2,2)
   ctx.fillRect(x+2,y-4,3,2)
   box(w-15,base+3,10,1,'#b3eaf8')
  }
 }
 function pintarVentanas(l,t){
  if(!l.ventanas?.length)return
  if(motion.matches)t=0
  const L=luzAhora(),h=fase(L.q/18)*18,noche=L.noche>.5,c=weather[sky()],lluvia=llueve(),niebla=c==='Neblina'
  const rayo=!motion.matches&&c==='Tormenta'?max(0,1-t%7100/130):0
  const tarde=h>=6&&h<11,alba=h<1.5||h>=17
  const color=noche?'#25316c':lluvia?'#7186a4':niebla?'#c2cadd':tarde?'#f68c74':alba?'#ffbfac':'#8bd9ff'
  const lista=ventanas(l)
  for(const v of lista){
   const {x,y,w,h:alto}=v
   if(!seVe(x+w/2,y+alto/2,max(124,w/2)))continue
   const mascara=vidrio(l,v),vitral=esVitral(l)
   ctx.save()
   if(mascara)ctx.clip(mascara)
   else{ctx.beginPath();ctx.rect(x,y,w,alto);ctx.clip()}
   ctx.translate(x,y)
   ctx.globalCompositeOperation='multiply'
   ctx.globalAlpha=vitral?.46:noche?.94:lluvia?.75:tarde||alba?.58:.19
   box(0,0,w,alto,color)
   ctx.globalCompositeOperation='screen'
   ctx.globalAlpha=noche?.16:niebla?.58:lluvia?.21:tarde||alba?.52:.18
   box(0,0,w,alto,color)
   if(!vitral){
    ctx.globalAlpha=niebla?.12:noche?.6:.24
    box(0,floor(alto*.46),w,alto,noche?'#693271':tarde?'#ffb34e':'#ffe6b7')
    ctx.globalCompositeOperation='source-over'
    horizonte(l,v,noche)
    if(noche&&!lluvia&&!niebla){
     ctx.globalAlpha=.92
     for(let i=0;i<w/7;i++)box(floor(w*visualSeed(x+13*i)),floor(alto*.46*visualSeed(71*i+y)),1,1,'#e4faff')
     if(v===lista[0]){
      const a=floor(w*.69),b=floor(alto*.26)
      box(a-3,b-2,6,5,'#fff6ca')
      box(a-2,b-3,4,7,'#fff6ca')
      box(a-3,b-2,4,4,'#343c72')
     }
    }
   }
   ctx.globalCompositeOperation='screen'
   if(lluvia&&!motion.matches){
    ctx.globalAlpha=.61
    for(let i=0;i<w/6;i++){
     const u=visualSeed(x+i*53),p=fase(t*(.00032+.00053*u)+visualSeed(i*7))
     const X=floor(w*u),Y=floor((alto+8)*p)-6
     box(X,Y,1,5,'#99c5eb')
     box(X-1,Y+4,2,1,'#ddfaff')
    }
   }
   if(rayo){ctx.globalAlpha=rayo*.72;box(0,0,w,alto,'#eff6ff')}
   ctx.restore()
   if(!noche&&!vitral&&y<110){
    ctx.save()
    ctx.globalCompositeOperation='screen'
    const inclinacion=.65*cos(PI*h/9),ancho=min(106,w),X=x+floor((w-ancho)/2)
    for(let j=0;j<40;j+=2){
     if(j===18)continue
     const a=X+round(j*inclinacion),b=y+alto+20+j
     ctx.globalAlpha=(lluvia||niebla?.045:.17)*(1-j/52)*(1-L.noche)
     box(a,b,floor(ancho/2)-1,2,'#ffe690')
     box(a+floor(ancho/2)+1,b,floor(ancho/2)-1,2,'#ffe690')
    }
    ctx.restore()
   }
  }
  if(rayo){
   ctx.save()
   ctx.globalCompositeOperation='screen'
   ctx.globalAlpha=rayo*.105
   box(cam.x,cam.y,640,416,'#d7eaff')
   ctx.restore()
  }
 }

 // fauna-libre.png, 8 columnas de 32 px por acción, mirando a la derecha.
 // 0 tonina (salto), 1 garza (reposo y pesca), 2 garza en vuelo, 3 guacamaya
 // posada, 4 guacamaya en vuelo, 5 corocoro en vuelo, 6 chigüiro andando, 7 nadando.
 const habitats=new WeakMap(),vistos=new Set(),animales=[],lista=[]
 let lugar,avisar,tiempo=0
 function visto(cb){avisar=cb}
 function profundo(l,x,y){
  for(let j=y-2;j<=y+2;j++)for(let i=x-2;i<=x+2;i++)if(!agua(l,i,j))return false
  return true
 }
 function habitat(l){
  if(habitats.has(l))return habitats.get(l)
  const h={pozos:[],riberas:[],copas:[],pasto:[]},semilla=PRIMO(l)
  for(let y=1;y<l.h-1;y++)for(let x=1;x<l.w-1;x++){
   const c=l.rejilla[y][x],z=visualSeed(semilla+y*163+x)
   if(agua(l,x,y)){
    if(profundo(l,x,y))h.pozos.push({x:x*T+16,y:y*T+16,z})
   }else if(c==='t'||c==='h'&&l.rejilla[y+1][x]==='.'){
    h.copas.push({x:x*T+16,y:y*T+(c==='t'?-8:3),z})
   }else if(c==='.'||c==='g'){
    let a=0,b=0
    if(agua(l,x+1,y))a=1
    else if(agua(l,x-1,y))a=-1
    else if(agua(l,x,y+1))b=1
    else if(agua(l,x,y-1))b=-1
    if(a||b)h.riberas.push({x:x*T+16+a*10,y:y*T+16+b*10,a,b,z})
    else if(c==='g')h.pasto.push({x:x*T+16,y:y*T+20,a:0,b:0,z})
   }
  }
  for(const grupo of Object.values(h))grupo.sort((a,b)=>a.z-b.z)
  habitats.set(l,h)
  return h
 }
 function poner(id,p,i=0){
  const a={id,p,i,x:p.x,y:p.y,d:p.a||1,fila:0,k:0,aire:false,oculto:false,ancho:14,huida:0,
   dibuja(){dibujar(a)}}
  animales.push(a)
 }
 function repartir(id,sitios,cuantos){
  let n=0
  for(const p of sitios){
   if(animales.some(a=>abs(a.x-p.x)+abs(a.y-p.y)<175))continue
   poner(id,p,n++)
   if(n>=cuantos)break
  }
 }
 function poblar(l){
  lugar=l
  animales.length=lista.length=0
  tiempo=deriva=emitir=cursor=0
  ultimo=null
  for(const p of motas)p.vida=0
  if(!alAire(l)||!l.rejilla)return
  const {pozos,riberas,copas,pasto}=habitat(l),llano=l.paisaje==='llanos'
  if(l.tipo==='rio'||l.orilla||/^(costa|amazonas|maracaibo)$/.test(l.paisaje)||/apure|delta|canaima/.test(l.id))
   repartir('tonina',pozos,5)
  if(llano&&l.tipo!=='metropoli')repartir('chiguiro',riberas.length?riberas:pasto,2)
  repartir('garza',riberas,3)
  if(llano&&(mojado>.35||vista.temporada==='lluvia'||llueve()))repartir('garza',pasto,2)
  if(l.paisaje==='amazonas'||/caracas|oriente|caripe|porlamar|^costa$/.test(l.id)){
   const p=copas.find(p=>p.x>l.w*10&&p.x<l.w*22&&p.y>l.h*8&&p.y<l.h*24)||copas[0]
   if(p)for(let i=0;i<2;i++)poner('guacamaya',p,i)
  }
  if(llano||l.paisaje==='maracaibo'||/delta|morrocoy|tucupita/.test(l.id)){
   const y=max(125,min(l.h*T-130,posicion().y-90))
   for(let i=-3;i<=3;i++)poner('corocoro',{x:0,y},i)
  }
  if(animales.length)pide('fauna-libre')
  actualizarFauna(0)
 }
 function cerca(a,yo){
  if((a.x-yo.x)**2+(a.y-yo.y)**2<4900)return true
  for(const v of vecinos)if((a.x-v.x*T-16)**2+(a.y-pies(v.y))**2<4900)return true
  return false
 }
 function actualizarFauna(dt){
  if(!animales.length)return
  const yo=posicion(),quieto=motion.matches,t=quieto?0:tiempo,W=lugar.w*T,h=fase(luzAhora().q/18)*18
  for(const a of animales){
   const {p,id,i}=a
   a.aire=a.oculto=false
   if(id==='tonina'){
    const u=quieto?.47:(t+.52+i*3.1+p.z*.8)%10.8/1.65
    a.oculto=u>=1
    if(a.oculto)continue
    a.u=u
    a.k=floor(u*8)
    a.x=p.x+round(28*(u-.5))
    a.y=p.y
   }else if(id==='garza'){
    if(!quieto&&!a.huida&&cerca(a,yo)){a.huida=.001;a.d=yo.x<a.x?1:-1}
    if(!quieto&&a.huida){
     a.huida+=dt
     if(a.huida>12&&!cerca(p,yo))a.huida=0
    }
    const u=quieto?0:min(1,a.huida/1.9)
    a.oculto=u===1
    a.aire=u>0
    a.fila=u?2:1
    a.x=p.x+round(a.d*217*u)
    a.y=p.y-round(13*(u>0)+150*u*(1.6-.6*u))
    const q=(t+i*2.7)%7
    a.k=u?floor(t*10)%8:q<6?floor(t*2)%4:4+floor((q-6)*4)
   }else if(id==='chiguiro'){
    const q=(t+3*i)%16
    if(!quieto&&!a.huida&&q<4&&cerca(a,yo))a.huida=4-q
    const f=(q+a.huida)%16,u=quieto?0:limite(min(f-4,14-f)/1.15)
    a.d=(p.a||1)*(f>9?-1:1)
    a.x=p.x+round(p.a*u*29)
    a.y=p.y+round(p.b*u*29)
    a.fila=u>.34&&(p.a||p.b)?7:6
    a.k=a.fila===7||u>0&&u<1?floor(t*8)%8:0
   }else if(id==='guacamaya'){
    const viaje=W/112+2,q=quieto?0:(t+2)%(viaje+7),u=q<7?0:(q-7)/viaje
    const dx=u*(W+180)
    a.x=round(p.x+dx-(p.x+dx>W+90?W+180:0))-i*26
    a.y=p.y-i*6-round(u?13+95*sin(PI*u)+7*sin(t*3+i):0)
    // También posadas van por delante de la copa o del balcón.
    a.aire=true
    a.fila=u?4:3
    a.k=floor(t*(u?12:2)+i*2)%8
   }else{
    a.oculto=h<6.5||h>=9.6
    a.aire=true
    a.fila=5
    a.x=round(quieto?W*.55:((t*91+W*.38)%(W+480))-128)-abs(i)*34
    a.y=p.y+i*25+round(35*sin(t*.4)+4*sin(t*3+i))
    a.k=floor(t*9+i+8)%8
   }
  }
 }
 function dibujar(a){
  const im=ART['fauna-libre']
  if(!im)return
  const {x,y,fila,k,id,p}=a
  let Y=y-(a.aire&&fila!==3?16:29)
  if(id==='tonina'){
   const u=a.u
   Y=y-6-round(37*sin(PI*u))
   ctx.save()
   ctx.beginPath()
   ctx.rect(x-18,y-64,36,65)
   ctx.clip()
  }else if(fila===1||fila===6)oval(ctx,x,y,10,3,'#20153557')
  if(id==='garza'&&a.aire){ctx.save();ctx.globalAlpha=limite((1-a.huida/1.9)*4)}
  spr(ctx,im,k*32,fila*32,32,32,x-16,Y,1,a.d<0)
  if(id==='garza'&&a.aire)ctx.restore()
  if(id==='tonina'){
   ctx.restore()
   const u=a.u<.5?a.u:1-a.u
   if(u<.28&&!motion.matches){
    const X=p.x+(a.u<.5?-13:13)
    for(let i=-3;i<=3;i++){
     const alto=round((7+6*visualSeed(i))*sin(PI*u/.28))
     box(X+round(i*(2+u*11)),y-alto,2,2,'#d7ffff')
    }
    box(X-10,y,21,2,'#91e6eb')
   }
  }
  if(avisar&&!vistos.has(id)&&seVe(x,Y+16,0)){
   const yo=posicion()
   if((x-yo.x)**2+(Y+16-yo.y)**2<25600){if(avisar(id)!==false)vistos.add(id)}
  }
 }
 function figuras(l,t){
  lista.length=0
  if(l===lugar)for(const a of animales)if(!a.oculto&&!a.aire&&seVe(a.x,a.y,48))lista.push(a)
  return lista
 }
 function cielo(l,t){
  if(l===lugar)for(const a of animales)if(!a.oculto&&a.aire&&seVe(a.x,a.y,20))a.dibuja()
 }

 // Reserva circular compartida. Ni el viento ni los pasos consumen el azar del juego.
 const motas=Array.from({length:90},()=>({vida:0}))
 let emitir=0,cursor=0,azarLocal=0
 const dado=()=>visualSeed(++azarLocal)
 function soltar(tipo,x,y,aire,vx,vy,dura){
  const p=motas[cursor]
  cursor=(cursor+1)%motas.length
  p.x=x
  p.y=y
  p.vx=vx
  p.vy=vy
  p.tipo=tipo
  p.aire=aire
  p.vida=p.dura=dura
  p.z=dado()
 }
 function pisada(x,y,corre,celda){
  if(motion.matches||!lugar||!alAire(lugar))return
  const charco=mojado>.3&&charcosDe(lugar).some(q=>abs(q.x-x)<q.rx&&abs(q.y-y)<q.ry+6&&q.z<mojado)
  const gota=celda==='r'||charco||mojada(lugar,x,y,now())||llueve()
  const arena=HUELLAS[lugar.id]?.tipo==='arena'&&dejaHuella(floor(x/T),floor(y/T))
  const tipo=gota?'agua':celda==='g'?'hoja':arena?'arena':'polvo'
  const f=corre?1.38:1
  for(let i=0;i<(corre?7:4);i++){
   const a=dado()-.5,b=dado()
   soltar(tipo,x+12*a,y-1,false,a*74*f,-(gota?73:tipo==='hoja'?51:30)*(.4+b)*f,.24+b*.23)
  }
 }
 function mover(dt,t){
  if(!lugar||!alAire(lugar))return
  if(motion.matches){
   for(const p of motas)p.vida=0
   actualizarFauna(0)
   return
  }
  tiempo+=dt
  actualizarFauna(dt)
  const v=viento(t),f=abs(v)
  for(const p of motas)if(p.vida>0){
   p.vida-=dt
   p.x+=dt*(p.vx+(p.aire?76:9)*v)
   p.y+=dt*p.vy
   if(!p.aire)p.vy+=dt*240
  }
  if(llueve()||luzAhora().noche>.55)return
  const paramo=lugar.id==='ruta-paramo',selva=lugar.paisaje==='amazonas'
  emitir+=dt*(paramo?.85:selva?.58:f>.46?4*f:0)
  if(emitir<1)return
  emitir%=1
  const tipo=paramo?'niebla':selva?'azul':lugar.paisaje==='llanos'?'brizna':lugar.paisaje==='costa'?'sal':dado()<.4?'hoja':dado()<.5?'polvo':'semilla'
  soltar(tipo,cam.x+680*dado()-20,cam.y+40+365*dado(),true,24*(dado()-.5),selva?-13:6*dado(),paramo?8:3+dado()*3)
 }
 function pintar(t,aire){
  if(motion.matches)return
  ctx.save()
  for(const p of motas)if(p.vida>0&&p.aire===aire&&seVe(p.x,p.y,65)){
   const u=p.vida/p.dura,q=t*.005+23*p.z,x=round(p.x),y=round(p.y+(aire?sin(q)*(p.tipo==='azul'?12:5):0))
   ctx.globalAlpha=min(1,u*3,aire?(1-u)*5:1)
   switch(p.tipo){
    case 'azul':{
     const w=sin(q*3)>0?3:1
     box(x-w,y-2,2*w+1,4,'#204489')
     box(x-w,y-2,w,2,'#44d6ff')
     box(x+1,y-2,w,2,'#449aff')
     box(x,y-1,1,4,'#21192b')
     break
    }
    case 'niebla':
     oval(ctx,x,y,65,8,'#eceeff19')
     oval(ctx,x+24,y+4,52,5,'#fffaff15')
     break
    case 'agua':box(x,y,2,3,p.z>.4?'#b9eeff':'#63bfef');break
    case 'hoja':box(x,y,4,2,'#679848');box(x+round(2*cos(q)),y-1,2,1,'#c7dc63');break
    case 'brizna':box(x,y,4,1,'#ffe27c');box(x+3,y-1,2,1,'#acc443');break
    case 'sal':box(x,y,3,1,'#ddffffb0');break
    case 'semilla':box(x,y,2,2,'#fffae7');box(x+1,y+2,1,2,'#cfb575');break
    case 'arena':box(x,y,2,2,p.z>.5?'#ffdfa0':'#d89f65');break
    default:box(x,y,3,2,p.z>.5?'#dab87caa':'#b9794faa')
   }
  }
  ctx.restore()
 }
 return {pintarOrilla,mojada,pintarNubes,pintarVentanas,poblar,mover,figuras,cielo,visto,pisada,viento,
  pintarSuelo:t=>pintar(t,false),pintarAire:t=>pintar(t,true)}
})()
