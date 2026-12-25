// ---- Habilidad 1: TAHÚR/Gambito «Mano explosiva» · PRISMA/Cíclope «Descarga concentrada» ----
const HB={tahur:{cd:8,dmg:16,extra:0.25,n:5,abre:0.17,vel:800,alcance:520,R:70},
 prisma:{cd:10,carga:0.9,dmg:120,w:48,largo:1400,empuje:900,chico:28}};
const hbSt=()=>player.hab||(player.hab={cd:0,cards:[],hit:new Map(),carga:-1,beam:null});
function hbBoom(c,s){
 const C=HB.tahur;c.dead=true;
 for(const e of enemies){if(!xhAlive(e)||Math.hypot(e.x-c.x,e.y-c.y)>C.R+e.r)continue;
  const n=c.hit.get(e)||0;c.hit.set(e,n+1);if(xhHit(e,Math.round(C.dmg*(1+C.extra*n)),n?'#ffd766':'#7dffc0')>0)stats.hits++}
 rings.push({x:c.x,y:c.y,t:0,max:0.35,r0:8,r1:C.R,col:'60,230,150',w:9},{x:c.x,y:c.y,t:0,max:0.22,r0:4,r1:C.R*0.6,col:'255,215,100',w:6});
 burst(c.x,c.y,'#3ce696',12);burst(c.x,c.y,'#ffd766',8);shake=Math.max(shake,5);sfxTone(190,60,0.2,0.14,'sine');
}
function hbFire(s){
 const C=HB.prisma,a=player.ang,ux=Math.cos(a),uy=Math.sin(a),x=player.x+ux*player.r,y=player.y+uy*player.r;
 for(const e of enemies){if(!xhAlive(e))continue;const t=(e.x-x)*ux+(e.y-y)*uy;
  if(t<0||t>C.largo||Math.abs((e.x-x)*uy-(e.y-y)*ux)>C.w+e.r)continue;
  if(xhHit(e,C.dmg,'#f5a3aa')>0)stats.hits++;burst(e.x,e.y,'#e8646f',12);
  if(!e.t.boss&&e.r<C.chico){e.kvx=ux*C.empuje;e.kvy=uy*C.empuje;e.kt=0.4}}
 s.beam={x,y,a,t:0};shake=Math.max(shake,18);hitStop=Math.max(hitStop,0.08);player.vx-=ux*300;player.vy-=uy*300;
 rings.push({x,y,t:0,max:0.45,r0:10,r1:150,col:'120,190,255',w:12});sfxTone(520,60,0.45,0.2,'sawtooth');
}
XH.upd.push(dt=>{
 const C=HB[charId];if(!C||!player.health.alive)return;
 const s=hbSt(),k=!!keys.Digit1,press=k&&!s.p;s.p=k;s.cd-=dt*upCdr();
 if(press&&s.cd<=0&&s.carga<0&&!(player.ext&&player.ext.ult.ph==='on')){
  s.cd=C.cd;
  if(charId==='tahur'){const hit=new Map();
   for(let i=0;i<C.n;i++){const a=player.ang+(i-(C.n-1)/2)*C.abre+(Math.random()-0.5)*0.09;s.cards.push({x:player.x,y:player.y,a,d:0,hit,tr:[]})}
   burst(player.x,player.y,'#ffd766',14);sfxHiss('bandpass',1400,3200,0.2,0.14,1)}
  else s.carga=0}
 for(const c of s.cards){const T=HB.tahur,v=T.vel*dt;c.tr.push([c.x,c.y]);if(c.tr.length>8)c.tr.shift();
  c.x+=Math.cos(c.a)*v;c.y+=Math.sin(c.a)*v;c.d+=v;
  if(c.d>=T.alcance||solidAt(c.x,c.y)||enemies.some(e=>xhAlive(e)&&Math.hypot(e.x-c.x,e.y-c.y)<e.r+10))hbBoom(c,s)}
 s.cards=s.cards.filter(c=>!c.dead);
 if(s.carga>=0){s.carga+=dt;const z=player.ext;z.cg=0;z.ch=false;z.cd=0.2;player.speed=CHARS.prisma.speed*0.4;shake=Math.max(shake,s.carga*3);
  if(s.carga>=C.carga){s.carga=-1;player.speed=CHARS.prisma.speed;hbFire(s)}}
 if(s.beam&&(s.beam.t+=dt)>0.55)s.beam=null;
});
XH.ovr.push(()=>{
 const s=player.hab;if(!s)return;const now=performance.now()/1000;ctx.save();ctx.lineCap='round';
 for(const c of s.cards){
  c.tr.forEach(([x,y],i)=>{ctx.fillStyle='rgba(60,230,150,'+i/14+')';ctx.beginPath();ctx.arc(x,y,2+i*0.8,0,7);ctx.fill()});
  ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.a+now*18);ctx.shadowColor='#3ce696';ctx.shadowBlur=18;
  ctx.fillStyle='#fff8e0';ctx.fillRect(-8,-12,16,24);ctx.strokeStyle='#ffd766';ctx.lineWidth=2;ctx.strokeRect(-8,-12,16,24);
  ctx.fillStyle='#d6336c';ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(5,0);ctx.lineTo(0,6);ctx.lineTo(-5,0);ctx.fill();ctx.restore()}
 const line=(x,y,a,len,w,col)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*len,y+Math.sin(a)*len);ctx.stroke()};
 if(s.carga>=0){const k=s.carga/HB.prisma.carga,a=player.ang,x=player.x+Math.cos(a)*player.r,y=player.y+Math.sin(a)*player.r;
  line(x,y,a,HB.prisma.largo,HB.prisma.w*2*k,'rgba(200,40,55,'+0.12*k+')');line(x,y,a,HB.prisma.largo,2,'rgba(255,200,205,'+k+')');
  for(let i=0;i<16;i++){const p=(now*2+i*0.618)%1,q=i*2.4;line(x+Math.cos(q)*70*(1-p),y+Math.sin(q)*70*(1-p),q+Math.PI,12*p,3,'rgba(240,140,150,'+p+')')}
  ctx.shadowColor='#9b111e';ctx.shadowBlur=30;ctx.fillStyle='#ffecee';ctx.beginPath();ctx.arc(x,y,3+k*13+Math.sin(now*50)*2,0,7);ctx.fill()}
 const b=s.beam;
 if(b){const f=Math.min(1,b.t*14)*Math.min(1,(0.55-b.t)*4),w=HB.prisma.w*2*f,L=HB.prisma.largo,ux=Math.cos(b.a),uy=Math.sin(b.a);
  ctx.globalCompositeOperation='lighter';
  for(const[m,col]of[[1.6,'rgba(92,10,18,.45)'],[1,'rgba(155,17,30,.85)'],[0.55,'rgba(245,163,170,.9)'],[0.25,'#fff']])line(b.x,b.y,b.a,L,w*m*(1+Math.sin(now*60+m*9)*0.06),col);
  for(let i=0;i<9;i++){const d=(b.t*2400+i*160)%L;ctx.strokeStyle='rgba(255,210,214,'+0.7*f+')';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(b.x+ux*d,b.y+uy*d,12,w*0.95,b.a,0,7);ctx.stroke()}
  ctx.fillStyle='rgba(255,236,238,'+f+')';ctx.beginPath();ctx.arc(b.x,b.y,w*0.75,0,7);ctx.fill()}
 ctx.restore();
});
XH.hud.push(()=>{const C=HB[charId];if(!C)return;const s=hbSt(),col=charId==='tahur'?'#3ce696':'#d12a3a',cd=Math.max(0,s.cd);
 if(cfg.touch)drawAbBtn(0,charId==='tahur'?'MANO':'DESCARGA',cd,C.cd,col,s.carga>=0);else xhChip(null,cd,C.cd,col)});
{const n=abCount;abCount=()=>HB[charId]?Math.max(1,n()):n()}
