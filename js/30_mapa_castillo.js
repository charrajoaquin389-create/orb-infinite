// =====================================================================================================================
// ---- MAPA «CASTILLO» (medieval) ----
// Castillo con foso en el centro (el jugador empieza en el patio), río con tres puentes, aldea, campo de tiro,
// molino con trigales, ruinas y campamento. Pensado para caminar libre: puertas y puentes anchos, pocos obstáculos.
// =====================================================================================================================
// Suelos propios (PATCH): 5 camino de tierra · 6 tierra arada · 7 trigo · 8 puente (se cruza en horizontal) · 9 losas del patio · 10 puente (en vertical)
function genCastleMap(){
 const rnd=lcg(4242),g=new Uint8Array(MW*MH),pt=new Uint8Array(MW*MH),bl=[],at=(x,y)=>y*MW+x,inb=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH;
 const fill=(x0,y0,x1,y1,t,v)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(inb(x,y)){if(t!==null)g[at(x,y)]=t;if(v!==undefined)pt[at(x,y)]=v}};
 const add=(s,x,y,w,h,o,solid=true)=>{if(solid)fill(x,y,x+w-1,y+h-1,T_WALL);bl.push(Object.assign({s:'cs_'+s,x,y,w,h},o))};
 // bosque del borde
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const d=Math.min(x,y,MW-1-x,MH-1-y);if(d<3||(d<5&&rnd()<0.55)||(d<7&&rnd()<0.15))g[at(x,y)]=T_TREE}
 // caminos de tierra
 const road=(x0,y0,x1,y1)=>fill(x0,y0,x1,y1,T_GRASS,5);
 road(4,45,38,49);road(90,45,123,49);road(62,4,66,20);road(62,70,66,91);road(13,50,16,88);road(17,63,22,69);road(100,50,103,78);road(67,77,99,80);
 // río (oeste) y sus tres puentes
 const BR=[[14,21],[43,51],[73,80]],rx=y=>29+Math.round(2.2*Math.sin(y*0.11));
 for(let y=0;y<MH;y++){const b=BR.find(b=>y>=b[0]&&y<=b[1]),cx=rx(b?(b[0]+b[1])>>1:y);
  fill(cx-2,y,cx+2,y,T_WATER,0);if(b)fill(cx-3,y,cx+3,y,T_GRASS,8)}
 // foso y puentes del castillo
 fill(39,21,89,69,T_WATER,0);fill(42,24,86,66,T_GRASS,0);
 fill(39,41,41,53,T_GRASS,8);fill(87,41,89,53,T_GRASS,8);fill(58,21,70,23,T_GRASS,10);fill(58,67,70,69,T_GRASS,10);
 // patio y accesos
 fill(48,32,80,60,T_GRASS,9);for(const[x,y]of[[48,32],[74,32],[48,55],[74,55]])fill(x,y,x+6,y+5,T_GRASS,0);
 fill(42,45,47,49,T_GRASS,9);fill(81,45,86,49,T_GRASS,9);fill(62,61,66,66,T_GRASS,9);fill(62,24,66,27,T_GRASS,5);
 // murallas (puertas de 11 casillas al sur, oeste y este)
 add('wall',48,30,9,2);add('wall',72,30,8,2);add('wall',46,33,2,6);add('wall',81,33,2,6);add('wall',46,56,2,4);add('wall',81,56,2,4);add('wall',48,61,8,2);add('wall',73,61,7,2);
 add('keep',57,28,15,8,{pad:44});
 for(const[x,y,f]of[[45,29,'#c0392b'],[80,29,'#2f6fb0'],[45,60,'#2f6fb0'],[80,60,'#c0392b']])add('tower',x,y,4,4,{pad:30,flag:f});
 for(const[x,y]of[[56,60],[70,60],[45,39],[45,53],[80,39],[80,53]])add('tower',x,y,3,3,{pad:24});
 add('well',51,37,2,2);add('hay',50,55,3,2);add('hay',76,55,3,2);
 // aldea (suroeste)
 [[6,54],[18,56],[6,66],[18,72],[7,79]].forEach(([x,y],v)=>add('house',x,y,6,5,{v,pad:22}));
 add('well',19,64,2,2);
 fill(8,85,21,89,T_GRASS,6);
 // campo de tiro (noroeste): cerca de madera con entradas anchas
 fill(8,22,22,38,T_GRASS,2);
 for(let x=7;x<=23;x++)for(const y of[21,39])if(x<12||x>18)g[at(x,y)]=T_FENCE;
 for(let y=21;y<=39;y++)for(const x of[7,23])if(y<27||y>33)g[at(x,y)]=T_FENCE;
 for(const x of[10,14,18])add('target',x,24,2,2);
 // molino y trigales (este)
 fill(94,52,98,66,T_GRASS,7);fill(105,54,118,68,T_GRASS,7);fill(94,30,110,40,T_GRASS,6);
 add('mill',109,58,5,5,{pad:44});
 // ruinas (noreste)
 for(const[x,y,w,h]of[[101,11,7,2],[112,11,2,5],[100,17,2,5],[105,24,5,2],[114,22,2,4]])add('ruin',x,y,w,h,{pad:20});
 // campamento (sureste)
 add('tent',93,72,4,3,{c:'#b9413a'});add('tent',108,73,4,3,{c:'#e8dcc0'});add('tent',111,83,4,3,{c:'#3f6fa8'});add('fire',106,81,2,2,null,false);
 // puestos frente a la puerta sur
 add('stall2',51,75,5,3,{c:'#c0453a'});add('stall2',74,73,5,3,{c:'#3a78a8'});
 // peñascos en las esquinas
 add('crag',3,3,8,6,{pad:26});add('crag',116,3,9,7,{pad:26});add('crag',117,85,8,7,{pad:26});add('crag',3,88,5,5,{pad:26});
 // pasto claro, pasto alto y arboledas sueltas (solo sobre césped libre)
 const clear=(x,y)=>{for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(!inb(x+i,y+j))return false;const k=at(x+i,y+j);if(g[k]!==T_GRASS||pt[k]>1)return false}return true};
 const blob=(cx,cy,rx2,ry2,fn)=>{for(let y=cy-ry2;y<=cy+ry2;y++)for(let x=cx-rx2;x<=cx+rx2;x++){const dx=(x-cx)/rx2,dy=(y-cy)/ry2;if(dx*dx+dy*dy<=1&&inb(x,y))fn(x,y,at(x,y))}};
 for(let i=0;i<22;i++)blob(8+(rnd()*112|0),8+(rnd()*80|0),3+(rnd()*5|0),2+(rnd()*3|0),(x,y,k)=>{if(g[k]===T_GRASS&&!pt[k])pt[k]=1});
 for(const[x,y]of[[12,13],[36,82],[46,12],[84,12],[92,22],[78,88],[118,38],[36,34],[88,86],[118,74]])blob(x,y,4,3,(i,j,k)=>{if(g[k]===T_GRASS&&pt[k]<2&&rnd()<0.85)g[k]=T_BUSH});
 for(const[x,y]of[[9,14],[18,10],[38,10],[52,9],[78,10],[92,15],[37,62],[35,88],[47,86],[55,82],[84,87],[92,90],[120,22],[120,60],[10,44],[36,27],[94,26]])
  for(let j=0;j<4;j++){const i=x+(rnd()*4|0)-1,k=y+(rnd()*3|0)-1;if(inb(i,k)&&clear(i,k))g[at(i,k)]=T_TREE}
 // nada de huecos encerrados: lo que no se alcanza caminando desde el patio se cubre de árboles (así no aparecen enemigos ni monedas atrapados)
 const seen=new Uint8Array(MW*MH),q=[at(64,48)];seen[q[0]]=1;
 for(let h=0;h<q.length;h++){const x=q[h]%MW,y=(q[h]/MW)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(!inb(X,Y))continue;const k=at(X,Y);if(seen[k]||isSolid(g[k]))continue;seen[k]=1;q.push(k)}}
 for(let k=0;k<g.length;k++)if(!seen[k]&&!isSolid(g[k]))g[k]=T_TREE;
 bl.sort((a,b)=>(a.y+a.h)-(b.y+b.h)); // de atrás hacia adelante
 return{g,pt,bl};
}

