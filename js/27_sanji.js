// ---- SANJI: combate a patadas (combo de 3) y ulti IFRIT JAMBE ----
// Básico (mantén el clic): [0] patada horizontal rápida · [1] patada ascendente (levanta a los enemigos chicos) · [2] giro de 360°.
// [1] DIABLE JAMBE: prende fuego a la pierna unos segundos: el básico quema, y el 3er golpe tiene más radio y suelta una explosión.
// Ulti: barra llena + Espacio / Q / Shift → se oscurece la pantalla y concentra energía (llamas azules y rayos) → dash al cursor →
// ráfaga de patadas → patada final con explosión azul. Es invulnerable durante toda la ulti.
// Todos los números están en CHARS.sanji (js/01). Reusa rings, burst, parts, decals, jag y los sonidos de Barbablanca.
// Se engancha en: js/01 (datos y reset) · js/02 (teclas, ulti táctil) · js/03 (update, invulnerable, cuerpo a cuerpo) ·
// js/04 freezeMul (enemigo en el aire) · js/07 (dibujo, HUD, cámara lenta) · js/08 (ficha) · js/11 (zona de pruebas).

function sjInit(){return{fire:false,dj:{t:0,cd:0,p1:false},burn:[],st:'idle',k:0,kind:0,t:0,center:0,side:1,comboT:0,hit:new Set(),trails:[],air:[],
 ult:{charge:0,ph:'',t:0,n:0,acc:0,tx:0,ty:0,x0:0,y0:0,dir:0,d:0,len:0,ghosts:[],kicks:[],boom:0,bx:0,by:0,hit:false}}}
function sjLock(){const s=player&&player.sj;return!!(s&&s.ult.ph!=='')} // la ulti mueve a Sanji sola
function sjSlow(){const s=player&&player.sj;return s&&s.ult.ph==='charge'&&player.health.alive?CHARS.sanji.ult.slow:1} // cámara lenta mientras concentra
function sjLiftH(e){return e.sjAir>0?Math.sin(Math.PI*(1-e.sjAir/CHARS.sanji.kick.lift.dur))*CHARS.sanji.kick.lift.h:0}

function sfxSjZap(){if(!sfxOk('sjzap',70))return;sfxHiss('highpass',2500+Math.random()*2500,7000,0.08,0.09,2);sfxTone(1500,300,0.07,0.04,'square')}
function sfxSjDash(){if(!sfxOk('sjdash',300))return;sfxHiss('bandpass',600,7000,0.3,0.3,1);sfxTone(700,80,0.3,0.14,'sawtooth')}
function sfxSjBoom(){if(!sfxOk('sjboom',500))return;sfxHiss('lowpass',5000,200,1.3,0.36,0.7);sfxTone(180,32,1.2,0.3,'sine');sfxHiss('highpass',1500,8000,0.5,0.16,1)}

function sjHit(s,e,dmg,ux,uy,push,ult,big){
 const dm=e.health.damage(dmg);if(!(dm>0))return false;
 addDmg(e.x,e.y,dm,big?'#e6f8ff':'#ffe9a8');burst(e.x,e.y,big?'#4fc3ff':'#ffd45a',big?7:4);if(big)burst(e.x,e.y,'#ffffff',2);
 if(push>0)knock(e,ux,uy,e.bo?push*0.25:push);
 if(ult>0&&s.ult.ph==='')s.ult.charge=Math.min(CHARS.sanji.ult.max,s.ult.charge+ult);
 return true}

