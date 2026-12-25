// ---- BARBABLANCA [1] TERREMOTO DE GURA (charId 'barbablanca') ----
// Tecla 1 (en idle/recuperación, sin ulti): levanta el bisento QKE.windup s y lo clava en el suelo delante tuyo.
// Onda sísmica circular: empuja y aturde a los enemigos (los jefes solo reciben daño) y DESTRUYE las balas enemigas que alcanza. Deja grietas en el suelo.
// Mientras dura la preparación no se puede atacar (se mantiene el estado de recuperación del combo). Se engancha vía XH (js/35). Números aquí:
const QKE={cd:6,windup:0.28,after:0.22,reach:60,maxR:280,speed:950,dmg:28,push:700,pushT:0.22,stun:0.5,ringW:26,cracks:11,crackLife:1.4};
const qke={cd:0,wind:null,waves:[],cracks:[],weapon:0,ang:0,p1:false,t:0};
function qkeReset(){qke.cd=0;qke.wind=null;qke.waves.length=0;qke.cracks.length=0;qke.weapon=0;qke.p1=false}
function qkeCast(){
 const b=player.bb,a=player.ang;qke.ang=a;
 qke.wind={t:0,x:player.x+Math.cos(a)*QKE.reach,y:player.y+Math.sin(a)*QKE.reach};
 qke.cd=QKE.cd;b.st='recovery';b.kind='slash';b.t=-1;
 if(sfxOk('qkew',100))sfxTone(180,420,0.25,0.08,'sawtooth');
}
function qkeImpact(x,y){
 qke.waves.push({x,y,r:16,hit:new Set()});
 const segs=[],off=Math.random()*6.283;
 for(let i=0;i<QKE.cracks;i++){const a=off+i/QKE.cracks*6.283+(Math.random()-0.5)*0.3,len=QKE.maxR*(0.5+Math.random()*0.45),pts=[];let d=10;
  while(d<len){d+=22+Math.random()*26;const ja=a+(Math.random()-0.5)*0.35;pts.push([Math.cos(ja)*d,Math.sin(ja)*d])}segs.push(pts)}
 qke.cracks.push({x,y,segs,t:0});
 rings.push({x,y,t:0,max:0.35,r0:10,r1:90,col:'255,255,255',w:8});burst(x,y,'#d8ecff',14);
 shake=Math.max(shake,16);hitStop=Math.max(hitStop,0.04);
 if(sfxOk('qkei',100)){sfxTone(90,35,0.45,0.2,'sine');sfxHiss('lowpass',1200,150,0.4,0.18,1);sfxTone(2200,400,0.15,0.06,'triangle')}
}
function qkeUpdate(dt){
 if(charId!=='barbablanca'||!player.bb)return;
 const b=player.bb;qke.t+=dt;
 if(qke.cd>0)qke.cd=Math.max(0,qke.cd-dt*upCdr());if(qke.weapon>0)qke.weapon-=dt;
 const k=!!keys.Digit1,e1=k&&!qke.p1;qke.p1=k;
 if(e1&&qke.cd<=0&&!qke.wind&&player.health.alive&&b.ult.ph===''&&(b.st==='idle'||b.st==='recovery'))qkeCast();
 if(qke.wind){
  qke.ang=player.ang;b.st='recovery';b.kind='slash';b.t=-1; // sin ataques durante la preparación
  if((qke.wind.t+=dt)>=QKE.windup){qkeImpact(qke.wind.x,qke.wind.y);qke.weapon=QKE.after;qke.wind=null}
 }else if(qke.weapon>0&&b.st==='recovery'&&b.t<0)b.t=-1;
 else if(b.t<0&&b.st==='recovery'){b.st='idle';b.t=0}
 for(let i=qke.waves.length-1;i>=0;i--){
  const w=qke.waves[i],spd=QKE.speed*Math.max(0.25,1-w.r/QKE.maxR*0.75);w.r+=spd*dt; // se frena al expandirse
  for(const e of enemies){
   if(w.hit.has(e)||!xhAlive(e))continue;const dx=e.x-w.x,dy=e.y-w.y,d=Math.hypot(dx,dy)||1;
   if(d-e.r>w.r)continue;w.hit.add(e);
   xhHit(e,QKE.dmg,'#d8ecff');const f=1-Math.min(0.6,d/QKE.maxR*0.6);
   xhPush(e,dx/d*QKE.push*f,dy/d*QKE.push*f,QKE.pushT);xhStun(e,QKE.stun);burst(e.x,e.y,'#d8ecff',4)}
  for(const bl of ebullets){if(bl.life>0&&(bl.x-w.x)**2+(bl.y-w.y)**2<=w.r*w.r){bl.life=0;burst(bl.x,bl.y,'#ffffff',2)}} // destruye proyectiles
  if(w.r>=QKE.maxR)qke.waves.splice(i,1)}
 for(let i=qke.cracks.length-1;i>=0;i--){if((qke.cracks[i].t+=dt)>QKE.crackLife)qke.cracks.splice(i,1)}
}
function qkeDrawUnder(){
 for(const c of qke.cracks){
  const u=c.t/QKE.crackLife,grow=Math.min(1,c.t*3.2);ctx.save();ctx.translate(c.x,c.y);ctx.globalAlpha=Math.min(1,(1-u)*1.6);ctx.lineJoin='miter';
  for(const pts of c.segs){const n=Math.max(1,Math.floor(pts.length*grow));
   for(const pass of[0,1]){ctx.strokeStyle=pass?'#cfe7ff':'rgba(10,20,40,.85)';ctx.lineWidth=pass?1.5:4;ctx.beginPath();ctx.moveTo(0,0);for(let i=0;i<n;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.stroke()}}
  ctx.restore()}
 for(const w of qke.waves){
  const u=w.r/QKE.maxR,a=1-u*0.85,W2=QKE.ringW*(1-u*0.7);ctx.save();
  const g=ctx.createRadialGradient(w.x,w.y,Math.max(1,w.r-W2*2.5),w.x,w.y,w.r);g.addColorStop(0,'rgba(210,235,255,0)');g.addColorStop(1,'rgba(210,235,255,'+(0.22*a)+')');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(w.x,w.y,w.r,0,7);ctx.fill();ctx.globalAlpha=a;ctx.lineJoin='miter';
  for(const pass of[0,1]){ctx.strokeStyle=pass?'#ffffff':'rgba(110,170,255,.8)';ctx.lineWidth=pass?W2*0.35:W2;ctx.beginPath();
   for(let i=0;i<=36;i++){const ang=i/36*6.283,rr=w.r+Math.sin(i*12.9898+w.x)*W2*0.35,px=w.x+Math.cos(ang)*rr,py=w.y+Math.sin(ang)*rr;i?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.stroke()}
  ctx.restore()}
}
function qkeDrawOver(){
 if(!qke.wind&&qke.weapon<=0)return;
 let u=1,x=player.x+Math.cos(qke.ang)*QKE.reach,y=player.y+Math.sin(qke.ang)*QKE.reach;
 if(qke.wind){u=qke.wind.t/QKE.windup;x=qke.wind.x;y=qke.wind.y;
  ctx.save();ctx.strokeStyle='rgba(200,225,255,'+(0.3+0.4*u)+')';ctx.lineWidth=2;ctx.setLineDash([10,10]);ctx.beginPath();ctx.arc(x,y,QKE.maxR,0,7);ctx.stroke();ctx.setLineDash([]);
  ctx.beginPath();ctx.arc(x,y,16+20*(1-u),0,7);ctx.stroke();ctx.restore()}
 const ease=u*u,ang=qke.ang-(1-ease)*1.5,len=64+(1-ease)*14;
 ctx.save();ctx.translate(player.x,player.y);ctx.rotate(ang);ctx.strokeStyle='#5b3b22';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-14,0);ctx.lineTo(len,0);ctx.stroke();
 ctx.fillStyle='#e6f1ff';ctx.strokeStyle='#6a7d99';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(len-4,0);ctx.quadraticCurveTo(len+8,-26,len-22,-22);ctx.quadraticCurveTo(len-8,-8,len-14,0);
 ctx.quadraticCurveTo(len-8,8,len-22,22);ctx.quadraticCurveTo(len+8,26,len-4,0);ctx.fill();ctx.stroke();ctx.restore();
}
XH.upd.push(qkeUpdate);XH.und.push(qkeDrawUnder);XH.ovr.push(()=>{if(charId==='barbablanca')qkeDrawOver()});XH.rst.push(qkeReset);
XH.hud.push(()=>{if(charId==='barbablanca'&&player.bb)xhChip(null,qke.cd,QKE.cd,'#8fc4e8')});
