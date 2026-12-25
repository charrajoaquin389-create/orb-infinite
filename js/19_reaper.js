// ======================================================================
// ---- REAPER (módulo propio, antes vivía al final de js/07) ----
// Escopetas de mano que se alternan, [1] FORMA ESPECTRAL, [2] PASO DE SOMBRA y ULTI «FLOR DE LA MUERTE».
// Los NÚMEROS (daño, cadencia, alcance, cooldowns) siguen en CHARS.reaper (js/01); aquí solo hay lógica y dibujo.
//
// ESTÉTICA «estilo Choso»: mismo lenguaje visual que js/04 (Convergencia / Sangre Perforante / Estallido Escarlata):
//  · capas de brillo: halo oscuro ancho -> rojo saturado -> núcleo blanco-rosado (como el rayo de Sangre Perforante),
//  · anillos que se expanden, chispas bicolor (rojo vivo + rojo oscuro), agujas afiladas (las de Vendetta),
//  · cintas/zarcillos que se afinan hacia la cola y giran alrededor del cuerpo (los lazos de la formación de la bola),
//  · guía punteada que corre, anillos que convergen, viñeta roja oscura en pantalla durante la ulti.
// La diferencia con Choso: lo de Reaper es HUMO NEGRO con borde carmesí en vez de sangre limpia.
// Todos los números de estos efectos están en RPX (justo debajo): sube/baja el retroceso, el humo, etc. desde ahí.
// ======================================================================
const RPX={
 recoilBack:17,  // px que cada escopeta se echa hacia atrás al disparar (antes 8)
 recoilAng:0.5,  // rad que se levanta la boca del arma al disparar (antes 0.22)
 recoilT:0.26,   // s que tarda el arma en volver a su sitio (antes 0.14)
 bodyKick:70,    // empujón (px/s) al cuerpo, hacia atrás, en cada disparo. 0 = sin empujón (solo se mueve el arma)
 bodyShift:3.5,  // px que el cuerpo se hunde (solo visual) al disparar
 shake:3.4,      // sacudida de pantalla por disparo (antes 2.2)
 smCap:140,      // máx. de bocanadas de humo a la vez (se multiplica por la calidad gráfica)
 teCap:9,        // máx. de zarcillos de humo a la vez durante la ulti
 aura:70         // bocanadas de humo por segundo que suelta el cuerpo durante la ulti
};
const RPC={dark:'#5e0614',mid:'#8f0a1e',red:'#c4122e',hot:'#e02040',neon:'#ff2a4a',pink:'#ff4d67',soft:'#ff9aa8',core:'#fff0f3',ink:'#07060b'}; // paleta (la misma de Choso + negro humo)

function sfxShotgun(){if(!sfxOk('rpshot',45))return;sfxHiss('lowpass',2800,300,0.18,0.3,0.8);sfxTone(170,45,0.16,0.22,'sawtooth');sfxTone(80,35,0.22,0.2,'sine');sfxHiss('highpass',3500,3500,0.05,0.1);sfxTone(60,32,0.28,0.18,'sine')} // disparo: estampido grave + chasquido + golpe de retroceso
function sfxReaperUlt(){if(!sfxOk('rpult',300))return;sfxTone(320,60,0.55,0.22,'sawtooth');sfxHiss('bandpass',700,3200,0.55,0.18,1.2);sfxTone(90,40,0.7,0.16,'sine',0.05);sfxTone(70,38,0.9,0.2,'sine');sfxHiss('lowpass',1000,180,0.9,0.12,0.8)} // activación de la ulti (con el golpe grave húmedo de Choso)
function sfxReaperTick(){if(!sfxOk('rptick',85))return;sfxHiss('lowpass',2400,350,0.11,0.2,0.8);sfxTone(140,55,0.1,0.14,'sawtooth')} // andanada de la ulti

// ---- estado de efectos (se crea solo en player.rp, así reset() lo borra al reintentar) ----
function rpFx(r){if(!r.sm){r.sm=[];r.te=[];r.tr=[];r.vg=0;r.sf=0;r.se=0;r.tt=0}return r}
// sm: bocanadas de humo · te: zarcillos de humo (ulti) · tr: estelas de teletransporte · vg: intensidad del aura/viñeta (0..1) · sf: destello al empezar la ulti

// sprite de humo (se pinta una sola vez en un canvas aparte: varios lóbulos suaves para que no sea un círculo perfecto)
let RP_SPR=null;
function rpSprites(){
 if(RP_SPR)return RP_SPR;
 const mk=rgb=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  for(const L of [[64,64,58],[42,56,36],[84,50,34],[58,88,40],[90,84,30],[38,86,28]]){
   const q=g.createRadialGradient(L[0],L[1],0,L[0],L[1],L[2]);q.addColorStop(0,'rgba('+rgb+',.55)');q.addColorStop(0.6,'rgba('+rgb+',.22)');q.addColorStop(1,'rgba('+rgb+',0)');
   g.fillStyle=q;g.beginPath();g.arc(L[0],L[1],L[2],0,7);g.fill()}
  return c};
 return RP_SPR={k:mk('7,5,11'),r:mk('125,8,30')};
}

