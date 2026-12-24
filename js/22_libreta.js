// ================= LIBRETA MORTAL (reliquia 'notebook') =================
// Reliquia ACTIVA de la tienda. Al usarla (tecla G, o clic / toque en su icono del HUD) el juego se congela y aparece una pantalla
// con las especies de enemigos que hay vivas en la ronda (SIN jefes). Elegís una y se eliminan TODOS los de esa especie.
// Se puede usar una vez cada LBK.waves oleadas (en la zona de pruebas, que no tiene oleadas, cada LBK.cd segundos). Si cancelás con Esc no se gasta. Se reinicia en cada partida (reset() en js/01 → lbReset).
// Los enemigos mueren por el camino normal (puntos, XP, bajas, aura…): solo se les pone la vida a 0. Mitosis no se divide (e.noSplit, ver js/03).
// Hooks: js/01 reset · js/02 teclas/clic/toque · js/03 (lbTick) · js/07 (HUD) · js/10 (ítem y cofres) · js/11 (bucle: pausa y dibujo).
const LBK={waves:3,cd:60,hud:{y:148,w:190}};
let lb={cd:0,next:0,open:null,sel:0,t:0,mx:-1,my:-1};
const lbReset=()=>{lb={cd:0,next:0,open:null,sel:0,t:0,mx:-1,my:-1}};
const lbWait=()=>mode==='test'?Math.ceil(lb.cd):Math.max(0,lb.next-wave); // segundos (pruebas) u oleadas que faltan
const lbSp=e=>e.k==='mitosisMini'?'mitosis':e.k; // las divisiones de Mitosis cuentan como Mitosis
const LB_NAMES={aggro:'Agresivo',dodger:'Esquivador',static:'Muñeco',brood:'Cría',mspider:'Cría de araña'};
const lbName=k=>{const b=typeof BES!=='undefined'?BES.find(x=>x.k===k&&x.tab===0):null;return b?b.n:(LB_NAMES[k]||k)};
const lbElig=e=>e.health.alive&&!e.exploded&&!e.t.boss&&!e.bo&&!e.t.immortal;
function lbList(){const m=new Map();for(const e of enemies){if(!lbElig(e))continue;const k=lbSp(e);let s=m.get(k);if(!s){s={k,n:lbName(k),color:ENEMIES[k]?ENEMIES[k].color:e.color,r:ENEMIES[k]?ENEMIES[k].r:e.r,count:0};m.set(k,s)}s.count++}
 return[...m.values()].sort((a,b)=>b.count-a.count||a.n.localeCompare(b.n))}
function lbTick(dt){if(lb.cd>0)lb.cd=Math.max(0,lb.cd-dt)}
function lbTry(){
 if(!relicOn('notebook')||scene!=='play'||paused||over||upOffer||lb.open||!player||!player.health.alive||cdFrozen())return;
 if(lbWait()>0){if(sfxOk('shopno',150))sfxTone(150,90,0.14,0.08,'square');return}
 const L=lbList();
 if(!L.length){banner={t:1.6,max:1.6,text:'LA LIBRETA NO ENCUENTRA ENEMIGOS',col:'#9aa3b8'};return}
 lb.open=L;lb.sel=0;lb.t=0;lb.mx=-1;mouse.down=false;for(const k in keys)keys[k]=false;tjReset();
 if(sfxOk('lbopen',100)){sfxTone(220,140,0.3,0.06,'triangle');sfxTone(660,330,0.25,0.04,'sine',0.08)}}
function lbPick(i){
 if(!lb.open||i<0||i>=lb.open.length)return;const s=lb.open[i];let n=0;
 for(const e of enemies){if(!lbElig(e)||lbSp(e)!==s.k)continue;n++;e.noSplit=true;e.health.hp=0;
  rings.push({x:e.x,y:e.y,t:0,max:0.55,r0:e.r,r1:e.r+70,col:'180,107,255',w:5});burst(e.x,e.y,'#b46bff',10);burst(e.x,e.y,'#14101c',8)}
 lb.open=null;if(mode==='test')lb.cd=LBK.cd;else lb.next=wave+LBK.waves;shake=Math.max(shake,10);hitStop=Math.max(hitStop,0.1);flashT=Math.max(flashT,0.2);
 banner={t:2.2,max:2.2,text:'LIBRETA MORTAL · '+s.n.toUpperCase()+' ×'+n,col:'#b46bff'};
 if(sfxOk('lbkill',100)){sfxTone(520,60,0.5,0.07,'sawtooth');sfxTone(1200,300,0.3,0.04,'triangle',0.05)}}
