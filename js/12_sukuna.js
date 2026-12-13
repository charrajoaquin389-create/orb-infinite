// ---- SUKUNA: Desmantelar (cortes en el espacio donde haces clic) y ulti FUGA (flecha gigante de fuego que se forma despacio y arrasa todo) ----
// Básico: mantén el clic → en el punto donde apuntas aparece un corte (con un instante de aviso) que daña a todo lo que toca.
// Ulti: barra llena + Espacio / Q / Shift → forma una flecha de fuego (lento, apuntas con el mouse) → sale disparada atravesando todo el mapa.
// DOMINIO «Santuario Malévolo»: si apretas la ulti (barra llena) con 20 de vida o menos, en vez de la FUGA expande un área enorme sin escapatoria:
//  todo enemigo que toque la expansión queda atrapado (no puede salir; la barrera tampoco deja entrar a los de afuera) y recibe 55 cortes seguidos = 550 de daño en total.
//  Sukuna es invulnerable mientras dura. Datos en CHARS.sukuna.dom (js/01).
// Sin pasiva ni habilidades [1]/[2] por ahora. Todos los números están en CHARS.sukuna (js/01).
// Carga de la FUGA: dura CHARS.sukuna.ult.cast segundos (js/01); la flecha se forma despacio y apuntas con el mouse hasta el último instante.
// Efectos de la FUGA: pasillo de aviso con chevrones, chispas que se arremolinan hacia la mano, viñeta de calor en pantalla, hebras de fuego y núcleo blanco en la flecha,
// ondas de choque delante de la punta, camino de brasas detrás y destello al salir.
function suInit(){suSlowV=1;return{cd:0,cuts:[],flip:1,p1:false,sk:{cd:0},marks:0,imp:0,ult:{charge:0,ph:'',t:0,dur:2.4,dir:0,ox:0,oy:0,s:0,hit:new Set()}}}
function sfxSuCut(){if(!sfxOk('sucut',55))return;sfxHiss('highpass',2600,9000,0.1,0.16,1.2);sfxTone(1100,260,0.09,0.07,'triangle')}
function sfxSuHit(){if(!sfxOk('suht',50))return;sfxHiss('bandpass',1800,600,0.08,0.12,1.5);sfxTone(240,90,0.08,0.08,'sine')}
function sfxSuCast(){if(!sfxOk('sucast',500))return;sfxHiss('lowpass',300,2200,2.4,0.2,0.8);sfxTone(70,220,2.4,0.16,'sawtooth');sfxTone(140,440,2.4,0.05,'triangle')}
function sfxSuFire(){if(!sfxOk('sufire',400))return;sfxHiss('lowpass',4000,350,1.4,0.34,0.7);sfxTone(260,40,1.2,0.28,'sawtooth');sfxHiss('highpass',1200,6000,0.6,0.14,1)}

function suSegDist(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy||1,t=clamp(((px-ax)*dx+(py-ay)*dy)/l2,0,1);return Math.hypot(px-(ax+dx*t),py-(ay+dy*t))}
function suHit(s,e,dmg,ux,uy,push,ult,big,pow){
 const P=CHARS.sukuna.passive;
 const dm=e.health.damage(dmg*(pow?P.dmgMul:1));if(!(dm>0))return false;
 if(pow)e.suMark=true; // enemigo marcado: lo golpeó una habilidad potenciada
 if(s.marks<P.max&&++s.imp>=P.every){s.imp=0;s.marks++;rings.push({x:player.x,y:player.y,t:0,max:0.35,r0:player.r,r1:player.r+40,col:'255,60,70',w:3})} // Santuario de la masacre: cada 5 impactos = 1 marca
 if(!e.health.alive&&e.suMark){const hh=player.health;hh.heal(hh.max*P.heal);addDmg(player.x,player.y-player.r-8,'+'+Math.round(hh.max*P.heal),'#7dff9a');burst(player.x,player.y,'#7dff9a',5)} // matar a un marcado cura
 addDmg(e.x,e.y,dm,big?'#ffd39a':'#ffd0d0');burst(e.x,e.y,big?'#ff7a2a':'#ff3b4a',big?8:4);
 if(push>0)knock(e,ux,uy,e.bo?push*0.25:push);
 if(ult>0&&s.ult.ph==='')s.ult.charge=Math.min(CHARS.sukuna.ult.max,s.ult.charge+ult);
 sfxSuHit();return true}

