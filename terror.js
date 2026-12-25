'use strict'
// Los sitios donde viven los espantos: noche cerrada, un farol que alcanza poco y cosas que cambian cuando nadie las mira.
// Cada lugar trae en su ficha «terror»: {id, sustos:[{x,y,tipo}], ojos:[[x,y] en píxeles], cambia:[parches de lugar-ID-cambia.png]}.
const TERROR=(()=>{
 const SITIOS={
  silbon:{ojo:'#f0d078',entra:'3:El último que durmió en este hato dejó la mesa puesta.|0:Óiganlo bien: si el silbido suena fuerte, está lejos. Si suena bajito… está al lado.',
   paz:'1:Don Rufino cuenta los huesos del saco y no le falta ninguno.|0:Los entierran bajo el merecure. El silbido se vuelve viento.',
   susurros:['Tureco… Tureco…','Falta uno','Cuéntelos otra vez','¿Quién apagó la luz?']},
  sayona:{ojo:'#e8b8c8',entra:'3:Alguien tapó todos los espejos de esta casa.|0:Si ven a una señora de espaldas, no le pidan que se voltee.',
   paz:'0:Se quita el velo. Debajo solo había una muchacha cansada.|1:Casilda pide perdón, y los espejos se destapan solos.',
   susurros:['¿Me acompaña?','Está casado, ¿verdad?','No destape ese','Voltéese']},
  llorona:{ojo:'#9fd8e8',entra:'3:El agua se tragó el pueblo hace años. La campana todavía suena.|0:Si llora cerca, no está cerca. Y no respondan si los llama por su nombre.',
   paz:'0:El barquito rojo llega solo hasta la última tabla.|1:Ella lo recoge, lo mira y deja de llorar.',
   susurros:['¿Los ha visto?','Tienen frío','Ay, mis hijos','Aquí abajo']},
  candileja:{ojo:'#ff9a50',entra:'3:Tres marcas iguales en la palma. ¿No pasamos ya por aquí?|0:A la Candileja no se le reza, que se acerca más. Se le dicen groserías. Con respeto.',
   paz:'1:Baja la candela hasta caber en una mano.|0:La abuela solo quería que alguien la llevara al baile.',
   susurros:['Por aquí no era','¿Otra vez ustedes?','Huele a quemado','Siete sillas']},
  jinete:{ojo:'#e84838',entra:'3:Las velas de esta calle se apagan una por una, y no hay brisa.|0:Al que pregunte por una gorra, díganle la verdad: que no la han visto.',
   paz:'0:Se acomoda la gorra, saluda y afloja las riendas.|1:El caballo arranca al paso. Por primera vez no suenan cadenas.',
   susurros:['¿Han visto mi gorra?','Deme fuego','Oiga las cadenas','No mire la fosa']}
 }
 // Lo que la gente del llano y del lago recomienda cargar. Llevarlo le quita fuerza al espanto.
 const CONTRAS={silbon:['un perro',()=>perros.some(p=>p.estado==='sigue'),'ruda'],sayona:['un espejito',()=>false,'espejito'],llorona:['un puño de sal',()=>false,'sal'],candileja:['una campanita',()=>false,'campanita'],jinete:['una vela',()=>false,'vela']}
 const contra=id=>{const c=CONTRAS[id];return c&&(c[1]()||COMERCIO.tener(s,c[2]))?c[0]:null}
 let st=null
 const aca=()=>{const l=plano();return l.terror&&l.tipo==='mitico'?l:null}
 const manso=()=>{const l=aca();return !!l&&s.calmados.includes(l.terror.id)}
 const activo=()=>!!aca()&&!manso()
 const suave=()=>!!s.suave||motion.matches
 function estado(){const l=aca();if(!l){st=null;return null}if(st?.lugar!==l.id)st={lugar:l.id,id:l.terror.id,entro:now(),vistos:new Set(),cambios:new Set(),huellas:[],pasos:0,apaga:-1e9,golpe:-1e9,mirada:-1e9,sombra:null,susurro:null,silba:now()+5200,late:now()+900,radio:suave()?170:122};return st}
 const quien=()=>s.fieras.find(f=>f.espanto)
 const lejos=()=>{const f=quien();return f?Math.hypot(f.x-s.x,f.y-s.y):99}
 // ---- Sonido: nada de música; un zumbido hondo, el corazón y lo que ande suelto.
 let zumbido=null
 function ambiente(){
  const ac=audio.context,suena=ac&&audio.enabled&&activo()&&!cine&&!s.fight&&mode==='world'
  if(!suena){if(zumbido){const z=zumbido;zumbido=null;z.g.gain.setTargetAtTime(.0001,ac.currentTime,.4);for(const o of z.o)o.stop(ac.currentTime+2)}return}
  if(!zumbido){
   const g=ac.createGain(),f=ac.createBiquadFilter(),t=ac.currentTime;f.type='lowpass';f.frequency.value=150;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(suave()?.035:.07,t+4)
   const o=[41,43.4,61.5].map(hz=>{const q=ac.createOscillator();q.type='sawtooth';q.frequency.value=hz;q.connect(f);q.start();return q});f.connect(g);g.connect(audio.master);zumbido={g,o}
  }
 }
 // «Do, re, mi, fa, sol, la, si»: fuerte cuando está lejos y casi nada cuando está encima.
 function silbar(){
  const d=lejos(),v=(suave()?.6:1)*(d<5?.007:d<11?.02:.055),k=1
  ;[523,587,659,698,784,880,988].forEach((hz,i)=>tone(hz*k,hz*k*1.012,.34,'sine',v,i*.27));tone(988,494,1.3,'sine',v*.8,2.1)
 }
 const soplar=v=>{const ac=audio.context;if(!ac||!audio.enabled)return;const n=Math.floor(ac.sampleRate*.9),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n)*(.55+.45*Math.sin(i/ac.sampleRate*34));const q=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();q.buffer=b;f.type='bandpass';f.frequency.value=2300;f.Q.value=1.4;g.gain.value=v;q.connect(f);f.connect(g);g.connect(audio.master);q.start()}
 const golpe=()=>{tone(92,34,.5,'sawtooth',suave()?.09:.3,0,260);tone(58,30,.8,'triangle',suave()?.08:.26,.02);if(!suave())soplar(.09)}
 // ---- Los sustos: cada uno sale una vez por visita.
 const TIPOS={
  apaga(){st.apaga=now();tone(300,60,.35,'triangle',.09,0,700);soplar(.05)},
  silbido:silbar,
  sombra(){st.sombra={at:now()+(suave()?300:0),lado:Math.random()<.5?1:-1};tone(70,46,.8,'sine',.12)},
  portazo(){st.golpe=now();golpe()},
  susurro(){const v=SITIOS[st.id].susurros;st.susurro={at:now(),t:v[st.vistos.size%v.length],x:Math.random()<.5?-1:1};soplar(.055)},
  huellas(){const r=rastro.filter((_,i)=>i%6===3).slice(0,9).reverse(),t=now();st.huellas.push(...r.map((q,i)=>({x:q.x+(i%2?5:-5),y:q.y+7,at:t+i*330})));r.forEach((q,i)=>tone(96,52,.12,'triangle',.05,i*.33,300))},
  mirada(){if(suave()){TIPOS.susurro();return}st.mirada=now();golpe()}
 }
 function pisar(x,y){
  if(!activo())return
  estado();const l=aca();st.pasos++
  for(const [i,q] of l.terror.sustos.entries())if(!st.vistos.has(i)&&Math.abs(q.x-x)<=1&&Math.abs(q.y-y)<=1){st.vistos.add(i);TIPOS[q.tipo]?.();break}
  // Nada cambia a la vista: solo lo que quedó fuera de la luz.
  if(st.pasos%8===0){
   const yo=mio(),i=l.terror.cambia.findIndex((c,i)=>!st.cambios.has(i)&&Math.hypot(c.x+c.w/2-yo.x,c.y+c.h/2-yo.y)>st.radio+Math.max(c.w,c.h)/2+20&&(st.visto??=new Set()).has(i))
   if(i>=0){st.cambios.add(i);if(st.cambios.size%3===1)tone(170,120,.45,'triangle',.05,.1,420)}
  }
 }
 function mover(){
  ambiente();if(!activo()||mode!=='world'||cine||s.fight)return
  estado();const t=now(),l=aca(),yo=mio(),d=lejos()
  // Se anota lo que el farol ya alumbró: eso es lo que después puede estar distinto.
  st.visto??=new Set();l.terror.cambia.forEach((c,i)=>{if(!st.visto.has(i)&&Math.hypot(c.x+c.w/2-yo.x,c.y+c.h/2-yo.y)<st.radio+30)st.visto.add(i)})
  if(dialogue||panel())return
  if(t>st.late){const u=Math.min(1,d/16);st.late=t+520+760*u;const v=.05+.1*(1-u);tone(54,36,.13,'sine',v);tone(48,32,.12,'sine',v*.7,.17)}
  if(st.id==='silbon'&&t>st.silba){st.silba=t+13000+Math.random()*9000;silbar()}
 }
 // ---- Dibujo. Primero lo que va en el suelo y entre las figuras; al final, la oscuridad.
 const parches=()=>activo()&&estado()?aca().terror.cambia.filter((_,i)=>st.cambios.has(i)):[]
 function pintarSuelo(){
  if(!activo()||!estado())return
  const t=now();st.huellas=st.huellas.filter(h=>t-h.at<9000)
  for(const h of st.huellas)if(t>h.at){ctx.save();ctx.globalAlpha=.75*Math.min(1,(t-h.at)/120,(9000-t+h.at)/2500);const c=['sayona','llorona'].includes(st.id)?'#8fc0cc':st.id==='candileja'?'#ff8a3c':'#0b0810';oval(ctx,h.x,h.y,4,2,c);box(h.x-3,h.y-4,2,2,c);box(h.x,h.y-5,2,2,c);box(h.x+3,h.y-4,2,2,c);ctx.restore()}
 }
 function pintarSombra(){
  if(!st?.sombra||!activo())return
  const t=now()-st.sombra.at,dura=suave()?2600:1150;if(t<0)return;if(t>dura){st.sombra=null;return}
  const {x,y}=mio(),u=t/dura,im=arte('bicho-'+st.id),X=x+st.sombra.lado*(150-300*u);ctx.save();ctx.globalAlpha=.9*Math.sin(Math.PI*u)
  if(im)spr(ctx,silueta(im,'#06040c'),0,0,128,128,Math.round(X-64),Math.round(y-150),1,st.sombra.lado<0);else oval(ctx,X,y-70,18,40,'#06040c');ctx.restore()
 }
 const temblor=()=>{const e=now()-(st?.golpe??-1e9);return activo()&&!suave()&&e<300?Math.round(5*(1-e/300)*Math.sin(e/14)):0}
 let velo=null
 // A oscuras del todo salvo el círculo del farol, en escalones para que siga siendo píxel.
 function pintarNoche(){
  if(!aca()||FOTO.abierto)return
  const calma=manso();if(!calma)estado()
  const t=now(),yo=posicion(),X=yo.x-cam.x,Y=yo.y-20-cam.y,e=calma?1e9:t-st.apaga,sua=suave()
  const meta=calma?250:e<2400?(sua?74:26):e<3300?(sua?74:26)+((sua?196:156)-(sua?74:26))*(e-2400)/900:sua?196:156+(lejos()<6?-26:0)
  if(!calma)st.radio+=(meta-st.radio)*.16;const vibra=motion.matches?0:Math.sin(t/97)*2+Math.sin(t/41)*1.4,r=Math.round((calma?250:st.radio)+vibra)
  velo??=surface(640,416);const g=velo.getContext('2d');g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,640,416);g.fillStyle=calma?'#0c0a1c':'#04030a';g.globalAlpha=calma?.62:sua?.84:.925;g.fillRect(0,0,640,416)
  g.globalCompositeOperation='destination-out'
  for(const [k,a] of [[1,.22],[.88,.3],[.74,.42],[.58,.6],[.4,.85]]){g.globalAlpha=a;g.beginPath();for(let q=0;q<40;q++){const z=q/40*Math.PI*2,R=r*k;g.lineTo(Math.round((X+Math.cos(z)*R)/2)*2,Math.round((Y+Math.sin(z)*R*.86)/2)*2)}g.fill()}
  ctx.drawImage(velo,0,0)
  // El farol tiñe de ámbar lo que alcanza.
  if(!calma){ctx.save();ctx.globalCompositeOperation='soft-light';ctx.fillStyle='#ffb050';for(const [k,a] of [[.95,.18],[.7,.22],[.42,.26]]){ctx.globalAlpha=a;ctx.beginPath();ctx.ellipse(Math.round(X),Math.round(Y),Math.max(1,r*k),Math.max(1,r*k*.86),0,0,7);ctx.fill()}ctx.restore()}
  if(calma)return
  // Lejanías: lo que tiene luz propia se adivina apenas.
  ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.3+.05*Math.sin(t/300);ctx.translate(-cam.x,-cam.y);capa('luz');ctx.restore()
  const c=SITIOS[st.id].ojo
  aca().terror.ojos.forEach(([x,y],i)=>{
   const d=Math.hypot(x-yo.x,y-yo.y),z=x-cam.x,w=y-cam.y;if(d<r+34||d>400||z<4||z>636||w<4||w>412)return
   const f=(t+i*1931)%7300;if(f>4300||f%1500<110)return
   ctx.save();ctx.globalAlpha=Math.min(1,(d-r-34)/40,f/260,(4300-f)/260)*.9;const u=Math.sign(yo.x-x),v=Math.sign(yo.y-y);for(const k of [-6,4]){box(z+k,w,4,4,c);box(z+k+1+(u>0),w+1+(v>0),2,2,'#04030a')}ctx.restore()
  })
  if(st.susurro){const q=st.susurro,u=(t-q.at)/3000;if(u>1)st.susurro=null;else{ctx.save();ctx.globalAlpha=.7*Math.sin(Math.PI*u);const j=motion.matches?0:Math.round(Math.sin(t/60));pixelText(q.t,Math.max(90,Math.min(550,X+q.x*150))+j,Math.max(60,Y-70-14*u),{align:'center',color:c,escala:narrow()?2.5:2});ctx.restore()}}
  const m=t-st.mirada
  if(m<950){
   const u=Math.sin(Math.PI*Math.min(1,m/950)),h=Math.round(34*Math.min(1,u*1.6));ctx.save();ctx.globalAlpha=Math.min(1,u*1.5)
   for(const k of [-1,1])for(let q=-h;q<=h;q+=2){const an=Math.round(62*Math.sqrt(Math.max(0,1-(q/Math.max(1,h))**2)));box(320+k*96-an,110+q+k*k*Math.round(Math.abs(q)/9),an*2,2,Math.abs(q)<h*.45?c:mezclar(c,'#04030a',.45))}
   for(const k of [-1,1])box(320+k*96-7,110-h*.8,14,h*1.6,'#04030a');ctx.restore()
  }
  // Viñeta: los bordes se cierran cuanto más cerca está.
  const n=lejos();if(n<12){ctx.save();ctx.globalAlpha=(1-n/12)*(sua?.25:.5);for(let i=0;i<7;i++){const k=i*7;box(0,k,640,7,mezclar('#30060c','#04030a',i/7));box(0,409-k,640,7,mezclar('#30060c','#04030a',i/7));ctx.globalAlpha*=.78}ctx.restore()}
 }
 // ---- Entradas y salidas.
 function llegar(){
  const l=aca();if(!l)return
  st=null;estado();const id=l.terror.id;pide('lugar-'+l.id+'-cambia','bicho-'+id,'mini-'+id,'paisaje-terror-'+id,'paisaje-terror-'+id+'-anim')
  if(manso()||s.av['terror-'+id])return
  s.av['terror-'+id]=1;say(SITIOS[id].entra,s.lider,s.heroes[0].n);const c=contra(id);if(c)avisarLuego('Llevan '+c+'. Dicen que eso les quita fuerza a los espantos.')
 }
 // En la plaza el espanto solo se asoma: al acercarse no hay nadie. Queda dicho de dónde sale.
 const guarida=id=>Object.values(LUGARES).find(l=>l.terror?.id===id)
 const puerta=id=>{const g=guarida(id);if(!g)return null;for(const l of Object.values(LUGARES))for(const p of l.puertas)if(p.a===g.id)return {l,p};return null}
 function asomar(id){
  const q=puerta(id);if(!q)return false
  s.av['asoma-'+id]=Math.floor(s.clock/18)+1;golpe();st=null;s.calma=6
  say('3:¿Lo vieron? Estaba ahí mismo. Parado.|0:Dejó algo escrito en la tierra: «'+q.p.rotulo+'».|3:Eso queda por '+q.l.nombre+'. Y solo se encuentra de noche.',s.lider,s.heroes[0].n);avisarLuego('Pista: '+q.p.rotulo+', en '+q.l.nombre+', de noche.');save();return true
 }
 const seAsoma=id=>s.av?.['asoma-'+id]!==Math.floor(s.clock/18)+1
 const despedir=id=>SITIOS[id]&&say(SITIOS[id].paz,s.lider,s.heroes[0].n)
 return {SITIOS,activo,aca,manso,contra,pisar,mover,llegar,asomar,seAsoma,guarida,puerta,despedir,parches,pintarSuelo,pintarSombra,pintarNoche,temblor,silbar,get estado(){return st}}
})()
