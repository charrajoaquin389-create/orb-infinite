// ---- BROCHA (charId 'brocha'): básico = gota de pintura · [E] o botón COPIAR = copia el estilo del enemigo más cercano ----
(()=>{
const HUE=['#ff5d73','#ffb627','#3ddc97','#4cc9f0','#b388ff'];
const K={every:0.34,speed:760,range:520,r:9,dmg:12,copyR:420,dur:8,cd:12,trail:3,lazoCd:4,lazoDmg:45,margin:6,minArea:2500,stain:2.6,wide:17,drops:46};
const MOVES={bomba:'BOMBA (de jefes)',triple:'TRIPLE (de tiradores)',rafaga:'RÁFAGA (de rápidos)',pesado:'TRAZO PESADO (del resto)'};
const init=()=>({b:[],cd:0,move:'',t:0,cool:0,n:0,prev:false,tr:[],acc:0,lcool:0,stain:null,prev2:false,ult:{charge:0}});
const shot=(a,o)=>{const z=player.ext,v=o.speed||K.speed;z.b.push({x:player.x,y:player.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,left:K.range,r:o.r||K.r,dmg:o.dmg||K.dmg,col:HUE[z.n++%HUE.length],pierce:o.pierce,boom:o.boom,ult:o.ult,hs:new Set()})};
function copy(z){let best=null,bd=K.copyR;for(const e of enemies){const d=Math.hypot(e.x-player.x,e.y-player.y);if(xhAlive(e)&&d<bd){best=e;bd=d}}
 if(!best){sfxTone(200,140,0.1,0.06,'square');return}const t=best.t||{};
 z.move=t.boss?'bomba':t.ranged?'triple':t.speed>=150?'rafaga':'pesado';z.t=K.dur;z.cool=K.cd;
 rings.push({x:best.x,y:best.y,t:0,max:0.35,r0:best.r+26,r1:6,col:'255,255,255',w:4});rings.push({x:player.x,y:player.y,t:0,max:0.45,r0:10,r1:80,col:'179,136,255',w:7});
 for(const c of HUE)burst(player.x,player.y,c,4);sfxTone(400,1300,0.22,0.1,'triangle')}
function fire(z){const a=player.ang,m=z.move;
 if(m==='triple')for(const d of[-0.2,0,0.2])shot(a+d,{dmg:8});
 else if(m==='bomba')shot(a,{r:16,dmg:22,boom:80,speed:520});
 else if(m==='pesado')shot(a,{r:14,dmg:20,pierce:true});
 else shot(a,{dmg:m==='rafaga'?9:K.dmg});
 z.cd=m==='rafaga'?0.15:m==='bomba'?0.7:m==='pesado'?0.5:K.every;stats.shots++;sfxTone(700,350,0.07,0.06,'sine')}
function hit(z,e,s){if(xhHit(e,s.dmg,s.col)>0){stats.hits++;if(!s.ult)z.ult.charge=Math.min(100,z.ult.charge+4)}}
// ---- Trazo: tu recorrido pinta; al atarlo, todo lo encerrado recibe el baño de pintura ----
const shape=z=>z.tr.concat([{x:player.x,y:player.y}]);
function path(P){ctx.beginPath();P.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y))}
function caught(P){let a=0;for(let i=0,j=P.length-1;i<P.length;j=i++)a+=(P[j].x+P[i].x)*(P[j].y-P[i].y);if(P.length<3||Math.abs(a/2)<K.minArea)return[];
 return enemies.filter(e=>{if(!xhAlive(e))return false;let inside=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const p=P[i],q=P[j],dx=q.x-p.x,dy=q.y-p.y,k=Math.max(0,Math.min(1,((e.x-p.x)*dx+(e.y-p.y)*dy)/(dx*dx+dy*dy||1)));
  if(Math.hypot(e.x-p.x-k*dx,e.y-p.y-k*dy)<=e.r+K.margin)return true;if((p.y>e.y)!==(q.y>e.y)&&e.x<dx*(e.y-p.y)/dy+p.x)inside=!inside}return inside})}
function tie(z){const P=shape(z),list=caught(P);if(!list.length){z.lcool=0.5;sfxTone(220,150,0.1,0.06,'square');return}
 z.lcool=K.lazoCd;const col=HUE[z.n++%HUE.length];for(const e of list){hit(z,e,{dmg:K.lazoDmg,col});HUE.forEach(c=>burst(e.x,e.y,c,3))}
 z.stain=bake(P,col);z.tr=[];shake=Math.max(shake,8);hitStop=Math.max(hitStop,0.06);sfxHiss('lowpass',500,2500,0.25,0.18,1);sfxTone(300,1100,0.2,0.1,'triangle')}
