// ---- RETOQUES VISUALES de 10 enemigos: Mitosis · Clérigo · Lanzador de bumeranes · Mímico · Fantasma · Grunt · Runner · Tank · Shooter · Explosivo ----
// Solo dibujo (no cambia vida, daño ni IA). enFxUnder se dibuja debajo del cuerpo y enFxOver encima (bucle de enemigos en js/07).
const enAim=e=>e.face!=null?e.face:Math.atan2(player.y-e.y,player.x-e.x);
const enLook=e=>{const o=mode==='defense'&&defenseCore?defenseCore:player;return Math.atan2(o.y-e.y,o.x-e.x)}; // ángulo hacia su objetivo (para los que no usan e.face)
function enFxUnder(e){
 const t=performance.now()/1000,x=e.x,y=e.y,r=e.r,k=e.t;
 ctx.save();
 if(k.mitosis){ // membrana gelatinosa que ondula
  ctx.fillStyle='rgba(180,110,235,.28)';ctx.strokeStyle='rgba(220,180,255,.55)';ctx.lineWidth=1.5;ctx.beginPath();
  for(let i=0;i<=28;i++){const a=i*6.283/28,R=r+(k.mini?2.5:4.5)+Math.sin(a*5+t*4+x*0.02)*(k.mini?1.5:2.8),px=x+Math.cos(a)*R,py=y+Math.sin(a)*R;if(i)ctx.lineTo(px,py);else ctx.moveTo(px,py)}
  ctx.closePath();ctx.fill();ctx.stroke()}
 else if(k.thrower){ // cintas de la bandana flameando hacia atrás
  const a=enAim(e)+Math.PI;ctx.strokeStyle='#e8435a';ctx.lineCap='round';
  for(const s of[-1,1]){const bx=x+Math.cos(a+s*0.25)*r*0.85,by=y+Math.sin(a+s*0.25)*r*0.85,w=Math.sin(t*11+s*2+x*0.05)*5,L=r*0.95;
   ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(bx,by);ctx.quadraticCurveTo(bx+Math.cos(a)*L*0.5-Math.sin(a)*w,by+Math.sin(a)*L*0.5+Math.cos(a)*w,bx+Math.cos(a+s*0.3)*L,by+Math.sin(a+s*0.3)*L);ctx.stroke()}}
 else if(k.phantom){ // resplandor y cola de jirones que ondea
  const al=phAlpha(e),a=enAim(e)+Math.PI,cx=Math.cos(a),cy=Math.sin(a);ctx.globalAlpha=al;
  const g=ctx.createRadialGradient(x,y,r*0.5,x,y,r*2.1);g.addColorStop(0,'rgba(150,185,255,.45)');g.addColorStop(1,'rgba(150,185,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*2.1,0,7);ctx.fill();
  ctx.fillStyle='rgba(169,196,255,.6)';
  for(const s of[-1,0,1]){const w=Math.sin(t*6+s*1.7+e.wander)*6,L=r*(s?1.9:2.4),bx=x-cy*s*r*0.55,by=y+cx*s*r*0.55,tx=x+cx*L-cy*(s*r*0.6+w),ty=y+cy*L+cx*(s*r*0.6+w);
   ctx.beginPath();ctx.moveTo(bx-cy*r*0.35,by+cx*r*0.35);ctx.quadraticCurveTo(x+cx*L*0.6-cy*w,y+cy*L*0.6+cx*w,tx,ty);ctx.quadraticCurveTo(x+cx*L*0.5,y+cy*L*0.5,bx+cy*r*0.35,by-cx*r*0.35);ctx.closePath();ctx.fill()}}
 else if(k.healer){ // capa clara con ribete dorado
  const a=enAim(e)+Math.PI;ctx.fillStyle='#cbb98c';ctx.strokeStyle='#d9a93a';ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(x,y,r+5,a-1.15,a+1.15);ctx.lineTo(x+Math.cos(a)*(r+13+Math.sin(t*4+x*0.05)*2),y+Math.sin(a)*(r+13+Math.sin(t*4+x*0.05)*2));ctx.closePath();ctx.fill();ctx.stroke()}
 else if(e.k==='grunt'){ // dos cuernitos
  ctx.fillStyle='#d8dde8';ctx.strokeStyle='#3d465c';ctx.lineWidth=1.5;
  for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(x+s*r*0.3,y-r*0.85);ctx.quadraticCurveTo(x+s*r*0.75,y-r*1.05,x+s*r*0.9,y-r*1.38);ctx.quadraticCurveTo(x+s*r*1.08,y-r*0.85,x+s*r*0.78,y-r*0.5);ctx.closePath();ctx.fill();ctx.stroke()}}
 else if(e.k==='runner'){ // estelas de velocidad y dos aletas hacia atrás
  const a=enLook(e)+Math.PI,cx=Math.cos(a),cy=Math.sin(a);ctx.lineCap='round';
  ctx.strokeStyle='rgba(255,240,130,.55)';ctx.lineWidth=2;
  for(const s of[-1,0,1]){const o=s*r*0.6,L=r*(1.5+0.5*Math.sin(t*14+s*2.1+e.wander));ctx.beginPath();ctx.moveTo(x+cx*r-cy*o,y+cy*r+cx*o);ctx.lineTo(x+cx*(r+L)-cy*o,y+cy*(r+L)+cx*o);ctx.stroke()}
  ctx.fillStyle='#c9a81f';
  for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(x+Math.cos(a+s*1.3)*r*0.9,y+Math.sin(a+s*1.3)*r*0.9);ctx.lineTo(x+Math.cos(a+s*0.65)*r*1.75,y+Math.sin(a+s*0.65)*r*1.75);ctx.lineTo(x+Math.cos(a+s*0.35)*r*0.9,y+Math.sin(a+s*0.35)*r*0.9);ctx.closePath();ctx.fill()}}
 else if(e.k==='tank'){ // hombreras de hierro con púas
  ctx.lineWidth=2;ctx.strokeStyle='#1f3d2e';
  for(const s of[-1,1]){const px=x+s*r*0.88,py=y-r*0.12;
   ctx.fillStyle='#c5ced9';for(const d of[-0.6,0,0.6]){const a=(s>0?0:Math.PI)+d*s;ctx.beginPath();ctx.moveTo(px+Math.cos(a-0.25)*r*0.38,py+Math.sin(a-0.25)*r*0.38);ctx.lineTo(px+Math.cos(a)*r*0.68,py+Math.sin(a)*r*0.68);ctx.lineTo(px+Math.cos(a+0.25)*r*0.38,py+Math.sin(a+0.25)*r*0.38);ctx.closePath();ctx.fill()}
   ctx.fillStyle='#6d7a8c';ctx.beginPath();ctx.arc(px,py,r*0.42,0,7);ctx.fill();ctx.stroke()}}
 else if(e.k==='shooter'){ // cañón que apunta y retrocede al disparar
  const kick=e.atk>1.25?ap((e.atk-1.25)/0.15)*r*0.25:0;
  ctx.translate(x,y);ctx.rotate(enLook(e));ctx.fillStyle='#5b2a63';ctx.strokeStyle='#f2b6f2';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.roundRect(r*0.5-kick,-r*0.3,r*0.95,r*0.6,3);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.roundRect(r*1.35-kick,-r*0.4,r*0.26,r*0.8,2);ctx.fill();ctx.stroke()}
 else if(e.k==='exploder'){ // halo de calor que late (más rápido al armarse)
  const hot=e.xpl&&e.xpl.ph==='arming',p=0.5+0.5*Math.sin(t*(hot?20:5)+e.wander);
  ctx.fillStyle='rgba(255,120,40,'+(0.16+0.14*p)+')';ctx.beginPath();ctx.arc(x,y,r+4+p*(hot?7:3),0,7);ctx.fill()}
 ctx.restore()}
