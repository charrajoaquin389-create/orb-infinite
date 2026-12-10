// ---- ENEMIGOS DE ÉLITE: versiones especiales de enemigos existentes (Blindado · Frenético · Vampírico) ----
// Salen solo en las oleadas normales (spawnEnemy, js/02). Números en ELITE (aquí). Se engancha en:
//  js/02 spawnEnemy (sorteo y ajuste de stats) · js/03 hurtPlayer (curación vampírica) y bala del Shooter (own)
//  js/07 bucle de dibujo (drawElite) · js/09 bumerán (own) · js/14 bestiario (entradas eArmor/eFrenzy/eVamp)
const ELITE={
 minWave:3,      // primera oleada en la que pueden aparecer
 base:0.07,      // probabilidad de que un enemigo apto sea élite en minWave
 perWave:0.03,   // +3 % por cada oleada siguiente
 max:0.32,       // tope de probabilidad
 maxAlive:6,     // máximo de élites vivos a la vez
 scoreMul:2.5,   // puntos (y XP) que da un élite respecto al enemigo normal
 types:{
  armor:{n:'Blindado', col:'#9db4cf',ico:'🛡',dmg:0.5},                          // dmg: multiplicador del daño que recibe (0.5 = -50 %)
  frenzy:{n:'Frenético',col:'#ffb21f',ico:'⚡',spd:1.75,cap:340,hp:0.85},          // spd: x velocidad (tope cap px/s) · hp: x vida (más frágil)
  vamp:{n:'Vampírico',col:'#e0183f',ico:'🩸',heal:0.8,hp:1.1}                      // heal: fracción del daño que hace que se cura · hp: x vida
 }
};
// qué tipos de élite admite cada enemigo (los especiales, jefes y crías quedan fuera)
function eliteKinds(k){
 const b=ENEMIES[k];
 if(!b||b.boss||b.mini||b.still||b.dodge||b.immortal||b.brood||b.mimic||b.leech||b.phantom||b.echo)return[];
 const o=['armor'];
 if(!b.exploder&&k!=='runner')o.push('frenzy'); // el Explosivo y el Runner ya son rapidísimos
 if(b.dmg>0&&!b.exploder&&!b.healer&&!b.mortar)o.push('vamp'); // necesita golpear al jugador para curarse
 return o;
}
// sorteo: devuelve 'armor' | 'frenzy' | 'vamp' o null
function eliteRoll(k){
 if(wave<ELITE.minWave)return null;
 const ok=eliteKinds(k);if(!ok.length)return null;
 let n=0;for(const e of enemies)if(e.elite&&e.health.alive)n++;
 if(n>=ELITE.maxAlive)return null;
 const p=Math.min(ELITE.max,ELITE.base+ELITE.perWave*(wave-ELITE.minWave));
 return Math.random()<p?ok[Math.floor(Math.random()*ok.length)]:null;
}
// 1) ajusta las stats ANTES de crear la vida (t es una copia propia de este enemigo)
function eliteTune(t,type){
 const E=ELITE.types[type];
 t.score=Math.round(t.score*ELITE.scoreMul);
 if(E.hp)t.hp=Math.max(1,Math.round(t.hp*E.hp));
 if(E.spd)t.speed=Math.min(E.cap,t.speed*E.spd);
}
// 2) marca al enemigo ya creado
function eliteInit(e,type){
 const E=ELITE.types[type];
 e.elite=type;e.eliteT=Math.random()*6.283;e.vampAt=-1e9;e.lx=e.x;e.ly=e.y;e.lvx=0;e.lvy=0;
 if(type==='armor'){ // Blindado: todo el daño que recibe se reduce a la mitad
  const h=e.health,od=h.damage;
  h.damage=v=>{const d=od(v*E.dmg);if(d>0&&Math.random()<0.5)burst(e.x,e.y,'#d6e4f5',2);return d};
 }
}
// 3) Vampírico: se cura una parte del daño que le hace al jugador (se llama desde hurtPlayer, js/03)
function eliteVamp(e,d){
 if(!e||e.elite!=='vamp'||!e.health||!e.health.alive)return;
 const h=e.health,g=Math.min(h.max-h.hp,Math.max(1,Math.round(d*ELITE.types.vamp.heal)));
 e.vampAt=performance.now();
 if(g<=0)return;
 h.heal(g);
 if(dmgNums.length<60)dmgNums.push({x:e.x,y:e.y-e.r-6,n:'+'+g,t:0.7,color:'#ff5d7d'});
 rings.push({x:e.x,y:e.y,t:0,max:0.3,r0:e.r,r1:e.r+16,col:'224,24,63',w:3});
 burst(e.x,e.y,'#ff4d6d',3);
}
// 4) dibujo: aura y marcas sobre el cuerpo (se llama después de orb(), js/07)
function drawElite(e){
 const E=ELITE.types[e.elite],t=performance.now()/1000+e.eliteT,r=e.r,x=e.x,y=e.y;
 const dt=1/60,vx=(x-e.lx)/dt,vy=(y-e.ly)/dt;e.lvx+=(vx-e.lvx)*0.25;e.lvy+=(vy-e.lvy)*0.25;e.lx=x;e.ly=y; // velocidad suavizada para las estelas
 ctx.save();ctx.lineCap='round';
 if(e.elite==='armor'){
  ctx.strokeStyle='#cfe0f2';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,r+2,0,7);ctx.stroke(); // coraza
  ctx.strokeStyle='#5d7490';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,r+4.5,0,7);ctx.stroke();
  ctx.fillStyle='#e8f1fb';
  for(let i=0;i<6;i++){const a=i*1.0472+0.3;ctx.beginPath();ctx.arc(x+Math.cos(a)*(r+2),y+Math.sin(a)*(r+2),2.2,0,7);ctx.fill()} // remaches
  const g=0.5+0.5*Math.sin(t*2.2);ctx.strokeStyle='rgba(255,255,255,'+(0.15+0.25*g)+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r+0.5,-2.4+g*0.8,-1.2+g*0.8);ctx.stroke(); // brillo metálico
 }else if(e.elite==='frenzy'){
  const sp=Math.hypot(e.lvx,e.lvy);
  if(sp>30){const ux=e.lvx/sp,uy=e.lvy/sp,nx=-uy,ny=ux; // líneas de velocidad detrás
   ctx.strokeStyle='rgba(255,190,60,.6)';ctx.lineWidth=2.5;
   for(let i=-1;i<=1;i++){const o=i*r*0.55,L=r*(1.1+0.5*Math.abs(Math.sin(t*14+i)));ctx.beginPath();ctx.moveTo(x-ux*r*0.6+nx*o,y-uy*r*0.6+ny*o);ctx.lineTo(x-ux*(r*0.6+L)+nx*o,y-uy*(r*0.6+L)+ny*o);ctx.stroke()}}
  const f=0.55+0.45*Math.sin(t*16);ctx.strokeStyle='rgba(255,178,31,'+(0.45+0.4*f)+')';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,r+3+f*2,0,7);ctx.stroke(); // aura que vibra
 }else{
  const pu=0.5+0.5*Math.sin(t*3),hit=Math.max(0,1-(performance.now()-e.vampAt)/450);
  ctx.strokeStyle='rgba(224,24,63,'+(0.5+0.3*pu+0.2*hit)+')';ctx.lineWidth=2.5+hit*3;ctx.beginPath();ctx.arc(x,y,r+3+pu*1.5+hit*4,0,7);ctx.stroke(); // aura carmesí; se hincha al curarse
  ctx.fillStyle='#fff';for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(x+s*r*0.38,y-r*0.55);ctx.lineTo(x+s*r*0.12,y-r*0.55);ctx.lineTo(x+s*r*0.25,y-r*0.05);ctx.closePath();ctx.fill()} // colmillos
 }
 ctx.font='13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(E.ico,x,y-r-11); // icono encima
 ctx.restore();
}

