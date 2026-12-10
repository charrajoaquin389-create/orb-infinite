// ================= TRAGAPERRAS (v1) =================
// Se abre desde la tienda → pestaña «Cofres» → «Tragaperras». Juega con las monedas del juego (nunca dinero real).
// 3 carretes · 1 línea de pago (la del medio). RNG real: cada carrete elige su parada por separado con crypto.getRandomValues
// sobre una tira VIRTUAL (como las máquinas de verdad): los símbolos buenos tienen pocos "votos" y los que están justo al lado de ellos tienen más,
// así que los "casi" (el 7 asomando por arriba o por abajo) salen mucho más de lo que tocaría.
// RTP ≈ 86%: de cada 100 monedas apostadas, a la larga devuelve ~86. Se puede comprobar con slotSim(1e6) en la consola.
// Para tocar la dificultad: SL_PAY (multiplicadores), SL_VOTES (peso de cada símbolo) y SL_PART (premio de consolación).
const SL_N=24,SL_BASE=[0,1,2,0,1,3,0,2,1,5,0,1,2,0,4,1,0,3,2,1,0,5,1,2]; // 0 cereza · 1 limón · 2 campana · 3 estrella · 4 diamante · 5 siete
const SL_STRIP=[SL_BASE,SL_BASE.slice(5).concat(SL_BASE.slice(0,5)),SL_BASE.slice(11).concat(SL_BASE.slice(0,11))]; // cada carrete la tiene desfasada
const SL_VOTES=[9,8,6,4,3,2];
const SL_W=SL_STRIP.map(st=>st.map((s,i)=>{let v=SL_VOTES[s];const a=st[(i+SL_N-1)%SL_N],b=st[(i+1)%SL_N];if(s<4&&(a>=4||b>=4))v+=3;return v})); // vecinos de un premio gordo: más votos (los "casi")
const SL_PAY=[5,9,20,45,120,500],SL_PART=0.5; // ×apuesta por 3 iguales (cereza…siete) · cereza+cereza+cualquiera
const SL_BETS=[5,10,25,50,100,250];
const SL_COL=['#ff4d5e','#ffe14d','#ffc23d','#ffb338','#5fe0ff','#ff3b4f'];
const SL_L={x0:276,y0:166,cw:128,gap:12,ch:96};
const SL_SPIN={x:436,y:512,w:220,h:50},SL_BM={x:200,y:512,w:44,h:50},SL_BP={x:372,y:512,w:44,h:50},SL_AUTO={x:668,y:512,w:92,h:50},SL_BACK={x:24,y:536,w:120,h:40};
let slotOp=null;
function slRand(){try{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296}catch(e){return Math.random()}}
function slPick(r){const w=SL_W[r];let tot=0;for(const v of w)tot+=v;let x=slRand()*tot;for(let i=0;i<w.length;i++){if(x<w[i])return i;x-=w[i]}return w.length-1}
function slEval(stops,bet){const c=stops.map((s,r)=>SL_STRIP[r][s]);let m=0;
 if(c[0]===c[1]&&c[1]===c[2])m=SL_PAY[c[0]];else if(c[0]===0&&c[1]===0)m=SL_PART;
 return{c,mult:m,win:Math.floor(bet*m+1e-9)}}
function slotSim(n=1000000,bet=10){let paid=0,hit=0,ge=0;for(let i=0;i<n;i++){const r=slEval([slPick(0),slPick(1),slPick(2)],bet);paid+=r.win;if(r.win>0)hit++;if(r.win>=bet)ge++}
 return{rtp:+(paid/(n*bet)).toFixed(4),aciertos:+(hit/n).toFixed(4),ganaMasDeLoApostado:+(ge/n).toFixed(4)}}
