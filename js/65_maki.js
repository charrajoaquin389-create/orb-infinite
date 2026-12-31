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
 const antes=s.state;for(const[c,d]of TAJOS)c.dmg=m.crit?d*2:d;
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
