// ---- TORRE TESLA: habilidad [1] del Mago eléctrico. No es una entidad: los enemigos no la ven ni la atacan ----
const TESLA={dur:10,cd:23,dmg:8};
let tesla={t:0,cd:0,shot:0,p1:false,x:0,y:0,bolt:null,age:0};
function teslaReset(){tesla={t:0,cd:0,shot:0,p1:false,x:0,y:0,bolt:null,age:0}}
function teslaUpdate(dt){
 if(!player||!player.st||!player.health.alive)return;
 const T=tesla,R=CHARS.storm.ray,k=!!keys.Digit1,press=k&&!T.p1;T.p1=k;
 T.cd=Math.max(0,T.cd-dt*upCdr());
 if(press&&T.cd<=0){T.t=TESLA.dur;T.cd=TESLA.cd;T.x=player.x;T.y=player.y;T.shot=0.35;T.age=0;T.bolt=null;sfxTone(200,900,0.3,0.15,'sawtooth');rings.push({x:T.x,y:T.y,t:0,max:0.4,r0:8,r1:60,col:'80,200,255',w:5})}
 if(T.bolt&&(T.bolt.t+=dt)>0.18)T.bolt=null;
 if(T.t<=0)return;
 T.t-=dt;T.age+=dt;T.shot=Math.max(0,T.shot-dt*upAtkSpeed());
 if(T.shot>0)return;
 let best=null,bd=1e9; // el enemigo visible más cercano a la torre, con el alcance del rayo del mago
 for(const e of enemies){if(!xhAlive(e))continue;const d=Math.hypot(e.x-T.x,e.y-T.y);if(d<bd&&d<=R.range+e.r&&clearLine(T.x,T.y,e.x,e.y,4)){bd=d;best=e}}
 if(!best)return;
 T.shot=1/R.rate;xhHit(best,TESLA.dmg,'#9fe8ff');burst(best.x,best.y,'#9fe8ff',7);
 T.bolt={x:best.x,y:best.y,t:0};sfxHiss('highpass',3000,8000,0.12,0.1,1);
}
function teslaZap(x0,y0,x1,y1,w,col){
 const n=9,dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1;ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x0,y0);
 for(let i=1;i<n;i++){const j=(Math.random()-0.5)*Math.min(26,L*0.18);ctx.lineTo(x0+dx*i/n-dy/L*j,y0+dy*i/n+dx/L*j)}
 ctx.lineTo(x1,y1);ctx.stroke();
}
function teslaDraw(){
 const T=tesla;if(!player||!player.st||(T.t<=0&&!T.bolt))return;
 const x=T.x,y=T.y,top=y-44,now=performance.now()/1000,up=Math.min(1,T.age/0.25),oval=(cy,rx,ry,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,cy,rx,ry,0,0,7);ctx.fill()};
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 if(T.t>0){
  ctx.globalAlpha=(T.t<2&&Math.sin(now*22)<0?0.35:0.82)*up; // translúcida: es invisible para los enemigos; parpadea al final
  oval(y+8,24,10,'rgba(0,0,0,.25)');oval(y+4,20,9,'#3a4256');oval(y,16,7,'#6b7690');
  ctx.fillStyle='#4a536b';ctx.fillRect(x-4,top,8,y-top);
  ctx.strokeStyle='#d98a3d';ctx.lineWidth=4;for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse(x,y-7-i*7,11-i,3.5,0,0,Math.PI);ctx.stroke()}
  const g=ctx.createRadialGradient(x,top,0,x,top,26);g.addColorStop(0,'rgba(240,252,255,1)');g.addColorStop(0.35,'rgba(80,200,255,.85)');g.addColorStop(1,'rgba(80,200,255,0)');oval(top,26,26,g);oval(top,9,9,'#dff6ff');
  for(let i=0;i<3;i++){const a=now*9+i*2.1;teslaZap(x,top,x+Math.cos(a)*20,top+Math.sin(a)*20,1.5,'#bff0ff')}
  ctx.strokeStyle='#5fd8ff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y+4,27,-1.571,-1.571+6.283*T.t/TESLA.dur);ctx.stroke(); // tiempo que le queda
 }
 if(T.bolt){const b=T.bolt;ctx.globalAlpha=1-b.t/0.18;teslaZap(x,top,b.x,b.y,8,'rgba(60,170,255,.55)');teslaZap(x,top,b.x,b.y,3,'#e8fbff')}
 ctx.restore();
}
function teslaHud(){
 if(!player||!player.st)return;const T=tesla;
 if(cfg.touch){drawAbBtn(0,'TORRE',T.cd,TESLA.cd,'#5fd8ff',T.t>0);return}
 const x=W-70,y=H-70,l=T.t>0?'ACTIVA '+Math.ceil(T.t):T.cd>0?T.cd.toFixed(1):'TORRE';
 ctx.save();ctx.fillStyle='rgba(10,12,18,.8)';ctx.beginPath();ctx.arc(x,y,34,0,7);ctx.fill();ctx.strokeStyle=T.cd<=0?'#5fd8ff':'#555e70';ctx.lineWidth=4;ctx.stroke();
 ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 11px system-ui';ctx.fillText(l,x,y);ctx.fillText('[1]',x,y-44);ctx.restore();
}
XH.upd.push(teslaUpdate);XH.ovr.push(teslaDraw);XH.hud.push(teslaHud);XH.rst.push(teslaReset);
