// ================= BLACKJACK (v1) =================
// Se abre desde la tienda → pestaña «Casino» → «Blackjack». Juega con las monedas del juego (nunca dinero real).
// TODO VA POR NÚMEROS: en la apuesta, las teclas 1–5 suman cada ficha (10, 25, 50, 100, 250); en la mano, 1 = Pedir, 2 = Plantarse, 3 = Doblar.
// (también se puede con clic / toque en los botones y en las fichas).
// Reglas: 6 mazos · el crupier se planta en cualquier 17 · blackjack paga 3:2 (BJ_PAY) · ganar paga 1:1 · empate devuelve la apuesta.
// Doblar: solo con las 2 primeras cartas; la apuesta se duplica y recibís UNA carta más. No hay dividir, seguro ni rendirse (a propósito, para que sea simple).
// El crupier mira si tiene blackjack antes de que juegues, así que nunca doblás contra un blackjack.
// SIN trucos: las cartas salen de slRand() (crypto.getRandomValues, js/20). Ventaja de la casa ≈ 1%: con buena estrategia perdés poco.
// Las monedas se descuentan al repartir (y al doblar) y se cobran al terminar la mano. No se puede salir a mitad de una mano.
// Para tocar la dificultad: BJ_PAY (1.5 = 3:2, 1.2 = 6:5 que es más duro), BJ_DECKS, BJ_CHIPS y BJ_MAX.
// Hooks: js/02 (teclas), js/08 (clic), js/10 (ítem 'blackjack', vista previa e icono), js/11 (dibujo y botón JUGAR).
// Reusa slRand y slotPartsStep (js/20), y roChip, roChipCol, roAmt, roDealer (croupier) de js/21.
const BJ_CHIPS=[10,25,50,100,250],BJ_MAX=1000,BJ_PAY=1.5,BJ_DECKS=6,BJ_RESHUFFLE=60; // BJ_RESHUFFLE: se baraja de nuevo cuando quedan menos cartas
const BJ_CCOL=['#e0485a','#3f8fe8','#2fbf6e','#9b4dff','#2a2d38'];
const BJ_SUIT=['♠','♥','♦','♣'],BJ_RANK=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const BJ_FELT={x:288,y:104,w:648,h:366},BJ_CW=64,BJ_CH=92,BJ_GAP=72; // BJ_GAP: separación entre cartas (se achica sola si la mano es larga)
const BJ_DECK={x:BJ_FELT.x+BJ_FELT.w-54,y:BJ_FELT.y+84};
const BJ_ROW={dealer:BJ_FELT.y+84,player:BJ_FELT.y+262}; // centro vertical de cada fila de cartas
const BJ_BACK={x:24,y:540,w:120,h:40},BJ_UNDO={x:672,y:486,w:128,h:44},BJ_CLEAR={x:808,y:486,w:128,h:44},BJ_DEAL={x:672,y:540,w:264,h:48};
const BJ_ACT=[0,1,2].map(i=>({x:300+i*210,y:492,w:190,h:56})); // Pedir · Plantarse · Doblar
const bjChipPos=i=>({x:316+i*58,y:508});
let bjOp=null;

// ---- lógica pura (sin dibujo) ----
function bjShoe(){const s=[];for(let d=0;d<BJ_DECKS;d++)for(let r=1;r<=13;r++)for(let k=0;k<4;k++)s.push({r,s:k});
 for(let i=s.length-1;i>0;i--){const j=Math.floor(slRand()*(i+1));[s[i],s[j]]=[s[j],s[i]]}return s}
function bjVal(h){let t=0,a=0;for(const c of h){t+=c.r===1?11:Math.min(c.r,10);if(c.r===1)a++}while(t>21&&a>0){t-=10;a--}return{v:t,soft:a>0}} // el as vale 11 o 1
const bjIsBJ=h=>h.length===2&&bjVal(h).v===21;
function bjResolve(P,D,w){ // manos finales y apuesta → cuánto se cobra (apuesta incluida)
 const pv=bjVal(P).v,dv=bjVal(D).v,pb=bjIsBJ(P),db=bjIsBJ(D);
 if(pb&&db)return{pay:w,kind:'push'};
 if(pb)return{pay:w+Math.floor(w*BJ_PAY),kind:'bj'};
 if(db)return{pay:0,kind:'dbj'};
 if(pv>21)return{pay:0,kind:'bust'};
 if(dv>21)return{pay:w*2,kind:'dbust'};
 if(pv>dv)return{pay:w*2,kind:'win'};
 if(pv<dv)return{pay:0,kind:'lose'};
 return{pay:w,kind:'push'}}
