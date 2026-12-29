// ================= PREMIOS NUEVOS (js/52): 2 reliquias · 4 estelas · 3 efectos de eliminación · 3 marcos de vida =================
// Se compran en la tienda o salen en el Cofre de fragmentos. Se carga DESPUÉS de todos los demás módulos.
const TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),clamp01=v=>Math.max(0,Math.min(1,v));
const NEW_ITEMS=[ // [id, pestaña, hueco, nombre, tipo, rareza, precio base, resumen, ...descripción]
 ['bandage','relic','','Venda vieja','Reliquia de apoyo','comun',35,'Los botiquines curan 50% más.','Cada botiquín que agarres cura','un 50% más.','Está sucia, pero todavía sirve.'],
 ['glassheart','relic','', 'Corazón de vidrio','Reliquia de riesgo','leg',55,'+50% de daño, pero la mitad de vida máxima.','Hacés un 50% más de daño.','Tu vida máxima baja a la mitad.','Se aplica al empezar la partida.'],
 ['cursed','relic','','Moneda maldita','Reliquia de codicia','rara',35,'Monedas dobles; enemigos más fuertes.','Cada moneda que juntás vale doble.','Enemigos: +15% de vida','y +10% de daño.'],
 ['tr_ember','cosm','trail','Estela de brasas','Estela','rara',18,'Chispas de fuego al moverte.','Dejás brasas encendidas al pasar.'],
 ['tr_petal','cosm','trail','Estela de pétalos','Estela','rara',18,'Pétalos que caen girando.','Un camino de flores de cerezo.'],
 ['tr_bolt','cosm','trail','Estela de rayos','Estela','epica',28,'Electricidad que te persigue.','Rayos que chisporrotean detrás.'],
 ['tr_pixel','cosm','trail','Estela de píxeles','Estela','epica',28,'Cuadraditos de arcoíris.','Un rastro retro de colores.'],
 ['fx_ice','cosm','','Congelar y romper','Efecto de eliminación','epica',30,'El enemigo se congela y estalla.','El hielo lo cubre, se agrieta','y se rompe en esquirlas.'],
 ['fx_coin','cosm','','Lluvia de monedas','Efecto de eliminación','rara',22,'El enemigo se vuelve monedas.','Solo es visual:','no suma monedas.'],
 ['fx_hole','cosm','','Agujero negro','Efecto de eliminación','leg',40,'Un vórtice se traga al enemigo.','Lo estira en espiral y','lo hace implosionar.'],
 ['hp_bone','cosm','frame','Marco de hueso','Marco de vida','rara',15,'Huesos y una calavera.','Decora tu barra de vida.'],
 ['hp_crystal','cosm','frame','Marco de cristal','Marco de vida','epica',25,'Cristales que brillan.','Decora tu barra de vida.'],
 ['hp_gold','cosm','frame','Marco dorado','Marco de vida','leg',40,'Oro labrado con rubíes.','Decora tu barra de vida.']];
{const at=SHOP_ITEMS.findIndex(i=>i.tab==='chest');
 SHOP_ITEMS.splice(at<0?SHOP_ITEMS.length:at,0,...NEW_ITEMS.map(([id,tab,slot,name,kind,rar,price,short,...desc])=>({id,tab,slot,name,kind,rar,price:Math.round(price*INFLATION),short,desc,neu:true})))}
// PRECIOS POR RAREZA: esta tabla manda sobre el precio escrito en cada ítem (también los de js/10). Las reliquias dan ventaja, por eso valen más que los cosméticos.
const PRECIOS={relic:{comun:350,rara:450,epica:650,leg:850},cosm:{comun:200,rara:250,epica:350,leg:500}};
for(const it of SHOP_ITEMS)if(PRECIOS[it.tab])it.price=PRECIOS[it.tab][it.rar]; // el casino y el cofre de fragmentos quedan igual

// ---------- equipar estelas y marcos (se guardan aparte) ----------
const COS_KEY='orb_arena_cosmeticos';
let cosEq=(()=>{try{return Object.assign({trail:'',frame:''},JSON.parse(localStorage.getItem(COS_KEY)))}catch(e){return{trail:'',frame:''}}})();
function cosGet(s){return cosEq[s]}
function cosSet(s,id){cosEq[s]=id;try{localStorage.setItem(COS_KEY,JSON.stringify(cosEq))}catch(e){}}
const cosOn=s=>cosEq[s]&&shopOwn(cosEq[s])?cosEq[s]:'';
const _tryEq=shopTryEquip;shopTryEquip=function(it,d){if(!it.slot)return _tryEq(it,d);cosSet(it.slot,it.id);shopFxEquip(it,-1,d||0);return true};
const _unEq=shopUnequip;shopUnequip=function(it){if(!it.slot)return _unEq(it);cosSet(it.slot,'')};

