// ============================================================
// FRAGMENTOS + COFRE DE FRAGMENTOS (js/31)
// - 1 de cada 10 enemigos suelta 1 fragmento (solo Supervivencia y Defensa, igual que los logros).
// - En la tienda (pestaña Casino) hay un cofre especial que cuesta 20 fragmentos y da UN PERSONAJE al azar.
// - Animación gacha: gemas -> sello que sube de rareza -> estallido -> carta que gira -> estrellas.
// - PERSONAJES BLOQUEADOS: solo los de FRAG_STARTERS vienen desbloqueados; el resto se consigue en el cofre.
//   Se ven en la selección con candado (se pueden mirar, pero no jugar). La zona de pruebas y el modo dev los tienen todos.
// - PROBABILIDADES: cada héroe tiene un puntaje 1-5 en Daño, Ulti, Mecánicas y Supervivencia (tabla FRAG_SC). El poder total
//   (media ponderada con FRAG_WT) decide su rareza (FRAG_CUT) y la rareza decide su probabilidad (FRAG_RAR.w, repartida a partes
//   iguales entre los héroes de esa rareza): cuanto más fuerte, más raro. Los héroes que ya tenés no vuelven a salir.
//   En la consola: fragOdds() muestra la tabla y fragSim(100000) simula tiradas.
// Todos los números ajustables están en FRAG y en la tabla de personajes de abajo.
// ============================================================
const FRAG={
 p:0.10,        // probabilidad de que un enemigo suelte 1 fragmento
 cost:20,       // fragmentos que cuesta abrir el cofre
 key:'orb_arena_fragmentos', // localStorage
 col:'#b46bff', // color del cofre y de las gemas
 hudY:96,       // altura del aviso "+1 fragmento" durante la partida
};
let fragBank=(()=>{try{const n=parseInt(localStorage.getItem(FRAG.key),10);return n>0?n:0}catch(e){return 0}})();
function fragSave(){try{localStorage.setItem(FRAG.key,String(fragBank))}catch(e){}}
const fragDev=()=>typeof devOn!=='undefined'&&devOn; // modo pruebas: el cofre no gasta ni guarda nada
const fragCan=()=>fragDev()||fragBank>=FRAG.cost;
function fragSnd(a,b,d,v,ty,dl){try{if(typeof sfxTone==='function')sfxTone(a,b,d,v,ty||'sine',dl)}catch(e){}}
const fragBack=x=>{const c1=1.70158,c3=c1+1,k=Math.max(0,Math.min(1,x))-1;return 1+c3*k*k*k+c1*k*k}; // easeOutBack
const fragOut=x=>{x=Math.max(0,Math.min(1,x));return 1-(1-x)*(1-x)*(1-x)};                          // easeOutCubic

// ---------- PERSONAJES: puntajes, rarezas y probabilidades ----------
// Puntajes 1-5 por héroe: [Daño, Ulti, Mecánicas, Supervivencia]. Salen de lo que tiene cada uno en CHARS (js/01):
//  · Daño: daño por segundo del ataque básico y de sus habilidades, alcance y si atraviesa/golpea en área.
//  · Ulti: daño, área, control (congelar, parar el tiempo, invulnerabilidad) y qué tan rápido se carga.
//  · Mecánicas: cuántas herramientas tiene (formas, habilidades activas, pasivas, aliados, curación, movilidad).
//  · Supervivencia: vida, velocidad y defensas propias.
const FRAG_SC={
 pulse:[2,3,2,1],       // Emilia: 100 HP, picos de hielo + compañero; ulti sin daño pero congela
 storm:[3,3,3,2],       // 2 rayos autoapuntados que aturden; nube de tormenta; 110 HP
 osario:[2,4,3,2],      // dps bajo pero rayos anchos que atraviesan; Juicio Óseo (90 + 56 dps, rango 1100)
 maz:[2,4,2,5],         // Megaknight: 12 de daño/s, 160 HP; Salto Titán 90 en área + aturde
 killua:[3,4,3,2],      // yoyo rápido (24 dps), Velocidad Relámpago: hasta 60 marcas de 14
 orion:[2,4,4,3],       // succión en cono que cura y carga ulti, humo; Agujero Negro tira de todo
 cab:[3,3,4,3],         // aguijón rápido, sana con alma, sombra de 32, Alma Súbita 45 en área
 maki:[3,4.5,3,2],      // 105 HP; embestida; Despertar permanente (vida x1,6, daño x1,5, regen) pero tarda en cargar
 itadori:[4,4,2,3],     // ~60 dps cuerpo a cuerpo con Puño Divergente; Destello Negro (hasta 375 si clavas el timing)
 blast:[3,4,3,4],       // Vendetta: 150 HP, ola perforante, furia; Hoja de la Retribución (41/63/104 según carga)
 jotaro:[3,5,4,3],      // ráfaga Ora Ora, reflejo con aturdimiento; THE WORLD para el tiempo 4 s
 ram:[4,4,4,3],         // cortes de viento a ~45 dps, dash, escudo de 70; Visión Absoluta
 tahur:[3,4,3,3],
 cardon:[3,4,3,3],      // granada que revienta en 6 púas; zona de 6 s que daña y frena
 lin:[3,4,4,3],         // combo de 4 golpes (~45 dps); Dragón Dorado: vuelo en espiral + sello final
 prisma:[3,3,5,4],
 sanji:[4,4,4,3],       // combo rápido ~38 dps con quemadura y explosión, Diable Jambe; Ifrit Jambe (~400 de ráfaga)
 steve:[3,4,5,4],       // espada + arco, poción, 150 HP; Warden aliado de 220 HP con provocación
 choso:[4,5,4,2],       // rayo perforante cargado + medidor de sangre; Estallido Escarlata (~390 dps durante 2,4 s)
 reaper:[4.5,4,4,3],    // escopetas ~49 dps de cerca, Forma Espectral, Paso de Sombra; Flor de la Muerte
 ramattra:[4,4,5,3],    // bastón de alta cadencia + Forma Titán (~50 dps) con eco; Plaga Corrupta de 9 s
 barbablanca:[4,5,3,5], // 175 HP (el que más), tajo + estocada; Marejada Gemela: dos olas de 130 que cruzan la pantalla
 undyne:[4,5,5,3],      // lanza que perfora y se acelera, Lluvia, Jaula, Determinación; ulti con 3 s de invulnerabilidad y ~130 dps
 sukuna:[5,5,4,3]       // cortes de ~48 dps a distancia, Corte Mayor 70, marcas x1,3 y cura; FUGA: 450 a todos en línea
};
const FRAG_WT=[0.30,0.30,0.25,0.15];       // peso de cada puntaje en el poder total: Daño · Ulti · Mecánicas · Supervivencia
const FRAG_CUT=[3.2,3.6,4.15];             // poder mínimo para ser Rara · Épica · Legendaria (menos que el primero = Común)
const FRAG_STARTERS=['pulse'];             // vienen desbloqueados (y no salen en el cofre)
const FRAG_RAR=[ // w = % de que una tirada sea de esa rareza (si una rareza no tiene héroes, su % se reparte solo entre las demás)
 {id:'comun',name:'Común',w:40,col:'#b9c2d6'},
 {id:'rara',name:'Rara',w:32,col:'#4da3ff'},
 {id:'epica',name:'Épica',w:20,col:'#b46bff'},
 {id:'leg',name:'Legendaria',w:8,col:'#ffc23d'}];
