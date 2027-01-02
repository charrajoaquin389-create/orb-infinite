// ---- PROTOTIPO «LAZO» (solo zona de pruebas, sin arte). Borrá su <script> en index.html para sacarlo. ----
(()=>{
const L={trail:3,step:0.04,cd:3,dmg:45,margin:6,minArea:2500,range:420,fx:0.45}; // ajustes: s de rastro · recarga · daño · margen del borde · área mínima
let on=true,pts=[],acc=0,cool=0,flash=null;
const css='position:fixed;z-index:20;border-radius:50%;border:3px solid #7df9ff;color:#fff;background:#0b1a2acc;font:900 16px system-ui;touch-action:none;display:none';
const mk=(s,fn)=>{const b=document.createElement('button');b.style.cssText=css+';'+s;b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();fn()});document.body.appendChild(b);return b};
const btn=mk('right:14px;top:34%;width:84px;height:84px',tie);
const sw=mk('left:50%;top:8px;transform:translateX(-50%);border-radius:14px;padding:6px 14px;font-size:12px',()=>{on=!on;pts=[]});
addEventListener('keydown',e=>{if(e.code==='KeyF'&&!e.repeat)tie()});
const live=()=>mode==='test'&&scene==='play'&&!paused&&!over;
function area(P){let a=0;for(let i=0,j=P.length-1;i<P.length;j=i++)a+=(P[j].x+P[i].x)*(P[j].y-P[i].y);return Math.abs(a/2)}
function segDist(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,k=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p.x-a.x-k*dx,p.y-a.y-k*dy)}
function caught(P){if(P.length<3||area(P)<L.minArea)return[];return enemies.filter(e=>{if(!e.health.alive)return false;let inside=false;
 for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a.y>e.y)!==(b.y>e.y)&&e.x<(b.x-a.x)*(e.y-a.y)/(b.y-a.y)+a.x)inside=!inside;if(segDist(e,a,b)<=e.r+L.margin)return true}return inside})}
const shape=()=>pts.concat([{x:player.x,y:player.y}]);
function tie(){if(!on||!live()||cool>0)return;const P=shape(),hit=caught(P);cool=hit.length?L.cd:0.5;
 if(!hit.length){sfxTone(220,150,0.1,0.06,'square');return}
 for(const e of hit){e.health.damage(L.dmg);burst(e.x,e.y,'#7df9ff',8);if(dmgNums.length<55)dmgNums.push({x:e.x,y:e.y-24,n:L.dmg,t:0.9,color:'#7df9ff',sz:24})}
 flash={P,t:0};pts=[];shake=Math.max(shake,5+Math.min(6,hit.length));hitStop=Math.max(hitStop,0.05);sfxTone(300,1200,0.18,0.12,'sawtooth')}
const _up=update;update=function(rdt){
 if(mode!=='test'||!on)return _up.apply(this,arguments);
 const m={x:mouse.x,y:mouse.y,down:mouse.down};let best=null,bd=L.range; // disparo automático al más cercano
 if(!m.down&&charId!=='silbador')for(const e of enemies){const d=Math.hypot(e.x-player.x,e.y-player.y);if(e.health.alive&&d<bd){best=e;bd=d}}
 if(best){mouse.x=best.x-cam.x;mouse.y=best.y-cam.y;mouse.down=true}
 try{_up.apply(this,arguments)}finally{Object.assign(mouse,m)}
 cool=Math.max(0,cool-rdt);acc+=rdt;
 if(acc>=L.step){acc=0;const last=pts[pts.length-1];if(last&&Math.hypot(player.x-last.x,player.y-last.y)>120)pts=[];pts.push({x:player.x,y:player.y,age:0})}
 for(const p of pts)p.age+=rdt;while(pts.length&&pts[0].age>L.trail)pts.shift()};
function path(P){ctx.beginPath();P.forEach((p,i)=>i?ctx.lineTo(p.x-cam.x,p.y-cam.y):ctx.moveTo(p.x-cam.x,p.y-cam.y))}
const _dr=draw;draw=function(){_dr.apply(this,arguments);if(mode!=='test'||!on)return;const P=shape(),hit=caught(P);ctx.save();ctx.lineJoin=ctx.lineCap='round';
 if(P.length>2){path(P);ctx.closePath();ctx.fillStyle=hit.length?'rgba(125,249,255,.16)':'rgba(125,249,255,.05)';ctx.fill('evenodd');
  ctx.setLineDash([8,8]);ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(P[0].x-cam.x,P[0].y-cam.y);ctx.lineTo(player.x-cam.x,player.y-cam.y);ctx.stroke();ctx.setLineDash([]);
  path(P);ctx.strokeStyle='#7df9ff';ctx.lineWidth=4;ctx.stroke()}
 ctx.strokeStyle='#fff';ctx.lineWidth=2;for(const e of hit){ctx.beginPath();ctx.arc(e.x-cam.x,e.y-cam.y,e.r+8,0,7);ctx.stroke()}
 if(flash){const k=1-flash.t/L.fx;path(flash.P);ctx.closePath();ctx.globalAlpha=Math.max(0,k*k);ctx.fillStyle='#bffcff';ctx.fill('evenodd');ctx.strokeStyle='#fff';ctx.lineWidth=3+10*k;ctx.stroke()}
 ctx.restore()};
let prev=performance.now();
(function ui(now){const dt=Math.min(0.05,((now||prev)-prev)/1000);prev=now||prev;if(flash&&(flash.t+=dt)>=L.fx)flash=null;
 const test=mode==='test'&&scene==='play';if(!test){pts=[];cool=0;flash=null}
 sw.style.display=test?'block':'none';sw.textContent='Lazo: '+(on?'activado':'apagado');
 btn.style.display=test&&on?'block':'none';btn.textContent=cool>0?cool.toFixed(1):'ATAR';btn.style.opacity=cool>0?0.45:1;
 requestAnimationFrame(ui)})();
})();
