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


// ================= Espantapájaros de práctica (reemplaza al orbe inmortal) y estación de ulti y perks =================
// El espantapájaros sigue siendo el enemigo 'immortal' (mismo medidor de daño), con otro dibujo y clavado en su lugar.
// La estación carga la ulti al pararte encima y abre el menú de perks con [E] o tocándola.
{const r=TS_EN.find(r=>r[1]==='immortal');if(r)r[0]='Espantapájaros'}
const PT={scare:[230,0],station:[0,-160],r:60,every:2}; // posiciones respecto de donde aparecés · radio de la estación · s entre recargas
const pt={x:0,y:0,sx:0,sy:0,on:false,t:0,open:false};
const ptOn=()=>mode==='test'&&!colIn&&scene==='play';
function ptPlace(){ // deja un espantapájaros en su lugar si no hay ninguno ahí
 if(mode!=='test'||colIn)return;
 if(!enemies.some(e=>e.k==='immortal'&&Math.hypot(e.x-pt.sx,e.y-pt.sy)<20))spawnTest('immortal',pt.sx,pt.sy);
}
const _spPT=spawnTest;spawnTest=function(k,x,y){const n=enemies.length;_spPT(k,x,y);if(k==='immortal'&&enemies.length>n){const e=enemies[n];e.hx=e.x;e.hy=e.y}}; // recuerda dónde quedó clavado
const _rsPT=reset;reset=function(){const r=_rsPT.apply(this,arguments);pt.open=false;pt.on=false;
 if(mode==='test'){pt.x=player.x+PT.station[0];pt.y=player.y+PT.station[1];pt.sx=player.x+PT.scare[0];pt.sy=player.y+PT.scare[1];ptPlace()}
 return r};
const _clPT=clearEnemies;clearEnemies=function(){_clPT();ptPlace()};
const _cxPT=colExit;colExit=function(){_cxPT();ptPlace()};

const _upPT=update;update=function(rdt){
 if(pt.open){if(ptOn())return;pt.open=false} // la partida se frena mientras mirás los perks
 _upPT(rdt);
 if(mode!=='test')return;
 for(const e of enemies)if(e.k==='immortal'&&e.hx!==undefined){e.x=e.hx;e.y=e.hy;e.kt=0} // no se mueve aunque lo empujen
 const on=!colIn&&player.health.alive&&Math.hypot(player.x-pt.x,player.y-pt.y)<PT.r;
 if(on){pt.t-=rdt;if(!pt.on||pt.t<=0){fillUlt();pt.t=PT.every;
   rings.push({x:pt.x,y:pt.y,t:0,max:0.4,r0:12,r1:PT.r,col:'255,214,90',w:5});
   if(!pt.on){itp.uses=0;sfxTone(500,1100,0.2,0.1,'triangle')}}}
 pt.on=on;
};

