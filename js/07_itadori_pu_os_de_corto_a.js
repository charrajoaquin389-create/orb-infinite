// ---- ITADORI: puños de corto alcance, Puño Divergente (pasiva) y DESTELLO NEGRO (ulti con timing) ----
const pops=[],rings=[],bolts=[];let banner=null,flashT=0,flashLv=0,shake=0;
const punchExt=k=>k<0?0:k<0.5?easeOut(k/0.5):1-smooth((k-0.5)/0.5); // 0 reposo -> 1 puño extendido -> 0
function fistPos(h,ext,rm,a){const c=CHARS[charId].fist,side=h?1:-1,fw=c.rest.f+upMeleeReach(c.reach)*rm*ext,lt=side*c.rest.l*(1-0.75*ext);
 return[player.x+Math.cos(a)*fw-Math.sin(a)*lt,player.y+Math.sin(a)*fw+Math.cos(a)*lt]}
let suSlowV=1; // Sukuna: tiempo del mundo mientras carga la FUGA (entra y sale suave)
function worldScale(){
 if(player&&player.sj&&sjSlow()<1)return sjSlow(); // Sanji concentrando la ulti
 if(player&&player.su&&player.health.alive&&suSlowV<1)return suSlowV; // pausa dramatica: el mundo casi se detiene mientras Itadori concentra su energia
 if(player&&player.ki&&player.health.alive&&kiSlowV<1)return kiSlowV; // zona de Killua: cámara lenta gradual (entra y sale suave)
 if(player&&player.ch&&player.ch.fm&&player.health.alive)return player.ch.fm.sc; // Choso: mientras se forma la bola de picos, todo va a cámara lenta
 const f=player&&player.fi;if(!f||!player.health.alive)return 1;const U=f.ult;
 if(U.stop>0)return 0; // hit-stop del golpe
 return(U.ph==='prep'||U.ph==='time')?CHARS[charId].ult.slow:1;
}
function updateFx(rdt){
 for(let i=rings.length-1;i>=0;i--){rings[i].t+=rdt;if(rings[i].t>=rings[i].max)rings.splice(i,1)}
 for(let i=vdFx.length-1;i>=0;i--){vdFx[i].t+=rdt;if(vdFx[i].t>=vdFx[i].max)vdFx.splice(i,1)}
 for(let i=bolts.length-1;i>=0;i--){bolts[i].t+=rdt;if(bolts[i].t>=bolts[i].max)bolts.splice(i,1)}
 if(flashT>0)flashT-=rdt;if(shake>0)shake=Math.max(0,shake-45*rdt);fxTick(rdt);
 if(banner&&(banner.t-=rdt)<=0)banner=null;
 const f=player.fi;
 if(f){const U=f.ult;if(U.stop>0)U.stop-=rdt;
  f.dark+=(((U.ph==='prep'||U.ph==='time')?1:0)-f.dark)*Math.min(1,rdt*10);
  for(let i=f.trails.length-1;i>=0;i--){f.trails[i].t+=rdt;if(f.trails[i].t>=f.trails[i].max)f.trails.splice(i,1)}}
 const stm=player.st;if(stm)for(let i=stm.strikes.length-1;i>=0;i--){stm.strikes[i].t+=rdt;if(stm.strikes[i].t>=stm.strikes[i].max)stm.strikes.splice(i,1)}
 const jo=player.jo;
 if(jo){for(let i=jo.trails.length-1;i>=0;i--){jo.trails[i].t+=rdt;if(jo.trails[i].t>=jo.trails[i].max)jo.trails.splice(i,1)}
  for(let i=jo.fx.length-1;i>=0;i--){jo.fx[i].t+=rdt;if(jo.fx[i].t>=jo.fx[i].max)jo.fx.splice(i,1)}
  if(jo.sp&&(jo.sp.t+=rdt)>=jo.sp.max)jo.sp=null;if(jo.ult.burst>0)jo.ult.burst-=rdt}
}
function updatePops(dt){ // Puño Divergente: segundo impacto de energia, un instante despues, en el mismo punto
 for(let i=pops.length-1;i>=0;i--){const p=pops[i];p.t-=dt;if(p.t>0)continue;pops.splice(i,1);
  const e=p.e;if(!e.health.alive)continue;
  const x=e.x+p.ox,y=e.y+p.oy,d=e.health.damage(p.dmg);
  if(d>0)addDmg(x,y,d,'#7fa2ff');
  rings.push({x,y,t:0,max:0.3,r0:4,r1:34,col:'110,150,255',w:4});rings.push({x,y,t:0,max:0.2,r0:2,r1:46,col:'255,70,100',w:3});rings.push({x,y,t:0,max:0.1,r0:1,r1:16,col:'255,255,255',w:7});
  burst(x,y,'#7fa2ff',6);burst(x,y,'#ff4d6d',4);shake=Math.max(shake,2)}
}
function hitFist(e,x,y,p){
 const f=player.fi,c=CHARS[charId].fist,u=CHARS[charId].ult;if(!p.hit.size)stats.hits++;p.hit.add(e);
 const d=e.health.damage(c.dmg);if(d<=0)return;
 addDmg(e.x,e.y,d,'#ffe066');burst(x,y,'#ff4d6d',3);burst(x,y,'#4d6bff',3);
 f.ult.charge=Math.min(u.max,f.ult.charge+u.perHit*(f.zone>0?u.zoneCharge:1));
 pops.push({e,ox:x-e.x,oy:y-e.y,t:c.pop.delay,dmg:c.pop.dmg});
}
function updateFist(dt,rdt){
 const f=player.fi;if(!f)return;const c=CHARS[charId].fist,u=CHARS[charId].ult,U=f.ult;
 if(f.zone>0){f.zone=Math.max(0,f.zone-dt); // "barra de velocidad" temporal tras un Destello Negro perfecto
  if(Math.random()<dt*22&&parts.length<150*Q.p){const a=Math.random()*6.283,d=player.r+4+Math.random()*26,m=0.7+Math.random()*0.5; // chispas carmesi flotando
   parts.push({x:player.x+Math.cos(a)*d,y:player.y+Math.sin(a)*d,vx:Math.cos(a+1.57)*25,vy:-18-Math.random()*25,t:m,max:m,color:Math.random()<0.6?'#ff2d4d':'#1a0008',s:2.5+Math.random()*2.5})}}
 if(U.ph){updateBlackFlash(dt,rdt);return}
 if(U.charge>=u.max&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight)){ // ulti: barra llena + Espacio / Q / Shift
  U.charge=0;U.ph='prep';U.t=0;U.lvl=1;U.bt=0;U.armed=false;f.p[0].t=-1;f.p[1].t=-1;return}
 const m=(f.zone>0?u.zoneAtk:1)*upAtkSpeed();f.cd-=dt*m;
 if(mouse.down&&f.cd<=0){const h=f.hand;f.hand^=1;f.cd=1/c.rate; // golpes alternados: mano izquierda, derecha...
  stats.shots++;f.p[h]={t:0,hit:new Set()};f.trails.push(f.tr[h]={pts:[],t:0,max:f.zone>0?0.45:0.26,bf:false,hot:f.zone>0})}
 for(let h=0;h<2;h++){const p=f.p[h];if(p.t<0)continue;
  p.t+=dt*m;const k=Math.min(1,p.t/c.dur),q=fistPos(h,punchExt(k),1,player.ang);
  if(f.tr[h])f.tr[h].pts.push(q);
  if(k<c.hitEnd)for(const e of enemies){if(p.hit.has(e)||!e.health.alive)continue;if(Math.hypot(e.x-q[0],e.y-q[1])<c.hr+e.r)hitFist(e,q[0],q[1],p)}
  if(k>=1)p.t=-1}
}
function startFlashStrike(perfect){
 const f=player.fi,U=f.ult,u=CHARS[charId].ult;
 stats.shots++;U.ph='strike';U.t=0;U.dir=player.ang;U.perfect=perfect;achItStart(perfect);U.dmg=(perfect?u.perfect:u.miss)[U.lvl-1];U.hit=new Set();
 f.trails.push(U.tr={pts:[],t:0,max:perfect?0.55:0.3,bf:perfect});
 if(perfect){f.zone=u.zoneT;shake=16;flashT=0.35;flashLv=0;negT=0.055;bfT=0.5;hitStop=Math.max(hitStop,0.06);decal('crack',player.x,player.y,110,8).red=true;banner={t:1.5,max:1.5,text:'¡DESTELLO NEGRO!  NIVEL '+U.lvl,col:'#ff2d4d'};
  const q=fistPos(1,1,u.reachMul,U.dir);bolts.push({x:q[0],y:q[1],t:0,max:0.5});rings.push({x:q[0],y:q[1],t:0,max:0.45,r0:10,r1:110,col:'255,40,70',w:6})}
 else banner={t:1.1,max:1.1,text:'Pulso fallido',col:'#aab2c4'};
}
function updateBlackFlash(dt,rdt){
 const f=player.fi,U=f.ult,u=CHARS[charId].ult,L=U.lvl-1;
 if(!mouse.down)U.armed=true; // hay que soltar y volver a hacer clic
 if(U.ph==='prep'){U.t+=rdt;if(U.t>=u.prep){U.ph='time';U.t=0;U.bt=0;U.lvl=1}}
 else if(U.ph==='time'){ // un anillo se cierra: clic cuando toca = perfecto. Si lo dejas pasar, sube de nivel (mas dano, ventana mas corta)
  U.bt+=rdt;const B=u.beat[L],w=u.win[L];let go=null;
  if(U.armed&&mouse.down)go=Math.abs(U.bt-B)<=w?'perfect':'miss';
  else if(U.bt>B+w){if(U.lvl<u.beat.length){U.lvl++;U.bt=0}else go='miss'}
  if(go)startFlashStrike(go==='perfect');
 }else if(U.ph==='strike'){ // puñetazo unico con embestida
  U.t+=dt;const p=Math.min(1,U.t/u.strike),v=u.lunge/u.strike;
  player.x=clamp(player.x+Math.cos(U.dir)*v*dt,player.r,WW-player.r);player.y=clamp(player.y+Math.sin(U.dir)*v*dt,player.r,WH-player.r);pushOut(player);
  const q=fistPos(1,easeOut(p),u.reachMul,U.dir);U.tr.pts.push(q);
  for(const e of enemies){if(U.hit.has(e)||!e.health.alive)continue;
   if(Math.hypot(e.x-q[0],e.y-q[1])<e.r+u.hr){if(!U.hit.size){stats.hits++;achItHit(U)}U.hit.add(e);const d=e.health.damage(U.dmg);
    if(d>0){addDmg(e.x,e.y,d,U.perfect?'#ff2d4d':'#ffb3c0');burst(e.x,e.y,U.perfect?'#ff2d4d':'#ff9aaa',U.perfect?14:6)}
    if(U.perfect){decal('crack',e.x,e.y,e.r+70,8).red=true;bolts.push({x:e.x,y:e.y,t:0,max:0.45});rings.push({x:e.x,y:e.y,t:0,max:0.4,r0:e.r,r1:e.r+90,col:'255,40,70',w:5});shake=Math.max(shake,18);U.stop=0.07}}}
  if(p>=1){U.ph='rec';U.t=0}
 }else if(U.ph==='rec'){U.t+=rdt;if(U.t>=u.rec){U.ph='';f.cd=0.2}}
}
function drawFistTrail(tr){ // estela de energia maldita: azul oscuro + rojo brillante (negro y rojo en el Destello Negro)
 if(tr.pts.length<2)return;const a=1-tr.t/tr.max,hw=tr.hot?1.5:1;
 ctx.lineCap='round';ctx.lineJoin='round';
 const L=tr.bf?[[22,'rgba(255,40,70,'+0.5*a+')'],[10,'rgba(0,0,0,'+0.9*a+')'],[3,'rgba(255,200,205,'+0.9*a+')']]:[[14*hw,tr.hot?'rgba(200,20,50,'+0.5*a+')':'rgba(25,45,190,'+0.45*a+')'],[7*hw,'rgba(255,55,75,'+0.75*a+')'],[2.5*hw,'rgba(255,225,230,'+0.9*a+')']];
 for(const[w,col]of L){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();tr.pts.forEach((q,i)=>ctx[i?'lineTo':'moveTo'](q[0],q[1]));ctx.stroke()}
 ctx.lineCap='butt';ctx.lineJoin='miter';
}
function drawBlackLightning(x,y,R,n,a){ // rayos negros con borde carmesi + chispas (se redibujan cada cuadro: titilan)
 ctx.lineJoin='round';ctx.lineCap='round';
 for(let i=0;i<n;i++){
  const an=Math.random()*6.283,len=R*(0.5+Math.random()*0.5),pts=[[x+Math.cos(an)*6,y+Math.sin(an)*6]];
  for(let j=1;j<=5;j++){const d=len*j/5,jit=(Math.random()-0.5)*R*0.35;pts.push([x+Math.cos(an)*d-Math.sin(an)*jit,y+Math.sin(an)*d+Math.cos(an)*jit])}
  for(const[w,col]of[[5,'rgba(255,40,70,'+0.85*a+')'],[2,'rgba(0,0,0,'+a+')']]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();pts.forEach((q,k)=>ctx[k?'lineTo':'moveTo'](q[0],q[1]));ctx.stroke()}
 }
 for(let i=0;i<n*2;i++){const an=Math.random()*6.283,d=R*(0.3+Math.random()*0.8),sx=x+Math.cos(an)*d,sy=y+Math.sin(an)*d;
  ctx.fillStyle='rgba(255,40,70,'+a+')';ctx.fillRect(sx-3,sy-3,6,6);ctx.fillStyle='rgba(0,0,0,'+a+')';ctx.fillRect(sx-2,sy-2,4,4)}
 ctx.lineCap='butt';ctx.lineJoin='miter';
}
function drawFists(){
 const f=player.fi,c=CHARS[charId].fist,u=CHARS[charId].ult,U=f.ult,t=performance.now()/1000;
 for(const tr of f.trails)drawFistTrail(tr);
 const charged=U.ph==='prep'||U.ph==='time',hot=f.zone>0;
 if(charged)drawBlackLightning(player.x,player.y,62,4,0.8);
 for(let h=0;h<2;h++){
  let ext=f.p[h].t>=0?punchExt(Math.min(1,f.p[h].t/c.dur)):0,rm=1,a=player.ang;
  const bf=h===1&&U.ph==='strike'&&U.perfect;
  if(h===1&&U.ph==='strike'){ext=easeOut(Math.min(1,U.t/u.strike));rm=u.reachMul;a=U.dir}
  const q=fistPos(h,ext,rm,a),big=h===1&&(charged||bf),r=8+(ext>0.2?2:0)+(big?4+1.5*Math.sin(t*20):0);
  ctx.fillStyle=big?'rgba(255,40,70,.4)':hot?'rgba(255,60,80,.35)':ext>0.2?'rgba(70,100,255,.4)':'rgba(70,100,255,.18)';
  ctx.beginPath();ctx.arc(q[0],q[1],r+7,0,7);ctx.fill();
  ctx.fillStyle=big?'#2a0710':'#f2cdb8';ctx.beginPath();ctx.arc(q[0],q[1],r,0,7);ctx.fill();
  ctx.strokeStyle=big||hot?'#ff2d4d':'#2a3cc0';ctx.lineWidth=2.5;ctx.stroke();
  if(big)drawBlackLightning(q[0],q[1],bf?90:46,bf?7:3,0.95);
  if(hot&&!big){ctx.save();ctx.globalCompositeOperation='lighter';const gg=ctx.createRadialGradient(q[0],q[1],1,q[0],q[1],r+16);gg.addColorStop(0,'rgba(255,90,100,.7)');gg.addColorStop(1,'rgba(255,30,60,0)');ctx.fillStyle=gg;ctx.beginPath();ctx.arc(q[0],q[1],r+16,0,7);ctx.fill();ctx.restore()}
 }
}
function drawFxUnder(){ // pantalla mas oscura mientras concentra la energia
 const skp=player.sk;if(skp&&skp.ult.ph==='charge'){ // Juicio Oseo: el mundo se oscurece mientras carga
  ctx.fillStyle='rgba(2,6,22,'+0.55*Math.min(1,skp.ult.t/0.5)+')';ctx.fillRect(Math.round(cam.x)-24,Math.round(cam.y)-24,W+48,H+48)}
 const f=player.fi;if(!f||f.dark<0.01)return;
 const cx=Math.round(cam.x)-24,cy=Math.round(cam.y)-24;
 ctx.fillStyle='rgba(8,0,14,'+0.4*f.dark+')';ctx.fillRect(cx,cy,W+48,H+48);
 const g=ctx.createRadialGradient(player.x,player.y,70,player.x,player.y,460);g.addColorStop(0,'rgba(255,0,40,0)');g.addColorStop(1,'rgba(110,0,25,'+0.4*f.dark+')');
 ctx.fillStyle=g;ctx.fillRect(cx,cy,W+48,H+48);
}
function drawFxOver(){
 for(const h of halves){ // orbe cortado en dos mitades que se separan siguiendo el tajo
  const k=h.t/h.max,e=easeOut(k),d=h.r*0.9*e,al=1-k*k;
  ctx.save();ctx.globalAlpha=al;ctx.translate(h.x+Math.cos(h.ang+1.5708)*h.s*d+h.vx*h.t,h.y+Math.sin(h.ang+1.5708)*h.s*d+h.vy*h.t);ctx.rotate(h.ang+h.s*0.5*e);
  ctx.beginPath();ctx.rect(-h.r-4,h.s>0?0:-h.r-4,h.r*2+8,h.r+4);ctx.clip();
  ctx.fillStyle=h.color;ctx.beginPath();ctx.arc(0,0,h.r,0,7);ctx.fill();
  ctx.strokeStyle='rgba(255,235,200,'+(1-k)+')';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-h.r,0);ctx.lineTo(h.r,0);ctx.stroke();ctx.restore()}
 for(const r of rings){const k=r.t/r.max,rad=r.r0+(r.r1-r.r0)*easeOut(k);ctx.strokeStyle='rgba('+r.col+','+(1-k)+')';ctx.lineWidth=Math.max(1,(r.w||4)*(1-k));ctx.beginPath();ctx.arc(r.x,r.y,rad,0,7);ctx.stroke()}
 for(const b of bolts){const k=b.t/b.max;drawBlackLightning(b.x,b.y,60+50*k,6,1-k)}
 const f=player.fi;
 if(f&&f.ult.ph==='time'){ // anillo de timing: clic cuando toca el circulo (se pone blanco en la ventana perfecta)
  const U=f.ult,u=CHARS[charId].ult,B=u.beat[U.lvl-1],w=u.win[U.lvl-1],tgt=player.r+14,
   r=tgt+(u.ring-tgt)*(1-Math.min(1,U.bt/B)),inWin=Math.abs(U.bt-B)<=w;
  if(inWin){ctx.fillStyle='rgba(255,255,255,.16)';ctx.beginPath();ctx.arc(player.x,player.y,tgt,0,7);ctx.fill()}
  ctx.lineWidth=2;ctx.strokeStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.arc(player.x,player.y,tgt,0,7);ctx.stroke();
  ctx.lineWidth=inWin?7:4;ctx.strokeStyle=inWin?'#fff':'#ff2d4d';ctx.beginPath();ctx.arc(player.x,player.y,Math.max(tgt,r),0,7);ctx.stroke();
 }
 drawJoOver();drawStormOver();drawKiOver();drawCbOver();drawRamOver();
}
function drawScreenFx(){ // destello de pantalla y cartel (coordenadas de pantalla)
 drawMeteoScreen();
 if(skyF>0){ctx.fillStyle='rgba(200,225,255,'+0.24*Math.min(1,skyF)+')';ctx.fillRect(0,0,W,H)}
 if(bfT>0){ // rayos negros con borde carmesi que cruzan toda la pantalla
  const k=bfT/0.5,r=mkRng(Math.floor(performance.now()/45)+77);
  for(let i=0;i<5;i++){const e0=r()<0.5,x0=e0?-40:W+40,y0=r()*H,x1=e0?W+40:-40,y1=r()*H;
   jag(x0,y0,x1,y1,r,70,[[14*k+3,'255,40,70',0.55],[5*k+1.5,'0,0,0',1]],Math.min(1,k*1.8))}}
 if(crackT>0){ // grieta de luz que parte la pantalla (tajo de la ulti de Vendetta)
  const k=crackT/0.35,sx=player.x-cam.x,sy=player.y-cam.y,c=Math.cos(crackAng),sn=Math.sin(crackAng),L=1300;
  ctx.save();ctx.globalCompositeOperation='lighter';
  jag(sx-c*L,sy-sn*L,sx+c*L,sy+sn*L,mkRng(crackSd),46,[[26*k,'255,30,50',0.4],[9*k+1,'255,150,160',0.9],[3,'255,255,255',1]],Math.min(1,k*1.6));
  const q=mkRng(crackSd+9);for(let i=0;i<3;i++){const t=(q()-0.5)*1.4,bx=sx+c*L*t,by=sy+sn*L*t,ba=crackAng+(q()<0.5?1:-1)*(0.7+q()*0.5);jag(bx,by,bx+Math.cos(ba)*220,by+Math.sin(ba)*220,mkRng(crackSd+i),18,[[6*k,'255,40,60',0.45],[1.6,'255,225,225',1]],k)}
  ctx.restore()}
 if(flashT>0&&flashLv===-3){const k=Math.min(1,flashT/0.4),q=k*k,sx=player.x-cam.x,sy=player.y-cam.y,g=ctx.createRadialGradient(sx,sy,10,sx,sy,Math.max(W,H)*0.8);g.addColorStop(0,'rgba(255,255,255,'+0.9*q+')');g.addColorStop(1,'rgba(150,180,255,'+0.55*q+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}else if(flashT>0&&flashLv===-2){ // CLIMA TEMPESTUOSO: destello azul eléctrico
  const k=Math.min(1,flashT/0.25),q=k*k;ctx.fillStyle='rgba(150,210,255,'+0.4*q+')';ctx.fillRect(0,0,W,H);
 }else if(flashT>0&&flashLv===-1){ // THE WORLD: blanco puro que se enfría a violeta
  const k=Math.min(1,flashT/0.35),q=k*k,sx=player.x-cam.x,sy=player.y-cam.y,g=ctx.createRadialGradient(sx,sy,20,sx,sy,Math.max(W,H)*0.8);
  g.addColorStop(0,'rgba(255,255,255,'+0.85*q+')');g.addColorStop(0.5,'rgba(190,160,255,'+0.5*q+')');g.addColorStop(1,'rgba(50,15,120,'+0.6*q+')');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 }else if(flashT>0&&flashLv>0){ // tajo de Vendetta: blanco-dorado al instante, se enfria a ambar y se apaga
  const k=Math.min(1,flashT/0.24),q=k*k,I=0.3+0.12*flashLv,sx=player.x-cam.x,sy=player.y-cam.y,g=ctx.createRadialGradient(sx,sy,20,sx,sy,Math.max(W,H)*0.75);
  g.addColorStop(0,'rgba(255,225,228,'+Math.min(1,I*1.6*q)+')');g.addColorStop(0.45,'rgba(255,50,70,'+I*q+')');g.addColorStop(1,'rgba(190,10,30,'+0.55*I*q+')');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 }else if(flashT>0){const k=Math.min(1,flashT/0.35);
  ctx.fillStyle=k>0.6?'rgba(255,255,255,'+0.7*(k-0.6)/0.4+')':'rgba(60,0,10,'+0.4*k/0.6+')';ctx.fillRect(0,0,W,H)}
 if(banner&&!paused&&!over){
  const el=banner.max-banner.t,ent=Math.min(1,el/0.32),slide=(1-easeOut(ent))*-170,al=Math.min(1,banner.t/0.3,el/0.12);
  if(el<0.5){ // barrido de luz
   const sx=-260+(W+520)*easeOut(Math.min(1,el/0.5)),g=ctx.createLinearGradient(sx-130,0,sx+130,0);
   g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(0.5,'rgba(255,255,255,'+0.28*(1-el/0.5)+')');g.addColorStop(1,'rgba(255,255,255,0)');
   ctx.fillStyle=g;ctx.fillRect(0,104,W,72)}
  ctx.globalAlpha=al;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 44px system-ui';{const bw=ctx.measureText(banner.text).width;if(bw>600)ctx.font='bold '+Math.max(24,Math.floor(44*600/bw))+'px system-ui'} // los carteles largos se achican para no meterse bajo el minimapa
  ctx.lineWidth=6;ctx.strokeStyle='#000';ctx.strokeText(banner.text,W/2+slide,140);ctx.fillStyle=banner.col;ctx.fillText(banner.text,W/2+slide,140);
  ctx.globalAlpha=1;ctx.textBaseline='alphabetic'}
 if(wWarn.length&&!paused&&!over)drawSpawnWarn();
}
function drawSpawnWarn(){ // flechitas en el borde de la pantalla: por dónde entra el próximo grupito
 const m=34,cxs=cam.x+W/2,cys=cam.y+H/2;
 for(const w of wWarn){
  const dx=w.x-cxs,dy=w.y-cys;if(Math.abs(dx)<W/2+10&&Math.abs(dy)<H/2+10)continue; // si ya se ve en pantalla no hace falta
  const a=Math.atan2(dy,dx),c=Math.cos(a),s=Math.sin(a),t=Math.min((W/2-m)/(Math.abs(c)||1e-6),(H/2-m)/(Math.abs(s)||1e-6)),x=W/2+c*t,y=H/2+s*t;
  const el=1.3-w.t,al=Math.min(1,el/0.12,w.t/0.5)*0.9,sz=11+3*Math.sin(el*14);
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=al;ctx.shadowColor='rgba(255,70,50,.9)';ctx.shadowBlur=12;
  ctx.fillStyle='#ff6a55';ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(sz,0);ctx.lineTo(-sz*0.7,-sz*0.8);ctx.lineTo(-sz*0.25,0);ctx.lineTo(-sz*0.7,sz*0.8);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.restore();
 }
}
function drawFistHud(){
 const f=player.fi,U=f.ult,u=CHARS[charId].ult;
 if(!U.ph)drawChargeBar(u,U.charge);
 else{
  const inT=U.ph==='time',seg=i=>U.ph==='prep'?0:inT?(i<U.lvl-1?1:i===U.lvl-1?Math.min(1,U.bt/u.beat[i]):0):(i<U.lvl?1:0);
  drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>{const sw3=(bw-8)/3;
   for(let i=0;i<3;i++){const x=bx+i*(sw3+4);ctx.fillStyle='#2a3142';ctx.fillRect(x,by,sw3,bh);ctx.fillStyle=inT?'#ff2d4d':'#7a2030';ctx.fillRect(x,by,sw3*seg(i),bh)}},
   U.ph==='prep'?'CONCENTRANDO ENERGÍA…':inT?'NIVEL '+U.lvl+' · ¡CLIC EN EL PULSO!':(U.perfect?'¡DESTELLO NEGRO!':'PULSO FALLIDO'),'#fff');
 }
 const cx=W-52,cy=H-62,z=f.zone>0; // medidor de velocidad de ataque (tras un Destello Negro perfecto)
 ctx.fillStyle='rgba(10,12,18,.7)';ctx.beginPath();ctx.arc(cx,cy,30,0,7);ctx.fill();
 ctx.strokeStyle=z?'#ff2d4d':'#3a4560';ctx.lineWidth=2;ctx.stroke();
 ctx.fillStyle=z?'#ffd1d8':'#fff';ctx.beginPath();ctx.roundRect(cx-11,cy-9,22,20,6);ctx.fill();
 ctx.fillStyle='#161a23';for(let i=0;i<3;i++)ctx.fillRect(cx-6+i*6,cy-9,1.5,8);
 ctx.fillStyle='#2a3142';ctx.fillRect(cx-36,cy+38,72,5);ctx.fillStyle='#ff2d4d';ctx.fillRect(cx-36,cy+38,72*(f.zone/u.zoneT),5);
 if(z){ctx.textAlign='right';ctx.textBaseline='middle';ctx.font='bold 13px system-ui';ctx.fillStyle='#ff6b86';ctx.fillText('Vel. ataque +'+Math.round((u.zoneAtk-1)*100)+'%',cx-38,cy+4);ctx.textBaseline='alphabetic'}
}
// ---- HUD de ultis: la MISMA barra y nombre para todos los personajes (cada uno aporta su tema de color) ----
function drawUltBar(name,th,hot,fillFn,text,tcol){
 if(!achCB)achUltUsed(); // la barra activa solo se dibuja mientras la ulti está en curso
 const bw=380,bh=22,bx=(W-bw)/2,by=H-50;
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 14px system-ui';
 ctx.fillStyle=hot?th.name:'#cfd6e4';ctx.fillText(name,W/2,by-11);
 ultBarFrame(bx,by,bw,bh,th,hot);ultBarClipStart(bx,by,bw,bh);
 fillFn(bx,by,bw,bh);
 ultBarClipEnd(bx,by,bw,bh,th,hot);
 if(text){ctx.fillStyle=tcol;ctx.font='bold 12px system-ui';ctx.fillText(text,W/2,by+bh/2+1)}
 ctx.textBaseline='alphabetic';
}
function drawAwakenBar(){ // barra de la ulti de Maki una vez despierta: llena y fija (la ulti se usa una vez por partida)
 const u=CHARS.maki.melee.ult,pl=0.5+0.5*Math.sin(performance.now()/260);achCB=true;
 drawUltBar('DESPERTAR',u.theme,true,(bx,by,bw,bh)=>{const g=ctx.createLinearGradient(bx,0,bx+bw,0);g.addColorStop(0,'#d95478');g.addColorStop(0.5,'#ff8aa6');g.addColorStop(1,'#d95478');ctx.globalAlpha=0.78+0.22*pl;ctx.fillStyle=g;ctx.fillRect(bx,by,bw,bh);ctx.globalAlpha=1},'ACTIVO · PERMANENTE',u.theme.textFull);achCB=false;
}
function drawChargeBar(u,charge){ // barra normal: carga 0-100% / LISTA
 const th=u.theme,full=charge>=u.max,pct=charge/u.max;achUltCharge(u,charge);achCB=true;
 drawUltBar(u.name,th,full,(bx,by,bw,bh)=>{ctx.fillStyle=full?(Math.sin(performance.now()/120)>0?th.hot[0]:th.hot[1]):th.fill;ctx.fillRect(bx,by,bw*pct,bh)},
  full?'¡LISTA! ESPACIO / Q':Math.floor(pct*100)+'%',full?th.textFull:'#e6ebf5');achCB=false;
}
function drawWaves(){
 const s=player.sw;if(!s||!s.wv.list.length)return;const W0=CHARS[charId].melee.wave;
 for(const w of s.wv.list){
  const al=Math.min(1,(W0.range-w.d)/160+0.15),ca=Math.cos(w.a),sa=Math.sin(w.a);
  for(let g=3;g>=0;g--){ // estela: copias que se quedan atras
   const bk=g*20,cx=w.x-ca*(W0.R+bk),cy=w.y-sa*(W0.R+bk),A=W0.A*(1-g*0.06),N=18,pts=[],ins=[];
   for(let i=0;i<=N;i++){const th=-A+2*A*i/N,tp=Math.cos(th/A*1.5708),ro=W0.R+5,ri=W0.R-5-17*tp,an=w.a+th;
    pts.push([cx+Math.cos(an)*ro,cy+Math.sin(an)*ro]);ins.push([cx+Math.cos(an)*ri,cy+Math.sin(an)*ri])}
   ctx.save();ctx.globalAlpha=al*(g?0.22/g:1);
   if(!g){ctx.shadowColor='rgba(255,40,60,.9)';ctx.shadowBlur=22}
   const gr=ctx.createLinearGradient(cx+ca*(W0.R-18),cy+sa*(W0.R-18),cx+ca*(W0.R+6),cy+sa*(W0.R+6));
   gr.addColorStop(0,'#c4162a');gr.addColorStop(0.55,'#ff5a6a');gr.addColorStop(1,'#fff');
   ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(const q of pts)ctx.lineTo(q[0],q[1]);for(let i=N;i>=0;i--)ctx.lineTo(ins[i][0],ins[i][1]);ctx.closePath();ctx.fill();
   if(!g){ctx.shadowBlur=0;ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=1.6;ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.stroke()}
   ctx.restore()}
 }
}
function wvHud(){ // habilidad 1: 3 cargas con recarga
 const s=player.sw,W0=CHARS[charId].melee.wave,wv=s.wv,cx=W-52,cy=H-134,r=24,on=wv.n>0;
 ctx.save();ctx.fillStyle='rgba(10,12,18,.72)';ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
 ctx.strokeStyle=on?(wv.flash>0?'#fff':'#ff2a3d'):'#3a4560';ctx.lineWidth=2.5;ctx.stroke();
 if(wv.n<W0.n){ctx.strokeStyle='rgba(255,106,122,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,r+5,-1.5708,-1.5708+6.283*wv.t/W0.rech);ctx.stroke()}
 ctx.strokeStyle=on?'#ffd0d6':'#5a6580';ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx-9,cy,15,-0.9,0.9);ctx.stroke(); // icono: arco de corte
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=on?'#fff':'#8d94a3';ctx.font='bold 12px system-ui';ctx.fillText('1',cx-r+1,cy-r+2);
 for(let i=0;i<W0.n;i++){ctx.fillStyle=i<wv.n?'#ff2a3d':'#2a3142';ctx.beginPath();ctx.arc(cx-14+i*14,cy+r+11,4.5,0,7);ctx.fill()}
 if(wv.n<W0.n){ctx.fillStyle='#ff9aa5';ctx.font='11px system-ui';ctx.textAlign='right';ctx.fillText((W0.rech-wv.t).toFixed(1)+'s',cx-r-8,cy)}
 if(wv.msg>0){ctx.globalAlpha=Math.min(1,wv.msg*2);ctx.fillStyle='#ff9aa5';ctx.font='bold 13px system-ui';ctx.textAlign='right';ctx.fillText('Sin cargas',cx-r-8,cy-14)}
 ctx.restore();
}
function drawSwordUlt(sw){
 const U=sw.ult,u=CHARS[charId].melee.ult;
 if(sw.state!=='ult'){drawChargeBar(u,U.charge);return}
 const chg=U.ph==='charge',used=U.ph==='strike'||U.ph==='rec'||U.ph==='out';
 drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>{
  const sw3=(bw-8)/3;
  for(let i=0;i<3;i++){const x=bx+i*(sw3+4),fl=chg?Math.max(0,Math.min(1,U.t/u.charge-i)):used&&i<U.hitLv?1:0;
   ctx.fillStyle='#2a3142';ctx.fillRect(x,by,sw3,bh);
   ctx.fillStyle=used?'#7a1a24':(chg&&i===U.lvl-1&&U.flash>0)?'#ffc0c8':'#ff2a3d';ctx.fillRect(x,by,sw3*fl,bh)}
 },chg&&U.lvl>=1?(U.lvl===3?'NIVEL 3 · AUTO '+Math.max(0,3*u.charge+u.auto-U.t).toFixed(1)+'s':'¡CLIC! · NIVEL '+U.lvl):'','#fff');
}
function drawFrostUlt(){
 const L=player.ul,u=CHARS[charId].ult,z=zones[zones.length-1];
 if(!z){drawChargeBar(u,L.charge);return}
 const left=Math.max(0,z.dur-z.t);
 drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>{ctx.fillStyle='#2a3142';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=u.theme.fill;ctx.fillRect(bx,by,bw*left/z.dur,bh)},'ACTIVA · '+left.toFixed(1)+'s','#fff');
}
function visible(e,m){return e.x>cam.x-m&&e.x<cam.x+W+m&&e.y>cam.y-m&&e.y<cam.y+H+m}
function drawDefenseCore(){
 const c=defenseCore;if(!c)return;
 const p=Math.max(0,c.hp/c.max),tm=performance.now()/1000,hit=c.hitAt&&performance.now()-c.hitAt<180;
 ctx.save();
 ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(c.x+3,c.y+42,64,25,0,0,7);ctx.fill();
 const glow=ctx.createRadialGradient(c.x,c.y,8,c.x,c.y,92);glow.addColorStop(0,'rgba(80,240,255,.3)');glow.addColorStop(1,'rgba(80,240,255,0)');
 ctx.fillStyle=glow;ctx.beginPath();ctx.arc(c.x,c.y,92,0,7);ctx.fill();
 ctx.strokeStyle=p>0.35?'rgba(112,245,255,.8)':'rgba(255,100,100,.85)';ctx.lineWidth=4;ctx.setLineDash([12,8]);ctx.lineDashOffset=-tm*24;ctx.beginPath();ctx.arc(c.x,c.y,c.r+15,0,7);ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle=hit?'rgba(255,115,100,.5)':'rgba(53,174,190,.36)';ctx.beginPath();ctx.arc(c.x,c.y,c.r,0,7);ctx.fill();
 ctx.save();ctx.translate(c.x,c.y);ctx.rotate(tm*0.35);
 const cg=ctx.createLinearGradient(-32,-32,32,32);cg.addColorStop(0,hit?'#fff1e8':'#ddffff');cg.addColorStop(1,hit?'#ff554b':'#16afc5');
 ctx.fillStyle=cg;ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=3;ctx.beginPath();
 for(let i=0;i<6;i++){const a=-Math.PI/2+i*Math.PI/3,r=i%2?29:39;ctx[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
 ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,9,0,7);ctx.fill();ctx.restore();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 12px system-ui';ctx.fillStyle='#e4ffff';ctx.fillText('PUNTO',c.x,c.y-c.r-39);
 bar(c.x-58,c.y-c.r-31,116,7,p,p>0.35?'#42e5d9':'#ff5d62');
 ctx.restore();
}
function draw(){
 ctx.clearRect(0,0,W,H);
 const shx=shake>0?(Math.random()-0.5)*shake:0,shy=shake>0?(Math.random()-0.5)*shake:0;
 breathV=1;if(zkT>0)breathV*=1+0.07*Math.pow(zkT/0.32,2);if(player.fi&&player.health.alive&&player.fi.ult.ph==='time'){const Fu=player.fi.ult,uu=CHARS[charId].ult,ph=Fu.bt/uu.beat[Fu.lvl-1];breathV*=1+(0.012+0.006*Fu.lvl)*Math.pow(Math.max(0,Math.sin(ph*Math.PI*2*(2+ph*3+Fu.lvl))),2)}
 ctx.save();if(zoomV*breathV!==1){ctx.translate(W/2,H/2);ctx.scale(zoomV*breathV,zoomV*breathV);ctx.translate(-W/2,-H/2)}ctx.translate(-Math.round(cam.x)+shx,-Math.round(cam.y)+shy);
 drawMap();drawMedkits();drawCoins();if(defenseCore)drawDefenseCore();
 for(const z of zones)drawZone(z);
 drawRamUnder();
 drawMortars();drawMeteorsUnder();drawEchoPend();drawStormBody();drawMeteoUnder();drawSpiderUnder();
 for(const e of enemies)if(visible(e,170)){const ox=e.x,oy=e.y;if(e.stun>0){e.x+=(Math.random()-0.5)*6;e.y+=(Math.random()-0.5)*6} // aturdido: vibra de verdad
  if(e.sjAir>0){const lh=sjLiftH(e);ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(e.x,e.y+e.r*0.8,Math.max(2,e.r*0.9-lh*0.2),e.r*0.3,0,0,7);ctx.fill();e.y-=lh} // Sanji: en el aire
  if(e.bo)drawBossTele(e);enFxUnder(e);if(e.xpl)drawExploder(e);if(e.mm)drawMimicBody(e);else orb(e,e.fa?phAlpha(e):1);if(e.elite)drawElite(e);if(e.ec)drawEcho(e);if(e.lc)drawLeech(e);if(e.fa)drawPhantom(e);if(e.t.mortar)drawMortarTube(e);if(e.bx)drawBoxer(e);if(e.th)drawThrower(e);if(e.hl)drawHealer(e);if(e.hlAt)drawHealGlow(e);enFxOver(e);if(e.bo)drawBossBody(e);if(e.fz&&e.fz.p>0)drawIce(e);if(e.immortal)drawMeter(e);e.x=ox;e.y=oy}
 for(const b of ebullets){if(b.echo){drawEchoBolt(b);continue}if(b.fire){drawFireFist(b);continue}if(b.hm){drawDevOrb(b);continue}if(b.petal){drawPetal(b);continue}if(b.fat){drawScrapBall(b);continue}ctx.fillStyle=b.col||'#ff9d9d';ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,7);ctx.fill();if(b.fat){ctx.strokeStyle='#fff3c0';ctx.lineWidth=3;ctx.stroke()}}
 drawTwinBeams();
 drawUpOrbs();drawUpFx();drawBooms();drawPotions();drawBots();
 for(const b of bullets){if(b.un){drawUnSpear(b);continue}if(b.rp){drawPellet(b);continue}if(b.arrow){drawArrow(b);continue}if(b.bl){drawBloodBullet(b);continue}if(b.spike){ctx.strokeStyle='rgba(170,225,255,.35)';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x-b.vx*0.045,b.y-b.vy*0.045);ctx.stroke();ctx.lineCap='butt';drawSpike(b.x,b.y,b.ang,1);continue}if(b.windCut){drawWindCut(b);continue}if(b.ram){ctx.strokeStyle='rgba(176,40,255,.55)';ctx.lineWidth=b.r*1.5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x-b.vx*0.03,b.y-b.vy*0.03);ctx.stroke();ctx.lineCap='butt';ctx.fillStyle='rgba(160,20,255,.35)';ctx.beginPath();ctx.arc(b.x,b.y,b.r*2.3,0,7);ctx.fill();ctx.fillStyle='#b312ff';ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,7);ctx.fill();ctx.fillStyle='#f0c8ff';ctx.beginPath();ctx.arc(b.x,b.y,b.r*0.42,0,7);ctx.fill();continue}ctx.fillStyle=b.color;ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,7);ctx.fill()}
 drawFxUnder();drawJoUnder();drawKiUnder();drawCbUnder();drawOrUnder();drawMzUnder();drawSvUnder();drawChUnder();drawRpUnder();drawUnUnder();drawUnSkUnder();sjDrawUnder();xhUnder();
 if(player.sk)drawSkBeams();
 if(player.health.alive){
   if(player.sk)drawSkullBack();
  ctx.strokeStyle='rgba(255,255,255,.25)';ctx.lineWidth=2;ctx.beginPath();
  ctx.moveTo(player.x+Math.cos(player.ang)*(player.r+4),player.y+Math.sin(player.ang)*(player.r+4));
  ctx.lineTo(player.x+Math.cos(player.ang)*(player.r+16),player.y+Math.sin(player.ang)*(player.r+16));ctx.stroke();
  if(player.mk)drawMakiDash();
  if(player.or)drawOrBody();else if(player.mz)drawMzBody();else if(player.wr)drawWindRam();else orb(player,1);
  if(player.ab)drawSpikes();
  if(player.cp)drawComp();
  if(player.sw){drawSword();drawWaves()}
  if(player.fi)drawFists();
  if(player.jo)drawJo();
  if(player.ki)drawKi();
  if(player.cb)drawCb();
  if(player.sk)drawSkulls();
  if(player.ra)drawRam();
  if(player.sv)drawSteve();
  if(player.rp)drawReaper();
  if(player.bb)drawBb();if(player.bt)drawBt();if(player.su)drawSu();if(player.sj)drawSj();
  if(player.un)drawUndyne();
  xhOver();
   drawDreamShield();
 }
 if(player.ch&&player.health.alive){drawChBeams();drawChForm()}
 drawFxOver();drawMeteorsOver();drawMeteoOver();drawSpiderOver();drawOrCosmos();drawBbWaves();drawBtOver();drawUnOver();drawUnSkOver();sjDrawOver();
 drawKillFx();drawVdFx();for(const p of parts){ctx.globalAlpha=Math.max(0,p.t/p.max);if(p.ln){vdSpark(p);continue}ctx.fillStyle=p.color;ctx.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s)}
 ctx.globalAlpha=1;ctx.font='bold 18px system-ui';ctx.textAlign='center';
 for(const d of dmgNums)drawDmgNum(d); // js/16
 ctx.globalAlpha=1;ctx.restore();drawWorldPost();drawShortSight();drawLeechHud();drawChFormFx();drawRpScreen();drawBbScreen();drawUnScreen(); // viñeta de la ulti de Choso: debajo del HUD para que se siga leyendo
 // HUD
 ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.font='bold 15px system-ui';ctx.fillStyle='#e6ebf5';
 const mm=Math.floor(time/60),ss=String(Math.floor(time%60)).padStart(2,'0');
 ctx.fillText(mode==='test'?'ZONA DE PRUEBAS   ·   Enemigos: '+enemies.length:mode==='defense'?'DEFENSA · Oleada '+wave+(wst==='break'?' · siguiente en '+Math.ceil(wbt)+'s':' · restan '+(wq.length+enemies.length))+' · Punto '+Math.ceil(defenseCore.hp)+'/'+defenseCore.max+'   Bajas: '+kills+'   Tiempo: '+mm+':'+ss:'Oleada '+wave+(wst==='break'?' · siguiente en '+Math.ceil(wbt)+'s':' · restan '+(wq.length+enemies.length))+'   Puntos: '+score+'   Bajas: '+kills+'   Tiempo: '+mm+':'+ss+'   Enemigos: '+enemies.length,14,24);
 if(defenseCore)bar(14,32,210,7,defenseCore.hp/defenseCore.max,defenseCore.hp/defenseCore.max>0.35?'#42e5d9':'#ff5d62');
 ctx.font='12px system-ui';ctx.fillStyle='#8b94a8';
   if(!over)ctx.fillText(cfg.touch?CHARS[charId].name:CHARS[charId].name+'  |  '+(mode==='test'?'N personaje':player.cb?'1 curar · 2 sombra':player.or?'1 humo · N personaje':player.mz?'1 furia · N personaje':player.sv?'1 espada/arco · 2 poción · N personaje':player.wr?'1 Paso Aéreo · 2 El Huma · N personaje':player.ch?'2 (mantén y suelta) Sangre Perforante · N personaje':player.mk?'1 embestida · ESPACIO ulti · N personaje':player.su?'1 corte mayor · ESPACIO ulti · N personaje':player.sj?'1 diable jambe · ESPACIO ulti · N personaje':player.un?'1 lluvia de lanzas · 2 jaula de tridentes · ESPACIO ulti · N personaje':(player.rp||player.bb||player.bt||player.su)?'ESPACIO ulti · 1-'+(KEYS.length>9?'0':KEYS.length)+' personaje':player.sw?'1 tajo de arco · N personaje':'1-'+(KEYS.length>9?'0':KEYS.length)+' personaje')+' · WASD mover · Mouse apuntar/disparar · R reiniciar',14,H-14);
 if(player.ab&&player.health.alive){const a=player.ab,cx=W/2,y=H-104;
  for(let i=0;i<4;i++){const on=a.slots[i],bl=a.state==='charging'&&i===a.gen;drawSpike(cx-45+i*30,y,-Math.PI/2,on||bl?1:0.5,bl?a.t/CHARS[charId].ab.genDelay:1,!on&&!bl)}
  ctx.textAlign='center';ctx.font='12px system-ui';ctx.fillStyle='#bfe9ff';
  ctx.fillText(a.state==='ready'?'¡Listo! CLIC':a.state==='launching'?'Lanzando…':'Cargando…',cx,y+22)}
  if(player.sw&&player.health.alive){
   if(player.mk){drawMakiHud();if(mkAw())drawAwakenBar();else drawChargeBar(CHARS[charId].melee.ult,player.sw.ult.charge)}
   else{const f=CHARS[charId].melee.fx,sw=player.sw,cx=W-52,cy=H-62,lv=Math.floor(sw.fx);
    ctx.fillStyle='rgba(10,12,18,.7)';ctx.beginPath();ctx.arc(cx,cy,30,0,7);ctx.fill();
    ctx.strokeStyle=lv>0?'#ff2a3d':'#3a4560';ctx.lineWidth=2;ctx.stroke();
    drawFox(cx,cy-1,19,'#fff');
    for(let i=0;i<f.max;i++){const x=cx-36+i*15,fl=Math.max(0,Math.min(1,sw.fx-i));
     ctx.fillStyle='#2a3142';ctx.fillRect(x,cy+38,12,5);ctx.fillStyle='#ff2a3d';ctx.fillRect(x,cy+38,12*fl,5)}
    if(lv>0){ctx.textAlign='right';ctx.font='bold 13px system-ui';ctx.fillStyle='#ff6b7a';ctx.fillText('Vel. ataque +'+Math.round(lv*f.spd*100)+'%',cx-38,cy+4)}
    drawSwordUlt(sw);wvHud()}
 }
 if(player.ul&&!player.ch&&player.health.alive)drawFrostUlt();
 if(player.ch&&player.health.alive)drawChosoHud();
 if(player.fi&&player.health.alive)drawFistHud();
 if(player.jo&&player.health.alive)drawJoHud();
 if(player.ki&&player.health.alive)drawKiHud();
 if(player.or&&player.health.alive)drawOrHud();
 if(player.rp&&player.health.alive)drawRpHud();
 if(player.bb&&player.health.alive)drawBbHud();if(player.bt&&player.health.alive)drawBtHud();if(player.su&&player.health.alive)drawSuHud();if(player.sj&&player.health.alive)drawSjHud();
 if(player.un&&player.health.alive)drawUnHud();
 if(player.health.alive)xhHud();
 if(player.cb&&player.health.alive)drawCbHud();
 if(player.mz&&player.health.alive)drawMzHud();
 if(player.ra&&player.health.alive)drawRamHud();
 if(player.wr&&player.health.alive)drawWindRamHud();
 if(player.sv&&player.health.alive)drawSvHud();
 if(player.st&&player.health.alive)drawStormHud();
 if(player.sk&&player.health.alive)drawSkullHud();
 if(stats.combo>=3&&player.health.alive){const k=Math.min(1,stats.comboT/2.5);ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.globalAlpha=0.35+0.65*k;ctx.font='bold 22px system-ui';ctx.fillStyle='#ffd54a';ctx.fillText('COMBO x'+stats.combo,W/2,30);ctx.fillRect(W/2-40,36,80*k,3);ctx.globalAlpha=1}
 drawBossBar();drawLvHud();drawCoinHud();drawMeteorTag();drawTotemHud();drawDiceHud();drawLbHud();
 drawCbScreen();
 drawScreenFx();
 if(mode==='test')drawPanel();
 // minimapa
 const aw=AR.x1-AR.x0,ah=AR.y1-AR.y0,mw=150,mh=mw*ah/aw,mx=W-mw-12,my=12,s=mw/aw;
 ctx.fillStyle='rgba(10,12,18,.75)';ctx.fillRect(mx,my,mw,mh);ctx.drawImage(MM,AR.x0/TS,AR.y0/TS,aw/TS,ah/TS,mx,my,mw,mh);
 ctx.strokeStyle='#3a4560';ctx.lineWidth=1;ctx.strokeRect(mx,my,mw,mh);
 if(defenseCore){ctx.fillStyle='#75f8ff';ctx.beginPath();ctx.arc(mx+(defenseCore.x-AR.x0)*s,my+(defenseCore.y-AR.y0)*s,4.5,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke()}
 for(const m of medkits)if(m.cd<=0){ctx.fillStyle='#fff';ctx.fillRect(mx+(m.x-AR.x0)*s-2.5,my+(m.y-AR.y0)*s-2.5,5,5);ctx.fillStyle='#e8213a';ctx.fillRect(mx+(m.x-AR.x0)*s-1,my+(m.y-AR.y0)*s-2.5,2,5);ctx.fillRect(mx+(m.x-AR.x0)*s-2.5,my+(m.y-AR.y0)*s-1,5,2)}
 for(const c of coins){ctx.fillStyle='#ffd54a';ctx.beginPath();ctx.arc(mx+(c.x-AR.x0)*s,my+(c.y-AR.y0)*s,c.chest?4.2:2.6,0,7);ctx.fill();ctx.strokeStyle='#7a4b00';ctx.lineWidth=0.8;ctx.stroke()}
 for(const e of enemies){ctx.fillStyle=e.color;const z=e.bo?5:2;ctx.fillRect(mx+(e.x-AR.x0)*s-z/2,my+(e.y-AR.y0)*s-z/2,z,z)}
 ctx.fillStyle=player.color;ctx.fillRect(mx+(player.x-AR.x0)*s-2,my+(player.y-AR.y0)*s-2,4,4);drawBotHud(mx,my,s);
 ctx.strokeStyle='rgba(255,255,255,.4)';ctx.strokeRect(mx+(cam.x-AR.x0)*s,my+(cam.y-AR.y0)*s,W*s,H*s);
 drawTouchUI();
 if(over)drawOver();
}
// ======================================================================
// ---- BATEADOR: bate de béisbol. Básico: 2 tajos anchos y un batazo fuerte que empuja a todos. Ulti HOME RUN: batazo de contacto, la pelota sale volando y el bateador corre 4 vueltas al diamante golpeando todo lo que toca ----
// Ataque básico: combo de 3 golpes mientras mantienes el clic: [0] tajo, [1] tajo en sentido contrario, [2] batazo fuerte (arco más ancho, más alcance y empuja).
// Ulti: carga → batazo de contacto (empuja a lo que tiene delante) → la pelota vuela → corre 4 vueltas al diamante con home en su posición. Cada vuelta golpea una vez a cada enemigo que toca. Invulnerable mientras corre.
function btInit(){return{st:'idle',k:0,kind:0,t:0,center:0,wa:0,ia:0.78,comboT:0,swPos:0,tr:null,trails:[],hit:new Set(),ult:{charge:0,ph:'',t:0,run:null,ball:null}}}
function btLock(){const b=player&&player.bt;return!!(b&&b.ult.ph!=='')} // sin moverse mientras dura la ulti
function btIdleOff(b){return b.k===2?0.14:(b.k===1?-1:1)*0.78}
function btBegin(b){b.kind=b.k;b.st='windup';b.t=0;b.wa=b.ia;b.center=player.ang;b.hit.clear();stats.shots++}
function btStrike(b,c){
 b.st='strike';b.t=0;b.center=player.ang;b.hit.clear();b.swPos=c.rest*(c.arc/2+0.45);
 b.tr={px:player.x,py:player.y,c:b.center,a0:b.swPos,a1:b.swPos,R:player.r+upMeleeReach(c.len),f:0,max:c.big?0.42:0.3,done:false,big:!!c.big};b.trails.push(b.tr);
 if(c.big){player.vx+=Math.cos(b.center)*150;player.vy+=Math.sin(b.center)*150;shake=Math.max(shake,4);sfxBbStab()}
 else sfxBbSlash(b.kind);
}
// golpe a un enemigo: daño, empuje y carga de ulti
function btHit(b,e,dmg,ux,uy,push,ult,big){
 const dm=e.health.damage(dmg);if(!(dm>0))return false;
 addDmg(e.x,e.y,dm,big?'#fff1dc':'#ffe2c2');burst(e.x,e.y,big?'#ffb070':'#ffd9a8',big?8:4);if(big)burst(e.x,e.y,'#ffffff',3);
 if(push>0)knock(e,ux,uy,e.bo?push*0.25:push);
 if(ult>0&&b.ult.ph==='')b.ult.charge=Math.min(CHARS.bateador.ult.max,b.ult.charge+ult);
 sfxBbHit(big);return true}
