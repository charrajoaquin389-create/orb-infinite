// ---- STEVE [3]: EVOLUCIÓN DE ARMAS. EXP por bajas (orbes verdes estilo Minecraft); la tecla 3 mejora el arma que tiene en la mano. Números en CHARS.steve.evo (js/01) ----
let svEvoLatch=false;
// en fase de captura: así se ve si había una pantalla de cartas abierta (ahí el 3 elige carta, no mejora)
addEventListener('keydown',e=>{if((e.code==='Digit3'||e.code==='Numpad3')&&!e.repeat&&scene==='play'&&!paused&&!over&&!upOffer&&!lb.open&&player&&player.sv)svEvoLatch=true},true);
function svEvoState(){ // arma en la mano: nivel, lista, costo del siguiente
 const s=player.sv,v=svEvo(),E=CHARS.steve.evo,sw=s.wp==='sword',lv=sw?v.sw:v.bw,list=sw?E.sword:E.bow,max=lv>=list.length-1;
 const cost=max?0:Math.ceil(E.cost[lv]*(perkOn('svxp')?SVP.xp:1));
 return{s,v,sw,lv,list,max,cost,ready:!max&&(mode==='test'||v.xp>=cost)};
}
function svEvoText(txt,col,sz){if(dmgNums.length<55)dmgNums.push({x:player.x,y:player.y-48,n:txt,t:1.2,color:col,sz})}
function svUpgrade(){
 const q=svEvoState(),{s,v,sw}=q;
 if(q.max){ if(mode!=='test'){svEvoText('YA ESTÁ AL MÁXIMO','#ffd54a',18);return} if(sw)v.sw=0;else v.bw=0 }
 else{
  if(!q.ready){svEvoText('FALTAN '+(q.cost-v.xp)+' EXP','#c8d0dc',18);sfxTone(160,90,0.12,0.08,'square');return}
  if(mode!=='test')v.xp-=q.cost;
  if(sw)v.sw++;else v.bw++;
 }
 const T=sw?svSwordT():svBowT();
 s.st='idle';s.t=0;s.bw.cd=0;if(s.tr){s.tr.done=true;s.tr=null}
 banner={t:1.4,max:1.4,text:'¡'+T.full+'!',col:'#9dff5c'};
 rings.push({x:player.x,y:player.y,t:0,max:0.45,r0:player.r,r1:player.r+80,col:'150,255,90',w:7});
 burst(player.x,player.y,'#9dff5c',16);burst(player.x,player.y,'#ffffff',6);shake=Math.max(shake,4);
 sfxTone(520,1040,0.22,0.14,'triangle');
}
function svXpGain(q){
 if(!player||!player.sv||q.t.brood||q.k==='mspider')return;
 const v=svEvo(),n=q.bo?CHARS.steve.evo.bossXp:1,before=svEvoState().ready;v.xp+=n;
 for(let i=0;i<Math.min(8,n)&&v.orbs.length<60;i++){const a=Math.random()*6.283;v.orbs.push({x:q.x+Math.cos(a)*q.r*0.5,y:q.y+Math.sin(a)*q.r*0.5,vx:Math.cos(a)*160,vy:Math.sin(a)*160,t:0})}
 if(mode!=='test'&&!before&&svEvoState().ready){svEvoText('¡MEJORA LISTA! [3]','#9dff5c',20);sfxTone(700,1100,0.18,0.1,'sine')}
}
{const ach=achKill;achKill=function(q){const r=ach.apply(this,arguments);svXpGain(q);return r}}
XH.upd.push(dt=>{
 const s=player.sv;if(!s){svEvoLatch=false;return}
 const v=svEvo(),touch=!!tj.o3,press=svEvoLatch||(touch&&!v.p3);svEvoLatch=false;v.p3=touch;
 if(press&&player.health.alive)svUpgrade();
 for(let i=v.orbs.length-1;i>=0;i--){const o=v.orbs[i],dx=player.x-o.x,dy=player.y-o.y,d=Math.hypot(dx,dy)||1;o.t+=dt;
  const k=Math.min(1,o.t*2.2)*Math.min(1,dt*10);o.vx+=(dx/d*620-o.vx)*k;o.vy+=(dy/d*620-o.vy)*k;o.x+=o.vx*dt;o.y+=o.vy*dt;
  if((o.t>0.2&&d<player.r+8)||o.t>2)v.orbs.splice(i,1)}
});
XH.rst.push(()=>{svEvoLatch=false});
XH.ovr.push(()=>{
 if(!player.sv)return;ctx.save();
 for(const o of svEvo().orbs){const p=0.5+0.5*Math.sin(o.t*18);
  ctx.fillStyle='rgba(140,255,60,.3)';ctx.beginPath();ctx.arc(o.x,o.y,7+p*2,0,7);ctx.fill();
  ctx.fillStyle=p>0.5?'#eaff6a':'#8cff3c';ctx.beginPath();ctx.arc(o.x,o.y,3.5,0,7);ctx.fill()}
 ctx.restore();
});
function svEvoChip(){ // casilla del teclado, sobre la de la poción
 if(cfg.touch)return;const q=svEvoState(),x=14,y=H-122,col=q.max?'#ffd54a':q.ready?'#9dff5c':'#5a6272',pulse=q.ready?0.5+0.5*Math.sin(performance.now()/160):0;
 ctx.save();ctx.fillStyle='rgba(10,12,18,.75)';ctx.beginPath();ctx.roundRect(x,y,150,26,8);ctx.fill();
 if(!q.max){ctx.fillStyle='rgba(140,255,60,'+(0.16+0.18*pulse)+')';ctx.beginPath();ctx.roundRect(x+1,y+1,148*(q.ready?1:q.v.xp/q.cost),24,7);ctx.fill()}
 ctx.strokeStyle=col;ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x,y,150,26,8);ctx.stroke();
 ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(x+4,y+4,18,18,5);ctx.fill();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#0a0c12';ctx.font='bold 12px system-ui';ctx.fillText('3',x+13,y+14);
 ctx.textAlign='left';ctx.fillStyle=q.max||q.ready?'#fff':'#8a93a6';ctx.fillText(q.max?'Al máximo':q.list[q.lv+1].n,x+28,y+14);
 ctx.textAlign='right';ctx.font='11px system-ui';ctx.fillStyle=q.ready?'#d4ffb0':'#8a93a6';
 ctx.fillText(q.max?'★':mode==='test'?'GRATIS':q.ready?'¡MEJORAR!':q.v.xp+'/'+q.cost,x+144,y+14);
 ctx.restore();ctx.textBaseline='alphabetic';
}
XH.hud.push(()=>{ // botón táctil 3
 if(!player.sv||!cfg.touch)return;const q=svEvoState(),B=abPos(2),col=q.max?'#ffd54a':q.ready?'#9dff5c':'#5a6272';
 ctx.save();ctx.fillStyle='rgba(10,12,18,.72)';ctx.beginPath();ctx.arc(B.x,B.y,B.r,0,7);ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=4;ctx.stroke();
 ctx.strokeStyle=col;ctx.beginPath();ctx.arc(B.x,B.y,B.r-1,-Math.PI/2,-Math.PI/2+6.2832*(q.max||q.ready?1:q.v.xp/q.cost));ctx.stroke();
 if(tj.b3>0){ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.arc(B.x,B.y,B.r,0,7);ctx.fill()}
 ctx.fillStyle=q.max||q.ready?'#fff':'#8a93a6';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillText(q.max?'MÁX':q.ready?'MEJORAR':q.v.xp+'/'+q.cost,B.x,B.y+1);ctx.restore();
});
{const n=abCount;abCount=()=>player&&player.sv?3:n()}

