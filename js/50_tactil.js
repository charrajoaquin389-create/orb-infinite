// ---- CONTROLES TÁCTILES estilo «mover + apuntar y soltar» ----
// Mover: joystick estático (la base no se mueve; solo responde si el toque empieza sobre él o cerca). Atacar: arrastrar apunta, soltar ataca; toque corto = al enemigo más cercano; mantener sin arrastrar = sin auto apuntado; la mira cruza por encima del personaje (como el mouse en PC); en la ulti, soltar justo en el centro = cancelar.
// Ulti: igual que atacar, desde su botón. Solo cambia el celular/tablet; en PC no se toca nada.
const BS={tap:0.28,key:'orbArena.bs.v1',
 hold:['lin','orion','prisma','silbador'], // estos atacan mientras mantenés (combo / succión / carga / flecha)
 punto:['silbador'],                      // al mantener, la mira sigue al dedo desde el primer momento (sin esperar el arrastre)
 min:14,                                  // distancia mínima de la mira al personaje: así en el centro no pierde la dirección
 cancel:0.1,                              // ulti: soltar a menos de esto del centro la cancela
 burst:{ramattra:0.7,jotaro:0.55},       // cadencia rápida: al soltar dispara una ráfaga de estos segundos
 wait:0.7,                               // máximo que espera un ataque que todavía está recargando
 tapMs:200,                              // menos que esto es toque corto (auto apunta); más es mantener
 grab:2};                                // zona para agarrar el stick de mover, en radios desde su centro
let bsRelease=(()=>{try{return localStorage.getItem(BS.key)!=='hold'}catch(e){return true}})(); // false = como antes (mientras apuntás)
const bs={fire:null,aim:null,drag:false,udrag:false,uam:0,ux:1,uy:0,lx:1,ly:0,ut:0,ubx:0,uby:0};
const bsHold=()=>!bsRelease||BS.hold.includes(charId);
function bsUltOn(){ // hay una ulti en curso: se controla directo (algunas piden clics o apuntar mientras duran)
 if(!player)return false;if(player.sw&&player.sw.state==='ult')return true;if(player.ext&&player.ext.u)return true;
 return['fi','jo','st','sk','ki','cb','or','mz','ra','wr','sv','rp','bb','su','sj','un','ext','ch','ul'].some(k=>{const p=player[k]&&player[k].ult&&player[k].ult.ph;return!!p&&p!=='idle'})}
// sin auto apuntado: hacia donde caminás o, quieto, hacia donde ya mirabas
function bsFree(){const mv=Math.hypot(tj.mx,tj.my);return mv>0.2?{ux:tj.mx/mv,uy:tj.my/mv,dist:240}:{ux:Math.cos(player.ang),uy:Math.sin(player.ang),dist:240}}
function bsNear(){let near=null,nd=720;for(const e of enemies){if(!e.health.alive||e.pz)continue;const d=Math.hypot(e.x-player.x,e.y-player.y);if(d<nd){nd=d;near=e}}
 if(near){const d=Math.max(nd,1);return{ux:(near.x-player.x)/d,uy:(near.y-player.y)/d,dist:Math.max(40,nd)}}
 return bsFree()}
