'use strict';
// Los lugares del juego: mapas grandes con cámara, puertas, vecinos, cofres y criaturas que rondan.
// Los datos salen de assets/lugares/ID.json (vía datos.js) y el dibujo de assets/lugar-ID-{suelo,frente,luz,vida}.png.
const LUGARES=DATOS.lugares
const T=32,VISTA={w:640,h:416}
const poblado=(l=plano())=>['pueblo','ciudad','metropoli'].includes(l.tipo)
const plano=()=>LUGARES[s.lugar],afuera=(l=plano())=>poblado(l)||l.tipo==='ruta'
// Bajo el cielo: también los ríos y las azoteas toman la hora y el tiempo que hace.
// Un «paraje» es monte, playa o ruina sin pueblo: tiene cielo y hora, y al salir se vuelve a donde se estaba.
const alAire=(l=plano())=>afuera(l)||['rio','azotea','paraje'].includes(l.tipo)
// Pueblo o ciudad en que está el grupo, aunque haya entrado en una casa.
const aqui=()=>{if(afuera())return s.lugar;let v=s.vuelta;while(v&&!afuera(LUGARES[v.lugar]))v=v.de;return v?.lugar||'saman'}
const celda=(x,y,l=plano())=>{const c=l.rejilla[y]?.[x]??'#';return c==='g'&&anegada(l,x,y)?'r':c}
const SE_PISA='.+gredm',PELIGRO={g:9,r:11,m:10}
const espantos={silbon:['El Silbón',8,3],sayona:['La Sayona',9,2],llorona:['La Llorona',11,1],candileja:['La Candileja',6,0],jinete:['El Jinete',10,4]}
// «Al Samán», no «a El Samán».
const aSitio=n=>/^El /.test(n)?'al '+n.slice(3):'a '+n
// Nombre con que se guarda el dibujo de cada guardián.
const arteMito=j=>({raices:'raiz',roraima:'olvido'})[j]||j
// Guardianes de los lugares míticos: nombre, elemento, vida, especie que presta sus golpes, saludo y despedida.
const guardianes={
 raices:{n:'Raíz Ancestral',t:5,hp:320,id:7,reliquia:'raiz',fin:'0:Entre los anillos de madera brilla una nota de Aurora: «Pregunten por mí en los Andes».|1:¡Tomemos el por puesto a Mérida!'},
 aguilas:{n:'Águila Blanca',t:3,hp:340,id:3,reliquia:'pluma',fin:'1:El águila pliega las alas y señala el pedestal.|0:Dicen que cinco como ella se hicieron nieve sobre Mérida.'},
 autana:{n:'Jaguar Autana',t:1,hp:350,id:6,reliquia:'semilla',fin:'0:El jaguar de corteza vuelve a dormirse entre las hojas.|1:Nos dejó pasar. ¡Gracias, abuelo!'},
 guacharo:{n:'Gran Guácharo',t:2,hp:340,id:9,reliquia:'eco',fin:'1:El guácharo responde con un eco largo y suave.|0:La cueva entera parece saludar.'},
 relampago:{n:'Señor del Rayo',t:4,hp:380,id:10,reliquia:'chispa',fin:'1:¡Mire el lago! ¡Volvió a relampaguear!|0:La tormenta se inclina y abre camino.'},
 roraima:{n:'El Olvido',t:2,hp:470,id:9,fin:'0:Lo que se nombra con cariño no se olvida. Y a ella la nombraron en todos los pueblos.|1:¡Doña Aurora!|1:Muchachos… ¿quién les enseñó a llegar tan lejos?'}
}
// ---- Carga bajo demanda: cada imagen se pide la primera vez que hace falta.
// Van de ocho en ocho y por orden; lo que hace falta ya mismo pasa delante.
const ART={},pedidas=new Set(),cola=[],A_LA_VEZ=8
let enCurso=0
function despachar(){while(enCurso<A_LA_VEZ&&cola.length)cargar(cola.shift())}
function cargar(k,n=0){
 const im=new Image(),fin=()=>{enCurso--;despachar()}
 enCurso++
 im.onload=()=>{ART[k]=im;llego(k,im);fin()};im.onerror=()=>{if(n<5)reintentar(n,()=>cargar(k,n+1));else if(typeof setTimeout==='function')setTimeout(()=>pedidas.delete(k),30000);fin()}
 im.src='assets/'+k+'.png'+(n?'?r='+n:'')
}
function pide(...ks){
 if(typeof Image==='undefined')return
 for(const k of ks)if(!pedidas.has(k)){pedidas.add(k);cola.push(k)}
 despachar()
}
function urge(...ks){
 if(typeof Image==='undefined')return
 for(const k of ks.reverse()){
  const i=cola.indexOf(k)
  if(i>=0)cola.splice(i,1);else if(pedidas.has(k))continue
  pedidas.add(k);cola.unshift(k)
 }
 despachar()
}
function arte(k){if(!ART[k])urge(k);return ART[k]}
const capasDe=l=>{
 const t=temporadaAqui(l.id),f=vista.lugar===l.id&&vista.fiesta
 return ['suelo','frente','luz',...(l.vida.length?['vida']:[])].map(c=>hojaDe(c,l.id)).concat(t&&ESTACIONES[l.id].vida?.[t]?.length?['lugar-'+l.id+'-vida-'+t]:[],f?clavesFiesta(f):[])
}
const recientes=[]
let llegada=0
// Una misma clase de casa cambia con la región de la ciudad: int-posada en Mérida es int-posada-andes si existe.
const casaDe=(a,l=plano())=>LUGARES[a+'-'+l.paisaje]?a+'-'+l.paisaje:a
const especieDe=id=>[CID[id],...(EVO[id]?[EVO[id]]:[])]
function pedirLugar(id,completo=true){
 const l=LUGARES[id]
 if(!l)return
 if(!completo){pide(...capasDe(l));return}
 urge(...capasDe(l))
 // Los mapas grandes pesan en memoria: se conservan los cuatro últimos.
 if(recientes.includes(id))recientes.splice(recientes.indexOf(id),1)
 recientes.unshift(id)
 for(const viejo of recientes.splice(4))for(const k of [...pedidas].filter(k=>new RegExp('^(lugar|fiesta)-'+viejo+'-(libre-)?(suelo|frente|luz|vida)(-seca|-lluvia)?$').test(k)&&ART[k])){
  for(const copias of tenidas.values())copias.delete(ART[k])
  delete ART[k];pedidas.delete(k)
 }
 for(const g of l.gente)pide('anda-'+g.id,'cara-'+g.id,'habla-'+g.id,...(g.pasea?['pasos-'+g.id]:[]))
 if(l.fondo)urge('capa-'+l.fondo+'-lejos','capa-'+l.fondo+'-medio','capa-'+l.fondo+(l.tipo==='azotea'?'-luces':'-niebla'))
 if(l.fondo&&l.tipo!=='azotea')pide('capa-'+l.fondo+'-cerca')
 if(l.navega)urge('barca-'+l.navega,...heroIds.slice(1,3).map(i=>'anda-'+i))
 if(RECUERDOS[id]&&!s.recuerdos.includes(id))pide('anda-aurora','pasos-aurora','cara-aurora','habla-aurora')
 if(s.montado&&sitioDeBici(l))pide('bici')
 if(l.vitrinas)pide('reliquias')
 for(const c of l.cables||[])pide(c.cabina)
 for(const m of s.team.slice(0,1))pide('mini-'+especie(m))
 for(const i of s.activos){const h=heroe(i);pide('anda-'+h,'pasos-'+h,'cara-'+h,'habla-'+h)}
 for(const i of l.fauna||[])for(const e of especieDe(i))pide('mini-'+e,'bicho-'+e)
 if(l.espanto)pide('mini-'+l.espanto,'bicho-'+l.espanto,'grande-silbon')
 for(const g of l.gente)for(const i of g.reto?.equipo||[])pide('bicho-'+CID[i])
 if(l.mito&&!l.terror){const e=arteMito(l.mito);pide('grande-'+e,'bicho-'+e)}
 if(l.paisaje){const k=claveFondo({lugar:l.tipo==='interior'?aqui():id,hora:hora()});pide(k,k+'-anim')}
 for(const p of l.puertas)if(LUGARES[p.a]&&!alAire(LUGARES[p.a])&&!p.camino){pide(...capasDe(LUGARES[casaDe(p.a,l)]));for(const g of p.gente||[])pide('anda-'+g.id,'cara-'+g.id,'habla-'+g.id)}
}
const listo=()=>typeof Image==='undefined'||!!ART[hojaDe('suelo')]||now()-llegada>9000
// ---- Entrar, salir y repartir a la gente.
let vecinos=[],rotulo=null,ruta=null,seguidos=0
const claveDe=(x,y)=>s.lugar+':'+x+','+y
const puertaEn=(x,y,l=plano())=>l.puertas.find(p=>p.x===x&&p.y===y)
function poblar(){
 const l=plano(),v=s.vuelta,puerta=l.tipo==='interior'&&v&&puertaEn(v.x,v.y,LUGARES[v.lugar])
 // En los pisos altos de un edificio no se repite la gente de la planta baja. De noche aparece quien duerme en la casa.
 const casa=puerta&&(!l.ascensor||casaDe(puerta.a,LUGARES[v.lugar])===l.id)?[...(puerta.gente||[]),...enCasa(LUGARES[v.lugar],puerta)]:[],fiesta=fiestaAqui(),tapa=estorbos()
 const sitios=(l.puestos||[]).filter(([x,y])=>!l.gente.some(g=>g.x===x&&g.y===y)&&(s.x!==x||s.y!==y))
 const extra=[...AVENTURAS.gente(l),...ANDANZAS.gente(l),...CRONICAS.gente(l),...SITIOS.gente(l),...FASE8.vecinosDe(l)]
 vecinos=[...l.gente.filter(g=>!tapa.has(g.y*1000+g.x)),...extra,...(fiesta?.gente||[]).map(g=>({...g,deFiesta:true})),...casa.slice(0,sitios.length).map((g,i)=>({...g,x:sitios[i][0],y:sitios[i][1],visita:true,pasea:false}))].map(vecinoNuevo)
 for(const g of [...fiesta?.gente||[],...extra])pide('anda-'+g.id,'cara-'+g.id,'habla-'+g.id)
 globos=[];repartirNoche(l);poblarAnimales(l)
}
// Casilla libre junto a una puerta al salir de ella.
function fuera({lugar,x,y,pie}){
 const l=LUGARES[lugar],pisa=embarcado(l)?'r':'.+gre',libre=([a,b])=>pisa.includes(celda(a,b,l))&&![...l.gente,...l.cofres,l.parada,l.teleferico].some(g=>g&&g.x===a&&g.y===b)
 return [...pie?[pie]:[],[x,y+1],[x,y+2],[x-1,y],[x+1,y],[x,y-1],[l.entrada.x,l.entrada.y]].find(libre)||[l.entrada.x,l.entrada.y]
}
function colocar(id,en,dir=0){
 const l=LUGARES[id],[x,y]=en||[l.entrada.x,l.entrada.y]
 Object.assign(s,{lugar:id,x,y,dir});fijarFecha(id);huellas=[];ondas=[];recuerdo=null
 s.fieras=(l.fieras||[]).filter(f=>f.espanto?!s.calmados.includes(f.espanto):!f.jefe||!s.vencidos.includes(f.jefe)).map(f=>f.espanto?{...f,esp:f.espanto,id:espantos[f.espanto][1]}:{...f})
 stride=grassStep=ruta=empuje=null;seguidos=0;llegada=now();estela=[];rastro=[];polvo=[]
 pedirLugar(id);poblar();poblarVias(l);AMBIENTE.poblar(l);TERROR.llegar();ANDANZAS.llegar(l);FASE8.cada('llegar',l)
}
function presentar(n,d){rotulo={n,d,at:now()}}
// Hacia dentro del mapa desde una boca del borde.
const adentro=(q,l)=>[[q.y,[0,1]],[l.h-1-q.y,[0,-1]],[q.x,[1,0]],[l.w-1-q.x,[-1,0]]].sort((a,b)=>a[0]-b[0])[0][1]
// De un lugar a otro andando: se entra por la boca de donde se viene, a la misma altura del camino y sin soltar el paso.
function porCamino(p){
 const de=s.lugar,l=LUGARES[p.a],aca=plano().puertas.filter(q=>q.camino&&q.a===p.a),bocas=l.puertas.filter(q=>q.camino&&q.a===de)
 const q=bocas[Math.round(aca.indexOf(p)/Math.max(1,aca.length-1)*(bocas.length-1))],dir=s.dir,bici=s.montado
 s.vuelta=null
 let en=null
 // Si la boca de llegada mira al revés que el paso, se suelta la flecha: seguir devolvería al sitio anterior.
 if(q){const [a,b]=adentro(q,l),[u,v]=dirs[[4,1,3,0][dir]];if(a*u+b*v<0)soltar()
  en=[1,2].map(n=>[q.x+a*n,q.y+b*n]).find(([x,y])=>SE_PISA.includes(celda(x,y,l)))||fuera({lugar:p.a,x:q.x,y:q.y})}
 colocar(p.a,en,q?[0,1,2,3].find(d=>{const [a,b]=dirs[[4,1,3,0][d]],[u,v]=adentro(q,l);return a===u&&b===v}):dir)
 s.montado=bici&&sitioDeBici();cortinilla=now()
 if(l.tipo==='ruta'&&!s.recorridos.includes(p.a))s.recorridos.push(p.a)
 if(!recibirPostal(p.a)){presentar(l.nombre,l.dato||'');llegarAFiesta(true)}
 save();sync()
}
// Al cambiar de mapa por un camino, la escena entra desde lo oscuro.
let cortinilla=-1e9
function pintaVelo(){
 const u=(now()-cortinilla)/520
 if(u>=1||u<0||motion.matches)return
 ctx.save();ctx.globalAlpha=1-u;box(0,0,VISTA.w,VISTA.h,ink);ctx.restore()
}
function cruzar(p){
 if(!p||p.a==='salir'&&ANDANZAS.bajarDelMetro())return
 const dir=s.dir,de=s.lugar,atras=()=>{s.x-=dirs[[4,1,3,0][dir]][0];s.y-=dirs[[4,1,3,0][dir]][1];stride=null;estela.shift();sync()}
 // Las casas de la campaña no son otro lugar: la visita se abre en el umbral.
 if(p.visita!==undefined){atras();s.dir=0;soltar();sound('puerta');BARRAGAN.entrar(p.visita);return}
 if(p.a==='salir'){
  const v=s.vuelta||{lugar:'saman'};s.vuelta=v.de||null
  colocar(v.lugar,v.x===undefined?null:fuera(v));if(v.x!==undefined)presentar(plano().nombre,'');llegarAFiesta(true)
 }else{
  const l=LUGARES[p.a]
  if(l&&p.camino&&!cerrado(p)){porCamino(p);return}
  if(!l||cerrado(p)){avisar(l?avisoCierre(p):'Está cerrado por ahora.');atras();return}
  if(afuera(l))s.vuelta=null
  else if(afuera())s.vuelta={lugar:s.lugar,x:p.x,y:p.y}
  // Volver andando al sitio de donde se vino es regresar, no alejarse una puerta más.
  else if(s.vuelta?.lugar===p.a)s.vuelta=s.vuelta.de||null
  else if(embarcado()||plano().tipo==='paraje')s.vuelta={lugar:s.lugar,x:p.x,y:p.y,de:s.vuelta}
  // Entre dos pueblos unidos por avioneta o curiara se llega a su lado, no al centro.
  const boca=afuera(l)&&!p.en&&l.puertas.find(q=>q.a===de)
  colocar(casaDe(p.a),boca?fuera({lugar:p.a,x:boca.x,y:boca.y}):p.en,3)
  // Se llega de espaldas a la puerta: seguir hacia delante no devuelve al sitio anterior.
  const q=plano().puertas.find(q=>dist(q,s)===1)
  if(q)s.dir=[0,1,2,3].find(d=>{const [a,b]=dirs[[4,1,3,0][d]];return a===s.x-q.x&&b===s.y-q.y})
  presentar(l.tipo==='interior'&&p.rotulo||l.nombre,l.tipo==='interior'?'':l.dato||'')
  if(encendido()&&!s.escenas.includes('farol'))verEscena('farol')
 }
 soltar();sound('puerta');sync()
}
// ---- Lo que ocupa casillas: vecinos, por puesto, cofres, guardianes y espantos.
const abierto=c=>s.abiertos.includes(claveDe(c.x,c.y))
function espanto(){
 const e=plano().espanto
 return e&&afuera()&&night()&&!s.calmados.includes(e)&&TERROR.seAsoma(e)?e:null
}
// El espanto sale en la hierba más apartada de la parada; el huevo, en el rincón más hondo de cada sala mítica.
const memoria=new Map()
function apartado(l,vale){
 const k=l.id+vale
 if(!memoria.has(k)){
  const e=l.entrada,d=new Map([[e.y*1000+e.x,0]]),q=[e];let mejor=[e.x,e.y],lejos=-1
  for(const p of q)for(const [a,b] of dirs){
   const x=p.x+a,y=p.y+b,n=y*1000+x,c=celda(x,y,l)
   if(!SE_PISA.includes(c)||c==='d'||d.has(n))continue
   const u=d.get(p.y*1000+p.x)+1;d.set(n,u);q.push({x,y})
   const solo=!l.cofres.some(o=>dist(o,{x,y})<2)&&!l.gente.some(o=>dist(o,{x,y})<2)&&!(l.fieras||[]).some(o=>dist(o,{x,y})<3)&&!l.puertas.some(o=>dist(o,{x,y})<3)
   if(vale.includes(c)&&solo&&u>lejos){lejos=u;mejor=[x,y]}
  }
  memoria.set(k,mejor)
 }
 return memoria.get(k)
}
const huevo=()=>{const l=plano();if(l.tipo!=='mitico'||l.terror||s.abiertos.includes(s.lugar+':huevo'))return null;const [x,y]=apartado(l,'.+m');return {x,y}}
function cosas(){
 const l=plano(),lista=vecinos.map(v=>({tipo:'gente',x:v.x,y:v.y,n:v.g.nombre,v,lejos:v.g.lejos||1}))
 for(const c of l.carteles)lista.push({tipo:'cartel',x:c.x,y:c.y,n:'Leer',c,lejos:1})
 lista.push(...cosasDePaseo(l))
 const luz=sitioRecuerdo(l);if(luz)lista.push({tipo:'recuerdo',x:luz.x,y:luz.y,n:'Llamita',lejos:1})
 for(const c of l.cofres)if(!abierto(c))lista.push({tipo:'cofre',x:c.x,y:c.y,n:c.hace?'Altar':c.reliquia?'Reliquia':'Abrir',c,lejos:1})
 for(const v of l.vitrinas||[])lista.push({tipo:'vitrina',x:v.x,y:v.y,n:'Mirar',r:v.reliquia,lejos:1})
 if(l.parada)lista.push({tipo:'bus',x:l.parada.x,y:l.parada.y,n:'Por puesto',lejos:1})
 for(const f of s.fieras)if(f.jefe)lista.push({tipo:'jefe',x:f.x,y:f.y,n:guardianes[f.jefe].n,f,lejos:1})
 const e=espanto()
 if(e){const [x,y]=apartado(l,'gr');if(s.x!==x||s.y!==y)lista.push({tipo:'espanto',x,y,n:espantos[e][0],e,lejos:1})}
 for(const q of AVENTURAS.secretos(l))lista.push({tipo:'secreto',x:q.x,y:q.y,n:'Mirar bien',q,lejos:1})
 lista.push(...ANDANZAS.cosas(l))
 lista.push(...BARRIOS.cosas(l))
 lista.push(...SITIOS.cosas(l),...FASE8.cosas(l))
 // Los perros, al final: nunca le quitan el turno a nada más importante.
 for(const p of perros)if(p.estado!=='sigue')lista.push({tipo:'perro',x:p.x,y:p.y,n:'Acariciar',p,lejos:1})
 return lista
}
const solidas=()=>{const l=plano(),o=FASE8.tapar(SITIOS.tapar(ANDANZAS.tapar(estorbos())),l);for(const c of cosas())if(!ANDANZAS.blandas.includes(c.tipo))o.add(c.y*1000+c.x);for(const c of l.cofres)o.add(c.y*1000+c.x);return o}
// Casillas que se pisan según cómo se vaya: a pie, en barca o a lomo de una criatura que nada.
const pisable=c=>embarcado()?c==='r'||c==='d':SE_PISA.includes(c)||c==='w'&&ANDANZAS.nada()
const walkable=(x,y,o=solidas())=>pisable(celda(x,y))&&!o.has(y*1000+x)
const frente=()=>[[0,1],[-1,0],[1,0],[0,-1]][s.dir||0]
// Lo que queda más a mano, con ventaja para lo que se tiene delante; los vendedores se alcanzan tras el mostrador.
function near(){
 const {x,y}=mio(),[a,b]=frente();let mejor,nota=1e9
 for(const c of cosas()){
  const u=c.x*T+16-x,v=pies(c.y)-y,d=Math.hypot(u,v),lado=Math.abs(u*b)+Math.abs(v*a)
  if(d>44&&!(c.tipo==='bus'&&Math.abs(u)<48&&Math.abs(v)<48)&&!(c.lejos>1&&d<78&&Math.min(Math.abs(u),Math.abs(v))<20))continue
  const n=d-(u*a+v*b>0&&lado<22?60:0)+(c.tipo==='perro'?40:c.tipo==='recurso'?18:c.tipo==='secreto'?14:0)
  if(n<nota){nota=n;mejor=c}
 }
 return mejor||ANDANZAS.aMano()||SITIOS.aMano()||FASE8.primero('aMano')
}
function mirar(c){
 const u=c.x-s.x,v=c.y-s.y
 if(u||v)s.dir=Math.abs(u)>Math.abs(v)?u<0?1:2:v<0?3:0
 if(c.v)c.v.dir=[3,2,1,0][s.dir]
}
// ---- Movimiento.
const pies=y=>y*T+27
let grassStep=null,stride=null
function step(a,b){
 if(mode!=='world'||!listo()||cine||recuerdo)return
 if(postal){cerrarPostal();return}
 const dir=a&&b&&[a<0?1:2,b>0?0:3].includes(s.dir)?s.dir:b>0?0:b<0?3:a<0?1:2,x=s.x+a,y=s.y+b,yo=mio()
 const porton=celda(x,y)==='d'&&puertaEn(x,y)
 if(porton&&cerrado(porton)&&!victory){s.dir=dir;seguidos=0;stride=dialogue=null;soltar();ruta=null;sound('menu');avisar(avisoCierre(porton));sync();return}
 if(!walkable(x,y)||pisado(x,y)){
  seguidos=0;if(walkable(x,y))pedirPaso(x,y)
  if(!victory)s.dir=dir
  const jefe=s.fieras.find(f=>f.jefe&&f.x===x&&f.y===y)
  if(jefe&&!victory&&!dialogue)start(jefe)
  return
 }
 if(victory&&cerrar())return
 dialogue=null
 // Los pasos seguidos se encadenan sin pausa y, tras unos cuantos, el grupo echa a correr.
 const t=now(),sigue=stride&&t-stride.at-stride.dura<40;seguidos=sigue?seguidos+1:0
 const rio=embarcado(),dura=(rio?seguidos>2?138:176:montando()?seguidos>2?100:138:enBici()?seguidos>1?84:118:seguidos>4?116:168)*(a&&b?1.4:1)
 stride={at:sigue&&t-stride.at-stride.dura>=0?stride.at+stride.dura:t,dura,a,b,x:yo.x,y:yo.y}
 anotar(yo.x,yo.y);pisada(yo.x,yo.y);s.dir=dir
 posar(x,y,t)
}
// Llegar a una casilla nueva, a saltos o caminando suelto: puertas, hallazgos y encuentros.
function posar(x,y,t=now()){
 const rio=embarcado()
 estela.unshift({x:s.x,y:s.y});estela.length=Math.min(5,estela.length)
 s.x=x;s.y=y;msg='';s.steps=(s.steps||0)+1
 const l=plano(),c=celda(x,y)
 if(s.hatch&&--s.hatch===0)avisar('¡Nació! ¡'+recibir(ANDANZAS.nace()))
 if(s.amparo&&--s.amparo===0)avisar('Se acabó el amparo: las criaturas vuelven a acercarse.')
 if(s.calma)s.calma--
 if(c==='d'){cruzar(puertaEn(x,y));return}
 ANDANZAS.pisar(x,y,c);TERROR.pisar(x,y);FASE8.cada('pisar',x,y,c)
 if(poblado()||l.tipo==='ruta')for(const p of l.puertas)if(p.camino&&dist(p,s)<12&&LUGARES[p.a]&&!pedidas.has('lugar-'+p.a+'-suelo'))pedirLugar(p.a,false)
 const h=huevo()
 if(h&&h.x===x&&h.y===y){s.abiertos.push(s.lugar+':huevo');s.eggs++;sound('win');avisar('¡Un Huevo de Espíritu! Llévelo a una Criandera.')}
 if(l.tipo==='mitico')pursue()
 if(!s.fight&&PELIGRO[c]){
  if(c==='g')grassStep={x:x*T+13,y:y*T+23,at:t}
  if(!s.calma&&!s.amparo&&!montando()&&l.fauna?.length&&!pick(rio?26:PELIGRO[c]*(l.terror?4:1)))start({id:l.fauna[pick(l.fauna.length)]})
 }
 if(!s.fight){if(s.steps%4===0)AVENTURAS.revisar();AVENTURAS.rondar();sync()}
}
// En los lugares míticos las criaturas rondan y se acercan solo si el grupo está a menos de siete pasos.
function pursue(){
 // El espanto no corre: camina. Y solo da un paso por cada dos.
 if(plano().terror&&s.steps%2){const f=s.fieras.find(f=>!dist(f,s));if(f&&!s.calma)start(f);return}
 const o=solidas(),d=new Map([[s.y*1000+s.x,0]]),q=[{x:s.x,y:s.y}]
 for(const p of q)for(const [a,b] of dirs){
  const x=p.x+a,y=p.y+b,k=y*1000+x,n=d.get(p.y*1000+p.x)+1
  if(n<8&&!d.has(k)&&walkable(x,y,o)){d.set(k,n);q.push({x,y})}
 }
 const lejos=p=>d.get(p.y*1000+p.x)??99,contacto=s.fieras.find(f=>!f.jefe&&!dist(f,s))
 for(const f of s.fieras){
  if(f.jefe||f===contacto)continue
  const libres=dirs.map(([a,b])=>({x:f.x+a,y:f.y+b})).filter(p=>walkable(p.x,p.y,o)&&celda(p.x,p.y)!=='d'&&!s.fieras.some(z=>z!==f&&!dist(z,p)))
  let paso
  if(lejos(f)<7&&!s.amparo&&!s.calma){paso=libres.sort((a,b)=>lejos(a)-lejos(b))[0];if(paso&&lejos(paso)>=lejos(f))paso=null}
  else if(!pick(3)){paso=libres[pick(libres.length)];if(paso&&!dist(paso,s))paso=null}
  if(paso){f.izq=paso.x<f.x;Object.assign(f,{a:paso.x-f.x,b:paso.y-f.y,at:now()},paso)}
 }
 const foe=contacto||s.fieras.find(f=>!f.jefe&&!dist(f,s))
 if(foe&&!s.calma)start(foe)
}
// Los vecinos pasean cerca de su sitio. No tocan puertas ni sus umbrales.
function pasear(){
 const t=now();let o
 for(const v of vecinos){
  if(!v.g.pasea||v.rumbo||t<v.prox)continue
  v.prox=t+800+Math.random()*2800
  if(dist(v,s)<=1||dialogue?.v===v)continue
  const i=pick(4),[a,b]=[[0,1],[-1,0],[1,0],[0,-1]][i],x=v.x+a,y=v.y+b
  v.dir=i;o??=solidas()
  if(Math.abs(x-v.g.x)>3||Math.abs(y-v.g.y)>2||!'.+'.includes(celda(x,y))||celda(x,y-1)==='d'||o.has(y*1000+x)||s.x===x&&s.y===y||enVia(x,y)||estela.some(e=>e.x===x&&e.y===y))continue
  o.add(y*1000+x);Object.assign(v,{x,y,a,b,at:t,n:(v.n||0)+1})
 }
}
// Tocar el mapa: el grupo camina hasta ahí y, si hay alguien, le habla.
function irA(x,y){
 if(postal){cerrarPostal();return}
 if(cine||recuerdo)return
 const lista=cosas(),c=lista.find(c=>c.x===x&&c.y===y)||lista.find(c=>c.x===x&&c.tipo!=='cartel'&&c.y===y+1&&!puertaEn(x,y))
 if(c&&(dist(c,s)<=1||c.lejos>1&&dist(c,s)===2&&(c.x===s.x||c.y===s.y))){mirar(c);interact();return}
 const o=solidas(),meta=c?p=>dist(p,c)<=1||c.lejos>1&&dist(p,c)===2&&(p.x===c.x||p.y===c.y):p=>p.x===x&&p.y===y
 let fin=null,de
 // La calzada se cruza de lado a lado; solo si no hay otro camino se anda a lo largo.
 for(const libre of vias.length?[false,true]:[true]){
  fin=buscar(meta,o,libre,de=new Map([[s.y*1000+s.x,null]]))
  if(fin)break
 }
 if(!fin)return
 const pasos=[]
 for(let p=fin,d;(d=de.get(p.y*1000+p.x));p=d.p)pasos.unshift(d.v)
 ruta={pasos,c,x,y}
}
// Camino más corto por casillas, en cubos de coste: recto vale 5 y en diagonal 7 (solo si los dos lados están libres).
function buscar(meta,o,libre,de){
 const cubos=[[{x:s.x,y:s.y}]],coste=new Map([[s.y*1000+s.x,0]]),hecho=new Set()
 for(let n=0;n<cubos.length;n++)for(const p of cubos[n]||[]){
  const k0=p.y*1000+p.x
  if(hecho.has(k0))continue
  hecho.add(k0)
  if(meta(p))return p
  if(celda(p.x,p.y)==='d'&&dist(p,s))continue
  for(const [a,b] of OCHO){
   const u=p.x+a,v=p.y+b,k=v*1000+u,c=n+(a&&b?7:5)
   if((coste.get(k)??1e9)<=c||!libre&&(a&&b?enVia(p.x,p.y)||enVia(u,v):aLoLargo(p.x,p.y,a,b))||!walkable(u,v,o))continue
   if(a&&b&&(!walkable(p.x+a,p.y,o)||!walkable(p.x,p.y+b,o)||celda(u,v)==='d'||celda(p.x+a,p.y)==='d'||celda(p.x,p.y+b)==='d'))continue
   coste.set(k,c);de.set(k,{p,v:[a,b]});(cubos[c]??=[]).push({x:u,y:v})
  }
 }
 return null
}
const OCHO=[[0,1],[-1,0],[1,0],[0,-1],[-1,1],[1,1],[-1,-1],[1,-1]]
function seguirRuta(){
 if(!ruta||mode!=='world'||dialogue||victory){ruta=null;return}
 if(stride&&now()-stride.at<stride.dura)return
 const r=ruta,{x,y,lugar}=s
 // Si alguien se cruza o el vecino buscado se movió, se busca otro camino (pocas veces, para no perseguirlo).
 const rehacer=()=>{ruta=null;if((r.veces||0)<6){irA(r.c?.v?.x??r.x,r.c?.v?.y??r.y);if(ruta)ruta.veces=(r.veces||0)+1}}
 if(!r.pasos.length){const c=r.c;if(c?.v&&dist(c.v,s)>(c.lejos||1)){rehacer();return}ruta=null;if(c&&near()){mirar(c);interact()}return}
 // Si viene un carro, se espera a que pase.
 const [a,b]=r.pasos[0]
 if(pisado(x+a,y+b)){pedirPaso(x+a,y+b);r.espera??=now();if(now()-r.espera>7000)rehacer();return}
 step(...r.pasos.shift())
 if(s.lugar!==lugar||mode!=='world')ruta=null
 else if(s.x===x&&s.y===y&&ruta)rehacer()
}
// ---- Hablar, leer, abrir y comprar.
const LAPSO=2600
let brindis=null,porDecir=[]
// Lo que no corre prisa espera a que se lea el aviso anterior.
function avisarLuego(t){if(brindis||postal)porDecir.push(t);else avisar(t)}
function avisar(t){msg=t;brindis={t,at:now(),dura:Math.max(LAPSO,t.length*62)};}
let tiendaAbierta=false
function tienda(v){
 const l=plano(),origen=s.vuelta?.lugar||s.lugar,tenia=s.cacao
 tiendaAbierta=true
 COMERCIO.abrirTienda({p:s,lugar:origen,clase:v.g.vende||v.g.clase||'bodega',nombre:v.g.vende?v.g.nombre:s.vuelta&&puertaEn(s.vuelta.x,s.vuelta.y,LUGARES[origen])?.rotulo||l.nombre,alSonar:sound,alCerrar(){
  tiendaAbierta=false
  if(tenia>s.cacao&&typeof CRONICAS!=='undefined')CRONICAS.compra(v,tenia-s.cacao)
  AVENTURAS.napa(tenia-s.cacao);AVENTURAS.revisar();save();sync()
 }})
}
function mochila(){
 if(tiendaAbierta||dialogue||victory||!['world','fight'].includes(mode)||mode==='world'&&ocupado())return
 const combate=mode==='fight'
 tiendaAbierta=true
 COMERCIO.abrirMochila({p:s,lugar:aqui(),grupo:combate?allies():[...allies(),...s.reserve],combate,sinLazo:soloSeis(),alSonar:sound,
  alUsar(id,destino,texto){
   if(!combate)return
   tiendaAbierta=false
   if(COMERCIO.OBJETOS[id].tipo==='lazo'){if(!enlazable()){s.fight.log='A este rival no se le puede enlazar. '+COMERCIO.OBJETOS[id].n+' sigue en la mochila.';sync()}else if(COMERCIO.quitar(s,id))capture(COMERCIO.OBJETOS[id].bono,COMERCIO.OBJETOS[id].n);return}
   if(COMERCIO.OBJETOS[id].tipo==='combate'){lanzarObjeto(id);return}
   s.fight.log=guerra(actor())+' abrió la mochila. '+texto;turno=now()+300;avanzar()
  },alCerrar(){tiendaAbierta=false;if(!combate)sync()}})
}
function abrir(c){
 const k=claveDe(c.x,c.y),objeto=COMERCIO.OBJETOS[c.da],jefe=plano().fieras?.find(f=>f.jefe)?.jefe
 if(c.hace==='relampago'){s.power=true;s.abiertos.push(k);sound('hit',4);say('1:¡El altar chispea! '+s.heroes[0].n+' aprendió Relámpago del Catatumbo.|3:Pega durísimo, pero cuidado: también sacude a los panas.',s.lider,s.heroes[0].n);return}
 if(c.reliquia&&jefe&&!s.vencidos.includes(jefe)){avisar('El guardián todavía vigila el pedestal.');return}
 if(c.cacao)COMERCIO.ganar(s,c.cacao)
 if(c.cacao&&!objeto)avisar('¡'+c.cacao+' cacaos!')
 else if(objeto){
  if(!COMERCIO.dar(s,c.da,c.n||1)){avisar('No cabe más '+objeto.n+' en la mochila.');return}
  avisar((c.reliquia?'¡Reliquia! ¡':'¡')+(c.cacao?c.cacao+' cacaos y ':'')+objeto.n+(c.n>1?' ×'+c.n:'')+'!')
 }
 s.abiertos.push(k);sound('win')
}
const reliquias=()=>Object.values(guardianes).filter(g=>g.reliquia&&COMERCIO.tener(s,g.reliquia)).length
function hablar(v){
 if(AVENTURAS.hablar(v))return
 const g=v.g,quien=[g.dice,g.id,g.nombre]
 if(FASE8.primero('hablar',v)||BARRIOS.hablar(v)||SITIOS.hablar(v))return
 if(!g.hace&&!g.reto&&!g.vende&&CRONICAS.hablar(v))return
 if(g.vende&&!g.hace){
  // Quien vende saluda solo cuando hay algo que decir: la primera vez, tras un mes o al cliente fijo.
  const p=CRONICAS.pregon(v)
  if(p){say(p,g.id,g.nombre,v);dialogue.luego=()=>tienda(v)}else tienda(v)
  return
 }
 switch(g.hace){
  case 'director':
   if(!s.briefed){s.briefed=true;break}
   if(s.won)quien[0]=s.vencidos.includes('roraima')?'1:Volvió. Entró por esa puerta, pidió café y preguntó quién había movido sus libros.|0:La escuela es de ustedes también. Vengan cuando quieran.':reliquias()>=5?'1:¡Las cinco juntas! El farol prendió solo y apunta a la Gran Sabana.|0:Desde allá sube el sendero al Roraima. Aurora está arriba. Y no está sola.':'0:Aurora dejó pistas en los lugares míticos.|1:Águilas en Mérida, el Autana, la cueva de Caripe, el palafito del relámpago... Llevan '+reliquias()+' de 5 reliquias.'
   break
  case 'cura':restore();sound('win');break
  case 'huevo':
   if(s.hatch)quien[0]='1:Ya hay un huevo calentito. Camine '+s.hatch+' pasos más.'
   else if(s.eggs){s.eggs--;s.hatch=40;quien[0]='1:¡Qué belleza de huevo! Camine con él: en cuarenta pasos sale del cascarón.'}
   break
  case 'tienda':tienda(v);return
 }
 if(s.lugar==='andes'&&g.id==='guia-andes'&&s.won&&!s.pista){
  quien[0]='0:¿Doña Aurora? Pasó por aquí con su farol, preguntando por el Relámpago.|3:Dijo que en el Catatumbo cada noche caen menos rayos, y siguió camino sin dormir.|1:Antes subió al templo de las águilas. ¡Vayan con cuidado, muchachos!|0:Busquen los cinco lugares míticos: en cada uno dejó una pista.'
  s.pista=true
 }
 const reto=g.reto,k=claveDe(g.x,g.y)
 if(reto&&s.retos.includes(k))quien[0]=reto.luego
 quien[0]=CRONICAS.acento(v,quien[0])
 say(...quien,v)
 if(g.hace==='director'&&!s.escenas.includes('camino'))dialogue.luego=()=>verEscena('camino')
 if(reto&&!s.retos.includes(k))dialogue.luego=()=>start({reto,k,nombre:g.nombre,quien:g.id})
}
function interact(){
 if(mode==='viaje'){if(viaje.ida){if(now()-viaje.ida.at>500)llegar()}else viajar();return}
 if(mode!=='world')return
 if(postal){cerrarPostal();return}
 if(cine){tocarCine();return}
 const p=panel()
 if(p){p.aceptar();if(panel())paint();else sync();return}
 if(dialogue){nextLine();return}
 if(recuerdo)return
 if(victory){cerrar();return}
 if(PLANO.aceptar()){sound('menu');paint();return}
 const c=near()
 if(!c)return
 mirar(c)
 switch(c.tipo){
  case 'gente':hablar(c.v);break
  case 'ambulante':BARRIOS.ambulante();return
  case 'cartel':if(encendido()&&c.c.x===FAROL.x&&c.c.y===FAROL.y)say(FAROL.dice,s.lider,'Farol de Aurora');else say('0:'+c.c.dice,null,'Letrero');break
  case 'cofre':abrir(c.c);break
  case 'vitrina':contarReliquia(c.r);break
  case 'secreto':AVENTURAS.hallar(c.q);break
  case 'bus':abrirMapa();return
  case 'ascensor':llamarAscensor();break
  case 'teleferico':subirTeleferico();return
  case 'recuerdo':evocar(c);break
  case 'perro':if(night())globo('corazon',()=>{const q=lugarPerro(c.p);return {x:q.x,y:q.y-20}});else amigarse(c.p);break
  case 'jefe':start(c.f);return
  case 'espanto':if(TERROR.asomar(c.e))sync();else start({esp:c.e});return
  case 'sitio':SITIOS.usar(c);break
  default:ANDANZAS.usar(c)
 }
 sync()
}
// Cada vitrina cuenta de dónde salió lo que guarda; vacía, da una pista.
const cuentos={
 raiz:['Raíz de Samán','0:La raíz sigue tibia. Dicen que los samanes viejos recuerdan a todos los que descansaron bajo su sombra.','1:Falta la raíz del Samán. Hay que bajar a su corazón, entre las raíces.'],
 pluma:['Pluma de Nieve','0:Una pluma blanca que no se derrite. Un cuento andino dice que cinco águilas se hicieron nieve sobre Mérida.','1:Aquí irá la pluma. Los andinos señalan siempre hacia los picos nevados.'],
 semilla:['Semilla del Autana','0:Una semilla que huele a todas las frutas. En la selva cuentan de un árbol que las daba juntas.','1:Aquí irá la semilla. La montaña del Autana se levanta en el Amazonas.'],
 eco:['Eco de Piedra','0:Acerque el oído: la piedra guarda el canto de los guácharos.','1:Aquí irá el eco. En Caripe hay una cueva que contesta.'],
 chispa:['Chispa del Catatumbo','0:Parpadea como el cielo del lago: sin trueno, y sin descanso.','1:Aquí irá la chispa. Hay que buscarla donde el lago relampaguea.']
}
// Con las cinco reunidas se enciende el farol de Aurora en el centro de la sala.
const FAROL={x:8,y:7,px:277,py:214,dice:'1:¡El farol de Aurora volvió a su sitio, y encendido!|0:Su luz apunta al sur, hacia el Roraima.|1:Doña Aurora está allá arriba. ¡Vamos a buscarla!'}
const encendido=()=>!!plano().vitrinas&&reliquias()>=5
function contarReliquia(r){
 const [n,hay,falta]=cuentos[r]||['Vitrina','0:El vidrio está limpio.','0:Está vacía.']
 say(COMERCIO.tener(s,r)?hay:falta,s.lider,n)
 // Con la reliquia en su sitio se vuelve a ver la escena del día en que la ganaron.
 const jefe=Object.keys(guardianes).find(k=>guardianes[k].reliquia===r)
 if(COMERCIO.tener(s,r)&&jefe)dialogue.luego=()=>verEscena(jefe)
}
// ---- Objetivo de la historia: casilla (si está a la vista en este mapa) y frase.
function objective(){
 const l=plano(),pto=(p,t)=>[p?.x??null,p?.y??null,t],sigue=l.tipo!=='mitico'&&(BARRAGAN.rumbo()||AVENTURAS.guia())
 if(sigue)return sigue
 if(l.terror){
  const f=s.fieras.find(f=>f.espanto)
  if(!f)return pto(l.puertas.find(p=>p.a==='salir'),'Salga de aquí')
  const t='Busque '+espantos[f.espanto][0].replace(/^El /,'al ').replace(/^La /,'a la ')
  return (TERROR.estado?.pasos||0)>160?pto(f,t+'. Siga la flecha'):[null,null,t+'. Sin correr']
 }
 if(l.tipo==='mitico'){
  const jefe=s.fieras.find(f=>f.jefe),altar=l.cofres.find(c=>c.hace&&!abierto(c)),don=l.cofres.find(c=>c.reliquia&&!abierto(c))
  if(altar)return pto(altar,'Toque el altar del relámpago')
  if(l.sala<3)return pto(l.puertas.find(p=>p.a===l.mito+'-'+(l.sala+1)),l.mito==='roraima'?'Siga subiendo':'Siga hacia lo profundo')
  if(jefe)return pto(jefe,'Pruebe su valor ante '+(jefe.jefe==='raices'?'la ':jefe.jefe==='roraima'?'':'el ')+guardianes[jefe.jefe].n)
  return don?pto(don,'Recoja la reliquia'):pto(l.puertas.find(p=>p.a==='salir'),'Salga a la luz')
 }
 const van=reliquias(),meta=!s.briefed?['escuela','Hable con el Director',()=>vecinos.find(v=>v.g.hace==='director')]
  :!s.won?['saman','Entre al Corazón del Samán',()=>l.puertas.find(p=>p.a==='raices-1')]
  :!s.pista?['andes','Hable con la Paramera',()=>vecinos.find(v=>v.g.id==='guia-andes')]:null
 const ciudad=LUGARES[aqui()],mito=ciudad.puertas.find(p=>LUGARES[p.a]?.mito&&!LUGARES[p.a].terror&&LUGARES[p.a].mito!=='roraima'),lejos=(id,ir)=>aqui()===id?null:l.parada?pto(l.parada,'Tome el por puesto '+aSitio(LUGARES[id].nombre)):[null,null,ciudad.tipo==='ruta'?'Siga el camino hasta el próximo pueblo':'Salga y tome el por puesto '+aSitio(LUGARES[id].nombre)]
 if(meta){
  const ir=lejos(meta[0]);if(ir)return ir
  return afuera()?pto(meta[2](),meta[1]):[null,null,meta[1]]
 }
 if(s.vencidos.includes('roraima'))return s.av.fin?[null,null,'Aurora sigue contando cuentos en la escuela']:lejos('escuela')||(afuera()?pto(vecinos.find(v=>v.g.aurora),'Hable con doña Aurora'):[null,null,'Salga a la escuela'])
 if(van>=5&&!s.escenas.includes('farol'))return lejos('escuela')||(afuera()?pto(l.puertas.find(p=>p.a==='int-reliquias'),'Lleve las reliquias a su sala'):[null,null,'Lleve las reliquias a su sala'])
 if(van>=5)return lejos('gransabana')||(afuera()?pto(l.puertas.find(p=>p.a==='roraima-1'),'Suba al Roraima'):[null,null,'Salga: el sendero al Roraima está afuera'])
 if(mito&&!s.vencidos.includes(LUGARES[mito.a].mito))return afuera()?pto(mito,'Explore: '+mito.rotulo):[null,null,'Explore: '+mito.rotulo]
 return [null,null,'Busque las reliquias de los lugares míticos · '+van+' de 5']
}
// ---- Cámara: sigue al jugador, se detiene en los bordes y centra los mapas pequeños.
function posicion(){
 const c=mio(),p=stride&&!motion.matches?Math.min(1,(now()-stride.at)/stride.dura):1
 // Se anda a saltos de casilla (rutas al tocar el mapa) o suelto (teclas y palanca).
 const suelto=p===1&&now()-marcha.at<70,anda=p<1||suelto
 return {p,anda,ciclo:suelto?marcha.dist/64%1:(s.steps%2+p)/2,corre:suelto?marcha.v>225:p<1&&stride.dura<150,x:Math.round(c.x-(1-p)*(c.x-(stride?.x??c.x))),y:Math.round(c.y-(1-p)*(c.y-(stride?.y??c.y)))}
}
function camara(){
 const l=plano(),{x,y}=posicion(),eje=(v,largo,ventana)=>largo<=ventana?Math.round((largo-ventana)/2):Math.max(0,Math.min(largo-ventana,v-ventana/2))
 return {x:eje(x,l.w*T,VISTA.w),y:eje(y-12,l.h*T,VISTA.h)}
}
let cam={x:0,y:0},luzSuelo=null,fuerzaFarol=0
const farolear=(x,y)=>{if(fuerzaFarol)halo(x,y-4,plano().tipo==='mitico'?4:2.5,fuerzaFarol)}
const seVe=(x,y,m=80)=>x>cam.x-m&&x<cam.x+VISTA.w+m&&y>cam.y-m&&y<cam.y+VISTA.h+m
// Recorte de una capa del lugar que cae en la ventana, en coordenadas del mapa.
function recorte(im){
 const x=Math.max(0,cam.x),y=Math.max(0,cam.y)
 return [x,y,Math.min(VISTA.w,im.width-x),Math.min(VISTA.h,im.height-y)]
}
function capa(n){
 const im=ART[hojaDe(n)]
 if(!im)return false
 const [x,y,w,h]=recorte(im);ctx.drawImage(im,x,y,w,h,x,y,w,h);return true
}
// Trozo de una hoja grande teñido con la luz del lugar, sin copiar la hoja entera.
let velo=null
function pedazo(im,x,y,w,h,a,b,color){
 if(w<=0||h<=0)return
 if(!color){ctx.drawImage(im,x,y,w,h,a,b,w,h);return}
 velo??=surface(VISTA.w,VISTA.h);const g=velo.getContext('2d')
 g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.drawImage(im,x,y,w,h,0,0,w,h)
 g.globalCompositeOperation='multiply';g.fillStyle=color;g.fillRect(0,0,w,h)
 g.globalCompositeOperation='destination-in';g.drawImage(im,x,y,w,h,0,0,w,h)
 ctx.drawImage(velo,0,0,w,h,a,b,w,h)
}
// Lo que tapa al grupo (animaciones, copas, techos) lleva la misma luz que el suelo: se junta todo y se tiñe una sola vez.
let montaje=null
function capaFrente(color){
 const im=ART[hojaDe('frente')],{w:W,h:H}=VISTA
 if(!color){vida('frente');if(im){const [x,y,w,h]=recorte(im);ctx.drawImage(im,x,y,w,h,x,y,w,h)}ANDANZAS.parches('frente');capaFiesta('frente');return}
 montaje??=surface(W,H);const g=montaje.getContext('2d')
 g.clearRect(0,0,W,H);g.save();g.translate(-cam.x,-cam.y);vida('frente',g);if(im){const [x,y,w,h]=recorte(im);g.drawImage(im,x,y,w,h,x,y,w,h)}ANDANZAS.parches('frente',g);capaFiesta('frente',g);g.restore()
 pedazo(montaje,0,0,W,H,cam.x,cam.y,color)
}
function casillas(){
 const c={'+':'#e6bb78',w:'#419faa',g:'#60a352',e:'#d8c29a',b:'#8a6148',t:'#2c6b48',h:'#a8734f',o:'#89775c',r:'#7cc4d8',m:'#7a68a8',d:'#ffe0a0','#':'#241c38'}
 plano().rejilla.forEach((row,r)=>[...row].forEach((t,k)=>{if(seVe(k*T,r*T,T))box(k*T,r*T,T,T,c[t]||'#98c868')}))
}
function vida(n,g=ctx){
 const t=temporadaAqui(),f=fiestaAqui()
 animar(n,g,ART['lugar-'+s.lugar+'-vida'],plano().vida)
 if(t)animar(n,g,ART['lugar-'+s.lugar+'-vida-'+t],ESTACIONES[s.lugar].vida?.[t])
 if(f?.vida)animar(n,g,ART['fiesta-'+f.lugar+'-vida'],f.vida)
}
function animar(n,g,im,lista){
 if(im&&lista)for(const v of lista)if(v.capa===n&&aSuHora(v)&&v.x<cam.x+VISTA.w&&v.x+v.w>cam.x&&v.y<cam.y+VISTA.h&&v.y+v.h>cam.y){
  const a=Math.max(0,cam.x-v.x),b=Math.max(0,cam.y-v.y),w=Math.min(v.w-a,VISTA.w),h=Math.min(v.h-b,VISTA.h)
  if(w>0&&h>0)g.drawImage(im,cuadro(v.ms)*v.w+a,v.v+b,w,h,v.x+a,v.y+b,w,h)
 }
}
// ---- Figuras.
// Persona en el mapa: 32×40, cuatro direcciones (frente, izquierda, derecha, espalda). «paso» es una columna de la hoja
// sencilla o, al andar, {ciclo de 0 a 1 cada dos casillas, corre}: entonces usa la hoja de ocho cuadros si ya llegó.
function person(id,x,y,dir=0,paso=0,sombra=true){
 const im=arte('anda-'+id),{ciclo,corre}=paso,hoja=ciclo!==undefined&&ART['pasos-'+id]
 if(sombra)oval(ctx,x,y,11,4,'#1a113060')
 if(hoja){spr(ctx,hoja,Math.floor(ciclo*8)%8*32,(corre&&hoja.height>200?dir+4:dir)*40,32,40,x-16,y-38);return}
 if(im){spr(ctx,im,(ciclo===undefined?paso:[1,2,3,2][Math.floor(ciclo*4)%4])*32,dir*40,32,40,x-16,y-38);return}
 box(x-7,y-9,14,9,'#293e52');box(x-9,y-20,18,12,'#176587');box(x-7,y-31,14,12,'#bd713f')
 if(dir<3)for(const a of [-4,2])box(x+a,y-27,2,3,ink)
 oval(ctx,x,y-31,14,4,'#ffd678')
}
// Criatura en el mapa: 32×32 con los pies en la línea 30; los guardianes y el Silbón tienen figura grande.
function mini(m,x,y,sombra=true,voltea=false){
 const e=especie(m),grande=(m.jefe||e==='silbon')&&arte('grande-'+e),G=grande?.height||32,im=!grande&&arte('mini-'+e)
 if(sombra)oval(ctx,x,y,grande?G*.36:11,grande?6:4,'#1a113060')
 if(grande)spr(ctx,grande,cuadro(200)*G,0,G,G,x-G/2,y-(G===64?61:46))
 else if(im){const f=m.raro&&ctx.filter;if(f)ctx.filter='hue-rotate('+m.raro+'deg) saturate(1.25)';spr(ctx,im,cuadro(180)*32,0,32,32,x-16,y-30,1,voltea);if(f)ctx.filter=f}else mancha(ctx,m.id===undefined?{...m,id:7}:m,x,y,12)
}
function jugador(){
 if(embarcado())return barca()
 if(montando())return ANDANZAS.jinete()
 const {x,y,anda,ciclo,corre}=posicion(),paso=anda?{ciclo,corre}:0
 if(enBici())return {x,y,figura(){ciclista(s.lider,x,y,s.dir||0,paso.ciclo)},dibuja(sombra=true){if(sombra){oval(ctx,x,y,17,5,'#ffe68270');oval(ctx,x,y,12,3,'#1a113060')}ciclista(s.lider,x,y,s.dir||0,paso.ciclo)}}
 return {x,y,figura(){person(s.lider,x,y,s.dir||0,paso,false)},dibuja(sombra=true){
  const c=celda(s.x,s.y),im=ART[hojaDe('suelo')],alto=!im?0:c==='g'?anda?9:12:c==='r'?8:0
  if(sombra)oval(ctx,x,y,15,5,'#ffe68270')
  if(!sombra){ctx.save();ctx.beginPath();ctx.rect(x-64,y-128,128,alto?133-alto:160);ctx.clip()}
  person(s.lider,x,y,s.dir||0,paso,sombra)
  if(!sombra)ctx.restore()
  // La hierba alta y el agua tapan los pies.
  else if(alto)taparPies(im,alto,x,y)
 }}
}
function lugarVecino(v){
 const p=motion.matches?1:Math.min(1,(now()-v.at)/420)
 return {p,x:Math.round(v.x*T+16-(1-p)*T*v.a),y:Math.round(pies(v.y)-(1-p)*T*v.b)}
}
function vecino(v){
 const {p,x,y}=lugarVecino(v)
 const t=motion.matches?0:now()+v.g.x*713,dir=dialogue?.v===v||v.g.pasea||dist(v,s)>2?v.dir:Math.abs(s.x-v.x)>Math.abs(s.y-v.y)?s.x<v.x?1:2:s.y<v.y?3:0
 const paso=p<1?{ciclo:((v.n||0)%2+p)/2}:t%2600<260?2:0
 return {y,x,figura(){person(v.g.id,x,y,dir,paso,false)},dibuja(){
  person(v.g.id,x,y,dir,paso)
  // Quien quiere pelear o ayudar lo anuncia con un gesto sobre la cabeza.
  const g=v.g,llama=AVENTURAS.llama(v),seña=llama==='nuevo'?'#ff9fb0':llama==='sigue'?'#92efda':g.reto&&!s.retos.includes(claveDe(g.x,g.y))?'#ff8468':SITIOS.llama(v)||FASE8.llama(v)||(g.hace==='tienda'||g.vende?gold:g.hace==='cura'?'#92efda':null)
  if(seña&&!dialogue)SITIOS.seña(x,y-46,seña,g.x)
 }}
}
function bus({x:a,y:b}){
 const x=a*T+16,y=pies(b)
 const figura=()=>{
  if(ART.porpuesto)spr(ctx,ART.porpuesto,cuadro(220)*64,0,64,56,x-32,y-48+(motion.matches?0:Math.round(1.5*Math.sin(now()/420))))
  else{box(x-24,y-30,48,24,'#d94c37');for(let j=0;j<3;j++)box(x+j*15-20,y-26,12,10,'#9bdfdb')}
 }
 return {x,y,ancho:32,figura,dibuja(){oval(ctx,x,y+2,28,5,'#1a113050');figura()}}
}
function cofre(c){
 const x=c.x*T,y=c.y*T,ya=abierto(c),n=c.reliquia?ya?3:2:ya?1:0
 return {y:y+26,dibuja(){
  if(c.hace){if(!ya){const u=motion.matches?0:Math.round(2*Math.sin(now()/300));raya([[x+20,y+2+u],[x+12,y+13+u],[x+20,y+12+u],[x+11,y+25+u]],4,ink,1);raya([[x+20,y+2+u],[x+12,y+13+u],[x+20,y+12+u],[x+11,y+25+u]],2,'#ffe571',1)}return}
  if(ART.cofre)spr(ctx,ART.cofre,n*32,0,32,32,x,y-2);else box(x+7,y+12,18,14,ya?'#6b4b3a':'#d59a4c')
 }}
}
function nido({x,y}){
 const X=x*T+16,Y=y*T+26
 return {y:Y,dibuja(){oval(ctx,X,Y,13,5,'#4a2f2a');oval(ctx,X,Y-2,11,4,'#8a5c3c');oval(ctx,X,Y-10,8,10,ink);oval(ctx,X,Y-10,6,8,'#fff1c1');for(const [a,b] of [[-3,-13],[1,-9],[-2,-6]])box(X+a,Y+b,3,2,'#6fd0c4');box(X-3,Y-16,2,2,'#ffffff')}}
}
function fiera(f){
 const p=motion.matches||f.at===undefined?1:Math.min(1,Math.max(0,(now()-f.at)/200)),x=Math.round(f.x*T+16-(1-p)*T*(f.a||0)),y=Math.round(pies(f.y)-(1-p)*T*(f.b||0))
 // En su guarida el espanto se ve de cuerpo entero; El Olvido también.
 if(f.espanto||f.jefe==='roraima')return {x,y,dibuja(){const im=arte('bicho-'+(f.espanto||'olvido')),t=motion.matches?0:now();oval(ctx,x,y,26,7,'#05030a90');if(im)spr(ctx,im,cuadro(260)*128,0,128,128,x-64,y-118+Math.round(2*Math.sin(t/500)),1,s.x*T<x);else mini(f,x,y)}}
 return {x,y,dibuja:()=>mini(f,x,y)}
}
// Reliquias ganadas, cada una en su vitrina de la Escuela.
function vitrina(v){
 const i=Object.values(guardianes).findIndex(g=>g.reliquia===v.reliquia)
 return {y:v.py,dibuja(){
  if(i<0||!COMERCIO.tener(s,v.reliquia))return
  halo(v.px,v.py-22,1.6,.7)
  if(ART.reliquias)spr(ctx,ART.reliquias,i*48,cuadro(190)*48,48,48,v.px-24,v.py-44)
 }}
}
// Todo lo que se dibuja de pie, de atrás hacia delante.
function actores(){
 const l=plano(),lista=[jugador(),...sequito(),...comparsa(),...palomas(false),...ANDANZAS.actores(l),...SITIOS.figuras(l),...FASE8.figuras(l),...AVENTURAS.figuras(),...alAire(l)?AMBIENTE.figuras(l,now()):[]],e=espanto(),luz=sitioRecuerdo(l)
 if(recuerdo)return [aurora(),...l.parada?[bus(l.parada)]:[],...l.cofres.map(cofre)].sort((a,b)=>a.y-b.y)
 for(const p of perros)if(seVe(p.x*T,p.y*T))lista.push(perro(p))
 if(luz)lista.push(llamita(luz))
 for(const v of vecinos)if(seVe(v.x*T,v.y*T))lista.push(vecino(v))
 if(l.parada&&seVe(l.parada.x*T,l.parada.y*T))lista.push(bus(l.parada))
 for(const c of l.cofres)if(seVe(c.x*T,c.y*T))lista.push(cofre(c))
 for(const f of s.fieras)if(seVe(f.x*T,f.y*T))lista.push(fiera(f))
 for(const c of coches){const r=!c.fuera&&cuerpo(c);if(r&&seVe((r.x0+r.x1)/2,r.y1,120))lista.push(coche(c))}
 for(const v of l.vitrinas||[])lista.push(vitrina(v))
 if(encendido())lista.push({y:FAROL.y*T+29,dibuja(){
  halo(FAROL.px,FAROL.py+12,motion.matches?3.4:3.4+.2*Math.sin(now()/260),.95)
  if(ART.reliquias)spr(ctx,ART.reliquias,240,cuadro(150)*48,48,48,FAROL.px-24,FAROL.py-16)
 }})
 const h=huevo();if(h)lista.push(nido(h))
 if(e){const [x,y]=apartado(l,'gr');if(s.x!==x||s.y!==y)lista.push({y:pies(y),dibuja:()=>mini({esp:e,id:espantos[e][1]},x*T+16,pies(y))})}
 return lista.sort((a,b)=>a.y-b.y)
}
// ---- El mundo entero, de atrás hacia delante.
function cargando(){
 box(0,0,640,416,'#1a1428')
 const t=motion.matches?0:now()
 if(ART['bus-mapa'])spr(ctx,ART['bus-mapa'],cuadro(170)*32,0,32,32,288,150,2)
 for(let i=0;i<3;i++)box(300+i*16,238+(Math.floor(t/220)%3===i?-4:0),8,8,gold)
 pixelText(plano().nombre,320,284,{align:'center',color:gold})
}
function paintWorld(){
 if(s.fight)return
 if(!listo()){cargando();return}
 const l=plano(),libre=alAire(),L=luzAhora(),yo=jugador();cam=camara()
 if(FOTO.abierto){cam.x+=Math.round(FOTO.dx);cam.y+=Math.round(FOTO.dy)}
 if(l.w*T<VISTA.w||l.h*T<VISTA.h)box(0,0,640,416,'#120d1c')
 // Aire: el tono que multiplica la escena. Fuera cambia poco a poco con la hora; dentro, de las lámparas; en las cuevas lo trae el lugar.
 const tono=libre?L.tono:l.aire||(L.noche>.05?mezclar('#ffffff','#d9cdea',L.noche):null),claro=libre&&!L.figuras
 const figuras=libre?L.figuras:l.tipo==='mitico'?'#e6dff2':null
 cam.x+=TERROR.temblor();if(l.metro?.vagon)cam.y+=METRO.meneo(s,now())
 ctx.save();ctx.translate(-cam.x,-cam.y)
 if(l.fondo)lejanias(l)
 if(!capa('suelo'))casillas()
 AMBIENTE.pintarOrilla(l,now());ANDANZAS.suelo(l);FASE8.cada('suelo',l)
 BARRIOS.pintar(ctx,now())
 BARRAGAN.suelo(ctx)
 VIAJES.paisaje(ctx,now(),l)
 vida('suelo');capaFiesta('suelo');pintaHuellas();AMBIENTE.pintarSuelo(now());TERROR.pintarSuelo();if(embarcado()||montando())pintaOndas()
 if(!libre)AMBIENTE.pintarVentanas(l,now());else AMBIENTE.pintarNubes(l,now())
 if(tono){ctx.save();ctx.globalCompositeOperation='multiply';box(cam.x,cam.y,640,416,tono);ctx.restore()}
 // El farol alumbra el suelo; las figuras van encima, menos oscuras que el paisaje, para que se lean.
 luzSuelo=tono;fuerzaFarol=l.tipo==='mitico'?.55:libre?L.farol:0
 if(libre&&mojado>.02)box(cam.x,cam.y,640,416,'#22386a'+Math.round(30*mojado).toString(16).padStart(2,'0'))
 if(l.tipo==='azotea')lucesLejanas(l,L.faros)
 if(!recuerdo)farolear(yo.x,yo.y)
 for(const c of l.cofres)if(!abierto(c)&&(c.reliquia||c.hace)&&seVe(c.x*T,c.y*T))halo(c.x*T+16,c.y*T+12,2,.8)
 for(const f of s.fieras)if(seVe(f.x*T,f.y*T))halo(f.x*T+16,pies(f.y)-14,f.jefe?4:2,.35)
 pintaPolvo();if(!FOTO.abierto&&!recuerdo){destellos();anillo()}
 try{
  tinte=figuras;const gente=actores();if(libre)charcos(gente);for(const a of gente)a.dibuja()
  tinte=null;TERROR.pintarSombra();ANDANZAS.techo(l);FASE8.cada('techo',l);capaFrente(claro?null:tono)
  // Detrás de copas y techos se adivina la silueta.
  if(!recuerdo){tinte=figuras;ctx.save();ctx.globalAlpha=.6;yo.dibuja(false);ctx.restore()}
  tinte=figuras;BARRAGAN.balcon();for(const a of palomas(true))a.dibuja()
  if(libre)AMBIENTE.cielo(l,now())
  FASE8.cada('cielo',l)
 }finally{tinte=null}
 // Luces de ventanas, faroles y hongos: plenas de noche y en las cuevas, tenues al atardecer.
 const luz=libre?L.faros:l.tipo==='mitico'?1:.55+.4*L.noche
 if(luz){ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=luz*(motion.matches?1:.95+.05*Math.sin(now()/190));capa('luz');capaFiesta('luz');ctx.restore()}
 if(libre&&L.faros>.25)faros(L)
 ANDANZAS.luces(l,L.faros);FASE8.cada('luces',l,L.faros);AMBIENTE.pintarAire(now())
 if(libre)cables()
 letrerosCierre();pintaGlobos()
 ctx.restore()
 if(l.fondo&&l.tipo!=='azotea')niebla(l.fondo,.85,cam.x*1.25)
 if(libre){ambient();drawWeather(ctx)}
 FASE8.cada('encima',l);pasto();TERROR.pintarNoche()
 if(FOTO.abierto){if(!fotoLimpia)FOTO.pintar();return}
 if(!dialogue&&!recuerdo)mapHints()
 if(!dialogue&&!recuerdo&&!cine&&!victory&&!postal&&!panel()&&!rotulo&&PLANO.estado<2)pintaGrupo()
 if(!dialogue&&!ocupado()&&!victory)PLANO.pintar()
 charla();sepia()
 pintaPalanca();pintaVelo();if(PLANO.estado<2&&!recuerdo&&!cine)letreroLugar();if(!panel())toast();pintaPostal();panel()?.pintar()
}
// Lo escondido no se anuncia: brilla apenas, y solo si se pasa cerca.
function destellos(){
 for(const q of AVENTURAS.secretos()){
  const d=Math.hypot(q.x-s.x,q.y-s.y);if(d>5.5||!seVe(q.x*T,q.y*T))continue
  const u=motion.matches?.5:(now()+q.x*371)/1500%1,r=u<.5?u*2:2-u*2,x=q.x*T+16+(q.y%3-1)*4,y=pies(q.y)-9;ctx.save();ctx.globalAlpha=r*Math.min(1,(6-d)/3)
  box(x-1,y-5,2,10,'#fff6d0');box(x-5,y-1,10,2,'#fff6d0');box(x-2,y-2,4,4,'#ffffff');if(d<2.5){box(x+7,y-7,2,2,gold);box(x-9,y+4,2,2,gold)}ctx.restore()
 }
}
function anillo(){
 const [a,b,n]=PLANO.guia()||objective()
 if(a===null||dialogue||!seVe(a*T,b*T))return
 aro(a*T+16,pies(b)-1,(19+(motion.matches?0:2*Math.sin(now()/380)))*(n.startsWith('Tome')?1.6:1),gold)
}
function mapHints(){
 const [a,b]=PLANO.guia()||objective()
 if(a!==null){
  const x=a*T+16-cam.x,y=b*T+19-cam.y,X=Math.max(18,Math.min(622,x)),Y=Math.max(18,Math.min(398,y))
  if(x!==X||y!==Y){
   ctx.save();ctx.translate(X,Y);ctx.rotate(Math.atan2(y-Y,x-X));ctx.fillStyle=gold;ctx.strokeStyle=ink;ctx.lineWidth=3
   ctx.beginPath();ctx.moveTo(12,0);ctx.lineTo(-9,-10);ctx.lineTo(-6,0);ctx.lineTo(-9,10);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()
  }
 }
 if(victory||brindis&&now()-brindis.at<brindis.dura)return
 // Nombre de quien se puede tocar o de la puerta que se tiene delante.
 const c=near(),[u,v]=frente(),p=!c&&(puertaEn(s.x+u,s.y+v)||puertaEn(s.x+2*u,s.y+2*v))
 if(c)tag(c.n,c.x*T+16-cam.x,Math.max(30,pies(c.y)-cam.y-({gente:44,bus:62,jefe:70,espanto:52,cofre:34,cartel:44,vitrina:58,ascensor:40,teleferico:58,recuerdo:40,perro:34,secreto:30,metro:52,juego:30,recurso:46,obra:-34,mirador:40}[c.tipo]||42)))
 else if(p&&p.rotulo)tag(p.a==='salir'?'Salir':p.rotulo,p.x*T+16-cam.x,Math.max(30,p.y>s.y?pies(s.y)-cam.y-48:p.y*T-cam.y-22))
}
function letreroLugar(){
 if(!rotulo)return
 const e=now()-rotulo.at,dura=rotulo.d?3400:2000
 if(e>=dura){rotulo=null;return}
 const k=motion.matches?1:Math.min(1,e/240,(dura-e)/240),n=rotulo.n?renglones(rotulo.n,21):[],d=rotulo.d?renglones(rotulo.d,32):[],px=font?12:15
 const w=Math.max(0,...n.map(r=>r.length*px*1.5),...d.map(r=>r.length*px))+34,h=10+n.length*32+d.length*22+(d.length?4:0),x=Math.round(10-(1-k)*(w+20))
 marco(x,10,w,h,FILETE[region()]);n.forEach((r,i)=>pixelText(r,x+17,41+i*32,{color:gold,escala:3}));d.forEach((r,i)=>pixelText(r,x+17,30+n.length*32+i*22))
}
// Aviso corto al pie de la pantalla, sin parar el juego.
function toast(){
 if(!brindis&&porDecir.length&&!dialogue&&!postal)avisar(porDecir.shift())
 if(document.body)document.body.dataset.aviso=brindis&&!dialogue?'si':'no'
 if(!brindis||dialogue)return
 const e=now()-brindis.at
 if(e>=brindis.dura){brindis=null;return}
 const k=narrow()?3:2,lin=renglones(brindis.t,Math.floor(560/(6*k))),alto=20+lin.length*11*k+4,y=406-alto*(motion.matches?1:Math.min(1,e/160))
 marco(20,y,600,alto);lin.forEach((r,i)=>pixelText(r,320,y+12+(i+1)*11*k-2,{escala:k,align:'center'}))
}
