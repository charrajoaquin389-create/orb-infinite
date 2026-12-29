// ================= PERKS (estilo Overwatch), solo en Supervivencia normal: en cada partida elegís un perk menor y después uno mayor =================
// Héroes con perks: Emilia, Vendetta e Itadori. Al final del archivo está la habilidad [2] de Vendetta (Torbellino carmesí).
// Para sumar otro héroe: agregalo a PERKS y enganchá sus efectos como los de Emilia, Vendetta o Itadori (abajo).
const PERK_WAVE={minor:3,major:6}; // se ofrecen al superar estas oleadas (los dos primeros jefes)
const PERKS={pulse:{
 minor:[{id:'ulti',ico:'❄️',name:'Invierno extendido',desc:'CERO ABSOLUTO cubre un área con un 27% más de radio.'},
        {id:'puck',ico:'🐱',name:'Puck inquieto',desc:'Puck dispara un 25% más rápido.'}],
 major:[{id:'freeze',ico:'🧊',name:'Ventisca',desc:'3 picos seguidos en un enemigo lo congelan 1 segundo. No afecta a jefes.'},
        {id:'big',ico:'🔷',name:'Témpanos',desc:'Tus picos son un 15% más grandes y aciertan más fácil.'}]},
 blast:{
 minor:[{id:'vcarga',ico:'🌙',name:'Carga extra',desc:'Tajo de arco suma una carga más (4 en total).'},
        {id:'vfilo',ico:'🗡️',name:'Filo hambriento',desc:'Tras una baja, tu próximo tajo llega más lejos y alcanza a un enemigo más. Dura 4 s.'}],
 major:[{id:'vmarca',ico:'🎯',name:'Marca de ejecución',desc:'Tu tajo marca. Golpear a un marcado consume la marca y hace daño extra (menos a jefes).'},
        {id:'vdanza',ico:'🌀',name:'Danza mortal',desc:'Si el Torbellino pasa junto a enemigos, deja un corte que daña a quien lo cruce. Recarga: 12 s.'}]},
 itadori:{
 minor:[{id:'icaza',ico:'👹',name:'Cazador de maldiciones',desc:'Golpear seguido al mismo enemigo suma daño, hasta +5 por puñetazo. Contra jefes, menos.'},
        {id:'ipresion',ico:'👊',name:'Presión constante',desc:'Cada golpe acelera tus puños un 5%, hasta 30%. Se pierde si dejás de atacar un momento.'}],
 major:[{id:'idestello',ico:'⚡',name:'Destello Negro',desc:'Tus puñetazos a veces sueltan un Destello Negro: daño extra y el siguiente sale más rápido.'},
        {id:'ialma',ico:'🔥',name:'Alma indomable',desc:'Recibir daño suma determinación. Con 4, tu próximo golpe lanza una onda. Hasta 3 por oleada.'}]}};
const PERK_TH={pulse:{col:'#7df9ff',bg:'#0b1a2a',hv:'#12324a',name:'#bfe9ff'},blast:{col:'#ff6b7a',bg:'#24090f',hv:'#4a1420',name:'#ffc4cb'},itadori:{col:'#ff7eb6',bg:'#230b18',hv:'#46152f',name:'#ffc9e0'}};
const perkTh=()=>PERK_TH[charId]||PERK_TH.pulse,perkCol=()=>perkTh().col;
const PF={n:3,window:2,dur:1,immune:3}; // congelar: picos necesarios · s para juntarlos · s congelado · s sin poder volver a congelarse

const normalRun=()=>mode==='survival'&&!plus&&!team; // Supervivencia normal (ni + ni equipo)
const perk={got:{},offer:null,tier:'',pend:0};
const perkOn=id=>perk.got.minor===id||perk.got.major===id;
const perkReset=()=>{CHARS.blast.melee.wave.n=VP.waves;Object.assign(perk,{got:{},offer:null,tier:'',pend:0})};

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
 if(p.id==='vcarga'){CHARS.blast.melee.wave.n=VP.waves+1;if(player.sw)player.sw.wv.n++}
 banner={t:2,max:2,text:'PERK · '+p.name.toUpperCase(),col:perkCol()};sfxTone(400,1200,0.35,0.14,'triangle')}
