// ================= PERKS (estilo Overwatch), solo en Supervivencia normal: en cada partida elegís un perk menor y después uno mayor =================
// Héroes con perks: Emilia, Vendetta, Itadori, Mago eléctrico, Osario, Megaknight, Ramattra, Jotaro, Orion, Ram, Choso y Reaper. También están acá la habilidad [2] de Vendetta (Torbellino carmesí) y la de Ramattra (Vórtice voraz).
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
        {id:'ialma',ico:'🔥',name:'Alma indomable',desc:'Recibir daño suma determinación. Con 4, tu próximo golpe lanza una onda. Hasta 3 por oleada.'}]},
 storm:{
 minor:[{id:'evolt',ico:'⚡',name:'Voltaje creciente',desc:'Cada 2 s sin recibir daño, tu rayo salta a un enemigo más (hasta 3). Un golpe lo reinicia.'},
        {id:'epolar',ico:'🧲',name:'Polaridad inversa',desc:'Tus dos rayos van al mismo enemigo. Menos cobertura, mejor contra los que aguantan mucho.'}],
 major:[{id:'etorre',ico:'🗼',name:'Bobina doble',desc:'Tu Torre Tesla descarga sobre un enemigo más a la vez.'},
        {id:'eojo',ico:'🌀',name:'Ojo de la tormenta',desc:'Tu ulti atrae ligeramente a su centro a los enemigos que entran. No a los jefes.'}]},
 osario:{
 minor:[{id:'ocruz',ico:'🎯',name:'Fuego cruzado',desc:'Si los tres rayos le pegan al mismo enemigo, recibe 10 de daño extra.'},
        {id:'odeuda',ico:'🦴',name:'Deuda de hueso',desc:'Tus rayos dejan un daño que sigue: 3 por segundo durante 3 s. No se acumula.'}],
 major:[{id:'ocem',ico:'🪦',name:'Cementerio',desc:'Sepulcro ascendente saca tres filas de huesos en abanico.'},
        {id:'ojui',ico:'💀',name:'Juicio implacable',desc:'El rayo de Juicio Óseo gira despacio siguiendo tu puntería mientras dispara.'}]},
 maz:{
 minor:[{id:'gfuria',ico:'🔥',name:'Furia del aterrizaje',desc:'Al caer del Salto Titán se activa Furia sola, sin gastar su recarga.'},
        {id:'gsalto',ico:'🎯',name:'Salto dirigido',desc:'En el aire movés la mira hasta 3 s. Apretá la ulti de nuevo para caer antes.'}],
 major:[{id:'gcombo',ico:'💥',name:'Combo devastador',desc:'Tras 3 ataques seguidos a un mismo enemigo, el siguiente es un golpe descendente que explota.'},
        {id:'gpuno',ico:'🧲',name:'Puño gravitacional',desc:'Tus golpes atraen un poco a los enemigos pequeños antes de pegar, y ya no los empujan.'}]},
 ramattra:{
 minor:[{id:'rrafaga',ico:'🔮',name:'Ráfaga de vacío',desc:'Al disparar sin parar, el bastón suelta cada tanto 6 proyectiles extra en abanico.'},
        {id:'rpeso',ico:'⚫',name:'Peso muerto',desc:'Los enemigos que mueren en el Vórtice voraz dejan una pequeña explosión gravitacional.'}],
 major:[{id:'rtitan',ico:'⏳',name:'Voluntad titánica',desc:'En Forma Titán, cada baja la alarga 1 s. Durante la ulti, 0,5 s.'},
        {id:'rvida',ico:'💜',name:'Abrazo del vacío',desc:'Recuperás 7 de vida por segundo mientras estés dentro del Vórtice voraz.'}]},
 choso:{
 minor:[{id:'chcarga',ico:'⏩',name:'Circulación acelerada',desc:'Sangre Perforante tarda un 40% menos en cargarse.'},
        {id:'chbarra',ico:'🩸',name:'Reserva de sangre',desc:'Tu medidor de sangre es un 50% más grande: guardás para más rayos.'}],
 major:[{id:'chlluvia',ico:'🌧️',name:'Diluvio escarlata',desc:'El Estallido Escarlata lanza muchos más picos, con anillos enteros para todos lados.'},
        {id:'chpicos',ico:'🔺',name:'Sangre endurecida',desc:'Los picos de tu ulti y de Cosecha de sangre son más grandes y aciertan más fácil.'}]}};
const PERK_TH={pulse:{col:'#7df9ff',bg:'#0b1a2a',hv:'#12324a',name:'#bfe9ff'},blast:{col:'#ff6b7a',bg:'#24090f',hv:'#4a1420',name:'#ffc4cb'},itadori:{col:'#ff7eb6',bg:'#230b18',hv:'#46152f',name:'#ffc9e0'},storm:{col:'#ffe14d',bg:'#231d06',hv:'#453a0c',name:'#fff2ae'},osario:{col:'#f3ecd8',bg:'#1c1a14',hv:'#38332a',name:'#fff8e6'},maz:{col:'#ffb347',bg:'#2a1705',hv:'#4f2c0a',name:'#ffd9a0'},ramattra:{col:'#c04dff',bg:'#1c0833',hv:'#35145c',name:'#e9d5ff'},choso:{col:'#ff4d67',bg:'#22060c',hv:'#450d19',name:'#ffc4cc'}};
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

// ================= MAGO ELÉCTRICO: perks =================
const EP={every:2,max:3,jump:160,      // Voltaje creciente: s sin daño por cada salto · saltos máximos · distancia de cada salto
 pull:35};                             // Ojo de la tormenta: velocidad de atracción (un enemigo común camina a 115)
const epNew=()=>({arcs:[],bolt:null,extra:null});
let ep=epNew();
XH.rst.push(()=>{ep=epNew()});
const epLevel=()=>Math.min(EP.max,Math.floor(stats.noHitT/EP.every)); // stats.noHitT: segundos desde el último daño recibido

function epChain(from,skip){ // Voltaje creciente: el rayo salta de enemigo en enemigo
 const R=CHARS.storm.ray;let cur=from;
 for(let n=epLevel();n>0;n--){
  let best=null,bd=EP.jump;
  for(const e of enemies){if(skip.has(e)||!xhAlive(e))continue;const d=Math.hypot(e.x-cur.x,e.y-cur.y)-e.r;if(d<=bd&&clearLine(cur.x,cur.y,e.x,e.y,4)){bd=d;best=e}}
  if(!best)return;
  skip.add(best);ep.arcs.push({x0:cur.x,y0:cur.y,x1:best.x,y1:best.y,t:0,seed:Math.random()*1e6|0});
  if(xhHit(best,R.dmg,'#7ad0ff')>0){burst(best.x,best.y,'#7ad0ff',4);burst(best.x,best.y,'#fff',1);if(!best.bo)best.stun=Math.max(best.stun||0,R.stun)}
  cur=best}
}
const _frE=fireRays;fireRays=function(){
 _frE();if(charId!=='storm')return;
 const [a,b]=player.st.rays.slice(-2);
 if(perkOn('epolar')&&a.tgt&&b.tgt&&a.tgt!==b.tgt){ // los dos al que está más cerca de la mira (sin la descarga extra: el daño total no sube)
  const score=e=>Math.abs(angDiff(Math.atan2(e.y-player.y,e.x-player.x)-player.ang))+Math.hypot(e.x-player.x,e.y-player.y)*0.0005;
  const e=score(a.tgt)<=score(b.tgt)?a.tgt:b.tgt;for(const r of[a,b]){r.tgt=e;r.tx=e.x;r.ty=e.y}}
 if(perkOn('evolt'))a.shot=b.shot={done:false,skip:new Set([a.tgt,b.tgt])}; // una sola cadena por disparo
};
const _lrE=landRay;landRay=function(r){
 _lrE(r);
 if(r.shot&&!r.shot.done&&r.tgt){r.shot.done=true;epChain(r.tgt,r.shot.skip)}
};
XH.upd.push(dt=>{ // corre después de la Torre Tesla
 if(charId!=='storm'||!player.st)return;
 for(let i=ep.arcs.length-1;i>=0;i--)if((ep.arcs[i].t+=dt)>0.2)ep.arcs.splice(i,1);
 const b=tesla.bolt;
 if(perkOn('etorre')&&b&&b!==ep.bolt){ep.bolt=b;ep.extra=null; // la torre acaba de disparar: segundo objetivo
  let best=null,bd=1e9;
  for(const e of enemies){if(!xhAlive(e)||(e.x===b.x&&e.y===b.y))continue;const d=Math.hypot(e.x-tesla.x,e.y-tesla.y);if(d<bd&&d<=CHARS.storm.ray.range+e.r&&clearLine(tesla.x,tesla.y,e.x,e.y,4)){bd=d;best=e}}
  if(best){ep.extra={bolt:b,x:best.x,y:best.y};xhHit(best,TESLA.dmg,'#9fe8ff');burst(best.x,best.y,'#9fe8ff',7)}}
 if(perkOn('eojo'))for(const c of player.st.clouds)for(const e of enemies){
  if(!xhAlive(e)||vdBoss(e))continue;const dx=c.x-e.x,dy=c.y-e.y,d=Math.hypot(dx,dy);
  if(d>=c.r+e.r*0.3||d<20)continue;
  const m=Math.min(d-20,EP.pull*dt);e.x+=dx/d*m;e.y+=dy/d*m;pushOut(e)}
});
XH.und.push(()=>{ // Ojo de la tormenta: estelas que muestran hacia dónde atrae
 if(charId!=='storm'||!player.st||!perkOn('eojo')||!player.st.clouds.length)return;
 ctx.save();ctx.lineCap='round';ctx.strokeStyle='rgba(255,235,140,.75)';ctx.lineWidth=2.5;const k=(performance.now()/500)%1;
 for(const c of player.st.clouds)for(let i=0;i<10;i++){const a=i*0.628+c.t*0.5,q=c.r*(0.95-0.6*((k+i*0.37)%1));
  ctx.beginPath();ctx.moveTo(c.x+Math.cos(a)*q,c.y+Math.sin(a)*q);ctx.lineTo(c.x+Math.cos(a+0.08)*(q-18),c.y+Math.sin(a+0.08)*(q-18));ctx.stroke()}
 ctx.restore()});