// agujas afiladas (las mismas que las chispas de Vendetta: p.ln) en rojo vivo / rojo oscuro
function rpSpark(x,y,a,spread,n,spd){
 for(let i=0;i<n&&parts.length<120*Q.p;i++){const q=a+(Math.random()-0.5)*spread,s=spd*(0.6+Math.random()*0.6),m=0.14+Math.random()*0.14;
  parts.push({x,y,vx:Math.cos(q)*s,vy:Math.sin(q)*s,t:m,max:m,color:i%2?RPC.pink:RPC.mid,s:2+Math.random()*1.8,ln:1})}
}
// bocanada de humo suelta en un punto (la usan Forma Espectral, Paso de Sombra y los fogonazos)
function rpSmoke(x,y,n){
 const r=player&&player.rp;if(!r)return;rpFx(r);
 for(let i=0;i<n&&r.sm.length<RPX.smCap*Q.p;i++){const a=Math.random()*6.283,v=30+Math.random()*90;
  r.sm.push({x:x+Math.cos(a)*4,y:y+Math.sin(a)*4,vx:Math.cos(a)*v,vy:Math.sin(a)*v-12,s:9+Math.random()*9,gr:14+Math.random()*16,t:0,max:0.45+Math.random()*0.45,rot:Math.random()*6.283,vr:(Math.random()-0.5)*1.6,a:0.5,k:Math.random()<0.22?1:0,f:Math.random()<0.3?1:0,dg:2.2})}
 if(n>=6)rpSpark(x,y,Math.random()*6.283,6.283,Math.min(8,Math.round(n/2)),260);
}
// humo del aura de la ulti: nace en un anillo alrededor del cuerpo, gira con él y se eleva; al moverte deja una estela
function rpAuraPuff(r){
 const p=player,a=Math.random()*6.283,d=p.r*(0.7+Math.random()*0.8),ca=Math.cos(a),sa=Math.sin(a),tg=60+Math.random()*80,ov=25+Math.random()*45;
 r.sm.push({x:p.x+ca*d,y:p.y+sa*d,vx:-sa*tg+ca*ov,vy:ca*tg+sa*ov-22,s:18+Math.random()*16,gr:20+Math.random()*24,t:0,max:0.9+Math.random()*0.6,rot:Math.random()*6.283,vr:(Math.random()-0.5)*1.4,a:0.85,k:Math.random()<0.18?1:0,f:Math.random()<0.35?1:0,dg:1.8});
}
// zarcillo de humo (como los lazos de la formación de Choso, pero saliendo hacia afuera): espiral alrededor del cuerpo que se afina hacia la cola
function rpTendril(r,t0){
 r.te.push({a0:Math.random()*6.283185,dir:Math.random()<0.7?1:-1,R0:48+Math.random()*60,turns:1.4+Math.random()*1.6,dur:0.8+Math.random()*0.5,len:0.4+Math.random()*0.2,w:8+Math.random()*6,t:t0||0,wob:Math.random()*20,sh:Math.random(),f:Math.random()<0.4?1:0});
}
function rpTePt(te,u,t){ // punto del zarcillo (u 0..1) relativo al cuerpo ACTUAL: si te mueves, giran contigo
 u=Math.max(0,Math.min(1,u));const p=player,rad=p.r*1.05+te.R0*Math.pow(u,0.85),th=te.a0+te.dir*te.turns*u,nx=Math.cos(th+1.5708),ny=Math.sin(th+1.5708),w=Math.sin(u*9+te.wob+t*6)*(0.4+u)*7*(te.sh<0.5?1:-1);
 return[p.x+Math.cos(th)*rad+nx*w,p.y+Math.sin(th)*rad+ny*w];
}
function rpFxStep(r,dt){ // mueve humo, zarcillos y estelas
 const sm=r.sm;
 for(let i=sm.length-1;i>=0;i--){const q=sm[i];q.t+=dt;if(q.t>=q.max){sm.splice(i,1);continue}
  const dr=Math.exp(-q.dg*dt);q.vx*=dr;q.vy*=dr;q.x+=q.vx*dt;q.y+=q.vy*dt;q.s+=q.gr*dt;q.rot+=q.vr*dt}
 const tn=performance.now()/1000;
 for(let i=r.te.length-1;i>=0;i--){const te=r.te[i];te.t+=dt;const U=te.t/te.dur;if(U>=1+te.len){r.te.splice(i,1);continue}
  if(U>0&&U<1&&sm.length<RPX.smCap*Q.p&&Math.random()<dt*16){const h=rpTePt(te,U,tn); // la punta va dejando humo
   sm.push({x:h[0],y:h[1],vx:(Math.random()-0.5)*40,vy:-10-Math.random()*20,s:8+Math.random()*7,gr:22+Math.random()*14,t:0,max:0.5+Math.random()*0.35,rot:Math.random()*6.283,vr:(Math.random()-0.5)*1.6,a:0.6,k:Math.random()<0.25?1:0,f:0,dg:2.4})}}
 for(let i=r.tr.length-1;i>=0;i--){r.tr[i].t+=dt;if(r.tr[i].t>=r.tr[i].max)r.tr.splice(i,1)}
 const on=r.ult.ph==='on';r.vg+=((on?1:0)-r.vg)*Math.min(1,dt*(on?9:5));if(r.vg<0.01&&!on)r.vg=0;
 if(r.sf>0)r.sf=Math.max(0,r.sf-dt*3);
}

