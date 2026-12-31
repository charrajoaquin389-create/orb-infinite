// ---- ULTI: MAREJADA GEMELA ----
function bbWaveX(dir,p){ // posición (en pantalla) del frente de la ola: arranca fuera del borde y se acelera; sale por el otro lado con todo el cuerpo
 const q=p*(0.35+0.65*p),a=-60,z=W+CHARS.barbablanca.ult.thick+60,x=a+(z-a)*q;return dir>0?x:W-x}
function bbStartUlt(){
 const b=player.bb,C=CHARS.barbablanca,u=C.ult,U=b.ult;
 achBbAct++;U.charge=0;U.ph='cast';U.t=0;U.waves=[];U.sp=0;b.st='idle';b.t=0;b.k=0;b.comboT=0;b.ia=0;stats.shots++;
 player.speed=C.speed*u.slow;shake=Math.max(shake,5);
 rings.push({x:player.x,y:player.y,t:0,max:0.6,r0:player.r,r1:150,col:'111,208,255',w:6});rings.push({x:player.x,y:player.y,t:0,max:0.9,r0:player.r,r1:240,col:'233,249,255',w:3});
 sfxBbCast()}
function bbUltUpdate(dt,C){
 const b=player.bb,u=C.ult,U=b.ult;U.t+=dt;
 if(U.ph==='cast'){ // el mar se levanta: tiembla la pantalla y suben gotas alrededor
  const p=Math.min(1,U.t/u.cast);shake=Math.max(shake,1.5+5*p);
  U.sp-=dt;if(U.sp<=0){U.sp=0.09;rings.push({x:player.x,y:player.y,t:0,max:0.5,r0:player.r+8,r1:player.r+70+60*p,col:'111,208,255',w:3});
   for(let i=0;i<3&&parts.length<110*Q.p;i++){const a=Math.random()*6.283,d=player.r+10+Math.random()*50,m=0.5+Math.random()*0.3;parts.push({x:player.x+Math.cos(a)*d,y:player.y+Math.sin(a)*d,vx:Math.cos(a)*30,vy:-70-Math.random()*70,t:m,max:m,color:i%2?'#bfe9ff':'#6fd0ff',s:2.5+Math.random()*2})}}
  if(U.t>=u.cast){
   U.ph='surge';U.t=0;U.hits=0;U.waves=[{dir:1,hit:new Set()},{dir:-1,hit:new Set()}];player.speed=C.speed*0.8;
   shake=Math.max(shake,16);hitStop=Math.max(hitStop,0.07);
   rings.push({x:player.x,y:player.y,t:0,max:0.5,r0:player.r,r1:320,col:'233,249,255',w:10});rings.push({x:player.x,y:player.y,t:0,max:0.8,r0:player.r,r1:460,col:'111,208,255',w:5});
   burst(player.x,player.y,'#e9f9ff',10);burst(player.x,player.y,'#6fd0ff',10);sfxBbWave()}
 }else if(U.ph==='surge'){
  const p=Math.min(1,U.t/u.surge);shake=Math.max(shake,5);
  for(const w of U.waves){
   const fx=bbWaveX(w.dir,p),lo=w.dir>0?fx-u.thick:fx,hi=w.dir>0?fx:fx+u.thick; // el cuerpo de la ola ocupa [lo,hi] en pantalla
   for(const e of enemies){ // daño masivo, 1 vez por ola a cada enemigo que está en pantalla cuando la ola lo alcanza
    if(w.hit.has(e)||!e.health.alive||e.exploded)continue;
    const sx=e.x-cam.x,sy=e.y-cam.y;
    if(sy<-90||sy>H+90||sx<-100||sx>W+100||sx+e.r<lo||sx-e.r>hi)continue;
    w.hit.add(e);const dm=e.health.damage(u.dmg);
    if(dm>0){e.bbU=performance.now();e.bbI=achBbAct;U.hits++;addDmg(e.x,e.y,dm,'#e9f9ff');burst(e.x,e.y,'#6fd0ff',6);burst(e.x,e.y,'#ffffff',3);knock(e,w.dir,0,e.bo?u.knock*0.2:u.knock);if(!e.bo)e.stun=Math.max(e.stun||0,u.stun)}
   }
   for(let i=ebullets.length-1;i>=0;i--){const bl=ebullets[i],sx=bl.x-cam.x,sy=bl.y-cam.y;if(sx>=lo&&sx<=hi&&sy>-90&&sy<H+90){burst(bl.x,bl.y,'#bfe9ff',2);ebullets.splice(i,1)}} // el agua se lleva los disparos enemigos
   if(parts.length<110*Q.p&&Math.random()<dt*70){const m=0.4+Math.random()*0.3;parts.push({x:cam.x+fx,y:cam.y+Math.random()*H,vx:w.dir*(60+Math.random()*140),vy:-60-Math.random()*120,t:m,max:m,color:Math.random()<0.5?'#ffffff':'#8fdcff',s:3+Math.random()*3})} // espuma que salta
  }
  if(U.t>=u.surge){if(U.hits)stats.hits++;U.ph='rec';U.t=0;U.waves=[]}
 }else if(U.t>=u.rec){U.ph='';U.t=0;player.speed=C.speed;b.ia=0}
}
function updateBarbablanca(dt){
 const b=player.bb;if(!b)return;
 const C=CHARS.barbablanca,H0=C.hal,u=C.ult,U=b.ult;
 for(let i=b.trails.length-1;i>=0;i--){const tr=b.trails[i];if(tr.done&&(tr.f+=dt)>=tr.max)b.trails.splice(i,1)}
 if(!player.health.alive)return;
 if(U.ph!==''){bbUltUpdate(dt,C);return}
 player.speed=C.speed*(b.st==='windup'||b.st==='strike'?0.72:1); // pesada: avanza más lento mientras golpea
 if((b.st==='idle'||b.st==='recovery')&&U.charge>=u.max&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight)){bbStartUlt();return} // ulti: barra llena + Espacio / Q / Shift
 dt*=upAtkSpeed();
 if(b.st==='idle'){
  b.ia+=(bbIdleOff(b)-b.ia)*Math.min(1,dt*14);
  if(b.k>0&&(b.comboT-=dt)<=0)b.k=0; // pasó mucho tiempo sin atacar: el combo vuelve al primer tajo
  if(mouse.down)bbBegin(b);
 }else if(b.st==='windup'){
  const c=H0[b.kind];b.t+=dt;b.center=player.ang;if(b.t>=c.windup)bbStrike(b,c);
 }else if(b.st==='strike'){
  const c=H0[b.kind];b.t+=dt;if(b.kind==='slash')bbSlashStrike(b,c);else bbStabStrike(b,c);
 }else{ // recovery: si mantienes el clic, el siguiente golpe del combo sale sin esperar a que termine del todo
  const c=H0[b.kind];b.t+=dt;b.center+=angDiff(player.ang-b.center)*Math.min(1,dt*10);
  if(mouse.down&&b.t>=c.recovery*0.5){b.ia=angDiff(bbPose().a-player.ang);bbBegin(b)}
  else if(b.t>=c.recovery){b.st='idle';b.t=0;b.ia=bbIdleOff(b)}
 }
}

// ---- Dibujo ----
function bbPose(){ // ángulo del arma, desplazamiento a lo largo de su eje, brillo y si está "caliente" (estocada / ulti)
 const b=player.bb,C=CHARS.barbablanca,H0=C.hal,U=b.ult,t=performance.now()/1000;
 let a=player.ang+b.ia,off=0,glow=0.9,hot=false;
 if(U.ph==='cast'){const p=Math.min(1,U.t/C.ult.cast);a=player.ang;off=-26*smooth(p)+Math.sin(t*50)*2*p;glow=1.2+2.2*p;hot=true}
 else if(U.ph==='surge'){a=player.ang;off=60;glow=3.2;hot=true}
 else if(U.ph==='rec'){const q=Math.min(1,U.t/C.ult.rec);a=player.ang;off=60*(1-smooth(q));glow=1+2.2*(1-q)}
 else if(b.st==='windup'){const c=H0[b.kind],p=Math.min(1,b.t/c.windup);
  if(b.kind==='slash'){const h=c.arc/2;a=player.ang+b.wa+(b.rest*(h+0.45)-b.wa)*smooth(p)}
  else{a=player.ang+b.wa*(1-smooth(p));off=-22*smooth(p)}}
 else if(b.st==='strike'){const c=H0[b.kind],p=Math.min(1,b.t/c.strike);
  if(b.kind==='slash'){const h=c.arc/2,a0=b.rest*(h+0.45),pos=a0-b.rest*(c.arc+0.7)*swing(p);a=b.center+pos;glow=1.5}
  else{a=b.center;off=-22+95*easeOut(p);glow=1.6;hot=true}} // la punta llega a player.r*0.78 + 73 + 152 = alcance real de la estocada (player.r + len)
 else if(b.st==='recovery'){const c=H0[b.kind],q=Math.min(1,b.t/c.recovery),tgt=bbIdleOff(b);
  if(b.kind==='slash'){const h=c.arc/2,S=b.center-b.rest*(h+0.25),T=player.ang+tgt;a=S+angDiff(T-S)*smooth(q)}
  else{a=player.ang+tgt*smooth(q);off=73*(1-smooth(q))}}
 else a=player.ang+b.ia+Math.sin(t*2.2)*0.04;
 return{a,off,glow,hot}}