XH.ovr.push(()=>{
 if(charId!=='storm'||!player.st)return;const now=performance.now();ctx.save();
 for(const a of ep.arcs)jag(a.x0,a.y0,a.x1,a.y1,mkRng(a.seed+Math.floor(now/50)),18,[[9,'60,150,255',0.3],[3.5,'120,205,255',0.9],[1.4,'255,255,255',1]],1-a.t/0.2);
 const x=ep.extra;if(x&&tesla.bolt===x.bolt){ctx.globalAlpha=1-x.bolt.t/0.18;teslaZap(tesla.x,tesla.y-44,x.x,x.y,8,'rgba(60,170,255,.55)');teslaZap(tesla.x,tesla.y-44,x.x,x.y,3,'#e8fbff');ctx.globalAlpha=1}
 if(perkOn('evolt')){const n=epLevel();for(let i=0;i<EP.max;i++){ctx.fillStyle=i<n?'#ffe14d':'rgba(10,12,18,.65)';ctx.beginPath();ctx.arc(player.x+(i-(EP.max-1)/2)*11,player.y+player.r+22,4,0,7);ctx.fill()}}
 ctx.restore()});

// ================= OSARIO: perks =================
const OP={cross:10,                    // Fuego cruzado: daño extra
 debtT:3,debtDmg:3,                    // Deuda de hueso: duración · daño por segundo
 fan:0.38,                             // Cementerio: ángulo de las filas laterales (radianes)
 turn:1};                              // Juicio implacable: giro del rayo (radianes por segundo)
const opNew=()=>({volleys:[],debt:new Map()});
let op=opNew();
XH.rst.push(()=>{op=opNew()});

const _fvO=fireVolley;fireVolley=function(){
 _fvO();if(charId!=='osario')return;
 op.volleys.push({beams:player.sk.beams.slice(-3),t:0,crossed:new Set(),marked:new Set()}); // los 3 rayos de esta descarga
};
const _scO=spsCast;spsCast=function(){
 _scO();if(!perkOn('ocem'))return;
 const a=Math.atan2(xhMy()-player.y,xhMx()-player.x),n=Math.floor(SPS.len/SPS.gap);
 for(const off of[-OP.fan,OP.fan])for(let i=0;i<n;i++){const d=SPS.start+i*SPS.gap,x=player.x+Math.cos(a+off)*d,y=player.y+Math.sin(a+off)*d;
  if(solidAt(x,y))break;
  sps.bones.push({x,y,age:-i*SPS.step,erupted:false,lean:(Math.random()-0.5)*0.25,sz:0.85+Math.random()*0.3})}
};
XH.upd.push(dt=>{
 if(charId!=='osario'||!player.sk)return;
 for(let i=op.volleys.length-1;i>=0;i--){
  const v=op.volleys[i];if((v.t+=dt)>1){op.volleys.splice(i,1);continue}
  if(perkOn('odeuda'))for(const b of v.beams)for(const e of b.hit){
   if(v.marked.has(e)||!xhAlive(e))continue;v.marked.add(e);
   const d=op.debt.get(e);if(d)d.t=OP.debtT;else op.debt.set(e,{t:OP.debtT,tk:1})} // se renueva, no se suma
  if(perkOn('ocruz')&&v.beams.length===3)for(const e of v.beams[0].hit){
   if(v.crossed.has(e)||!v.beams[1].hit.has(e)||!v.beams[2].hit.has(e))continue;v.crossed.add(e);
   if(xhHit(e,OP.cross,'#ffffff')>0){burst(e.x,e.y,'#fff',8);rings.push({x:e.x,y:e.y,t:0,max:0.28,r0:e.r*0.4,r1:e.r+28,col:'255,255,255',w:5});if(sfxOk('ocr',80))sfxTone(1200,600,0.1,0.08,'square')}}
 }
 for(const[e,d]of op.debt){
  if(!xhAlive(e)){op.debt.delete(e);continue}
  d.t-=dt;d.tk-=dt;
  if(d.tk<=1e-6){d.tk+=1;if(xhHit(e,OP.debtDmg,'#d9c48f')>0)burst(e.x,e.y,'#c9b98d',3)}
  if(d.t<=1e-6)op.debt.delete(e)}
 const U=player.sk.ult;
 if(perkOn('ojui')&&U.ph==='fire'){const u=CHARS.osario.ult,b=player.sk.beams.find(b=>b.big);
  if(b&&b.t<b.grow+b.hold){
   U.a+=clamp(angTo(U.a,Math.atan2(xhMy()-U.y,xhMx()-U.x)),-OP.turn*dt,OP.turn*dt);
   b.a=U.a;[b.x,b.y]=muzzle(U.x+Math.cos(U.a)*u.R*1.05,U.y+Math.sin(U.a)*u.R*1.05);b.L=rayLen(b.x,b.y,b.a,u.range)}}
});
XH.ovr.push(()=>{ // Deuda de hueso: astillas girando sobre el enemigo
 if(charId!=='osario'||!op.debt.size)return;const t=performance.now()/220;ctx.save();ctx.strokeStyle='#f3ecd8';ctx.lineWidth=3;ctx.lineCap='round';
 for(const e of op.debt.keys()){if(!xhAlive(e))continue;for(let i=0;i<3;i++){const a=t+i*2.094,R=e.r+6,x=e.x+Math.cos(a)*R,y=e.y+Math.sin(a)*R*0.55;
   ctx.beginPath();ctx.moveTo(x-3,y+3);ctx.lineTo(x+3,y-3);ctx.stroke()}}
 ctx.restore()});

// ================= MEGAKNIGHT: perks =================
const GK={aim:3,aimSpeed:480,                  // Salto dirigido: segundos en el aire · velocidad de la mira
 hits:3,boomR:100,boomDmg:18,boomPush:30,      // Combo devastador: ataques seguidos · radio, daño y empujón de la explosión
 pullR:140,pull:150,small:20,                  // Puño gravitacional: radio desde el centro del golpe · velocidad de atracción · radio máximo de un enemigo "pequeño"
 air0:CHARS.maz.ult.air};
const gkNew=()=>({x:0,y:0,ready:false,cur:new Set(),streak:new Map(),done:true});
let gk=gkNew();
XH.rst.push(()=>{gk=gkNew()});
const gkHeld=()=>!!(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight);
function gkCenter(){const a=player.ang,d=upMeleeReach(CHARS.maz.mace.reach);return{x:player.x+Math.cos(a)*d,y:player.y+Math.sin(a)*d}}

