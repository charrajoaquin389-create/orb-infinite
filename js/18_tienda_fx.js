// ---- TIENDA: límite de 2 reliquias equipadas, slots de inventario y animaciones de compra / equipado ----
// Reglas: solo se pueden llevar EQUIP_MAX (2) reliquias equipadas a la vez (shopData.rel, js/10). Los cosméticos no cuentan.
// Pestaña «Inventario» (INV_TAB): 2 slots grandes arriba + lista de reliquias que ya compraste. Los 2 slots pequeños junto a la billetera se ven en todas las pestañas.
// Animaciones (shopFx): compra = monedas que vuelan de la billetera al ítem + destello + sello «¡COMPRADO!»; equipar = el icono vuela a su slot y lo hace «latir»;
// quitar = el icono sale del slot; slots llenos = los slots tiemblan en rojo + aviso. Se dibujan al final de drawShop (js/11) con drawShopFx().
// Se engancha en: js/10 (shopAct, shopItems, chestApply) · js/11 (drawShop) · js/08 (clic) · js/02 (teclas).
const EQUIP_MAX=2,INV_TAB=3;
const shopFx=[];                                  // efectos activos {type,t0,dur,...}; t0 puede estar en el futuro (retraso)
let shopWalletShown=null,shopWalletLast=0;        // saldo mostrado (baja animado) y último frame dibujado
let shopShakeT=-9;                                 // inicio del temblor de slots
const shopSlotPop=[-9,-9];                         // instante en que cada slot «late»
const shopToastO={txt:'',col:'#ff8a8a',t:-9};
const fxNow=()=>performance.now()/1000;
const fxSnd=(f0,f1,d,v,type,delay)=>{if(sfxOk('shopfx',0))sfxTone(f0,f1,d,v,type||'sine',delay||0)};
const EQ_HUD=i=>({x:668+i*48,y:28,w:42,h:42}),INV_SLOT=i=>({x:232+i*204,y:140,w:192,h:96});
const slotRect=i=>shopTab===INV_TAB?INV_SLOT(i):EQ_HUD(i);
const rectC=R=>({x:R.x+R.w/2,y:R.y+R.h/2});
const prevC=()=>rectC(SHOP_PREV),WALLET_C={x:W-196+28,y:26+23};
const shopRelFull=()=>shopData.rel.length>=EQUIP_MAX;
const shopRelList=()=>SHOP_ITEMS.filter(i=>i.tab==='relic'&&shopOwn(i.id)).sort((a,b)=>{const ea=shopData.rel.indexOf(a.id),eb=shopData.rel.indexOf(b.id);return(ea<0?9:ea)-(eb<0?9:eb)}); // equipadas primero
function shopFxAdd(o){if(o.t0===undefined)o.t0=fxNow();if(shopFx.length>160)shopFx.shift();shopFx.push(o);return o}
function shopToast(txt,col){shopToastO.txt=txt;shopToastO.col=col||'#ff8a8a';shopToastO.t=fxNow()}
const bez=(a,c,b,t)=>({x:(1-t)*(1-t)*a.x+2*(1-t)*t*c.x+t*t*b.x,y:(1-t)*(1-t)*a.y+2*(1-t)*t*c.y+t*t*b.y});