// ---- posición de cada escopeta. i: 0 = izquierda, 1 = derecha. x,y = empuñadura; mx,my = boca; a = ángulo del arma ----
function rpGun(i){
 const p=player,r=p.rp,U=r.ult,s=i?1:-1;
 if(U.ph==='on'){ // girando: las dos armas orbitan en lados opuestos apuntando hacia afuera
  const a=U.spin+(i?Math.PI:0),d=p.r+8,ca=Math.cos(a),sa=Math.sin(a);
  return{a,aim:a,x:p.x+ca*d,y:p.y+sa*d,mx:p.x+ca*(d+30),my:p.y+sa*(d+30)}}
 // RETROCESO: el arma se echa hacia atrás (RPX.recoilBack), se abre un poco hacia afuera y la boca se levanta (RPX.recoilAng); vuelve en RPX.recoilT
 const k=r.kick[i],e=Math.pow(k,1.5),a0=p.ang,fx=Math.cos(a0),fy=Math.sin(a0),px=-fy,py=fx,back=e*RPX.recoilBack,side=e*2.4,
  x=p.x+fx*(p.r*0.55-back)+px*s*(p.r*0.85+side),y=p.y+fy*(p.r*0.55-back)+py*s*(p.r*0.85+side);
 // cada escopeta apunta directo al mouse desde su propia posición (los cañones convergen en el cursor); si el mouse está casi encima del arma se usa la dirección del cuerpo
 const tx=mouse.x+cam.x-x,ty=mouse.y+cam.y-y;
 let aim=Math.hypot(tx,ty)>6?Math.atan2(ty,tx):a0,da=aim-a0;
 da=clamp(Math.atan2(Math.sin(da),Math.cos(da)),-1.2,1.2);aim=a0+da; // límite de giro respecto al cuerpo para que no apunten hacia atrás
 const a=aim-s*e*RPX.recoilAng;
 return{a,aim,x,y,mx:x+Math.cos(a)*30,my:y+Math.sin(a)*30}
}
// fogonazo + anillo + agujas + humo en la boca del arma
function rpMuzzle(g,a){
 rings.push({x:g.mx,y:g.my,t:0,max:0.2,r0:4,r1:36,col:'255,70,95',w:4});
 rpSpark(g.mx,g.my,a,0.9,6,300);
 const r=player.rp;rpFx(r);
 for(let n=0;n<3&&r.sm.length<RPX.smCap*Q.p;n++){const q=a+(Math.random()-0.5)*0.7,v=50+Math.random()*90;
  r.sm.push({x:g.mx,y:g.my,vx:Math.cos(q)*v,vy:Math.sin(q)*v-8,s:6+Math.random()*5,gr:30+Math.random()*20,t:0,max:0.3+Math.random()*0.25,rot:Math.random()*6.283,vr:(Math.random()-0.5)*2,a:0.42,k:n===0?1:0,f:0,dg:3})}
}
// Ataque básico: una escopeta dispara un abanico de perdigones (poco alcance); el siguiente disparo sale de la otra
function reaperShoot(){
 const r=player.rp,w=CHARS[charId].w,i=r.hand;r.hand^=1;stats.shots++;
 const g=rpGun(i),a=g.aim,vol={h:0}; // el abanico sale desde la boca de ESA escopeta hacia el mouse. vol: los perdigones de un mismo disparo cuentan como un solo acierto en las estadísticas
 for(let k=0;k<w.pellets;k++){
  const f=w.pellets>1?(k/(w.pellets-1)-0.5)*2:0,pa=a+f*w.spread*0.85+(Math.random()-0.5)*w.spread*0.3,sp=w.speed*(0.88+Math.random()*0.2);
  bullets.push({x:g.mx,y:g.my,vx:Math.cos(pa)*sp,vy:Math.sin(pa)*sp,life:w.range/sp,dmg:w.dmg,r:w.r,color:RPC.pink,rp:1,vol})}
 r.kick[i]=1;r.flash[i]=1;shake=Math.max(shake,RPX.shake);sfxShotgun();
 // retroceso del cuerpo: un empujón corto hacia atrás (como el de Sangre Perforante de Choso); el movimiento normal lo absorbe solo
 player.vx-=Math.cos(a)*RPX.bodyKick;player.vy-=Math.sin(a)*RPX.bodyKick;
 rpMuzzle(g,a);
 if(parts.length<120*Q.p){const s=i?1:-1,m=0.45,v=90+Math.random()*60; // casquillo rojo que sale de lado
  parts.push({x:g.x,y:g.y,vx:-Math.sin(a)*s*v-Math.cos(a)*30,vy:Math.cos(a)*s*v-Math.sin(a)*30,t:m,max:m,color:'#c0392b',s:3.5})}
}
// Impacto de un perdigón: suma el daño para mostrar una sola cifra por disparo y carga la ulti
function rpHit(b,e,d){
 e.rpAcc=(e.rpAcc||0)+d;e.rpLast=performance.now();
 const now=e.rpLast;if(now-(e.rpFxT||0)>70){e.rpFxT=now; // un solo anillo + chispas por disparo (no por perdigón)
  rings.push({x:b.x,y:b.y,t:0,max:0.22,r0:4,r1:e.r*0.9+14,col:'255,90,115',w:3});
  burst(b.x,b.y,RPC.pink,3);burst(b.x,b.y,RPC.dark,2);rpSpark(b.x,b.y,Math.atan2(b.vy,b.vx),1.2,3,240)}
 const r=player.rp;if(r&&r.ult.ph===''){const c=CHARS[charId];r.ult.charge=Math.min(c.ult.max,r.ult.charge+c.gun.ult)}
}

// ---- ULTI: FLOR DE LA MUERTE ----
function rpStartUlt(){
 const r=player.rp,c=CHARS[charId],u=c.ult,U=r.ult;rpFx(r);
 U.charge=0;U.ph='on';U.t=0;U.tk=0;U.n=0;U.spin=player.ang;player.speed=c.speed*u.slow;
 r.kick[0]=r.kick[1]=0;r.fx.length=0;
 shake=Math.max(shake,10);hitStop=Math.max(hitStop,0.06);
 rings.push({x:player.x,y:player.y,t:0,max:0.45,r0:20,r1:u.R*1.1,col:'255,60,85',w:8});
 rings.push({x:player.x,y:player.y,t:0,max:0.7,r0:20,r1:u.R*1.5,col:'160,10,30',w:5});
 rings.push({x:player.x,y:player.y,t:0,max:0.35,r0:player.r,r1:player.r+70,col:'255,160,175',w:3});
 // estallido de humo negro: una corona de bocanadas que salen disparadas + zarcillos que empiezan a girar
 for(let i=0;i<28&&r.sm.length<RPX.smCap*Q.p*1.4;i++){const a=i/28*6.283+Math.random()*0.3,v=120+Math.random()*150;
  r.sm.push({x:player.x+Math.cos(a)*player.r*0.8,y:player.y+Math.sin(a)*player.r*0.8,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:16+Math.random()*12,gr:26+Math.random()*24,t:0,max:0.6+Math.random()*0.5,rot:Math.random()*6.283,vr:(Math.random()-0.5)*1.6,a:0.6,k:i%4===0?1:0,f:i%3===0?1:0,dg:3.2})}
 for(let i=0;i<Math.round(14*Q.p);i++)rpTendril(r,-Math.random()*0.18);
 r.sf=1;
 burst(player.x,player.y,RPC.pink,12);burst(player.x,player.y,RPC.dark,10);rpSpark(player.x,player.y,0,6.283,10,320);sfxReaperUlt();
}
function rpEndUlt(){
 const r=player.rp,c=CHARS[charId],u=c.ult,U=r.ult;
 U.ph='';U.t=0;player.speed=c.speed;shake=Math.max(shake,6);
 rings.push({x:player.x,y:player.y,t:0,max:0.4,r0:player.r*1.5,r1:u.R*0.9,col:'255,70,95',w:5});
 rings.push({x:player.x,y:player.y,t:0,max:0.55,r0:player.r*1.2,r1:u.R*0.6,col:'160,10,30',w:3});
 rpSmoke(player.x,player.y,10);
}
// Andanada de la ulti: daña a todos los enemigos dentro del área (los muros cortan los disparos) y lanza las lanzas de sangre visibles
function rpUltTick(R){
 const r=player.rp,u=CHARS[charId].ult,U=r.ult;let any=false;stats.shots++;
 for(const e of enemies){
  if(!e.health.alive||e.exploded)continue;
  const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy);if(d>R+e.r*0.5)continue;
  if(d>e.r&&rayLen(player.x,player.y,Math.atan2(dy,dx),d)<d-e.r)continue;
  const dm=e.health.damage(u.dmg);
  if(dm>0){any=true;e.rpU=(e.rpU||0)+dm;if(U.n%3===0){addDmg(e.x,e.y,e.rpU,'#ff6b82');e.rpU=0}
   if(Math.random()<0.5)burst(e.x,e.y,Math.random()<0.5?RPC.pink:RPC.dark,2)}}
 if(any)stats.hits++;
 for(let i=0;i<2;i++){const g=rpGun(i);r.fx.push({a:g.a,t:0,max:0.16,L:R*(0.82+Math.random()*0.18),w:0.3,pw:2.6+Math.random()*1.4});r.flash[i]=1;
  rpSpark(g.mx,g.my,g.a,0.8,2,300)}
 if(r.fx.length<14)r.fx.push({a:U.spin+Math.random()*6.283,t:0,max:0.13,L:R*(0.5+Math.random()*0.4),w:0.22,pw:1.8+Math.random()*1.2}); // lanzas sueltas para rellenar el círculo
 sfxReaperTick();
}

