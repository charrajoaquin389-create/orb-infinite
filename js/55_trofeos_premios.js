// ================= PREMIOS DEL CAMINO DE TROFEOS =================
// Tocás/clic en el cartel «CAMINO DE TROFEOS» del lobby → panel con los 5 premios (uno por hito de TROPHY.steps). Cada uno se reclama una sola vez.
// Se engancha envolviendo drawMenu, menuClick, trailStep y trailDraw (no toca otros archivos). Los premios están en TR_PREMIOS.
const TR_PREMIOS=[ // mismo orden que TROPHY.steps (10, 25, 50, 100, 200)
 {k:'coin',v:250,txt:'250 monedas'},
 {k:'frag',v:20,txt:'20 fragmentos'},
 {k:'coin',v:800,txt:'800 monedas'},
 {k:'hero',v:60,txt:'Un héroe al azar'}, // v: fragmentos si ya los tenés todos
 {k:'trail',txt:'Estela de campeón'}];
const TRC_KEY='orbArena.trophyClaims.v1';
let trClaims=(()=>{try{const a=JSON.parse(localStorage.getItem(TRC_KEY));return Array.isArray(a)?a.filter(Number.isInteger):[]}catch(e){return[]}})();
let trOpen=false,trMsg='';
const trPending=()=>!devOn&&TROPHY.steps.some((s,i)=>trTotal()>=s&&!trClaims.includes(i));

// ---------- la estela exclusiva (no se vende ni sale en cofres: solo existe cuando la ganaste) ----------
const CHAMP={id:'tr_champ',tab:'cosm',slot:'trail',name:'Estela de campeón',kind:'Estela exclusiva',rar:'leg',price:0,neu:true,short:'Oro y estrellas. Se gana con 200 trofeos.',desc:['Una cinta de oro con estrellas.','Premio del Camino de trofeos:','no se puede comprar.']};
function champGive(){
 if(!SHOP_ITEMS.includes(CHAMP)){const at=SHOP_ITEMS.findIndex(i=>i.tab==='chest');SHOP_ITEMS.splice(at<0?SHOP_ITEMS.length:at,0,CHAMP)}
 if(!shopData.own.includes(CHAMP.id)){shopData.own.push(CHAMP.id);saveShop()}}
if(trClaims.includes(4))champGive();
const _trailStepC=trailStep;
trailStep=function(s,kind,x,y,dt,moving){
 _trailStepC(s,kind,x,y,dt,moving);
 if(kind==='tr_champ')while(moving&&s.acc>=0.03){s.acc-=0.03;s.p.push({x:x+rnd(-13,13),y:y+rnd(-8,14),vx:rnd(-22,22),vy:rnd(-40,6),t:0,max:0.8,r:rnd(3,8),ph:rnd(0,TAU)})}
};
const _trailDrawC=trailDraw;
trailDraw=function(s,kind){
 if(kind!=='tr_champ')return _trailDrawC(s,kind);
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap=ctx.lineJoin='round';
 if(s.h.length>1)for(const[w,c]of[[17,'rgba(255,170,30,.16)'],[9,'rgba(255,205,60,.35)'],[3,'rgba(255,246,190,.8)']]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();s.h.forEach((q,i)=>ctx[i?'lineTo':'moveTo'](q.x,q.y));ctx.stroke()}
 for(const q of s.p){const k=clamp01(1-q.t/q.max),tw=0.65+0.35*Math.sin(q.ph+q.t*18);glow(q.x,q.y,q.r*2.4*k,'255,190,40',0.5*k);star4(q.x,q.y,q.r*1.5*tw,k)}
 ctx.restore()};

// ---------- reclamar ----------
function trClaim(i){
 if(devOn){trMsg='En modo pruebas no se reclaman premios.';return}
 if(trClaims.includes(i)||trTotal()<TROPHY.steps[i])return;
 const p=TR_PREMIOS[i];
 trClaims.push(i);try{localStorage.setItem(TRC_KEY,JSON.stringify(trClaims))}catch(e){}
 if(p.k==='coin'){coinBank+=p.v;saveCoins();trMsg='¡Ganaste '+p.v+' monedas!'}
 else if(p.k==='frag'){fragBank+=p.v;fragSave();trMsg='¡Ganaste '+p.v+' fragmentos! Alcanza para un cofre.'}
 else if(p.k==='hero'){const libres=KEYS.filter(id=>!heroHas(id));
  if(libres.length){const id=libres[Math.floor(Math.random()*libres.length)];heroBank.push(id);heroSave();trMsg='¡Desbloqueaste a '+CHARS[id].name+'!'}
  else{fragBank+=p.v;fragSave();trMsg='Ya tenés a todos: ganaste '+p.v+' fragmentos.'}}
 else{champGive();trMsg='¡Estela de campeón! Equipala en Tienda → Cosméticos.'}
 sfxCoin(3);sfxTone(520,1040,0.35,0.12,'triangle')}

