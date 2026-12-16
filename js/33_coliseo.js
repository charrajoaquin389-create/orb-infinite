// ======================================================================
// ---- COLISEO DE DESAFÍO ----
// Cada COL.every oleadas (Supervivencia normal) se abre un portal. Si entrás: COL.foes enemigos al azar (sin Grunt/Runner/Shooter)
// y después 1 jefe al azar (sin el Coloso básico ni el Meteorólogo). Si ganás: COL.prize monedas y un portal para volver.
// Si morís adentro, es derrota normal. Para probarlo sin jugar 5 oleadas: Zona de pruebas → botón «COLISEO».
// Se engancha envolviendo: updateWaves (js/10), update (js/03), reset (js/01), useMap y drawMap (js/02), drawCoins y drawCoinHud (js/03), panel de pruebas (js/11).

const COL={
 every:5,          // cada cuántas oleadas aparece el portal
 prize:20,         // monedas de premio
 foes:5,           // enemigos antes del jefe
 portalT:15,       // s que el portal queda abierto (si no entrás, empieza la siguiente oleada)
 gapSpawn:0.9,     // s entre un enemigo y el siguiente
 gapBoss:2.5       // s de pausa antes del jefe
};
const COL_FOES=['tank','brawler','boomer','cleric','exploder','mitosis','phantom','echo','leech','mimic','mortar','herald','impaler'];
const COL_BOSSES={pugil:'EL PÚGIL',devo:'EL DEVORADOR',spider:'LA TEJEDORA',matri:'LA MATRIARCA',road:'ROADHOG',twins:'LOS GEMELOS'};

// medidas de la arena (px desde el centro): octógono de 28x28 casillas con las esquinas cortadas, más 5 casillas de gradas
const CL={x:(MW>>1)*TS,y:(MH>>1)*TS,a:14*TS,c:22*TS,out:19*TS};
const CL_PIL=[[-7,-7],[7,-7],[-7,7],[7,7]];                       // columnas de piedra (centro, en casillas)
const CL_TRAP=[[-CL.a+58,0],[CL.a-58,0],[0,CL.a-52]];             // trampillas por donde salen los enemigos
let colPortal=null,colIn=false,colPhase='',colT=0,colSave=null,colArt=null,colCrowd=[];

// ---- mapa ----
function colBuildMap(){
 const g=new Uint8Array(MW*MH).fill(T_WALL),pt=new Uint8Array(MW*MH);
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
  const nx=Math.max(0,Math.abs((x+0.5)*TS-CL.x)-TS/2),ny=Math.max(0,Math.abs((y+0.5)*TS-CL.y)-TS/2);
  if(nx<CL.a&&ny<CL.a&&nx+ny<CL.c)g[y*MW+x]=T_GRASS}
 for(const[px,py]of CL_PIL)for(let j=-1;j<=0;j++)for(let i=-1;i<=0;i++)g[((MH>>1)+py+j)*MW+(MW>>1)+px+i]=T_WALL;
 const mm=buildMM(g,pt,{col:['#e09a66','#e09a66','#e09a66','#e09a66','#e09a66','#e09a66','#6b3a22','#e09a66'],pc:['#e09a66']});
 MAPS.coliseum={g,pt,bl:[],mm,ws:null,wl:null};
}
const _useMapCol=useMap;
useMap=function(m){
 if(m!=='coliseum')return _useMapCol(m);
 if(!MAPS.coliseum)colBuildMap();
 const M=MAPS.coliseum;activeMap=m;MAP=M.g;PATCH=M.pt;MM=M.mm;BL=[];
 if(!M.ws){M.ws=buildWalk(18);M.wl=buildWalk(30)}
 WS=M.ws;WL=M.wl;fpx=-1;
 AR={x0:CL.x-CL.out,y0:CL.y-CL.out,x1:CL.x+CL.out,y1:CL.y+CL.out};
};
function colKeepIn(o){ // nadie sale del octágono (empujones, saltos, teletransportes, crías que nacen pegadas a la pared)
 const dx=o.x-CL.x,dy=o.y-CL.y,lim=CL.a-o.r,dg=CL.c-o.r*1.414;
 let ax=Math.min(Math.abs(dx),lim),ay=Math.min(Math.abs(dy),lim);
 const ex=(ax+ay-dg)/2;if(ex>0){ax-=ex;ay-=ex}
 o.x=CL.x+(dx<0?-ax:ax);o.y=CL.y+(dy<0?-ay:ay);
}

