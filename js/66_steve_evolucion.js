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
 const C=SVP.son,ux=Math.cos(a),uy=Math.sin(a),hits=[];
 for(const e of enemies){if(!xhAlive(e))continue;const t=(e.x-g.x)*ux+(e.y-g.y)*uy;
  if(t<0||t>C.range+e.r||Math.abs((e.x-g.x)*uy-(e.y-g.y)*ux)>C.w+e.r)continue;
  if(xhHit(e,C.dmg,'#8fe9ff')>0){e.svS='warden';e.svT=performance.now();hits.push({x:e.x,y:e.y,r:e.r,d:Math.max(0,t)});burst(e.x,e.y,'#8fe9ff',9);burst(e.x,e.y,'#0f6b7a',6);if(!e.bo&&!e.t.boss)knock(e,ux,uy,C.push)}}
 // cuadraditos de sculk que salen disparados a los costados del rayo (menos con gráficos bajos)
 const bits=[],N=Math.round(70*Q.p);
 for(let i=0;i<N;i++){const d=Math.random()*C.range,sd=Math.random()<0.5?-1:1;
  bits.push({d,off:sd*Math.random()*C.w*0.5,vs:sd*(30+Math.random()*150),vd:40+Math.random()*190,sz:3+Math.random()*5,life:0.35+Math.random()*0.6,c:i%3})}
 svBooms.push({x:g.x,y:g.y,a,t:0,hits,bits});
 rings.push({x:g.x,y:g.y,t:0,max:0.5,r0:g.r,r1:g.r+130,col:'110,235,255',w:10});
 shake=Math.max(shake,16);hitStop=Math.max(hitStop,0.09);
 sfxTone(520,45,0.7,0.26,'sawtooth');sfxTone(95,30,0.6,0.28,'sine');sfxTone(1500,200,0.22,0.1,'square');if(sfxOk('svson',80))sfxHiss('bandpass',2400,200,0.5,0.2,1);
}

