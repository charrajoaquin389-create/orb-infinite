// ---- RAMATTRA: bastón de miniproyectiles (cadencia altísima) y PLAGA CORRUPTA (área de veneno con grietas eléctricas) ----
function ramHand(){const a=player.ang;return[player.x+Math.cos(a+0.8)*player.r*0.92,player.y+Math.sin(a+0.8)*player.r*0.92]}
function ramTip(){const r=player.ra,S=CHARS[charId].staff,h=ramHand(),a=player.ang,L=S.len-(r?r.kick*3:0);return[h[0]+Math.cos(a)*L,h[1]+Math.sin(a)*L]}
function ramFire(){
 const r=player.ra,S=CHARS[charId].staff,q=ramTip(),a=player.ang+(Math.random()-0.5)*2*S.spread;
 stats.shots++;r.kick=1;
 bullets.push({x:q[0],y:q[1],vx:Math.cos(a)*S.speed,vy:Math.sin(a)*S.speed,life:S.range/S.speed,dmg:S.dmg,r:S.r,color:'#b312ff',ram:true,mini:false});
}
function ramCast(){
 const u=CHARS[charId].ult,r=player.ra,z={x:player.x,y:player.y,r:u.R,t:0,tk:0.15,zk:0.6,zf:0,sd:Math.random()*1e6|0,bolts:[]};
 r.zones.push(z);
 banner={t:1.6,max:1.6,text:'¡'+u.name+'!',col:'#dcb8ff'};shake=Math.max(shake,12);hitStop=Math.max(hitStop,0.05);
 rings.push({x:z.x,y:z.y,t:0,max:0.6,r0:20,r1:u.R*1.1,col:'168,85,247',w:10});rings.push({x:z.x,y:z.y,t:0,max:0.4,r0:10,r1:u.R*0.7,col:'233,213,255',w:5});
 burst(z.x,z.y,'#c58bff',10);burst(z.x,z.y,'#f3e0ff',8);
 ramStartTitan(true); // la ulti también activa la Forma Titán
}
function ramZoneTick(z,dt){
 const u=CHARS[charId].ult;
 z.x=player.x;z.y=player.y; // el aura va con Ramattra
 z.t+=dt;z.tk-=dt;z.zk-=dt;if(z.zf>0)z.zf-=dt;
 const R=z.r*easeOut(Math.min(1,z.t/0.35)),tick=z.tk<=0,zap=z.zk<=0&&z.t<u.dur-0.2;
 if(tick)z.tk+=u.tick;if(zap){z.zk+=u.zap;z.zf=0.18;skyF=Math.max(skyF,0.2)}
 for(const e of enemies){
  if(!e.health.alive)continue;
  if(Math.hypot(e.x-z.x,e.y-z.y)>=R+e.r*0.3)continue;
  e.ramP=0.3;
  {const dx=z.x-e.x,dy=z.y-e.y,d=Math.hypot(dx,dy),core=player.r+e.r+6; // succión como la de Orion
   if(d>core){e.kt=0;const st=Math.min(u.pull*(0.6+0.4*Math.max(0,1-d/R))*dt,d-core),n=Math.max(1,Math.ceil(st/10));
    for(let i=0;i<n;i++){e.x=clamp(e.x+dx/d*st/n,e.r,WW-e.r);e.y=clamp(e.y+dy/d*st/n,e.r,WH-e.r);pushOut(e)}}}
  if(tick){const dm=e.health.damage(u.dmg);if(dm>0){if(Math.random()<0.5)addDmg(e.x,e.y,dm,'#c58bff');if(Math.random()<0.5)burst(e.x,e.y,Math.random()<0.5?'#f3e0ff':'#b06bff',1)}}
  if(zap){const dm=e.health.damage(u.zapDmg);
   if(dm>0){addDmg(e.x,e.y-8,dm,'#efd9ff');burst(e.x,e.y,'#e3c4ff',4);burst(e.x,e.y,'#fff',2);
    if(!e.bo)e.stun=Math.max(e.stun||0,u.zapStun);
    z.bolts.push({e,t:0,max:0.2,seed:Math.random()*1e6|0})}}
 }
 for(let i=z.bolts.length-1;i>=0;i--){z.bolts[i].t+=dt;if(z.bolts[i].t>=z.bolts[i].max)z.bolts.splice(i,1)}
}
function updateRam(dt){
 const r=player.ra;if(!r)return;const c=CHARS[charId],S=c.staff,u=c.ult;
 if(r.kick>0)r.kick=Math.max(0,r.kick-dt*9);
 for(const e of enemies)if(e.ramP>0)e.ramP-=dt;
 for(let i=r.zones.length-1;i>=0;i--){ramZoneTick(r.zones[i],dt);if(r.zones[i].t>=u.dur){ // implosión final
  const z=r.zones[i];for(const[k,w,col]of[[1,12,'168,85,247'],[0.7,6,'243,232,255'],[0.45,4,'240,200,110']])rings.push({x:z.x,y:z.y,t:0,max:0.45,r0:u.R*k,r1:8,col,w});
  burst(z.x,z.y,'#e9d5ff',18);burst(z.x,z.y,'#ffffff',8);shake=Math.max(shake,12);r.zones.splice(i,1)}}
 if(!player.health.alive)return;
 ramTitan(dt);
 if(!r.zones.length&&r.ult.charge>=u.max&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight)){r.ult.charge=0;ramCast()} // ulti: barra llena + Espacio / Q / Shift
 r.cd-=dt*upAtkSpeed();
 if(r.ti.t>0)return; // en forma Titán el clic da puñetazos, no dispara el bastón
 if(!mouse.down)r.cd=Math.max(r.cd,0);
 else{let n=0;while(r.cd<=0&&n<4){r.cd+=1/S.rate;n++;ramFire()}r.cd=Math.max(r.cd,-0.02)}
}
const RAM_ARC=[[5,'147,51,234',0.55],[2,'233,213,255',1],[0.9,'255,255,255',1]]; // trazo fino y nítido
const ramZA=z=>Math.max(0,Math.min(1,z.t/0.25,(CHARS.ramattra.ult.dur-z.t)/0.6)),ramZR=z=>z.r*easeOut(Math.min(1,z.t/0.35));
const ramCirc=(x,y,r,col,w)=>{ctx.beginPath();ctx.arc(x,y,r,0,7);if(w){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()}else{ctx.fillStyle=col;ctx.fill()}};
function ramPoly(r,n,a,step){ctx.beginPath();for(let i=0;i<=n;i++){const q=a+i*step*6.283185/n;ctx[i?'lineTo':'moveTo'](Math.cos(q)*r,Math.sin(q)*r)}ctx.stroke()}
function drawRamUnder(){ // el mundo se oscurece y gira un vórtice morado hacia Ramattra
 const r=player.ra;if(!r)return;const t=performance.now()/1000;
 for(const z of r.zones){
  const a=ramZA(z),R=ramZR(z);if(a<=0)continue;
  ctx.save();ctx.translate(z.x,z.y);ctx.globalAlpha=a;ctx.lineCap='round';
  ctx.fillStyle='rgba(12,2,30,.38)';ctx.beginPath();ctx.rect(-2200,-2200,4400,4400);ctx.moveTo(R,0);ctx.arc(0,0,R,6.2832,0,true);ctx.fill(); // afuera, en penumbra
  const g=ctx.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,'rgba(233,213,255,.75)');g.addColorStop(0.13,'rgba(147,51,234,.6)');g.addColorStop(0.4,'rgba(46,10,82,.62)');g.addColorStop(0.82,'rgba(59,18,110,.38)');g.addColorStop(1,'rgba(192,132,252,.6)');
  ramCirc(0,0,R,g);
  for(let k=0;k<5;k++){ // brazos en espiral
   for(const[w,col]of[[16,'rgba(126,34,206,.28)'],[3,'rgba(216,180,254,.55)']]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();
    for(let i=0;i<=22;i++){const p=i/22,d=R*(0.08+p*0.9),q=k*1.2566+t*1.9-p*3.6;ctx[i?'lineTo':'moveTo'](Math.cos(q)*d,Math.sin(q)*d)}ctx.stroke()}}
  for(let k=0;k<3;k++){const p=(t*0.8+k/3)%1;ramCirc(0,0,R*(1-p*0.85),'rgba(196,160,255,'+0.55*Math.sin(p*Math.PI)+')',2.5)} // ondas que se cierran
  // sello omnic que gira
  ctx.strokeStyle='rgba(240,200,110,.6)';ctx.lineWidth=1.6;ramPoly(R*0.5,6,t*0.5,1);ramPoly(R*0.5,3,t*0.5,1);ramPoly(R*0.5,3,t*0.5+1.0472,1);
  ramCirc(0,0,R*0.54,'rgba(240,200,110,.45)',1.2);
  ctx.strokeStyle='rgba(216,180,254,.7)';ctx.lineWidth=5;ctx.setLineDash([3,11,22,11]);ramCirc(0,0,R*0.66,'rgba(216,180,254,.5)',4);
  ctx.lineDashOffset=t*60;ramCirc(0,0,R*0.3,'rgba(233,213,255,.65)',3);ctx.setLineDash([]);
  ramCirc(0,0,R,'rgba(147,51,234,.4)',14);ramCirc(0,0,R,'#f3e8ff',2.5);ramCirc(0,0,R*0.95,'rgba(192,132,252,.7)',1.5);
  ctx.restore();
 }
}
function drawRamOver(){ // jaula eléctrica, orbes, ataduras a los atrapados y chispas que caen al centro
 const r=player.ra;if(!r)return;const ms=performance.now(),t=ms/1000,u=CHARS[charId].ult,fl=Math.floor(ms/65);
 for(const z of r.zones){
  const a=ramZA(z),R=ramZR(z);if(a<=0)continue;
  const rnd=mkRng(fl*131+z.sd%9973),px=(q,d)=>z.x+Math.cos(q)*d,py=(q,d)=>z.y+Math.sin(q)*d;
  const bolt=(x0,y0,x1,y1,jit,al)=>jag(x0,y0,x1,y1,rnd,jit,RAM_ARC,al);
  ctx.save();ctx.lineCap='round';
  for(let i=0,n=Math.round(46*Q.p);i<n;i++){const p=(t*0.9+i*0.618)%1,q=i*2.4+p*2.6,d=R*(1-p*0.9),al=a*Math.sin(p*Math.PI); // motas succionadas
   ctx.strokeStyle='rgba(243,232,255,'+al+')';ctx.lineWidth=1+2.4*p;ctx.beginPath();ctx.moveTo(px(q-0.09,d+12),py(q-0.09,d+12));ctx.lineTo(px(q,d),py(q,d));ctx.stroke()}
  for(const e of enemies){if(!(e.ramP>0)||!e.health.alive)continue; // ataduras
   jag(z.x,z.y,e.x,e.y,rnd,7,[[3,'147,51,234',0.4],[1,'233,213,255',0.9]],a*(rnd()<0.75?0.8:0.2));ctx.globalAlpha=a;ramCirc(e.x,e.y,e.r+4,'#d8b4fe',2);ctx.globalAlpha=1}
  for(let i=0;i<6;i++){const q=t*0.7+i*1.0472,x=px(q,R),y=py(q,R),q2=q+1.0472; // nodos del borde unidos por rayos
   bolt(x,y,px(q2,R),py(q2,R),15,a*0.9);
   if(rnd()<0.45)bolt(x,y,px(q+rnd()-0.5,R*0.5),py(q+rnd()-0.5,R*0.5),13,a*0.8);
   ctx.save();ctx.globalAlpha=a;ctx.translate(x,y);ctx.rotate(q);ramCirc(0,0,11,'rgba(147,51,234,.55)');ctx.fillStyle='#2e1065';ctx.strokeStyle='#f0c86e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(0,6);ctx.lineTo(-8,0);ctx.lineTo(0,-6);ctx.closePath();ctx.fill();ctx.stroke();ramCirc(0,0,2.5,'#fff');ctx.restore()}
  for(let i=0;i<3;i++){const q=-t*3+i*2.0944,d=player.r*2.3+4*Math.sin(t*6+i),x=px(q,d),y=py(q,d); // orbes en órbita
   ctx.globalAlpha=a;for(let k=3;k>0;k--)ramCirc(px(q+k*0.17,d),py(q+k*0.17,d),7-k*1.6,'rgba(192,132,252,'+(0.7-k*0.18)+')');
   ramCirc(x,y,11,'rgba(147,51,234,.45)');ramCirc(x,y,6,'#3b0764');ramCirc(x,y,6,'#e9d5ff',1.5);ramCirc(x,y,2,'#fff');ctx.globalAlpha=1;
   bolt(z.x,z.y,x,y,6,a)}
  ctx.globalAlpha=a*(0.6+0.4*Math.sin(t*14));ramCirc(z.x,z.y,player.r+9,'#f3e8ff',2);ctx.globalAlpha=a*0.5;ramCirc(z.x,z.y,player.r+15,'#a855f7',5);ctx.globalAlpha=1;
  if(z.t<0.45){const k=z.t/0.45;for(let i=0;i<12;i++){const q=i*0.5236+rnd()*0.3;bolt(z.x,z.y,px(q,z.r*(0.4+k*0.8)),py(q,z.r*(0.4+k*0.8)),18,1-k)}} // estallido inicial
  for(const b of z.bolts){const e=b.e,k=1-b.t/b.max;jag(z.x,z.y,e.x,e.y,mkRng(b.seed+fl),16,[[9,'147,51,234',0.5],[4,'233,213,255',1],[1.8,'255,255,255',1]],k);
   ctx.globalAlpha=k;ramCirc(e.x,e.y,8+18*b.t/b.max,'#fff',3);ramCirc(e.x,e.y,9*k,'#f3e8ff');ctx.globalAlpha=1}
  ctx.restore();
 }
 // ulti lista
 if(player.health.alive&&r.ult.charge>=u.max&&!r.zones.length){ // ulti lista: chispas moradas alrededor
  const rnd=mkRng(Math.floor(t/80)+5);
  for(let i=0;i<3;i++){const an=rnd()*6.283;jag(player.x+Math.cos(an)*(player.r+2),player.y+Math.sin(an)*(player.r+2),player.x+Math.cos(an+0.5)*(player.r+16),player.y+Math.sin(an+0.5)*(player.r+16),rnd,6,[[4,'160,60,255',0.45],[1.4,'235,215,255',1]],1)}}
}
function drawRam(){ // bastón: asta oscura con anillos morados y orbe en la punta
 if(player.ra.ti.t>0){drawRamTitan();return}
 const r=player.ra,P=player,a=P.ang,t=performance.now()/1000,firing=mouse.down&&!over,h=ramHand(),tip=ramTip(),hx=h[0],hy=h[1],ca=Math.cos(a),sa=Math.sin(a);
 const bx=hx-ca*12,by=hy-sa*12;
 if(r.zones.length){ctx.strokeStyle='rgba(180,110,255,'+(0.4+0.2*Math.sin(t*8))+')';ctx.lineWidth=3;ctx.setLineDash([6,6]);ctx.lineDashOffset=-t*30;ctx.beginPath();ctx.arc(P.x,P.y,P.r+8,0,7);ctx.stroke();ctx.setLineDash([])}
 ctx.save();ctx.lineCap='round';
 ctx.strokeStyle='#1b0d2e';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(tip[0],tip[1]);ctx.stroke();
 ctx.strokeStyle='#6b3fb0';ctx.lineWidth=5;ctx.stroke();
 ctx.strokeStyle='rgba(215,175,255,.85)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(bx-sa*1.5,by+ca*1.5);ctx.lineTo(tip[0]-sa*1.5,tip[1]+ca*1.5);ctx.stroke();
 ctx.strokeStyle='#2a1248';ctx.lineWidth=7;for(const k of[0.28,0.55]){const px=bx+(tip[0]-bx)*k,py=by+(tip[1]-by)*k;ctx.beginPath();ctx.moveTo(px-sa*3.5,py+ca*3.5);ctx.lineTo(px+sa*3.5,py-ca*3.5);ctx.stroke()}
 ctx.restore();
 // punta: dos púas y orbe
 ctx.strokeStyle='#2a1248';ctx.lineWidth=3;ctx.lineCap='round';
 for(const sd of[-1,1]){ctx.beginPath();ctx.moveTo(tip[0]-ca*3,tip[1]-sa*3);ctx.lineTo(tip[0]+ca*6-sa*sd*7,tip[1]+sa*6+ca*sd*7);ctx.stroke()}
 ctx.lineCap='butt';
 const gr=ctx.createRadialGradient(tip[0],tip[1],1,tip[0],tip[1],firing?20:13);gr.addColorStop(0,'rgba(240,215,255,'+(firing?0.95:0.7)+')');gr.addColorStop(1,'rgba(168,85,247,0)');
 ctx.fillStyle=gr;ctx.beginPath();ctx.arc(tip[0],tip[1],firing?20:13,0,7);ctx.fill();
 ctx.fillStyle='#efdcff';ctx.beginPath();ctx.arc(tip[0],tip[1],4.5+(firing?1.5*Math.sin(t*60):0),0,7);ctx.fill();ctx.strokeStyle='#7a35d0';ctx.lineWidth=1.8;ctx.stroke();
 if(firing){const rnd=mkRng(Math.floor(t*1000/45)+3);jag(tip[0],tip[1],tip[0]+ca*16+(rnd()-0.5)*18,tip[1]+sa*16+(rnd()-0.5)*18,rnd,5,[[4,'160,60,255',0.5],[1.4,'245,230,255',1]],1)}
 ctx.fillStyle='#8a4fd6';ctx.beginPath();ctx.arc(hx,hy,6,0,7);ctx.fill();ctx.strokeStyle='#2a1248';ctx.lineWidth=2;ctx.stroke(); // mano
}
function drawRamHud(){
 const r=player.ra,u=CHARS[charId].ult,z=r.zones[0];ramChip();
 if(!z){drawChargeBar(u,r.ult.charge);return}
 const left=Math.max(0,u.dur-z.t);
 drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>{ctx.fillStyle='#2a3142';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=u.theme.fill;ctx.fillRect(bx,by,bw*left/u.dur,bh)},'ACTIVA · '+left.toFixed(1)+'s','#fff');
}