// ---------- RELIQUIAS ----------
const _shark=sharkToothMultiplier;sharkToothMultiplier=()=>_shark()*(relicOn('glassheart')?1.5:1);
XH.rst.push(()=>{if(relicOn('glassheart')){const h=player.health;h.max=Math.round(h.max/2);h.hp=Math.min(h.hp,h.max)}});
const _mkH=mkHealth;mkHealth=n=>_mkH(relicOn('cursed')?Math.round(n*1.15):n);
const _hurt=hurtPlayer;hurtPlayer=function(n,src,own){return _hurt(relicOn('cursed')?n*1.1:n,src,own)};
const _coin=collectCoin;collectCoin=function(c){_coin(c);if(relicOn('cursed')){runCoins++;coinBank++;saveCoins();burst(c.x,c.y,'#c24bff',5)}};
const _cch=collectChest;collectChest=function(c){_cch(c);if(relicOn('cursed')){runCoins+=COIN_CHEST.v;coinBank+=COIN_CHEST.v;saveCoins()}};

// ---------- formas ----------
function glow(x,y,r,col,a){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+col+','+a+')');g.addColorStop(1,'rgba('+col+',0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()}
function poly(pts,fill,stroke,lw){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1;ctx.stroke()}}
function disc(x,y,r,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,TAU);ctx.fill()}

// ---------- ESTELAS ----------
const newTrail=()=>({p:[],h:[],acc:0});
function trailStep(s,kind,x,y,dt,moving){
 const every={tr_ember:0.022,tr_petal:0.06,tr_bolt:0.05,tr_pixel:0.028}[kind];
 s.acc=moving?s.acc+dt:0;
 while(moving&&s.acc>=every){s.acc-=every;s.p.push({x:x+rnd(-12,12),y:y+rnd(-6,16),vx:rnd(-18,18),vy:kind==='tr_ember'?rnd(-55,-15):kind==='tr_petal'?rnd(8,30):0,t:0,max:kind==='tr_petal'?1.3:kind==='tr_bolt'?0.3:0.75,r:rnd(3,6),ph:rnd(0,TAU)})}
 if(moving)s.h.push({x,y,t:0});
 for(const a of[s.p,s.h])for(let i=a.length-1;i>=0;i--){const q=a[i];q.t+=dt;if(q.t>(q.max||0.28)){a.splice(i,1);continue}if(q.vx!==undefined){q.x+=(q.vx+(kind==='tr_petal'?Math.sin(q.ph+q.t*5)*30:0))*dt;q.y+=q.vy*dt}}}
function trailDraw(s,kind){
 ctx.save();
 if(kind==='tr_bolt'){ctx.globalCompositeOperation='lighter';ctx.lineCap=ctx.lineJoin='round';
  if(s.h.length>1)for(const [w,c,j] of[[7,'rgba(70,140,255,.35)',9],[2.5,'#8ff0ff',9],[1,'#ffffff',4]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();s.h.forEach((q,i)=>ctx[i?'lineTo':'moveTo'](q.x+rnd(-j,j)*(i%3?1:0),q.y+rnd(-j,j)*(i%3?1:0)));ctx.stroke()}}
 for(const q of s.p){const k=1-q.t/q.max;ctx.globalAlpha=clamp01(k*1.4);
  if(kind==='tr_ember'){ctx.globalCompositeOperation='lighter';glow(q.x,q.y,q.r*3*k,'255,'+Math.round(60+150*k)+',30',0.5);disc(q.x,q.y,q.r*0.6*k,k>0.55?'#fff2b0':'#ff7a2a')}
  else if(kind==='tr_petal'){ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.ph+q.t*3);ctx.scale(1,0.35+0.65*Math.abs(Math.cos(q.ph+q.t*4)));const r=q.r*1.5;
   ctx.beginPath();ctx.moveTo(-r,0);ctx.quadraticCurveTo(-r*0.2,-r,r,-r*0.3);ctx.lineTo(r*0.6,0);ctx.lineTo(r,r*0.3);ctx.quadraticCurveTo(-r*0.2,r,-r,0);ctx.fillStyle=q.ph>3?'#ffc4dc':'#ff8fbc';ctx.fill();ctx.restore()}
  else if(kind==='tr_bolt'){ctx.strokeStyle='#bff6ff';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(q.x+rnd(-9,9),q.y+rnd(-9,9));ctx.lineTo(q.x+rnd(-13,13),q.y+rnd(-13,13));ctx.stroke()}
  else{const d=Math.ceil(q.r*2*k/2)*2,gx=Math.round(q.x/8)*8,gy=Math.round(q.y/8)*8;ctx.fillStyle='hsl('+Math.round((q.ph*57+q.t*240)%360)+',95%,62%)';ctx.fillRect(gx-d/2,gy-d/2,d,d);ctx.fillStyle='rgba(255,255,255,.6)';ctx.fillRect(gx-d/2,gy-d/2,d/2,d/2)}}
 ctx.restore()}
const myTrail=newTrail();
XH.rst.push(()=>{myTrail.p.length=myTrail.h.length=0});
XH.upd.push(dt=>{const k=cosOn('trail');if(k&&player&&player.health.alive)trailStep(myTrail,k,player.x,player.y+6,dt,Math.hypot(player.vx,player.vy)>30)});
XH.und.push(()=>{const k=cosOn('trail');if(k)trailDraw(myTrail,k)});