function slotStart(){
 if(slotOp)return;let b=SL_BETS.indexOf(10);
 slotOp={bet:SL_BETS[b],ph:'idle',reels:[0,1,2].map(()=>({p:Math.floor(slRand()*SL_N),p0:0,D:0,dur:1,done:true,kick:0,lastI:0})),t0:0,res:null,bank:coinBank,auto:false,msg:'¡Girá y probá tu suerte!',msgCol:'#9aa1b1',msgT:performance.now(),rt:0,hist:[],parts:[],skip:false,lastFrame:performance.now(),near:false,streak:0};
 if(sfxOk('slopen',100)){sfxTone(520,780,0.14,0.06,'triangle');sfxTone(780,1170,0.18,0.05,'triangle',0.1)}}
function slotDeny(o,txt){o.msg=txt;o.msgCol='#ff8a8a';o.msgT=performance.now();o.auto=false;if(sfxOk('shopno',150))sfxTone(150,90,0.16,0.1,'square')}
function slotSpin(){const o=slotOp;if(!o||o.ph==='spin')return;
 if(!devOn&&coinBank<o.bet){slotDeny(o,'No te alcanza para apostar '+o.bet+'. Bajá la apuesta.');return}
 if(!devOn){coinBank-=o.bet;saveCoins()}
 o.bank=coinBank;o.parts.length=0;o.skip=false;
 const stops=[slPick(0),slPick(1),slPick(2)],res=slEval(stops,o.bet);res.stops=stops;
 const pair=res.c[0]===res.c[1],durs=[1.15,1.75,pair?4.2:2.35]; // si los dos primeros coinciden, el tercero tarda más: suspenso
 o.reels.forEach((R,r)=>{const p0=Math.round(R.p),delta=(((stops[r]-p0)%SL_N)+SL_N)%SL_N,k=Math.max(1,Math.ceil((durs[r]*22-delta)/SL_N));R.p0=p0;R.D=k*SL_N+delta;R.dur=durs[r];R.done=false;R.kick=0});
 o.res=res;o.anti=pair;o.ph='spin';o.t0=performance.now();o.msg='';
 if(!devOn&&res.win>0){coinBank+=res.win;saveCoins()} // el premio ya está pagado; la pantalla lo muestra al frenar
 if(sfxOk('slspin',60)){sfxTone(300,700,0.35,0.05,'sawtooth');sfxHiss('bandpass',900,2600,0.9,0.04,2)}}
function slotFinish(o){ // todos los carretes frenaron: sorteo de mensaje, sonido y partículas
 const res=o.res,bet=o.bet,now=performance.now();o.ph='result';o.rt=now;o.bank=coinBank;
 const [c0,c1,c2]=res.c,s2=res.stops[2],up=SL_STRIP[2][(s2+1)%SL_N],dn=SL_STRIP[2][(s2+SL_N-1)%SL_N];
 const prem=[0,1,2].filter(r=>{const st=res.stops[r],S=SL_STRIP[r];return S[(st+1)%SL_N]>=4||S[(st+SL_N-1)%SL_N]>=4||S[st]>=4}).length;
 o.near=res.win===0&&((c0===c1&&(up===c0||dn===c0))||prem>=2);
 const pick=a=>a[Math.floor(slRand()*a.length)];
 if(res.win>0){
  const big=res.mult>=20;o.streak=0;
  o.msg=res.mult>=120?'¡¡¡JACKPOT!!!':big?'¡¡GRAN PREMIO!!':'¡GANASTE +'+res.win+'!';o.msgCol=big?'#ffd54a':'#7dffb0'; // ojo: aunque ganes menos de lo apostado, la máquina lo festeja igual
  const n=Math.min(46,8+Math.round(res.mult*2.5));for(let i=0;i<n;i++)o.parts.push({x:W/2+(slRand()-0.5)*300,y:SL_L.y0+60,vx:(slRand()-0.5)*260,vy:-120-slRand()*260,t:0,sw:slRand()});
  const lv=res.win>=bet?(big?2:1):0;sfxCoin(lv);if(res.win>=bet)[523,659,784,1047].slice(0,big?4:3).forEach((f,i)=>sfxTone(f,f*1.01,0.22,0.055,'triangle',0.05+i*0.08));else sfxTone(880,1320,0.14,0.04,'triangle',0.04)}
 else{o.streak++;
  o.msg=o.near?pick(['¡CASI! Te faltó un símbolo…','¡Uf, por poquito!','Estuviste MUY cerca…','¡Ahí iba! La próxima cae']):pick(['Sin premio. ¡Seguí intentando!','La máquina está calentando…','La próxima es la tuya','Ya viene, ya viene…','Otra vuelta y seguro cae']);
  o.msgCol=o.near?'#ffb338':'#9aa1b1';
  sfxTone(o.near?330:200,o.near?200:120,0.25,0.06,'triangle')}
 o.msgT=now;o.hist.unshift(res.win);if(o.hist.length>8)o.hist.pop()}
