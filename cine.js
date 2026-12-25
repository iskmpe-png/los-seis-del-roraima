'use strict';
// Todo lo que ocupa la pantalla entera sin ser combate: escenas ilustradas, evolución, teleférico, ascensor, ventana del por puesto y recuerdos de Aurora.
// Se carga después de paseos.js; usa las funciones de dibujo de game.js cuando ya está todo cargado.
let cine=null
const proyecciones=[]
// Con una proyección en marcha el mundo espera; se encadenan en orden y cada una sabe qué viene luego.
function proyectar(c){
 proyecciones.push(c);soltar();ruta=null;brindis=null
 if(!cine)siguienteCine()
}
function siguienteCine(){
 const antes=cine;cine=proyecciones.shift()||null
 if(cine){cine.at=now();cine.paso=0;CINES[cine.tipo].empieza?.(cine)}
 antes?.luego?.()
 sync()
}
function tocarCine(){
 if(!cine||now()-cine.at<350)return
 if(CINES[cine.tipo].toca(cine,now()-cine.at)!==false)siguienteCine()
}
const invita=(x=604,y=398)=>{if(motion.matches||tick(500)%2){const m=narrow()?'Toque para seguir':'E o toque para seguir';pixelText(m,x,y,{align:'right',color:gold,sombra:true})}}
// Indicación corta con su propia sombra, legible sobre cualquier dibujo.
function avisoTecla(n,x,y,align='left'){const w=n.length*12+12;box(align==='right'?x-w+6:x-6,y-18,w,24,'#140d24c8');pixelText(n,x,y,{align,color:gold})}
const franjas=h=>{box(0,0,640,h,'#05030a');box(0,416-h,640,h,'#05030a')}
// ---- Escenas ilustradas.
const ESCENAS={
 partida:['La noche en que se apagó el Relámpago, doña Aurora salió de la escuela con su farol.','No despertó a nadie. Dejó la puerta sin llave y el cuaderno abierto sobre la mesa.'],
 camino:['Amanece. El por puesto calienta el motor y el Director reparte arepas para el camino.','Son tres aprendices y un país entero por delante. No van a ser los únicos.'],
 raices:['Debajo del Samán, la raíz más vieja abre los ojos.','Por un momento se ven, anillo tras anillo, todos los que descansaron bajo su sombra.'],
 aguilas:['Cinco águilas blancas cruzan la sierra.','Donde baja la última, la nieve guarda la forma de sus alas.'],
 autana:['El jaguar de corteza da una vuelta y se echa junto al árbol de los frutos.','Huele a piña, a túpiro y a lluvia que todavía no cae.'],
 guacharo:['Un rayo de luz entra por la boca de la cueva y miles de alas le contestan.','El eco repite un nombre: Aurora.'],
 relampago:['Primero uno, lejos. Luego otro. Y otro.','Sobre los palafitos, el Catatumbo vuelve a escribir en el cielo.'],
 roraima:['El Olvido no grita ni sangra: se deshace, como la niebla cuando alguien la llama por su nombre.','Del otro lado de la luz hay una mujer sentada en una piedra, con un farol apagado en las rodillas.','«Llegaron», dice doña Aurora. «Ahora cuéntenme todo, desde el principio».'],
 farol:['Las cinco reliquias laten juntas y el farol prende solo.','La luz no se queda en la sala: señala al sur, hacia los tepuyes.']
}
function verEscena(id,luego){
 if(!ESCENAS[id]){luego?.();return}
 if(!s.escenas.includes(id))s.escenas.push(id)
 pide('escena-'+id,'escena-'+id+'-anim');proyectar({tipo:'escena',id,luego})
}
const letrasEn=(c,t)=>motion.matches||c.completa?1e4:Math.floor((t-(c.frase||0))*.04)
// ---- Evolución: la criatura se recoge en luz, va y viene entre sus dos formas y revienta en la nueva.
const EVOLUCIONA=4200
let abanico=null
function rayosDeLuz(x,y,t,color,fuerza){
 // Se pintan en un lienzo chico y se amplían ×4: así los rayos también son de cuadros.
 abanico??=surface(160,104);const g=abanico.getContext('2d'),X=x/4,Y=y/4;g.clearRect(0,0,160,104)
 for(let i=0;i<14;i++){
  const a=i*Math.PI/7+t/2600,largo=110,ancho=.07+.03*Math.sin(t/300+i*2)
  g.globalAlpha=i%2?.34:.2;g.fillStyle=i%2?color:'#fff6d0'
  g.beginPath();g.moveTo(X,Y);g.lineTo(X+largo*Math.cos(a-ancho),Y+largo*Math.sin(a-ancho));g.lineTo(X+largo*Math.cos(a+ancho),Y+largo*Math.sin(a+ancho));g.closePath();g.fill()
 }
 ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=fuerza;ctx.imageSmoothingEnabled=false;ctx.drawImage(abanico,0,0,160,104,0,0,640,416);ctx.restore()
}
function pintaEvolucion(c,t){
 const quieto=motion.matches,color=colors[c.m.t],viejo=ART['bicho-'+c.de],nuevo=ART['bicho-'+c.a],x=320,y=300
 for(let i=0;i<13;i++)box(0,i*32,640,32,mezclar('#160f2c','#3b2a66',i/12))
 for(let i=0;i<40;i++){const p=seeds[i];box(p.x,(p.y+(quieto?0:t*.012*p.v))%416,2,2,i%5?'#8f7fc4':'#fff4d6')}
 const luzYa=quieto||t>EVOLUCIONA,u=Math.min(1,t/EVOLUCIONA)
 rayosDeLuz(x,y-90,t,color,luzYa?.9:u*u*.8)
 oval(ctx,x,y+4,92,16,'#0b0716a0');for(let i=0;i<3;i++)oval(ctx,x,y+2,84-i*18,13-i*3,['#6d5cae40','#8f7fe050','#c9b8ff50'][i])
 const pon=(im,k,dy=0,a=1)=>{if(!im)return;ctx.save();ctx.globalAlpha*=a;spr(ctx,im,cuadro(200)*128,0,128,128,x-64*k,y-122*k+dy,k);ctx.restore()}
 if(luzYa){
  const e=quieto?1e4:t-EVOLUCIONA,salto=e<500?-Math.round(26*Math.sin(Math.PI*e/500)):0
  halo(x,y-90,8,.7);pon(nuevo,2,salto)
  if(!nuevo)mancha(ctx,c.m,x,y+salto,96)
  if(!quieto)for(const [a,b,d] of [[210,120,0],[440,140,240],[180,250,480],[470,260,700]]){const p=((e+d)%950)/950;for(let i=0;i<14;i++){const g=i/14*Math.PI*2,r=8+p*46*(.6+visualSeed(i*7+a)*.7);ctx.save();ctx.globalAlpha=1-p;const l=p<.5?4:2;box(a+Math.cos(g)*r,b+Math.sin(g)*r,l,l,i%3?color:'#fffbe0');ctx.restore()}}
  if(e<420&&!quieto){ctx.save();ctx.globalAlpha=1-e/420;box(0,0,640,416,'#ffffff');ctx.restore()}
  if(!c.sono){c.sono=true;sound('win')}
 }else{
  // El vaivén entre las dos formas se acelera hasta el destello.
  const fase=t<900?0:Math.floor(((t-900)/1000)**2.1*2.2),cual=fase%2?nuevo:viejo,blanco=Math.min(1,Math.max(0,(t-500)/500)),tiembla=t>1500?Math.round((visualSeed(Math.floor(t/45))-.5)*6*u):0
  ctx.save();ctx.translate(tiembla,0);if(blanco<1)pon(viejo,2);if(blanco>0)pon(silueta(cual,'#fff9e6'),2,0,blanco);ctx.restore()
  if(fase!==c.fase){c.fase=fase;if(t>900)tone(300+fase*38,340+fase*46,.09,'triangle',.09)}
  for(let i=0;i<26;i++){const p=(t/900+visualSeed(i*3))%1,a=visualSeed(i)*6.28+t/700,r=(1-p)*230;ctx.save();ctx.globalAlpha=p*u;box(x+r*Math.cos(a),y-90+r*.7*Math.sin(a),4,4,i%3?color:cream);ctx.restore()}
 }
 franjas(34)
 const n=luzYa?'¡'+c.antes+' se convirtió en '+c.m.n+'!':'¡'+c.antes+' está cambiando!',k=narrow()&&n.length<34?3:2
 marco(40,336,560,44,color);pixelText(n,320,336+k*10+(k===3?4:9),{align:'center',escala:k,color:luzYa?gold:cream})
 if(luzYa&&(quieto||t>EVOLUCIONA+900))invita(596,408)
}
// ---- Ascenso: la persona se queda a contraluz, el oficio la alcanza y vuelve con otro porte.
const ASCIENDE=2600
function pintaAscenso(c,t){
 const quieto=motion.matches,o=oficioDe(c.m),im=ART['busto-'+c.id],ya=quieto||t>ASCIENDE,u=Math.min(1,t/ASCIENDE),e=ya?t-ASCIENDE:0,nueva=o.habilidades.find(h=>h.rango===c.rango)
 for(let i=0;i<26;i++)box(0,i*16,640,16,mezclar(mezclar(o.c,'#120b22',.75),'#0c0718',i/25))
 for(let k=-3;k<12;k++){const X=k*80+(quieto?0:t*.09%80);ctx.save();ctx.globalAlpha=.1+.12*u;for(let y=0;y<416;y+=8)box(X+(416-y)/2.6,y,30,8,o.c);ctx.restore()}
 rayosDeLuz(204,190,t,o.c,ya?.9:u*u*.7)
 if(im){const x=36,y=48+(ya&&!quieto&&e<260?Math.round(-14*Math.sin(Math.PI*e/260)):0);ctx.save();ctx.imageSmoothingEnabled=false;ctx.beginPath();ctx.rect(0,40,640,328);ctx.clip()
  if(ya)ctx.drawImage(im,(c.rango-1)*160,0,160,160,x,y,320,320)
  else{ctx.drawImage(im,(c.antes-1)*160,0,160,160,x,y,320,320);ctx.globalAlpha=Math.min(1,u*1.3);ctx.drawImage(silueta(im,u>.8?'#fff9e6':'#1a1030'),(c.antes-1)*160,0,160,160,x,y,320,320)}ctx.restore()}
 if(!ya)for(let i=0;i<30;i++){const p=(t/800+visualSeed(i*3))%1,a=visualSeed(i)*6.28,r=(1-p)*260;ctx.save();ctx.globalAlpha=p*u;box(196+r*Math.cos(a),190+r*.7*Math.sin(a),4,4,i%3?o.c:cream);ctx.restore()}
 if(ya&&!quieto&&e<380){ctx.save();ctx.globalAlpha=1-e/380;box(0,0,640,416,'#ffffff');ctx.restore()}
 if(ya&&!c.sono){c.sono=true;sound('win')}
 franjas(34)
 const X=350,W=272
 pixelText(guerra(c.m),X,96,{escala:Math.min(4,W/(guerra(c.m).length*6)),color:o.c,sombra:true})
 if(!ya){pixelText('Algo cambia…',X,132,{color:cream,sombra:true});return}
 const n=rangoDe(c.m,c.rango);pixelText('Asciende a',X,130,{color:cream,sombra:true});pixelText(n,X,160,{escala:Math.min(3,W/(n.length*6)),color:gold,sombra:true})
 for(let i=0;i<3;i++){const Q=X+i*30;for(const [a,b,w,h] of [[10,0,6,7],[7,7,12,5],[0,8,26,5],[5,13,16,5],[3,18,7,5],[16,18,7,5]])box(Q+a,172+b,w,h,i<c.rango?gold:'#43345f')}
 if(nueva){marco(X-10,214,W+12,112,o.c);pixelText('Aprende',X+4,238,{color:o.c});pixelText(nueva.n,X+4,262,{escala:Math.min(2.5,(W-16)/(nueva.n.length*6))});renglones(nueva.dice,28).slice(0,3).forEach((r,i)=>pixelText(r,X+4,284+i*17,{escala:1.5,color:'#d8c8e6'}))}
 if(quieto||e>700)invita(604,408)
}
// ---- Teleférico: la ciudad se queda abajo y la cumbre aparece por la ventana.
const SUBE=10500,PASEOS={
 andes:{n:'Teleférico de Mérida',casas:[100,296],alturas:[[0,1577,'Barinitas'],[.28,2436,'La Montaña'],[.54,3452,'La Aguada'],[.78,4045,'Loma Redonda'],[1,4765,'Pico Espejo']],dice:['Pico Espejo, a más de cuatro mil setecientos metros. Aquí el chocolate se toma con las dos manos.','Allá abajo Mérida cabe en una palma. El frío les devuelve las fuerzas.']},
 avila:{n:'Teleférico del Ávila',casas:[50,410],alturas:[[0,1000,'Maripérez'],[1,2100,'Cumbre del Ávila']],dice:['De un lado, Caracas entera. Del otro, el mar Caribe.','Con fresas con crema y esta brisa, cualquiera recobra las fuerzas.']}
}
const paseoDe=id=>id==='caracas'?'avila':'andes'
function subirTeleferico(){
 const id=paseoDe(s.lugar)
 pide('paseo-'+id+'-fondo','paseo-'+id+'-medio','paseo-cabina','mirador-'+id,'mirador-'+id+'-anim')
 proyectar({tipo:'paseo',id,luz:luzAhora(),luego(){
  restore();if(!s.paseos.includes(id)){s.paseos.push(id);COMERCIO.dar(s,'guayoyo')}
  presentar(plano().nombre,'');avisar('De vuelta en la estación, con el grupo descansado.');sound('puerta')
 }})
}
function altitud(p,alturas){const i=Math.max(0,alturas.findLastIndex(a=>a[0]<=p)),a=alturas[i],b=alturas[i+1]||a;return {m:Math.round((a[1]+(b[1]-a[1])*(b[0]>a[0]?(p-a[0])/(b[0]-a[0]):0))/5)*5,n:a[2],cerca:p-a[0]<.07}}
function aireDeHora(L){if(L.tono){ctx.save();ctx.globalCompositeOperation='multiply';box(0,0,640,416,L.tono);ctx.restore()}}
function pintaPaseo(c,t){
 const d=PASEOS[c.id],quieto=motion.matches,arriba=quieto||d.directo||c.paso>0||t>SUBE
 if(arriba){
  if(c.paso===0){c.paso=1;c.frase=t;sound('win')}
  const im=ART['mirador-'+c.id],anim=ART['mirador-'+c.id+'-anim']
  if(im)spr(ctx,im,0,0,320,208,0,0,2);else{box(0,0,640,260,'#8fc4e8');box(0,260,640,156,'#e8f2ff')}
  if(anim)spr(ctx,anim,cuadro(230)*320,0,320,208,0,0,2)
  aireDeHora(c.luz);rotular(c,t,d.dice[c.paso-1],d.n)
  if(!quieto&&t-c.frase<500&&c.paso===1){ctx.save();ctx.globalAlpha=1-(t-c.frase)/500;box(0,0,640,416,'#ffffff');ctx.restore()}
  return
 }
 const p=Math.max(0,Math.min(1,t/SUBE)),u=p*p*(3-2*p),mece=Math.round(2*Math.sin(t/700)),fondo=ART['paseo-'+c.id+'-fondo'],medio=ART['paseo-'+c.id+'-medio'],cabina=ART['paseo-cabina']
 box(0,0,640,416,'#7fb4dc')
 if(fondo)spr(ctx,fondo,0,Math.round((fondo.height-208)*(1-u)),320,208,0,0,2)
 if(medio)spr(ctx,medio,0,Math.round((medio.height-208)*(1-u)),320,208,mece,0,2)
 aireDeHora(c.luz)
 // De noche la ciudad de abajo se enciende, y se queda atrás al subir.
 if(c.luz.faros>.3&&u<.5){ctx.save();ctx.globalAlpha=c.luz.faros;const [a,b]=d.casas;for(let i=0;i<180;i++){const q={x:visualSeed(i*3+7)*640,y:visualSeed(i*5+1)*416},Y=Math.round(a+(b-a)*q.y/416+(fondo?.height-208||512)*2*u);if(Y>40&&Y<304){box(q.x,Y,2,2,i%3?'#ffd98a':'#fff4d6');if(i%4===0)halo(q.x+1,Y+1,.5,.5)}}ctx.restore()}
 if(llueve())for(let i=0;i<34;i++){const q=seeds[i],y=(q.y+t*.02*q.v)%300;box(q.x,y,2,5,'#d8f0ff70')}
 if(cabina){tinte=c.luz.figuras;spr(ctx,cabina,0,0,320,208,-mece,0,2);tinte=null}
 else{box(0,0,48,416,'#8a2f2c');box(592,0,48,416,'#8a2f2c');box(0,300,640,116,'#5a2322')}
 const a=altitud(p,d.alturas),k=narrow()?3:2,m=a.m.toLocaleString('es').replace(/[^\d]/g,'.')+' m'
 marco(14,12,m.length*6*3+28,48);pixelText(m,28,46,{escala:3,color:gold})
 if(a.cerca)tag('Estación '+a.n,320,330)
 if(t<2600)tag(d.n,320,374);else avisoTecla(k===3?'Toque para llegar ya':'E o toque para llegar ya',28,406)
}
// Texto de cine: dos renglones como mucho, letra a letra, sobre la parte baja y oscura.
function rotular(c,t,frase,titulo){
 const k=narrow()?3:2,lin=renglones(frase,Math.floor(580/(6*k))),alto=26+lin.length*11*k,y=416-alto-14
 for(let i=0;i<8;i++)box(0,y-32+i*4,640,4,'#0a0614'+(20+i*16).toString(16).padStart(2,'0'));box(0,y,640,416-y,'#0a0614b8')
 if(titulo)pixelText(titulo,30,y-6,{color:gold,escala:2,sombra:true})
 let n=letrasEn(c,t);lin.forEach((r,i)=>{if(n>0)pixelText(r.slice(0,n),30,y+14+(i+1)*11*k-4,{escala:k,sombra:true});n-=r.length+1})
 if(n>=0)invita(618,410)
 return n>=0
}
// Un toque completa la frase; el siguiente pasa a la otra o termina.
function pasarFrase(c,t,total){
 if(letrasEn(c,t)<200&&!c.completa){c.completa=true;return false}
 if(c.paso>=total)return true
 c.paso++;c.frase=t;c.completa=false;return false
}
const CINES={
 escena:{
  dice:c=>ESCENAS[c.id][c.paso-1]||'',
  empieza(c){c.paso=1;c.frase=500},
  toca:(c,t)=>pasarFrase(c,t,ESCENAS[c.id].length),
  pinta(c,t){
   const im=ART['escena-'+c.id],anim=ART['escena-'+c.id+'-anim']
   box(0,0,640,416,'#07040f')
   // Si el dibujo no llega, la escena se cuenta igual, sobre fondo oscuro.
   if(!im&&t<1500)return
   const p=motion.matches?.5:Math.min(1,t/15000),x=-Math.round(80*p*(2-p))*2
   ctx.save();ctx.globalAlpha=motion.matches?1:Math.min(1,t/700)
   if(im)spr(ctx,im,0,0,400,208,Math.max(-160,x),0,2);if(anim)spr(ctx,anim,cuadro(210)*400,0,400,208,Math.max(-160,x),0,2);ctx.restore()
   box(0,0,640,motion.matches?24:Math.round(24*Math.min(1,t/500)),'#05030a')
   if(t>500||motion.matches)rotular(c,t,ESCENAS[c.id][c.paso-1])
  }
 },
 evolucion:{dice:c=>now()-c.at>EVOLUCIONA||motion.matches?'¡'+c.antes+' se convirtió en '+c.m.n+'!':'¡'+c.antes+' está cambiando!',toca:(c,t)=>{if(t<EVOLUCIONA&&!motion.matches){c.at=now()-EVOLUCIONA;return false}return t>EVOLUCIONA+350||motion.matches},pinta:pintaEvolucion},
 ascenso:{dice:c=>guerra(c.m)+' asciende a '+rangoDe(c.m,c.rango)+'.',toca:(c,t)=>{if(t<ASCIENDE&&!motion.matches){c.at=now()-ASCIENDE;return false}return t>ASCIENDE+350||motion.matches},pinta:pintaAscenso},
 paseo:{dice:c=>PASEOS[c.id].n+'. '+(PASEOS[c.id].dice[c.paso-1]||'La cabina va subiendo.'),toca:(c,t)=>{if(c.paso===0){c.at=now()-SUBE-1;return false}return pasarFrase(c,t,PASEOS[c.id].dice.length)},pinta:pintaPaseo},
 ascensor:{
  dice:c=>c.n,empieza(){sound('ascensor')},toca:()=>true,
  pinta(c,t){
   const dura=motion.matches?300:1700,p=Math.min(1,t/dura),abre=p>.86?(p-.86)/.14:0,cierra=p<.14?1-p/.14:0,h=Math.round(320*(1-Math.max(abre,cierra)))
   box(0,0,640,416,'#15101f')
   for(const lado of [0,1]){
    const x=lado?640-h:0
    if(h>0){box(x,0,h,416,'#8d93a6');for(let i=0;i<h;i+=40)box(x+i,0,2,416,'#a9afc0');box(lado?x:x+h-6,0,6,416,'#5d6276');box(x,300,h,3,'#6d7286')}
   }
   if(h>250){
    const n=Math.round(c.de+(c.a-c.de)*Math.min(1,Math.max(0,(p-.16)/.66)))
    marco(244,120,152,96,'#c8ccd8');pixelText(n?String(n).padStart(2,'0'):'PB',320,190,{align:'center',escala:6,color:'#ff9a6a'})
    const sube=c.a>c.de,y=92+(motion.matches?0:Math.round(4*Math.sin(t/120)));for(let i=0;i<8;i++)box(320-(sube?i:7-i)*2-1,y+i*2,(sube?i:7-i)*4+2,2,'#ffda80')
    pixelText(c.n,320,250,{align:'center',color:ink})
   }
   if(p>=1)siguienteCine()
  }
 }
}
function pintaCine(){
 if(!cine)return
 ctx.save();tinte=null;CINES[cine.tipo].pinta(cine,now()-cine.at);ctx.restore()
}
// ---- Ventana del por puesto: tres planos que corren a distinta velocidad, con un túnel entre región y región.
const REG=id=>{const r=LUGARES[id]?.paisaje||'llanos';return ['amazonas','andes','costa','coro','maracaibo','llanos','gransabana'].includes(r)?r:'llanos'}
const capasVentana=r=>['lejos','medio','cerca'].map(c=>'ventana-'+r+'-'+c)
const pedirVentana=(a,b)=>pide('ventana-marco',...capasVentana(REG(a)),...(REG(a)===REG(b)?[]:capasVentana(REG(b))))
const hayVentana=(a,b)=>!!ART['ventana-marco']&&[a,b].every(r=>!!ART['ventana-'+REG(r)+'-lejos'])
function cinta(im,x,vaiven=0){
 const w=im.width,X=((Math.round(x)%w)+w)%w
 for(let d=-X;d<320;d+=w){const a=Math.max(0,-d),n=Math.min(w-a,320-Math.max(0,d));if(n>0)spr(ctx,im,a,0,n,208,Math.max(0,d)*2,vaiven,2)}
}
function pintaVentana(v,t){
 const e=t-v.ida.at-RUTA_MAPA,p=Math.max(0,Math.min(1,e/(TRIP-RUTA_MAPA))),a=REG(v.ida.de.id),b=REG(v.ida.a.id),L=luzAhora(),tunel=a!==b&&Math.abs(p-.5)<.055,r=p<.5?a:b,x=e/1000,bache=visualSeed(Math.floor(e/90))<.12?2:0
 box(0,0,640,416,'#1a1428')
 if(tunel){
  box(40,40,560,270,'#0c0914');for(let i=0;i<5;i++){const X=620-((e*1.5+i*150)%760);box(X,74,70,8,'#ffc46a');box(X+8,82,54,4,'#7a5a3a')}
 }else{
  const [l,m,c]=capasVentana(r).map(k=>ART[k])
  if(l)cinta(l,40+x*7);if(m)cinta(m,x*46,bache);if(c)cinta(c,x*235,bache*2)
  aireDeHora(L)
  if(L.noche>.4&&c)for(let i=0;i<4;i++){const X=700-((e*.47+i*233)%900);halo(X,150,2.2,.55*L.faros)}
  if(llueve())for(let i=0;i<70;i++){const q=seeds[i],X=(q.x+640-(e*.5*q.v)%640)%640,Y=(q.y+e*.32*q.v)%330;box(X,Y,6,2,'#d8f0ffa0')}
 }
 if(ART['ventana-marco']){tinte=L.figuras;spr(ctx,ART['ventana-marco'],0,0,320,208,0,bache,2);tinte=null}
 const k=narrow()?3:2,n='Rumbo '+aSitio(v.ida.a.nombre)
 tag(n,320,narrow()?76:70)
 const dato=renglones(v.ida.a.dato||LUGARES[v.ida.a.id].dato||'',Math.floor(560/(6*k))),alto=16+dato.length*11*k,base=316
 // La radio ocupa el tablero; el dato del destino pasa por encima, como un letrero de carretera.
 if(dato.length&&p>.08&&p<.62){marco(20,base-alto,600,alto,FILETE[r]);dato.forEach((q,i)=>pixelText(q,34,base-alto+8+(i+1)*11*k-4,{escala:k}))}
 RADIO.pintar(0,320,640,96)
 if(p>.2)avisoTecla(narrow()?'Toque para llegar':'E o toque para llegar ya',588,p<.62&&dato.length?base-alto-8:306,'right')
 const cierra=Math.max(0,1-e/220,(p-.96)/.04);if(cierra){ctx.save();ctx.globalAlpha=Math.min(1,cierra);box(0,0,640,416,ink);ctx.restore()}
}
// ---- Recuerdos de doña Aurora: una llamita azul en la plaza; al tocarla se la ve pasar, en sepia.
const RECUERDOS={
 saman:['0:Este samán ya era viejo cuando yo aprendí a leer debajo de él.','3:Anoche no relampagueó. Es la tercera noche seguida.','1:Bueno, vieja amiga: guárdame el secreto hasta que vuelva.'],
 barquisimeto:['1:¡Qué crepúsculo! Con razón aquí todo el mundo toca cuatro.','0:El músico de la plaza dice que las águilas ya no bajan de la sierra.','0:Anotado. Primero los médanos y luego Mérida.'],
 coro:['0:La brisa borra mis pasos antes de que termine de darlos.','3:El que no quiere que se sepa lo del Relámpago también anda con brisa.','1:Que borre. Yo dejo farol.'],
 andes:['3:Me duelen las rodillas, y falta la mitad de la cuesta.','0:Una señora me dio pisca y no me quiso cobrar.','1:Si los muchachos pasan por aquí, que coman. Que coman bastante.'],
 maracaibo:['3:¿Dónde están los rayos? El lago parece una sala con la luz cortada.','0:Los pescadores se guiaban por él. Ahora salen con linterna.','4:Esto no es el clima. Esto es que alguien lo está pidiendo prestado.'],
 caracas:['0:Tanta gente, y nadie mira hacia arriba.','1:Dejé tres bicicletas pagas en el terminal. Los conozco: van a venir corriendo.','0:El Ávila sigue en su sitio. Yo también tengo que seguir en el mío.'],
 amazonas:['0:El baquiano me habló del árbol de todos los frutos, y habló bajito.','3:No se entra al Autana a llevarse nada. Se entra a pedir permiso.','1:Una semilla sola pesa menos que una pluma. Y mire todo lo que carga.'],
 caripe:['0:Los guácharos salen a las siete en punto. Más puntuales que mis alumnos.','1:Les canté y me contestaron. Casi me pongo a llorar.','0:Cinco luces para un farol. Ya sé cómo se vuelve a prender.']
}
const cuantosRecuerdos=()=>s.recuerdos.length+' de '+Object.keys(RECUERDOS).length
const sitioRecuerdo=l=>RECUERDOS[l.id]&&!s.recuerdos.includes(l.id)&&s.briefed?reparto(l,1,PRIMO(l)+900,8)[0]||null:null
let recuerdo=null
function evocar(p){
 pide('anda-aurora','pasos-aurora','cara-aurora','habla-aurora','enfado-aurora')
 // Viene de unas casillas más allá, mejor si es de lado, por suelo que de verdad se pisa.
 const l=plano(),lejos=(n,alto)=>senda(l,p,(x,y)=>celda(x,y,l)!=='d'&&Math.abs(x-p.x)+Math.abs(y-p.y)>=n&&Math.abs(y-p.y)<=alto,500)
 const viene=(lejos(6,1)||lejos(5,9)||lejos(3,9)||[[p.x,p.y]]).reverse()
 recuerdo={id:l.id,at:now(),viene,p,fase:'llega'};soltar();ruta=null;brindis=null;globos=[];sound('magia')
}
const PASO_AURORA=300
function lugarAurora(){
 const r=recuerdo,t=now()-r.at-500,c=r.fase==='se va'?[...r.viene].reverse():r.viene,n=motion.matches?r.fase==='se va'?0:c.length-1:Math.max(0,Math.min(c.length-1,t/PASO_AURORA)),i=Math.floor(n),q=n-i,a=c[i],b=c[Math.min(c.length-1,i+1)]
 return {x:Math.round((a[0]+(b[0]-a[0])*q)*T+16),y:Math.round(pies(a[1]+(b[1]-a[1])*q)),dir:rumbo(b[0]-a[0],b[1]-a[1],0),anda:i<c.length-1&&n>0,n,fin:n>=c.length-1}
}
function seguirRecuerdo(){
 const r=recuerdo
 if(!r||dialogue)return
 const a=lugarAurora()
 if(r.fase==='llega'&&a.fin&&now()-r.at>900){
  r.fase='habla';say(RECUERDOS[r.id].join('|'),'aurora','Doña Aurora');dialogue.luego=()=>{r.fase='se va';r.at=now()-(motion.matches?600:300);sync()};sync()
 }else if(r.fase==='se va'&&(a.fin||motion.matches||now()-r.at>4200)){
  recuerdo=null;s.recuerdos.push(r.id);sound('magia')
  avisar('Recuerdo de doña Aurora: '+cuantosRecuerdos()+'.'+(s.recuerdos.length===Object.keys(RECUERDOS).length?' ¡Ya conocen todo su camino!':''));sync()
 }
}
function aurora(){
 const {x,y,dir,anda,n}=lugarAurora(),r=recuerdo,frente=r.fase==='habla'?0:dir
 return {x,y,figura(){},dibuja(){
  const e=now()-r.at
  ctx.save();ctx.globalAlpha=motion.matches?1:r.fase==='llega'?Math.min(1,e/700):r.fase==='se va'?Math.max(0,1-e/3400):1
  halo(x+10,y-18,2.4,.8);person('aurora',x,y,frente,anda?{ciclo:n/2%1}:0);ctx.restore()
 }}
}
function llamita(p){
 const x=p.x*T+16,y=pies(p.y),t=motion.matches?0:now()
 return {x,y,dibuja(){
  halo(x,y-10,1.8+.15*Math.sin(t/260),.7)
  const h=Math.round(2*Math.sin(t/140));oval(ctx,x,y-4,6,3,'#1a113060');oval(ctx,x,y-9,5,7,'#4a8fe0');oval(ctx,x,y-10-h/2,3,6,'#9fe0ff');box(x-1,y-16-h,2,6,'#e8fbff')
  for(let i=0;i<4;i++){const q=(t/1500+i/4)%1;ctx.save();ctx.globalAlpha=1-q;box(x+8*Math.sin(i*2+t/500),y-12-26*q,2,2,'#bfeaff');ctx.restore()}
 }}
}
// El mundo pasa a sepia de una vez, con viñeta y polvo de película.
function sepia(){
 const r=recuerdo
 if(!r)return
 const e=now()-r.at,k=motion.matches?1:r.fase==='llega'?Math.min(1,e/450):r.fase==='se va'?Math.max(0,Math.min(1,(4200-e)/600)):1,t=motion.matches?0:now()
 ctx.save();ctx.globalAlpha=k*.92;ctx.globalCompositeOperation='color';box(0,0,640,416,'#a87b46')
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=k*.14;box(0,0,640,416,'#ffe9bd')
 ctx.globalAlpha=k;for(let i=0;i<6;i++){const a='#1a0f08'+(14+i*5).toString(16).padStart(2,'0'),m=(6-i)*9;box(0,0,640,m,a);box(0,416-m,640,m,a);box(0,0,m,416,a);box(640-m,0,m,416,a)}
 if(t){const n=Math.floor(t/90);for(let i=0;i<5;i++)box(visualSeed(n+i*7)*640,visualSeed(n+i*11)*416,2,2,'#fff4d6a0');if(n%9<2)box(visualSeed(n>>3)*640,0,1,416,'#fff4d650')}
 ctx.restore()
}
// ---- ¿Hay algo que ocupe la pantalla o la atención?
const panel=()=>[MENU,MIMOS,CUADERNO,FOTO,SENDA,ALBUM,BEISBOL,JUEGOS,OBRA].find(p=>p.abierto)
const ocupado=()=>!!(postal||cine||recuerdo||panel())