const _rsK=reset;reset=function(){perkReset();return _rsK.apply(this,arguments)};

// ---------- dibujo ----------
XH.ovr.push(()=>{ctx.save();for(const e of enemies)if(e.iceT>0){ctx.fillStyle='rgba(170,225,255,.55)';ctx.strokeStyle='#eaffff';ctx.lineWidth=2.5;ctx.beginPath();
 for(let i=0;i<6;i++){const a=i*Math.PI/3,R=e.r*(i%2?1.2:1.35);ctx.lineTo(e.x+Math.cos(a)*R,e.y+Math.sin(a)*R)}ctx.closePath();ctx.fill();ctx.stroke()}ctx.restore()});
const perkCard=i=>({x:W/2-285+i*300,y:150,w:270,h:260});
function perkDraw(){
 ctx.save();ctx.fillStyle='rgba(4,10,20,.86)';ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle=perkCol();ctx.font='bold 34px system-ui';ctx.fillText(perk.tier==='minor'?'PERK MENOR':'PERK MAYOR',W/2,78);
 ctx.fillStyle='#cfe6f5';ctx.font='15px system-ui';ctx.fillText('Elegí uno. Dura toda la partida.',W/2,114);
 perk.offer.forEach((p,i)=>{const r=perkCard(i),cx=r.x+r.w/2,hv=inR(r);
  ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,18);ctx.fillStyle=hv?perkTh().hv:perkTh().bg;ctx.fill();ctx.strokeStyle=perkCol();ctx.lineWidth=hv?3:1.5;ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='48px system-ui';ctx.fillText(p.ico,cx,r.y+56);
  ctx.fillStyle=perkTh().name;ctx.font='bold 20px system-ui';ctx.fillText(p.name,cx,r.y+112);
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

// ================= VENDETTA: perks y habilidad [2] TORBELLINO CARMESÍ =================
// Habilidad (inspirada en el dash giratorio de Vendetta en Overwatch): gira 720° con la espada mientras avanza hacia donde apuntás.
const VS={cd:7,dist:270,time:0.45,turns:2,reach:115,dmg:14,push:260,pushT:0.14}; // recarga s · distancia · duración · vueltas · alcance de la hoja · daño por vuelta · empujón
const VP={waves:CHARS.blast.melee.wave.n, // cargas base del Tajo de arco
 buffT:4,reach:1.35,pierce:90,          // Filo hambriento: segundos · alcance x · distancia extra para el enemigo adicional
 markT:3,markDmg:12,markBoss:5};        // Marca de ejecución: segundos · daño extra · daño extra a jefes
const VD={cd:12,life:3,dmg:9,cap:27,every:0.4,w:18}; // Danza mortal: recarga · duración del corte · daño por toque · tope por enemigo · cada cuánto · ancho

const vdsNew=()=>({cd:0,p:false,spin:null});
const vdpNew=()=>({buff:0,dzCd:0,trails:[],marked:new Set()});
let vds=vdsNew(),vdp=vdpNew(),vdsLatch=false;
const vdsOn=()=>charId==='blast'&&!!vds.spin;
const vdsRad=()=>player.r+upMeleeReach(VS.reach);
const vdBoss=e=>!!(e.bo||(e.t&&e.t.boss));

addEventListener('keydown',e=>{if(e.code==='Digit2'&&!e.repeat&&typeof player!=='undefined'&&player&&charId==='blast'&&scene==='play'&&!paused)vdsLatch=true});
XH.rst.push(()=>{vds=vdsNew();vdp=vdpNew();vdsLatch=false});

function vdsStart(){
 const s=player.sw;
 if(s.state==='windup'&&s.wave){s.wv.n++;s.wave=false} // no se pierde la carga del Tajo de arco que se estaba preparando
 if(s.tr&&!s.tr.done)s.tr.done=true;
 s.state='idle';s.t=0;s.vemp=false;s.vbasic=false;
 let a=player.ang;
 if(cfg.touch&&tj.aid<0){const m=Math.hypot(tj.mx,tj.my);if(m>0.2)a=Math.atan2(tj.my,tj.mx)} // en el celu, sin apuntar: va hacia donde caminás (para escapar)
 vds.spin={a,t:0,moved:0,hit:new Map(),near:false,pts:[[player.x,player.y]],side:s.rest,vd:vdMk(s,true,0),ang:a};
 vds.cd=VS.cd;player.vx=player.vy=0;
 rings.push({x:player.x,y:player.y,t:0,max:0.3,r0:player.r,r1:vdsRad(),col:'255,60,80',w:5});
 if(sfxOk('vds',80)){sfxHiss('bandpass',700,2600,0.4,0.16,1);sfxTone(320,120,0.3,0.1,'sawtooth')}
}
function vdsStep(dt){
 const sp=vds.spin,s=player.sw;
 sp.t+=dt;const q=Math.min(1,sp.t/VS.time);
 const step=Math.min(VS.dist-sp.moved,VS.dist*dt/VS.time),dx=Math.cos(sp.a),dy=Math.sin(sp.a),n=Math.max(1,Math.ceil(step/8));
 for(let i=0;i<n;i++){player.x=clamp(player.x+dx*step/n,player.r,WW-player.r);player.y=clamp(player.y+dy*step/n,player.r,WH-player.r);pushOut(player)}
 sp.moved+=step;sp.pts.push([player.x,player.y]);
 sp.ang=sp.a+sp.side*q*VS.turns*6.283185;
 const turn=Math.floor(Math.min(q,0.999)*VS.turns),R=vdsRad(),u=CHARS.blast.melee.ult;
 for(const e of enemies){
  if(!xhAlive(e))continue;const ex=e.x-player.x,ey=e.y-player.y,d=Math.hypot(ex,ey)||1;
  if(d>R+e.r)continue;
  sp.near=true;
  const last=sp.hit.get(e);if(last===turn)continue;sp.hit.set(e,turn); // un golpe por vuelta
  e.cutAng=Math.atan2(ey,ex)+1.5708;e.cutAt=performance.now();
  if(xhHit(e,VS.dmg,'#ff9aa5')>0){stats.hits++;burst(e.x,e.y,'#ff3b4a',6);shake=Math.max(shake,3);
   if(last===undefined){xhPush(e,ex/d*VS.push,ey/d*VS.push,VS.pushT); // empujoncito, una sola vez
    s.ult.charge=Math.min(u.max,s.ult.charge+u.perHit)}}
 }
 if(parts.length<150*Q.p)for(let i=0;i<2;i++){const a=sp.ang+(Math.random()-0.5),v=140+Math.random()*120,m=0.2+Math.random()*0.15;
  parts.push({x:player.x+Math.cos(a)*R*0.85,y:player.y+Math.sin(a)*R*0.85,vx:-Math.sin(a)*v*sp.side,vy:Math.cos(a)*v*sp.side,t:m,max:m,color:Math.random()<0.7?'#ff4d62':'#fff',s:1.5+Math.random(),ln:1})}
 if(q>=1){
  if(perkOn('vdanza')&&sp.near&&vdp.dzCd<=0){vdp.trails.push({pts:sp.pts,t:VD.life,done:new Map(),wait:new Map()});vdp.dzCd=VD.cd;if(sfxOk('vdz',80))sfxTone(1400,300,0.25,0.08,'triangle')}
  vds.spin=null;
 }
}
const vdSegD=(x,y,pts)=>{let best=1e9;for(let i=1;i<pts.length;i++){const[ax,ay]=pts[i-1],[bx,by]=pts[i],vx=bx-ax,vy=by-ay,v2=vx*vx+vy*vy||1,k=clamp(((x-ax)*vx+(y-ay)*vy)/v2,0,1);
  best=Math.min(best,Math.hypot(x-ax-vx*k,y-ay-vy*k))}return best};

XH.upd.push(dt=>{
 if(charId!=='blast'||!player.sw)return;
 const k=!!keys.Digit2,press=vdsLatch||(k&&!vds.p);vdsLatch=false;vds.p=k;
 if(vds.cd>0)vds.cd=Math.max(0,vds.cd-dt*upCdr());
 if(press&&vds.cd<=0&&!vds.spin&&player.sw.state!=='ult')vdsStart();
 if(vds.spin)vdsStep(dt);
 if(vdp.buff>0)vdp.buff-=dt;
 if(vdp.dzCd>0)vdp.dzCd-=dt;
 for(const e of vdp.marked){if((e.vdm-=dt)<=0||!xhAlive(e)){e.vdm=0;vdp.marked.delete(e)}}
 for(let i=vdp.trails.length-1;i>=0;i--){const T=vdp.trails[i];
  if((T.t-=dt)<=0){vdp.trails.splice(i,1);continue}
  for(const e of enemies){
   const w=(T.wait.get(e)||0)-dt;T.wait.set(e,w);
   const got=T.done.get(e)||0;
   if(w>0||got>=VD.cap||!xhAlive(e)||vdSegD(e.x,e.y,T.pts)>VD.w+e.r)continue;
   T.done.set(e,got+VD.dmg);T.wait.set(e,VD.every);
   if(xhHit(e,VD.dmg,'#ff6b7a')>0){stats.hits++;burst(e.x,e.y,'#ff3b4a',5)}}}
});

// ---------- enganches con la espada ----------
function vdMarkHit(e){ // golpe de tajo básico con Marca de ejecución
 if(!xhAlive(e))return;
 if(e.vdm>0){e.vdm=0;vdp.marked.delete(e);
  if(xhHit(e,vdBoss(e)?VP.markBoss:VP.markDmg,'#ffffff')>0){burst(e.x,e.y,'#fff',8);rings.push({x:e.x,y:e.y,t:0,max:0.28,r0:e.r*0.5,r1:e.r+30,col:'255,70,90',w:5});if(sfxOk('vdm',60))sfxTone(1500,500,0.1,0.08,'square')}}
 else{e.vdm=VP.markT;vdp.marked.add(e)}
}
function vdPierce(s,c){ // Filo hambriento: la hoja alcanza a un enemigo más, justo detrás del alcance del tajo
 const R=player.r+upMeleeReach(c.len*VP.reach),h=c.arc/2;let best=null,bd=R+VP.pierce;
 for(const e of enemies){
  if(s.hit.has(e)||!xhAlive(e))continue;const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy);
  if(d<=R+e.r||d-e.r>bd)continue;
  if(Math.abs(angDiff(Math.atan2(dy,dx)-s.center))>h+Math.asin(Math.min(1,e.r/d)))continue;
  best=e;bd=d-e.r}
 if(!best)return;
 s.hit.add(best);best.cutAng=Math.atan2(best.y-player.y,best.x-player.x)+1.5708;best.cutAt=performance.now();
 const a=Math.atan2(best.y-player.y,best.x-player.x);
 for(let i=0;i<8&&parts.length<150*Q.p;i++){const d=R*0.8+(bd-R*0.8)*i/7;parts.push({x:player.x+Math.cos(a)*d,y:player.y+Math.sin(a)*d,vx:Math.cos(a)*260,vy:Math.sin(a)*260,t:0.18,max:0.18,color:i%2?'#ff4d62':'#fff',s:2,ln:1})}
 if(xhHit(best,c.dmg,'#ffe066')>0){vdImpact(best,s.tr,s);if(perkOn('vmarca'))vdMarkHit(best)}
}
const _usV=updateSword;updateSword=function(dt){
 const s=player.sw;if(!s||charId!=='blast')return _usV(dt);
 if(vds.spin){ // mientras gira no hay tajos, ulti ni Tajo de arco (los tajos voladores ya lanzados siguen)
  updateSlashWaves(dt);wvLatch=false;s.wv.p1=!!keys.Digit1;
  for(let i=s.trails.length-1;i>=0;i--){const tr=s.trails[i];if(tr.done&&(tr.f+=dt)>=tr.max)s.trails.splice(i,1)}
  return}
 const c=CHARS.blast.melee,len=c.len,st=s.state,wasWave=!!s.wave;
 const emp=st!=='ult'&&!wasWave&&(st==='strike'?s.vemp:vdp.buff>0);
 const before=st==='strike'?new Set(s.hit):null;
 if(emp)c.len=len*VP.reach;
 try{_usV(dt)}finally{c.len=len}
 if(st==='windup'&&s.state==='strike'){s.vbasic=!wasWave;s.vemp=!wasWave&&vdp.buff>0;if(s.vemp)vdp.buff=0}
 else if(st==='strike'){
  if(s.vbasic&&perkOn('vmarca'))for(const e of s.hit)if(!before.has(e))vdMarkHit(e);
  if(s.state!=='strike'){if(s.vemp)vdPierce(s,c);s.vemp=false;s.vbasic=false}}
};
const _akV=achKill;achKill=function(q){const r=_akV.apply(this,arguments);if(charId==='blast'&&perkOn('vfilo'))vdp.buff=VP.buffT;return r};
const _clV=cabLock;cabLock=function(){return vdsOn()||_clV()}; // durante el giro el movimiento lo lleva la habilidad

// ---------- dibujo ----------
const _dsV=drawSword;drawSword=function(){
 const s=player.sw;if(!s||charId!=='blast')return _dsV();
 const c=CHARS.blast.melee,len=c.len,px=player.x,py=player.y,sp=vds.spin;
 if(sp){
  for(const tr of s.trails)drawTrail(tr,px,py);
  const R=vdsRad(),k=sp.side;
  drawVdSlash({ctr:sp.ang,a0:-k*3.6,a1:0,R,f:0,max:1,done:false,hot:0.8,vd:sp.vd},px,py);
  for(const[off,al]of[[0.7,0.22],[0.35,0.45],[0,1]]){ // hoja + dos imágenes residuales
   ctx.save();ctx.globalAlpha=al;ctx.translate(px,py);ctx.rotate(sp.ang-k*off);ctx.translate(player.r,0);ctx.scale(SWK,SWK);drawBlade(0,(R-player.r)/SWK,'#fff',3);ctx.restore()}
  return}
 const emp=s.state!=='ult'&&(s.state==='strike'?s.vemp:vdp.buff>0&&!s.wave);
 if(emp)c.len=len*VP.reach;
 try{_dsV()}finally{c.len=len}
 if(emp&&s.state!=='strike'){const p=0.5+0.5*Math.sin(performance.now()/90);ctx.save();ctx.strokeStyle='rgba(255,120,135,'+(0.45+0.4*p)+')';ctx.lineWidth=2.5;ctx.setLineDash([7,6]);
  ctx.beginPath();ctx.arc(px,py,player.r+9+2*p,0,7);ctx.stroke();ctx.restore()}
};
XH.und.push(()=>{ // corte de Danza mortal (en el piso, debajo de los enemigos)
 if(charId!=='blast'||!vdp.trails.length)return;ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 for(const T of vdp.trails){const a=Math.min(1,T.t/0.6),now=performance.now()/80;
  const path=()=>{ctx.beginPath();T.pts.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x,y));ctx.stroke()};
  for(const[w,col]of[[VD.w*2,'rgba(200,10,40,'+0.22*a+')'],[9,'rgba(255,50,75,'+0.75*a+')'],[2.5,'rgba(255,230,232,'+a+')']]){ctx.strokeStyle=col;ctx.lineWidth=w;path()}
  ctx.strokeStyle='rgba(255,120,135,'+0.8*a+')';ctx.lineWidth=2;
  for(let i=2;i<T.pts.length;i+=3){const[x,y]=T.pts[i],[qx,qy]=T.pts[i-1],g=Math.atan2(y-qy,x-qx)+1.1,L=11+5*Math.sin(now+i);ctx.beginPath();ctx.moveTo(x-Math.cos(g)*L,y-Math.sin(g)*L);ctx.lineTo(x+Math.cos(g)*L,y+Math.sin(g)*L);ctx.stroke()}}
 ctx.restore()});
