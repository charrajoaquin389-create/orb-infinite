// ---- Navegacion: campo de flujo (BFS desde el jugador) + linea de vision ----
const DX=[1,-1,0,0,1,1,-1,-1],DY=[0,0,1,-1,1,-1,1,-1],INF=65535,QUEUE=new Int32Array(MW*MH);
function clearance(px,py,r){ // distancia al solido mas cercano (maximo r)
 const k=Math.ceil(r/TS)+1,tx=Math.floor(px/TS),ty=Math.floor(py/TS);let m=r;
 for(let y=ty-k;y<=ty+k;y++)for(let x=tx-k;x<=tx+k;x++){
  if(x>=0&&y>=0&&x<MW&&y<MH&&!isSolid(MAP[y*MW+x]))continue;
  const rx=x*TS,ry=y*TS,dd=Math.hypot(Math.max(rx-px,0,px-(rx+TS)),Math.max(ry-py,0,py-(ry+TS)));if(dd<m)m=dd}
 return m;
}
function buildWalk(r){ // tiles por los que cabe un circulo de radio r (los huecos de 1 tile quedan bloqueados)
 const w=new Uint8Array(MW*MH);
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
  if(isSolid(MAP[y*MW+x]))continue;
  let ok=0;for(let oy=0;oy<=2&&!ok;oy++)for(let ox=0;ox<=2;ox++)if(clearance(x*TS+ox*16,y*TS+oy*16,r)>=r-0.5){ok=1;break}
  w[y*MW+x]=ok}
 return w;
}
let WS=buildWalk(18),WL=buildWalk(30);const FS=new Uint16Array(MW*MH),FL=new Uint16Array(MW*MH);
function buildField(mask,field){
 field.fill(INF);let qh=0,qt=0;
 const px=Math.floor(player.x/TS),py=Math.floor(player.y/TS);
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
  const x=px+dx,y=py+dy;if(x<0||y<0||x>=MW||y>=MH)continue;
  const i=y*MW+x;if((dx===0&&dy===0)||mask[i]){field[i]=0;QUEUE[qt++]=i}
 }
 while(qh<qt){
  const i=QUEUE[qh++],x=i%MW,y=(i/MW)|0,d=field[i]+1;
  for(let k=0;k<8;k++){
   const nx=x+DX[k],ny=y+DY[k];if(nx<0||ny<0||nx>=MW||ny>=MH)continue;
   const ni=ny*MW+nx;if(!mask[ni]||field[ni]!==INF)continue;
   if(DX[k]&&DY[k]&&(!mask[y*MW+nx]||!mask[ny*MW+x]))continue; // sin cortar esquinas
   field[ni]=d;QUEUE[qt++]=ni;
  }
 }
}
let flowT=0,fpx=-1,fpy=-1;
function updateFlow(dt){
 flowT-=dt;if(!player.health.alive||!enemies.length)return;
 const px=Math.floor(player.x/TS),py=Math.floor(player.y/TS);
 if(px!==fpx||py!==fpy||flowT<=0){fpx=px;fpy=py;flowT=0.5;buildField(WS,FS);if(enemies.some(e=>e.r>20))buildField(WL,FL)}
}
function flowDir(e,field,mask){ // vecino con menor distancia al jugador
 const tx=Math.floor(e.x/TS),ty=Math.floor(e.y/TS),cur=field[ty*MW+tx];let best=INF,bx=0,by=0;
 for(let k=0;k<8;k++){
  const nx=tx+DX[k],ny=ty+DY[k];if(nx<0||ny<0||nx>=MW||ny>=MH)continue;
  const v=field[ny*MW+nx];if(v>=best)continue;
  if(cur!==INF&&DX[k]&&DY[k]&&(!mask[ty*MW+nx]||!mask[ny*MW+tx]))continue;
  best=v;bx=nx;by=ny;
 }
 if(best===INF||(cur!==INF&&best>=cur))return null;
 const dx=bx*TS+TS/2-e.x,dy=by*TS+TS/2-e.y,d=Math.hypot(dx,dy)||1;
 return[dx/d,dy/d];
}
function clearLine(x0,y0,x1,y1,r){ // hay paso libre en linea recta?
 const dx=x1-x0,dy=y1-y0,n=Math.ceil(Math.hypot(dx,dy)/10);
 for(let i=1;i<n;i++){const k=i/n;if(!freeSpot(x0+dx*k,y0+dy*k,r*0.85))return false}
 return true;
}
function pathDir(e,ux,uy){
 if(e.los)return[ux,uy];
 const big=e.r>20;return flowDir(e,big?FL:FS,big?WL:WS)||[ux,uy];
}
// ---- Zona de pruebas: arena pequena y despejada con algunos obstaculos ----
const MAPS={};
function genTestMap(){
 const g=new Uint8Array(MW*MH).fill(T_TREE),pt=new Uint8Array(MW*MH),cx=MW>>1,cy=MH>>1;
 for(let y=cy-22;y<cy+22;y++)for(let x=cx-30;x<cx+30;x++){g[y*MW+x]=T_GRASS;if(Math.abs(x-cx)<12&&Math.abs(y-cy)<8)pt[y*MW+x]=1}
 for(let y=cy-8;y<=cy-3;y++)for(let x=cx-24;x<=cx-14;x++)g[y*MW+x]=T_BUSH; // pasto alto (sin hitbox)
 for(const[x,y]of[[10,-10],[11,-10],[10,-9],[16,6],[17,6],[17,7]])g[(cy+y)*MW+cx+x]=T_TREE;
 for(let x=-10;x<=4;x++)g[(cy+10)*MW+cx+x]=T_LEDGE;
 g[(cy-3)*MW+cx+3]=T_SIGN;
 return{g,pt};
}
function useMap(m){
 if(!['survival','dusk','forest','town','castle','test'].includes(m))m='survival';
 if(!MAPS[m]){const r=genTestMap();MAPS[m]={g:r.g,pt:r.pt,mm:buildMM(r.g,r.pt),ws:null,wl:null}}
 const M=MAPS[m];activeMap=m;MAP=M.g;PATCH=M.pt;MM=M.mm;BL=M.bl||[];
 if(!M.ws){M.ws=buildWalk(18);M.wl=buildWalk(30)}
 WS=M.ws;WL=M.wl;fpx=-1;
 AR=m==='test'?{x0:(MW/2-30)*TS,y0:(MH/2-22)*TS,x1:(MW/2+30)*TS,y1:(MH/2+22)*TS}:{x0:0,y0:0,x1:WW,y1:WH};
}
MAPS.survival={g:MAP,pt:PATCH,bl:BL,mm:MM,ws:WS,wl:WL};
function mirrorMap(source){
 const g=new Uint8Array(MW*MH),pt=new Uint8Array(MW*MH);
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x,si=y*MW+(MW-1-x);g[i]=source.g[si];pt[i]=source.pt[si]}
 const bl=source.bl.map(b=>Object.assign({},b,{x:MW-b.x-b.w}));
 return{g,pt,bl,mm:buildMM(g,pt,MM_PALETTES.violet),ws:null,wl:null};
}
MAPS.dusk=mirrorMap(MAPS.survival);
function genForestMap(){ // mapa original de bosque (semilla 1337): bosque exterior, pasto alto, claros, cornisas y carteles
 let seed=1337;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const g=new Uint8Array(MW*MH),pt=new Uint8Array(MW*MH),inb=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH;
 const blob=(fn)=>{const cx=rnd()*MW|0,cy=rnd()*MH|0,rx=4+(rnd()*9|0),ry=3+(rnd()*6|0);
  for(let y=cy-ry;y<=cy+ry;y++)for(let x=cx-rx;x<=cx+rx;x++){const dx=(x-cx)/rx,dy=(y-cy)/ry;if(dx*dx+dy*dy<=1&&inb(x,y))fn(x,y)}};
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){ // bosque exterior irregular
  const d=Math.min(x,y,MW-1-x,MH-1-y);
  if(d<2||(d<4&&rnd()<0.6)||(d<5&&rnd()<0.25))g[y*MW+x]=T_TREE}
 for(let i=0;i<34;i++)blob((x,y)=>{if(g[y*MW+x]===T_GRASS&&rnd()<0.92)g[y*MW+x]=T_BUSH}); // pasto alto
 for(let i=0;i<14;i++)blob((x,y)=>{pt[y*MW+x]=1}); // claros mas claros
 for(let i=0;i<95;i++){const cx=rnd()*MW|0,cy=rnd()*MH|0,n=1+(rnd()*4|0); // arboles sueltos y grupos
  for(let j=0;j<n;j++){const x=cx+(rnd()*3|0)-1,y=cy+(rnd()*3|0)-1;if(inb(x,y)&&g[y*MW+x]<2)g[y*MW+x]=T_TREE}}
 for(let i=0;i<26;i++){const len=6+(rnd()*10|0),x0=4+(rnd()*(MW-24)|0),y=6+(rnd()*(MH-12)|0); // cornisas con huecos
  for(let k=0;k<len;k++)if(rnd()>0.08&&inb(x0+k,y)&&g[y*MW+x0+k]<2)g[y*MW+x0+k]=T_LEDGE}
 const cx=MW>>1,cy=MH>>1; // zona inicial despejada
 for(let y=cy-10;y<=cy+10;y++)for(let x=cx-10;x<=cx+10;x++){const d=Math.hypot(x-cx,y-cy);
  if(d<9&&inb(x,y)){g[y*MW+x]=T_GRASS;if(d<5)pt[y*MW+x]=1}}
 for(const [x,y] of[[cx-6,cy-4],[cx+14,cy+6],[cx-22,cy+10],[cx+26,cy-12]])g[y*MW+x]=T_SIGN;
 return{g,pt};
}
MAPS.forest=(r=>({g:r.g,pt:r.pt,bl:[],mm:buildMM(r.g,r.pt),ws:null,wl:null}))(genForestMap());
function genTownMap(){ // ciudad (basada en un croquis): calles, plazas, parque con parterres, mercado, estanques y bosque alrededor
 const rnd=lcg(777),g=new Uint8Array(MW*MH),pt=new Uint8Array(MW*MH),bl=[],kx=MW/1294,ky=MH/1216,inb=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH;
 const X=v=>Math.round(v*kx),Y=v=>Math.round(v*ky);let hn=0;
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const d=Math.min(x,y,MW-1-x,MH-1-y);if(d<4||(d<6&&rnd()<0.7)||(d<8&&rnd()<0.2))g[y*MW+x]=T_TREE} // bosque alrededor
 const patch=(x0,y0,x1,y1,v)=>{for(let y=Y(y0);y<=Y(y1);y++)for(let x=X(x0);x<=X(x1);x++)if(inb(x,y)){const i=y*MW+x;pt[i]=v;if(g[i]===T_TREE||g[i]===T_BUSH)g[i]=T_GRASS}};
 const pond=(cx,cy,rx,ry)=>{for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const dx=(x/kx-cx)/rx,dy=(y/ky-cy)/ry;if(dx*dx+dy*dy<=1){g[y*MW+x]=T_WATER;pt[y*MW+x]=0}}};
 const bld=(x,y,w,h,s,c)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(inb(i,j))g[j*MW+i]=T_WALL;bl.push({x,y,w,h,s,c,v:s==='house'?hn++:0})};
 const B=(px,py,pw,ph,s,c)=>bld(X(px),Y(py),Math.max(s==='stall'?5:s==='bed'||s==='gazebo'?2:7,X(pw)),Math.max(s==='stall'?3:s==='bed'||s==='gazebo'?2:6,Y(ph)),s,c);
 // plazas y manzanas pavimentadas
 for(const r of[[95,135,330,260],[325,80,550,255],[460,125,750,255],[110,320,405,435],[460,330,675,480],[455,520,720,640],[460,690,990,830],[460,885,780,1020],[885,885,1130,1010],[1045,690,1255,890],[110,440,405,630],[110,645,320,830],[110,845,405,1020],[395,1040,830,1150]])patch(...r,3);
 // calles de asfalto
 for(const r of[[0,285,720,335],[405,210,460,1080],[660,262,720,520],[180,640,1245,690],[150,1030,860,1075],[810,830,860,1050],[680,845,860,880]])patch(...r,4);
 // parque con cerca, pasto claro, senderos y parterres
 patch(750,90,1210,610,1);
 for(const r of[[780,285,835,355],[960,405,1050,490],[990,490,1040,570],[785,540,845,610],[1080,310,1100,370]])patch(...r,2);
 {const x0=X(750),y0=Y(90),x1=X(1210),y1=Y(610);for(let x=x0;x<=x1;x++){g[y0*MW+x]=T_FENCE;g[y1*MW+x]=T_FENCE}for(let y=y0;y<=y1;y++){g[y*MW+x0]=T_FENCE;g[y*MW+x1]=T_FENCE}
  for(let x=X(950);x<=X(1010);x++){g[y1*MW+x]=T_GRASS;pt[y1*MW+x]=3}}
 for(const[x,y,w,h,c]of[[835,175,75,150,'#f08cc0'],[1060,170,80,150,'#9a8be8'],[845,370,95,90,'#f2c13a'],[1050,365,125,100,'#f08cc0'],[865,510,70,70,'#f08cc0'],[1075,510,55,95,'#f2c13a']])B(x,y,w,h,'bed',c);
 B(940,145,90,100,'gazebo');
 for(const[x,y]of[[785,135],[815,135],[785,195],[815,230],[945,290],[1020,285],[1030,350],[880,345],[790,395],[805,425],[830,495],[945,475],[1165,185],[1170,240],[1170,325],[1160,470],[1165,545],[1050,555],[1130,135],[1160,135]])g[Y(y)*MW+X(x)]=T_TREE;
 // edificios
 B(365,85,140,125,'hall');B(652,700,100,115,'hall');B(808,712,85,100,'clinic');B(158,460,180,150,'gym');B(152,843,130,155,'museum');
 for(const r of[[118,145,80,105],[218,145,80,105],[173,325,100,105],[299,315,80,115],[475,520,100,115],[657,885,95,100],[885,898,95,100],[1013,895,95,100],[110,645,75,95]])B(...r,'house');
 for(const y of[54,61,68])bld(50,y,7,5,'house'); // tres casas apiladas
 bld(56,11,8,8,'house');bld(66,10,8,8,'house');for(const x of[40,50,60,70])bld(x,83,8,8,'house'); // casas de arriba y hilera de abajo (con calle de 2 tiles entre ellas)
 bld(54,30,4,4,'fountain'); // fuente de la plaza
 B(1110,705,100,50,'stall');B(1110,810,110,50,'stall');
 // estanques (arriba, derecha y abajo a la izquierda)
 pond(677,40,100,95);pond(1285,345,60,50);pond(55,1180,115,95);
 // zona inicial despejada
 for(let y=43;y<=53;y++)for(let x=59;x<=69;x++)if(g[y*MW+x]===T_TREE||g[y*MW+x]===T_SIGN)g[y*MW+x]=T_GRASS;
 return{g,pt,bl};
}
MAPS.town=(r=>({g:r.g,pt:r.pt,bl:r.bl,mm:buildMM(r.g,r.pt),ws:null,wl:null}))(genTownMap());
// ---- Retoques de dibujo de Costa Verde / Bahía Violeta (solo visual: no cambia colisiones ni el mapa) ----
const tH=(x,y)=>{let h=Math.imul(x+374761393,668265263)^Math.imul(y+1274126177,2246822519);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}; // ruido por tile (0..1)
const vN=(x,y,s)=>{const fx=x/s,fy=y/s,ix=Math.floor(fx),iy=Math.floor(fy),ax=fx-ix,ay=fy-iy,sx=ax*ax*(3-2*ax),sy=ay*ay*(3-2*ay),a=tH(ix,iy),b=tH(ix+1,iy),c=tH(ix,iy+1),d=tH(ix+1,iy+1);return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy};
const TCACHE=new WeakMap(),NBD=[[0,-1],[0,1],[-1,0],[1,0]];
const WNL=13,WCOL=Array.from({length:WNL},(_,d)=>{const k=d/(WNL-1);return'rgb('+Math.round(78-28*k)+','+Math.round(172-60*k)+','+Math.round(226-12*k)+')'}); // agua: turquesa en la orilla -> azul profundo (13 tonos, sin escalones marcados)
const FLW=['#fff6d8','#ffe27a','#ffb6cc','#cdbbff'];
function terrainInfo(){ // datos del terreno que no cambian: mota del pasto, profundidad del agua y vecinos de la orilla (se calcula una vez por mapa)
 let I=TCACHE.get(MAP);if(I)return I;
 const n=MW*MH,gn=new Uint8Array(n),wd=new Uint8Array(n).fill(9),wl=new Uint8Array(n),nb=new Uint8Array(n),q=[];
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x;{const v=vN(x,y,7);gn[i]=v<0.33?0:v>0.67?3:1}
  if(MAP[i]!==T_WATER){wd[i]=0;q.push(i)}}
 for(let h=0;h<q.length;h++){const i=q[h],x=i%MW,y=(i/MW)|0,d=wd[i];if(d>=6)continue;
  for(const[dx,dy]of NBD){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=MW||Y>=MH)continue;const j=Y*MW+X;if(wd[j]>d+1){wd[j]=d+1;q.push(j)}}}
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x,w=MAP[i]===T_WATER;let m=0;
  for(let k=0;k<4;k++){const X=x+NBD[k][0],Y=y+NBD[k][1];if(X<0||Y<0||X>=MW||Y>=MH)continue;if((MAP[Y*MW+X]===T_WATER)!==w)m|=1<<k}nb[i]=m}
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x;if(MAP[i]!==T_WATER)continue; // profundidad suavizada: promedio 3x3 (la tierra cuenta 0) -> degradé fino
  let s=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;s+=(X<0||Y<0||X>=MW||Y>=MH)?6:Math.min(6,wd[Y*MW+X])}
  wl[i]=Math.round(s/9*(WNL-1)/6)}
 I={gn,wl,nb};TCACHE.set(MAP,I);return I;
}
const edgeRect=(k,x,y,w)=>{const X=x*TS,Y=y*TS;if(k===0)ctx.fillRect(X,Y,TS,w);else if(k===1)ctx.fillRect(X,Y+TS-w,TS,w);else if(k===2)ctx.fillRect(X,Y,w,TS);else ctx.fillRect(X+TS-w,Y,w,TS)};
function drawMap(){
 const wtm=performance.now()/1000,I=terrainInfo(),cs=activeMap==='castle',TH=cs?CSP:SP; // TH: sprites del terreno según el mapa
  const cx=Math.round(cam.x),cy=Math.round(cam.y),x0=Math.max(0,Math.floor((cx-70)/TS)),y0=Math.max(0,Math.floor((cy-70)/TS)),x1=Math.min(MW-1,Math.floor((cx+W+70)/TS)),y1=Math.min(MH-1,Math.floor((cy+H+70)/TS));
  ctx.fillStyle=activeMap==='dusk'?'#40345f':cs?CS_BG:'#5aa889';ctx.fillRect(cx-71,cy-71,W+142,H+142);
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){ // manchas suaves de luz y sombra en el pasto (circulos difusos grandes que se mezclan; agua, arena y adoquines se pintan despues y las tapan)
  const i=y*MW+x;if(PATCH[i]!==0||MAP[i]===T_WATER)continue;const g=I.gn[i];
  if(g===0){ctx.globalAlpha=0.15;ctx.drawImage(TH.blobD,x*TS-20,y*TS-20,72,72)}else if(g===3){ctx.globalAlpha=0.13;ctx.drawImage(TH.blobL,x*TS-20,y*TS-20,72,72)}}
 ctx.globalAlpha=1;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){ // suelo, orilla, agua y pasto alto
  const i=y*MW+x,t=MAP[i],pv=PATCH[i],X=x*TS,Y=y*TS,nb=I.nb[i];
  if(t===T_WATER){
   ctx.fillStyle=WCOL[I.wl[i]];ctx.fillRect(X,Y,TS,TS);
   const s=Math.sin(wtm*1.5+tH(x*5+1,y*7+2)*6.283); // destellos que aparecen y se apagan
   if(s>0.86){ctx.globalAlpha=(s-0.86)*1.9;ctx.fillStyle='#fff';const ox=(tH(x,y)*10)|0;ctx.fillRect(X+4+ox,Y+12,12,2);ctx.fillRect(X+12+ox,Y+22,8,2);ctx.globalAlpha=1}
   if(nb){const fw=2.5+1.5*Math.sin(wtm*1.6+x*0.7+y*0.5); // espuma suave que va y viene
    ctx.fillStyle='rgba(235,248,255,.2)';for(let k=0;k<4;k++)if(nb>>k&1)edgeRect(k,x,y,fw+4);
    ctx.fillStyle='rgba(235,248,255,.6)';for(let k=0;k<4;k++)if(nb>>k&1)edgeRect(k,x,y,fw)}
   continue}
  if(pv>=5)csGround(pv,x,y);
  else if(pv===1){ctx.fillStyle=cs?'#8db862':'#75c0a2';ctx.fillRect(X,Y,TS,TS)}
  else if(pv===4){const v=tH(x,y);ctx.fillStyle=v<0.5?'#9aa0a8':'#969ca5';ctx.fillRect(X,Y,TS,TS); // asfalto
   ctx.fillStyle='rgba(255,255,255,.06)';ctx.fillRect(X,Y,TS,1);ctx.fillStyle='rgba(0,0,0,.05)';ctx.fillRect(X+(((v*97)|0)%24),Y+(((v*53)|0)%24),5,2);
   for(let k=0;k<4;k++){const nx=x+NBD[k][0],ny=y+NBD[k][1];if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const j=ny*MW+nx;if(PATCH[j]!==4&&PATCH[j]!==3&&MAP[j]!==T_WALL&&MAP[j]!==T_WATER){ctx.fillStyle='rgba(235,235,240,.55)';edgeRect(k,x,y,3)}}}
  else if(pv===2){ctx.fillStyle='#e6d6a2';ctx.fillRect(X,Y,TS,TS); // arena con manchas suaves y granitos
   for(let k=0;k<3;k++){ctx.fillStyle=k?'rgba(150,125,70,.3)':'rgba(255,249,222,.5)';ctx.fillRect(X+2+((tH(x*3+k,y+9)*27)|0),Y+2+((tH(x+5,y*3+k)*27)|0),k?2:3,2)}}
  else if(pv===3){const v=tH(x,y);ctx.fillStyle=v<0.33?'#cbc5d9':v<0.66?'#cfcadc':'#c8c2d6';ctx.fillRect(X,Y,TS,TS); // adoquines: juntas suaves y borde oscuro contra el pasto
   ctx.fillStyle='rgba(92,84,124,.15)';ctx.fillRect(X,Y+TS-1,TS,1);ctx.fillRect(X+TS-1,Y,1,TS);
   ctx.fillStyle='rgba(92,84,124,.09)';ctx.fillRect(X,Y+15,TS,1);ctx.fillRect(X+15,Y,1,15);
   ctx.fillStyle='rgba(255,255,255,.14)';ctx.fillRect(X,Y,TS,1);ctx.fillRect(X,Y,1,TS);
   for(let k=0;k<4;k++){const nx=x+NBD[k][0],ny=y+NBD[k][1];if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const j=ny*MW+nx;
    if(PATCH[j]!==3&&MAP[j]!==T_WALL&&MAP[j]!==T_WATER){ctx.fillStyle='rgba(60,54,92,.24)';edgeRect(k,x,y,2)}}}
  if(nb&&pv!==3&&pv!==4&&pv!==8&&pv!==10){ctx.fillStyle=pv===2?'rgba(120,95,50,.2)':'rgba(232,218,168,.55)';for(let k=0;k<4;k++)if(nb>>k&1)edgeRect(k,x,y,6)} // franja de arena en la orilla
  if(t===T_BUSH){const v=(tH(x+2,y+5)*3)|0,sw=Math.round(Math.sin(wtm*1.7+x*0.8+y*0.45)*1.3); // pasto alto: pastitos que se mecen
   ctx.drawImage(TH.bush,X,Y);ctx.drawImage(TH.bladeV[v],X+sw,Y);
   if(y>0&&MAP[i-MW]!==T_BUSH)ctx.drawImage(TH.fringeV[v],X+sw,Y-8)}
  else if(t===T_GRASS&&pv<2){
   if((x*7+y*13)%9===0)ctx.drawImage(TH.tuft,X,Y);
   else{const h=tH(x+11,y+7);if(h<0.05&&pv===0){const px=X+5+((tH(x,y+3)*20)|0),py=Y+6+((tH(x+3,y)*18)|0); // florcitas sueltas
    ctx.fillStyle=FLW[(h*80)|0];ctx.fillRect(px,py,2,2);ctx.fillRect(px+3,py+1,2,2);ctx.fillRect(px+1,py+3,2,2)}}}
 }
 drawDecals();
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){ // paredes (con hitbox)
  const t=MAP[y*MW+x];
   if(t===T_TREE){const v=tH(x+3,y+9);ctx.drawImage(TH.treeV[v<0.5?0:v<0.8?1:2],x*TS-8,y*TS-8,48,48)}
  else if(t===T_LEDGE)ctx.drawImage(SP.ledge,x*TS,y*TS);
  else if(t===T_SIGN)ctx.drawImage(SP.sign,x*TS,y*TS);
  else if(t===T_FENCE){const fx=x*TS+TS/2,fy=y*TS+TS/2,F=(a,b)=>a>=0&&b>=0&&a<MW&&b<MH&&MAP[b*MW+a]===T_FENCE;
   const rails=c=>{ctx.fillStyle=c;
    if(F(x-1,y)){ctx.fillRect(x*TS,fy-6,TS/2,3);ctx.fillRect(x*TS,fy+2,TS/2,3)}
    if(F(x+1,y)){ctx.fillRect(fx,fy-6,TS/2,3);ctx.fillRect(fx,fy+2,TS/2,3)}
    if(F(x,y-1)){ctx.fillRect(fx-6,y*TS,3,TS/2);ctx.fillRect(fx+2,y*TS,3,TS/2)}
    if(F(x,y+1)){ctx.fillRect(fx-6,fy,3,TS/2);ctx.fillRect(fx+2,fy,3,TS/2)}};
   ctx.save();ctx.translate(2,3);rails('rgba(0,0,0,.17)');ctx.fillStyle='rgba(0,0,0,.17)';ctx.fillRect(fx-4,fy-9,8,18);ctx.restore(); // sombra
   rails(cs?'#9a6c3c':'#efe6cf');
   ctx.fillStyle=cs?'#b4834c':'#fffaf0';ctx.fillRect(fx-4,fy-9,8,18);ctx.strokeStyle=cs?'#5a3a1e':'#8a7a58';ctx.lineWidth=1.5;ctx.strokeRect(fx-4,fy-9,8,18);ctx.fillStyle=cs?'#8a5f34':'#e3d9b8';ctx.fillRect(fx-3,fy+4,6,4)}
 }
 for(const b of BL)if(b.x*TS+b.w*TS>cx-70&&b.x*TS<cx+W+70&&b.y*TS+b.h*TS>cy-70&&b.y*TS<cy+H+70)drawBuilding(b);
 if(activeMap!=='test'){ctx.globalAlpha=0.11;for(let k=0;k<5;k++){ // sombras de nubes que pasan despacio
  const sx=560+k*130,sy=330+k*60,px=((k*2111+wtm*(13+k*3))%(WW+sx*2))-sx,py=((k*1373)%WH)+Math.sin(wtm*0.05+k*2)*70;
  if(px+sx/2<cx-71||px-sx/2>cx+W+71||py+sy/2<cy-71||py-sy/2>cy+H+71)continue;ctx.drawImage(SP.cloud,px-sx/2,py-sy/2,sx,sy)}ctx.globalAlpha=1}
 if(activeMap==='dusk'){ctx.save();ctx.globalCompositeOperation='source-atop';ctx.fillStyle='rgba(106,64,174,.36)';ctx.fillRect(cx-71,cy-71,W+142,H+142);ctx.restore()}
 if(wtc[3]>0.01){ctx.fillStyle='rgba('+Math.round(wtc[0])+','+Math.round(wtc[1])+','+Math.round(wtc[2])+','+wtc[3].toFixed(3)+')';ctx.fillRect(cx-71,cy-71,W+142,H+142)}
}


