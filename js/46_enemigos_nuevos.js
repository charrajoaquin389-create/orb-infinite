// ---- Enemigos: MOLDEADOR (lodo que frena) · MICELIO (hongos venenosos) · MINERO (ataca desde abajo) ----
const NV={lodo:{cd:6,aviso:0.9,dura:7,r:170,slow:0.75},hongo:{cada:2.2,max:14,vida:12,total:10},mina:{vel:150,aviso:0.6,fuera:1.2,golpe:16,r:55}};
let nvShrooms=[];
const nvDist=(x,y)=>Math.hypot(player.x-x,player.y-y);
function nvAI(e,dt){
 const s=e.nv,k=e.t.nv,dx=player.x-e.x,dy=player.y-e.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;s.t+=dt;s.an+=dt;
 const walk=(vx,vy,v)=>{const x=clamp(e.x+vx*v*dt,e.r,WW-e.r),y=clamp(e.y+vy*v*dt,e.r,WH-e.r);if(e.pz||freeSpot(x,y,e.r)){e.x=x;e.y=y;return true}return false};
 if(k==='lodo'){
  const q=pathDir(e,ux,uy);if(d>320)walk(q[0],q[1],e.t.speed);else if(d<220)walk(-ux,-uy,e.t.speed);
  if(s.z&&(s.z.t+=dt)>NV.lodo.aviso+NV.lodo.dura)s.z=null;
  if(!s.z&&s.t>2&&d<520){s.t=2-NV.lodo.cd;s.z={x:player.x,y:player.y,t:0}}
 }else if(k==='hongo'){
  s.w-=dt;if(s.w<=0){s.w=1.5;s.a=Math.random()*6.283}
  if(!walk(Math.cos(s.a),Math.sin(s.a),e.t.speed))s.w=0;
  if(s.t>NV.hongo.cada&&nvShrooms.length<NV.hongo.max){s.t=0;nvShrooms.push({x:e.x,y:e.y,t:0});burst(e.x,e.y,'#b6f05a',7)}
 }else{ // minero: abajo → aviso → sale y pega → expuesto → abajo
  const M=NV.mina;
  if(s.ph==='under'){e.pz=true;if(s.t>1.2){walk(ux,uy,M.vel);if(d<30){s.ph='warn';s.t=0}}}
  else if(s.ph==='warn'){if(s.t>M.aviso){s.ph='up';s.t=0;e.pz=false;burst(e.x,e.y,'#b88a55',22);shake=Math.max(shake,6);s.hit=false}}
  else{
   if(!s.hit&&s.t>0.2){s.hit=true;s.a=Math.atan2(dy,dx);if(player.health.alive&&d<M.r+player.r)hurtPlayer(M.golpe)}
   if(s.t>M.fuera){s.ph='under';s.t=0;e.pz=true;burst(e.x,e.y,'#8a6238',16)}}
 }
}
const nvDot=(x,y,r,c,ry)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,r,ry===undefined?r:ry,0,0,7);ctx.fill()};
function nvUnder(){
 const now=performance.now()/1000;ctx.save();
 for(const e of enemies){if(!e.nv||!e.health.alive)continue;const s=e.nv,z=s.z;
  if(z){const R=NV.lodo.r,A=NV.lodo.aviso;
   if(z.t<A){ctx.setLineDash([12,8]);ctx.lineDashOffset=-now*60;ctx.strokeStyle='#c99a5b';ctx.lineWidth=4;ctx.beginPath();ctx.arc(z.x,z.y,R,0,7);ctx.stroke();ctx.setLineDash([]);nvDot(z.x,z.y,R*z.t/A,'rgba(160,110,60,.3)')}
   else{ctx.globalAlpha=Math.min(1,(z.t-A)*4,A+NV.lodo.dura-z.t);
    ctx.fillStyle='rgba(92,60,32,.72)';ctx.beginPath();for(let i=0;i<=40;i++){const a=i*0.157,r=R*(1+Math.sin(a*5+now*2)*0.035+Math.sin(a*9)*0.03);ctx.lineTo(z.x+Math.cos(a)*r,z.y+Math.sin(a)*r)}ctx.fill();
    nvDot(z.x,z.y,R*0.65,'rgba(60,38,20,.55)');
    for(let i=0;i<14;i++){const p=(now*0.6+i*0.37)%1,a=i*2.4,r=R*0.85*((i*0.618)%1),x=z.x+Math.cos(a)*r,y=z.y+Math.sin(a)*r;nvDot(x,y,3+p*9,'rgba(170,125,75,'+(1-p)+')')}
    ctx.globalAlpha=1}}
  if(e.t.nv==='mina'&&s.ph!=='up'){
   if(s.ph==='warn'){const k=s.t/NV.mina.aviso;nvDot(e.x,e.y,NV.mina.r,'rgba(255,90,60,'+(0.15+k*0.25)+')');ctx.strokeStyle='#3b2815';ctx.lineWidth=3;
    for(let i=0;i<7;i++){const a=i*0.9;ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.x+Math.cos(a+0.2)*30*k,e.y+Math.sin(a+0.2)*30*k);ctx.lineTo(e.x+Math.cos(a)*55*k,e.y+Math.sin(a)*55*k);ctx.stroke()}}
   nvDot(e.x,e.y+4,22,'#5a3d22',13);nvDot(e.x,e.y,15,'#8a6238',10);
   for(let i=0;i<6;i++){const p=(now*2+i/6)%1,a=i*1.05;nvDot(e.x+Math.cos(a)*(12+p*18),e.y+Math.sin(a)*8-Math.sin(p*3.14)*14,3*(1-p)+1,'#b88a55')}}
 }
 for(const h of nvShrooms){const g=Math.min(1,h.t*3,(NV.hongo.vida-h.t)*2),b=1+Math.sin(now*4+h.x)*0.08,x=h.x,y=h.y;
  nvDot(x,y+7,24*g,'rgba(150,230,60,.2)',13*g);nvDot(x,y+2,5*g,'#eee3c4',9*g);nvDot(x,y-6*g,14*g*b,'#8b3fb0',9*g*b);
  for(const[a,c]of[[-6,-7],[3,-10],[7,-5]])nvDot(x+a*g,y+c*g,2.4*g,'#c8ff6a');
  const p=(now*0.7+h.y*0.01)%1;nvDot(x+Math.sin(p*9)*8,y-10-p*24,2+p*3,'rgba(180,240,90,'+(1-p)*g+')')}
 ctx.restore();
}
function nvHat(e){
 const s=e.nv,k=e.t.nv,x=e.x,y=e.y,r=e.r,t=s.an;ctx.save();
 if(k==='lodo'){for(let i=0;i<5;i++){const a=i*1.256+t;nvDot(x+Math.cos(a)*r,y+Math.sin(a)*r,6+Math.sin(t*4+i)*2,'#6b4526')}nvDot(x,y-r*0.7,r*0.6,'#8a6238',r*0.35)}
 else if(k==='hongo'){const b=Math.sin(t*6)*1.5;nvDot(x,y-r*0.75,r*1.15+b,'#8b3fb0',r*0.65);for(const[a,c]of[[-9,-12],[4,-17],[11,-9]])nvDot(x+a,y+c,3.2,'#c8ff6a')}
 else{nvDot(x,y-r*0.6,r*0.95,'#f2b722',r*0.55);nvDot(x,y-r*0.8,5,'#fffbd0');nvDot(x,y-r*0.8,13,'rgba(255,250,190,.3)');
  const sw=s.a+(s.t<0.2?-1.8:Math.min(1.3,(s.t-0.2)*14));ctx.translate(x,y);ctx.rotate(sw);ctx.strokeStyle='#8a5a2b';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(r+24,0);ctx.stroke();
  ctx.strokeStyle='#cfd6e4';ctx.beginPath();ctx.moveTo(r+14,-16);ctx.quadraticCurveTo(r+34,0,r+14,16);ctx.stroke();
  if(s.t>0.2&&s.t<0.4){ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=8;ctx.beginPath();ctx.arc(0,0,r+26,-1.4,0.1);ctx.stroke()}}
 ctx.restore();
}
{
 const base={ranged:false,dmg:0,speed:0,score:40};
 const add=(k,n,o,d,a)=>{ENEMIES['nv_'+k]=Object.assign({},base,o,{nv:k});TS_EN.push([n,'nv_'+k]);DNAMES['nv_'+k]=n;BES.push({k:'nv_'+k,n,tab:0,from:'Enemigo',d,a})};
 add('lodo','Moldeador',{r:19,hp:90,color:'#9a6b3f'},'Convierte el suelo en lodo.',[['Lodazal','Un área grande que te frena un 25%.']]);
 add('hongo','Micelio',{r:17,hp:70,color:'#7fae3a'},'Siembra hongos tóxicos al caminar.',[['Esporas','Envenenan: 10 de daño en 5 s.']]);
 add('mina','Minero',{r:17,hp:80,color:'#c98a2e'},'Viaja bajo tierra. Solo se le puede dar cuando sale.',[['Picotazo','Sale, pega una vez y vuelve a enterrarse.']]);
 // speed es 0 para la IA común; la velocidad propia se guarda aquí
 const vel={lodo:80,hongo:75,mina:150};
 const init=initEnemy;initEnemy=e=>{const r=init(e)||e;if(e.t.nv){e.t=Object.assign({},e.t,{speed:vel[e.t.nv],dmg:0});e.nv={t:0,an:0,w:0,a:0,ph:'under'};if(e.t.nv==='mina')e.pz=true}return r};
 const upd=updateEnemy;updateEnemy=(e,dt)=>{if(!e.nv)return upd(e,dt);
  const t=e.t,x=e.x,y=e.y;e.t=Object.assign({},t,{speed:0});e.atk=9;upd(e,dt);e.t=t;e.atk=9;
  if(e.health.alive&&!(e.stun>0)){e.x=x;e.y=y;nvAI(e,dt)}};
 const tick=updateSpider;updateSpider=dt=>{tick(dt);
  for(const e of enemies){const z=e.nv&&e.health.alive&&e.nv.z;if(z&&z.t>NV.lodo.aviso&&nvDist(z.x,z.y)<NV.lodo.r)SPW.slow=Math.min(SPW.slow,NV.lodo.slow)}
  nvShrooms=nvShrooms.filter(h=>{h.t+=dt;if(player.health.alive&&h.t>0.6&&nvDist(h.x,h.y)<14+player.r){player.psn={n:5,t:0.4};burst(h.x,h.y,'#b6f05a',16);return false}return h.t<NV.hongo.vida});
  const p=player.psn; // veneno: 5 golpes de 2, no se acumula
  if(p&&p.n>0&&(p.t-=dt)<=0){p.t=1;p.n--;hurtPlayer(NV.hongo.total/5/DMG_MUL)}};
 XH.rst.push(()=>{nvShrooms=[]});XH.und.push(nvUnder);
 XH.ovr.push(()=>{if(!player.psn||player.psn.n<=0)return;const t=performance.now()/1000;for(let i=0;i<6;i++){const p=(t+i/6)%1;nvDot(player.x+Math.sin(i*2.6)*player.r,player.y+player.r-p*44,2+p*3,'rgba(160,240,70,'+(1-p)+')')}});
 const draw=orb;orb=(e,...q)=>{if(e&&e.nv){if(e.t.nv==='mina'&&e.nv.ph!=='up')return;draw(e,...q);nvHat(e);return}return draw(e,...q)};
 const wk=waveKinds;waveKinds=n=>{const q=wk(n),left={nv_lodo:n>=5?2:0,nv_hongo:n>=4?2:0,nv_mina:n>=6?3:0};
  if(Array.isArray(q))q.forEach((k,i)=>{if(k!=='grunt'||Math.random()>0.3)return;const c=Object.keys(left).filter(j=>left[j]>0);if(c.length){const j=c[Math.floor(Math.random()*c.length)];q[i]=j;left[j]--}});return q};
}
