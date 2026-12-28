// ---- GRÁFICOS: opciones separadas, preajustes, modo automático, límite y contador de FPS ----
// Sección propia dentro de Ajustes (el botón está en js/02). Se carga al final: envuelve loop, draw y los efectos de pantalla.
const GX_KEY='orbArena.graficos.v1';
const GX_RES={high:2,normal:1.5,low:1};
const GX_PART={many:{p:1.4,d:1.5,st:150},normal:{p:1,d:1,st:150},few:{p:0.5,d:0.5,st:70},min:{p:0.2,d:0.2,st:30}};
const GX_PRE={ // preajustes (el límite y el contador de FPS van aparte: no los cambian)
 calidad:{res:'high',part:'many',glow:1,scr:1},
 equilibrado:{res:'normal',part:'normal',glow:1,scr:1},
 rendimiento:{res:'low',part:'few',glow:0,scr:0}};
const GX_MODES=[['auto','AUTOMÁTICO','Mide los FPS mientras jugás y ajusta solo lo necesario.'],
 ['calidad','CALIDAD','Máxima nitidez y todos los efectos. Para una PC con buena placa.'],
 ['equilibrado','EQUILIBRADO','Se ve bien y corre fluido en la mayoría de los equipos.'],
 ['rendimiento','RENDIMIENTO','Recorta todo lo decorativo. Para celulares o equipos lentos.'],
 ['custom','PERSONALIZADO','Tu propia combinación: cambiá cualquier opción de abajo.']];
const GX_ROWS=[ // [clave, título, explicación, opciones [valor, texto]]
 ['res','RESOLUCIÓN','Nitidez de la imagen',[['high','ALTA'],['normal','NORMAL'],['low','BAJA']]],
 ['part','PARTÍCULAS','Chispas, gotas y marcas',[['many','MUCHAS'],['normal','NORMAL'],['few','POCAS'],['min','MÍNIMAS']]],
 ['glow','BRILLOS','Sombras, halos y extras',[[1,'SÍ'],[0,'NO']]],
 ['scr','EFECTOS DE PANTALLA','Temblor, destellos y bordes',[[1,'SÍ'],[0,'NO']]],
 ['fps','LÍMITE DE FPS','30 gasta menos batería',[[60,'60'],[30,'30']]],
 ['show','CONTADOR DE FPS','Abajo a la derecha',[[1,'SÍ'],[0,'NO']]]];
// escalera del modo automático: primero caen las partículas, después los brillos y recién al final la resolución
const GX_LADDER=[GX_PRE.calidad,GX_PRE.equilibrado,
 {res:'normal',part:'few',glow:1,scr:1},{res:'normal',part:'few',glow:0,scr:1},{res:'low',part:'few',glow:0,scr:1},{res:'low',part:'min',glow:0,scr:0}];

function gxLoad(){
 const def={mode:cfg.gfx==='high'?'calidad':cfg.gfx==='low'?'rendimiento':'equilibrado',fps:60,show:0,lv:1,res:'normal',part:'normal',glow:1,scr:1}; // la primera vez respeta lo que ya estaba elegido (Altos / Normal / Bajos)
 try{const r=JSON.parse(localStorage.getItem(GX_KEY));if(r&&typeof r==='object'){
  if(GX_MODES.some(m=>m[0]===r.mode))def.mode=r.mode;
  for(const[k,,,ops]of GX_ROWS)if(ops.some(o=>o[0]===r[k]))def[k]=r[k];
  if(GX_LADDER[r.lv])def.lv=r.lv}}catch(e){}
 return def}
const gx=gxLoad();
let gxOpen=false,gxDirty=false;
function gxSave(){try{localStorage.setItem(GX_KEY,JSON.stringify(gx))}catch(e){}}
function gxNow(){return gx.mode==='auto'?GX_LADDER[gx.lv]:gx.mode==='custom'?gx:GX_PRE[gx.mode]} // lo que se está usando ahora