function trail(z,dt){z.lcool=Math.max(0,z.lcool-dt*upCdr());if(z.stain&&(z.stain.t+=dt)>K.stain)z.stain=null;
 const k=!!(keys.KeyF||keys.Digit2||tj.b2>0);if(k&&!z.prev2&&z.lcool<=0)tie(z);z.prev2=k;
 if((z.acc+=dt)>=0.04){z.acc=0;const l=z.tr[z.tr.length-1];if(l&&Math.hypot(player.x-l.x,player.y-l.y)>120)z.tr=[];z.tr.push({x:player.x,y:player.y,age:0,w:0.75+Math.random()*0.5,drip:Math.random()<0.16?(Math.random()-0.5)*34:0})}
 for(const p of z.tr)p.age+=dt;while(z.tr.length&&z.tr[0].age>K.trail)z.tr.shift()}
const DARK={'#ff5d73':'#a3203f','#ffb627':'#a86200','#3ddc97':'#0f7a52','#4cc9f0':'#13678a','#b388ff':'#5a35a8'};
const ball=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
// La mancha se pinta UNA vez en un lienzo aparte: borde oscuro, cuerpo, salpicaduras y brillo
function bake(P,col){const xs=P.map(p=>p.x),ys=P.map(p=>p.y),m=90,x0=Math.min(...xs)-m,y0=Math.min(...ys)-m,cv=document.createElement('canvas');
 cv.width=Math.ceil(Math.max(...xs)-x0+m);cv.height=Math.ceil(Math.max(...ys)-y0+m);const g=cv.getContext('2d'),cx=xs.reduce((a,b)=>a+b)/P.length,cy=ys.reduce((a,b)=>a+b)/P.length;g.translate(-x0,-y0);g.lineJoin=g.lineCap='round';
 const edge=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],n=Math.max(1,Math.ceil(Math.hypot(q.x-p.x,q.y-p.y)/16));for(let j=0;j<n;j++)edge.push({x:p.x+(q.x-p.x)*j/n,y:p.y+(q.y-p.y)*j/n,r:7+Math.random()*11})}
 const drops=[];for(let i=0;i<(cfg.gfx==='low'?14:K.drops);i++){const e=edge[Math.random()*edge.length|0],d=Math.hypot(e.x-cx,e.y-cy)||1,far=12+Math.random()**2*56;drops.push({x:e.x+(e.x-cx)/d*far,y:e.y+(e.y-cy)/d*far,r:2+(1-far/70)*7*Math.random()})}
 const layer=(c,grow)=>{g.fillStyle=g.strokeStyle=c;g.beginPath();P.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();g.fill('evenodd');g.lineWidth=12+grow*2;g.stroke();for(const e of edge)ball(g,e.x,e.y,e.r+grow,c);for(const d of drops)ball(g,d.x,d.y,d.r+grow,c)};
 layer(DARK[col],4);layer(col,0);
 for(const e of edge)if(Math.random()<0.3)ball(g,e.x+(cx-e.x)*0.08-3,e.y+(cy-e.y)*0.08-3,e.r*0.28,'rgba(255,255,255,.6)');
 return{cv,x0,y0,cx,cy,t:0}}
function stroke(P,col){const W2=i=>K.wide*(P[i].w||1)*Math.min(1,0.2+i/P.length*1.6);
 const pass=(c,grow,k,dy)=>{ctx.strokeStyle=c;for(let i=1;i<P.length;i++){ctx.lineWidth=Math.max(1,W2(i)*k+grow);ctx.beginPath();ctx.moveTo(P[i-1].x,P[i-1].y+dy);ctx.lineTo(P[i].x,P[i].y+dy);ctx.stroke()}};
 pass(DARK[col],6,1,0);for(const p of P)if(p.drip){ball(ctx,p.x+p.drip*0.4,p.y+p.drip,6,DARK[col]);ball(ctx,p.x+p.drip*0.4,p.y+p.drip,4,col)}
 pass(col,0,1,0);pass('rgba(255,255,255,.45)',0,0.22,-3.5)}
function paint(){if(charId!=='brocha'||!player.ext||!player.health.alive)return;const z=player.ext,P=shape(z),col=HUE[z.n%HUE.length],list=z.lcool<=0?caught(P):[];ctx.save();ctx.lineCap=ctx.lineJoin='round';
 const S=z.stain;if(S){const k=Math.min(1,S.t/0.16),pop=0.82+0.18*(1-(1-k)**3);ctx.save();ctx.globalAlpha=0.5*Math.max(0,Math.min(1,(K.stain-S.t)/1.2));ctx.translate(S.cx,S.cy);ctx.scale(pop,pop);ctx.drawImage(S.cv,S.x0-S.cx,S.y0-S.cy);ctx.restore()}
 if(list.length){path(P);ctx.closePath();ctx.globalAlpha=0.24;ctx.fillStyle=col;ctx.fill('evenodd');ctx.globalAlpha=1;ctx.setLineDash([4,10]);ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.beginPath();ctx.moveTo(P[0].x,P[0].y);ctx.lineTo(player.x,player.y);ctx.stroke();ctx.setLineDash([])}
 stroke(P,col);
 ctx.strokeStyle='#fff';ctx.lineWidth=2.5;for(const e of list){ctx.beginPath();ctx.arc(e.x,e.y,e.r+8,0,7);ctx.stroke()}ctx.restore()}