// ---------- EFECTOS DE ELIMINACIÓN (dependen solo del tiempo T, así sirven también de vista previa) ----------
const FX_T=1.15,myFx=[];
// ---- Congelar y romper: escarcha (0-0,22) · cristales y bloque (0,2-0,45) · grietas (0,42-0,68) · estallido ----
const ICE_T=1.6,ICE_BREAK=0.68;
function iceDraw(r,col,T){
 const few=myFx.length>8,fr=eOut(T/0.3),q=T-ICE_BREAK,fade=1-soft((T-1.15)/0.45);
 ctx.lineCap=ctx.lineJoin='round';
 // escarcha en el suelo: queda un rato después de romperse
 ctx.save();ctx.scale(1,0.45);ctx.globalAlpha=fade;disc(0,r*1.3,r*(0.6+1.5*fr),'rgba(150,215,255,.22)');
 ctx.strokeStyle='rgba(225,248,255,.7)';ctx.lineWidth=1.5;
 for(let i=0;i<(few?6:10);i++){const a=i*TAU/(few?6:10),d=r*(0.8+1.3*fr),x=Math.cos(a)*d,y=r*1.3+Math.sin(a)*d;
  ctx.beginPath();for(let k=0;k<3;k++){const b=a+k*TAU/6,l=r*0.22*fr;ctx.moveTo(x-Math.cos(b)*l,y-Math.sin(b)*l);ctx.lineTo(x+Math.cos(b)*l,y+Math.sin(b)*l)}ctx.stroke()}
 ctx.restore();
 if(q<0){
  const g=soft(T/0.22),tense=clamp01((T-0.45)/(ICE_BREAK-0.45)),sh=tense*tense*3.5;
  ctx.translate(Math.sin(T*97)*sh,Math.cos(T*83)*sh*0.6);
  if(!few)glow(0,0,r*(2+tense),'150,220,255',0.3*g+0.35*tense);
  disc(0,0,r,col);
  ctx.save();ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.clip();ctx.fillStyle='rgba(175,228,255,.75)';ctx.fillRect(-r,r-2*r*g,2*r,2*r*g);ctx.restore(); // el hielo sube
  // cristales que brotan alrededor, cada uno a su tiempo y con rebote
  for(let i=0;i<7;i++){const k=clamp01((T-0.14-i*0.025)/0.16);if(!k)continue;
   const b=1+2.2*Math.pow(k-1,3)+1.2*Math.pow(k-1,2),a=i*TAU/7+0.4,l=r*(0.55+(i%3)*0.22)*b,w=r*0.2,c=Math.cos(a),s=Math.sin(a),x=c*r*0.85,y=s*r*0.85;
   poly([[x-s*w,y+c*w],[x+c*l,y+s*l],[x+s*w,y-c*w]],'#bfe9ff','#f2fdff',1.5)}
  const bk=soft((T-0.2)/0.22);
  if(bk){const h=[0,1,2,3,4,5].map(i=>{const a=i*TAU/6-TAU/4,R=r*(i%2?1.18:1.38)*(0.7+0.3*bk);return[Math.cos(a)*R,Math.sin(a)*R]});
   ctx.globalAlpha=bk;poly(h,'rgba(150,215,250,.42)','#eaffff',2.5);
   poly([h[0],h[1],[0,0]],'rgba(255,255,255,.22)');poly([h[3],h[4],[0,0]],'rgba(40,110,180,.25)');
   const gx=(T-0.2)*r*9-r*1.6;if(gx<r)poly([[gx,-r],[gx+r*0.3,-r],[gx-r*0.2,r],[gx-r*0.5,r]],'rgba(255,255,255,.4)'); // destello que lo recorre
   ctx.globalAlpha=1}
  // grietas quebradas que avanzan a saltos
  const step=Math.floor(clamp01((T-0.42)/0.24)*4);
  if(step)for(const [lw,c] of[[4,'rgba(90,190,255,.5)'],[1.5,'#fff']]){ctx.strokeStyle=c;ctx.lineWidth=lw;
   for(let i=0;i<5;i++){let x=r*0.1,y=-r*0.1,a=i*TAU/5+0.3;ctx.beginPath();ctx.moveTo(x,y);
    for(let k=0;k<step;k++){a+=(k+i)%2?0.55:-0.55;x+=Math.cos(a)*r*0.36;y+=Math.sin(a)*r*0.36;ctx.lineTo(x,y)}ctx.stroke()}}
  return}
 // estallido: el orbe se parte en sus propios trozos
 const k=clamp01(q/(ICE_T-ICE_BREAK)),op=1-soft((k-0.55)/0.45);
 if(q<0.12){glow(0,0,r*4,'225,248,255',1-q/0.12);disc(0,0,r*(1+q*7),'rgba(240,252,255,'+(1-q/0.12)+')')}
 if(q<0.35){ctx.strokeStyle='rgba(200,240,255,'+(1-q/0.35)+')';ctx.lineWidth=6*(1-q/0.35)+1;ctx.beginPath();ctx.arc(0,0,r*(1+eOut(q/0.35)*2.6),0,TAU);ctx.stroke()}
 ctx.globalAlpha=op;
 for(let i=0;i<6;i++){const a=i*TAU/6+0.3,v=r*(3.2+(i%3)*0.9),d=v*eOut(q/0.75);
  ctx.save();ctx.translate(Math.cos(a)*d,Math.sin(a)*d*0.7-r*3*q+r*9*q*q);ctx.rotate(q*(i%2?6:-5));
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,r*0.85,a-0.52,a+0.52);ctx.closePath();ctx.translate(-Math.cos(a)*r*0.45,-Math.sin(a)*r*0.45);
  ctx.fillStyle=col;ctx.fill();ctx.fillStyle='rgba(180,230,255,.55)';ctx.fill();ctx.strokeStyle='#eaffff';ctx.lineWidth=1.5;ctx.stroke();ctx.restore()}
 for(let i=0;i<(few?8:16);i++){const a=i*2.399,d=r*(1.2+(i%5)*0.8)*eOut(q/0.6),s=r*(0.14+(i%3)*0.07)*(1-k*0.5);
  ctx.save();ctx.translate(Math.cos(a)*d,Math.sin(a)*d*0.8+r*4*q*q);ctx.rotate(a+q*11*(i%2?1:-1));poly([[0,-s*1.8],[s*0.7,s*0.6],[-s*0.6,s*0.5]],i%2?'#bfe9ff':'#fff');ctx.restore()}
 if(!few)for(let i=0;i<6;i++){const a=i*1.9,d=r*(0.6+eOut(k)*1.8);disc(Math.cos(a)*d,Math.sin(a)*d*0.6-r*k,r*(0.3+k*0.5),'rgba(220,244,255,'+0.18*(1-k)+')')} // vaho
}
// ---- Agujero negro: todo entra y sale con curvas suaves; luces aditivas y bordes difuminados ----
const HOLE_T=1.8,fxDur=k=>k==='fx_hole'?HOLE_T:k==='fx_ice'?ICE_T:FX_T;
const soft=x=>{x=clamp01(x);return x*x*(3-2*x)},eOut=x=>1-Math.pow(1-clamp01(x),3);
function holeDisk(R,from,to,env,T){ // mitad del disco de acreción: capas anchas y tenues + un filo caliente
 const g=ctx.createLinearGradient(-R*2.3,0,R*2.3,0);g.addColorStop(0,'#fff0d0');g.addColorStop(0.25,'#ff9d6b');g.addColorStop(0.6,'#c25cff');g.addColorStop(1,'#4b2bd0');
 ctx.save();ctx.rotate(-0.32+Math.sin(T*2.2)*0.06);ctx.scale(1,0.34);ctx.strokeStyle=g;
 for(const [m,w,a] of[[1.85,0.95,0.1],[1.8,0.6,0.18],[1.7,0.34,0.35],[1.55,0.16,0.6],[1.42,0.06,0.95]]){ctx.globalAlpha=a*env;ctx.lineWidth=R*w;ctx.beginPath();ctx.arc(0,0,R*m,from,to);ctx.stroke()}
 ctx.restore()}