function bbDrawTrail(tr){
 const px=player.x,py=player.y,fade=1-(tr.done?tr.f/tr.max:0);
 if(tr.kind===0){ // tajo: abanico de luz azul-blanca que se desvanece hacia atrás y brilla en el filo
  const span=tr.a1-tr.a0;if(Math.abs(span)<0.03)return;
  const R=tr.R*1.02,r0=player.r*0.9,A0=tr.ctr+tr.a0,N=Math.max(12,Math.ceil(Math.abs(span)*26));
  const gr=ctx.createRadialGradient(px,py,r0,px,py,R);gr.addColorStop(0,'rgba(80,170,255,0)');gr.addColorStop(0.35,'rgba(110,200,255,.18)');gr.addColorStop(0.75,'rgba(170,230,255,.45)');gr.addColorStop(1,'rgba(240,252,255,.9)');
  ctx.save();ctx.fillStyle=gr;
  for(let j=0;j<N;j++){const u=(j+1)/N,sa=A0+span*j/N,sb=A0+span*(j+1)/N,lo=Math.min(sa,sb),hi=Math.max(sa,sb)+0.012;
   ctx.globalAlpha=Math.min(1,fade*Math.pow(u,1.7));ctx.beginPath();ctx.arc(px,py,R,lo,hi);ctx.arc(px,py,r0,hi,lo,true);ctx.closePath();ctx.fill()}
  const la=A0+span,c=Math.cos(la),s=Math.sin(la),lg=ctx.createLinearGradient(px+c*r0,py+s*r0,px+c*R,py+s*R);lg.addColorStop(0,'rgba(120,200,255,0)');lg.addColorStop(1,'rgba(245,253,255,1)');
  ctx.globalCompositeOperation='lighter';ctx.strokeStyle=lg;ctx.lineCap='round';
  for(const[w,m]of[[10,0.3],[3,1]]){ctx.globalAlpha=Math.min(1,fade*m);ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(px+c*r0,py+s*r0);ctx.lineTo(px+c*R,py+s*R);ctx.stroke()}
  ctx.restore();
 }else{ // estocada: estela recta, ancha atrás y afilada en la punta
  const ux=Math.cos(tr.ctr),uy=Math.sin(tr.ctr),nx=-uy,ny=ux,x0=tr.x+ux*player.r*0.6,y0=tr.y+uy*player.r*0.6,L=Math.max(0,tr.L-player.r*0.6),x1=x0+ux*L,y1=y0+uy*L,w=tr.w*0.7;if(L<4)return;
  ctx.save();ctx.globalCompositeOperation='lighter';
  const g=ctx.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba(90,180,255,0)');g.addColorStop(0.6,'rgba(150,220,255,'+0.4*fade+')');g.addColorStop(1,'rgba(245,253,255,'+0.9*fade+')');
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x0+nx*w,y0+ny*w);ctx.lineTo(x0-nx*w,y0-ny*w);ctx.closePath();ctx.fill();
  ctx.lineCap='round';
  for(let i=-2;i<=2;i++){const o=i*w*0.34,ln=L*(0.55+0.45*Math.cos(i*0.9));ctx.strokeStyle='rgba(220,245,255,'+0.55*fade*(1-Math.abs(i)*0.15)+')';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(x1-ux*ln+nx*o,y1-uy*ln+ny*o);ctx.lineTo(x1+nx*o*0.15,y1+ny*o*0.15);ctx.stroke()}
  ctx.strokeStyle='rgba(255,255,255,'+0.95*fade+')';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x0+ux*L*0.3,y0+uy*L*0.3);ctx.lineTo(x1,y1);ctx.stroke();
  ctx.restore();
 }
}
function drawBbSpear(px,py,ang,off,gl,hot){ // naginata pesada: mango azul noche con cuerda blanca, bronces y hoja ancha de acero con olas grabadas
 const t=performance.now()/1000,WL=152,bx=WL-66,tx=WL,ty=-31;
 ctx.save();ctx.translate(px,py);ctx.rotate(ang);ctx.translate(player.r*0.78+off,0);ctx.lineCap='round';ctx.lineJoin='round';
 if(gl>1.2){ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(WL*0.7,-10,4,WL*0.7,-10,WL*0.8);g.addColorStop(0,'rgba(150,225,255,'+Math.min(0.5,0.12*gl)+')');g.addColorStop(1,'rgba(60,170,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(WL*0.7,-10,WL*0.8,0,7);ctx.fill();ctx.restore()}
 // mango
 ctx.strokeStyle='rgba(0,0,0,.45)';ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(-58,1.4);ctx.lineTo(bx+8,1.4);ctx.stroke();
 const sh=ctx.createLinearGradient(0,-4.5,0,4.5);sh.addColorStop(0,'#3f6f96');sh.addColorStop(0.5,'#1d3f5e');sh.addColorStop(1,'#0b1b2c');
 ctx.strokeStyle=sh;ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(-58,0);ctx.lineTo(bx+8,0);ctx.stroke();
 ctx.strokeStyle='rgba(190,225,250,.35)';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-54,-2);ctx.lineTo(bx+4,-2);ctx.stroke();
 ctx.save();ctx.beginPath();ctx.rect(2,-4.3,52,8.6);ctx.clip();ctx.strokeStyle='#e9f3fa';ctx.lineWidth=1.9; // cuerda blanca enrollada en la empuñadura
 for(let x=-2;x<56;x+=4.2){ctx.beginPath();ctx.moveTo(x,-5);ctx.lineTo(x+3,5);ctx.stroke()}ctx.restore();
 const br=ctx.createLinearGradient(0,-5.5,0,5.5);br.addColorStop(0,'#ffe9a8');br.addColorStop(0.5,'#d2a24a');br.addColorStop(1,'#6f4d17');
 const band=(x,w)=>{ctx.fillStyle=br;ctx.strokeStyle='#2e1f08';ctx.lineWidth=1;ctx.beginPath();ctx.rect(x,-5.2,w,10.4);ctx.fill();ctx.stroke()};
 band(1,3.4);band(54,3.4);band(bx-14,3);band(-26,3);
 ctx.fillStyle=br;ctx.strokeStyle='#2e1f08';ctx.lineWidth=1;ctx.beginPath();ctx.arc(-60,0,5.6,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#bfe6ff';ctx.beginPath();ctx.arc(-61.5,-1.5,1.4,0,7);ctx.fill(); // pomo de bronce
 // borla blanca que ondea junto a la hoja
 {const sx=bx-9;ctx.strokeStyle='#cfe3f2';ctx.lineWidth=2.4;for(let i=0;i<3;i++){const sw=Math.sin(t*5+i*1.1)*(3+(hot?4:0)),L=16+i*3.5;ctx.beginPath();ctx.moveTo(sx,3);ctx.quadraticCurveTo(sx-L*0.3+sw,3+L*0.5,sx-L*0.7+sw*1.5,3+L);ctx.stroke()}
  ctx.strokeStyle='#ffffff';ctx.lineWidth=1;for(let i=0;i<3;i++){const sw=Math.sin(t*5+i*1.1)*(3+(hot?4:0)),L=16+i*3.5;ctx.beginPath();ctx.moveTo(sx,3);ctx.quadraticCurveTo(sx-L*0.3+sw,3+L*0.5,sx-L*0.7+sw*1.5,3+L);ctx.stroke()}
  ctx.fillStyle=br;ctx.beginPath();ctx.arc(sx,2.5,2.6,0,7);ctx.fill();ctx.strokeStyle='#2e1f08';ctx.lineWidth=1;ctx.stroke()}
 // hoja: ancha y curva
 const blade=()=>{ctx.beginPath();ctx.moveTo(bx,-8);ctx.bezierCurveTo(bx+20,-15,tx-40,-21,tx,ty);ctx.bezierCurveTo(tx-4,-10,tx-30,12,bx+26,13);ctx.bezierCurveTo(bx+14,15,bx+4,12,bx,9);ctx.closePath()};
 ctx.save();ctx.shadowColor='rgba(120,210,255,'+(0.25+0.3*(hot?1:0)+0.1*gl)+')';ctx.shadowBlur=6+9*gl;blade();ctx.fillStyle='#8fb2cc';ctx.fill();ctx.restore();
 ctx.save();blade();ctx.clip();
 const st=ctx.createLinearGradient(bx,-20,bx,14);st.addColorStop(0,'#43607a');st.addColorStop(0.35,'#a9c4da');st.addColorStop(0.55,'#e9f4fb');st.addColorStop(1,'#8fb2cc');
 ctx.fillStyle=st;ctx.fillRect(bx-4,-36,tx-bx+8,56);
 ctx.strokeStyle='rgba(30,100,165,.6)';ctx.lineWidth=1.3; // olas grabadas en el acero
 for(let k=0;k<3;k++){ctx.beginPath();for(let x=bx+10;x<=tx-14;x+=3){const y=-5-k*4.5-(x-bx)*0.13+Math.sin(x*0.24+k*1.7)*2.1;if(x===bx+10)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.stroke()}
 ctx.strokeStyle='rgba(255,255,255,'+(0.85+0.15*(hot?1:0))+')';ctx.lineWidth=1.8;ctx.beginPath(); // filo brillante
 for(let i=0;i<=22;i++){const u=0.04+0.9*i/22,m=1-u,x=m*m*m*tx+3*m*m*u*(tx-4)+3*m*u*u*(tx-30)+u*u*u*(bx+26),y=m*m*m*ty+3*m*m*u*(-10)+3*m*u*u*12+u*u*u*13;if(i)ctx.lineTo(x,y-0.8);else ctx.moveTo(x,y-0.8)}ctx.stroke();
 const sp=((t*0.7+(hot?0.5:0))%2.2)-0.5,sxp=bx+(tx-bx)*sp,sg=ctx.createLinearGradient(sxp-9,0,sxp+9,0); // destello que recorre la hoja
 sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(0.5,'rgba(255,255,255,'+(0.55+(hot?0.3:0))+')');sg.addColorStop(1,'rgba(255,255,255,0)');
 ctx.save();ctx.translate(sxp,0);ctx.transform(1,0,-0.5,1,0,0);ctx.translate(-sxp,0);ctx.fillStyle=sg;ctx.fillRect(sxp-9,-36,18,56);ctx.restore();
 ctx.restore();
 blade();ctx.strokeStyle='#1c2f42';ctx.lineWidth=1.6;ctx.stroke();
 // collar de bronce y guarda en media luna
 ctx.fillStyle=br;ctx.strokeStyle='#2e1f08';ctx.lineWidth=1.2;ctx.beginPath();ctx.rect(bx-3,-7,10,14);ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.moveTo(bx+7,-11);ctx.quadraticCurveTo(bx+12,0,bx+7,11);ctx.quadraticCurveTo(bx+3,0,bx+7,-11);ctx.fillStyle=br;ctx.fill();ctx.stroke();
 if(hot){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(190,235,255,.7)';ctx.lineWidth=2+gl;ctx.beginPath();ctx.moveTo(bx+14,-8);ctx.bezierCurveTo(bx+34,-14,tx-40,-20,tx,ty);ctx.stroke();ctx.restore()}
 ctx.restore();
}
function drawBb(){
 const b=player.bb;if(!b)return;const U=b.ult;
 for(const tr of b.trails)bbDrawTrail(tr);
 const P=bbPose();
 if(U.ph==='cast'||U.ph==='surge'){const R2=player.r*(U.ph==='cast'?2.2+1.2*Math.min(1,U.t/CHARS.barbablanca.ult.cast):3.6),pl=0.5+0.5*Math.sin(performance.now()/90);ctx.save();ctx.globalCompositeOperation='lighter'; // aura de agua alrededor del cuerpo
  const g=ctx.createRadialGradient(player.x,player.y,player.r*0.6,player.x,player.y,R2);g.addColorStop(0,'rgba(120,210,255,'+(0.26+0.1*pl)+')');g.addColorStop(1,'rgba(60,160,255,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(player.x,player.y,R2,0,7);ctx.fill();ctx.restore()}
 drawBbSpear(player.x,player.y,P.a,P.off,P.glow,P.hot);
}
// Las dos olas: se dibujan en coordenadas del mundo pero pegadas a la pantalla (cubren toda la altura); encima de todo, pero translúcidas
function drawBbWaves(){
 const b=player&&player.bb;if(!b||b.ult.ph!=='surge')return;const U=b.ult,u=CHARS.barbablanca.ult,p=Math.min(1,U.t/u.surge),t=performance.now()/1000;
 for(const w of U.waves){
  const fx=bbWaveX(w.dir,p),th=u.thick,y0=-80,y1=H+80,N=Math.ceil((y1-y0)/14);
  const edge=y=>10*Math.sin(y/37+t*7)+6*Math.sin(y/15-t*11)+14*Math.sin(y/130+t*2); // frente ondulado
  ctx.save();ctx.translate(cam.x+fx,cam.y);ctx.scale(w.dir,1); // local: el frente en x=0 y el cuerpo hacia -x (si viene de la derecha se espeja)
  const g=ctx.createLinearGradient(-th,0,26,0);g.addColorStop(0,'rgba(8,60,110,0)');g.addColorStop(0.35,'rgba(10,84,150,.5)');g.addColorStop(0.8,'rgba(34,150,215,.68)');g.addColorStop(1,'rgba(150,225,255,.84)');
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-th,y0);for(let i=0;i<=N;i++){const y=y0+i*14;ctx.lineTo(edge(y),y)}ctx.lineTo(-th,y1);ctx.closePath();ctx.fill();
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(120,200,255,.16)';ctx.lineCap='round'; // corrientes dentro del agua
  for(let i=0;i<16;i++){const y=y0+((i*97+t*60*(1+i%3))%(y1-y0)),len=120+(i*53)%200,x=-30-((i*71)%260);ctx.lineWidth=2+i%3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-len,y);ctx.stroke()}
  ctx.restore();
  ctx.lineJoin='round';ctx.strokeStyle='rgba(190,235,255,.55)';ctx.lineWidth=34;ctx.beginPath();for(let i=0;i<=N;i++){const y=y0+i*14;if(i)ctx.lineTo(edge(y)-16,y);else ctx.moveTo(edge(y)-16,y)}ctx.stroke(); // labio de la ola
  ctx.strokeStyle='rgba(255,255,255,.93)';ctx.lineWidth=14;ctx.beginPath();for(let i=0;i<=N;i++){const y=y0+i*14;if(i)ctx.lineTo(edge(y)+2,y);else ctx.moveTo(edge(y)+2,y)}ctx.stroke(); // cresta de espuma
  ctx.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<=N;i++){const y=y0+i*14,r=4+4*Math.abs(Math.sin(i*7.3+t*4)),x=edge(y)-8-14*Math.abs(Math.sin(i*3.1+t*3));ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()} // burbujas de espuma
  ctx.restore();
 }
}
function drawBbScreen(){ // en pantalla: el mar se levanta en los bordes al cargar, y un velo azul mientras pasan las olas
 const b=player&&player.bb;if(!b||!player.health.alive)return;const U=b.ult,u=CHARS.barbablanca.ult;if(U.ph==='')return;
 const t=performance.now()/1000;ctx.save();
 if(U.ph==='cast'){const p=Math.min(1,U.t/u.cast),wd=40+170*p*p;
  ctx.fillStyle='rgba(8,60,120,'+0.14*p+')';ctx.fillRect(0,0,W,H);
  for(const dir of[1,-1]){const x0=dir>0?0:W,g=ctx.createLinearGradient(x0,0,x0+dir*wd,0);g.addColorStop(0,'rgba(10,90,160,'+(0.55*p+0.1)+')');g.addColorStop(1,'rgba(10,90,160,0)');
   ctx.fillStyle=g;ctx.fillRect(dir>0?0:W-wd,0,wd,H);
   ctx.strokeStyle='rgba(235,250,255,'+0.6*p+')';ctx.lineWidth=5;ctx.lineJoin='round';ctx.beginPath();
   for(let y=0;y<=H;y+=10){const x=x0+dir*(wd*0.55+Math.sin(y/26+t*9)*wd*0.1);if(y)ctx.lineTo(x,y);else ctx.moveTo(x,y)}ctx.stroke()}
 }else if(U.ph==='surge'){const p=Math.min(1,U.t/u.surge);
  ctx.fillStyle='rgba(8,70,130,'+0.2*Math.sin(Math.PI*p)+')';ctx.fillRect(0,0,W,H);
  if(U.t<0.15){ctx.fillStyle='rgba(235,250,255,'+0.4*(1-U.t/0.15)+')';ctx.fillRect(0,0,W,H)}}
 ctx.restore()}
function drawBbHud(){
 const b=player.bb,C=CHARS.barbablanca,u=C.ult,U=b.ult,cx=W/2,cy=H-80;
 ctx.save(); // combo: tajo · tajo · estocada (el siguiente golpe brilla)
 for(let i=0;i<3;i++){const x=cx+(i-1)*24,next=i===b.k&&U.ph==='',done=i<b.k;
  ctx.globalAlpha=next?1:done?0.75:0.4;ctx.fillStyle=next?'#e9f9ff':done?'#6fd0ff':'#3b4a5e';ctx.strokeStyle=next?'#6fd0ff':'rgba(255,255,255,.18)';ctx.lineWidth=1.5;
  ctx.beginPath();if(i<2)ctx.arc(x,cy,next?6:4.5,0,7);else{const r=next?8:6;ctx.moveTo(x,cy-r);ctx.lineTo(x+r*0.7,cy);ctx.lineTo(x,cy+r);ctx.lineTo(x-r*0.7,cy);ctx.closePath()}
  ctx.fill();ctx.stroke()}
 ctx.restore();
 if(U.ph===''){drawChargeBar(u,U.charge);return}
 const total=u.cast+u.surge+u.rec,el=U.ph==='cast'?U.t:U.ph==='surge'?u.cast+U.t:u.cast+u.surge+U.t,left=Math.max(0,1-el/total);
 drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>{ctx.fillStyle='#2a3142';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=u.theme.fill;ctx.fillRect(bx,by,bw*left,bh)},U.ph==='cast'?'EL MAR SE LEVANTA…':'¡MAREJADA!','#fff');
}
function beardOrb(e,alpha){ // cuerpo: viejo capitán de mar visto desde arriba: abrigo azul marino, sombrero con ribete dorado, rostro y una gran barba blanca hacia donde mira
 const x=e.x,y=e.y,r=e.r,f=e.ang||0,t=performance.now()/1000,U=player.bb?player.bb.ult:null,on=!!U&&(U.ph==='cast'||U.ph==='surge');
 ctx.globalAlpha=alpha;
 ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.ellipse(x+2,y+r*0.78,r*0.92,r*0.38,0,0,7);ctx.fill();
 if(on){const g0=ctx.createRadialGradient(x,y,r*0.6,x,y,r*2.4);g0.addColorStop(0,'rgba(111,208,255,.35)');g0.addColorStop(1,'rgba(111,208,255,0)');ctx.fillStyle=g0;ctx.beginPath();ctx.arc(x,y,r*2.4,0,7);ctx.fill()}
 ctx.strokeStyle=shade(e.color,0.35,0.6);ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,r+5,0,7);ctx.stroke();
 ctx.save();ctx.translate(x,y);ctx.rotate(f);
 const g=ctx.createRadialGradient(-r*0.3,-r*0.35,r*0.1,0,0,r);g.addColorStop(0,'#3d6f9e');g.addColorStop(0.6,'#1e4468');g.addColorStop(1,'#0e2338');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();ctx.strokeStyle=on?'#e9f9ff':'#bfe0f5';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r-0.8,0,7);ctx.stroke();
 ctx.fillStyle='#0b1a2b';ctx.beginPath();ctx.ellipse(-r*0.22,0,r*0.46,r*0.8,0,0,7);ctx.fill();ctx.strokeStyle='#d9b45a';ctx.lineWidth=1.6;ctx.stroke(); // sombrero (visto desde arriba)
 ctx.fillStyle='#f1cfa8';ctx.beginPath();ctx.ellipse(r*0.12,0,r*0.36,r*0.44,0,0,7);ctx.fill(); // rostro
 const sw=Math.sin(t*2)*r*0.025,bg=ctx.createRadialGradient(r*0.7,0,r*0.05,r*0.7,0,r*0.5);bg.addColorStop(0,'#ffffff');bg.addColorStop(1,'#c9ddee'); // barba: una nube de bucles blancos delante de la cara
 ctx.fillStyle=bg;ctx.strokeStyle='rgba(120,150,180,.55)';ctx.lineWidth=1;
 for(const a of[-1.05,-0.52,0,0.52,1.05]){ctx.beginPath();ctx.arc(r*0.46+Math.cos(a)*r*0.34,Math.sin(a)*r*0.34,r*0.21,0,7);ctx.fill();ctx.stroke()}
 ctx.beginPath();ctx.arc(r*0.78+sw,0,r*0.27,0,7);ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.arc(r*0.56,0,r*0.3,0,7);ctx.fill(); // tapa los trazos interiores
 ctx.fillStyle='#14202e';for(const s of[-1,1]){ctx.beginPath();ctx.arc(r*0.24,s*r*0.16,r*0.065,0,7);ctx.fill()} // ojos (encima de todo para que se vean)
 ctx.strokeStyle='#f4f8fc';ctx.lineWidth=r*0.1;ctx.lineCap='round';for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(r*0.1,s*r*0.31);ctx.lineTo(r*0.33,s*r*0.2);ctx.stroke()} // cejas pobladas
 ctx.fillStyle='#ffffff';ctx.beginPath();ctx.ellipse(r*0.5,0,r*0.15,r*0.07,0,0,7);ctx.fill(); // bigote
 ctx.restore();
 const hf=e.health&&e.health.hitAt?1-(performance.now()-e.health.hitAt)/110:0;
 if(hf>0){ctx.fillStyle='rgba(255,255,255,'+0.75*hf+')';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
 ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.8)';
 ctx.strokeText(Math.ceil(e.health.hp),x,y+r+14);ctx.fillStyle='#fff';ctx.fillText(Math.ceil(e.health.hp),x,y+r+14);
 ctx.globalAlpha=1;
}

