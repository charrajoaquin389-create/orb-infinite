// ================= RULETA (v1) =================
// Se abre desde la tienda → pestaña «Cofres» → «Ruleta». Juega con las monedas del juego (nunca dinero real).
// Ruleta AMERICANA (v2): 38 números (0 y 00; el 00 se guarda internamente como 37). SIN trucos: el número sale de slRand()
// (crypto.getRandomValues, js/20), así que la ventaja de la casa es la de la ruleta americana real: 5,26% (RTP 94,7%).
// Antes era europea (un solo 0, RTP 97,3%) y era muy fácil ganar monedas. El 0 y el 00 pierden todas las apuestas de afuera.
// Apuestas: pleno (un número) ×36 · docena ×3 · rojo / negro, par / impar, 1–18 / 19–36 ×2 (el ×N incluye tu ficha).
// Representante: el croupier (assets/croupier.png), recortado en un retrato a la izquierda.
// Flujo: elegís ficha (5…100) → tocás la mesa para apostar (cada toque suma una ficha) → GIRAR. Las fichas se quedan en la mesa
// para repetir; DESHACER quita la última, BORRAR las quita todas. Las monedas se descuentan al girar, no al poner la ficha.
// Hooks: js/02 (teclas), js/08 (clic), js/10 (ítem 'roulette', vista previa e icono) y js/11 (dibujo). Reusa slRand y slotPartsStep de js/20.
const RO_ORDER=[0,28,9,26,30,11,7,20,32,17,5,22,34,15,3,24,36,13,1,37,27,10,25,29,12,8,19,31,18,6,21,33,16,4,23,35,14,2],RO_N=38; // orden real de la rueda americana (37 = «00»)
const roLbl=n=>n===37?'00':String(n),roZero=n=>n===0||n===37;
const RO_RED=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
const roCol=n=>roZero(n)?'g':RO_RED.has(n)?'r':'b';
const RO_HEX={g:'#14a05a',r:'#c81e2e',b:'#15161c'},RO_NAME={g:'verde',r:'rojo',b:'negro'};
const RO_CHIPS=[5,10,25,50,100],RO_CCOL=['#e0485a','#3f8fe8','#2fbf6e','#9b4dff','#2a2d38'];
const RO_SPIN_T=6.5,RO_V0=3.2,RO_VI=0.3,RO_K=7; // duración del giro (s) · velocidad inicial y de reposo de la rueda (rad/s) · vueltas de la bola respecto a la rueda
const RO_R={out:106,track:96,pk:80,pkIn:54,ballOut:87,ballIn:67}; // radios de la rueda
const RO_WH={x:480,y:212};
// ---- mesa: 0 · 12×3 números · 3 docenas · 6 apuestas de afuera ----
const RO_T={x:380,y:332,cw:40,ch:40,dh:34,oh:40};
const RO_CELLS=(()=>{const T=RO_T,a=[];
 a.push({k:'n0',x:T.x,y:T.y,w:T.cw,h:1.5*T.ch,t:'0'});a.push({k:'n37',x:T.x,y:T.y+1.5*T.ch,w:T.cw,h:1.5*T.ch,t:'00'});
 for(let c=0;c<12;c++)for(let r=0;r<3;r++){const n=c*3+3-r;a.push({k:'n'+n,x:T.x+T.cw*(1+c),y:T.y+r*T.ch,w:T.cw,h:T.ch,t:String(n)})}
 const dy=T.y+3*T.ch;['1ª DOCENA · 1–12','2ª DOCENA · 13–24','3ª DOCENA · 25–36'].forEach((s,i)=>a.push({k:'d'+(i+1),x:T.x+T.cw+i*4*T.cw,y:dy,w:4*T.cw,h:T.dh,t:s}));
 const oy=dy+T.dh;[['low','1–18'],['even','PAR'],['red','ROJO'],['black','NEGRO'],['odd','IMPAR'],['high','19–36']].forEach(([k,s],i)=>a.push({k,x:T.x+T.cw+i*2*T.cw,y:oy,w:2*T.cw,h:T.oh,t:s}));
 return a})();
