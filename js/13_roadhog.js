// ---- Jefe: ROADHOG (inspirado en el de Overwatch) ----
// Camina lento hacia ti y alterna 3 cosas:
//  · GANCHO: apunta con una línea roja, lanza una cadena; si te atrapa te arrastra hasta él y te revienta con un golpe.
//  · ESCOPETA (ataque básico): ráfaga de perdigones con MUCHA dispersión (más abierta que la de Reaper), a corta distancia.
//  · ESCOPETA EN GUARDIA: la cruza de frente y ABSORBE casi todo el daño que le llega de ese lado; luego escupe una BOLA DE CHATARRA (más grande y dañina cuanto más absorbió).
//  · BOTELLA: si está herido se para a beber y se cura; si lo golpeas fuerte mientras bebe, se le cae la botella (aturdido).
// Todos los números están aquí abajo.
const RH={
 hookCd:6.5,hookAim:0.8,hookRange:600,hookSpd:950,hookBack:1300,hookDmg:6,pullSpd:1150,pullMax:1.3,smashWind:0.45,smashDmg:26,smashR:78, // gancho: enfriamiento, tiempo de aviso, alcance, velocidad ida/vuelta, daño del enganche · arrastre y golpe final
 guardCd:9,guardT:3,guardCut:0.85,guardArc:1.05,guardTurn:1.7,fireWind:0.5,fat0:18,fatK:0.12,fatMax:46,fatSpd:400,fatR0:20,fatR1:34, // chapa: enfriamiento, duración, % de daño absorbido, ángulo frontal protegido (rad), giro · proyectil gordo: daño base, daño extra por cada punto absorbido, tope, velocidad, radio mín./máx.
 drinkCd:15,drinkT:2.6,drinkHeal:0.12,drinkAt:0.7,drinkBreak:0.07,stunT:1.1, // botella: enfriamiento, duración, vida que cura (fracción de la máx.), bebe si le queda menos de esta fracción, daño (fracción de la vida máx.) que la interrumpe, aturdimiento
 shotCd:1.5,shotWind:0.4,shotN:10,shotSpread:1.25,shotSpd:480,shotLife:0.55,shotDmg:3.5,shotRange:300, // escopeta: tiempo entre ráfagas, aviso, perdigones, dispersión TOTAL en rad (Reaper: 0.47), velocidad, vida (alcance ≈ vel×vida), daño por perdigón, distancia a la que dispara
 touch:1.1}; // intervalo entre golpes al tocarte