function btEnd(b,c){if(b.hit.size)stats.hits++;b.tr.done=true;b.st='recovery';b.t=0;b.k=b.k>=2?0:b.k+1;b.comboT=CHARS.bateador.bat.reset}
function btSwingStrike(b,c){ // tajo: barre un arco ancho, 1 golpe por enemigo
 const h=c.arc/2,L=upMeleeReach(c.len),p=Math.min(1,b.t/c.strike),a0=c.rest*(h+0.45),pos=a0-c.rest*(c.arc+0.7)*swing(p),lo=Math.min(a0,pos),hi=Math.max(a0,pos);
 b.swPos=pos;b.tr.a1=pos;b.tr.px=player.x;b.tr.py=player.y;
 for(const e of enemies){
  if(b.hit.has(e)||!e.health.alive||e.exploded)continue;
  const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy);if(d>player.r+L+e.r)continue;
  const r=angDiff(Math.atan2(dy,dx)-b.center),tol=Math.asin(Math.min(1,e.r/Math.max(d,e.r)));
  if(Math.abs(r)<=h+tol&&r>=lo-tol&&r<=hi+tol){b.hit.add(e);btHit(b,e,c.dmg,dx,dy,c.push,c.ult,!!c.big)}
 }
 if(p>=1)btEnd(b,c)}

