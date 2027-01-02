// ---- BROCHA (charId 'brocha'): básico = gota de pintura · [E] o botón COPIAR = copia el estilo del enemigo más cercano ----
(()=>{
const HUE=['#ff5d73','#ffb627','#3ddc97','#4cc9f0','#b388ff'];
const K={every:0.34,speed:760,range:520,r:9,dmg:12,copyR:420,dur:8,cd:12};
const MOVES={bomba:'BOMBA (de jefes)',triple:'TRIPLE (de tiradores)',rafaga:'RÁFAGA (de rápidos)',pesado:'TRAZO PESADO (del resto)'};
const init=()=>({b:[],cd:0,move:'',t:0,cool:0,n:0,prev:false,ult:{charge:0}});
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
function update(dt){const z=player.ext,k=!!(keys.KeyE||keys.Digit1||tj.b1>0);
 z.cool=Math.max(0,z.cool-dt*upCdr());z.cd-=dt*upAtkSpeed();if(z.t>0&&(z.t-=dt)<=0)z.move='';
 if(k&&!z.prev&&z.cool<=0)copy(z);z.prev=k;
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
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 13px system-ui';ctx.fillStyle='#fff';
 ctx.fillText(z.move?MOVES[z.move]+' · '+Math.ceil(z.t)+'s':z.cool>0?'Copiar en '+Math.ceil(z.cool)+'s':(cfg.touch?'Tocá COPIAR':'E: copiar'),x,y-18);
 ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(x-150,y,300,14);ctx.fillStyle=z.ult.charge>=100?'#ffb627':'#b388ff';ctx.fillRect(x-150,y,3*z.ult.charge,14);ctx.restore()}
regChar('brocha',{arma:'Gota de pintura',datos:{name:'Brocha',color:'#b388ff',hp:115,speed:245,w:{dmg:K.dmg,rate:0,speed:0,range:0,pellets:1,spread:0,r:0},
  ult:{name:'CUADRO FINAL',max:100,theme:{fill:'#b388ff',hot:['#fff','#ffb627'],name:'#e5d4ff',textFull:'#1d0b36'}}},
 init,update,draw,hud,orb,
 info:(V,S,UL,c)=>[V('media','Se adapta a lo que tenga enfrente.'),S('Gota de pintura','Disparos de colores a media distancia.'),S('Copiar','Con E o el botón copia el estilo del enemigo más cercano por 8 s.'),UL(c.ult.name,'Se llena al golpear. Lanza pintura en todas direcciones.')]});
const _ab=abCount;abCount=()=>charId==='brocha'?1:_ab(); // un botón táctil
})();