function slotKey(e){const o=slotOp;
 if(e.code==='Escape'||e.code==='Backspace'||e.code==='KeyB'){e.preventDefault();if(e.repeat)return;if(o.auto){o.auto=false;return}if(o.ph==='spin')o.skip=true;else slotOp=null;return}
 if(e.code==='Enter'||e.code==='Space'){e.preventDefault();if(e.repeat)return;if(o.ph==='spin')o.skip=true;else slotSpin();return}
 if(e.code==='ArrowLeft'){e.preventDefault();slotBet(-1);return}
 if(e.code==='ArrowRight'){e.preventDefault();slotBet(1);return}
 if(e.code==='ArrowUp'){e.preventDefault();slotBet(1);return}
 if(e.code==='ArrowDown'){e.preventDefault();slotBet(-1);return}
 if(e.code==='KeyA'){e.preventDefault();if(!e.repeat)slotAuto();return}}
function slotBet(d){const o=slotOp;if(o.ph==='spin')return;const i=Math.max(0,Math.min(SL_BETS.length-1,SL_BETS.indexOf(o.bet)+d));if(SL_BETS[i]!==o.bet){o.bet=SL_BETS[i];if(sfxOk('slbet',40))sfxTone(700+i*60,820+i*60,0.05,0.04,'square')}}
function slotAuto(){const o=slotOp;o.auto=!o.auto;if(o.auto&&o.ph!=='spin')slotSpin()}
function slotClick(){const o=slotOp;
 if(inR(SL_BACK)){if(o.ph==='spin')o.skip=true;else slotOp=null;return}
 if(inR(SL_SPIN)){if(o.ph==='spin')o.skip=true;else slotSpin();return}
 if(inR(SL_BM)){slotBet(-1);return}if(inR(SL_BP)){slotBet(1);return}
 if(inR(SL_AUTO)){slotAuto();return}
 if(o.ph==='spin')o.skip=true}