// ---- Combo básico ----
function sjSw(s){const c=CHARS.sanji.kick.sw[s.kind];return s.fire&&s.kind===2?Object.assign({},c,{len:c.len+CHARS.sanji.diable.reach}):c} // Diable Jambe: el remate llega más lejos
function sjBurn(s,e){if(!e.health.alive)return;const D=CHARS.sanji.diable;if(!(e.sjFire>0)){s.burn.push(e);e.sjTick=0}e.sjFire=D.burn.dur} // no se acumula: solo se renueva
function sjBurnTick(s,dt){const B=CHARS.sanji.diable.burn;
 for(let i=s.burn.length-1;i>=0;i--){const e=s.burn[i];e.sjFire-=dt;e.sjTick+=dt;
  if(e.health.alive&&e.sjTick>=B.every-1e-6){e.sjTick-=B.every;const dm=e.health.damage(B.dmg);if(dm>0)addDmg(e.x,e.y-6,dm,'#ff9a3a')}
  if(e.sjFire<=0||!e.health.alive){e.sjFire=0;s.burn.splice(i,1)}
  else if(parts.length<130*Q.p&&Math.random()<dt*14)parts.push({x:e.x+(Math.random()-0.5)*e.r*1.6,y:e.y+(Math.random()-0.5)*e.r,vx:(Math.random()-0.5)*20,vy:-40-Math.random()*50,t:0.35,max:0.35,color:Math.random()<0.5?'#ff5a1f':'#ffc23c',s:3+Math.random()*3})}}
function sfxSjIgnite(){if(!sfxOk('sjig',400))return;sfxHiss('lowpass',400,3800,0.5,0.26,0.8);sfxTone(110,330,0.4,0.14,'sawtooth')}
function sfxSjPop(){if(!sfxOk('sjpop',150))return;sfxHiss('lowpass',3600,250,0.45,0.28,0.8);sfxTone(150,45,0.4,0.22,'sine')}
function sjIgnite(s){const D=CHARS.sanji.diable;s.dj.t=D.dur;s.dj.cd=D.cd;
 rings.push({x:player.x,y:player.y,t:0,max:0.45,r0:player.r,r1:110,col:'255,110,30',w:8});burst(player.x,player.y,'#ff5a1f',10);burst(player.x,player.y,'#ffc23c',8);shake=Math.max(shake,5);
 banner={t:1.1,max:1.1,text:D.name,col:'#ff8a3a'};sfxSjIgnite()}
function sjPop(s){ // explosión del 3er golpe
 const E=CHARS.sanji.diable.pop,x=player.x,y=player.y;
 for(const e of enemies){
  if(!e.health.alive||e.exploded)continue;
  const dx=e.x-x,dy=e.y-y;if(Math.hypot(dx,dy)>E.R+e.r)continue;
  if(sjHit(s,e,E.dmg,dx,dy,E.push,0,false))sjBurn(s,e)}
 rings.push({x,y,t:0,max:0.35,r0:30,r1:E.R,col:'255,100,20',w:14});rings.push({x,y,t:0,max:0.25,r0:20,r1:E.R*0.75,col:'255,220,130',w:7});
 for(let i=0;i<8;i++){const a=i*0.785+Math.random()*0.4;burst(x+Math.cos(a)*E.R*0.7,y+Math.sin(a)*E.R*0.7,i%2?'#ff5a1f':'#ffc23c',3)}
 decal('scorch',x,y,E.R*0.6,4);shake=Math.max(shake,8);sfxSjPop()}

function sjBegin(s){s.fire=s.dj.t>0;const c=CHARS.sanji.kick.sw[s.k];s.kind=s.k;s.st='windup';s.t=0;s.center=player.ang;s.side=c.side;s.hit.clear();stats.shots++}
function sjStrike(s,c){
 s.st='strike';s.t=0;s.center=player.ang;
 const R=player.r+upMeleeReach(c.len);
 s.trails.push({fire:s.fire,kind:s.kind,c:s.center,side:c.side,arc:c.arc,R,p:0,f:0,max:s.kind===2?0.3:0.2});
 if(s.kind===2){rings.push({x:player.x,y:player.y,t:0,max:0.3,r0:player.r,r1:R+10,col:'255,212,90',w:6});shake=Math.max(shake,4);sfxBbStab()}
 else{sfxBbSlash(s.kind);if(s.kind===1){player.vx+=Math.cos(s.center)*110;player.vy+=Math.sin(s.center)*110}}}