const fragPower=id=>{const s=FRAG_SC[id]||[3,3,3,3];return Math.round(s.reduce((a,v,i)=>a+v*FRAG_WT[i],0)*100)/100}; // redondeado para que 4.15 cuente como 4.15
const fragRarIdx=id=>{const p=fragPower(id);return FRAG_CUT.filter(c=>p>=c).length};
const fragRarOf=id=>FRAG_RAR[fragRarIdx(id)];
function fragPool(){ // [{id,rar,power,p}] héroes que TODAVÍA NO tenés (no salen repetidos) y su probabilidad por tirada de héroe (0-1)
 const ids=KEYS.filter(id=>!heroHas(id)),cnt=FRAG_RAR.map(()=>0);ids.forEach(id=>cnt[fragRarIdx(id)]++);
 const tot=FRAG_RAR.reduce((s,r,i)=>s+(cnt[i]?r.w:0),0);
 return ids.map(id=>{const i=fragRarIdx(id);return{id,rar:FRAG_RAR[i],power:fragPower(id),p:FRAG_RAR[i].w/cnt[i]/tot}}).sort((a,b)=>a.power-b.power)}
function fragRoll(){const pool=fragPool();let r=Math.random();for(const o of pool){r-=o.p;if(r<0)return o}return pool[pool.length-1]}
function fragOdds(){ // consola: tabla de probabilidades
 const pool=fragPool();console.table(pool.map(o=>({héroe:CHARS[o.id].name,rareza:o.rar.name,poder:o.power,'prob %':+(o.p*100).toFixed(2)})));
 FRAG_RAR.forEach(r=>{const l=pool.filter(o=>o.rar===r);if(l.length)console.log(r.name+': '+l.length+' héroes · '+(l.reduce((s,o)=>s+o.p,0)*100).toFixed(1)+'%')})}
function fragSim(n=100000){ // consola: simula n tiradas y cuenta cuántas veces salió cada héroe
 const c={};for(let i=0;i<n;i++){const o=fragRoll();c[o.id]=(c[o.id]||0)+1}
 console.table(fragPool().map(o=>({héroe:CHARS[o.id].name,rareza:o.rar.name,'esperado %':+(o.p*100).toFixed(2),'simulado %':+((c[o.id]||0)/n*100).toFixed(2)})))}

// ---------- PROPIEDAD DE PERSONAJES (se guarda en localStorage) ----------
const HERO_KEY='orb_arena_heroes';
let heroBank=(()=>{try{const a=JSON.parse(localStorage.getItem(HERO_KEY));return Array.isArray(a)?a.filter(id=>CHARS[id]):[]}catch(e){return[]}})();
function heroSave(){try{localStorage.setItem(HERO_KEY,JSON.stringify(heroBank))}catch(e){}}
const heroHas=id=>FRAG_STARTERS.includes(id)||heroBank.includes(id);                 // lo conseguiste de verdad
const heroOwned=id=>heroHas(id)||fragDev()||mode==='test';                              // se puede jugar (modo dev y zona de pruebas: todos)
function heroNext(id){const n=KEYS.length,i=KEYS.indexOf(id);for(let k=1;k<=n;k++){const h=KEYS[(i+k)%n];if(heroOwned(h))return h}return id} // siguiente héroe desbloqueado (tecla N)

// ---------- DROPS (se engancha a achKill, que se llama al morir cada enemigo) ----------
const fragToasts=[];
function fragDrop(q){
 try{
  if(!q||q.fragDone)return;q.fragDone=true;
  if(!achOn())return;
  if(Math.random()>=FRAG.p)return;
  fragBank++;fragSave();
  fragToasts.push({t:0,n:fragBank});if(fragToasts.length>3)fragToasts.shift();
  fragSnd(1100,1500,0.08,0.035,'sine');
 }catch(e){}
}
const _fragAchKill=achKill;
achKill=function(q){const r=_fragAchKill.apply(this,arguments);fragDrop(q);return r};

