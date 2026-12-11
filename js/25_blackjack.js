// ================= BLACKJACK (v1) =================
// Modo de juego aparte: tarjeta «BLACKJACK» en JUGAR (reemplaza a Defensa). Sin héroes ni oleadas.
// Juegas contra el BOT CROUPIER con FICHAS propias (empiezas con 500; NO usan las monedas de la tienda).
// SIN trucos: el mazo se baraja con slRand (crypto, js/20) y el bot juega con reglas fijas, no ve tu mano ni las cartas que vienen.
// Lo que lo hace «un pelín difícil» son las REGLAS DE LA CASA (ventaja de la casa ≈2% jugando con estrategia básica; ≈7-8% si pides «hasta 17» sin mirar al crupier (medido simulando 3 millones de manos)):
//  · 6 mazos; se rebaraja al pasar el 75% · Blackjack paga 6:5 (no 3:2) · el crupier PIDE con 17 blando
//  · sin rendirse ni seguro · doblar solo con 9, 10 u 11 duros (una carta) · dividir solo pares de la MISMA carta, una sola vez
//  · tras dividir no se dobla; ases divididos: una carta cada uno y el 21 ahí no cuenta como blackjack
// Hooks: index.html (script), js/02 (teclas), js/08 (clic y setScene), js/11 (tarjeta del menú y bucle de dibujo).
// Reusa de la ruleta (js/21): fichas (RO_CHIPS, roChip, roAmt) y el retrato del croupier (roDealer).

// ---------- MOTOR (puro: no toca la pantalla) ----------
const BJ_DECKS=6,BJ_CUT=234,BJ_MIN=5,BJ_BANK0=500,BJ_KEY='orbArena.bj.v1';
const BJ_RK=['A','2','3','4','5','6','7','8','9','10','J','Q','K'],BJ_ST=['♠','♥','♦','♣'];
const bjVal=c=>c.r===0?11:Math.min(10,c.r+1);
function bjTot(cs){let t=0,a=0;for(const c of cs){t+=bjVal(c);if(c.r===0)a++}while(t>21&&a>0){t-=10;a--}return{t,soft:a>0}}
const bjIsBJ=cs=>cs.length===2&&bjTot(cs).t===21;
function bjNewShoe(){const s=[];for(let d=0;d<BJ_DECKS;d++)for(let su=0;su<4;su++)for(let r=0;r<13;r++)s.push({r,s:su});
 for(let i=s.length-1;i>0;i--){const j=Math.floor(slRand()*(i+1));const t=s[i];s[i]=s[j];s[j]=t}return s}
const bjDealerHits=cs=>{const x=bjTot(cs);return x.t<17||(x.t===17&&x.soft)}; // el crupier pide con 17 blando
function bjPay(h,dc,dbj,split){ // lo que se COBRA por esta mano (apuesta incluida): 0 pierde · bet empata · 2×bet gana · 2,2×bet blackjack (6:5)
 const p=bjTot(h.c).t;if(p>21)return 0;
 if(!split&&bjIsBJ(h.c))return dbj?h.bet:h.bet*11/5;
 if(dbj)return 0;
 const d=bjTot(dc).t;
 if(d>21||p>d)return h.bet*2;
 return p===d?h.bet:0}
function bjCanDouble(h,split,bank){const x=bjTot(h.c);return h.c.length===2&&!split&&!h.sa&&!x.soft&&x.t>=9&&x.t<=11&&bank>=h.bet}
function bjCanSplit(P,bank){return P.length===1&&P[0].c.length===2&&P[0].c[0].r===P[0].c[1].r&&bank>=P[0].bet}
// ---- fin del motor ----