// ---------- menú de perks ----------
function ptSet(tier,id){ // poner o sacar un perk
 const old=perk.got[tier],nw=old===id?undefined:id;
 if(old==='vcarga'){CHARS.blast.melee.wave.n=VP.waves;if(player.sw)player.sw.wv.n=Math.max(0,player.sw.wv.n-1)}
 if(nw==='vcarga'){CHARS.blast.melee.wave.n=VP.waves+1;if(player.sw)player.sw.wv.n++}
 if(nw)perk.got[tier]=nw;else delete perk.got[tier];
 sfxTone(nw?500:700,nw?1100:300,0.15,0.1,'triangle');
}
const PT_CLOSE={x:W/2-90,y:452,w:180,h:40};
function ptCards(){ // las 4 cartas del héroe actual: menores arriba, mayores abajo
 const P=PERKS[charId],out=[];if(!P)return out;
 ['minor','major'].forEach((tier,j)=>P[tier].forEach((p,i)=>out.push({p,tier,x:W/2-285+i*300,y:100+j*182,w:270,h:150})));
 return out;
}
function ptDraw(){
 const th=perkTh(),cards=ptCards();
 ctx.save();ctx.fillStyle='rgba(4,10,20,.9)';ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle=th.col;ctx.font='bold 28px system-ui';ctx.fillText('PERKS · '+CHARS[charId].name.toUpperCase(),W/2,42);
 if(!cards.length){ctx.fillStyle='#cfe6f5';ctx.font='17px system-ui';ctx.fillText('Este héroe todavía no tiene perks. La estación igual le carga la ulti.',W/2,H/2-40)}
 else{ctx.fillStyle='#8fa8bd';ctx.font='bold 13px system-ui';ctx.fillText('MENOR',W/2,80);ctx.fillText('MAYOR',W/2,262)}
 cards.forEach((c,i)=>{const cx=c.x+c.w/2,hv=inR(c),sel=perk.got[c.tier]===c.p.id;
  ctx.beginPath();ctx.roundRect(c.x,c.y,c.w,c.h,14);ctx.fillStyle=sel||hv?th.hv:th.bg;ctx.fill();ctx.strokeStyle=th.col;ctx.lineWidth=sel?4:hv?2.5:1;ctx.stroke();
  ctx.fillStyle=th.name;ctx.font='bold 17px system-ui';ctx.fillText(c.p.ico+'  '+c.p.name,cx,c.y+26);
  ctx.fillStyle='#eef7ff';ctx.font='14px system-ui';upWrap(c.p.desc,c.w-30).forEach((l,k)=>ctx.fillText(l,cx,c.y+56+k*19));
  ctx.fillStyle=sel?th.col:'#6f8aa0';ctx.font='bold 11px system-ui';ctx.fillText(sel?'✓ EQUIPADO':cfg.touch?'TOCÁ PARA EQUIPAR':'['+(i+1)+'] EQUIPAR',cx,c.y+c.h-14)});
 pill(PT_CLOSE,cfg.touch?'CERRAR':'CERRAR  [E]',th.col,false,15);
 ctx.restore();
}
const _cdPT=drawCountdown;drawCountdown=function(){_cdPT();if(pt.open&&ptOn()&&!over&&!paused)ptDraw()};
const ptOpen=()=>{pt.open=true;mouse.down=false;sfxTone(600,900,0.12,0.1,'triangle')};
const ptCanOpen=()=>ptOn()&&!pt.open&&!paused&&!over&&!setOpen&&pt.on;
const ptHit=()=>Math.abs(mouse.x+cam.x-pt.x)<75&&mouse.y+cam.y>pt.y-105&&mouse.y+cam.y<pt.y+25; // la estación y su cartel
function ptTap(x,y){ // true = el toque fue para la estación o el menú
 const mx=mouse.x,my=mouse.y;ptr(x,y);
 if(pt.open){const c=ptCards().find(c=>inR(c));if(c)ptSet(c.tier,c.p.id);else if(inR(PT_CLOSE))pt.open=false;return true}
 if(ptCanOpen()&&ptHit()){ptOpen();return true}
 mouse.x=mx;mouse.y=my;return false;
}
const ptBlock=()=>pt.open&&ptOn()&&!paused&&!over&&!setOpen;
addEventListener('mousedown',e=>{if(e.target!==cv||!(ptBlock()||ptCanOpen()))return;
 if(e.button!==0){if(pt.open){e.preventDefault();e.stopImmediatePropagation()}return}
 if(ptTap(e.clientX,e.clientY)){e.preventDefault();e.stopImmediatePropagation()}},true);
addEventListener('touchstart',e=>{if(e.target!==cv||!(ptBlock()||ptCanOpen()))return;const t=e.changedTouches[0];
 if(ptTap(t.clientX,t.clientY)){e.preventDefault();e.stopImmediatePropagation()}},{capture:true,passive:false});