function roadInit(e){
 const h=e.health,od=h.damage;e.bo.ph='act';
 const R=e.rh={mode:'move',t:0,face:0,hookCd:3,guardCd:7,drinkCd:5,shotCd:1.2,abs:0,flash:0,dmgD:0,hk:null,pt:0,hx:0,hy:0};
 h.damage=v=>{
  const a=Math.atan2(player.y-e.y,player.x-e.x);
  if(R.mode==='guard'&&Math.abs(angDiff(a-R.face))<RH.guardArc){ // la chapa absorbe lo que viene de frente
   R.abs+=v*RH.guardCut;R.flash=0.18;burst(e.x+Math.cos(R.face)*(e.r+22),e.y+Math.sin(R.face)*(e.r+22),'#ffd27a',2);
   return od(v*(1-RH.guardCut))}
  const hp0=h.hp,r=od(v);if(R.mode==='drink')R.dmgD+=hp0-h.hp;return r}
}
function roadHookDone(R,cd){R.hk=null;R.mode='move';R.hookCd=cd}
function roadAI(e,dt,d,ux,uy){
 const t=e.t,R=e.rh,lv=Math.max(0.6,1-0.06*e.bo.lv);let vx=0,vy=0; // lv: cada jefe posterior usa sus habilidades más seguido
 R.t-=dt;R.flash=Math.max(0,R.flash-dt);R.recoil=Math.max(0,(R.recoil||0)-dt);R.hookCd-=dt;R.guardCd-=dt;R.shotCd-=dt;R.drinkCd-=dt;
 const aim=Math.atan2(player.y-e.y,player.x-e.x);
 if(R.mode==='move'){
  R.face+=angDiff(aim-R.face)*Math.min(1,dt*6);
  const q=pathDir(e,ux,uy);vx=q[0]*t.speed;vy=q[1]*t.speed;
  const hurt=e.health.hp<e.health.max*RH.drinkAt;
  if(hurt&&R.drinkCd<=0&&d>170){R.mode='drink';R.t=RH.drinkT;R.dmgD=0;R.healed=0;banner={t:1.2,max:1.2,text:'ROADHOG BEBE… ¡GOLPÉALO!',col:'#9cff9c'}}
  else if(R.hookCd<=0&&d>150&&d<RH.hookRange-40&&e.los){R.mode='hookAim';R.t=RH.hookAim}
  else if(R.shotCd<=0&&d<RH.shotRange&&e.los){R.mode='shoot';R.t=RH.shotWind}
  else if(R.guardCd<=0&&d<720){R.mode='guard';R.t=RH.guardT;R.abs=0;rings.push({x:e.x,y:e.y,t:0,max:0.3,r0:e.r,r1:e.r+40,col:'255,210,120',w:4})}
 }else if(R.mode==='shoot'){ // escopeta: apunta, avisa y suelta la ráfaga
  R.face+=angDiff(aim-R.face)*Math.min(1,dt*8);vx=ux*t.speed*0.3;vy=uy*t.speed*0.3;
  if(R.t<=0){for(let i=0;i<RH.shotN;i++){const a=R.face+((i+Math.random())/RH.shotN-0.5)*RH.shotSpread,sp=RH.shotSpd*(0.85+Math.random()*0.3);
    ebullets.push({x:e.x+Math.cos(R.face)*(e.r+24),y:e.y+Math.sin(R.face)*(e.r+24),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:RH.shotLife*(0.8+Math.random()*0.4),dmg:RH.shotDmg,r:4,col:'#ffd27a'})}
   shake=Math.max(shake,4);burst(e.x+Math.cos(R.face)*(e.r+26),e.y+Math.sin(R.face)*(e.r+26),'#ffd27a',5);sfxRoadShot();R.recoil=0.15;R.mode='move';R.shotCd=RH.shotCd}
 }else if(R.mode==='hookAim'){
  if(R.t>0.18)R.face+=angDiff(aim-R.face)*Math.min(1,dt*10); // sigue al jugador y en el último instante fija la dirección
  if(R.t<=0){R.mode='hookOut';R.hk={len:0,ang:R.face};sfxRoadHook()}
 }else if(R.mode==='hookOut'){
  const k=R.hk;k.len+=RH.hookSpd*dt;const tx=e.x+Math.cos(k.ang)*k.len,ty=e.y+Math.sin(k.ang)*k.len;
  if(solidAt(tx,ty)||k.len>=RH.hookRange){R.mode='hookBack'}
  else if(player.health.alive&&!rpGhost()&&!mzAir()&&Math.hypot(tx-player.x,ty-player.y)<player.r+14){ // ¡enganchado!
   hurtPlayer(RH.hookDmg);R.mode='pull';R.pt=0;shake=Math.max(shake,6);burst(tx,ty,'#cfd3da',6);rings.push({x:player.x,y:player.y,t:0,max:0.3,r0:player.r,r1:player.r+40,col:'255,90,90',w:4})}
 }else if(R.mode==='hookBack'){
  R.hk.len-=RH.hookBack*dt;if(R.hk.len<=0)roadHookDone(R,RH.hookCd*lv)
 }else if(R.mode==='pull'){
  R.pt+=dt;const dd=Math.hypot(player.x-e.x,player.y-e.y)||1,stop=e.r+player.r+6;
  if(!player.health.alive){roadHookDone(R,RH.hookCd*lv)}
  else if(dd<=stop||R.pt>RH.pullMax){R.mode='smash';R.t=RH.smashWind;R.hk=null}
  else{const st=Math.min(RH.pullSpd*dt,dd-stop),nx=player.x-(player.x-e.x)/dd*st,ny=player.y-(player.y-e.y)/dd*st;if(!solidAt(nx,ny)){player.x=nx;player.y=ny;pushOut(player)}else R.pt=RH.pullMax;
   R.face=Math.atan2(player.y-e.y,player.x-e.x);R.hk={len:dd,ang:R.face,pulled:true}}
 }else if(R.mode==='smash'){
  R.face=Math.atan2(player.y-e.y,player.x-e.x);
  if(R.t<=0){
   rings.push({x:e.x,y:e.y,t:0,max:0.35,r0:e.r,r1:e.r+RH.smashR,col:'255,160,60',w:8});shake=Math.max(shake,12);burst(e.x,e.y,'#ffb347',10);
   if(Math.hypot(player.x-e.x,player.y-e.y)<e.r+RH.smashR*0.5+player.r+10)hurtPlayer(RH.smashDmg);
   roadHookDone(R,RH.hookCd*lv)}
 }else if(R.mode==='guard'){
  R.face+=angDiff(aim-R.face)*Math.min(1,dt*RH.guardTurn); // gira despacio: rodéalo para pegarle por detrás
  vx=ux*t.speed*0.5;vy=uy*t.speed*0.5;
  if(R.t<=0){R.mode='fire';R.t=RH.fireWind;R.face=aim}
 }else if(R.mode==='fire'){
  if(R.t<=0){
   const f=Math.min(1,R.abs*RH.fatK/(RH.fatMax-RH.fat0)),dmg=Math.min(RH.fatMax,RH.fat0+R.abs*RH.fatK),rad=RH.fatR0+(RH.fatR1-RH.fatR0)*f;
   ebullets.push({x:e.x+Math.cos(R.face)*(e.r+10),y:e.y+Math.sin(R.face)*(e.r+10),vx:Math.cos(R.face)*RH.fatSpd,vy:Math.sin(R.face)*RH.fatSpd,life:3.2,dmg,r:rad,col:'#ff9a2e',fat:true,sd:Math.random()*100});
   shake=Math.max(shake,7);burst(e.x+Math.cos(R.face)*e.r,e.y+Math.sin(R.face)*e.r,'#ffd27a',8);sfxRoadFire();
   R.abs=0;R.mode='move';R.guardCd=RH.guardCd*lv}
 }else if(R.mode==='drink'){
  const dtk=Math.min(dt,R.t+dt);e.health.heal(e.health.max*RH.drinkHeal*dtk/RH.drinkT);R.healed=(R.healed||0)+dtk;
  if(Math.random()<dt*14)parts.push({x:e.x+(Math.random()-0.5)*e.r,y:e.y-e.r*0.3,vx:(Math.random()-0.5)*30,vy:-50-Math.random()*40,t:0.6,max:0.6,color:'#8dff8d',s:3});
  if(R.dmgD>e.health.max*RH.drinkBreak){ // ¡le pegaron fuerte! se le cae la botella
   R.mode='stun';R.t=RH.stunT;R.drinkCd=RH.drinkCd;R.bottleDrop=0.6;shake=Math.max(shake,6);rings.push({x:e.x,y:e.y,t:0,max:0.35,r0:e.r,r1:e.r+60,col:'255,255,255',w:5});banner={t:1.1,max:1.1,text:'¡BOTELLA ROTA!',col:'#ffe58a'}}
  else if(R.t<=0){R.mode='move';R.drinkCd=RH.drinkCd}
 }else if(R.mode==='stun'){
  R.bottleDrop=Math.max(0,(R.bottleDrop||0)-dt);if(R.t<=0)R.mode='move'}
 if(d<e.r+player.r&&e.atk<=0&&R.mode!=='drink'&&R.mode!=='stun'&&R.mode!=='pull'){e.atk=RH.touch;hurtPlayer(t.dmg,e)}
 return[vx,vy]}
