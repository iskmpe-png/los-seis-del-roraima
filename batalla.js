'use strict';
// Cómo se ve la pelea: figuras, efectos de cada poder, orden de turnos, fichas del grupo y lo que planean los rivales.
// Se carga después de combate.js. Coordenadas de escena: 640×416, todo sobre una rejilla de 2 píxeles.
const PISO_FICHAS=330
const suave=u=>u*u*(3-2*u)
// La vida que se ve baja poco a poco y espera al golpe.
const vidaVista=new WeakMap()
const vidaQueSeVe=m=>vidaVista.get(m)??m.hp // sin avanzar la barra
function visible(m){
 const t=now(),meta=Math.max(0,Math.min(m.max,hits.reduce((n,h)=>h.m===m&&h.at>t?n+h.dmg:n,m.hp)))
 let v=vidaVista.get(m)??m.hp
 v=motion.matches||Math.abs(meta-v)<1?meta:v+(meta-v)*.14
 vidaVista.set(m,v);return v
}
const marcasDe=m=>{const v=vidaQueSeVe(m)/m.max;return m.hp<=0||v>.7?0:v>.5?1:v>.35?2:v>.2?3:5}
function heridas(m,x0,y0,k,cuadroPose){
 const pone=gente6(m)?DATOS.heridasLucha?.[m.rid||heroe(s.heroes.indexOf(m))]?.lucha:DATOS.heridasBichos?.[especie(m)]?.[sitio(m).lado<0?'bicho':'aliado'],n=marcasDe(m)
 if(!pone||!n||!arte('heridas'))return
 for(const [x,y,c] of pone.slice(0,n)){const sube=[0,1,1,0,0,0][cuadroPose]||0;spr(ctx,ART.heridas,c*16,0,16,16,x0+k*x-16,y0+k*(y+sube)-16,2)}
}
function sudor(m,x,y,alto,t){
 if(m.hp<=0||vidaQueSeVe(m)>m.max*.3||motion.matches)return
 for(let i=0;i<3;i++){const p=(t/900+i/3)%1,l=i%2?-1:1;ctx.save();ctx.globalAlpha=.9*(1-p);box(x+l*(20+14*p),y-alto+18+26*p*p-8*p,4,6,'#a8e4ff');box(x+l*(20+14*p),y-alto+18+26*p*p-8*p,2,2,'#ffffff');ctx.restore()}
}
// Dónde está ahora mismo: quien pega de cerca salta hasta el rival y vuelve.
function donde(m,t=now()){
 const p=sitio(m),d=saltos.get(m)
 if(!d||motion.matches)return p
 const e=t-d.at
 if(e>980||e<0){if(e>980)saltos.delete(m);return p}
 const b=sitio(d.m),lejos=(gente6(m)?104:92)+(d.m.boss?24:0),X=b.x-p.lado*lejos,Y=b.y+2,u=e<200?suave(e/200):e<620?1:1-suave((e-620)/360),salto=e<200?Math.sin(Math.PI*e/200)*26:e>620?Math.sin(Math.PI*(e-620)/360)*18:0
 return {...p,x:Math.round((p.x+(X-p.x)*u)/2)*2,y:Math.round((p.y+(Y-p.y)*u-salto)/2)*2,aire:salto}
}
function combatant(m,t){
 const pose=poseOf(m,t),q=donde(m,t),{x,y,lado}=q,persona=gente6(m),L=persona?112:lado<0?128:96,cae=pose.cae,muere=!m.hp&&(!cae||t>=cae)
 if(muere&&!persona&&t-(cae||0)>CAST*1.2)return
 const im=arte(hojaPelea(m)),grande=im&&!persona?im.height/3:L,tabla=persona?FILA_LUCHA:FILA_BICHO
 let fila=tabla[pose.row][0],col=pose.frame
 if(persona&&muere){fila=3;col=t-(cae||0)<160?0:t-cae<340?4:5}
 else if(persona&&pose.row===0&&m.hp<m.max*.3&&!victory){fila=3;col=2+Math.floor(t/420)%2}
 if(!persona&&grande===128&&!im)fila=0
 const retro=pose.row===2&&t>=pose.since&&!motion.matches?[-10,-14,-6,0,0,0][Math.min(5,Math.floor((t-pose.since)/80))]:0,X=x+lado*retro
 const px=persona?46:grande/2,py=persona?106:grande===96?92:122
 // Los espantos y las criaturas raras traen su propia luz.
 if((m.esp||m.raro)&&m.hp){ctx.save();ctx.globalCompositeOperation='screen';for(let i=9;i;i--)oval(ctx,X,y-86,44+i*8,38+i*7,(m.raro?'#fff0a0':colors[m.t])+'07');ctx.restore()}
 oval(ctx,X,sitio(m).y,persona?36:grande*.42,persona?9:grande*.09,'#140b2670')
 const toca=s.fight?.toca&&quien(s.fight.toca)===m&&!victory
 if(toca&&m.hp&&lado>0&&mode==='fight')anilloTurno(x,y,46,oficioDe(m)?.c||gold,t)
 ctx.save()
 if(muere&&!persona)ctx.globalAlpha=Math.max(0,1-(t-(cae||0))/(CAST*1.2))
 const dx=X-(lado<0&&persona?(112-px)*2:px*2),dy=y-py*2,flip=persona&&lado<0
 const pon=(a,b,c)=>spr(ctx,a,col*(persona?112:grande),fila*(persona?112:grande),persona?112:grande,persona?112:grande,b,c,2,flip)
 if(!im)mancha(ctx,persona?{id:[1,6,2,8,11,4][s.heroes.indexOf(m)]??8}:m,X,y,persona?40:grande*.5)
 else{
  const luna=!m.esp&&!mitica()&&escena().hora==='noche'&&silueta(im)
  if(luna){const claro=tinte;tinte=null;pon(luna,dx+2*lado,dy-2);tinte=claro}
  if(m.raro){const antes=ctx.filter;ctx.filter='hue-rotate('+m.raro+'deg) saturate(1.25)';pon(im,dx,dy);ctx.filter=antes||'none'}else pon(im,dx,dy)
  if(!victory&&!muere&&pose.row===0)heridas(m,flip?dx:dx,dy,2,col)
  if(pose.row===2&&t>=pose.since&&t-pose.since<100&&!motion.matches){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.75;pon(im,dx,dy)}
 }
 ctx.restore()
 if(!victory&&m.hp){aura(m,X,y,q.alto,t);sudor(m,X,y,q.alto,t)}
}
// Anillo de suelo de quien da las órdenes: marcas de petroglifo que giran despacio.
function anilloTurno(x,y,r,color,t){
 aro(x,y,r,color)
 for(let i=0;i<8;i++){const a=i*Math.PI/4+(motion.matches?0:t/1400),X=Math.round((x+(r+8)*Math.cos(a))/2)*2,Y=Math.round((y+(r+8)*.5*Math.sin(a))/2)*2;box(X-2,Y-2,4,4,ink);box(X-1,Y-1,2,2,color)}
}
// Lo que le está pasando a alguien se ve sobre su cuerpo, no solo en la ficha.
function aura(m,x,y,alto,t){
 const e=m.estados||{},T=motion.matches?0:t
 if(e.ardor>0)for(let i=0;i<6;i++){const p=(T/620+i/6)%1,X=x-28+i*11;box(X,y-20-60*p,4,8*(1-p)+2,p<.4?'#ffe08a':'#ff7a3a')}
 if(e.veneno>0)for(let i=0;i<5;i++){const p=(T/1100+i/5)%1;oval(ctx,x-26+i*13+4*Math.sin(p*8),y-16-70*p,4,4,p<.7?'#a6d84ec0':'#a6d84e60')}
 if(e.empapado>0)for(let i=0;i<5;i++){const p=(T/520+i/5)%1;box(x-28+i*14,y-alto*.75+alto*.7*p,2,8,'#8ad8ffcc')}
 if(e.aturdido>0)for(let i=0;i<4;i++){const a=T/260+i*Math.PI/2;box(Math.round(x+28*Math.cos(a))-3,Math.round(y-alto-2+8*Math.sin(a))-3,6,6,ink);box(Math.round(x+28*Math.cos(a))-2,Math.round(y-alto-2+8*Math.sin(a))-2,4,4,'#ffe571')}
 if(e.miedo>0){ctx.save();ctx.globalAlpha=.28+.1*Math.sin(T/160);for(let i=0;i<5;i++)box(x-34+i*15,y-alto+8+6*Math.sin(T/200+i),6,alto-14,'#4a3a7a');ctx.restore()}
 if(e.escudo>0){ctx.save();ctx.globalAlpha=.55+.15*Math.sin(T/300);const w=44,h=alto*.55,c=ESTADOS.escudo.c;for(let i=0;i<18;i++){const a=i*Math.PI/9;box(Math.round((x+w*Math.cos(a))/2)*2-2,Math.round((y-alto*.5+h*Math.sin(a))/2)*2-2,4,4,i%3?c:'#ffffff')}ctx.restore()}
 if(e.guardia>0){const X=x+36,Y=y-alto*.55;for(let i=0;i<12;i++)box(X-10+Math.floor(i/3)*1,Y-18+i*3,16-Math.floor(i/3)*3,3,i%4?'#c9bfa4':'#fff4d6')}
 if(e.animo>0)for(let i=0;i<3;i++){const p=(T/800+i/3)%1;ctx.save();ctx.globalAlpha=1-p;const Y=y-24-70*p,X=x-22+i*22;for(let k=0;k<3;k++)box(X-k*2,Y+k*2,2+k*4,2,'#ffc458');ctx.restore()}
 if(e.regenera>0)for(let i=0;i<3;i++){const p=(T/1000+i/3)%1;ctx.save();ctx.globalAlpha=1-p;const Y=y-20-64*p,X=x-20+i*20;box(X-1,Y-3,2,8,'#8df0b0');box(X-4,Y,8,2,'#8df0b0');ctx.restore()}
 if(e.frenado>0)for(let i=0;i<9;i++)box(x-34+i*8,y-6+3*Math.sin(i*2),6,4,i%2?'#7c8aa0':'#aebccc')
 if(e.reto>0&&(motion.matches||tick(300)%2)){box(x-3,y-alto-30,6,14,'#ff665f');box(x-3,y-alto-12,6,5,'#ff665f')}
}
// ---- Efectos. Cada poder tiene el suyo; duran unos 600 ms y nacen cuando llega el golpe.
const DURA_FX={tajo:380,rayo:460,viento:760,sol:620,humo:820,luz:900,soga:700,copla:900,metralla:420,escudo:620,lluvia:900,farol:620,ola:820,hojas:900,tambor:700,grito:800,raices:720,proyectil:420,propio:1}
const lerp=(a,b,u)=>a+(b-a)*u
function pintaFx(t){
 while(fx.length&&t-fx[0].at>1100)fx.shift()
 for(const f of fx){
  const dura=DURA_FX[f.k]||600,antes=f.k==='proyectil'||f.k==='metralla'||f.k==='farol'?180:0,p=(t-f.at+antes)/(dura+antes)
  if(p<0||p>=1||motion.matches&&f.k!=='luz')continue
  const b=sitio(f.a),a=donde(f.de),c=colors[f.t],y0=b.y-b.alto*.5,x=b.x,y=b.y
  ctx.save();FX[f.k]?.({f,p,a,b,c,x,y,y0,t});ctx.restore()
 }
}
const FX={
 tajo({p,a,c,x,y0,f}){
  // Media luna gruesa que cruza en diagonal, y chispas al final.
  const s1=a.lado,n=22,va=Math.min(1,p*2.4),deja=Math.max(0,p*1.9-.75)
  for(let i=Math.floor(n*deja);i<n*va;i++){const u=i/n,g=-2.2+3.1*u,r=74,w=Math.round(14*Math.sin(Math.PI*u)/2)*2+2,X=x-s1*14+s1*r*Math.cos(g),Y=y0+r*.95*Math.sin(g);box(Math.round(X/2)*2-w/2,Math.round(Y/2)*2-w/2,w,w,u>va-.25?'#ffffff':i%3?cream:c)}
  if(p>.3)for(let i=0;i<10;i++){const u=(p-.3)/.7,g=i*.63,r=20+70*u*seeds[i].v;ctx.globalAlpha=1-u;box(x+r*Math.cos(g),y0+r*.8*Math.sin(g)+18*u*u,4,4,i%2?c:cream)}
 },
 rayo({p,x,y,b,f}){
  if(p<.75){const g=Math.floor(p*9),cielo=-10,pts=[[x+30*(visualSeed(g+f.j*7)-.5),cielo]];for(let i=1;i<9;i++)pts.push([x+(i<8?52:0)*(visualSeed(g*13+i+f.j*31)-.5),cielo+(y-b.alto*.35-cielo)*i/8]);raya(pts,12,'#5b48c8');raya(pts,6,'#ffe571');raya(pts,2,'#ffffff');const h=pts[4];raya([h,[h[0]+34,h[1]+26],[h[0]+26,h[1]+52]],3,'#ffe571')}
  ctx.globalAlpha=1-p;for(let i=0;i<14;i++){const g=i*.45,r=14+90*p*seeds[i].v;box(x+r*Math.cos(g),y-8-40*p*seeds[i].v+r*.25*Math.sin(g),4,4,i%2?'#ffffff':'#ffe571')}
  oval(ctx,x,y,60*p+16,12*p+4,'#ffe57155')
 },
 viento({f,p,c,t}){
  // Una sola espiral recorre a todos: la dibuja el primero.
  if(f.j)return
  const x=lerp(250,640,suave(p)),y=250
  for(let i=0;i<46;i++){const u=i/46,g=u*13+p*16,r=10+88*u;ctx.globalAlpha=(1-u*.6)*Math.min(1,(1-p)*3);const w=u<.4?8:6;box(Math.round((x+r*Math.cos(g))/2)*2,Math.round((y+r*.62*Math.sin(g)-30*u)/2)*2,w,w,i%4?c:'#ffffff')}
  ctx.globalAlpha=1-p;for(let i=0;i<8;i++)leaf((seeds[i].x+p*520)%680,180+seeds[i].y*.35,i+Math.floor(p*8))
 },
 sol({p,x,y,y0,c}){
  const r=Math.round(46*Math.min(1,p*2.2)),q=Math.max(0,p-.45)/.55
  ctx.globalAlpha=1-q
  for(let i=0;i<32;i++){const g=i*Math.PI/16;box(Math.round((x+r*Math.cos(g))/2)*2-3,Math.round((y0+r*Math.sin(g))/2)*2-3,6,6,i%2?'#ffda80':c)}
  oval(ctx,x,y0,8,8,'#ffffff')
  for(let i=0;i<16;i++){const u=q||p*.4,g=i*.4,rr=10+76*u;box(x+rr*Math.cos(g),y0+rr*Math.sin(g)-20*u,i%3?4:6,i%3?10:6,i%2?'#ff8a3a':'#ffe08a')}
  if(p>.3)for(let i=0;i<9;i++){const h=(26+30*seeds[i].v)*(1-q);box(x-40+i*10,y-h,6,h,i%2?'#ff7a3a':'#ffc458');box(x-38+i*10,y-h*.5,2,h*.5,'#fff3b0')}
 },
 humo({p,x,y,c,f}){
  for(let i=0;i<12;i++){const u=Math.min(1,p*1.6),g=i*.9+f.j;ctx.globalAlpha=.55*(1-p);oval(ctx,x+(60*u)*Math.cos(g),y-18-(70+30*seeds[i].v)*u*Math.abs(Math.sin(g*1.7)),14+22*u,9+13*u,i%3?mezclar(c,'#ffffff',.35):mezclar(c,'#2a2146',.35))}
 },
 luz({p,x,y,b}){
  // Columna de luz con motas que suben: curar, animar, levantar.
  const w=Math.round(34*Math.sin(Math.PI*Math.min(1,p*1.25)));ctx.globalCompositeOperation='screen'
  for(let i=0;i<5;i++){ctx.globalAlpha=.16;box(x-w-i*4,0,2*w+i*8,y+4,i%2?'#ffe9a8':'#fff8e0')}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1-p*.6
  for(let i=0;i<14;i++){const u=(p*1.4+seeds[i].v)%1,X=x-34+i*5,Y=y-b.alto*1.1*u;if(i%3)box(X,Y,3,3,'#fff6c8');else{box(X-1,Y-5,4,14,'#fffbe6');box(X-5,Y-1,12,4,'#fffbe6')}}
  oval(ctx,x,y,46*Math.min(1,p*3),10,'#ffe9a866')
 },
 soga({p,a,x,y0,c}){
  const u=Math.min(1,p*2.4),X=lerp(a.x+30,x,u),Y=lerp(a.y-110,y0,u)-60*Math.sin(Math.PI*u),r=p<.45?34:Math.max(20,34-40*(p-.45))
  const pts=[];for(let i=0;i<=12;i++){const k=i/12;pts.push([lerp(a.x+20,X-r,k),lerp(a.y-96,Y,k)+24*Math.sin(Math.PI*k)*(1-u*.7)])}
  ctx.globalAlpha=Math.min(1,(1-p)*4);raya(pts,6,ink);raya(pts,3,'#e2c48a')
  const l=Array.from({length:21},(_,i)=>[X+r*Math.cos(i*Math.PI/10+p*8),Y+r*.42*Math.sin(i*Math.PI/10+p*8)]);raya(l,6,ink);raya(l,3,'#f3dcab')
 },
 copla({p,a,x,y,b,f}){
  ctx.globalAlpha=1-p
  for(let i=0;i<4;i++){const u=(p+i*.22)%1,X=x-26+i*16+8*Math.sin(u*9+f.j),Y=y-b.alto*.5-70*u,c=['#ffda80','#ff9956','#78daff','#b7ed69'][i];box(X-1,Y-15,6,20,ink);box(X,Y-14,3,18,c);box(X+3,Y-14,7,4,c);oval(ctx,X-2,Y+4,7,5,ink);oval(ctx,X-2,Y+4,5,4,c)}
 },
 proyectil({p,a,x,y0,c}){
  const u=Math.min(1,p*1.9),X=lerp(a.x+a.lado*70,x,u),Y=lerp(a.y-a.alto*.62,y0,u)-16*Math.sin(Math.PI*u)
  if(u<1){for(let i=5;i>=0;i--){ctx.globalAlpha=1-i/6;const w=12-i*2;box(Math.round((X-a.lado*i*12)/2)*2-w/2,Math.round(Y/2)*2-w/2,w,w,i?c:'#ffffff')}}
  else{const q=(p-.53)/.47;ctx.globalAlpha=1-q;for(let i=0;i<12;i++){const g=i*.52,r=8+54*q;box(x+r*Math.cos(g),y0+r*Math.sin(g),i%2?4:6,i%2?4:6,i%3?c:'#ffffff')}}
 },
 metralla({f,p,a,x,y0,c}){
  for(let i=0;i<7;i++){const u=Math.min(1,p*1.7-i*.07);if(u<0)continue;const X=lerp(a.x+66,x+18*(visualSeed(i+f.j*9)-.5),u),Y=lerp(a.y-a.alto*.62,y0+70*(visualSeed(i*3+f.j)-.5),u);if(u<1){box(X-10,Y,8,2,'#ffffff88');box(X-3,Y-3,6,6,ink);box(X-2,Y-2,4,4,i%3?'#e8402c':'#1f1520')}else{ctx.globalAlpha=Math.max(0,1-p);box(X+14*(p-.5)*(i-3),Y+30*p*p,4,4,i%2?'#e8402c':c);ctx.globalAlpha=1}}
 },
 farol(o){FX.proyectil({...o,c:'#ffe2a0'});if(o.p>.5){ctx.globalCompositeOperation='screen';ctx.globalAlpha=1-o.p;for(let i=0;i<8;i++){const g=i*Math.PI/4;raya([[o.x+16*Math.cos(g),o.y0+16*Math.sin(g)],[o.x+74*Math.cos(g),o.y0+74*Math.sin(g)]],5,'#ffe9b0')}}},
 escudo({p,x,y,b}){
  const h=b.alto*.55,w=46,n=Math.min(24,Math.floor(p*60));ctx.globalAlpha=p>.7?(1-p)/.3:1
  for(let i=0;i<n;i++){const g=-Math.PI/2+i*Math.PI/12;box(Math.round((x+w*Math.cos(g))/2)*2-4,Math.round((y-b.alto*.5+h*Math.sin(g))/2)*2-4,8,8,i%2?'#9fe8ff':'#ffffff')}
 },
 lluvia({f,p}){
  if(f.j)return
  const e=Math.min(1,p*3);ctx.globalAlpha=Math.min(1,(1-p)*3);for(let i=0;i<9;i++)oval(ctx,380+i*32,92+8*Math.sin(i*2)-40*(1-e),34,18,i%2?'#4a5474':'#5f6c90')
  for(let i=0;i<34;i++){const y=(seeds[i].y+p*900*seeds[i].v)%210+100;box(372+seeds[i].x*.42-(y-100)*.12,y,2,12,'#bfe6ff')}
 },
 ola({f,p,x,y}){
  // La ola es una sola cuando va contra todos.
  if(f.n>1&&f.j)return
  const todos=f.n>1,ini=todos?300:x-120,fin=todos?690:x+80,X=lerp(ini,fin,suave(Math.min(1,p*1.25))),alto=(todos?150:104)*Math.sin(Math.PI*Math.min(1,.18+p)),Y=todos?318:y+6
  ctx.globalAlpha=Math.min(1,(1-p)*3.2)
  for(let i=0;i<34;i++){const u=i/33,h=alto*Math.pow(u,1.6),cx=X-150+150*u;box(Math.round(cx/2)*2,Y-h,6,h,u>.86?'#e8fbff':u>.6?'#58b8dc':'#2f7fb4');if(i%5===2)box(cx,Y-h*.6,6,3,'#a8e4f4')}
  for(let i=0;i<9;i++){const g=-.5-i*.32,r=22+i*3;box(X+r*Math.cos(g)-4,Y-alto+16+r*.8*Math.sin(g),8,8,i%2?'#ffffff':'#bfeefa')}
  for(let i=0;i<14;i++){const u=(p*2+seeds[i].v)%1;box(X-30+seeds[i].x*.12,Y-alto-24*u+50*u*u,4,4,'#e8fbff')}
 },
 hojas({p,x,y,b}){ctx.globalAlpha=Math.min(1,(1-p)*3);for(let i=0;i<14;i++){const g=i*.9+p*9,r=44*(1-p*.4);leaf(x+r*Math.cos(g),y-b.alto*(i/14)+10*Math.sin(g),i+Math.floor(p*10))}FX.luz({p,x,y,b})},
 tambor({f,p,a}){
  if(f.j)return
  const X=a.x+40,Y=a.y-70;for(let k=0;k<4;k++){const u=p*1.5-k*.18;if(u<=0||u>=1)continue;ctx.globalAlpha=1-u;const r=460*u,n=40;for(let i=0;i<n;i++){const g=-1.1+2.2*i/n;box(Math.round((X+r*Math.cos(g))/2)*2-3,Math.round((Y+r*.55*Math.sin(g))/2)*2-3,6,6,k%2?'#ffda80':'#78daff')}}
 },
 grito({p,a}){const X=a.x,Y=a.y-a.alto*.8;for(let k=0;k<4;k++){const u=p*1.5-k*.16;if(u<=0||u>=1)continue;ctx.globalAlpha=1-u;const r=20+190*u;for(let i=0;i<32;i++){const g=i*Math.PI/16;box(Math.round((X+r*Math.cos(g))/2)*2-3,Math.round((Y+r*.6*Math.sin(g))/2)*2-3,6,6,k%2?'#ff665f':'#ffe571')}}},
 raices({p,x,y,f}){
  const sube=Math.min(1,p*3.2),baja=Math.max(0,p*2.4-1.4)
  for(let i=0;i<7;i++){const h=(38+56*visualSeed(i+f.j*5))*suave(sube)*(1-baja),X=x-42+i*14,g=(i-3)*3;for(let k=0;k<h;k+=4){const w=Math.max(4,12-10*k/Math.max(1,h));box(Math.round((X+g*k/h*2-w/2)/2)*2,Math.round((y+4-k)/2)*2,w,4,k>h-10?'#d8f08a':i%2?'#5f8a3a':'#7a5a34')}}
  ctx.globalAlpha=1-p;for(let i=0;i<10;i++){const u=p*seeds[i].v;box(x-50+i*10+(i-5)*14*u,y-70*u+110*u*u,i%2?6:4,4,i%3?'#8a6a44':'#c9a878')}
 }
}
// ---- Números, gritos y destellos.
function pintaGolpe(im,hit,t){
 const {modo,ms,at,de}=hit.golpe,q=(t-at)/ms,n=Math.floor(q)
 if(q<0||n>7)return
 const k=Math.min(1,q/3),b=sitio(hit.m),x=modo==='vuela'||modo==='suelo'?de.x+(b.x-de.x)*k:b.x,y=modo==='vuela'?de.y+(b.y-de.y)*k:b.y
 spr(ctx,im,n*96,0,96,96,Math.round(x-96),Math.round(y-184),2,de.lado>0)
}
function effects(t){
 let flash=0,color
 while(hits.length&&t-hits[0].at>=950)hits.shift()
 const vistos=new Set()
 for(const h of hits){
  const p=(t-h.at)/CAST,propio=h.golpe&&ART['golpe-'+h.golpe.esp]
  if(propio&&!motion.matches&&!(h.golpe.modo==='suelo'&&vistos.has(h.golpe.at)))pintaGolpe(propio,h,t)
  if(p<0||p>=1||motion.matches||h.cura||!h.dmg)continue
  if((h.strong||h.critical)&&1-4*p>flash){flash=1-4*p;color=colors[h.t]}
  if(!propio&&(h.strong||h.critical)&&ART['efectos-g'])spr(ctx,ART['efectos-g'],Math.floor(p*4)*64,h.t*64,64,64,h.x-64,h.y-64,2)
 }
 if(flash>0){ctx.save();ctx.globalAlpha=.3*flash;box(0,0,640,416,color);ctx.restore()}
 hits.forEach((h,i)=>{
  const p=(t-h.at)/900
  if(p<0||p>=1)return
  let corre=0;for(let j=0;j<i;j++)if(hits[j].m===h.m&&h.at-hits[j].at<260)corre+=30
  const k=h.critical?4:h.strong?3:narrow()?3:2,rebota=motion.matches?0:p<.18?26*Math.sin(p/.18*Math.PI/2):26+18*(p-.18)
  ctx.save();ctx.globalAlpha=Math.min(1,3*(1-p));pixelText(h.text,Math.max(40,Math.min(600,h.x+corre)),Math.max(66,h.y-10-rebota),{color:h.cura?'#8df0b0':!h.dmg?'#bfe9ff':h.critical?gold:cream,escala:k,align:'center',sombra:true});ctx.restore()
 })
}
function pintaGritos(t){
 while(gritos.length&&t-gritos[0].at>1000)gritos.shift()
 const filas=new Map()
 for(const g of gritos){
  const p=(t-g.at)/950;if(p<0||p>=1)continue
  const {x,y,alto}=sitio(g.m),n=filas.get(g.m)||0;filas.set(g.m,n+1)
  const k=narrow()?3:2,w=g.n.length*6*k,X=Math.max(w/2+8,Math.min(632-w/2,x)),Y=Math.max(76,y-alto-(sitio(g.m).lado<0?34:12)-n*12*k-(motion.matches?0:8*p))
  ctx.save();ctx.globalAlpha=Math.min(1,4*(1-p),p*9+.1);box(X-w/2-6,Y-8*k-2,w+12,8*k+8,'#150d26d8');box(X-w/2-6,Y+4,w+12,2,g.c||gold);pixelText(g.n,X,Y,{align:'center',escala:k,color:g.c||cream});ctx.restore()
 }
}
// ---- El aro que mide el golpe: hay que tocar cuando se junta con la marca.
function pintaAro(t){
 if(!timing||t<timing.start||!timing.m)return
 const m=timing.m,{x,y,alto}=sitio(m),Y=y-alto*.5,p=position(),r0=30,r=r0+(1-p/JUSTO)*86,cerca=Math.abs(p-JUSTO)<.13,c=timing.text==='¡Esquive!'?'#9fe8ff':gold
 const circulo=(R,w,col)=>{const n=Math.max(16,Math.round(R/2.2));for(let i=0;i<n;i++){const g=i*2*Math.PI/n;box(Math.round((x+R*Math.cos(g))/2)*2-w/2,Math.round((Y+R*Math.sin(g))/2)*2-w/2,w,w,col)}}
 circulo(r0,10,ink);circulo(r0,6,cerca?'#ffffff':c)
 if(r>2){circulo(r,8,ink);circulo(r,4,cerca?'#ffffff':c)}
 const k=narrow()?3:2;pixelText(timing.text,x,Math.max(72,Y-r0-30),{align:'center',escala:k,color:cerca?'#ffffff':c,sombra:true})
}
// ---- Retratos y piezas de la ficha.
function caraChica(m,x,y,l,t,i=s.heroes.indexOf(m)){
 box(x,y,l,l,'#241a38')
 const yo=m.oficio?heroe(i):m.rid,ficha=yo&&ART['ficha-'+yo]
 ctx.save();ctx.beginPath();ctx.rect(x,y,l,l);ctx.clip();ctx.imageSmoothingEnabled=false
 if(ficha)ctx.drawImage(ficha,((m.rango||m.fase||1)-1)*48,(m.hp<=0?2:m.hp<m.max*.4?1:0)*48,48,48,x,y,l,l)
 else if(yo&&ART[hojaPelea(m)]&&puntoDe(m,'cabeza')){const [a,b]=puntoDe(m,'cabeza'),z=l>30?1:1.5;ctx.drawImage(ART[hojaPelea(m)],Math.max(0,Math.round(a-l/z/2)),Math.max(0,Math.round(b-l/z*.52)),Math.round(l/z),Math.round(l/z),x,y,l,l)}
 else if(yo&&ART['cara-'+yo])ctx.drawImage(ART['cara-'+yo],expression(m,t)*96+20,12,56,56,x,y,l,l)
 else if(!yo){
  const e=especie(m),mini=ART['mini-'+e],im=ART['bicho-'+e]
  if(mini)ctx.drawImage(mini,0,0,32,32,x+l/2-(l>30?32:16),y+l/2-(l>30?34:18),l>30?64:32,l>30?64:32)
  else if(im){const L=im.height/3;ctx.drawImage(im,L*.12,L*.2,L*.6,L*.6,x,y,l,l)}
  else if(ART.iconos)ctx.drawImage(ART.iconos,m.t*16,0,16,16,x+l/2-8,y+l/2-8,16,16)
 }
 if(m.hp<=0){ctx.globalAlpha=.6;box(x,y,l,l,'#120b1f')}
 ctx.restore()
}
// Señales de estado: siete por siete, dos tonos.
const SENAS={ardor:'...x....xx...xxx..xx.xx.x...x.x...x..xxx.',veneno:'...x.....x....xxx..xxxxx.xxxxx.xxxxx..xxx.',empapado:'..x......x..x.xxx..xx.xxxxx.xx.xx..xx......',aturdido:'x..x..x.x.x.x...x...xxx.xxx..x...x.x.x.x..x',miedo:'.xxxxx.xx.x.xxxxxxxxx...xxx.x.xx.xxxxx.x.xx',frenado:'xxxxxxx.x...x...x.x.....x.....x.x...x...x.xxxxxxx',debil:'...x......x......x...x.x.x..xxx....x.......',animo:'...x.....xxx...x.x.x.x..x..x...x......x...',guardia:'xxxxxxxx.....xx..x..xx..x..x.x...x..x.x....x...',escudo:'..xxx...x...x.x..x..xx.xxx.xx..x..x.x...x...xxx..',regenera:'..xxx....xxx..xxxxxxxxxxxxxxxxxxxxx..xxx....xxx..',reto:'..xxx....xxx....xxx.....x......x.............x...',firme:'x.....xxx...xx.xx.xx...xxx.....x....xxxxx.xxxxxxx',inmune:''}
function sena(k,x,y,g=1){
 const f=SENAS[k]||'';box(x,y,9*g,9*g,ink);box(x+g,y+g,7*g,7*g,'#2b2146')
 for(let i=0;i<49;i++)if(f[i]==='x')box(x+g+i%7*g,y+g+Math.floor(i/7)*g,g,g,ESTADOS[k].c)
}
const estadosDe=m=>Object.keys(m.estados||{}).filter(k=>ESTADOS[k]&&m.estados[k]>0)
function barraVida(x,y,w,h,m){
 const v=visible(m),lleno=Math.max(v>0?2:0,Math.round((w-4)*v/m.max/2)*2)
 box(x,y,w,h,'#0e0918');box(x+2,y+2,w-4,h-4,'#3a2338');box(x+2,y+2,lleno,h-4,hpColor({hp:v,max:m.max}));box(x+2,y+2,lleno,2,'#ffffff50')
 if(m.estados?.escudo>0)box(x+2,y+h-4,Math.min(w-4,Math.round((w-4)*m.estados.escudo/m.max)),2,'#9fe8ff')
}
// Fichas del grupo: retrato, nombre de guerra, vida y recurso. Cuatro en dos filas.
function plazaFicha(i){const ancho=narrow()?314:188;return {x:6+(i%2)*(ancho+4),y:PISO_FICHAS+4+Math.floor(i/2)*42,w:ancho,h:39}}
function fichas(t){
 const g=allies(),grande=narrow(),y0=PISO_FICHAS
 for(let i=0;i<86;i+=2)box(0,y0+i,640,2,i<4?'#0e0918':mezclar('#1d1433','#120b22',i/86))
 box(0,y0+2,640,2,'#e8c06a')
 g.forEach((m,i)=>{
  const {x,y,w,h}=plazaFicha(i),toca=s.fight?.toca&&quien(s.fight.toca)===m&&!victory,o=oficioDe(m),c=o?.c||colors[m.t],golpeado=hits.some(q=>q.m===m&&!q.cura&&q.dmg&&t>=q.at&&t-q.at<180)&&!motion.matches,X=x+(golpeado?(tick(40)%2?2:-2):0)
  for(let k=0;k<h;k+=2)box(X+(h-k)/6,y+k,w-h/6,2,toca?mezclar(c,'#1d1433',.62):'#2c2146');box(X+h/6,y,w-h/6,2,toca?c:'#5a4676');box(X,y+h-1,w-h/6,2,toca?c:'#44345e')
  if(toca)for(let k=0;k<5;k++)box(X+w+2-k*2,y+h/2-6+k,2,12-k*2,c)
  caraChica(m,X+5,y+2,35,t);box(X+4,y+1,37,2,ink)
  const n=guerra(m),k=grande?2.5:2,tx=X+46;pixelText(n.slice(0,grande?13:10),tx,y+(grande?21:19),{color:m.hp?toca?'#ffffff':cream:'#8d7f9c',escala:k})
  const bw=grande?w-58:w-56,by=y+(grande?23:22);barraVida(tx,by,bw,8,m)
  const cifra=String(Math.round(visible(m)));pixelText(cifra,X+w-(grande?14:8),y+(grande?21:19),{align:'right',color:'#e6d6f0',escala:k})
  if(o)for(let q=0;q<m.brioMax;q++){const lw=Math.floor(bw/m.brioMax);box(tx+q*lw,by+9,lw-1,6,'#0e0918');box(tx+q*lw+1,by+10,lw-3,4,q<m.brio?c:'#41335c')}
  else pixelText('Nv. '+m.lv,tx,by+18,{escala:1,color:'#b9a9c9'})
  estadosDe(m).slice(0,4).forEach((e,q)=>sena(e,X+5+q*9,y+h-10,1))
 })
}
// Al otro lado, los rivales: vida, a qué elemento son débiles y qué planean hacer y a quién.
function rivales(t){
 if(!s.fight||narrow())return
 const l=live(s.fight.foes),foco=objetivo(),h=l.length>2?27:l.length>1?40:40
 l.slice(0,3).forEach((m,i)=>{
  const x=404,y=PISO_FICHAS+4+i*(h+(l.length>2?0:3)),w=230,es=m===foco,c=es?'#ff8468':'#7a3f4c'
  for(let k=0;k<h-2;k+=2)box(x+k/6,y+k,w-h/6,2,es?'#4a2638':'#2f1c33')
  box(x,y,w-h/6,2,c);box(x+h/6,y+h-3,w-h/6,2,es?c:'#4a2a3c')
  if(es)for(let k=0;k<5;k++)box(x-8+k*2,y+h/2-6+k,2,12-k*2,c)
  const L=h>30?32:22;caraChica(m,x+w-L-6,y+2,L,t)
  pixelText(m.n.slice(0,11),x+10,y+18,{color:es?'#ffffff':'#e8cfd2'})
  if(ART.iconos)spr(ctx,ART.iconos,m.t*16,0,16,16,x+14+m.n.slice(0,11).length*12,y+5)
  if(h>30)barraVida(x+10,y+24,98,8,m)
  // «Débil a» y el plan, en dibujos: la palabra completa está en el texto de la pelea.
  const px=x+(h>30?116:112),py=h>30?y+19:y+4
  if(ART.iconos){box(px,py,34,18,ink);spr(ctx,ART.iconos,fragil(m)*16,0,16,16,px+16,py+1);for(let k=0;k<4;k++)box(px+4+k,py+6+k*2,8-k*2,2,'#ff8468')}
  if(m.plan&&!tieneEstado(m,'aturdido')){
   const g=golpesRival(m)[m.plan.g],b=quien(m.plan.k),q=px+38;if(!g)return
   box(q,py,34,18,m.plan.furia?'#7a1f2c':ink)
   if(g.a==='todos'){for(let z=0;z<3;z++){box(q+4+z*9,py+4,6,8,colors[g.t]);box(q+6+z*9,py+12,2,3,colors[g.t])}}
   else{for(let z=0;z<4;z++)box(q+2+z,py+5+z*2-(z>1?(z-1)*4-2:0),4,2,colors[g.t]);if(b)caraChica(b,q+15,py+1,16,t)}
  }
 })
}
// Tira de turnos arriba: quién actúa y quién sigue. Los rivales llevan marco rojo.
function pintaOrden(t){
 const grande=narrow(),n=grande?6:8,l=grande?38:28,a=grande?50:38;let x=10
 proximos().slice(0,n).forEach((k,i)=>{
  const m=quien(k),L=i?l:a,mio=k[0]!=='f',c=mio?oficioDe(m)?.c||colors[m.t]:'#e0503e'
  box(x-3,7,L+6,L+6,ink);box(x-2,8,L+4,L+4,i?mezclar(c,'#1d1433',.25):c);caraChica(m,x,10,L,t);if(m.hp<=0)return
  if(!i)for(let q=0;q<5;q++)box(x+L/2-8+q*2,L+16+q,16-q*4,1,c)
  x+=L+(i?8:14)
 })
}
// Sobre cada rival: vida, elemento, lo que sufre y lo que planea hacer.
function placaRival(m,t,foco){
 const p=sitio(m),chico=!narrow(),alto=gente6(m)?p.alto:p.alto*.86,w=m.boss?0:chico?64:96,x=Math.max(56,Math.min(584,p.x)),y=Math.max(84,p.y-alto-20)
 if(!m.boss){
  barraVida(x-w/2,y,w,8,m)
  if(!chico&&ART.iconos)spr(ctx,ART.iconos,m.t*16,0,16,16,x-w/2-19,y-5)
  if(!chico&&(foco||s.fight.foes.length<2))pixelText(m.n,x,y-5,{align:'center',escala:narrow()?2.5:2,color:m.raro?'#fff0a0':'#ffe9dc',sombra:true})
  estadosDe(m).slice(0,5).forEach((e,i)=>sena(e,x-w/2+i*19,y+10,2))
 }
 if(foco&&mode==='fight'){const Y=y-(m.boss?6:chico?14:28)+(motion.matches?0:Math.round(2*Math.sin(t/210))*2);for(let i=0;i<5;i++)box(p.x-12+i*2,Y+i*2,24-i*4,4,ink);for(let i=0;i<4;i++)box(p.x-8+i*2,Y+i*2,16-i*4,2,'#ff8468')}
 // El plan: espada, varias espadas o calavera, y la cara de a quién va.
 if(!chico&&mode==='fight'&&m.plan&&!tieneEstado(m,'aturdido')){
  const g=golpesRival(m)[m.plan.g],b=quien(m.plan.k),X=x+(m.boss?70:w/2+4),Y=m.boss?84:y-8,todos=g.a==='todos';box(X,Y,todos?26:44,24,ink);box(X+1,Y+1,todos?24:42,22,m.plan.furia?'#7a1f2c':'#3a2338')
  const c=colors[g.t];for(let i=0;i<(todos?3:1);i++){const q=X+6+i*6;for(let k=0;k<7;k++)box(q+k*(todos?0:1),Y+5+k*2-(todos?0:0),3,3,c);box(q-2+(todos?1:6),Y+17,7,2,cream)}
  if(!todos&&b)caraChica(b,X+20,Y+2,20,t)
 }
}
function placaJefe(m,t){
 const w=300,x=170,y=84;box(x-4,y-24,w+8,40,'#150d26c8');box(x-4,y-24,w+8,2,colors[m.t]);pixelText(m.n,x+4,y-6,{escala:narrow()?3:2,color:'#ffe9dc'});if(ART.iconos)spr(ctx,ART.iconos,m.t*16,0,16,16,x+w-22,y-21)
 barraVida(x,y,w,12,m);estadosDe(m).slice(0,6).forEach((e,i)=>sena(e,x+i*20,y+18,2))
}
function barraUnion(t){
 const n=Math.min(UNION,s.union),lleno=n>=UNION,x=narrow()?452:270,y=PISO_FICHAS-12,w=11
 pixelText('Juntos',x-6,y+9,{align:'right',escala:narrow()?2:1,color:lleno?gold:'#e6d6f0',sombra:true})
 for(let i=0;i<UNION;i++){const X=x+i*w;for(let k=0;k<4;k++)box(X+3-k,y+k*2,8,2,'#0e0918');for(let k=0;k<3;k++)box(X+3-k,y+1+k*2,6,2,i<n?lleno&&(motion.matches||tick(200)%2)?cream:oficioDe(enGrupo()[Math.floor(i*enGrupo().length/UNION)])?.c||gold:'#3a2c50')}
}
// ---- Primer plano de los grandes poderes y de los petroglifos bien trazados.
const trazos={ // y para la chuleta que se ve al dibujar
 3:[Array.from({length:44},(_,i)=>[50+i*1.05*Math.cos(i*.31),50+i*1.05*Math.sin(i*.31)])],
 4:[[[12,8],[74,8],[26,50],[78,46],[34,96]]],
 0:[Array.from({length:33},(_,i)=>[50+40*Math.cos(i*Math.PI/16),50+40*Math.sin(i*Math.PI/16)]),[[46,50],[54,50]]],
 2:[[[50,4],[50,96]],[[6,42],[94,42]]]
}
function primerPlano(t){
 if(!corte)return
 const p=(t-corte.at)/CUT
 if(p<0)return
 if(p>=1||motion.matches){corte=null;return}
 const m=corte.m,entra=Math.min(1,p*6),sale=Math.max(0,(p-.86)/.14),c=corte.rival?'#ff5a4a':colors[corte.t]||gold,l=corte.rival?-1:1
 box(0,0,640,416,'#0d081aa0')
 // Franja en diagonal que cruza la pantalla.
 for(let y=0;y<200;y+=4){const sx=(y-100)*.9,x0=(l>0?-120:700)+sx,ancho=820*entra*(1-sale);box(l>0?x0:x0-ancho,96+y,ancho,4,y<6||y>192?c:y<100?'#2b2150':'#1f1740')}
 ctx.save();ctx.globalAlpha=.8*(1-sale);for(let i=0;i<14;i++){const X=(i*97+(l>0?1:-1)*t*1.3)%900;box(X<-100?X+900:X-60,104+i*13,120,2,mezclar(c,'#1f1740',.5))}ctx.restore()
 const yo=m.oficio?heroe(s.heroes.indexOf(m)):m.rid,busto=yo&&ART['busto-'+yo],cara=yo&&ART['enfado-'+yo],X=l>0?lerp(-260,24,suave(entra))-500*sale:lerp(700,400,suave(entra))+400*sale
 ctx.save();ctx.beginPath();ctx.rect(0,98,640,196);ctx.clip()
 if(busto)spr(ctx,busto,((m.rango||m.fase||1)-1)*160,0,160,160,X-20,74,2,l<0)
 else if(cara)spr(ctx,cara,0,0,96,96,X,104,2)
 else if(!yo){const im=ART['bicho-'+especie(m)];if(im){const L=im.height/3;spr(ctx,im,L,L,L,L,X-90,20,3)}}
 ctx.restore()
 if(entra<1||sale)return
 const k=narrow()?3:2,tx=l>0?290:36;pixelText(guerra(m),tx,154,{color:cream,escala:k,sombra:true})
 renglones(corte.text,18).forEach((r,i)=>pixelText(r,tx,204+i*42,{color:c,escala:3,sombra:true}))
 if(corte.trazo!==undefined&&trazos[corte.t]){const q=Math.min(1,(p-.16)/.42);for(const [col,w] of [[ink,14],[c,10],['#fffbe6',2]])for(const r of trazos[corte.t])raya(r.slice(0,Math.max(2,Math.ceil(r.length*q))).map(([a,b])=>[530+a*.9,190+b*.9]),w,col)}
}
function pintaTrio(t){
 if(!trio)return
 const e=t-trio.at
 if(e<0)return
 if(e>TRIO+350||motion.matches){trio=null;return}
 const im=ART['golpe-trio']
 ctx.save();ctx.globalAlpha=.55*Math.min(1,e/200,Math.max(0,(TRIO+350-e)/300));box(0,0,640,416,'#0d081a');ctx.restore()
 const b=trio.blancos,cx=b.reduce((n,m)=>n+sitio(m).x,0)/b.length,cy=b.reduce((n,m)=>n+sitio(m).y,0)/b.length-70
 trio.grupo.forEach((h,i)=>{
  const o=sitio(h),q=Math.max(0,Math.min(1,(e-120-i*90)/900)),c=oficioDe(h).c
  if(q<=0)return
  for(let k=0;k<12;k++){
   const u=Math.max(0,q-k*.03),v=suave(u),g=u*9+i*2.09,r=46*Math.sin(Math.PI*u),X=o.x+(cx-o.x)*v+r*Math.cos(g),Y=o.y-90+(cy-o.y+90)*v+r*.7*Math.sin(g)
   if(u>0&&u<1){ctx.save();ctx.globalAlpha=1-k/12;const w=10-Math.floor(k/2);box(Math.round((X-w/2)/2)*2,Math.round((Y-w/2)/2)*2,w,w,k<2?cream:c);ctx.restore()}
  }
 })
 const n=Math.floor((e-900)/115)
 if(im&&n>=0&&n<8)spr(ctx,im,n*160,0,160,160,Math.round(cx-160),Math.round(cy-200),2)
 if(e<1000){const k=narrow()?4:3,x=Math.round(-300+620*Math.min(1,e/240));box(0,70,640,16+k*12,'#150d26d8');box(0,70,640,2,gold);box(0,84+k*12,640,2,gold);pixelText('¡Todos juntos!',x,78+k*11,{align:'center',escala:k,color:gold,sombra:true})}
}
function announce(t){
 if(!arrival)return
 const age=t-arrival.at
 if(age>=1350){arrival=null;return}
 const x=motion.matches?0:Math.round(640*(Math.max(0,(age-1130)/220)-Math.max(0,1-age/300))),k=arrival.title.length>24?2:3
 for(let i=0;i<56;i+=2)box(x+(28-i)*.6-20,60+i,680,2,i<3||i>52?gold:'#22182ef0')
 pixelText(arrival.title,x+320,86+k*6,{color:gold,escala:k,align:'center',sombra:true})
}
// Entrada de cine: barras negras, silueta que se enciende y el nombre en grande.
function pintaEntrada(t){
 if(!entrada)return
 const e=t-entrada.at,quieto=motion.matches,m=entrada.m
 if(e>=(quieto?1800:ENTRADA)){entrada=null;return}
 const im=ART['bicho-'+especie(m)],L=im?im.height/3:128,z=3,c=colors[m.t],sale=Math.max(0,(e-ENTRADA+380)/380),entra=quieto?1:Math.min(1,e/320),luzYa=quieto||e>1150
 ctx.save();ctx.globalAlpha=entra*(1-sale)
 box(0,0,640,416,'#0b0716d9')
 for(let i=0;i<9;i++){const x=((i*97+(quieto?0:e*.09))%860)-160;ctx.globalAlpha=entra*(1-sale)*(luzYa?.2:.09);for(let y=0;y<416;y+=8)box(Math.round(x+y*.45),y,26,8,c)}
 ctx.globalAlpha=1-sale
 const x=quieto?428:Math.round(428+230*(1-Math.min(1,e/900))**2),y=398,cua=quieto?0:e>1500&&e<2100?Math.min(3,Math.floor((e-1500)/150)):Math.floor(t/210)%4,fila=!quieto&&e>1500&&e<2100?1:0,pon=(q,a,b)=>q&&spr(ctx,q,cua*L,fila*L,L,L,x-L*z/2+a,y-(L-4)*z+b,z)
 if(luzYa){halo(x,y-150,9,.8);pon(silueta(im,c),-4,-3);if(im)pon(im,0,0);else mancha(ctx,m,x,y,120)}
 else{pon(silueta(im,c),-4,-3);pon(silueta(im,'#120a22'),0,0)}
 if(!quieto&&e>1150&&e<1330){ctx.globalAlpha=1-(e-1150)/180;box(0,0,640,416,'#ffffff')}
 ctx.globalAlpha=1-sale
 if(!entrada.sono&&luzYa){entrada.sono=true;sound('hit',m.t);sound('loss')}
 if(luzYa){
  const n=quieto?m.n.length:Math.floor((e-1250)/55),g=Math.max(4,Math.min(6,Math.floor(520/(6*m.n.length)))),b=quieto?1:Math.min(1,(e-1150)/220)
  box(0,286,Math.round(640*b),84,'#150d26ee');box(0,286,Math.round(640*b),3,c);box(0,367,Math.round(640*b),3,c)
  if(b===1){if(ART.iconos)spr(ctx,ART.iconos,m.t*16,0,16,16,26,294,1.5);pixelText(epitetos[entrada.quien]||types[m.t],58,314,{color:c,sombra:true});if(n>0)pixelText(m.n.slice(0,n),26,358,{escala:g>5?4.5:4,color:cream,sombra:true})}
 }
 const h=Math.round(46*entra*(1-sale));box(0,0,640,h,'#05030a');box(0,416-h,640,h,'#05030a')
 ctx.restore()
}
// Chuleta de los petroglifos mientras se dibuja sobre la escena.
function chuleta(){
 elements.forEach((t,i)=>{
  const x=12+i*70,y=12;ctx.save();ctx.globalAlpha=.86;box(x,y,62,62,'#1a1230');box(x,y,62,2,colors[t]);ctx.restore()
  for(const r of trazos[t])raya(r.map(([a,b])=>[x+11+a*.4,y+10+b*.4]),4,colors[t])
 })
}
function battle(){
 const t=now(),fight=s.fight||victory.fight
 ctx.save()
 if(!motion.matches&&hits.some(h=>h.strong&&t>=h.at&&t-h.at<170))ctx.translate(tick(28)%2?4:-4,tick(40)%2?2:-2)
 if(!fondo()){box(0,0,640,416,night()?'#503d63':'#ffb76a');oval(ctx,510,96,48,48,'#fff1c0');box(0,212,640,204,'#c98a50')}
 const sitioMito=mitica()&&LUGARES[escena().lugar].fondo
 if(!mitica())drawWeather(ctx);else if(sitioMito)niebla(sitioMito,.5)
 const figuras=[...allies(),...fight.foes]
 // Los caídos primero: nadie los tapa con su sombra. El resto, por profundidad; quien salta va delante.
 figuras.map(m=>[(m.hp?0:-900)+sitio(m).y+(saltos.has(m)?400:0),m]).sort((a,b)=>a[0]-b[0]).forEach(([,m])=>m.esp?combatant(m,t):conLuz(()=>combatant(m,t)))
 pintaFx(t)
 if(sitioMito)primerTermino(sitioMito)
 ctx.restore()
 pintaTrio(t);effects(t)
 if(s.fight&&!entrada){
  const foco=objetivo(),jefe=fight.foes.find(m=>m.boss&&m.hp)
  if(mode!=='glyph'){pintaOrden(t);if(jefe)placaJefe(jefe,t)}
  for(const m of live(fight.foes))placaRival(m,t,m===foco)
 }
 pintaGritos(t);if(!victory){fichas(t);if(mode!=='glyph')rivales(t)}
 if(s.fight&&!entrada){if(mode!=='glyph')barraUnion(t);else chuleta();pintaAro(t)}
 primerPlano(t);pintaEntrada(t);announce(t)
 if(victory)drawVictory(t)
}
// ---- Resumen: el grupo celebra a tamaño completo y se cuenta lo ganado.
function drawVictory(t){
 const v=victory,age=t-v.at,g=v.lost?enGrupo():allies()
 if(!motion.matches&&age<CAST)return
 if(!v.celebra){v.celebra=true;if(!v.lost)for(const m of g)if(m.hp>0)animate(m,3,t)}
 const u=motion.matches?1:suave(Math.min(1,(age-CAST)/320))
 ctx.save();ctx.globalAlpha=u;box(0,0,640,416,'#0f0a1ee0');ctx.restore()
 for(let i=0;i<64;i+=2)box(0,34+i,640*u,2,i<4||i>58?(v.lost?'#c8503e':gold):mezclar('#3b2456','#221a42',i/64))
 pixelText(v.lost?'¡Qué golpiza!':'¡Victoria!',320,84,{escala:5,color:v.lost?'#ffb49c':'#fff0bc',align:'center',sombra:true})
 if(u<1)return
 g.forEach((m,i)=>{
  const paso=Math.min(150,560/g.length),x=320+(i-(g.length-1)/2)*paso,y=290,pose=poseOf(m,t),im=arte(m.oficio?'lucha-'+heroe(s.heroes.indexOf(m))+'-'+m.rango:'aliado-'+especie(m)),L=m.oficio?112:96
  oval(ctx,x,y,40,9,'#120a2290')
  if(im)spr(ctx,im,(v.lost?m.oficio?5:0:pose.frame)*L,(m.oficio?v.lost?3:FILA_LUCHA[pose.row][0]:0)*L,L,L,x-(m.oficio?92:96),y-(m.oficio?212:184),2);else mancha(ctx,{id:i},x,y,34)
  pixelText(guerra(m),x,312,{align:'center',color:oficioDe(m)?.c||gold,escala:g.length>3&&guerra(m).length>9?1:2,sombra:true})
  const sube=v.niveles.find(q=>q.n===guerra(m)),falta=m.oficio?faltaPara(m):3
  box(x-46,318,92,8,'#0e0918');box(x-44,320,Math.round(88*Math.min(1,m.xp/falta)),4,'#92efda');pixelText('Nv. '+m.lv,x-46,338,{escala:narrow()?2:1,color:'#cdbfe0'})
  if(sube&&(motion.matches||tick(260)%3)){const w=66;box(x-w/2,y-196,w,18,'#1b3a30');box(x-w/2,y-180,w,2,'#92efda');pixelText('¡Sube!',x,y-181,{align:'center',color:'#92efda'})}
 })
 const bot=v.botin.map(([id,n])=>n+' de '+COMERCIO.OBJETOS[id].n.toLowerCase()).join(', '),k=narrow()?2.5:2
 pixelText(v.practica?(v.lost?'El muñeco sigue de pie, y ustedes también.':'El muñeco pide un descanso.'):v.lost?'Los atienden en el hospital más cercano.':'+'+v.xp+' experiencia · +'+v.cacao+' cacaos',320,362,{align:'center',escala:k})
 pixelText(v.practica?(v.lost?'En la escuela perder no cuesta nada.':'Practicar no suma ni resta nada.'):v.lost?'No se pierde nada de lo ganado.':v.caught.length?'Se une: '+v.caught.join(', '):v.alma?espantos[v.alma][0]+' descansa en paz.':v.jefe?'¡El guardián les abre paso!':bot?'Dejan '+bot+'.':'¡El camino sigue!',320,386,{align:'center',color:'#92efda',escala:k})
}
// ---- Órdenes. Botones de verdad sobre la escena: valen con ratón, dedo, teclado y lector de pantalla.
function ordenBoton(texto,detalle,fn,apagado=false,{t,c,clase='',ico}={}){
 const b=button('',fn,apagado),n=document.createElement('b');n.textContent=texto
 if(ico)b.append(icono6(ico));else if(t!=null)b.append(icon(t));b.append(n)
 if(detalle){const d=document.createElement('small');d.textContent=detalle;b.append(d)}
 if(c)b.style.setProperty?.('--tono',c);b.className='orden '+clase
 return b
}
function ordenes(){
 const f=s.fight,a=actor(),foco=objetivo()
 if(!a)return
 if(carta==='poderes'){
  for(const h of opcionesDe(a)){
   const b=ordenBoton(h.n,a.oficio?h.c+' '+oficioDe(a).recurso:h.respiro?a.descansa?'descansa '+a.descansa:'a todos':types[h.t],()=>ordenar(h),!alcanza(a,h),{t:h.t,c:h.t!=null?colors[h.t]:oficioDe(a)?.c});b.title=h.dice||'';b.onmouseenter=b.onfocus=()=>{el('msg').textContent=h.n+': '+(h.dice||types[h.t])}
  }
  if(a.oficio==='lider')ordenBoton('Trazar','más fuerte',()=>menu('glyph'),!a.oficio||a.brio<3,{clase:'trazar'})
  ordenBoton('Volver','',()=>{carta='raiz';sync()},false,{clase:'volver'});return
 }
 if(carta==='aliado'){
  for(const m of live(allies()))ordenBoton(guerra(m),m.hp+'/'+m.max,()=>{const h=porElegir;porElegir=null;ordenar(h,m)},false,{c:oficioDe(m)?.c||colors[m.t]})
  ordenBoton('Volver','',()=>{carta='poderes';porElegir=null;sync()},false,{clase:'volver'});return
 }
 ordenBoton('Golpe',a.oficio?'+2 '+oficioDe(a).recurso:types[a.t],()=>ordenar(a.oficio?BASICO(a):golpesDe(a)[0]),false,{clase:'golpe',ico:17})
 ordenBoton(a.oficio?'Poderes':'Maña',a.oficio?a.brio+' de '+oficioDe(a).recurso:golpesDe(a)[1].n,()=>{if(a.oficio){carta='poderes';sync()}else ordenar(golpesDe(a)[1])},!a.oficio&&!alcanza(a,golpesDe(a)[1]),{c:oficioDe(a)?.c||colors[a.t],ico:18})
 ordenBoton('Guardia',a.oficio?'+3 '+oficioDe(a).recurso:'mitad de daño',guardar,false,{ico:19})
 ordenBoton('Mochila','',mochila,false,{ico:20})
 if(s.union>=UNION)ordenBoton('¡Juntos!','todo el grupo',atacarJuntos,!listosJuntos(),{clase:'juntos',ico:23})
 ordenBoton(soloSeis()?'Calmar':'Lazo',enlazable()?chance()+' %':'no se puede',()=>capture(),!enlazable(),{ico:soloSeis()?24:21})
 const fija=f.reto||f.zamuros||foco?.boss;ordenBoton('Huir',fija?'no se puede':'',huir,!!fija,{ico:22})
}
// ---- Entrada a la pelea: cada región barre la pantalla con algo suyo.
const CORTINAS={
 llanos:(x,y,i,t)=>{const v=Math.floor(t/90+i)%2;box(x,y,16,4,'#fffaf0');box(x-6,y-(v?8:-2),10,4,'#ffffff');box(x+10,y-(v?8:-2),10,4,'#ffffff');box(x+16,y,8,2,'#ffb13d')},
 costa:(x,y)=>{box(x-20,y,40,8,'#e8fbff');box(x-14,y+8,40,8,'#8fe0ee');box(x-8,y+16,34,6,'#3fa6c8')},
 andes:(x,y,i)=>{oval(ctx,x,y,34,14,i%2?'#f0eefa':'#cfd0e6')},
 coro:(x,y,i)=>{box(x-24,y,48,4,'#f0cf92');box(x-10,y+6,30,3,'#d9a862');box(x+10,y-6,14,3,'#fff0c8')},
 lago:(x,y)=>{raya([[x,y-20],[x-12,y],[x+4,y],[x-10,y+24]],6,'#ffe571',2)},
 selva:(x,y,i,t)=>{for(let k=0;k<4;k++)leaf(x+k*9-14,y+(k%2)*10,i+k+Math.floor(t/90));oval(ctx,x,y+6,16,6,i%2?'#3f7a3c':'#6aa348')},
 caracas:(x,y,i,t)=>{const v=Math.floor(t/80+i)%2,c=['#e8402c','#2f7fd0','#ffc52e'][i%3];box(x,y,18,6,c);box(x+4,y-(v?12:-6),10,12,mezclar(c,'#ffd040',.3));box(x-14,y+2,14,3,c);box(x+18,y+1,4,4,ink)},
 gransabana:(x,y,i)=>{box(x-18,y-10,36,30,i%2?'#8a5a4a':'#6f4640');box(x-18,y-14,36,5,'#7fae5a')},
 mito:(x,y,i,t)=>{for(let k=0;k<14;k++){const g=k*.55+t/200;box(x+k*2*Math.cos(g)-2,y+k*2*Math.sin(g)-2,4,4,k%3?'#ffda80':'#fffbe6')}}
}
const cortinaDe=()=>{const l=LUGARES[s.fight?.lugar||s.lugar],p=l.tipo==='mitico'?'mito':LUGARES[aqui()]?.paisaje||'llanos';return CORTINAS[p]?p:{lago:'lago',maracaibo:'lago',amazonas:'selva',delta:'selva',ciudad:'caracas',avila:'caracas',valencia:'llanos',lara:'coro',porlamar:'costa',margarita:'costa'}[p]||'llanos'}
function cortina(p){
 const k=transition.cortina,dibuja=CORTINAS[k],t=now(),fondo={llanos:'#d9b45a',costa:'#2f7fb4',andes:'#8f9cc0',coro:'#d08c4a',lago:'#251f4e',selva:'#23502f',caracas:'#3f6f5a',gransabana:'#54303a',mito:'#1b1238'}[k],K=previous.width/640||1
 // Borde irregular que avanza de izquierda a derecha y deja ver la pelea por detrás.
 for(let i=0;i<13;i++){
  const o=18*Math.sin(i*1.9)+10*Math.sin(i*4.1),x=Math.round(p*900-160+o),xx=Math.max(0,Math.min(640,x))
  if(xx<640&&x<520)ctx.drawImage(previous,Math.max(0,x+120)*K,i*32*K,Math.max(1,(640-Math.max(0,x+120))*K),32*K,Math.max(0,x+120),i*32,640-Math.max(0,x+120),32)
  if(x+130>0)box(Math.max(0,x),i*32,Math.min(640,x+130)-Math.max(0,x),32,fondo)
  for(let q=0;q<4;q++)dibuja(x+(q%2?126:4)+(q>1?18:0),i*32+8+q*7,i*4+q,t)
 }
}