// ---- RAM: combo de cortes perforantes, dash, escudo y evasión ----
function fireWindCut(big){
 const r=player.wr,V=CHARS.ram.wind,a=Math.atan2(mouse.y+cam.y-player.y,mouse.x+cam.x-player.x),speed=big?V.bigSpeed:V.smallSpeed;
 stats.shots++;r.kick=0.12;
 bullets.push({x:player.x+Math.cos(a)*(player.r+8),y:player.y+Math.sin(a)*(player.r+8),vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:V.range/speed,dmg:big?V.bigDmg:V.smallDmg,r:big?V.bigR:V.smallR,color:'#43e58a',windCut:true,big,ang:a,hit:new Set()});
 rings.push({x:player.x+Math.cos(a)*(player.r+10),y:player.y+Math.sin(a)*(player.r+10),t:0,max:0.2,r0:4,r1:big?48:30,col:'90,255,165',w:big?6:4});
 burst(player.x+Math.cos(a)*(player.r+12),player.y+Math.sin(a)*(player.r+12),big?'#caffdc':'#67f3a3',big?7:4);
 for(let i=0;i<(big?6:3)&&parts.length<150*Q.p;i++){const sa=a+(Math.random()-0.5)*0.7,v=120+Math.random()*160,m=0.25+Math.random()*0.15;parts.push({x:player.x+Math.cos(a)*(player.r+12),y:player.y+Math.sin(a)*(player.r+12),vx:Math.cos(sa)*v,vy:Math.sin(sa)*v,t:m,max:m,color:Math.random()<0.5?'#e9fff1':'#67f3a3',s:2+Math.random()*2})} // ráfaga de aire
}
function updateWindRam(dt,dx,dy){
 const r=player.wr;if(!r)return false;const V=CHARS.ram.wind,U=CHARS.ram.ult;
 r.dash.cd=Math.max(0,r.dash.cd-dt*upCdr());r.shield.cd=Math.max(0,r.shield.cd-dt*upCdr());
 if(r.shield.t>0){r.shield.t=Math.max(0,r.shield.t-dt);if(!r.shield.t){r.shield.hp=0;burst(player.x,player.y,'#9fffc7',5)}}
 const k1=!!keys.Digit1,k2=!!keys.Digit2,dashPress=k1&&!r.p1,shieldPress=k2&&!r.p2;r.p1=k1;r.p2=k2;
 if(dashPress&&r.dash.cd<=0){
  let x=dx,y=dy;if(Math.hypot(x,y)<0.12){const a=Math.atan2(mouse.y+cam.y-player.y,mouse.x+cam.x-player.x);x=Math.cos(a);y=Math.sin(a)}
  const l=Math.hypot(x,y)||1;r.dash.x=x/l;r.dash.y=y/l;r.dash.t=V.dashT;r.dash.cd=V.dashCd;
  rings.push({x:player.x,y:player.y,t:0,max:0.3,r0:player.r*0.6,r1:player.r+60,col:'95,255,180',w:6});burst(player.x,player.y,'#aaffca',9);
 }
 if(shieldPress&&r.shield.cd<=0){
  r.shield.t=V.shieldDur;r.shield.hp=V.shieldHp;r.shield.cd=V.shieldCd;
  rings.push({x:player.x,y:player.y,t:0,max:0.4,r0:player.r,r1:player.r+58,col:'145,245,205',w:7});burst(player.x,player.y,'#c7ffe3',10);shake=Math.max(shake,3);
 }
 r.ult.t=Math.max(0,r.ult.t-dt);
 if(r.ult.charge>=U.max&&!r.ult.t&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight)){
  r.ult.charge=0;r.ult.t=U.dur;banner={t:1.8,max:1.8,text:'¡'+U.name+'!',col:'#aaffd0'};
  rings.push({x:player.x,y:player.y,t:0,max:0.65,r0:player.r,r1:150,col:'110,255,175',w:9});rings.push({x:player.x,y:player.y,t:0,max:0.5,r0:player.r+8,r1:95,col:'225,255,235',w:4});
  burst(player.x,player.y,'#9affc5',18);shake=Math.max(shake,7);hitStop=Math.max(hitStop,0.035);
 }
 if(mouse.down){
  r.idle=0;r.cd-=dt*upAtkSpeed();
  if(r.cd<=0){const big=r.combo===2;fireWindCut(big);r.combo=(r.combo+1)%3;r.cd=big?V.reset:V.interval}
 }else{r.idle+=dt;if(r.idle>0.72)r.combo=0;r.cd=Math.max(0,r.cd-dt*upAtkSpeed())}
 r.kick=Math.max(0,(r.kick||0)-dt);
 if(parts.length<150*Q.p){ // estela de viento: chispas en el dash y motas girando hacia el centro en la ulti
  if(r.dash.t>0)for(let i=0;i<2;i++){const m=0.3+Math.random()*0.2;parts.push({x:player.x+(Math.random()-0.5)*player.r,y:player.y+(Math.random()-0.5)*player.r,vx:-r.dash.x*80+(Math.random()-0.5)*40,vy:-r.dash.y*80+(Math.random()-0.5)*40,t:m,max:m,color:Math.random()<0.5?'#d8ffe8':'#6fffae',s:2+Math.random()*2})}
  if(r.ult.t>0&&Math.random()<dt*34){const a=Math.random()*6.283,d=player.r+60,m=0.45;parts.push({x:player.x+Math.cos(a)*d,y:player.y+Math.sin(a)*d,vx:-Math.cos(a)*d*1.7+Math.cos(a+1.57)*60,vy:-Math.sin(a)*d*1.7+Math.sin(a+1.57)*60,t:m,max:m,color:Math.random()<0.5?'#c9ffe0':'#58dc9a',s:2+Math.random()*2})}
 }
 let dashing=r.dash.t>0;
 if(dashing){
  const travel=Math.min(r.dash.t,dt),distance=V.dash/V.dashT*travel,steps=Math.max(1,Math.ceil(distance/8));
  for(let i=0;i<steps;i++){const nx=clamp(player.x+r.dash.x*distance/steps,player.r,WW-player.r),ny=clamp(player.y+r.dash.y*distance/steps,player.r,WH-player.r);if(solidAt(nx,ny))break;player.x=nx;player.y=ny}
  player.vx=r.dash.x*V.dash/V.dashT;player.vy=r.dash.y*V.dash/V.dashT;r.dash.t=Math.max(0,r.dash.t-dt);if(!r.dash.t){player.vx=0;player.vy=0}
 }
 return dashing;
}
function windCrescent(R){ // media luna con la panza hacia +x
 ctx.beginPath();ctx.moveTo(-R*0.2,-R*1.25);ctx.quadraticCurveTo(R*1.9,0,-R*0.2,R*1.25);ctx.quadraticCurveTo(R*0.55,0,-R*0.2,-R*1.25);ctx.closePath();
}
function drawWindCut(b){
 const t=performance.now()/1000,big=b.big,R=b.r*(big?2.1:1.5),ux=Math.cos(b.ang),uy=Math.sin(b.ang),px=-uy,py=ux,pulse=0.92+0.08*Math.sin(t*26+b.x*0.02);
 ctx.save();ctx.lineCap='round';
 // estela: ecos de la hoja que se desvanecen hacia atrás
 const n=big?6:4,gap=R*(big?0.55:0.5);
 for(let i=n;i>=1;i--){ctx.save();ctx.translate(b.x-ux*gap*i,b.y-uy*gap*i);ctx.rotate(b.ang);ctx.scale(1-i*0.06,1-i*0.1);ctx.fillStyle='rgba(120,255,175,'+(0.26*(1-i/(n+1)))+')';windCrescent(R);ctx.fill();ctx.restore()}
 // hebras de aire que se deshilachan detrás del tajo
 const m=big?2:1;
 for(let i=-m;i<=m;i++){const off=i*R*0.45,len=R*(1.6+0.9*Math.abs(Math.sin(t*9+i*1.7+b.x*0.01))),sx=b.x+px*off-ux*R*0.2,sy=b.y+py*off-uy*R*0.2,g=ctx.createLinearGradient(sx,sy,sx-ux*len,sy-uy*len);
  g.addColorStop(0,'rgba(225,255,238,'+(0.45-Math.abs(i)*0.1)+')');g.addColorStop(1,'rgba(120,255,175,0)');ctx.strokeStyle=g;ctx.lineWidth=big?2.4:1.6;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx-ux*len,sy-uy*len);ctx.stroke()}
 // hoja principal con filo brillante
 ctx.translate(b.x,b.y);ctx.rotate(b.ang);ctx.scale(pulse,pulse);
 ctx.shadowColor='#62ffa4';ctx.shadowBlur=big?24:14;
 const g=ctx.createLinearGradient(-R*0.2,0,R*0.9,0);g.addColorStop(0,'#15ae61');g.addColorStop(0.55,'#78ffac');g.addColorStop(1,'#f2fff7');
 ctx.fillStyle=g;windCrescent(R);ctx.fill();ctx.shadowBlur=0;
 ctx.strokeStyle='rgba(245,255,250,.95)';ctx.lineWidth=big?2.6:1.8;ctx.beginPath();ctx.moveTo(-R*0.2,-R*1.25);ctx.quadraticCurveTo(R*1.9,0,-R*0.2,R*1.25);ctx.stroke();
 if(big){ctx.save();ctx.scale(0.62,0.62);ctx.translate(R*0.28,0);ctx.fillStyle='rgba(255,255,255,.55)';windCrescent(R);ctx.fill();ctx.restore()} // núcleo blanco del tajo grande
 ctx.restore();
}
function drawWindRam(){
 const r=player.wr,V=CHARS.ram.wind,t=performance.now()/1000,x=player.x,y=player.y,R=player.r,ult=r.ult.t>0,dsh=r.dash.t>0,kick=Math.min(1,(r.kick||0)/0.12);
 // aura suave que respira
 const gl=ctx.createRadialGradient(x,y,R*0.5,x,y,R+30);gl.addColorStop(0,'rgba(110,255,170,'+(0.16+0.05*Math.sin(t*3))+')');gl.addColorStop(1,'rgba(110,255,170,0)');
 ctx.fillStyle=gl;ctx.beginPath();ctx.arc(x,y,R+30,0,7);ctx.fill();
 // vientos orbitales: hebras curvas que giran más rápido en dash y ulti
 ctx.save();ctx.lineCap='round';const spd=ult?4.2:dsh?5:1.5;
 for(let i=0;i<3;i++){const a0=t*spd+i*2.094,rr=R+9+3*Math.sin(t*2.2+i*2);ctx.strokeStyle='rgba(185,255,215,'+(0.22+0.12*Math.sin(t*3+i))+')';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(x,y,rr,a0,a0+0.95);ctx.stroke();ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(x,y,rr+5,a0+0.3,a0+0.8);ctx.stroke()}
 ctx.restore();
 // Paso Aéreo: ecos alargados + líneas de velocidad
 if(dsh){const ux=r.dash.x,uy=r.dash.y,px=-uy,py=ux,ang=Math.atan2(uy,ux);
  for(let i=1;i<=6;i++){ctx.save();ctx.translate(x-ux*i*9,y-uy*i*9);ctx.rotate(ang);ctx.globalAlpha=0.22*(1-i/7);ctx.fillStyle=i%2?'#78ffac':'#d8ffe8';ctx.beginPath();ctx.ellipse(0,0,R*(1+i*0.1),R*(1-i*0.09),0,0,7);ctx.fill();ctx.restore()}
  ctx.save();ctx.lineCap='round';
  for(let i=-3;i<=3;i++){const off=i*R*0.3,len=45+30*Math.abs(Math.sin(i*2.3+t*30)),sx=x+px*off-ux*R*0.4,sy=y+py*off-uy*R*0.4,g=ctx.createLinearGradient(sx,sy,sx-ux*len,sy-uy*len);g.addColorStop(0,'rgba(235,255,242,.7)');g.addColorStop(1,'rgba(110,255,170,0)');ctx.strokeStyle=g;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx-ux*len,sy-uy*len);ctx.stroke()}
  ctx.restore()}
 // Visión Absoluta: vórtice de tres brazos, onda expansiva y anillos
 if(ult){const a=Math.min(1,r.ult.t/0.25),rot=t*2.8,pr=t%1;
  ctx.save();ctx.lineCap='round';
  for(let k=0;k<3;k++){ctx.beginPath();for(let j=0;j<=22;j++){const f=j/22,d=R+6+f*58,an=-rot*0.9+k*2.094+f*2.6;ctx[j?'lineTo':'moveTo'](x+Math.cos(an)*d,y+Math.sin(an)*d)}ctx.strokeStyle='rgba(150,255,195,'+(0.4*a)+')';ctx.lineWidth=2.4;ctx.stroke()}
  ctx.strokeStyle='rgba(200,255,225,'+(0.5*(1-pr)*a)+')';ctx.lineWidth=3*(1-pr)+1;ctx.beginPath();ctx.arc(x,y,R+10+pr*60,0,7);ctx.stroke();
  ctx.strokeStyle='rgba(120,255,180,'+(0.3+0.18*Math.sin(t*9))+')';ctx.lineWidth=3;ctx.setLineDash([11,9]);ctx.lineDashOffset=-t*48;ctx.beginPath();ctx.arc(x,y,R+28,rot,rot+5.2);ctx.stroke();ctx.setLineDash([]);
  for(let i=0;i<8;i++){const an=rot+i*0.785,d=R+16+7*Math.sin(t*5+i);ctx.strokeStyle='rgba(220,255,232,'+(0.55*a)+')';ctx.lineWidth=2.3;ctx.beginPath();ctx.moveTo(x+Math.cos(an)*d,y+Math.sin(an)*d);ctx.lineTo(x+Math.cos(an+0.2)*(d+18),y+Math.sin(an+0.2)*(d+18));ctx.stroke()}
  ctx.restore()}
 // El Huma: escudo hexagonal con corriente giratoria; parpadea cuando está por romperse
 if(r.shield.t>0&&r.shield.hp>0){
  const f=r.shield.hp/V.shieldHp,rot=-t*0.75;
  ctx.save();if(f<0.3)ctx.globalAlpha=0.55+0.45*Math.abs(Math.sin(t*30));
  ctx.fillStyle='rgba(142,245,200,'+(0.07+0.08*f)+')';ctx.beginPath();ctx.arc(x,y,R+18,0,7);ctx.fill();
  ctx.setLineDash([6,10]);ctx.lineDashOffset=t*30;ctx.strokeStyle='rgba(200,255,225,'+(0.25+0.25*f)+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,R+26,0,7);ctx.stroke();ctx.setLineDash([]);
  for(let i=0;i<8;i++){const an=rot+i*6.283185/8,rr=R+20;ctx.save();ctx.translate(x+Math.cos(an)*rr,y+Math.sin(an)*rr);ctx.rotate(an+t*0.35);ctx.fillStyle='rgba(192,255,225,'+(0.28+0.5*f)+')';ctx.strokeStyle='rgba(238,255,245,.9)';ctx.lineWidth=1.7;ctx.beginPath();for(let j=0;j<6;j++){const a=j*Math.PI/3,rad=j%2?7:10;ctx[j?'lineTo':'moveTo'](Math.cos(a)*rad,Math.sin(a)*rad)}ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
  ctx.strokeStyle='rgba(166,255,211,.75)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,R+32,-Math.PI/2,-Math.PI/2+6.283185*Math.max(0,r.shield.t/V.shieldDur));ctx.stroke();ctx.restore()
 }
 // orbe + emblema de viento (aletea y destella al disparar)
 orb(player,1);
 ctx.save();ctx.translate(x,y);ctx.rotate(player.ang);ctx.scale(1+0.25*kick+0.03*Math.sin(t*5),1);
 ctx.shadowColor='#7dffb5';ctx.shadowBlur=6+10*kick;
 ctx.fillStyle=kick>0.1?'#eafff3':'#b8ffd4';ctx.strokeStyle='#237b4d';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(4,-R*0.55);ctx.quadraticCurveTo(R*0.55,-R*0.6,R*0.72,-R*0.18);ctx.quadraticCurveTo(R*0.25,-R*0.26,4,-R*0.55);ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.moveTo(4,R*0.55);ctx.quadraticCurveTo(R*0.55,R*0.6,R*0.72,R*0.18);ctx.quadraticCurveTo(R*0.25,R*0.26,4,R*0.55);ctx.fill();ctx.stroke();
 ctx.restore();
 if(ult){ctx.save();ctx.globalAlpha=0.12+0.08*Math.sin(t*12);const g=ctx.createRadialGradient(x,y,2,x,y,R+54);g.addColorStop(0,'rgba(120,255,180,.7)');g.addColorStop(1,'rgba(120,255,180,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,R+54,0,7);ctx.fill();ctx.restore()}
}
function windRamSkillState(i){
 const r=player.wr,V=CHARS.ram.wind,s=i?r.shield:r.dash,cd=i?V.shieldCd:V.dashCd,on=i?r.shield.t>0:r.dash.t>0;
 return{on,ready:on||s.cd<=0,frac:on?1:1-s.cd/cd,text:on?(i?r.shield.t:r.dash.t).toFixed(1)+'s':s.cd>0?Math.ceil(s.cd)+'s':''}
}
function drawWindRamChip(i){
 if(cfg.touch)return;const q=windRamSkillState(i),x=14+i*164,y=H-62,col=i?'#a8f3ce':'#68e99e',name=i?'El Huma':'Paso Aéreo';
 ctx.save();ctx.fillStyle='rgba(10,12,18,.76)';ctx.beginPath();ctx.roundRect(x,y,156,26,8);ctx.fill();
 ctx.fillStyle=q.on?'rgba(115,240,175,.38)':'rgba(115,240,175,.18)';ctx.beginPath();ctx.roundRect(x+1,y+1,154*Math.max(0.06,q.frac),24,7);ctx.fill();
 ctx.strokeStyle=q.ready?col:'rgba(255,255,255,.14)';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x,y,156,26,8);ctx.stroke();
 ctx.fillStyle=q.ready?col:'#343e3b';ctx.beginPath();ctx.roundRect(x+4,y+4,18,18,5);ctx.fill();ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=q.ready?'#07311d':'#829188';ctx.font='bold 12px system-ui';ctx.fillText(String(i+1),x+13,y+14);
 ctx.textAlign='left';ctx.fillStyle=q.ready?'#fff':'#8b948e';ctx.font='11px system-ui';ctx.fillText(name,x+28,y+14);ctx.textAlign='right';ctx.fillStyle=q.on?'#ddffeb':'#a4ada7';ctx.font='10px system-ui';ctx.fillText(q.text,x+151,y+14);ctx.restore();ctx.textBaseline='alphabetic';
}
function drawWindRamTouch(){
 const r=player.wr;if(!r)return;
 for(let i=0;i<2;i++){const B=abPos(i),q=windRamSkillState(i),pr=tj['b'+(i+1)]>0;
  ctx.save();ctx.globalAlpha=q.ready?1:0.6;ctx.fillStyle='rgba(10,12,18,.74)';ctx.beginPath();ctx.arc(B.x,B.y,B.r,0,7);ctx.fill();
  ctx.strokeStyle=q.ready?'#74efa9':'rgba(255,255,255,.18)';ctx.lineWidth=4;ctx.stroke();
  if(!q.ready){ctx.strokeStyle='rgba(150,255,195,.9)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(B.x,B.y,B.r-1,-Math.PI/2,-Math.PI/2+6.283185*q.frac);ctx.stroke()}
  if(pr){ctx.fillStyle='rgba(255,255,255,.24)';ctx.beginPath();ctx.arc(B.x,B.y,B.r,0,7);ctx.fill()}
  ctx.fillStyle=q.ready?'#fff':'#8d94a3';ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(q.ready?(i?'HUMA':'DASH'):q.text,B.x,B.y+1);ctx.restore()
 }
}
function drawWindRamHud(){
 const r=player.wr,u=CHARS[charId].ult;drawWindRamChip(0);drawWindRamChip(1);
 if(r.ult.t>0)drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>{ctx.fillStyle='#2a3142';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=u.theme.fill;ctx.fillRect(bx,by,bw*Math.max(0,r.ult.t/u.dur),bh)},'ESQUIVA · '+r.ult.t.toFixed(1)+'s','#effff5');
 else drawChargeBar(u,r.ult.charge);
}