function gkBoom(x,y){ // explosión del golpe descendente
 for(const e of enemies){if(!xhAlive(e))continue;const dx=e.x-x,dy=e.y-y,d=Math.hypot(dx,dy)||1;if(d>GK.boomR+e.r*0.6)continue;
  if(xhHit(e,GK.boomDmg,'#ffe066')>0){burst(e.x,e.y,'#ffb347',6);if(!perkOn('gpuno'))knock(e,dx,dy,vdBoss(e)?GK.boomPush*0.3:GK.boomPush)}}
 rings.push({x,y,t:0,max:0.35,r0:10,r1:GK.boomR,col:'255,210,120',w:10},{x,y,t:0,max:0.5,r0:10,r1:GK.boomR*1.3,col:'255,120,50',w:5});
 burst(x,y,'#ffb347',12);burst(x,y,'#fff',6);decal('crack',x,y,70,3);shake=Math.max(shake,12);hitStop=Math.max(hitStop,0.07);
 if(sfxOk('gbm',80))sfxTone(140,45,0.35,0.18,'square');
}
const _slG=mzSlam;mzSlam=function(w){
 const m=CHARS.maz.mace,push=m.push,antes=new Map();for(const e of enemies)antes.set(e,[e.health.hp,e.health.hitAt]);
 if(perkOn('gpuno'))m.push=0; // no los empuja lejos después de juntarlos
 try{_slG(w)}finally{m.push=push}
 for(const e of enemies){const a=antes.get(e);if(a&&(e.health.hp<a[0]||e.health.hitAt!==a[1]))gk.cur.add(e)} // el espantapájaros no pierde vida: se mira cuándo lo golpearon
};
const _mbG=mzBall;mzBall=function(h){const b=_mbG(h),w=player.mz.sw[h];if(w.boom&&w.t>=0)b[2]*=1.5;return b};
const _umG=updateMz;updateMz=function(dt){
 const z=player.mz;if(!z||charId!=='maz'||!player.health.alive)return _umG(dt);
 const U=z.ult,u=CHARS.maz.ult,was=U.ph,idle=z.sw[0].t<0;
 u.air=perkOn('gsalto')?GK.aim:GK.air0;
 if(was==='aim'&&perkOn('gsalto')){ // apretar la ulti de nuevo = caer ya
  if(!gkHeld())U.armed=true;else if(U.armed){U.ph='down';U.t=0}}
 _umG(dt);
 // Salto dirigido: mientras está en el aire, las teclas de movimiento llevan la mira
 if(perkOn('gsalto')){
  if(was!=='aim'&&U.ph==='aim'){gk.x=U.ox;gk.y=U.oy}
  if(U.ph==='aim'){let dx=(keys.KeyD?1:0)-(keys.KeyA?1:0),dy=(keys.KeyS?1:0)-(keys.KeyW?1:0);if(cfg.touch&&tj.mid>=0){dx=tj.mx;dy=tj.my}
   const m=Math.max(1,Math.hypot(dx,dy));gk.x+=dx/m*GK.aimSpeed*dt;gk.y+=dy/m*GK.aimSpeed*dt;
   gk.x=clamp(gk.x,Math.max(AR.x0,cam.x)+30,Math.min(AR.x1,cam.x+W)-30);gk.y=clamp(gk.y,Math.max(AR.y0,cam.y)+30,Math.min(AR.y1,cam.y+H)-30)} // no sale de la pantalla
  if(U.ph==='aim'||(U.ph==='down'&&(was==='aim'||was==='down'))){U.lx=gk.x;U.ly=gk.y}}
 // Furia del aterrizaje
 if(was==='down'&&U.ph==='land'&&perkOn('gfuria')){z.fu.t=CHARS.maz.fury.dur;
  rings.push({x:player.x,y:player.y,t:0,max:0.5,r0:16,r1:130,col:'217,76,255',w:7});burst(player.x,player.y,'#d94cff',10);if(sfxOk('gfu',80))sfxTone(300,900,0.25,0.12,'sawtooth')}
 // ataques básicos
 const a=z.sw[0],b=z.sw[1];
 if(idle&&a.t===0&&b.t===0){gk.cur=new Set();gk.done=false;a.boom=b.boom=perkOn('gcombo')&&gk.ready}
 if(a.boom&&a.t>=0&&a.fix&&b.fix&&!a.hit){const x=(a.ix+b.ix)/2,y=(a.iy+b.iy)/2;a.ix=b.ix=x;a.iy=b.iy=y} // los dos mazos caen juntos
 if(perkOn('gpuno')&&U.ph===''&&a.t>=0&&!a.hit){const c=gkCenter();
  for(const e of enemies){if(!xhAlive(e)||vdBoss(e)||e.r>GK.small)continue;const dx=c.x-e.x,dy=c.y-e.y,d=Math.hypot(dx,dy);
   if(d>GK.pullR+e.r||d<8)continue;const m=Math.min(d-8,GK.pull*dt);e.x+=dx/d*m;e.y+=dy/d*m;pushOut(e)}}
 if(!gk.done&&a.hit&&b.hit){gk.done=true; // el golpe ya cayó
  if(a.boom){gkBoom((a.ix+b.ix)/2,(a.iy+b.iy)/2);gk.ready=false;gk.streak.clear()}
  else if(perkOn('gcombo')){const next=new Map();for(const e of gk.cur){const n=(gk.streak.get(e)||0)+1;next.set(e,n);if(n>=GK.hits&&xhAlive(e))gk.ready=true}gk.streak=next}}
};
XH.und.push(()=>{ // Puño gravitacional: aro que se cierra donde va a caer el golpe
 if(charId!=='maz'||!player.mz||!perkOn('gpuno'))return;const a=player.mz.sw[0];if(a.t<0||a.hit||player.mz.ult.ph!=='')return;
 const c=gkCenter(),k=(performance.now()/220)%1;ctx.save();ctx.strokeStyle='rgba(190,130,255,'+(0.3+0.5*k)+')';ctx.lineWidth=3;ctx.setLineDash([8,8]);
 ctx.beginPath();ctx.arc(c.x,c.y,GK.pullR*(1-0.75*k),0,7);ctx.stroke();ctx.restore()});
XH.ovr.push(()=>{
 if(charId!=='maz'||!player.mz)return;const z=player.mz,U=z.ult,now=performance.now();ctx.save();
 if(perkOn('gcombo')&&U.ph===''){
  for(const[e,n]of gk.streak){if(!xhAlive(e))continue;ctx.fillStyle='#ffb347';ctx.strokeStyle='#2a1705';ctx.lineWidth=1.5;
   for(let i=0;i<Math.min(n,GK.hits);i++){ctx.beginPath();ctx.arc(e.x+(i-(Math.min(n,GK.hits)-1)/2)*8,e.y+e.r+9,3,0,7);ctx.fill();ctx.stroke()}}
  if(gk.ready){ctx.strokeStyle='rgba(255,210,100,'+(0.6+0.4*Math.sin(now/90))+')';ctx.lineWidth=4;ctx.beginPath();ctx.arc(player.x,player.y,player.r+13,0,7);ctx.stroke()}}
 if(perkOn('gsalto')&&U.ph==='aim'){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 13px system-ui';ctx.lineWidth=3;ctx.strokeStyle='rgba(8,10,14,.85)';
  const txt=cfg.touch?'BOTÓN DE ULTI PARA CAER':'ESPACIO PARA CAER';ctx.strokeText(txt,U.lx,U.ly+34);ctx.fillStyle='#fff';ctx.fillText(txt,U.lx,U.ly+34)}
 ctx.restore()});

// ================= RAMATTRA: habilidad [2] VÓRTICE VORAZ y perks =================
// Vórtice voraz: área morada fija en el cursor que frena y daña. Funciona en todos los modos; los perks, solo en Supervivencia normal.
const RMV={cd:12,dur:5,R:130,range:380,tick:0.5,dmg:4,slow:0.35,slowBoss:0.15}; // recarga s · duración · radio · alcance del lanzamiento · cada cuánto pega · daño · freno · freno a jefes
const RMP={shots:40,pause:1,n:6,dmg:2,fan:0.6,size:1.35,                 // Ráfaga de vacío: disparos entre ráfagas · s sin disparar que reinician la cuenta · proyectiles · daño · abanico (rad) · tamaño
 boomR:90,boomDmg:12,pull:60,pullT:0.15,delay:0.1,                       // Peso muerto: radio · daño · cuánto atrae · en cuánto tiempo · retardo (para que las cadenas se vean)
 ext:1,extUlt:0.5,                                                       // Voluntad titánica: s por baja · durante la ulti
 heal:7,healTick:0.5};                                                   // Abrazo del vacío: vida por segundo · cada cuánto se aplica
const rmvNew=()=>({cd:0,p:false,zone:null,shots:0,idle:0,booms:[],healT:0,extSum:0,extT:0,end:null});
let rmv=rmvNew(),rmvLatch=false;
addEventListener('keydown',e=>{if(e.code==='Digit2'&&!e.repeat&&typeof player!=='undefined'&&player&&charId==='ramattra'&&scene==='play'&&!paused)rmvLatch=true});
XH.rst.push(()=>{rmv=rmvNew();rmvLatch=false});
const rmvIn=(e,z)=>Math.hypot(e.x-z.x,e.y-z.y)<z.r+e.r*0.3;