function holeDraw(r,col,T){
 const grow=eOut(T/0.5),shut=soft((T-1.15)/0.3),end=clamp01((T-1.4)/0.4),env=soft(T/0.3)*(1-soft(end));
 const R=r*(0.25+0.85*grow)*(1-shut)*(1+0.04*Math.sin(T*14));
 ctx.lineCap='round';ctx.globalCompositeOperation='lighter';
 glow(0,0,r*(1.5+2.4*grow),'110,50,255',0.42*env);glow(0,0,r*2*grow,'255,90,190',0.2*env*(1-shut*0.5));
 // filamentos que caen en espiral: cada uno nace y muere transparente, con cola que se afina
 const num=myFx.length>8?10:22;
 for(let i=0;i<num;i++){const p=(T*0.8+i*0.618)%1,fade=Math.sin(Math.PI*p)*env*(1-shut);if(fade<0.02)continue;ctx.lineCap='butt';
  const at=q=>{const d=R*0.95+Math.pow(1-q,1.7)*r*3.1,a=i*2.399+q*q*5.5+T*1.8;return[Math.cos(a)*d,Math.sin(a)*d*0.8]};
  ctx.strokeStyle=i%4===0?'#ffc58a':i%3===0?'#ff7ad9':'#a983ff';let a=at(p);
  for(let k=1;k<=7;k++){const b=at(Math.max(0,p-k*0.028)),f=1-k/8;ctx.globalAlpha=fade*f*0.8;ctx.lineWidth=0.4+f*2.8;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();a=b}}
 if(R>0.5){
  holeDisk(R,Math.PI,TAU,env,T); // por detrás del núcleo
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  const c=ctx.createRadialGradient(0,0,0,0,0,R*1.35);c.addColorStop(0,'rgba(0,0,0,1)');c.addColorStop(0.68,'rgba(6,0,16,'+env+')');c.addColorStop(1,'rgba(30,0,70,0)');disc(0,0,R*1.35,c);
  ctx.globalCompositeOperation='lighter';
  for(const [w,a] of[[0.5,0.08],[0.26,0.2],[0.11,0.5],[0.04,0.95]]){ctx.globalAlpha=a*env;ctx.strokeStyle=w<0.05?'#fff4ff':'#c690ff';ctx.lineWidth=R*w;ctx.beginPath();ctx.arc(0,0,R*1.02,0,TAU);ctx.stroke()} // anillo de fotones
  holeDisk(R,0,Math.PI,env,T)} // por delante
 // el enemigo se estira y gira hacia adentro, dejando una estela de sí mismo
 ctx.globalCompositeOperation='source-over';
 const k=clamp01((T-0.05)/1.05);
 for(let j=6;j>=0;j--){const q=k-j*0.028;if(q<0||q>=0.995)continue;const e=q*q*(3-2*q),a=e*e*11-1,d=Math.sin(Math.PI*e)*r*1.5,s=1-e*e;
  ctx.save();ctx.globalAlpha=(j?0.32*(1-j/7):1)*(1-soft((q-0.75)/0.25));ctx.translate(Math.cos(a)*d,Math.sin(a)*d*0.8);ctx.rotate(a+Math.PI/2);ctx.scale(s*(1+Math.sin(Math.PI*e)*1.3),s*(1-e*0.35));disc(0,0,r,col);disc(0,0,r*1.02,'rgba(75,20,150,'+e*0.8+')');ctx.restore()}
 // implosión: destello difuso, dos ondas y motas que se apagan flotando
 ctx.globalCompositeOperation='lighter';
 const pop=clamp01((T-1.32)/0.48);
 if(pop>0){const o=eOut(pop),f=Math.pow(1-pop,2);ctx.globalAlpha=1;
  glow(0,0,r*(0.6+3*o),'225,190,255',0.85*f*soft(pop/0.12));
  for(const [m,w] of[[3.8,1],[2.6,0.6]])for(const [lw,a] of[[11,0.1],[5,0.25],[1.5,0.8]]){ctx.globalAlpha=a*f;ctx.strokeStyle='#d9b0ff';ctx.lineWidth=lw*w;ctx.beginPath();ctx.arc(0,0,r*(0.2+m*o),0,TAU);ctx.stroke()}
  ctx.globalAlpha=1;for(let i=0;i<14;i++){const a=i*2.399+pop*0.8,d=r*(0.4+o*(1.6+(i%4)*0.55));glow(Math.cos(a)*d,Math.sin(a)*d-pop*pop*14,3+(i%3)*2,i%3?'190,140,255':'255,195,140',(1-pop)*0.95)}}
}
function fxDraw(kind,x,y,r,col,T){
 const u=clamp01(T/fxDur(kind));ctx.save();ctx.translate(x,y);
 if(kind==='fx_ice')iceDraw(r,col,T);
 else if(kind==='fx_coin'){
  if(T<0.18){const k=T/0.18;disc(0,0,r*(1+k*0.35),col);disc(0,0,r*(1+k*0.35),'rgba(255,215,70,'+k+')')}
  else{const q=T-0.18;ctx.globalAlpha=clamp01((1-u)*4);
   if(q<0.35){ctx.strokeStyle='rgba(255,225,120,'+(1-q/0.35)+')';ctx.lineWidth=5*(1-q/0.35)+1;ctx.beginPath();ctx.arc(0,0,r+q*170,0,TAU);ctx.stroke()}
   for(let i=0;i<12;i++){const a=i*2.4,v=40+(i%4)*28,cx=Math.cos(a)*v*q*1.6,cy=Math.sin(a)*v*q*0.7-(150+(i%3)*50)*q+330*q*q,w=Math.abs(Math.cos(q*11+i))*0.85+0.15,R=r*0.3+2;
    ctx.fillStyle='#ffc933';ctx.strokeStyle='#8f5600';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(cx,cy,R*w,R,0,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle='#fff3b8';ctx.fillRect(cx-R*w*0.35,cy-R*0.55,R*w*0.3,R*1.1)}}}
 else holeDraw(r,col,T);
 ctx.restore()}
function fxSound(k){if(!sfxOk('newfx',60))return;
 if(k==='fx_ice'){fragSnd(2400,1700,0.18,0.03,'triangle');fragSnd(3100,2900,0.06,0.02,'square',0.45);fragSnd(3500,3200,0.06,0.02,'square',0.55);sfxHiss('highpass',5000,2500,0.3,0.1,1,ICE_BREAK);fragSnd(1900,600,0.2,0.05,'square',ICE_BREAK)}
 else if(k==='fx_coin')[1175,1397,1760,2350].forEach((f,i)=>fragSnd(f,f*1.2,0.1,0.04,'triangle',0.18+i*0.06));
 else{fragSnd(260,38,1.3,0.1,'sine');fragSnd(520,90,1.1,0.03,'triangle',0.1);sfxHiss('lowpass',1400,120,1.2,0.07,0.8);fragSnd(180,700,0.3,0.05,'sine',1.32)}}
const _aura=killAura;killAura=function(x,y,r,col){const k=shopData.kill;if(k==='aura')return _aura(x,y,r,col);if(myFx.length>=30)myFx.shift();myFx.push({k,x,y,r:Math.max(12,Math.min(70,r||20)),col:col||'#ff6b6b',t:0});fxSound(k)};
XH.upd.push(dt=>{for(let i=myFx.length-1;i>=0;i--)if((myFx[i].t+=dt)>=fxDur(myFx[i].k))myFx.splice(i,1)});
XH.rst.push(()=>{myFx.length=0});
const _dkfx=drawKillFx;drawKillFx=function(){_dkfx();for(const f of myFx)fxDraw(f.k,f.x,f.y,f.r,f.col,f.t)};

// ---------- MARCOS DE VIDA ----------
function frameDraw(kind,x,y,w,h,t){
 ctx.save();ctx.lineJoin=ctx.lineCap='round';const L=x-7,R=x+w+7,T=y-5,B=y+h+5,cy=y+h/2;
 const shine=col=>{const sx=L+((t*0.45)%1.6)*(w+14);if(sx<R-6){ctx.strokeStyle=col;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(sx,T);ctx.lineTo(Math.min(R,sx+22),T);ctx.moveTo(sx,B);ctx.lineTo(Math.min(R,sx+22),B);ctx.stroke()}};
 if(kind==='hp_bone'){
  for(const [c,g] of[['#4a3d2c',2.5],['#ece2c8',0]]){for(const yy of[T,B]){ctx.strokeStyle=c;ctx.lineWidth=5+g;ctx.beginPath();ctx.moveTo(L,yy);ctx.lineTo(R,yy);ctx.stroke();for(const xx of[L,R])for(const dy of[-3,3])disc(xx,yy+dy,3.6+g/2,c)}}
  const sx=R+13;disc(sx,cy-2,12.5,'#4a3d2c');disc(sx,cy-2,11,'#ece2c8');ctx.fillStyle='#ece2c8';ctx.fillRect(sx-6,cy+5,12,8);
  const g=0.6+0.4*Math.sin(t*4);for(const d of[-4.5,4.5]){disc(sx+d,cy-2,3.4,'#1a120c');disc(sx+d,cy-2,1.4,'rgba(255,70,60,'+g+')')}
  ctx.strokeStyle='#4a3d2c';ctx.lineWidth=1.2;for(let i=-3;i<=3;i+=3){ctx.beginPath();ctx.moveTo(sx+i,cy+8);ctx.lineTo(sx+i,cy+13);ctx.stroke()}}
 else if(kind==='hp_crystal'){
  ctx.strokeStyle='rgba(120,220,255,.9)';ctx.lineWidth=2.5;ctx.beginPath();ctx.roundRect(L+3,T,R-L-6,B-T,7);ctx.stroke();shine('#ffffff');
  for(const [ex,s] of[[L+2,-1],[R-2,1]])for(const [dx,dy,len,a] of[[0,0,17,0],[-3,-8,13,-0.7],[-3,8,13,0.7],[-9,-12,8,-1.3]]){ctx.save();ctx.translate(ex+dx*s,cy+dy);ctx.scale(s,1);ctx.rotate(a);
   poly([[0,-4.5],[len-4,-3.5],[len+2,0],[len-4,3.5],[0,4.5]],'#4bc3ec','#e6fbff',1.2);poly([[0,-4.5],[len-4,-3.5],[len+2,0],[0,0]],'rgba(255,255,255,.45)');ctx.restore()}
  for(let i=0;i<4;i++){const f=(t*0.7+i*0.29)%1,px=L+w*((i*0.37+0.1)%1),py=i%2?B:T,s=Math.sin(f*3.14)*4.5;poly([[px,py-s],[px+s*0.25,py],[px,py+s],[px-s*0.25,py]],'#fff');poly([[px-s,py],[px,py-s*0.25],[px+s,py],[px,py+s*0.25]],'#fff')}}
 else{const gr=ctx.createLinearGradient(0,T,0,B);gr.addColorStop(0,'#fff0a0');gr.addColorStop(0.45,'#e2a81f');gr.addColorStop(1,'#8a5a08');
  for(const [c,lw] of[['#4a2e00',7],[gr,4.5]]){ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.beginPath();ctx.roundRect(L,T,R-L,B-T,8);ctx.stroke()}shine('#fffbe0');
  for(const [ex,s] of[[L,-1],[R,1]]){ctx.strokeStyle='#f3c64a';ctx.lineWidth=2.5;for(const d of[-1,1]){ctx.beginPath();ctx.moveTo(ex,cy+d*8);ctx.bezierCurveTo(ex+s*16,cy+d*18,ex+s*22,cy+d*4,ex+s*12,cy+d*5);ctx.stroke()}
   poly([[ex,cy-10],[ex+s*11,cy],[ex,cy+10],[ex-s*6,cy]],gr,'#4a2e00',1.5);poly([[ex+s,cy-5],[ex+s*6,cy],[ex+s,cy+5],[ex-s*3,cy]],'#e5203f','#ffd0d8',1)}}
 ctx.restore()}
XH.hud.push(()=>{const k=cosOn('frame');if(k&&player)frameDraw(k,cfg.touch?64:14,HPB.y,HPB.w,HPB.h,performance.now()/1000)});

// ---------- ICONOS Y VISTAS PREVIAS DE LA TIENDA ----------
function relicArt(id,cx,cy,s,t){ // s = alto aproximado
 ctx.save();ctx.translate(cx,cy);ctx.scale(s/100,s/100);ctx.lineJoin='round';
 if(id==='glassheart'){const beat=1+0.05*Math.max(0,Math.sin(t*5));ctx.scale(beat,beat);glow(0,0,70,'255,60,110',0.4);
  ctx.beginPath();ctx.moveTo(0,42);ctx.bezierCurveTo(-66,-2,-42,-56,0,-20);ctx.bezierCurveTo(42,-56,66,-2,0,42);
  const g=ctx.createLinearGradient(-36,-38,30,40);g.addColorStop(0,'rgba(255,215,232,.95)');g.addColorStop(0.45,'rgba(255,75,130,.8)');g.addColorStop(1,'rgba(120,10,60,.95)');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#ffe3ee';ctx.lineWidth=3;ctx.stroke();
  ctx.lineWidth=1.8;ctx.strokeStyle='#fff';ctx.beginPath();ctx.moveTo(4,-18);ctx.lineTo(-7,-2);ctx.lineTo(9,8);ctx.lineTo(-3,22);ctx.lineTo(2,40);ctx.moveTo(-7,-2);ctx.lineTo(-27,4);ctx.moveTo(9,8);ctx.lineTo(29,-3);ctx.stroke();
  poly([[-31,-22],[-18,-30],[-24,-6]],'rgba(255,255,255,.7)')}
 else if(id==='bandage'){glow(0,0,70,'90,255,150',0.35);ctx.rotate(-0.7+Math.sin(t*2)*0.06);
  const tira=(x,y,w,h,c,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='#6b4a2f';ctx.lineWidth=3;ctx.stroke()};
  tira(-47,-17,94,34,'#d9b88a',16);tira(-18,-17,36,34,'#f1e3c4',3); // tira y gasa
  ctx.fillStyle='#d8313f';ctx.fillRect(-4,-12,8,24);ctx.fillRect(-12,-4,24,8);
  for(const x of[-37,-29,29,37])for(const y of[-6,6])disc(x,y,2,'#8a6540');
  disc(27,9,6,'rgba(120,80,40,.35)');disc(-33,-9,4,'rgba(120,80,40,.3)'); // manchas
  ctx.strokeStyle='#e8d3ac';ctx.lineWidth=1.6;ctx.beginPath();for(const[x,y,dx,dy]of[[-47,-6,-9,-4],[-46,7,-8,6],[47,-5,8,-6],[46,8,9,3]]){ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy)}ctx.stroke()}
 else{glow(0,0,70,'180,50,255',0.45);const w=Math.abs(Math.cos(t*1.6))*0.55+0.45;ctx.scale(w,1);
  const g=ctx.createLinearGradient(-40,-40,40,40);g.addColorStop(0,'#e7b8ff');g.addColorStop(0.5,'#8a2bd0');g.addColorStop(1,'#32064f');
  disc(0,0,42,'#22002f');disc(0,0,38,g);ctx.strokeStyle='#e0a8ff';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,0,30,0,TAU);ctx.stroke();
  disc(0,-5,17,'#1c0029');ctx.fillStyle='#1c0029';ctx.fillRect(-10,6,20,14);for(const d of[-7,7])disc(d,-5,4.5,'#ff4fd8');ctx.strokeStyle='#8a2bd0';ctx.lineWidth=2;for(let i=-5;i<=5;i+=5){ctx.beginPath();ctx.moveTo(i,13);ctx.lineTo(i,20);ctx.stroke()}}
 ctx.restore()}