// ---------- PERKS DE STEVE (la elección y las cartas son las de js/61) ----------
const SVP={xp:0.65,                                   // Aprendiz: multiplicador del costo en EXP
 son:{cd:7,first:2,charge:0.9,lock:0.6,range:420,w:36,dmg:14,push:120}, // Chillido sónico: recarga · primera vez · carga · cuándo fija la mira · largo · medio ancho · daño · empuje
 burn:{dur:3,every:0.5,dmg:2},                        // Aspecto ígneo: segundos · cada cuánto · daño (12 en total, no se acumula)
 potCd:9};                                            // Alquimista: recarga de la poción (normal 14)
PERKS.steve={
 minor:[{id:'svxp',ico:'🟢',name:'Aprendiz veloz',desc:'Mejorar la espada y el arco cuesta un 35% menos de EXP.'},
        {id:'svsonic',ico:'🔊',name:'Chillido sónico',desc:'Tu Warden lanza cada tanto una onda que atraviesa todo, daña y empuja.'}],
 major:[{id:'svigneo',ico:'🔥',name:'Aspecto ígneo',desc:'La espada y las flechas prenden fuego: el enemigo sigue recibiendo daño 3 s.'},
        {id:'svpot',ico:'🧪',name:'Alquimista',desc:'La poción se recarga mucho más rápido: 9 s en vez de 14.'}]};
