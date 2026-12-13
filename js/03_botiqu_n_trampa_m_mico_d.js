// ---- BOTIQUÍN TRAMPA / MÍMICO (desde la oleada 9, solo Supervivencia) ----
// Al empezar cada oleada (≥9) hay probabilidad de que UNO de los botiquines sea un Mímico (nunca más de uno marcado). Se ve igual, con pistas sutiles: pulsa algo más rápido, parpadea de vez en cuando
// (la cruz se oscurece un instante) y, cuando te acercas, tiembla y su brillo se vuelve rojizo. Si te acercas a ~80 px se abre (0,5 s de aviso), salta sobre ti y muerde. Al matarlo, el botiquín queda libre y es de verdad.
const MIM={trig:44,open:0.5,wind:0.4,lunge:0.24,rec:0.7,near:190};
function mimicRoll(n){if(mode!=='survival'||n<9)return;if(medkits.some(m=>m.mimic&&!m.hid))return;
 if(Math.random()>Math.min(0.6,0.3+0.05*(n-9)))return;
 const c=medkits.filter(m=>!m.hid&&!m.mimic&&m.cd<=0);if(c.length)c[Math.floor(Math.random()*c.length)].mimic=true}
function mimicWatch(m){if(!player.health.alive||over||wModT>0)return;
 if(Math.hypot(m.x-player.x,m.y-player.y)<MK_R+player.r+MIM.trig)mimicSpring(m)}
function mimicSpring(m){const b=ENEMIES.mimic,n=wave,t=Object.assign({},b,{speed:b.speed*Math.min(1.35,1+(n-1)*0.025),dmg:Math.round(b.dmg*(1+(n-1)*0.05))});m.hid=true;
 const e=initEnemy({k:'mimic',t,x:m.x,y:m.y,r:t.r,color:t.color,health:mkHealth(Math.max(1,Math.round(t.hp*(1+(n-1)*0.12)))),atk:0.6,wander:Math.random()*6.283,wt:0,los:true,losT:0,sx:m.x,sy:m.y,sT:0.5,nudge:0,ndir:1,strafe:Math.random()<0.5?1:-1});
 e.mm.mk=m;e.face=Math.atan2(player.y-m.y,player.x-m.x);enemies.push(e);
 rings.push({x:m.x,y:m.y,t:0,max:0.45,r0:10,r1:80,col:'255,70,70',w:5});burst(m.x,m.y,'#ff5a5a',10);burst(m.x,m.y,'#ffffff',4);shake=Math.max(shake,6);sfxMimic();
 if(dmgNums.length<55)dmgNums.push({x:m.x,y:m.y-34,n:'¡ERA UNA TRAMPA!',t:1.2,color:'#ff7a7a',sz:22})}
function mimicDie(q){const m=q.mm&&q.mm.mk;if(!m)return;m.hid=false;m.mimic=false;m.cd=0; // el botiquín de verdad queda libre
 rings.push({x:m.x,y:m.y,t:0,max:0.5,r0:10,r1:70,col:'109,255,156',w:5});burst(m.x,m.y,'#6dff9c',10)}
function mimicReset(){for(const m of medkits)if(m.hid){m.hid=false;m.mimic=false}medkits=medkits.filter(m=>!m.tmp)}
function testMimicKit(x,y){let px=x,py=y,ok=freeSpot(px,py,MK_R+6);for(let n=0;n<8&&!ok;n++){const a=n*0.785;px=x+Math.cos(a)*60;py=y+Math.sin(a)*60;ok=freeSpot(px,py,MK_R+6)}
 if(!ok)return;if(medkits.filter(m=>m.tmp).length>=3){const i=medkits.findIndex(m=>m.tmp&&!m.hid);if(i>=0)medkits.splice(i,1)}
 medkits.push({x:px,y:py,cd:0,ph:Math.random()*6.283,mimic:true,tmp:true})}
function mimicAI(e,dt,d,ux,uy){const t=e.t,m=e.mm;m.t+=dt;let vx=0,vy=0,contact=e.r+player.r;
 if(m.ph==='open'){e.face=Math.atan2(uy,ux);if(m.t>=MIM.open){m.ph='idle';m.t=0;e.atk=0.3}return[0,0]} // se abre: aviso
 if(m.ph==='idle'){e.face=Math.atan2(uy,ux);
  if(d>contact+4){const q=pathDir(e,ux,uy);vx=q[0]*t.speed;vy=q[1]*t.speed}
  if(e.atk<=0&&tacCanHit()){if(d<=contact+4){e.atk=0.9;tacHit();hurtPlayer(t.dmg,e)}else if(d<190&&e.los){tacHit(TAC.gapHeavy);m.ph='wind';m.t=0;m.ang=Math.atan2(uy,ux)}}}
 else if(m.ph==='wind'){vx=-Math.cos(m.ang)*t.speed*0.25;vy=-Math.sin(m.ang)*t.speed*0.25;if(m.t<MIM.wind*0.7)m.ang=Math.atan2(uy,ux);if(m.t>=MIM.wind){m.ph='lunge';m.t=0;m.hit=false}} // se echa atrás y apunta
 else if(m.ph==='lunge'){vx=Math.cos(m.ang)*t.speed*3.6;vy=Math.sin(m.ang)*t.speed*3.6;
  if(!m.hit&&player.health.alive&&d<contact+4){m.hit=true;hurtPlayer(Math.round(t.dmg*1.3),e)}
  if(m.t>=MIM.lunge){m.ph='rec';m.t=0}}
 else if(m.t>=MIM.rec){m.ph='idle';m.t=0;e.atk=1.2}
 return[vx,vy]}
function drawMimicBody(e){const m=e.mm,tm=performance.now()/1000,x=e.x,y=e.y,sc=1+0.25*(m.ph==='open'?Math.min(1,m.t/MIM.open):1),S=MK_R*sc;
 const lid=m.ph==='open'?Math.min(1,m.t/MIM.open):m.ph==='wind'?1:m.ph==='lunge'?0.85:m.ph==='rec'?0.25:0.45+0.3*Math.abs(Math.sin(tm*9+e.wander)),gap=S*0.9*lid,ly=y-S*0.8-gap,tw=S*2-6;
 const hf=e.health&&e.health.hitAt?1-(performance.now()-e.health.hitAt)/110:0;
 ctx.save();ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.ellipse(x+1,y+S*0.85,S*0.95,S*0.36,0,0,7);ctx.fill();
 if(m.ph==='wind'){const k=Math.min(1,m.t/MIM.wind);ctx.strokeStyle='rgba(255,70,70,'+(0.25+0.45*k)+')';ctx.lineWidth=2+3*k;ctx.setLineDash([8,8]);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(m.ang)*200,y+Math.sin(m.ang)*200);ctx.stroke();ctx.setLineDash([])} // aviso del salto
 ctx.fillStyle='#f4f6fa';ctx.strokeStyle='#8b94a8';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x-S,y-S*0.1,S*2,S*0.9,[0,0,5,5]);ctx.fill();ctx.stroke(); // base
 if(gap>1){ctx.fillStyle='#4a0b17';ctx.fillRect(x-S+2,y-S*0.1-gap,S*2-4,gap+1);ctx.fillStyle='#fff'; // boca y dientes
  for(let i=0;i<5;i++){const tx=x-S+3+i*tw/5;ctx.beginPath();ctx.moveTo(tx,y-S*0.1);ctx.lineTo(tx+tw/10,y-S*0.1-Math.min(gap,S*0.55));ctx.lineTo(tx+tw/5,y-S*0.1);ctx.fill();ctx.beginPath();ctx.moveTo(tx,ly+S*0.7);ctx.lineTo(tx+tw/10,ly+S*0.7+Math.min(gap,S*0.55));ctx.lineTo(tx+tw/5,ly+S*0.7);ctx.fill()}}
 ctx.fillStyle='#f4f6fa';ctx.beginPath();ctx.roundRect(x-S,ly,S*2,S*0.7,[5,5,0,0]);ctx.fill();ctx.stroke(); // tapa
 ctx.fillStyle='#e8213a';ctx.fillRect(x-S*0.18,ly+S*0.08,S*0.36,S*0.54);ctx.fillRect(x-S*0.4,ly+S*0.26,S*0.8,S*0.18);
 if(gap>1){ctx.fillStyle='#ffd23a';for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(x+s*S*0.55,ly+S*0.14);ctx.lineTo(x+s*S*0.88,ly+S*0.22);ctx.lineTo(x+s*S*0.55,ly+S*0.34);ctx.fill()}} // ojos furiosos
 if(hf>0){ctx.fillStyle='rgba(255,255,255,'+0.7*hf+')';ctx.fillRect(x-S,ly,S*2,y+S*0.8-ly)}
 ctx.fillStyle='#fff';ctx.strokeStyle='rgba(60,10,20,.85)';ctx.lineWidth=3;ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';const hp=Math.ceil(e.health.hp);ctx.strokeText(hp,x,y+S+10);ctx.fillText(hp,x,y+S+10);
 ctx.restore()}
// =====================================================================================================================
// ---- MONEDAS (v82) ----
// Solo en Supervivencia normal (sin "+" ni en equipo): al empezar cada oleada aparecen 3 monedas en puntos del mapa a los que SÍ se puede llegar caminando (a 240-760 px de ti y separadas entre sí).
// Se recogen caminando sobre ellas (un imán suave las atrae desde ~120 px). Las que no recojas desaparecen cuando empieza la siguiente oleada. El total se guarda en el navegador.
// =====================================================================================================================
// ---- MODO PRUEBAS (oculto): se activa desde Ajustes (ver más abajo «Sección oculta de Ajustes»). Monedas infinitas + tienda completa, sin tocar el progreso real guardado. ----
const DEV_KEY='orbArena.dev.v1',DEV_CODE='5774379',DEV_COINS=999999999;
let devOn=false;try{devOn=localStorage.getItem(DEV_KEY)==='1'}catch(e){}
const COIN_KEY='orbArena.coins.v1';
const COINS={from:3,n:3,r:10,pick:14,magnet:120,pull:520,minD:240,maxD:760,sep:170,clr:24}; // n: monedas por oleada · pick: holgura de recogida · magnet/pull: radio y fuerza del imán · minD/maxD: distancia al aparecer · sep: separación mínima entre ellas · clr: holgura de las casillas (cabe el jugador)
const COIN_CHEST={p:0,v:10,pick:10}; // COFRE DE MONEDAS: 10% de probabilidad por ronda de que aparezca (además de las 3 monedas), vale 10 monedas. Vive en el array coins con chest:true, así hereda imán, flecha, minimapa y limpieza entre rondas.
const SHARK_TOOTH={radius:250,perEnemy:0.05,max:0.35},COIN_MAGNET={radius:500,pull:900,speed:90},DREAM_SHIELD={cooldown:5,orbit:66,gap:48,size:50};let dreamShieldCd=0,dreamShieldFlash=0; // orbit/gap: distancia mínima al centro del jugador (orbit) o al borde de su cuerpo (gap)
function loadCoins(){try{const v=parseInt(localStorage.getItem(COIN_KEY),10);return isFinite(v)&&v>0?v:0}catch(e){return 0}}
function saveCoins(){if(devOn)return;try{localStorage.setItem(COIN_KEY,String(coinBank))}catch(e){}} // en modo pruebas no se guarda: el saldo real queda intacto
const coinTxt=()=>devOn?'∞':String(coinBank);
let coinBank=devOn?DEV_COINS:loadCoins(),coins=[],runCoins=0,coinsRun=false,coinWaveGot=0,coinFlash=-9999; // coinBank: total guardado · runCoins: de esta partida · coinsRun: esta partida da monedas
const coinsOn=()=>mode==='survival'&&!plus&&!team;
function coinReach(){ // casillas alcanzables desde el jugador (BFS con holgura: solo pasa por sitios donde cabe)
 const sx=clamp(Math.floor(player.x/TS),0,MW-1),sy=clamp(Math.floor(player.y/TS),0,MH-1),seen=new Uint8Array(MW*MH),q=[sx+sy*MW],out=[];seen[q[0]]=1;
 const X0=Math.max(0,Math.ceil(AR.x0/TS)),X1=Math.min(MW-1,Math.floor(AR.x1/TS)-1),Y0=Math.max(0,Math.ceil(AR.y0/TS)),Y1=Math.min(MH-1,Math.floor(AR.y1/TS)-1);
 for(let h=0;h<q.length;h++){const i=q[h],x=i%MW,y=(i/MW)|0;out.push(i);
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<X0||nx>X1||ny<Y0||ny>Y1)continue;const k=nx+ny*MW;if(seen[k])continue;seen[k]=1;
   if(freeSpot((nx+0.5)*TS,(ny+0.5)*TS,COINS.clr))q.push(k)}}
 return out}
function coinsWave(n){ // solo hay monedas desde la oleada COINS.from (así no se puede farmear reiniciando en las primeras)
 if(coins.length){for(const c of coins)burst(c.x,c.y,'#ffd54a',3);coins.length=0} // las que quedaron sin recoger se pierden
 coinWaveGot=0;
 if(!coinsOn()||!player||!player.health.alive||n<COINS.from)return;
 const tiles=coinReach(),tx=i=>(i%MW+0.5)*TS,ty=i=>(((i/MW)|0)+0.5)*TS,between=(lo,hi)=>tiles.filter(i=>{const d=Math.hypot(tx(i)-player.x,ty(i)-player.y);return d>=lo&&d<=hi});
 let cand=between(COINS.minD,COINS.maxD);if(cand.length<COINS.n*4)cand=between(120,1600);if(cand.length<COINS.n)cand=tiles;
 const wantChest=Math.random()<COIN_CHEST.p; // sorteo del cofre de esta ronda (ocupa un sitio más, con la misma separación)
 for(let k=0;k<COINS.n+(wantChest?1:0)&&cand.length;k++){
  let got=null,best=-1; // el primer sitio con separación suficiente; si ninguno la cumple, el que quede más lejos de las demás
  for(let t=0;t<60;t++){const i=cand[(Math.random()*cand.length)|0],x=tx(i)+(Math.random()-0.5)*10,y=ty(i)+(Math.random()-0.5)*10;
   if(medkits.some(m=>Math.hypot(m.x-x,m.y-y)<50))continue;
   const md=coins.reduce((a,c)=>Math.min(a,Math.hypot(c.x-x,c.y-y)),1e9);
   if(md>best){best=md;got={x,y}}
   if(md>=COINS.sep)break}
  if(!got){const i=cand[(Math.random()*cand.length)|0];got={x:tx(i),y:ty(i)}}
  const isChest=k>=COINS.n;coins.push({x:got.x,y:got.y,ph:Math.random()*6.283,age:0,chest:isChest});
  rings.push({x:got.x,y:got.y,t:0,max:isChest?0.9:0.6,r0:6,r1:isChest?74:46,col:isChest?'255,194,61':'255,213,74',w:isChest?6:4})}}
function sfxCoin(k){if(!sfxOk('coin',30))return;const f=[1175,1397,1760][Math.min(2,k)];sfxTone(f,f*1.34,0.11,0.07,'triangle');sfxTone(f*2,f*2,0.18,0.03,'sine',0.05)}
function collectChest(c){ // cofre de monedas: suma COIN_CHEST.v de golpe; no cuenta para el «3/3 MONEDAS» de la ronda
 const v=COIN_CHEST.v;runCoins+=v;coinBank+=v;saveCoins();coinFlash=performance.now();
 if(sfxOk('coinchest',60)){sfxTone(520,780,0.16,0.09,'triangle');sfxTone(1175,1760,0.22,0.07,'triangle');sfxTone(2350,2350,0.3,0.03,'sine',0.08)}
 burst(c.x,c.y,'#ffd54a',14);burst(c.x,c.y,'#ffffff',6);burst(c.x,c.y,'#ffc23d',6);
 rings.push({x:c.x,y:c.y,t:0,max:0.5,r0:10,r1:70,col:'255,194,61',w:6});rings.push({x:player.x,y:player.y,t:0,max:0.6,r0:player.r,r1:110,col:'255,230,120',w:5});
 if(dmgNums.length<55)dmgNums.push({x:player.x,y:player.y-34,n:'+'+v,t:1.1,color:'#ffd54a',sz:30});
 if(dmgNums.length<55)dmgNums.push({x:player.x,y:player.y-66,n:'¡COFRE!',t:1.3,color:'#fff3b0',sz:24})}
function collectCoin(c){
 runCoins++;coinBank++;saveCoins();coinFlash=performance.now();sfxCoin(coinWaveGot);coinWaveGot++;
 burst(c.x,c.y,'#ffd54a',7);burst(c.x,c.y,'#ffffff',3);rings.push({x:c.x,y:c.y,t:0,max:0.35,r0:8,r1:44,col:'255,213,74',w:4});
 if(dmgNums.length<55)dmgNums.push({x:player.x,y:player.y-34,n:'+1',t:0.8,color:'#ffd54a',sz:24});
 if(coinWaveGot>=COINS.n){
  if(dmgNums.length<55)dmgNums.push({x:player.x,y:player.y-62,n:'¡'+COINS.n+'/'+COINS.n+' MONEDAS!',t:1.3,color:'#fff3b0',sz:24});
  rings.push({x:player.x,y:player.y,t:0,max:0.5,r0:player.r,r1:90,col:'255,230,120',w:6})}}
