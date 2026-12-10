// ================= ASPECTO DE STEVE (esfera de cristal) =================
// Inspirado en un arte de referencia (no usa la imagen): burbuja de cristal turquesa con un cinturón de cuero marrón
// con bloques celestes y tachuelas doradas, tapas de cristal violeta arriba y abajo, cubitos de hielo flotando alrededor
// y chispas verdes. Es solo visual. steveSphere(x,y,r,t,big) lo dibuja a cualquier tamaño (combate, ficha y selección).
function steveSphere(x,y,r,t,big){
 ctx.save();ctx.translate(x,y);
 const ry=r*0.27,bw=r*0.2; // inclinación y grosor del cinturón
 // resplandor turquesa
 let g=ctx.createRadialGradient(0,0,r*0.7,0,0,r*1.65);g.addColorStop(0,'rgba(60,220,235,.38)');g.addColorStop(1,'rgba(60,220,235,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r*1.65,0,7);ctx.fill();
 // cuerpo de cristal
 g=ctx.createRadialGradient(-r*0.32,-r*0.38,r*0.08,0,0,r);g.addColorStop(0,'#d8fffb');g.addColorStop(0.3,'#5fe6e2');g.addColorStop(0.72,'#2bb1cf');g.addColorStop(1,'#4a5cc0');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
 // tapas de cristal violeta (arriba y abajo)
 const cap=(sg)=>{ctx.save();ctx.scale(1,sg);ctx.fillStyle='#4b55c8';ctx.strokeStyle='#23236e';ctx.lineWidth=Math.max(1,r*0.05);ctx.beginPath();ctx.moveTo(-r*0.34,-r*0.96);ctx.lineTo(-r*0.2,-r*1.14);ctx.lineTo(r*0.2,-r*1.14);ctx.lineTo(r*0.34,-r*0.96);ctx.lineTo(r*0.16,-r*0.86);ctx.lineTo(-r*0.16,-r*0.86);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#8a96f0';ctx.beginPath();ctx.moveTo(-r*0.2,-r*1.14);ctx.lineTo(r*0.2,-r*1.14);ctx.lineTo(r*0.12,-r*1.02);ctx.lineTo(-r*0.12,-r*1.02);ctx.closePath();ctx.fill();ctx.restore()};
 cap(1);cap(-1);
 // núcleo: cubito de hielo que late
 const pu=0.5+0.5*Math.sin(t*2.4),cs=r*(0.3+0.03*pu);
 g=ctx.createRadialGradient(0,0,0,0,0,r*0.55);g.addColorStop(0,'rgba(190,255,230,'+(0.55+0.25*pu)+')');g.addColorStop(1,'rgba(190,255,230,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r*0.55,0,7);ctx.fill();
 ctx.fillStyle='rgba(215,255,255,.55)';ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=Math.max(1,r*0.04);ctx.beginPath();ctx.rect(-cs/2,-cs/2,cs,cs);ctx.fill();ctx.stroke();
 if(big){ // pico de diamante dentro de la esfera
  ctx.save();ctx.rotate(0.2+Math.sin(t*1.3)*0.05);const u=r/116;
  ctx.strokeStyle='#6b4423';ctx.lineWidth=11*u;ctx.lineCap='butt';ctx.beginPath();ctx.moveTo(-34*u,52*u);ctx.lineTo(24*u,-34*u);ctx.stroke();
  ctx.strokeStyle='#8f6232';ctx.lineWidth=4*u;ctx.beginPath();ctx.moveTo(-34*u,52*u);ctx.lineTo(24*u,-34*u);ctx.stroke();
  ctx.fillStyle='#3fd8d8';ctx.strokeStyle='#0d5f66';ctx.lineWidth=2*u;
  ctx.beginPath();ctx.moveTo(-24*u,-52*u);ctx.lineTo(42*u,-52*u);ctx.lineTo(60*u,-30*u);ctx.lineTo(60*u,-8*u);ctx.lineTo(46*u,-8*u);ctx.lineTo(46*u,-30*u);ctx.lineTo(28*u,-38*u);ctx.lineTo(-24*u,-38*u);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.restore()}
 // cinturón: mitad de atrás (bajo el cristal)
 const belt=(front)=>{ctx.save();ctx.beginPath();if(front)ctx.rect(-r*1.3,0,r*2.6,r*1.3);else ctx.rect(-r*1.3,-r*1.3,r*2.6,r*1.3);ctx.clip();
  ctx.strokeStyle='#4a2a14';ctx.lineWidth=bw+Math.max(1.5,r*0.07);ctx.beginPath();ctx.ellipse(0,0,r*1.02,ry,0,0,7);ctx.stroke();
  ctx.strokeStyle=front?'#8a5530':'#6a4024';ctx.lineWidth=bw;ctx.beginPath();ctx.ellipse(0,0,r*1.02,ry,0,0,7);ctx.stroke();
  const N=6;for(let i=0;i<N;i++){const a=t*0.5+i*6.2832/N,cx=Math.cos(a)*r*1.02,cy=Math.sin(a)*ry;if((Math.sin(a)>0)!==front)continue;
   const bs=bw*(front?1.25:1.05),sc=0.55+0.45*Math.abs(Math.cos(a)); // los bloques se estrechan hacia los lados (perspectiva)
   ctx.fillStyle=front?'#3fc7d4':'#2b95a8';ctx.strokeStyle='#0d4b5c';ctx.lineWidth=Math.max(1,r*0.04);ctx.beginPath();ctx.rect(cx-bs*sc/2,cy-bs/2,bs*sc,bs);ctx.fill();ctx.stroke();
   if(r>=14){ctx.fillStyle='#e9c25a';ctx.fillRect(cx-r*0.05,cy-r*0.05,r*0.1,r*0.1)}}
  ctx.restore()};
 belt(false);
 // brillo del cristal y borde
 ctx.fillStyle='rgba(255,255,255,.42)';ctx.beginPath();ctx.ellipse(-r*0.42,-r*0.5,r*0.2,r*0.12,-0.7,0,7);ctx.fill();
 ctx.strokeStyle='rgba(205,250,255,.7)';ctx.lineWidth=Math.max(1.2,r*0.05);ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.stroke();
 belt(true);
 // cubitos de hielo que flotan alrededor + chispas
 const n=big?5:3;for(let i=0;i<n;i++){const a=t*0.7+i*6.2832/n+(i%2)*0.6,d=r*(1.22+0.1*Math.sin(t*1.7+i)),cx=Math.cos(a)*d,cy=Math.sin(a)*d*0.9-r*0.05,s=r*(0.1+0.04*(i%3));
  ctx.fillStyle='rgba(190,245,255,.72)';ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=Math.max(1,r*0.035);ctx.beginPath();ctx.rect(cx-s,cy-s,s*2,s*2);ctx.fill();ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.6)';ctx.fillRect(cx-s*0.6,cy-s*0.6,s*0.7,s*0.45)}
 const sp=Math.max(1.6,r*0.06);ctx.fillStyle='#b6ff4d';for(let i=0;i<(big?6:2);i++){const a=-t*0.9+i*1.9,d=r*(1.1+0.25*((i*37)%10)/10),on=0.5+0.5*Math.sin(t*3+i*2);ctx.globalAlpha=on;ctx.fillRect(Math.cos(a)*d-sp/2,Math.sin(a)*d-sp/2,sp,sp)}ctx.globalAlpha=1;
 ctx.restore()}
function steveOrb(e,alpha){ // cuerpo en combate
 const t=performance.now()/1000,x=e.x,y=e.y,r=e.r;ctx.globalAlpha=alpha;
 ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.ellipse(x+2,y+r*0.78,r*0.92,r*0.38,0,0,7);ctx.fill();
 steveSphere(x,y,r,t,false);
 const hf=e.health&&e.health.hitAt?1-(performance.now()-e.health.hitAt)/110:0;
 if(hf>0){ctx.fillStyle='rgba(255,255,255,'+0.75*hf+')';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
 ctx.font='bold 16px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3;ctx.strokeStyle='rgba(8,40,70,.85)';ctx.strokeText(Math.ceil(e.health.hp),x,y+1);ctx.fillStyle='#fff';ctx.fillText(Math.ceil(e.health.hp),x,y+1);
 ctx.globalAlpha=1}