// ---------- estado ----------
const BJ_BACK={x:24,y:540,w:120,h:40},BJ_ACT=[{k:'hit',x:300,y:486,w:150,h:46},{k:'stand',x:460,y:486,w:150,h:46},{k:'dbl',x:620,y:486,w:150,h:46},{k:'split',x:780,y:486,w:150,h:46}];
const BJ_CLR={x:640,y:486,w:92,h:46},BJ_DEAL={x:742,y:486,w:188,h:46},BJ_NEXT={x:640,y:486,w:290,h:46},BJ_NEW={x:360,y:486,w:300,h:46};
const bjChipPos=i=>({x:332+i*60,y:509}),BJ_CX=610,BJ_CW=72,BJ_CH=102,BJ_SH={x:872,y:118};
const BJ_SAY={
 open:['Bienvenido. Yo reparto, vos te la jugás.','Soy el bot de la casa. La suerte la ponés vos.','Mesa abierta. Apostá lo que te animes.'],
 deal:['Repartiendo…','Cartas al aire.','Veamos qué te toca.'],
 bj:['¡Blackjack! Eso duele… pero paga 6 a 5.','Blackjack. Bien jugado.'],
 dbj:['Blackjack de la casa. Qué lástima.','Veintiuno directo. Así es la vida.'],
 win:['Buena mano. Que no se te suba a la cabeza.','Esta es tuya. La próxima no te regalo nada.','Cobrá, cobrá. Yo me recupero.'],
 lose:['La casa siempre vuelve.','Gané yo. ¿Otra ronda?','Mejor suerte la próxima, che.'],
 push:['Tablas. Nadie gana, nadie pierde.','Empate. Se quedan las fichas.'],
 bust:['Te pasaste. Pasa seguido.','Más de 21. Eso no se cobra.'],
 dbust:['Me pasé… me pasa una de cada cinco.','Uf, me pasé. Disfrutalo.'],
 broke:['Te quedaste sin fichas. ¿Probamos de nuevo con 500?']};
const bjPick=a=>a[Math.floor(slRand()*a.length)];
let bjS=null;
function bjLoad(){let r={};try{r=JSON.parse(localStorage.getItem(BJ_KEY))||{}}catch(e){}
 return{bank:isFinite(r.bank)&&r.bank>=0?Math.floor(r.bank):BJ_BANK0,best:isFinite(r.best)?Math.floor(r.best):BJ_BANK0,hands:r.hands|0,wins:r.wins|0,resets:r.resets|0}}
function bjSave(){if(!bjS)return;try{localStorage.setItem(BJ_KEY,JSON.stringify({bank:bjS.bank,best:bjS.best,hands:bjS.hands,wins:bjS.wins,resets:bjS.resets}))}catch(e){}}
function bjOpen(){
 const st=bjLoad(),now=performance.now();
 bjS=Object.assign(st,{shoe:bjNewShoe(),pos:0,ph:'bet',bet:0,last:25,chip:1,P:[],hi:0,split:false,D:[],q:[],msg:'',msgCol:'#cfd6e4',res:null,parts:[],say:'',sayT:now,exitAsk:0,shuf:0,hist:[],hop:0});
 bjSetBet();bjMsg(st.bank<BJ_MIN?'Sin fichas: empezá una partida nueva.':'Hacé tu apuesta y tocá REPARTIR.');bjSay(st.bank<BJ_MIN?bjPick(BJ_SAY.broke):bjPick(BJ_SAY.open));
 setScene('bj')}
function bjSetBet(){const s=bjS,cap=Math.floor(s.bank/5)*5;s.bet=cap<BJ_MIN?0:Math.min(s.last,cap)}
function bjMsg(t,c){bjS.msg=t;bjS.msgCol=c||'#cfd6e4'}
function bjSay(t){bjS.say=t;bjS.sayT=performance.now()}
function bjDeny(t){bjMsg(t,'#ff8a8a');if(sfxOk('shopno',150))sfxTone(150,90,0.16,0.1,'square')}
function bjAt(ms,fn){bjS.q.push({at:performance.now()+ms,fn})}
const bjMid=()=>bjS.ph==='deal'||bjS.ph==='player'||bjS.ph==='dealer'; // ronda en curso (la apuesta ya está en la mesa)
function bjGive(hand,up){const s=bjS;if(s.pos>=s.shoe.length){s.shoe=bjNewShoe();s.pos=0}
 const c=s.shoe[s.pos++];c.up=up!==false;c.t0=performance.now();c.fl=0;hand.push(c);
 if(sfxOk('bjd',60))sfxHiss('highpass',2500,6500,0.07,0.05,1);return c}