// ---- sonidos ----
function sfxRoadHook(){if(!sfxOk('rdhook',200))return;sfxHiss('highpass',2400,5200,0.25,0.18,1.2);sfxTone(520,200,0.18,0.1,'square')}
function sfxRoadShot(){if(!sfxOk('rdshot',120))return;sfxHiss('lowpass',3200,500,0.22,0.32,1);sfxTone(130,50,0.2,0.2,'sawtooth')}
function sfxRoadFire(){if(!sfxOk('rdfire',200))return;sfxHiss('lowpass',2400,300,0.5,0.3,0.8);sfxTone(160,45,0.4,0.25,'sawtooth')}
// ---- dibujo ----
function roadChain(e,R){
 const k=R.hk;if(!k)return;
 const ex=e.x+Math.cos(k.ang)*k.len,ey=e.y+Math.sin(k.ang)*k.len;
 ctx.save();ctx.lineCap='round';
 ctx.strokeStyle='#6b7078';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(ex,ey);ctx.stroke();
 ctx.strokeStyle='#c8ccd4';ctx.lineWidth=3;ctx.setLineDash([9,7]);ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(ex,ey);ctx.stroke();ctx.setLineDash([]);
 if(!k.pulled){ // garfio
  ctx.translate(ex,ey);ctx.rotate(k.ang);ctx.strokeStyle='#e4e7ee';ctx.lineWidth=5;
  ctx.beginPath();ctx.arc(2,0,12,-1.9,1.9);ctx.stroke();
  ctx.fillStyle='#e4e7ee';ctx.beginPath();ctx.arc(0,0,5,0,7);ctx.fill()}
 ctx.restore()}