// ---- símbolos dibujados con formas ----
function slotSym(id,cx,cy,s,al=1,sy=1){ctx.save();ctx.globalAlpha*=al;ctx.translate(cx,cy);ctx.scale(1,sy);const u=s/100;ctx.scale(u,u);ctx.lineJoin='round';ctx.lineCap='round';
 const ol='#2a0f14';
 if(id===0){ // cerezas
  ctx.strokeStyle='#2f7a2c';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-18,12);ctx.quadraticCurveTo(-12,-24,10,-38);ctx.moveTo(20,16);ctx.quadraticCurveTo(18,-20,10,-38);ctx.stroke();
  ctx.fillStyle='#4fc24a';ctx.strokeStyle='#1f5a1c';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(10,-38);ctx.quadraticCurveTo(32,-52,40,-30);ctx.quadraticCurveTo(24,-26,10,-38);ctx.fill();ctx.stroke();
  for(const[x,y]of[[-20,22],[22,26]]){const g=ctx.createRadialGradient(x-8,y-9,2,x,y,24);g.addColorStop(0,'#ff9aa4');g.addColorStop(0.45,'#e6203a');g.addColorStop(1,'#8e0f22');ctx.fillStyle=g;ctx.strokeStyle=ol;ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,22,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.ellipse(x-8,y-9,6,3.5,-0.7,0,7);ctx.fill()}}
 else if(id===1){ // limón
  const g=ctx.createLinearGradient(0,-30,0,30);g.addColorStop(0,'#fff6a0');g.addColorStop(0.5,'#ffe033');g.addColorStop(1,'#e0a912');ctx.fillStyle=g;ctx.strokeStyle='#6b4f06';ctx.lineWidth=3.5;
  ctx.beginPath();ctx.moveTo(-44,2);ctx.quadraticCurveTo(-34,-34,0,-32);ctx.quadraticCurveTo(34,-34,44,-2);ctx.quadraticCurveTo(34,34,0,32);ctx.quadraticCurveTo(-34,34,-44,2);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#ffe033';ctx.beginPath();ctx.arc(-46,3,6,0,7);ctx.arc(46,-3,6,0,7);ctx.fill();ctx.stroke();
  ctx.fillStyle='#4fc24a';ctx.strokeStyle='#1f5a1c';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(4,-31);ctx.quadraticCurveTo(22,-52,38,-40);ctx.quadraticCurveTo(24,-30,4,-31);ctx.fill();ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.ellipse(-14,-12,13,5,-0.4,0,7);ctx.fill()}
 else if(id===2){ // campana
  const g=ctx.createLinearGradient(-30,0,30,0);g.addColorStop(0,'#ffe58a');g.addColorStop(0.5,'#ffc23d');g.addColorStop(1,'#c98308');ctx.fillStyle=g;ctx.strokeStyle='#5a3a04';ctx.lineWidth=3.5;
  ctx.beginPath();ctx.moveTo(0,-42);ctx.bezierCurveTo(26,-42,30,-10,34,14);ctx.lineTo(44,26);ctx.lineTo(-44,26);ctx.lineTo(-34,14);ctx.bezierCurveTo(-30,-10,-26,-42,0,-42);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#ffe58a';ctx.beginPath();ctx.arc(0,-44,6,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#8a5a08';ctx.beginPath();ctx.arc(0,34,9,0,7);ctx.fill();ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.ellipse(-14,-10,5,16,0.2,0,7);ctx.fill()}
 else if(id===3){ // estrella
  const g=ctx.createRadialGradient(-6,-8,2,0,0,46);g.addColorStop(0,'#fff6b0');g.addColorStop(0.5,'#ffc02e');g.addColorStop(1,'#e07a10');ctx.fillStyle=g;ctx.strokeStyle='#6b3a04';ctx.lineWidth=3.5;
  ctx.beginPath();for(let i=0;i<10;i++){const a=-1.5708+i*0.6283,r=i%2?19:46;ctx[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r+3)}ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.5)';ctx.beginPath();ctx.ellipse(-8,-14,6,3,-0.8,0,7);ctx.fill()}
 else if(id===4){ // diamante
  ctx.strokeStyle='#0a3a52';ctx.lineWidth=3.5;const pts=[[-40,-14],[-22,-36],[22,-36],[40,-14],[0,42]];
  const g=ctx.createLinearGradient(-40,-36,40,42);g.addColorStop(0,'#c8f6ff');g.addColorStop(0.5,'#4cd0f5');g.addColorStop(1,'#1d7fc0');ctx.fillStyle=g;
  ctx.beginPath();pts.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0],p[1]));ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-40,-14);ctx.lineTo(40,-14);ctx.moveTo(-22,-36);ctx.lineTo(-10,-14);ctx.lineTo(0,42);ctx.moveTo(22,-36);ctx.lineTo(10,-14);ctx.lineTo(0,42);ctx.stroke()}
 else{ // siete
  ctx.font='italic 900 98px system-ui,Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=11;ctx.strokeStyle='#fff';ctx.strokeText('7',0,4);
  const g=ctx.createLinearGradient(0,-44,0,50);g.addColorStop(0,'#ff6a74');g.addColorStop(0.55,'#e0142c');g.addColorStop(1,'#8a0716');ctx.fillStyle=g;ctx.lineWidth=3;ctx.strokeStyle='#4a0610';ctx.strokeText('7',0,4);ctx.fillText('7',0,4)}
 ctx.restore()}
