// ---- Enemigos: MOLDEADOR (lodo que frena) · MICELIO (hongos venenosos) · MINERO (ataca desde abajo) ----
const NV={lodo:{cd:6,aviso:0.5,dura:7,r:170,slow:0.60},hongo:{cada:2.2,max:14,vida:12,total:10},mina:{vel:150,aviso:0.6,fuera:1.2,golpe:16,r:55}};
let nvShrooms=[];
const nvDist=(x,y)=>Math.hypot(player.x-x,player.y-y);
function nvAI(e,dt){
 const s=e.nv,k=e.t.nv,dx=player.x-e.x,dy=player.y-e.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;s.t+=dt;s.an+=dt;
 const walk=(vx,vy,v)=>{const x=clamp(e.x+vx*v*dt,e.r,WW-e.r),y=clamp(e.y+vy*v*dt,e.r,WH-e.r);if(e.pz||freeSpot(x,y,e.r)){e.x=x;e.y=y;return true}return false};
 if(k==='lodo'){
  const q=pathDir(e,ux,uy);if(d>320)walk(q[0],q[1],e.t.speed);else if(d<220)walk(-ux,-uy,e.t.speed);
  if(s.z&&(s.z.t+=dt)>NV.lodo.aviso+NV.lodo.dura)s.z=null;
  if(s.z&&!s.z.go&&s.z.t>=NV.lodo.aviso){s.z.go=1;nvAdd('dirt',s.z.x,s.z.y,0.7,28);shake=Math.max(shake,9)}
  if(!s.z&&s.t>2&&d<520){s.t=2-NV.lodo.cd;s.z={x:player.x,y:player.y,t:0}}
 }else if(k==='hongo'){
  s.w-=dt;if(s.w<=0){s.w=1.5;s.a=Math.random()*6.283}
  if(!walk(Math.cos(s.a),Math.sin(s.a),e.t.speed))s.w=0;
  if(s.t>NV.hongo.cada&&nvShrooms.length<NV.hongo.max){s.t=0;nvShrooms.push({x:e.x,y:e.y,t:0});burst(e.x,e.y,'#b6f05a',7)}
 }else{ // minero: abajo → aviso → sale y pega → expuesto → abajo
  const M=NV.mina;
  if(s.ph==='under'){e.pz=true;s.tr=s.tr.filter(p=>s.an-p.a<1.2);const l=s.tr[s.tr.length-1];if(!l||s.an-l.a>0.07)s.tr.push({x:e.x,y:e.y,a:s.an});if(s.t>1.2){walk(ux,uy,M.vel);if(d<30){s.ph='warn';s.t=0}}}
  else if(s.ph==='warn'){if(s.t>M.aviso){s.ph='up';s.t=0;e.pz=false;s.a=Math.atan2(dy,dx);s.tr=[];nvAdd('hole',e.x,e.y,2.5);nvAdd('dirt',e.x,e.y,0.6,18);shake=Math.max(shake,6);s.hit=false}}
  else{
   if(!s.hit&&s.t>0.2){s.hit=true;s.a=Math.atan2(dy,dx);if(player.health.alive&&d<M.r+player.r)hurtPlayer(M.golpe);nvAdd('spark',player.x,player.y,0.3)}else nvAdd('dirt',e.x+Math.cos(s.a)*40,e.y+Math.sin(s.a)*40,0.4,7)
   if(s.t>M.fuera){s.ph='under';s.t=0;e.pz=true;nvAdd('hole',e.x,e.y,2);nvAdd('dirt',e.x,e.y,0.5,14)}}
 }
}
let nvFx=[];
const nvAdd=(k,x,y,max,n=0)=>nvFx.push({k,x,y,max,n,t:0});
const nvDot=(x,y,r,c,ry)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,Math.max(0,r),Math.max(0,ry===undefined?r:ry),0,0,7);ctx.fill()};
const nvRing=(x,y,r,c,w)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,7);ctx.stroke()};
const nvR=i=>Math.abs(Math.sin(i*91.7)*4375.85)%1;
const nvRock=(x,y,r,a,c='#7a5230')=>{ctx.fillStyle=c;ctx.beginPath();for(let i=0;i<5;i++){const b=a+i*1.257,q=r*(0.7+nvR(i)*0.6);ctx.lineTo(x+Math.cos(b)*q,y+Math.sin(b)*q)}ctx.fill();nvDot(x-r*0.25,y-r*0.3,r*0.3,'rgba(255,220,170,.5)')};
const nvCracks=(x,y,len,w)=>{ctx.strokeStyle='#2e1c0c';ctx.lineCap='round';for(let i=0;i<9;i++){let a=i*0.7+nvR(i),px=x,py=y;for(let j=1;j<4;j++){const nx=px+Math.cos(a)*len/3,ny=py+Math.sin(a)*len/3;ctx.lineWidth=w*(1-j/4);ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(nx,ny);ctx.stroke();px=nx;py=ny;a+=(nvR(i*7+j)-0.5)*1.4}}};
function nvDrawFx(air){ // air: lo que vuela por encima; el resto va en el suelo
 for(const f of nvFx){const p=f.t/f.max,q=1-p;
  if(f.k==='hole'&&!air){ctx.globalAlpha=Math.min(1,q*2);nvDot(f.x,f.y+4,28,'#8a6238',18);nvDot(f.x,f.y+4,19,'#1d1108',12);ctx.globalAlpha=1}
  else if(f.k==='dirt'&&air){for(let i=0;i<f.n;i++){const a=nvR(i)*6.283,d=(20+nvR(i+3)*65)*p,h=Math.sin(p*3.14)*(20+nvR(i+5)*55);ctx.globalAlpha=Math.min(1,q*3);nvRock(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d*0.6-h,3+nvR(i+8)*5,i+p*9)}ctx.globalAlpha=1;nvRing(f.x,f.y,15+p*60,'rgba(190,145,90,'+q+')',8*q)}
  else if(f.k==='puff'&&air){for(let i=0;i<14;i++){const a=i*0.45,d=p*(30+nvR(i)*35);nvDot(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d-p*18,6+p*12,i%3?'rgba(150,230,60,'+q*0.45+')':'rgba(160,80,200,'+q*0.45+')')}}
  else if(f.k==='spark'&&air){ctx.strokeStyle='rgba(255,235,150,'+q+')';ctx.lineWidth=3;for(let i=0;i<9;i++){const a=i*0.7,d=12+p*45;ctx.beginPath();ctx.moveTo(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d);ctx.lineTo(f.x+Math.cos(a)*(d+14*q),f.y+Math.sin(a)*(d+14*q));ctx.stroke()}}
 }
}
function nvMud(e,z,now){
 const R=NV.lodo.r,A=NV.lodo.aviso,x=z.x,y=z.y;
 if(z.t<A){const k=z.t/A;nvDot(x,y,R*k,'rgba(130,85,45,.35)');ctx.setLineDash([14,9]);ctx.lineDashOffset=-now*70;nvRing(x,y,R,'#e0a95f',4);ctx.setLineDash([]);nvCracks(x,y,R*k,6);
  for(let i=0;i<12;i++){const a=i*2.4,d=R*nvR(i)*0.9;nvRock(x+Math.cos(a)*d,y+Math.sin(a)*d-k*k*20*nvR(i+2),3+nvR(i+4)*4,now*4+i)}
  for(let i=0;i<7;i++){const p=(k*1.6+i/7)%1;nvRock(e.x+(x-e.x)*p,e.y+(y-e.y)*p-Math.sin(p*3.14)*70,5,p*12)}return}
 const t=z.t-A,g=Math.min(1,t*5),o=Math.max(0,Math.min(1,A+NV.lodo.dura-z.t));ctx.globalAlpha=o;
 const blob=(r,c)=>{ctx.fillStyle=c;ctx.beginPath();for(let i=0;i<=48;i++){const a=i*0.131,q=r*g*(1+Math.sin(a*5+now*1.6)*0.04+Math.sin(a*11-now)*0.025);ctx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}ctx.fill()};
 blob(R*1.07,'rgba(150,105,60,.55)');blob(R,'rgba(96,62,32,.9)');blob(R*0.72,'rgba(72,45,22,.85)');blob(R*0.34,'rgba(52,31,15,.8)');
 ctx.lineCap='round';for(let i=0;i<6;i++){const r=R*(0.22+i*0.13),a=now*(i%2?0.7:-0.9)+i*2;ctx.strokeStyle='rgba(190,140,85,.4)';ctx.lineWidth=5-i*0.5;ctx.beginPath();ctx.arc(x,y,r,a,a+1.5);ctx.stroke()}
 for(let i=0;i<16;i++){const p=(now*0.55+nvR(i))%1,a=i*2.4,d=R*0.88*nvR(i+6),bx=x+Math.cos(a)*d,by=y+Math.sin(a)*d,br=4+nvR(i+1)*8;
  if(p<0.75){nvDot(bx,by,br*p,'#8d613a');nvDot(bx-br*p*0.3,by-br*p*0.35,br*p*0.28,'rgba(255,225,180,.7)')}else nvRing(bx,by,br*(0.75+(p-0.75)*3),'rgba(215,170,115,'+(1-p)*4+')',2)}
 if(nvDist(x,y)<R)for(let i=0;i<3;i++){const p=(now*1.8+i/3)%1;nvRing(player.x,player.y+player.r*0.6,player.r*(0.8+p),'rgba(205,160,105,'+(1-p)+')',4*(1-p))}
 ctx.globalAlpha=1;
}
function nvUnder(){
 const now=performance.now()/1000;ctx.save();
 for(const e of enemies){if(!e.nv||!e.health.alive)continue;const s=e.nv;
  if(s.z)nvMud(e,s.z,now);
  if(e.t.nv!=='mina'||s.ph==='up')continue;
  for(const p of s.tr){const q=1-(s.an-p.a)/1.2;if(q>0){nvDot(p.x,p.y+5,14*q,'rgba(75,48,24,'+q*0.8+')',8*q);nvDot(p.x+Math.sin(p.a*40)*9,p.y,3*q,'#b88a55')}}
  if(s.ph==='warn'){const k=s.t/NV.mina.aviso,R=NV.mina.r;nvDot(e.x,e.y,R,'rgba(255,70,40,'+(0.12+k*0.3)+')');nvRing(e.x,e.y,R,'#ff6a45',3);nvRing(e.x,e.y,R*(1-k),'#ffd0a0',2);nvCracks(e.x,e.y,R*1.2*k,7);
   ctx.fillStyle='#fff';ctx.strokeStyle='#c22';ctx.lineWidth=4;ctx.font='900 30px system-ui';ctx.textAlign='center';const y=e.y-38-Math.abs(Math.sin(now*12))*8;ctx.strokeText('!',e.x,y);ctx.fillText('!',e.x,y)}
  const j=s.ph==='warn'?Math.sin(now*70)*3:0;
  nvDot(e.x+j,e.y+6,27,'#4a3019',15);nvDot(e.x+j,e.y+1,21,'#7a5230',13);nvDot(e.x+j,e.y-4,12,'#a2754a',8);
  for(let i=0;i<9;i++){const p=(now*2.4+nvR(i))%1,a=i*0.7;nvRock(e.x+Math.cos(a)*(10+p*24),e.y+Math.sin(a)*9-Math.sin(p*3.14)*20,4*(1-p)+1,i+p*8)}}
 for(const h of nvShrooms){const k=Math.min(1,h.t*2.5),g=(k<1?k*(1+Math.sin(k*3.14)*0.5):1)*Math.min(1,(NV.hongo.vida-h.t)*2),x=h.x,y=h.y,sw=Math.sin(now*2.5+x)*2,b=1+Math.sin(now*5+y)*0.07;
  const gr=ctx.createRadialGradient(x,y,2,x,y,34);gr.addColorStop(0,'rgba(160,255,60,.55)');gr.addColorStop(1,'rgba(160,255,60,0)');nvDot(x,y+4,34*g,gr,22*g);
  for(const[ox,z]of[[-13,0.55],[12,0.45],[0,1]]){const Z=z*g,cx=x+ox*g+sw*z,cy=y-10*Z+(ox?8:0);
   ctx.strokeStyle='#efe4c6';ctx.lineWidth=7*Z;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x+ox*g,y+(ox?9:4));ctx.lineTo(cx,cy);ctx.stroke();
   nvDot(cx,cy+2,14*Z,'#4d1f66',5*Z);ctx.fillStyle='#9a45c4';ctx.beginPath();ctx.ellipse(cx,cy+1,16*Z*b,13*Z*b,0,3.14,6.29);ctx.fill();
   for(const[a,c,r]of[[-8,-5,3],[2,-9,3.5],[9,-3,2.2]])nvDot(cx+a*Z,cy+c*Z,r*Z,'#d4ff7a')}
  for(let i=0;i<4;i++){const p=(now*0.6+i/4+nvR(x))%1;nvDot(x+Math.sin(p*7+i*2)*16,y-8-p*34,1.5+p*2.5,'rgba(190,250,90,'+(1-p)*g+')')}}
 nvDrawFx(false);ctx.restore();
}
function nvEyes(x,y,gap,col){const a=Math.atan2(player.y-y,player.x-x);for(const s of[-1,1]){nvDot(x+s*gap,y,4.5,col);nvDot(x+s*gap+Math.cos(a)*1.8,y+Math.sin(a)*1.8,2.2,'#140a04')}}
function nvHat(e){
 const s=e.nv,k=e.t.nv,x=e.x,y=e.y,r=e.r,t=s.an;ctx.save();ctx.lineCap='round';
 if(k==='lodo'){const cast=s.z&&s.z.t<NV.lodo.aviso;
  for(const d of[-1,1]){const hx=x+d*(r+10),hy=y+(cast?-22+Math.sin(t*25)*3:6+Math.sin(t*4+d)*3);ctx.strokeStyle='#6b4526';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(x+d*r*0.8,y+4);ctx.quadraticCurveTo(x+d*(r+14),y+8,hx,hy);ctx.stroke();nvRock(hx,hy,9,t*d);if(cast)nvRing(hx,hy,13+Math.sin(t*18)*3,'#ffcf80',2)}
  for(let i=0;i<4;i++){const a=t*(cast?5:1.8)+i*1.57;nvRock(x+Math.cos(a)*(r+17),y+Math.sin(a)*(r+17)*0.45-4,4.5,t*3+i)}
  nvRock(x-9,y-r*0.85,9,0.4,'#8a6238');nvRock(x+8,y-r*0.95,11,1.2,'#8a6238');nvEyes(x,y-r*0.45,7,'#ffcf5a');
  for(let i=0;i<3;i++){const p=(t*1.1+i/3)%1;nvDot(x+(i-1)*11,y+r*0.7+p*14,3.5*(1-p),'#6b4526')}}
 else if(k==='hongo'){const b=Math.sin(t*7)*0.06,cy=y-r*0.55;
  nvDot(x,cy+2,r*1.35,'#4d1f66',r*0.38);ctx.fillStyle='#9a45c4';ctx.beginPath();ctx.ellipse(x,cy,r*1.5*(1+b),r*1.05*(1-b),0,3.14,6.29);ctx.fill();
  for(const[a,c,q]of[[-13,-7,4],[1,-13,5],[14,-6,3.5]])nvDot(x+a,cy+c,q,'#d4ff7a');nvEyes(x,y-r*0.2,6,'#eaffb0');
  for(let i=0;i<7;i++){const p=(t*0.8+i/7)%1;nvDot(x+Math.sin(i*2.3+t*2)*(r+p*14),y+r-p*46,2+p*4,'rgba(170,235,70,'+(1-p)*0.8+')')}}
 else{const sw=s.a+(s.t<0.2?-2.2*Math.min(1,s.t/0.15):Math.min(1.4,(s.t-0.2)*15)-0.2);
  const gr=ctx.createRadialGradient(x,y,4,x,y,110);gr.addColorStop(0,'rgba(255,245,170,.4)');gr.addColorStop(1,'rgba(255,245,170,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(x,y-r*0.7);ctx.arc(x,y,110,s.a-0.4,s.a+0.4);ctx.fill();
  nvEyes(x,y-r*0.2,6,'#fff');ctx.fillStyle='#f2b722';ctx.beginPath();ctx.ellipse(x,y-r*0.55,r*1.02,r*0.75,0,3.14,6.29);ctx.fill();nvDot(x,y-r*0.55,r*1.2,'#c98f10',3.5);nvDot(x,y-r*0.95,5.5,'#fffbd0');nvDot(x,y-r*0.95,11+Math.sin(t*9)*2,'rgba(255,250,190,.35)');
  if(s.t>0.18&&s.t<0.45){ctx.strokeStyle='rgba(255,240,200,'+(0.45-s.t)*3+')';ctx.lineWidth=16;ctx.beginPath();ctx.arc(x,y,r+24,sw-1.9,sw);ctx.stroke()}
  ctx.translate(x,y);ctx.rotate(sw);ctx.strokeStyle='#8a5a2b';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(r+28,0);ctx.stroke();
  ctx.fillStyle='#d6deec';ctx.beginPath();ctx.moveTo(r+9,-21);ctx.quadraticCurveTo(r+42,0,r+9,21);ctx.quadraticCurveTo(r+29,0,r+9,-21);ctx.fill()}
 ctx.restore();
}
function nvOver(){
 ctx.save();nvDrawFx(true);
 if(player.psn&&player.psn.n>0){const t=performance.now()/1000,x=player.x,y=player.y,r=player.r;
  nvRing(x,y,r+7+Math.sin(t*9)*2,'rgba(150,240,60,.85)',3);nvDot(x,y,r+4,'rgba(140,230,50,'+(0.18+Math.sin(t*9)*0.1)+')');
  for(let i=0;i<9;i++){const p=(t*0.9+i/9)%1,bx=x+Math.sin(i*2.6+t*2)*(r+6),by=y+r-p*52;nvDot(bx,by,1.5+p*3.5,'rgba(175,245,75,'+(1-p)+')');nvRing(bx,by,2+p*4,'rgba(90,40,120,'+(1-p)+')',1)}}
 ctx.restore();
}
{
 const base={ranged:false,dmg:0,speed:0,score:40};
 const add=(k,n,o,d,a)=>{ENEMIES['nv_'+k]=Object.assign({},base,o,{nv:k});TS_EN.push([n,'nv_'+k]);DNAMES['nv_'+k]=n;BES.push({k:'nv_'+k,n,tab:0,from:'Enemigo',d,a})};
 add('lodo','Moldeador',{r:23,hp:90,color:'#9a6b3f'},'Convierte el suelo en lodo.',[['Lodazal','Un área grande que te frena un 25%.']]);
 add('hongo','Micelio',{r:17,hp:70,color:'#7fae3a'},'Siembra hongos tóxicos al caminar.',[['Esporas','Envenenan: 10 de daño en 5 s.']]);
 add('mina','Minero',{r:17,hp:80,color:'#c98a2e'},'Viaja bajo tierra. Solo se le puede dar cuando sale.',[['Picotazo','Sale, pega una vez y vuelve a enterrarse.']]);
 // speed es 0 para la IA común; la velocidad propia se guarda aquí
 const vel={lodo:80,hongo:75,mina:150};
 const init=initEnemy;initEnemy=e=>{const r=init(e)||e;if(e.t.nv){e.t=Object.assign({},e.t,{speed:vel[e.t.nv],dmg:0});e.nv={t:0,an:0,w:0,a:0,ph:'under',tr:[]};if(e.t.nv==='mina')e.pz=true}return r};
 const upd=updateEnemy;updateEnemy=(e,dt)=>{if(!e.nv)return upd(e,dt);
  const t=e.t,x=e.x,y=e.y;e.t=Object.assign({},t,{speed:0});e.atk=9;upd(e,dt);e.t=t;e.atk=9;
  if(e.health.alive&&!(e.stun>0)){e.x=x;e.y=y;nvAI(e,dt)}};
 const tick=updateSpider;updateSpider=dt=>{tick(dt);
  for(const e of enemies){const z=e.nv&&e.health.alive&&e.nv.z;if(z&&z.t>NV.lodo.aviso&&nvDist(z.x,z.y)<NV.lodo.r)SPW.slow=Math.min(SPW.slow,NV.lodo.slow)}
  nvShrooms=nvShrooms.filter(h=>{h.t+=dt;if(player.health.alive&&h.t>0.6&&nvDist(h.x,h.y)<14+player.r){player.psn={n:5,t:0.4};nvAdd('puff',h.x,h.y,0.8);return false}return h.t<NV.hongo.vida});
  nvFx=nvFx.filter(f=>(f.t+=dt)<f.max);
  const p=player.psn; // veneno: 5 golpes de 2, no se acumula
  if(p&&p.n>0&&(p.t-=dt)<=0){p.t=1;p.n--;hurtPlayer(NV.hongo.total/5/DMG_MUL)}};
 XH.rst.push(()=>{nvShrooms=[];nvFx=[]});XH.und.push(nvUnder);XH.ovr.push(nvOver);
 const draw=orb;orb=(e,...q)=>{if(e&&e.nv){if(e.t.nv==='mina'&&e.nv.ph!=='up')return;draw(e,...q);nvHat(e);return}return draw(e,...q)};
 const wk=waveKinds;waveKinds=n=>{const q=wk(n),left={nv_lodo:n>=5?2:0,nv_hongo:n>=4?2:0,nv_mina:n>=6?3:0};
  if(Array.isArray(q))q.forEach((k,i)=>{if(k!=='grunt'||Math.random()>0.3)return;const c=Object.keys(left).filter(j=>left[j]>0);if(c.length){const j=c[Math.floor(Math.random()*c.length)];q[i]=j;left[j]--}});return q};
}