function bjSim(n=200000){ // prueba en consola: juega "plantarse en 17+" y devuelve el RTP (debería dar ~0.92–0.95)
 let bet=0,ret=0,shoe=bjShoe();for(let i=0;i<n;i++){if(shoe.length<BJ_RESHUFFLE)shoe=bjShoe();
  const P=[shoe.pop(),shoe.pop()],D=[shoe.pop(),shoe.pop()];
  if(!bjIsBJ(P)&&!bjIsBJ(D)){while(bjVal(P).v<17)P.push(shoe.pop());if(bjVal(P).v<=21)while(bjVal(D).v<17)D.push(shoe.pop())}
  bet++;ret+=bjResolve(P,D,1).pay}
 return{rtp:+(ret/bet).toFixed(4)}}

// ---- estado y acciones ----
function bjStart(){
 if(bjOp)return;const now=performance.now();
 bjOp={ph:'bet',shoe:bjShoe(),player:[],dealer:[],bet:0,order:[],wager:0,res:null,bank:coinBank,net:0,
  msg:'¡Hagan sus apuestas!',msgCol:'#cfd6e4',msgT:now,q:[],parts:[],hop:0,rt:0,lastFrame:now};
 if(sfxOk('slopen',100)){sfxTone(440,660,0.12,0.06,'triangle');sfxTone(660,990,0.16,0.05,'triangle',0.09)}}
const bjSay=(o,txt,col)=>{o.msg=txt;o.msgCol=col||'#cfd6e4';o.msgT=performance.now()};
function bjDeny(o,txt){bjSay(o,txt,'#ff8a8a');if(sfxOk('shopno',150))sfxTone(150,90,0.16,0.1,'square')}
function bjAt(o,ms,fn){o.q.push({t:performance.now()+ms,fn})} // cola de eventos con retraso (reparto, turno del crupier…)
function bjRun(o){const now=performance.now();for(let i=0;i<o.q.length;){if(o.q[i].t<=now){const f=o.q.splice(i,1)[0].fn;f()}else i++}}
function bjGive(o,hand,down){
 const c=o.shoe.pop();c.down=!!down;c.flipAt=0;c.px=BJ_DECK.x;c.py=BJ_DECK.y;c.born=performance.now();hand.push(c);
 if(sfxOk('bjcard',40)){sfxTone(1200,700,0.04,0.035,'square');sfxHiss('bandpass',2400,5200,0.07,0.03,1)}return c}
function bjReveal(o){const c=o.dealer[1];if(c&&c.down){c.down=false;c.flipAt=performance.now();if(sfxOk('bjflip',60))sfxTone(700,1000,0.06,0.04,'triangle')}}
function bjFresh(o){if(o.ph==='result'){o.ph='bet';o.player=[];o.dealer=[];o.res=null;bjSay(o,'¡Hagan sus apuestas!')}} // al tocar una ficha tras un resultado, arranca una ronda nueva (la apuesta sigue)
const bjCanBet=o=>o.ph==='bet'||o.ph==='result';
function bjAddChip(o,i){
 if(!bjCanBet(o))return;const v=BJ_CHIPS[i];
 if(o.bet+v>BJ_MAX){bjDeny(o,'La apuesta máxima es '+BJ_MAX+'.');return}
 if(!devOn&&o.bet+v>coinBank){bjDeny(o,'No te alcanza para sumar '+v+'.');return}
 bjFresh(o);o.bet+=v;o.order.push(v);if(sfxOk('rochip',30))sfxTone(1100+i*90,760,0.05,0.05,'square')}
