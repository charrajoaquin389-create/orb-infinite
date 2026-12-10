// ---- Jefe: LOS GEMELOS (dos ojos, inspirados en los de Terraria) ----
//  · Ojo VERDE (twinC): te persigue y hace 3 embestidas seguidas, cada una con su carril de aviso.
//  · Ojo ROJO (twinR): mantiene la distancia y dispara un rayo gigante (el de Sangre Perforante de Choso, dibujado con su drawChBeams).
// Cada uno tiene 650 de vida base. El jefe cuenta como derrotado cuando caen los dos.
// ARCHIVO ÚNICO: va en js/ y se carga en index.html DESPUÉS de todos los demás:
//   <script src="js/26_gemelos.js"></script>
const TW={
 // embestida: cantidad seguidas, aviso de la 1ª y de las siguientes, últimos s en que ya no te sigue, velocidad, duración, daño, pausa final
 n:3,tele:0.7,tele2:0.45,lock:0.2,spd:640,dash:0.55,dmg:22,rest:1.4,
 // rayo: pausa entre disparos, aviso, últimos s en que ya no te sigue, grosor (Choso: 11), velocidad de la punta, alcance, daño, tiempo que tarda en apagarse
 rcd:2.2,rtele:1,rlock:0.35,rw:30,rspd:3600,range:1350,rdmg:26,fade:0.45,near:280,far:440};
