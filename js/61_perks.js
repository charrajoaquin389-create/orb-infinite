// ================= PERKS (estilo Overwatch), solo en Supervivencia normal: en cada partida elegís un perk menor y después uno mayor =================
// Para sumar otro héroe: agregalo a PERKS y enganchá sus efectos como los de Emilia (abajo).
const PERK_WAVE={minor:3,major:6}; // se ofrecen al superar estas oleadas (los dos primeros jefes)
const PERKS={pulse:{
 minor:[{id:'ulti',ico:'❄️',name:'Invierno extendido',desc:'CERO ABSOLUTO cubre un área con un 27% más de radio.'},
        {id:'puck',ico:'🐱',name:'Puck inquieto',desc:'Puck dispara un 25% más rápido.'}],
 major:[{id:'freeze',ico:'🧊',name:'Ventisca',desc:'3 picos seguidos en un enemigo lo congelan 1 segundo. No afecta a jefes.'},
        {id:'big',ico:'🔷',name:'Témpanos',desc:'Tus picos son un 15% más grandes y aciertan más fácil.'}]}};
const PF={n:3,window:2,dur:1,immune:3}; // congelar: picos necesarios · s para juntarlos · s congelado · s sin poder volver a congelarse

const normalRun=()=>mode==='survival'&&!plus&&!team; // Supervivencia normal (ni + ni equipo)
const perk={got:{},offer:null,tier:'',pend:0};
const perkOn=id=>perk.got.minor===id||perk.got.major===id;
const perkReset=()=>Object.assign(perk,{got:{},offer:null,tier:'',pend:0});

// ---------- efectos de Emilia ----------
const _czK=castZone;castZone=function(){if(!perkOn('ulti'))return _czK();const u=CHARS[charId].ult,s=u.scale;u.scale=s*1.27;try{_czK()}finally{u.scale=s}};
const _ciK=compInterval;compInterval=function(){return _ciK()/(perkOn('puck')?1.25:1)};
const _fsK=fireSpike;fireSpike=function(i){_fsK(i);if(perkOn('big')){const b=bullets[bullets.length-1];b.r*=1.15;b.sz=1.15}};
function perkHit(e){ // lo llama js/03 cuando un pico principal acierta
 if(!perkOn('freeze')||e.bo||e.t.boss||e.iceT>0||e.iceImm>0||!e.health.alive)return;
 e.iceN=(e.iceW>0?e.iceN:0)+1;e.iceW=PF.window;
 if(e.iceN>=PF.n){e.iceN=0;e.iceT=PF.dur;e.stun=Math.max(e.stun||0,PF.dur);sfxFreeze();burst(e.x,e.y,'#e6f6ff',10)}}

// ---------- elección ----------
const _uwK=updateWaves;updateWaves=function(dt){const was=wst;_uwK(dt);
 const P=PERKS[charId];if(!P||!normalRun()||was!=='fight'||wst!=='break'||perk.pend>0)return;
 const tier=!perk.got.minor&&wave>=PERK_WAVE.minor?'minor':!perk.got.major&&wave>=PERK_WAVE.major?'major':'';
 if(tier){perk.tier=tier;perk.pend=0.6}};
const _upK=update;update=function(rdt){
 if(perk.offer)return; // la partida se frena mientras elegís
 _upK(rdt);
 for(const e of enemies){if(e.iceW>0)e.iceW-=rdt;if(e.iceImm>0)e.iceImm-=rdt;if(e.iceT>0&&(e.iceT-=rdt)<=0)e.iceImm=PF.immune}
 if(perk.pend>0&&player.health.alive&&!over&&(perk.pend-=rdt)<=0){
  if(upOffer||pact.offer||lb.open||colIn)perk.pend=0.3;else{perk.pend=0;perk.offer=PERKS[charId][perk.tier];mouse.down=false;sfxTone(500,1000,0.3,0.12,'triangle')}}};
function perkPick(i){const p=perk.offer&&perk.offer[i];if(!p)return;perk.got[perk.tier]=p.id;perk.offer=null;
 banner={t:2,max:2,text:'PERK · '+p.name.toUpperCase(),col:'#7df9ff'};sfxTone(400,1200,0.35,0.14,'triangle')}
const _rsK=reset;reset=function(){perkReset();return _rsK.apply(this,arguments)};

// ---------- dibujo ----------
XH.ovr.push(()=>{ctx.save();for(const e of enemies)if(e.iceT>0){ctx.fillStyle='rgba(170,225,255,.55)';ctx.strokeStyle='#eaffff';ctx.lineWidth=2.5;ctx.beginPath();
 for(let i=0;i<6;i++){const a=i*Math.PI/3,R=e.r*(i%2?1.2:1.35);ctx.lineTo(e.x+Math.cos(a)*R,e.y+Math.sin(a)*R)}ctx.closePath();ctx.fill();ctx.stroke()}ctx.restore()});
const perkCard=i=>({x:W/2-285+i*300,y:150,w:270,h:260});
function perkDraw(){
 ctx.save();ctx.fillStyle='rgba(4,10,20,.86)';ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle='#7df9ff';ctx.font='bold 34px system-ui';ctx.fillText(perk.tier==='minor'?'PERK MENOR':'PERK MAYOR',W/2,78);
 ctx.fillStyle='#cfe6f5';ctx.font='15px system-ui';ctx.fillText('Elegí uno. Dura toda la partida.',W/2,114);
 perk.offer.forEach((p,i)=>{const r=perkCard(i),cx=r.x+r.w/2,hv=inR(r);
  ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,18);ctx.fillStyle=hv?'#12324a':'#0b1a2a';ctx.fill();ctx.strokeStyle='#7df9ff';ctx.lineWidth=hv?3:1.5;ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='48px system-ui';ctx.fillText(p.ico,cx,r.y+56);
  ctx.fillStyle='#bfe9ff';ctx.font='bold 20px system-ui';ctx.fillText(p.name,cx,r.y+112);
  ctx.fillStyle='#eef7ff';ctx.font='15px system-ui';upWrap(p.desc,r.w-34).forEach((l,k)=>ctx.fillText(l,cx,r.y+148+k*21));
  ctx.fillStyle='#6f8aa0';ctx.font='bold 12px system-ui';ctx.fillText(cfg.touch?'TOCÁ PARA ELEGIR':'['+(i+1)+']',cx,r.y+r.h-18)});
 ctx.restore()}
const _cdK=drawCountdown;drawCountdown=function(){_cdK();if(perk.offer&&scene==='play'&&!over&&!paused)perkDraw()};

// ---------- entrada ----------
const perkBlock=()=>!!perk.offer&&scene==='play'&&!paused&&!over&&!setOpen;
function perkTap(x,y){ptr(x,y);for(let i=0;i<2;i++)if(inR(perkCard(i)))return perkPick(i)}
addEventListener('mousedown',e=>{if(!perkBlock()||e.target!==cv)return;e.preventDefault();e.stopImmediatePropagation();if(e.button===0)perkTap(e.clientX,e.clientY)},true);
addEventListener('touchstart',e=>{if(!perkBlock()||e.target!==cv)return;e.preventDefault();e.stopImmediatePropagation();const t=e.changedTouches[0];perkTap(t.clientX,t.clientY)},{capture:true,passive:false});
addEventListener('keydown',e=>{if(!perkBlock()||e.code==='KeyF')return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
 if(e.code==='Digit1'||e.code==='Numpad1')perkPick(0);else if(e.code==='Digit2'||e.code==='Numpad2')perkPick(1)},true);
