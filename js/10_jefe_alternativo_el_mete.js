// ---- Jefe alternativo: EL METEORÓLOGO (tormenta eléctrica · tornados · terremoto · ventisca) ----
const MT_TELE=[0.9,0.95,1.15,0.85],MT_NEAR=250,MT_FAR=370,
 MT_MOVE={throw:150,throwT:0.5,drift:40}, // IGUAL que el CLIMA TEMPESTUOSO del mago eléctrico: se lanza hacia delante y luego avanza despacio
 MT_STORM={r:210,dur:7,tick:1.1,warn:0.7,sr:70,dmg:10},
 MT_TORN={r:68,dur:7,tick:0.45,dmg:7,pull:140,pullR:3},
 MT_QUAKE={dur:3.4,shake:34,tick:0.42,warn:0.75,fr:90,dmg:3,spread:430},
 MT_BLIZ={dur:6.5,push:200,ramp:0.8,rot:0.3};
const DIS={storm:{name:'TORMENTA ELÉCTRICA',col:'#9fd4ff'},tornado:{name:'TORNADO',col:'#e3e8ee'},quake:{name:'TERREMOTO',col:'#ffb066'},blizzard:{name:'VENTISCA',col:'#d6f1ff'}},
 MT_KINDS=['storm','tornado','quake','blizzard'],MT_ICON=['⚡','🌪','🌋','❄'];
const hz=[]; // desastres naturales activos

function hzAdd(type,e,a,r,dur){
 const A=bossArea(e),h={type,ox:e.x,oy:e.y,a,x:e.x,y:e.y,A,r:r*A,t:0,dur,enr:e.bo.enr,tk:type==='storm'?0.6:0,sd:Math.random()*1e6|0,mk:[],fx:[],cr:[],rs:Math.random()<0.5?1:-1};
 hz.push(h);banner={t:1.6,max:1.6,text:'¡'+DIS[type].name+'!',col:DIS[type].col};return h;
}
function hzMove(h){ // mismo movimiento que la nube del mago eléctrico: lanzamiento + avance lento en línea recta
 const d=MT_MOVE.throw*easeOut(Math.min(1,h.t/MT_MOVE.throwT))+MT_MOVE.drift*h.t;
 h.x=clamp(h.ox+Math.cos(h.a)*d,AR.x0,AR.x1);h.y=clamp(h.oy+Math.sin(h.a)*d,AR.y0,AR.y1);
}
function hzShove(e,sx,sy){ // empuje en pasos cortos para no atravesar paredes
 const n=Math.max(1,Math.ceil(Math.hypot(sx,sy)/10));
 for(let i=0;i<n;i++){e.x=clamp(e.x+sx/n,e.r,WW-e.r);e.y=clamp(e.y+sy/n,e.r,WH-e.r);pushOut(e)}
}

function meteoAI(e,dt,d,ux,uy){
 const b=e.bo,t=e.t,enr=e.health.hp<e.health.max*0.5,sp=t.speed*(enr?1.3:1);let vx=0,vy=0;b.t+=dt;
 if(enr&&!b.enr){b.enr=true;e.color='#8a5cff';banner={t:1.6,max:1.6,text:'¡EL METEORÓLOGO SE ENFURECE!',col:'#b9a6ff'};shake=Math.max(shake,10)}
 if(b.shown>e.health.hp)b.shown=Math.max(e.health.hp,b.shown-e.health.max*0.25*dt);else b.shown=e.health.hp;
 if(b.ph==='move'){ // mantiene la distancia: se acerca si estás lejos, retrocede si te acercas y si no, te rodea
  b.sd=b.sd||1;if(Math.random()<dt*0.5)b.sd=-b.sd;
  const q=pathDir(e,ux,uy);
  if(d>MT_FAR){vx=q[0]*sp;vy=q[1]*sp}
  else if(d<MT_NEAR){vx=-ux*sp;vy=-uy*sp}
  else{vx=-uy*b.sd*sp*0.7;vy=ux*b.sd*sp*0.7}
  b.cd-=dt;
  if(d<e.r+player.r+6&&e.atk<=0&&!bossTouchImmune()){e.atk=1;hurtPlayer(t.dmg,e)}
  if(b.cd<=0){b.ph='tele';b.t=0;b.kind=b.n++%4;b.dir=Math.atan2(uy,ux);b.wa=Math.random()*6.283}
 }else if(b.ph==='tele'){
  const dur=MT_TELE[b.kind]*(enr?0.8:1)/bossSpd(e);
  if(b.kind<2&&b.t<dur-0.2)b.dir=Math.atan2(uy,ux); // tormenta y tornados apuntan hasta el último instante
  if(b.t>=dur){b.ph='act';b.t=0;meteoAct(e,enr)}
 }else if(b.ph==='act'){
  if(b.kind===2){if(b.t>=b.qd){b.ph='rec';b.t=0}} // terremoto: planta los pies mientras dura
  else if(b.t>=0.15){b.ph='rec';b.t=0}
 }else if(b.t>=0.6/bossSpd(e)){b.ph='move';b.t=0;b.cd=(enr?1.3:2.2)/bossSpd(e)}
 return[vx,vy];
}
function meteoAct(e,enr){
 const b=e.bo,k=b.kind;shake=Math.max(shake,6);
 if(k===0){ // TORMENTA ELÉCTRICA
  const n=enr?2:1;for(let i=0;i<n;i++)hzAdd('storm',e,b.dir+(n>1?(i?0.6:-0.6):0),MT_STORM.r,MT_STORM.dur);
 }else if(k===1){ // TORNADOS: en abanico, se mueven igual que la tormenta
  const n=enr?5:3;for(let i=0;i<n;i++)hzAdd('tornado',e,b.dir+(i-(n-1)/2)*0.65,MT_TORN.r,MT_TORN.dur);
 }else if(k===2){ // TERREMOTO
  b.qd=MT_QUAKE.dur*(enr?1.25:1);hzAdd('quake',e,0,0,b.qd);
  rings.push({x:e.x,y:e.y,t:0,max:0.7,r0:e.r,r1:380,col:'255,170,90',w:9});burst(e.x,e.y,'#ffb066',14);shake=Math.max(shake,20);
 }else{ // VENTISCA
  hzAdd('blizzard',e,b.wa,0,MT_BLIZ.dur*(enr?1.2:1));
 }
}

// ---- actualización de los desastres ----
function updateMeteo(dt){
 if(!hz.length||tsActive())return;
 const boss=enemies.some(e=>e.t.meteo&&e.health.alive);
 for(let i=hz.length-1;i>=0;i--){
  const h=hz[i];h.t+=dt;
  if(!boss&&h.dur>h.t+0.6)h.dur=h.t+0.6; // si el jefe cae, los desastres se disipan
  if(h.type==='storm'){hzMove(h);stormTick(h,dt)}
  else if(h.type==='tornado'){hzMove(h);tornadoTick(h,dt)}
  else if(h.type==='quake')quakeTick(h,dt);
  else blizzardTick(h,dt);
  for(let j=h.fx.length-1;j>=0;j--){h.fx[j].t+=dt;if(h.fx[j].t>=h.fx[j].max)h.fx.splice(j,1)}
  for(let j=h.cr.length-1;j>=0;j--){h.cr[j].t+=dt;if(h.cr[j].t>=h.cr[j].max)h.cr.splice(j,1)}
  if(h.t>=h.dur)hz.splice(i,1);
 }
}
function stormTick(h,dt){ // rayos con aviso: caen sobre el jugador si está bajo la nube y al azar dentro de ella
 const S=MT_STORM,P=player;
 if(Math.random()<dt*1.1)skyF=Math.max(skyF,0.55);
 h.tk-=dt;
 if(h.tk<=0){h.tk=S.tick*(h.enr?0.75:1);
  for(let i=0;i<(h.enr?3:2);i++){let x,y;
   if(i===0&&P.health.alive&&Math.hypot(P.x-h.x,P.y-h.y)<h.r+40){x=P.x;y=P.y}
   else{const a=Math.random()*6.283,d=Math.sqrt(Math.random())*h.r*0.9;x=h.x+Math.cos(a)*d;y=h.y+Math.sin(a)*d}
   h.mk.push({x,y,t:0})}}
 for(let i=h.mk.length-1;i>=0;i--){const m=h.mk[i];m.t+=dt;
  if(m.t>=S.warn){h.mk.splice(i,1);
   h.fx.push({x0:h.x+(Math.random()-0.5)*h.r*0.6,y0:h.y+(Math.random()-0.5)*h.r*0.6,x1:m.x,y1:m.y,t:0,max:0.25,seed:Math.random()*1e6|0});
   if(P.health.alive&&Math.hypot(P.x-m.x,P.y-m.y)<S.sr+P.r)hurtPlayer(S.dmg);
   burst(m.x,m.y,'#7ad0ff',6);burst(m.x,m.y,'#fff',2);rings.push({x:m.x,y:m.y,t:0,max:0.3,r0:6,r1:S.sr+14,col:'120,200,255',w:5});
   decal('scorch',m.x,m.y,S.sr+8,4.5);skyF=Math.max(skyF,0.5);shake=Math.max(shake,4)}}
}
function tornadoTick(h,dt){ // daño por contacto + succión suave hacia el centro
 const P=player;if(!P.health.alive)return;
 const dx=h.x-P.x,dy=h.y-P.y,d=Math.hypot(dx,dy)||1,R=h.r*MT_TORN.pullR+P.r;
 if(d<R&&!kiZone()){const k=(1-d/R)*MT_TORN.pull*dt;hzShove(P,dx/d*k,dy/d*k)}
 h.tk-=dt;
 if(h.tk<=0&&d<h.r+P.r){h.tk=MT_TORN.tick;hurtPlayer(MT_TORN.dmg);shake=Math.max(shake,5)}
}
function quakeTick(h,dt){ // la pantalla tiembla muchísimo y se abren fisuras con aviso alrededor del jugador
 const K=MT_QUAKE,P=player,k=Math.min(1,h.t/0.3,(h.dur-h.t)/0.5);
 shake=Math.max(shake,K.shake*Math.max(0.3,k));
 h.tk-=dt;
 if(h.tk<=0&&h.t<h.dur-K.warn){h.tk=K.tick*(h.enr?0.75:1);
  for(let i=0;i<(h.enr?3:2);i++){
   const own=i===0&&P.health.alive,a=Math.random()*6.283,d=own?Math.random()*40:70+Math.random()*K.spread;
   h.mk.push({x:clamp(P.x+Math.cos(a)*d,AR.x0+30,AR.x1-30),y:clamp(P.y+Math.sin(a)*d,AR.y0+30,AR.y1-30),ang:Math.random()*3.14,t:0,fr:K.fr*h.A})}}
 for(let i=h.mk.length-1;i>=0;i--){const m=h.mk[i];m.t+=dt;
  if(m.t>=K.warn){h.mk.splice(i,1);
   if(P.health.alive&&Math.hypot(P.x-m.x,P.y-m.y)<m.fr+P.r)hurtPlayer(K.dmg);
   h.cr.push({x:m.x,y:m.y,ang:m.ang,L:m.fr*2.2,t:0,max:1.6,seed:Math.random()*1e6|0});
   burst(m.x,m.y,'#ffb066',8);burst(m.x,m.y,'#6b4a2e',6);rings.push({x:m.x,y:m.y,t:0,max:0.35,r0:8,r1:m.fr+16,col:'255,170,90',w:6});
   decal('crack',m.x,m.y,m.fr*1.3,4)}}
}
function blizzardTick(h,dt){ // empuja al jugador y a los enemigos normales; el jefe es inmune
 const B=MT_BLIZ,ramp=Math.min(1,h.t/B.ramp,(h.dur-h.t)/0.6),gust=0.85+0.15*Math.sin(h.t*3.1+h.sd*0.001);
 h.a+=B.rot*h.rs*dt;
 const f=B.push*ramp*gust*dt,sx=Math.cos(h.a)*f,sy=Math.sin(h.a)*f;
 if(player.health.alive&&!kiZone())hzShove(player,sx,sy);
 for(const q of enemies){if(q.bo||q.t.still||q.immortal)continue;hzShove(q,sx*0.8,sy*0.8)}
}