function updateCoins(dt){
 if(!coins.length||!player.health.alive)return;
 for(let i=coins.length-1;i>=0;i--){const c=coins[i];c.age+=dt;
  const dx=player.x-c.x,dy=player.y-c.y,d=Math.hypot(dx,dy)||1;
   const relicMagnet=relicOn('magnet'),magnetRange=relicMagnet?COIN_MAGNET.radius:COINS.magnet;
   if(d<magnetRange&&c.age>0.35&&(relicMagnet||clearLine(c.x,c.y,player.x,player.y,4))){const k=1-d/magnetRange,sp=relicMagnet?COIN_MAGNET.speed+COIN_MAGNET.pull*k*k:60+COINS.pull*k*k;c.x+=dx/d*sp*dt;c.y+=dy/d*sp*dt} // el imán de la tienda atrae desde más lejos, incluso tras obstáculos
  if(d<player.r+COINS.pick+(c.chest?COIN_CHEST.pick:0)){coins.splice(i,1);if(c.chest)collectChest(c);else collectCoin(c)}}}
function drawCoins(){
 if(!coins.length)return;const t=performance.now()/1000;
 for(const c of coins){if(!visible(c,50))continue;
  if(c.chest){const pp=Math.min(1,c.age/0.5),k=pp<1?0.2+0.8*easeBack(pp):1,by=c.y+Math.sin(t*2.6+c.ph)*2.5-6; // cofre dorado que late y suelta destellos
   drawChestIcon(c.x,by,50*k,'#ffc23d',0,t);const gl=Math.max(0,Math.sin(t*2.6+c.ph*2));if(gl>0.8)star4(c.x+14,by-12,4+gl*6,(gl-0.8)/0.2);continue}
  const pop=Math.min(1,c.age/0.4),sc=pop<1?0.2+0.8*easeBack(pop):1,R=COINS.r*sc,sw=Math.max(0.18,Math.abs(Math.cos(t*2.6+c.ph))),x=c.x,y=c.y+Math.sin(t*3+c.ph)*2.5-4;
  ctx.fillStyle='rgba(0,0,0,.24)';ctx.beginPath();ctx.ellipse(c.x+1,c.y+9,R*0.85,R*0.32,0,0,7);ctx.fill();
  const g=ctx.createRadialGradient(c.x,c.y,2,c.x,c.y,R*3.2);g.addColorStop(0,'rgba(255,213,74,'+(0.34+0.12*Math.sin(t*4+c.ph))+')');g.addColorStop(1,'rgba(255,213,74,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(c.x,c.y,R*3.2,0,7);ctx.fill(); // brillo
  const gg=ctx.createLinearGradient(x-R*sw,y-R,x+R*sw,y+R);gg.addColorStop(0,'#fff0a8');gg.addColorStop(0.5,'#ffc933');gg.addColorStop(1,'#d98f0a');
  ctx.fillStyle=gg;ctx.beginPath();ctx.ellipse(x,y,R*sw,R,0,0,7);ctx.fill();ctx.strokeStyle='#a86400';ctx.lineWidth=1.8;ctx.stroke(); // la moneda gira
  if(sw>0.35){ctx.strokeStyle='rgba(168,100,0,.55)';ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(x,y,R*sw*0.62,R*0.62,0,0,7);ctx.stroke()}
  const gl=Math.max(0,Math.sin(t*2.2+c.ph*2));if(gl>0.85)star4(x+R*0.45,y-R*0.5,3+gl*5,(gl-0.85)/0.15)}}
function drawCoinHud(){
 if(!coinsOn()||!player.health.alive)return;
 const x=cfg.touch?64:14,y=70,t=performance.now(),f=Math.max(0,1-(t-coinFlash)/500),s=1+0.25*f;
 ctx.save();ctx.fillStyle='rgba(10,12,18,.6)';ctx.beginPath();ctx.roundRect(x-6,y-11,156,22,8);ctx.fill();
 if(f>0){ctx.strokeStyle='rgba(255,213,74,'+f+')';ctx.lineWidth=2;ctx.stroke()}
 ctx.fillStyle='#ffc933';ctx.beginPath();ctx.arc(x+6,y,6.5*s,0,7);ctx.fill();ctx.strokeStyle='#a86400';ctx.lineWidth=1.5;ctx.stroke();
 ctx.strokeStyle='rgba(168,100,0,.6)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x+6,y,3.6*s,0,7);ctx.stroke();
 ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='bold 12px system-ui';ctx.fillStyle='#ffd54a';ctx.fillText('×'+runCoins,x+18,y+1);
 ctx.textAlign='right';ctx.font='11px system-ui';ctx.fillStyle='#9aa3b2';ctx.fillText('total '+coinTxt(),x+144,y+1);
 for(const c of coins){const sx=c.x-cam.x,sy=c.y-cam.y;if(sx>-8&&sx<W+8&&sy>-8&&sy<H+8)continue; // flecha hacia cada moneda que no se ve
  const a=Math.atan2(sy-H/2,sx-W/2),ca=Math.cos(a),sa=Math.sin(a),k=Math.min((W/2-26)/Math.max(0.001,Math.abs(ca)),(H/2-58)/Math.max(0.001,Math.abs(sa))),ax=W/2+ca*k,ay=H/2+sa*k;
  if(ax>W-175&&ay<150)continue; // ahí está el minimapa
  ctx.save();ctx.translate(ax,ay);ctx.rotate(a);ctx.globalAlpha=0.55+0.3*Math.sin(t/200);ctx.fillStyle='#ffd54a';ctx.strokeStyle='rgba(60,35,0,.8)';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-7,-8);ctx.lineTo(-3,0);ctx.lineTo(-7,8);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore()}
 ctx.restore();ctx.textBaseline='alphabetic'}
// ---- Jefe: LA MATRIARCA. Casi no se mueve. INVOCA una tanda de crías y mientras quede alguna viva su escudo la hace INVULNERABLE; al matar la última queda VULNERABLE unos segundos (y grita una ráfaga de proyectiles); luego invoca otra tanda, más grande. Las crías persiguen con los roles de Pac-Man. ----
const MT={cast:1.4,cast2:1.0,n0:4,nStep:2,nMax:11,reinf:9,reinfN:2,aliveMax:12,open0:6.5,openStep:0.5,openMin:3.5,flee:260}; // aviso de invocación (1ª/siguientes), crías: 1ª tanda, aumento por tanda, máximo · refuerzos (cada s, cuántas, tope de vivas) · ventana vulnerable: base, reducción por tanda, mínimo · distancia a la que se aleja de ti
function matriInit(e){const h=e.health,od=h.damage;e.shd=true;e.shF=0;e.bo.ph='act';e.bo.mx={mode:'cast',t:MT.cast,n:0,rf:0,age:0};h.damage=v=>{if(e.shd){e.shF=0.2;return 0}return od(v)}}
function matriKids(){let n=0;for(const o of enemies)if(o.t.brood&&o.health.alive&&!o.vn)n++;return n}
function matriSpawn(e,n){const b=ENEMIES.brood,t=Object.assign({},b,{speed:b.speed*Math.min(1.35,1+(wave-1)*0.025),dmg:Math.round(b.dmg*(1+(wave-1)*0.05))});
 for(let i=0,k=0;i<n&&k<n*4;k++){if(enemies.length>=MAX_ENEMIES+12)break;const a=Math.random()*6.283,dd=e.r+16+Math.random()*34,x=clamp(e.x+Math.cos(a)*dd,t.r,WW-t.r),y=clamp(e.y+Math.sin(a)*dd,t.r,WH-t.r);if(!freeSpot(x,y,t.r))continue;i++;
  enemies.push(initEnemy({k:'brood',t,x,y,r:t.r,color:t.color,health:mkHealth(Math.round(t.hp*(1+(wave-1)*0.12))),atk:0.6,wander:0,wt:0,los:false,losT:0,sx:x,sy:y,sT:0.5,nudge:0,ndir:1,strafe:Math.random()<0.5?1:-1}));burst(x,y,'#ffb0dc',3)}
 rings.push({x:e.x,y:e.y,t:0,max:0.5,r0:e.r,r1:e.r+120,col:'255,140,200',w:5});shake=Math.max(shake,6)}
function matriAI(e,dt,d,ux,uy){const t=e.t,m=e.bo.mx;m.t-=dt;e.shF=Math.max(0,e.shF-dt);let vx=0,vy=0;
 if(m.mode==='cast'){e.shd=true;if(m.t<=0){matriSpawn(e,Math.min(MT.nMax,MT.n0+MT.nStep*m.n+e.bo.lv));m.n++;m.mode='brood';m.rf=MT.reinf;m.age=0}}
 else if(m.mode==='brood'){e.shd=true;m.age+=dt;m.rf-=dt;const k=matriKids();
  if(m.rf<=0){m.rf=MT.reinf;if(k<MT.aliveMax)matriSpawn(e,MT.reinfN)}
  if(m.age>0.4&&k===0){m.mode='open';m.t=Math.max(MT.openMin,MT.open0-MT.openStep*m.n);e.shd=false;
   for(let i=0;i<8;i++){const a=i*0.785+Math.random()*0.2;ebullets.push({x:e.x,y:e.y,vx:Math.cos(a)*190,vy:Math.sin(a)*190,life:2.4,dmg:t.dmg,r:6,col:'#ff9ad0',petal:1})}
   rings.push({x:e.x,y:e.y,t:0,max:0.5,r0:e.r,r1:e.r+150,col:'255,229,138',w:6});shake=Math.max(shake,8);banner={t:1.2,max:1.2,text:'¡LA MATRIARCA ESTÁ EXPUESTA!',col:'#ffe58a'}}
  else if(d<MT.flee){vx=-ux*t.speed;vy=-uy*t.speed}}
 else{e.shd=false;if(m.t<=0){m.mode='cast';m.t=MT.cast2;e.shd=true}}
 if(d<e.r+player.r&&e.atk<=0){e.atk=1;hurtPlayer(t.dmg,e)}
 return[vx,vy]}
function drawMatriBody(e){const m=e.bo.mx,r=e.r,tm=performance.now()/1000,sh=e.shd,pul=1+0.04*Math.sin(tm*2.4),fa=Math.atan2(player.y-e.y,player.x-e.x),cast=m.mode==='cast';ctx.save();
 // aura suave (rosa con escudo, dorada al quedar expuesta)
 const ag=ctx.createRadialGradient(e.x,e.y,r*0.6,e.x,e.y,r*1.9);ag.addColorStop(0,sh?'rgba(255,120,190,.28)':'rgba(255,220,120,.30)');ag.addColorStop(1,'rgba(255,120,190,0)');
 ctx.fillStyle=ag;ctx.beginPath();ctx.arc(e.x,e.y,r*1.9,0,7);ctx.fill();
 // tentáculos que ondulan por detrás
 ctx.lineCap='round';ctx.lineJoin='round';
 for(let i=0;i<8;i++){const a0=i*0.7854+Math.sin(tm*0.5)*0.15,w=Math.sin(tm*2.2+i*1.3)*0.35,x0=e.x+Math.cos(a0)*r*0.8,y0=e.y+Math.sin(a0)*r*0.8,x1=e.x+Math.cos(a0+w*0.5)*r*1.3,y1=e.y+Math.sin(a0+w*0.5)*r*1.3,x2=e.x+Math.cos(a0+w)*r*1.62,y2=e.y+Math.sin(a0+w)*r*1.62;
  ctx.strokeStyle='#4a1838';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(x1,y1,x2,y2);ctx.stroke();
  ctx.strokeStyle=sh?'#c0508e':'#8a6a5a';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(x1,y1,x2,y2);ctx.stroke();
  ctx.fillStyle=sh?'#ffb0dc':'#c9b08a';ctx.beginPath();ctx.arc(x2,y2,3.2,0,7);ctx.fill()}
 // huevos / crías en órbita (ahora con brillo y latido)
 for(let i=0;i<7;i++){const a=tm*0.7+i*0.8976,x=e.x+Math.cos(a)*(r+14),y=e.y+Math.sin(a)*(r+14),pu=1+0.15*Math.sin(tm*4+i);
  ctx.fillStyle=sh?'#ffb0dc':'#7a5a6a';ctx.beginPath();ctx.ellipse(x,y,6*pu,8*pu,a,0,7);ctx.fill();
  if(sh){ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.arc(x-Math.cos(a)*1.5,y-Math.sin(a)*1.5,2,0,7);ctx.fill()}}
 // cuerpo: esfera con degradado + membrana
 const bg=ctx.createRadialGradient(e.x-r*0.3,e.y-r*0.35,r*0.1,e.x,e.y,r*pul);
 bg.addColorStop(0,sh?'#ff9fd0':'#f0d9a0');bg.addColorStop(0.55,sh?'#c04a8e':'#a8785a');bg.addColorStop(1,sh?'#5a1a44':'#4e3040');
 ctx.fillStyle=bg;ctx.beginPath();ctx.arc(e.x,e.y,r*pul,0,7);ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,r*pul,0,7);ctx.stroke();
 // venas
 ctx.strokeStyle='rgba(60,10,40,.35)';ctx.lineWidth=2;
 for(let i=0;i<6;i++){const a=i*1.0472+0.3;ctx.beginPath();ctx.moveTo(e.x+Math.cos(a)*r*0.35,e.y+Math.sin(a)*r*0.35);ctx.quadraticCurveTo(e.x+Math.cos(a+0.4)*r*0.6,e.y+Math.sin(a+0.4)*r*0.6,e.x+Math.cos(a+0.15)*r*0.92,e.y+Math.sin(a+0.15)*r*0.92);ctx.stroke()}
 // corona de espinas
 ctx.save();ctx.translate(e.x,e.y);ctx.rotate(fa*0.25-1.5708);
 for(let i=-3;i<=3;i++){const a=i*0.30,h=(i===0?26:i%2?14:20)*(cast?1.25:1),bx=Math.sin(a)*r*0.98,by=-Math.cos(a)*r*0.98,tx=Math.sin(a)*(r+h),ty=-Math.cos(a)*(r+h);
  ctx.fillStyle=sh?'#ffd0ea':'#ffe58a';ctx.strokeStyle='#4a1838';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(bx-6*Math.cos(a),by-6*Math.sin(a));ctx.lineTo(tx,ty);ctx.lineTo(bx+6*Math.cos(a),by+6*Math.sin(a));ctx.closePath();ctx.fill();ctx.stroke()}
 ctx.restore();
 // ojo único que te sigue
 const ex=e.x+Math.cos(fa)*r*0.12,ey=e.y+Math.sin(fa)*r*0.12,er=r*0.42,bl=Math.max(0.12,Math.abs(Math.sin(tm*0.9))>0.985?0.12:1);
 ctx.fillStyle='#fff5fa';ctx.beginPath();ctx.ellipse(ex,ey,er,er*0.7*bl,0,0,7);ctx.fill();ctx.strokeStyle='#4a1838';ctx.lineWidth=3;ctx.stroke();
 ctx.save();ctx.beginPath();ctx.ellipse(ex,ey,er,er*0.7*bl,0,0,7);ctx.clip();
 const px=ex+Math.cos(fa)*er*0.32,py=ey+Math.sin(fa)*er*0.24;
 ctx.fillStyle=sh?'#d02a7e':'#e0a020';ctx.beginPath();ctx.arc(px,py,er*0.5,0,7);ctx.fill();
 ctx.fillStyle='#1a0614';ctx.beginPath();ctx.ellipse(px,py,er*(cast?0.34:0.16),er*0.42,0,0,7);ctx.fill();
 ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.arc(px-er*0.14,py-er*0.16,er*0.09,0,7);ctx.fill();ctx.restore();
 // escudo / ventana vulnerable
 if(sh){ctx.strokeStyle='rgba(255,150,215,'+(e.shF>0?0.95:0.5+0.15*Math.sin(tm*5))+')';ctx.lineWidth=e.shF>0?6:4;ctx.beginPath();ctx.arc(e.x,e.y,r+26,0,7);ctx.stroke();
  ctx.save();ctx.translate(e.x,e.y);ctx.rotate(tm*0.4);ctx.strokeStyle='rgba(255,200,235,.35)';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<=6;i++){const a=i*1.0472;ctx.lineTo(Math.cos(a)*(r+26),Math.sin(a)*(r+26))}ctx.stroke();ctx.restore()}
 else{ctx.strokeStyle='rgba(255,229,138,.9)';ctx.lineWidth=3;ctx.setLineDash([8,6]);ctx.beginPath();ctx.arc(e.x,e.y,r+8,0,7);ctx.stroke();ctx.setLineDash([])}
 if(cast){ctx.strokeStyle='rgba(255,140,200,.8)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,r+30+60*Math.max(0,m.t)/MT.cast,0,7);ctx.stroke()}
 ctx.restore()}