// ---- [1] FORMA ESPECTRAL (intangible) y [2] PASO DE SOMBRA (teletransporte al punto marcado con el mouse) ----
function rpGhost(){return !!(player&&player.rp&&player.rp.wf.t>0)}
function sfxWraith(){if(!sfxOk('rpwr',200))return;sfxHiss('bandpass',500,2200,0.5,0.16,1.2);sfxTone(220,70,0.5,0.14,'sawtooth')}
function sfxStep(){if(!sfxOk('rpst',150))return;sfxTone(420,90,0.35,0.14,'sawtooth');sfxHiss('bandpass',900,3000,0.3,0.12,1.0)}
function rpSkills(dt,c){ // devuelve true mientras alguna habilidad impide disparar / lanzar la ulti
 const r=player.rp,V=c.wraith,S=c.step,wf=r.wf,sh=r.sh;rpFx(r);
 wf.cd=Math.max(0,wf.cd-dt*upCdr());sh.cd=Math.max(0,sh.cd-dt*upCdr());
 const k1=!!keys.Digit1,k2=!!keys.Digit2,e1=k1&&!r.p1,e2=k2&&!r.p2;r.p1=k1;r.p2=k2;
 if(wf.t>0){ // forma espectral activa: humo constante y un latido de anillo oscuro
  wf.t-=dt;if(Math.random()<dt*30)rpSmoke(player.x,player.y,1);
  wf.pt=(wf.pt||0)-dt;if(wf.pt<=0){wf.pt=0.28;rings.push({x:player.x,y:player.y,t:0,max:0.5,r0:player.r*0.8,r1:player.r+36,col:'160,10,30',w:3})}
  if(wf.t<=0){wf.t=0;player.speed=c.speed;player.health.invulnerable=mode==='test'&&god;
   rings.push({x:player.x,y:player.y,t:0,max:0.35,r0:player.r,r1:player.r+50,col:'255,70,95',w:5});rpSmoke(player.x,player.y,8)}
  return true}
 if(sh.ph===''){
  if(e1&&wf.cd<=0){wf.t=V.dur;wf.cd=V.cd;wf.pt=0;player.speed=c.speed*V.spd;player.health.invulnerable=true;
   rings.push({x:player.x,y:player.y,t:0,max:0.4,r0:player.r*0.6,r1:player.r+64,col:'255,60,85',w:6});
   rings.push({x:player.x,y:player.y,t:0,max:0.55,r0:player.r*0.6,r1:player.r+90,col:'160,10,30',w:3});
   rpSmoke(player.x,player.y,12);shake=Math.max(shake,3);sfxWraith();return true}
  if(e2&&sh.cd<=0)sh.ph='mark'}
 if(sh.ph==='mark'){ // mientras mantienes la tecla, el marcador sigue al mouse (limitado por el alcance)
  const dx=mouse.x+cam.x-player.x,dy=mouse.y+cam.y-player.y,d=Math.hypot(dx,dy)||1,k=Math.min(1,S.range/d);
  sh.x=clamp(player.x+dx*k,player.r,WW-player.r);sh.y=clamp(player.y+dy*k,player.r,WH-player.r);
  rpConverge(dt,sh.x,sh.y,10); // gotas de sombra que se concentran en el destino
  if(!k2){sh.ph='warp';sh.t=0;sfxStep()}
  return true}
 if(sh.ph==='warp'){
  sh.t+=dt;if(Math.random()<dt*40)rpSmoke(player.x,player.y,1);
  rpConverge(dt,sh.x,sh.y,26);
  if(sh.t>=S.delay){
   const ox=player.x,oy=player.y;
   rings.push({x:ox,y:oy,t:0,max:0.35,r0:player.r,r1:player.r+56,col:'255,60,85',w:6});rpSmoke(ox,oy,12);
   player.x=sh.x;player.y=sh.y;player.vx=0;player.vy=0;pushOut(player);
   r.tr.push({x0:ox,y0:oy,x1:player.x,y1:player.y,t:0,max:0.5,w:7}); // estela afilada entre el punto de salida y el de llegada (como la Embestida de Maki / el rayo de Choso)
   rings.push({x:player.x,y:player.y,t:0,max:0.4,r0:player.r*0.5,r1:player.r+70,col:'255,160,175',w:6});
   rings.push({x:player.x,y:player.y,t:0,max:0.55,r0:player.r*0.5,r1:player.r+96,col:'160,10,30',w:3});
   rpSmoke(player.x,player.y,14);shake=Math.max(shake,4);
   sh.ph='';sh.cd=S.cd}
  return true}
 return false}