// corte nuevo en el punto del mouse (limitado al alcance máximo desde Sukuna)
function suPow(s){const P=CHARS.sukuna.passive;if(s.marks>=P.max){s.marks=0;s.imp=0;rings.push({x:player.x,y:player.y,t:0,max:0.5,r0:player.r,r1:90,col:'255,40,60',w:5});return true}return false} // con 3 marcas la siguiente habilidad ofensiva sale potenciada (y se gastan)
function suCast(s,C,c,big){
 c=c||C.cut;const pow=big?suPow(s):false;let tx=mouse.x+cam.x,ty=mouse.y+cam.y;
 const dx=tx-player.x,dy=ty-player.y,d=Math.hypot(dx,dy);
 if(d>c.range){tx=player.x+dx/d*c.range;ty=player.y+dy/d*c.range}
 s.flip=-s.flip;
 const a=player.ang+Math.PI/2+s.flip*(0.5+Math.random()*0.7)+(Math.random()-0.5)*0.3; // cada corte con otro ángulo, alternando diagonales
 const h=upMeleeReach(c.len)/2;
 s.cuts.push({c,big:!!big,pow,x:tx,y:ty,ax:tx-Math.cos(a)*h,ay:ty-Math.sin(a)*h,bx:tx+Math.cos(a)*h,by:ty+Math.sin(a)*h,t:0,hit:false,h});
 stats.shots++;sfxSuCut();if(big){shake=Math.max(shake,4);sfxSuHit()}}
function suCutHit(s,k,c){
 let any=false;
 for(const e of enemies){
  if(!e.health.alive||e.exploded)continue;
  if(suSegDist(e.x,e.y,k.ax,k.ay,k.bx,k.by)>e.r+c.w/2)continue;
  const ux=e.x-k.x,uy=e.y-k.y;
  if(suHit(s,e,c.dmg,ux,uy,c.push,c.ult,!!k.big,k.pow))any=true}
 if(any)stats.hits++;
 shake=Math.max(shake,k.big?7:1.5)}

// ---- ULTI: FUGA ----
function suStartUlt(s,u){
 const U=s.ult;U.charge=0;U.ph='cast';U.t=0;U.hit=new Set();U.pow=suPow(s);U.dir=player.ang;stats.shots++;U.dur=u.cast;
 rings.push({x:player.x,y:player.y,t:0,max:0.6,r0:player.r,r1:120,col:'255,120,40',w:5});sfxSuCast()}
function suArrowGeom(s,u){ // cola y punta de la flecha según la fase
 const U=s.ult,L=u.len;
 if(U.ph==='cast'){const p=smooth(clamp((U.t/U.dur-0.12)/0.88,0,1)),len=Math.max(8,L*p),tx=player.x+Math.cos(U.dir)*(player.r+14),ty=player.y+Math.sin(U.dir)*(player.r+14);
  return{tx,ty,hx:tx+Math.cos(U.dir)*len,hy:ty+Math.sin(U.dir)*len,p,len}}
 const tx=U.ox+Math.cos(U.dir)*U.s,ty=U.oy+Math.sin(U.dir)*U.s;
 return{tx,ty,hx:tx+Math.cos(U.dir)*L,hy:ty+Math.sin(U.dir)*L,p:1,len:L}}
