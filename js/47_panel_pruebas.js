// ---- Zona de pruebas: panel con pestañas y tarjetas (reemplaza el de js/11) ----
let tsTab=0;
function tsLayout(){
 const X=TS_MX,Y=TS_MY,Wd=420,list=TS_EN.filter(r=>!!ENEMIES[r[1]].boss===(tsTab===1)),cols=tsTab?2:3,ch=tsTab?38:32,cw=(Wd-16)/cols,out=[];
 ['ENEMIGOS','JEFES'].forEach((n,i)=>out.push({x:X+8+i*(Wd-16)/2,y:Y+8,w:(Wd-16)/2-4,h:28,n,tab:i,f:()=>{tsTab=i}}));
 list.forEach((r,i)=>out.push({x:X+8+(i%cols)*cw,y:Y+44+Math.floor(i/cols)*ch,w:cw-4,h:ch-4,n:r[0],col:ENEMIES[r[1]].color,boss:tsTab,f:()=>tsSpawn(r[1])}));
 const ay=Y+52+Math.ceil(list.length/cols)*ch,aw=(Wd-16)/3;
 TS_AC.forEach((r,i)=>out.push({x:X+8+(i%3)*aw,y:ay+Math.floor(i/3)*28,w:aw-4,h:24,n:r[0]+(r[0]==='Invulnerable'?': '+(god?'SÍ':'NO'):''),act:1,f:r[1]}));
 return{X,Y,W:Wd,H:ay-Y+Math.ceil(TS_AC.length/3)*28+6,out,ay};
}
panelHit=(px,py)=>{const L=tsLayout();return tsIn(px,py,TS_BTN.x,TS_BTN.y,TS_BTN.w,TS_BTN.h)||(tsOpen&&tsIn(px,py,L.X,L.Y,L.W,L.H))};
panelClick=()=>{const px=mouse.x,py=mouse.y;if(!panelHit(px,py))return false;
 if(tsIn(px,py,TS_BTN.x,TS_BTN.y,TS_BTN.w,TS_BTN.h))tsOpen=!tsOpen;else{const b=tsLayout().out.find(b=>tsIn(px,py,b.x,b.y,b.w,b.h));if(b)b.f()}return true};
drawPanel=()=>{
 ctx.save();ctx.textBaseline='middle';
 const box=(x,y,w,h,r,fill,line)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(line){ctx.strokeStyle=line;ctx.lineWidth=1.5;ctx.stroke()}};
 const B=TS_BTN;box(B.x,B.y,B.w,B.h,10,tsOpen?'#3c5aa0':'rgba(10,12,18,.75)','rgba(255,255,255,.3)');
 ctx.fillStyle='#fff';for(let i=0;i<3;i++)ctx.fillRect(B.x+12,B.y+11+i*8,20,3);
 if(tsOpen){const L=tsLayout();box(L.X,L.Y,L.W,L.H,14,'rgba(12,15,24,.93)','rgba(120,160,255,.35)');
  ctx.fillStyle='rgba(255,255,255,.12)';ctx.fillRect(L.X+10,L.ay-6,L.W-20,1);
  for(const b of L.out){const hov=tsIn(mouse.x,mouse.y,b.x,b.y,b.w,b.h),tab=b.tab!==undefined,on=tab&&b.tab===tsTab,acc=tsTab?'#ff5d7a':'#5b8cff';
   box(b.x,b.y,b.w,b.h,8,on?acc:hov?'rgba(255,255,255,.18)':'rgba(255,255,255,.06)',hov?(b.col||'#fff'):b.boss&&b.col?b.col+'66':null);
   let tx=b.x+b.w/2;ctx.textAlign='center';
   if(b.col){const cx=b.x+(b.boss?20:15),cy=b.y+b.h/2,r=b.boss?11:7;ctx.shadowColor=b.col;ctx.shadowBlur=hov||b.boss?12:5;ctx.fillStyle=b.col;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();ctx.shadowBlur=0;
    ctx.fillStyle='rgba(255,255,255,.45)';ctx.beginPath();ctx.arc(cx-r*0.3,cy-r*0.3,r*0.3,0,7);ctx.fill();tx=cx+r+8;ctx.textAlign='left'}
   ctx.fillStyle=b.act?'#b9c6e6':'#f0f4ff';ctx.font=(tab||b.boss?'bold 13px':b.act?'11px':'12px')+' system-ui';ctx.fillText(b.n,tx,b.y+b.h/2+1,b.col?b.w-(tx-b.x)-6:b.w-8)}}
 ctx.restore();
};
// conserva el botón COLISEO que js/33 había añadido al panel anterior
{
 const dibuja=drawPanel,clic=panelClick,toca=panelHit;
 drawPanel=()=>{dibuja();if(!colIn){ctx.save();pill(CL_TEST,'COLISEO','#c58bff',false,15);ctx.restore()}};
 panelClick=()=>{if(colOnTest(mouse.x,mouse.y)){colEnter();return true}return clic()};
 panelHit=(x,y)=>colOnTest(x,y)||toca(x,y);
}