function bjUndo(o){if(!bjCanBet(o)||!o.order.length)return;bjFresh(o);o.bet-=o.order.pop();if(sfxOk('rochip',30))sfxTone(520,380,0.05,0.04,'square')}
function bjClear(o){if(!bjCanBet(o)||!o.order.length)return;bjFresh(o);o.bet=0;o.order=[];if(sfxOk('rochip',30))sfxTone(420,260,0.1,0.05,'square')}
function bjLeave(o){if(bjCanBet(o)){bjOp=null;return}bjDeny(o,'Terminá la mano antes de salir.')}
function bjDeal(){
 const o=bjOp;if(!o||!bjCanBet(o))return;
 if(o.bet<=0){bjDeny(o,'Poné alguna ficha para apostar.');return}
 if(!devOn&&o.bet>coinBank){bjDeny(o,'No te alcanza para esa apuesta. Bajala.');return}
 let msg='Repartiendo…';if(o.shoe.length<BJ_RESHUFFLE){o.shoe=bjShoe();msg='Barajando…'}
 if(!devOn){coinBank-=o.bet;saveCoins()}o.bank=coinBank;o.wager=o.bet;
 o.player=[];o.dealer=[];o.res=null;o.q.length=0;o.parts.length=0;o.ph='deal';bjSay(o,msg);
 bjAt(o,0,()=>bjGive(o,o.player));bjAt(o,320,()=>bjGive(o,o.dealer));bjAt(o,640,()=>bjGive(o,o.player));bjAt(o,960,()=>bjGive(o,o.dealer,true));
 bjAt(o,1450,()=>bjAfterDeal(o))}
function bjAfterDeal(o){
 const pb=bjIsBJ(o.player),db=bjIsBJ(o.dealer);
 if(pb||db){o.ph='dealer';bjSay(o,pb&&db?'¡Blackjack de los dos!':pb?'¡BLACKJACK!':'El crupier mira su carta…','#ffd54a');bjReveal(o);bjAt(o,950,()=>bjSettle(o));return}
 o.ph='play';bjSay(o,'Tenés '+bjShow(o.player)+'. ¿Pedís, te plantás o doblás?')}
function bjHit(o){
 if(o.ph!=='play')return;o.ph='wait';bjGive(o,o.player);
 bjAt(o,550,()=>{const v=bjVal(o.player).v;
  if(v>21){o.ph='dealer';bjSay(o,'¡Te pasaste!','#ff8a8a');bjReveal(o);bjAt(o,800,()=>bjSettle(o))}
  else if(v===21)bjDealerPlay(o)
  else{o.ph='play';bjSay(o,'Tenés '+bjShow(o.player)+'. ¿Otra?')}})}
function bjStand(o){if(o.ph==='play')bjDealerPlay(o)}
function bjDealerPlay(o){o.ph='dealer';bjSay(o,'Juega el crupier…');bjReveal(o);bjAt(o,850,()=>bjDealerStep(o))}
function bjDealerStep(o){ // el crupier pide hasta llegar a 17 (y se planta en todos los 17, incluso el 17 blando)
 if(bjVal(o.dealer).v<17){bjGive(o,o.dealer);bjAt(o,800,()=>bjDealerStep(o))}else bjAt(o,400,()=>bjSettle(o))}
function bjDouble(o){
 if(o.ph!=='play')return;
 if(o.player.length!==2){bjDeny(o,'Solo podés doblar con las 2 primeras cartas.');return}
 if(!devOn&&coinBank<o.wager){bjDeny(o,'No te alcanza para doblar ('+o.wager+' más).');return}
 if(!devOn){coinBank-=o.wager;saveCoins()}o.bank=coinBank;o.wager*=2;o.ph='wait';
 bjSay(o,'¡Doblás! Una carta y se acabó.','#ffd54a');bjGive(o,o.player);
 bjAt(o,700,()=>{if(bjVal(o.player).v>21){o.ph='dealer';bjSay(o,'¡Te pasaste!','#ff8a8a');bjReveal(o);bjAt(o,800,()=>bjSettle(o))}else bjDealerPlay(o)})}