function suUltUpdate(dt,C,s){
 const u=C.ult,U=s.ult;U.t+=dt;
 if(U.ph==='cast'){
  player.speed=C.speed*u.slow; // mientras se forma casi no puede moverse
   if(U.t<U.dur-u.lock)U.dir+=angDiff(player.ang-U.dir)*Math.min(1,dt*u.turn); // sigue al mouse hasta casi el final; en el último instante queda fija
  const g=suArrowGeom(s,u);
  shake=Math.max(shake,0.3+1.2*g.p);
  if(parts.length<120*Q.p&&Math.random()<dt*(20+60*g.p))parts.push({x:g.tx+(g.hx-g.tx)*Math.random()+(Math.random()-0.5)*30,y:g.ty+(g.hy-g.ty)*Math.random()+(Math.random()-0.5)*30,vx:(Math.random()-0.5)*40,vy:-30-Math.random()*70,t:0.5,max:0.5,color:Math.random()<0.5?'#ff7a2a':'#ffd070',s:3+Math.random()*3});
  if(U.t>=U.dur){ // ¡Fuga! (la flecha está completa)
   U.ph='fly';U.t=0;U.ox=g.tx;U.oy=g.ty;U.s=0;
   shake=Math.max(shake,14);hitStop=Math.max(hitStop,0.06);
   rings.push({x:g.tx,y:g.ty,t:0,max:0.5,r0:20,r1:300,col:'255,140,50',w:10});
   burst(g.tx,g.ty,'#ffd070',12);burst(g.tx,g.ty,'#ff5a1a',10);sfxSuFire()}
 }else if(U.ph==='fly'){
  player.speed=C.speed;
  U.s+=u.speed*dt;
  const g=suArrowGeom(s,u),dx=Math.cos(U.dir),dy=Math.sin(U.dir);
  shake=Math.max(shake,5);
  for(const e of enemies){ // arrasa con todo: 1 golpe por enemigo (cuerpo de la flecha y punta ancha)
   if(U.hit.has(e)||!e.health.alive||e.exploded)continue;
   const body=suSegDist(e.x,e.y,g.tx,g.ty,g.hx,g.hy),head=suSegDist(e.x,e.y,g.hx-u.headLen*dx,g.hy-u.headLen*dy,g.hx,g.hy);
   if(body>e.r+u.w/2&&head>e.r+u.headW/2)continue;
   U.hit.add(e);suHit(s,e,u.dmg,dx,dy,u.push,0,true,U.pow);
   rings.push({x:e.x,y:e.y,t:0,max:0.4,r0:e.r,r1:e.r+70,col:'255,140,50',w:5})}
  for(let i=ebullets.length-1;i>=0;i--){const b=ebullets[i];if(suSegDist(b.x,b.y,g.tx,g.ty,g.hx,g.hy)<u.headW/2)ebullets.splice(i,1)} // también borra los proyectiles enemigos
  if(parts.length<120*Q.p){for(let k=0;k<3;k++){const q=Math.random(),sx=(Math.random()-0.5)*u.w;parts.push({x:g.tx+(g.hx-g.tx)*q-dy*sx,y:g.ty+(g.hy-g.ty)*q+dx*sx,vx:(Math.random()-0.5)*60,vy:-20-Math.random()*60,t:0.6,max:0.6,color:Math.random()<0.5?'#ff7a2a':'#ffd070',s:3+Math.random()*4})}}
  const mx=Math.max(Math.abs(g.tx-player.x),Math.abs(g.ty-player.y));
  if(U.s>u.maxDist||g.tx<-u.len||g.ty<-u.len||g.tx>WW+u.len||g.ty>WH+u.len){U.ph='rec';U.t=0;if(U.hit.size)stats.hits++}
 }else if(U.ph==='dom'){suDomUpdate(dt,C,s)
 }else if(U.t>=u.rec){U.ph='';U.t=0}
}
// ---- DOMINIO: SANTUARIO MALÉVOLO ----
function sfxSuDom(){if(!sfxOk('sudom',800))return;sfxTone(55,28,2.6,0.28,'sawtooth');sfxTone(110,60,2.2,0.12,'triangle');sfxHiss('lowpass',200,1600,2.2,0.22,0.8);[0,0.35,0.7].forEach(d=>sfxTone(620,90,0.5,0.06,'sine',d))}
const suDomR=(U,D)=>D.r*(U.t<D.open?1-Math.pow(1-clamp(U.t/D.open,0,1),3):1); // radio actual: se expande rápido y se frena
function suStartDom(s,D){
 const U=s.ult;U.charge=0;U.ph='dom';U.t=0;U.cx=player.x;U.cy=player.y;U.nt=0;U.nf=0;U.trap=new Set();U.cb=new Set();U.dm=new Map();U.sl=[];U.pow=false;stats.shots++;
 rings.push({x:U.cx,y:U.cy,t:0,max:D.open,r0:30,r1:D.r,col:'255,40,60',w:10});rings.push({x:U.cx,y:U.cy,t:0,max:D.open*0.7,r0:20,r1:D.r*0.8,col:'255,255,255',w:4});
 shake=Math.max(shake,12);hitStop=Math.max(hitStop,0.08);banner={t:2.6,max:2.6,text:D.name,col:'#ff3b55'};sfxSuDom()}
function suDomTick(D,U){ // un corte: dmg/ticks a cada enemigo atrapado (55 cortes de 10 = 550)
 const per=D.dmg/D.ticks,P=CHARS.sukuna.passive;
 for(const e of U.trap){if(!e.health.alive||e.exploded)continue;
  const od=e.health.onDamage;e.health.onDamage=null; // cuenta como UN solo golpe de combo por enemigo (si no, 55 cortes inflarían el combo)
  const dm=e.health.damage(per);e.health.onDamage=od;if(dm>0){U.dm.set(e,(U.dm.get(e)||0)+dm);if(!U.cb.has(e)){U.cb.add(e);if(od)od(dm)}}
  if(!e.health.alive&&e.suMark){const hh=player.health;hh.heal(hh.max*P.heal);addDmg(player.x,player.y-player.r-8,'+'+Math.round(hh.max*P.heal),'#7dff9a')}
  U.sl.push({x:e.x,y:e.y,a:Math.random()*Math.PI,len:e.r*2.8+34,t:0,max:0.2,w:2.6});
  if(parts.length<100*Q.p)burst(e.x,e.y,'#ff3b4a',1)}
 for(let k=0;k<2;k++){const a=Math.random()*6.283,b=a+Math.PI+(Math.random()-0.5)*1.3;U.sl.push({x:U.cx+Math.cos(a)*D.r,y:U.cy+Math.sin(a)*D.r,x2:U.cx+Math.cos(b)*D.r,y2:U.cy+Math.sin(b)*D.r,t:0,max:0.24,w:3.8,big:1})} // cortes enormes que cruzan todo el dominio
 sfxSuCut()}