// ---- dibujo de la arena (se pinta una sola vez en un canvas aparte) ----
function colOct(x,d){ // camino del octógono, agrandado d px hacia afuera
 const a=CL.a+d,k=CL.c+d*1.414-a,P=[[a,-k],[a,k],[k,a],[-k,a],[-a,k],[-a,-k],[-k,-a],[k,-a]];
 x.beginPath();P.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0],p[1]));x.closePath();return P;
}
function colPaint(){
 const S=CL.out*2,rnd=lcg(4242);
 colArt=mk(S,S,x=>{
  x.translate(CL.out,CL.out);
  x.fillStyle='#5a2f1c';x.fillRect(-CL.out,-CL.out,S,S);
  // gradas de madera: anillos escalonados con tablones
  for(let d=186,i=0;d>26;d-=32,i++){colOct(x,d);x.fillStyle=i%2?'#a85d37':'#94502f';x.fill();x.strokeStyle='#45220f';x.lineWidth=4;x.stroke()}
  for(let d=186;d>26;d-=32){const P=colOct(x,d-16);x.lineWidth=2;x.strokeStyle='rgba(60,28,12,.7)';
   for(let s=0;s<8;s++){const[ax,ay]=P[s],[bx,by]=P[(s+1)%8],L=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/L,uy=(by-ay)/L;
    for(let t=10+rnd()*30;t<L;t+=26+rnd()*34){const px=ax+ux*t,py=ay+uy*t;x.beginPath();x.moveTo(px-uy*15,py+ux*15);x.lineTo(px+uy*15,py-ux*15);x.stroke()}}}
  // suelo de arena con luz al centro, manchas y cuadrícula suave
  colOct(x,0);const g=x.createRadialGradient(0,0,40,0,0,CL.a*1.25);g.addColorStop(0,'#fbbd80');g.addColorStop(0.55,'#e59c69');g.addColorStop(1,'#bd7552');x.fillStyle=g;x.fill();
  x.save();colOct(x,0);x.clip();
  for(let i=0;i<520;i++){const px=(rnd()*2-1)*CL.a,py=(rnd()*2-1)*CL.a;x.fillStyle=rnd()<0.75?'rgba(120,55,30,.07)':'rgba(255,225,180,.09)';x.beginPath();x.ellipse(px,py,4+rnd()*22,3+rnd()*14,rnd()*3.14,0,7);x.fill()}
  x.strokeStyle='rgba(95,45,22,.13)';x.lineWidth=1;
  for(let v=-CL.a;v<=CL.a;v+=TS){x.beginPath();x.moveTo(v,-CL.a);x.lineTo(v,CL.a);x.moveTo(-CL.a,v);x.lineTo(CL.a,v);x.stroke()}
  x.restore();
  // empalizada de estacas apuntando hacia adentro
  colOct(x,13);x.strokeStyle='#4a2816';x.lineWidth=26;x.stroke();
  {const P=colOct(x,25);x.lineWidth=1.6;x.lineJoin='round';
   for(let s=0;s<8;s++){const[ax,ay]=P[s],[bx,by]=P[(s+1)%8],L=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/L,uy=(by-ay)/L,nx=-uy,ny=ux,n=Math.round(L/13); // (nx,ny) apunta al centro
    for(let i=0;i<n;i++){const t=(i+0.5)*L/n,px=ax+ux*t,py=ay+uy*t,h=21+rnd()*4;
     x.beginPath();x.moveTo(px-ux*5.5,py-uy*5.5);x.lineTo(px-ux*4+nx*h*0.6,py-uy*4+ny*h*0.6);x.lineTo(px+nx*h,py+ny*h);x.lineTo(px+ux*4+nx*h*0.6,py+uy*4+ny*h*0.6);x.lineTo(px+ux*5.5,py+uy*5.5);x.closePath();
     x.fillStyle=rnd()<0.5?'#d9a066':'#c4874f';x.fill();x.strokeStyle='#3a1d0e';x.stroke()}}
   colOct(x,26);x.strokeStyle='#6e5138';x.lineWidth=6;x.stroke()}
  // portón principal (arriba) y escaleras a los lados y abajo
  x.fillStyle='#2b170c';x.fillRect(-92,-CL.a-108,184,110);
  for(const s of[-1,1]){x.fillStyle='#6b6a4a';x.fillRect(s<0?-84:2,-CL.a-100,82,98);x.strokeStyle='#2f2b1c';x.lineWidth=3;x.strokeRect(s<0?-84:2,-CL.a-100,82,98);
   x.lineWidth=2;for(let v=-CL.a-82;v<-CL.a-4;v+=20){x.beginPath();x.moveTo(s<0?-84:2,v);x.lineTo(s<0?-2:84,v);x.stroke()}
   x.fillStyle='#2f2b1c';x.beginPath();x.arc(s*14,-CL.a-50,5,0,7);x.fill()}
  const stairs=(px,py,a)=>{x.save();x.translate(px,py);x.rotate(a);x.fillStyle='#8d8560';x.fillRect(-32,0,64,104);x.strokeStyle='#3d3822';x.lineWidth=2.5;for(let v=0;v<=104;v+=13){x.beginPath();x.moveTo(-32,v);x.lineTo(32,v);x.stroke()}x.strokeRect(-32,0,64,104);x.restore()};
  stairs(-CL.a-30,0,Math.PI/2);stairs(CL.a+30,0,-Math.PI/2);stairs(0,CL.a+30,0);
  // trampillas
  for(const[px,py]of CL_TRAP){x.fillStyle='rgba(60,25,10,.35)';x.fillRect(px-26,py-26,52,52);x.fillStyle='#a5663c';x.fillRect(px-22,py-22,44,44);x.strokeStyle='#4a2410';x.lineWidth=3;x.strokeRect(px-22,py-22,44,44);
   x.lineWidth=2;for(let v=-11;v<=11;v+=11){x.beginPath();x.moveTo(px-20,py+v);x.lineTo(px+20,py+v);x.stroke()}
   x.fillStyle='#3a2a20';x.beginPath();x.arc(px,py,4,0,7);x.fill()}
  // columnas de piedra (tapan las 2x2 casillas sólidas)
  for(const[tx,ty]of CL_PIL){const px=tx*TS,py=ty*TS;
   x.fillStyle='rgba(50,22,10,.35)';x.fillRect(px-31,py-28,70,70);
   x.fillStyle='#8f8a85';x.fillRect(px-32,py-32,64,64);x.strokeStyle='#2c2826';x.lineWidth=3;x.strokeRect(px-32,py-32,64,64);
   const F=[['#c9c5bf',[-31,-31,31,-31,18,-18,-18,-18]],['#77716c',[31,31,-31,31,-18,18,18,18]],['#b3aea8',[-31,-31,-18,-18,-18,18,-31,31]],['#86807a',[31,-31,18,-18,18,18,31,31]]];
   for(const[col,p]of F){x.fillStyle=col;x.beginPath();x.moveTo(px+p[0],py+p[1]);for(let i=2;i<8;i+=2)x.lineTo(px+p[i],py+p[i+1]);x.closePath();x.fill();x.stroke()}
   x.fillStyle='#a8a29c';x.fillRect(px-18,py-18,36,36);x.strokeRect(px-18,py-18,36,36)}
 });
 // público: figuritas repartidas en las gradas (sin tapar portón ni escaleras)
 const cols=['#f2f0ea','#a8e0d8','#f2d457','#c9bfb4','#8fb7c9','#d99a8a'];colCrowd=[];
 for(let d=58;d<=170;d+=36){const a=CL.a+d,k=CL.c+d*1.414-a,P=[[a,-k],[a,k],[k,a],[-k,a],[-a,k],[-a,-k],[-k,-a],[k,-a]];
  for(let s=0;s<8;s++){const[ax,ay]=P[s],[bx,by]=P[(s+1)%8],L=Math.hypot(bx-ax,by-ay);
   for(let t=14+rnd()*26;t<L-10;t+=34+rnd()*30){const px=ax+(bx-ax)*t/L+(rnd()-0.5)*8,py=ay+(by-ay)*t/L+(rnd()-0.5)*8;
    if((py<0&&Math.abs(px)<108)||(py>0&&Math.abs(px)<48)||Math.abs(py)<48)continue;
    colCrowd.push({x:px,y:py,a:Math.atan2(-py,-px),col:cols[(rnd()*cols.length)|0],ph:rnd()*6.283,sp:3+rnd()*4})}}}
}
function colDrawMap(){
 if(!colArt)colPaint();
 const cx=Math.round(cam.x),cy=Math.round(cam.y),t=performance.now()/1000,cheer=colPhase==='won'?1:0.35;
 ctx.fillStyle='#2b170c';ctx.fillRect(cx-71,cy-71,W+142,H+142);
 ctx.drawImage(colArt,CL.x-CL.out,CL.y-CL.out);
 ctx.lineCap='round';
 for(const p of colCrowd){const X=CL.x+p.x,Y=CL.y+p.y;if(X<cx-40||X>cx+W+40||Y<cy-40||Y>cy+H+40)continue;
  const up=Math.max(0,Math.sin(t*p.sp+p.ph))*cheer,c=Math.cos(p.a),s=Math.sin(p.a);
  ctx.fillStyle='rgba(30,12,4,.3)';ctx.beginPath();ctx.ellipse(X+2,Y+4,10,7,0,0,7);ctx.fill();
  ctx.strokeStyle=p.col;ctx.lineWidth=3.5;ctx.beginPath();for(const sd of[-1,1]){ctx.moveTo(X-s*sd*6,Y+c*sd*6);ctx.lineTo(X-s*sd*(11+up*2)+c*up*9,Y+c*sd*(11+up*2)+s*up*9)}ctx.stroke(); // brazos que se agitan
  ctx.fillStyle=p.col;ctx.beginPath();ctx.ellipse(X,Y,6,9,p.a,0,7);ctx.fill();ctx.strokeStyle='#3a1d0e';ctx.lineWidth=1.2;ctx.stroke();
  ctx.fillStyle='#e7b48c';ctx.beginPath();ctx.arc(X+c*(2+up*2),Y+s*(2+up*2),4.5,0,7);ctx.fill();ctx.stroke()}
 ctx.lineCap='butt';
}
const _drawMapCol=drawMap;
drawMap=function(){return activeMap==='coliseum'?colDrawMap():_drawMapCol()};

