// ================= BARRA DE VIDA (HUD) =================
// Barra fija arriba a la izquierda, debajo de las monedas. Se engancha vía XH.hud (js/35).
const HPB={y:88,w:200,h:22};
const hpb={who:null,lag:1,hold:0,last:1,t:0}; // lag: trozo blanco que muestra el daño reciente
function drawHpBar(){
 const h=player.health,now=performance.now(),dt=Math.min(0.05,(now-hpb.t)/1000);hpb.t=now;
 const f=Math.max(0,Math.min(1,h.hp/h.max));
 if(hpb.who!==player){hpb.who=player;hpb.lag=hpb.last=f;hpb.hold=0} // partida o personaje nuevo
 if(f<hpb.last)hpb.hold=0.35;hpb.last=f;
 if(hpb.hold>0)hpb.hold-=dt;else hpb.lag=Math.max(f,hpb.lag-dt*0.8);
 if(f>hpb.lag)hpb.lag=f;
 const x=cfg.touch?64:14,y=HPB.y,w=HPB.w,H2=HPB.h;
 const col=f>0.5?'#3ecf6a':f>0.25?'#f0b429':'#e8394a';
 ctx.save();
 ctx.fillStyle='rgba(10,12,18,.75)';ctx.beginPath();ctx.roundRect(x-6,y-3,w+12,H2+6,8);ctx.fill();
 ctx.beginPath();ctx.roundRect(x,y,w,H2,5);ctx.clip();
 ctx.fillStyle='#2a1a22';ctx.fillRect(x,y,w,H2);
 ctx.fillStyle='#fff';ctx.fillRect(x,y,w*hpb.lag,H2);
 ctx.fillStyle=col;ctx.fillRect(x,y,w*f,H2);
 ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(x,y,w*f,H2*0.4); // brillo
 if(f<=0.25){ctx.fillStyle='rgba(255,255,255,'+(0.12+0.12*Math.sin(now/110))+')';ctx.fillRect(x,y,w*f,H2)} // vida baja: parpadea
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 14px system-ui';ctx.lineWidth=4;ctx.lineJoin='round';ctx.strokeStyle='rgba(0,0,0,.75)';
 const txt='❤ '+Math.ceil(h.hp)+' / '+Math.round(h.max);
 ctx.strokeText(txt,x+w/2,y+H2/2+1);ctx.fillStyle='#fff';ctx.fillText(txt,x+w/2,y+H2/2+1);
 ctx.restore();
}
XH.hud.push(drawHpBar);
