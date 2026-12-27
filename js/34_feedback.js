// ======================================================================
// ---- PULIDO DE FEEDBACK ----
// Sonido y efectos para lo que pasa en la partida y en los menús. No cambia daño, vida ni enemigos
// (lo único que toca el ritmo es la cámara lenta al caer un jefe).
// Para apagar todo: FB.on=false. Para bajar solo estos sonidos: FB.vol. Los demás números están en FB.
// Se engancha envolviendo: mkHealth, hurtPlayer, achKill, startWave, updateWaves, update, worldScale, draw,
// drawScreenFx, drawChargeBar, collectCoin, colSpawnBoss, colWin, drawWorldPost, reset y loop.

const FB={
 on:true,
 vol:1,            // volumen de los sonidos de este archivo (0 = sin sonido)
 low:0.3,          // fracción de vida desde la que suena el latido y late el borde rojo
 slowT:0.7,slow:0.35, // cámara lenta al caer un jefe: duración (s reales) y velocidad del mundo
 // COMBO: contador de bajas seguidas, siempre visible
 comboGap:3,       // s sin matar para que se corte
 comboStep:5,      // cada cuántas bajas sube el bonus de XP
 comboXp:0.1,      // XP extra por escalón (0.1 = +10%)
 comboXpMax:1      // tope del XP extra (1 = +100%, o sea XP doble en x50)
};

// estado (todo visual; se borra en reset)
let fbHurt=0,fbHeal=0,fbAlarm=0,fbFlash=0,fbSlow=0,fbBeat=0,fbMark=0,fbMarkKill=false,fbUltFull=false,
 fbHp=0,fbChain=0,fbChainT=0,fbPop=0,fbDead=false,fbLv=0,fbLast=performance.now();
const fbArcs=[],fbFly=[],fbConf=[],fbRipples=[];

// ---- sonidos ----
const fbT=(f0,f1,dur,vol,type,delay)=>{if(FB.vol>0)sfxTone(f0,f1,dur,vol*FB.vol,type,delay)};
const fbH=(type,f0,f1,dur,vol,q,delay)=>{if(FB.vol>0)sfxHiss(type,f0,f1,dur,vol*FB.vol,q,delay)};
const FBS={
 hit(big){if(!sfxOk('fbhit',55))return;fbT(big?210:320+Math.random()*60,big?90:180,0.05,big?0.09:0.045,'triangle');if(big)fbH('lowpass',2200,500,0.07,0.08,1)},
 kill(n){if(!sfxOk('fbkill',40))return;const f=300*Math.pow(1.09,Math.min(10,n));fbT(f,f*2.1,0.08,0.07,'square');fbH('bandpass',1500,500,0.09,0.09,1.2)},
 hurt(big){if(!sfxOk('fbhurt',120))return;fbT(big?190:240,big?55:100,big?0.22:0.13,big?0.2:0.12,'sawtooth');fbH('lowpass',1400,250,0.14,big?0.16:0.09,0.8)},
 beat(){if(!sfxOk('fbbeat',500))return;fbT(70,48,0.11,0.2);fbT(62,42,0.13,0.15,'sine',0.17)},
 heal(){if(!sfxOk('fbheal',200))return;[523,659,784].forEach((f,i)=>fbT(f,f,0.14,0.06,'triangle',i*0.06))},
 level(){if(!sfxOk('fblv',400))return;[523,659,784,1047].forEach((f,i)=>fbT(f,f*1.01,0.18,0.08,'triangle',i*0.08))},
 ult(){if(!sfxOk('fbult',600))return;fbT(440,880,0.22,0.09,'sawtooth');fbT(880,1320,0.3,0.06,'triangle',0.12);fbH('highpass',3000,8000,0.3,0.07,1)},
 wave(){if(!sfxOk('fbwave',800))return;fbT(196,196,0.16,0.07,'sawtooth');fbT(294,294,0.28,0.07,'sawtooth',0.15)},
 clear(){if(!sfxOk('fbclear',800))return;[659,784,988].forEach((f,i)=>fbT(f,f,0.2,0.07,'triangle',i*0.09))},
 alarm(){if(!sfxOk('fbalarm',1500))return;for(let i=0;i<3;i++){fbT(150,120,0.22,0.12,'square',i*0.28);fbT(75,60,0.26,0.14,'sine',i*0.28)}},
 boss(){if(!sfxOk('fbboss',600))return;fbT(110,35,0.8,0.24);fbH('lowpass',3000,200,0.7,0.22,0.8);[392,523,659,784].forEach((f,i)=>fbT(f,f,0.26,0.08,'triangle',0.3+i*0.1))},
 crowd(){if(!sfxOk('fbcrowd',1500))return;fbH('bandpass',700,1500,1.6,0.16,0.7);fbH('bandpass',1200,900,1.4,0.1,1,0.25);[523,659,784,1047,1319].forEach((f,i)=>fbT(f,f,0.22,0.08,'triangle',i*0.1))},
 death(){if(!sfxOk('fbdeath',900))return;[330,262,196,131].forEach((f,i)=>fbT(f,f*0.8,0.35,0.12,'sawtooth',i*0.18));fbH('lowpass',900,120,1,0.14,0.8)},
 hover(){if(!sfxOk('fbhov',45))return;fbT(900,1100,0.035,0.028,'triangle')},
 click(){if(!sfxOk('fbclk',60))return;fbT(520,780,0.07,0.07,'triangle');fbT(1040,1040,0.05,0.025,'sine',0.02)}
};
const fbBuzz=ms=>{if(cfg.touch&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}};

