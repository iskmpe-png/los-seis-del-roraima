'use strict'
// Música propia de cada emisora, compuesta y sintetizada aquí mismo: ni una grabación ni una canción conocida.
// Cada pieza es una vuelta corta que se repite sin costura; se cocina la primera vez que se sintoniza y se guarda.
const MUSICA=(()=>{
 const R=22050,hz=m=>440*2**((m-69)/12),PI2=Math.PI*2
 // Azar con semilla: la misma emisora suena siempre igual.
 const dado=n=>()=>{n=n*1664525+1013904223>>>0;return n/4294967296}
 // ---- Instrumentos: suman sus muestras en b desde t (segundos); lo que pasa del final vuelve al principio.
 const pon=(b,i,v)=>{b[i%b.length]+=v}
 function cuerda(b,t,m,d,v,{brillo=.5,cuerpo=.996,z=Math.random}={}){
  const N=Math.max(2,Math.round(R/hz(m))),q=new Float32Array(N);let ult=0
  for(let i=0;i<N;i++){const x=z()*2-1;ult=ult+(x-ult)*brillo;q[i]=ult}
  const n=Math.floor(d*R),i0=Math.floor(t*R);let k=0
  for(let i=0;i<n;i++){const j=(k+1)%N,y=q[k];q[k]=(y+q[j])*.5*cuerpo;k=j;pon(b,i0+i,y*v*Math.min(1,(n-i)/600))}
 }
 function tono(b,t,m,d,v,{arm=[1],ataque=.01,cae=0,vibra=0,sopla=0,desliza=0,z=Math.random}={}){
  const n=Math.floor(d*R),i0=Math.floor(t*R),f=hz(m);let fase=0
  for(let i=0;i<n;i++){
   const s=i/R,e=Math.min(1,s/ataque)*Math.min(1,(d-s)/.05)*(cae?Math.exp(-s*cae):1)
   fase+=PI2*f*(1+vibra*Math.min(1,s*3)*Math.sin(PI2*5.4*s)+desliza*Math.exp(-s*18))/R
   let y=0;for(let k=0;k<arm.length;k++)y+=arm[k]*Math.sin(fase*(k+1))
   pon(b,i0+i,(y+(sopla?sopla*(z()*2-1):0))*e*v)
  }
 }
 function parche(b,t,f0,f1,d,v,ruido=.15,z=Math.random){
  const n=Math.floor(d*R),i0=Math.floor(t*R);let fase=0
  for(let i=0;i<n;i++){const s=i/R,u=Math.exp(-s*9/d);fase+=PI2*(f1+(f0-f1)*Math.exp(-s*38))/R;pon(b,i0+i,(Math.sin(fase)+ruido*(z()*2-1)*Math.exp(-s*70))*u*v)}
 }
 function semillas(b,t,d,v,z){let a=0;const n=Math.floor(d*R),i0=Math.floor(t*R);for(let i=0;i<n;i++){const x=z()*2-1,y=x-a;a=x;pon(b,i0+i,y*v*Math.exp(-i/n*5))}}
 // El furro: un cuero que se frota y gruñe.
 function furro(b,t,m,d,v,z){const n=Math.floor(d*R),i0=Math.floor(t*R);let fase=0,l=0;for(let i=0;i<n;i++){const s=i/R,f=hz(m)*(1+.09*Math.sin(Math.PI*s/d));fase+=f/R;const x=(fase%1)*2-1;l+=(x+(z()-.5)*.5-l)*.11;pon(b,i0+i,l*v*Math.sin(Math.PI*Math.min(1,s/d))*(.72+.28*Math.sin(PI2*31*s)))}}
 const campana=(b,t,m,v,d=.5)=>tono(b,t,m,d,v,{arm:[1,0,.4,0,.24],cae:9,ataque:.002})
 // ---- Composición: motivos que se repiten y contestan sobre una rueda de acordes.
 const AC={M:[0,4,7],m:[0,3,7],7:[0,4,7,10]}
 const grados=(raiz,esc)=>{const o=[];for(let k=-1;k<4;k++)for(const g of esc)o.push(raiz+12*k+g);return o}
 // Una voz: en los tiempos fuertes cae en el acorde; entre medio camina por la escala.
 function melodia({rueda,escala,ritmos,raiz,centro,z,paso=2}){
  const g=grados(raiz,escala),cerca=(m,l)=>l.reduce((a,b)=>Math.abs(b-m)<Math.abs(a-m)?b:a),notas=[];let antes=centro
  const motivos=ritmos.map(r=>r.map(()=>Math.round((z()-.5)*2*paso)))
  rueda.forEach(([ra,tipo],c)=>{
   const k=[0,1,0,2][c%4]%ritmos.length,ac=AC[tipo].flatMap(x=>[-12,0,12,24].map(o=>raiz-raiz%12+ra%12+x+o)).filter(m=>Math.abs(m-centro)<13)
   ritmos[k].forEach(([p,d],i)=>{
    let m=i===0||p%2===0&&z()<.55?cerca(antes+motivos[k][i],ac):g[Math.max(0,Math.min(g.length-1,g.indexOf(cerca(antes,g))+(motivos[k][i]||1)))]
    if(Math.abs(m-centro)>10)m=cerca(centro,ac)
    if(c===rueda.length-1&&i===ritmos[k].length-1)m=cerca(centro,ac)
    notas.push([c,p,d,m]);antes=m
   })
  })
  return notas
 }
 const MAYOR=[0,2,4,5,7,9,11],MENOR=[0,2,3,5,7,8,11]
 const PIEZAS={
  joropo:{pulso:.19,por:6,compases:16,toca(b,P,z){ // arpa, cuatro, bajo y maracas en 6/8 contra 3/4
   const r=[[2,'m'],[2,'m'],[7,'m'],[7,'m'],[9,7],[9,7],[2,'m'],[9,7]],rueda=[...r,...r]
   rueda.forEach(([a,t],c)=>{const T=c*6*P,ac=AC[t]
    ;[[0,0],[2,7],[4,12]].forEach(([p,m])=>cuerda(b,T+p*P,38+a%12-2+m%12,.55,.34,{brillo:.18,cuerpo:.995,z}))
    ;[0,1,2,3,4,5].forEach(p=>{const f=p===2||p===5;ac.slice(0,3).forEach((x,k)=>cuerda(b,T+p*P+k*.008,57+a%12+x-(a%12>6?12:0),f?.07:.22,f?.16:.1,{brillo:.65,z}))})
    ;for(let p=0;p<6;p++){semillas(b,T+p*P,.07,p%3===0?.16:.09,z);semillas(b,T+(p+.5)*P,.04,.05,z)}
    ;[0,1,2,3,4,5,6,7,8,9,10,11].forEach(p=>{if((p+c)%4===3)return;cuerda(b,T+p*P/2,50+a%12+ac[p%ac.length]+(p>5?12:0),.5,.07,{brillo:.4,z})})})
   for(const [c,p,d,m] of melodia({rueda,escala:MENOR,raiz:62,centro:77,z,paso:3,ritmos:[[[0,1],[1,1],[2,1],[3,1],[4,2]],[[0,2],[2,1],[3,2],[5,1]],[[0,1],[1,1],[2,1],[3,1],[4,1],[5,1]]]}))cuerda(b,(c*6+p)*P,m,Math.max(.4,d*P*2),.36,{brillo:.8,z})}},
  gaita:{pulso:.215,por:6,compases:16,toca(b,P,z){ // furro, tambora, charrasca, cuatro y un coro sin letra
   const r=[[0,'M'],[7,7],[7,7],[0,'M'],[0,7],[5,'M'],[7,7],[0,'M']],rueda=[...r,...r]
   rueda.forEach(([a,t],c)=>{const T=c*6*P
    furro(b,T,36,P*1.7,.62,z);furro(b,T+3*P,31,P*1.3,.5,z);parche(b,T,130,74,.34,.42,.2,z);parche(b,T+2*P,210,150,.16,.2,.4,z);parche(b,T+3*P,130,74,.3,.3,.2,z);parche(b,T+5*P,210,150,.16,.24,.4,z)
    for(let p=0;p<6;p++)semillas(b,T+p*P,p%3?.05:.12,p%3?.07:.13,z)
    ;[0,2,3,5].forEach(p=>AC[t].slice(0,3).forEach((x,k)=>cuerda(b,T+p*P+k*.009,55+(a+x)%12,p%3===2?.08:.3,.13,{brillo:.6,z})))})
   for(const [c,p,d,m] of melodia({rueda,escala:MAYOR,raiz:60,centro:72,z,ritmos:[[[0,2],[2,1],[3,2],[5,1]],[[0,3],[3,3]],[[0,1],[1,1],[2,1],[3,3]]]}))for(const [x,v] of [[0,.13],[-5,.06]])tono(b,(c*6+p)*P,m+x,d*P*.95,v,{arm:[1,.5,.36,.12],ataque:.03,vibra:.006})}},
  tambor:{pulso:.125,por:16,compases:8,toca(b,P,z){ // cuero, palos y una voz que llama y otras que contestan
   for(let c=0;c<8;c++){const T=c*16*P
    ;[0,3,6,10,12].forEach(p=>parche(b,T+p*P,96,58,.42,.5,.12,z));[2,4,7,8,11,14,15].forEach(p=>parche(b,T+p*P,240+(p%3)*30,170,.17,.26,.35,z))
    ;[0,3,4,6,8,10,11,12,14].forEach(p=>tono(b,T+p*P,91,.05,.1,{arm:[1,.6,.3],cae:60,ataque:.001}))
    if(c%4===3)for(let p=8;p<16;p++)parche(b,T+p*P,300-p*8,190,.12,.2+.02*p,.4,z)
    const m=[[0,67,3],[3,70,2],[5,69,2],[7,67,4]],r=[[0,62,2],[2,62,2],[4,65,4],[8,62,6]]
    if(c%2===0)m.forEach(([p,n,d])=>tono(b,T+p*P,n+(c%4?-2:0),d*P,.18,{arm:[1,.55,.4,.2],vibra:.01,ataque:.03,desliza:-.04}));else r.forEach(([p,n,d])=>[0,-5,7].forEach(x=>tono(b,T+p*P,n+x,d*P*.9,.075,{arm:[1,.5,.3],vibra:.008,ataque:.03})))}}},
  vals:{pulso:.21,por:6,compases:16,toca(b,P,z){ // bandola, cuatro y contrabajo, en tres
   const r=[[9,'m'],[9,'m'],[2,'m'],[2,'m'],[4,7],[4,7],[9,'m'],[4,7],[9,'m'],[9,7],[2,'m'],[2,'m'],[0,'M'],[4,7],[9,'m'],[9,'m']]
   r.forEach(([a,t],c)=>{const T=c*6*P;cuerda(b,T,33+a%12+(a%12<5?12:0),1.1,.42,{brillo:.15,cuerpo:.997,z});[2,4].forEach(p=>AC[t].slice(0,3).forEach((x,k)=>cuerda(b,T+p*P+k*.014,57+(a+x+3)%12,.42,.12,{brillo:.45,z})))})
   for(const [c,p,d,m] of melodia({rueda:r,escala:MENOR,raiz:57,centro:74,z,ritmos:[[[0,2],[2,2],[4,2]],[[0,3],[3,1],[4,2]],[[0,1],[1,1],[2,1],[3,1],[4,2]]]})){cuerda(b,(c*6+p)*P,m,Math.max(.6,d*P*1.7),.34,{brillo:.7,cuerpo:.9975,z});if(d>1)cuerda(b,(c*6+p+.5)*P,m,.3,.1,{brillo:.7,z})}}},
  calipso:{pulso:.2,por:8,compases:16,toca(b,P,z){ // tambores de acero, campana, bumbac y bajo
   const r=[[5,'M'],[5,'M'],[10,'M'],[0,7],[5,'M'],[2,'m'],[10,'M'],[0,7]],rueda=[...r,...r]
   rueda.forEach(([a,t],c)=>{const T=c*8*P
    ;[[0,0],[3,7],[4,0],[6,7]].forEach(([p,m])=>tono(b,T+p*P,41+(a+7)%12+m-5,P*1.4,.3,{arm:[1,.35,.1],cae:3}))
    ;[0,3,6].forEach(p=>parche(b,T+p*P,120,66,.3,.34,.1,z));[2,5,7].forEach(p=>parche(b,T+p*P,260,190,.13,.2,.4,z));[0,2,3,5,6].forEach(p=>campana(b,T+p*P,90,.075,.12));for(let p=0;p<8;p++)semillas(b,T+p*P,.05,p%2?.1:.05,z)
    ;[1,3,5,7].forEach(p=>AC[t].slice(0,3).forEach(x=>tono(b,T+p*P,60+(a+x)%12,P*.7,.05,{arm:[1,.6,.2],cae:7,ataque:.003})))})
   for(const [c,p,d,m] of melodia({rueda,escala:MAYOR,raiz:65,centro:77,z,paso:3,ritmos:[[[0,1],[1,1],[3,2],[5,1],[6,2]],[[0,2],[2,1],[3,1],[4,3]],[[0,1],[1,1],[2,1],[3,2],[5,3]]]}))tono(b,(c*8+p)*P,m,Math.max(.35,d*P*1.2),.24,{arm:[1,.7,.18,.1],cae:4.5,ataque:.004})}},
  merengue:{pulso:.17,por:5,compases:20,toca(b,P,z){ // cinco por ocho: trompeta, cuatro, bajo y tambora
   const r=[[0,'M'],[9,7],[2,'m'],[7,7],[0,'M'],[0,7],[5,'M'],[0,'M'],[7,7],[0,'M']],rueda=[...r,...r]
   rueda.forEach(([a,t],c)=>{const T=c*5*P
    ;[[0,0],[3,7]].forEach(([p,m])=>cuerda(b,T+p*P,36+a%12+m-(a%12>6?12:0),.4,.42,{brillo:.2,z}));parche(b,T,130,80,.2,.3,.2,z);parche(b,T+2*P,250,180,.1,.18,.5,z);parche(b,T+3*P,150,96,.16,.24,.2,z);for(let p=0;p<5;p++)semillas(b,T+p*P,.05,[.13,.06,.1,.12,.06][p],z)
    ;[1,2,4].forEach(p=>AC[t].slice(0,3).forEach((x,k)=>cuerda(b,T+p*P+k*.007,60+(a+x)%12,p===4?.07:.2,.13,{brillo:.65,z})))})
   for(const [c,p,d,m] of melodia({rueda,escala:MAYOR,raiz:60,centro:74,z,paso:3,ritmos:[[[0,1],[1,1],[2,1],[3,2]],[[0,2],[2,1],[3,2]],[[0,1],[1,1],[2,1],[3,1],[4,1]]]}))tono(b,(c*5+p)*P,m,d*P*.86,.13,{arm:[1,.8,.62,.45,.3,.18],ataque:.018,vibra:.004,desliza:-.02})}},
  noticias:{pulso:.25,por:8,compases:8,toca(b,P,z){ // la cortina del noticiero: un teletipo, un bajo y tres campanadas
   const r=[[2,'m'],[2,'m'],[10,'M'],[0,'M'],[2,'m'],[2,'m'],[7,'m'],[9,7]]
   r.forEach(([a,t],c)=>{const T=c*8*P;for(let p=0;p<8;p++){cuerda(b,T+p*P,38+a%12-(a%12>6?12:0)+(p%2?12:0),.2,.26,{brillo:.3,z});tono(b,T+p*P,96,.03,p%3?.02:.05,{cae:60,ataque:.001});tono(b,T+(p+.5)*P,96,.03,.03,{cae:60,ataque:.001})}
    AC[t].slice(0,3).forEach(x=>tono(b,T,57+(a+x)%12,8*P,.045,{arm:[1,.4,.2],ataque:.4}));if(c%4===0)[[0,74],[1,81],[2,86]].forEach(([p,m])=>campana(b,T+p*P,m,.2,1.2));if(c%4===2)[[0,77],[1,81],[3,79]].forEach(([p,m])=>campana(b,T+p*P,m,.14,.9))})}},
  cero:{pulso:.5,por:8,compases:5,toca(b,P,z){ // lo que no debería oírse: una caja de música cansada, un zumbido y siete notas
   const L=40*P;for(const [m,v] of [[33,.16],[33.4,.13],[40.2,.05]])tono(b,0,m,L,v,{arm:[1,.5,.3,.2],ataque:3,vibra:.002})
   const caja=[76,71,72,69,76,71,68,69,64,68,71,69];caja.forEach((m,i)=>{const t=(1+i*2.3+z()*.25)*P;tono(b,t,m-(i>7?.35:0),1.6,.13,{arm:[1,0,.3,0,.12],cae:2.6,ataque:.002})})
   ;[72,74,76,77,79,81,83].forEach((m,i)=>tono(b,(30+i*.62)*P,m,.36,.05+.004*i,{vibra:.012,ataque:.05}))
   for(let k=0;k<5;k++){let l=0;const i0=Math.floor((3+k*7.4)*P*R),n=R*2;for(let i=0;i<n;i++){l+=((z()*2-1)-l)*.05;pon(b,i0+i,l*.55*Math.sin(Math.PI*i/n)**2)}}}}
 }
 const dura=id=>PIEZAS[id].pulso*PIEZAS[id].por*PIEZAS[id].compases
 function muestras(id){
  const p=PIEZAS[id];if(!p)return null
  const b=new Float32Array(Math.round(dura(id)*R)),z=dado([...id].reduce((n,c)=>n*31+c.charCodeAt(0)>>>0,7));p.toca(b,p.pulso,z)
  let alto=0;for(const v of b)alto=Math.max(alto,Math.abs(v));const k=.92/(alto||1);for(let i=0;i<b.length;i++)b[i]=Math.tanh(b[i]*k*1.25)*.86
  return b
 }
 const hechas=new Map()
 function pista(ac,id){
  if(!hechas.has(id)){const m=muestras(id);if(!m)return null;const b=ac.createBuffer(1,m.length,R);b.getChannelData(0).set(m);hechas.set(id,b)}
  return hechas.get(id)
 }
 return {pista,muestras,dura,PIEZAS,R}
})()