// ---- Colores del terreno: verdes más cálidos (se tiñen los sprites originales) ----
const csTint=(src,col)=>mk(src.width,src.height,x=>{x.drawImage(src,0,0);x.globalCompositeOperation='source-atop';x.fillStyle=col;x.fillRect(0,0,src.width,src.height)});
const CS_GREEN='rgba(150,150,30,.38)';
const CSP={tuft:csTint(SP.tuft,CS_GREEN),bush:csTint(SP.bush,'rgba(120,140,40,.55)'),bladeV:SP.bladeV.map(s=>csTint(s,CS_GREEN)),fringeV:SP.fringeV.map(s=>csTint(s,CS_GREEN)),
 treeV:SP.treeV.map(s=>csTint(s,'rgba(130,130,20,.26)')),blobD:csTint(SP.blobD,'rgba(70,90,20,.8)'),blobL:SP.blobL};
const CS_BG='#7ba653';
function csGround(pv,x,y){ // suelos propios del castillo
 const X=x*TS,Y=y*TS,v=tH(x,y),nbp=(dx,dy)=>{const i=x+dx,j=y+dy;return i<0||j<0||i>=MW||j>=MH?pv:PATCH[j*MW+i]},water=(dx,dy)=>MAP[(y+dy)*MW+x+dx]===T_WATER;
 if(pv===5){ctx.fillStyle=v<0.5?'#c2a06c':'#bd9a67';ctx.fillRect(X,Y,TS,TS);
  for(let k=0;k<3;k++){ctx.fillStyle=k?'rgba(110,80,45,.3)':'rgba(255,236,190,.35)';ctx.fillRect(X+2+((tH(x*3+k,y+4)*26)|0),Y+2+((tH(x+8,y*3+k)*26)|0),k?3:5,2)}
  for(let k=0;k<4;k++){const p=nbp(...NBD[k]);if(p<2){ctx.fillStyle='rgba(95,120,45,.45)';edgeRect(k,x,y,3)}}}
 else if(pv===6){ctx.fillStyle='#8c6540';ctx.fillRect(X,Y,TS,TS);for(let k=0;k<4;k++){ctx.fillStyle='rgba(45,25,10,.35)';ctx.fillRect(X,Y+3+k*8,TS,3);if(tH(x+k,y)<0.35){ctx.fillStyle='#8fbf4f';ctx.fillRect(X+((tH(x,y+k)*26)|0),Y+k*8,4,3)}}}
 else if(pv===7){ctx.fillStyle='#d9b551';ctx.fillRect(X,Y,TS,TS);const sw=Math.sin(performance.now()/600+x*0.7+y*0.4)*1.5;ctx.strokeStyle='#f2d879';ctx.lineWidth=2;
  ctx.beginPath();for(let k=0;k<6;k++){const px=X+3+(k%3)*11+((tH(x+k,y)*5)|0),py=Y+14+((k/3)|0)*15;ctx.moveTo(px,py);ctx.lineTo(px+sw,py-10)}ctx.stroke()}
 else if(pv===9){ctx.fillStyle=v<0.33?'#b9b3a6':v<0.66?'#c1bbae':'#b3ad9f';ctx.fillRect(X,Y,TS,TS);const o=(y%2)*16;
  ctx.fillStyle='rgba(70,60,45,.14)';ctx.fillRect(X,Y+TS-1,TS,1);ctx.fillRect(X,Y+15,TS,1);ctx.fillRect(X+o,Y,1,15);ctx.fillRect(X+(o+16)%32,Y+15,1,17)}
 else{const vert=pv===10; // puente de madera: tablas cruzadas al sentido de paso y baranda contra el agua
  ctx.fillStyle=v<0.5?'#a97b48':'#a07342';ctx.fillRect(X,Y,TS,TS);ctx.fillStyle='rgba(60,35,12,.45)';
  for(let k=0;k<4;k++){if(vert)ctx.fillRect(X,Y+k*8,TS,1.5);else ctx.fillRect(X+k*8,Y,1.5,TS)}
  for(let k=0;k<4;k++)if(water(...NBD[k])){ctx.fillStyle='#5c3d1f';edgeRect(k,x,y,6);ctx.fillStyle='#caa06a';edgeRect(k,x,y,2)}}
}