function suDomFlush(U){for(const[e,v]of U.dm){if(v>0)addDmg(e.x,e.y,Math.round(v),'#ff5a6a');U.dm.set(e,0)}} // los números de daño salen agrupados (si no serían 55 por enemigo)
function suDomUpdate(dt,C,s){
 const D=C.dom,U=s.ult,tEnd=D.open+D.dur+D.close,iv=D.dur/D.ticks,R=suDomR(U,D);
 player.speed=C.speed*0.7;shake=Math.max(shake,U.t<D.open?4:2.4);
 for(const e of enemies){if(!e.health.alive||e.exploded)continue;
  const dx=e.x-U.cx,dy=e.y-U.cy,d=Math.hypot(dx,dy)||1;
  if(U.t<D.open&&d<=R)U.trap.add(e); // la expansión atrapa a todo lo que toca
  if(U.trap.has(e)){const lim=Math.max(0,R-e.r*0.5);if(d>lim){e.x=U.cx+dx/d*lim;e.y=U.cy+dy/d*lim}} // inescapable
  else if(U.t>=D.open&&d<R+e.r){e.x=U.cx+dx/d*(R+e.r);e.y=U.cy+dy/d*(R+e.r)}} // la barrera cerrada tampoco deja entrar
 for(let i=ebullets.length-1;i>=0;i--){const b=ebullets[i];if(Math.hypot(b.x-U.cx,b.y-U.cy)<R)ebullets.splice(i,1)}
 if(U.t>=D.open){const target=Math.min(D.ticks,Math.floor((U.t-D.open)/iv)+1);while(U.nt<target){U.nt++;suDomTick(D,U)}}
 U.nf+=dt;if(U.nf>=0.7){U.nf=0;suDomFlush(U)}
 for(let i=U.sl.length-1;i>=0;i--){const q=U.sl[i];q.t+=dt;if(q.t>=q.max)U.sl.splice(i,1)}
 if(U.t>=tEnd){ // aseguramos los 55 cortes aunque haya habido un tirón de fps
  while(U.nt<D.ticks){U.nt++;suDomTick(D,U)}suDomFlush(U);
  if(U.trap.size)stats.hits++;
  rings.push({x:U.cx,y:U.cy,t:0,max:0.5,r0:D.r*0.9,r1:D.r*1.1,col:'255,40,60',w:6});
  U.ph='';U.t=0;U.trap=null;U.cb=null;U.dm=null;U.sl=[];player.speed=C.speed}}
function suDrawShrine(a,t){ // santuario (silueta con techos curvos y calavera de buey) sobre el centro
 ctx.save();ctx.globalAlpha=0.55*a;ctx.translate(0,-60);ctx.scale(1.25,1.25);
 ctx.shadowColor='#ff2a3a';ctx.shadowBlur=26;ctx.fillStyle='#07020a';ctx.strokeStyle='#ff3b55';ctx.lineWidth=2;
 ctx.fillRect(-150,-6,300,12);ctx.strokeRect(-150,-6,300,12);
 for(const x of[-110,-38,38,110]){ctx.fillRect(x-7,-110,14,106);ctx.strokeRect(x-7,-110,14,106)}
 ctx.beginPath();ctx.moveTo(-200,-96);ctx.quadraticCurveTo(-125,-104,-72,-150);ctx.lineTo(72,-150);ctx.quadraticCurveTo(125,-104,200,-96);ctx.lineTo(176,-84);ctx.lineTo(-176,-84);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillRect(-64,-196,128,46);ctx.strokeRect(-64,-196,128,46);
 ctx.beginPath();ctx.moveTo(-130,-190);ctx.quadraticCurveTo(-70,-196,-38,-246);ctx.lineTo(38,-246);ctx.quadraticCurveTo(70,-196,130,-190);ctx.lineTo(110,-178);ctx.lineTo(-110,-178);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.arc(0,-262,13,0,7);ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.moveTo(-13,-266);ctx.quadraticCurveTo(-34,-270,-38,-290);ctx.moveTo(13,-266);ctx.quadraticCurveTo(34,-270,38,-290);ctx.stroke();
 ctx.shadowBlur=0;ctx.fillStyle='#ff3b55';ctx.globalAlpha*=0.7+0.3*Math.sin(t*6);ctx.beginPath();ctx.arc(-5,-263,2.4,0,7);ctx.arc(5,-263,2.4,0,7);ctx.fill();
 ctx.restore()}