function rpConverge(dt,x,y,rate){ // gotas que convergen hacia el punto marcado (como las gotas que se concentran en Choso al cargar Sangre Perforante)
 if(parts.length>=150*Q.p||Math.random()>=dt*rate)return;
 const a=Math.random()*6.283,d=player.r+24+Math.random()*18,m=0.22;
 parts.push({x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,vx:-Math.cos(a)*d/m,vy:-Math.sin(a)*d/m,t:m,max:m,color:Math.random()<0.5?RPC.pink:RPC.mid,s:2+Math.random()*2.5});
}
function drawRpMark(){ // marcador del teletransporte (coordenadas del mundo)
 const r=player.rp;if(!r||r.sh.ph==='')return;const sh=r.sh,t=performance.now()/1000,k=sh.ph==='warp'?Math.min(1,sh.t/CHARS[charId].step.delay):0,pu=0.5+0.5*Math.sin(t*10);
 ctx.save();
 ctx.lineCap='round';ctx.setLineDash([14,12]);ctx.lineDashOffset=-t*140; // guía punteada que corre hacia el destino (la de Sangre Perforante)
 ctx.strokeStyle='rgba(255,70,100,'+(0.3+0.3*k)+')';ctx.lineWidth=1.5+2*k;ctx.beginPath();ctx.moveTo(player.x,player.y);ctx.lineTo(sh.x,sh.y);ctx.stroke();ctx.setLineDash([]);
 const R=player.r*(1.7+0.3*pu)+k*14,g=ctx.createRadialGradient(sh.x,sh.y,0,sh.x,sh.y,R); // brillo del destino
 g.addColorStop(0,'rgba(255,215,222,'+(0.22+0.4*k)+')');g.addColorStop(0.4,'rgba(255,60,90,'+(0.3+0.2*k)+')');g.addColorStop(1,'rgba(255,60,90,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(sh.x,sh.y,R,0,7);ctx.fill();
 ctx.fillStyle='rgba(8,5,12,'+(0.4+0.35*k)+')';ctx.beginPath();ctx.arc(sh.x,sh.y,player.r,0,7);ctx.fill(); // sombra oscura donde aparecerá
 ctx.strokeStyle=RPC.pink;ctx.lineWidth=3;ctx.beginPath();ctx.arc(sh.x,sh.y,player.r*(1.15+0.1*Math.sin(t*10))+k*10,0,7);ctx.stroke();
 const k2=(t*2.4)%1;ctx.strokeStyle='rgba(255,90,115,'+(0.55*(1-k2))+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(sh.x,sh.y,player.r*(2.7-1.5*k2),0,7);ctx.stroke(); // anillo que converge
 ctx.strokeStyle=RPC.pink;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(sh.x-8,sh.y);ctx.lineTo(sh.x+8,sh.y);ctx.moveTo(sh.x,sh.y-8);ctx.lineTo(sh.x,sh.y+8);ctx.stroke();
 ctx.restore()}
function rpChip(y,key,name,frac,rdy,on,txt){
 const x=14;ctx.save();ctx.fillStyle='rgba(10,12,18,.75)';ctx.beginPath();ctx.roundRect(x,y,150,26,8);ctx.fill();
 ctx.fillStyle=on?'rgba(255,90,90,.45)':'rgba(255,90,90,.18)';ctx.beginPath();ctx.roundRect(x+1,y+1,148*Math.max(0.06,Math.min(1,frac)),24,7);ctx.fill();
 ctx.strokeStyle=on||rdy?'#ff5a5a':'rgba(255,255,255,.14)';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x,y,150,26,8);ctx.stroke();
 ctx.fillStyle=rdy||on?'#ff5a5a':'#2a2840';ctx.beginPath();ctx.roundRect(x+4,y+4,18,18,5);ctx.fill();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=rdy||on?'#2a0508':'#6b6785';ctx.font='bold 12px system-ui';ctx.fillText(key,x+13,y+14);
 ctx.textAlign='left';ctx.fillStyle=rdy||on?'#fff':'#6b7285';ctx.fillText(name,x+28,y+14);
 ctx.textAlign='right';ctx.fillStyle=on?'#ffd0d0':'#8d94a3';ctx.font='11px system-ui';ctx.fillText(txt,x+144,y+14);
 ctx.restore();ctx.textBaseline='alphabetic'}
function rpChips(){
 if(cfg.touch)return;const c=CHARS[charId],r=player.rp,wf=r.wf,sh=r.sh,V=c.wraith,S=c.step,wOn=wf.t>0,sOn=sh.ph!=='';
 rpChip(H-62,'1','Espectral',wOn?wf.t/V.dur:1-wf.cd/V.cd,!wOn&&wf.cd<=0,wOn,wOn?wf.t.toFixed(1)+'s':wf.cd>0?wf.cd.toFixed(1)+'s':'LISTO');
 rpChip(H-92,'2','Paso',sOn?1:1-sh.cd/S.cd,!sOn&&sh.cd<=0,sOn,sOn?(sh.ph==='mark'?'SUELTA':'...'):sh.cd>0?sh.cd.toFixed(1)+'s':'LISTO')}

function updateReaper(dt){
 const r=player.rp;if(!r)return;
 const c=CHARS[charId],w=c.w,u=c.ult,U=r.ult;rpFx(r);
 for(let i=0;i<2;i++){if(r.kick[i]>0)r.kick[i]=Math.max(0,r.kick[i]-dt/RPX.recoilT);if(r.flash[i]>0)r.flash[i]=Math.max(0,r.flash[i]-dt/0.09)}
 for(let i=r.fx.length-1;i>=0;i--){r.fx[i].t+=dt;if(r.fx[i].t>=r.fx[i].max)r.fx.splice(i,1)}
 rpFxStep(r,dt);
 const now=performance.now();
 for(const e of enemies)if(e.rpAcc>0&&now-e.rpLast>70){addDmg(e.x,e.y,e.rpAcc,'#ff6b82');e.rpAcc=0} // cifra de daño del disparo, una vez que aterrizan todos los perdigones
 if(!player.health.alive)return;
 if(U.ph===''){
  const bz=rpSkills(dt,c); // true mientras Forma Espectral o Paso de Sombra impiden atacar
  if(!bz&&U.charge>=u.max&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight)){rpStartUlt();return} // ulti: barra llena + Espacio / Q / Shift
  r.cd-=dt*upAtkSpeed();
  if(!bz&&mouse.down&&r.cd<=0){reaperShoot();r.cd=1/w.rate}
  return}
 // ---- FLOR DE LA MUERTE: gira disparando en todas direcciones, envuelto en un aura de humo negro ----
 U.t+=dt;U.tk-=dt;U.spin+=u.spin*dt;
 const R=u.R*Math.min(1,0.3+U.t*6);
 shake=Math.max(shake,1.6);
 r.se+=dt*RPX.aura*Q.p;let n=0;while(r.se>=1&&n++<6){r.se-=1;if(r.sm.length<RPX.smCap*Q.p*1.4)rpAuraPuff(r)} // humo del aura
 r.tt-=dt;if(r.tt<=0&&r.te.length<RPX.teCap*Q.p){rpTendril(r,0);r.tt=0.05+Math.random()*0.08} // zarcillos
 let guard=0;while(U.tk<=0&&guard++<3){U.tk+=u.tick;U.n++;rpUltTick(R)}
 if(U.t>=u.dur)rpEndUlt();
}