// ---- golpes a enemigos: sonido, chispas hacia afuera y marca en la mira ----
const _mkHealthFb=mkHealth;
mkHealth=function(n){
 const h=_mkHealthFb(n),od=h.damage;
 h.damage=function(v){
  const d=od.call(h,v),e=h.own;
  if(FB.on&&d>0&&e&&scene==='play'){const now=performance.now();
   if(!(now-h.fbAt<70)){h.fbAt=now;const big=d>=DN.big;FBS.hit(big);fbMark=Math.max(fbMark,0.12);if(!h.alive)fbMarkKill=true;else if(fbMark<=0.12)fbMarkKill=false;
    const a=Math.atan2(e.y-player.y,e.x-player.x),c=big?6:3;
    for(let i=0;i<c&&parts.length<120*Q.p;i++){const q=a+(Math.random()-0.5)*1.5,s=110+Math.random()*(big?220:120),m=0.14+Math.random()*0.12;
     parts.push({x:e.x+Math.cos(a)*e.r*0.7,y:e.y+Math.sin(a)*e.r*0.7,vx:Math.cos(q)*s,vy:Math.sin(q)*s,t:m,max:m,color:i%2?'#fff':e.color,s:2+Math.random()*(big?3:1.5)})}
    if(big)shake=Math.max(shake,3)}}
  return d};
 return h;
};

// ---- bajas: estallido, sonido que sube con la racha y jefe con cámara lenta ----
const _achKillFb=achKill;
achKill=function(q){
 _achKillFb(q);
 if(!FB.on||scene!=='play')return;
 fbChain=fbChainT>0?fbChain+1:1;fbChainT=FB.comboGap;fbPop=1;
 {const x=comboBonus(fbChain);if(x>0)giveXp(Math.round(q.t.score*x))} // la XP normal ya se dio en js/03; esto es el extra del combo
fbMark=0.2;fbMarkKill=true;
 rings.push({x:q.x,y:q.y,t:0,max:0.22,r0:q.r*0.5,r1:q.r+30,col:'255,255,255',w:4});
 FBS.kill(fbChain);
 const call=fbChain===5?['¡EN RACHA!','#ffe066',24]:fbChain===10?['¡MASACRE!','#ff9a3c',28]:fbChain===25?['¡IMPARABLE!','#ff4d8d',32]:fbChain===50?['¡LEYENDA!','#c77dff',36]:null;
 if(call&&dmgNums.length<55)dmgNums.push({x:player.x,y:player.y-58,n:call[0],t:1.1,color:call[1],sz:call[2]});
 if(q.bo&&!twinLeft(q)){fbSlow=FB.slowT;fbFlash=1;FBS.boss();fbBuzz([60,40,120]);
  for(let i=0;i<3;i++)rings.push({x:q.x,y:q.y,t:0,max:0.5+i*0.18,r0:q.r*0.3,r1:q.r+130+i*60,col:i===1?'255,255,255':'255,210,90',w:6-i})}
};
const _worldScaleFb=worldScale;
worldScale=function(){return _worldScaleFb()*(fbSlow>0?FB.slow:1)};

