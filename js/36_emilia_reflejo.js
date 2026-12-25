// ---- EMILIA [1] REFLEJO GLACIAL (charId 'pulse') ----
// Tecla 1: espejo de hielo en el cursor (hasta RFL.range de ti). Bloquea balas enemigas (ebullets); cada bala le resta su daño.
// Al romperse (vida 0) suelta fragmentos en todas direcciones; cuanto más daño absorbió, más fragmentos. Si se acaba el tiempo se derrite sin romperse.
// Se engancha vía XH (js/35). Todos los números aquí:
const RFL={cd:7,range:420,hp:120,life:8,halfW:46,halfT:9,fragMin:8,fragMax:16,fragPerDmg:15,fragDmg:14,fragSpd:520,fragLife:0.9,fragR:6,defDmg:10,shatterOnExpire:false};
const rfl={m:null,cd:0,frags:[],p1:false,t:0};
function rflReset(){rfl.m=null;rfl.cd=0;rfl.frags.length=0;rfl.p1=false}
function rflBurst(x,y,n,col){burst(x,y,col,n)}
function rflCast(){
 const p=player;let dx=xhMx()-p.x,dy=xhMy()-p.y,d=Math.hypot(dx,dy)||1;
 if(d>RFL.range){dx*=RFL.range/d;dy*=RFL.range/d;d=RFL.range}
 let x=p.x+dx,y=p.y+dy;
 for(let k=0;k<12&&solidAt(x,y);k++){x-=dx/d*20;y-=dy/d*20} // si cae dentro de una pared, se acerca a ti
 if(rfl.m)rflShatter(rfl.m);
 rfl.m={x,y,ang:Math.atan2(p.y-y,p.x-x),hp:RFL.hp,max:RFL.hp,t:0,life:RFL.life,abs:0,flash:0,grow:0};
 rfl.cd=RFL.cd;rflBurst(x,y,10,'#bfefff');rings.push({x,y,t:0,max:0.3,r0:6,r1:54,col:'170,225,255',w:4});
 if(sfxOk('rflc',80)){sfxTone(900,1900,0.16,0.07,'sine');sfxHiss('highpass',4200,7000,0.12,0.06,1)}
}
function rflShatter(m){
 const n=Math.min(RFL.fragMax,RFL.fragMin+Math.floor(m.abs/RFL.fragPerDmg)),off=Math.random()*6.283;
 for(let i=0;i<n;i++){const a=off+i/n*6.283+(Math.random()-0.5)*0.25,s=RFL.fragSpd*(0.85+Math.random()*0.3);
  rfl.frags.push({x:m.x,y:m.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,a,life:RFL.fragLife,hit:new Set()})}
 rflBurst(m.x,m.y,22,'#e8fbff');rings.push({x:m.x,y:m.y,t:0,max:0.35,r0:8,r1:90,col:'210,240,255',w:5});
 shake=Math.max(shake,5);if(sfxOk('rfls',60)){sfxHiss('highpass',6000,3000,0.25,0.12,1);sfxTone(2600,900,0.12,0.07,'triangle')}
 if(rfl.m===m)rfl.m=null;
}
function rflUpdate(dt){
 if(charId!=='pulse')return;
 const k=!!keys.Digit1,e1=k&&!rfl.p1;rfl.p1=k;rfl.t+=dt;
 if(rfl.cd>0)rfl.cd=Math.max(0,rfl.cd-dt*upCdr());
 if(e1&&rfl.cd<=0&&player.health.alive)rflCast();
 const m=rfl.m;
 if(m){
  m.t+=dt;m.grow=Math.min(1,m.grow+dt*6);m.flash=Math.max(0,m.flash-dt*4);
  const cs=Math.cos(m.ang),sn=Math.sin(m.ang);
  for(const b of ebullets){
   if(b.life<=0)continue;
   const rx=b.x-m.x,ry=b.y-m.y,lx=rx*cs+ry*sn,ly=-rx*sn+ry*cs,br=b.r||4; // la bala en el espacio del panel
   if(Math.abs(lx)<RFL.halfT+br&&Math.abs(ly)<RFL.halfW+br){
    const dm=b.dmg||RFL.defDmg;b.life=0; // el bucle de balas enemigas (js/03) la elimina
    m.hp-=dm;m.abs+=dm;m.flash=1;rflBurst(b.x,b.y,4,'#ffffff');if(sfxOk('rflh',50))sfxTone(2400,1600,0.06,0.05,'square')}}
  if(m.hp<=0)rflShatter(m);
  else if(m.t>=m.life){if(RFL.shatterOnExpire)rflShatter(m);else{rflBurst(m.x,m.y,10,'#bfefff');rfl.m=null}}
 }
 for(let i=rfl.frags.length-1;i>=0;i--){
  const f=rfl.frags[i];f.x+=f.vx*dt;f.y+=f.vy*dt;f.life-=dt;
  if(solidAt(f.x,f.y))f.life=0;
  else for(const e of enemies){
   if(f.hit.has(e)||!xhAlive(e))continue;const r=e.r+RFL.fragR;
   if((e.x-f.x)**2+(e.y-f.y)**2<r*r){f.hit.add(e);xhHit(e,RFL.fragDmg,'#bfe9ff');sfxIceHit();rflBurst(f.x,f.y,3,'#dff6ff');f.life=0;break}}
  if(f.life<=0)rfl.frags.splice(i,1)}
}
function rflDraw(){
 const m=rfl.m;
 if(m){
  const k=m.hp/m.max,W2=RFL.halfW*m.grow,T=RFL.halfT,fade=Math.min(1,(m.life-m.t)/1.2);
  ctx.save();ctx.translate(m.x,m.y);ctx.rotate(m.ang+Math.PI/2);ctx.globalAlpha=0.35+0.65*fade;
  ctx.shadowColor='#7fdcff';ctx.shadowBlur=18+m.flash*20;
  const g=ctx.createLinearGradient(-W2,0,W2,0);g.addColorStop(0,'#6fcfff');g.addColorStop(0.5,'#e9fbff');g.addColorStop(1,'#8fdcff');ctx.fillStyle=g;
  ctx.beginPath();ctx.moveTo(-W2,-T*0.6);ctx.lineTo(-W2*0.8,-T);ctx.lineTo(W2*0.8,-T);ctx.lineTo(W2,-T*0.6);ctx.lineTo(W2,T*0.6);ctx.lineTo(W2*0.8,T);ctx.lineTo(-W2*0.8,T);ctx.lineTo(-W2,T*0.6);ctx.closePath();ctx.fill();
  ctx.shadowBlur=0;
  ctx.save();ctx.clip();const sw=((rfl.t*0.7)%1)*(W2*2.6)-W2*1.3;ctx.fillStyle='rgba(255,255,255,.55)';ctx.transform(1,0,-0.5,1,0,0);ctx.fillRect(sw,-T,W2*0.18+1,T*2);ctx.restore(); // brillo que barre el espejo
  ctx.strokeStyle=m.flash>0?'#ffffff':'#c9f1ff';ctx.lineWidth=2;ctx.stroke();
  ctx.strokeStyle='rgba(30,90,140,.75)';ctx.lineWidth=1.2;const cr=Math.floor((1-k)*6); // grietas: más cuanto menos vida
  for(let i=0;i<cr;i++){const cx=-W2*0.7+i/6*W2*1.4+((i*37)%7)-3;ctx.beginPath();ctx.moveTo(cx,-T);ctx.lineTo(cx+5,-2);ctx.lineTo(cx-4,3);ctx.lineTo(cx+3,T);ctx.stroke()}
  ctx.restore();
  ctx.save();ctx.translate(m.x,m.y-RFL.halfW-14);ctx.fillStyle='rgba(0,20,40,.55)';ctx.fillRect(-18,0,36,4);ctx.fillStyle='#9fe6ff';ctx.fillRect(-18,0,36*Math.max(0,k),4);ctx.restore();
 }
 for(const f of rfl.frags){ // astillas con estela
  ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.a);ctx.globalAlpha=Math.min(1,f.life/0.25);
  ctx.fillStyle='rgba(160,225,255,.35)';ctx.fillRect(-22,-1.5,22,3);
  ctx.fillStyle='#eafcff';ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(-3,-4);ctx.lineTo(-1,0);ctx.lineTo(-3,4);ctx.closePath();ctx.fill();ctx.restore()}
}
XH.upd.push(rflUpdate);XH.und.push(()=>{if(charId==='pulse')rflDraw()});XH.rst.push(rflReset);
XH.hud.push(()=>{if(charId==='pulse')xhChip(null,rfl.cd,RFL.cd,'#bfe9ff')});