function fragToastDraw(dt){
 if(scene==='menu'){fragToasts.length=0;return}
 if(!fragToasts.length)return;
 dt=dt>0?dt:0.016;
 for(let i=fragToasts.length-1;i>=0;i--){fragToasts[i].t+=dt;if(fragToasts[i].t>2.3)fragToasts.splice(i,1)}
 ctx.save();ctx.textBaseline='middle';
 fragToasts.forEach((q,i)=>{
  const a=Math.min(1,q.t/0.15)*Math.min(1,(2.3-q.t)/0.4),w=214,h=30,x=W/2-w/2,y=FRAG.hudY+(fragToasts.length-1-i)*-34-Math.min(q.t,0.4)*12;
  ctx.globalAlpha=Math.max(0,a);
  ctx.beginPath();ctx.roundRect(x,y,w,h,15);ctx.fillStyle='rgba(14,10,30,.82)';ctx.fill();ctx.strokeStyle='rgba(180,107,255,.8)';ctx.lineWidth=1.5;ctx.stroke();
  drawFragGem(x+20,y+h/2,8);
  ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='bold 13px system-ui';ctx.fillText('+1 fragmento',x+36,y+h/2+1);
  ctx.textAlign='right';ctx.fillStyle='#d9c2ff';ctx.font='bold 13px system-ui';ctx.fillText(Math.min(q.n,FRAG.cost)+' / '+FRAG.cost,x+w-14,y+h/2+1);
 });
 ctx.restore();
}
const _fragDrawAchToast=drawAchToast;
drawAchToast=function(dt){_fragDrawAchToast.apply(this,arguments);fragToastDraw(dt)};

// ---------- DIBUJOS: gema e icono del cofre ----------
function drawFragGem(x,y,r,a){ // gema violeta: símbolo de «fragmento»
 ctx.save();ctx.globalAlpha=(a==null?1:a);
 ctx.beginPath();ctx.moveTo(x,y-r*1.2);ctx.lineTo(x+r*0.85,y-r*0.2);ctx.lineTo(x+r*0.55,y+r);ctx.lineTo(x-r*0.55,y+r);ctx.lineTo(x-r*0.85,y-r*0.2);ctx.closePath();
 const g=ctx.createLinearGradient(x-r,y-r,x+r,y+r);g.addColorStop(0,'#efe0ff');g.addColorStop(0.5,FRAG.col);g.addColorStop(1,'#5b2bb0');
 ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#2a0f55';ctx.lineWidth=Math.max(1,r*0.16);ctx.lineJoin='round';ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=Math.max(0.8,r*0.09);ctx.beginPath();
 ctx.moveTo(x-r*0.85,y-r*0.2);ctx.lineTo(x+r*0.85,y-r*0.2);
 ctx.moveTo(x-r*0.3,y-r*0.2);ctx.lineTo(x,y-r*1.2);ctx.moveTo(x+r*0.3,y-r*0.2);ctx.lineTo(x,y-r*1.2);
 ctx.moveTo(x-r*0.3,y-r*0.2);ctx.lineTo(x-r*0.2,y+r);ctx.moveTo(x+r*0.3,y-r*0.2);ctx.lineTo(x+r*0.2,y+r);ctx.stroke();
 ctx.restore()}
function drawFragIcon(cx,cy,s,open,t){ // cofre violeta con una gema flotando encima
 const bob=Math.sin(t*2.4)*s*0.03;
 drawChestIcon(cx,cy+s*0.1,s*0.78,FRAG.col,open,t);
 const gy=cy-s*0.32+bob;
 ctx.save();ctx.globalCompositeOperation='lighter';const k=0.5+0.5*Math.sin(t*3);ctx.fillStyle='rgba(255,213,74,'+(0.14+0.14*k)+')';ctx.beginPath();ctx.arc(cx,gy,s*0.2,0,7);ctx.fill();ctx.restore();
 drawFragGem(cx,gy,s*0.12)}
function drawFragPreview(cx,cy,t){ // vista previa en el panel de la tienda: la tapa se abre y se cierra
 const cyc=t%3.6,op=cyc<0.5?fragBack(cyc/0.5)*0.9:cyc<1.7?0.9+0.04*Math.sin(t*8):cyc<2.2?0.9*(1-(cyc-1.7)/0.5):0;
 drawFragIcon(cx,cy+Math.sin(t*2.2)*3+4,128,Math.max(0,Math.min(1,op)),t)}

// ---------- ENTRADA EN LA TIENDA (pestaña Casino, primera de la lista) ----------
(function(){
 const i=SHOP_ITEMS.findIndex(x=>x.id==='slots');
 const it={id:'fragchest',tab:'chest',name:'Cofre de fragmentos',kind:'Cofre especial',rar:'leg',price:FRAG.cost,
  get short(){return 'Personaje al azar por '+FRAG.cost+' fragmentos. Tenés '+fragBank+'.'},
  get desc(){const pc=r=>Math.round(fragPool().filter(o=>o.rar===r).reduce((s,o)=>s+o.p,0)*100)+'%';
   return[FRAG_RAR[0].name+' '+pc(FRAG_RAR[0])+' · '+FRAG_RAR[1].name+' '+pc(FRAG_RAR[1]),FRAG_RAR[2].name+' '+pc(FRAG_RAR[2])+' · '+FRAG_RAR[3].name+' '+pc(FRAG_RAR[3]),'Repetido: devuelve '+Math.round(FRAG.cost*DUP_REFUND)+' fragmentos.']}};
 SHOP_ITEMS.splice(i<0?SHOP_ITEMS.length:i,0,it)})();

