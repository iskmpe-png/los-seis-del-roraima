'use strict'
// Fase 08 · Registro común. Cada bloque nuevo vive en su propio archivo y se da de alta aquí con FASE8.modulo({...});
// el motor solo conoce este registro. Reglas y ejemplos en arte/CONTRATO-FASE08.md.
const FASE8=(()=>{
 const mods=[],por={}
 const copia=o=>JSON.parse(JSON.stringify(o))
 function modulo(m){
  if(por[m.id])throw Error('módulo repetido: '+m.id)
  mods.push(m);por[m.id]=m;m.base=m.nuevo?.()||{}
  // Los objetos y la gente fijos entran en la misma tabla que todo lo demás del mundo (sitios.js).
  for(const o of m.objetos||[])SITIOS.OBJETOS.push({hoja:'f8-'+m.id,...o,k:m.id+'-'+o.k,mod:m.id})
  for(const g of m.gente||[])SITIOS.GENTE.push({...g,k:m.id+'-'+g.k,mod:m.id})
 }
 // Estado guardado del módulo: s.f8.ID, completado con lo que le falte a una partida vieja.
 function de(id){
  const todo=s.f8&&typeof s.f8==='object'&&!Array.isArray(s.f8)?s.f8:s.f8={},base=por[id].base
  let q=todo[id];if(!q||typeof q!=='object'||Array.isArray(q))q=todo[id]={}
  for(const k in base)if(q[k]===undefined||Array.isArray(base[k])!==Array.isArray(q[k])||typeof base[k]==='number'&&!Number.isFinite(q[k]))q[k]=copia(base[k])
  return q
 }
 const tiene=id=>!!por[id],cada=(k,...a)=>{for(const m of mods)m[k]?.(...a)}
 const junta=(k,...a)=>mods.flatMap(m=>m[k]?.(...a)||[])
 const primero=(k,...a)=>{for(const m of mods){const r=m[k]?.(...a);if(r)return r}return null}

 // ───── Lo que el motor pregunta.
 const vecinosDe=l=>junta('vecinos',l),cosas=l=>junta('cosas',l),figuras=l=>junta('figuras',l)
 function tapar(o,l=plano()){for(const [x,y] of junta('tapa',l))o.add(y*1000+x);return o}
 const llama=v=>primero('llama',v)
 const secretos=l=>junta('secretos',l)
 const noticias=()=>junta('noticias')
 // Una hoja del diario puede traer cara y texto sueltos, o en función. «cuenta» añade el resumen de lo hecho.
 const da=v=>typeof v==='function'?v():v
 const diario=()=>junta('diario').map(({mas,cuenta,...h})=>({...h,cara:()=>da(h.cara)||'abuela',dice:()=>[da(h.dice),cuenta?.()].flat().filter(Boolean)}))
 const final=()=>junta('final')

 // ───── Entrar en un lugar desde un objeto del mundo (portón, lancha, sendero): al salir se vuelve a la misma casilla.
 function pasar(a,en,titulo){
  const l=LUGARES[a]
  if(!l){avisar('Está cerrado por ahora.');return false}
  RONDA.abierto()&&RONDA.salir()
  const d=dirs[[4,1,3,0][s.dir||0]],v={lugar:s.lugar,x:s.x+d[0],y:s.y+d[1],pie:[s.x,s.y]}
  if(afuera(l))s.vuelta=null
  else if(afuera())s.vuelta=v
  else s.vuelta={...v,de:s.vuelta}
  colocar(casaDe(a),en,3);presentar(titulo||l.nombre,l.dato||'');soltar();sound('puerta');sync();return true
 }

 // ───── Muebles de los interiores: lo que queda justo delante. l.muebles=[[clase,x,y,ancho],…], lo escribe arte/lugares.mjs.
 function mueble(l=plano()){
  if(!l.muebles)return null
  const [a,b]=frente(),x=s.x+a,y=s.y+b,m=l.muebles.find(m=>y===m[2]&&x>=m[1]&&x<m[1]+m[3])
  return m?{k:m[0],x:m[1],y:m[2],w:m[3],clave:s.lugar+'@'+casaActual()+':'+m[1]+','+m[2]}:null
 }
 // Cada puerta es una casa distinta aunque compartan el mismo interior.
 const casaActual=()=>{const v=s.vuelta;return v?v.lugar+':'+v.x+','+v.y:'-'}

 // ───── Azar que se repite: misma casa, mismo día, mismo resultado.
 const semilla=t=>{let h=2166136261;for(const c of String(t))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
 const azar=(t,n)=>semilla(t)%n
 const jornada=()=>Math.floor(s.clock/18)

 // ───── Lápiz común para las láminas de RONDA (640×416). c es el contexto; todo en píxeles de 2×2.
 const lapiz={
  caja:(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},
  letra:(c,t,x,y,{tam=17,max=600,lado='left',color='#fff3d4',borde='#21192b'}={})=>{
   c.font='bold '+tam+'px "Lucida Console",monospace';c.textAlign=lado;t=RONDA.concuerda(String(t))
   if(borde){c.fillStyle=borde;for(const [a,b] of [[-2,0],[2,0],[0,-2],[0,2]])c.fillText(t,x+a,y+b,max)}
   c.fillStyle=color;c.fillText(t,x,y,max)
  },
  // Celda de una hoja: (columna, fila) de ancho × alto, ampliada k veces.
  celda:(c,hoja,col,fila,w,h,x,y,k=2,flip=false)=>{pide(hoja);const im=ART[hoja];if(im)spr(c,im,col*w,fila*h,w,h,Math.round(x),Math.round(y),k,flip);return !!im},
  lamina:(c,nombre,x=0,y=0,w=640,h=416)=>{urge(nombre);const im=ART[nombre];lapiz.caja(c,0,0,640,416,'#2b2036');if(im)c.drawImage(im,x,y,w,h);return !!im},
  // Persona del reparto a escala 2, pies en (x,y). dir: 0 frente, 1 izquierda, 2 derecha, 3 espalda.
  figura:(c,id,x,y,dir=0,anda=false,k=2)=>{
   const n='anda-'+id;urge(n);const im=ART[n];oval(c,x,y,11*k,4*k,'#1a113060')
   if(im)spr(c,im,(anda&&!motion.matches?[1,2,3,2][Math.floor(now()/150)%4]:0)*32,dir*40,32,40,Math.round(x-16*k),Math.round(y-38*k),k)
  },
  busto:(c,id,x,y,gesto=0,k=2)=>{const n='cara-'+id;urge(n);const im=ART[n];if(im)spr(c,im,96*gesto,0,96,96,x,y,k)}
 }
 // Qué hoja hay debajo de un abrigo: así dos prendas de módulos distintos no se cosen una sobre otra sin fin.
 const debajo=new WeakMap()
 return {debajo,modulo,de,tiene,cada,junta,primero,vecinosDe,cosas,figuras,tapar,llama,secretos,noticias,diario,final,pasar,mueble,casaActual,semilla,azar,jornada,lapiz,mods}
})()