function newArt(it,cx,cy,s,t){ // icono (también va en la carta del cofre)
 if(it.tab==='relic')return relicArt(it.id,cx,cy,s*0.85,t);
 if(it.slot==='frame')return frameDraw(it.id,cx-s*0.27,cy-s*0.09,s*0.48,s*0.18,t);
 if(it.slot==='trail'){const st=newTrail();for(let i=0;i<9;i++){const x=cx-s*0.36+i*s*0.075,y=cy+Math.sin(i*0.9)*s*0.12;st.p.push({x,y:y+((i*7)%5-2)*3,t:(8-i)*0.05,max:0.6,r:s*0.075,ph:i*1.7});st.h.push({x,y})}trailDraw(st,it.id);disc(cx+s*0.3,cy+Math.sin(7.2)*s*0.12,s*0.12,'#ff5c6c');return}
 fxDraw(it.id,cx,cy,s*0.17,'#d93a45',it.id==='fx_hole'?0.7:0.45)}
const _icon=shopIcon;shopIcon=function(it,cx,cy,s){if(!it.neu)return _icon(it,cx,cy,s);ctx.save();ctx.beginPath();ctx.rect(cx-s/2,cy-s/2,s,s);ctx.clip();newArt(it,cx,cy,s,0.6);ctx.restore()};
let pv={id:'',t:0,s:newTrail()};
const _prev=shopPreview;shopPreview=function(it,R,t){
 if(!it.neu)return _prev(it,R,t);
 ctx.save();ctx.beginPath();ctx.roundRect(R.x,R.y,R.w,R.h,12);ctx.clip();
 const cx=R.x+R.w/2,cy=R.y+R.h/2;ctx.fillStyle='#0b0816';ctx.fillRect(R.x,R.y,R.w,R.h);glow(cx,cy,R.w*0.6,'120,70,200',0.28);
 if(it.tab==='relic')relicArt(it.id,cx,cy+Math.sin(t*2.2)*3,112,t);
 else if(it.slot==='trail'){const dt=pv.id===it.id?Math.min(0.05,Math.max(0,t-pv.t)):0;if(pv.id!==it.id)pv.s=newTrail();pv.id=it.id;pv.t=t;const x=cx+Math.sin(t*2.1)*88,y=cy+Math.sin(t*4.2)*32;trailStep(pv.s,it.id,x,y,dt,true);trailDraw(pv.s,it.id);disc(x,y,17,'#ff5c6c')}
 else if(it.slot==='frame'){const x=cx-80,f=0.72;ctx.fillStyle='#2a1a22';ctx.fillRect(x,cy-11,160,22);ctx.fillStyle='#3ecf6a';ctx.fillRect(x,cy-11,160*f,22);ctx.fillStyle='#fff';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('❤ 72 / 100',cx,cy+1);frameDraw(it.id,x,cy-11,160,22,t)}
 else{const c=t%(fxDur(it.id)+0.85);if(c<0.6)disc(cx,cy,26,'#d93a45');else if(c<0.6+fxDur(it.id))fxDraw(it.id,cx,cy,26,'#d93a45',c-0.6)}
 ctx.restore()};