function sjLegAng(s,c,p){return s.center+c.side*(-c.arc/2+c.arc*easeOut(p))} // ángulo de la pierna durante el golpe
function sjSweep(s,c){
 const p=Math.min(1,s.t/c.strike),R=player.r+upMeleeReach(c.len),full=c.arc>=6.2,h=c.arc/2,cur=-h+c.arc*easeOut(p),tr=s.trails[s.trails.length-1];
 if(tr)tr.p=easeOut(p);
 for(const e of enemies){
  if(s.hit.has(e)||!e.health.alive||e.exploded)continue;
  const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy);if(d>R+e.r)continue;
  const tol=Math.asin(Math.min(1,e.r/Math.max(d,e.r)));
  let r=angDiff(Math.atan2(dy,dx)-s.center)*c.side; // medido en el sentido del golpe
  if(full){r=angDiff(r);if(r<-h)r+=6.283185;if(p<1&&r>cur+tol)continue}
  else if(Math.abs(r)>h+tol||r>cur+tol)continue;
  s.hit.add(e);if(!sjHit(s,e,c.dmg,dx,dy,c.push,c.ult,false))continue;sfxBbHit(s.kind===2);if(s.fire)sjBurn(s,e);
  const L=CHARS.sanji.kick.lift;
  if(c.lift&&!e.bo&&e.r<=L.maxR&&e.health.alive){e.sjAir=L.dur;if(!s.air.includes(e))s.air.push(e);rings.push({x:e.x,y:e.y+e.r,t:0,max:0.3,r0:4,r1:e.r+24,col:'255,240,200',w:3})}
 }
 if(p>=1){if(s.fire&&s.kind===2)sjPop(s);if(s.hit.size)stats.hits++;s.st='recovery';s.t=0;s.k=(s.k+1)%3;s.comboT=CHARS.sanji.kick.reset}}

// ---- ULTI: IFRIT JAMBE ----
function sjStartUlt(s){const u=CHARS.sanji.ult,U=s.ult;
 U.charge=0;U.ph='charge';U.t=0;U.n=0;U.acc=0;U.ghosts.length=0;U.kicks.length=0;U.hit=false;s.st='idle';s.t=0;s.k=0;s.trails.length=0;stats.shots++;
 player.vx=0;player.vy=0;
 banner={t:1.4,max:1.4,text:u.name,col:'#8fdcff'};
 rings.push({x:player.x,y:player.y,t:0,max:0.6,r0:150,r1:player.r,col:'90,190,255',w:6});
 sfxBbCast()}
function sjMoveTo(x,y){ // avanza en pasos cortos para no atravesar paredes
 const dx=x-player.x,dy=y-player.y,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/10));
 for(let i=0;i<n;i++){player.x=clamp(player.x+dx/n,player.r,WW-player.r);player.y=clamp(player.y+dy/n,player.r,WH-player.r);pushOut(player)}}
function sjArea(s,R,dmg,push,big){ // golpea a todo lo que esté a menos de R de Sanji
 let n=0;for(const e of enemies){
  if(!e.health.alive||e.exploded)continue;
  const dx=e.x-player.x,dy=e.y-player.y;if(Math.hypot(dx,dy)>R+e.r)continue;
  if(sjHit(s,e,dmg,dx,dy,push,0,big))n++}
 if(n)s.ult.hit=true;return n}
function sjBoom(s){const u=CHARS.sanji.ult,U=s.ult,x=player.x+Math.cos(U.dir)*44,y=player.y+Math.sin(U.dir)*44;
 U.ph='rec';U.t=0;U.boom=u.boomT;U.bx=x;U.by=y;
 for(const e of enemies){
  if(!e.health.alive||e.exploded)continue;
  const dx=e.x-x,dy=e.y-y;if(Math.hypot(dx,dy)>u.final.R+e.r)continue;
  if(sjHit(s,e,u.final.dmg,dx,dy,u.final.push,0,true))U.hit=true}
 for(let i=ebullets.length-1;i>=0;i--)if(Math.hypot(ebullets[i].x-x,ebullets[i].y-y)<u.final.R)ebullets.splice(i,1)
 if(U.hit)stats.hits++;
 rings.push({x,y,t:0,max:0.55,r0:20,r1:u.final.R,col:'70,170,255',w:18});
 rings.push({x,y,t:0,max:0.35,r0:10,r1:u.final.R*0.7,col:'255,255,255',w:10});
 rings.push({x,y,t:0,max:0.9,r0:30,r1:u.final.R*1.5,col:'120,200,255',w:5});
 burst(x,y,'#ffffff',14);burst(x,y,'#4fc3ff',18);burst(x,y,'#1f6dff',14);
 decal('scorch',x,y,110,6);decal('crack',x,y,120,7);
 shake=Math.max(shake,24);hitStop=Math.max(hitStop,0.12);negT=0.05;sfxSjBoom()}