// ---- portales ----
function colOpenPortal(x,y,kind){colPortal={x,y,kind,t:0,armed:false};rings.push({x,y,t:0,max:0.7,r0:8,r1:110,col:kind==='in'?'190,110,255':'110,235,255',w:6});if(sfxOk('colportal',300)){sfxTone(220,660,0.5,0.08,'triangle');sfxTone(330,990,0.6,0.04,'sine',0.08)}}
function colPortalNear(){ // un lugar libre y a la vista, a unos pasos del jugador
 for(let i=0;i<120;i++){const a=Math.random()*6.283,d=170+Math.random()*(i<60?80:200),x=player.x+Math.cos(a)*d,y=player.y+Math.sin(a)*d;
  if(freeSpot(x,y,40)&&clearLine(player.x,player.y,x,y,player.r))return{x,y}}
 return{x:player.x,y:player.y};
}
function colDrawPortal(){
 const p=colPortal;if(!p)return;const t=performance.now()/1000,k=Math.min(1,p.t/0.5),R=34*k,into=p.kind==='in',c=into?['#f0d0ff','#a24dff','#3b1070']:['#d8fbff','#2fd0e8','#0a4a66'];
 ctx.save();ctx.translate(p.x,p.y);
 const g=ctx.createRadialGradient(0,0,4,0,0,R*2.1);g.addColorStop(0,into?'rgba(162,77,255,.55)':'rgba(47,208,232,.55)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R*2.1,0,7);ctx.fill();
 ctx.fillStyle=c[2];ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.fill();
 ctx.lineCap='round';ctx.lineWidth=4;
 for(let i=0;i<5;i++){const a=t*3+i*1.2566;ctx.strokeStyle=i%2?c[0]:c[1];ctx.beginPath();for(let j=0;j<=10;j++){const q=j/10,r=R*q*0.92,an=a+q*3.2;ctx[j?'lineTo':'moveTo'](Math.cos(an)*r,Math.sin(an)*r)}ctx.stroke()}
 ctx.strokeStyle='#ffd54a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,R+2,0,7);ctx.stroke();
 ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font='bold 14px system-ui';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.75)';ctx.fillStyle=c[0];
 const txt=into?'COLISEO · '+Math.max(0,Math.ceil(wbt))+'s':'SALIR';ctx.strokeText(txt,0,-R-14);ctx.fillText(txt,0,-R-14);
 ctx.restore();
}
const _drawCoinsCol=drawCoins;
drawCoins=function(){colDrawPortal();_drawCoinsCol()};

