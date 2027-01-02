// ---- BROCHA (charId 'brocha'): básico = BROCHAZO animado (color de la paleta en cada disparo) · [E] o botón PINTAR = cerrar el Trazo. ULTI CUADRO FINAL = lluvia de pintura que queda en el piso. ----
(()=>{
const HUE=['#ff5d73','#ffb627','#3ddc97','#4cc9f0','#b388ff'];
const K={every:0.34,speed:760,range:520,r:9,dmg:12,trail:3,lazoCd:4,lazoDmg:45,margin:6,minArea:2500,stain:2.6,wide:17,drops:46};
// Ulti: dur = s tirando pintura · every = s entre goterones · range = alcance · fly = s en el aire · R = radio del charco · life = s en el piso · tick/dmg = daño cada cuánto
const CQ={dur:2.4,every:0.13,range:430,fly:0.5,R:46,life:6,tick:0.25,dmg:11,gain:4};
const init=()=>({globs:[],pools:[],b:[],fx:[],sp:[],cd:0,n:0,kick:0,tr:[],acc:0,lcool:0,stain:null,prev2:false,ult:{charge:0,ph:'',t:0,next:0,i:0}});
const hit=(e,d,col)=>{if(xhHit(e,d,col)>0){stats.hits++;const u=player.ext.ult;if(!u.ph)u.charge=Math.min(100,u.charge+CQ.gain);return true}return false};

// ---- Sprite del BROCHAZO: 8 cuadros en bucle por cada color de la paleta (se pintan una sola vez) ----
const CM={ss:2.5,x0:-140,y0:-34,w:165,h:68,R:13,n:8,fps:18,size:0.75,frames:{}};
const mix=(a,b,k)=>{const h=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),x=h(a),y=h(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('')};
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
// cerdas: [x,y inicial · control · punta · grosor · gota de la punta · cuánto flamea]
const LEN=[[5,-9, -3,-30, -30,-26, 8,2.8,1.6],[3,11, -6,25, -24,23, 6.5,2.3,1.6],[-14,-8, -40,-18, -74,-13, 6.5,2.5,3.6],
 [-26,0, -72,-4, -120,2, 7,3.2,4.6],[-24,6, -54,10, -102,13, 7.5,2.6,4.2],[-6,10, -28,20, -57,21, 5.5,2.5,3],
 [-34,-5, -62,-4, -92,-2, 3,1.4,3.5],[-8,-11, -22,-16, -44,-19, 3.5,1.9,2.4],[-2,9, -20,17, -40,14, 5,1.7,2.4]];
const DROPS=[[-56,-22,2.4],[-96,-16,1.7],[-108,15,2],[-66,27,2.1],[-34,-27,1.5],[-118,-5,1.5]];
function tongue(g,l,i,ph){const[x0,y0,cx,cy,x1,y1,w,rb,fl]=l,A=[],B=[],at=t=>{const u=1-t;return[u*u*x0+2*u*t*cx+t*t*(x1+Math.sin(ph+i*2.1)*fl*2.2),u*u*y0+2*u*t*cy+t*t*y1+Math.sin(t*5.2-ph+i*0.9)*fl*1.45*t]}; // la onda viaja de la cabeza a la cola
 for(let k=0;k<=18;k++){const t=k/18,[x,y]=at(t),[x2,y2]=at(t+0.02),d=Math.hypot(x2-x,y2-y)||1,h=w*(1-t)**1.05+1.1,nx=(y2-y)/d*h,ny=(x2-x)/d*h;
  A.push([x-nx,y+ny]);B.push([x+nx,y-ny])}
 g.beginPath();A.concat(B.reverse()).forEach((q,k)=>k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();
 const[ex,ey]=at(1),[px,py]=at(0.9);return()=>{g.beginPath();g.ellipse(ex,ey,rb*1.35,rb,Math.atan2(ey-py,ex-px),0,7)}}
function body(g){g.beginPath();g.moveTo(CM.R+1,0);g.bezierCurveTo(CM.R,-9,8,-14,-3,-13);g.bezierCurveTo(-12,-10,-18,-14,-30,-9);g.bezierCurveTo(-36,-7,-40,-6,-50,-3);
 g.lineTo(-34,1);g.lineTo(-48,6);g.bezierCurveTo(-30,9,-16,11,-6,15);g.bezierCurveTo(7,16,CM.R+2,9,CM.R+1,0);g.closePath()}
function silueta(g,ph,grow,col){g.lineJoin=g.lineCap='round';g.fillStyle=g.strokeStyle=col;const put=()=>{g.fill();if(grow){g.lineWidth=grow*2;g.stroke()}};
 LEN.forEach((l,i)=>{const tip=tongue(g,l,i,ph);put();tip();put()});body(g);put()}
function bakeStroke(col,f){const ph=f/CM.n*6.283,dark=DARK[col],mid=mix(col,dark,0.45),light=mix(col,'#ffffff',0.5),pale=mix(col,'#ffffff',0.82),
  cvs=()=>{const c=document.createElement('canvas');c.width=CM.w*CM.ss;c.height=CM.h*CM.ss;const g=c.getContext('2d');g.scale(CM.ss,CM.ss);g.translate(-CM.x0,-CM.y0);g.lineCap='round';return[c,g]};
 const[paint,g]=cvs();silueta(g,ph,0,col);g.globalCompositeOperation='source-atop';
 // pasadas de la brocha: franjas largas de sombra y luz que siguen el trazo
 const pass=(x0,y0,cx,cy,x1,y1,w,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(cx,cy-w/2,x1,y1);g.quadraticCurveTo(cx,cy+w/2,x0,y0);g.fill()};
 const wob=k=>Math.sin(ph+k)*3;
 pass(6,6,-34,11+wob(1),-108,12,12,mid);pass(2,-9,-26,-17+wob(2),-70,-9,9,mid);pass(-6,1,-46,2+wob(3),-112,3,6,dark);
 pass(12,-3,-22,-7+wob(4),-94,-1,7,light);pass(6,-23,-10,-27,-28,-25,5,light);pass(2,20,-8,22,-22,22,3.5,light);pass(6,11,-16,14+wob(5),-52,19,3,light);
 // cerdas: pocas hebras curvas y suaves que corren hacia atrás cuadro a cuadro
 const s=rng(99),TONE=[light,mid,pale,mid];
 for(let i=0;i<15;i++){const y=(i/14-0.5)*27+(s()-0.5)*3,x=9-s()*14,len=30+s()*30,gap=12+s()*16;g.strokeStyle=TONE[i%4];g.globalAlpha=0.8;g.lineWidth=0.5+s()*0.8;g.setLineDash([len,gap]);g.lineDashOffset=-f/CM.n*(len+gap);
  g.beginPath();g.moveTo(x,y*0.6);g.bezierCurveTo(-22,y*1.05+wob(i*0.5),-62,y*0.35-wob(i*0.5),-122,y*0.25+wob(2));g.stroke()}
 g.globalAlpha=1;g.setLineDash([]);
 // cabeza: la carga de pintura, con su remolino
 const arc=(r,a0,a1,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(0,0,r,a0,a1);g.stroke()},spin=Math.sin(ph)*0.14;
 arc(11.5,0.35+spin,1.8+spin,3.4,dark);arc(9.6,-1.35+spin,0.2+spin,2.6,pale);arc(5.8,-2+spin,-0.2+spin,1.7,light);arc(6.5,0.7+spin,2.1+spin,1.5,mid);
 g.fillStyle='#fff';g.beginPath();g.ellipse(6,-6,3.2,1.6,0.7,0,7);g.fill();
 // borde oscuro + relleno
 const[cv,o]=cvs();silueta(o,ph,1.8,dark);o.save();o.setTransform(1,0,0,1,0,0);o.drawImage(paint,0,0);o.restore();
 // pincel seco: un par de hebras separadas en la punta de la cola
 o.globalCompositeOperation='destination-out';o.strokeStyle='#000';const d=rng(7);
 for(let i=0;i<4;i++){const y=(i-1.5)*4.6,x=-66-d()*22,len=14+d()*16;o.lineWidth=0.5+d()*0.6;o.setLineDash([len,10+d()*10]);o.lineDashOffset=-f/CM.n*(len+14);
  o.beginPath();o.moveTo(x,y*0.5);o.quadraticCurveTo(x-22,y*0.7+wob(i),-128,y*0.8);o.stroke()}
 o.setLineDash([]);o.globalCompositeOperation='source-over';
 // gotas que se desprenden y quedan atrás (bucle sin salto)
 DROPS.forEach(([x,y,r],i)=>{const k=(f/CM.n+i/DROPS.length)%1,dx=x-k*18+9,dy=y*(1+k*0.12),rr=r*Math.min(1,k*5)*(1-k*0.75);
  o.fillStyle=dark;o.beginPath();o.ellipse(dx,dy,rr*1.9+0.9,rr+0.9,0,0,7);o.fill();o.fillStyle=col;o.beginPath();o.ellipse(dx,dy,rr*1.9,rr,0,0,7);o.fill()});
 return cv}
const frames=col=>CM.frames[col]||(CM.frames[col]=Array.from({length:CM.n},(_,f)=>bakeStroke(col,f)));

// ---- Disparo, salpicaduras y manchas ----
function drop(z,x,y,a,v,r,life,col){if(z.fx.length>=Math.round(110*Q.p))return;const c=[Math.random()<0.25?mix(col,'#ffffff',0.45):col,DARK[col]];z.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r,t:0,max:life,c})}
function fire(z){const a=player.ang;z.b.push({x:player.x,y:player.y,a,vx:Math.cos(a)*K.speed,vy:Math.sin(a)*K.speed,left:K.range,age:0,emit:0,flip:z.n%2?-1:1,seed:z.n,col:HUE[z.n++%HUE.length]});
 const col=z.b[z.b.length-1].col;
 z.cd=K.every;z.kick=0.12;stats.shots++;
 const mx=player.x+Math.cos(a)*(player.r+4),my=player.y+Math.sin(a)*(player.r+4);
 for(let i=0;i<Math.round(6*Q.p);i++)drop(z,mx,my,a+(Math.random()-0.5)*1.5,90+Math.random()*190,1.4+Math.random()*2,0.14+Math.random()*0.14,col);
 if(sfxOk('brshot',60)){sfxHiss('bandpass',1700,420,0.11,0.13,1.3);sfxTone(560,210,0.09,0.055,'sine')}}
// impacto: corona de pintura + gotas hacia adelante + mancha en el piso
function splash(z,x,y,a,strong,col){
 const T=[];for(let i=0;i<9;i++){const d=(i-4)*0.55+(Math.random()-0.5)*0.35;T.push({a:a+d,l:(strong?32:23)*(1-Math.abs(d)/4)*(0.7+Math.random()*0.6),w:3.5+Math.random()*3,c:[i%3?col:mix(col,'#ffffff',0.45),DARK[col]]})}
 z.fx.push({crown:T,x,y,t:0,max:0.2});
 for(let i=0;i<Math.round((strong?13:8)*Q.p);i++)drop(z,x,y,a+(Math.random()-0.5)*2.4,110+Math.random()*260,1.6+Math.random()*2.8,0.22+Math.random()*0.22,col);
 const bl=[];for(let i=0;i<11;i++){const d=a+(Math.random()-0.5)*2.6,far=i<3?Math.random()*6:8+Math.random()*26;bl.push({x:Math.cos(d)*far,y:Math.sin(d)*far,r:i<3?8+Math.random()*4:1.8+Math.random()*4.5,c:i%3?col:mix(col,DARK[col],0.4)})}
 z.sp.push({x,y,t:0,max:1.5,bl});while(z.sp.length>(Q.p<1?5:12))z.sp.shift();
 rings.push({x,y,t:0,max:0.22,r0:5,r1:strong?34:24,col:[1,3,5].map(i=>parseInt(col.slice(i,i+2),16)).join(),w:3});
 if(sfxOk('brhit',55)){sfxHiss('lowpass',2800,320,0.15,0.17,1);sfxTone(210,75,0.13,0.08,'sine')}}
function shots(z,dt){
 for(const s of z.b){const n=Math.ceil(K.speed*dt/8)||1,h=dt/n;s.age+=dt;
  for(let i=0;i<n&&s.left>0;i++){s.x+=s.vx*h;s.y+=s.vy*h;s.left-=K.speed*h;
   let end=solidAt(s.x,s.y),foe=false;
   for(const e of enemies){if(!xhAlive(e)||Math.hypot(e.x-s.x,e.y-s.y)>e.r+K.r)continue;foe=hit(e,K.dmg,s.col);end=true;break}
   if(end){s.end=true;s.left=0;splash(z,s.x,s.y,s.a,foe,s.col);if(foe){shake=Math.max(shake,2.5);hitStop=Math.max(hitStop,0.018)}}}
  if(s.left>0){s.emit+=dt;while(s.emit>0.028){s.emit-=0.028;const back=30+Math.random()*60,side=(Math.random()-0.5)*20;
     if(K.range-s.left>back)drop(z,s.x-Math.cos(s.a)*back-Math.sin(s.a)*side,s.y-Math.sin(s.a)*back+Math.cos(s.a)*side,s.a,40+Math.random()*90,1+Math.random()*2,0.16+Math.random()*0.18,s.col)}}
  else if(!s.end){for(let i=0;i<Math.round(7*Q.p);i++)drop(z,s.x,s.y,s.a+(Math.random()-0.5)*0.9,120+Math.random()*220,1.5+Math.random()*2.2,0.18+Math.random()*0.15,s.col)}}
 z.b=z.b.filter(s=>s.left>0);
 for(const p of z.fx){p.t+=dt;if(!p.crown){const k=Math.exp(-5*dt);p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=k;p.vy*=k}}
 z.fx=z.fx.filter(p=>p.t<p.max);
 for(const p of z.sp)p.t+=dt;z.sp=z.sp.filter(p=>p.t<p.max)}
function floor(){if(charId!=='brocha'||!player.ext)return;ctx.save();
 for(const s of player.ext.sp){const k=Math.min(1,s.t/0.09),pop=1-(1-k)**3;ctx.globalAlpha=0.42*Math.min(1,(s.max-s.t)/0.7);
  for(const b of s.bl){ctx.fillStyle=b.c;ctx.beginPath();ctx.arc(s.x+b.x*pop,s.y+b.y*pop,b.r*(0.5+0.5*pop),0,7);ctx.fill()}}
 ctx.restore()}
// ---- Trazo: tu recorrido pinta; al atarlo, todo lo encerrado recibe el baño de pintura ----
const shape=z=>z.tr.concat([{x:player.x,y:player.y}]);
function path(P){ctx.beginPath();P.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y))}
function caught(P){let a=0;for(let i=0,j=P.length-1;i<P.length;j=i++)a+=(P[j].x+P[i].x)*(P[j].y-P[i].y);if(P.length<3||Math.abs(a/2)<K.minArea)return[];
 return enemies.filter(e=>{if(!xhAlive(e))return false;let inside=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const p=P[i],q=P[j],dx=q.x-p.x,dy=q.y-p.y,k=Math.max(0,Math.min(1,((e.x-p.x)*dx+(e.y-p.y)*dy)/(dx*dx+dy*dy||1)));
  if(Math.hypot(e.x-p.x-k*dx,e.y-p.y-k*dy)<=e.r+K.margin)return true;if((p.y>e.y)!==(q.y>e.y)&&e.x<dx*(e.y-p.y)/dy+p.x)inside=!inside}return inside})}
