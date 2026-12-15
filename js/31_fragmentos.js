// ============================================================
// FRAGMENTOS + COFRE DE FRAGMENTOS (js/31)
// - 1 de cada 10 enemigos suelta 1 fragmento (solo Supervivencia y Defensa, igual que los logros).
// - En la tienda (pestaña Casino) hay un cofre especial que cuesta 20 fragmentos.
// - Animación estilo "deseo" de Genshin: estrella fugaz -> impacto -> cofre con rayos -> se abre -> premio.
// - SIN rarezas ni probabilidades. BETA: el premio es siempre el mismo (FRAG.prize monedas).
// Todos los números ajustables están en FRAG.
// ============================================================
const FRAG={
 p:0.10,        // probabilidad de que un enemigo suelte 1 fragmento
 cost:20,       // fragmentos que cuesta abrir el cofre
 prize:300,     // BETA: monedas que da el cofre (siempre las mismas)
 key:'orb_arena_fragmentos', // localStorage
 col:'#b46bff', // color del cofre y de las gemas
 hudY:96,       // altura del aviso "+1 fragmento" durante la partida
 T:{meteor0:0.45,hit:1.95,rise:2.0,open:3.05,reveal:3.45,done:4.5} // línea de tiempo de la animación (s)
};
let fragBank=(()=>{try{const n=parseInt(localStorage.getItem(FRAG.key),10);return n>0?n:0}catch(e){return 0}})();
function fragSave(){try{localStorage.setItem(FRAG.key,String(fragBank))}catch(e){}}
const fragDev=()=>typeof devOn!=='undefined'&&devOn; // modo pruebas: el cofre no gasta ni guarda nada
const fragCan=()=>fragDev()||fragBank>=FRAG.cost;
function fragSnd(a,b,d,v,ty,dl){try{if(typeof sfxTone==='function')sfxTone(a,b,d,v,ty||'sine',dl)}catch(e){}}
const fragBack=x=>{const c1=1.70158,c3=c1+1,k=Math.max(0,Math.min(1,x))-1;return 1+c3*k*k*k+c1*k*k}; // easeOutBack
const fragOut=x=>{x=Math.max(0,Math.min(1,x));return 1-(1-x)*(1-x)*(1-x)};                          // easeOutCubic

// ---------- DROPS (se engancha a achKill, que se llama al morir cada enemigo) ----------
const fragToasts=[];
function fragDrop(q){
 try{
  if(!q||q.fragDone)return;q.fragDone=true;
  if(!achOn())return;
  if(Math.random()>=FRAG.p)return;
  fragBank++;fragSave();
  fragToasts.push({t:0,n:fragBank});if(fragToasts.length>3)fragToasts.shift();
  fragSnd(1100,1500,0.08,0.035,'sine');
 }catch(e){}
}
const _fragAchKill=achKill;
achKill=function(q){const r=_fragAchKill.apply(this,arguments);fragDrop(q);return r};

function fragToastDraw(dt){
 if(scene==='menu'){fragToasts.length=0;return}
 if(!fragToasts.length)return;
 dt=dt>0?dt:0.016;
 for(let i=fragToasts.length-1;i>=0;i--){fragToasts[i].t+=dt;if(fragToasts[i].t>2.3)fragToasts.splice(i,1)}
 ctx.save();ctx.textBaseline='middle';
 fragToasts.forEach((q,i)=>{
  const a=Math.min(1,q.t/0.15)*Math.min(1,(2.3-q.t)/0.4),w=214,h=30,x=W/2-w/2,y=FRAG.hudY+(fragToasts.length-1-i)*-34-Math.min(q.t,0.4)*12;
  ctx.globalAlpha=Math.max(0,a);
  ctx.beginPath();ctx.roundRect(x,y,w,h,15);ctx.fillStyle='rgba(14,10,30,.82)';ctx.fill();ctx.strokeStyle='rgba(180,107,255,.8)';ctx.lineWidth=1.5;ctx.stroke();
  drawFragGem(x+20,y+h/2,8);
  ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='bold 13px system-ui';ctx.fillText('+1 fragmento',x+36,y+h/2+1);
  ctx.textAlign='right';ctx.fillStyle='#d9c2ff';ctx.font='bold 13px system-ui';ctx.fillText(Math.min(q.n,FRAG.cost)+' / '+FRAG.cost,x+w-14,y+h/2+1);
 });
 ctx.restore();
}
const _fragDrawAchToast=drawAchToast;
drawAchToast=function(dt){_fragDrawAchToast.apply(this,arguments);fragToastDraw(dt)};