function bjSettle(o){
 const r=bjResolve(o.player,o.dealer,o.wager),w=o.wager,net=r.pay-w,now=performance.now(),pv=bjVal(o.player).v,dv=bjVal(o.dealer).v,M=n=>Math.abs(n).toLocaleString('es-AR');
 if(!devOn){coinBank+=r.pay;saveCoins()}o.bank=coinBank;
 o.res={kind:r.kind,pay:r.pay,w,net,pv,dv};o.ph='result';o.rt=now;o.net+=net;
 const T={bj:['¡BLACKJACK! Paga 3 a 2: +'+M(net)+'.','#7dffb0'],win:['¡Ganaste +'+M(net)+'! ('+pv+' contra '+dv+')','#7dffb0'],dbust:['El crupier se pasó con '+dv+'. ¡Ganaste +'+M(net)+'!','#7dffb0'],
  push:['Empate. Recuperás tu apuesta.','#ffd54a'],bust:['Te pasaste con '+pv+'. Perdés '+M(net)+'.','#ff8a8a'],lose:['Gana el crupier ('+dv+' contra '+pv+'). Perdés '+M(net)+'.','#9aa1b1'],dbj:['Blackjack del crupier. Perdés '+M(net)+'.','#9aa1b1']}[r.kind];
 if(r.kind==='bj'&&BJ_PAY!==1.5)T[0]='¡BLACKJACK! +'+M(net)+'.';
 bjSay(o,T[0],T[1]);
 if(net>0){const n=Math.min(46,10+Math.round(net/w*14));for(let i=0;i<n;i++)o.parts.push({x:BJ_FELT.x+BJ_FELT.w/2+(slRand()-0.5)*300,y:BJ_FELT.y+150,vx:(slRand()-0.5)*260,vy:-140-slRand()*260,t:0,sw:slRand()});
  sfxCoin(r.kind==='bj'?2:1);[523,659,784].forEach((f,i)=>sfxTone(f,f*1.01,0.2,0.05,'triangle',0.05+i*0.08));o.hop=now}
 else if(net===0)sfxTone(440,440,0.18,0.04,'triangle');
 else sfxTone(200,120,0.25,0.06,'triangle')}
function bjShow(h){const{v,soft}=bjVal(h);return soft&&v<21&&v>11?(v-10)+'/'+v:String(v)} // 'A+6' se muestra «7/17»
function bjKey(e){const o=bjOp;
 if(e.code==='Space'||e.code==='Enter')e.preventDefault();
 if(e.code==='Escape'||e.code==='KeyB'){e.preventDefault();if(!e.repeat)bjLeave(o);return}
 const m=/^(?:Digit|Numpad)([1-5])$/.exec(e.code);
 if(o.ph==='play'){if(m&&+m[1]<=3){e.preventDefault();if(!e.repeat)[bjHit,bjStand,bjDouble][+m[1]-1](o)}return}
 if(!bjCanBet(o))return;
 if(m){e.preventDefault();if(!e.repeat)bjAddChip(o,+m[1]-1);return}
 if(e.code==='Enter'||e.code==='Space'){if(!e.repeat)bjDeal();return}
 if(e.code==='Backspace'){e.preventDefault();bjUndo(o);return}
 if(e.code==='KeyC'){e.preventDefault();if(!e.repeat)bjClear(o)}}
function bjClick(){const o=bjOp;
 if(inR(BJ_BACK)){bjLeave(o);return}
 if(o.ph==='play'){for(let i=0;i<3;i++)if(inR(BJ_ACT[i])){[bjHit,bjStand,bjDouble][i](o);return}return}
 if(!bjCanBet(o))return;
 for(let i=0;i<BJ_CHIPS.length;i++){const c=bjChipPos(i);if(Math.hypot(mouse.x-c.x,mouse.y-c.y)<=24){bjAddChip(o,i);return}}
 if(inR(BJ_UNDO)){bjUndo(o);return}if(inR(BJ_CLEAR)){bjClear(o);return}
 if(inR(BJ_DEAL))bjDeal()}

