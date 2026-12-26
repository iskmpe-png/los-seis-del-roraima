'use strict'
// Fase 08 · Juegos tradicionales de la infancia (propuesta 19). Cada juego lo enseña un niño en la plaza de un pueblo
// donde se juega; se gana, se organiza reto y hay un campeonato entre barrios con calendario, rivales y copa.
// La ere y el escondite se corren DENTRO del mapa; los otros siete se juegan en su patio, cada uno con lo suyo.
const INFANCIA=(()=>{
 const mio=()=>FASE8.de('infancia')
 const lim=(n,a,b)=>Math.max(a,Math.min(b,n))
 const az=(t,n)=>FASE8.azar('infancia:'+t,n)
 const cima=()=>s.vencidos.includes('roraima')

 // ───── Quién juega qué y dónde.
 const JUEGOS={
  papagayo:{n:'Papagayo',lugar:'coro',kid:['jesusito','Jesusito'],cerca:[9,5],
   hola:'0:Aquí en Coro el viento no perdona. Ni pide permiso.|1:El papagayo se gana con la cola y con la mano, no con fuerza.',
   ensena:'0:Primero la cola: corta vuela suelta, larga aguanta el ventarrón.|0:Si afloja, hale. Si sopla parejo, suelte hilo. Si ventea, suelte también.|3:Halar en pleno ventarrón revienta el hilo. Mire el cují antes.'},
  metras:{n:'Metras',lugar:'barquisimeto',kid:['yusmary','Yusmary'],cerca:[-9,6],
   hola:'1:¡Na’guará! ¿Usted sabe jugar metras o viene a regalarlas?|0:Aquí en Lara se juega en tierra, con la troya bien redonda.',
   ensena:'0:La que saque de la troya es suya. Cinco tiros cada quien.|0:El ángulo se busca con las flechas; la fuerza, subiendo o bajando.|1:¡Ah mundo! No tire con rabia: la metra se le va pa’ Carora.'},
  gurrufio:{n:'Gurrufío',lugar:'bocono',kid:['rubencito','Rubencito'],cerca:[-7,5],
   hola:'0:A la orden. ¿Usted sabe hacer zumbar un gurrufío?|1:Es una tapa aplastada y un pabilo, chino. Lo demás es compás.',
   ensena:'0:La cuerda se tuerce y se destuerce sola. Usted no la fuerce.|0:Hale justo cuando está bien torcida, y la tapa coge viento.|1:Si hala a destiempo se frena, mano. Catorce tirones para que zumbe.'},
  trompo:{n:'Trompo',lugar:'valencia',kid:['maikel','Maikel'],cerca:[8,6],
   hola:'1:¡Epa! Este trompo es de guayabo, mi abuelo lo torneó él mismo.|0:¿Quiere quiñarme? Primero aprenda a enrollarlo.',
   ensena:'0:Las primeras vueltas, bien apretadas abajo, en la punta.|0:Las demás como quiera, pero con doce ya no le cabe más guaral.|1:Luego apunte, mida la fuerza y ¡zas! Si le pega al mío, lo quiña.'},
  ere:{n:'La ere',lugar:'barinas',kid:['yefri','Yefri'],cerca:[-8,6],vivo:true,
   hola:'0:Camarita, aquí se juega a la ere y el que se cansa la paga.|1:¡Cuñao, corra, que el llano es grande!',
   ensena:'0:Yo soy la ere. Si lo toco, la lleva usted y tiene que pasarla.|1:El palo de mango es la taima: tres segundos, una sola vez.|3:Cuando se acabe el tiempo, el que sea la ere pierde. ¡Ni modo!'},
  escondite:{n:'El escondite',lugar:'maracaibo',kid:['yulitza','Yulitza'],cerca:[-8,9],vivo:true,
   hola:'1:¡Qué molleja de calor! Pero el escondite no se suspende.|0:Vos contáis, nosotras nos escondemos. Sin trampa, mijo.',
   ensena:'0:Contáis en la base con los ojos tapaos. Después nos buscáis.|0:Si me veis, corré a la base y cantá mi nombre antes de que yo llegue.|3:Si llego primero, me salvo. ¡Y vos quedáis pagando!'},
  semana:{n:'La semana',lugar:'porlamar',kid:['andreina','Andreína'],cerca:[8,6],
   hola:'0:Mijo, la semana se pinta con tiza y se salta con juicio.|1:¡Muchacho ’er cará, no me pise la raya!',
   ensena:'0:Tire el tejo en el día que toca. Si cae en otro, pierde el turno.|0:En casilla sola va un pie; en las dos juntas, los dos pies.|0:La del tejo no se pisa: la salta, o cae en un pie al lado.'},
  sacos:{n:'Carrera de sacos',lugar:'elorza',kid:['jhoan','Jhoan'],cerca:[-6,7],
   hola:'1:¡Cámara! En las fiestas de San José se corre en saco.|0:Aquí no gana el que brinca más, sino el que no se va de boca.',
   ensena:'0:Saltico, salto o zancada: más larga, más se le mueve el cuerpo.|3:En el barrial gasta el doble. Si se cae, pierde el turno.|1:Pare a respirar antes de que el saco lo tumbe, camarita.'},
  chapita:{n:'Chapita',lugar:'caracas',kid:['brayan','Brayan'],cerca:[-6,6],
   hola:'1:¡Chamo, chapita! Con un palo de escoba y tapas de refresco.|0:En el barrio se juega burda, vale. ¿Le entra o le da pena?',
   ensena:'0:Primero batea usted ocho chapitas, después pichea ocho.|0:La chapita cae rara: escoja la altura y dele justo cuando llegue.|1:Pichando, no repita el mismo tiro, que yo me aprendo burda.'}
 }
 const ORDEN=['metras','trompo','semana','sacos','chapita','papagayo','gurrufio','ere','escondite']

 // ───── Campeonato entre barrios.
 const BARRIOS_C=[['Los Seis','usted'],['Los Mamones','Yohandry «el Ojo»'],['El Semeruco','Wilmary'],['La Ceiba','Maikol «Pata Larga»']]
 const FECHAS=5
 const copa=()=>{const q=mio(),c=q.copa;if(!Array.isArray(c.pts)||c.pts.length!==4)c.pts=[0,0,0,0];return c}
 const calendario=(t=copa().temp)=>Array.from({length:FECHAS},(_,i)=>ORDEN[((t-1)*FECHAS+i)%ORDEN.length])
 const rivalDe=i=>1+(i%3)
 const toca=k=>{const c=copa();return calendario()[c.i]===k&&FASE8.jornada()>c.ultima}
 function cierraFecha(gana){
  const c=copa(),r=rivalDe(c.i),otros=[1,2,3].filter(n=>n!==r)
  c.pts[gana?0:r]+=3;c.pts[otros[az('otros:'+c.temp+':'+c.i,2)]]+=3
  c.i++;c.ultima=FASE8.jornada()
  if(c.i<FECHAS)return 'Van '+c.pts[0]+' puntos. La próxima fecha es '+JUEGOS[calendario()[c.i]].n.toLowerCase()+'.'
  const campeon=c.pts.indexOf(Math.max(...c.pts)),nombre=BARRIOS_C[campeon][0]
  c.palmares.push({t:c.temp,c:campeon});c.temp++;c.i=0;c.pts=[0,0,0,0]
  if(campeon===0){COMERCIO.ganar(s,60);return '¡Los Seis campeones! La copa queda en la plaza de Valencia. +60 cacaos.'}
  return 'Campeones: '+nombre+'. La copa queda en Valencia hasta la revancha.'
 }

 // ───── Premios y memoria.
 let p=null
 function terminar(gana,frase){
  const q=mio(),k=p.k
  p.fin={gana,frase}
  if(gana){q.victorias[k]=(q.victorias[k]||0)+1;sound('win')
   if(q.premio[k]!==FASE8.jornada()){q.premio[k]=FASE8.jornada();COMERCIO.ganar(s,15);p.fin.frase+=' +15 cacaos.'}
  }else sound('menu')
  if(p.campeonato){p.fin.frase+=' '+cierraFecha(gana);p.campeonato=false}
  save()
 }

 // ───── Los siete juegos de patio. Cada uno: nuevo, texto, acciones, pinta, tecla.
 const P={}
 // Láminas y piezas de los juegos (arte/f8-infancia-laminas.mjs), siempre a escala 2.
 const SUELTAS='f8-infancia-piezas',lamina=(c,n)=>FASE8.lapiz.lamina(c,'f8-infancia-l-'+n)
 const REC={cuji0:[0,0,64,80],cuji1:[64,0,64,80],cuji2:[128,0,64,80],papagayo:[192,0,48,56],nube0:[240,0,72,28],nube1:[312,0,72,28],punoI:[0,160,40,32],punoD:[40,160,40,32],trompo:[96,160,72,96],saco:[276,160,28,24],chapa0:[304,160,14,10],chapa1:[320,160,14,10],palo:[276,192,60,7],tejo:[276,202,14,10]}
 for(let i=0;i<5;i++)REC['metra'+i]=[i*16,80,14,14]
 for(let i=0;i<6;i++)REC['tapa'+i]=[i*60,96,60,60]
 for(let i=0;i<3;i++){REC['rojo'+i]=[168+i*36,160,36,46];REC['azul'+i]=[168+i*36,206,36,46]}
 // Pieza centrada en (x,y); con giro, da vueltas sobre su centro.
 const suelta=(c,n,x,y,giro=0,k=2)=>{urge(SUELTAS);const im=ART[SUELTAS],[a,b,w,h]=REC[n];if(!im)return;if(!giro){spr(c,im,a,b,w,h,Math.round(x-w*k/2),Math.round(y-h*k/2),k);return}c.save();c.translate(Math.round(x),Math.round(y));c.rotate(giro);spr(c,im,a,b,w,h,-w*k/2,-h*k/2,k);c.restore()}
 const sombrita=(c,x,y,rx,ry=rx*.35)=>oval(c,x,y,rx,ry,'#2a183a55')
 const barra=(c,x,y,w,v,col)=>{const L=FASE8.lapiz;L.caja(c,x-4,y-4,w+8,22,'#21192b');L.caja(c,x-2,y-2,w+4,18,'#6a5a7a');L.caja(c,x,y,w,14,'#2b2036');L.caja(c,x,y,w*lim(v,0,1),14,col);L.caja(c,x,y,w*lim(v,0,1),4,'#ffffff66')}
 const VIENTOS=['Flojo','Parejo','Ventarrón']
 P.papagayo={
  nuevo(p){Object.assign(p,{cola:null,turno:0,T:10,alt:25,hilo:40,ten:0,vientos:Array.from({length:11},(_,i)=>az(p.semilla+':v'+i,3)),msg:'Escoja la cola antes de soltarlo.'})},
  texto:p=>p.cola===null?'Cola corta: sube fácil pero se coletea en el viento fuerte. Larga: pesa, pero aguanta.':p.msg+' Viento ahora: '+VIENTOS[p.vientos[p.turno]]+'. El cují avisa que viene '+VIENTOS[p.vientos[p.turno+1]].toLowerCase()+'. Altura '+p.alt+' (meta 70) · hilo '+p.hilo+' · tirantez '+p.ten+'.',
  acciones(p){
   if(p.cola===null)return ['Corta','Media','Larga'].map((n,i)=>['Cola '+n.toLowerCase(),()=>{p.cola=i;p.msg='Arriba con él.'}])
   return [['Soltar hilo',()=>this.mueve(p,0)],['Templar',()=>this.mueve(p,1)],['Halar',()=>this.mueve(p,2)]]
  },
  mueve(p,a){
   const v=p.vientos[p.turno],c=p.cola-1;let d=0,t=0
   if(v===0){d=[-14,-6,13][a]-c*3;t=[-20,0,10][a]}
   else if(v===1){d=[12,7,2][a]-c;t=[-10,5,25][a]}
   else{d=[9,4,-4][a]+c*2;t=[-25,30,60][a]-c*15}
   if(a===0){if(p.hilo>=100){d=Math.min(d,0);p.msg='Ya no queda hilo en el carrete.'}else p.hilo=lim(p.hilo+(v===2?15:10),0,100)}
   if(a===2)p.hilo=lim(p.hilo-10,0,100)
   p.ten=lim(p.ten+t,0,100);p.alt=lim(p.alt+d,0,100);p.turno++
   p.msg=d>8?'¡Sube bonito!':d>0?'Se sostiene.':'Cabecea y pierde altura.'
   if(p.ten>=100)return terminar(false,'El hilo se reventó con tanta tirantez.')
   if(p.alt<=0)return terminar(false,'El papagayo aterrizó de cabeza en un patio.')
   if(p.turno>=p.T)return terminar(p.alt>=70,p.alt>=70?'Altura '+p.alt+': lo vieron hasta la Vela.':'Altura '+p.alt+': faltó para los 70.')
  },
  pinta(c,p,t){
   const L=FASE8.lapiz,q=motion.matches?0:t,v=p.cola===null?1:p.vientos[Math.min(p.turno,p.T-1)]
   lamina(c,'papagayo')
   for(let i=0;i<4;i++)suelta(c,'nube'+i%2,(q/(46-i*7)+i*210)%820-90,44+i*44)
   const mece=motion.matches?0:Math.sin(t/200)*v*.015;c.save();c.translate(70,344);c.rotate(mece);suelta(c,'cuji'+v,54,-74);c.restore()
   const col=p.cola===null?1:p.cola,x=Math.min(590,160+p.hilo*3.6+Math.round(Math.sin(q/260)*(v+1)*4)),y=306-p.alt*2.4+Math.round(Math.sin(q/170)*(v+1)*3)
   L.figura(c,'f8-infancia-jesusito',150,392,2,false,3)
   let ax=184,ay=330;for(let i=1;i<=40;i++){const u=i/40,bx=184+(x-184)*u,by=330+(y-330)*u+Math.sin(u*3.14)*(100-p.ten)*.5;c.strokeStyle=p.ten>70?'#c8362c':'#fff8ec';c.lineWidth=2;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();ax=bx;ay=by}
   let cx=x,cy=y+46;for(let i=1;i<=4+col*4;i++){const nx=x-i*8+Math.sin(q/130+i*.8)*(4+v*2),ny=y+46+i*9;c.strokeStyle='#4d2d38';c.lineWidth=2;c.beginPath();c.moveTo(cx,cy);c.lineTo(nx,ny);c.stroke();cx=nx;cy=ny;if(i%2){const k=['#e8403c','#ffd23a','#3a86c0','#4aa860'][(i>>1)%4];c.fillStyle='#21192b';c.fillRect(nx-9,ny-5,18,10);c.fillStyle=k;c.fillRect(nx-7,ny-3,6,6);c.fillRect(nx+1,ny-3,6,6)}}
   suelta(c,'papagayo',x,y,.12*Math.sin(q/300)+(v-1)*.1||.001)
   L.letra(c,'Altura '+p.alt,20,30);L.letra(c,'Tirantez '+p.ten,20,52,{color:p.ten>70?'#ff8368':'#fff3d4'})
  }
 }
 // Metras: troya en tierra, choques de verdad. Todo se calcula al tirar; la pantalla solo repite el recorrido.
 const TROYA={x:320,y:200,r:135},SALE={x:320,y:375}
 function rodar(bolas){
  const cuadros=[]
  for(let n=0;n<900;n++){
   let algo=false
   for(const b of bolas){b.x+=b.vx;b.y+=b.vy;b.vx*=.975;b.vy*=.975;if(Math.hypot(b.vx,b.vy)<.12)b.vx=b.vy=0;else algo=true}
   for(let i=0;i<bolas.length;i++)for(let k=0;k<i;k++){
    const a=bolas[i],b=bolas[k],dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy),m=a.r+b.r
    if(d>=m||!d)continue
    const u=dx/d,v=dy/d,ov=(m-d)/2;a.x+=u*ov;a.y+=v*ov;b.x-=u*ov;b.y-=v*ov
    const g=(b.vx-a.vx)*u+(b.vy-a.vy)*v
    if(g>0){a.vx+=u*g;a.vy+=v*g;b.vx-=u*g;b.vy-=v*g}
   }
   if(n%3===0)cuadros.push(bolas.map(b=>[Math.round(b.x),Math.round(b.y)]))
   if(!algo)break
  }
  cuadros.push(bolas.map(b=>[Math.round(b.x),Math.round(b.y)]))
  return cuadros
 }
 P.metras={
  nuevo(p){
   const metras=Array.from({length:7},(_,i)=>({x:320+(i?Math.cos(i*1.047)*46:0)+az(p.semilla+i,11)-5,y:200+(i?Math.sin(i*1.047)*46:0)+az(p.semilla+'y'+i,11)-5,vx:0,vy:0,r:11,c:i%5}))
   Object.assign(p,{metras,ang:0,fuerza:6,tiros:[0,0],tanto:[0,0],replay:null,msg:'Su turno. Apunte a la troya.'})
  },
  texto:p=>p.msg+' Usted '+p.tanto[0]+' · '+BARRIOS_C[rivalDe(copa().i)][0]+' '+p.tanto[1]+'. Tiro '+Math.min(5,p.tiros[0]+1)+' de 5 · ángulo '+p.ang+'° · fuerza '+p.fuerza+' de 10.',
  acciones(p){return [['◀ Izquierda',()=>p.ang=lim(p.ang-4,-40,40)],['Derecha ▶',()=>p.ang=lim(p.ang+4,-40,40)],['Más fuerza',()=>p.fuerza=lim(p.fuerza+1,1,10)],['Menos fuerza',()=>p.fuerza=lim(p.fuerza-1,1,10)],['¡Tirar!',()=>this.tira(p)]]},
  lanza(p,quien,ang,fuerza){
   const a=(ang-90)*Math.PI/180,v=3.2+fuerza*.75,tiro={x:SALE.x,y:SALE.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:12,c:quien?3:2,tiro:true}
   const todas=[...p.metras,tiro],antes=todas.map(b=>b.c),cuadros=rodar(todas)
   const fuera=p.metras.filter(m=>Math.hypot(m.x-TROYA.x,m.y-TROYA.y)>TROYA.r)
   p.metras=p.metras.filter(m=>!fuera.includes(m));p.tanto[quien]+=fuera.length;p.tiros[quien]++
   return {cuadros,colores:antes,n:fuera.length}
  },
  // El rival apunta a la metra que más fácil se sale, con su pulso.
  rival(p){
   const m=[...p.metras].sort((a,b)=>Math.hypot(b.x-320,b.y-200)-Math.hypot(a.x-320,a.y-200))[0]
   const err=[11,7,4][p.nivel],ang=Math.atan2(m.x-SALE.x,SALE.y-m.y)*180/Math.PI+az(p.semilla+'r'+p.tiros[1],err*2+1)-err
   return this.lanza(p,1,lim(ang,-40,40),lim(5+az(p.semilla+'f'+p.tiros[1],4),1,10))
  },
  tira(p){
   const yo=this.lanza(p,0,p.ang,p.fuerza);let todo=yo.cuadros,msg=yo.n?'¡Sacó '+yo.n+'!':'No salió ninguna.'
   let col=yo.colores
   if(p.metras.length&&p.tiros[1]<5){const r=this.rival(p);msg+=r.n?' El rival saca '+r.n+'.':' El rival falla.';p.replay2={cuadros:r.cuadros,colores:r.colores}}else p.replay2=null
   p.replay={cuadros:todo,colores:col,t0:now()};p.msg=msg;sound('menu')
   if(!p.metras.length||p.tiros[0]>=5){const [a,b]=p.tanto;terminar(a>b,a>b?'Ganó la troya '+a+' a '+b+'.':a===b?'Empate '+a+' a '+b+': se queda la casa.':'Perdió '+a+' a '+b+'.')}
  },
  tecla(p,k){
   if(k==='arrowleft')p.ang=lim(p.ang-4,-40,40);else if(k==='arrowright')p.ang=lim(p.ang+4,-40,40)
   else if(k==='arrowup')p.fuerza=lim(p.fuerza+1,1,10);else if(k==='arrowdown')p.fuerza=lim(p.fuerza-1,1,10)
   else if(k===' '||k==='enter'||k==='e')this.tira(p);else return false
   return true
  },
  toca(p,x,y){p.ang=Math.round(lim(Math.atan2(x-SALE.x,SALE.y-Math.min(y,SALE.y-20))*180/Math.PI,-40,40));p.fuerza=Math.round(lim(Math.hypot(x-SALE.x,SALE.y-y)/32,1,10))},
  pinta(c,p,t){
   const L=FASE8.lapiz
   lamina(c,'metras')
   let bolas=p.metras.map(m=>[m.x,m.y,m.c,m.r])
   const re=p.replay
   if(re&&!motion.matches){
    const i=Math.floor((now()-re.t0)/45),n=re.cuadros.length,r2=p.replay2,m=r2?i-n-6:0
    const fr=i<n?re:r2&&m<r2.cuadros.length?{cuadros:r2.cuadros,colores:r2.colores}:null
    if(fr){const f=i<n?fr.cuadros[i]:fr.cuadros[lim(m,0,fr.cuadros.length-1)];bolas=f.map((q,k)=>[q[0],q[1],fr.colores[k],k===f.length-1?12:11])}
   }
   for(const [x,y,col] of bolas){sombrita(c,x+4,y+9,11,5);suelta(c,'metra'+col,x,y)}
   const a=(p.ang-90)*Math.PI/180
   for(let i=2;i<=p.fuerza*2+1;i++){const x=SALE.x+Math.cos(a)*i*11,y=SALE.y+Math.sin(a)*i*11;L.caja(c,x-3,y-3,6,6,'#21192b');L.caja(c,x-2,y-2,4,4,i%2?'#fff8ec':'#ffd23a')}
   sombrita(c,SALE.x+4,SALE.y+9,11,5);suelta(c,'metra2',SALE.x,SALE.y)
   L.figura(c,'f8-infancia-yusmary',560,260,1);L.letra(c,p.tanto[0]+' - '+p.tanto[1],320,34,{tam:26,lado:'center'})
  }
 }
 // Gurrufío: la cuerda se tuerce y destuerce; el tirón solo sirve cuando está bien torcida.
 P.gurrufio={
  nuevo(p){Object.assign(p,{vel:0,tirones:0,max:14,t0:now(),paso:0,calma:p.calma||motion.matches,msg:'Sostenga los dos cabos.'})},
  per:p=>1400-p.vel*6,
  fase(p){return p.calma?(p.paso%4)/4:((now()-p.t0)/this.per(p))%1},
  enPunto(u){return u>=.8||u<.2},
  estado(u){return this.enPunto(u)?'bien torcida, ¡en su punto!':u<.55?'destorciéndose':'torciéndose'},
  texto(p){return p.msg+' Zumbido '+p.vel+' de 100 · tirón '+p.tirones+' de '+p.max+'.'+(p.calma?' La cuerda está '+this.estado(this.fase(p))+'.':' Mire la cuerda y hale cuando se vea bien torcida.')},
  acciones(p){return [['¡Halar!',()=>this.hala(p)],...p.calma?[['Esperar un poco',()=>{p.paso++}]]:[['Jugar con calma',()=>{p.calma=true;p.paso=1}]]]},
  hala(p){
   const u=this.fase(p),d=Math.min(u,1-u),ok=this.enPunto(u)
   const gana=!ok?-12:d<.09?18:13
   p.vel=lim(p.vel+gana,0,100);p.tirones++;p.msg=!ok?'A destiempo: la tapa se frena.':d<.09?'¡Tirón perfecto!':'Buen tirón.';if(ok)sound('menu')
   p.t0=now()-this.per(p)*.5;p.paso=2
   if(p.vel>=100)return terminar(true,'¡Zumba como avispero!')
   if(p.tirones>=p.max)return terminar(false,'Se quedó en '+p.vel+' y se enredó el pabilo.')
  },
  tecla(p,k){if([' ','enter','e'].includes(k))this.hala(p);else if(k==='arrowright'&&p.calma)p.paso++;else return false;return true},
  toca(p){this.hala(p)},
  pinta(c,p,t){
   const L=FASE8.lapiz,u=this.fase(p),tor=(1+Math.cos(u*6.283))/2,gira=motion.matches?0:t/(260-p.vel*2.1)
   lamina(c,'gurrufio')
   const sep=130+tor*100,punto=this.enPunto(u)
   sombrita(c,320,352,110,14)
   for(const d of [-1,1]){
    const x0=320+d*26,hx=320+d*sep,n=44
    // Dos cabos de pabilo trenzados: mientras más torcida la cuerda, más apretadas las vueltas.
    for(const m of [1,-1]){c.lineWidth=5;c.strokeStyle='#4d2d38';for(let pasada=0;pasada<2;pasada++){c.beginPath();for(let i=0;i<=n;i++){const w=i/n,x=x0+(hx-x0)*w,y=200+m*Math.sin(w*(3+tor*22)+gira)*(4+tor*8)*Math.sin(w*3.14+.15);i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();c.lineWidth=2;c.strokeStyle=m>0?'#fff4d8':'#e0c08a'}}
    suelta(c,d<0?'punoI':'punoD',hx+d*30,200)
   }
   if(!motion.matches&&p.vel>30)for(let i=0;i<10;i++){const a=i*.628+t/200,r=70+(t/6+i*40)%(20+p.vel*.4);c.globalAlpha=.7;L.caja(c,320+Math.cos(a)*r-5,200+Math.sin(a)*r*.9,10,3,'#fff8ec');c.globalAlpha=1}
   suelta(c,'tapa'+(((Math.floor(gira*1.9)%6)+6)%6),320,200)
   barra(c,120,374,400,p.vel/100,p.vel>70?'#ff9440':'#ffd23a')
   L.letra(c,this.enPunto(u)?'¡TORCIDA!':'· · ·',320,88,{tam:26,lado:'center',color:punto?'#ffe066':'#fff3d4'})
   L.figura(c,'f8-infancia-rubencito',64,372,2,false,3)
  }
 }
 // Trompo: enrollar bien, apuntar, medir la fuerza y quiñar.
 P.trompo={
  nuevo(p){Object.assign(p,{fase:'enrolla',vueltas:0,aim:0,fuerza:0,t0:now(),calma:p.calma||motion.matches,msg:'Enrolle el guaral desde la punta.',rival:az(p.semilla,101)-50,rgira:[18,23,28][p.nivel]+az(p.semilla+'g',5)})},
  onda:(p,per)=>1-Math.abs(((now()-p.t0)/per)%2-1),
  blanco(p){return p.fase==='apunta'&&!p.calma?Math.round(this.onda(p,1300)*200-100):p.aim},
  potencia(p){return p.fase==='fuerza'&&!p.calma?this.onda(p,1100):p.fuerza},
  texto(p){return p.msg+(p.fase==='enrolla'?' Vueltas: '+p.vueltas+' de 12.':p.fase==='apunta'?' Su punto: '+this.blanco(p)+' · el trompo rival está en '+p.rival+'.':p.fase==='fuerza'?' Fuerza '+Math.round(this.potencia(p)*100)+'%. Lo mejor es cerca de 75%.':'')},
  acciones(p){
   if(p.fase==='enrolla')return [['Vuelta apretada',()=>this.vuelta(p,true)],['Vuelta floja',()=>this.vuelta(p,false)],...p.vueltas>=6?[['¡Ya está! Apuntar',()=>{p.fase='apunta';p.t0=now();p.msg='Busque al rival.'}]]:[]]
   const fija=()=>{if(p.fase==='apunta'){p.aim=this.blanco(p);p.fase='fuerza';p.t0=now();p.msg='Ahora la fuerza.'}else this.lanza(p)}
   return [[p.fase==='apunta'?'Fijar el punto':'¡Lanzar!',fija],...p.calma?(p.fase==='apunta'?[['◀',()=>p.aim=lim(p.aim-10,-100,100)],['▶',()=>p.aim=lim(p.aim+10,-100,100)]]:[['Menos',()=>p.fuerza=lim(p.fuerza-.05,0,1)],['Más',()=>p.fuerza=lim(p.fuerza+.05,0,1)]]):[['Jugar con calma',()=>{p.calma=true}]]]
  },
  vuelta(p,apretada){
   if(!apretada&&p.vueltas<4){p.vueltas=0;p.msg='Se le zafó en la punta. Empiece otra vez, apretado.';return}
   if(p.vueltas>=12){p.msg='Ya no le cabe más guaral.';return}
   p.vueltas++;p.msg=apretada?'Bien ceñida.':'Floja, pero aguanta.';sound('menu')
  },
  lanza(p){
   const f=this.potencia(p),preciso=1-Math.min(1,Math.abs(p.aim-p.rival)/100),giro=Math.round(p.vueltas*2.6*(1-Math.abs(f-.75))*(.6+preciso*.4)),quina=Math.abs(p.aim-p.rival)<=9&&f>.55
   p.fuerza=f;p.fase='gira';p.giro=giro;p.quina=quina;p.t0=now();sound('menu')
   p.msg=quina?'¡Quiñazo! Le sacó una astilla al rival.':'Su trompo bailó '+giro+' segundos; el rival, '+p.rgira+'.'
   terminar(quina||giro>=p.rgira,p.msg)
  },
  tecla(p,k){
   const a=this.acciones(p)
   if([' ','enter','e'].includes(k))a[0][1]()
   else if(p.fase==='enrolla'&&k==='arrowdown')this.vuelta(p,false)
   else if(p.fase==='enrolla'&&k==='arrowright'&&p.vueltas>=6)a[2][1]()
   else if(k==='arrowleft'||k==='arrowright'){const d=k==='arrowleft'?-1:1;if(p.fase==='apunta')p.aim=lim(p.aim+d*10,-100,100);else p.fuerza=lim(p.fuerza+d*.05,0,1)}
   else return false
   return true
  },
  toca(p){if(p.fase!=='enrolla')this.acciones(p)[0][1]()},
  pinta(c,p,t){
   const L=FASE8.lapiz,q=motion.matches?0:t
   lamina(c,'trompo')
   const baila=(n,x,y,gira)=>{const g=gira&&!motion.matches;sombrita(c,x,y+40,24,7);suelta(c,n+(g?Math.floor(t/70)%3:0),x,y,g?Math.sin(t/240)*.09||.001:.5)}
   if(p.fase==='enrolla'){
    L.caja(c,0,0,640,416,'#1a113066')
    c.fillStyle='#fff4d833';c.beginPath();c.arc(320,206,164,0,7);c.fill()
    sombrita(c,320,392,90,14);suelta(c,'trompo',320,216,0,4)
    // El guaral sube desde la punta: cada vuelta ciñe el cono un poco más arriba.
    for(let i=0;i<p.vueltas;i++){const v=1-(i+.6)/20,r=Math.max(.07,1-Math.pow(Math.max(0,(v-.34)/.66),1.25))*132+3,y=64+v*299;for(const [g,k,dy] of [[14,'#4d2d38',0],[9,'#e8cf9c',0],[3,'#fff8ec',-3]]){c.lineWidth=g;c.strokeStyle=k;c.beginPath();c.ellipse(320,y+dy,r,8,0,.12,3.02);c.stroke()}}
    if(p.vueltas){const v=1-(p.vueltas-.4)/20,r=Math.max(.07,1-Math.pow(Math.max(0,(v-.34)/.66),1.25))*132,y=64+v*299;c.lineWidth=5;c.strokeStyle='#4d2d38';c.beginPath();c.moveTo(320+r,y);c.quadraticCurveTo(480,y+40,560,y-60);c.stroke();c.lineWidth=2;c.strokeStyle='#fff4d8';c.stroke()}
    L.letra(c,p.vueltas+' de 12 vueltas',320,38,{tam:22,lado:'center'})
   }else{
    const rx=320+p.rival*1.6,sx=320+this.blanco(p)*1.6
    baila('azul',rx,290,p.fase!=='gira'||p.giro<p.rgira)
    if(p.fase==='gira')baila('rojo',sx+(p.quina?6:0),306,true)
    else{for(const [g,k] of [[7,'#21192b'],[3,'#ffd23a']]){c.lineWidth=g;c.strokeStyle=k;c.beginPath();c.ellipse(sx,326,24,11,0,0,7);c.moveTo(sx-34,326);c.lineTo(sx-14,326);c.moveTo(sx+14,326);c.lineTo(sx+34,326);c.moveTo(sx,308);c.lineTo(sx,318);c.moveTo(sx,334);c.lineTo(sx,344);c.stroke()}suelta(c,'rojo0',150,300,-.35)}
    if(p.quina)for(let i=0;i<12;i++){const a=i*.524,r=34+(i%3)*12;L.caja(c,rx+Math.cos(a)*r-4,296+Math.sin(a)*r*.7-3,8,6,i%2?'#ffd23a':'#fff8ec')}
   }
   const f=this.potencia(p);L.caja(c,592,56,32,228,'#21192b');L.caja(c,594,58,28,224,'#6a5a7a');L.caja(c,598,62,20,216,'#2b2036');L.caja(c,598,278-f*216,20,f*216,Math.abs(f-.75)<.1?'#8cbb45':'#ff9440');L.caja(c,598,278-f*216,6,f*216,'#ffffff55');L.caja(c,590,278-216*.75-2,36,4,'#fff6e8')
   L.figura(c,'f8-infancia-maikel',64,400,2,false,3)
  }
 }
 // La semana: tejo y saltos. Cada fila pide un pie, dos o saltarla.
 const FILAS=[[1],[2],[3,4],[5],[6,7]],DIAS=['','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'],META=4
 P.semana={
  nuevo(p){Object.assign(p,{fase:'tira',dia:1,rdia:0,fila:0,t0:now(),fuerza:1,turno:0,calma:p.calma||motion.matches,msg:'Tire el tejo en el lunes.'})},
  vaEn(p){return p.fase==='tira'&&!p.calma?1+Math.floor((now()-p.t0)/420)%7:p.fuerza},
  pide(p){const f=FILAS[p.fila],con=f.includes(p.dia);return con?f.length===1?2:0:f.length===1?0:1},
  texto(p){return p.msg+' Usted va por el '+DIAS[p.dia].toLowerCase()+'; la rival, '+p.rdia+' de '+META+' días.'+(p.fase==='tira'?' Fuerza para '+DIAS[this.vaEn(p)].toLowerCase()+'.':p.fase==='salta'?' Le toca la fila de '+FILAS[p.fila].map(d=>DIAS[d].toLowerCase()).join(' y ')+(FILAS[p.fila].includes(p.dia)?', donde está el tejo.':'.'):'')},
  acciones(p){
   if(p.fase==='tira')return [['¡Tirar el tejo!',()=>this.tira(p)],...p.calma?[['Menos fuerza',()=>p.fuerza=lim(p.fuerza-1,1,7)],['Más fuerza',()=>p.fuerza=lim(p.fuerza+1,1,7)]]:[['Jugar con calma',()=>{p.calma=true}]]]
   if(p.fase==='salta')return ['Un pie','Dos pies','Saltarla'].map((n,i)=>[n,()=>this.salta(p,i)])
   return [['Agacharse y recoger el tejo',()=>this.recoge(p)],['Seguir saltando',()=>this.fallo(p,'Se le olvidó el tejo y perdió el turno.')]]
  },
  tira(p){const d=this.vaEn(p);if(d!==p.dia)return this.fallo(p,'El tejo cayó en '+DIAS[d].toLowerCase()+'.',d);p.fuerza=d;p.fase='salta';p.fila=0;p.msg='Adentro. Ahora a saltar.';sound('menu')},
  salta(p,i){
   if(i!==this.pide(p))return this.fallo(p,i===0?'Pisó donde no era.':i===1?'Dos pies donde cabe uno.':'Saltó de más y perdió el equilibrio.')
   p.fila++;sound('menu');p.msg='¡Eso!'
   if(p.fila===FILAS.length){p.fase='recoge';p.msg='Al final. De regreso, ¿qué hace al pasar por el tejo?'}
  },
  recoge(p){
   p.msg='Semana limpia del '+DIAS[p.dia].toLowerCase()+'.';sound('win');p.dia++;p.fase='tira';p.t0=now();p.fuerza=1
   if(p.dia>META)return terminar(true,'¡Llegó al jueves antes que Andreína! Ella promete revancha.')
  },
  fallo(p,msg,d){
   p.turno++;const sube=az(p.semilla+'t'+p.turno,[9,7,6][p.nivel]+0)<4?1:0;p.rdia+=sube
   p.msg=msg+(sube?' Andreína hace su día.':' Andreína también falla.');p.fase='tira';p.fila=0;p.t0=now();p.fuerza=1;sound('menu')
   if(p.rdia>=META)return terminar(false,'Andreína cerró el jueves primero.')
  },
  tecla(p,k){
   if(p.fase==='tira'){if([' ','enter','e'].includes(k))this.tira(p);else if(k==='arrowright'||k==='arrowup')p.fuerza=lim(p.fuerza+1,1,7);else if(k==='arrowleft'||k==='arrowdown')p.fuerza=lim(p.fuerza-1,1,7);else return false;return true}
   const i=p.fase==='salta'?{'1':0,'2':1,'3':2,arrowleft:0,arrowright:1,arrowup:2}[k]:[' ','enter','e'].includes(k)?0:undefined
   if(i===undefined)return false
   this.acciones(p)[i][1]();return true
  },
  toca(p){if(p.fase==='tira')this.tira(p)},
  pinta(c,p){
   const L=FASE8.lapiz
   lamina(c,'semana')
   const W=84,H=58,casilla=d=>{const f=FILAS.findIndex(x=>x.includes(d)),r=FILAS[f],x=320-r.length*W/2+r.indexOf(d)*W;return [x,346-f*H-H/2]}
   for(let d=1;d<=7;d++){
    const [x,y]=casilla(d),obj=d===p.dia
    if(obj){c.globalAlpha=motion.matches?.4:.32+.12*Math.sin(now()/260);L.caja(c,x+4,y-H/2+4,W-6,H-6,'#ffd23a');c.globalAlpha=1}
    if(p.fase!=='tira'&&d===p.dia){sombrita(c,x+W-16,y+20,12,4);suelta(c,'tejo',x+W-18,y+13)}
   }
   if(p.fase==='tira'){const [x,y]=casilla(this.vaEn(p));sombrita(c,x+W/2,y+16,14,5);suelta(c,'tejo',x+W/2,y+(motion.matches?6:2-Math.abs(Math.sin(now()/130))*10))}
   const f=p.fase==='salta'?p.fila:p.fase==='recoge'?5:0
   L.figura(c,s.lider,320,p.fase==='tira'?406:346-f*H+22,3)
   L.figura(c,'f8-infancia-andreina',540,346-p.rdia*H+22,1)
   L.letra(c,'Usted '+(p.dia-1)+'  ·  Andreína '+p.rdia,20,30,{tam:18})
  }
 }
 // Carrera de sacos: turnos, equilibrio y barrial.
 const LARGO=30,CHARCOS=[[8,12],[19,23]]
 P.sacos={
  nuevo(p){Object.assign(p,{yo:0,bal:100,riv:[0,0,0],n:0,msg:'Cada quien en su saco. ¡Arrancan!'})},
  barro:x=>CHARCOS.some(([a,b])=>x>=a&&x<b),
  texto(p){return p.msg+' Va en el metro '+p.yo+' de '+LARGO+' · equilibrio '+p.bal+(this.barro(p.yo)?' · ¡está en el barrial!':'')+'.'},
  acciones(p){return [['Saltico (2)',()=>this.salto(p,2,7)],['Salto (3)',()=>this.salto(p,3,17)],['Zancada (5)',()=>this.salto(p,5,40)],['Respirar',()=>this.salto(p,0,-55)]]},
  salto(p,m,coste){
   p.n++;if(coste>0&&this.barro(p.yo))coste*=2
   p.bal=lim(p.bal-coste,0,100)
   if(p.bal<=0){p.bal=60;p.msg='¡Se fue de boca! Se levanta y sigue.';sound('menu')}else{p.yo=Math.min(LARGO,p.yo+m);p.msg=m?'¡Brinco!':'Respira hondo.';sound('menu')}
   p.riv=p.riv.map((r,i)=>{const h=az(p.semilla+':'+i+':'+p.n,20);return Math.min(LARGO,r+(h<6-p.nivel?0:h<14?2:h<18?3:4))})
   const gana=p.riv.findIndex(r=>r>=LARGO)
   if(p.yo>=LARGO)return terminar(true,'¡Primero en la raya, camarita!')
   if(gana>=0)return terminar(false,['Yohandry','Wilmary','Maikol'][gana]+' cruzó primero.')
  },
  tecla(p,k){const i={'1':0,'2':1,'3':2,'4':3,' ':1,enter:1,arrowleft:0,arrowup:1,arrowright:2,arrowdown:3}[k];if(i===undefined)return false;this.acciones(p)[i][1]();return true},
  pinta(c,p){
   const L=FASE8.lapiz
   lamina(c,'sacos')
   ;['llanero','abuela','bodeguera','abuelo','llanera'].forEach((id,i)=>L.figura(c,id,96+i*104,110-(motion.matches?0:Math.max(0,Math.sin(now()/210+i*1.7))*5),0))
   const X=m=>50+m*18
   const corre=(id,m,y)=>{const x=X(m),salto=motion.matches?0:p.n%2*6;L.figura(c,id,x,y-salto,2);suelta(c,'saco',x,y-salto-12);if(p.n&&!motion.matches&&salto)for(const d of [-1,1])oval(c,x+d*26,y+2,7,3,'#f0dcb088')}
   corre('f8-infancia-jhoan',p.riv[0],160);corre('f8-infancia-yulitza',p.riv[1],230);corre('f8-infancia-maikel',p.riv[2],300);corre(s.lider,p.yo,380)
   L.letra(c,'Equilibrio',20,34,{tam:15});barra(c,136,22,200,p.bal/100,p.bal<35?'#e8403c':'#8cbb45')
  }
 }
 // Chapita: ocho batazos con palo de escoba y ocho lanzamientos propios.
 const ALTURAS=['baja','media','alta'],TIROS=['Recta','Flotadora','Caída']
 P.chapita={
  nuevo(p){Object.assign(p,{mitad:'batea',i:0,yo:0,riv:0,alt:1,t0:null,calma:p.calma||motion.matches,paso:0,ant:'',msg:'Brayan pichea. Pida la chapita.'});this.sacar(p)},
  sacar(p){p.bola={alt:az(p.semilla+'b'+p.i,3),tipo:az(p.semilla+'t'+p.i,3),dur:[1500,1700,1400][p.nivel]};p.t0=null;p.paso=0},
  u(p){return p.calma?p.paso/3:p.t0===null?0:(now()-p.t0)/p.bola.dur},
  texto(p){
   if(p.mitad==='pichea')return p.msg+' Usted '+p.yo+' · Brayan '+p.riv+'. Lanzamiento '+(p.i+1)+' de 8.'
   const u=this.u(p)
   return p.msg+' Usted '+p.yo+' · Brayan '+p.riv+'. Chapita '+(p.i+1)+' de 8 · su palo va '+ALTURAS[p.alt]+'.'+(u>0?' La chapita viene '+ALTURAS[p.bola.alt]+(p.calma?u>=1?', ya en el plato.':', todavía lejos.':'.'):'')
  },
  acciones(p){
   if(p.mitad==='pichea')return TIROS.flatMap((n,t)=>ALTURAS.map((a,h)=>[n+' '+a,()=>this.lanza(p,t,h)]))
   const arriba=['Palo arriba',()=>p.alt=lim(p.alt+1,0,2)],abajo=['Palo abajo',()=>p.alt=lim(p.alt-1,0,2)]
   if(!p.calma&&p.t0===null)return [['¡Venga la chapita!',()=>{p.t0=now()}],arriba,abajo,['Jugar con calma',()=>{p.calma=true}]]
   if(p.calma&&p.paso===0)return [['¡Venga la chapita!',()=>{p.paso=1}],arriba,abajo]
   return [['¡Batear!',()=>this.batea(p)],arriba,abajo,...p.calma?[['Dejarla venir',()=>{p.paso++;if(p.paso>4)this.batea(p,true)}]]:[]]
  },
  batea(p,pasa){
   const u=this.u(p),bien=!pasa&&Math.abs(u-1)<(p.calma?.05:.2),alto=p.alt===p.bola.alt
   const pts=bien&&alto?Math.abs(u-1)<.08?2:1:0
   p.yo+=pts;p.msg=pts===2?'¡Jonrón por encima del tanque!':pts?'¡Le dio! Hit al callejón.':bien?'La altura no era.':u<1&&!pasa?'Se adelantó.':'Pasó de largo.';sound(pts?'timbre':'menu');p.i++
   if(p.i>=8){p.mitad='pichea';p.i=0;p.msg+=' Ahora pichea usted.'}else this.sacar(p)
  },
  lanza(p,tipo,alt){
   const clave=tipo+':'+alt,repite=clave===p.ant,adivina=az(p.semilla+'p'+p.i,3)===alt,fuerte=az(p.semilla+'q'+p.i,10)<3+p.nivel
   const hit=repite||adivina&&fuerte||adivina&&tipo===0
   p.riv+=hit?repite?2:1:0;p.ant=clave;p.i++;p.tirado={tipo,alt,hit,t:now()};sound(hit?'timbre':'menu')
   p.msg=repite?'Le repitió el tiro y la reventó.':hit?'Brayan le adivinó la altura.':'¡Abanicó! Buen tiro.'
   if(p.i>=8){const g=p.yo>p.riv;terminar(g,g?'Ganó la chapita '+p.yo+' a '+p.riv+'.':'Brayan gana '+p.riv+' a '+p.yo+'.')}
  },
  tecla(p,k){
   if(p.mitad==='pichea'){const i='123456789'.indexOf(k);if(i<0)return false;this.acciones(p)[i][1]();return true}
   if(k==='arrowup')p.alt=lim(p.alt+1,0,2);else if(k==='arrowdown')p.alt=lim(p.alt-1,0,2)
   else if([' ','enter','e'].includes(k))this.acciones(p)[0][1]();else if(k==='arrowright'&&p.calma)p.paso++;else return false
   return true
  },
  toca(p,x,y){if(p.mitad==='batea')this.acciones(p)[0][1]();else this.lanza(p,lim(Math.floor(x/214),0,2),y<190?2:y<280?1:0)},
  pinta(c,p,t){
   const L=FASE8.lapiz
   lamina(c,'chapita');const batea=p.mitad==='batea'
   L.figura(c,'f8-infancia-brayan',batea?548:92,396,batea?1:2,false,3)
   L.figura(c,s.lider,batea?92:548,396,batea?2:1,false,3)
   const chapa=(x,y,a)=>{sombrita(c,x,392,12,4);suelta(c,'chapa'+(a?1:0),x,y)}
   if(p.mitad==='batea'){
    const hy=[344,306,268][p.alt]
    suelta(c,'palo',176,hy-8,-.2)
    const u=this.u(p)
    if(u>0){const b=p.bola,y0=[344,306,268][b.alt],x=510-(510-190)*Math.min(u,1.25),w=motion.matches?0:b.tipo===1?Math.sin(u*14)*18:b.tipo===2?-Math.sin(Math.min(u,1)*3.14)*60:0;chapa(x,y0+w,Math.floor(t/80)%2)}
    for(let h=0;h<3;h++)L.letra(c,ALTURAS[h],30,[350,312,274][h],{tam:13,color:p.alt===h?'#ffe066':'#c8c0d0'})
   }else{
    for(let h=0;h<3;h++)for(let tp=0;tp<3;tp++){const x=80+tp*170,y=140+(2-h)*60;L.caja(c,x,y,150,50,'#21192b');L.caja(c,x+2,y+2,146,46,'#8a6a9a');L.caja(c,x+4,y+4,142,42,'#3a2850e8');L.letra(c,TIROS[tp]+' '+ALTURAS[h],x+75,y+30,{tam:14,lado:'center'})}
    if(p.tirado){const u=Math.min(1,(now()-p.tirado.t)/700);if(u<1&&!motion.matches)chapa(130+u*380,[344,306,268][p.tirado.alt],1)}
   }
   L.letra(c,p.yo+' - '+p.riv,320,40,{tam:26,lado:'center'})
  }
 }

 // ───── La pantalla común de los juegos de patio.
 const juegaEnMapa=k=>!!JUEGOS[k].vivo
 function jugar(k,{campeonato=false,calma=false}={}){
  if(juegaEnMapa(k))return correr(k,{campeonato,calma})
  p={k,campeonato,calma,semilla:k+':'+FASE8.jornada()+':'+(mio().partidas=(mio().partidas||0)+1),nivel:Math.min(2,(mio().victorias[k]||0)>2?2:(mio().victorias[k]||0)>0?1:0),fin:null}
  P[k].nuevo(p);pinta()
 }
 function actua(f){if(!p)return;if(!p.fin)f();pinta()}
 function salir(){p=null;RONDA.salir()}
 function pinta(){
  if(!p)return
  const g=P[p.k],fin=p.fin
  RONDA.mostrar({titulo:JUEGOS[p.k].n+(p.campeonato?' · campeonato':''),subtitulo:fin?fin.gana?'¡Ganó!':'Esta vez no':JUEGOS[p.k].lugar==='coro'?'En una esquina de Coro':'En la plaza',
   texto:fin?fin.frase:g.texto(p),
   pintar:(c,t)=>{g.pinta(c,p||{k:'',fin:null},t);if(p?.fin){FASE8.lapiz.caja(c,120,170,400,70,'#21192be8');FASE8.lapiz.letra(c,p.fin.gana?'¡GANÓ!':'OTRA VEZ SERÁ',320,215,{tam:34,lado:'center',color:p.fin.gana?'#ffe066':'#ff8368'})}},
   tocar:(x,y)=>actua(()=>g.toca?.(p,x,y)),
   tecla:k=>{if(!p)return false;if(p.fin){if([' ','enter','e'].includes(k)){salir();return true}return false}const r=g.tecla(p,k);if(r)pinta();return r},
   acciones:fin?[['Revancha',()=>jugar(p.k,{calma:p.calma})],['Guardar el patio',salir]]:g.acciones(p).map(([n,f])=>[n,()=>actua(f)]),volver:null})
 }
 // El papagayo también se maneja con flechas.
 P.papagayo.tecla=(p,k)=>{const i={arrowup:0,arrowright:1,arrowdown:2,'1':0,'2':1,'3':2}[k];if(i===undefined)return false;P.papagayo.acciones(p)[i][1]();return true}

 // ───── Juegos dentro del mapa: la ere y el escondite.
 let corr=null
 const lejos=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)
 function libres(o=solidas()){for(const k of corr.kids)o.delete(k.y*1000+k.x);return o}
 const pasable=(x,y,o)=>walkable(x,y,o)&&celda(x,y)!=='d'
 // Primer paso del camino más corto hacia donde se quiere ir.
 function camina(k,meta,o){
  const q=[[k.x,k.y,null]],visto=new Set([k.y*1000+k.x]),ocupa=new Set(corr.kids.filter(z=>z!==k&&!z.oculto).map(z=>z.y*1000+z.x))
  for(let i=0;i<q.length&&i<700;i++){
   const [x,y,ini]=q[i];if(Math.abs(x-meta.x)+Math.abs(y-meta.y)<=1&&ini)return ini
   for(const [dx,dy] of dirs){const u=x+dx,w=y+dy,key=w*1000+u;if(visto.has(key)||!pasable(u,w,o)||ocupa.has(key)||u===s.x&&w===s.y)continue;visto.add(key);q.push([u,w,ini||[dx,dy]])}
  }
  return null
 }
 // Huir: la casilla vecina más lejos de la ere, y que no sea un callejón.
 function huye(k,de,o){
  let mejor=null,nota=-1
  for(const [dx,dy] of dirs){const u=k.x+dx,w=k.y+dy;if(!pasable(u,w,o)||u===s.x&&w===s.y||corr.kids.some(z=>z!==k&&z.x===u&&z.y===w))continue
   const salidas=dirs.filter(([a,b])=>pasable(u+a,w+b,o)).length,n=Math.abs(u-de.x)+Math.abs(w-de.y)+salidas*.4+(az('h'+corr.n+k.i+dx+':'+dy,10)/20)
   if(n>nota){nota=n;mejor=[dx,dy]}}
  return mejor
 }
 function mueve(k,d){if(!d)return;k.a=d[0];k.b=d[1];k.x+=d[0];k.y+=d[1];k.at=now();k.dir=d[0]<0?1:d[0]>0?2:d[1]<0?3:0}
 // Un puñado de casillas caminables alrededor de un punto.
 function alrededor(x,y,desde,hasta){
  const o=solidas(),q=[[x,y,0]],visto=new Set([y*1000+x]),r=[]
  for(let i=0;i<q.length;i++){const [a,b,d]=q[i];if(d>=desde&&d<=hasta)r.push({x:a,y:b,d});if(d>=hasta)continue;for(const [dx,dy] of dirs){const u=a+dx,w=b+dy,k=w*1000+u;if(!visto.has(k)&&pasable(u,w,o)){visto.add(k);q.push([u,w,d+1])}}}
  return r
 }
 const nino=(i,id,nombre,c)=>({i,id,nombre,x:c.x,y:c.y,a:0,b:0,at:0,dir:0,oculto:false,estado:''})
 function correr(k,{campeonato=false,calma=false}={}){
  const lugar=JUEGOS[k].lugar
  if(s.lugar!==lugar){avisar(JUEGOS[k].n+' se juega en '+LUGARES[lugar].nombre+', con '+JUEGOS[k].kid[1]+'.');return false}
  RONDA.abierto()&&RONDA.salir();soltar()
  const base=SITIOS.plan(plano()).get('infancia-'+JUEGOS[k].kid[0])||[s.x,s.y],sitios=alrededor(base[0],base[1],2,6).filter(c=>c.x!==s.x||c.y!==s.y)
  const cual=(i)=>sitios[az(k+FASE8.jornada()+':'+i,sitios.length)]||{x:base[0],y:base[1]}
  corr={juego:k,lugar,prev:null,campeonato,calma:calma||motion.matches,t0:now(),n:0,prox:now()+600,base:{x:base[0],y:base[1]},kids:[],msg:''}
  const quienes=k==='ere'?[['f8-infancia-yefri','Yefri'],['nina','Dayana'],['patineta','Pipe']]:[['f8-infancia-yulitza','Yulitza'],['nino','Kleiber'],['nina','Mariana']]
  quienes.forEach(([id,n],i)=>{let c=cual(i);for(let j=1;corr.kids.some(z=>z.x===c.x&&z.y===c.y)&&j<20;j++)c=cual(i+j*3);corr.kids.push(nino(i,id,n,c));pide('anda-'+id)})
  if(k==='ere'){Object.assign(corr,{ere:0,dura:40,inmune:now()+2500,taima:false,taimaHasta:0,pasos:0});avisar('Yefri es la ere. ¡Corra! Junto al niño de la taima, tres segundos a salvo.')}
  else{Object.assign(corr,{fase:'cuenta',cuenta:0,dura:70,hallados:0,libres:0,pasos:0});contar()}
  return true
 }
 // Contar con los ojos tapados mientras se esconden.
 function contar(){
  const c=corr;if(!c)return
  RONDA.mostrar({titulo:'El escondite',subtitulo:'Con los ojos tapados',texto:'Cuente en voz alta. Van '+c.cuenta+' de 5 puñados de diez.',
   pintar:(g)=>{const L=FASE8.lapiz;lamina(g,'escondite');
    // Mientras usted cuenta con la frente en la mata, ellos corren a esconderse.
    ['brayan','andreina','jhoan','yusmary'].forEach((k,i)=>{const lado=i%2?1:-1,x=320+lado*(110+i*26+c.cuenta*52);if(x>-30&&x<670)L.figura(g,'f8-infancia-'+k,x,300+(i%3)*42,lado<0?1:2,true)})
    L.figura(g,s.lider,320,404,3,false,4)
    L.letra(g,['Uno…','Diez…','Veinte…','Treinta…','Cuarenta…','¡Y CINCUENTA!'][c.cuenta],320,70,{tam:40,lado:'center'})},
   acciones:[[c.cuenta<5?'¡'+['Uno','Diez','Veinte','Treinta','Cuarenta'][c.cuenta]+'!':'¡Voy a buscar!',()=>{if(c.cuenta<5){c.cuenta++;sound('menu');contar()}else{RONDA.salir();esconder()}}]],
   tecla:k=>{if([' ','enter','e'].includes(k)){if(c.cuenta<5){c.cuenta++;contar()}else{RONDA.salir();esconder()}return true}return false},volver:null})
 }
 function esconder(){
  if(!corr)return
  const l=plano(),r=alrededor(corr.base.x,corr.base.y,5,13).filter(q=>dirs.some(([a,b])=>'hto#b'.includes(l.rejilla[q.y+b]?.[q.x+a]||'.'))&&lejos(q,{x:s.x,y:s.y})>3)
  for(const k of corr.kids){let q=r[az('esc'+FASE8.jornada()+':'+k.i+':'+(mio().partidas||0),r.length||1)]||corr.base;for(let j=1;corr.kids.some(z=>z!==k&&z.oculto&&lejos(z,q)<4)&&j<25;j++)q=r[(az('esc2'+k.i,r.length||1)+j*7)%(r.length||1)]||q;k.x=q.x;k.y=q.y;k.oculto=true;k.estado='escondido'}
  mio().partidas=(mio().partidas||0)+1;corr.fase='busca';corr.t0=now();corr.msg='Ya se escondieron. Acérquese: las risitas los delatan.';avisar(corr.msg)
 }
 function acaba(gana,frase){
  const c=corr;corr=null
  p={k:c.juego,campeonato:c.campeonato,calma:c.calma,fin:null}
  terminar(gana,frase);const f=p.fin.frase;p=null
  say((gana?'1:':'3:')+f.slice(0,84)+(f.length>84?'|0:'+f.slice(84,168):''),JUEGOS[c.juego].lugar==='barinas'?'f8-infancia-yefri':'f8-infancia-yulitza',JUEGOS[c.juego].kid[1])
  return f
 }
 function tocado(quien){corr.prev=corr.ere;corr.ere=quien;corr.inmune=now()+1600;sound('menu');avisar(quien<0?'¡La ere es usted! Toque a alguien.':corr.kids[quien].nombre+' es la ere. ¡Huya!')}
 // Un turno de los niños.
 function turnoNinos(){
  const c=corr,o=libres();c.n++
  const yo={x:s.x,y:s.y}
  if(c.juego==='ere'){
   const ere=c.ere>=0?c.kids[c.ere]:null
   for(const k of c.kids){
    if(k===ere){
     const presas=[yo,...c.kids.filter(z=>z!==k&&z.i!==c.prev)].filter(z=>!(z===yo&&(now()<c.taimaHasta||c.prev===-1)))
     const meta=presas.sort((a,b)=>lejos(k,a)-(a===yo?3:0)-lejos(k,b)+(b===yo?3:0))[0];if(meta&&c.n%4)mueve(k,camina(k,meta,o))
    }else if(ere||c.ere<0){const de=ere||yo;if(lejos(k,de)<8&&c.n%3)mueve(k,huye(k,de,o))}
   }
   if(now()>=c.inmune){
    if(c.ere>=0){const e=c.kids[c.ere]
     if(lejos(e,yo)<=1&&now()>=c.taimaHasta&&c.prev!==-1)tocado(-1)
     else{const i=c.kids.findIndex(z=>z!==e&&z.i!==c.prev&&lejos(e,z)<=1);if(i>=0)tocado(i)}
    }else{const i=c.kids.findIndex(z=>z.i!==c.prev&&lejos(z,yo)<=1);if(i>=0)tocado(i)}
   }
   if(!c.taima&&c.ere>=0&&lejos(yo,c.base)<=1){c.taima=true;c.taimaHasta=now()+3000;avisar('¡Taima! Tres segundos a salvo.')}
  }else if(c.fase==='busca'){
   for(const k of c.kids){
    if(k.estado==='escondido'&&lejos(k,yo)<=2){k.estado='corre';k.oculto=false;k.at=now();sound('menu');avisar('¡Te vi, '+k.nombre+'! ¡A la base antes que llegue!')}
    else if(k.estado==='corre'){
     if(lejos(k,c.base)<=1){k.estado='salvado';c.libres++;avisar(k.nombre+': «¡Taima, me salvé!»')}
     else if(c.n%2)mueve(k,camina(k,c.base,o))
    }
   }
   if(lejos(yo,c.base)<=1)for(const k of c.kids)if(k.estado==='corre'){k.estado='cantado';c.hallados++;sound('win');avisar('¡Un, dos, tres por '+k.nombre+'!')}
   if(c.kids.every(k=>k.estado==='salvado'||k.estado==='cantado'))return acaba(c.hallados>=2,c.hallados>=2?'Cantó a '+c.hallados+' de 3. ¡Qué molleja de ojo!':'Solo cantó a '+c.hallados+' de 3. Vos corréis poco, mijo.')
  }
 }
 const queda=()=>Math.max(0,Math.ceil(corr.dura-(corr.calma?corr.pasos*.5:(now()-corr.t0)/1000)))
 function fin(){
  const c=corr
  if(c.juego==='ere')return acaba(c.ere>=0,c.ere>=0?'Terminó sin la ere encima. ¡Camarita corredor!':'Se acabó el tiempo y la ere es usted.')
  return acaba(c.hallados>=2,c.hallados>=2?'Cantó a '+c.hallados+' de 3 a tiempo.':'Se hizo de noche y quedaron escondidos.')
 }
 function vivir(dt,t){
  if(!corr)return
  if(s.lugar!==corr.lugar){corr=null;avisar('Se fue del juego. Los niños siguen en la plaza.');return}
  if(corr.fase==='cuenta'&&!RONDA.abierto()&&!dialogue&&!MENU.abierto){corr=null;avisar('Dejó la cuenta a medias. Los niños siguen en la plaza.');return}
  if(dialogue||RONDA.abierto()||MENU.abierto||corr.fase==='cuenta')return
  if(!corr.calma&&now()>=corr.prox){corr.prox=now()+(corr.juego==='ere'?300:260);turnoNinos()}
  if(corr&&queda()<=0)fin()
 }
 // Con movimiento reducido, los niños se mueven cuando usted da un paso.
 function pisar(){if(corr&&corr.calma&&corr.fase!=='cuenta'&&s.lugar===corr.lugar){corr.pasos++;turnoNinos();if(corr&&queda()<=0)fin()}}
 function figuras(l){
  if(!corr||l.id!==corr.lugar||corr.fase==='cuenta')return []
  const r=[]
  for(const k of corr.kids){
   if(k.oculto){
    // Asoman la coronilla si uno está cerca.
    if(Math.abs(k.x-s.x)+Math.abs(k.y-s.y)<=6){const X=k.x*T+16,Y=pies(k.y);r.push({x:X,y:Y,figura(){},dibuja(){if(!motion.matches&&Math.floor(now()/600)%3===k.i){box(X-7,Y-30,14,6,'#2a1a18');FASE8.lapiz.letra(ctx,'jiji',X,Y-36,{tam:11,lado:'center'})}}})}
    continue
   }
   const u=motion.matches?1:Math.min(1,(now()-k.at)/260),X=k.x*T+16-(1-u)*T*k.a,Y=pies(k.y)-(1-u)*T*k.b,paso=u<1?[1,2,3,2][Math.floor(now()/90)%4]:0
   r.push({x:X,y:Y,ancho:24,figura(){person(k.id,X,Y,k.dir,paso,false)},dibuja(){person(k.id,X,Y,k.dir,paso,true)
     if(corr?.juego==='ere'&&corr.ere===k.i){box(X-7,Y-52,14,12,'#21192b');box(X-5,Y-50,10,8,'#e8403c');FASE8.lapiz.letra(ctx,'ERE',X,Y-56,{tam:12,lado:'center'})}}})
  }
  return r
 }
 // La capa «encima» se pinta en coordenadas de pantalla: lo del mapa se corre con la cámara.
 function encima(l){
  if(!corr||l.id!==corr.lugar||corr.fase==='cuenta')return
  const x=320,y=28,q=queda()
  box(x-150,y-18,300,30,'#21192bd8')
  FASE8.lapiz.letra(ctx,corr.juego==='ere'?(corr.ere<0?'Usted es la ere · ':'Huya · ')+q+' s':'Cantados '+corr.hallados+' · libres '+corr.libres+' · '+q+' s',x,y+3,{tam:15,lado:'center'})
  if(corr.juego==='ere'&&corr.ere<0){const X=s.x*T+16-cam.x,Y=pies(s.y)-cam.y;box(X-7,Y-58,14,12,'#21192b');box(X-5,Y-56,10,8,'#e8403c')}
  if(corr.juego==='escondite'){const b=corr.base,X=b.x*T+16-cam.x,Y=b.y*T+20-cam.y;box(X-2,Y-36,4,36,'#714534');box(X+2,Y-36,22,14,'#e8403c');FASE8.lapiz.letra(ctx,'BASE',X+12,Y-25,{tam:10,lado:'center'})}
 }
 const tapa=l=>corr&&l.id===corr.lugar&&corr.fase!=='cuenta'?corr.kids.filter(k=>!k.oculto).map(k=>[k.x,k.y]):[]

 // ───── Enseñar, retar y abrir el calendario.
 function ensenar(k){
  const g=JUEGOS[k]
  say(g.ensena,'f8-infancia-'+g.kid[0],g.kid[1])
  dialogue.luego=()=>{mio().aprendido[k]=true;save();jugar(k,{calma:motion.matches})}
 }
 function charla(k){
  const g=JUEGOS[k],q=mio(),lista=[]
  if(corr){corr=null;return avisar('Se suspendió el juego.')}
  if(!q.aprendido[k])lista.push({n:'Enséñeme',f:()=>ensenar(k)})
  else{
   lista.push({n:'Un reto',f:()=>jugar(k)})
   if(!g.vivo&&k!=='sacos'&&k!=='metras'&&k!=='papagayo')lista.push({n:'Un reto con calma',f:()=>jugar(k,{calma:true})})
   if(toca(k))lista.push({n:'Jugar la fecha '+(copa().i+1)+' del campeonato',f:()=>jugar(k,{campeonato:true})})
   lista.push({n:'Que me lo explique otra vez',f:()=>ensenar(k)})
  }
  lista.push({n:'Ahora no',f:()=>{}})
  MENU.abrir(g.kid[1],lista)
 }
 function tablero(){
  const c=copa(),cal=calendario(),puede=toca(cal[c.i])
  RONDA.mostrar({titulo:'Campeonato entre barrios',subtitulo:'Temporada '+c.temp,texto:'Fecha '+(c.i+1)+' de '+FECHAS+': '+JUEGOS[cal[c.i]].n+' en '+LUGARES[JUEGOS[cal[c.i]].lugar].nombre+', contra '+BARRIOS_C[rivalDe(c.i)][0]+' ('+BARRIOS_C[rivalDe(c.i)][1]+'). '+(puede?'Se juega ya: busque a '+JUEGOS[cal[c.i]].kid[1]+'.':'Hoy ya se jugó; la próxima es otro día.'),
   pintar:g=>{const L=FASE8.lapiz
    L.caja(g,0,0,640,416,'#714534');L.caja(g,14,14,612,388,'#1f4a38');L.caja(g,14,14,612,4,'#4a8a68')
    L.letra(g,'CALENDARIO',40,54,{tam:20,color:'#ffe066'})
    cal.forEach((k,i)=>{const y=92+i*42;if(i===c.i){L.caja(g,28,y-22,320,32,'#2f6a4a')}L.letra(g,(i<c.i?'✓ ':i+1+'. ')+JUEGOS[k].n,40,y,{tam:16});L.letra(g,LUGARES[JUEGOS[k].lugar].nombre,340,y,{tam:13,lado:'right',color:'#cfe0d8'})})
    L.letra(g,'TABLA',400,54,{tam:20,color:'#ffe066'})
    BARRIOS_C.map((b,i)=>[b[0],c.pts[i]]).sort((a,b)=>b[1]-a[1]).forEach(([n,v],i)=>{L.letra(g,n,400,92+i*36,{tam:15});L.letra(g,String(v),596,92+i*36,{tam:17,lado:'right'})})
    if(c.palmares.length){L.letra(g,'Campeones',400,270,{tam:15,color:'#ffe066'});c.palmares.slice(-3).forEach((h,i)=>L.letra(g,'T'+h.t+' · '+BARRIOS_C[h.c][0],400,298+i*26,{tam:14}))}},
   acciones:[],volver:null})
 }
 function laCopa(){
  const h=copa().palmares.at(-1)
  say(h.c===0?'1:En la copa grabaron «Los Seis». Todavía huele a soldadura.|0:Temporada '+h.t+'. Debajo, con un clavo, alguien rayó su nombre.':'0:La copa de la temporada '+h.t+' dice «'+BARRIOS_C[h.c][0]+'».|3:Falta poco para la revancha. ¡No se duerma!',null,'La copa de los barrios')
 }

 // ───── Los niños de las plazas.
 const gente=Object.entries(JUEGOS).map(([k,g])=>({k:g.kid[0],en:l=>l.id===g.lugar,cerca:l=>[l.entrada.x+g.cerca[0],l.entrada.y+g.cerca[1]],si:()=>corr?.juego!==k,id:'f8-infancia-'+g.kid[0],nombre:g.kid[1],
  dice:()=>cima()&&mio().aprendido[k]?'1:¡Ustedes son los del Roraima! Aquí igual se juega limpio.':toca(k)&&mio().aprendido[k]?'1:¡Hoy es la fecha del campeonato! Los de '+BARRIOS_C[rivalDe(copa().i)][0]+' ya llegaron.':g.hola,
  abre:()=>charla(k),pide:()=>!mio().aprendido[k]||toca(k)}))
 const objetos=[
  {k:'pizarra',hoja:'sitios',en:l=>l.id==='valencia',cerca:l=>[l.entrada.x-9,l.entrada.y+5],ancho:1,n:()=>'Calendario de los barrios',usar:tablero,
   dibuja(X,Y){box(X-30,Y-44,60,34,'#21192b');box(X-28,Y-42,56,30,'#1f4a38');for(let i=0;i<4;i++)box(X-22,Y-37+i*7,28+i%2*12,2,'#e8e4f0');box(X+12,Y-37,10,10,'#ffd23a');box(X-24,Y-10,4,12,'#714534');box(X+20,Y-10,4,12,'#714534')}},
  {k:'copa',hoja:'sitios',en:l=>l.id==='valencia',cerca:l=>[l.entrada.x+9,l.entrada.y+4],si:()=>copa().palmares.length>0,n:()=>'La copa de los barrios',usar:laCopa,
   dibuja(X,Y){const g=copa().palmares.at(-1).c===0?['#ffd23a','#fff08a','#a86414']:['#c8ccd8','#f4f8ff','#8a8ea4']
    box(X-16,Y-12,32,14,'#21192b');box(X-14,Y-10,28,10,'#97653e');box(X-12,Y-44,24,20,'#21192b');box(X-10,Y-42,20,16,g[0]);box(X-8,Y-42,4,14,g[1]);box(X-4,Y-24,8,10,g[2]);box(X-10,Y-16,20,5,g[0]);for(const d of [-1,1]){box(X+d*14-3,Y-40,6,3,g[0]);box(X+d*16-2,Y-40,4,10,g[0])}}}
 ]
 const final=()=>{
  const h=mio().copa.palmares,ganadas=h.filter(x=>x.c===0).length
  return ganadas?[{orden:8,quien:'Los niños de los barrios',texto:'En Valencia la copa de los barrios dice «Los Seis», y los chamos todavía les piden revancha.',lugar:'valencia',x:LUGARES.valencia.entrada.x+9,y:LUGARES.valencia.entrada.y+5,gente:['nino','nina','patineta'],hora:6,baila:true}]:[]
 }
 const diario=()=>{const q=mio(),n=Object.keys(q.aprendido).length;return n?[{n:'Los juegos de la plaza',cara:'nino',si:()=>n>0,dice:()=>'Aprendieron '+n+' de los nueve juegos. Campeonatos ganados: '+q.copa.palmares.filter(x=>x.c===0).length+'.'}]:[]}
 const noticias=()=>{const h=mio().copa.palmares.at(-1);return h?['Copa de los barrios: campeones '+BARRIOS_C[h.c][0]+'. Los niños ya piden revancha.']:[]}

 FASE8.modulo({id:'infancia',nuevo:()=>({aprendido:{},victorias:{},premio:{},partidas:0,copa:{temp:1,i:0,pts:[0,0,0,0],ultima:-9,palmares:[]}}),
  gente,objetos,vivir,pisar,figuras,encima,tapa,final,diario,noticias})
 return {JUEGOS,ORDEN,calendario,jugar,correr,charla,tablero,partida:()=>p,carrera:()=>corr,turno:turnoNinos,esconder,copa,toca}
})()
