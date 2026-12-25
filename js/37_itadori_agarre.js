// ---- ITADORI [1] AGARRE Y LANZAMIENTO (charId 'itadori') ----
// Tecla 1 cerca de un enemigo PEQUEÑO (radio ≤ GRB.smallR, no jefe ni fijo): lo agarra y lo lleva delante tuyo (guía punteada al cursor).
// Tecla 1 otra vez (manual): lo arroja hacia el cursor; atraviesa a los demás como una bola de boliche (cada choque lo frena y daña a ambos).
// Cerca de un JEFE: en vez de agarrar, secuencia de GRB.kneeN rodillazos (el último pega ×GRB.kneeFinal). Mientras dura eres invulnerable.
// Se engancha vía XH (js/35). Todos los números aquí:
const GRB={cd:8,grabRange:75,smallR:20,holdMax:4,throwSpd:1000,minSpd:280,slow:0.82,throwLife:1.1,hitDmg:38,hitPush:520,hitStun:0.6,selfDmg:10,landDmg:18,
 kneeRange:110,kneeN:5,kneeWind:0.15,kneeGap:0.2,kneeDmg:24,kneeFinal:2.4,kneeEnd:0.35,ultGain:2};
const grb={cd:0,mode:'',held:null,holdT:0,th:null,kn:null,p1:false,t:0};
function grbReset(){grb.cd=0;grb.mode='';grb.held=null;grb.th=null;grb.kn=null;grb.p1=false}
const grbCharge=n=>{const f=player.fi,u=CHARS.itadori.ult;if(f&&!f.ult.ph)f.ult.charge=Math.min(u.max,f.ult.charge+n)};
function grbPress(){
 if(grb.mode==='hold'){grbThrow();return}
 if(grb.mode||grb.cd>0)return;
 let best=null,bd=1e9;
 for(const e of enemies){
  if(!xhAlive(e))continue;const boss=!!e.t.boss;
  if(!boss&&(e.t.still||e.r>GRB.smallR))continue; // los grandes no se agarran
  const d=Math.hypot(e.x-player.x,e.y-player.y)-e.r-player.r;
  if(d>(boss?GRB.kneeRange:GRB.grabRange)||d>=bd)continue;best=e;bd=d}
 if(!best)return;
 if(best.t.boss){grb.mode='knee';grb.kn={e:best,n:0,t:GRB.kneeWind,ang:Math.atan2(best.y-player.y,best.x-player.x),end:false}}
 else{grb.mode='hold';grb.held=best;grb.holdT=0;xhStun(best,0.3)}
 rings.push({x:best.x,y:best.y,t:0,max:0.25,r0:8,r1:40,col:'255,50,80',w:3});burst(best.x,best.y,'#ff4d6d',5);
 if(sfxOk('grbg',80))sfxTone(220,520,0.1,0.09,'square');
}
function grbThrow(){
 const e=grb.held;if(!xhAlive(e)){grb.mode='';grb.held=null;return}
 const a=Math.atan2(xhMy()-player.y,xhMx()-player.x);
 grb.th={e,vx:Math.cos(a)*GRB.throwSpd,vy:Math.sin(a)*GRB.throwSpd,spd:GRB.throwSpd,life:GRB.throwLife,hit:new Set()};
 grb.mode='throw';grb.held=null;shake=Math.max(shake,4);burst(e.x,e.y,'#ff4d6d',8);
 if(sfxOk('grbt',80)){sfxTone(700,200,0.18,0.1,'sawtooth');sfxHiss('bandpass',1800,600,0.15,0.08,1)}
}
function grbUpdate(dt){
 if(charId!=='itadori'||!player.fi)return;
 grb.t+=dt;if(grb.cd>0)grb.cd=Math.max(0,grb.cd-dt*upCdr());
 const k=!!keys.Digit1,e1=k&&!grb.p1;grb.p1=k;
 if(e1&&!player.fi.ult.ph&&player.health.alive)grbPress();
 if(grb.mode==='hold'){
  const e=grb.held;if(!xhAlive(e)){grb.mode='';grb.held=null;return}
  const a=Math.atan2(xhMy()-player.y,xhMx()-player.x),d=player.r+e.r+6,tx=player.x+Math.cos(a)*d,ty=player.y+Math.sin(a)*d,kk=Math.min(1,dt*18);
  e.x+=(tx-e.x)*kk;e.y+=(ty-e.y)*kk;e.stun=Math.max(e.stun||0,0.25); // IA apagada mientras lo llevas
  if((grb.holdT+=dt)>=GRB.holdMax)grbThrow();
 }else if(grb.mode==='throw'){
  const th=grb.th,e=th.e;if(!xhAlive(e)){grb.mode='';grb.th=null;grb.cd=GRB.cd;return}
  const sx=th.vx*dt,sy=th.vy*dt,n=Math.max(1,Math.ceil(Math.hypot(sx,sy)/10));let wall=false;
  for(let i=0;i<n;i++){const nx=e.x+sx/n,ny=e.y+sy/n;if(solidAt(nx,ny)){wall=true;break}e.x=clamp(nx,e.r,WW-e.r);e.y=clamp(ny,e.r,WH-e.r)}
  th.life-=dt;e.stun=Math.max(e.stun||0,0.25);
  if(Math.random()<0.7)parts.push({x:e.x,y:e.y,vx:0,vy:0,t:0.25,max:0.25,color:'#ff6680',s:4});
  for(const o of enemies){
   if(o===e||!xhAlive(o)||th.hit.has(o))continue;const r=o.r+e.r;
   if((o.x-e.x)**2+(o.y-e.y)**2>r*r)continue;th.hit.add(o);
   const L=Math.hypot(th.vx,th.vy)||1,nx=th.vx/L,ny=th.vy/L;
   xhHit(o,GRB.hitDmg,'#ff9aa8');xhPush(o,nx*GRB.hitPush,ny*GRB.hitPush,0.22);xhStun(o,GRB.hitStun);
   if(xhAlive(e))xhHit(e,GRB.selfDmg,'#ffd0d0');grbCharge(GRB.ultGain);
   th.spd*=GRB.slow;th.vx=nx*th.spd;th.vy=ny*th.spd;
   rings.push({x:o.x,y:o.y,t:0,max:0.3,r0:6,r1:46,col:'255,50,80',w:4});burst(o.x,o.y,'#1a0008',6);burst(o.x,o.y,'#ff3355',6);shake=Math.max(shake,6);
   if(sfxOk('grbh',50))sfxTone(160,60,0.14,0.12,'square')}
  if(wall||th.life<=0||th.spd<GRB.minSpd){
   if(xhAlive(e)){xhHit(e,GRB.landDmg,'#ffd0d0');xhStun(e,0.8)}
   rings.push({x:e.x,y:e.y,t:0,max:0.3,r0:6,r1:40,col:'255,255,255',w:3});grb.mode='';grb.th=null;grb.cd=GRB.cd}
 }else if(grb.mode==='knee'){
  const kn=grb.kn,e=kn.e;if(!xhAlive(e)){grb.mode='';grb.kn=null;grb.cd=GRB.cd;return}
  const d=player.r+e.r+2;player.x=clamp(e.x-Math.cos(kn.ang)*d,player.r,WW-player.r);player.y=clamp(e.y-Math.sin(kn.ang)*d,player.r,WH-player.r);player.vx=0;player.vy=0;
  if((kn.t-=dt)>0)return;
  if(kn.end){grb.mode='';grb.kn=null;grb.cd=GRB.cd;return}
  kn.n++;const last=kn.n>=GRB.kneeN,hx=e.x-Math.cos(kn.ang)*e.r,hy=e.y-Math.sin(kn.ang)*e.r;
  xhHit(e,GRB.kneeDmg*(last?GRB.kneeFinal:1),last?'#ffffff':'#ff9aa8');grbCharge(GRB.ultGain*(last?3:1));
  rings.push({x:hx,y:hy,t:0,max:last?0.4:0.25,r0:6,r1:last?90:48,col:last?'255,255,255':'255,50,80',w:last?6:4});
  burst(hx,hy,'#1a0008',last?14:6);burst(hx,hy,'#ff3355',last?10:5);shake=Math.max(shake,last?14:5);
  if(sfxOk('grbk',40)){sfxTone(last?120:200,50,0.16,0.14,'square');sfxHiss('lowpass',900,200,0.12,0.1,1)}
  if(last){kn.end=true;kn.t=GRB.kneeEnd}else kn.t=GRB.kneeGap;
 }
 if(grb.mode)player.fi.cd=Math.max(player.fi.cd,0.12); // sin puñetazos mientras agarras / lanzas / rodillazos
}
function grbDraw(){
 if(charId!=='itadori')return;
 if(grb.mode==='hold'&&xhAlive(grb.held)){
  const e=grb.held,a=Math.atan2(xhMy()-e.y,xhMx()-e.x);
  ctx.save();ctx.strokeStyle='#ff3355';ctx.lineWidth=2.5;ctx.globalAlpha=0.7+0.3*Math.sin(grb.t*18);
  ctx.beginPath();ctx.arc(e.x,e.y,e.r+4,0,7);ctx.stroke();
  ctx.globalAlpha=0.55;ctx.setLineDash([8,8]);ctx.lineDashOffset=-grb.t*60;ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.x+Math.cos(a)*240,e.y+Math.sin(a)*240);ctx.stroke();ctx.restore()}
 if(grb.mode==='throw'&&grb.th){
  const th=grb.th,e=th.e,L=Math.hypot(th.vx,th.vy)||1;
  ctx.save();ctx.strokeStyle='rgba(255,60,90,.65)';ctx.lineWidth=e.r;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.x-th.vx/L*70,e.y-th.vy/L*70);ctx.stroke();ctx.restore()}
 if(grb.mode==='knee'&&grb.kn&&xhAlive(grb.kn.e)){
  const kn=grb.kn,e=kn.e,u=Math.max(0,1-kn.t/GRB.kneeGap);
  ctx.save();ctx.strokeStyle=kn.end?'#ffffff':'#ff3355';ctx.lineWidth=3;ctx.globalAlpha=1-u*0.7;
  ctx.beginPath();ctx.arc(e.x,e.y,e.r+6,kn.ang+Math.PI-0.7,kn.ang+Math.PI+0.7);ctx.stroke();ctx.restore()}
}
XH.upd.push(grbUpdate);XH.ovr.push(grbDraw);XH.rst.push(grbReset);
XH.inv.push(()=>grb.mode==='knee'); // invulnerable durante los rodillazos
XH.hud.push(()=>{if(charId==='itadori'&&player.fi)xhChip(grb.mode==='hold'?'LANZAR':grb.mode==='knee'?'GOLPES':null,grb.mode?0:grb.cd,GRB.cd,'#ff7eb6')});