const twinLeft=q=>!!q.t.twin&&enemies.some(o=>o!==q&&o.t.twin); // ¿queda el otro gemelo?
const twTele=e=>(e.bo.n?TW.tele2:TW.tele)/bossSpd(e);
const twWall=(x,y,ux,uy)=>{for(let d=0;d<=TW.range;d+=8)if(solidAt(x+ux*d,y+uy*d))return Math.max(0,d-8);return TW.range}; // las paredes cortan el rayo
function twinAI(e,dt,d,ux,uy){return e.t.twin==='ray'?twinRayAI(e,dt,d,ux,uy):twinChargeAI(e,dt,d,ux,uy)}
function twinTick(e,dt){const b=e.bo;b.shown=b.shown>e.health.hp?Math.max(e.health.hp,b.shown-e.health.max*0.25*dt):e.health.hp;b.t+=dt}
function twinTouch(e,d){if(d<e.r+player.r+6&&e.atk<=0&&!bossTouchImmune()){e.atk=1;hurtPlayer(e.t.dmg,e)}}
function twinChargeAI(e,dt,d,ux,uy){
 const b=e.bo;let vx=0,vy=0;twinTick(e,dt);
 if(b.ph==='move'){
  const q=pathDir(e,ux,uy);vx=q[0]*e.t.speed;vy=q[1]*e.t.speed;b.cd-=dt;twinTouch(e,d);
  if(b.cd<=0&&d<600){b.ph='tele';b.t=0;b.n=0;b.dir=Math.atan2(uy,ux)}
 }else if(b.ph==='tele'){
  const dur=twTele(e);
  if(b.t<dur-TW.lock)b.dir=Math.atan2(uy,ux);
  if(b.t>=dur){b.ph='act';b.t=0;b.hit=false;shake=Math.max(shake,5)}
 }else{ // 'act': embistiendo
  const sp=TW.spd*bossArea(e);vx=Math.cos(b.dir)*sp;vy=Math.sin(b.dir)*sp;
  if(!b.hit&&player.health.alive&&d<e.r+player.r+4){b.hit=true;hurtPlayer(TW.dmg,e);shake=Math.max(shake,12)}
  if(b.t>=TW.dash){b.t=0;if(++b.n<TW.n){b.ph='tele';b.dir=Math.atan2(uy,ux)}else{b.ph='move';b.cd=TW.rest/bossSpd(e)}}
 }
 return[vx,vy];
}
function twinRayAI(e,dt,d,ux,uy){
 const b=e.bo,sp=e.t.speed;let vx=0,vy=0;twinTick(e,dt);
 if(b.ph==='move'){
  if(!e.los||d>TW.far){const q=pathDir(e,ux,uy);vx=q[0]*sp;vy=q[1]*sp}
  else if(d<TW.near){vx=-ux*sp;vy=-uy*sp}
  else{vx=-uy*e.strafe*sp*0.7;vy=ux*e.strafe*sp*0.7}
  b.dir=Math.atan2(uy,ux);b.cd-=dt;twinTouch(e,d);
  if(b.cd<=0&&e.los&&d<700){b.ph='tele';b.t=0;sfxBPStart()}
 }else if(b.ph==='tele'){
  const dur=TW.rtele/bossSpd(e);
  if(b.t<dur-TW.rlock)b.dir=Math.atan2(uy,ux);
  if(b.t>=dur){
   const cx=Math.cos(b.dir),cy=Math.sin(b.dir),x=e.x+cx*e.r*0.8,y=e.y+cy*e.r*0.8;
   b.ph='act';b.t=0;b.beam={x,y,ux:cx,uy:cy,len:0,max:twWall(x,y,cx,cy),w:TW.rw,done:false,fade:0,hit:false};
   sfxBPFire(1);shake=Math.max(shake,11);burst(x,y,'#ff4d67',14);rings.push({x,y,t:0,max:0.3,r0:10,r1:100,col:'255,70,95',w:7});
  }
 }else{ // 'act': el rayo avanza y se apaga; el ojo queda quieto
  const m=b.beam;
  if(!m.done){
   const h0=m.len,h1=Math.min(m.max,h0+TW.rspd*dt);
   const dx=player.x-m.x,dy=player.y-m.y,s=Math.max(h0,Math.min(h1,dx*m.ux+dy*m.uy));
   if(!m.hit&&player.health.alive&&!(player.or&&player.or.sm.t>0)&&!mzAir()&&!rpGhost()&&Math.hypot(dx-m.ux*s,dy-m.uy*s)<player.r+m.w){m.hit=true;hurtPlayer(TW.rdmg);burst(player.x,player.y,'#c4122e',8)}
   m.len=h1;if(h1>=m.max)m.done=true;
  }else if((m.fade+=dt)>=TW.fade){b.beam=null;b.ph='move';b.t=0;b.cd=TW.rcd/bossSpd(e)}
 }
 return[vx,vy];
}
function drawTwinTele(e){ // carril de la embestida (el aviso del rayo va en drawTwinBeams)
 const b=e.bo;if(e.t.twin!=='charge'||b.ph!=='tele')return;
 const k=ap(b.t/twTele(e)),r=e.r,L=TW.spd*bossArea(e)*TW.dash;
 ctx.save();ctx.translate(e.x,e.y);ctx.rotate(b.dir);
 ctx.fillStyle='rgba(110,255,90,'+(0.08+0.22*k)+')';ctx.fillRect(0,-r,L,2*r);
 ctx.strokeStyle='rgba(140,255,120,.85)';ctx.lineWidth=2;ctx.strokeRect(0,-r,L,2*r);ctx.restore();
}
function twinBeamDraw(m){ // recicla el dibujo del rayo de Choso: se le presta un "Choso" con este rayo (su apagado dura 0.3 s)
 if(typeof drawBloodBeam==='function')return drawBloodBeam(m,m.done?Math.max(0,1-m.fade/TW.fade):1);
 const ch=player.ch;player.ch={cs:false,beams:[Object.assign({},m,{fade:m.fade*0.3/TW.fade})]};drawChBeams();player.ch=ch;
}
function drawTwinBeams(){ // se dibuja aparte del cuerpo para que el rayo se vea aunque el ojo esté fuera de pantalla
 const t=performance.now()/1000;
 for(const e of enemies){
  if(e.t.twin!=='ray')continue;const b=e.bo;
  if(b.ph==='tele'){
   const k=ap(b.t/(TW.rtele/bossSpd(e))),cx=Math.cos(b.dir),cy=Math.sin(b.dir),x=e.x+cx*e.r*0.8,y=e.y+cy*e.r*0.8,L=twWall(x,y,cx,cy);
   ctx.save();ctx.lineCap='round';
   ctx.strokeStyle='rgba(255,50,80,'+(0.06+0.14*k)+')';ctx.lineWidth=TW.rw*2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+cx*L,y+cy*L);ctx.stroke();
   ctx.setLineDash([14,12]);ctx.lineDashOffset=-t*140;ctx.strokeStyle='rgba(255,70,100,'+(0.3+0.6*k)+')';ctx.lineWidth=2+3*k;ctx.stroke();ctx.setLineDash([]);
   const R=16+34*k,g=ctx.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,'rgba(255,215,222,.95)');g.addColorStop(0.4,'rgba(255,60,90,.6)');g.addColorStop(1,'rgba(255,60,90,0)');
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.fill();ctx.restore();
  }else if(b.beam)twinBeamDraw(b.beam);
 }
}
function drawTwinBody(e){
 const b=e.bo,r=e.r,t=performance.now()/1000,ray=e.t.twin==='ray';
 const a=b.ph==='move'?Math.atan2(player.y-e.y,player.x-e.x):b.dir,hit=e.health.hitAt&&performance.now()-e.health.hitAt<90;
 ctx.save();ctx.translate(e.x,e.y);ctx.rotate(a);
 ctx.strokeStyle='#8f2436';ctx.lineWidth=6;ctx.lineCap='round'; // nervios que cuelgan por detrás
 for(let i=-1;i<=1;i++){const w=Math.sin(t*7+i*2)*9;ctx.beginPath();ctx.moveTo(-r*0.8,i*r*0.35);ctx.quadraticCurveTo(-r*1.35,i*r*0.5+w,-r*1.85,i*r*0.55-w);ctx.stroke()}
 ctx.fillStyle=hit?'#fff':'#ece4dc';ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
 ctx.strokeStyle='rgba(190,40,55,.75)';ctx.lineWidth=2; // venas
 for(let i=0;i<7;i++){const v=1.2+i*0.65;ctx.beginPath();ctx.moveTo(Math.cos(v)*r,Math.sin(v)*r);ctx.quadraticCurveTo(Math.cos(v+0.25)*r*0.75,Math.sin(v+0.25)*r*0.75,Math.cos(v)*r*0.52,Math.sin(v)*r*0.52);ctx.stroke()}
 ctx.fillStyle=e.color;ctx.beginPath();ctx.arc(r*0.45,0,r*0.5,0,7);ctx.fill();
 ctx.fillStyle='#14060a';ctx.beginPath();ctx.arc(r*0.58,0,r*(ray?0.22:0.27),0,7);ctx.fill();
 ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.arc(r*0.48,-r*0.17,r*0.09,0,7);ctx.fill();
 ctx.strokeStyle='rgba(0,0,0,.45)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.stroke();
 ctx.restore();
}
function drawTwinBars(){ // dos barras lado a lado: verde (embestida) y roja (rayo)
 for(const e of enemies){
  if(!e.t.twin)continue;
  const ray=e.t.twin==='ray',x=ray?W/2+10:W/2-260,y=54,w=250,col=ray?'#ff4d6d':'#7be05a';
  ctx.save();ctx.translate(x+w/2-W/2,0);fancyBossName(ray?'GEMELO DEL RAYO':'GEMELO EMBESTIDOR',col,y-9);ctx.restore();
  fancyBar({x,y,w,h:18,f:Math.max(0,e.health.hp/e.health.max),fs:Math.max(0,e.bo.shown/e.health.max),c0:col,c1:ray?'#8f0a1e':'#2f6b1a',edge:col,txt:Math.ceil(e.health.hp)+' / '+Math.round(e.health.max)});
 }
}