function drawPetal(b){const a=Math.atan2(b.vy,b.vx),r=b.r;ctx.save();ctx.translate(b.x,b.y);ctx.rotate(a);
 ctx.fillStyle='rgba(255,120,190,.28)';ctx.beginPath();ctx.ellipse(-r*1.2,0,r*2.6,r*1.1,0,0,7);ctx.fill();
 ctx.fillStyle='#ff9ad0';ctx.strokeStyle='#fff0f8';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(r*1.9,0);ctx.quadraticCurveTo(0,-r*1.35,-r*1.3,0);ctx.quadraticCurveTo(0,r*1.35,r*1.9,0);ctx.fill();ctx.stroke();
 ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(r*0.2,0,r*0.35,0,7);ctx.fill();ctx.restore()}
function drawMatriBar(e){const m=e.bo.mx,x=W/2-210,y=54,w=420,h=14,f=Math.max(0,e.health.hp/e.health.max),sh=e.shd;
 fancyBossName('LA MATRIARCA  ·  '+(sh?(m.mode==='cast'?'INVOCANDO…':'ESCUDO: '+matriKids()+' CRÍAS'):'¡VULNERABLE '+Math.max(0,Math.ceil(m.t))+'s!'),sh?'#ffb0dc':'#ffe58a',y-9);
 fancyBar({x,y,w,h:h+4,f,c0:sh?'#c4609f':'#ffe27a',c1:sh?'#7a2e5a':'#e0a010',edge:sh?'#ff9fd3':'#ffd54a',ring:sh?'rgba(255,176,220,.9)':null,txt:Math.ceil(e.health.hp)+' / '+Math.round(e.health.max)})}
const SEP_GAP=44; // hueco que intentan dejar entre sí (px, además de sus radios). Súbelo para más dispersión, bájalo para hordas más densas
function sepVec(e,t,w){let sx=(e.spx||0)*1.3,sy=(e.spy||0)*1.3;const l=Math.hypot(sx,sy);if(l>0.85){sx*=0.85/l;sy*=0.85/l}return[sx*t.speed*w,sy*t.speed*w]}
function updateEnemy(e,dt){
 if(!e.health.alive||e.exploded)return;
 if(wModT>0)return; // cuenta atrás de modificador: los enemigos esperan
 if(mode==='defense'&&defenseCore){updateDefenseEnemy(e,dt);return}
 const t=e.t,dx=player.x-e.x,dy=player.y-e.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
 if(t.still)return;
 if(t.devo)devTick(e,dt);
 if(t.dodge){updateDodger(e,dt,d,ux,uy);return}
 let vx=0,vy=0;e.atk-=dt;
 const chasing=player.health.alive&&(d<=AGGRO||wHunt);
 if(chasing){e.losT-=dt;if(e.losT<=0){e.losT=0.15+Math.random()*0.1;e.los=clearLine(e.x,e.y,player.x,player.y,e.r)}}
 if(!chasing){ // patrulla
  if(e.th)e.th.ph='idle';if(e.hl)e.hl.ph='idle';
  e.wt-=dt;if(e.wt<=0){e.wander=Math.random()*6.283;e.wt=1+Math.random()*2}
  vx=Math.cos(e.wander)*t.speed*0.35;vy=Math.sin(e.wander)*t.speed*0.35;
 }else if(t.exploder){const q=exploderAI(e,dt,d,ux,uy);vx=q[0];vy=q[1]
 }else if(t.ranged){ // busca linea de vision, mantiene distancia y dispara
  if(!e.los||d>320){const q=(!e.los&&tacFirePos(e,dt))||pathDir(e,ux,uy);vx=q[0]*t.speed;vy=q[1]*t.speed} // sin ángulo: va a buscar uno (js/29)
  else{if(d<220){vx=-ux*t.speed;vy=-uy*t.speed}
   else{vx=-uy*e.strafe*t.speed*0.7;vy=ux*e.strafe*t.speed*0.7}
   const k=tacKeepSight(e,vx,vy);vx=k[0];vy=k[1]}
  if(e.los&&d<520&&e.atk<=0){e.atk=1.4;const sp=320;ebullets.push({x:e.x,y:e.y,vx:ux*sp,vy:uy*sp,life:2,dmg:t.dmg,r:5,own:e})}
 }else if(t.thrower){const q=throwerAI(e,dt,d,ux,uy);vx=q[0];vy=q[1]
 }else if(t.healer){const q=healerAI(e,dt,d,ux,uy);vx=q[0];vy=q[1]
 }else if(t.phantom){const q=phantomAI(e,dt,d,ux,uy);vx=q[0];vy=q[1]
 }else if(t.mortar){const q=mortarAI(e,dt,d,ux,uy);vx=q[0];vy=q[1]
 }else if(t.echo){const q=echoAI(e,dt,d,ux,uy);vx=q[0];vy=q[1]
 }else if(t.leech){const q=leechAI(e,dt,d,ux,uy);vx=q[0];vy=q[1]
 }else if(t.mimic){const q=mimicAI(e,dt,d,ux,uy);vx=q[0];vy=q[1]
 }else if(t.boss){const q=t.twin?twinAI(e,dt,d,ux,uy):t.road?roadAI(e,dt,d,ux,uy):t.matri?matriAI(e,dt,d,ux,uy):t.devo?devAI(e,dt,d,ux,uy):t.spider?spiderAI(e,dt,d,ux,uy):t.meteo?meteoAI(e,dt,d,ux,uy):t.pugil?pugilAI(e,dt,d,ux,uy):bossAI(e,dt,d,ux,uy);vx=q[0];vy=q[1]
 }else if(t.boxer){const q=boxerAI(e,dt,d,ux,uy);vx=q[0];vy=q[1]
 }else{ // persigue (rodeando obstaculos) y ataca al contacto
  const G=svDecoy(e,d)||botDecoy(e,d),contact=e.r+player.r; // G: Warden de Steve (null si no hay) que atrae a los enemigos cuerpo a cuerpo
  if(G){const gx=G.x-e.x,gy=G.y-e.y,gd=Math.hypot(gx,gy)||1;
   if(gd>e.r+G.r){vx=gx/gd*t.speed;vy=gy/gd*t.speed}
   else{e.sT=0.5;if(e.atk<=0){e.atk=0.8;if(G.bot)botHurt(G,t.dmg);else svGuardHurt(t.dmg,e)}}}
  else{const s=tacMove(e,d); // turno / puesto alrededor del jugador (js/29)
   if(s){vx=s[0]*t.speed;vy=s[1]*t.speed}
   else if(d>contact){const q=ghostDir(e,dt,d,ux,uy,contact);vx=q[0]*t.speed;vy=q[1]*t.speed}
   if(d<=contact&&e.atk<=0&&tacCanHit()){e.atk=0.8;tacHit();hurtPlayer(t.dmg,e)}}
 }
 {const f=tacFlee(e);if(f){vx=f[0]*t.speed*TAC.dodgeSpeed;vy=f[1]*t.speed*TAC.dodgeSpeed}} // se aparta de las explosiones
 // anti-atasco: si casi no avanza, se desliza hacia un lado un momento
 if(chasing&&!(e.bx&&e.bx.ph!=='idle')&&!(e.bo&&e.bo.ph!=='move')&&!(e.th&&e.th.ph==='wind')&&!(e.hl&&e.hl.ph==='wind')&&!(e.lc&&e.lc.at)&&!(e.mm&&e.mm.ph!=='idle')&&!(e.ec&&e.ec.ph==='listen')){
  e.sT-=dt;
  if(e.sT<=0){if(Math.hypot(e.x-e.sx,e.y-e.sy)<t.speed*0.1&&d>e.r+player.r+10&&!(e.tSlot!=null&&!e.tTurn)){e.nudge=0.5+Math.random()*0.4;e.ndir=Math.random()<0.5?1:-1}e.sx=e.x;e.sy=e.y;e.sT=0.5}
  if(e.nudge>0){e.nudge-=dt;vx+=-uy*e.ndir*t.speed*0.8;vy+=ux*e.ndir*t.speed*0.8}
  if(!t.boss&&!(e.xpl&&e.xpl.ph!=='hunt')){const q=sepVec(e,t,Math.min(1,Math.max(0.25,(d-e.r-player.r)/120)));vx+=q[0];vy+=q[1]} // cerca de ti se relaja para poder atacar
 }
 e.x=clamp(e.x+vx*dt,e.r,WW-e.r);e.y=clamp(e.y+vy*dt,e.r,WH-e.r);if(!e.pz)pushOut(e); // intangible: atraviesa paredes
}
// Los personajes cuerpo a cuerpo no reciben daño por contacto (hitbox) con los jefes; sus ataques, proyectiles y habilidades siguen dañando
 const MELEE_CHARS=['blast','itadori','jotaro','cab','maz','maki','barbablanca','bateador','sanji'];
function bossTouchImmune(){return MELEE_CHARS.includes(charId)||(!!player.sv&&player.sv.wp==='sword')||(!!player.ra&&player.ra.ti.t>0)}
function hurtPlayer(n,src,own){ // own: dueño de un proyectil (para la curación del Vampírico)
  // src: enemigo cuerpo a cuerpo que golpea (las balas no lo pasan)
 if(totem.iv>0)return; // Tótem: 3 s de invulnerabilidad tras revivir
 n*=DMG_MUL; // los enemigos (y jefes) reciben el mismo buff de daño: +10% cada 2 oleadas
 if(player.wr&&player.wr.ult.t>0)return; // Visión Absoluta: esquiva todo daño enemigo durante la ulti
 if(player.wr&&player.wr.dash.t>0){achRmDodge();return} // el impulso del Paso Aéreo esquiva daño y proyectiles
 if(player.un&&player.un.iv>0)return;if(player.su&&player.su.ult.ph==='cast')return; // Sukuna: invulnerable mientras dura la animación de FUGA
 if(sjLock())return; // Sanji: invulnerable durante toda la ulti
 if(player.bt&&player.bt.ult.ph==='run')return; // Bateador: invulnerable mientras corre el HOME RUN // Undyne: 3 s de invulnerabilidad al activar su ulti
 if(kiZone())return; // Killua es intocable mientras está en la zona
 if(mzAir())return; // Megamazo en el aire (salto de la ulti): intocable
 if(player.cb){if(player.cb.ult.ph!=='')return;if(player.cb.heal.ph==='on')n*=CHARS[charId].heal.vuln} // Caballerito: inmune al rugir; al concentrar recibe más daño
 if(src&&player.jo&&player.jo.pcd<=0&&player.health.alive&&!tsActive()){srStrike(src);return} // Star Platinum lo detiene: 0 de daño + contraataque
 if(player.wr&&player.wr.shield.t>0&&player.wr.shield.hp>0){
  const s=player.wr.shield,absorbed=Math.min(n,s.hp);s.hp-=absorbed;n-=absorbed;
  rings.push({x:player.x,y:player.y,t:0,max:0.22,r0:player.r+12,r1:player.r+34,col:'145,245,205',w:4});
  burst(player.x,player.y,'#b5ffe0',3);shake=Math.max(shake,2);
  if(s.hp<=0){s.hp=0;s.t=0;burst(player.x,player.y,'#7ce8b2',12);rings.push({x:player.x,y:player.y,t:0,max:0.35,r0:player.r+22,r1:player.r+68,col:'90,230,160',w:6})}
  if(n<=0)return;
 }
  if(n>0&&relicOn('dreamshield')&&dreamShieldCd<=0){
   dreamShieldCd=DREAM_SHIELD.cooldown;dreamShieldFlash=1;
   const sp=dreamShieldPos();
   rings.push({x:player.x,y:player.y,t:0,max:0.3,r0:player.r+8,r1:player.r+48,col:'210,165,255',w:5});
   rings.push({x:sp.x,y:sp.y,t:0,max:0.34,r0:12,r1:DREAM_SHIELD.size*1.25,col:'242,215,255',w:4}); // el golpe revienta contra el escudo
   burst(player.x,player.y,'#f2d7ff',8);burst(sp.x,sp.y,'#e7bdff',12);burst(sp.x,sp.y,'#ffffff',5);shake=Math.max(shake,2);
   if(dmgNums.length<55)dmgNums.push({x:player.x,y:player.y-38,n:'¡BLOQUEADO!',t:0.8,color:'#e7bdff',sz:17});
   return;
  }
 if(UP.n.adapt&&n>0){if(UP.adapt.ready){n*=0.7;UP.adapt.ready=false;rings.push({x:player.x,y:player.y,t:0,max:0.3,r0:player.r+10,r1:player.r+42,col:'124,232,196',w:4})}UP.adapt.t=10}
 const d=player.health.damage(n);
 if(d>0&&(own||src)&&(own||src).elite)eliteVamp(own||src,d); // Vampírico: se cura con el daño que te hace
 if(d>0&&src)upThorns(src); // reliquia Anillo de espinas
 if(d>0){addDmg(player.x,player.y,d,'#ff6b6b');shake=Math.max(shake,Math.min(12,3+d*0.45));if(d>=10)chroma=Math.max(chroma,Math.min(1,0.35+d/40));if(d>=18)hitStop=Math.max(hitStop,0.04);
  if(!player.health.alive&&!totemTry()){over=true;overT=0;hitStop=Math.max(hitStop,0.12);shake=Math.max(shake,16);finishRun()}}
}