function drawRoadTele(e){
 const R=e.rh;if(!R)return;
 if(R.mode==='hookAim'){const p=1-Math.max(0,R.t)/RH.hookAim,ex=e.x+Math.cos(R.face)*RH.hookRange,ey=e.y+Math.sin(R.face)*RH.hookRange;
  ctx.save();ctx.strokeStyle='rgba(255,70,70,'+(0.25+0.5*p)+')';ctx.lineWidth=3+4*p;ctx.setLineDash([14,10]);ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(ex,ey);ctx.stroke();ctx.restore()}
 if(R.mode==='smash'){const p=1-Math.max(0,R.t)/RH.smashWind;ctx.save();ctx.strokeStyle='rgba(255,150,50,.9)';ctx.fillStyle='rgba(255,120,40,'+(0.1+0.2*p)+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,e.r+RH.smashR*0.5*p+10,0,7);ctx.fill();ctx.stroke();ctx.restore()}
 if(R.mode==='shoot'){const p=1-Math.max(0,R.t)/RH.shotWind,L=RH.shotSpd*RH.shotLife,h=RH.shotSpread/2;ctx.save();ctx.fillStyle='rgba(255,170,60,'+(0.06+0.16*p)+')';ctx.strokeStyle='rgba(255,190,90,'+(0.4+0.4*p)+')';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.arc(e.x,e.y,L,R.face-h,R.face+h);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
 if(R.mode==='fire'){ctx.save();ctx.strokeStyle='rgba(255,160,40,.7)';ctx.lineWidth=4;ctx.setLineDash([10,8]);ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.x+Math.cos(R.face)*520,e.y+Math.sin(R.face)*520);ctx.stroke();ctx.restore()}
 roadChain(e,R)}
function roadGun(L,hot,gl){ // escopeta de dos cañones dibujada a lo largo de +x
 ctx.fillStyle='#6b4a2b';ctx.strokeStyle='#2a2118';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(0,-7,L*0.28,14,4);ctx.fill();ctx.stroke(); // culata
 ctx.fillStyle=hot?'#ffd9a0':'#8d939e';for(const s of[-3.6,3.6]){ctx.beginPath();ctx.roundRect(L*0.22,s-3.2,L*0.78,6.4,3);ctx.fill();ctx.stroke()} // cañones
 ctx.shadowBlur=0;ctx.fillStyle='#4a4f58';ctx.fillRect(L*0.5,-9,10,18); // abrazadera
 if(gl>0){ctx.fillStyle='rgba(255,150,40,'+(0.25+0.6*gl)+')';ctx.fillRect(L*0.22,-2,L*0.78*gl,4)}}