// ---- Enganches con el juego (no hace falta tocar ningún otro archivo) ----
// Si el juego ya trae los enganches escritos en sus archivos (existe drawBloodBeam), no se repiten.
// Los datos de los dos jefes se definen SIEMPRE (si faltaban, el juego se colgaba al abrir la zona de pruebas y en la oleada 3)
{
 const jefe={r:42,hp:675,score:350,ranged:false,boss:true};
 if(!ENEMIES.twinC)ENEMIES.twinC=Object.assign({color:'#3fae3a',speed:135,dmg:14,twin:'charge'},jefe);
 if(!ENEMIES.twinR)ENEMIES.twinR=Object.assign({color:'#d1213f',speed:115,dmg:10,twin:'ray'},jefe);
}
if(typeof drawBloodBeam!=='function'){
 const ai=bossAI;bossAI=(e,dt,d,ux,uy)=>e.t.twin?twinAI(e,dt,d,ux,uy):ai(e,dt,d,ux,uy);
 const tele=drawBossTele;drawBossTele=e=>e.t.twin?drawTwinTele(e):tele(e);
 const body=drawBossBody;drawBossBody=e=>e.t.twin?drawTwinBody(e):body(e);
 const bars=drawBossBar;drawBossBar=()=>{const e=enemies.find(q=>q.bo);if(e&&e.t.twin){if(player.health.alive)drawTwinBars()}else bars()};
 let caido=false;
 const under=drawUpOrbs;drawUpOrbs=()=>{
  if(caido){if(banner&&banner.text==='¡JEFE DERROTADO!')banner.text='¡CAYÓ UN GEMELO!';caido=false}
  drawTwinBeams();under()};
 const spawn=spawnBoss;spawnBoss=()=>{ // 1 de cada 8 jefes son Los Gemelos
  if(Math.random()>=1/8)return spawn();
  const n=Math.floor(wave/BOSS_EVERY),c=mode==='defense'&&defenseCore?defenseCore:player;
  for(const k of['twinC','twinR']){
   const t=ENEMIES[k];let x=c.x,y=c.y,ok=false;
   for(let i=0;i<80&&!ok;i++){const a=Math.random()*6.283,d=(i<40?520:300)+Math.random()*140;x=clamp(c.x+Math.cos(a)*d,t.r,WW-t.r);y=clamp(c.y+Math.sin(a)*d,t.r,WH-t.r);ok=freeSpot(x,y,t.r)}
   if(ok)enemies.push(initEnemy({k,t,x,y,r:t.r,color:t.color,health:mkHealth(Math.round(t.hp*(1+0.4*(n-1)))),atk:0,wander:0,wt:0,los:false,losT:0,sx:x,sy:y,sT:0.5,nudge:0,ndir:1,strafe:1}));
  }
  banner={t:2.4,max:2.4,text:'¡OLEADA '+wave+' · JEFE: LOS GEMELOS!',col:'#ff4d8d'};shake=Math.max(shake,10)};
 // al caer el primero no cuenta como jefe derrotado (ni estadística ni logros)
 const stat=statKill;statKill=q=>{stat(q);if(twinLeft(q))stats.bossKills--};
 const ach=achKill;achKill=q=>{if(!twinLeft(q))return ach(q);const bo=q.bo;q.bo=null;ach(q);q.bo=bo;caido=true};
 // zona de pruebas: una sola opción que trae a los dos
 TS_EN.push(['Los Gemelos','twinC']);
 const ts=tsSpawn,insiste=k=>{const n=enemies.length;for(let i=0;i<40&&enemies.length===n;i++)ts(k)}; // reintenta si el lugar sorteado está tapado
 tsSpawn=k=>{if(k!=='twinC')return ts(k);insiste('twinC');insiste('twinR')};
 // bestiario y pantalla de derrota
 BES.push({k:'twinC',n:'Gemelo embestidor',tab:1,from:'Jefe · cada 3 oleadas',d:'Uno de Los Gemelos: el ojo verde. Llega junto al del rayo y hay que derribar a los dos.',a:[['Triple embestida','Marca un carril y carga contra ti tres veces seguidas.']]},
  {k:'twinR',n:'Gemelo del rayo',tab:1,from:'Jefe · cada 3 oleadas',d:'Uno de Los Gemelos: el ojo rojo. Se mantiene lejos mientras su hermano te persigue.',a:[['Rayo gigante','Apunta con una línea de aviso y dispara un rayo enorme. Las paredes lo frenan.']]});
 Object.assign(DNAMES,{twinC:'Gemelos verdes',twinR:'Gemelos rojos'});
}