// ---- RAMATTRA: FORMA TITÁN (tecla 1): crece y pelea a puñetazos con ECO ----
const RT_PT=0.16;
function ramTitanState(){const T=CHARS[charId].titan,ti=player.ra.ti;
 if(ti.t>0)return{on:true,rdy:false,frac:Math.min(1,ti.t/T.dur),txt:ti.t.toFixed(1)+'s'};
 if(ti.cd>0)return{on:false,rdy:false,frac:1-ti.cd/T.cd,txt:Math.ceil(ti.cd)+'s'};
 return{on:false,rdy:true,frac:1,txt:'LISTA'}}
function ramFistPos(h,k){ // k<0: reposo; si no, 0..1 progreso del puñetazo (igual que el boxeador)
 const side=h?1:-1,r=player.r,T=CHARS[charId].titan,far=r+T.reach;let ao=0.8,dd=0.95*r;
 if(k>=0){if(k<0.5){const u=easeOut(k*2);ao=0.8+(0.1-0.8)*u;dd=0.95*r+(far-0.95*r)*u}else{const u=(k-0.5)*2;ao=0.1+0.7*u;dd=far+(0.95*r-far)*u}}
 const a=player.ang+side*ao;return[player.x+Math.cos(a)*dd,player.y+Math.sin(a)*dd]}