// ---- dibujo ----
function bjDrawCard(x,y,w,h,c,face,sx=1,al=1){ // carta centrada en x,y · sx = ancho relativo (para el giro) · face = boca arriba
 ctx.save();ctx.globalAlpha*=al;ctx.translate(x,y);ctx.scale(Math.max(0.03,sx),1);
 ctx.shadowColor='rgba(0,0,0,.5)';ctx.shadowBlur=8;ctx.shadowOffsetY=3;
 let g=null;if(!face){g=ctx.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,'#3057d8');g.addColorStop(1,'#1b2f8a')}
 ctx.fillStyle=face?'#f8f4ea':g;ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,7);ctx.fill();
 ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 ctx.strokeStyle=face?'rgba(0,0,0,.35)':'rgba(255,255,255,.75)';ctx.lineWidth=1.3;ctx.stroke();
 ctx.textAlign='center';ctx.textBaseline='middle';
 if(face){const col=c.s===1||c.s===2?'#c81e2e':'#15161c',rk=BJ_RANK[c.r],su=BJ_SUIT[c.s];ctx.fillStyle=col;
  const corner=()=>{ctx.font='bold '+Math.round(w*0.3)+'px system-ui';ctx.fillText(rk,-w/2+w*0.2,-h/2+h*0.13);ctx.font=Math.round(w*0.26)+'px system-ui';ctx.fillText(su,-w/2+w*0.2,-h/2+h*0.13+w*0.27)};
  corner();ctx.save();ctx.rotate(Math.PI);corner();ctx.restore();
  ctx.font=Math.round(w*0.6)+'px system-ui';ctx.fillText(su,0,h*0.03)}
 else{ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1.2;ctx.beginPath();ctx.roundRect(-w/2+6,-h/2+6,w-12,h-12,4);ctx.stroke();
  ctx.fillStyle='#e0b24a';ctx.beginPath();ctx.moveTo(0,-h*0.2);ctx.lineTo(w*0.2,0);ctx.lineTo(0,h*0.2);ctx.lineTo(-w*0.2,0);ctx.closePath();ctx.fill()}
 ctx.restore()}
function drawBjIcon(cx,cy,s,t){ // dos cartas (as y rey = blackjack) en abanico, para la tienda
 const w=s*0.36,h=w*1.42,sw=Math.sin(t*1.6)*0.04;ctx.save();ctx.translate(cx,cy);
 ctx.save();ctx.translate(-w*0.32,0);ctx.rotate(-0.22+sw);bjDrawCard(0,0,w,h,{r:1,s:0},true);ctx.restore();
 ctx.save();ctx.translate(w*0.32,0);ctx.rotate(0.2-sw);bjDrawCard(0,0,w,h,{r:13,s:1},true);ctx.restore();
 ctx.restore()}