function tie(z){const P=shape(z),list=caught(P);if(!list.length){z.lcool=0.5;sfxTone(220,150,0.1,0.06,'square');return}
 z.lcool=K.lazoCd;const col=HUE[z.n++%HUE.length];for(const e of list){hit(e,K.lazoDmg,col);HUE.forEach(c=>burst(e.x,e.y,c,3))}
 z.stain=bake(P,col);z.tr=[];shake=Math.max(shake,8);hitStop=Math.max(hitStop,0.06);sfxHiss('lowpass',500,2500,0.25,0.18,1);sfxTone(300,1100,0.2,0.1,'triangle')}
function trail(z,dt){z.lcool=Math.max(0,z.lcool-dt*upCdr());if(z.stain&&(z.stain.t+=dt)>K.stain)z.stain=null;
 const k=!!(keys.KeyE||keys.Digit1||tj.b1>0);if(k&&!z.prev2&&z.lcool<=0)tie(z);z.prev2=k;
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
// ---- ULTI «CUADRO FINAL»: goterones en arco hacia donde apuntas; donde caen queda un charco que quema ----
const poolCv={};
function bakePool(col,v){const key=col+v;if(poolCv[key])return poolCv[key];
 const R=CQ.R,S=R*2+44,ss=2,c=document.createElement('canvas');c.width=c.height=S*ss;const g=c.getContext('2d'),rn=rng(31+v*977),dark=DARK[col];g.scale(ss,ss);g.translate(S/2,S/2);g.lineCap='round';
 const edge=Array.from({length:18},(_,i)=>{const a=i/18*6.283,d=R*(0.74+rn()*0.2);return{x:Math.cos(a)*d,y:Math.sin(a)*d,r:7+rn()*9}});
 const drops=Array.from({length:7},()=>{const a=rn()*6.283,d=R+7+rn()*11;return{x:Math.cos(a)*d,y:Math.sin(a)*d,r:1.6+rn()*3.4}});
 const layer=(fill,grow)=>{g.fillStyle=fill;g.beginPath();g.arc(0,0,R*0.76+grow,0,7);g.fill();for(const b of edge.concat(drops)){g.beginPath();g.arc(b.x,b.y,b.r+grow,0,7);g.fill()}};
 layer(dark,3);layer(col,0);
 // brochazos en remolino y brillos de pintura fresca
 const arc=(r,a,len,w,st)=>{g.strokeStyle=st;g.lineWidth=w;g.beginPath();g.arc((rn()-0.5)*8,(rn()-0.5)*8,r,a,a+len);g.stroke()};
 for(let i=0;i<5;i++)arc(R*(0.22+i*0.13),rn()*6.283,1.4+rn()*1.6,4+rn()*4,mix(col,dark,0.45));
 for(let i=0;i<6;i++)arc(R*(0.18+i*0.12),rn()*6.283,0.7+rn()*1.2,1.5+rn()*2.5,mix(col,'#ffffff',0.5));
 g.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<4;i++){g.beginPath();g.ellipse(-R*0.45+rn()*R*0.5,-R*0.5+rn()*R*0.4,4-i*0.7,2-i*0.3,-0.6,0,7);g.fill()}
 return poolCv[key]=c}