PERK_TH.steve={col:'#3fe0d0',bg:'#062220',hv:'#0d413c',name:'#b5fff4'};
const SV_POT_CD=CHARS.steve.pot.cd;
let svBooms=[];
XH.rst.push(()=>{svBooms=[];CHARS.steve.pot.cd=SV_POT_CD});

// --- Aspecto ígneo ---
{const tag=achSvTag;achSvTag=function(e,s){tag(e,s); // todo golpe de espada o flecha pasa por acá
 if(s!=='warden'&&perkOn('svigneo'))e.svBurn={t:SVP.burn.dur,tk:e.svBurn?e.svBurn.tk:SVP.burn.every,src:s}}}
function svFlame(x,y,sz,seed){ // llamita que sube y titila
 const t=performance.now()/1000,f=0.75+0.25*Math.sin(t*17+seed*3),h=sz*2.1*f,w=sz*0.8,dx=Math.sin(t*9+seed)*sz*0.35;
 for(const[m,c]of[[1,'rgba(255,90,20,.85)'],[0.62,'rgba(255,170,40,.95)'],[0.3,'rgba(255,245,170,.95)']]){
  ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x-w*m,y);ctx.quadraticCurveTo(x-w*m,y-h*m*0.5,x+dx*m,y-h*m);ctx.quadraticCurveTo(x+w*m,y-h*m*0.5,x+w*m,y);ctx.arc(x,y,w*m,0,Math.PI);ctx.fill()}
}
{const sword=drawDiamondSword;drawDiamondSword=function(R,gl){sword(R,gl);if(!perkOn('svigneo'))return;
 for(let i=0;i<5;i++)svFlame(28+(R-38)*i/4,i%2?3:-3,4.2,i)}}
{const bow=drawSvBow;drawSvBow=function(){bow();if(!perkOn('svigneo'))return;
 const d=player.r+30;svFlame(player.x+Math.cos(player.ang)*d,player.y+Math.sin(player.ang)*d,5,1)}}
{const arrow=drawArrow;drawArrow=function(b){arrow(b);if(!perkOn('svigneo'))return;
 const c=Math.cos(b.ang),s=Math.sin(b.ang);for(let i=0;i<3;i++)svFlame(b.x+c*(8-i*11),b.y+s*(8-i*11),4.5-i,i+b.ang*7)}}

