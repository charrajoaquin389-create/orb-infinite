// ================= RELIQUIAS DE COMPORTAMIENTO: Carrerilla · Sello de devolución · Boleto capicúa · Globo pinchado · Campana adelantada =================
// Se carga DESPUÉS de js/52 (tienda) y js/56 (pactos). Números ajustables en RQ.
const RQ={run:2,minSpd:60,kickV:1000,kickT:0.25,            // Carrerilla: s corriendo · px/s mínimos · empuje (≈250 px)
 graze:18,sealT:0.4,backMul:2,                              // Sello: margen del roce (px) · demora · daño devuelto
 ballV:750,ballT:0.7,grace:0.15,                            // Capicúa: velocidad y duración del tiro · s que se ve dorado antes de poder lanzarlo
 minR:0.5,                                                  // Globo: tamaño con 0 de vida (fracción)
 bellAt:10};                                                // Campana: s de oleada antes de que aparezca

{const at=SHOP_ITEMS.findIndex(i=>i.tab==='chest'),mk=(id,name,rar,short,...desc)=>({id,tab:'relic',slot:'',name,kind:'Reliquia',rar,price:PRECIOS.relic[rar],short,desc,neu:true});
 SHOP_ITEMS.splice(at<0?SHOP_ITEMS.length:at,0,
  mk('carrera','Carrerilla','comun','El que no frena, atropella.','Tras 2 s sin frenar, el próximo','enemigo que te toque sale volando','y golpea a los que cruza.'),
  mk('sello','Sello de devolución','rara','Las balas que rozás vuelven.','Una bala que te pasa rozando','invierte su rumbo y daña enemigos','con el doble de fuerza.'),
  mk('capicua','Boleto capicúa','rara','Los números mágicos son bolas de billar.','Un orbe que queda en 22, 101, 131…','se vuelve dorado. Pegale de nuevo','y sale disparado.'),
  mk('globo','Globo pinchado','comun','Cuanto más herido, más chico.','Tu cuerpo se achica según la vida','que te falta, hasta la mitad.'),
  mk('campana','Campana adelantada','epica','Pedí la próxima oleada antes.','A los 10 s aparece una campana.','Tocala y entra la siguiente oleada.','Limpiá las dos y ganás una carta.'));}

const rq={fly:[],back:[],run:0,still:0,px:0,py:0,bell:null,owed:false,rung:0};
const rqReset=()=>Object.assign(rq,{fly:[],back:[],run:0,still:0,bell:null,owed:false,rung:0,px:0,py:0});
const rqBoss=e=>!!(e.bo||e.t.boss);
const rqPal=n=>n>=11&&String(n)===[...String(n)].reverse().join('');
const rqReady=()=>relicOn('carrera')&&rq.run>=RQ.run;

// un enemigo lanzado (lo usan Carrerilla y Boleto capicúa)
function rqLaunch(e,v,t,dmg,die){
 const a=Math.atan2(e.y-player.y,e.x-player.x);
 rq.fly.push({e,x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t,dmg,die,hit:new Set([e])});e.fly=true;e.stun=0.2;e.atk=1;
 rings.push({x:e.x,y:e.y,t:0,max:0.3,r0:e.r,r1:e.r+40,col:die?'255,213,74':'255,255,255',w:5});shake=Math.max(shake,6)}
function rqFlyTick(dt){if(tsActive())return;for(let i=rq.fly.length-1;i>=0;i--){const f=rq.fly[i],e=f.e;
 if(!xhAlive(e)){rq.fly.splice(i,1);continue}
 const nx=f.x+f.vx*dt,ny=f.y+f.vy*dt,wall=!freeSpot(nx,ny,e.r*0.7);
 if(!wall){f.x=nx;f.y=ny}e.x=f.x;e.y=f.y;e.stun=0.2;e.atk=1;f.t-=dt;
 for(const o of enemies){if(f.hit.has(o)||!xhAlive(o)||Math.hypot(o.x-e.x,o.y-e.y)>o.r+e.r)continue;f.hit.add(o);xhHit(o,f.dmg,f.die?'#ffd54a':'#ffffff')}
 if(wall||f.t<=0){rq.fly.splice(i,1);e.fly=false;if(f.die){e.gold=null;e.health.hp=0}}}} // con hp 0 muere por el camino normal (puntos, monedas…)

