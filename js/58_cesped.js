// ---- CÉSPED: color suave, textura, matas, flores, pasto alto redondeado y bordes sobre caminos ----
// Lo llama drawMap (js/02). Con gráficos bajos (Q.fx=0) se saltan la textura, los bordes y el vaivén.
const GP={textura:420,matas:0.16,flores:0.045,empuje:46}; // briznas por textura · probabilidad por casilla · radio del jugador al abrirse el pasto
const GP_PAL={
 verde:{osc:'#2f7558',med:'#479470',cla:'#86cfa9',punta:'#bdebc9',base:'#3f8a68',claro:'#75c0a2',somb:'rgba(14,55,38,.28)',tO:'22,78,60',tC:'220,255,190'},
 castillo:{osc:'#4c722f',med:'#6c9a40',cla:'#a6cb62',punta:'#d6ea8c',base:'#628c39',claro:'#8db862',somb:'rgba(40,55,10,.28)',tO:'60,82,18',tC:'250,245,150'}};
const GP_CACHE={},GP_TINT=new WeakMap();
const gpSpr=(w,h,fn)=>mk(w*2,h*2,x=>{x.scale(2,2);x.lineCap='round';fn(x)}); // al doble de resolución
function gpBlade(x,bx,by,dx,h,col,w){x.fillStyle=col;x.beginPath();x.moveTo(bx-w,by);x.quadraticCurveTo(bx-w/2+dx*0.3,by-h*0.6,bx+dx,by-h);x.quadraticCurveTo(bx+w/2+dx*0.3,by-h*0.5,bx+w,by);x.fill()}
function gpSet(){
 const k=activeMap==='castle'?'castillo':'verde';if(GP_CACHE[k])return GP_CACHE[k];
 const P=GP_PAL[k],r=lcg(911);
 const tex=mk(256,256,x=>{x.lineCap='round';x.lineWidth=1.4; // textura sin costuras: lo que sale por un borde entra por el otro
  for(let i=0;i<GP.textura;i++){const bx=r()*256,by=r()*256,h=2+r()*4,d=(r()-0.5)*3;x.strokeStyle=r()<0.55?'rgba('+P.tO+',.30)':'rgba('+P.tC+',.22)';
   for(const ox of[-256,0,256])for(const oy of[-256,0,256]){x.beginPath();x.moveTo(bx+ox,by+oy);x.lineTo(bx+ox+d,by+oy-h);x.stroke()}}});
 const clump=(seed,w,h,n,hi,ancho,sombra)=>gpSpr(w,h,x=>{const q=lcg(seed);
  if(sombra){x.fillStyle=P.somb;x.beginPath();x.ellipse(w/2,h-3,w*0.34,3,0,0,7);x.fill()}
  for(let i=0;i<n;i++){const f=i/n,u=q(),bx=3+u*(w-6),alto=hi*(0.55+q()*0.45),col=f<0.35?P.osc:f<0.72?P.med:f<0.94?P.cla:P.punta;
   gpBlade(x,bx,h-2-q()*3,(u-0.5)*9+(q()-0.5)*4,alto,col,ancho)}});
 const flor=(col,seed)=>gpSpr(22,18,x=>{const q=lcg(seed);for(let i=0;i<3;i++){const fx=4+q()*14,fy=4+q()*9,s=1.7+q()*0.7;
  x.strokeStyle=P.osc;x.lineWidth=1.2;x.beginPath();x.moveTo(fx,fy);x.lineTo(fx,fy+5);x.stroke();
  for(let p=0;p<5;p++){const a=p*1.2566;circ(x,fx+Math.cos(a)*s,fy+Math.sin(a)*s,s*0.75,col)}circ(x,fx,fy,s*0.6,'#f2b824')}});
 const base=gpSpr(48,48,x=>{const q=lcg(77);x.fillStyle=P.base;x.beginPath();x.arc(24,24,19,0,7);x.fill(); // suelo del pasto alto, de borde irregular
  for(let i=0;i<11;i++){const a=i*0.571;circ(x,24+Math.cos(a)*17,24+Math.sin(a)*17,4+q()*3,P.base)}});
 const sombra=mk(96,96,x=>{x.drawImage(base,0,0);x.globalCompositeOperation='source-in';x.fillStyle=P.somb;x.fillRect(0,0,96,96)});
 const borde=gpSpr(32,14,x=>{const q=lcg(303);for(let i=0;i<15;i++){const bx=1+i*2.1,h=3+q()*7;gpBlade(x,bx,1,(q()-0.5)*4,-h,i%3?P.med:P.osc,1.8)}x.fillStyle=P.med;x.fillRect(0,0,32,2)});
 const bordes=[0,1,2,3].map(lado=>mk(64,64,x=>{x.translate(32,32);x.rotate([0,Math.PI,-Math.PI/2,Math.PI/2][lado]);x.drawImage(borde,-32,-32)}));
 return GP_CACHE[k]={P,tex,pat:null,base,sombra,bordes,
  matas:[clump(3,22,18,9,12,1.8,true),clump(8,26,22,12,16,2,true),clump(21,18,14,7,9,1.6,true)],
  altas:[clump(41,40,30,13,24,2.6),clump(52,40,30,13,22,2.6),clump(63,40,30,13,26,2.6)],
  flores:['#fff6e0','#ffd84a','#ff9ec4','#c4adff'].map((c,i)=>flor(c,100+i))};
}
function gpTint(x0,y0,x1,y1){ // manchas grandes de luz y sombra: un píxel por casilla, escalado con suavizado
 const S=gpSet();let C=GP_TINT.get(MAP);
 if(!C){C=mk(MW,MH,x=>{for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const n=vN(i,j,9)*0.65+vN(i+31,j+17,4)*0.35-0.5;
   x.fillStyle=n<0?'rgba('+S.P.tO+','+Math.min(0.34,-n*0.95).toFixed(3)+')':'rgba('+S.P.tC+','+Math.min(0.2,n*0.6).toFixed(3)+')';x.fillRect(i,j,1,1);
   if(PATCH[j*MW+i]===1){x.fillStyle=S.P.claro;x.fillRect(i,j,1,1)}}});GP_TINT.set(MAP,C)} // claros: al escalar quedan de borde suave
 const sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=true;const w=x1-x0+1,h=y1-y0+1;ctx.drawImage(C,x0,y0,w,h,x0*TS,y0*TS,w*TS,h*TS);ctx.imageSmoothingEnabled=sm;
}
function gpSoil(x,y){if(!Q.fx)return;const S=gpSet();if(!S.pat)S.pat=ctx.createPattern(S.tex,'repeat');ctx.fillStyle=S.pat;ctx.fillRect(x*TS,y*TS,TS,TS)}
function gpDeco(x,y,wtm){ // matas y flores sueltas
 const S=gpSet(),h=tH(x+11,y+7);if(h>GP.matas+GP.flores)return;
 const px=x*TS+((tH(x,y+3)*14)|0),py=y*TS+((tH(x+3,y)*12)|0);
 if(h<GP.flores){ctx.drawImage(S.flores[(tH(x+9,y+2)*4)|0],px,py,22,18);return}
 const v=(tH(x+2,y+9)*3)|0,m=S.matas[v],sw=Q.fx?Math.sin(wtm*1.6+x*0.8+y*0.5)*0.9:0;ctx.drawImage(m,px+sw,py+4,m.width/2,m.height/2);
}
function gpEdges(x0,y0,x1,y1){ // el césped desborda sobre arena, adoquines y tierra
 if(!Q.fx)return;const S=gpSet();
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*MW+x,pv=PATCH[i];if((pv!==2&&pv!==3&&pv!==5)||MAP[i]===T_WATER)continue;
  for(let k=0;k<4;k++){const nx=x+NBD[k][0],ny=y+NBD[k][1];if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const j=ny*MW+nx;
   if(PATCH[j]<2&&MAP[j]!==T_WATER&&MAP[j]!==T_WALL)ctx.drawImage(S.bordes[k],x*TS,y*TS,TS,TS)}}
}
// Lo que no se mueve (sombra, suelo y briznas de atrás) se dibuja una sola vez en trozos de 8×8 casillas; en vivo va solo la mata de adelante.
const GP_N=8,GP_M=16,GP_BAKE=new WeakMap();
function gpBlades(S,x,y,f){const h=tH(x*2+f,y*3+1);return{h,s:S.altas[(h*30|0)%3],bx:x*TS+16+((h*12)|0)-6+(f?5:-5),by:y*TS+(f?33:19)}}
function gpChunk(S,cx,cy){
 let M=GP_BAKE.get(MAP);if(!M)GP_BAKE.set(MAP,M=new Map());
 const key=cy*64+cx;if(M.has(key))return M.get(key);
 const list=[];for(let y=cy*GP_N;y<Math.min(MH,(cy+1)*GP_N);y++)for(let x=cx*GP_N;x<Math.min(MW,(cx+1)*GP_N);x++)if(MAP[y*MW+x]===T_BUSH)list.push([x,y]);
 let C=null;
 if(list.length){const L=GP_N*TS+GP_M*2;C=mk(L*1.5,L*1.5,c=>{c.scale(1.5,1.5);c.translate(GP_M-cx*GP_N*TS,GP_M-cy*GP_N*TS);
  for(const[x,y]of list)c.drawImage(S.sombra,x*TS-8,y*TS-5,48,48);
  for(const[x,y]of list)c.drawImage(S.base,x*TS-8,y*TS-8,48,48);
  for(const[x,y]of list){const b=gpBlades(S,x,y,0);c.drawImage(b.s,b.bx-20,b.by-29,40,30)}})}
 M.set(key,C);return C;
}
function gpTall(x0,y0,x1,y1,wtm){
 const S=gpSet(),n=GP_N*TS,L=n+GP_M*2;
 for(let cy=y0/GP_N|0;cy<=(y1/GP_N|0);cy++)for(let cx=x0/GP_N|0;cx<=(x1/GP_N|0);cx++){const C=gpChunk(S,cx,cy);if(C)ctx.drawImage(C,cx*n-GP_M,cy*n-GP_M,L,L)}
 const p=typeof player!=='undefined'&&player?player:null;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(MAP[y*MW+x]!==T_BUSH)continue;
  const{s,bx,by}=gpBlades(S,x,y,1);
  let lean=Q.fx?Math.sin(wtm*1.7+x*0.8+y*0.45)*0.07:0;
  if(Q.fx&&p){const dx=bx-p.x,dy=by-8-p.y,d=Math.hypot(dx,dy);if(d<GP.empuje)lean+=(dx<0?-1:1)*(1-d/GP.empuje)*0.75} // se abre al pasar
  if(Math.abs(lean)>0.02){ctx.save();ctx.translate(bx,by);ctx.transform(1,0,-lean,1,0,0);ctx.drawImage(s,-20,-29,40,30);ctx.restore()}
  else ctx.drawImage(s,bx-20,by-29,40,30)}
}