// ---- Botiquines: curan 25 de vida al tocarlos (32 si juegas con un personaje cuerpo a cuerpo, ver MELEE_CHARS) y reaparecen tras un tiempo ----
const MK_HEAL=25,MK_HEAL_MELEE=32,MK_CD=90,MK_R=15;
const mkHeal=()=>MELEE_CHARS.includes(charId)?MK_HEAL_MELEE:MK_HEAL;
let medkits=[];
const MK_SPOTS={ // posiciones en tiles (centro del tile); se ajustan al hueco libre más cercano
 survival:[[58,38],[102,47],[24,64],[58,87]], town:[[56,31],[112,60],[44,78],[96,66]], castle:[[64,57],[14,60],[108,20],[103,77]], test:[[86,36],[42,62],[88,62]]
};
function placeMedkits(){
 medkits=[];
 for(const[tx,ty]of MK_SPOTS[mode==='test'?'test':MK_SPOTS[activeMap]?activeMap:'survival']){
  let best=null;
  for(let r=0;r<=5&&!best;r++)for(let oy=-r;oy<=r&&!best;oy++)for(let ox=-r;ox<=r;ox++){
   if(Math.max(Math.abs(ox),Math.abs(oy))!==r)continue;
   const px=(tx+ox+0.5)*TS,py=(ty+oy+0.5)*TS;
   if(freeSpot(px,py,MK_R+6)){best={x:px,y:py};break}}
  if(best)medkits.push({x:best.x,y:best.y,cd:0,ph:Math.random()*6.283});
 }
}
function updateMedkits(dt){
 for(const m of medkits){
  if(m.hid)continue;
  if(m.mimic){mimicWatch(m);continue}
  if(m.cd>0){m.cd-=dt;continue}
  if(!player.health.alive||player.health.hp>=player.health.max)continue;
  if(Math.hypot(m.x-player.x,m.y-player.y)>=player.r+MK_R)continue;
  const before=player.health.hp;player.health.heal(mkHeal());const g=Math.round(player.health.hp-before);
  m.cd=MK_CD;
  if(dmgNums.length<55)dmgNums.push({x:player.x,y:player.y-30,n:'+'+g,t:1.1,color:'#9dffb5',sz:28});
  rings.push({x:m.x,y:m.y,t:0,max:0.45,r0:10,r1:70,col:'109,255,156',w:5});
  burst(m.x,m.y,'#6dff9c',8);burst(m.x,m.y,'#ffffff',4);
 }
}
function drawMedkits(){
 const t=performance.now()/1000;
 for(const m of medkits){
  if(m.hid||!visible(m,60))continue;
  const mmN=m.mimic?Math.hypot(m.x-player.x,m.y-player.y):1e9,mmTw=m.mimic&&mmN<MIM.near?Math.sin(t*40)*Math.min(1.3,(MIM.near-mmN)/110):0,mmBlink=m.mimic&&((t+m.ph)%3.3)<0.14,mmGc=m.mimic&&mmN<MIM.near?'255,120,120':'109,255,156'; // pistas del Mímico: pulsa más rápido, parpadea, y de cerca tiembla y brilla rojizo
  const ready=m.cd<=0,bob=ready?Math.sin(t*(m.mimic?2.9:2.4)+m.ph)*2.5:0,x=m.x+mmTw,y=m.y+bob,S=MK_R;
  ctx.fillStyle='rgba(0,0,0,.24)';ctx.beginPath();ctx.ellipse(m.x+1,m.y+S*0.85,S*0.9,S*0.34,0,0,7);ctx.fill();
  if(!ready){ // en recarga: caja apagada + anillo de progreso
   ctx.globalAlpha=0.28;ctx.fillStyle='#cfd6e4';ctx.beginPath();ctx.roundRect(x-S,y-S*0.8,S*2,S*1.6,5);ctx.fill();ctx.globalAlpha=1;
   ctx.strokeStyle='rgba(109,255,156,.8)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(m.x,m.y,S+6,-Math.PI/2,-Math.PI/2+6.283185*(1-m.cd/MK_CD));ctx.stroke();
   continue}
  const g=ctx.createRadialGradient(m.x,m.y,4,m.x,m.y,S*2.6);g.addColorStop(0,'rgba('+mmGc+','+(0.28+0.12*Math.sin(t*3+m.ph))+')');g.addColorStop(1,'rgba('+mmGc+',0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(m.x,m.y,S*2.6,0,7);ctx.fill();
  ctx.fillStyle='#f4f6fa';ctx.beginPath();ctx.roundRect(x-S,y-S*0.8,S*2,S*1.6,5);ctx.fill();
  ctx.strokeStyle='#8b94a8';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle=mmBlink?'#4a0f1a':'#e8213a';ctx.fillRect(x-S*0.18,y-S*0.55,S*0.36,S*1.1);ctx.fillRect(x-S*0.55,y-S*0.18,S*1.1,S*0.36);
  ctx.fillStyle='#fff';ctx.fillRect(x-S*0.18,y-S*0.55,S*0.36,2.5);
 }
}

// ---- Entrada ----
addEventListener('keydown',e=>{
 if(makiUltPlaying){if(e.code==='Space')e.preventDefault();return}
 keys[e.code]=true;if(e.code==='Space')e.preventDefault();
 if(layEdit){if(e.code==='Escape'||e.code==='Enter'){e.preventDefault();layEdit=false}return}
 if(scene==='menu'&&shopOpen){if(slotOp){slotKey(e);return}if(rouOp){rouKey(e);return}if(bjOp){bjKey(e);return}if(chestOp){chestKey(e);return}if(fragOp){fragKey(e);return}if(e.code==='Escape'||e.code==='KeyB'||e.code==='Backspace'){e.preventDefault();shopOpen=false}else if(e.code==='Enter'||e.code==='Space'){e.preventDefault();shopAct()}else if(e.code==='ArrowUp'||e.code==='KeyW'){e.preventDefault();shopSel=Math.max(0,shopSel-1)}else if(e.code==='ArrowDown'||e.code==='KeyS'){e.preventDefault();shopSel=Math.max(0,Math.min(shopItems().length-1,shopSel+1))}else if(e.code==='ArrowLeft'||e.code==='ArrowRight'||e.code==='KeyA'||e.code==='KeyD'){e.preventDefault();const dir=(e.code==='ArrowLeft'||e.code==='KeyA')?-1:1;shopTab=(shopTab+SHOP_TABS.length+dir)%SHOP_TABS.length;shopSel=0}return}
 if(scene==='menu'&&besOpen){if(typeof besKey==='function')besKey(e);else besOpen=false;return}
 if(achOpen){if(e.code==='Escape'||e.code==='Enter'||e.code==='KeyL'){e.preventDefault();achOpen=false}else if(e.code==='ArrowLeft'){achTab=Math.max(0,achTab-1);achPage=0}else if(e.code==='ArrowRight'){achTab=Math.min(2,achTab+1);achPage=0}else if(e.code==='ArrowUp')achPage=Math.max(0,achPage-1);else if(e.code==='ArrowDown')achPage++;return}
 if(scene==='menu'&&recOpen){if(e.code==='Escape'||e.code==='Enter'||e.code==='KeyR'||e.code==='Backspace'){e.preventDefault();recOpen=false}else if(e.code==='ArrowLeft')recTabSet((recTabCur()+REC_TABS.length-1)%REC_TABS.length);else if(e.code==='ArrowRight')recTabSet((recTabCur()+1)%REC_TABS.length);else if(e.code==='ArrowUp')recPage=Math.max(0,recPage-1);else if(e.code==='ArrowDown')recPage=Math.min(recPages()-1,recPage+1);return}
 if(scene==='menu'&&playOpen){if(e.code==='Escape'||e.code==='Backspace'){e.preventDefault();playOpen=false}else if(e.code==='ArrowLeft'||e.code==='KeyA')playSel=(playSel+PL_CARDS.length-1)%PL_CARDS.length;else if(e.code==='ArrowRight'||e.code==='KeyD')playSel=(playSel+1)%PL_CARDS.length;else if(/^(Digit|Numpad)[1-5]$/.test(e.code))plPick(+e.code.slice(-1)-1);else if(e.code==='Enter'||e.code==='Space'){e.preventDefault();plPick(playSel)}return}
 if(scene==='select'&&mapOpen){if(e.code==='Escape'||e.code==='Backspace'){e.preventDefault();mapOpen=false}else if(e.code==='ArrowLeft'||e.code==='KeyA')mapSel=(mapSel+MAP_CHOICES.length-1)%MAP_CHOICES.length;else if(e.code==='ArrowRight'||e.code==='KeyD')mapSel=(mapSel+1)%MAP_CHOICES.length;else if(/^(Digit|Numpad)[1-9]$/.test(e.code)){const n=+e.code.slice(-1)-1;if(n<MAP_CHOICES.length)mapPick(n)}else if(e.code==='Enter'||e.code==='Space'){e.preventDefault();if(!e.repeat)mapPick(mapSel)}return} // seccion de mapa (tras elegir modo y heroe)
 if(setOpen&&devPanel){devKey(e);return}
 if(setOpen){if(e.code==='Escape'||e.code==='Enter'||e.code==='KeyO'){e.preventDefault();setOpen=false}return}
 if(scene==='play'&&!paused&&!over&&!upOffer&&!lb.open&&player&&player.mk&&player.sw&&player.sw.ult.charge>=CHARS.maki.melee.ult.max&&(e.code==='Space'||e.code==='KeyQ'||e.code==='ShiftLeft'||e.code==='ShiftRight')){
  e.preventDefault();if(!e.repeat)startMakiUltimate();return
 }
 const i0=e.code==='Digit0'?9:/^Digit[1-9]$/.test(e.code)?+e.code[5]-1:-1,i=i0<KEYS.length?i0:-1;
 if(scene!=='play'){
  if(scene==='menu'){if(e.code==='ArrowUp'||e.code==='KeyW')mnSel=(mnSel+MN_ITEMS.length-1)%MN_ITEMS.length;if(e.code==='ArrowDown'||e.code==='KeyS')mnSel=(mnSel+1)%MN_ITEMS.length;if(e.code==='Enter'||e.code==='Space'){e.preventDefault();mnAct(mnSel)}if(e.code==='KeyP'){mode='survival';plus=true;setScene('select')}if(e.code==='KeyD'){mode='defense';plus=false;setScene('select')}if(e.code==='KeyT'){mode='test';plus=false;setScene('select')}if(e.code==='KeyO')setOpen=true;if(e.code==='KeyL')achOpen=true;if(e.code==='KeyB')shopOpen=true;if(e.code==='KeyE')openBes();if(e.code==='KeyR')openRec();return}
  const n=KEYS.indexOf(selected),before=selected;
  if(i>=0)selected=KEYS[i];
  if(e.code==='ArrowRight'||e.code==='KeyD')selected=KEYS[(n+1)%KEYS.length];
  if(e.code==='ArrowLeft'||e.code==='KeyA')selected=KEYS[(n+KEYS.length-1)%KEYS.length];
  if(selected!==before)rosterPage=pageOf(selected); // la página sigue al héroe elegido
  if(e.code==='KeyQ'||e.code==='PageUp')turnPage(-1);
  if(e.code==='KeyE'||e.code==='PageDown')turnPage(1);
  if(e.code==='Enter'||e.code==='Space'){e.preventDefault();goNext()}
  if(e.code==='KeyM')cycleMode();
  if(e.code==='Escape'){setScene('menu');playOpen=true;playSel=mode==='test'?2:team?3:plus?1:0}
  return;
 }
 if(paused){if(e.code==='Escape'||e.code==='Enter'||e.code==='Space'){e.preventDefault();setPause(false)}else if(e.code==='KeyR'){setPause(false);reset()}else if(e.code==='KeyM')toMenu();else if(e.code==='KeyO')setOpen=true;return}
 if(upOffer){const n=upOffer.length;if(e.code==='Escape'){e.preventDefault();setPause(true)}else if(e.code==='ArrowLeft'||e.code==='KeyA')upSel=(upSel+n-1)%n;else if(e.code==='ArrowRight'||e.code==='KeyD')upSel=(upSel+1)%n;else if(/^(Digit|Numpad)[1-3]$/.test(e.code)){if(upT>0.5)upPick(+e.code.slice(-1)-1)}else if(e.code==='Enter'||e.code==='Space'){e.preventDefault();if(upT>0.5)upPick(upSel)}return}
 if(lb.open){lbKey(e);return}
 if(e.code==='KeyG'&&!e.repeat){lbTry();return}
 const swap=id=>{if(!heroOwned(id))return; /* personaje bloqueado (js/31): no se puede cambiar a él */ if(mode==='test'){const ens=enemies,px=player.x,py=player.y;reset(id);enemies=ens;player.x=px;player.y=py}else reset(id)};
 if(i>=0&&mode!=='test'&&!player.cb&&!player.sw&&!player.or&&!player.mz&&!player.ra&&!player.wr&&!player.sv&&!player.ch&&!player.rp&&!player.un&&!player.bt&&!player.su&&!player.sj&&!player.st&&!player.ki)swap(KEYS[i]); // (rp = Reaper: usa 1 y 2 como habilidades; si un personaje nuevo usa los dígitos, agrégalo a esta lista) en la zona de pruebas los dígitos ya no cambian de personaje (1 y 2 son habilidades; 5-8 crean enemigos): usa N
 if(e.code==='KeyN')swap(heroNext(charId)); // siguiente héroe DESBLOQUEADO (js/31)
 if(e.code==='KeyR'||(over&&overT>0.8&&e.code==='Enter'))reset();
 if(e.code==='Escape'){if(over){selected=charId;setScene('menu')}else setPause(true)}
});
addEventListener('keyup',e=>keys[e.code]=false);
function ptr(cx,cy){const b=cv.getBoundingClientRect();mraw.x=(cx-b.left)*W/b.width;mraw.y=(cy-b.top)*H/b.height;syncMouse()}
function pos(e){ptr(e.clientX,e.clientY)}
cv.addEventListener('mousemove',pos);cv.addEventListener('mousemove',()=>{if(layEdit)layMove()});
cv.addEventListener('mousedown',e=>{pos(e);if(e.button===0){if(makiUltPlaying)return;if(layEdit){layDown();return}if(setOpen){settingsClick();if(fsReq){fsReq=false;toggleFS()}return}if(scene!=='play'){menuClick();return}
 if(paused){pauseClick();return}
 if(upOffer){upClick();return}
 if(lb.open){lbClick();return}
 if(over){overClick();return}if(lbHudClick())return;if(mode==='test'&&panelClick())return;mouse.down=true}});
addEventListener('mouseup',e=>{if(e.button===0){mouse.down=false;if(layEdit)layUp()}});
cv.addEventListener('contextmenu',e=>e.preventDefault());
let overT=0,scene='menu',selected='pulse',mode='survival',god=true,AR={x0:0,y0:0,x1:WW,y1:WH};
// ---- Ajustes + controles tactiles (joystick de mover / joystick de apuntar y atacar) ----
const SET_KEY='orbArena.settings.v1';
const IS_TOUCH=(()=>{try{return matchMedia('(pointer:coarse)').matches}catch(e){return 'ontouchstart' in window}})();
const LAYR={mv:64,aim:64,ult:36,b1:28,b2:28},LAY_IDS=['mv','aim','ult','b1','b2'],LAY_NAMES={mv:'MOVER',aim:'APUNTAR / ATACAR',ult:'ULTI',b1:'HAB. 1',b2:'HAB. 2'};
function cleanLay(o){const r={};if(o&&typeof o==='object')for(const k of LAY_IDS){const v=o[k];if(v&&isFinite(v.x)&&isFinite(v.y)&&isFinite(v.s))r[k]={x:+v.x,y:+v.y,s:Math.max(0.5,Math.min(2,+v.s))}}return r}
const TS_LV={small:{n:'PEQUEÑOS',k:0.8},normal:{n:'NORMAL',k:1},large:{n:'GRANDES',k:1.3}};
const GFX_LV={low:{n:'BAJOS',res:1,p:0.5,d:0.5,st:70,fx:0,sh:0},normal:{n:'NORMAL',res:1.5,p:1,d:1,st:150,fx:1,sh:1},high:{n:'ALTOS',res:2,p:1.4,d:1.5,st:150,fx:1,sh:1}};
let Q=GFX_LV.normal;
function applyGfx(){Q=GFX_LV[cfg.gfx]||GFX_LV.normal;try{if(!Q.sh)Object.defineProperty(ctx,'shadowBlur',{configurable:true,get(){return 0},set(v){}});else delete ctx.shadowBlur}catch(e){}if(typeof fitRes==='function')fitRes()}
function loadCfg(){try{const r=JSON.parse(localStorage.getItem(SET_KEY));if(r&&typeof r==='object')return{touch:!!r.touch,lefty:!!r.lefty,auto:false,gfx:GFX_LV[r.gfx]?r.gfx:'normal',ts:TS_LV[r.ts]?r.ts:'normal',lay:cleanLay(r.lay)}}catch(e){}return{touch:IS_TOUCH,lefty:false,auto:true,gfx:'normal',ts:'normal',lay:{}}}
let cfg=loadCfg(),setOpen=false,fsReq=false,layEdit=false;
function saveCfg(){cfg.auto=false;try{localStorage.setItem(SET_KEY,JSON.stringify({touch:cfg.touch,lefty:cfg.lefty,gfx:cfg.gfx,ts:cfg.ts,lay:cfg.lay}))}catch(e){}}
let ST_R=64,KN_R=27,TSK=1;const PAUSE_BTN={x:12,y:36,w:44,h:44};
function applyTS(){TSK=(TS_LV[cfg.ts]||TS_LV.normal).k;ST_R=Math.round(64*TSK);KN_R=Math.round(27*TSK)}applyTS();
const mvLeft=()=>!cfg.lefty; // el stick de mover va a la izquierda salvo en modo zurdo
function ctlDef(id){const sr=Math.round(64*TSK),ur=Math.round(36*TSK),br=Math.round(28*TSK),ux=mvLeft()?W-(ur+20):ur+20,uy=H-(135+sr+ur+1);
 if(id==='mv')return{x:mvLeft()?165:W-165,y:H-135};if(id==='aim')return{x:mvLeft()?W-165:165,y:H-135};if(id==='ult')return{x:ux,y:uy};
 const b1=uy-(ur+br+14);return{x:ux,y:id==='b1'?b1:b1-(2*br+10)}}
function ctl(id){const o=cfg.lay&&cfg.lay[id],d=ctlDef(id),sc=o?o.s:1;return{x:o?o.x:d.x,y:o?o.y:d.y,s:sc,r:Math.round(LAYR[id]*TSK*sc)}}
const stickHome=isMove=>{const c=ctl(isMove?'mv':'aim');return{x:c.x,y:c.y}},stickR=isMove=>ctl(isMove?'mv':'aim').r;
const ultPos=()=>ctl('ult'); // junto al stick de apuntar
const tj={sx:1,sy:0,rx:0,ry:0,lock:null,mid:-1,mx:0,my:0,mbx:0,mby:0,mkx:0,mky:0,aid:-1,dx:1,dy:0,am:0,abx:0,aby:0,akx:0,aky:0,fire:false,uid:-1,ultT:0,ultOn:false,pid:-1,b1:0,b2:0,o1:false,o2:false,cid:-1}; // cid: dedo que mantiene el botón de habilidad 2 de Choso (cargar al mantener)
function tjReset(){tj.mid=-1;tj.mx=tj.my=0;tj.aid=-1;tj.am=0;tj.uid=-1;tj.cid=-1;tj.lock=null}
function tPt(t){const b=cv.getBoundingClientRect();return[(t.clientX-b.left)*W/b.width,(t.clientY-b.top)*H/b.height]}
function stickMove(bx,by,x,y,R){const dx=x-bx,dy=y-by,d=Math.hypot(dx,dy)||1,m=Math.min(1,d/R);return{nx:dx/d,ny:dy/d,m,kx:bx+dx/d*Math.min(d,R),ky:by+dy/d*Math.min(d,R)}}
function updStick(isMove,x,y){const R=stickR(isMove);
 if(isMove){const s=stickMove(tj.mbx,tj.mby,x,y,R),m=Math.max(0,(s.m-0.12)/0.88);tj.mx=s.nx*m;tj.my=s.ny*m;tj.mkx=s.kx;tj.mky=s.ky}
 else{const s=stickMove(tj.abx,tj.aby,x,y,R);tj.am=s.m;if(s.m>0.12){tj.dx=s.nx;tj.dy=s.ny}tj.akx=s.kx;tj.aky=s.ky}}
 function ultFrac(){const p=player,c=CHARS[charId];if(c.noUlt)return 0;let ch=0,mx=100;
 if(p.sw){ch=p.sw.ult.charge;mx=c.melee.ult.max}else if(p.ul){ch=p.ul.charge;mx=c.ult.max}
 else{const o=p.fi||p.jo||p.st||p.sk||p.ki||p.cb||p.or||p.mz||p.ra||p.wr||p.sv||p.rp||p.bb||p.bt||p.su||p.sj||p.un||p.ext;if(o){ch=o.ult.charge;mx=c.ult.max}}
 return Math.max(0,Math.min(1,ch/mx))}
addEventListener('touchstart',e=>{
 e.preventDefault();
 for(const t of e.changedTouches){
  if(makiUltPlaying)continue;
  if(cfg.auto&&!cfg.touch)cfg.touch=true;
  if(setOpen||scene!=='play'||paused||over||upOffer||lb.open){ // menus: un toque = un clic
   ptr(t.clientX,t.clientY);
   if(layEdit)layDown();else if(setOpen)settingsClick();else if(scene!=='play')menuClick();else if(paused)pauseClick();else if(upOffer)upClick();else if(lb.open)lbClick();else overClick();
   continue}
  if(!cfg.touch){ptr(t.clientX,t.clientY);if(lbHudClick())continue;if(mode==='test'&&panelClick())continue;mouse.down=true;tj.pid=t.identifier;continue} // sin joysticks: el toque hace de raton
  const[x,y]=tPt(t);
  if(x>=PAUSE_BTN.x-8&&x<=PAUSE_BTN.x+PAUSE_BTN.w+8&&y>=PAUSE_BTN.y-8&&y<=PAUSE_BTN.y+PAUSE_BTN.h+8){setPause(true);continue}
  if(lbHudHit(x,y)){lbTry();continue}
  if(mode==='test'&&panelHit(x,y)){const sx=mouse.x,sy=mouse.y;mouse.x=x;mouse.y=y;panelClick();mouse.x=sx;mouse.y=sy;continue}
  if(player.ch){const B=abPos(1);if(Math.hypot(x-B.x,y-B.y)<B.r+12){tj.b2=0.22;tj.cid=t.identifier;continue}} // Choso: botón de Sangre Perforante (habilidad 2), se mantiene para cargar
  {const nb=abCount();if(nb){let hb=false;for(let i=0;i<nb;i++){const B=abPos(i);if(Math.hypot(x-B.x,y-B.y)<B.r+12){tj['b'+(i+1)]=0.22;hb=true;break}}if(hb)continue}} // un toque = la habilidad sale (estilo gadget)
   const U=ultPos();if(!CHARS[charId].noUlt&&tj.uid<0&&Math.hypot(x-U.x,y-U.y)<U.r+12){if(player.mk&&player.sw.ult.charge>=CHARS.maki.melee.ult.max){startMakiUltimate();continue}tj.uid=t.identifier;tj.ultT=0.22;continue}
  const hm=stickHome(true),ha=stickHome(false),dm=Math.hypot(x-hm.x,y-hm.y),da=Math.hypot(x-ha.x,y-ha.y),isMove=dm<da,Rr=stickR(isMove),hh=isMove?hm:ha,anch=(isMove?dm:da)<Rr*1.6; // cerca del joystick: fijo; en otro lado: flotante
  const bx=anch?hh.x:clamp(x,Rr+10,W-Rr-10),by=anch?hh.y:clamp(y,H*0.4,H-Rr-10);
  if(isMove&&tj.mid<0){tj.mid=t.identifier;tj.mbx=bx;tj.mby=by;tj.mkx=bx;tj.mky=by;tj.mx=tj.my=0}
  else if(!isMove&&tj.aid<0){tj.aid=t.identifier;tj.sx=tj.dx;tj.sy=tj.dy;tj.abx=bx;tj.aby=by;tj.akx=bx;tj.aky=by;tj.am=0}
  if(anch&&((isMove&&tj.mid===t.identifier)||(!isMove&&tj.aid===t.identifier)))updStick(isMove,x,y);
 }},{passive:false});
addEventListener('touchmove',e=>{
 e.preventDefault();
 if(setOpen||scene!=='play'||paused||over){if(layEdit){const t=e.changedTouches[0];ptr(t.clientX,t.clientY);layMove()}return}
 for(const t of e.changedTouches){
  if(!cfg.touch){if(t.identifier===tj.pid)ptr(t.clientX,t.clientY);continue}
  const[x,y]=tPt(t);
  if(t.identifier===tj.mid)updStick(true,x,y);
  else if(t.identifier===tj.aid)updStick(false,x,y)
 }},{passive:false});
function touchEnd(e){
 e.preventDefault();if(layEdit)layUp();
 for(const t of e.changedTouches){const id=t.identifier;
  if(id===tj.mid){tj.mid=-1;tj.mx=tj.my=0}
  if(id===tj.aid){tj.aid=-1;tj.am=0}
  if(id===tj.uid)tj.uid=-1;
  if(id===tj.cid)tj.cid=-1;
  if(id===tj.pid){tj.pid=-1;mouse.down=false}}
 if(fsReq){fsReq=false;toggleFS()} // pantalla completa necesita el gesto al soltar
}
addEventListener('touchend',touchEnd,{passive:false});addEventListener('touchcancel',touchEnd,{passive:false});
let wvLatch=false;addEventListener('keydown',e=>{if(e.code==='Digit1'&&!e.repeat&&typeof player!=='undefined'&&player&&player.sw&&scene==='play'&&!paused)wvLatch=true}); // toque corto de la tecla 1
addEventListener('keydown',e=>{if(e.code==='KeyF'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)toggleFS()});
addEventListener('resize',()=>{if(innerHeight>innerWidth&&scene==='play'&&!over&&!paused)setPause(true)}); // vertical: pausa
function abCount(){ // cuántos botones de habilidad (1 y 2) tiene el personaje en el celu
 if(player.cb||player.sv||player.wr||player.rp||player.un)return 2;
 if(player.sw||player.or||player.mz||player.ra||player.su||player.sj||player.st||player.ki)return 1;
 return 0}
function abAutoAim(){ // botón de habilidad tocado SIN estar apuntando: la habilidad sale sola hacia el enemigo más cercano (Reaper: el Paso de Sombra va hacia donde te mueves)
 const p=player,mv=Math.hypot(tj.mx,tj.my);let ux=tj.dx,uy=tj.dy,dist=260,near=null,nd=720;
 for(const e of enemies){if(!e.health.alive)continue;const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<nd){nd=d;near=e}}
 if(p.rp){if(mv>0.2){ux=tj.mx/mv;uy=tj.my/mv}dist=CHARS[charId].step.range}
 else if(near){const d=Math.max(nd,1);ux=(near.x-p.x)/d;uy=(near.y-p.y)/d;dist=Math.max(40,nd)}
 else if(mv>0.2){ux=tj.mx/mv;uy=tj.my/mv}
 const z=zoomV,vx=p.x-cam.x+ux*dist,vy=p.y-cam.y+uy*dist;mraw.x=W/2+(vx-W/2)*z;mraw.y=H/2+(vy-H/2)*z;syncMouse()}
