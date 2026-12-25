'use strict';
// La pelea: turnos por rapidez, cuatro puestos, habilidades por oficio y órdenes sobre la propia escena.
// Se carga después de oficios.js. Las cuentas se hacen al momento; lo que se ve queda agendado en «turno».
const CAST=480,CUT=900,ARO=1150,JUSTO=.74
const poses=new WeakMap(),saltos=new WeakMap(),hits=[],fx=[],gritos=[]
let arrival=null,victory=null,transition=null,corte=null,entrada=null,trio=null
let espera=0,turno=0 // «turno» es el momento en que la escena queda libre para el golpe siguiente
let carta='raiz',porElegir=null // qué lista de órdenes se ve y la habilidad que espera a que se elija a quién
const gente6=m=>!!(m.oficio||m.rid) // figuras de persona: hojas «lucha», de 112×112
const hojaPelea=m=>m.oficio?'lucha-'+heroe(s.heroes.indexOf(m))+'-'+m.rango:m.rid?'lucha-'+m.rid+'-'+(m.fase||1):(sitio(m).lado<0?'bicho-':'aliado-')+especie(m)
const puntoDe=(m,k)=>{const d=DATOS.lucha?.[m.oficio?heroe(s.heroes.indexOf(m)):m.rid]?.[m.rango||m.fase||1];return d?.[k]}
// ---- Poses: 0 guardia · 1 golpe · 2 dolor · 3 victoria · 4 poder. En las hojas de persona cada una tiene su fila; las criaturas tienen tres.
const FILA_LUCHA={0:[0,6,165],1:[1,6,96],4:[2,6,96],2:[3,2,170],3:[4,6,150]},FILA_BICHO={0:[0,4,230],1:[1,4,125],4:[1,4,125],2:[2,4,120],3:[0,4,170]}
function animate(m,row,at=now()){
 const state=poseOf(m)
 if(at>now()){state.cola.push({row,at});return}
 state.row=row;state.since=at;state.frame=0
}
function poseOf(m,t=now()){
 let state=poses.get(m)
 if(!state){state={row:0,frame:0,since:0,happy:-Infinity,cola:[]};poses.set(m,state)}
 while(state.cola.length&&t>=state.cola[0].at){const {row,at}=state.cola.shift();state.row=row;state.since=at}
 const [,n,ms]=(gente6(m)?FILA_LUCHA:FILA_BICHO)[state.row]
 if(state.row&&state.row!==3&&m.hp>0&&t-state.since>=n*ms){state.row=0;state.since=0}
 const [,q,paso]=(gente6(m)?FILA_LUCHA:FILA_BICHO)[state.row],k=Math.max(0,Math.floor((t-state.since)/paso))
 state.frame=motion.matches&&state.row!==2?state.row===3?2:0:state.row===3&&k>=q?q-3+[0,1,2,1][k%4]:state.row===2?Math.min(q-1,k):k%q
 return state
}
function expression(m,t=now()){
 if(victory)return victory.lost?3:1
 const pose=poseOf(m,t)
 if(pose.row===2)return 2
 if(m.hp<m.max*.3)return 3
 return pose.row===3||t>=pose.happy&&t-pose.happy<780?1:0
}
// ---- Quién está dónde. Pies en píxeles de la escena.
const PLAZAS={1:[[196,296]],2:[[222,290],[116,304]],3:[[240,292],[156,266],[100,314]],4:[[252,292],[176,264],[126,316],[54,286]]}
const FRENTE={1:[[492,300]],2:[[428,312],[544,262]],3:[[420,316],[508,254],[592,306]]}
function sitio(m){
 const g=allies(),i=g.indexOf(m)
 if(i>=0){const [x,y]=(PLAZAS[Math.min(4,g.length)])[Math.min(3,i)];return {x:i>3?x-30:x,y,alto:gente6(m)?2*(puntoDe(m,'alto')||84):128,lado:1}}
 const {foes}=s.fight||victory?.fight||{foes:[m]},p=FRENTE[Math.max(1,Math.min(3,foes.length))][Math.max(0,Math.min(2,foes.indexOf(m)))]
 return {x:p[0],y:p[1],alto:gente6(m)?2*(puntoDe(m,'alto')||84):m.jefe?216:m.esp?196:170,lado:-1}
}
// ---- Orden de actuación. Cada quien tiene una clave corta para que la partida se pueda guardar a mitad de pelea.
const clave=m=>{let i=s.heroes.indexOf(m);if(i>=0)return 'h'+i;i=s.team.indexOf(m);return i>=0?'c'+i:'f'+s.fight.foes.indexOf(m)}
const quien=k=>k?{h:s.heroes,c:s.team,f:s.fight?.foes||[]}[k[0]][+k.slice(1)]:undefined
// A quién le toca dar órdenes; nadie si está actuando un rival.
const actor=()=>s.fight?.toca&&s.fight.toca[0]!=='f'?quien(s.fight.toca):null
const rapidezDe=m=>cifras(m).rapidez-(tieneEstado(m,'frenado')?5:0)
const proximos=()=>{
 const f=s.fight,ya=[f.toca,...f.cola].filter(k=>quien(k)?.hp>0)
 return [...ya,...live([...allies(),...f.foes]).sort((a,b)=>rapidezDe(b)-rapidezDe(a)).map(clave)]
}
const objetivo=()=>{const f=s.fight.foes,m=f[s.fight.blanco||0];return m?.hp>0?m:live(f)[0]}
function apuntarA(m){
 if(mode!=='fight'||!m?.hp||m===objetivo())return
 s.fight.blanco=s.fight.foes.indexOf(m);sound('menu');sync()
}
function otroBlanco(d=1){const f=live(s.fight.foes);if(f.length>1)apuntarA(f[(f.indexOf(objetivo())+d+f.length)%f.length])}
// ---- Empezar.
const ENTRADA=3700,epitetos={raices:'Corazón del Samán',aguilas:'Guardiana de la sierra nevada',autana:'Vigía del árbol de los frutos',guacharo:'Voz de la cueva honda',relampago:'Dueño del Catatumbo',roraima:'Lo que se tragó los nombres',
 silbon:'Errante de la sabana',sayona:'Sombra de los caminos',llorona:'Llanto del río',candileja:'Fuego que persigue',jinete:'Trueno de la medianoche',zamuros:'Los que llegan primero'}