function rmvCast(){
 let x=xhMx(),y=xhMy();const dx=x-player.x,dy=y-player.y,d=Math.hypot(dx,dy);
 if(d>RMV.range){x=player.x+dx/d*RMV.range;y=player.y+dy/d*RMV.range}
 x=clamp(x,0,WW);y=clamp(y,0,WH);
 const[ox,oy]=ramTip();rmv.zone={x,y,ox,oy,r:RMV.R,t:0,tk:0.1};rmv.cd=RMV.cd;
 rings.push({x,y,t:0,max:0.4,r0:RMV.R*1.2,r1:RMV.R*0.3,col:'176,40,255',w:8});burst(x,y,'#b312ff',10);
 if(sfxOk('rmv',80)){sfxTone(260,70,0.4,0.12,'sawtooth');sfxHiss('bandpass',1400,300,0.4,0.12,1)}
}
function rmvBoom(x,y){ // Peso muerto: atrae y daña alrededor del que murió
 for(const e of enemies){if(!xhAlive(e))continue;const dx=x-e.x,dy=y-e.y,d=Math.hypot(dx,dy)||1;if(d>RMP.boomR+e.r*0.5)continue;
  const m=Math.min(RMP.pull,Math.max(0,d-10))/RMP.pullT;
  if(xhHit(e,RMP.boomDmg,'#e0a6ff')>0){burst(e.x,e.y,'#b312ff',4);xhPush(e,dx/d*m,dy/d*m,RMP.pullT)}}
 rings.push({x,y,t:0,max:0.3,r0:RMP.boomR,r1:8,col:'176,40,255',w:7},{x,y,t:0,max:0.25,r0:6,r1:RMP.boomR*0.7,col:'240,200,255',w:4});
 burst(x,y,'#f0c8ff',8);shake=Math.max(shake,5);if(sfxOk('rmb',80))sfxTone(170,50,0.22,0.12,'square');
}

XH.upd.push(dt=>{
 if(charId!=='ramattra'||!player.ra)return;
 const k=!!keys.Digit2,press=rmvLatch||(k&&!rmv.p);rmvLatch=false;rmv.p=k;
 if(rmv.cd>0)rmv.cd=Math.max(0,rmv.cd-dt*upCdr());
 if(press&&rmv.cd<=0)rmvCast();
 if((rmv.idle+=dt)>RMP.pause)rmv.shots=0;
 if(rmv.extT>0&&(rmv.extT-=dt)<=0)rmv.extSum=0;
 for(let i=rmv.booms.length-1;i>=0;i--){const b=rmv.booms[i];if((b.t-=dt)<=0){rmv.booms.splice(i,1);rmvBoom(b.x,b.y)}}
 if(rmv.end&&(rmv.end.t+=dt)>0.45)rmv.end=null;
 const z=rmv.zone;if(!z)return;
 z.t+=dt;z.tk-=dt;
 if(z.tk<=0){z.tk+=RMV.tick;for(const e of enemies)if(xhAlive(e)&&rmvIn(e,z)&&xhHit(e,RMV.dmg,'#c58bff')>0&&Math.random()<0.4)burst(e.x,e.y,'#b06bff',1)}
 if(perkOn('rvida')&&Math.hypot(player.x-z.x,player.y-z.y)<z.r){ // el centro de Ramattra tiene que estar adentro
  if((rmv.healT+=dt)>=RMP.healTick){rmv.healT-=RMP.healTick;
   if(player.health.hp<player.health.max){player.health.heal(RMP.heal*RMP.healTick);burst(player.x,player.y,'#e9d5ff',3)}}}
 if(z.t>=RMV.dur){rmv.end={x:z.x,y:z.y,r:z.r,t:0};burst(z.x,z.y,'#e9d5ff',10);shake=Math.max(shake,5);if(sfxOk('rme',80))sfxTone(90,420,0.25,0.1,'sawtooth');rmv.zone=null}
});

{const f=freezeMul;freezeMul=function(e,dt){let m=f(e,dt);const z=rmv.zone; // freno del vórtice (se suma al de Plaga Corrupta)
 if(m>0&&z&&charId==='ramattra'&&rmvIn(e,z))m*=1-(vdBoss(e)?RMV.slowBoss:RMV.slow);return m}}
{const f=ramFire;ramFire=function(){f();if(!perkOn('rrafaga'))return;
 rmv.idle=0;if(++rmv.shots<RMP.shots)return;rmv.shots=0;
 const S=CHARS[charId].staff,q=ramTip();
 for(let i=0;i<RMP.n;i++){const a=player.ang+(i/(RMP.n-1)-0.5)*RMP.fan;stats.shots++;
  bullets.push({x:q[0],y:q[1],vx:Math.cos(a)*S.speed,vy:Math.sin(a)*S.speed,life:S.range/S.speed,dmg:RMP.dmg,r:S.r*RMP.size,color:'#b312ff',ram:true,mini:false})}
 rings.push({x:q[0],y:q[1],t:0,max:0.22,r0:4,r1:38,col:'220,160,255',w:5});shake=Math.max(shake,3);if(sfxOk('rrf',80))sfxTone(700,220,0.14,0.09,'triangle')}}
{const f=achKill;achKill=function(q){const r=f.apply(this,arguments);
 if(charId==='ramattra'&&player.ra){
  if(perkOn('rpeso')&&rmv.zone&&rmvIn(q,rmv.zone))rmv.booms.push({x:q.x,y:q.y,t:RMP.delay});
  const ti=player.ra.ti;
  if(perkOn('rtitan')&&ti.t>0){const s=player.ra.zones.length?RMP.extUlt:RMP.ext;ti.t+=s;rmv.extSum+=s;rmv.extT=0.9}}
 return r}}
{const f=ramStartTitan;ramStartTitan=function(fromUlt){const left=player.ra.ti.t;f(fromUlt);
 if(perkOn('rtitan'))player.ra.ti.t=Math.max(player.ra.ti.t,left)}} // lanzar la ulti no borra el tiempo que ya habías sumado