function touchTick(dt){ // el stick de apuntar mueve el 'cursor' alrededor del jugador y dispara al empujarlo
 if(scene!=='play')return;
 if(tj.ultT>0){tj.ultT-=dt;keys.Space=true;tj.ultOn=true}else if(tj.ultOn){keys.Space=false;tj.ultOn=false}
 for(const n of[1,2]){if(tj['b'+n]>0){tj['b'+n]-=dt;keys['Digit'+n]=true;tj['o'+n]=true}else if(tj['o'+n]){keys['Digit'+n]=false;tj['o'+n]=false}} // botones táctiles de habilidad 1 y 2
 if(!cfg.touch)return;
 if(tj.aid<0&&!paused&&!over&&player.health.alive&&(tj.b1>0||tj.b2>0||tj.ultT>0||tj.o1||tj.o2||tj.ultOn||tj.cid>=0))abAutoAim();
 if(tj.aid>=0&&!paused&&!over){
  // direccion suavizada + leve imán hacia el enemigo más cercano a la línea de tiro
  const k=1-Math.exp(-28*dt);tj.sx+=(tj.dx-tj.sx)*k;tj.sy+=(tj.dy-tj.sy)*k;let l=Math.hypot(tj.sx,tj.sy)||1,ux=tj.sx/l,uy=tj.sy/l;
  const dist=22+318*Math.min(1,tj.am);let best=null,bd=0.3;tj.lock=null;
  for(const e of enemies){if(!e.health.alive)continue;const ex=e.x-player.x,ey=e.y-player.y,ed=Math.hypot(ex,ey);if(ed>dist+e.r+90||ed<1)continue;
   const da=Math.abs(Math.atan2(ux*ey-uy*ex,ux*ex+uy*ey));if(da<bd){bd=da;best=e}}
  if(best){const a0=Math.atan2(uy,ux),a1=Math.atan2(best.y-player.y,best.x-player.x);let df=a1-a0;while(df>Math.PI)df-=6.283185;while(df<-Math.PI)df+=6.283185;const a=a0+df*0.55*(1-bd/0.3);ux=Math.cos(a);uy=Math.sin(a);tj.lock=best}
  const z=zoomV,vx=player.x-cam.x+ux*dist,vy=player.y-cam.y+uy*dist;mraw.x=W/2+(vx-W/2)*z;mraw.y=H/2+(vy-H/2)*z;syncMouse();tj.rx=mraw.x;tj.ry=mraw.y;mouse.down=tj.am>0.2;tj.fire=true}
 else if(tj.fire){mouse.down=false;tj.fire=false}
}
function drawTouchUI(){
 if(!cfg.touch||scene!=='play'||paused||over||!player.health.alive)return;
 const t=performance.now()/1000,col=player.color;
 const stick=isMove=>{const R=stickR(isMove),kr=Math.round(R*27/64),h0=stickHome(isMove),act=isMove?tj.mid>=0:tj.aid>=0,
   bx=act?(isMove?tj.mbx:tj.abx):h0.x,by=act?(isMove?tj.mby:tj.aby):h0.y,kx=act?(isMove?tj.mkx:tj.akx):h0.x,ky=act?(isMove?tj.mky:tj.aky):h0.y,firing=!isMove&&act&&tj.am>0.25;
  ctx.save();ctx.globalAlpha=act?1:0.65;
  ctx.fillStyle=firing?shade(col,0,0.22):'rgba(255,255,255,.07)';ctx.beginPath();ctx.arc(bx,by,R,0,7);ctx.fill();
  ctx.strokeStyle=firing?shade(col,0.3,0.8):'rgba(255,255,255,.3)';ctx.lineWidth=2.5;ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=1.5;ctx.setLineDash([5,7]);ctx.beginPath();ctx.arc(bx,by,R*0.55,0,7);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle=firing?shade(col,0.25,0.75):'rgba(255,255,255,.22)';ctx.beginPath();ctx.arc(kx,ky,kr,0,7);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=2;ctx.stroke();
  if(!act){ctx.fillStyle='rgba(255,255,255,.45)';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(isMove?'MOVER':'APUNTAR / ATACAR',bx,by-R-12)}
  ctx.restore()};
 stick(true);stick(false);
 if(player.health.alive&&!(tj.aid<0&&!tj.rx)){const aim=tj.aid>=0,cx=aim?tj.rx:W/2+(player.x-cam.x+tj.dx*200-W/2)*zoomV,cy=aim?tj.ry:H/2+(player.y-cam.y+tj.dy*200-H/2)*zoomV,px=W/2+(player.x-cam.x-W/2)*zoomV,py=H/2+(player.y-cam.y-H/2)*zoomV,lk=aim&&tj.lock&&tj.lock.health.alive,cc=lk?'#ff5a5a':'#ffffff',sp=t*(lk?2.2:0.8);
  ctx.save();ctx.globalAlpha=aim?0.95:0.3;
  ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=1.5;ctx.setLineDash([4,8]);ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(cx,cy);ctx.stroke();ctx.setLineDash([]);
  ctx.translate(cx,cy);ctx.strokeStyle=cc;ctx.lineWidth=2.5;ctx.lineCap='round';
  ctx.beginPath();ctx.arc(0,0,13,0,7);ctx.stroke();
  ctx.rotate(sp);for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);ctx.beginPath();ctx.moveTo(17,0);ctx.lineTo(25,0);ctx.stroke()}
  ctx.fillStyle=cc;ctx.beginPath();ctx.arc(0,0,2.5,0,7);ctx.fill();ctx.restore()}
  if(!CHARS[charId].noUlt){
   const U=ultPos(),fr=ultFrac(),full=fr>=1,pr=tj.uid>=0;
   ctx.save();ctx.globalAlpha=full?1:0.8;
   ctx.fillStyle='rgba(10,12,18,.72)';ctx.beginPath();ctx.arc(U.x,U.y,U.r,0,7);ctx.fill();
   ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(U.x,U.y,U.r-1,0,7);ctx.stroke();
   ctx.strokeStyle=shade(col,0.2);ctx.lineWidth=5;ctx.beginPath();ctx.arc(U.x,U.y,U.r-1,-Math.PI/2,-Math.PI/2+6.283185*fr);ctx.stroke();
   if(full){ctx.save();ctx.shadowColor=shade(col,0,0.9);ctx.shadowBlur=14+8*Math.sin(t*8);ctx.strokeStyle=shade(col,0.4);ctx.lineWidth=4;ctx.beginPath();ctx.arc(U.x,U.y,U.r,0,7);ctx.stroke();ctx.restore()}
   if(pr){ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.arc(U.x,U.y,U.r,0,7);ctx.fill()}
   ctx.fillStyle=full?'#fff':'#8d94a3';ctx.font='bold '+Math.round(15*Math.min(1.2,TSK))+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('ULTI',U.x,U.y+1);ctx.restore();
  }
  drawCbTouch();drawChTouch();drawSwTouch();drawMakiTouch();drawOrTouch();drawMzTouch();drawRamTouch();drawWindRamTouch();drawSvTouch();drawGenTouch();
 ctx.save();ctx.fillStyle='rgba(10,12,18,.6)';ctx.beginPath();ctx.roundRect(PAUSE_BTN.x,PAUSE_BTN.y,PAUSE_BTN.w,PAUSE_BTN.h,10);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=1.5;ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.85)';ctx.fillRect(PAUSE_BTN.x+14,PAUSE_BTN.y+12,6,20);ctx.fillRect(PAUSE_BTN.x+24,PAUSE_BTN.y+12,6,20);ctx.restore();
 ctx.textBaseline='alphabetic';
}

