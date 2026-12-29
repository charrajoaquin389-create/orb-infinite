// ---- ENEMIGOS NUEVOS: HERALDO y EMPALADOR ----
// Desde la OLEADA 5 los Grunt y los Runner (amarillos rápidos) dejan de salir y los reemplazan estos dos, uno por uno,
// así que la cantidad de enemigos de cada oleada no cambia (ver REPL y el envoltorio de waveKinds, abajo).
//  · EMPALADOR (reemplaza al Grunt): se mantiene a distancia y hace brotar púas del suelo en distintos patrones
//    (línea, abanico, cruz, anillo y dispersión). Cada púa avisa con una marca en el suelo antes de salir.
//  · HERALDO (reemplaza al Runner): toca su cuerno y potencia a los enemigos cercanos 5 s, o con VELOCIDAD o con DAÑO
//    (un tipo por grito), a un máximo de 5 enemigos a la vez. No potencia a otros Heraldos ni a los jefes.
// Todos los números están en HER / IMP / REPL (aquí abajo). Se engancha SIN tocar la lógica de otros archivos, envolviendo:
//  waveKinds (js/10) · updateEnemy (js/03) · tacPlan (js/29, aquí se actualizan las púas) · drawMortars (js/02, aquí se dibujan las púas)
//  · enFxOver (js/28, dibujo de los dos bichos y del aura de potenciación) · eliteKinds (js/15) · reset (js/01, limpia las púas).
// Retoques mínimos en otros archivos: js/29 (tacMelee ignora a estos dos), js/11 (zona de pruebas) y js/14 (textos del bestiario, abajo).

const HER={
 cd:4.5,        // s entre un grito y el siguiente
 first:2.2,     // s hasta el primer grito tras aparecer
 wind:0.6,      // s que se queda quieto tocando el cuerno antes de que haga efecto
 range:290,     // px: a qué distancia de él se potencia a los enemigos
 max:5,         // MÁXIMO de enemigos potenciados a la vez por cada Heraldo
 dur:5,         // s que dura la potenciación
 spd:1.45,      // potenciación de velocidad: x1.45
 dmg:1.5,       // potenciación de daño: x1.5
 keepMin:230, keepMax:380, // se mantiene entre estas distancias de ti
 col:{spd:'77,217,255',dmg:'255,110,70'}
};
const IMP={
 cd:3.4,        // s entre una tanda de púas y la siguiente
 first:1.4,     // s hasta la primera tanda
 cast:0.5,      // s que se queda quieto al invocar
 tele:0.9,      // s de aviso en el suelo antes de que salga la púa
 act:0.4,       // s que la púa hace daño al salir
 ret:0.25,      // s que tarda en esconderse
 r:24,          // radio de cada púa (px)
 mul:1.15,      // daño de una púa = daño del Empalador x1.15
 keepMin:230, keepMax:390,
 maxSpikes:120  // tope de púas en pantalla
};
const REPL={from:5,map:{grunt:'impaler',runner:'herald'},max:{impaler:n=>Math.min(4,2+Math.floor((n-5)/3))}}; // max: tope por oleada; los que sobran quedan como estaban // a partir de la oleada from, cada enemigo de la izquierda se cambia por el de la derecha

ENEMIES.herald={color:'#c8742e',r:17,hp:55,speed:105,dmg:6,score:30,ranged:false,herald:true};
ENEMIES.impaler={color:'#7a5a3a',r:20,hp:80,speed:92,dmg:14,score:35,ranged:false,impaler:true};
if(typeof KNAMES!=='undefined')Object.assign(KNAMES,{herald:'Heraldos',impaler:'Empaladores'});
if(typeof DNAMES!=='undefined')Object.assign(DNAMES,{herald:'Heraldos',impaler:'Empaladores'});

let impSpikes=[];

// ---- reemplazo en las oleadas: misma cantidad, otro enemigo ----
const _waveKindsNew=waveKinds;
waveKinds=function(n){
 const q=_waveKindsNew(n);
 if(n<REPL.from)return q;
 const idx=q.map((_,i)=>i);for(let i=idx.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]]} // orden al azar: el tope no queda todo al principio
 const made={};for(const i of idx){const r=REPL.map[q[i]];if(!r)continue;const cap=REPL.max[r];if(cap&&(made[r]||0)>=cap(n))continue;made[r]=(made[r]||0)+1;q[i]=r}
 return q;
};

