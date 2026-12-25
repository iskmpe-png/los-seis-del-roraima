'use strict'
// Una sola ancla por pieza, incluso para el chinchorro. Las claves son casillas del mapa.
const OBRA=(()=>{
 const PIEZAS=Object.create(null),grupos=['Pisos','Muros','Techos','Muebles','Campo']
 const capas=['pieza','techo','piso'],pasos=[[0,-1],[1,0],[0,1],[-1,0]]
 function alta(id,n,g,col,fila,coste,confort=0,luz=0,solida=true,w=1){
  const capa=g===0?'piso':g===2?'techo':'pieza'
  PIEZAS[id]={id,n,capa,grupo:grupos[g],coste,celda:[col,fila],w,solida:capa==='pieza'&&solida,luz,confort}
 }
 for(const [col,[id,n,coste]] of [
  ['tabla','tablas',{tabla:1}],['ladrillo','ladrillo',{ladrillo:1}],['laja','laja',{piedra:2}],
  ['estera','estera',{fibra:2}],['barro','barro',{barro:1}],['mosaico','mosaico',{ladrillo:2,barro:1}],
  ['piedra','piedra',{piedra:1}],['grama','grama',{fibra:1}]
 ].entries())alta('piso-'+id,'Piso de '+n,0,col,0,coste)
 for(const [id,n,col,fila,coste] of [
  ['cana','caña',0,1,{palma:2}],['madera','madera',6,1,{madera:2}],
  ['piedra','piedra',0,2,{piedra:3}],['encalado','bahareque encalado',6,2,{barro:2,fibra:1}]
 ]){
  alta('muro-'+id,'Muro de '+n,1,col,fila,coste)
  alta('ventana-'+id,'Ventana de '+n,1,col+1,fila,{...coste,tabla:1})
  alta('puerta-'+id,'Puerta de '+n,1,col+3,fila,{...coste,tabla:2,clavos:1},0,0,false)
 }
 alta('techo-palma','Techo de palma',2,0,3,{palma:1})
 alta('techo-teja','Techo de teja',2,2,3,{ladrillo:1})
 alta('techo-zinc','Techo de zinc',2,4,3,{hierro:1})
 alta('cama','Cama',3,0,4,{tabla:3,fibra:3},4)
 alta('mesa','Mesa',3,1,4,{tabla:2,clavos:1},2)
 alta('silla','Silla',3,2,4,{madera:2},1)
 alta('fogon','Fogón',3,3,4,{piedra:3,barro:2},2,72)
 alta('tinaja','Tinaja',3,5,4,{barro:3},1)
 alta('farol','Farol',3,6,4,{hierro:1,fibra:1},2,96)
 alta('baul','Baúl',3,7,4,{tabla:3,clavos:2},2)
 alta('banco','Banco de trabajo',3,8,4,{tabla:4,clavos:2},2)
 alta('estante','Estante',3,9,4,{tabla:3},2)
 alta('nevera','Nevera',3,10,4,{hierro:5,clavos:2},4)
 alta('radio','Radio',3,11,4,{hierro:2,madera:1},3)
 alta('chinchorro','Chinchorro',3,0,5,{fibra:5,madera:2},4,0,true,2)
 alta('matero','Matero',3,2,5,{barro:2,fibra:1},1)
 alta('alfombra','Alfombra',3,3,5,{fibra:3},2,0,false)
 alta('cerca','Cerca',4,4,5,{madera:1},0)
 alta('conuco','Conuco',4,5,5,{barro:2},0,0,false)
 alta('bandera','Bandera',4,9,5,{fibra:3,madera:1},2)
 alta('hoguera','Hoguera',4,10,5,{madera:2,piedra:2},1,112)
 alta('mecedora','Mecedora',3,0,6,{tabla:3,fibra:2},3)
 alta('pilon','Pilón',3,1,6,{madera:3},2)
 alta('piedra-tallada','Piedra tallada',4,2,6,{piedra:4},2)
 alta('tambor','Tambor',3,3,6,{madera:2,fibra:2},2)
 alta('vitrina','Vitrina',3,4,6,{tabla:3,hierro:1},3)
 alta('lampara','Lámpara',3,5,6,{hierro:2,fibra:1},3,112)
 alta('cocina','Cocina',3,6,6,{hierro:4,ladrillo:2},4,64)
 alta('biblioteca','Biblioteca',3,7,6,{tabla:5,clavos:2},4)
 alta('pozo','Pozo',4,8,6,{piedra:6,madera:2},1)
 alta('colmena','Colmena',4,9,6,{tabla:2,fibra:2},1)
 alta('espantapajaros','Espantapájaros',4,10,6,{palma:3,madera:1},1)
 alta('cartel','Cartel',4,11,6,{tabla:1},0)

 const clave=(x,y)=>x+','+y,xy=k=>k.split(',').map(Number)
 const entero=n=>Number.isSafeInteger(n)&&n>=0
 const mapa=l=>typeof l==='string'?LUGARES[l]:l
 const contiene=(p,x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=p.x&&y>=p.y&&x<p.x+p.w&&y<p.y+p.h
 const parcelaEn=(l,x,y)=>mapa(l)?.parcelas?.find(p=>contiene(p,x,y))||null
 const obra=(s,p)=>s.obras?.[p?.id]
 const vacia=()=>({piso:{},pieza:{},techo:{},siembra:{},vecino:null})
 const error=msg=>({ok:false,msg}),bien=msg=>({ok:true,msg})
 const nombre=id=>COMERCIO.OBJETOS[id]?.n||id
 const pared=id=>PIEZAS[id]?.grupo==='Muros'
 const puerta=id=>id?.startsWith('puerta-')
 const punto=(l,r)=>l.id+':'+clave(r.x,r.y)
 function ancla(o,x,y){
  const k=clave(x,y),izq=clave(x-1,y)
  return o.pieza[k]?k:PIEZAS[o.pieza[izq]]?.w===2?izq:null
 }
 function solida(s,l,x,y){
  const o=obra(s,parcelaEn(l,x,y))
  return !!(o&&PIEZAS[o.pieza[ancla(o,x,y)]]?.solida)
 }
 // El catálogo de la tienda decide qué planos hacen falta, incluso al cambiar una partida de versión.
 function planos(){
  for(const a of Object.values(PIEZAS))delete a.plano
  for(const [id,b] of Object.entries(COMERCIO.OBJETOS)){
   if(b.tipo!=='plano')continue
   for(const k of [b.obra].flat())if(PIEZAS[k])PIEZAS[k].plano=id
  }
 }
 function preparar(s){
  planos()
  const obras={},recogido={},regalos={}
  for(const l of Object.values(LUGARES)){
   for(const r of l.recursos||[]){
    const k=punto(l,r),d=s.recogido?.[k]
    if(entero(d))recogido[k]=d
   }
   for(const p of l.parcelas||[]){
    const viejo=obra(s,p),o=obras[p.id]=vacia()
    if(!viejo)continue
    for(const c of capas)for(const [k,id] of Object.entries(viejo[c]||{})){
     const [x,y]=xy(k),a=typeof id==='string'&&PIEZAS[id]
     if(!a||a.capa!==c||k!==clave(x,y)||!contiene(p,x,y)||!contiene(p,x+a.w-1,y))continue
     if(c==='pieza'&&(ancla(o,x,y)||a.w===2&&ancla(o,x+1,y)))continue
     o[c][k]=id
     if(id==='conuco'&&entero(viejo.siembra?.[k]))o.siembra[k]=viejo.siembra[k]
    }
    const v=viejo.vecino
    if(v&&typeof v.id==='string'&&v.id&&typeof v.nombre==='string'&&v.nombre&&entero(v.desde)){
     o.vecino={id:v.id,nombre:v.nombre,desde:v.desde}
     const d=s.regalosObra?.[p.id]
     if(entero(d)&&d>=v.desde)regalos[p.id]=d
    }
   }
  }
  s.obras=obras
  s.recogido=recogido
  s.regalosObra=regalos
  return s
 }
 function terreno(s,p){
  const l=LUGARES[s.lugar]
  return l?.parcelas?.some(q=>q.id===p?.id)?l:Object.values(LUGARES).find(l=>l.parcelas?.some(q=>q.id===p?.id))
 }
 const ocupado=(set,x,y)=>set?.has(clave(x,y))||set?.has(y*1000+x)
 const mismo=(a,x,y)=>a?.x===x&&a.y===y
 // Simular el obstáculo sin tocar la partida ni gastar nada durante la vista previa.
 function salida(l,p,o,a,x,y,w){
  // También se puede tapiar desde la parcela un acceso justo al otro lado del lindero.
  if(!contiene(p,a.x,a.y)&&!(Math.abs(a.y-y)+Math.max(0,x-a.x,a.x-x-w+1)===1))return true
  const cola=[a],vistos=new Set([clave(a.x,a.y)])
  for(const c of cola)for(const [u,v] of pasos){
   const i=c.x+u,j=c.y+v,k=clave(i,j)
   if(vistos.has(k)||j===y&&i>=x&&i<x+w)continue
   if(l.rejilla&&!'.+gredm'.includes(l.rejilla[j]?.[i]??'#'))continue
   if(!contiene(p,i,j))return true
   if(PIEZAS[o.pieza[ancla(o,i,j)]]?.solida)continue
   vistos.add(k)
   cola.push({x:i,y:j})
  }
  return false
 }
 function comprobar(s,p,x,y,a,ocupadas){
  const l=terreno(s,p),q=l?.parcelas.find(b=>b.id===p?.id),o=obra(s,q)
  if(!a||!o||!contiene(q,x,y)||!contiene(q,x+a.w-1,y))return 'Elija un espacio dentro de la parcela.'
  const aqui=!s.lugar||s.lugar===l.id
  const accesos=[l.entrada,l.salida,...(l.puertas||[]),q.salida].filter(Boolean)
  const gente=aqui?[s,...(s.fieras||[])]:[]
  if(!ocupadas)gente.push(...(l.gente||[]),...(l.cofres||[]))
  for(const i of a.w===2?[x,x+1]:[x]){
   if(a.capa==='pieza'?ancla(o,i,y):o[a.capa][clave(i,y)])return 'Ya hay una pieza en esa capa.'
   if(accesos.some(b=>mismo(b,i,y)))return 'Deje libre la salida.'
   if(a.capa==='pieza'&&(ocupado(ocupadas,i,y)||gente.some(b=>mismo(b,i,y))))return 'Hay alguien allí.'
  }
  if(a.solida){
   if(aqui&&!salida(l,q,o,s,x,y,a.w))return 'Deje un paso para salir.'
   for(const b of accesos)if(!salida(l,q,o,b,x,y,a.w))return 'No cierre la salida.'
  }
  if(a.plano&&!COMERCIO.tener(s,a.plano))return 'Compre el plano de '+a.n.toLowerCase()+'.'
  for(const [id,n] of Object.entries(a.coste))if(COMERCIO.tener(s,id)<n)return 'Le falta '+nombre(id).toLowerCase()+'.'
  return ''
 }
 function poner(s,p,x,y,pieza,ocupadas){
  const a=PIEZAS[typeof pieza==='string'?pieza:pieza?.id],msg=comprobar(s,p,x,y,a,ocupadas)
  if(msg)return error(msg)
  for(const [id,n] of Object.entries(a.coste))COMERCIO.quitar(s,id,n)
  obra(s,p)[a.capa][clave(x,y)]=a.id
  return bien(a.n+' en su sitio.')
 }
 function quitar(s,p,x,y){
  const o=obra(s,p)
  if(!o||!contiene(p,x,y))return error('Fuera de la parcela.')
  for(const c of capas){
   const k=c==='pieza'?ancla(o,x,y):clave(x,y),a=PIEZAS[o[c][k]]
   if(!a)continue
   // Ensayar la devolución completa con el límite que aplique Comercio a cada objeto.
   const copia={bolsa:{...s.bolsa}}
   for(const [id,n] of Object.entries(a.coste)){
    if(!COMERCIO.dar(copia,id,Math.ceil(n/2)))return error('Haga espacio en la mochila.')
   }
   Object.assign(s.bolsa,copia.bolsa)
   delete o[c][k]
   if(a.id==='conuco')delete o.siembra[k]
   return bien('Retiró '+a.n.toLowerCase()+'.')
  }
  return error('Aquí no hay nada que quitar.')
 }
 function recoger(s,lugar,r,dia){
  const l=mapa(lugar),fallo=msg=>({...error(msg),n:0})
  if(!entero(dia)||!r||!l?.recursos?.some(b=>mismo(b,r.x,r.y)&&r.tipo===b.tipo))return fallo('Aquí no hay materiales.')
  const k=punto(l,r),d=s.recogido?.[k]
  if(entero(d)&&dia-d<3)return fallo('Vuelva en '+(3-dia+d)+(dia-d===2?' día.':' días.'))
  const n=2+Math.abs(r.x*7+r.y*11+dia)%3
  if(!COMERCIO.dar(s,r.tipo,n))return fallo('No cabe en la mochila.')
  s.recogido??={}
  s.recogido[k]=dia
  return {...bien('Recogió '+nombre(r.tipo).toLowerCase()+' x'+n+'.'),n}
 }

 // Inundar el espacio entre paredes. Los muebles ocupan suelo, pero no dividen cuartos.
 function casas(s,p){
  const o=obra(s,p),lista=[],vistos=new Set()
  if(!o)return lista
  for(let y=p.y;y<p.y+p.h;y++)for(let x=p.x;x<p.x+p.w;x++){
   const k=clave(x,y)
   if(vistos.has(k)||pared(o.pieza[k]))continue
   const casillas=[k]
   vistos.add(k)
   let abierta=false,entrada=false,piso=true,techo=true,confort=0,luz=0,cama=0
   for(const c of casillas){
    const [i,j]=xy(c),a=PIEZAS[o.pieza[c]]
    if(!o.piso[c])piso=false
    if(!o.techo[c])techo=false
    if(a){
     confort+=a.confort
     if(a.luz)luz++
     if(a.id==='cama'||a.id==='chinchorro')cama++
    }
    for(const [u,v] of pasos){
     const b=clave(i+u,j+v)
     if(!contiene(p,i+u,j+v))abierta=true
     else if(pared(o.pieza[b])){
      if(puerta(o.pieza[b]))entrada=true
     }else if(!vistos.has(b)){
      vistos.add(b)
      casillas.push(b)
     }
    }
   }
   if(abierta)continue
   const falta=[]
   if(!entrada)falta.push('puerta')
   if(casillas.length<6)falta.push('6 casillas')
   if(!piso)falta.push('piso')
   if(!techo)falta.push('techo')
   if(!cama)falta.push('cama')
   if(!luz)falta.push('luz')
   lista.push({casillas,confort,luz,cama,ok:!falta.length,falta})
  }
  return lista
 }
 function descansar(s,p){
  if(!casas(s,p).some(c=>c.ok))return error('Hace falta una casa habitable.')
  for(const grupo of [s.heroes,s.team,s.reserve])for(const m of grupo||[])m.hp=m.max
  return bien('¡Amanecieron como nuevos!')
 }
 function sembrar(s,p,x,y,m){
  const o=obra(s,p),k=clave(x,y)
  if(!entero(m)||o?.pieza[k]!=='conuco')return error('Elija un conuco.')
  if(k in o.siembra)return error('Ya sembró aquí.')
  if(!COMERCIO.quitar(s,'semilla-maiz'))return error('Le falta semilla de maíz.')
  o.siembra[k]=m
  return bien('Sembró maíz. Vuelva en dos meses.')
 }
 // El calendario de la aventura pasa de diciembre a enero. También admite meses absolutos.
 function etapa(o,k,m){
  const d=o.siembra[k]
  if(d==null)return 0
  const edad=m<d&&m<=12&&d<=12?m+12-d:m-d
  return Math.min(3,Math.max(1,edad+1))
 }
 function cosechar(s,p,x,y,m){
  const o=obra(s,p),k=clave(x,y)
  if(!entero(m)||o?.pieza[k]!=='conuco'||!(k in o.siembra))return error('Primero siembre maíz.')
  if(etapa(o,k,m)<3)return error('El maíz sigue creciendo.')
  const id=COMERCIO.OBJETOS.maiz?'maiz':'cachapa'
  if(!COMERCIO.dar(s,id,3))return error('Haga espacio en la mochila.')
  delete o.siembra[k]
  return bien('¡Cosecha lista! '+nombre(id)+' x3.')
 }
 function vecinoNuevo(s,p,candidatos,dia){
  const o=obra(s,p)
  if(!o||!entero(dia))return error('Revise la parcela.')
  if(!o.vecino){
   if(!casas(s,p).some(c=>c.ok&&c.confort>=12&&c.cama>=2))return error('Hacen falta dos camas y 12 de confort en una casa habitable.')
   const v=candidatos?.find(b=>b?.id&&b.nombre&&!Object.values(s.obras).some(t=>t.vecino?.id===b.id))
   if(!v)return error('Por ahora nadie busca casa.')
   o.vecino={id:v.id,nombre:v.nombre,desde:dia}
   return {...bien(v.nombre+' se mudó a su casa.'),vecino:o.vecino}
  }
  const v=o.vecino,d=s.regalosObra?.[p.id]??v.desde
  if(dia-d<5)return error(v.nombre+' le manda saludos.')
  if(!COMERCIO.dar(s,'madera',2))return error('Haga espacio para el regalo.')
  s.regalosObra??={}
  s.regalosObra[p.id]=dia-(dia-v.desde)%5
  return {...bien(v.nombre+' le regaló madera x2.'),vecino:v,regalo:'madera'}
 }

 // El mundo comparte la cámara del motor. El panel, en cambio, usa píxeles de pantalla.
 let panel=null
 function variante(a,o,x,y){
  let [col,fila]=a.celda
  if(!o)return col
  const abajo=clave(x,y+1)
  if(fila===1||fila===2){
   if(pared(o.pieza[abajo]))return col-col%6+2
   if(puerta(a.id)&&Math.abs(s.x-x)+Math.abs(s.y-y)<=1)col++
  }else if(a.capa==='techo'&&!o.techo[abajo])col++
  else if(a.id==='conuco')col+=etapa(o,clave(x,y),typeof mes==='function'?mes():s.mes??0)
  else if((a.id==='fogon'||a.id==='hoguera')&&!motion.matches)col+=Math.floor(now()/320)%2
  return col
 }
 function dibujo(g,a,X,Y,col=a.celda[0],z=1){
  const fila=a.celda[1],w=32*a.w,bajo=a.capa==='piso'||a.id==='alfombra',h=bajo?32:48
  if(ART.obra){
   g.drawImage(ART.obra,col*32,fila*48+48-h,w,h,X,Y+(32-h)*z,w*z,h*z)
   return
  }
  const rect=(x,y,b,d,color)=>{
   g.fillStyle=color
   g.fillRect(X+x*z,Y+y*z,b*z,d*z)
  }
  const tono=['#bc885b','#bf7148','#9c9585','#dbad69','#ac7254','#659697','#847e82','#799754']
  if(bajo||fila===3){
   rect(0,0,32,32,'#563c3c')
   rect(1,1,30,30,fila===3?['#c7974f','#ad523b','#80939d'][col>>1]:tono[col])
   rect(2,3,28,2,'#ffecaa66')
   rect(1,16,30,2,'#45253455')
  }else if(fila<=2){
   rect(0,-12,32,44,'#563839')
   rect(1,-10,30,40,['#d3a855','#aa6e42','#87848a','#e5c595'][2*(fila-1)+(col>=6?1:0)])
   rect(0,-12,32,6,'#ffe2a1')
   if(col%6===1)rect(7,1,18,14,'#33526a')
   if(col%6>=3)rect(6,-2,20,34,col%6===4?'#251d34':'#794632')
   if(col%6===3)rect(20,14,3,3,'#ffda80')
  }else if(a.id==='conuco'){
   rect(1,1,30,30,'#774838')
   for(const x of [6,15,24]){
    rect(x,4,3,24,'#ad7050')
    if(col>5)rect(x,17-(col-5)*6,4,(col-5)*6,col===8?'#ffd766':'#9bc455')
   }
  }else{
   rect(2,21,w-4,9,'#26193088')
   rect(4,4,w-8,23,'#573844')
   rect(6,5,w-12,18,tono[col%8])
   rect(4,1,w-8,6,a.luz?'#ffcd53':'#f1bb76')
   if(a.luz)rect(12,-8,8,16,'#fff0a0')
   if(a.id==='cama'||a.id==='chinchorro')rect(6,4,14,10,'#fff2cb')
  }
 }
 function mundo(g,cam,a,o,k){
  const [x,y]=xy(k),X=x*32,Y=y*32,cx=cam?.x||0,cy=cam?.y||0
  if(X+a.w*32<=cx||X>=cx+640||Y+32<=cy||Y-16>=cy+416)return
  // paintWorld ya traslada el contexto. Una vista independiente puede pasar un lienzo sin trasladar.
  const t=g.getTransform?.(),trasladado=cam?.mundo||t&&Math.abs(t.e+cx)<.5&&Math.abs(t.f+cy)<.5
  dibujo(g,a,trasladado?X:X-cx,trasladado?Y:Y-cy,variante(a,o,x,y))
 }
 function recorrer(l,c,f){
  for(const p of mapa(l)?.parcelas||[]){
   const o=obra(s,p)
   if(o)for(const [k,id] of Object.entries(o[c]))f(PIEZAS[id],o,k,p)
  }
 }
 function pintarPiso(g,l,cam){
  if(!ART.obra&&mapa(l)?.parcelas?.length)pide('obra')
  g.save()
  recorrer(l,'piso',(a,o,k)=>mundo(g,cam,a,o,k))
  g.restore()
 }
 function figuras(l){
  const r=[]
  recorrer(l,'pieza',(a,o,k)=>{
   const [,y]=xy(k)
   r.push({base:y*32+(a.solida?28:1),pinta(g,cam){
    g.save()
    mundo(g,cam,a,o,k)
    g.restore()
   }})
  })
  return r
 }
 function luces(l){
  const r=[]
  recorrer(l,'pieza',(a,o,k)=>{
   if(!a.luz)return
   const [x,y]=xy(k)
   r.push({x:x*32+16,y:y*32+8,r:a.luz})
  })
  return r
 }
 function cubierta(o,dentro){
  if(dentro?.casillas)return new Set(dentro.casillas)
  const {x,y}=Number.isInteger(dentro?.x)&&!dentro.w?dentro:s,k=clave(x,y)
  const r=new Set()
  if(dentro===false||!o.techo[k])return r
  r.add(k)
  for(const b of r){
   const [i,j]=xy(b)
   for(const [u,v] of pasos){
    const c=clave(i+u,j+v)
    if(o.techo[c]&&!r.has(c))r.add(c)
   }
  }
  return r
 }
 function pintarTecho(g,l,cam,dentro){
  if(panel&&!panel.techos)return
  g.save()
  const alpha=g.globalAlpha
  let anterior,tenue
  recorrer(l,'techo',(a,o,k)=>{
   if(o!==anterior){
    tenue=cubierta(o,dentro)
    anterior=o
   }
   g.globalAlpha=tenue.has(k)?alpha*.18:alpha
   // En el mapa el techo va una altura por encima de los muros, con su alero: así se ve la fachada.
   const alto=cam?.mundo?26:0,[x,y]=xy(k)
   g.save();g.translate(0,-alto);mundo(g,cam,a,o,k);g.restore()
   if(alto&&!o.techo[clave(x,y+1)]){g.save();g.globalAlpha*=.38;g.fillStyle='#1a1030';g.fillRect(x*32,y*32+32-alto,32,5);g.restore()}
  })
  g.restore()
 }

 // Bandeja de obra. Un mismo rectángulo pinta cada botón y recibe el toque.
 const catalogo=grupos.map(g=>Object.values(PIEZAS).filter(a=>a.grupo===g))
 const limitar=(n,a,b)=>Math.max(a,Math.min(b,n))
 const lista=()=>catalogo[panel.tab]
 const actual=()=>lista()[panel.indice]
 const verde='#93ffd2',rojo='#ff9786'
 function abrir(lugar,p){
  const l=mapa(lugar)
  if(!p||!l?.parcelas?.some(q=>q.id===p.id))return false
  if(!obra(s,p))preparar(s)
  pide('obra')
  panel={l,p,x:limitar(s.x??p.x,p.x,p.x+p.w-1),y:limitar(s.y??p.y,p.y,p.y+p.h-1),
   tab:0,indice:0,techos:true,aviso:'',casa:false,cam:{x:0,y:0}}
  return true
 }
 function cerrar(){panel=null}
 function cambiar(tab,indice){
  panel.tab=tab
  panel.indice=(indice+lista().length)%lista().length
  panel.aviso=''
  panel.casa=false
  sound('menu')
 }
 function mover(dx,dy){
  if(!panel)return false
  const {p,x,y}=panel
  panel.x=limitar(x+dx,p.x,p.x+p.w-1)
  panel.y=limitar(y+dy,p.y,p.y+p.h-1)
  panel.aviso=''
  panel.casa=false
  return true
 }
 function ocupadas(){
  const gente=typeof vecinos==='undefined'?panel.l.gente||[]:vecinos
  return new Set([...gente,...(panel.l.cofres||[]),...(s.fieras||[]),s].map(b=>clave(b.x,b.y)))
 }
 function actuar(retirar){
  if(!panel)return false
  if(panel.casa){panel.casa=false;return true}
  const {p,x,y}=panel,r=retirar?quitar(s,p,x,y):poner(s,p,x,y,actual(),ocupadas())
  panel.aviso=r.msg
  panel.error=!r.ok
  sound(r.ok?'win':'menu')
  return true
 }
 const aceptar=()=>actuar(false)
 function techos(){
  panel.techos=!panel.techos
  panel.casa=false
  panel.aviso=''
 }
 function tecla(k){
  if(!panel)return false
  k=k.toLowerCase()
  if(/^[1-5]$/.test(k))cambiar(+k-1,0)
  else if(k==='q'||k==='e')cambiar(panel.tab,panel.indice+(k==='q'?-1:1))
  else if(k==='x')actuar(true)
  else if(k==='t')techos()
  else if(k==='c')panel.casa=!panel.casa
  else return false
  return true
 }
 function informe(){
  const c=casas(s,panel.p).sort((a,b)=>a.falta.length-b.falta.length||b.confort-a.confort)[0]
  if(!c)return ['Cierre un cuarto con muros y puerta.','Deje al menos 6 casillas adentro.','Ponga piso, techo, cama y luz.']
  const v=obra(s,panel.p).vecino
  return [c.ok?'¡Ya puede descansar aquí!':'Falta '+c.falta.join(', ')+'.',
   c.casillas.length+' casillas · Camas '+c.cama+' · Confort '+c.confort,
   v?'Aquí vive '+v.nombre+'.':'Para un vecino, 2 camas y 12 de confort.']
 }
 function coste(a){
  const datos=Object.entries(a.coste).map(([id,n])=>nombre(id)+' '+n+' (lleva '+COMERCIO.tener(s,id)+')')
  if(a.plano&&!COMERCIO.tener(s,a.plano))datos.unshift('Falta el plano')
  return datos.join(' · ')
 }
 function dice(){
  if(!panel)return ''
  const {p,x,y,tab,aviso,casa}=panel
  return casa?informe().join(' '):[p.nombre,grupos[tab],actual().n,coste(actual()),'Casilla '+x+', '+y,aviso].filter(Boolean).join('. ')
 }
 function texto(n,x,y,w,color=cream,k=narrow()?3:2){
  ctx.save()
  ctx.font='bold '+11*k+'px system-ui'
  const ancho=typeof font!=='undefined'&&font&&ART.fuente?(font.glyph[0]+1)*k*[...n].length:ctx.measureText(n).width
  ctx.translate(Math.round(x),Math.round(y+5*k))
  if(ancho>w)ctx.scale(w/ancho,1)
  pixelText(n,0,0,{align:'center',color,escala:k})
  ctx.restore()
 }
 // Si la bandeja taparía el terreno, abrir una vista de detalle desplazable.
 // En el teléfono cada casilla de esa vista mide 40 px, incluidos los bordes.
 function vistaObra(){
  const {cam,p,x,y}=panel,X=p.x*32-cam.x,Y=p.y*32-cam.y
  if(!narrow()&&X>=0&&Y>=0&&X+p.w*32<=640&&Y+p.h*32<=256)
   return {X,Y,t:32,i:p.x,j:p.y,w:p.w,h:p.h}
  const t=40,w=Math.min(p.w,13),h=Math.min(p.h,6)
  const i=limitar(panel.i??x-6,Math.max(p.x,x-w+1),Math.min(x,p.x+p.w-w))
  const j=limitar(panel.j??y-3,Math.max(p.y,y-h+1),Math.min(y,p.y+p.h-h))
  panel.i=i
  panel.j=j
  return {X:320-w*20,Y:128-h*20,t,i,j,w,h,detalle:true}
 }
 function botones(v){
  const r=[],{tab,indice,techos:ver,p}=panel
  function agregar(x,y,w,h,n,hacer,activo=false,a){r.push({x,y,w,h,n,hacer,activo,a})}
  grupos.forEach((g,i)=>agregar(i*128,256,128,40,g,()=>cambiar(i,0),i===tab))
  const l=lista(),inicio=Math.floor(indice/10)*10
  agregar(0,296,50,48,'<',()=>tecla('q'))
  agregar(590,296,50,48,'>',()=>tecla('e'))
  l.slice(inicio,inicio+10).forEach((a,i)=>agregar(50+i*54,296,54,48,a.n,()=>cambiar(tab,inicio+i),indice===inicio+i,a))
  const acciones=[aceptar,()=>actuar(true),techos,()=>{panel.casa=true},cerrar]
  const nombres=['Poner','Quitar',ver?'Techo sí':'Techo no','Casa','Salir']
  nombres.forEach((n,i)=>agregar(i*128,376,128,40,n,acciones[i],i===2&&ver))
  if(v.detalle){
   if(v.w<p.w){
    agregar(4,104,48,48,'<',()=>mover(-1,0))
    agregar(588,104,48,48,'>',()=>mover(1,0))
   }
   if(v.h<p.h){
    agregar(588,8,48,48,'^',()=>mover(0,-1))
    agregar(588,200,48,48,'v',()=>mover(0,1))
   }
  }
  return r
 }
 function tocar(x,y){
  if(!panel)return false
  if(panel.casa){panel.casa=false;return true}
  const v=vistaObra(),b=botones(v).find(b=>contiene(b,Math.floor(x),Math.floor(y)))
  if(b)b.hacer()
  else{
   const i=Math.floor((x-v.X)/v.t),j=Math.floor((y-v.Y)/v.t)
   if(i>=0&&j>=0&&i<v.w&&j<v.h){
    const dx=v.i+i-panel.x,dy=v.j+j-panel.y
    if(dx||dy)mover(dx,dy)
    else aceptar()
   }
  }
  return true
 }
 function cuadricula(v){
  const {p,x,y,techos}=panel,{X,Y,t,i,j,w,h,detalle}=v
  const o=obra(s,p),a=actual(),gente=ocupadas(),z=t/32
  const u=X+(x-i)*t,b=Y+(y-j)*t
  const valido=!comprobar(s,p,x,y,a,gente),color=valido?verde:rojo
  ctx.save()
  ctx.beginPath()
  ctx.rect(X,Y,t*w,t*h)
  ctx.clip()
  if(detalle){
   const tierra=ART['lugar-'+s.lugar+'-suelo']
   if(tierra)ctx.drawImage(tierra,i*32,j*32,w*32,h*32,X,Y,w*t,h*t);else box(X,Y,t*w,t*h,'#466455')
   for(const c of ['piso','pieza','techo']){
    if(c==='techo'&&!techos)continue
    ctx.globalAlpha=c==='techo'?.65:1
    for(const [k,id] of Object.entries(o[c])){
     const [cx,cy]=xy(k),pieza=PIEZAS[id]
     dibujo(ctx,pieza,X+(cx-i)*t,Y+(cy-j)*t,variante(pieza,o,cx,cy),z)
    }
   }
   ctx.globalAlpha=1
   for(const k of gente){
    const [cx,cy]=xy(k),px=X+(cx-i)*t,py=Y+(cy-j)*t
    box(px+10,py+10,20,22,'#251935')
    box(px+13,py+13,14,16,mismo(s,cx,cy)?gold:cream)
   }
  }
  for(let n=0;n<=w;n++)box(X+n*t,Y,1,h*t,'#fffada77')
  for(let n=0;n<=h;n++)box(X,Y+n*t,w*t,1,'#fffada77')
  ctx.globalAlpha=.7
  dibujo(ctx,a,u,b,variante(a,o,x,y),z)
  ctx.globalAlpha=1
  const ancho=Math.min(a.w,i+w-x)*t
  box(u,b,ancho,t,valido?'#3eff853d':'#ff343472')
  for(const d of [0,t-3])box(u,b+d,ancho,3,color)
  for(const d of [0,ancho-3])box(u+d,b,3,t,color)
  ctx.restore()
 }
 function pintar(cam){
  if(!panel)return
  panel.cam=cam||panel.cam
  const v=vistaObra()
  ctx.save()
  ctx.imageSmoothingEnabled=false
  if(v.detalle)box(0,0,640,256,'#14102299')
  cuadricula(v)
  box(0,256,640,160,'#20182e')
  for(const {x,y,w,h,n,activo,a} of botones(v)){
   marco(x,y,w,h,activo?verde:'#b98858')
   if(activo)box(x+5,y+5,w-10,h-10,'#255052')
   if(a){
    const z=a.w===2?.625:.75
    dibujo(ctx,a,x+w/2-16*a.w*z,y+42-32*z,a.celda[0],z)
   }else texto(n,x+w/2,y+h/2,w-14,activo?verde:cream)
  }
  const a=actual()
  if(panel.aviso&&panel.error)texto(panel.aviso,320,360,610,rojo)
  else{
   texto(a.n,117,360,220,gold,2)
   texto(coste(a),435,360,398,cream,2)
  }
  if(panel.casa){
   box(0,0,640,416,'#130d24bb')
   marco(20,88,600,240)
   texto('Casa',320,119,560,gold)
   informe().forEach((n,i)=>texto(n,320,164+i*38,556,cream))
   marco(214,265,212,48,verde)
   texto('Volver',320,289,180,verde)
  }
  ctx.restore()
 }
 return {PIEZAS,preparar,parcelaEn,poner,quitar,solida,recoger,casas,descansar,sembrar,cosechar,vecinoNuevo,
  get abierto(){return !!panel},abrir,cerrar,pintar,mover,aceptar,tocar,dice,tecla,pintarPiso,figuras,pintarTecho,luces}
})()