// ======================================================================
// ---- Dibujo ----
function drawPellet(b){ // perdigón: estela de tres capas (rojo oscuro -> rojo vivo -> núcleo rosado) como la Sangre Perforante, pero diminuta
 const k=Math.min(1,b.life/0.05+0.1),sp=Math.hypot(b.vx,b.vy)||1,tx=b.x-b.vx*0.03,ty=b.y-b.vy*0.03,R=b.r;
 ctx.lineCap='round';
 ctx.strokeStyle='rgba(120,8,28,'+0.42*k+')';ctx.lineWidth=R*2.6;ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(tx,ty);ctx.stroke();
 ctx.strokeStyle='rgba(255,42,74,'+0.8*k+')';ctx.lineWidth=R*1.3;ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x-b.vx*0.02,b.y-b.vy*0.02);ctx.stroke();
 ctx.lineCap='butt';
 ctx.fillStyle='rgba(255,60,90,'+0.26*k+')';ctx.beginPath();ctx.arc(b.x,b.y,R*1.9,0,7);ctx.fill();
 ctx.fillStyle='rgba(255,240,243,'+k+')';ctx.beginPath();ctx.arc(b.x,b.y,R,0,7);ctx.fill();
}
function reaperOrb(e,alpha){ // cuerpo: capa de humo oscuro con borde carmesí y máscara blanca que mira hacia donde apuntas (en la ulti, hacia donde gira)
 const rp=player.rp,U=rp?rp.ult:null,on=!!U&&U.ph==='on',f=on?U.spin:e.ang,t=performance.now()/1000,pu=0.5+0.5*Math.sin(t*(on?9:3));
 const kk=rp&&!on?Math.max(rp.kick[0],rp.kick[1]):0,sh=Math.pow(kk,1.5)*RPX.bodyShift; // al disparar el cuerpo se hunde un poco hacia atrás
 const x=e.x-Math.cos(e.ang)*sh,y=e.y-Math.sin(e.ang)*sh,r=e.r;
 ctx.globalAlpha=alpha*(rp&&rp.wf.t>0?0.36+0.1*Math.sin(t*14):1); // forma espectral: cuerpo translúcido
 ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.ellipse(e.x+2,e.y+r*0.78,r*0.92,r*0.38,0,0,7);ctx.fill();
 if(on){const g0=ctx.createRadialGradient(x,y,r*0.6,x,y,r*2.4);g0.addColorStop(0,'rgba(225,25,55,'+(0.3+0.18*pu)+')');g0.addColorStop(1,'rgba(225,25,55,0)');ctx.fillStyle=g0;ctx.beginPath();ctx.arc(x,y,r*2.4,0,7);ctx.fill()}
 for(let i=0;i<4;i++){const a=t*1.3+i*1.5708,rr=r*(0.95+0.12*Math.sin(t*3+i));ctx.fillStyle='rgba(20,21,30,.55)';ctx.beginPath();ctx.arc(x+Math.cos(a)*rr,y+Math.sin(a)*rr*0.9+2,r*0.3,0,7);ctx.fill()} // jirones de humo
 if(on){const nd=7;for(let i=0;i<nd;i++){const a=t*(1.5+0.15*(i%3))+i*6.283/nd,rr=r*(1.5+0.1*Math.sin(t*2+i)),dr=2+1.4*((i*7)%3)/2;ctx.fillStyle=i%2?RPC.mid:RPC.hot;ctx.beginPath();ctx.arc(x+Math.cos(a)*rr,y+Math.sin(a)*rr,dr,0,7);ctx.fill()}} // gotas que orbitan (las de la esfera de Choso)
 const g=ctx.createRadialGradient(x-r*0.3,y-r*0.35,r*0.1,x,y,r);g.addColorStop(0,'#454a5e');g.addColorStop(0.6,'#1d1f2a');g.addColorStop(1,'#0c0d13');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
 ctx.strokeStyle=on?'rgba(255,77,103,.95)':'rgba(200,40,60,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r-0.8,0,7);ctx.stroke();
 if(on){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(255,60,90,'+(0.3+0.3*pu)+')';ctx.lineWidth=9;ctx.beginPath();ctx.arc(x,y,r-0.8,0,7);ctx.stroke();ctx.restore()} // borde incandescente
 const fx=Math.cos(f),fy=Math.sin(f),mx=x+fx*r*0.34,my=y+fy*r*0.34;
 ctx.fillStyle='#ece9e2';ctx.beginPath();ctx.ellipse(mx,my,r*0.5,r*0.43,f+1.5708,0,7);ctx.fill();
 ctx.fillStyle=on?RPC.neon:'#12121a';
 for(const s of[-1,1]){ctx.beginPath();ctx.ellipse(mx+fx*r*0.07-fy*s*r*0.19,my+fy*r*0.07+fx*s*r*0.19,r*0.12,r*0.05,f+s*0.45,0,7);ctx.fill()} // ojos rasgados
 const hf=e.health&&e.health.hitAt?1-(performance.now()-e.health.hitAt)/110:0;
 if(hf>0){ctx.fillStyle='rgba(255,255,255,'+0.75*hf+')';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
 ctx.font='bold '+(r>24?16:r>15?13:11)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.75)';ctx.strokeText(Math.ceil(e.health.hp),x,y+1);ctx.fillStyle='#fff';ctx.fillText(Math.ceil(e.health.hp),x,y+1);
 ctx.globalAlpha=1;
}
function rpDrawGun(g,fl,hot){
 ctx.save();ctx.translate(g.x,g.y);ctx.rotate(g.a);
 ctx.fillStyle='#2a1c16';ctx.fillRect(-9,-3.2,10,6.4); // culata
 ctx.fillStyle='#4c5164';ctx.fillRect(0,-5,29,4.2);ctx.fillRect(0,0.8,29,4.2); // cañones dobles
 ctx.fillStyle='#8f97ad';ctx.fillRect(0,-5,29,1.1);ctx.fillRect(0,0.8,29,1.1); // brillo
 ctx.fillStyle='#16171e';ctx.fillRect(27,-5.2,3.4,10.4); // bocas
 ctx.fillStyle='#b3243d';ctx.fillRect(10,-5.4,2.6,10.8); // banda roja
 ctx.fillStyle='#101116';ctx.beginPath();ctx.arc(-3,0,4.2,0,7);ctx.fill(); // mano
 if(hot>0){ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,40,75,'+0.5*hot+')';ctx.fillRect(0,-5,29,4.2);ctx.fillRect(0,0.8,29,4.2)} // cañones al rojo tras disparar
 ctx.restore();
 if(fl>0){ // fogonazo: brillo rojo-rosado + picos de sangre hacia adelante (la forma de los picos de la ulti de Choso)
  const rad=12+26*fl;ctx.save();ctx.globalCompositeOperation='lighter';
  const q=ctx.createRadialGradient(g.mx,g.my,1,g.mx,g.my,rad);q.addColorStop(0,'rgba(255,240,244,'+fl+')');q.addColorStop(0.35,'rgba(255,60,90,'+0.75*fl+')');q.addColorStop(1,'rgba(160,10,30,0)');
  ctx.fillStyle=q;ctx.beginPath();ctx.arc(g.mx,g.my,rad,0,7);ctx.fill();
  ctx.globalCompositeOperation='source-over';ctx.translate(g.mx,g.my);ctx.rotate(g.a);
  const offs=[-0.55,-0.28,0,0.28,0.55];
  for(let i=0;i<5;i++){const L=(54-Math.abs(offs[i])*40)*fl+10,wd=(3.6-Math.abs(offs[i])*2)*fl+0.8;
   ctx.save();ctx.rotate(offs[i]);ctx.fillStyle=i%2?RPC.mid:RPC.hot;ctx.beginPath();ctx.moveTo(0,-wd);ctx.lineTo(L,0);ctx.lineTo(0,wd);ctx.closePath();ctx.fill();
   if(i===2){ctx.fillStyle=RPC.core;ctx.beginPath();ctx.moveTo(0,-wd*0.4);ctx.lineTo(L*0.8,0);ctx.lineTo(0,wd*0.4);ctx.closePath();ctx.fill()}
   ctx.restore()}
  ctx.restore()}
}
function rpPuff(q,spr){ // una bocanada de humo (sprite escalado, rotado y con alpha que sube rápido y se apaga despacio)
 const u=q.t/q.max,al=q.a*Math.min(1,u/0.12)*Math.pow(1-u,1.2);if(al<0.01)return;
 ctx.globalAlpha=al;ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.rot);ctx.drawImage(q.k?spr.r:spr.k,-q.s,-q.s,q.s*2,q.s*2);ctx.restore()}