// ---- pantalla de elección ----
function lbLayout(n){const cols=n<=3?n:n<=8?4:5,rows=Math.ceil(n/cols),cw=Math.min(200,(W-80-(cols-1)*14)/cols),ch=rows>3?84:104;return{cols,rows,cw,ch}}
function lbR(i,n){const L=lbLayout(n),c=i%L.cols,r=Math.floor(i/L.cols),inRow=Math.min(L.cols,n-r*L.cols),x0=(W-(inRow*L.cw+(inRow-1)*14))/2,y0=150+(r)*(L.ch+14);return{x:x0+c*(L.cw+14),y:y0,w:L.cw,h:L.ch}}
const LB_CANCEL={x:W/2-80,y:548,w:160,h:36};
function lbClick(){if(!lb.open||lb.t<0.2)return;if(inR(LB_CANCEL)){lb.open=null;return}for(let i=0;i<lb.open.length;i++)if(inR(lbR(i,lb.open.length))){lbPick(i);return}}
function lbKey(e){const n=lb.open.length,L=lbLayout(n);e.preventDefault();
 if(e.code==='Escape'||e.code==='KeyG'){if(!e.repeat)lb.open=null;return}
 if(e.code==='ArrowLeft'||e.code==='KeyA')lb.sel=(lb.sel+n-1)%n;
 else if(e.code==='ArrowRight'||e.code==='KeyD')lb.sel=(lb.sel+1)%n;
 else if(e.code==='ArrowUp'||e.code==='KeyW')lb.sel=lb.sel-L.cols>=0?lb.sel-L.cols:lb.sel;
 else if(e.code==='ArrowDown'||e.code==='KeyS')lb.sel=lb.sel+L.cols<n?lb.sel+L.cols:lb.sel;
 else if(e.code==='Enter'||e.code==='Space'){if(lb.t>0.2)lbPick(lb.sel)}
 else{const m=/^(Digit|Numpad)([1-9])$/.exec(e.code);if(m&&+m[2]<=n&&lb.t>0.2)lbPick(+m[2]-1)}}