// ---------- COFRE DE FRAGMENTOS: ya no da solo héroes ----------
const PRIZE_W={hero:40,coin:20,relic:15,cosm:25},HERO_PITY=2,PITY_KEY='orb_arena_frag_pity';
const COIN_PRIZES=[[150,55],[300,28],[600,13],[1500,4]]; // [monedas, peso] por rareza
function wPick(list,w){let r=Math.random()*list.reduce((s,o)=>s+w(o),0);for(const o of list){r-=w(o);if(r<0)return o}return list[list.length-1]}
function fragPrize(){
 let pity=0;try{pity=+localStorage.getItem(PITY_KEY)||0}catch(e){}
 const free=tab=>SHOP_ITEMS.filter(i=>i.tab===tab&&!shopData.own.includes(i.id)),pools={relic:free('relic'),cosm:free('cosm')};
 const cats=Object.keys(PRIZE_W).filter(c=>c==='hero'?fragPool().length>0:!pools[c]||pools[c].length),tot=cats.reduce((s,c)=>s+PRIZE_W[c],0); // sin premios muertos
 const sure=pity>=HERO_PITY&&cats.includes('hero'),cat=sure?'hero':wPick(cats,c=>PRIZE_W[c]),pc=sure?1:PRIZE_W[cat]/tot;
 if(!fragDev())try{localStorage.setItem(PITY_KEY,cat==='hero'?0:pity+1)}catch(e){}
 if(cat==='hero'){const h=fragRoll();return{kind:'hero',hero:h.id,rar:h.rar,p:h.p*pc}}
 if(cat==='coin'){const c=wPick(COIN_PRIZES,c=>c[1]),i=COIN_PRIZES.indexOf(c);return{kind:'coin',v:c[0],rar:FRAG_RAR[i],p:pc*c[1]/100,title:'¡+'+c[0]+' MONEDAS!',sub:'Ya están en tu billetera'}}
 const pool=pools[cat],rars=FRAG_RAR.filter(r=>pool.some(i=>i.rar===r.id)),rar=wPick(rars,r=>r.w),same=pool.filter(i=>i.rar===rar.id),it=same[Math.floor(Math.random()*same.length)];
 return{kind:'item',it,rar,p:pc*rar.w/rars.reduce((s,r)=>s+r.w,0)/same.length,title:it.slot||it.tab==='cosm'?'¡NUEVO COSMÉTICO!':'¡NUEVA RELIQUIA!',sub:it.tab==='cosm'?'Podés equiparlo en la Tienda':'Podés equiparla en la Tienda'}}