// ======================================================================
// ---- UNDYNE: LANZA ACUÁTICA (perfora y gana velocidad contra el mismo objetivo) y ulti DETERMINACIÓN ABSOLUTA · JUICIO DE LAS LANZAS ----
// Ataque básico: una lanza azul en línea recta (daño 10–12). Atraviesa al primer enemigo y puede golpear a otros detrás (spear.pierce = enemigos extra que atraviesa).
//   Pasiva: si aciertas varias veces seguidas al MISMO enemigo, la siguiente lanza vuela más rápido (spear.ramp). Cambiar de objetivo o pasar ramp.grace s sin acertar lo reinicia.
// Ulti · fase 1 DETERMINACIÓN ABSOLUTA (ult.cast s): clava la lanza en el suelo, aparece un círculo verde y los enemigos cercanos reciben una marca. Undyne no se mueve.
// Ulti · fase 2 JUICIO DE LAS LANZAS (ult.dur s): aparecen lanzas que persiguen a cada marcado con información VIEJA (entre lagMin y lagMax s atrás): no apuntan a donde está ahora, sino a donde estaría si hubiera seguido igual desde entonces:
//   si el enemigo cambia de dirección, la lanza apunta al lugar equivocado y falla. Undyne se mueve más despacio y no ataca (su lanza está clavada).
const UN_TAU=Math.PI*2;
const unTurn=(a,b,m)=>a+clamp(Math.atan2(Math.sin(b-a),Math.cos(b-a)),-m,m); // gira el ángulo a hacia b como mucho m radianes

function sfxUnThrow(){if(!sfxOk('unthr',60))return;sfxHiss('bandpass',1100,3400,0.14,0.16,1.4);sfxTone(480,900,0.12,0.12,'triangle')} // lanzamiento: silbido de agua
function sfxUnHit(){if(!sfxOk('unhit',45))return;sfxTone(340,150,0.14,0.16,'triangle');sfxHiss('highpass',2600,1200,0.1,0.1,0.8)} // impacto
function sfxUnPlant(){if(!sfxOk('unplant',300))return;sfxTone(150,45,0.5,0.28,'sine');sfxHiss('lowpass',1800,200,0.45,0.2,0.8);sfxTone(900,300,0.25,0.1,'square',0.02)} // la lanza se clava
function sfxUnSpear(){if(!sfxOk('unsp',55))return;sfxTone(620,1250,0.09,0.07,'sine')} // aparece una lanza del Juicio

// ---- UNDYNE · EFECTOS (solo visual: no cambia daño, tiempos ni alcances) ----
// Los brillos son imágenes pre-dibujadas (mucho más baratas que crear un degradado por cuadro). Sobre suelos claros el brillo solo no se ve: por eso cada forma lleva además un contorno oscuro.
const UN_SEA={rgb:'50,190,255',glow:'40,170,255',edge:'#04263f',mid:'#1496e6',light:'#8fe6ff'}; // lanzas de agua
const UN_JDG={rgb:'70,255,160',glow:'30,235,140',edge:'#032a1c',mid:'#10b76a',light:'#a4ffce'}; // lanzas del Juicio
const UN_RED={rgb:'255,80,95',glow:'255,50,70',edge:'#3a0410',mid:'#e0283f',light:'#ffb3bb'}; // Determinación
const unSprites={};
function unGlow(x,y,r,rgb,a){
 if(a<=0||r<=0)return;let c=unSprites[rgb];
 if(!c){c=unSprites[rgb]=document.createElement('canvas');c.width=c.height=64;const g2=c.getContext('2d'),g=g2.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'rgba('+rgb+',1)');g.addColorStop(0.35,'rgba('+rgb+',.45)');g.addColorStop(1,'rgba('+rgb+',0)');g2.fillStyle=g;g2.fillRect(0,0,64,64)}
 const g0=ctx.globalAlpha;ctx.globalAlpha=g0*Math.min(1,a);ctx.drawImage(c,x-r,y-r,r*2,r*2);ctx.globalAlpha=g0}
function unFx(k,x,y,o){const un=player.un;if(!un)return;const L=un.fx||(un.fx=[]);if(L.length>=70)L.shift();L.push(Object.assign({k,x,y,t:0,max:0.3,r:30,a:0,pal:UN_SEA,s:Math.random()*100},o))}
const unRnd=(s,i)=>{const v=Math.sin(s*12.9898+i*78.233)*43758.5453;return v-Math.floor(v)}; // azar fijo por efecto (no titila entre cuadros)
function unFxTick(dt){const L=player.un.fx;if(!L)return;for(let i=L.length-1;i>=0;i--){L[i].t+=dt;if(L[i].t>=L[i].max)L.splice(i,1)}}
function unStar(x,y,R,a,n,col){ // destello de puntas afiladas
 ctx.fillStyle=col;ctx.beginPath();
 for(let i=0;i<n*2;i++){const q=a+i*Math.PI/n,r=i%2?R*0.16:R*(i%4?0.6:1);ctx[i?'lineTo':'moveTo'](x+Math.cos(q)*r,y+Math.sin(q)*r)}
 ctx.closePath();ctx.fill()}
function unDrawFx(ground){ // ground: grietas y charcos (debajo de todo) · si no: salpicaduras, destellos y columnas (encima)
 const un=player.un,L=un.fx;if(!L||!L.length)return;ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 for(const f of L){
  if((f.k==='crack'||f.k==='puddle')!==ground)continue;
  const p=f.t/f.max,q=1-p,o=1-q*q*q,P=f.pal; // p: 0→1 · o: avance con frenado
  if(f.k==='crack'){ // grietas que se abren desde el impacto y brillan antes de apagarse
   const al=Math.min(1,q*2.2),n=f.n||7,grow=Math.min(1,f.t/0.12);
   for(let pass=0;pass<2;pass++){ctx.strokeStyle=pass?'rgba('+P.rgb+','+(al*q)+')':'rgba(3,30,34,'+0.55*al+')';ctx.lineWidth=pass?1.6:4;ctx.beginPath();
    for(let i=0;i<n;i++){let a=i/n*UN_TAU+unRnd(f.s,i)*0.6,x=f.x,y=f.y;ctx.moveTo(x,y);
     for(let k=1;k<=3;k++){const d=f.r*grow*(0.55+0.45*unRnd(f.s,i+9))/3,aa=a+(unRnd(f.s,i*7+k)-0.5)*1.1;x+=Math.cos(aa)*d;y+=Math.sin(aa)*d*0.8;ctx.lineTo(x,y)}}
    ctx.stroke()}}
  else if(f.k==='puddle'){ // charco con ondas
   ctx.fillStyle='rgba('+P.glow+','+0.28*q+')';ctx.beginPath();ctx.ellipse(f.x,f.y,f.r*(0.6+0.4*o),f.r*(0.42+0.28*o),0,0,7);ctx.fill();
   for(let i=0;i<3;i++){const k=p*1.6-i*0.22;if(k<=0||k>=1)continue;ctx.strokeStyle='rgba(235,253,255,'+0.75*(1-k)+')';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(f.x,f.y,f.r*k,f.r*k*0.7,0,0,7);ctx.stroke()}}
  else if(f.k==='flash'){ // estallido: brillo + estrella
   ctx.globalCompositeOperation='lighter';unGlow(f.x,f.y,f.r*(1.1+0.5*o),P.glow,q);unGlow(f.x,f.y,f.r*0.55,'255,255,255',q*q);ctx.globalCompositeOperation='source-over';
   ctx.globalAlpha=Math.min(1,q*1.6);unStar(f.x,f.y,f.r*(0.55+0.65*o),f.s,6,P.mid);unStar(f.x,f.y,f.r*(0.4+0.45*o),f.s,6,'#ffffff');ctx.globalAlpha=1}
  else if(f.k==='splash'){ // corona de agua: chorros curvos que salen, con gota en la punta
   const n=Math.max(5,Math.round((f.n||9)*Math.min(1,Q.p))),spr=f.spr||UN_TAU;
   for(let i=0;i<n;i++){const a=f.a+(spr>=6?i/n*UN_TAU+unRnd(f.s,i)*0.5:(unRnd(f.s,i)-0.5)*spr),R=f.r*(0.65+0.55*unRnd(f.s,i+31)),h=R*0.55*(0.5+unRnd(f.s,i+57));
    const at=k=>({x:f.x+Math.cos(a)*R*k,y:f.y+Math.sin(a)*R*k*0.75-h*4*k*(1-k)}),k1=Math.min(1,o*1.05),k0=Math.max(0,k1-0.34),A=at(k0),B=at((k0+k1)/2),C=at(k1),al=Math.min(1,q*1.8);
    ctx.globalAlpha=al;ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.quadraticCurveTo(B.x*2-(A.x+C.x)/2,B.y*2-(A.y+C.y)/2,C.x,C.y);
    ctx.strokeStyle=P.mid;ctx.lineWidth=1+4.5*q;ctx.stroke();ctx.strokeStyle='#eafdff';ctx.lineWidth=0.5+2*q;ctx.stroke();
    ctx.fillStyle='#eafdff';ctx.beginPath();ctx.arc(C.x,C.y,1+2.6*q,0,7);ctx.fill()}
   ctx.globalAlpha=1}
  else if(f.k==='pillar'){ // columna de luz y agua que sube desde el suelo
   const w=f.r*(p<0.18?p/0.18:q/0.82),H0=f.h||220,h=H0*Math.min(1,f.t/0.09);
   if(w<=0.5)continue;
   ctx.globalCompositeOperation='lighter';unGlow(f.x,f.y,w*2.8,P.glow,q);ctx.globalCompositeOperation='source-over';
   const g=ctx.createLinearGradient(0,f.y,0,f.y-h);g.addColorStop(0,'rgba('+P.glow+','+0.95*Math.min(1,q*2)+')');g.addColorStop(1,'rgba('+P.glow+',0)');
   ctx.fillStyle=g;ctx.fillRect(f.x-w,f.y-h,w*2,h);
   const g1=ctx.createLinearGradient(0,f.y,0,f.y-h);g1.addColorStop(0,'rgba(255,255,255,'+Math.min(1,q*1.5)+')');g1.addColorStop(1,'rgba(255,255,255,0)');
   ctx.fillStyle=g1;ctx.fillRect(f.x-w*0.36,f.y-h,w*0.72,h);
   ctx.fillStyle='#eafdff';for(let i=0;i<10*Q.p;i++){const k=(unRnd(f.s,i)+p*1.7)%1;ctx.globalAlpha=q*(1-k);ctx.fillRect(f.x+(unRnd(f.s,i+20)-0.5)*w*3-1.5,f.y-k*h*0.85,3,7)}
   ctx.globalAlpha=1}
  else if(f.k==='nova'){ // onda expansiva: aro grueso con borde oscuro y rayos
   const R=Math.max(2,f.r*o);
   ctx.strokeStyle='rgba(3,35,45,'+0.4*q+')';ctx.lineWidth=14*q+2;ctx.beginPath();ctx.arc(f.x,f.y,R,0,7);ctx.stroke();
   ctx.strokeStyle='rgba('+P.rgb+','+q+')';ctx.lineWidth=10*q+1;ctx.stroke();
   ctx.strokeStyle='rgba(255,255,255,'+q+')';ctx.lineWidth=3*q+0.5;ctx.stroke();
   ctx.lineWidth=2.5*q+0.5;ctx.beginPath();for(let i=0;i<18;i++){const a=i/18*UN_TAU+f.s,r0=R+6,r1=R+8+22*q*unRnd(f.s,i);ctx.moveTo(f.x+Math.cos(a)*r0,f.y+Math.sin(a)*r0);ctx.lineTo(f.x+Math.cos(a)*r1,f.y+Math.sin(a)*r1)}ctx.stroke()}
 }
 ctx.restore()}
function unBolt(x0,y0,x1,y1,seed,col){ // rayito quebrado entre dos puntos
 const n=6,dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d;ctx.beginPath();ctx.moveTo(x0,y0);
 for(let i=1;i<n;i++){const k=i/n,j=(unRnd(seed,i)-0.5)*16;ctx.lineTo(x0+dx*k+nx*j,y0+dy*k+ny*j)}
 ctx.lineTo(x1,y1);ctx.strokeStyle=col;ctx.lineWidth=3.2;ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1.2;ctx.stroke()}
function unTrail(pts,w,pal,al){ // cinta que se afina hacia la cola (pts[0] = cola, último = punta)
 const n=pts.length;if(n<2)return;
 const band=(k,style)=>{const L=[],R=[];for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,h=w*k*i/(n-1);
   L.push([pts[i].x-dy/d*h,pts[i].y+dx/d*h]);R.push([pts[i].x+dy/d*h,pts[i].y-dx/d*h])}
  ctx.fillStyle=style;ctx.beginPath();ctx.moveTo(L[0][0],L[0][1]);for(const q of L)ctx.lineTo(q[0],q[1]);for(let i=n-1;i>=0;i--)ctx.lineTo(R[i][0],R[i][1]);ctx.closePath();ctx.fill()};
 band(1,'rgba('+pal.glow+','+0.4*al+')');band(0.55,'rgba('+pal.rgb+','+0.8*al+')');band(0.2,'rgba(255,255,255,'+0.9*al+')')}

// ---- Ataque básico ----
function undyneThrow(){
 const un=player.un,S=CHARS.undyne.spear,R=S.ramp;stats.shots++;
 const a=player.ang,sp=S.speed*(1+R.add*un.n), // la velocidad crece con los aciertos seguidos al mismo objetivo
  dmg=S.dmgMin+Math.floor(Math.random()*(S.dmgMax-S.dmgMin+1)),
  x=player.x+Math.cos(a)*(player.r+14),y=player.y+Math.sin(a)*(player.r+14);
 bullets.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:S.range/sp,dmg,r:S.r,color:'#4fc3ff',un:1,ang:a,st:un.n,hs:new Set(),pc:S.pierce});
 un.kick=1;unFx('flash',x+Math.cos(a)*14,y+Math.sin(a)*14,{max:0.13,r:19});unFx('splash',x,y,{max:0.24,r:34,a:a,spr:1.5,n:7});burst(x,y,'#9fe3ff',3);sfxUnThrow();
}
function unDrops(x,y,a,spr,n,spd,col){ // gotitas de agua que salen disparadas en abanico (solo visual, sin daño): a = dirección central, spr = apertura (rad), spd = velocidad
 for(let i=0;i<n&&parts.length<120*Q.p;i++){const q=a+(Math.random()-0.5)*spr,s=spd*(0.5+Math.random()*0.7),m=0.3+Math.random()*0.25;parts.push({x,y,vx:Math.cos(q)*s,vy:Math.sin(q)*s,t:m,max:m,color:col,s:2+Math.random()*2})}}
// Impacto de una lanza básica (se llama una vez por enemigo golpeado): carga la ulti y lleva la cuenta del "mismo objetivo"
function unHit(b,e,d){
 const un=player.un;if(!un)return;const S=CHARS.undyne.spear,R=S.ramp,U=un.ult;
 if(U.ph==='')U.charge=Math.min(CHARS.undyne.ult.max,U.charge+S.perHit);
 sfxUnHit();rings.push({x:b.x,y:b.y,t:0,max:0.2,r0:6,r1:24+(b.st||0)*3,col:'120,215,255',w:2.5});unDrops(b.x,b.y,(b.ang||0)+Math.PI,1.7,6+(b.st||0),240,'#bff0ff'); // salpicadura hacia atrás
 unFx('flash',b.x,b.y,{max:0.17,r:22+(b.st||0)*3});unFx('splash',b.x,b.y,{max:0.34,r:44+(b.st||0)*5,a:(b.ang||0),spr:2.6,n:8+(b.st||0)});
 if(b.first)return;b.first=1; // solo el PRIMER enemigo que toca cada lanza cuenta como objetivo (los de atrás no suman)
 if(!e.health.alive){un.tgt=null;un.n=0;un.tt=0;return} // lo derribó: se acabó la racha
 if(un.tgt===e)un.n=Math.min(R.max,un.n+1);else{un.tgt=e;un.n=0}
 un.tt=R.grace;
}

// ---- Ulti ----
function unAt(h,t){ // posición registrada en el instante t (interpolada; si t es más viejo que el historial, la más antigua)
 if(t<=h[0].t)return h[0];
 for(let i=h.length-1;i>0;i--)if(h[i-1].t<=t){const a=h[i-1],b=h[i],k=(t-a.t)/Math.max(1e-6,b.t-a.t);return{x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k}}
 return h[h.length-1]}