// ---- Construcciones (se dibujan una vez en un canvas, como las de la ciudad; lo animado va en csLive) ----
const csR=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
const csPoly=(pts,fill,stroke,lw=2)=>{ctx.beginPath();pts.forEach(([a,b],i)=>ctx[i?'lineTo':'moveTo'](a,b));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}};
const csEll=(x,y,rx,ry,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);ctx.fill()};
function csBricks(x,y,w,h,base){csR(x,y,w,h,'#4e4953');const q=lcg((x*7+y*31)|0); // piedra por piedra, con tono propio, brillo arriba y musgo al pie
 for(let r=0,yy=y;yy<y+h;yy+=9,r++)for(let xx=x-(r%2?9:0);xx<x+w;xx+=18){const a=Math.max(x,xx)+0.7,an=Math.min(x+w,xx+18)-a-0.7,al=Math.min(9,y+h-yy)-1.4;if(an<=0||al<=0)continue;
  csR(a,yy+0.7,an,al,base);const t=q();csR(a,yy+0.7,an,al,t<0.5?'rgba(0,0,0,'+(t*0.28).toFixed(2)+')':'rgba(255,250,235,'+((t-0.5)*0.3).toFixed(2)+')');csR(a,yy+0.7,an,1.2,'rgba(255,255,255,.22)')}
 for(let i=0;i<w/16;i++)if(q()<0.7)csEll(x+q()*w,y+h-1,3+q()*5,2+q()*3,q()<0.5?'rgba(84,122,52,.9)':'rgba(130,165,70,.85)')}