// ---- daño recibido: borde rojo y arco que señala de dónde vino ----
const _hurtPlayerFb=hurtPlayer;
hurtPlayer=function(n,src,own){
 const h=player.health,hp0=h.hp;
 _hurtPlayerFb(n,src,own);
 const d=hp0-h.hp;
 if(!FB.on||d<=0)return;
 const k=Math.min(1,d/(h.max*0.25));
 fbHurt=Math.max(fbHurt,0.35+0.65*k);fbHp=h.hp;
 const s=own||src;if(s&&fbArcs.length<6)fbArcs.push({a:Math.atan2(s.y-player.y,s.x-player.x),t:0,w:0.35+0.45*k});
 if(h.alive){FBS.hurt(k>0.6);fbBuzz(k>0.6?70:25)}
};

// ---- ulti lista ----
const _drawChargeBarFb=drawChargeBar;
drawChargeBar=function(u,charge){
 const full=charge>=u.max;
 if(FB.on&&full&&!fbUltFull&&scene==='play'&&player.health.alive){FBS.ult();
  rings.push({x:player.x,y:player.y,t:0,max:0.5,r0:player.r+90,r1:player.r+4,col:'255,255,255',w:3});
  rings.push({x:player.x,y:player.y,t:0,max:0.75,r0:player.r,r1:player.r+110,col:'255,213,74',w:6});
  if(dmgNums.length<55)dmgNums.push({x:player.x,y:player.y-50,n:'¡ULTI LISTA!',t:1.2,color:u.theme.name,sz:24})}
 fbUltFull=full;
 _drawChargeBarFb(u,charge);
};

// ---- oleadas y coliseo ----
const _startWaveFb=startWave;
startWave=function(n){
 _startWaveFb(n);
 if(fbChain>0)fbChainT=FB.comboGap; // barra llena para llegar a los enemigos nuevos
 if(!FB.on||scene!=='play')return;
 if(n%BOSS_EVERY===0){FBS.alarm();fbAlarm=1.6}else if(n>1)FBS.wave();
};
const _updateWavesFb=updateWaves;
updateWaves=function(dt){
 const was=wst,in0=colIn;_updateWavesFb(dt);
 if(FB.on&&!in0&&was==='fight'&&wst==='break'){FBS.clear();
  for(let i=0;i<22&&parts.length<120*Q.p;i++){const a=i/22*6.283,m=0.5+Math.random()*0.3;parts.push({x:player.x,y:player.y,vx:Math.cos(a)*(130+Math.random()*90),vy:Math.sin(a)*(130+Math.random()*90),t:m,max:m,color:i%2?'#6dff9c':'#ffd54a',s:3})}}
};
const _colSpawnBossFb=colSpawnBoss;
colSpawnBoss=function(){_colSpawnBossFb();if(FB.on){FBS.alarm();fbAlarm=1.6}};
const _colWinFb=colWin;
colWin=function(){
 _colWinFb();
 if(!FB.on)return;
 FBS.crowd();fbBuzz([40,40,40,40,100]);
 const cols=['#ffd54a','#ff4d8d','#7ef0ff','#6dff9c','#c58bff','#ffffff'];
 for(let i=0;i<Math.round(110*Q.p);i++)fbConf.push({x:Math.random()*W,y:-20-Math.random()*220,vx:(Math.random()-0.5)*90,vy:90+Math.random()*150,a:Math.random()*6.283,va:(Math.random()-0.5)*14,w:5+Math.random()*5,col:cols[i%cols.length],t:0});
 if(coinsOn())for(let i=0;i<COL.prize;i++)fbFly.push({x:W/2+(Math.random()-0.5)*120,y:H/2-60+(Math.random()-0.5)*80,t:-i*0.05});
};
const _collectCoinFb=collectCoin;
collectCoin=function(c){
 _collectCoinFb(c);
 if(FB.on&&fbFly.length<40)fbFly.push({x:c.x-cam.x,y:c.y-cam.y,t:0});
};