function rqCapicua(dt){for(const e of enemies){if(e.fly||rqBoss(e)||e.immortal||!xhAlive(e))continue;const hp=e.health.hp;
 if(e.gold){if(e.gold.w>0){e.gold.w-=dt;e.gold.hp=hp}
   else if(hp>e.gold.hp)e.gold.hp=hp // si lo curan
   else if(hp<e.gold.hp-0.001){const n=Math.ceil(e.gold.hp);e.gold.shot=true;rqLaunch(e,RQ.ballV,RQ.ballT,n/DMG_MUL,true)}}
 else if(e.capHp!==undefined&&hp<e.capHp&&rqPal(Math.ceil(hp))){e.gold={hp,w:RQ.grace};sfxTone(880,1320,0.12,0.06,'triangle')}
 e.capHp=hp}}

function rqSello(dt){
 if(tsActive())return;
 for(let i=ebullets.length-1;i>=0;i--){const b=ebullets[i];
  if(b.seal===undefined){const d=Math.hypot(b.x-player.x,b.y-player.y)-player.r-b.r;
   if(d>0&&d<RQ.graze){b.seal=RQ.sealT;b.life=Math.max(b.life,RQ.sealT+0.2);burst(b.x,b.y,'#7df9ff',4);sfxTone(600,900,0.08,0.04,'sine')}}
  else if((b.seal-=dt)<=0){ebullets.splice(i,1);rq.back.push({x:b.x,y:b.y,vx:-b.vx,vy:-b.vy,r:b.r+2,dmg:b.dmg*RQ.backMul,life:1.5})}}
 for(let i=rq.back.length-1;i>=0;i--){const b=rq.back[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;let dead=b.life<=0||solidAt(b.x,b.y);
  if(!dead)for(const e of enemies){if(!xhAlive(e)||Math.hypot(b.x-e.x,b.y-e.y)>e.r+b.r)continue;xhHit(e,b.dmg,'#7df9ff');burst(b.x,b.y,'#7df9ff',5);dead=true;break}
  if(dead)rq.back.splice(i,1)}}

function rqGlobo(){const h=player.health,r=22*(RQ.minR+(1-RQ.minR)*clamp(h.hp/h.max,0,1));
 if(player.ti&&player.ti.base!==undefined)player.ti.base=r;else player.r=r} // Ramattra: se cambia su tamaño base

// ---------- campana ----------
function rqBell(){
 if(!relicOn('campana')||mode!=='survival'||plus||team||colIn)return;
 if(wst!=='fight'){rq.bell=null;return}
 if(!rq.bell){
  if(rq.rung===wave||rq.owed||wft<RQ.bellAt||(wave+1)%BOSS_EVERY===0||!(wq.length||enemies.length))return;
  for(let i=0;i<30;i++){const a=Math.random()*6.283,d=170+Math.random()*90,x=player.x+Math.cos(a)*d,y=player.y+Math.sin(a)*d;
   if(freeSpot(x,y,22)){rq.bell={x,y};banner={t:1.6,max:1.6,text:'¡APARECIÓ LA CAMPANA!',col:'#ffd54a'};break}}
  return}
 if(Math.hypot(player.x-rq.bell.x,player.y-rq.bell.y)>player.r+20)return;
 const rest=wq.slice();rq.bell=null;rq.owed=true;startWave(wave+1);wq=rest.concat(wq);wTot=wq.length;rq.rung=wave;sfxTone(660,660,0.5,0.14,'triangle')}
const _uwR=updateWaves;updateWaves=function(dt){const was=wst;_uwR(dt);
 if(was==='fight'&&wst==='break'&&rq.owed){rq.owed=false;upPend=0.9;
  wave--;giveXp(20*wave);upWaveEnd();pactCleared();wave++}}; // cobra lo que daba la oleada que adelantaste

// ---------- enganches ----------
const _upR=update;update=function(rdt){
 _upR(rdt);
 if(pact.offer||!player||!player.health.alive)return;
 const dt=rdt*worldScale();if(!(dt>0))return;
 if(relicOn('carrera')){
  const moving=Math.hypot(player.x-rq.px,player.y-rq.py)/dt>RQ.minSpd;rq.px=player.x;rq.py=player.y;
  if(moving){rq.run+=dt;rq.still=0}else if((rq.still+=dt)>0.15)rq.run=0;
  if(rqReady())for(const e of enemies){if(e.fly||rqBoss(e)||!xhAlive(e)||Math.hypot(e.x-player.x,e.y-player.y)>e.r+player.r+4)continue;
   rq.run=0;rqLaunch(e,RQ.kickV,RQ.kickT,Math.max(10,upBaseDmg()),false);break}}
 if(relicOn('capicua'))rqCapicua(dt);
 rqFlyTick(dt);
 if(relicOn('sello'))rqSello(dt);
 if(relicOn('globo'))rqGlobo();
 rqBell()};
const _hpR=hurtPlayer;hurtPlayer=function(n,src,own){
 if(rqReady()&&src&&src.health&&src.health.alive&&src.t&&!rqBoss(src)){rq.run=0;rqLaunch(src,RQ.kickV,RQ.kickT,Math.max(10,upBaseDmg()),false);return}
 return _hpR(n,src,own)};

// ---------- dibujo ----------
XH.rst.push(rqReset);
XH.ovr.push(()=>{ctx.save();
 const ring=(x,y,r,c,w)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke()};
 for(const e of enemies)if(e.gold&&xhAlive(e))ring(e.x,e.y,e.r+4+Math.sin(performance.now()/90),'#ffd54a',4);
 for(const b of ebullets)if(b.seal!==undefined)ring(b.x,b.y,b.r+5,'#7df9ff',2);
 for(const b of rq.back){ctx.fillStyle='#7df9ff';ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,7);ctx.fill();ring(b.x,b.y,b.r+3,'#fff',1.5)}
 if(rqReady()&&player.health.alive){ctx.setLineDash([8,6]);ctx.lineDashOffset=-performance.now()/25;ring(player.x,player.y,player.r+9,'#fff',3);ctx.setLineDash([])}
 if(rq.bell){const{x,y}=rq.bell,s=Math.sin(performance.now()/160)*0.18;ring(x,y,26,'rgba(255,213,74,.6)',2);
  ctx.translate(x,y);ctx.rotate(s);ctx.fillStyle='#ffd54a';ctx.strokeStyle='#7a4f00';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(-16,10);ctx.quadraticCurveTo(-11,6,-11,-4);ctx.arc(0,-4,11,Math.PI,0);ctx.quadraticCurveTo(11,6,16,10);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.arc(0,14,4,0,7);ctx.fill();ctx.stroke()}
 ctx.restore()});

// ---------- iconos de la tienda y del cofre ----------
const RQ_ICON={carrera:['»','90,200,255'],sello:['↺','125,249,255'],capicua:['131','255,213,74'],globo:['●','255,100,130'],campana:['🔔','255,200,60']};
const _raR=relicArt;relicArt=function(id,cx,cy,s,t){
 const q=RQ_ICON[id];if(!q)return _raR(id,cx,cy,s,t);
 ctx.save();ctx.translate(cx,cy);ctx.scale(s/100,s/100);glow(0,0,70,q[1],0.4);
 disc(0,0,40,'#141021');ctx.strokeStyle='rgb('+q[1]+')';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,40,0,7);ctx.stroke();
 ctx.fillStyle='rgb('+q[1]+')';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+(id==='capicua'?34:id==='globo'?26+Math.sin(t*3)*10:48)+'px system-ui';ctx.fillText(q[0],0,2);ctx.restore()};
