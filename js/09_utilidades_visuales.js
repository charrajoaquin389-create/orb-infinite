// ---- Utilidades visuales ----
const hexRGB=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const shade=(h,t,a=1)=>{const k=t<0?0:255,p=Math.abs(t);return 'rgba('+hexRGB(h).map(v=>Math.round(v+(k-v)*p)).join(',')+','+a+')'};
const easeBack=p=>{const s=1.70158;return 1+(s+1)*Math.pow(p-1,3)+s*Math.pow(p-1,2)};
const wrapMod=(n,m)=>((n%m)+m)%m;
const ap=p=>Math.max(0,Math.min(1,p));
function fmtTime(t){const cs=Math.floor(t*100),m=Math.floor(cs/6000),s=Math.floor(cs/100)%60,c=cs%100;return m+':'+String(s).padStart(2,'0')+'.'+String(c).padStart(2,'0')}
// ---- Estadisticas de la partida ----
function newStats(){return{dmgDealt:0,dmgTaken:0,noHitT:0,noHitBest:0,bossKills:0,kinds:{},shots:0,hits:0,combo:0,maxCombo:0,comboT:0,kills:{grunt:0,runner:0,tank:0,shooter:0,brawler:0,boomer:0,cleric:0,exploder:0,mitosis:0,boss:0,pugil:0,meteo:0,devo:0}}}
function comboHit(){const s=stats;s.combo++;s.comboT=2.5;if(s.combo>s.maxCombo)s.maxCombo=s.combo}
function sharkToothMultiplier(){if(!relicOn('shark')||!player||!Array.isArray(enemies))return 1;let n=0;for(const e of enemies)if(e.health&&e.health.alive&&Math.hypot(e.x-player.x,e.y-player.y)<=SHARK_TOOTH.radius)n++;return 1+Math.min(SHARK_TOOTH.max,n*SHARK_TOOTH.perEnemy)}
function mkHealth(n){const h=new Health(n);{const od=h.damage.bind(h);h.damage=v=>{const m=UP.hm?upHitMul(h):1,oo=UP.hm&&UP.oo,d=od(v*DMG_MUL*LVD*PBUF*UP.dmg*m*(h.boss&&BOSS_DMG[charId]||1)*(UP.weak>1&&h.hp>h.max*0.8?UP.weak:1)*sharkToothMultiplier()*diceDmg()); // Punto débil: +25% a enemigos con >80% de vida; m: cartas de golpe (Combo letal, Ejecución, Cazador, Sobrecarga)
  if(UP.hm&&d>0)upHitPost(h,v,oo);
  if(UP.vamp>0&&d>0&&player&&player.health.alive)player.health.heal(d*UP.vamp);if(d>0&&!h.immortal&&stats)stats.dmgDealt+=d;return d}}h.onDamage=d=>{if(d>0)comboHit()};return h}
// ---- Componentes de UI ----
function card(x,y,w,h,r,a=0.045){
 ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle='rgba(255,255,255,'+a+')';ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,.09)';ctx.lineWidth=1;ctx.stroke();
 const hh=Math.min(h,44),g=ctx.createLinearGradient(0,y,0,y+hh);g.addColorStop(0,'rgba(255,255,255,.06)');g.addColorStop(1,'rgba(255,255,255,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x,y,w,hh,r);ctx.fill();
}
function bar(x,y,w,h,f,col){
 ctx.fillStyle='rgba(255,255,255,.08)';ctx.beginPath();ctx.roundRect(x,y,w,h,h/2);ctx.fill();
 if(f>0){const g=ctx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,shade(col,-0.2));g.addColorStop(1,shade(col,0.3));
  ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x,y,Math.max(h,w*Math.min(1,f)),h,h/2);ctx.fill()}
}
function pill(b,label,col,main,fs,al=1){ // boton: main = degradado con el color del personaje; si no, cristal translucido
 const hov=inR(b)&&al>0.9,e=hov?2:0,x=b.x-e,y=b.y-e,w=b.w+e*2,h=b.h+e*2,r=Math.min(14,h/2);
 ctx.save();ctx.globalAlpha*=al;ctx.beginPath();ctx.roundRect(x,y,w,h,r);
 if(main){
  const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,shade(col,0.3));g.addColorStop(1,shade(col,-0.3));
  ctx.shadowColor=shade(col,0,0.55);ctx.shadowBlur=hov?26:12;ctx.fillStyle=g;ctx.fill();ctx.shadowBlur=0;
  const gl=ctx.createLinearGradient(0,y,0,y+h/2);gl.addColorStop(0,'rgba(255,255,255,.3)');gl.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=gl;ctx.beginPath();ctx.roundRect(x+1,y+1,w-2,h/2,r);ctx.fill();
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=1.5;ctx.stroke();
 }else{
  ctx.fillStyle='rgba(255,255,255,'+(hov?0.15:0.07)+')';ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,'+(hov?0.5:0.22)+')';ctx.lineWidth=1.5;ctx.stroke();
 }
 ctx.fillStyle='#fff';ctx.font='bold '+fs+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 if(main){ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=4}
 ctx.fillText(label,b.x+b.w/2,b.y+b.h/2+1);ctx.restore();
}
function wrapLines(txt,maxW){
 const out=[];let line='';
 for(const w of txt.split(' ')){const t=line?line+' '+w:w;if(ctx.measureText(t).width>maxW&&line){out.push(line);line=w}else line=t}
 out.push(line);return out;
}
// ---- Pantalla de derrota ----
// ---- Osario: dos calaveras flotantes atacan; una tercera va en su espalda ----
const angTo=(a,b)=>{let d=b-a;while(d>Math.PI)d-=6.283185;while(d<-Math.PI)d+=6.283185;return d};
function rayLen(x,y,a,max){const c=Math.cos(a),s=Math.sin(a);for(let d=10;d<=max;d+=10)if(solidAt(x+c*d,y+s*d))return d-10;return max}
// Punto de salida de un disparo: el último lugar libre entre el héroe y [x,y] (así no nace dentro de una pared ni detrás de ella)
function muzzle(x,y){const dx=x-player.x,dy=y-player.y,n=Math.ceil(Math.hypot(dx,dy)/4);let p=[player.x,player.y];
 for(let i=1;i<=n;i++){const qx=player.x+dx*i/n,qy=player.y+dy*i/n;if(solidAt(qx,qy))break;p=[qx,qy]}return p}