// ---- Update ----
function update(rdt){
 const dt=rdt*worldScale(); // dt: tiempo del mundo (se ralentiza en la ulti de Itadori); rdt: tiempo real
 updateFx(rdt);
 if(dreamShieldCd>0){dreamShieldCd=Math.max(0,dreamShieldCd-dt);
  if(dreamShieldCd===0&&player&&player.health.alive&&relicOn('dreamshield')){const sp=dreamShieldPos(); // escudo listo de nuevo: destello
   rings.push({x:sp.x,y:sp.y,t:0,max:0.4,r0:8,r1:DREAM_SHIELD.size*1.05,col:'231,189,255',w:3});burst(sp.x,sp.y,'#f2d7ff',6)}}
 if(dreamShieldFlash>0)dreamShieldFlash=Math.max(0,dreamShieldFlash-rdt*3);
 if(over)overT+=dt;
 if(player.health.alive){
  time+=dt;stats.noHitT+=dt;if(stats.noHitT>stats.noHitBest)stats.noHitBest=stats.noHitT;upTick(dt);diceTick(dt);lbTick(dt);if(stats.comboT>0){stats.comboT-=dt;if(stats.comboT<=0)stats.combo=0}
  let dx=(keys.KeyD?1:0)-(keys.KeyA?1:0),dy=(keys.KeyS?1:0)-(keys.KeyW?1:0);
  const l=Math.hypot(dx,dy);if(l>0){dx/=l;dy/=l}
  if(cfg.touch&&tj.mid>=0){dx=tj.mx;dy=tj.my} // joystick analogico
  if(wMod==='invert'&&wModT<=0){dx=-dx;dy=-dy} // controles invertidos: arriba=abajo, izquierda=derecha (tras la cuenta atrás)
  const ramDashing=player.wr?updateWindRam(dt,dx,dy):false;
  if(!kiZone()&&!cabLock()&&!mzLock()&&!btLock()&&!sjLock()&&!ramDashing){ // en la zona de Killua el movimiento lo lleva el camino de la ulti; Caballerito no se mueve al concentrar ni al rugir
    const sf=1-Math.exp(-((dx||dy)?ACC:DEC)*dt),relicSpeed=(relicOn('hermes')?1.4:1)*diceSpd();player.vx+=(dx*player.speed*UP.spd*SPW.slow*relicSpeed-player.vx)*sf;player.vy+=(dy*player.speed*UP.spd*SPW.slow*relicSpeed-player.vy)*sf;
   if(!dx&&!dy&&Math.hypot(player.vx,player.vy)<4){player.vx=0;player.vy=0}
   player.x=clamp(player.x+player.vx*dt,player.r,WW-player.r);
   player.y=clamp(player.y+player.vy*dt,player.r,WH-player.r);
   if(!rpGhost())pushOut(player)}else if(!ramDashing){player.vx=0;player.vy=0}
  player.ang=Math.atan2(mouse.y+cam.y-player.y,mouse.x+cam.x-player.x);
  if(mouse.down&&!over)echoRec(); // el Eco aprende hacia dónde atacas
  cooldown-=dt*upAtkSpeed();
  if(!player.ab&&!player.sw&&!player.fi&&!player.jo&&!player.st&&!player.sk&&!player.ki&&!player.cb&&!player.or&&!player.mz&&!player.ra&&!player.wr&&!player.sv&&!player.ch&&!player.rp&&!player.bb&&!player.bt&&!player.su&&!player.sj&&!player.un&&mouse.down&&cooldown<=0){shoot();cooldown=1/CHARS[charId].w.rate}
  updateAbility(dt);updateComp(dt);updateSword(dt);updateFist(dt,rdt);updateJotaro(dt);updateStorm(dt);updateSkulls(dt);updateKillua(rdt);updateCab(rdt);updateOrion(dt);updateMz(dt);updateRam(dt);updateSteve(dt);updateChoso(dt,rdt);updateReaper(dt);updateBarbablanca(dt);updateBateador(dt);updateSukuna(dt,rdt);updateSanji(dt,rdt);updateUndyne(dt);
 }
 if(player.sk)updateBeams(dt);
 if(bots.length&&!over&&!tsActive())updateBots(dt);
 if(mortars.length&&!over&&!tsActive())updateMortars(dt);
 if(echoPend.length&&!over&&!tsActive())updateEchoes(dt);
 // cámara suave
 cam.x+=(clamp(player.x-W/2,AR.x0,AR.x1-W)-cam.x)*Math.min(1,rdt*8);
 cam.y+=(clamp(player.y-H/2,AR.y0,AR.y1-H)-cam.y)*Math.min(1,rdt*8);
 // spawn progresivo
 if((mode==='survival'||mode==='defense')&&player.health.alive&&!over&&!tsActive())updateWaves(dt);
 updateFlow(dt);
 updateZones(dt);updatePops(dt);updateMedkits(dt);updateCoins(dt);updateMeteo(dt);updateSpider(dt);
 for(const e of enemies)if(e.kt>0&&!tsActive()){ // empuje (golpe final / contraataque de Star Platinum), en pasos cortos para no atravesar paredes
  e.kt-=dt;const sx=e.kvx*dt,sy=e.kvy*dt,n=Math.max(1,Math.ceil(Math.hypot(sx,sy)/10));
  for(let i=0;i<n;i++){e.x=clamp(e.x+sx/n,e.r,WW-e.r);e.y=clamp(e.y+sy/n,e.r,WH-e.r);pushOut(e)}}
 {const sp=Math.hypot(player.vx,player.vy);if(sp>40){const k=Math.min(1,dt*6);GH.hx+=(player.vx/sp-GH.hx)*k;GH.hy+=(player.vy/sp-GH.hy)*k;const l=Math.hypot(GH.hx,GH.hy)||1;GH.hx/=l;GH.hy/=l}} // rumbo del jugador (lo usan las emboscadas)
 if(!tsActive()){for(const e of enemies){e.spx=0;e.spy=0} // separación blanda: se reparten en vez de apilarse (así los ataques en área rinden menos)
  for(let i=0;i<enemies.length;i++)for(let j=i+1;j<enemies.length;j++){const a=enemies[i],b=enemies[j],dx=b.x-a.x,dy=b.y-a.y,m=a.r+b.r+SEP_GAP,d2=dx*dx+dy*dy;
   if(d2>=m*m||d2<0.01)continue;const d=Math.sqrt(d2),k=(m-d)/m/d;a.spx-=dx*k;a.spy-=dy*k;b.spx+=dx*k;b.spy+=dy*k}}
 if(!tsActive())tacPlan(dt);
 for(const e of enemies){const m=freezeMul(e,dt);if(m>0)updateEnemy(e,dt*m)} // m: 1 normal, 0..1 ralentizado, 0 congelado (no se mueve ni ataca)
 // separación entre enemigos (con el tiempo detenido nadie se mueve)
 if(!tsActive())for(let i=0;i<enemies.length;i++)for(let j=i+1;j<enemies.length;j++){
  const a=enemies[i],b=enemies[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),m=a.r+b.r;
  if(d>0&&d<m){const p=(m-d)/2/d;a.x-=dx*p;a.y-=dy*p;b.x+=dx*p;b.y+=dy*p}
 }
 // balas del jugador
 for(let i=bullets.length-1;i>=0;i--){
  const b=bullets[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
  let dead=b.life<=0||b.x<0||b.x>WW||b.y<0||b.y>WH||solidAt(b.x,b.y);
  if(!dead&&devBullet(b))dead=true;
  if(!dead)for(const e of enemies){
   if(b.windCut&&b.hit.has(e))continue;
   if(b.hs&&b.hs.has(e))continue; // proyectiles perforantes: no golpean dos veces al mismo enemigo
   if(e.pz)continue; // intangible: la bala lo atraviesa
    if(b.ex===e)continue; // los fragmentos no vuelven a golpear al enemigo que los generó
   if(Math.hypot(b.x-e.x,b.y-e.y)<e.r+b.r||(e.t.devo&&devSatTouch(e,b))){
    b.ok=1;if(b.windCut){b.hit.add(e);rings.push({x:b.x,y:b.y,t:0,max:0.22,r0:6,r1:b.big?44:26,col:'160,255,200',w:b.big?4:2.5})}
    UP.bz=!!b.oc&&b.oc===UP.oc.f;if(b.fr)UP.nc++;const d=e.health.damage(b.dmg);if(b.fr)UP.nc--;UP.bz=false; // bz: proyectil con la Sobrecarga; nc: los fragmentos no cuentan como golpes
    if(d>0){if(b.bl)chHit(b);if(b.rp)rpHit(b,e,d);if(b.un)unHit(b,e,d);if(b.spike)sfxIceHit();if(!b.mini&&!b.fr&&!(b.vol&&b.vol.h++))stats.hits++;if(UP.fg&&!b.fr&&!b.mini)upSplit(b,e);if(!b.rp&&(!b.ram||Math.random()<0.2))addDmg(b.x,b.y,d,b.windCut?'#b9ffd9':'#ffe066');if(!b.ram||Math.random()<0.4)burst(b.x,b.y,b.spike?'#bfe9ff':b.color,b.spike?5:b.windCut?6:2);if(b.ram&&player.ra&&!player.ra.zones.length){const RU=CHARS[charId];player.ra.ult.charge=Math.min(RU.ult.max,player.ra.ult.charge+RU.staff.perHit)}if(b.windCut&&player.wr){const U=CHARS[charId].ult;player.wr.ult.charge=Math.min(U.max,player.wr.ult.charge+U.perHit)}if(b.arrow)svArrowHit(b,e);if(b.spike)decal('frost',b.x,b.y,15,2.6);if(b.spike&&player.ul&&!zones.length){const U=CHARS[charId].ult;player.ul.charge=Math.min(U.max,player.ul.charge+U.perHit)}}
    if(b.hs){b.hs.add(e);if(b.pc>0){b.pc--;continue}}
    if(!b.windCut){dead=true;break}
   }
  }
  if(dead){if(!b.fr)achBullet(b);if(b.oc)upBEnd(b);bullets.splice(i,1)}
 }
 for(let i=enemies.length-1;i>=0;i--){
  const q=enemies[i];
  if(q.exploded){enemies.splice(i,1);continue}
  if(q.health.alive)continue;
  score+=q.t.score;kills++;giveXp(q.t.score);
  if(UP.n.frag&&!UP.fg&&++UP.fk>=UPF_KILLS)UP.fg=true; // Fragmentación: cada 5 bajas, el próximo proyectil se parte
  const cut=q.cutAng!==undefined&&performance.now()-q.cutAt<200;
  if(killFxOn())killAura(q.x,q.y,q.r,q.color);
  else if(cut){for(const sg of[1,-1])halves.push({x:q.x,y:q.y,r:q.r,color:q.color,ang:q.cutAng,s:sg,t:0,max:0.5,vx:Math.cos(q.cutAng+1.5708)*0,vy:0});frag(q.x,q.y,q.color,q.r>25?8:4,q.r)}
  else frag(q.x,q.y,q.color,q.r>25?16:8,q.r);
  if(stats.kills[q.k]!==undefined)stats.kills[q.k]++;else if(q.k==='mitosisMini')stats.kills.mitosis++;statKill(q);achKill(q);if(q.lc)leechDie(q);if(q.mm)mimicDie(q);
  enemies.splice(i,1);
  if(wMod==='boom'&&mode==='survival'&&!q.bo&&!q.t.mini&&!q.t.brood&&!q.t.exploder&&q.k!=='mspider'&&mortars.length<60)mortars.push({x:q.x,y:q.y,t:0,max:WM.boomT,r:WM.boomR,dmg:Math.max(6,q.t.dmg)});
  if(q.t.mitosis&&!q.t.mini&&!q.noSplit)splitMitosis(q); // se divide en dos
  if(UP.orb>0&&Math.random()<UP.orb)upOrbs.push({x:q.x,y:q.y,t:0,max:3}); // Núcleo voraz
  if(q.t.matri)for(const o of enemies)if(o.t.brood)o.vn=1;
  if(q.bo){hitStop=Math.max(hitStop,0.16);shake=Math.max(shake,22);burst(q.x,q.y,'#ffd54a',16);burst(q.x,q.y,q.color,16);rings.push({x:q.x,y:q.y,t:0,max:0.6,r0:q.r,r1:q.r+220,col:'255,210,90',w:8});banner={t:2.2,max:2.2,text:twinLeft(q)?'¡CAYÓ UN GEMELO!':'¡JEFE DERROTADO!',col:'#ffd54a'}}
  else if(q.k==='tank'){hitStop=Math.max(hitStop,0.045);shake=Math.max(shake,5);burst(q.x,q.y,q.color,10)}
 }
 for(let k=enemies.length-1;k>=0;k--)if(enemies[k].vn){const o=enemies[k];frag(o.x,o.y,o.color,5,o.r);enemies.splice(k,1)}
 // balas enemigas
 for(let i=ebullets.length-1;i>=0;i--){
  if(tsActive())continue; // balas enemigas congeladas
  const b=ebullets[i];if(b.hm)devHome(b,dt);b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
  let dead=b.life<=0||solidAt(b.x,b.y);
  if(!dead&&bots.length&&botBullet(b))dead=true;
  if(!dead&&player.sv&&svGuardBullet(b))dead=true; // el Warden de Steve intercepta los disparos enemigos
  if(!dead&&player.health.alive&&!(player.or&&player.or.sm.t>0)&&!mzAir()&&!rpGhost()&&Math.hypot(b.x-player.x,b.y-player.y)<player.r+b.r){hurtPlayer(b.dmg,undefined,b.own);dead=true} // la bola de humo es intangible: las balas la atraviesan
  if(dead)ebullets.splice(i,1);
 }
 updateBooms(dt);updatePotions(dt);
 if(totem.iv>0)totem.iv-=dt;
 for(let i=kfx.length-1;i>=0;i--){kfx[i].t+=dt;if(kfx[i].t>=KFX_T)kfx.splice(i,1)}
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=0.92;p.vy*=0.92;if(p.t<=0)parts.splice(i,1)}
 for(let i=dmgNums.length-1;i>=0;i--){const d=dmgNums[i];dmgNumTick(d,dt);if(d.t<=0)dmgNums.splice(i,1)}
}

// ---- Dibujo ----

// ---- COMPAÑEROS BOT (modo EN EQUIPO): por ahora solo Emilia. Se enganchan en: IA enemiga (botDecoy), balas enemigas (botBullet), explosiones y contacto (botHurt) ----
const TEAM_BOTS=['pulse']; // para añadir más compañeros: ids de CHARS con su propio bloque de IA
function botSpot(x,y,r){for(let i=0;i<16;i++){const a=Math.random()*6.283,d=50+i*8,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;if(freeSpot(px,py,r))return[px,py]}return[x,y]}
function botsInit(){bots=[];if(!team||mode!=='survival')return;
 TEAM_BOTS.forEach((id,i)=>{const c=CHARS[id],[x,y]=botSpot(player.x,player.y,22);
  bots.push({id,bot:true,name:c.name,x,y,r:22,color:c.color,health:new Health(c.hp),vx:0,vy:0,ang:0,sd:1,sdT:2,off:i*2.1,tgt:null,pt:0,los:true,dead:0,rez:0,
   ab:{slots:[false,false,false,false],gen:0,state:'charging',t:0,lt:0,wt:0,fl:[0,0,0,0]}})})}
function botDecoy(e,d){if(!bots.length||!player.health.alive)return null;let best=null,bd=1e9;
 for(const b of bots){if(!b.health.alive)continue;const gd=Math.hypot(b.x-e.x,b.y-e.y);if(gd<260&&gd<=d+40&&gd<bd){bd=gd;best=b}}return best} // atrae a los enemigos cuerpo a cuerpo que estén más cerca de ella que de ti
function botHurt(b,n){if(!b.health.alive)return;const d=b.health.damage(n*DMG_MUL);
 if(d>0){addDmg(b.x,b.y,d,'#ff8f8f');burst(b.x,b.y,'#9bd6ff',3);if(!b.health.alive)botDown(b)}}
function botBullet(q){for(const b of bots){if(!b.health.alive||Math.hypot(q.x-b.x,q.y-b.y)>=b.r+q.r)continue;botHurt(b,q.dmg);burst(q.x,q.y,'#bfe9ff',3);return true}return false}
function botDown(b){b.dead=1;b.rez=25;b.tgt=null;frag(b.x,b.y,'#9bd6ff',12,b.r);burst(b.x,b.y,'#e6f6ff',10);
 rings.push({x:b.x,y:b.y,t:0,max:0.45,r0:b.r,r1:b.r+80,col:'140,210,255',w:6});shake=Math.max(shake,6);banner={t:1.4,max:1.4,text:b.name+' ha caído',col:'#9bd6ff'}}
function botRevive(b,f){const[x,y]=botSpot(player.x,player.y,b.r);b.x=x;b.y=y;b.vx=b.vy=0;b.health.hp=Math.max(1,b.health.max*f);b.dead=0;b.tgt=null;
 rings.push({x,y,t:0,max:0.5,r0:b.r*0.5,r1:b.r+70,col:'170,235,255',w:5});burst(x,y,'#e6f6ff',12)}
function botsWave(){for(const b of bots){if(!b.health.alive)botRevive(b,0.6);else b.health.heal(b.health.max*0.25)}} // al empezar cada oleada: se levanta (60%) o recupera 25%
function botSlot(b,i){const a=b.ang,[l,k]=SLOTS[i];return[b.x-Math.sin(a)*l-Math.cos(a)*k,b.y+Math.cos(a)*l-Math.sin(a)*k]}
function botLead(b,T,x,y,sp){const d=Math.hypot(T.x-x,T.y-y),tt=Math.min(0.9,d/sp);return Math.atan2(T.y+(T.lvy||0)*tt-y,T.x+(T.lvx||0)*tt-x)}
function botSpike(b,i,T){const c=CHARS[b.id].ab,[x,y]=botSlot(b,i),a=T&&T.health.alive?botLead(b,T,x,y,c.speed):b.ang;
 bullets.push({x,y,vx:Math.cos(a)*c.speed,vy:Math.sin(a)*c.speed,life:c.range/c.speed,dmg:c.dmg,r:c.r,color:'#bfe9ff',spike:true,mini:true,bot:true,ang:a});sfxCompShot()}
function botAbility(b,dt,T,aimed){const a=b.ab,c=CHARS[b.id].ab;dt*=c.as||1;
 for(let i=0;i<4;i++)if(a.fl[i]>0)a.fl[i]-=dt;
 if(a.state==='charging'){a.t+=dt;if(a.t>=c.genDelay){a.t=0;a.fl[a.gen]=0.3;a.slots[a.gen++]=true;if(a.gen>=c.count)a.state='ready'}}
 else if(a.state==='ready'){if(T&&aimed){a.state='launching';a.lt=0}}
 else if(a.state==='launching'){a.lt-=dt;if(a.lt<=0){const i=a.slots.indexOf(true);botSpike(b,i,T);a.slots[i]=false;a.lt=c.launchDelay;if(!a.slots.includes(true)){a.state='wait';a.wt=c.rechargeDelay}}}
 else if(a.state==='wait'){a.wt-=dt;if(a.wt<=0){a.state='charging';a.gen=0;a.t=0}}}