// ---- ARBUSTOS (casillas T_TREE): hojas sueltas, borde irregular y sombra. Reemplaza SP.treeV antes de que js/30 lo tiña ----
function gpLeaf(x,px,py,a,l,col){x.save();x.translate(px,py);x.rotate(a);x.fillStyle=col;x.beginPath();x.moveTo(-l,0);x.quadraticCurveTo(0,-l*0.75,l,0);x.quadraticCurveTo(0,l*0.75,-l,0);x.fill();x.restore()}
SP.treeV=[['#163f2b','#24653f','#35874f','#66bd7c',null],['#133e35','#1f6152','#2f8570','#64bfa3','#ff8fa8'],['#22501f','#356f2e','#4f973f','#93d05f','#e8443c']].map(([osc,med,cla,luz,fruto],v)=>mk(96,96,x=>{
 x.scale(2,2);const r=lcg(500+v*37);
 x.fillStyle='rgba(8,34,24,.32)';x.beginPath();x.ellipse(27,36,20,11,0,0,7);x.fill();
 const lobulos=(col,cx,cy,R,rr,n)=>{circ(x,cx,cy,R,col);for(let i=0;i<n;i++){const a=i/n*6.283+r()*0.4;circ(x,cx+Math.cos(a)*R,cy+Math.sin(a)*R*0.9,rr*(0.8+r()*0.4),col)}};
 lobulos(osc,24,24,15.5,6,11);lobulos(med,23,22.5,13,5,10);lobulos(cla,20.5,20,8,4.2,8);
 for(let i=0;i<34;i++){const a=r()*6.283,d=Math.sqrt(r())*17,px=23+Math.cos(a)*d,py=22+Math.sin(a)*d*0.9,alto=py<22&&px<27; // hojitas: claras arriba a la izquierda
  gpLeaf(x,px,py,-0.7+(r()-0.5)*1.4,2+r()*1.4,alto?luz:r()<0.5?cla:osc)}
 if(fruto)for(let i=0;i<6;i++){const px=13+r()*21,py=14+r()*19;circ(x,px,py,2.1,fruto);circ(x,px-0.6,py-0.6,0.7,'#fff')}
}));

