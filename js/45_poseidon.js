// ---- Jefe: POSEIDÓN (tridente · tiburón · pirañas · remolino · géiseres) ----
// Todo se engancha desde aquí. Números para balancear:
const PS={dmg:{tri:18,tib:22,pir:7,rem:20,gei:7},cd:{tri:2.5,tib:2.8,pir:3.4,rem:4.2,gei:3.2},rage:1.25};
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
   h.x=e.x;h.y=e.y;if(h.t<0.4)h.a=Math.atan2(player.y-e.y,player.x-e.x);if(h.t>=0.55){h.st=1;burst(h.x,h.y,'#ffd35a',14);shake=Math.max(shake,5)}return true}
  if(h.st===1){const v=1100*s;h.x+=Math.cos(h.a)*v;h.y+=Math.sin(h.a)*v;h.d+=v;hit(h.x,h.y,16,PS.dmg.tri);
   if(h.d>650||solidAt(h.x,h.y)){h.st=2;burst(h.x,h.y,'#ffe9a0',22);shake=Math.max(shake,7)}return true}
  const dx=e.x-h.x,dy=e.y-h.y,d=Math.hypot(dx,dy),v=850*s;if(d<=v+e.r)return false; // Lealtad
  h.a=Math.atan2(-dy,-dx);h.x+=dx/d*v;h.y+=dy/d*v;hit(h.x,h.y,16,PS.dmg.tri);return true}
 if(h.k==='tib'){
  if(h.t<1)return true;if(!h.go){h.go=1;shake=Math.max(shake,9)}const d=(h.t-1)*1300;
  hit(h.x+Math.cos(h.a)*d,h.y+Math.sin(h.a)*d,48,PS.dmg.tib);return d<1400}
 if(h.k==='pir'){
  if(h.x===undefined){h.x=player.x+Math.cos(h.i)*400;h.y=player.y+Math.sin(h.i)*400;h.a=h.i+Math.PI}
  if(h.t<0.6)return true;if(!h.go){h.go=1;burst(h.x,h.y,'#bfeaff',10)}const d=(h.t-0.6)*540;
  hit(h.x+Math.cos(h.a)*d,h.y+Math.sin(h.a)*d,13,PS.dmg.pir);return !h.hit&&d<800}
 if(h.k==='rem'){
  if(h.t<2.6){const dx=h.x-player.x,dy=h.y-player.y,d=Math.hypot(dx,dy);
   if(d<230&&d>4&&player.health.alive){const x=player.x+dx/d*95*dt,y=player.y+dy/d*95*dt;if(freeSpot(x,y,player.r)){player.x=x;player.y=y}}
   return true}
  if(!h.boom){h.boom=1;hit(h.x,h.y,125,PS.dmg.rem);burst(h.x,h.y,'#6fd8ff',40);shake=Math.max(shake,12)}
  return h.t<2.95}
 if(h.t>=0.9&&!h.go){h.go=1;burst(h.x,h.y,'#bfeaff',18);shake=Math.max(shake,5)}
 if(h.t>=0.9&&psNear(h.x,h.y,40)){h.next-=dt;if(h.next<=0){h.next=0.5;hurtPlayer(PS.dmg.gei)}}
 return h.t<3.9;
}
function psAI(e,dt,d,ux,uy){
 const b=e.bo,p=psPhase(e),f=bossSpd(e)*(p===3?PS.rage:1);
 if(!b.hz){b.hz=[];b.p=1;b.cd=1.2;b.last=''}
 b.an=(b.an||0)+dt;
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
const psDot=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,7);ctx.fill()};
const psRing=(x,y,r,c,w,a=0,z=6.29)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.arc(x,y,Math.max(0,r),a,a+z);ctx.stroke()};
const psPath=(c,p)=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.fill()};
const psRnd=i=>Math.abs(Math.sin(i*127.1)*43758.5)%1;
function psTrident(x,y,a){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.shadowColor='#ffcf40';ctx.shadowBlur=16;ctx.lineCap='round';
 ctx.strokeStyle='#b8860b';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(-44,0);ctx.lineTo(12,0);ctx.stroke();
 ctx.strokeStyle='#ffd35a';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(24,-14);ctx.quadraticCurveTo(0,-16,10,0);ctx.quadraticCurveTo(0,16,24,14);ctx.moveTo(10,0);ctx.lineTo(30,0);ctx.stroke();
 for(const[px,py]of[[24,-14],[30,0],[24,14]])psPath('#fff3bd',[px+16,py,px,py-6,px+4,py,px,py+6]);
 psDot(-44,0,5,'#4cc9ff');ctx.restore();
}
function psShark(x,y,a,t){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);const w=Math.sin(t*22)*14;
 psPath('#3f5468',[20,-18,-25,-52,-12,-14]);psPath('#3f5468',[20,18,-25,52,-12,14]);
 psPath('#3f5468',[-48,0,-95,w-34,-72,w,-92,w+28]);
 const body=(c,k)=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(78,0);ctx.bezierCurveTo(45,-34*k,-15,-26*k,-60,w*0.2);ctx.bezierCurveTo(-15,26*k,45,34*k,78,0);ctx.fill()};
 body('#6d879e',1);body('#8fa9be',0.55);
 psPath('#2f4152',[22,0,-22,-4,-30,0,-22,4]);
 for(const s of[-1,1]){psDot(48,s*14,4,'#0b1016');psDot(49,s*14-1,1.3,'#fff');psPath('#fff',[76,s*2,66,s*13,63,s*6,56,s*17,54,s*9])}
 ctx.restore();
}
function psPiranha(x,y,a,t){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);const w=Math.sin(t*30)*5,m=3+Math.abs(Math.sin(t*16))*6;
 psPath('#8e1f1a',[-12,0,-27,w-10,-22,w,-27,w+10]);psPath('#8e1f1a',[-6,-8,0,-19,8,-9]);
 ctx.fillStyle='#d9483b';ctx.beginPath();ctx.ellipse(0,0,16,11,0,0,7);ctx.fill();
 psDot(-2,3,6,'#ff9a3d');
 psPath('#3a0806',[5,0,19,-m,19,m]);psPath('#fff',[18,-m,14,-m+5,12,-m+2]);psPath('#fff',[18,m,14,m-5,12,m-2]);
 psDot(5,-5,3,'#ffe45c');psDot(6,-5,1.4,'#000');ctx.restore();
}
function psDraw(e,h){
 if(h.t<0)return;const t=h.t;
 const lane=(len,w,col,x=h.x,y=h.y)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(h.a)*len,y+Math.sin(h.a)*len);ctx.stroke()};
 const at=(d,o=0)=>[h.x+Math.cos(h.a)*d-Math.sin(h.a)*o,h.y+Math.sin(h.a)*d+Math.cos(h.a)*o];
 ctx.save();ctx.lineCap='round';
 if(h.k==='tri'){
  if(!h.st){ctx.setLineDash([22,14]);ctx.lineDashOffset=-t*180;lane(650,5,'rgba(255,211,90,.8)');ctx.setLineDash([]);
   psRing(h.x,h.y,60*(1-t/0.55)+12,'#ffd35a',3)}
  else{const back=h.a+Math.PI;for(let i=1;i<14;i++){const d=i*13,o=Math.sin(i*2+t*30)*7;psDot(h.x+Math.cos(back)*d-Math.sin(back)*o,h.y+Math.sin(back)*d+Math.cos(back)*o,8-i*0.5,i%2?'rgba(120,215,255,'+(1-i/14)+')':'rgba(255,225,130,'+(1-i/14)+')')}}
  psTrident(h.x,h.y,h.a)}
 else if(h.k==='tib'){
  if(t<1){lane(1400,96,'rgba(30,130,220,'+(0.12+0.12*t)+')');
   for(const o of[-48,48]){const[x,y]=at(0,o);lane(1400,3,'rgba(150,225,255,.8)',x,y)}
   ctx.strokeStyle='rgba(220,245,255,'+t+')';ctx.lineWidth=5;
   for(let d=(t*500)%110;d<1400;d+=110){ctx.beginPath();ctx.moveTo(...at(d-18,-24));ctx.lineTo(...at(d,0));ctx.lineTo(...at(d-18,24));ctx.stroke()}}
  else{const d=(t-1)*1300,tail=Math.min(d,520);
   for(let i=0;i<8;i++){const[x,y]=at(d-tail*i/8);lane(tail/8+2,92-i*9,'rgba(40,150,235,'+(0.6-i*0.07)+')',...at(d-tail*(i+1)/8))}
   for(let i=0;i<40;i++){const r=psRnd(i),back=(r*430+t*260*psRnd(i+9))%440;if(back<d)psDot(...at(d-back,(psRnd(i+3)-0.5)*(90+back*0.25)),2+r*5,'rgba(225,248,255,'+(1-back/460)+')')}
   const[x,y]=at(d);for(let i=0;i<3;i++)psRing(x,y,58+i*9,'rgba(230,250,255,'+(0.9-i*0.25)+')',7-i*2,h.a-1.3,2.6);
   psShark(x,y,h.a,t)}}
 else if(h.k==='pir'&&h.x!==undefined){
  const d=Math.max(0,t-0.6)*540,[x,y]=at(d);
  if(t<0.6){ctx.setLineDash([10,10]);ctx.lineDashOffset=-t*120;lane(800,3,'rgba(255,90,90,'+(0.25+t)+')');ctx.setLineDash([]);
   psRing(h.x,h.y,t*45,'rgba(150,225,255,'+(1-t/0.6)+')',3)}
  else for(let i=1;i<7;i++)psRing(...at(d-i*16,Math.sin(i*3+t*20)*5),5-i*0.6,'rgba(200,240,255,'+(1-i/7)+')',1.5);
  psPiranha(x,y,h.a,t)}
 else if(h.k==='rem'){
  if(!h.boom){const g=Math.min(1,t*3),R=230*g,gr=ctx.createRadialGradient(h.x,h.y,0,h.x,h.y,R+1);
   gr.addColorStop(0,'rgba(3,25,60,.85)');gr.addColorStop(0.55,'rgba(20,100,190,.45)');gr.addColorStop(1,'rgba(60,170,255,0)');psDot(h.x,h.y,R,gr);
   for(let j=0;j<5;j++){ctx.strokeStyle=j%2?'rgba(230,250,255,.8)':'rgba(90,190,255,.8)';ctx.lineWidth=4;ctx.beginPath();
    for(let i=0;i<=20;i++){const r=R*i/22,a=j*1.257+i*0.19+t*5;ctx.lineTo(h.x+Math.cos(a)*r,h.y+Math.sin(a)*r)}ctx.stroke()}
   for(let i=0;i<36;i++){const p=(psRnd(i)+t*0.8)%1,r=R*(1-p),a=i*2.4+p*7+t*2;psDot(h.x+Math.cos(a)*r,h.y+Math.sin(a)*r,1+3*(1-p),'#e6faff')}
   ctx.setLineDash([14,10]);psRing(h.x,h.y,125,'rgba(255,90,90,'+(0.3+0.25*t)+')',3);ctx.setLineDash([])}
  else{const p=Math.min(1,(t-2.6)/0.35),q=1-p;
   psDot(h.x,h.y,125*Math.sqrt(p),'rgba(180,235,255,'+q*0.8+')');
   for(let i=0;i<3;i++)psRing(h.x,h.y,(125+i*45)*p,'rgba(235,252,255,'+q+')',12*q);
   for(let i=0;i<28;i++){const a=i*0.224,r=p*(100+psRnd(i)*110);psDot(h.x+Math.cos(a)*r,h.y+Math.sin(a)*r-Math.sin(p*3.14)*60*psRnd(i+5),3+5*q,'#cdf1ff')}}}
 else if(h.k==='gei'){
  if(t<0.9){psDot(h.x,h.y,40,'rgba(30,130,220,'+(0.15+t*0.3)+')');
   for(let i=0;i<3;i++){const p=(t*1.8+i/3)%1;psRing(h.x,h.y,40*p,'rgba(190,235,255,'+(1-p)+')',2)}
   psRing(h.x,h.y,40,'#fff',3,-1.57,6.283*t/0.9);
   for(let i=0;i<7;i++){const p=(psRnd(i)+t*3)%1;psDot(h.x+(psRnd(i+2)-0.5)*55,h.y+(psRnd(i+4)-0.5)*40-p*14,1+p*3,'#cdf1ff')}}
  else{const k=Math.max(0,Math.min(1,(t-0.9)*7,(3.9-t)*4)),H=115*k,W0=26*k;
   psDot(h.x,h.y,42,'rgba(60,170,255,.45)');psRing(h.x,h.y,40+Math.sin(t*20)*4,'#e6faff',4);
   const gr=ctx.createLinearGradient(h.x-W0,0,h.x+W0+1,0);gr.addColorStop(0,'rgba(30,120,220,.75)');gr.addColorStop(0.5,'rgba(235,252,255,.95)');gr.addColorStop(1,'rgba(30,120,220,.75)');
   const s=Math.sin(t*24)*5;psPath(gr,[h.x-W0,h.y,h.x-W0*0.55+s,h.y-H,h.x+W0*0.55+s,h.y-H,h.x+W0,h.y]);
   for(let i=0;i<5;i++)psDot(h.x+s+(i-2)*11*k,h.y-H-Math.sin(t*18+i)*7,13*k,'rgba(225,248,255,.9)');
   for(let i=0;i<18;i++){const p=(psRnd(i)+t*1.7)%1,dir=(psRnd(i+7)-0.5)*2;psDot(h.x+dir*p*55*k,h.y-H+(p*p*1.3-p*0.4)*H,4*(1-p)+1,'#bfeaff')}}}
 ctx.restore();
}
function psAura(e){ // bajo el cuerpo
 const t=e.bo.an||0,r=e.r,fury=e.bo.p===3,c=fury?'255,110,200':'80,195,255';ctx.save();ctx.lineCap='round';
 const gr=ctx.createRadialGradient(e.x,e.y,r*0.5,e.x,e.y,r*2.2);gr.addColorStop(0,'rgba('+c+',.55)');gr.addColorStop(1,'rgba('+c+',0)');psDot(e.x,e.y,r*2.2,gr);
 for(let i=0;i<3;i++)psRing(e.x,e.y,r+10+i*7,'rgba('+c+','+(0.85-i*0.22)+')',4-i,t*(i%2?-3:2.4)+i*2,2.4);
 for(let i=0;i<10;i++){const a=t*1.6+i*0.628,d=r+30+Math.sin(t*4+i)*6;psDot(e.x+Math.cos(a)*d,e.y+Math.sin(a)*d,3+Math.sin(t*5+i),'#d7f5ff')}
 ctx.restore();
}
function psCrown(e){
 const t=e.bo.an||0,x=e.x,y=e.y-e.r*0.75+Math.sin(t*3)*3;ctx.save();ctx.shadowColor='#ffcf40';ctx.shadowBlur=14;
 psPath('#ffd35a',[x-24,y,x-27,y-25,x-12,y-12,x,y-33,x+12,y-12,x+27,y-25,x+24,y]);
 ctx.shadowBlur=0;psDot(x,y-8,4,'#4cc9ff');psDot(x-14,y-6,2.5,'#ff5d7a');psDot(x+14,y-6,2.5,'#ff5d7a');ctx.restore();
 if(!e.bo.hz||!e.bo.hz.some(h=>h.k==='tri'))psTrident(e.x+e.r+8,e.y+Math.sin(t*3+1)*5,-1.57+Math.sin(t*2)*0.08);
}
{
 ENEMIES.poseidon={r:44,hp:1000,score:700,ranged:false,boss:true,color:'#1677b8',speed:95,dmg:12,posei:true};
 const ai=bossAI;bossAI=(e,dt,d,ux,uy)=>e.t.posei?psAI(e,dt,d,ux,uy):ai(e,dt,d,ux,uy);
 const tele=drawBossTele;drawBossTele=e=>e.t.posei?psAura(e):tele(e);
 const body=drawBossBody;drawBossBody=e=>e.t.posei?psCrown(e):body(e);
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