// ---- ULTI: HOME RUN ----
function btPathPos(R,s){ // camino del corredor: home (abajo) → primera (derecha) → segunda (arriba) → tercera (izquierda) → home
 const side=Math.SQRT2*R,P=4*side,q=((s%P)+P)%P,i=Math.floor(q/side),f=(q-i*side)/side;
 const V=[[0,1],[1,0],[0,-1],[-1,0]],a=V[i],b=V[(i+1)%4];
 return{x:(a[0]+(b[0]-a[0])*f)*R,y:(a[1]+(b[1]-a[1])*f)*R,base:i,dir:Math.atan2(b[1]-a[1],b[0]-a[0])}}
function btStartUlt(){const b=player.bt,u=CHARS.bateador.ult,U=b.ult;
 U.charge=0;U.ph='swing';U.t=0;U.run=null;U.ball=null;b.st='idle';b.t=0;b.k=0;b.comboT=0;b.ia=0.78;b.trails.length=0;stats.shots++;
 shake=Math.max(shake,5);
 rings.push({x:player.x,y:player.y,t:0,max:0.5,r0:player.r,r1:150,col:'255,176,112',w:6});
 sfxBbCast()}
function btContact(b,u,U){ // ¡HOME RUN! el batazo conecta: golpea a lo que tiene delante y la pelota sale volando
 U.ph='run';U.t=0;const hx=player.x,hy=player.y,ang=player.ang,H=u.hr;
 for(const e of enemies){
  if(!e.health.alive||e.exploded)continue;
  const dx=e.x-hx,dy=e.y-hy,d=Math.hypot(dx,dy);if(d>player.r+H.reach+e.r)continue;
  if(Math.abs(angDiff(Math.atan2(dy,dx)-ang))>H.arc/2+Math.asin(Math.min(1,e.r/Math.max(d,e.r))))continue;
  btHit(b,e,H.dmg,dx,dy,H.push,0,true)}
 U.ball={x0:hx,y0:hy,a:ang,t:0};
 const cx=clamp(hx,u.R+60,WW-u.R-60),cy=clamp(hy-u.R,u.R+60,WH-u.R-60);
 U.run={cx,cy,fx:hx,fy:hy,walk:0,s:0,lap:0,base:0,dir:ang,lapHit:new Set()};
 shake=Math.max(shake,14);hitStop=Math.max(hitStop,0.08);
 rings.push({x:hx,y:hy,t:0,max:0.5,r0:player.r,r1:260,col:'255,176,112',w:10});
 rings.push({x:hx,y:hy,t:0,max:0.8,r0:player.r,r1:420,col:'255,241,220',w:4});
 burst(hx,hy,'#fff1dc',12);burst(hx,hy,'#ffb070',10);sfxBbWave()}