function updateBots(dt){for(const b of bots){
 if(!b.health.alive){b.rez-=dt;if(b.rez<=0&&player.health.alive)botRevive(b,0.5);continue}
 const px=player.x-b.x,py=player.y-b.y,pd=Math.hypot(px,py)||1;
 if(pd>520){const[x,y]=botSpot(player.x,player.y,b.r);rings.push({x:b.x,y:b.y,t:0,max:0.3,r0:b.r*0.5,r1:b.r+40,col:'140,210,255',w:4});b.x=x;b.y=y;b.vx=b.vy=0;b.tgt=null}
 b.pt-=dt;if(b.pt<=0||!b.tgt||!b.tgt.health.alive){b.pt=0.2;b.los=clearLine(b.x,b.y,player.x,player.y,b.r);let best=null,bs=1e9; // objetivo: el enemigo más cercano a ella con línea de tiro (prioriza los que te amenazan)
  for(const e of enemies){if(!e.health.alive||e.pz)continue;const d=Math.hypot(e.x-b.x,e.y-b.y);if(d>560)continue;if(d>120&&!clearLine(b.x,b.y,e.x,e.y,4))continue;
   const sc=d+Math.hypot(e.x-player.x,e.y-player.y)*0.4;if(sc<bs){bs=sc;best=e}}b.tgt=best}
 const T=b.tgt;let mx=0,my=0,aimed=false;
 if(T){if(T.lx!==undefined&&dt>0){T.lvx=(T.lvx||0)+((T.x-T.lx)/dt-(T.lvx||0))*Math.min(1,dt*8);T.lvy=(T.lvy||0)+((T.y-T.ly)/dt-(T.lvy||0))*Math.min(1,dt*8)}T.lx=T.x;T.ly=T.y}
 // posición de espera: orbita lentamente a ~130 px de ti (por el camino si hay paredes de por medio)
 const ha=performance.now()/2000+b.off,hx=px+Math.cos(ha)*130,hy=py+Math.sin(ha)*130,hd=Math.hypot(hx,hy)||1;
 let hux=hx/hd,huy=hy/hd;if(pd>200){const q=pathDir(b,px/pd,py/pd);hux=q[0];huy=q[1]}
 const hk=Math.min(1,Math.max(0,(hd-30)/90));mx+=hux*hk*(pd>300?1.6:1);my+=huy*hk*(pd>300?1.6:1);
 if(T){const dx=T.x-b.x,dy=T.y-b.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
  b.sdT-=dt;if(b.sdT<=0){b.sd=-b.sd;b.sdT=1.5+Math.random()*2}
  if(d<190){mx-=ux*1.3;my-=uy*1.3}else if(d>310&&pd<300){mx+=ux*0.5;my+=uy*0.5}else{mx+=-uy*b.sd*0.6;my+=ux*b.sd*0.6} // mantiene ~250 px: se aleja si la presionan, rodea si está a distancia
  const ta=botLead(b,T,b.x,b.y,CHARS[b.id].ab.speed),da=Math.atan2(Math.sin(ta-b.ang),Math.cos(ta-b.ang));b.ang+=da*Math.min(1,dt*14);aimed=Math.abs(da)<0.5}
 else if(Math.hypot(b.vx,b.vy)>20)b.ang=Math.atan2(b.vy,b.vx);
 const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}
 const sp=CHARS[b.id].speed*0.95,f=1-Math.exp(-8*dt);b.vx+=(mx*sp-b.vx)*f;b.vy+=(my*sp-b.vy)*f;
 b.x=clamp(b.x+b.vx*dt,b.r,WW-b.r);b.y=clamp(b.y+b.vy*dt,b.r,WH-b.r);pushOut(b);
 botAbility(b,dt,T,aimed)}}
function drawBots(){for(const b of bots){
 if(!b.health.alive){ctx.save();ctx.strokeStyle='rgba(160,215,255,.4)';ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,7);ctx.stroke();ctx.restore();
  ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='rgba(190,230,255,.7)';ctx.fillText(Math.ceil(b.rez)+'s',b.x,b.y);continue}
 const a=b.ab;frostOrb(b,1);
 a.slots.forEach((on,i)=>{if(on){const[p,q]=botSlot(b,i);drawSpike(p,q,b.ang,1)}});
 if(a.state==='charging'&&a.gen<4){const[p,q]=botSlot(b,a.gen);drawSpike(p,q,b.ang,1,a.t/CHARS[b.id].ab.genDelay)}
 const w=44,x=b.x-w/2,y=b.y-b.r-18,f=b.health.hp/b.health.max;ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(x-1,y-1,w+2,6);ctx.fillStyle=f>0.35?'#6fc3ff':'#ff5d62';ctx.fillRect(x,y,w*f,4);
 ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle='#bfe9ff';ctx.fillText(b.name,b.x,y-4)}}
function drawBotHud(mx,my,s){if(!bots.length)return;const mh=(AR.y1-AR.y0)*s;
 for(const b of bots){ctx.fillStyle=b.health.alive?'#9bd6ff':'#5d7f88';ctx.fillRect(mx+(b.x-AR.x0)*s-2,my+(b.y-AR.y0)*s-2,4,4)}
 let y=my+mh+10;for(const b of bots){const f=b.health.hp/b.health.max,al=b.health.alive;ctx.font='bold 12px system-ui';ctx.textBaseline='alphabetic';
  ctx.textAlign='left';ctx.fillStyle='#bfe9ff';ctx.fillText(b.name+' (bot)',mx,y+10);ctx.textAlign='right';ctx.fillStyle=al?'#8b94a8':'#ff8f8f';ctx.fillText(al?Math.ceil(b.health.hp)+'/'+b.health.max:'CAÍDA '+Math.ceil(b.rez)+'s',mx+150,y+10);
  bar(mx,y+15,150,6,al?f:0,f>0.35?'#6fc3ff':'#ff5d62');y+=34}}