const bsScreen=(wx,wy)=>[W/2+(wx-cam.x-W/2)*zoomV,H/2+(wy-cam.y-H/2)*zoomV];
function bsCursor(a){const[x,y]=bsScreen(player.x+a.ux*a.dist,player.y+a.uy*a.dist);mraw.x=x;mraw.y=y;syncMouse();tj.rx=x;tj.ry=y}
// mira continua: copia al dedo desde el centro (el personaje) hasta el alcance, sin zona muerta ni saltos
function bsAim(ux,uy,am){return{ux,uy,dist:Math.max(BS.min,340*Math.min(1,am))}}
function bsPunto(){const R=stickR(false),x=(tj.akx-tj.abx)/R,y=(tj.aky-tj.aby)/R,m=Math.hypot(x,y);if(m>0.02){bs.lx=x/m;bs.ly=y/m}return bsAim(bs.lx,bs.ly,m)}
// ---- dedos ----
function bsStart(t,x,y){
 const U=ultPos();
 if(!CHARS[charId].noUlt&&tj.uid<0&&Math.hypot(x-U.x,y-U.y)<U.r+14){
  if(ultFrac()<1&&!bsUltOn())return;tj.uid=t.identifier;bs.ubx=U.x;bs.uby=U.y;bs.udrag=false;bs.uam=0;return}
 const isMove=mvLeft()?x<W/2:x>=W/2,R=stickR(isMove),h=stickHome(isMove),near=Math.hypot(x-h.x,y-h.y)<R;
 if(isMove){if(tj.mid>=0||Math.hypot(x-h.x,y-h.y)>R*BS.grab)return;tj.mid=t.identifier;tj.mbx=h.x;tj.mby=h.y;updStick(true,x,y)}
 else{if(tj.aid>=0)return;tj.aid=t.identifier;const bx=near?h.x:x,by=near?h.y:y;tj.abx=bx;tj.aby=by;tj.akx=bx;tj.aky=by;tj.am=0;bs.drag=false;bs.lx=Math.cos(player.ang);bs.ly=Math.sin(player.ang);bs.t0=performance.now();bs.s0=stats.shots;bs.fire=null}
}
function bsUlt(x,y){const s=stickMove(bs.ubx,bs.uby,x,y,stickR(false));bs.uam=s.m;if(s.m>BS.tap)bs.udrag=true;if(bs.udrag&&s.m>0.02){bs.ux=s.nx;bs.uy=s.ny}}
function bsEnd(id,cancel){
 if(!player||scene!=='play')return;
 // los de «mantener» ya atacaron mientras estaba el dedo; solo falta cubrir el toque muy corto
 const quick=!bs.drag&&stats.shots===bs.s0&&performance.now()-bs.t0<BS.tapMs;
 if(id===tj.aid&&!cancel&&!paused&&!over&&(!bsHold()||quick)&&!bsUltOn()){
  const a=bs.drag?bsPunto():performance.now()-bs.t0<BS.tapMs?bsNear():bsFree(),burst=BS.burst[charId];
  bs.fire={a,t:0,shots:stats.shots,min:burst||0.05,max:burst||BS.wait,burst:!!burst};bsCursor(a);
 }
 if(id===tj.uid&&!cancel&&!paused&&!over&&(bs.uam>BS.cancel||!bs.udrag)){
  bs.aim=bs.udrag?bsAim(bs.ux,bs.uy,bs.uam):bsNear();bs.ut=0.35;bsCursor(bs.aim);
  if(player.mk&&player.sw.ult.charge>=CHARS.maki.melee.ult.max)startMakiUltimate();else tj.ultT=0.22}
}
// arrastrar el stick de apuntar marca que no fue un toque corto
const bsUpd=updStick;
updStick=function(isMove,x,y){
 bsUpd(isMove,x,y);if(!isMove&&tj.am>BS.tap)bs.drag=true;
};
const bsTjReset=tjReset;
tjReset=function(){bsTjReset();bs.fire=null;bs.aim=null;bs.ut=0};
touchTick=function(dt){
 if(scene!=='play')return;
 if(tj.ultT>0){tj.ultT-=dt;keys.Space=true;tj.ultOn=true}else if(tj.ultOn){keys.Space=false;tj.ultOn=false}
 for(const n of[1,2,3]){if(tj['b'+n]>0){tj['b'+n]-=dt;keys['Digit'+n]=true;tj['o'+n]=true}else if(tj['o'+n]){keys['Digit'+n]=false;tj['o'+n]=false}}
 if(!cfg.touch||paused||over||!player.health.alive){if(bs.fire){bs.fire=null;mouse.down=false}return}
 const ulting=bsUltOn();
 if(bs.ut>0){bs.ut-=dt;if(bs.aim)bsCursor(bs.aim)}
 if(tj.aid>=0&&(bsHold()||ulting)){ // mantener: ataca mientras el dedo está apoyado
  const a=bs.drag||BS.punto.includes(charId)?bsPunto():bsFree();if(bs.ut<=0)bsCursor(a);
  mouse.down=ulting||bs.drag||performance.now()-bs.t0>=BS.tapMs;tj.fire=true;return}
 if(bs.fire){const f=bs.fire;f.t+=dt;bsCursor(f.a);mouse.down=true;tj.fire=true;
  if(f.t>=f.max||(!f.burst&&f.t>=f.min&&stats.shots>f.shots))bs.fire=null;return}
 if(tj.fire){mouse.down=false;tj.fire=false;return} // un cuadro suelto antes de reacomodar el cursor
 if(bs.ut>0||ulting)return;
 if(tj.b1>0||tj.b2>0||tj.o1||tj.o2||tj.cid>=0){abAutoAim();return}
 const mv=Math.hypot(tj.mx,tj.my);if(mv>0.2)bsCursor({ux:tj.mx/mv,uy:tj.my/mv,dist:200}); // sin atacar, mira hacia donde camina
};
// ---- posiciones por defecto (como en la captura): mover abajo a la izquierda; atacar, ulti y habilidades en abanico ----
LAYR.ult=42;
ctlDef=function(id){const L=mvLeft(),p={mv:[165,150],aim:[W-155,160],ult:[W-300,105],b1:[W-188,48],b2:[W-335,205],b3:[W-470,175]}[id];
 let x=p[0];if(!L)x=W-x;return{x,y:H-p[1]}};