// ---- reloj propio (tiempo real): corre aunque el juego esté en hit-stop ----
function fbStep(dt){
 fbHurt=Math.max(0,fbHurt-dt*2.2);fbHeal=Math.max(0,fbHeal-dt*2);fbAlarm=Math.max(0,fbAlarm-dt);fbFlash=Math.max(0,fbFlash-dt*3.5);
 fbSlow=Math.max(0,fbSlow-dt);fbMark=Math.max(0,fbMark-dt);fbPop=Math.max(0,fbPop-dt*5);
 // el combo no se vacía en menús, al elegir carta ni en el descanso entre oleadas
 if(fbChainT>0&&fbInPlay()&&!(mode!=='test'&&wst==='break')&&(fbChainT-=dt)<=0)fbChain=0;
 for(let i=fbArcs.length-1;i>=0;i--)if((fbArcs[i].t+=dt)>=0.6)fbArcs.splice(i,1);
 for(let i=fbFly.length-1;i>=0;i--)if((fbFly[i].t+=dt)>=0.55)fbFly.splice(i,1);
 for(let i=fbConf.length-1;i>=0;i--){const p=fbConf[i];p.t+=dt;p.x+=(p.vx+Math.sin(p.t*3+p.a)*40)*dt;p.y+=p.vy*dt;p.a+=p.va*dt;if(p.y>H+20||p.t>4)fbConf.splice(i,1)}
}
const _updateFb=update;
update=function(rdt){
 _updateFb(rdt);
 if(!FB.on)return;
 const h=player.health;
 if(!h.alive){if(!fbDead){fbDead=true;FBS.death();fbBuzz(200);fbHurt=1}return}
 if(h.hp-fbHp>=5&&fbHp>0){fbHeal=1;FBS.heal()} // curación de golpe (botiquín, poción...); la regeneración de a poco no cuenta
 fbHp=h.hp;
 const lv=lvOf(charId).lv;if(fbLv&&lv>fbLv)FBS.level();fbLv=lv;
 if(h.hp<h.max*FB.low&&wst!=='break'){if((fbBeat-=rdt)<=0){fbBeat=0.95;FBS.beat()}}else fbBeat=0;
};