function sjUlt(dt,C,s){
 const u=C.ult,U=s.ult;U.t+=dt;player.vx=0;player.vy=0;
 if(U.ph==='charge'){
  U.dir=player.ang;shake=Math.max(shake,0.5+3*Math.min(1,U.t/u.charge));
  if(Math.random()<dt*14)sfxSjZap();
  if(parts.length<140*Q.p&&Math.random()<dt*60){const a=Math.random()*6.283,d=50+Math.random()*60;
   parts.push({x:player.x+Math.cos(a)*d,y:player.y+Math.sin(a)*d,vx:-Math.cos(a)*d*2.4,vy:-Math.sin(a)*d*2.4,t:0.38,max:0.38,color:Math.random()<0.5?'#4fc3ff':'#d8f4ff',s:2.5+Math.random()*3})}
  if(U.t>=u.charge){ // sale disparado hacia el cursor
   let dx=mouse.x+cam.x-player.x,dy=mouse.y+cam.y-player.y;const d=Math.hypot(dx,dy)||1;
   U.len=Math.min(d,u.dash.range);U.dir=Math.atan2(dy,dx);U.d=0;U.ph='dash';U.t=0;s.hit.clear();
   rings.push({x:player.x,y:player.y,t:0,max:0.4,r0:player.r,r1:130,col:'90,190,255',w:8});sfxSjDash()}
 }else if(U.ph==='dash'){
  const step=Math.min(u.dash.speed*dt,U.len-U.d),ox=player.x,oy=player.y;
  U.ghosts.push({x:ox,y:oy,t:0,a:U.dir});
  sjMoveTo(ox+Math.cos(U.dir)*step,oy+Math.sin(U.dir)*step);U.d+=step;
  for(const e of enemies){ // atraviesa: golpea una vez a lo que roza
   if(s.hit.has(e)||!e.health.alive||e.exploded)continue;
   if(suSegDist(e.x,e.y,ox,oy,player.x,player.y)>e.r+player.r+14)continue;
   s.hit.add(e);if(sjHit(s,e,u.dash.dmg,Math.cos(U.dir),Math.sin(U.dir),0,0,true))U.hit=true}
  if(U.d>=U.len-0.5||U.t>u.dash.range/u.dash.speed+0.05){U.ph='flurry';U.t=0;U.acc=u.flurry.every}
 }else if(U.ph==='flurry'){
  U.acc+=dt;
  while(U.acc>=u.flurry.every&&U.n<u.flurry.n){
   U.acc-=u.flurry.every;U.n++;
   const a=U.dir+(U.n%2?1:-1)*(0.3+Math.random()*1.1);
   U.kicks.push({a,t:0,max:0.18});
   for(const e of enemies){ // los que están cerca quedan atrapados en la ráfaga
    if(!e.health.alive||e.bo||Math.hypot(e.x-player.x,e.y-player.y)>u.flurry.R+e.r)continue;
    e.atk=Math.max(e.atk,0.4)}
   sjArea(s,u.flurry.R,u.flurry.dmg,u.flurry.push,false);
   const hx=player.x+Math.cos(a)*68,hy=player.y+Math.sin(a)*68;
   burst(hx,hy,'#4fc3ff',4);rings.push({x:hx,y:hy,t:0,max:0.2,r0:4,r1:38,col:'150,220,255',w:4});
   shake=Math.max(shake,5);sfxBbHit(false);if(U.n%3===0)sfxSjZap()}
  if(U.n>=u.flurry.n){U.ph='final';U.t=0;sfxBbCast()}
 }else if(U.ph==='final'){ // toma impulso un instante y remata
  U.dir+=angDiff(player.ang-U.dir)*Math.min(1,dt*12);shake=Math.max(shake,3);
  if(U.t>=u.final.windup)sjBoom(s)
 }else if(U.t>=u.rec){U.ph='';U.t=0}
}
function updateSanji(dt,rdt){
 const s=player&&player.sj;if(!s)return;
 const C=CHARS.sanji,K=C.kick,u=C.ult,U=s.ult;
 for(let i=s.air.length-1;i>=0;i--){const e=s.air[i];e.sjAir-=dt;if(e.sjAir<=0||!e.health.alive){e.sjAir=0;s.air.splice(i,1)}}
 for(let i=s.trails.length-1;i>=0;i--){const t=s.trails[i];if((t.f+=rdt)>=t.max)s.trails.splice(i,1)}
 for(let i=U.ghosts.length-1;i>=0;i--)if((U.ghosts[i].t+=rdt)>=0.3)U.ghosts.splice(i,1)
 for(let i=U.kicks.length-1;i>=0;i--)if((U.kicks[i].t+=rdt)>=U.kicks[i].max)U.kicks.splice(i,1)
 if(U.boom>0)U.boom-=rdt;
 sjBurnTick(s,dt);
 if(s.dj.cd>0)s.dj.cd-=dt*upCdr();
 if(!player.health.alive)return;
 if(U.ph!==''){sjUlt(rdt,C,s);return}
 if(s.dj.t>0)s.dj.t-=dt; // la duración no corre durante la ulti
 {const k1=!!keys.Digit1;if(k1&&!s.dj.p1&&s.dj.cd<=0)sjIgnite(s);s.dj.p1=k1} // [1] Diable Jambe
 const busy=s.st==='windup'||s.st==='strike';
 player.speed=C.speed*(busy?0.85:1);
 if(!busy&&U.charge>=u.max&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight)){sjStartUlt(s);return}
 dt*=upAtkSpeed();
 if(s.st==='idle'){
  if(s.k>0&&(s.comboT-=dt)<=0)s.k=0; // mucho rato sin patear: el combo vuelve al primer golpe
  if(mouse.down)sjBegin(s);
 }else if(s.st==='windup'){
  const c=sjSw(s);s.t+=dt;s.center=player.ang;if(s.t>=c.windup)sjStrike(s,c);
 }else if(s.st==='strike'){
  const c=sjSw(s);s.t+=dt;sjSweep(s,c);
 }else{const c=sjSw(s);s.t+=dt;
  if(s.t>=c.recovery){s.st='idle';s.t=0;if(mouse.down)sjBegin(s)}}
}