function aim(){ // en el celu, sin el stick de apuntar, va sola al enemigo más cercano
 if(cfg.touch&&tj.aid<0){let best=null,bd=CQ.range;for(const e of enemies){const d=Math.hypot(e.x-player.x,e.y-player.y);if(xhAlive(e)&&d<bd){best=e;bd=d}}if(best)return[best.x,best.y]}
 return[xhMx(),xhMy()]}
function cast(z){const u=z.ult;u.ph='on';u.charge=0;u.t=0;u.next=0.22;u.i=0;sfxUlt();shake=Math.max(shake,9);
 banner={t:1.6,max:1.6,text:'¡CUADRO FINAL!',col:'#e5d4ff'};
 HUE.forEach((c,i)=>{rings.push({x:player.x,y:player.y,t:0,max:0.3+i*0.07,r0:12,r1:70+i*22,col:[1,3,5].map(k=>parseInt(c.slice(k,k+2),16)).join(),w:5});burst(player.x,player.y,c,5)})}
function lob(z){const u=z.ult,[mx,my]=aim(),dx=mx-player.x,dy=my-player.y,d=Math.hypot(dx,dy)||1,k=Math.min(1,CQ.range/d),sa=Math.random()*6.283,sr=Math.sqrt(Math.random())*38;
 let x=player.x+dx*k+Math.cos(sa)*sr,y=player.y+dy*k+Math.sin(sa)*sr;
 for(let i=0;i<24&&solidAt(x,y);i++){x+=(player.x-x)*0.1;y+=(player.y-y)*0.1} // si apuntas a una pared, cae antes
 const col=HUE[u.i%HUE.length];z.globs.push({x0:player.x,y0:player.y,x,y,t:0,col,v:u.i%3,h:55+Math.hypot(x-player.x,y-player.y)*0.16});u.i++;z.kick=0.12;
 if(sfxOk('brlob',90)){sfxHiss('bandpass',900,300,0.14,0.14,1.1);sfxTone(240,520,0.12,0.05,'sine')}}