function drawAbBtn(i,label,cd,max,col,on){ // botón táctil genérico de habilidad: anillo = recarga, número = segundos que faltan
 const B=abPos(i),pr=tj['b'+(i+1)]>0,rdy=cd<=0,fr=max>0?Math.max(0,Math.min(1,1-cd/max)):1,lit=rdy||on;
 ctx.save();ctx.globalAlpha=lit?1:0.7;ctx.fillStyle='rgba(10,12,18,.72)';ctx.beginPath();ctx.arc(B.x,B.y,B.r,0,7);ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=4;ctx.stroke();
 ctx.strokeStyle=lit?col:'rgba(255,255,255,.4)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(B.x,B.y,B.r-1,-Math.PI/2,-Math.PI/2+6.283185*(on?1:fr));ctx.stroke();
 if(pr){ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.arc(B.x,B.y,B.r,0,7);ctx.fill()}
 ctx.fillStyle=lit?'#fff':'#8d94a3';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(lit?label:cd.toFixed(1),B.x,B.y+1);ctx.restore()}
function drawGenTouch(){ // Reaper (Forma Espectral + Paso de Sombra), Sukuna (Corte Mayor), Undyne (Lluvia de Lanzas + Jaula)
 const c=CHARS[charId];
 if(player.rp){const r=player.rp;drawAbBtn(0,'FORMA',r.wf.cd,c.wraith.cd,'#ff5a73',r.wf.t>0);drawAbBtn(1,'PASO',r.sh.cd,c.step.cd,'#ff5a73',r.sh.ph!=='')}
 else if(player.su){const s=player.su;drawAbBtn(0,'CORTE',s.sk.cd,c.big.cd,'#ff4a5c',false)}
 else if(player.sj){const d=player.sj.dj;drawAbBtn(0,'FUEGO',d.cd,c.diable.cd,'#ff8a2a',d.t>0)}
 else if(player.un){const u=player.un;drawAbBtn(0,'LLUVIA',u.rain.cd,c.rain.cd,'#6dffb0',false);drawAbBtn(1,'JAULA',u.cage.cd,c.cage.cd,'#6dffb0',false)}
}