function drawSlotIcon(cx,cy,s,t){ // máquina pequeña para la tienda
 ctx.save();ctx.translate(cx,cy);const u=s/100;ctx.scale(u,u);ctx.lineJoin='round';
 const g=ctx.createLinearGradient(0,-46,0,46);g.addColorStop(0,'#ff5a6a');g.addColorStop(1,'#a2122a');ctx.fillStyle=g;ctx.strokeStyle='#3a0610';ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(-44,-44,88,88,12);ctx.fill();ctx.stroke();
 ctx.fillStyle='#10131c';ctx.beginPath();ctx.roundRect(-35,-26,70,36,6);ctx.fill();
 for(let i=0;i<3;i++){ctx.fillStyle='#f4f0e6';ctx.beginPath();ctx.roundRect(-33+i*23.5,-24,21,32,4);ctx.fill();slotSym([5,5,5][i]||5,-22.5+i*23.5,-8,19)}
 ctx.fillStyle='#ffd54a';ctx.beginPath();ctx.roundRect(-20,18,40,14,6);ctx.fill();ctx.strokeStyle='#3a0610';ctx.lineWidth=2.5;ctx.stroke();
 ctx.strokeStyle='#d8d8e0';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(48,-20);ctx.lineTo(60,-34);ctx.stroke();ctx.fillStyle='#ff3b4f';ctx.beginPath();ctx.arc(60,-36,7,0,7);ctx.fill();
 ctx.restore()}