function unAim(e,lag,now){ // hacia dónde apuntan las lanzas: usan lo que sabían del enemigo hace "lag" s (posición y rumbo) y lo extrapolan hasta ahora.
 // Si el enemigo sigue igual, la lanza acierta; si cambió de dirección en esos "lag" s, apunta a donde habría estado y falla (el rival se esquiva cambiando de dirección).
 const h=e.unH;if(!h||h.length<2)return{x:e.x,y:e.y};
 const p0=unAt(h,now-lag),p1=unAt(h,now-lag-0.12),vx=(p0.x-p1.x)/0.12,vy=(p0.y-p1.y)/0.12;
 return{x:p0.x+vx*lag,y:p0.y+vy*lag}}
function unRecord(e,clk){const h=e.unH||(e.unH=[]);h.push({t:clk,x:e.x,y:e.y});while(h.length>2&&h[0].t<clk-1.2)h.shift()}
function unStartUlt(){
 const un=player.un,c=CHARS.undyne,u=c.ult,U=un.ult;
 U.charge=0;U.ph='cast';U.t=0;U.clk=0;U.tk=0;U.x=player.x;U.y=player.y;U.sx=player.x+34;U.sy=player.y+8;U.flash=0.2;U.out=0;
 un.sp.length=0;player.speed=c.speed*u.slowCast;player.vx=player.vy=0;
 un.iv=u.inv;player.health.invulnerable=true; // 3 s invulnerable desde que activa la ulti
 rings.push({x:player.x,y:player.y,t:0,max:0.5,r0:player.r,r1:player.r+60,col:'190,255,220',w:5});
 shake=Math.max(shake,9);hitStop=Math.max(hitStop,0.05);
 
 
 unFx('pillar',U.sx,U.sy,{max:0.7,r:22,h:330,pal:UN_JDG});unFx('flash',U.sx,U.sy,{max:0.22,r:46,pal:UN_JDG});unFx('nova',U.sx,U.sy,{max:0.55,r:u.R,pal:UN_JDG});unFx('crack',U.sx,U.sy,{max:u.cast+u.dur,r:110,n:10,pal:UN_JDG});unFx('splash',U.sx,U.sy,{max:0.6,r:110,n:18,pal:UN_JDG});
 burst(U.sx,U.sy,'#6dffb0',12);burst(U.sx,U.sy,'#9fe3ff',8);sfxUnPlant();
}
function unEndUlt(){
 const un=player.un,c=CHARS.undyne,U=un.ult;
 U.ph='';U.t=0;U.out=0.5;player.speed=c.speed;un.kick=1;
 unFx('nova',U.x,U.y,{max:0.45,r:c.ult.R*0.7,pal:UN_JDG});unFx('splash',U.sx,U.sy,{max:0.55,r:80,n:14,pal:UN_JDG});unFx('flash',U.sx,U.sy-30,{max:0.25,r:46,pal:UN_JDG});
 for(const s of un.sp){unFx('splash',s.x,s.y,{max:0.3,r:30,n:7,pal:UN_JDG});burst(s.x,s.y,'#7fe7ff',3);rings.push({x:s.x,y:s.y,t:0,max:0.2,r0:4,r1:22,col:'110,255,190',w:2})} // las lanzas que seguían en el aire se desvanecen
 un.sp.length=0;
 for(const e of enemies){e.unMk=false;e.unH=null}
 rings.push({x:U.x,y:U.y,t:0,max:0.4,r0:c.ult.R*0.9,r1:c.ult.R*0.4,col:'110,255,170',w:4});
}
function unSpawnSpear(cand){ // una lanza del Juicio: aparece cerca del marcado con menos lanzas en camino y se queda apuntando a donde ESTUVO
 const un=player.un,u=CHARS.undyne.ult;
 let best=null,bn=1e9;for(const e of cand){let n=0;for(const s of un.sp)if(s.e===e)n++;n+=Math.random()*0.9;if(n<bn){bn=n;best=e}}
 if(!best)return;let x=0,y=0,ok=false;
 for(let i=0;i<10&&!ok;i++){const a=Math.random()*UN_TAU,d=170+Math.random()*100;x=clamp(best.x+Math.cos(a)*d,12,WW-12);y=clamp(best.y+Math.sin(a)*d,12,WH-12);ok=!solidAt(x,y)}
 if(!ok){x=best.x;y=best.y}
 const lag=u.lagMin+Math.random()*(u.lagMax-u.lagMin);
 un.sp.push({x,y,a:Math.atan2(best.y-y,best.x-x),e:best,ph:0,t:0,lag,tr:[]});
 unFx('flash',x,y,{max:0.22,r:24,pal:UN_JDG});stats.shots++;sfxUnSpear();
}
function unSpears(dt){
 const un=player.un,u=CHARS.undyne.ult,U=un.ult;
 for(let i=un.sp.length-1;i>=0;i--){
  const s=un.sp[i];s.t+=dt;
  if(!s.e||!s.e.health.alive||s.e.exploded){ // su objetivo cayó: busca otro marcado cerca (si no hay, sigue recto)
   let b=null,bd=520*520;for(const e of enemies){if(!e.unMk||!e.health.alive||e.exploded)continue;const dd=(e.x-s.x)*(e.x-s.x)+(e.y-s.y)*(e.y-s.y);if(dd<bd){bd=dd;b=e}}s.e=b}
  const P=s.e?unAim(s.e,s.lag,U.clk):null;
  if(s.ph===0){ // aparece: flota un instante apuntando a la posición reciente del objetivo
   if(P)s.a=unTurn(s.a,Math.atan2(P.y-s.y,P.x-s.x),14*dt);
   if(s.t>=u.appear){s.ph=1;s.t=0}
   continue}
  if(P)s.a=unTurn(s.a,Math.atan2(P.y-s.y,P.x-s.x),u.turn*dt); // gira con límite: no puede cortar las esquinas
  const v=u.speed*Math.min(1,0.55+s.t*2.2);
  s.x+=Math.cos(s.a)*v*dt;s.y+=Math.sin(s.a)*v*dt;
  s.tr.push({x:s.x,y:s.y});if(s.tr.length>10)s.tr.shift();
  let end=s.t>=u.life||s.x<0||s.x>WW||s.y<0||s.y>WH||solidAt(s.x,s.y),hitE=null;
  if(!end)for(const e of enemies){if(!e.health.alive||e.exploded||e.pz)continue;if(Math.hypot(s.x-e.x,s.y-e.y)<e.r+u.hitR){hitE=e;break}}
  if(hitE){
   const d=hitE.health.damage(u.dmg);
   if(d>0){stats.hits++;addDmg(hitE.x,hitE.y,d,'#8fe9ff');sfxUnHit();shake=Math.max(shake,2.5)}
   unFx('flash',s.x,s.y,{max:0.2,r:30,pal:UN_JDG});unFx('splash',s.x,s.y,{max:0.36,r:46,a:s.a,spr:2.8,n:9,pal:UN_JDG});
   burst(s.x,s.y,'#7fe7ff',6);burst(s.x,s.y,'#6dffb0',3);rings.push({x:s.x,y:s.y,t:0,max:0.26,r0:6,r1:40,col:'110,255,190',w:3.5});
   un.sp.splice(i,1);continue}
  if(end){unFx('splash',s.x,s.y,{max:0.3,r:30,n:7,pal:UN_JDG});burst(s.x,s.y,'#7fe7ff',3);rings.push({x:s.x,y:s.y,t:0,max:0.2,r0:4,r1:22,col:'110,255,190',w:2});un.sp.splice(i,1)}
 }
}
function updateUndyne(dt){
 const un=player.un;if(!un)return;
 const c=CHARS.undyne,S=c.spear,u=c.ult,U=un.ult;
 unFxTick(dt);
 if(un.kick>0)un.kick=Math.max(0,un.kick-dt/0.22);
 if(U.flash>0)U.flash-=dt;if(U.out>0)U.out-=dt;
 if(un.iv>0){un.iv-=dt;player.health.invulnerable=true;if(un.iv<=0){un.iv=0;player.health.invulnerable=mode==='test'&&god}}
 if(un.tt>0){un.tt-=dt;if(un.tt<=0){un.n=0;un.tgt=null}}
 if(!player.health.alive){un.sp.length=0;un.rain.v.length=0;un.cage.c.length=0;return}
 const k1=!!keys.Digit1,k2=!!keys.Digit2,e1=k1&&!un.p1,e2=k2&&!un.p2;un.p1=k1;un.p2=k2;
 unSkillTick(dt);
 if(U.ph===''){
  if(U.charge>=u.max&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight)){unStartUlt();return} // ulti: barra llena + Espacio / Q / Shift
  if(e1&&un.rain.cd<=0)unCastRain();
  if(e2&&un.cage.cd<=0)unCastCage();
  un.cd-=dt*upAtkSpeed();
  if(mouse.down&&un.cd<=0){undyneThrow();un.cd=1/S.rate}
  return}
 U.t+=dt;U.clk+=dt;
 let alive=0;
 for(const e of enemies){
  if(!e.health.alive||e.exploded)continue;
  if(U.ph==='cast'&&!e.unMk&&Math.hypot(e.x-U.x,e.y-U.y)<=u.R+e.r*0.5){e.unMk=true;e.unMkT=U.clk;e.unH=[];burst(e.x,e.y,'#6dffb0',3)} // marca a los cercanos (los que entren al círculo durante la preparación también)
  if(e.unMk){unRecord(e,U.clk);alive++}}
 if(U.ph==='cast'){
  if(Math.random()<dt*50&&parts.length<110*Q.p){const a=Math.random()*UN_TAU,d=u.R*(0.5+Math.random()*0.5),m=0.35,sx=U.x+Math.cos(a)*d,sy=U.y+Math.sin(a)*d; // motas verdes que se arremolinan hacia la lanza
   parts.push({x:sx,y:sy,vx:(U.sx-sx)/m,vy:(U.sy-62-sy)/m,t:m,max:m,color:Math.random()<0.5?'#6dffb0':'#bfffd9',s:2+Math.random()*2})}
  if(U.t>=u.cast){ // fin de la preparación: empieza el Juicio
   U.ph='judge';U.t=0;U.tk=0;U.flash=0.2;player.speed=c.speed*u.slow;
   shake=Math.max(shake,7);hitStop=Math.max(hitStop,0.04);
   burst(U.sx,U.sy-60,'#bfffd9',10);sfxUnPlant();
   unFx('nova',U.x,U.y,{max:0.6,r:u.R*1.15,pal:UN_JDG});unFx('flash',U.sx,U.sy-60,{max:0.22,r:46,pal:UN_JDG});unFx('pillar',U.sx,U.sy,{max:0.55,r:16,h:300,pal:UN_JDG})}
  return}
 // ---- Fase 2: JUICIO DE LAS LANZAS ----
 if(!alive&&!un.sp.length&&U.t>0.15){unEndUlt();return} // todos los marcados cayeron: se acaba antes
 const cand=[];for(const e of enemies)if(e.unMk&&e.health.alive&&!e.exploded)cand.push(e);
 U.tk-=dt;let g=0;while(U.tk<=0&&g++<4){U.tk+=u.every;unSpawnSpear(cand)}
 unSpears(dt);
 if(U.t>=u.dur)unEndUlt();
}