XH.ovr.push(()=>{ // marcas de ejecución
 if(charId!=='blast'||!vdp.marked.size)return;ctx.save();
 for(const e of vdp.marked){if(!xhAlive(e))continue;const y=e.y-e.r-14,r=7+Math.sin(performance.now()/110);
  ctx.globalAlpha=Math.min(1,e.vdm/0.5);ctx.fillStyle='#ff2a3d';ctx.strokeStyle='#fff';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(e.x,y-r);ctx.lineTo(e.x+r*0.7,y);ctx.lineTo(e.x,y+r);ctx.lineTo(e.x-r*0.7,y);ctx.closePath();ctx.fill();ctx.stroke()}
 ctx.restore()});
XH.hud.push(()=>{ // botón / casilla de la habilidad [2], encima del Tajo de arco
 if(charId!=='blast')return;
 if(cfg.touch){drawAbBtn(1,'GIRO',Math.max(0,vds.cd),VS.cd,'#ff2a3d',!!vds.spin);return}
 const cx=W-52,cy=H-196,r=24,rdy=vds.cd<=0;
 ctx.save();ctx.fillStyle='rgba(10,12,18,.72)';ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
 ctx.strokeStyle=rdy?'#ff2a3d':'#3a4560';ctx.lineWidth=2.5;ctx.stroke();
 if(!rdy){ctx.strokeStyle='rgba(255,106,122,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,r+5,-1.5708,-1.5708+6.283*(1-vds.cd/VS.cd));ctx.stroke()}
 ctx.strokeStyle=rdy?'#ffd0d6':'#5a6580';ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,12,0.3,4.6);ctx.stroke();ctx.beginPath();ctx.arc(cx,cy,6,3.4,7.7);ctx.stroke(); // icono: torbellino
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=rdy?'#fff':'#8d94a3';ctx.font='bold 12px system-ui';ctx.fillText('2',cx-r+1,cy-r+2);
 if(!rdy){ctx.fillStyle='#ff9aa5';ctx.font='11px system-ui';ctx.textAlign='right';ctx.fillText(vds.cd.toFixed(1)+'s',cx-r-8,cy)}
 ctx.restore()});
{const n=abCount;abCount=()=>charId==='blast'?2:n()} // dos botones táctiles
{const _i=info;info=function(k){const r=_i(k);if(k==='blast')r[4]={t:'[2] Torbellino carmesí',d:'Giras con tu espada hacia donde apuntas: golpeas y empujas un poquito a los enemigos. Sirve para escapar.'};return r}}