function suDrawDom(U,D){
 if(!U.sl)return;
 const tt=U.t,op=clamp(tt/D.open,0,1),cl=clamp((tt-D.open-D.dur)/D.close,0,1),al=1-cl,R=suDomR(U,D),now=performance.now()/1000;
 ctx.save();ctx.translate(U.cx,U.cy);
 ctx.save();ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.clip(); // interior: cielo y suelo rojo oscuro
 const g=ctx.createRadialGradient(0,0,R*0.1,0,0,R);g.addColorStop(0,'rgba(70,0,14,'+0.34*al+')');g.addColorStop(0.7,'rgba(28,0,8,'+0.5*al+')');g.addColorStop(1,'rgba(8,0,3,'+0.72*al+')');
 ctx.fillStyle=g;ctx.fillRect(-R,-R,R*2,R*2);
 ctx.strokeStyle='rgba(255,60,80,'+0.22*al+')';ctx.lineWidth=2;ctx.setLineDash([18,14]);ctx.lineDashOffset=-now*24;
 for(const f of[0.45,0.72]){ctx.beginPath();ctx.arc(0,0,R*f,0,7);ctx.stroke()}ctx.setLineDash([]);
 if(op>0.3)suDrawShrine(clamp((op-0.3)/0.7,0,1)*al,now);
 ctx.restore();
 // barrera
 ctx.save();ctx.globalAlpha=al;ctx.strokeStyle='#ff2a45';ctx.shadowColor='#ff1030';ctx.shadowBlur=30;ctx.lineWidth=9;ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.stroke();
 ctx.shadowBlur=0;ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=2;ctx.setLineDash([26,18]);ctx.lineDashOffset=now*40;ctx.beginPath();ctx.arc(0,0,Math.max(0,R-9),0,7);ctx.stroke();ctx.setLineDash([]);ctx.restore();
 ctx.restore();
 // cortes
 for(const q of U.sl){const f=1-q.t/q.max;let x1,y1,x2,y2;
  if(q.big){x1=q.x;y1=q.y;x2=q.x2;y2=q.y2}else{const c=Math.cos(q.a)*q.len/2,sn=Math.sin(q.a)*q.len/2;x1=q.x-c;y1=q.y-sn;x2=q.x+c;y2=q.y+sn}
  ctx.save();ctx.globalAlpha=Math.min(1,f*1.4);ctx.lineCap='round';ctx.strokeStyle='#000';ctx.lineWidth=q.w*3*f+2;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
  ctx.strokeStyle='#fff';ctx.lineWidth=q.w*f+0.8;ctx.stroke();ctx.restore()}}
function updateSukuna(dt,rdt){
 const s=player&&player.su;if(!s){suSlowV=1;return}
 suSlowV+=((s.ult.ph==='cast'&&player.health.alive?CHARS.sukuna.ult.worldSlow:1)-suSlowV)*Math.min(1,(rdt||dt)*6); // cámara lenta del mundo durante la carga
 const C=CHARS.sukuna,c=C.cut,u=C.ult,U=s.ult;
 for(let i=s.cuts.length-1;i>=0;i--){const k=s.cuts[i];k.t+=dt;
  if(!k.hit&&k.t>=k.c.warn){k.hit=true;suCutHit(s,k,k.c)}
  if(k.t>=k.c.warn+k.c.fade)s.cuts.splice(i,1)}
 if(!player.health.alive)return
 if(U.ph!==''){suUltUpdate(U.ph==='cast'&&rdt?rdt:dt,C,s);return}
 player.speed=C.speed;
 if(U.charge>=u.max&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight)){if(player.health.hp<=C.dom.hp)suStartDom(s,C.dom);else suStartUlt(s,u);return} // con ≤20 de vida: DOMINIO en vez de FUGA
 dt*=upAtkSpeed();
 if(s.cd>0)s.cd-=dt;
 if(s.sk.cd>0)s.sk.cd-=dt;
 {const k1=!!keys.Digit1;if(k1&&!s.p1&&s.sk.cd<=0){suCast(s,C,C.big,true);s.sk.cd=C.big.cd}s.p1=k1} // [1] Corte Mayor (flanco de subida)
 if(mouse.down&&s.cd<=0){suCast(s,C);s.cd=1/c.rate}
}

// ---- Dibujo ----
function suTaper(k,w){ // forma de lente: gruesa en el medio y de punta fina en los dos extremos
 const dx=k.bx-k.ax,dy=k.by-k.ay,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,n=14,top=[],bot=[];
 for(let i=0;i<=n;i++){const t=i/n,pr=Math.pow(Math.sin(Math.PI*t),0.85)*w/2,x=k.ax+dx*t,y=k.ay+dy*t;top.push([x+nx*pr,y+ny*pr]);bot.push([x-nx*pr,y-ny*pr])}
 ctx.beginPath();ctx.moveTo(top[0][0],top[0][1]);for(const p of top)ctx.lineTo(p[0],p[1]);for(let i=n;i>=0;i--)ctx.lineTo(bot[i][0],bot[i][1]);ctx.closePath()}
function suDrawCut(k,c){ // corte negro con contorno blanco y punta fina
 const p=k.t/c.warn;
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 if(!k.hit){ // aviso: una línea finita blanca que aparece donde va a caer el corte
  ctx.strokeStyle='rgba(255,255,255,'+(0.3+0.5*p)+')';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(k.x+(k.ax-k.x)*p,k.y+(k.ay-k.y)*p);ctx.lineTo(k.x+(k.bx-k.x)*p,k.y+(k.by-k.y)*p);ctx.stroke()}
 else{const f=1-Math.min(1,(k.t-c.warn)/c.fade),w=c.w*(0.45+0.55*f);
  ctx.globalAlpha=f;
  if(k.pow){ctx.shadowColor='#ff2a3a';ctx.shadowBlur=22} // corte potenciado por las marcas: resplandor rojo
  suTaper(k,w);ctx.fillStyle='#000';ctx.fill();
  ctx.shadowBlur=0;ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.stroke()}
 ctx.restore()}