function skullPos(i,a){ // calavera en cada hombro, flotando; la 3ª (i=2) va al centro, detrás del orbe, asomando hacia adelante
 if(i===2){const k=player.sk.kick[2],bb=Math.sin(performance.now()/1000*2.5)*2,f=player.r+2-k;return[player.x+Math.cos(a)*f-Math.sin(a)*bb,player.y+Math.sin(a)*f+Math.cos(a)*bb]}
 const side=i?1:-1,bob=Math.sin(performance.now()/1000*3+i*2)*3,kick=player.sk.kick[i],px=-Math.sin(a),py=Math.cos(a),dx=Math.cos(a),dy=Math.sin(a);
 return[player.x+px*(34*side+bob)-dx*(4+kick),player.y+py*(34*side+bob)-dy*(4+kick)];
}
function skullBackPos(a){
 const bob=Math.sin(performance.now()/1000*2.5)*2,back=player.r*0.82;
 return[player.x-Math.cos(a)*back+Math.sin(a)*bob,player.y-Math.sin(a)*back-Math.cos(a)*bob];
}
function drawSkullBack(){ // tercera cabeza: entre las otras dos, por detrás del orbe (se dibuja antes que él)
 const sk=player.sk,B=CHARS[charId].beam,a=sk.aim,ck=sk.ph==='charge'?ap(sk.t/B.charge):0,open=ck>0?ck:ap(sk.kick[2]/10);
 let[x,y]=skullPos(2,a);if(ck>0){x+=(Math.random()-0.5)*2.2*ck;y+=(Math.random()-0.5)*2.2*ck}
 drawSkull(x,y,skullAng(2),B.sr,open,Math.max(ck,open),sk.ult.ph?0.4:1);
}
function skullAng(i){ // cada calavera apunta al mouse desde su propia posición
 const[sx,sy]=skullPos(i,player.sk.aim),dx=mouse.x+cam.x-sx,dy=mouse.y+cam.y-sy;
 return Math.hypot(dx,dy)<24?player.sk.aim:Math.atan2(dy,dx);
}
function mkBeam(x,y,a,L,w,dmg,tickDmg,tick,g,h,v,big){beamCracks(x,y,a,L,big);return{x,y,a,L,w,dmg,tickDmg,tick,tk:0,t:0,grow:g,hold:h,vanish:v,big,hit:new Set(),anyHit:false}}
function fireVolley(){
 const sk=player.sk,B=CHARS[charId].beam,a=sk.aim;stats.shots+=3;
 for(let i=0;i<3;i++){
  const[sx,sy]=skullPos(i,a),a0=skullAng(i),[ox,oy]=muzzle(sx+Math.cos(a0)*B.sr*0.95,sy+Math.sin(a0)*B.sr*0.95),mx=mouse.x+cam.x,my=mouse.y+cam.y;
  const ai=Math.hypot(mx-ox,my-oy)<12?a0:Math.atan2(my-oy,mx-ox); // los tres rayos convergen exactamente en el cursor
  sk.beams.push(mkBeam(ox,oy,ai,rayLen(ox,oy,ai,B.range),B.w,B.dmg,0,0,B.grow,B.hold,B.vanish,false));
  sk.kick[i]=10;burst(ox,oy,'#bfe6ff',6);rings.push({x:ox,y:oy,t:0,max:0.25,r0:4,r1:B.sr*2,col:'150,210,255',w:4});
 }
 shake=Math.max(shake,4);
}
function fireGiant(){
 const sk=player.sk,U=sk.ult,u=CHARS[charId].ult,R=u.R,[ox,oy]=muzzle(U.x+Math.cos(U.a)*R*1.05,U.y+Math.sin(U.a)*R*1.05);
 const b=mkBeam(ox,oy,U.a,rayLen(ox,oy,U.a,u.range),u.w,u.dmg,u.tickDmg,u.tick,u.grow,u.hold,u.vanish,true);b.tk=u.tick;sk.beams.push(b);
 stats.shots++;U.kick=1;flashT=0.3;flashLv=-2;zkT=0.32;shake=Math.max(shake,22);
 rings.push({x:ox,y:oy,t:0,max:0.5,r0:10,r1:R*2.2,col:'150,210,255',w:8});burst(ox,oy,'#ffffff',12);burst(ox,oy,'#6fb8ff',14);
}
function updateBeams(dt){
 const sk=player.sk,u=CHARS[charId].ult;
 for(let i=sk.beams.length-1;i>=0;i--){
  const b=sk.beams[i];b.t+=dt;
  if(b.t>=b.grow+b.hold+b.vanish){sk.beams.splice(i,1);continue}
  if(b.t>=b.grow+b.hold)continue; // al recogerse ya no daña
  const len=b.L*(b.t<b.grow?easeOut(b.t/b.grow):1),cs=Math.cos(b.a),sn=Math.sin(b.a);
  b.tk-=dt;const tickNow=b.tick>0&&b.tk<=0;if(tickNow)b.tk=b.tick;
  for(const e of enemies){
   if(!e.health.alive)continue;
   const dx=e.x-b.x,dy=e.y-b.y,lx=dx*cs+dy*sn,ly=-dx*sn+dy*cs;
   if(lx<-e.r||lx>len+e.r*0.4||Math.abs(ly)>b.w/2+e.r*0.7)continue; // atraviesa: todos los enemigos dentro del rayo
   const first=!b.hit.has(e);if(!first&&!tickNow)continue;
   b.hit.add(e);const d=e.health.damage(first?b.dmg:b.tickDmg);
   if(d>0){if(!b.anyHit){b.anyHit=true;stats.hits++}addDmg(e.x,e.y,d,'#9fd4ff');burst(e.x,e.y,'#7ad0ff',b.big?6:4);
    if(first){rings.push({x:e.x,y:e.y,t:0,max:0.3,r0:e.r*0.5,r1:e.r+(b.big?60:36),col:'140,200,255',w:b.big?7:4});frag(e.x,e.y,'#bcd9ff',b.big?8:5,e.r*0.5)}
    if(!sk.ult.ph)sk.ult.charge=Math.min(u.max,sk.ult.charge+u.perHit)}
  }
 }
}
function updateSkulls(dt){
 const sk=player.sk;if(!sk)return;const B=CHARS[charId].beam,u=CHARS[charId].ult,U=sk.ult;
 sk.aim=player.ang;sk.kick[0]*=Math.max(0,1-dt*9);sk.kick[1]*=Math.max(0,1-dt*9);sk.kick[2]*=Math.max(0,1-dt*9);sk.cd-=dt*upAtkSpeed();
 if(!U.ph&&sk.ph!=='charge'&&U.charge>=u.max&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight)){ // ulti: barra llena + Espacio / Q / Shift
  U.charge=0;U.ph='charge';U.t=0;U.a=sk.aim;achOsStart();U.x=player.x-Math.cos(U.a)*u.back;U.y=player.y-Math.sin(U.a)*u.back;U.kick=0;U.a=Math.atan2(mouse.y+cam.y-U.y,mouse.x+cam.x-U.x);
  banner={t:1.6,max:1.6,text:'¡'+u.name+'!',col:'#9fd4ff'};
 }
 if(U.ph){
  U.t+=dt;U.kick*=Math.max(0,1-dt*5);
  if(U.ph==='charge'){achOsFrame(U,u);
   if(U.t<u.charge-u.lock){const d=angTo(U.a,Math.atan2(mouse.y+cam.y-U.y,mouse.x+cam.x-U.x));U.a+=clamp(d,-u.turn*dt,u.turn*dt)} // sigue tu puntería hasta el último instante
   const tx=player.x-Math.cos(sk.aim)*u.back,ty=player.y-Math.sin(sk.aim)*u.back;
   U.x+=(tx-U.x)*Math.min(1,dt*5);U.y+=(ty-U.y)*Math.min(1,dt*5);
   U.x=clamp(U.x,AR.x0+u.R,AR.x1-u.R);U.y=clamp(U.y,AR.y0+u.R,AR.y1-u.R);
   shake=Math.max(shake,1.5+3.5*U.t/u.charge);
   if(U.t>=u.charge){fireGiant();U.ph='fire';U.t=0}
  }else if(U.ph==='fire'){if(U.t>=u.grow+u.hold+u.vanish){U.ph='out';U.t=0}}
  else if(U.t>=0.5){U.ph='';U.t=0}
 }else if(sk.ph==='idle'&&mouse.down&&sk.cd<=0){sk.ph='charge';sk.t=0}
 if(sk.ph==='charge'){sk.t+=dt*upAtkSpeed();
  if(Math.random()<dt*28*(sk.t/B.charge+0.3)&&parts.length<150*Q.p){const i=Math.floor(Math.random()*3),[sx,sy]=skullPos(i,sk.aim),a=skullAng(i),m=0.5+Math.random()*0.4; // polvo oseo que cae de las mandibulas
   parts.push({x:sx+Math.cos(a)*B.sr*0.9,y:sy+Math.sin(a)*B.sr*0.9,vx:(Math.random()-0.5)*30,vy:25+Math.random()*45,t:m,max:m,color:'#e8eef7',s:1.5+Math.random()*2})}
 if(sk.t>=B.charge){fireVolley();sk.ph='idle';sk.cd=B.period-B.charge}}
}
function drawSkull(x,y,ang,R,open,glow,alpha){
 ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);ctx.rotate(ang);
 const bone=ctx.createRadialGradient(-R*0.3,-R*0.3,R*0.1,0,0,R*1.3);bone.addColorStop(0,'#fbf8ef');bone.addColorStop(1,'#a9b4cc');
 const ink='#1b2238';ctx.lineWidth=Math.max(1.5,R*0.09);ctx.lineJoin='round';
 for(const s of[-1,1]){ // mandibulas: se abren hacia los lados al cargar
  ctx.save();ctx.translate(R*0.3,s*R*0.4);ctx.rotate(s*open*0.55);
  ctx.fillStyle=bone;ctx.strokeStyle=ink;ctx.beginPath();ctx.roundRect(0,-R*0.13,R*0.85,R*0.26,R*0.12);ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff';for(let j=0;j<3;j++){ctx.beginPath();ctx.moveTo(R*(0.22+j*0.22),-s*R*0.12);ctx.lineTo(R*(0.34+j*0.22),-s*R*0.12);ctx.lineTo(R*(0.28+j*0.22),-s*R*0.25);ctx.closePath();ctx.fill();ctx.stroke()}
  ctx.restore();
 }
 ctx.fillStyle=bone;ctx.strokeStyle=ink;
 ctx.beginPath();ctx.ellipse(-R*0.12,0,R*0.95,R*0.88,0,0,7);ctx.fill();ctx.stroke(); // craneo
 ctx.beginPath();ctx.roundRect(R*0.3,-R*0.34,R*0.75,R*0.68,R*0.22);ctx.fill();ctx.stroke(); // hocico
 const ry=R*(0.1+0.3*open),cg=ctx.createRadialGradient(R*1.0,0,0,R*1.0,0,R*0.5);
 cg.addColorStop(0,'rgba(220,245,255,'+(0.3+0.7*glow)+')');cg.addColorStop(1,'#0b1226');
 ctx.fillStyle=cg;ctx.beginPath();ctx.ellipse(R*1.0,0,R*(0.14+0.18*open),ry,0,0,7);ctx.fill(); // boca
 for(const s of[-1,1]){ // ojos
  ctx.fillStyle='#0e1428';ctx.beginPath();ctx.ellipse(R*0.02,s*R*0.42,R*0.2,R*0.26,0,0,7);ctx.fill();
  ctx.save();ctx.shadowColor='#6fd0ff';ctx.shadowBlur=R*(0.4+1.3*glow);ctx.fillStyle='rgba(120,210,255,'+(0.55+0.45*glow)+')';ctx.beginPath();ctx.arc(R*0.05,s*R*0.42,R*(0.085+0.07*glow),0,7);ctx.fill();if(glow>0.5){ctx.fillStyle='rgba(255,255,255,'+(glow-0.5)*1.6+')';ctx.beginPath();ctx.arc(R*0.05,s*R*0.42,R*0.06,0,7);ctx.fill()}ctx.restore();
 }
 ctx.strokeStyle='rgba(60,72,105,.7)';ctx.lineWidth=Math.max(1,R*0.05);ctx.beginPath();ctx.moveTo(-R*0.95,-R*0.15);ctx.lineTo(-R*0.7,-R*0.05);ctx.lineTo(-R*0.62,-R*0.3);ctx.moveTo(-R*0.7,R*0.3);ctx.lineTo(-R*0.5,R*0.2);ctx.lineTo(-R*0.42,R*0.42);ctx.stroke(); // grietas
 ctx.restore();
}
function drawChargeFx(mx,my,R,k,seed){ // particulas que convergen, orbe que crece y anillo que se cierra
 const tm=performance.now()/1000;ctx.save();
 for(let i=0;i<16;i++){const h=((i*7919+seed*131)%1000)/1000,a=h*6.283+tm*0.8,ph=(tm*1.5+h*3.7)%1,d=R*(3.4*(1-ph)+0.4);
  ctx.globalAlpha=k*ph;ctx.fillStyle='#bfe6ff';ctx.beginPath();ctx.arc(mx+Math.cos(a)*d,my+Math.sin(a)*d,1.5+R*0.07*(1-ph),0,7);ctx.fill()}
 ctx.globalAlpha=1;
 const r=R*(0.25+0.9*k)*(1+0.07*Math.sin(tm*34)),g=ctx.createRadialGradient(mx,my,0,mx,my,r*1.8);
 g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(0.35,'rgba(120,190,255,.85)');g.addColorStop(1,'rgba(40,110,255,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(mx,my,r*1.8,0,7);ctx.fill();
 ctx.strokeStyle='rgba(170,220,255,'+0.55*k+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(mx,my,R*(2.3-1.6*k),0,7);ctx.stroke();ctx.restore();
}
function drawBeam(b){
 let len,wk;
 if(b.t<b.grow){const k=b.t/b.grow;len=b.L*easeOut(k);wk=0.45+0.55*k}
 else if(b.t<b.grow+b.hold){len=b.L;wk=1+0.05*Math.sin(b.t*55)}
 else{const k=(b.t-b.grow-b.hold)/b.vanish;len=b.L*(1-k*k);wk=1-k} // stretch in: se recoge hacia la calavera mientras se adelgaza
 const w=b.w*wk;if(len<2||w<1)return;
 ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a);
 ctx.globalAlpha=0.3;ctx.fillStyle='#3d8bff';ctx.beginPath();ctx.roundRect(-w*0.2,-w*0.78,len+w*0.4,w*1.56,w*0.78);ctx.fill();ctx.globalAlpha=1;
 const g=ctx.createLinearGradient(0,-w/2,0,w/2);g.addColorStop(0,'#2f7bff');g.addColorStop(0.3,'#7fc4ff');g.addColorStop(0.5,'#ffffff');g.addColorStop(0.7,'#7fc4ff');g.addColorStop(1,'#2f7bff');
 ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(0,-w/2,len,w,w/2);ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=Math.max(1,w*0.1);ctx.setLineDash([w*0.9,w*0.7]);ctx.lineDashOffset=-b.t*700;
 for(const o of[-0.22,0.22]){ctx.beginPath();ctx.moveTo(w*0.3,o*w);ctx.lineTo(Math.max(w*0.3,len-w*0.3),o*w);ctx.stroke()}
 ctx.setLineDash([]);ctx.restore();
}
function drawSkBeams(){for(const b of player.sk.beams)drawBeam(b)}
function drawSkulls(){
 const sk=player.sk,B=CHARS[charId].beam,u=CHARS[charId].ult,U=sk.ult,a=sk.aim;
 const dim=U.ph?0.4:1;
 for(let i=0;i<3;i++){
  let[x,y]=skullPos(i,a);const ai=skullAng(i),ca=Math.cos(ai),sa=Math.sin(ai),ck=sk.ph==='charge'?ap(sk.t/B.charge):0;
  if(ck>0){x+=(Math.random()-0.5)*2.2*ck;y+=(Math.random()-0.5)*2.2*ck}
  const open=ck>0?ck:ap(sk.kick[i]/10),mx=x+ca*B.sr*1.05,my=y+sa*B.sr*1.05;
  if(i<2)drawSkull(x,y,ai,B.sr,open,Math.max(ck,open),dim); // la cabeza central ya se dibujó detrás del orbe
  if(ck>0)drawChargeFx(mx,my,B.sr,ck,i);
 }
 if(!U.ph)return;
 const sc=U.ph==='charge'?easeOut(ap(U.t/0.6)):U.ph==='out'?1-ap(U.t/0.5):1,R=u.R*sc;if(R<2)return;
 const gx=U.x-Math.cos(U.a)*30*U.kick,gy=U.y-Math.sin(U.a)*30*U.kick,mx=gx+Math.cos(U.a)*R*1.05,my=gy+Math.sin(U.a)*R*1.05;
 if(U.ph==='charge'){ // zona que va a barrer el rayo (se afirma al acercarse el disparo)
  const k=ap((U.t-0.8)/(u.charge-0.8)),lock=U.t>=u.charge-u.lock,flick=lock?(Math.sin(U.t*60)>0?1:0.55):1;
  ctx.save();ctx.translate(mx,my);ctx.rotate(U.a);ctx.fillStyle='rgba(90,170,255,'+(0.04+0.12*k)*flick+')';ctx.fillRect(0,-u.w/2,u.range,u.w);
  ctx.strokeStyle='rgba(160,215,255,'+(0.15+0.5*k)*flick+')';ctx.lineWidth=2;ctx.strokeRect(0,-u.w/2,u.range,u.w);ctx.restore();
  {const wk=u.w*(1+1.2*(1-k)),g2=ctx.createLinearGradient(0,0,u.range,0); // cono de luz que se cierra sobre la zona
   ctx.save();ctx.translate(mx,my);ctx.rotate(U.a);ctx.globalCompositeOperation='lighter';g2.addColorStop(0,'rgba(170,215,255,'+0.3*k+')');g2.addColorStop(1,'rgba(90,160,255,'+0.07*k+')');ctx.fillStyle=g2;
   ctx.beginPath();ctx.moveTo(0,-wk*0.2);ctx.lineTo(u.range,-wk/2);ctx.lineTo(u.range,wk/2);ctx.lineTo(0,wk*0.2);ctx.closePath();ctx.fill();ctx.restore()}
 }
 const aura=ctx.createRadialGradient(gx,gy,R*0.4,gx,gy,R*2);aura.addColorStop(0,'rgba(90,160,255,.28)');aura.addColorStop(1,'rgba(90,160,255,0)');ctx.fillStyle=aura;ctx.beginPath();ctx.arc(gx,gy,R*2,0,7);ctx.fill();
 const ck=U.ph==='charge'?ap(U.t/u.charge):U.ph==='fire'?1:sc,jit=U.ph==='charge'?ck*2.5:0;
 drawSkull(gx+(Math.random()-0.5)*jit,gy+(Math.random()-0.5)*jit,U.a,R,U.ph==='charge'?ap(U.t/1.4):1,ck,1);
 if(U.ph==='charge')drawChargeFx(mx,my,R,ck,7);
}
function drawSkullHud(){
 const sk=player.sk,u=CHARS[charId].ult,U=sk.ult;
 if(!U.ph){drawChargeBar(u,U.charge);return}
 if(U.ph==='charge')drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>{ctx.fillStyle='#2a3142';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=Math.sin(performance.now()/90)>0?u.theme.hot[0]:u.theme.hot[1];ctx.fillRect(bx,by,bw*U.t/u.charge,bh)},'CARGANDO… '+Math.max(0,u.charge-U.t).toFixed(1)+'s',u.theme.textFull);
 else drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>{ctx.fillStyle='#2a3142';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=u.theme.hot[0];ctx.fillRect(bx,by,bw*Math.max(0,1-U.t/(u.grow+u.hold+u.vanish)),bh)},'¡FUEGO!',u.theme.textFull);
}