// ---- Dibujo ----
function undyneOrb(e,alpha){ // cuerpo: orbe verde-azulado con agua girando alrededor; en la ulti brilla en verde y con Determinación llena arde en rojo
 const x=e.x,y=e.y,r=e.r,t=performance.now()/1000,un=player.un,U=un?un.ult:null,on=!!U&&U.ph!=='',det=!!un&&un.det>=CHARS.undyne.det.max,P=det?UN_RED:on?UN_JDG:UN_SEA;
 ctx.save();ctx.globalAlpha=alpha;ctx.lineCap='round';
 ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.ellipse(x+2,y+r*0.78,r*0.92,r*0.38,0,0,7);ctx.fill();
 unGlow(x,y,r*(on||det?2.7:1.9),P.glow,(on||det?0.75:0.4)*(0.85+0.15*Math.sin(t*6)));
 if(det){ctx.fillStyle='rgba(255,60,80,.55)';for(let i=0;i<9;i++){const a=i/9*UN_TAU+t*0.7,h=r*(0.5+0.4*Math.abs(Math.sin(t*7+i*2.1))),bx=x+Math.cos(a)*r,by=y+Math.sin(a)*r;
   ctx.beginPath();ctx.moveTo(bx-6,by);ctx.quadraticCurveTo(bx-2,by-h*0.6,bx+Math.sin(t*9+i)*4,by-h);ctx.quadraticCurveTo(bx+4,by-h*0.5,bx+6,by);ctx.fill()}}
 const g=ctx.createRadialGradient(x-r*0.3,y-r*0.35,r*0.1,x,y,r);g.addColorStop(0,'#6fe0b8');g.addColorStop(0.55,'#227359');g.addColorStop(1,'#0a2b22');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
 ctx.strokeStyle='rgba(190,255,235,.34)';ctx.lineWidth=1.6; // ondas de agua por dentro
 for(let i=0;i<3;i++){const a0=t*(i%2?-1.1:0.8)+i*2.1;ctx.beginPath();ctx.arc(x,y,r*(0.38+i*0.19),a0,a0+1.9);ctx.stroke()}
 ctx.strokeStyle=on?'#c9ffe0':det?'#ffb3bb':'rgba(210,255,240,.7)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r-0.8,0,7);ctx.stroke();
 for(let i=0;i<3;i++){const a=t*2.3+i*UN_TAU/3,R=r+6+Math.sin(t*5+i)*1.5; // tres corrientes de agua que la rodean
  for(let k=0;k<7;k++){const a1=a-k*0.15,a2=a1-0.16;ctx.strokeStyle='rgba('+P.rgb+','+(1-k/7)+')';ctx.lineWidth=4.2*(1-k/8);ctx.beginPath();ctx.arc(x,y,R,a2,a1);ctx.stroke()}
  ctx.fillStyle='#eafdff';ctx.beginPath();ctx.arc(x+Math.cos(a)*R,y+Math.sin(a)*R,2.2,0,7);ctx.fill()}
 const hf=e.health&&e.health.hitAt?1-(performance.now()-e.health.hitAt)/110:0;
 if(hf>0){ctx.fillStyle='rgba(255,255,255,'+0.75*hf+')';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
 ctx.fillStyle='#fff';ctx.font='bold 16px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillText(Math.ceil(e.health.hp),x,y+1);
 ctx.restore();ctx.globalAlpha=1;
}
function unSpearShape(len,gl,pal){ // lanza de energía (apunta a +x, la punta cerca de x=0): contorno oscuro, cuerpo de color y núcleo blanco
 const P=pal||UN_SEA,t=performance.now()/1000,L=len;
 ctx.lineCap='round';ctx.lineJoin='miter';
 unGlow(-6,0,19,P.glow,0.8);
 const shaft=()=>{ctx.beginPath();ctx.moveTo(-L,0);ctx.lineTo(-L*0.55,-2.6);ctx.lineTo(-13,-2.8);ctx.lineTo(-13,2.8);ctx.lineTo(-L*0.55,2.6);ctx.closePath()};
 const head=()=>{ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-5,-6.5);ctx.lineTo(-22,-11);ctx.lineTo(-14,-3.5);ctx.lineTo(-18,0);ctx.lineTo(-14,3.5);ctx.lineTo(-22,11);ctx.lineTo(-5,6.5);ctx.closePath()};
 ctx.strokeStyle=P.edge;ctx.lineWidth=3.4;shaft();ctx.stroke();head();ctx.stroke();
 ctx.fillStyle=P.mid;shaft();ctx.fill();head();ctx.fill();
 ctx.fillStyle=gl||P.light;ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(-5,-4);ctx.lineTo(-14,0);ctx.lineTo(-5,4);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#fff';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(-L*0.82,0);ctx.lineTo(6,0);ctx.stroke(); // filo de luz
 const k=(t*2.2)%1;unGlow(-L+L*k,0,6,'255,255,255',0.9*Math.sin(k*Math.PI)); // pulso que corre por el asta
 ctx.fillStyle=P.light;ctx.beginPath();ctx.moveTo(-L*0.72,-5);ctx.lineTo(-L*0.66,0);ctx.lineTo(-L*0.72,5);ctx.lineTo(-L*0.78,0);ctx.closePath();ctx.fill(); // anillo del asta
 ctx.lineCap='butt';
}
function drawUnSpear(b){ // lanza acuática en vuelo: cinta de agua, dos corrientes en espiral y gotas; crece con la racha
 const st=b.st||0,a=b.ang,ca=Math.cos(a),sa=Math.sin(a),L=40+st*5,k=st/5,t=performance.now()/1000;
 const flown=Math.max(0,CHARS.undyne.spear.range-b.life*Math.hypot(b.vx,b.vy)),T=Math.min(L+62,flown+6); // la estela no sale por detrás de Undyne
 ctx.save();ctx.translate(b.x+ca*5,b.y+sa*5);ctx.rotate(a);
 const pts=[];for(let i=0;i<=8;i++){const f=i/8;pts.push({x:-T*(1-f)-8,y:Math.sin((1-f)*9-t*30)*(1-f)*3})}
 unTrail(pts,9+st*1.4,UN_SEA,0.75+0.25*k);
 ctx.lineCap='round';
 for(const sg of[-1,1]){ctx.beginPath();for(let i=0;i<=12;i++){const f=i/12,x=-8-f*T*0.85,y=sg*Math.sin(f*10-t*34)*(5+st*0.8)*(1-f*0.35);ctx[i?'lineTo':'moveTo'](x,y)}
  ctx.strokeStyle='rgba(215,248,255,.75)';ctx.lineWidth=1.6;ctx.stroke()}
 ctx.fillStyle='#eafdff';for(let i=0;i<4+st;i++){const f=(unRnd(3,i)+t*4)%1;ctx.globalAlpha=1-f;ctx.beginPath();ctx.arc(-10-f*T,(unRnd(7,i)-0.5)*(16+st*3),2*(1-f)+0.6,0,7);ctx.fill()}
 ctx.globalAlpha=1;unSpearShape(L,st>0?'#d9fbff':null);
 ctx.globalCompositeOperation='lighter';unGlow(2,0,18+st*4,'170,235,255',0.45+0.1*st);
 ctx.restore();
}
function drawUndyne(){ // la lanza en la mano: tras lanzarla se vuelve a formar de la cola a la punta con agua; clavada en el suelo durante la ulti
 const un=player.un;if(!un||un.ult.ph!=='')return;
 const a=player.ang,k=un.kick,form=1-k,s=12,back=k*10,ca=Math.cos(a),sa=Math.sin(a),t=performance.now()/1000;
 const hx=player.x+ca*(player.r-4-back)-sa*s,hy=player.y+sa*(player.r-4-back)+ca*s,L=58;
 ctx.save();ctx.translate(hx+ca*38,hy+sa*38);ctx.rotate(a);
 if(k>0){ctx.save();ctx.beginPath();ctx.rect(-L-24,-20,(L+42)*form,40);ctx.clip();unSpearShape(L,null);ctx.restore();
  unGlow(-L-6+(L+18)*form,0,15,'220,250,255',k)}
 else unSpearShape(L,null);
 ctx.fillStyle='#eafdff';for(let i=0;i<3;i++){const f=(t*1.6+i/3)%1;ctx.globalAlpha=Math.sin(f*Math.PI);ctx.beginPath();ctx.arc(-L+f*L,Math.sin(f*11+t*3)*7,1.6,0,7);ctx.fill()}
 ctx.restore();
 ctx.fillStyle='#143f33';ctx.beginPath();ctx.arc(hx,hy,4.6,0,7);ctx.fill();ctx.strokeStyle='rgba(190,255,235,.7)';ctx.lineWidth=1.3;ctx.stroke(); // mano
}
function drawUnUnder(){ // debajo de todo: grietas, charcos y el círculo de la ulti
 const un=player&&player.un;if(!un)return;unDrawFx(true);const U=un.ult,u=CHARS.undyne.ult;
 if(U.ph===''&&!(U.out>0))return;
 const t=performance.now()/1000,x=U.x,y=U.y,open=U.ph==='cast'?Math.min(1,U.t/0.3):1,R=Math.max(1,u.R*(1-Math.pow(1-open,3))),al=U.ph===''?Math.max(0,U.out/0.5):1,pl=0.5+0.5*Math.sin(t*5);
 ctx.save();ctx.globalAlpha=al;ctx.lineCap='round';
 const g=ctx.createRadialGradient(x,y,R*0.1,x,y,R);g.addColorStop(0,'rgba(4,60,45,.30)');g.addColorStop(0.65,'rgba(10,120,80,.20)');g.addColorStop(1,'rgba(70,255,155,'+(0.34+0.12*pl)+')');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.fill();
 const ring=(r,w,col)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke()};
 ring(R,9,'rgba(3,45,30,.45)');ring(R,5,'rgba(60,240,150,.95)');ring(R,1.6,'#eafff3');ring(R*0.86,2,'rgba(170,255,205,.5)');ring(R*0.46,1.5,'rgba(170,255,205,.3)');
 for(let i=0;i<12;i++){const a=i/12*UN_TAU+t*0.3; // corona de puntas de lanza entre los dos aros
  ctx.save();ctx.translate(x+Math.cos(a)*R*0.93,y+Math.sin(a)*R*0.93);ctx.rotate(a);ctx.fillStyle='rgba(200,255,225,.85)';ctx.strokeStyle='rgba(3,45,30,.7)';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-7,-7);ctx.lineTo(-2,0);ctx.lineTo(-7,7);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore()}
 ctx.strokeStyle='rgba(150,255,195,.3)';ctx.lineWidth=1.5; // dos triángulos que giran en sentidos opuestos
 for(const d of[1,-1]){ctx.beginPath();for(let i=0;i<=3;i++){const a=d*t*0.45+i*UN_TAU/3+(d<0?Math.PI/3:0);ctx[i?'lineTo':'moveTo'](x+Math.cos(a)*R*0.46,y+Math.sin(a)*R*0.46)}ctx.stroke()}
 for(let k=0;k<3;k++){const ph=(t*0.6+k/3)%1,rr=R*(0.1+0.75*ph);ctx.strokeStyle='rgba(215,255,235,'+0.24*(1-ph)+')';ctx.lineWidth=2;ctx.beginPath(); // ondas de agua
  for(let i=0;i<=40;i++){const a=i/40*UN_TAU,w=rr+Math.sin(a*9+t*5+k)*3;ctx[i?'lineTo':'moveTo'](x+Math.cos(a)*w,y+Math.sin(a)*w)}ctx.stroke()}
 if(U.ph==='cast'){const p=U.t/u.cast;ring(Math.max(4,R*(1-p)),3+5*p,'rgba(225,255,238,'+(0.45+0.5*p)+')')} // anillo que se cierra: la preparación
 ctx.globalCompositeOperation='lighter';unGlow(U.sx,U.sy,75,UN_JDG.glow,0.55+0.2*pl);
 ctx.restore();
}
function drawUnOver(){ // sobre los enemigos: efectos, marcas, lanza clavada y lanzas del Juicio
 const un=player&&player.un;if(!un)return;const U=un.ult,u=CHARS.undyne.ult,t=performance.now()/1000;
 if(un.n>0&&un.tgt&&un.tgt.health.alive&&U.ph===''){ // mira de la racha: aro que gira con una punta por acierto
  const e=un.tgt,rr=e.r+10+Math.sin(t*9)*1.5;ctx.save();ctx.strokeStyle='rgba(150,235,255,'+(0.4+0.1*un.n)+')';ctx.lineWidth=2.2;ctx.setLineDash([7,6]);ctx.lineDashOffset=-t*40;ctx.beginPath();ctx.arc(e.x,e.y,rr,0,7);ctx.stroke();ctx.setLineDash([]);
  for(let i=0;i<un.n;i++){const a=t*2.2+i*UN_TAU/un.n;ctx.save();ctx.translate(e.x+Math.cos(a)*(rr+4),e.y+Math.sin(a)*(rr+4));ctx.rotate(a+Math.PI);ctx.fillStyle='#eafdff';ctx.strokeStyle=UN_SEA.edge;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(-3,-4.5);ctx.lineTo(0,0);ctx.lineTo(-3,4.5);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore()}
  ctx.restore()}
 if(un.iv>0&&player.health.alive)drawUnShield(un.iv);
 const live=U.ph!==''||U.out>0,al=U.ph===''?Math.max(0,U.out/0.5):1,dead=!player.health.alive; // si Undyne cae, las marcas y las lanzas del Juicio desaparecen
 if(live){
  for(const e of enemies){ // marca verde: cuatro esquinas que se cierran sobre el enemigo + flecha
   if(dead||!e.unMk||!e.health.alive)continue;
   const p=Math.min(1,(U.clk-(e.unMkT||0))/0.28),ep=1-Math.pow(1-p,3),r=e.r,d=r*(2.2-0.95*ep)+(U.ph==='judge'?Math.sin(t*8)*2:0),L=r*0.55+4;
   ctx.save();ctx.globalAlpha=al;ctx.translate(e.x,e.y);unGlow(0,0,r*2,UN_JDG.glow,0.4);ctx.rotate(U.ph==='judge'?t*0.6:(1-p)*1.3);
   ctx.lineCap='round';ctx.lineJoin='round';
   for(const[w,col]of[[5.5,'rgba(3,42,28,.85)'],[2.6,'rgba(130,255,185,'+(0.6+0.4*p)+')']]){ctx.strokeStyle=col;ctx.lineWidth=w;
    for(let i=0;i<4;i++){ctx.save();ctx.rotate(i*Math.PI/2);ctx.beginPath();ctx.moveTo(d-L,d);ctx.lineTo(d,d);ctx.lineTo(d,d-L);ctx.stroke();ctx.restore()}}
   ctx.restore();
   const by=e.y-r-18-Math.sin(t*6+e.x)*3;ctx.save();ctx.globalAlpha=al*(0.5+0.5*p);ctx.fillStyle='#6dffb0';ctx.strokeStyle='#04221a';ctx.lineWidth=2.5;
   ctx.beginPath();ctx.moveTo(e.x,by+10);ctx.lineTo(e.x-7,by-3);ctx.lineTo(e.x,by);ctx.lineTo(e.x+7,by-3);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore()}
  { // lanza clavada en el suelo (cae del cielo al empezar), envuelta en corrientes y rayos
   const drop=U.ph==='cast'?Math.min(1,U.t/0.14):1,h=104,fall=(1-drop)*280,vib=U.ph==='cast'?Math.sin(t*70)*1.6*(1-Math.min(1,U.t/0.5)):Math.sin(t*30)*0.6,pl=0.6+0.4*Math.sin(t*8);
   const x=U.sx+vib,tip=U.sy+4-fall,top=tip-h;
   ctx.save();ctx.globalAlpha=al;ctx.lineCap='round';ctx.lineJoin='miter';
   ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(U.sx,U.sy+4,17,6,0,0,7);ctx.fill();
   unGlow(x,top+h*0.45,52,UN_JDG.glow,0.5*pl);
   const spiral=front=>{for(let j=0;j<2;j++){ctx.beginPath();let pen=false;for(let i=0;i<=30;i++){const f=i/30,q=f*9-t*7+j*Math.PI,px=x+Math.sin(q)*(8+12*f),py=tip-f*h;
      if((Math.cos(q)>0)===front){ctx[pen?'lineTo':'moveTo'](px,py);pen=true}else pen=false}
     ctx.strokeStyle=front?'rgba(215,255,235,.95)':'rgba(90,240,165,.55)';ctx.lineWidth=front?2.4:1.8;ctx.stroke()}};
   spiral(false);
   ctx.save();ctx.translate(x,tip);ctx.rotate(Math.PI/2);ctx.translate(-12,0);ctx.scale(1.35,1.5);unSpearShape((h-12)/1.35,null,UN_JDG);ctx.restore();
   spiral(true);
   if(drop>=1&&Q.fx){const seed=Math.floor(t*14);for(let i=0;i<3;i++){const a=unRnd(seed,i)*UN_TAU,d=24+unRnd(seed,i+5)*34;unBolt(x,top+h*(0.3+0.6*unRnd(seed,i+9)),U.sx+Math.cos(a)*d,U.sy+Math.sin(a)*d*0.5,seed+i,'rgba(70,255,160,.9)')}}
   ctx.restore()}
  if(!dead)for(const s of un.sp)drawUnJSpear(s,U)}
 unDrawFx(false);
}
function drawUnJSpear(s,U){ // lanza del Juicio: se materializa creciendo dentro de un aro y sale dejando una cinta verde
 const a=s.a,al=s.ph===0?Math.min(1,s.t/0.18):1,t=performance.now()/1000;
 ctx.save();
 if(s.ph===0&&s.e&&s.e.health.alive){const P=unAim(s.e,s.lag,U.clk);ctx.globalAlpha=0.55*(1-s.t/CHARS.undyne.ult.appear);ctx.strokeStyle='#6dffb0';ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(P.x,P.y,13,0,7);ctx.stroke();ctx.setLineDash([])}
 ctx.globalAlpha=al;
 if(s.ph===1&&s.tr.length>1)unTrail(s.tr,8,UN_JDG,1);
 ctx.translate(s.x,s.y);ctx.rotate(a);
 if(s.ph===0){const p=Math.min(1,s.t/CHARS.undyne.ult.appear);ctx.strokeStyle='rgba(190,255,220,'+(1-p)+')';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(-20,0,7*(1.6-p),22*(1.6-p),0,0,7);ctx.stroke();ctx.scale(0.55+0.45*p,0.55+0.45*p)}
 unSpearShape(46,null,UN_JDG);
 ctx.globalCompositeOperation='lighter';unGlow(2,0,17,UN_JDG.glow,0.55+0.2*Math.sin(t*20+s.x));
 ctx.restore();
}
function drawUnScreen(){ // en pantalla: viñeta verde con rayos de luz mientras dura la ulti y destello al clavar la lanza
 const un=player&&player.un;if(!un||!player.health.alive)return;const U=un.ult;
 const on=U.ph!==''?(U.ph==='cast'?Math.min(1,U.t/0.4):1):Math.max(0,U.out/0.5);
 if(on<=0&&!(U.flash>0))return;
 ctx.save();
 if(on>0){const t=performance.now()/1000,g=ctx.createRadialGradient(W/2,H/2,H*0.33,W/2,H/2,H*0.88);g.addColorStop(0,'rgba(0,70,45,0)');g.addColorStop(0.65,'rgba(0,80,52,'+0.2*on+')');g.addColorStop(1,'rgba(0,45,32,'+0.62*on+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  if(Q.fx){ctx.fillStyle='rgba(175,255,210,.8)';for(let i=0;i<34;i++){const side=unRnd(1,i),x=side<0.5?side*W*0.4:W-(1-side)*W*0.4,f=(unRnd(2,i)+t*(0.18+0.25*unRnd(3,i)))%1;ctx.globalAlpha=on*Math.sin(f*Math.PI)*0.8;ctx.fillRect(x,H*(1-f),2,7+9*unRnd(4,i))}ctx.globalAlpha=1}}
 if(U.flash>0){ctx.fillStyle='rgba(210,255,230,'+0.26*Math.min(1,U.flash/0.2)+')';ctx.fillRect(0,0,W,H)}
 ctx.restore();
}
function drawUnHud(){
 const un=player.un,c=CHARS.undyne,R=c.spear.ramp,u=c.ult,U=un.ult;
 unChips();
 if(U.ph===''){
  const cx=W/2,cy=H-80;ctx.save(); // racha: una punta de lanza por cada acierto seguido al mismo objetivo
  for(let i=0;i<R.max;i++){const x=cx+(i-(R.max-1)/2)*18,on=i<un.n;
   ctx.globalAlpha=on?1:0.35;ctx.fillStyle=on?'#8fe3ff':'#33475a';ctx.strokeStyle=on?'#e6faff':'rgba(255,255,255,.18)';ctx.lineWidth=1.3;
   ctx.beginPath();ctx.moveTo(x,cy-7);ctx.lineTo(x+4.5,cy+4);ctx.lineTo(x,cy+1);ctx.lineTo(x-4.5,cy+4);ctx.closePath();ctx.fill();ctx.stroke()}
  if(un.n>0){ctx.globalAlpha=1;ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='bold 12px system-ui';ctx.fillStyle='#9fe6ff';ctx.fillText('Lanza veloz +'+Math.round(R.add*un.n*100)+'%',cx+R.max*9+12,cy)}
  ctx.restore();drawChargeBar(u,U.charge);return}
 if(U.ph==='cast'){const p=Math.min(1,U.t/u.cast);
  drawUltBar('DETERMINACIÓN ABSOLUTA',u.theme,true,(bx,by,bw,bh)=>{ctx.fillStyle='#17352b';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=u.theme.hot[1];ctx.fillRect(bx,by,bw*p,bh)},'MARCANDO ENEMIGOS…','#fff');return}
 const left=Math.max(0,u.dur-U.t);
 drawUltBar('JUICIO DE LAS LANZAS',u.theme,true,(bx,by,bw,bh)=>{ctx.fillStyle='#2a3142';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=u.theme.fill;ctx.fillRect(bx,by,bw*left/u.dur,bh)},'ACTIVA · '+left.toFixed(1)+'s','#fff');
}

// ======================================================================
// ---- UNDYNE · HABILIDADES: [1] LLUVIA DE LANZAS y [2] JAULA DE TRIDENTES (teclas 1 y 2) ----
// [1] Marca de 3 a 5 puntos del suelo (cerca de enemigos; si no hay, alrededor del mouse). Las zonas se ven ANTES del impacto (rain.warn s) y luego caen las lanzas (16 de daño cada una).
//     Si varias zonas quedan a menos de rain.link, convergen: al caer hacen una pequeña explosión de agua extra.
// [2] Rodea al enemigo más cercano al mouse con un círculo INCOMPLETO de tridentes (con un hueco). Aparecen (sin daño), y luego se cierran despacio hacia dentro:
//     hay tiempo para huir por el hueco. Quien cruce la pared de tridentes recibe daño y un pequeño empujón.
const unAngD=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
function sfxUnRainWarn(){if(!sfxOk('unrw',200))return;sfxTone(760,520,0.22,0.1,'sine');sfxHiss('bandpass',1400,2600,0.2,0.07,1.2)}
function sfxUnRainHit(){if(!sfxOk('unrh',50))return;sfxTone(300,90,0.18,0.18,'triangle');sfxHiss('highpass',2400,900,0.14,0.14,0.8)}
function sfxUnBoom(){if(!sfxOk('unbm',120))return;sfxTone(170,50,0.35,0.24,'sine');sfxHiss('lowpass',2400,300,0.4,0.22,0.8)}
function sfxUnCage(){if(!sfxOk('uncg',250))return;sfxTone(300,720,0.4,0.12,'triangle');sfxHiss('bandpass',900,3200,0.5,0.1,1.1)}
function sfxUnCageHit(){if(!sfxOk('uncgh',80))return;sfxTone(520,200,0.16,0.16,'square',0);sfxHiss('highpass',2800,1400,0.1,0.1,0.9)}

function unRainDmg(x,y,R,dmg,col){ // daño de una zona a todos los enemigos dentro
 let n=0;
 for(const e of enemies){
  if(!e.health.alive||e.exploded||e.pz)continue;
  if(Math.hypot(e.x-x,e.y-y)>=R+e.r*0.6)continue;
  const d=e.health.damage(dmg);
  if(d>0){n++;stats.hits++;addDmg(e.x,e.y,d,col||'#8fe9ff');burst(e.x,e.y,'#7fe7ff',4)}}
 return n}

function unCastRain(){
 const un=player.un,K=CHARS.undyne.rain,boost=unDetUse(),n=K.min+Math.floor(Math.random()*(K.max-K.min+1))+(boost?CHARS.undyne.det.rainMore:0);
 const cand=[];for(const e of enemies)if(e.health.alive&&!e.exploded&&!e.pz&&Math.hypot(e.x-player.x,e.y-player.y)<K.range)cand.push(e);
 for(let i=cand.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=cand[i];cand[i]=cand[j];cand[j]=t}
 const mx=mouse.x+cam.x,my=mouse.y+cam.y,pts=[];
 for(let i=0;i<n;i++){
  let x=player.x,y=player.y;
  for(let k=0;k<8;k++){
   const a=Math.random()*UN_TAU,d=Math.random()*K.spread;
   if(cand.length){const e=cand[i%cand.length];x=e.x+Math.cos(a)*d;y=e.y+Math.sin(a)*d} // con pocos enemigos varias zonas caen sobre el mismo: convergen
   else{const dx=mx-player.x,dy=my-player.y,dd=Math.hypot(dx,dy)||1,kk=Math.min(1,K.range*0.8/dd);x=player.x+dx*kk+Math.cos(a)*d*2;y=player.y+dy*kk+Math.sin(a)*d*2}
   x=clamp(x,16,WW-16);y=clamp(y,16,WH-16);if(!solidAt(x,y))break}
  pts.push({x,y,T:K.warn+i*K.gap,done:false,age:0})}
 // grupos de zonas que convergen (unión de las que están a menos de K.link)
 const par=pts.map((_,i)=>i),f=i=>par[i]===i?i:(par[i]=f(par[i]));
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(Math.hypot(pts[i].x-pts[j].x,pts[i].y-pts[j].y)<K.link)par[f(i)]=f(j);
 const groups={};pts.forEach((p,i)=>{(groups[f(i)]||(groups[f(i)]=[])).push(p)});
 const ex=[];for(const k in groups){const g=groups[k];if(g.length<2)continue;
  let sx=0,sy=0,T=0;for(const p of g){sx+=p.x;sy+=p.y;T=Math.max(T,p.T)}
  ex.push({x:sx/g.length,y:sy/g.length,n:g.length,T:T+0.04,done:false,age:0})}
 un.rain.v.push({t:0,pts,ex});un.rain.cd=K.cd;stats.shots++;
 sfxUnRainWarn();rings.push({x:player.x,y:player.y,t:0,max:0.3,r0:player.r,r1:player.r+34,col:'120,215,255',w:3});
}

function unCastCage(){
 const un=player.un,K=CHARS.undyne.cage,mx=mouse.x+cam.x,my=mouse.y+cam.y;
 let best=null,bd=1e18;
 for(const e of enemies){if(!e.health.alive||e.exploded||e.pz)continue;if(Math.hypot(e.x-player.x,e.y-player.y)>K.range)continue;const d=(e.x-mx)*(e.x-mx)+(e.y-my)*(e.y-my);if(d<bd){bd=d;best=e}}
 if(!best)return false; // sin objetivo: no se gasta
 const fast=unDetUse();un.cage.c.push({e:best,x:best.x,y:best.y,t:0,gap:Math.random()*UN_TAU,hit:new Map(),fast,close:K.close*(fast?CHARS.undyne.det.cageFast:1)});un.cage.cd=K.cd;stats.shots++;
 sfxUnCage();unFx('nova',best.x,best.y,{max:0.45,r:K.R0*1.05});unFx('splash',best.x,best.y,{max:0.45,r:70,n:12});rings.push({x:best.x,y:best.y,t:0,max:0.45,r0:20,r1:K.R0,col:'120,215,255',w:4});shake=Math.max(shake,3);
 return true}
function unCageR(g,K){ // radio actual del círculo
 const tc=g.t-K.appear;if(tc<=0)return K.R0;return K.R0+(K.R1-K.R0)*Math.min(1,tc/g.close)}
function unCageLife(K,g){return K.appear+g.close+K.hold+K.fade}

function unDetUse(){ // consume la Determinación si está completa: la habilidad que se lanza ahora gana su efecto extra
 const un=player.un,D=CHARS.undyne.det;if(un.det<D.max)return false;
 un.det=0;un.dmgAcc=0;unFx('nova',player.x,player.y,{max:0.5,r:125,pal:UN_RED});unFx('pillar',player.x,player.y+player.r,{max:0.55,r:18,h:180,pal:UN_RED});unFx('flash',player.x,player.y,{max:0.25,r:52,pal:UN_RED});rings.push({x:player.x,y:player.y,t:0,max:0.5,r0:player.r,r1:player.r+70,col:'255,90,100',w:6});burst(player.x,player.y,'#ff5a64',10);shake=Math.max(shake,4);return true}
function unDetTick(){ // Determinación: cada 50 de daño recibido = 1 carga
 const un=player.un,D=CHARS.undyne.det,hp=player.health.hp;
 if(un.hp0>=0&&hp<un.hp0&&un.det<D.max){un.dmgAcc+=un.hp0-hp;
  while(un.dmgAcc>=D.per&&un.det<D.max){un.dmgAcc-=D.per;un.det++;rings.push({x:player.x,y:player.y,t:0,max:0.4,r0:player.r,r1:player.r+40,col:'255,90,100',w:4});
   if(un.det>=D.max){un.dmgAcc=0;burst(player.x,player.y,'#ff5a64',12);shake=Math.max(shake,5)}}}
 un.hp0=hp}
function unSkillTick(dt){
 const un=player.un,c=CHARS.undyne,KR=c.rain,KC=c.cage;unDetTick();
 un.rain.cd=Math.max(0,un.rain.cd-dt*upCdr());un.cage.cd=Math.max(0,un.cage.cd-dt*upCdr());
 // ---- Lluvia ----
 for(let i=un.rain.v.length-1;i>=0;i--){
  const v=un.rain.v[i];v.t+=dt;let busy=false;
  for(const p of v.pts){
   if(p.done){p.age+=dt;if(p.age<0.5)busy=true;continue}
   busy=true;
   if(v.t>=p.T){p.done=true;unRainDmg(p.x,p.y,KR.R,KR.dmg,'#8fe9ff');
    unFx('puddle',p.x,p.y,{max:1.1,r:KR.R*1.1});unFx('crack',p.x,p.y,{max:0.9,r:KR.R*0.9});unFx('pillar',p.x,p.y,{max:0.36,r:12,h:130});unFx('flash',p.x,p.y,{max:0.2,r:34});unFx('splash',p.x,p.y,{max:0.48,r:KR.R*1.15,n:11});
    rings.push({x:p.x,y:p.y,t:0,max:0.28,r0:8,r1:KR.R,col:'110,255,190',w:4});burst(p.x,p.y,'#7fe7ff',7);burst(p.x,p.y,'#e8fbff',3);unDrops(p.x,p.y,-Math.PI/2,6.283,12,200,'#d8f6ff');rings.push({x:p.x,y:p.y,t:0,max:0.42,r0:KR.R*0.6,r1:KR.R*1.35,col:'220,250,255',w:2});shake=Math.max(shake,2.5);sfxUnRainHit()}}
  for(const x of v.ex){
   if(x.done){x.age+=dt;if(x.age<0.5)busy=true;continue}
   busy=true;
   if(v.t>=x.T){x.done=true;const R=KR.exR+8*(x.n-2);unRainDmg(x.x,x.y,R,KR.exDmg+3*(x.n-2),'#c9f6ff'); // pequeña explosión de agua
    unFx('puddle',x.x,x.y,{max:1.4,r:R*1.15});unFx('pillar',x.x,x.y,{max:0.65,r:24,h:270});unFx('flash',x.x,x.y,{max:0.28,r:64});unFx('nova',x.x,x.y,{max:0.5,r:R*1.1});unFx('splash',x.x,x.y,{max:0.7,r:R*1.35,n:20});
    rings.push({x:x.x,y:x.y,t:0,max:0.4,r0:10,r1:R,col:'150,230,255',w:6});rings.push({x:x.x,y:x.y,t:0,max:0.55,r0:6,r1:R*1.25,col:'200,245,255',w:2.5});
    burst(x.x,x.y,'#9fe3ff',12);burst(x.x,x.y,'#ffffff',5);unDrops(x.x,x.y,0,6.283,20,290,'#e8fbff');shake=Math.max(shake,5);sfxUnBoom()}}
  if(!busy)un.rain.v.splice(i,1)}
 // ---- Jaula ----
 for(let i=un.cage.c.length-1;i>=0;i--){
  const g=un.cage.c[i];g.t+=dt;
  if(g.t>=unCageLife(KC,g)){un.cage.c.splice(i,1);continue}
  if(g.t<KC.appear){if(g.e&&g.e.health.alive){g.x+=(g.e.x-g.x)*Math.min(1,dt*12);g.y+=(g.e.y-g.y)*Math.min(1,dt*12)}continue} // mientras aparecen, siguen al objetivo; luego quedan fijos
  if(!g.landed){g.landed=true;for(let k=0;k<KC.n;k++){const a=g.gap+KC.open/2+k*(UN_TAU-KC.open)/(KC.n-1);unFx('splash',g.x+Math.cos(a)*KC.R0,g.y+Math.sin(a)*KC.R0,{max:0.34,r:24,n:6})}} // salpican al clavarse
  if(g.t>=KC.appear+g.close+KC.hold)continue // desvaneciéndose: ya no hacen daño
  const R=unCageR(g,KC);
  for(const e of enemies){
   if(!e.health.alive||e.exploded||e.pz)continue;
   const dx=e.x-g.x,dy=e.y-g.y,d=Math.hypot(dx,dy)||1;
   if(Math.abs(d-R)>=e.r+KC.hitW)continue;
   if(Math.abs(unAngD(Math.atan2(dy,dx),g.gap))<=KC.open/2)continue; // por el hueco se pasa libre
   if((g.hit.get(e)||0)>g.t)continue;
   g.hit.set(e,g.t+KC.tick);
   const dm=e.health.damage(KC.dmg);
   if(dm>0){stats.hits++;addDmg(e.x,e.y,dm,'#8fe9ff')}
   const s=d<R?-1:1;knock(e,dx*s,dy*s,e.bo?KC.push*0.3:KC.push); // empujón: de vuelta al lado de donde venía
   unFx('flash',e.x,e.y,{max:0.2,r:30});unFx('splash',e.x,e.y,{max:0.38,r:44,n:9});
   burst(e.x,e.y,'#7fe7ff',5);rings.push({x:e.x,y:e.y,t:0,max:0.22,r0:e.r*0.5,r1:e.r+24,col:'120,215,255',w:3.5});sfxUnCageHit();shake=Math.max(shake,1.5)}
 }
}

// ---- Dibujo ----
function unTridentShape(len){ // tridente de energía (la punta mira a +x, en x=0): contorno oscuro + color + filo blanco
 ctx.lineCap='round';ctx.lineJoin='round';
 const path=()=>{ctx.beginPath();ctx.moveTo(-len,0);ctx.lineTo(7,0);ctx.moveTo(4,-9);ctx.lineTo(-9,-9);ctx.quadraticCurveTo(-18,0,-9,9);ctx.lineTo(4,9)};
 const tips=()=>{for(const y of[-9,0,9]){const x0=y?4:7;ctx.beginPath();ctx.moveTo(x0+11,y);ctx.lineTo(x0-2,y-4.6);ctx.lineTo(x0+1,y);ctx.lineTo(x0-2,y+4.6);ctx.closePath();ctx.stroke();ctx.fill()}};
 ctx.strokeStyle=UN_SEA.edge;ctx.lineWidth=6.6;path();ctx.stroke();
 ctx.strokeStyle=UN_SEA.mid;ctx.lineWidth=3.6;path();ctx.stroke();
 ctx.strokeStyle='#eafdff';ctx.lineWidth=1.2;path();ctx.stroke();
 ctx.strokeStyle=UN_SEA.edge;ctx.lineWidth=2.6;ctx.fillStyle='#d5f6ff';tips();
 ctx.lineCap='butt';ctx.lineJoin='miter'}

function drawUnSkUnder(){ // debajo de todo: zonas de aviso de la lluvia y muro de agua de la jaula
 const un=player&&player.un;if(!un)return;const KR=CHARS.undyne.rain,KC=CHARS.undyne.cage,t=performance.now()/1000;
 ctx.save();ctx.lineCap='round';
 const circ=(x,y,r,w,col)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke()};
 for(const v of un.rain.v){
  for(const x of v.ex)if(!x.done){const R=KR.exR+8*(x.n-2);ctx.setLineDash([12,9]);ctx.lineDashOffset=-t*45;circ(x.x,x.y,R,3,'rgba(225,250,255,'+(0.55+0.25*Math.sin(t*10))+')');ctx.setLineDash([])} // zona de la explosión por convergencia
  for(const p of v.pts){
   if(p.done)continue;const pr=Math.min(1,v.t/p.T),pl=0.5+0.5*Math.sin(t*14),R=KR.R*Math.min(1,0.4+v.t*5);
   const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,R);g.addColorStop(0,'rgba(6,70,120,'+(0.1+0.25*pr)+')');g.addColorStop(1,'rgba(40,175,255,'+(0.2+0.3*pr)+')');
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,R,0,7);ctx.fill();
   circ(p.x,p.y,R,5,'rgba(4,38,63,.45)');circ(p.x,p.y,R,2.6,'rgba(130,230,255,'+(0.75+0.25*pl)+')');
   for(let k=0;k<3;k++){const ph=(t*1.1+k/3)%1;circ(p.x,p.y,R*(0.12+0.88*ph),1.8,'rgba(225,250,255,'+(0.5*(1-ph))+')')} // ondas de agua
   circ(p.x,p.y,Math.max(3,R*(1-pr)),3,'#eafdff'); // anillo que se cierra
   ctx.fillStyle='#eafdff';ctx.strokeStyle=UN_SEA.edge;ctx.lineWidth=2;
   for(let i=0;i<4;i++){const a=t*2.4+i*Math.PI/2,d=R+9-7*pr;ctx.save();ctx.translate(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d);ctx.rotate(a+Math.PI);ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(-4,-5);ctx.lineTo(-1,0);ctx.lineTo(-4,5);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore()}}} // puntas que giran y se cierran
 for(const g of un.cage.c){
  const R=unCageR(g,KC),life=unCageLife(KC,g),al=g.t<KC.appear?0.3+0.55*g.t/KC.appear:g.t>life-KC.fade?Math.max(0,(life-g.t)/KC.fade):1,pal=g.fast?UN_RED:UN_SEA;
  ctx.globalAlpha=al;
  const a0=g.gap+KC.open/2,a1=g.gap+UN_TAU-KC.open/2;
  const wave=(off,amp,sp,w,col)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();for(let i=0;i<=60;i++){const a=a0+(a1-a0)*i/60,rr=R+off+Math.sin(a*14+t*sp)*amp*Math.min(1,Math.sin(Math.PI*i/60)*6);ctx[i?'lineTo':'moveTo'](g.x+Math.cos(a)*rr,g.y+Math.sin(a)*rr)}ctx.stroke()};
  wave(0,3,6,22,'rgba('+pal.glow+',.22)');wave(0,4,7,8,'rgba('+pal.rgb+',.6)');wave(0,4,7,2.5,'#eafdff');wave(-9,3,-9,2,'rgba('+pal.rgb+',.8)');wave(9,3,11,2,'rgba('+pal.rgb+',.8)');
  ctx.fillStyle='#eafdff';for(let i=0;i<22*Q.p;i++){const f=(unRnd(5,i)+t*0.35)%1,a=a0+(a1-a0)*f,rr=R+(unRnd(6,i)-0.5)*24;ctx.beginPath();ctx.arc(g.x+Math.cos(a)*rr,g.y+Math.sin(a)*rr,1.2+1.6*unRnd(8,i),0,7);ctx.fill()} // burbujas que corren por el muro
  ctx.setLineDash([3,9]);ctx.lineDashOffset=-t*30;ctx.strokeStyle='rgba(120,255,180,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(g.x,g.y,R,g.gap-KC.open/2,g.gap+KC.open/2);ctx.stroke();ctx.setLineDash([]) // el hueco: la salida
 }
 ctx.restore()}