function drawLb(dt){
 lb.t+=dt;const L=lb.open,n=L.length;
 if(mouse.x!==lb.mx||mouse.y!==lb.my){lb.mx=mouse.x;lb.my=mouse.y;for(let i=0;i<n;i++)if(inR(lbR(i,n)))lb.sel=i}
 ctx.save();ctx.fillStyle='rgba(6,4,12,.86)';ctx.fillRect(0,0,W,H);
 const g=ctx.createRadialGradient(W/2,H/2,40,W/2,H/2,520);g.addColorStop(0,'rgba(120,60,200,.18)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 drawLibretaIcon(W/2-190,64,46,lb.t);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 32px system-ui';ctx.save();ctx.shadowColor='#8a3dff';ctx.shadowBlur=18;ctx.fillText('LIBRETA MORTAL',W/2+10,60);ctx.restore();
 ctx.fillStyle='#a79cc4';ctx.font='14px system-ui';ctx.fillText('Elegí una especie: se eliminan TODOS los de esa especie de esta ronda. Los jefes no cuentan.',W/2,102);
 ctx.fillStyle='#6f6890';ctx.font='12px system-ui';ctx.fillText('Clic, flechas + Enter, o teclas 1–'+Math.min(9,n)+' · Esc cancela (no gasta la libreta)',W/2,124);
 L.forEach((s,i)=>{const R=lbR(i,n),sel=i===lb.sel,e=1-Math.pow(1-Math.max(0,Math.min(1,(lb.t-i*0.04)/0.25)),3),cx=R.x+R.w/2;
  ctx.save();ctx.globalAlpha=e;ctx.translate(0,(sel?-5:0)+(1-e)*18);
  ctx.beginPath();ctx.roundRect(R.x,R.y,R.w,R.h,14);ctx.fillStyle='#120e1c';ctx.fill();
  const gg=ctx.createLinearGradient(0,R.y,0,R.y+R.h);gg.addColorStop(0,sel?'rgba(150,80,255,.32)':'rgba(150,80,255,.1)');gg.addColorStop(1,'rgba(150,80,255,0)');ctx.fillStyle=gg;ctx.fill();
  ctx.save();ctx.shadowColor=sel?'#b46bff':s.color;ctx.shadowBlur=sel?22:6;ctx.lineWidth=sel?3:1.6;ctx.strokeStyle=sel?'#c79bff':'rgba(255,255,255,.22)';ctx.stroke();ctx.restore();
  const orR=Math.min(26,Math.max(12,s.r*0.85)),oy=R.y+R.h*0.38;
  const og=ctx.createRadialGradient(cx-orR*0.3,oy-orR*0.3,2,cx,oy,orR);og.addColorStop(0,'#fff');og.addColorStop(0.25,s.color);og.addColorStop(1,'rgba(0,0,0,.55)');ctx.fillStyle=og;ctx.beginPath();ctx.arc(cx,oy,orR,0,7);ctx.fill();
  if(sel){ctx.strokeStyle='#ff4d6a';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(cx-orR*0.7,oy-orR*0.7);ctx.lineTo(cx+orR*0.7,oy+orR*0.7);ctx.moveTo(cx+orR*0.7,oy-orR*0.7);ctx.lineTo(cx-orR*0.7,oy+orR*0.7);ctx.stroke()}
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 15px system-ui';ctx.fillText(s.n,cx,R.y+R.h-30);
  ctx.fillStyle=sel?'#e0c8ff':'#8f86ad';ctx.font='bold 12px system-ui';ctx.fillText('×'+s.count+(i<9?'   ['+(i+1)+']':''),cx,R.y+R.h-12);
  ctx.restore()});
 pill(LB_CANCEL,'CANCELAR','#ffffff',false,14,1);
 ctx.restore()}
// ---- HUD ----
const LB_HUD=()=>({x:cfg.touch?64:14,y:LBK.hud.y,w:LBK.hud.w,h:26});
const lbHudHit=(x,y)=>{if(!relicOn('notebook')||scene!=='play'||!player)return false;const r=LB_HUD();return x>=r.x-8&&x<=r.x+r.w+8&&y>=r.y-6&&y<=r.y+r.h+6};
function lbHudClick(){if(lbHudHit(mouse.x,mouse.y)){lbTry();return true}return false}
function drawLbHud(){
 if(!relicOn('notebook')||!player||scene!=='play')return;const r=LB_HUD(),w=lbWait(),rdy=w<=0;
 ctx.save();ctx.fillStyle='rgba(10,12,18,.6)';ctx.beginPath();ctx.roundRect(r.x-6,r.y-3,r.w,r.h,8);ctx.fill();
 if(rdy){ctx.strokeStyle='rgba(180,107,255,'+(0.45+0.25*Math.sin(performance.now()/260))+')';ctx.lineWidth=1.5;ctx.stroke()}
 ctx.globalAlpha=rdy?1:0.55;drawLibretaIcon(r.x+14,r.y+10,22,0);ctx.globalAlpha=1;
 ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='bold 12px system-ui';
 ctx.fillStyle=rdy?'#d9b8ff':'#9aa3b8';ctx.fillText(rdy?(cfg.touch?'Libreta lista · tocá':'Libreta lista · [G]'):'Libreta · '+w+(mode==='test'?' s':w===1?' oleada':' oleadas'),r.x+34,r.y+11);
 if(!rdy){ctx.fillStyle='rgba(180,107,255,.75)';ctx.fillRect(r.x-2,r.y+20,(r.w-8)*(1-w/(mode==='test'?LBK.cd:LBK.waves)),2)}
 ctx.restore()}
// ---- icono (se dibuja con código, sin imagen) ----
function drawLibretaIcon(cx,cy,s,t){
 ctx.save();ctx.translate(cx,cy+Math.sin(t*2.2)*s*0.02);ctx.rotate(-0.12+Math.sin(t*1.3)*0.03);const w=s*0.7,h=s*0.9;
 ctx.shadowColor='#8a3dff';ctx.shadowBlur=s*0.18;
 ctx.fillStyle='#d8d2c4';ctx.beginPath();ctx.roundRect(-w/2+w*0.06,-h/2+h*0.03,w,h,s*0.04);ctx.fill(); // páginas
 ctx.fillStyle='#0b0912';ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,s*0.05);ctx.fill();ctx.shadowBlur=0; // tapa
 ctx.fillStyle='#1e1830';ctx.fillRect(-w/2,-h/2,w*0.12,h); // lomo
 ctx.strokeStyle='#b46bff';ctx.lineWidth=Math.max(1,s*0.025);ctx.strokeRect(-w/2+w*0.2,-h/2+h*0.1,w*0.7,h*0.8);
 const kx=w*0.07,ky=-h*0.06,k=s*0.16; // calavera
 ctx.fillStyle='#efe6ff';ctx.beginPath();ctx.arc(kx,ky,k,0,7);ctx.fill();ctx.fillRect(kx-k*0.5,ky+k*0.6,k,k*0.8);
 ctx.fillStyle='#0b0912';ctx.beginPath();ctx.arc(kx-k*0.36,ky,k*0.26,0,7);ctx.arc(kx+k*0.36,ky,k*0.26,0,7);ctx.fill();
 ctx.fillRect(kx-k*0.18,ky+k*0.75,k*0.1,k*0.5);ctx.fillRect(kx+k*0.08,ky+k*0.75,k*0.1,k*0.5);
 ctx.fillStyle='#c81e4a';ctx.fillRect(w*0.2,h/2-h*0.02,w*0.1,h*0.14); // marcapáginas
 ctx.restore()}