function enFxOver(e){
 const t=performance.now()/1000,x=e.x,y=e.y,r=e.r,k=e.t;
 ctx.save();
 if(k.healer){ // aureola flotante y motas de luz
  const hy=y-r-8+Math.sin(t*2.5+e.wander)*2;
  ctx.strokeStyle='rgba(255,220,100,.35)';ctx.lineWidth=7;ctx.beginPath();ctx.ellipse(x,hy,r*0.62,r*0.22,0,0,7);ctx.stroke();
  ctx.strokeStyle='#ffd65a';ctx.lineWidth=3;ctx.stroke();
  for(let i=0;i<3;i++){const p=(t*0.6+i/3)%1;ctx.fillStyle='rgba(190,255,200,'+(1-p)*0.9+')';ctx.beginPath();ctx.arc(x+Math.sin(i*2.6+t)*r*0.9,y+r*0.6-p*r*2,2,0,7);ctx.fill()}}
 else if(k.thrower){ // bandana y marcas de guerra
  ctx.lineCap='round';ctx.strokeStyle='#e8435a';ctx.lineWidth=r*0.28;ctx.beginPath();ctx.arc(x,y,r*0.76,Math.PI*1.18,Math.PI*1.82);ctx.stroke();
  ctx.fillStyle='#ffd65a';ctx.beginPath();ctx.arc(x,y-r*0.76,r*0.13,0,7);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=2;for(const s of[-1,1])for(let i=0;i<2;i++){ctx.beginPath();ctx.moveTo(x+s*r*0.82,y+i*5);ctx.lineTo(x+s*r*0.55,y+2+i*5);ctx.stroke()}}
 else if(e.mm){ // cantoneras metálicas, cierre dorado y lengua cuando abre la boca
  const m=e.mm,S=MK_R*(1+0.25*(m.ph==='open'?Math.min(1,m.t/MIM.open):1));
  if(m.ph==='wind'||m.ph==='lunge'||m.ph==='open'){const w=Math.sin(t*14)*4;
   ctx.fillStyle='#ff6f8d';ctx.strokeStyle='#a8243f';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x-S*0.34,y-S*0.12);ctx.quadraticCurveTo(x-S*0.4+w,y+S*0.85,x+w,y+S*0.92);ctx.quadraticCurveTo(x+S*0.4+w,y+S*0.85,x+S*0.34,y-S*0.12);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w*0.8,y+S*0.65);ctx.stroke()}
  ctx.fillStyle='#8b94a8';for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(x+s*S,y+S*0.8);ctx.lineTo(x+s*S,y+S*0.42);ctx.lineTo(x+s*S*0.62,y+S*0.8);ctx.closePath();ctx.fill();
   ctx.fillStyle='#4a5266';ctx.beginPath();ctx.arc(x+s*S*0.86,y+S*0.66,1.6,0,7);ctx.fill();ctx.fillStyle='#8b94a8'}
  if(m.ph!=='wind'&&m.ph!=='lunge'&&m.ph!=='open'){ctx.fillStyle='#ffd23a';ctx.strokeStyle='#7a5200';ctx.lineWidth=1.2;ctx.beginPath();ctx.roundRect(x-4,y-S*0.18,8,9,2);ctx.fill();ctx.stroke()}}
 else if(k.mitosis&&!k.mini){ // línea de división que late (avisa que se va a partir)
  const low=e.health.hp<e.health.max*0.4,p=0.5+0.5*Math.sin(t*(low?12:3));
  ctx.strokeStyle='rgba(255,255,255,'+(low?0.35+0.55*p:0.18+0.15*p)+')';ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(x,y-r);ctx.quadraticCurveTo(x+Math.sin(t*3)*5,y,x,y+r);ctx.stroke();ctx.setLineDash([])}
 else if(k.phantom){ // corona de chispas espectrales
  ctx.globalAlpha=phAlpha(e);for(let i=0;i<4;i++){const a=t*1.8+i*1.571,px=x+Math.cos(a)*(r+8),py=y+Math.sin(a)*(r+8)*0.55;ctx.fillStyle='#e4eeff';ctx.beginPath();ctx.moveTo(px,py-4);ctx.lineTo(px+2,py);ctx.lineTo(px,py+4);ctx.lineTo(px-2,py);ctx.closePath();ctx.fill()}}
 else if(e.k==='grunt'){ // ojos enojados que te siguen
  const a=enLook(e),lx=Math.cos(a)*r*0.06,ly=Math.sin(a)*r*0.06,ey=y-r*0.5;
  ctx.lineCap='round';
  for(const s of[-1,1]){const ex=x+s*r*0.34;
   ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ex,ey,r*0.17,0,7);ctx.fill();
   ctx.fillStyle='#1b2030';ctx.beginPath();ctx.arc(ex+lx,ey+ly,r*0.09,0,7);ctx.fill();
   ctx.strokeStyle='#2b3246';ctx.lineWidth=r*0.14;ctx.beginPath();ctx.moveTo(x+s*r*0.6,ey-r*0.3);ctx.lineTo(x+s*r*0.12,ey-r*0.12);ctx.stroke()}}
 else if(e.k==='runner'){ // antiparras de carrera
  const gy=y-r*0.55;ctx.strokeStyle='#4a3b08';ctx.lineWidth=r*0.16;ctx.beginPath();ctx.moveTo(x-r*0.83,gy);ctx.lineTo(x+r*0.83,gy);ctx.stroke();
  for(const s of[-1,1]){ctx.fillStyle='#48d6ff';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x+s*r*0.32,gy,r*0.25,r*0.2,0,0,7);ctx.fill();ctx.stroke();
   ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.arc(x+s*r*0.32-r*0.07,gy-r*0.06,r*0.06,0,7);ctx.fill()}}
 else if(e.k==='tank'){ // casco con visor, placa con remaches y grietas si está herido
  ctx.fillStyle='#8995a8';ctx.strokeStyle='#2f3a4a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r*0.98,Math.PI*1.17,Math.PI*1.83);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#1b222e';ctx.beginPath();ctx.roundRect(x-r*0.45,y-r*0.68,r*0.9,r*0.14,2);ctx.fill();
  ctx.fillStyle='#ffcf4d';for(const s of[-1,1]){ctx.beginPath();ctx.arc(x+s*r*0.2,y-r*0.61,r*0.05,0,7);ctx.fill()}
  ctx.strokeStyle='#6d7a8c';ctx.lineWidth=r*0.18;ctx.beginPath();ctx.arc(x,y,r*0.82,Math.PI*0.2,Math.PI*0.8);ctx.stroke();
  ctx.fillStyle='#e3e9f2';for(let i=0;i<4;i++){const a=Math.PI*(0.27+i*0.153);ctx.beginPath();ctx.arc(x+Math.cos(a)*r*0.82,y+Math.sin(a)*r*0.82,r*0.055,0,7);ctx.fill()}
  if(e.health.hp<e.health.max*0.5){ctx.strokeStyle='rgba(15,35,25,.8)';ctx.lineWidth=2;ctx.beginPath();
   ctx.moveTo(x-r*0.92,y+r*0.1);ctx.lineTo(x-r*0.6,y+r*0.18);ctx.lineTo(x-r*0.52,y+r*0.42);ctx.lineTo(x-r*0.32,y+r*0.45);
   ctx.moveTo(x+r*0.9,y-r*0.05);ctx.lineTo(x+r*0.62,y+r*0.12);ctx.lineTo(x+r*0.66,y+r*0.34);ctx.stroke()}}
 else if(e.k==='shooter'){ // mira frontal y carga en la boca del cañón justo antes de disparar
  const a=enLook(e),my=y-r*0.55;
  ctx.fillStyle='#2a0f30';ctx.beginPath();ctx.arc(x,my,r*0.24,0,7);ctx.fill();
  ctx.fillStyle='#ff5d6e';ctx.beginPath();ctx.arc(x+Math.cos(a)*r*0.07,my+Math.sin(a)*r*0.07,r*0.11,0,7);ctx.fill();
  const c=e.los&&player.health.alive&&Math.hypot(player.x-x,player.y-y)<520?ap(1-e.atk/0.45):0;
  if(c>0){const mx=x+Math.cos(a)*r*1.75,mz=y+Math.sin(a)*r*1.75;
   ctx.fillStyle='rgba(255,157,157,.4)';ctx.beginPath();ctx.arc(mx,mz,3+c*7,0,7);ctx.fill();
   ctx.fillStyle='#ffe3e3';ctx.beginPath();ctx.arc(mx,mz,1.5+c*3,0,7);ctx.fill()}}
 else if(e.k==='exploder'){ // mecha encendida, grietas al rojo y remache donde nace la mecha
  const hot=e.xpl&&e.xpl.ph==='arming',q=hot?ap(e.xpl.t/EXPL_FUSE):0,bx=x+r*0.55,by=y-r*0.83,tx=x+r*(1.05-0.4*q),ty=y-r*(1.4-0.45*q);
  ctx.lineCap='round';ctx.strokeStyle='#e8d3a0';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(bx,by);ctx.quadraticCurveTo(x+r*0.55,y-r*1.35,tx,ty);ctx.stroke();
  ctx.fillStyle='#3a1a16';ctx.beginPath();ctx.arc(bx,by,r*0.17,0,7);ctx.fill();
  ctx.strokeStyle='rgba(255,'+Math.round(200+55*Math.sin(t*18))+',120,'+(hot?1:0.7)+')';ctx.lineWidth=2;ctx.beginPath();
  for(const s of[-1,1]){ctx.moveTo(x+s*r*0.95,y+r*0.15);ctx.lineTo(x+s*r*0.68,y+r*0.22);ctx.lineTo(x+s*r*0.72,y+r*0.45);ctx.lineTo(x+s*r*0.45,y+r*0.6)}
  ctx.stroke();
  ctx.strokeStyle='#ffd65a';ctx.lineWidth=1.5;ctx.beginPath();for(let i=0;i<5;i++){const a=t*9+i*1.256,L=i%2?r*0.3:r*0.45;ctx.moveTo(tx,ty);ctx.lineTo(tx+Math.cos(a)*L,ty+Math.sin(a)*L)}ctx.stroke();
  ctx.fillStyle='#fff6d0';ctx.beginPath();ctx.arc(tx,ty,r*0.13,0,7);ctx.fill()}
 ctx.restore()}