// ---------- acciones (las llama shopAct, js/10) ----------
// Intenta equipar: false si ya hay 2 reliquias (los slots tiemblan y sale un aviso)
function shopTryEquip(it,delay){
 const d=delay||0;
 if(it.tab==='relic'){
  if(shopData.rel.includes(it.id))return true;
  if(shopRelFull()){shopDeny('Ya llevas 2 reliquias equipadas. Quita una para equipar otra.');return false}
  shopData.rel.push(it.id);shopFxEquip(it,shopData.rel.length-1,d);return true;
 }
 shopData.kill=it.id;shopFxEquip(it,-1,d);return true;
}
function shopUnequip(it){
 if(it.tab==='relic'){const i=shopData.rel.indexOf(it.id);shopData.rel=shopData.rel.filter(x=>x!==it.id);if(i>=0)shopFxUnequip(it,i)}
 else shopData.kill=''
}
function shopDeny(msg){shopShakeT=fxNow();shopToast(msg);fxSnd(170,100,0.16,0.09,'square');fxSnd(150,90,0.14,0.07,'square',0.12)}
// Compra: monedas → ítem, destello, sello, y (si se equipó) el icono sigue hasta su slot
function shopFxBuy(it,equipped){
 const n=fxNow(),rc=SHOP_RAR[it.rar].c,P=prevC(),N=Math.min(14,6+Math.floor(it.price/8));
 shopFxAdd({type:'float',t0:n,dur:1.1,x:W-130,y:WALLET_C.y+44,txt:'-'+it.price,col:'#ff8a8a'}); // sale de debajo de la billetera
 shopFxAdd({type:'ring',t0:n,dur:0.45,x:WALLET_C.x+10,y:WALLET_C.y,r0:14,r1:46,col:'#ffd54a',glow:false,w:3});
 for(let i=0;i<N;i++){const t0=n+i*0.035,from={x:WALLET_C.x+(Math.random()-0.5)*20,y:WALLET_C.y+(Math.random()-0.5)*14},to={x:P.x+(Math.random()-0.5)*40,y:P.y+(Math.random()-0.5)*40};
  shopFxAdd({type:'coin',t0,dur:0.5,from,to,ctrl:{x:(from.x+to.x)/2+(Math.random()-0.5)*120,y:Math.min(from.y,to.y)-30-Math.random()*70}});
  fxSnd(1500+Math.random()*500,2100,0.05,0.035,'sine',0.5+i*0.035)}
 const L=n+0.5+N*0.035; // momento en que llega la última moneda
 shopFxAdd({type:'ring',t0:L,dur:0.75,x:P.x,y:P.y,r0:20,r1:150,col:rc,glow:true,w:5});
 shopFxAdd({type:'ring',t0:L+0.08,dur:0.6,x:P.x,y:P.y,r0:10,r1:100,col:'#ffffff',glow:false,w:2});
 shopFxSparks(P.x,P.y,rc,22,L);
 shopFxAdd({type:'stamp',t0:L,dur:1.35,x:P.x,y:P.y+2,txt:'¡COMPRADO!',col:rc});
 shopFxAdd({type:'row',t0:L,dur:1.2,id:it.id,col:rc});
 fxSnd(660,990,0.12,0.07,'triangle',L-n);fxSnd(990,1480,0.2,0.07,'triangle',L-n+0.09);fxSnd(1320,1980,0.26,0.05,'sine',L-n+0.18);
 return L+0.75-n; // cuánto después empieza el vuelo al slot
}
// Equipar: el icono vuela del panel de detalle a su slot, y el slot late al recibirlo. slot=-1 → cosmético (solo destello)
function shopFxEquip(it,slot,delay){
 const n=fxNow()+(delay||0),P=prevC();
 if(slot<0){shopFxAdd({type:'ring',t0:n,dur:0.6,x:P.x,y:P.y,r0:20,r1:110,col:'#b46bff',glow:true,w:4});shopFxSparks(P.x,P.y,'#b46bff',14,n);fxSnd(500,900,0.1,0.06,'triangle',delay||0);return}
 const R=slotRect(slot),T=rectC(R),dur=0.55,rc=SHOP_RAR[it.rar].c,big=shopTab===INV_TAB;
 shopFxAdd({type:'fly',t0:n,dur,id:it.id,slot,from:P,to:T,ctrl:{x:(P.x+T.x)/2,y:Math.min(P.y,T.y)-70},s0:70,s1:big?58:30,out:false});
 shopSlotPop[slot]=n+dur;
 shopFxAdd({type:'ring',t0:n+dur,dur:0.6,x:T.x,y:T.y,r0:R.h*0.3,r1:R.h*1.1,col:rc,glow:true,w:4});
 shopFxSparks(T.x,T.y,rc,16,n+dur);
 fxSnd(420,760,0.09,0.06,'triangle',delay||0);fxSnd(760,1250,0.14,0.07,'sine',(delay||0)+dur-0.03);fxSnd(1250,1700,0.12,0.05,'triangle',(delay||0)+dur+0.05);
}
// Quitar: el icono sale del slot hacia el panel de detalle y se desvanece
function shopFxUnequip(it,slot){
 for(let i=shopFx.length-1;i>=0;i--)if(shopFx[i].type==='fly'&&shopFx[i].slot===slot&&!shopFx[i].out)shopFx.splice(i,1); // cancela un vuelo pendiente a ese slot
 const R=slotRect(slot),S=rectC(R),P=prevC(),n=fxNow();
 shopFxAdd({type:'fly',t0:n,dur:0.42,id:it.id,slot,from:S,to:P,ctrl:{x:(S.x+P.x)/2,y:Math.min(S.y,P.y)-40},s0:shopTab===INV_TAB?58:30,s1:50,out:true});
 shopFxSparks(S.x,S.y,'#9aa1b1',8,n);shopSlotPop[slot]=-9;
 fxSnd(700,320,0.12,0.055,'triangle');
}
function shopFxSparks(x,y,col,N,t0){
 const parts=[];for(let i=0;i<N;i++){const a=Math.random()*6.283;parts.push({a,v:50+Math.random()*110,s:2+Math.random()*3,g:40+Math.random()*60})}
 shopFxAdd({type:'spark',t0,dur:0.7,x,y,col,parts});
}
const fxPending=i=>shopFx.some(o=>o.type==='fly'&&!o.out&&o.slot===i&&fxNow()<o.t0+o.dur); // ¿el icono de este slot sigue en vuelo?