const RO_BY={};for(const c of RO_CELLS)RO_BY[c.k]=c;
function roWins(k,n){ // ¿esta apuesta gana con el número n?
 if(k[0]==='n')return +k.slice(1)===n;
 if(roZero(n))return false;
 switch(k){case 'd1':return n<=12;case 'd2':return n>12&&n<=24;case 'd3':return n>24;case 'low':return n<=18;case 'high':return n>=19;case 'even':return n%2===0;case 'odd':return n%2===1;case 'red':return RO_RED.has(n);case 'black':return !RO_RED.has(n)}
 return false}
const roMul=k=>k[0]==='n'?36:k[0]==='d'?3:2; // lo que devuelve (ficha incluida)
function rouSim(n=1000000){let bet=0,ret=0;for(let i=0;i<n;i++){const x=Math.floor(slRand()*RO_N);for(const k of['n17','d2','red','odd']){bet++;if(roWins(k,x))ret+=roMul(k)}}return{rtp:+(ret/bet).toFixed(4)}} // en consola: rouSim(1e6) → ≈ 0.973
// ---- estado y controles ----
const RO_BACK={x:24,y:540,w:120,h:40},RO_UNDO={x:446,y:542,w:104,h:44},RO_CLEAR={x:558,y:542,w:92,h:44},RO_SPIN={x:662,y:540,w:274,h:48};
const roChipPos=i=>({x:188+i*52,y:564});
let rouOp=null;
const roMsgIdle=()=>['¡Hagan sus apuestas!','La mesa está abierta.','Fichas en la mesa, por favor.'][Math.floor(slRand()*3)];
function rouStart(){
 if(rouOp)return;const now=performance.now();
 rouOp={bets:{},order:[],chip:1,ph:'idle',res:null,bank:coinBank,msg:'¡Hagan sus apuestas!',msgCol:'#cfd6e4',msgT:now,hist:[],parts:[],skip:false,lastFrame:now,
  th:slRand()*6.283,th0:0,t0:0,pa:0,ballRel:null,ballR:RO_R.ballOut,lastTick:-1,hop:0,rt:0};
 if(sfxOk('slopen',100)){sfxTone(440,660,0.12,0.06,'triangle');sfxTone(660,990,0.16,0.05,'triangle',0.09)}}
const rouTot=o=>{let s=0;for(const k in o.bets)s+=o.bets[k];return s};
function rouSay(o,txt,col){o.msg=txt;o.msgCol=col||'#cfd6e4';o.msgT=performance.now()}
function rouDeny(o,txt){rouSay(o,txt,'#ff8a8a');if(sfxOk('shopno',150))sfxTone(150,90,0.16,0.1,'square')}
function rouReset(o){if(o.ph==='result'){o.ph='idle';o.res=null;rouSay(o,roMsgIdle())}} // al tocar la mesa tras un resultado, arranca una ronda nueva (las fichas siguen)
function rouAdd(o,k){
 if(o.ph==='spin')return;const v=RO_CHIPS[o.chip];
 if(!devOn&&rouTot(o)+v>coinBank){rouDeny(o,'No te alcanza para otra ficha de '+v+'.');return}
 rouReset(o);o.bets[k]=(o.bets[k]||0)+v;o.order.push([k,v]);
 if(sfxOk('rochip',30))sfxTone(1100+o.chip*90,760,0.05,0.05,'square')}
function rouUndo(o){if(o.ph==='spin'||!o.order.length)return;rouReset(o);const[k,v]=o.order.pop();o.bets[k]-=v;if(o.bets[k]<=0)delete o.bets[k];if(sfxOk('rochip',30))sfxTone(520,380,0.05,0.04,'square')}
function rouClear(o){if(o.ph==='spin'||!o.order.length)return;rouReset(o);o.bets={};o.order=[];if(sfxOk('rochip',30))sfxTone(420,260,0.1,0.05,'square')}
function rouSpin(){
 const o=rouOp;if(!o||o.ph==='spin')return;const tot=rouTot(o);
 if(!tot){rouDeny(o,'Poné alguna ficha en la mesa.');return}
 if(!devOn&&tot>coinBank){rouDeny(o,'No te alcanza para esas fichas. Deshacé o borrá algunas.');return}
 const n=Math.floor(slRand()*RO_N);let pay=0;const wins={};
 for(const k in o.bets)if(roWins(k,n)){wins[k]=1;pay+=o.bets[k]*roMul(k)}
 if(!devOn){coinBank-=tot;o.bank=coinBank;coinBank+=pay;saveCoins()}else o.bank=coinBank; // el premio ya está pagado; la pantalla lo muestra al frenar
 o.res={n,pay,tot,net:pay-tot,wins};o.ph='spin';o.skip=false;o.parts.length=0;o.th0=o.th;o.t0=performance.now();o.ballRel=0;o.ballR=RO_R.ballOut;o.lastTick=-1;
 o.pa=RO_ORDER.indexOf(n)*2*Math.PI/RO_N-Math.PI/2; // ángulo del bolsillo ganador, relativo a la rueda
 rouSay(o,'¡No va más!','#ffd54a');
 if(sfxOk('slspin',60)){sfxTone(260,620,0.4,0.05,'sawtooth');sfxHiss('bandpass',900,2600,1.2,0.035,2)}}