// los élites: ninguno de los dos se cura golpeando (Vampírico no tiene sentido)
const _eliteKindsNew=eliteKinds;
eliteKinds=function(k){const o=_eliteKindsNew(k);return(k==='herald'||k==='impaler')?o.filter(x=>x!=='vamp'):o};

// ---- sonidos ----
function sfxHeraldHorn(){if(!sfxOk('herald',220))return;sfxTone(196,262,0.34,0.07,'sawtooth');sfxTone(294,294,0.3,0.035,'square',0.06)}
function sfxImpSpike(){if(!sfxOk('impspike',55))return;sfxHiss('lowpass',1100,220,0.12,0.1,1);sfxTone(170,80,0.1,0.07,'square')}

// ---- ayudas ----
const hrTgt=()=>(mode==='defense'&&defenseCore)?defenseCore:player; // a quién atacan: al jugador (o al Punto en Modo Defensa)
function hrBuffable(o,src){ // ¿puede recibir la potenciación?
 return o!==src&&o.health.alive&&!o.exploded&&!o.hb&&!o.vn&&!o.t.herald&&!o.t.boss&&!o.t.still&&!o.t.dodge&&!o.t.brood&&!o.t.mini&&o.k!=='mspider';
}
function hrAllies(src){let n=0;for(const o of enemies)if(o!==src&&o.health.alive&&!o.exploded&&!o.t.herald&&!o.t.boss&&!o.t.still&&!o.t.dodge)n++;return n}
function hrContact(e,T,d,mul){ // golpe por contacto (débil) de estos dos enemigos
 const t=e.t;if(e.atk>0)return;
 if(T===player){if(d<=e.r+player.r){e.atk=0.9;hurtPlayer(Math.max(1,Math.round(t.dmg*mul)),e)}}
}
function hrMove(e,dt,vx,vy){
 const t=e.t;{const f=tacFlee(e);if(f){vx=f[0]*t.speed*TAC.dodgeSpeed;vy=f[1]*t.speed*TAC.dodgeSpeed}} // se aparta de las explosiones
 {const w=sepVec(e,t,0.7);vx+=w[0];vy+=w[1]}
 e.x=clamp(e.x+vx*dt,e.r,WW-e.r);e.y=clamp(e.y+vy*dt,e.r,WH-e.r);if(!e.pz)pushOut(e);
}
// movimiento común: patrulla / acercarse / mantener distancia
function hrKite(e,T,d,ux,uy,kmin,kmax){
 const t=e.t;
 if(!e.los||d>kmax){const q=pathDir(e,ux,uy);return[q[0]*t.speed,q[1]*t.speed]}
 if(d<kmin)return[-ux*t.speed,-uy*t.speed];
 return[-uy*e.strafe*t.speed*0.5,ux*e.strafe*t.speed*0.5];
}
function hrPatrol(e,dt){const t=e.t;e.wt-=dt;if(e.wt<=0){e.wander=Math.random()*6.283;e.wt=1+Math.random()*2}return[Math.cos(e.wander)*t.speed*0.35,Math.sin(e.wander)*t.speed*0.35]}
function hrSight(e,T,dt,chasing){if(chasing){e.losT-=dt;if(e.losT<=0){e.losT=0.15+Math.random()*0.1;e.los=clearLine(e.x,e.y,T.x,T.y,e.r)}}}

// ---- potenciación (la lleva el enemigo potenciado en e.hb) ----
function hbApply(o,kind,src){
 if(o.t===ENEMIES[o.k])o.t=Object.assign({},o.t); // copia propia: la zona de pruebas comparte la ficha del tipo
 const t=o.t,key=kind==='spd'?'speed':'dmg',prev=t[key];
 if(kind==='spd')t.speed=prev*HER.spd;else t.dmg=Math.max(prev+1,Math.round(prev*HER.dmg));
 o.hb={k:kind,t:HER.dur,dur:HER.dur,src,tt:t,key,prev,ph:Math.random()*6.283};
}
function hbEnd(o){
 const b=o.hb;if(!b)return;
 b.tt[b.key]=b.prev;o.hb=null;
 rings.push({x:o.x,y:o.y,t:0,max:0.3,r0:o.r,r1:o.r+14,col:(b.k==='spd'?HER.col.spd:HER.col.dmg),w:2});
}
function hbTick(e,dt){const b=e.hb;if(!b)return;if((b.t-=dt)<=0)hbEnd(e)}