// ---- Editor de controles táctiles: mover y cambiar el tamaño de cada control ----
const lay={sel:'mv',drag:null,ox:0,oy:0};
const LB={minus:{x:W/2-260,y:H-58,w:44,h:42},plus:{x:W/2-116,y:H-58,w:44,h:42},reset:{x:W/2-56,y:H-58,w:150,h:42},done:{x:W/2+110,y:H-58,w:150,h:42}};
function laySet(id,x,y,sc){const r=Math.round(LAYR[id]*TSK*sc);cfg.lay[id]={x:clamp(x,r,W-r),y:clamp(y,r+30,H-70-r),s:sc}}
function layDown(){
 if(inR(LB.done)){layEdit=false;saveCfg();return}
 if(inR(LB.reset)){cfg.lay={};saveCfg();return}
 if(inR(LB.minus)||inR(LB.plus)){const c=ctl(lay.sel),sc=clamp(Math.round((c.s+(inR(LB.plus)?0.1:-0.1))*10)/10,0.5,2);laySet(lay.sel,c.x,c.y,sc);saveCfg();return}
 for(const id of['b2','b1','ult','aim','mv']){const c=ctl(id);if(Math.hypot(mouse.x-c.x,mouse.y-c.y)<c.r+8){lay.sel=id;lay.drag=id;lay.ox=c.x-mouse.x;lay.oy=c.y-mouse.y;return}}
}
function layMove(){if(!lay.drag)return;const c=ctl(lay.drag);laySet(lay.drag,mouse.x+lay.ox,mouse.y+lay.oy,c.s)}
function layUp(){if(lay.drag){lay.drag=null;saveCfg()}}
function drawLayEdit(){
 ctx.fillStyle='rgba(4,6,12,.92)';ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='rgba(255,255,255,.04)';ctx.lineWidth=1;for(let x=0;x<W;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}for(let y=0;y<H;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 26px system-ui';ctx.fillText('EDITAR CONTROLES',W/2,40);
 ctx.fillStyle='#9aa1b1';ctx.font='13px system-ui';ctx.fillText('Arrastrá cada control para moverlo. Tocá uno para elegirlo y usá − / + para cambiarle el tamaño.',W/2,66);
 for(const id of LAY_IDS){const c=ctl(id),sel=lay.sel===id;
  ctx.save();ctx.fillStyle=id==='aim'?shade('#4da3ff',0,0.2):(id==='mv'?'rgba(255,255,255,.07)':'rgba(10,12,18,.72)');ctx.beginPath();ctx.arc(c.x,c.y,c.r,0,7);ctx.fill();
  ctx.strokeStyle=sel?'#2fcf73':'rgba(255,255,255,.35)';ctx.lineWidth=sel?4:2.5;ctx.stroke();
  if(id==='mv'||id==='aim'){ctx.fillStyle='rgba(255,255,255,.22)';ctx.beginPath();ctx.arc(c.x,c.y,Math.round(c.r*27/64),0,7);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=2;ctx.stroke()}
  ctx.fillStyle=sel?'#fff':'#c4c9d4';ctx.font='bold '+(id==='mv'||id==='aim'?13:Math.max(11,Math.round(c.r*0.38)))+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
  if(id==='mv'||id==='aim')ctx.fillText(LAY_NAMES[id],c.x,c.y+c.r+16);else ctx.fillText(LAY_NAMES[id],c.x,c.y);
  ctx.restore()}
 const c=ctl(lay.sel);
 ctx.fillStyle='#fff';ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(Math.round(c.s*100)+'%',W/2-188,H-37);
 ctx.fillStyle='#9aa1b1';ctx.font='10px system-ui';ctx.fillText(LAY_NAMES[lay.sel],W/2-188,H-22);
 pill(LB.minus,'−','#ffffff',false,22);pill(LB.plus,'+','#ffffff',false,22);pill(LB.reset,'RESTABLECER','#ffffff',false,13);pill(LB.done,'LISTO','#2fcf73',false,15);
 ctx.textBaseline='alphabetic';
}
// ---- Pantalla de ajustes (menu principal y pausa) ----
const FS_OK=!!(document.documentElement&&(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen));
const BTN_FS={x:W/2-220,y:372,w:FS_OK?212:0,h:30},BTN_ED={x:FS_OK?W/2+8:W/2-220,y:372,w:FS_OK?212:440,h:30},BTN_SBACK={x:W/2-100,y:476,w:200,h:40};
const gfxBtn=i=>({x:W/2-220+i*150,y:274,w:140,h:30}),tszBtn=i=>({x:W/2-220+i*150,y:330,w:140,h:30});
const setRowRect=i=>({x:W/2-220,y:i?178:102,w:440,h:72});
function toggleFS(){try{if(document.fullscreenElement||document.webkitFullscreenElement)(document.exitFullscreen||document.webkitExitFullscreen).call(document);else{const d=document.documentElement;(d.requestFullscreen||d.webkitRequestFullscreen).call(d)}}catch(e){}}
function settingsClick(){
 if(devPanel){devClick();return} // sección oculta abierta: captura todos los clics
 if(inR(DEV_TAP)){const t=performance.now();devTap.n=(t-devTap.t<1500?devTap.n:0)+1;devTap.t=t;if(devTap.n>=5){devTap.n=0;devOpen()}return} // 5 toques seguidos en el título «AJUSTES»
 if(inR(BTN_SBACK)){setOpen=false;return}
 if(inR(BTN_ED)){layEdit=true;lay.sel='mv';lay.drag=null;return}
 for(let i=0;i<2;i++)if(inR(setRowRect(i))){if(i===0)cfg.touch=!cfg.touch;else cfg.lefty=!cfg.lefty;saveCfg();tjReset();return}
 for(let i=0;i<3;i++)if(inR(tszBtn(i))){cfg.ts=['small','normal','large'][i];saveCfg();applyTS();tjReset();return}
 for(let i=0;i<3;i++)if(inR(gfxBtn(i))){cfg.gfx=['low','normal','high'][i];saveCfg();applyGfx();return}
 if(FS_OK&&inR(BTN_FS))fsReq=true;
}
function drawSettings(){
 ctx.fillStyle='rgba(4,6,12,.84)';ctx.fillRect(0,0,W,H);
 card(W/2-250,50,500,490,20,0.08);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 36px system-ui';ctx.fillText('AJUSTES',W/2,86);
 const rows=[['CONTROLES TÁCTILES','Muestra dos joysticks en pantalla: uno para moverte y otro para apuntar y atacar. Se activan solos en celulares y tablets.',cfg.touch],
  ['MODO ZURDO','Intercambia los lados: el joystick de movimiento pasa a la derecha y el de apuntar y atacar a la izquierda.',cfg.lefty]];
 rows.forEach((r,i)=>{const b=setRowRect(i),hov=inR(b);card(b.x,b.y,b.w,b.h,14,hov?0.1:0.05);
  ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 16px system-ui';ctx.fillText(r[0],b.x+20,b.y+18);
  ctx.fillStyle='#9aa1b1';ctx.font='12px system-ui';wrapLines(r[1],b.w-130).forEach((ln,j)=>ctx.fillText(ln,b.x+20,b.y+36+j*14));
  const sx=b.x+b.w-76,sy=b.y+b.h/2-14;ctx.fillStyle=r[2]?'#2fcf73':'rgba(255,255,255,.14)';ctx.beginPath();ctx.roundRect(sx,sy,56,28,14);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(sx+(r[2]?42:14),sy+14,11,0,7);ctx.fill()});
 {ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 14px system-ui';ctx.fillText('GRÁFICOS',W/2-220,262);ctx.fillStyle='#9aa1b1';ctx.font='11px system-ui';ctx.fillText('Bajos: más fluido en equipos lentos. Altos: más nitidez y efectos.',W/2-140,262);
  ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 14px system-ui';ctx.fillText('TAMAÑO TÁCTIL',W/2-220,318);ctx.fillStyle='#9aa1b1';ctx.font='11px system-ui';ctx.fillText('Tamaño de los joysticks y botones en pantalla.',W/2-90,318);
  ['small','normal','large'].forEach((k,i)=>{const b=tszBtn(i),on=cfg.ts===k;card(b.x,b.y,b.w,b.h,10,on?0.2:(inR(b)?0.1:0.05));if(on){ctx.strokeStyle='#2fcf73';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(b.x,b.y,b.w,b.h,10);ctx.stroke()}ctx.textAlign='center';ctx.fillStyle=on?'#fff':'#9aa1b1';ctx.font='bold 14px system-ui';ctx.fillText(TS_LV[k].n,b.x+b.w/2,b.y+b.h/2)});
  ['low','normal','high'].forEach((k,i)=>{const b=gfxBtn(i),on=cfg.gfx===k;card(b.x,b.y,b.w,b.h,10,on?0.2:(inR(b)?0.1:0.05));if(on){ctx.strokeStyle='#2fcf73';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(b.x,b.y,b.w,b.h,10);ctx.stroke()}ctx.textAlign='center';ctx.fillStyle=on?'#fff':'#9aa1b1';ctx.font='bold 14px system-ui';ctx.fillText(GFX_LV[k].n,b.x+b.w/2,b.y+b.h/2)})}
 if(FS_OK)pill(BTN_FS,(document.fullscreenElement||document.webkitFullscreenElement)?'SALIR PANT. COMPLETA':'PANTALLA COMPLETA','#ffffff',false,13);
 pill(BTN_ED,'EDITAR CONTROLES','#ffffff',false,13);
 const y0=FS_OK?410:374; // vista previa de la disposicion
 ctx.save();ctx.globalAlpha=cfg.touch?1:0.35;
 ctx.strokeStyle='rgba(255,255,255,.25)';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(W/2-170,y0,340,56,14);ctx.stroke();
 for(const mv of[true,false]){const left=mv===mvLeft(),cx=W/2+(left?-110:110),cy=y0+24;
  ctx.fillStyle=mv?'rgba(255,255,255,.07)':shade('#4da3ff',0,0.2);ctx.beginPath();ctx.arc(cx,cy,20,0,7);ctx.fill();ctx.strokeStyle=mv?'rgba(255,255,255,.35)':'rgba(120,190,255,.8)';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle=mv?'rgba(255,255,255,.3)':'rgba(160,210,255,.7)';ctx.beginPath();ctx.arc(cx+(left?4:-4),cy-2,9,0,7);ctx.fill();
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#9aa1b1';ctx.font='bold 10px system-ui';ctx.fillText(mv?'MOVER':'APUNTAR / ATACAR',cx,y0+48)}
 ctx.restore();
 pill(BTN_SBACK,'VOLVER','#ffffff',false,16);
 if(devPanel)drawDev();
 ctx.textBaseline='alphabetic';
}

// ---- Sección oculta de Ajustes: MODO PRUEBAS ----
// Cómo abrirla: en AJUSTES, toca/clica 5 veces seguidas el título «AJUSTES». Aparece un teclado numérico (o usa el teclado físico: dígitos · Retroceso · Enter · Esc).
// Código DEV_CODE → monedas infinitas (∞) y toda la tienda desbloqueada (cuenta como comprada). No modifica tu saldo ni tus compras reales:
// al desactivarlo (mismo panel) todo vuelve a como estaba. Queda guardado en el navegador (DEV_KEY) hasta que lo desactives.
const DEV_TAP={x:W/2-110,y:62,w:220,h:38},devTap={n:0,t:0};
const DEV_P={x:W/2-180,y:56,w:360,h:480},DEV_X={x:W/2-90,y:484,w:180,h:38},DEV_OFF={x:W/2-130,y:392,w:260,h:46};
const DEV_LAB=['1','2','3','4','5','6','7','8','9','←','0','OK'];
const devKeyR=i=>({x:DEV_P.x+35+(i%3)*100,y:224+Math.floor(i/3)*62,w:90,h:52});
let devPanel=false,devBuf='',devMsg='',devMsgT=0,devMsgOk=false;
function devSay(m,ok){devMsg=m;devMsgOk=ok;devMsgT=performance.now()}
function devOpen(){devPanel=true;devBuf='';devMsg='';if(sfxOk('devopen',200))sfxTone(520,780,0.14,0.06,'triangle')}
function devSet(on){
 devOn=on;try{localStorage.setItem(DEV_KEY,on?'1':'0')}catch(e){}
 if(on)coinBank=DEV_COINS;
 else{coinBank=loadCoins(); // vuelve el saldo real
  shopData.rel=shopData.rel.filter(x=>shopData.own.includes(x));if(!shopData.own.includes(shopData.kill))shopData.kill='';saveShop()} // se quita lo equipado que no habías comprado
}
function devTry(){
 if(devBuf===DEV_CODE){devSet(true);devBuf='';devSay('¡MODO PRUEBAS ACTIVADO!',true);sfxCoin(2)}
 else{devBuf='';devSay('Código incorrecto',false);if(sfxOk('devno',150))sfxTone(150,90,0.16,0.1,'square')}
}
function devType(d){if(devBuf.length<DEV_CODE.length)devBuf+=d;devMsg=''}
function devClick(){
 if(inR(DEV_X)){devPanel=false;return}
 if(devOn){if(inR(DEV_OFF)){devSet(false);devSay('Modo pruebas desactivado',false)}return}
 for(let i=0;i<12;i++)if(inR(devKeyR(i))){const k=DEV_LAB[i];if(k==='←'){devBuf=devBuf.slice(0,-1);devMsg=''}else if(k==='OK')devTry();else devType(k);return}
}
function devKey(e){ // teclado físico mientras el panel está abierto
 if(e.code==='Escape'){e.preventDefault();devPanel=false;return}
 if(devOn){if(e.code==='Enter'||e.code==='NumpadEnter'){e.preventDefault();devPanel=false}return}
 const m=/^(?:Digit|Numpad)([0-9])$/.exec(e.code);
 if(m){e.preventDefault();devType(m[1])}
 else if(e.code==='Backspace'){e.preventDefault();devBuf=devBuf.slice(0,-1);devMsg=''}
 else if(e.code==='Enter'||e.code==='NumpadEnter'){e.preventDefault();devTry()}
}
function drawDev(){
 const P=DEV_P,t=performance.now(),msgOn=devMsg&&t-devMsgT<3000;
 ctx.save();ctx.fillStyle='rgba(2,3,8,.88)';ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#10131b';ctx.beginPath();ctx.roundRect(P.x,P.y,P.w,P.h,20);ctx.fill(); // fondo sólido: que no se transparente Ajustes
 card(P.x,P.y,P.w,P.h,20,0.07);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffd54a';ctx.font='bold 24px system-ui';ctx.fillText('MODO PRUEBAS',W/2,P.y+36);
 if(devOn){
  ctx.fillStyle='rgba(47,207,115,.18)';ctx.beginPath();ctx.roundRect(W/2-56,P.y+62,112,30,15);ctx.fill();ctx.strokeStyle='#2fcf73';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#2fcf73';ctx.font='bold 15px system-ui';ctx.fillText('ACTIVO',W/2,P.y+78);
  ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='bold 15px system-ui';
  ctx.fillText('● Monedas infinitas',P.x+44,P.y+124);ctx.fillText('● Tienda completa desbloqueada',P.x+44,P.y+152);
  ctx.fillStyle='#9aa1b1';ctx.font='12px system-ui';ctx.fillText('Tu saldo y tus compras reales no se tocan:',P.x+44,P.y+186);ctx.fillText('al desactivarlo vuelve todo como estaba.',P.x+44,P.y+204);
  coinIcon(W/2-44,P.y+262,17,Math.max(0.25,Math.abs(Math.cos(t/1000*2.2))));
  ctx.textAlign='left';ctx.fillStyle='#ffd54a';ctx.font='bold 40px system-ui';ctx.fillText('∞',W/2-14,P.y+264);
  pill(DEV_OFF,'DESACTIVAR','#ff6b82',false,15);
 }else{
  ctx.fillStyle='#9aa1b1';ctx.font='12px system-ui';ctx.fillText('Ingresá el código',W/2,P.y+68);
  const age=t-devMsgT,sh=(msgOn&&!devMsgOk&&age<350)?Math.sin(age/25)*6*(1-age/350):0; // sacudida si el código es incorrecto
  card(P.x+30+sh,P.y+84,300,52,12,0.08);
  for(let i=0;i<DEV_CODE.length;i++){const cx=W/2+(i-(DEV_CODE.length-1)/2)*34+sh,cy=P.y+110;
   if(i<devBuf.length){ctx.fillStyle='#fff';ctx.font='bold 30px system-ui';ctx.fillText(devBuf[i],cx,cy+1)}
   else{ctx.fillStyle='rgba(255,255,255,.22)';ctx.fillRect(cx-7,cy+10,14,3)}}
  for(let i=0;i<12;i++){const k=DEV_LAB[i],ok=k==='OK';pill(devKeyR(i),k,ok?'#2fcf73':'#ffffff',ok,ok?18:24)}
 }
 if(msgOn){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 14px system-ui';ctx.fillStyle=devMsgOk?'#2fcf73':'#ff8a8a';ctx.fillText(devMsg,W/2,devOn?P.y+316:P.y+152)}
 pill(DEV_X,'CERRAR','#ffffff',false,15);
 ctx.restore();
}


// ---- Helpers ----
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// addDmg (números de daño) vive ahora en js/16_feedback_y_cuenta.js
function spawnEnemy(k,ang){ // genera un enemigo de la oleada actual alrededor del jugador (ang: dirección del grupo)
 if(enemies.length>=MAX_ENEMIES)return false;
 const n=wave,base=ENEMIES[k];
 const t=Object.assign({},base,{speed:base.speed*Math.min(1.35,1+(n-1)*0.025),dmg:Math.round(base.dmg*(1+(n-1)*0.05))});
 let hpM=1;if(mode==='survival'){if(wMod==='horda'){hpM=WM.hordaHp;t.dmg=Math.max(1,Math.round(t.dmg*WM.hordaDmg))}else if(wMod==='gigantes'){hpM=WM.gigHp;t.r=Math.round(t.r*WM.gigR)}else if(wMod==='frenesi'){hpM=WM.frenHp;t.speed*=WM.frenV}}
 const el=eliteRoll(k);if(el)eliteTune(t,el); // élite (js/15): Blindado / Frenético / Vampírico
 const target=mode==='defense'&&defenseCore?defenseCore:player;
 let px=0,py=0,ok=false;
 for(let i=0;i<14&&!ok;i++){const a=(ang===undefined?Math.random()*6.283:ang+(Math.random()-0.5)*0.7),d=600+Math.random()*150;px=clamp(target.x+Math.cos(a)*d,t.r,WW-t.r);py=clamp(target.y+Math.sin(a)*d,t.r,WH-t.r);ok=freeSpot(px,py,t.r)}
 if(!ok)return false;
 const ne=initEnemy({k,t,x:px,y:py,
  r:t.r,color:t.color,health:mkHealth(Math.max(1,Math.round(t.hp*(1+(n-1)*0.12)*hpM))),atk:0,wander:Math.random()*6.283,wt:0,los:false,losT:Math.random()*0.2,sx:px,sy:py,sT:0.5,nudge:0,ndir:1,strafe:Math.random()<0.5?1:-1});
 if(el)eliteInit(ne,el);enemies.push(ne);
 wLast.x=px;wLast.y=py;return true;
}

// ---- Disparo del jugador ----
function shoot(){
 stats.shots++;const w=CHARS[charId].w,mx=mouse.x+cam.x,my=mouse.y+cam.y;
 const base=Math.atan2(my-player.y,mx-player.x);
 let ox=0,oy=0;
 if(w.dual){barrel^=1;const s=barrel?10:-10;ox=-Math.sin(base)*s;oy=Math.cos(base)*s}
 for(let i=0;i<w.pellets;i++){
  const a=base+(Math.random()-0.5)*2*w.spread;
  bullets.push({x:player.x+Math.cos(base)*player.r+ox,y:player.y+Math.sin(base)*player.r+oy,
   vx:Math.cos(a)*w.speed,vy:Math.sin(a)*w.speed,life:w.range/w.speed,dmg:w.dmg,r:w.r,color:player.color});
 }
}

// ---- IA de enemigos: wander -> chase -> attack ----
function exploderAI(e,dt,d,ux,uy){
 const b=e.xpl,t=e.t;
 if(b.ph==='hunt'){
  if(d<=EXPL_TRIGGER){b.ph='arming';b.t=0}
  else{const q=pathDir(e,ux,uy);return[q[0]*t.speed,q[1]*t.speed]}
 }
 b.t+=dt;
 if(b.t>=EXPL_FUSE){explodeEnemy(e);return[0,0]}
 if(b.t<0.18)return[ux*t.speed*0.55,uy*t.speed*0.55];
 return[0,0];
}
function explodeEnemy(e){
 if(e.exploded)return;
 e.exploded=true;
 rings.push({x:e.x,y:e.y,t:0,max:0.42,r0:8,r1:EXPL_RADIUS,col:'255,83,52',w:12});
 burst(e.x,e.y,'#ff593f',24);burst(e.x,e.y,'#ffd18a',12);
 shake=Math.max(shake,12);hitStop=Math.max(hitStop,0.045);
 if(player.health.alive&&Math.hypot(player.x-e.x,player.y-e.y)<=EXPL_RADIUS+player.r)hurtPlayer(e.t.dmg,e);
 for(const q of bots)if(q.health.alive&&Math.hypot(q.x-e.x,q.y-e.y)<=EXPL_RADIUS+q.r)botHurt(q,e.t.dmg);
 if(defenseCore&&Math.hypot(defenseCore.x-e.x,defenseCore.y-e.y)<=EXPL_RADIUS+defenseCore.r)damageCore(e.t.dmg);
}
function damageCore(n){
 const c=defenseCore;if(!c||c.hp<=0)return;
 const d=Math.min(n,c.hp);c.hp-=d;if(d>0)achNH=false;c.hitAt=performance.now();shake=Math.max(shake,Math.min(10,2+d*0.2));
 if(dmgNums.length<60)dmgNums.push({x:c.x,y:c.y-c.r-14,n:'-'+Math.round(d),t:0.9,color:'#ff8c68'});
 if(c.hp<=0){c.hp=0;over=true;overT=0;player.health.hp=0;finishRun();banner={t:2.2,max:2.2,text:'¡EL PUNTO HA CAÍDO!',col:'#ff5d62'}}
}
function updateDefenseEnemy(e,dt){
 const c=defenseCore,t=e.t,dx=c.x-e.x,dy=c.y-e.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
 let vx=0,vy=0;e.atk-=dt;if(t.devo)devTick(e,dt);
 if(t.exploder){const q=exploderAI(e,dt,d,ux,uy);vx=q[0];vy=q[1]}
 else if(d>c.r+e.r+4){const q=pathDir(e,ux,uy);vx=q[0]*t.speed;vy=q[1]*t.speed;if(!t.boss&&!(e.xpl&&e.xpl.ph!=='hunt')){const w=sepVec(e,t,Math.min(1,Math.max(0.25,(d-c.r-e.r)/120)));vx+=w[0];vy+=w[1]}}
 else if(e.atk<=0){e.atk=t.boss?0.85:0.8;damageCore(t.dmg)}
 e.x=clamp(e.x+vx*dt,e.r,WW-e.r);e.y=clamp(e.y+vy*dt,e.r,WH-e.r);pushOut(e);
}
// ---- Estrategias estilo fantasmas de Pac-Man (cuerpo a cuerpo): cada enemigo recibe un rol por turnos y solo lo usa con línea de visión y a más de ~170 px; cerca de ti todos van a por ti ----
// 0 BLINKY: directo (abanico a izq./der.) · 1 PINKY: emboscada, va al punto por delante de tu rumbo · 2 INKY: tenaza, usa la posición de un Blinky para cortarte por el otro lado · 3 CLYDE: se acerca, pero a <220 px huye un momento y vuelve
const GH={hx:1,hy:0,n:0};
function ghostTarget(r,e){let x,y;
 if(r===1){x=player.x+GH.hx*180;y=player.y+GH.hy*180}
 else{let b=null;for(const o of enemies)if(o!==e&&o.gh===0&&o.health.alive){b=o;break}
  const px=player.x+GH.hx*90,py=player.y+GH.hy*90;
  if(b){x=2*px-b.x;y=2*py-b.y;const dx=x-player.x,dy=y-player.y,l=Math.hypot(dx,dy);if(l>380){x=player.x+dx/l*380;y=player.y+dy/l*380}}
  else{x=player.x-GH.hx*180;y=player.y-GH.hy*180}} // sin Blinky: te cierra por detrás
 return[clamp(x,e.r,WW-e.r),clamp(y,e.r,WH-e.r)]}
function ghostDir(e,dt,d,ux,uy,contact){
 if(e.gh===undefined){e.gh=(GH.n++)%4;e.shy=0;e.shc=0;e.gt=0;e.gok=false}
 const r=e.gh;
 if(r===3){e.shc-=dt;if(e.shy>0)e.shy-=dt;else if(e.los&&d<220&&e.shc<=0){e.shy=1.3;e.shc=3.5}
  if(e.shy>0)return[-ux*0.8-uy*e.strafe*0.5,-uy*0.8+ux*e.strafe*0.5]}
 if((r===1||r===2)&&e.los&&d>170){
  e.gt-=dt;if(e.gt<=0){e.gt=0.25;const g=ghostTarget(r,e);e.gx=g[0];e.gy=g[1];e.gok=freeSpot(g[0],g[1],e.r)&&clearLine(e.x,e.y,g[0],g[1],e.r)}
  const dx=e.gx-e.x,dy=e.gy-e.y,gd=Math.hypot(dx,dy);if(e.gok&&gd>30)return[dx/gd,dy/gd]}
 const q=pathDir(e,ux,uy),fk=e.los?Math.min(1,(d-contact)/350)*e.strafe*0.5:0,fn=Math.hypot(1,fk);
 return[(q[0]-uy*fk)/fn,(q[1]+ux*fk)/fn]}
// ---- FANTASMA y MORTERO ----
let mortars=[];
// Fantasma: sólido ~3 s (te persigue y golpea al contacto) → se desvanece 0,4 s → intangible (nada le hace daño, las balas y las paredes lo atraviesan) y vuela a un punto a tu ESPALDA (opuesto a donde apuntas) → reaparece 0,5 s quieto y vulnerable → vuelve a empezar
function phantomAI(e,dt,d,ux,uy){const a=e.fa,t=e.t;a.t-=dt;let vx=0,vy=0;
 if(a.ph==='solid'){e.pz=false;
  if(d>e.r+player.r){const q=pathDir(e,ux,uy);vx=q[0]*t.speed;vy=q[1]*t.speed}else if(e.atk<=0&&tacCanHit()){e.atk=0.9;tacHit();hurtPlayer(t.dmg,e)}
  if(a.t<=0&&d>140){a.ph='fade';a.t=0.4}}
 else if(a.ph==='fade'){vx=ux*t.speed*0.3;vy=uy*t.speed*0.3;if(a.t<=0){a.ph='ghost';a.t=1.8;e.pz=true;rings.push({x:e.x,y:e.y,t:0,max:0.3,r0:e.r,r1:e.r+36,col:'190,210,255',w:3})}}
 else if(a.ph==='ghost'){e.pz=true;const ag=Math.atan2(mouse.y+cam.y-player.y,mouse.x+cam.x-player.x),dx=player.x-Math.cos(ag)*115-e.x,dy=player.y-Math.sin(ag)*115-e.y,dd=Math.hypot(dx,dy)||1;
  vx=dx/dd*t.speed*2.7;vy=dy/dd*t.speed*2.7;
  if(dd<28||a.t<=0){a.ph='appear';a.t=0.5;e.pz=false;e.atk=0.6;burst(e.x,e.y,'#cfe0ff',6);rings.push({x:e.x,y:e.y,t:0,max:0.3,r0:6,r1:e.r+30,col:'190,210,255',w:3})}}
 else{e.pz=false;if(a.t<=0){a.ph='solid';a.t=2.6+Math.random()*1.4}}
 return[vx,vy]}
function phAlpha(e){const a=e.fa;return a.ph==='fade'?0.22+0.78*Math.max(0,a.t/0.4):a.ph==='ghost'?0.22:a.ph==='appear'?1-0.78*Math.max(0,a.t/0.5):1}
function drawPhantom(e){const f=e.face||0;ctx.save();ctx.globalAlpha=phAlpha(e);ctx.fillStyle='#10162e';
 for(const s of[-1,1]){ctx.beginPath();ctx.ellipse(e.x+Math.cos(f)*e.r*0.35-Math.sin(f)*s*e.r*0.32,e.y+Math.sin(f)*e.r*0.35+Math.cos(f)*s*e.r*0.32,e.r*0.16,e.r*0.24,f,0,7);ctx.fill()}
 if(e.pz){ctx.globalAlpha=0.5;ctx.strokeStyle='#cfe0ff';ctx.setLineDash([4,5]);ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(e.x,e.y,e.r+4,0,7);ctx.stroke()}
 ctx.restore()}
// Mortero: se mantiene lejos (300-470 px) y cada ~3 s lanza un obús a TU posición de ese instante: círculo de aviso 1,15 s y explota (castiga quedarse quieto); no necesita línea de visión
function mortarAI(e,dt,d,ux,uy){const t=e.t;let vx,vy;
 if(!e.los||d>470){const q=pathDir(e,ux,uy);vx=q[0]*t.speed;vy=q[1]*t.speed}
 else if(d<300){vx=-ux*t.speed;vy=-uy*t.speed}
 else{vx=-uy*e.strafe*t.speed*0.5;vy=ux*e.strafe*t.speed*0.5}
 if(d<620&&e.atk<=0){e.atk=3.2;mortars.push({x:player.x,y:player.y,t:0,max:1.15,r:68,dmg:t.dmg});burst(e.x,e.y-e.r*0.5,'#ffd9a0',4);sfxCompShot()}
 return[vx,vy]}
function updateMortars(dt){for(let i=mortars.length-1;i>=0;i--){const m=mortars[i];m.t+=dt;if(m.t<m.max)continue;mortars.splice(i,1);
 rings.push({x:m.x,y:m.y,t:0,max:0.4,r0:10,r1:m.r+14,col:'255,170,80',w:6});burst(m.x,m.y,'#ffb866',10);burst(m.x,m.y,'#fff1d0',5);shake=Math.max(shake,5);
 if(player.health.alive&&Math.hypot(player.x-m.x,player.y-m.y)<=m.r+player.r*0.6)hurtPlayer(m.dmg,null);
 for(const q of bots)if(q.health.alive&&Math.hypot(q.x-m.x,q.y-m.y)<=m.r+q.r)botHurt(q,m.dmg)}}
function drawMortars(){for(const m of mortars){if(!visible(m,100))continue;const p=m.t/m.max;ctx.save();
 ctx.fillStyle='rgba(255,140,50,'+(0.10+0.22*p)+')';ctx.beginPath();ctx.arc(m.x,m.y,m.r,0,7);ctx.fill();
 ctx.fillStyle='rgba(255,120,40,'+(0.18+0.3*p)+')';ctx.beginPath();ctx.arc(m.x,m.y,m.r*p,0,7);ctx.fill();
 ctx.strokeStyle='rgba(255,190,110,.9)';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(m.x,m.y,m.r,0,7);ctx.stroke();
 ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(m.x-10,m.y);ctx.lineTo(m.x+10,m.y);ctx.moveTo(m.x,m.y-10);ctx.lineTo(m.x,m.y+10);ctx.stroke();ctx.restore()}}
function drawMortarTube(e){const a=Math.atan2(player.y-e.y,player.x-e.x);ctx.save();ctx.translate(e.x,e.y);ctx.rotate(a);ctx.fillStyle='#5a4326';ctx.fillRect(2,-4,e.r+6,8);ctx.fillStyle='#2a1d0e';ctx.fillRect(e.r+4,-5,4,10);ctx.restore()}
// =====================================================================================================================
// ---- ENEMIGOS NUEVOS (v80): ECO · PARÁSITO DE ULTI · BOTIQUÍN TRAMPA (Mímico) ----
// =====================================================================================================================
const spPct=(n,mx)=>Math.max(1,Math.round(n/mx*100));
function ultRef(){const p=player;if(!p)return null;if(p.ul)return p.ul;for(const k of['fi','st','ki','or','cb','mz','ra','wr','sv','sk','jo','sw','rp','bb','bt','un'])if(p[k]&&p[k].ult)return p[k].ult;return null} // objeto {charge} de la ulti del héroe actual (cada héroe la guarda en un sitio distinto)
function ultMax(){const c=CHARS[charId];return(c.ult&&c.ult.max)||(c.melee&&c.melee.ult&&c.melee.ult.max)||100}
function sfxLeech(){if(!sfxOk('leech',120))return;sfxTone(620,160,0.16,0.09,'sawtooth');sfxHiss('bandpass',1800,600,0.1,0.08,2)}
function sfxEcho(){if(!sfxOk('echo',200))return;sfxTone(330,330,0.28,0.06,'sine');sfxTone(334,334,0.28,0.05,'sine',0.02);sfxTone(660,990,0.3,0.04,'triangle',0.05)}
function sfxMimic(){if(!sfxOk('mimic',300))return;sfxTone(190,70,0.22,0.16,'square');sfxHiss('lowpass',1400,300,0.18,0.18,1)}

// ---- ECO (desde la oleada 11) ----
// Graba hacia dónde atacas (mientras mantienes el clic). Se queda quieto "escuchando" 0,55 s y luego marca en el suelo las líneas de tus últimos ataques (1 línea de la oleada 11, 2 de la 12, 3 de la 15).
// 1 s después, un disparo fantasma (tu color; proyectil o tajo según tu héroe) recorre cada línea EN SENTIDO CONTRARIO: sale del punto al que habría llegado tu ataque y vuelve hacia ti. Se esquiva saliéndote de la línea.
const ECHOC={listen:0.55,tele:1.0,stag:0.25,cd:4.2,spd:520,mem:2.6,sep:0.5,maxL:460,minL:140};
const ECHO={rec:[]};let echoPend=[];
function echoRec(){const r=ECHO.rec;if(r.length&&time-r[r.length-1].t<0.28)return;r.push({a:player.ang,t:time});if(r.length>10)r.shift()} // muestra del ángulo de ataque cada ~0,28 s
function echoCount(){return mode==='test'?2:wave>=15?3:wave>=12?2:1}
function echoSnap(n){const out=[],rec=ECHO.rec; // los ángulos distintos más recientes
 for(let i=rec.length-1;i>=0&&out.length<n;i--){const r=rec[i];if(time-r.t>ECHOC.mem)break;let ok=true;for(const o of out){if(Math.abs(Math.atan2(Math.sin(r.a-o.a),Math.cos(r.a-o.a)))<ECHOC.sep){ok=false;break}}if(ok)out.push({a:r.a})}
 return out}
function echoRelease(e,snap){
 if(!player.health.alive||!snap||!snap.length)return;
 const mel=MELEE_CHARS.includes(charId),ax0=player.x+player.vx*0.8,ay0=player.y+player.vy*0.8,ok=freeSpot(ax0,ay0,10),ax=ok?ax0:player.x,ay=ok?ay0:player.y; // la línea pasa por donde estarás (un poco por delante de tu rumbo)
 snap.forEach((s,i)=>{const dx=Math.cos(s.a),dy=Math.sin(s.a);let L=0,px=0,py=0;
  for(let l=ECHOC.maxL;l>=ECHOC.minL;l-=40){const x=ax+dx*l,y=ay+dy*l;if(x<20||y<20||x>WW-20||y>WH-20)continue;if(freeSpot(x,y,10)&&clearLine(x,y,ax,ay,6)){L=l;px=x;py=y;break}}
  if(!L)return;
  echoPend.push({px,py,a:s.a+Math.PI,L,t:0,max:ECHOC.tele+i*ECHOC.stag,col:player.color,r:mel?14:8,mel,dmg:e.t.dmg})});
 rings.push({x:e.x,y:e.y,t:0,max:0.4,r0:e.r,r1:e.r+50,col:'205,184,255',w:3});sfxEcho()}
function updateEchoes(dt){for(let i=echoPend.length-1;i>=0;i--){const p=echoPend[i];p.t+=dt;if(p.t<p.max)continue;echoPend.splice(i,1);
 ebullets.push({x:p.px,y:p.py,vx:Math.cos(p.a)*ECHOC.spd,vy:Math.sin(p.a)*ECHOC.spd,life:p.L/ECHOC.spd+0.7,dmg:p.dmg,r:p.r,col:p.col,echo:true,ang:p.a,mel:p.mel});
 burst(p.px,p.py,p.col,6);rings.push({x:p.px,y:p.py,t:0,max:0.3,r0:6,r1:34,col:'220,210,255',w:3})}}
function echoAI(e,dt,d,ux,uy){const t=e.t,a=e.ec;let vx=0,vy=0;a.cd-=dt;
 if(a.ph==='listen'){a.t-=dt;if(a.t<=0){echoRelease(e,a.snap);a.ph='idle';a.cd=ECHOC.cd+Math.random()*1.6;a.snap=null}return[0,0]} // quieto mientras escucha
 if(!e.los||d>400){const q=(!e.los&&tacFirePos(e,dt))||pathDir(e,ux,uy);vx=q[0]*t.speed;vy=q[1]*t.speed}
 else{if(d<230){vx=-ux*t.speed;vy=-uy*t.speed}
  else{vx=-uy*e.strafe*t.speed*0.5;vy=ux*e.strafe*t.speed*0.5}
  const k=tacKeepSight(e,vx,vy);vx=k[0];vy=k[1]}
 if(a.cd<=0&&d<620&&e.los){const rec=ECHO.rec;if(rec.length&&time-rec[rec.length-1].t<ECHOC.mem){const s=echoSnap(echoCount());if(s.length){a.ph='listen';a.t=ECHOC.listen;a.snap=s}}}
 return[vx,vy]}
function drawEcho(e){const tm=performance.now()/1000,r=e.r,a=e.ec,f=Math.atan2(player.y-e.y,player.x-e.x),ox=Math.cos(f+1.5708)*5,oy=Math.sin(f+1.5708)*5,w=1+0.4*Math.sin(tm*6);
 ctx.save();ctx.strokeStyle='#cdb8ff';ctx.lineWidth=2;ctx.globalAlpha=0.38; // imagen doble desfasada
 for(const s of[-1,1]){ctx.beginPath();ctx.arc(e.x+ox*s*w,e.y+oy*s*w,r,0,7);ctx.stroke()}
 for(let i=0;i<3;i++){const k=(tm*1.4+i/3)%1;ctx.globalAlpha=0.5*(1-k);ctx.beginPath();ctx.arc(e.x,e.y,r+4+k*22,f-0.7,f+0.7);ctx.stroke()} // ondas de sonido hacia ti
 if(a.ph==='listen'){const k=1-Math.max(0,a.t/ECHOC.listen);ctx.globalAlpha=0.9;ctx.strokeStyle=player.color;ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,r+4+34*(1-k),0,7);ctx.stroke();
  ctx.lineWidth=2.5;if(a.snap)for(const s of a.snap){ctx.beginPath();ctx.moveTo(e.x+Math.cos(s.a)*(r+8),e.y+Math.sin(s.a)*(r+8));ctx.lineTo(e.x+Math.cos(s.a)*(r+24),e.y+Math.sin(s.a)*(r+24));ctx.stroke()}} // marcas: los ángulos que está grabando
 ctx.restore()}
function drawEchoPend(){const tm=performance.now()/1000;for(const p of echoPend){const k=Math.min(1,p.t/p.max),dx=Math.cos(p.a),dy=Math.sin(p.a),L=p.L+160;
 if(!visible({x:p.px+dx*L*0.5,y:p.py+dy*L*0.5},L))continue;
 ctx.save();ctx.lineCap='round';ctx.strokeStyle=p.col;
 ctx.globalAlpha=0.06+0.15*k;ctx.lineWidth=p.r*2;ctx.beginPath();ctx.moveTo(p.px,p.py);ctx.lineTo(p.px+dx*L,p.py+dy*L);ctx.stroke(); // corredor de impacto
 ctx.globalAlpha=0.35+0.45*k;ctx.lineWidth=2;ctx.setLineDash([10,9]);ctx.lineDashOffset=-tm*70;ctx.beginPath();ctx.moveTo(p.px,p.py);ctx.lineTo(p.px+dx*L,p.py+dy*L);ctx.stroke();ctx.setLineDash([]);
 ctx.globalAlpha=0.9;ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.px,p.py,10+26*(1-k),0,7);ctx.stroke(); // boca del eco: anillo que se cierra
 ctx.lineWidth=2.5;for(let i=0;i<4;i++){const u=((tm*0.9+i/4)%1)*p.L,cx=p.px+dx*u,cy=p.py+dy*u;ctx.globalAlpha=0.3+0.5*k;ctx.beginPath();ctx.moveTo(cx-dx*7-dy*6,cy-dy*7+dx*6);ctx.lineTo(cx,cy);ctx.lineTo(cx-dx*7+dy*6,cy-dy*7-dx*6);ctx.stroke()} // flechas en el sentido del disparo
 ctx.restore()}}
function drawEchoBolt(b){const a=b.ang;ctx.save();ctx.fillStyle=b.col;
 for(let i=3;i>=1;i--){ctx.globalAlpha=0.1*(4-i);ctx.beginPath();ctx.arc(b.x-b.vx*0.028*i,b.y-b.vy*0.028*i,b.r*(1.1-0.12*i),0,7);ctx.fill()}
 if(b.mel){ctx.strokeStyle=b.col;ctx.lineCap='round';ctx.globalAlpha=0.9;ctx.lineWidth=6;ctx.beginPath();ctx.arc(b.x-Math.cos(a)*8,b.y-Math.sin(a)*8,22,a-1.0,a+1.0);ctx.stroke();ctx.globalAlpha=0.7;ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke()}
 else{ctx.globalAlpha=0.9;ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,7);ctx.fill();ctx.globalAlpha=0.9;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(b.x,b.y,b.r*0.45,0,7);ctx.fill()}
 ctx.restore()}