// ---- MUROS (cornisas T_LEDGE): piedra con remate, puntas redondeadas, musgo y sombra ----
const GP_MURO={};
function gpLedge(x,y){
 const es=i=>i>=0&&i<MW&&MAP[y*MW+i]===T_LEDGE,izq=!es(x-1),der=!es(x+1),v=(tH(x,y)*3)|0,key=''+ +izq+ +der+v;
 const s=GP_MURO[key]||(GP_MURO[key]=gpSpr(32,40,c=>{const r=lcg(70+v*19),x0=izq?1:0,x1=der?31:32;
  const caja=(py,h,col,rad)=>{c.fillStyle=col;c.beginPath();c.roundRect(x0,py,x1-x0,h,[izq?rad:0,der?rad:0,der?rad:0,izq?rad:0]);c.fill()};
  caja(28,10,'rgba(20,20,30,.25)',4);caja(12,21,'#4a3d42',4); // sombra y junta
  for(let f=0;f<2;f++){let px=x0;const corte=f?[11,23]:[17];for(const fin of[...corte,x1]){ // dos hiladas de piedras
    c.fillStyle=['#8d7a78','#9a8783','#7f6d6e'][(r()*3)|0];c.beginPath();c.roundRect(px+0.6,15+f*8.5,fin-px-1.2,8,2);c.fill();
    c.fillStyle='rgba(255,255,255,.16)';c.fillRect(px+2,16+f*8.5,fin-px-4,1.2);px=fin}}
  caja(3,13,'#5c4b4d',5);c.fillStyle='#c4ada2';c.beginPath();c.roundRect(x0+(izq?1:0),4,x1-x0-(izq?1:0)-(der?1:0),9,[izq?4:0,der?4:0,0,0]);c.fill(); // remate
  c.fillStyle='rgba(90,66,66,.4)';c.fillRect(9+v*7,5,1,7);
  for(let i=0;i<5;i++){const mx=3+r()*26;circ(c,mx,4+r()*3,1.5+r()*2,'#6f9c4c');circ(c,mx+1,3.5+r()*2,1,'#9cc768')}
  for(let i=0;i<9;i++){const mx=x0+1+r()*(x1-x0-2);gpBlade(c,mx,34,(r()-0.5)*4,3+r()*5,i%2?'#3f8a68':'#66ab84',1.3)}})); // pastito al pie
 ctx.drawImage(s,x*TS,y*TS-2,32,40);
}