function ultimate(z,dt){const u=z.ult;
 if(!u.ph&&u.charge>=100&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight))cast(z);
 if(u.ph){u.t+=dt;u.next-=dt;while(u.next<=0&&u.t<CQ.dur){u.next+=CQ.every;lob(z)}if(u.t>=CQ.dur)u.ph=''}
 for(const q of z.globs){q.t+=dt;if(q.t>=CQ.fly){splash(z,q.x,q.y,Math.atan2(q.y-q.y0,q.x-q.x0),true,q.col);z.pools.push({x:q.x,y:q.y,col:q.col,v:q.v,t:0,rot:Math.random()*6.283});shake=Math.max(shake,3)}}
 z.globs=z.globs.filter(q=>q.t<CQ.fly);
 for(const q of z.pools)q.t+=dt;z.pools=z.pools.filter(q=>q.t<CQ.life);
 for(const e of enemies){if(e.brT>0)e.brT-=dt;if(e.brT>0||!xhAlive(e))continue;
  const q=z.pools.find(q=>Math.hypot(e.x-q.x,e.y-q.y)<CQ.R+e.r*0.4);if(!q)continue; // un solo daño aunque haya charcos encimados
  e.brT=CQ.tick;if(xhHit(e,CQ.dmg,q.col)>0)burst(e.x,e.y+e.r*0.6,q.col,4)}}
