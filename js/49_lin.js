// ---- LIN (charId 'lin') · Cadena de las Cuatro Formas ----
// Mantener clic encadena: 1 Puño del dragón · 2 Golpe circular · 3 Codo ascendente · 4 Impacto del sello. La ulti está más abajo.
// Todos los números aquí. dur = segundos que dura el golpe · hit = momento en que pega · step = píxeles que avanza
const LN={reset:0.6,seq:[
 {name:'Puño del dragón', dur:0.26,hit:0.09,step:34,dmg:12,reach:62,half:0.45,push:260},
 {name:'Golpe circular',  dur:0.42,hit:0.08,end:0.32,step:22,dmg:10,reach:66,push:200},
 {name:'Codo ascendente', dur:0.36,hit:0.13,step:18,dmg:28,reach:40,half:0.8},
 {name:'Impacto del sello',dur:0.62,hit:0.26,step:40,dmg:24,reach:175,half:0.85,push:620,wave:0.2}]};
const lnInit=()=>({k:0,st:null,idle:0,air:[],fx:[],sp:[],pose:null,from:null,key:null,since:0,ult:{charge:0},u:null});
const lnOk=e=>xhAlive(e)&&!e.pz;
const lnDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
function lnHurt(e,d,col){if(xhHit(e,d,col)>0){stats.hits++;burst(e.x,e.y,col,4);
 const U=player.ext.ult,u=CHARS.lin.ult;U.charge=Math.min(u.max,U.charge+u.perHit)}}
// enemigos dentro de un cono delante del jugador (reach se mide desde el borde del cuerpo)
function lnCone(a,reach,half){return enemies.filter(e=>{if(!lnOk(e))return false;const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy);
 return d-e.r-player.r<=reach&&(d<e.r+player.r+6||Math.abs(lnDiff(Math.atan2(dy,dx),a))<=half+Math.asin(Math.min(1,e.r/(d||1))))})}
// avance del cuerpo: en pasos cortos, respeta paredes y se frena antes de chocar un enemigo
function lnStep(a,d){
 const n=Math.ceil(Math.abs(d)/6)||1;
 for(let i=0;i<n;i++){
  const x=player.x+Math.cos(a)*d/n,y=player.y+Math.sin(a)*d/n;
  if(d>0&&enemies.some(e=>lnOk(e)&&Math.hypot(e.x-x,e.y-y)<e.r+player.r+4))return;
  player.x=clamp(x,player.r,WW-player.r);player.y=clamp(y,player.r,WH-player.r);pushOut(player);
 }
}
function lnStart(z){
 z.st={k:z.k,t:0,a:player.ang,side:z.k===1?1:-1,done:false,hit:new Set(),moved:0};
 z.k=(z.k+1)%LN.seq.length;stats.shots++;
 sfxHiss('bandpass',[2600,1400,900,500][z.st.k],[900,2600,2400,1800][z.st.k],0.12,0.08,1);
}
function lnImpact(z,s){
 const S=LN.seq[s.k],c=Math.cos(s.a),n=Math.sin(s.a);
 if(s.k===0){ // un solo objetivo: el más cercano
  const e=lnCone(s.a,S.reach,S.half).sort((p,q)=>Math.hypot(p.x-player.x,p.y-player.y)-Math.hypot(q.x-player.x,q.y-player.y))[0];
  if(!e)return;lnHurt(e,S.dmg,'#fff1c9');xhPush(e,c*S.push,n*S.push,0.12);z.fx.push({x:e.x,y:e.y,a:s.a,t:0});
 }else if(s.k===2){
  const L=CHARS.sanji.kick.lift;
  for(const e of lnCone(s.a,S.reach,S.half)){lnHurt(e,S.dmg,'#ffd27a');
   if(!e.t.boss&&!e.bo&&e.r<=L.maxR&&xhAlive(e)){e.sjAir=L.dur;z.air.push(e)}}
  shake=Math.max(shake,4);hitStop=Math.max(hitStop,0.025);sfxTone(180,60,0.14,0.13,'square');
 }else if(s.k===3){
  shake=Math.max(shake,7);hitStop=Math.max(hitStop,0.03);sfxTone(130,40,0.35,0.2,'sine');
 }
}
function lnUpdate(dt){
 const z=player&&player.ext;if(charId!=='lin'||!z||!player.health.alive)return;
 // levantados por el codo (usa la misma altura que la patada de Sanji)
 for(let i=z.air.length-1;i>=0;i--){const e=z.air[i];e.sjAir-=dt;if(e.sjAir<=0||!e.health.alive){e.sjAir=0;z.air.splice(i,1)}}
 for(const p of z.sp){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const f=Math.exp(-dt*2.5);p.vx*=f;p.vy*=f}z.sp=z.sp.filter(p=>p.t<p.max);
 for(const f of z.fx)f.t+=dt;z.fx=z.fx.filter(f=>f.t<0.18);
 if(z.u){luUpdate(z,dt);return} // durante la ulti no hay ataque normal
 if(z.ult.charge>=CHARS.lin.ult.max&&!over&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight)){luCast(z);return}
 if(!z.st){
  if(mouse.down&&!over){lnStart(z);z.idle=0}else if((z.idle+=dt)>LN.reset)z.k=0;
  return;
 }
 const s=z.st,S=LN.seq[s.k];s.t+=dt*upAtkSpeed();
 // cada golpe se desplaza distinto
 const p=Math.min(1,s.t/(s.k===1?S.end:S.hit+0.04));
 if(s.k===3){ // toma impulso hacia atrás y después entra
  const q=s.t/S.hit,pos=q<0.7?-16*smooth(q/0.7):-16+(S.step+16)*easeOut(luClamp((q-0.7)/0.3));
  lnStep(s.a,pos-s.moved);s.moved=pos;
 }else{
  const pos=S.step*easeOut(p),dir=s.k===1?s.a+0.9*(1-p):s.a; // el giro entra en curva
  lnStep(dir,pos-s.moved);s.moved=pos;
 }
 if(!s.done&&s.t>=S.hit){s.done=true;lnImpact(z,s)}
 if(s.k===1&&s.t>=S.hit){ // barrido: pega según pasa la pierna, no todo a la vez
  const swept=Math.min(1,(s.t-S.hit)/(S.end-S.hit))*6.283;
  for(const e of enemies){
   if(!lnOk(e)||s.hit.has(e))continue;const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy)||1;
   if(d-e.r-player.r>S.reach)continue;
   if(((Math.atan2(dy,dx)-(s.a-2)+12.566)%6.283)>swept)continue;
   s.hit.add(e);lnHurt(e,S.dmg,'#ff9d7a');xhPush(e,dx/d*S.push,dy/d*S.push,0.12);
  }
 }
 if(s.k===3&&s.done){ // onda en abanico que avanza
  const r=S.reach*Math.min(1,(s.t-S.hit)/S.wave);
  for(const e of lnCone(s.a,r,S.half)){if(s.hit.has(e))continue;s.hit.add(e);
   lnHurt(e,S.dmg,'#ff6b4a');const d=Math.hypot(e.x-player.x,e.y-player.y)||1;xhPush(e,(e.x-player.x)/d*S.push,(e.y-player.y)/d*S.push,0.18);xhStun(e,0.35)}
 }
 if(s.t>=S.dur)z.st=null;
}
// ---- ULTI: DANZA DEL DRAGÓN DORADO ----
// Lin se planta y abre los brazos → sube la tinta → nace el dragón → vuela en espiral hasta el cursor → vuelve → sello final.
const LU={pose:0.6,form:0.55,fly:2.3,back:0.55,boom:0.65,      // duración de cada fase (s)
 minD:280,maxD:640,turns:3,spiral:190,                           // recorrido
 bodyR:80,dmg:85,bossDmg:30,bossEvery:0.25,                      // golpes del dragón (cabeza y cuerpo)
 len:100,                                                        // largo del cuerpo (puntos de 8 px)
 pullR:170,pull:230,                                             // arrastre (px/s), solo enemigos normales
 boomR:250,boomDmg:80,invul:true};                               // invul: no recibe daño mientras dura
