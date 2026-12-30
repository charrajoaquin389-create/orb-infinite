// ---- TORMENTA: Descarga Doble (2 rayos con spread + bono si ambos impactan al mismo enemigo) y CLIMA TEMPESTUOSO (nube eléctrica) ----
function mkRng(seed){return()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

function handPos(h){const a=player.ang,sd=h?1:-1,R=CHARS[charId].ray;return[player.x+Math.cos(a)*20-Math.sin(a)*sd*R.hand,player.y+Math.sin(a)*20+Math.cos(a)*sd*R.hand]}
function fireRays(){ // autoaim: los dos rayos salen de las manos y buscan enemigos cerca de donde apuntas
 const R=CHARS[charId].ray,a=player.ang;
 const c=[];
 for(const e of enemies){if(!e.health.alive)continue;
  const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy);if(d>R.range+e.r)continue;
  const df=angDiff(Math.atan2(dy,dx)-a);
  if(Math.abs(df)>R.cone+Math.asin(Math.min(1,e.r/Math.max(d,e.r)))||!clearLine(player.x,player.y,e.x,e.y,4))continue;
  c.push({e,df,k:Math.abs(df)+d*0.0005})}
 c.sort((x,y)=>x.k-y.k);
 const mk=(h,e,ang)=>{const q=handPos(h),len=R.range*0.8;return{h,tgt:e,tx:e?e.x:q[0]+Math.cos(ang)*len,ty:e?e.y:q[1]+Math.sin(ang)*len,t:0,landed:false,pair:null,seed:Math.random()*1e6|0}};
 let r0,r1;
 if(c.length>=2){const[A,B]=c[0].df<=c[1].df?[c[0],c[1]]:[c[1],c[0]];r0=mk(0,A.e);r1=mk(1,B.e)} // dos objetivos: un rayo para cada uno
 else if(c.length===1){const pr={e:c[0].e,same:true,n:0};r0=mk(0,c[0].e);r1=mk(1,c[0].e);r0.pair=pr;r1.pair=pr} // uno solo: los dos rayos van a él
 else{r0=mk(0,null,a-R.spread);r1=mk(1,null,a+R.spread)} // sin objetivos: descarga al aire
 stats.shots+=2;player.st.rays.push(r0,r1);
}
function landRay(r){
 const R=CHARS[charId].ray,u=CHARS[charId].ult,st=player.st,e=r.tgt;
 const d=e.health.damage(R.dmg);if(d<=0)return;stats.hits++;
 addDmg(e.x,e.y,d,'#7ad0ff');burst(e.x,e.y,'#7ad0ff',4);burst(e.x,e.y,'#fff',1);decal('scorch',e.x,e.y,e.r*0.85,3.2);
 if(!e.bo)e.stun=Math.max(e.stun||0,R.stun); // aturdimiento muy breve (los jefes son inmunes)
 if(!st.clouds.length)st.ult.charge=Math.min(u.max,st.ult.charge+u.perHit);
 const pr=r.pair;
 if(pr&&pr.same&&++pr.n===2){ // los dos rayos dieron al mismo enemigo: descarga concentrada
  const x=e.health.damage(R.bonus);if(x>0)addDmg(e.x,e.y-14,x,'#9fe0ff');
  rings.push({x:e.x,y:e.y,t:0,max:0.3,r0:6,r1:e.r+34,col:'120,200,255',w:5});burst(e.x,e.y,'#fff',6);burst(e.x,e.y,'#4dc3ff',6);shake=Math.max(shake,3);
  if(!st.clouds.length)st.ult.charge=Math.min(u.max,st.ult.charge+u.perHit);
 }
}
function updateRays(dt){
 const st=player.st,R=CHARS[charId].ray;
 st.cd-=dt*upAtkSpeed();if(mouse.down&&st.cd<=0){st.cd=1/R.rate;fireRays()}
 for(let i=st.rays.length-1;i>=0;i--){const r=st.rays[i];r.t+=dt;
  if(r.tgt&&r.tgt.health.alive){r.tx=r.tgt.x;r.ty=r.tgt.y} // el rayo sigue al enemigo mientras se extiende
  if(!r.landed&&r.t>=R.grow){r.landed=true;if(r.tgt)landRay(r)}
  if(r.t>=R.grow+R.linger)st.rays.splice(i,1)}
}
function drawRays(){
 const st=player.st,R=CHARS[charId].ray,t=performance.now();
 for(const r of st.rays){
  const[sx,sy]=handPos(r.h),p=Math.min(1,r.t/R.grow),a=r.t<R.grow?1:Math.max(0,1-(r.t-R.grow)/R.linger),
   ex=sx+(r.tx-sx)*p,ey=sy+(r.ty-sy)*p,L=Math.hypot(ex-sx,ey-sy);
  jag(sx,sy,ex,ey,mkRng(r.seed+Math.floor(t/50)),Math.min(16,L*0.1),[[10,'60,150,255',0.3],[4,'120,205,255',0.9],[1.6,'255,255,255',1]],a);
  {const f=(((r.t/(R.grow+R.linger))*2.4)%1)*p,L2=L||1,nx=-(ey-sy)/L2,ny=(ex-sx)/L2,jj=Math.sin(f*40+r.seed)*Math.min(8,L2*0.05),kx=sx+(ex-sx)*f+nx*jj,ky=sy+(ey-sy)*f+ny*jj; // chispa que viaja por el rayo
   ctx.save();ctx.globalCompositeOperation='lighter';const gg=ctx.createRadialGradient(kx,ky,0,kx,ky,10);gg.addColorStop(0,'rgba(255,255,255,'+a+')');gg.addColorStop(1,'rgba(90,180,255,0)');ctx.fillStyle=gg;ctx.beginPath();ctx.arc(kx,ky,10,0,7);ctx.fill();ctx.restore()}
  if(r.t<R.grow){ctx.fillStyle='rgba(210,240,255,.95)';ctx.beginPath();ctx.arc(ex,ey,3.5,0,7);ctx.fill()} // punta del rayo avanzando
 }
 for(let h=0;h<2;h++){ // manos: de aquí salen los rayos
  const q=handPos(h),act=st.rays.some(r=>r.h===h&&r.t<R.grow+R.linger),rad=act?7:5;
  const fl=st.rays.reduce((m,r)=>r.h===h?Math.max(m,1-r.t/0.12):m,0); // destello breve al disparar
  if(fl>0){ctx.save();ctx.globalCompositeOperation='lighter';const gg=ctx.createRadialGradient(q[0],q[1],0,q[0],q[1],28);gg.addColorStop(0,'rgba(255,255,255,'+0.9*fl+')');gg.addColorStop(1,'rgba(80,170,255,0)');ctx.fillStyle=gg;ctx.beginPath();ctx.arc(q[0],q[1],28,0,7);ctx.fill();ctx.restore()}
  ctx.fillStyle='rgba(80,170,255,'+(act?0.5:0.25)+')';ctx.beginPath();ctx.arc(q[0],q[1],rad+5,0,7);ctx.fill();
  ctx.fillStyle='#d6f0ff';ctx.beginPath();ctx.arc(q[0],q[1],rad,0,7);ctx.fill();ctx.strokeStyle='#3fa0ff';ctx.lineWidth=2;ctx.stroke()}
 const rnd=mkRng(Math.floor(t/60)+7);
 for(const e of enemies){if(!(e.stun>0)||!visible(e,60))continue; // enemigo aturdido: chispas
  for(let i=0;i<4;i++){const an=rnd()*6.283;jag(e.x+Math.cos(an)*e.r*0.4,e.y+Math.sin(an)*e.r*0.4,e.x+Math.cos(an+1.1)*(e.r+14),e.y+Math.sin(an+1.1)*(e.r+14),rnd,8,[[5,'80,170,255',0.6],[1.6,'255,250,200',1]],1)}}
}
function addStrike(x0,y0,x1,y1){player.st.strikes.push({x0,y0,x1,y1,t:0,max:0.3,seed:Math.random()*1e6|0})}
function castCloud(){
 const st=player.st,u=CHARS[charId].ult;
 st.clouds.push({id:Date.now()%100000,ox:player.x,oy:player.y,a:player.ang,x:player.x,y:player.y,r:22*u.scale,t:0,tk:0.25});
 shake=Math.max(shake,6);flashT=0.25;flashLv=-2;banner={t:1.4,max:1.4,text:'¡CLIMA TEMPESTUOSO!',col:'#9fd4ff'};
 rings.push({x:player.x,y:player.y,t:0,max:0.5,r0:20,r1:300,col:'120,200,255',w:8});
}
function updateStorm(dt){
 const st=player.st;if(!st)return;const u=CHARS[charId].ult,L=st.ult;
 updateRays(dt);
 if(!st.clouds.length&&L.charge>=u.max&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight)){L.charge=0;castCloud()} // ulti: barra llena + Espacio / Q / Shift
 for(let i=st.clouds.length-1;i>=0;i--){
  const c=st.clouds[i];c.t+=dt;
  const d=u.throw*easeOut(Math.min(1,c.t/u.throwT))+u.drift*c.t; // se lanza hacia delante y luego avanza despacio
  c.x=clamp(c.ox+Math.cos(c.a)*d,AR.x0,AR.x1);c.y=clamp(c.oy+Math.sin(c.a)*d,AR.y0,AR.y1);
  if(Math.random()<dt*1.1)skyF=Math.max(skyF,0.55); // relampago de fondo aleatorio
  c.tk-=dt;achStorm(c);
  if(c.tk<=0){c.tk=u.tick; // cada tick caen rayos sobre enemigos al azar dentro de la nube
   const cand=enemies.filter(e=>e.health.alive&&Math.hypot(e.x-c.x,e.y-c.y)<c.r+e.r*0.3);let hit=0;
   for(let n=0;n<u.strikes&&cand.length;n++){
    const e=cand.splice(Math.random()*cand.length|0,1)[0],sx=c.x+(Math.random()-0.5)*c.r*0.8,sy=c.y+(Math.random()-0.5)*c.r*0.8;
    const dm=e.health.damage(u.dmg);if(dm>0)addDmg(e.x,e.y,dm,'#7ad0ff');
    burst(e.x,e.y,'#7ad0ff',6);burst(e.x,e.y,'#fff',2);rings.push({x:e.x,y:e.y,t:0,max:0.3,r0:e.r*0.5,r1:e.r+34,col:'120,200,255',w:4});
    decal('scorch',e.x,e.y,e.r*1.3+10,4.5);skyF=Math.max(skyF,0.5);rings.push({x:e.x,y:e.y,t:0,max:0.12,r0:2,r1:e.r+18,col:'255,255,255',w:7});addStrike(sx,sy,e.x,e.y);hit++}
   if(!hit&&Math.random()<0.5){const an=Math.random()*6.283,dd=Math.random()*c.r*0.9;addStrike(c.x+(Math.random()-0.5)*c.r*0.6,c.y+(Math.random()-0.5)*c.r*0.6,c.x+Math.cos(an)*dd,c.y+Math.sin(an)*dd)} // rayo decorativo
  }
  if(c.t>=u.dur)st.clouds.splice(i,1);
 }
}
function cloudAlpha(c){return Math.max(0,Math.min(1,c.t/0.3,(CHARS[charId].ult.dur-c.t)/0.7))}
function jag(x0,y0,x1,y1,rnd,jit,layers,a){ // rayo en zigzag con varias capas (ancho, color rgb, opacidad)
 const n=7,dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,pts=[[x0,y0]];
 for(let i=1;i<n;i++){const k=i/n,j=(rnd()-0.5)*jit;pts.push([x0+dx*k+nx*j,y0+dy*k+ny*j])}
 pts.push([x1,y1]);ctx.lineJoin='round';ctx.lineCap='round';
 for(const[w,col,al]of layers){ctx.strokeStyle='rgba('+col+','+(al*a)+')';ctx.lineWidth=w;ctx.beginPath();pts.forEach((q,i)=>ctx[i?'lineTo':'moveTo'](q[0],q[1]));ctx.stroke()}
 ctx.lineJoin='miter';ctx.lineCap='butt';
}
// -- Aspecto de CLIMA TEMPESTUOSO (solo dibujo: daño, radio y duración no cambian) --
let stCloudImg=null;
function stCloudSprite(){ // la nube se pre-dibuja una sola vez (dos capas con brazos en espiral): después solo se rota, barato en el celu
 if(stCloudImg)return stCloudImg;
 return stCloudImg=[0,1].map(v=>{const S=512,m=S/2,cn=document.createElement('canvas');cn.width=cn.height=S;const g=cn.getContext('2d'),rnd=mkRng(91+v*57);
  const puff=(x,y,r,col,al)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba('+col+','+al+')');gr.addColorStop(0.62,'rgba('+col+','+al*0.7+')');gr.addColorStop(1,'rgba('+col+',0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
  for(let arm=0;arm<4;arm++)for(let i=0;i<30;i++){const k=i/29,an=arm*1.5708+k*2.5+(rnd()-0.5)*0.3+v*0.8,d=m*(0.14+0.67*k+(rnd()-0.5)*0.07),r=m*(0.11+0.08*rnd())*(1-0.2*k),x=m+Math.cos(an)*d,y=m+Math.sin(an)*d;
   puff(x,y+r*0.22,r*1.05,'6,9,32',0.34);puff(x,y,r,v?'62,50,128':'36,56,120',0.36);puff(x-r*0.22,y-r*0.3,r*0.55,v?'165,145,240':'125,175,250',0.19)}
  return cn});
}
function stBolt(x0,y0,x1,y1,rnd,jit){ // puntos de un rayo quebrado (desplazamiento de punto medio)
 let p=[[x0,y0],[x1,y1]];
 for(let k=0;k<4;k++){const q=[p[0]];
  for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,j=(rnd()-0.5)*jit;q.push([(a[0]+b[0])/2-dy/L*j,(a[1]+b[1])/2+dx/L*j],b)}
  p=q;jit*=0.55}
 return p;
}
function stStroke(p,w,al){ // halo azul + cuerpo celeste + núcleo blanco
 ctx.lineJoin='round';ctx.lineCap='round';
 for(const[m,col,o]of[[4.2,'50,110,255',0.22],[2,'110,200,255',0.8],[0.8,'255,255,255',1]]){ctx.strokeStyle='rgba('+col+','+o*al+')';ctx.lineWidth=w*m;ctx.beginPath();p.forEach((q,i)=>ctx[i?'lineTo':'moveTo'](q[0],q[1]));ctx.stroke()}
 ctx.lineJoin='miter';ctx.lineCap='butt';
}
function stGlow(x,y,r,col,al){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+col+','+al+')');g.addColorStop(1,'rgba('+col+',0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
function stSkyBolt(x0,x1,y1,seed,w,al){ // rayo que baja del cielo, con ramas y fogonazo en el piso
 const rnd=mkRng(seed),p=stBolt(x0,y1-440,x1,y1,rnd,95);
 ctx.save();ctx.globalCompositeOperation='lighter';
 stStroke(p,w,al);
 for(let i=0;i<3;i++){const q=p[3+(rnd()*(p.length-6)|0)],sd=rnd()<0.5?-1:1;stStroke(stBolt(q[0],q[1],q[0]+sd*(35+rnd()*65),q[1]+30+rnd()*75,rnd,34),w*0.4,al*0.85)}
 stGlow(x1,y1,62*(0.6+0.4*al),'120,190,255',0.8*al);stGlow(x1,y1,22,'255,255,255',al);
 ctx.translate(x1,y1);ctx.scale(1,0.6); // grietas eléctricas que corren por el piso
 for(let i=0;i<6;i++){const an=i*1.047+rnd()*0.7,L=26+rnd()*34;stStroke(stBolt(0,0,Math.cos(an)*L,Math.sin(an)*L,rnd,14),w*0.32,al)}
 ctx.restore();
}
const stHash=n=>{const s=Math.sin(n*91.73)*43758.5453;return s-Math.floor(s)};
function drawStormBody(){ // cielo oscuro, piso iluminado, nube en espiral y borde electrificado (bajo los enemigos)
 const st=player.st;if(!st)return;const t=performance.now();
 if(st.clouds.length){const c=st.clouds[0],a0=cloudAlpha(c),cx=Math.round(cam.x)-24,cy=Math.round(cam.y)-24,g=ctx.createRadialGradient(c.x,c.y,c.r*0.8,c.x,c.y,c.r*4);
  g.addColorStop(0,'rgba(10,14,48,'+0.2*a0+')');g.addColorStop(1,'rgba(5,6,26,'+0.55*a0+')');ctx.fillStyle=g;ctx.fillRect(cx,cy,W+48,H+48)}
 for(const c of st.clouds){
  const a=cloudAlpha(c),R=c.r*easeOut(Math.min(1,c.t/0.3));if(a<=0||R<2)continue;
  const g=ctx.createRadialGradient(c.x,c.y,0,c.x,c.y,R);g.addColorStop(0,'rgba(10,18,56,'+0.45*a+')');g.addColorStop(0.75,'rgba(24,46,120,'+0.42*a+')');g.addColorStop(1,'rgba(60,150,255,'+0.34*a+')');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(c.x,c.y,R,0,7);ctx.fill();
  const img=stCloudSprite();
  for(let v=0;v<(Q.fx?2:1);v++){const s=R*(v?1.7:2.16);ctx.save();ctx.globalAlpha=a*(v?0.6:0.85);ctx.translate(c.x,c.y);ctx.rotate(-c.t*(v?1.05:0.55));ctx.drawImage(img[v],-s/2,-s/2,s,s);ctx.restore()}
  ctx.save();ctx.globalCompositeOperation='lighter';
  const fr=mkRng(Math.floor(t/110)+c.id*31); // relámpagos dentro de la nube
  for(let i=0;i<4;i++){const an=fr()*6.283,d=fr()*R*0.65,on=fr()<0.45,s=R*(0.25+fr()*0.3);if(on)stGlow(c.x+Math.cos(an)*d,c.y+Math.sin(an)*d,s,i%2?'170,140,255':'110,185,255',0.42*a)}
  stGlow(c.x,c.y,R*0.3,'140,200,255',(0.22+0.1*Math.sin(c.t*9))*a); // ojo de la tormenta
  const er=mkRng(Math.floor(t/60)+c.id*7),ring=[];
  for(let i=0;i<64;i++){const an=i/64*6.283,d=R+(er()-0.5)*9;ring.push([c.x+Math.cos(an)*d,c.y+Math.sin(an)*d])}
  ring.push(ring[0]);stStroke(ring,2.4,a*0.9);
  ctx.lineCap='round';ctx.strokeStyle='rgba(190,230,255,'+0.55*a+')';ctx.lineWidth=3;
  for(let i=0;i<3;i++){const s=-c.t*2.2+i*2.094;ctx.beginPath();ctx.arc(c.x,c.y,R+9,s,s+0.75);ctx.stroke()}
  ctx.restore();
 }
}
function drawStormOver(){ // rayos de las manos, lluvia, arcos, rayos del cielo, enemigos electrizados y chispas del jugador
 const st=player.st;if(!st)return;const t=performance.now();
 if(player.health.alive)drawRays();
 for(const c of st.clouds){
  const a=cloudAlpha(c),R=c.r*easeOut(Math.min(1,c.t/0.3));if(a<=0||R<2)continue;
  const rnd=mkRng(Math.floor(t/70)+c.id*977); // titila ~14 veces por segundo
  ctx.save();
  if(Q.fx){const n=Math.round(60*Q.p); // lluvia con salpicaduras
   ctx.lineCap='round';
   for(let i=0;i<n;i++){const an=stHash(i+1)*6.283,d=Math.sqrt(stHash(i+200))*R*0.97,x=c.x+Math.cos(an)*d,y=c.y+Math.sin(an)*d,p=(t/520+stHash(i+400))%1;
    if(p<0.8){const h=(0.8-p)*130,fx=x-h*0.28,fy=y-h;ctx.strokeStyle='rgba(185,215,255,'+0.5*a+')';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(fx,fy);ctx.lineTo(fx-4,fy-14);ctx.stroke()}
    else{const q=(p-0.8)*5;ctx.strokeStyle='rgba(200,230,255,'+0.55*(1-q)*a+')';ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(x,y,2+q*9,1+q*4,0,0,7);ctx.stroke()}}}
  ctx.globalCompositeOperation='lighter';
  for(let i=0;i<3;i++){if(rnd()<0.35)continue;const an=rnd()*6.283,L=R*(0.7+rnd()*0.3); // latigazos del centro al borde
   stStroke(stBolt(c.x,c.y,c.x+Math.cos(an)*L,c.y+Math.sin(an)*L,rnd,R*0.3),1.3,a*0.55)}
  for(let i=0;i<5;i++){const s=rnd()*6.283,e=s+0.25+rnd()*0.3; // arcos saltando en el borde
   stStroke(stBolt(c.x+Math.cos(s)*R,c.y+Math.sin(s)*R,c.x+Math.cos(e)*R,c.y+Math.sin(e)*R,rnd,26),1.2,a*0.8)}
  ctx.restore();
  for(const e of enemies){if(!e.health.alive||Math.hypot(e.x-c.x,e.y-c.y)>=R+e.r*0.3||!visible(e,60))continue; // atrapado y frenado: aro eléctrico giratorio a sus pies
   ctx.strokeStyle='rgba(150,220,255,'+(0.55+0.35*Math.sin(t/40+e.x))*a+')';ctx.lineWidth=2.5;ctx.setLineDash([7,6]);ctx.lineDashOffset=-t/18;
   ctx.beginPath();ctx.ellipse(e.x,e.y+e.r*0.55,e.r+8,(e.r+8)*0.5,0,0,7);ctx.stroke();ctx.setLineDash([])}
  if(c.t<0.45){const k=1-c.t/0.45; // invocación: un rayo golpea al mago y salta hasta donde nace la nube
   stSkyBolt(c.ox-40,c.ox,c.oy,c.id+Math.floor(t/60),4.5,k);
   ctx.save();ctx.globalCompositeOperation='lighter';stStroke(stBolt(c.ox,c.oy,c.x,c.y,mkRng(c.id+Math.floor(t/45)),70),3.2,k);ctx.restore()}
 }
 for(const k of st.strikes){const a=Math.max(0,1-k.t/k.max);
  stSkyBolt(k.x0,k.x1,k.y1,k.seed+Math.floor(k.t/0.07),3.2,a*(k.t>0.08&&k.t<0.12?0.45:1))} // parpadeo, como un rayo real
 if(player.health.alive&&(st.ult.charge>=CHARS[charId].ult.max||st.clouds.length)){ // chispas alrededor del jugador: ulti lista
  const rnd=mkRng(Math.floor(t/80));
  for(let i=0;i<3;i++){const an=rnd()*6.283;jag(player.x+Math.cos(an)*(player.r+2),player.y+Math.sin(an)*(player.r+2),player.x+Math.cos(an+0.5)*(player.r+16),player.y+Math.sin(an+0.5)*(player.r+16),rnd,6,[[4,'80,170,255',0.4],[1.4,'220,245,255',1]],1)}
 }
}
function drawStormHud(){
 const st=player.st,u=CHARS[charId].ult,c=st.clouds[0];
 if(!c){drawChargeBar(u,st.ult.charge);return}
 const left=Math.max(0,u.dur-c.t);
 drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>{ctx.fillStyle='#2a3142';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=u.theme.fill;ctx.fillRect(bx,by,bw*left/u.dur,bh)},'ACTIVA · '+left.toFixed(1)+'s','#fff');
}