// ---------- saldo animado ----------
function shopWalletTxt(){
 const n=fxNow();
 if(shopWalletShown===null||n-shopWalletLast>0.4)shopWalletShown=coinBank; // la tienda se acaba de abrir: sin animar
 const dt=Math.min(0.05,n-shopWalletLast);shopWalletLast=n;
 // al comprar, el saldo baja cuando las monedas ya salieron (no de golpe); al ganar monedas sube con suavidad
 shopWalletShown+=(coinBank-shopWalletShown)*Math.min(1,dt*7);if(Math.abs(coinBank-shopWalletShown)<0.5)shopWalletShown=coinBank;
 return Math.round(shopWalletShown).toLocaleString('es-AR');
}

// ---------- slots ----------
function drawSlot(R,i,big){
 const n=fxNow(),id=shopData.rel[i],it=id?shopItemById(id):null,age=n-shopShakeT,shake=age<0.45?Math.sin(age*70)*6*(1-age/0.45):0,red=age<0.45?1-age/0.45:0;
 const pop=n>=shopSlotPop[i]?Math.max(0,1-(n-shopSlotPop[i])/0.4):0,sc=1+0.16*pop*Math.sin(pop*Math.PI),hov=inR(R),rc=it?SHOP_RAR[it.rar].c:'#ffffff';
 const cx=R.x+R.w/2+shake,cy=R.y+R.h/2;
 ctx.save();ctx.translate(cx,cy);ctx.scale(sc,sc);ctx.translate(-R.w/2,-R.h/2);
 ctx.beginPath();ctx.roundRect(0,0,R.w,R.h,big?14:9);
 ctx.fillStyle=it?'rgba(255,255,255,'+(hov?0.09:0.06)+')':'rgba(255,255,255,'+(hov?0.05:0.025)+')';ctx.fill();
 if(it&&pop>0){ctx.save();ctx.shadowColor=rc;ctx.shadowBlur=24*pop;ctx.strokeStyle=rc;ctx.lineWidth=2;ctx.stroke();ctx.restore()}
 if(red>0){ctx.strokeStyle='rgba(255,90,90,'+red+')';ctx.lineWidth=2.5}
 else if(it){ctx.strokeStyle=rc;ctx.lineWidth=big?1.8:1.4}
 else{ctx.setLineDash([6,5]);ctx.strokeStyle='rgba(255,255,255,.2)';ctx.lineWidth=1.3}
 ctx.stroke();ctx.setLineDash([]);
 if(it&&!fxPending(i)){
  if(big){const is=64;ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.roundRect(14,16,is,is,10);ctx.fill();shopIcon(it,14+is/2,16+is/2,is);
   ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 14px system-ui';wrapLines(it.name,R.w-100).slice(0,2).forEach((l,k)=>ctx.fillText(l,90,30+k*17));
   ctx.fillStyle=hov?'#ffb0b0':'#3fe08a';ctx.font='bold 10px system-ui';ctx.fillText(hov?'✕ CLIC PARA QUITAR':'● EQUIPADO',90,R.h-24);
   ctx.fillStyle='#6f7689';ctx.font='bold 9px system-ui';ctx.fillText('SLOT '+(i+1),90,R.h-10)}
  else shopIcon(it,R.w/2,R.h/2,R.w-8);
 }else if(!it){
  ctx.textAlign='center';ctx.textBaseline='middle';
  if(big){ctx.fillStyle='rgba(255,255,255,.22)';ctx.font='bold 34px system-ui';ctx.fillText('+',R.w/2,R.h/2-8);ctx.fillStyle='#6f7689';ctx.font='bold 11px system-ui';ctx.fillText('SLOT '+(i+1)+' · VACÍO',R.w/2,R.h/2+22)}
  else{ctx.fillStyle='rgba(255,255,255,.2)';ctx.font='bold 18px system-ui';ctx.fillText('+',R.w/2,R.h/2+1)}
 }
 ctx.restore();
}
// 2 slots pequeños junto a la billetera: visibles en todas las pestañas (clic → abre el Inventario)
function drawEquipHud(){
 const full=shopRelFull();
 ctx.textAlign='right';ctx.textBaseline='middle';ctx.font='bold 11px system-ui';ctx.fillStyle=full?'#ffd54a':'#8b93a6';
 ctx.fillText('EQUIPADAS '+shopData.rel.length+'/'+EQUIP_MAX,EQ_HUD(0).x-12,49);
 for(let i=0;i<EQUIP_MAX;i++)drawSlot(EQ_HUD(i),i,false);
}
// pestaña Inventario: slots grandes + mensaje si no hay nada comprado
function drawInvSlots(){
 for(let i=0;i<EQUIP_MAX;i++)drawSlot(INV_SLOT(i),i,true);
 ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#7d8598';ctx.font='bold 11px system-ui';ctx.fillText('TUS RELIQUIAS',232,247);
 if(!shopItems().length){ctx.textAlign='center';ctx.fillStyle='#5c6478';ctx.font='13px system-ui';ctx.fillText('Aún no tienes reliquias. Cómpralas en la pestaña Reliquias.',430,320)}
}
// clic en un slot del inventario (lo quita) o en los slots pequeños (abren el Inventario). true si lo manejó
function shopSlotClick(){
 if(shopTab===INV_TAB){for(let i=0;i<EQUIP_MAX;i++)if(inR(INV_SLOT(i))){const id=shopData.rel[i],it=id&&shopItemById(id);if(it){shopUnequip(it);saveShop()}return true}}
 else for(let i=0;i<EQUIP_MAX;i++)if(inR(EQ_HUD(i))){shopTab=INV_TAB;shopSel=0;shopTop=0;return true}
 return false;
}