// ---------- DIBUJOS: gema e icono del cofre ----------
function drawFragGem(x,y,r,a){ // gema violeta: símbolo de «fragmento»
 ctx.save();ctx.globalAlpha=(a==null?1:a);
 ctx.beginPath();ctx.moveTo(x,y-r*1.2);ctx.lineTo(x+r*0.85,y-r*0.2);ctx.lineTo(x+r*0.55,y+r);ctx.lineTo(x-r*0.55,y+r);ctx.lineTo(x-r*0.85,y-r*0.2);ctx.closePath();
 const g=ctx.createLinearGradient(x-r,y-r,x+r,y+r);g.addColorStop(0,'#efe0ff');g.addColorStop(0.5,FRAG.col);g.addColorStop(1,'#5b2bb0');
 ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#2a0f55';ctx.lineWidth=Math.max(1,r*0.16);ctx.lineJoin='round';ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=Math.max(0.8,r*0.09);ctx.beginPath();
 ctx.moveTo(x-r*0.85,y-r*0.2);ctx.lineTo(x+r*0.85,y-r*0.2);
 ctx.moveTo(x-r*0.3,y-r*0.2);ctx.lineTo(x,y-r*1.2);ctx.moveTo(x+r*0.3,y-r*0.2);ctx.lineTo(x,y-r*1.2);
 ctx.moveTo(x-r*0.3,y-r*0.2);ctx.lineTo(x-r*0.2,y+r);ctx.moveTo(x+r*0.3,y-r*0.2);ctx.lineTo(x+r*0.2,y+r);ctx.stroke();
 ctx.restore()}
function drawFragIcon(cx,cy,s,open,t){ // cofre violeta con una gema flotando encima
 const bob=Math.sin(t*2.4)*s*0.03;
 drawChestIcon(cx,cy+s*0.1,s*0.78,FRAG.col,open,t);
 const gy=cy-s*0.32+bob;
 ctx.save();ctx.globalCompositeOperation='lighter';const k=0.5+0.5*Math.sin(t*3);ctx.fillStyle='rgba(255,213,74,'+(0.14+0.14*k)+')';ctx.beginPath();ctx.arc(cx,gy,s*0.2,0,7);ctx.fill();ctx.restore();
 drawFragGem(cx,gy,s*0.12)}
function drawFragPreview(cx,cy,t){ // vista previa en el panel de la tienda: la tapa se abre y se cierra
 const cyc=t%3.6,op=cyc<0.5?fragBack(cyc/0.5)*0.9:cyc<1.7?0.9+0.04*Math.sin(t*8):cyc<2.2?0.9*(1-(cyc-1.7)/0.5):0;
 drawFragIcon(cx,cy+Math.sin(t*2.2)*3+4,128,Math.max(0,Math.min(1,op)),t)}

// ---------- ENTRADA EN LA TIENDA (pestaña Casino, primera de la lista) ----------
(function(){
 const i=SHOP_ITEMS.findIndex(x=>x.id==='slots');
 const it={id:'fragchest',tab:'chest',name:'Cofre de fragmentos',kind:'Cofre especial',rar:'leg',price:FRAG.cost,
  get short(){return 'Se abre con '+FRAG.cost+' fragmentos. Tenés '+fragBank+'.'},
  get desc(){return['Cuesta '+FRAG.cost+' fragmentos. 1 de cada '+Math.round(1/FRAG.p)+' enemigos','suelta uno (Supervivencia y Defensa).','Tenés '+fragBank+' fragmentos.']}};
 SHOP_ITEMS.splice(i<0?SHOP_ITEMS.length:i,0,it)})();