function pools(){if(charId!=='brocha'||!player.ext)return;const z=player.ext,u=z.ult,now=performance.now()/1000;ctx.save();
 if(u.ph&&u.t<0.6){ctx.fillStyle='rgba(12,6,30,'+0.34*(1-u.t/0.6)+')';ctx.fillRect(player.x-1100,player.y-800,2200,1600)} // oscurece el piso al lanzar
 for(const q of z.pools){const k=Math.min(1,q.t/0.24),pop=1+2.4*(k-1)**3+1.4*(k-1)**2,end=Math.min(1,(CQ.life-q.t)/1.1),sc=Math.max(0.01,pop*(0.7+0.3*end)*(1+0.025*Math.sin(now*3+q.rot))),S=CQ.R*2+44;
  ctx.save();ctx.translate(q.x,q.y);ctx.globalAlpha=0.86*end;ctx.scale(sc,sc);ctx.rotate(q.rot);ctx.drawImage(bakePool(q.col,q.v),-S/2,-S/2,S,S);ctx.restore();
  ctx.globalAlpha=end; // burbujas que crecen y revientan
  for(let i=0;i<(Q.p<1?1:3);i++){const t=now*0.9+i*0.37+q.rot,c=Math.floor(t),f=t-c,a=c*2.4+i*2.1+q.rot,d=CQ.R*(0.15+0.5*Math.abs(Math.sin(c*7.3+i))),bx=q.x+Math.cos(a)*d,by=q.y+Math.sin(a)*d,r=1.5+4.5*f;
   ctx.lineWidth=1.6;ctx.strokeStyle=mix(q.col,'#ffffff',0.65);ctx.beginPath();ctx.arc(bx,by,f<0.85?r:r*(1+(f-0.85)*5),0,7);if(f<0.85){ctx.fillStyle=q.col;ctx.fill()}ctx.stroke()}}
 ctx.globalAlpha=0.8;ctx.setLineDash([7,6]);ctx.lineWidth=2.5;for(const q of z.globs){ctx.strokeStyle=DARK[q.col];ctx.beginPath();ctx.arc(q.x,q.y,CQ.R*(0.5+0.5*q.t/CQ.fly),0,7);ctx.stroke()} // aviso de dónde cae
 ctx.restore()}