function prizeGive(p){if(p.kind==='coin'){coinBank+=p.v;saveCoins()}else{shopData.own.push(p.it.id);saveShop()}}
const _face=fragFace;fragFace=function(o,cw,ch,tt){
 if(o.kind==='hero')return _face(o,cw,ch,tt);
 ctx.save();ctx.beginPath();ctx.roundRect(-cw/2,-ch/2,cw,ch,16);ctx.clip();
 ctx.fillStyle='#120a28';ctx.fillRect(-cw/2,-ch/2,cw,ch);ctx.fillStyle=shade(o.rar.col,0,0.18);ctx.fillRect(-cw/2,-ch/2,cw,ch);
 if(o.kind==='item')shopIcon(o.it,0,-22,156);else for(let i=0;i<7;i++){const x=(i%4-1.5)*30+(i>3?15:0),y=(i>3?-48:-8)+Math.sin(tt*3+i)*4;disc(x,y,21,'#8f5600');disc(x,y,18,'#ffc933');disc(x-4,y-4,6,'#fff3b8')}
 const name=o.kind==='item'?o.it.name:o.v+' monedas';let f=20;ctx.textAlign='center';ctx.textBaseline='middle';do{ctx.font='italic 800 '+f--+'px system-ui'}while(f>10&&ctx.measureText(name).width>cw-18);
 ctx.fillStyle='#fff';ctx.fillText(name,0,ch/2-30);ctx.restore()};
{const it=shopItemById('fragchest');Object.defineProperty(it,'short',{get:()=>'Héroes, reliquias y más. Tenés '+fragBank+' / '+FRAG.cost+'.'});
 Object.defineProperty(it,'desc',{get:()=>['Héroe 40% · Cosmético 25%','Monedas 20% · Reliquia 15%','Héroe nuevo al menos cada 3 cofres.']})}