// ---- KILLUA: yoyo (ida y vuelta) y VELOCIDAD RELÁMPAGO (zona lenta + camino aleatorio + golpes diferidos) ----
function kiZone(){return!!(player&&player.ki&&player.ki.ult.ph==='zone')}
function kiHand(){const a=player.ang+0.8;return[player.x+Math.cos(a)*(player.r+2),player.y+Math.sin(a)*(player.r+2)]}
function yoyoHit(e,y){
 const Y=CHARS[charId].yoyo,u=CHARS[charId].ult,ki=player.ki;
 y.hit.add(e);const d=e.health.damage(Y.dmg);if(d<=0)return;
 addDmg(e.x,e.y,d,'#cfe0ff');burst(y.x,y.y,'#bcd3ff',4);burst(y.x,y.y,'#fff',1);
 if(!y.cnt){y.cnt=true;stats.hits++}
 if(ki.ult.ph==='')ki.ult.charge=Math.min(u.max,ki.ult.charge+u.perHit);
}
function updateYoyo(rdt){
 const ki=player.ki,Y=CHARS[charId].yoyo;let y=ki.yo;
 ki.cd-=rdt*upAtkSpeed();
 if(!y){
  if(!kiZone()&&mouse.down&&ki.cd<=0){ // lanza el yoyo hacia donde apuntas
   const h=kiHand();ki.yo=y={x:h[0],y:h[1],a:player.ang,ph:'out',dist:0,hit:new Set(),spin:0,cnt:false,tr:[]};stats.shots++}
  else return}
 y.spin+=rdt*30;y.tr.push([y.x,y.y]);if(y.tr.length>10)y.tr.shift();
 const out=y.ph==='out',step=(out?Y.out:Y.back)*rdt,n=Math.max(1,Math.ceil(step/10));
 for(let i=0;i<n;i++){
  if(out){y.x+=Math.cos(y.a)*step/n;y.y+=Math.sin(y.a)*step/n;y.dist+=step/n}
  else{const h=kiHand(),dx=h[0]-y.x,dy=h[1]-y.y,d=Math.hypot(dx,dy);
   if(d<=step/n+6){ki.yo=null;ki.cd=Y.cd;ki.snap=0.14;rings.push({x:h[0],y:h[1],t:0,max:0.22,r0:4,r1:28,col:'200,220,255',w:4});burst(h[0],h[1],'#ffffff',5);burst(h[0],h[1],'#9fb6ff',4);return}
   y.x+=dx/d*step/n;y.y+=dy/d*step/n}
  let hit=null;
  for(const e of enemies){if(!e.health.alive||y.hit.has(e))continue;if(Math.hypot(e.x-y.x,e.y-y.y)<Y.hr+e.r){hit=e;break}}
  if(hit){yoyoHit(hit,y);if(out){y.ph='back';break}} // impacta y vuelve
  else if(out&&(y.dist>=Y.range||solidAt(y.x,y.y))){y.ph='back';break}
 }
}
// Ruta de caza: arma una vuelta que sale de Killua, pasa por la mayor cantidad posible de enemigos y vuelve al punto de partida.
const KH={maxPer:4,over:150,edge:12}; // golpes máximos por enemigo · cuánto lo pasa de largo al repetir · margen para darlo por cubierto
const khD=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function khNear(e,a,b,r){const vx=b.x-a.x,vy=b.y-a.y,k=clamp(((e.x-a.x)*vx+(e.y-a.y)*vy)/(vx*vx+vy*vy||1),0,1);return Math.hypot(e.x-a.x-vx*k,e.y-a.y-vy*k)<r}
function buildHunt(){
 const u=CHARS[charId].ult,budget=u.speed*u.dur,live=enemies.filter(xhAlive);if(!live.length)return null;
 const at=(x,y)=>({x:clamp(x,AR.x0+player.r,AR.x1-player.r),y:clamp(y,AR.y0+player.r,AR.y1-player.r)});
 const home={x:player.x,y:player.y},loop=[home,home],left=new Set(live),got=[];let len=0;
 while(left.size){ // suma siempre al enemigo que menos alarga la vuelta
  let be=null,bi=0,bc=1e9;
  for(const e of left){const q=at(e.x,e.y);for(let i=1;i<loop.length;i++){const c=khD(loop[i-1],q)+khD(q,loop[i])-khD(loop[i-1],loop[i]);if(c<bc){bc=c;be=e;bi=i}}}
  if(len+bc>budget)break;
  loop.splice(bi,0,at(be.x,be.y));len+=bc;got.push(be);left.delete(be);
  for(const e of left)for(let i=1;i<loop.length;i++)if(khNear(e,loop[i-1],loop[i],e.r+u.hitR-KH.edge)){left.delete(e);got.push(e);break} // los que quedan de paso
 }
 if(!got.length)return null; // todos demasiado lejos
 const pts=loop.slice(0,-1),lap=pts.slice(1);let cur=pts[pts.length-1];len-=khD(cur,home);
 for(let i=0;i<u.segs*2;i++){ // si sobra recorrido, da otra vuelta cruzándolos desde otro ángulo
  const e=lap[i%lap.length],a=(khD(cur,e)<8?Math.random()*6.283:Math.atan2(e.y-cur.y,e.x-cur.x))+(Math.random()<0.5?-1:1)*(0.25+Math.random()*0.5);
  const q=at(e.x+Math.cos(a)*KH.over,e.y+Math.sin(a)*KH.over),d=khD(cur,q);
  if(len+d+khD(q,home)>budget)break;
  pts.push(q);len+=d;cur=q}
 pts.push(home);return pts;
}
function buildPath(){ // si no hay a quién cazar: camino aleatorio dentro de una región compacta alrededor de Killua; su largo es velocidad x duración
 const hunt=buildHunt();if(hunt)return hunt;
 const u=CHARS[charId].ult,k=Math.sqrt(u.area); // area = fracción del área de pantalla que puede recorrer
 const bx0=Math.max(AR.x0,cam.x)+70,bx1=Math.min(AR.x1,cam.x+W)-70,by0=Math.max(AR.y0,cam.y)+80,by1=Math.min(AR.y1,cam.y+H)-80;
 const w=(bx1-bx0)*k,h=(by1-by0)*k,cx=clamp(player.x,bx0+w/2,bx1-w/2),cy=clamp(player.y,by0+h/2,by1-h/2);
 const x0=cx-w/2,x1=cx+w/2,y0=cy-h/2,y1=cy+h/2,target=u.speed*u.dur;
 const pts=[{x:player.x,y:player.y}];let len=0;
 for(let i=0;i<u.segs&&len<target;i++){
  const prev=pts[pts.length-1];let best=null,bd=-1;
  for(let n=0;n<7;n++){
   const a=Math.random()*6.283,L=u.segMin+Math.random()*(u.segMax-u.segMin),x=clamp(prev.x+Math.cos(a)*L,x0,x1),y=clamp(prev.y+Math.sin(a)*L,y0,y1);
   if(!freeSpot(x,y,player.r)||Math.hypot(x-prev.x,y-prev.y)<70)continue;
   let d=1e9;for(let j=Math.max(0,pts.length-4);j<pts.length;j++)d=Math.min(d,Math.hypot(x-pts[j].x,y-pts[j].y));
   d*=0.6+Math.random()*0.8;if(d>bd){bd=d;best={x,y}}}
  if(!best)continue;
  const seg=Math.hypot(best.x-prev.x,best.y-prev.y);
  if(len+seg>target){const f=(target-len)/seg;best={x:prev.x+(best.x-prev.x)*f,y:prev.y+(best.y-prev.y)*f}} // recorta el último tramo para que dure justo la zona
  pts.push(best);len+=Math.min(seg,target-len);
 }
 return pts;
}
function pathPos(U,s){ // posición [x,y,ángulo] a la distancia s del inicio del camino
 const P=U.path,c=U.cum;let i=1;while(i<P.length-1&&c[i]<s)i++;
 const a=P[i-1],b=P[i],L=c[i]-c[i-1]||1,k=Math.max(0,Math.min(1,(s-c[i-1])/L));
 return[a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k,Math.atan2(b.y-a.y,b.x-a.x)];
}
function startZone(){
 const ki=player.ki,U=ki.ult,u=CHARS[charId].ult;
 U.charge=0;U.ph='zone';U.t=0;U.s=0;U.marks=[];U.q=[];U.fx=[];ki.yo=null;U.sc=0;achKiStart();
 for(const e of enemies){e.kiS=-1e9;e.kiN=0;e.kiH=0;e.kiC=0}
 U.path=buildPath();U.cum=[0];for(let i=1;i<U.path.length;i++)U.cum[i]=U.cum[i-1]+Math.hypot(U.path[i].x-U.path[i-1].x,U.path[i].y-U.path[i-1].y);
 U.len=Math.max(1,U.cum[U.cum.length-1]);
 flashT=0.3;flashLv=-2;shake=Math.max(shake,8);hitStop=Math.max(hitStop,0.05);negT=0.055;
 banner={t:1.5,max:1.5,text:'¡VELOCIDAD RELÁMPAGO!',col:'#b9c8ff'};
 rings.push({x:player.x,y:player.y,t:0,max:0.6,r0:20,r1:520,col:'160,190,255',w:9});
}
function updateZone(rdt){
 const U=player.ki.ult,u=CHARS[charId].ult;U.t+=rdt;
 const target=U.len*Math.min(1,U.t/u.dur),n=Math.max(1,Math.ceil((target-U.s)/10));
 for(let i=1;i<=n;i++){
  const s=U.s+(target-U.s)*i/n,q=pathPos(U,s);player.x=q[0];player.y=q[1];player.ang=q[2];
  for(const e of enemies){
   if(!e.health.alive||U.marks.length>=u.maxMarks)continue;
   if(Math.hypot(e.x-q[0],e.y-q[1])<e.r+u.hitR&&s-e.kiS>=u.gap&&!(e.kiC>=KH.maxPer)){ // cruzó a este enemigo: queda marcado (puede marcarse hasta KH.maxPer veces)
    e.kiS=s;e.kiC=(e.kiC||0)+1;e.kiN=(e.kiN||0)+1;U.marks.push({e,x:q[0],y:q[1],ang:q[2]});
    rings.push({x:e.x,y:e.y,t:0,max:0.25,r0:e.r*0.5,r1:e.r+16,col:'170,200,255',w:3})}
  }
 }
 U.s=target;
 if(U.t>=u.dur){ // el tiempo vuelve a la normalidad: empiezan los golpes diferidos
  U.ph='release';U.q=U.marks;U.nq=Math.max(1,U.q.length);U.marks=[];U.qd=Math.max(0.045,Math.min(0.1,u.total/U.nq));U.qT=0.3;
  pushOut(player);flashT=0.22;flashLv=-2;shake=Math.max(shake,8);
  rings.push({x:player.x,y:player.y,t:0,max:0.45,r0:10,r1:260,col:'220,235,255',w:6});
 }
}
function strikeMark(m){
 const u=CHARS[charId].ult,U=player.ki.ult,e=m.e;
 if(e.kiN>0)e.kiN--;
 if(!e.health.alive)return;
 const d=e.health.damage(u.dmg);if(d>0)achKiHit(e);
 let dx=e.x-m.x,dy=e.y-m.y;if(Math.hypot(dx,dy)<2){dx=Math.cos(m.ang+1.57);dy=Math.sin(m.ang+1.57)}
 if(d>0)addDmg(e.x,e.y,d,'#cfe0ff');
 knock(e,dx,dy,e.bo?18:u.push); // cada golpe empuja
 U.fx.push({x0:m.x,y0:m.y,x1:e.x,y1:e.y,t:0,max:0.22,seed:Math.random()*1e6|0,ang:m.ang,L:e.r+48});U.sc=(U.sc||0)+1;e.kiH=(e.kiH||0)+1;if(U.nq<=20||U.sc%4===0)hitStop=Math.max(hitStop,0.02);if(e.kiH>=2&&dmgNums.length<58)dmgNums.push({x:e.x,y:e.y-e.r-12,n:'×'+e.kiH,t:0.7,color:'#e8f0ff',sz:Math.min(46,22+e.kiH*5)});
 burst(e.x,e.y,'#bcd3ff',6);burst(e.x,e.y,'#fff',2);
 rings.push({x:e.x,y:e.y,t:0,max:0.3,r0:e.r*0.6,r1:e.r+36,col:'170,200,255',w:4});shake=Math.max(shake,4);
}
function updateKillua(rdt){
 const ki=player.ki;if(!ki)return;const U=ki.ult,u=CHARS[charId].ult;
 kiFxTick(rdt,ki);for(let i=U.fx.length-1;i>=0;i--){U.fx[i].t+=rdt;if(U.fx[i].t>=U.fx[i].max)U.fx.splice(i,1)}
 if(U.ph===''&&U.charge>=u.max&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight))startZone(); // ulti: barra llena + Espacio / Q / Shift
 if(U.ph==='zone')updateZone(rdt);
 else{
  updateYoyo(rdt);
  if(U.ph==='release'){U.qT-=rdt;while(U.q.length&&U.qT<=0){strikeMark(U.q.shift());U.qT+=U.qd}if(!U.q.length){U.ph='';if(U.sc>0){flashT=0.4;flashLv=-3;shake=Math.max(shake,10);rings.push({x:player.x,y:player.y,t:0,max:0.5,r0:10,r1:340,col:'225,238,255',w:7})}}}
 }
}
function drawKiUnder(){ // camino, huellas y oscurecimiento de la zona
 const ki=player.ki;if(!ki)return;const U=ki.ult,u=CHARS[charId].ult,t=performance.now();
 if(U.ph==='zone'){
  const a=Math.max(0,Math.min(1,U.t/0.2,(u.dur-U.t)/0.25)),cx=Math.round(cam.x)-90,cy=Math.round(cam.y)-90;
  ctx.fillStyle='rgba(10,18,50,'+0.38*a+')';ctx.fillRect(cx,cy,W+180,H+180);
  const g=ctx.createRadialGradient(player.x,player.y,90,player.x,player.y,520);g.addColorStop(0,'rgba(120,150,255,0)');g.addColorStop(1,'rgba(20,30,110,'+0.4*a+')');ctx.fillStyle=g;ctx.fillRect(cx,cy,W+180,H+180);
 }
 for(const g of ghosts){const k=1-g.t/g.max,al=g.a*k;
  ctx.fillStyle='rgba(120,160,255,'+0.35*al+')';ctx.beginPath();ctx.arc(g.x,g.y,player.r*(0.75+0.3*k),0,7);ctx.fill();
  ctx.strokeStyle='rgba(205,222,255,'+0.7*al+')';ctx.lineWidth=2;ctx.stroke()}
 for(const m of motes){const k=m.t/m.max,al=Math.sin(Math.PI*k)*(0.45+0.4*Math.sin(m.t*8+m.sd));if(al<=0.02)continue;
  ctx.fillStyle='rgba(210,225,255,'+al+')';ctx.fillRect(m.x-m.s/2,m.y-m.s/2,m.s,m.s)}
 if((U.ph==='zone'||U.ph==='release')&&U.path){
  const al=U.ph==='zone'?1:0.25+0.75*(U.q.length/U.nq),P=U.path,s=U.ph==='zone'?U.s:U.len,fl=Math.floor(t/80);
  if(U.ph==='zone'){ // adelanto tenue de lo que queda por recorrer
   ctx.save();ctx.strokeStyle='rgba(190,210,255,.22)';ctx.lineWidth=1.5;ctx.setLineDash([6,8]);ctx.beginPath();
   const q=pathPos(U,s);ctx.moveTo(q[0],q[1]);for(let i=1;i<P.length;i++)if(U.cum[i]>s)ctx.lineTo(P[i].x,P[i].y);ctx.stroke();ctx.restore()}
  for(let i=1;i<P.length;i++){ // tramo recorrido: rayo en zigzag azul/blanco
   if(U.cum[i-1]>=s)break;
   const e=U.cum[i]<=s?P[i]:(()=>{const q=pathPos(U,s);return{x:q[0],y:q[1]}})();
   jag(P[i-1].x,P[i-1].y,e.x,e.y,mkRng(i*131+fl),9,[[12,'70,110,255',0.28],[5,'150,185,255',0.8],[1.8,'255,255,255',1]],al)}
  if(U.ph==='zone')for(let k=1;k<=6;k++){const ss=s-k*38;if(ss<0)break;const q=pathPos(U,ss); // estela de imágenes residuales
   ctx.fillStyle='rgba(170,190,255,'+0.2*(1-k/7)+')';ctx.beginPath();ctx.arc(q[0],q[1],player.r,0,7);ctx.fill()}
  const mk=U.ph==='zone'?U.marks:U.q;ctx.strokeStyle='rgba(225,238,255,.9)';ctx.lineWidth=2; // puntos donde se cruzó a un enemigo
  for(const m of mk){ctx.beginPath();ctx.moveTo(m.x,m.y-6);ctx.lineTo(m.x+6,m.y);ctx.lineTo(m.x,m.y+6);ctx.lineTo(m.x-6,m.y);ctx.closePath();ctx.stroke()}
 }
 for(const k of U.fx){const a=1-k.t/k.max;if(k.ang!==undefined)drawSlash(k,a);jag(k.x0,k.y0,k.x1,k.y1,mkRng(k.seed),Math.min(34,Math.hypot(k.x1-k.x0,k.y1-k.y0)*0.16),[[11,'70,110,255',0.35],[4.5,'160,195,255',0.9],[1.6,'255,255,255',1]],a)}
}
function drawKi(){ // yoyo + hilo, mano y chispas de la zona
 const ki=player.ki,Y=CHARS[charId].yoyo,y=ki.yo,h=kiHand(),t=performance.now();
 if(y){
  if(y.tr&&y.tr.length>1){const P=y.tr.concat([[y.x,y.y]]);ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';ctx.lineJoin='round';
  for(let i=1;i<P.length;i++){const k=i/P.length;ctx.strokeStyle='rgba(110,150,255,'+0.45*k+')';ctx.lineWidth=3+Y.r*1.4*k;ctx.beginPath();ctx.moveTo(P[i-1][0],P[i-1][1]);ctx.lineTo(P[i][0],P[i][1]);ctx.stroke();
   ctx.strokeStyle='rgba(235,244,255,'+0.7*k+')';ctx.lineWidth=1+Y.r*0.4*k;ctx.stroke()}
  ctx.restore()}
  ctx.strokeStyle='rgba(235,242,255,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(h[0],h[1]);ctx.lineTo(y.x,y.y);ctx.stroke();
  {const rr=mkRng(Math.floor(t/55)+5);jag(h[0],h[1],y.x,y.y,rr,5,[[4,'110,150,255',0.3],[1.2,'235,244,255',0.75]],1);
   for(let i=0;i<4;i++){const k=((t/260)+i/4+i*0.13)%1;ctx.fillStyle='rgba(255,255,255,'+(0.5+0.5*Math.sin(t/40+i*2))+')';ctx.beginPath();ctx.arc(h[0]+(y.x-h[0])*k,h[1]+(y.y-h[1])*k,1.8,0,7);ctx.fill()}}
  ctx.save();ctx.shadowColor='rgba(150,180,255,.9)';ctx.shadowBlur=14;
  const g=ctx.createRadialGradient(y.x-3,y.y-3,1,y.x,y.y,Y.r);g.addColorStop(0,'#ffffff');g.addColorStop(0.6,'#cfd9ff');g.addColorStop(1,'#7f93e6');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(y.x,y.y,Y.r,0,7);ctx.fill();ctx.restore();
  ctx.strokeStyle='#3b4fb8';ctx.lineWidth=2;ctx.beginPath();ctx.arc(y.x,y.y,Y.r,0,7);ctx.stroke();
  ctx.lineWidth=2;for(let k=0;k<3;k++){const a=y.spin+k*2.094;ctx.beginPath();ctx.moveTo(y.x,y.y);ctx.lineTo(y.x+Math.cos(a)*(Y.r-2),y.y+Math.sin(a)*(Y.r-2));ctx.stroke()}
 }else{ // yoyo en reposo, colgando de la mano
  ctx.fillStyle='#dfe7ff';ctx.strokeStyle='#3b4fb8';ctx.lineWidth=2;ctx.beginPath();ctx.arc(h[0],h[1],7,0,7);ctx.fill();ctx.stroke()}
 ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(h[0],h[1],2.5,0,7);ctx.fill();
 if(ki.snap>0){const k=ki.snap/0.14,g=ctx.createRadialGradient(h[0],h[1],1,h[0],h[1],28);g.addColorStop(0,'rgba(255,255,255,'+0.9*k+')');g.addColorStop(1,'rgba(150,180,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(h[0],h[1],28,0,7);ctx.fill()}
 if(ki.ult.ph==='zone'||ki.ult.charge>=CHARS[charId].ult.max){ // electricidad alrededor del cuerpo
  const rnd=mkRng(Math.floor(t/70)+3),n=ki.ult.ph==='zone'?5:2;
  for(let i=0;i<n;i++){const a=rnd()*6.283;jag(player.x+Math.cos(a)*(player.r+1),player.y+Math.sin(a)*(player.r+1),player.x+Math.cos(a+0.45)*(player.r+18),player.y+Math.sin(a+0.45)*(player.r+18),rnd,6,[[4,'90,130,255',0.45],[1.4,'235,244,255',1]],1)}}
}
function drawKiOver(){ // enemigos marcados: desaturados, con grietas de luz y un reloj
 const ki=player.ki;if(!ki||(ki.ult.ph!=='zone'&&ki.ult.ph!=='release'))return;
 const t=performance.now()/1000;
 for(const e of enemies){if(!(e.kiN>0)||!visible(e,60))continue;
  ctx.fillStyle='rgba(115,128,165,.55)';ctx.beginPath();ctx.arc(e.x,e.y,e.r,0,7);ctx.fill();
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineJoin='round';ctx.lineCap='round';
  const n=Math.min(6,2+e.kiN);
  for(let i=0;i<n;i++){const a=i*6.283/n+0.6,r1=e.r*(0.7+0.3*((i*37)%10)/10);
   const mx=e.x+Math.cos(a+0.28)*r1*0.5,my=e.y+Math.sin(a+0.28)*r1*0.5,ex=e.x+Math.cos(a-0.1)*r1,ey=e.y+Math.sin(a-0.1)*r1;
   for(const[w,al]of[[4,0.25],[1.4,0.95]]){ctx.strokeStyle='rgba(190,215,255,'+al+')';ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(mx,my);ctx.lineTo(ex,ey);ctx.stroke()}}
  ctx.restore();
  const cx=e.x,cy=e.y-e.r-17;
  ctx.fillStyle='rgba(15,25,70,.88)';ctx.beginPath();ctx.arc(cx,cy,10.5,0,7);ctx.fill();ctx.strokeStyle='rgba(185,210,255,.95)';ctx.lineWidth=1.8;ctx.stroke();
  ctx.lineCap='round';ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(t*5-1.57)*8,cy+Math.sin(t*5-1.57)*8);ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(t*0.4-1.57)*5,cy+Math.sin(t*0.4-1.57)*5);ctx.stroke();ctx.lineCap='butt';
  if(e.kiN>1){ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='bold 13px system-ui';ctx.lineWidth=3;ctx.strokeStyle='rgba(8,14,45,.9)';ctx.strokeText('×'+e.kiN,cx+14,cy+1);ctx.fillStyle='#e8f0ff';ctx.fillText('×'+e.kiN,cx+14,cy+1)}
 }
 ctx.textBaseline='alphabetic';
}
// ---- ORION: succion de almas (cono, multiples objetivos) y AGUJERO NEGRO (ulti) ----
function orWispPos(w){const u=Math.min(1,w.t/w.dur),e=u*u*(3-2*u),dx=player.x-w.sx,dy=player.y-w.sy,L=Math.hypot(dx,dy)||1,pw=Math.sin(u*Math.PI)*w.amp;
 return[w.sx+dx*e-dy/L*pw,w.sy+dy*e+dx/L*pw]}