function globs(){const z=player.ext;ctx.save();
 for(const q of z.globs){const at=t=>{const k=Math.max(0,t/CQ.fly);return[q.x0+(q.x-q.x0)*k,q.y0+(q.y-q.y0)*k-Math.sin(k*3.1416)*q.h,k]};
  const[x,y,k]=at(q.t),[px,py]=at(q.t-0.03),dark=DARK[q.col],a=Math.atan2(y-py,x-px),r=10+3*Math.sin(k*3.1416);
  ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(q.x0+(q.x-q.x0)*k,q.y0+(q.y-q.y0)*k,r,r*0.45,0,0,7);ctx.fill();
  const blob=(bx,by,rx,ry)=>{ctx.fillStyle=dark;ctx.beginPath();ctx.ellipse(bx,by,rx+2,ry+2,a,0,7);ctx.fill();ctx.fillStyle=q.col;ctx.beginPath();ctx.ellipse(bx,by,rx,ry,a,0,7);ctx.fill()};
  for(let i=3;i>=1;i--){const[tx,ty]=at(q.t-i*0.045);blob(tx+Math.sin(q.t*40+i*2)*3,ty,r*(0.6-i*0.12),r*(0.55-i*0.12))}
  blob(x,y,r*1.3,r*(0.92+0.1*Math.sin(q.t*38)));ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(x-3,y-4,3.4,1.8,-0.6,0,7);ctx.fill()}
 ctx.restore()}

