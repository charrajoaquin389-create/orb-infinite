// ---- LIN (charId 'lin') · Cadena de las Cuatro Formas ----
// Mantener clic encadena: 1 Puño del dragón · 2 Golpe circular · 3 Codo ascendente · 4 Impacto del sello. La ulti está más abajo.
// Todos los números aquí. dur = segundos que dura el golpe · hit = momento en que pega · step = píxeles que avanza
const LN={reset:0.6,seq:[
 {name:'Puño del dragón', dur:0.26,hit:0.09,step:34,dmg:12,reach:62,half:0.45,push:260},
 {name:'Golpe circular',  dur:0.42,hit:0.08,end:0.32,step:22,dmg:10,reach:66,push:200},
 {name:'Codo ascendente', dur:0.36,hit:0.13,step:18,dmg:28,reach:40,half:0.8},
 {name:'Impacto del sello',dur:0.62,hit:0.26,step:40,dmg:24,reach:175,half:0.85,push:620,wave:0.2}]};
const lnInit=()=>({k:0,st:null,idle:0,air:[],fx:[],ult:{charge:0},u:null});
const lnOk=e=>xhAlive(e)&&!e.pz;
const lnDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
function lnHurt(e,d,col){if(xhHit(e,d,col)>0){stats.hits++;burst(e.x,e.y,col,4);
 const U=player.ext.ult,u=CHARS.lin.ult;U.charge=Math.min(u.max,U.charge+u.perHit)}}
// enemigos dentro de un cono delante del jugador (reach se mide desde el borde del cuerpo)
function lnCone(a,reach,half){return enemies.filter(e=>{if(!lnOk(e))return false;const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy);
 return d-e.r-player.r<=reach&&(d<e.r+player.r+6||Math.abs(lnDiff(Math.atan2(dy,dx),a))<=half+Math.asin(Math.min(1,e.r/(d||1))))})}