function suDrawLane(g,U,u){ // pasillo de aviso: relleno degradado, bordes que corren y chevrones hacia adelante (el ancho marcado es el de la punta, que es lo que arrasa)
 const dx=Math.cos(U.dir),dy=Math.sin(U.dir),nx=-dy,ny=dx,t=performance.now()/1000,hw=u.headW/2,iw=u.w/2,L=1600,x0=g.hx,y0=g.hy,x1=x0+dx*L,y1=y0+dy*L;
 ctx.save();
 let gr=ctx.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,'rgba(255,90,30,'+(0.05+0.09*g.p)+')');gr.addColorStop(1,'rgba(255,90,30,0)');
 ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(x0+nx*hw,y0+ny*hw);ctx.lineTo(x1+nx*hw,y1+ny*hw);ctx.lineTo(x1-nx*hw,y1-ny*hw);ctx.lineTo(x0-nx*hw,y0-ny*hw);ctx.closePath();ctx.fill();
 gr=ctx.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,'rgba(255,110,40,'+(0.1+0.2*g.p)+')');gr.addColorStop(1,'rgba(255,110,40,0)');
 ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(x0+nx*iw,y0+ny*iw);ctx.lineTo(x1+nx*iw,y1+ny*iw);ctx.lineTo(x1-nx*iw,y1-ny*iw);ctx.lineTo(x0-nx*iw,y0-ny*iw);ctx.closePath();ctx.fill();
 ctx.strokeStyle='rgba(255,140,60,'+(0.25+0.4*g.p)+')';ctx.lineWidth=2;ctx.setLineDash([22,16]);ctx.lineDashOffset=-t*60;
 for(const k of[-1,1]){ctx.beginPath();ctx.moveTo(x0+nx*iw*k,y0+ny*iw*k);ctx.lineTo(x1+nx*iw*k,y1+ny*iw*k);ctx.stroke()}ctx.setLineDash([]);
 ctx.lineWidth=3;ctx.lineCap='round';ctx.lineJoin='round';
 for(let i=0;i<7;i++){const a=(t*0.9+i/7)%1,d=a*L,al=Math.sin(a*Math.PI)*(0.15+0.45*g.p),cx=x0+dx*d,cy=y0+dy*d,sz=iw*0.7;
  ctx.strokeStyle='rgba(255,190,90,'+al+')';ctx.beginPath();ctx.moveTo(cx-dx*sz*0.6+nx*sz,cy-dy*sz*0.6+ny*sz);ctx.lineTo(cx+dx*sz*0.3,cy+dy*sz*0.3);ctx.lineTo(cx-dx*sz*0.6-nx*sz,cy-dy*sz*0.6-ny*sz);ctx.stroke()}
 ctx.restore()}
function suDrawGather(g){ // chispas que se arremolinan hacia la mano de Sukuna mientras carga + resplandor que crece
 const t=performance.now()/1000,N=18;ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
 for(let i=0;i<N;i++){const ph=(t*(0.9+0.4*g.p)+i*0.618)%1,a=i*2.399+t*0.6,r=300*(1-ph)+16,al=Math.sin(ph*Math.PI)*(0.25+0.6*g.p),tl=24+20*(1-ph),a2=a+0.5*(1-ph);
  ctx.strokeStyle='rgba('+(i%3?'255,150,50':'255,225,150')+','+al+')';ctx.lineWidth=2+2*(1-ph);ctx.beginPath();ctx.moveTo(g.tx+Math.cos(a)*r,g.ty+Math.sin(a)*r);ctx.lineTo(g.tx+Math.cos(a2)*(r+tl),g.ty+Math.sin(a2)*(r+tl));ctx.stroke()}
 const pr=0.5+0.5*Math.sin(t*10),R=30+50*g.p+6*pr,gr=ctx.createRadialGradient(g.tx,g.ty,4,g.tx,g.ty,R);gr.addColorStop(0,'rgba(255,230,160,'+(0.2+0.5*g.p)+')');gr.addColorStop(1,'rgba(255,90,20,0)');
 ctx.fillStyle=gr;ctx.beginPath();ctx.arc(g.tx,g.ty,R,0,7);ctx.fill();ctx.restore()}
function suDrawBurnt(g,U,u){ // el camino que dejó la flecha: brasas que se van apagando
 const L=Math.hypot(g.tx-U.ox,g.ty-U.oy);if(L<8)return;
 ctx.save();ctx.globalCompositeOperation='lighter';
 const gr=ctx.createLinearGradient(g.tx,g.ty,U.ox,U.oy);gr.addColorStop(0,'rgba(255,100,30,.32)');gr.addColorStop(Math.min(1,500/L),'rgba(255,60,10,.10)');gr.addColorStop(1,'rgba(255,60,10,0)');
 ctx.strokeStyle=gr;ctx.lineWidth=u.w*0.9;ctx.lineCap='butt';ctx.beginPath();ctx.moveTo(g.tx,g.ty);ctx.lineTo(U.ox,U.oy);ctx.stroke();ctx.restore()}