// ---------- dibujo ----------
// Usa z.t (tiempo de juego) para que la animación se congele en pausa.
const rmvBack=k=>{const c=k-1;return 1+2.7*c*c*c+1.7*c*c}; // se pasa un poco y vuelve
const rmvRing=(r,col,w)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.arc(0,0,Math.max(0,r),0,7);ctx.stroke()};
function rmvArms(R,n,rot,largo,col,w){ // brazos en espiral, más gruesos en el medio
 ctx.strokeStyle=col;
 for(let i=0;i<n;i++){let px,py;
  for(let j=0;j<=12;j++){const k=j/12,q=R*(1-k*0.82),a=i*6.283/n+rot+k*largo,x=Math.cos(a)*q,y=Math.sin(a)*q;
   if(j){ctx.lineWidth=w*(0.25+Math.sin(k*3.14));ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y);ctx.stroke()}px=x;py=y}}
}
XH.und.push(()=>{
 if(charId!=='ramattra')return;
 const E=rmv.end;
 if(E){const k=E.t/0.45;ctx.save();ctx.translate(E.x,E.y);
  if(k<0.4){const q=1-k/0.4;rmvArms(E.r*q,5,-k*14,3,'rgba(233,213,255,.9)',4);rmvRing(E.r*q,'#c04dff',6)} // implosión
  else{const u=(k-0.4)/0.6,R=E.r*1.25*easeOut(u);ctx.globalAlpha=1-u;ctx.fillStyle='rgba(176,40,255,.35)';ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.fill();rmvRing(R,'#f3e0ff',8*(1-u)+1);rmvRing(R*0.7,'#b312ff',4)} // onda
  ctx.restore()}
 const z=rmv.zone;if(!z)return;
 const t=z.t,a=Math.max(0,Math.min(1,t/0.15)),R=z.r*rmvBack(Math.min(1,t/0.3)),
  p=clamp(1-z.tk/RMV.tick,0,1),golpe=Math.pow(1-p,3), // golpe: 1 justo cuando pega
  cr=R*(0.17+0.035*golpe+0.008*Math.sin(t*11));
 ctx.save();ctx.translate(z.x,z.y);ctx.globalAlpha=a;ctx.lineCap='round';
 const g=ctx.createRadialGradient(0,0,cr,0,0,R);g.addColorStop(0,'rgba(15,0,30,.85)');g.addColorStop(0.45,'rgba(90,10,160,.45)');g.addColorStop(0.85,'rgba(140,30,220,.2)');g.addColorStop(1,'rgba(190,80,255,.4)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.fill();
 rmvArms(R*0.96,3,-t*1.6,2.6,'rgba(126,34,206,.6)',9);
 rmvArms(R*0.88,5,-t*3.4,3.4,'rgba(216,150,255,.7)',2.5);
 for(const e of enemies){if(!xhAlive(e)||!rmvIn(e,z))continue; // hilos que tiran de cada enemigo atrapado
  const x=e.x-z.x,y=e.y-z.y,o=Math.sin(t*9+e.x*0.05)*14,d=Math.hypot(x,y)||1;
  ctx.strokeStyle='rgba(233,213,255,'+(0.3+0.5*golpe)+')';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x/2-y/d*o,y/2+x/d*o,0,0);ctx.stroke()}
 const n=Math.round(24*Q.p); // restos que caen al centro, cada vez más rápido
 for(let i=0;i<n;i++){const k=(t*0.85+i*0.618)%1,P=h=>{const q=R*1.08*(1-h*h),w=i*2.399-h*2.8-t*0.6;return[Math.cos(w)*q,Math.sin(w)*q]};
  ctx.globalAlpha=a*Math.sin(k*3.14);ctx.strokeStyle=i%4?'#c04dff':'#fff';ctx.lineWidth=1+2.5*k;ctx.beginPath();ctx.moveTo(...P(Math.max(0,k-0.09)));ctx.lineTo(...P(k));ctx.stroke()}
 ctx.globalAlpha=a;
 rmvRing(R*(1-p*0.85),'rgba(233,213,255,'+0.7*(1-p)+')',2+4*(1-p)); // pulso de daño que se contrae
 const disco=(a0,a1)=>{ctx.strokeStyle='#d896ff';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,0,cr*2,cr*0.7,-0.35+Math.sin(t*1.3)*0.15,a0,a1);ctx.stroke()};
 disco(3.14,6.283); // mitad de atrás
 ctx.fillStyle='#0b0014';ctx.beginPath();ctx.arc(0,0,cr,0,7);ctx.fill();
 rmvRing(cr+2,'#b312ff',4+4*golpe);rmvRing(cr,'#f3e0ff',1.5);
 disco(0,3.14); // mitad de adelante
 ctx.fillStyle='#2a0845';ctx.strokeStyle='#d896ff';ctx.lineWidth=2; // colmillos del borde: muerden en cada golpe
 for(let i=0;i<14;i++){const w=i*0.4488+t*0.5,L=R*(0.09+0.1*golpe);ctx.beginPath();
  ctx.moveTo(Math.cos(w-0.1)*R,Math.sin(w-0.1)*R);ctx.lineTo(Math.cos(w-0.05)*(R-L),Math.sin(w-0.05)*(R-L));ctx.lineTo(Math.cos(w+0.1)*R,Math.sin(w+0.1)*R);ctx.closePath();ctx.fill();ctx.stroke()}
 rmvRing(R,'#c04dff',3);
 ctx.strokeStyle='#f3e0ff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,R+6,-1.5708,-1.5708+6.283*Math.max(0,1-t/RMV.dur));ctx.stroke(); // tiempo que queda
 if(perkOn('rvida')){ctx.fillStyle='#f3e0ff';for(let i=0;i<6;i++){const k=(t*0.5+i/6)%1,w=i*2.4,x=Math.cos(w)*R*0.6,y=Math.sin(w)*R*0.6-k*26;ctx.globalAlpha=a*(1-k);ctx.fillRect(x-1.5,y-5,3,10);ctx.fillRect(x-5,y-1.5,10,3)}}
 ctx.restore()});