// avance del cuerpo: en pasos cortos, respeta paredes y se frena antes de chocar un enemigo
function lnStep(a,d){
 const n=Math.ceil(Math.abs(d)/6)||1;
 for(let i=0;i<n;i++){
  const x=player.x+Math.cos(a)*d/n,y=player.y+Math.sin(a)*d/n;
  if(d>0&&enemies.some(e=>lnOk(e)&&Math.hypot(e.x-x,e.y-y)<e.r+player.r+4))return;
  player.x=clamp(x,player.r,WW-player.r);player.y=clamp(y,player.r,WH-player.r);pushOut(player);
 }
}
function lnStart(z){
 z.st={k:z.k,t:0,a:player.ang,side:z.k===1?1:-1,done:false,hit:new Set(),moved:0};
 z.k=(z.k+1)%LN.seq.length;stats.shots++;
 sfxHiss('bandpass',[2600,1400,900,500][z.st.k],[900,2600,2400,1800][z.st.k],0.12,0.08,1);
}
function lnImpact(z,s){
 const S=LN.seq[s.k],c=Math.cos(s.a),n=Math.sin(s.a);
 if(s.k===0){ // un solo objetivo: el más cercano
  const e=lnCone(s.a,S.reach,S.half).sort((p,q)=>Math.hypot(p.x-player.x,p.y-player.y)-Math.hypot(q.x-player.x,q.y-player.y))[0];
  if(!e)return;lnHurt(e,S.dmg,'#fff1c9');xhPush(e,c*S.push,n*S.push,0.12);z.fx.push({x:e.x,y:e.y,a:s.a,t:0});hitStop=Math.max(hitStop,0.025);
 }else if(s.k===2){
  const L=CHARS.sanji.kick.lift;
  for(const e of lnCone(s.a,S.reach,S.half)){lnHurt(e,S.dmg,'#ffd27a');
   if(!e.t.boss&&!e.bo&&e.r<=L.maxR&&xhAlive(e)){e.sjAir=L.dur;z.air.push(e)}}
  shake=Math.max(shake,6);hitStop=Math.max(hitStop,0.05);sfxTone(180,60,0.14,0.13,'square');
 }else if(s.k===3){
  shake=Math.max(shake,11);hitStop=Math.max(hitStop,0.05);sfxTone(130,40,0.35,0.2,'sine');
 }
}
function lnUpdate(dt){
 const z=player&&player.ext;if(charId!=='lin'||!z||!player.health.alive)return;
 // levantados por el codo (usa la misma altura que la patada de Sanji)
 for(let i=z.air.length-1;i>=0;i--){const e=z.air[i];e.sjAir-=dt;if(e.sjAir<=0||!e.health.alive){e.sjAir=0;z.air.splice(i,1)}}
 for(const f of z.fx)f.t+=dt;z.fx=z.fx.filter(f=>f.t<0.18);
 if(z.u){luUpdate(z,dt);return} // durante la ulti no hay ataque normal
 if(z.ult.charge>=CHARS.lin.ult.max&&!over&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight)){luCast(z);return}
 if(!z.st){
  if(mouse.down&&!over){lnStart(z);z.idle=0}else if((z.idle+=dt)>LN.reset)z.k=0;
  return;
 }
 const s=z.st,S=LN.seq[s.k];s.t+=dt*upAtkSpeed();
 // cada golpe se desplaza distinto
 const p=Math.min(1,s.t/(s.k===1?S.end:S.hit+0.04));
 if(s.k===3){ // toma impulso hacia atrás y después entra
  const q=s.t/S.hit,pos=q<0.7?-16*Math.min(1,q/0.7):-16+(S.step+16)*Math.min(1,(q-0.7)/0.3);
  lnStep(s.a,pos-s.moved);s.moved=pos;
 }else{
  const pos=S.step*easeOut(p),dir=s.k===1?s.a+0.9*(1-p):s.a; // el giro entra en curva
  lnStep(dir,pos-s.moved);s.moved=pos;
 }
 if(!s.done&&s.t>=S.hit){s.done=true;lnImpact(z,s)}
 if(s.k===1&&s.t>=S.hit){ // barrido: pega según pasa la pierna, no todo a la vez
  const swept=Math.min(1,(s.t-S.hit)/(S.end-S.hit))*6.283;
  for(const e of enemies){
   if(!lnOk(e)||s.hit.has(e))continue;const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy)||1;
   if(d-e.r-player.r>S.reach)continue;
   if(((Math.atan2(dy,dx)-(s.a-2)+12.566)%6.283)>swept)continue;
   s.hit.add(e);lnHurt(e,S.dmg,'#ff9d7a');xhPush(e,dx/d*S.push,dy/d*S.push,0.12);
  }
 }
 if(s.k===3&&s.done){ // onda en abanico que avanza
  const r=S.reach*Math.min(1,(s.t-S.hit)/S.wave);
  for(const e of lnCone(s.a,r,S.half)){if(s.hit.has(e))continue;s.hit.add(e);
   lnHurt(e,S.dmg,'#ff6b4a');const d=Math.hypot(e.x-player.x,e.y-player.y)||1;xhPush(e,(e.x-player.x)/d*S.push,(e.y-player.y)/d*S.push,0.18);xhStun(e,0.35)}
 }
 if(s.t>=S.dur)z.st=null;
}
// ---- ULTI: DANZA DEL DRAGÓN DORADO ----
// Lin se planta y abre los brazos → sube la tinta → nace el dragón → vuela en espiral hasta el cursor → vuelve → sello final.
const LU={pose:0.6,form:0.55,fly:2.3,back:0.55,boom:0.65,      // duración de cada fase (s)
 minD:280,maxD:640,turns:3,spiral:190,                           // recorrido
 bodyR:80,dmg:85,bossDmg:30,bossEvery:0.25,                      // golpes del dragón (cabeza y cuerpo)
 len:100,                                                        // largo del cuerpo (puntos de 8 px)
 pullR:170,pull:230,                                             // arrastre (px/s), solo enemigos normales
 boomR:250,boomDmg:80,invul:true};                               // invul: no recibe daño mientras dura