function drawRoadBody(e){
 const R=e.rh;if(!R)return;const r=e.r,a=R.face,tm=performance.now()/1000;
 ctx.save();ctx.translate(e.x,e.y);
 // barriga y cinturón
 ctx.fillStyle='#6f7360';ctx.beginPath();ctx.arc(0,0,r*0.78,0,7);ctx.fill();
 ctx.strokeStyle='#3b3226';ctx.lineWidth=6;ctx.beginPath();ctx.arc(0,0,r*0.58,0,7);ctx.stroke();
 ctx.fillStyle='#caa24a';ctx.fillRect(-5,r*0.58-5,10,10);
 // máscara de cerdo (mira hacia donde apunta)
 ctx.rotate(a);
 ctx.fillStyle='#d8d4c4';ctx.beginPath();ctx.arc(r*0.5,0,r*0.42,0,7);ctx.fill();
 ctx.fillStyle='#e9a9a9';ctx.beginPath();ctx.ellipse(r*0.82,0,r*0.15,r*0.2,0,0,7);ctx.fill();
 ctx.fillStyle='#8a4d4d';ctx.beginPath();ctx.arc(r*0.84,-r*0.06,2,0,7);ctx.arc(r*0.84,r*0.06,2,0,7);ctx.fill();
 ctx.fillStyle='#222';ctx.beginPath();ctx.arc(r*0.58,-r*0.2,3.5,0,7);ctx.arc(r*0.58,r*0.2,3.5,0,7);ctx.fill();
 ctx.fillStyle='#b9b5a5';ctx.beginPath();ctx.moveTo(r*0.25,-r*0.35);ctx.lineTo(r*0.1,-r*0.62);ctx.lineTo(r*0.45,-r*0.5);ctx.closePath();ctx.fill();
 ctx.beginPath();ctx.moveTo(r*0.25,r*0.35);ctx.lineTo(r*0.1,r*0.62);ctx.lineTo(r*0.45,r*0.5);ctx.closePath();ctx.fill();
 // escopeta: apuntando al frente cuando dispara; CRUZADA de frente cuando absorbe (el brillo naranja sube con lo absorbido)
 if(R.mode==='guard'||R.mode==='fire'){const hot=R.flash>0||R.mode==='fire',gl=Math.min(1,R.abs*RH.fatK/(RH.fatMax-RH.fat0)),L=r*1.9;
  ctx.save();ctx.translate(r+14,L/2);ctx.rotate(-Math.PI/2);
  if(hot){ctx.shadowColor='#ffb347';ctx.shadowBlur=22}
  roadGun(L,hot,gl);ctx.restore()}
 else if(R.mode!=='drink'&&R.mode!=='stun'&&R.mode!=='pull'&&R.mode!=='smash'&&R.mode!=='hookOut'&&R.mode!=='hookBack'){ctx.save();ctx.translate(r*0.3-(R.recoil||0)*60,r*0.5);roadGun(r*1.3,R.mode==='shoot',R.mode==='shoot'?1:0);ctx.restore()}
 // botella
 if(R.mode==='drink'){ctx.rotate(-a);const bx=Math.cos(a)*r*0.7,by=Math.sin(a)*r*0.7;ctx.translate(bx,by);ctx.rotate(a+2.4+Math.sin(tm*8)*0.08);
  ctx.fillStyle='#6bd96b';ctx.strokeStyle='#e8ffe8';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-6,-4,22,12,4);ctx.fill();ctx.stroke();ctx.fillStyle='#6bd96b';ctx.fillRect(14,-2,9,8);ctx.fillStyle='#7a5a3a';ctx.fillRect(22,-1.5,4,7)}
 if(R.mode==='stun'&&R.bottleDrop>0){ctx.rotate(-a);ctx.fillStyle='rgba(107,217,107,'+(R.bottleDrop/0.6)+')';ctx.beginPath();ctx.roundRect(r*0.6,r*0.5+(0.6-R.bottleDrop)*60,22,12,4);ctx.fill()}
 ctx.restore();
 if(R.mode==='stun'){ctx.fillStyle='#ffe58a';ctx.font='bold 18px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('✦ ✦ ✦',e.x,e.y-r-16+Math.sin(tm*10)*2)}}
function drawRoadBar(e){
 const R=e.rh,x=W/2-210,y=54,w=420,h=14,f=Math.max(0,e.health.hp/e.health.max),m=R.mode;
 const txt=m==='guard'?'ESCOPETA CRUZADA: ¡ATÁCALO POR DETRÁS!':m==='fire'?'¡BOLA GORDA!':m==='drink'?'BEBIENDO… ¡GOLPÉALO!':m==='stun'?'¡ATURDIDO!':m==='hookAim'||m==='hookOut'||m==='hookBack'?'¡GANCHO!':m==='pull'||m==='smash'?'¡TE TIENE!':'';
 fancyBossName('ROADHOG'+(txt?'  ·  '+txt:''),m==='guard'?'#ffd27a':m==='drink'?'#9cff9c':'#f0d9a0',y-9);
 fancyBar({x,y,w,h:h+4,f,c0:m==='drink'?'#7be08d':'#f0bd5a',c1:m==='drink'?'#2f8a42':'#a8721c',edge:m==='drink'?'#7be08d':'#e0b050',ring:m==='guard'?'rgba(255,210,120,.9)':null,txt:Math.ceil(e.health.hp)+' / '+Math.round(e.health.max)})}

// Bola de chatarra (el proyectil gordo): masa irregular de metal con chapas dobladas y pinchos que sobresalen, remaches, óxido y una grieta al rojo vivo.
// Gira mientras vuela y deja una estela de calor. Cada bola es distinta (b.sd). El radio de golpe sigue siendo b.r; los pinchos solo sobresalen un poco.
function drawScrapBall(b){
 const t=performance.now()/1000,r=b.r,sd=b.sd||0,h=i=>{const x=Math.sin(sd*12.9898+i*78.233)*43758.5453;return x-Math.floor(x)};
 const sp=Math.hypot(b.vx,b.vy)||1,ux=b.vx/sp,uy=b.vy/sp;
 ctx.save();ctx.translate(b.x,b.y);
 // estela de calor detrás (3 destellos que se encogen)
 for(let k=0;k<3;k++){const d=r*(1.05+k*0.75),rr=r*(0.62-k*0.15);ctx.fillStyle='rgba(255,140,40,'+(0.26-k*0.07)+')';ctx.beginPath();ctx.arc(-ux*d,-uy*d,rr,0,7);ctx.fill()}
 // resplandor naranja (sale caliente del cañón)
 const gl=ctx.createRadialGradient(0,0,r*0.5,0,0,r*1.7);gl.addColorStop(0,'rgba(255,150,40,.34)');gl.addColorStop(1,'rgba(255,150,40,0)');ctx.fillStyle=gl;ctx.beginPath();ctx.arc(0,0,r*1.7,0,7);ctx.fill();
 ctx.rotate(sd+t*(5+h(40)*4)*(h(41)<0.5?-1:1)); // gira
 // chapas dobladas y pinchos
 const cols=['#6d7365','#8b8f77','#565b4f','#9a5a2e'];
 for(let i=0;i<8;i++){const a=i*0.7854+h(i)*0.5,len=r*(1.08+h(i+8)*0.22),w=r*(0.2+h(i+16)*0.16),ca=Math.cos(a),sa=Math.sin(a);
  ctx.fillStyle=cols[i%4];ctx.strokeStyle='#23261f';ctx.lineWidth=1.3;ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(ca*r*0.55-sa*w,sa*r*0.55+ca*w);ctx.lineTo(ca*len+sa*w*0.25,sa*len-ca*w*0.25);ctx.lineTo(ca*r*0.55+sa*w,sa*r*0.55-ca*w);ctx.closePath();ctx.fill();ctx.stroke()}
 // cuerpo: masa irregular de metal
 const N=10,pts=[];for(let i=0;i<N;i++){const a=i/N*6.2832,rr=r*(0.84+h(i+24)*0.14);pts.push([Math.cos(a)*rr,Math.sin(a)*rr])}
 ctx.beginPath();for(let i=0;i<N;i++){const p=pts[i],q=pts[(i+1)%N],mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;if(i===0)ctx.moveTo(mx,my);else ctx.quadraticCurveTo(p[0],p[1],mx,my)}
 {const p=pts[0],q=pts[1];ctx.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2)}ctx.closePath();
 const g=ctx.createRadialGradient(-r*0.3,-r*0.35,r*0.1,0,0,r);g.addColorStop(0,'#b4b9a5');g.addColorStop(0.55,'#7d836f');g.addColorStop(1,'#42463c');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#1d201a';ctx.lineWidth=2;ctx.stroke();
 // óxido y placas
 ctx.fillStyle='rgba(168,86,40,.55)';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc((h(i+30)-0.5)*r*1.0,(h(i+33)-0.5)*r*1.0,r*(0.16+h(i+36)*0.12),0,7);ctx.fill()}
 ctx.strokeStyle='rgba(235,240,220,.45)';ctx.lineWidth=1.6;for(let i=0;i<2;i++){const a=h(i+44)*6.28;ctx.beginPath();ctx.arc(0,0,r*(0.45+i*0.25),a,a+1.0);ctx.stroke()}
 // remaches
 ctx.fillStyle='#d3d7c6';for(let i=0;i<4;i++){const a=h(i+48)*6.28,d=r*(0.3+h(i+52)*0.35);ctx.beginPath();ctx.arc(Math.cos(a)*d,Math.sin(a)*d,Math.max(1.4,r*0.07),0,7);ctx.fill()}
 // grieta al rojo vivo
 ctx.strokeStyle='rgba(255,120,30,'+(0.7+0.3*Math.sin(t*14+sd))+')';ctx.lineWidth=Math.max(1.6,r*0.09);ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(-r*0.5,r*0.1);ctx.lineTo(-r*0.1,-r*0.12);ctx.lineTo(r*0.18,r*0.14);ctx.lineTo(r*0.5,-r*0.1);ctx.stroke();
 ctx.restore();
}
