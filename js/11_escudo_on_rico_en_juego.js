// ---- Escudo Onírico (en juego) ----
function dreamShieldPos(t){ // posición sobre su órbita: círculo completo y bien separado del cuerpo del jugador
 if(t===undefined)t=performance.now()/1000;
 const a=t*2.4-Math.PI/2,R=Math.max(DREAM_SHIELD.orbit,player.r+DREAM_SHIELD.gap);
 return{x:player.x+Math.cos(a)*R,y:player.y+Math.sin(a)*R,a,R}}
let dsSpr=null;
function dreamShieldSprite(){ // sprite pre-escalado (listo / recargando): el pixel art no se ensucia al achicarlo cada frame
 if(dsSpr)return dsSpr;
 const im=SHOP_RELIC_IMG.dreamshield;if(!im||!im.complete||!im.naturalWidth)return null;
 const N=100;let src=im,cw=im.naturalWidth,ch=im.naturalHeight;
 while(cw>N*2){const nw=Math.round(cw/2),nh=Math.round(ch/2),c=document.createElement('canvas');c.width=nw;c.height=nh;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,nw,nh);src=c;cw=nw;ch=nh}
 const sc=N/Math.max(cw,ch),w=cw*sc,h=ch*sc,mk=()=>{const c=document.createElement('canvas');c.width=N;c.height=N;return c};
 const rdy=mk(),g=rdy.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,(N-w)/2,(N-h)/2,w,h);
 const cd=mk(),g2=cd.getContext('2d');g2.drawImage(rdy,0,0);g2.globalCompositeOperation='source-atop';g2.fillStyle='rgba(24,20,46,.66)';g2.fillRect(0,0,N,N); // versión apagada mientras recarga
 return dsSpr={rdy,cd}}
function drawDreamShield(){
 if(!player||!player.health.alive||!relicOn('dreamshield'))return;
 const sp=dreamShieldSprite();if(!sp)return;
 const t=performance.now()/1000,P=dreamShieldPos(t),ready=dreamShieldCd<=0,prog=ready?1:1-dreamShieldCd/DREAM_SHIELD.cooldown,fl=dreamShieldFlash;
 const S=DREAM_SHIELD.size*(1+0.04*Math.sin(t*4.4))*(1+fl*0.22),AR=S*(ready?1.15:0.8);
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 // órbita tenue
 ctx.strokeStyle=ready?'rgba(231,189,255,.15)':'rgba(160,150,190,.07)';ctx.lineWidth=1.5;ctx.setLineDash([3,9]);ctx.lineDashOffset=-t*14;ctx.beginPath();ctx.arc(player.x,player.y,P.R,0,7);ctx.stroke();ctx.setLineDash([]);
 // estela detrás del escudo
 ctx.fillStyle=ready?'#e7bdff':'#9a92b8';
 for(let k=9;k>=1;k--){const q=dreamShieldPos(t-k*0.032),f=1-k/10;ctx.globalAlpha=(ready?0.34:0.12)*f;ctx.beginPath();ctx.arc(q.x,q.y,S*0.2*f+1,0,7);ctx.fill()}
 // aura
 ctx.globalAlpha=1;const ag=ctx.createRadialGradient(P.x,P.y,S*0.15,P.x,P.y,AR);
 ag.addColorStop(0,ready?'rgba(231,189,255,'+Math.min(0.9,0.42+0.12*Math.sin(t*5)+fl*0.3).toFixed(3)+')':'rgba(120,110,160,.16)');ag.addColorStop(1,'rgba(160,100,255,0)');
 ctx.fillStyle=ag;ctx.beginPath();ctx.arc(P.x,P.y,AR,0,7);ctx.fill();
 // sprite: la punta superior mira hacia afuera (el escudo "da la cara" al exterior)
 ctx.save();ctx.translate(P.x,P.y);ctx.rotate(P.a+Math.PI/2);
 ctx.globalAlpha=ready?1:0.78;ctx.drawImage(ready?sp.rdy:sp.cd,-S/2,-S/2,S,S);
 if(fl>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(1,fl*0.9);ctx.drawImage(sp.rdy,-S/2,-S/2,S,S)}
 ctx.restore();
 ctx.globalAlpha=1;
 if(!ready){ // anillo de recarga
  const rr=S*0.66;ctx.lineWidth=3;ctx.lineCap='round';ctx.strokeStyle='rgba(200,170,255,.18)';ctx.beginPath();ctx.arc(P.x,P.y,rr,0,7);ctx.stroke();
  ctx.strokeStyle='#d9a8ff';ctx.beginPath();ctx.arc(P.x,P.y,rr,-Math.PI/2,-Math.PI/2+prog*Math.PI*2);ctx.stroke();ctx.lineCap='butt'}
 else{ // destellos mientras está listo
  ctx.fillStyle='#fff';
  for(let i=0;i<3;i++){const an=t*1.6+i*2.094,rr=S*0.64,tw=0.5+0.5*Math.sin(t*6+i*2.1),sx=P.x+Math.cos(an)*rr,sy=P.y+Math.sin(an)*rr,z=1+2.2*tw;
   ctx.globalAlpha=0.35+0.5*tw;ctx.beginPath();ctx.moveTo(sx,sy-z*1.6);ctx.lineTo(sx+z*0.5,sy);ctx.lineTo(sx,sy+z*1.6);ctx.lineTo(sx-z*0.5,sy);ctx.closePath();ctx.fill();
   ctx.beginPath();ctx.moveTo(sx-z*1.6,sy);ctx.lineTo(sx,sy+z*0.5);ctx.lineTo(sx+z*1.6,sy);ctx.lineTo(sx,sy-z*0.5);ctx.closePath();ctx.fill()}}
 ctx.restore();
}
function shopTabIcon(i,cx,cy,col){ctx.save();ctx.translate(cx,cy);ctx.fillStyle=col;ctx.strokeStyle=col;ctx.lineWidth=2;ctx.lineJoin='round';
 if(i===0){ctx.beginPath();ctx.moveTo(0,-12);ctx.quadraticCurveTo(13,-4,0,13);ctx.quadraticCurveTo(-13,-4,0,-12);ctx.closePath();ctx.stroke();ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(0,9);ctx.stroke()}
 else if(i===1){ctx.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4-Math.PI/2,r=k%2?4:13;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill()}
 else if(i===3){ctx.beginPath();ctx.roundRect(-13,-11,12,22,3);ctx.stroke();ctx.beginPath();ctx.roundRect(2,-11,12,22,3);ctx.stroke();ctx.fillRect(-9,-4,4,8);ctx.fillRect(6,-4,4,8)}
 else{ctx.beginPath();ctx.roundRect(-12,-1,24,13,3);ctx.stroke();ctx.beginPath();ctx.moveTo(-12,-1);ctx.quadraticCurveTo(0,-17,12,-1);ctx.stroke();ctx.fillRect(-2.5,2,5,6)}ctx.restore()}
// ---- Look de la tienda: cada ítem apoya en un orbe de su rareza. Ajustes juntos acá. ----
const SHOP_LOOK={glow:{comun:.28,rara:.42,epica:.55,leg:.7},rays:14,spin:.18,sparks:12,shine:3.6};
const shopStill=matchMedia('(prefers-reduced-motion: reduce)'),shopCalm=()=>cfg.gfx==='low'||shopStill.matches,shopGlowC={};
function shopGlow(col,x,y,r,a){let c=shopGlowC[col];if(!c){c=shopGlowC[col]=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,col+'ff');q.addColorStop(.45,col+'66');q.addColorStop(1,col+'00');g.fillStyle=q;g.fillRect(0,0,128,128)}
 ctx.save();ctx.globalAlpha*=a;ctx.drawImage(c,x-r,y-r,r*2,r*2);ctx.restore()}
function shopRow(m,R,sel,t){const rc=SHOP_RAR[m.rar],mo=shopOwn(m.id),me=shopEq(m),hov=inR(R),k=SHOP_LOOK.glow[m.rar]||.3,game=m.id==='slots'||m.id==='roulette'||m.id==='blackjack';
 ctx.save();ctx.beginPath();ctx.roundRect(R.x,R.y,R.w,R.h,12);ctx.fillStyle='#10131f';ctx.fill();ctx.clip();
 const g=ctx.createLinearGradient(R.x,0,R.x+R.w*.7,0);g.addColorStop(0,rc.c+(sel?'55':hov?'3a':'24'));g.addColorStop(1,rc.c+'00');ctx.fillStyle=g;ctx.fillRect(R.x,R.y,R.w,R.h);
 ctx.fillStyle=rc.c;ctx.fillRect(R.x,R.y,5,R.h);
 if(m.rar==='leg'&&!shopCalm()){const x=R.x-90+((t/SHOP_LOOK.shine)%1)*(R.w*2);ctx.fillStyle='rgba(255,224,150,.09)';ctx.beginPath();ctx.moveTo(x,R.y);ctx.lineTo(x+36,R.y);ctx.lineTo(x+6,R.y+R.h);ctx.lineTo(x-30,R.y+R.h);ctx.fill()}
 const cx=R.x+48,cy=R.y+R.h/2;shopGlow(rc.c,cx,cy,44,k);shopIcon(m,cx,cy+(sel&&!shopCalm()?Math.sin(t*3)*2.5:0),sel?68:60);
 ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='900 16px system-ui';ctx.fillText(m.name,R.x+92,R.y+19);
 ctx.fillStyle=rc.c;ctx.font='800 11px system-ui';ctx.fillText(rc.n[0]+rc.n.slice(1).toLowerCase(),R.x+92,R.y+38);
 ctx.fillStyle='#a8b0c2';ctx.font='12px system-ui';wrapLines(m.short,R.w-200).slice(0,2).forEach((l,i)=>ctx.fillText(l,R.x+92,R.y+55+i*14));
 const ok=m.id==='fragchest'?fragCan():coinBank>=m.price,col=mo?(me?'#3fe08a':'#8b93a6'):(game||ok)?'#ffd54a':'#ff8a8a',P={x:R.x+R.w-100,y:R.y+24,w:88,h:32};
 ctx.beginPath();ctx.roundRect(P.x,P.y,P.w,P.h,16);ctx.fillStyle=col+'1f';ctx.fill();ctx.strokeStyle=col+'88';ctx.lineWidth=1.2;ctx.stroke();
 ctx.textAlign='center';ctx.fillStyle=col;const coin=!mo&&!game;ctx.font=mo?'800 11px system-ui':'900 15px system-ui';
 if(coin){if(m.id==='fragchest')drawFragGem(P.x+17,P.y+16,8);else coinIcon(P.x+17,P.y+16,8,1);ctx.fillStyle=col}
 ctx.fillText(mo?(me?'Equipado':'Tuyo'):game?'Jugar':String(m.price),P.x+P.w/2+(coin?9:0),P.y+17);
 ctx.restore();ctx.strokeStyle=sel?rc.c:'rgba(255,255,255,.08)';ctx.lineWidth=sel?2.5:1;ctx.beginPath();ctx.roundRect(R.x,R.y,R.w,R.h,12);ctx.stroke()}
function shopStage(it,R,cx,cy,t){const c=(SHOP_RAR[it.rar]||SHOP_RAR.comun).c,calm=shopCalm(),a0=calm?0:t*SHOP_LOOK.spin;
 ctx.fillStyle='#090b15';ctx.fillRect(R.x,R.y,R.w,R.h);
 ctx.fillStyle=c+'17';for(let i=0;i<SHOP_LOOK.rays;i++){const a=a0+i*6.283/SHOP_LOOK.rays;ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,R.w,a,a+.2);ctx.fill()}
 shopGlow(c,cx,cy,105,(SHOP_LOOK.glow[it.rar]||.3)+.15);
 ctx.fillStyle=c+'40';ctx.beginPath();ctx.ellipse(cx,R.y+R.h-18,62,9,0,0,7);ctx.fill();
 if(!calm){ctx.fillStyle=c;for(let i=0;i<SHOP_LOOK.sparks;i++){const p=(t*(.18+(i%4)*.04)+i*.618)%1;ctx.globalAlpha=Math.sin(p*3.14)*.8;ctx.beginPath();ctx.arc(cx+Math.sin(i*2.4)*(35+(i*13)%75),R.y+R.h-16-p*(R.h-36),1+(i%3)*.7,0,7);ctx.fill()}ctx.globalAlpha=1}}
function shopPreview(it,R,t){ // ventana de vista previa animada
 ctx.save();ctx.beginPath();ctx.roundRect(R.x,R.y,R.w,R.h,12);ctx.clip();
 const cx=R.x+R.w/2,cy=R.y+R.h/2+4;shopStage(it,R,cx,cy,t);
 if(it.tab==='chest')chestPreview(it,cx,cy,t);
 else if(it.id==='totem'){const dur=TOTEM.n/TOTEM.fps,cyc=t%(dur+1.1);
  if(cyc<dur){totemParts(cx,cy,cyc,1.1);totemFrame(cyc*TOTEM.fps,cx,cy,1.25)}
  else{ctx.globalAlpha=0.45+0.1*Math.sin(t*3);totemFrame(14,cx,cy+Math.sin(t*2.4)*3,0.9)}}
 else if(it.id==='notebook')drawLibretaIcon(cx,cy+Math.sin(t*2.2)*3,140,t)
 else if(SHOP_RELIC_IMG[it.id])shopRelicArt(it.id,cx,cy+Math.sin(t*2.2)*3,it.id==='magnet'?150:126,118)
 else{const cyc=t%2.3,PR=24;
  if(cyc<0.6){const og=ctx.createRadialGradient(cx-8,cy-8,3,cx,cy,PR);og.addColorStop(0,'#ff9a9a');og.addColorStop(1,'#d93a45');ctx.fillStyle=og;ctx.beginPath();ctx.arc(cx,cy,PR*(1+0.03*Math.sin(t*9)),0,7);ctx.fill();ctx.strokeStyle='rgba(60,10,20,.85)';ctx.lineWidth=2;ctx.stroke()}
  else if(cyc<0.6+KFX_T)auraDraw(cx,cy,PR,'#d93a45',cyc-0.6,7.3)}
 ctx.restore();ctx.strokeStyle='rgba(255,255,255,.1)';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(R.x,R.y,R.w,R.h,12);ctx.stroke()}