function ramStartTitan(fromUlt){ // inicia la Forma Titán (tecla 1 o al lanzar la ulti); desde la ulti reinicia la duración aunque ya esté activa o en recarga
 const T=CHARS[charId].titan,ti=player.ra.ti;
 ti.t=fromUlt?CHARS[charId].ult.dur:T.dur;ti.cd=T.cd;ti.pc=0; // desde la ulti dura exactamente lo mismo que el área de veneno
 rings.push({x:player.x,y:player.y,t:0,max:0.5,r0:20,r1:150,col:'176,40,255',w:9});rings.push({x:player.x,y:player.y,t:0,max:0.35,r0:10,r1:90,col:'240,200,255',w:4});burst(player.x,player.y,'#b312ff',10);burst(player.x,player.y,'#f0c8ff',6);
 if(!fromUlt){shake=Math.max(shake,8);hitStop=Math.max(hitStop,0.03);banner={t:1.1,max:1.1,text:'¡'+T.name+'!',col:'#dcb8ff'}} // desde la ulti ya hay cartel, sacudida y hit-stop propios
}
function ramTitan(dt){
 const r=player.ra,T=CHARS[charId].titan,ti=r.ti;
 const k1=!!keys.Digit1,e1=k1&&!ti.p1;ti.p1=k1;
 if(ti.cd>0)ti.cd-=dt*upCdr();
 if(e1&&ti.t<=0&&ti.cd<=0&&player.health.alive)ramStartTitan(false);
 const on=ti.t>0;if(on)ti.t=Math.max(0,ti.t-dt);
 // tamaño: crece rápido, vuelve a la normalidad al terminar (solo crece si hay hueco)
 const tg=ti.base*(on?T.scale:1),cur=player.r;
 if(tg>cur){const nr=Math.min(tg,cur+dt*70);if(freeSpot(player.x,player.y,nr))player.r=nr}else if(tg<cur)player.r=Math.max(tg,cur-dt*70);
 if(on&&parts.length<130*Q.p&&Math.random()<dt*30)burst(player.x+(Math.random()-0.5)*player.r*1.6,player.y+(Math.random()-0.5)*player.r*1.6,Math.random()<0.5?'#b312ff':'#e0a6ff',1);
 // puñetazos
 if(ti.pc>0)ti.pc-=dt;
 if(on&&mouse.down&&ti.pc<=0&&!over){ti.hand^=1;ti.pc=1/T.rate;stats.shots++;ti.pu.push({h:ti.hand,t:0,a:player.ang,hit:false})}
 for(let i=ti.pu.length-1;i>=0;i--){const p=ti.pu[i];p.t+=dt;
  if(!p.hit&&p.t>=RT_PT*0.4){p.hit=true;ramPunchHit(p)}
  if(p.t>=RT_PT)ti.pu.splice(i,1)}
 // ecos
 for(let i=ti.ec.length-1;i>=0;i--){const c=ti.ec[i];c.w-=dt;if(c.w>0)continue;
  const st=T.eco.speed*dt;c.d+=st;c.x+=Math.cos(c.a)*st;c.y+=Math.sin(c.a)*st;c.f=(c.f||0)+dt;
  if(solidAt(c.x,c.y)||c.d>=T.eco.dist){c.dead=true}
  for(const e of enemies){if(!e.health.alive||c.hit.has(e))continue;
   if(Math.hypot(e.x-c.x,e.y-c.y)>=e.r+T.eco.r)continue;
   c.hit.add(e);const dm=e.health.damage(T.eco.dmg);
   if(dm>0){addDmg(e.x,e.y,dm,'#e0a6ff');burst(e.x,e.y,'#b312ff',4);burst(e.x,e.y,'#fff',2);rings.push({x:e.x,y:e.y,t:0,max:0.25,r0:e.r*0.5,r1:e.r+30,col:'200,120,255',w:4});if(!e.bo)knock(e,Math.cos(c.a),Math.sin(c.a),T.kb*0.6);shake=Math.max(shake,3)}}
  if(c.dead)ti.ec.splice(i,1)}
}
function ramPunchHit(p){
 const T=CHARS[charId].titan,ti=player.ra.ti,R=player.r+T.reach,hitSet=new Set();let n=0;
 const fp=ramFistPos(p.h,0.5);
 for(const e of enemies){if(!e.health.alive)continue;
  const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy);if(d>R+e.r)continue;
  let da=Math.abs(Math.atan2(dy,dx)-p.a);if(da>Math.PI)da=6.283185-da;
  if(da>0.75&&d>e.r+player.r*0.9)continue; // cono ancho delante
  hitSet.add(e);const dm=e.health.damage(T.dmg);
  if(dm>0){n++;addDmg(e.x,e.y-6,dm,'#f0c8ff');burst(e.x,e.y,'#b312ff',6);burst(e.x,e.y,'#fff',3);rings.push({x:e.x,y:e.y,t:0,max:0.3,r0:e.r*0.6,r1:e.r+38,col:'176,40,255',w:6});if(!e.bo)knock(e,dx,dy,T.kb)}}
 if(n){shake=Math.max(shake,5);hitStop=Math.max(hitStop,0.025);if(!player.ra.zones.length){const U=CHARS[charId].ult;player.ra.ult.charge=Math.min(U.max,player.ra.ult.charge+1.5*n)}}
 // eco: dos puños fantasma salen detrás del golpe y siguen de largo
 for(let q=0;q<2;q++){const o=q?0.12:0;ti.ec.push({x:fp[0],y:fp[1],a:p.a+(q?(p.h?1:-1)*0.18:0),d:0,w:T.eco.delay*(1+q),hit:new Set(hitSet),f:0,q})}
 rings.push({x:player.x+Math.cos(p.a)*(player.r+10),y:player.y+Math.sin(p.a)*(player.r+10),t:0,max:0.25,r0:8,r1:player.r+34,col:'200,120,255',w:5});
}
function drawRamTitan(){
 const P=player,r=P.ra,ti=r.ti,T=CHARS[charId].titan,t=performance.now()/1000,fl=Math.floor(t*1000/60);
 const pulse=0.5+0.5*Math.sin(t*9),fr=Math.min(1,ti.t/0.6);
 ctx.save();ctx.strokeStyle='rgba(190,80,255,'+(0.45+0.25*pulse)*fr+')';ctx.lineWidth=4;ctx.beginPath();ctx.arc(P.x,P.y,P.r+9,0,7);ctx.stroke();
 ctx.strokeStyle='rgba(240,200,255,'+0.25*fr+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(P.x,P.y,P.r+16+4*pulse,0,7);ctx.stroke();ctx.restore();
 {const rn=mkRng(fl+9);for(let i=0;i<2;i++){const an=rn()*6.283;jag(P.x+Math.cos(an)*(P.r*0.4),P.y+Math.sin(an)*(P.r*0.4),P.x+Math.cos(an+0.4)*(P.r*0.95),P.y+Math.sin(an+0.4)*(P.r*0.95),rn,5,[[4,'176,40,255',0.4],[1.3,'240,215,255',1]],0.8)}} // venas eléctricas
 // ecos (puños fantasma que viajan)
 for(const c of ti.ec){if(c.w>0)continue;const k=1-c.d/T.eco.dist;
  for(let g=3;g>=0;g--){const bx=c.x-Math.cos(c.a)*g*14,by=c.y-Math.sin(c.a)*g*14,al=(0.5-g*0.11)*(0.4+0.6*k);if(al<=0)continue;
   ctx.fillStyle='rgba(176,40,255,'+al*0.6+')';ctx.beginPath();ctx.arc(bx,by,T.eco.r*(1-g*0.08),0,7);ctx.fill();
   ctx.strokeStyle='rgba(240,200,255,'+al+')';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(bx,by,T.eco.r*(1-g*0.08),0,7);ctx.stroke()}
  ctx.strokeStyle='rgba(220,150,255,'+0.4*k+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(c.x,c.y,T.eco.r+8+6*Math.sin(c.d*0.08),0,7);ctx.stroke()}
 // puños
 for(let h=0;h<2;h++){
  let pu=null;for(const p of ti.pu)if(p.h===h)pu=p;
  const k=pu?Math.min(1,pu.t/RT_PT):-1,f=ramFistPos(h,k),ext=k>=0?Math.sin(Math.min(1,k)*Math.PI):0,fr2=Math.max(11,P.r*0.45);
  if(pu&&ext>0.2)for(let g=1;g<=3;g++){const q=ramFistPos(h,Math.max(0,k-g*0.1));ctx.fillStyle='rgba(176,40,255,'+0.22/g+')';ctx.beginPath();ctx.arc(q[0],q[1],fr2,0,7);ctx.fill()}
  ctx.strokeStyle='#2a1248';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(P.x+Math.cos(P.ang+(h?1:-1)*0.5)*P.r*0.6,P.y+Math.sin(P.ang+(h?1:-1)*0.5)*P.r*0.6);ctx.lineTo(f[0],f[1]);ctx.stroke(); // brazo
  if(pu){ctx.fillStyle='rgba(176,40,255,.4)';ctx.beginPath();ctx.arc(f[0],f[1],fr2+7,0,7);ctx.fill()}
  ctx.fillStyle=pu?'#e0a6ff':'#9a4ae0';ctx.beginPath();ctx.arc(f[0],f[1],fr2,0,7);ctx.fill();ctx.strokeStyle='#2a1248';ctx.lineWidth=2.5;ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(f[0]-fr2*0.2,f[1]-fr2*0.2,fr2*0.55,3.6,5.2);ctx.stroke()}
}
function ramChip(){
 if(cfg.touch)return;const q=ramTitanState(),x=14,y=H-62;
 ctx.save();ctx.fillStyle='rgba(10,12,18,.75)';ctx.beginPath();ctx.roundRect(x,y,150,26,8);ctx.fill();
 ctx.fillStyle=q.on?'rgba(176,40,255,.45)':'rgba(176,40,255,.2)';ctx.beginPath();ctx.roundRect(x+1,y+1,148*Math.max(0.06,q.frac),24,7);ctx.fill();
 ctx.strokeStyle=q.on||q.rdy?'#c04dff':'rgba(255,255,255,.14)';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x,y,150,26,8);ctx.stroke();
 ctx.fillStyle=q.rdy||q.on?'#c04dff':'#2a2840';ctx.beginPath();ctx.roundRect(x+4,y+4,18,18,5);ctx.fill();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=q.rdy||q.on?'#220538':'#6b6785';ctx.font='bold 12px system-ui';ctx.fillText('1',x+13,y+14);
 ctx.textAlign='left';ctx.fillStyle=q.rdy||q.on?'#fff':'#6b7285';ctx.fillText('Titán',x+28,y+14);
 ctx.textAlign='right';ctx.fillStyle=q.on?'#f0c8ff':'#8d94a3';ctx.font='11px system-ui';ctx.fillText(q.txt,x+144,y+14);
 ctx.restore();ctx.textBaseline='alphabetic';
}
function drawRamTouch(){
 const z=player.ra;if(!z)return;const B=abPos(0),pr=tj.b1>0,q=ramTitanState();
 ctx.save();ctx.globalAlpha=q.rdy||q.on?1:0.6;ctx.fillStyle='rgba(10,12,18,.72)';ctx.beginPath();ctx.arc(B.x,B.y,B.r,0,7);ctx.fill();
 ctx.strokeStyle=q.rdy||q.on?'#c04dff':'rgba(255,255,255,.18)';ctx.lineWidth=4;ctx.stroke();
 if(!q.rdy){ctx.strokeStyle='rgba(220,150,255,.9)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(B.x,B.y,B.r-1,-Math.PI/2,-Math.PI/2+6.283185*q.frac);ctx.stroke()}
 if(pr){ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.arc(B.x,B.y,B.r,0,7);ctx.fill()}
 ctx.fillStyle=q.rdy||q.on?'#fff':'#8d94a3';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(q.on||q.rdy?'TITÁN':q.txt,B.x,B.y+1);ctx.restore();
}

// ---- STEVE: espada de diamante / arco (tecla 1 cambia de arma) y WARDEN (ulti: aliado que protege y pelea hasta que lo derrotan) ----
// Reutiliza de Vendetta: swing(), angDiff(), sweepHit(), decal('slash'), SWK y el mismo esquema windup -> golpe -> recovery. Los efectos van en celeste.
const SV_PALS=[ // madera · piedra · hierro · diamante. tr = colores de la estela (borde, medio, claro, punta)
 {edge:'#6e4a22',mid:'#bd8c4f',line:'rgba(255,230,190,.55)',out:'#2e1b08',glow:'200,150,90',hit:'#e0b074',tr:['150,100,50','185,135,75','220,175,115','250,225,185']},
 {edge:'#55595f',mid:'#a7acb4',line:'rgba(235,238,242,.6)',out:'#212328',glow:'175,180,190',hit:'#c3c8cf',tr:['100,105,115','140,146,156','185,190,200','232,235,240']},
 {edge:'#98a3b0',mid:'#f1f5f8',line:'rgba(255,255,255,.95)',out:'#333c48',glow:'225,238,250',hit:'#eef4fa',tr:['130,150,175','170,188,208','210,225,240','250,253,255']},
 {edge:'#1b8fb0',mid:'#58e6f2',line:'rgba(225,255,255,.9)',out:'#06323f',glow:'90,225,255',hit:'#8fe9ff',tr:['40,170,230','60,190,240','110,220,255','215,248,255']}];
for(const p of SV_PALS){p.hd='#4a2f17';p.gd='#7a5530'}
// nivel actual de cada arma y EXP (se crea solo; reset() borra player.sv y todo vuelve a madera)
const svEvo=()=>player.sv.evo||(player.sv.evo={xp:0,sw:0,bw:0,p3:false,rdy:false,orbs:[]});
const svPal=()=>SV_PALS[svEvo().sw],svSwordT=()=>CHARS.steve.evo.sword[svEvo().sw],svBowT=()=>CHARS.steve.evo.bow[svEvo().bw];
function svCharge(n){const s=player.sv;if(!s||s.g||!n)return;const u=CHARS[charId].ult;s.ult.charge=Math.min(u.max,s.ult.charge+n)} // la ulti no se carga mientras el Warden esté vivo
function svSwap(){ // tecla 1: espada <-> arco
 const s=player.sv;if(s.tr){s.tr.done=true;s.tr=null}
 s.wp=s.wp==='sword'?'bow':'sword';s.st='idle';s.t=0;s.swT=0.18;s.hit.clear();
 rings.push({x:player.x,y:player.y,t:0,max:0.3,r0:player.r,r1:player.r+32,col:'120,225,255',w:4});burst(player.x,player.y,'#8fe9ff',6);
}
function svShoot(){
 const s=player.sv,C=CHARS[charId].bow,B=svBowT(),a=player.ang,vol={h:0},vs=B.shots>1?new Set():null;stats.shots++;
 for(let i=0;i<B.shots;i++){const d=a+(i-(B.shots-1)/2)*B.spread; // vs: como en Minecraft, un mismo enemigo recibe solo 1 flecha por ráfaga
  bullets.push({x:player.x+Math.cos(d)*(player.r+14),y:player.y+Math.sin(d)*(player.r+14),vx:Math.cos(d)*B.speed,vy:Math.sin(d)*B.speed,life:C.range/B.speed,dmg:B.dmg,r:C.r,color:'#8fe9ff',arrow:true,ang:d,
   vol,vs,hs:B.pierce?new Set():undefined,pc:B.pierce,ult:B.ult,tier:svEvo().bw});
 }
 s.bw.kick=1;burst(player.x+Math.cos(a)*(player.r+16),player.y+Math.sin(a)*(player.r+16),'#bff3ff',2);
}
function svArrowHit(b,e){ // se llama desde el bucle de balas del jugador cuando una flecha daña a un enemigo
 svCharge(b.ult);achSvTag(e,'bow');if(b.vs)b.vs.add(e);
 rings.push({x:b.x,y:b.y,t:0,max:0.2,r0:4,r1:e.r*0.7+10,col:'120,225,255',w:3});
}
const SV_POT={dmg:{n:'FUERZA',col:'#e0453a',lt:'#ffb0a8'},spd:{n:'VELOCIDAD',col:'#5fd0ff',lt:'#d2f3ff'},heal:{n:'CURACIÓN',col:'#ff5d8f',lt:'#ffc7da'}};
function svPotEnd(){const pt=player.sv.pt;if(pt.k==='dmg')PBUF=1;if(pt.k==='spd')player.speed=CHARS[charId].speed;pt.t=0}
function svPotDrink(){ // tecla 2: poción al azar
 const s=player.sv,pt=s.pt,P=CHARS[charId].pot,ks=['dmg','spd','heal'],k=ks[Math.floor(Math.random()*3)],V=SV_POT[k],hp=player.health;
 svPotEnd();pt.k=k;pt.cd=P.cd;pt.fl=0.6;
 if(k==='dmg'){pt.t=P.dur;PBUF=P.dmg}
 else if(k==='spd'){pt.t=P.dur;player.speed=CHARS[charId].speed*P.spd}
 else{const b=hp.hp;hp.heal(Math.round(hp.max*P.heal));const g=Math.round(hp.hp-b);if(g>0&&dmgNums.length<55)dmgNums.push({x:player.x,y:player.y-30,n:'+'+g,t:1.1,color:'#9dffb5',sz:26})}
 if(dmgNums.length<55)dmgNums.push({x:player.x,y:player.y-52,n:V.n,t:1.2,color:V.lt,sz:22});
 rings.push({x:player.x,y:player.y,t:0,max:0.5,r0:player.r,r1:player.r+70,col:hexRGB(V.col).join(','),w:6});
 burst(player.x,player.y,V.col,14);burst(player.x,player.y,'#ffffff',4);shake=Math.max(shake,3);
}
function svPotion(dt){
 const s=player.sv,pt=s.pt,k2=!!keys.Digit2,e2=k2&&!pt.p2;pt.p2=k2;
 if(pt.cd>0)pt.cd-=dt*upCdr();if(pt.fl>0)pt.fl-=dt;
 if(pt.t>0){pt.t-=dt;if(Math.random()<dt*14)burst(player.x+(Math.random()-0.5)*30,player.y+(Math.random()-0.5)*30,SV_POT[pt.k].col,1);if(pt.t<=0)svPotEnd()}
 if(e2&&pt.cd<=0&&player.health.alive)svPotDrink();
}
function drawSvPot(){
 const pt=player.sv.pt,t=performance.now()/1000;
 if(pt.t>0&&SV_POT[pt.k]){const V=SV_POT[pt.k],a=pt.t<1.5?(Math.sin(t*20)>0?0.9:0.3):0.7;
  ctx.save();ctx.strokeStyle=V.col;ctx.globalAlpha=a;ctx.lineWidth=3;ctx.setLineDash([5,7]);ctx.lineDashOffset=-t*30;ctx.beginPath();ctx.arc(player.x,player.y,player.r+9,0,7);ctx.stroke();ctx.restore()}
 if(pt.fl>0&&SV_POT[pt.k]){const V=SV_POT[pt.k],f=pt.fl/0.6,x=player.x,y=player.y-player.r-18-(1-f)*14;
  ctx.save();ctx.globalAlpha=Math.min(1,f*1.6);ctx.translate(x,y);ctx.rotate(-0.5*(1-f));
  ctx.fillStyle='rgba(235,245,255,.85)';ctx.fillRect(-2,-9,4,5);ctx.beginPath();ctx.arc(0,0,7,0,7);ctx.fill();
  ctx.fillStyle=V.col;ctx.beginPath();ctx.arc(0,1.5,5.2,0,7);ctx.fill();ctx.strokeStyle='#06222b';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,7,0,7);ctx.stroke();ctx.restore()}
}
function svPotChip(){
 if(cfg.touch)return;const pt=player.sv.pt,P=CHARS[charId].pot,x=14,y=H-92,on=pt.t>0&&SV_POT[pt.k],V=on?SV_POT[pt.k]:null,rdy=pt.cd<=0,col=on?V.col:(rdy?'#ffd54a':'#5a6272');
 ctx.save();ctx.fillStyle='rgba(10,12,18,.75)';ctx.beginPath();ctx.roundRect(x,y,150,26,8);ctx.fill();
 ctx.strokeStyle=col;ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x,y,150,26,8);ctx.stroke();
 if(!rdy&&!on){ctx.fillStyle='rgba(255,255,255,.08)';ctx.beginPath();ctx.roundRect(x+1,y+1,148*(1-pt.cd/P.cd),24,7);ctx.fill()}
 ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(x+4,y+4,18,18,5);ctx.fill();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#0a0c12';ctx.font='bold 12px system-ui';ctx.fillText('2',x+13,y+14);
 ctx.textAlign='left';ctx.fillStyle=rdy||on?'#fff':'#8a93a6';ctx.fillText(on?V.n:P.name,x+28,y+14);
 ctx.textAlign='right';ctx.font='11px system-ui';ctx.fillStyle=on?V.lt:(rdy?'#ffe58a':'#8a93a6');
 ctx.fillText(on?pt.t.toFixed(1)+' s':(rdy?'LISTA':Math.ceil(pt.cd)+' s'),x+144,y+14);
 ctx.restore();ctx.textBaseline='alphabetic';
}
function updateSteve(dt){
 const s=player.sv;if(!s)return;const C=CHARS[charId],S=C.sword,U=C.ult,h=S.arc/2;
 {const k=!!keys.Digit1,e1=k&&!s.p1;s.p1=k;if(e1)svSwap()}svPotion(dt);const ad=dt*(s.pt.k==='spd'&&s.pt.t>0?C.pot.spd:1)*upAtkSpeed(); // tecla 1 (flanco de subida; el botón táctil la mantiene 0.22 s)
 for(let i=s.trails.length-1;i>=0;i--){const tr=s.trails[i];if(tr.done&&(tr.f+=dt)>=tr.max)s.trails.splice(i,1)}
 if(s.swT>0)s.swT-=dt;if(s.bw.cd>0)s.bw.cd-=ad;if(s.bw.kick>0)s.bw.kick=Math.max(0,s.bw.kick-dt*7);
 if(!s.g&&s.ult.charge>=U.max&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight)){s.ult.charge=0;svSpawnGuard()} // ulti: barra llena + Espacio / Q / Shift
 if(s.g)svGuardUpdate(dt);
 if(s.wp==='bow'){if(mouse.down&&s.bw.cd<=0&&s.swT<=0){svShoot();s.bw.cd=1/svBowT().rate}return}
 // espada: wind-up -> tajo rápido -> recovery (igual que Vendetta)
 if(s.st==='idle'){if(mouse.down&&s.swT<=0){s.st='windup';s.t=0}}
 else if(s.st==='windup'){s.t+=ad;if(s.t>=S.windup){stats.shots++;s.st='strike';s.t=0;s.center=player.ang;s.hit.clear();s.trails.push(s.tr={ctr:s.center,a0:s.rest*(h+0.5),a1:s.rest*(h+0.5),R:player.r+S.len,f:0,max:0.4,done:false,sm:true,hot:0.5})}}
 else if(s.st==='strike'){
  s.t+=ad;const p=Math.min(1,s.t/S.strike),a0=s.rest*(h+0.5),pos=a0-s.rest*(S.arc+0.75)*swing(p);s.tr.a1=pos;
  const n=sweepHit(s,s.center,h,S.len,a0,pos,svSwordT().dmg,svPal().hit);if(n)svCharge(S.ult*n);
  if(p>=1){if(s.hit.size)stats.hits++;{const dd=decal('slash',player.x,player.y,s.tr.R,1.6);dd.R=s.tr.R;dd.sa=s.center+s.tr.a0;dd.sb=s.center+s.tr.a1;dd.cyan=svEvo().sw===3}s.st='recovery';s.t=0;s.rest=-s.rest;s.tr.done=true}
 }else if(s.st==='recovery'){s.t+=ad;s.center+=angDiff(player.ang-s.center)*Math.min(1,dt*10);if(s.t>=S.recovery)s.st='idle'}
}
// ---- Warden: aliado propio (el juego no tenía aliados). Vive en player.sv.g y se engancha en: IA enemiga cuerpo a cuerpo (svDecoy), balas enemigas (svGuardBullet) y contacto (svGuardHurt) ----
function svSpawnGuard(){
 const s=player.sv,u=CHARS[charId].ult;let gx=player.x,gy=player.y;
 for(let i=0;i<12;i++){const a=player.ang+(i%2?1:-1)*Math.ceil(i/2)*0.5,x=player.x+Math.cos(a)*(player.r+u.r+14),y=player.y+Math.sin(a)*(player.r+u.r+14);if(freeSpot(x,y,u.r)){gx=x;gy=y;break}}
 s.g={x:gx,y:gy,r:u.r,color:'#0b3d4f',health:new Health(u.hp),bx:{ph:'idle',t:0,h:0,first:true,hit:false},face:player.ang,cd:0.5,hit:new Set(),tgt:null,pt:0,age:0,sx:gx,sy:gy,sT:0.5,stk:0,nudge:0,ndir:1};
 rings.push({x:gx,y:gy,t:0,max:0.5,r0:u.r*0.6,r1:u.r+110,col:'60,170,210',w:8});rings.push({x:gx,y:gy,t:0,max:0.35,r0:10,r1:u.r+60,col:'170,240,255',w:4});
 burst(gx,gy,'#1f8fa8',14);burst(gx,gy,'#9be9ff',8);shake=Math.max(shake,8);hitStop=Math.max(hitStop,0.05);
 banner={t:1.4,max:1.4,text:'¡'+u.name+'!',col:'#7ef0e0'};
}
function svPickTarget(g){ // enemigo más cercano a él, con prioridad a los que amenazan al jugador; ignora los que no puede alcanzar en línea recta
 let best=null,bs=1e9;
 for(const e of enemies){if(!e.health.alive)continue;
  const d=Math.hypot(e.x-g.x,e.y-g.y),dp=Math.hypot(e.x-player.x,e.y-player.y);
  if(d>460||dp>520)continue;
  if(d>160&&!clearLine(g.x,g.y,e.x,e.y,g.r))continue;
  const sc=d+dp*0.35;if(sc<bs){bs=sc;best=e}}
 return best;
}
function svGuardTp(){ // se queda muy lejos o atascado: reaparece junto al jugador
 const s=player.sv,g=s.g,u=CHARS[charId].ult;let nx=player.x,ny=player.y;
 for(let i=0;i<14;i++){const a=Math.random()*6.283,x=player.x+Math.cos(a)*(player.r+g.r+30),y=player.y+Math.sin(a)*(player.r+g.r+30);if(freeSpot(x,y,g.r)){nx=x;ny=y;break}}
 rings.push({x:g.x,y:g.y,t:0,max:0.3,r0:g.r*0.5,r1:g.r+40,col:'60,170,210',w:5});burst(g.x,g.y,'#1f8fa8',8);
 g.x=nx;g.y=ny;g.bx.ph='idle';g.bx.t=0;g.stk=0;g.sx=nx;g.sy=ny;g.sT=0.5;g.tgt=null;g.pt=0;g.cd=0.3;
 rings.push({x:nx,y:ny,t:0,max:0.4,r0:g.r*0.5,r1:g.r+60,col:'170,240,255',w:5});burst(nx,ny,'#9be9ff',8);
}
function svGuardPunch(){ // el puño del Warden (posición con bxFist, igual que el boxeador) golpea una vez a cada enemigo que toca
 const s=player.sv,g=s.g,u=CHARS[charId].ult,f=bxFist(g,g.bx.h);
 for(const e of enemies){
  if(g.hit.has(e)||!e.health.alive)continue;
  if(Math.hypot(f[0]-e.x,f[1]-e.y)>=9+e.r)continue; // mismo radio de impacto del puño que el boxeador (9 + radio del objetivo)
  g.hit.add(e);const dm=e.health.damage(u.dmg);
  if(dm>0){achSvTag(e,'warden');addDmg(e.x,e.y,dm,'#8fe9ff');burst(e.x,e.y,'#3fa9c4',5);burst(e.x,e.y,'#bff3ff',2);rings.push({x:e.x,y:e.y,t:0,max:0.25,r0:e.r*0.5,r1:e.r+26,col:'120,225,255',w:4});if(!e.bo)knock(e,Math.cos(g.face),Math.sin(g.face),u.push);shake=Math.max(shake,3)}
 }
}
function svGuardUpdate(dt){ // ataca como un boxeador: se echa atrás y carga (aviso), embiste con 2 puñetazos seguidos (izq., der.), se recupera y espera un poco
 const s=player.sv,g=s.g,u=CHARS[charId].ult,b=g.bx,bsp=ENEMIES.brawler.speed; // retroceso y embestida con la velocidad del boxeador
 if(!g.health.alive){svGuardDie();return}
 g.age+=dt;if(g.cd>0)g.cd-=dt;
 const pd=Math.hypot(player.x-g.x,player.y-g.y);
 if(pd>u.tp){svGuardTp();return}
 g.pt-=dt;if(g.pt<=0||!g.tgt||!g.tgt.health.alive){g.pt=0.2;g.tgt=svPickTarget(g)}
 let vx=0,vy=0;const sp=u.speed,T=g.tgt;b.t+=dt;
 const tx=(T||player).x-g.x,ty=(T||player).y-g.y,td=Math.hypot(tx,ty)||1,ta=Math.atan2(ty,tx);
 if(b.ph==='idle'){
  if(T){g.face=ta;if(td>g.r+T.r+36){vx=tx/td*sp;vy=ty/td*sp}else if(g.cd<=0){b.ph='wind';b.t=0;b.h=0}}
  else if(pd>u.follow){const m=Math.min(1,(pd-u.follow)/80);vx=tx/td*sp*m;vy=ty/td*sp*m;g.face=ta}
 }else if(b.ph==='wind'){ // se echa hacia atrás y carga el puño
  if(b.t<BX_WIND_T-0.1&&T&&T.health.alive)g.face=ta;
  vx=-Math.cos(g.face)*bsp*0.3;vy=-Math.sin(g.face)*bsp*0.3;
  if(b.t>=BX_WIND_T){b.ph='punch';b.t=0;b.first=true;b.h=0;b.hit=false;g.hit.clear()}
 }else if(b.ph==='punch'){ // embiste hacia delante durante el primer tramo del puñetazo
  const k=b.t/BX_PUNCH_T,pv=k<0.5?bsp*3:bsp*0.4;vx=Math.cos(g.face)*pv;vy=Math.sin(g.face)*pv;
  svGuardPunch();
  if(b.t>=BX_PUNCH_T){
   if(b.h===0){b.h=1;b.t=0;b.first=false;g.hit.clear();if(T&&T.health.alive)g.face=ta} // segundo golpe: re-apunta
   else{b.ph='rec';b.t=0}
  }
 }else if(b.t>=0.55){b.ph='idle';b.t=0;g.cd=0.7+Math.random()*0.5}
 if(b.ph==='idle'&&(vx||vy)){
  g.sT-=dt;
  if(g.sT<=0){if(Math.hypot(g.x-g.sx,g.y-g.sy)<sp*0.1){g.stk++;g.nudge=0.5;g.ndir=Math.random()<0.5?1:-1}else g.stk=0;g.sx=g.x;g.sy=g.y;g.sT=0.5;if(g.stk>=4){svGuardTp();return}}
  if(g.nudge>0){g.nudge-=dt;const l=Math.hypot(vx,vy)||1,nx=-vy/l*g.ndir*sp*0.8,ny=vx/l*g.ndir*sp*0.8;vx+=nx;vy+=ny}
 }else{g.sT=0.5;g.sx=g.x;g.sy=g.y;g.stk=0}
 if(vx||vy){g.x=clamp(g.x+vx*dt,g.r,WW-g.r);g.y=clamp(g.y+vy*dt,g.r,WH-g.r);pushOut(g)}
}
function svGuardHurt(n,src){ // daño enemigo al Warden (contacto o bala); recibe el mismo buff de oleadas que el jugador
 const s=player.sv,g=s&&s.g;if(!g||!g.health.alive)return;
 const d=g.health.damage(n*DMG_MUL);
 if(d>0){addDmg(g.x,g.y,d,'#ff8f8f');shake=Math.max(shake,Math.min(6,2+d*0.25));burst(g.x,g.y,'#1f8fa8',3);if(!g.health.alive)svGuardDie()}
}
function svGuardBullet(b){ // true si el Warden intercepta la bala enemiga
 const s=player.sv,g=s&&s.g;if(!g||!g.health.alive)return false;
 if(Math.hypot(b.x-g.x,b.y-g.y)>=g.r+b.r)return false;
 svGuardHurt(b.dmg,null);burst(b.x,b.y,'#7ef0e0',3);return true;
}
function svDecoy(e,d){ // el Warden atrae a los enemigos cuerpo a cuerpo cercanos que estén más cerca de él que del jugador
 const s=player.sv,g=s&&s.g;if(!g||!g.health.alive||!player.health.alive)return null;
 const gd=Math.hypot(g.x-e.x,g.y-e.y);
 return gd<CHARS[charId].ult.taunt&&gd<=d+40?g:null;
}
function svGuardDie(){
 const s=player.sv,g=s&&s.g;if(!g)return;s.g=null;
 frag(g.x,g.y,'#0d4a5c',16,g.r);frag(g.x,g.y,'#7ef0e0',8,g.r);burst(g.x,g.y,'#9be9ff',12);
 rings.push({x:g.x,y:g.y,t:0,max:0.5,r0:g.r,r1:g.r+90,col:'60,170,210',w:7});
 shake=Math.max(shake,9);hitStop=Math.max(hitStop,0.06);
 banner={t:1.2,max:1.2,text:'Warden caído',col:'#7ef0e0'};
}
// ---- Dibujo de Steve (todo en celeste, reciclando la estela y el tajo de Vendetta) ----
function drawSvTrail(tr,px,py){ // misma estela suave que drawSoftTrail, en celeste
 const span=tr.a1-tr.a0;if(Math.abs(span)<0.03)return;
 const hot=tr.hot||0,fade=1-(tr.done?tr.f/tr.max:0),R=tr.R*1.02,r0=player.r*0.9,A0=tr.ctr+tr.a0,N=Math.max(12,Math.ceil(Math.abs(span)*26)),k=0.85+0.35*hot;
 const gr=ctx.createRadialGradient(px,py,r0,px,py,R);
 const T=svPal().tr;gr.addColorStop(0,'rgba('+T[0]+',0)');gr.addColorStop(0.3,'rgba('+T[1]+',.16)');gr.addColorStop(0.7,'rgba('+T[2]+',.42)');gr.addColorStop(1,'rgba('+T[3]+',.85)');
 ctx.save();ctx.fillStyle=gr;
 for(let j=0;j<N;j++){
  const u=(j+1)/N,sa=A0+span*j/N,sb=A0+span*(j+1)/N,lo=Math.min(sa,sb),hi=Math.max(sa,sb)+0.012;
  ctx.globalAlpha=Math.min(1,fade*k*Math.pow(u,1.7));
  ctx.beginPath();ctx.arc(px,py,R,lo,hi);ctx.arc(px,py,r0,hi,lo,true);ctx.closePath();ctx.fill()}
 const la=A0+span,c=Math.cos(la),s=Math.sin(la),lg=ctx.createLinearGradient(px+c*r0,py+s*r0,px+c*R,py+s*R);
 lg.addColorStop(0,'rgba('+T[1]+',0)');lg.addColorStop(1,'rgba('+T[3]+',1)');
 ctx.globalCompositeOperation='lighter';ctx.strokeStyle=lg;ctx.lineCap='round';
 for(const[w,m]of[[10,0.3],[3,1]]){ctx.globalAlpha=Math.min(1,fade*(0.6+0.4*hot)*m);ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(px+c*r0,py+s*r0);ctx.lineTo(px+c*R,py+s*R);ctx.stroke()}
 ctx.restore();
}
function drawDiamondSword(R,gl){ // espada de diamante: hoja celeste con borde azul oscuro, guarda y empuñadura; apunta hacia +x desde la mano
 const P=svPal();gl=gl||1;const bx=22,aura=Math.min(1,0.45+0.14*gl);
 ctx.fillStyle=P.hd;ctx.fillRect(2,-2.4,15,4.8);ctx.strokeStyle=P.out;ctx.lineWidth=1;ctx.strokeRect(2,-2.4,15,4.8); // empuñadura
 ctx.fillStyle=P.gd;ctx.beginPath();ctx.arc(2,0,3.2,0,7);ctx.fill();ctx.stroke(); // pomo
 ctx.fillStyle=P.gd;ctx.beginPath();ctx.roundRect(15,-11,6,22,2);ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle=P.out;ctx.stroke(); // guarda
 const blade=()=>{ctx.beginPath();ctx.moveTo(bx,-6);ctx.lineTo(R-15,-6);ctx.lineTo(R,0);ctx.lineTo(R-15,6);ctx.lineTo(bx,6);ctx.closePath()};
 const gr=ctx.createLinearGradient(0,-6,0,6);gr.addColorStop(0,P.edge);gr.addColorStop(0.5,P.mid);gr.addColorStop(1,P.edge);
 ctx.save();ctx.shadowColor='rgba('+P.glow+','+aura+')';ctx.shadowBlur=8+8*gl;blade();ctx.fillStyle=gr;ctx.fill();ctx.restore();
 ctx.lineJoin='round';blade();ctx.strokeStyle=P.out;ctx.lineWidth=3;ctx.stroke();ctx.lineJoin='miter';
 ctx.strokeStyle=P.line;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(bx+4,0);ctx.lineTo(R-17,0);ctx.stroke(); // filo central
 ctx.fillStyle='rgba(255,255,255,.8)';{const n=4,st=Math.max(4,(R-bx-30)/(n-1));for(let i=0;i<n;i++)ctx.fillRect(bx+8+i*st,-4+(i%2)*5,3,3)} // destellos tipo pixel
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
 for(const[w,al,c]of[[9,0.14,P.glow],[3.5,0.35,P.glow],[1.8,0.8,P.tr[3]]]){ctx.strokeStyle='rgba('+c+','+Math.min(1,al*(0.5+0.4*gl))+')';ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(bx+3,0);ctx.lineTo(R-10,0);ctx.stroke()}
 ctx.restore();
}
function drawSvSword(){
 const s=player.sv,c=CHARS[charId].sword,k=s.rest,px=player.x,py=player.y,h=c.arc/2;
 for(const tr of s.trails)drawSvTrail(tr,px,py);
 let ang,ctr=s.center,gl=0.9;
 if(s.st==='windup'){const p=Math.min(1,s.t/c.windup);ctr=player.ang;ang=ctr+k*(h+0.5*smooth(p));gl=1.1}
 else if(s.st==='strike'){const p=Math.min(1,s.t/c.strike),a0=k*(h+0.5),pos=a0-k*(c.arc+0.75)*swing(p);ang=ctr+pos;gl=2.6}
 else if(s.st==='recovery'){const q=Math.min(1,s.t/c.recovery);ang=ctr+k*(h+0.25*(1-smooth(q)))}
 else ang=player.ang+k*h;
 ctx.save();ctx.translate(px,py);ctx.rotate(ang);ctx.translate(player.r,0);{const K=SWK*c.size;ctx.scale(K,K);drawDiamondSword(c.len/K,gl)}ctx.restore();
 if(s.st==='strike'){ // destello celeste que recorre el arco en el instante del golpe
  const R=player.r+c.len,tl=0.5;ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
  const T=svPal().tr;for(const[w,al,cc]of[[20,0.28,T[0]],[8,0.7,T[2]],[2.5,1,T[3]]]){
   const g=ctx.createLinearGradient(px+Math.cos(ang)*R,py+Math.sin(ang)*R,px+Math.cos(ang+k*tl)*R,py+Math.sin(ang+k*tl)*R);
   g.addColorStop(0,'rgba('+cc+','+al+')');g.addColorStop(1,'rgba('+cc+',0)');ctx.strokeStyle=g;ctx.lineWidth=w;
   ctx.beginPath();ctx.arc(px,py,R,Math.min(ang,ang+k*tl),Math.max(ang,ang+k*tl));ctx.stroke()}
  ctx.restore()}
}
const SV_TIP=['#9aa0a8','#c58bff','#dfe8f0','#c58bff']; // punta de flecha por nivel (violeta = encantada)
function drawSvBow(){ // 0 arco · 1 arco rápido (encantado) · 2 ballesta · 3 ballesta perforante (encantada)
 const s=player.sv,tier=svEvo().bw,B=svBowT(),per=1/B.rate,kick=s.bw.kick,ench=tier===1||tier===3,t=performance.now()/1000;
 const pull=s.bw.cd>0?1-Math.min(1,s.bw.cd/per):(mouse.down?1:0.45),tip=SV_TIP[tier];
 const hand=x=>{ctx.fillStyle='#14a893';ctx.beginPath();ctx.arc(x,0,5.5,0,7);ctx.fill();ctx.strokeStyle='#06322c';ctx.lineWidth=2;ctx.stroke()};
 const arrow=(x0,x1)=>{ctx.strokeStyle='#6b4423';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x0,0);ctx.lineTo(x1,0);ctx.stroke();
  ctx.fillStyle=tip;ctx.beginPath();ctx.moveTo(x1+9,0);ctx.lineTo(x1-1,-4);ctx.lineTo(x1-1,4);ctx.closePath();ctx.fill();ctx.strokeStyle='#06323f';ctx.lineWidth=1;ctx.stroke()};
 const glint=path=>{if(!ench)return;ctx.save();ctx.shadowColor='rgba(185,110,255,.9)';ctx.shadowBlur=12;ctx.strokeStyle='rgba(190,125,255,'+(0.4+0.25*Math.sin(t*5))+')';ctx.lineWidth=7;path();ctx.stroke();ctx.restore()};
 ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.ang);ctx.translate(player.r+3-3*kick,0);ctx.lineCap='round';
 if(tier<2){
  const lim=26,pb=-2-pull*11*(1-0.5*kick);
  const limb=()=>{ctx.beginPath();ctx.moveTo(-2,-lim);ctx.quadraticCurveTo(15,0,-2,lim)};
  glint(limb);
  ctx.strokeStyle='#3b2412';ctx.lineWidth=4;limb();ctx.stroke();ctx.strokeStyle='#8a5a2e';ctx.lineWidth=1.6;limb();ctx.stroke(); // madera
  ctx.strokeStyle='rgba(235,252,255,.9)';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-2,-lim);ctx.lineTo(pb,0);ctx.lineTo(-2,lim);ctx.stroke(); // cuerda
  if(pull>0.3)arrow(pb,24);
  hand(6);
 }else{
  const sx=-2-pull*9;
  const limb=()=>{ctx.beginPath();ctx.moveTo(13,-23);ctx.quadraticCurveTo(30,0,13,23)};
  ctx.fillStyle='#6b4423';ctx.strokeStyle='#2e1b08';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(-6,-4.5,32,9,3);ctx.fill();ctx.stroke(); // culata
  glint(limb);
  ctx.strokeStyle='#333c48';ctx.lineWidth=6;limb();ctx.stroke();ctx.strokeStyle='#c4ccd6';ctx.lineWidth=2.5;limb();ctx.stroke(); // arco de hierro
  ctx.strokeStyle='rgba(235,252,255,.9)';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(13,-23);ctx.lineTo(sx,0);ctx.lineTo(13,23);ctx.stroke();
  if(pull>0.6)for(let i=-1;i<=1;i++){ctx.save();ctx.translate(sx,0);ctx.rotate(i*B.spread);arrow(0,29);ctx.restore()} // 3 flechas cargadas
  hand(2);
 }
 if(kick>0.2){ctx.globalAlpha=kick;ctx.strokeStyle='rgba(180,240,255,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(28,0,6+8*(1-kick),0,7);ctx.stroke();ctx.globalAlpha=1}
 ctx.restore();
}
function drawSteve(){if(player.sv.wp==='sword')drawSvSword();else drawSvBow();drawSvPot()}
function drawArrow(b){ // flecha en vuelo: astil de madera, plumas y punta de diamante celeste, con estela
 const c=Math.cos(b.ang),sn=Math.sin(b.ang);
 ctx.save();ctx.lineCap='round';ctx.strokeStyle=b.tier===3?'rgba(190,125,255,.55)':b.tier===1?'rgba(190,125,255,.3)':'rgba(215,230,240,.28)';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(b.x-c*44,b.y-sn*44);ctx.lineTo(b.x-c*14,b.y-sn*14);ctx.stroke();
 ctx.translate(b.x,b.y);ctx.rotate(b.ang);
 ctx.strokeStyle='#5a3a1c';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(-20,0);ctx.lineTo(3,0);ctx.stroke();
 ctx.fillStyle='#2b8aa8';ctx.beginPath();ctx.moveTo(-21,0);ctx.lineTo(-26,-4);ctx.lineTo(-17,-4);ctx.lineTo(-14,0);ctx.lineTo(-17,4);ctx.lineTo(-26,4);ctx.closePath();ctx.fill();
 ctx.fillStyle=SV_TIP[b.tier||0];ctx.beginPath();ctx.moveTo(12,0);ctx.lineTo(2,-4.5);ctx.lineTo(2,4.5);ctx.closePath();ctx.fill();ctx.strokeStyle='#06323f';ctx.lineWidth=1;ctx.stroke();
 ctx.restore();
}
function drawSvUnder(){ // el Warden se dibuja bajo el jugador y sobre los enemigos
 const s=player.sv;if(!s||!s.g)return;const g=s.g,t=performance.now()/1000,k=Math.min(1,g.age/0.35),b=g.bx;
 ctx.save();
 const gr=ctx.createRadialGradient(g.x,g.y,g.r*0.5,g.x,g.y,g.r*2.3);gr.addColorStop(0,'rgba(40,150,190,'+0.3*k+')');gr.addColorStop(1,'rgba(20,90,140,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(g.x,g.y,g.r*2.3,0,7);ctx.fill(); // aura
 ctx.strokeStyle='rgba(110,225,255,'+(0.35+0.15*Math.sin(t*4))*k+')';ctx.lineWidth=2;ctx.setLineDash([6,8]);ctx.lineDashOffset=-t*20;ctx.beginPath();ctx.arc(g.x,g.y,g.r+10,0,7);ctx.stroke();ctx.setLineDash([]); // sello en el suelo
 ctx.restore();
 orb(g,k);ctx.globalAlpha=1; // cuerpo verde oscuro casi azul; el número es su vida
 ctx.strokeStyle='#06222b';ctx.lineWidth=3;ctx.beginPath();ctx.arc(g.x,g.y,g.r,0,7);ctx.stroke();
 ctx.strokeStyle='rgba(110,225,255,.75)';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(g.x,g.y,g.r-5,g.face-0.9,g.face+0.9);ctx.stroke(); // placa frontal con filo celeste
 if(b.ph==='wind'){ // aviso del puñetazo (como el boxeador, en celeste)
  const kk=ap(b.t/BX_WIND_T),f=bxFist(g,b.h),L=g.r+BX_REACH+12;
  ctx.save();ctx.strokeStyle='rgba(110,225,255,'+(0.2+0.4*kk)+')';ctx.lineWidth=2+4*kk;ctx.setLineDash([8,8]);
  ctx.beginPath();ctx.moveTo(g.x,g.y);ctx.lineTo(g.x+Math.cos(g.face)*L,g.y+Math.sin(g.face)*L);ctx.stroke();ctx.restore();
  ctx.strokeStyle='rgba(200,245,255,'+kk+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(f[0],f[1],9+16*(1-kk),0,7);ctx.stroke();
 }
 for(let h=0;h<2;h++){ // los dos puños desnudos
  const f=bxFist(g,h),hot=(b.ph==='wind'||b.ph==='punch')&&b.h===h;
  if(hot&&b.ph==='punch'){ctx.fillStyle='rgba(120,225,255,.35)';ctx.beginPath();ctx.arc(f[0],f[1],15,0,7);ctx.fill()}
  ctx.fillStyle=hot?'#8fe9ff':'#1d6f86';ctx.beginPath();ctx.arc(f[0],f[1],9,0,7);ctx.fill();
  ctx.strokeStyle='#021820';ctx.lineWidth=2;ctx.stroke();
 }
 const f=Math.max(0,g.health.hp/g.health.max); // barra de vida sobre su cabeza
 ctx.fillStyle='rgba(10,12,18,.75)';ctx.fillRect(g.x-g.r,g.y-g.r-13,g.r*2,5);ctx.fillStyle='#2fd0c2';ctx.fillRect(g.x-g.r+1,g.y-g.r-12,(g.r*2-2)*f,3);
}
function svChip(){ // indicador del arma actual (teclado); en táctil lo hace el botón de habilidad
 if(cfg.touch)return;const sw=player.sv.wp==='sword',x=14,y=H-62;
 ctx.save();ctx.fillStyle='rgba(10,12,18,.75)';ctx.beginPath();ctx.roundRect(x,y,150,26,8);ctx.fill();
 ctx.strokeStyle='#3fe0d0';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x,y,150,26,8);ctx.stroke();
 ctx.fillStyle='#3fe0d0';ctx.beginPath();ctx.roundRect(x+4,y+4,18,18,5);ctx.fill();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#03201c';ctx.font='bold 12px system-ui';ctx.fillText('1',x+13,y+14);
 ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='bold 11px system-ui';ctx.fillText(sw?'Esp. '+svSwordT().n.toLowerCase():svBowT().n,x+28,y+14);
 ctx.textAlign='right';ctx.fillStyle='#8fe9ff';ctx.font='11px system-ui';ctx.fillText('→ '+(sw?'Arco':'Espada'),x+144,y+14);
 ctx.restore();ctx.textBaseline='alphabetic';
}
function drawSvHud(){
 const s=player.sv,u=CHARS[charId].ult,g=s.g;svChip();svPotChip();svEvoChip();
 if(!g){drawChargeBar(u,s.ult.charge);return}
 const f=Math.max(0,g.health.hp/g.health.max);
 drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>{ctx.fillStyle='#2a3142';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle='#1f8fa8';ctx.fillRect(bx,by,bw*f,bh)},'ACTIVO · '+Math.ceil(g.health.hp)+' / '+g.health.max,'#fff');
}
function drawSvTouch(){ // botón táctil de la habilidad 1: cambiar arma
 const s=player.sv;if(!s)return;const B=abPos(0),pr=tj.b1>0;
 ctx.save();ctx.fillStyle='rgba(10,12,18,.72)';ctx.beginPath();ctx.arc(B.x,B.y,B.r,0,7);ctx.fill();
 ctx.strokeStyle='#3fe0d0';ctx.lineWidth=4;ctx.stroke();
 if(pr){ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.arc(B.x,B.y,B.r,0,7);ctx.fill()}
 ctx.fillStyle='#fff';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s.wp==='sword'?'ESPADA':'ARCO',B.x,B.y+1);ctx.restore();
 {const B2=abPos(1),pt=s.pt,on=pt.t>0&&SV_POT[pt.k],rdy=pt.cd<=0,col=on?SV_POT[pt.k].col:(rdy?'#ffd54a':'#5a6272');
 ctx.save();ctx.fillStyle='rgba(10,12,18,.72)';ctx.beginPath();ctx.arc(B2.x,B2.y,B2.r,0,7);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=4;ctx.stroke();
 if(tj.b2>0){ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.arc(B2.x,B2.y,B2.r,0,7);ctx.fill()}
 ctx.fillStyle=rdy||on?'#fff':'#8a93a6';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(on?pt.t.toFixed(0)+' s':(rdy?'POCIÓN':Math.ceil(pt.cd)+' s'),B2.x,B2.y+1);ctx.restore()}
}