function drawUnSkOver(){ // sobre los enemigos: lanzas cayendo / clavadas y tridentes
 const un=player&&player.un;if(!un)return;const KR=CHARS.undyne.rain,KC=CHARS.undyne.cage,t=performance.now()/1000;
 for(const v of un.rain.v)for(const p of v.pts){
  if(p.done){if(p.age>=0.45)continue;const q=1-p.age/0.45;ctx.save();ctx.globalAlpha=Math.min(1,q*2);unGlow(p.x,p.y-20,34,UN_SEA.glow,q);ctx.translate(p.x,p.y+2);ctx.rotate(Math.PI/2+Math.sin(p.age*55)*0.07*q);ctx.translate(-8,0);unSpearShape(60,null);ctx.restore();continue} // clavada, temblando
  const rem=p.T-v.t;if(rem>KR.fall)continue;
  const k=rem/KR.fall,h=k*540;ctx.save();
  unTrail([{x:p.x,y:p.y-h-250},{x:p.x,y:p.y-h-190},{x:p.x,y:p.y-h-130},{x:p.x,y:p.y-h-70},{x:p.x,y:p.y-h-20}],13,UN_SEA,0.9); // estela
  unGlow(p.x,p.y-h,38,UN_SEA.glow,0.6+0.4*(1-k));
  ctx.translate(p.x,p.y-h-8);ctx.rotate(Math.PI/2);ctx.scale(1.3,1.25);unSpearShape(58,null);ctx.restore()}
 for(const g of un.cage.c){
  const R=unCageR(g,KC),life=unCageLife(KC,g),ap=Math.min(1,g.t/KC.appear),al=g.t>life-KC.fade?Math.max(0,(life-g.t)/KC.fade):1,n=KC.n,arc=UN_TAU-KC.open,pal=g.fast?UN_RED:UN_SEA;
  ctx.save();
  for(let i=0;i<n;i++){
   const a=g.gap+KC.open/2+i*arc/(n-1),drop=(1-ap)*(1-ap)*140,x=g.x+Math.cos(a)*R,y=g.y+Math.sin(a)*R;
   ctx.save();ctx.globalAlpha=al*(0.35+0.65*ap);ctx.translate(x,y-drop);
   unGlow(0,0,26,pal.glow,0.55+0.2*Math.sin(t*9+i));
   ctx.rotate(a+Math.PI);
   unTrail([{x:-68,y:Math.sin(t*12+i)*5},{x:-56,y:Math.sin(t*12+i+1)*3},{x:-42,y:0},{x:-28,y:0}],6,pal,0.8);
   unTridentShape(52);ctx.restore()}
  ctx.restore()}
}
function drawUnShield(iv){ // escudo de invulnerabilidad (ulti): burbuja con hexágono y puntas en órbita
 const t=performance.now()/1000,x=player.x,y=player.y,r=player.r+13+Math.sin(t*10)*1.5,fade=Math.min(1,iv/0.4);
 ctx.save();ctx.globalAlpha=fade;ctx.lineJoin='round';
 const g=ctx.createRadialGradient(x,y,player.r*0.8,x,y,r+6);g.addColorStop(0,'rgba(120,255,190,0)');g.addColorStop(1,'rgba(120,255,195,.5)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r+6,0,7);ctx.fill();
 for(const[w,col]of[[6,'rgba(3,45,30,.55)'],[2.6,'#d8ffe9']]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();for(let i=0;i<=6;i++){const a=t*1.4+i*UN_TAU/6;ctx[i?'lineTo':'moveTo'](x+Math.cos(a)*(r+4),y+Math.sin(a)*(r+4))}ctx.stroke()}
 ctx.strokeStyle='rgba(150,255,200,.9)';ctx.lineWidth=2;ctx.setLineDash([10,7]);ctx.lineDashOffset=-t*40;ctx.beginPath();ctx.arc(x,y,r-4,0,7);ctx.stroke();ctx.setLineDash([]);
 ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.arc(x,y,r-1,Math.PI*1.1,Math.PI*1.4);ctx.stroke(); // reflejo de la burbuja
 ctx.fillStyle='#d8ffe9';ctx.strokeStyle='#04221a';ctx.lineWidth=3;ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 const tx='INVULNERABLE '+iv.toFixed(1)+'s';ctx.strokeText(tx,x,y-player.r-30);ctx.fillText(tx,x,y-player.r-30);
 ctx.restore()}

function unChip(y,key,name,frac,rdy,on,txt){
 const x=14;ctx.save();ctx.fillStyle='rgba(10,12,18,.75)';ctx.beginPath();ctx.roundRect(x,y,170,26,8);ctx.fill();
 ctx.fillStyle=on?'rgba(110,255,170,.45)':'rgba(110,200,255,.2)';ctx.beginPath();ctx.roundRect(x+1,y+1,168*Math.max(0.06,Math.min(1,frac)),24,7);ctx.fill();
 ctx.strokeStyle=on||rdy?'#6dd5ff':'rgba(255,255,255,.14)';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x,y,170,26,8);ctx.stroke();
 ctx.fillStyle=rdy||on?'#6dd5ff':'#2a3342';ctx.beginPath();ctx.roundRect(x+4,y+4,18,18,5);ctx.fill();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=rdy||on?'#04202a':'#6b7a8d';ctx.font='bold 12px system-ui';ctx.fillText(key,x+13,y+14);
 ctx.textAlign='left';ctx.fillStyle=rdy||on?'#fff':'#6b7285';ctx.fillText(name,x+28,y+14);
 ctx.textAlign='right';ctx.fillStyle=on?'#c9ffe0':'#8d94a3';ctx.font='11px system-ui';ctx.fillText(txt,x+164,y+14);
 ctx.restore();ctx.textBaseline='alphabetic'}
