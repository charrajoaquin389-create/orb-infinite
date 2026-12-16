// ---- TÁCTICA DE LOS ENEMIGOS: rodear · turnos cuerpo a cuerpo · buscar ángulo de tiro · apartarse de explosiones ----
// Ganchos: js/03 (tacPlan, mimicAI, shooter, golpe por contacto, huida) · js/09 (boxeador, lanzador de bumeranes) · js/02 (Fantasma, Eco).
// Jefes, Modo Defensa (atacan el Punto) y aliados señuelo (Warden, compañeros) se comportan como antes.
const TAC={
 near:340,        // a esta distancia (px) los cuerpo a cuerpo empiezan a coordinarse
 turns:4,         // cuántos entran a pegar a la vez; el resto espera alrededor. Súbelo para más dificultad
 ring:64,         // separación extra (px) a la que esperan los que no tienen turno
 gap:0.2,         // s mínimos entre dos golpes cuerpo a cuerpo (0 = pueden pegar todos juntos)
 gapHeavy:0.7,    // igual, tras empezar el combo del Boxeador o el salto del Mímico
 dodgeMargin:14,  // px extra que dejan respecto al borde de una explosión
 dodgeSpeed:1.25, // multiplicador de velocidad al huir
 fireR:[260,300,200], // distancias al jugador donde los tiradores buscan sitio
 fireEvery:0.5    // cada cuántos s vuelven a buscarlo
};
let tacCd=0;
const tacCanHit=()=>tacCd<=0;
function tacHit(gap){tacCd=gap===undefined?TAC.gap:gap}
const tacMelee=e=>{const t=e.t;return!(t.boss||t.still||t.dodge||t.ranged||t.thrower||t.healer||t.mortar||t.echo||t.leech||t.exploder||t.phantom||t.mimic||t.herald||t.impaler)};

// una vez por frame: reparte los turnos y un puesto (ángulo) alrededor del jugador
function tacPlan(dt){
 tacCd=Math.max(0,tacCd-dt);
 const L=[];
 for(const e of enemies){
  const had=e.tTurn;e.tSlot=null;e.tTurn=false;
  if(!player.health.alive||!tacMelee(e)||!e.health.alive||!e.los||e.stun>0||e.sjAir>0||(e.fz&&e.fz.st===1))continue;
  const d=Math.hypot(e.x-player.x,e.y-player.y);
  if(d>TAC.near||svDecoy(e,d)||botDecoy(e,d))continue;
  L.push({e,a:Math.atan2(e.y-player.y,e.x-player.x),p:d+(e.atk>0.25?1000:0)-(had?45:0)}); // p: el que acaba de pegar pasa al final de la cola
 }
 if(!L.length)return;
 L.slice().sort((p,q)=>p.p-q.p).slice(0,TAC.turns).forEach(q=>q.e.tTurn=true);
 L.sort((p,q)=>p.a-q.a); // puestos repartidos por igual, respetando el orden para que no se crucen
 const step=Math.PI*2/L.length;let sx=0,sy=0;
 L.forEach((q,i)=>{sx+=Math.cos(q.a-i*step);sy+=Math.sin(q.a-i*step)});
 const base=Math.atan2(sy,sx);
 L.forEach((q,i)=>q.e.tSlot=base+i*step);
}
// dirección (largo 0..1) hacia su puesto; null = que se mueva como siempre
function tacMove(e,d){
 if(e.tSlot===null||e.tSlot===undefined)return null;
 const contact=e.r+player.r;
 if(e.tTurn&&d<contact+30)return null; // ya está encima: entra directo
 const R=e.tTurn?contact-3:contact+TAC.ring,a=Math.atan2(e.y-player.y,e.x-player.x);
 let diff=e.tSlot-a;diff=Math.atan2(Math.sin(diff),Math.cos(diff));
 const k=clamp((d-R)/40,-1,1),s=clamp(diff*d/70,-1,1)*(e.tTurn?0.6:1); // k: acercarse o alejarse · s: girar alrededor (no lo atraviesa)
 const vx=-Math.cos(a)*k-Math.sin(a)*s,vy=-Math.sin(a)*k+Math.cos(a)*s,l=Math.max(1,Math.hypot(vx,vy));
 return[vx/l,vy/l];
}
// dirección para salir de una explosión que está por estallar (obús o Explosivo armándose); null = no hay peligro
function tacFlee(e){
 const t=e.t;
 if(t.boss||t.still||t.dodge||t.exploder||e.pz||(e.lc&&e.lc.at)||(e.mm&&e.mm.ph==='lunge')||(e.bx&&e.bx.ph==='punch'))return null;
 let c=null,deep=0;
 const check=(x,y,r)=>{const k=r+e.r+TAC.dodgeMargin-Math.hypot(e.x-x,e.y-y);if(k>deep){deep=k;c={x,y}}};
 for(const m of mortars)check(m.x,m.y,m.r);
 for(const o of enemies)if(o!==e&&o.xpl&&o.xpl.ph==='arming'&&o.health.alive)check(o.x,o.y,EXPL_RADIUS);
 if(!c)return null;
 const a=e.x===c.x&&e.y===c.y?e.wander:Math.atan2(e.y-c.y,e.x-c.x);
 for(const o of[0,0.7,-0.7,1.4,-1.4]){const vx=Math.cos(a+o),vy=Math.sin(a+o);if(freeSpot(e.x+vx*28,e.y+vy*28,e.r))return[vx,vy]} // si hay pared, sale en diagonal
 return null;
}
// sin línea de tiro: busca un sitio cercano desde donde se vea al jugador (y que no esté ocupado por otro tirador)
function tacFirePos(e,dt){
 e.fpT=(e.fpT||0)-dt;
 if(e.fpT<=0){
  e.fpT=TAC.fireEvery;e.fp=null;let best=Infinity;
  const a0=Math.atan2(e.y-player.y,e.x-player.x);
  for(let i=0;i<16;i++)for(const R of TAC.fireR){
   const a=a0+i*Math.PI/8,x=player.x+Math.cos(a)*R,y=player.y+Math.sin(a)*R;
   let s=Math.hypot(x-e.x,y-e.y);
   for(const o of enemies)if(o!==e&&o.fp&&!o.los&&o.health.alive&&Math.hypot(o.fp.x-x,o.fp.y-y)<110)s+=220;
   if(s>=best||!freeSpot(x,y,e.r)||!clearLine(x,y,player.x,player.y,e.r)||!clearLine(e.x,e.y,x,y,e.r))continue;
   best=s;e.fp={x,y};
  }
 }
 if(!e.fp)return null;
 const dx=e.fp.x-e.x,dy=e.fp.y-e.y,l=Math.hypot(dx,dy);
 return l>6?[dx/l,dy/l]:null;
}
// con línea de tiro: si el siguiente paso lo mete en una pared o le tapa el disparo, cambia de lado
function tacKeepSight(e,vx,vy){
 const ok=(x,y)=>freeSpot(x,y,e.r)&&clearLine(x,y,player.x,player.y,e.r);
 if(ok(e.x+vx*0.3,e.y+vy*0.3))return[vx,vy];
 e.strafe*=-1;
 const sp=Math.hypot(vx,vy),a=Math.atan2(player.y-e.y,player.x-e.x)+Math.PI/2*e.strafe,nx=Math.cos(a)*sp,ny=Math.sin(a)*sp;
 return ok(e.x+nx*0.3,e.y+ny*0.3)?[nx,ny]:[0,0];
}
