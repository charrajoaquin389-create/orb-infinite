// ============================================================
// FRAGMENTOS + COFRE DE FRAGMENTOS (js/31)
// - 1 de cada 10 enemigos suelta 1 fragmento (solo Supervivencia y Defensa, igual que los logros).
// - En la tienda (pestaña Casino) hay un cofre especial que cuesta 20 fragmentos y da UN PERSONAJE al azar.
// - Animación estilo "deseo" de Genshin: estrella fugaz -> impacto -> cofre con rayos -> se abre -> personaje.
// - PERSONAJES BLOQUEADOS: solo los de FRAG_STARTERS vienen desbloqueados; el resto se consigue en el cofre.
//   Se ven en la selección con candado (se pueden mirar, pero no jugar). La zona de pruebas y el modo dev los tienen todos.
// - PROBABILIDADES: cada héroe tiene un puntaje 1-5 en Daño, Ulti, Mecánicas y Supervivencia (tabla FRAG_SC). El poder total
//   (media ponderada con FRAG_WT) decide su rareza (FRAG_CUT) y la rareza decide su probabilidad (FRAG_RAR.w, repartida a partes
//   iguales entre los héroes de esa rareza): cuanto más fuerte, más raro. Repetido = devuelve parte de los fragmentos (DUP_REFUND).
//   En la consola: fragOdds() muestra la tabla y fragSim(100000) simula tiradas.
// Todos los números ajustables están en FRAG y en la tabla de personajes de abajo.
// ============================================================
const FRAG={
 p:0.10,        // probabilidad de que un enemigo suelte 1 fragmento
 cost:20,       // fragmentos que cuesta abrir el cofre
 key:'orb_arena_fragmentos', // localStorage
 col:'#b46bff', // color del cofre y de las gemas
 hudY:96,       // altura del aviso "+1 fragmento" durante la partida
 T:{meteor0:0.45,hit:1.95,rise:2.0,open:3.05,reveal:3.45,done:4.5} // línea de tiempo de la animación (s)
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
 bateador:[2,3,2,4],    // golpes lentos (~18 dps), 140 HP y el más rápido; Home Run empuja mucho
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
function fragPool(){ // [{id,rar,power,p}] héroes que salen del cofre y su probabilidad por tirada (0-1)
 const ids=KEYS.filter(id=>!FRAG_STARTERS.includes(id)),cnt=FRAG_RAR.map(()=>0);ids.forEach(id=>cnt[fragRarIdx(id)]++);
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
function fragStart(){
 if(fragOp)return;
 if(!fragCan()){try{if(typeof sfxOk==='function'?sfxOk('shopno',150):true)fragSnd(150,90,0.16,0.1,'square')}catch(e){}return}
 const dev=fragDev(),pick=fragRoll(),dup=heroHas(pick.id),refund=dup?Math.round(FRAG.cost*DUP_REFUND):0;
 if(!dev){fragBank-=FRAG.cost;if(dup)fragBank+=refund;else{heroBank.push(pick.id);heroSave()}fragSave()} // se cobra y se entrega al empezar: si cerrás a mitad no perdés nada
 const stars=[];for(let i=0;i<110;i++)stars.push({x:Math.random()*W,y:Math.random()*H,r:0.5+Math.random()*1.6,ph:1+Math.random()*3});
 fragOp={t0:performance.now(),done:false,doneAt:0,hero:pick.id,rar:pick.rar,p:pick.p,dup,refund,dev,parts:[],stars,last:0,s1:false,s2:false,s3:false,s4:false,burst:false};
}
function fragAgain(){if(!fragCan()){fragSnd(150,90,0.16,0.1,'square');return}fragOp=null;fragStart()}
function fragSkip(){ // 1er salto: va directo a la apertura · 2º salto: directo al premio
 const o=fragOp;if(!o||o.done)return;const tt=(performance.now()-o.t0)/1000,T=FRAG.T;
 if(tt<T.open-0.05){o.s1=o.s2=true;o.t0=performance.now()-(T.open-0.05)*1000}
 else if(tt<T.done)o.t0=performance.now()-T.done*1000}
function fragKey(e){
 const o=fragOp;if(e.repeat){e.preventDefault();return}
 if(e.code==='Escape'||e.code==='Backspace'||e.code==='KeyB'){e.preventDefault();if(o.done)fragOp=null;else fragSkip();return}
 if(e.code==='Enter'||e.code==='Space'){e.preventDefault();if(o.done)fragAgain();else fragSkip()}}
function fragClick(){
 const o=fragOp;if(!o.done){fragSkip();return}
 if(inR(FRAG_AGAIN))fragAgain();else if(inR(FRAG_BACK))fragOp=null}

function fragBurst(o){ // monedas y chispas al abrirse la tapa
 const cx=W/2,cy=H*0.5;
 for(let i=0;i<30;i++){const a=-Math.PI/2+(Math.random()-0.5)*1.5,v=260+Math.random()*420;o.parts.push({k:'c',x:cx+(Math.random()-0.5)*60,y:cy-10,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:7+Math.random()*6,ph:Math.random()*6.28,sp:4+Math.random()*5,life:0,max:9})}
 for(let i=0;i<46;i++){const a=Math.random()*6.2832,v=60+Math.random()*320;o.parts.push({k:'s',x:cx,y:cy-10,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,r:2+Math.random()*3.5,ph:0,sp:0,life:0,max:0.9+Math.random()*0.9})}}
function fragBtn(R,label,col,on){
 const hov=on&&inR(R);ctx.save();ctx.globalAlpha*=on?1:0.4;
 ctx.beginPath();ctx.roundRect(R.x,R.y,R.w,R.h,12);ctx.fillStyle=col;ctx.globalAlpha*=hov?1:0.86;ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,'+(hov?0.9:0.35)+')';ctx.lineWidth=hov?2:1.2;ctx.stroke();
 ctx.globalAlpha=1;ctx.restore();
 ctx.save();ctx.globalAlpha*=on?1:0.5;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 16px system-ui';ctx.fillText(label,R.x+R.w/2,R.y+R.h/2+1);ctx.restore()}

function drawFragOp(){
 const o=fragOp;if(!o)return;
 const now=performance.now(),T=FRAG.T,tt=(now-o.t0)/1000;
 const dt=Math.min(0.05,Math.max(0,(now-(o.last||now))/1000));o.last=now;
 if(!o.done&&tt>=T.done){o.done=true;o.doneAt=now}
 // sonidos: una vez cada uno
 if(!o.s1&&tt>=T.meteor0){o.s1=true;fragSnd(1300,160,1.4,0.045,'triangle')}
 if(!o.s2&&tt>=T.hit){o.s2=true;fragSnd(150,40,0.55,0.14,'sine');fragSnd(1000,260,0.3,0.05,'sawtooth')}
 if(!o.s3&&tt>=T.open){o.s3=true;[523,659,784,1046].forEach((f,i)=>fragSnd(f,f,0.3,0.05,'sine',i*0.09))}
 if(!o.burst&&tt>=T.open){o.burst=true;fragBurst(o)}
 if(!o.s4&&tt>=T.reveal+0.15){o.s4=true;const up=FRAG_RAR.indexOf(o.rar);[659,784,988,1319].slice(0,2+up).forEach((f,i)=>fragSnd(f,f,0.35,0.05,'sine',i*0.08))} // más notas cuanto más rara
 // partículas
 for(let i=o.parts.length-1;i>=0;i--){const p=o.parts[i];p.life+=dt;if(p.k==='c')p.vy+=950*dt;else{p.vy+=120*dt;p.vx*=0.985}p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.y>H+40||(p.k==='s'&&p.life>p.max))o.parts.splice(i,1)}

 const C={x:W/2,y:H*0.52},fa=Math.min(1,tt/0.4);
 ctx.save();
 let sx=0,sy=0;if(tt>T.hit&&tt<T.hit+0.45){const k=1-(tt-T.hit)/0.45;sx=(Math.random()-0.5)*14*k;sy=(Math.random()-0.5)*14*k}
 ctx.translate(sx,sy);
 // fondo de cielo nocturno
 ctx.globalAlpha=fa;
 const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#04050e');bg.addColorStop(1,'#1a0c36');ctx.fillStyle=bg;ctx.fillRect(-20,-20,W+40,H+40);
 ctx.globalAlpha=1;
 // estrellas
 for(let i=0;i<o.stars.length;i++){const s=o.stars[i];ctx.globalAlpha=fa*(0.25+0.75*Math.abs(Math.sin(tt*s.ph+i)));ctx.fillStyle='#fff';ctx.fillRect(s.x,s.y,s.r,s.r)}
 ctx.globalAlpha=1;
 // título
 ctx.save();ctx.globalAlpha=fa*(tt<T.reveal?1:0.7);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#d9c2ff';ctx.font='bold 18px system-ui';ctx.fillText('COFRE DE FRAGMENTOS',W/2,44);
 drawFragGem(W/2-148,44,8);drawFragGem(W/2+148,44,8);ctx.restore();

 ctx.save();ctx.globalCompositeOperation='lighter';
 // estrella fugaz
 if(tt>=T.meteor0&&tt<T.hit){
  const u=(tt-T.meteor0)/(T.hit-T.meteor0),w=u*u,S={x:W+70,y:-70},E=C;
  const pt=q=>({x:S.x+(E.x-S.x)*q,y:S.y+(E.y-S.y)*q}),h=pt(w),tl=pt(Math.max(0,w-0.4));
  const lg=ctx.createLinearGradient(h.x,h.y,tl.x,tl.y);lg.addColorStop(0,'rgba(255,236,170,.95)');lg.addColorStop(0.4,'rgba(255,190,80,.45)');lg.addColorStop(1,'rgba(255,150,40,0)');
  ctx.strokeStyle=lg;ctx.lineCap='round';ctx.lineWidth=3+w*11;ctx.beginPath();ctx.moveTo(h.x,h.y);ctx.lineTo(tl.x,tl.y);ctx.stroke();
  for(let k=0;k<26;k++){const q=Math.max(0,w-k*0.016),p=pt(q),f=1-k/26;ctx.fillStyle='rgba(255,214,102,'+(f*0.5)+')';ctx.beginPath();ctx.arc(p.x+(Math.random()-0.5)*6*f,p.y+(Math.random()-0.5)*6*f,(2+w*14)*f,0,7);ctx.fill()}
  const hr=26+w*46,hg=ctx.createRadialGradient(h.x,h.y,0,h.x,h.y,hr);hg.addColorStop(0,'rgba(255,255,255,1)');hg.addColorStop(0.3,'rgba(255,226,140,.9)');hg.addColorStop(1,'rgba(255,170,60,0)');
  ctx.fillStyle=hg;ctx.beginPath();ctx.arc(h.x,h.y,hr,0,7);ctx.fill()}
 // rayos de luz detrás del cofre
 if(tt>=T.hit){
  const vis=Math.min(1,(tt-T.hit)/0.5)*(tt<T.reveal?1:0.55),R=560,base=tt*0.35;
  const rg=ctx.createRadialGradient(C.x,C.y,10,C.x,C.y,R);rg.addColorStop(0,'rgba(255,230,140,'+(0.6*vis)+')');rg.addColorStop(1,'rgba(255,200,90,0)');ctx.fillStyle=rg;
  for(let i=0;i<14;i++){const a=base+i*Math.PI*2/14,wd=0.05+0.02*Math.sin(tt*2+i);ctx.beginPath();ctx.moveTo(C.x,C.y);ctx.lineTo(C.x+Math.cos(a-wd)*R,C.y+Math.sin(a-wd)*R);ctx.lineTo(C.x+Math.cos(a+wd)*R,C.y+Math.sin(a+wd)*R);ctx.closePath();ctx.fill()}
  const hg2=ctx.createRadialGradient(C.x,C.y,0,C.x,C.y,230);hg2.addColorStop(0,'rgba(255,240,190,'+(0.55*vis)+')');hg2.addColorStop(1,'rgba(255,200,90,0)');ctx.fillStyle=hg2;ctx.beginPath();ctx.arc(C.x,C.y,230,0,7);ctx.fill()}
 // columna de luz al abrirse
 if(tt>=T.open){
  const a=0.75*Math.max(0,1-(tt-T.open)/1.4),lc=ctx.createLinearGradient(C.x-70,0,C.x+70,0);lc.addColorStop(0,'rgba(255,240,180,0)');lc.addColorStop(0.5,'rgba(255,244,200,'+a+')');lc.addColorStop(1,'rgba(255,240,180,0)');
  ctx.fillStyle=lc;ctx.fillRect(C.x-70,0,140,C.y-20)}
 // ondas del impacto
 if(tt>=T.hit&&tt<T.hit+0.9){for(let k=0;k<2;k++){const q=(tt-T.hit-k*0.12)/0.8;if(q>0&&q<1){ctx.strokeStyle='rgba(255,230,150,'+(1-q)*0.8+')';ctx.lineWidth=6*(1-q)+1;ctx.beginPath();ctx.arc(C.x,C.y,q*520,0,7);ctx.stroke()}}}
 ctx.restore();

 // cofre
 if(tt>=T.rise){
  const k=Math.min(1,(tt-T.rise)/0.6),sc=fragBack(k),op=tt<T.open?0:fragOut((tt-T.open)/0.35),out=tt<T.reveal?1:Math.max(0,1-(tt-T.reveal)/0.5);
  if(out>0){ctx.save();ctx.globalAlpha=out;drawChestIcon(C.x,C.y+30+Math.sin(tt*2.4)*3-(tt>=T.reveal?(tt-T.reveal)*40:0),230*sc,FRAG.col,op,tt);ctx.restore()}}
 // monedas y chispas
 for(const p of o.parts){
  if(p.k==='c')drawFragGem(p.x,p.y,p.r*0.9,Math.max(0.35,Math.abs(Math.cos(p.ph+p.life*p.sp))));
  else{const a=Math.max(0,1-p.life/p.max);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.fillStyle='#ffe9a0';ctx.beginPath();ctx.moveTo(p.x,p.y-p.r*2);ctx.lineTo(p.x+p.r*0.7,p.y);ctx.lineTo(p.x,p.y+p.r*2);ctx.lineTo(p.x-p.r*0.7,p.y);ctx.closePath();ctx.fill();ctx.restore()}}
 // destello blanco del impacto
 if(tt>=T.hit&&tt<T.hit+0.6){const a=1-(tt-T.hit)/0.6;ctx.fillStyle='rgba(255,248,224,'+(a*a)+')';ctx.fillRect(-20,-20,W+40,H+40)}

 // ---- premio ----
 if(tt>=T.reveal){
  const k=Math.min(1,(tt-T.reveal)/0.5),e=fragBack(k),cy=H*0.36,R=o.rar,hc=CHARS[o.hero],cw=170,ch=216;
  ctx.save();ctx.globalAlpha=Math.min(1,k*1.5);
  // resplandor del color de la rareza
  ctx.save();ctx.globalCompositeOperation='lighter';const gg=ctx.createRadialGradient(W/2,cy,0,W/2,cy,210);gg.addColorStop(0,shade(R.col,0,.55));gg.addColorStop(1,shade(R.col,0,0));ctx.fillStyle=gg;ctx.beginPath();ctx.arc(W/2,cy,210,0,7);ctx.fill();ctx.restore();
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  ctx.font='bold 15px system-ui';ctx.fillStyle=R.col;ctx.fillText('★ '+R.name.toUpperCase()+' ★',W/2,cy-ch/2-18);
  // carta del personaje
  ctx.save();ctx.translate(W/2,cy);ctx.scale(e,e);
  ctx.save();ctx.beginPath();ctx.roundRect(-cw/2,-ch/2,cw,ch,14);ctx.shadowColor=R.col;ctx.shadowBlur=30;ctx.fillStyle='#0b0620';ctx.fill();ctx.restore();
  ctx.save();ctx.beginPath();ctx.roundRect(-cw/2,-ch/2,cw,ch,14);ctx.clip();
  const cg=ctx.createLinearGradient(0,-ch/2,0,ch/2);cg.addColorStop(0,shade(hc.color,-0.5,1));cg.addColorStop(1,shade(hc.color,-0.85,1));ctx.fillStyle=cg;ctx.fillRect(-cw/2,-ch/2,cw,ch);
  const PP=PORTRAITS[o.hero];
  if(PP&&PP.ok)rsCover(PP,PP.big,-cw/2,-ch/2,cw,ch,0.2);
  else if(o.hero==='steve')steveSphere(0,-26,54,tt,false);
  else rsMiniOrb(0,-26,56,hc.color,charHp(o.hero));
  const sg=ctx.createLinearGradient(0,ch/2-70,0,ch/2);sg.addColorStop(0,'rgba(6,3,18,0)');sg.addColorStop(0.55,'rgba(6,3,18,.8)');sg.addColorStop(1,'rgba(6,3,18,.95)');ctx.fillStyle=sg;ctx.fillRect(-cw/2,ch/2-70,cw,70);
  const nm=hc.name.toUpperCase();let nf=22;ctx.font='italic 800 '+nf+'px system-ui';while(nf>11&&ctx.measureText(nm).width>cw-20){nf--;ctx.font='italic 800 '+nf+'px system-ui'}
  ctx.fillStyle='#fff';ctx.fillText(nm,0,ch/2-24);
  ctx.restore();
  ctx.beginPath();ctx.roundRect(-cw/2,-ch/2,cw,ch,14);ctx.strokeStyle=R.col;ctx.lineWidth=3;ctx.stroke();
  ctx.restore();
  // nuevo / repetido
  ctx.lineWidth=6;ctx.strokeStyle='#1a0c36';ctx.font='bold 26px system-ui';
  const msg=o.dup?'PERSONAJE REPETIDO':'¡NUEVO PERSONAJE!';ctx.strokeText(msg,W/2,cy+ch/2+34);ctx.fillStyle=o.dup?'#cfc4ee':'#ffd54a';ctx.fillText(msg,W/2,cy+ch/2+34);
  ctx.font='bold 15px system-ui';ctx.fillStyle='#fff3c4';
  if(o.dup){drawFragGem(W/2-78,cy+ch/2+66,8);ctx.textAlign='left';ctx.fillText('+'+o.refund+' fragmentos de vuelta',W/2-62,cy+ch/2+67);ctx.textAlign='center'}
  else ctx.fillText('Ya podés elegirlo en la selección de personaje',W/2,cy+ch/2+66);
  ctx.font='12px system-ui';ctx.fillStyle='#9a8bbd';ctx.fillText('Probabilidad de este personaje: '+(o.p*100).toFixed(1).replace('.',',')+'%'+(o.dev?'  ·  modo pruebas: no se guarda':''),W/2,cy+ch/2+92);
  // saldo
  const by=H-128;ctx.font='bold 15px system-ui';ctx.textAlign='center';
  drawFragGem(W/2-52,by,8);ctx.fillStyle='#d9c2ff';ctx.textAlign='left';ctx.fillText(fragBank+' fragmentos',W/2-36,by+1);
  ctx.restore()}

 // ---- botones / pista ----
 if(o.done){
  const a=Math.min(1,(now-o.doneAt)/250);ctx.save();ctx.globalAlpha=a;
  const can=fragCan();
  fragBtn(FRAG_AGAIN,'OTRA VEZ · '+FRAG.cost+' ◆','#a24dff',can);
  fragBtn(FRAG_BACK,'VOLVER','#3a4056',true);
  if(!can){ctx.textAlign='center';ctx.fillStyle='#ff8a8a';ctx.font='11px system-ui';ctx.fillText('Te faltan '+(FRAG.cost-fragBank)+' fragmentos',FRAG_AGAIN.x+FRAG_AGAIN.w/2,FRAG_AGAIN.y-8)}
  ctx.restore()}
 else{ctx.save();ctx.globalAlpha=0.5*fa;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#cfc4ee';ctx.font='12px system-ui';ctx.fillText('Clic o Enter para saltar',W/2,H-24);ctx.restore()}
 ctx.restore()}

// ---------- BLOQUEO DE PERSONAJES EN LA SELECCIÓN ----------
// Se puede navegar y mirar la ficha de un héroe bloqueado, pero ELEGIR MAPA / Enter no avanzan hasta conseguirlo en el cofre.
// Otros sitios donde se cambia de héroe: js/02 (teclas 1-9 y N durante la partida) usan heroOwned / heroNext de este archivo.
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
  ctx.font='bold 15px system-ui';ctx.fillStyle=R.col;ctx.fillText('★ '+R.name.toUpperCase()+(pr?'  ·  '+(pr.p*100).toFixed(1).replace('.',',')+'% por cofre':''),cx,cy+108);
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