// ---- dibujo ----
function bsCircle(x,y,r,fill,line,lw){ctx.beginPath();ctx.arc(x,y,r,0,7);if(fill){ctx.fillStyle=fill;ctx.fill()}if(line){ctx.strokeStyle=line;ctx.lineWidth=lw;ctx.stroke()}}
function bsKnob(x,y,r,top,rim){bsCircle(x,y+r*0.08,r*1.04,'rgba(0,0,0,.35)');bsCircle(x,y,r,rim);bsCircle(x,y-r*0.06,r*0.84,top,'rgba(255,255,255,.18)',2)}
function bsStick(isMove,R,bx,by,kx,ky){
 const kr=R*0.56,col=isMove?['#0b86f7','#0a4fa8','rgba(5,45,105,.85)']:['#e8423a','#8c0f0f','rgba(120,8,8,.85)'];
 bsCircle(bx,by,R,'rgba(10,14,30,.22)',col[2],5);bsKnob(kx,ky,kr,col[0],col[1]);
 if(isMove){ctx.fillStyle='rgba(3,50,120,.6)';for(let i=0;i<4;i++){ctx.save();ctx.translate(kx,ky-kr*0.06);ctx.rotate(i*1.5708);ctx.beginPath();
   ctx.moveTo(0,-kr*0.68);ctx.lineTo(kr*0.22,-kr*0.42);ctx.lineTo(kr*0.11,-kr*0.42);ctx.lineTo(kr*0.11,-kr*0.22);ctx.lineTo(-kr*0.11,-kr*0.22);ctx.lineTo(-kr*0.11,-kr*0.42);ctx.lineTo(-kr*0.22,-kr*0.42);ctx.fill();ctx.restore()}}
 else{const y=ky-kr*0.06,s=kr*0.42,c='rgba(100,5,5,.75)';bsCircle(kx,y,s,null,c,kr*0.11);ctx.beginPath();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){ctx.moveTo(kx+a*s*0.55,y+b*s*0.55);ctx.lineTo(kx+a*s*1.45,y+b*s*1.45)}ctx.stroke();bsCircle(kx,y,kr*0.07,c)}
}
function bsSuper(U,fr){
 const full=fr>=1,t=performance.now()/1000;
 if(full){ctx.save();ctx.shadowColor='#ffd23a';ctx.shadowBlur=14+8*Math.sin(t*7);bsKnob(U.x,U.y,U.r,'#ffc824','#c2410c');ctx.restore()}
 else{bsKnob(U.x,U.y,U.r,'#4a4f63','#262a3a');ctx.fillStyle='rgba(255,200,36,.55)';ctx.beginPath();ctx.moveTo(U.x,U.y);ctx.arc(U.x,U.y,U.r*0.84,-1.5708,-1.5708+6.2832*fr);ctx.fill()}
 const s=U.r*0.5;ctx.fillStyle=full?'#fff':'#c9ccd8';ctx.strokeStyle='rgba(90,30,0,.7)';ctx.lineWidth=2;ctx.lineJoin='round';ctx.beginPath(); // rayo
 [[0.2,-1],[-0.6,0.12],[-0.05,0.12],[-0.25,1],[0.6,-0.18],[0.05,-0.18]].forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](U.x+x*s,U.y+y*s-U.r*0.05));ctx.closePath();ctx.fill();ctx.stroke();
}
function bsGuide(a,col){ // banda que muestra hacia dónde va a salir
 const[x0,y0]=bsScreen(player.x,player.y),[x1,y1]=bsScreen(player.x+a.ux*a.dist,player.y+a.uy*a.dist),w=player.r*zoomV*1.1;
 ctx.save();ctx.lineCap='round';ctx.strokeStyle='rgba('+col+',.26)';ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();
 bsCircle(x1,y1,w*0.55,'rgba('+col+',.3)','rgba('+col+',.85)',2);
 bsCircle(x1,y1,5,null,'rgba(0,0,0,.7)',5);bsCircle(x1,y1,5,'rgb('+col+')',null);ctx.restore()} // punto que se ve aunque pase por encima del personaje