const LU_ORDER=['pose','form','fly','back','boom'];
const luClamp=v=>Math.max(0,Math.min(1,v));
function luCast(z){
 const dx=xhMx()-player.x,dy=xhMy()-player.y,a=Math.atan2(dy,dx),d=Math.max(LU.minD,Math.min(LU.maxD,Math.hypot(dx,dy)));
 z.st=null;z.k=0;z.ult.charge=0;
 z.u={ph:'pose',t:0,a,x:player.x,y:player.y,tx:clamp(player.x+Math.cos(a)*d,0,WW),ty:clamp(player.y+Math.sin(a)*d,0,WH),cd:new Map(),cx:player.x,cy:player.y,tr:[],hg:a+1.571};
 for(let i=0;i<=70;i++)z.u.tr.push(luCoilPt(z.u,i/70));
 sfxUlt();
}
// posición de la cabeza a lo largo de la espiral (k de 0 a 1): empieza en Lin y termina en el cursor
function luPath(U,k){
 const e=smooth(luClamp(k)),r=LU.spiral*Math.sin(Math.PI*e),g=U.a+Math.PI+e*LU.turns*6.283;
 return[U.x+(U.tx-U.x)*e+(Math.cos(g)-Math.cos(U.a+Math.PI)*(1-e))*r,U.y+(U.ty-U.y)*e+(Math.sin(g)-Math.sin(U.a+Math.PI)*(1-e))*r];
}
function luHit(U,e,d){if(xhHit(e,d,'#ffd27a')>0){stats.hits++;burst(e.x,e.y,'#fff1c9',5);burst(e.x,e.y,'#1c2b33',4)}} // la ulti no se recarga sola
function luStrike(U,dt,drag){
 for(const [e,t] of U.cd)U.cd.set(e,t-dt);
 const body=luSpine(U,LU.len); // la zona de golpe es exactamente el dragón que se ve
 for(const e of enemies){
  if(!lnOk(e))continue;const dx=U.cx-e.x,dy=U.cy-e.y,d=Math.hypot(dx,dy)||1,boss=!!e.t.boss;
  if(drag&&!boss&&!e.t.still&&d<LU.pullR){const m=Math.min(d,LU.pull*dt);e.x=clamp(e.x+dx/d*m,e.r,WW-e.r);e.y=clamp(e.y+dy/d*m,e.r,WH-e.r);pushOut(e)}
  let touch=d<=LU.bodyR+e.r; // también pega el cuerpo
  for(let i=8;!touch&&i<body.length;i+=5)touch=Math.hypot(e.x-body[i][0],e.y-body[i][1])<=30+e.r;
  if(!touch)continue;
  if(boss){if((U.cd.get(e)||0)<=0){U.cd.set(e,LU.bossEvery);luHit(U,e,LU.bossDmg)}} // jefes: todos los golpes posibles
  else if(!U.cd.has(e)){U.cd.set(e,99);luHit(U,e,LU.dmg)}                            // normales: un golpe fuerte
 }
}
function luUpdate(z,dt){
 const U=z.u;player.x=U.x;player.y=U.y;player.vx=0;player.vy=0; // plantado
 U.t+=dt;
 if(U.ph==='form'){const u=1-smooth(luClamp(U.t/LU.form));[U.cx,U.cy]=luCoilPt(U,u);U.tr=Array.from({length:70},(_,i)=>luCoilPt(U,u+(i+1)/70))}
 if(U.ph==='fly'){
  // en pasos cortos para que no se saltee enemigos con pocos FPS
  const n=Math.ceil(dt/0.012);
  for(let i=1;i<=n;i++){[U.cx,U.cy]=luPath(U,(U.t-dt+dt*i/n)/LU.fly);luPush(U);luStrike(U,dt/n,true)}
 }else if(U.ph==='back'){
  const n=Math.ceil(dt/0.012);
  for(let i=1;i<=n;i++){const k=smooth(luClamp((U.t-dt+dt*i/n)/LU.back));const b=Math.sin(Math.PI*k)*130;U.cx=U.tx+(U.x-U.tx)*k-Math.sin(U.a)*b;U.cy=U.ty+(U.y-U.ty)*k+Math.cos(U.a)*b;luPush(U);luStrike(U,dt/n,false)}
 }
 { // ángulo de la cabeza suavizado y brasas
  const sp=luSpine(U,4);if(sp.length>3&&Math.hypot(U.cx-sp[3][0],U.cy-sp[3][1])>6){const g=Math.atan2(U.cy-sp[3][1],U.cx-sp[3][0]);U.hg+=lnDiff(g,U.hg)*(1-Math.exp(-dt*16))}
  if(U.ph==='fly'||U.ph==='back'){const all=luSpine(U,LU.len);for(U.em=(U.em||0)+dt*70;U.em>=1;U.em--){const q=all[Math.floor(Math.random()*all.length)];luSpark(z,q[0],q[1],50,0.7,7)}}
 }
 if(U.t<LU[U.ph])return;
 const next=LU_ORDER[LU_ORDER.indexOf(U.ph)+1];
 if(!next){z.u=null;return}
 U.ph=next;U.t=0;
 if(next==='fly'){sfxHiss('bandpass',400,3000,0.7,0.2,1);sfxTone(520,1040,0.5,0.12,'triangle')}
 if(next==='boom'){
  for(const e of enemies){if(lnOk(e)&&Math.hypot(e.x-U.x,e.y-U.y)<=LU.boomR+e.r){luHit(U,e,LU.boomDmg);xhPush(e,(e.x-U.x)*3,(e.y-U.y)*3,0.2)}}
  for(let i=0;i<50;i++)luSpark(z,U.x,U.y,430,0.9,11);
  shake=Math.max(shake,16);hitStop=Math.max(hitStop,0.05);burst(U.x,U.y,'#d8432f',30);burst(U.x,U.y,'#fff1c9',30);
  sfxTone(110,30,0.7,0.26,'sine');sfxHiss('lowpass',2200,150,0.6,0.25,1);
 }
}
// ---- Dibujo de la ulti ----
// Dragón dorado: el rastro de la cabeza (U.tr) se remuestrea en cada cuadro, así el cuerpo se desliza sin saltos
function luCoilPt(U,u){const r=135*Math.sin(Math.min(1,u/0.55)*1.571),g=U.a+Math.PI-u*9;return[U.x+Math.cos(g)*r,U.y+Math.sin(g)*r]} // u=0: sobre Lin
function luPush(U){
 const[hx,hy]=U.tr[0];if(Math.hypot(U.cx-hx,U.cy-hy)<3)return;
 U.tr.unshift([U.cx,U.cy]);if(U.tr.length>320)U.tr.length=320;
}
// n puntos separados exactamente 8 px, empezando en la cabeza
function luSpine(U,n){
 const out=[[U.cx,U.cy]];let px=U.cx,py=U.cy,need=8;
 for(const[x,y]of U.tr){
  let d=Math.hypot(x-px,y-py);
  while(d>=need&&out.length<n){const k=need/d;px+=(x-px)*k;py+=(y-py)*k;out.push([px,py]);d-=need;need=8}
  need-=d;px=x;py=y;if(out.length>=n)break;
 }
 return out;
}
function luCurve(p,move){ // línea suave que pasa entre los puntos
 ctx[move?'moveTo':'lineTo'](p[0][0],p[0][1]);
 for(let i=1;i<p.length-1;i++)ctx.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);
 ctx.lineTo(p[p.length-1][0],p[p.length-1][1]);
}
function luStroke(pts,w,col){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();luCurve(pts,true);ctx.stroke()}
function luBlob(col,x,y,segs,line){ // forma curva: segs = [cx,cy,x,y]
 ctx.beginPath();ctx.moveTo(x,y);for(const s of segs)ctx.quadraticCurveTo(...s);ctx.closePath();ctx.fillStyle=col;ctx.fill();
 if(line){ctx.strokeStyle=line;ctx.lineWidth=2.5;ctx.stroke()}
}
function luBody(sp,now){
 const N=sp.length;if(N<4)return;
 const nor=(p,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(N-1,i+1)],dx=a[0]-b[0],dy=a[1]-b[1],L=Math.hypot(dx,dy)||1;return[-dy/L,dx/L,Math.atan2(dy,dx)]};
 // ondulación que recorre el cuerpo de la cabeza a la cola
 const pts=sp.map((p,i)=>{const[nx,ny]=nor(sp,i),o=Math.sin(i*0.2-now*7)*8*Math.min(1,i/14);return[p[0]+nx*o,p[1]+ny*o]});
 const wid=i=>(21*Math.pow(1-i/LU.len,0.6)+2)*Math.min(1,(N-i)/10+0.15);
 const side=(f)=>pts.map((p,i)=>{const[nx,ny]=nor(pts,i);return[p[0]+nx*wid(i)*f,p[1]+ny*wid(i)*f]});
 const ribbon=(f0,f1,col,line)=>{ctx.beginPath();luCurve(side(f0),true);luCurve(side(f1).reverse(),false);ctx.closePath();
  if(line){ctx.strokeStyle=line;ctx.lineWidth=5;ctx.stroke()}ctx.fillStyle=col;ctx.fill()};
 ctx.lineCap='round';ctx.lineJoin='round';
 luStroke(pts,78,'rgba(255,190,60,.08)');luStroke(pts,58,'rgba(255,205,90,.12)'); // halo suave
 const at=(i,fn)=>{const[, ,g]=nor(pts,i);ctx.save();ctx.translate(pts[i][0],pts[i][1]);ctx.rotate(g);fn(wid(i));ctx.restore()};
 for(const i of[13,56])if(i<N-3)for(const m of[-1,1])at(i,w=>{const s=Math.sin(now*8+i+m)*9; // patas
  ctx.scale(1,m);const leg=[[2,w*0.6],[-18+s,w+14],[4+s,w+26],[14+s,w+28]];luStroke(leg,14,'#4a2a08');luStroke(leg,9,'#f4b836');
  for(const c of[-0.6,0.15,0.9])luStroke([[14+s,w+28],[14+s+Math.cos(c)*9,w+28+Math.sin(c)*9],[14+s+Math.cos(c+0.5)*15,w+28+Math.sin(c+0.5)*15]],3.5,'#fff3c4')});
 for(let i=N-4;i>3;i-=4)at(i,w=>{const f=Math.sin(now*9-i*0.45)*5; // crestas de fuego
  for(const m of[-1,1]){ctx.save();ctx.scale(1,m);luBlob('#ee6a2c',11,w*0.7,[[0,w+5,-20-f,w+14+f],[-8,w+2,-10,w*0.6]]);luBlob('#ffc04a',6,w*0.7,[[0,w+2,-11-f,w+7+f*0.6],[-5,w,-6,w*0.6]]);ctx.restore()}});
 ribbon(1,-1,'#eeaa24','#4a2a08');ribbon(0.62,-0.62,'#f8c440');ribbon(0.24,-0.24,'#ffe79a');
 ctx.strokeStyle='rgba(150,86,8,.7)';ctx.lineWidth=1.8;
 for(let i=3;i<N-5;i+=2)at(i,w=>{for(const y of[-0.55,0.55]){ctx.beginPath();ctx.arc(2,y*w,w*0.34,2,4.3);ctx.stroke()}}); // escamas
 at(N-2,()=>{for(const a of[-1,1,0]){const f=Math.sin(now*9+a*2)*9;luBlob(a?'#ee6a2c':'#ffd766',6,-4,[[-18,a*26-6,-46+Math.abs(a)*10,a*30+f],[-20,a*8+4,6,4]])}});
}
function luHead(x,y,ang,s,now){
 ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.scale(s,s);ctx.lineCap='round';ctx.lineJoin='round';
 const jaw=6+4*Math.sin(now*6);
 for(const m of[-1,1]){ctx.save();ctx.scale(1,m);
  for(let i=3;i>=0;i--){const f=Math.sin(now*9+i*1.5+m)*6; // melena
   luBlob(i%2?'#ffd766':'#ee6a2c',8-i*6,13,[[-16-i*6,34+i*4,-48-i*9,24+i*9+f],[-24-i*5,14+i*3,-10-i*5,5]])}
  const horn=[[-4,15],[-24,30],[-44,34],[-68,32]];luStroke(horn,9,'#4a2a08');luStroke(horn,5,'#fff3c4');luStroke([[-30,32],[-38,42],[-42,52]],4,'#fff3c4');
  const w=Math.sin(now*5+m*1.3)*10,v=Math.sin(now*5+m*1.3-1.4)*13;ctx.strokeStyle='#ffe9a3';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(48,10);ctx.bezierCurveTo(60,46+w,8,44+v,-44,62+w);ctx.stroke(); // bigote
  luBlob('#f4b836',-16,0,[[-20,24,0,23],[18,27,28,14],[46,jaw+13,64,jaw+3],[54,jaw-5,22,3]],'#4a2a08');
  for(const px of[33,44,54])luBlob('#fffdf0',px,jaw,[[px+2,jaw-9,px+3,jaw-9],[px+6,jaw-4,px+7,jaw]]);
  ctx.fillStyle='#fffdf0';ctx.beginPath();ctx.ellipse(16,13,8,6,0.35,0,7);ctx.fill();ctx.fillStyle='#b3241a';ctx.beginPath();ctx.arc(19,13,3.5,0,7);ctx.fill();
  luStroke([[4,6],[18,3],[30,10]],4,'#a8660f');ctx.fillStyle='#4a2a08';ctx.beginPath();ctx.arc(56,jaw,2.4,0,7);ctx.fill();ctx.restore()}
 luBlob('#eeaa24',-14,-9,[[20,-12,48,-5],[60,0,48,5],[20,12,-14,9],[-6,0,-14,-9]]);luStroke([[-8,0],[20,0],[46,0]],5,'#ffe79a');
 ctx.restore();
}
function luDragon(U,s,alpha,n){
 if(n<4||alpha<=0)return;const now=performance.now()/1000;
 ctx.save();ctx.globalAlpha=alpha;luBody(luSpine(U,Math.floor(n)),now);luHead(U.cx,U.cy,U.hg,s,now);ctx.restore();
}
// ---- Brasas y destellos (un solo sprite con brillo, muy barato de dibujar) ----
let luGlowImg=null;
function luGlow(x,y,r,a){
 if(!luGlowImg){luGlowImg=document.createElement('canvas');luGlowImg.width=luGlowImg.height=64;const c=luGlowImg.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'rgba(255,250,220,1)');g.addColorStop(0.3,'rgba(255,200,80,.7)');g.addColorStop(1,'rgba(255,140,30,0)');c.fillStyle=g;c.fillRect(0,0,64,64)}
 ctx.globalAlpha=a;ctx.drawImage(luGlowImg,x-r,y-r,r*2,r*2);
}
function luSpark(z,x,y,speed,life,size){const g=Math.random()*6.283,v=speed*(0.3+Math.random()*0.7);if(z.sp.length<140*Q.p)z.sp.push({x,y,vx:Math.cos(g)*v,vy:Math.sin(g)*v-20,t:0,max:life*(0.6+Math.random()*0.6),s:size})}
function luSparks(z){ctx.save();ctx.globalCompositeOperation='lighter';for(const p of z.sp){const k=1-p.t/p.max;luGlow(p.x,p.y,p.s*(0.4+k),k)}ctx.restore()}
function luDraw(z){
 const U=z.u,R=player.r,now=performance.now()/1000,tot=LU_ORDER.indexOf(U.ph),k=luClamp(U.t/LU[U.ph]);
 ctx.save();ctx.lineCap='round';
 const dark=U.ph==='pose'?smooth(k):U.ph==='boom'?1-smooth(k):1; // la arena se oscurece y se aclara de a poco
 ctx.fillStyle='rgba(12,20,28,'+0.38*dark+')';ctx.fillRect(player.x-W*1.5,player.y-H*1.5,W*3,H*3);
 if(tot<4){ // charco de tinta, pinceladas que suben y brazos abiertos
  const grow=U.ph==='pose'?easeOut(k):1,fade=U.ph==='back'?1-smooth(k)*0.6:1;
  ctx.fillStyle='rgba(28,43,51,'+0.6*fade+')';ctx.beginPath();ctx.ellipse(U.x,U.y+8,70*grow,42*grow,0,0,7);ctx.fill();
  for(let i=0;i<22;i++){const p=(now*0.7+i*0.618)%1,x=U.x+Math.cos(i*2.4)*(24+i%5*12),y=U.y+Math.sin(i*2.4)*(16+i%4*8)-p*70,a=Math.sin(Math.PI*p)*grow*fade;
   lnLine(x,y,x,y-6-14*(1-p),5*(1-p)+0.5,i%3?'rgba(28,43,51,'+a+')':'rgba(255,210,122,'+a+')')}
  const side=U.a+1.571;
  for(const m of[-1,1]){const ex=U.x+Math.cos(side)*m*(R+26*grow),ey=U.y+Math.sin(side)*m*(R+26*grow);
   lnLine(U.x+Math.cos(side)*m*R*0.7,U.y+Math.sin(side)*m*R*0.7,ex,ey,11,'#2f6f6a');lnFist(ex,ey,8)}
 }
 ctx.save();ctx.globalCompositeOperation='lighter';
 if(U.ph==='pose')luGlow(U.x,U.y,40+70*smooth(k),0.5*smooth(k));
 if(U.ph==='form')luGlow(U.x,U.y,110+60*Math.sin(Math.PI*k),0.5*(1-k*0.6));
 ctx.restore();
 if(U.ph==='form')luDragon(U,0.6+0.7*easeOut(k),smooth(luClamp(k*2.5)),6+(LU.len-6)*smooth(k));
 if(U.ph==='fly'||U.ph==='back')luDragon(U,1.3,1,LU.len);
 if(U.ph==='boom'){
  const e=easeOut(luClamp(k*1.8)),fade=1-smooth(luClamp((k-0.4)/0.6)),r=LU.boomR*e;
  luDragon(U,1.3*(1-smooth(luClamp(k*2.5))),1-smooth(luClamp(k*2.2)),LU.len*(1-k*2.5)); // el cuerpo entra en el sello
  ctx.save();ctx.globalAlpha=fade;ctx.translate(U.x,U.y);
  const q=luClamp(k*3.2)-1,back=1+2.7*q*q*q+1.7*q*q,h=LU.boomR*0.6*(1.8-0.8*back);ctx.rotate(0.25*(1-easeOut(luClamp(k*3))));
  ctx.fillStyle='rgba(216,67,47,.42)';ctx.beginPath();ctx.roundRect(-h,-h,h*2,h*2,h*0.12);ctx.fill();
  ctx.strokeStyle='#fff1c9';ctx.lineWidth=7;ctx.beginPath();ctx.roundRect(-h*0.84,-h*0.84,h*1.68,h*1.68,h*0.08);ctx.stroke();
  for(const y of[-0.44,0,0.44])lnLine(-h*0.48,h*y,h*0.48,h*y,10,'#fff1c9');lnLine(0,-h*0.6,0,h*0.6,10,'#fff1c9');
  ctx.restore();
  ctx.save();ctx.translate(U.x,U.y);
  for(let i=0;i<24;i++){const g=i*0.2618+k*0.3,d=r*(i%2?1.12:0.9),w=(i%2?0.05:0.03)*fade; // rayos afinados
   luBlob(i%3?'rgba(255,215,110,'+0.85*fade+')':'rgba(255,248,220,'+fade+')',Math.cos(g)*d*0.4,Math.sin(g)*d*0.4,[[Math.cos(g-w)*d*0.8,Math.sin(g-w)*d*0.8,Math.cos(g)*d,Math.sin(g)*d],[Math.cos(g+w)*d*0.8,Math.sin(g+w)*d*0.8,Math.cos(g)*d*0.4,Math.sin(g)*d*0.4]])}
  for(const[m,w,c]of[[1,13,'255,241,201'],[0.72,7,'255,190,70']]){ctx.strokeStyle='rgba('+c+','+fade+')';ctx.lineWidth=w*(1-k)+1;ctx.beginPath();ctx.arc(0,0,r*m,0,7);ctx.stroke()}
  ctx.restore();
  ctx.save();ctx.globalCompositeOperation='lighter';luGlow(U.x,U.y,LU.boomR*(0.5+e),(1-smooth(luClamp(k*2))));ctx.restore();
 }
 ctx.restore();
}
// ---- Dibujo ----
function lnLine(x0,y0,x1,y1,w,col){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke()}
function lnFist(x,y,r){ctx.fillStyle='#f3c9a0';ctx.strokeStyle='#2b1d1a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.stroke()}
function lnSeal(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='#d8432f';ctx.fillRect(-10,-10,20,20);
 ctx.strokeStyle='#fff1c9';ctx.lineWidth=2;ctx.strokeRect(-7,-7,14,14);lnLine(-4,-2,4,-2,2,'#fff1c9');lnLine(0,-5,0,5,2,'#fff1c9');lnLine(-4,4,4,4,2,'#fff1c9');ctx.restore()}
// medialuna afinada: nace en punta en a0 y es gruesa en a1
function lnCrescent(r,a0,a1,w,col){
 if(a1-a0<0.02)return;const n=18;ctx.fillStyle=col;ctx.beginPath();
 for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;ctx[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
 for(let i=n;i>=0;i--){const u=i/n,a=a0+(a1-a0)*u,d=r-w*Math.sin(u*2.6)*u;ctx.lineTo(Math.cos(a)*d,Math.sin(a)*d)}
 ctx.fill();
}
// posición de los dos puños en cada momento (ejes del golpe: x hacia adelante). El primero es el que pega
function lnPose(s){
 const R=player.r;if(!s)return[[R*0.75,R*0.75],[R*0.75,-R*0.75]];
 const S=LN.seq[s.k],out=easeOut(luClamp(s.t/S.hit)),ret=smooth(luClamp((s.t-S.hit)/(S.dur-S.hit)));
 if(s.k===0)return[[R*0.6+S.reach*0.85*out*(1-ret),0],[R*0.4,-R*0.8]];
 if(s.k===1){const a=-2+smooth(luClamp((s.t-S.hit)/(S.end-S.hit)))*6.283,L=R+S.reach*0.8*(1-smooth(luClamp((s.t-S.end)/(S.dur-S.end)))*0.6);
  return[[Math.cos(a)*L,Math.sin(a)*L],[Math.cos(a+2.4)*R*1.1,Math.sin(a+2.4)*R*1.1]]}
 if(s.k===2)return[[R*0.5+S.reach*0.75*out,14-22*out],[R*0.4,-R*0.35]];
 const q=s.t/S.hit,x=q<0.7?R*0.9-R*smooth(q/0.7):-R*0.1+(R*0.7+44)*easeOut(luClamp((q-0.7)/0.3));
 return[[x,0],[R*0.4,-R*0.85]];
}
function lnDraw(){
 const z=player&&player.ext;if(charId!=='lin'||!z||!player.health.alive)return;
 if(z.u){luDraw(z);luSparks(z);z.pose=null;return}
 const R=player.r,s=z.st,now=performance.now()/1000;ctx.save();ctx.lineCap='round';
 for(const f of z.fx){const k=f.t/0.18,a=1-smooth(k); // chispa del puño
  ctx.save();ctx.globalCompositeOperation='lighter';luGlow(f.x,f.y,18+18*easeOut(k),a);ctx.restore();ctx.globalAlpha=a;
  for(const d of[-0.9,0,0.9])lnLine(f.x+Math.cos(f.a+d)*(8+14*k),f.y+Math.sin(f.a+d)*(8+14*k),f.x+Math.cos(f.a+d)*(18+24*easeOut(k)),f.y+Math.sin(f.a+d)*(18+24*easeOut(k)),4*a+0.5,'#fff1c9')}
 ctx.globalAlpha=1;ctx.translate(player.x,player.y);
 // los puños pasan de una pose a la siguiente sin saltos
 const ang=s?s.a:player.ang,c=Math.cos(ang),n=Math.sin(ang);
 if(z.key!==s){z.key=s;z.from=z.pose;z.since=now}
 const b=z.from?smooth(luClamp((now-z.since)/0.09)):1;
 z.pose=lnPose(s).map(([x,y],i)=>{const wx=x*c-y*n,wy=x*n+y*c;return b<1?[z.from[i][0]+(wx-z.from[i][0])*b,z.from[i][1]+(wy-z.from[i][1])*b]:[wx,wy]});
 const[[ax,ay],[bx,by]]=z.pose;
 if(s){const S=LN.seq[s.k],ret=smooth(luClamp((s.t-S.hit)/(S.dur-S.hit)));
  ctx.save();ctx.rotate(s.a);
  if(s.k===0){const x=R*0.6+S.reach*0.85*easeOut(luClamp(s.t/S.hit))*(1-ret),a=0.85*(1-ret);
   for(const y of[-10,0,10])luBlob('rgba(255,241,201,'+a*(y?0.6:1)+')',x*0.05,y,[[x*0.6,y*0.9-3,x-8,y*0.35],[x*0.6,y*0.9+3,x*0.05,y]])}
  else if(s.k===1&&s.t>S.hit){const a=-2+smooth(luClamp((s.t-S.hit)/(S.end-S.hit)))*6.283,fade=1-smooth(luClamp((s.t-S.end)/(S.dur-S.end))),L=R+S.reach*0.8;
   lnCrescent(L+2,Math.max(-2,a-2.6),a,26,'rgba(255,157,122,'+0.7*fade+')');lnCrescent(L-4,Math.max(-2,a-1.7),a,11,'rgba(255,241,201,'+0.9*fade+')')}
  else if(s.k===2&&s.done){const a=1-ret,up=easeOut(ret)*0.5;
   for(let i=0;i<3;i++){ctx.save();ctx.translate(R*0.5+i*10,-ret*14);lnCrescent(34+i*3,-1.35-up,1.35-up,13-i*3,i?'rgba(255,210,122,'+a+')':'rgba(255,255,255,'+a+')');ctx.restore()}}
  else if(s.k===3&&s.done){const w=easeOut(luClamp((s.t-S.hit)/(S.dur-S.hit))),r=R+S.reach*easeOut(luClamp((s.t-S.hit)/S.wave)),a=1-smooth(w);
   ctx.save();ctx.globalCompositeOperation='lighter';luGlow(ax*c+ay*n,0,34,a);ctx.restore();ctx.globalAlpha=1;
   for(const[d,t,col]of[[0,24,'216,67,47'],[16,9,'255,241,201'],[44,6,'255,190,90']]){const rr=Math.max(10,r-d);
    lnCrescent(rr,-S.half,0.02,t,'rgba('+col+','+a+')');ctx.save();ctx.scale(1,-1);lnCrescent(rr,-S.half,0.02,t,'rgba('+col+','+a+')');ctx.restore()}}
  ctx.restore();
  lnLine(ax*(s.k===1?0.3:0.2),ay*(s.k===1?0.3:0.2),ax,ay,s.k===1?10:9,'#2f6f6a');
  if(s.k===2)lnLine(ax,ay,bx,by,9,'#2f6f6a');
  if(s.k===3){const load=smooth(luClamp(s.t/(S.hit*0.7)));
   for(let i=0;i<3;i++){const u=luClamp(load*3-i);if(u>0)lnSeal(ax-c*i*17,ay-n*i*17,u*(1-ret*0.6)*(1-i*0.18))}}
 }
 lnFist(bx,by,7);lnFist(ax,ay,s&&s.k===3?10:8);
 ctx.restore();luSparks(z);
}
function linOrb(e,alpha){ // bata verde jade, faja bermellón y cinta marfil en la cabeza
 const r=e.r,z=player&&player.ext,s=z&&z.st;ctx.save();ctx.globalAlpha=alpha==null?1:alpha;ctx.translate(e.x,e.y);
 let rot=player.ang||0,k=1;
 if(s){const S=LN.seq[s.k];rot=s.a;
  if(s.k===0)rot+=0.25*Math.sin(Math.PI*s.t/S.dur);
  else if(s.k===1)rot+=smooth(luClamp((s.t-S.hit)/(S.end-S.hit)))*6.283; // giro completo
  else if(s.k===2)k=1+0.22*Math.sin(Math.PI*s.t/S.dur); // saltito
  else{const q=s.t/S.hit;rot+=q<0.7?-0.6*smooth(q/0.7):-0.6*(1-easeOut(luClamp((q-0.7)/0.3)))}
 }
 ctx.rotate(rot);ctx.scale(k,k);
 const g=ctx.createRadialGradient(-r*0.3,-r*0.3,r*0.1,0,0,r);g.addColorStop(0,'#5fae9f');g.addColorStop(1,'#1f4f4b');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
 ctx.lineCap='round';lnLine(-r*0.7,-r*0.65,r*0.55,r*0.7,r*0.24,'#d8432f');
 ctx.strokeStyle='#fff1c9';ctx.lineWidth=r*0.18;ctx.beginPath();ctx.arc(0,0,r*0.62,-1,1);ctx.stroke();
 lnLine(-r*0.95,-r*0.1,-r*1.5,-r*0.4,4,'#fff1c9');lnLine(-r*0.95,r*0.1,-r*1.45,r*0.35,3,'#fff1c9');
 ctx.restore();
}
function lnHud(){ // 4 marcas: en qué golpe de la cadena vas
 const z=player&&player.ext;if(charId!=='lin'||!z)return;const cur=z.st?z.st.k:-1;ctx.save();
 for(let i=0;i<4;i++){const x=W/2-66+i*34,y=H-40;ctx.fillStyle=i===cur?'#d8432f':i<cur?'#fff1c9':'rgba(10,12,18,.8)';ctx.fillRect(x,y,30,9);ctx.strokeStyle='#fff1c9';ctx.lineWidth=1;ctx.strokeRect(x,y,30,9)}
 ctx.restore();
 const u=CHARS.lin.ult,U=z.u;
 if(!U){drawChargeBar(u,z.ult.charge);return}
 const past=LU_ORDER.slice(0,LU_ORDER.indexOf(U.ph)).reduce((a,k)=>a+LU[k],U.t),all=LU_ORDER.reduce((a,k)=>a+LU[k],0);
 drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>{ctx.fillStyle='#1c2b33';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=u.theme.fill;ctx.fillRect(bx,by,bw*luClamp(1-past/all),bh)},'¡DRAGÓN!','#fff');
}
regChar('lin',{arma:'Artes marciales',datos:{name:'Lin',color:'#3f8f82',hp:115,speed:250,ult:{name:'DANZA DEL DRAGÓN DORADO',max:100,perHit:2.5,theme:{fill:'#e0a020',hot:['#fff1c9','#ffd27a'],name:'#fff1c9',textFull:'#10221f'}},
  w:{dmg:12,rate:0,speed:0,range:0,pellets:1,spread:0,r:0}},
 init:lnInit,update:lnUpdate,draw:lnDraw,hud:lnHud,orb:linOrb,
 info:(V,S,UL,c)=>[V('media','Pelea muy de cerca.'),{t:'Cadena de las Cuatro Formas',d:'Mantén el clic: puñetazo, giro, codazo que levanta a los chicos y un golpe con onda de choque.'},
  {t:'Sin ayuda automática',d:'Lo suyo es elegir bien hacia dónde apuntar.',soon:true},{t:'Próximamente',d:'Todavía no tiene habilidades especiales.',soon:true},UL(c.ult.name,'Se llena al golpear. Un dragón dorado gigante vuela en espiral hasta tu mouse, arrastra a los enemigos y vuelve para estampar un sello que explota.')]});
XH.inv.push(()=>charId==='lin'&&LU.invul&&!!(player.ext&&player.ext.u));