// ---- dibujo ----
function hzLabel(x,y,txt,col){ctx.save();ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.7)';ctx.strokeText(txt,x,y);ctx.fillStyle=col;ctx.fillText(txt,x,y);ctx.restore()}
function drawMeteoUnder(){ // nubes, avisos de rayos y fisuras (debajo de los enemigos)
 const t=performance.now();
 for(const h of hz){const a=Math.min(1,h.t/0.3,(h.dur-h.t)/0.6);if(a<=0)continue;
  if(h.type==='storm'){
   const R=h.r*easeOut(Math.min(1,h.t/0.3));ctx.save();ctx.globalAlpha=a;
   ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(h.x+34,h.y+46,R*1.02,R*0.9,0,0,7);ctx.fill();
   const g=ctx.createRadialGradient(h.x,h.y,R*0.1,h.x,h.y,R);g.addColorStop(0,'rgba(95,100,135,.5)');g.addColorStop(1,'rgba(30,30,60,.6)');
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(h.x,h.y,R,0,7);ctx.fill();
   for(let i=0;i<9;i++){const an=i*0.698+h.t*0.35,d=R*0.55,rr=R*(0.3+0.05*Math.sin(h.t*2+i)),bx=h.x+Math.cos(an)*d,by=h.y+Math.sin(an)*d;
    ctx.fillStyle='rgba(22,22,48,.3)';ctx.beginPath();ctx.arc(bx,by,rr,0,7);ctx.fill();
    ctx.fillStyle='rgba(170,160,220,.08)';ctx.beginPath();ctx.arc(bx-rr*0.25,by-rr*0.25,rr*0.6,0,7);ctx.fill()}
   ctx.strokeStyle='rgba(190,170,255,.75)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(h.x,h.y,R,0,7);ctx.stroke();
   ctx.strokeStyle='rgba(190,170,255,.3)';ctx.lineWidth=1.5;ctx.setLineDash([6,8]);ctx.lineDashOffset=-h.t*25;ctx.beginPath();ctx.arc(h.x,h.y,R*0.62,0,7);ctx.stroke();ctx.setLineDash([]);
   ctx.restore();
   for(const m of h.mk){const k=ap(m.t/MT_STORM.warn); // aviso del rayo: círculo que se llena
    ctx.fillStyle='rgba(255,235,130,'+(0.08+0.22*k)+')';ctx.beginPath();ctx.arc(m.x,m.y,MT_STORM.sr,0,7);ctx.fill();
    ctx.strokeStyle='rgba(255,240,150,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(m.x,m.y,MT_STORM.sr*k,0,7);ctx.stroke();
    ctx.strokeStyle='rgba(255,240,150,.5)';ctx.beginPath();ctx.arc(m.x,m.y,MT_STORM.sr,0,7);ctx.stroke()}
  }else if(h.type==='quake'){
   for(const m of h.mk){const k=ap(m.t/MT_QUAKE.warn),c=Math.cos(m.ang),s=Math.sin(m.ang); // aviso de fisura
    ctx.fillStyle='rgba(255,140,50,'+(0.08+0.2*k)+')';ctx.beginPath();ctx.arc(m.x,m.y,m.fr,0,7);ctx.fill();
    ctx.strokeStyle='rgba(255,180,90,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(m.x,m.y,m.fr*k,0,7);ctx.stroke();
    ctx.strokeStyle='rgba(255,180,90,.5)';ctx.beginPath();ctx.arc(m.x,m.y,m.fr,0,7);ctx.stroke();
    jag(m.x-c*m.fr*1.1,m.y-s*m.fr*1.1,m.x+c*m.fr*1.1,m.y+s*m.fr*1.1,mkRng(Math.floor(m.x*7+m.y)),m.fr*0.25,[[3,'40,20,10',0.8*k]],1)}
   for(const c of h.cr){const al=1-c.t/c.max,cs=Math.cos(c.ang),sn=Math.sin(c.ang); // fisura abierta
    jag(c.x-cs*c.L/2,c.y-sn*c.L/2,c.x+cs*c.L/2,c.y+sn*c.L/2,mkRng(c.seed),c.L*0.14,[[12,'255,110,30',0.35],[5,'255,190,90',0.8],[2.5,'25,12,6',1]],al)}
  }
 }
}
function drawMeteoOver(){ // tornados, rayos, nombres de cada desastre (sobre los enemigos)
 const t=performance.now(),L=[[10,'60,150,255',0.35],[4,'130,210,255',0.9],[1.6,'255,255,255',1]];
 for(const h of hz){const a=Math.min(1,h.t/0.3,(h.dur-h.t)/0.6);if(a<=0)continue;
  if(h.type==='storm'){
   const R=h.r*easeOut(Math.min(1,h.t/0.3)),rnd=mkRng(Math.floor(t/70)+h.sd%977);
   for(let i=0;i<5;i++){const a0=rnd()*6.283,d0=Math.sqrt(rnd())*R*0.92,a1=rnd()*6.283,d1=Math.sqrt(rnd())*R*0.92; // arcos eléctricos dentro de la nube
    jag(h.x+Math.cos(a0)*d0,h.y+Math.sin(a0)*d0,h.x+Math.cos(a1)*d1,h.y+Math.sin(a1)*d1,rnd,R*0.12,[[7,'150,120,255',0.3],[3,'200,180,255',0.85],[1.2,'255,255,255',1]],a)}
   for(const f of h.fx)jag(f.x0,f.y0,f.x1,f.y1,mkRng(f.seed),Math.hypot(f.x1-f.x0,f.y1-f.y0)*0.18,L,1-f.t/f.max);
   hzLabel(h.x,h.y-R-8,DIS.storm.name,DIS.storm.col);
  }else if(h.type==='tornado'){
   const R=h.r,x=h.x,y=h.y;ctx.save();ctx.globalAlpha=a;
   ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(x+14,y+R*0.9,R*1.6,R*0.7,0,0,7);ctx.fill();
   const g=ctx.createRadialGradient(x,y,2,x,y,R*2.6);g.addColorStop(0,'rgba(70,75,90,.6)');g.addColorStop(0.55,'rgba(150,160,175,.3)');g.addColorStop(1,'rgba(200,210,225,0)');
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,R*2.6,0,7);ctx.fill();
   ctx.strokeStyle='rgba(235,240,248,.22)';ctx.lineWidth=2;ctx.setLineDash([6,8]);ctx.lineDashOffset=-h.t*20;ctx.beginPath();ctx.arc(x,y,R*MT_TORN.pullR,0,7);ctx.stroke();ctx.setLineDash([]); // alcance de la succión
   for(let i=0;i<4;i++){const rr=R*(0.35+i*0.38),st=h.t*(7-i)+i*1.7;ctx.strokeStyle='rgba(235,240,248,'+(0.8-i*0.15)+')';ctx.lineWidth=4-i*0.6;ctx.beginPath();ctx.arc(x,y,rr,st,st+3.6);ctx.stroke()}
   for(let i=0;i<8;i++){const an=h.t*5+i*0.785,rr=R*(0.9+0.5*((i*37)%10)/10);ctx.fillStyle='rgba(90,70,50,.85)';ctx.fillRect(x+Math.cos(an)*rr-2,y+Math.sin(an)*rr-2,4,4)}
   ctx.fillStyle='rgba(40,44,58,.9)';ctx.beginPath();ctx.arc(x,y,R*0.28,0,7);ctx.fill();
   ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.stroke();
   ctx.restore();hzLabel(x,y-R-14,DIS.tornado.name,DIS.tornado.col);
  }
 }
}
function drawMeteoScreen(){ // coordenadas de pantalla: cielo oscuro, ventisca, tinte del terremoto y lista de desastres activos
 if(!hz.length)return;
 const tm=performance.now()/1000,act={};
 for(const h of hz){
  const f=Math.min(1,h.t/0.8,(h.dur-h.t)/0.6),left=h.dur-h.t;
  if(!act[h.type]||left>act[h.type].left)act[h.type]={left,h};
  if(h.type==='storm'){ctx.fillStyle='rgba(8,10,34,'+0.22*Math.max(0,f)+')';ctx.fillRect(0,0,W,H)}
  else if(h.type==='quake'){ctx.fillStyle='rgba(70,40,15,'+0.14*Math.max(0,f)+')';ctx.fillRect(0,0,W,H)}
  else if(h.type==='blizzard'&&f>0){
   const ca=Math.cos(h.a),sa=Math.sin(h.a),n=Math.max(30,Math.round(140*Q.p));
   ctx.fillStyle='rgba(205,230,255,'+0.16*f+')';ctx.fillRect(0,0,W,H);
   ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.lineCap='round';
   for(let i=0;i<n;i++){const s1=(i*0.6180339)%1,s2=(i*0.7548776)%1,s3=(i*0.5698403)%1,sp=520+s3*520,len=14+s3*26;
    let x=(s1*W+ca*sp*tm)%W,y=(s2*H+sa*sp*tm)%H;if(x<0)x+=W;if(y<0)y+=H;
    ctx.globalAlpha=f*(0.4+0.6*s3);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-ca*len,y-sa*len);ctx.stroke()}
   ctx.lineCap='butt';ctx.globalAlpha=1}
 }
 let y=84;ctx.font='bold 12px system-ui';ctx.textBaseline='middle';
 for(const k of MT_KINDS){const q=act[k];if(!q)continue;
  const s=DIS[k].name+'  ·  '+Math.max(0,q.left).toFixed(1)+'s',w=ctx.measureText(s).width+(k==='blizzard'?48:26);
  ctx.fillStyle='rgba(8,10,14,.78)';ctx.beginPath();ctx.roundRect(W/2-w/2,y,w,22,11);ctx.fill();
  ctx.strokeStyle=DIS[k].col;ctx.lineWidth=1.5;ctx.stroke();
  ctx.fillStyle=DIS[k].col;ctx.textAlign='center';ctx.fillText(s,W/2+(k==='blizzard'?10:0),y+11);
  if(k==='blizzard'){ctx.save();ctx.translate(W/2-w/2+19,y+11);ctx.rotate(q.h.a);ctx.strokeStyle=DIS[k].col;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-8,0);ctx.lineTo(8,0);ctx.moveTo(2,-6);ctx.lineTo(9,0);ctx.lineTo(2,6);ctx.stroke();ctx.restore()} // flecha: hacia dónde sopla
  y+=26}
 ctx.textBaseline='alphabetic';
}
function drawMeteoTele(e){
 const b=e.bo;if(b.ph!=='tele')return;
 const dur=MT_TELE[b.kind]*(b.enr?0.8:1)/bossSpd(e),k=ap(b.t/dur),A=bossArea(e),col=DIS[MT_KINDS[b.kind]].col,dx=Math.cos(b.dir),dy=Math.sin(b.dir);
 ctx.save();ctx.strokeStyle=col;
 if(b.kind===0){ // dónde aterriza la nube
  const L=MT_MOVE.throw,R=MT_STORM.r*A,cx=e.x+dx*L,cy=e.y+dy*L;
  ctx.globalAlpha=0.3+0.5*k;ctx.lineWidth=2;ctx.setLineDash([10,8]);ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(cx,cy);ctx.stroke();ctx.setLineDash([]);
  ctx.globalAlpha=1;ctx.fillStyle='rgba(90,90,170,'+(0.05+0.15*k)+')';ctx.beginPath();ctx.arc(cx,cy,R*k,0,7);ctx.fill();
  ctx.globalAlpha=0.6;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.stroke();
 }else if(b.kind===1){ // trayectoria de cada tornado
  const n=b.enr?5:3,R=MT_TORN.r*A;
  for(let i=0;i<n;i++){const a=b.dir+(i-(n-1)/2)*0.65,ex=e.x+Math.cos(a)*MT_MOVE.throw,ey=e.y+Math.sin(a)*MT_MOVE.throw;
   ctx.globalAlpha=0.3+0.5*k;ctx.lineWidth=2;ctx.setLineDash([8,8]);ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(ex,ey);ctx.stroke();ctx.setLineDash([]);
   ctx.beginPath();ctx.arc(ex,ey,R*k,0,7);ctx.stroke()}
 }else if(b.kind===2){ // grietas que irradian y anillo que se cierra
  ctx.globalAlpha=0.3+0.6*k;ctx.lineWidth=3+3*k;ctx.beginPath();ctx.arc(e.x,e.y,e.r+60*(1-k)+10,0,7);ctx.stroke();
  const rnd=mkRng(Math.floor(performance.now()/60)+3);
  for(let i=0;i<8;i++){const a=i*0.785+0.2,L=e.r+40+60*k;jag(e.x+Math.cos(a)*e.r,e.y+Math.sin(a)*e.r,e.x+Math.cos(a)*L,e.y+Math.sin(a)*L,rnd,10,[[3,'255,170,90',0.9]],1)}
 }else{ // flechas hacia donde va a soplar el viento
  ctx.globalAlpha=0.3+0.6*k;ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,e.r+10+30*k,0,7);ctx.stroke();
  ctx.translate(e.x,e.y);ctx.rotate(b.wa);ctx.lineWidth=4;
  for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(e.r+20,i*22);ctx.lineTo(e.r+70+40*k,i*22);ctx.moveTo(e.r+58+40*k,i*22-9);ctx.lineTo(e.r+72+40*k,i*22);ctx.lineTo(e.r+58+40*k,i*22+9);ctx.stroke()}
 }
 ctx.restore();
}
function drawMeteoBody(e){
 const r=e.r,tm=performance.now()/1000,b=e.bo,cast=b.ph==='tele'||b.ph==='act',spin=tm*(cast?5:1.6)*(b.enr?1.5:1);
 ctx.save();ctx.translate(e.x,e.y);ctx.rotate(spin); // anemómetro: 3 brazos con copas
 for(let i=0;i<3;i++){ctx.rotate(6.283/3);ctx.strokeStyle='rgba(235,245,255,.85)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(r+14,0);ctx.stroke();
  ctx.fillStyle=b.enr?'#b9a6ff':'#9fd4ff';ctx.beginPath();ctx.arc(r+14,0,7,0,7);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=2;ctx.stroke()}
 ctx.restore();
 ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,r,0,7);ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,.28)';ctx.lineWidth=2;for(const k of[0.72,0.48]){ctx.beginPath();ctx.arc(e.x,e.y,r*k,0,7);ctx.stroke()} // isobaras
 const a=cast?spin*1.7:Math.atan2(player.y-e.y,player.x-e.x); // aguja de barómetro
 ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.x+Math.cos(a)*r*0.8,e.y+Math.sin(a)*r*0.8);ctx.stroke();
 ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(e.x,e.y,4,0,7);ctx.fill();
 if(cast){ctx.font='bold 22px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(MT_ICON[b.kind],e.x,e.y-r-26)}
}
// ---- Oleadas: cada una es un grupo fijo de enemigos que llega en tandas; al limpiarla hay un descanso y viene una más dura ----
function waveKinds(n){
 const boss=n%BOSS_EVERY===0,total=Math.round((6+n*3.5)*(boss?0.6:1)*(wMod==='horda'?WM.hordaN:wMod==='gigantes'?WM.gigN:1)),q=[];
 const W_={grunt:1,runner:n>=2?Math.min(1,0.4+0.06*n):0,shooter:n>=3?Math.min(0.8,0.2+0.05*n):0,brawler:n>=4?Math.min(0.8,0.15+0.05*n):0,exploder:n>=4?Math.min(0.4,0.12+0.035*(n-4)):0,tank:n>=5?Math.min(0.6,0.1+0.04*n):0,boomer:n>=5?Math.min(0.5,0.12+0.04*n):0,cleric:n>=7?Math.min(0.35,0.08+0.03*(n-6)):0,mitosis:n>=3?Math.min(0.55,0.14+0.04*n):0,mortar:mode!=='defense'&&n>=6?Math.min(0.3,0.08+0.03*(n-5)):0,phantom:mode!=='defense'&&n>=8?Math.min(0.3,0.07+0.025*(n-7)):0,leech:mode!=='defense'&&n>=10?Math.min(0.3,0.1+0.03*(n-9)):0,echo:mode!=='defense'&&n>=11?Math.min(0.25,0.08+0.025*(n-10)):0};
 const ks=Object.keys(W_),sum=ks.reduce((a,k)=>a+W_[k],0);
 for(let i=0;i<total;i++){let r=Math.random()*sum,pick='grunt';for(const k of ks){if((r-=W_[k])<=0){pick=k;break}}q.push(pick)}
 return q;
}
// ---- LLUVIA DE METEORITOS (solo supervivencia normal): 20% de probabilidad en cada oleada; dura hasta que se limpia la oleada ----
const METEOR={p:0.2,every:0.55,warn:1.3,r:58,dmg:18,aim:0.3,spreadX:460,spreadY:300,delay:1.5}; // p: probabilidad · every: s entre meteoritos · warn: s de aviso · r: radio del impacto · aim: fracción que cae justo donde estás
let meteorOn=false,meteorT=0,meteors=[];
function meteorWave(){meteorOn=coinsOn()&&Math.random()<METEOR.p;meteorT=METEOR.delay;meteors.length=0} // coinsOn() = supervivencia normal
function updateMeteors(dt){
 if(meteorOn&&wst==='fight'&&wModT<=0&&(meteorT-=dt)<=0){meteorT=METEOR.every*(0.7+Math.random()*0.6);
  const aim=Math.random()<METEOR.aim;
  meteors.push({x:clamp(player.x+(aim?0:(Math.random()*2-1)*METEOR.spreadX),AR.x0+20,AR.x1-20),y:clamp(player.y+(aim?0:(Math.random()*2-1)*METEOR.spreadY),AR.y0+20,AR.y1-20),t:0,ph:Math.random()*6.283})}
 for(let i=meteors.length-1;i>=0;i--){const m=meteors[i];if((m.t+=dt)<METEOR.warn)continue;meteors.splice(i,1);
  rings.push({x:m.x,y:m.y,t:0,max:0.45,r0:10,r1:METEOR.r+22,col:'255,140,60',w:7});burst(m.x,m.y,'#ff9a3c',12);burst(m.x,m.y,'#fff1d0',5);burst(m.x,m.y,'#6b4a36',7);shake=Math.max(shake,6);
  if(player.health.alive&&Math.hypot(player.x-m.x,player.y-m.y)<=METEOR.r+player.r*0.6)hurtPlayer(METEOR.dmg,null)}}