drawTouchUI=function(){
 if(!cfg.touch||scene!=='play'||paused||over||!player.health.alive)return;
 if(tj.aid>=0&&bs.drag)bsGuide(bsPunto(),'255,255,255');
 if(tj.uid>=0&&bs.udrag)bsGuide(bsAim(bs.ux,bs.uy,bs.uam),bs.uam>BS.cancel?'255,206,50':'150,155,170'); // gris = si soltás acá, se cancela
 for(const isMove of[true,false]){const h=stickHome(isMove),R=stickR(isMove),on=isMove?tj.mid>=0:tj.aid>=0;
  ctx.save();ctx.globalAlpha=on?0.95:0.72;
  bsStick(isMove,R,on?(isMove?tj.mbx:tj.abx):h.x,on?(isMove?tj.mby:tj.aby):h.y,on?(isMove?tj.mkx:tj.akx):h.x,on?(isMove?tj.mky:tj.aky):h.y);ctx.restore()}
 if(!CHARS[charId].noUlt){const U=ultPos();ctx.save();ctx.globalAlpha=0.95;bsSuper(U,ultFrac());
  if(tj.uid>=0){const R=stickR(false),m=Math.min(1,bs.uam)*R;bsCircle(U.x,U.y,R,null,'rgba(255,200,36,.8)',4);if(bs.udrag)bsKnob(U.x+bs.ux*m,U.y+bs.uy*m,U.r*0.55,'#ffd23a','#c2410c')}
  ctx.restore()}
 drawCbTouch();drawChTouch();drawSwTouch();drawMakiTouch();drawOrTouch();drawMzTouch();drawRamTouch();drawWindRamTouch();drawSvTouch();drawGenTouch();
 for(let i=0;i<abCount();i++){const B=abPos(i);bsCircle(B.x,B.y,B.r+4,null,'#12d612',4)} // aro verde en las habilidades
 ctx.save();ctx.fillStyle='rgba(10,12,18,.6)';ctx.beginPath();ctx.roundRect(PAUSE_BTN.x,PAUSE_BTN.y,PAUSE_BTN.w,PAUSE_BTN.h,10);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=1.5;ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.85)';ctx.fillRect(PAUSE_BTN.x+14,PAUSE_BTN.y+12,6,20);ctx.fillRect(PAUSE_BTN.x+24,PAUSE_BTN.y+12,6,20);ctx.restore();
 ctx.textBaseline='alphabetic';
};
// ---- editor de controles: mismo aspecto, más «modo de ataque» y «probar» ----
const BS_MODE={x:W/2-190,y:84,w:240,h:34},BS_TRY={x:W/2+62,y:84,w:128,h:34};
const bsLayDown=layDown;
layDown=function(){
 if(inR(BS_MODE)){bsRelease=!bsRelease;try{localStorage.setItem(BS.key,bsRelease?'release':'hold')}catch(e){}return}
 if(scene!=='play'&&inR(BS_TRY)){layEdit=false;setOpen=false;cfg.touch=true;saveCfg();mode='test';startGame();return}
 bsLayDown();
};
drawLayEdit=function(){
 ctx.fillStyle='#0d47c4';ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#232a47';ctx.strokeStyle='#000';ctx.lineWidth=14;ctx.beginPath();ctx.roundRect(8,8,W-16,H-16,40);ctx.stroke();ctx.fill();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 26px system-ui';ctx.fillText('CONTROLES',W/2,40);
 ctx.fillStyle='#9aa6d0';ctx.font='13px system-ui';ctx.fillText('Arrastrá cada control. Tocá uno y usá − / + para cambiar su tamaño.',W/2,66);
 for(const id of LAY_IDS){const c=ctl(id);ctx.save();
  if(id==='mv'||id==='aim')bsStick(id==='mv',c.r,c.x,c.y,c.x,c.y);
  else if(id==='ult')bsSuper(c,1);
  else{bsCircle(c.x,c.y,c.r,'#0a4d0a','#12d612',4);ctx.fillStyle='#5dff5d';ctx.font='bold '+Math.round(c.r*0.8)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(id==='b1'?'1':'2',c.x,c.y)}
  if(lay.sel===id)bsCircle(c.x,c.y,c.r+10,null,'#fff',2);ctx.restore()}
 const c=ctl(lay.sel);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 14px system-ui';ctx.fillText(Math.round(c.s*100)+'%',W/2-188,H-37);
 ctx.fillStyle='#9aa6d0';ctx.font='10px system-ui';ctx.fillText(LAY_NAMES[lay.sel],W/2-188,H-22);
 pill(BS_MODE,bsRelease?'ATAQUE: AL SOLTAR':'ATAQUE: AL APUNTAR','#ffffff',false,13);if(scene!=='play')pill(BS_TRY,'PROBAR','#4da3ff',false,14);
 pill(LB.minus,'−','#ffffff',false,22);pill(LB.plus,'+','#ffffff',false,22);pill(LB.reset,'RESTABLECER','#ff6b6b',false,13);pill(LB.done,'LISTO','#2fcf73',false,15);
 ctx.textBaseline='alphabetic';
};
