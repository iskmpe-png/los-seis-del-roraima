'use strict';
// Quién es cada cual en una pelea: criaturas, oficios, habilidades, condiciones y rangos.
// Solo datos y reglas; el combate vive en combate.js y se carga después.
const types=['Sequía','Lluvia','Neblina','Brisa','Relámpago','Monte']
// Nombre, elemento, color, primer golpe, segundo golpe, elemento del segundo, nombre de la forma mayor.
const species=[
 ['Esterón',1,'8a5a35','Embestida de barrial','Rugido del estero',5,'Gran Estero'],
 ['Áureo',4,'ffcb32','Cornada de oro','Lluvia de flores',5,'Araguanor'],
 ['Carmesí',3,'f0605a','Tajo de ala','Danza de salina',1],
 ['Ígnara',0,'ed4935','Garra encendida','Vendaval rojo',3,'Ignarón'],
 ['Caimor',5,'689c52','Coletazo','Mandíbula de caño',1],
 ['Raudal',1,'db92c1','Oleaje','Eco del río',4],
 ['Yaguarán',0,'efa039','Zarpazo','Salto de sombra',5],
 ['Frontán',5,'485259','Abrazo de monte','Pisotón',2],
 ['Huesero',3,'99aabe','Silbo de hueso','Ventisca',0],
 ['Mortaja',2,'b986db','Velo nocturno','Fogarada',0],
 ['Crujía',4,'985346','Rodadura','Crujido',2],
 ['Anegada',2,'74d2ce','Lamento','Aguacero',1]
]
// El identificador de los archivos no cambia aunque cambie el nombre: las partidas guardadas siguen sirviendo.
const CID=['chiguirolo','floripana','patirrosa','brasacora','caimandon','toniluz','manchafuego','frontemonte','silbajito','sayabruma','ruedasusto','lagrimora'],EVO={0:'chiguirrey',1:'araguenon',3:'corollama'}
const maxHP=m=>30+6*m.lv, nameOf=m=>m.lv>=4&&species[m.id][6]||species[m.id][0]
function create(id,lv){const m={id,lv,xp:0};m.hp=maxHP(m);return m}
const pet=(id,lv=2)=>{const m=create(id,lv);return {...m,n:nameOf(m),t:species[id][1],max:maxHP(m)}}
const heroIds=['ayari','chelo','maru','goyo','rosi','kaiy']
// ---- Estados. Los malos se limpian con remedios; los buenos se gastan solos.
const ESTADOS={
 ardor:{n:'Ardor',malo:true,c:'#ff8a4a',dice:'pierde vida cada turno'},veneno:{n:'Veneno',malo:true,c:'#a6d84e',dice:'pierde vida cada turno'},
 empapado:{n:'Empapado',malo:true,c:'#6cc8ff',dice:'el relámpago le pega más'},aturdido:{n:'Aturdido',malo:true,c:'#ffe571',dice:'pierde el turno'},
 miedo:{n:'Miedo',malo:true,c:'#b59cf0',dice:'pega menos y a veces no se atreve'},frenado:{n:'Frenado',malo:true,c:'#9fb0c4',dice:'actúa más tarde'},debil:{n:'Débil',malo:true,c:'#c99a8a',dice:'pega menos'},
 animo:{n:'Ánimo',c:'#ffc458',dice:'pega más'},guardia:{n:'Guardia',c:'#e6dcc2',dice:'recibe la mitad'},escudo:{n:'Abrigo',c:'#9fe8ff',dice:'absorbe golpes'},
 regenera:{n:'Alivio',c:'#72dd9d',dice:'recupera vida cada turno'},reto:{n:'Desafío',c:'#ff665f',dice:'los rivales van por ella'},firme:{n:'Firme',c:'#c8b48a',dice:'aguanta más'}
}
const tieneEstado=(m,k)=>(m.estados?.[k]||0)>0
function ponerEstado(m,k,n){
 if((k==='miedo'||k==='aturdido')&&m.oficio&&s.equipo?.[m.oficio]?.pieza==='medalla-dignidad')return false
 if(!m.hp||ESTADOS[k].malo&&(m.oficio==='maru'&&k==='aturdido'||m.boss&&k==='aturdido'&&tieneEstado(m,'inmune')))return false
 m.estados??={};m.estados[k]=k==='escudo'?(m.estados[k]||0)+n:Math.max(m.estados[k]||0,n)
 return true
}
const malos=m=>Object.keys(m.estados||{}).filter(k=>ESTADOS[k]?.malo&&m.estados[k]>0)
// ---- Los seis oficios. «nace» es con cuánto recurso empieza la pelea y «gana» lo que recupera por turno.
// Habilidades: t elemento · fis usa la fuerza (si no, el poder) · x multiplicador · a quién: uno, todos, aliado, grupo, yo, caido.
const OFICIOS={
 lider:{guerra:null,oficio:'Rastro',rol:'Equilibrio',t:4,recurso:'Pulso',c:'#ffda80',nace:6,gana:2,arma:'Bastón de petroglifos',lejos:false,
  vida:[66,6.2],fuerza:[12,1.6],poder:[13,1.8],defensa:[4,.5],rapidez:11,suerte:6,rangos:['Aprendiz','Rastreo','Voz del Roraima'],
  condicion:{n:'Ojo de monte',dice:'Pega un 20 % más a las criaturas que ya están en el cuaderno.'},
  habilidades:[
   {id:'zigzag',n:'Zigzag del cielo',c:3,t:4,x:1.35,a:'uno',pon:['aturdido',1,.3],fx:'rayo',trazo:1,dice:'Un relámpago cae sobre un rival y puede aturdirlo.'},
   {id:'espiral',n:'Espiral del viento',c:3,t:3,x:.8,a:'todos',fx:'viento',trazo:0,dice:'El viento barre a todos los rivales.'},
   {id:'circulo',n:'Sol de piedra',c:3,t:0,x:1.1,a:'uno',pon:['ardor',3,.8],fx:'sol',trazo:2,dice:'Quema a un rival y lo deja ardiendo.'},
   {id:'cruz',n:'Cruz de neblina',c:4,t:2,x:.55,a:'todos',pon:['miedo',2,.55],fx:'humo',trazo:3,rango:2,dice:'Una niebla fría que mete miedo a todos.'},
   {id:'seis',n:'Camino de los Seis',c:6,a:'grupo',da:[['animo',3]],brio:3,fx:'luz',rango:3,dice:'Todo el grupo se anima y recupera recurso.'}]},
 chelo:{guerra:'Gavilán',oficio:'Lancero del llano',rol:'Daño',t:0,recurso:'Coraje',c:'#ff9956',nace:2,gana:1,arma:'Lanza llanera',
  vida:[72,6.6],fuerza:[15,2],poder:[8,1],defensa:[5,.6],rapidez:12,suerte:9,rangos:['Becerrero','Cabrestero','Centauro del llano'],
  condicion:{n:'Sol de sabana',dice:'De día pega un 20 % más. Gana Coraje al dar y al recibir golpes.'},
  habilidades:[
   {id:'carga',n:'Carga al galope',c:3,t:0,fis:true,x:1.6,a:'uno',fx:'tajo',dice:'Atraviesa la línea y embiste a un rival.'},
   {id:'soga',n:'Soga al vuelo',c:3,t:0,fis:true,x:.6,a:'uno',pon:['aturdido',1,.7],fx:'soga',lejos:true,dice:'Enlaza a un rival: casi siempre pierde el turno.'},
   {id:'copla',n:'Copla de pique',c:3,a:'grupo',da:[['animo',3]],fx:'copla',dice:'El grupo pega más fuerte durante tres turnos.'},
   {id:'coleada',n:'Coleada',c:5,t:5,fis:true,x:1,a:'todos',pon:['frenado',2,.7],fx:'tajo',rango:2,dice:'Tumba a todos los rivales y los frena.'},
   {id:'caras',n:'¡Vuelvan caras!',c:8,t:0,fis:true,x:2.7,a:'uno',remata:1.4,fx:'tajo',rango:3,dice:'Golpe tremendo. Peor aún si el rival va por la mitad.'}]},
 maru:{guerra:'Centella',oficio:'Artillera del lago',rol:'Daño a distancia',t:3,recurso:'Carga',c:'#89f4dd',nace:4,gana:2,arma:'China de bobina',lejos:true,
  vida:[56,5.2],fuerza:[13,1.7],poder:[14,2],defensa:[3,.4],rapidez:14,suerte:12,rangos:['Chispa','Técnica de guardia','Señora del Catatumbo'],
  condicion:{n:'Pararrayos',dice:'Nunca queda aturdida. Con tormenta pega un 25 % más.'},
  habilidades:[
   {id:'chispazo',n:'Chispazo',c:2,t:4,x:1.2,a:'uno',pon:['aturdido',1,.2],fx:'rayo',lejos:true,dice:'Descarga rápida. Más fuerte si el rival está empapado.'},
   {id:'metralla',n:'Lluvia de peonías',c:3,t:3,fis:true,x:.72,a:'todos',fx:'metralla',lejos:true,dice:'Semillas a toda velocidad contra todos.'},
   {id:'tierra',n:'Cable a tierra',c:3,a:'aliado',da:[['escudo',1.5]],fx:'escudo',dice:'Protege a alguien con un abrigo que absorbe golpes.'},
   {id:'nube',n:'Nube cargada',c:4,t:3,x:.5,a:'todos',pon:['empapado',3,1],fx:'lluvia',lejos:true,rango:2,dice:'Empapa a todos: listos para el relámpago.'},
   {id:'faro',n:'Faro del Catatumbo',c:8,t:4,x:.95,a:'uno',veces:4,fx:'rayo',lejos:true,rango:3,dice:'Cuatro relámpagos seguidos, repartidos entre los rivales.'}]},
 goyo:{guerra:'Vigía',oficio:'Rezandero del páramo',rol:'Cura',t:2,recurso:'Fe',c:'#e1caff',nace:10,gana:1,arma:'Farol de procesión',lejos:true,
  vida:[62,5.6],fuerza:[9,1.2],poder:[14,1.9],defensa:[4,.6],rapidez:9,suerte:5,rangos:['Monaguillo','Rezandero','Guardián del páramo'],
  condicion:{n:'Promesa',dice:'Si alguien cae, recupera 3 de Fe. De noche cura un 25 % más.'},
  habilidades:[
   {id:'santiguo',n:'Santíguate pues',c:3,a:'aliado',cura:1.9,limpia:['miedo'],fx:'luz',dice:'Cura mucho a una persona y le quita el miedo.'},
   {id:'farol',n:'Farol encendido',c:2,t:2,x:1.15,a:'uno',alma:1.6,fx:'farol',lejos:true,dice:'Luz que hiere. Los espantos no la soportan.'},
   {id:'manto',n:'Manto de abrigo',c:4,a:'grupo',da:[['escudo',.8]],fx:'escudo',dice:'Un abrigo para todo el grupo que absorbe golpes.'},
   {id:'rosario',n:'Rosario en coro',c:5,a:'grupo',cura:1,fx:'luz',rango:2,dice:'Cura a todo el grupo.'},
   {id:'amanecer',n:'Luz del páramo',c:9,a:'grupo',cura:.8,levanta:.5,fx:'luz',rango:3,dice:'Levanta a los caídos y cura a los demás.'}]},
 rosi:{guerra:'Marejada',oficio:'Santera de la costa',rol:'Magia',t:1,recurso:'Ritmo',c:'#78daff',nace:4,gana:1,arma:'Tambor de costa',lejos:true,
  vida:[60,5.2],fuerza:[9,1.2],poder:[16,2.2],defensa:[3,.4],rapidez:10,suerte:7,rangos:['Tamborera','Santera','Señora de las mareas'],
  condicion:{n:'Al compás',dice:'Si cambia de habilidad cada turno, gana 2 de Ritmo.'},
  habilidades:[
   {id:'marea',n:'Golpe de marea',c:3,t:1,x:1.3,a:'uno',pon:['empapado',3,1],fx:'ola',lejos:true,dice:'Una ola empapa a un rival: el relámpago hará el resto.'},
   {id:'despojo',n:'Despojo de albahaca',c:2,a:'aliado',limpia:'todo',da:[['regenera',3]],fx:'hojas',dice:'Quita todos los males y alivia tres turnos.'},
   {id:'repique',n:'Repique de San Juan',c:3,t:1,x:.35,a:'todos',pon:['frenado',2,1],fx:'tambor',lejos:true,dice:'El tambor retumba y frena a todos los rivales.'},
   {id:'sahumerio',n:'Sahumerio de ramas',c:4,t:2,x:.45,a:'todos',pon:['debil',3,1],fx:'humo',lejos:true,rango:2,dice:'Humo que debilita a todos los rivales.'},
   {id:'leva',n:'Mar de leva',c:8,t:1,x:1.7,a:'todos',pon:['empapado',3,1],fx:'ola',lejos:true,rango:3,dice:'El mar entero se levanta contra los rivales.'}]},
 kaiy:{guerra:'Tepuy',oficio:'Guerrera de la macana',rol:'Aguante y fuerza',t:5,recurso:'Furia',c:'#b7ed69',nace:1,gana:1,arma:'Macana de palo de hierro',
  vida:[88,8.4],fuerza:[16,2.1],poder:[7,.8],defensa:[8,.9],rapidez:7,suerte:5,rangos:['Cazadora','Guerrera de la macana','Jaguar del tepuy'],
  condicion:{n:'Sangre de piedra',dice:'Por debajo de media vida pega un 30 % más y aguanta un 20 % más.'},
  habilidades:[
   {id:'macanazo',n:'Macanazo',c:3,t:5,fis:true,x:1.7,a:'uno',fx:'tajo',dice:'Un golpe brutal de arriba abajo.'},
   {id:'grito',n:'Grito de la sabana',c:2,a:'yo',da:[['reto',2],['guardia',2]],fx:'grito',dice:'Los rivales van por ella, que recibe la mitad.'},
   {id:'raiz',n:'Raíz de tepuy',c:3,a:'yo',curaMax:.28,da:[['firme',3]],fx:'raices',dice:'Se planta, recupera vida y aguanta más.'},
   {id:'derrumbe',n:'Derrumbe',c:5,t:5,fis:true,x:1.05,a:'todos',pon:['aturdido',1,.35],fx:'raices',rango:2,dice:'Parte el suelo bajo todos los rivales.'},
   {id:'jaguar',n:'Salto del jaguar',c:8,t:5,fis:true,x:.98,a:'uno',veces:3,fx:'tajo',rango:3,dice:'Tres zarpazos seguidos.'}]}
}
const CATATUMBO={id:'catatumbo',n:'Relámpago del Catatumbo',c:8,t:4,x:2,a:'todos',sacude:10,fx:'rayo',dice:'El cielo entero. También sacude al grupo.'}
const claveHeroe=i=>i?heroIds[i]:'lider'
const oficioDe=m=>m.oficio?OFICIOS[m.oficio]:null
const guerra=m=>oficioDe(m)?.guerra||m.n
// Los nombres de rango de quien encabeza van con su figura.
const rangoDe=(m,r=m.rango)=>{const n=oficioDe(m).rangos[r-1];return m.oficio==='lider'&&r===2?(s.lider==='yaco'?'Rastreador':'Rastreadora'):n}
const oficioNombre=m=>m.oficio==='lider'?rangoDe(m):oficioDe(m).oficio
// ---- Cifras.
const bonosDe=m=>m.oficio?COMERCIO.bonos(s,m.oficio):{vida:0,fuerza:0,defensa:0,brio:0,suerte:0}
const crece=([a,b],m)=>a+b*(m.lv-1)
function cifras(m){
 const o=oficioDe(m)
 if(!o){
  const lv=m.lv||1,b=m.boss
  return m.rival?{fuerza:9+1.7*m.nivel+(b?5:0),poder:9+1.7*m.nivel+(b?5:0),defensa:2+.5*m.nivel+(b?3:0),rapidez:m.rapidez||9,suerte:5}
   :{fuerza:11+1.7*lv,poder:11+1.7*lv,defensa:3+.5*lv,rapidez:10+m.id%4,suerte:6}
 }
 const b=bonosDe(m),r=m.rango-1
 return {fuerza:crece(o.fuerza,m)*(1+.08*r)+b.fuerza,poder:crece(o.poder,m)*(1+.08*r)+b.fuerza*.8,defensa:crece(o.defensa,m)+b.defensa+r,rapidez:o.rapidez+r,suerte:o.suerte+b.suerte}
}
const BRIO=10
function vidaMax(m){const o=oficioDe(m);return o?Math.round(crece(o.vida,m)*(1+.06*(m.rango-1))+bonosDe(m).vida):m.max}
const brioMax=m=>m.oficio?BRIO+(m.rango-1)+bonosDe(m).brio:0
// Tras subir de nivel, cambiar de equipo o de rango se rehace el tope sin regalar ni quitar vida de más.
function ajustarTope(m){
 if(!m.oficio)return m
 const antes=m.max,max=vidaMax(m);m.max=max;m.hp=m.hp>0?Math.max(1,Math.min(max,m.hp+Math.max(0,max-antes))):0;m.brioMax=brioMax(m);m.brio=Math.min(m.brio??0,m.brioMax)
 return m
}
function nuevoHeroe(i,n,lv=1){
 const oficio=claveHeroe(i),m={n,oficio,t:OFICIOS[oficio].t,lv,xp:0,rango:1,hp:0,max:0,brio:0,brioMax:BRIO,unido:i<3,estados:{}}
 m.max=m.hp=Math.round(crece(OFICIOS[oficio].vida,m)) // sin equipo: la partida aún no existe
 return m
}
const habilidadesDe=m=>[...(oficioDe(m)?.habilidades||[]).filter(h=>(h.rango||1)<=m.rango),...m.oficio==='lider'&&s.power?[CATATUMBO]:[]]
// Los dos golpes de una criatura del grupo: el segundo necesita un respiro.
const golpesDe=m=>{const e=species[m.id];return [{id:'uno',n:e[3],t:m.t,x:1,a:'uno',fx:'propio'},{id:'dos',n:e[4],t:e[5],x:.8,a:'todos',respiro:2,pon:[MAL[e[5]],2,.5],fx:'propio'}]}
const MAL=['ardor','empapado','miedo','frenado','aturdido','veneno']
// ---- Experiencia y rangos.
const NIVEL=30,faltaPara=m=>4+3*m.lv
const PASO=[4,8] // nivel que pide cada ascenso
// Lo que cada quien debe haber hecho para ascender. «va» y «de» se enseñan en la pantalla de la senda.
const PRUEBAS={
 lider:[{dice:'Trace bien 10 petroglifos en pelea',va:()=>s.marcas.trazos||0,de:10},{dice:'Toque la cumbre del Roraima',va:()=>s.vencidos.includes('roraima')?1:0,de:1}],
 chelo:[{dice:'Acierte 15 golpes justos con la lanza',va:()=>s.marcas.lanza||0,de:15},{dice:'Haga callar al Silbón',va:()=>s.calmados.includes('silbon')?1:0,de:1}],
 maru:[{dice:'Descargue 8 relámpagos sobre rivales empapados',va:()=>s.marcas.descargas||0,de:8},{dice:'Venza al Señor del Rayo en el Catatumbo',va:()=>s.vencidos.includes('relampago')?1:0,de:1}],
 goyo:[{dice:'Cure 400 puntos de vida',va:()=>s.marcas.curado||0,de:400},{dice:'Dé descanso a tres espantos',va:()=>s.calmados.length,de:3}],
 rosi:[{dice:'Quite 8 males a los suyos',va:()=>s.marcas.limpios||0,de:8},{dice:'Consuele a La Llorona',va:()=>s.calmados.includes('llorona')?1:0,de:1}],
 kaiy:[{dice:'Reciba 300 puntos de daño por los suyos',va:()=>s.marcas.aguante||0,de:300},{dice:'Mida su fuerza con el Jaguar Autana',va:()=>s.vencidos.includes('autana')?1:0,de:1}]
}
const pruebaDe=m=>m.rango<3?PRUEBAS[m.oficio][m.rango-1]:null
const puedeAscender=m=>{const p=pruebaDe(m);return !!p&&m.lv>=PASO[m.rango-1]&&p.va()>=p.de}
const marcar=(k,n=1)=>{s.marcas[k]=(s.marcas[k]||0)+n}
function ascender(m){
 if(!puedeAscender(m))return false
 m.rango++;ajustarTope(m);m.hp=m.max;return true
}
function aprender(m,puntos){
 if(m.lv>=NIVEL)return 0
 let subio=0;m.xp+=puntos
 while(m.lv<NIVEL&&m.xp>=faltaPara(m)){m.xp-=faltaPara(m);m.lv++;subio++}
 if(m.lv>=NIVEL)m.xp=0
 if(subio)ajustarTope(m)
 return subio
}
// ---- El grupo: quien encabeza y hasta tres más, compañeros o criaturas.
const PUESTOS=4
const enGrupo=()=>s.activos.map(i=>s.heroes[i])
const allies=()=>[...enGrupo(),...s.team], live=a=>a.filter(m=>m.hp>0)
const soloSeis=()=>s.modo==='seis'
const plazas=()=>PUESTOS-s.activos.length-s.team.length
function llevar(i){
 const m=s.heroes[i]
 if(!m?.unido||s.activos.includes(i))return false
 if(!plazas()){if(s.team.length)s.reserve.push(s.team.pop());else s.activos.pop()}
 s.activos.push(i);s.activos.sort((a,b)=>a-b);return true
}
function dejar(i){
 if(!i||!s.activos.includes(i))return false
 s.activos=s.activos.filter(k=>k!==i);return true
}
function ponerModo(modo){
 s.modo=modo
 if(modo==='seis'){s.reserve.push(...s.team.splice(0));for(let i=1;i<6&&plazas();i++)llevar(i)}
}
// Las criaturas nuevas no desplazan a nadie: con el grupo completo esperan en la reserva.
function recibir(m){
 if(plazas()>0&&!soloSeis()){s.team.push(m);return m.n+' se unió al equipo!'}
 s.reserve.push(m);return m.n+' espera en la reserva! Cámbielo en la Senda.'
}
function join(m){
 if(plazas()<1){if(s.team.length)s.reserve.push(s.team.pop());else s.activos.pop()}
 s.team.push(m)
}
// Quien se suma llega con el nivel del grupo, no desde cero.
function unir(i){
 const m=s.heroes[i]
 if(!m||m.unido)return false
 m.unido=true;const lv=Math.max(1,Math.max(...enGrupo().map(h=>h.lv))-1)
 while(m.lv<lv)m.lv++
 m.estados={};m.hp=1;ajustarTope(m);m.hp=m.max
 if(plazas()||soloSeis())llevar(i)
 return true
}
