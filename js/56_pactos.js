// ================= PACTOS DE RIESGO =================
// Supervivencia: cada PACT.every oleadas superadas podés aceptar una maldición. Si aguantás PACT.dur oleadas, cobrás el premio; si morís, lo perdés.
// Se engancha envolviendo: updateWaves, update, updateEnemy, updateMedkits, hurtPlayer, mkHealth, waveKinds, drawCountdown y reset.
// Tiene que cargarse ANTES de js/53 para recibir los toques antes que el minimapa.
const PACT={every:7,dur:3,delay:1.2};
const pactCoins=n=>{coinBank+=n;runCoins+=n;saveCoins()},pactFrags=n=>{if(!devOn){fragBank+=n;fragSave()}};
const PACTS=[
 {id:'furia',name:'Furia desatada',ico:'💢',col:'#ff6b4a',mal:'Los enemigos se mueven y atacan 30% más rápido.',premio:'+150 monedas',win:()=>pactCoins(150)},
 {id:'sinmed',name:'Sin botiquines',ico:'🚫',col:'#6dff9c',mal:'Los botiquines dejan de funcionar.',premio:'+10 fragmentos',win:()=>pactFrags(10)},
 {id:'fragil',name:'Piel de papel',ico:'💔',col:'#ff5a8a',mal:'Recibís 40% más de daño.',premio:'+20% de daño hasta el final de la partida',win:()=>{UP.dmg*=1.2}},
 {id:'titanes',name:'Titanes',ico:'🗿',col:'#b46bff',mal:'Los enemigos tienen 50% más de vida.',premio:'+30% de vida máxima hasta el final de la partida',win:()=>{const h=player.health,a=Math.round(h.max*0.3);h.max+=a;h.heal(a)}},
 {id:'horda',name:'La horda',ico:'👥',col:'#ffb338',mal:'Llegan 40% más de enemigos.',premio:'+180 monedas',win:()=>pactCoins(180)},
 // pactos que cambian las reglas
 {id:'cielo',name:'Cielo en llamas',ico:'☄️',col:'#ff9a5c',dur:1,mal:'Llueven meteoritos durante la próxima oleada.',premio:'+12 fragmentos',win:()=>pactFrags(12)},
 {id:'polvora',name:'Pólvora',ico:'💣',col:'#ffd23f',mal:'Los enemigos explotan al morir.',premio:'+220 monedas',win:()=>pactCoins(220)}];
const pact={on:null,left:0,offer:null,pend:0,at:0};
const pactIs=id=>!!pact.on&&pact.on.id===id;
function pactReset(){pact.on=null;pact.left=0;pact.offer=null;pact.pend=0}
function pactOpen(){
 const pool=[...PACTS],o=[];while(o.length<3)o.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
 pact.offer=o;pact.at=performance.now();mouse.down=false;for(const k in keys)keys[k]=false;tjReset();tj.ultT=tj.b1=tj.b2=0;sfxTone(220,110,0.5,0.14,'sawtooth')}
function pactPick(i){ // i = -1: no aceptar
 if(!pact.offer||performance.now()-pact.at<600)return; // margen para no aceptar sin querer mientras estabas disparando
 const p=pact.offer[i];pact.offer=null;mouse.down=false;
 if(!p){sfxTone(400,300,0.1,0.08,'square');return}
 pact.on=p;pact.left=p.dur||PACT.dur;if(p.id==='cielo'&&wst==='fight')meteorOn=true;banner={t:2,max:2,text:'PACTO SELLADO · '+p.name.toUpperCase(),col:p.col};sfxTone(130,520,0.45,0.18,'sawtooth');shake=Math.max(shake,8)}
function pactCleared(){ // se acaba de superar una oleada
 if(mode!=='survival')return;
 if(pact.on&&--pact.left<=0){const p=pact.on;pact.on=null;p.win();banner={t:2.6,max:2.6,text:'¡PACTO CUMPLIDO! '+p.premio.toUpperCase(),col:'#ffd54a'};sfxCoin(3);sfxTone(500,1200,0.4,0.14,'triangle')}
 if(!pact.on&&wave%PACT.every===0)pact.pend=PACT.delay}
const _uwP=updateWaves;updateWaves=function(dt){const was=wst;_uwP(dt);if(was==='fight'&&wst==='break')pactCleared()};
const _upP=update;update=function(dt){
 if(pact.offer)return; // la partida se frena mientras elegís
 _upP(dt);
 if(pact.pend>0&&player.health.alive&&!over&&(pact.pend-=dt)<=0){if(upOffer||upPend>0||lb.open||colIn)pact.pend=0.3;else{pact.pend=0;pactOpen()}}};