applyGfx=function(){ // reemplaza al de js/02
 const v=gxNow(),p=GX_PART[v.part];
 Q={res:GX_RES[v.res],p:p.p,d:p.d,st:p.st,fx:v.glow,sh:v.glow,scr:v.scr};
 try{if(!Q.sh)Object.defineProperty(ctx,'shadowBlur',{configurable:true,get(){return 0},set(v){}});else delete ctx.shadowBlur}catch(e){}
 fitRes();
};

function gxSet(k,val){
 if(k==='mode'){if(val==='custom'&&gx.mode!=='custom')Object.assign(gx,gxNow());gx.mode=val}
 else if(k==='fps'||k==='show')gx[k]=val;
 else{if(gx.mode!=='custom'){Object.assign(gx,gxNow());gx.mode='custom'}gx[k]=val} // tocar una opción suelta pasa a Personalizado partiendo de lo que había
 gxAuto.low=gxAuto.good=0;gxSave();applyGfx();
}

// ---- Modo automático ----
const gxAuto={low:0,good:0,wait:20,up:-1e9,best:0};
function gxJudge(fps,now){ // se llama una vez por segundo
 if(gx.fps===60)gxAuto.best=Math.max(gxAuto.best,fps); // lo máximo que llegó a dar la pantalla (30 Hz, ahorro de batería, etc.)
 const playing=scene==='play'&&!paused&&!upOffer&&!over&&!lb.open&&!bigMap.on&&!setOpen&&!makiUltPlaying;
 if(gx.mode!=='auto'||!playing){gxAuto.low=gxAuto.good=0;return}
 const target=Math.min(gx.fps,Math.max(30,gxAuto.best));
 gxAuto.low=fps<target*0.85?gxAuto.low+1:0;
 gxAuto.good=fps>=target*0.95?gxAuto.good+1:0;
 if(gxAuto.low>=3&&gx.lv<GX_LADDER.length-1){ // 3 s seguidos lento: baja un escalón
  if(now-gxAuto.up<12000)gxAuto.wait=Math.min(160,gxAuto.wait*2); // acababa de subir y no aguantó: la próxima espera el doble
  gx.lv++;gxAuto.low=gxAuto.good=0;gxDirty=true;gxSave()}
 else if(gxAuto.good>=gxAuto.wait&&gx.lv>0){gx.lv--;gxAuto.up=now;gxAuto.low=gxAuto.good=0;gxDirty=true;gxSave()} // fluido un buen rato: prueba subir
}

// ---- Límite y contador de FPS ----
const gxMeter={t0:0,prev:0,n:0,fps:0,next:0};
const gxLoopBase=loop;
loop=function(now){
 if(gx.fps===30){const step=1000/30;
  if(now<gxMeter.next-2){requestAnimationFrame(loop);return} // todavía no toca dibujar
  gxMeter.next=now-gxMeter.next>100?now+step:gxMeter.next+step}
 if(gxDirty){gxDirty=false;applyGfx()} // los cambios del modo automático se aplican antes de dibujar, para que no parpadee
 gxLoopBase(now);
 const m=gxMeter;
 if(now-m.prev>250){m.t0=now;m.n=0}else m.n++; // si la pestaña estuvo oculta, se empieza de cero
 m.prev=now;
 if(now-m.t0>=1000){m.fps=m.n*1000/(now-m.t0);m.t0=now;m.n=0;gxJudge(m.fps,now)}
 if(gx.show&&m.fps){const s=Math.round(m.fps)+' FPS';ctx.save();ctx.font='bold 12px system-ui';ctx.textAlign='right';ctx.textBaseline='alphabetic';ctx.lineJoin='round';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.8)';
  ctx.fillStyle=m.fps>=gx.fps*0.9?'#7dff9c':m.fps>=gx.fps*0.65?'#ffd54a':'#ff6b6b';ctx.strokeText(s,W-8,H-6);ctx.fillText(s,W-8,H-6);ctx.restore()}
};