// ---- dibujo ----
const fbVigCache={};
function fbVignette(rgb,a){ // borde de color (se pinta una vez y después solo se estira: barato)
 if(a<=0.01)return;
 const c=fbVigCache[rgb]||(fbVigCache[rgb]=mk(240,150,x=>{const g=x.createRadialGradient(120,75,48,120,75,142);g.addColorStop(0,'rgba('+rgb+',0)');g.addColorStop(0.55,'rgba('+rgb+',.25)');g.addColorStop(1,'rgba('+rgb+',.85)');x.fillStyle=g;x.fillRect(0,0,240,150)}));
 ctx.globalAlpha=Math.min(1,a);ctx.drawImage(c,0,0,W,H);ctx.globalAlpha=1;
}
const _drawScreenFxFb=drawScreenFx;
drawScreenFx=function(){
 const h=player.health,t=performance.now()/1000;
 if(FB.on&&!over){
  if(h.alive&&h.hp<h.max*FB.low)fbVignette('220,20,40',0.18+0.24*Math.pow(Math.max(0,Math.sin(t*6.6)),3));
  fbVignette('230,20,40',fbHurt*0.75);
  fbVignette('60,230,120',fbHeal*0.55);
  if(fbAlarm>0)fbVignette('255,40,90',Math.min(1,fbAlarm)*(0.35+0.3*Math.sin(t*14)));
  if(fbFlash>0){ctx.fillStyle='rgba(255,246,220,'+0.55*fbFlash*fbFlash+')';ctx.fillRect(0,0,W,H)}
  if(h.alive){const sx=player.x-cam.x,sy=player.y-cam.y;ctx.save();ctx.lineCap='round';
   for(const q of fbArcs){const k=1-q.t/0.6,R=player.r+24+10*(1-k);ctx.globalAlpha=Math.min(1,k*1.6);
    ctx.strokeStyle='rgba(20,0,5,.8)';ctx.lineWidth=9;ctx.beginPath();ctx.arc(sx,sy,R,q.a-q.w,q.a+q.w);ctx.stroke();
    ctx.strokeStyle='#ff3b52';ctx.lineWidth=5;ctx.stroke()}
   ctx.restore()}
 }
 _drawScreenFxFb(); // los carteles quedan por encima de los bordes de color
};
const comboBonus=n=>Math.min(FB.comboXpMax,Math.floor(n/FB.comboStep)*FB.comboXp);
function drawCombo(){ // arriba a la derecha, debajo del minimapa
 const n=fbChain,x=W-16,y=162,w=120,f=n?Math.max(0,fbChainT/FB.comboGap):0,
  col=n>=50?'#c77dff':n>=25?'#ff4d8d':n>=10?'#ff9a3c':n>=5?'#ffe066':'#ffffff';
 ctx.save();ctx.globalAlpha=n?1:0.45;ctx.textAlign='right';ctx.textBaseline='alphabetic';ctx.lineJoin='round';ctx.strokeStyle='rgba(8,10,18,.85)';
 const txt=(s,px,py)=>{ctx.strokeText(s,px,py);ctx.fillStyle=col;ctx.fillText(s,px,py)};
 ctx.lineWidth=3;ctx.font='bold 11px system-ui';txt('COMBO',x,y);
 ctx.lineWidth=5;ctx.font='italic 900 '+Math.round(30+Math.min(10,n/5)+12*fbPop)+'px system-ui';txt('x'+n,x,y+38);
 ctx.fillStyle='rgba(8,10,18,.7)';ctx.fillRect(x-w,y+46,w,7);ctx.fillStyle=col;ctx.fillRect(x-w*f,y+46,w*f,7);
 const b=comboBonus(n);if(b>0&&mode==='survival'&&!team){ctx.lineWidth=3;ctx.font='bold 12px system-ui';txt('+'+Math.round(b*100)+'% XP',x,y+70)}
 ctx.restore();
}
const _drawFb=draw;
draw=function(){
 _drawFb();
 if(!FB.on)return;
 ctx.save();
 for(const p of fbConf){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.fillStyle=p.col;ctx.fillRect(-p.w/2,-p.w*0.3*Math.abs(Math.cos(p.a*1.7)),p.w,p.w*0.6*Math.abs(Math.cos(p.a*1.7))+1);ctx.restore()}
 if(!over){
  const tx=(cfg.touch?64:14)+6,ty=70;
  for(const c of fbFly){if(c.t<0)continue;const k=Math.min(1,c.t/0.55),q=k*k,x=c.x+(tx-c.x)*q,y=c.y+(ty-c.y)*q-Math.sin(k*3.1416)*46;
   ctx.fillStyle='#ffc933';ctx.strokeStyle='#8a5200';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,6-2*k,0,7);ctx.fill();ctx.stroke()}
  if(fbMark>0&&!cfg.touch&&!paused&&player.health.alive){const k=Math.min(1,fbMark/0.12),a=fbMarkKill?9:6,b=fbMarkKill?17:11;
   ctx.globalAlpha=k;ctx.lineCap='round';
   for(const pass of[['rgba(0,0,0,.7)',4.5],[fbMarkKill?'#ff4d5e':'#ffffff',2.2]]){ctx.strokeStyle=pass[0];ctx.lineWidth=pass[1];ctx.beginPath();
    for(const[dx,dy]of[[1,1],[1,-1],[-1,1],[-1,-1]]){ctx.moveTo(mouse.x+dx*a*0.7,mouse.y+dy*a*0.7);ctx.lineTo(mouse.x+dx*b*0.7,mouse.y+dy*b*0.7)}ctx.stroke()}}
 }
 ctx.restore();
 if(fbInPlay()&&player.health.alive)drawCombo();
};