function btRun(dt,u,U,b){
 const r=U.run,R=u.R,P=4*Math.SQRT2*R;
 if(r.walk<0.18){ // primero llega a home desde donde bateó
  r.walk+=dt;const q=smooth(Math.min(1,r.walk/0.18));
  player.x=r.fx+(r.cx-r.fx)*q;player.y=r.fy+(r.cy+R-r.fy)*q;player.vx=0;player.vy=0;
  shake=Math.max(shake,2);return}
 r.s+=u.speed*dt;
 const lap=Math.floor(r.s/P),pos=btPathPos(R,r.s);
 player.x=r.cx+pos.x;player.y=r.cy+pos.y;player.vx=0;player.vy=0;pushOut(player);
 r.dir=pos.dir;
 if(lap!==r.lap){r.lap=lap;r.lapHit=new Set(); // vuelta completa: nuevo golpe para todos
  rings.push({x:player.x,y:player.y,t:0,max:0.45,r0:player.r,r1:120,col:'255,176,112',w:5});shake=Math.max(shake,6);sfxBbSlash(2)}
 if(pos.base!==r.base){r.base=pos.base;burst(player.x,player.y,'#ffffff',5);sfxBbHit(false)}
 for(const e of enemies){ // golpea a todo lo que toca: 1 vez por vuelta
  if(r.lapHit.has(e)||!e.health.alive||e.exploded)continue;
  const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy);
  if(d>player.r+e.r+u.reach)continue;
  r.lapHit.add(e);btHit(b,e,u.dmg,dx,dy,u.push,0,false)}
 if(parts.length<120*Q.p&&Math.random()<dt*40)parts.push({x:player.x+(Math.random()-0.5)*14,y:player.y+(Math.random()-0.5)*14,vx:(Math.random()-0.5)*40,vy:-20-Math.random()*40,t:0.35,max:0.35,color:Math.random()<0.5?'#d7b08a':'#fff1dc',s:3+Math.random()*2});
 if(r.s>=u.laps*P){ // 4 vueltas completas: termina en home
  U.ph='rec';U.t=0;stats.hits++;
  rings.push({x:player.x,y:player.y,t:0,max:0.7,r0:player.r,r1:240,col:'255,241,220',w:8});
  burst(player.x,player.y,'#fff1dc',10);shake=Math.max(shake,10);sfxBbWave()}
}
function btUltUpdate(dt,C){
 const b=player.bt,u=C.ult,U=b.ult;U.t+=dt;
 if(U.ph==='swing'){ // el bateador carga el batazo: tiembla la pantalla
  shake=Math.max(shake,1+2*Math.min(1,U.t/u.swing));
  if(U.t>=u.swing)btContact(b,u,U);
 }else if(U.ph==='run'){btRun(dt,u,U,b)}
 else if(U.t>=u.rec){U.ph='';U.t=0;U.run=null}
}
function updateBateador(dt){
 const b=player&&player.bt;if(!b)return;
 const C=CHARS.bateador,H0=C.bat,u=C.ult,U=b.ult;
 if(U.ball){U.ball.t+=dt;if(U.ball.t>=u.ballT)U.ball=null}
 for(let i=b.trails.length-1;i>=0;i--){const tr=b.trails[i];if(tr.done&&(tr.f+=dt)>=tr.max)b.trails.splice(i,1)}
 if(!player.health.alive)return;
 if(U.ph!==''){btUltUpdate(dt,C);return}
 player.speed=C.speed*(b.st==='windup'||b.st==='strike'?0.72:1); // pesada: avanza más lento mientras golpea
 if((b.st==='idle'||b.st==='recovery')&&U.charge>=u.max&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight)){btStartUlt();return} // ulti: barra llena + Espacio / Q / Shift
 dt*=upAtkSpeed();
 if(b.st==='idle'){
  b.ia+=(btIdleOff(b)-b.ia)*Math.min(1,dt*14);
  if(b.k>0&&(b.comboT-=dt)<=0)b.k=0; // pasó mucho tiempo sin atacar: el combo vuelve al primer golpe
  if(mouse.down)btBegin(b);
 }else if(b.st==='windup'){
  const c=H0.sw[b.kind];b.t+=dt;b.center=player.ang;if(b.t>=c.windup)btStrike(b,c);
 }else if(b.st==='strike'){
  const c=H0.sw[b.kind];b.t+=dt;btSwingStrike(b,c);
 }else{ // recovery: si mantienes el clic, el siguiente golpe sale sin esperar a que termine del todo
  const c=H0.sw[b.kind];b.t+=dt;b.center+=angDiff(player.ang-b.center)*Math.min(1,dt*10);
  if(mouse.down&&b.t>=c.recovery*0.5){b.ia=angDiff(btPose(b).a-player.ang);btBegin(b)}
  else if(b.t>=c.recovery){b.st='idle';b.t=0;b.ia=btIdleOff(b)}
 }
}