// ---- Efectos de pantalla y brillos ----
// Solo se apaga lo decorativo: avisos de ataques, oscuridad de «vista corta» y alerta de vida baja se ven siempre.
const gxDrawBase=draw;
draw=function(){
 if(Q.scr)return gxDrawBase();
 const s=[shake,negT,chroma,flashT,crackT,bfT];shake=negT=chroma=flashT=crackT=bfT=0;
 gxDrawBase();
 [shake,negT,chroma,flashT,crackT,bfT]=s; // se restauran: el juego no se entera
};
{const scr=f=>()=>{if(Q.scr)f()};
 drawRpScreen=scr(drawRpScreen);drawBbScreen=scr(drawBbScreen);drawChFormFx=scr(drawChFormFx);drawUnScreen=scr(drawUnScreen);
 const glow=unGlow;unGlow=(x,y,r,rgb,a)=>{if(Q.sh)glow(x,y,r,rgb,a)}}

// ---- Pantalla «Gráficos» dentro de Ajustes ----
const GX_BACK={x:W/2-100,y:506,w:200,h:40};
const gxModeBtn=i=>({x:W/2-274+i*111,y:104,w:104,h:36});
const gxOptBtn=(row,i,n)=>{const w=(322-(n-1)*6)/n;return{x:W/2-48+i*(w+6),y:176+row*47,w,h:34}};
function gxClick(){
 if(inR(GX_BACK)){gxOpen=false;return}
 for(let i=0;i<GX_MODES.length;i++)if(inR(gxModeBtn(i))){gxSet('mode',GX_MODES[i][0]);return}
 GX_ROWS.forEach(([k,,,ops],r)=>ops.forEach(([val],i)=>{if(inR(gxOptBtn(r,i,ops.length)))gxSet(k,val)}));
}
function gxChoice(b,label,on,dim){
 card(b.x,b.y,b.w,b.h,9,on?0.2:(inR(b)?0.11:0.05));
 if(on){ctx.strokeStyle=dim?'rgba(47,207,115,.6)':'#2fcf73';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(b.x,b.y,b.w,b.h,9);ctx.stroke()}
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=on?'#fff':'#9aa1b1';ctx.font='bold 12px system-ui';ctx.fillText(label,b.x+b.w/2,b.y+b.h/2+1,b.w-8);
}
function gxDraw(){
 ctx.fillStyle='rgba(4,6,12,.9)';ctx.fillRect(0,0,W,H);
 card(W/2-290,36,580,528,20,0.08);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 32px system-ui';ctx.fillText('GRÁFICOS',W/2,72);
 GX_MODES.forEach(([k,n],i)=>gxChoice(gxModeBtn(i),n,gx.mode===k));
 ctx.fillStyle='#9aa1b1';ctx.font='12px system-ui';ctx.fillText(GX_MODES.find(m=>m[0]===gx.mode)[2],W/2,158);
 const v=gxNow();
 GX_ROWS.forEach(([k,title,desc,ops],r)=>{
  const y=176+r*47,cur=k==='fps'||k==='show'?gx[k]:v[k];
  ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 13px system-ui';ctx.fillText(title,W/2-270,y+10);
  ctx.fillStyle='#8b94a8';ctx.font='11px system-ui';ctx.fillText(desc,W/2-270,y+26);
  ops.forEach(([val,label],i)=>gxChoice(gxOptBtn(r,i,ops.length),label,cur===val,gx.mode==='auto'&&k!=='fps'&&k!=='show'))});
 ctx.textAlign='center';ctx.fillStyle='#8b94a8';ctx.font='11px system-ui';
 ctx.fillText('Los avisos de ataques se ven en todos los modos.'+(gx.mode==='auto'?'  ·  Lo marcado es lo que está usando ahora.':''),W/2,478);
 pill(GX_BACK,'VOLVER','#ffffff',false,16);
 ctx.textBaseline='alphabetic';
}
applyGfx();
