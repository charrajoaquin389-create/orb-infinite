/* SIMULADOR DE COMBATE (básico). Cada luchador corre el mismo update() del juego,
   turnando el contexto global; el rival es un enemigo «espejo» que le pasa el daño. */
(()=>{
const HEROES={pulse:300,blast:100,storm:260}; // héroe: distancia ideal
const VIDA=4; // multiplicador de vida solo en el duelo (1 = vida original)
const S={on:false,paused:false,f:[],ids:['pulse','blast'],lock:[false,false],t:0,end:false,prev:null,drawing:null};
const _ue=updateEnemy,_tac=tacPlan,_med=drawMedkits,_loop=loop;
updateEnemy=(e,d)=>{if(!e.duel)return _ue(e,d)};
tacPlan=d=>{if(!S.on)_tac(d)};
const put=(a,v)=>a.splice(0,a.length,...v);
function load(f){player=f.p;charId=f.id;enemies=f.enemies;bullets=f.bullets;put(ebullets,[]);put(zones,f.zones);cooldown=f.cd;barrel=f.barrel;cdT=0}
function save(f){f.enemies=enemies;f.bullets=bullets;f.zones=zones.slice();f.cd=cooldown;f.barrel=barrel}
function start(){
 if(!S.prev)S.prev={mode,id:charId,map:activeMap};
 S.on=true;mode='sim';entry.style.display='none';setScene('sim');shopData.rel.includes=()=>false; // sin reliquias: stats base
 S.f=S.ids.map((id,i)=>{reset(id);useMap('castle');const p=player;p.x=WW/2+(i?220:-220);p.y=WH/2;pushOut(p);
  p.health=new Health(CHARS[id].hp*VIDA);return{id,p,enemies:[],bullets:[],zones:[],cd:0,barrel:0,side:i?-1:1,stuck:0,turn:0}});
 S.f.forEach((f,i)=>{const o=S.f[1-i].p;f.ghost={duel:true,x:o.x,y:o.y,r:o.r,color:o.color,health:mkHealth(1e9),t:{score:0,dmg:0},k:'grunt',kt:0,stun:0};f.enemies=[f.ghost]});
 S.t=0;S.end=false;S.paused=false;ui();
}
const clear=(a,b)=>{for(let i=1;i<12;i++)if(solidAt(a.x+(b.x-a.x)*i/12,a.y+(b.y-a.y)*i/12))return false;return true};
function think(f,o,dt){
 const p=f.p,q=o.p,dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1,want=HEROES[f.id],see=clear(p,q);
 const toward=!see||d>want+30?1:d<want-30&&S.t%3<1.2?-1:0;
 let a=Math.atan2(dy,dx)+(toward>0?0:toward<0?Math.PI*0.8*f.side:Math.PI/2*f.side);
 for(const b of (f.id==="blast"?[]:o.bullets)){const rx=p.x-b.x,ry=p.y-b.y;if(Math.hypot(rx,ry)<120&&rx*b.vx+ry*b.vy>0){a=Math.atan2(b.vy,b.vx)+Math.PI/2*f.side;break}}
 if(f.turn>0){f.turn-=dt;a+=1.9*f.side} // destrabarse
 for(const k in keys)keys[k]=false;
 const mx=Math.cos(a),my=Math.sin(a);keys.KeyD=mx>0.38;keys.KeyA=mx<-0.38;keys.KeyS=my>0.38;keys.KeyW=my<-0.38;
 const range=f.id==='blast'?150:CHARS[f.id].w.range*0.9;
 const lead=CHARS[f.id].w.speed?d/CHARS[f.id].w.speed:0;mouse.x=q.x+(q.vx||0)*lead-cam.x;mouse.y=q.y+(q.vy||0)*lead-cam.y;mouse.down=see&&d<range;keys.Space=see&&d<range;
}
function step(dt){
 S.t+=dt;
 S.f.forEach((f,i)=>{const o=S.f[1-i];load(f);Object.assign(f.ghost,{x:o.p.x,y:o.p.y,kt:0,stun:0});
  const x=player.x,y=player.y;think(f,o,dt);update(dt);
  f.stuck=Math.hypot(player.x-x,player.y-y)<player.speed*dt*0.3?f.stuck+dt:0;if(f.stuck>0.35){f.turn=0.6;f.side*=-1;f.stuck=0}
  save(f)});
 S.f.forEach((f,i)=>{const h=f.ghost.health,l=h.max-h.hp;if(l>0){S.f[1-i].p.health.damage(l);h.hp=h.max}});
 if(S.f.some(f=>!f.p.health.alive)||S.t>=180){S.end=true;ui()}
}
drawMedkits=()=>{_med();const f=S.drawing;if(!f)return;const keep=[player,charId,bullets];player=f.p;charId=f.id;
 for(const z of f.zones)drawZone(z);
 if(player.health.alive){orb(player,1);if(player.ab)drawSpikes();if(player.cp)drawComp();if(player.sw){drawSword();drawWaves()}if(player.st)drawStormBody()}
 [player,charId,bullets]=keep;};
function render(){
 const [a,b]=S.f;load(a);enemies=[];bullets=a.bullets.concat(b.bullets);
 cam.x=clamp((a.p.x+b.p.x)/2-W/2,AR.x0,AR.x1-W);cam.y=clamp((a.p.y+b.p.y)/2-H/2,AR.y0,AR.y1-H);
 S.drawing=b;ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);draw();S.drawing=null;
}
loop=now=>{if(!S.on){entry.style.display=scene==='menu'&&!shopOpen?'block':'none';return _loop(now)}
 const dt=Math.min(0.05,Math.max(0,(now-last)/1000));last=now;
 if(S.f.length){if(!S.paused&&!S.end)step(dt);render();bars()}
 requestAnimationFrame(loop)};
function exit(){delete shopData.rel.includes;S.on=false;S.f=[];const v=S.prev;S.prev=null;for(const k in keys)keys[k]=false;mouse.down=false;mode=v.mode;reset(v.id);useMap(v.map);setScene('menu');box.innerHTML=''}
const el=(css,parent)=>{const e=document.createElement('div');e.style.cssText=css;parent.appendChild(e);return e};
const btn=(txt,fn,parent)=>{const b=document.createElement('button');b.textContent=txt;b.style.cssText='margin:6px;padding:12px 16px;border-radius:10px;border:1px solid #4da3ff;background:#101a2e;color:#fff;font:bold 15px system-ui';b.onclick=e=>{e.stopPropagation();fn()};parent.appendChild(b);return b};
const entry=el('position:fixed;left:8px;bottom:8px;z-index:20;display:none',document.body);
const box=el('position:fixed;inset:0;z-index:30;pointer-events:none;color:#fff;font:15px system-ui;text-align:center',document.body);
let hud=null;
function roll(){const all=Object.keys(HEROES);S.ids=S.ids.map((id,i)=>{if(S.lock[i])return id;return all[Math.random()*all.length|0]});if(S.ids[0]===S.ids[1]){const i=S.lock[1]?0:1,r=all.filter(k=>k!==S.ids[1-i]);if(!S.lock[i])S.ids[i]=r[Math.random()*r.length|0]}select()}
function select(){S.on=!!S.prev;S.f=[];box.innerHTML='';
 const s=el('pointer-events:auto;position:absolute;inset:0;background:#04050df2;display:flex;flex-direction:column;justify-content:center;align-items:center;overflow:auto',box);
 el('font:bold 24px system-ui',s).textContent='SIMULADOR DE COMBATE';const row=el('display:flex;gap:14px;align-items:center;margin:16px',s);
 S.ids.forEach((id,i)=>{if(i)el('font:bold 26px system-ui',row).textContent='VS';const c=CHARS[id],card=el('width:130px;padding:12px;border:2px solid '+c.color+';border-radius:14px',row);
  el('width:52px;height:52px;border-radius:50%;margin:auto;background:'+c.color,card);el('font:bold 16px system-ui;margin-top:8px',card).textContent=c.name;el('opacity:.7',card).textContent='Vida '+c.hp;
  btn(S.lock[i]?'🔒 Fijo':'Bloquear',()=>{S.lock=S.lock.map((v,j)=>j===i?!v:false);select()},card)});
 btn('🎲 Sortear',roll,s);btn('COMENZAR COMBATE',start,s);btn('Volver',()=>{if(S.prev)exit();else box.innerHTML=''},s)}
function ui(){box.innerHTML='';const top=el('display:flex;gap:10px;padding:8px',box);
 hud=S.f.map(f=>{const c=el('flex:1;background:#000b;border-radius:8px;padding:6px',top),n=el('',c),bar=el('height:12px;background:#333',c);return{n,fill:el('height:100%;background:'+f.p.color,bar)}});
 const low=el('pointer-events:auto',box);
 if(S.end){const [a,b]=S.f.map(f=>f.p.health.hp/f.p.health.max),w=a===b?null:S.f[a>b?0:1];el('font:bold 24px system-ui;background:#000c;padding:10px',low).textContent=(w?'GANA '+CHARS[w.id].name:'EMPATE')+' · '+S.t.toFixed(1)+' s';
  btn('Volver a sortear',()=>{S.lock=[false,false];roll()},low);btn('Repetir',start,low)}
 else{btn('Pausa',()=>S.paused=!S.paused,low);btn('Reiniciar',start,low)}
 btn('Selección',select,low)}
function bars(){S.f.forEach((f,i)=>{const h=f.p.health,u=(f.p.ul||f.p.sw&&f.p.sw.ult||f.p.st&&f.p.st.ult||{}).charge||0;
 hud[i].n.textContent=CHARS[f.id].name+' '+Math.ceil(h.hp)+' · ulti '+Math.min(100,Math.round(u/(CHARS[f.id].ult||CHARS[f.id].melee.ult).max*100))+'%';hud[i].fill.style.width=100*h.hp/h.max+'%'})}
btn('⚔ Simulador',roll,entry);
})();