addEventListener('keydown',e=>{
 if(!ptBlock()){if(e.code==='KeyE'&&!e.repeat&&ptCanOpen()){e.preventDefault();e.stopImmediatePropagation();ptOpen()}return}
 if(e.code==='KeyF')return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
 if(e.code==='KeyE'||e.code==='Escape'){pt.open=false;return}
 const c=ptCards()[['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code)];if(c)ptSet(c.tier,c.p.id)},true);

// ---------- dibujo ----------
XH.und.push(()=>{ // base de la estación
 if(mode!=='test'||colIn)return;const now=performance.now()/1000,x=pt.x,y=pt.y;
 ctx.save();ctx.fillStyle=pt.on?'rgba(255,214,90,.22)':'rgba(255,214,90,.1)';ctx.beginPath();ctx.arc(x,y,PT.r,0,7);ctx.fill();
 ctx.strokeStyle='rgba(255,214,90,.9)';ctx.lineWidth=3;ctx.setLineDash([14,10]);ctx.lineDashOffset=-now*25;ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(x,y+10,26,10,0,0,7);ctx.fill();
 ctx.fillStyle='#4a5266';ctx.strokeStyle='#1e2430';ctx.lineWidth=2.5;ctx.beginPath();ctx.roundRect(x-18,y-4,36,16,5);ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.roundRect(x-8,y-30,16,28,3);ctx.fill();ctx.stroke();ctx.restore()});
XH.ovr.push(()=>{ // orbe de ulti y carteles
 if(mode!=='test'||colIn)return;const now=performance.now()/1000,x=pt.x,oy=pt.y-46+Math.sin(now*2.5)*3;
 ctx.save();ctx.shadowColor='#ffd65a';ctx.shadowBlur=pt.on?24:12;const g=ctx.createRadialGradient(x-5,oy-5,2,x,oy,17);g.addColorStop(0,'#fff');g.addColorStop(0.45,'#ffe27a');g.addColorStop(1,'#d18a1a');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,oy,17,0,7);ctx.fill();ctx.shadowBlur=0;
 ctx.fillStyle='#3a2a05';ctx.beginPath();[[2,-11],[-7,2],[-1,2],[-3,11],[7,-3],[1,-3]].forEach(([a,b],i)=>ctx[i?'lineTo':'moveTo'](x+a,oy+b));ctx.closePath();ctx.fill();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 12px system-ui';ctx.lineWidth=3;ctx.strokeStyle='rgba(8,10,14,.85)';
 const txt=pt.on?(cfg.touch?'TOCÁ: VER PERKS':'[E] VER PERKS'):'ULTI Y PERKS';ctx.strokeText(txt,x,pt.y-80);ctx.fillStyle=pt.on?'#fff':'#ffe9a8';ctx.fillText(txt,x,pt.y-80);
 ctx.restore()});

// ---------- el espantapájaros ----------
function drawScare(e,alpha){
 const x=e.x,y=e.y,hit=e.health.hitAt?performance.now()-e.health.hitAt:1e9,w=hit<350?Math.sin(hit/35)*0.14*(1-hit/350):0;
 ctx.save();ctx.globalAlpha=alpha;
 ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(x+2,y+27,20,7,0,0,7);ctx.fill();
 ctx.translate(x,y+27);ctx.rotate(w);ctx.translate(0,-27); // se bambolea desde el piso
 const ink='#3b2a14';ctx.lineCap='round';ctx.lineJoin='round';
 const palo=(x0,y0,x1,y1,a)=>{ctx.strokeStyle=ink;ctx.lineWidth=a+3;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.strokeStyle='#9a6b37';ctx.lineWidth=a;ctx.stroke()};
 palo(0,26,0,-8,7);palo(-24,-2,24,-2,6); // poste y brazos
 const paja=(px,py,dir,n,L)=>{ctx.strokeStyle='#e8c45a';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<n;i++){const a=dir+(i-(n-1)/2)*0.28;ctx.moveTo(px,py);ctx.lineTo(px+Math.cos(a)*L,py+Math.sin(a)*L)}ctx.stroke()};
 paja(-24,-2,Math.PI,5,11);paja(24,-2,0,5,11);paja(0,-5,Math.PI/2,7,15);
 ctx.fillStyle='#d9bd8b';ctx.strokeStyle=ink;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,-18,13,0,7);ctx.fill();ctx.stroke(); // cabeza de arpillera
 paja(0,-30,-Math.PI/2,5,7);
 ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.beginPath();for(const s of[-5,5]){ctx.moveTo(s-2.5,-22.5);ctx.lineTo(s+2.5,-17.5);ctx.moveTo(s+2.5,-22.5);ctx.lineTo(s-2.5,-17.5)}
 ctx.moveTo(-7,-12);ctx.lineTo(-3.5,-10);ctx.lineTo(0,-12);ctx.lineTo(3.5,-10);ctx.lineTo(7,-12);ctx.stroke(); // ojos cosidos y boca
 ctx.strokeStyle='#7a4b22';ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(-7,-6);ctx.lineTo(7,-6);ctx.stroke(); // soga
 if(hit<110){ctx.globalAlpha=alpha*0.7*(1-hit/110);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,-18,13,0,7);ctx.fill()}
 ctx.restore();
}
{const dibuja=orb;orb=(e,...q)=>{if(e&&e.k==='immortal'){drawScare(e,q[0]===undefined?1:q[0]);return}return dibuja(e,...q)}}