function bjBadge(x,y,h,hideDown){ // total de la mano en un cartelito (el crupier solo muestra lo que se ve)
 const cs=h.filter(c=>!c.down);if(!cs.length)return;const{v}=bjVal(cs),txt=bjShow(cs),bust=v>21,top=v===21;
 ctx.save();ctx.font='bold 18px system-ui';const w=Math.max(46,ctx.measureText(txt).width+26);
 ctx.fillStyle='rgba(6,16,12,.78)';ctx.beginPath();ctx.roundRect(x-w/2,y-17,w,34,17);ctx.fill();
 ctx.strokeStyle=bust?'#ff8a8a':top?'#ffd54a':'rgba(255,255,255,.35)';ctx.lineWidth=bust||top?2.2:1.2;ctx.stroke();
 ctx.fillStyle=bust?'#ff8a8a':top?'#ffd54a':'#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(bust?v+' ✕':txt,x,y+1);ctx.restore()}
function bjHand(o,hand,rowY,dt){ // dibuja las cartas de una mano; cada carta vuela desde el mazo y se re-acomoda sola
 const n=hand.length,now=performance.now(),gap=n<2?BJ_GAP:Math.min(BJ_GAP,(BJ_FELT.w-120-BJ_CW)/(n-1));
 hand.forEach((c,i)=>{const tx=BJ_FELT.x+BJ_FELT.w/2-(n-1)*gap/2+i*gap,k=Math.min(1,dt*13);
  c.px+=(tx-c.px)*k;c.py+=(rowY-c.py)*k;
  let face=!c.down,sx=1;if(c.flipAt){const p=(now-c.flipAt)/340;if(p<1){sx=Math.abs(Math.cos(p*Math.PI));face=p>=0.5}}
  bjDrawCard(c.px,c.py,BJ_CW,BJ_CH,c,face,sx,Math.min(1,(now-c.born)/110))})}
function drawBjOp(){
 const o=bjOp;if(!o)return;
 const now=performance.now(),t=now/1000,dt=Math.min(0.05,(now-o.lastFrame)/1000);o.lastFrame=now;
 bjRun(o);slotPartsStep(o,dt);
 const res=o.res,bet=bjCanBet(o),play=o.ph==='play',busy=!bet&&!play,show=bet?o.bet:o.wager;
 const can=devOn||(o.bet>0&&o.bet<=coinBank),over=bet&&!devOn&&o.bet>coinBank,pu=0.5+0.5*Math.sin(t*10),F=BJ_FELT,cx=F.x+F.w/2;
 ctx.save();
 ctx.fillStyle='#070912';ctx.fillRect(0,0,W,H);
 const bgc=o.ph==='result'&&res&&res.net>0?'#ffb33838':busy?'#a24dff30':'#14a05a2a';
 const bg=ctx.createRadialGradient(W/2+40,300,20,W/2+40,300,560);bg.addColorStop(0,bgc);bg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 30px system-ui';
 ctx.save();ctx.shadowColor='#14a05a';ctx.shadowBlur=18;ctx.fillText('BLACKJACK',W/2,52);ctx.restore();
 ctx.fillStyle='#8b93a6';ctx.font='13px system-ui';ctx.fillText('Blackjack paga '+(BJ_PAY===1.5?'3:2':BJ_PAY===1.2?'6:5':'×'+BJ_PAY)+' · Ganar paga 1:1 · El crupier se planta en 17',W/2,84);
 // billetera
 {const px=W-196,py=26,pw=172,ph=46;card(px,py,pw,ph,14,0.06);ctx.strokeStyle='rgba(255,209,102,.4)';ctx.lineWidth=1.3;ctx.beginPath();ctx.roundRect(px,py,pw,ph,14);ctx.stroke();
  coinIcon(px+28,py+ph/2,13,Math.max(0.2,Math.abs(Math.cos(t*2.2))));ctx.fillStyle='#ffd54a';ctx.font='bold 24px system-ui';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(devOn?'∞':o.bank.toLocaleString('es-AR'),px+54,py+ph/2+1)}
 // croupier + frase + apuesta
 roDealer(o,t,now);
 {const C={x:24,y:408,w:244,h:62};card(C.x,C.y,C.w,C.h,14,0.07);const k=Math.min(1,(now-o.msgT)/1000/0.25);ctx.save();ctx.globalAlpha=k;ctx.fillStyle=o.msgCol;ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
  const ls=wrapLines(o.msg,C.w-28).slice(0,3),lh=17,y0=C.y+C.h/2-(ls.length-1)*lh/2;ls.forEach((l,i)=>ctx.fillText(l,C.x+C.w/2,y0+i*lh));ctx.restore()}
 {const C={x:24,y:478,w:244,h:46};card(C.x,C.y,C.w,C.h,14,0.06);ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle='#8b93a6';ctx.font='bold 11px system-ui';ctx.fillText('APUESTA',C.x+16,C.y+C.h/2+1);
  ctx.textAlign='right';ctx.fillStyle=over?'#ff8a8a':'#ffd54a';ctx.font='bold 22px system-ui';ctx.fillText(show.toLocaleString('es-AR'),C.x+C.w-16,C.y+C.h/2+1)}
 // mesa (paño)
 {let g=ctx.createLinearGradient(0,F.y,0,F.y+F.h);g.addColorStop(0,'#0f7040');g.addColorStop(1,'#09492a');ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(F.x,F.y,F.w,F.h,16);ctx.fill();
  ctx.save();ctx.strokeStyle='#ffc23d';ctx.lineWidth=3;ctx.shadowColor='#ffb338';ctx.shadowBlur=10;ctx.stroke();ctx.restore();
  ctx.strokeStyle='rgba(255,244,214,.14)';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(F.x+14,F.y+14,F.w-28,F.h-28,10);ctx.stroke();
  ctx.fillStyle='rgba(255,244,214,.55)';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText('CRUPIER',cx,F.y+26);ctx.fillText('VOS',cx,F.y+212);
  for(let i=2;i>=0;i--)bjDrawCard(BJ_DECK.x+i*1.5,BJ_DECK.y-i*1.5,BJ_CW,BJ_CH,null,false,1,1); // mazo
  bjHand(o,o.dealer,BJ_ROW.dealer,dt);bjHand(o,o.player,BJ_ROW.player,dt);
  bjBadge(F.x+46,BJ_ROW.dealer,o.dealer);bjBadge(F.x+46,BJ_ROW.player,o.player);
  if(!o.player.length&&!o.dealer.length){ctx.fillStyle='rgba(255,244,214,.38)';ctx.font='15px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Poné fichas con 1–5 y repartí',cx,BJ_ROW.dealer+60)}
  if(show>0)roChip(F.x+F.w-54,F.y+F.h-44,22,roChipCol(show),roAmt(show),show>=1000?10:show>=100?11:12);
  if(o.ph==='result'&&res){const k=Math.min(1,(now-o.rt)/1000/0.3),sc=1+0.3*(1-k)*(1-k),n=res.net,col=n>0?'#7dffb0':n<0?'#ff8a8a':'#ffd54a';
   const txt=res.kind==='bj'?'¡BLACKJACK! +'+n.toLocaleString('es-AR'):n>0?'¡GANASTE +'+n.toLocaleString('es-AR')+'!':n<0?'PERDISTE −'+Math.abs(n).toLocaleString('es-AR'):'EMPATE';
   ctx.save();ctx.translate(cx,BJ_ROW.dealer+BJ_CH/2+40);ctx.scale(sc,sc);ctx.globalAlpha=k;ctx.font='bold 30px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.shadowColor=col;ctx.shadowBlur=n>0?18+10*pu:10;ctx.fillStyle=col;ctx.fillText(txt,0,0);ctx.restore()}}
 // monedas de premio
 for(const p of o.parts){ctx.globalAlpha=Math.max(0,Math.min(1,(2.4-p.t)/0.6));coinIcon(p.x,p.y,8,Math.max(0.2,Math.abs(Math.cos(p.t*7+p.sw*6))))}ctx.globalAlpha=1;
 // controles
 if(bet){
  for(let i=0;i<BJ_CHIPS.length;i++){const c=bjChipPos(i),hov=Math.hypot(mouse.x-c.x,mouse.y-c.y)<=24,afford=devOn||o.bet+BJ_CHIPS[i]<=coinBank;
   ctx.save();ctx.globalAlpha=afford?1:0.4;roChip(c.x,c.y-(hov?2:0),hov?22:20,BJ_CCOL[i],String(BJ_CHIPS[i]),BJ_CHIPS[i]>=100?12:13);
   ctx.globalAlpha=afford?0.75:0.3;ctx.fillStyle='#8b93a6';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('[ '+(i+1)+' ]',c.x,c.y+36);ctx.restore()}
  pill(BJ_UNDO,'DESHACER','#ffffff',false,13,o.order.length?1:0.4);pill(BJ_CLEAR,'BORRAR','#ffffff',false,13,o.order.length?1:0.4);
  const pulse=can&&o.ph==='result'?1+0.03*Math.sin(t*6):1;
  ctx.save();ctx.translate(BJ_DEAL.x+BJ_DEAL.w/2,BJ_DEAL.y+BJ_DEAL.h/2);ctx.scale(pulse,pulse);ctx.translate(-BJ_DEAL.x-BJ_DEAL.w/2,-BJ_DEAL.y-BJ_DEAL.h/2);
  pill(BJ_DEAL,o.ph==='result'?'OTRA MANO':'REPARTIR','#14a05a',can,18,can?1:0.45);ctx.restore();
  if(over){ctx.textAlign='center';ctx.fillStyle='#ff8a8a';ctx.font='11px system-ui';ctx.fillText('Apostás '+o.bet+' y tenés '+coinBank+' monedas · bajá la apuesta',BJ_DEAL.x+BJ_DEAL.w/2,BJ_DEAL.y-8)}
  ctx.textAlign='left';ctx.fillStyle='#6f7689';ctx.font='11px system-ui';ctx.fillText('1–5 fichas · Backspace deshacer · C borrar · Enter repartir',F.x+4,566)}
 else if(play){
  const dbl=o.player.length===2&&(devOn||coinBank>=o.wager),labs=['1 · PEDIR','2 · PLANTARSE','3 · DOBLAR'],cols=['#14a05a','#c8941a','#a24dff'];
  for(let i=0;i<3;i++){const ok=i<2||dbl;pill(BJ_ACT[i],labs[i],cols[i],ok,17,ok?1:0.45)}
  ctx.textAlign='center';ctx.fillStyle='#6f7689';ctx.font='11px system-ui';ctx.fillText(o.player.length===2?(dbl?'Doblar: apuesta ×2 y una sola carta más':'No te alcanza para doblar'):'Doblar solo con las 2 primeras cartas',cx,566)}
 else{ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#6f7689';ctx.font='bold 15px system-ui';ctx.fillText(o.ph==='deal'?'Repartiendo…':o.ph==='dealer'?'Juega el crupier…':'…',cx,520)}
 pill(BJ_BACK,'VOLVER','#ffffff',false,14,bet?1:0.4);
 ctx.restore()}
