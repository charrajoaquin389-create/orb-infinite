// ================= ANIMACIÓN DE SUBIDA DE NIVEL =================
// lvFx(antes, ahora) la dispara giveXp (js/09). Sigue al jugador y no tapa la pantalla.
const LVFX_T=1.8;let lvfx=null;
function lvFx(from,to){
 lvfx={t:0,from:lvfx?lvfx.from:from,to};
 shake=Math.max(shake,7);burst(player.x,player.y,'#ffd54a',14);burst(player.x,player.y,'#ffffff',6)}
XH.upd.push(dt=>{if(lvfx&&((lvfx.t+=dt)>=LVFX_T||!player.health.alive))lvfx=null});
XH.rst.push(()=>{lvfx=null});
XH.und.push(()=>{if(!lvfx)return;const T=lvfx.t,a=1-soft((T-1.1)/0.7),x=player.x,y=player.y,r=player.r;
 ctx.save();ctx.translate(x,y);
 // dos ondas en el suelo y rayos que giran
 for(const d of[0,0.18]){const k=clamp01((T-d)/0.55);if(k>0&&k<1){ctx.strokeStyle=d?'rgba(255,255,255,'+(1-k)+')':'rgba(255,213,74,'+(1-k)+')';ctx.lineWidth=9*(1-k)+1;ctx.beginPath();ctx.ellipse(0,r*0.5,r+150*eOut(k),(r+150*eOut(k))*0.55,0,0,TAU);ctx.stroke()}}
 ctx.rotate(T*1.3);const R=r*(1.5+2.6*eOut(T/0.35));
 for(let i=0;i<10;i++){const g=i*TAU/10;poly([[0,0],[Math.cos(g-0.09)*R,Math.sin(g-0.09)*R],[Math.cos(g+0.09)*R,Math.sin(g+0.09)*R]],'rgba(255,213,74,'+0.2*a+')')}
 ctx.restore()});
XH.ovr.push(()=>{if(!lvfx)return;const T=lvfx.t,a=1-soft((T-1.3)/0.5),x=player.x,y=player.y,r=player.r;
 ctx.save();ctx.translate(x,y);ctx.lineCap='round';ctx.lineJoin='round';
 // columna de luz que sube y se afina
 const col=soft(T/0.12)*(1-soft((T-0.35)/0.45));
 if(col>0)for(const [w,al,c] of[[2.6,0.14,'255,200,60'],[1.6,0.25,'255,225,120'],[0.6,0.5,'255,255,235']]){ctx.fillStyle='rgba('+c+','+al*col+')';ctx.fillRect(-r*w*col/2,-260,r*w*col,260+r*0.6)}
 // flechas y chispas que ascienden
 for(let i=0;i<10;i++){const k=clamp01((T-i*0.07)/0.75);if(!k||k>=1)continue;const px=Math.sin(i*2.4)*r*(1.2+(i%3)*0.35),py=r-eOut(k)*(70+(i%4)*22),s=5+(i%3)*2;
  ctx.strokeStyle='rgba('+(i%2?'255,213,74':'255,255,255')+','+(1-k)+')';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(px-s,py+s*0.6);ctx.lineTo(px,py-s*0.4);ctx.lineTo(px+s,py+s*0.6);ctx.stroke()}
 // cartel con rebote y número que cambia
 const k=clamp01(T/0.35),pop=1+2.7*Math.pow(k-1,3)+1.7*Math.pow(k-1,2),ty=-r-52-soft(T/LVFX_T)*14,n=T<0.45?lvfx.from:lvfx.to,hit=clamp01(1-Math.abs(T-0.5)/0.14);
 ctx.globalAlpha=a;ctx.translate(0,ty);ctx.scale(pop,pop);ctx.textAlign='center';ctx.textBaseline='middle';
 const txt=(s,py,size,fill)=>{ctx.font='900 '+size+'px system-ui';ctx.lineWidth=size*0.22;ctx.strokeStyle='#3a2200';ctx.strokeText(s,0,py);ctx.fillStyle=fill;ctx.fillText(s,0,py)};
 txt('¡SUBISTE DE NIVEL!',-24,17,'#ffffff');
 txt(String(n),8,38*(1+0.55*hit),T<0.45?'#d8c48a':'#ffd54a');
 if(T>0.45&&T<0.85){const s=(T-0.45)/0.4;ctx.strokeStyle='rgba(255,240,180,'+(1-s)+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,8,22+s*34,0,TAU);ctx.stroke()}
 ctx.restore()});