// ---- HERALDO ----
function herTargets(e){
 const used=enemies.reduce((n,o)=>n+(o.hb&&o.hb.src===e&&o.health.alive?1:0),0),slots=HER.max-used,L=[];
 if(slots<=0)return L;
 for(const o of enemies)if(hrBuffable(o,e)){const dd=Math.hypot(o.x-e.x,o.y-e.y);if(dd<=HER.range)L.push([dd,o])}
 L.sort((a,b)=>a[0]-b[0]);
 return L.slice(0,slots).map(q=>q[1]); // los más cercanos a él, máximo HER.max
}
function herCast(e,h){
 const kind=h.kind,col=HER.col[kind];let n=0;
 for(const o of h.tg){
  if(!hrBuffable(o,e)||Math.hypot(o.x-e.x,o.y-e.y)>HER.range*1.35)continue;
  hbApply(o,kind,e);n++;
  rings.push({x:o.x,y:o.y,t:0,max:0.4,r0:o.r,r1:o.r+26,col,w:4});
  burst(o.x,o.y,kind==='spd'?'#7be4ff':'#ff8a5c',5);
 }
 rings.push({x:e.x,y:e.y,t:0,max:0.55,r0:e.r,r1:HER.range,col,w:5});
 burst(e.x,e.y,'#ffd54a',6);shake=Math.max(shake,n?2:0);
 h.ph='idle';h.tg=[];h.cd=HER.cd*(0.9+Math.random()*0.2);
}
function herUpdate(e,dt){
 if(!e.health.alive||e.exploded||wModT>0)return;
 const t=e.t,T=hrTgt(),dx=T.x-e.x,dy=T.y-e.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
 const h=e.hrd||(e.hrd={ph:'idle',t:0,cd:HER.first+Math.random()*1.2,tg:[],kind:'spd'});
 e.atk-=dt;
 const chasing=player.health.alive&&(d<=AGGRO||wHunt||T!==player);
 hrSight(e,T,dt,chasing);
 if(h.ph==='wind'){ // toca el cuerno quieto
  h.t+=dt;if(h.t>=HER.wind)herCast(e,h);
  hrMove(e,dt,0,0);return;
 }
 let v;
 const lonely=hrAllies(e)===0; // si no queda nadie a quien potenciar, se lanza al ataque para que la oleada pueda terminar
 if(!chasing)v=hrPatrol(e,dt);
 else if(lonely){const q=pathDir(e,ux,uy);v=[q[0]*t.speed*1.1,q[1]*t.speed*1.1];hrContact(e,T,d,1)}
 else{v=hrKite(e,T,d,ux,uy,HER.keepMin,HER.keepMax);hrContact(e,T,d,0.7)}
 if(chasing&&!lonely){
  h.cd-=dt;
  if(h.cd<=0){const L=herTargets(e);
   if(L.length){h.ph='wind';h.t=0;h.tg=L;h.kind=Math.random()<0.5?'spd':'dmg';sfxHeraldHorn()}
   else h.cd=0.7; // nadie a la vista: reintenta pronto
  }
 }
 hrMove(e,dt,v[0],v[1]);
}