function orEmitWisp(e,big){const o=player.or;if(o.wisps.length<70)o.wisps.push({big:!!big,sx:e.x,sy:e.y,t:0,dur:big?0.7:0.5,amp:(Math.random()-0.5)*(big?160:100)})}
function updateOrion(dt){
 const o=player.or;if(!o)return;const c=CHARS[charId],D=c.drain,u=c.ult,U=o.ult;
 // humo y almas en vuelo (siguen al jugador mientras se mueve)
 for(let i=o.wisps.length-1;i>=0;i--){const w=o.wisps[i];w.t+=dt;const q=orWispPos(w);
  for(let k=0;k<2&&o.puffs.length<260;k++){const m=0.5+Math.random()*0.3;o.puffs.push({x:q[0]+(Math.random()-0.5)*6,y:q[1]+(Math.random()-0.5)*6,vx:(Math.random()-0.5)*26,vy:-6-Math.random()*22,t:m,max:m,r:4+Math.random()*5,g:Math.random()<0.3,wm:w.big})}
  if(w.t>=w.dur){if(parts.length<120*Q.p)burst(player.x,player.y,'#46e0b8',2);o.wisps.splice(i,1)}}
 for(let i=o.puffs.length-1;i>=0;i--){const q=o.puffs[i];q.t-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=0.96;q.vy*=0.96;if(q.t<=0)o.puffs.splice(i,1)}
 for(const e of enemies)if(e.orD>0)e.orD-=dt;
 if(U.fx>0)U.fx-=dt;
 for(let i=U.rip.length-1;i>=0;i--){U.rip[i]+=dt/0.9;if(U.rip[i]>=1)U.rip.splice(i,1)}
 if(!player.health.alive)return;
 const S=o.sm,k1=!!keys.Digit1,e1=k1&&!S.p1;S.p1=k1; // habilidad 1 (tecla 1): bola de humo
 if(S.cd>0)S.cd-=dt*upCdr();
 if(S.t>0){S.t-=dt;
  if(o.puffs.length<240)for(let n=0;n<2;n++){const a=Math.random()*6.283,d=player.r*(0.2+Math.random()*0.9),m=0.5+Math.random()*0.35;
   o.puffs.push({x:player.x+Math.cos(a)*d,y:player.y+Math.sin(a)*d,vx:(Math.random()-0.5)*40-player.vx*0.15,vy:-8-Math.random()*26-player.vy*0.15,t:m,max:m,r:6+Math.random()*7,g:Math.random()<0.25,wm:false})}
  if(S.t<=0)orEndSmoke()}
 if(e1&&U.ph===''&&S.t<=0&&S.cd<=0)orStartSmoke();
 if(U.ph===''){
  U.sc=Math.max(1,U.sc-dt*6);
  if(U.charge>=u.max&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight)){ // ulti: barra llena + Espacio / Q / Shift
   if(S.t>0)orEndSmoke();U.charge=0;U.ph='on';U.t=0;U.tk=0;player.speed=c.speed*u.slow;player.health.invulnerable=true;shake=Math.max(shake,10);
   rings.push({x:player.x,y:player.y,t:0,max:0.6,r0:20,r1:u.pullR*1.2,col:'255,210,150',w:7});hitStop=Math.max(hitStop,0.08);return}
  if(o.drainOn>0)o.drainOn-=dt;
  if(mouse.down||S.t>0){o.drainOn=0.15;o.cd-=dt*upAtkSpeed(); // en forma de humo ataca solo (sin mantener el clic)
   if(o.cd<=0){o.cd=Math.max(o.cd+1/D.rate,-0.05);o.tn++;let any=false,heal=0;stats.shots++;const near=orNear(D,S);
    for(const e of enemies){
     if(!e.health.alive)continue;
     const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy);if(d>D.range+e.r)continue;
     const tol=Math.asin(Math.min(1,e.r/Math.max(d,e.r)));if(S.t<=0&&Math.abs(angDiff(Math.atan2(dy,dx)-player.ang))>D.cone+tol)continue; // en forma de humo: 360°
     if(rayLen(player.x,player.y,Math.atan2(dy,dx),d)<d-e.r)continue; // los muros cortan la succion
     const dm=e.health.damage(orDmg(e,D,near));
     if(dm>0){any=true;heal+=dm*D.heal;U.charge=Math.min(u.max,U.charge+dm*D.ult);e.orAcc=(e.orAcc||0)+dm;e.orD=0.25;
      if(o.tn%3===0){addDmg(e.x,e.y,e.orAcc,'#7fffd8');e.orAcc=0}
      orEmitWisp(e,false)}
    }
    if(any){stats.hits++;player.health.heal(heal)}}
  }else o.cd=Math.min(o.cd,0);
  return}
 // ---- ulti: agujero negro ----
 U.t+=dt;U.tk-=dt;U.sc=1+(u.scale-1)*Math.min(1,U.t/0.4)*Math.max(0,Math.min(1,(u.dur-U.t)/0.35));
 const R=u.pullR*Math.min(1,0.45+U.t*1.4),core=player.r*U.sc*0.5,doTick=U.tk<=0&&U.t<u.dur-0.001;if(U.tk<=0)U.tk+=u.tick;if(doTick&&U.rip.length<6)U.rip.push(0);
 shake=Math.max(shake,2.5);
 achOrFrame(U);if(o.sp.length<150&&Math.random()<dt*70)o.sp.push({a:Math.random()*6.283,r:R*(0.75+Math.random()*0.25),w:1.6+Math.random()*1.4,s:1.5+Math.random()*2.5});
 for(const e of enemies){
  if(!e.health.alive)continue;
  const dx=player.x-e.x,dy=player.y-e.y,d=Math.hypot(dx,dy);if(d>R+e.r)continue;
  e.orD=0.2;e.kt=0;achOrIn(e);
  if(d>core){const v=u.pull*(0.6+0.4*(1-d/R))*dt,st=Math.min(v,d-core),n=Math.max(1,Math.ceil(st/10));
   for(let i=0;i<n;i++){e.x=clamp(e.x+dx/d*st/n,e.r,WW-e.r);e.y=clamp(e.y+dy/d*st/n,e.r,WH-e.r);pushOut(e)}}
  if(doTick){const dm=e.health.damage(u.dmg);if(dm>0){player.health.heal(dm*u.heal);addDmg(e.x,e.y,dm,'#ffd9a8');burst(e.x,e.y,'#ffb877',2);if(Math.random()<0.7)orEmitWisp(e,true);stats.hits++}}
 }
 for(let i=o.sp.length-1;i>=0;i--){const q=o.sp[i];q.a+=q.w*dt*(1+(1-q.r/R)*2.5);q.r-=dt*R*0.8;if(q.r<core)o.sp.splice(i,1)}
 if(U.t>=u.dur){ // fin: los supervivientes salen despedidos
  for(const e of enemies){if(!e.health.alive)continue;const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy)||1;if(d>R*1.15+e.r)continue;
   e.kvx=dx/d*u.push;e.kvy=dy/d*u.push;e.kt=u.pushT;burst(e.x,e.y,'#ffcf9a',4)}
  U.ph='';U.fx=0.75;U.sc=u.scale;player.speed=c.speed;player.health.invulnerable=mode==='test'&&god;o.sp.length=0;
  shake=Math.max(shake,16);hitStop=Math.max(hitStop,0.06);
  rings.push({x:player.x,y:player.y,t:0,max:0.55,r0:22*u.scale,r1:u.pullR*1.4,col:'255,230,190',w:10});
  rings.push({x:player.x,y:player.y,t:0,max:0.8,r0:22*u.scale,r1:u.pullR*1.8,col:'255,150,70',w:5})}
}
function orStartSmoke(){
 const o=player.or,c=CHARS[charId],S=c.smoke;
 o.sm.t=S.dur;o.sm.cd=S.cd;o.drainOn=0;player.speed=c.speed*S.speed;player.health.invulnerable=true;
 rings.push({x:player.x,y:player.y,t:0,max:0.4,r0:player.r,r1:90,col:'70,224,184',w:6});
 burst(player.x,player.y,'#46e0b8',6);burst(player.x,player.y,'#2a1248',10);shake=Math.max(shake,4);
}
function orEndSmoke(){
 const o=player.or;o.sm.t=0;player.speed=CHARS[charId].speed;player.health.invulnerable=mode==='test'&&god;
 rings.push({x:player.x,y:player.y,t:0,max:0.35,r0:player.r*1.4,r1:70,col:'120,255,220',w:4});
 burst(player.x,player.y,'#46e0b8',5);burst(player.x,player.y,'#2a1248',8);
}
function drawSmokeBall(){ // forma de humo: nube oscura con núcleo verdoso, anillo con el tiempo restante
 const o=player.or,S=CHARS[charId].smoke,t=performance.now()/1000,el=S.dur-o.sm.t,rem=o.sm.t,x=player.x,y=player.y,
  a=Math.min(1,el/0.2,rem/0.3)*(rem<0.8?0.78+0.22*Math.sin(t*30):1),R=player.r*(1.15+0.1*Math.sin(t*6));
 ctx.save();
 ctx.fillStyle='rgba(0,0,0,'+0.2*a+')';ctx.beginPath();ctx.ellipse(x+2,y+R*0.85,R*0.9,R*0.32,0,0,7);ctx.fill();
 const g=ctx.createRadialGradient(x,y,R*0.3,x,y,R*2.1);g.addColorStop(0,'rgba(70,224,184,'+0.28*a+')');g.addColorStop(1,'rgba(70,224,184,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,R*2.1,0,7);ctx.fill();
 for(let i=0;i<9;i++){const an=t*(1.6+i*0.13)+i*0.698,d=R*(0.35+0.25*Math.sin(t*2+i*1.7)),rr=R*(0.55+0.12*Math.sin(t*3+i)),bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d*0.9;
  ctx.fillStyle='rgba('+(i%2?'34,16,60':'20,8,38')+','+0.82*a+')';ctx.beginPath();ctx.arc(bx,by,rr,0,7);ctx.fill();
  ctx.fillStyle='rgba(120,255,225,'+0.12*a+')';ctx.beginPath();ctx.arc(bx-rr*0.25,by-rr*0.25,rr*0.5,0,7);ctx.fill()}
 ctx.fillStyle='rgba(150,255,230,'+0.55*a+')';ctx.beginPath();ctx.arc(x,y,R*0.28,0,7);ctx.fill();
 ctx.strokeStyle='rgba(120,255,220,'+0.45*a+')';ctx.lineWidth=2;ctx.setLineDash([5,7]);ctx.lineDashOffset=-t*40;ctx.beginPath();ctx.arc(x,y,R+6,0,7);ctx.stroke();ctx.setLineDash([]);
 ctx.strokeStyle='rgba(190,255,240,'+0.85*a+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,R+13,-Math.PI/2,-Math.PI/2+6.283185*Math.max(0,rem/S.dur));ctx.stroke(); // tiempo restante
 ctx.restore();
}
function orSmokeState(){const o=player.or,S=CHARS[charId].smoke,on=o.sm.t>0;return{on,rdy:!on&&o.sm.cd<=0&&o.ult.ph==='',frac:on?o.sm.t/S.dur:1-Math.max(0,o.sm.cd)/S.cd,txt:on?o.sm.t.toFixed(1)+'s':o.sm.cd>0?o.sm.cd.toFixed(1)+'s':''}}
function orChip(){ // ficha de la habilidad 1 (teclado)
 if(cfg.touch)return;const q=orSmokeState(),x=14,y=H-62;
 ctx.save();ctx.fillStyle='rgba(10,12,18,.75)';ctx.beginPath();ctx.roundRect(x,y,150,26,8);ctx.fill();
 ctx.fillStyle=q.on?'rgba(70,224,184,.35)':'rgba(70,224,184,.18)';ctx.beginPath();ctx.roundRect(x+1,y+1,148*Math.max(0.06,q.frac),24,7);ctx.fill();
 ctx.strokeStyle=q.on||q.rdy?'#46e0b8':'rgba(255,255,255,.14)';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x,y,150,26,8);ctx.stroke();
 ctx.fillStyle=q.rdy||q.on?'#46e0b8':'#2a2840';ctx.beginPath();ctx.roundRect(x+4,y+4,18,18,5);ctx.fill();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=q.rdy||q.on?'#04251d':'#6b6785';ctx.font='bold 12px system-ui';ctx.fillText('1',x+13,y+14);
 ctx.textAlign='left';ctx.fillStyle=q.rdy||q.on?'#fff':'#6b7285';ctx.fillText('Bola de humo',x+28,y+14);
 ctx.textAlign='right';ctx.fillStyle=q.on?'#bfffee':'#8d94a3';ctx.font='11px system-ui';ctx.fillText(q.txt,x+144,y+14);
 ctx.restore();ctx.textBaseline='alphabetic';
}
function drawOrTouch(){ // botón táctil de la habilidad 1
 const o=player.or;if(!o)return;const B=abPos(0),pr=tj.b1>0,q=orSmokeState();
 ctx.save();ctx.globalAlpha=q.rdy||q.on?1:0.6;ctx.fillStyle='rgba(10,12,18,.72)';ctx.beginPath();ctx.arc(B.x,B.y,B.r,0,7);ctx.fill();
 ctx.strokeStyle=q.rdy||q.on?'#46e0b8':'rgba(255,255,255,.18)';ctx.lineWidth=4;ctx.stroke();
 if(!q.rdy){ctx.strokeStyle='rgba(120,255,220,.9)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(B.x,B.y,B.r-1,-Math.PI/2,-Math.PI/2+6.283185*q.frac);ctx.stroke()}
 if(pr){ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.arc(B.x,B.y,B.r,0,7);ctx.fill()}
 ctx.fillStyle=q.rdy||q.on?'#fff':'#8d94a3';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(q.on||q.rdy?'HUMO':q.txt,B.x,B.y+1);ctx.restore();
}
function drawOrUnder(){
 const o=player.or;if(!o)return;const c=CHARS[charId],D=c.drain,u=c.ult,U=o.ult,px=player.x,py=player.y,t=performance.now()/1000;
 ctx.save();
 if(U.ph==='on'){ // el agujero negro se dibuja en drawOrCosmos
 }else if(o.drainOn>0&&o.sm.t>0){ // bola de humo: succion en 360°
  const al=Math.min(1,o.drainOn/0.15),g=ctx.createRadialGradient(px,py,20,px,py,D.range);g.addColorStop(0,'rgba(70,224,184,'+0.14*al+')');g.addColorStop(1,'rgba(70,224,184,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(px,py,D.range,0,7);ctx.fill();
  ctx.strokeStyle='rgba(120,255,220,'+0.22*al+')';ctx.lineWidth=1.5;ctx.setLineDash([8,10]);ctx.lineDashOffset=-t*30;ctx.beginPath();ctx.arc(px,py,D.range,0,7);ctx.stroke();ctx.setLineDash([]);
 }else if(o.drainOn>0){ // cono de succion
  const a=player.ang,al=Math.min(1,o.drainOn/0.15);
  const g=ctx.createRadialGradient(px,py,20,px,py,D.range);g.addColorStop(0,'rgba(70,224,184,'+0.16*al+')');g.addColorStop(1,'rgba(70,224,184,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(px,py);ctx.arc(px,py,D.range,a-D.cone,a+D.cone);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(120,255,220,'+0.22*al+')';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(px+Math.cos(a-D.cone)*30,py+Math.sin(a-D.cone)*30);ctx.lineTo(px+Math.cos(a-D.cone)*D.range,py+Math.sin(a-D.cone)*D.range);
  ctx.moveTo(px+Math.cos(a+D.cone)*30,py+Math.sin(a+D.cone)*30);ctx.lineTo(px+Math.cos(a+D.cone)*D.range,py+Math.sin(a+D.cone)*D.range);ctx.stroke()}
 // hilos de alma hacia cada victima
 for(const e of enemies){if(!(e.orD>0)||!e.health.alive)continue;const dx=px-e.x,dy=py-e.y,L=Math.hypot(dx,dy)||1,w=Math.sin(t*9+e.x*0.05)*14;
  ctx.strokeStyle='rgba(120,255,220,'+Math.min(0.35,e.orD*1.6)+')';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.quadraticCurveTo((e.x+px)/2-dy/L*w,(e.y+py)/2+dx/L*w,px,py);ctx.stroke()}
 // humo robado
 for(const q of o.puffs){if(q.wm)continue;const f=q.t/q.max,r=q.r*(1.7-f*0.7);
  ctx.fillStyle='rgba(28,12,48,'+0.5*f+')';ctx.beginPath();ctx.arc(q.x,q.y,r,0,7);ctx.fill();
  if(q.g){ctx.fillStyle='rgba(130,255,225,'+0.65*f+')';ctx.beginPath();ctx.arc(q.x,q.y,r*0.38,0,7);ctx.fill()}}
 // almas en vuelo
 for(const w of o.wisps){if(w.big)continue;const q=orWispPos(w),f=1-w.t/w.dur;ctx.fillStyle='rgba(190,255,240,'+(0.35+0.6*f)+')';ctx.beginPath();ctx.arc(q[0],q[1],3.2,0,7);ctx.fill()}
 ctx.restore();
}
function drawOrBody(){
 const U=player.or.ult;
 if(U.ph!=='on'){if(player.or.sm.t>0)drawSmokeBall();else orb(player,1);return}
 if(U.t<0.3){orb(player,1-U.t/0.3)} // se disuelve en la singularidad
}
// ---- AGUJERO NEGRO estilo Gargantua: todo se vuelve espacio; la luz lo es todo ----
const orEase=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
function orBand(hx,hy,r0,th0,th1,wMax,al){ // arco de luz curvada (halo) pegado a la sombra
 const N=44,pts=[],ins=[];
 for(let i=0;i<=N;i++){const th=th0+(th1-th0)*i/N,sn=Math.pow(Math.sin(Math.PI*i/N),0.55),w=wMax*sn;
  ins.push([hx+Math.cos(th)*r0,hy+Math.sin(th)*r0]);pts.push([hx+Math.cos(th)*(r0+w),hy+Math.sin(th)*(r0+w)])}
 const g=ctx.createRadialGradient(hx,hy,r0,hx,hy,r0+wMax);
 g.addColorStop(0,'rgba(255,252,240,'+al+')');g.addColorStop(0.35,'rgba(255,205,150,'+al*0.75+')');g.addColorStop(1,'rgba(255,120,50,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(ins[0][0],ins[0][1]);for(const q of pts)ctx.lineTo(q[0],q[1]);for(let i=N;i>=0;i--)ctx.lineTo(ins[i][0],ins[i][1]);ctx.closePath();ctx.fill();
}
function orFlatBand(hx,hy,L,Hm,al){ // disco visto de canto: lente luminosa con puntas finas
 const N=56,top=[],bot=[];
 for(let i=0;i<=N;i++){const x=-L+2*L*i/N,f=Math.pow(Math.max(0,1-Math.abs(x)/L),1.9),h=Hm*f+0.6;top.push([hx+x,hy-h]);bot.push([hx+x,hy+h*0.85])}
 const g=ctx.createLinearGradient(hx-L,0,hx+L,0);
 g.addColorStop(0,'rgba(255,140,60,0)');g.addColorStop(0.12,'rgba(255,160,90,'+al*0.7+')');g.addColorStop(0.36,'rgba(255,238,215,'+al+')');
 g.addColorStop(0.5,'rgba(255,255,255,'+al+')');g.addColorStop(0.64,'rgba(255,230,200,'+al*0.95+')');g.addColorStop(0.88,'rgba(255,150,80,'+al*0.65+')');g.addColorStop(1,'rgba(255,130,60,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(top[0][0],top[0][1]);for(const q of top)ctx.lineTo(q[0],q[1]);for(let i=N;i>=0;i--)ctx.lineTo(bot[i][0],bot[i][1]);ctx.closePath();ctx.fill();
}
const OR_STARS=Array.from({length:150},(_,i)=>{const a1=Math.sin(i*127.1)*43758.5453,a2=Math.sin(i*311.7)*43758.5453,a3=Math.sin(i*74.7)*43758.5453,fz=a3-Math.floor(a3);return[a1-Math.floor(a1),a2-Math.floor(a2),fz,0.08+fz*0.3]}); // posiciones precalculadas (antes se recalculaban con senos en cada cuadro)
function orStars(hx,hy,Rs,k,t){
 const Wm=W*1.5,Hm2=H*1.5,Rl=Rs*6.5;ctx.save();ctx.lineCap='round';
 for(let i=0;i<Q.st;i++){
  const ST=OR_STARS[i],fx=ST[0],fy=ST[1],fz=ST[2],par=ST[3];
  let x=cam.x+((((fx*Wm-cam.x*par)%Wm)+Wm)%Wm)-W*0.25,y=cam.y+((((fy*Hm2-cam.y*par)%Hm2)+Hm2)%Hm2)-H*0.25;
  const dx=x-hx,dy=y-hy;let r=Math.hypot(dx,dy)||1;if(r<Rs*1.05)continue;
  let ln=0;
  if(r<Rl){const push=Rs*Rs*3.4/r*(1-r/Rl);const r2=r+push;x=hx+dx/r*r2;y=hy+dy/r*r2;ln=Math.min(30,Rs*Rs*6/r/1.6)} // lente gravitacional: se desplazan y se estiran
  const al=(0.3+0.7*fz)*k*(0.65+0.35*Math.sin(t*2.1+i));
  if(ln>2){const tx=-dy/r,ty=dx/r;ctx.strokeStyle='rgba(255,240,225,'+al+')';ctx.lineWidth=1.2+fz;ctx.beginPath();ctx.moveTo(x-tx*ln/2,y-ty*ln/2);ctx.lineTo(x+tx*ln/2,y+ty*ln/2);ctx.stroke()}
  else{ctx.fillStyle='rgba(255,245,235,'+al+')';ctx.fillRect(x,y,1.3+fz*1.3,1.3+fz*1.3)}
 }
 ctx.restore();
}
function drawOrCosmos(){
 const o=player.or;if(!o)return;const U=o.ult,u=CHARS[charId].ult,hx=player.x,hy=player.y,t=performance.now()/1000;
 const X0=cam.x-W,Y0=cam.y-H,CW=W*3,CH=H*3;
 if(U.ph==='on'){
  const T=U.t,out=Math.max(0,Math.min(1,(u.dur-T)/0.5)),k=orEase(T/0.6)*orEase(out*1.3),
   gR=orEase(T/0.9)*(0.25+0.75*orEase(out)+0.0)*(1+0.025*Math.sin(t*3.1)),Rs=64*gR,L=(380+40*Math.sin(t*1.7))*orEase(T/0.7)*orEase(out),
   pulse=Math.max(0,1-((u.tick-U.tk)%u.tick)/0.18)*0.7;
  ctx.save();
  // 1) oscuridad total: solo la luz del agujero negro ilumina lo cercano
  const dk=ctx.createRadialGradient(hx,hy,Rs,hx,hy,u.pullR*2.2);
  dk.addColorStop(0,'rgba(0,0,0,'+0.58*k+')');dk.addColorStop(0.3,'rgba(0,0,2,'+0.78*k+')');dk.addColorStop(0.65,'rgba(0,0,4,'+0.93*k+')');dk.addColorStop(1,'rgba(0,0,4,'+0.97*k+')');
  ctx.fillStyle=dk;ctx.fillRect(X0,Y0,CW,CH);
  // 2) estrellas deformadas por la gravedad
  orStars(hx,hy,Rs,k,t);
  // 3) luz
  ctx.globalCompositeOperation='lighter';
  let g=ctx.createRadialGradient(hx,hy,Rs*0.9,hx,hy,u.pullR*1.15);
  g.addColorStop(0,'rgba(255,175,95,'+(0.34+0.25*pulse)*k+')');g.addColorStop(0.4,'rgba(255,120,50,'+0.1*k+')');g.addColorStop(1,'rgba(255,100,30,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(hx,hy,u.pullR*1.15,0,7);ctx.fill();
  // rayos de luz que giran lentamente
  ctx.lineCap='round';for(let i=0;i<12;i++){const a=t*0.12+i*0.5236+Math.sin(i*5.3)*0.1,r1=Rs*1.6,r2=Rs*(3.4+3.2*((Math.sin(i*9.1)+1)/2))*(1+0.2*pulse);
   const rg=ctx.createLinearGradient(hx+Math.cos(a)*r1,hy+Math.sin(a)*r1,hx+Math.cos(a)*r2,hy+Math.sin(a)*r2);rg.addColorStop(0,'rgba(255,220,170,'+0.16*k+')');rg.addColorStop(1,'rgba(255,160,80,0)');
   ctx.strokeStyle=rg;ctx.lineWidth=1.5+(i%3);ctx.beginPath();ctx.moveTo(hx+Math.cos(a)*r1,hy+Math.sin(a)*r1);ctx.lineTo(hx+Math.cos(a)*r2,hy+Math.sin(a)*r2);ctx.stroke()}
  ctx.lineCap='butt';
  // chispas de materia cayendo en espiral (calidas)
  ctx.lineCap='round';for(const q of o.sp){const R=u.pullR*Math.min(1,0.45+T*1.4),al=Math.min(1,(1-q.r/R)*2+0.25),a2=q.a-0.2;ctx.strokeStyle='rgba(255,215,165,'+al*0.85*k+')';ctx.lineWidth=q.s;ctx.beginPath();ctx.arc(hx,hy,q.r,a2,q.a);ctx.stroke()}
  for(const q of o.puffs){if(!q.wm)continue;const f=q.t/q.max;ctx.fillStyle='rgba(255,190,120,'+0.55*f+')';ctx.beginPath();ctx.arc(q.x,q.y,q.r*(0.5+f*0.5),0,7);ctx.fill()}
  for(const w of o.wisps){if(!w.big)continue;const q=orWispPos(w),f=1-w.t/w.dur;ctx.fillStyle='rgba(255,235,205,'+(0.4+0.6*f)+')';ctx.beginPath();ctx.arc(q[0],q[1],3.4,0,7);ctx.fill()}
  ctx.lineCap='butt';
  // halo curvado detras: arco superior grande, inferior mas fino
  orBand(hx,hy,Rs*1.04,Math.PI*0.84,Math.PI*2.16,Rs*1.45*(1+0.1*pulse),0.3*k); // resplandor: capa ancha y tenue en lugar de shadowBlur (mucho mas barato)
  orBand(hx,hy,Rs*1.04,Math.PI*0.9,Math.PI*2.1,Rs*1.05*(1+0.1*pulse),0.95*k);
  orBand(hx,hy,Rs*1.04,-Math.PI*0.1,Math.PI*1.1,Rs*0.62*(1+0.1*pulse),0.8*k);
  ctx.globalCompositeOperation='source-over';
  // 4) la sombra: negro absoluto con el anillo de fotones
  const sg=ctx.createRadialGradient(hx,hy,Rs*0.7,hx,hy,Rs*1.04);sg.addColorStop(0,'#000');sg.addColorStop(0.85,'#000');sg.addColorStop(1,'rgba(60,24,8,1)');
  ctx.fillStyle=sg;ctx.beginPath();ctx.arc(hx,hy,Rs*1.03,0,7);ctx.fill();
  ctx.globalCompositeOperation='lighter';
  ctx.shadowColor='rgba(255,170,90,.95)';ctx.shadowBlur=(18+8*pulse)*gR;ctx.strokeStyle='rgba(255,236,210,'+Math.min(1,(0.8+0.15*Math.sin(t*5.5)+0.2*pulse)*k)+')';ctx.lineWidth=2.2+0.5*Math.sin(t*4.2)+1.2*pulse;ctx.beginPath();ctx.arc(hx,hy,Rs*1.045,0,7);ctx.stroke();ctx.shadowBlur=0; // anillo de fotones con un leve titileo y un latido en cada pulso
  // 5) banda del disco cruzando por delante
  orFlatBand(hx,hy,L*1.12,Rs*0.62,0.2*k); // resplandor sin shadowBlur
  orFlatBand(hx,hy,L*1.08,Rs*0.38,0.45*k);
  orFlatBand(hx,hy,L,Rs*0.15*(1+0.2*pulse),1*k);
  // destellos que recorren el disco
  for(let i=0;i<5;i++){const ph=(t*0.25+i*0.21)%1,x=hx+(ph*2-1)*L*0.92,f=Math.sin(ph*Math.PI);ctx.fillStyle='rgba(255,200,140,'+0.16*f*k+')';ctx.beginPath();ctx.ellipse(x,hy,18+40*f,4.5,0,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,'+0.7*f*k+')';ctx.beginPath();ctx.ellipse(x,hy,10+26*f,1.6,0,0,7);ctx.fill()} // destello con halo suave
  // ondas de luz sobre el plano del disco (una por cada pulso de succion)
  for(const a of U.rip){const rx=Rs*(1.3+a*5.5);ctx.strokeStyle='rgba(255,200,140,'+(1-a)*0.55*k+')';ctx.lineWidth=2.5*(1-a)+0.6;ctx.beginPath();ctx.ellipse(hx,hy,rx,rx*0.16,0,0,7);ctx.stroke()}
  // destello anamorfico horizontal que cruza todo el encuadre
  const fl=ctx.createLinearGradient(hx-W,0,hx+W,0);fl.addColorStop(0,'rgba(255,170,90,0)');fl.addColorStop(0.5,'rgba(255,225,190,'+(0.55+0.3*pulse)*k+')');fl.addColorStop(1,'rgba(255,170,90,0)');
  ctx.fillStyle=fl;ctx.fillRect(hx-W,hy-1.6,W*2,3.2);
  const fv=ctx.createLinearGradient(0,hy-Rs*2.2,0,hy+Rs*2.2);fv.addColorStop(0,'rgba(255,200,140,0)');fv.addColorStop(0.5,'rgba(255,230,200,'+0.28*k+')');fv.addColorStop(1,'rgba(255,200,140,0)');
  ctx.fillStyle=fv;ctx.fillRect(hx-1,hy-Rs*2.2,2,Rs*4.4);
  { // extras: ondas que se contraen, escombros en espiral, filamentos sobre los enemigos y chorros polares
   const R=u.pullR;ctx.lineCap='round';
   for(let i=0;i<3;i++){const p=(t*0.9+i/3)%1;ctx.strokeStyle='rgba(190,140,255,'+p*0.4*k+')';ctx.lineWidth=1+p*3;ctx.beginPath();ctx.arc(hx,hy,Rs*1.3+(R-Rs*1.3)*(1-p*p),0,7);ctx.stroke()}
   for(let i=0;i<46;i++){const p=(t*(0.45+(i%5)*0.07)+i*0.618)%1,pos=q=>{const r=Rs+(R-Rs)*Math.pow(1-q,1.4),a=i*2.4+q*q*6+t*0.6;return[hx+Math.cos(a)*r,hy+Math.sin(a)*r]};
    ctx.strokeStyle=(i%3?'rgba(255,190,120,':'rgba(180,150,255,')+Math.min(1,p*3)*0.6*k+')';ctx.lineWidth=1+p*1.6;ctx.beginPath();for(let j=6;j>=0;j--)ctx.lineTo(...pos(Math.max(0,p-j*0.005)));ctx.stroke()}
   ctx.setLineDash([16,12]);ctx.lineDashOffset=-t*220;
   for(const e of enemies){if(!e.health.alive)continue;const dx=e.x-hx,dy=e.y-hy,d=Math.hypot(dx,dy);if(d>R+e.r||d<Rs)continue;
    for(const[col,w,c]of[['rgba(150,90,255,',7,0.45],['rgba(255,225,190,',2.5,0.3]]){ctx.strokeStyle=col+(0.45+pulse*0.5)*k+')';ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.quadraticCurveTo(hx+dx*0.5-dy*c,hy+dy*0.5+dx*c,hx,hy);ctx.stroke()}}
   ctx.setLineDash([]);
   for(const d of[-1,1]){const len=Rs*(4.2+0.5*Math.sin(t*11+d)+pulse),g2=ctx.createLinearGradient(hx,hy,hx,hy+d*len);g2.addColorStop(0,'rgba(215,200,255,'+0.85*k+')');g2.addColorStop(1,'rgba(120,80,255,0)');
    ctx.fillStyle=g2;ctx.beginPath();ctx.moveTo(hx-Rs*0.22,hy+d*Rs);ctx.lineTo(hx,hy+d*len);ctx.lineTo(hx+Rs*0.22,hy+d*Rs);ctx.fill()}
   ctx.lineCap='butt';
  }
  // 6) entrada: destello blanco al activarla; singularidad que nace
  if(T<0.35){const f=1-T/0.35;ctx.fillStyle='rgba(255,248,235,'+0.85*f*f+')';ctx.fillRect(X0,Y0,CW,CH);
   const sg2=ctx.createRadialGradient(hx,hy,0,hx,hy,120*f+20);sg2.addColorStop(0,'rgba(255,255,255,'+f+')');sg2.addColorStop(1,'rgba(255,200,120,0)');ctx.fillStyle=sg2;ctx.beginPath();ctx.arc(hx,hy,120*f+20,0,7);ctx.fill()}
  // salida: el agujero se comprime y la luz se acumula antes de estallar
  if(out<1){const f=1-out;const cg=ctx.createRadialGradient(hx,hy,0,hx,hy,60+260*f);cg.addColorStop(0,'rgba(255,255,255,'+0.9*f+')');cg.addColorStop(1,'rgba(255,170,90,0)');ctx.fillStyle=cg;ctx.beginPath();ctx.arc(hx,hy,60+260*f,0,7);ctx.fill()}
  ctx.restore();
 }else if(U.fx>0){ // estallido final: la luz acumulada sale disparada
  const age=1-U.fx/0.75,f=U.fx/0.75;
  ctx.save();ctx.globalCompositeOperation='lighter';
  ctx.fillStyle='rgba(255,246,230,'+0.95*f*f*f+')';ctx.fillRect(X0,Y0,CW,CH);
  const R=60+age*u.pullR*1.9;
  const g=ctx.createRadialGradient(hx,hy,R*0.55,hx,hy,R);g.addColorStop(0,'rgba(255,200,140,0)');g.addColorStop(0.85,'rgba(255,230,190,'+0.7*f+')');g.addColorStop(1,'rgba(255,160,70,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(hx,hy,R,0,7);ctx.fill();
  const fl=ctx.createLinearGradient(hx-W,0,hx+W,0);fl.addColorStop(0,'rgba(255,170,90,0)');fl.addColorStop(0.5,'rgba(255,235,210,'+0.9*f+')');fl.addColorStop(1,'rgba(255,170,90,0)');
  ctx.fillStyle=fl;ctx.fillRect(hx-W,hy-3*f-0.5,W*2,6*f+1);
  const R2=40+Math.max(0,age-0.08)*u.pullR*1.4,f2=f*f; // segunda onda, mas tenue y un poco retrasada
  ctx.strokeStyle='rgba(255,190,120,'+0.5*f2+')';ctx.lineWidth=2+5*f;ctx.beginPath();ctx.arc(hx,hy,R2,0,7);ctx.stroke();
  const fv2=ctx.createLinearGradient(0,hy-170*f-10,0,hy+170*f+10);fv2.addColorStop(0,'rgba(255,200,140,0)');fv2.addColorStop(0.5,'rgba(255,235,205,'+0.45*f2+')');fv2.addColorStop(1,'rgba(255,200,140,0)');
  ctx.fillStyle=fv2;ctx.fillRect(hx-1.5,hy-170*f-10,3,340*f+20); // destello vertical que se apaga
  ctx.restore();
 }
}
function drawOrHud(){
 const u=CHARS[charId].ult,U=player.or.ult;
 orChip();
 if(U.ph!=='on'){drawChargeBar(u,U.charge);return}
 const left=Math.max(0,u.dur-U.t);
 drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>{ctx.fillStyle='#2a3142';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=u.theme.fill;ctx.fillRect(bx,by,bw*left/u.dur,bh)},'ACTIVA · '+left.toFixed(1)+'s','#fff');
}
function drawKiHud(){
 const ki=player.ki,U=ki.ult,u=CHARS[charId].ult;
 if(U.ph==='zone'){const left=Math.max(0,u.dur-U.t);drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>{ctx.fillStyle='#2a3142';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=u.theme.fill;ctx.fillRect(bx,by,bw*left/u.dur,bh)},'EN LA ZONA · '+left.toFixed(1)+'s','#fff')}
 else if(U.ph==='release'){const f=U.q.length/U.nq;drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>{ctx.fillStyle='#2a3142';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=u.theme.hot[1];ctx.fillRect(bx,by,bw*f,bh)},'IMPACTOS · '+U.q.length,'#0a1330')}
 else drawChargeBar(u,U.charge);
}

// ---- MEGAMAZO: dos mazos de hierro (daño en área cercano) y SALTO TITÁN (saltas, eliges dónde caer en 3 s y aplastas) ----
function mzAir(){const z=player&&player.mz;return!!(z&&(z.ult.ph==='up'||z.ult.ph==='aim'||z.ult.ph==='down'))} // en el aire: intocable
function mzLock(){const z=player&&player.mz;return!!(z&&z.ult.ph!=='')} // sin moverse mientras dura la ulti (incluye el aterrizaje)
function mzSlam(w){ // el mazo cae: daña a todos los enemigos cerca del punto de impacto
 const m=CHARS[charId].mace,u=CHARS[charId].ult,z=player.mz;let any=0;
 for(const e of enemies){if(!e.health.alive)continue;
  const dx=e.x-w.ix,dy=e.y-w.iy,d=Math.hypot(dx,dy);if(d>m.R+e.r*0.6)continue;
  const dm=e.health.damage(m.dmg);
  if(dm>0){any++;addDmg(e.x,e.y,dm,'#ffd9a0');burst(e.x,e.y,'#ffb347',3);if(z.ult.ph==='')z.ult.charge=Math.min(u.max,z.ult.charge+m.ult)}
  knock(e,dx||Math.cos(player.ang),dy||Math.sin(player.ang),e.bo?m.push*0.3:m.push)}
 if(any&&stats.hits<stats.shots)stats.hits++;
 rings.push({x:w.ix,y:w.iy,t:0,max:0.32,r0:12,r1:m.R,col:'255,200,120',w:6});
 burst(w.ix,w.iy,'#c9ced9',6);decal('crack',w.ix,w.iy,46,2.4);
 shake=Math.max(shake,any?7:3);if(any)hitStop=Math.max(hitStop,0.03);
}
function mzStartJump(){
 const z=player.mz,U=z.ult;
 U.charge=0;U.ph='up';U.t=0;U.ox=player.x;U.oy=player.y;U.lx=player.x;U.ly=player.y;U.armed=false;
 z.sw[0].t=-1;z.sw[1].t=-1;player.health.invulnerable=true;
 shake=Math.max(shake,8);hitStop=Math.max(hitStop,0.05);
 rings.push({x:player.x,y:player.y,t:0,max:0.4,r0:14,r1:130,col:'255,200,120',w:6});burst(player.x,player.y,'#c9ced9',8);
}
function mzImpact(){ // aterrizaje: daño en área grande, empuje y aturdimiento
 const u=CHARS[charId].ult,U=player.mz.ult;let n=0;achMzB=0;achMzN=0;
 for(const e of enemies){if(!e.health.alive)continue;
  const dx=e.x-U.lx,dy=e.y-U.ly,d=Math.hypot(dx,dy);if(d>u.R+e.r*0.6)continue;
  const dm=e.health.damage(u.dmg);
  if(dm>0){n++;if(e.bo)achMzB=1;else achMzN++;addDmg(e.x,e.y,dm,'#ffc266');burst(e.x,e.y,'#ffb347',5);stats.hits++}
  knock(e,dx,dy,e.bo?u.push*0.25:u.push);if(!e.bo)e.stun=Math.max(e.stun||0,u.stun)}
 if(achMzB&&achMzN>=5)achUnlock('abran');shake=Math.max(shake,26);hitStop=Math.max(hitStop,0.12);chroma=Math.max(chroma,0.5);
 rings.push({x:U.lx,y:U.ly,t:0,max:0.45,r0:20,r1:u.R*1.05,col:'255,210,140',w:12});
 rings.push({x:U.lx,y:U.ly,t:0,max:0.7,r0:20,r1:u.R*1.5,col:'255,140,60',w:6});
 burst(U.lx,U.ly,'#c9ced9',14);burst(U.lx,U.ly,'#ffb347',14);
 decal('crack',U.lx,U.ly,120,5);decal('crack',U.lx,U.ly,80,4);
}
function updateMz(dt){
 const z=player.mz;if(!z||!player.health.alive)return;
 const c=CHARS[charId],m=c.mace,u=c.ult,U=z.ult,D=m.wu+m.sl+m.hold+m.rec;
 // habilidad 1 (tecla 1): FURIA, 5 s de +30% de cadencia
 {const F=c.fury,fu=z.fu,k1=!!keys.Digit1,e1=k1&&!fu.p1;fu.p1=k1;
  if(fu.cd>0)fu.cd-=dt*upCdr();
  if(fu.t>0){fu.t=Math.max(0,fu.t-dt);if(parts.length<120*Q.p&&Math.random()<dt*28)burst(player.x+(Math.random()-0.5)*player.r*1.6,player.y+(Math.random()-0.5)*player.r*1.6,Math.random()<0.5?'#d94cff':'#ff5ec8',1)}
  if(e1&&fu.t<=0&&fu.cd<=0&&U.ph===''){fu.t=F.dur;fu.cd=F.cd;shake=Math.max(shake,5);
   rings.push({x:player.x,y:player.y,t:0,max:0.45,r0:16,r1:110,col:'217,76,255',w:7});rings.push({x:player.x,y:player.y,t:0,max:0.65,r0:16,r1:150,col:'255,94,200',w:4});
   burst(player.x,player.y,'#d94cff',8);burst(player.x,player.y,'#ff5ec8',8)}}
 // animación y golpes de cada mazo
 for(let h=0;h<2;h++){const w=z.sw[h];if(w.t<0)continue;w.t+=dt*upAtkSpeed();
  if(!w.fix&&w.t>=m.wu){ // empieza a caer: se fija el punto de impacto delante del jugador
   w.fix=true;const a=player.ang,sd=h?m.side:-m.side,reach=upMeleeReach(m.reach);let ix=player.x+Math.cos(a)*reach-Math.sin(a)*sd,iy=player.y+Math.sin(a)*reach+Math.cos(a)*sd;
   if(solidAt(ix,iy)){ix=player.x+Math.cos(a)*(player.r+8)-Math.sin(a)*sd*0.6;iy=player.y+Math.sin(a)*(player.r+8)+Math.cos(a)*sd*0.6}
   w.ix=ix;w.iy=iy}
  if(!w.hit&&w.t>=m.wu+m.sl){w.hit=true;mzSlam(w)}
  if(w.t>=D)w.t=-1}
 if(U.ph===''){
  if(U.charge>=u.max&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight)){mzStartJump();return} // ulti: barra llena + Espacio / Q / Shift
  z.cd-=dt*upAtkSpeed();
  if(mouse.down&&z.cd<=0&&z.sw[0].t<0&&z.sw[1].t<0){for(let h=0;h<2;h++)z.sw[h]={t:0,fix:false,hit:false,ix:0,iy:0};z.cd=1/(m.rate*(z.fu.t>0?c.fury.rate:1));stats.shots++} // los dos mazos caen a la vez
  return}
 // ---- SALTO TITÁN ----
 U.t+=dt;
 if(U.ph==='up'){if(U.t>=u.up){U.ph='aim';U.t=0;U.armed=false}}
 else if(U.ph==='aim'){U.lx=U.ox;U.ly=U.oy;if(U.t>=u.air){U.ph='down';U.t=0}} // en el aire sobre el mismo punto: cae donde saltó
 else if(U.ph==='down'){if(U.t>=u.down){player.x=U.lx;player.y=U.ly;pushOut(player);mzImpact();U.ph='land';U.t=0}}
 else if(U.ph==='land'){if(U.t>=u.rec){U.ph='';player.health.invulnerable=mode==='test'&&god}}
}
function mzBall(h){ // posición [x,y,escala] del mazo h según su fase (reposo, alzado, golpe, vuelta)
 const z=player.mz,m=CHARS[charId].mace,P=player,s=h?1:-1,sw=z.sw[h],t=performance.now()/1000;
 const ra=P.ang+s*1.2+Math.sin(t*2.3+h*2.1)*0.1,rd=P.r+17;
 let x=P.x+Math.cos(ra)*rd,y=P.y+Math.sin(ra)*rd,sc=1;
 if(sw.t>=0){
  const wa=P.ang+s*2.3,wd=P.r+36,wx=P.x+Math.cos(wa)*wd,wy=P.y+Math.sin(wa)*wd,k=sw.t,A=m.wu,B=A+m.sl,C=B+m.hold;
  if(k<A){const u=easeOut(k/A);x+=(wx-x)*u;y+=(wy-y)*u;sc=1+0.4*u}
  else if(k<B){const u=(k-A)/m.sl,v=u*u;x=wx+(sw.ix-wx)*v;y=wy+(sw.iy-wy)*v;sc=1.4-0.4*v}
  else if(k<C){x=sw.ix;y=sw.iy}
  else{const u=easeOut(ap((k-C)/m.rec));x=sw.ix+(x-sw.ix)*u;y=sw.iy+(y-sw.iy)*u}}
 return[x,y,sc];
}
function mzChain(x0,y0,x1,y1){
 const dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy),n=Math.max(2,Math.floor(d/8)),a=Math.atan2(dy,dx),ca=Math.cos(a),sa=Math.sin(a);
 ctx.lineCap='round';
 for(let i=1;i<n;i++){const k=i/n,px=x0+dx*k,py=y0+dy*k;
  if(i%2){ctx.strokeStyle='#9097a5';ctx.lineWidth=2.2;ctx.beginPath();ctx.ellipse(px,py,4.6,2.8,a,0,7);ctx.stroke()}
  else{ctx.strokeStyle='#4f5562';ctx.lineWidth=3.2;ctx.beginPath();ctx.moveTo(px-ca*2.4,py-sa*2.4);ctx.lineTo(px+ca*2.4,py+sa*2.4);ctx.stroke()}}
 ctx.lineCap='butt';
}
function mzMace(x,y,sc,spin){ // bola de hierro con púas, como la de la imagen
 const R=15*sc;ctx.save();
 ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(x+3+(sc-1)*10,y+R*0.85+(sc-1)*16,R*0.95,R*0.4,0,0,7);ctx.fill();
 for(let i=0;i<8;i++){const a=spin+i*0.7854,ca=Math.cos(a),sa=Math.sin(a),bx=x+ca*R*0.78,by=y+sa*R*0.78,tx=x+ca*R*1.55,ty=y+sa*R*1.55,px=-sa*R*0.2,py=ca*R*0.2;
  ctx.fillStyle=i%2?'#9aa2b0':'#b8bfcb';ctx.strokeStyle='#1c2029';ctx.lineWidth=1.5;ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(bx+px,by+py);ctx.lineTo(tx,ty);ctx.lineTo(bx-px,by-py);ctx.closePath();ctx.fill();ctx.stroke()}
 const g=ctx.createRadialGradient(x-R*0.35,y-R*0.4,R*0.1,x,y,R);g.addColorStop(0,'#e3e7ee');g.addColorStop(0.45,'#818a99');g.addColorStop(1,'#262b36');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.fill();ctx.strokeStyle='#14171d';ctx.lineWidth=2;ctx.stroke();
 const g2=ctx.createRadialGradient(x-R*0.12,y-R*0.15,1,x,y,R*0.38);g2.addColorStop(0,'#f2f4f8');g2.addColorStop(1,'#6b7280');
 ctx.fillStyle=g2;ctx.beginPath();ctx.arc(x,y,R*0.36,0,7);ctx.fill();ctx.strokeStyle='#1c2029';ctx.lineWidth=1.5;ctx.stroke();
 ctx.restore();
}
function drawMzBody(){
 const z=player.mz,U=z.ult,u=CHARS[charId].ult,P=player;
 if(U.ph==='aim')return; // en el aire, fuera de pantalla: solo se ve la retícula
 if(U.ph==='up'||U.ph==='down'){ // sube / cae: cuerpo desplazado hacia arriba, con su sombra en el suelo
  const up=U.ph==='up',k=ap(U.t/(up?u.up:u.down)),h=up?k*k:(1-k)*(1-k),ox=P.x,oy=P.y,or_=P.r,px=up?ox:U.lx,py=up?oy:U.ly;
  ctx.fillStyle='rgba(0,0,0,'+(0.26*(up?1-k*0.6:0.35+0.65*k))+')';ctx.beginPath();ctx.ellipse(px+2,py+or_*0.78,or_*0.92*(up?1-0.4*k:0.6+0.4*k),or_*0.38,0,0,7);ctx.fill();
  P.x=px;P.y=py-h*440;P.r=or_*(1+0.55*h);orb(P,1);P.x=ox;P.y=oy;P.r=or_;
  return}
 const t=performance.now()/1000,a=P.ang,bl=[mzBall(0),mzBall(1)],fu=z.fu,fon=fu.t>0,fa=fon?(fu.t<1&&Math.sin(t*22)<0?0.55:1):0;
 if(fon){ // aura de furia
  const pl=0.78+0.22*Math.sin(t*9),R=P.r*2.5;ctx.save();ctx.globalAlpha=fa;
  const g=ctx.createRadialGradient(P.x,P.y,P.r*0.6,P.x,P.y,R);g.addColorStop(0,'rgba(255,94,200,'+0.5*pl+')');g.addColorStop(0.55,'rgba(190,70,255,'+0.28*pl+')');g.addColorStop(1,'rgba(150,50,255,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(P.x,P.y,R,0,7);ctx.fill();
  for(let i=0;i<7;i++){const q=t*2.2+i*0.8976,fl=0.6+0.4*Math.sin(t*11+i*2),bx=P.x+Math.cos(q)*P.r*0.95,by=P.y+Math.sin(q)*P.r*0.95,L=P.r*(0.9+0.9*fl);
   ctx.fillStyle=i%2?'rgba(255,94,200,.75)':'rgba(190,80,255,.8)';ctx.beginPath();ctx.moveTo(bx-Math.sin(q)*5,by+Math.cos(q)*5);ctx.quadraticCurveTo(bx+Math.cos(q)*L*0.5-Math.sin(q)*2,by+Math.sin(q)*L*0.5+Math.cos(q)*2,bx+Math.cos(q)*L,by+Math.sin(q)*L);ctx.quadraticCurveTo(bx+Math.cos(q)*L*0.5+Math.sin(q)*2,by+Math.sin(q)*L*0.5-Math.cos(q)*2,bx+Math.sin(q)*5,by-Math.cos(q)*5);ctx.fill()}
  ctx.strokeStyle='rgba(235,110,255,.85)';ctx.lineWidth=3;ctx.setLineDash([10,8]);ctx.lineDashOffset=-t*40;ctx.beginPath();ctx.arc(P.x,P.y,P.r+9,0,7);ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0;ctx.restore()}
 for(let h=0;h<2;h++){const s=h?1:-1;mzChain(P.x+Math.cos(a+s*1.45)*P.r*0.85,P.y+Math.sin(a+s*1.45)*P.r*0.85,bl[h][0],bl[h][1])}
 orb(P,1);
 if(fon){ctx.fillStyle='rgba(217,76,255,'+0.22*fa+')';ctx.beginPath();ctx.arc(P.x,P.y,P.r,0,7);ctx.fill()}
 ctx.strokeStyle='rgba(60,35,10,.75)';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.arc(P.x,P.y,P.r-4,a-0.7,a+0.7);ctx.stroke();ctx.lineCap='butt'; // visera: indica hacia dónde mira
 ctx.save();if(fon){ctx.shadowColor='#e056ff';ctx.shadowBlur=16*fa}
 for(let h=0;h<2;h++){const sw=z.sw[h];mzMace(bl[h][0],bl[h][1],bl[h][2],t*(sw.t>=0?5:1.2)+h*1.7)}
 ctx.restore();
}
function drawMzUnder(){ // retícula de aterrizaje (se dibuja bajo los personajes)
 const z=player.mz;if(!z)return;const U=z.ult,u=CHARS[charId].ult,t=performance.now()/1000;
 if(U.ph!=='aim'&&U.ph!=='down')return;
 const x=U.lx,y=U.ly,R=u.R;ctx.save();
 if(U.ph==='aim'){
  const left=Math.max(0,u.air-U.t),f=left/u.air,hot=left<0.3;
  const g=ctx.createRadialGradient(x,y,R*0.2,x,y,R);g.addColorStop(0,'rgba(255,170,60,.10)');g.addColorStop(1,'rgba(255,110,30,.30)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.fill();
  ctx.strokeStyle=hot?'rgba(255,90,70,.95)':'rgba(255,200,120,.9)';ctx.lineWidth=3;ctx.setLineDash([14,10]);ctx.lineDashOffset=-t*30;ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0;
  ctx.lineWidth=6;ctx.lineCap='round';ctx.strokeStyle=hot?'#ff5a4d':'#ffc266';ctx.beginPath();ctx.arc(x,y,R+10,-Math.PI/2,-Math.PI/2+6.2832*f);ctx.stroke();ctx.lineCap='butt'; // cuenta atrás
  ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,12,0,7);ctx.moveTo(x-22,y);ctx.lineTo(x-8,y);ctx.moveTo(x+8,y);ctx.lineTo(x+22,y);ctx.moveTo(x,y-22);ctx.lineTo(x,y-8);ctx.moveTo(x,y+8);ctx.lineTo(x,y+22);ctx.stroke();
  ctx.strokeStyle='rgba(255,90,70,.9)';ctx.lineWidth=2.5;
  for(const e of enemies){if(!e.health.alive)continue;if(Math.hypot(e.x-x,e.y-y)<R+e.r*0.6){ctx.beginPath();ctx.arc(e.x,e.y,e.r+5,0,7);ctx.stroke()}} // quién caería bajo el golpe
 }else{
  const k=ap(U.t/u.down);
  ctx.fillStyle='rgba(255,90,40,'+(0.12+0.25*k)+')';ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.fill();
  ctx.strokeStyle='rgba(255,90,70,'+(0.5+0.5*k)+')';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,R*(1+0.25*(1-k)),0,7);ctx.stroke();
 }
 ctx.restore();
}
function mzFuryState(){const z=player.mz,F=CHARS[charId].fury,fu=z.fu;
 if(fu.t>0)return{on:true,rdy:false,frac:fu.t/F.dur,txt:fu.t.toFixed(1)+'s'};
 if(fu.cd>0)return{on:false,rdy:false,frac:1-fu.cd/F.cd,txt:Math.ceil(fu.cd)+'s'};
 return{on:false,rdy:true,frac:1,txt:'LISTA'}}
function mzChip(){ // ficha de la habilidad 1 (teclado)
 if(cfg.touch)return;const q=mzFuryState(),x=14,y=H-62;
 ctx.save();ctx.fillStyle='rgba(10,12,18,.75)';ctx.beginPath();ctx.roundRect(x,y,150,26,8);ctx.fill();
 ctx.fillStyle=q.on?'rgba(217,76,255,.4)':'rgba(217,76,255,.18)';ctx.beginPath();ctx.roundRect(x+1,y+1,148*Math.max(0.06,q.frac),24,7);ctx.fill();
 ctx.strokeStyle=q.on||q.rdy?'#e056ff':'rgba(255,255,255,.14)';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x,y,150,26,8);ctx.stroke();
 ctx.fillStyle=q.rdy||q.on?'#e056ff':'#2a2840';ctx.beginPath();ctx.roundRect(x+4,y+4,18,18,5);ctx.fill();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=q.rdy||q.on?'#2a0638':'#6b6785';ctx.font='bold 12px system-ui';ctx.fillText('1',x+13,y+14);
 ctx.textAlign='left';ctx.fillStyle=q.rdy||q.on?'#fff':'#6b7285';ctx.fillText('Furia',x+28,y+14);
 ctx.textAlign='right';ctx.fillStyle=q.on?'#ffc9f1':'#8d94a3';ctx.font='11px system-ui';ctx.fillText(q.txt,x+144,y+14);
 ctx.restore();ctx.textBaseline='alphabetic';
}
function drawMzTouch(){ // botón táctil de la habilidad 1
 const z=player.mz;if(!z)return;const B=abPos(0),pr=tj.b1>0,q=mzFuryState();
 ctx.save();ctx.globalAlpha=q.rdy||q.on?1:0.6;ctx.fillStyle='rgba(10,12,18,.72)';ctx.beginPath();ctx.arc(B.x,B.y,B.r,0,7);ctx.fill();
 ctx.strokeStyle=q.rdy||q.on?'#e056ff':'rgba(255,255,255,.18)';ctx.lineWidth=4;ctx.stroke();
 if(!q.rdy){ctx.strokeStyle='rgba(255,130,235,.9)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(B.x,B.y,B.r-1,-Math.PI/2,-Math.PI/2+6.283185*q.frac);ctx.stroke()}
 if(pr){ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.arc(B.x,B.y,B.r,0,7);ctx.fill()}
 ctx.fillStyle=q.rdy||q.on?'#fff':'#8d94a3';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(q.on||q.rdy?'FURIA':q.txt,B.x,B.y+1);ctx.restore();
}
function drawMzHud(){
 const z=player.mz,U=z.ult,u=CHARS[charId].ult;
 mzChip();
 if(U.ph!=='')drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>{ctx.fillStyle=u.theme.fill;ctx.fillRect(bx,by,bw,bh)},U.ph==='down'?'¡APLASTANDO!':'¡SALTANDO!',u.theme.textFull);
 else drawChargeBar(u,U.charge);
}

// ---- CABALLERITO: Aguijón (tajos cortos y rápidos), Alma (pasiva), habilidades 1/2 y ALMA SÚBITA ----
const NAIL_IMG=new Image();NAIL_IMG.src='assets/img_03.png';
const NAIL_A=Math.atan2(-86,-82),NAIL_PX=76,NAIL_PY=80,NAIL_L=Math.hypot(NAIL_PX,NAIL_PY); // sprite: punta arriba-izquierda, mango abajo-derecha
const abPos=i=>ctl(i?'b2':'b1'); // botones táctiles de habilidad (sobre el de ulti)
function cabLock(){const cb=player&&player.cb;return!!(cb&&(cb.heal.ph==='on'||cb.ult.ph!==''))}
function cabMsg(txt){if(dmgNums.length<55)dmgNums.push({x:player.x,y:player.y-34,n:txt,t:0.9,color:'#cfc4f5'})}
function cabSoul(n){const cb=player.cb;cb.soul=Math.min(100,cb.soul+n);cb.soulPulse=0.35}
function cabCharge(n){const cb=player.cb,u=CHARS[charId].ult;if(cb.ult.ph==='')cb.ult.charge=Math.min(u.max,cb.ult.charge+n)}
function cabEndHeal(){ // termina Concentrar: cura un % de la vida máxima
 const H=CHARS[charId].heal,hp=player.health,before=hp.hp;hp.heal(Math.round(hp.max*H.frac));achCabHeal();const g=Math.round(hp.hp-before);
 if(dmgNums.length<55)dmgNums.push({x:player.x,y:player.y-36,n:'+'+g,t:1.1,color:'#9dffb5',sz:28});
 rings.push({x:player.x,y:player.y,t:0,max:0.5,r0:player.r,r1:120,col:'235,228,255',w:6});rings.push({x:player.x,y:player.y,t:0,max:0.35,r0:player.r,r1:70,col:'190,175,255',w:3});
 burst(player.x,player.y,'#efe9ff',10);burst(player.x,player.y,'#a99be8',6);
}
function cabShriek(){ // ALMA SÚBITA: onda expansiva de vacío
 const u=CHARS[charId].ult,cb=player.cb,Uc=cb.ult;
 Uc.ph='burst';Uc.t=0;Uc.flash=0.45;Uc.x=player.x;Uc.y=player.y;
 for(const e of enemies){
  if(!e.health.alive)continue;
  let dx=e.x-player.x,dy=e.y-player.y;const d=Math.hypot(dx,dy);if(d>u.radius+e.r)continue;
  if(d<2){const a=Math.random()*6.283;dx=Math.cos(a);dy=Math.sin(a)}
  const dm=e.health.damage(u.dmg);if(dm>0)addDmg(e.x,e.y,dm,'#d8ccff');
  knock(e,dx,dy,e.bo?50:u.push*(1-0.35*Math.min(1,d/u.radius))); // más fuerte cuanto más cerca
  burst(e.x,e.y,'#3a2a6a',6);burst(e.x,e.y,'#ffffff',2);
 }
 for(let i=ebullets.length-1;i>=0;i--)if(Math.hypot(ebullets[i].x-player.x,ebullets[i].y-player.y)<u.radius)ebullets.splice(i,1); // el chillido borra las balas enemigas
 shake=Math.max(shake,20);hitStop=Math.max(hitStop,0.06);
 rings.push({x:player.x,y:player.y,t:0,max:0.5,r0:20,r1:u.radius,col:'200,185,255',w:10});
 decal('crack',player.x,player.y,u.radius*0.7,4);
}
function updateCab(rdt){
 const cb=player.cb;if(!cb)return;
 const c=CHARS[charId],N=c.nail,S=c.shade,H=c.heal,U=c.ult,Uc=cb.ult,h=N.arc/2,w=h+0.35;
 if(cb.soulPulse>0)cb.soulPulse-=rdt;if(Uc.flash>0)Uc.flash-=rdt;
 for(let i=cb.trails.length-1;i>=0;i--){const tr=cb.trails[i];if(tr.done&&(tr.f+=rdt)>=tr.max)cb.trails.splice(i,1)}
 for(let i=cb.wisps.length-1;i>=0;i--){if((cb.wisps[i].t+=rdt)>=cb.wisps[i].max)cb.wisps.splice(i,1)}
 const k1=!!keys.Digit1,k2=!!keys.Digit2,e1=k1&&!cb.p1,e2=k2&&!cb.p2;cb.p1=k1;cb.p2=k2; // flanco de subida de las teclas 1 y 2
 const busy=()=>cb.heal.ph==='on'||Uc.ph!=='';
 // ---- habilidad 1: Concentrar (cura) ----
 if(e1&&!busy()){
  if(cb.soul<H.cost)cabMsg('Alma insuficiente');
  else if(player.health.hp>=player.health.max)cabMsg('Vida completa');
  else{cb.soul-=H.cost;cb.heal.ph='on';cb.heal.t=0;cb.st='idle';cb.hit.clear();cabMsg('¡Concentrando!')}
 }
 if(cb.heal.ph==='on'){
  cb.heal.t+=rdt;player.health.invulnerable=false; // completamente vulnerable (anula incluso la invulnerabilidad de la zona de pruebas)
  if(Math.random()<rdt*40&&parts.length<150*Q.p){const a=Math.random()*6.283,d=player.r+50+Math.random()*40,m=0.35;parts.push({x:player.x+Math.cos(a)*d,y:player.y+Math.sin(a)*d,vx:-Math.cos(a)*d*2.6,vy:-Math.sin(a)*d*2.6,t:m,max:m,color:Math.random()<0.5?'#efe9ff':'#a99be8',s:3})}
  if(cb.heal.t>=H.dur){cb.heal.ph='';player.health.invulnerable=mode==='test'&&god;cabEndHeal()}
 }
 // ---- habilidad 2: Sombra ----
 cb.cd2-=rdt*upCdr();
 if(e2&&!busy()&&cb.cd2<=0){
  if(cb.soul<S.cost)cabMsg('Alma insuficiente');
  else{cb.soul-=S.cost;cb.cd2=S.cd;const a=player.ang;stats.shots++;
   cb.shades.push({x:player.x+Math.cos(a)*(player.r+8),y:player.y+Math.sin(a)*(player.r+8),a,dist:0,hit:new Set(),dead:false,f:0,trail:[],cnt:false});
   burst(player.x+Math.cos(a)*(player.r+10),player.y+Math.sin(a)*(player.r+10),'#3a2a6a',6);rings.push({x:player.x,y:player.y,t:0,max:0.25,r0:player.r,r1:player.r+34,col:'150,130,230',w:4});shake=Math.max(shake,3)}
 }
 for(let i=cb.shades.length-1;i>=0;i--){
  const sh=cb.shades[i];
  for(const tp of sh.trail)tp.t+=rdt;while(sh.trail.length&&sh.trail[0].t>0.3)sh.trail.shift();
  if(sh.dead){if((sh.f+=rdt)>=0.2)cb.shades.splice(i,1);continue}
  const step=S.speed*rdt,n=Math.max(1,Math.ceil(step/10));
  for(let j=0;j<n&&!sh.dead;j++){
   sh.x+=Math.cos(sh.a)*step/n;sh.y+=Math.sin(sh.a)*step/n;sh.dist+=step/n;
   if(solidAt(sh.x,sh.y)||sh.dist>=S.range){sh.dead=true;burst(sh.x,sh.y,'#3a2a6a',6);break}
   for(const e of enemies){ // atraviesa: daña una vez a cada enemigo
    if(!e.health.alive||sh.hit.has(e)||Math.hypot(e.x-sh.x,e.y-sh.y)>=S.r+e.r*0.8)continue;
    sh.hit.add(e);const dm=e.health.damage(S.dmg);
    if(dm>0){addDmg(e.x,e.y,dm,'#d8ccff');burst(e.x,e.y,'#3a2a6a',6);burst(e.x,e.y,'#efe9ff',2);knock(e,Math.cos(sh.a),Math.sin(sh.a),S.push);
     rings.push({x:e.x,y:e.y,t:0,max:0.25,r0:e.r*0.5,r1:e.r+26,col:'190,175,255',w:3});
     if(!sh.cnt){sh.cnt=true;stats.hits++}cabCharge(S.ult)}
   }
  }
  sh.trail.push({x:sh.x,y:sh.y,t:0});
 }
 // ---- ulti: ALMA SÚBITA ----
 if(Uc.ph===''&&Uc.charge>=U.max&&!busy()&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight)){
  Uc.charge=0;Uc.ph='charge';Uc.t=0;cb.st='idle';cb.hit.clear();banner={t:1.5,max:1.5,text:'¡ALMA SÚBITA!',col:'#cfc4f5'};
 }
 if(Uc.ph==='charge'){
  Uc.t+=rdt;const p=Uc.t/U.charge;shake=Math.max(shake,2+5*p);
  if(Math.random()<rdt*90&&parts.length<150*Q.p){const a=Math.random()*6.283,d=110+Math.random()*190,m=0.35;parts.push({x:player.x+Math.cos(a)*d,y:player.y+Math.sin(a)*d,vx:-Math.cos(a)*d*2.9,vy:-Math.sin(a)*d*2.9,t:m,max:m,color:Math.random()<0.5?'#7a5cd6':'#efe9ff',s:3})}
  if(Uc.t>=U.charge)cabShriek();
 }else if(Uc.ph==='burst'){Uc.t+=rdt;if(Uc.t>=U.dur){Uc.ph='rec';Uc.t=0}}
 else if(Uc.ph==='rec'){Uc.t+=rdt;if(Uc.t>=0.25){Uc.ph='';Uc.t=0}}
 // ---- aguijón: tajos frontales cortos y rápidos ----
 if(!busy()){
  if(cb.st==='idle'){cb.cc=player.ang;cb.ca+=(cb.k*1.05-cb.ca)*Math.min(1,rdt*14);if(mouse.down){cb.st='windup';cb.t=0}}
  else if(cb.st==='windup'){
   cb.t+=rdt*upAtkSpeed();cb.cc=player.ang;cb.ca+=(cb.k*w-cb.ca)*Math.min(1,rdt*30);
   if(cb.t>=N.windup){stats.shots++;cb.st='strike';cb.t=0;cb.center=player.ang;cb.cc=cb.center;cb.hit.clear();cb.a0=cb.k*w;cb.trails.push(cb.tr={ctr:cb.center,a0:cb.a0,a1:cb.a0,R:player.r+upMeleeReach(N.len),f:0,max:0.2,done:false})}
  }else if(cb.st==='strike'){
   cb.t+=rdt*upAtkSpeed();const p=Math.min(1,cb.t/N.strike),pos=cb.a0-cb.k*2*w*easeOut(p),lo=Math.min(cb.a0,pos),hi=Math.max(cb.a0,pos);cb.ca=pos;cb.tr.a1=pos;
   for(const e of enemies){
    if(cb.hit.has(e)||!e.health.alive)continue;
    const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy);if(d>player.r+upMeleeReach(N.len)+e.r)continue;
    const r=angDiff(Math.atan2(dy,dx)-cb.center),tol=Math.asin(Math.min(1,e.r/Math.max(d,e.r)));
    if(Math.abs(r)<=h+tol&&r>=lo-tol&&r<=hi+tol){
     cb.hit.add(e);e.cutAng=Math.atan2(dy,dx)+1.5708;e.cutAt=performance.now();
     const dm=e.health.damage(N.dmg);
     if(dm>0){
      addDmg(e.x,e.y,dm,'#e6dcff');burst(e.x,e.y,'#cfc4f5',4);burst(e.x,e.y,'#ffffff',1);
      rings.push({x:e.x,y:e.y,t:0,max:0.18,r0:4,r1:e.r+14,col:'225,215,255',w:2});
      knock(e,dx,dy,N.push);cabSoul(N.soul);cabCharge(N.ult); // cada golpe da Alma
      for(let q=0;q<2;q++)cb.wisps.push({x:e.x+(Math.random()-0.5)*14,y:e.y+(Math.random()-0.5)*14,t:0,max:0.25+Math.random()*0.15});
     }
    }
   }
   if(p>=1){if(cb.hit.size)stats.hits++;{const dd=decal('slash',player.x,player.y,cb.tr.R,0.9);dd.R=cb.tr.R;dd.sa=cb.center+cb.a0;dd.sb=cb.center+cb.tr.a1;dd.red=false}cb.st='recovery';cb.t=0;cb.k=-cb.k;cb.tr.done=true}
  }else if(cb.st==='recovery'){cb.t+=rdt*upAtkSpeed();cb.cc+=angDiff(player.ang-cb.cc)*Math.min(1,rdt*12);cb.ca+=(cb.k*1.05-cb.ca)*Math.min(1,rdt*10);if(cb.t>=N.recovery)cb.st='idle'}
 }else{cb.st='idle';cb.cc=player.ang;cb.ca+=(cb.k*1.05-cb.ca)*Math.min(1,rdt*10)}
}
function drawCabTrail(tr){
 if(Math.abs(tr.a1-tr.a0)<0.04)return;
 const a=tr.done?1-tr.f/tr.max:1,A0=tr.ctr+tr.a0,A1=tr.ctr+tr.a1,lo=Math.min(A0,A1),hi=Math.max(A0,A1),R=tr.R,px=player.x,py=player.y;
 ctx.fillStyle='rgba(205,196,245,'+0.22*a+')';ctx.beginPath();ctx.arc(px,py,R,lo,hi);ctx.arc(px,py,R*0.62,hi,lo,true);ctx.closePath();ctx.fill();
 ctx.lineCap='round';
 for(const[wd,c,al]of[[9,'150,130,230',0.28],[4,'215,205,250',0.8],[1.6,'255,255,255',1]]){ctx.strokeStyle='rgba('+c+','+al*a+')';ctx.lineWidth=wd;ctx.beginPath();ctx.arc(px,py,R,lo,hi);ctx.stroke()}
 ctx.lineCap='butt';
}
function drawShade(sh){ // sombra: cuerpo oscuro con halo violeta, ojos blancos y cola de humo
 const S=CHARS[charId].shade,a=sh.dead?1-sh.f/0.2:1;
 for(const tp of sh.trail){const k=1-tp.t/0.3;ctx.fillStyle='rgba(40,24,90,'+0.35*k*a+')';ctx.beginPath();ctx.arc(tp.x,tp.y,S.r*(0.35+0.6*k),0,7);ctx.fill()}
 ctx.save();ctx.translate(sh.x,sh.y);ctx.rotate(sh.a);ctx.globalAlpha=a;
 ctx.shadowColor='rgba(170,150,255,.9)';ctx.shadowBlur=18;
 const g=ctx.createRadialGradient(0,0,2,0,0,S.r*1.2);g.addColorStop(0,'rgba(8,4,20,.97)');g.addColorStop(0.7,'rgba(36,20,84,.9)');g.addColorStop(1,'rgba(110,90,210,.25)');
 ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,S.r*1.25,S.r*0.95,0,0,7);ctx.fill();
 ctx.fillStyle='rgba(20,10,52,.85)';ctx.beginPath(); // cola ondulante
 ctx.moveTo(-S.r*0.8,-S.r*0.6);ctx.quadraticCurveTo(-S.r*2.2,-S.r*0.5+Math.sin(sh.dist*0.05)*5,-S.r*2.9,Math.sin(sh.dist*0.05+1)*6);ctx.quadraticCurveTo(-S.r*2.2,S.r*0.5+Math.sin(sh.dist*0.05+2)*5,-S.r*0.8,S.r*0.6);ctx.closePath();ctx.fill();
 ctx.shadowBlur=10;ctx.fillStyle='#ffffff';
 for(const sd of[-1,1]){ctx.beginPath();ctx.ellipse(S.r*0.35,sd*S.r*0.36,S.r*0.2,S.r*0.34,sd*0.5,0,7);ctx.fill()}
 ctx.restore();
}
function drawCb(){
 const cb=player.cb,N=CHARS[charId].nail;
 for(const tr of cb.trails)drawCabTrail(tr);
 for(const q of cb.wisps){ // volutas de Alma que vuelan hacia el jugador
  const p=q.t/q.max,e=p*p,x=q.x+(player.x-q.x)*e,y=q.y+(player.y-q.y)*e-Math.sin(p*3.14)*14;
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(190,175,255,.45)';ctx.beginPath();ctx.arc(x,y,6,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.95)';ctx.beginPath();ctx.arc(x,y,2.6,0,7);ctx.fill();ctx.restore()}
 for(const sh of cb.shades)drawShade(sh);
 const th=cb.cc+cb.ca,R=player.r+N.len,sc=(R-10)/NAIL_L*(cb.st==='strike'?1.06:cb.st==='idle'?0.88:1);
 const px=player.x+Math.cos(th)*10,py=player.y+Math.sin(th)*10;
 ctx.save();ctx.translate(px,py);ctx.rotate(th-NAIL_A);ctx.scale(sc,sc);
 if(NAIL_IMG.complete&&NAIL_IMG.naturalWidth){if(cb.st==='strike'){ctx.shadowColor='rgba(210,195,255,.95)';ctx.shadowBlur=14}ctx.drawImage(NAIL_IMG,-NAIL_PX,-NAIL_PY)}
 else{ctx.fillStyle='#cfc4e0';ctx.strokeStyle='#14121c';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-NAIL_PX,-NAIL_PY);ctx.lineTo(-10,-30);ctx.lineTo(-30,8);ctx.closePath();ctx.fill();ctx.stroke()}
 ctx.restore();
}
function drawCbUnder(){
 const cb=player.cb;if(!cb)return;const c=CHARS[charId],H=c.heal,U=c.ult,Uc=cb.ult,t=performance.now()/1000;
 if(cb.heal.ph==='on'){
  const p=cb.heal.t/H.dur,gr=player.r+54+5*Math.sin(t*14),g=ctx.createRadialGradient(player.x,player.y,player.r*0.6,player.x,player.y,gr);
  g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(0.5,'rgba(190,175,255,.3)');g.addColorStop(1,'rgba(150,130,230,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(player.x,player.y,gr,0,7);ctx.fill();
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=0;i<10;i++){const ph=(t*1.5+i/10)%1,an=t*4+i*0.628,rad=(1-ph)*(player.r+70)+player.r*0.6;ctx.fillStyle='rgba(235,228,255,'+ph+')';ctx.beginPath();ctx.arc(player.x+Math.cos(an)*rad,player.y+Math.sin(an)*rad,2.5,0,7);ctx.fill()}
  ctx.restore();
  ctx.strokeStyle='#e9e2ff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(player.x,player.y,player.r+11,-Math.PI/2,-Math.PI/2+6.283185*p);ctx.stroke(); // progreso de la cura
  ctx.save();ctx.strokeStyle='rgba(255,70,90,'+(0.45+0.35*Math.sin(t*16))+')';ctx.lineWidth=2.5;ctx.setLineDash([6,5]);ctx.beginPath();ctx.arc(player.x,player.y,player.r+18,0,7);ctx.stroke();ctx.restore(); // aro rojo: vulnerable
 }
 if(Uc.ph==='charge'){
  const p=Uc.t/U.charge,R=U.radius*0.7*smooth(p),g=ctx.createRadialGradient(player.x,player.y,4,player.x,player.y,Math.max(8,R));
  g.addColorStop(0,'rgba(16,6,40,'+0.5*p+')');g.addColorStop(1,'rgba(40,20,100,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(player.x,player.y,Math.max(8,R),0,7);ctx.fill();
  const rr=player.r+(U.radius-player.r)*(1-p)*(1-p);ctx.strokeStyle='rgba(190,170,255,'+0.7*p+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(player.x,player.y,rr,0,7);ctx.stroke();
 }
}
function drawCbOver(){ // onda expansiva del vacío (sobre los enemigos)
 const cb=player.cb;if(!cb||cb.ult.ph!=='burst')return;
 const U=CHARS[charId].ult,q=Math.min(1,cb.ult.t/U.dur),e=easeOut(q),R=U.radius*e,a=1-q,x=cb.ult.x,y=cb.ult.y;
 const g=ctx.createRadialGradient(x,y,R*0.2,x,y,Math.max(R,1));g.addColorStop(0,'rgba(10,4,26,0)');g.addColorStop(0.7,'rgba(20,8,50,'+0.35*a+')');g.addColorStop(1,'rgba(90,60,190,'+0.5*a+')');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.fill();
 ctx.strokeStyle='rgba(30,12,70,'+0.85*a+')';ctx.lineWidth=26*a+4;ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.stroke();
 ctx.strokeStyle='rgba(225,215,255,'+a+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.stroke();
 ctx.strokeStyle='rgba(190,170,255,'+0.6*a+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,U.radius*easeOut(Math.min(1,q*1.3))*0.7,0,7);ctx.stroke();
 const rnd=mkRng(Math.floor(performance.now()/50)+9); // grietas de vacío que salen del centro
 for(let i=0;i<14;i++){const an=i*0.449+rnd()*0.2;jag(x+Math.cos(an)*R*0.15,y+Math.sin(an)*R*0.15,x+Math.cos(an)*R*0.96,y+Math.sin(an)*R*0.96,rnd,18,[[9,'30,10,80',0.5*a],[3,'210,195,255',0.9*a]],1)}
}
function drawCbScreen(){ // viñeta de carga, destello del chillido y viñeta roja mientras se concentra
 const cb=player.cb;if(!cb||!player.health.alive)return;const U=CHARS[charId].ult,Uc=cb.ult,t=performance.now()/1000;
 const sx=W/2+(player.x-cam.x-W/2)*zoomV,sy=H/2+(player.y-cam.y-H/2)*zoomV;
 if(Uc.ph==='charge'){const p=Uc.t/U.charge,g=ctx.createRadialGradient(sx,sy,80,sx,sy,Math.max(W,H)*0.8);g.addColorStop(0,'rgba(20,8,50,0)');g.addColorStop(1,'rgba(20,8,50,'+0.6*p*p+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
 if(Uc.flash>0){const k=Uc.flash/0.45,q=k*k,g=ctx.createRadialGradient(sx,sy,10,sx,sy,Math.max(W,H)*0.8);g.addColorStop(0,'rgba(255,255,255,'+0.75*q+')');g.addColorStop(0.5,'rgba(190,170,255,'+0.4*q+')');g.addColorStop(1,'rgba(40,16,100,'+0.55*q+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
 if(cb.heal.ph==='on'){const g=ctx.createRadialGradient(W/2,H/2,H*0.35,W/2,H/2,H*0.95);g.addColorStop(0,'rgba(180,20,50,0)');g.addColorStop(1,'rgba(180,20,50,'+(0.28+0.12*Math.sin(t*16))+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
}
function drawCbHud(){
 const cb=player.cb,c=CHARS[charId],u=c.ult,Uc=cb.ult,t=performance.now()/1000;
 if(Uc.ph!=='')drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>{ctx.fillStyle=u.theme.fill;ctx.fillRect(bx,by,bw,bh)},'¡CHILLIDO DEL ABISMO!','#fff');
 else drawChargeBar(u,Uc.charge);
 // vasija de Alma
 const cx=66,cy=H-78,r=34,f=cb.soul/100,full=f>=1;
 ctx.save();
 ctx.fillStyle='rgba(10,12,18,.78)';ctx.beginPath();ctx.arc(cx,cy,r+3,0,7);ctx.fill();
 ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.clip();
 ctx.fillStyle='#161325';ctx.fillRect(cx-r,cy-r,2*r,2*r);
 if(f>0){const y0=cy+r-2*r*f,g=ctx.createLinearGradient(0,y0,0,cy+r);g.addColorStop(0,'#f3efff');g.addColorStop(1,'#8f7fe0');ctx.fillStyle=g;
  ctx.beginPath();ctx.moveTo(cx-r,cy+r);for(let x=-r;x<=r;x+=4)ctx.lineTo(cx+x,y0+Math.sin(t*3+x*0.18)*2.2);ctx.lineTo(cx+r,cy+r);ctx.closePath();ctx.fill()}
 ctx.restore();
 ctx.strokeStyle=full?'rgba(235,228,255,'+(0.7+0.3*Math.sin(t*8))+')':cb.soulPulse>0?'#e9e2ff':'#4a4466';ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,r+1,0,7);ctx.stroke();
 if(full){ctx.save();ctx.shadowColor='#cfc4f5';ctx.shadowBlur=14+6*Math.sin(t*8);ctx.strokeStyle='rgba(235,228,255,.6)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,r+4,0,7);ctx.stroke();ctx.restore()}
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 13px system-ui';ctx.lineWidth=3;ctx.strokeStyle='rgba(10,8,24,.85)';const pc=Math.floor(cb.soul)+'%';ctx.strokeText(pc,cx,cy+1);ctx.fillStyle='#fff';ctx.fillText(pc,cx,cy+1);
 ctx.font='bold 10px system-ui';ctx.fillStyle='#a99be8';ctx.fillText('ALMA',cx,cy+r+12);
 if(!cfg.touch){ // fichas de las habilidades 1 y 2
  const busy=cb.heal.ph==='on'||Uc.ph!=='',okH=cb.soul>=c.heal.cost&&player.health.hp<player.health.max&&!busy,okS=cb.soul>=c.shade.cost&&!busy;
  const chip=(x,y,key,lab,cost,ok)=>{ctx.fillStyle='rgba(10,12,18,.75)';ctx.beginPath();ctx.roundRect(x,y,128,26,8);ctx.fill();ctx.strokeStyle=ok?'#cfc4f5':'rgba(255,255,255,.14)';ctx.lineWidth=1.5;ctx.stroke();
   ctx.fillStyle=ok?'#cfc4f5':'#2a2840';ctx.beginPath();ctx.roundRect(x+4,y+4,18,18,5);ctx.fill();ctx.fillStyle=ok?'#100a24':'#6b6785';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.fillText(key,x+13,y+14);
   ctx.textAlign='left';ctx.fillStyle=ok?'#fff':'#6b6785';ctx.font='bold 12px system-ui';ctx.fillText(lab,x+28,y+14);ctx.textAlign='right';ctx.fillStyle=ok?'#a99be8':'#55506e';ctx.font='11px system-ui';ctx.fillText(cost,x+122,y+14)};
  chip(112,H-100,'1','Curar',c.heal.cost,okH);chip(112,H-68,'2','Sombra',c.shade.cost,okS);
 }
 ctx.textBaseline='alphabetic';
}
function drawSwTouch(){
  const s=player.sw;if(!s||charId==='maki')return;const B=abPos(0),pr=tj.b1>0,on=s.wv.n>0;
 ctx.save();ctx.globalAlpha=on?1:0.6;ctx.fillStyle='rgba(10,12,18,.72)';ctx.beginPath();ctx.arc(B.x,B.y,B.r,0,7);ctx.fill();
 ctx.strokeStyle=on?'#ff2a3d':'rgba(255,255,255,.18)';ctx.lineWidth=4;ctx.stroke();
 if(pr){ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.arc(B.x,B.y,B.r,0,7);ctx.fill()}
 ctx.fillStyle=on?'#fff':'#8d94a3';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('TAJO ×'+s.wv.n,B.x,B.y+1);ctx.restore();
}
function drawMakiButton(cx,cy,r,pressed){
 const d=player.mk,c=mkDashC(),ready=d.cd<=0,frac=Math.max(0,Math.min(1,d.cd/c.cd));
 ctx.save();ctx.globalAlpha=ready?1:0.68;ctx.fillStyle='rgba(10,12,18,.78)';ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
 ctx.strokeStyle=ready?'#f27a9b':'rgba(255,255,255,.22)';ctx.lineWidth=3.5;ctx.beginPath();ctx.arc(cx,cy,r-1,-Math.PI/2,-Math.PI/2+6.283185*(1-frac));ctx.stroke();
 if(pressed){ctx.fillStyle='rgba(255,255,255,.24)';ctx.beginPath();ctx.arc(cx,cy,r-3,0,7);ctx.fill()}
 ctx.fillStyle=ready?'#fff':'#9ba1ad';ctx.font='bold '+(r<30?'10':'12')+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(ready?'EMB':d.cd.toFixed(1),cx,cy-2);
 ctx.fillStyle=ready?'#f7a1b5':'#79808e';ctx.font='bold 8px system-ui';ctx.fillText('1',cx,cy+r*0.48);ctx.restore();
}
function drawMakiTouch(){if(!player.mk)return;const B=abPos(0);drawMakiButton(B.x,B.y,B.r,tj.b1>0)}
function drawMakiHud(){if(!player.mk)return;drawMakiButton(W-52,H-134,24,false)}
function drawCbTouch(){ // botones táctiles de habilidad 1 y 2
 const cb=player.cb;if(!cb)return;const c=CHARS[charId],busy=cb.heal.ph==='on'||cb.ult.ph!=='';
 [['CURAR',cb.soul>=c.heal.cost&&player.health.hp<player.health.max&&!busy],['SOMBRA',cb.soul>=c.shade.cost&&!busy]].forEach((d,i)=>{
  const B=abPos(i),pr=tj['b'+(i+1)]>0;
  ctx.save();ctx.globalAlpha=d[1]?1:0.6;ctx.fillStyle='rgba(10,12,18,.72)';ctx.beginPath();ctx.arc(B.x,B.y,B.r,0,7);ctx.fill();
  ctx.strokeStyle=d[1]?'#cfc4f5':'rgba(255,255,255,.18)';ctx.lineWidth=4;ctx.stroke();
  if(pr){ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.arc(B.x,B.y,B.r,0,7);ctx.fill()}
  ctx.fillStyle=d[1]?'#fff':'#8d94a3';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(d[0],B.x,B.y+1);ctx.restore()});
}


