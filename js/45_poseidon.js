// ---- Jefe: POSEIDÓN (tridente · tiburón · pirañas · remolino · géiseres) ----
// Todo se engancha desde aquí. Números para balancear:
const PS={dmg:{tri:24,tib:30,pir:9,rem:28,gei:9},cd:{tri:2,tib:2.2,pir:2.8,rem:3.4,gei:2.6},rage:1.4};
const psPhase=e=>{const f=e.health.hp/e.health.max;return f>0.7?1:f>0.35?2:3};
const psNear=(x,y,r)=>player.health.alive&&Math.hypot(player.x-x,player.y-y)<r+player.r;
function psAdd(e,k,f){
 const L=e.bo.hz,px=player.x,py=player.y,add=o=>L.push(Object.assign({k,t:0,f},o));
 if(k==='tri')add({x:e.x,y:e.y,a:Math.atan2(py-e.y,px-e.x),d:0,st:0});
 else if(k==='tib'){const a=Math.random()*6.283;add({x:px-Math.cos(a)*700,y:py-Math.sin(a)*700,a})}
 else if(k==='pir'){const o=Math.random()*6.283;for(let i=0;i<8;i++)add({t:-i*0.28,i:o+i*2.4})}
 else if(k==='rem')add({x:px,y:py});
 else for(let i=0;i<6;i++){const a=Math.random()*6.283,d=i?90+Math.random()*200:0;add({x:px+Math.cos(a)*d,y:py+Math.sin(a)*d,next:0})}
}
// devuelve false cuando el peligro termina
function psTick(e,h,dt){
 const s=dt*h.f;h.t+=s;if(h.t<0)return true;
 const hit=(x,y,r,n)=>{if(!h.hit&&psNear(x,y,r)){h.hit=1;hurtPlayer(n)}};
 if(h.k==='tri'){
  if(h.st===0){ // apunta; los últimos 0.15 s ya no te sigue
   h.x=e.x;h.y=e.y;if(h.t<0.4)h.a=Math.atan2(player.y-e.y,player.x-e.x);if(h.t>=0.55)h.st=1;return true}
  if(h.st===1){const v=1100*s;h.x+=Math.cos(h.a)*v;h.y+=Math.sin(h.a)*v;h.d+=v;hit(h.x,h.y,16,PS.dmg.tri);
   if(h.d>650||solidAt(h.x,h.y))h.st=2;return true}
  const dx=e.x-h.x,dy=e.y-h.y,d=Math.hypot(dx,dy),v=850*s;if(d<=v+e.r)return false; // Lealtad
  h.a=Math.atan2(-dy,-dx);h.x+=dx/d*v;h.y+=dy/d*v;hit(h.x,h.y,16,PS.dmg.tri);return true}
 if(h.k==='tib'){
  if(h.t<1)return true;const d=(h.t-1)*1300;
  hit(h.x+Math.cos(h.a)*d,h.y+Math.sin(h.a)*d,48,PS.dmg.tib);return d<1400}
 if(h.k==='pir'){
  if(h.x===undefined){h.x=player.x+Math.cos(h.i)*400;h.y=player.y+Math.sin(h.i)*400;h.a=h.i+Math.PI}
  if(h.t<0.6)return true;const d=(h.t-0.6)*540;
  hit(h.x+Math.cos(h.a)*d,h.y+Math.sin(h.a)*d,13,PS.dmg.pir);return !h.hit&&d<800}
 if(h.k==='rem'){
  if(h.t<2.6){const dx=h.x-player.x,dy=h.y-player.y,d=Math.hypot(dx,dy);
   if(d<230&&d>4&&player.health.alive){const x=player.x+dx/d*95*dt,y=player.y+dy/d*95*dt;if(freeSpot(x,y,player.r)){player.x=x;player.y=y}}
   return true}
  if(!h.boom){h.boom=1;hit(h.x,h.y,125,PS.dmg.rem);burst(h.x,h.y,'#6fd8ff',40);shake=Math.max(shake,12)}
  return h.t<2.95}
 if(h.t>=0.9&&psNear(h.x,h.y,40)){h.next-=dt;if(h.next<=0){h.next=0.5;hurtPlayer(PS.dmg.gei)}}
 return h.t<3.9;
}
function psAI(e,dt,d,ux,uy){
 const b=e.bo,p=psPhase(e),f=bossSpd(e)*(p===3?PS.rage:1);
 if(!b.hz){b.hz=[];b.p=1;b.cd=1.2;b.last=''}
 b.shown=b.shown>e.health.hp?Math.max(e.health.hp,b.shown-e.health.max*0.25*dt):e.health.hp;
 if(p>b.p){b.p=p;banner={t:1.8,max:1.8,text:p===2?'¡LA MAREA SUBE!':'¡FURIA DEL OCÉANO!',col:'#4cc9ff'};shake=Math.max(shake,10)}
 b.hz=b.hz.filter(h=>psTick(e,h,dt));
 const busy=b.hz.some(h=>h.k==='tri');b.cd-=dt;
 if(b.cd<=0&&!busy&&player.health.alive&&d<750){
  const pool=p===1?['tri','tib']:['tri','tib','pir','rem','gei'],
   pick=no=>{const q=pool.filter(k=>!no.includes(k)&&!b.hz.some(h=>h.k===k));return q[Math.floor(Math.random()*q.length)]},
   k=pick([b.last])||pick([]);
  if(k){psAdd(e,k,f);b.last=k;b.cd=PS.cd[k]/f;
   if(p===3){const k2=pick([k,k==='rem'?'tib':'']);if(k2)psAdd(e,k2,f)}} // combina patrones
 }
 if(d<e.r+player.r+6&&e.atk<=0&&!bossTouchImmune()){e.atk=1;hurtPlayer(e.t.dmg,e)}
 if(d<240||b.hz.some(h=>h.k==='tri'&&!h.st))return[0,0];
 const q=pathDir(e,ux,uy),v=e.t.speed*(p===3?1.3:1);return[q[0]*v,q[1]*v];
}
function psTrident(x,y,a){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.strokeStyle='#ffd35a';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();
 ctx.moveTo(-38,0);ctx.lineTo(24,0);ctx.moveTo(22,-11);ctx.lineTo(6,-11);ctx.lineTo(6,11);ctx.lineTo(22,11);ctx.stroke();ctx.restore();
}
function psFish(x,y,a,z,col){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(z,z);ctx.fillStyle=col;ctx.beginPath();
 ctx.ellipse(0,0,14,7,0,0,7);ctx.moveTo(-11,0);ctx.lineTo(-22,-9);ctx.lineTo(-22,9);ctx.moveTo(-4,-5);ctx.lineTo(-2,-14);ctx.lineTo(5,-6);ctx.fill();
 ctx.fillStyle='#fff';ctx.fillRect(6,-4,3,3);ctx.restore();
}
function psDraw(e,h){
 if(h.t<0)return;
 const circ=(x,y,r,fill,line)=>{ctx.beginPath();ctx.arc(x,y,r,0,7);if(fill){ctx.fillStyle=fill;ctx.fill()}if(line){ctx.strokeStyle=line;ctx.lineWidth=3;ctx.stroke()}},
  lane=(len,w,col)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(h.x,h.y);ctx.lineTo(h.x+Math.cos(h.a)*len,h.y+Math.sin(h.a)*len);ctx.stroke()};
 ctx.save();
 if(h.k==='tri'){if(!h.st)lane(650,8,'rgba(255,211,90,.35)');psTrident(h.x,h.y,h.a)}
 else if(h.k==='tib'){
  if(h.t<1){lane(1400,96,'rgba(60,170,255,.18)');lane(1400*h.t,6,'rgba(150,220,255,.8)')}
  else{const d=(h.t-1)*1300,x=h.x+Math.cos(h.a)*d,y=h.y+Math.sin(h.a)*d;lane(d,80,'rgba(60,170,255,.4)');circ(x,y,48,'rgba(200,240,255,.6)');psFish(x,y,h.a,3.2,'#5d7285')}}
 else if(h.k==='pir'&&h.x!==undefined){
  if(h.t<0.6)lane(800,3,'rgba(255,90,90,.45)');const d=Math.max(0,h.t-0.6)*540;psFish(h.x+Math.cos(h.a)*d,h.y+Math.sin(h.a)*d,h.a,1,'#d9483b')}
 else if(h.k==='rem'){
  if(h.boom)circ(h.x,h.y,125,'rgba(150,225,255,'+Math.max(0,(2.95-h.t)*2)+')');
  else{circ(h.x,h.y,230,'rgba(40,130,220,.14)');circ(h.x,h.y,125,null,'rgba(255,90,90,'+(0.2+h.t*0.3)+')');
   for(let i=1;i<6;i++){ctx.strokeStyle='rgba(150,220,255,.7)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(h.x,h.y,i*38,h.t*(8-i)+i,h.t*(8-i)+i+3.8);ctx.stroke()}}}
 else if(h.k==='gei'){
  if(h.t<0.9){circ(h.x,h.y,40,'rgba(60,170,255,.2)','#7fd4ff');circ(h.x,h.y,40*h.t/0.9,null,'#fff')}
  else{const w=Math.sin(h.t*25)*4;circ(h.x,h.y,40+w,'rgba(60,170,255,.55)','#bfeaff');circ(h.x,h.y,20-w,'rgba(235,250,255,.9)')}}
 ctx.restore();
}
{
 ENEMIES.poseidon={r:44,hp:1300,score:700,ranged:false,boss:true,color:'#1677b8',speed:105,dmg:16,posei:true};
 const ai=bossAI;bossAI=(e,dt,d,ux,uy)=>e.t.posei?psAI(e,dt,d,ux,uy):ai(e,dt,d,ux,uy);
 const tele=drawBossTele;drawBossTele=e=>{if(!e.t.posei)tele(e)};
 const body=drawBossBody;drawBossBody=e=>{if(!e.t.posei)return body(e);
  ctx.save();ctx.fillStyle='#ffd35a';ctx.beginPath();const x=e.x,y=e.y-e.r*0.75;ctx.moveTo(x-22,y);
  for(const[a,c]of[[-24,-24],[-11,-10],[0,-30],[11,-10],[24,-24],[22,0]])ctx.lineTo(x+a,y+c);ctx.fill();ctx.restore();
  if(!e.bo.hz||!e.bo.hz.some(h=>h.k==='tri'))psTrident(e.x+e.r,e.y,-Math.PI/2)};
 const under=drawUpOrbs;drawUpOrbs=()=>{for(const e of enemies)if(e.t.posei&&e.bo.hz&&e.health.alive)for(const h of e.bo.hz)psDraw(e,h);under()};
 const bar=drawBossBar;drawBossBar=()=>{const e=enemies.find(q=>q.bo);if(!e||!e.t.posei)return bar();if(!player.health.alive)return;
  const w=420,x=W/2-w/2,y=54;fancyBossName('POSEIDÓN','#4cc9ff',y-9);
  fancyBar({x,y,w,h:18,f:Math.max(0,e.health.hp/e.health.max),fs:Math.max(0,e.bo.shown/e.health.max),c0:'#4cc9ff',c1:'#0b4f8a',edge:'#4cc9ff',txt:Math.ceil(e.health.hp)+' / '+Math.round(e.health.max)})};
 const spawn=spawnBoss;spawnBoss=()=>{ // 1 de cada 9 jefes es Poseidón
  if(Math.random()>=1/9)return spawn();
  const t=ENEMIES.poseidon,n=Math.floor(wave/BOSS_EVERY),c=mode==='defense'&&defenseCore?defenseCore:player;
  for(let i=0;i<80;i++){const a=Math.random()*6.283,d=(i<40?520:300)+Math.random()*140,x=clamp(c.x+Math.cos(a)*d,t.r,WW-t.r),y=clamp(c.y+Math.sin(a)*d,t.r,WH-t.r);
   if(!freeSpot(x,y,t.r))continue;
   enemies.push(initEnemy({k:'poseidon',t,x,y,r:t.r,color:t.color,health:mkHealth(Math.round(t.hp*(1+0.4*(n-1)))),atk:0,wander:0,wt:0,los:false,losT:0,sx:x,sy:y,sT:0.5,nudge:0,ndir:1,strafe:1}));break}
  banner={t:2.4,max:2.4,text:'¡OLEADA '+wave+' · JEFE: POSEIDÓN!',col:'#4cc9ff'};shake=Math.max(shake,10)};
 TS_EN.push(['Poseidón','poseidon']);DNAMES.poseidon='Poseidón';
 BES.push({k:'poseidon',n:'Poseidón',tab:1,from:'Jefe · cada 3 oleadas',d:'Señor del mar. Gana ataques al 70% de vida y se enfurece al 35%.',a:[['Tridente leal','Se lanza veloz y vuelve a su mano.'],['Ola del tiburón','Marca una franja y la barre.'],['Pirañas','Cargan en línea recta desde varios lados.'],['Remolino','Te arrastra y estalla en el centro.'],['Géiseres','Círculos que lanzan chorros durante unos segundos.']]});
}