// ---- Emilia: por defecto el dibujo vectorial (frostOrbVec). Con EMI_USE_SPRITE=true usa el sprite pixel-art assets/emilia_sprite.png (y si no carga, vuelve al vectorial) ----
const EMI_USE_SPRITE=false; // true = usar el sprite pixel-art; false = Emilia vectorial
const EMI_SPR={img:new Image(),flash:null,ok:false};
EMI_SPR.img.onload=()=>{const c=document.createElement('canvas');c.width=EMI_SPR.img.width;c.height=EMI_SPR.img.height;const k=c.getContext('2d');k.drawImage(EMI_SPR.img,0,0);k.globalCompositeOperation='source-in';k.fillStyle='#fff';k.fillRect(0,0,c.width,c.height);EMI_SPR.flash=c;EMI_SPR.ok=true};
if(EMI_USE_SPRITE)EMI_SPR.img.src='assets/emilia_sprite.png';
function frostOrb(e,alpha){
 if(!EMI_SPR.ok){frostOrbVec(e,alpha);return}
 const t=performance.now()/1000,r=e.r,x=e.x,y=e.y,a=e.ang||0,im=EMI_SPR.img;
 const hf=e.health&&e.health.hitAt?Math.max(0,1-(performance.now()-e.health.hitAt)/110):0;
 ctx.globalAlpha=alpha;
 ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.ellipse(x+2,y+r*0.78,r*0.92,r*0.38,0,0,7);ctx.fill();
 const hh=r*3.8*(1+0.015*Math.sin(t*3)),ww=hh*im.width/im.height,cy=y-r*0.2;
 ctx.drawImage(im,x-ww/2,cy-hh/2,ww,hh);
 if(hf>0){ctx.globalAlpha=alpha*0.75*hf;ctx.drawImage(EMI_SPR.flash,x-ww/2,cy-hh/2,ww,hh);ctx.globalAlpha=alpha}
 { // cristal de hielo que marca hacia donde apunta
  const d=r*2.0,cx=x+Math.cos(a)*d,cyy=y+Math.sin(a)*d,cs=r*(0.3+0.04*Math.sin(t*4));
  let g=ctx.createRadialGradient(cx,cyy,0,cx,cyy,cs*2.4);g.addColorStop(0,'rgba(170,225,255,.65)');g.addColorStop(1,'rgba(170,225,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cyy,cs*2.4,0,7);ctx.fill();
  ctx.save();ctx.translate(cx,cyy);ctx.rotate(a+t*1.5);ctx.fillStyle='#d8f3ff';ctx.strokeStyle='#fff';ctx.lineWidth=1.2;
  ctx.beginPath();ctx.moveTo(cs*1.3,0);ctx.lineTo(0,cs*0.7);ctx.lineTo(-cs*1.3,0);ctx.lineTo(0,-cs*0.7);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
 for(let i=0;i<3;i++){const an=t*(1.1+i*0.3)+i*2.1,rr=r*(2.2+0.12*Math.sin(t*2+i));ctx.fillStyle='rgba(235,248,255,.85)';ctx.beginPath();ctx.arc(x+Math.cos(an)*rr,y+Math.sin(an)*rr,2.2,0,7);ctx.fill()} // copos orbitando
 ctx.font='bold '+(r>24?16:r>15?13:11)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 const tx=Math.ceil(e.health.hp),ty=y+r*1.75+9;ctx.lineWidth=3;ctx.strokeStyle='rgba(10,45,100,.85)';ctx.strokeText(tx,x,ty);ctx.fillStyle='#fff';ctx.fillText(tx,x,ty);
 ctx.globalAlpha=1;
}
// respaldo vectorial de Emilia (maga de hielo vista desde arriba)
function frostOrbVec(e,alpha){
 const t=performance.now()/1000,r=e.r,x=e.x,y=e.y,a=e.ang||0;
 const hf=e.health&&e.health.hitAt?Math.max(0,1-(performance.now()-e.health.hitAt)/110):0;
 ctx.globalAlpha=alpha;
 ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.ellipse(x+2,y+r*0.78,r*0.92,r*0.38,0,0,7);ctx.fill();
 const body=fl=>{ // fl=true: silueta blanca para el destello de golpe
  const F=c=>fl?'rgba(255,255,255,'+0.75*hf+')':c;
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.lineJoin='round';ctx.lineCap='round';
  const sw=Math.sin(t*2.2)*r*0.22;let g=null;
  if(!fl){g=ctx.createLinearGradient(r*0.2,0,-r*1.8,0);g.addColorStop(0,'#f6f9ff');g.addColorStop(1,'#9fb4de')}
  ctx.fillStyle=F(g);ctx.beginPath(); // cabello largo que ondea detrás
  ctx.moveTo(r*0.1,-r*0.55);ctx.bezierCurveTo(-r*0.6,-r*0.95,-r*1.3,-r*0.5+sw,-r*1.8,sw*1.3);ctx.bezierCurveTo(-r*1.3,r*0.5+sw,-r*0.6,r*0.95,r*0.1,r*0.55);ctx.closePath();ctx.fill();
  if(!fl){ctx.strokeStyle='rgba(120,145,205,.55)';ctx.lineWidth=1;ctx.beginPath();
   ctx.moveTo(-r*0.4,-r*0.3);ctx.quadraticCurveTo(-r*1.0,-r*0.2+sw*0.6,-r*1.5,sw);
   ctx.moveTo(-r*0.4,r*0.3);ctx.quadraticCurveTo(-r*1.0,r*0.2+sw*0.6,-r*1.5,sw);ctx.stroke()}
  ctx.fillStyle=F('#c9defa');ctx.beginPath();ctx.ellipse(-r*0.05,0,r*0.55,r*0.95,0,0,7);ctx.fill(); // hombros y capa
  if(!fl){ctx.strokeStyle='#5f7fd6';ctx.lineWidth=1.8;ctx.stroke();
   ctx.strokeStyle='#8a6fd6';ctx.lineWidth=Math.max(1.5,r*0.14);ctx.beginPath();ctx.moveTo(-r*0.5,0);ctx.lineTo(-r*0.05,0);ctx.stroke()}
  for(const s of[-1,1]){ // brazos y manos hacia adelante
   ctx.strokeStyle=F('#b9d1f7');ctx.lineWidth=r*0.4;ctx.beginPath();ctx.moveTo(0,s*r*0.8);ctx.lineTo(r*0.9,s*r*0.45);ctx.stroke();
   ctx.fillStyle=F('#ffe4d6');ctx.beginPath();ctx.arc(r*1.0,s*r*0.4,r*0.2,0,7);ctx.fill()}
  const cs=r*(0.34+0.04*Math.sin(t*4));
  if(!fl){g=ctx.createRadialGradient(r*1.5,0,0,r*1.5,0,cs*2.4);g.addColorStop(0,'rgba(170,225,255,.65)');g.addColorStop(1,'rgba(170,225,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(r*1.5,0,cs*2.4,0,7);ctx.fill()}
  ctx.save();ctx.translate(r*1.5,0);ctx.rotate(t*1.5);ctx.fillStyle=F('#d8f3ff'); // cristal de hielo flotando entre las manos
  ctx.beginPath();ctx.moveTo(cs*1.3,0);ctx.lineTo(0,cs*0.7);ctx.lineTo(-cs*1.3,0);ctx.lineTo(0,-cs*0.7);ctx.closePath();ctx.fill();
  if(!fl){ctx.strokeStyle='#fff';ctx.lineWidth=1.2;ctx.stroke()}ctx.restore();
  ctx.fillStyle=F('#ffe4d6');for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(r*0.15,s*r*0.4);ctx.lineTo(r*0.05,s*r*0.85);ctx.lineTo(-r*0.15,s*r*0.45);ctx.closePath();ctx.fill()} // orejas puntiagudas
  ctx.beginPath();ctx.arc(r*0.05,0,r*0.52,0,7);ctx.fill(); // cabeza
  if(!fl){g=ctx.createRadialGradient(-r*0.25,-r*0.15,r*0.05,-r*0.2,0,r*0.6);g.addColorStop(0,'#fff');g.addColorStop(1,'#bccbea')}
  ctx.fillStyle=F(g);ctx.beginPath();ctx.arc(-r*0.2,0,r*0.52,0,7);ctx.fill(); // pelo de arriba
  if(!fl){ctx.strokeStyle='rgba(120,145,205,.7)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-r*0.65,0);ctx.lineTo(r*0.2,0);ctx.stroke();
   ctx.fillStyle='#7a4fd0';for(const s of[-1,1]){ctx.beginPath();ctx.arc(r*0.44,s*r*0.2,Math.max(1,r*0.08),0,7);ctx.fill()} // ojos violetas
   ctx.fillStyle='#c9b3ff';ctx.beginPath();ctx.arc(-r*0.1,-r*0.5,r*0.17,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-r*0.1,-r*0.5,r*0.07,0,7);ctx.fill()} // flor en el pelo
  ctx.restore()};
 body(false);if(hf>0)body(true);
 for(let i=0;i<3;i++){const an=t*(1.1+i*0.3)+i*2.1,rr=r*(1.7+0.12*Math.sin(t*2+i));ctx.fillStyle='rgba(235,248,255,.85)';ctx.beginPath();ctx.arc(x+Math.cos(an)*rr,y+Math.sin(an)*rr,2.2,0,7);ctx.fill()} // copos orbitando
 ctx.font='bold '+(r>24?16:r>15?13:11)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 const tx=Math.ceil(e.health.hp),ty=y+r+12;ctx.lineWidth=3;ctx.strokeStyle='rgba(10,45,100,.85)';ctx.strokeText(tx,x,ty);ctx.fillStyle='#fff';ctx.fillText(tx,x,ty);
 ctx.globalAlpha=1;
}
// ---- Vendetta: vengador encapuchado visto desde arriba (abrigo oscuro, hombreras de acero, bufanda carmesí que crece con el frenesí, ojos rojos y brasas). La espada se dibuja aparte (drawSword) ----
function bladeOrb(e,alpha){
 const t=performance.now()/1000,r=e.r,x=e.x,y=e.y,fx=player.sw?Math.min(5,player.sw.fx||0):0,f=fx/5,a=player.ang;
 const hf=e.health&&e.health.hitAt?Math.max(0,1-(performance.now()-e.health.hitAt)/110):0;
 ctx.globalAlpha=alpha;
 ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.ellipse(x+2,y+r*0.78,r*0.92,r*0.38,0,0,7);ctx.fill();
 const body=fl=>{
  const F=c=>fl?'rgba(255,255,255,'+0.75*hf+')':c;
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.lineJoin='round';ctx.lineCap='round';
  const sw=Math.sin(t*3)*r*0.2,L=r*(1.5+0.5*f);let g=null;
  if(!fl){g=ctx.createLinearGradient(-r*0.2,0,-L,0);g.addColorStop(0,'#d21f38');g.addColorStop(1,'#3a0710')}
  ctx.fillStyle=F(g);ctx.beginPath(); // bufanda con dos puntas
  ctx.moveTo(-r*0.2,-r*0.45);ctx.bezierCurveTo(-r*0.7,-r*0.7,-L*0.8,-r*0.45+sw,-L,-r*0.35+sw*1.4);ctx.lineTo(-L*0.82,sw*1.1);ctx.lineTo(-L*1.05,r*0.3+sw*1.4);ctx.bezierCurveTo(-L*0.8,r*0.45+sw,-r*0.7,r*0.7,-r*0.2,r*0.45);ctx.closePath();ctx.fill();
  ctx.fillStyle=F('#2e3247');ctx.beginPath();ctx.ellipse(-r*0.05,0,r*0.6,r*0.98,0,0,7);ctx.fill(); // abrigo
  if(!fl){ctx.strokeStyle='#7a82a0';ctx.lineWidth=1.5;ctx.stroke();ctx.strokeStyle='#e0243c';ctx.lineWidth=Math.max(1.5,r*0.12);ctx.beginPath();ctx.moveTo(-r*0.5,0);ctx.lineTo(-r*0.1,0);ctx.stroke()}
  for(const s of[-1,1]){ // mangas con brazales de acero
   ctx.strokeStyle=F('#2e3247');ctx.lineWidth=r*0.4;ctx.beginPath();ctx.moveTo(0,s*r*0.8);ctx.lineTo(r*0.5,s*r*0.72);ctx.stroke();
   ctx.strokeStyle=F('#aeb6c8');ctx.lineWidth=r*0.42;ctx.beginPath();ctx.moveTo(r*0.4,s*r*0.74);ctx.lineTo(r*0.56,s*r*0.7);ctx.stroke()}
  for(const s of[-1,1]){ctx.fillStyle=F('#aeb6c8');ctx.beginPath();ctx.ellipse(-r*0.02,s*r*0.84,r*0.24,r*0.21,0,0,7);ctx.fill();if(!fl){ctx.strokeStyle='#8a1020';ctx.lineWidth=1.4;ctx.stroke()}} // hombreras
  ctx.fillStyle=F('#171822');ctx.beginPath();ctx.moveTo(-r*0.1,-r*0.45);ctx.lineTo(-r*1.0,0);ctx.lineTo(-r*0.1,r*0.45);ctx.closePath();ctx.fill(); // punta de la capucha
  ctx.beginPath();ctx.arc(r*0.08,0,r*0.5,0,7);ctx.fill();
  if(!fl){ctx.strokeStyle='#e0243c';ctx.lineWidth=1.1;ctx.stroke();
   ctx.fillStyle='#050508';ctx.beginPath();ctx.ellipse(r*0.34,0,r*0.17,r*0.28,0,0,7);ctx.fill(); // abertura de la capucha
   for(const s of[-1,1]){ctx.fillStyle='rgba(255,60,80,'+(0.3+0.2*f)+')';ctx.beginPath();ctx.arc(r*0.42,s*r*0.13,r*(0.16+0.08*f),0,7);ctx.fill();ctx.fillStyle='#ff4560';ctx.beginPath();ctx.arc(r*0.42,s*r*0.13,Math.max(1.2,r*(0.08+0.03*f)),0,7);ctx.fill()}} // ojos rojos
  ctx.restore()};
 body(false);if(hf>0)body(true);
 const n=3+Math.round(fx*1.6);for(let i=0;i<n;i++){const ph=(t*0.9+i/n)%1,an=i*2.4+t*1.6,rr=r*(1.1+0.9*ph);ctx.fillStyle='rgba(255,'+Math.round(150-90*ph)+',60,'+(0.9*(1-ph))+')';ctx.beginPath();ctx.arc(x+Math.cos(an)*rr,y+Math.sin(an)*rr-ph*10,2.4*(1-ph*0.6),0,7);ctx.fill()} // brasas
 ctx.font='bold '+(r>24?16:r>15?13:11)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 const tx=Math.ceil(e.health.hp),ty=y+r+12;ctx.lineWidth=3;ctx.strokeStyle='rgba(50,0,10,.9)';ctx.strokeText(tx,x,ty);ctx.fillStyle='#fff';ctx.fillText(tx,x,ty);
 ctx.globalAlpha=1;
}
function orbTail(e,stroke){ // destello al recibir golpe + vida con contorno
 const hf=e.health&&e.health.hitAt?1-(performance.now()-e.health.hitAt)/110:0,r=e.r;
 if(hf>0){ctx.fillStyle='rgba(255,255,255,'+0.75*hf+')';ctx.beginPath();ctx.arc(e.x,e.y,r,0,7);ctx.fill()}
 ctx.font='bold '+(r>24?16:r>15?13:11)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 const tx=Math.ceil(e.health.hp);ctx.lineWidth=3;ctx.strokeStyle=stroke;ctx.strokeText(tx,e.x,e.y+1);ctx.fillStyle='#fff';ctx.fillText(tx,e.x,e.y+1);
 ctx.globalAlpha=1;
}
// ---- Itadori: peleador de pelo rosado visto desde arriba (uniforme azul, capucha roja, pinchos); se inclina con cada puñetazo y suelta una onda de choque. Los puños se dibujan aparte (drawFists) ----
function impactOrb(e,alpha){
 const t=performance.now()/1000,r=e.r,x=e.x,y=e.y,a=player.ang,f=player.fi;let act=0;
 if(f)for(let h=0;h<2;h++)if(f.p[h].t>=0)act=Math.max(act,1-Math.min(1,f.p[h].t/CHARS[charId].fist.dur));
 const hf=e.health&&e.health.hitAt?Math.max(0,1-(performance.now()-e.health.hitAt)/110):0;
 ctx.globalAlpha=alpha;
 ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.ellipse(x+2,y+r*0.78,r*0.92,r*0.38,0,0,7);ctx.fill();
 if(act>0){ctx.strokeStyle='rgba(255,230,240,'+0.8*act+')';ctx.lineWidth=3*act+1;ctx.beginPath();ctx.arc(x,y,r*(1.15+0.7*(1-act)),0,7);ctx.stroke()} // onda de choque
 const body=fl=>{
  const F=c=>fl?'rgba(255,255,255,'+0.75*hf+')':c;
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.lineJoin='round';ctx.lineCap='round';
  const lean=act*r*0.14;
  for(const s of[-1,1]){ctx.strokeStyle=F('#324589');ctx.lineWidth=r*0.42;ctx.beginPath();ctx.moveTo(-r*0.05,s*r*0.8);ctx.lineTo(r*0.5+lean,s*r*0.72);ctx.stroke()} // mangas
  ctx.fillStyle=F('#3a4f9a');ctx.beginPath();ctx.ellipse(-r*0.1+lean*0.5,0,r*0.64,r*0.98,0,0,7);ctx.fill(); // hombros del uniforme
  if(!fl){ctx.strokeStyle='#121a3a';ctx.lineWidth=1.6;ctx.stroke()}
  ctx.fillStyle=F('#d42f4a');ctx.beginPath();ctx.ellipse(-r*0.4+lean*0.5,0,r*0.4,r*0.62,0,0,7);ctx.fill(); // capucha roja
  if(!fl){ctx.strokeStyle='#7a1428';ctx.lineWidth=1.3;ctx.stroke();ctx.beginPath();ctx.moveTo(-r*0.6,-r*0.3);ctx.quadraticCurveTo(-r*0.35,0,-r*0.6,r*0.3);ctx.stroke()}
  const hx=r*0.12+lean,c0=hx-r*0.2;
  ctx.fillStyle=F('#f2cdb8');ctx.beginPath();ctx.arc(hx,0,r*0.5,0,7);ctx.fill(); // cabeza
  ctx.fillStyle=F('#f27ea0');
  for(let i=0;i<10;i++){const an=i*Math.PI*2/10+0.15,L=r*(i%2?0.7:0.86);
   if(Math.abs(Math.atan2(Math.sin(an),Math.cos(an)))<0.5)continue; // frente despejado
   ctx.beginPath();ctx.moveTo(c0+Math.cos(an-0.3)*r*0.34,Math.sin(an-0.3)*r*0.34);ctx.lineTo(c0+Math.cos(an)*L,Math.sin(an)*L);ctx.lineTo(c0+Math.cos(an+0.3)*r*0.34,Math.sin(an+0.3)*r*0.34);ctx.closePath();ctx.fill()} // pinchos
  ctx.beginPath();ctx.arc(c0,0,r*0.4,0,7);ctx.fill();
  if(!fl){ctx.fillStyle='rgba(255,215,230,.6)';ctx.beginPath();ctx.ellipse(c0-r*0.05,-r*0.15,r*0.18,r*0.1,-0.5,0,7);ctx.fill();
   ctx.fillStyle='#4a2010';for(const s of[-1,1]){ctx.beginPath();ctx.arc(hx+r*0.34,s*r*0.17,Math.max(1,r*0.07),0,7);ctx.fill()}} // ojos
  ctx.restore()};
 body(false);if(hf>0)body(true);
 ctx.font='bold '+(r>24?16:r>15?13:11)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 const tx=Math.ceil(e.health.hp),ty=y+r+12;ctx.lineWidth=3;ctx.strokeStyle='rgba(70,10,40,.9)';ctx.strokeText(tx,x,ty);ctx.fillStyle='#fff';ctx.fillText(tx,x,ty);
 ctx.globalAlpha=1;
}
// ---- Jotaro: orbe de guardia (ecos de velocidad por su ráfaga, anillo hexagonal del reflejo pasivo y 4 marcas de combo) ----
function guardOrb(e,alpha){
 const t=performance.now()/1000,r=e.r,x=e.x,y=e.y,j=player.jo,spd=Math.hypot(player.vx||0,player.vy||0),rdy=j&&j.pcd<=0,cb=j?j.combo||0:0;
 ctx.globalAlpha=alpha;
 ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.ellipse(x+2,y+r*0.78,r*0.92,r*0.38,0,0,7);ctx.fill();
 if(spd>20)for(let i=3;i>=1;i--){ctx.fillStyle='rgba(150,120,255,'+(0.1+0.05*(4-i))+')';ctx.beginPath();ctx.arc(x-player.vx*0.035*i,y-player.vy*0.035*i,r*(1-0.05*i),0,7);ctx.fill()} // ecos de velocidad
 let g=ctx.createRadialGradient(x,y,r*0.5,x,y,r*2);g.addColorStop(0,'rgba(140,110,255,'+(0.2+(rdy?0.12*Math.sin(t*5)+0.1:0))+')');g.addColorStop(1,'rgba(140,110,255,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*2,0,7);ctx.fill();
 ctx.save();ctx.translate(x,y);ctx.rotate(t*(rdy?0.5:0.15)); // anillo hexagonal: brilla cuando el reflejo pasivo está listo
 for(let i=0;i<6;i++){ctx.rotate(Math.PI/3);ctx.strokeStyle=rdy?'#e3d6ff':'#6b57c9';ctx.lineWidth=rdy?3.2:2.4;ctx.beginPath();ctx.moveTo(r*1.28*Math.cos(-0.42),r*1.28*Math.sin(-0.42));ctx.lineTo(r*1.28*Math.cos(0.42),r*1.28*Math.sin(0.42));ctx.stroke()}
 ctx.restore();
 g=ctx.createRadialGradient(x-r*0.3,y-r*0.35,r*0.1,x,y,r);g.addColorStop(0,'#cdbfff');g.addColorStop(0.45,e.color);g.addColorStop(1,'#2c1a7a');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
 ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.clip();ctx.translate(x,y);ctx.rotate(player.ang); // franjas de velocidad según la dirección de apuntado
 ctx.strokeStyle='rgba(235,225,255,.35)';ctx.lineWidth=1.6;for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(-r,i*r*0.3);ctx.lineTo(r,i*r*0.3);ctx.stroke()}
 ctx.restore();
 for(let i=0;i<4;i++){const a=Math.PI/2+(i-1.5)*0.42,on=i<cb,big=i===3;ctx.fillStyle=on?(big?'#fff':'#e3d6ff'):'rgba(20,8,60,.55)';ctx.strokeStyle='rgba(227,214,255,.8)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x+Math.cos(a)*(r+9),y+Math.sin(a)*(r+9),big?3.4:2.6,0,7);ctx.fill();ctx.stroke()} // marcas de combo
 ctx.strokeStyle='rgba(225,215,255,.9)';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(x,y,r-0.9,0,7);ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.ellipse(x-r*0.38,y-r*0.42,r*0.2,r*0.1,-0.7,0,7);ctx.fill();
 orbTail(e,'rgba(25,10,70,.9)');
}
// ---- Mago eléctrico: orbe de tormenta (remolino de nube, runa giratoria y arcos eléctricos que se multiplican al cargar la ulti) ----
function stormOrb(e,alpha){
 const t=performance.now()/1000,r=e.r,x=e.x,y=e.y,st=player.st,u=CHARS[charId].ult,ch=st?Math.min(1,st.ult.charge/u.max):0,sd=Math.floor(t*14);
 const rnd=k=>{const v=Math.sin((sd*131+k*977)*12.9898)*43758.5453;return v-Math.floor(v)};
 ctx.globalAlpha=alpha;
 ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.ellipse(x+2,y+r*0.78,r*0.92,r*0.38,0,0,7);ctx.fill();
 let g=ctx.createRadialGradient(x,y,r*0.5,x,y,r*(2+0.4*ch));g.addColorStop(0,'rgba(80,210,255,'+(0.22+0.2*ch)+')');g.addColorStop(1,'rgba(80,210,255,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*(2+0.4*ch),0,7);ctx.fill();
 ctx.save();ctx.translate(x,y);ctx.rotate(-t*0.7); // runa triangular de mago
 ctx.strokeStyle='rgba(170,235,255,.75)';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(0,0,r*1.32,0,7);ctx.stroke();
 for(let k=0;k<2;k++){ctx.beginPath();for(let i=0;i<=3;i++){const a=i*2.0944+k*Math.PI/3*3;ctx.lineTo(Math.cos(a)*r*1.32,Math.sin(a)*r*1.32)}ctx.stroke()}
 ctx.restore();
 g=ctx.createRadialGradient(x-r*0.3,y-r*0.35,r*0.1,x,y,r);g.addColorStop(0,'#c9f6ff');g.addColorStop(0.45,e.color);g.addColorStop(1,'#0e3f78');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
 ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.clip();ctx.translate(x,y);ctx.rotate(t*1.1); // remolino de nube dentro del orbe
 ctx.lineCap='round';for(let i=0;i<3;i++){ctx.rotate(2.0944);ctx.strokeStyle='rgba(255,255,255,'+(0.5-0.1*i)+')';ctx.lineWidth=3-0.5*i;ctx.beginPath();ctx.arc(r*0.35,0,r*0.55,Math.PI*0.9,Math.PI*1.9);ctx.stroke()}
 ctx.restore();
 const n=2+Math.round(ch*3);ctx.lineCap='round';ctx.lineJoin='round'; // arcos eléctricos que saltan alrededor
 for(let i=0;i<n;i++){const a0=rnd(i)*6.283,L=r*(0.5+0.5*rnd(i+9));let px=x+Math.cos(a0)*r,py=y+Math.sin(a0)*r;
  ctx.strokeStyle='rgba(230,250,255,'+(0.55+0.4*rnd(i+3))+')';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(px,py);
  for(let k=1;k<=4;k++){const d=k/4,ax=a0+(rnd(i*7+k)-0.5)*0.9;ctx.lineTo(x+Math.cos(ax)*(r+L*d),y+Math.sin(ax)*(r+L*d))}ctx.stroke()}
 ctx.strokeStyle='rgba(215,248,255,.9)';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(x,y,r-0.9,0,7);ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.ellipse(x-r*0.38,y-r*0.42,r*0.2,r*0.1,-0.7,0,7);ctx.fill();
 orbTail(e,'rgba(5,40,90,.9)');
}
// ---- Osario: orbe de hueso (cuerpo marfil agrietado, anillo de vértebras y llama de alma que se aviva al cargar el rayo) ----
function boneOrb(e,alpha){
 const t=performance.now()/1000,r=e.r,x=e.x,y=e.y,sk=player.sk,hot=sk&&sk.ph&&sk.ph!=='idle'?1:0,pu=0.5+0.5*Math.sin(t*3);
 ctx.globalAlpha=alpha;
 ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.ellipse(x+2,y+r*0.78,r*0.92,r*0.38,0,0,7);ctx.fill();
 let g=ctx.createRadialGradient(x,y,r*0.5,x,y,r*2);g.addColorStop(0,'rgba(120,200,255,'+(0.12+0.08*pu+0.22*hot)+')');g.addColorStop(1,'rgba(120,200,255,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*2,0,7);ctx.fill();
 ctx.save();ctx.translate(x,y);ctx.rotate(t*0.5); // anillo de vértebras
 for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);ctx.fillStyle='#e8e2d0';ctx.strokeStyle='#5a5a66';ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(r*1.3,0,3.6,2.6,0,0,7);ctx.fill();ctx.stroke()}
 ctx.restore();
 g=ctx.createRadialGradient(x-r*0.3,y-r*0.35,r*0.1,x,y,r);g.addColorStop(0,'#f6f1e2');g.addColorStop(0.5,'#b9bfd2');g.addColorStop(0.85,e.color);g.addColorStop(1,'#3a4668');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
 ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.clip();ctx.translate(x,y); // grietas de hueso
 ctx.strokeStyle='rgba(50,55,80,.6)';ctx.lineWidth=1.3;ctx.beginPath();
 ctx.moveTo(-r*0.9,-r*0.5);ctx.lineTo(-r*0.45,-r*0.35);ctx.lineTo(-r*0.5,-r*0.05);ctx.lineTo(-r*0.1,0.1*r);
 ctx.moveTo(r*0.9,r*0.4);ctx.lineTo(r*0.5,r*0.25);ctx.lineTo(r*0.55,-r*0.1);
 ctx.moveTo(-r*0.2,r*0.95);ctx.lineTo(-r*0.1,r*0.55);ctx.lineTo(r*0.2,r*0.4);ctx.stroke();
 ctx.restore();
 const fg=ctx.createRadialGradient(x,y,0,x,y,r*0.75);fg.addColorStop(0,'rgba(190,240,255,'+(0.35+0.25*pu+0.3*hot)+')');fg.addColorStop(1,'rgba(120,200,255,0)'); // llama de alma
 ctx.fillStyle=fg;ctx.beginPath();ctx.arc(x,y,r*0.75,0,7);ctx.fill();
 ctx.strokeStyle='rgba(240,236,220,.9)';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(x,y,r-0.9,0,7);ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.ellipse(x-r*0.38,y-r*0.42,r*0.2,r*0.1,-0.7,0,7);ctx.fill();
 orbTail(e,'rgba(30,36,64,.9)');
}
function splitMitosis(q){
 const base=ENEMIES.mitosisMini,n=wave,t=Object.assign({},base,{speed:base.speed*Math.min(1.35,1+(n-1)*0.025),dmg:Math.round(base.dmg*(1+(n-1)*0.05))}),hp=Math.max(8,Math.round(q.health.max*0.3)),a0=Math.random()*6.283;
 for(let k=0;k<2;k++){const a=a0+k*Math.PI,d=q.r*0.9;let px=clamp(q.x+Math.cos(a)*d,t.r,WW-t.r),py=clamp(q.y+Math.sin(a)*d,t.r,WH-t.r);if(!freeSpot(px,py,t.r)){px=q.x;py=q.y}
  enemies.push(initEnemy({k:'mitosisMini',t,x:px,y:py,r:t.r,color:t.color,health:mkHealth(hp),atk:0,wander:Math.random()*6.283,wt:0,los:false,losT:Math.random()*0.2,sx:px,sy:py,sT:0.5,nudge:0,ndir:1,strafe:1}));
  burst(px,py,'#8cff9a',5)}
 rings.push({x:q.x,y:q.y,t:0,max:0.3,r0:q.r*0.5,r1:q.r*1.8,col:'160,255,170',w:3});
}
// ---- Mitosis: esfera morada con núcleos verdes (3 el original, 1 las divisiones) ----
function mitosisOrb(e,alpha){
 const t=performance.now()/1000,mini=e.t.mini,r=e.r*(1+0.04*Math.sin(t*3+e.x*0.01)),x=e.x,y=e.y;
 ctx.globalAlpha=alpha;
 ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.ellipse(x+2,y+r*0.78,r*0.92,r*0.38,0,0,7);ctx.fill();
 let g=ctx.createRadialGradient(x-r*0.3,y-r*0.35,r*0.1,x,y,r);g.addColorStop(0,mini?'#e2cdfa':'#d7b2f4');g.addColorStop(0.55,e.color);g.addColorStop(1,mini?'#6a3aa0':'#53208a');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
 ctx.strokeStyle='rgba(235,215,255,.7)';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(x,y,r-0.8,0,7);ctx.stroke(); // membrana
 const n=mini?1:3,nr=mini?r*0.36:r*0.26,orbit=mini?0:r*0.45;
 for(let i=0;i<n;i++){const a=t*0.6+i*2.0944+e.x*0.01,nx=x+Math.cos(a)*orbit,ny=y+Math.sin(a)*orbit; // núcleos verdes
  ctx.fillStyle='rgba(30,90,40,.5)';ctx.beginPath();ctx.arc(nx+1,ny+1.5,nr+1,0,7);ctx.fill();
  const ng=ctx.createRadialGradient(nx-nr*0.3,ny-nr*0.3,1,nx,ny,nr);ng.addColorStop(0,'#d6ffd9');ng.addColorStop(0.5,'#4fe06a');ng.addColorStop(1,'#1f9a3a');
  ctx.fillStyle=ng;ctx.beginPath();ctx.arc(nx,ny,nr,0,7);ctx.fill();ctx.strokeStyle='rgba(20,80,35,.7)';ctx.lineWidth=1;ctx.stroke()}
 ctx.fillStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.ellipse(x-r*0.4,y-r*0.45,r*0.16,r*0.08,-0.7,0,7);ctx.fill();
 const hf=e.health&&e.health.hitAt?1-(performance.now()-e.health.hitAt)/110:0;
 if(hf>0){ctx.fillStyle='rgba(255,255,255,'+0.75*hf+')';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
 if(!mini){ctx.fillStyle='#fff';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3;ctx.strokeStyle='rgba(50,15,90,.85)';const tx=Math.ceil(e.health.hp);ctx.strokeText(tx,x,y+r+10);ctx.fillText(tx,x,y+r+10)}
 ctx.globalAlpha=1;
}
// ---- Retoques ligeros de Orion, Ram y Ramattra (basados en sus fotos de selección) ----
function lightOrbEnd(e,x,y,r){ // destello al recibir daño + número de vida (igual que el orbe normal)
 const hf=e.health&&e.health.hitAt?1-(performance.now()-e.health.hitAt)/110:0;
 if(hf>0){ctx.fillStyle='rgba(255,255,255,'+0.75*hf+')';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
 ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle'; // el número va debajo para no tapar la cara
 ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.75)';const tx=Math.ceil(e.health.hp),ty=y+r+11;ctx.strokeText(tx,x,ty);ctx.fillStyle='#fff';ctx.fillText(tx,x,ty);ctx.globalAlpha=1}
function orionOrb(e,alpha){ // cuerpo oscuro con grietas de energía roja, hombrera de armadura carmesí y un ojo rojo brillante
 const t=performance.now()/1000,r=e.r,x=e.x,y=e.y,a=e.ang||0,pu=0.5+0.5*Math.sin(t*3),ca=Math.cos(a),sa=Math.sin(a);
 ctx.globalAlpha=alpha;ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.ellipse(x+2,y+r*0.78,r*0.92,r*0.38,0,0,7);ctx.fill();
 const g0=ctx.createRadialGradient(x,y,r*0.7,x,y,r*1.7);g0.addColorStop(0,'rgba(255,40,70,'+(0.16+0.08*pu)+')');g0.addColorStop(1,'rgba(255,40,70,0)');ctx.fillStyle=g0;ctx.beginPath();ctx.arc(x,y,r*1.7,0,7);ctx.fill();
 const g=ctx.createRadialGradient(x-r*0.3,y-r*0.35,r*0.1,x,y,r);g.addColorStop(0,'#4d5068');g.addColorStop(0.6,'#1f212d');g.addColorStop(1,'#0b0c12');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
 ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.clip();ctx.translate(x,y);ctx.rotate(a);ctx.lineJoin='round'; // grietas de energía
 for(const[w,c]of[[3.4,'rgba(255,40,70,'+(0.22+0.12*pu)+')'],[1.3,'rgba(255,130,140,.95)']]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();
  ctx.moveTo(-r*0.95,-r*0.2);ctx.lineTo(-r*0.5,-r*0.1);ctx.lineTo(-r*0.38,r*0.25);ctx.lineTo(-r*0.05,r*0.4);
  ctx.moveTo(-r*0.5,-r*0.1);ctx.lineTo(-r*0.3,-r*0.55);ctx.moveTo(-r*0.2,r*0.95);ctx.lineTo(-r*0.15,r*0.6);ctx.stroke()}
 ctx.restore();
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.lineJoin='round'; // hombrera / brazo blindado en el lado derecho
 for(const[ang,len,w]of[[1.05,r*0.5,r*0.2],[1.45,r*0.62,r*0.24],[1.85,r*0.48,r*0.2]]){const bx=Math.cos(ang)*r*0.8,by=Math.sin(ang)*r*0.8;ctx.fillStyle='#b8142c';ctx.strokeStyle='#2a0610';ctx.lineWidth=1.4;
  ctx.beginPath();ctx.moveTo(bx-Math.sin(ang)*w,by+Math.cos(ang)*w);ctx.lineTo(Math.cos(ang)*(r*0.8+len),Math.sin(ang)*(r*0.8+len));ctx.lineTo(bx+Math.sin(ang)*w,by-Math.cos(ang)*w);ctx.closePath();ctx.fill();ctx.stroke()}
 ctx.restore();
 ctx.strokeStyle='rgba(230,40,60,.85)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r-0.8,0,7);ctx.stroke();
 const ex=x+ca*r*0.4,ey=y+sa*r*0.4,eg=ctx.createRadialGradient(ex,ey,0,ex,ey,r*0.5);eg.addColorStop(0,'rgba(255,70,90,'+(0.7+0.2*pu)+')');eg.addColorStop(1,'rgba(255,70,90,0)'); // ojo rojo
 ctx.fillStyle=eg;ctx.beginPath();ctx.arc(ex,ey,r*0.5,0,7);ctx.fill();
 ctx.fillStyle='#ffd0d4';ctx.beginPath();ctx.ellipse(ex,ey,r*0.2,r*0.07,a+1.5708,0,7);ctx.fill();
 ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.ellipse(x-r*0.4,y-r*0.45,r*0.18,r*0.08,-0.7,0,7);ctx.fill();
 lightOrbEnd(e,x,y,r)}
function ramOrb(e,alpha){ // orbe verde con el pelo rosa, la diadema blanca con flor y algo de volantes (las alas de viento las dibuja drawWindRam encima)
 const t=performance.now()/1000,r=e.r,x=e.x,y=e.y,a=e.ang||0;
 ctx.globalAlpha=alpha;ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.ellipse(x+2,y+r*0.78,r*0.92,r*0.38,0,0,7);ctx.fill();
 ctx.strokeStyle=shade(e.color,0.35,0.6);ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,r+5,0,7);ctx.stroke();
 const g=ctx.createRadialGradient(x-r*0.3,y-r*0.35,r*0.1,x,y,r);g.addColorStop(0,'#a8f7cf');g.addColorStop(0.6,'#58dc9a');g.addColorStop(1,'#2a9a66');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.lineJoin='round';ctx.lineCap='round';
 ctx.fillStyle='#2a2f3a';ctx.beginPath();ctx.ellipse(-r*0.62,0,r*0.36,r*0.62,0,0,7);ctx.fill(); // vestido negro asomando por detrás
 ctx.fillStyle='#f5f0f5';for(let i=-2;i<=2;i++){ctx.beginPath();ctx.arc(-r*0.86,i*r*0.2,r*0.12,0,7);ctx.fill()} // volantes blancos
 const sw=Math.sin(t*2)*0.04;ctx.rotate(sw);
 const hg=ctx.createRadialGradient(-r*0.05,-r*0.1,r*0.05,0,0,r*0.62);hg.addColorStop(0,'#ffc2d6');hg.addColorStop(1,'#ef7fa6'); // pelo rosa corto
 ctx.fillStyle=hg;ctx.strokeStyle='#b44a74';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(-r*0.05,0,r*0.6,0,7);ctx.fill();ctx.stroke();
 ctx.strokeStyle='rgba(180,70,115,.55)';ctx.lineWidth=1;for(let i=0;i<5;i++){const q=-0.9+i*0.45;ctx.beginPath();ctx.moveTo(-r*0.05+Math.cos(q+3.14)*r*0.1,Math.sin(q+3.14)*r*0.1);ctx.lineTo(-r*0.05+Math.cos(q+3.14)*r*0.56,Math.sin(q+3.14)*r*0.56);ctx.stroke()}
 ctx.strokeStyle='#fff';ctx.lineWidth=r*0.14;ctx.beginPath();ctx.arc(-r*0.05,0,r*0.5,-0.85,0.85);ctx.stroke(); // diadema blanca
 ctx.strokeStyle='#d8c6dc';ctx.lineWidth=1;ctx.beginPath();ctx.arc(-r*0.05,0,r*0.57,-0.85,0.85);ctx.stroke();
 const fx=r*0.28,fy=-r*0.42;ctx.fillStyle='#fff';ctx.strokeStyle='#b58ac0';ctx.lineWidth=1; // flor de la diadema
 for(let i=0;i<5;i++){const q=i*1.2566;ctx.beginPath();ctx.ellipse(fx+Math.cos(q)*r*0.1,fy+Math.sin(q)*r*0.1,r*0.09,r*0.065,q,0,7);ctx.fill();ctx.stroke()}
 ctx.fillStyle='#7ee0a8';ctx.beginPath();ctx.arc(fx,fy,r*0.05,0,7);ctx.fill();
 ctx.restore();
 ctx.strokeStyle='rgba(235,255,245,.55)';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(x,y,r-0.8,0,7);ctx.stroke();
 lightOrbEnd(e,x,y,r)}
function ramattraOrb(e,alpha){ // armadura oscura con ribetes dorados, capa, máscara omnic clara con visor morado y fragmentos de energía orbitando
 const t=performance.now()/1000,r=e.r,x=e.x,y=e.y,a=e.ang||0,pu=0.5+0.5*Math.sin(t*4);
 ctx.globalAlpha=alpha;ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.ellipse(x+2,y+r*0.78,r*0.92,r*0.38,0,0,7);ctx.fill();
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle='#8a6a3c';ctx.strokeStyle='#3a2a14';ctx.lineWidth=1.5;ctx.lineJoin='round'; // capa por detrás
 ctx.beginPath();ctx.moveTo(-r*0.3,-r*0.85);ctx.quadraticCurveTo(-r*1.5,-r*0.5+Math.sin(t*2.4)*r*0.08,-r*1.55,Math.sin(t*2.4+1)*r*0.12);ctx.quadraticCurveTo(-r*1.5,r*0.5,-r*0.3,r*0.85);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
 const g=ctx.createRadialGradient(x-r*0.3,y-r*0.35,r*0.1,x,y,r);g.addColorStop(0,'#5a4a78');g.addColorStop(0.6,'#2a1d44');g.addColorStop(1,'#0f0a1c');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
 ctx.strokeStyle='#d9b45c';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r-1,0,7);ctx.stroke(); // ribete dorado
 ctx.strokeStyle='rgba(190,100,255,'+(0.35+0.25*pu)+')';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,r*0.72,a+1.7,a+4.6);ctx.stroke();
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.lineJoin='round'; // máscara omnic
 ctx.fillStyle='#ece3cd';ctx.strokeStyle='#6a5430';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(r*0.28,0,r*0.48,r*0.4,0,0,7);ctx.fill();ctx.stroke();
 ctx.fillStyle='#d9b45c';ctx.beginPath();ctx.moveTo(r*0.0,0);ctx.lineTo(r*0.7,-r*0.06);ctx.lineTo(r*0.7,r*0.06);ctx.closePath();ctx.fill(); // cresta
 ctx.fillStyle='#b66cff';for(const sg of[-1,1]){ctx.beginPath();ctx.ellipse(r*0.38,sg*r*0.17,r*0.12,r*0.05,sg*-0.3,0,7);ctx.fill()}
 ctx.fillStyle='rgba(255,255,255,.55)';for(const sg of[-1,1]){ctx.beginPath();ctx.ellipse(r*0.4,sg*r*0.17,r*0.05,r*0.02,0,0,7);ctx.fill()}
 ctx.restore();
 for(let i=0;i<3;i++){const q=t*1.6+i*2.094,px=x+Math.cos(q)*(r+9),py=y+Math.sin(q)*(r+9); // fragmentos orbitando
  ctx.save();ctx.translate(px,py);ctx.rotate(q+t);ctx.fillStyle='#8a3cff';ctx.strokeStyle='#e6c8ff';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(4,0);ctx.lineTo(0,-2.6);ctx.lineTo(-4,0);ctx.lineTo(0,2.6);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
 lightOrbEnd(e,x,y,r)}
function orb(e,alpha){
 if(e.t&&e.t.mitosis){mitosisOrb(e,alpha);return}
 if(e===player&&charId==='pulse'){frostOrb(e,alpha);return}
 if(e===player&&charId==='choso'){bloodOrb(e,alpha);return}
 if(e===player&&charId==='blast'){bladeOrb(e,alpha);return}
 if(e===player&&charId==='itadori'){impactOrb(e,alpha);return}
 if(e===player&&charId==='storm'){stormOrb(e,alpha);return}
 if(e===player&&charId==='osario'){boneOrb(e,alpha);return}
 if(e===player&&charId==='jotaro'){guardOrb(e,alpha);return}
 if(e===player&&charId==='reaper'){reaperOrb(e,alpha);return}
 if(e===player&&charId==='barbablanca'){beardOrb(e,alpha);return}
 if(e===player&&charId==='undyne'){undyneOrb(e,alpha);return}
 if(e===player&&charId==='orion'){orionOrb(e,alpha);return}
 if(e===player&&charId==='ram'){ramOrb(e,alpha);return}
 if(e===player&&charId==='ramattra'){ramattraOrb(e,alpha);return}
 if(e===player&&charId==='steve'){steveOrb(e,alpha);return}
 ctx.globalAlpha=alpha;
 ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.ellipse(e.x+2,e.y+e.r*0.78,e.r*0.92,e.r*0.38,0,0,7);ctx.fill();
 if(e===player){ctx.strokeStyle=shade(e.color,0.35,0.6);ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(e.x,e.y,e.r+5,0,7);ctx.stroke()}
 ctx.fillStyle=e.color;ctx.beginPath();ctx.arc(e.x,e.y,e.r,0,7);ctx.fill();
 const hf=e.health&&e.health.hitAt?1-(performance.now()-e.health.hitAt)/110:0;
 if(hf>0){ctx.fillStyle='rgba(255,255,255,'+0.75*hf+')';ctx.beginPath();ctx.arc(e.x,e.y,e.r,0,7);ctx.fill()}
 ctx.fillStyle='#fff';ctx.font='bold '+(e.r>24?16:e.r>15?13:11)+'px system-ui';
 ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillText(e.immortal?'∞':Math.ceil(e.health.hp),e.x,e.y+1);
 ctx.globalAlpha=1;
}
// ---- Habilidad de Emilia: picos de hielo ----
const SLOTS=[[32,58],[-32,58],[66,32],[-66,32]]; // [lateral, atrás]: arco detrás del personaje, según el boceto
const parts=[]; // partículas de impacto (máx. 120)
const kfx=[]; // efectos de eliminación de la tienda (v85)
const totem={used:false,iv:0,at:-1}; // reliquia Tótem (v87): used = ya revivió en esta partida · iv = invulnerabilidad restante · at = inicio de la animación
function burst(x,y,color,n){for(let i=0;i<n&&parts.length<120*Q.p;i++){const a=Math.random()*6.283,s=60+Math.random()*100,m=0.25+Math.random()*0.2;
 parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:m,max:m,color,s:2+Math.random()*2})}} // 2 por lado del personaje
function slotPos(i){const a=player.ang,[l,b]=SLOTS[i];return[player.x-Math.sin(a)*l-Math.cos(a)*b,player.y+Math.cos(a)*l-Math.sin(a)*b]}
const aimFrom=(x,y)=>Math.atan2(mouse.y+cam.y-y,mouse.x+cam.x-x); // dirección desde un punto hacia el cursor
function fireSpike(i){stats.shots++;sfxIceShot();const c=CHARS[charId].ab,[x,y]=slotPos(i),a=aimFrom(x,y);
 bullets.push({x,y,vx:Math.cos(a)*c.speed,vy:Math.sin(a)*c.speed,life:c.range/c.speed,dmg:c.dmg,r:c.r,color:'#bfe9ff',spike:true,ang:a})}
// ---- Pasiva de Emilia: compañero de hielo (dispara minipicos a enemigos cercanos con la cadencia de Emilia) ----
function compInterval(){const A=CHARS[charId].ab,C=CHARS[charId].comp,cycle=A.count*A.genDelay+(A.count-1)*A.launchDelay+A.rechargeDelay;return cycle/A.count/C.as} // misma cadencia que los picos de Emilia
function updateComp(dt){
 const p=player.cp;if(!p)return;const C=CHARS[charId].comp;
 p.a+=dt*1.7;if(p.kick>0)p.kick-=dt;
 let tx=player.x+Math.cos(p.a)*C.orbit,ty=player.y+Math.sin(p.a)*C.orbit*0.8-8+Math.sin(p.a*2.6)*4;
 if(solidAt(tx,ty)){tx=player.x;ty=player.y-26}
 const f=1-Math.exp(-9*dt);p.x+=(tx-p.x)*f;p.y+=(ty-p.y)*f;
 p.cd-=dt;
 if(p.cd>0)return;
 let best=null,bd=C.range;
 for(const e of enemies){if(!e.health.alive)continue;const d=Math.hypot(e.x-p.x,e.y-p.y)-e.r;if(d<bd&&clearLine(p.x,p.y,e.x,e.y,2)){bd=d;best=e}}
 if(!best){p.cd=0;return}
 const a=Math.atan2(best.y-p.y,best.x-p.x);
 bullets.push({x:p.x+Math.cos(a)*8,y:p.y+Math.sin(a)*8,vx:Math.cos(a)*C.speed,vy:Math.sin(a)*C.speed,life:(C.range+60)/C.speed,dmg:C.dmg,r:C.r,color:'#dff4ff',mini:true});
 p.cd=compInterval();p.kick=0.1;sfxCompShot();
}
function drawComp(){
 const p=player.cp,t=performance.now()/1000,k=p.kick>0?p.kick/0.1:0;
 ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(p.x+1,p.y+9,6,2.5,0,0,7);ctx.fill();
 const g=ctx.createRadialGradient(p.x,p.y,1,p.x,p.y,16);g.addColorStop(0,'rgba(190,235,255,'+(0.4+0.3*k)+')');g.addColorStop(1,'rgba(120,200,255,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,16,0,7);ctx.fill();
 ctx.fillStyle='#e6f6ff';ctx.beginPath();ctx.arc(p.x,p.y,6+1.5*k,0,7);ctx.fill();
 ctx.strokeStyle='#6fc3ff';ctx.lineWidth=1.8;ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=1;ctx.beginPath();const r=9+Math.sin(t*6)*1;
 ctx.moveTo(p.x-r,p.y);ctx.lineTo(p.x+r,p.y);ctx.moveTo(p.x,p.y-r);ctx.lineTo(p.x,p.y+r);ctx.stroke();
 if(k>0){ctx.strokeStyle='rgba(255,255,255,'+k+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,6+10*(1-k),0,7);ctx.stroke()}
}
function updateAbility(dt){
 const a=player.ab;if(!a)return;const c=CHARS[charId].ab;
 dt*=c.as||1; // +22% de velocidad de ataque
 const L=player.ul,u=CHARS[charId].ult;
 for(let i=0;i<4;i++)if(a.fl[i]>0)a.fl[i]-=dt;
 if(L&&!zones.length&&L.charge>=u.max&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight)){L.charge=0;castZone()} // ulti: barra llena + Espacio / Q / Shift
 if(a.state==='charging'){ // genera 1 pico cada 0.35 s
  a.t+=dt;if(a.t>=c.genDelay){a.t=0;a.fl[a.gen]=0.3;sfxIceForm(a.gen);a.slots[a.gen++]=true;if(a.gen>=c.count)a.state='ready'}
 }else if(a.state==='ready'){
  if(mouse.down){a.state='launching';a.lt=0}
 }else if(a.state==='launching'){ // lanza de 1 en 1
  a.lt-=dt;
  if(a.lt<=0){const i=a.slots.indexOf(true);fireSpike(i);a.slots[i]=false;a.lt=c.launchDelay;
   if(!a.slots.includes(true)){a.state='wait';a.wt=c.rechargeDelay}}
 }else if(a.state==='wait'){ // 0.5 s tras el último, vuelve a cargar
  a.wt-=dt;if(a.wt<=0){a.state='charging';a.gen=0;a.t=0}
 }
}
function spikePath(){ctx.beginPath();ctx.moveTo(24,0);ctx.lineTo(4,-7);ctx.lineTo(-10,-5);ctx.lineTo(-5,0);ctx.lineTo(-10,5);ctx.lineTo(4,7);ctx.closePath()}
function drawSpike(x,y,a,s,build=1,dim=false){ // pico de hielo; build 0..1 = construccion (de la cola a la punta)
 const e=smooth(Math.max(0,Math.min(1,build)));
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s,s);
 if(dim){ctx.globalAlpha*=0.35;spikePath();ctx.fillStyle='#4a5870';ctx.fill();ctx.restore();return}
 ctx.save();ctx.scale(1.4,1.4);spikePath();ctx.fillStyle='rgba(140,210,255,'+0.16*(0.3+0.7*e)+')';ctx.fill();ctx.restore(); // halo
 if(build<1){spikePath();ctx.setLineDash([3,3]);ctx.strokeStyle='rgba(180,230,255,'+0.6*(1-e)+')';ctx.lineWidth=1;ctx.stroke();ctx.setLineDash([])} // plano de la pieza completa
 const xf=-12+38*e; // frontera de construccion
 ctx.save();ctx.beginPath();ctx.rect(-14,-10,xf+14,20);ctx.clip();
 spikePath();const g=ctx.createLinearGradient(-10,0,24,0);g.addColorStop(0,'#5fb4f5');g.addColorStop(0.55,'#b9e6ff');g.addColorStop(1,'#f4fcff');ctx.fillStyle=g;ctx.fill();
 ctx.fillStyle='rgba(255,255,255,.4)';ctx.beginPath();ctx.moveTo(24,0);ctx.lineTo(4,-7);ctx.lineTo(-10,-5);ctx.lineTo(-5,0);ctx.closePath();ctx.fill(); // faceta clara
 ctx.fillStyle='rgba(40,120,210,.3)';ctx.beginPath();ctx.moveTo(24,0);ctx.lineTo(4,7);ctx.lineTo(-10,5);ctx.lineTo(-5,0);ctx.closePath();ctx.fill(); // faceta oscura
 ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(24,0);ctx.lineTo(-5,0);ctx.stroke(); // arista central
 ctx.strokeStyle='#fff';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(17,-1.8);ctx.lineTo(5,-4.8);ctx.stroke(); // brillo
 spikePath();ctx.strokeStyle='rgba(225,247,255,.95)';ctx.lineWidth=1.2;ctx.stroke();
 ctx.restore();
 if(build<1){ // linea brillante de construccion + chispas
  ctx.strokeStyle='rgba(255,255,255,'+(1-0.4*e)+')';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(xf,-8);ctx.lineTo(xf,8);ctx.stroke();
  ctx.fillStyle='rgba(230,248,255,.9)';ctx.fillRect(xf+3,-8-2*(1-e),2,2);ctx.fillRect(xf+5,7+2*(1-e),2,2);ctx.fillRect(xf+1,-3,1.5,1.5);
 }else{ // destello que titila en la punta
  const tw=0.5+0.5*Math.sin(performance.now()/160+x*0.05),r=2+3*tw;
  ctx.strokeStyle='rgba(255,255,255,'+(0.5+0.5*tw)+')';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(21-r,-1.5);ctx.lineTo(21+r,-1.5);ctx.moveTo(21,-1.5-r);ctx.lineTo(21,-1.5+r);ctx.stroke();
 }
 ctx.restore();
}
function drawSpikes(){const a=player.ab;
 a.slots.forEach((on,i)=>{if(on){const[p,q]=slotPos(i);drawSpike(p,q,aimFrom(p,q),1);
  if(a.fl[i]>0){const k=a.fl[i]/0.3;ctx.strokeStyle='rgba(230,248,255,'+0.8*k+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p,q,8+16*(1-k),0,7);ctx.stroke()}}}); // aro al completarse
 if(a.state==='charging'&&a.gen<4){const[p,q]=slotPos(a.gen);drawSpike(p,q,aimFrom(p,q),1,a.t/CHARS[charId].ab.genDelay)}}