// contador de fragmentos en la barra lateral de la tienda (encima de «VOLVER»)
function drawFragWallet(){
 const x=24,y=458,w=176,h=48,f=Math.min(1,fragBank/FRAG.cost);
 ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,10);ctx.fillStyle='rgba(180,107,255,.08)';ctx.fill();ctx.strokeStyle='rgba(180,107,255,.35)';ctx.lineWidth=1.2;ctx.stroke();
 drawFragGem(x+24,y+19,9);
 ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='bold 17px system-ui';ctx.fillText(fragBank+' / '+FRAG.cost,x+44,y+17);
 ctx.fillStyle='#9a8bbd';ctx.font='11px system-ui';ctx.fillText('fragmentos',x+44,y+33);
 ctx.beginPath();ctx.roundRect(x+10,y+h-8,w-20,4,2);ctx.fillStyle='rgba(255,255,255,.1)';ctx.fill();
 if(f>0){ctx.beginPath();ctx.roundRect(x+10,y+h-8,(w-20)*f,4,2);ctx.fillStyle=f>=1?'#ffd54a':FRAG.col;ctx.fill()}
 ctx.restore()}
const _fragDrawShop=drawShop;
drawShop=function(){_fragDrawShop.apply(this,arguments);drawFragWallet()};

// ---------- APERTURA ----------
let fragOp=null; // {t0,done,doneAt,prize,coinsBefore,parts,stars,last,s1..s4}
const FRAG_AGAIN={x:W/2-232,y:H-98,w:224,h:50},FRAG_BACK={x:W/2+8,y:H-98,w:224,h:50};
// ---- Cinemática v2: invocación (20 gemas) -> el sello SUBE de rareza -> silencio -> estallido -> carta que gira -> estrellas ----
const fragCalm=(()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}})(); // menos temblor y destellos
const fragClamp=x=>Math.max(0,Math.min(1,x));
function fragStart(){
 if(fragOp)return;
 if(!fragCan()){fragSnd(150,90,0.16,0.1,'square');return}
 const dev=fragDev(),pick=fragPrize(),dup=pick.kind==='hero'&&heroHas(pick.hero),refund=dup?Math.round(FRAG.cost*DUP_REFUND):0;
 if(!dev){fragBank-=FRAG.cost;if(pick.kind!=='hero')prizeGive(pick);else if(dup)fragBank+=refund;else{heroBank.push(pick.hero);heroSave()}fragSave()} // se cobra y se entrega al empezar: si cerrás a mitad no perdés nada
 const n=FRAG_RAR.indexOf(pick.rar),open=2.55+n*0.6,reveal=open+0.3,color=reveal+1;
 const stars=[];for(let i=0;i<120;i++)stars.push({x:Math.random()*W,y:Math.random()*H,z:0.3+Math.random()*1.7});
 fragOp={t0:performance.now(),last:0,done:false,doneAt:0,hero:pick.hero,kind:pick.kind,it:pick.it,v:pick.v,title:pick.title,sub:pick.sub,rar:pick.rar,n,p:pick.p,dup,refund,dev,parts:[],waves:[],stars,ev:{},shake:0,flash:0,
  T:{open,reveal,color,done:color+0.45+(n+2)*0.14}};
}
function fragAgain(){if(!fragCan()){fragSnd(150,90,0.16,0.1,'square');return}fragOp=null;fragStart()}
function fragSkip(){ // 1er salto: al silencio previo · 2º salto: directo al premio
 const o=fragOp;if(!o||o.done)return;const tt=(performance.now()-o.t0)/1000,T=o.T;
 const mute=a=>a.forEach(k=>o.ev[k]=1);
 if(tt<T.open-0.45){mute(['in','up1','up2','up3']);for(let i=0;i<FRAG.cost;i++)o.ev['g'+i]=1;o.t0=performance.now()-(T.open-0.45)*1000}
 else if(tt<T.done){mute(['hush','open','flip','color']);for(let i=0;i<5;i++)o.ev['s'+i]=1;o.t0=performance.now()-T.done*1000}}
function fragKey(e){
 const o=fragOp;if(e.repeat){e.preventDefault();return}
 if(e.code==='Escape'||e.code==='Backspace'||e.code==='KeyB'){e.preventDefault();if(o.done)fragOp=null;else fragSkip();return}
 if(e.code==='Enter'||e.code==='Space'){e.preventDefault();if(o.done)fragAgain();else fragSkip()}}
function fragClick(){
 const o=fragOp;if(!o.done){fragSkip();return}
 if(inR(FRAG_AGAIN))fragAgain();else if(inR(FRAG_BACK))fragOp=null}
function fragBtn(R,label,col,on){
 const hov=on&&inR(R);ctx.save();ctx.globalAlpha*=on?(hov?1:0.86):0.4;
 ctx.beginPath();ctx.roundRect(R.x,R.y,R.w,R.h,12);ctx.fillStyle=col;ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,'+(hov?0.9:0.35)+')';ctx.lineWidth=hov?2:1.2;ctx.stroke();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 16px system-ui';ctx.fillText(label,R.x+R.w/2,R.y+R.h/2+1);ctx.restore()}

function fragSpray(o,x,y,num,col,vmin,vmax,g,conf){
 for(let i=0;i<num;i++){const a=Math.random()*6.2832,v=vmin+Math.random()*(vmax-vmin);
  o.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(conf?220:0),g,col:conf?['#ffc23d','#fff3c4','#b46bff','#4da3ff','#ff6fae'][i%5]:col,conf,r:2+Math.random()*3,life:0,max:conf?3.5:0.6+Math.random()*0.8,ph:Math.random()*6.28})}}