// ---- Dibujo ----
function btPose(b){ // ángulo del bate, desplazamiento a lo largo de su eje, brillo y si está "caliente"
 const C=CHARS.bateador,H0=C.bat,U=b.ult,t=performance.now()/1000;
 let a=player.ang+b.ia+Math.sin(t*2.2)*0.04,off=0,glow=0.9,hot=false;
 if(U.ph==='swing'){const p=Math.min(1,U.t/C.ult.swing);a=player.ang+1.9*(1-smooth(p))-1.1*smooth(p);glow=1+1.8*p;hot=p>0.5}
 else if(U.ph==='run'){a=(U.run?U.run.dir:player.ang)+1.25;glow=1.3} // al hombro mientras corre
 else if(U.ph==='rec'){const q=Math.min(1,U.t/C.ult.rec);a=player.ang-1.1*(1-smooth(q))+b.ia*smooth(q);glow=1+1.2*(1-q)}
 else if(b.st==='windup'){const c=H0.sw[b.kind],p=Math.min(1,b.t/c.windup),tgt=c.rest*(c.arc/2+(c.big?0.9:0.45));a=player.ang+b.wa+(tgt-b.wa)*smooth(p);off=c.big?-14*smooth(p):0}
 else if(b.st==='strike'){const c=H0.sw[b.kind];a=b.center+b.swPos;glow=c.big?2:1.5;hot=!!c.big;off=c.big?-6:0}
 else if(b.st==='recovery'){const c=H0.sw[b.kind],q=Math.min(1,b.t/c.recovery),h=c.arc/2,S=b.center-c.rest*(h+0.25),T=player.ang+btIdleOff(b);a=S+angDiff(T-S)*smooth(q)}
 return{a,off,glow,hot}}