// ---------- flujo de la ronda ----------
function bjDeal(){const s=bjS;if(s.ph!=='bet'||s.q.length)return;
 if(s.bank<BJ_MIN)return;
 if(s.bet<BJ_MIN){bjDeny('Apostá al menos '+BJ_MIN+' fichas.');return}
 if(s.bet>s.bank){bjDeny('No te alcanza para esa apuesta.');return}
 let d=0;if(s.pos>=BJ_CUT){s.shoe=bjNewShoe();s.pos=0;d=700;bjSay('Barajando un mazo nuevo…');if(sfxOk('bjsh',300)){sfxHiss('bandpass',900,2600,0.6,0.04,2)}}else bjSay(bjPick(BJ_SAY.deal));
 s.bank-=s.bet;s.last=s.bet;s.hands++;bjSave();
 s.ph='deal';s.res=null;s.parts.length=0;s.split=false;s.hi=0;s.D=[];s.P=[{c:[],bet:s.bet,done:false,dbl:false,sa:false}];
 bjMsg('');
 bjAt(d,()=>bjGive(s.P[0].c));bjAt(d+380,()=>bjGive(s.D,true));bjAt(d+760,()=>bjGive(s.P[0].c));bjAt(d+1140,()=>bjGive(s.D,false));bjAt(d+1600,bjAfterDeal)}
function bjReveal(cb){const s=bjS,h=s.D[1];if(h&&!h.up){h.up=true;h.fl=performance.now();if(sfxOk('bjf',80))sfxTone(500,700,0.06,0.04,'triangle')}bjAt(520,cb)}
function bjAfterDeal(){const s=bjS;
 if(bjIsBJ(s.P[0].c)||bjIsBJ(s.D)){s.ph='dealer';bjReveal(bjSettle);return} // si el crupier muestra A o 10 mira su carta tapada: con blackjack se acaba ya
 s.ph='player';s.hi=0;bjMsg('Tu turno.')}
function bjCur(){return bjS.P[bjS.hi]}
function bjHit(){const s=bjS;if(s.ph!=='player'||s.q.length)return;const h=bjCur();bjGive(h.c);
 bjAt(420,()=>{const t=bjTot(h.c).t;if(t>=21)h.done=true;if(h.done)bjNext();else bjMsg('Tu turno.')})}
function bjStand(){const s=bjS;if(s.ph!=='player'||s.q.length)return;bjCur().done=true;bjNext()}
function bjDouble(){const s=bjS;if(s.ph!=='player'||s.q.length)return;const h=bjCur();
 if(!bjCanDouble(h,s.split,s.bank)){bjDeny(h.c.length===2&&s.bank<h.bet?'No te alcanzan las fichas para doblar.':'Solo se dobla con 9, 10 u 11 duros.');return}
 s.bank-=h.bet;h.bet*=2;h.dbl=true;bjSave();bjGive(h.c);bjMsg('Doblaste: una sola carta.','#ffd54a');bjAt(480,()=>{h.done=true;bjNext()})}
function bjSplit(){const s=bjS;if(s.ph!=='player'||s.q.length)return;
 if(!bjCanSplit(s.P,s.bank)){bjDeny(s.P.length>1?'Solo se divide una vez.':s.P[0].c.length===2&&s.P[0].c[0].r===s.P[0].c[1].r?'No te alcanzan las fichas para dividir.':'Solo se dividen dos cartas iguales (misma carta).');return}
 const h=s.P[0],c2=h.c.pop();s.bank-=h.bet;bjSave();s.split=true;h.sa=c2.r===0;
 s.P.push({c:[c2],bet:h.bet,done:false,dbl:false,sa:h.sa});s.hi=0;bjMsg('Dividiste.','#ffd54a');
 bjGive(h.c);bjAt(480,()=>{if(h.sa||bjTot(h.c).t>=21)h.done=true;bjNext()})}
function bjNext(){const s=bjS,i=s.P.findIndex(h=>!h.done);
 if(i<0){bjDealerTurn();return}
 s.hi=i;const h=s.P[i];
 if(h.c.length<2){bjGive(h.c);bjAt(480,()=>{if(h.sa||bjTot(h.c).t>=21)h.done=true;bjNext()});return} // la 2ª mano dividida recibe su segunda carta
 if(h.sa||bjTot(h.c).t>=21){h.done=true;bjNext();return} // 21: se planta solo
 bjMsg(s.split?'Mano '+(i+1)+' de '+s.P.length+'.':'Tu turno.')}
function bjDealerTurn(){const s=bjS;s.ph='dealer';
 if(!s.P.some(h=>bjTot(h.c).t<=21)){bjReveal(bjSettle);return} // todas tus manos se pasaron: el crupier no roba
 bjMsg('Juega el crupier…');bjReveal(bjDrawLoop)}