function csMerlons(x,y,w,n){const s=w/n;for(let i=0;i<n;i++){const mx=x+i*s+s*0.18;csR(mx,y-7,s*0.64,11,'#c9c6c0');csR(mx,y+1,s*0.64,3,'#85828a');ctx.strokeStyle='rgba(30,25,35,.55)';ctx.lineWidth=1;ctx.strokeRect(mx,y-7,s*0.64,11)}}
function csDraw(b){
 const x=b.x*TS,y=b.y*TS,w=b.w*TS,h=b.h*TS,cx=x+w/2,k=b.s.slice(3),r=lcg(b.x*97+b.y*13+5),line='rgba(30,22,30,.6)';
 if(k!=='fire')csR(x+7,y+h-6,w,13,'rgba(0,0,0,.22)');
 if(k==='wall'){const horiz=w>=h,face=horiz?30:22;
  csBricks(x,y,w,h-face,'#b3afa8');csBricks(x,y+h-face,w,face,'#807d86');ctx.strokeStyle=line;ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);
  if(horiz){csMerlons(x,y+2,w,Math.round(w/22));csMerlons(x,y+h-face,w,Math.round(w/22))}
  else for(let yy=y+6;yy<y+h-face-8;yy+=22)for(const xx of[x-2,x+w-10]){csR(xx,yy,12,12,'#c9c6c0');csR(xx,yy+9,12,3,'#85828a');ctx.strokeStyle=line;ctx.lineWidth=1;ctx.strokeRect(xx,yy,12,12)}
  return}
 if(k==='tower'){const R=w/2,ty=y+R*0.55,bot=y+h-R*0.3,gr=ctx.createLinearGradient(x,0,x+w,0);gr.addColorStop(0,'#b4b1ab');gr.addColorStop(0.45,'#9b98a0');gr.addColorStop(1,'#6b6873');
  ctx.beginPath();ctx.moveTo(x,ty);ctx.lineTo(x,bot);ctx.ellipse(cx,bot,R,R*0.32,0,Math.PI,0,true);ctx.lineTo(x+w,ty);ctx.closePath();ctx.fillStyle=gr;ctx.fill();ctx.strokeStyle=line;ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='rgba(40,35,45,.25)';for(let yy=ty+R*0.6;yy<bot;yy+=11)ctx.fillRect(x+2,yy,w-4,1);
  csR(cx-3,ty+R*0.65,6,R*0.55,'#24202c');
  csEll(cx,ty,R+3,R*0.55,'#c6c3bd');csEll(cx,ty,R-7,R*0.34,'#8f8b86');
  for(let i=0;i<10;i++){const a=i*0.628+0.3,mx=cx+Math.cos(a)*(R-1),my=ty+Math.sin(a)*R*0.48;csR(mx-5,my-9,10,11,'#d3d0ca');csR(mx-5,my-1,10,3,'#8b8890');ctx.strokeStyle=line;ctx.lineWidth=1;ctx.strokeRect(mx-5,my-9,10,11)}
  return}
 if(k==='keep'){const top=y+66,fw=w-128,fx=x+64;
  csR(fx,top-34,fw,34,'#aaa6a0');csBricks(fx,top,fw,y+h-top,'#8b8891');ctx.strokeStyle=line;ctx.lineWidth=2.5;ctx.strokeRect(fx,top-34,fw,y+h-top+34);
  csMerlons(fx,top-32,fw,13);csMerlons(fx,top,fw,13);
  for(const tx of[x,x+w-76]){ // torreones con techo cónico
   csBricks(tx,y+40,76,h-40,'#9a97a0');csR(tx+56,y+40,20,h-40,'rgba(30,25,45,.22)');ctx.strokeStyle=line;ctx.lineWidth=2.5;ctx.strokeRect(tx,y+40,76,h-40);
   csPoly([[tx-9,y+46],[tx+38,y-36],[tx+85,y+46]],'#3f6fa8',line,2.5);csPoly([[tx+38,y-36],[tx+85,y+46],[tx+38,y+46]],'rgba(0,0,30,.22)');
   for(const wy of[y+74,y+134]){csR(tx+31,wy,14,24,'#24202c');csEll(tx+38,wy,7,7,'#24202c');csR(tx+27,wy+24,22,4,'#c9c6c0')}}
  const dw=70,dh=80,dy=y+h; // portón en arco
  ctx.beginPath();ctx.moveTo(cx-dw/2,dy);ctx.lineTo(cx-dw/2,dy-dh+dw/2);ctx.arc(cx,dy-dh+dw/2,dw/2,Math.PI,0);ctx.lineTo(cx+dw/2,dy);ctx.closePath();ctx.fillStyle='#6e4a2a';ctx.fill();ctx.strokeStyle='#c9c6c0';ctx.lineWidth=7;ctx.stroke();ctx.strokeStyle=line;ctx.lineWidth=2;ctx.stroke();
  for(let i=-2;i<=2;i++)csR(cx+i*13,dy-dh+14,2,dh-14,'rgba(30,15,5,.5)');csR(cx-dw/2,dy-30,dw,5,'#3b3540');
  for(const s of[-1,1]){const bx=cx+s*88-14;csPoly([[bx,top+22],[bx+28,top+22],[bx+28,top+92],[bx+14,top+80],[bx,top+92]],'#b9342f',line,2);csEll(bx+14,top+48,7,9,'#f2c94c');
   csR(cx+s*138-8,top+36,16,30,'#24202c');csEll(cx+s*138,top+36,8,8,'#24202c')}
  return}
 if(k==='house'){const rh=h*0.56,wy=y+rh-8,roof=['#d7ab4b','#c99a42','#b5683c','#d9b45a','#a9773f'][b.v%5];
  csR(x+6,wy,w-12,y+h-wy,'#efe2c4');csR(x+6,y+h-10,w-12,10,'#8b8891');
  ctx.strokeStyle='#6b4526';ctx.lineWidth=5;ctx.strokeRect(x+8,wy+2,w-16,y+h-wy-12);
  for(const f of[0.3,0.7]){const px=x+w*f;csR(px-2.5,wy,5,y+h-wy-10,'#6b4526')}
  ctx.beginPath();ctx.moveTo(x+10,y+h-12);ctx.lineTo(x+w*0.3,wy+4);ctx.moveTo(x+w-10,y+h-12);ctx.lineTo(x+w*0.7,wy+4);ctx.lineWidth=3;ctx.stroke();
  const dh=Math.min(46,y+h-wy-6);csR(cx-15,y+h-dh,30,dh,'#7a4e2a');csEll(cx,y+h-dh,15,9,'#7a4e2a');csR(cx-1,y+h-dh,2,dh,'rgba(0,0,0,.3)');csEll(cx+8,y+h-dh*0.45,2.5,2.5,'#f2c94c');
  for(const s of[-1,1]){const px=cx+s*w*0.33;csR(px-11,wy+20,22,20,'#f7cf6a');ctx.strokeStyle='#5a3a1e';ctx.lineWidth=2.5;ctx.strokeRect(px-11,wy+20,22,20);csR(px-1,wy+20,2,20,'#5a3a1e');csR(px-11,wy+29,22,2,'#5a3a1e')}
  const c0=x+w*0.78-9;csR(c0,y-14,18,rh*0.6,'#8b8891');csR(c0-3,y-18,24,6,'#5e5b66');
  const P=[[x-10,y+rh],[x+w*0.14,y+2],[x+w*0.86,y+2],[x+w+10,y+rh]];csPoly(P,roof);
  ctx.save();ctx.clip();ctx.strokeStyle='rgba(90,55,10,.38)';ctx.lineWidth=1.6;ctx.beginPath();for(let i=0;i<150;i++){const px=x-10+r()*(w+20),py=y+r()*rh;ctx.moveTo(px,py);ctx.lineTo(px+(px-cx)*0.04,py+9)}ctx.stroke();
  csR(x-10,y+rh-9,w+20,9,'rgba(80,45,5,.28)');csR(x,y+2,w,8,'rgba(255,240,190,.3)');ctx.restore();csPoly(P,null,line,2.5);
  return}
 if(k==='mill'){const bot=y+h;
  csPoly([[x+18,bot],[x+36,y+34],[x+w-36,y+34],[x+w-18,bot]],'#b9a58a',line,2.5);csPoly([[cx+14,y+34],[x+w-36,y+34],[x+w-18,bot],[cx+30,bot]],'rgba(50,30,10,.2)');
  csPoly([[x+24,y+40],[cx,y-24],[x+w-24,y+40]],'#8d4b32',line,2.5);
  csR(cx-14,bot-36,28,36,'#6e4a2a');csEll(cx,bot-36,14,9,'#6e4a2a');csR(cx-9,y+72,18,18,'#24202c');return}
 if(k==='tent'){csPoly([[x,y+h],[cx,y-12],[x+w,y+h]],b.c);csPoly([[cx,y-12],[x+w,y+h],[cx+18,y+h]],'rgba(0,0,0,.2)');
  csPoly([[x+w*0.22,y+h],[cx,y-12],[x+w*0.38,y+h]],'rgba(255,255,255,.22)');csPoly([[cx-18,y+h],[cx,y+h*0.3],[cx+18,y+h]],'#3a2b22');csPoly([[x,y+h],[cx,y-12],[x+w,y+h]],null,line,2.5);
  csR(cx-1.5,y-24,3,14,'#5a3a1e');csPoly([[cx+1,y-24],[cx+18,y-19],[cx+1,y-14]],'#d8453c');return}
 if(k==='ruin'){
  const block=(px,py,pw,ph,face)=>{csBricks(px,py,pw,ph-face,'#c2bfb6');csBricks(px,py+ph-face,pw,face,'#85827c');ctx.strokeStyle=line;ctx.lineWidth=1.5;ctx.strokeRect(px,py,pw,ph);
   if(r()<0.45)csEll(px+r()*pw,py+3,8,4,'rgba(95,135,55,.85)')};
  if(w>=h){const n=Math.round(w/30);for(let i=0;i<n;i++){const up=r()*18;block(x+i*w/n,y-up+(r()<0.2?22:0),w/n,h+up-(r()<0.2?22:0),26)}}
  else{const n=Math.round(h/40);for(let i=0;i<n;i++){const off=(r()-0.5)*10,cut=r()*10;block(x+6+off,y+i*h/n+cut,w-12,h/n-cut,16)}
   for(let i=0;i<5;i++){const px=x+(i%2?w-8:2)+r()*6,py=y+r()*h;csEll(px,py,5+r()*4,4+r()*3,'#9a968e')}}
  return}
 if(k==='crag'){for(let i=0;i<Math.round(b.w*b.h/5)+4;i++){const s=26+r()*30,px=x+s*0.6+r()*Math.max(1,w-s*1.2),py=y+s*0.6+(i/(b.w*b.h/5+4))*Math.max(1,h-s);
   csPoly([[px-s,py+s*0.6],[px-s*0.55,py-s*0.3],[px-s*0.05,py-s*0.85],[px+s*0.6,py-s*0.2],[px+s*0.95,py+s*0.6]],'#8d8a92',line,2);
   csPoly([[px-s*0.05,py-s*0.85],[px+s*0.6,py-s*0.2],[px+s*0.95,py+s*0.6],[px+s*0.15,py+s*0.6]],'rgba(30,25,50,.25)');
   csPoly([[px-s*0.3,py-s*0.55],[px-s*0.05,py-s*0.85],[px+s*0.22,py-s*0.56],[px,py-s*0.46]],'#dcdbe2')}
  return}
 if(k==='hay'){for(const[fx,fy]of[[0.3,0.62],[0.7,0.68],[0.5,0.35]]){const px=x+w*fx,py=y+h*fy;csEll(px,py,w*0.27,h*0.34,'#d9ae45');csEll(px-3,py-5,w*0.2,h*0.2,'#efcd6c');
   ctx.strokeStyle='rgba(100,70,10,.5)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(px,py,w*0.27,h*0.34,0,0,7);ctx.stroke()}return}
 if(k==='well'){csEll(cx,y+h*0.66,w*0.46,h*0.34,'#8b8891');csEll(cx,y+h*0.6,w*0.46,h*0.3,'#c6c3bd');csEll(cx,y+h*0.6,w*0.3,h*0.18,'#24506e');
  for(const s of[-1,1])csR(cx+s*w*0.36-3,y+4,6,h*0.56,'#6b4526');csPoly([[x-4,y+14],[cx,y-12],[x+w+4,y+14]],'#a9573a',line,2);return}
 if(k==='target'){csR(cx-12,y+h-24,5,24,'#6b4526');csR(cx+7,y+h-24,5,24,'#6b4526');
  [['#e8dcc0',26],['#c0392b',20],['#e8dcc0',13],['#c0392b',6]].forEach(([c,rr])=>csEll(cx,y+h*0.4,rr,rr,c));ctx.strokeStyle=line;ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,y+h*0.4,26,0,7);ctx.stroke();return}
 if(k==='stall2'){csR(x+6,y+h*0.45,w-12,h*0.55-2,'#8f6a40');csR(x+6,y+h*0.45,w-12,6,'#b88a52');
  ['#d9a23c','#c94f3f','#7bab4a','#d9a23c','#b9824a'].forEach((c,i)=>csEll(x+20+i*((w-40)/4),y+h*0.73,7,7,c));
  for(const px of[x+4,x+w-9])csR(px,y+8,5,h-10,'#6b4526');
  const n=8,sw=w/n;for(let i=0;i<n;i++){const c=i%2?'#efe6d0':b.c;csR(x+i*sw,y,sw+0.5,h*0.36,c);csEll(x+i*sw+sw/2,y+h*0.36,sw/2,5,c)}
  ctx.strokeStyle=line;ctx.lineWidth=2;ctx.strokeRect(x,y,w,h*0.36)}
}
function csLive(b){ // lo que se mueve: banderas, aspas del molino y fogata
 const x=b.x*TS,y=b.y*TS,w=b.w*TS,h=b.h*TS,cx=x+w/2,t=performance.now()/1000;
 if(b.flag){const py=y+w*0.27,wv=Math.sin(t*4+b.x)*4;csR(cx-1.5,py-42,3,42,'#4a3220');csPoly([[cx+1,py-42],[cx+30,py-36+wv],[cx+1,py-28]],b.flag,'rgba(0,0,0,.5)',1.5)}
 else if(b.s==='cs_mill'){ctx.save();ctx.translate(cx,y+42);ctx.rotate(t*0.7);
  for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);csR(-2.5,0,5,78,'#6b4526');csR(2,20,20,56,'rgba(240,230,205,.95)');ctx.strokeStyle='#6b4526';ctx.lineWidth=2;ctx.strokeRect(2,20,20,56);for(let j=34;j<76;j+=14)csR(2,j,20,2,'#6b4526')}
  csEll(0,0,8,8,'#3b2a1c');ctx.restore()}
 else if(b.s==='cs_fire'){const px=cx,py=y+h*0.6,fl=Math.sin(t*11)*3;
  csEll(px,py+6,30,13,'rgba(255,150,40,'+(0.2+0.07*Math.sin(t*7))+')');
  for(let i=0;i<8;i++)csEll(px+Math.cos(i*0.785)*17,py+5+Math.sin(i*0.785)*8,5,4,'#8b8891');
  csPoly([[px-10,py+5],[px-3+fl*0.4,py-12],[px,py-24-fl],[px+5,py-10],[px+11,py+5]],'#ff8a2a');csPoly([[px-5,py+5],[px+fl*0.5,py-11],[px+6,py+5]],'#ffd54a')}
}

MAPS.castle=(r=>({g:r.g,pt:r.pt,bl:r.bl,mm:buildMM(r.g,r.pt,{
 col:['#7ba653','#628d40','#3d6b2c','#8a6a68','#e8e4d8','#3f7fb8','#77737d','#8a5a34'],
 pc:['#7ba653','#8db862','#e6d6a2','#b8b2c8','#8e949c','#c2a06c','#8c6540','#d9b551','#a97b48','#bdb7aa','#a97b48']}),ws:null,wl:null}))(genCastleMap());