const _drawCoinHudCol=drawCoinHud;
drawCoinHud=function(){
 _drawCoinHudCol();
 if(over)return;
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
 if(colIn){const left=wq.length+enemies.length;
  const txt=colPhase==='foes'?'COLISEO · ENEMIGOS: '+left:colPhase==='bosswait'?'COLISEO · SE ACERCA EL JEFE…':colPhase==='boss'?'COLISEO · JEFE':'COLISEO SUPERADO · ENTRÁ AL PORTAL PARA VOLVER';
  ctx.font='bold 14px system-ui';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.fillStyle='#ffd54a';ctx.strokeText(txt,W/2,100);ctx.fillText(txt,W/2,100); // debajo de las barras de jefe
 }
 const p=colPortal;
 if(p){const sx=p.x-cam.x,sy=p.y-cam.y;
  if(sx<20||sx>W-20||sy<20||sy>H-20){ // flecha en el borde si el portal quedó fuera de pantalla
   const a=Math.atan2(sy-H/2,sx-W/2),ex=clamp(sx,40,W-40),ey=clamp(sy,70,H-60);
   ctx.translate(ex,ey);ctx.rotate(a);ctx.fillStyle=p.kind==='in'?'#c58bff':'#7ef0ff';ctx.strokeStyle='#000';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(18,0);ctx.lineTo(-8,-12);ctx.lineTo(-2,0);ctx.lineTo(-8,12);ctx.closePath();ctx.stroke();ctx.fill()}
 }
 ctx.restore();
};

