'use strict'
const JUEGOS=(()=>{
 const nombres={bolas:'Bolas criollas',domino:'Dominó',perinola:'Perinola'}
 const tiros=['Sencilla','Doble vuelta','Por detrás'],sillas=['Usted','Don Cheo','Su pareja','Don Luis']
 const limite=(n,a,b)=>Math.max(a,Math.min(n,b)),azar=a=>a[Math.floor(Math.random()*a.length)]
 const ciclo=(i,n)=>(i%n+n)%n,onda=u=>1-Math.abs(ciclo(u,2)-1)
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 let j=null
 function abrir(cual,{rival='',nivel=1,apuesta=0}={}){
  if(!Object.hasOwn(nombres,cual))return
  j={cual,rival,nivel:limite(Math.round(Number(nivel)||0),0,2),apuesta,
   fase:'inicio',desde:now(),lento:motion.matches,tantos:0,racha:0,mejor:0}
  if(cual==='bolas'){
   j.mano=1
   j.marcador=[0,0]
   mano(0)
  }else if(cual==='domino')repartir()
  else{
   Object.assign(j,{vidas:3,tiro:0,variante:0,aciertos:0,cuerda:[],voz:'Logre 3 de 5 o pierde una vida'})
   preparar()
  }
 }
 function cerrar(){j=null}
 function fase(f,ms=0){
  j.fase=f
  j.desde=now()
  j.hasta=j.desde+ms
 }
 function final(gana,voz){
  fase('fin')
  j.voz=voz
  j.resultado={cual:j.cual,gana,tantos:j.tantos,rival:j.rival,racha:j.mejor,
   cacao:gana?[15,25,40][j.nivel]:[5,7,10][j.nivel]}
 }
 function racha(acierto){
  j.racha=acierto?j.racha+1:0
  j.mejor=Math.max(j.mejor,j.racha)
 }

 // El patio se simula en planta. Sólo se acorta el eje vertical al dibujarlo.
 const salida={x:56,y:150},roce=164
 const altura=y=>108+Math.round(y*.7)
 const alcance=f=>60+f*540
 function mano(sale){
  Object.assign(j,{bolas:[],quedan:[4,4],sale,turno:sale,angulo:0,voz:'Dos manos · Gana quien llegue a 5'})
  apuntar()
 }
 function apuntar(){
  j.bocha=false
  j.fuerza=.6
  j.angulo=0
  fase(j.turno?'piensa':'direccion',1750)
 }
 function cerca(bolas,lado){
  return bolas.filter(b=>b.lado===lado).sort((a,b)=>dist(a,bolas[0])-dist(b,bolas[0]))
 }
 function cuenta(bolas){
  const m=bolas[0],a=cerca(bolas,0),b=cerca(bolas,1)
  const d=p=>p?dist(p,m):Infinity
  return [a.filter(p=>d(p)<d(b[0])).length,b.filter(p=>d(p)<d(a[0])).length]
 }
 function siguiente(bolas,quedan,ultimo){
  if(!quedan[0]&&!quedan[1])return -1
  if(!quedan[0])return 1
  if(!quedan[1])return 0
  if(bolas.length===1)return ultimo
  const [a,b]=cuenta(bolas)
  return a?1:b?0:ultimo
 }
 function soltar(angulo,metros,bocha){
  const m=!j.bolas.length,v=bocha?490:Math.sqrt(2*roce*metros)
  if(!m)j.quedan[j.turno]--
  const aire=bocha?Math.max(0,metros-14)/v:0
  j.bolas.push({...salida,lado:m?-1:j.turno,r:m?7:12,vx:v*Math.cos(angulo),vy:v*Math.sin(angulo),aire,vuelo:aire})
  j.voz=(j.turno?'Rival':'Usted')+' · '+(m?'Va el mingo':bocha?'¡Bochazo!':'Arrime')
  j.reloj=now()
  fase('rodando')
 }
 function rivalBolas(){
  if(!j.bolas.length)return soltar((Math.random()-.5)*.4,330+Math.random()*134,false)
  const m=j.bolas[0],p=cerca(j.bolas,0)[0]
  const bocha=p&&cuenta(j.bolas)[0]&&dist(p,m)<44&&Math.random()<[.14,.42,.7][j.nivel]
  const blanco=bocha?p:m,error=[84,44,19][j.nivel]
  const dx=blanco.x-salida.x+(Math.random()-.5)*error*2,dy=blanco.y-salida.y+(Math.random()-.5)*error
  soltar(Math.atan2(dy,dx),Math.max(35,Math.hypot(dx,dy)- (bocha?0:12)),bocha)
 }
 function pared(b){
  for(const [e,v,min,max] of [['x','vx',26+b.r,614-b.r],['y','vy',b.r,300-b.r]]){
   if(b[e]<min||b[e]>max){
    b[e]=limite(b[e],min,max)
    b[v]=(b[e]===min?1:-1)*Math.abs(b[v])*.73
   }
  }
 }
 function choque(a,b){
  const d=dist(a,b),solape=a.r+b.r-d
  if(solape<=0||a.aire||b.aire)return
  const x=d?(a.x-b.x)/d:1,y=d?(a.y-b.y)/d:0
  const ma=a.r**2,mb=b.r**2,u=mb/(ma+mb),v=1-u
  a.x+=solape*x*u
  a.y+=solape*y*u
  b.x-=solape*x*v
  b.y-=solape*y*v
  const golpe=((b.vx-a.vx)*x+(b.vy-a.vy)*y)*1.91
  if(golpe<=0)return
  a.vx+=golpe*x*u
  a.vy+=golpe*y*u
  b.vx-=golpe*x*v
  b.vy-=golpe*y*v
 }
 function paso(){
  for(const b of j.bolas){
   b.x+=b.vx*.01
   b.y+=b.vy*.01
   if(b.aire){
    b.aire=Math.max(0,b.aire-.01)
    if(!b.aire){
     b.vx*=.53
     b.vy*=.53
    }
   }else{
    const v=Math.hypot(b.vx,b.vy),k=v?Math.max(0,1-roce*.01/v):0
    b.vx*=k
    b.vy*=k
   }
   pared(b)
  }
  j.bolas.forEach((b,i)=>{
   for(let k=0;k<i;k++)choque(b,j.bolas[k])
  })
  for(const b of j.bolas)pared(b)
  return j.bolas.some(b=>b.vx||b.vy||b.aire)
 }
 function quietas(){
  const [a,b]=cuenta(j.bolas),turno=siguiente(j.bolas,j.quedan,j.turno)
  if(turno!==-1){
   j.turno=turno
   j.voz=j.bolas.length===1?'¡A pegarse al mingo!':a?azar(['¡Esa es suya!','¡Qué arrime, vale!']):b?azar(['La tiene el rival','¡A buscar ese mingo!']):'¡Parejitas!'
   apuntar()
   return
  }
  j.marcador[0]+=a
  j.marcador[1]+=b
  j.tantos=j.marcador[0]
  racha(a>0)
  j.voz=a?'¡Usted suma '+a+'!':b?'El rival suma '+b:'¡Mano pareja!'
  if(j.mano===2||Math.max(...j.marcador)>=5){
   const [u,r]=j.marcador
   final(u>r,j.voz+' · '+(u===r?'Empate':u>r?'¡Ganó!':'Ganó el rival'))
  }else{
   if(a||b)j.sale=a?0:1
   fase('mano',2800)
  }
 }
 function potencia(){
  return j.manual??onda((now()-j.desde)/1900)
 }

 // Las piedras sobre la mesa quedan orientadas desde la punta izquierda a la derecha.
 const suma=p=>p[0]+p[1]
 function repartir(){
  const pozo=[]
  for(let a=0;a<=6;a++)for(let b=a;b<=6;b++)pozo.push([a,b])
  for(let i=27;i;i--){
   const k=Math.floor(Math.random()*(i+1)),p=pozo[i]
   pozo[i]=pozo[k]
   pozo[k]=p
  }
  j.manos=sillas.map((_,i)=>pozo.slice(i*7,i*7+7))
  j.pasos=sillas.map(()=>new Set())
  j.mesa=[]
  j.inicio=14
  j.pases=0
  j.turno=j.manos.findIndex(m=>m.some(p=>suma(p)===12))
  j.voz='Sale la cochina · Doble seis'
  turnoDomino()
 }
 function puntas(mesa){return mesa.length?[mesa[0][0],mesa.at(-1)[1]]:[6,6]}
 function legales(mesa,p){
  if(!mesa.length)return suma(p)===12?[0]:[]
  const [a,b]=puntas(mesa),l=[]
  if(p.includes(a))l.push(0)
  if(a!==b&&p.includes(b))l.push(1)
  return l
 }
 function jugadas(){
  return j.manos[j.turno].flatMap((p,i)=>legales(j.mesa,p).map(lado=>({i,lado})))
 }
 function turnoDomino(){
  const posibles=jugadas()
  if(!posibles.length)return fase('paso',2150)
  if(j.turno)return fase('piensa',3000)
  j.indice=posibles[0].i
  j.lado=posibles[0].lado
  fase('elegir')
 }
 function elegirPiedra(i,lado){
  j.indice=i
  const l=legales(j.mesa,j.manos[0][i])
  j.lado=l.includes(lado)?lado:l[0]??0
 }
 function pensar(){
  const jug=jugadas(),t=j.turno,m=j.manos[t],p=puntas(j.mesa)
  let mejor=-Infinity,elegida
  for(const op of jug){
   const ficha=m[op.i],sale=suma(ficha)-p[op.lado]
   const peso=t===2?1:j.nivel,proximo=j.pasos[(t+1)%4],socio=j.pasos[(t+2)%4]
   const valor=Math.random()*[17,6,2][peso]+suma(ficha)*.6+(ficha[0]===ficha[1]?3:0)
    +peso*(m.filter(d=>d.includes(sale)).length+(proximo.has(sale)?5:0)-(socio.has(sale)?2:0))
   if(valor>mejor){
    mejor=valor
    elegida=op
   }
  }
  return elegida
 }
 const peso=mano=>mano.reduce((n,p)=>n+suma(p),0)
 function puntos(manos){
  const total=[0,0]
  manos.forEach((m,i)=>total[i%2]+=peso(m))
  return total
 }
 function contar(){
  if(j.cuentaTurno===4)return finDomino(true)
  const t=j.cuentaTurno++
  j.voz='¡Tranca! '+sillas[t]+' · '+peso(j.manos[t])+' tantos'
  fase('cuenta',4100)
 }
 function finDomino(tranca){
  const [a,b]=puntos(j.manos)
  const lado=tranca?(a===b?-1:a<b?0:1):j.turno%2
  j.tantos=lado===0?b:0
  j.cuenta=[a,b]
  const fin=lado<0?'Empate':lado===0?'¡Ganaron! +'+b:'Ganan ellos +'+a
  final(lado===0,(tranca?'¡Tranca! '+a+' a '+b:'¡Dominó!')+' · '+fin)
 }
 function jugar(op){
  const t=j.turno,m=j.manos[t],nombre=sillas[t]
  if(!op){
   for(const n of puntas(j.mesa))j.pasos[t].add(n)
   j.voz=nombre+' · ¡Paso!'
   if(!t)racha(false)
   if(++j.pases===4){
    j.cuentaTurno=0
    return contar()
   }
  }else{
   const {i,lado}=op,p=m[i]
   if(!p||!legales(j.mesa,p).includes(lado))return
   const n=puntas(j.mesa)[lado],otro=suma(p)-n
   m.splice(i,1)
   if(lado)j.mesa.push([n,otro])
   else{
    if(j.mesa.length)j.inicio--
    j.mesa.unshift([otro,n])
   }
   j.inicio=limite(j.inicio,0,28-j.mesa.length)
   j.pases=0
   j.voz=nombre+' · '+p.join('-')+' · '+(j.mesa.length===1?'¡La cochina!':p[0]===p[1]?'¡Doble!':azar(['¡Va con cariño!','¡Ahí va!','¡Juegue, compadre!','¡Ojo al cierre!']))
   if(!t)racha(true)
   if(!m.length)return finDomino(false)
  }
  j.turno=(t+1)%4
  turnoDomino()
 }

 // Cuatro tandas de cinco. Cada tanda con menos de tres aciertos cuesta una vida.
 function preparar(){
  fase('impulso')
  j.inicioTiro=j.desde
  j.manual=j.lento?.5:null
 }
 function impulsar(){
  j.impulso=potencia()
  const error=Math.abs(j.impulso-.68)
  j.duracion=2090+j.impulso*560
  j.centro=.76
  j.margen=Math.max(.034,.151-j.nivel*.018-j.variante*.02-j.racha*.007-error*.092)
  j.manual=j.lento?0:null
  fase('vuelo')
 }
 function avance(){return j.manual??limite((now()-j.desde)/j.duracion,0,1)}
 function ensartar(){
  const u=avance(),ok=Math.abs(u-j.centro)<=j.margen
  j.voz=ok?azar(['¡De taquito!','¡Qué pulso!','¡Derechita!']):u<j.centro?'Se adelantó':'Se le fue'
  j.ok=ok
  j.tiro++
  racha(ok)
  if(ok){
   j.aciertos++
   j.tantos+=j.variante+1
   j.voz+=' +'+(j.variante+1)
  }
  if(j.tiro%5===0){
   if(j.aciertos<3)j.vidas--
   j.voz=(j.aciertos<3?'Pierde una vida':'¡Tanda ganada!')+' · '+j.aciertos+' de 5'
  }
  fase('reposo',Math.max(1450,4000-(now()-j.inicioTiro),j.lento?0:3260-u*j.duracion))
 }
 function actualizar(){
  const t=now()
  if(j.fase==='rodando'){
   while(j.reloj+10<=t){
    j.reloj+=10
    if(!paso())return quietas()
   }
  }else if(j.fase==='vuelo'&&avance()>=1)ensartar()
  else if(t>=j.hasta){
   if(j.fase==='piensa'){
    if(j.cual==='bolas')rivalBolas()
    else jugar(pensar())
   }else if(j.fase==='paso')jugar()
   else if(j.fase==='cuenta')contar()
   else if(j.fase==='mano'){
    j.mano++
    mano(j.sale)
   }else if(j.fase==='reposo'){
    if(!j.vidas||j.tiro===20)return final(j.vidas>0,j.vidas?'¡Qué pulso, compadre!':'Se acabaron las vidas')
    if(j.tiro%5===0)j.aciertos=0
    preparar()
   }
  }
 }
 function mover(dx,dy){
  if(!j)return false
  actualizar()
  const d=Math.sign(dx||-dy)
  if(j.fase==='direccion'){
   if(dy&&j.bolas.length)j.bocha=!j.bocha
   j.angulo=limite(j.angulo+dx*.034,-.86,.86)
  }else if(j.fase==='fuerza')j.manual=limite(potencia()+d*.025,0,1)
  else if(j.fase==='elegir'){
   if(dx)elegirPiedra(ciclo(j.indice+dx,j.manos[0].length),j.lado)
   else if(dy)elegirPiedra(j.indice,dy>0?1:0)
  }else if(j.fase==='impulso'){
   if(dx)j.variante=ciclo(j.variante+dx,3)
   if(dy)j.manual=limite(potencia()-dy*.05,0,1)
  }else if(j.fase==='vuelo'&&j.lento)j.manual=limite(j.manual+d*.04,0,.99)
  return true
 }
 function aceptar(){
  if(!j)return false
  const antes=j.fase
  actualizar()
  if(antes!==j.fase)return true
  if(j.fase==='fin'){
   const r=j.resultado
   cerrar()
   api.alTerminar?.(r)
  }else if(j.fase==='cuenta')contar()
  else if(j.fase==='direccion'){
   j.manual=j.lento?j.fuerza:null
   fase('fuerza')
  }else if(j.fase==='fuerza')soltar(j.angulo,alcance(potencia()),j.bocha)
  else if(j.fase==='elegir')jugar({i:j.indice,lado:j.lado})
  else if(j.fase==='impulso')impulsar()
  else if(j.fase==='vuelo')ensartar()
  return true
 }
 function tecla(k){
  if(!j)return false
  const key=k.toLowerCase()
  if(key==='escape')cerrar()
  else if(['e','enter',' ','space'].includes(key))aceptar()
  else if(['arrowup','arrowdown','arrowleft','arrowright'].includes(key))
   mover((key==='arrowright')-(key==='arrowleft'),(key==='arrowdown')-(key==='arrowup'))
  else return false
  return true
 }
 const inicioFila=()=>320-39*j.manos[0].length
 const enPatio=(x,y)=>x>=26&&x<614&&y>=108&&y<318
 function apuntarDedo(x,y){
  const dx=Math.max(1,x-salida.x),dy=(y-altura(salida.y))/.7
  j.angulo=limite(Math.atan2(dy,dx),-.86,.86)
  j.fuerza=limite((Math.hypot(dx,dy)-60)/540,0,1)
 }
 function arrastrar(x,y){
  if(!j)return false
  if(j.fase==='direccion'&&enPatio(x,y))apuntarDedo(x,y)
  else if(['fuerza','impulso','vuelo'].includes(j.fase)&&y>=318&&y<366){
   if(j.fase!=='vuelo'||j.lento)j.manual=limite((x-130)/490,0,j.fase==='vuelo'?.99:1)
  }else return false
  return true
 }
 function tocar(x,y){
  if(!j)return false
  if(y<46&&x>=550){
   if(j.fase==='fin')aceptar()
   else cerrar()
   return true
  }
  if(j.fase==='fin'){
   if(y>=364)aceptar()
  }else if(j.fase==='elegir'&&y>=284&&y<366){
   const i=Math.floor((x-inicioFila())/78)
   if(j.manos[0][i])elegirPiedra(i,j.lado)
  }else if(y>=366){
   if(j.fase==='direccion'&&x<256&&j.bolas.length)mover(0,1)
   else if(j.fase==='elegir'){
    const lado=!j.mesa.length||x<320?0:1
    if(legales(j.mesa,j.manos[0][j.indice]).includes(lado)){
     j.lado=lado
     aceptar()
    }
   }else if(j.fase==='impulso'&&x<306)mover(x<153?-1:1,0)
   else aceptar()
  }else if(!arrastrar(x,y)&&['vuelo','impulso'].includes(j.fase))aceptar()
  return true
 }
 function dice(){
  if(!j)return ''
  let s=nombres[j.cual]+'. '+j.voz+'. '
  if(j.fase==='fin'){
   if(j.cual==='bolas')s+='Marcador '+j.marcador.join(' a ')+'. '
   return s+j.tantos+' tantos, '+j.resultado.cacao+' cacao. Acepte para salir.'
  }
  if(j.cual==='bolas'){
   s+='Mano '+j.mano+'. '+j.marcador.join(' a ')+'. Quedan '+j.quedan.join(' y ')+'. '
   if(j.fase==='direccion'||j.fase==='fuerza'){
    s+=(!j.bolas.length?'Mingo':j.bocha?'Bochar':'Arrimar')+'. Dirección '+Math.round(j.angulo*180/Math.PI)+' grados. '
    if(j.bolas.length){
     const m=j.bolas[0]
     s+='Mingo a '+Math.round(Math.atan2(m.y-150,m.x-56)*180/Math.PI)+' grados, fuerza '+Math.round(limite((dist(m,salida)-60)/540,0,1)*100)+'%. '
    }
    s+=j.fase==='direccion'?'Izquierda y derecha apuntan. Arriba o abajo cambia el tiro. Acepte para medir fuerza.':'Fuerza '+Math.round(potencia()*100)+'%. Flechas para ajustar. Acepte para lanzar.'
   }else s+=j.fase==='piensa'?'Juega el rival.':j.fase==='rodando'?'En juego.':'Fin de mano.'
  }else if(j.cual==='domino'){
   if(j.fase==='cuenta')return s+'Acepte para seguir contando.'
   s+='Puntas '+puntas(j.mesa).join(' y ')+'. '+sillas[j.turno]+'. '
   if(j.fase==='elegir'){
    const p=j.manos[0][j.indice],l=legales(j.mesa,p)
    s+='Su mano '+j.manos[0].map(p=>p.join('-')).join(', ')+'. Selección '+p.join('-')+'. '
    s+=l.length?(j.lado?'Derecha. ':'Izquierda. ')+(l.length>1?'Arriba o abajo cambia la punta. ':'')+'Acepte para jugar.':'No se puede jugar.'
   }else if(j.fase==='paso')s+='Paso automático.'
  }else{
   s+=j.vidas+' vidas. '+j.tantos+' tantos. Racha '+j.racha+'. '+tiros[j.variante]+'. '
   if(j.fase==='impulso')s+='Vale '+(j.variante+1)+'. Izquierda o derecha cambia el tiro. Impulso '+Math.round(potencia()*100)+'%. Busque 68% y acepte.'
   if(j.fase==='vuelo')s+='Ensarte al 76%. Va por '+Math.round(avance()*100)+'%. '+(j.lento?'Ajuste con las flechas.':'')
  }
  return s
 }

 // Pinceles compartidos. Las rampas van de la sombra al reflejo del barniz.
 const filo='#21192b',menta='#90efcb',miel=['#542930','#853e32','#bb5c35','#e8964c','#ffcb76']
 const coral=['#642441','#a52e43','#d74743','#fa7953','#ffcc82']
 const azul=['#183350','#1e5780','#248cb0','#62d6da','#d5fff1']
 const jade=['#163740','#1b5452','#2a7c63','#63ac63','#c3ce64']
 function texto(n,x,y,k=2,c=cream){
  pixelText(String(n),Math.round(x),Math.round(y+5*k),{align:'center',escala:k,color:c,sombra:true})
 }
 function boton(x,y,w,h,n,activo=false,apagado=false){
  const fondo=apagado?'#362941':activo?'#18524e':'#43334c'
  const borde=apagado?'#574258':activo?menta:'#c18a5a'
  box(x+2,y+2,w-4,h-4,filo)
  box(x+4,y+4,w-8,h-10,borde)
  box(x+6,y+6,w-12,h-14,fondo)
  const k=narrow()&&n.length*18<=w-18?3:2
  texto(n,x+w/2,y+h/2-1,k,apagado?'#b8a4ab':activo?menta:cream)
 }
 function cabecera(){
  box(0,0,640,46,filo)
  box(0,43,640,3,'#905039')
  box(0,43,640,1,gold)
  texto(nombres[j.cual],104,22,2,gold)
  if(j.cual==='bolas'){
   texto('Mano '+j.mano+'/2',272,22)
   esfera(358,23,10,azul)
   texto(j.marcador.join(' - '),414,22)
   esfera(470,23,10,coral)
   texto('A 5',514,22,2,gold)
  }else if(j.cual==='domino')texto('En parejas · Una mano',358,22)
  else{
   texto(j.tantos+' pts',248,22,2,menta)
   texto('Racha '+j.racha,368,22)
   texto('♥'.repeat(j.vidas),487,22,3,'#ff8368')
  }
  boton(550,0,90,44,'Salir')
 }
 function esfera(x,y,r,p){
  oval(ctx,x,y,r,r,filo)
  oval(ctx,x,y,r-2,r-2,p[0])
  oval(ctx,x-1,y-2,r-3,r-4,p[2])
  oval(ctx,x-r*.28,y-r*.38,r*.46,r*.36,p[3])
  box(Math.round(x-r*.48),Math.round(y-r*.58),r>8?4:3,3,p[4])
 }
 function madera(x,y,w,h){
  box(x,y,w,h,filo)
  box(x+2,y+2,w-4,h-4,miel[1])
  box(x+2,y+2,w-4,3,miel[4])
  box(x+2,y+5,w-4,5,miel[2])
  for(let i=8;i<w-10;i+=76){
   box(x+i,y+4,2,h-6,miel[0])
   box(x+i+4,y+6,3,3,filo)
   box(x+i+12,y+7,27,1,miel[3])
  }
 }
 function saman(x,y,k){
  for(const [a,b,c,d] of [[0,0,0,-28],[-1,-12,-36,-29],[0,-9,32,-34],[2,-22,14,-37]]){
   const linea=[[x+a*k,y+b*k],[x+c*k,y+d*k]]
   raya(linea,10*k,filo)
   raya(linea,7*k,miel[0])
   raya(linea.map(([a,b])=>[a-2*k,b]),2*k,miel[2])
  }
  for(const [a,b,r] of [[-40,-31,21],[-17,-36,27],[20,-35,31],[45,-31,19],[0,-43,26]]){
   const X=x+a*k,Y=y+b*k
   oval(ctx,X,Y,r*k,12*k,filo)
   oval(ctx,X,Y-2,(r-1)*k,11*k,jade[0])
   oval(ctx,X-2*k,Y-5*k,(r-3)*k,9*k,jade[1])
   for(let i=0;i<9;i++){
    const u=X+k*((i*13)%r-r*.68),v=Y+k*(i*7%10-12)
    oval(ctx,u,v,6*k,4*k,jade[2])
    box(Math.round(u-4*k),Math.round(v-4*k),5*k,2*k,jade[3])
    if(i%3===0)box(Math.round(u-4*k),Math.round(v-4*k),3*k,k,jade[4])
   }
  }
 }
 function tarde(base){
  box(0,46,640,base-46,'#ffcc7b')
  for(let i=0;i<3;i++)box(0,46+i*10,640,10,['#ef8762','#f59c66','#ffb96a'][i])
  oval(ctx,154,base-33,24,24,'#ffe091')
  oval(ctx,154,base-33,19,19,'#fff2ae')
  for(let i=0;i<10;i++)box(38+i*79%530,base-35-(i*11%28),26+i*9%56,3,'#ffe699')
  for(let i=0;i<25;i++){
   const h=12+i*17%16
   oval(ctx,i*29,base,46,h,'#b56360')
   oval(ctx,i*29,base+4,43,h-3,'#754655')
  }
  for(let i=0;i<12;i++){
   const x=i*58-16,h=10+i*13%9
   box(x,base-h,54,h,i%2?'#e99258':'#ffc572')
   box(x,base-h-3,56,5,miel[0])
   box(x+4,base-h-5,46,3,'#dc5940')
   for(let a=6;a<50;a+=16)box(x+a,base-h+4,7,h-4,'#653345')
  }
  saman(504,base,base<120?1:2)
  saman(56,base,1)
 }
 function patio(){
  tarde(99)
  box(0,98,640,236,'#7f3e39')
  madera(6,94,628,16)
  box(24,108,592,210,'#d78447')
  box(24,108,592,9,'#a45239')
  box(24,117,592,5,'#c46c40')
  for(let i=0;i<335;i++){
   const x=26+(i*157+i*i*3)%564,y=122+i*67%192
   box(x,y,2+i%8*2,i%5?2:3,['#e0934c','#eb9d53','#c36a3c','#ce7641'][i%4])
   if(i%13===0)box(x+6,y-2,4,2,'#ffbc67')
  }
  for(const x of [6,614]){
   box(x,102,20,222,filo)
   box(x+2,104,16,218,miel[1])
   box(x+2,104,6,218,miel[3])
   box(x+2,104,2,218,miel[4])
   for(let y=116;y<318;y+=62)box(x+4,y,4,4,miel[0])
  }
  madera(6,318,628,16)
  for(let y=128;y<310;y+=12)box(80,y,3,6,'#ffe1a0')
  for(const lado of [0,1])for(let i=0;i<j.quedan[lado];i++){
   const x=lado?596-i*26:44+i*26
   oval(ctx,x+3,88,11,4,'#613440')
   esfera(x,81,10,lado?coral:azul)
  }
  if(['direccion','fuerza','piensa'].includes(j.fase)){
   const a=j.angulo,f=j.fase==='fuerza'?potencia():j.fuerza
   const xy=d=>[56+Math.cos(a)*d,altura(150+Math.sin(a)*d)]
   if(j.fase!=='piensa'){
    for(let d=36;d<alcance(f);d+=14){
     const [x,y]=xy(d)
     if(!enPatio(x,y))break
     box(Math.round(x),y,5,3,'#ffe7a2')
    }
    const [x,y]=xy(alcance(f))
    if(enPatio(x,y)){
     oval(ctx,x,y,14,9,filo)
     oval(ctx,x,y,12,7,gold)
     oval(ctx,x,y,9,5,'#ba6038')
    }
    const [u,v]=xy(70),[x1,y1]=xy(52),dx=9*Math.sin(a),dy=8*Math.cos(a)
    for(const [w,c] of [[8,filo],[4,cream]])raya([xy(14),[u,v],[x1+dx,y1-dy],[u,v],[x1-dx,y1+dy]],w,c)
   }
   esfera(56,208,j.bolas.length?12:7,j.bolas.length?(j.turno?coral:azul):mingo)
  }
  for(const b of [...j.bolas].sort((a,b)=>a.y-b.y)){
   const x=Math.round(b.x),y=altura(b.y),z=b.aire?Math.round(52*Math.sin(Math.PI*b.aire/b.vuelo)):0
   oval(ctx,x+6,y+3,b.r+3,5,'#984638')
   esfera(x,y-4-z,b.r,b.lado<0?mingo:b.lado?coral:azul)
  }
  box(0,334,640,82,filo)
  if(j.fase==='fuerza'){
   barra(potencia(),null,0,'Fuerza')
   boton(0,366,640,50,'Lanzar',true)
  }else{
   texto(j.voz,320,350,2,gold)
   if(j.fase==='direccion'){
    if(j.bolas.length)boton(0,366,256,50,j.bocha?'< Bochar >':'< Arrimar >')
    const x=j.bolas.length?256:0
    boton(x,366,640-x,50,x?'Medir fuerza':'Apunte el mingo · Medir fuerza',true)
   }else if(j.fase!=='fin')texto(j.fase==='mano'?'Segunda mano':j.fase==='piensa'?'Juega el rival':'En juego',320,391,2,menta)
  }
 }
 const mingo=['#a56b31','#d59337','#ffe072','#fff2ad','#ffffff']

 // Serpiente de tres calles. En los codos la lectura continúa de arriba abajo.
 function casilla(i){
  if(i===9||i===19)return [i===9?582:58,i===9?131:199,1]
  const fila=Math.floor(i/10),col=i%10
  return [96+56*(fila===1?8-col:col),97+68*fila,fila===1?-1:0]
 }
 function pintas(x,y,n,r){
  const u=r===2?7:9
  for(const [a,b] of n===0?[]:n===1?[[0,0]]:n===2?[[-1,-1],[1,1]]:n===3?[[-1,-1],[0,0],[1,1]]:
   [[-1,-1],[1,-1],[-1,1],[1,1],...n===5?[[0,0]]:n===6?[[-1,0],[1,0]]:[]]){
   const X=x+a*u,Y=y+b*u
   box(X-r,Y-r,2*r,2*r,filo)
   box(X-r,Y-r,2*r-1,1,'#674349')
  }
 }
 function piedra(x,y,p,giro=0,grande=false,contorno=filo){
  const vertical=grande||(p[0]===p[1])!==(giro===1),a=grande?18:13
  const w=vertical?a:2*a,h=vertical?2*a:a
  box(x-w+1,y-h+3,w*2+2,h*2+2,'#102733')
  box(x-w-2,y-h,w*2+4,h*2,contorno)
  box(x-w,y-h-2,w*2,h*2+4,contorno)
  box(x-w,y-h,w*2,h*2,'#b97951')
  box(x-w,y-h,w*2-2,h*2-3,'#ffecbd')
  box(x-w,y-h,w*2-2,3,'#fffada')
  box(x-w,y-h,2,h*2-3,'#fffada')
  if(vertical)box(x-w+3,y-1,w*2-7,2,'#8e6255')
  else box(x-1,y-h+3,2,h*2-7,'#8e6255')
  box(x-2,y-2,4,4,miel[2])
  box(x-1,y-2,2,2,gold)
  const d=giro===-1?-a:a
  for(const k of [0,1]){
   const z=k?d:-d
   pintas(x+(vertical?0:z),y+(vertical?z:0),p[k],grande?3:2)
  }
 }
 function mesa(){
  box(0,46,640,324,miel[0])
  for(let i=0;i<8;i++)madera(0,46+i*40,640,40)
  box(12,48,616,234,filo)
  box(16,50,608,228,jade[0])
  box(20,54,600,220,'#205b50')
  for(let i=0;i<186;i++)box(24+i*149%580,60+i*107%206,6,2,i%2?'#286253':'#1c554d')
  if(j.fase==='cuenta'||j.pases===4){
   box(12,48,616,318,jade[0])
   for(let t=0;t<j.cuentaTurno;t++){
    const y=84+t*70
    box(16,y-33,608,66,t%2?'#43334c':'#205b50')
    texto(sillas[t],96,y-12,2,t%2?gold:menta)
    texto(peso(j.manos[t])+' tantos',96,y+13)
    j.manos[t].forEach((p,i)=>piedra(225+i*60,y,p))
   }
   box(0,334,640,82,filo)
   texto(j.voz,320,350,2,gold)
   if(j.fase==='cuenta')boton(0,366,640,50,'Seguir contando',true)
   return
  }
  for(const t of [1,2,3]){
   const x=[0,532,320,108][t]
   box(x-102,48,204,26,j.turno===t?'#2a735c':jade[0])
   texto(sillas[t]+' · '+j.manos[t].length,x,61,2,j.turno===t?gold:cream)
  }
  const salto=j.inicio
  j.mesa.forEach((p,i)=>{
   const [x,y,g]=casilla(i+salto)
   piedra(x,y,p,g,false,i===0||i===j.mesa.length-1?gold:filo)
  })
  if(!j.mesa.length){
   piedra(320,148,[6,6],0,true,gold)
   texto('Sale el doble seis',320,210,2,gold)
  }
  box(0,263,640,26,filo)
  if(j.fase==='fin'){
   texto('Tantos en mano',320,276,2,gold)
   texto('Su pareja y usted · '+j.cuenta[0],162,310,2,menta)
   texto('Los viejos · '+j.cuenta[1],486,310,2,gold)
   return
  }
  texto(j.voz,320,276,2,gold)
  const elige=j.fase==='elegir'
  j.manos[0].forEach((p,i)=>{
   const x=inicioFila()+39+i*78,sel=elige&&j.indice===i,vale=legales(j.mesa,p).length
   if(vale){
    box(x-29,291,58,74,sel?'#26896e':jade[0])
    box(x-29,361,58,4,sel?gold:menta)
   }
   piedra(x,327,p,0,true,sel?gold:vale?menta:filo)
   if(sel)for(const d of [-1,1])raya([[x+d*32,320],[x+d*26,326],[x+d*32,332]],4,gold)
  })
  box(0,366,640,50,filo)
  if(elige){
   const l=legales(j.mesa,j.manos[0][j.indice])
   if(!j.mesa.length&&l.length)boton(0,366,640,50,'Salir con la cochina',true)
   else puntas(j.mesa).forEach((p,k)=>boton(k*320,366,320,50,(k?'Derecha ':'Izquierda ')+p,l.includes(k)&&k===j.lado,!l.includes(k)))
  }else texto(sillas[j.turno]+(j.fase==='paso'?' · ¡Paso!':' está pensando'),320,390,2,menta)
 }
 function barra(u,meta,margen,n){
  box(0,334,640,32,filo)
  texto(n,65,350,2,gold)
  box(130,343,490,14,'#5a4155')
  box(130,343,Math.round(490*u),14,'#d88748')
  if(meta!==null){
   const x=130+Math.round(490*(meta-margen)),w=Math.round(980*margen)
   box(x,341,w,18,'#279173')
   box(x,343,w,5,menta)
   box(x,341,3,18,cream)
   box(x+w-3,341,3,18,cream)
  }
  const x=130+Math.round(u*490)
  box(x-5,337,10,26,filo)
  box(x-3,338,6,24,cream)
 }
 function cordel(x,y){
  const c=j.cuerda,n=16
  if(!c.length)for(let i=0;i<=n;i++){
   const X=310+(x-310)*i/n,Y=268+(y-268)*i/n+44*Math.sin(Math.PI*i/n)
   c.push({x:X,y:Y,px:X,py:Y})
  }
  // Integración de Verlet y varias pasadas de la restricción de longitud.
  const dt=limite(Math.round((now()-(j.ultimo??now()))/16),1,6)
  j.ultimo=now()
  for(let k=0;k<dt;k++){
   for(let i=1;i<n;i++){
    const p=c[i],a=p.x,b=p.y
    p.x+=.94*(a-p.px)
    p.y+=.94*(b-p.py)+.58
    p.px=a
    p.py=b
   }
   c[n].x=x
   c[n].y=y
   const largo=Math.max(16,dist(c[0],c[n])/n)
   for(let v=0;v<8;v++)for(let i=0;i<n;i++){
    const a=c[i],b=c[i+1],f=Math.max(0,1-largo/(dist(a,b)||1))*(i&&i<n-1?.5:1)
    const dx=(b.x-a.x)*f,dy=(b.y-a.y)*f
    if(i){
     a.x+=dx
     a.y=limite(a.y+dy,50,321)
    }
    if(i<n-1){
     b.x-=dx
     b.y=limite(b.y-dy,50,321)
    }
   }
  }
  const linea=c.map(p=>[p.x,p.y])
  raya(linea,6,filo)
  raya(linea,3,'#ffdda0')
 }
 // Torno de madera. Se muestrea en la rejilla del lienzo, incluso durante la vuelta.
 function torno(x,y,angulo,perfil,radio){
  const c=Math.cos(angulo),s=Math.sin(angulo)
  x=2*Math.round(x/2)
  y=2*Math.round(y/2)
  for(let v=-radio;v<=radio;v+=2){
   let previo=null,inicio=-radio
   for(let u=-radio;u<=radio+2;u+=2){
    const a=u*c+v*s,b=Math.round((-u*s+v*c)/2)*2
    const fila=perfil.get(b)
    let color=null
    if(fila&&Math.abs(a)<=fila[0]){
     const [w,p]=fila,z=a/w
     color=Math.abs(a)>w-2||!p?filo:p[z<-.81?2:z<-.62?3:z<-.4?4:z<.08?3:z<.46?2:z<.74?1:0]
    }
    if(color!==previo){
     if(previo)box(x+inicio,y+v,u-inicio,2,previo)
     previo=color
     inicio=u
    }
   }
  }
 }
 function perfil(filas){
  const mapa=new Map()
  for(const [y,h,r,p] of filas)for(let i=0;i<h;i+=2)mapa.set(y+i,[r,p])
  return mapa
 }
 const palo=perfil([[-64,2,5],[-62,4,7,miel],[-58,38,9,miel],[-20,2,17],[-18,8,19,miel],
  [-10,6,18,coral],[-4,4,16,miel],[0,6,14,azul],[6,26,13,miel],[32,4,15,coral],
  [36,8,19,miel],[44,6,20,azul],[50,6,18,miel],[56,2,16]])
 const copa=perfil([[-48,2,12],[-46,8,16,miel],[-38,2,24],[-36,6,30,coral],[-30,4,32,miel],
  [-26,4,34,azul],[-22,6,36,azul],[-16,4,38,miel],[-12,6,40,coral],[-6,14,42,miel],
  [8,6,41,miel],[14,6,40,coral],[20,4,38,miel],[24,4,37,azul],[28,4,36,azul],
  [32,2,36],[34,6,40,miel],[40,4,40,coral],[44,2,38]])
 function perinola(){
  tarde(212)
  box(0,212,640,122,'#d8834e')
  for(let i=0;i<5;i++)madera(0,212+i*25,640,26)
  const vuelo=j.fase==='vuelo',impulso=j.fase==='impulso'
  const u=vuelo?avance():0,v=limite(u/.76,0,1),arco=Math.sin(Math.PI*v)
  let x=440,y=250,a=.45
  if(vuelo){
   x=440-130*v+(j.variante===2?-157:36)*arco
   y=250-70*v-(54+25*j.impulso)*arco+(u-v*.76)*405
   a=.45*(1-v)+v*Math.PI*2*[1,2,-1][j.variante]
  }else if(!impulso&&j.ok){
   x=310
   y=208
   a=0
  }else if(!impulso){
   x=442
   y=274
   a=1.38
  }
  oval(ctx,332,323,66,8,'#532838')
  oval(ctx,321,321,42,6,'#392438')
  cordel(x+46*Math.sin(a),y-46*Math.cos(a))
  torno(310,266,0,palo,68)
  torno(x,y,a,copa,64)
  box(0,46,640,32,'#332238')
  texto('Tanda '+Math.min(4,Math.floor((j.tiro-(impulso||vuelo?0:1))/5)+1)+'/4',98,62,2,menta)
  const mensaje=j.fase==='fin'?'Mejor racha · '+j.mejor:impulso&&j.tiro?'Logre 3 de 5 · '+tiros[j.variante]+' +'+(j.variante+1):j.voz
  texto(mensaje,396,62,2,gold)
  for(let i=0;i<5;i++){
   const n=j.tiro%5||(!impulso&&!vuelo?5:0)
   const p=i<j.aciertos?jade:i<n?coral:miel
   esfera(48+i*27,104,10,p)
  }
  box(0,334,640,82,filo)
  if(impulso){
   barra(potencia(),.68,.105,'Impulso')
   boton(0,366,306,50,'< '+tiros[j.variante]+' >')
   boton(306,366,334,50,'Impulsar',true)
  }else if(vuelo){
   barra(u,j.centro,j.margen,'Ensarte')
   boton(0,366,640,50,j.lento?'Flechas · Ensartar':'Ensartar en verde',true)
  }else if(j.fase!=='fin')texto(j.ok?'¡Ensartó!':'¡Otra vez, vale!',320,372,3,j.ok?menta:gold)
 }
 function pintar(){
  if(!j)return
  actualizar()
  if(j.cual==='bolas')patio()
  else if(j.cual==='domino')mesa()
  else perinola()
  cabecera()
  if(j.fase==='fin'){
   box(0,334,640,82,filo)
   texto(j.voz,320,350,2,gold)
   boton(0,366,640,50,j.tantos+' tantos · '+j.resultado.cacao+' cacao · Salir',true)
  }
 }
 const api={get abierto(){return !!j},abrir,cerrar,pintar,mover,aceptar,tocar,arrastrar,tecla,dice,alTerminar:null}
 return api
})()