// ---- EMPALADOR ----
const IMP_PATS=['line','fan','cross','ring','scatter'];
function impPts(e,T,pat){
 const P=[],ang=Math.atan2(T.y-e.y,T.x-e.x),px=T.x,py=T.y;
 if(pat==='line'){for(let i=0;i<9;i++){const dd=e.r+34+i*50;P.push({x:e.x+Math.cos(ang)*dd,y:e.y+Math.sin(ang)*dd,dl:i*0.08})}} // una fila hacia ti, sale en ola
 else if(pat==='fan'){for(const o of[-0.42,0,0.42])for(let i=0;i<6;i++){const dd=e.r+40+i*56;P.push({x:e.x+Math.cos(ang+o)*dd,y:e.y+Math.sin(ang+o)*dd,dl:i*0.09})}} // tres filas en abanico
 else if(pat==='cross'){const a0=Math.random()<0.5?0:Math.PI/4;P.push({x:px,y:py,dl:0});for(let k=0;k<4;k++)for(let i=1;i<=3;i++){const a=a0+k*Math.PI/2;P.push({x:px+Math.cos(a)*i*50,y:py+Math.sin(a)*i*50,dl:i*0.1})}} // cruz (o X) sobre ti
 else if(pat==='ring'){const a0=Math.random()*6.283;for(let i=0;i<8;i++){const a=a0+i*Math.PI/4;P.push({x:px+Math.cos(a)*110,y:py+Math.sin(a)*110,dl:0})}P.push({x:px,y:py,dl:0.55})} // aro a tu alrededor y una púa en el centro que sale después
 else{P.push({x:px,y:py,dl:0});for(let n=0;n<40&&P.length<10;n++){const a=Math.random()*6.283,rr=50+Math.random()*170,x=px+Math.cos(a)*rr,y=py+Math.sin(a)*rr;if(P.every(q=>Math.hypot(q.x-x,q.y-y)>46))P.push({x,y,dl:Math.random()*0.3})}} // dispersión al azar
 return P.filter(q=>q.x>20&&q.y>20&&q.x<WW-20&&q.y<WH-20&&!solidAt(q.x,q.y));
}
function impCast(e,T,p){
 let pat;do{pat=IMP_PATS[Math.floor(Math.random()*IMP_PATS.length)]}while(pat===p.last&&IMP_PATS.length>1);
 p.last=pat;
 const dmg=Math.max(1,Math.round(e.t.dmg*IMP.mul));
 for(const q of impPts(e,T,pat)){if(impSpikes.length>=IMP.maxSpikes)break;impSpikes.push({x:q.x,y:q.y,t:0,er:IMP.tele+q.dl,r:IMP.r,dmg,up:false,did:new Set(),sd:Math.random()*6.283})}
 rings.push({x:e.x,y:e.y,t:0,max:0.4,r0:e.r,r1:e.r+34,col:'200,150,80',w:4});burst(e.x,e.y+e.r*0.6,'#8a6a45',5);
}
function impUpdate(e,dt){
 if(!e.health.alive||e.exploded||wModT>0)return;
 const t=e.t,T=hrTgt(),dx=T.x-e.x,dy=T.y-e.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
 const p=e.ips||(e.ips={ph:'idle',t:0,cd:IMP.first+Math.random()*1.2,last:''});
 e.atk-=dt;
 const chasing=player.health.alive&&(d<=AGGRO||wHunt||T!==player);
 hrSight(e,T,dt,chasing);
 if(p.ph==='cast'){p.t+=dt;if(p.t>=IMP.cast)p.ph='idle';hrMove(e,dt,0,0);return} // quieto mientras invoca
 let v;
 if(!chasing)v=hrPatrol(e,dt);
 else{v=hrKite(e,T,d,ux,uy,IMP.keepMin,IMP.keepMax);hrContact(e,T,d,0.6);
  p.cd-=dt;
  if(p.cd<=0&&d<680){impCast(e,T,p);p.ph='cast';p.t=0;p.cd=IMP.cd*(0.85+Math.random()*0.3)}
 }
 hrMove(e,dt,v[0],v[1]);
}
// púas: aviso -> salen -> hacen daño un instante -> se esconden
function spikeHit(s){
 const R=s.r;
 if(player.health.alive&&!s.did.has(player)&&Math.hypot(player.x-s.x,player.y-s.y)<=R+player.r*0.6){s.did.add(player);hurtPlayer(s.dmg,null)}
 for(const q of bots)if(q.health.alive&&!s.did.has(q)&&Math.hypot(q.x-s.x,q.y-s.y)<=R+q.r){s.did.add(q);botHurt(q,s.dmg)}
}
function updateImpSpikes(dt){
 for(let i=impSpikes.length-1;i>=0;i--){
  const s=impSpikes[i];s.t+=dt;
  if(s.t<s.er)continue;
  if(!s.up){s.up=true;rings.push({x:s.x,y:s.y,t:0,max:0.3,r0:6,r1:s.r+12,col:'170,125,70',w:4});burst(s.x,s.y,'#8a6a45',4);burst(s.x,s.y,'#e2d5b4',2);sfxImpSpike();shake=Math.max(shake,1.5)}
  if(s.t<s.er+IMP.act)spikeHit(s);
  if(s.t>=s.er+IMP.act+IMP.ret)impSpikes.splice(i,1);
 }
}
function drawImpSpikes(){
 if(!impSpikes.length)return;
 const up=[];
 for(const s of impSpikes){
  if(!visible(s,80))continue;
  const R=s.r;
  if(s.t<s.er){ // aviso en el suelo
   const p=s.t/s.er;ctx.save();
   ctx.fillStyle='rgba(70,35,12,'+(0.16+0.22*p)+')';ctx.beginPath();ctx.arc(s.x,s.y,R,0,7);ctx.fill();
   ctx.fillStyle='rgba(205,100,40,'+(0.18+0.3*p)+')';ctx.beginPath();ctx.arc(s.x,s.y,R*p,0,7);ctx.fill();
   ctx.strokeStyle='rgba(255,175,95,.9)';ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.lineDashOffset=-s.t*30;ctx.beginPath();ctx.arc(s.x,s.y,R,0,7);ctx.stroke();ctx.setLineDash([]);
   ctx.strokeStyle='rgba(35,16,5,'+(0.35+0.4*p)+')';ctx.lineWidth=1.6;ctx.beginPath(); // grietas que crecen
   for(let i=0;i<5;i++){const a=s.sd+i*1.2566,L=R*(0.35+0.6*p);ctx.moveTo(s.x,s.y);ctx.lineTo(s.x+Math.cos(a)*L*0.55+Math.cos(a+0.6)*L*0.2,s.y+Math.sin(a)*L*0.55+Math.sin(a+0.6)*L*0.2);ctx.lineTo(s.x+Math.cos(a)*L,s.y+Math.sin(a)*L)}
   ctx.stroke();ctx.restore();
  }else{
   const k=s.t-s.er; // montículo de tierra: se dibuja ya; la púa va después, ordenada por y
   ctx.fillStyle='rgba(60,38,20,.8)';ctx.beginPath();ctx.ellipse(s.x,s.y+2,R*0.95,R*0.55,0,0,7);ctx.fill();
   if(k<IMP.act){ctx.strokeStyle='rgba(255,120,70,'+(0.5*(1-k/IMP.act))+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(s.x,s.y,R,0,7);ctx.stroke()}
   up.push(s);
  }
 }
 up.sort((a,b)=>a.y-b.y);
 for(const s of up){
  const R=s.r,k=s.t-s.er,H=R*2.2;
  let h=H*easeOut(Math.min(1,k/0.1));
  if(k>IMP.act)h*=1-ap((k-IMP.act)/IMP.ret);
  if(h<2)continue;
  ctx.save();ctx.lineJoin='round';
  const bl=s.x-R*0.62,br=s.x+R*0.62,by=s.y,mx=s.x,my=s.y+R*0.14;
  ctx.fillStyle='#ece1c4';ctx.beginPath();ctx.moveTo(mx,by-h);ctx.lineTo(bl,by);ctx.lineTo(mx,my);ctx.closePath();ctx.fill();
  ctx.fillStyle='#b4a27a';ctx.beginPath();ctx.moveTo(mx,by-h);ctx.lineTo(mx,my);ctx.lineTo(br,by);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#4a3820';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(bl,by);ctx.lineTo(mx,by-h);ctx.lineTo(br,by);ctx.lineTo(mx,my);ctx.closePath();ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(mx-1,by-h+4);ctx.lineTo(bl+R*0.2,by-2);ctx.stroke();
  ctx.restore();
 }
}