XH.ovr.push(()=>{ // esfera que sale del bastón al lanzarlo
 const z=rmv.zone;if(charId!=='ramattra'||!z||z.t>0.18)return;
 const at=k=>{const u=easeOut(clamp(k,0,1));return[z.ox+(z.x-z.ox)*u,z.oy+(z.y-z.oy)*u]},[x,y]=at(z.t/0.18);
 ctx.save();ctx.lineCap='round';ctx.strokeStyle='rgba(176,40,255,.7)';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(...at(z.t/0.18-0.35));ctx.lineTo(x,y);ctx.stroke();
 ctx.fillStyle='#0b0014';ctx.strokeStyle='#f3e0ff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,10,0,7);ctx.fill();ctx.stroke();ctx.restore()});
XH.ovr.push(()=>{ // tiempo sumado a la Forma Titán
 if(charId!=='ramattra'||rmv.extT<=0)return;
 ctx.save();ctx.globalAlpha=Math.min(1,rmv.extT/0.3);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 15px system-ui';ctx.lineWidth=3;ctx.strokeStyle='rgba(8,10,14,.85)';
 const txt='+'+String(rmv.extSum).replace('.',',')+' s',y=player.y-player.r-20;ctx.strokeText(txt,player.x,y);ctx.fillStyle='#e9d5ff';ctx.fillText(txt,player.x,y);ctx.restore()});
XH.hud.push(()=>{ // botón táctil o casilla [2], encima de la casilla de Titán
 if(charId!=='ramattra')return;
 if(cfg.touch){drawAbBtn(1,'VÓRTICE',rmv.cd,RMV.cd,'#c04dff',!!rmv.zone);return}
 const x=14,y=H-94,on=!!rmv.zone,rdy=rmv.cd<=0,lit=on||rdy;
 ctx.save();ctx.fillStyle='rgba(10,12,18,.75)';ctx.beginPath();ctx.roundRect(x,y,150,26,8);ctx.fill();
 ctx.fillStyle=lit?'rgba(176,40,255,.45)':'rgba(176,40,255,.2)';ctx.beginPath();ctx.roundRect(x+1,y+1,148*Math.max(0.06,on?1-rmv.zone.t/RMV.dur:1-rmv.cd/RMV.cd),24,7);ctx.fill();
 ctx.strokeStyle=lit?'#c04dff':'rgba(255,255,255,.14)';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x,y,150,26,8);ctx.stroke();
 ctx.fillStyle=lit?'#c04dff':'#2a2840';ctx.beginPath();ctx.roundRect(x+4,y+4,18,18,5);ctx.fill();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=lit?'#220538':'#6b6785';ctx.font='bold 12px system-ui';ctx.fillText('2',x+13,y+14);
 ctx.textAlign='left';ctx.fillStyle=lit?'#fff':'#6b7285';ctx.fillText('Vórtice',x+28,y+14);
 ctx.textAlign='right';ctx.fillStyle=on?'#f0c8ff':'#8d94a3';ctx.font='11px system-ui';ctx.fillText(on?(RMV.dur-rmv.zone.t).toFixed(1)+'s':rdy?'LISTA':Math.ceil(rmv.cd)+'s',x+144,y+14);
 ctx.restore()});
{const n=abCount;abCount=()=>charId==='ramattra'?2:n()} // dos botones táctiles
{const f=info;info=function(k){const r=f(k);if(k==='ramattra')r.splice(4,0,{t:'[2] Vórtice voraz',d:'Creas un remolino morado donde apuntas: frena y daña a los enemigos que estén dentro.'});return r}}

// ================= JOTARO: perks =================
PERKS.jotaro={
 minor:[{id:'jinstinto',ico:'👊',name:'Instinto de Star Platinum',desc:'Si un enemigo se acerca demasiado, Star Platinum lo golpea solo. Recarga de 3 s.'},
        {id:'jpresion',ico:'⏱️',name:'Presión temporal',desc:'3 golpes seguidos al mismo enemigo lo frenan por un momento.'}],
 major:[{id:'jmundo',ico:'🌍',name:'El mundo se detiene',desc:'THE WORLD dura 2 s más. En esos 2 s no te movés y Star Platinum golpea a los cercanos.'},
        {id:'jgolpe',ico:'💥',name:'Golpe definitivo',desc:'El 8.º golpe seguido al mismo enemigo lo atraviesa con una onda de choque.'}]};
PERK_TH.jotaro={col:'#9b7bff',bg:'#160d38',hv:'#2a1a62',name:'#e3d6ff'};
const JP={near:30,cd:3,dmg:10,kb:90,                                  // Instinto: distancia extra · recarga · daño · empuje
 gap:1.2,slowHits:3,slow:0.4,slowBoss:0.2,slowT:1.5,                  // s máx. entre golpes "seguidos" · Presión temporal
 extra:2,barR:200,barRate:0.15,barDmg:2,                              // El mundo se detiene: s extra · radio · cada cuánto pega · daño acumulado
 finHits:8,finDmg:40,waveDmg:18,waveR:90,line:180,boss:0.5};          // Golpe definitivo (boss = multiplicador contra jefes)
let jt={now:0,cd:0,tk:0,lock:null};
XH.rst.push(()=>{jt={now:0,cd:0,tk:0,lock:null}});
function joStop(u){return u.stop+(perkOn('jmundo')?JP.extra:0)}

function jtFinal(e){ // golpe que atraviesa: daña al objetivo, a la línea de atrás y alrededor
 const a=Math.atan2(e.y-player.y,e.x-player.x),ux=Math.cos(a),uy=Math.sin(a),x=e.x,y=e.y;
 for(const o of enemies){if(!xhAlive(o))continue;const dx=o.x-x,dy=o.y-y,f=dx*ux+dy*uy;
  if(o!==e&&Math.hypot(dx,dy)>JP.waveR+o.r&&!(f>0&&f<JP.line&&Math.abs(dy*ux-dx*uy)<20+o.r))continue;
  if(xhHit(o,(o===e?JP.finDmg:JP.waveDmg)*(vdBoss(o)?JP.boss:1),'#ffd36b')>0&&!vdBoss(o))knock(o,ux,uy,70)}
 player.jo.sp={t:0,max:0.3,a,e};player.jo.fx.push({x,y,t:0,max:0.3,lines:true,a});
 rings.push({x,y,t:0,max:0.4,r0:8,r1:JP.waveR+40,col:'190,160,255',w:10},{x:x+ux*90,y:y+uy*90,t:0,max:0.3,r0:6,r1:50,col:'255,255,255',w:5});
 burst(x,y,'#fff',10);shake=Math.max(shake,12);hitStop=Math.max(hitStop,0.07)}

{const f=hitOra;hitOra=function(e,q,p,stop){f(e,q,p,stop);
 if(charId!=='jotaro'||stop||!xhAlive(e)||!(perkOn('jpresion')||perkOn('jgolpe')))return;
 e.jtN=jt.now-(e.jtAt??-9)<JP.gap?e.jtN+1:1;e.jtAt=jt.now;
 if(perkOn('jpresion')&&e.jtN>=JP.slowHits)e.jtSlow=jt.now+JP.slowT;
 if(perkOn('jgolpe')&&e.jtN>=JP.finHits){e.jtN=0;jtFinal(e)}}}
{const f=freezeMul;freezeMul=function(e,dt){let m=f(e,dt);if(charId==='jotaro'&&e.jtSlow>jt.now)m*=1-(vdBoss(e)?JP.slowBoss:JP.slow);return m}}

XH.upd.push(dt=>{
 const j=player.jo;if(charId!=='jotaro'||!j)return;
 jt.now+=dt;if(jt.cd>0)jt.cd-=dt*upCdr();
 const U=j.ult,stop=U.ph==='stop';
 if(perkOn('jinstinto')&&!stop&&jt.cd<=0){
  const e=enemies.find(o=>xhAlive(o)&&Math.hypot(o.x-player.x,o.y-player.y)<player.r+o.r+JP.near);
  if(e){jt.cd=JP.cd;const dx=e.x-player.x,dy=e.y-player.y;xhHit(e,JP.dmg,'#e3d6ff');if(!vdBoss(e))knock(e,dx,dy,JP.kb);
   j.sp={t:0,max:0.3,a:Math.atan2(dy,dx),e};rings.push({x:e.x,y:e.y,t:0,max:0.3,r0:6,r1:60,col:'190,160,255',w:6});burst(e.x,e.y,'#b79cff',8);shake=Math.max(shake,5)}}
 if(!stop||!perkOn('jmundo')||U.t<CHARS.jotaro.ult.stop){jt.lock=null;return}
 if(!jt.lock){jt.lock=[player.x,player.y];jt.tk=0;banner={t:1.2,max:1.2,text:'¡STAR PLATINUM!',col:'#c9b6ff'}}
 [player.x,player.y]=jt.lock; // clavado en el lugar mientras dura la secuencia
 if((jt.tk-=dt)>0)return;jt.tk+=JP.barRate;
 for(const e of enemies){if(!xhAlive(e)||Math.hypot(e.x-player.x,e.y-player.y)>JP.barR+e.r)continue;
  e.sh=(e.sh||0)+1;e.sd=(e.sd||0)+JP.barDmg; // se cobra todo junto cuando vuelve el tiempo
  const x=e.x+(Math.random()-0.5)*e.r,y=e.y+(Math.random()-0.5)*e.r,a=Math.atan2(e.y-player.y,e.x-player.x);
  j.fx.push({x,y,t:0,max:0.22,lines:true,a});j.sp={t:0,max:0.2,a,e};burst(x,y,'#b79cff',3)}
});

// ================= ORION: perks =================
PERKS.orion={
 minor:[{id:'oalimento',ico:'🍽️',name:'Alimentación continua',desc:'Mientras estás absorbiendo a algún enemigo, te movés un poco más rápido.'},
        {id:'oultimo',ico:'🩸',name:'Último alimento',desc:'Con menos del 25% de vida, tu ataque básico llega un poco más lejos.'}],
 major:[{id:'oselectiva',ico:'🎯',name:'Hambre selectiva',desc:'Drenás mucho más a los 2 enemigos más cercanos y mucho menos al resto.'},
        {id:'osingular',ico:'🕳️',name:'Singularidad hambrienta',desc:'El agujero negro crece con cada enemigo que llega a su centro y atrae desde más lejos.'}]};
PERK_TH.orion={col:'#46e0b8',bg:'#062420',hv:'#0d453c',name:'#c8fff0'};
const ORPK={speed:1.15,low:0.25,reach:1.2,                  // Alimentación: velocidad · Último alimento: umbral de vida y alcance
 near:2,nearMul:2,farMul:0.25,                            // Hambre selectiva: cuántos · daño a cercanos · al resto
 grow:35,growMax:280,scale:0.12,scaleMax:1};              // Singularidad: radio por enemigo · tope · tamaño por enemigo · tope
const ORBASE={range:CHARS.orion.drain.range,pull:CHARS.orion.ult.pullR,sc:CHARS.orion.ult.scale};
let orp={on:false,cast:0,ate:0,g:0,near:null};
XH.rst.push(()=>{orp={on:false,cast:orp.cast,ate:0,g:0,near:null};Object.assign(CHARS.orion.ult,{pullR:ORBASE.pull,scale:ORBASE.sc});CHARS.orion.drain.range=ORBASE.range});

function orNear(D,S){ // los más cercanos entre los que el drenaje puede tocar
 if(!perkOn('oselectiva'))return orp.near=null;
 const d=e=>Math.hypot(e.x-player.x,e.y-player.y);
 return orp.near=new Set(enemies.filter(e=>{if(!e.health.alive)return false;const r=d(e),a=Math.atan2(e.y-player.y,e.x-player.x);
  return r<=D.range+e.r&&(S.t>0||Math.abs(angDiff(a-player.ang))<=D.cone+Math.asin(Math.min(1,e.r/Math.max(r,e.r))))&&rayLen(player.x,player.y,a,r)>=r-e.r})
  .sort((a,b)=>d(a)-d(b)).slice(0,ORPK.near))}
function orDmg(e,D,near){const base=e.bo?D.boss:D.dmg;return near?Math.max(1,Math.round(base*(near.has(e)?ORPK.nearMul:ORPK.farMul))):base}

{const f=updateOrion;updateOrion=function(dt){
 const o=player.or;if(!o||charId!=='orion')return f(dt);
 const c=CHARS.orion,U=o.ult,h=player.health;
 c.drain.range=ORBASE.range*(perkOn('oultimo')&&h.hp<h.max*ORPK.low?ORPK.reach:1);
 if(U.ph!=='on'&&!(U.fx>0))orp.g=orp.ate=0;
 orp.g+=(Math.min(ORPK.growMax,orp.ate*ORPK.grow)-orp.g)*Math.min(1,dt*6); // crece suave
 c.ult.pullR=ORBASE.pull+orp.g;c.ult.scale=ORBASE.sc+Math.min(ORPK.scaleMax,orp.ate*ORPK.scale);
 f(dt);
 const on=U.ph==='on';
 if(on&&!orp.on){orp.cast++;orp.ate=0;orp.g=0}
 orp.on=on;
 if(on&&perkOn('osingular'))for(const e of enemies){
  if(e.orAte===orp.cast||Math.hypot(e.x-player.x,e.y-player.y)>player.r*U.sc*0.5+e.r+30)continue;
  e.orAte=orp.cast;orp.ate++;
  if(orp.ate*ORPK.grow<=ORPK.growMax){rings.push({x:player.x,y:player.y,t:0,max:0.4,r0:30,r1:c.ult.pullR,col:'255,190,120',w:4});shake=Math.max(shake,5)}}
 if(perkOn('oalimento')&&!on&&o.sm.t<=0)player.speed=c.speed*(o.drainOn>0&&enemies.some(e=>e.orD>0)?ORPK.speed:1);
}}
XH.ovr.push(()=>{ // Hambre selectiva: marca a los que están siendo devorados
 const o=player.or;if(charId!=='orion'||!o||!orp.near||o.drainOn<=0||o.ult.ph==='on')return;
 ctx.save();ctx.strokeStyle='#7fffd8';ctx.lineWidth=3;ctx.setLineDash([8,6]);ctx.lineDashOffset=-performance.now()/25;
 for(const e of orp.near)if(e.health.alive){ctx.beginPath();ctx.arc(e.x,e.y,e.r+8,0,7);ctx.stroke()}ctx.restore()});

// ================= RAM: perks =================
PERKS.ram={
 minor:[{id:'wcruz',ico:'✂️',name:'Corte cruzado',desc:'El 3.er corte suelta dos hojas pequeñas en diagonal, con menos daño.'},
        {id:'wrepre',ico:'🌪️',name:'Escudo de represalia',desc:'Si El Huma absorbe la mitad de su resistencia, suelta una ráfaga de viento a tu alrededor.'}],
 major:[{id:'wfinal',ico:'🗡️',name:'Último juicio',desc:'Al terminar Visión Absoluta, Ram lanza un corte gigante hacia donde atacó por última vez.'},
        {id:'wfantasma',ico:'👤',name:'Corte fantasma',desc:'El 3.er corte deja una copia de viento que lo repite poco después, con menos daño.'}]};
PERK_TH.ram={col:'#58dc9a',bg:'#062416',hv:'#0c4429',name:'#caffdc'};
const WRP={side:0.55,sideDmg:6,sideR:9,sideRange:300,          // Corte cruzado: ángulo · daño · tamaño · alcance
 absorb:35,burstR:140,burstDmg:18,push:90,                     // Represalia: daño absorbido (de 70) · radio · daño · empuje
 finDmg:80,finR:48,finSpeed:620,finRange:720,                  // Último juicio
 delay:0.45,ghostDmg:11};                                      // Corte fantasma: retraso · daño (el original hace 22)
let wrs={a:null,sh:0,done:false,ult:0,ghosts:[]};
XH.rst.push(()=>{wrs={a:null,sh:0,done:false,ult:0,ghosts:[]}});

function wrCut(x,y,a,dmg,r,speed,range,big){
 bullets.push({x:x+Math.cos(a)*(player.r+8),y:y+Math.sin(a)*(player.r+8),vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:range/speed,dmg,r,color:'#43e58a',windCut:true,big,ang:a,hit:new Set()});
 rings.push({x:x+Math.cos(a)*24,y:y+Math.sin(a)*24,t:0,max:0.22,r0:4,r1:r*2,col:'90,255,165',w:4})}
function wrSides(x,y,a){if(!perkOn('wcruz'))return;const V=CHARS.ram.wind;
 for(const s of[-1,1])wrCut(x,y,a+s*WRP.side,WRP.sideDmg,WRP.sideR,V.smallSpeed,WRP.sideRange,false)}

{const f=fireWindCut;fireWindCut=function(big){f(big);
 const a=bullets[bullets.length-1].ang;wrs.a=a;
 if(!big)return;wrSides(player.x,player.y,a);
 if(perkOn('wfantasma'))wrs.ghosts.push({x:player.x,y:player.y,a,t:0,fired:false})}}

XH.upd.push(dt=>{
 const r=player.wr;if(charId!=='ram'||!r)return;const V=CHARS.ram.wind,s=r.shield;
 // Represalia: si el escudo llega a 0 con tiempo de sobra, lo rompió el daño (no la duración)
 if(s.t>wrs.sh+0.5)wrs.done=false;
 const roto=!s.t&&wrs.sh>dt*1.5,abs=roto?V.shieldHp:s.t>0?V.shieldHp-s.hp:0;
 wrs.sh=s.t;
 if(perkOn('wrepre')&&!wrs.done&&abs>=WRP.absorb){wrs.done=true;
  for(const e of enemies){const dx=e.x-player.x,dy=e.y-player.y;if(!xhAlive(e)||Math.hypot(dx,dy)>WRP.burstR+e.r)continue;
   xhHit(e,WRP.burstDmg,'#b9ffd9');if(!vdBoss(e))knock(e,dx,dy,WRP.push)}
  rings.push({x:player.x,y:player.y,t:0,max:0.4,r0:player.r,r1:WRP.burstR,col:'110,255,175',w:12},{x:player.x,y:player.y,t:0,max:0.3,r0:player.r,r1:WRP.burstR*0.7,col:'235,255,245',w:5});
  burst(player.x,player.y,'#b5ffe0',18);shake=Math.max(shake,8)}
 // Último juicio
 if(wrs.ult>0&&!r.ult.t&&perkOn('wfinal')){
  wrCut(player.x,player.y,wrs.a??player.ang,WRP.finDmg,WRP.finR,WRP.finSpeed,WRP.finRange,true);
  banner={t:1.2,max:1.2,text:'¡ÚLTIMO JUICIO!',col:'#aaffd0'};shake=Math.max(shake,14);hitStop=Math.max(hitStop,0.07)}
 wrs.ult=r.ult.t;
 // Corte fantasma
 for(let i=wrs.ghosts.length-1;i>=0;i--){const g=wrs.ghosts[i];g.t+=dt;
  if(!g.fired&&g.t>=WRP.delay){g.fired=true;wrCut(g.x,g.y,g.a,WRP.ghostDmg,V.bigR,V.bigSpeed,V.range,true);wrSides(g.x,g.y,g.a)}
  if(g.t>WRP.delay+0.25)wrs.ghosts.splice(i,1)}
});
XH.und.push(()=>{ // la copia de viento de Ram
 if(charId!=='ram')return;
 for(const g of wrs.ghosts){const R=player.r,al=g.fired?Math.max(0,1-(g.t-WRP.delay)/0.25):0.35+0.5*g.t/WRP.delay;
  ctx.save();ctx.translate(g.x,g.y);ctx.rotate(g.a);ctx.globalAlpha=al;ctx.lineCap='round';
  ctx.fillStyle='rgba(120,255,185,.4)';ctx.strokeStyle='#d8ffe8';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.fill();ctx.stroke();
  for(let i=0;i<3;i++){const q=g.t*14+i*2.09;ctx.beginPath();ctx.arc(0,0,R+5+i*3,q,q+1.6);ctx.stroke()} // viento que la envuelve
  ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,R+14,-1.1,-1.1+2.2*Math.min(1,g.t/WRP.delay));ctx.stroke(); // carga del corte
  ctx.restore()}});

