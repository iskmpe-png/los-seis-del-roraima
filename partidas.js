'use strict'
// El primer espacio conserva la clave histórica. Cada espacio tiene su propio álbum.
const PARTIDAS=(()=>{
 const espacios=[1,2,3],activa='roraima.espacio'
 const id=n=>n===1?'roraima.v1':'roraima.v1.'+n
 let actual=1
 try{
  const ultimo=Number(localStorage.getItem(activa))
  if(espacios.includes(ultimo))actual=ultimo
 }catch{}
 const clave=()=>id(actual)
 const fotos=()=>clave()+'.fotos'
 function elegir(n){
  actual=n
  try{localStorage.setItem(activa,String(n))}catch{}
 }
 function tiempo(p){
  const min=Math.floor((p.jugado||0)/60000)
  return Math.floor(min/60)+' h '+(min%60)+' min'
 }
 function resumen(){
  const metas=AVENTURAS.historia(),siguiente=metas.find(q=>!q.va)
  const hecho=metas.filter(q=>q.va).at(-1)?.d
  const proxima=s.fight?'Continúa el combate':s.sigue&&AVENTURAS.guia()?.[2]||siguiente?.d||'Visite a Aurora en la escuela'
  return 'Anteriormente · '+s.heroes[0].n+' en '+plano().nombre+' · '+tiempo(s)+'\n'+
   (hecho?'Último objetivo cumplido · '+hecho:'Aurora salió con su farol y dejó el cuaderno abierto.')+'\nAhora · '+proxima
 }
 function miniatura(){
  const c=document.createElement('canvas')
  if(!c.toDataURL||mode!=='world')return
  c.width=160;c.height=104
  const p=c.getContext('2d')
  p.imageSmoothingEnabled=false
  p.drawImage(el('scene'),0,0,160,104)
  return c.toDataURL('image/webp',.68)
 }
 function guardar(){
  const fecha=Date.now()
  if(mode==='world'&&!victory&&listo()&&(!s.fotoPartida||s.sitioFoto!==s.lugar||fecha-(s.fechaFoto||0)>60000)){
   try{s.fotoPartida=miniatura();s.sitioFoto=s.lugar;s.fechaFoto=fecha}catch{}
  }
  s.fechaPartida=fecha
  localStorage.setItem(clave(),JSON.stringify(s))
 }
 function leer(n){
  const original=localStorage.getItem(id(n))
  if(original===null||original===undefined)return null
  try{
   const partida=JSON.parse(original)
   if(!partida||!(Array.isArray(partida.heroes)||'zone' in partida))throw Error()
   return partida
  }catch{return {dañada:true}}
 }
 function abrir(aviso=''){
  try{
   const acciones=espacios.map(n=>{
    const p=leer(n)
    const titulo=p?.dañada?'Archivo dañado · recuperar':p?(p.heroes?.[0]?.n||'Partida antigua')+' · '+(LUGARES[p.lugar]?.nombre||'Escuela')+' · '+tiempo(p):'Disponible'
    return [(n===actual?'◆ ':'')+n+' · '+titulo,()=>detalle(n)]
   })
   RONDA.mostrar({titulo:'Mis partidas',subtitulo:'Guardado automático · espacio '+actual,texto:aviso||'Elija un espacio para jugar o trasladar la partida a otro dispositivo.',acciones,volver:mode==='intro'?null:RONDA.guia})
  }catch{RONDA.mostrar({titulo:'Mis partidas',texto:'El navegador no permite guardar aquí.',volver:null})}
 }
 function detalle(n){
  const p=leer(n),acciones=[]
  if(p&&!p.dañada)acciones.push(['Cargar partida',()=>cambiar(n)])
  if(p)acciones.push([p.dañada?'Descargar original':'Exportar partida',()=>exportar(n)])
  else acciones.push(['Crear partida',()=>cambiar(n,true)],['Importar archivo',()=>importar(n)])
  let imagen=null
  if(/^data:image\/(webp|png|jpeg);base64,/.test(p?.fotoPartida)&&typeof Image!=='undefined'){
   imagen=new Image();imagen.src=p.fotoPartida
  }
  const fecha=p?.fechaPartida?new Date(p.fechaPartida).toLocaleString('es-VE'):''
  const equipo=p?.activos?.map(i=>p.heroes[i]?.n).concat((p.team||[]).map(m=>m.n)).join(', ')
  RONDA.mostrar({titulo:'Espacio '+n,subtitulo:fecha,acciones,volver:abrir,
   texto:p?.dañada?'Este archivo se conserva intacto. Use un espacio disponible para empezar.':p?
    [LUGARES[p.lugar]?.nombre,tiempo(p),equipo,p.cacao+' cacaos'].filter(Boolean).join(' · '):'Puede importar una copia del juego en formato JSON.',
   pintar:imagen?c=>{if(imagen.complete&&imagen.naturalWidth)c.drawImage(imagen,0,0,640,416)}:null})
 }
 function cambiar(n,nueva=false){
  if(mode==='world'&&!save())return abrir('No se pudo guardar la partida actual.')
  RONDA.salir();elegir(n)
  s=fresh();pendiente=null
  if(nueva){eleccion={lider:'ayari',nombre:'Ayari',modo:'criaturas',traje:{...SIN_TRAJE}};menu('elegir')}
  else load()
 }
 function nueva(){
  try{
   const libre=!leer(actual)?actual:espacios.find(n=>!leer(n))
   if(libre){cambiar(libre,true);return}
   RONDA.mostrar({titulo:'Elija qué partida reemplazar',texto:'Guarde primero una copia si desea conservarla.',
    acciones:espacios.filter(n=>!leer(n).dañada).map(n=>['Espacio '+n,()=>RONDA.mostrar({titulo:'¿Empezar de nuevo en el espacio '+n+'?',texto:'Al guardar se reemplazará la partida.',acciones:[['Descargar copia',()=>exportar(n)],['Sí, empezar',()=>cambiar(n,true)]],volver:nueva})]),volver:abrir})
  }catch{menu('elegir')}
 }
 function exportar(n){
  if(mode==='world'&&actual===n&&!save())return abrir('No se pudo guardar antes de exportar.')
  const p=leer(n),datos=p.dañada?localStorage.getItem(id(n)):JSON.stringify({juego:'Roraima',partida:p,fotos:JSON.parse(localStorage.getItem(id(n)+'.fotos')||'[]')})
  const url=URL.createObjectURL(new Blob([datos],{type:'application/json'})),a=document.createElement('a')
  a.href=url;a.download='Roraima-'+n+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
 function validar(datos){
  const p=datos?.partida||datos,album=datos?.fotos||[]
  if(!p||!Array.isArray(p.heroes)||![3,6].includes(p.heroes.length)||!Array.isArray(p.team)||!Array.isArray(p.reserve)||!(p.v===2||'zone' in p))throw Error()
  if(!Array.isArray(album)||album.length>24||album.some(f=>!/^data:image\/(webp|png);base64,[A-Za-z0-9+/=]+$/.test(f.src)))throw Error()
  if(![...p.team,...p.reserve].every(m=>Number.isInteger(m.id)&&species[m.id]))throw Error()
  return {partida:mudar(p),album}
 }
 function importar(n){
  const input=el('importar-partida')
  input.value=''
  input.onchange=async()=>{
   const archivo=input.files[0]
   if(!archivo)return
   try{
    if(archivo.size>4000000)throw Error()
    const {partida,album}=validar(JSON.parse(await archivo.text(),(k,v)=>['__proto__','constructor','prototype'].includes(k)?undefined:v))
    if(leer(n))return abrir('Este espacio ya está ocupado.')
    const k=id(n)
    localStorage.setItem(k,JSON.stringify(partida))
    try{localStorage.setItem(k+'.fotos',JSON.stringify(album))}catch(e){localStorage.removeItem(k);throw e}
    abrir('Partida importada en el espacio '+n+'.')
   }catch{abrir('Compruebe el archivo y el espacio disponible. Se conserva la partida anterior.')}
  }
  input.click()
 }
 return {numero:()=>actual,abrir,nueva,clave,fotos,resumen,guardar,validar,leer,elegir}
})()
