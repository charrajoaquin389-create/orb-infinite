// ---- RAYO ASESINO: habilidad [1] de Killua. Rayo en cadena que electrifica; si repite sobre un electrificado, descarga extra ----
const RAYO={cd:7,dmg:13,drop:1,jumps:5,range:380,hop:170,elec:9,extra:6};
let rayo={cd:0,p1:false,fx:[]};
function rayoReset(){rayo={cd:0,p1:false,fx:[]}}
function rayoNear(x,y,max,used){let best=null,bd=1e9;for(const e of enemies){if(!xhAlive(e)||used.has(e))continue;const d=Math.hypot(e.x-x,e.y-y);if(d<bd&&d<=max+e.r&&clearLine(x,y,e.x,e.y,4)){bd=d;best=e}}return best}
function rayoCast(){
 const used=new Set();let x=player.x,y=player.y,e=rayoNear(x,y,RAYO.range,used),i=0;
 if(!e)return; // sin objetivo no se gasta la habilidad
 while(e&&i<RAYO.jumps){
  used.add(e);const again=e.elecT>0,ex=e.x,ey=e.y;
  xhHit(e,RAYO.dmg-RAYO.drop*i,'#cfe0ff');
  if(again){xhHit(e,RAYO.extra,'#ffe066');rings.push({x:ex,y:ey,t:0,max:0.3,r0:6,r1:e.r+40,col:'255,224,102',w:6});burst(ex,ey,'#ffe066',10)}
  e.elecT=RAYO.elec;burst(ex,ey,'#bcd3ff',7);
  rayo.fx.push({x0:x,y0:y,x1:ex,y1:ey,t:-i*0.04});
  x=ex;y=ey;i++;e=rayoNear(x,y,RAYO.hop,used);
 }
 rayo.cd=RAYO.cd;shake=Math.max(shake,4);sfxHiss('highpass',2500,9000,0.25,0.18,1);sfxTone(1400,200,0.2,0.12,'sawtooth');
}
function rayoUpdate(dt){
 if(!player||!player.ki||!player.health.alive)return;
 const k=!!keys.Digit1,press=k&&!rayo.p1;rayo.p1=k;
 rayo.cd=Math.max(0,rayo.cd-dt*upCdr());
 for(const e of enemies)if(e.elecT>0)e.elecT-=dt;
 for(const f of rayo.fx)f.t+=dt;rayo.fx=rayo.fx.filter(f=>f.t<0.25);
 if(press&&rayo.cd<=0&&!player.ki.ult.ph)rayoCast();
}
function rayoDraw(){
 if(!player||!player.ki)return;
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 for(const e of enemies){ // electrificados: chispas alrededor
  if(!xhAlive(e)||!(e.elecT>0))continue;
  for(let i=0;i<3;i++){const a=Math.random()*6.283,b=a+0.9,R=e.r+5;teslaZap(e.x+Math.cos(a)*R,e.y+Math.sin(a)*R,e.x+Math.cos(b)*R,e.y+Math.sin(b)*R,1.8,'#dce8ff')}
 }
 for(const f of rayo.fx){if(f.t<0)continue;ctx.globalAlpha=1-f.t/0.25;teslaZap(f.x0,f.y0,f.x1,f.y1,9,'rgba(90,130,255,.55)');teslaZap(f.x0,f.y0,f.x1,f.y1,3,'#fff')}
 ctx.restore();
}
function rayoHud(){
 if(!player||!player.ki)return;
 if(cfg.touch){drawAbBtn(0,'RAYO',rayo.cd,RAYO.cd,'#8fb4ff',false);return}
 const x=W-70,y=H-70;
 ctx.save();ctx.fillStyle='rgba(10,12,18,.8)';ctx.beginPath();ctx.arc(x,y,34,0,7);ctx.fill();ctx.strokeStyle=rayo.cd<=0?'#8fb4ff':'#555e70';ctx.lineWidth=4;ctx.stroke();
 ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 11px system-ui';ctx.fillText(rayo.cd>0?rayo.cd.toFixed(1):'RAYO',x,y);ctx.fillText('[1]',x,y-44);ctx.restore();
}
XH.upd.push(rayoUpdate);XH.ovr.push(rayoDraw);XH.hud.push(rayoHud);XH.rst.push(rayoReset);