function rouFinish(o){
 const r=o.res,now=performance.now(),nm=RO_NAME[roCol(r.n)],tag='Salió el '+roLbl(r.n)+' ('+nm+')';
 o.ph='result';o.rt=now;o.bank=coinBank;o.ballRel=o.pa;o.ballR=RO_R.ballIn;o.hist.unshift(r.n);if(o.hist.length>9)o.hist.pop();
 if(r.net>0)rouSay(o,'¡'+tag+'! Ganaste +'+r.net.toLocaleString('es-AR')+'.','#7dffb0');
 else if(r.pay>0&&r.net===0)rouSay(o,tag+'. Recuperás lo apostado.','#ffd54a');
 else if(r.pay>0)rouSay(o,tag+'. Cobrás '+r.pay.toLocaleString('es-AR')+', pero apostaste más.','#ffb338');
 else rouSay(o,roZero(r.n)?tag+'. La casa se lleva las apuestas.':tag+'. Mejor suerte la próxima.','#9aa1b1');
 if(r.pay>0){const n=Math.min(46,8+Math.round(r.pay/r.tot*6));for(let i=0;i<n;i++)o.parts.push({x:RO_T.x+260+(slRand()-0.5)*300,y:RO_T.y+40,vx:(slRand()-0.5)*260,vy:-140-slRand()*260,t:0,sw:slRand()});
  sfxCoin(r.net>0?(r.pay>=r.tot*10?2:1):0);if(r.net>0)[523,659,784].forEach((f,i)=>sfxTone(f,f*1.01,0.2,0.05,'triangle',0.05+i*0.08))}
 else sfxTone(200,120,0.25,0.06,'triangle');
 if(r.net>0)o.hop=now}
function rouKey(e){const o=rouOp;
 if(e.code==='Escape'||e.code==='KeyB'){e.preventDefault();if(e.repeat)return;if(o.ph==='spin')o.skip=true;else rouOp=null;return}
 if(e.code==='Enter'||e.code==='Space'){e.preventDefault();if(e.repeat)return;if(o.ph==='spin')o.skip=true;else rouSpin();return}
 if(e.code==='Backspace'){e.preventDefault();rouUndo(o);return}
 if(e.code==='KeyC'){e.preventDefault();if(!e.repeat)rouClear(o);return}
 if(e.code==='ArrowLeft'||e.code==='ArrowDown'){e.preventDefault();o.chip=Math.max(0,o.chip-1);return}
 if(e.code==='ArrowRight'||e.code==='ArrowUp'){e.preventDefault();o.chip=Math.min(RO_CHIPS.length-1,o.chip+1);return}
 const m=/^Digit([1-5])$/.exec(e.code);if(m){e.preventDefault();o.chip=+m[1]-1}}
function rouClick(){const o=rouOp;
 if(inR(RO_BACK)){if(o.ph==='spin')o.skip=true;else rouOp=null;return}
 if(inR(RO_SPIN)){if(o.ph==='spin')o.skip=true;else rouSpin();return}
 if(o.ph==='spin')return;
 for(let i=0;i<RO_CHIPS.length;i++){const c=roChipPos(i);if(Math.hypot(mouse.x-c.x,mouse.y-c.y)<=24){o.chip=i;if(sfxOk('rochip',30))sfxTone(900,1200,0.05,0.04,'square');return}}
 if(inR(RO_UNDO)){rouUndo(o);return}if(inR(RO_CLEAR)){rouClear(o);return}
 for(const c of RO_CELLS)if(inR(c)){rouAdd(o,c.k);return}}