const nivelGrupo=()=>{const g=enGrupo();return Math.max(1,Math.round(g.reduce((n,m)=>n+m.lv,0)/g.length))}
// Los Zamuros: el trío rival. Tres personas con su propio oficio y sus propias mañas.
const RIVALES={
 severo:{n:'Severo',t:2,rapidez:11,golpes:[['Vara de sombra',2,1.15,'uno',['miedo',2,.4]],['Mirada fría',2,.6,'todos',['debil',2,.5]]]},
 brasa:{n:'Brasa',t:0,rapidez:14,golpes:[['Navajazo',0,1.2,'uno',['ardor',3,.4]],['Candelazo',0,.65,'todos',['ardor',2,.4]]]},
 morocho:{n:'Morocho',t:5,rapidez:7,golpes:[['Puño de tranca',5,1.4,'uno',['aturdido',1,.25]],['Pisotón',5,.6,'todos',['frenado',2,.6]]]}
}
function rival(id,nivel,x={}){
 const hp=x.hp||40+9*nivel
 return {id,lv:nivel,nivel,rival:true,n:species[id][0],t:species[id][1],hp,max:hp,boss:false,estados:{},...x}
}
function start(m){
 victory=null;dialogue=ruta=null;stride=null;soltar();hits.length=fx.length=gritos.length=0;grassStep=null;corte=entrada=trio=null;turno=0;carta='raiz';porElegir=null
 for(const a of allies()){poses.delete(a);a.estados={};a.descansa=0;if(a.oficio){a.brioMax=brioMax(a);a.brio=Math.min(a.brioMax,oficioDe(a).nace+Math.floor(bonosDe(a).brio/2));a.ultima=null}}
 const l=plano(),jefe=m.jefe&&guardianes[m.jefe],alma=m.esp&&espantos[m.esp],reto=m.reto,boss=!!(jefe||alma),n=Math.max(1,nivelGrupo()+(l.tipo==='mitico'?(l.sala||1)-1:0)+(m.raro?1:0))
 let foes
 if(m.zamuros)foes=['brasa','severo','morocho'].slice(0,m.zamuros.n||3).map(k=>rival(8,n,{rid:k,n:RIVALES[k].n,t:RIVALES[k].t,rapidez:RIVALES[k].rapidez,fase:m.zamuros.fase||1,hp:Math.round((58+13*n)*(k==='morocho'?1.3:1)),reto:true}))
 else if(alma)foes=[rival(alma[1],n,{boss,esp:m.esp,n:alma[0],t:alma[2],hp:Math.round((230+30*n)*(l.terror&&TERROR.contra(m.esp)?.8:1))})]
 else if(jefe)foes=[rival(jefe.id,n,{boss,jefe:m.jefe,n:jefe.n,t:jefe.t,hp:Math.round(jefe.hp*.9)+34*n})]
 else if(reto)foes=reto.equipo.slice(0,3).map(id=>rival(id,n,{hp:48+10*n}))
 else{
  foes=[rival(m.id,n,{raro:m.raro||raroAhora?.()})]
  // La manada es de la misma zona: hasta tres cuando el grupo va completo.
  const f=l.fauna?.length?l.fauna:[m.id],mas=[0,0,0,1,1,1,1,2][pick(live(allies()).length>2?8:6)]
  for(let i=0;i<mas;i++)foes.push(rival(f[pick(f.length)],n))
 }
 const enemy=foes[0]
 for(const f of foes){pide(f.rid?'lucha-'+f.rid+'-'+f.fase:'bicho-'+especie(f),'mini-'+especie(f),...f.rid?['cara-'+f.rid]:['golpe-'+especie(f)]);if(!f.rid)fichar(f,1)}
 for(const a of s.team)fichar(a,2)
 pide('heridas','iconos-6',...enGrupo().flatMap(a=>{const id=heroe(s.heroes.indexOf(a));return ['lucha-'+id+'-'+a.rango,'ficha-'+id,'cara-'+id,'enfado-'+id]}));aguantaron.clear()
 for(const a of s.team)pide('aliado-'+especie(a),'mini-'+especie(a),'golpe-'+especie(a))
 s.fight={foes,cola:[],toca:null,ronda:0,blanco:0,log:'',source:m.x===undefined?null:{x:m.x,y:m.y},zamuros:m.zamuros||null,
  reto:reto?{k:m.k,cacao:reto.cacao,luego:reto.luego,quien:m.quien,nombre:m.nombre}:null}
 s.fight.log=foes.map(m=>m.n+' · '+types[m.t]).join(' / ')
 arrival={at:now(),title:m.zamuros?'¡Los Zamuros otra vez!':reto?'¡'+m.nombre+' quiere pelear!':jefe?'¡'+enemy.n+'!':enemy.raro?'¡'+enemy.n+' de color raro!':'¡Aparece '+enemy.n+'!'}
 if(boss){entrada={at:now(),m:enemy,quien:m.jefe||m.esp};arrival=null}
 avanzar()
}
const aguantaron=new Set(),UNION=12
// ---- La ronda.
function nuevaRonda(){
 const f=s.fight
 f.ronda++
 f.cola=live([...allies(),...f.foes]).map(m=>[rapidezDe(m)+Math.random()*4,clave(m)]).sort((a,b)=>b[0]-a[0]).map(q=>q[1])
 for(const m of live(f.foes))m.plan=planear(m)
}
const cuando=()=>Math.max(now()+espera,turno)
const gritar=(m,n,at=cuando(),c)=>{if(gritos.length>7)gritos.shift();gritos.push({m,n,at,c})}
// Lo que pasa al empezar el turno de alguien. Devuelve false si no llega a actuar.
function empezarTurno(m){
 const e=m.estados||={},f=s.fight
 for(const [k,t] of [['ardor',0],['veneno',5]])if(e[k]>0&&m.hp>0){
  const d=Math.max(2,Math.round(m.max*(m.boss?.018:.06))),at=cuando()
  m.hp=Math.max(0,m.hp-d);impact(m,d,t,false,at);turno=at+360;f.log+=' '+ESTADOS[k].n+': '+guerra(m)+' −'+d+'.'
  if(!m.hp)caer(m,at)
 }
 if(!m.hp)return false
 if(e.regenera>0)sanar(m,Math.round(m.max*.08),cuando())
 let pierde=null
 if(e.aturdido>0)pierde='¡Aturdido!'
 else if(e.miedo>0&&Math.random()<.22)pierde='No se atreve…'
 for(const k in e){if(k==='escudo')continue;if(--e[k]<=0)delete e[k]}
 if(pierde){if(m.boss&&pierde==='¡Aturdido!')e.inmune=3;gritar(m,pierde);turno=cuando()+620;f.log+=' '+guerra(m)+' pierde el turno.';return false}
 if(m.oficio)m.brio=Math.min(m.brioMax,m.brio+oficioDe(m).gana)
 if(m.descansa)m.descansa--
 return true
}
function avanzar(){
 const f=s.fight
 for(let n=0;n<80;n++){
  if(!s.fight||terminar())return
  if(!f.cola.length)nuevaRonda()
  const k=f.cola.shift(),m=quien(k)
  if(!m?.hp)continue
  f.toca=k
  if(!empezarTurno(m))continue
  carta='raiz';porElegir=null
  if(k[0]==='f'){atacaRival(m);return}
  sync('fight');return
 }
}
// ---- Cuentas de un golpe.
const ventaja=(t,b)=>t==null?1:(t+1)%6===b.t?1.5:(b.t+1)%6===t?.75:1
const fragil=m=>(m.t+5)%6
function calcular(a,b,h,nota=0){
 const c=cifras(a),d=cifras(b),t=h.t,base=h.fis?c.fuerza:h.id==='basico'?Math.max(c.fuerza,c.poder*.85):c.poder
 let x=h.x*ventaja(t,b),critico=nota===2||Math.random()*100<c.suerte
 if(t!=null){if(sky()===t)x*=1.25;if(night()&&t===2)x*=1.2;if(t===4&&tieneEstado(b,'empapado'))x*=1.5}
 x*=[1,1.25,1.4][nota]*(critico?1.35:1)
 if(tieneEstado(a,'animo'))x*=1.25
 if(tieneEstado(a,'miedo'))x*=.75
 if(tieneEstado(a,'debil'))x*=.72
 if(h.alma&&b.esp)x*=h.alma
 if(h.remata&&b.hp<b.max/2)x*=h.remata
 // Condiciones de cada oficio.
 if(a.oficio==='lider'&&b.rival&&!b.rid&&s.fichas[especie(b)]===2)x*=1.2
 if(a.oficio==='chelo'&&!night())x*=1.2
 if(a.oficio&&s.pandilla?.vinculos?.[a.oficio]>=2)x*=1.1
 if(b.oficio&&s.pandilla?.vueltas&&a.rival)x*=1.15
 if(a.oficio==='maru'&&sky()===4)x*=1.25
 if(a.oficio==='kaiy'&&a.hp<a.max/2)x*=1.3
 if(b.oficio==='kaiy'&&b.hp<b.max/2)x*=.8
 if(tieneEstado(b,'guardia'))x*=.5
 if(tieneEstado(b,'firme'))x*=.6
 return {dmg:Math.max(1,Math.round(base*x*100/(100+7*d.defensa)*(.94+Math.random()*.12))),critico,ventaja:ventaja(t,b)}
}
function impact(m,dmg,t,critical=false,at=cuando(),golpe=null,cura=false){
 if(!cura&&dmg)animate(m,2,at)
 if(hits.length>=14)hits.shift()
 const {x,y,alto}=sitio(m)
 hits.push({m,dmg:cura?-dmg:dmg,x,y:y-alto*.55,at,t:t??5,critical,strong:!cura&&dmg>=m.max*.22,text:cura?'+'+dmg:dmg?'-'+dmg:'¡Esquiva!',golpe,cura})
}
// Quita vida: primero gasta el abrigo; luego baja la barra. Avisa a los oficios que viven de eso.
function herir(b,dmg,t,critico,at,golpe){
 const e=b.estados||={};let d=dmg
 if(e.escudo>0){const q=Math.min(e.escudo,d);e.escudo-=q;d-=q;if(e.escudo<=0)delete e.escudo;if(!d){gritar(b,'¡Abrigo!',at,ESTADOS.escudo.c);impact(b,0,t,false,at,golpe);hits.at(-1).text='0';return 0}}
 const salva=d>=b.hp&&b.carino>=5&&s.team.includes(b)&&!aguantaron.has(b)
 b.hp=Math.max(salva?1:0,b.hp-d);impact(b,d,t,critico,at,golpe)
 if(salva){aguantaron.add(b);s.fight.log+=' ¡'+b.n+' aguantó por cariño!';gritar(b,'¡Aguantó por ustedes!',at+500)}
 if(b.oficio==='kaiy'){b.brio=Math.min(b.brioMax,b.brio+3);marcar('aguante',d)}
 if(b.oficio==='chelo')b.brio=Math.min(b.brioMax,b.brio+2)
 if(!b.hp)caer(b,at)
 return d
}
function caer(b,at){
 b.estados={}
 if(b.oficio||s.team.includes(b))for(const g of live(enGrupo()))if(g.oficio==='goyo')g.brio=Math.min(g.brioMax,g.brio+3)
 poseOf(b).cae=at
}
function sanar(b,n,at){
 const antes=b.hp;b.hp=Math.min(b.max,b.hp+n);const d=b.hp-antes
 impact(b,d,1,false,at,null,true);return d
}
// ---- Habilidades del grupo.
const BASICO=m=>({id:'basico',n:'Golpe',c:0,x:1,a:'uno',fis:!m.oficio||!oficioDe(m).lejos,lejos:!!(m.oficio&&oficioDe(m).lejos),fx:m.oficio&&oficioDe(m).lejos?'proyectil':'tajo'})
const opcionesDe=m=>m.oficio?habilidadesDe(m):golpesDe(m)
const alcanza=(m,h)=>m.oficio?m.brio>=h.c:!(h.respiro&&m.descansa)
const ofensiva=h=>h.x!==undefined
function ordenar(h,elegido=null){
 const a=actor()
 if(mode!=='fight'&&mode!=='glyph'||!a||!alcanza(a,h))return
 if(h.a==='aliado'&&!elegido){porElegir=h;carta='aliado';sync('fight');return}
 const blancos=h.a==='uno'?[objetivo()]:h.a==='todos'?[objetivo(),...live(s.fight.foes).filter(m=>m!==objetivo())]:h.a==='yo'?[a]:h.a==='grupo'?h.levanta?allies():live(allies()):[elegido]
 const hacer=nota=>{ejecutar(a,h,blancos,nota);avanzar()}
 if(ofensiva(h)&&!s.sinTiempo)timed('¡Golpe!',hacer,blancos[0]);else hacer(ofensiva(h)&&Math.random()<.5?1:0)
}
function ejecutar(a,h,blancos,nota=0){
 const f=s.fight,o=oficioDe(a),grande=h.rango===3||h.id==='catatumbo'
 if(a.oficio){
  a.brio-=h.c
  if(h.id==='basico')a.brio=Math.min(a.brioMax,a.brio+2)
  if(a.oficio==='rosi'&&h.id!=='basico'&&a.ultima&&a.ultima!==h.id)a.brio=Math.min(a.brioMax,a.brio+2)
  if(a.oficio==='maru'&&nota)a.brio=Math.min(a.brioMax,a.brio+1)
  a.ultima=h.id
 }
 if(h.respiro)a.descansa=h.respiro
 let at=cuando()
 if((grande||h.trazado)&&!motion.matches){corte={at,m:a,t:h.t??a.t,text:h.n,trazo:h.trazo};at+=CUT}
 const cuerpo=ofensiva(h)&&h.a==='uno'&&!h.lejos&&(h.fis||h.id==='basico')||!a.oficio&&h.a==='uno',esp=a.oficio?null:especie(a),g=esp&&DATOS.golpes[esp]
 const llega=at+(motion.matches?120:cuerpo?430:330)
 animate(a,h.fis||h.id==='basico'||!a.oficio?1:4,cuerpo?at+190:at);poseOf(a).happy=at
 if(cuerpo&&blancos[0])saltos.set(a,{at,m:blancos[0]})
 if(h.id!=='basico')gritar(a,h.n,at,colors[h.t??a.t])
 const partes=[];let fin=llega
 if(ofensiva(h)){
  const veces=h.veces||1
  for(let i=0;i<veces;i++){
   const vivos=veces>1?live(blancos.length>1?blancos:f.foes):blancos,fila=veces>1?[i&&vivos.length?vivos[pick(vivos.length)]:blancos[0].hp?blancos[0]:vivos[0]]:vivos
   fila.forEach((b,j)=>{
    if(!b?.hp)return
    const {dmg,critico,ventaja:v}=calcular(a,b,h,nota),q=llega+i*210+(fila.length>1&&h.fx!=='ola'?j*110:0)
    if(h.t===4&&tieneEstado(b,'empapado')&&a.oficio==='maru')marcar('descargas')
    fx.push({k:h.fx,at:q,t:h.t??a.t,de:a,a:b,j,n:fila.length});sound('hit',h.t??a.t,(q-now())/1000)
    const d=herir(b,dmg,h.t??a.t,critico,q,esp&&g?{esp,...g,de:sitio(a),at:q-3*g.ms}:null)
    partes.push(guerra(b)+' −'+d+(v>1?' ¡Débil!':v<1?' (resiste)':''))
    if(v>1)gritar(b,'¡Punto débil!',q+260,'#ffc458')
    if(h.pon&&b.hp&&Math.random()<h.pon[2]&&ponerEstado(b,h.pon[0],h.pon[1]))gritar(b,ESTADOS[h.pon[0]].n,q+360,ESTADOS[h.pon[0]].c)
    fin=Math.max(fin,q)
   })
  }
  s.union=Math.min(UNION,s.union+(nota===2?2:1))
  if(a.oficio==='chelo'){a.brio=Math.min(a.brioMax,a.brio+1);if(nota)marcar('lanza')}
  if(a.oficio==='kaiy')a.brio=Math.min(a.brioMax,a.brio+1)
  if(h.trazado)marcar('trazos')
 }
 // Cuidados: curar, levantar, limpiar y dar ventajas.
 const c=cifras(a),luna=a.oficio==='goyo'&&night()?1.25:1
 if(!ofensiva(h))blancos.forEach((b,i)=>{
  const q=llega+i*90;fx.push({k:h.fx,at:q,t:h.t??a.t,de:a,a:b,j:i,n:blancos.length});fin=Math.max(fin,q)
  if(!b.hp){if(h.levanta){b.hp=1;b.estados={};delete poseOf(b).cae;const d=sanar(b,Math.round(b.max*h.levanta),q);animate(b,3,q);partes.push(guerra(b)+' se levanta');if(a.oficio==='goyo')marcar('curado',d)}return}
  if(h.cura||h.curaMax){const d=sanar(b,Math.round(h.curaMax?b.max*h.curaMax:c.poder*h.cura*luna),q);if(a.oficio==='goyo')marcar('curado',d);partes.push(guerra(b)+' +'+d)}
  if(h.limpia){const fuera=h.limpia==='todo'?malos(b):h.limpia.filter(k=>tieneEstado(b,k));for(const k of fuera)delete b.estados[k];if(fuera.length&&a.oficio==='rosi')marcar('limpios',fuera.length);if(fuera.length)partes.push(guerra(b)+' sin '+fuera.map(k=>ESTADOS[k].n.toLowerCase()).join(' ni '))}
  for(const [k,n] of h.da||[]){ponerEstado(b,k,k==='escudo'?Math.round(c.poder*n):n);gritar(b,ESTADOS[k].n,q+120+i*60,ESTADOS[k].c)}
  if(h.brio&&b!==a&&b.oficio)b.brio=Math.min(b.brioMax,b.brio+h.brio)
 })
 if(!ofensiva(h))sound('magia')
 if(h.sacude)for(const m of live(allies())){m.hp=Math.max(1,m.hp-h.sacude);impact(m,h.sacude,4,false,fin+120)}
 turno=fin+(motion.matches?200:470)
 f.log=guerra(a)+(nota===2?' ¡Perfecto!':nota?' ¡Justo!':'')+' · '+h.n+(partes.length?': '+partes.join(', '):'')+'.'
}
function guardar(){
 const a=actor()
 if(!a)return
 ponerEstado(a,'guardia',1);if(a.oficio)a.brio=Math.min(a.brioMax,a.brio+3)
 fx.push({k:'escudo',at:cuando(),t:a.t,de:a,a,j:0,n:1});gritar(a,'En guardia',cuando(),ESTADOS.guardia.c);sound('menu');turno=cuando()+420
 s.fight.log=guerra(a)+' se pone en guardia'+(a.oficio?' y recupera '+oficioDe(a).recurso:'')+'.';avanzar()
}
// ---- Los rivales anuncian lo que harán: da tiempo a cubrirse, a frenarlos o a meterles miedo.
function golpesRival(m){
 if(m.rid)return RIVALES[m.rid].golpes.map(([n,t,x,a,pon])=>({n,t,x,a,pon,fx:'propio'}))
 const e=species[m.id],l=[{n:e[3],t:m.t,x:1.05,a:'uno',fx:'propio'},{n:e[4],t:e[5],x:.8,a:m.boss?'todos':'uno',pon:[MAL[e[5]],2,.45],fx:'propio'}]
 if(m.boss)l.push({n:FURIAS[m.jefe||m.esp]||'Arremetida',t:m.t,x:1.35,a:'todos',fx:'propio',furia:true})
 return l
}
const FURIAS={raices:'Mil anillos',aguilas:'Alud de plumas',autana:'Selva que ruge',guacharo:'Eco sin fondo',relampago:'Noche del Catatumbo',roraima:'Nadie recuerda',silbon:'Contar los huesos',sayona:'El velo se levanta',llorona:'Crecida del río',candileja:'Tres llamas',jinete:'Cabalgata sin cabeza'}
function planear(m){
 const l=golpesRival(m),f=s.fight,ira=m.boss&&f.ronda%3===0
 return {g:ira?2:Math.random()<.62?0:1,k:clave(blancoDe()),furia:ira}
}
function blancoDe(){
 const vivos=live(allies()),reta=vivos.filter(m=>tieneEstado(m,'reto'))
 return reta[0]||vivos[pick(vivos.length)]
}
function atacaRival(a){
 const f=s.fight,plan=a.plan||planear(a),h=golpesRival(a)[plan.g]||golpesRival(a)[0],reta=live(allies()).find(m=>tieneEstado(m,'reto'))
 let b=quien(plan.k);if(!b?.hp||reta)b=blancoDe()
 const blancos=h.a==='todos'?[b,...live(allies()).filter(m=>m!==b)]:[b]
 const hacer=nota=>{
  const at=cuando(),esp=a.rid?null:especie(a),g=esp&&DATOS.golpes[esp],cuerpo=h.a==='uno'&&(a.rid||!g||!['vuela','suelo'].includes(g.modo)),llega=at+(g?3*g.ms:motion.matches?120:430),partes=[]
  animate(a,1,cuerpo&&!g?at+190:at);poseOf(a).happy=at;gritar(a,h.n,at,colors[h.t])
  if(cuerpo)saltos.set(a,{at,m:b})
  if(h.furia)corte=motion.matches?null:{at,m:a,t:h.t,text:h.n,rival:true}
  const pausa=h.furia&&!motion.matches?CUT:0
  blancos.forEach((m,i)=>{
   const {dmg,critico}=calcular(a,m,h),q=llega+pausa+i*90,d=nota===2?0:Math.round(dmg*(s.sinTiempo?.8:nota?.5:1))
   fx.push({k:g?'propio':'tajo',at:q,t:h.t,de:a,a:m,j:i,n:blancos.length});sound('hit',h.t,(q-now())/1000)
   if(!d){impact(m,0,h.t,false,q,g?{esp,...g,de:sitio(a),at:q-3*g.ms}:null);partes.push(guerra(m)+' esquiva');return}
   const real=herir(m,d,h.t,critico&&!nota,q,g?{esp,...g,de:sitio(a),at:q-3*g.ms}:null);partes.push(guerra(m)+' −'+real)
   if(h.pon&&m.hp&&!nota&&Math.random()<h.pon[2]&&ponerEstado(m,h.pon[0],h.pon[1]))gritar(m,ESTADOS[h.pon[0]].n,q+340,ESTADOS[h.pon[0]].c)
  })
  s.union=Math.min(UNION,s.union+(nota?1:0));turno=llega+pausa+blancos.length*90+430
  f.log=a.n+' · '+h.n+': '+partes.join(', ')+'.';avanzar()
 }
 if(s.sinTiempo){hacer(0);return}
 timed('¡Esquive!',hacer,b)
}
// ---- Todos juntos: gasta la barra entera y el turno de quien la lanza.
const TRIO=1900
const listosJuntos=()=>s.union>=UNION&&!!actor()?.oficio&&live(enGrupo()).length>1
function atacarJuntos(){
 if(!listosJuntos())return
 const f=s.fight,g=live(enGrupo());pide('golpe-trio')
 timed('¡Todos juntos!',nota=>{
  s.union=0;const at=cuando(),llega=at+(motion.matches?0:TRIO-500),foes=live(f.foes),x=[1.9,2.4,2.9][nota]*(foes.length>1?.75:1)
  for(const h of g)animate(h,4,Math.max(at,llega-460))
  trio={at,blancos:foes,grupo:g}
  f.log='¡Todos juntos! '+foes.map(b=>b.n+' −'+herir(b,g.reduce((n,a)=>n+calcular(a,b,{x:x*.62,fis:cifras(a).fuerza>cifras(a).poder,t:null},0).dmg,0),g[0].t,true,llega)).join(', ')+'.'
  turno=llega+720;avanzar()
 },objetivo())
}
// ---- Lazo o calma. Las criaturas de un retador, de un guardián o de los Zamuros no se tocan.
const enlazable=()=>!s.fight.reto&&!s.fight.zamuros&&!objetivo()?.boss
function chance(bono=0){const m=objetivo();return Math.max(0,Math.min(100,Math.round((m.raro?20:35)+70*(1-m.hp/m.max))+(malos(m).length?10:0)+bono))}
function capture(bono=0,con=''){
 const f=s.fight,m=objetivo(),a=actor()
 if(!enlazable()||!a){sync();return}
 const at=cuando();animate(a,4,at);fx.push({k:'soga',at:at+260,t:m.t,de:a,a:m,j:0,n:1})
 if(pick(100)<chance(bono)){
  poseOf(a).happy=now();m.hp=0;m.enlazado=true;poseOf(m).cae=at+520
  if(soloSeis()){f.log=guerra(a)+' calmó a '+m.n+', que vuelve al monte.';f.calmados=(f.calmados||0)+1}
  else{const nueva=pet(m.id,Math.max(2,m.nivel));if(m.raro)nueva.raro=m.raro;f.log='¡'+recibir(nueva);f.caught??=[];f.caught.push(nueva.n)}
 }else f.log=(con?con+': ¡se':'¡Se')+(soloSeis()?' resiste! Con menos vida será más fácil calmarla.':' zafó! Bájele la vida a la criatura para mejorar el lazo.')
 turno=at+900;avanzar()
}
// Cohetones, sal, campanas: lo que se compra para pelear.
function lanzarObjeto(id){
 const o=COMERCIO.OBJETOS[id],f=s.fight,a=actor(),blancos=o.todos?live(f.foes):[objetivo()],sirve=blancos.filter(m=>!o.contra||o.contra==='espanto'&&m.esp)
 if(!a||!sirve.length){f.log=o.n+' solo sirve contra espantos. Sigue en la mochila.';sync('fight');return}
 if(!COMERCIO.quitar(s,id))return
 const at=cuando(),partes=[];animate(a,4,at)
 sirve.forEach((m,i)=>{
  const q=at+360+i*110
  fx.push({k:o.efecto==='dano'?'sol':o.efecto==='espanta'?'luz':'humo',at:q,t:o.efecto==='dano'?0:2,de:a,a:m,j:i,n:sirve.length})
  if(o.efecto==='dano')partes.push(m.n+' −'+herir(m,o.valor+2*m.nivel,0,false,q))
  else if(o.efecto==='espanta'){partes.push(m.n+' −'+herir(m,Math.round(m.max*.12),2,true,q));if(m.hp)ponerEstado(m,'miedo',3)}
  else{const k=o.efecto==='frena'?'frenado':'aturdido';ponerEstado(m,k,k==='aturdido'?1:o.valor+1);gritar(m,ESTADOS[k].n,q,ESTADOS[k].c);partes.push(m.n+': '+ESTADOS[k].n.toLowerCase())}
 })
 turno=at+980;f.log=guerra(a)+' usó '+o.n+'. '+partes.join(', ')+'.';avanzar()
}
// Una partida guardada a mitad de pelea sigue donde iba: si le tocaba a un rival, ataca.
function reanudar(){
 const f=s.fight,m=quien(f.toca)
 turno=0;carta='raiz';porElegir=null;for(const q of [...f.foes,...allies()])q.estados??={}
 if(!m?.hp)avanzar();else if(f.toca[0]==='f')atacaRival(m);else sync('fight')
}
function huir(){
 const f=s.fight
 if(f.source)s.fieras=s.fieras.filter(m=>dist(m,f.source)>0)
 cerrarEstados();s.fight=null;s.calma=7;avisar('¡Patas pa’ qué te tengo!');menu('world')
}
const cerrarEstados=()=>{for(const m of [...s.heroes,...s.team]){m.estados={};m.descansa=0}}
// ---- Final.
function reward(m){
 const de=especie(m),antes=m.n
 if(m.lv>=50||++m.xp<3)return
 m.xp=0;m.lv++
 m.max=maxHP(m);m.hp=Math.min(m.max,m.hp+6)
 m.n=nameOf(m);victory?.niveles?.push({n:m.n,lv:m.lv})
 // El cambio de forma se ve en grande al cerrar el resumen.
 if(especie(m)!==de){pide('bicho-'+de,'bicho-'+especie(m),'mini-'+especie(m));fichar(m,2);victory?.evoluciones.push({m,de,a:especie(m),antes})}
}
function hospital(){
 // El muñeco de la escuela no manda a nadie al ambulatorio.
 if(s.pandilla?.practica){s.vuelta=null;s.fight=null;colocar('escuela');return}
 const id=aqui(),cerca=l=>l.puertas.find(p=>/ambulatorio|hospital/.test(p.a)),va=cerca(LUGARES[id])?id:[...s.visitados].reverse().find(k=>cerca(LUGARES[k]))||'saman',p=cerca(LUGARES[va])
 s.vuelta=null;s.fight=null;colocar(va,p&&fuera({lugar:va,x:p.x,y:p.y}))
}
const DESPOJOS=['madera','palma','piedra','barro','fibra','hierro']
function terminar(){
 const f=s.fight,at=()=>Math.max(now()+espera,turno-200)
 if(!live(enGrupo()).length){
  victory={at:at(),fight:f,xp:0,caught:[],lost:true,practica:!!s.pandilla?.practica,lugar:escena(),niveles:[],botin:[]}
  arrival=null;cerrarEstados();hospital();restore();msg='';s.calma=8;sound('loss');sync('world');return true
 }
 if(live(f.foes).length)return false
 const lugarDePelea=escena()
 if(f.source)s.fieras=s.fieras.filter(m=>dist(m,f.source)>0)
 const alma=f.foes.find(m=>m.esp)?.esp,jefe=f.foes.find(m=>m.jefe)?.jefe
 if(alma&&!s.calmados.includes(alma))s.calmados.push(alma)
 if(jefe){if(!s.vencidos.includes(jefe))s.vencidos.push(jefe);if(jefe==='raices')s.won=true}
 if(f.reto)s.retos.push(f.reto.k)
 const n=f.foes[0].nivel||1,puntos=s.pandilla?.practica?0:jefe?16:alma?12:f.zamuros?10:f.reto?6:f.foes.length*2+(plano().tipo==='mitico'?1:0)
 const cacao=f.reto?f.reto.cacao:jefe?150:alma?80:f.zamuros?90:f.foes.length*(5+pick(6))+n
 if(f.leyenda)PANDILLA.victoria(f.leyenda)
 COMERCIO.ganar(s,cacao);s.calma=7;if(!s.pandilla?.practica)marcar('ganadas')
 victory={at:at(),fight:f,xp:puntos,cacao,practica:!!s.pandilla?.practica,caught:f.caught||[],alma,jefe,reto:f.reto,zamuros:f.zamuros,lugar:lugarDePelea,evoluciones:[],niveles:[],botin:[]}
 for(const m of f.foes)if(!m.rid)fichar(m,2)
 // Los vencidos dejan materiales para construir; quien los calma sin lastimarlos recibe más.
 if(!s.pandilla?.practica)for(const m of f.foes)if(!m.boss&&!m.rid&&(m.enlazado&&soloSeis()||pick(100)<45)){const id=DESPOJOS[pick(DESPOJOS.length)],c=1+(m.enlazado?2:pick(2));if(COMERCIO.OBJETOS[id]&&COMERCIO.dar(s,id,c))victory.botin.push([id,c])}
 arrival=null
 s.heroes.forEach((m,i)=>{if(!m.unido)return;const dentro=s.activos.includes(i),q=aprender(m,dentro?puntos:Math.ceil(puntos/2));if(q)victory.niveles.push({n:guerra(m),lv:m.lv})})
 if(!s.pandilla?.practica)for(const m of s.team)reward(m)
 msg=f.log+(alma?' '+espantos[alma][0]+' descansa en paz.':'')+(s.pandilla?.practica?' ¡Bien practicado!':' ¡Victoria! +'+puntos+' de experiencia. +'+cacao+' cacaos.')+(victory.niveles.length?' '+victory.niveles.map(q=>q.n+' sube al nivel '+q.lv).join(', ')+'.':'')+(f.caught?' Captura: '+f.caught.join(', ')+'.':'')
 cerrarEstados()
 for(const m of allies())m.hp=Math.min(m.max,Math.max(m.hp,m.hp?0:Math.ceil(m.max*.25))+Math.ceil(m.max*.12))
 s.fight=null;sound('win');sync('world');return true
}
// Cierra el resumen del combate. Si alguien tiene algo que decir (la enfermera, un retador, el grupo) devuelve true.
function cerrar(){
 const v=victory
 victory=null
 for(const m of allies())poses.delete(m)
 for(const e of v?.evoluciones||[])proyectar({tipo:'evolucion',...e})
 if(v&&!v.lost)for(const m of s.heroes)if(m.unido&&puedeAscender(m)){const antes=m.rango;ascender(m);const id=heroe(s.heroes.indexOf(m));pide('lucha-'+id+'-'+antes,'lucha-'+id+'-'+m.rango);proyectar({tipo:'ascenso',m,id,antes,rango:m.rango})}
 if(v?.lost&&!v.practica)say('4:¿Otra vez peleando sin desayunar?|1:Los trajeron cargados hasta aquí. Ya están como nuevos: ¡coman algo y vuelvan!','enfermera','Enfermera')
 else if(v?.fight.leyenda)say(v.fight.leyenda==='laguna'?'1:La niebla levantó. Volvamos a la laguna, que Tomás dejó algo por decir.':String(v.fight.leyenda).startsWith('sede:')?'1:¡Qué copa tan bonita! Esa la colgamos en la escuela.':'1:El farol recuerda esta victoria. Vamos a buscar el siguiente eco.','aurora','Doña Aurora')
 else if(v?.jefe){if(v.jefe==='roraima')poblar();verEscena(v.jefe,()=>say(guardianes[v.jefe].fin,s.lider,s.heroes[0].n))}
 else if(v?.alma&&TERROR.aca())TERROR.despedir(v.alma)
 else if(v?.zamuros)v.zamuros.luego?.()
 else if(v?.reto)say(v.reto.luego,v.reto.quien,v.reto.nombre)
 alGanar?.(v)
 sync()
 return !!(dialogue||cine)
}
let alGanar=null,raroAhora=null // los cuelgan las aventuras
// ---- Golpe a tiempo: un aro se cierra sobre el blanco.
function timed(text,fn,m=null){
 entrada=null;timing={text,fn,m,start:Math.max(now(),motion.matches?now():turno)};sync('timing')
}
const position=()=>Math.max(0,Math.min(1,(now()-timing.start)/ARO))
function tap(sola=false){
 if(!timing||now()<timing.start)return
 const d=Math.abs(position()-JUSTO),nota=sola?0:d<=.045?2:d<=.13?1:0,fn=timing.fn
 timing=null;fn(nota)
}
// Un segundo toque seguido del mismo dedo no gasta el aro que acaba de salir.
const pulsar=()=>{if(timing&&now()-timing.start>=200)tap()}
const venceAro=()=>{if(timing&&now()-timing.start>=ARO)tap(true)}