function bjDrawLoop(){const s=bjS;if(bjDealerHits(s.D)){bjGive(s.D,true);bjAt(700,bjDrawLoop)}else bjAt(300,bjSettle)}
function bjSettle(){const s=bjS,dbj=bjIsBJ(s.D),dt=bjTot(s.D).t;let ret=0,tot=0;const per=[];
 for(const h of s.P){const r=bjPay(h,s.D,dbj,s.split);ret+=r;tot+=h.bet;per.push({r,net:r-h.bet,pt:bjTot(h.c).t,bj:!s.split&&bjIsBJ(h.c)})}
 s.bank+=ret;const net=ret-tot,now=performance.now();
 if(net>0)s.wins++;if(s.bank>s.best)s.best=s.bank;
 s.res={net,ret,tot,per,dbj,dt};s.ph='result';s.hist.unshift(net>0?'W':net<0?'L':'P');if(s.hist.length>14)s.hist.pop();
 const f=n=>n.toLocaleString('es-AR');let m,c,say;
 if(s.P.length===1){const p=per[0];
  if(p.bj&&!dbj){m='¡BLACKJACK! Paga 6:5: +'+f(net);c='#7dffb0';say=bjPick(BJ_SAY.bj)}
  else if(dbj&&p.bj){m='Blackjack de los dos: empate.';c='#ffd54a';say=bjPick(BJ_SAY.push)}
  else if(dbj){m='Blackjack del crupier. Perdés −'+f(-net);c='#ff8a8a';say=bjPick(BJ_SAY.dbj)}
  else if(p.pt>21){m='Te pasaste de 21. Perdés −'+f(-net);c='#ff8a8a';say=bjPick(BJ_SAY.bust)}
  else if(dt>21){m='El crupier se pasó. ¡Ganás +'+f(net)+'!';c='#7dffb0';say=bjPick(BJ_SAY.dbust)}
  else if(net>0){m='Tus '+p.pt+' le ganan a '+dt+'. ¡Ganás +'+f(net)+'!';c='#7dffb0';say=bjPick(BJ_SAY.win)}
  else if(net<0){m='El crupier tiene '+dt+' contra tus '+p.pt+'. Perdés −'+f(-net);c='#ff8a8a';say=bjPick(BJ_SAY.lose)}
  else{m='Empate a '+dt+'. Recuperás tu apuesta.';c='#ffd54a';say=bjPick(BJ_SAY.push)}}
 else{m=net>0?'Ganás +'+f(net)+' entre las dos manos.':net<0?'Perdés −'+f(-net)+' entre las dos manos.':'Quedás a mano entre las dos manos.';c=net>0?'#7dffb0':net<0?'#ff8a8a':'#ffd54a';say=bjPick(net>0?BJ_SAY.win:net<0?BJ_SAY.lose:BJ_SAY.push)}
 if(Math.floor(s.bank/5)*5<BJ_MIN){m+=' · Te quedaste sin fichas.';say=bjPick(BJ_SAY.broke)}
 bjMsg(m,c);bjSay(say);bjSave();
 if(net>0){s.hop=now;const n=Math.min(40,10+Math.round(net/Math.max(1,tot)*10));for(let i=0;i<n;i++)s.parts.push({x:BJ_CX+(slRand()-0.5)*260,y:360,vx:(slRand()-0.5)*260,vy:-160-slRand()*260,t:0,sw:slRand()});
  sfxCoin(net>=tot*2?2:1);[523,659,784].forEach((fq,i)=>sfxTone(fq,fq*1.01,0.2,0.05,'triangle',0.05+i*0.08))}
 else if(net<0)sfxTone(200,120,0.25,0.06,'triangle')}
function bjNextRound(){const s=bjS;if(s.ph!=='result'||s.q.length)return;
 s.ph='bet';s.P=[];s.D=[];s.res=null;s.split=false;bjSetBet();
 if(Math.floor(s.bank/5)*5<BJ_MIN)bjMsg('Sin fichas: empezá una partida nueva.','#ff8a8a');else bjMsg('Hacé tu apuesta y tocá REPARTIR.');
 if(sfxOk('rochip',30))sfxTone(700,900,0.05,0.04,'square')}