// ---- dibujo ----
const RO_IMG=new Image();RO_IMG.src='assets/croupier.png';
function roChipCol(v){let i=0;for(let j=0;j<RO_CHIPS.length;j++)if(v>=RO_CHIPS[j])i=j;return RO_CCOL[i]}
function roChip(x,y,r,col,txt,fs){
 ctx.save();ctx.translate(x,y);
 ctx.fillStyle='rgba(0,0,0,.38)';ctx.beginPath();ctx.ellipse(1.5,2.5,r,r*0.92,0,0,7);ctx.fill();
 ctx.fillStyle=col;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
 ctx.strokeStyle='#fff';ctx.lineWidth=Math.max(1.6,r*0.17);ctx.setLineDash([r*0.5,r*0.5]);ctx.beginPath();ctx.arc(0,0,r*0.86,0,7);ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle='rgba(255,255,255,.14)';ctx.beginPath();ctx.arc(0,0,r*0.62,0,7);ctx.fill();
 ctx.strokeStyle='rgba(0,0,0,.45)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.stroke();
 ctx.fillStyle='#fff';ctx.font='bold '+fs+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=3;ctx.fillText(txt,0,0.5);
 ctx.restore()}
const roAmt=v=>v>=1000?(v/1000).toFixed(v%1000?1:0)+'k':String(v);
function roWheel(cx,cy,th,hl,nums,pu){ // rueda vista desde arriba; th = giro de la rueda, hl = bolsillo resaltado
 const R=RO_R,a0=2*Math.PI/RO_N;ctx.save();ctx.translate(cx,cy);
 let g=ctx.createRadialGradient(0,0,60,0,0,R.out);g.addColorStop(0,'#8a4a1a');g.addColorStop(0.7,'#5a2a0c');g.addColorStop(1,'#2a1205');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R.out,0,7);ctx.fill();
 ctx.strokeStyle='#e0b24a';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,0,R.out-1.5,0,7);ctx.stroke();
 g=ctx.createRadialGradient(0,0,R.pk,0,0,R.track);g.addColorStop(0,'#14100c');g.addColorStop(0.55,'#3a2b1f');g.addColorStop(1,'#17110c');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R.track,0,7);ctx.fill();
 for(let i=0;i<RO_N;i++){const n=RO_ORDER[i],a=th+i*a0-Math.PI/2;
  ctx.beginPath();ctx.arc(0,0,R.pk,a-a0/2,a+a0/2);ctx.arc(0,0,R.pkIn,a+a0/2,a-a0/2,true);ctx.closePath();
  ctx.fillStyle=RO_HEX[roCol(n)];ctx.fill();ctx.strokeStyle='#d9b45a';ctx.lineWidth=1;ctx.stroke();
  if(nums){ctx.save();ctx.rotate(a+Math.PI/2);ctx.fillStyle='#fff';ctx.font='bold 9px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(roLbl(n),0,-R.ballIn);ctx.restore()}}
 if(hl>=0){const a=th+hl*a0-Math.PI/2;ctx.save();ctx.strokeStyle='rgba(255,213,74,'+(0.65+0.35*pu)+')';ctx.lineWidth=3;ctx.shadowColor='#ffd54a';ctx.shadowBlur=14;
  ctx.beginPath();ctx.arc(0,0,R.pk,a-a0/2,a+a0/2);ctx.arc(0,0,R.pkIn,a+a0/2,a-a0/2,true);ctx.closePath();ctx.stroke();ctx.restore()}
 ctx.strokeStyle='#e0b24a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,R.pkIn,0,7);ctx.stroke();
 g=ctx.createRadialGradient(-10,-10,4,0,0,R.pkIn);g.addColorStop(0,'#f4d98a');g.addColorStop(0.55,'#b9852c');g.addColorStop(1,'#5e3d0e');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R.pkIn-1,0,7);ctx.fill();
 ctx.save();ctx.rotate(th);ctx.strokeStyle='#f6e2a0';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-34,0);ctx.lineTo(34,0);ctx.moveTo(0,-34);ctx.lineTo(0,34);ctx.stroke();
 ctx.fillStyle='#fff3c4';for(const[x,y]of[[-34,0],[34,0],[0,-34],[0,34]]){ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill()}ctx.restore();
 ctx.fillStyle='#fff3c4';ctx.strokeStyle='#7a5416';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,9,0,7);ctx.fill();ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,.2)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,R.track-6,3.5,4.6);ctx.stroke(); // reflejo del vidrio
 ctx.restore()}