function unDetHud(){ // tres corazones: cargas de Determinación (el tercero encendido = próxima habilidad potenciada)
 const un=player.un,D=CHARS.undyne.det,t=performance.now()/1000,cx=W/2,cy=H-108;ctx.save();
 for(let i=0;i<D.max;i++){const x=cx+(i-1)*24,on=i<un.det,rdy=un.det>=D.max,k=rdy?1+0.12*Math.sin(t*8):1;
  ctx.save();ctx.translate(x,cy);ctx.scale(k,k);ctx.globalAlpha=on?1:0.35;ctx.fillStyle=on?'#ff4a5a':'#3a2a30';ctx.strokeStyle=on?'#ffd0d4':'rgba(255,255,255,.2)';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(0,8);ctx.bezierCurveTo(-13,-1,-8,-11,0,-4);ctx.bezierCurveTo(8,-11,13,-1,0,8);ctx.fill();ctx.stroke();ctx.restore()}
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 11px system-ui';
 if(un.det>=D.max){ctx.fillStyle='#ff8a94';ctx.fillText('DETERMINACIÓN: próxima habilidad potenciada',cx,cy-20)}
 else if(un.dmgAcc>0){ctx.fillStyle='rgba(255,170,178,.8)';ctx.fillText(Math.round(un.dmgAcc)+' / '+D.per,cx,cy+18)}
 ctx.restore()}
function unChips(){
 unDetHud();
 if(cfg.touch)return;const c=CHARS.undyne,un=player.un,r=un.rain,g=un.cage,rOn=r.v.length>0,gOn=g.c.length>0;
 unChip(H-62,'1','Lluvia',1-r.cd/c.rain.cd,r.cd<=0,rOn&&r.cd>0&&r.cd>c.rain.cd-1.2,r.cd>0?r.cd.toFixed(1)+'s':(player.un.det>=CHARS.undyne.det.max?'LISTA ★':'LISTA'));
 unChip(H-92,'2','Jaula',1-g.cd/c.cage.cd,g.cd<=0,gOn&&g.cd>c.cage.cd-1.2,g.cd>0?g.cd.toFixed(1)+'s':(player.un.det>=CHARS.undyne.det.max?'LISTA ★':'LISTA'))}