// ---- SONIDOS de Emilia: hielo y escarcha sintetizados con Web Audio (sin archivos) ----
let sfxCtx=null,sfxOut=null,sfxNoise=null;const sfxLast={};
function sfxInit(){
 if(sfxCtx){if(sfxCtx.state==='suspended')sfxCtx.resume().catch(()=>{});return sfxCtx}
 try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
  sfxCtx=new AC();const comp=sfxCtx.createDynamicsCompressor();sfxOut=sfxCtx.createGain();sfxOut.gain.value=0.55;sfxOut.connect(comp);comp.connect(sfxCtx.destination);
  const n=sfxCtx.sampleRate,b=sfxCtx.createBuffer(1,n,n),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;sfxNoise=b;
 }catch(e){sfxCtx=null}
 return sfxCtx}
addEventListener('pointerdown',sfxInit);addEventListener('keydown',sfxInit);
function sfxOk(k,gap){const t=performance.now();if(sfxLast[k]&&t-sfxLast[k]<gap)return false;sfxLast[k]=t;return !!sfxInit()&&sfxCtx.state==='running'}
function sfxTone(f0,f1,dur,vol,type='sine',delay=0){ // tono con caída/subida de frecuencia y envolvente corta
 const c=sfxCtx,t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();
 o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
 g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(0.01,dur*0.2));g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 o.connect(g);g.connect(sfxOut);o.start(t);o.stop(t+dur+0.02)}