// ---- Dibujo ----
function sjLeg(x,y,a,len,hot){ // pierna: pantalón negro + zapato; hot: 'blue' (ulti), 'red' (Diable Jambe) o false
 const red=hot==='red';
 const c=Math.cos(a),sn=Math.sin(a),x0=x+c*player.r*0.5,y0=y+sn*player.r*0.5,x1=x+c*len,y1=y+sn*len;
 ctx.save();ctx.lineCap='round';
 if(hot){ctx.globalCompositeOperation='lighter';
  for(const[w,col]of red?[[30,'rgba(255,60,10,.3)'],[19,'rgba(255,150,30,.55)']]:[[30,'rgba(30,100,255,.28)'],[19,'rgba(70,180,255,.5)']]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1+c*8,y1+sn*8);ctx.stroke()}
  ctx.globalCompositeOperation='source-over'}
 ctx.strokeStyle=red?'#ffd070':hot?'#dff6ff':'rgba(255,255,255,.35)';ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();
 ctx.strokeStyle='#14161d';ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();
 ctx.translate(x1,y1);ctx.rotate(a);ctx.fillStyle='#0a0b10';ctx.strokeStyle=red?'#ff8a2a':hot?'#9fe4ff':'#c9a24a';ctx.lineWidth=1.5;
 ctx.beginPath();ctx.ellipse(4,0,10,7,0,0,7);ctx.fill();ctx.stroke();
 ctx.restore()}