// --- dibujo del chillido ---
function svSonicCharge(g){ // carga: el mundo se oscurece, las ondas y el sculk se meten en su pecho
 const C=SVP.son,n=g.son,k=Math.min(1,n.t/C.charge),T=n.t,ux=Math.cos(n.a),uy=Math.sin(n.a);
 ctx.save();
 const dk=ctx.createRadialGradient(g.x,g.y,g.r*2,g.x,g.y,520); // oscuridad del Warden
 dk.addColorStop(0,'rgba(0,14,22,0)');dk.addColorStop(1,'rgba(0,10,18,'+0.5*k+')');ctx.fillStyle=dk;ctx.fillRect(g.x-1800,g.y-1400,3600,2800);
 // mira: franja en el piso con flechas que avanzan
 ctx.translate(g.x,g.y);ctx.rotate(n.a);
 const lg=ctx.createLinearGradient(0,0,C.range,0);lg.addColorStop(0,'rgba(60,220,240,'+0.32*k+')');lg.addColorStop(1,'rgba(60,220,240,0)');
 ctx.fillStyle=lg;ctx.fillRect(g.r,-C.w*k,C.range-g.r,C.w*2*k);
 ctx.strokeStyle='rgba(150,245,255,'+0.7*k+')';ctx.lineWidth=1.5;ctx.setLineDash([14,10]);ctx.lineDashOffset=-T*220;
 for(const sd of[-1,1]){ctx.beginPath();ctx.moveTo(g.r,sd*C.w*k);ctx.lineTo(C.range,sd*C.w*k);ctx.stroke()}
 ctx.setLineDash([]);ctx.lineWidth=3;ctx.lineCap='round';
 for(let i=0;i<5;i++){const p=(T*1.6+i/5)%1,x=g.r+p*(C.range-g.r-14);ctx.strokeStyle='rgba(180,250,255,'+k*(1-p)*0.8+')';ctx.beginPath();ctx.moveTo(x,-10);ctx.lineTo(x+11,0);ctx.lineTo(x,10);ctx.stroke()}
 // antenas que vibran
 for(const sd of[-1,1]){const v=Math.sin(T*70+sd)*4*k,bx=g.r*0.35,by=sd*g.r*0.8,tx=g.r*0.5+v,ty=sd*(g.r*1.55)+v;
  ctx.strokeStyle='#06323f';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(bx,by);ctx.quadraticCurveTo(g.r*1.1,sd*g.r*1.05,tx,ty);ctx.stroke();
  ctx.strokeStyle='rgba(90,235,250,'+(0.5+0.5*k)+')';ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle='#d9ffff';ctx.beginPath();ctx.arc(tx,ty,2.5+2.5*k,0,7);ctx.fill()}
 ctx.restore();ctx.save();ctx.globalCompositeOperation='lighter';
 for(let i=0;i<4;i++){const p=(T*2.2+i/4)%1,R=g.r+95*(1-p); // ondas que se cierran
  ctx.strokeStyle='rgba(70,215,240,'+p*(0.35+0.5*k)+')';ctx.lineWidth=1.5+3*p;ctx.beginPath();ctx.arc(g.x,g.y,R,0,7);ctx.stroke()}
 const N=Math.round(26*Q.p); // sculk en espiral hacia el pecho
 for(let i=0;i<N;i++){const p=(T*1.7+i*0.618)%1,a=i*2.399+p*2.6,d=(1-p)*(75+(i%5)*16),sz=2+4*p;
  ctx.fillStyle=i%3?'rgba(45,225,235,'+(0.3+0.7*p)+')':'rgba(220,255,255,'+p+')';ctx.fillRect(g.x+Math.cos(a)*d-sz/2,g.y+Math.sin(a)*d-sz/2,sz,sz)}
 const R=10+30*k+Math.sin(T*40)*2.5*k,gr=ctx.createRadialGradient(g.x,g.y,0,g.x,g.y,R); // corazón que se carga
 gr.addColorStop(0,'rgba(255,255,255,'+(0.5+0.5*k)+')');gr.addColorStop(0.4,'rgba(80,235,250,'+0.85*k+')');gr.addColorStop(1,'rgba(20,120,170,0)');
 ctx.fillStyle=gr;ctx.beginPath();ctx.arc(g.x,g.y,R,0,7);ctx.fill();
 if(k>0.55){const step=Math.floor(T*24);ctx.strokeStyle='rgba(200,252,255,'+(k-0.4)+')';ctx.lineWidth=1.8;ctx.lineJoin='miter';
  for(let i=0;i<5;i++){let a=i*1.2566+step*1.7,r=g.r*0.4;ctx.beginPath();ctx.moveTo(g.x+Math.cos(a)*r,g.y+Math.sin(a)*r);
   for(let j=0;j<4;j++){r+=g.r*0.38;const b=a+Math.sin(step*7+i*3+j*5)*0.45;ctx.lineTo(g.x+Math.cos(b)*r,g.y+Math.sin(b)*r)}ctx.stroke()}}
 ctx.restore();
}
function svSonicBoom(b){ // disparo: rayo, ondas de sonido, anillos estilo Minecraft, sculk e impactos
 const C=SVP.son,t=b.t,L=C.range,W0=C.w,head=Math.min(L,t*2600);
 const env=Math.min(1,t*16)*Math.max(0,Math.min(1,1-(t-0.28)/0.45));
 ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a);ctx.lineCap='round';ctx.lineJoin='round';
 if(env>0){ctx.globalCompositeOperation='lighter';
  const wid=x=>W0*env*(0.45+0.55*Math.min(1,x/120))*(1+0.12*Math.sin(x*0.09-t*55)); // nace angosto y se abre
  for(const[m,col]of[[1.25,'rgba(8,70,110,.55)'],[0.8,'rgba(20,170,200,.6)'],[0.42,'rgba(90,240,250,.8)'],[0.16,'rgba(255,255,255,.95)']]){
   ctx.fillStyle=col;ctx.beginPath();for(let x=0;x<=head;x+=14)ctx.lineTo(x,-wid(x)*m);ctx.lineTo(head,-wid(head)*m);
   ctx.arc(head,0,wid(head)*m,-Math.PI/2,Math.PI/2);for(let x=head;x>=0;x-=14)ctx.lineTo(x,wid(x)*m);ctx.closePath();ctx.fill()}
  for(const[ph,col,lw]of[[0,'rgba(220,255,255,.95)',3],[Math.PI,'rgba(70,225,245,.85)',2.5]]){ // dos ondas de sonido trenzadas
   ctx.strokeStyle=col;ctx.lineWidth=lw*env+0.5;ctx.beginPath();
   for(let x=0;x<=head;x+=8)ctx.lineTo(x,Math.sin(x*0.065-t*48+ph)*W0*1.05*env*Math.min(1,x/90));ctx.stroke()}
 }
 ctx.globalCompositeOperation='source-over';
 for(let i=0;i<7;i++){const d=34+i*(L-34)/6,age=t-d/2600;if(age<0||age>0.6)continue; // anillos que se abren al paso
  const p=age/0.6,al=1-p*p,R=W0*(0.55+i*0.07)+W0*1.1*(1-(1-p)*(1-p)),x=d+p*30;
  const oval=(r,dx)=>{ctx.beginPath();ctx.ellipse(x+dx,0,r*0.4,r,0,0,7);ctx.stroke()};
  ctx.strokeStyle='rgba(3,42,58,'+0.85*al+')';ctx.lineWidth=12*al+2;oval(R,0);
  ctx.strokeStyle='rgba(55,222,238,'+al+')';ctx.lineWidth=6*al+1;oval(R,0);
  ctx.strokeStyle='rgba(235,255,255,'+al+')';ctx.lineWidth=2*al+0.5;oval(R*0.68,4);
  ctx.strokeStyle='rgba(120,240,250,'+0.6*al+')';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x-13,0,R*0.4,R*0.85,0,Math.PI*0.6,Math.PI*1.4);ctx.stroke()}
 for(const q of b.bits){const age=t-q.d/2600;if(age<0||age>q.life)continue; // sculk
  const p=age/q.life,m=(1-Math.exp(-4*age))/4,x=q.d+q.vd*m,y=q.off+q.vs*m*1.6,sz=q.sz*(1-p*0.6);
  ctx.globalAlpha=1-p;ctx.fillStyle=['#0c3f52','#2fdde9','#dcffff'][q.c];ctx.fillRect(x-sz/2,y-sz/2,sz,sz);
  if(!q.c){ctx.fillStyle='#2fdde9';ctx.fillRect(x-1,y-1,2,2)}}
 ctx.globalAlpha=1;ctx.globalCompositeOperation='lighter';
 if(t<0.3){const p=t/0.3,R=25+95*p,gr=ctx.createRadialGradient(10,0,0,10,0,R); // fogonazo en la boca
  gr.addColorStop(0,'rgba(255,255,255,'+(1-p)+')');gr.addColorStop(0.35,'rgba(90,235,250,'+0.8*(1-p)+')');gr.addColorStop(1,'rgba(20,110,170,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(10,0,R,0,7);ctx.fill();
  ctx.strokeStyle='rgba(210,255,255,'+(1-p)+')';ctx.lineWidth=3*(1-p)+1;
  for(let i=0;i<12;i++){const a=i*0.5236+0.26,r=20+110*p;ctx.beginPath();ctx.moveTo(10+Math.cos(a)*r,Math.sin(a)*r);ctx.lineTo(10+Math.cos(a)*(r+28*(1-p)),Math.sin(a)*(r+28*(1-p)));ctx.stroke()}}
 const end=t-L/2600;if(end>0&&end<0.4){const p=end/0.4; // estallido en la punta
  for(const[m,w,col]of[[1,7,'55,222,238'],[0.6,3,'235,255,255']]){ctx.strokeStyle='rgba('+col+','+(1-p)+')';ctx.lineWidth=w*(1-p)+0.5;ctx.beginPath();ctx.arc(L,0,(14+80*p)*m,0,7);ctx.stroke()}}
 ctx.restore();
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
 for(const h of b.hits){const age=t-h.d/2600;if(age<0||age>0.45)continue;const p=age/0.45; // marca de impacto
  ctx.strokeStyle='rgba(120,240,255,'+(1-p)+')';ctx.lineWidth=5*(1-p)+1;ctx.beginPath();ctx.arc(h.x,h.y,h.r+40*p,0,7);ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,'+(1-p)+')';ctx.lineWidth=4*(1-p)+0.5;
  for(let i=0;i<4;i++){const a=0.785+i*1.5708,r0=h.r*0.5+26*p,r1=h.r+16+34*p;ctx.beginPath();ctx.moveTo(h.x+Math.cos(a)*r0,h.y+Math.sin(a)*r0);ctx.lineTo(h.x+Math.cos(a)*r1,h.y+Math.sin(a)*r1);ctx.stroke()}}
 ctx.restore();
}
XH.und.push(()=>{ // marca que queda en el piso
 for(const b of svBooms){const t=b.t,C=SVP.son,head=Math.min(C.range,t*2600),al=Math.max(0,1-t/1.3);
  ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a);ctx.lineCap='round';
  ctx.strokeStyle='rgba(3,28,40,'+0.42*al+')';ctx.lineWidth=C.w*1.5;ctx.beginPath();ctx.moveTo(20,0);ctx.lineTo(Math.max(20,head),0);ctx.stroke();
  for(let i=0;i<22;i++){const x=30+i*(C.range-30)/22;if(x>head)break;ctx.fillStyle='rgba(60,225,235,'+al*(0.35+0.3*Math.sin(i*5+t*14))+')';ctx.fillRect(x,((i*37)%23-11)*C.w/20,4,4)}
  ctx.restore()}
});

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
 for(let i=svBooms.length-1;i>=0;i--)if((svBooms[i].t+=dt)>1.3)svBooms.splice(i,1);
 const B=SVP.burn;
 for(const e of enemies){const f=e.svBurn;if(!f||!xhAlive(e))continue;
  f.t-=dt;f.tk-=dt;
  if(f.tk<=1e-6){f.tk+=B.every;if(xhHit(e,B.dmg,'#ff9a3a')>0){e.svS=f.src;e.svT=performance.now()}}
  if(f.t<=1e-6)e.svBurn=null}
});
XH.ovr.push(()=>{
 if(!player.sv)return;const g=player.sv.g;ctx.save();
 for(const e of enemies){if(!e.svBurn||!e.health.alive)continue;for(let i=0;i<4;i++){const a=i*1.7+0.5;svFlame(e.x+Math.cos(a)*e.r*0.7,e.y+Math.sin(a)*e.r*0.55,Math.max(4,e.r*0.28),i)}}
 if(g&&g.son)svSonicCharge(g);
 for(const b of svBooms)svSonicBoom(b);
 ctx.restore();
});