// ---- JOTARO: ráfaga Ora Ora, Reflejos de Star Platinum (pasiva) y THE WORLD (ulti: tiempo detenido) ----
function tsActive(){return!!(player&&player.jo&&player.jo.ult.ph==='stop')}
function jPos(h,ext,reach,a){const c=CHARS[charId].ora,side=h?1:-1,fw=c.rest.f+upMeleeReach(reach)*ext,lt=side*c.rest.l*(1-0.75*ext);
 return[player.x+Math.cos(a)*fw-Math.sin(a)*lt,player.y+Math.sin(a)*fw+Math.cos(a)*lt]}
function knock(e,dx,dy,dist){const d=Math.hypot(dx,dy)||1,v=dist/0.18;e.kt=0.18;e.kvx=dx/d*v;e.kvy=dy/d*v}
function startWorld(){achWorldStart();
 const j=player.jo,U=j.ult;U.ph='stop';U.t=0;U.charge=0;
 for(const e of enemies){e.sh=0;e.sd=0}
 flashT=0.35;flashLv=-1;shake=Math.max(shake,10);
 banner={t:1.6,max:1.6,text:'¡THE WORLD!  TIEMPO DETENIDO',col:'#c9b6ff'};
 rings.push({x:player.x,y:player.y,t:0,max:0.7,r0:20,r1:620,col:'190,160,255',w:10});
 rings.push({x:player.x,y:player.y,t:0,max:0.5,r0:10,r1:380,col:'255,255,255',w:5});
 rings.push({x:player.x,y:player.y,t:0,max:0.25,r0:6,r1:240,col:'230,215,255',w:14});hitStop=Math.max(hitStop,0.06);
}
function releaseWorld(){achWorldRel(); // el tiempo vuelve a correr: todos los golpes acumulados explotan a la vez
 const j=player.jo,U=j.ult,u=CHARS[charId].ult;let n=0;
 for(const e of enemies){
  if(!(e.sh>0))continue;
  const x=e.x,y=e.y,d=e.health.damage(Math.round(e.sd*u.mult));
  if(d>0)addDmg(x,y,d,'#e3d6ff');
  j.fx.push({x,y,t:0,max:0.6,R:e.r+40+Math.min(60,e.sh*2)});
  rings.push({x,y,t:0,max:0.45,r0:e.r,r1:e.r+110,col:'190,160,255',w:7});
  burst(x,y,'#b79cff',10);burst(x,y,'#fff',4);
  for(let i=0;i<3&&dmgNums.length<55;i++)dmgNums.push({x:x+(Math.random()-0.5)*60,y:y-10-Math.random()*40,n:'ORA!',t:0.9,color:'#e3d6ff'});
  e.sh=0;e.sd=0;n++;
 }
 U.ph='';U.t=0;U.burst=0.6;shake=Math.max(shake,n?24:8);flashT=0.4;flashLv=-1;
 rings.push({x:player.x,y:player.y,t:0,max:0.8,r0:20,r1:900,col:'200,170,255',w:16});rings.push({x:player.x,y:player.y,t:0,max:0.5,r0:10,r1:620,col:'255,255,255',w:8});if(n)hitStop=Math.max(hitStop,0.09);
 banner={t:1.6,max:1.6,text:n?'¡ORA ORA ORA ORA!':'El tiempo vuelve a correr',col:'#e3d6ff'};
}
function srStrike(e){ // pasiva: Star Platinum frena el golpe a milímetros y contraataca
 const j=player.jo,P=CHARS[charId].pas,u=CHARS[charId].ult;
 j.pcd=P.cd;hitStop=Math.max(hitStop,0.04);negT=0.04;const dx=e.x-player.x,dy=e.y-player.y,a=Math.atan2(dy,dx);
 const d=e.health.damage(P.dmg);if(d>0)addDmg(e.x,e.y,d,'#e3d6ff');
 knock(e,dx,dy,P.kb);e.atk=Math.max(e.atk,P.stun);
 j.sp={t:0,max:0.38,a,e};
 const mx=player.x+Math.cos(a)*(player.r+e.r*0.5),my=player.y+Math.sin(a)*(player.r+e.r*0.5);
 rings.push({x:mx,y:my,t:0,max:0.4,r0:6,r1:90,col:'190,160,255',w:6});
 burst(mx,my,'#b79cff',10);burst(mx,my,'#fff',4);shake=Math.max(shake,8);
 if(dmgNums.length<55)dmgNums.push({x:player.x,y:player.y-34,n:'¡BLOQUEO!',t:0.9,color:'#c9b6ff'});
 j.ult.charge=Math.min(u.max,j.ult.charge+u.perHit*2);
}
function hitOra(e,q,p,stop){
 if(!p.hit.size)stats.hits++;p.hit.add(e);const j=player.jo,c=CHARS[charId].ora,u=CHARS[charId].ult;
 if(stop){e.sh=(e.sh||0)+1;e.sd=(e.sd||0)+u.dmg;burst(q[0],q[1],'#b79cff',2);return} // tiempo detenido: el golpe se acumula, no hace daño aún
 const big=p.mul>1,d=e.health.damage(Math.round(c.dmg*p.mul));if(d<=0)return;
 addDmg(e.x,e.y,d,big?'#ffd36b':'#ffe066');burst(q[0],q[1],'#9b7bff',big?7:3);burst(q[0],q[1],'#fff',1);
 if(big){rings.push({x:q[0],y:q[1],t:0,max:0.3,r0:6,r1:70,col:'190,160,255',w:6});rings.push({x:q[0],y:q[1],t:0,max:0.15,r0:2,r1:34,col:'255,255,255',w:5});j.fx.push({x:q[0],y:q[1],t:0,max:0.22,lines:true,a:Math.atan2(e.y-player.y,e.x-player.x)});shake=Math.max(shake,4)}
 if(p.kb)knock(e,e.x-player.x,e.y-player.y,p.kb);
 j.ult.charge=Math.min(u.max,j.ult.charge+u.perHit*(big?2:1));
}
function updateJotaro(dt){
 const j=player.jo;if(!j)return;const c=CHARS[charId].ora,u=CHARS[charId].ult,U=j.ult;
 if(j.pcd>0)j.pcd-=dt*upCdr();
 if(U.ph==='stop'){U.t+=dt;if(U.t>=joStop(u))releaseWorld()}
 else if(U.charge>=u.max&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight))startWorld(); // ulti: barra llena + Espacio / Q / Shift
 const stop=U.ph==='stop';
 j.cd-=dt*upAtkSpeed();j.cT-=dt;if(j.cT<=0)j.combo=0;
 if(mouse.down&&j.cd<=0){ // combo de 4: 3 golpes cortos rápidos + un directo largo y fuerte
  const h=j.hand,i=j.combo;j.hand^=1;let p;
  if(stop){j.cd=1/u.rate;p={t:0,hit:new Set(),reach:u.reach,mul:1,kb:0,dur:0.07}}
  else{j.cd=i===3?c.finRest:1/c.rate;p={t:0,hit:new Set(),reach:c.reach[i],mul:c.hmul[i],kb:c.kb[i],dur:i===3?0.16:c.dur};j.combo=(i+1)%4;j.cT=c.comboReset}
  stats.shots++;j.p[h]=p;j.trails.push(j.tr[h]={pts:[],t:0,max:0.2,big:p.mul>1});
 }
 for(let h=0;h<2;h++){const p=j.p[h];if(p.t<0)continue;
  p.t+=dt*upAtkSpeed();const k=Math.min(1,p.t/p.dur),q=jPos(h,punchExt(k),p.reach,player.ang);
  if(j.tr[h])j.tr[h].pts.push(q);
  if(k<c.hitEnd)for(const e of enemies){if(p.hit.has(e)||!e.health.alive)continue;if(Math.hypot(e.x-q[0],e.y-q[1])<c.hr*(p.mul>1?1.5:1)+e.r)hitOra(e,q,p,stop)}
  if(k>=1)p.t=-1}
}
function drawJoTrail(tr){
 if(tr.pts.length<2)return;const a=1-tr.t/tr.max;
 ctx.lineCap='round';ctx.lineJoin='round';
 for(const[w,col]of[[tr.big?20:13,'rgba(110,70,255,'+0.4*a+')'],[tr.big?9:6,'rgba(190,160,255,'+0.75*a+')'],[2.5,'rgba(255,255,255,'+0.9*a+')']]){
  ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();tr.pts.forEach((q,i)=>ctx[i?'lineTo':'moveTo'](q[0],q[1]));ctx.stroke()}
 ctx.lineCap='butt';ctx.lineJoin='miter';
}
function drawJo(){
 const j=player.jo,c=CHARS[charId].ora,u=CHARS[charId].ult,U=j.ult,stop=U.ph==='stop',t=performance.now()/1000;
 for(const tr of j.trails)drawJoTrail(tr);
 if(stop){ // aura de Star Platinum + reloj con el tiempo restante
  ctx.fillStyle='rgba(150,110,255,'+(0.18+0.06*Math.sin(t*12))+')';ctx.beginPath();ctx.arc(player.x,player.y,player.r+12,0,7);ctx.fill();
  ctx.strokeStyle='rgba(227,214,255,.9)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(player.x,player.y,player.r+18,-Math.PI/2,-Math.PI/2+6.283185*Math.max(0,1-U.t/joStop(u)));ctx.stroke();
  {const R=player.r+46,el=U.t/joStop(u);ctx.save();ctx.translate(player.x,player.y); // reloj que gira sobre el
   ctx.strokeStyle='rgba(215,200,255,.5)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.stroke();
   for(let i=0;i<12;i++){const a=i*Math.PI/6,l=i%3?5:9;ctx.lineWidth=i%3?1.5:3;ctx.beginPath();ctx.moveTo(Math.cos(a)*(R-l),Math.sin(a)*(R-l));ctx.lineTo(Math.cos(a)*R,Math.sin(a)*R);ctx.stroke()}
   ctx.lineCap='round';ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=3;const ha=-Math.PI/2+el*6.283185*3;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(ha)*R*0.62,Math.sin(ha)*R*0.62);ctx.stroke();
   ctx.lineWidth=2;const ma=-Math.PI/2+el*6.283185*12;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(ma)*R*0.9,Math.sin(ma)*R*0.9);ctx.stroke();ctx.lineCap='butt';ctx.restore()}
 }else if(j.pcd<=0){ // aro tenue: los reflejos están listos
  ctx.strokeStyle='rgba(190,160,255,'+(0.3+0.15*Math.sin(t*5))+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(player.x,player.y,player.r+7,0,7);ctx.stroke();
 }
 if(j.sp){ // puño de Star Platinum deteniendo el golpe
  const s=j.sp,k=s.t/s.max,ext=k<0.35?easeOut(k/0.35):1-smooth((k-0.35)/0.65),d=player.r+8+46*ext,fx=player.x+Math.cos(s.a)*d,fy=player.y+Math.sin(s.a)*d;
  ctx.lineCap='round';ctx.strokeStyle='rgba(150,110,255,'+0.55*(1-k)+')';ctx.lineWidth=30;ctx.beginPath();ctx.moveTo(player.x,player.y);ctx.lineTo(fx,fy);ctx.stroke();ctx.strokeStyle='rgba(235,225,255,'+0.5*(1-k)+')';ctx.lineWidth=10;ctx.stroke();ctx.lineCap='butt';
  ctx.fillStyle='rgba(170,130,255,'+0.9*(1-k*0.5)+')';ctx.beginPath();ctx.arc(fx,fy,30*(0.85+0.25*ext),0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();
  ctx.save();ctx.translate(fx,fy);ctx.rotate(s.a);ctx.strokeStyle='rgba(255,255,255,'+(1-k*0.6)+')';ctx.lineWidth=2.2;for(let i=-1.5;i<=1.5;i++){ctx.beginPath();ctx.moveTo(8,i*8);ctx.lineTo(24,i*8);ctx.stroke()}ctx.beginPath();ctx.arc(0,0,20,-1.3,1.3);ctx.stroke();ctx.restore();
 }
 for(let h=0;h<2;h++){const p=j.p[h];let ext=0,reach=c.reach[0];
  if(p.t>=0){ext=punchExt(Math.min(1,p.t/p.dur));reach=p.reach}
  const q=jPos(h,ext,reach,player.ang),big=p.t>=0&&p.mul>1,r=8+(ext>0.2?2:0)+(big?5:0)+(stop?2:0);
  if(p.t>=0&&ext>0.15)for(let g=1;g<=3;g++){ // puños fantasma superpuestos que se desvanecen rapido
   const gq=jPos(h,Math.max(0,ext-0.14*g),reach,player.ang+(Math.random()-0.5)*0.2*g),gr=r*(1.9-0.15*g)+4;
   ctx.fillStyle='rgba(155,123,255,'+0.24/g+')';ctx.beginPath();ctx.arc(gq[0]+(Math.random()-0.5)*6,gq[1]+(Math.random()-0.5)*6,gr,0,7);ctx.fill();
   ctx.strokeStyle='rgba(227,214,255,'+0.32/g+')';ctx.lineWidth=2;ctx.stroke()}
  ctx.fillStyle=stop||ext>0.2?'rgba(150,110,255,.45)':'rgba(150,110,255,.2)';ctx.beginPath();ctx.arc(q[0],q[1],r+7,0,7);ctx.fill();
  ctx.fillStyle='#9b7bff';ctx.beginPath();ctx.arc(q[0],q[1],r,0,7);ctx.fill();
  ctx.strokeStyle=big||stop?'#fff':'#3b2a8c';ctx.lineWidth=2.5;ctx.stroke();
 }
}
function drawJoUnder(){ // con el tiempo detenido el mundo se oscurece y solo Jotaro conserva su color
 const j=player.jo;if(!j||j.ult.ph!=='stop')return;const U=j.ult,u=CHARS[charId].ult,a=Math.max(0,Math.min(1,U.t/0.2,(joStop(u)-U.t)/0.3));
 const cx=Math.round(cam.x)-24,cy=Math.round(cam.y)-24;
 ctx.save();ctx.globalCompositeOperation='saturation';ctx.globalAlpha=a;ctx.fillStyle='#808080';ctx.fillRect(cx,cy,W+48,H+48);ctx.restore(); // el mapa pasa a escala de grises; Jotaro y los golpes acumulados conservan color
 ctx.fillStyle='rgba(30,20,80,'+0.42*a+')';ctx.fillRect(cx,cy,W+48,H+48);
 const g=ctx.createRadialGradient(player.x,player.y,90,player.x,player.y,480);g.addColorStop(0,'rgba(120,80,255,0)');g.addColorStop(1,'rgba(40,10,110,'+0.4*a+')');
 ctx.fillStyle=g;ctx.fillRect(cx,cy,W+48,H+48);
}
function drawJoOver(){
 const j=player.jo;if(!j)return;const u=CHARS[charId].ult;
 if(tsActive())for(const b of ebullets){ // balas enemigas congeladas: halo violeta
  ctx.fillStyle='rgba(150,110,255,.25)';ctx.beginPath();ctx.arc(b.x,b.y,b.r+9,0,7);ctx.fill();
  ctx.strokeStyle='rgba(200,175,255,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,b.y,b.r+5,0,7);ctx.stroke()}
 if(tsActive())for(const e of enemies){if(!visible(e,60))continue;
  ctx.strokeStyle='rgba(215,200,255,.85)';ctx.lineWidth=2.5;ctx.setLineDash([5,4]);ctx.beginPath();ctx.arc(e.x,e.y,e.r+5,0,7);ctx.stroke();ctx.setLineDash([]);
  if(e.sh>0){ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font='bold 14px system-ui';ctx.lineWidth=4;ctx.strokeStyle='#000';
   const tx='×'+e.sh+' → '+Math.round(e.sd*u.mult);ctx.strokeText(tx,e.x,e.y-e.r-10);ctx.fillStyle='#e3d6ff';ctx.fillText(tx,e.x,e.y-e.r-10)}}
 for(const f of j.fx){const a=1-f.t/f.max; // lluvia de puños de la explosión final (titila cada cuadro)
  if(f.lines){ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round'; // lineas de impacto del 4o golpe
   for(let i=0;i<9;i++){const an=f.a+(Math.random()-0.5)*2.6,r0=14+Math.random()*16,r1=r0+30+Math.random()*50;ctx.strokeStyle='rgba(235,225,255,'+0.9*a+')';ctx.lineWidth=1.5+Math.random()*2;ctx.beginPath();ctx.moveTo(f.x+Math.cos(an)*r0,f.y+Math.sin(an)*r0);ctx.lineTo(f.x+Math.cos(an)*r1,f.y+Math.sin(an)*r1);ctx.stroke()}
   ctx.restore();continue}
  for(let i=0;i<14;i++){const an=Math.random()*6.283,d=f.R*Math.random(),x=f.x+Math.cos(an)*d,y=f.y+Math.sin(an)*d;
   ctx.strokeStyle='rgba(227,214,255,'+0.8*a+')';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-Math.cos(an)*18,y-Math.sin(an)*18);ctx.lineTo(x,y);ctx.stroke();
   ctx.fillStyle='rgba(155,123,255,'+a+')';ctx.beginPath();ctx.arc(x,y,6+Math.random()*4,0,7);ctx.fill();ctx.strokeStyle='rgba(255,255,255,'+a+')';ctx.lineWidth=1.5;ctx.stroke()}}
}
function drawJoHud(){
 const j=player.jo,U=j.ult,u=CHARS[charId].ult,P=CHARS[charId].pas;
 if(U.ph==='stop'){const left=Math.max(0,joStop(u)-U.t);
  drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>{ctx.fillStyle='#2a3142';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=u.theme.fill;ctx.fillRect(bx,by,bw*left/joStop(u),bh)},'TIEMPO DETENIDO · '+left.toFixed(1)+'s','#fff')}
 else drawChargeBar(u,U.charge);
 const cx=W-52,cy=H-62,rdy=j.pcd<=0;
 ctx.fillStyle='rgba(10,12,18,.7)';ctx.beginPath();ctx.arc(cx,cy,30,0,7);ctx.fill();ctx.strokeStyle=rdy?'#b79cff':'#3a4560';ctx.lineWidth=2;ctx.stroke();
 ctx.fillStyle=rdy?'#e3d6ff':'#5f6677';ctx.beginPath(); // estrella de Star Platinum
 for(let i=0;i<10;i++){const an=-Math.PI/2+i*Math.PI/5,r=i%2?7:17;ctx[i?'lineTo':'moveTo'](cx+Math.cos(an)*r,cy+Math.sin(an)*r)}ctx.closePath();ctx.fill();
 ctx.fillStyle='#2a3142';ctx.fillRect(cx-36,cy+38,72,5);ctx.fillStyle='#b79cff';ctx.fillRect(cx-36,cy+38,72*(1-Math.max(0,j.pcd)/P.cd),5);
 ctx.textAlign='right';ctx.textBaseline='middle';ctx.font='bold 13px system-ui';ctx.fillStyle=rdy?'#c9b6ff':'#8b94a8';ctx.fillText(rdy?'Reflejos listos':'Reflejos '+j.pcd.toFixed(1)+'s',cx-38,cy+4);ctx.textBaseline='alphabetic';
}