function sjDrawTrail(t){const al=Math.max(0,1-t.f/t.max);if(al<=0||t.p<=0)return;
 const h=t.arc/2,a0=t.c-t.side*h,a1=t.c+t.side*(-h+t.arc*t.p),ccw=t.side<0;
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
 for(const[w,col,dr]of t.fire?[[t.kind===2?24:17,'255,60,10',-6],[9,'255,150,30',0],[3,'255,230,150',3]]:t.kind===2?[[20,'255,170,40',-6],[9,'255,215,110',0],[3,'255,255,255',3]]:[[13,'255,190,60',-4],[3,'255,255,255',2]]){
  ctx.strokeStyle='rgba('+col+','+0.6*al+')';ctx.lineWidth=w*(0.4+0.6*al);ctx.beginPath();ctx.arc(player.x,player.y,Math.max(1,t.R+dr-8),a0,a1,ccw);ctx.stroke()}
 if(t.kind===1){ // patada ascendente: media luna que sube delante
  const fx=player.x+Math.cos(t.c)*t.R*0.72,fy=player.y+Math.sin(t.c)*t.R*0.72-34*(1-al);
  ctx.strokeStyle='rgba(255,240,200,'+0.85*al+')';ctx.lineWidth=6*al+1;
  ctx.beginPath();ctx.arc(fx,fy+12,26,Math.PI*1.15,Math.PI*1.85);ctx.stroke();
  for(const dx of[-14,0,14]){ctx.beginPath();ctx.moveTo(fx+dx,fy+8);ctx.lineTo(fx+dx,fy-14-10*(dx?0:1));ctx.lineWidth=2.5*al;ctx.stroke()}}
 ctx.restore()}