// ================= CHOSO: perks =================
const CHP={
 tMax:0.72,                                    // Circulación acelerada: s de carga del rayo (base 1.2)
 hits:15,                                      // Reserva de sangre: capacidad del medidor (base 10)
 rate:42,dmg:6,ring:14,ringGap:0.6,spines:26,  // Diluvio escarlata: picos sueltos por s · daño por pico (base 11, hay muchos más) · picos por anillo · s entre anillos · puntas de la bola
 sr:10.5,spineK:1.4,cosecha:1.35};             // Sangre endurecida: radio del pico de la ulti (base 7) · largo de las puntas de la bola · tamaño de los picos de Cosecha
const CHB={tMax:CHARS.choso.bp.tMax,hits:CHARS.choso.conv.hits,rate:CHARS.choso.ult.rate,dmg:CHARS.choso.ult.dmg,sr:CHARS.choso.ult.sr,form:CH_FORM.spikes}; // valores base
function chPerkSync(){ // deja los números de Choso según los perks puestos (sirve al elegirlos, al sacarlos y al reiniciar)
 const C=CHARS.choso,U=C.ult,rain=perkOn('chlluvia'),big=perkOn('chpicos');
 C.bp.tMax=perkOn('chcarga')?CHP.tMax:CHB.tMax;
 C.conv.hits=perkOn('chbarra')?CHP.hits:CHB.hits;
 U.rate=rain?CHP.rate:CHB.rate;U.dmg=rain?CHP.dmg:CHB.dmg;U.ring=rain?CHP.ring:0;U.ringGap=CHP.ringGap;
 U.sr=big?CHP.sr:CHB.sr;U.spineK=big?CHP.spineK:1;U.spines=rain?CHP.spines:14;
 CH_FORM.spikes=rain?CHP.spines:CHB.form;
 const ch=charId==='choso'&&player&&player.ch;
 if(ch){if(ch.bl>C.conv.hits)ch.bl=C.conv.hits;ch.full=!ch.cs&&ch.bl>=C.conv.hits-1e-6}
}
XH.upd.push(chPerkSync);XH.rst.push(chPerkSync);