// ---- Menu principal (verde) y seleccion de personaje (negra) ----
const WN={pulse:'Picos de hielo',blast:'Espada',itadori:'Puños de energía',jotaro:'Ráfaga Ora Ora',storm:'Rayos desde las manos',osario:'Rayos de calavera',killua:'Yoyo',cab:'Aguijón',orion:'Succión de almas',maz:'Mazos de hierro',ramattra:'Bastón de miniproyectiles',ram:'Cortes de viento',steve:'Espada y arco',maki:'Naginata',choso:'Convergencia',reaper:'Escopetas de mano',barbablanca:'Naginata pesada',undyne:'Lanza acuática',sukuna:'Cortes en el espacio',sanji:'Patadas'};
const PAGE=6,ARW_L={x:14,y:442,w:34,h:68},ARW_R={x:W-48,y:442,w:34,h:68};
const rosterPages=()=>Math.max(2,Math.ceil((KEYS.length+1)/PAGE)); // siempre hay al menos una página con 'próximamente'
const pageOf=k=>Math.max(0,Math.floor(KEYS.indexOf(k)/PAGE));
function turnPage(d){const np=Math.max(0,Math.min(rosterPages()-1,rosterPage+d));if(np!==rosterPage){rosterPage=np;pgT=0;pgDir=d}}
const TAB=i=>{const gap=10,x0=ARW_L.x+ARW_L.w+8,w=(W-2*x0-gap*(PAGE-1))/PAGE;return{x:x0+i*(w+gap),y:426,w,h:100}},BTN_SURV={x:340,y:272,w:280,h:44},BTN_SURVP={x:340,y:322,w:280,h:44},BTN_DEF={x:340,y:372,w:280,h:44},BTN_TEST={x:340,y:422,w:280,h:44},BTN_MODE={x:330,y:546,w:300,h:34},BTN_SET={x:340,y:474,w:280,h:38},BTN_MAP={x:16,y:18,w:250,h:40},BTN_BACK={x:40,y:544,w:150,h:40},BTN_GO={x:730,y:544,w:190,h:40},BTN_RETRY={x:W/2-275,y:494,w:260,h:52},BTN_CHANGE={x:W/2+15,y:494,w:260,h:52};
function modeLabel(m=mode){return m==='test'?'ZONA DE PRUEBAS':plus?'SUPERVIVENCIA +':team?'SUPERVIVENCIA EN EQUIPO':'SUPERVIVENCIA'}
function cycleMode(){if(mode==='survival'&&!plus&&!team)plus=true;else if(mode==='survival'&&plus){plus=false;team=true}else if(mode==='survival'){team=false;mode='test'}else{mode='survival';plus=false;team=false}}
const MAP_CHOICES=['survival','forest','town','castle'];
function mapLabel(m=selectedMap){return m==='forest'?'BOSQUE':m==='town'?'CIUDAD':m==='castle'?'CASTILLO':'COSTA VERDE'}
const inR=r=>mouse.x>=r.x&&mouse.x<=r.x+r.w&&mouse.y>=r.y&&mouse.y<=r.y+r.h;
function setScene(sc){if(sc!=='play')makiSongStop();if(sc!==scene)fadeT=0.4;if(sc==='select'){selT=0;rosterPage=pageOf(selected);pgT=1}scene=sc;const bg=sc==='menu'?'#04050d':sc==='select'?'#000':'#0d0f14';document.body.style.background=bg;document.documentElement.style.background=bg}
function startGame(){if(FS_OK&&!(document.fullscreenElement||document.webkitFullscreenElement))toggleFS();useMap(mode==='test'?'test':selectedMap);reset(selected);mouse.down=false;setScene('play')}
function menuClick(){
 if(scene==='select'&&mapOpen){for(let i=0;i<MAP_R.length;i++)if(inR(MAP_R[i])){mapPick(i);return}if(inR(MAP_BACK))mapOpen=false;return}
 if(scene==='menu'&&recOpen){for(let i=0;i<REC_TB.length;i++)if(inR(REC_TB[i])){recTabSet(i);return}if(inR(REC_BACK)){recOpen=false;return}if(!recPod){if(inR(REC_P0))recPage=Math.max(0,recPage-1);else if(inR(REC_P1))recPage=Math.min(recPages()-1,recPage+1)}return}
 if(scene==='menu'&&playOpen){for(let i=0;i<PL_R.length;i++)if(inR(PL_R[i])){plPick(i);return}playOpen=false;return}
 if(scene==='menu'&&shopOpen){if(slotOp){slotClick();return}if(rouOp){rouClick();return}if(bjOp){bjClick();return}if(chestOp){chestClick();return}if(fragOp){fragClick();return}if(inR(SHOP_BUY)){shopAct();return}if(inR(SHOP_BACK)){shopOpen=false;return}if(shopSlotClick())return;for(let i=0;i<SHOP_TAB_R.length;i++)if(inR(SHOP_TAB_R[i])&&i!==shopTab){shopTab=i;shopSel=0;return}for(let i=shopTop;i<shopItems().length&&i<shopTop+shopVis();i++)if(inR(SHOP_ROW_R(i))){shopSel=i;return}return}
 if(scene==='menu'&&besOpen){if(typeof besClick==='function')besClick();else besOpen=false;return}
 if(achOpen){if(inR(ACH_T0)){achTab=0;achPage=0}else if(inR(ACH_T1)){achTab=1;achPage=0}else if(inR(ACH_T2)){achTab=2;achPage=0}else if(inR(ACH_P0))achPage=Math.max(0,achPage-1);else if(inR(ACH_P1))achPage++;else achOpen=false;return}
 if(scene==='menu'){for(let i=0;i<MN_R.length;i++)if(inR(MN_R[i])){mnSel=i;mnAct(i);break}return}
 for(let sl=0;sl<PAGE;sl++){const idx=rosterPage*PAGE+sl;if(idx<KEYS.length&&inR(TAB(sl)))selected=KEYS[idx]}
 if(inR(ARW_L))turnPage(-1);if(inR(ARW_R))turnPage(1);
 if(inR(BTN_BACK)){setScene('menu');playOpen=true;playSel=mode==='test'?2:team?3:plus?1:0}
 if(inR(BTN_GO))goNext();
 if(inR(BTN_MODE))cycleMode();
}
const deg=r=>Math.round(r*180/Math.PI);
function info(k){ // textos de la ficha: frases cortas, sin números, para que hasta un niño pequeño los entienda
 const c=CHARS[k],S=(t,d)=>({t,d}),V=(t,d)=>({t:'Vida: '+t,d}),UL=(n,d)=>S(n,d+' Aprieta Espacio cuando la barra esté llena.'),
  NP={t:'Sin ayuda automática',d:'No tiene ningún poder que funcione solo.',soon:true},SK={t:'Próximamente',d:'Todavía no tiene poderes especiales.',soon:true};
 if(k==='pulse')return[V('poca','Aguanta poco: mantente lejos de los enemigos.'),S('Picos de hielo','Lanzas picos de hielo hacia donde apuntas.'),
  S(c.comp.name,'Un ayudante pequeño flota a tu lado y dispara a los malos que se acercan.'),SK,
  UL(c.ult.name,'Se llena al acertar picos. Crea un círculo de hielo: los enemigos de dentro van muy lentos y se quedan congelados.')];
 if(k==='blast')return[V('mucha','Aguanta mucho: puede pelear bien cerquita.'),S('Espada','Das tajos con tu espada. Tienes que estar cerca del enemigo.'),
  S('Furia del zorro','Mientras más golpeas, más rápido pegas. Si paras, vuelves a ir normal.'),
  S('[1] Tajo de arco','Lanzas un tajo volador que atraviesa a todos los enemigos. Después hay que esperar un poquito.'),SK,
  UL(c.melee.ult.name,'Se llena al golpear. Tu espada se hace gigante y tú eliges cuándo darle un tajo enorme: ¡mientras más esperas, más fuerte pega!')];
 if(k==='itadori')return[V('mucha','Aguanta bastante: pelea pegado a los enemigos.'),S('Puñetazos','Das dos puñetazos muy rápidos. Llegan poco lejos, así que acércate.'),
  S('Puño Divergente','Cada golpe pega dos veces: primero el puñetazo y después un golpe de energía.'),SK,
  UL(c.ult.name,'Se llena al golpear. El tiempo casi se para y aparece un círculo que se cierra. Haz clic justo cuando termine de cerrarse para pegar muy fuerte. Si fallas, pegas flojito.')];
 if(k==='storm')return[V('media','Pelea de lejos con su tormenta.'),S('Rayos','Lanzas dos rayos a la vez que buscan a los enemigos cercanos y los dejan quietos un momentito.'),NP,S('Torre Tesla [1]','Coloca una torre que los enemigos no ven. Dura 10 s y lanza rayos de 8 de daño. Recarga: 13 s.'),
  UL(c.ult.name,'Se llena al lanzar rayos. Aparece una nube de tormenta que avanza despacito y deja caer rayos sobre los enemigos.')];
 if(k==='osario')return[V('media','Tres calaveras te acompañan y dos disparan de lejos.'),S('Rayos de calavera','Dos calaveras a tus lados disparan rayos azules que atraviesan a los enemigos.'),NP,SK,
  UL(c.ult.name,'Se llena al disparar. Una calavera gigante carga un rayo enorme y lo dispara. ¡Atraviesa todo!')];
 if(k==='cab')return[V('media','Sus golpes llegan poco lejos: pelea cerquita.'),S('Aguijón','Das tajos muy rápidos con tu aguijón. Tienes que estar muy cerca.'),
  S('Sistema de Alma','Cada golpe te da Alma. El Alma se gasta con las habilidades [1] y [2].'),
  S('[1] Concentrar  ·  [2] Sombra','[1] Con el Alma llena te curas, pero no puedes moverte y te hacen más daño. [2] Gastas un poco de Alma y lanzas una sombra que atraviesa a los enemigos.'),
  UL(c.ult.name,'Se llena al golpear. Lanzas un rugido que empuja a los enemigos y borra sus disparos. Mientras rugues, nada te hace daño.')];
 if(k==='killua')return[V('media','Es muy rápido: esquiva y no te quedes quieto.'),S('Yoyo','Lanzas un yoyo que golpea al enemigo y vuelve a ti. ¡Y golpea otra vez al volver!'),NP,S('Rayo asesino [1]','Un rayo que salta hasta 5 enemigos (13 de daño, 1 menos por salto) y los electrifica. Si vuelve a tocar a uno electrificado, suma 6. Recarga: 7 s.'),
  UL(c.ult.name,'Se llena al golpear. Todo el mundo va lento, pero tú corres rapidísimo y nada te hace daño. Al final, los enemigos que tocaste reciben muchos golpes.')];
 if(k==='orion')return[V('media','Pelea de cerca y daña a muchos enemigos a la vez.'),S('Succión de almas','Mantén el clic y dañas a todos los enemigos que tengas delante. ¡Y te curas un poco!'),NP,
  S('[1] Bola de humo','Te vuelves una bola de humo un ratito: dañas a los de alrededor, los disparos te atraviesan y corres más. Después hay que esperar.'),
  UL(c.ult.name,'Se llena al hacer daño. Te haces gigante y atraes a los enemigos como un agujero negro. Al final los lanzas lejos.')];
 if(k==='maz')return[V('mucha','Aguanta mucho pero es lento. Castiga al que se acerca.'),S('Mazos de hierro','Mantén el clic y golpeas el suelo con dos mazos. Pegan fuerte a todos los que estén cerca y los empujan.'),NP,
  S('[1] '+c.fury.name,'Un aura morada te envuelve y tus mazos golpean más rápido. Después hay que esperar.'),
  UL(c.ult.name,'Se llena al golpear. Saltas por el aire y caes con un golpe enorme que empuja y deja quietos a los enemigos. Mientras saltas, nadie te puede dañar.')];
 if(k==='ramattra')return[V('mucha','Aguanta mucho y dispara desde media distancia.'),S('Bastón','Mantén el clic y tu bastón dispara muchos proyectiles pequeñitos.'),NP,
  S('[1] '+c.titan.name,'Te haces grande y cambias el bastón por dos puños enormes que empujan a los enemigos. Pero también es más fácil que te peguen.'),
  UL(c.ult.name,'Se llena al acertar proyectiles. Aparece un gran charco de veneno que frena y daña a los enemigos, y te vuelves Titán. Del suelo salen rayos.')];
 if(k==='ram')return[V('media','Ataca de lejos y esquiva muy bien.'),S('Cortes de viento','Mantén el ataque: lanzas dos cortes verdes y un tercero más grande. Atraviesan a los enemigos.'),
  S('Sin ayuda automática','Lo importante es apuntar bien y lanzar los tres cortes.'),
  S('[1] Paso Aéreo  ·  [2] El Huma','[1] Das un salto rápido y esquivas los ataques. [2] Cristales de viento te protegen de los golpes un ratito. Después hay que esperar.'),
  UL(c.ult.name,'Se llena al acertar cortes. Por un rato, nada te puede hacer daño, y puedes moverte y atacar como siempre.')];
 if(k==='choso')return[V('media','Dispara de lejos usando su sangre.'),S('Esfera de sangre','Disparas una bolita de sangre hacia donde apuntas con el mouse.'),
  S('Medidor de sangre','Cada bolita que acierta llena un poco el medidor. Esa sangre sirve para la habilidad [2].'),
  S('[2] '+c.bp.name,'Mantén [2] para cargar un rayo de sangre y suelta para dispararlo. Es muy rápido, llega lejísimos y atraviesa a todos. Mientras cargas vas más lento y no puedes disparar bolitas.'),
  UL(c.ult.name,'Se llena al acertar bolitas. El mundo se frena un momento y se forma una bola de sangre que lanza picos para todos lados.')];
 if(k==='maki')return[V('poca','Es rápida, pero no dejes que la rodeen.'),S('Naginata','Das tajos rápidos con una lanza larga. Llega más lejos que un puñetazo.'),NP,
  S('[1] '+c.mk.name,'Sales corriendo hacia donde apuntas y golpeas a todos los que atraviesas.'),
  UL(c.melee.ult.name,'Se llena al golpear. Se ve una escena especial y Maki despierta: queda mucho más fuerte hasta que termine la partida. Solo se puede usar una vez.')];
 if(k==='sukuna')return[V('media','Ataca desde lejos: mantén el clic y aparecen cortes justo donde apuntas.'),S('Desmantelar','Cada corte cae en el punto donde clickeas, tras un instante de aviso, y daña a todo lo que toque. Los cortes terminan en punta fina.'),S(CHARS.sukuna.passive.name,'Cada 5 impactos ganas una Marca de ejecución. Con 3 marcas, tu siguiente habilidad ofensiva ([1] o ulti) pega un 30% más y deja marcados a los enemigos que golpea; al derrotar a uno marcado recuperas un 15% de tu vida. Las marcas se gastan al usarla.'),S('[1] '+CHARS.sukuna.big.name,'Un corte mucho más grande y con más daño, también donde apuntas. Tarda un poco más en caer y se recarga.'),
  UL(CHARS.sukuna.ult.name,'Se llena al cortar. Forma despacio una flecha gigante de fuego (apuntas con el mouse) y la dispara: arrasa con todo a su paso.')];
 if(k==='sanji')return[V('media','Pelea de cerca a puras patadas. Mantén el clic para encadenarlas.'),S('Combo de patadas','Una patada horizontal rápida, una ascendente que levanta a los enemigos chicos y un giro que golpea a todos alrededor.'),NP,
  S('[1] Diable Jambe','Prende fuego a su pierna por un ratito: las patadas queman y la tercera llega más lejos y explota. Después hay que esperar.'),
  UL(CHARS.sanji.ult.name,'Se llena al golpear. Junta fuego azul en la pierna, sale disparado hacia tu mouse, patea sin parar y remata con una explosión azul. Mientras dura no le pueden hacer daño.')];
  if(CH_EXT[k])return CH_EXT[k].info(V,S,UL,c);
  if(k==='barbablanca')return[V('mucha','Es lento pero aguanta mucho. Pelea de cerca con su naginata gigante.'),S('Naginata','Cada vez que atacas haces dos tajos anchos y, de remate, una estocada larga hacia el frente que atraviesa a todos los enemigos del camino.'),NP,SK,
  UL(c.ult.name,'Se llena al golpear. Levanta el mar: dos olas gigantes cruzan toda la pantalla, una desde cada lado, y pegan fuertísimo. ¡Si un enemigo queda en el medio, recibe las dos!')];
 if(k==='undyne')return[V('media','Lanza desde lejos. Si te rodean, muévete: no es de pelear de cerca.'),S('Lanza acuática','Lanzas una lanza azul en línea recta. Atraviesa al primer enemigo y puede pegarles también a los que están detrás. Si le pegas varias veces seguidas al mismo enemigo, tus siguientes lanzas vuelan cada vez más rápido; si cambias de enemigo, vuelve a ir normal.'),
  S('Determinación','Por cada 50 de daño que recibes ganas un corazón. Con 3, tu próxima habilidad es más fuerte: la Lluvia suelta más lanzas y la Jaula se cierra el doble de rápido. Después se vacían.'),
  S('[1] Lluvia de Lanzas  ·  [2] Jaula de Tridentes','[1] Marca de 3 a 5 lugares del suelo y, tras un aviso, caen lanzas del cielo. Si varias caen juntas, hacen una explosión de agua. [2] Rodea al enemigo más cercano a tu mouse con tridentes que se van cerrando: tiene tiempo de huir por el hueco, pero si los atraviesa recibe daño y un empujón.'),
  UL(c.ult.name,'Se llena al acertar lanzas. ¡Eres invulnerable los primeros 3 segundos! Clavas tu lanza y aparece un círculo verde que marca a los enemigos cercanos. Después caen lanzas que los persiguen, pero no apuntan justo a donde están ahora: si cambian de dirección, las esquivan.')];
 if(k==='reaper')return[V('media','Sus escopetas llegan poco lejos: acércate para pegar fuerte.'),S('Escopetas','Dos escopetas disparan una después de otra. Mientras más cerca estés, más pegan.'),NP,
  S('[1] Forma Espectral  ·  [2] Paso de Sombra','[1] Te vuelves como un fantasma un ratito: nada te hace daño y atraviesas las paredes, pero no puedes disparar. [2] Mantén apretado para marcar un lugar con el mouse y suelta: ¡Reaper aparece allí!'),
  UL(c.ult.name,'Se llena al acertar disparos. Reaper gira y dispara con las dos escopetas hacia todos lados. Las paredes paran los disparos.')];
 if(k==='steve')return[V('mucha','Aguanta bien pegado a los enemigos.'),S('Espada y arco que evolucionan','Empiezas con espada de madera y arco simple. Cada enemigo que cae te da EXP para mejorarlos.'),NP,
  S('[1] Cambiar  ·  [2] Poción  ·  [3] Mejorar','[1] Cambias entre espada y arco. [2] Poción sorpresa: fuerza, velocidad o curación. [3] Mejora el arma que tienes en la mano: espada de madera → piedra → hierro → diamante, o arco → arco rápido → ballesta de 3 flechas → ballesta perforante.'),
  UL(c.ult.name,'Se llena al golpear y al acertar flechas. Aparece un Warden que te sigue, te protege y pelea por ti a puñetazos. Se queda hasta que lo derroten.')];
 return[V('mucha','Aguanta bien pegado a los enemigos.'),S('Ora Ora','Das puñetazos rapidísimos. Cada cuatro golpes sale uno más fuerte que empuja.'),
  S(c.pas.name,'Si un enemigo te va a pegar de cerca, Star Platinum lo para, lo golpea y lo manda lejos. Después hay que esperar un poquito.'),SK,
  UL(c.ult.name,'Se llena al golpear. Paras el tiempo: los enemigos y sus disparos se quedan congelados. Tus golpes se juntan y, cuando el tiempo vuelve, ¡explotan todos a la vez!')];
}
function wrapText(txt,x,y,maxW,lh){
 let line='';for(const w of txt.split(' ')){const test=line?line+' '+w:w;
  if(ctx.measureText(test).width>maxW&&line){ctx.fillText(line,x,y);line=w;y+=lh}else line=test}
 ctx.fillText(line,x,y);
}