function drawMeteorsUnder(){for(const m of meteors){if(!visible(m,100))continue;const p=m.t/METEOR.warn,R=METEOR.r;ctx.save(); // aviso en el suelo
 ctx.fillStyle='rgba(255,70,40,'+(0.08+0.16*p)+')';ctx.beginPath();ctx.arc(m.x,m.y,R,0,7);ctx.fill();
 ctx.fillStyle='rgba(20,6,0,'+(0.25+0.3*p)+')';ctx.beginPath();ctx.arc(m.x,m.y,R*0.55*p,0,7);ctx.fill(); // la sombra crece
 ctx.strokeStyle='rgba(255,120,70,.95)';ctx.lineWidth=2.5;ctx.setLineDash([9,7]);ctx.lineDashOffset=-m.t*40;ctx.beginPath();ctx.arc(m.x,m.y,R,0,7);ctx.stroke();ctx.restore()}}
function drawMeteorsOver(){for(const m of meteors){const p=m.t/METEOR.warn;if(p<0.35)continue;const k=(1-p)/0.65,x=m.x+k*260,y=m.y-k*520;if(!visible(m,600))continue; // la roca cae en diagonal
 ctx.save();const g=ctx.createLinearGradient(x,y,x+55,y-110);g.addColorStop(0,'rgba(255,170,60,.9)');g.addColorStop(1,'rgba(255,60,20,0)');
 ctx.strokeStyle=g;ctx.lineCap='round';ctx.lineWidth=24;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+55,y-110);ctx.stroke();
 ctx.translate(x,y);ctx.rotate(m.ph+m.t*6);ctx.fillStyle='#5a3b2e';ctx.strokeStyle='#ffb14a';ctx.lineWidth=3;ctx.beginPath();
 for(let i=0;i<8;i++){const a=i*0.785,r=i%2?14:19;ctx[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle='#3a241b';ctx.beginPath();ctx.arc(-4,-3,4.5,0,7);ctx.arc(6,5,3,0,7);ctx.fill();ctx.restore()}}
function drawMeteorTag(){if(!meteorOn||wst!=='fight'||wModT>0)return;ctx.save();ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font='bold 13px system-ui';ctx.fillStyle='#ff9a5c';ctx.fillText('☄ LLUVIA DE METEORITOS',W/2,92);ctx.restore()}
function startWave(n){botsWave();mimicRoll(n);coinsWave(n);meteorWave();
 achWave={miss:0,ok:0};achNH=true;wave=n;if(n>=5&&!achUltRun)achUnlock('sinases');DMG_MUL=1+0.10*Math.floor((n-1)/2);wst='fight';wft=0;wHunt=false;wsT=0.6;wMod=(mode==='survival'&&!plus&&Math.random()<MOD_P)?WMODS[Math.floor(Math.random()*WMODS.length)].id:null;wModT=wMod?3:0;if(wMod)wsT+=3;/* cuenta atrás de 3 s: sin oscuridad, enemigos quietos y sin spawns */wPk=0;wMn=0;wGs=0;wWarn.length=0;wq=waveKinds(n);wTot=wq.length;
 if(n%BOSS_EVERY===0)spawnBoss();else banner={t:1.8,max:1.8,text:mode==='defense'?'OLEADA '+n+' · ¡DEFIENDE EL PUNTO!':'OLEADA '+n,col:mode==='defense'?'#67e8f9':'#ffd54a'};
 if(wMod&&banner&&banner.t>0)banner.text+='  ·  ⚠ '+WMODS.find(m=>m.id===wMod).name;
 if(meteorOn&&banner&&banner.t>0)banner.text+='  ·  ☄ METEORITOS';
}
function updateWaves(dt){
 if(wModT>0)wModT-=dt;
 updateMeteors(dt);
 visK+=((wMod==='short'&&wModT<=0?1:0)-visK)*Math.min(1,dt*3);
 for(let i=wWarn.length-1;i>=0;i--)if((wWarn[i].t-=dt)<=0)wWarn.splice(i,1);
 if(wst==='break'){if(upPend>0){upPend-=dt;if(upPend<=0)openUpg()}wbt-=dt;if(wbt<=0)startWave(wave+1);return}
 if(wst!=='fight')return;
 wft+=dt;
 if(wq.length){
  wsT-=dt;
  if(wPk<=0&&wsT<=0){ // arranca una tanda: ya no entra toda junta, sale en goteo (mismo ritmo total que antes)
   wPk=Math.min(wq.length,2+Math.min(5,Math.floor(wave/2)));wMn=0;wGs=0;wPt=0;wPa=Math.random()*6.283;
   wsT=Math.max(0.9,2.6-wave*0.12);wSp=wsT/wPk; // separación media entre enemigos = intervalo / tamaño de la tanda
  }
  if(wPk>0){
   wPt-=dt;
   if(wPt<=0){
    const fresh=wMn<=0;
    if(fresh){if(wGs>0)wPa+=(Math.random()<0.5?1:-1)*(1+Math.random()*2);wGs=2+(Math.random()<0.4?1:0);wMn=wGs} // grupito de 2-3 que comparte lado; el siguiente entra por otro lado
    if(enemies.length<MAX_ENEMIES&&spawnEnemy(wq[0],wPa)){
     wq.shift();wPk--;wMn--;
     if(fresh)wWarn.push({x:wLast.x,y:wLast.y,t:1.3}); // aviso en el borde de la pantalla
     rings.push({x:wLast.x,y:wLast.y,t:0,max:0.5,r0:8,r1:48,col:'255,110,90',w:3});burst(wLast.x,wLast.y,'#ff7a66',5);
     wPt=(wMn>0?0.5:0.5*wGs+0.5)*wSp*(0.8+Math.random()*0.4); // dentro del grupito van pegados; entre grupitos hay una pausa
    }else{wPk=0;wMn=0} // no entra (tope de enemigos o sin lugar): el resto sale en la próxima tanda
   }
  }
 }else{
  if(wft>25)wHunt=true; // si quedan rezagados, todos van a por ti
  if(!enemies.length){ // oleada limpiada
   wst='break';wbt=5;wHunt=false;wMod=null;wModT=0;giveXp(20*wave);achWaveEnd();upWaveEnd();if(plus&&mode==='survival'&&wave%2===0)upPend=0.9;
   if(wave%BOSS_EVERY!==0)banner={t:2,max:2,text:mode==='defense'?'PUNTO DEFENDIDO · OLEADA '+wave:'OLEADA '+wave+' SUPERADA',col:mode==='defense'?'#67e8f9':'#6dff9c'};
  }
 }
}
// ---- Pantalla de derrota ----
function overClick(){
 if(overT<0.8)return;
 if(inR(BTN_RETRY))reset();
 else if(inR(BTN_CHANGE)){selected=charId;mouse.down=false;setScene('select')}
}
const KNAMES={grunt:'Grunts',runner:'Runners',tank:'Tanks',shooter:'Shooters',brawler:'Boxeadores',boomer:'Bumeranes',cleric:'Clérigos',exploder:'Explosivos',mitosis:'Mitosis',boss:'Jefes',pugil:'Púgiles',meteo:'Meteorólogos',devo:'Devoradores'};
function star4(x,y,s,al){ctx.save();ctx.globalAlpha*=al;ctx.fillStyle='#fff3b0';ctx.beginPath();
 for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,r=i%2?s*0.22:s;ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.restore()}
function recBadge(x,y,s,T){ // sello dorado de récord (círculo con estrella) que va junto al valor
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 const g=ctx.createLinearGradient(0,-10,0,10);g.addColorStop(0,'#ffe27a');g.addColorStop(1,'#d99a14');
 ctx.shadowColor='rgba(255,200,60,.85)';ctx.shadowBlur=10+4*Math.sin(T*5);ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,10,0,7);ctx.fill();ctx.shadowBlur=0;
 ctx.strokeStyle='#fff3b0';ctx.lineWidth=1.2;ctx.stroke();
 ctx.fillStyle='#4a2c00';ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?3.3:7;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r+0.6)}ctx.closePath();ctx.fill();
 ctx.restore()}
function keyHints(cy,al){ // atajos como teclas: [ENTER] [R] Jugar de nuevo · [ESC] Menú
 const groups=[[['ENTER','R'],'Jugar de nuevo'],[['ESC'],'Menú']];
 ctx.save();ctx.globalAlpha*=al;ctx.textBaseline='middle';
 const kw=k=>{ctx.font='bold 11px system-ui';return Math.max(24,ctx.measureText(k).width+16)},tw=t=>{ctx.font='13px system-ui';return ctx.measureText(t).width};
 const gw=g=>g[0].reduce((s,k)=>s+kw(k)+6,0)+4+tw(g[1]);
 const total=groups.reduce((s,g)=>s+gw(g),0)+34*(groups.length-1);
 let x=W/2-total/2;
 for(const g of groups){
  for(const k of g[0]){const w=kw(k);
   ctx.beginPath();ctx.roundRect(x,cy-11,w,22,5);ctx.fillStyle='rgba(255,255,255,.09)';ctx.fill();ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=1;ctx.stroke();
   ctx.fillStyle='rgba(255,255,255,.14)';ctx.beginPath();ctx.roundRect(x+3,cy+7,w-6,2.5,1.2);ctx.fill();
   ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillStyle='#e6e1ea';ctx.fillText(k,x+w/2,cy-1);x+=w+6}
  x+=4;ctx.font='13px system-ui';ctx.textAlign='left';ctx.fillStyle='#a49cae';ctx.fillText(g[1],x,cy);x+=tw(g[1])+34}
 ctx.restore()}