function bjNewGame(){const s=bjS;if(s.ph!=='bet'||s.bank>=BJ_MIN)return;s.bank=BJ_BANK0;s.resets++;s.last=25;bjSetBet();bjSave();bjMsg('Partida nueva: 500 fichas.','#7dffb0');bjSay(bjPick(BJ_SAY.open))}
function bjAddChip(i){const s=bjS;if(s.ph!=='bet'||s.q.length||s.bank<BJ_MIN)return;s.chip=i;const v=RO_CHIPS[i];
 if(s.bet+v>s.bank){bjDeny('No te alcanza para sumar '+v+'.');return}
 s.bet+=v;if(sfxOk('rochip',30))sfxTone(1100+i*90,760,0.05,0.05,'square')}
function bjClear(){const s=bjS;if(s.ph!=='bet'||!s.bet)return;s.bet=0;if(sfxOk('rochip',30))sfxTone(420,260,0.1,0.05,'square')}
function bjExit(){const s=bjS,now=performance.now();
 if(bjMid()&&now-s.exitAsk>2800){s.exitAsk=now;bjMsg('Si salís ahora perdés la apuesta. Tocá VOLVER otra vez para salir.','#ffb338');return}
 bjSave();bjS=null;setScene('menu');playOpen=true;playSel=2}

// ---------- entrada ----------
function bjKey(e){const s=bjS;if(!s)return;
 if(e.code==='Escape'){e.preventDefault();if(!e.repeat)bjExit();return}
 if(e.repeat&&e.code!=='Backspace')return;
 if(s.ph==='bet'){
  if(s.bank<BJ_MIN){if(e.code==='Enter'||e.code==='Space'){e.preventDefault();bjNewGame()}return}
  if(e.code==='Enter'||e.code==='Space'){e.preventDefault();bjDeal();return}
  if(e.code==='Backspace'||e.code==='KeyC'){e.preventDefault();bjClear();return}
  const m=/^(Digit|Numpad)([1-5])$/.exec(e.code);if(m){e.preventDefault();bjAddChip(+m[2]-1)}
  return}
 if(s.ph==='result'){if(e.code==='Enter'||e.code==='Space'){e.preventDefault();bjNextRound()}return}
 if(s.ph==='player'){
  if(e.code==='KeyH'||e.code==='ArrowUp'){e.preventDefault();bjHit()}
  else if(e.code==='KeyS'||e.code==='ArrowDown'||e.code==='Enter'||e.code==='Space'){e.preventDefault();bjStand()}
  else if(e.code==='KeyD'){e.preventDefault();bjDouble()}
  else if(e.code==='KeyP'){e.preventDefault();bjSplit()}}}
function bjClick(){const s=bjS;if(!s)return;
 if(inR(BJ_BACK)){bjExit();return}
 if(s.ph==='bet'){
  if(s.bank<BJ_MIN){if(inR(BJ_NEW))bjNewGame();return}
  for(let i=0;i<RO_CHIPS.length;i++){const c=bjChipPos(i);if(Math.hypot(mouse.x-c.x,mouse.y-c.y)<=28){bjAddChip(i);return}}
  if(inR(BJ_CLR))bjClear();else if(inR(BJ_DEAL))bjDeal();
  return}
 if(s.ph==='result'){if(inR(BJ_NEXT))bjNextRound();return}
 if(s.ph==='player'){for(const b of BJ_ACT)if(inR(b)){if(b.k==='hit')bjHit();else if(b.k==='stand')bjStand();else if(b.k==='dbl')bjDouble();else bjSplit();return}}}

