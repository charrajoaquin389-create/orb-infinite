// ---- RETOQUES VISUALES de 5 enemigos: Mitosis · Clérigo · Lanzador de bumeranes · Mímico · Fantasma ----
// Solo dibujo (no cambia vida, daño ni IA). enFxUnder se dibuja debajo del cuerpo y enFxOver encima (bucle de enemigos en js/07).
const enAim=e=>e.face!=null?e.face:Math.atan2(player.y-e.y,player.x-e.x);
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
 ctx.restore()}