// contador de fragmentos en la barra lateral de la tienda (encima de «VOLVER»)
function drawFragWallet(){
 const x=24,y=458,w=176,h=48,f=Math.min(1,fragBank/FRAG.cost);
 ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,10);ctx.fillStyle='rgba(180,107,255,.08)';ctx.fill();ctx.strokeStyle='rgba(180,107,255,.35)';ctx.lineWidth=1.2;ctx.stroke();
 drawFragGem(x+24,y+19,9);
 ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='bold 17px system-ui';ctx.fillText(fragBank+' / '+FRAG.cost,x+44,y+17);
 ctx.fillStyle='#9a8bbd';ctx.font='11px system-ui';ctx.fillText('fragmentos',x+44,y+33);
 ctx.beginPath();ctx.roundRect(x+10,y+h-8,w-20,4,2);ctx.fillStyle='rgba(255,255,255,.1)';ctx.fill();
 if(f>0){ctx.beginPath();ctx.roundRect(x+10,y+h-8,(w-20)*f,4,2);ctx.fillStyle=f>=1?'#ffd54a':FRAG.col;ctx.fill()}
 ctx.restore()}
const _fragDrawShop=drawShop;
drawShop=function(){_fragDrawShop.apply(this,arguments);drawFragWallet()};

// ---------- APERTURA ----------
let fragOp=null; // {t0,done,doneAt,prize,coinsBefore,parts,stars,last,s1..s4}
const FRAG_AGAIN={x:W/2-232,y:H-98,w:224,h:50},FRAG_BACK={x:W/2+8,y:H-98,w:224,h:50};
function fragStart(){
 if(fragOp)return;
 if(!fragCan()){try{if(typeof sfxOk==='function'?sfxOk('shopno',150):true)fragSnd(150,90,0.16,0.1,'square')}catch(e){}return}
 const dev=fragDev(),coinsBefore=coinBank;
 if(!dev){fragBank-=FRAG.cost;fragSave();coinBank+=FRAG.prize;saveCoins()} // se cobra y se paga al empezar: si cerrás a mitad no perdés nada
 const stars=[];for(let i=0;i<110;i++)stars.push({x:Math.random()*W,y:Math.random()*H,r:0.5+Math.random()*1.6,ph:1+Math.random()*3});
 fragOp={t0:performance.now(),done:false,doneAt:0,prize:FRAG.prize,coinsBefore,parts:[],stars,last:0,s1:false,s2:false,s3:false,s4:false,burst:false};
}
function fragAgain(){if(!fragCan()){fragSnd(150,90,0.16,0.1,'square');return}fragOp=null;fragStart()}
function fragSkip(){ // 1er salto: va directo a la apertura · 2º salto: directo al premio
 const o=fragOp;if(!o||o.done)return;const tt=(performance.now()-o.t0)/1000,T=FRAG.T;
 if(tt<T.open-0.05){o.s1=o.s2=true;o.t0=performance.now()-(T.open-0.05)*1000}
 else if(tt<T.done)o.t0=performance.now()-T.done*1000}
function fragKey(e){
 const o=fragOp;if(e.repeat){e.preventDefault();return}
 if(e.code==='Escape'||e.code==='Backspace'||e.code==='KeyB'){e.preventDefault();if(o.done)fragOp=null;else fragSkip();return}
 if(e.code==='Enter'||e.code==='Space'){e.preventDefault();if(o.done)fragAgain();else fragSkip()}}
function fragClick(){
 const o=fragOp;if(!o.done){fragSkip();return}
 if(inR(FRAG_AGAIN))fragAgain();else if(inR(FRAG_BACK))fragOp=null}

function fragBurst(o){ // monedas y chispas al abrirse la tapa
 const cx=W/2,cy=H*0.5;
 for(let i=0;i<30;i++){const a=-Math.PI/2+(Math.random()-0.5)*1.5,v=260+Math.random()*420;o.parts.push({k:'c',x:cx+(Math.random()-0.5)*60,y:cy-10,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:7+Math.random()*6,ph:Math.random()*6.28,sp:4+Math.random()*5,life:0,max:9})}
 for(let i=0;i<46;i++){const a=Math.random()*6.2832,v=60+Math.random()*320;o.parts.push({k:'s',x:cx,y:cy-10,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,r:2+Math.random()*3.5,ph:0,sp:0,life:0,max:0.9+Math.random()*0.9})}}