// ================= ITADORI: perks =================
const IP={czT:2.5,czMax:5,czBoss:2,                      // Cazador: s sin golpearlo para perder la cuenta · daño extra máximo · máximo en jefes
 prT:1.2,prStep:0.05,prMax:6,                            // Presión: s sin atacar para perderla · velocidad por golpe · golpes máximos
 dsP:0.08,dsBoss:0.04,dsDmg:18,dsCd:0.5,                 // Destello Negro: probabilidad · en jefes · daño extra · enfriamiento restante x
 alN:4,alGap:0.5,alUses:3,alR:130,alDmg:30,alBoss:15};   // Alma: acumulaciones · s entre una y otra · usos por oleada · radio · daño · daño a jefes
const itpNew=()=>({pr:0,prT:0,dsLast:false,al:0,alGap:0,uses:0,wave:-1,hunted:new Set()});
let itp=itpNew();
XH.rst.push(()=>{itp=itpNew()});

function itWave(x,y){ // Alma indomable: onda expansiva alrededor del objetivo
 itp.al=0;itp.uses++;
 for(const e of enemies){if(!xhAlive(e))continue;const dx=e.x-x,dy=e.y-y,d=Math.hypot(dx,dy)||1;if(d>IP.alR+e.r)continue;
  if(xhHit(e,vdBoss(e)?IP.alBoss:IP.alDmg,'#ff9aaa')>0){burst(e.x,e.y,'#ff4d6d',6);if(!vdBoss(e))xhPush(e,dx/d*320,dy/d*320,0.15)}}
 rings.push({x,y,t:0,max:0.4,r0:10,r1:IP.alR,col:'255,60,90',w:9},{x,y,t:0,max:0.28,r0:6,r1:IP.alR*0.7,col:'110,150,255',w:5});
 shake=Math.max(shake,9);if(sfxOk('ialm',80))sfxTone(180,55,0.3,0.15,'square');
}
function itHit(e,x,y,first){ // efectos sobre cada enemigo que alcanza un puñetazo (first = primero de ese puño)
 const boss=vdBoss(e);
 if(perkOn('icaza')){
  const n=e.czT>0?e.czN:0,bonus=boss?Math.min(IP.czBoss,Math.floor(n/2)):Math.min(IP.czMax,n); // el 1er golpe no suma
  e.czN=Math.min(IP.czMax,n+1);e.czT=IP.czT;itp.hunted.add(e);
  if(bonus)xhHit(e,bonus,'#ffe066')}
 if(perkOn('ipresion')&&first){itp.pr=Math.min(IP.prMax,itp.pr+1);itp.prT=IP.prT}
 if(perkOn('idestello')&&first){
  if(!itp.dsLast&&xhAlive(e)&&Math.random()<(boss?IP.dsBoss:IP.dsP)){itp.dsLast=true; // nunca dos seguidos
   xhHit(e,IP.dsDmg,'#ff2d4d');player.fi.cd*=IP.dsCd;
   bfxSpawn(x,y,player.ang,false);shake=Math.max(shake,9);hitStop=Math.max(hitStop,0.06);
   if(dmgNums.length<55)dmgNums.push({x,y:y-34,n:'¡DESTELLO NEGRO!',t:0.8,color:'#ff2d4d'});
   if(sfxOk('ids',60))sfxTone(900,80,0.18,0.14,'sawtooth')}
  else itp.dsLast=false}
 if(perkOn('ialma')&&first&&itp.al>=IP.alN&&itp.uses<IP.alUses)itWave(e.x,e.y);
}
const _hfI=hitFist;hitFist=function(e,x,y,p){
 const first=!p.hit.size,hp=e.health.hp;_hfI(e,x,y,p);
 if(charId==='itadori'&&e.health.hp<hp)itHit(e,x,y,first)};