// ---------- maldiciones ----------
const _ueP=updateEnemy;updateEnemy=function(e,dt){return _ueP(e,pactIs('furia')?dt*1.3:dt)};
const _umP=updateMedkits;updateMedkits=function(dt){if(pactIs('sinmed'))for(const m of medkits)if(!m.mimic&&!m.hid)m.cd=Math.max(m.cd,0.6);_umP(dt)};
const _hpP=hurtPlayer;hurtPlayer=function(n,src,own){return _hpP(pactIs('fragil')?n*1.4:n,src,own)};
const _mhP=mkHealth;mkHealth=function(n){return _mhP(pactIs('titanes')?Math.round(n*1.5):n)};
const _wkP=waveKinds;waveKinds=function(n){const q=_wkP(n);return pactIs('horda')?q.concat(q.filter(()=>Math.random()<0.4)):q};
const _mwP=meteorWave;meteorWave=function(){_mwP();if(pactIs('cielo'))meteorOn=true}; // Pólvora se engancha en js/03
const _rsP=reset;reset=function(){pactReset();return _rsP.apply(this,arguments)};
// ---------- pantalla ----------
const pactCard=i=>({x:W/2-395+i*270,y:138,w:250,h:296});
const pactNo=()=>({x:W/2-140,y:462,w:280,h:46});
function pactDraw(){
 ctx.save();ctx.fillStyle='rgba(12,2,8,.86)';ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle='#ff6b6b';ctx.font='bold 34px system-ui';ctx.fillText('PACTO DE RIESGO',W/2,64);
 ctx.fillStyle='#e8d5dc';ctx.font='15px system-ui';ctx.fillText('Aguantá lo que dura la maldición y cobrás el premio. Si morís, lo perdés.',W/2,104);
 pact.offer.forEach((p,i)=>{
  const r=pactCard(i),cx=r.x+r.w/2,hv=inR(r);
  ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,18);ctx.fillStyle='#160c16';ctx.fill();if(hv){ctx.fillStyle=p.col+'22';ctx.fill()}
  ctx.strokeStyle=p.col;ctx.lineWidth=hv?3:1.8;ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='42px system-ui';ctx.fillText(p.ico,cx,r.y+42);
  ctx.fillStyle=p.col;ctx.font='bold 19px system-ui';ctx.fillText(p.name,cx,r.y+88);
  ctx.fillStyle='#ff8a8a';ctx.font='bold 11px system-ui';ctx.fillText('MALDICIÓN · '+(p.dur===1?'1 OLEADA':(p.dur||PACT.dur)+' OLEADAS'),cx,r.y+122);
  ctx.fillStyle='#f1e4ea';ctx.font='14px system-ui';upWrap(p.mal,r.w-30).forEach((l,k)=>ctx.fillText(l,cx,r.y+144+k*19));
  ctx.fillStyle='#ffd54a';ctx.font='bold 11px system-ui';ctx.fillText('PREMIO',cx,r.y+204);
  ctx.fillStyle='#ffe9a0';ctx.font='bold 15px system-ui';upWrap(p.premio,r.w-30).forEach((l,k)=>ctx.fillText(l,cx,r.y+227+k*19));
  ctx.fillStyle='#7d6a74';ctx.font='bold 12px system-ui';ctx.fillText(cfg.touch?'TOCÁ PARA ACEPTAR':'['+(i+1)+']',cx,r.y+r.h-16)});
 pill(pactNo(),'NO, GRACIAS','#ffffff',false,15);
 ctx.restore()}
const _cdP=drawCountdown;drawCountdown=function(){
 _cdP();
 if(scene!=='play'||over)return;
 if(pact.on){ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 13px system-ui';const s=pact.on.ico+' '+pact.on.name+' · '+(pact.left===1?'última oleada':'faltan '+pact.left+' oleadas'),w=ctx.measureText(s).width+24;
  ctx.fillStyle='rgba(10,6,12,.72)';ctx.beginPath();ctx.roundRect(W/2-w/2,102,w,24,8);ctx.fill();ctx.strokeStyle=pact.on.col;ctx.lineWidth=1.3;ctx.stroke();ctx.fillStyle='#fff';ctx.fillText(s,W/2,115);ctx.restore()}
 if(pact.offer&&!paused)pactDraw()};
// ---------- entrada (fase de captura: mientras elegís, nada llega al juego) ----------
const pactBlock=()=>!!pact.offer&&scene==='play'&&!paused&&!over&&!setOpen;
function pactTap(x,y){ptr(x,y);if(inR(pactNo()))return pactPick(-1);for(let i=0;i<3;i++)if(inR(pactCard(i)))return pactPick(i)}
addEventListener('mousedown',e=>{if(!pactBlock()||e.target!==cv)return;e.preventDefault();e.stopImmediatePropagation();if(e.button===0)pactTap(e.clientX,e.clientY)},true);
addEventListener('touchstart',e=>{if(!pactBlock()||e.target!==cv)return;e.preventDefault();e.stopImmediatePropagation();const t=e.changedTouches[0];pactTap(t.clientX,t.clientY)},{capture:true,passive:false});
addEventListener('keydown',e=>{if(!pactBlock()||e.code==='KeyF')return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
 const m=/^(Digit|Numpad)([0-3])$/.exec(e.code);if(m)pactPick(+m[2]-1);else if(e.code==='Escape')pactPick(-1)},true);