// --- Chillido sónico del Warden ---
function svSonicFire(g,a){
 const C=SVP.son,ux=Math.cos(a),uy=Math.sin(a);
 for(const e of enemies){if(!xhAlive(e))continue;const t=(e.x-g.x)*ux+(e.y-g.y)*uy;
  if(t<0||t>C.range+e.r||Math.abs((e.x-g.x)*uy-(e.y-g.y)*ux)>C.w+e.r)continue;
  if(xhHit(e,C.dmg,'#8fe9ff')>0){e.svS='warden';e.svT=performance.now();burst(e.x,e.y,'#8fe9ff',7);if(!e.bo&&!e.t.boss)knock(e,ux,uy,C.push)}}
 svBooms.push({x:g.x,y:g.y,a,t:0});shake=Math.max(shake,11);hitStop=Math.max(hitStop,0.05);
 sfxTone(420,55,0.55,0.24,'sawtooth');sfxTone(90,40,0.4,0.2,'sine');
}
{const upd=svGuardUpdate;svGuardUpdate=function(dt){
 const g=player.sv.g,C=SVP.son;if(!perkOn('svsonic')||!g.health.alive){g.son=null;return upd(dt)}
 if(g.scd===undefined)g.scd=C.first;
 if(g.son){const n=g.son;g.age+=dt;n.t+=dt; // se planta a cargar: no camina ni pega
  if(n.t<C.lock&&n.e.health.alive)n.a=Math.atan2(n.e.y-g.y,n.e.x-g.x);
  g.face=n.a;
  if(n.t>=C.charge){svSonicFire(g,n.a);g.son=null;g.scd=C.cd;g.cd=0.4}
  return}
 g.scd-=dt;
 if(g.scd<=0&&g.bx.ph==='idle'){let best=null,bd=C.range;
  for(const e of enemies){if(!xhAlive(e))continue;const d=Math.hypot(e.x-g.x,e.y-g.y);if(d<bd){bd=d;best=e}}
  if(best){g.son={t:0,e:best,a:Math.atan2(best.y-g.y,best.x-g.x)};sfxTone(60,260,C.charge,0.12,'triangle');return}}
 upd(dt);
}}

XH.upd.push(dt=>{
 if(player.sv){const P=CHARS.steve.pot,cd=perkOn('svpot')?SVP.potCd:SV_POT_CD;P.cd=cd;if(player.sv.pt.cd>cd)player.sv.pt.cd=cd}
 for(let i=svBooms.length-1;i>=0;i--)if((svBooms[i].t+=dt)>0.5)svBooms.splice(i,1);
 const B=SVP.burn;
 for(const e of enemies){const f=e.svBurn;if(!f||!xhAlive(e))continue;
  f.t-=dt;f.tk-=dt;
  if(f.tk<=1e-6){f.tk+=B.every;if(xhHit(e,B.dmg,'#ff9a3a')>0){e.svS=f.src;e.svT=performance.now()}}
  if(f.t<=1e-6)e.svBurn=null}
});
XH.ovr.push(()=>{
 if(!player.sv)return;const C=SVP.son,g=player.sv.g;ctx.save();
 for(const e of enemies){if(!e.svBurn||!e.health.alive)continue;for(let i=0;i<4;i++){const a=i*1.7+0.5;svFlame(e.x+Math.cos(a)*e.r*0.7,e.y+Math.sin(a)*e.r*0.55,Math.max(4,e.r*0.28),i)}}
 if(g&&g.son){const k=g.son.t/C.charge,ux=Math.cos(g.son.a),uy=Math.sin(g.son.a); // aviso: el pecho junta energía
  ctx.strokeStyle='rgba(120,235,255,'+(0.12+0.25*k)+')';ctx.lineWidth=C.w*2*k;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(g.x,g.y);ctx.lineTo(g.x+ux*C.range,g.y+uy*C.range);ctx.stroke();
  for(let i=0;i<3;i++){const p=(k*2.5+i/3)%1;ctx.strokeStyle='rgba(190,250,255,'+p+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(g.x,g.y,g.r+34*(1-p),0,7);ctx.stroke()}
  ctx.fillStyle='rgba(215,255,255,.9)';ctx.beginPath();ctx.arc(g.x,g.y,3+11*k,0,7);ctx.fill()}
 for(const b of svBooms){const ux=Math.cos(b.a),uy=Math.sin(b.a),fade=Math.min(1,(0.5-b.t)*4),head=b.t*2600; // anillos que avanzan en línea
  for(let i=0;i<9;i++){const d=30+i*(C.range-30)/8;if(d>head)break;const grow=Math.min(1,(head-d)/250),R=C.w*(0.55+0.55*grow);
   ctx.save();ctx.translate(b.x+ux*d,b.y+uy*d);ctx.rotate(b.a);
   for(const[w,col]of[[9,'rgba(20,110,140,'+0.6*fade+')'],[3.5,'rgba(140,240,255,'+0.95*fade+')']]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.ellipse(0,0,R*0.45,R,0,0,7);ctx.stroke()}
   ctx.restore()}}
 ctx.restore();
});