function update(dt){const z=player.ext;
 z.cd-=dt*upAtkSpeed();z.kick=Math.max(0,z.kick-dt);
 trail(z,dt);
 if(mouse.down&&z.cd<=0&&!z.ult.ph)fire(z);
 shots(z,dt);ultimate(z,dt)}
function draw(){const z=player.ext;if(!player.health.alive)return;ctx.save();ctx.lineCap='round';
 for(const s of z.b){const gone=K.range-s.left,sx=Math.min(1,0.2+gone/95),sy=1+0.3*Math.max(0,1-s.age/0.09),end=Math.min(1,0.35+s.left/90);
  ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.a);ctx.globalAlpha=end;ctx.scale(sx*CM.size,s.flip*sy*CM.size);
  ctx.drawImage(frames(s.col)[Math.floor(s.age*CM.fps+s.seed)%CM.n],CM.x0,CM.y0,CM.w,CM.h);ctx.restore()}
 for(const p of z.fx){const k=p.t/p.max;
  if(p.crown){const grow=1-(1-Math.min(1,k*1.8))**3;ctx.globalAlpha=1-k*k;
   for(const q of p.crown){const c=Math.cos(q.a),n=Math.sin(q.a),x0=p.x+c*q.l*k*0.7,y0=p.y+n*q.l*k*0.7,x1=p.x+c*q.l*grow,y1=p.y+n*q.l*grow;
    const w=q.w*(1-k*0.8),px=-n*w*0.6,py=c*w*0.6; // afinada al centro, gota gorda en la punta
    ctx.fillStyle=ctx.strokeStyle=q.c[1];ctx.lineWidth=2.4;
    ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo((x0+x1)/2+px*0.3,(y0+y1)/2+py*0.3,x1+px,y1+py);ctx.arc(x1,y1,w*0.6,q.a+1.5708,q.a-1.5708,true);ctx.quadraticCurveTo((x0+x1)/2-px*0.3,(y0+y1)/2-py*0.3,x0,y0);ctx.closePath();ctx.stroke();ctx.fillStyle=q.c[0];ctx.fill()}
   if(k<0.5){ctx.globalAlpha=1-k*2;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p.x,p.y,6+14*k,0,7);ctx.fill()}}
  else{const r=p.r*(1-k*k),a=Math.atan2(p.vy,p.vx),st=1+Math.min(1.8,Math.hypot(p.vx,p.vy)/120);if(r<0.3)continue;ctx.globalAlpha=1;
   for(const[col,add]of[[p.c[1],1.1],[p.c[0],0]]){ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(p.x,p.y,r*st+add,r+add,a,0,7);ctx.fill()}}}
 ctx.restore();globs()}
