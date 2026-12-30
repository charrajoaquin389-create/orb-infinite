// ---- CHOSO [1] COSECHA DE SANGRE ----
// Tecla 1: absorbe sangre de los enemigos cercanos, la junta en una bola, la lanza hacia el cursor y la bola
// hace brotar picos de sangre solidificada en 4 patrones seguidos: CORONA (anillos) → ESTRELLA (6 rayos) →
// ESPIRAL (3 brazos) → LANZA FINAL. Cuantos más enemigos absorbe, más grande es la bola y más daño hacen los picos.
// Se engancha vía XH (js/35). Todos los números aquí:
const CSG={cd:20,range:260,maxT:8, // enfriamiento · radio de absorción · máx. de enemigos absorbidos a la vez
 tAbs:1.0,drain:4,drains:3,      // duración de la absorción (s) · daño por sorbo · sorbos
 tComp:0.22,tFly:0.3,dist:340,   // compresión · vuelo · distancia máxima del lanzamiento
 dmg:14,finalDmg:26,stun:0.6,    // daño por patrón (1 vez por patrón y enemigo) · lanza final · aturdimiento de la final (no jefes)
 bonus:0.35,full:5,              // +35% de daño con la bola al máximo (5 enemigos)
 tele:0.16,up:0.09,hold:0.42,down:0.14}; // vida de cada pico: aviso · sale · se queda · se rompe
const csg={cd:0,p1:false,t:0,a:null,spikes:[],shards:[],stains:[]};
XH_NOMBRE.choso='PICOS';
function csgReset(){csg.cd=0;csg.p1=false;csg.a=null;csg.spikes.length=csg.shards.length=csg.stains.length=0}
const csgClamp=v=>v<0?0:v>1?1:v;
function csgClear(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/16);for(let i=1;i<=n;i++)if(solidAt(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n))return false;return true}
const csgBallHome=()=>[player.x,player.y-64]; // la bola se forma flotando sobre Choso