function sfxHiss(type,f0,f1,dur,vol,q=1,delay=0){ // ruido filtrado: crujido, soplo de escarcha
 const c=sfxCtx,t=c.currentTime+delay,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
 s.buffer=sfxNoise;s.playbackRate.value=0.8+Math.random()*0.4;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);if(f1!==f0)f.frequency.exponentialRampToValueAtTime(f1,t+dur);
 g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(0.012,dur*0.25));g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 s.connect(f);f.connect(g);g.connect(sfxOut);s.start(t,Math.random()*0.5,dur+0.05)}
const isEmilia=()=>charId==='pulse';
function sfxIceShot(){if(!isEmilia()||!sfxOk('shot',45))return;sfxHiss('bandpass',3200,7500,0.11,0.16,1.2);sfxTone(2300,1500,0.09,0.07,'triangle');sfxTone(900,450,0.07,0.05,'sine')} // pico lanzado: silbido helado
function sfxIceForm(i){if(!isEmilia()||!sfxOk('form',60))return;const f=1568*Math.pow(1.122,i);sfxTone(f,f,0.16,0.045);sfxTone(f*2.01,f*2.01,0.1,0.02)} // pico que se forma: campanilla de cristal
function sfxIceHit(){if(!isEmilia()||!sfxOk('hit',40))return;sfxHiss('highpass',5200,5200,0.07,0.1);sfxTone(2600,1700,0.08,0.05,'triangle');sfxTone(700,300,0.07,0.06)} // impacto: cristal que se astilla
function sfxCompShot(){if(!sfxOk('comp',90))return;sfxTone(3400,2600,0.05,0.025,'triangle')} // compañero: tic muy suave
function sfxFreeze(){if(!sfxOk('freeze',70))return;sfxHiss('bandpass',2400,900,0.16,0.2,2);sfxHiss('highpass',6000,6000,0.05,0.12);sfxTone(3136,3136,0.35,0.04,'sine',0.02);sfxTone(4200,4200,0.28,0.025,'sine',0.04);sfxTone(520,180,0.14,0.07)} // enemigo congelado: crujido y destello de hielo
function sfxThaw(){if(!sfxOk('thaw',80))return;for(let i=0;i<3;i++)sfxHiss('bandpass',2800+i*700,1500,0.045,0.09,3,i*0.045+Math.random()*0.02);sfxTone(1200,500,0.2,0.03,'sine',0.05)} // se descongela: crujidos secos
function sfxUlt(){if(!sfxOk('ult',300))return;
 sfxTone(260,45,1.1,0.22,'sine');sfxHiss('highpass',300,9000,1.3,0.22,0.7);sfxHiss('bandpass',1200,5200,0.9,0.12,1.5);
 [2093,2637,3136,4186,5274].forEach((f,i)=>{sfxTone(f,f,0.7,0.05,'sine',0.12+i*0.09);sfxTone(f*1.5,f*1.5,0.5,0.02,'triangle',0.14+i*0.09)})} // Cero Absoluto: caída grave, ráfaga helada y arpegio de cristales
function sfxZoneEnd(){if(!sfxOk('zend',300))return;sfxHiss('highpass',9000,1500,0.7,0.12,0.7);[4186,3136,2093,1568].forEach((f,i)=>sfxTone(f,f*0.97,0.35,0.035,'sine',i*0.07))} // el hielo se deshace: cristales que bajan
function sfxBloodShot(big){if(!sfxOk('bshot',40))return;sfxTone(big?260:340,big?90:140,big?0.2:0.13,big?0.2:0.14,'sine');sfxHiss('bandpass',big?900:1400,300,0.12,0.12,1.5);sfxTone(big?900:1100,500,0.06,0.04,'triangle')} // esfera de sangre: golpe húmedo y grave
function sfxBloodHit(){if(!sfxOk('bhit',45))return;sfxHiss('lowpass',1800,500,0.1,0.18);sfxTone(180,70,0.1,0.14,'sine')} // impacto: chapoteo
function sfxBloodFull(){if(!sfxOk('bfull',200))return;sfxTone(110,220,0.25,0.12,'sine');sfxTone(440,660,0.18,0.05,'triangle',0.05)} // medidor lleno: pulso que sube
function sfxBloodUlt(){if(!sfxOk('bult',300))return;sfxTone(300,50,0.7,0.2,'sine');sfxHiss('lowpass',2200,300,0.7,0.2,0.8);sfxTone(120,120,0.9,0.08,'sawtooth',0.1)} // lanzamiento: esfera pesada
function sfxBloodBurst(){if(!sfxOk('bburst',300))return;sfxTone(90,40,0.8,0.22,'sine');sfxHiss('highpass',500,6000,0.5,0.18,0.8);sfxTone(200,60,0.4,0.1,'sawtooth')} // la esfera se abre
function sfxBloodSpike(){if(!sfxOk('bspike',55))return;sfxHiss('bandpass',2400+Math.random()*1800,1200,0.07,0.07,2);sfxTone(700+Math.random()*500,250,0.07,0.035,'triangle')} // pico de sangre
