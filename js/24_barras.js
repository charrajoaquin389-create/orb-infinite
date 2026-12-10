// ================= BARRAS MEJORADAS (jefes y ulti) =================
// fancyBar: barra de vida de jefe con placa metálica, cristal, brillo en movimiento, trozo blanco que se vacía (daño reciente),
// marcas de fase y adornos en los extremos. La usan drawBossBar (js/09), drawMatriBar (js/03) y drawRoadBar (js/13).
// ultBarSkin: marco, cristal, marcas cada 25 % y resplandor para TODAS las barras de ulti (se llama desde drawUltBar en js/07).
function fancyBar(o){
 const{x,y,w,h,f,fs,c0,c1,edge}=o,t=performance.now()/1000,R=h/2,fw=Math.max(h*0.9,w*f),fsw=Math.max(0,w*(fs===undefined?f:fs));
 ctx.save();
 // placa
 ctx.shadowColor=edge;ctx.shadowBlur=o.glow===undefined?12:o.glow;
 let g=ctx.createLinearGradient(0,y-5,0,y+h+5);g.addColorStop(0,'#272b3a');g.addColorStop(0.5,'#151824');g.addColorStop(1,'#0a0b12');
 ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x-5,y-5,w+10,h+10,R+5);ctx.fill();ctx.shadowBlur=0;
 ctx.strokeStyle=edge;ctx.lineWidth=2;ctx.globalAlpha=0.85;ctx.stroke();ctx.globalAlpha=1;
 ctx.strokeStyle='rgba(255,255,255,.14)';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(x-3.5,y-3.5,w+7,h+7,R+3.5);ctx.stroke();
 // cauce
 ctx.fillStyle='#05060a';ctx.beginPath();ctx.roundRect(x,y,w,h,R);ctx.fill();
 ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,R);ctx.clip();
 if(fsw>fw){ctx.fillStyle='rgba(255,255,255,.88)';ctx.fillRect(x,y,fsw,h)} // daño reciente (se vacía solo)
 if(f>0){
  g=ctx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,c0);g.addColorStop(1,c1);ctx.fillStyle=g;ctx.fillRect(x,y,fw,h);
  g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(255,255,255,.42)');g.addColorStop(0.45,'rgba(255,255,255,.06)');g.addColorStop(0.5,'rgba(0,0,0,.08)');g.addColorStop(1,'rgba(0,0,0,.38)');ctx.fillStyle=g;ctx.fillRect(x,y,fw,h);
  ctx.save();ctx.beginPath();ctx.rect(x,y,fw,h);ctx.clip();const sx=x+((t*0.45)%1.6-0.3)*w; // brillo que recorre la vida
  g=ctx.createLinearGradient(sx-30,0,sx+30,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(0.5,'rgba(255,255,255,.28)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(sx-30,y,60,h);ctx.restore();
  ctx.fillStyle='rgba(255,255,255,.9)';ctx.fillRect(x+fw-2,y,2,h)} // punta de la vida
 ctx.fillStyle='rgba(0,0,0,.28)';for(let i=1;i<10;i++)ctx.fillRect(x+w*i/10-0.5,y,1,h); // divisiones finas
 if(o.ticks)for(const k of o.ticks){ctx.fillStyle='rgba(255,255,255,.85)';ctx.fillRect(x+w*k-1.5,y,3,h);ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(x+w*k+1.5,y,1,h)}
 ctx.restore();
 if(o.ring){ctx.strokeStyle=o.ring;ctx.lineWidth=2.5;ctx.globalAlpha=0.6+0.4*Math.sin(t*8);ctx.beginPath();ctx.roundRect(x,y,w,h,R);ctx.stroke();ctx.globalAlpha=1}
 // adornos en los extremos (rombos)
 for(const s of[-1,1]){const cx=s<0?x-10:x+w+10,cy=y+h/2,d=h*0.72;ctx.fillStyle='#10121a';ctx.strokeStyle=edge;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx,cy-d);ctx.lineTo(cx+d*0.8,cy);ctx.lineTo(cx,cy+d);ctx.lineTo(cx-d*0.8,cy);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=edge;ctx.beginPath();ctx.arc(cx,cy,h*0.2,0,7);ctx.fill()}
 if(o.txt){ctx.font='bold 10px system-ui';ctx.textAlign='right';ctx.textBaseline='middle';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.7)';ctx.strokeText(o.txt,x+w-8,y+h/2+0.5);ctx.fillStyle='#fff';ctx.fillText(o.txt,x+w-8,y+h/2+0.5)}
 ctx.restore()}
function fancyBossName(txt,col,y,cx=W/2){ctx.save();ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font='900 14px system-ui';try{ctx.letterSpacing='2px'}catch(e){}ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.7)';ctx.lineJoin='round';ctx.strokeText(txt,cx,y);ctx.shadowColor=col;ctx.shadowBlur=10;ctx.fillStyle=col;ctx.fillText(txt,cx,y);ctx.restore()}
// ---- barras de ulti ----
function ultBarFrame(bx,by,bw,bh,th,hot){ // placa detrás de la barra (antes de rellenarla)
 const t=performance.now()/1000,col=th&&th.name?th.name:'#cfd6e4',R=bh/2;ctx.save();
 ctx.shadowColor=col;ctx.shadowBlur=hot?18+6*Math.sin(t*6):6;
 let g=ctx.createLinearGradient(0,by-4,0,by+bh+4);g.addColorStop(0,'#262a39');g.addColorStop(1,'#090a10');ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(bx-4,by-4,bw+8,bh+8,R+4);ctx.fill();ctx.shadowBlur=0;
 ctx.strokeStyle=col;ctx.globalAlpha=hot?0.95:0.5;ctx.lineWidth=2;ctx.stroke();ctx.globalAlpha=1;
 ctx.fillStyle='#05060a';ctx.beginPath();ctx.roundRect(bx,by,bw,bh,R);ctx.fill();ctx.restore()}
function ultBarClipStart(bx,by,bw,bh){ctx.save();ctx.beginPath();ctx.roundRect(bx,by,bw,bh,bh/2);ctx.clip()}
function ultBarClipEnd(bx,by,bw,bh,th,hot){ // cristal, marcas cada 25 % y brillo; cierra el recorte
 let g=ctx.createLinearGradient(0,by,0,by+bh);g.addColorStop(0,'rgba(255,255,255,.34)');g.addColorStop(0.5,'rgba(255,255,255,.05)');g.addColorStop(0.55,'rgba(0,0,0,.06)');g.addColorStop(1,'rgba(0,0,0,.36)');ctx.fillStyle=g;ctx.fillRect(bx,by,bw,bh);
 ctx.fillStyle='rgba(0,0,0,.35)';for(let i=1;i<4;i++)ctx.fillRect(bx+bw*i/4-1,by,2,bh);
 if(hot){const t=performance.now()/1000,sx=bx+((t*0.9)%1.5-0.25)*bw;g=ctx.createLinearGradient(sx-40,0,sx+40,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(0.5,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(sx-40,by,80,bh)}
 ctx.restore()}