const _ufI=updateFist;updateFist=function(dt,rdt){
 const f=player.fi;
 if(f&&charId==='itadori'&&itp.pr&&!f.ult.ph&&f.cd>0)f.cd-=dt*(f.zone>0?CHARS.itadori.ult.zoneAtk:1)*upAtkSpeed()*IP.prStep*itp.pr;
 return _ufI(dt,rdt)};
const _hpI=hurtPlayer;hurtPlayer=function(n,src,own){
 const hp=player.health.hp,r=_hpI.apply(this,arguments);
 if(charId==='itadori'&&perkOn('ialma')&&player.health.hp<hp&&itp.alGap<=0&&itp.uses<IP.alUses&&itp.al<IP.alN){itp.al++;itp.alGap=IP.alGap;
  if(itp.al===IP.alN&&sfxOk('ialr',80))sfxTone(500,1100,0.2,0.1,'triangle')}
 return r};
XH.upd.push(dt=>{
 if(charId!=='itadori'||!player.fi)return;
 if(wave!==itp.wave){itp.wave=wave;itp.uses=0}
 if(itp.alGap>0)itp.alGap-=dt;
 if(player.fi.p.some(p=>p.t>=0)&&itp.pr)itp.prT=IP.prT;
 else if(itp.prT>0&&(itp.prT-=dt)<=0)itp.pr=0;
 for(const e of itp.hunted)if((e.czT-=dt)<=0||!xhAlive(e)){e.czT=0;e.czN=0;itp.hunted.delete(e)}});