XH.und.push(paint);
function update(dt){const z=player.ext,k=!!(keys.KeyE||keys.Digit1||tj.b1>0);
 z.cool=Math.max(0,z.cool-dt*upCdr());z.cd-=dt*upAtkSpeed();if(z.t>0&&(z.t-=dt)<=0)z.move='';
 if(k&&!z.prev&&z.cool<=0)copy(z);z.prev=k;
 trail(z,dt);
 if(mouse.down&&z.cd<=0)fire(z);
 if(z.ult.charge>=100&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight)){z.ult.charge=0;sfxUlt();shake=Math.max(shake,8);for(let i=0;i<20;i++)shot(i*6.283/20,{r:13,dmg:24,pierce:true,ult:true})}
 for(const s of z.b){const n=Math.ceil(Math.hypot(s.vx,s.vy)*dt/8),h=dt/n;
  for(let i=0;i<n&&s.left>0;i++){s.x+=s.vx*h;s.y+=s.vy*h;s.left-=Math.hypot(s.vx,s.vy)*h;
   let end=solidAt(s.x,s.y);
   for(const e of enemies){if(!xhAlive(e)||s.hs.has(e)||Math.hypot(e.x-s.x,e.y-s.y)>e.r+s.r)continue;s.hs.add(e);hit(z,e,s);if(!s.pierce){end=true;break}}
   if(end){s.left=0;burst(s.x,s.y,s.col,7);
    if(s.boom){rings.push({x:s.x,y:s.y,t:0,max:0.3,r0:8,r1:s.boom,col:'255,182,39',w:7});for(const e of enemies)if(xhAlive(e)&&!s.hs.has(e)&&Math.hypot(e.x-s.x,e.y-s.y)<s.boom+e.r)hit(z,e,s)}}}}
 z.b=z.b.filter(s=>s.left>0)}
const dot=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()};
function draw(){const z=player.ext;if(!player.health.alive)return;for(const s of z.b){ctx.globalAlpha=0.4;dot(s.x-s.vx*0.02,s.y-s.vy*0.02,s.r*0.7,s.col);ctx.globalAlpha=1;dot(s.x,s.y,s.r,s.col);dot(s.x-s.r*0.3,s.y-s.r*0.3,s.r*0.3,'#fff')}}
function orb(e,alpha){ctx.save();ctx.globalAlpha=alpha===undefined?1:alpha;dot(e.x,e.y,e.r,'#f1ead9');HUE.forEach((c,i)=>{const a=i*1.256+performance.now()/900;dot(e.x+Math.cos(a)*e.r*0.55,e.y+Math.sin(a)*e.r*0.55,e.r*0.22,c)});ctx.restore()}
function hud(){const z=player.ext,x=W/2,y=H-48;
 if(cfg.touch)drawAbBtn(0,z.t>0?Math.ceil(z.t)+'s':'COPIAR',z.cool,K.cd,'#b388ff',true);
 if(cfg.touch)drawAbBtn(1,'PINTAR',z.lcool,K.lazoCd,'#ff5d73',false);
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 13px system-ui';ctx.fillStyle='#fff';
 ctx.fillText(z.move?MOVES[z.move]+' · '+Math.ceil(z.t)+'s':z.cool>0?'Copiar en '+Math.ceil(z.cool)+'s':(cfg.touch?'Tocá COPIAR':'E: copiar'),x,y-18);
 if(!cfg.touch)ctx.fillText(z.lcool>0?'Pintar en '+Math.ceil(z.lcool)+'s':'F: pintar',x,y-36);
 ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(x-150,y,300,14);ctx.fillStyle=z.ult.charge>=100?'#ffb627':'#b388ff';ctx.fillRect(x-150,y,3*z.ult.charge,14);ctx.restore()}
regChar('brocha',{arma:'Gota de pintura',datos:{name:'Brocha',color:'#b388ff',hp:115,speed:245,w:{dmg:K.dmg,rate:0,speed:0,range:0,pellets:1,spread:0,r:0},
  ult:{name:'CUADRO FINAL',max:100,theme:{fill:'#b388ff',hot:['#fff','#ffb627'],name:'#e5d4ff',textFull:'#1d0b36'}}},
 init,update,draw,hud,orb,
 info:(V,S,UL,c)=>[V('media','Se adapta a lo que tenga enfrente.'),S('Gota de pintura','Disparos de colores a media distancia.'),S('Copiar','Con E o el botón copia el estilo del enemigo más cercano por 8 s.'),S('Trazo','Tu recorrido pinta. Con F o PINTAR lo cerrás y dañás a todo lo encerrado.'),UL(c.ult.name,'Se llena al golpear. Lanza pintura en todas direcciones.')]});
const _ab=abCount;abCount=()=>charId==='brocha'?2:_ab(); // botones táctiles: copiar y pintar
})();
