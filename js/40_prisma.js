// ---- PRISMA (charId 'prisma'): básico = rayo cargado (dibujo del rayo de Choso, en rubí y más grueso) · ulti = se quita el visor ----
const PZ_PAL=['#5c0a12','#9b111e','#ffecee','rgba(255,232,234,.95)','rgba(155,17,30,0)'];
const pzInit=()=>({cg:0,ch:false,cd:0,beams:[],ult:{charge:0,ph:'',t:0,tk:0,i:0,hit:new Map()}});
const pzUltHeld=()=>keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight;
function pzSee(x,y){const dx=x-player.x,dy=y-player.y,d=Math.hypot(dx,dy);for(let s=8;s<d;s+=12)if(solidAt(player.x+dx*s/d,player.y+dy*s/d))return false;return true}
function pzCharge(n){const U=player.ext.ult;U.charge=Math.min(CHARS.prisma.ult.max,U.charge+n)}
// PASIVA «Reacción cinética»: 3 impactos del rayo desestabilizan; el siguiente impacto pega más
const PZ_PAS={hits:3,keep:4,bonus:0.5,stun:0.7,big:28};
function pzHit(e,dmg){
 const P=PZ_PAS,mark=!!e.pzMark,d=xhHit(e,Math.round(dmg*(mark?1+P.bonus:1)),mark?'#ffe066':'#d93a48');
 if(!(d>0))return d;
 if(mark){e.pzMark=false;e.pzN=0;e.pzT=0;rings.push({x:e.x,y:e.y,t:0,max:0.35,r0:8,r1:e.r+55,col:'255,224,102',w:7});burst(e.x,e.y,'#ffe066',14);shake=Math.max(shake,6);return d}
 e.pzN=(e.pzN||0)+1;e.pzT=P.keep;
 if(e.pzN>=P.hits){e.pzMark=true;if(e.r<P.big)xhStun(e,P.stun);rings.push({x:e.x,y:e.y,t:0,max:0.3,r0:e.r+34,r1:e.r,col:'255,224,102',w:4})} // grandes y jefes: sin aturdir
 return d;
}
function pzMarks(t){
 ctx.save();ctx.lineCap='round';
 for(const e of enemies){
  if(!xhAlive(e)||!(e.pzN>0))continue;
  if(e.pzMark){ctx.strokeStyle='#ffe066';ctx.lineWidth=3;
   for(let i=0;i<3;i++){const q=t*6+i*2.094;ctx.beginPath();ctx.arc(e.x,e.y,e.r+7+2*Math.sin(t*20+i),q,q+1.2);ctx.stroke()}}
  for(let i=0;i<PZ_PAS.hits;i++){const x=e.x+(i-1)*12,y=e.y-e.r-14;ctx.fillStyle=i<e.pzN?(e.pzMark?'#ffe066':'#e8646f'):'rgba(45,10,14,.7)';ctx.beginPath();ctx.moveTo(x,y-6);ctx.lineTo(x+5,y);ctx.lineTo(x,y+6);ctx.lineTo(x-5,y);ctx.fill()}
 }
 ctx.restore();
}
function pzFire(z){
 const B=CHARS.prisma.beam,p=z.cg/B.tMax,a=player.ang,ux=Math.cos(a),uy=Math.sin(a),x=player.x+ux*player.r*0.8,y=player.y+uy*player.r*0.8;
 let L=B.range;for(let d=0;d<=B.range;d+=8)if(solidAt(x+ux*d,y+uy*d)){L=Math.max(0,d-8);break}
 z.beams.push({x,y,ux,uy,len:0,max:L,w:B.w*(0.75+0.5*p),dmg:B.dmgMin+(B.dmgMax-B.dmgMin)*p,hs:new Set(),done:false,fade:0,pal:PZ_PAL});
 z.cd=B.recover+0.45*(1-p);z.cg=0;rings.push({x,y,t:0,max:0.3,r0:8,r1:45+45*p,col:'200,40,55',w:6});burst(x,y,'#d93a48',8+Math.round(10*p));player.vx-=ux*160*p;player.vy-=uy*160*p;stats.shots++;shake=Math.max(shake,3+5*p);sfxTone(1300+p*500,170,0.3,0.18,'sawtooth');sfxHiss('highpass',2500,8000,0.25,0.16,1);
}
function pzUpdate(dt){
 const z=player&&player.ext;if(charId!=='prisma'||!z||!player.health.alive)return;
 const B=CHARS.prisma.beam,u=CHARS.prisma.ult,U=z.ult;z.cd-=dt*upAtkSpeed();
 for(const e of enemies){if(e.pzT>0&&(e.pzT-=dt)<=0){e.pzN=0;e.pzMark=false}}
 for(const b of z.beams){
  if(b.done){b.fade+=dt;continue}
  b.len=Math.min(b.max,b.len+B.speed*dt);
  for(const e of enemies){
   if(!xhAlive(e)||b.hs.has(e))continue;
   const dx=e.x-b.x,dy=e.y-b.y,s=Math.max(0,Math.min(b.len,dx*b.ux+dy*b.uy));
   if(Math.hypot(dx-b.ux*s,dy-b.uy*s)<e.r+b.w){b.hs.add(e);if(pzHit(e,b.dmg)>0){stats.hits++;pzCharge(u.perHit);burst(e.x,e.y,'#9b111e',7)}}
  }
  if(b.len>=b.max)b.done=true;
 }
 z.beams=z.beams.filter(b=>b.fade<0.45);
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
    xhHit(e,dmg,'#e8646f');burst(e.x,e.y,'#d93a48',3);
   }
  }
  shake=Math.max(shake,3+5*U.t/u.dur);
  if(U.i>=u.ticks){U.ph='';z.cd=0.3}
  return;
 }
 if(U.charge>=u.max&&pzUltHeld()){U.ph='on';U.t=U.tk=U.i=0;U.charge=0;U.hit.clear();z.ch=false;sfxUlt();rings.push({x:player.x,y:player.y,t:0,max:0.4,r0:20,r1:140,col:'200,40,55',w:6});return}
 if(z.ch){if(mouse.down)z.cg=Math.min(B.tMax,z.cg+dt*upAtkSpeed());
  if(!mouse.down||z.cg>=B.tMax){z.ch=false;pzFire(z)}}
 else if(mouse.down&&z.cd<=0){z.ch=true;z.cg=0}
}
function pzGlow(x,y,R,al){const g=ctx.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,'rgba(255,255,255,'+al+')');g.addColorStop(0.35,'rgba(232,100,111,'+al*0.8+')');g.addColorStop(1,'rgba(155,17,30,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.fill()}
function pzLine(pts,w,col){ctx.lineWidth=w;ctx.strokeStyle=col;ctx.beginPath();for(const p of pts)ctx.lineTo(p[0],p[1]);ctx.stroke()}
function pzBeam(b,t){ // base: rayo de Choso en rubí; encima, latido, dos hebras en espiral, anillos que viajan y destellos
 const k=b.done?Math.max(0,1-Math.max(0,b.fade-0.2)/0.25):1,w=b.w*(1+0.16*Math.sin(t*48)),a=Math.atan2(b.uy,b.ux);
 drawBloodBeam(Object.assign({},b,{w}),k);
 ctx.save();ctx.translate(b.x,b.y);ctx.rotate(a);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=k;
 for(const ph of[0,Math.PI]){const pts=[];for(let d=0;d<=b.len;d+=14)pts.push([d,Math.sin(d*0.055-t*34+ph)*w*1.5*Math.min(1,d/90)*k]);pzLine(pts,3,ph?'#f5a3aa':'#9b111e')}
 ctx.strokeStyle='#ffecee';ctx.lineWidth=2.5;
 for(let d=(t*950)%130;d<b.len;d+=130){ctx.beginPath();ctx.ellipse(d,0,w*0.5,w*2*k,0,0,7);ctx.stroke()}
 pzGlow(0,0,w*3.2,0.9);pzGlow(b.len,0,w*(3.5+Math.sin(t*30)),0.95);
 for(let i=0;i<9;i++){const q=i*0.698+t*7,r=w*(2+2.2*((t*5+i*0.31)%1));pzLine([[b.len+Math.cos(q)*w,Math.sin(q)*w],[b.len+Math.cos(q)*r,Math.sin(q)*r]],2.5,'#e8646f')}
 ctx.restore();
}
function pzCone(U,u,x,y,a,t){ // abanico: se abre de golpe, con chorros, ondas que avanzan y bordes eléctricos
 const k=Math.max(0,Math.min(1,(u.dur-U.t)/0.3)),open=easeOut(Math.min(1,U.t/0.22)),grow=U.t/u.dur,h=u.arc/2,R=u.range*open,N=48,pts=[];
 for(let i=0;i<=N;i++){const q=a-h+u.arc*i/N;let d=0;while(d<R&&!solidAt(x+Math.cos(q)*(d+16),y+Math.sin(q)*(d+16)))d+=16;d=Math.min(d,R);pts.push([x+Math.cos(q)*d,y+Math.sin(q)*d,d,q])}
 const shape=()=>{ctx.beginPath();ctx.moveTo(x,y);for(const p of pts)ctx.lineTo(p[0],p[1]);ctx.closePath()};
 ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=k;
 ctx.save();shape();ctx.clip();
 const g=ctx.createRadialGradient(x,y,0,x,y,u.range);g.addColorStop(0,'rgba(255,236,238,.98)');g.addColorStop(0.2,'rgba(210,45,60,.9)');g.addColorStop(0.65,'rgba(155,17,30,.75)');g.addColorStop(1,'rgba(92,10,18,.45)');
 ctx.fillStyle=g;ctx.fillRect(x-u.range,y-u.range,u.range*2,u.range*2);
 const ray=(q,half,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(q-half)*u.range,y+Math.sin(q-half)*u.range);ctx.lineTo(x+Math.cos(q+half)*u.range,y+Math.sin(q+half)*u.range);ctx.fill()};
 for(let i=0;i<11;i++){const q=a-h+u.arc*(i+0.5)/11+Math.sin(t*9+i*2.4)*0.05,m=0.6+0.4*Math.sin(t*23+i*5);ray(q,0.035*m+0.02*grow,'rgba(232,100,111,.55)');ray(q,0.012*m,'rgba(255,255,255,.9)')}
 ray(a,0.09+0.05*grow+0.015*Math.sin(t*40),'rgba(255,236,238,.75)');
 for(let i=0;i<6;i++){const s=(t*1.7+i/6)%1;ctx.globalAlpha=k*(1-s);ctx.strokeStyle='#ffecee';ctx.lineWidth=5+22*grow*(1-s);ctx.beginPath();ctx.arc(x,y,s*u.range+10,a-h,a+h);ctx.stroke()}
 ctx.globalAlpha=k;
 for(let i=0;i<40;i++){const q=a-h+u.arc*((i*0.618)%1),d=((t*(1.3+(i%5)*0.2)+i*0.137)%1)*u.range,c=Math.cos(q),n=Math.sin(q);pzLine([[x+c*d,y+n*d],[x+c*(d+55),y+n*(d+55)]],3,'#fff')}
 ctx.restore();
 for(const p of[pts[0],pts[N]]){const z=[[x,y]],c=Math.cos(p[3]),n=Math.sin(p[3]),f=Math.floor(t*30);
  for(let d=30;d<p[2];d+=30){const j=Math.sin(d*12.9+f*7.3)*14;z.push([x+c*d-n*j,y+n*d+c*j])}z.push([p[0],p[1]]);pzLine(z,11,'rgba(155,17,30,.6)');pzLine(z,4,'#ffecee')}
 for(let i=2;i<N;i+=5)pzGlow(pts[i][0],pts[i][1],24+14*Math.sin(t*25+i),0.8*k);
 pzGlow(x,y,player.r*(3+grow*1.5+0.3*Math.sin(t*35)),k);
 for(let i=0;i<10;i++){const q=i*0.628+t*5,r=player.r*(2.4+1.6*((i*0.37+t*6)%1));pzLine([[x,y],[x+Math.cos(q)*r,y+Math.sin(q)*r]],3,'#ffecee')}
 if(U.t<0.35){const s=U.t/0.35;pzGlow(x,y,60+260*s,1-s);ctx.globalAlpha=1-s;ctx.strokeStyle='#fff';ctx.lineWidth=12*(1-s);ctx.beginPath();ctx.arc(x,y,30+220*s,0,7);ctx.stroke()}
 ctx.globalAlpha=1;
}
function pzDraw(){
 const z=player&&player.ext;if(charId!=='prisma'||!z||!player.health.alive)return;
 const u=CHARS.prisma.ult,U=z.ult,a=player.ang,t=performance.now()/1000,x=player.x+Math.cos(a)*player.r*0.8,y=player.y+Math.sin(a)*player.r*0.8;
 for(const b of z.beams)pzBeam(b,t);
 pzMarks(t);
 ctx.save();
 if(z.ch){const p=z.cg/CHARS.prisma.beam.tMax,R=12+24*p,g=ctx.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,'rgba(255,236,238,.95)');g.addColorStop(0.45,'rgba(155,17,30,.6)');g.addColorStop(1,'rgba(155,17,30,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.fill();
  ctx.setLineDash([14,12]);ctx.lineDashOffset=-t*140;ctx.strokeStyle='rgba(225,85,98,'+(0.25+0.45*p)+')';ctx.lineWidth=1.5+2.5*p;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*420,y+Math.sin(a)*420);ctx.stroke()}
 if(U.ph==='on')pzCone(U,u,x,y,a,t);
 ctx.restore();
}
function ciclopeOrb(e,alpha){ // top-down: cowl rubí con aletas, visor frontal y desprendimiento en ulti (misma paleta)
 const r=e.r,off=!!(player.ext&&player.ext.ult.ph==='on');
 ctx.save();ctx.globalAlpha=alpha==null?1:alpha;ctx.translate(e.x,e.y);ctx.rotate(player.ang);

 // 1. Aletas laterales (rompen el círculo en top-down sin perder la paleta rubí)
 ctx.fillStyle='#fad30f';ctx.strokeStyle='#1d3cdb';ctx.lineWidth=Math.max(1.8,r*0.09);ctx.lineJoin='round';
 for(const s of[-1,1]){
  ctx.beginPath();
  ctx.moveTo(-r*0.32,s*r*0.78);
  ctx.lineTo(r*0.18,s*r*1.16);
  ctx.lineTo(r*0.38,s*r*0.66);
  ctx.closePath();ctx.fill();ctx.stroke();
 }

 // 2. Base del orbe con cel-shading en 2 tonos (sin degradado borroso)
 ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);
 ctx.fillStyle='#1f3aed';ctx.fill();
 ctx.save();ctx.clip();
 ctx.fillStyle='#1f3aed';
 ctx.beginPath();ctx.arc(-r*0.26,r*0.28,r*1.04,0,Math.PI*2);ctx.fill();
 // Franja superior sutil del casco (compatible con todos los navegadores)
 ctx.fillStyle='#f5c61b';
 ctx.fillRect(-r*0.85,-r*0.22,r*1.35,r*0.44);
 ctx.restore();

 // Contorno limpio del orbe
 ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);
 ctx.strokeStyle='#22040a';ctx.lineWidth=Math.max(2,r*0.1);ctx.stroke();

 // 3. Visor frontal (mantiene los 3 cristales en formato más compacto y legible)
 const visor=()=>{
  ctx.save();
  ctx.fillStyle='#22040a';ctx.strokeStyle='#ffecee';ctx.lineWidth=Math.max(1.2,r*0.05);
  ctx.beginPath();
  ctx.moveTo(r*0.28,-r*0.72);
  ctx.lineTo(r*0.98,-r*0.42);
  ctx.lineTo(r*0.98,r*0.42);
  ctx.lineTo(r*0.28,r*0.72);
  ctx.closePath();ctx.fill();ctx.stroke();

  ctx.fillStyle='#ff5a6a';
  for(const s of[-1,0,1]){
   ctx.beginPath();
   for(let i=0;i<6;i++){
    const ang=i*1.047,px=r*0.66+Math.cos(ang)*r*0.14,py=s*r*0.33+Math.sin(ang)*r*0.14;
    if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
   }
   ctx.closePath();ctx.fill();
  }
  ctx.restore();
 };

 if(off){
  // Ojos descubiertos durante la ulti
  ctx.fillStyle='#ffecee';ctx.shadowColor='#9b111e';ctx.shadowBlur=16;
  for(const s of[-1,1]){ctx.beginPath();ctx.arc(r*0.62,s*r*0.3,r*0.19,0,Math.PI*2);ctx.fill()}
  ctx.shadowBlur=0;
  // Visor flotando a un costado
  ctx.translate(-r*1.7,r*0.9);ctx.rotate(0.5);visor();
 }else{
  visor();
 }

 ctx.restore();
}
function pzHud(){ // barra de la ulti: inclinada, segmentada, con gema; brilla cuando está lista o activa
 const z=player&&player.ext;if(charId!=='prisma'||!z)return;
 const u=CHARS.prisma.ult,U=z.ult,on=U.ph==='on',k=on?1-U.t/u.dur:U.charge/u.max,full=!on&&k>=1,t=performance.now()/1000;
 const w=340,h=22,x=W/2-w/2+16,y=H-48,sk=10;
 const bar=(x0,ww)=>{ctx.beginPath();ctx.moveTo(x0+sk,y);ctx.lineTo(x0+ww+sk,y);ctx.lineTo(x0+ww,y+h);ctx.lineTo(x0,y+h);ctx.closePath()};
 ctx.save();
 if(full||on){ctx.shadowColor='#d12a3a';ctx.shadowBlur=18+8*Math.sin(t*8)}
 ctx.fillStyle='rgba(30,6,9,.92)';bar(x,w);ctx.fill();ctx.shadowBlur=0;
 ctx.save();bar(x,w);ctx.clip();
 const g=ctx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#5c0a12');g.addColorStop(0.6,'#9b111e');g.addColorStop(1,'#ff5a6a');
 ctx.fillStyle=g;ctx.fillRect(x,y,(w+sk)*k,h);
 ctx.beginPath();ctx.rect(x,y,(w+sk)*k,h);ctx.clip();
 ctx.fillStyle='rgba(255,255,255,.22)';for(let i=-1;i<12;i++){const sx=x+i*34+(t*60)%34;ctx.beginPath();ctx.moveTo(sx+sk,y);ctx.lineTo(sx+sk+12,y);ctx.lineTo(sx+12,y+h);ctx.lineTo(sx,y+h);ctx.fill()}
 ctx.restore();
 ctx.strokeStyle='rgba(30,6,9,.8)';ctx.lineWidth=2;for(let i=1;i<10;i++){ctx.beginPath();ctx.moveTo(x+w*i/10+sk,y);ctx.lineTo(x+w*i/10,y+h);ctx.stroke()}
 ctx.strokeStyle=full?'#fff':'#8a4a50';ctx.lineWidth=2.5;bar(x,w);ctx.stroke();
 const cx=x-16,cy=y+h/2,R=19+(full?2*Math.sin(t*8):0);
 ctx.fillStyle=full||on?'#ff5a6a':'#4a0810';ctx.strokeStyle='#ffecee';ctx.beginPath();for(let i=0;i<6;i++)ctx.lineTo(cx+Math.cos(i*1.047)*R,cy+Math.sin(i*1.047)*R);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 13px system-ui';ctx.lineWidth=4;ctx.strokeStyle='rgba(24,3,6,.85)';
 const label=on?u.name:full?u.name+'  ·  ESPACIO':u.name+'  '+Math.floor(k*100)+'%';
 ctx.strokeText(label,x+w/2+sk/2,cy+1);ctx.fillStyle='#fff';ctx.fillText(label,x+w/2+sk/2,cy+1);
 ctx.restore();
}
regChar('prisma',{arma:'Rayo del visor',datos:{name:'Ciclope',color:'#9b111e',hp:120,speed:230,pz:true,w:{dmg:0,rate:0,speed:0,range:0,pellets:1,spread:0,r:0},
  beam:{tMax:0.9,dmgMin:16,dmgMax:40,w:17,speed:3200,range:1100,recover:0.3},
  ult:{name:'CALIFORNIA',max:100,perHit:8,arc:105*Math.PI/180,range:850,dur:3,ticks:18,total:270,theme:{fill:'#9b111e',hot:['#ffecee','#d93a48'],name:'#e8646f',textFull:'#1f0205'}}},
 init:pzInit,update:pzUpdate,draw:pzDraw,hud:pzHud,orb:ciclopeOrb,
 info:(V,S,UL,c)=>[V('media','Dispara de lejos con el rayo de su visor.'),S('Rayo cargado','Mantén el clic para cargar y suelta para disparar un rayo carmesí que atraviesa a todos.'),
   S('Pasiva: Reacción cinética','Cada 3 impactos del rayo desestabilizan al enemigo y el siguiente le pega 50% más. Los grandes no se aturden.'),
   UL(c.ult.name,'Se llena al golpear. Se quita el visor y libera un abanico de 105° que hace cada vez más daño (270 en total).')]});