// ---------- dibujo de todos los efectos (encima de la tienda) ----------
function drawShopFx(){
 const n=fxNow();ctx.save();
 for(let i=shopFx.length-1;i>=0;i--){const o=shopFx[i],a=n-o.t0;
  if(a>o.dur){shopFx.splice(i,1);continue}
  if(a<0)continue;const k=a/o.dur,e=k*k*(3-2*k);
  if(o.type==='coin'){const p=bez(o.from,o.ctrl,o.to,e);ctx.globalAlpha=Math.min(1,k*10)*(k>0.9?(1-k)/0.1:1);coinIcon(p.x,p.y,11-3*k,Math.max(0.25,Math.abs(Math.cos(a*16))))}
  else if(o.type==='ring'){const r=o.r0+(o.r1-o.r0)*(1-Math.pow(1-k,3));ctx.globalAlpha=1-k;
   if(o.glow){const g=ctx.createRadialGradient(o.x,o.y,0,o.x,o.y,r);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(0.7,o.col+'22');g.addColorStop(1,o.col+'00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(o.x,o.y,r,0,7);ctx.fill()}
   ctx.strokeStyle=o.col;ctx.lineWidth=o.w*(1-k)+0.5;ctx.beginPath();ctx.arc(o.x,o.y,r,0,7);ctx.stroke()}
  else if(o.type==='spark'){for(const q of o.parts){const d=q.v*(1-Math.pow(1-k,2)),x=o.x+Math.cos(q.a)*d,y=o.y+Math.sin(q.a)*d+q.g*k*k;ctx.globalAlpha=1-k;ctx.fillStyle=o.col;ctx.beginPath();ctx.arc(x,y,q.s*(1-k*0.6),0,7);ctx.fill();ctx.fillStyle='#fff';ctx.globalAlpha=(1-k)*0.8;ctx.beginPath();ctx.arc(x,y,q.s*0.4,0,7);ctx.fill()}}
  else if(o.type==='stamp'){const pk=Math.min(1,a/0.28),sc=0.4+0.6*easeBack(pk)+0.05*Math.sin(a*8)*(1-k),al=Math.min(1,a/0.08)*(k>0.75?(1-k)/0.25:1);
   ctx.save();ctx.globalAlpha=al;ctx.translate(o.x,o.y);ctx.rotate(-0.14);ctx.scale(sc,sc);ctx.font='26px '+FONT_TITLE;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
   const w=ctx.measureText(o.txt).width+30;ctx.fillStyle='rgba(6,8,17,.82)';ctx.beginPath();ctx.roundRect(-w/2,-22,w,44,8);ctx.fill();ctx.strokeStyle=o.col;ctx.lineWidth=3;ctx.stroke();
   ctx.shadowColor=o.col;ctx.shadowBlur=14;ctx.fillStyle=o.col;ctx.fillText(o.txt,0,2);ctx.restore()}
  else if(o.type==='float'){ctx.globalAlpha=k<0.7?1:(1-k)/0.3;ctx.font='bold 20px system-ui';ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeStyle='rgba(8,10,22,.9)';const fy=o.y+14-34*(1-Math.pow(1-k,2));ctx.strokeText(o.txt,o.x,fy);ctx.fillStyle=o.col;ctx.fillText(o.txt,o.x,fy)}
  else if(o.type==='fly'){const it=shopItemById(o.id);if(!it)continue;const p=bez(o.from,o.ctrl,o.to,e),s=o.s0+(o.s1-o.s0)*e;
   ctx.globalAlpha=o.out?1-k:Math.min(1,k*8);ctx.save();ctx.shadowColor=SHOP_RAR[it.rar].c;ctx.shadowBlur=18*(1-k*0.5);shopIcon(it,p.x,p.y,s);ctx.restore()}
  else if(o.type==='row'){const idx=shopItems().findIndex(m=>m.id===o.id);if(idx<shopTop||idx>=shopTop+shopVis())continue;const R=SHOP_ROW_R(idx);
   ctx.globalAlpha=(1-k)*0.9;ctx.strokeStyle=o.col;ctx.lineWidth=3;ctx.shadowColor=o.col;ctx.shadowBlur=16;ctx.beginPath();ctx.roundRect(R.x,R.y,R.w,R.h,12);ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle=o.col;ctx.globalAlpha=(1-k)*0.12;ctx.fill()}
  ctx.globalAlpha=1;
 }
 // aviso (slots llenos, etc.)
 const ta=n-shopToastO.t;
 if(ta<2.6){const al=Math.min(1,ta/0.15)*(ta>2.2?(2.6-ta)/0.4:1),y=H-44+(1-Math.min(1,ta/0.15))*10;ctx.globalAlpha=al;ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
  const w=ctx.measureText(shopToastO.txt).width+36;ctx.fillStyle='rgba(12,14,26,.94)';ctx.beginPath();ctx.roundRect(W/2+100-w/2,y-16,w,32,16);ctx.fill();ctx.strokeStyle=shopToastO.col;ctx.lineWidth=1.5;ctx.stroke();ctx.fillStyle=shopToastO.col;ctx.fillText(shopToastO.txt,W/2+100,y+1)}
 ctx.restore();
}