const LU_ORDER=['pose','form','fly','back','boom'];
const luClamp=v=>Math.max(0,Math.min(1,v));
function luCast(z){
 const dx=xhMx()-player.x,dy=xhMy()-player.y,a=Math.atan2(dy,dx),d=Math.max(LU.minD,Math.min(LU.maxD,Math.hypot(dx,dy)));
 z.st=null;z.k=0;z.ult.charge=0;
 z.u={ph:'pose',t:0,a,x:player.x,y:player.y,tx:clamp(player.x+Math.cos(a)*d,0,WW),ty:clamp(player.y+Math.sin(a)*d,0,WH),cd:new Map(),cx:player.x,cy:player.y,tr:luCoil(player.x,player.y,a)};
 sfxUlt();
}
// posición de la cabeza a lo largo de la espiral (k de 0 a 1): empieza en Lin y termina en el cursor
function luPath(U,k){
 const e=smooth(luClamp(k)),r=LU.spiral*Math.sin(Math.PI*e),g=U.a+Math.PI+e*LU.turns*6.283;
 return[U.x+(U.tx-U.x)*e+(Math.cos(g)-Math.cos(U.a+Math.PI)*(1-e))*r,U.y+(U.ty-U.y)*e+(Math.sin(g)-Math.sin(U.a+Math.PI)*(1-e))*r];
}
function luHit(U,e,d){if(xhHit(e,d,'#ffd27a')>0){stats.hits++;burst(e.x,e.y,'#fff1c9',5);burst(e.x,e.y,'#1c2b33',4)}} // la ulti no se recarga sola
function luStrike(U,dt,drag){
 for(const [e,t] of U.cd)U.cd.set(e,t-dt);
 for(const e of enemies){
  if(!lnOk(e))continue;const dx=U.cx-e.x,dy=U.cy-e.y,d=Math.hypot(dx,dy)||1,boss=!!e.t.boss;
  if(drag&&!boss&&!e.t.still&&d<LU.pullR){const m=Math.min(d,LU.pull*dt);e.x=clamp(e.x+dx/d*m,e.r,WW-e.r);e.y=clamp(e.y+dy/d*m,e.r,WH-e.r);pushOut(e)}
  let touch=d<=LU.bodyR+e.r; // también pega el cuerpo
  for(let i=8;!touch&&i<U.tr.length;i+=5)touch=Math.hypot(e.x-U.tr[i][0],e.y-U.tr[i][1])<=30+e.r;
  if(!touch)continue;
  if(boss){if((U.cd.get(e)||0)<=0){U.cd.set(e,LU.bossEvery);luHit(U,e,LU.bossDmg)}} // jefes: todos los golpes posibles
  else if(!U.cd.has(e)){U.cd.set(e,99);luHit(U,e,LU.dmg)}                            // normales: un golpe fuerte
 }
}
function luUpdate(z,dt){
 const U=z.u;player.x=U.x;player.y=U.y;player.vx=0;player.vy=0; // plantado
 U.t+=dt;
 if(U.ph==='fly'){
  // en pasos cortos para que no se saltee enemigos con pocos FPS
  const n=Math.ceil(dt/0.012);
  for(let i=1;i<=n;i++){[U.cx,U.cy]=luPath(U,(U.t-dt+dt*i/n)/LU.fly);luPush(U);luStrike(U,dt/n,true)}
  shake=Math.max(shake,3);
 }else if(U.ph==='back'){
  const n=Math.ceil(dt/0.012);
  for(let i=1;i<=n;i++){const k=smooth(luClamp((U.t-dt+dt*i/n)/LU.back));U.cx=U.tx+(U.x-U.tx)*k;U.cy=U.ty+(U.y-U.ty)*k;luPush(U);luStrike(U,dt/n,false)}
 }
 if(U.t<LU[U.ph])return;
 const next=LU_ORDER[LU_ORDER.indexOf(U.ph)+1];
 if(!next){z.u=null;return}
 U.ph=next;U.t=0;
 if(next==='fly'){sfxHiss('bandpass',400,3000,0.7,0.2,1);sfxTone(520,1040,0.5,0.12,'triangle')}
 if(next==='boom'){
  for(const e of enemies){if(lnOk(e)&&Math.hypot(e.x-U.x,e.y-U.y)<=LU.boomR+e.r){luHit(U,e,LU.boomDmg);xhPush(e,(e.x-U.x)*3,(e.y-U.y)*3,0.2)}}
  shake=Math.max(shake,22);hitStop=Math.max(hitStop,0.1);burst(U.x,U.y,'#d8432f',30);burst(U.x,U.y,'#fff1c9',30);
  sfxTone(110,30,0.7,0.26,'sine');sfxHiss('lowpass',2200,150,0.6,0.25,1);
 }
}
// ---- Dibujo de la ulti ----
// Dragón dorado: la cabeza va en (U.cx,U.cy) y el cuerpo sigue su rastro (U.tr, un punto cada 8 px)
function luCoil(x,y,a){return Array.from({length:LU.len},(_,i)=>{const r=135*Math.sin(Math.min(1,i/45)*1.571),g=a+Math.PI-i*0.095;return[x+Math.cos(g)*r,y+Math.sin(g)*r]})}
function luPush(U){
 const[hx,hy]=U.tr[0],d=Math.hypot(U.cx-hx,U.cy-hy);
 for(let i=1;i<=Math.floor(d/8);i++)U.tr.unshift([hx+(U.cx-hx)*i*8/d,hy+(U.cy-hy)*i*8/d]);
 if(U.tr.length>LU.len)U.tr.length=LU.len;
}
function luPoly(pts,w,col){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()}
function luShape(col,pts){ctx.fillStyle=col;ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.fill()}
// pts[0] es el cuello; las dos garras y las crestas se orientan según el cuerpo
function luBody(pts,now){
 const N=pts.length;if(N<4)return;
 ctx.lineCap='round';ctx.lineJoin='round';
 luPoly(pts,62,'rgba(255,196,64,.16)'); // resplandor (una sola pasada, barato en celular)
 const wid=i=>42*Math.pow(1-i/LU.len,0.55)+5;
 const frame=i=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(N-1,i+1)],g=Math.atan2(a[1]-b[1],a[0]-b[0]);return[pts[i][0],pts[i][1],g]};
 const leg=(i,m)=>{const[x,y,g]=frame(i),w=wid(i),sw=Math.sin(now*9+i+m)*0.35;ctx.save();ctx.translate(x,y);ctx.rotate(g);ctx.scale(1,m);
  luPoly([[0,w*0.3],[-14+sw*18,w*0.5+20],[10+sw*22,w*0.5+30]],13,'#3a2208');luPoly([[0,w*0.3],[-14+sw*18,w*0.5+20],[10+sw*22,w*0.5+30]],8,'#f2b632');
  for(const c of[-0.7,0,0.7]){const px=10+sw*22,py=w*0.5+30;luPoly([[px,py],[px+Math.cos(c+0.5)*13,py+Math.sin(c+0.5)*13]],3.5,'#fff3c4')}ctx.restore()};
 for(const i of[13,54])if(i<N-2){leg(i,1);leg(i,-1)}
 // crestas de fuego sobre el lomo
 for(let i=N-3;i>2;i-=4){const[x,y,g]=frame(i),w=wid(i),f=Math.sin(now*12-i*0.5)*4;ctx.save();ctx.translate(x,y);ctx.rotate(g);
  luShape('#e8622c',[[9,w*0.35],[-18-f,w*0.5+15+f],[-7,w*0.3]]);luShape('#e8622c',[[9,-w*0.35],[-18+f,-w*0.5-15+f],[-7,-w*0.3]]);ctx.restore()}
 // cuerpo de cola a cabeza, con escamas
 for(let i=N-2;i>=0;i--){const w=wid(i);luPoly([pts[i+1],pts[i]],w+6,'#3a2208');luPoly([pts[i+1],pts[i]],w,i%6<3?'#f2b632':'#eaa826');
  if(i%3===0&&w>12){const[x,y,g]=frame(i);ctx.strokeStyle='#a8660f';ctx.lineWidth=2;
   for(const o of[-0.24,0.24]){ctx.beginPath();ctx.arc(x,y+0,w*0.24,g+Math.PI-1.1+o*4,g+Math.PI+1.1+o*4);ctx.stroke()}}}
 luPoly(pts.slice(0,Math.floor(N*0.8)),7,'#ffe9a3'); // vientre/brillo central
 const[tx,ty,tg]=frame(N-2);ctx.save();ctx.translate(tx,ty);ctx.rotate(tg); // penacho de la cola
 for(const a of[-0.6,0,0.6]){const f=Math.sin(now*10+a*5)*7;luShape(a?'#e8622c':'#ffd766',[[6,-5],[-34+Math.abs(a)*8,a*30+f],[6,5]])}ctx.restore();
}
function luHead(x,y,ang,s,open){
 const now=performance.now()/1000;ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.scale(s,s);ctx.lineCap='round';ctx.lineJoin='round';
 for(const m of[-1,1]){ctx.save();ctx.scale(1,m);
  for(let i=0;i<4;i++){const f=Math.sin(now*11+i*1.7+m)*5;luShape(i%2?'#ffd766':'#e8622c',[[4-i*7,14],[-42-i*8,26+i*7+f],[-12-i*6,6]])} // melena
  luPoly([[-6,15],[-34,34],[-64,36]],8,'#3a2208');luPoly([[-6,15],[-34,34],[-64,36]],4.5,'#fff3c4');luPoly([[-34,34],[-42,52]],4,'#fff3c4'); // asta
  const w=Math.sin(now*7+m)*9;ctx.strokeStyle='#ffe9a3';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(48,9);ctx.bezierCurveTo(62,44+w,10,48-w,-34,66+w);ctx.stroke(); // bigote
  ctx.restore()}
 const jaw=4+7*open;
 for(const m of[-1,1]){ctx.save();ctx.scale(1,m); // mandíbulas
  ctx.fillStyle='#f2b632';ctx.strokeStyle='#3a2208';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-14,0);ctx.lineTo(-8,21);ctx.quadraticCurveTo(14,24,28,13);ctx.quadraticCurveTo(46,jaw+9,62,jaw+4);ctx.lineTo(58,jaw-3);ctx.lineTo(22,2);ctx.closePath();ctx.fill();ctx.stroke();
  for(const px of[34,45,55])luShape('#fffdf0',[[px,jaw-1],[px+4,jaw-8],[px+7,jaw-1]]);
  ctx.fillStyle='#fffdf0';ctx.beginPath();ctx.ellipse(16,13,8,6,0.3,0,7);ctx.fill();ctx.fillStyle='#b3241a';ctx.beginPath();ctx.arc(19,13,3.5,0,7);ctx.fill();
  luPoly([[5,6],[18,4],[29,9]],4,'#a8660f'); // ceja
  ctx.fillStyle='#3a2208';ctx.beginPath();ctx.arc(55,jaw+1,2.5,0,7);ctx.fill();ctx.restore()}
 luShape('#eaa826',[[-12,-8],[26,-7],[52,0],[26,7],[-12,8]]);luPoly([[-8,0],[44,0]],4,'#ffe9a3');
 ctx.restore();
}
function luDragon(U,s,alpha,n){
 const now=performance.now()/1000,pts=U.tr.slice(0,n);if(pts.length<4)return;
 const g=Math.atan2(U.cy-pts[3][1],U.cx-pts[3][0]);
 ctx.save();ctx.globalAlpha=alpha;luBody(pts,now);luHead(U.cx,U.cy,g,s,0.5+0.5*Math.sin(now*8));ctx.restore();
}
function luDraw(z){
 const U=z.u,R=player.r,now=performance.now()/1000,tot=LU_ORDER.indexOf(U.ph);
 ctx.save();ctx.lineCap='round';
 // la arena se oscurece como papel manchado
 const dark=U.ph==='pose'?luClamp(U.t/LU.pose):U.ph==='boom'?1-luClamp(U.t/LU.boom):1;
 ctx.fillStyle='rgba(12,20,28,'+0.38*dark+')';ctx.fillRect(player.x-W*1.5,player.y-H*1.5,W*3,H*3);
 if(tot<4){
  // charco de tinta, pinceladas que suben y brazos extendidos
  const grow=U.ph==='pose'?easeOut(luClamp(U.t/LU.pose)):1;
  ctx.fillStyle='rgba(28,43,51,.6)';ctx.beginPath();ctx.ellipse(U.x,U.y+8,70*grow,42*grow,0,0,7);ctx.fill();
  for(let i=0;i<22;i++){const p=(now*0.9+i*0.618)%1,x=U.x+Math.cos(i*2.4)*(24+i%5*12),y=U.y+Math.sin(i*2.4)*(16+i%4*8)-p*70;
   lnLine(x,y,x,y-6-14*(1-p),5*(1-p)*grow,i%3?'rgba(28,43,51,.9)':'rgba(255,210,122,.9)')}
  const side=U.a+1.571;
  for(const m of[-1,1]){const ex=U.x+Math.cos(side)*m*(R+26*grow),ey=U.y+Math.sin(side)*m*(R+26*grow);
   lnLine(U.x+Math.cos(side)*m*R*0.7,U.y+Math.sin(side)*m*R*0.7,ex,ey,11,'#2f6f6a');lnFist(ex,ey,8)}
 }
 if(U.ph==='form'){const k=luClamp(U.t/LU.form); // el dragón se enrosca alrededor de Lin
  luDragon(U,0.5+0.8*easeOut(k),Math.min(1,k*2),Math.floor(LU.len*easeOut(k)))}
 if(U.ph==='fly'||U.ph==='back')luDragon(U,1.3,1,U.tr.length);
 if(U.ph==='boom'){const k=luClamp(U.t/LU.boom),e=easeOut(luClamp(k*2.2)),fade=1-luClamp((k-0.45)/0.55),r=LU.boomR*e;
  ctx.globalAlpha=fade;
  ctx.save();ctx.translate(U.x,U.y); // sello gigante estampado en el piso
  const h=LU.boomR*0.62*(1.5-0.5*e);ctx.fillStyle='rgba(216,67,47,.5)';ctx.fillRect(-h,-h,h*2,h*2);
  ctx.strokeStyle='#fff1c9';ctx.lineWidth=8;ctx.strokeRect(-h*0.85,-h*0.85,h*1.7,h*1.7);
  for(const y of[-0.45,0,0.45])lnLine(-h*0.5,h*y,h*0.5,h*y,11,'#fff1c9');lnLine(0,-h*0.62,0,h*0.62,11,'#fff1c9');
  ctx.restore();
  for(let i=0;i<24;i++){const g=i*0.2618,d=r*(i%2?1:0.82);
   lnLine(U.x+Math.cos(g)*d*0.55,U.y+Math.sin(g)*d*0.55,U.x+Math.cos(g)*d,U.y+Math.sin(g)*d,(i%2?16:8)*(1-k*0.6),i%3?'#1c2b33':'#ffd27a')}
  ctx.strokeStyle='#fff1c9';ctx.lineWidth=14*(1-k)+2;ctx.beginPath();ctx.arc(U.x,U.y,r,0,7);ctx.stroke();
  ctx.globalAlpha=1;const left=Math.floor(U.tr.length*(1-k*3));if(left>3)luDragon(U,1.3*(1-k*2),1,left);ctx.globalAlpha=fade;
  for(let i=0;i<18;i++){const g=i*2.4,d=r*(0.5+(i%5)*0.14); // chispas doradas que quedan flotando
   const x=U.x+Math.cos(g)*d,y=U.y+Math.sin(g)*d+k*26;lnLine(x-7,y-3,x+7,y+3,5,'#ffd766');lnLine(x+4,y+2,x+9,y+4,4,'#e8622c')}
 }
 ctx.restore();
}
// ---- Dibujo ----
function lnLine(x0,y0,x1,y1,w,col){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke()}
function lnFist(x,y,r){ctx.fillStyle='#f3c9a0';ctx.strokeStyle='#2b1d1a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.stroke()}
function lnSeal(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='#d8432f';ctx.fillRect(-10,-10,20,20);
 ctx.strokeStyle='#fff1c9';ctx.lineWidth=2;ctx.strokeRect(-7,-7,14,14);lnLine(-4,-2,4,-2,2,'#fff1c9');lnLine(0,-5,0,5,2,'#fff1c9');lnLine(-4,4,4,4,2,'#fff1c9');ctx.restore()}
function lnDraw(){
 const z=player&&player.ext;if(charId!=='lin'||!z||!player.health.alive)return;
 if(z.u){luDraw(z);return}
 const R=player.r;ctx.save();ctx.lineCap='round';
 for(const f of z.fx){const k=f.t/0.18;ctx.globalAlpha=1-k; // chispa del puño
  for(const d of[-0.9,0,0.9])lnLine(f.x+Math.cos(f.a+d)*8,f.y+Math.sin(f.a+d)*8,f.x+Math.cos(f.a+d)*(16+22*k),f.y+Math.sin(f.a+d)*(16+22*k),4,'#fff1c9')}
 ctx.globalAlpha=1;ctx.translate(player.x,player.y);
 const s=z.st;
 if(!s){ctx.rotate(player.ang);lnFist(R*0.75,-R*0.75,7);lnFist(R*0.75,R*0.75,7);ctx.restore();return}
 const S=LN.seq[s.k],out=easeOut(Math.min(1,s.t/S.hit)),back=Math.max(0,(s.t-S.hit)/(S.dur-S.hit));
 ctx.rotate(s.a);
 if(s.k===0){ // brazo recto y líneas de velocidad
  const x=R*0.6+S.reach*0.85*out*(1-back*back);
  for(const y of[-9,0,9])lnLine(x*0.15,y,x-12,y*0.4,y?2:4,'rgba(255,241,201,'+(0.8*(1-back))+')');
  lnLine(R*0.6,5,x,0,8,'#2f6f6a');lnFist(x,0,9);lnFist(R*0.4,-R*0.8,7);
 }else if(s.k===1){ // la pierna gira y deja un trazo que se afina
  const a=-2+Math.max(0,Math.min(1,(s.t-S.hit)/(S.end-S.hit)))*6.283,L=R+S.reach*0.8,fade=s.t>S.end?1-(s.t-S.end)/(S.dur-S.end):1;
  if(s.t>=S.hit)for(let i=0;i<12;i++){const a1=a-i*0.16,a0=a1-0.18;if(a0<-2)break;
   ctx.strokeStyle='rgba(255,157,122,'+(0.85*(1-i/12)*fade)+')';ctx.lineWidth=14*(1-i/13);ctx.beginPath();ctx.arc(0,0,L-6,a0,a1);ctx.stroke()}
  lnLine(Math.cos(a)*R*0.5,Math.sin(a)*R*0.5,Math.cos(a)*L,Math.sin(a)*L,10,'#2f6f6a');lnFist(Math.cos(a)*L,Math.sin(a)*L,8);
  lnFist(Math.cos(a+2.4)*R*1.1,Math.sin(a+2.4)*R*1.1,7);
 }else if(s.k===2){ // codo doblado que sube, con tajo vertical
  const ex=R*0.5+S.reach*0.75*out,ey=14-22*out;
  lnLine(R*0.2,R*0.7,ex,ey,11,'#2f6f6a');lnLine(ex,ey,R*0.4,-R*0.35,9,'#2f6f6a');lnFist(R*0.4,-R*0.35,7);lnFist(ex,ey,7);
  if(s.done){ctx.globalAlpha=1-back;
   for(let i=0;i<3;i++){const x=ex+4+i*9;ctx.strokeStyle=i?'#ffd27a':'#fff';ctx.lineWidth=6-i*1.5;ctx.beginPath();ctx.moveTo(x,24);ctx.quadraticCurveTo(x+20,0,x,-30-back*22);ctx.stroke()}}
 }else{ // carga, sello en el brazo y onda en abanico
  const load=Math.min(1,s.t/(S.hit*0.7)),x=s.t<S.hit*0.7?R*0.9-R*load:R*0.6+44*Math.min(1,(s.t-S.hit*0.7)/(S.hit*0.3));
  lnLine(R*0.2,6,x,0,11,'#2f6f6a');lnFist(x,0,10);lnFist(R*0.4,-R*0.85,7);
  for(let i=0;i<3;i++){const u=load*3-i;if(u>0)lnSeal(x-i*17,0,Math.min(1,u)*(1-back*0.6)*(1-i*0.18))}
  if(s.done){const w=Math.min(1,(s.t-S.hit)/S.wave),r=R+S.reach*w;ctx.globalAlpha=Math.max(0,1-back);
   for(let i=0;i<7;i++){const a=-S.half+i*S.half/3,d=r-(i%2)*14;
    ctx.strokeStyle=i%2?'#fff1c9':'#d8432f';ctx.lineWidth=i%2?5:11;ctx.beginPath();ctx.arc(0,0,d,a-0.11,a+0.11);ctx.stroke();
    lnLine(Math.cos(a)*(d-34),Math.sin(a)*(d-34),Math.cos(a)*(d-10),Math.sin(a)*(d-10),3,'rgba(255,241,201,.6)')}}
 }
 ctx.restore();
}
function linOrb(e,alpha){ // bata verde jade, faja bermellón y cinta marfil en la cabeza
 const r=e.r,z=player&&player.ext,s=z&&z.st;ctx.save();ctx.globalAlpha=alpha==null?1:alpha;ctx.translate(e.x,e.y);
 let rot=player.ang||0,k=1;
 if(s){const S=LN.seq[s.k];rot=s.a;
  if(s.k===0)rot+=0.25*Math.sin(Math.PI*s.t/S.dur);
  else if(s.k===1)rot+=easeOut(Math.min(1,s.t/S.end))*6.283; // giro completo
  else if(s.k===2)k=1+0.22*Math.sin(Math.PI*s.t/S.dur); // saltito
  else rot+=s.t<S.hit*0.7?-0.6*s.t/(S.hit*0.7):0;
 }
 ctx.rotate(rot);ctx.scale(k,k);
 const g=ctx.createRadialGradient(-r*0.3,-r*0.3,r*0.1,0,0,r);g.addColorStop(0,'#5fae9f');g.addColorStop(1,'#1f4f4b');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
 ctx.lineCap='round';lnLine(-r*0.7,-r*0.65,r*0.55,r*0.7,r*0.24,'#d8432f');
 ctx.strokeStyle='#fff1c9';ctx.lineWidth=r*0.18;ctx.beginPath();ctx.arc(0,0,r*0.62,-1,1);ctx.stroke();
 lnLine(-r*0.95,-r*0.1,-r*1.5,-r*0.4,4,'#fff1c9');lnLine(-r*0.95,r*0.1,-r*1.45,r*0.35,3,'#fff1c9');
 ctx.restore();
}
function lnHud(){ // 4 marcas: en qué golpe de la cadena vas
 const z=player&&player.ext;if(charId!=='lin'||!z)return;const cur=z.st?z.st.k:-1;ctx.save();
 for(let i=0;i<4;i++){const x=W/2-66+i*34,y=H-40;ctx.fillStyle=i===cur?'#d8432f':i<cur?'#fff1c9':'rgba(10,12,18,.8)';ctx.fillRect(x,y,30,9);ctx.strokeStyle='#fff1c9';ctx.lineWidth=1;ctx.strokeRect(x,y,30,9)}
 ctx.restore();
 const u=CHARS.lin.ult,U=z.u;
 if(!U){drawChargeBar(u,z.ult.charge);return}
 const past=LU_ORDER.slice(0,LU_ORDER.indexOf(U.ph)).reduce((a,k)=>a+LU[k],U.t),all=LU_ORDER.reduce((a,k)=>a+LU[k],0);
 drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>{ctx.fillStyle='#1c2b33';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=u.theme.fill;ctx.fillRect(bx,by,bw*luClamp(1-past/all),bh)},'¡DRAGÓN!','#fff');
}
regChar('lin',{arma:'Artes marciales',datos:{name:'Lin',color:'#3f8f82',hp:115,speed:250,ult:{name:'DANZA DEL DRAGÓN DORADO',max:100,perHit:2.5,theme:{fill:'#e0a020',hot:['#fff1c9','#ffd27a'],name:'#fff1c9',textFull:'#10221f'}},
  w:{dmg:12,rate:0,speed:0,range:0,pellets:1,spread:0,r:0}},
 init:lnInit,update:lnUpdate,draw:lnDraw,hud:lnHud,orb:linOrb,
 info:(V,S,UL,c)=>[V('media','Pelea muy de cerca.'),{t:'Cadena de las Cuatro Formas',d:'Mantén el clic: puñetazo, giro, codazo que levanta a los chicos y un golpe con onda de choque.'},
  {t:'Sin ayuda automática',d:'Lo suyo es elegir bien hacia dónde apuntar.',soon:true},{t:'Próximamente',d:'Todavía no tiene habilidades especiales.',soon:true},UL(c.ult.name,'Se llena al golpear. Un dragón dorado gigante vuela en espiral hasta tu mouse, arrastra a los enemigos y vuelve para estampar un sello que explota.')]});
XH.inv.push(()=>charId==='lin'&&LU.invul&&!!(player.ext&&player.ext.u));