// ---- entrar, pelear, salir ----
function colClearFx(){ // lo que estaba en el aire o en el suelo no viaja por el portal
 for(const L of[bullets,ebullets,booms,zones,pops,hz,potions,rings,bolts,decals,halves,parts,kfx,ghosts,motes,vdFx,upOrbs,meteors,impSpikes,echoPend,ECHO.rec,wWarn])L.length=0;
 mortars=[];spReset();
}
function colPlace(x,y){
 player.x=x;player.y=y;player.vx=0;player.vy=0;
 if(player.cp){player.cp.x=x;player.cp.y=y-40}
 if(player.sv&&player.sv.g){player.sv.g.x=x+50;player.sv.g.y=y}
 cam.x=clamp(x-W/2,AR.x0,AR.x1-W);cam.y=clamp(y-H/2,AR.y0,AR.y1-H);
}
function colPick(list,n){const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)}
function colEnter(){
 if(colIn)return;
 colSave={map:activeMap,x:player.x,y:player.y,medkits,coins:coins.slice(),wave};
 colClearFx();enemies.length=0;coins.length=0;colPortal=null;medkits=[];
 if(mode==='test'){wave=COL.every;DMG_MUL=1+0.10*Math.floor((wave-1)/2)} // en la zona de pruebas se pelea como en la oleada 5
 useMap('coliseum');colPlace(CL.x,CL.y+150);
 colIn=true;colPhase='foes';colT=0.3;wq=colPick(COL_FOES,COL.foes);wst='fight';wHunt=true;wft=0;wMod=null;wModT=0;visK=0;meteorOn=false;
 fadeT=0.4;cdT=CD_TOTAL;cdLast=-1;mouse.down=false;
 banner={t:3,max:3,text:'COLISEO · PREMIO: '+COL.prize+' MONEDAS',col:'#ffd54a'};
}
function colExit(){
 const s=colSave;
 for(const c of coins.slice()){collectCoin(c)} // lo que quedó tirado adentro no se pierde
 coins.length=0;colClearFx();enemies.length=0;
 colIn=false;colPhase='';colPortal=null;colSave=null;
 useMap(s.map);medkits=s.medkits;for(const c of s.coins)coins.push(c);colPlace(s.x,s.y);
 fadeT=0.4;wq=[];wHunt=false;
 if(mode==='test'){wave=s.wave;DMG_MUL=1;wst='none';return}
 wst='break';wbt=5;
 banner={t:2,max:2,text:'DE VUELTA · SIGUE LA OLEADA '+(wave+1),col:'#6dff9c'};
}
function colMakeEnemy(k,t,x,y,hp,extra){
 return initEnemy(Object.assign({k,t,x,y,r:t.r,color:t.color,health:mkHealth(hp),atk:0,wander:Math.random()*6.283,wt:0,los:false,losT:Math.random()*0.2,sx:x,sy:y,sT:0.5,nudge:0,ndir:1,strafe:Math.random()<0.5?1:-1},extra));
}
function colSpawnFoe(k){ // mismas estadísticas que en una oleada, pero sale por una trampilla
 const n=wave,b=ENEMIES[k],t=Object.assign({},b,{speed:b.speed*Math.min(1.35,1+(n-1)*0.025),dmg:Math.round(b.dmg*(1+(n-1)*0.05))});
 const el=eliteRoll(k);if(el)eliteTune(t,el);
 const far=CL_TRAP.map(([x,y])=>({x:CL.x+x,y:CL.y+y})).sort((p,q)=>Math.hypot(q.x-player.x,q.y-player.y)-Math.hypot(p.x-player.x,p.y-player.y)).slice(0,2); // nunca por la trampilla que tenés al lado
 const p=far[(Math.random()*far.length)|0];
 const e=colMakeEnemy(k,t,p.x,p.y,Math.max(1,Math.round(t.hp*(1+(n-1)*0.12))),{atk:0.8});if(el)eliteInit(e,el);
 enemies.push(e);
 rings.push({x:p.x,y:p.y,t:0,max:0.5,r0:8,r1:54,col:'255,110,90',w:4});burst(p.x,p.y,'#c98a5a',10);
}
function colSpawnBoss(){
 const keys=Object.keys(COL_BOSSES),k=keys[(Math.random()*keys.length)|0],n=Math.max(1,Math.floor(wave/BOSS_EVERY)),list=k==='twins'?['twinC','twinR']:[k];
 list.forEach((q,i)=>{
  const t=ENEMIES[q],x=CL.x+(list.length>1?(i?90:-90):0),y=CL.y-CL.a+90; // entra por el portón de arriba
  enemies.push(colMakeEnemy(q,t,x,y,Math.round(t.hp*(1+0.4*(n-1))),{strafe:1}));
  rings.push({x,y,t:0,max:0.6,r0:t.r,r1:t.r+120,col:'255,77,141',w:7});burst(x,y,t.color,14);
 });
 banner={t:2.4,max:2.4,text:'¡JEFE DEL COLISEO: '+COL_BOSSES[k]+'!',col:'#ff4d8d'};shake=Math.max(shake,10);
}
function colWin(){
 colPhase='won';
 if(coinsOn()){coinBank+=COL.prize;runCoins+=COL.prize;saveCoins();coinFlash=performance.now();sfxCoin(2);
  dmgNums.push({x:player.x,y:player.y-40,n:'+'+COL.prize,t:1.6,color:'#ffd54a',sz:34})}
 banner={t:3,max:3,text:coinsOn()?'¡GANASTE! +'+COL.prize+' MONEDAS':'¡GANASTE! (prueba: sin monedas)',col:'#ffd54a'};
 colOpenPortal(CL.x,CL.y,'out');
}
function colTick(dt){
 if(colPortal){colPortal.t+=dt;
  const busy=kiZone()||cabLock()||mzLock()||mzAir()||btLock()||sjLock(); // en medio de una ulti con movimiento no se cruza
  const d=Math.hypot(player.x-colPortal.x,player.y-colPortal.y);if(d>55)colPortal.armed=true; // si nace encima tuyo, primero hay que salir
  if(colPortal.armed&&colPortal.t>0.7&&!busy&&d<30){colPortal.kind==='in'?colEnter():colExit();return}
 }
 if(!colIn||tsActive())return;
 if(colPhase==='foes'){
  if(wq.length){if((colT-=dt)<=0){colT=COL.gapSpawn;colSpawnFoe(wq.shift())}}
  else if(!enemies.length){colPhase='bosswait';colT=COL.gapBoss;banner={t:2,max:2,text:'¡AHORA VIENE EL JEFE!',col:'#ff4d8d'}}
 }else if(colPhase==='bosswait'){if((colT-=dt)<=0){colSpawnBoss();colPhase='boss'}}
 else if(colPhase==='boss'&&!enemies.length)colWin();
}