function suDrawBow(g,u,dir){ // ondas de choque que salen de la punta
 const t=performance.now()/1000,dx=Math.cos(dir),dy=Math.sin(dir),r=170;ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
 for(let k=0;k<3;k++){const ph=(t*3+k/3)%1,d=30+ph*170,half=0.9-0.35*ph;ctx.strokeStyle='rgba(255,200,120,'+(1-ph)*0.55+')';ctx.lineWidth=5*(1-ph)+1.5;ctx.beginPath();ctx.arc(g.hx+dx*(d-r),g.hy+dy*(d-r),r,dir-half,dir+half);ctx.stroke()}
 ctx.restore()}
function suScreenFx(s,u){ // en pantalla: viñeta de calor mientras carga y vuela, y destello blanco al salir la FUGA
 const U=s.ult;let a=0;if(U.ph==='cast')a=0.05+0.2*suArrowGeom(s,u).p;else if(U.ph==='fly')a=0.12;
 if(a<=0&&!(U.ph==='fly'&&U.t<0.2))return;
 ctx.save();
 if(a>0){const g=ctx.createRadialGradient(W/2,H/2,H*0.32,W/2,H/2,H*0.9);g.addColorStop(0,'rgba(255,70,10,0)');g.addColorStop(1,'rgba(255,70,10,'+a+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
 if(U.ph==='fly'&&U.t<0.2){ctx.fillStyle='rgba(255,240,210,'+0.45*(1-U.t/0.2)+')';ctx.fillRect(0,0,W,H)}
 ctx.restore()}
function suDrawArrow(g,u,dir,fade){
 const t=performance.now()/1000,dx=Math.cos(dir),dy=Math.sin(dir),nx=-dy,ny=dx,L=g.len,w=u.w*0.5,hw=u.headW*0.5,hl=Math.min(u.headLen,L);
 const P=(a,b)=>[g.tx+dx*a+nx*b,g.ty+dy*a+ny*b]; // a: a lo largo de la flecha · b: hacia el costado
 ctx.save();ctx.globalAlpha=fade;ctx.globalCompositeOperation='lighter';
 // resplandor general
 const mx=(g.tx+g.hx)/2,my=(g.ty+g.hy)/2,gr=ctx.createRadialGradient(mx,my,0,mx,my,L*0.55+hw);gr.addColorStop(0,'rgba(255,120,30,0.28)');gr.addColorStop(1,'rgba(255,60,0,0)');
 ctx.fillStyle=gr;ctx.beginPath();ctx.arc(mx,my,L*0.55+hw,0,7);ctx.fill();
 // llamas: tres capas (rojo → naranja → amarillo blanco) con borde que ondula
 const layers=[[1.08,'rgba(110,15,5,0.55)','source-over'],[1,'rgba(220,40,10,0.55)'],[0.68,'rgba(255,130,30,0.65)'],[0.38,'rgba(255,235,170,0.9)']]; // la primera capa es una base roja oscura (sin brillo aditivo) para que la flecha se lea también sobre el pasto claro
 for(const [sc,col,cm] of layers){
  ctx.globalCompositeOperation=cm||'lighter';ctx.fillStyle=col;ctx.beginPath();
  let q=P(0,0);ctx.moveTo(q[0],q[1]);
  const bodyL=L-hl,n=12;
  for(let i=0;i<=n;i++){const a=bodyL*i/n,wob=Math.sin(t*14+i*1.7)*w*0.35;q=P(a,(w+wob)*sc);ctx.lineTo(q[0],q[1])}
  q=P(bodyL,hw*sc);ctx.lineTo(q[0],q[1]);q=P(L+8*sc,0);ctx.lineTo(q[0],q[1]);q=P(bodyL,-hw*sc);ctx.lineTo(q[0],q[1]);
  for(let i=n;i>=0;i--){const a=bodyL*i/n,wob=Math.sin(t*14+i*1.3+2)*w*0.35;q=P(a,-(w+wob)*sc);ctx.lineTo(q[0],q[1])}
  ctx.closePath();ctx.fill()}
 // hebras de fuego que se enroscan por el cuerpo y núcleo blanco-caliente (visual)
 const bl=Math.max(0,L-hl);
 for(let k=0;k<2;k++){ctx.strokeStyle=k?'rgba(255,215,130,0.8)':'rgba(255,255,230,0.7)';ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<=16;i++){const a=bl*i/16,q=P(a,Math.sin(a*0.028-t*11+k*Math.PI)*w*0.8);if(i)ctx.lineTo(q[0],q[1]);else ctx.moveTo(q[0],q[1])}ctx.stroke()}
 ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,245,210,0.6)';ctx.beginPath();let c0=P(0,w*0.09);ctx.moveTo(c0[0],c0[1]);c0=P(bl,hw*0.16);ctx.lineTo(c0[0],c0[1]);c0=P(L+6,0);ctx.lineTo(c0[0],c0[1]);c0=P(bl,-hw*0.16);ctx.lineTo(c0[0],c0[1]);c0=P(0,-w*0.09);ctx.lineTo(c0[0],c0[1]);ctx.closePath();ctx.fill();
 // plumas de fuego en la cola
 ctx.strokeStyle='rgba(255,170,60,0.8)';ctx.lineWidth=4;ctx.lineCap='round';
 for(const sgn of[-1,1]){for(let k=0;k<2;k++){const a0=14+k*18,a1=a0-16+Math.sin(t*18+k)*3,b1=sgn*(w+16);let p0=P(a0,sgn*w*0.4),p1=P(a1,b1);ctx.beginPath();ctx.moveTo(p0[0],p0[1]);ctx.lineTo(p1[0],p1[1]);ctx.stroke()}}
 ctx.restore()}