// ---------- dibujo ----------
function bjCardDraw(c,x,y,now){ // x,y: esquina superior izquierda de destino; la carta sale de la zapata
 let p=Math.min(1,(now-c.t0)/300);p=1-Math.pow(1-p,3);
 const cx=BJ_SH.x+(x-BJ_SH.x)*p,cy=BJ_SH.y+(y-BJ_SH.y)*p;
 let sx=1,up=c.up;if(c.fl){const f=Math.min(1,(now-c.fl)/280);sx=Math.abs(1-2*f);up=f>=0.5;if(f>=1)c.fl=0}
 ctx.save();ctx.translate(cx+BJ_CW/2,cy+BJ_CH/2);ctx.scale(Math.max(0.03,sx),1);ctx.translate(-BJ_CW/2,-BJ_CH/2);ctx.globalAlpha=0.4+0.6*p;
 ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=8;ctx.shadowOffsetY=3;
 ctx.beginPath();ctx.roundRect(0,0,BJ_CW,BJ_CH,7);ctx.fillStyle=up?'#f7f4ea':'#1b3a7a';ctx.fill();ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 if(up){
  const red=c.s===1||c.s===2,col=red?'#d02030':'#15161c';
  ctx.strokeStyle='#c9c4b3';ctx.lineWidth=1.2;ctx.stroke();
  ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='bold 19px system-ui';ctx.fillText(BJ_RK[c.r],15,18);ctx.font='bold 16px system-ui';ctx.fillText(BJ_ST[c.s],15,36);
  ctx.font='bold 40px system-ui';ctx.fillText(BJ_ST[c.s],BJ_CW/2,BJ_CH/2+4);
  ctx.save();ctx.translate(BJ_CW,BJ_CH);ctx.rotate(Math.PI);ctx.font='bold 19px system-ui';ctx.fillText(BJ_RK[c.r],15,18);ctx.font='bold 16px system-ui';ctx.fillText(BJ_ST[c.s],15,36);ctx.restore()
 }else{
  ctx.strokeStyle='#cdd7ff';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(5,5,BJ_CW-10,BJ_CH-10,5);ctx.stroke();
  ctx.save();ctx.beginPath();ctx.roundRect(5,5,BJ_CW-10,BJ_CH-10,5);ctx.clip();ctx.strokeStyle='rgba(205,215,255,.35)';ctx.lineWidth=1.2;
  for(let k=-BJ_CH;k<BJ_CW+BJ_CH;k+=11){ctx.beginPath();ctx.moveTo(k,0);ctx.lineTo(k+BJ_CH,BJ_CH);ctx.moveTo(k+BJ_CH,0);ctx.lineTo(k,BJ_CH);ctx.stroke()}ctx.restore();
  ctx.fillStyle='rgba(12,26,66,.9)';ctx.beginPath();ctx.arc(BJ_CW/2,BJ_CH/2,13,0,7);ctx.fill();ctx.strokeStyle='#ffc23d';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#ffc23d';ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('OA',BJ_CW/2,BJ_CH/2+1)}
 ctx.restore()}
function bjHandX(n,step,cx){const tw=BJ_CW+(n-1)*step;return cx-tw/2}
function bjTotTxt(cs,hideHole){ // texto del total (con el As contando como 1 u 11)
 if(hideHole){return cs[0]?String(bjVal(cs[0])===11?'A':bjVal(cs[0])):''}
 const x=bjTot(cs);return x.soft&&x.t<21?(x.t-10)+' / '+x.t:String(x.t)}
function bjBadge(cx,y,txt,col,fs){ctx.save();ctx.font='bold '+(fs||15)+'px system-ui';const w=ctx.measureText(txt).width+22;ctx.fillStyle='rgba(6,12,10,.78)';ctx.beginPath();ctx.roundRect(cx-w/2,y-12,w,24,12);ctx.fill();
 ctx.strokeStyle=col;ctx.lineWidth=1.5;ctx.stroke();ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,cx,y+1);ctx.restore()}
function bjTick(now,dt){const s=bjS;
 while(s.q.length&&s.q[0].at<=now){const a=s.q.shift();a.fn()}
 for(let i=s.parts.length-1;i>=0;i--){const p=s.parts[i];p.t+=dt;p.vy+=720*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.t>1.6||p.y>H+20)s.parts.splice(i,1)}}