function csgCast(){
 const list=enemies.filter(e=>xhAlive(e)&&Math.hypot(e.x-player.x,e.y-player.y)<CSG.range+e.r&&csgClear(player.x,player.y,e.x,e.y))
  .sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y)).slice(0,CSG.maxT);
 if(!list.length){addDmg(player.x,player.y-player.r,'SIN SANGRE CERCA','#ff8a9b');sfxBPEmpty();csg.cd=0.5;return} // sin enemigos no se gasta
 csg.cd=CSG.cd;
 csg.a={ph:'abs',t:0,n:0,drains:0,pulse:0,tk:0,pw:Math.min(1,list.length/CSG.full),
  src:list.map((e,i)=>({e,x:e.x,y:e.y,side:i%2?1:-1,sh:Math.random()*6.283}))};
 sfxBPStart();rings.push({x:player.x,y:player.y,t:0,max:0.45,r0:CSG.range,r1:player.r,col:'255,50,80',w:4});
}
// ---- patrones de picos ----
function csgSpike(cx,cy,x,y,delay,h,w,grp,dmg){
 if(solidAt(x,y)||!csgClear(cx,cy,x,y))return;
 const a=Math.atan2(y-cy,x-cx),d=Math.hypot(x-cx,y-cy),lean=d<8?0:0.55;
 const sc=perkOn('chpicos')?CHP.cosecha:1,h0=h*(0.88+Math.random()*0.24); // perk Sangre endurecida (js/61): picos más grandes
 csg.spikes.push({x,y,age:-delay,h:h0*sc,w:w*(0.85+Math.random()*0.3)*sc,sc,big:h0>100,grp,dmg,up:false,br:false,
  tx:Math.cos(a)*lean+(Math.random()-0.5)*0.14,ty:Math.sin(a)*lean*0.6,side:Math.random()<0.5?-1:1});
}
function csgField(a){
 const cx=a.x,cy=a.y,dm=Math.round(CSG.dmg*(1+CSG.bonus*a.pw)),fm=Math.round(CSG.finalDmg*(1+CSG.bonus*a.pw)),k=0.85+0.25*a.pw;
 const groups=[0,1,2,3].map(()=>new Set());
 const add=(ang,r,delay,h,w,g,d)=>csgSpike(cx,cy,cx+Math.cos(ang)*r,cy+Math.sin(ang)*r,delay,h*k,w*k,groups[g],d);
 // 1) CORONA: tres anillos que se expanden
 [[40,7],[84,13],[132,19]].forEach(([r,n],j)=>{for(let i=0;i<n;i++)add(i/n*6.283185+j*0.23,r,j*0.13,34+j*9,9+j,0,dm)});
 // 2) ESTRELLA: seis rayos que corren hacia afuera
 const a0=Math.random()*6.283;
 for(let i=0;i<6;i++)for(let j=0;j<6;j++)add(a0+i*1.047198,36+j*34,0.78+j*0.055,32+j*9,8+j*0.9,1,dm);
 // 3) ESPIRAL: tres brazos girando
 for(let i=0;i<3;i++)for(let j=0;j<11;j++)add(a0+i*2.094395+j*0.34,28+j*16.5,1.5+j*0.052,30+j*4.5,8+j*0.55,2,dm);
 // 4) LANZA FINAL: un pico gigante en el centro y una corona de picos grandes
 csg.a.finalAt=2.5;
 for(let i=0;i<9;i++)add(i/9*6.283185+a0,54,2.53,92,15,3,fm);
 add(0,0,2.5,150,27,3,fm);
 csg.a.final=groups[3];
}
function csgShatter(s){
 const n=Math.round((s.big?14:3)*Q.p);
 for(let i=0;i<n&&csg.shards.length<170*Q.p;i++){const u=Math.random(),m=0.35+Math.random()*0.3;
  csg.shards.push({x:s.x+s.tx*s.h*u,y:s.y+s.ty*s.h*u,z:s.h*u,vx:(Math.random()-0.5)*190+s.tx*80,vy:(Math.random()-0.5)*110,vz:40+Math.random()*150,
   r:Math.random()*6.283,vr:(Math.random()-0.5)*16,s:3+Math.random()*(s.big?8:4),t:m,max:m,c:Math.random()<0.5?'#c4122e':'#7d0a1d'})}
}
function csgSpikesUpdate(dt){
 const total=CSG.tele+CSG.up+CSG.hold+CSG.down;
 for(let i=csg.spikes.length-1;i>=0;i--){
  const s=csg.spikes[i];s.age+=dt;
  if(!s.up&&s.age>=CSG.tele){s.up=true;sfxBloodSpike();
   const R=s.w+(s.big?34:11)*s.sc;
   for(const e of enemies){if(!xhAlive(e)||s.grp.has(e)||Math.hypot(e.x-s.x,e.y-s.y)>R+e.r)continue;
    s.grp.add(e);if(xhHit(e,s.dmg,'#ff6b82')>0){stats.hits++;burst(e.x,e.y,'#c4122e',5);sfxBloodHit()}
    if(csg.a&&s.grp===csg.a.final)xhStun(e,CSG.stun)}
   if(Math.random()<0.35&&parts.length<150*Q.p)burst(s.x,s.y,'#ff4d67',2);
   shake=Math.max(shake,2.5)}
  if(!s.br&&s.age>=CSG.tele+CSG.up+CSG.hold){s.br=true;csgShatter(s)}
  if(s.age>=total){if(csg.stains.length<60)csg.stains.push({x:s.x,y:s.y,r:s.w*1.3,t:0,max:1.3});csg.spikes.splice(i,1)}
 }
}
function csgUpdate(dt){
 if(charId!=='choso'||!player.ch)return;
 csg.t+=dt;
 if(!player.health.alive){if(csg.a||csg.spikes.length){csg.a=null;csg.spikes.length=0}return}
 if(csg.cd>0)csg.cd=Math.max(0,csg.cd-dt*upCdr());
 const k=!!keys.Digit1,press=k&&!csg.p1;csg.p1=k;
 if(press&&csg.cd<=0&&!csg.a&&!player.ch.cs&&!player.ch.fm)csgCast();
 csgSpikesUpdate(dt);
 for(let i=csg.shards.length-1;i>=0;i--){const p=csg.shards[i];p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=520*dt;p.r+=p.vr*dt;if(p.z<0){p.z=0;p.vz*=-0.3;p.vx*=0.6;p.vy*=0.6}if(p.t<=0)csg.shards.splice(i,1)}
 for(let i=csg.stains.length-1;i>=0;i--)if((csg.stains[i].t+=dt)>=csg.stains[i].max)csg.stains.splice(i,1);
 const a=csg.a;if(!a)return;
 a.t+=dt;if(a.pulse>0)a.pulse=Math.max(0,a.pulse-dt*5);
 if(a.ph==='abs'){
  for(const s of a.src)if(xhAlive(s.e)&&enemies.includes(s.e)){s.x=s.e.x;s.y=s.e.y}
  if(a.drains<CSG.drains&&a.t>=0.22+a.drains*0.27){a.drains++;a.pulse=1;sfxBloodHit();const c=csgBallHome();
   for(const s of a.src){if(!xhAlive(s.e)||!enemies.includes(s.e))continue;xhHit(s.e,CSG.drain,'#ff6b82');burst(s.x,s.y,'#c4122e',4)}
   burst(c[0],c[1],'#ff4d67',5)}
  a.tk-=dt;if(a.tk<=0){a.tk=0.11;sfxChFormTick(csgClamp(a.t/CSG.tAbs))}
  if(a.t>=CSG.tAbs){a.ph='comp';a.t=0;sfxChFormEnd();const c=csgBallHome();rings.push({x:c[0],y:c[1],t:0,max:0.22,r0:90,r1:10,col:'255,200,210',w:3})}
 }else if(a.ph==='comp'){
  if(a.t>=CSG.tComp){ // sale disparada hacia el cursor (la pared la frena)
   const tx=xhMx(),ty=xhMy(),ang=Math.atan2(ty-player.y,tx-player.x),D=Math.min(CSG.dist,Math.hypot(tx-player.x,ty-player.y));
   let d=0;while(d+12<=D&&!solidAt(player.x+Math.cos(ang)*(d+12),player.y+Math.sin(ang)*(d+12)))d+=12;
   const c=csgBallHome();a.x0=c[0];a.y0=c[1];a.x=player.x+Math.cos(ang)*d;a.y=player.y+Math.sin(ang)*d;a.trail=[];a.ph='fly';a.t=0;sfxBloodUlt()}
 }else if(a.ph==='fly'){
  const p=csgFlyPos(a);a.trail.push(p);if(a.trail.length>10)a.trail.shift();
  if(a.t>=CSG.tFly){a.ph='field';a.t=0;csgField(a);sfxBloodBurst();shake=Math.max(shake,7);
   rings.push({x:a.x,y:a.y,t:0,max:0.45,r0:10,r1:150,col:'255,60,85',w:6});burst(a.x,a.y,'#ff4d67',12);burst(a.x,a.y,'#5e0614',10)}
 }else if(a.ph==='field'){
  if(a.pn===undefined)a.pn=0;
  const beats=[0,0.78,1.5,a.finalAt];
  if(a.pn<beats.length&&a.t>=beats[a.pn]){a.pulse=1;a.pn++;rings.push({x:a.x,y:a.y,t:0,max:0.3,r0:12,r1:70,col:'255,90,115',w:4})}
  if(!a.boom&&a.t>=a.finalAt+CSG.tele){a.boom=true;sfxBloodBurst();sfxBPFire(1);shake=Math.max(shake,15);hitStop=Math.max(hitStop,0.08);
   rings.push({x:a.x,y:a.y,t:0,max:0.5,r0:20,r1:210,col:'255,70,95',w:10},{x:a.x,y:a.y,t:0,max:0.3,r0:10,r1:120,col:'255,225,230',w:6});
   burst(a.x,a.y,'#ff4d67',20);burst(a.x,a.y,'#ffd6dc',10)}
  if(a.t>=a.finalAt+CSG.tele+CSG.up+CSG.hold+CSG.down)csg.a=null;
 }
}
function csgFlyPos(a){const u=csgClamp(a.t/CSG.tFly),e=u*u*(3-2*u);return[a.x0+(a.x-a.x0)*e,a.y0+(a.y-34-a.y0)*e-Math.sin(u*Math.PI)*60]}
// ---- dibujo ----
function csgBall(x,y,R,t,heat){ // bola de sangre líquida: contorno que ondula, remolino interior y gotas en órbita
 if(R<1)return;
 let g=ctx.createRadialGradient(x,y,R*0.4,x,y,R*3);g.addColorStop(0,'rgba(230,25,55,'+(0.45+0.25*heat)+')');g.addColorStop(1,'rgba(230,25,55,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,R*3,0,7);ctx.fill();
 const blob=()=>{ctx.beginPath();for(let i=0;i<=36;i++){const a=i/36*6.283185,k=1+(0.09*Math.sin(a*3+t*9)+0.06*Math.sin(a*5-t*13))*(1-heat*0.7);ctx[i?'lineTo':'moveTo'](x+Math.cos(a)*R*k,y+Math.sin(a)*R*k)}ctx.closePath()};
 g=ctx.createRadialGradient(x-R*0.3,y-R*0.35,R*0.08,x,y,R*1.1);g.addColorStop(0,heat>0.5?'#ffffff':'#ffb0bc');g.addColorStop(0.3,'#e01c3c');g.addColorStop(0.75,'#7d0a1d');g.addColorStop(1,'#2a0409');
 blob();ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='rgba(255,150,165,.9)';ctx.lineWidth=2;ctx.stroke();
 ctx.save();blob();ctx.clip();ctx.translate(x,y);ctx.rotate(t*4);ctx.strokeStyle='rgba(255,150,165,.5)';ctx.lineWidth=Math.max(1.2,R*0.09);
 for(let i=0;i<3;i++){ctx.rotate(2.0944);ctx.beginPath();ctx.arc(R*0.38,0,R*0.55,-0.6,2.4);ctx.stroke()}ctx.restore();
 ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.ellipse(x-R*0.35,y-R*0.42,R*0.22,R*0.11,-0.7,0,7);ctx.fill();
 for(let i=0;i<7;i++){const a=t*(3+0.4*(i%3))+i*0.8976,rr=R*(1.4+0.22*Math.sin(t*5+i*2));ctx.fillStyle=i%2?'#e02040':'#8f0a1e';ctx.beginPath();ctx.arc(x+Math.cos(a)*rr,y+Math.sin(a)*rr*0.75,1.8+(i%3),0,7);ctx.fill()}
}
function csgStream(s,a,cx,cy,t){ // chorro de sangre: curva que sale del enemigo hacia la bola, con "tragos" que viajan
 const head=csgClamp(a.t/0.24),tail=csgClamp((a.t-(CSG.tAbs-0.24))/0.24);if(head<=tail)return;
 const dx=cx-s.x,dy=cy-s.y,d=Math.hypot(dx,dy)||1,off=(34+16*Math.sin(t*5+s.sh))*s.side,mx=s.x+dx*0.45-dy/d*off,my=s.y+dy*0.45+dx/d*off;
 const pt=u=>{const v=1-u,w=Math.sin(u*13-t*14+s.sh)*5*Math.sin(u*Math.PI);return[v*v*s.x+2*v*u*mx+u*u*cx-dy/d*w,v*v*s.y+2*v*u*my+u*u*cy+dx/d*w]};
 const N=22;let prev=pt(tail);ctx.lineCap='round';
 for(let i=1;i<=N;i++){
  const u=tail+(head-tail)*i/N,p=pt(u),gulp=Math.pow(Math.max(0,Math.sin(u*16-t*17+s.sh)),6),w=(7.5-4.5*u)+gulp*5;
  ctx.strokeStyle='rgba(90,4,20,.75)';ctx.lineWidth=w+4;ctx.beginPath();ctx.moveTo(prev[0],prev[1]);ctx.lineTo(p[0],p[1]);ctx.stroke();
  ctx.strokeStyle='#d01836';ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(prev[0],prev[1]);ctx.lineTo(p[0],p[1]);ctx.stroke();
  ctx.strokeStyle='rgba(255,154,168,.8)';ctx.lineWidth=w*0.28;ctx.beginPath();ctx.moveTo(prev[0],prev[1]-w*0.18);ctx.lineTo(p[0],p[1]-w*0.18);ctx.stroke();
  prev=p}
 for(let i=0;i<5;i++){const u=(t*1.9+i/5+s.sh)%1;if(u<tail||u>head)continue;const p=pt(u),o=Math.sin(i*7+t*9)*9;ctx.fillStyle='#ff4d67';ctx.beginPath();ctx.arc(p[0]-dy/d*o,p[1]+dx/d*o,2.6*(1-u*0.5),0,7);ctx.fill()}
 if(head>=1&&tail<=0){const e=s.e,k=(t*2.6+s.sh)%1,r=(e.r||14);
  ctx.strokeStyle='rgba(255,60,90,'+(0.9*k)+')';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(s.x,s.y,r+22*(1-k),0,7);ctx.stroke();
  ctx.fillStyle='rgba(200,10,40,'+(0.16+0.22*a.pulse)+')';ctx.beginPath();ctx.arc(s.x,s.y,r+2,0,7);ctx.fill()}
}
function csgCrystal(x,y,vx,vy,w){ // un cristal de sangre: base en (x,y), punta en (x+vx,y+vy); dos caras y filo brillante
 const tx=x+vx,ty=y+vy,L=Math.hypot(vx,vy)||1,nx=-vy/L,ny=vx/L,s=nx<0?-1:1,lx=x-nx*s*w,ly=y-ny*s*w,rx=x+nx*s*w,ry=y+ny*s*w,bx=x-vx/L*w*0.5,by=y-vy/L*w*0.5;
 ctx.fillStyle='#4a0412';ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(lx,ly);ctx.lineTo(bx,by);ctx.closePath();ctx.fill();
 ctx.fillStyle='#b80f2a';ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(bx,by);ctx.lineTo(rx,ry);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#ff5a73';ctx.lineWidth=1.3;ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(tx,ty);ctx.lineTo(rx,ry);ctx.lineTo(bx,by);ctx.closePath();ctx.stroke();
 ctx.strokeStyle='rgba(255,214,220,.85)';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(bx+vx*0.12,by+vy*0.12);ctx.lineTo(tx-vx*0.06,ty-vy*0.06);ctx.stroke();
}
function csgSpikeDraw(s){
 const t=s.age-CSG.tele;if(t<0)return;
 let h,al=1;
 if(t<CSG.up){const u=t/CSG.up;h=u+0.28*Math.sin(u*Math.PI)}else if(t<CSG.up+CSG.hold)h=1;else{const u=csgClamp((t-CSG.up-CSG.hold)/CSG.down);h=1-0.35*u;al=1-u}
 const vx=s.tx*s.h*h,vy=(s.ty-1)*s.h*h,w=s.w;
 ctx.globalAlpha=al;
 csgCrystal(s.x-s.side*w*0.95,s.y+2,vx*0.42-s.side*w*0.7,vy*0.45,w*0.55);
 csgCrystal(s.x,s.y,vx,vy,w);
 csgCrystal(s.x+s.side*w*0.85,s.y+4,vx*0.28+s.side*w*0.8,vy*0.3,w*0.45);
 if(t<CSG.up+0.08){const g=ctx.createRadialGradient(s.x+vx,s.y+vy,0,s.x+vx,s.y+vy,w*1.6);g.addColorStop(0,'rgba(255,235,238,.95)');g.addColorStop(1,'rgba(255,90,115,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(s.x+vx,s.y+vy,w*1.6,0,7);ctx.fill()} // destello en la punta
 ctx.globalAlpha=1;
}
function csgDrawUnder(){ // piso: manchas, charco de la bola y aviso de cada pico
 if(charId!=='choso')return;
 const t=csg.t,a=csg.a;ctx.save();
 for(const m of csg.stains){ctx.fillStyle='rgba(70,3,16,'+0.5*(1-m.t/m.max)+')';ctx.beginPath();ctx.ellipse(m.x,m.y,m.r,m.r*0.55,0,0,7);ctx.fill()}
 if(a&&a.ph==='abs'){const k=csgClamp(a.t/0.2)*(1-csgClamp((a.t-CSG.tAbs+0.2)/0.2));ctx.strokeStyle='rgba(255,70,100,'+0.45*k+')';ctx.lineWidth=2;ctx.setLineDash([10,12]);ctx.lineDashOffset=t*60;ctx.beginPath();ctx.arc(player.x,player.y,CSG.range,0,7);ctx.stroke();ctx.setLineDash([])}
 if(a&&a.ph==='field'){const gr=csgClamp(a.t/0.25),fade=1-csgClamp((a.t-a.finalAt-0.4)/0.4),R=(58+4*Math.sin(t*9))*gr;
  ctx.fillStyle='rgba(95,4,22,'+0.62*fade+')';ctx.beginPath();for(let i=0;i<=30;i++){const q=i/30*6.283185,k=1+0.22*Math.sin(q*5+1.7)+0.07*Math.sin(q*9-t*5);ctx[i?'lineTo':'moveTo'](a.x+Math.cos(q)*R*k,a.y+Math.sin(q)*R*k*0.7)}ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(255,60,90,'+0.5*fade+')';ctx.lineWidth=2;ctx.stroke();
  ctx.strokeStyle='rgba(255,90,115,'+0.3*fade+')';for(let i=0;i<2;i++){const k=(t*0.9+i*0.5)%1;ctx.beginPath();ctx.ellipse(a.x,a.y,R*(0.3+k),R*(0.3+k)*0.7,0,0,7);ctx.stroke()}}
 for(const s of csg.spikes){if(s.age<0)continue;const u=csgClamp(s.age/CSG.tele),fade=1-csgClamp((s.age-CSG.tele-CSG.up-CSG.hold)/CSG.down);
  ctx.fillStyle='rgba(60,2,14,'+0.75*fade+')';ctx.beginPath();ctx.ellipse(s.x,s.y+2,s.w*1.9*u,s.w*0.9*u,0,0,7);ctx.fill();
  if(u<1){ctx.strokeStyle='rgba(255,80,105,'+u+')';ctx.lineWidth=1.6;ctx.stroke();ctx.fillStyle='#ff4d67';ctx.beginPath();ctx.arc(s.x+Math.sin(t*30+s.x)*s.w*0.5,s.y-6*u,2.2*u,0,7);ctx.fill()}}
 ctx.restore();
}
function csgDrawOver(){ // picos, astillas, chorros y la bola
 if(charId!=='choso'||!player.ch)return;
 const t=csg.t,a=csg.a;ctx.save();
 for(const s of csg.spikes.slice().sort((p,q)=>p.y-q.y))csgSpikeDraw(s);
 for(const p of csg.shards){ctx.save();ctx.globalAlpha=csgClamp(p.t/p.max*1.6);ctx.translate(p.x,p.y-p.z);ctx.rotate(p.r);ctx.fillStyle=p.c;ctx.beginPath();ctx.moveTo(p.s,0);ctx.lineTo(-p.s*0.6,-p.s*0.55);ctx.lineTo(-p.s*0.35,p.s*0.6);ctx.closePath();ctx.fill();ctx.strokeStyle='#ff6b82';ctx.lineWidth=0.8;ctx.stroke();ctx.restore()}
 ctx.globalAlpha=1;
 if(a){
  const Rm=14+13*a.pw;
  if(a.ph==='abs'){const c=csgBallHome(),g=csgClamp(a.t/CSG.tAbs);for(const s of a.src)csgStream(s,a,c[0],c[1],t);csgBall(c[0],c[1],Rm*(0.25+0.95*g)*(1+0.16*a.pulse),t,0)}
  else if(a.ph==='comp'){const c=csgBallHome(),u=csgClamp(a.t/CSG.tComp),j=2.5*u;csgBall(c[0]+(Math.random()-0.5)*j*2,c[1]+(Math.random()-0.5)*j*2,Rm*(1.2-0.6*u),t,u);
   ctx.strokeStyle='rgba(255,214,220,'+u+')';ctx.lineWidth=2;for(let i=0;i<10;i++){const q=i*0.628319+t*2,r0=Rm*(3.2-2.2*u),r1=r0+14;ctx.beginPath();ctx.moveTo(c[0]+Math.cos(q)*r0,c[1]+Math.sin(q)*r0);ctx.lineTo(c[0]+Math.cos(q)*r1,c[1]+Math.sin(q)*r1);ctx.stroke()}}
  else if(a.ph==='fly'){const p=csgFlyPos(a);ctx.lineCap='round';for(let i=1;i<a.trail.length;i++){const q=a.trail[i-1],r=a.trail[i],k=i/a.trail.length;ctx.strokeStyle='rgba(200,20,45,'+0.75*k+')';ctx.lineWidth=Rm*1.3*k;ctx.beginPath();ctx.moveTo(q[0],q[1]);ctx.lineTo(r[0],r[1]);ctx.stroke()}
   csgBall(p[0],p[1],Rm*0.75,t,0.3)}
  else if(a.ph==='field'){ // flota sobre el charco, late con cada patrón y al final se hunde para formar la lanza
   const dive=csgClamp((a.t-a.finalAt+0.12)/(CSG.tele+0.12));
   if(dive<1){const by=a.y-34-6*Math.sin(t*5)+34*dive*dive,R=Rm*(1.05+0.35*a.pulse)*(1-0.55*dive);
    ctx.strokeStyle='rgba(208,24,54,.85)';ctx.lineCap='round';for(let i=-1;i<=1;i++){ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(a.x+i*R*0.5,by+R*0.7);ctx.quadraticCurveTo(a.x+i*14+Math.sin(t*11+i)*7,(by+a.y)/2,a.x+i*19,a.y);ctx.stroke()} // hilos al charco
    csgBall(a.x,by,R,t,Math.max(a.pulse*0.4,dive))}}
 }
 ctx.restore();
}
XH.upd.push(csgUpdate);XH.und.push(csgDrawUnder);XH.ovr.push(csgDrawOver);XH.rst.push(csgReset);
XH.hud.push(()=>{if(charId==='choso'&&player.ch)xhChip(null,csg.cd,CSG.cd,'#ff6b82')});
{const prev=info;info=function(k){const r=prev(k);if(k==='choso')r.splice(r.length-1,0,{t:'[1] Cosecha de sangre',d:'Absorbe sangre de los enemigos cercanos y forma una bola que lanzas hacia donde apuntas. De ella brotan picos de sangre en varios patrones. Con más enemigos, pegan más fuerte.'});return r}}