// ---- enganches ----
const _updateWavesCol=updateWaves;
updateWaves=function(dt){
 if(colIn)return; // adentro del coliseo las oleadas normales esperan
 const was=wst;_updateWavesCol(dt);
 if(colPortal&&colPortal.kind==='in'&&wst!=='break')colPortal=null; // no entraste a tiempo: se cierra
 if(was==='fight'&&wst==='break'&&wave%COL.every===0&&coinsOn()){
  const p=colPortalNear();colOpenPortal(p.x,p.y,'in');wbt=COL.portalT;
  banner={t:3,max:3,text:'¡SE ABRIÓ UN PORTAL AL COLISEO!',col:'#c58bff'};
 }
};
const _updateCol=update;
update=function(rdt){
 _updateCol(rdt);
 if(!player.health.alive||over)return;
 colTick(rdt);
 if(colIn){colKeepIn(player);for(const e of enemies)colKeepIn(e);if(player.sv&&player.sv.g)colKeepIn(player.sv.g)}
};
const _resetCol=reset;
reset=function(id){
 if(activeMap==='coliseum')useMap(colSave?colSave.map:selectedMap); // reiniciar desde adentro: primero volver al mapa elegido
 colPortal=null;colIn=false;colPhase='';colSave=null;
 _resetCol(id);
};
// zona de pruebas: botón «COLISEO» al lado del menú de enemigos
const CL_TEST={x:64,y:90,w:108,h:40},_drawPanelCol=drawPanel,_panelClickCol=panelClick,_panelHitCol=panelHit;
const colOnTest=(x,y)=>!colIn&&tsIn(x,y,CL_TEST.x,CL_TEST.y,CL_TEST.w,CL_TEST.h);
drawPanel=function(){_drawPanelCol();if(!colIn)pill(CL_TEST,'COLISEO','#c58bff',false,15);ctx.textBaseline='alphabetic'};
panelClick=function(){if(colOnTest(mouse.x,mouse.y)){colEnter();return true}return _panelClickCol()};
panelHit=function(px,py){return colOnTest(px,py)||_panelHitCol(px,py)};