// ---- Bestiario: entradas de élites (solo informativas; nunca salen de ENEMIES, el sorteo está en eliteRoll) ----
// Las cifras son las de un Grunt convertido en élite; cualquier enemigo apto puede serlo.
ENEMIES.eArmor={color:ELITE.types.armor.col,r:18,hp:40,speed:115,dmg:8,score:0,ranged:false};
ENEMIES.eFrenzy={color:ELITE.types.frenzy.col,r:18,hp:Math.round(40*ELITE.types.frenzy.hp),speed:Math.min(ELITE.types.frenzy.cap,Math.round(115*ELITE.types.frenzy.spd)),dmg:8,score:0,ranged:false};
ENEMIES.eVamp={color:ELITE.types.vamp.col,r:18,hp:Math.round(40*ELITE.types.vamp.hp),speed:115,dmg:8,score:0,ranged:false};
BES.push(
 {k:'eArmor',n:'Élite: Blindado',tab:0,from:'Élite · desde la oleada '+ELITE.minWave,d:'Versión acorazada de un enemigo común. Se reconoce por el aro de acero con remaches y el escudo 🛡 sobre su cabeza.',a:[['Coraza','Recibe un '+Math.round((1-ELITE.types.armor.dmg)*100)+'% menos de daño de todas las fuentes. Aguanta el doble.']]},
 {k:'eFrenzy',n:'Élite: Frenético',tab:0,from:'Élite · desde la oleada '+ELITE.minWave,d:'Versión desatada de un enemigo común. Deja líneas de velocidad y un aura naranja que vibra, con el rayo ⚡ encima.',a:[['Frenesí','Se mueve un '+Math.round((ELITE.types.frenzy.spd-1)*100)+'% más rápido.'],['Frágil','A cambio tiene un '+Math.round((1-ELITE.types.frenzy.hp)*100)+'% menos de vida.']]},
 {k:'eVamp',n:'Élite: Vampírico',tab:0,from:'Élite · desde la oleada '+ELITE.minWave,d:'Versión sedienta de un enemigo común. Aura carmesí, colmillos y una gota 🩸 sobre su cabeza.',a:[['Sed de sangre','Cada golpe que te hace lo cura un '+Math.round(ELITE.types.vamp.heal*100)+'% del daño causado. Aparece un "+N" rojo cuando se cura.'],['Más vida','Tiene un '+Math.round((ELITE.types.vamp.hp-1)*100)+'% más de vida base.']]}
);