function drawSu(){
 const s=player.su;if(!s)return;
 for(const e of enemies){if(!e.suMark||!e.health.alive)continue;const mx=e.x,my=e.y-e.r-12;ctx.save();ctx.strokeStyle='#ff2a3a';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(mx-6,my-6);ctx.lineTo(mx+6,my+6);ctx.moveTo(mx+6,my-6);ctx.lineTo(mx-6,my+6);ctx.stroke();ctx.restore()} // enemigo marcado
 for(const k of s.cuts)suDrawCut(k,k.c);
 const U=s.ult,u=CHARS.sukuna.ult;
 if(U.ph==='dom')suDrawDom(U,CHARS.sukuna.dom);
 if(U.ph==='cast'||U.ph==='fly'){
  const g=suArrowGeom(s,u);
  if(U.ph==='cast'){suDrawLane(g,U,u);suDrawGather(g)} // aviso en el suelo + chispas que se juntan
  else suDrawBurnt(g,U,u); // camino de brasas que deja al pasar
  suDrawArrow(g,u,U.dir,1);
  if(U.ph==='fly')suDrawBow(g,u,U.dir)}}
function drawSuHud(){
 const s=player.su,u=CHARS.sukuna.ult,U=s.ult,B=CHARS.sukuna.big,rdy=s.sk.cd<=0,bx=W/2-270,by=H-52;
 suScreenFx(s,u);
 ctx.save();ctx.fillStyle='rgba(10,12,18,.8)';ctx.fillRect(bx,by,64,26);
 if(!rdy){ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(bx,by,64*(1-s.sk.cd/B.cd),26)}
 ctx.strokeStyle=rdy?'#ffffff':'#667';ctx.lineWidth=2;ctx.strokeRect(bx,by,64,26);
 // pasiva: 3 marcas (se llenan de a 1 cada 5 impactos) y progreso
 for(let i=0;i<3;i++){const x=bx+82+i*20,on=i<s.marks;ctx.beginPath();ctx.moveTo(x,by+1);ctx.lineTo(x+8,by+13);ctx.lineTo(x,by+25);ctx.lineTo(x-8,by+13);ctx.closePath();ctx.fillStyle=on?'#ff2a3a':'rgba(10,12,18,.8)';ctx.fill();ctx.strokeStyle=on?'#fff':'#667';ctx.lineWidth=2;ctx.stroke()}
 if(s.marks<3){ctx.fillStyle='#aab';ctx.font='11px system-ui';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(s.imp+'/'+CHARS.sukuna.passive.every,bx+144,by+13)}else{ctx.fillStyle='#ff6a6a';ctx.font='bold 11px system-ui';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText('+30%',bx+144,by+13)}
 ctx.fillStyle=rdy?'#fff':'#99a';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('[1] '+(rdy?'LISTO':Math.ceil(s.sk.cd)+'s'),bx+32,by+13);ctx.restore();
 const D=CHARS.sukuna.dom;
 if(U.ph===''){drawChargeBar(player.health.hp<=D.hp?Object.assign({},u,{name:D.name,theme:D.theme}):u,U.charge);return} // con ≤20 de vida la barra anuncia el DOMINIO
 const isD=U.ph==='dom',frac=isD?Math.min(1,U.t/(D.open+D.dur+D.close)):U.ph==='cast'?Math.min(1,U.t/U.dur):U.ph==='fly'?Math.min(1,U.s/u.maxDist):1-Math.min(1,U.t/u.rec);
 const text=isD?'¡EXPANSIÓN DE DOMINIO!':U.ph==='cast'?'FORMANDO LA FLECHA…':U.ph==='fly'?'¡FUGA!':'';
 const th=isD?D.theme:u.theme;
 drawUltBar(isD?D.name:u.name,th,true,(bx,by,bw,bh)=>{ctx.fillStyle='#2a3142';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=th.fill;ctx.fillRect(bx,by,bw*frac,bh)},text,'#fff')}