// ---- dibujo: Heraldo, Empalador y aura de potenciación ----
function drawHerald(e){
 const h=e.hrd,tm=performance.now()/1000,r=e.r,x=e.x,y=e.y,wind=!!h&&h.ph==='wind',k=wind?ap(h.t/HER.wind):0;
 const kind=wind?h.kind:null,col=kind?HER.col[kind]:'255,213,74',T=hrTgt();
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 // vínculos con los enemigos que está potenciando
 for(const o of enemies)if(o.hb&&o.hb.src===e&&o.health.alive){
  ctx.strokeStyle='rgba('+(o.hb.k==='spd'?HER.col.spd:HER.col.dmg)+','+(0.28+0.18*Math.sin(tm*6+o.hb.ph))+')';ctx.lineWidth=1.8;ctx.setLineDash([5,6]);ctx.lineDashOffset=-tm*30;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(o.x,o.y);ctx.stroke();
 }
 ctx.setLineDash([]);
 // aviso: aro que se cierra sobre su alcance y líneas hacia los elegidos
 if(wind){
  ctx.strokeStyle='rgba('+col+','+(0.25+0.4*k)+')';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,HER.range*(1-0.75*k),0,7);ctx.stroke();
  ctx.setLineDash([4,6]);ctx.lineDashOffset=-tm*40;ctx.strokeStyle='rgba('+col+',.55)';ctx.lineWidth=2;
  for(const o of h.tg)if(o.health.alive){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(o.x,o.y);ctx.stroke()}
  ctx.setLineDash([]);
 }
 // aro dorado
 ctx.strokeStyle='rgba(255,213,74,.9)';ctx.lineWidth=2.5;ctx.setLineDash([6,5]);ctx.lineDashOffset=-tm*22;ctx.beginPath();ctx.arc(x,y,r+4,0,7);ctx.stroke();ctx.setLineDash([]);
 // estandarte a la espalda
 const bx=x-r*0.55,by=y+r*0.35,top=by-r*2.3,wv=Math.sin(tm*5+x*0.02)*3;
 ctx.strokeStyle='#4a2f14';ctx.lineWidth=4.5;ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(bx,top);ctx.stroke();
 ctx.strokeStyle='#c9a24a';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(bx,top);ctx.stroke();
 ctx.fillStyle=wind?'rgb('+col+')':'#ffd54a';ctx.strokeStyle='#7a4a00';ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(bx,top);ctx.quadraticCurveTo(bx+r*0.9,top+2+wv,bx+r*1.6,top+r*0.55+wv);ctx.quadraticCurveTo(bx+r*0.9,top+r*0.95+wv*0.5,bx,top+r*1.15);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle='#7a4a00';ctx.beginPath();ctx.arc(bx+r*0.55,top+r*0.52+wv*0.4,2.6,0,7);ctx.fill();
 ctx.fillStyle='#ffe27a';ctx.beginPath();ctx.arc(bx,top,3,0,7);ctx.fill();
 // cuerno (apunta a ti) y ondas de sonido al tocarlo
 const a=Math.atan2(T.y-y,T.x-x),hx=x+Math.cos(a)*r*0.7,hy=y+Math.sin(a)*r*0.7,fl=r*(0.9+0.5*k);
 ctx.save();ctx.translate(hx,hy);ctx.rotate(a);
 ctx.fillStyle='#e0b43a';ctx.strokeStyle='#6b4a08';ctx.lineWidth=1.8;
 ctx.beginPath();ctx.moveTo(0,-2.2);ctx.lineTo(fl*0.9,-fl*0.5);ctx.lineTo(fl*0.9,fl*0.5);ctx.lineTo(0,2.2);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.restore();
 if(wind)for(let i=0;i<3;i++){const q=(k*3+i*0.34)%1;ctx.strokeStyle='rgba('+col+','+(0.75*(1-q))+')';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(hx+Math.cos(a)*fl*0.9,hy+Math.sin(a)*fl*0.9,r*0.5+q*r*1.8,a-0.7,a+0.7);ctx.stroke()}
 // ojitos
 ctx.fillStyle='#2a1604';for(const s of[-1,1]){ctx.beginPath();ctx.ellipse(x+Math.cos(a)*r*0.2-Math.sin(a)*s*r*0.3,y+Math.sin(a)*r*0.2+Math.cos(a)*s*r*0.3,r*0.12,r*0.18,a,0,7);ctx.fill()}
 ctx.restore();
}
function drawImpaler(e){
 const p=e.ips,tm=performance.now()/1000,r=e.r,x=e.x,y=e.y,cast=!!p&&p.ph==='cast',k=cast?ap(p.t/IMP.cast):0,T=hrTgt(),a=Math.atan2(T.y-y,T.x-x);
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
 if(cast){ // grietas incandescentes en el suelo
  ctx.strokeStyle='rgba(255,150,60,'+(0.35+0.5*k)+')';ctx.lineWidth=2.2;ctx.beginPath();
  for(let i=0;i<7;i++){const aa=i*0.8976+0.3,L=r*(1.4+1.3*k);let px=x+Math.cos(aa)*r*0.9,py=y+Math.sin(aa)*r*0.9;ctx.moveTo(px,py);
   for(let j=1;j<=3;j++){const q=j/3,jx=Math.sin(i*7+j*3)*5,jy=Math.cos(i*5+j*2)*5;px=x+Math.cos(aa)*(r*0.9+(L-r*0.9)*q)+jx;py=y+Math.sin(aa)*(r*0.9+(L-r*0.9)*q)+jy;ctx.lineTo(px,py)}}
  ctx.stroke();
 }
 // corona de púas de hueso
 for(let i=0;i<8;i++){
  const aa=i*0.7854+tm*0.4,len=9+8*k+(i%2)*3,bx=x+Math.cos(aa)*r*0.92,by=y+Math.sin(aa)*r*0.92,tx=x+Math.cos(aa)*(r+len),ty=y+Math.sin(aa)*(r+len),nx=-Math.sin(aa)*4.5,ny=Math.cos(aa)*4.5;
  ctx.fillStyle='#e8dcc0';ctx.strokeStyle='#4a3820';ctx.lineWidth=1.6;
  ctx.beginPath();ctx.moveTo(bx+nx,by+ny);ctx.lineTo(tx,ty);ctx.lineTo(bx-nx,by-ny);ctx.closePath();ctx.fill();ctx.stroke();
 }
 // ojos enojados que te siguen
 ctx.fillStyle=cast?'#ffb060':'#f3e6c8';
 for(const s of[-1,1]){const ex=x+Math.cos(a)*r*0.25-Math.sin(a)*s*r*0.34,ey=y+Math.sin(a)*r*0.25+Math.cos(a)*s*r*0.34;ctx.beginPath();ctx.ellipse(ex,ey,r*0.17,r*0.1,a+s*0.45,0,7);ctx.fill()}
 ctx.restore();
}
function drawHbBuff(e){
 const b=e.hb;if(!b)return;
 const tm=performance.now()/1000,x=e.x,y=e.y,r=e.r,spd=b.k==='spd',c=spd?HER.col.spd:HER.col.dmg,f=Math.max(0,b.t/b.dur);
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 const al=b.t<1?(Math.floor(b.t*8)%2?0.35:1):1; // parpadea el último segundo
 ctx.globalAlpha=al;
 const g=ctx.createRadialGradient(x,y,r*0.6,x,y,r*1.8);g.addColorStop(0,'rgba('+c+',0)');g.addColorStop(0.65,'rgba('+c+',0.24)');g.addColorStop(1,'rgba('+c+',0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*1.8,0,7);ctx.fill();
 ctx.strokeStyle='rgba('+c+',.95)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,r+7,-Math.PI/2,-Math.PI/2+6.283*f);ctx.stroke(); // tiempo que le queda
 if(spd){ // chevrones que giran
  for(let i=0;i<3;i++){const a=tm*3+b.ph+i*2.0944,cx=x+Math.cos(a)*(r+12),cy=y+Math.sin(a)*(r+12);ctx.save();ctx.translate(cx,cy);ctx.rotate(a+Math.PI/2);
   ctx.strokeStyle='rgba(190,245,255,.95)';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(-5,3);ctx.lineTo(0,-3);ctx.lineTo(5,3);ctx.stroke();ctx.restore()}
 }else{ // llamas / colmillos que giran hacia afuera
  for(let i=0;i<5;i++){const a=-tm*2+b.ph+i*1.2566,bx=x+Math.cos(a)*(r+8),by=y+Math.sin(a)*(r+8),tx=x+Math.cos(a)*(r+17+2*Math.sin(tm*9+i)),ty=y+Math.sin(a)*(r+17+2*Math.sin(tm*9+i)),nx=-Math.sin(a)*3.5,ny=Math.cos(a)*3.5;
   ctx.fillStyle='rgba(255,120,60,.95)';ctx.strokeStyle='rgba(120,20,0,.9)';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(bx+nx,by+ny);ctx.lineTo(tx,ty);ctx.lineTo(bx-nx,by-ny);ctx.closePath();ctx.fill();ctx.stroke()}
 }
 ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(spd?'»':'⚔',x,y-r-15);
 ctx.restore();
}

// ---- enganches ----
const _updateEnemyNew=updateEnemy;
updateEnemy=function(e,dt){
 if(e.hb)hbTick(e,dt);
 const t=e.t;
 if(t.herald)return herUpdate(e,dt);
 if(t.impaler)return impUpdate(e,dt);
 return _updateEnemyNew(e,dt);
};
const _tacPlanNew=tacPlan;
tacPlan=function(dt){updateImpSpikes(dt);return _tacPlanNew(dt)}; // tacPlan corre una vez por frame (no con el tiempo detenido): aquí avanzan las púas
const _drawMortarsNew=drawMortars;
drawMortars=function(){_drawMortarsNew();drawImpSpikes()}; // las púas van debajo de los enemigos y del jugador
const _enFxOverNew=enFxOver;
enFxOver=function(e){_enFxOverNew(e);if(e.t.herald)drawHerald(e);else if(e.t.impaler)drawImpaler(e);if(e.hb)drawHbBuff(e)};
const _resetNew=reset;
reset=function(){impSpikes.length=0;return _resetNew.apply(this,arguments)};

// ---- bestiario (js/14): textos de los dos nuevos y cambio de "desde cuándo" de los dos que desaparecen ----
{
 const fix=(k,from)=>{const b=BES.find(q=>q.k===k);if(b)b.from=from};
 fix('grunt','Desde la oleada 1 (desde la '+REPL.from+', algunos pasan a Empalador)');
 fix('runner','Oleadas 2 a '+(REPL.from-1)+' (luego lo reemplaza el Heraldo)');
 const at=BES.findIndex(q=>q.k==='eArmor'),add=[
  {k:'herald',n:'Heraldo',tab:0,from:'Desde la oleada '+REPL.from+' (reemplaza a los Runner)',
   d:'Un animador de batalla con estandarte y cuerno. Casi no pelea: se queda atrás y vuelve más peligrosos a los demás.',
   a:[['Grito de guerra','Cada '+HER.cd+' s toca el cuerno y potencia '+HER.dur+' s a los enemigos que tiene cerca: o más VELOCIDAD (x'+HER.spd+') o más DAÑO (x'+HER.dmg+'), un tipo por grito.'],
      ['Máximo '+HER.max,'Nunca potencia a más de '+HER.max+' enemigos a la vez. Los jefes y otros Heraldos no se potencian.'],
      ['Se esconde','Mantiene la distancia. Si se queda solo, se lanza a atacar. Mátalo primero para cortar las potenciaciones.']]},
  {k:'impaler',n:'Empalador',tab:0,from:'Desde la oleada '+REPL.from+' (reemplaza a algunos Grunt)',
   d:'Domina el suelo: no te persigue, te encierra. Hace brotar púas de hueso en distintos patrones.',
   a:[['Púas del suelo','Cada '+IMP.cd+' s invoca una tanda. Cada púa avisa con una marca en el suelo y sale '+IMP.tele+' s después.'],
      ['Patrones','Línea hacia ti, abanico, cruz o X sobre ti, aro a tu alrededor (con una púa en el centro que sale tarde) y dispersión al azar.'],
      ['Distancia','Se mantiene a media distancia y se queda quieto un momento al invocar.']]}
 ];
 if(at>=0)BES.splice(at,0,...add);else BES.push(...add);
}
