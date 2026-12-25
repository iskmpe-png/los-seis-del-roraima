'use strict'
// Un solo diálogo sirve a las escenas táctiles, al archivo de partidas y a la guía de viaje.
const RONDA=(()=>{
 let vista=null,ultimo=0
 const abierto=()=>vista!==null
 // {verlo|verla} se resuelve según quién lidera el grupo, venga el texto de donde venga.
 const concuerda=t=>typeof t==='string'?t.replace(/\{([^|{}]*)\|([^{}]*)\}/g,(_,el,ella)=>s.lider==='ayari'?ella:el):t
 function pintar(t){
  if(!vista?.pintar||t-ultimo<39)return
  ultimo=t
  const p=el('ronda-arte').getContext('2d')
  p.save()
  p.imageSmoothingEnabled=false
  try{vista.pintar(p,t)}finally{p.restore()}
 }
 function mostrar(pagina){
  const ventana=el('ronda'),lienzo=el('ronda-arte'),lista=el('ronda-lista')
  if(!vista){
   soltar()
   ruta=null
   ventana.showModal()
  }
  vista=pagina
  ventana.dataset.arte=pagina.pintar?'si':'no'
  el('ronda-titulo').textContent=concuerda(pagina.titulo)
  el('ronda-sub').textContent=concuerda(pagina.subtitulo||'')
  el('ronda-texto').textContent=concuerda(pagina.texto||'')
  el('ronda-atras').hidden=pagina.volver===null
  el('ronda-atras').onclick=atras
  el('ronda-salir').onclick=cerrar
  ventana.oncancel=e=>{if(e.cancelable===false)return;e.preventDefault();atras()}
  // El navegador no deja frenar dos Escape seguidos: si cierra la ventana por su cuenta, se retrocede igual que con uno.
  ventana.onclose=()=>{if(vista&&!ventana.open){ventana.showModal();atras()}}
  ventana.onkeydown=e=>{
   if(!vista||e.ctrlKey||e.altKey||e.metaKey||e.target?.tagName==='INPUT')return
   if((e.key==='Enter'||e.key===' ')&&e.target?.tagName==='BUTTON'){e.stopPropagation();return}
   if(vista.tecla?.(e.key.toLowerCase()))e.preventDefault()
   e.stopPropagation()
  }
  lienzo.onclick=e=>{
   const r=lienzo.getBoundingClientRect()
   vista?.tocar?.((e.clientX-r.left)*640/r.width,(e.clientY-r.top)*416/r.height)
  }
  lienzo.style.touchAction=pagina.trazo?'none':'manipulation'
  function dibujar(e,fase){
   if(!pagina.trazo)return
   if(fase==='inicio')lienzo.setPointerCapture(e.pointerId)
   const r=lienzo.getBoundingClientRect()
   pagina.trazo((e.clientX-r.left)*640/r.width,(e.clientY-r.top)*416/r.height,fase)
  }
  lienzo.onpointerdown=e=>dibujar(e,'inicio')
  lienzo.onpointermove=e=>dibujar(e,'mover')
  lienzo.onpointerup=lienzo.onpointercancel=e=>dibujar(e,'fin')
  lienzo.hidden=!pagina.pintar
  lienzo.style.cursor=pagina.tocar?'pointer':'default'
  lista.replaceChildren()
  for(const [etiqueta,accion,desactivada] of pagina.acciones||[]){
   const b=document.createElement('button')
   b.textContent=concuerda(etiqueta)
   b.disabled=!!desactivada
   b.onclick=()=>{if(vista===pagina&&!b.disabled)accion()}
   lista.append(b)
  }
  el('ronda-contenido').scrollTop=0
  ventana.scrollTop=0
  ultimo=-Infinity
  pintar(now())
  el('ronda-titulo').focus?.({preventScroll:true})
 }
 function atras(){
  if(!vista)return
  if(vista.volver===null)cerrar()
  else (vista.volver||guia)()
 }
 function salir(){
  vista=null
  el('ronda').close()
  soltar()
 }
 function cerrar(){
  salir()
  if(mode==='world'){AVENTURAS.revisar();save()}
  sync()
 }
 // Cada jornada resume un mes. Dos de cada siete caen en domingo: así se ve uno por cada hora larga de juego.
 const domingo=()=>[0,3].includes(Math.floor(s.clock/18)%7)
 function guia(){
  if(mode!=='world'||dialogue||recuerdo||victory||cine||panel()||tiendaAbierta)return
  cerrarPostal()
  PLANO.cerrar()
  const acciones=[
   ...BARRIOS.acciones(),...CRONICAS.acciones(),...VIAJES.acciones(),...ZAMUROS.acciones(),
   ['Casas, oficios y sabores',()=>BARRIOS.abrir()],
   ['Vecinos y memoria histórica',()=>CRONICAS.abrir()],
   ['Rutas, pesca y fogón',()=>VIAJES.abrir()],
   ['Los Seis · lazos y aventuras',()=>PANDILLA.abrir()],
   ['Santa Rosalía · campaña opcional',()=>BARRAGAN.abrir()],
   ['Escuela · practicar',()=>PANDILLA.escuela()],
   ['Mis partidas',()=>PARTIDAS.abrir()]
  ]
  mostrar({titulo:'Venezuela por dentro',subtitulo:plano().nombre+' · '+fechaLarga()+(domingo()?' · Hoy es domingo':''),
   texto:VIAJES.noticias()[0],acciones,volver:null})
 }
 return {concuerda,mostrar,guia,abierto,pintar,cerrar,salir,domingo}
})()