function rpDrawSmoke(r,front){const spr=rpSprites();for(const q of r.sm)if(!!q.f===front)rpPuff(q,spr);ctx.globalAlpha=1}
function rpDrawTendrils(r,front){ // zarcillo de humo: cinta continua con borde carmesí y centro negro que se afina hacia la cola (los lazos de Choso, pero de humo)
 const t=performance.now()/1000,n=14;
 for(const te of r.te){
  if(!!te.f!==front)continue;const U=te.t/te.dur;if(U<=0)continue;
  const pts=[];for(let k=0;k<=n;k++){const u=U-te.len*k/n;if(u<0)break;pts.push(rpTePt(te,u,t))}
  const m=pts.length;if(m<3)continue;
  const fade=U>1?Math.max(0,1-(U-1)/te.len):1,gr=Math.min(1,U*4)*fade,A=[],B=[],C=[],D=[]; // A/B: lados del borde carmesí · C/D: lados del centro negro
  for(let k=0;k<m;k++){
   const a=pts[Math.max(0,k-1)],b=pts[Math.min(m-1,k+1)],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,w=te.w*gr*Math.pow(1-k/(m-1),0.8),p=pts[k];
   A.push([p[0]+nx*w*1.05,p[1]+ny*w*1.05]);B.push([p[0]-nx*w*1.05,p[1]-ny*w*1.05]);C.push([p[0]+nx*w*0.62,p[1]+ny*w*0.62]);D.push([p[0]-nx*w*0.62,p[1]-ny*w*0.62])}
  const fillRibbon=(P,Q2,col,al)=>{ctx.globalAlpha=al;ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(P[0][0],P[0][1]);for(let k=1;k<m;k++)ctx.lineTo(P[k][0],P[k][1]);for(let k=m-1;k>=0;k--)ctx.lineTo(Q2[k][0],Q2[k][1]);ctx.closePath();ctx.fill()};
  fillRibbon(A,B,RPC.dark,0.75*fade);
  fillRibbon(C,D,RPC.ink,0.95*fade);
  if(fade>0.05){ // filo carmesí brillante en la parte de la cabeza
   ctx.globalAlpha=0.7*fade;ctx.strokeStyle=RPC.neon;ctx.lineWidth=Math.max(0.8,te.w*gr*0.22);ctx.lineCap='round';ctx.lineJoin='round';
   ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let k=1;k<=Math.floor(m*0.45);k++)ctx.lineTo(pts[k][0],pts[k][1]);ctx.stroke();ctx.lineCap='butt'}
  if(U<1){ctx.globalAlpha=0.95;ctx.fillStyle=RPC.pink;ctx.beginPath();ctx.arc(pts[0][0],pts[0][1],Math.max(1.5,te.w*gr*0.34),0,7);ctx.fill()} // brasa en la punta
 }
 ctx.globalAlpha=1;
}
function rpDrawTrails(r){ // estela del Paso de Sombra: lente afilada de tres capas (humo negro -> rojo -> núcleo rosado)
 for(const q of r.tr){
  const p=q.t/q.max,k=1-p;if(k<=0)continue;
  const dx=q.x1-q.x0,dy=q.y1-q.y0,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,w=q.w*(0.25+0.75*k);
  const poly=wh=>{ctx.beginPath();ctx.moveTo(q.x0,q.y0);ctx.quadraticCurveTo(q.x0+dx*0.55+nx*wh*2,q.y0+dy*0.55+ny*wh*2,q.x1,q.y1);ctx.quadraticCurveTo(q.x0+dx*0.55-nx*wh*2,q.y0+dy*0.55-ny*wh*2,q.x0,q.y0);ctx.closePath()};
  ctx.save();
  ctx.globalAlpha=0.55*k;ctx.fillStyle=RPC.ink;poly(w*1.7);ctx.fill();
  ctx.globalAlpha=0.85*k;ctx.fillStyle=RPC.hot;poly(w*0.9);ctx.fill();
  ctx.globalAlpha=k;ctx.fillStyle=RPC.core;poly(w*0.32);ctx.fill();
  ctx.restore()}
}
function drawReaper(){drawRpMark(); // las dos escopetas (encima del cuerpo) y el humo que pasa por delante
 const r=player.rp;if(!r)return;rpFx(r);const U=r.ult;
 rpDrawSmoke(r,true);rpDrawTendrils(r,true);
 if(rpGhost())return;
 if(U.ph==='on'){ // estela circular del giro: tres capas, como los rayos de Choso
  const gd=player.r+8+15;ctx.lineCap='butt';
  for(let i=0;i<2;i++){const a=U.spin+(i?Math.PI:0);
   for(let k=0;k<6;k++){
    ctx.strokeStyle='rgba(160,10,30,'+(0.4-k*0.06)+')';ctx.lineWidth=11-k*1.4;ctx.beginPath();ctx.arc(player.x,player.y,gd,a-(k+1)*0.17,a-k*0.17);ctx.stroke();
    ctx.strokeStyle='rgba(255,60,90,'+(0.58-k*0.09)+')';ctx.lineWidth=5.5-k*0.7;ctx.beginPath();ctx.arc(player.x,player.y,gd,a-(k+1)*0.17,a-k*0.17);ctx.stroke()}}
 }
 for(let i=0;i<2;i++)rpDrawGun(rpGun(i),r.flash[i],U.ph==='on'?0.35:r.kick[i]);
}
function drawRpUnder(){ // debajo del jugador: suelo de la ulti, lanzas de sangre, aura de humo, estelas y zarcillos
 const r=player&&player.rp;if(!r||!player.health.alive)return;rpFx(r);
 const U=r.ult,u=CHARS[charId].ult,x=player.x,y=player.y,t=performance.now()/1000,on=U.ph==='on';
 if(on){ // suelo del área: oscuro en el centro, carmesí en el borde, con anillos punteados que giran
  const R=u.R*Math.min(1,0.3+U.t*6),fade=Math.min(1,(u.dur-U.t)/0.4);
  const g=ctx.createRadialGradient(x,y,R*0.15,x,y,R);g.addColorStop(0,'rgba(8,2,8,.10)');g.addColorStop(0.7,'rgba(40,4,16,.16)');g.addColorStop(1,'rgba(200,20,50,.30)');
  ctx.globalAlpha=fade;ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.fill();
  ctx.strokeStyle='rgba(30,0,10,.55)';ctx.lineWidth=7;ctx.beginPath();ctx.arc(x,y,R-3,0,7);ctx.stroke();
  ctx.strokeStyle='rgba(255,70,100,.8)';ctx.lineWidth=2.5;ctx.setLineDash([14,10]);ctx.lineDashOffset=-t*60;ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.stroke();
  ctx.strokeStyle='rgba(255,70,100,.28)';ctx.lineWidth=1.6;ctx.setLineDash([6,14]);ctx.lineDashOffset=t*40;ctx.beginPath();ctx.arc(x,y,R*0.62,0,7);ctx.stroke();ctx.setLineDash([]);
  ctx.save();ctx.globalCompositeOperation='lighter';const g2=ctx.createRadialGradient(x,y,R*0.84,x,y,R*1.1);g2.addColorStop(0,'rgba(255,40,70,0)');g2.addColorStop(0.5,'rgba(255,40,70,.26)');g2.addColorStop(1,'rgba(255,40,70,0)');ctx.fillStyle=g2;ctx.beginPath();ctx.arc(x,y,R*1.1,0,7);ctx.fill();ctx.restore();
  ctx.globalAlpha=1}
 for(const f of r.fx){ // lanzas de sangre de cada andanada (la forma del rayo de Sangre Perforante, en pequeño)
  const p=f.t/f.max,k=1-p,L=f.L*Math.min(1,p*5+0.15),ca=Math.cos(f.a),sa=Math.sin(f.a),x0=x+ca*(player.r+14),y0=y+sa*(player.r+14),hx=x0+ca*L,hy=y0+sa*L,nx=-sa,ny=ca,w=(f.pw||3)*(0.4+0.6*k);
  const poly=wh=>{ctx.beginPath();ctx.moveTo(x0+nx*wh*0.3,y0+ny*wh*0.3);ctx.lineTo(hx+nx*wh,hy+ny*wh);ctx.lineTo(hx+ca*wh*2.2,hy+sa*wh*2.2);ctx.lineTo(hx-nx*wh,hy-ny*wh);ctx.lineTo(x0-nx*wh*0.3,y0-ny*wh*0.3);ctx.closePath()};
  ctx.save();
  ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,40,70,'+0.1*k+')';ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x0+Math.cos(f.a-f.w)*L,y0+Math.sin(f.a-f.w)*L);ctx.lineTo(x0+Math.cos(f.a+f.w)*L,y0+Math.sin(f.a+f.w)*L);ctx.closePath();ctx.fill();ctx.globalCompositeOperation='source-over';
  ctx.globalAlpha=0.3*k;ctx.fillStyle=RPC.red;poly(w*2.4);ctx.fill();
  ctx.globalAlpha=0.85*k;ctx.fillStyle=RPC.neon;poly(w*1.3);ctx.fill();
  ctx.globalAlpha=k;ctx.fillStyle=RPC.core;poly(w*0.5);ctx.fill();
  ctx.restore()}
 rpDrawTrails(r);
 if(r.vg>0.02){ // AURA NEGRA: oscurece el suelo alrededor del cuerpo y le pone un borde carmesí que late
  const v=r.vg,pu=0.5+0.5*Math.sin(t*7),pr=player.r;
  let g=ctx.createRadialGradient(x,y,pr*0.6,x,y,pr*4.4);g.addColorStop(0,'rgba(4,2,8,'+0.66*v+')');g.addColorStop(0.55,'rgba(6,3,10,'+0.34*v+')');g.addColorStop(1,'rgba(6,3,10,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,pr*4.4,0,7);ctx.fill();
  ctx.save();ctx.globalCompositeOperation='lighter';g=ctx.createRadialGradient(x,y,pr*1.2,x,y,pr*3.3);g.addColorStop(0,'rgba(210,20,50,0)');g.addColorStop(0.45,'rgba(210,20,50,'+(0.16+0.1*pu)*v+')');g.addColorStop(1,'rgba(210,20,50,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,pr*3.3,0,7);ctx.fill();ctx.restore()}
 if(rpGhost()){ // forma espectral: halo oscuro con borde carmesí tenue
  const wf=r.wf,v=Math.min(1,wf.t/0.3),pr=player.r,g=ctx.createRadialGradient(x,y,pr*0.8,x,y,pr*3);
  g.addColorStop(0,'rgba(6,3,10,'+0.4*v+')');g.addColorStop(0.6,'rgba(120,8,28,'+0.14*v+')');g.addColorStop(1,'rgba(120,8,28,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,pr*3,0,7);ctx.fill()}
 rpDrawSmoke(r,false);rpDrawTendrils(r,false);
}
function drawRpScreen(){ // pantalla (coordenadas de pantalla): viñeta roja oscura durante la ulti + destello al activarla (como la de la formación de Choso)
 const r=player&&player.rp;if(!r||!r.sm||!player.health.alive)return;
 const k=r.vg*0.85,sf=r.sf;if(k<0.01&&sf<=0)return;
 if(k>=0.01){
  const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.25,W/2,H/2,Math.max(W,H)*0.75);g.addColorStop(0,'rgba(40,0,10,0)');g.addColorStop(1,'rgba(40,0,10,'+0.6*k+')');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='rgba(180,10,35,'+0.06*k+')';ctx.fillRect(0,0,W,H)}
 if(sf>0){ctx.fillStyle='rgba(200,15,40,'+0.2*sf*sf+')';ctx.fillRect(0,0,W,H)}
}
function drawRpHud(){
 rpChips();
 const u=CHARS[charId].ult,U=player.rp.ult;
 if(U.ph!=='on'){drawChargeBar(u,U.charge);return}
 const left=Math.max(0,u.dur-U.t);
 drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>{ctx.fillStyle='#2a3142';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=u.theme.fill;ctx.fillRect(bx,by,bw*left/u.dur,bh)},'ACTIVA · '+left.toFixed(1)+'s','#fff');
}