// ---- PARÁSITO DE ULTI (desde la oleada 10) ----
// Corre hacia ti y se pega: orbita por tu borde y drena un 8,5 % de tu carga de ulti por segundo (la que tengas, sea cual sea tu héroe). Mátalo y recuperas lo robado +25 %. Si no tienes carga, muerde (la mitad de su daño cada 1,1 s). Un enemigo congelado deja de drenar.
const LEECH={rate:0.085,refund:1.25,tick:1.1};
function leechAI(e,dt,d,ux,uy){const t=e.t,a=e.lc;let vx=0,vy=0;
 if(a.at&&!player.health.alive)a.at=false;
 if(a.at){
  a.ang+=dt*1.5;const R=player.r+e.r*0.2;e.x=player.x+Math.cos(a.ang)*R;e.y=player.y+Math.sin(a.ang)*R;
  const u=ultRef(),mx=ultMax();
  if(u&&u.charge>0){const dr=Math.min(u.charge,mx*LEECH.rate*dt);achUltFull=false;u.charge-=dr;a.st+=dr;a.fl+=dr; // achUltFull: que perder la carga no cuente como "usar la ulti" en los logros
   if(a.fl>=mx*0.1){a.fl=0;if(dmgNums.length<55)dmgNums.push({x:player.x+(Math.random()-0.5)*20,y:player.y-34,n:'ULTI −'+spPct(a.st,mx)+'%',t:0.9,color:'#c8ff3d',sz:20})}
   if(Math.random()<dt*16)burst(player.x,player.y,player.color,1)}
  else{a.tk-=dt;if(a.tk<=0){a.tk=LEECH.tick;hurtPlayer(Math.max(1,Math.round(t.dmg*0.5)),e)}}
  return[0,0]}
 if(d>e.r+player.r+2){const q=pathDir(e,ux,uy),w=Math.sin(performance.now()/1000*9+e.wander)*0.35;return[(q[0]-uy*w)*t.speed,(q[1]+ux*w)*t.speed]} // se acerca con un pequeño zigzag
 a.at=true;a.ang=Math.atan2(e.y-player.y,e.x-player.x);a.tk=0.6;
 rings.push({x:player.x,y:player.y,t:0,max:0.35,r0:player.r,r1:player.r+36,col:'168,230,60',w:4});sfxLeech();
 if(dmgNums.length<55)dmgNums.push({x:player.x,y:player.y-42,n:'¡PARÁSITO!',t:1.1,color:'#c8ff3d',sz:22});
 return[0,0]}