function wrapLines(txt,w){const out=[];let l='';for(const wd of txt.split(' ')){const tt=l?l+' '+wd:wd;if(ctx.measureText(tt).width>w&&l){out.push(l);l=wd}else l=tt}if(l)out.push(l);return out}
function drawShop(){
 const t=performance.now()/1000,items=shopItems(),it=shopCur(),tab=SHOP_TABS[shopTab],own=it&&shopOwn(it.id),eq=it&&shopEq(it),can=it&&(it.id==='fragchest'?fragCan():coinBank>=it.price);
 ctx.save();ctx.fillStyle='#060811';ctx.fillRect(0,0,W,H);
 const bgG=ctx.createRadialGradient(W*0.7,0,20,W*0.7,0,520);bgG.addColorStop(0,'rgba(120,60,220,.14)');bgG.addColorStop(1,'rgba(120,60,220,0)');ctx.fillStyle=bgG;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='rgba(255,255,255,.025)';ctx.fillRect(0,0,216,H);ctx.fillStyle='rgba(255,255,255,.07)';ctx.fillRect(216,0,1,H);
 // marca + categorías
 ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='italic 900 26px system-ui';ctx.fillStyle='#b99cff';ctx.fillText('ORB ARENA',24,50);
 for(let i=0;i<SHOP_TABS.length;i++){const R=SHOP_TAB_R[i],tb=SHOP_TABS[i],sel=i===shopTab,hov=inR(R);
  ctx.beginPath();ctx.roundRect(R.x,R.y,R.w,R.h,10);ctx.fillStyle=sel?'rgba(255,255,255,.07)':hov?'rgba(255,255,255,.05)':'rgba(255,255,255,.025)';ctx.fill();
  ctx.strokeStyle=sel?tb.col:'rgba(255,255,255,.08)';ctx.lineWidth=sel?1.8:1;ctx.stroke();
  shopTabIcon(i,R.x+30,R.y+R.h/2,tb.col);ctx.fillStyle=sel?'#fff':'#aab1c2';ctx.font='bold 15px system-ui';ctx.textAlign='left';ctx.fillText(tb.name,R.x+56,R.y+R.h/2+1)}
 // cabecera
 ctx.strokeStyle='#cdb8ff';ctx.lineWidth=2.2;ctx.lineJoin='round';ctx.beginPath();ctx.roundRect(246,36,22,20,4);ctx.stroke();ctx.beginPath();ctx.arc(257,36,6,Math.PI,0);ctx.stroke();
 ctx.fillStyle='#fff';ctx.font='28px "OA Titulo",Bungee,system-ui';ctx.textAlign='left';ctx.fillText('TIENDA',282,44);ctx.fillStyle='#8b93a6';ctx.font='13px system-ui';ctx.fillText('Mejorá tu experiencia. ¡Gastá tus monedas!',284,70);
 const px=W-196,py=26,pw=172,ph=46;card(px,py,pw,ph,14,0.06);ctx.strokeStyle='rgba(255,209,102,.4)';ctx.lineWidth=1.3;ctx.beginPath();ctx.roundRect(px,py,pw,ph,14);ctx.stroke();
 coinIcon(px+28,py+ph/2,13,Math.max(0.2,Math.abs(Math.cos(t*2.2))));ctx.fillStyle='#ffd54a';ctx.font='bold 24px system-ui';ctx.textAlign='left';ctx.fillText(devOn?'∞':shopWalletTxt(),px+54,py+ph/2+1);
 drawEquipHud(); // 2 slots pequeños de reliquias equipadas (js/18)
 // lista de la categoría
 ctx.fillStyle=tab.col;ctx.font='bold 13px system-ui';ctx.textAlign='left';ctx.fillText(tab.name.toUpperCase(),232,112);ctx.fillStyle='#7d8598';ctx.font='12px system-ui';ctx.fillText(tab.sub,232,131);
 {const n=items.length;shopTop=Math.max(0,Math.min(shopTop,n-shopVis()));if(shopSel<shopTop)shopTop=shopSel;if(shopSel>shopTop+shopVis()-1)shopTop=shopSel-shopVis()+1;
  if(n>shopVis()){ctx.textAlign='right';ctx.fillStyle='#7d8598';ctx.font='12px system-ui';ctx.fillText((shopTop+1)+'–'+(shopTop+shopVis())+' de '+n+'  ·  '+(cfg.touch?'deslizá':'↑↓ / rueda'),628,112)}}
 if(shopTab===INV_TAB)drawInvSlots(); // 2 slots grandes (js/18)
 items.forEach((m,i)=>{if(i>=shopTop&&i<shopTop+shopVis())shopRow(m,SHOP_ROW_R(i),m===it,t)});
 if(shopTab!==INV_TAB&&items.length<4){const R=SHOP_ROW_R(items.length);ctx.save();ctx.setLineDash([7,6]);ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=1.3;ctx.beginPath();ctx.roundRect(R.x,R.y,R.w,R.h,12);ctx.stroke();ctx.restore();
  ctx.fillStyle='#5c6478';ctx.font='13px system-ui';ctx.textAlign='center';ctx.fillText('Más ítems muy pronto',R.x+R.w/2,R.y+R.h/2+1)}
 // panel de detalle
 const D=SHOP_DET;
 if(!it){card(D.x,D.y,D.w,D.h,16,0.04);ctx.textAlign='center';ctx.fillStyle='#6f7689';ctx.font='13px system-ui';wrapLines('Todavía no tienes reliquias. Cómpralas en la pestaña Reliquias y equípalas desde aquí.',D.w-48).forEach((l,k)=>ctx.fillText(l,D.x+D.w/2,D.y+D.h/2-10+k*18))}
 else{const rc=SHOP_RAR[it.rar];card(D.x,D.y,D.w,D.h,16,0.04);ctx.strokeStyle=eq?'rgba(63,224,138,.5)':'rgba(255,255,255,.1)';ctx.lineWidth=1.2;ctx.beginPath();ctx.roundRect(D.x,D.y,D.w,D.h,16);ctx.stroke();
 shopPreview(it,SHOP_PREV,t);
 ctx.textAlign='left';ctx.fillStyle='#8b93a6';ctx.font='11px system-ui';ctx.fillText(it.kind.toUpperCase(),D.x+16,D.y+196);
 ctx.fillStyle='#fff';ctx.font='bold 20px system-ui';let ny=D.y+220;wrapLines(it.name,D.w-32).forEach(l=>{ctx.fillText(l,D.x+16,ny);ny+=24});
 ctx.font='bold 10px system-ui';const rw=ctx.measureText(rc.n).width+14;ctx.fillStyle=rc.c+'33';ctx.beginPath();ctx.roundRect(D.x+16,ny-6,rw,17,4);ctx.fill();ctx.fillStyle=rc.c;ctx.textAlign='center';ctx.fillText(rc.n,D.x+16+rw/2,ny+2.5);
 if(eq){ctx.textAlign='left';ctx.fillStyle='#3fe08a';ctx.fillText('● EQUIPADO',D.x+16+rw+12,ny+2.5)}
 ctx.textAlign='left';ctx.fillStyle='#9aa1b1';ctx.font='13px system-ui';it.desc.forEach((l,i)=>ctx.fillText(l,D.x+16,ny+34+i*18));
 const SB=SHOP_BUY;
 if(!own){pill(SB,(it.id==='slots'||it.id==='roulette'||it.id==='blackjack')?'JUGAR':(it.tab==='chest'?'ABRIR · ':'COMPRAR · ')+it.price,'#a24dff',can,16,can?1:0.45);if(!can){ctx.textAlign='center';ctx.fillStyle='#ff8a8a';ctx.font='11px system-ui';ctx.fillText(it.id==='fragchest'?'Te faltan '+(it.price-fragBank)+' fragmentos':'Te faltan '+(it.price-coinBank)+' monedas',D.x+D.w/2,SB.y-12)}}
 else{const full=it.tab==='relic'&&!eq&&shopRelFull();pill(SB,eq?'QUITAR':'EQUIPAR','#a24dff',!eq&&!full,16,full?0.5:1);if(full){ctx.textAlign='center';ctx.fillStyle='#ff8a8a';ctx.font='11px system-ui';ctx.fillText('Slots llenos ('+EQUIP_MAX+'/'+EQUIP_MAX+') · quita una reliquia',D.x+D.w/2,SB.y-12)}}}
 pill(SHOP_BACK,'VOLVER','#ffffff',false,15);
 ctx.textAlign='center';ctx.fillStyle='#5f6676';ctx.font='11px system-ui';ctx.fillText('↑↓ ítem  ·  ←→ categoría  ·  Enter: '+(!it?'—':own?(eq?'quitar':'equipar'):it.tab==='chest'?'abrir':'comprar')+'  ·  Esc: volver',W/2+100,H-14);
 drawShopFx(); // animaciones de compra / equipado (js/18)
 ctx.restore();
}

const PL_CARDS=[
 {m:'survival',p:false,name:'SUPERVIVENCIA',col:'#3fe08a',desc:'Oleadas sin fin. Aguanta lo máximo y bate tus récords.'},
 {m:'survival',p:true,name:'SUPERVIVENCIA +',col:'#ff9f45',desc:'Cada 2 oleadas eliges 1 mejora entre 3 al azar. No cuenta para récords.'},
 {m:'test',p:false,name:'ZONA DE PRUEBAS',col:'#6ea8ff',desc:'Sin riesgo: crea enemigos y prueba habilidades.'},
 {m:'survival',p:false,t:true,name:'EN EQUIPO',col:'#b69cff',desc:'Supervivencia con compañeros bot. Por ahora: Emilia. Sin récords.'}];