// ---- Records guardados (localStorage) ----
const REC_KEY='orbArena.records.v1';
function loadRecs(){try{const r=JSON.parse(localStorage.getItem(REC_KEY));if(!r||typeof r!=='object')return{};if(r.ram&&!r.ramattra){r.ramattra=r.ram;delete r.ram;localStorage.setItem(REC_KEY,JSON.stringify(r))}return r}catch(e){return{}}}
function saveRecs(r){try{localStorage.setItem(REC_KEY,JSON.stringify(r))}catch(e){}}
let recs=loadRecs();
function finishRun(){ // se llama una vez, cuando el jugador muere
 trEnd(); // trofeos del héroe según la oleada (js/11)
 if(mode==='defense'){runRec=null;const pr=recs[charId]||{};if(wave>(pr.defWave||0)){recs[charId]=Object.assign({},pr,{defWave:wave});saveRecs(recs)}return}
 if(mode!=='survival'||plus||team){runRec=null;return} // Supervivencia +: sin récords (las mejoras no son comparables)
 const p=Object.assign({time:0,combo:0,score:0},recs[charId]);
 const isNew={time:time>p.time,combo:stats.maxCombo>p.combo,score:score>p.score};
 runRec={prev:p,isNew,any:(isNew.time&&time>0)||(isNew.combo&&stats.maxCombo>0)||(isNew.score&&score>0)};
 recs[charId]=Object.assign({},recs[charId],{time:Math.max(p.time,time),combo:Math.max(p.combo,stats.maxCombo),score:Math.max(p.score,score)});
 saveRecs(recs);
}
// ---- Niveles por personaje: XP y progreso persistentes, sin bonificaciones de estadísticas ----
const LV_KEY='orbArena.levels.v1',LV_MAX=50;
const lvNeed=l=>100+50*(l-1); // XP necesaria para pasar del nivel l al siguiente
function loadLv(){try{const r=JSON.parse(localStorage.getItem(LV_KEY));if(r&&typeof r==='object'){if(r.ram&&!r.ramattra){r.ramattra=r.ram;delete r.ram;localStorage.setItem(LV_KEY,JSON.stringify(r))}const o={};for(const k in r)if(CHARS[k]&&isFinite(r[k])&&r[k]>0)o[k]=Math.floor(r[k]);return o}}catch(e){}return{}}
let lvData=loadLv(),lvFlashAt=-9999;
function saveLv(){try{localStorage.setItem(LV_KEY,JSON.stringify(lvData))}catch(e){}}
function lvOf(id){let rem=lvData[id]||0,lv=1;while(lv<LV_MAX&&rem>=lvNeed(lv)){rem-=lvNeed(lv);lv++}return{lv,cur:lv>=LV_MAX?0:rem,need:lvNeed(lv),max:lv>=LV_MAX}}
const lvTotal=(()=>{let t=0;for(let l=1;l<LV_MAX;l++)t+=lvNeed(l);return t})(); // XP total para llegar al nivel máximo
const charHp=id=>CHARS[id].hp;
function giveXp(n){ // solo en supervivencia
 if(mode!=='survival'||team||!n||!player.health.alive)return;
 const before=lvOf(charId),cur=lvData[charId]||0,add=Math.min(n,lvTotal-cur);if(add<=0)return;
 lvData[charId]=cur+add;runXp+=add;saveLv();
 const now=lvOf(charId);if(now.lv<=before.lv)return;
  lvFlashAt=performance.now();
 lvFx(before.lv,now.lv); // animación en js/60
}
function drawLvHud(){
 if(!player.health.alive)return;
 const L=lvOf(charId),x=cfg.touch?64:14,y=44,f=1-(performance.now()-lvFlashAt)/1200;
 ctx.save();ctx.fillStyle='rgba(10,12,18,.6)';ctx.beginPath();ctx.roundRect(x-6,y-11,L.max?118:156,22,8);ctx.fill();
 if(f>0){ctx.strokeStyle='rgba(255,213,74,'+f+')';ctx.lineWidth=2;ctx.stroke()}
 ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='bold 12px system-ui';ctx.fillStyle='#ffd54a';ctx.fillText('NIV '+L.lv,x,y+1);
 if(L.max){ctx.fillText('MÁX',x+52,y+1)}else bar(x+50,y-3,96,6,L.cur/L.need,'#ffd54a');
 ctx.restore();ctx.textBaseline='alphabetic';
}
// ---- Pausa ----
const BTN_P=[216,270,324,378].map(y=>({x:W/2-150,y,w:300,h:48}));
function setPause(v){paused=v;if(makiSongOn&&!makiUltPlaying){if(v)makiSong.pause();else makiSong.play().catch(()=>{})}if(v){mouse.down=false;shake=0;for(const k in keys)keys[k]=false;tjReset()}}
function toMenu(){paused=false;selected=charId;mouse.down=false;setScene('menu')}
function pauseClick(){
 if(inR(BTN_P[0]))setPause(false);
 else if(inR(BTN_P[1])){setPause(false);reset()}
 else if(inR(BTN_P[2]))setOpen=true;
 else if(inR(BTN_P[3]))toMenu();
}
addEventListener('blur',()=>{if(scene==='play'&&!over&&!paused)setPause(true)});
function drawPause(){
 const c=CHARS[charId],col=c.color;
 ctx.fillStyle='rgba(4,6,12,.72)';ctx.fillRect(0,0,W,H);
 const g=ctx.createRadialGradient(W/2,H/2,80,W/2,H/2,520);g.addColorStop(0,shade(col,0,0.14));g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 card(W/2-190,110,380,370,20,0.07);
 ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.save();ctx.shadowColor=shade(col,0,0.6);ctx.shadowBlur=24;ctx.fillStyle='#fff';ctx.font='bold 54px system-ui';ctx.fillText('PAUSA',W/2,156);ctx.restore();
 ctx.fillStyle='#8d94a3';ctx.font='13px system-ui';ctx.fillText(c.name+'  ·  '+fmtTime(time)+(mode==='survival'?'  ·  Oleada '+wave:''),W/2,192);
 pill(BTN_P[0],'CONTINUAR',col,true,18);pill(BTN_P[1],'REINICIAR','#ffffff',false,16);pill(BTN_P[2],'AJUSTES','#ffffff',false,16);pill(BTN_P[3],'SALIR AL MENÚ','#ffffff',false,16);
 ctx.fillStyle='#6f6a78';ctx.font='12px system-ui';ctx.fillText('Esc / Enter: continuar  ·  R: reiniciar  ·  O: ajustes  ·  M: menú',W/2,454);
 ctx.textBaseline='alphabetic';
}
// ---- Enemigo boxeador (puñetazos) ----
const BX_REACH=44,BX_WIND_T=0.34,BX_PUNCH_T=0.16,BX_REST=[0.8,0.95],BX_WIND=[1.35,0.45];
function initEnemy(e){
 const t=e.t;e.face=0;
 if(t.exploder)e.xpl={ph:'hunt',t:0};
 if(t.boxer){e.bx={ph:'idle',t:0,h:0,first:true,hit:false};e.atk=0.4+Math.random()*0.6}
 if(t.thrower){e.th={ph:'idle',t:0,ang:0,V0:0,side:1};e.bm=null;e.atk=1+Math.random()*1.2}
 if(t.healer){e.hl={ph:'idle',t:0,cd:2+Math.random()*2,tx:0,ty:0,tg:null,sw:0};e.atk=0.6+Math.random()*0.6}
 if(t.phantom){e.fa={ph:'solid',t:2+Math.random()*1.5};e.pz=false;const h=e.health,od=h.damage;h.damage=v=>e.pz?0:od(v)} // pz: intangible (no recibe daño de nada)
 if(t.mortar)e.atk=1.8+Math.random()*1.2
 if(t.echo)e.ec={ph:'idle',t:0,cd:1.5+Math.random()*2,snap:null}
 if(t.leech)e.lc={at:false,ang:0,st:0,tk:0,fl:0}
 if(t.mimic)e.mm={ph:'open',t:0,ang:0,hit:false,mk:null}
 if(t.boss)e.bo={pg:{rd:0,rcd:1.5+Math.random(),dg:0,dcd:0,dx:0,dy:0,n:0,f:0,fx:0},ph:'move',t:0,n:0,kind:0,dir:0,cd:2.2,hit:false,shown:e.health.max,enr:false,lv:Math.max(0,Math.floor(wave/BOSS_EVERY)-1)}; // lv: cuántos jefes han pasado; cada nivel = más área y más rapidez
 if(t.boss)e.health.boss=true; // marca la vida del jefe para aplicar BOSS_DMG
 e.health.own=e; // la vida conoce a su enemigo (las cartas de golpe necesitan su tipo y su posición)
 if(t.devo)devInit(e);if(t.spider)spInit(e);if(t.matri)matriInit(e);if(t.road)roadInit(e);
 return e;
}
function bxFist(e,h){ // posicion del puño h (0 izq, 1 der) segun la fase del combo
 const b=e.bx,side=h?1:-1,r=e.r;let ao=BX_REST[0],dd=BX_REST[1]*r;
 if(b.h===h&&b.ph==='wind'){const k=ap(b.t/BX_WIND_T);ao=BX_REST[0]+(BX_WIND[0]-BX_REST[0])*k;dd=r*(BX_REST[1]+(BX_WIND[1]-BX_REST[1])*k)}
 else if(b.h===h&&b.ph==='punch'){
  const k=ap(b.t/BX_PUNCH_T),sa=b.first?BX_WIND[0]:BX_REST[0],sd=(b.first?BX_WIND[1]:BX_REST[1])*r,far=r+BX_REACH;
  if(k<0.5){const u=easeOut(k*2);ao=sa+(0.1-sa)*u;dd=sd+(far-sd)*u}
  else{const u=(k-0.5)*2;ao=0.1+(BX_REST[0]-0.1)*u;dd=far+(BX_REST[1]*r-far)*u}
 }
 const a=e.face+side*ao;return[e.x+Math.cos(a)*dd,e.y+Math.sin(a)*dd];
}
function boxerAI(e,dt,d,ux,uy){
 const b=e.bx,t=e.t;let vx=0,vy=0;b.t+=dt;
 if(b.ph==='idle'){
  e.face=Math.atan2(uy,ux);
  const s=e.tTurn?null:tacMove(e,d); // sin turno espera en su puesto (js/29)
  if(s){vx=s[0]*t.speed;vy=s[1]*t.speed}
  else if(d>78){const q=pathDir(e,ux,uy);vx=q[0]*t.speed;vy=q[1]*t.speed}
  else{vx=-uy*e.strafe*t.speed*0.35;vy=ux*e.strafe*t.speed*0.35;if(e.atk<=0&&tacCanHit()){tacHit(TAC.gapHeavy);b.ph='wind';b.t=0;b.h=0}}
 }else if(b.ph==='wind'){ // se echa hacia atras y carga el puño (aviso al jugador)
  if(b.t<BX_WIND_T-0.1)e.face=Math.atan2(uy,ux);
  vx=-Math.cos(e.face)*t.speed*0.3;vy=-Math.sin(e.face)*t.speed*0.3;
  if(b.t>=BX_WIND_T){b.ph='punch';b.t=0;b.first=true;b.h=0;b.hit=false}
 }else if(b.ph==='punch'){
  const k=b.t/BX_PUNCH_T,sp=k<0.5?t.speed*3:t.speed*0.4;vx=Math.cos(e.face)*sp;vy=Math.sin(e.face)*sp;
  if(!b.hit&&player.health.alive){const f=bxFist(e,b.h);if(Math.hypot(f[0]-player.x,f[1]-player.y)<9+player.r){b.hit=true;hurtPlayer(t.dmg,e)}}
  if(b.t>=BX_PUNCH_T){
   if(b.h===0){b.h=1;b.t=0;b.first=false;b.hit=false;e.face=Math.atan2(uy,ux)} // segundo golpe: re-apunta
   else{b.ph='rec';b.t=0}
  }
 }else if(b.t>=0.55){b.ph='idle';b.t=0;e.atk=0.7+Math.random()*0.5}
 return[vx,vy];
}
function drawBoxer(e){
 const b=e.bx;
 if(b.ph==='wind'){
  const k=ap(b.t/BX_WIND_T),f=bxFist(e,b.h),L=e.r+BX_REACH+12;
  ctx.save();ctx.strokeStyle='rgba(255,70,70,'+(0.2+0.4*k)+')';ctx.lineWidth=2+4*k;ctx.setLineDash([8,8]);
  ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.x+Math.cos(e.face)*L,e.y+Math.sin(e.face)*L);ctx.stroke();ctx.restore();
  ctx.strokeStyle='rgba(255,225,130,'+k+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(f[0],f[1],9+16*(1-k),0,7);ctx.stroke();
 }
 for(let h=0;h<2;h++){
  const f=bxFist(e,h),hot=(b.ph==='wind'||b.ph==='punch')&&b.h===h;
  if(hot&&b.ph==='punch'){ctx.fillStyle='rgba(255,200,120,.35)';ctx.beginPath();ctx.arc(f[0],f[1],15,0,7);ctx.fill()}
  ctx.fillStyle=hot?'#ffe9a8':'#ffc48f';ctx.beginPath();ctx.arc(f[0],f[1],9,0,7);ctx.fill();
  ctx.strokeStyle='#7a3a10';ctx.lineWidth=2;ctx.stroke();
 }
}
function drawExploder(e){
 if(!e.xpl)return;
 ctx.save();
 if(e.xpl.ph==='arming'){
  const p=Math.min(1,e.xpl.t/EXPL_FUSE),pulse=0.5+0.5*Math.sin(performance.now()/1000*18);
  ctx.globalAlpha=0.12+0.1*pulse+0.12*p;
  ctx.fillStyle='#ff3f2f';ctx.beginPath();ctx.arc(e.x,e.y,EXPL_RADIUS,0,7);ctx.fill();
  ctx.globalAlpha=0.55+0.35*pulse;ctx.strokeStyle='#ff6048';ctx.lineWidth=3+2*p;
  ctx.setLineDash([8,6]);ctx.beginPath();ctx.arc(e.x,e.y,EXPL_RADIUS,0,7);ctx.stroke();ctx.setLineDash([]);
  ctx.globalAlpha=0.75+0.25*pulse;ctx.fillStyle='#fff0c2';ctx.font='bold 18px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText('!',e.x,e.y-e.r-12);
 }else{
  ctx.globalAlpha=0.8;ctx.fillStyle='#ffd18a';ctx.beginPath();ctx.arc(e.x,e.y,5,0,7);ctx.fill();
  ctx.strokeStyle='#6b160f';ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.x,e.y,9,0,7);ctx.stroke();
 }
 ctx.restore();
}
// ---- Lanzador de bumeranes (oleada 5+): se detiene, apunta y lanza un bumerán curvo que ATRAVIESA al jugador, llega al final de su arco y vuelve a él ----
const BM_WIND=0.55,BM_OUT=0.95,BM_CURVE=0.8,BM_R=12,BM_MIN=140,BM_MAX=400;
const bmV0=d=>Math.max(380,Math.min(820,2*(d*1.1+90)/BM_OUT)); // velocidad inicial según la distancia: el arco pasa por donde estaba el jugador
function throwerAI(e,dt,d,ux,uy){
 const t=e.t,th=e.th;
 if(th.ph==='wind'){ // carga el lanzamiento: quieto y con el arco de la trayectoria a la vista
  th.t+=dt;e.face=th.ang;
  if(th.t>=BM_WIND){
   const a=th.ang,c=BM_CURVE*th.side;
   const b={o:e,x:e.x+Math.cos(a)*e.r,y:e.y+Math.sin(a)*e.r,a:a-c*BM_OUT/3,c,V0:th.V0,t:0,tb:0,ph:'out',hit:false,spin:0,tr:[],dmg:t.dmg,ox:e.x,oy:e.y,life:7};
   booms.push(b);e.bm=b;th.ph='idle';
  }
  return[0,0];
 }
 e.face=Math.atan2(uy,ux);
 let vx,vy;
 if(!e.los||d>360){const q=(!e.los&&tacFirePos(e,dt))||pathDir(e,ux,uy);vx=q[0]*t.speed;vy=q[1]*t.speed}
 else{if(d<200){vx=-ux*t.speed;vy=-uy*t.speed}
  else{vx=-uy*e.strafe*t.speed*0.6;vy=ux*e.strafe*t.speed*0.6}
  const k=tacKeepSight(e,vx,vy);vx=k[0];vy=k[1]}
 if(!e.bm&&e.atk<=0&&e.los&&d>=BM_MIN&&d<=BM_MAX){
  th.ph='wind';th.t=0;th.ang=Math.atan2(uy,ux);th.V0=bmV0(d);th.side=Math.random()<0.5?1:-1;
 }
 return[vx,vy];
}
function bmPath(x,y,a0,c,V0){ // puntos de la trayectoria de ida (misma fórmula que updateBooms) para el aviso
 const pts=[[x,y]];let t=0;
 for(let i=0;i<19;i++){const dt=BM_OUT/19,a=a0+c*t,v=V0*(1-t/BM_OUT);x+=Math.cos(a)*v*dt;y+=Math.sin(a)*v*dt;t+=dt;pts.push([x,y])}
 return pts;
}
function updateBooms(dt){
 if(tsActive())return; // Za Warudo: congelados
 for(let i=booms.length-1;i>=0;i--){
  const b=booms[i],o=b.o,alive=o.health.alive&&enemies.includes(o);
  if(alive){b.ox=o.x;b.oy=o.y}
  b.life-=dt;b.spin+=dt*16;
  let done=b.life<=0;
  if(b.ph==='out'){
   b.t+=dt;const a=b.a+b.c*b.t,v=b.V0*Math.max(0,1-b.t/BM_OUT);
   b.x+=Math.cos(a)*v*dt;b.y+=Math.sin(a)*v*dt;
   if(b.t>=BM_OUT||solidAt(b.x,b.y)){b.ph='back';b.tb=0;b.hit=false;b.ang=a} // fin del arco (o pared): vuelve
  }else{
   b.tb+=dt;const want=Math.atan2(b.oy-b.y,b.ox-b.x);
   let da=want-b.ang;da=Math.atan2(Math.sin(da),Math.cos(da));
   b.ang+=Math.max(-6*dt,Math.min(6*dt,da)); // giro limitado: regreso en curva
   const v=Math.min(560,140+700*b.tb);
   b.x+=Math.cos(b.ang)*v*dt;b.y+=Math.sin(b.ang)*v*dt;
   if(Math.hypot(b.ox-b.x,b.oy-b.y)<(alive?o.r:6)+10)done=true; // lo atrapa su dueño
  }
  // atraviesa al jugador: no desaparece al golpear; daña una vez por tramo (ida y vuelta)
  if(!done&&!b.hit&&player.health.alive&&!(player.or&&player.or.sm.t>0)&&!mzAir()&&Math.hypot(b.x-player.x,b.y-player.y)<player.r+BM_R){
   b.hit=true;hurtPlayer(b.dmg,undefined,o);burst(player.x,player.y,'#a855f7',4);
  }
  b.tr.push([b.x,b.y]);if(b.tr.length>7)b.tr.shift();
  if(done){if(alive&&o.bm===b){o.bm=null;o.atk=1.3}booms.splice(i,1)}
 }
}
function drawBoomShape(r,fill){
 ctx.beginPath();ctx.moveTo(-15,-14);ctx.quadraticCurveTo(16,-16,15,13);ctx.quadraticCurveTo(2,-2,-15,-14);ctx.closePath();
 ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle='#2e0b5c';ctx.lineWidth=2;ctx.lineJoin='round';ctx.stroke();
}
function drawBooms(){
 for(const b of booms){
  for(let i=0;i<b.tr.length;i++){const q=b.tr[i],k=(i+1)/b.tr.length;ctx.globalAlpha=0.3*k;ctx.fillStyle='#9d5cff';ctx.beginPath();ctx.arc(q[0],q[1],BM_R*k,0,7);ctx.fill()}
  ctx.globalAlpha=1;
  ctx.save();ctx.translate(b.x,b.y);
  ctx.fillStyle='rgba(168,85,247,.25)';ctx.beginPath();ctx.arc(0,0,BM_R+8,0,7);ctx.fill();
  ctx.rotate(b.spin);ctx.translate(-3,3);drawBoomShape(1,'#b57bff');
  ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-10,-11);ctx.quadraticCurveTo(10,-12,11,6);ctx.stroke();
  ctx.restore();
 }
 ctx.globalAlpha=1;
}
function drawThrower(e){
 const th=e.th;
 ctx.save();
 ctx.strokeStyle='#3b0f6b';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,e.r+1.5,0,7);ctx.stroke(); // aro oscuro: lo distingue del Shooter rosado
 if(th.ph==='wind'){
  const k=Math.min(1,th.t/BM_WIND),pts=bmPath(e.x,e.y,th.ang-BM_CURVE*th.side*BM_OUT/3,BM_CURVE*th.side,th.V0);
  ctx.strokeStyle='rgba(168,85,247,'+(0.2+0.5*k)+')';ctx.lineWidth=2+3*k;ctx.setLineDash([9,8]);
  ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.stroke();ctx.setLineDash([]);
  ctx.strokeStyle='rgba(216,180,254,'+k+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.x,e.y,e.r+4+14*(1-k),0,7);ctx.stroke();
 }
 if(!e.bm){ // sostiene el bumerán junto al cuerpo
  const a=e.face+0.9,hx=e.x+Math.cos(a)*(e.r+4),hy=e.y+Math.sin(a)*(e.r+4);
  ctx.translate(hx,hy);ctx.rotate(e.face+(th.ph==='wind'?th.t*30:0));ctx.scale(0.6,0.6);ctx.translate(-3,3);drawBoomShape(1,th.ph==='wind'?'#e9d5ff':'#b57bff');
 }
 ctx.restore();
}
// ---- Clérigo (oleada 7+): ataca con un bastón; si hay aliados débiles cerca lanza una poción de área que los cura y daña al jugador ----
const HL_WIND=0.55,HL_CD=7,HL_R=200,HL_RANGE=700,HL_HEAL=0.7,HL_BOSS_HEAL=0.09,HL_DMG=14,potions=[];
function healerTarget(e){ // el aliado débil cuyo entorno tiene más vida por recuperar
 let best=null,bs=0;
 for(const a of enemies){
  if(a===e||!a.health.alive||a.t.still||a.health.hp>=a.health.max*0.6)continue;
  if(Math.hypot(a.x-e.x,a.y-e.y)>HL_RANGE)continue;
  let s=0;for(const b of enemies){if(!b.health.alive||b.t.still)continue;if(Math.hypot(b.x-a.x,b.y-a.y)<HL_R)s+=b.health.max-b.health.hp}
  if(s>bs){bs=s;best=a}}
 return best;
}
function healerAI(e,dt,d,ux,uy){
 const h=e.hl,t=e.t;let vx=0,vy=0;e.face=Math.atan2(uy,ux);
 if(h.sw>0)h.sw-=dt;
 if(h.ph==='wind'){ // levanta el bastón apuntando al aliado
  h.t+=dt;if(h.tg&&h.tg.health.alive){h.tx=h.tg.x;h.ty=h.tg.y}
  e.face=Math.atan2(h.ty-e.y,h.tx-e.x);
  if(h.t>=HL_WIND){
   const dist=Math.hypot(h.tx-e.x,h.ty-e.y);
   potions.push({x0:e.x,y0:e.y,x1:h.tx,y1:h.ty,t:0,dur:clamp(dist/420,0.6,1),ph:'fly',sd:Math.random()*6.283});
   h.ph='idle';h.cd=HL_CD;h.tg=null;
  }
  return[0,0];
 }
 h.cd-=dt;
 if(h.cd<=0){const g=healerTarget(e);if(g){h.ph='wind';h.t=0;h.tg=g;h.tx=g.x;h.ty=g.y;return[0,0]}}
 // a distancia: busca línea de visión, mantiene la distancia y dispara bolas de energía con el bastón
 if(!e.los||d>400){const q=pathDir(e,ux,uy);vx=q[0]*t.speed;vy=q[1]*t.speed}
 else if(d<230){vx=-ux*t.speed;vy=-uy*t.speed}
 else{vx=-uy*e.strafe*t.speed*0.5;vy=ux*e.strafe*t.speed*0.5}
 if(e.los&&d<520&&e.atk<=0){e.atk=1.7;h.sw=0.28;ebullets.push({x:e.x,y:e.y,vx:ux*300,vy:uy*300,life:2.2,dmg:t.dmg,r:6,col:'#9dffb5'})}
 return[vx,vy];
}
function updatePotions(dt){
 if(tsActive())return;
 for(let i=potions.length-1;i>=0;i--){
  const p=potions[i];p.t+=dt;
  if(p.ph==='fly'){
   if(p.t<p.dur)continue;
   p.ph='splash';p.t=0;
   for(const e of enemies){
    if(!e.health.alive||e.t.still)continue;
    if(Math.hypot(e.x-p.x1,e.y-p.y1)>HL_R+e.r*0.5)continue;
    const before=e.health.hp;e.health.heal(e.health.max*(e.bo?HL_BOSS_HEAL:HL_HEAL));const g=Math.round(e.health.hp-before);
    if(g>0){e.hlAt=performance.now();if(dmgNums.length<55)dmgNums.push({x:e.x,y:e.y-e.r-8,n:'+'+g,t:0.9,color:'#9dffb5',sz:20})}
   }
   if(player.health.alive&&Math.hypot(player.x-p.x1,player.y-p.y1)<HL_R+player.r*0.5&&!(player.or&&player.or.sm.t>0))hurtPlayer(HL_DMG);
   rings.push({x:p.x1,y:p.y1,t:0,max:0.5,r0:10,r1:HL_R,col:'109,255,156',w:6});
   burst(p.x1,p.y1,'#6dff9c',10);burst(p.x1,p.y1,'#ffffff',4);shake=Math.max(shake,3);
  }else if(p.t>=0.8)potions.splice(i,1);
 }
}
function drawPotions(){
 for(const p of potions){
  if(p.ph==='fly'){
   const k=ap(p.t/p.dur),gx=p.x0+(p.x1-p.x0)*k,gy=p.y0+(p.y1-p.y0)*k,hh=Math.sin(k*Math.PI)*70;
   ctx.fillStyle='rgba(110,255,160,'+(0.05+0.1*k)+')';ctx.beginPath();ctx.arc(p.x1,p.y1,HL_R,0,7);ctx.fill();
   ctx.save();ctx.strokeStyle='rgba(150,255,185,.75)';ctx.lineWidth=2.5;ctx.setLineDash([10,8]);ctx.lineDashOffset=-p.t*40;ctx.beginPath();ctx.arc(p.x1,p.y1,HL_R,0,7);ctx.stroke();ctx.restore();
   ctx.strokeStyle='rgba(150,255,185,.5)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x1,p.y1,HL_R*k,0,7);ctx.stroke();
   ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(gx,gy+4,7,3,0,0,7);ctx.fill();
   ctx.save();ctx.translate(gx,gy-hh);ctx.rotate(p.t*14);
   ctx.fillStyle='#59f0a0';ctx.strokeStyle='#1d7a4a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,2,7,0,7);ctx.fill();ctx.stroke();
   ctx.fillStyle='#bff5d0';ctx.fillRect(-2.5,-9,5,6);ctx.strokeRect(-2.5,-9,5,6);
   ctx.fillStyle='#8a5a2b';ctx.fillRect(-3,-12,6,3);
   ctx.fillStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.arc(-2.5,0,2,0,7);ctx.fill();
   ctx.restore();
  }else{
   const s=ap(p.t/0.8),R=HL_R*(0.7+0.3*easeOut(s)),g=ctx.createRadialGradient(p.x1,p.y1,5,p.x1,p.y1,R);
   g.addColorStop(0,'rgba(150,255,190,'+0.4*(1-s)+')');g.addColorStop(1,'rgba(90,230,140,'+0.15*(1-s)+')');
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x1,p.y1,R,0,7);ctx.fill();
   ctx.strokeStyle='rgba(180,255,205,'+0.7*(1-s)+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x1,p.y1,R,0,7);ctx.stroke();
   for(let i=0;i<9;i++){const a=p.sd+i*0.698,rr=R*0.75*(((i*37)%10)/10+0.15);ctx.fillStyle='rgba(210,255,225,'+0.8*(1-s)+')';ctx.beginPath();ctx.arc(p.x1+Math.cos(a)*rr,p.y1+Math.sin(a)*rr-s*34,4*(1-s)+1,0,7);ctx.fill()}
  }
 }
}
function drawHealGlow(e){ // destello verde cuando recibe la cura
 const hf=1-(performance.now()-e.hlAt)/500;if(hf<=0)return;
 ctx.fillStyle='rgba(120,255,170,'+0.35*hf+')';ctx.beginPath();ctx.arc(e.x,e.y,e.r,0,7);ctx.fill();
 ctx.strokeStyle='rgba(150,255,190,'+hf+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,e.r+4+12*(1-hf),0,7);ctx.stroke();
}
function drawHealer(e){
 const h=e.hl,tm=performance.now()/1000,wind=h.ph==='wind',k=wind?ap(h.t/HL_WIND):0;
 let sa=e.face+0.75;
 if(h.sw>0){const q=1-h.sw/0.28;sa=e.face+1.25-2.5*smooth(ap(q))}
 else if(wind)sa=e.face+0.35-0.5*k;
 const hx=e.x+Math.cos(sa)*e.r*0.85,hy=e.y+Math.sin(sa)*e.r*0.85,L=wind?38:32,tx=hx+Math.cos(sa)*L,ty=hy+Math.sin(sa)*L;
 ctx.save();
 ctx.strokeStyle='rgba(255,230,130,.85)';ctx.lineWidth=2.5;ctx.setLineDash([5,4]);ctx.lineDashOffset=-tm*18;ctx.beginPath();ctx.arc(e.x,e.y,e.r+4,0,7);ctx.stroke();ctx.setLineDash([]);
 ctx.lineCap='round';
 ctx.strokeStyle='#4a3318';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(tx,ty);ctx.stroke();
 ctx.strokeStyle='#a97c3f';ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(tx,ty);ctx.stroke();
 const r=6+4*k,gr=ctx.createRadialGradient(tx,ty,1,tx,ty,r*2.6);
 gr.addColorStop(0,'rgba(170,255,200,'+(0.6+0.3*k)+')');gr.addColorStop(1,'rgba(120,255,170,0)');
 ctx.fillStyle=gr;ctx.beginPath();ctx.arc(tx,ty,r*2.6,0,7);ctx.fill();
 ctx.fillStyle='#c9ffd9';ctx.strokeStyle='#2f9a62';ctx.lineWidth=2;ctx.beginPath();ctx.arc(tx,ty,r,0,7);ctx.fill();ctx.stroke();
 if(wind){ // aviso: zona donde caerá la poción
  ctx.fillStyle='rgba(110,255,160,'+(0.04+0.08*k)+')';ctx.beginPath();ctx.arc(h.tx,h.ty,HL_R,0,7);ctx.fill();
  ctx.strokeStyle='rgba(150,255,185,.7)';ctx.lineWidth=2.5;ctx.setLineDash([10,8]);ctx.lineDashOffset=-tm*40;ctx.beginPath();ctx.arc(h.tx,h.ty,HL_R,0,7);ctx.stroke();ctx.setLineDash([]);
 }
 ctx.restore();
}
// ---- Jefe: 3 ataques en ciclo (anillo de balas, embestida, pisotón) ----
const BOSS_TELE=[0.5,0.55,0.65],BOSS_R=150;
const bossTeleT=(e,enr)=>Math.max(0.3,BOSS_TELE[e.bo.kind]*(enr?0.8:1)/bossSpd(e)); // aviso del Coloso: nunca menos de 0,3 s, aunque suba de nivel
const BOSS_AREA_LV=0.12,BOSS_AREA_MAX=1.7,BOSS_SPD_LV=0.12,BOSS_SPD_MAX=1.7; // por cada jefe que pasa: +12% de área y +12% de rapidez (tope x1.7)
const bossArea=e=>Math.min(BOSS_AREA_MAX,1+BOSS_AREA_LV*e.bo.lv),bossSpd=e=>Math.min(BOSS_SPD_MAX,1+BOSS_SPD_LV*e.bo.lv);
function bossAI(e,dt,d,ux,uy){
 const b=e.bo,t=e.t,enr=e.health.hp<e.health.max*0.5,sp=t.speed*(enr?1.5:1);let vx=0,vy=0;b.t+=dt;
 if(enr&&!b.enr){b.enr=true;e.color='#e0143c';banner={t:1.6,max:1.6,text:'¡EL JEFE SE ENFURECE!',col:'#ff4d6d'};shake=Math.max(shake,10)}
 if(b.shown>e.health.hp)b.shown=Math.max(e.health.hp,b.shown-e.health.max*0.25*dt);else b.shown=e.health.hp;
 if(b.ph==='move'){
  const q=pathDir(e,ux,uy);vx=q[0]*sp;vy=q[1]*sp;b.cd-=dt;
  if(d<e.r+player.r+6&&e.atk<=0&&!bossTouchImmune()){e.atk=0.7;hurtPlayer(t.dmg,e)}
  if(b.cd<=0){b.ph='tele';b.t=0;b.kind=b.n++%3;b.dir=Math.atan2(uy,ux);b.hit=false}
 }else if(b.ph==='tele'){
  const dur=bossTeleT(e,enr);
  if(b.kind===1&&b.t<dur-0.3)b.dir=Math.atan2(uy,ux); // la embestida sigue al jugador hasta el último instante
  if(b.t>=dur){b.ph='act';b.t=0;bossAct(e,enr)}
 }else if(b.ph==='act'){
  if(b.kind===1){
   vx=Math.cos(b.dir)*660*bossArea(e);vy=Math.sin(b.dir)*660*bossArea(e); // más alcance de embestida
   if(!b.hit&&player.health.alive&&d<e.r+player.r+4){b.hit=true;hurtPlayer(26,e);shake=Math.max(shake,12)}
   if(b.t>=0.5){b.ph='rec';b.t=0}
  }else if(b.t>=0.15){b.ph='rec';b.t=0}
 }else if(b.t>=(b.kind===1?0.55:0.35)/bossSpd(e)){b.ph='move';b.t=0;b.cd=(enr?0.6:1.1)/bossSpd(e)}
 return[vx,vy];
}
function bossAct(e,enr){
 const b=e.bo;
 if(b.kind===0){ // anillo de balas
  const n=enr?24:16,off=Math.random()*6.283;
  for(let i=0;i<n;i++){const a=off+i/n*6.283;ebullets.push({x:e.x,y:e.y,vx:Math.cos(a)*260,vy:Math.sin(a)*260,life:3.2,dmg:12,r:7})}
  rings.push({x:e.x,y:e.y,t:0,max:0.5,r0:e.r,r1:e.r+120,col:'255,90,140',w:6});shake=Math.max(shake,6);
 }else if(b.kind===2){ // pisotón: onda de choque (no se puede bloquear)
  if(player.health.alive&&Math.hypot(player.x-e.x,player.y-e.y)<BOSS_R*bossArea(e)+player.r){hurtPlayer(22);}
  rings.push({x:e.x,y:e.y,t:0,max:0.55,r0:20,r1:BOSS_R*bossArea(e),col:'255,200,80',w:8});burst(e.x,e.y,'#ffcf6b',14);shake=Math.max(shake,14);
  if(enr)for(let i=0;i<12;i++){const a=i/12*6.283;ebullets.push({x:e.x,y:e.y,vx:Math.cos(a)*190,vy:Math.sin(a)*190,life:2.6,dmg:10,r:6})}
 }else shake=Math.max(shake,5);
}
function drawBossTele(e){
 if(e.t.twin)return drawTwinTele(e);
 if(e.t.road)return drawRoadTele(e);if(e.t.matri)return;if(e.t.spider)return drawSpTele(e);if(e.t.devo)return drawDevTele(e);
 if(e.t.meteo)return drawMeteoTele(e);
 if(e.t.pugil)return drawPugilTele(e);
 const b=e.bo;if(b.ph!=='tele')return;
 const dur=bossTeleT(e,b.enr),k=ap(b.t/dur),r=e.r,A=bossArea(e);
 if(b.kind===0){ctx.strokeStyle='rgba(255,90,140,'+(0.3+0.5*k)+')';ctx.lineWidth=3+3*k;ctx.beginPath();ctx.arc(e.x,e.y,r+10+40*k,0,7);ctx.stroke()}
 else if(b.kind===1){
  ctx.save();ctx.translate(e.x,e.y);ctx.rotate(b.dir);
  ctx.fillStyle='rgba(255,60,60,'+(0.1+0.25*k)+')';ctx.fillRect(0,-r,300*A,2*r);
  ctx.strokeStyle='rgba(255,90,90,.85)';ctx.lineWidth=2;ctx.strokeRect(0,-r,300*A,2*r);ctx.restore();
 }else{
  ctx.fillStyle='rgba(255,170,40,'+(0.08+0.2*k)+')';ctx.beginPath();ctx.arc(e.x,e.y,BOSS_R*A,0,7);ctx.fill();
  ctx.strokeStyle='rgba(255,200,80,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,BOSS_R*A*k,0,7);ctx.stroke();
  ctx.strokeStyle='rgba(255,200,80,.5)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.x,e.y,BOSS_R*A,0,7);ctx.stroke();
 }
}
function drawBossBody(e){
 if(e.t.twin)return drawTwinBody(e);
 if(e.t.road)return drawRoadBody(e);if(e.t.matri)return drawMatriBody(e);if(e.t.spider)return drawSpBody(e);if(e.t.devo)return drawDevBody(e);
 if(e.t.meteo)return drawMeteoBody(e);
 if(e.t.pugil)return drawPugilBody(e);
 const r=e.r,tm=performance.now()/1000,b=e.bo;
 ctx.save();ctx.translate(e.x,e.y);ctx.rotate(tm*(b.enr?1.4:0.6));ctx.fillStyle=b.enr?'#ff4d6d':'#f06292';
 for(let i=0;i<10;i++){ctx.rotate(6.283/10);ctx.beginPath();ctx.moveTo(r-2,-6);ctx.lineTo(r+11,0);ctx.lineTo(r-2,6);ctx.closePath();ctx.fill()}
 ctx.restore();
 ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,r,0,7);ctx.stroke();
 ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.x,e.y,r*0.62,0,7);ctx.stroke();
}
// ---- Jefe alternativo: el Púgil (lee a veces y esquiva · ráfaga de puñetazos · puños de fuego lentos) ----
const PG_TELE=[0.85,0.8],PG_FLURRY=1.3,PG_PUNCH=0.13,PG_RANGE=185,PG_CONE=0.95,PG_FIST_SPD=290;
function pugilAI(e,dt,d,ux,uy){
 const b=e.bo,g=b.pg,t=e.t,enr=e.health.hp<e.health.max*0.5,sp=t.speed*(enr?1.3:1);let vx=0,vy=0;b.t+=dt;
 if(enr&&!b.enr){b.enr=true;e.color='#ff3d1f';banner={t:1.6,max:1.6,text:'¡EL PÚGIL SE ENFURECE!',col:'#ff7a3d'};shake=Math.max(shake,10)}
 if(b.shown>e.health.hp)b.shown=Math.max(e.health.hp,b.shown-e.health.max*0.25*dt);else b.shown=e.health.hp;
 g.dcd-=dt;if(g.rd>0)g.rd-=dt;
 if(g.dg>0){g.dg-=dt;vx=g.dx*520;vy=g.dy*520;return[vx,vy]}
 if(b.ph==='move'){
  g.rcd-=dt;if(g.rcd<=0){g.rcd=2.2+Math.random()*2;if(Math.random()<(enr?0.5:0.35)){g.rd=1.2}} // A VECES entra en modo lectura
  if(g.rd>0&&g.dcd<=0){
   let thr=null;
   for(const q of bullets){const rx=e.x-q.x,ry=e.y-q.y,dd=Math.hypot(rx,ry);if(dd<230&&dd>1&&(q.vx*rx+q.vy*ry)/dd>0){thr=q;break}}
   if(thr){const m=Math.hypot(thr.vx,thr.vy)||1,sg=Math.random()<0.5?1:-1;g.dx=-thr.vy/m*sg;g.dy=thr.vx/m*sg;g.dg=0.26;g.dcd=1.1;g.rd=0;burst(e.x,e.y,'#ffd9a8',6)}
   else if(d<150&&Math.random()<dt*2.5){g.dx=-ux*0.6-uy*0.8;g.dy=-uy*0.6+ux*0.8;g.dg=0.26;g.dcd=1.1;g.rd=0;burst(e.x,e.y,'#ffd9a8',6)}
  }
  const run=d>200;const q=pathDir(e,ux,uy);vx=q[0]*sp*(run?3:1);vy=q[1]*sp*(run?3:1);g.run=run;b.cd-=dt;if(run)b.cd=Math.max(b.cd,0.5); // si te alejas mucho, corre hacia ti
  if(d<e.r+player.r+6&&e.atk<=0&&!bossTouchImmune()){e.atk=1;hurtPlayer(t.dmg,e)}
  if(b.cd<=0){b.ph='tele';b.t=0;b.kind=Math.random()<0.65?1:0;b.dir=Math.atan2(uy,ux);b.hit=false;g.n=0;g.f=0;g.rd=0}
 }else if(b.ph==='tele'){
  const dur=PG_TELE[b.kind]*(enr?0.85:1)/bossSpd(e);
  if(b.t<dur-0.2)b.dir=Math.atan2(uy,ux);
  vx=ux*sp*0.5;vy=uy*sp*0.5;
  if(b.t>=dur){b.ph='act';b.t=0;g.n=0;g.f=0;shake=Math.max(shake,4)}
 }else if(b.ph==='act'){
  if(b.kind===0){ // ráfaga: muchos puñetazos en cono, avanzando despacio hacia el jugador
   b.dir+=Math.atan2(Math.sin(Math.atan2(uy,ux)-b.dir),Math.cos(Math.atan2(uy,ux)-b.dir))*Math.min(1,dt*2.5);
   vx=Math.cos(b.dir)*190;vy=Math.sin(b.dir)*190;
   const gap=PG_PUNCH/bossSpd(e);g.f+=dt;
   while(g.f>=gap){g.f-=gap;g.n++;
    const px=e.x+Math.cos(b.dir)*(e.r+40)+(Math.random()-0.5)*30,py=e.y+Math.sin(b.dir)*(e.r+40)+(Math.random()-0.5)*30;
    burst(px,py,'#ffd9a8',3);rings.push({x:px,y:py,t:0,max:0.18,r0:6,r1:26,col:'255,170,90',w:4});
    if(player.health.alive){const dx=player.x-e.x,dy=player.y-e.y,dd=Math.hypot(dx,dy);
     const da=Math.abs(Math.atan2(Math.sin(Math.atan2(dy,dx)-b.dir),Math.cos(Math.atan2(dy,dx)-b.dir)));
     if(dd<PG_RANGE+e.r*0.4&&da<PG_CONE){hurtPlayer(5,e);shake=Math.max(shake,5)}}}
   if(b.t>=PG_FLURRY*(enr?1.2:1)){b.ph='rec';b.t=0}
  }else{ // puños de fuego: uno cada ~0.75 s, lentos y con trayectoria recta (se esquivan andando)
   const gap=(enr?0.42:0.5)/bossSpd(e),n=enr?9:7;
   if(!g.sd)g.sd=Math.random()<0.5?1:-1;if(Math.random()<dt*0.8)g.sd=-g.sd;
   const k=d>260?1:d<150?-0.6:0.25;vx=(ux*k-uy*g.sd*0.9)*sp*1.1;vy=(uy*k+ux*g.sd*0.9)*sp*1.1; // se mueve mientras lanza
   if(g.n<n&&b.t>=g.n*gap){g.n++;const a=Math.atan2(uy,ux);
    ebullets.push({x:e.x+Math.cos(a)*e.r,y:e.y+Math.sin(a)*e.r,vx:Math.cos(a)*PG_FIST_SPD,vy:Math.sin(a)*PG_FIST_SPD,life:4.5,dmg:14,r:24,col:'#ff7a1a',fire:true});
    burst(e.x+Math.cos(a)*e.r,e.y+Math.sin(a)*e.r,'#ff9a3d',6);rings.push({x:e.x,y:e.y,t:0,max:0.3,r0:e.r,r1:e.r+50,col:'255,130,40',w:5});shake=Math.max(shake,3)}
   if(g.n>=n&&b.t>=n*gap+0.1){b.ph='rec';b.t=0}
  }
 }else if(b.t>=0.7/bossSpd(e)){b.ph='move';b.t=0;b.cd=(enr?0.8:1.2)/bossSpd(e)}
 return[vx,vy];
}
function drawFireFist(b){
 const tm=performance.now()/1000,a=Math.atan2(b.vy,b.vx),r=b.r;
 ctx.save();ctx.translate(b.x,b.y);ctx.rotate(a);
 for(let i=0;i<5;i++){ // estela de llamas
  const k=i/5,L=r*(1.2+i*0.9),w=r*(1-k*0.7)*(1+0.15*Math.sin(tm*30+i*2));
  ctx.fillStyle='rgba('+(255)+','+Math.round(200-k*140)+','+Math.round(60-k*50)+','+(0.55*(1-k))+')';
  ctx.beginPath();ctx.ellipse(-L,Math.sin(tm*25+i*1.7)*r*0.25,r*0.9,w,0,0,7);ctx.fill()}
 const g=ctx.createRadialGradient(0,0,1,0,0,r*1.5);g.addColorStop(0,'#fff6c2');g.addColorStop(0.45,'#ffb02e');g.addColorStop(1,'rgba(255,70,20,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r*1.5,0,7);ctx.fill();
 ctx.fillStyle='#ff5a1a';ctx.beginPath();ctx.arc(0,0,r*0.8,0,7);ctx.fill();
 ctx.fillStyle='#ffd24a';ctx.beginPath();ctx.arc(r*0.15,0,r*0.45,0,7);ctx.fill();
 ctx.restore();
}
function drawPugilTele(e){
 const b=e.bo;if(b.ph!=='tele')return;
 const dur=PG_TELE[b.kind]*(b.enr?0.85:1)/bossSpd(e),k=ap(b.t/dur),r=e.r;
 ctx.save();ctx.translate(e.x,e.y);ctx.rotate(b.dir);
 if(b.kind===0){ctx.fillStyle='rgba(255,90,40,'+(0.08+0.22*k)+')';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,PG_RANGE+r*0.4,-PG_CONE,PG_CONE);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(255,140,70,.9)';ctx.lineWidth=2.5;ctx.stroke()}
 else{ctx.strokeStyle='rgba(255,140,40,'+(0.3+0.6*k)+')';ctx.lineWidth=3;ctx.setLineDash([10,8]);ctx.beginPath();ctx.moveTo(r,0);ctx.lineTo(r+520,0);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle='rgba(255,120,30,'+(0.4+0.5*k)+')';ctx.beginPath();ctx.arc(r+8,0,8+8*k,0,7);ctx.fill()}
 ctx.restore();
}
function drawPugilBody(e){
 const r=e.r,tm=performance.now()/1000,b=e.bo,g=b.pg,a=b.ph==='move'?Math.atan2(player.y-e.y,player.x-e.x):b.dir;
 ctx.save();ctx.translate(e.x,e.y);ctx.rotate(a);
 const bob=Math.sin(tm*8)*3,fl=b.ph==='act'&&b.kind===0,t0=fl?Math.floor(tm/0.065)%2:0;
 // guantes
 for(const s of[-1,1]){let fx=r*0.85,fy=s*r*0.78;
  if(b.ph==='tele'){fx+=4;fy*=0.8}
  if(fl){fx+=((s>0)===(t0===1)?r*0.9:r*0.2)}
  if(b.ph==='act'&&b.kind===1&&s===1)fx+=r*0.5;
  ctx.fillStyle=b.enr?'#ff3d1f':'#e0392b';ctx.beginPath();ctx.arc(fx,fy+bob*s*0.3,r*0.5,0,7);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=2.5;ctx.stroke();
  if(b.ph==='tele'&&b.kind===1&&s===1){ctx.fillStyle='rgba(255,170,50,.9)';ctx.beginPath();ctx.arc(fx,fy,r*0.26,0,7);ctx.fill()}}
 ctx.restore();
 ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,r,0,7);ctx.stroke();
 // cinta de campeón
 ctx.strokeStyle='#ffd54a';ctx.lineWidth=5;ctx.beginPath();ctx.arc(e.x,e.y,r*0.8,-0.4,0.4+Math.PI,false);ctx.stroke();
 if(g.rd>0){ // modo lectura: ojo y aura
  ctx.strokeStyle='rgba(120,220,255,'+(0.4+0.4*Math.sin(tm*18))+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,r+8,0,7);ctx.stroke();
  ctx.fillStyle='#bfefff';ctx.font='bold 20px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('👁',e.x,e.y-r-18)}
}
function drawBossBar(){
 const e=enemies.find(q=>q.bo);if(!e||!player.health.alive)return;
 if(e.t.twin)return drawTwinBars();
 if(e.t.road)return drawRoadBar(e);if(e.t.matri)return drawMatriBar(e);
 const b=e.bo,x=W/2-210,y=54,w=420,h=14,f=Math.max(0,e.health.hp/e.health.max),fs=Math.max(0,b.shown/e.health.max);
 const nm=(e.t.spider?'LA TEJEDORA  ·  FASE '+b.sp.ph:e.t.devo?'EL DEVORADOR  ·  FASE '+b.dv.phase:e.t.meteo?'EL METEORÓLOGO':e.t.pugil?'PÚGIL':'COLOSO')+(b.enr?'  ·  ENFURECIDO':'');
 fancyBossName(nm,e.t.spider?'#c9ffa8':e.t.devo?'#c9a8ff':e.t.meteo?(b.enr?'#b9a6ff':'#a9c8ff'):b.enr?'#ff6b86':'#f8a8c4',y-9);
 fancyBar({x,y,w,h:h+4,f,fs,c0:e.t.spider?'#9be36b':e.t.devo?'#b57bff':e.t.meteo?'#7aa7ff':'#ff4d6d',c1:e.t.spider?'#2f6b1a':e.t.devo?'#4a1d96':e.t.meteo?'#3b5bdb':'#c2185b',edge:e.t.spider?'#9be36b':e.t.devo?'#b57bff':e.t.meteo?'#7aa7ff':'#ff4d6d',ticks:e.t.devo||e.t.spider?[1/3,2/3]:[0.5],txt:Math.ceil(e.health.hp)+' / '+Math.round(e.health.max)}); // marcas de fase
}
// ---- Jefe: LA TEJEDORA (fase 1: telarañas que ralentizan + crías · fase 2: escupe charcos de veneno · fase 3: trepa por su tela y se lanza sobre ti soltando crías) ----
function spReset(){SPW.webs.length=0;SPW.pools.length=0;SPW.globs.length=0;SPW.slow=1}
function spInit(e){e.bo.sp={ph:1,mode:'move',k:'',t:0,cd:1.7,n:0,z:0,sd:1,tx:0,ty:0,fx:0,fy:0,mt:0}}
function spWeb(x,y,r){if(SPW.webs.length>=TJ.webMax)SPW.webs.shift();SPW.webs.push({x:clamp(x,20,WW-20),y:clamp(y,20,WH-20),r:r||TJ.webR,t:0,dur:TJ.webDur,a:Math.random()*6.283})}
function spMinion(x,y){ // cría: araña pequeña y rápida
 const t=ENEMIES.mspider;x=clamp(x,t.r,WW-t.r);y=clamp(y,t.r,WH-t.r);
 if(enemies.length>=MAX_ENEMIES+10||enemies.filter(q=>q.k==='mspider'&&q.health.alive).length>=TJ.minMax||!freeSpot(x,y,t.r))return;
 enemies.push(initEnemy({k:'mspider',t,x,y,r:t.r,color:t.color,health:mkHealth(Math.round(t.hp*(1+(wave-1)*0.12))),atk:0.5,wander:Math.random()*6.283,wt:0,los:false,losT:0,sx:x,sy:y,sT:0.5,nudge:0,ndir:1,strafe:1}));
 burst(x,y,'#b79ad9',5);
}
function spiderAI(e,dt,d,ux,uy){
 const b=e.bo,s=b.sp,t=e.t,spd=bossSpd(e),sp=t.speed*spd;let vx=0,vy=0;s.t+=dt;
 const f=e.health.hp/e.health.max,ph=f>2/3?1:f>1/3?2:3;
 if(ph>s.ph){s.ph=ph;s.mode='move';s.t=0;s.cd=1.2;s.z=0;banner={t:1.8,max:1.8,text:ph===2?'¡LA TEJEDORA ESCUPE VENENO!':'¡LA TEJEDORA TREPA A SU TELA!',col:'#9be36b'};shake=Math.max(shake,12);burst(e.x,e.y,'#8fd45e',16);rings.push({x:e.x,y:e.y,t:0,max:0.5,r0:e.r,r1:e.r+170,col:'155,230,110',w:6})}
 if(b.shown>e.health.hp)b.shown=Math.max(e.health.hp,b.shown-e.health.max*0.25*dt);else b.shown=e.health.hp;
 const m=s.mode;
 if(m==='move'){ // se mantiene a media distancia y te rodea
  s.z=Math.max(0,s.z-dt*3);
  const q=pathDir(e,ux,uy);
  if(d>240){vx=q[0]*sp;vy=q[1]*sp}else if(d<140){vx=-ux*sp*0.8;vy=-uy*sp*0.8}else{vx=-uy*s.sd*sp*0.7;vy=ux*s.sd*sp*0.7;if(Math.random()<dt*0.4)s.sd=-s.sd}
  if(d<e.r+player.r+6&&e.atk<=0&&!bossTouchImmune()){e.atk=1;hurtPlayer(t.dmg,e)}
  s.cd-=dt;
  if(s.cd<=0){
   const seq=s.ph===1?['web','min']:s.ph===2?['web','spit','min','spit']:['climb','web','climb'],k=seq[s.n++%seq.length];
   s.t=0;if(k==='climb')s.mode='up';else{s.mode='tele';s.k=k}
  }
 }else if(m==='tele'){if(s.t>=TJ.tele[s.k]/spd){spiderAct(e,s.k);s.mode='rec';s.t=0}}
 else if(m==='rec'){if(s.t>=0.45/spd){s.mode='move';s.t=0;s.cd=(s.ph===1?2:1.65)/spd}}
 else if(m==='up'){s.z=Math.min(1,s.t/0.9);if(s.t>=0.9){s.mode='air';s.t=0;s.mt=0.3}} // trepa por el hilo
 else if(m==='air'){ // cuelga, te persigue y va soltando crías
  s.z=1;vx=ux*sp*0.9;vy=uy*sp*0.9;s.mt-=dt;
  if(s.mt<=0){s.mt=0.7;spMinion(e.x+(Math.random()-0.5)*100,e.y+(Math.random()-0.5)*100)}
  if(s.t>=2.8/spd){s.mode='mark';s.t=0;s.tx=player.x;s.ty=player.y}
 }else if(m==='mark'){if(s.t>=0.85/spd){s.mode='fall';s.t=0;s.fx=e.x;s.fy=e.y}} // fija el blanco: hay que salir del círculo
 else if(m==='fall'){const k=Math.min(1,s.t/0.22);s.z=1-k;e.x=s.fx+(s.tx-s.fx)*k;e.y=s.fy+(s.ty-s.fy)*k;if(k>=1){spSlam(e);s.mode='land';s.t=0}}
 else if(m==='land'){if(s.t>=1.1/spd){s.mode='move';s.t=0;s.cd=1.3/spd}} // aterrizaje: aquí es vulnerable
 return[vx,vy];
}
function spiderAct(e,k){
 const s=e.bo.sp,a=Math.atan2(player.y-e.y,player.x-e.x);shake=Math.max(shake,5);
 if(k==='web'){spWeb(player.x,player.y);for(let i=1;i<=3;i++)spWeb(e.x+Math.cos(a)*i*115,e.y+Math.sin(a)*i*115);rings.push({x:e.x,y:e.y,t:0,max:0.4,r0:e.r,r1:e.r+90,col:'230,225,250',w:4})}
 else if(k==='min'){const n=s.ph>1?4:3;for(let i=0;i<n;i++){const q=i/n*6.283+Math.random();spMinion(e.x+Math.cos(q)*(e.r+22),e.y+Math.sin(q)*(e.r+22))}}
 else{for(let i=0;i<4;i++){const q=Math.random()*6.283,o=i?90:0;SPW.globs.push({x0:e.x,y0:e.y,x1:clamp(player.x+Math.cos(q)*o,30,WW-30),y1:clamp(player.y+Math.sin(q)*o,30,WH-30),t:-i*0.12,T:TJ.spitT})}}
}
function spSlam(e){ // el salto: daño en área, telaraña grande y dos crías en el impacto
 const s=e.bo.sp;shake=Math.max(shake,22);
 rings.push({x:s.tx,y:s.ty,t:0,max:0.5,r0:20,r1:TJ.diveR+30,col:'210,170,255',w:8});burst(s.tx,s.ty,'#b98cff',18);
 if(player.health.alive&&Math.hypot(player.x-s.tx,player.y-s.ty)<TJ.diveR+player.r)hurtPlayer(e.t.dmg+TJ.diveDmg);
 spWeb(s.tx,s.ty,TJ.webR+26);
 for(let i=0;i<2;i++){const q=Math.random()*6.283;spMinion(s.tx+Math.cos(q)*(e.r+20),s.ty+Math.sin(q)*(e.r+20))}
}
function updateSpider(dt){
 SPW.slow=1;if(tsActive())return;
 const boss=enemies.some(e=>e.t.spider&&e.health.alive),ok=player.health.alive;
 for(let i=SPW.webs.length-1;i>=0;i--){const w=SPW.webs[i];w.t+=dt;
  if(!boss&&w.dur>w.t+0.6)w.dur=w.t+0.6; // si el jefe cae, la tela se deshace
  if(w.t>=w.dur){SPW.webs.splice(i,1);continue}
  if(ok&&Math.hypot(player.x-w.x,player.y-w.y)<w.r)SPW.slow=TJ.webSlow}
 for(let i=SPW.pools.length-1;i>=0;i--){const p=SPW.pools[i];p.t+=dt;p.k-=dt;
  if(!boss&&p.dur>p.t+0.6)p.dur=p.t+0.6;
  if(p.t>=p.dur){SPW.pools.splice(i,1);continue}
  if(ok&&p.k<=0&&Math.hypot(player.x-p.x,player.y-p.y)<p.r+player.r*0.5){p.k=TJ.poolTick;hurtPlayer(TJ.poolDmg)}}
 for(let i=SPW.globs.length-1;i>=0;i--){const g=SPW.globs[i];g.t+=dt;
  if(g.t>=g.T){if(SPW.pools.length>=14)SPW.pools.shift();SPW.pools.push({x:g.x1,y:g.y1,r:TJ.poolR,t:0,k:0.15,dur:TJ.poolDur});burst(g.x1,g.y1,'#9be36b',8);SPW.globs.splice(i,1)}}
}
function drawSpiderUnder(){ // charcos, telarañas y marcas de impacto (debajo de los enemigos)
 const tm=performance.now()/1000;
 for(const p of SPW.pools){const a=Math.min(1,p.t/0.3,(p.dur-p.t)/0.8);if(a<=0)continue;
  ctx.save();ctx.globalAlpha=0.8*a;const g=ctx.createRadialGradient(p.x,p.y,4,p.x,p.y,p.r);g.addColorStop(0,'#9be36b');g.addColorStop(1,'rgba(60,140,40,.3)');
  ctx.fillStyle=g;ctx.strokeStyle='#c9ff9a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,p.r*(0.94+0.05*Math.sin(tm*5+p.x)),0,7);ctx.fill();ctx.stroke();ctx.restore()}
 for(const w of SPW.webs){const a=Math.min(1,w.t/0.25,(w.dur-w.t)/1);if(a<=0)continue;
  ctx.save();ctx.globalAlpha=0.85*a;ctx.translate(w.x,w.y);ctx.rotate(w.a);ctx.fillStyle='rgba(220,215,245,.10)';ctx.strokeStyle='#e8e4f5';ctx.lineWidth=1.6;
  ctx.beginPath();ctx.arc(0,0,w.r,0,7);ctx.fill();ctx.beginPath();
  for(let i=0;i<8;i++){const q=i/8*6.283;ctx.moveTo(0,0);ctx.lineTo(Math.cos(q)*w.r,Math.sin(q)*w.r)}
  for(let k=1;k<=4;k++){const r=w.r*k/4;for(let i=0;i<8;i++){const a1=i/8*6.283,a2=(i+1)/8*6.283,am=(a1+a2)/2;ctx.moveTo(Math.cos(a1)*r,Math.sin(a1)*r);ctx.quadraticCurveTo(Math.cos(am)*r*0.82,Math.sin(am)*r*0.82,Math.cos(a2)*r,Math.sin(a2)*r)}}
  ctx.stroke();ctx.restore()}
 for(const g of SPW.globs){if(g.t<0)continue;ctx.save();ctx.strokeStyle='rgba(160,240,100,.7)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(g.x1,g.y1,TJ.poolR*g.t/g.T,0,7);ctx.stroke();ctx.restore()}
}
function drawSpiderOver(){ // escupitajos en el aire
 for(const g of SPW.globs){if(g.t<0)continue;const k=g.t/g.T,x=g.x0+(g.x1-g.x0)*k,y0=g.y0+(g.y1-g.y0)*k;
  ctx.save();ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(x,y0,7,4,0,0,7);ctx.fill();
  ctx.fillStyle='#a8ef72';ctx.strokeStyle='#4c9a2a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y0-Math.sin(k*Math.PI)*90,9,0,7);ctx.fill();ctx.stroke();ctx.restore()}
}
function drawSpTele(e){
 const s=e.bo.sp,m=s.mode;
 if(m==='tele'){const k=Math.min(1,s.t/(TJ.tele[s.k]/bossSpd(e)));
  ctx.save();ctx.strokeStyle=s.k==='spit'?'rgba(155,227,107,.85)':'rgba(225,215,255,.85)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,e.r*(1.9-0.7*k),0,7);ctx.stroke();
  if(s.k==='spit'){ctx.setLineDash([8,8]);ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(player.x,player.y);ctx.stroke()}
  ctx.restore()}
 else if(m==='mark'||m==='fall'){const k=m==='fall'?1:Math.min(1,s.t/(0.85/bossSpd(e)));
  ctx.save();ctx.fillStyle='rgba(200,60,255,'+(0.10+0.22*k)+')';ctx.strokeStyle='rgba(225,150,255,.9)';ctx.lineWidth=3;
  ctx.beginPath();ctx.arc(s.tx,s.ty,TJ.diveR,0,7);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(s.tx,s.ty,TJ.diveR*k,0,7);ctx.stroke();ctx.restore()}
}
function drawSpBody(e){
 const s=e.bo.sp,tm=performance.now()/1000,r=e.r,z=s.z,yo=-z*70,sc=1+z*0.3,mv=(s.mode==='move'||s.mode==='air')?1:0.35,fa=Math.atan2(player.y-e.y,player.x-e.x);
 ctx.save();
 ctx.fillStyle='rgba(0,0,0,'+(0.34-0.16*z)+')';ctx.beginPath();ctx.ellipse(e.x,e.y+r*0.45,r*(1.15-0.3*z),r*0.5*(1-0.3*z),0,0,7);ctx.fill();
 if(z>0.02){ctx.strokeStyle='rgba(236,232,250,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(e.x,e.y+yo-r*0.5);ctx.lineTo(e.x,e.y+yo-800);ctx.stroke()} // hilo de seda
 ctx.translate(e.x,e.y+yo);ctx.scale(sc,sc);ctx.rotate(fa);
 ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#241833';ctx.lineWidth=5;
 for(let i=0;i<8;i++){const sd=i<4?-1:1,k=i%4,a=sd*(0.5+k*0.55),w=Math.sin(tm*9*mv+k*1.7+(sd>0?1.6:0))*0.2*mv;
  ctx.beginPath();ctx.moveTo(Math.cos(a)*r*0.4,Math.sin(a)*r*0.4);ctx.lineTo(Math.cos(a+w)*r*1.2,Math.sin(a+w)*r*1.2);ctx.lineTo(Math.cos(a+w*1.6+sd*0.28)*r*1.95,Math.sin(a+w*1.6+sd*0.28)*r*1.95);ctx.stroke()}
 ctx.fillStyle='#3a2556';ctx.beginPath();ctx.ellipse(-r*0.3,0,r,r*0.88,0,0,7);ctx.fill();
 ctx.fillStyle='#e9c46a';ctx.beginPath();ctx.moveTo(-r*0.9,0);ctx.lineTo(-r*0.35,-r*0.22);ctx.lineTo(-r*0.35,r*0.22);ctx.closePath();ctx.fill(); // marca del abdomen
 ctx.fillStyle='#4e3470';ctx.beginPath();ctx.arc(r*0.58,0,r*0.5,0,7);ctx.fill();
 ctx.fillStyle=s.ph===1?'#ff5a5a':s.ph===2?'#a8ff6b':'#ffd34d';
 for(const q of[[0.9,-0.2,4],[0.9,0.2,4],[0.78,-0.36,3],[0.78,0.36,3]]){ctx.beginPath();ctx.arc(r*q[0],r*q[1],q[2],0,7);ctx.fill()}
 ctx.restore();
}
// BOLSA DE JEFES: no se repite ninguno hasta que hayan salido todos (dura mientras la página esté abierta, también entre partidas)
const BOSS_POOL=['boss','pugil','meteo','devo','spider','matri','road','twins']; // js/45 suma 'poseidon'
let bossBag=[],bossPrev=null;
function nextBoss(){
 if(!bossBag.length){bossBag=BOSS_POOL.slice();
  for(let i=bossBag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bossBag[i],bossBag[j]]=[bossBag[j],bossBag[i]]}
  const last=bossBag.length-1;if(bossBag[last]===bossPrev)[bossBag[0],bossBag[last]]=[bossBag[last],bossBag[0]]} // sin repetir al cambiar de bolsa
 return bossPrev=bossBag.pop()}
function spawnBoss(){
 const k=nextBoss(),n=Math.floor(wave/BOSS_EVERY);
 for(const q of k==='twins'?['twinC','twinR']:[k]){ // Los Gemelos entran de a dos
 const t=ENEMIES[q],hp=Math.round(t.hp*(1+0.4*(n-1)));
 const target=mode==='defense'&&defenseCore?defenseCore:player;
 let px=target.x,py=target.y,ok=false;
 for(let i=0;i<80&&!ok;i++){const a=Math.random()*6.283,d=(i<40?520:300)+Math.random()*140;px=clamp(target.x+Math.cos(a)*d,t.r,WW-t.r);py=clamp(target.y+Math.sin(a)*d,t.r,WH-t.r);ok=freeSpot(px,py,t.r)}
 if(!ok)continue;
 enemies.push(initEnemy({k:q,t,x:px,y:py,r:t.r,color:t.color,health:mkHealth(hp),atk:0,wander:0,wt:0,los:false,losT:0,sx:px,sy:py,sT:0.5,nudge:0,ndir:1,strafe:1}));
 }
 banner={t:2.4,max:2.4,text:'¡OLEADA '+wave+' · '+(k==='twins'?'JEFE: LOS GEMELOS!':k==='road'?'JEFE: ROADHOG!':k==='matri'?'JEFE: LA MATRIARCA!':k==='spider'?'JEFE: LA TEJEDORA!':k==='devo'?'JEFE: EL DEVORADOR!':k==='pugil'?'JEFE: EL PÚGIL!':k==='meteo'?'JEFE: EL METEORÓLOGO!':k==='poseidon'?'JEFE: POSEIDÓN!':'JEFE!')+'',col:k==='poseidon'?'#4cc9ff':'#ff4d8d'};shake=Math.max(shake,10);
}
// ---- Jefe: EL DEVORADOR (fase 1: esferas que persiguen · fase 2: campo de atracción · fase 3: pierde los satélites, absorbe proyectiles y los devuelve en ráfagas) ----
const DV={n:5,sr:19,gap:44,spin:1.5,shp:70,resp:9,touch:10,soak0:0.35,soak:0.09, // satélites: cantidad, radio, separación del jefe, giro (rad/s), vida, reaparición (s), daño al tocarlos, fracción del daño de CUALQUIER ataque que absorbe el escudo: base + extra por satélite vivo (5 vivos = 80 %, 1 vivo = 44 %)
 oN:[3,2],oSpd:175,oTurn:2.4,oLife:5.5,oR:8,oDmg:9, // esferas perseguidoras (fase 1 / fase 2)
 oTele:0.5,oRec:0.3,oCd:1.3,fTele:0.8,fOrb:0.7, // cadencia: aviso de las esferas, pausa tras lanzarlas, espera entre tandas, aviso del campo y segundos entre esferas con el campo abierto
 o3N:2,o3Cd:0.8,o3Spd:1.12, // fase 3: dispara sin parar mientras absorbe: esferas por disparo, segundos entre disparos y multiplicador de velocidad
 fR:420,fPull:140,fDur:4.8, // campo de atracción: radio, fuerza máx. (px/s) y duración (s)
 aR:1.8,aCap:16,aMax:4,aOpen:2.8,aDmg:10,vPre:0.5,vGap:0.18}; // absorción: radio (x radio del jefe), proyectiles máx., tiempo absorbiendo, tiempo vulnerable, daño de cada bala devuelta
const DV_COL='#b57bff';
function devInit(e){
 const b=e.bo,h=e.health,od=h.damage;
 b.dv={phase:1,mode:'move',mt:0,kind:'orbs',sa:Math.random()*6.283,sats:[],hitS:null,stored:0,sv:0,left:0,vn:0,v:0,ot:0,f3:0};
 for(let i=0;i<DV.n;i++)b.dv.sats.push({x:e.x,y:e.y,hp:DV.shp,rt:0,hitAt:0,tc:0});
 h.damage=v=>{ // escudo: TODO el daño (balas, rayos, cuerpo a cuerpo, ultis...) lo absorben en parte los satélites vivos
  const dv=b.dv,hp0=h.hp,ha=h.hitAt;let s=dv.hitS;dv.hitS=null;
  if(dv.phase>=3)return od(v);
  if(!(s&&s.hp>0)){s=null;let best=1e18;for(const q of dv.sats)if(q.hp>0){const dd=Math.hypot(q.x-player.x,q.y-player.y);if(dd<best){best=dd;s=q}}} // sin golpe directo: el satélite más cercano al atacante
  if(!s)return od(v);
  let n=0;for(const q of dv.sats)if(q.hp>0)n++;
  const d=od(v);if(d<=0)return d;
  const a=Math.min(d*Math.min(0.9,DV.soak0+DV.soak*n),s.hp);h.hp=hp0-(d-a);h.hitAt=d-a>0?performance.now():ha;devSatHit(s,a); // el satélite recibe su parte; el resto (y lo que no aguante) pasa al jefe
  return d};
}
function devTick(e,dt){ // se ejecuta siempre: satélites, campo de atracción y cambio de fase
 const b=e.bo,dv=b.dv;if(!e.health.alive)return;
 if(b.shown>e.health.hp)b.shown=Math.max(e.health.hp,b.shown-e.health.max*0.25*dt);else b.shown=e.health.hp;
 const hp=e.health.hp/e.health.max,ph=hp>0.66?1:hp>0.33?2:3,A=bossArea(e),S=bossSpd(e);dv.mt+=dt;
 if(ph>dv.phase){
  dv.phase=ph;dv.mode='move';dv.mt=0;b.cd=1.4/S;dv.stored=0;dv.f3=0.8;
  if(ph===2)banner={t:1.8,max:1.8,text:'¡EL DEVORADOR ABRE UN CAMPO DE ATRACCIÓN!',col:DV_COL};
  else{for(const s of dv.sats){if(s.hp>0)burst(s.x,s.y,DV_COL,12);s.hp=0;s.rt=1e9}banner={t:2,max:2,text:'¡EL DEVORADOR PIERDE SUS SATÉLITES!',col:'#ff7ad9'}}
  rings.push({x:e.x,y:e.y,t:0,max:0.6,r0:e.r,r1:e.r+200,col:'181,123,255',w:7});shake=Math.max(shake,12);
  rings.push({x:e.x,y:e.y,t:0,max:0.9,r0:e.r*0.6,r1:e.r+340,col:ph===3?'255,122,217':'200,160,255',w:4});burst(e.x,e.y,ph===3?'#ff7ad9':'#c9a8ff',16);burst(e.x,e.y,'#ffffff',6); // onda de choque doble al cambiar de fase
 }
 dv.sa+=DV.spin*(dv.phase===2?1.3:1)*Math.min(S,1.5)*dt;
 const R=e.r+DV.gap*A;
 dv.sats.forEach((s,i)=>{
  const a=dv.sa+i*6.283/DV.n;s.x=e.x+Math.cos(a)*R;s.y=e.y+Math.sin(a)*R;
  if(s.hp<=0){if(dv.phase<3){s.rt-=dt;if(s.rt<=0){s.hp=DV.shp;rings.push({x:s.x,y:s.y,t:0,max:0.35,r0:6,r1:DV.sr+18,col:'181,123,255',w:3})}}return}
  s.tc-=dt;
  if(s.tc<=0&&player.health.alive&&Math.hypot(player.x-s.x,player.y-s.y)<DV.sr+player.r){s.tc=0.8;hurtPlayer(DV.touch,e)} // los satélites también hacen daño al tocarlos
 });
 if(dv.mode==='field'&&player.health.alive&&!kiZone()){ // campo de atracción: tira del jugador hacia el jefe
  const ramp=Math.max(0,Math.min(1,dv.mt/0.5,(DV.fDur-dv.mt)/0.6)),F=DV.fR*A,dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy)||1;
  if(d<F&&d>e.r){const f=DV.fPull*(0.45+0.55*(1-d/F))*ramp*dt;hzShove(player,dx/d*f,dy/d*f)}
 }
}
function devHome(b,dt){ // las esferas pequeñas giran poco a poco hacia el jugador
 if(!player.health.alive)return;
 const sp=Math.hypot(b.vx,b.vy),a=Math.atan2(b.vy,b.vx);let da=Math.atan2(player.y-b.y,player.x-b.x)-a;da=Math.atan2(Math.sin(da),Math.cos(da));
 const na=a+clamp(da,-b.hm*dt,b.hm*dt);b.vx=Math.cos(na)*sp;b.vy=Math.sin(na)*sp;
}
function devSatTouch(e,b){ // una bala toca un satélite: cuenta como golpe al jefe (cargas de ulti, números...) pero el daño va a ese satélite
 const dv=e.bo.dv;if(dv.phase>=3||!e.health.alive)return false;
 for(const q of dv.sats)if(q.hp>0&&Math.hypot(b.x-q.x,b.y-q.y)<DV.sr+b.r){dv.hitS=q;return true}
 return false;
}
function devSatHit(q,a){
 q.hp-=a;q.hitAt=performance.now();burst(q.x,q.y,DV_COL,3);
 if(q.hp<=0){q.hp=0;q.rt=DV.resp;burst(q.x,q.y,DV_COL,12);rings.push({x:q.x,y:q.y,t:0,max:0.4,r0:DV.sr,r1:DV.sr+36,col:'181,123,255',w:4})}
}
function devBullet(b){ // fase 3: el jefe absorbe las balas del jugador mientras está en modo absorción. true = la bala se consume
 for(const e of enemies){
  if(!e.t.devo||!e.health.alive)continue;const dv=e.bo.dv;
  if(dv.phase>=3&&dv.mode==='abs'&&Math.hypot(b.x-e.x,b.y-e.y)<e.r*DV.aR+b.r){if(dv.stored<DV.aCap)dv.stored++;burst(b.x,b.y,'#e9d5ff',3);return true}
 }
 return false;
}
function devAI(e,dt,d,ux,uy){
 const b=e.bo,t=e.t,dv=b.dv,S=bossSpd(e),ph=dv.phase,m=dv.mode,base=Math.atan2(uy,ux);let vx=0,vy=0;
 const fire=(a,sp,o)=>ebullets.push(Object.assign({x:e.x+Math.cos(a)*e.r,y:e.y+Math.sin(a)*e.r,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp},o)),
  orbB=(a,k=1)=>fire(a,DV.oSpd*k*Math.min(S,1.4),{life:DV.oLife,dmg:DV.oDmg,r:DV.oR,hm:DV.oTurn*Math.min(S,1.4),col:DV_COL});
 if(d<e.r+player.r+6&&e.atk<=0&&!bossTouchImmune()){e.atk=1;hurtPlayer(t.dmg,e)}
 if(ph===3&&m!=='vent'){ // fase 3: dispara esferas perseguidoras sin parar (también mientras absorbe o está agotado); en la ráfaga solo devuelve lo absorbido
  dv.f3-=dt;
  if(dv.f3<=0){dv.f3=DV.o3Cd/S;const n=DV.o3N;for(let i=0;i<n;i++)orbB(base+(i-(n-1)/2)*0.4,DV.o3Spd);burst(e.x+Math.cos(base)*e.r,e.y+Math.sin(base)*e.r,DV_COL,4)}
 }
 if(m==='move'){
  const q=pathDir(e,ux,uy),k=d>(ph===3?140:260)?1:0;vx=q[0]*t.speed*k;vy=q[1]*t.speed*k;b.cd-=dt;
  if(b.cd<=0){dv.mt=0;if(ph===3)dv.mode='abs';else{dv.kind=ph===2&&b.n++%2===1?'field':'orbs';dv.mode='tele'}}
 }else if(m==='tele'){ // preparación (quieto)
  if(dv.mt>=(dv.kind==='field'?DV.fTele:DV.oTele)/S){
   dv.mt=0;
   if(dv.kind==='field'){dv.mode='field';dv.ot=0.6;rings.push({x:e.x,y:e.y,t:0,max:0.5,r0:e.r,r1:DV.fR*bossArea(e),col:'181,123,255',w:5});shake=Math.max(shake,8)}
   else{const n=DV.oN[ph-1];for(let i=0;i<n;i++)orbB(base+(i-(n-1)/2)*0.5);dv.mode='rec';burst(e.x+Math.cos(base)*e.r,e.y+Math.sin(base)*e.r,DV_COL,8)}
  }
 }else if(m==='field'){ // campo activo: avanza despacio y lanza una esfera cada 1.5 s
  const q=pathDir(e,ux,uy),k=d>e.r+player.r+24?0.3:0;vx=q[0]*t.speed*k;vy=q[1]*t.speed*k;dv.ot-=dt;
  if(dv.ot<=0){dv.ot=DV.fOrb;orbB(base)}
  if(dv.mt>=DV.fDur){dv.mode='rec';dv.mt=0}
 }else if(m==='rec'){if(dv.mt>=DV.oRec/S){dv.mode='move';b.cd=DV.oCd/S}
 }else if(m==='abs'){ // fase 3: absorbe las balas del jugador (se ve el contador dentro de la esfera)
  if(dv.mt>=DV.aMax/S||(dv.stored>=DV.aCap&&dv.mt>=0.8)){
   dv.mt=0;
   if(dv.stored>0){dv.mode='vent';dv.sv=dv.stored;dv.left=dv.sv;dv.vn=Math.min(4,dv.sv);dv.v=0}else{dv.mode='move';b.cd=0.8/S}
  }
 }else if(m==='vent'){ // devuelve lo absorbido en hasta 3 ráfagas en abanico hacia el jugador
  const pre=DV.vPre/S,gap=DV.vGap/S;
  if(dv.v<dv.vn&&dv.mt>=pre+dv.v*gap){
   const per=Math.min(dv.left,Math.ceil(dv.sv/dv.vn)),sp=Math.min(0.9,(per-1)*0.14);dv.left-=per;
   for(let j=0;j<per;j++)fire(base+(per>1?(j/(per-1)-0.5)*2*sp:0),340*Math.min(S,1.3),{life:2.2,dmg:DV.aDmg,r:6,col:'#e9d5ff'});
   dv.v++;shake=Math.max(shake,5);rings.push({x:e.x,y:e.y,t:0,max:0.35,r0:e.r,r1:e.r+60,col:'255,122,217',w:4});burst(e.x+Math.cos(base)*e.r,e.y+Math.sin(base)*e.r,'#ff7ad9',5);
  }
  if(dv.v>=dv.vn&&dv.mt>=pre+dv.vn*gap+0.2){dv.mode='open';dv.mt=0;dv.stored=0}
 }else if(m==='open'){if(dv.mt>=DV.aOpen/S){dv.mode='move';b.cd=1/S}} // agotado: no absorbe, es el momento de atacarlo
 b.ph=dv.mode==='move'?'move':'act';
 return[vx,vy];
}
// ---- Efectos visuales del Devorador (solo dibujo; no tocan la jugabilidad). Color por fase: violeta (1-2) y rosa (3). ----
const DVC=ph=>ph>=3?'255,122,217':'181,123,255';
function drawDevOrb(b){ // esfera perseguidora: núcleo oscuro con halo, estela que se afina y chispas
 const sp=Math.hypot(b.vx,b.vy)||1,ux=b.vx/sp,uy=b.vy/sp,t=performance.now()/1000,r=b.r,fl=0.85+0.15*Math.sin(t*22+b.x*0.05);
 for(let i=4;i>=1;i--){const k=i/4,d=i*r*0.9;ctx.fillStyle='rgba(181,123,255,'+0.2*(1-k*0.75)+')';ctx.beginPath();ctx.arc(b.x-ux*d,b.y-uy*d,r*(1.15-0.6*k),0,7);ctx.fill()} // estela de cometa
 let g=ctx.createRadialGradient(b.x,b.y,r*0.4,b.x,b.y,r*2.6);g.addColorStop(0,'rgba(200,150,255,'+0.5*fl+')');g.addColorStop(1,'rgba(181,123,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(b.x,b.y,r*2.6,0,7);ctx.fill();
 g=ctx.createRadialGradient(b.x-r*0.3,b.y-r*0.3,r*0.1,b.x,b.y,r);g.addColorStop(0,'#3a2358');g.addColorStop(1,'#07040f');ctx.fillStyle=g;ctx.beginPath();ctx.arc(b.x,b.y,r,0,7);ctx.fill();
 ctx.strokeStyle='rgba(225,200,255,'+(0.75+0.25*fl)+')';ctx.lineWidth=2;ctx.stroke();
 if(Q.fx){ctx.fillStyle='#fff';const a=t*9+b.y*0.03;ctx.fillRect(b.x+Math.cos(a)*r*1.5-1,b.y+Math.sin(a)*r*1.5-1,2,2)} // chispa en órbita
}
function drawDevTele(e){ // debajo del cuerpo: avisos y campo de atracción
 const b=e.bo,dv=b.dv,m=dv.mode,S=bossSpd(e),A=bossArea(e),t=performance.now()/1000,x=e.x,y=e.y,c=DVC(dv.phase);
 if(m==='tele'||(m==='vent'&&dv.mt<DV.vPre/S)){
  const vent=m==='vent',dur=vent?DV.vPre/S:(dv.kind==='field'?DV.fTele:DV.oTele)/S,k=ap(dv.mt/dur),col=vent?'255,122,217':c;
  ctx.strokeStyle='rgba('+col+','+(0.3+0.5*k)+')';ctx.lineWidth=3+3*k;ctx.beginPath();ctx.arc(x,y,e.r+12+70*(1-k),0,7);ctx.stroke();
  ctx.strokeStyle='rgba('+col+','+(0.18+0.3*k)+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,e.r+4+34*(1-k)*(1-k),0,7);ctx.stroke(); // segundo anillo, más rápido
  if(Q.fx){ // partículas que convergen hacia el jefe mientras se carga
   const N=Math.round(10*Q.p);ctx.fillStyle='rgba('+col+','+(0.35+0.55*k)+')';
   for(let i=0;i<N;i++){const a=i*2.399+t*0.7,f=(k*1.6+i/N)%1,rr=e.r+8+(e.r+90)*(1-f);ctx.fillRect(x+Math.cos(a)*rr-1.5,y+Math.sin(a)*rr-1.5,3,3)}}
  if(m==='tele'&&dv.kind==='field'){ctx.setLineDash([8,10]);ctx.lineDashOffset=-t*30;ctx.strokeStyle='rgba(181,123,255,.4)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,DV.fR*A,0,7);ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0}
 }else if(m==='field'){
  const ramp=Math.max(0,Math.min(1,dv.mt/0.5,(DV.fDur-dv.mt)/0.6)),F=DV.fR*A;
  let g=ctx.createRadialGradient(x,y,e.r,x,y,F);g.addColorStop(0,'rgba(90,25,160,'+0.46*ramp+')');g.addColorStop(0.7,'rgba(60,15,120,'+0.14*ramp+')');g.addColorStop(1,'rgba(60,15,120,'+0.05*ramp+')');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,F,0,7);ctx.fill();
  g=ctx.createRadialGradient(x,y,F*0.9,x,y,F*1.08);g.addColorStop(0,'rgba(181,123,255,0)');g.addColorStop(0.55,'rgba(200,160,255,'+0.55*ramp+')');g.addColorStop(1,'rgba(181,123,255,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,F*1.08,0,7);ctx.fill(); // borde luminoso del campo
  const arms=3,sw=t*1.4; // brazos espirales que giran y se cierran hacia el jefe
  ctx.lineCap='round';
  for(let k=0;k<arms;k++){ctx.strokeStyle='rgba(205,170,255,'+0.34*ramp+')';ctx.lineWidth=2.5;ctx.beginPath();
   for(let i=0;i<=22;i++){const f=i/22,rr=F*(1-f*0.88),a=sw+k*6.283/arms+f*3.4;const px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;if(i)ctx.lineTo(px,py);else ctx.moveTo(px,py)}ctx.stroke()}
  ctx.lineCap='butt';
  for(let i=0;i<4;i++){const f=(t*0.55+i/4)%1; // anillos que se cierran hacia el jefe
   ctx.strokeStyle='rgba(200,160,255,'+0.5*Math.sin(f*Math.PI)*ramp+')';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,e.r+(F-e.r)*(1-f),0,7);ctx.stroke()}
  if(Q.fx){const N=Math.round(16*Q.p);ctx.fillStyle='rgba(235,215,255,'+0.7*ramp+')'; // polvo que cae hacia el agujero
   for(let i=0;i<N;i++){const f=(t*0.5+i/N*1.7)%1,rr=e.r+(F-e.r)*(1-f*f),a=i*2.399+f*2.2;ctx.fillRect(x+Math.cos(a)*rr-1.2,y+Math.sin(a)*rr-1.2,2.4,2.4)}}
 }
}
function drawDevBody(e){
 const b=e.bo,dv=b.dv,m=dv.mode,r=e.r,x=e.x,y=e.y,t=performance.now()/1000,A=bossArea(e),ph=dv.phase,c=DVC(ph),open=m==='open',tilt=-0.35+0.12*Math.sin(t*0.4);
 if(ph<3){ctx.strokeStyle='rgba(181,123,255,.14)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r+DV.gap*A,0,7);ctx.stroke()} // órbita de los satélites
 let g=ctx.createRadialGradient(x,y,r*0.7,x,y,r*2.4);g.addColorStop(0,'rgba('+(ph>=3?'170,60,150':'120,60,200')+','+(open?0.12:0.4)+')');g.addColorStop(1,'rgba(120,60,200,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*2.4,0,7);ctx.fill();
 if(m==='abs'){const k=0.5+0.5*Math.sin(t*9),R=r*DV.aR;ctx.strokeStyle='rgba(220,190,255,'+(0.35+0.4*k)+')';ctx.lineWidth=3;ctx.setLineDash([10,8]);ctx.lineDashOffset=-t*40;ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0; // zona de absorción
  g=ctx.createRadialGradient(x,y,r,x,y,R);g.addColorStop(0,'rgba(200,150,255,'+(0.2+0.12*k)+')');g.addColorStop(1,'rgba(200,150,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.fill();
  if(Q.fx){const N=Math.round(14*Q.p);ctx.fillStyle='rgba(240,225,255,.85)';for(let i=0;i<N;i++){const f=(t*1.3+i/N)%1,rr=R*(1-f)+r*f,a=i*2.399+f*1.4;ctx.fillRect(x+Math.cos(a)*rr-1.5,y+Math.sin(a)*rr-1.5,3,3)}}} // la succión se ve entrar
 // disco de acreción: mitad de atrás (detrás del cuerpo)
 const disc=(front)=>{ctx.save();ctx.translate(x,y);ctx.rotate(tilt);const sa=front?0:Math.PI,ea=front?Math.PI:Math.PI*2,al=open?0.45:1;
  for(let i=0;i<4;i++){const rx=r*(1.5-i*0.1),ry=r*(0.46-i*0.045);ctx.strokeStyle='rgba('+(i<2?(ph>=3?'255,150,225':'255,170,110'):c)+','+(0.55-i*0.1)*al+')';ctx.lineWidth=(front?3.4:2.6)-i*0.5;ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,sa,ea);ctx.stroke()}
  if(Q.fx){const N=Math.round(9*Q.p);ctx.fillStyle='rgba(255,235,210,'+0.8*al+')';for(let i=0;i<N;i++){const a=t*(1.1+(i%3)*0.25)+i*6.283/N,ca=((a%6.283)+6.283)%6.283;if((ca<Math.PI)!==front)continue;const k=1.28+(i%3)*0.1;ctx.fillRect(Math.cos(a)*r*k-1.5,Math.sin(a)*r*k*0.32-1.5,3,3)}} // chispas sobre el disco
  ctx.restore()};
 disc(false);
 g=ctx.createRadialGradient(x-r*0.3,y-r*0.35,r*0.1,x,y,r);g.addColorStop(0,'#2a2238');g.addColorStop(0.55,'#0b0814');g.addColorStop(1,'#000');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
 const pr=open?'255,213,74':m==='vent'?'255,122,217':c,pu=0.6+0.4*Math.sin(t*(open?10:3.2)); // anillo de fotones: borde del horizonte con halo
 g=ctx.createRadialGradient(x,y,r*0.96,x,y,r*1.28);g.addColorStop(0,'rgba('+pr+','+0.55*pu+')');g.addColorStop(1,'rgba('+pr+',0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*1.28,0,7);ctx.fill();
 ctx.strokeStyle='rgba('+pr+','+(0.65+0.35*pu)+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();
 ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.clip();ctx.strokeStyle='rgba(230,215,255,.22)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x-r*0.18,y-r*0.2,r*0.78,Math.PI*1.1,Math.PI*1.65);ctx.stroke();ctx.restore(); // reflejo curvado en el horizonte
 disc(true); // mitad de delante (sobre el cuerpo)
 if(Q.fx&&!open){const N=Math.round(10*Q.p),sp=m==='abs'?1.6:m==='field'?1.2:0.7;ctx.fillStyle='rgba('+c+',.7)'; // escombros que caen en espiral hacia el agujero
  for(let i=0;i<N;i++){const f=(t*0.35*sp+i/N)%1,rr=r*(2.5-1.5*f*f),a=i*2.399-f*2.6;ctx.globalAlpha=Math.sin(f*Math.PI)*0.8;ctx.fillRect(x+Math.cos(a)*rr-1.5,y+Math.sin(a)*rr*0.9-1.5,3,3)}ctx.globalAlpha=1}
 if(open&&Q.fx){const N=Math.round(6*Q.p);ctx.fillStyle='rgba(255,213,74,.85)';for(let i=0;i<N;i++){const f=(t*0.9+i/N)%1,a=i*2.399;ctx.globalAlpha=1-f;ctx.fillRect(x+Math.cos(a)*r*(0.9+0.5*f)-1.5,y+Math.sin(a)*r*(0.9+0.5*f)-f*18-1.5,3,3)}ctx.globalAlpha=1} // vulnerable: chispas doradas se escapan
 const n=m==='vent'?dv.left:dv.stored; // proyectiles guardados
 ctx.fillStyle='#e9d5ff';for(let i=0;i<n;i++){const a=t*1.8+i*6.283/DV.aCap,px=x+Math.cos(a)*r*0.62,py=y+Math.sin(a)*r*0.62;ctx.globalAlpha=0.3;ctx.beginPath();ctx.arc(px,py,6,0,7);ctx.fill();ctx.globalAlpha=1;ctx.beginPath();ctx.arc(px,py,3,0,7);ctx.fill()}
 for(const s of dv.sats){ // satélites: esfera con brillo, estela orbital, vínculo con energía y runa que gira
  if(s.hp<=0)continue;
  const a0=Math.atan2(s.y-y,s.x-x),Ro=Math.hypot(s.x-x,s.y-y),pu2=0.5+0.5*Math.sin(t*5+a0*3);
  ctx.strokeStyle='rgba('+c+','+(0.14+0.22*pu2)+')';ctx.lineWidth=2;ctx.setLineDash([6,7]);ctx.lineDashOffset=-t*50;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(s.x,s.y);ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0;
  ctx.strokeStyle='rgba('+c+',.3)';ctx.lineWidth=DV.sr*0.55;ctx.lineCap='round';ctx.beginPath();ctx.arc(x,y,Ro,a0-0.5,a0-0.04);ctx.stroke();ctx.lineCap='butt'; // estela (el giro es positivo: la cola va detrás)
  g=ctx.createRadialGradient(s.x,s.y,DV.sr*0.5,s.x,s.y,DV.sr*2.1);g.addColorStop(0,'rgba('+c+','+(0.35+0.2*pu2)+')');g.addColorStop(1,'rgba('+c+',0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(s.x,s.y,DV.sr*2.1,0,7);ctx.fill();
  g=ctx.createRadialGradient(s.x-DV.sr*0.3,s.y-DV.sr*0.35,DV.sr*0.1,s.x,s.y,DV.sr);g.addColorStop(0,'#4a2f70');g.addColorStop(0.6,'#150c26');g.addColorStop(1,'#07040f');ctx.fillStyle=g;ctx.beginPath();ctx.arc(s.x,s.y,DV.sr,0,7);ctx.fill();
  ctx.strokeStyle='#c9a8ff';ctx.lineWidth=2.5;ctx.stroke();
  ctx.save();ctx.translate(s.x,s.y);ctx.rotate(-t*1.8+a0);ctx.strokeStyle='rgba(225,200,255,.8)';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(DV.sr*0.5,0);ctx.lineTo(-DV.sr*0.3,-DV.sr*0.42);ctx.lineTo(-DV.sr*0.3,DV.sr*0.42);ctx.closePath();ctx.stroke();ctx.restore(); // runa interior
  if(s.hp<DV.shp){ctx.strokeStyle='#ff7ad9';ctx.lineWidth=3;ctx.beginPath();ctx.arc(s.x,s.y,DV.sr+5,-1.5708,-1.5708+6.283*s.hp/DV.shp);ctx.stroke()}
  const hf=1-(performance.now()-s.hitAt)/110;if(hf>0){ctx.fillStyle='rgba(255,255,255,'+0.7*hf+')';ctx.beginPath();ctx.arc(s.x,s.y,DV.sr,0,7);ctx.fill()}
 }
}