function sjFlames(x,y,r,k,red){ // lenguas de fuego (azul o rojo) que suben alrededor del cuerpo
 const t=performance.now()/1000;ctx.save();ctx.globalCompositeOperation='lighter';
 const g=ctx.createRadialGradient(x,y,r*0.4,x,y,r*3);g.addColorStop(0,(red?'rgba(255,120,30,':'rgba(60,160,255,')+0.45*k+')');g.addColorStop(1,red?'rgba(255,40,0,0)':'rgba(20,60,255,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*3,0,7);ctx.fill();
 for(const[n,sc,col]of red?[[9,0.8,'rgba(255,50,10,'],[6,0.55,'rgba(255,140,30,'],[4,0.3,'rgba(255,230,150,']]:[[11,1,'rgba(30,100,255,'],[8,0.7,'rgba(70,190,255,'],[5,0.4,'rgba(220,248,255,']]){
  ctx.fillStyle=col+0.55*k+')';
  for(let i=0;i<n;i++){const a=i*6.283/n+t*1.5*sc,bx=x+Math.cos(a)*r*0.95,by=y+Math.sin(a)*r*0.6,h=r*(1+0.7*Math.abs(Math.sin(t*11+i*2.3)))*sc*(0.4+0.6*k),w=r*0.36*sc;
   ctx.beginPath();ctx.moveTo(bx-w,by);ctx.quadraticCurveTo(bx-w*0.4,by-h*0.6,bx+Math.sin(t*9+i)*w,by-h*1.5);ctx.quadraticCurveTo(bx+w*0.8,by-h*0.5,bx+w,by);ctx.closePath();ctx.fill()}}
 ctx.restore()}
function sjBolts(x,y,R,n,a){ // rayos azules (usa jag, se redibujan cada cuadro: titilan)
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(let i=0;i<n;i++){const an=Math.random()*6.283,d=R*(0.6+Math.random()*0.6);
  jag(x+Math.cos(an)*12,y+Math.sin(an)*12,x+Math.cos(an)*d,y+Math.sin(an)*d,Math.random,d*0.55,[[6,'40,120,255',0.45],[2,'200,240,255',1]],a)}
 ctx.restore()}
function sjDrawUnder(){ // se oscurece la pantalla y queda un resplandor azul alrededor de Sanji
 const s=player.sj;if(!s||!player.health.alive)return;const U=s.ult,u=CHARS.sanji.ult;if(U.ph==='')return;
 const k=U.ph==='charge'?Math.min(1,U.t/0.35):U.ph==='rec'?Math.max(0,1-U.t/u.rec):1,cx=Math.round(cam.x)-24,cy=Math.round(cam.y)-24;
 ctx.fillStyle='rgba(2,6,24,'+0.45*k+')';ctx.fillRect(cx,cy,W+48,H+48);
 const g=ctx.createRadialGradient(player.x,player.y,30,player.x,player.y,240);g.addColorStop(0,'rgba(40,130,255,'+0.28*k+')');g.addColorStop(1,'rgba(40,130,255,0)');
 ctx.fillStyle=g;ctx.fillRect(cx,cy,W+48,H+48)}
function drawSj(){
 const s=player.sj;if(!s)return;const U=s.ult,C=CHARS.sanji,u=C.ult;
 if(U.ph===''){
  const on=s.dj.t>0,busy=s.st==='windup'||s.st==='strike';
  if(on){const k=Math.min(1,s.dj.t/0.6);sjFlames(player.x,player.y+4,player.r*1.2,k,true);orb(player,1);
   if(!busy)sjLeg(player.x,player.y,player.ang+1.9,player.r+22,'red')}
  for(const t of s.trails)sjDrawTrail(t);
  if(s.st==='windup'||s.st==='strike'){const c=sjSw(s),p=Math.min(1,s.t/c.strike),R=player.r+upMeleeReach(c.len),hot=s.fire?'red':false;
   if(s.st==='windup')sjLeg(player.x,player.y,s.center-c.side*Math.min(c.arc/2,1.9),player.r+12,hot);
   else sjLeg(player.x,player.y,sjLegAng(s,c,p),s.kind===1?player.r+14+(R-player.r-14)*easeOut(p):R-6,hot)}
  return}
 for(const g of U.ghosts){const al=1-g.t/0.3;ctx.save();ctx.globalCompositeOperation='lighter';
  ctx.fillStyle='rgba(50,150,255,'+0.45*al+')';ctx.beginPath();ctx.arc(g.x,g.y,player.r*(0.5+0.5*al),0,7);ctx.fill();
  ctx.strokeStyle='rgba(180,230,255,'+0.6*al+')';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(g.x,g.y);ctx.lineTo(g.x-Math.cos(g.a)*46,g.y-Math.sin(g.a)*46);ctx.stroke();ctx.restore()}
 const k=U.ph==='charge'?Math.min(1,U.t/u.charge):U.ph==='rec'?Math.max(0,1-U.t/u.rec):1;
 sjFlames(player.x,player.y,player.r,k);
 orb(player,1); // Sanji por delante de las llamas
 if(k>0.3)sjBolts(player.x,player.y,player.r+20+40*k,2+Math.floor(3*k),k);
 if(U.ph==='charge'){ // levanta la pierna y junta energía en el pie
  const a=U.dir+(-1.9)*smooth(Math.min(1,U.t/(u.charge*0.5))),L=player.r+30;
  sjLeg(player.x,player.y,a,L,'blue');
  const fx=player.x+Math.cos(a)*(L+6),fy=player.y+Math.sin(a)*(L+6),R=8+26*k+4*Math.sin(performance.now()/45);
  ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(fx,fy,1,fx,fy,R);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(0.4,'rgba(80,190,255,.75)');g.addColorStop(1,'rgba(30,80,255,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(fx,fy,R,0,7);ctx.fill();ctx.restore();
  sjBolts(fx,fy,R+16,3,k)}
 else if(U.ph==='dash')sjLeg(player.x,player.y,U.dir,player.r+40,'blue');
 else if(U.ph==='flurry'){
  for(const q of U.kicks){const al=1-q.t/q.max;ctx.save();ctx.globalAlpha=al;sjLeg(player.x,player.y,q.a,52+44*easeOut(q.t/q.max),'blue');
   ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(150,220,255,.9)';ctx.lineWidth=7*al+1;ctx.lineCap='round';ctx.beginPath();ctx.arc(player.x,player.y,92,q.a-0.55,q.a+0.55);ctx.stroke();ctx.restore()}}
 else if(U.ph==='final'){const p=Math.min(1,U.t/u.final.windup);sjLeg(player.x,player.y,U.dir-2.4*(1-p*p*p),player.r+46,'blue')}
 else if(U.ph==='rec'&&U.t<0.2)sjLeg(player.x,player.y,U.dir,player.r+48,'blue')}
function sjDrawOver(){ // la explosión azul (por encima de todo lo del mundo)
 const s=player&&player.sj;if(!s||s.ult.boom<=0)return;const U=s.ult,u=CHARS.sanji.ult,k=1-U.boom/u.boomT,al=1-k*k,R=u.final.R*(0.25+0.75*easeOut(Math.min(1,k*1.8)));
 ctx.save();ctx.globalCompositeOperation='lighter';
 const g=ctx.createRadialGradient(U.bx,U.by,0,U.bx,U.by,R);g.addColorStop(0,'rgba(255,255,255,'+al+')');g.addColorStop(0.3,'rgba(120,220,255,'+0.85*al+')');g.addColorStop(0.7,'rgba(30,110,255,'+0.55*al+')');g.addColorStop(1,'rgba(20,40,200,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(U.bx,U.by,R,0,7);ctx.fill();
 ctx.restore();
 sjFlames(U.bx,U.by,30+50*k,al);
 sjBolts(U.bx,U.by,R,7,al)}
function drawSjHud(){
 const s=player.sj,u=CHARS.sanji.ult,U=s.ult,cx=W/2,cy=H-80;
 {const D=CHARS.sanji.diable,d=s.dj,on=d.t>0,rdy=d.cd<=0,bx=W/2-270,by=H-52; // chip de la habilidad [1]
  ctx.save();ctx.fillStyle='rgba(10,12,18,.8)';ctx.fillRect(bx,by,64,26);
  if(on){ctx.fillStyle='#c2400c';ctx.fillRect(bx,by,64*d.t/D.dur,26)}else if(!rdy){ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(bx,by,64*(1-d.cd/D.cd),26)}
  ctx.strokeStyle=on?'#ffb05a':rdy?'#ffffff':'#667';ctx.lineWidth=2;ctx.strokeRect(bx,by,64,26);
  ctx.fillStyle=on||rdy?'#fff':'#99a';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('[1] '+(on?Math.ceil(d.t)+'s':rdy?'LISTO':Math.ceil(d.cd)+'s'),bx+32,by+13);ctx.restore()}
 ctx.save(); // combo: horizontal · ascendente · giro (el próximo golpe brilla)
 for(let i=0;i<3;i++){const x=cx+(i-1)*24,next=i===s.k&&U.ph==='',done=i<s.k;
  ctx.globalAlpha=next?1:done?0.75:0.4;ctx.fillStyle=next?'#fff0b8':done?'#ffc93c':'#4a4330';
  const big=i===2,w=big?20:14,h=big?8:5;ctx.fillRect(x-w/2,cy-h/2,w,h)}
 ctx.restore();
 if(U.ph===''){drawChargeBar(u,U.charge);return}
 const frac=U.ph==='charge'?Math.min(1,U.t/u.charge):U.ph==='flurry'?1-0.7*U.n/u.flurry.n:U.ph==='dash'?1:U.ph==='final'?0.3:0;
 const text=U.ph==='charge'?'CONCENTRANDO…':U.ph==='flurry'?'x'+U.n:U.ph==='rec'?'¡REMATE!':'';
 drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>{ctx.fillStyle='#2a3142';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=u.theme.fill;ctx.fillRect(bx,by,bw*frac,bh)},text,'#fff')}