function btDrawTrail(tr){const t=tr.done?Math.max(0,1-tr.f/tr.max):1;if(t<=0)return;
 const lo=Math.min(tr.a0,tr.a1),hi=Math.max(tr.a0,tr.a1);if(hi-lo<0.01)return;
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
 ctx.strokeStyle='rgba(255,176,112,'+(0.5*t)+')';ctx.lineWidth=tr.big?10:6;
 ctx.beginPath();ctx.arc(tr.px,tr.py,tr.R,tr.c+lo,tr.c+hi);ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,'+(0.6*t)+')';ctx.lineWidth=2.5;
 ctx.beginPath();ctx.arc(tr.px,tr.py,tr.R,tr.c+hi-0.12,tr.c+hi);ctx.stroke();
 ctx.restore()}
const BAT_IMG=new Image();BAT_IMG.src='assets/img_04.png'; // sprite del bate (mango a la izquierda, barril a la derecha)
const BAT_SCALE=0.5; // tamaño del bate (1 = tamaño original)
function drawBatBody(px,py,a,off,glow,hot){ // bate de aluminio: el mango queda cerca del jugador y el barril apunta hacia afuera
 const r0=player.r*0.55+off,r1=player.r+168*BAT_SCALE+off,ux=Math.cos(a),uy=Math.sin(a),Lb=r1-r0;
 ctx.save();ctx.lineCap='round';
 if(glow>1){ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(255,170,90,'+(0.22*glow)+')';ctx.lineWidth=(18+4*glow)*BAT_SCALE*1.3;ctx.beginPath();ctx.moveTo(px+ux*(r0+Lb*0.4),py+uy*(r0+Lb*0.4));ctx.lineTo(px+ux*r1,py+uy*r1);ctx.stroke();ctx.globalCompositeOperation='source-over'}
 if(BAT_IMG.complete&&BAT_IMG.naturalWidth){const h=Lb*BAT_IMG.naturalHeight/BAT_IMG.naturalWidth;ctx.translate(px+ux*r0,py+uy*r0);ctx.rotate(a);ctx.drawImage(BAT_IMG,0,-h/2,Lb,h)}
 else{ctx.strokeStyle='#2b2b2b';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(px+ux*r0,py+uy*r0);ctx.lineTo(px+ux*(r0+Lb*0.35),py+uy*(r0+Lb*0.35));ctx.stroke();ctx.strokeStyle='#c8c8c8';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(px+ux*(r0+Lb*0.35),py+uy*(r0+Lb*0.35));ctx.lineTo(px+ux*r1,py+uy*r1);ctx.stroke()}
 ctx.restore()}
function drawBt(){const b=player.bt;if(!b)return;
 for(const tr of b.trails)btDrawTrail(tr);
 const P=btPose(b);drawBatBody(player.x,player.y,P.a,P.off,P.glow,P.hot)}
function btDrawDiamond(r,R){const P=[[0,1],[1,0],[0,-1],[-1,0]].map(p=>[r.cx+p[0]*R,r.cy+p[1]*R]);
 ctx.save();ctx.beginPath();ctx.moveTo(P[0][0],P[0][1]);for(let i=1;i<4;i++)ctx.lineTo(P[i][0],P[i][1]);ctx.closePath();
 ctx.fillStyle='rgba(150,96,50,0.3)';ctx.fill();ctx.strokeStyle='rgba(255,255,255,0.6)';ctx.lineWidth=3;ctx.stroke();
 for(let i=0;i<4;i++){const x=P[i][0],y=P[i][1],on=i===r.base;ctx.fillStyle=on?'#ffffff':'rgba(255,255,255,0.55)';ctx.beginPath();ctx.moveTo(x,y-11);ctx.lineTo(x+11,y);ctx.lineTo(x,y+11);ctx.lineTo(x-11,y);ctx.closePath();ctx.fill()}
 ctx.restore()}
function btDrawBall(B,u){const p=Math.min(1,B.t/u.ballT);
 const h=260*Math.sin(Math.PI*p),d=40+560*easeOut(p),gx=B.x0+Math.cos(B.a)*d,gy=B.y0+Math.sin(B.a)*d;
 ctx.save();
 ctx.globalAlpha=0.35;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(gx,gy,7+h*0.02,4+h*0.01,0,0,7);ctx.fill(); // sombra en el suelo
 for(let k=1;k<=5;k++){const q=Math.max(0,p-k*0.035),dd=40+560*easeOut(q),hh=260*Math.sin(Math.PI*q);ctx.globalAlpha=0.35*(1-k/6);ctx.fillStyle='#fff1dc';ctx.beginPath();ctx.arc(B.x0+Math.cos(B.a)*dd,B.y0+Math.sin(B.a)*dd-hh,4,0,7);ctx.fill()}
 ctx.globalAlpha=1;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(gx,gy-h,6+h*0.03,0,7);ctx.fill();
 ctx.strokeStyle='#d8452a';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(gx,gy-h,6+h*0.03,0.6,2.4);ctx.stroke();
 ctx.restore()}
function drawBtOver(){ // en el mundo: aura al cargar, diamante mientras corre y la pelota
 const b=player&&player.bt;if(!b)return;const U=b.ult,u=CHARS.bateador.ult;
 if(U.ph==='swing'){const p=Math.min(1,U.t/u.swing),R2=player.r*(2+1.6*p),pl=0.5+0.5*Math.sin(performance.now()/80);
  ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(player.x,player.y,player.r*0.5,player.x,player.y,R2);g.addColorStop(0,'rgba(255,190,120,'+(0.28+0.12*pl)+')');g.addColorStop(1,'rgba(255,120,40,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(player.x,player.y,R2,0,7);ctx.fill();ctx.restore()}
 if(U.run&&(U.ph==='run'||U.ph==='rec'))btDrawDiamond(U.run,u.R);
 if(U.ball)btDrawBall(U.ball,u)}
function drawBtHud(){
 const b=player.bt,C=CHARS.bateador,u=C.ult,U=b.ult,cx=W/2,cy=H-80;
 ctx.save(); // combo: tajo · tajo · batazo (el siguiente golpe brilla)
 for(let i=0;i<3;i++){const x=cx+(i-1)*24,next=i===b.k&&U.ph==='',done=i<b.k;
  ctx.globalAlpha=next?1:done?0.75:0.4;ctx.fillStyle=next?'#ffe2b8':done?'#ffb070':'#4a3a30';
  const big=i===2,w=big?20:14,hh=big?8:5;ctx.fillRect(x-w/2,cy-hh/2,w,hh)}
 ctx.restore();
 if(U.ph===''){drawChargeBar(u,U.charge);return}
 const r=U.run,frac=U.ph==='swing'?Math.min(1,U.t/u.swing):(U.ph==='run'&&r)?Math.min(1,r.s/(u.laps*4*Math.SQRT2*u.R)):1-Math.min(1,U.t/u.rec);
 const lap=r?Math.min(u.laps,r.lap+1):0;
 const text=U.ph==='swing'?'¡PREPARANDO EL BATAZO…':U.ph==='run'?(r&&r.walk<0.18?'¡A CORRER!':'VUELTA '+lap+' / '+u.laps):'¡ANOTADO!';
 drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>{ctx.fillStyle='#2a3142';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=u.theme.fill;ctx.fillRect(bx,by,bw*frac,bh)},text,'#fff');
 if(U.ball){const t=U.ball.t,al=Math.min(1,(u.ballT-t)*2.5,t*5);
  if(al>0){ctx.save();ctx.globalAlpha=al;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 54px system-ui';ctx.lineWidth=6;ctx.strokeStyle='rgba(40,16,0,0.85)';ctx.strokeText('¡HOME RUN!',W/2,H*0.28);ctx.fillStyle='#ffd39a';ctx.fillText('¡HOME RUN!',W/2,H*0.28);ctx.restore()}}
}

// ---- BARBABLANCA: naginata pesada (tajo · tajo · estocada) y ulti MAREJADA GEMELA (dos olas gigantes, una por cada lado) ----
// Ataque básico: combo de 3 golpes que se repite mientras mantienes el clic: [0] tajo, [1] tajo en sentido contrario, [2] estocada larga hacia el frente que atraviesa a todos.
// Ulti: carga el mar (1 s) y lanza 2 olas que cruzan TODA la pantalla (una desde cada borde). Los enemigos del centro reciben las dos.
const BBK=['slash','slash','stab'];
function sfxBbSlash(i){if(!sfxOk('bbsl',70))return;sfxHiss('bandpass',1400+i*500,5200+i*600,0.13,0.17,1.2);sfxTone(520+i*80,210,0.1,0.07,'triangle')}
function sfxBbStab(){if(!sfxOk('bbst',90))return;sfxHiss('highpass',1800,7000,0.16,0.2,1);sfxTone(240,70,0.22,0.2,'sawtooth');sfxTone(90,40,0.25,0.18,'sine')}
function sfxBbHit(big){if(!sfxOk('bbht',45))return;sfxHiss('lowpass',2600,500,0.09,0.16);sfxTone(big?150:260,big?55:110,0.1,big?0.18:0.12,'sine')}
function sfxBbCast(){if(!sfxOk('bbc',400))return;sfxTone(60,150,0.95,0.2,'sine');sfxHiss('lowpass',500,1800,0.95,0.2,0.9);sfxTone(220,340,0.9,0.05,'triangle',0.1)}
function sfxBbWave(){if(!sfxOk('bbw',400))return;sfxHiss('lowpass',3200,300,1.5,0.32,0.7);sfxTone(130,38,1.3,0.26,'sine');sfxHiss('highpass',900,5000,0.8,0.12,0.8)}

// postura de espera: el arma aguarda en el lado donde empezará el siguiente tajo (o al frente si toca la estocada)
function bbIdleOff(b){return b.k===2?0.14:(b.k===1?-1:1)*0.78}
function bbBegin(b){b.kind=BBK[b.k];b.st='windup';b.t=0;b.wa=b.ia;b.center=player.ang;b.hit.clear();b.rest=b.k===1?-1:1;stats.shots++}
function bbStrike(b,c){
 b.st='strike';b.t=0;b.center=player.ang;b.hit.clear();
 const L=upMeleeReach(c.len);
 if(b.kind==='slash'){const h=c.arc/2;b.trails.push(b.tr={kind:0,ctr:b.center,a0:b.rest*(h+0.45),a1:b.rest*(h+0.45),R:player.r+L,f:0,max:0.38,done:false});sfxBbSlash(b.k)}
 else{
  b.trails.push(b.tr={kind:1,ctr:b.center,L:0,w:c.w,f:0,max:0.32,done:false,x:player.x,y:player.y});
  player.vx+=Math.cos(b.center)*c.lunge;player.vy+=Math.sin(b.center)*c.lunge;shake=Math.max(shake,3);sfxBbStab()}
}
// golpe a un enemigo: daño, empuje y carga de ulti
function bbHit(b,e,dmg,ux,uy,push,ult,big){
 const dm=e.health.damage(dmg);if(!(dm>0))return false;
 if(!big){e.cutAng=Math.atan2(uy,ux)+1.5708;e.cutAt=performance.now()}
 addDmg(e.x,e.y,dm,big?'#ffffff':'#d8f0ff');burst(e.x,e.y,big?'#e9f9ff':'#8fd3ff',big?8:4);if(big)burst(e.x,e.y,'#ffffff',3);
 if(push>0)knock(e,ux,uy,e.bo?push*0.25:push);
 const U=b.ult;if(U.ph==='')U.charge=Math.min(CHARS.barbablanca.ult.max,U.charge+ult);
 sfxBbHit(big);return true}
function bbEndStrike(b,c){
 if(b.hit.size)stats.hits++;
 b.tr.done=true;b.st='recovery';b.t=0;b.k=b.k>=2?0:b.k+1;b.comboT=CHARS.barbablanca.hal.reset}
function bbSlashStrike(b,c){ // tajo: barre un arco ancho, 1 golpe por enemigo
 const h=c.arc/2,L=upMeleeReach(c.len),p=Math.min(1,b.t/c.strike),a0=b.rest*(h+0.45),pos=a0-b.rest*(c.arc+0.7)*swing(p),lo=Math.min(a0,pos),hi=Math.max(a0,pos);b.tr.a1=pos;
 for(const e of enemies){
  if(b.hit.has(e)||!e.health.alive||e.exploded)continue;
  const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy);if(d>player.r+L+e.r)continue;
  const r=angDiff(Math.atan2(dy,dx)-b.center),tol=Math.asin(Math.min(1,e.r/Math.max(d,e.r)));
  if(Math.abs(r)<=h+tol&&r>=lo-tol&&r<=hi+tol){b.hit.add(e);bbHit(b,e,c.dmg,dx,dy,c.push,c.ult,false)}
 }
 if(p>=1)bbEndStrike(b,c)}
function bbStabStrike(b,c){ // estocada: línea recta hacia el frente que atraviesa a todos los enemigos del camino
 const L=upMeleeReach(c.len),p=Math.min(1,b.t/c.strike),reach=player.r+L*easeOut(Math.min(1,p*1.35)),ux=Math.cos(b.center),uy=Math.sin(b.center);b.tr.L=reach;
 for(const e of enemies){
  if(b.hit.has(e)||!e.health.alive||e.exploded)continue;
  const dx=e.x-player.x,dy=e.y-player.y,al=dx*ux+dy*uy,pe=-dx*uy+dy*ux;
  if(al<-e.r*0.3||al-e.r>reach||Math.abs(pe)>c.w/2+e.r*0.85)continue;
  b.hit.add(e);if(bbHit(b,e,c.dmg,ux,uy,c.push,c.ult,true)&&b.hit.size===1){hitStop=Math.max(hitStop,0.035);shake=Math.max(shake,4)}
 }
 if(p>=1)bbEndStrike(b,c)}