function slotPartsStep(o,dt){for(const p of o.parts){p.t+=dt;p.vy+=720*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}o.parts=o.parts.filter(p=>p.t<2.4&&p.y<H+20)}
function drawSlotOp(){
 const o=slotOp;if(!o)return;
 const now=performance.now(),t=now/1000,dt=Math.min(0.05,(now-o.lastFrame)/1000);o.lastFrame=now;
 // --- avance de los carretes ---
 if(o.ph==='spin'){const el=(now-o.t0)/1000;let all=true;
  o.reels.forEach((R,r)=>{if(R.done)return;const u=o.skip?1:Math.min(1,el/R.dur),pp=R.p;R.p=R.p0+R.D*(1-Math.pow(1-u,3));
   if(Math.floor(R.p)!==Math.floor(pp)&&u>0.55&&u<1&&sfxOk('sltk'+r,38))sfxTone(1300,900,0.025,0.035,'square');
   if(u>=1){R.done=true;R.p=R.p0+R.D;R.kick=now;if(sfxOk('slstop'+r,40)){sfxTone(150,60,0.12,0.09,'square');sfxHiss('lowpass',1400,300,0.1,0.05,1)}}else all=false});
  if(all)slotFinish(o)}
 else if(o.ph==='result'&&o.auto){const wait=o.res.win>0?(o.res.mult>=20?99:1.7):0.9;if((now-o.rt)/1000>wait){if(!devOn&&coinBank<o.bet){o.auto=false;slotDeny(o,'Sin monedas suficientes: AUTO detenido')}else slotSpin()}}
 slotPartsStep(o,dt);
 const can=devOn||coinBank>=o.bet,res=o.res,L=SL_L;
 ctx.save();
 ctx.fillStyle='#070912';ctx.fillRect(0,0,W,H);
 const bgc=o.ph==='result'&&res&&res.win>0?'#ffb33838':o.ph==='spin'?'#a24dff30':'#ff3b4f26';
 const bg=ctx.createRadialGradient(W/2,L.y0+144,20,W/2,L.y0+144,520);bg.addColorStop(0,bgc);bg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 30px system-ui';
 ctx.save();ctx.shadowColor='#ff3b4f';ctx.shadowBlur=18;ctx.fillText('TRAGAPERRAS',W/2,52);ctx.restore();
 ctx.fillStyle='#8b93a6';ctx.font='13px system-ui';ctx.fillText('3 carretes · línea del medio · hasta ×'+SL_PAY[5],W/2,84);
 // billetera
 {const px=W-196,py=26,pw=172,ph=46;card(px,py,pw,ph,14,0.06);ctx.strokeStyle='rgba(255,209,102,.4)';ctx.lineWidth=1.3;ctx.beginPath();ctx.roundRect(px,py,pw,ph,14);ctx.stroke();
  coinIcon(px+28,py+ph/2,13,Math.max(0.2,Math.abs(Math.cos(t*2.2))));ctx.fillStyle='#ffd54a';ctx.font='bold 24px system-ui';ctx.textAlign='left';ctx.fillText(devOn?'∞':(o.ph==='spin'?o.bank:coinBank).toLocaleString('es-AR'),px+54,py+ph/2+1)}
 // marco de la máquina
 const fx=L.x0-18,fy=L.y0-18,fw=3*L.cw+2*L.gap+36,fh=3*L.ch+36;
 {const g=ctx.createLinearGradient(0,fy,0,fy+fh);g.addColorStop(0,'#3a1220');g.addColorStop(1,'#1a0a12');ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(fx,fy,fw,fh,22);ctx.fill();
  ctx.strokeStyle='#ffc23d';ctx.lineWidth=4;ctx.save();ctx.shadowColor='#ffb338';ctx.shadowBlur=14+6*Math.sin(t*3);ctx.stroke();ctx.restore();
  for(let i=0;i<22;i++){const f=i/22,bx=fx+12+f*(fw-24),on=(Math.floor(t*(o.ph==='spin'?10:3))+i)%2===0;for(const by of[fy+7,fy+fh-7]){ctx.fillStyle=on?'#fff2a8':'#7a5a1a';ctx.beginPath();ctx.arc(bx,by,2.6,0,7);ctx.fill()}}}
 // carretes
 o.reels.forEach((R,r)=>{const rx=L.x0+r*(L.cw+L.gap),ry=L.y0,rh=3*L.ch,S=SL_STRIP[r];
  const spd=o.ph==='spin'&&!R.done?3*R.D*Math.pow(1-Math.min(1,((now-o.t0)/1000)/R.dur),2)/R.dur:0,sy=1+Math.min(0.55,spd/170);
  const kick=R.kick?Math.exp(-(now-R.kick)/1000*9)*Math.sin((now-R.kick)/1000*34)*5:0;
  ctx.save();ctx.beginPath();ctx.roundRect(rx,ry,L.cw,rh,10);ctx.clip();
  const g=ctx.createLinearGradient(rx,0,rx+L.cw,0);g.addColorStop(0,'#cfc9bd');g.addColorStop(0.15,'#f6f2e8');g.addColorStop(0.85,'#f6f2e8');g.addColorStop(1,'#cfc9bd');ctx.fillStyle=g;ctx.fillRect(rx,ry,L.cw,rh);
  const k0=Math.floor(R.p);
  for(let k=k0-2;k<=k0+3;k++){const yc=ry+1.5*L.ch+(R.p-k)*L.ch+kick;if(yc<ry-L.ch||yc>ry+rh+L.ch)continue;const id=S[((k%SL_N)+SL_N)%SL_N];
   const win=o.ph==='result'&&res&&res.win>0&&Math.abs(R.p-k)<0.01&&(res.mult>=1||id===0);
   const bounce=win?1+0.08*Math.sin((now-o.rt)/1000*10):1;slotSym(id,rx+L.cw/2,yc,L.ch*0.86*bounce,1,sy)}
  const sh=ctx.createLinearGradient(0,ry,0,ry+rh);sh.addColorStop(0,'rgba(20,10,16,.55)');sh.addColorStop(0.22,'rgba(20,10,16,0)');sh.addColorStop(0.78,'rgba(20,10,16,0)');sh.addColorStop(1,'rgba(20,10,16,.55)');ctx.fillStyle=sh;ctx.fillRect(rx,ry,L.cw,rh);
  if(spd>40){ctx.fillStyle='rgba(255,255,255,'+Math.min(0.2,spd/900)+')';ctx.fillRect(rx,ry,L.cw,rh)}
  ctx.restore();
  // suspenso: el último carrete late cuando los dos primeros coinciden
  if(o.ph==='spin'&&o.anti&&r===2&&!R.done&&o.reels[0].done&&o.reels[1].done){const pu=0.5+0.5*Math.sin(t*14);ctx.save();ctx.strokeStyle='rgba(255,213,74,'+(0.5+0.5*pu)+')';ctx.lineWidth=4+3*pu;ctx.shadowColor='#ffd54a';ctx.shadowBlur=24;ctx.beginPath();ctx.roundRect(rx-2,ry-2,L.cw+4,rh+4,12);ctx.stroke();ctx.restore();
   if(sfxOk('slhb',260))sfxTone(110,80,0.1,0.07,'sine')}
 });
 // línea de pago
 {const yl=L.y0+1.5*L.ch,win=o.ph==='result'&&res&&res.win>0,pu=win?0.5+0.5*Math.sin(t*12):0.55;
  ctx.save();ctx.strokeStyle=win?'rgba(255,213,74,'+(0.55+0.4*pu)+')':'rgba(255,59,79,.65)';ctx.lineWidth=win?4:2.5;ctx.shadowColor=win?'#ffd54a':'#ff3b4f';ctx.shadowBlur=win?20:8;ctx.beginPath();ctx.moveTo(fx+8,yl);ctx.lineTo(fx+fw-8,yl);ctx.stroke();ctx.restore();
  ctx.fillStyle=win?'#ffd54a':'#ff3b4f';for(const sg of[-1,1]){const bx=sg<0?fx-6:fx+fw+6;ctx.beginPath();ctx.moveTo(bx,yl);ctx.lineTo(bx-sg*16,yl-11);ctx.lineTo(bx-sg*16,yl+11);ctx.closePath();ctx.fill()}}
 // tabla de pagos (derecha)
 {const px=724,py=150,pw=212,ph=316;card(px,py,pw,ph,16,0.05);ctx.fillStyle='#8b93a6';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText('PREMIOS · APUESTA '+o.bet,px+pw/2,py+16);
  for(let i=0;i<6;i++){const id=5-i,yy=py+48+i*38;for(let j=0;j<3;j++)slotSym(id,px+26+j*24,yy,26);
   ctx.textAlign='right';ctx.fillStyle=SL_COL[id];ctx.font='bold 15px system-ui';ctx.fillText('×'+SL_PAY[id],px+pw-12,yy-6);ctx.fillStyle='#9aa1b1';ctx.font='11px system-ui';ctx.fillText((o.bet*SL_PAY[id]).toLocaleString('es-AR'),px+pw-12,yy+9)}
  const yy=py+48+6*38;slotSym(0,px+26,yy,26);slotSym(0,px+50,yy,26);ctx.fillStyle='#6b7388';ctx.font='bold 17px system-ui';ctx.textAlign='left';ctx.fillText('?',px+68,yy);
  ctx.textAlign='right';ctx.fillStyle='#bfc6d6';ctx.font='bold 15px system-ui';ctx.fillText('×'+SL_PART,px+pw-12,yy-6);ctx.fillStyle='#9aa1b1';ctx.font='11px system-ui';ctx.fillText(Math.floor(o.bet*SL_PART).toLocaleString('es-AR'),px+pw-12,yy+9)}
 // últimos giros (izquierda)
 {const px=24,py=150,pw=204,ph=316;card(px,py,pw,ph,16,0.05);ctx.fillStyle='#8b93a6';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText('ÚLTIMOS GIROS',px+pw/2,py+16);
  if(!o.hist.length){ctx.fillStyle='#4f5668';ctx.font='12px system-ui';ctx.fillText('Todavía no giraste',px+pw/2,py+60)}
  o.hist.forEach((w,i)=>{const yy=py+46+i*32;ctx.globalAlpha=1-i*0.09;ctx.textAlign='left';ctx.font='bold 15px system-ui';ctx.fillStyle=w>0?'#7dffb0':'#5f6676';ctx.fillText(w>0?'+'+w:'—',px+20,yy);ctx.textAlign='right';ctx.fillStyle='#4f5668';ctx.font='11px system-ui';ctx.fillText(w>0?'premio':'sin premio',px+pw-18,yy);ctx.globalAlpha=1})}
 // mensaje
 if(o.msg){const k=Math.min(1,(now-o.msgT)/1000/0.3),big=o.ph==='result'&&res&&res.win>0,pu=big?1+0.06*Math.sin(t*10):1;ctx.save();ctx.globalAlpha=k;ctx.translate(W/2,484);ctx.scale(pu*(0.8+0.2*easeBack(k)),pu*(0.8+0.2*easeBack(k)));ctx.fillStyle=o.msgCol;ctx.font='bold '+(big?30:21)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';if(big){ctx.shadowColor=o.msgCol;ctx.shadowBlur=18}ctx.fillText(o.msg,0,0);ctx.restore()}
 // partículas de monedas
 for(const p of o.parts){ctx.globalAlpha=Math.max(0,Math.min(1,(2.4-p.t)/0.6));coinIcon(p.x,p.y,8,Math.max(0.2,Math.abs(Math.cos(p.t*7+p.sw*6))))}ctx.globalAlpha=1;
 // controles
 const sp=o.ph==='spin';
 pill(SL_BM,'−','#ffffff',false,22,sp?0.4:1);pill(SL_BP,'+','#ffffff',false,22,sp?0.4:1);
 card(248,512,120,50,12,0.07);ctx.fillStyle='#8b93a6';ctx.font='10px system-ui';ctx.textAlign='center';ctx.fillText('APUESTA',308,527);ctx.fillStyle='#ffd54a';ctx.font='bold 21px system-ui';ctx.fillText(String(o.bet),308,548);
 const pulse=!sp&&can&&o.ph==='result'&&!o.auto?1+0.03*Math.sin(t*6):1; // el botón late invitándote a girar otra vez
 ctx.save();ctx.translate(SL_SPIN.x+SL_SPIN.w/2,SL_SPIN.y+SL_SPIN.h/2);ctx.scale(pulse,pulse);ctx.translate(-SL_SPIN.x-SL_SPIN.w/2,-SL_SPIN.y-SL_SPIN.h/2);
 pill(SL_SPIN,sp?'GIRANDO…':o.ph==='result'?'GIRAR OTRA VEZ':'GIRAR','#ff3b4f',can||sp,19,(can||sp)?1:0.45);ctx.restore();
 pill(SL_AUTO,o.auto?'AUTO ✓':'AUTO',o.auto?'#3fe08a':'#ffffff',o.auto,15,1);
 pill(SL_BACK,'VOLVER','#ffffff',false,14,1);
 if(!can&&!sp){ctx.textAlign='center';ctx.fillStyle='#ff8a8a';ctx.font='11px system-ui';ctx.fillText('Te faltan '+(o.bet-coinBank)+' monedas para esta apuesta',SL_SPIN.x+SL_SPIN.w/2,SL_SPIN.y-10)}
 ctx.textAlign='center';ctx.fillStyle='#4f5668';ctx.font='11px system-ui';ctx.fillText('Enter / Espacio: girar (o saltar)  ·  ←→ apuesta  ·  A: auto  ·  Esc: volver  ·  Cada giro es independiente'+(devOn?'  ·  Modo pruebas: no se guarda':''),W/2,H-12);
 ctx.restore()}
