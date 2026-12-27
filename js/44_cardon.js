// ---- CARDÓN (charId 'cardon'): básico = granada cardón que revienta en 6 púas (una cada 60°) · ulti = zona de pinchos que daña por intervalos y frena ----
const cdInit=()=>({cd:0,bombs:[],spines:[],lobs:[],zones:[],ult:{charge:0}});
const cdOk=e=>xhAlive(e)&&!e.pz; // los intangibles (fantasma) no se pueden golpear
function cdCharge(){const U=player.ext.ult,u=CHARS.cardon.ult;U.charge=Math.min(u.max,U.charge+u.perHit)}
function cdHurt(e,d,col){const r=xhHit(e,d,col);if(r>0){stats.hits++;cdCharge()}return r}
// La granada revienta: 6 púas repartidas en círculo, la primera hacia donde iba el tiro
function cdBurst(b){
 const S=CHARS.cardon.spine;b.dead=true;
 for(let i=0;i<S.n;i++){const a=b.a+i*Math.PI*2/S.n;player.ext.spines.push({x:b.x,y:b.y,a,left:S.range,hit:new Set(),dead:false})}
 rings.push({x:b.x,y:b.y,t:0,max:0.22,r0:6,r1:42,col:'255,196,87',w:5});burst(b.x,b.y,'#2f9e8f',8);burst(b.x,b.y,'#ffc457',6);
 sfxHiss('bandpass',1200,3200,0.12,0.1,1);sfxTone(260,90,0.12,0.1,'triangle');
}
function cdMoveBomb(b,dt){
 const B=CHARS.cardon.bomb,n=Math.max(1,Math.ceil(B.speed*dt/6)),h=dt/n,dx=Math.cos(b.a),dy=Math.sin(b.a);
 b.spin+=dt*14;
 for(let i=0;i<n;i++){
  const nx=b.x+dx*B.speed*h,ny=b.y+dy*B.speed*h;
  if(solidAt(nx,ny)){cdBurst(b);return} // pared: revienta justo antes
  b.x=nx;b.y=ny;b.left-=B.speed*h;
  for(const e of enemies){
   if(!cdOk(e))continue;
   const ex=b.x-e.x,ey=b.y-e.y,d=Math.hypot(ex,ey);if(d>e.r+B.r)continue;
   // revienta en el borde del enemigo: así a uno chico le entra 1 púa y a uno grande (jefes) varias
   const k=(e.r+B.r)/(d||1);b.x=e.x+(d?ex*k:-dx*(e.r+B.r));b.y=e.y+(d?ey*k:-dy*(e.r+B.r));
   cdHurt(e,B.dmg,'#5fe0c8');cdBurst(b);return;
  }
  if(b.left<=0){cdBurst(b);return}
 }
}
function cdMoveSpine(s,dt){
 const S=CHARS.cardon.spine,n=Math.max(1,Math.ceil(S.speed*dt/4)),h=dt/n,dx=Math.cos(s.a),dy=Math.sin(s.a);
 for(let i=0;i<n;i++){
  s.x+=dx*S.speed*h;s.y+=dy*S.speed*h;s.left-=S.speed*h;
  if(solidAt(s.x,s.y)){s.dead=true;burst(s.x,s.y,'#c9a46a',2);return}
  for(const e of enemies){
   if(!cdOk(e)||s.hit.has(e)||Math.hypot(e.x-s.x,e.y-s.y)>e.r+S.r)continue;
   s.hit.add(e);cdHurt(e,S.dmg,'#ffc457');burst(s.x,s.y,'#ffe3a8',3);s.dead=true;return; // cada púa golpea una sola vez
  }
  if(s.left<=0){s.dead=true;return}
 }
}
// ---- ULTI ----
function cdThrowUlt(){
 const u=CHARS.cardon.ult,dx=xhMx()-player.x,dy=xhMy()-player.y,d=Math.hypot(dx,dy),k=d>u.range?u.range/d:1;
 player.ext.lobs.push({x0:player.x,y0:player.y,x1:clamp(player.x+dx*k,0,WW),y1:clamp(player.y+dy*k,0,WH),t:0,dur:u.fly});
 player.ext.ult.charge=0;sfxUlt();
}
function cdLand(x,y){
 const u=CHARS.cardon.ult,th=[];
 for(let i=0;i<34;i++){const a=i*2.39996,d=Math.sqrt((i+0.5)/34)*u.R*0.92;th.push({x:Math.cos(a)*d,y:Math.sin(a)*d,s:0.75+(i*7%5)*0.13,l:((i%5)-2)*0.12})}
 player.ext.zones.push({x,y,t:0,tick:0,th,flash:0,n:0}); // n: golpes dados · tick: s que faltan para el próximo golpe (0 = pega al caer)
 rings.push({x,y,t:0,max:0.45,r0:14,r1:u.R*1.1,col:'255,196,87',w:8});burst(x,y,'#2f9e8f',20);burst(x,y,'#ffc457',16);shake=Math.max(shake,7);
 sfxHiss('lowpass',1800,200,0.35,0.22,1);sfxTone(150,50,0.3,0.18,'sine');
}
function cdZoneTick(z){
 const u=CHARS.cardon.ult;let any=false;z.flash=0.18;
 for(const e of enemies){
  if(!cdOk(e)||Math.hypot(e.x-z.x,e.y-z.y)>u.R+e.r*0.5)continue;
  if(xhHit(e,u.dmg,'#ffc457')>0){stats.hits++;any=true;burst(e.x,e.y,'#ffc457',3)} // la zona no recarga la ulti
 }
 if(any)sfxHiss('highpass',2500,6000,0.08,0.06,1);
}
function cdUpdate(dt){
 const z=player&&player.ext;if(charId!=='cardon'||!z||!player.health.alive)return;
 const B=CHARS.cardon.bomb,u=CHARS.cardon.ult;
 for(const b of z.bombs)cdMoveBomb(b,dt);
 for(const s of z.spines)cdMoveSpine(s,dt);
 for(const l of z.lobs){l.t+=dt;if(l.t>=l.dur)cdLand(l.x1,l.y1)}
 for(const q of z.zones){
  q.t+=dt;q.tick-=dt;q.flash=Math.max(0,q.flash-dt);
  while(q.tick<=0&&q.n<Math.ceil(u.dur/u.every-1e-6)){q.tick+=u.every;q.n++;cdZoneTick(q)} // cantidad fija de golpes
 }
 // limpieza: todo lo terminado se descarta en el mismo cuadro
 z.bombs=z.bombs.filter(b=>!b.dead);z.spines=z.spines.filter(s=>!s.dead);
 z.lobs=z.lobs.filter(l=>l.t<l.dur);z.zones=z.zones.filter(q=>q.t<u.dur);
 z.cd-=dt*upAtkSpeed();
 if(z.ult.charge>=u.max&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight))cdThrowUlt();
 if(mouse.down&&z.cd<=0){
  z.bombs.push({x:player.x,y:player.y,a:player.ang,left:B.range,spin:0,dead:false});
  z.cd=B.every;stats.shots++;sfxTone(420,760,0.09,0.09,'triangle');
 }
}
// Freno de la zona: se suma a los demás ralentizados del juego sin acumularse entre zonas
const _freezeMulCd=freezeMul;
freezeMul=function(e,dt){
 let m=_freezeMulCd(e,dt);const z=player&&player.ext;
 if(m>0&&charId==='cardon'&&z&&!e.pz){const u=CHARS.cardon.ult;if(z.zones.some(q=>Math.hypot(e.x-q.x,e.y-q.y)<u.R+e.r*0.5))m*=1-u.slow}
 return m;
};
// ---- Dibujo ----
function cdTri(x,y,a,len,w,col){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*len,y+Math.sin(a)*len);ctx.lineTo(x+Math.cos(a+1.571)*w,y+Math.sin(a+1.571)*w);ctx.lineTo(x+Math.cos(a-1.571)*w,y+Math.sin(a-1.571)*w);ctx.fill()}
function cdPlant(x,y,a,s){ // cardón chiquito: tronco y dos brazos con espinas ámbar (el proyectil)
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s,s);ctx.lineCap='round';ctx.lineJoin='round';ctx.shadowColor='#5fe0c8';ctx.shadowBlur=12;
 const body=(w,col)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(0,10);ctx.lineTo(0,-11);ctx.moveTo(0,3);ctx.lineTo(-7,3);ctx.lineTo(-7,-5);ctx.moveTo(0,-1);ctx.lineTo(7,-1);ctx.lineTo(7,-9);ctx.stroke()};
 body(8,'#0f4f49');ctx.shadowBlur=0;body(5,'#2f9e8f');
 for(const p of[[-4,-9,3.5],[4,-6,-0.4],[-10,-2,3.14],[10,-5,0],[-4,8,2.7],[4,6,0.4]])cdTri(p[0],p[1],p[2],4,1.2,'#ffc457');
 ctx.restore();
}
function cdZoneDraw(q){
 const u=CHARS.cardon.ult,left=1-q.t/u.dur,up=easeOut(Math.min(1,q.t/0.25)),end=Math.min(1,(u.dur-q.t)/0.5),R=u.R;
 ctx.save();ctx.translate(q.x,q.y);ctx.globalAlpha=end;
 const g=ctx.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,'rgba(90,60,30,.18)');g.addColorStop(1,'rgba(255,170,60,.3)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R*up,0,7);ctx.fill();
 const stab=q.flash/0.18; // cada golpe las púas saltan hacia arriba
 for(const t of q.th){const h=(11+9*stab)*t.s*up;cdTri(t.x,t.y+3,-1.571+t.l,h,3.6*t.s,'#8a5a2b');cdTri(t.x,t.y+1,-1.571+t.l,h*0.8,1.8*t.s,stab>0?'#fff0cf':'#ffc457')}
 ctx.strokeStyle='rgba(255,196,87,.95)';ctx.lineWidth=3;ctx.setLineDash([12,9]);ctx.lineDashOffset=-q.t*30;ctx.beginPath();ctx.arc(0,0,R*up,0,7);ctx.stroke();ctx.setLineDash([]);
 ctx.strokeStyle='#5fe0c8';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,R+7,-1.571,-1.571+6.283*left);ctx.stroke(); // anillo exterior: tiempo que le queda
 ctx.font='900 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=4;ctx.strokeStyle='rgba(20,12,4,.85)';
 const l=Math.ceil(u.dur-q.t)+'s';ctx.strokeText(l,0,-R-19);ctx.fillStyle='#fff';ctx.fillText(l,0,-R-19);
 ctx.restore();
}
function cdUnder(){const z=player&&player.ext;if(charId!=='cardon'||!z)return;for(const q of z.zones)cdZoneDraw(q)} // en el piso, debajo de los enemigos
function cdDraw(){
 const z=player&&player.ext;if(charId!=='cardon'||!z||!player.health.alive)return;
 const u=CHARS.cardon.ult;ctx.save();ctx.lineCap='round';
 for(const b of z.bombs)cdPlant(b.x,b.y,b.spin,1);
 for(const s of z.spines){ // púas: agujas finas color hueso con estela ámbar
  const c=Math.cos(s.a),n=Math.sin(s.a),tail=Math.min(34,CHARS.cardon.spine.range-s.left);
  ctx.strokeStyle='rgba(255,170,60,.55)';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(s.x-c*tail,s.y-n*tail);ctx.lineTo(s.x,s.y);ctx.stroke();
  cdTri(s.x-c*9,s.y-n*9,s.a,27,12,'#8a5a2b');cdTri(s.x-c*7,s.y-n*7,s.a,23,4.6,'#fff0cf');
 }
 for(const l of z.lobs){ // granada de la ulti en el aire: sombra, punto de caída y arco
  const k=Math.min(1,l.t/l.dur),x=l.x0+(l.x1-l.x0)*k,y=l.y0+(l.y1-l.y0)*k,h=Math.sin(k*Math.PI)*110;
  ctx.strokeStyle='rgba(255,196,87,.8)';ctx.lineWidth=2;ctx.setLineDash([8,7]);ctx.beginPath();ctx.arc(l.x1,l.y1,u.R,0,7);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(x,y,14,7,0,0,7);ctx.fill();
  cdPlant(x,y-h,l.t*11,1.9);
 }
 ctx.restore();
}
function cardonOrb(e,alpha){ // cuerpo terracota, hojas de agave turquesa atrás y antiparras de explorador
 const r=e.r;ctx.save();ctx.globalAlpha=alpha==null?1:alpha;ctx.translate(e.x,e.y);ctx.rotate(player.ang);
 for(let i=-3;i<=3;i++){const a=Math.PI+i*0.42;cdTri(Math.cos(a)*r*0.7,Math.sin(a)*r*0.7,a,r*(0.95-Math.abs(i)*0.08),r*0.22,i%2?'#1d6f66':'#2f9e8f')}
 const g=ctx.createRadialGradient(-r*0.3,-r*0.3,r*0.1,0,0,r);g.addColorStop(0,'#f0b06c');g.addColorStop(1,'#a4562c');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
 ctx.strokeStyle='#4a2a17';ctx.lineWidth=r*0.2;ctx.beginPath();ctx.arc(0,0,r*0.66,-1.35,1.35);ctx.stroke();
 for(const s of[-1,1]){ctx.fillStyle='#ffc457';ctx.strokeStyle='#4a2a17';ctx.lineWidth=2;ctx.beginPath();ctx.arc(r*0.6,s*r*0.28,r*0.2,0,7);ctx.fill();ctx.stroke()}
 ctx.restore();
}
function cdHud(){const z=player&&player.ext;if(charId!=='cardon'||!z)return;drawChargeBar(CHARS.cardon.ult,z.ult.charge)}
regChar('cardon',{arma:'Granada de espinas',datos:{name:'Cardón',color:'#c9773d',hp:110,speed:240,w:{dmg:16,rate:0,speed:0,range:0,pellets:1,spread:0,r:0},
  bomb:{every:0.75,speed:620,range:300,r:10,dmg:16},
  spine:{n:6,speed:520,range:150,r:11,dmg:8},
  ult:{name:'¡PINCHOS POR TODAS PARTES!',max:100,perHit:3,range:520,fly:0.55,R:165,dur:6,every:0.75,dmg:12,slow:0.5,theme:{fill:'#c9773d',hot:['#fff0cf','#ffc457'],name:'#ffd591',textFull:'#2b1606'}}},
 init:cdInit,update:cdUpdate,draw:cdDraw,hud:cdHud,orb:cardonOrb,
 info:(V,S,UL,c)=>[V('media','Controla el espacio a media distancia.'),S('Granada de espinas','Revienta al pegar o al final del recorrido y suelta 6 púas en círculo. Cuanto más grande el enemigo, más púas recibe.'),S('Sin pasiva','Lo suyo es apuntar y encerrar a los enemigos en la zona.'),
   UL(c.ult.name,'Se llena al golpear. Deja 6 s de pinchos que dañan cada 0,75 s y frenan a la mitad.')]});
XH.und.push(cdUnder);
