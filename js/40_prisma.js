// ---- PRISMA (charId 'prisma'): básico = rayo cargado (dibujo del rayo de Choso, en azul y más grueso) · ulti = se quita el visor ----
const PZ_PAL=['#0b3fa8','#2f8bff','#eaf7ff','rgba(225,245,255,.95)','rgba(47,139,255,0)'];
function pzReset(){if(charId==='prisma'&&player)player.pz={cg:0,ch:false,cd:0,beams:[],ult:{charge:0,ph:'',t:0,tk:0,i:0,hit:new Map()}}}
const pzUltHeld=()=>keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight;
function pzSee(x,y){const dx=x-player.x,dy=y-player.y,d=Math.hypot(dx,dy);for(let s=8;s<d;s+=12)if(solidAt(player.x+dx*s/d,player.y+dy*s/d))return false;return true}
function pzCharge(n){const U=player.pz.ult;U.charge=Math.min(CHARS.prisma.ult.max,U.charge+n)}
function pzFire(z){
 const B=CHARS.prisma.beam,p=z.cg/B.tMax,a=player.ang,ux=Math.cos(a),uy=Math.sin(a),x=player.x+ux*player.r*0.8,y=player.y+uy*player.r*0.8;
 let L=B.range;for(let d=0;d<=B.range;d+=8)if(solidAt(x+ux*d,y+uy*d)){L=Math.max(0,d-8);break}
 z.beams.push({x,y,ux,uy,len:0,max:L,w:B.w*(0.75+0.5*p),dmg:B.dmgMin+(B.dmgMax-B.dmgMin)*p,hs:new Set(),done:false,fade:0,pal:PZ_PAL});
 z.cd=B.recover;stats.shots++;shake=Math.max(shake,3+5*p);sfxTone(1300+p*500,170,0.3,0.18,'sawtooth');sfxHiss('highpass',2500,8000,0.25,0.16,1);
}
function pzUpdate(dt){
 const z=player&&player.pz;if(charId!=='prisma'||!z||!player.health.alive)return;
 const B=CHARS.prisma.beam,u=CHARS.prisma.ult,U=z.ult;z.cd-=dt*upAtkSpeed();
 for(const b of z.beams){
  if(b.done){b.fade+=dt;continue}
  b.len=Math.min(b.max,b.len+B.speed*dt);
  for(const e of enemies){
   if(!xhAlive(e)||b.hs.has(e))continue;
   const dx=e.x-b.x,dy=e.y-b.y,s=Math.max(0,Math.min(b.len,dx*b.ux+dy*b.uy));
   if(Math.hypot(dx-b.ux*s,dy-b.uy*s)<e.r+b.w){b.hs.add(e);if(xhHit(e,Math.round(b.dmg),'#7fc4ff')>0){stats.hits++;pzCharge(u.perHit);burst(e.x,e.y,'#2f8bff',7)}}
  }
  if(b.len>=b.max)b.done=true;
 }
 z.beams=z.beams.filter(b=>b.fade<0.3);
 if(U.ph==='on'){ // cono del visor: daño que va subiendo; quien aguanta toda la ulti dentro recibe u.total
  z.ch=false;U.t+=dt;U.tk+=dt;const step=u.dur/u.ticks,sum=u.ticks*(u.ticks+1)/2;
  while(U.tk>=step&&U.i<u.ticks){
   U.tk-=step;U.i++;
   for(const e of enemies){
    if(!xhAlive(e))continue;
    const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy),off=Math.abs(angDiff(Math.atan2(dy,dx)-player.ang));
    if(d>u.range+e.r||(d>e.r&&off>u.arc/2+Math.asin(Math.min(1,e.r/d)))||!pzSee(e.x,e.y))continue;
    const acc=(U.hit.get(e)||0)+1;U.hit.set(e,acc); // acc: impactos recibidos; reparto entero para que sumen exactamente u.total
    const dmg=Math.round(u.total*(acc*(acc+1)/2)/sum)-Math.round(u.total*(acc*(acc-1)/2)/sum);
    xhHit(e,dmg,'#9fd4ff');burst(e.x,e.y,'#7fc4ff',3);
   }
  }
  shake=Math.max(shake,3+5*U.t/u.dur);
  if(U.i>=u.ticks){U.ph='';z.cd=0.3}
  return;
 }
 if(U.charge>=u.max&&pzUltHeld()){U.ph='on';U.t=U.tk=U.i=0;U.charge=0;U.hit.clear();z.ch=false;sfxUlt();rings.push({x:player.x,y:player.y,t:0,max:0.4,r0:20,r1:140,col:'80,160,255',w:6});return}
 if(z.ch){if(mouse.down)z.cg=Math.min(B.tMax,z.cg+dt*upAtkSpeed());else{z.ch=false;pzFire(z)}}
 else if(mouse.down&&z.cd<=0){z.ch=true;z.cg=0}
}
function pzDraw(){
 const z=player&&player.pz;if(charId!=='prisma'||!z||!player.health.alive)return;
 const u=CHARS.prisma.ult,U=z.ult,a=player.ang,t=performance.now()/1000,x=player.x+Math.cos(a)*player.r*0.8,y=player.y+Math.sin(a)*player.r*0.8;
 for(const b of z.beams)drawBloodBeam(b,b.done?Math.max(0,1-b.fade/0.3):1);
 ctx.save();
 if(z.ch){const p=z.cg/CHARS.prisma.beam.tMax,R=12+24*p,g=ctx.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,'rgba(234,247,255,.95)');g.addColorStop(0.45,'rgba(47,139,255,.6)');g.addColorStop(1,'rgba(47,139,255,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.fill();
  ctx.setLineDash([14,12]);ctx.lineDashOffset=-t*140;ctx.strokeStyle='rgba(110,180,255,'+(0.25+0.45*p)+')';ctx.lineWidth=1.5+2.5*p;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*420,y+Math.sin(a)*420);ctx.stroke()}
 if(U.ph==='on'){
  const k=Math.min(1,U.t/0.15,(u.dur-U.t)/0.25),grow=U.t/u.dur,h=u.arc/2,N=36,pts=[];
  for(let i=0;i<=N;i++){const q=a-h+u.arc*i/N;let d=0;while(d<u.range&&!solidAt(x+Math.cos(q)*(d+16),y+Math.sin(q)*(d+16)))d+=16;pts.push([x+Math.cos(q)*d,y+Math.sin(q)*d])}
  ctx.globalCompositeOperation='lighter';
  const layer=(s,c,al)=>{ctx.globalAlpha=Math.max(0,al*k);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,y);for(const p of pts)ctx.lineTo(x+(p[0]-x)*s,y+(p[1]-y)*s);ctx.closePath();ctx.fill()};
  layer(1,'#0b3fa8',0.35+0.2*grow);layer(0.85,'#2f8bff',0.2+0.25*grow);layer(0.35,'#bfe4ff',0.3+0.3*grow);
  ctx.strokeStyle='#eaf7ff';ctx.lineCap='round';
  for(let i=1;i<N;i+=3){const p=pts[i],s=(t*2.4+i*0.37)%1;ctx.globalAlpha=Math.max(0,(1-s)*k);ctx.lineWidth=2+4*grow;ctx.beginPath();ctx.moveTo(x+(p[0]-x)*s,y+(p[1]-y)*s);ctx.lineTo(x+(p[0]-x)*Math.min(1,s+0.22),y+(p[1]-y)*Math.min(1,s+0.22));ctx.stroke()}
 }
 ctx.restore();
}
function prismaOrb(e,alpha){ // cuerpo azul con visor de tres cristales; en la ulti el visor queda flotando al costado
 const r=e.r,off=!!(player.pz&&player.pz.ult.ph==='on');
 ctx.save();ctx.globalAlpha=alpha==null?1:alpha;ctx.translate(e.x,e.y);ctx.rotate(player.ang);
 const g=ctx.createRadialGradient(-r*0.3,-r*0.3,r*0.1,0,0,r);g.addColorStop(0,'#63a9ff');g.addColorStop(1,'#123a8c');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
 const visor=()=>{ctx.fillStyle='#081a3d';ctx.beginPath();ctx.moveTo(r*0.35,-r*0.85);ctx.lineTo(r*0.95,-r*0.45);ctx.lineTo(r*0.95,r*0.45);ctx.lineTo(r*0.35,r*0.85);ctx.closePath();ctx.fill();
  ctx.fillStyle='#8ff3ff';for(const s of[-1,0,1]){ctx.beginPath();for(let i=0;i<6;i++)ctx.lineTo(r*0.68+Math.cos(i*1.047)*r*0.17,s*r*0.37+Math.sin(i*1.047)*r*0.17);ctx.fill()}};
 if(off){ctx.fillStyle='#eaf7ff';ctx.shadowColor='#2f8bff';ctx.shadowBlur=16;for(const s of[-1,1]){ctx.beginPath();ctx.arc(r*0.62,s*r*0.3,r*0.19,0,7);ctx.fill()}ctx.shadowBlur=0;ctx.translate(-r*1.7,r*0.9);ctx.rotate(0.5);visor()}
 else visor();
 ctx.restore();
}
function pzHud(){
 const z=player&&player.pz;if(charId!=='prisma'||!z)return;const u=CHARS.prisma.ult,k=z.ult.charge/u.max,w=220,bx=W/2-w/2,by=H-52;
 ctx.save();ctx.fillStyle='rgba(10,12,18,.8)';ctx.fillRect(bx,by,w,26);ctx.fillStyle='#2f7dff';ctx.fillRect(bx,by,w*k,26);ctx.strokeStyle=k>=1?'#eaf7ff':'#667';ctx.lineWidth=2;ctx.strokeRect(bx,by,w,26);
 ctx.fillStyle='#fff';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(k>=1?u.name+' [ESPACIO]':u.name+' '+Math.floor(k*100)+'%',W/2,by+13);ctx.restore();
}
XH.upd.push(pzUpdate);XH.ovr.push(pzDraw);XH.hud.push(pzHud);XH.rst.push(pzReset);