// ---------- pantalla ----------
const TR_ROAD={x:14,y:14,w:286,h:60};
const trCard=i=>({x:W/2-424+i*172,y:150,w:160,h:270});
const trClose=()=>({x:W/2-95,y:486,w:190,h:46});
function trDrawPanel(){
 const t=performance.now()/1000,tot=trTotal();
 ctx.save();ctx.fillStyle='rgba(2,10,16,.97)';ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle='#fff';ctx.font='bold 30px system-ui';ctx.fillText('CAMINO DE TROFEOS',W/2,62);
 drawTrophyCup(W/2-52,104,0.9);ctx.fillStyle='#ffd54a';ctx.font='bold 20px system-ui';ctx.textAlign='left';ctx.fillText(tot+' trofeos',W/2-30,105);ctx.textAlign='center';
 TR_PREMIOS.forEach((p,i)=>{
  const r=trCard(i),cx=r.x+r.w/2,st=TROPHY.steps[i],got=trClaims.includes(i),can=!got&&tot>=st;
  ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,16);ctx.fillStyle=can?'rgba(255,213,74,.14)':'rgba(255,255,255,.045)';ctx.fill();
  ctx.strokeStyle=can?'#ffd54a':got?'rgba(63,224,138,.6)':'rgba(120,235,255,.25)';ctx.lineWidth=can?2.5+Math.sin(t*5):1.4;ctx.stroke();
  drawTrophyCup(cx-24,r.y+30,0.75);ctx.fillStyle='#fff';ctx.font='bold 20px system-ui';ctx.fillText(String(st),cx+12,r.y+31);
  const iy=r.y+110;ctx.save();if(!can&&!got)ctx.globalAlpha=0.55;
  if(p.k==='coin'){const n=p.v>500?3:1;for(let j=0;j<n;j++)coinIcon(cx+(j-(n-1)/2)*30,iy+(n>1&&j===1?-10:6),n>1?19:28,1)}
  else if(p.k==='frag')drawFragGem(cx,iy,28);
  else if(p.k==='hero'){ctx.fillStyle='#4a3a8c';ctx.beginPath();ctx.arc(cx,iy,32,0,7);ctx.fill();ctx.strokeStyle='#cdb8ff';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#fff';ctx.font='bold 34px system-ui';ctx.fillText('?',cx,iy+2)}
  else shopIcon(CHAMP,cx,iy,96);
  ctx.restore();
  ctx.fillStyle='#dfe8f5';ctx.font='bold 14px system-ui';upWrap(p.txt,r.w-20).forEach((l,k)=>ctx.fillText(l,cx,r.y+172+k*18));
  if(i===4){ctx.fillStyle='#ffb338';ctx.font='bold 11px system-ui';ctx.fillText('EXCLUSIVA',cx,r.y+206)}
  const by=r.y+r.h-44;ctx.beginPath();ctx.roundRect(r.x+14,by,r.w-28,32,8);ctx.fillStyle=can?'#ffd54a':'rgba(255,255,255,.07)';ctx.fill();
  ctx.fillStyle=can?'#2a1c00':got?'#3fe08a':'#8b93a6';ctx.font='bold 13px system-ui';ctx.fillText(can?'RECLAMAR':got?'✓ RECLAMADO':'Faltan '+(st-tot),cx,by+17)});
 if(trMsg){ctx.fillStyle='#ffe27a';ctx.font='bold 16px system-ui';ctx.fillText(trMsg,W/2,452)}
 ctx.fillStyle='#6f8f9a';ctx.font='12px system-ui';ctx.fillText('Los trofeos se ganan en Supervivencia normal: llegá a la oleada 4 o más.',W/2,556);
 pill(trClose(),'VOLVER','#ffffff',false,16);
 ctx.restore()}
const trFree=()=>scene==='menu'&&!playOpen&&!recOpen&&!achOpen&&!setOpen&&!shopOpen&&!besOpen;
const _drawMenuT=drawMenu;
drawMenu=function(){
 _drawMenuT();
 if(trPending()){const t=performance.now()/1000,x=TR_ROAD.x+TR_ROAD.w-2,y=TR_ROAD.y+2;
  ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ff4d5a';ctx.beginPath();ctx.arc(x,y,11+Math.sin(t*6)*1.5,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.font='bold 15px system-ui';ctx.fillText('!',x,y+1);
  ctx.textAlign='left';ctx.fillStyle='#ffd54a';ctx.font='bold 12px system-ui';ctx.fillText('¡Tocá para reclamar tu premio!',TR_ROAD.x+6,TR_ROAD.y+TR_ROAD.h+14);ctx.restore()}
 if(trOpen&&trFree())trDrawPanel()};
const _menuClickT=menuClick;
menuClick=function(){
 if(trOpen&&trFree()){if(inR(trClose())){trOpen=false;return}for(let i=0;i<TR_PREMIOS.length;i++)if(inR(trCard(i))){trClaim(i);return}return}
 if(trFree()&&inR(TR_ROAD)){trOpen=true;trMsg='';return}
 _menuClickT()};
addEventListener('keydown',e=>{if(!trOpen||!trFree()||e.code==='KeyF')return;e.preventDefault();e.stopImmediatePropagation();if(e.code==='Escape'||e.code==='Backspace'||e.code==='Enter')trOpen=false},true);