// ---- separación rojo/cian al recibir golpes fuertes, sin fogonazo ----
// La de js/11 sumaba dos copias encima de la imagen entera (dejaba la pantalla casi blanca) y con la
// pantalla en alta resolución copiaba solo un recorte. Acá se mezcla: se oscurece la original en la
// misma proporción en que se suman las copias, así el brillo no cambia. No depende de FB.on.
const CH2=mk(W,H,()=>{}),chx2=CH2.getContext('2d');
function fbTint(c,x,col){x.globalCompositeOperation='copy';x.drawImage(cv,0,0,W,H);x.globalCompositeOperation='multiply';x.fillStyle=col;x.fillRect(0,0,W,H)}
const _drawWorldPostFb=drawWorldPost;
drawWorldPost=function(){
 const c=chroma;
 if(Q.fx&&c>0.03){const k=c*c,o=Math.round(2+8*k),a=Math.min(0.8,0.6*k+0.2);
  fbTint(CH,chx,'#ff0000');fbTint(CH2,chx2,'#00ffff');
  ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  ctx.globalCompositeOperation='lighter';ctx.drawImage(CH,-2*o,0,W+2*o,H);ctx.drawImage(CH2,0,0,W+2*o,H);ctx.restore()}
 chroma=0;_drawWorldPostFb();chroma=c; // el resto de los efectos queda igual
};

// ---- menús: sonido al pasar y al tocar, y una onda donde se hace clic ----
const fbInPlay=()=>scene==='play'&&!paused&&!upOffer&&!over&&!lb.open&&!bigMap.on;
cv.addEventListener('pointerdown',e=>{
 if(!FB.on||fbInPlay())return;
 const b=cv.getBoundingClientRect();fbRipples.push({x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height,t:0});FBS.click();
},true);
let fbSel='',fbHov='';
const _pillFb=pill;
let fbHovNow='';
pill=function(b,label,col,main,fs,al){if((al===undefined||al>0.9)&&inR(b))fbHovNow=b.x+','+b.y;_pillFb(b,label,col,main,fs,al)};
const _loopFb=loop;
loop=function(now){
 const dt=Math.min(0.05,Math.max(0,(now-fbLast)/1000));fbLast=now;
 fbHovNow='';
 if(!paused)fbStep(dt);
 _loopFb(now);
 if(!FB.on)return;
 // cambio de selección o de botón bajo el cursor
 const sel=fbInPlay()?'':[scene,mnSel,selected,playSel,mapSel,shopSel,shopTab,upSel].join('|');
 if(!fbInPlay()){
  if((fbSel&&sel!==fbSel&&sel.split('|')[0]===fbSel.split('|')[0])||(fbHovNow&&fbHovNow!==fbHov))FBS.hover();
 }
 fbSel=sel;fbHov=fbHovNow;
 for(let i=fbRipples.length-1;i>=0;i--){const r=fbRipples[i];if((r.t+=dt)>=0.35){fbRipples.splice(i,1);continue}
  const k=r.t/0.35;ctx.strokeStyle='rgba(255,255,255,'+0.7*(1-k)+')';ctx.lineWidth=3*(1-k)+0.5;ctx.beginPath();ctx.arc(r.x,r.y,6+30*easeOut(k),0,7);ctx.stroke()}
};

const _resetFb=reset;
reset=function(id){
 _resetFb(id);
 fbHurt=fbHeal=fbAlarm=fbFlash=fbSlow=fbBeat=fbMark=fbChain=fbChainT=0;fbUltFull=false;fbDead=false;fbHp=player.health.hp;fbLv=0;
 fbArcs.length=fbFly.length=fbConf.length=0;
};