function drawRouIcon(cx,cy,s,t){ // rueda pequeña para la tienda
 ctx.save();ctx.translate(cx,cy);const u=s*0.5/RO_R.out;ctx.scale(u,u);roWheel(0,0,t*0.8,-1,false,0);
 const a=-t*1.7;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(Math.cos(a)*RO_R.ballOut,Math.sin(a)*RO_R.ballOut,7,0,7);ctx.fill();ctx.restore()}
function roDealer(o,t,now){ // retrato del croupier
 const P={x:24,y:100,w:244,h:300};
 ctx.save();ctx.beginPath();ctx.roundRect(P.x,P.y,P.w,P.h,16);ctx.clip();
 let g=ctx.createRadialGradient(P.x+P.w*0.55,P.y+P.h*0.3,16,P.x+P.w/2,P.y+P.h/2,P.w*0.95);g.addColorStop(0,'#1f8050');g.addColorStop(0.6,'#0d3f27');g.addColorStop(1,'#06160e');ctx.fillStyle=g;ctx.fillRect(P.x,P.y,P.w,P.h);
 if(RO_IMG.complete&&RO_IMG.naturalWidth){
  const hopT=(now-o.hop)/1000,hop=o.hop&&hopT<1.4?5*Math.abs(Math.sin(hopT*9))*(1-hopT/1.4):0,bob=Math.sin(t*1.7)*1.4+(o.ph==='spin'?Math.sin(t*9)*0.8:0),sc=(P.h+8)/RO_IMG.naturalHeight,dw=390*sc;
  ctx.drawImage(RO_IMG,170,0,390,RO_IMG.naturalHeight,P.x+(P.w-dw)/2,P.y-4-hop+bob,dw,P.h+8)}
 g=ctx.createLinearGradient(0,P.y+P.h-70,0,P.y+P.h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');ctx.fillStyle=g;ctx.fillRect(P.x,P.y+P.h-70,P.w,70);
 ctx.restore();
 ctx.save();ctx.strokeStyle='#ffc23d';ctx.lineWidth=2.5;ctx.shadowColor='#ffb338';ctx.shadowBlur=10;ctx.beginPath();ctx.roundRect(P.x,P.y,P.w,P.h,16);ctx.stroke();ctx.restore();
 ctx.font='bold 11px system-ui';const tw=ctx.measureText('CROUPIER').width+22;ctx.fillStyle='rgba(8,10,16,.82)';ctx.beginPath();ctx.roundRect(P.x+P.w-tw-10,P.y+P.h-30,tw,20,10);ctx.fill();
 ctx.strokeStyle='rgba(255,194,61,.6)';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='#ffd54a';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('CROUPIER',P.x+P.w-tw/2-10,P.y+P.h-19.5)}
function drawRouOp(){
 const o=rouOp;if(!o)return;
 const now=performance.now(),t=now/1000,dt=Math.min(0.05,(now-o.lastFrame)/1000);o.lastFrame=now;
 const a0=2*Math.PI/RO_N,res=o.res,sp=o.ph==='spin';
 // --- avance de la rueda y la bola ---
 if(sp){const u=o.skip?1:Math.min(1,(now-o.t0)/1000/RO_SPIN_T);
  o.th=o.th0+RO_SPIN_T*(RO_VI*u+(RO_V0-RO_VI)*(1-Math.pow(1-u,3))/3);
  o.ballRel=o.pa+2*Math.PI*RO_K*(1-u)*(1-u);
  const s=Math.max(0,Math.min(1,(u-0.6)/0.3));o.ballR=RO_R.ballIn+(RO_R.ballOut-RO_R.ballIn)*(1-s)*(1-s)+5*(1-s)*Math.abs(Math.sin(s*14));
  if(u>0.55&&u<1){const idx=Math.floor(o.ballRel/a0);if(idx!==o.lastTick){o.lastTick=idx;if(sfxOk('rotk',45))sfxTone(1500,1000,0.02,0.03,'square')}}
  if(u>=1)rouFinish(o)}
 else o.th+=RO_VI*dt;
 slotPartsStep(o,dt);
 const tot=rouTot(o),can=devOn||(tot>0&&tot<=coinBank),over=!devOn&&tot>coinBank,pu=0.5+0.5*Math.sin(t*10);
 ctx.save();
 ctx.fillStyle='#070912';ctx.fillRect(0,0,W,H);
 const bgc=o.ph==='result'&&res&&res.pay>0?'#ffb33838':sp?'#a24dff30':'#14a05a2a';
 const bg=ctx.createRadialGradient(W/2+40,300,20,W/2+40,300,560);bg.addColorStop(0,bgc);bg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 30px system-ui';
 ctx.save();ctx.shadowColor='#14a05a';ctx.shadowBlur=18;ctx.fillText('RULETA',W/2,52);ctx.restore();
 ctx.fillStyle='#8b93a6';ctx.font='13px system-ui';ctx.fillText('Número ×36 · Docena ×3 · Rojo/Negro, Par/Impar, 1–18/19–36 ×2',W/2,84);
 // billetera
 {const px=W-196,py=26,pw=172,ph=46;card(px,py,pw,ph,14,0.06);ctx.strokeStyle='rgba(255,209,102,.4)';ctx.lineWidth=1.3;ctx.beginPath();ctx.roundRect(px,py,pw,ph,14);ctx.stroke();
  coinIcon(px+28,py+ph/2,13,Math.max(0.2,Math.abs(Math.cos(t*2.2))));ctx.fillStyle='#ffd54a';ctx.font='bold 24px system-ui';ctx.textAlign='left';ctx.fillText(devOn?'∞':(sp?o.bank:coinBank).toLocaleString('es-AR'),px+54,py+ph/2+1)}
 // croupier + frase
 roDealer(o,t,now);
 {const C={x:24,y:408,w:244,h:62};card(C.x,C.y,C.w,C.h,14,0.07);const k=Math.min(1,(now-o.msgT)/1000/0.25);ctx.save();ctx.globalAlpha=k;ctx.fillStyle=o.msgCol;ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
  const ls=wrapLines(o.msg,C.w-28).slice(0,3),lh=17,y0=C.y+C.h/2-(ls.length-1)*lh/2;ls.forEach((l,i)=>ctx.fillText(l,C.x+C.w/2,y0+i*lh));ctx.restore()}
 {const C={x:24,y:478,w:244,h:46};card(C.x,C.y,C.w,C.h,14,0.06);ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle='#8b93a6';ctx.font='bold 11px system-ui';ctx.fillText('EN LA MESA',C.x+16,C.y+C.h/2+1);
  ctx.textAlign='right';ctx.fillStyle=over?'#ff8a8a':'#ffd54a';ctx.font='bold 22px system-ui';ctx.fillText(tot.toLocaleString('es-AR'),C.x+C.w-16,C.y+C.h/2+1)}
 // rueda
 {const hl=o.ph==='result'&&res?RO_ORDER.indexOf(res.n):-1;
  ctx.save();ctx.shadowColor='rgba(0,0,0,.55)';ctx.shadowBlur=22;ctx.shadowOffsetY=6;ctx.fillStyle='#2a1205';ctx.beginPath();ctx.arc(RO_WH.x,RO_WH.y,RO_R.out,0,7);ctx.fill();ctx.restore();
  roWheel(RO_WH.x,RO_WH.y,o.th,hl,true,pu);
  if(o.ballRel!==null){const ba=o.th+o.ballRel,br=o.ballR,bx=RO_WH.x+Math.cos(ba)*br,by=RO_WH.y+Math.sin(ba)*br;
   ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.arc(bx+1.5,by+2,4.6,0,7);ctx.fill();
   const bgr=ctx.createRadialGradient(bx-1.5,by-1.5,0.5,bx,by,4.8);bgr.addColorStop(0,'#fff');bgr.addColorStop(1,'#b3bac8');ctx.fillStyle=bgr;ctx.beginPath();ctx.arc(bx,by,4.6,0,7);ctx.fill()}}
 // últimos números
 {const px=620,py=104,pw=280,ph=84;card(px,py,pw,ph,16,0.05);ctx.fillStyle='#8b93a6';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('ÚLTIMOS NÚMEROS',px+pw/2,py+16);
  if(!o.hist.length){ctx.fillStyle='#4f5668';ctx.font='12px system-ui';ctx.fillText('Todavía no giraste',px+pw/2,py+52)}
  o.hist.forEach((n,i)=>{const cx=px+22+i*29.5,cy=py+52;ctx.globalAlpha=1-i*0.07;ctx.fillStyle=RO_HEX[roCol(n)];ctx.beginPath();ctx.arc(cx,cy,12,0,7);ctx.fill();
   ctx.strokeStyle=i===0?'#ffd54a':'rgba(255,255,255,.25)';ctx.lineWidth=i===0?2.2:1;ctx.stroke();ctx.fillStyle='#fff';ctx.font='bold 11px system-ui';ctx.fillText(roLbl(n),cx,cy+0.5);ctx.globalAlpha=1})}
 // resultado
 {const px=620,py=200,pw=280,ph=118;card(px,py,pw,ph,16,0.05);const done=o.ph==='result'&&res,cx=px+58,cy=py+ph/2+2;
  ctx.fillStyle=done?RO_HEX[roCol(res.n)]:'rgba(255,255,255,.07)';ctx.beginPath();ctx.arc(cx,cy,38,0,7);ctx.fill();
  ctx.strokeStyle=done?'#ffd54a':'rgba(255,255,255,.18)';ctx.lineWidth=done?3:1.5;if(done){ctx.save();ctx.shadowColor='#ffd54a';ctx.shadowBlur=12*pu}ctx.stroke();if(done)ctx.restore();
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=done?'#fff':'#5f6676';ctx.font='bold 34px system-ui';ctx.fillText(done?roLbl(res.n):sp?'…':'?',cx,cy+1);
  ctx.textAlign='left';ctx.fillStyle='#8b93a6';ctx.font='bold 11px system-ui';ctx.fillText(done?'RESULTADO':sp?'GIRANDO…':'ESPERANDO APUESTAS',px+108,py+28);
  if(done){const n=res.net;ctx.fillStyle=n>0?'#7dffb0':n<0?'#ff8a8a':'#cfd6e4';ctx.font='bold 28px system-ui';ctx.fillText((n>0?'+':n<0?'−':'±')+Math.abs(n).toLocaleString('es-AR'),px+108,py+60);
   ctx.fillStyle='#8b93a6';ctx.font='11px system-ui';ctx.fillText('Apostado '+res.tot.toLocaleString('es-AR')+' · Cobrado '+res.pay.toLocaleString('es-AR'),px+108,py+92)}
  else if(!sp){ctx.fillStyle='#4f5668';ctx.font='12px system-ui';ctx.fillText('Tocá la mesa para apostar.',px+108,py+60)}}
 // mesa (paño)
 {const T=RO_T,fx=T.x-8,fy=T.y-8,fw=13*T.cw+16,fh=3*T.ch+T.dh+T.oh+16;
  let g=ctx.createLinearGradient(0,fy,0,fy+fh);g.addColorStop(0,'#0f7040');g.addColorStop(1,'#09492a');ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(fx,fy,fw,fh,14);ctx.fill();
  ctx.save();ctx.strokeStyle='#ffc23d';ctx.lineWidth=3;ctx.shadowColor='#ffb338';ctx.shadowBlur=10;ctx.stroke();ctx.restore();
  for(const c of RO_CELLS){const pad=1.5,x=c.x+pad,y=c.y+pad,w=c.w-pad*2,h=c.h-pad*2,num=c.k[0]==='n';
   if(num){ctx.fillStyle=RO_HEX[roCol(+c.k.slice(1))];ctx.beginPath();ctx.roundRect(x,y,w,h,5);ctx.fill()}
   else if(c.k==='red'||c.k==='black'){ctx.fillStyle=c.k==='red'?RO_HEX.r:RO_HEX.b;ctx.beginPath();ctx.moveTo(c.x+c.w/2,c.y+4);ctx.lineTo(c.x+c.w-8,c.y+c.h/2);ctx.lineTo(c.x+c.w/2,c.y+c.h-4);ctx.lineTo(c.x+8,c.y+c.h/2);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(255,244,214,.55)';ctx.lineWidth=1.3;ctx.stroke()}
   ctx.strokeStyle='rgba(255,244,214,.5)';ctx.lineWidth=1.3;ctx.beginPath();ctx.roundRect(x,y,w,h,5);ctx.stroke();
   if(!sp&&inR(c)){ctx.fillStyle='rgba(255,255,255,.17)';ctx.beginPath();ctx.roundRect(x,y,w,h,5);ctx.fill()}
   ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=num?'bold '+(c.k==='n0'||c.k==='n37'?20:16)+'px system-ui':c.k==='red'||c.k==='black'?'bold 10px system-ui':'bold 12px system-ui';ctx.fillText(c.t,c.x+c.w/2,c.y+c.h/2+1)}
  // lo que gana con el resultado
  if(o.ph==='result'&&res)for(const c of RO_CELLS){if(!roWins(c.k,res.n))continue;const main=c.k==='n'+res.n;
   ctx.fillStyle='rgba(255,213,74,'+(main?0.3+0.25*pu:0.14+0.08*pu)+')';ctx.beginPath();ctx.roundRect(c.x+1.5,c.y+1.5,c.w-3,c.h-3,5);ctx.fill();if(main){ctx.strokeStyle='#ffd54a';ctx.lineWidth=3;ctx.stroke()}}
  // fichas apostadas
  for(const k in o.bets){const c=RO_BY[k],v=o.bets[k],lost=o.ph==='result'&&res&&!roWins(k,res.n),won=o.ph==='result'&&res&&!lost;
   ctx.save();ctx.globalAlpha=lost?0.45:1;if(won){ctx.shadowColor='#ffd54a';ctx.shadowBlur=14}roChip(k[0]==='d'?c.x+c.w-22:c.x+c.w/2,c.y+c.h/2,13,roChipCol(v),roAmt(v),v>=1000?9:v>=100?9.5:10.5);ctx.restore()}}
 // partículas de monedas
 for(const p of o.parts){ctx.globalAlpha=Math.max(0,Math.min(1,(2.4-p.t)/0.6));coinIcon(p.x,p.y,8,Math.max(0.2,Math.abs(Math.cos(p.t*7+p.sw*6))))}ctx.globalAlpha=1;
 // controles
 for(let i=0;i<RO_CHIPS.length;i++){const c=roChipPos(i),sel=i===o.chip,hov=!sp&&Math.hypot(mouse.x-c.x,mouse.y-c.y)<=24;
  ctx.save();ctx.globalAlpha=sp?0.45:1;if(sel){ctx.strokeStyle='#ffd54a';ctx.lineWidth=2.5;ctx.shadowColor='#ffd54a';ctx.shadowBlur=12;ctx.beginPath();ctx.arc(c.x,c.y,24,0,7);ctx.stroke();ctx.shadowBlur=0}
  roChip(c.x,c.y-(sel?2:0),sel||hov?20:18,RO_CCOL[i],String(RO_CHIPS[i]),RO_CHIPS[i]>=100?12:13);ctx.restore()}
 const resultBtn=o.ph==='result'&&tot>0;
 pill(RO_UNDO,'DESHACER','#ffffff',false,13,sp||!o.order.length?0.4:1);pill(RO_CLEAR,'BORRAR','#ffffff',false,13,sp||!o.order.length?0.4:1);
 const pulse=!sp&&can&&resultBtn?1+0.03*Math.sin(t*6):1;
 ctx.save();ctx.translate(RO_SPIN.x+RO_SPIN.w/2,RO_SPIN.y+RO_SPIN.h/2);ctx.scale(pulse,pulse);ctx.translate(-RO_SPIN.x-RO_SPIN.w/2,-RO_SPIN.y-RO_SPIN.h/2);
 pill(RO_SPIN,sp?'GIRANDO… (saltar)':resultBtn?'GIRAR OTRA VEZ':'GIRAR','#14a05a',can||sp,18,(can||sp)?1:0.45);ctx.restore();
 pill(RO_BACK,'VOLVER','#ffffff',false,14,1);
 if(!sp&&over){ctx.textAlign='center';ctx.fillStyle='#ff8a8a';ctx.font='11px system-ui';ctx.fillText('Tenés '+tot+' en la mesa y solo '+coinBank+' monedas · quitá fichas',RO_SPIN.x+RO_SPIN.w/2,RO_SPIN.y-8)}
 ctx.restore()}