const dot=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()};
function orb(e,alpha){ctx.save();ctx.globalAlpha=alpha===undefined?1:alpha;
 const k=e===player&&player.ext?player.ext.kick/0.12:0; // retroceso al disparar
 if(k>0){ctx.translate(e.x-Math.cos(player.ang)*5*k,e.y-Math.sin(player.ang)*5*k);ctx.rotate(player.ang);ctx.scale(1-0.16*k,1+0.12*k);ctx.rotate(-player.ang);ctx.translate(-e.x,-e.y)}
 dot(e.x,e.y,e.r,'#f1ead9');HUE.forEach((c,i)=>{const a=i*1.256+performance.now()/900;dot(e.x+Math.cos(a)*e.r*0.55,e.y+Math.sin(a)*e.r*0.55,e.r*0.22,c)});
 if(e===player&&player.ext&&player.ext.ult.ph)HUE.forEach((c,i)=>{const a=i*1.256+performance.now()/130;for(let j=0;j<4;j++){const b=a-j*0.22,d=e.r+11;dot(e.x+Math.cos(b)*d,e.y+Math.sin(b)*d,5.5-j*1.1,j?c:DARK[c]);if(!j)dot(e.x+Math.cos(b)*d,e.y+Math.sin(b)*d,4,c)}});
 ctx.restore()}
function hud(){const z=player.ext,u=z.ult;
 drawChargeBar(CHARS.brocha.ult,u.ph?Math.min(99,100*(1-u.t/CQ.dur)):u.charge);
 if(cfg.touch){drawAbBtn(0,'PINTAR',z.lcool,K.lazoCd,'#ff5d73',false);return}
 xhChip(z.lcool>0?null:'PINTAR',z.lcool,K.lazoCd,'#ff5d73')}
XH.und.push(pools);
XH.und.push(floor);
regChar('brocha',{arma:'Brochazo',datos:{name:'Brocha',color:'#b388ff',hp:115,speed:245,w:{dmg:K.dmg,rate:0,speed:0,range:0,pellets:1,spread:0,r:0},
  ult:{name:'CUADRO FINAL',max:100,theme:{fill:'#b388ff',hot:['#fff','#ffb627'],name:'#e5d4ff',textFull:'#1d0b36',
  paint:(x,y,w,h,pct,full)=>{const n=HUE.length,W1=w*pct;HUE.forEach((c,i)=>{const a=w*i/n;if(W1<=a)return;ctx.fillStyle=full&&Math.sin(performance.now()/110+i)>0.5?mix(c,'#ffffff',0.35):DARK[c];ctx.fillRect(x+a,y,Math.min(w/n,W1-a),h)})}}}},
 init:()=>{HUE.forEach(c=>{frames(c);for(let v=0;v<3;v++)bakePool(c,v)});return init()},update,draw,hud,orb,
 info:(V,S,UL)=>[V('media','Pelea a media distancia.'),{t:'Brochazo',d:'Mantén el clic y lanzas brochazos de colores hacia donde apuntas.'},
  {t:'Sin ayuda automática',d:'No tiene ningún poder que funcione solo.',soon:true},{t:'[1] Trazo',d:'Tu recorrido pinta. Con 1, E o PINTAR lo cierras y dañas a todo lo que quede encerrado.'},
  UL('CUADRO FINAL','Se llena al golpear. Tiras pintura hacia donde apuntas: queda en el piso un rato y daña a los que la pisan.')]});
const _ab=abCount;abCount=()=>charId==='brocha'?1:_ab(); // botón táctil: pintar
})();