// drawOver (pantalla de derrota) vive ahora en js/17_derrota.js

// ---- Menu principal: partida simulada de fondo (se dibuja en baja resolucion y se escala = desenfoque barato y compatible) ----
const BG=mk(320,200,()=>{}),bgx=BG.getContext('2d');
const demo={t:0,sp:0,fire:0,ci:0,ct:0,x:W/2,y:H/2,es:[],bs:[],pt:[]};
function demoBurst(x,y,col,n){for(let i=0;i<n&&demo.pt.length<80;i++){const a=Math.random()*6.283,s=60+Math.random()*120,m=0.3+Math.random()*0.3;demo.pt.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:m,max:m,col})}}
function updateDemo(dt){
 const d=demo;d.t+=dt;d.x=W/2+Math.cos(d.t*0.42)*310;d.y=H/2+Math.sin(d.t*0.67)*170;
 d.ct+=dt;if(d.ct>5){d.ct=0;d.ci=(d.ci+1)%KEYS.length}
 d.sp-=dt;
 if(d.sp<=0&&d.es.length<16){d.sp=0.55;const sd=Math.random()*4|0,kk=['grunt','runner','tank','shooter'][Math.random()*4|0];
  d.es.push({x:sd===0?-30:sd===1?W+30:Math.random()*W,y:sd===2?-30:sd===3?H+30:Math.random()*H,k:kk,t:ENEMIES[kk],hp:ENEMIES[kk].hp})}
 for(const e of d.es){const dx=d.x-e.x,dy=d.y-e.y,L=Math.hypot(dx,dy)||1,v=e.t.speed*0.6*(e.k==='shooter'&&L<260?-1:1);e.x+=dx/L*v*dt;e.y+=dy/L*v*dt}
 d.fire-=dt;
 if(d.fire<=0&&d.es.length){let b=null,bd=1e9;for(const e of d.es){const L=Math.hypot(e.x-d.x,e.y-d.y);if(L<bd){bd=L;b=e}}
  if(b&&bd<520){d.fire=0.16;const a=Math.atan2(b.y-d.y,b.x-d.x)+(Math.random()-0.5)*0.08;d.bs.push({x:d.x,y:d.y,vx:Math.cos(a)*620,vy:Math.sin(a)*620,t:1})}}
 for(let i=d.bs.length-1;i>=0;i--){const b=d.bs[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.t-=dt;let dead=b.t<=0;
  if(!dead)for(const e of d.es){if(Math.hypot(b.x-e.x,b.y-e.y)<e.t.r+6){e.hp-=14;dead=true;demoBurst(b.x,b.y,'#ffe066',3);break}}
  if(dead)d.bs.splice(i,1)}
 for(let i=d.es.length-1;i>=0;i--){const e=d.es[i];if(e.hp<=0||Math.hypot(e.x-d.x,e.y-d.y)<e.t.r+24){demoBurst(e.x,e.y,e.t.color,10);d.es.splice(i,1)}}
 for(let i=d.pt.length-1;i>=0;i--){const p=d.pt[i];p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=0.94;p.vy*=0.94;if(p.t<=0)d.pt.splice(i,1)}
}
function renderDemo(){
 const x=bgx,d=demo,col=CHARS[KEYS[d.ci]].color;
 x.setTransform(1/3,0,0,1/3,0,0);
 const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#2e8b4f');g.addColorStop(1,'#175c35');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<14;i++){x.beginPath();x.arc((i*173)%W,(i*97)%H,30+(i*13)%50,0,7);x.fill()}
 x.strokeStyle='rgba(255,255,255,.06)';x.lineWidth=3;
 for(let i=0;i<=W;i+=48){x.beginPath();x.moveTo(i,0);x.lineTo(i,H);x.stroke()}
 for(let j=0;j<=H;j+=48){x.beginPath();x.moveTo(0,j);x.lineTo(W,j);x.stroke()}
 for(const e of d.es){x.fillStyle=e.t.color;x.beginPath();x.arc(e.x,e.y,e.t.r,0,7);x.fill()}
 x.fillStyle='#ffe066';for(const b of d.bs){x.beginPath();x.arc(b.x,b.y,7,0,7);x.fill()}
 for(const p of d.pt){x.globalAlpha=Math.max(0,p.t/p.max);x.fillStyle=p.col;x.fillRect(p.x-3,p.y-3,6,6)}
 x.globalAlpha=1;
 x.fillStyle=shade(col,0,0.3);x.beginPath();x.arc(d.x,d.y,38,0,7);x.fill();
 x.fillStyle=col;x.beginPath();x.arc(d.x,d.y,22,0,7);x.fill();
 x.setTransform(1,0,0,1,0,0);
}
// ---- Menu principal: espacio con neuronas flotantes (bolitas conectadas) ----
const NEU=[];let neuLast=0;
function neuInit(){const pal=KEYS.map(k=>CHARS[k].color).concat(['#9fc2ff','#c7b6ff','#8ff3ff']);
 for(let i=0;i<85;i++){const d=Math.random(),sp=8+Math.random()*22;const a=Math.random()*6.283;
  NEU.push({x:Math.random()*W,y:Math.random()*H,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:1.6+d*d*5.5,col:pal[i%pal.length],ph:Math.random()*6.283,z:0.4+d*0.6})}}
function drawNeurons(dt){
 if(!NEU.length)neuInit();
 let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#03040b');g.addColorStop(0.55,'#070a1a');g.addColorStop(1,'#0b0820');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // nebulosas suaves
 const nb=[[W*0.18,H*0.3,360,'#3b5bff',0.16],[W*0.82,H*0.7,400,'#8a3bff',0.14],[W*0.55,H*0.1,300,'#14c9d6',0.09]];
 for(const [x,y,r,c,a] of nb){const ox=Math.sin(menuT*0.15+x)*30,rg=ctx.createRadialGradient(x+ox,y,0,x+ox,y,r);rg.addColorStop(0,shade(c,0,a));rg.addColorStop(1,shade(c,0,0));ctx.fillStyle=rg;ctx.fillRect(0,0,W,H)}
 // estrellitas
 for(let i=0;i<60;i++){const x=(i*211.7)%W,y=(i*127.3)%H,tw=0.25+0.35*Math.sin(menuT*1.3+i*1.7);ctx.fillStyle='rgba(200,215,255,'+Math.max(0,tw*0.6)+')';ctx.fillRect(x,y,1.3,1.3)}
 const mx=(mouse.x-W/2)/W,my=(mouse.y-H/2)/H;
 for(const n of NEU){n.x+=n.vx*dt;n.y+=n.vy*dt;if(n.x<-20)n.x=W+20;else if(n.x>W+20)n.x=-20;if(n.y<-20)n.y=H+20;else if(n.y>H+20)n.y=-20}
 const px=n=>n.x-mx*26*n.z,py=n=>n.y-my*26*n.z,L=140;
 ctx.lineWidth=1;let li=0;
 for(let i=0;i<NEU.length;i++){const A=NEU[i],ax=px(A),ay=py(A);
  for(let j=i+1;j<NEU.length;j++){const B=NEU[j],bx=px(B),by=py(B),dx=ax-bx,dy=ay-by,d2=dx*dx+dy*dy;
   if(d2<L*L){const f=1-Math.sqrt(d2)/L;ctx.strokeStyle='rgba(140,175,255,'+(f*0.38)+')';ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();
    if(f>0.35&&(li++%3===0)){const u=(menuT*0.35+li*0.173)%1;ctx.fillStyle='rgba(210,235,255,'+(0.7*f)+')';ctx.beginPath();ctx.arc(ax+(bx-ax)*u,ay+(by-ay)*u,1.6,0,7);ctx.fill()}}}}
 for(const n of NEU){const x=px(n),y=py(n),pu=1+0.15*Math.sin(menuT*1.6+n.ph),r=n.r*pu;
  const gr=ctx.createRadialGradient(x,y,0,x,y,r*4.2);gr.addColorStop(0,shade(n.col,0.3,0.55));gr.addColorStop(0.35,shade(n.col,0,0.18));gr.addColorStop(1,shade(n.col,0,0));
  ctx.fillStyle=gr;ctx.beginPath();ctx.arc(x,y,r*4.2,0,7);ctx.fill();
  ctx.fillStyle=shade(n.col,0.6,0.95);ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
}
// boton de cristal: translucido, con facetas, brillo en el borde y destello que cruza
function crystalBtn(b,label,col,main,fs){
 const hov=inR(b),e=hov?2:0,x=b.x-e,y=b.y-e,w=b.w+e*2,h=b.h+e*2,r=16;
 ctx.save();
 ctx.shadowColor=shade(col,0,hov?0.75:(main?0.5:0.3));ctx.shadowBlur=hov?34:(main?22:12);
 ctx.beginPath();ctx.roundRect(x,y,w,h,r);
 let g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,shade(col,0.55,main?0.34:0.2));g.addColorStop(0.5,shade(col,0,main?0.2:0.08));g.addColorStop(1,shade(col,-0.2,main?0.34:0.16));
 ctx.fillStyle=g;ctx.fill();ctx.shadowBlur=0;
 ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.clip();
 // facetas
 const F=[[0,0.34,0.18,0.07],[0.34,0.5,0.1,0.02],[0.5,0.74,0.0,0.1],[0.74,1,0.0,0.04]];
 const sk=h*0.55;
 F.forEach(([a0,a1,,al],i)=>{ctx.fillStyle='rgba(255,255,255,'+(al+0.02*i)+')';ctx.beginPath();ctx.moveTo(x+w*a0+sk,y);ctx.lineTo(x+w*a1+sk,y);ctx.lineTo(x+w*a1,y+h);ctx.lineTo(x+w*a0,y+h);ctx.closePath();ctx.fill()});
 // reflejo superior
 const tg=ctx.createLinearGradient(0,y,0,y+h*0.55);tg.addColorStop(0,'rgba(255,255,255,'+(hov?0.42:0.3)+')');tg.addColorStop(1,'rgba(255,255,255,0)');
 ctx.fillStyle=tg;ctx.fillRect(x,y,w,h*0.55);
 // luz inferior del color
 const bg2=ctx.createLinearGradient(0,y+h*0.6,0,y+h);bg2.addColorStop(0,shade(col,0.3,0));bg2.addColorStop(1,shade(col,0.4,hov?0.4:0.25));ctx.fillStyle=bg2;ctx.fillRect(x,y+h*0.6,w,h*0.4);
 // destello que cruza
 const sp=hov?0.9:0.22,u=((menuT*sp+b.y*0.003)%1.8)-0.4,sx=x+(w+h)*u-h*0.5;
 const sg=ctx.createLinearGradient(sx,0,sx+h*0.9,0);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(0.5,'rgba(255,255,255,'+(hov?0.5:0.22)+')');sg.addColorStop(1,'rgba(255,255,255,0)');
 ctx.fillStyle=sg;ctx.beginPath();ctx.moveTo(sx+h*0.35,y);ctx.lineTo(sx+h*1.25,y);ctx.lineTo(sx+h*0.9,y+h);ctx.lineTo(sx,y+h);ctx.closePath();ctx.fill();
 ctx.restore();
 // bordes: luz arriba-izquierda, color abajo-derecha
 const bgr=ctx.createLinearGradient(x,y,x+w,y+h);bgr.addColorStop(0,'rgba(255,255,255,'+(hov?0.95:0.75)+')');bgr.addColorStop(0.5,shade(col,0.4,0.55));bgr.addColorStop(1,'rgba(255,255,255,'+(hov?0.6:0.3)+')');
 ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.strokeStyle=bgr;ctx.lineWidth=1.6;ctx.stroke();
 ctx.beginPath();ctx.roundRect(x+3,y+3,w-6,h-6,r-3);ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=1;ctx.stroke();
 ctx.fillStyle='#fff';ctx.font='bold '+fs+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.shadowColor=shade(col,0,0.9);ctx.shadowBlur=10;ctx.fillText(label,b.x+b.w/2,b.y+b.h/2+1);
 ctx.restore();
}
let menuPrev=0;
// ---- Menu principal (estilo HUD sci-fi) + panel de modos + records ----
let playOpen=false,playSel=0,recOpen=false,recSort=0,recPage=0,mnSel=0;
const MN_ITEMS=['play','rec','ach','bes','shop','set'];
const MN_R=[{x:640,y:150,w:360,h:56},{x:630,y:222,w:360,h:46},{x:618,y:280,w:360,h:46},{x:606,y:338,w:360,h:46},{x:594,y:396,w:360,h:46},{x:582,y:454,w:360,h:46}];
for(const b of MN_R)b.x+=W-960; // pegados al borde derecho también con la pantalla ancha del celular
function mnLabel(id){return id==='play'?'JUGAR':id==='rec'?'RÉCORDS':id==='ach'?'LOGROS':id==='bes'?'BESTIARIO':id==='shop'?'TIENDA':'AJUSTES'}
function mnAct(i){const id=MN_ITEMS[i];if(id==='play'){playOpen=true;playSel=0}else if(id==='rec')openRec();else if(id==='ach')achOpen=true;else if(id==='bes')openBes();else if(id==='shop')shopOpen=true;else setOpen=true}
// ---- TIENDA (v87): pantalla del menú principal con categorías (Reliquias · Cosméticos). Aquí se gastan las monedas de Supervivencia. ----
// Se abre con el botón TIENDA o con la tecla B. ↑↓ elige ítem · ←→ cambia de categoría · Enter/Espacio compra, equipa o quita · Esc/B/Retroceso/VOLVER cierran.
// Lo comprado y lo equipado se guarda en el navegador (SHOP_KEY). Para añadir ítems: agrégalos a SHOP_ITEMS (tab 'relic' o 'cosm', precio en monedas).
let shopOpen=false,shopTab=0,shopSel=0;
const SHOP_KEY='orbArena.shop.v1';
const SHOP_RAR={comun:{n:'COMÚN',c:'#8d99ae'},rara:{n:'RARA',c:'#3aa0ff'},epica:{n:'ÉPICA',c:'#b46bff'},leg:{n:'LEGENDARIA',c:'#ffb338'}};
const SHOP_TABS=[{id:'relic',name:'Reliquias',col:'#3fe08a',sub:'Objetos permanentes que desbloquean mecánicas.'},{id:'cosm',name:'Cosméticos',col:'#b46bff',sub:'Efectos visuales para que tu estilo destaque en la arena.'},{id:'chest',name:'Casino',col:'#ffb338',sub:'Apostá tus monedas en la tragaperras, la ruleta o el blackjack.'},{id:'inv',name:'Inventario',col:'#4db8ff',sub:'Solo puedes llevar 2 reliquias equipadas. Clic en un slot para quitarla.'}]; // la pestaña Inventario (js/18) lista tus reliquias y sus 2 slots
const SHOP_RELIC_IMG={shark:new Image(),magnet:new Image(),hermes:new Image(),dreamshield:new Image(),thorns:new Image(),dice:new Image()};
SHOP_RELIC_IMG.shark.src='assets/diente_tiburon.png';SHOP_RELIC_IMG.magnet.src='assets/iman_monedas.png';SHOP_RELIC_IMG.hermes.src='assets/botas_hermes.png';SHOP_RELIC_IMG.dreamshield.src='escudo_onirico.png';SHOP_RELIC_IMG.thorns.src='assets/anillo_espinas.png';SHOP_RELIC_IMG.dice.src='assets/dado_defectuoso.png';
// ---- COFRES (v95): pestaña «Cofres» de la tienda. Abrir un cofre = ruleta al estilo Counter-Strike. ----
// Para cambiar precios, probabilidades o premios editá SOLO esta tabla. Cada premio (drop) tiene:
//   rar = rareza (comun · rara · epica · leg) · w = peso (≈ probabilidad en %; se normaliza solo, no hace falta que sumen 100)
//   t:'coin' → da monedas, un número entre min y max   ·   t:'item' → da UN ítem de la tienda sacado de pool (ids de SHOP_ITEMS)
// Si el ítem ya lo tenés, no se pierde: te devuelve DUP_REFUND del precio en monedas.
const DUP_REFUND=0.5;
const CHESTS={
 iron:{name:'Cofre de hierro',price:25,col:'#8fb4d9',drops:[
  {t:'coin',rar:'comun',w:52,min:8,max:16},
  {t:'item',rar:'rara',w:32,pool:['aura','magnet','thorns','dice']},
  {t:'item',rar:'epica',w:14,pool:['totem','hermes','shark','dreamshield','notebook']},
  {t:'coin',rar:'leg',w:2,min:90,max:160}]},
 gold:{name:'Cofre dorado',price:70,col:'#ffc23d',drops:[
  {t:'coin',rar:'comun',w:34,min:25,max:50},
  {t:'item',rar:'rara',w:20,pool:['aura','magnet','thorns','dice']},
  {t:'item',rar:'epica',w:38,pool:['totem','hermes','shark','dreamshield','notebook']},
  {t:'coin',rar:'leg',w:8,min:200,max:400}]}
};
// INFLACIÓN: todos los precios de la tienda (cofres incluidos) suben un 67%, otro 50% encima y otro 300% encima (x1,67 · x1,5 · x4 = x10,02 en total). Cambiá este número para ajustarla (1 = sin inflación). Las apuestas del casino y el cofre de fragmentos (cuesta fragmentos, no monedas) NO se inflan.
const INFLATION=1.67*1.5*4;for(const k in CHESTS)CHESTS[k].price=Math.round(CHESTS[k].price*INFLATION);
function chestPct(id,rar){const c=CHESTS[id],tot=c.drops.reduce((s,d)=>s+d.w,0);return Math.round(c.drops.filter(d=>d.rar===rar).reduce((s,d)=>s+d.w,0)/tot*100)}
function chestDesc(id){return['Monedas '+chestPct(id,'comun')+'% · Jackpot '+chestPct(id,'leg')+'%','Ítem raro '+chestPct(id,'rara')+'% · Épico '+chestPct(id,'epica')+'%','Si ya lo tenés: '+Math.round(DUP_REFUND*100)+'% en monedas']}
const SHOP_ITEMS=[
 {id:'totem',tab:'relic',name:'Tótem de la inmortalidad',kind:'Reliquia',rar:'leg',price:40,short:'Una vez por partida, si un golpe te mataría, revivís.',desc:['Una vez por partida, si un golpe te','mataría, revivís con la mitad de la vida','y 3 s de invulnerabilidad.']},
  {id:'shark',tab:'relic',name:'Diente de tiburón',kind:'Reliquia ofensiva',rar:'epica',price:60,short:'Cada enemigo cercano suma +5% de daño (máx. +35%).',desc:['Cada enemigo a 250 px: +5% de daño.','Hasta un máximo de +35%.','Cuenta mientras siga con vida.']},
  {id:'magnet',tab:'relic',name:'Imán de monedas',kind:'Reliquia de recolección',rar:'comun',price:30,short:'Atrae monedas desde lejos, incluso tras obstáculos.',desc:['Atrae monedas desde 500 px.','Las atrae incluso tras obstáculos.','Acércalas para recogerlas.']},
  {id:'hermes',tab:'relic',name:'Botas de Hermes',kind:'Reliquia de movilidad',rar:'epica',price:50,short:'+20% de velocidad de movimiento.',desc:['Aumentan tu velocidad un 20%.','Mientras estén equipadas.','Se combina con otras mejoras.']},
  {id:'dreamshield',tab:'relic',name:'Escudo Onírico',kind:'Reliquia defensiva',rar:'leg',price:65,short:'Bloquea un impacto cada 5 s.',desc:['Un escudo onírico gira a tu alrededor.','Bloquea un impacto y se recarga.','Vuelve a estar listo cada 5 segundos.']},
  {id:'thorns',tab:'relic',name:'Anillo de espinas',kind:'Reliquia defensiva',rar:'rara',price:35,short:'Los enemigos que te tocan reciben tu daño base (mínimo 10).',desc:['Los enemigos que te tocan reciben','tu daño base entero (mínimo 10).','Solo cuando su golpe te hace daño.']},
  {id:'dice',tab:'relic',name:'Dado defectuoso',kind:'Reliquia de azar',rar:'rara',price:40,short:'Cada 15 s recibís un efecto aleatorio, bueno o malo.',desc:['Cada 15 s recibís un efecto aleatorio:','daño, velocidad, curación o defensa.','También puede perjudicarte.']},
 {id:'notebook',tab:'relic',name:'Libreta mortal',kind:'Reliquia activa',rar:'leg',price:60,short:'Elegí una especie y elimina a todos los de la ronda. Una vez cada 3 oleadas.',desc:['Pulsa G (o toca su icono) y elige una','especie de enemigo: mueren todos los de','esa especie. Jefes no. Cada 3 oleadas.']},
 {id:'aura',tab:'cosm',name:'Aura oscura',kind:'Efecto de eliminación',rar:'rara',price:15,short:'Un aura negra con glow envuelve al enemigo caído.',desc:['Cuando eliminás a un enemigo, un aura','negra con brillo violeta lo envuelve,','se lo traga y desaparece.']},
 {id:'slots',tab:'chest',name:'Tragaperras',kind:'Casino',rar:'epica',price:0,short:'Apostá monedas. Suerte…',desc:['3 carretes · hasta ×500','Apuestas de 5 a 250 monedas','Ganar es difícil.']},
  {id:'roulette',tab:'chest',name:'Ruleta',kind:'Casino',rar:'epica',price:0,short:'Rojo, negro o un número. ¡Suerte!',desc:['Ruleta americana · 0 y 00','Número ×36 · Docena ×3','Rojo/Negro, Par/Impar ×2']},
  {id:'blackjack',tab:'chest',name:'Blackjack',kind:'Casino',rar:'epica',price:0,short:'Llegá a 21 sin pasarte.',desc:['Blackjack paga 3:2','Apuestas de 10 a 1000','Todo con números: 1–5 y 1–3']}
];
for(const it of SHOP_ITEMS)if(it.tab!=='chest')it.price=Math.round(it.price*INFLATION); // inflación (los cofres ya la traen aplicada)
const shopItemById=id=>SHOP_ITEMS.find(i=>i.id===id);
const SHOP_TAB_R=[{x:24,y:112,w:176,h:50},{x:24,y:172,w:176,h:50},{x:24,y:232,w:176,h:50},{x:24,y:292,w:176,h:50}];
let shopTop=0;const SHOP_VIS=5,shopVis=()=>shopTab===INV_TAB?3:SHOP_VIS; // la lista muestra SHOP_VIS filas a la vez; shopTop = primera fila visible (se desplaza sola para seguir la selección)
const SHOP_ROW_R=i=>({x:232,y:(shopTab===INV_TAB?262:148)+(i-shopTop)*88,w:396,h:80}); // en el Inventario la lista baja para dejar sitio a los 2 slots
addEventListener('wheel',e=>{if(scene==='menu'&&shopOpen&&!chestOp&&!slotOp&&!rouOp&&!bjOp&&!fragOp){const n=shopItems().length;if(n>shopVis())shopSel=Math.max(0,Math.min(n-1,shopSel+(e.deltaY>0?1:-1)))}},{passive:true});
const SHOP_DET={x:652,y:104,w:284,h:424},SHOP_PREV={x:668,y:120,w:252,h:152},SHOP_BUY={x:668,y:SHOP_DET.y+SHOP_DET.h-62,w:252,h:46},SHOP_BACK={x:24,y:520,w:176,h:40};
let shopData=(()=>{try{const r=JSON.parse(localStorage.getItem(SHOP_KEY));if(r&&typeof r==='object')return{own:Array.isArray(r.own)?r.own.filter(x=>typeof x==='string'):[],kill:typeof r.kill==='string'?r.kill:'',rel:Array.isArray(r.rel)?r.rel.filter(x=>typeof x==='string').slice(0,2):[]}}catch(e){}return{own:[],kill:'',rel:[]}})();
function saveShop(){try{localStorage.setItem(SHOP_KEY,JSON.stringify(shopData))}catch(e){}}
const killFxOn=()=>!!shopData.kill; // ¿hay un efecto de eliminación equipado?
const relicOn=id=>shopData.rel.includes(id);
const shopOwn=id=>!CHESTS[id]&&id!=='slots'&&id!=='roulette'&&id!=='blackjack'&&id!=='fragchest'&&(devOn||shopData.own.includes(id)); // los cofres nunca "se adquieren": se pueden abrir cuantas veces quieras // en modo pruebas todo cuenta como comprado (sin modificar lo realmente comprado)
const shopItems=()=>SHOP_TABS[shopTab].id==='inv'?shopRelList():SHOP_ITEMS.filter(i=>i.tab===SHOP_TABS[shopTab].id); // Inventario = reliquias compradas, las equipadas primero
const shopCur=()=>{const l=shopItems();return l[Math.max(0,Math.min(shopSel,l.length-1))]};
const shopEq=it=>it.slot?cosGet(it.slot)===it.id:it.tab==='relic'?shopData.rel.includes(it.id):shopData.kill===it.id;
function shopSfx(it){if(it.id==='totem')sfxTotem();else if(it.id==='aura')sfxKillAura();else if(it.id==='shark')sfxTone(330,660,0.18,0.05,'triangle');else if(it.id==='magnet')sfxTone(700,420,0.22,0.045,'sine');else if(it.id==='hermes')sfxTone(440,880,0.18,0.05,'triangle');else if(it.id==='dreamshield')sfxTone(820,410,0.28,0.06,'sine');else if(it.id==='thorns')sfxTone(620,310,0.16,0.05,'sawtooth');else if(it.id==='dice'){sfxTone(300,520,0.05,0.04,'square');sfxTone(420,260,0.05,0.04,'square',0.07);sfxTone(360,720,0.1,0.05,'square',0.14)}}
function shopAct(){ // comprar (si aún no es tuyo) o equipar / quitar. Máx. 2 reliquias equipadas (EQUIP_MAX, js/18); las animaciones también están en js/18
 const it=shopCur();if(!it)return;
 if(it.id==='slots'){slotStart();return}
 if(it.id==='roulette'){rouStart();return}
 if(it.id==='blackjack'){bjStart();return}
 if(it.id==='fragchest'){fragStart();return}
 if(it.tab==='chest'){chestStart(it);return}
 if(!shopOwn(it.id)){
  if(coinBank<it.price){shopDeny('Te faltan '+(it.price-coinBank)+' monedas.');return}
  coinBank-=it.price;saveCoins();shopData.own.push(it.id);
  const d=shopFxBuy(it);shopTryEquip(it,d); // compra: monedas → ítem → (si hay sitio) vuela a su slot
  saveShop();sfxCoin(2);shopSfx(it)}
 else if(!shopEq(it)){if(!shopTryEquip(it,0))return;saveShop();shopSfx(it)}
 else{shopUnequip(it);saveShop()}
 if(shopTab===INV_TAB)shopSel=Math.max(0,shopItems().indexOf(it)); // en el Inventario la lista se reordena: seguimos al ítem
}
// ---- Efecto de eliminación «Aura oscura» ----
// Al morir un enemigo (en cualquier modo) aparece sobre su cuerpo: el aura negra crece y lo cubre (el cuerpo se oscurece), gira y se contrae,
// y termina en un destello violeta. Dura KFX_T segundos y respeta la pausa y la cámara lenta. Máximo 40 a la vez.
const KFX_T=0.95;
function sfxKillAura(){if(!sfxOk('kaura',50))return;sfxTone(240,45,0.55,0.13,'sine');sfxHiss('lowpass',2200,180,0.5,0.1,0.8);sfxTone(900,1500,0.35,0.025,'triangle',0.35);sfxTone(1800,300,0.12,0.03,'sine',0.7)}
function killAura(x,y,r,col){if(kfx.length>=40)kfx.shift();kfx.push({x,y,r:Math.max(10,Math.min(90,r||20)),col:col||'#ff6b6b',t:0,sd:Math.random()*100});sfxKillAura()}
function drawKillFx(){for(const k of kfx)auraDraw(k.x,k.y,k.r,k.col,k.t,k.sd)}
function auraDraw(x,y,r,col,T,sd){ // T: segundos desde el inicio (0..KFX_T)
 const u=Math.max(0,Math.min(1,T/KFX_T)),cov=u<0.28?1-Math.pow(1-u/0.28,3):1,cl=u<0.52?0:Math.min(1,(u-0.52)/0.3),ce=cl*cl*(3-2*cl);
 const al=Math.min(1,u/0.08)*(u>0.86?Math.max(0,1-(u-0.86)/0.14):1),A=r*(0.75+0.7*cov)*(1-0.88*ce),spin=sd+u*7;
 ctx.save();
 if(ce<1){const br=r*(1-ce); // el cuerpo del enemigo se va oscureciendo y encogiendo bajo el aura
  ctx.globalAlpha=1-ce;ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,br,0,7);ctx.fill();
  ctx.globalAlpha=(1-ce)*Math.min(1,cov*1.15);ctx.fillStyle='#04020a';ctx.beginPath();ctx.arc(x,y,br,0,7);ctx.fill()}
 ctx.globalAlpha=1;
 // glow exterior violeta (mezcla normal: se ve violeta también sobre mapas claros)
 const gr=A*2.1,g=ctx.createRadialGradient(x,y,A*0.4,x,y,gr);
 g.addColorStop(0,'rgba(150,60,255,'+0.55*al+')');g.addColorStop(0.5,'rgba(120,40,230,'+0.24*al+')');g.addColorStop(1,'rgba(90,20,200,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,gr,0,7);ctx.fill();
 const N=Q.p<1?18:28,pts=[];
 for(let i=0;i<N;i++){const a=i/N*6.2832,n=Math.sin(a*3+spin*1.3)+0.6*Math.sin(a*5-spin*1.9)+0.35*Math.sin(a*9+spin*2.7); // borde irregular, con llamas hacia arriba
  let k=1+0.16*n+(i%2?0.2:0);k*=1+0.5*Math.max(0,-Math.sin(a))*(1-ce)*cov*(0.6+0.4*Math.sin(spin*2+i));
  pts.push([x+Math.cos(a)*A*k,y-A*0.12*(1-ce)+Math.sin(a)*A*k])}
 const path=()=>{ctx.beginPath();for(let i=0;i<N;i++)i?ctx.lineTo(pts[i][0],pts[i][1]):ctx.moveTo(pts[i][0],pts[i][1]);ctx.closePath()};
 const bg=ctx.createRadialGradient(x,y,0,x,y,A*1.4);bg.addColorStop(0,'rgba(0,0,0,'+0.97*al+')');bg.addColorStop(0.7,'rgba(6,0,14,'+0.9*al+')');bg.addColorStop(1,'rgba(20,4,40,'+0.7*al+')');
 ctx.fillStyle=bg;path();ctx.fill(); // cuerpo negro del aura
 ctx.lineJoin='round';
 ctx.strokeStyle='rgba(120,40,255,'+0.28*al+')';ctx.lineWidth=8;path();ctx.stroke(); // glow del borde
 ctx.strokeStyle='rgba(205,140,255,'+0.95*al+')';ctx.lineWidth=2;path();ctx.stroke();
 if(u>0.2){const sa=al*Math.min(1,(u-0.2)/0.2);ctx.strokeStyle='rgba(190,120,255,'+0.55*sa+')';ctx.lineWidth=1.4; // remolino interior
  for(let k=0;k<3;k++){ctx.beginPath();for(let j=0;j<=9;j++){const a=spin*2.2+k*2.094+j*0.3,rr=A*(0.92-j*0.085),px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;j?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.stroke()}}
 if(ce<0.6){const ne=Q.p<1?3:7;for(let i=0;i<ne;i++){const f=(u*1.3+i*0.17)%1,ang=sd*3+i*2.4,px=x+Math.sin(ang*1.7)*A*0.9,py=y+A*0.3-f*A*2.2; // chispas que suben
  ctx.fillStyle='rgba(215,160,255,'+(1-f)*al*0.9+')';ctx.beginPath();ctx.arc(px,py,1+(1-f)*1.8,0,7);ctx.fill()}}
 if(u>0.76){const fp=(u-0.76)/0.24,sz=r*(0.35+0.9*Math.sin(Math.min(1,fp)*1.9)),fa=1-fp; // destello final
  const fg=ctx.createRadialGradient(x,y,0,x,y,sz*1.6);fg.addColorStop(0,'rgba(255,240,255,'+0.9*fa+')');fg.addColorStop(0.35,'rgba(190,110,255,'+0.5*fa+')');fg.addColorStop(1,'rgba(120,40,255,0)');
  ctx.fillStyle=fg;ctx.beginPath();ctx.arc(x,y,sz*1.6,0,7);ctx.fill();
  ctx.fillStyle='rgba(255,235,255,'+0.9*fa+')';ctx.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8-Math.PI/2,rr=i%2?sz*0.12:sz*(i%4===0?1.3:0.8);ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(190,120,255,'+0.6*fa+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r*(0.3+1.2*fp),0,7);ctx.stroke()}
 ctx.restore()}
function coinIcon(x,y,R,sw){ // moneda dorada; sw (0-1) es el ancho visible, para que parezca que gira
 const gg=ctx.createLinearGradient(x-R*sw,y-R,x+R*sw,y+R);gg.addColorStop(0,'#fff0a8');gg.addColorStop(0.5,'#ffc933');gg.addColorStop(1,'#d98f0a');
 ctx.fillStyle=gg;ctx.beginPath();ctx.ellipse(x,y,Math.max(0.5,R*sw),R,0,0,7);ctx.fill();ctx.strokeStyle='#a86400';ctx.lineWidth=Math.max(1,R*0.17);ctx.stroke();
 if(sw>0.35){ctx.strokeStyle='rgba(168,100,0,.55)';ctx.lineWidth=Math.max(0.8,R*0.11);ctx.beginPath();ctx.ellipse(x,y,R*sw*0.62,R*0.62,0,0,7);ctx.stroke()}}
// ---- Reliquia «Tótem de la inmortalidad» ----
// Una vez por partida: si un golpe fuera a matarte, revivís con la mitad de la vida, 3 s de invulnerabilidad y se borran los disparos enemigos cercanos.
// La animación usa la hoja de sprites del gif (38 cuadros de 100×81, 8 columnas) y se dibuja encima de todo, en el centro de la pantalla.
const TOTEM_IMG=new Image();TOTEM_IMG.src='assets/img_05.png';
const TOTEM={n:38,fw:100,fh:81,cols:8,fps:20,iv:3,heal:0.5};
function totemFrame(i,x,y,sc,al){ // dibuja el cuadro i centrado en x,y (pixel art: sin suavizado)
 if(!TOTEM_IMG.complete||!TOTEM_IMG.naturalWidth)return;const f=Math.max(0,Math.min(TOTEM.n-1,i|0));
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha*=al===undefined?1:al;
 ctx.drawImage(TOTEM_IMG,(f%TOTEM.cols)*TOTEM.fw,((f/TOTEM.cols)|0)*TOTEM.fh,TOTEM.fw,TOTEM.fh,x-TOTEM.fw*sc/2,y-TOTEM.fh*sc/2,TOTEM.fw*sc,TOTEM.fh*sc);ctx.restore()}
function sfxTotem(){if(!sfxOk('totem',300))return;sfxTone(90,45,0.5,0.18,'sine');[523,659,784,1047,1319].forEach((f,i)=>{sfxTone(f,f*1.01,0.28,0.06,'triangle',0.08+i*0.09);sfxTone(f*2,f*2,0.18,0.02,'sine',0.1+i*0.09)});sfxHiss('highpass',4000,9000,0.6,0.07,1,0.1)}
function totemParts(cx,cy,el,sc){ // chispas verdes y doradas que salen en abanico
 const C=['#7dff8f','#d6ff6b','#ffe45e','#4fe06b'];
 for(let i=0;i<28;i++){const t0=(i%7)*0.05,life=0.9+((i*13)%10)/18,f=(el-t0)/life;if(f<0||f>1)continue;
  const a=i*2.399,sp=(70+((i*37)%90))*sc,e=1-Math.pow(1-f,2),px=cx+Math.cos(a)*sp*e,py=cy+Math.sin(a)*sp*e-f*28*sc,s=(3+(i%3)*2)*sc*(1-f*0.4);
  ctx.globalAlpha=1-f;ctx.fillStyle=C[i%4];ctx.fillRect(px-s/2,py-s/2,s,s)}
 ctx.globalAlpha=1}
function totemTry(){ // llamada desde hurtPlayer cuando el golpe es mortal: true = te salvó
 if(totem.used||!relicOn('totem')||!player)return false;
 totem.used=true;totem.iv=TOTEM.iv;totem.at=performance.now();
 player.health.hp=Math.max(1,player.health.max*TOTEM.heal);
 shake=Math.max(shake,14);hitStop=Math.max(hitStop,0.18);flashT=Math.max(flashT,0.3);
 for(let i=ebullets.length-1;i>=0;i--)if(Math.hypot(ebullets[i].x-player.x,ebullets[i].y-player.y)<340)ebullets.splice(i,1);
 burst(player.x,player.y,'#7dff8f',26);burst(player.x,player.y,'#ffe45e',18);
 rings.push({x:player.x,y:player.y,t:0,max:0.6,r0:player.r,r1:190,col:'125,255,143',w:8});rings.push({x:player.x,y:player.y,t:0,max:0.9,r0:player.r,r1:300,col:'255,228,94',w:4});
 banner={t:2,max:2,text:'¡TÓTEM ACTIVADO!',col:'#7dff8f'};sfxTotem();return true}
function drawTotemFx(){ // animación a pantalla completa
 if(totem.at<0)return;const el=(performance.now()-totem.at)/1000,dur=TOTEM.n/TOTEM.fps;if(el>dur+0.15){totem.at=-1;return}
 ctx.save();const k=Math.max(0,1-el/0.5);if(k>0){ctx.fillStyle='rgba(125,255,143,'+0.28*k+')';ctx.fillRect(0,0,W,H)}
 const cx=W/2,cy=H/2-6;totemParts(cx,cy,el,2.4);totemFrame(el*TOTEM.fps,cx,cy,2.5);ctx.restore()}
function drawTotemHud(){ // icono del tótem junto a las monedas: armado (a color) o gastado (apagado)
 if(!relicOn('totem')||!player||scene!=='play')return;const x=cfg.touch?64:14,y=88;
 ctx.save();ctx.fillStyle='rgba(10,12,18,.6)';ctx.beginPath();ctx.roundRect(x-6,y-3,156,26,8);ctx.fill();
 ctx.globalAlpha=totem.used?0.35:1;totemFrame(14,x+14,y+10,0.32);
 ctx.globalAlpha=1;ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='bold 12px system-ui';ctx.fillStyle=totem.used?'#6b7280':'#7dff8f';ctx.fillText(totem.used?'Tótem gastado':'Tótem listo',x+34,y+11);ctx.restore()}
// ---- Reliquia «Dado defectuoso» ----
// Cada DICE.every segundos de partida se tira el dado y sale UN efecto al azar (nunca el mismo dos veces seguidas).
// Efectos con duración (DICE.dur s): daño ±30%, velocidad ±30%, defensa ±30% (daño recibido). Efectos instantáneos: curación +15% de vida · herida -8% de vida (nunca mata).
// w = peso de cada efecto (los buenos pesan más: 12 contra 8 → 60% buenos). Todo se ajusta en esta tabla.
const DICE={every:15,dur:8,pct:0.3,heal:0.15,wound:0.08};
const DICE_FX=[
 {id:'dmgUp',good:1,w:3,txt:'DAÑO +30%',dur:1},{id:'spdUp',good:1,w:3,txt:'VELOCIDAD +30%',dur:1},{id:'heal',good:1,w:3,txt:'CURACIÓN +15%'},{id:'defUp',good:1,w:3,txt:'DEFENSA +30%',dur:1},
 {id:'dmgDn',good:0,w:2,txt:'DAÑO -30%',dur:1},{id:'spdDn',good:0,w:2,txt:'VELOCIDAD -30%',dur:1},{id:'wound',good:0,w:2,txt:'HERIDA -8% DE VIDA'},{id:'defDn',good:0,w:2,txt:'VULNERABLE +30%',dur:1}];
let dice={t:DICE.every,cur:null,left:0,flash:null,flashT:0,last:''};
const diceReset=()=>{dice={t:DICE.every,cur:null,left:0,flash:null,flashT:0,last:''}};
const diceId=()=>dice.cur?dice.cur.id:'';
const diceDmg=()=>{const i=diceId();return i==='dmgUp'?1+DICE.pct:i==='dmgDn'?1-DICE.pct:1}; // daño que hacés a los enemigos
const diceSpd=()=>{const i=diceId();return i==='spdUp'?1+DICE.pct:i==='spdDn'?1-DICE.pct:1}; // velocidad de movimiento
const diceRed=()=>{const i=diceId();return i==='defUp'?1-DICE.pct:i==='defDn'?1+DICE.pct:1}; // daño que recibís
function diceRoll(force){
 const pool=DICE_FX.filter(f=>f.id!==dice.last);let r=Math.random()*pool.reduce((a,f)=>a+f.w,0),f=pool[pool.length-1];
 for(const x of pool){r-=x.w;if(r<=0){f=x;break}}
 if(force)f=DICE_FX.find(x=>x.id===force)||f;
 dice.last=f.id;dice.flash=f;dice.flashT=2.5;
 if(f.dur){dice.cur=f;dice.left=DICE.dur} // un efecto con duración reemplaza al anterior; los instantáneos no lo tocan
 const h=player.health;
 if(f.id==='heal')h.heal(h.max*DICE.heal);
 if(f.id==='wound')h.hp=Math.max(1,h.hp-h.max*DICE.wound);
 const col=f.good?'#7dff8f':'#ff6b6b';
 rings.push({x:player.x,y:player.y,t:0,max:0.35,r0:player.r+6,r1:player.r+42,col:f.good?'125,255,143':'255,107,107',w:4});burst(player.x,player.y,col,8);
 if(dmgNums.length<55)dmgNums.push({x:player.x,y:player.y-40,n:'🎲 '+f.txt,t:1.4,color:col,sz:16});
 if(sfxOk('dice',150)){if(f.good)sfxTone(520,1040,0.2,0.05,'triangle');else sfxTone(320,120,0.3,0.06,'sawtooth')}
}
function diceTick(dt){
 if(!relicOn('dice')||!player||!player.health.alive)return;
 if(dice.left>0){dice.left-=dt;if(dice.left<=0){dice.left=0;dice.cur=null}}
 if(dice.flashT>0)dice.flashT-=dt;
 dice.t-=dt;if(dice.t<=0){dice.t+=DICE.every;diceRoll()}}
function drawDiceHud(){ // debajo del icono del tótem: efecto activo (con barra de tiempo) o cuenta atrás de la próxima tirada
 if(!relicOn('dice')||!player||scene!=='play')return;const x=cfg.touch?64:14,y=118,w=190,f=dice.cur||(dice.flashT>0?dice.flash:null);
 ctx.save();ctx.fillStyle='rgba(10,12,18,.6)';ctx.beginPath();ctx.roundRect(x-6,y-3,w,26,8);ctx.fill();
 const im=SHOP_RELIC_IMG.dice;if(im&&im.complete&&im.naturalWidth){const k=Math.min(20/im.naturalWidth,20/im.naturalHeight);ctx.drawImage(im,x+14-im.naturalWidth*k/2,y+10-im.naturalHeight*k/2,im.naturalWidth*k,im.naturalHeight*k)}
 ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='bold 12px system-ui';
 if(f){ctx.fillStyle=f.good?'#7dff8f':'#ff6b6b';ctx.fillText(f.txt,x+34,y+11);if(dice.cur){ctx.fillStyle=dice.cur.good?'rgba(125,255,143,.7)':'rgba(255,107,107,.7)';ctx.fillRect(x-2,y+20,(w-8)*Math.max(0,dice.left/DICE.dur),2)}}
 else{ctx.fillStyle='#9aa3b8';ctx.fillText('Dado · '+Math.ceil(dice.t)+' s',x+34,y+11)}
 ctx.restore()}
// ---- Apertura de cofres (ruleta estilo Counter-Strike) ----
// Al pulsar ABRIR se cobra el cofre, se sortea el premio y se GUARDA enseguida (si cerrás el juego a mitad del giro no perdés nada).
// Después la tira de carteles gira y frena justo sobre el premio. Enter / clic / toque durante el giro = saltar la animación.
// La ruleta pone el premio ganado en el cartel nº CH_WIN y la tira se detiene en un punto al azar de ese cartel (como en CS).
let chestOp=null; // apertura en curso: {id,c,t0,dur,strip,target,prize,info,bank,lastIdx,skip,done,doneAt}
const CH_W=124,CH_G=8,CH_N=64,CH_WIN=54,CH_DUR=5.4,CH_VP={x:0,y:150,w:W,h:156};
const CH_AGAIN={x:W/2-212,y:516,w:204,h:46},CH_BACK={x:W/2+8,y:516,w:204,h:46};
function chestRoll(c){ // sortea un premio según los pesos de la tabla
 const tot=c.drops.reduce((s,d)=>s+d.w,0);let r=Math.random()*tot,d=c.drops[c.drops.length-1];
 for(const x of c.drops){if(r<x.w){d=x;break}r-=x.w}
 if(d.t==='coin')return{rar:d.rar,kind:'coin',n:d.min+Math.floor(Math.random()*(d.max-d.min+1))};
 return{rar:d.rar,kind:'item',id:d.pool[Math.floor(Math.random()*d.pool.length)]}}
function chestApply(p){ // guarda el premio (en modo pruebas se muestra pero no se guarda nada)
 if(p.kind==='coin'){if(!devOn){coinBank+=p.n;saveCoins()}return{dup:false}}
 const it=shopItemById(p.id);if(!it)return{dup:false};
 if(shopData.own.includes(p.id)){const back=Math.round(it.price*DUP_REFUND);if(!devOn){coinBank+=back;saveCoins()}return{dup:true,back}} // repetido → monedas
 if(!devOn){shopData.own.push(p.id);if(it.tab==='relic'){if(shopData.rel.length<EQUIP_MAX)shopData.rel.push(p.id);else{saveShop();return{dup:false,full:true}}}else shopData.kill=p.id;saveShop()} // nuevo → queda comprado y equipado si hay sitio (máx. 2 reliquias)
 return{dup:false}}
function chestStart(it){
 const c=CHESTS[it.id];if(!c||chestOp)return;
 if(!devOn&&coinBank<c.price){if(sfxOk('shopno',150))sfxTone(150,90,0.16,0.1,'square');return}
 if(!devOn){coinBank-=c.price;saveCoins()}
 const prize=chestRoll(c),strip=[];for(let i=0;i<CH_N;i++)strip.push(i===CH_WIN?prize:chestRoll(c));
 const bank=coinBank,info=chestApply(prize); // bank: saldo que se muestra durante el giro (todavía sin el premio)
 const jit=(Math.random()*0.76-0.38)*CH_W,target=CH_WIN*(CH_W+CH_G)+CH_W/2+jit-W/2;
 chestOp={id:it.id,c,t0:performance.now(),dur:CH_DUR,strip,target,prize,info,bank,lastIdx:-1,skip:false,done:false,doneAt:0};
 if(sfxOk('chestopen',100)){sfxTone(190,110,0.28,0.1,'sine');sfxHiss('lowpass',1800,300,0.3,0.08,1)}}
function chestAgain(){
 const c=CHESTS[chestOp.id],it=shopItemById(chestOp.id);if(!c||!it)return;
 if(!devOn&&coinBank<c.price){if(sfxOk('shopno',150))sfxTone(150,90,0.16,0.1,'square');return}
 chestOp=null;chestStart(it)}
function chestKey(e){ // teclas mientras hay una apertura en curso
 const o=chestOp;if(e.repeat){e.preventDefault();return}
 if(e.code==='Escape'||e.code==='Backspace'||e.code==='KeyB'){e.preventDefault();if(o.done)chestOp=null;else o.skip=true;return}
 if(e.code==='Enter'||e.code==='Space'){e.preventDefault();if(!o.done)o.skip=true;else chestAgain()}}
function chestClick(){
 const o=chestOp;if(!o.done){o.skip=true;return}
 if(inR(CH_AGAIN))chestAgain();else if(inR(CH_BACK))chestOp=null}
function chestResultFx(o){ // sonido al detenerse la tira
 if(!sfxOk('chfx',0))return;const p=o.prize,arp=(n,vol)=>n.forEach((f,i)=>sfxTone(f,f*1.01,0.27,vol,'triangle',0.06+i*0.09));
 if(p.kind==='coin'){sfxCoin(p.rar==='leg'?2:p.n>=30?1:0);if(p.rar==='leg')arp([523,659,784,1047,1319],0.06)}
 else{const it=shopItemById(p.id);if(it&&!o.info.dup)shopSfx(it);else sfxCoin(1);if(p.rar==='epica')arp([392,523,659,784],0.05)}}
function chestCardInfo(p){ // lo que se dibuja en un cartel de la tira
 const rc=SHOP_RAR[p.rar]||SHOP_RAR.comun;
 if(p.kind==='coin')return{rc,main:'+'+p.n,sub:p.rar==='leg'?'JACKPOT':'MONEDAS'};
 const it=shopItemById(p.id);return{rc,it,sub:it?it.name:'?'}}
function chestCard(p,x,y,w,h,glow){
 const f=chestCardInfo(p),c=f.rc.c,cx=x+w/2,cy=y+h*0.4;
 ctx.save();
 const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,c+'55');g.addColorStop(1,'#0b0e17');
 ctx.beginPath();ctx.roundRect(x,y,w,h,10);ctx.fillStyle=g;ctx.fill();
 ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y+h-6,w,6,[0,0,10,10]);ctx.fill();
 if(f.it)shopIcon(f.it,cx,cy,72);
 else{coinIcon(cx,cy-12,17,1);ctx.fillStyle=c;ctx.font='bold 26px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(f.main,cx,cy+26)}
 ctx.fillStyle='#c5cbd9';ctx.textAlign='center';ctx.textBaseline='middle';
 let fs=11;ctx.font='bold '+fs+'px system-ui';while(ctx.measureText(f.sub).width>w-12&&fs>8){fs--;ctx.font='bold '+fs+'px system-ui'}
 ctx.fillText(f.sub,cx,y+h-20);
 if(glow>0){ctx.strokeStyle=c;ctx.lineWidth=3;ctx.shadowColor=c;ctx.shadowBlur=26*glow;ctx.beginPath();ctx.roundRect(x,y,w,h,10);ctx.stroke()}
 ctx.restore()}
function chestParts(o,rd){ // chispas al detenerse (más y más grandes según la rareza)
 const c=(SHOP_RAR[o.prize.rar]||SHOP_RAR.comun).c,n=o.prize.rar==='leg'?48:o.prize.rar==='epica'?34:o.prize.rar==='rara'?22:10;
 for(let i=0;i<n;i++){const f=rd/(1+((i*7)%5)/10);if(f<0||f>1)continue;
  const a=i*2.399+0.7,sp=90+((i*37)%190),e=1-Math.pow(1-f,2),px=W/2+Math.cos(a)*sp*e,py=CH_VP.y+CH_VP.h/2+Math.sin(a)*sp*e*0.8+f*f*70,s=2+(i%3)*1.6;
  ctx.globalAlpha=1-f;ctx.fillStyle=i%3?c:'#fff';ctx.fillRect(px-s/2,py-s/2,s,s)}
 ctx.globalAlpha=1}
function drawChestIcon(cx,cy,s,col,open,t){ // cofre dibujado con formas: madera, bandas y cerradura del color del cofre. open: 0 cerrado · 1 abierto
 const w=s*0.78,h=s*0.46,x=cx-w/2,y=cy-h*0.1,lh=s*0.3,lw=Math.max(1.5,s*0.028);
 ctx.save();ctx.lineJoin='round';
 const gl=ctx.createRadialGradient(cx,cy,s*0.1,cx,cy,s*0.8);gl.addColorStop(0,col+(open>0.05?'70':'38'));gl.addColorStop(1,col+'00');ctx.fillStyle=gl;ctx.beginPath();ctx.arc(cx,cy,s*0.8,0,7);ctx.fill();
 ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(cx,y+h+s*0.04,w*0.55,s*0.06,0,0,7);ctx.fill();
 if(open>0.05){ // luz y chispas que salen del cofre al abrirse
  ctx.save();ctx.globalAlpha=Math.min(1,open)*0.8;const lg=ctx.createLinearGradient(0,y,0,y-s*0.9);lg.addColorStop(0,col+'cc');lg.addColorStop(1,col+'00');ctx.fillStyle=lg;
  ctx.beginPath();ctx.moveTo(x+w*0.1,y);ctx.lineTo(x+w*0.9,y);ctx.lineTo(x+w*1.15,y-s*0.9);ctx.lineTo(x-w*0.15,y-s*0.9);ctx.closePath();ctx.fill();ctx.restore();
  ctx.fillStyle='#fff';for(let i=0;i<5;i++){const f=(t*0.9+i*0.21)%1;ctx.globalAlpha=(1-f)*Math.min(1,open);ctx.fillRect(x+w*(0.15+0.7*((i*0.37)%1))-1.5,y-f*s*0.8-1.5,3,3)}ctx.globalAlpha=1}
 const bg=ctx.createLinearGradient(0,y,0,y+h);bg.addColorStop(0,'#8a5529');bg.addColorStop(1,'#4a2810');
 ctx.beginPath();ctx.roundRect(x,y,w,h,s*0.05);ctx.fillStyle=bg;ctx.fill();ctx.strokeStyle='#27140a';ctx.lineWidth=lw;ctx.stroke();
 ctx.strokeStyle='rgba(0,0,0,.28)';ctx.lineWidth=1;for(let i=1;i<3;i++){const yy=y+h*i/3;ctx.beginPath();ctx.moveTo(x+lw,yy);ctx.lineTo(x+w-lw,yy);ctx.stroke()}
 ctx.fillStyle=col;ctx.fillRect(x+w*0.14,y,w*0.1,h);ctx.fillRect(x+w*0.76,y,w*0.1,h);
 ctx.save();ctx.translate(x,y);ctx.rotate(-open*0.75); // tapa: gira sobre la bisagra izquierda
 ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-lh*0.35);ctx.quadraticCurveTo(w/2,-lh*1.65,w,-lh*0.35);ctx.lineTo(w,0);ctx.closePath();
 const lg2=ctx.createLinearGradient(0,-lh,0,0);lg2.addColorStop(0,'#a1672f');lg2.addColorStop(1,'#6b3d19');ctx.fillStyle=lg2;ctx.fill();
 ctx.save();ctx.clip();ctx.fillStyle=col;ctx.fillRect(w*0.14,-lh*1.7,w*0.1,lh*1.8);ctx.fillRect(w*0.76,-lh*1.7,w*0.1,lh*1.8);ctx.restore();
 ctx.strokeStyle='#27140a';ctx.lineWidth=lw;ctx.stroke();ctx.restore();
 const kw=s*0.13,kh=s*0.15,kx=cx-kw/2,ky=y-kh*0.3; // cerradura
 ctx.beginPath();ctx.roundRect(kx,ky,kw,kh,s*0.02);ctx.fillStyle=col;ctx.fill();ctx.strokeStyle='#27140a';ctx.lineWidth=lw*0.8;ctx.stroke();
 ctx.fillStyle='#27140a';ctx.beginPath();ctx.arc(cx,ky+kh*0.42,s*0.018,0,7);ctx.fill();ctx.fillRect(cx-s*0.007,ky+kh*0.42,s*0.014,kh*0.28);
 ctx.restore()}
function chestPreview(it,cx,cy,t){ // vista previa del cofre en el panel de detalle: la tapa se abre y se cierra
 if(it.id==='slots'){drawSlotIcon(cx,cy+Math.sin(t*2.2)*3+4,128,t);return}
 if(it.id==='roulette'){drawRouIcon(cx,cy+Math.sin(t*2.2)*3+4,128,t);return}
 if(it.id==='blackjack'){drawBjIcon(cx,cy+Math.sin(t*2.2)*3+4,128,t);return}
 if(it.id==='fragchest'){drawFragPreview(cx,cy,t);return}
 const c=CHESTS[it.id],cyc=t%3.6,op=cyc<0.5?easeBack(cyc/0.5)*0.9:cyc<1.7?0.9+0.04*Math.sin(t*8):cyc<2.2?0.9*(1-(cyc-1.7)/0.5):0;
 drawChestIcon(cx,cy+Math.sin(t*2.2)*3+6,118,c.col,Math.max(0,Math.min(1,op)),t)}
function drawChestOp(){ // pantalla completa de la apertura
 const o=chestOp;if(!o)return;
 const now=performance.now(),t=now/1000,u=o.skip?1:Math.min(1,(now-o.t0)/1000/o.dur),e=1-Math.pow(1-u,5),off=o.target*e,step=CH_W+CH_G,V=CH_VP;
 const idx=Math.floor((off+W/2)/step);if(idx!==o.lastIdx){o.lastIdx=idx;if(u<1&&sfxOk('chtick',22))sfxTone(1000,760,0.03,0.05,'square')} // "tic" al pasar cada cartel bajo el puntero
 if(u>=1&&!o.done){o.done=true;o.doneAt=now;chestResultFx(o)}
 const rd=o.done?(now-o.doneAt)/1000:0,p=o.prize,f=chestCardInfo(p),rc=f.rc.c,can=devOn||coinBank>=o.c.price;
 ctx.save();
 ctx.fillStyle='#060811';ctx.fillRect(0,0,W,H);
 const bg=ctx.createRadialGradient(W/2,V.y+V.h/2,20,W/2,V.y+V.h/2,560);bg.addColorStop(0,(o.done?rc:o.c.col)+'30');bg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 28px system-ui';ctx.fillText(o.c.name.toUpperCase(),W/2,58);
 ctx.fillStyle='#8b93a6';ctx.font='13px system-ui';ctx.fillText(o.done?'¡Esto es lo que te tocó!':'Abriendo…',W/2,86);
 const px=W-196,py=26,pw=172,ph=46;card(px,py,pw,ph,14,0.06);ctx.strokeStyle='rgba(255,209,102,.4)';ctx.lineWidth=1.3;ctx.beginPath();ctx.roundRect(px,py,pw,ph,14);ctx.stroke();
 coinIcon(px+28,py+ph/2,13,Math.max(0.2,Math.abs(Math.cos(t*2.2))));ctx.fillStyle='#ffd54a';ctx.font='bold 24px system-ui';ctx.textAlign='left';ctx.fillText(devOn?'∞':(o.done?coinBank:o.bank).toLocaleString('es-AR'),px+54,py+ph/2+1);
 // tira de carteles
 ctx.save();ctx.beginPath();ctx.rect(0,V.y,W,V.h);ctx.clip();
 for(let i=0;i<o.strip.length;i++){const x=i*step-off;if(x>W||x+CH_W<0)continue;
  const win=i===CH_WIN;chestCard(o.strip[i],x,V.y+8,CH_W,V.h-16,win&&o.done?0.6+0.4*Math.sin(rd*6):0);
  if(o.done&&!win){ctx.fillStyle='rgba(6,8,17,.58)';ctx.beginPath();ctx.roundRect(x,V.y+8,CH_W,V.h-16,10);ctx.fill()}}
 const fl=ctx.createLinearGradient(0,0,W,0);fl.addColorStop(0,'rgba(6,8,17,1)');fl.addColorStop(0.14,'rgba(6,8,17,0)');fl.addColorStop(0.86,'rgba(6,8,17,0)');fl.addColorStop(1,'rgba(6,8,17,1)');ctx.fillStyle=fl;ctx.fillRect(0,V.y,W,V.h);
 ctx.restore();
 // puntero central
 ctx.save();ctx.fillStyle='#ffd166';ctx.shadowColor='#ffd166';ctx.shadowBlur=12;ctx.fillRect(W/2-1.5,V.y-6,3,V.h+12);
 ctx.beginPath();ctx.moveTo(W/2-10,V.y-15);ctx.lineTo(W/2+10,V.y-15);ctx.lineTo(W/2,V.y-2);ctx.closePath();ctx.fill();
 ctx.beginPath();ctx.moveTo(W/2-10,V.y+V.h+15);ctx.lineTo(W/2+10,V.y+V.h+15);ctx.lineTo(W/2,V.y+V.h+2);ctx.closePath();ctx.fill();ctx.restore();
 ctx.textAlign='center';ctx.textBaseline='middle';
 if(!o.done){ctx.fillStyle='#5f6676';ctx.font='12px system-ui';ctx.fillText('Enter / clic / toque: saltar la animación',W/2,H-14)}
 else{
  if(rd<1.4)chestParts(o,rd);
  const k=Math.min(1,rd/0.4),sc=0.4+0.6*easeBack(k),al=Math.min(1,rd/0.3),cy=404;
  let title,sub,subCol='#9aa1b1';
  if(p.kind==='coin'){title='+'+p.n+' monedas';sub=p.rar==='leg'?'¡JACKPOT!':'Sumadas a tu saldo'}
  else if(o.info.dup){title=f.it?f.it.name:'Ítem';sub='Ya lo tenías: +'+o.info.back+' monedas'}
  else{title=f.it?f.it.name:'Ítem';sub='¡Nuevo! '+(f.it&&f.it.tab==='relic'?(o.info.full?'Guardada: slots llenos (2/2)':'Reliquia equipada'):'Efecto equipado');subCol='#3fe08a'}
  if(devOn)sub='Modo pruebas: no se guarda';
  ctx.save();ctx.globalAlpha=al;
  const rg=ctx.createRadialGradient(W/2,cy,10,W/2,cy,120);rg.addColorStop(0,rc+'59');rg.addColorStop(1,rc+'00');ctx.fillStyle=rg;ctx.beginPath();ctx.arc(W/2,cy,120,0,7);ctx.fill();
  ctx.save();ctx.translate(W/2,cy);ctx.scale(sc,sc);
  if(f.it)shopIcon(f.it,0,0,92);else{coinIcon(0,0,36,Math.max(0.25,Math.abs(Math.cos(t*2.2))))}
  ctx.restore();
  ctx.font='bold 11px system-ui';const rw=ctx.measureText(f.rc.n).width+16;ctx.fillStyle=rc+'33';ctx.beginPath();ctx.roundRect(W/2-rw/2,340,rw,18,5);ctx.fill();ctx.fillStyle=rc;ctx.fillText(f.rc.n,W/2,349.5);
  ctx.fillStyle=rc;ctx.font='bold 30px system-ui';ctx.fillText(title,W/2,466);
  ctx.fillStyle=subCol;ctx.font='15px system-ui';ctx.fillText(sub,W/2,492);
  ctx.restore();
  pill(CH_AGAIN,'ABRIR OTRO · '+o.c.price,'#a24dff',can,16,can?1:0.45);pill(CH_BACK,'VOLVER','#ffffff',false,16);
  if(!can){ctx.textAlign='center';ctx.fillStyle='#ff8a8a';ctx.font='11px system-ui';ctx.fillText('Te faltan '+(o.c.price-coinBank)+' monedas',CH_AGAIN.x+CH_AGAIN.w/2,CH_AGAIN.y-12)}
  ctx.fillStyle='#5f6676';ctx.font='11px system-ui';ctx.textAlign='center';ctx.fillText('Enter: abrir otro  ·  Esc: volver a la tienda',W/2,H-14)}
 ctx.restore()}
// ---- Pantalla de la tienda ----
function shopIcon(it,cx,cy,s){ // icono cuadrado del ítem
 if(it.tab==='chest'){ctx.save();ctx.beginPath();ctx.rect(cx-s/2,cy-s/2,s,s);ctx.clip();if(it.id==='slots'){drawSlotIcon(cx,cy,s*0.95,0);ctx.restore();return}if(it.id==='roulette'){drawRouIcon(cx,cy,s*0.95,0.6);ctx.restore();return}if(it.id==='blackjack'){drawBjIcon(cx,cy,s*0.95,0.6);ctx.restore();return}if(it.id==='fragchest'){drawFragIcon(cx,cy,s*0.95,0,performance.now()/1000);ctx.restore();return}drawChestIcon(cx,cy+2,s*0.95,CHESTS[it.id].col,0,0);ctx.restore();return}
 if(it.id==='totem'){totemFrame(14,cx+1,cy+2,s/108);return}
 if(it.id==='notebook'){ctx.save();ctx.beginPath();ctx.rect(cx-s/2,cy-s/2,s,s);ctx.clip();drawLibretaIcon(cx,cy,s*0.9,KFX_T*0.5);ctx.restore();return}
 ctx.save();ctx.beginPath();ctx.rect(cx-s/2,cy-s/2,s,s);ctx.clip();if(shopRelicArt(it.id,cx,cy,s*0.82,s*0.76)){ctx.restore();return}auraDraw(cx,cy+2,s*0.2,'#d93a45',KFX_T*0.38,3.1);ctx.restore()}
 function shopRelicArt(id,cx,cy,maxW,maxH){const im=SHOP_RELIC_IMG[id];if(!im||!im.complete||!im.naturalWidth)return false;const sc=Math.min(maxW/im.naturalWidth,maxH/im.naturalHeight),w=im.naturalWidth*sc,h=im.naturalHeight*sc;ctx.save();ctx.shadowColor=id==='shark'?'#e8d9b4':id==='hermes'?'#7de34d':id==='dreamshield'?'#d9a8ff':id==='thorns'?'#8fc7ad':id==='dice'?'#ffd27a':'#4d83ff';ctx.shadowBlur=Math.min(18,maxW*0.12);ctx.drawImage(im,cx-w/2,cy-h/2,w,h);ctx.restore();return true}