// ================= REAPER: perks =================
PERKS.reaper={
 minor:[{id:'qnube',ico:'🌫️',name:'Nube residual',desc:'Al terminar Forma Espectral dejás una nube de humo que frena a los enemigos que la cruzan.'},
        {id:'qciego',ico:'🎯',name:'Punto ciego',desc:'Si todos los perdigones de un disparo le pegan a un enemigo, recibe daño extra.'}],
 major:[{id:'qcuerpo',ico:'👻',name:'Sin cuerpo que destruir',desc:'Usá Forma Espectral con menos del 40% de vida: al terminar te curás por cada enemigo atravesado.'},
        {id:'qdoble',ico:'💥',name:'Doble sentencia',desc:'Si las dos escopetas le pegan seguido al mismo enemigo, el segundo tiro explota a su alrededor.'}]};
PERK_TH.reaper={col:'#ff5a5a',bg:'#1a070c',hv:'#38101a',name:'#ffc9c9'};
const QP={cloudR:110,cloudT:4,slow:0.4,slowBoss:0.2,   // Nube residual: radio · duración · freno · freno a jefes
 blind:8,                                              // Punto ciego: daño extra (un disparo entero hace 24,5)
 low:0.4,heal:6,healMax:30,touch:0.85,                 // Sin cuerpo: umbral de vida · cura por enemigo · tope por uso · cuánto hay que meterse en él
 boomR:75,boomDmg:14,boomBoss:7,chain:1.2};            // Doble sentencia: radio · daño · daño a jefes · s máx. entre los dos tiros
const qpNew=()=>({now:0,shot:0,boomShot:-9,cloud:null,ghost:false,low:false,pass:new Set(),tag:0});
let qp=qpNew();
XH.rst.push(()=>{qp=qpNew()});

function qpBlind(e){ // Punto ciego: entraron todos los perdigones
 if(xhHit(e,QP.blind,'#ffffff')<=0)return;
 rings.push({x:e.x,y:e.y,t:0,max:0.24,r0:e.r+26,r1:e.r*0.4,col:'255,255,255',w:4});burst(e.x,e.y,'#fff',6);
 if(qp.now>=qp.tag&&dmgNums.length<55){qp.tag=qp.now+1.5;dmgNums.push({x:e.x,y:e.y-e.r-22,n:'¡PUNTO CIEGO!',t:0.8,color:'#ffffff'})}
 if(sfxOk('qpc',90))sfxTone(1700,700,0.09,0.09,'square')}
function qpBoom(t){ // Doble sentencia: explosión alrededor del objetivo (también lo alcanza)
 const x=t.x,y=t.y;
 for(const e of enemies){if(!xhAlive(e)||Math.hypot(e.x-x,e.y-y)>QP.boomR+e.r*0.6)continue;
  if(xhHit(e,vdBoss(e)?QP.boomBoss:QP.boomDmg,'#ffb0b8')>0)burst(e.x,e.y,RPC.pink,4)}
 rings.push({x,y,t:0,max:0.3,r0:8,r1:QP.boomR,col:'255,70,95',w:8},{x,y,t:0,max:0.45,r0:8,r1:QP.boomR*1.15,col:'160,10,30',w:4});
 burst(x,y,RPC.core,6);rpSpark(x,y,0,6.283,10,300);rpSmoke(x,y,4);shake=Math.max(shake,6);
 if(sfxOk('qds',80)){sfxTone(150,45,0.24,0.16,'sine');sfxHiss('lowpass',2000,200,0.2,0.14,0.8)}}

{const f=reaperShoot;reaperShoot=function(){f();const v=bullets[bullets.length-1].vol;v.id=++qp.shot;v.n=new Map()}} // numera cada disparo y cuenta sus perdigones
{const f=rpHit;rpHit=function(b,e,d){f(b,e,d);
 const v=b.vol;if(!v.n)return;
 const n=(v.n.get(e)||0)+1;v.n.set(e,n);
 if(n===1&&perkOn('qdoble')){ // los disparos alternan de arma: dos números seguidos = una escopeta y después la otra
  if(!v.boom&&qp.boomShot!==v.id-1&&e.rpShot===v.id-1&&qp.now-e.rpShotAt<QP.chain){v.boom=true;qp.boomShot=v.id;qpBoom(e)} // nunca dos tiros seguidos: el siguiente empieza otra pareja
  e.rpShot=v.id;e.rpShotAt=qp.now}
 if(n===CHARS.reaper.w.pellets&&perkOn('qciego'))qpBlind(e)}}
{const f=freezeMul;freezeMul=function(e,dt){let m=f(e,dt);const c=qp.cloud; // freno de la Nube residual
 if(m>0&&c&&charId==='reaper'&&Math.hypot(e.x-c.x,e.y-c.y)<QP.cloudR+e.r*0.3)m*=1-(vdBoss(e)?QP.slowBoss:QP.slow);return m}}

XH.upd.push(dt=>{
 if(charId!=='reaper'||!player.rp)return;
 qp.now+=dt;
 if(qp.cloud&&(qp.cloud.t-=dt)<=0)qp.cloud=null;
 const on=rpGhost(),h=player.health;
 if(on&&!qp.ghost){qp.low=h.hp<h.max*QP.low;qp.pass.clear()} // "poca vida" se mira al activarla
 if(on&&qp.low&&perkOn('qcuerpo'))for(const e of enemies)if(xhAlive(e)&&Math.hypot(e.x-player.x,e.y-player.y)<(player.r+e.r)*QP.touch)qp.pass.add(e);
 if(!on&&qp.ghost){ // terminó la Forma Espectral
  if(perkOn('qnube')){qp.cloud={x:player.x,y:player.y,t:QP.cloudT};
   rings.push({x:player.x,y:player.y,t:0,max:0.45,r0:20,r1:QP.cloudR,col:'150,140,165',w:7})}
  const cura=Math.min(QP.healMax,qp.pass.size*QP.heal,h.max-h.hp);
  if(perkOn('qcuerpo')&&cura>0){h.heal(cura);burst(player.x,player.y,'#7dff9a',10);
   dmgNums.push({x:player.x,y:player.y-player.r-20,n:'+'+Math.round(cura),t:1,color:'#7dff9a'});
   if(sfxOk('qsc',80))sfxTone(420,900,0.25,0.11,'triangle')}
  qp.pass.clear()}
 qp.ghost=on});

XH.und.push(()=>{ // la nube (en el piso, debajo de los enemigos)
 const c=qp.cloud;if(charId!=='reaper'||!c)return;
 const now=performance.now()/1000,a=Math.min(1,(QP.cloudT-c.t)/0.25,c.t/0.6),R=QP.cloudR,spr=rpSprites(),n=Math.round(14*Q.p);
 ctx.save();
 const g=ctx.createRadialGradient(c.x,c.y,R*0.2,c.x,c.y,R);g.addColorStop(0,'rgba(10,7,16,'+0.6*a+')');g.addColorStop(1,'rgba(40,20,45,'+0.35*a+')');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(c.x,c.y,R,0,7);ctx.fill();
 ctx.globalAlpha=0.5*a;
 for(let i=0;i<n;i++){const q=i*2.399+now*(i%2?0.35:-0.25),d=R*0.7*Math.sqrt((i+0.5)/n),s=R*0.34+6*Math.sin(now*1.7+i);
  ctx.drawImage(i%5?spr.k:spr.r,c.x+Math.cos(q)*d-s,c.y+Math.sin(q)*d-s,s*2,s*2)}
 ctx.globalAlpha=a;ctx.strokeStyle='rgba(200,150,175,.8)';ctx.lineWidth=2.5;ctx.setLineDash([12,9]);ctx.lineDashOffset=-now*30;
 ctx.beginPath();ctx.arc(c.x,c.y,R,0,7);ctx.stroke();
 ctx.restore()});
XH.ovr.push(()=>{ // Sin cuerpo que destruir: cuánta vida vas juntando mientras atravesás
 if(charId!=='reaper'||!qp.ghost||!qp.low||!perkOn('qcuerpo'))return;
 const txt='❤ +'+Math.min(QP.healMax,qp.pass.size*QP.heal),x=player.x,y=player.y-player.r-20;
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 16px system-ui';ctx.lineWidth=3;ctx.strokeStyle='rgba(8,10,14,.85)';
 ctx.strokeText(txt,x,y);ctx.fillStyle='#7dff9a';ctx.fillText(txt,x,y);ctx.restore()});