function fragBtn(R,label,col,on){
 const hov=on&&inR(R);ctx.save();ctx.globalAlpha*=on?1:0.4;
 ctx.beginPath();ctx.roundRect(R.x,R.y,R.w,R.h,12);ctx.fillStyle=col;ctx.globalAlpha*=hov?1:0.86;ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,'+(hov?0.9:0.35)+')';ctx.lineWidth=hov?2:1.2;ctx.stroke();
 ctx.globalAlpha=1;ctx.restore();
 ctx.save();ctx.globalAlpha*=on?1:0.5;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 16px system-ui';ctx.fillText(label,R.x+R.w/2,R.y+R.h/2+1);ctx.restore()}

function drawFragOp(){
 const o=fragOp;if(!o)return;
 const now=performance.now(),T=FRAG.T,tt=(now-o.t0)/1000;
 const dt=Math.min(0.05,Math.max(0,(now-(o.last||now))/1000));o.last=now;
 if(!o.done&&tt>=T.done){o.done=true;o.doneAt=now}
 // sonidos: una vez cada uno
 if(!o.s1&&tt>=T.meteor0){o.s1=true;fragSnd(1300,160,1.4,0.045,'triangle')}
 if(!o.s2&&tt>=T.hit){o.s2=true;fragSnd(150,40,0.55,0.14,'sine');fragSnd(1000,260,0.3,0.05,'sawtooth')}
 if(!o.s3&&tt>=T.open){o.s3=true;[523,659,784,1046].forEach((f,i)=>fragSnd(f,f,0.3,0.05,'sine',i*0.09))}
 if(!o.burst&&tt>=T.open){o.burst=true;fragBurst(o)}
 if(!o.s4&&tt>=T.reveal+0.15){o.s4=true;try{if(typeof sfxCoin==='function')sfxCoin(2)}catch(e){}}
 // partículas
 for(let i=o.parts.length-1;i>=0;i--){const p=o.parts[i];p.life+=dt;if(p.k==='c')p.vy+=950*dt;else{p.vy+=120*dt;p.vx*=0.985}p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.y>H+40||(p.k==='s'&&p.life>p.max))o.parts.splice(i,1)}

 const C={x:W/2,y:H*0.52},fa=Math.min(1,tt/0.4);
 ctx.save();
 let sx=0,sy=0;if(tt>T.hit&&tt<T.hit+0.45){const k=1-(tt-T.hit)/0.45;sx=(Math.random()-0.5)*14*k;sy=(Math.random()-0.5)*14*k}
 ctx.translate(sx,sy);
 // fondo de cielo nocturno
 ctx.globalAlpha=fa;
 const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#04050e');bg.addColorStop(1,'#1a0c36');ctx.fillStyle=bg;ctx.fillRect(-20,-20,W+40,H+40);
 ctx.globalAlpha=1;
 // estrellas
 for(let i=0;i<o.stars.length;i++){const s=o.stars[i];ctx.globalAlpha=fa*(0.25+0.75*Math.abs(Math.sin(tt*s.ph+i)));ctx.fillStyle='#fff';ctx.fillRect(s.x,s.y,s.r,s.r)}
 ctx.globalAlpha=1;
 // título
 ctx.save();ctx.globalAlpha=fa*(tt<T.reveal?1:0.7);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#d9c2ff';ctx.font='bold 18px system-ui';ctx.fillText('COFRE DE FRAGMENTOS',W/2,44);
 drawFragGem(W/2-148,44,8);drawFragGem(W/2+148,44,8);ctx.restore();

 ctx.save();ctx.globalCompositeOperation='lighter';
 // estrella fugaz
 if(tt>=T.meteor0&&tt<T.hit){
  const u=(tt-T.meteor0)/(T.hit-T.meteor0),w=u*u,S={x:W+70,y:-70},E=C;
  const pt=q=>({x:S.x+(E.x-S.x)*q,y:S.y+(E.y-S.y)*q}),h=pt(w),tl=pt(Math.max(0,w-0.4));
  const lg=ctx.createLinearGradient(h.x,h.y,tl.x,tl.y);lg.addColorStop(0,'rgba(255,236,170,.95)');lg.addColorStop(0.4,'rgba(255,190,80,.45)');lg.addColorStop(1,'rgba(255,150,40,0)');
  ctx.strokeStyle=lg;ctx.lineCap='round';ctx.lineWidth=3+w*11;ctx.beginPath();ctx.moveTo(h.x,h.y);ctx.lineTo(tl.x,tl.y);ctx.stroke();
  for(let k=0;k<26;k++){const q=Math.max(0,w-k*0.016),p=pt(q),f=1-k/26;ctx.fillStyle='rgba(255,214,102,'+(f*0.5)+')';ctx.beginPath();ctx.arc(p.x+(Math.random()-0.5)*6*f,p.y+(Math.random()-0.5)*6*f,(2+w*14)*f,0,7);ctx.fill()}
  const hr=26+w*46,hg=ctx.createRadialGradient(h.x,h.y,0,h.x,h.y,hr);hg.addColorStop(0,'rgba(255,255,255,1)');hg.addColorStop(0.3,'rgba(255,226,140,.9)');hg.addColorStop(1,'rgba(255,170,60,0)');
  ctx.fillStyle=hg;ctx.beginPath();ctx.arc(h.x,h.y,hr,0,7);ctx.fill()}
 // rayos de luz detrás del cofre
 if(tt>=T.hit){
  const vis=Math.min(1,(tt-T.hit)/0.5)*(tt<T.reveal?1:0.55),R=560,base=tt*0.35;
  const rg=ctx.createRadialGradient(C.x,C.y,10,C.x,C.y,R);rg.addColorStop(0,'rgba(255,230,140,'+(0.6*vis)+')');rg.addColorStop(1,'rgba(255,200,90,0)');ctx.fillStyle=rg;
  for(let i=0;i<14;i++){const a=base+i*Math.PI*2/14,wd=0.05+0.02*Math.sin(tt*2+i);ctx.beginPath();ctx.moveTo(C.x,C.y);ctx.lineTo(C.x+Math.cos(a-wd)*R,C.y+Math.sin(a-wd)*R);ctx.lineTo(C.x+Math.cos(a+wd)*R,C.y+Math.sin(a+wd)*R);ctx.closePath();ctx.fill()}
  const hg2=ctx.createRadialGradient(C.x,C.y,0,C.x,C.y,230);hg2.addColorStop(0,'rgba(255,240,190,'+(0.55*vis)+')');hg2.addColorStop(1,'rgba(255,200,90,0)');ctx.fillStyle=hg2;ctx.beginPath();ctx.arc(C.x,C.y,230,0,7);ctx.fill()}
 // columna de luz al abrirse
 if(tt>=T.open){
  const a=0.75*Math.max(0,1-(tt-T.open)/1.4),lc=ctx.createLinearGradient(C.x-70,0,C.x+70,0);lc.addColorStop(0,'rgba(255,240,180,0)');lc.addColorStop(0.5,'rgba(255,244,200,'+a+')');lc.addColorStop(1,'rgba(255,240,180,0)');
  ctx.fillStyle=lc;ctx.fillRect(C.x-70,0,140,C.y-20)}
 // ondas del impacto
 if(tt>=T.hit&&tt<T.hit+0.9){for(let k=0;k<2;k++){const q=(tt-T.hit-k*0.12)/0.8;if(q>0&&q<1){ctx.strokeStyle='rgba(255,230,150,'+(1-q)*0.8+')';ctx.lineWidth=6*(1-q)+1;ctx.beginPath();ctx.arc(C.x,C.y,q*520,0,7);ctx.stroke()}}}
 ctx.restore();

 // cofre
 if(tt>=T.rise){
  const k=Math.min(1,(tt-T.rise)/0.6),sc=fragBack(k),op=tt<T.open?0:fragOut((tt-T.open)/0.35),out=tt<T.reveal?1:Math.max(0,1-(tt-T.reveal)/0.5);
  if(out>0){ctx.save();ctx.globalAlpha=out;drawChestIcon(C.x,C.y+30+Math.sin(tt*2.4)*3-(tt>=T.reveal?(tt-T.reveal)*40:0),230*sc,FRAG.col,op,tt);ctx.restore()}}
 // monedas y chispas
 for(const p of o.parts){
  if(p.k==='c')coinIcon(p.x,p.y,p.r,Math.max(0.15,Math.abs(Math.cos(p.ph+p.life*p.sp))));
  else{const a=Math.max(0,1-p.life/p.max);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.fillStyle='#ffe9a0';ctx.beginPath();ctx.moveTo(p.x,p.y-p.r*2);ctx.lineTo(p.x+p.r*0.7,p.y);ctx.lineTo(p.x,p.y+p.r*2);ctx.lineTo(p.x-p.r*0.7,p.y);ctx.closePath();ctx.fill();ctx.restore()}}
 // destello blanco del impacto
 if(tt>=T.hit&&tt<T.hit+0.6){const a=1-(tt-T.hit)/0.6;ctx.fillStyle='rgba(255,248,224,'+(a*a)+')';ctx.fillRect(-20,-20,W+40,H+40)}

 // ---- premio ----
 if(tt>=T.reveal){
  const k=Math.min(1,(tt-T.reveal)/0.5),e=fragBack(k),cnt=fragOut((tt-T.reveal-0.15)/0.9),shown=Math.round(o.prize*cnt),cy=H*0.36;
  ctx.save();ctx.globalAlpha=Math.min(1,k*1.5);
  ctx.save();ctx.globalCompositeOperation='lighter';const gg=ctx.createRadialGradient(W/2,cy,0,W/2,cy,150);gg.addColorStop(0,'rgba(255,220,120,.55)');gg.addColorStop(1,'rgba(255,200,90,0)');ctx.fillStyle=gg;ctx.beginPath();ctx.arc(W/2,cy,150,0,7);ctx.fill();ctx.restore();
  coinIcon(W/2,cy,64*e,Math.max(0.12,Math.abs(Math.cos(tt*2.4))));
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  ctx.font='bold 62px system-ui';ctx.lineWidth=8;ctx.strokeStyle='#3a2200';ctx.strokeText('+'+shown,W/2,cy+112);ctx.fillStyle='#ffd54a';ctx.fillText('+'+shown,W/2,cy+112);
  ctx.font='bold 20px system-ui';ctx.fillStyle='#fff3c4';ctx.fillText('MONEDAS',W/2,cy+160);
  ctx.font='12px system-ui';ctx.fillStyle='#9a8bbd';ctx.fillText('Cofre de fragmentos · BETA: por ahora solo da monedas',W/2,cy+190);
  // saldos
  const by=H-128;ctx.font='bold 15px system-ui';ctx.textAlign='left';
  coinIcon(W/2-170,by,9,1);ctx.fillStyle='#ffd54a';ctx.fillText(String(o.coinsBefore+Math.round(o.prize*cnt)),W/2-154,by+1);
  drawFragGem(W/2+36,by,8);ctx.fillStyle='#d9c2ff';ctx.fillText(fragBank+' fragmentos',W/2+52,by+1);
  ctx.restore()}

 // ---- botones / pista ----
 if(o.done){
  const a=Math.min(1,(now-o.doneAt)/250);ctx.save();ctx.globalAlpha=a;
  const can=fragCan();
  fragBtn(FRAG_AGAIN,'OTRA VEZ · '+FRAG.cost+' ◆','#a24dff',can);
  fragBtn(FRAG_BACK,'VOLVER','#3a4056',true);
  if(!can){ctx.textAlign='center';ctx.fillStyle='#ff8a8a';ctx.font='11px system-ui';ctx.fillText('Te faltan '+(FRAG.cost-fragBank)+' fragmentos',FRAG_AGAIN.x+FRAG_AGAIN.w/2,FRAG_AGAIN.y-8)}
  ctx.restore()}
 else{ctx.save();ctx.globalAlpha=0.5*fa;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#cfc4ee';ctx.font='12px system-ui';ctx.fillText('Clic o Enter para saltar',W/2,H-24);ctx.restore()}
 ctx.restore()}