const PL_R=PL_CARDS.map((_,i)=>({x:Math.round(W/2-(PL_CARDS.length*188-8)/2)+i*188,y:150,w:180,h:300})),PL_BACK={x:W/2-80,y:496,w:160,h:40};
function plPick(i){const c=PL_CARDS[i];if(!c)return;mode=c.m;plus=c.p;team=!!c.t;playOpen=false;setScene('select')}
function hudPath(x,y,w,h,c){ctx.beginPath();ctx.moveTo(x+c,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w,y+h);ctx.lineTo(x+c,y+h);ctx.lineTo(x,y+h-c);ctx.lineTo(x,y+c);ctx.closePath()}
function hudBtn(b,label,on,fs){
 const c=b.h*0.26,rgb=on?'255,208,40':'40,215,235';
 ctx.save();
 if(on){ctx.shadowColor='rgba(255,208,40,.55)';ctx.shadowBlur=22}
 hudPath(b.x,b.y,b.w,b.h,c);
 let g=ctx.createLinearGradient(b.x,0,b.x+b.w,0);g.addColorStop(0,'rgba('+rgb+','+(on?.36:.2)+')');g.addColorStop(0.6,'rgba('+rgb+','+(on?.1:.05)+')');g.addColorStop(1,'rgba('+rgb+',0)');
 ctx.fillStyle=g;ctx.fill();ctx.shadowBlur=0;
 g=ctx.createLinearGradient(b.x,0,b.x+b.w,0);g.addColorStop(0,'rgba('+rgb+',.95)');g.addColorStop(0.65,'rgba('+rgb+',.35)');g.addColorStop(1,'rgba('+rgb+',0)');
 ctx.strokeStyle=g;ctx.lineWidth=on?2:1.4;ctx.stroke();
 ctx.beginPath();ctx.moveTo(b.x+7,b.y+c+4);ctx.lineTo(b.x+7,b.y+b.h-c-4);ctx.strokeStyle='rgba('+rgb+',.9)';ctx.lineWidth=3;ctx.stroke();
 ctx.fillStyle=on?'#ffd23a':'#52e8f6';ctx.font='bold '+fs+'px system-ui';ctx.textAlign='left';ctx.textBaseline='middle';
 try{ctx.letterSpacing='2px'}catch(e){}
 ctx.shadowColor='rgba('+rgb+',.6)';ctx.shadowBlur=on?12:6;ctx.fillText(label,b.x+c+26,b.y+b.h/2+1);
 ctx.restore();
}
function drawEmblem(cx,cy,t){
 let g=ctx.createRadialGradient(cx,cy,20,cx,cy,175);g.addColorStop(0,'rgba(40,230,210,.30)');g.addColorStop(0.55,'rgba(20,120,150,.12)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(cx-190,cy-190,380,380);
 g=ctx.createRadialGradient(cx-20,cy-24,4,cx,cy,80);g.addColorStop(0,'rgba(200,255,238,.9)');g.addColorStop(0.3,'rgba(45,210,175,.55)');g.addColorStop(1,'rgba(5,50,70,.35)');
 ctx.beginPath();ctx.arc(cx,cy,80,0,7);ctx.fillStyle=g;ctx.fill();
 ctx.save();ctx.translate(cx,cy);
 for(const[r,lw,a,dash,sp]of[[122,1.5,.75,[],0],[108,1,.4,[2,6],0.15],[95,2.5,.55,[46,16],-0.3],[84,1,.5,[],0]]){
  ctx.save();ctx.rotate(t*sp);ctx.setLineDash(dash);ctx.strokeStyle='rgba(90,235,255,'+a+')';ctx.lineWidth=lw;ctx.beginPath();ctx.arc(0,0,r,0,6.2832);ctx.stroke();ctx.restore()}
 for(let i=0;i<3;i++){ctx.save();ctx.rotate(t*(0.5+i*0.17)*(i%2?-1:1)+i*2.1);ctx.strokeStyle='rgba(150,255,240,.9)';ctx.lineWidth=4;ctx.lineCap='round';ctx.shadowColor='rgba(80,255,230,.9)';ctx.shadowBlur=12;ctx.beginPath();ctx.arc(0,0,114,0,0.55);ctx.stroke();ctx.restore()}
 for(let i=0;i<14;i++){const a=t*0.4+i*0.449,r=130+Math.sin(t*1.3+i)*6;ctx.fillStyle='rgba(160,255,245,'+(0.35+0.4*Math.sin(t*2+i))+')';ctx.beginPath();ctx.arc(Math.cos(a)*r,Math.sin(a)*r,1.6,0,7);ctx.fill()}
 ctx.restore();
 const pg=ctx.createRadialGradient(cx,cy+142,2,cx,cy+142,100);pg.addColorStop(0,'rgba(150,200,255,.85)');pg.addColorStop(1,'rgba(60,120,255,0)');
 ctx.save();ctx.translate(cx,cy+142);ctx.scale(1,0.09);ctx.translate(-cx,-(cy+142));ctx.fillStyle=pg;ctx.beginPath();ctx.arc(cx,cy+142,100,0,7);ctx.fill();ctx.restore();
}
function drawWave(t){
 const rows=12;
 for(let r=0;r<rows;r++){
  const f=r/(rows-1),y0=H-168+f*f*165+r*3,step=6+f*9,amp=5+f*12;
  ctx.fillStyle='rgba(70,205,235,'+(0.14+f*0.5)+')';const sz=1+f*1.3;
  for(let x=-10;x<W+10;x+=step){const y=y0+Math.sin(x*0.018+t*0.7+r*0.6)*amp+Math.sin(x*0.007-t*0.4)*10*(1-f*0.3);ctx.fillRect(x,y,sz,sz)}}
}
// ---- TROFEOS Y CAMINO DE TROFEOS ----
// Al morir en SUPERVIVENCIA normal (sin "+", sin equipo, sin modo pruebas) se suman o restan trofeos según la oleada alcanzada (tabla fija TROPHY.table) al HÉROE que jugaste. Nunca bajan de 0.
// El total (suma de todos los héroes) mueve el CAMINO DE TROFEOS del lobby. POR AHORA SOLO ES VISUAL: los trofeos no dan premios ni cambian la dificultad. Los hitos de TROPHY.steps aún no regalan nada.
// Se engancha en: js/09 finishRun (trEnd) · js/11 drawMenu (camino) y drawSelect (contador del héroe) · js/17 drawOver (línea +N trofeos).
const TR_KEY='orbArena.trophies.v1';
const TROPHY={table:[-3,-2,-1,1,1,3,3,3],more:5,steps:[10,25,50,100,200]}; // table[i] = trofeos por morir en la oleada i+1 (1-3 restan, 4-5 dan +1, 6-8 dan +3) · more: de la oleada 9 en adelante · steps: hitos del camino (el último es el cofre final)
const trDelta=w=>w<1?0:w<=TROPHY.table.length?TROPHY.table[w-1]:TROPHY.more;
function trLoad(){try{const r=JSON.parse(localStorage.getItem(TR_KEY));if(r&&typeof r==='object'){const o={};for(const k in r)if(isFinite(r[k])&&r[k]>0)o[k]=Math.floor(r[k]);return o}}catch(e){}return{}}
function trSave(){try{localStorage.setItem(TR_KEY,JSON.stringify(trData))}catch(e){}}
let trData=trLoad(),trRun=null; // trData: {idHéroe: trofeos} · trRun: resultado de la última partida (lo lee la pantalla de derrota)
const trOf=k=>trData[k]||0;
const trTotal=()=>Object.keys(trData).reduce((n,k)=>n+(CHARS[k]?trData[k]:0),0);
function trEnd(){ // finishRun lo llama una vez al morir
 trRun=null;if(mode!=='survival'||plus||team||devOn)return;
 const w=wave|0;if(w<1)return;
 const before=trOf(charId),after=Math.max(0,before+trDelta(w)),t0=trTotal();
 trData[charId]=after;trSave();trRun={id:charId,wave:w,d:after-before,before,after,total:t0+after-before}}
function drawTrophyCup(cx,cy,sc){ // copa dorada (sc 1 = unos 26 px de alto)
 const g=ctx.createLinearGradient(0,-12,0,12);g.addColorStop(0,'#fff0a8');g.addColorStop(0.55,'#ffc933');g.addColorStop(1,'#d98f0a');
 ctx.save();ctx.translate(cx,cy);ctx.scale(sc,sc);ctx.shadowColor='rgba(255,201,51,.55)';ctx.shadowBlur=10;ctx.fillStyle=g;ctx.strokeStyle='#a86400';ctx.lineWidth=1.4;
 ctx.beginPath();ctx.moveTo(-9,-12);ctx.lineTo(9,-12);ctx.quadraticCurveTo(9,3,0,5);ctx.quadraticCurveTo(-9,3,-9,-12);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.shadowBlur=0;ctx.beginPath();ctx.arc(-9,-7,4.5,Math.PI*0.5,Math.PI*1.5);ctx.moveTo(9,-12);ctx.arc(9,-7,4.5,-Math.PI*0.5,Math.PI*0.5);ctx.stroke();
 ctx.fillRect(-1.8,5,3.6,5);ctx.fillRect(-7,10,14,3.5);ctx.strokeRect(-7,10,14,3.5);ctx.restore()}
function drawTrophyRoad(t){ // lobby, esquina superior izquierda: solo se dibuja
 const x=14,y=14,w=286,h=60,st=TROPHY.steps,n=st.length,top=st[n-1],hv=trTotal();
 ctx.save();ctx.fillStyle='rgba(2,16,24,.72)';ctx.beginPath();ctx.roundRect(x,y,w,h,10);ctx.fill();ctx.strokeStyle='rgba(120,235,255,.32)';ctx.lineWidth=1.2;ctx.stroke();
 drawTrophyCup(x+30,y+h/2+1,1);
 const tx=x+58,tr=x+w-12;ctx.textBaseline='middle';ctx.textAlign='left';ctx.font='bold 11px system-ui';try{ctx.letterSpacing='1.5px'}catch(e){}ctx.fillStyle='#7fd6e4';ctx.fillText('CAMINO DE TROFEOS',tx,y+18);try{ctx.letterSpacing='0px'}catch(e){}
 ctx.textAlign='right';ctx.font='bold 12px system-ui';ctx.fillStyle='#ffd54a';ctx.fillText(hv>=top?String(hv):hv+' / '+top,tr,y+18);
 // camino: línea + paradas (rombos) + cofre final
 const px0=tx+4,px1=tr-12,py=y+42,px=i=>px0+(px1-px0)*(i+1)/n;
 ctx.strokeStyle='rgba(120,235,255,.25)';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(px0,py);ctx.lineTo(px1,py);ctx.stroke();
 const f=Math.max(0,Math.min(1,hv/top));if(f>0){ctx.strokeStyle='#ffd54a';ctx.beginPath();ctx.moveTo(px0,py);ctx.lineTo(px0+(px1-px0)*f,py);ctx.stroke()}
 for(let i=0;i<n-1;i++){const on=hv>=st[i];ctx.save();ctx.translate(px(i),py);ctx.rotate(Math.PI/4);ctx.fillStyle=on?'#ffd54a':'#0b2431';ctx.strokeStyle=on?'#a86400':'rgba(120,235,255,.55)';ctx.lineWidth=1.3;ctx.beginPath();ctx.rect(-4,-4,8,8);ctx.fill();ctx.stroke();ctx.restore()}
 drawChestIcon(px1,py-3,26,'#ffc23d',0,t);
 ctx.restore()}
function drawMenu(){
 menuPrev=menuT;const t=menuT;
 let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#02101a');g.addColorStop(0.6,'#04202c');g.addColorStop(1,'#031620');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 g=ctx.createRadialGradient(W*0.78,H*0.3,10,W*0.78,H*0.3,420);g.addColorStop(0,'rgba(30,150,190,.16)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 for(let i=0;i<70;i++){const x=(i*211.7)%W,y=(i*127.3)%(H-120),tw=0.2+0.35*Math.sin(t*1.3+i*1.7);ctx.fillStyle='rgba(120,230,255,'+Math.max(0,tw*0.55)+')';ctx.fillRect(x,y,1.4,1.4)}
 drawWave(t);
 const cx=235,cy=232;drawEmblem(cx,cy,t);
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
 const lg=ctx.createLinearGradient(40,0,430,0);lg.addColorStop(0,'rgba(120,235,255,0)');lg.addColorStop(0.5,'rgba(120,235,255,.8)');lg.addColorStop(1,'rgba(120,235,255,0)');
 ctx.fillStyle=lg;ctx.fillRect(40,cy-32,390,1.5);ctx.fillRect(40,cy+32,390,1.5);
 ctx.font='bold 54px system-ui';try{ctx.letterSpacing='5px'}catch(e){}
 ctx.shadowColor='rgba(80,230,255,.9)';ctx.shadowBlur=22;const tg=ctx.createLinearGradient(0,cy-26,0,cy+26);tg.addColorStop(0,'#ffffff');tg.addColorStop(1,'#8fe9ff');ctx.fillStyle=tg;ctx.fillText('ORB ARENA',cx+3,cy+2);
 ctx.shadowBlur=0;ctx.save();ctx.translate(cx,cy+44);ctx.rotate(Math.PI/4);ctx.strokeStyle='rgba(150,240,255,.9)';ctx.lineWidth=1.5;ctx.strokeRect(-5,-5,10,10);ctx.fillStyle='rgba(150,240,255,.9)';ctx.fillRect(-2,-2,4,4);ctx.restore();
 try{ctx.letterSpacing='0px'}catch(e){}
 ctx.font='13px system-ui';ctx.fillStyle='#7fd6e4';ctx.fillText('Sobrevive a las oleadas',cx,cy+74);
 ctx.restore();
 const free=!playOpen&&!recOpen&&!achOpen&&!setOpen&&!shopOpen&&!besOpen;
 MN_R.forEach((b,i)=>{if(free&&inR(b))mnSel=i;hudBtn(b,mnLabel(MN_ITEMS[i]),i===mnSel,i===0?24:20)});
 {const si=MN_ITEMS.indexOf('shop'),b=MN_R[si];ctx.save();coinIcon(b.x+206,b.y+b.h/2,8,Math.max(0.25,Math.abs(Math.cos(performance.now()/1000*2.2))));ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='bold 15px system-ui';ctx.fillStyle='#ffd54a';ctx.fillText(coinTxt(),b.x+222,b.y+b.h/2+1);ctx.restore()}
 drawTrophyRoad(t);
 if(!IS_TOUCH){ctx.fillStyle='#5fb7c6';ctx.font='12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('↑↓ navegar  ·  Enter elegir  ·  R récords  ·  L logros  ·  E bestiario  ·  B tienda  ·  O ajustes  ·  F pantalla completa',W/2,H-18)}
}
function plIcon(i,cx,cy,col){
 ctx.save();ctx.translate(cx,cy);ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=2.5;ctx.lineCap='round';ctx.shadowColor=col;ctx.shadowBlur=14;
 const t=performance.now()/1000;
 if(i<2){ctx.beginPath();ctx.arc(0,0,24,0,7);ctx.stroke();ctx.beginPath();ctx.arc(0,0,13,0,7);ctx.globalAlpha=.35;ctx.fill();ctx.globalAlpha=1;
  for(let k=0;k<8;k++){const a=k*0.785+t*0.6;ctx.beginPath();ctx.moveTo(Math.cos(a)*28,Math.sin(a)*28);ctx.lineTo(Math.cos(a)*33,Math.sin(a)*33);ctx.stroke()}
  if(i===1){ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.beginPath();ctx.moveTo(-8,0);ctx.lineTo(8,0);ctx.moveTo(0,-8);ctx.lineTo(0,8);ctx.stroke()}}
 else if(i===2){ctx.beginPath();ctx.arc(0,0,8,0,7);ctx.fill();ctx.beginPath();ctx.arc(0,0,18,0,7);ctx.stroke();ctx.setLineDash([6,6]);ctx.lineDashOffset=-t*10;ctx.beginPath();ctx.arc(0,0,30,0,7);ctx.stroke()}
 else if(i===4){ctx.beginPath();ctx.arc(-11,3,15,0,7);ctx.stroke();ctx.beginPath();ctx.arc(-11,3,6,0,7);ctx.globalAlpha=.35;ctx.fill();ctx.globalAlpha=1;ctx.beginPath();ctx.arc(15,-8,10,0,7);ctx.stroke();for(let k=0;k<6;k++){const a=k*1.047+t;ctx.beginPath();ctx.moveTo(15+Math.cos(a)*13,-8+Math.sin(a)*13);ctx.lineTo(15+Math.cos(a)*17,-8+Math.sin(a)*17);ctx.stroke()}}
 else{ctx.beginPath();ctx.arc(0,0,18,0,7);ctx.stroke();ctx.beginPath();ctx.moveTo(-32,0);ctx.lineTo(-10,0);ctx.moveTo(10,0);ctx.lineTo(32,0);ctx.moveTo(0,-32);ctx.lineTo(0,-10);ctx.moveTo(0,10);ctx.lineTo(0,32);ctx.stroke()}
 ctx.restore();
}
function drawPlay(){
 ctx.save();ctx.fillStyle='rgba(2,10,16,.985)';ctx.fillRect(0,0,W,H);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 30px system-ui';try{ctx.letterSpacing='5px'}catch(e){}
 ctx.shadowColor='rgba(80,230,255,.8)';ctx.shadowBlur=14;ctx.fillText('ELIGE UN MODO',W/2+2,64);ctx.shadowBlur=0;try{ctx.letterSpacing='0px'}catch(e){}
 const lg=ctx.createLinearGradient(W/2-200,0,W/2+200,0);lg.addColorStop(0,'rgba(120,235,255,0)');lg.addColorStop(0.5,'rgba(120,235,255,.8)');lg.addColorStop(1,'rgba(120,235,255,0)');ctx.fillStyle=lg;ctx.fillRect(W/2-200,88,400,1.5);
 ctx.fillStyle='#7fd6e4';ctx.font='14px system-ui';ctx.fillText('Después elegirás a tu héroe y el mapa donde jugar',W/2,112);
 PL_CARDS.forEach((c,i)=>{
  const b=PL_R[i];if(inR(b))playSel=i;const on=i===playSel,y=b.y+(on?-6:0);
  ctx.save();if(on){ctx.shadowColor=shade(c.col,0,.6);ctx.shadowBlur=26}
  hudPath(b.x,y,b.w,b.h,18);let g=ctx.createLinearGradient(0,y,0,y+b.h);g.addColorStop(0,shade(c.col,0,on?.3:.14));g.addColorStop(1,shade(c.col,-0.5,on?.12:.05));ctx.fillStyle=g;ctx.fill();ctx.shadowBlur=0;
  ctx.strokeStyle=shade(c.col,0.2,on?.95:.5);ctx.lineWidth=on?2:1.3;ctx.stroke();ctx.restore();
  plIcon(i,b.x+b.w/2,y+62,c.col);
  ctx.textAlign='center';ctx.textBaseline='middle';let fs=19;ctx.font='bold '+fs+'px system-ui';while(fs>11&&ctx.measureText(c.name).width>b.w-22){fs--;ctx.font='bold '+fs+'px system-ui'}
  ctx.fillStyle='#fff';ctx.fillText(c.name,b.x+b.w/2,y+128);
  ctx.fillStyle=shade(c.col,0.2,.7);ctx.fillRect(b.x+b.w/2-24,y+146,48,2);
  ctx.font='12px system-ui';ctx.fillStyle='#b4d4dc';const L=wrapLines(c.desc,b.w-30);L.forEach((l,k)=>ctx.fillText(l,b.x+b.w/2,y+172+k*17));
  ctx.font='bold 12px system-ui';ctx.fillStyle=on?shade(c.col,0.4):'#5d7f88';ctx.fillText(on?'ELEGIR  ›':'['+(i+1)+']',b.x+b.w/2,y+b.h-24);
 });
 hudBtn(PL_BACK,'‹ VOLVER',inR(PL_BACK),16);
 ctx.restore();
}
// ---- Seleccion de mapa: se abre al confirmar modo + heroe (la zona de pruebas usa su propia arena y la salta) ----
let mapOpen=false,mapSel=0,mapAt=0,mapMx=-1,mapMy=-1;
const MAP_INFO={
 survival:{col:'#3fd0c9',desc:'Isla costera con bahía: avenidas, plazas, edificios, muelle, mercado y playa.'},
 forest:{col:'#6fd45a',desc:'Bosque espeso con pasto alto, claros, cornisas y carteles.'},
 town:{col:'#ffb454',desc:'Ciudad con calles, plazas, un parque con parterres, mercado y estanques.'},
 castle:{col:'#e2b95c',desc:'Reino medieval: castillo con foso, aldea, río, molino, ruinas y campamento.'}};
const MAP_R=MAP_CHOICES.map((_,i)=>({x:W/2-(MAP_CHOICES.length*184-12)/2+i*184,y:134,w:172,h:318})),MAP_BACK={x:W/2-80,y:496,w:160,h:40};
function goNext(){ // boton JUGAR / Enter de la seleccion de heroe
 if(mode==='test'){startGame();return}
 mapOpen=true;mapSel=Math.max(0,MAP_CHOICES.indexOf(selectedMap));mapAt=performance.now();mapMx=mouse.x;mapMy=mouse.y;
}
function mapPick(i){selectedMap=MAP_CHOICES[i];mapOpen=false;startGame()}
function drawMapSel(){
 const now=performance.now(),el=(now-mapAt)/1000,t=now/1000,hc=CHARS[selected];
 const mv=mouse.x!==mapMx||mouse.y!==mapMy; // el cursor solo manda si se mueve (asi las flechas del teclado no se pisan)
 MAP_R.forEach((b,i)=>{if(mv&&inR(b))mapSel=i});mapMx=mouse.x;mapMy=mouse.y;
 ctx.save();ctx.fillStyle='rgb(2,10,16)';ctx.fillRect(0,0,W,H);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 30px system-ui';try{ctx.letterSpacing='5px'}catch(e){}
 ctx.shadowColor='rgba(80,230,255,.8)';ctx.shadowBlur=14;ctx.fillText('ELIGE UN MAPA',W/2+2,64);ctx.shadowBlur=0;try{ctx.letterSpacing='0px'}catch(e){}
 const lg=ctx.createLinearGradient(W/2-200,0,W/2+200,0);lg.addColorStop(0,'rgba(120,235,255,0)');lg.addColorStop(0.5,'rgba(120,235,255,.8)');lg.addColorStop(1,'rgba(120,235,255,0)');ctx.fillStyle=lg;ctx.fillRect(W/2-200,88,400,1.5);
 { // modo · heroe
  const a=modeLabel()+'   ·   Héroe: ',b=hc.name.toUpperCase();
  ctx.font='14px system-ui';const wa=ctx.measureText(a).width;ctx.font='bold 14px system-ui';const wb=ctx.measureText(b).width,x0=W/2-(wa+wb)/2;
  ctx.textAlign='left';ctx.font='14px system-ui';ctx.fillStyle='#7fd6e4';ctx.fillText(a,x0,112);
  ctx.font='bold 14px system-ui';ctx.fillStyle=shade(hc.color,0.35);ctx.fillText(b,x0+wa,112);ctx.textAlign='center';
 }
 MAP_R.forEach((b,i)=>{
  const id=MAP_CHOICES[i],inf=MAP_INFO[id],on=i===mapSel,al=ap((el-i*0.06)/0.25),y=b.y+(on?-6:0)+(1-easeOut(al))*26;
  ctx.save();ctx.globalAlpha=al;
  if(on){ctx.shadowColor=shade(inf.col,0,.6);ctx.shadowBlur=26}
  hudPath(b.x,y,b.w,b.h,18);let g=ctx.createLinearGradient(0,y,0,y+b.h);g.addColorStop(0,shade(inf.col,0,on?.3:.14));g.addColorStop(1,shade(inf.col,-0.5,on?.12:.05));ctx.fillStyle=g;ctx.fill();ctx.shadowBlur=0;
  ctx.strokeStyle=shade(inf.col,0.2,on?.95:.5);ctx.lineWidth=on?2:1.3;ctx.stroke();
  // vista previa: el minimapa real del mapa (128x96), con un aro en el centro, donde empieza la partida
  const px=b.x+12,py=y+14,pw=b.w-24,ph=pw*0.75,mm=MAPS[id]&&MAPS[id].mm;
  ctx.save();ctx.beginPath();ctx.roundRect(px,py,pw,ph,8);ctx.clip();
  if(mm)ctx.drawImage(mm,px,py,pw,ph);else{ctx.fillStyle='#10202a';ctx.fillRect(px,py,pw,ph)}
  ctx.restore();
  ctx.strokeStyle=shade(inf.col,0.5,.9);ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(px+pw/2,py+ph/2,4+(on?1.5*Math.sin(t*4):0),0,7);ctx.stroke();
  ctx.strokeStyle=shade(inf.col,0.2,on?.9:.45);ctx.lineWidth=1.4;ctx.beginPath();ctx.roundRect(px,py,pw,ph,8);ctx.stroke();
  // nombre + descripcion
  ctx.textAlign='center';ctx.textBaseline='middle';const nm=mapLabel(id);let fs=19;ctx.font='bold '+fs+'px system-ui';while(fs>11&&ctx.measureText(nm).width>b.w-22){fs--;ctx.font='bold '+fs+'px system-ui'}
  ctx.fillStyle='#fff';ctx.fillText(nm,b.x+b.w/2,y+176);
  ctx.fillStyle=shade(inf.col,0.2,.7);ctx.fillRect(b.x+b.w/2-24,y+194,48,2);
  ctx.font='12px system-ui';ctx.fillStyle='#b4d4dc';wrapLines(inf.desc,b.w-30).forEach((l,k)=>ctx.fillText(l,b.x+b.w/2,y+218+k*16));
  ctx.font='bold 12px system-ui';ctx.fillStyle=on?shade(inf.col,0.4):'#5d7f88';ctx.fillText(on?'JUGAR  ›':'['+(i+1)+']',b.x+b.w/2,y+b.h-24);
  ctx.restore();
 });
 hudBtn(MAP_BACK,'‹ VOLVER',inR(MAP_BACK),16);
 if(!IS_TOUCH){ctx.fillStyle='#5fb7c6';ctx.font='12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('← → elegir  ·  1-'+MAP_CHOICES.length+' mapa directo  ·  Enter jugar  ·  Esc volver',W/2,H-18)}
 ctx.restore();
}
// ---- Records ----
const REC_TABS=['PODIO','TIEMPO','COMBO','PUNTOS'],REC_TB=REC_TABS.map((_,i)=>({x:W/2-248+i*126,y:84,w:118,h:32})),REC_P0={x:W/2-96,y:526,w:44,h:34},REC_P1={x:W/2+52,y:526,w:44,h:34},REC_BACK={x:W-180,y:526,w:140,h:34},REC_PER=8;
let recPod=true,recAt=0; // recPod: se ve la pestaña PODIO (por defecto al abrir); si no, la tabla ordenada por recSort (0..3)
const recPages=()=>Math.max(1,Math.ceil(KEYS.length/REC_PER));
const recTabCur=()=>recPod?0:recSort+1;
function recTabSet(p){if(p===0){if(!recPod)recAt=performance.now();recPod=true}else{recPod=false;recSort=p-1;recPage=0}}
function openRec(){recOpen=true;recPage=0;recPod=true;recAt=performance.now()}
function recVal(id){const r=recs[id]||{};return[r.time||0,r.combo||0,r.score||0,r.defWave||0]}
function recList(){return KEYS.map((id,i)=>({id,i,v:recVal(id)})).sort((a,b)=>b.v[recSort]-a.v[recSort]||a.i-b.i)}
function podiumList(){ // heroes con progreso, de mayor a menor nivel (a igual nivel, mas XP total; luego orden del roster)
 return KEYS.map((id,i)=>({id,i,xp:lvData[id]||0,L:lvOf(id)})).filter(o=>o.xp>0).sort((a,b)=>b.L.lv-a.L.lv||b.xp-a.xp||a.i-b.i);
}
function drawPodium(){
 const now=performance.now(),t=now/1000,el=(now-recAt)/1000,list=podiumList(),FL=508,PW=190,MED=['#ffd23a','#d7dde6','#d99a5b'],
  SL=[{r:2,cx:W/2-206,ph:128,R:40,d:0.16},{r:1,cx:W/2,ph:176,R:50,d:0.32},{r:3,cx:W/2+206,ph:96,R:40,d:0}]; // izquierda: 2º · centro: 1º · derecha: 3º
 let g=ctx.createRadialGradient(W/2,290,10,W/2,290,280);g.addColorStop(0,'rgba(255,210,70,.15)');g.addColorStop(1,'rgba(255,210,70,0)');ctx.fillStyle=g;ctx.fillRect(0,126,W,400);
 g=ctx.createLinearGradient(40,0,W-40,0);g.addColorStop(0,'rgba(120,235,255,0)');g.addColorStop(0.5,'rgba(120,235,255,.75)');g.addColorStop(1,'rgba(120,235,255,0)');ctx.fillStyle=g;ctx.fillRect(40,FL,W-80,1.5);
 if(!list.length){ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#d8f6fb';ctx.font='bold 18px system-ui';ctx.fillText('Todavía no tienes héroes con nivel',W/2,150);ctx.fillStyle='#7fd6e4';ctx.font='13px system-ui';ctx.fillText('Juega Supervivencia para ganar XP y subir de nivel a tus héroes.',W/2,174)}
 for(const s of SL){
  const o=list[s.r-1],col=o?CHARS[o.id].color:'#5d7f88',mc=MED[s.r-1],k=easeOut(ap((el-s.d)/0.55)),ph=s.ph*k,px=s.cx-PW/2,py=FL-ph;
  if(ph<3)continue;
  // pedestal
  const cc=Math.min(12,ph*0.4);
  ctx.save();
  ctx.beginPath();ctx.moveTo(px+cc,py);ctx.lineTo(px+PW-cc,py);ctx.lineTo(px+PW,py+cc);ctx.lineTo(px+PW,FL);ctx.lineTo(px,FL);ctx.lineTo(px,py+cc);ctx.closePath();
  g=ctx.createLinearGradient(0,py,0,FL);g.addColorStop(0,shade(mc,0,o?.34:.12));g.addColorStop(1,shade(mc,-0.6,o?.06:.02));
  if(o){ctx.shadowColor=shade(mc,0,.35);ctx.shadowBlur=18}
  ctx.fillStyle=g;ctx.fill();ctx.shadowBlur=0;
  ctx.strokeStyle=shade(mc,0,o?.9:.3);ctx.lineWidth=o?1.8:1.2;ctx.stroke();
  ctx.fillStyle=shade(mc,0.45,o?.95:.3);ctx.fillRect(px+cc,py,PW-2*cc,2.5);
  // cara del pedestal: puesto, nombre y progreso
  ctx.globalAlpha=ap((k-0.55)/0.45);ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle=shade(mc,0,o?1:.35);ctx.font='bold 32px system-ui';ctx.fillText(String(s.r),s.cx,py+26);
  const nm=o?CHARS[o.id].name.toUpperCase():'SIN HÉROE';let fs=17;ctx.font='bold '+fs+'px system-ui';while(fs>10&&ctx.measureText(nm).width>PW-20){fs--;ctx.font='bold '+fs+'px system-ui'}
  ctx.fillStyle=o?'#fff':'#4d6a73';ctx.fillText(nm,s.cx,py+55);
  ctx.font='11px system-ui';ctx.fillStyle=o?'#7fd6e4':'#3d5a63';ctx.fillText(o?(o.L.max?'NIVEL MÁXIMO':o.L.cur+' / '+o.L.need+' XP'):'—',s.cx,py+77);
  ctx.restore();
  // heroe sobre el pedestal: orbe con su nivel
  const oa=ap((k-0.35)/0.5);if(oa<=0)continue;
  const R=s.R,oy=py-R-12+Math.sin(t*1.6+s.r)*3-(1-oa)*30;
  ctx.save();ctx.globalAlpha=oa;ctx.textAlign='center';ctx.textBaseline='middle';
  if(o){
   g=ctx.createRadialGradient(s.cx,oy,R*0.6,s.cx,oy,R*2.1);g.addColorStop(0,shade(col,0,.32));g.addColorStop(1,shade(col,0,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(s.cx,oy,R*2.1,0,7);ctx.fill();
   g=ctx.createRadialGradient(s.cx-R*0.34,oy-R*0.38,R*0.1,s.cx,oy,R);g.addColorStop(0,shade(col,0.6));g.addColorStop(0.55,col);g.addColorStop(1,shade(col,-0.5));
   ctx.save();ctx.shadowColor=shade(col,0,.7);ctx.shadowBlur=28;ctx.fillStyle=g;ctx.beginPath();ctx.arc(s.cx,oy,R,0,7);ctx.fill();ctx.restore();
   ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(s.cx,oy,R,0,7);ctx.stroke();
   ctx.shadowColor='rgba(0,0,0,.5)';ctx.shadowBlur=6;
   ctx.fillStyle='rgba(255,255,255,.9)';ctx.font='bold '+Math.round(R*0.22)+'px system-ui';ctx.fillText('NIV',s.cx,oy-R*0.5);
   ctx.fillStyle='#fff';ctx.font='bold '+Math.round(R*0.82)+'px system-ui';ctx.fillText(String(o.L.lv),s.cx,oy+R*0.17);ctx.shadowBlur=0;
   if(s.r===1){ // corona y destellos para el 1º
    ctx.save();ctx.translate(s.cx,oy-R-15);
    ctx.beginPath();ctx.moveTo(-21,11);ctx.lineTo(-25,-10);ctx.lineTo(-11,0);ctx.lineTo(0,-15);ctx.lineTo(11,0);ctx.lineTo(25,-10);ctx.lineTo(21,11);ctx.closePath();
    const cg=ctx.createLinearGradient(0,-15,0,11);cg.addColorStop(0,'#fff1a8');cg.addColorStop(1,'#e0a516');
    ctx.shadowColor='rgba(255,210,70,.8)';ctx.shadowBlur=14;ctx.fillStyle=cg;ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#9a6d0c';ctx.lineWidth=1.5;ctx.stroke();
    ctx.fillStyle='#fff6c8';for(const[x,y]of[[-25,-10],[0,-15],[25,-10]]){ctx.beginPath();ctx.arc(x,y,2.6,0,7);ctx.fill()}
    ctx.restore();
    for(let i=0;i<7;i++){const a=t*0.5+i*0.9,rr=R+30+Math.sin(t*1.7+i*2)*8,al=0.35+0.4*Math.sin(t*2.3+i*1.7);ctx.fillStyle='rgba(255,226,120,'+Math.max(0,al)+')';ctx.beginPath();ctx.arc(s.cx+Math.cos(a)*rr*1.2,oy+Math.sin(a)*rr*0.85,1.8,0,7);ctx.fill()}
   }
  }else{ // puesto vacio
   ctx.save();ctx.setLineDash([5,6]);ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(s.cx,oy,R*0.9,0,7);ctx.stroke();ctx.restore();
   ctx.fillStyle='#3d5a63';ctx.font='bold '+Math.round(R*0.9)+'px system-ui';ctx.fillText('?',s.cx,oy+2);
  }
  ctx.restore();
 }
}
function drawRec(){
 ctx.save();ctx.fillStyle='rgb(2,10,16)';ctx.fillRect(0,0,W,H);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 30px system-ui';try{ctx.letterSpacing='5px'}catch(e){}
 ctx.shadowColor='rgba(80,230,255,.8)';ctx.shadowBlur=14;ctx.fillText('RÉCORDS',W/2+2,38);ctx.shadowBlur=0;try{ctx.letterSpacing='0px'}catch(e){}
 ctx.fillStyle='#7fd6e4';ctx.font='13px system-ui';
 ctx.fillText(recPod?'Tus 3 héroes con más nivel  ·  '+podiumList().length+' de '+KEYS.length+' con progreso':'Mejores marcas por héroe  ·  Supervivencia (sin +)  ·  guardadas en este dispositivo',W/2,64);
 REC_TABS.forEach((l,i)=>{const b=REC_TB[i],on=recTabCur()===i;hudPath(b.x,b.y,b.w,b.h,8);ctx.fillStyle=on?'rgba(255,208,40,.2)':'rgba(40,215,235,.07)';ctx.fill();ctx.strokeStyle=on?'#ffd23a':'rgba(80,225,245,.4)';ctx.lineWidth=on?2:1;ctx.stroke();ctx.fillStyle=on?'#ffd23a':'#52e8f6';ctx.font='bold 13px system-ui';ctx.fillText(l,b.x+b.w/2,b.y+b.h/2+1)});
 if(recPod)drawPodium();
 else{
 const cols=[470,600,730,850];
 ctx.font='bold 11px system-ui';ctx.fillStyle='#5fb7c6';ctx.textAlign='left';ctx.fillText('HÉROE',120,142);ctx.textAlign='center';['TIEMPO','COMBO MÁX.','PUNTOS'].forEach((l,i)=>{ctx.fillStyle=recSort===i?'#ffd23a':'#5fb7c6';ctx.fillText(l,cols[i],142)});
 const all=recList(),pg=recPages();recPage=Math.min(recPage,pg-1);const V=all.slice(recPage*REC_PER,recPage*REC_PER+REC_PER);
 V.forEach((o,k)=>{
  const y=158+k*43,rank=recPage*REC_PER+k+1,has=o.v[recSort]>0,cc=CHARS[o.id],medal=has&&rank<=3?['#ffd23a','#d7dde6','#d99a5b'][rank-1]:null;
  hudPath(60,y,840,38,10);ctx.fillStyle=medal?'rgba(255,255,255,.07)':'rgba(255,255,255,.035)';ctx.fill();ctx.strokeStyle=medal||'rgba(80,225,245,.2)';ctx.lineWidth=medal?1.6:1;ctx.stroke();
  ctx.fillStyle=cc.color;ctx.fillRect(66,y+8,4,22);
  ctx.textAlign='center';ctx.fillStyle=medal||(has?'#9fc9d3':'#3d5a63');ctx.font='bold 16px system-ui';ctx.fillText(has?'#'+rank:'–',92,y+19);
  ctx.textAlign='left';ctx.fillStyle=has||o.v.some(x=>x>0)?'#fff':'#6b8791';ctx.font='bold 16px system-ui';ctx.fillText(cc.name.toUpperCase(),120,y+14);ctx.fillStyle='#5fb7c6';ctx.font='10px system-ui';ctx.fillText('NIV '+lvOf(o.id).lv,120,y+29);
  ctx.textAlign='center';ctx.font='bold 17px system-ui';
  const t=[o.v[0]?fmtTime(o.v[0]):'—',o.v[1]?'×'+o.v[1]:'—',o.v[2]?String(o.v[2]):'—'];
  t.forEach((s,i)=>{ctx.fillStyle=s==='—'?'#3d5a63':recSort===i?'#ffd23a':'#d8f6fb';ctx.fillText(s,cols[i],y+20)});
 });
 if(pg>1){[['‹',REC_P0,recPage>0],['›',REC_P1,recPage<pg-1]].forEach(([l,b,ok])=>{hudPath(b.x,b.y,b.w,b.h,8);ctx.fillStyle=ok?'rgba(40,215,235,.12)':'rgba(255,255,255,.03)';ctx.fill();ctx.strokeStyle=ok?'rgba(80,225,245,.6)':'rgba(255,255,255,.1)';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle=ok?'#fff':'#3d5a63';ctx.font='bold 20px system-ui';ctx.fillText(l,b.x+b.w/2,b.y+b.h/2)});ctx.fillStyle='#9fc9d3';ctx.font='13px system-ui';ctx.fillText((recPage+1)+' / '+pg,W/2,REC_P0.y+REC_P0.h/2)}
 }
 hudBtn(REC_BACK,'‹ VOLVER',inR(REC_BACK),15);
 ctx.restore();
}
// ---- Retratos del roster: foto en la selección de héroe (en combate siguen siendo orbes). Para añadir otro héroe: una entrada en PORTRAIT_SRC con su id de CHARS ----
// thumb = recorte para la carta del roster, big = recorte para el arte grande; ambos [x,y,w,h] en fracciones de la imagen
const PORTRAIT_SRC={
 pulse:{src:'assets/img_06.jpg',thumb:[0.2,0.02,0.6,0.45],big:[0.02,0,0.96,0.84]}, // Emilia
 blast:{src:'assets/img_07.jpg',thumb:[0.22,0.31,0.6,0.302],big:[0,0.14,1,0.69]}, // Vendetta
 itadori:{src:'assets/img_08.jpg',thumb:[0.11,0.17,0.6,0.337],big:[0,0.08,1,0.77]}, // Itadori
 cab:{src:'assets/img_09.jpg',thumb:[0.05,0.2,0.9,0.466],big:[0,0.2,1,0.708]}, // Caballerito
 killua:{src:'assets/img_10.jpg',thumb:[0.16,0.12,0.7,0.5],big:[0,0,1,0.98]}, // Killua
 jotaro:{src:'assets/img_11.jpg',thumb:[0.07,0.43,0.6,0.254],big:[0,0.1,1,0.58]}, // Jotaro
 osario:{src:'assets/img_12.jpg',thumb:[0.1,0.1,0.8,0.485],big:[0,0.08,1,0.83]}, // Osario
 orion:{src:'assets/img_13.jpg',thumb:[0.2,0,0.55,0.328],big:[0,0,1,0.77]}, // Orion
 ram:{src:'assets/img_14.jpg',thumb:[0.16,0,0.5,0.38],big:[0,0,0.95,1]}, // Ram
 ramattra:{src:'assets/img_15.jpg',thumb:[0.21,0.13,0.334,0.5],big:[0.25,0,0.5,1]}, // Ramattra
 maz:{src:'assets/img_16.jpg',thumb:[0.17,0.22,0.7,0.414],big:[0,0.04,1,0.81]}, // Megaknight
 storm:{src:'assets/img_17.jpg',thumb:[0.1,0.14,0.8,0.477],big:[0,0,1,0.81]}, // Mago eléctrico
 maki:{src:'assets/retrato_maki.jpg',thumb:[0.335,0.21,0.5,0.282],big:[0,0.08,1,0.78]}, // Maki
 undyne:{src:'assets/retrato_undyne.jpg',thumb:[0.237,0.068,0.5,0.282],big:[0,0.02,1,0.78]}, // Undyne
 sukuna:{src:'assets/retrato_sukuna.jpg',thumb:[0.226,0.185,0.54,0.305],big:[0,0.07,1,0.78]}, // Sukuna
 choso:{src:'assets/retrato_choso.jpg',thumb:[0.025,0.275,0.52,0.293],big:[0,0.1,1,0.78]}, // Choso
 reaper:{src:'assets/retrato_reaper.jpg',thumb:[0.05,0.13,0.5,0.282],big:[0,0.04,1,0.78]}, // Reaper
 barbablanca:{src:'assets/retrato_barbablanca.jpg',thumb:[0.09,0.15,0.5,0.282],big:[0,0.08,1,0.8]}, // Barbablanca
 sanji:{src:'assets/retrato_sanji.jpg',thumb:[0.21,0.035,0.5,0.282],big:[0,0,1,0.78]}, // Sanji
 prisma:{src:'assets/retrato_prisma.jpg',thumb:[0.19,0.11,0.55,0.309],big:[0,0.06,1,0.78]}, // Cíclope
 tahur:{src:'assets/retrato_tahur.jpg',thumb:[0.5,0.165,0.4,0.225],big:[0,0.02,1,0.78]}, // Gambito
 lin:{src:'assets/retrato_lin.jpg',thumb:[0.146,0.25,0.45,0.253],big:[0,0.15,1,0.78]} // Lin
};
const PORTRAITS={};
for(const id in PORTRAIT_SRC){const im=new Image(),P=PORTRAITS[id]={img:im,ok:false,thumb:PORTRAIT_SRC[id].thumb,big:PORTRAIT_SRC[id].big};im.onload=()=>{P.ok=true};im.src=PORTRAIT_SRC[id].src}
function rsCover(P,crop,x,y,w,h,al=0.5){ // dibuja el recorte cubriendo el rectángulo sin deformarlo (el que llama recorta con clip)
 const im=P.img,iw=im.naturalWidth,ih=im.naturalHeight,sx=iw*crop[0],sy=ih*crop[1],sw=iw*crop[2],sh=ih*crop[3],k=Math.max(w/sw,h/sh),dw=sw*k,dh=sh*k;
 ctx.drawImage(im,sx,sy,sw,sh,x+(w-dw)/2,y+(h-dh)*al,dw,dh)}
function rsSlant(x,y,w,h,sk){ctx.beginPath();ctx.moveTo(x+sk,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w-sk,y+h);ctx.lineTo(x,y+h);ctx.closePath()} // paralelogramo
function rsStar(x,y,s,a,rgb){ // destello de 4 puntas
 if(a<=0.02)return;ctx.fillStyle='rgba('+rgb+','+Math.min(1,a)+')';ctx.beginPath();ctx.moveTo(x,y-s);ctx.quadraticCurveTo(x,y,x+s*0.34,y);ctx.quadraticCurveTo(x,y,x,y+s);ctx.quadraticCurveTo(x,y,x-s*0.34,y);ctx.quadraticCurveTo(x,y,x,y-s);ctx.fill()}
const RS_SPK=[[130,70,9,0],[450,60,12,1.3],[462,250,8,2.1],[112,330,10,3.2],[400,380,7,4.1],[300,34,7,5.2],[250,392,6,2.7],[440,150,7,3.7]];
function rsBg(col,t){
 let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1b0e3d');g.addColorStop(0.65,'#120a2c');g.addColorStop(1,'#09051a');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 g=ctx.createRadialGradient(292,200,20,292,200,420);g.addColorStop(0,shade(col,0,0.34));g.addColorStop(1,shade(col,0,0));ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 g=ctx.createRadialGradient(W,0,10,W,0,380);g.addColorStop(0,'rgba(120,70,255,.22)');g.addColorStop(1,'rgba(120,70,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.save();ctx.fillStyle='rgba(255,255,255,0.035)'; // bandas diagonales
 for(let i=0;i<6;i++){const x=((i*190+t*14)%1100)-150;ctx.beginPath();ctx.moveTo(x+90,0);ctx.lineTo(x+150,0);ctx.lineTo(x+30,H);ctx.lineTo(x-30,H);ctx.closePath();ctx.fill()}
 ctx.fillStyle=shade(col,0.4,0.10);for(let yy=96;yy<380;yy+=13)for(let xx=86;xx<250;xx+=13){const d=(xx-86)/164*0.8+(yy-96)/284*0.4;if(d<1)ctx.fillRect(xx,yy,2.2,2.2)} // trama de puntos
 ctx.restore();
 ctx.save();ctx.lineCap='round';ctx.shadowColor=shade(col,0.2,0.9);ctx.shadowBlur=14; // remolinos de luz
 for(let i=0;i<2;i++){const r=i?1:-1;ctx.strokeStyle=shade(col,0.45,0.55-i*0.2);ctx.lineWidth=i?2:3;ctx.beginPath();ctx.ellipse(292,208,i?225:270,i?150:182,r*0.5+t*0.05*r,0.4+i,4.2+i);ctx.stroke()}
 ctx.restore();
}
function rsSparkles(col,t){
 for(const[x,y,s,p]of RS_SPK){if(!s)continue;const a=0.5+0.5*Math.sin(t*2.1+p);rsStar(x,y+Math.sin(t*0.8+p)*4,s*(0.7+0.5*a),a,i2rgb(col))}
 for(let i=0;i<14;i++){const x=112+((i*97+t*9*(1+i%3))%350),y=380-((i*53+t*16)%360),a=0.3+0.4*Math.sin(t*2+i*1.7);ctx.fillStyle='rgba(255,214,140,'+Math.max(0,a)+')';ctx.beginPath();ctx.arc(x,y,1.4+(i%3)*0.4,0,7);ctx.fill()}
}
const i2rgb=c=>hexRGB(c).map(v=>Math.round(v+(255-v)*0.6)).join(',');
function rsLock(cx,cy,s,col){ctx.save();ctx.strokeStyle=col;ctx.lineWidth=s*0.16;ctx.beginPath();ctx.arc(cx,cy-s*0.12,s*0.3,Math.PI,0);ctx.stroke();ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(cx-s*0.42,cy-s*0.12,s*0.84,s*0.62,3);ctx.fill();ctx.fillStyle='rgba(0,0,0,.55)';ctx.beginPath();ctx.arc(cx,cy+s*0.14,s*0.08,0,7);ctx.fill();ctx.restore()}
function rsMiniOrb(cx,cy,r,col,hp){
 let g=ctx.createRadialGradient(cx,cy,r*0.4,cx,cy,r*2.1);g.addColorStop(0,shade(col,0,0.4));g.addColorStop(1,shade(col,0,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r*2.1,0,7);ctx.fill();
 g=ctx.createRadialGradient(cx-r*0.33,cy-r*0.38,r*0.1,cx,cy,r);g.addColorStop(0,shade(col,0.6));g.addColorStop(0.55,col);g.addColorStop(1,shade(col,-0.5));
 ctx.save();ctx.shadowColor=shade(col,0,0.7);ctx.shadowBlur=14;ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();ctx.restore();ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1.5;ctx.stroke();
 ctx.fillStyle='#fff';ctx.font='bold '+Math.round(r*0.7)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(hp,cx,cy+1)}
// ---- Seleccion de personaje (estilo roster: arte grande, nombre vertical, ficha a la derecha y cartas abajo) ----
function drawSelect(){
 const k=selected,c=CHARS[k],col=c.color,t=performance.now()/1000,P=PORTRAITS[k],hasP=!!(P&&P.ok);
 if(prevSel!==k){prevSel=k;selT=0}
 rsBg(col,t);
 const nm=c.name.toUpperCase();
 // título + nombre vertical gigante
 ctx.textBaseline='middle';ctx.textAlign='left';try{ctx.letterSpacing='1px'}catch(e){}
 ctx.save();ctx.font='italic 900 12px system-ui';ctx.shadowColor=shade(col,0.2,0.9);ctx.shadowBlur=12;ctx.fillStyle='#fff';ctx.fillText('PERSONAJES',20,24);ctx.restore();try{ctx.letterSpacing='0px'}catch(e){}
 ctx.save();ctx.translate(48,404);ctx.rotate(-Math.PI/2);ctx.textAlign='left';ctx.textBaseline='middle';
 let fs=78;ctx.font='italic 900 '+fs+'px system-ui';while(fs>24&&ctx.measureText(nm).width>348){fs--;ctx.font='italic 900 '+fs+'px system-ui'}
 ctx.lineJoin='round';ctx.lineWidth=9;ctx.strokeStyle=shade(col,-0.55,0.75);ctx.strokeText(nm,0,0);
 ctx.shadowColor=shade(col,0.2,0.85);ctx.shadowBlur=22;ctx.fillStyle='#fff';ctx.fillText(nm,0,0);ctx.restore();
 // arte grande en paralelogramo
 const AX=100,AY=14,AW=384,AH=396,SK=34;
 ctx.save();rsSlant(AX,AY,AW,AH,SK);ctx.shadowColor=shade(col,0,0.8);ctx.shadowBlur=34;ctx.fillStyle='#0b0620';ctx.fill();ctx.restore();
 ctx.save();rsSlant(AX,AY,AW,AH,SK);ctx.clip();
 if(hasP){rsCover(P,P.big,AX,AY,AW,AH,0.2)}
 else{
  let g=ctx.createLinearGradient(0,AY,0,AY+AH);g.addColorStop(0,shade(col,-0.65,1));g.addColorStop(1,shade(col,-0.85,1));ctx.fillStyle=g;ctx.fillRect(AX,AY,AW,AH);
  const ox=AX+AW/2,oy=AY+AH/2-14+Math.sin(t*1.6)*5;
  g=ctx.createRadialGradient(ox,oy,50,ox,oy,230);g.addColorStop(0,shade(col,0,0.42));g.addColorStop(1,shade(col,0,0));ctx.fillStyle=g;ctx.fillRect(AX,AY,AW,AH);
  ctx.save();ctx.strokeStyle=shade(col,0.3,0.5);ctx.lineWidth=1.8;ctx.setLineDash([7,9]);ctx.lineDashOffset=-t*16;ctx.beginPath();ctx.arc(ox,oy,150,0,7);ctx.stroke();ctx.restore();
  if(k==='steve')steveSphere(ox,oy,116,t,true);else{g=ctx.createRadialGradient(ox-38,oy-44,10,ox,oy,116);g.addColorStop(0,shade(col,0.6));g.addColorStop(0.55,col);g.addColorStop(1,shade(col,-0.5));
  ctx.save();ctx.shadowColor=shade(col,0,0.7);ctx.shadowBlur=48;ctx.fillStyle=g;ctx.beginPath();ctx.arc(ox,oy,116,0,7);ctx.fill();ctx.restore();
  ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=2.5;ctx.stroke()}
  ctx.fillStyle='#fff';ctx.font='900 72px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(charHp(k),ox,oy+3);
 }
 let vg=ctx.createLinearGradient(0,AY+AH-120,0,AY+AH);vg.addColorStop(0,'rgba(6,3,18,0)');vg.addColorStop(0.55,'rgba(6,3,18,.72)');vg.addColorStop(1,'rgba(6,3,18,.94)');ctx.fillStyle=vg;ctx.fillRect(AX,AY,AW,AH);
 const rc=recs[k],L=lvOf(k),bx0=AX+14,bx1=AX+AW-SK-14;
 ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='italic 800 14px system-ui';ctx.fillText('NIV '+L.lv+(L.max?' · MÁX':''),bx0,AY+AH-40);
 ctx.fillStyle='rgba(0,0,0,.5)';ctx.beginPath();ctx.roundRect(bx0+(L.max?96:58)-1,AY+AH-45,bx1-bx0-(L.max?96:58)-(L.max?0:96)+2,10,5);ctx.fill();
 bar(bx0+(L.max?96:58),AY+AH-44,bx1-bx0-(L.max?96:58)-(L.max?0:96),8,L.max?1:L.cur/L.need,'#ffd54a');
 if(!L.max){ctx.textAlign='right';ctx.fillStyle='#d9d2f2';ctx.font='11px system-ui';ctx.fillText(L.cur+' / '+L.need+' XP',bx1,AY+AH-40)}
 ctx.textAlign='center';ctx.font='bold 12px system-ui';ctx.fillStyle=rc?'#ffd54a':'#8c85ad';ctx.fillText(rc?'★ '+fmtTime(rc.time)+'  ·  x'+rc.combo+'  ·  '+rc.score+' pts':'Sin registros todavía',AX+(AW-SK)/2,AY+AH-17);
 {const tn=String(trOf(k)),bw=Math.max(62,38+ctx.measureText(tn).width+8),bx=AX+SK+10,by=AY+14; // trofeos de este héroe
  ctx.fillStyle='rgba(6,3,18,.72)';ctx.beginPath();ctx.roundRect(bx,by,bw,28,14);ctx.fill();ctx.strokeStyle='rgba(255,213,74,.55)';ctx.lineWidth=1.3;ctx.stroke();
  drawTrophyCup(bx+17,by+14,0.78);ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='bold 15px system-ui';ctx.fillStyle='#ffd54a';ctx.fillText(tn,bx+34,by+15)}
 ctx.restore();
 ctx.save();rsSlant(AX,AY,AW,AH,SK);ctx.strokeStyle=shade(col,0.4,0.85);ctx.lineWidth=2.5;ctx.shadowColor=shade(col,0.2,0.9);ctx.shadowBlur=14;ctx.stroke();ctx.restore();
 rsSparkles(col,t);
 // ficha a la derecha
 const RX=500,RW=446;
 rsSlant(RX,14,RW,26,12);let g=ctx.createLinearGradient(RX,0,RX+RW,0);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(0.5,shade(col,0.5,0.55));g.addColorStop(1,shade(col,0,0.14));ctx.fillStyle=g;ctx.fill();
 ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle='#1a1236';ctx.font='italic 800 14px system-ui';ctx.fillText('SELECCIONADO ✓',RX+20,28);
 ctx.fillStyle='rgba(255,255,255,.85)';ctx.font='bold 9px system-ui';ctx.fillText('MOV.',RX+RW-158,28);bar(RX+RW-128,25,54,6,c.speed/260,'#ffffff');
 ctx.textAlign='right';ctx.fillStyle='#fff';ctx.font='italic 800 13px system-ui';ctx.fillText(c.speed>235?'Rápido':c.speed<210?'Lento':'Normal',RX+RW-14,28);
 const tags=k==='maki'?['VIDA','ATAQUE PRINCIPAL','PASIVA','HABILIDAD SECUNDARIA','ULTIMATE']:['VIDA','ATAQUE PRINCIPAL','PASIVA','HABILIDADES','ULTIMATE'],rows=info(k);rows[0].t=charHp(k)+' HP';if(rows.length===6)tags.splice(3,1,'HABILIDAD 1','HABILIDAD 2');
 const R0=46,RB=410,WD=RW-50,FS=[[11.5,13],[11,12.5],[10.5,12],[10,11.5],[9.5,11]];let hs=null,lh=13,fz=11.5;
 for(const[f,l]of FS){ctx.font=f+'px system-ui';const hh=rows.map(r=>{const ln=wrapLines(r.d,WD);ctx.font='bold 14px system-ui';const tw=ctx.measureText(r.t).width,inl=tw+96<=WD;ctx.font=f+'px system-ui';return{ln,inl,h:31+(inl?0:11)+ln.length*l}});hs=hh;lh=l;fz=f;if(hh.reduce((q,o)=>q+o.h,0)+8<=RB-R0)break}
 const tot=hs.reduce((q,o)=>q+o.h,0),gap=Math.max(2,Math.min(12,(RB-R0-tot)/4));let y=R0;
 rows.forEach((r,i)=>{
  const o=hs[i],al=ap((selT-i*0.06)/0.25),off=(1-easeOut(al))*40;
  ctx.save();ctx.globalAlpha=al;ctx.translate(off,0);
  rsSlant(RX,y,RW,o.h,9);ctx.fillStyle=r.soon?'rgba(20,12,44,.5)':'rgba(30,16,70,.66)';ctx.fill();ctx.strokeStyle=r.soon?'rgba(255,255,255,.07)':shade(col,0.3,0.35);ctx.lineWidth=1;ctx.stroke();
  const ag=ctx.createLinearGradient(0,y,0,y+o.h);ag.addColorStop(0,r.soon?'#2a2e38':shade(col,0.4));ag.addColorStop(1,r.soon?'#1c1f27':shade(col,-0.2));
  ctx.fillStyle=ag;ctx.beginPath();ctx.moveTo(RX+15,y+6);ctx.lineTo(RX+19,y+6);ctx.lineTo(RX+15,y+o.h-6);ctx.lineTo(RX+11,y+o.h-6);ctx.closePath();ctx.fill();
  const dy=o.inl?0:11;ctx.textBaseline='middle';ctx.fillStyle='#9b8fd0';ctx.font='bold 9px system-ui';
  if(o.inl){ctx.textAlign='right';ctx.fillText(tags[i],RX+RW-14,y+13)}else{ctx.textAlign='left';ctx.fillText(tags[i],RX+30,y+10)}
  ctx.textAlign='left';ctx.fillStyle=r.soon?'#6d6a85':'#fff';ctx.font=(r.soon?'italic ':'bold ')+'14px system-ui';ctx.fillText(r.t,RX+30,y+13+dy);
  ctx.fillStyle=r.soon?'#6d6a85':'#bdb6dc';ctx.font=fz+'px system-ui';o.ln.forEach((ln,j)=>ctx.fillText(ln,RX+30,y+30+dy+j*lh));
  ctx.restore();y+=o.h+gap});
 ctx.globalAlpha=1;
 // roster inferior (cartas con retrato; sin foto = orbe)
 ctx.fillStyle='rgba(6,3,18,.55)';ctx.fillRect(0,412,W,H-412);
 const pgA=ap(pgT/0.25),pgOff=(1-easeOut(pgA))*34*pgDir,np=rosterPages();
 ctx.save();ctx.globalAlpha=pgA;ctx.translate(pgOff,0);
 for(let sl=0;sl<PAGE;sl++){
  const i=rosterPage*PAGE+sl,b=TAB(sl);
  if(i>=KEYS.length){ // casilla bloqueada: héroe por venir
   let lg=ctx.createLinearGradient(0,b.y,0,b.y+b.h);lg.addColorStop(0,'#3a3a46');lg.addColorStop(1,'#1c1b26');ctx.fillStyle=lg;ctx.fillRect(b.x,b.y,b.w,b.h);
   rsLock(b.x+b.w/2,b.y+b.h/2-12,34,'#b8b6c6');
   ctx.fillStyle='rgba(8,5,20,.6)';ctx.fillRect(b.x,b.y+b.h-30,b.w,30);ctx.fillStyle='#b8b6c6';ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('PRÓXIMAMENTE',b.x+b.w/2,b.y+b.h-15);
   ctx.strokeStyle='rgba(255,255,255,.14)';ctx.lineWidth=1;ctx.strokeRect(b.x+.5,b.y+.5,b.w-1,b.h-1);
   continue}
  const id=KEYS[i],sel=id===k,cc=CHARS[id],hov=inR(b),Pi=PORTRAITS[id],ph=!!(Pi&&Pi.ok),by=sel?b.y-6:b.y,Lv=lvOf(id);
  ctx.save();ctx.beginPath();ctx.rect(b.x,by,b.w,b.h);if(sel){ctx.shadowColor=shade(cc.color,0,0.85);ctx.shadowBlur=22;ctx.fillStyle='#0b0620';ctx.fill();ctx.shadowBlur=0}ctx.clip();
  let cg=ctx.createLinearGradient(0,by,0,by+b.h);cg.addColorStop(0,shade(cc.color,-0.5,1));cg.addColorStop(1,shade(cc.color,-0.85,1));ctx.fillStyle=cg;ctx.fillRect(b.x,by,b.w,b.h);
  if(ph)rsCover(Pi,Pi.thumb,b.x,by,b.w,b.h,0.1);else if(id==='steve'){steveSphere(b.x+b.w/2,by+37,24,performance.now()/1000,false);ctx.font='bold 15px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3;ctx.strokeStyle='rgba(8,40,70,.85)';ctx.strokeText(charHp(id),b.x+b.w/2,by+38);ctx.fillStyle='#fff';ctx.fillText(charHp(id),b.x+b.w/2,by+38)}else rsMiniOrb(b.x+b.w/2,by+37,27,cc.color,charHp(id));
  let sg=ctx.createLinearGradient(0,by+b.h-44,0,by+b.h);sg.addColorStop(0,'rgba(6,3,18,0)');sg.addColorStop(0.5,'rgba(6,3,18,.75)');sg.addColorStop(1,'rgba(6,3,18,.92)');ctx.fillStyle=sg;ctx.fillRect(b.x,by+b.h-44,b.w,44);
  const n2=cc.name.toUpperCase();let f2=14;ctx.font='italic 800 '+f2+'px system-ui';while(f2>9&&ctx.measureText(n2).width>b.w-14){f2--;ctx.font='italic 800 '+f2+'px system-ui'}
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=sel?'#fff':hov?'#e4e0f5':'#b9b3d6';ctx.fillText(n2,b.x+b.w/2,by+b.h-19);
  bar(b.x+9,by+b.h-9,b.w-18,3,Lv.max?1:Lv.cur/Lv.need,sel?'#ffd54a':cc.color);
  ctx.fillStyle='rgba(6,3,18,.72)';ctx.fillRect(b.x+5,by+5,34,15);ctx.fillStyle='#fff';ctx.font='bold 9px system-ui';ctx.fillText('NIV '+Lv.lv,b.x+22,by+12.5);
  if(sel){ctx.fillStyle='#fff';ctx.fillRect(b.x+b.w-21,by+5,16,16);ctx.strokeStyle='#1a1236';ctx.lineWidth=2.2;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(b.x+b.w-18,by+13);ctx.lineTo(b.x+b.w-15,by+17);ctx.lineTo(b.x+b.w-9,by+9);ctx.stroke()}
  else if(i<10){ctx.fillStyle='rgba(255,255,255,.55)';ctx.font='bold 10px system-ui';ctx.textAlign='right';ctx.fillText('['+((i+1)%10)+']',b.x+b.w-7,by+12.5)}
  if(!sel){ctx.fillStyle=hov?'rgba(255,255,255,.05)':'rgba(8,4,24,.22)';ctx.fillRect(b.x,by,b.w,b.h)}
  ctx.restore();
  ctx.strokeStyle=sel?shade(cc.color,0.5,1):hov?'rgba(255,255,255,.6)':'rgba(255,255,255,.16)';ctx.lineWidth=sel?3:1.2;ctx.strokeRect(b.x+(sel?0:.5),by+(sel?0:.5),b.w-(sel?0:1),b.h-(sel?0:1));
 }
 ctx.restore();
 for(const[ar,dir]of[[ARW_L,-1],[ARW_R,1]]){ // flechas de página
  const ok=dir<0?rosterPage>0:rosterPage<np-1,hov=ok&&inR(ar),cxA=ar.x+ar.w/2,cyA=ar.y+ar.h/2;
  ctx.beginPath();ctx.roundRect(ar.x,ar.y,ar.w,ar.h,10);
  if(hov){ctx.save();ctx.shadowColor=shade(col,0,0.5);ctx.shadowBlur=14;ctx.fillStyle=shade(col,0,0.3);ctx.fill();ctx.restore();ctx.strokeStyle=shade(col,0.25,0.9)}
  else{ctx.fillStyle='rgba(255,255,255,'+(ok?0.07:0.02)+')';ctx.fill();ctx.strokeStyle='rgba(255,255,255,'+(ok?0.2:0.06)+')'}
  ctx.lineWidth=1.5;ctx.stroke();
  const nudge=ok&&dir>0&&rosterPage===0?Math.sin(t*5)*2.5:0;
  ctx.strokeStyle=ok?(hov?'#fff':'#d4cfe9'):'#403a58';ctx.lineWidth=3;ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(cxA-dir*4+nudge,cyA-10);ctx.lineTo(cxA+dir*5+nudge,cyA);ctx.lineTo(cxA-dir*4+nudge,cyA+10);ctx.stroke();
  ctx.lineCap='butt';ctx.lineJoin='miter';
 }
 for(let pI=0;pI<np;pI++){ // puntos de página
  const dx=W/2+(pI-(np-1)/2)*14;ctx.fillStyle=pI===rosterPage?shade(col,0.3):'#4a4366';ctx.beginPath();ctx.arc(dx,531,pI===rosterPage?3:2.2,0,7);ctx.fill()}
 // barra inferior
 ctx.fillStyle='rgba(6,3,18,.8)';ctx.fillRect(0,538,W,H-538);ctx.fillStyle=shade(col,0.2,0.5);ctx.fillRect(0,538,W,1.5);
 pill(BTN_BACK,'VOLVER','#ffffff',false,15);
 pill(BTN_GO,mode==='test'?'ENTRAR':'ELEGIR MAPA  ›',col,true,17);
 pill(BTN_MODE,'MODO: '+modeLabel()+'  ⇄','#ffffff',false,13);
 ctx.fillStyle='#6e6890';ctx.font='11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('1-'+Math.min(9,KEYS.length)+' o ← → elegir · Q/E página · M modo · Enter '+(mode==='test'?'entrar':'elegir mapa')+' · Esc volver',W/2,H-8);
}


// ---- Zona de pruebas: spawn de enemigos y herramientas ----
function spawnTest(kind,x,y){
 if(kind==='mimic'){testMimicKit(x,y);return} // Botiquín trampa: coloca un botiquín falso
 const t=ENEMIES[kind];if(enemies.length>=40)return;
 let px=x,py=y,ok=freeSpot(px,py,t.r);
 for(let n=0;n<8&&!ok;n++){const a=n*0.785;px=x+Math.cos(a)*60;py=y+Math.sin(a)*60;ok=freeSpot(px,py,t.r)}
 if(!ok)return;
 const h=mkHealth(t.hp);if(t.immortal)h.immortal=true;
 const e=initEnemy({k:kind,t,x:px,y:py,r:t.r,color:t.color,health:h,atk:0,wander:0,wt:0,los:false,losT:0,sx:px,sy:py,sT:0.5,nudge:0,ndir:1,strafe:Math.random()<0.5?1:-1,dcd:0,dash:0,ddx:0,ddy:0});
 if(t.immortal){e.immortal=true;e.total=0;e.last=0;e.log=[];h.onDamage=d=>{e.total+=d;e.last=d;e.log.push([performance.now()/1000,d])}}
 enemies.push(e);
}
const spawnAtAim=k=>spawnTest(k,player.x+Math.cos(player.ang)*220,player.y+Math.sin(player.ang)*220);
const spawnAtCursor=k=>spawnTest(k,mouse.x+cam.x,mouse.y+cam.y);
function clearEnemies(){enemies.length=0;echoPend.length=0;mimicReset()}
function resetMeters(){for(const e of enemies)if(e.immortal){e.total=0;e.last=0;e.log=[]}}
function fillUlt(){if(player.ext)player.ext.ult.charge=CHARS[charId].ult.max;if(player.sj)player.sj.ult.charge=CHARS[charId].ult.max;if(player.su)player.su.ult.charge=CHARS[charId].ult.max;if(player.ch&&player.ul)player.ul.charge=CHARS[charId].ult.max;if(player.sv)player.sv.ult.charge=CHARS[charId].ult.max;if(player.ra)player.ra.ult.charge=CHARS[charId].ult.max;if(player.wr)player.wr.ult.charge=CHARS[charId].ult.max;if(player.mz)player.mz.ult.charge=CHARS[charId].ult.max;if(player.or)player.or.ult.charge=CHARS[charId].ult.max;if(player.rp)player.rp.ult.charge=CHARS[charId].ult.max;if(player.bb)player.bb.ult.charge=CHARS[charId].ult.max;if(player.un)player.un.ult.charge=CHARS[charId].ult.max;if(player.sw&&!CHARS[charId].noUlt)player.sw.ult.charge=CHARS[charId].melee.ult.max;if(player.ul)player.ul.charge=CHARS[charId].ult.max;if(player.fi)player.fi.ult.charge=CHARS[charId].ult.max;if(player.jo)player.jo.ult.charge=CHARS[charId].ult.max;if(player.st)player.st.ult.charge=CHARS[charId].ult.max;if(player.sk)player.sk.ult.charge=CHARS[charId].ult.max;if(player.ki)player.ki.ult.charge=CHARS[charId].ult.max;if(player.cb){player.cb.ult.charge=CHARS[charId].ult.max;player.cb.soul=100}}
function toggleGod(){god=!god;player.health.invulnerable=god}
function drawMeter(e){ // medidor de daño sobre el enemigo inmortal
 const now=performance.now()/1000;e.log=e.log.filter(x=>now-x[0]<3);let w=0;for(const x of e.log)w+=x[1];
 ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font='bold 12px system-ui';ctx.fillStyle='#fff';
 ctx.fillText('Último '+e.last+'  ·  DPS '+Math.round(w/3)+'  ·  Total '+e.total,e.x,e.y-e.r-10);
}
function updateDodger(e,dt,d,ux,uy){ // esquiva proyectiles y tajos; se mantiene a distancia
 const t=e.t;e.dcd-=dt;e.dash-=dt;
 if(e.dcd<=0&&e.dash<=0){
  for(const b of bullets){
   const wx=e.x-b.x,wy=e.y-b.y,dist=Math.hypot(wx,wy),vl=Math.hypot(b.vx,b.vy)||1;
   if(dist>220||dist<1||(wx*b.vx+wy*b.vy)/(vl*dist)<0.85)continue; // solo si viene hacia el
   const side=(b.vx*wy-b.vy*wx)>=0?1:-1;
   e.ddx=-b.vy/vl*side;e.ddy=b.vx/vl*side;e.dash=0.22;e.dcd=0.8;break;
  }
  const sw=player.sw;
  if(e.dash<=0&&sw&&(sw.state==='strike'||(sw.state==='ult'&&sw.ult.ph==='strike'))&&d<220){e.ddx=-ux;e.ddy=-uy;e.dash=0.25;e.dcd=0.8}
 }
 let vx,vy;
 if(e.dash>0){vx=e.ddx*t.speed*3;vy=e.ddy*t.speed*3}
 else if(d<200){vx=-ux*t.speed;vy=-uy*t.speed}
 else if(d>340){vx=ux*t.speed*0.8;vy=uy*t.speed*0.8}
 else{vx=-uy*e.strafe*t.speed*0.6;vy=ux*e.strafe*t.speed*0.6}
 e.x=clamp(e.x+vx*dt,e.r,WW-e.r);e.y=clamp(e.y+vy*dt,e.r,WH-e.r);pushOut(e);
}
// Zona de pruebas: botón de 3 líneas (arriba a la izquierda) que abre un menú para añadir enemigos; sin atajos de teclado
let tsOpen=false;
const TS_BTN={x:12,y:90,w:44,h:40},TS_MX=12,TS_MY=136,TS_CW=152,TS_RH=24,
 TS_EN=[['Grunt','grunt'],['Runner','runner'],['Tank','tank'],['Shooter','shooter'],['Agresivo','aggro'],['Esquivador','dodger'],['Inmortal','immortal'],['Estático','static'],['Boxeador','brawler'],['Bumerán','boomer'],['Clérigo','cleric'],['Explosivo','exploder'],['Mitosis','mitosis'],['Fantasma','phantom'],['Mortero','mortar'],['Eco','echo'],['Parásito de ulti','leech'],['Botiquín trampa','mimic'],['Jefe','boss'],['Púgil','pugil'],['Meteorólogo','meteo'],['Devorador','devo'],['Tejedora','spider'],['Matriarca','matri'],['Roadhog','road'],['Gemelo embiste','twinC'],['Gemelo rayo','twinR'],['Heraldo','herald'],['Empalador','impaler']],
 TS_AC=[['Limpiar enemigos',()=>clearEnemies()],['Cargar ulti',()=>fillUlt()],['Reiniciar medidor',()=>resetMeters()],['Invulnerable',()=>toggleGod()]],
 TS_ER=Math.ceil(TS_EN.length/2),TS_W=TS_CW*2+12,TS_AY=()=>TS_MY+30+TS_ER*TS_RH+10,
 tsMenuH=()=>TS_AY()-TS_MY+Math.ceil(TS_AC.length/2)*TS_RH+8,
 tsIn=(x,y,a,b,w,h)=>x>=a&&x<=a+w&&y>=b&&y<=b+h;
function panelHit(px,py){return tsIn(px,py,TS_BTN.x,TS_BTN.y,TS_BTN.w,TS_BTN.h)||(tsOpen&&tsIn(px,py,TS_MX,TS_MY,TS_W,tsMenuH()))}
function tsSpawn(k){spawnTest(k,player.x+200+Math.random()*90,player.y+(Math.random()-0.5)*170)} // aparece a la derecha del jugador
function panelClick(){
 const px=mouse.x,py=mouse.y;if(!panelHit(px,py))return false;
 if(tsIn(px,py,TS_BTN.x,TS_BTN.y,TS_BTN.w,TS_BTN.h)){tsOpen=!tsOpen;return true}
 const col=Math.floor((px-TS_MX-6)/TS_CW);
 if(col>=0&&col<2){
  const r=Math.floor((py-TS_MY-30)/TS_RH),idx=r*2+col;
  if(r>=0&&r<TS_ER&&idx<TS_EN.length)tsSpawn(TS_EN[idx][1]);
  const ra=Math.floor((py-TS_AY())/TS_RH),ia=ra*2+col;
  if(py>=TS_AY()&&ra>=0&&ia<TS_AC.length)TS_AC[ia][1]();
 }
 return true;
}
function drawPanel(){
 const hb=tsIn(mouse.x,mouse.y,TS_BTN.x,TS_BTN.y,TS_BTN.w,TS_BTN.h);
 ctx.fillStyle=tsOpen?'rgba(60,90,160,.85)':hb?'rgba(30,36,52,.9)':'rgba(10,12,18,.65)';ctx.beginPath();ctx.roundRect(TS_BTN.x,TS_BTN.y,TS_BTN.w,TS_BTN.h,10);ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=1.5;ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.9)';for(let i=0;i<3;i++)ctx.fillRect(TS_BTN.x+12,TS_BTN.y+11+i*8,20,3);
 if(!tsOpen)return;
 ctx.fillStyle='rgba(8,10,14,.82)';ctx.beginPath();ctx.roundRect(TS_MX,TS_MY,TS_W,tsMenuH(),10);ctx.fill();
 ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='bold 11px system-ui';ctx.fillStyle='#8b94a8';
 ctx.fillText('AÑADIR ENEMIGO',TS_MX+12,TS_MY+16);
 const cell=(i,y0,label,col,extra)=>{const x=TS_MX+6+(i%2)*TS_CW,y=y0+Math.floor(i/2)*TS_RH,hov=tsIn(mouse.x,mouse.y,x,y,TS_CW-4,TS_RH-2);
  ctx.fillStyle=hov?'rgba(255,255,255,.16)':'rgba(255,255,255,.06)';ctx.beginPath();ctx.roundRect(x,y,TS_CW-4,TS_RH-2,5);ctx.fill();
  if(col){ctx.fillStyle=col;ctx.beginPath();ctx.arc(x+13,y+(TS_RH-2)/2,5.5,0,7);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=1;ctx.stroke()}
  ctx.fillStyle='#e6ebf5';ctx.font='12px system-ui';ctx.textAlign='left';ctx.fillText(label+(extra||''),x+(col?26:10),y+(TS_RH-2)/2+1)};
 TS_EN.forEach((r,i)=>cell(i,TS_MY+30,r[0],ENEMIES[r[1]].color));
 ctx.fillStyle='rgba(255,255,255,.12)';ctx.fillRect(TS_MX+8,TS_AY()-6,TS_W-16,1);
 TS_AC.forEach((r,i)=>cell(i,TS_AY(),r[0],null,r[0]==='Invulnerable'?': '+(god?'SÍ':'NO'):''));
 ctx.textBaseline='alphabetic';
}

// ---- Efectos visuales extra (v5) ----
const halves=[];let skyF=0,zkT=0,bfT=0,breathV=1,crackT=0,crackAng=0,crackSd=1;
const decals=[],ghosts=[],motes=[],WT=[[0,0,0,0],[255,170,60,.08],[255,80,90,.11],[130,90,255,.12],[30,50,150,.16]],wtc=[0,0,0,0];
let chroma=0,negT=0,zoomV=1,kiSlowV=1;
const mraw={x:W/2,y:H/2};
function syncMouse(){ // el raton se convierte a coordenadas "virtuales" para que apuntar siga funcionando con el zoom de la zona de Killua
 const z=(scene==='play'&&!paused&&!over)?zoomV:1;mouse.x=W/2+(mraw.x-W/2)/z;mouse.y=H/2+(mraw.y-H/2)/z}
function fxTick(rdt){
 skyF=Math.max(0,skyF-rdt*3.2);zkT=Math.max(0,zkT-rdt);
 bfT=Math.max(0,bfT-rdt);
 crackT=Math.max(0,crackT-rdt);for(let i=halves.length-1;i>=0;i--){halves[i].t+=rdt;if(halves[i].t>=halves[i].max)halves.splice(i,1)}
 chroma=Math.max(0,chroma-rdt*3);
 for(let i=decals.length-1;i>=0;i--){decals[i].t+=rdt;if(decals[i].t>=decals[i].max)decals.splice(i,1)}
 const kz=!!(player.health.alive&&kiZone());
 zoomV+=((kz?0.9:1)-zoomV)*Math.min(1,rdt*(kz?4:3));if(!kz&&Math.abs(zoomV-1)<0.002)zoomV=1;
 const tg=kz?CHARS[charId].ult.slow:1;kiSlowV+=(tg-kiSlowV)*Math.min(1,rdt*(kz?10:7));if(!kz&&kiSlowV>0.995)kiSlowV=1;
 const T=WT[mode==='survival'?(wave-1)%WT.length:0];for(let i=0;i<4;i++)wtc[i]+=(T[i]-wtc[i])*Math.min(1,rdt*1.5);
}
function kiFxTick(rdt,ki){
 if(ki.snap>0)ki.snap-=rdt;
 if(ki.px===undefined){ki.px=player.x;ki.py=player.y}
 const mv=Math.hypot(player.x-ki.px,player.y-ki.py),spd=rdt>0?mv/rdt:0;ki.px=player.x;ki.py=player.y;ki.gt-=rdt;
 if(spd>170&&ki.gt<=0&&ghosts.length<48){const fast=spd>600;ki.gt=fast?0.014:0.04;ghosts.push({x:player.x,y:player.y,t:0,max:fast?0.3:0.34,a:Math.min(1,spd/700)*0.55+0.2})}
 for(let i=ghosts.length-1;i>=0;i--){ghosts[i].t+=rdt;if(ghosts[i].t>=ghosts[i].max)ghosts.splice(i,1)}
 if(ki.ult.ph==='zone'&&motes.length<120&&Math.random()<rdt*80)motes.push({x:cam.x-60+Math.random()*(W+120),y:cam.y-60+Math.random()*(H+120),vx:(Math.random()-0.5)*5,vy:(Math.random()-0.5)*5,t:0,max:1.4+Math.random()*1.8,s:1.5+Math.random()*2.5,sd:Math.random()*6.28}); // motas casi quietas: se nota el tiempo lento
 for(let i=motes.length-1;i>=0;i--){const m=motes[i];m.t+=rdt;m.x+=m.vx*rdt;m.y+=m.vy*rdt;if(m.t>=m.max)motes.splice(i,1)}
}
function drawSlash(k,a){ // corte de luz alineado con el tramo del camino
 const L=k.L||60,c=Math.cos(k.ang),s=Math.sin(k.ang),x=k.x1,y=k.y1;
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
 for(const[w,al,col]of[[10*a+2,0.35,'90,130,255'],[4*a+1,0.9,'200,220,255'],[1.5,1,'255,255,255']]){
  const g=ctx.createLinearGradient(x-c*L,y-s*L,x+c*L,y+s*L);g.addColorStop(0,'rgba('+col+',0)');g.addColorStop(0.5,'rgba('+col+','+al*a+')');g.addColorStop(1,'rgba('+col+',0)');
  ctx.strokeStyle=g;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x-c*L,y-s*L);ctx.lineTo(x+c*L,y+s*L);ctx.stroke()}
 ctx.restore();
}
// marcas en el suelo
function decal(type,x,y,r,life){
 if(decals.length>=90*Q.d)decals.shift();
 const d={type,x,y,r,t:0,max:life,sd:Math.random()*1e6|0};
 if(type==='crack'){const rn=mkRng(d.sd),pts=[],n=3+(rn()*3|0);
  for(let i=0;i<n;i++){let aa=rn()*6.283,px=0,py=0;const seg=[];for(let j=0;j<4;j++){aa+=(rn()-0.5)*0.9;const L=r*(0.25+rn()*0.3);px+=Math.cos(aa)*L;py+=Math.sin(aa)*L;seg.push([px,py])}pts.push(seg)}
  d.pts=pts}
 decals.push(d);return d;
}
function beamCracks(x,y,a,L,big){const st=big?70:110,c=Math.cos(a),s=Math.sin(a);for(let d=50;d<L;d+=big?42:st)decal('crack',x+c*d,y+s*d,big?60:22,big?9:3.4)}
function drawDecals(){
 for(const d of decals){
  if(!visible(d,d.r+40))continue;
  const k=Math.max(0,Math.min(1,(d.max-d.t)/(d.max*0.55))),s=Math.min(1,d.t/0.08+0.2),R=d.r*s;
  if(d.type==='frost'||d.type==='frostbig'){
   const big=d.type==='frostbig',g=ctx.createRadialGradient(d.x,d.y,1,d.x,d.y,R);
   g.addColorStop(0,'rgba(200,235,255,'+(big?0.18:0.4)*k+')');g.addColorStop(1,'rgba(160,215,255,0)');
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(d.x,d.y,R,0,7);ctx.fill();
   if(big){ctx.strokeStyle='rgba(220,244,255,'+0.4*k+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(d.x,d.y,R*0.96,0,7);ctx.stroke()}
   ctx.strokeStyle='rgba(235,248,255,'+0.65*k+')';ctx.lineWidth=big?1.6:1.2;
   const rn=mkRng(d.sd),n=big?16:6;
   for(let i=0;i<n;i++){const a=i*6.283/n+rn()*0.3,L=R*(big?0.55+rn()*0.4:0.6+rn()*0.5);ctx.beginPath();ctx.moveTo(d.x+Math.cos(a)*(big?R*0.25:0),d.y+Math.sin(a)*(big?R*0.25:0));ctx.lineTo(d.x+Math.cos(a)*L,d.y+Math.sin(a)*L);ctx.stroke()}
  }else if(d.type==='scorch'){
   const g=ctx.createRadialGradient(d.x,d.y,1,d.x,d.y,R*1.1);g.addColorStop(0,'rgba(16,12,16,'+0.55*k+')');g.addColorStop(0.6,'rgba(16,12,16,'+0.3*k+')');g.addColorStop(1,'rgba(16,12,16,0)');
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(d.x,d.y,R*1.1,0,7);ctx.fill();
   const hot=Math.max(0,1-d.t/0.7);if(hot>0){ctx.strokeStyle='rgba(255,150,60,'+0.5*hot+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(d.x,d.y,R*0.7,0,7);ctx.stroke()}
  }else if(d.type==='slash'){ // tajo persistente: arco fino que se desvanece donde paso la hoja
   const lo=Math.min(d.sa,d.sb),hi=Math.max(d.sa,d.sb),kk=Math.max(0,Math.min(1,(d.max-d.t)/(d.max*0.7)));
   ctx.lineCap='round';
   for(const[w,col]of d.red?[[7,'rgba(120,10,20,'+0.5*kk+')'],[2.5,'rgba(255,90,70,'+0.8*kk+')'],[1,'rgba(255,230,210,'+0.7*kk+')']]:d.cyan?[[7,'rgba(10,70,100,'+0.5*kk+')'],[2.5,'rgba(90,215,255,'+0.8*kk+')'],[1,'rgba(225,250,255,'+0.7*kk+')']]:[[5,'rgba(30,20,20,'+0.35*kk+')'],[1.6,'rgba(255,190,120,'+0.6*kk+')']]){
    ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.arc(d.x,d.y,d.R,lo,hi);ctx.stroke()}
   ctx.lineCap='butt';
  }else if(d.type==='crack'){
   ctx.lineCap='round';ctx.lineJoin='round';
   for(const[w,col]of[[d.red?4.5:3.2,'rgba(20,26,45,'+0.65*k+')'],[d.red?1.8:1.1,d.red?'rgba(255,45,75,'+0.75*k+')':'rgba(150,200,255,'+0.5*k+')']]){
    ctx.strokeStyle=col;ctx.lineWidth=w;
    for(const seg of d.pts){ctx.beginPath();ctx.moveTo(d.x,d.y);for(const q of seg)ctx.lineTo(d.x+q[0]*s,d.y+q[1]*s);ctx.stroke()}}
   ctx.lineCap='butt';ctx.lineJoin='miter';
  }
 }
}
function frag(x,y,color,n,r){ // la muerte revienta en fragmentos
 for(let i=0;i<n&&parts.length<170*Q.p;i++){const a=Math.random()*6.283,sp=90+Math.random()*220,m=0.35+Math.random()*0.35;
  parts.push({x:x+Math.cos(a)*r*0.4,y:y+Math.sin(a)*r*0.4,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:m,max:m,color,s:Math.min(10,3+r*0.18)*(0.6+Math.random()*0.8)})}
 rings.push({x,y,t:0,max:0.25,r0:r*0.6,r1:r+22,col:'255,255,255',w:3});
}
// aberracion cromatica (separa rojo/cian un instante)
const CH=mk(W,H,()=>{}),chx=CH.getContext('2d');
function chromaPass(col,dx,al){
 chx.globalCompositeOperation='copy';chx.drawImage(cv,0,0);chx.globalCompositeOperation='multiply';chx.fillStyle=col;chx.fillRect(0,0,W,H);
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=al;ctx.drawImage(CH,dx,0);ctx.restore();
}
function drawWorldPost(){ // efectos de pantalla sobre el mundo (antes del HUD)
 const t=performance.now()/1000;
 if(Q.fx&&chroma>0.03){const k=chroma*chroma,o=Math.round(2+8*k);chromaPass('#ff0000',-o,0.6*k+0.1);chromaPass('#00ffff',o,0.6*k+0.1)}
 if(player.ki&&player.health.alive&&kiZone()){ // lineas de velocidad radiales
  const U=player.ki.ult,u=CHARS[charId].ult,a=Math.max(0,Math.min(1,U.t/0.15,(u.dur-U.t)/0.3)),bst=Math.max(0,1-U.t/0.5),
   rnd=mkRng(Math.floor(t*1000/60)+11),sx=(player.x-cam.x-W/2)*zoomV+W/2,sy=(player.y-cam.y-H/2)*zoomV+H/2;
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
  for(let i=0;i<34;i++){const an=rnd()*6.283,r0=170+rnd()*160,r1=r0+90+rnd()*260*(1+bst),c=Math.cos(an),s=Math.sin(an);
   ctx.strokeStyle='rgba(190,210,255,'+((0.1+0.3*rnd()+0.3*bst)*a)+')';ctx.lineWidth=1+rnd()*2.2;
   ctx.beginPath();ctx.moveTo(sx+c*r0,sy+s*r0);ctx.lineTo(sx+c*r1,sy+s*r1);ctx.stroke()}
  ctx.restore();
 }
 const hp=player.health.hp/player.health.max; // salud baja: vineta que pulsa y bordes apagados
 if(player.health.alive&&hp<0.35){
  const s=(0.35-hp)/0.35,pulse=0.5+0.5*Math.sin(t*(3+5*s)),R=Math.max(W,H);
  let g=ctx.createRadialGradient(W/2,H/2,R*0.3,W/2,H/2,R*0.78);g.addColorStop(0,'rgba(30,30,40,0)');g.addColorStop(1,'rgba(30,30,40,'+0.3*s+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  g=ctx.createRadialGradient(W/2,H/2,R*0.28,W/2,H/2,R*0.72);g.addColorStop(0,'rgba(170,0,25,0)');g.addColorStop(1,'rgba(170,0,25,'+(0.2+0.4*s)*(0.55+0.45*pulse)+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 }
 if(negT>0){ctx.save();ctx.globalCompositeOperation='difference';ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.restore()} // fotogramas en negativo al entrar a la zona
}
let RES=1;
function fitRes(){const b=cv.getBoundingClientRect(),k=Math.max(1,Math.min(Q.res,b.width*(window.devicePixelRatio||1)/W));if(Math.abs(k-RES)>0.05||cv.width!==Math.round(W*k)){RES=k;cv.width=Math.round(W*k);cv.height=Math.round(H*k)}}
fitRes();applyGfx();addEventListener('resize',fitRes);document.addEventListener('fullscreenchange',()=>setTimeout(fitRes,60));
// ---- LOGROS (básico): se guardan en localStorage y solo cuentan en Supervivencia ----
const ACH_KEY='orb_arena_logros_v1',BTN_ACH={x:340,y:518,w:280,h:38};
const ACH=[
 {id:'filo',name:'Filo Preciso',desc:'Completa una oleada entera sin fallar un solo ataque o habilidad principal.',col:'#6dff9c'},
 {id:'imparable',name:'Imparable',desc:'Derrota a un jefe sin recibir ningún tipo de daño.',col:'#ff6b8b'},
 {id:'corte',name:'Corte Limpio',desc:'Elimina a 5 enemigos de un solo golpe con un ataque de área (AoE) o definitiva.',col:'#6ea8ff'},
 {id:'borde',name:'Al Borde del Abismo',desc:'Sobrevive a una oleada completa teniendo menos del 5% de salud total.',col:'#ff9f45'},
 {id:'ahorro',name:'Ahorro de Emergencia',desc:'Gana un combate contra un jefe sin activar la habilidad definitiva (Ultimate).',col:'#b69cff'},
 {id:'maraton',name:'Maratonista de la Arena',desc:'Muévete continuamente durante 2 minutos enteros sin detenerte ni un solo segundo en combate.',col:'#45d6dc'},
 {id:'invierno',ch:'pulse',name:'El invierno no perdona',desc:'Congela a 6 enemigos diferentes con una misma activación de CERO ABSOLUTO y derrota al menos a 3 mientras siguen congelados.',col:'#4da3ff'},
 {id:'deuda',ch:'blast',name:'La deuda está saldada',desc:'Derrota a un jefe con el golpe final de HOJA DE LA RETRIBUCIÓN después de acertar 3 ataques consecutivos sin recibir daño.',col:'#e8213a'},
 {id:'instante',ch:'itadori',name:'En el instante exacto',desc:'Consigue tres impactos perfectos consecutivos de DESTELLO NEGRO en una misma partida.',col:'#ff7eb6'},
 {id:'eternidad',ch:'jotaro',name:'Cinco segundos de eternidad',desc:'Activa THE WORLD cuando tengas poca vida y derrota a un jefe antes de que vuelva a correr el tiempo, sin recibir daño durante la activación.',col:'#7a5cff'},
 {id:'cielo',ch:'storm',name:'El cielo me obedece',desc:'Haz que una misma tormenta de CLIMA TEMPESTUOSO alcance a 8 enemigos diferentes y aturda al menos a 3.',col:'#35d9f0'},
 {id:'sentencia',ch:'osario',name:'Sentencia sin apelación',desc:'Derrota a un jefe con JUICIO ÓSEO después de mantenerlo dentro del ataque durante toda su preparación, sin que el rayo falle.',col:'#7b8fb5'},
 {id:'viste',ch:'killua',name:'Ni siquiera me viste',desc:'Durante VELOCIDAD RELÁMPAGO, golpea a 5 enemigos distintos en una sola carrera sin recibir daño.',col:'#a9b8ff'},
 {id:'chispa',ch:'cab',name:'Una última chispa',desc:'Sobrevive con menos del 10% de vida, derrota a 4 enemigos y recupera vida con tu propia habilidad de curación sin morir.',col:'#9a8fd6'},
 {id:'vacio',ch:'orion',name:'Nada escapa al vacío',desc:'Agrupa a 10 enemigos con AGUJERO NEGRO y derrota a 6 de ellos antes de que termine su efecto.',col:'#46e0b8'},
 {id:'abran',ch:'maz',name:'Abran paso',desc:'Acierta SALTO TITÁN contra un jefe y al menos 5 enemigos adicionales en una misma caída.',col:'#c98a3a'},
 {id:'sufrir',ch:'ramattra',name:'Sufrir es aprender',desc:'Derrota a un jefe usando FORMA TITÁN y vuelve a tu forma normal con al menos el 50% de la vida.',col:'#a855f7'},
 {id:'vendaval',ch:'ram',name:'El filo del vendaval',desc:'Esquiva un ataque enemigo por muy poco con PASO AÉREO y derrota a 5 enemigos en los siguientes 6 segundos sin recibir daño.',col:'#58dc9a'},
 {id:'inventario',ch:'steve',name:'Inventario completo',desc:'En una misma partida, derrota enemigos con la espada, el arco y la ayuda de WARDEN, y termina una oleada con la vida por encima del 50%.',col:'#1fcfb4'},
 {id:'despertar',ch:'maki',name:'Sin dar tregua',desc:'Derrota a 20 enemigos mientras estás transformada (DESPERTAR).',col:'#d95478'},
 {id:'atraviesa',ch:'choso',name:'Todos en la línea',desc:'Atraviesa a 6 enemigos con un solo rayo de SANGRE PERFORANTE.',col:'#c4122e'},
 {id:'maremoto',ch:'barbablanca',name:'Marea imparable',desc:'Derrota a 15 enemigos con una sola activación de tu definitiva.',col:'#8fc4e8'},
 {id:'paciencia',sec:true,name:'Paciencia infinita',desc:'Permanece 20 segundos sin atacar ni usar habilidades durante una oleada en curso.',col:'#8fd3c8'},
 {id:'rasguno',sec:true,name:'Ni un rasguño',desc:'Completa una oleada entera sin recibir daño, a partir de la oleada 3.',col:'#f2c9ff'},
 {id:'sinases',sec:true,name:'Sin ases bajo la manga',desc:'Llega a la oleada 5 sin usar la definitiva (ulti) ni una sola vez.',col:'#ffd166'}];
let achMk=0,achBb={i:-1,n:0},achBbAct=0,achOpen=false,achToast=[],achWave={miss:0,ok:0},achK=[],achData=(()=>{try{const r=JSON.parse(localStorage.getItem(ACH_KEY));return r&&typeof r==='object'?r:{}}catch(e){return{}}})();
const achOn=()=>(mode==='survival'&&!team)||mode==='defense';
function achUnlock(id){
 if(!achOn()||achData[id])return;achData[id]=Date.now();
 try{localStorage.setItem(ACH_KEY,JSON.stringify(achData))}catch(e){}
 achToast.push({a:ACH.find(x=>x.id===id),t:0});
 rings.push({x:player.x,y:player.y,t:0,max:0.6,r0:player.r,r1:player.r+90,col:'255,215,110',w:6});burst(player.x,player.y,'#ffd166',14);
}
function achReset(){ // al empezar partida: reinicia contadores y vigila el daño recibido
 achWave={miss:0,ok:0};achNH=true;achPa=0;achK=[];achMv.t=0;achMv.stop=0;achMv.init=false;achUltFull=false;achUltRun=false;achZ={};achVd=0;achIt=0;achItPend=false;achJo=null;achKi=null;achOs=null;achCab={low:false,k:0,heal:false};achRa={on:false,boss:false};achOr={set:new Set(),n:0,peak:0,kills:0,t:0,last:0};achRm={t:0,w:[]};achSv={sword:false,bow:false,warden:false};const h=player.health,od=h.damage;
 h.damage=function(v){const d=od.call(h,v);if(d>0){achNH=false;achVd=0;achRm.w=[];if(achJo&&tsActive())achJo.hurt=true;if(achKi&&player.ki&&player.ki.ult.ph)achKi.hurt=true;for(const e of enemies)if(e.bo&&e.health.alive)e.bo.hurt=true}return d}; // cualquier daño que llegue a tu vida
}
function achBullet(b){if(b.mini||wst!=='fight')return;if(b.ok)achWave.ok++;else achWave.miss++} // proyectil: acierta o se pierde
function achMelee(n){achVd=n?achVd+1:0;if(wst!=='fight')return; // Vendetta: racha de tajos acertados sin recibir daño
 if(n)achWave.ok++;else achWave.miss++} // tajo cuerpo a cuerpo
function achWaveEnd(){if(!achWave.miss&&achWave.ok>=5)achUnlock('filo');if(achNH&&wave>=3)achUnlock('rasguno');const h=player.health;if(h.alive&&h.hp<h.max*0.05)achUnlock('borde');if(player.sv&&achSv.sword&&achSv.bow&&achSv.warden&&h.alive&&h.hp>h.max*0.5)achUnlock('inventario')} // borde: la oleada termina y sigues vivo con <5% de vida // exige al menos 5 aciertos para no regalarlo sin atacar
function achKill(q){
 if(mkAw()&&++achMk>=ACH_MK_N)achUnlock('despertar'); // Maki: bajas mientras el Despertar está activo
 if(q.bbU&&performance.now()-q.bbU<200){if(achBb.i!==q.bbI){achBb.i=q.bbI;achBb.n=0}if(++achBb.n>=ACH_BB_N)achUnlock('maremoto')} // Barbablanca: muertas por la ola de la ulti, contadas por activación
 for(const w of achRm.w)if(achRm.t-w.s<=ACH_RM_T&&++w.k>=5)achUnlock('vendaval'); // Ram: bajas dentro de la ventana abierta por una esquiva
 if(player.sv&&q.svS&&performance.now()-q.svT<150)achSv[q.svS]=true; // Steve: con qué terminó con este enemigo (espada, arco o Warden)
 const bo=q.bo&&!twinLeft(q); // Los Gemelos cuentan como un solo jefe: solo al caer el segundo
 if(bo&&achOs&&achOs.get(q)&&player.sk&&(player.sk.ult.ph==='fire'||player.sk.ult.ph==='out'))achUnlock('sentencia');
 if(bo&&player.ra&&player.ra.ti.t>0)achRa.boss=true;
 if(achCab.low){achCab.k++;achCabChk()}
 if(performance.now()-achOr.last<100&&achOr.set.has(q)){achOr.kills++;if(achOr.peak>=10&&achOr.kills>=6)achUnlock('vacio')}
 if(q.fz&&q.fz.st===1&&achZ[q.fz.id]){const r=achZ[q.fz.id];r.k++;achEmilia(r)} // muerto mientras seguía congelado
 if(bo){
  const w=player.sw&&player.sw.ult;if(w&&(w.ph==='strike'||w.ph==='rec')&&achVd>=3)achUnlock('deuda'); // golpe final de la ulti con racha de 3
  if(achJo&&achJo.low&&!achJo.hurt&&(tsActive()||performance.now()-achJo.rel<100))achUnlock('eternidad'); // cae en la misma activación de THE WORLD
 }
 if(bo&&!q.bo.hurt)achUnlock('imparable');if(bo&&!q.bo.ult)achUnlock('ahorro');
 const n=performance.now();achK.push(n);while(achK.length&&n-achK[0]>100)achK.shift();
 if(achK.length>=5)achUnlock('corte'); // 5 bajas en el mismo instante (<0.1 s) = un solo golpe de área
}
let achMv={t:0,stop:0,lx:0,ly:0,init:false},achUltFull=false,achUltRun=false,achCB=false; // achUltRun: ya se usó la ulti en esta partida
function achUltUsed(){achUltRun=true;for(const e of enemies)if(e.bo&&e.health.alive)e.bo.ult=true} // marca a los jefes vivos: ya se usó la ulti
function achUltCharge(u,c){if(c>=u.max-0.01)achUltFull=true;else if(achUltFull&&c<u.max*0.5){achUltFull=false;achUltUsed()}} // carga llena que cae de golpe = ulti lanzada
function achTick(dt){ // Maratonista: el reloj avanza solo en combate; una parada de 1 s seguida lo reinicia
 if(scene!=='play'||over||!achOn()||!player||!player.health.alive)return;
 const m=achMv,sp=m.init?Math.hypot(player.x-m.lx,player.y-m.ly)/Math.max(dt,0.001):999;m.lx=player.x;m.ly=player.y;m.init=true;const hp=player.health;
 if(player.cb&&!achCab.low&&hp.hp<hp.max*0.1)achCab={low:true,k:0,heal:false}; // Caballerito: el intento empieza al bajar del 10%
 if(wst==='fight'){const act=mouse.down||keys.Digit1||keys.Digit2||keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight;if(act)achPa=0;else if((achPa+=dt)>=20)achUnlock('paciencia')}else achPa=0; // Paciencia infinita: 20 s sin atacar ni usar habilidades en combate
 if(player.wr){achRm.t+=dt;if(achRm.w.length)achRm.w=achRm.w.filter(w=>achRm.t-w.s<=ACH_RM_T)} // Ram: reloj de las ventanas de esquiva
 if(player.ra){const on=player.ra.ti.t>0;if(on&&!achRa.on)achRa.boss=false;if(!on&&achRa.on&&achRa.boss&&hp.hp>=hp.max*0.5)achUnlock('sufrir');achRa.on=on} // Ramattra: al salir de Titán con ≥50%
 if(wst!=='fight')return;
 if(sp>40){m.stop=0;m.t+=dt;if(m.t>=120)achUnlock('maraton')}else{m.stop+=dt;if(m.stop>=1){m.stop=0;m.t=0}}
}
let achVd=0,achIt=0,achItPend=false,achJo=null,achNH=true,achPa=0; // achNH: oleada sin daño · achPa: segundos sin atacar
function achItStart(perfect){if(achItPend)achIt=0;achItPend=perfect;if(!perfect)achIt=0} // Itadori: un pulso fallido (o un destello sin impacto) rompe la racha
function achItHit(U){if(U.perfect&&achItPend){achItPend=false;if(++achIt>=3)achUnlock('instante')}}
function achWorldStart(){const h=player.health;achJo={low:h.hp<=h.max*0.3,hurt:false,rel:0}} // Jotaro: "poca vida" = 30% o menos al activar
function achWorldRel(){if(achJo)achJo.rel=performance.now()} // aquí explotan los golpes acumulados durante la detención
let achKi=null,achOs=null,achCab={low:false,k:0,heal:false},achRa={on:false,boss:false},achOr={set:new Set(),n:0,peak:0,kills:0,t:0,last:0},achMzB=0,achMzN=0,achPage=0,achRm={t:0,w:[]},achSv={sword:false,bow:false,warden:false};const ACH_RM_T=6,ACH_CH_N=6,ACH_BB_N=15,ACH_MK_N=20; // ACH_CH_N: enemigos atravesados por un rayo de Choso · ACH_BB_N: bajas con una activación de la ulti de Barbablanca · ACH_MK_N: bajas de Maki transformada // Ram: segundos para las 5 bajas tras esquivar
function achRmDodge(){if(achRm.w.length&&achRm.t-achRm.w[achRm.w.length-1].s<0.3)return;achRm.w.push({s:achRm.t,k:0})} // el Paso Aéreo anuló un golpe que iba a acertar: abre una ventana (un mismo impulso cuenta una sola vez)
function achSvTag(e,s){e.svS=s;e.svT=performance.now()} // Steve: quién dio el último golpe a este enemigo
const ACH_P0={x:W/2-90,y:508,w:44,h:30},ACH_P1={x:W/2+46,y:508,w:44,h:30};
function achStorm(c){const a=c.ach||(c.ach={r:new Set(),s:new Set()});for(const e of enemies)if(e.health.alive&&Math.hypot(e.x-c.x,e.y-c.y)<c.r+e.r*0.3){a.r.add(e);if(e.stun>0)a.s.add(e)}if(a.r.size>=8&&a.s.size>=3)achUnlock('cielo')} // misma nube: 8 dentro, 3 aturdidos
function achOsStart(){achOs=new Map();for(const e of enemies)if(e.bo&&e.health.alive)achOs.set(e,true)} // jefes presentes al empezar a cargar
function achOsFrame(U,u){const ca=Math.cos(U.a),sa=Math.sin(U.a),ox=U.x+ca*u.R*1.05,oy=U.y+sa*u.R*1.05;for(const[e,ok]of achOs){if(!ok)continue;const dx=e.x-ox,dy=e.y-oy,al=dx*ca+dy*sa;if(!e.health.alive||al<0||al>u.range||Math.abs(-dx*sa+dy*ca)>u.w/2)achOs.set(e,false)}} // si sale del rayo un instante, se pierde
function achKiStart(){achKi={s:new Set(),hurt:false}}
function achKiHit(e){if(!achKi)return;achKi.s.add(e);if(achKi.s.size>=5&&!achKi.hurt)achUnlock('viste')}
function achCabChk(){if(achCab.k>=4&&achCab.heal&&player.health.alive)achUnlock('chispa')}
function achCabHeal(){if(achCab.low){achCab.heal=true;achCabChk()}}
function achOrFrame(U){if(U.t<achOr.t)achOr={set:new Set(),n:0,peak:0,kills:0,t:0,last:0};achOr.t=U.t;achOr.n=0;achOr.last=performance.now()}
function achOrIn(e){achOr.set.add(e);achOr.peak=Math.max(achOr.peak,++achOr.n)} // peak = máximo de enemigos dentro a la vez
let achTab=0,achZ={};const ACH_T0={x:W/2-220,y:72,w:140,h:34},ACH_T1={x:W/2-70,y:72,w:140,h:34},ACH_T2={x:W/2+80,y:72,w:140,h:34},achInTab=a=>achTab===2?!!a.sec:achTab===1?!!a.ch:!a.ch&&!a.sec;
function achFreeze(z,e){const r=achZ[z.id]||(achZ[z.id]={fr:new Set(),k:0});r.fr.add(e);achEmilia(r)} // enemigo que se congela por esta activación
function achEmilia(r){if(r.fr.size>=6&&r.k>=3)achUnlock('invierno')}
function achWrap(t,mw){const w=[];let l='';for(const x of t.split(' ')){const q=l?l+' '+x:x;if(ctx.measureText(q).width>mw&&l){w.push(l);l=x}else l=q}w.push(l);return w}
function drawAch(){
 ctx.save();ctx.fillStyle='rgba(2,4,12,.82)';ctx.fillRect(0,0,W,H);
 const pw=430,L=ACH.filter(achInTab),n=L.filter(a=>achData[a.id]).length,pg=Math.max(1,Math.ceil(L.length/6));achPage=Math.min(achPage,pg-1);const V=L.slice(achPage*6,achPage*6+6);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 30px system-ui';ctx.fillText('LOGROS',W/2,50);
 ctx.fillStyle='#8d94a3';ctx.font='14px system-ui';ctx.fillText(n+' de '+L.length+' desbloqueados  ·  solo cuentan en Supervivencia',W/2,130);
 [['Generales',ACH_T0],['Personajes',ACH_T1],['Secretos',ACH_T2]].forEach(([l,b],i)=>{const on=achTab===i;ctx.fillStyle=on?'rgba(255,209,102,.18)':'rgba(255,255,255,.04)';ctx.beginPath();ctx.roundRect(b.x,b.y,b.w,b.h,10);ctx.fill();ctx.strokeStyle=on?'#ffd166':'rgba(255,255,255,.14)';ctx.lineWidth=on?2:1;ctx.stroke();ctx.fillStyle=on?'#fff':'#8d94a3';ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.fillText(l,b.x+b.w/2,b.y+b.h/2+1)});
 if(pg>1){[['‹',ACH_P0],['›',ACH_P1]].forEach(([l,b])=>{ctx.fillStyle='rgba(255,255,255,.06)';ctx.beginPath();ctx.roundRect(b.x,b.y,b.w,b.h,8);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.2)';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='#fff';ctx.font='bold 18px system-ui';ctx.textAlign='center';ctx.fillText(l,b.x+b.w/2,b.y+b.h/2)});ctx.fillStyle='#c4d3f5';ctx.font='13px system-ui';ctx.fillText((achPage+1)+' / '+pg,W/2,ACH_P0.y+ACH_P0.h/2)}
 V.forEach((a,i)=>{const px=40+Math.floor(i/3)*450,y=160+(i%3)*112,got=achData[a.id];
  ctx.fillStyle=got?'rgba(255,255,255,.07)':'rgba(255,255,255,.03)';ctx.beginPath();ctx.roundRect(px,y,pw,98,12);ctx.fill();
  ctx.strokeStyle=got?a.col:'rgba(255,255,255,.12)';ctx.lineWidth=got?2:1;ctx.stroke();
  ctx.fillStyle=got?a.col:'#2a3142';ctx.beginPath();ctx.arc(px+48,y+49,26,0,7);ctx.fill();
  ctx.strokeStyle=got?'#07140d':'#6b7488';ctx.lineWidth=4;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
  if(got){ctx.moveTo(px+37,y+50);ctx.lineTo(px+45,y+58);ctx.lineTo(px+60,y+40)}else{ctx.rect(px+40,y+49,16,12);ctx.moveTo(px+43,y+49);ctx.lineTo(px+43,y+43);ctx.arc(px+48,y+43,5,Math.PI,0);ctx.lineTo(px+53,y+49)}ctx.stroke();
  ctx.textAlign='left';ctx.fillStyle=got?'#fff':'#9aa3b5';ctx.font='bold 19px system-ui';ctx.fillText(a.sec&&!got?'???':a.name,px+90,y+24);
  ctx.font='13px system-ui';ctx.fillStyle=got?'#c9d1e0':'#7d869a';achWrap(a.sec&&!got?'Logro secreto. Descúbrelo jugando.':a.desc,pw-120).forEach((l,j)=>ctx.fillText(l,px+90,y+50+j*18));
  if(a.ch){ctx.textAlign='right';ctx.fillStyle=a.col;ctx.font='bold 13px system-ui';ctx.fillText(CHARS[a.ch].name,px+pw-16,y+24)}
  if(a.sec){ctx.textAlign='right';ctx.fillStyle=a.col;ctx.font='bold 13px system-ui';ctx.fillText('SECRETO',px+pw-16,y+24)}
  if(got){ctx.textAlign='right';ctx.fillStyle=a.col;ctx.font='12px system-ui';ctx.fillText(new Date(got).toLocaleDateString(),px+pw-16,y+84)}
 });
 ctx.textAlign='center';ctx.fillStyle='#8d94a3';ctx.font='13px system-ui';ctx.fillText('Clic o Esc para cerrar',W/2,H-30);ctx.restore();
}
function drawAchToast(dt){ // aviso que se desliza arriba a la derecha
 const k=achToast[0];if(!k)return;k.t+=dt;const T=3.6,a=k.a,e=Math.min(1,k.t/0.35,(T-k.t)/0.35),x=W-318+(1-Math.max(0,e))*330,y=16;
 ctx.save();ctx.fillStyle='rgba(10,12,18,.92)';ctx.beginPath();ctx.roundRect(x,y,302,66,12);ctx.fill();ctx.strokeStyle=a.col;ctx.lineWidth=2;ctx.stroke();
 ctx.fillStyle=a.col;ctx.beginPath();ctx.arc(x+34,y+33,19,0,7);ctx.fill();ctx.strokeStyle='#07140d';ctx.lineWidth=3.5;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(x+25,y+34);ctx.lineTo(x+31,y+40);ctx.lineTo(x+43,y+26);ctx.stroke();
 ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle=a.col;ctx.font='12px system-ui';ctx.fillText(a.ch?'Logro de '+CHARS[a.ch].name:a.sec?'Logro secreto desbloqueado':'Logro desbloqueado',x+64,y+20);ctx.fillStyle='#fff';ctx.font='bold 18px system-ui';ctx.fillText(a.name,x+64,y+43);ctx.restore();
 if(k.t>=T)achToast.shift();
}
function loop(now){
 const dt=Math.min(0.05,(now-last)/1000);last=now;ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);
 fadeT=Math.max(0,fadeT-dt);selT+=dt;pgT+=dt;menuT+=dt;negT=Math.max(0,negT-dt);touchTick(dt);syncMouse();
  if(scene==='menu'){drawMenu()}else if(scene==='select')drawSelect();else{if(!paused&&!upOffer&&!lb.open&&!bigMap.on){if(cdT>0)cdTick(dt);if(!cdFrozen()){if(hitStop>0)hitStop-=dt;else{update(dt);achTick(dt)}}}draw();drawCountdown();if(paused&&!makiUltPlaying)drawPause();else if(upOffer)drawUpg(dt);else if(lb.open)drawLb(dt);else if(bigMap.on)drawBigMap()}
 if(scene==='play')drawTotemFx();
 if(layEdit)drawLayEdit();else if(setOpen)drawSettings();
 if(scene==='menu'){if(playOpen)drawPlay();if(recOpen)drawRec()}if(scene==='select'&&mapOpen)drawMapSel();if(achOpen&&scene==='menu')drawAch();if(besOpen&&scene==='menu'){if(typeof drawBes==='function')drawBes();else besOpen=false}if(shopOpen&&scene==='menu'){drawShop();if(chestOp)drawChestOp();if(slotOp)drawSlotOp();if(rouOp)drawRouOp();if(bjOp)drawBjOp();if(fragOp)drawFragOp()}else{chestOp=null;slotOp=null;rouOp=null;bjOp=null;fragOp=null};drawAchToast(dt);
 if(fadeT>0){ctx.fillStyle='rgba(0,0,0,'+fadeT/0.4+')';ctx.fillRect(0,0,W,H)}
  requestAnimationFrame(loop);
}
reset('pulse');setScene('menu');requestAnimationFrame(loop);