function fragGlow(x,y,r,col,a){ // resplandor radial
 if(a<=0||r<=0)return;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,shade(col,0,fragClamp(a)));g.addColorStop(1,shade(col,0,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
function fragRays(x,y,num,rot,len,wd,col,a){
 const g=ctx.createRadialGradient(x,y,20,x,y,len);g.addColorStop(0,shade(col,0,fragClamp(a)));g.addColorStop(1,shade(col,0,0));ctx.fillStyle=g;
 for(let i=0;i<num;i++){const q=rot+i*6.2832/num,w=wd*(i%2?0.5:1);ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,len,q-w,q+w);ctx.closePath();ctx.fill()}}
function fragSeal(x,y,r,rot,col,n){ // sello de invocación en perspectiva: suma anillos y puntas al subir de rareza
 ctx.save();ctx.translate(x,y);ctx.scale(1,0.36);ctx.strokeStyle=col;ctx.lineWidth=3;
 for(let k=0;k<=Math.min(2,n);k++){ctx.beginPath();ctx.arc(0,0,r*(1-k*0.17),0,7);ctx.stroke()}
 const s=5+n;ctx.rotate(rot);ctx.beginPath();for(let i=0;i<=s;i++){const q=i*2*6.2832/s;ctx.lineTo(Math.cos(q)*r,Math.sin(q)*r)}ctx.stroke();
 for(let i=0;i<24;i++){ctx.rotate(6.2832/24);ctx.fillStyle=col;ctx.fillRect(r*1.07,-2,i%3?8:18,4)}ctx.restore()}
function fragStar(x,y,r,col){ctx.beginPath();for(let i=0;i<10;i++){const q=-Math.PI/2+i*Math.PI/5,d=i%2?r*0.45:r;ctx.lineTo(x+Math.cos(q)*d,y+Math.sin(q)*d)}ctx.closePath();ctx.fillStyle=col;ctx.fill();ctx.strokeStyle='#1a0c36';ctx.lineWidth=2;ctx.stroke()}
function fragFace(o,cw,ch,tt){ // frente de la carta
 const hc=CHARS[o.hero],PP=PORTRAITS[o.hero];ctx.save();ctx.beginPath();ctx.roundRect(-cw/2,-ch/2,cw,ch,16);ctx.clip();
 const cg=ctx.createLinearGradient(0,-ch/2,0,ch/2);cg.addColorStop(0,shade(hc.color,-0.5,1));cg.addColorStop(1,shade(hc.color,-0.85,1));ctx.fillStyle=cg;ctx.fillRect(-cw/2,-ch/2,cw,ch);
 if(PP&&PP.ok)rsCover(PP,PP.big,-cw/2,-ch/2,cw,ch,0.2);else if(o.hero==='steve')steveSphere(0,-30,62,tt,false);else rsMiniOrb(0,-30,64,hc.color,charHp(o.hero));
 const sg=ctx.createLinearGradient(0,ch/2-80,0,ch/2);sg.addColorStop(0,'rgba(6,3,18,0)');sg.addColorStop(1,'rgba(6,3,18,.96)');ctx.fillStyle=sg;ctx.fillRect(-cw/2,ch/2-80,cw,80);
 const nm=hc.name.toUpperCase();let f=25;ctx.textAlign='center';ctx.textBaseline='middle';do{ctx.font='italic 800 '+f--+'px system-ui'}while(f>11&&ctx.measureText(nm).width>cw-20);
 ctx.fillStyle='#fff';ctx.fillText(nm,0,ch/2-26);
 const sh=((tt*0.45)%1.8)*cw*2-cw*1.5; // brillo holográfico que barre la carta
 ctx.globalCompositeOperation='lighter';const hg=ctx.createLinearGradient(sh,-ch/2,sh+80,-ch/2+50);hg.addColorStop(0,'rgba(255,255,255,0)');hg.addColorStop(0.5,'rgba(255,255,255,'+(0.08+o.n*0.07)+')');hg.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=hg;ctx.fillRect(-cw/2,-ch/2,cw,ch);
 ctx.restore()}

function drawFragOp(){
 const o=fragOp;if(!o)return;
 const now=performance.now(),T=o.T,tt=(now-o.t0)/1000,dt=Math.min(0.05,Math.max(0,(now-(o.last||now))/1000));o.last=now;
 if(!o.done&&tt>=T.done){o.done=true;o.doneAt=now}
 const once=(k,t,f)=>{if(!o.ev[k]&&tt>=t){o.ev[k]=1;f()}};
 const X=W/2,Y=H*0.52,CY=250,open=tt>=T.open;
 let lv=0;for(let i=1;i<=o.n;i++)if(tt>=1.8+i*0.6-0.35)lv=i; // rareza que "muestra" el sello
 const col=open?o.rar.col:FRAG_RAR[lv].col;
 // eventos
 once('in',0,()=>fragSnd(60,220,1.8,0.07,'sawtooth'));
 for(let i=0;i<FRAG.cost;i++)once('g'+i,0.55+i*0.055,()=>{fragSnd(420+i*45,480+i*45,0.07,0.04,'triangle');fragSpray(o,X,Y,4,'#d9c2ff',60,220,0)});
 for(let i=1;i<=o.n;i++)once('up'+i,1.8+i*0.6-0.35,()=>{o.shake=8+i*5;o.flash=0.25+i*0.1;o.waves.push({t:0,col:FRAG_RAR[i].col});fragSpray(o,X,Y,22+i*12,FRAG_RAR[i].col,140,520,120);fragSnd(110,40,0.45,0.16,'sine');fragSnd(300*i+200,600*i+400,0.3,0.07,'square')});
 once('hush',T.open-0.4,()=>fragSnd(900,1900,0.38,0.05,'sine'));
 once('open',T.open,()=>{o.shake=26;o.flash=1;for(let k=0;k<3;k++)o.waves.push({t:-k*0.12,col:o.rar.col});fragSpray(o,X,Y,90,o.rar.col,120,760,260);fragSnd(120,30,0.8,0.2,'sine');try{sfxHiss('lowpass',5000,200,0.8,0.18,0.8)}catch(e){}});
 once('flip',T.reveal+0.25,()=>fragSnd(500,1400,0.3,0.05,'triangle'));
 once('color',T.color,()=>{o.flash=0.7;o.shake=10+o.n*4;fragSpray(o,X,CY,40+o.n*25,o.rar.col,200,620,200);if(o.n>=2)fragSpray(o,X,CY,o.n*45,o.rar.col,100,520,420,true);
  [523,659,784,1047,1319,1568].slice(0,3+o.n).forEach((f,i)=>fragSnd(f,f,0.6,0.055,'triangle',i*0.08));fragSnd(262,262,1.1,0.06,'sine')});
 for(let i=0;i<o.n+2;i++)once('s'+i,T.color+0.3+i*0.14,()=>{o.shake=Math.max(o.shake,5);fragSnd(880+i*190,900+i*190,0.16,0.06,'sine')});
 o.shake*=Math.pow(0.002,dt);o.flash=Math.max(0,o.flash-dt*2.2);

 ctx.save();
 const charge=open?0:fragClamp((tt-0.5)/(T.open-0.5)),hush=!open&&tt>T.open-0.4,k=fragCalm?0:o.shake+(hush?0:charge*charge*5);
 ctx.translate((Math.random()-0.5)*k,(Math.random()-0.5)*k);
 const fa=fragClamp(tt/0.35);ctx.globalAlpha=fa;
 const bg=ctx.createRadialGradient(X,Y,0,X,Y,W*0.75);bg.addColorStop(0,open?shade(o.rar.col,-0.75,1):'#1c0d3a');bg.addColorStop(1,'#03030a');ctx.fillStyle=bg;ctx.fillRect(-40,-40,W+80,H+80);
 // estrellas que se aceleran hacia afuera con la carga (hiperespacio)
 const warp=hush?0:open?0.04:charge*charge;
 ctx.strokeStyle='#cfc4ee';ctx.lineCap='round';
 for(const s of o.stars){const dx=s.x-X,dy=s.y-Y,m=1+warp*1.6*s.z*dt*3;s.x=X+dx*m;s.y=Y+dy*m+(open?s.z*6*dt:0);
  if(s.x<0||s.x>W||s.y<0||s.y>H){s.x=X+(Math.random()-0.5)*W*0.6;s.y=Y+(Math.random()-0.5)*H*0.6}
  ctx.globalAlpha=fa*(0.3+0.3*s.z);ctx.lineWidth=s.z;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x+dx*warp*0.12*s.z+0.1,s.y+dy*warp*0.12*s.z);ctx.stroke()}
 ctx.globalAlpha=fa;ctx.globalCompositeOperation='lighter';
 if(open){const big=tt>=T.color?1:0.6;fragRays(X,CY,12+o.n*4,tt*0.25,620,0.07,o.rar.col,0.28*big);if(o.n>=2)fragRays(X,CY,9,-tt*0.4,480,0.04,'#ffffff',0.12*big);fragGlow(X,CY,280,o.rar.col,0.5*big);
  const b=fragClamp(1-(tt-T.open)/1.1);if(b>0){const bw=40+b*150,lg=ctx.createLinearGradient(X-bw,0,X+bw,0);lg.addColorStop(0,shade(o.rar.col,0,0));lg.addColorStop(0.5,'rgba(255,255,255,'+b+')');lg.addColorStop(1,shade(o.rar.col,0,0));ctx.fillStyle=lg;ctx.fillRect(X-bw,-40,bw*2,Y+60)}}
 else{fragRays(X,Y,6+lv*4,tt*(0.3+lv*0.3),200+charge*300,0.05,col,charge*0.5);fragGlow(X,Y,120+charge*150,col,0.2+charge*0.45)}
 const sealA=tt<T.reveal?fragClamp(tt/0.6):0.35;ctx.globalAlpha=fa*sealA;
 fragSeal(X,open?CY+190:Y+70,(open?190:120+lv*22)*fragBack(fragClamp(tt/0.7)),tt*(0.5+charge*2.5),col,open?o.n:lv);
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 // cofre: tiembla y se infla; en el silencio se comprime
 const out=tt<T.reveal?1:fragClamp(1-(tt-T.reveal)/0.25);
 if(out>0){const sq=hush?1-0.18*fragClamp((tt-T.open+0.4)/0.4):1+charge*0.14,wob=open||hush||fragCalm?0:Math.sin(tt*34)*charge*charge*0.09;
  ctx.save();ctx.globalAlpha=fa*out;ctx.translate(X,Y+20);ctx.rotate(wob);const sc=sq*fragBack(fragClamp((tt-0.1)/0.55))*(open?1+(tt-T.open)*1.8:1);ctx.scale(sc,sc);
  drawChestIcon(0,0,220,col,open?fragOut((tt-T.open)/0.2):hush?0:Math.max(0,Math.sin(tt*11))*charge*0.12,tt);ctx.restore()}
 // las 20 gemas que pagaste vuelan en espiral hacia la cerradura
 if(!open)for(let i=0;i<FRAG.cost;i++){const q=(tt-0.15-i*0.055)/0.4;if(q<=0||q>=1)continue;
  for(let j=3;j>=0;j--){const u=fragClamp(q-j*0.05),a=i*6.2832/FRAG.cost*3+u*3.5,d=(1-u*u)*Math.max(W,H)*0.55;drawFragGem(X+Math.cos(a)*d,Y+Math.sin(a)*d*0.7,11-j*2,(1-j*0.25)*fragClamp(q*4))}}
 if(hush){const q=fragClamp((tt-T.open+0.4)/0.4);ctx.fillStyle='rgba(0,0,0,'+q*0.6+')';ctx.fillRect(-40,-40,W+80,H+80);
  ctx.globalCompositeOperation='lighter';fragGlow(X,Y,14+q*40,'#ffffff',q);ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.arc(X,Y,(1-q)*300+10,0,7);ctx.stroke();ctx.globalCompositeOperation='source-over'}
 // ondas y partículas
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(let i=o.waves.length-1;i>=0;i--){const w=o.waves[i];w.t+=dt;const q=w.t/0.7;if(q>=1){o.waves.splice(i,1);continue}if(q>0){ctx.strokeStyle=shade(w.col,0,1-q);ctx.lineWidth=18*(1-q)+1;ctx.beginPath();ctx.arc(X,Y,fragOut(q)*W*0.6,0,7);ctx.stroke()}}
 ctx.restore();

 // ---- premio: carta de espaldas que gira y se destapa ----
 if(tt>=T.reveal){
  const cw=196,ch=250,R=o.rar,e=fragBack(fragClamp((tt-T.reveal)/0.4)),spin=fragClamp((tt-T.reveal-0.25)/(T.color-T.reveal-0.25)),ang=(1-Math.pow(1-spin,2))*Math.PI*5,front=spin>0.85||Math.cos(ang)<0;
  const sx=spin>=1?1:Math.max(0.04,Math.abs(Math.cos(ang))),punch=tt>=T.color?1+0.18*Math.max(0,1-(tt-T.color)/0.25):1;
  ctx.save();ctx.translate(X,CY+(tt>=T.color?Math.sin(tt*2)*4:0));ctx.scale(e*sx*punch,e*punch);
  ctx.save();ctx.beginPath();ctx.roundRect(-cw/2,-ch/2,cw,ch,16);ctx.shadowColor=R.col;ctx.shadowBlur=45;ctx.fillStyle='#0b0620';ctx.fill();ctx.restore();
  if(front)fragFace(o,cw,ch,tt);else{drawFragGem(0,0,52);fragSeal(0,0,80,tt*3,R.col,o.n)}
  if(tt>=T.color){const w=fragClamp(1-(tt-T.color)/0.4);if(w>0){ctx.fillStyle='rgba(255,255,255,'+w+')';ctx.beginPath();ctx.roundRect(-cw/2,-ch/2,cw,ch,16);ctx.fill()}}
  ctx.beginPath();ctx.roundRect(-cw/2,-ch/2,cw,ch,16);ctx.strokeStyle=R.col;ctx.lineWidth=4;ctx.stroke();ctx.restore();
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  for(let i=0;i<o.n+2;i++){const q=(tt-T.color-0.3-i*0.14)/0.2;if(q<=0)continue;fragStar(X+(i-(o.n+1)/2)*36,101,15*(q<1?2.6-1.6*q:1),R.col)} // estrellas que caen a golpes
  if(tt>=T.color){
   const a=fragClamp((tt-T.color)/0.2),z=1+(1-fragOut((tt-T.color)/0.3))*1.5;
   ctx.save();ctx.globalAlpha=a;ctx.font='bold 17px system-ui';ctx.fillStyle=R.col;ctx.fillText(R.name.toUpperCase(),X,70);
   ctx.save();ctx.translate(X,406);ctx.scale(z,z);ctx.font='italic 900 30px system-ui';ctx.lineWidth=7;ctx.strokeStyle='#12062b';
   const msg=o.title?o.title:o.dup?'PERSONAJE REPETIDO':'¡NUEVO PERSONAJE!';ctx.strokeText(msg,0,0);ctx.fillStyle=o.dup?'#cfc4ee':'#ffd54a';ctx.fillText(msg,0,0);ctx.restore();
   ctx.font='bold 14px system-ui';ctx.fillStyle='#fff3c4';ctx.fillText(o.sub?o.sub:o.dup?'+'+o.refund+' fragmentos de vuelta':'Ya podés elegirlo en la selección de personaje',X,436);
   ctx.font='12px system-ui';ctx.fillStyle='#b4a6d8';ctx.fillText('Probabilidad: '+(o.p*100).toFixed(1).replace('.',',')+'%'+(o.dev?'  ·  modo pruebas: no se guarda':''),X,456);
   ctx.font='bold 14px system-ui';ctx.fillStyle='#d9c2ff';ctx.fillText(fragBank+' fragmentos',X+10,480);drawFragGem(X-52,479,7);
   if(o.dup)for(let i=0;i<o.refund;i++){const q=(tt-T.color-0.2-i*0.06)/0.6;if(q>0&&q<1)drawFragGem(X+Math.sin(i*2.4)*140*(1-q)-52*q,CY+(479-CY)*q*q,9)} // devolución
   ctx.restore()}}
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(let i=o.parts.length-1;i>=0;i--){const p=o.parts[i];p.life+=dt;if(p.life>p.max||p.y>H+40){o.parts.splice(i,1);continue}
  p.vx*=Math.pow(p.conf?0.3:0.25,dt);p.vy=p.vy*Math.pow(p.conf?0.3:0.5,dt)+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;ctx.globalAlpha=fragClamp((1-p.life/p.max)*1.6);
  if(p.conf){ctx.fillStyle=p.col;ctx.fillRect(p.x,p.y,p.r*2.4*Math.abs(Math.cos(p.ph+p.life*9))+1,p.r*1.4)}
  else{ctx.strokeStyle=p.col;ctx.lineWidth=p.r;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*0.05,p.y-p.vy*0.05);ctx.stroke()}}
 ctx.restore();
 if(o.flash>0){ctx.fillStyle='rgba(255,250,235,'+fragClamp(o.flash)*(fragCalm?0.2:1)+')';ctx.fillRect(-40,-40,W+80,H+80)}
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
 if(!open){ctx.globalAlpha=fa;ctx.font='bold 18px system-ui';ctx.fillStyle=col;ctx.fillText('COFRE DE FRAGMENTOS',X,44)}
 if(o.done){ctx.globalAlpha=fragClamp((now-o.doneAt)/250);const can=fragCan();
  fragBtn(FRAG_AGAIN,'OTRA VEZ · '+FRAG.cost+' ◆','#a24dff',can);fragBtn(FRAG_BACK,'VOLVER','#3a4056',true);
  if(!can){ctx.fillStyle='#ff8a8a';ctx.font='11px system-ui';ctx.fillText('Te faltan '+(FRAG.cost-fragBank)+' fragmentos',FRAG_AGAIN.x+FRAG_AGAIN.w/2,FRAG_AGAIN.y-8)}}
 else{ctx.globalAlpha=0.5*fa;ctx.fillStyle='#cfc4ee';ctx.font='12px system-ui';ctx.fillText('Clic o Enter para saltar',X,H-24)}
 ctx.restore();ctx.restore()}