function drawBj(dt){
 if(!bjS){bjOpen();return}
 const s=bjS,now=performance.now(),t=now/1000;bjTick(now,dt);if(!bjS)return;
 // mesa de fieltro
 ctx.save();
 let g=ctx.createRadialGradient(BJ_CX,300,60,BJ_CX,300,640);g.addColorStop(0,'#14693f');g.addColorStop(0.55,'#0c4529');g.addColorStop(1,'#04130b');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='rgba(255,194,61,.16)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(BJ_CX,300,350,215,0,0,7);ctx.stroke();
 ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#ffd54a';ctx.font='bold 28px system-ui';try{ctx.letterSpacing='4px'}catch(e){}ctx.fillText('BLACKJACK',24,32);try{ctx.letterSpacing='0px'}catch(e){}
 ctx.fillStyle='#8fc7a6';ctx.font='12px system-ui';ctx.fillText('Manos: '+s.hands+'  ·  Ganadas: '+s.wins+'  ·  Mejor saldo: '+s.best.toLocaleString('es-AR'),24,58);
 s.hist.forEach((h,i)=>{ctx.fillStyle=h==='W'?'#3fe08a':h==='L'?'#ff5d62':'#d9c05a';ctx.beginPath();ctx.arc(30+i*16,78,5,0,7);ctx.fill()});
 // saldo
 ctx.textAlign='right';ctx.fillStyle='#8fc7a6';ctx.font='bold 11px system-ui';ctx.fillText('TUS FICHAS',W-24,20);
 roChip(W-36,44,13,'#e8a820','',1);
 ctx.fillStyle='#fff';ctx.font='bold 26px system-ui';ctx.fillText(s.bank.toLocaleString('es-AR'),W-58,46);
 // retrato del bot
 roDealer(s,t,now);
 ctx.save();ctx.font='bold 11px system-ui';ctx.fillStyle='rgba(8,10,16,.85)';ctx.beginPath();ctx.roundRect(34,110,44,20,10);ctx.fill();ctx.strokeStyle='#3fe08a';ctx.lineWidth=1.2;ctx.stroke();ctx.fillStyle='#3fe08a';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('● BOT',56,120.5);ctx.restore();
 // globo de texto del crupier
 {const bx=24,by=412,bw=244,bh=72;ctx.save();ctx.fillStyle='rgba(6,14,10,.82)';ctx.beginPath();ctx.roundRect(bx,by,bw,bh,12);ctx.fill();ctx.strokeStyle='rgba(255,194,61,.5)';ctx.lineWidth=1.3;ctx.stroke();
  ctx.fillStyle='#e9f3ec';ctx.font='13px system-ui';ctx.textAlign='left';ctx.textBaseline='middle';const L=wrapLines(s.say,bw-24);L.slice(0,3).forEach((l,k)=>ctx.fillText(l,bx+12,by+bh/2+(k-(Math.min(3,L.length)-1)/2)*17));ctx.restore()}
 // zapata
 ctx.save();for(let k=0;k<4;k++){ctx.fillStyle='#1b3a7a';ctx.strokeStyle='#cdd7ff';ctx.lineWidth=1.2;ctx.beginPath();ctx.roundRect(BJ_SH.x-k*2,BJ_SH.y-k*2,BJ_CW*0.78,BJ_CH*0.78,5);ctx.fill();ctx.stroke()}
 ctx.fillStyle='#8fc7a6';ctx.font='11px system-ui';ctx.textAlign='left';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(BJ_DECKS+' mazos · '+(s.shoe.length-s.pos)+' cartas',BJ_SH.x+22,BJ_SH.y+BJ_CH*0.78+14);ctx.restore();
 // cartas del crupier
 const hide=s.D.length>1&&!s.D[1].up&&!s.D[1].fl;
 {const n=s.D.length,x0=bjHandX(n,34,BJ_CX);s.D.forEach((c,i)=>bjCardDraw(c,x0+i*34,104,now));
  if(n){const full=s.ph==='result'||s.ph==='dealer'||(n>1&&!hide),tx=bjTotTxt(s.D,!full);bjBadge(BJ_CX,224,'CRUPIER · '+tx,'#ffd54a',13)}}
 // mensaje central
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 20px system-ui';ctx.fillStyle=s.msgCol;ctx.shadowColor='rgba(0,0,0,.7)';ctx.shadowBlur=6;ctx.fillText(s.msg,BJ_CX,264);ctx.restore();
 // manos del jugador
 const np=s.P.length;
 s.P.forEach((h,i)=>{
  const cxh=np===1?BJ_CX:BJ_CX+(i===0?-165:165),step=np===1?34:30,x0=bjHandX(h.c.length,step,cxh),act=s.ph==='player'&&s.hi===i&&np>1;
  if(act){ctx.save();ctx.strokeStyle='#ffd54a';ctx.shadowColor='#ffd54a';ctx.shadowBlur=14;ctx.lineWidth=2.5;ctx.beginPath();ctx.roundRect(x0-10,296,BJ_CW+(h.c.length-1)*step+20,BJ_CH+16,12);ctx.stroke();ctx.restore()}
  h.c.forEach((c,k)=>bjCardDraw(c,x0+k*step,304,now));
  if(h.c.length){const x=bjTot(h.c),bust=x.t>21;bjBadge(cxh,426,bust?'SE PASÓ · '+x.t:bjTotTxt(h.c,false),bust?'#ff8a8a':'#ffffff',15)}
  if(s.ph==='result'&&s.res&&s.res.per[i]){const p=s.res.per[i],txt=p.bj&&p.net>0?'BLACKJACK +'+p.net:p.net>0?'+'+p.net:p.net<0?'−'+(-p.net):'EMPATE';bjBadge(cxh,462,txt,p.net>0?'#7dffb0':p.net<0?'#ff8a8a':'#ffd54a',14)}
  else{roChip(cxh,460,15,roChipCol(h.bet),roAmt(h.bet),10);if(h.dbl){ctx.fillStyle='#ffd54a';ctx.font='bold 11px system-ui';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText('×2',cxh+22,460)}}
 });
 // apuesta (fase de apuesta)
 if(s.ph==='bet'){
  const cap=s.bank>=BJ_MIN;ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='#8fc7a6';ctx.font='bold 12px system-ui';ctx.fillText(cap?'TU APUESTA':'',BJ_CX,318);
  if(cap){if(s.bet>0)roChip(BJ_CX,370,36,roChipCol(s.bet),roAmt(s.bet),20);else{ctx.strokeStyle='rgba(255,255,255,.3)';ctx.setLineDash([6,6]);ctx.lineWidth=2;ctx.beginPath();ctx.arc(BJ_CX,370,36,0,7);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='rgba(255,255,255,.4)';ctx.font='bold 13px system-ui';ctx.fillText('SIN FICHAS',BJ_CX,370)}}
  ctx.restore()}
 // partículas
 for(const p of s.parts){ctx.save();ctx.globalAlpha=Math.max(0,1-p.t/1.6);ctx.translate(p.x,p.y);ctx.scale(Math.abs(Math.cos(p.t*9+p.sw*6)),1);ctx.fillStyle='#ffc23d';ctx.beginPath();ctx.arc(0,0,7,0,7);ctx.fill();ctx.strokeStyle='#a56a00';ctx.lineWidth=1.5;ctx.stroke();ctx.restore()}
 // controles
 if(s.ph==='bet'){
  if(s.bank<BJ_MIN)pill(BJ_NEW,'PARTIDA NUEVA · 500',"#3fe08a",true,16);
  else{
   for(let i=0;i<RO_CHIPS.length;i++){const c=bjChipPos(i),on=Math.hypot(mouse.x-c.x,mouse.y-c.y)<=28;roChip(c.x,c.y-(on?3:0),24,RO_CCOL[i],String(RO_CHIPS[i]),14)}
   ctx.fillStyle='#8fc7a6';ctx.font='11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Tocá fichas para sumar a la apuesta',bjChipPos(2).x,548);
   pill(BJ_CLR,'BORRAR','#ffffff',false,13,s.bet?1:0.45);pill(BJ_DEAL,'REPARTIR · '+s.bet,'#ffb338',true,16,s.bet>=BJ_MIN?1:0.5)}
 }else if(s.ph==='result'){pill(BJ_NEXT,'OTRA MANO  ›','#3fe08a',true,17)}
 else{
  const h=s.P[s.hi],can=s.ph==='player'&&!s.q.length&&h;
  const ok={hit:can,stand:can,dbl:can&&bjCanDouble(h,s.split,s.bank),split:can&&bjCanSplit(s.P,s.bank)};
  const lab={hit:'PEDIR  [H]',stand:'PLANTARSE  [S]',dbl:'DOBLAR  [D]',split:'DIVIDIR  [P]'},col={hit:'#3fe08a',stand:'#ff7a45',dbl:'#ffb338',split:'#6ea8ff'};
  for(const b of BJ_ACT)pill(b,lab[b.k],col[b.k],ok[b.k],14,ok[b.k]?1:0.4)}
 pill(BJ_BACK,'‹ VOLVER','#ffffff',false,14);
 ctx.fillStyle='rgba(143,199,166,.7)';ctx.font='11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillText('Blackjack paga 6:5  ·  El crupier pide con 17 blando  ·  Doblar con 9–11  ·  Una sola división  ·  Sin seguro',BJ_CX+30,589);
 ctx.restore()}