function leechDie(q){const a=q.lc;if(!a||a.st<=0||!player.health.alive)return;const u=ultRef(),mx=ultMax();if(!u)return;
 const back=a.st*LEECH.refund;u.charge=Math.min(mx,u.charge+back);
 rings.push({x:player.x,y:player.y,t:0,max:0.45,r0:player.r,r1:player.r+60,col:'200,255,61',w:5});burst(player.x,player.y,'#c8ff3d',10);
 if(dmgNums.length<55)dmgNums.push({x:player.x,y:player.y-40,n:'ULTI +'+spPct(back,mx)+'%',t:1.2,color:'#c8ff3d',sz:26})}
function drawLeech(e){const tm=performance.now()/1000,r=e.r,a=e.lc,f=Math.atan2(player.y-e.y,player.x-e.x),near=a.at&&Math.hypot(e.x-player.x,e.y-player.y)<60;
 ctx.save();ctx.strokeStyle='rgba(40,70,10,.9)';ctx.lineWidth=2;ctx.lineCap='round';
 for(let i=0;i<6;i++){const s=i<3?1:-1,b=f+s*(1.0+(i%3)*0.55),w=Math.sin(tm*(a.at?5:18)+i*2.1)*0.28;ctx.beginPath();ctx.moveTo(e.x+Math.cos(b)*r*0.8,e.y+Math.sin(b)*r*0.8);ctx.lineTo(e.x+Math.cos(b+w)*(r+6),e.y+Math.sin(b+w)*(r+6));ctx.stroke()} // patitas
 ctx.fillStyle='#2b3a10';ctx.beginPath();ctx.arc(e.x+Math.cos(f)*r*0.62,e.y+Math.sin(f)*r*0.62,r*0.34,0,7);ctx.fill(); // ventosa
 ctx.fillStyle='#ffd9e2';ctx.beginPath();ctx.arc(e.x+Math.cos(f)*r*0.62,e.y+Math.sin(f)*r*0.62,r*0.14,0,7);ctx.fill();
 if(near){for(let i=0;i<4;i++){const k=(tm*2.2+i/4)%1;ctx.globalAlpha=0.9*(1-k*0.5);ctx.fillStyle=player.color;ctx.beginPath();ctx.arc(player.x+(e.x-player.x)*k,player.y+(e.y-player.y)*k,3.4*(1-0.5*k),0,7);ctx.fill()}
  ctx.globalAlpha=0.55+0.3*Math.sin(tm*10);ctx.strokeStyle='#c8ff3d';ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.x,e.y,r+4,0,7);ctx.stroke()
  ctx.globalAlpha=0.35+0.25*Math.sin(tm*10);ctx.beginPath();ctx.arc(player.x,player.y,player.r+9,0,7);ctx.stroke()} // aro lima alrededor de ti mientras te drena
 ctx.restore()}
function drawLeechHud(){let st=0,n=0;for(const e of enemies)if(e.lc&&e.lc.at&&e.health.alive){n++;st+=e.lc.st}if(!n||over)return;
 const txt='⚠ PARÁSITO ADHERIDO'+(n>1?' ×'+n:'')+' · ulti robada '+spPct(st,ultMax())+'% · mátalo para recuperarla';
 ctx.save();ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';const w=ctx.measureText(txt).width+26;
 ctx.fillStyle='rgba(8,12,4,.78)';ctx.beginPath();ctx.roundRect(W/2-w/2,96,w,24,12);ctx.fill();ctx.strokeStyle='rgba(200,255,61,'+(0.55+0.3*Math.sin(performance.now()/160))+')';ctx.lineWidth=1.5;ctx.stroke();
 ctx.fillStyle='#d8ff6a';ctx.fillText(txt,W/2,108);ctx.restore()}