// ---------- BLOQUEO DE PERSONAJES EN LA SELECCIÓN ----------
// Se puede navegar y mirar la ficha de un héroe bloqueado, pero ELEGIR MAPA / Enter no avanzan hasta conseguirlo en el cofre.
// Otros sitios donde se cambia de héroe: js/02 (tecla N durante la partida) usan heroOwned / heroNext de este archivo.
let heroLockAt=-9; // ms del último intento de jugar con un héroe bloqueado (muestra el cartel)
const _fragGoNext=goNext;
goNext=function(){
 if(!heroOwned(selected)){heroLockAt=performance.now();fragSnd(150,90,0.16,0.1,'square');return}
 return _fragGoNext.apply(this,arguments)};
const _fragDrawSelect=drawSelect;
drawSelect=function(){_fragDrawSelect.apply(this,arguments);try{fragSelectLocks()}catch(e){}};
function fragSelectLocks(){
 const k=selected,now=performance.now();
 // cartas del roster: candado + rareza (misma animación de cambio de página que el roster)
 const pgA=ap(pgT/0.25),pgOff=(1-easeOut(pgA))*34*pgDir;
 ctx.save();ctx.globalAlpha=pgA;ctx.translate(pgOff,0);
 for(let sl=0;sl<PAGE;sl++){
  const i=rosterPage*PAGE+sl;if(i>=KEYS.length)continue;
  const id=KEYS[i];if(heroOwned(id))continue;
  const b=TAB(sl),by=id===k?b.y-6:b.y,R=fragRarOf(id);
  ctx.fillStyle='rgba(6,4,16,.66)';ctx.fillRect(b.x,by,b.w,b.h);
  rsLock(b.x+b.w/2,by+b.h/2-22,30,'#d8d4ea');
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 10px system-ui';ctx.fillStyle=R.col;ctx.fillText(R.name.toUpperCase(),b.x+b.w/2,by+b.h/2+10);
  ctx.fillRect(b.x,by+b.h-3,b.w,3)}
 ctx.restore();
 if(!heroOwned(k)){
  const AX=100,AY=14,AW=384,AH=396,SK=34,R=fragRarOf(k),pr=fragPool().find(o=>o.id===k),cx=AX+AW/2,cy=AY+AH/2-30;
  ctx.save();rsSlant(AX,AY,AW,AH,SK);ctx.clip();
  ctx.fillStyle='rgba(4,2,14,.6)';ctx.fillRect(AX,AY,AW,AH);
  rsLock(cx,cy,92,'#e4e0f5');
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='italic 900 26px system-ui';ctx.fillStyle='#fff';ctx.fillText('BLOQUEADO',cx,cy+78);
  ctx.font='bold 15px system-ui';ctx.fillStyle=R.col;ctx.fillText('★ '+R.name.toUpperCase()+(pr?'  ·  '+(pr.p*100).toFixed(1).replace('.',',')+'% si sale héroe':''),cx,cy+108);
  ctx.font='12px system-ui';ctx.fillStyle='#cfc4ee';ctx.fillText('Conseguilo en el Cofre de fragmentos (Tienda › Casino)',cx,cy+132);
  ctx.restore();
  ctx.fillStyle='#070313';ctx.beginPath();ctx.roundRect(BTN_GO.x-4,BTN_GO.y-3,BTN_GO.w+8,BTN_GO.h+6,14);ctx.fill();
  pill(BTN_GO,'BLOQUEADO','#9a96b5',false,16)}
 const dt=(now-heroLockAt)/1000; // cartel al intentar jugar con un héroe bloqueado
 if(dt<2.4){
  const a=Math.min(1,dt/0.15)*Math.min(1,(2.4-dt)/0.4),sh=dt<0.4?Math.sin(dt*70)*(1-dt/0.4)*7:0;
  ctx.save();ctx.globalAlpha=a;ctx.translate(sh,0);
  ctx.beginPath();ctx.roundRect(W/2-280,262,560,48,24);ctx.fillStyle='rgba(30,8,16,.92)';ctx.fill();ctx.strokeStyle='rgba(255,110,110,.9)';ctx.lineWidth=2;ctx.stroke();
  rsLock(W/2-246,286,22,'#ff9a9a');
  ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 15px system-ui';ctx.fillText('Personaje bloqueado: conseguilo en el Cofre de fragmentos',W/2-222,286);
  ctx.restore()}}