XH.ovr.push(()=>{
 if(charId!=='itadori'||!player.fi)return;ctx.save();
 for(const e of itp.hunted){if(!xhAlive(e))continue;ctx.fillStyle='#ff7eb6';ctx.strokeStyle='#2a0710';ctx.lineWidth=1.5; // cuenta del Cazador
  for(let i=0;i<e.czN;i++){ctx.beginPath();ctx.arc(e.x+(i-(e.czN-1)/2)*8,e.y-e.r-12,3,0,7);ctx.fill();ctx.stroke()}}
 const x=player.x,y=player.y,R=player.r+9;
 if(itp.pr){ctx.strokeStyle='rgba(120,160,255,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,R,-1.5708,-1.5708+6.283*itp.pr/IP.prMax);ctx.stroke()}
 if(perkOn('ialma')&&itp.uses<IP.alUses){const full=itp.al>=IP.alN;
  if(full){ctx.strokeStyle='rgba(255,70,100,'+(0.5+0.4*Math.sin(performance.now()/90))+')';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,R+5,0,7);ctx.stroke()}
  for(let i=0;i<IP.alN;i++){ctx.fillStyle=i<itp.al?'#ff3355':'rgba(10,12,18,.65)';ctx.beginPath();ctx.arc(x+(i-(IP.alN-1)/2)*10,y+R+12,4,0,7);ctx.fill()}}
 ctx.restore()});
