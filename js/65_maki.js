/* Maki: Instinto Celestial (esquive perfecto con la Embestida, tajos que cortan proyectiles)
   y Despertar con 3 cargas de Embestida (patea el aire). */
(()=>{
const CARGAS=3,RECARGA=1.8; // cargas y segundos por carga ya despierta
CHARS.maki.melee.ult.perHit=0.66; // antes 0.33: de ~300 golpes a ~150
const TAJOS=[CHARS.maki.melee,MAKI_AW_MELEE].map(c=>[c,c.dmg]);
const _hurt=hurtPlayer,_dash=startMakiDash,_up=updateSword,_btn=drawMakiButton;
function esquive(){const m=player.mk;if(m.esq)return;m.esq=true;m.crit=true;m.cd=0;
 if(mkAw())m.ch=Math.min(CARGAS,m.ch+1);
 banner={t:0.7,max:0.7,text:'¡INSTINTO!',col:'#ffb1c1'};
 rings.push({x:player.x,y:player.y,t:0,max:0.3,r0:player.r,r1:90,col:'255,225,232',w:5})}
hurtPlayer=function(n,src,own){if(player.mk&&player.mk.t>0){esquive();return}return _hurt(n,src,own)};
startMakiDash=function(){const m=player.mk;if(!m||!player.health.alive)return;
 const aw=mkAw();if(aw){if(m.ch===undefined)m.ch=CARGAS;if(m.ch<=0)return;m.cd=0}
 if(m.cd>0)return;_dash();m.esq=false;
 if(aw){m.ch--;m.cd=m.ch>0?0:RECARGA-(m.rech||0)}};
updateSword=function(dt){const m=player.mk,s=player.sw;if(!m||!s)return _up(dt);
 const antes=s.state;for(const[c,d]of TAJOS)c.dmg=(m.nube?d*1.25:d)*(m.crit?2:1);
 _up(dt);for(const[c,d]of TAJOS)c.dmg=d;
 if(antes==='strike'&&s.state!=='strike'&&s.hit.size)m.crit=false; // el tajo doble se gasta al conectar
 const c=meleeC();
 for(let i=ebullets.length-1;i>=0;i--){const b=ebullets[i],dx=b.x-player.x,dy=b.y-player.y,d=Math.hypot(dx,dy);
  const roza=m.t>0&&d<player.r+b.r+26, corta=s.state==='strike'&&d<c.len+b.r&&Math.abs(angDiff(Math.atan2(dy,dx)-s.center))<c.arc/2+0.25;
  if(roza||corta){if(roza)esquive();burst(b.x,b.y,'#ffe1e8',4);ebullets.splice(i,1)}}
 if(m.crit&&Math.random()<dt*30)parts.push({x:player.x+(Math.random()-0.5)*40,y:player.y+(Math.random()-0.5)*40,vx:0,vy:-60,t:0.4,max:0.4,color:'#fff',s:3});
 if(mkAw()){if(m.ch===undefined)m.ch=CARGAS;
  if(m.ch<CARGAS){m.rech=(m.rech||0)+dt;if(m.rech>=RECARGA){m.rech=0;m.ch++}}else m.rech=0;
  m.cd=m.ch>0?0:RECARGA-m.rech}};
drawMakiButton=function(cx,cy,r,pressed){_btn(cx,cy,r,pressed);if(!mkAw())return;const n=player.mk.ch===undefined?CARGAS:player.mk.ch;
 for(let i=0;i<CARGAS;i++){ctx.fillStyle=i<n?'#ff7d9a':'rgba(255,255,255,.2)';ctx.beginPath();ctx.arc(cx+(i-1)*12,cy-r-8,4.5,0,7);ctx.fill()}};
})();
/* Ulti: escena corta en el juego (Mai le deja la espada → Maki corta todo → Despertar). Reemplaza al video. */
(()=>{
const DUR=1.6,CORTE=1.1; // el mundo queda quieto hasta CORTE
let fx=null;const _upd=update,_draw=draw,k=(a,b)=>Math.max(0,Math.min(1,(fx.t-a)/(b-a)));
window.startMakiUltimate=function(){
 if(!player||!player.mk||!player.sw||scene!=='play'||paused||over||mkAw()||(fx&&fx.p===player)||player.sw.ult.charge<CHARS.maki.melee.ult.max)return false;
 player.sw.ult.charge=0;fx={p:player,t:0,hecho:false};
 try{makiSong.currentTime=0;makiSongOn=true;makiSong.play().catch(()=>{})}catch(e){}
 return true};
update=function(dt){if(fx&&fx.p!==player)fx=null;
 if(fx){fx.t+=dt;if(!fx.hecho){if(fx.t<CORTE)return;fx.hecho=true;makiAwaken()}if(fx.t>=DUR)fx=null}
 return _upd(dt)};
function texto(t,y,size,a,col){ctx.globalAlpha=a;ctx.font='900 '+size+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=size/8;ctx.strokeStyle='#14040a';ctx.strokeText(t,W/2,y);ctx.fillStyle=col;ctx.fillText(t,W/2,y);ctx.globalAlpha=1}
draw=function(){_draw();if(!fx||fx.p!==player)return;
 const px=player.x-cam.x,py=player.y-cam.y;ctx.save();ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);
 if(!fx.hecho){
  ctx.fillStyle='rgba(8,2,6,'+0.9*k(0,0.25)+')';ctx.fillRect(0,0,W,H);
  ctx.save();ctx.translate(-cam.x,-cam.y);orb(player,1);ctx.restore();
  const v=k(0.05,0.5),lx=px+90*(1-v),ly=py-110*(1-v); // la luz de Mai se acerca a Maki
  const g=ctx.createRadialGradient(lx,ly,0,lx,ly,50);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,125,154,0)');
  ctx.globalAlpha=1-k(0.5,0.75);ctx.fillStyle=g;ctx.beginPath();ctx.arc(lx,ly,50,0,7);ctx.fill();ctx.globalAlpha=1;
  texto('Mai…',py+70,22,k(0.1,0.3)*(1-k(0.55,0.7)),'#ffe1e8');
  if(fx.t>0.5)drawAwSword(px,py,-Math.PI/2,70+190*k(0.5,0.85),1,false);
  texto('DESTRUIRLO TODO',H*0.8,Math.min(54,W/13)*(1.5-0.5*k(0.65,0.8)),k(0.65,0.75),'#ff7d9a');
 }else{
  const s=k(CORTE,DUR);ctx.fillStyle='rgba(255,235,240,'+0.75*Math.max(0,1-s*3)+')';ctx.fillRect(0,0,W,H);
  ctx.lineCap='round';for(let i=0;i<7;i++){const a=i*2.4+0.5,cx=W*(0.2+(i*0.37)%0.65),cy=H*(0.2+(i*0.53)%0.65),L=Math.hypot(W,H),dx=Math.cos(a)*L,dy=Math.sin(a)*L;
   for(const[w,col]of[[22*(1-s),'#d95478'],[6*(1-s),'#fff']]){ctx.lineWidth=w+0.1;ctx.strokeStyle=col;ctx.globalAlpha=1-s;ctx.beginPath();ctx.moveTo(cx-dx,cy-dy);ctx.lineTo(cx+dx,cy+dy);ctx.stroke()}}
 }
 ctx.restore()};
})();
/* Herramientas malditas: [2] alterna Naginata ⇄ Nube Juguetona, con un golpe de entrada */
(()=>{
const RECARGA=3;
const ARMAS=[CHARS.maki.melee,MAKI_AW_MELEE].map(c=>({c,len:c.len,as:c.as,arc:c.arc}));
const equipar=m=>{for(const a of ARMAS){a.c.len=m.nube?a.len*0.76:a.len;a.c.as=m.nube?a.as*0.74:a.as;a.c.arc=m.nube?a.arc*1.25:a.arc}};
function golpear(e,dmg){const d=e.health.damage(dmg);if(d>0){addDmg(e.x,e.y,d,'#ffd5df');burst(e.x,e.y,'#f46b91',6)}}
function empujar(e,dist){if(e.t.still)return;knock(e,e.x-player.x,e.y-player.y,e.bo?20:dist);if(!e.bo)e.nube=0.22}
function cambiar(){const m=player.mk;if(!m||m.cam>0||!player.health.alive)return;
 m.nube=!m.nube;m.cam=RECARGA;equipar(m);player.sw.state='idle';player.sw.t=0;
 const R=m.nube?115:150,col=m.nube?'255,70,70':'255,125,154';
 for(const e of enemies)if(e.health.alive&&Math.hypot(e.x-player.x,e.y-player.y)<R+e.r){golpear(e,m.nube?14:20);if(m.nube)empujar(e,120)}
 rings.push({x:player.x,y:player.y,t:0,max:0.3,r0:player.r,r1:R,col,w:8});shake=Math.max(shake,6);
 banner={t:0.7,max:0.7,text:m.nube?'NUBE JUGUETONA':'NAGINATA',col:'rgb('+col+')'}}
const _up=updateSword;
updateSword=function(dt){const m=player.mk,s=player.sw;if(!m||!s)return _up(dt);
 equipar(m);m.cam=Math.max(0,(m.cam||0)-dt);if(m.pide){m.pide=false;cambiar()}
 _up(dt);
 if(!m.dados||!s.hit.size)m.dados=new Set();
 if(m.nube)for(const e of s.hit)if(!m.dados.has(e)){m.dados.add(e);empujar(e,80)}
 for(const e of enemies)if(e.nube>0){e.nube-=dt;const v=Math.hypot(e.kvx,e.kvy)||1;
  if(e.health.alive&&solidAt(e.x+e.kvx/v*(e.r+10),e.y+e.kvy/v*(e.r+10))){ // choca contra la pared
   e.nube=0;e.kt=0;e.stun=1;golpear(e,25);shake=Math.max(shake,8);
   rings.push({x:e.x,y:e.y,t:0,max:0.3,r0:e.r,r1:e.r+45,col:'255,224,120',w:5})}}};
addEventListener('keydown',e=>{if(e.code==='Digit2'&&!e.repeat&&scene==='play'&&!paused&&player&&player.mk)player.mk.pide=true});
addEventListener('touchstart',e=>{if(scene!=='play'||paused||!cfg.touch||!player||!player.mk||e.target!==cv)return;
 const r=cv.getBoundingClientRect(),B=abPos(1);
 for(const t of e.changedTouches)if(Math.hypot((t.clientX-r.left)*W/r.width-B.x,(t.clientY-r.top)*H/r.height-B.y)<B.r+12){player.mk.pide=true;e.preventDefault();e.stopImmediatePropagation()}},{capture:true,passive:false});
const _ab=abCount;abCount=function(){return player.mk?2:_ab()};
function boton(x,y,r){const m=player.mk,f=(m.cam||0)/RECARGA;ctx.save();ctx.globalAlpha=f?0.68:1;ctx.fillStyle='rgba(10,12,18,.78)';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
 ctx.strokeStyle=m.nube?'#ff5a5a':'#f27a9b';ctx.lineWidth=3.5;ctx.beginPath();ctx.arc(x,y,r-1,-Math.PI/2,-Math.PI/2+6.283*(1-f));ctx.stroke();
 ctx.fillStyle='#fff';ctx.font='bold 9px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(m.nube?'NUBE':'NAGI',x,y-3);ctx.fillText('2',x,y+r*0.5);ctx.restore()}
const _t=drawMakiTouch,_h=drawMakiHud;
drawMakiTouch=function(){_t();if(player.mk){const B=abPos(1);boton(B.x,B.y,B.r)}};
drawMakiHud=function(){_h();if(player.mk)boton(W-52,H-190,24)};
function nube(px,py,ang,len,golpe){ctx.save();ctx.translate(px,py);ctx.rotate(ang);ctx.translate(player.r*0.8,0);
 const L=(len-player.r*0.8)/3,q=golpe?0:9;ctx.lineCap='round';
 let x=0,y=0;for(let i=0;i<3;i++){const nx=x+L-5,ny=i===1?-q:q*(i?1:0);
  ctx.strokeStyle='#d9b25f';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+7,y);ctx.stroke();
  for(const[w,c]of[[10,'#2a070b'],[7,'#b3202c'],[2,'#ff7a70']]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x+7,y);ctx.lineTo(nx,ny);ctx.stroke()}
  x=nx;y=ny}
 ctx.restore()}
const _nag=drawNaginata,_aw=drawAwSword,con=f=>function(px,py,ang,len,gl,thr){return player.mk&&player.mk.nube?nube(px,py,ang,len,thr):f(px,py,ang,len,gl,thr)};
drawNaginata=con(_nag);drawAwSword=con(_aw);
const _ult=window.startMakiUltimate;
window.startMakiUltimate=function(){const ok=_ult();if(ok){player.mk.nube=false;equipar(player.mk)}return ok};
})();
