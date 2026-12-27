// ================= MAPA GRANDE (js/53) =================
// Tocá (o hacé clic en) el minimapa para verlo en grande, con los enemigos dibujados simple. El juego queda en pausa mientras está abierto.
// Se cierra tocando en cualquier lado, o con M / Esc en PC (M también lo abre).
// Se carga al final. Enganches fuera de este archivo: js/11 loop (pausa y dibujo) y js/34 fbInPlay (el combo no se vacía).
const bigMap={on:false,at:0};
const bmCan=()=>scene==='play'&&!paused&&!over&&!upOffer&&!lb.open&&!setOpen&&!layEdit&&!makiUltPlaying&&player&&player.health.alive;
function bmOpen(){
 if(!bmCan())return;bigMap.on=true;bigMap.at=performance.now();
 mouse.down=false;for(const k in keys)keys[k]=false;tjReset();tj.ultT=tj.b1=tj.b2=0;
}
function bmClose(){if(performance.now()-bigMap.at>200)bigMap.on=false} // el margen evita que un doble toque lo cierre al instante
// rectángulo del minimapa en pantalla (mismas medidas que js/07), con un poco de margen para el dedo
function bmHit(cx,cy){
 const b=cv.getBoundingClientRect(),x=(cx-b.left)*W/b.width,y=(cy-b.top)*H/b.height,mw=150,mh=mw*(AR.y1-AR.y0)/(AR.x1-AR.x0),mx=W-mw-12,my=12;
 return x>=mx-8&&x<=mx+mw+8&&y>=my-8&&y<=my+mh+8;
}
// ---- entrada: en fase de captura, para llegar antes que los controles de js/02 ----
const bmStop=e=>{e.preventDefault();e.stopImmediatePropagation()};
addEventListener('touchstart',e=>{
 if(e.target!==cv)return;
 if(bigMap.on){bmStop(e);bmClose();return}
 if(bmCan()&&[...e.changedTouches].some(t=>bmHit(t.clientX,t.clientY))){bmStop(e);bmOpen()}
},{capture:true,passive:false});
addEventListener('mousedown',e=>{
 if(e.target!==cv||e.button!==0)return;
 if(bigMap.on){bmStop(e);bmClose();return}
 if(bmCan()&&bmHit(e.clientX,e.clientY)){bmStop(e);bmOpen()}
},true);
addEventListener('keydown',e=>{
 if(bigMap.on){if(e.code==='KeyF')return;bmStop(e);if(!e.repeat&&(e.code==='Escape'||e.code==='KeyM'))bigMap.on=false;return}
 if(e.code==='KeyM'&&!e.repeat&&bmCan()){bmStop(e);bmOpen()}
},true);
// si el juego se pausa (p. ej. al girar el celular) o se reinicia, el mapa se cierra
const _setPauseBm=setPause;setPause=function(v){bigMap.on=false;return _setPauseBm.apply(this,arguments)};
const _resetBm=reset;reset=function(){bigMap.on=false;return _resetBm.apply(this,arguments)};
// ---- dibujo ----
// nombre del bestiario, también para jefes (lbName solo busca enemigos comunes)
const bmName=k=>{const b=typeof BES!=='undefined'&&BES.find(x=>x.k===k);return b?b.n:lbName(k)};
function drawBigMap(){
 const aw=AR.x1-AR.x0,ah=AR.y1-AR.y0,boxW=W-280,boxH=H-100,s=Math.min(boxW/aw,boxH/ah),mw=aw*s,mh=ah*s,mx=24+(boxW-mw)/2,my=56+(boxH-mh)/2,
  X=x=>mx+(x-AR.x0)*s,Y=y=>my+(y-AR.y0)*s,t=performance.now()/1000;
 const dot=(x,y,r,fill,line,lw)=>{ctx.beginPath();ctx.arc(x,y,r,0,7);if(fill){ctx.fillStyle=fill;ctx.fill()}if(line){ctx.strokeStyle=line;ctx.lineWidth=lw;ctx.stroke()}};
 ctx.save();ctx.textBaseline='middle';
 ctx.fillStyle='rgba(6,8,14,.96)';ctx.fillRect(0,0,W,H);
 ctx.textAlign='center';ctx.fillStyle='#fff';ctx.font='bold 24px system-ui';ctx.fillText('MAPA',mx+mw/2,30);
 // terreno: el mismo del minimapa, sin suavizado
 ctx.imageSmoothingEnabled=false;ctx.drawImage(MM,AR.x0/TS,AR.y0/TS,aw/TS,ah/TS,mx,my,mw,mh);ctx.imageSmoothingEnabled=true;
 ctx.fillStyle='rgba(6,8,14,.18)';ctx.fillRect(mx,my,mw,mh); // un poco más oscuro para que resalten los puntos
 ctx.strokeStyle='#5a6a94';ctx.lineWidth=2;ctx.strokeRect(mx,my,mw,mh);
 ctx.save();ctx.beginPath();ctx.rect(mx,my,mw,mh);ctx.clip();
 // lo que se ve ahora en pantalla
 ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1.5;ctx.setLineDash([6,5]);ctx.strokeRect(X(cam.x),Y(cam.y),W*s,H*s);ctx.setLineDash([]);
 for(const m of medkits)if(m.cd<=0){const x=X(m.x),y=Y(m.y);ctx.fillStyle='#fff';ctx.fillRect(x-6,y-6,12,12);ctx.fillStyle='#e8213a';ctx.fillRect(x-1.5,y-4.5,3,9);ctx.fillRect(x-4.5,y-1.5,9,3)}
 for(const c of coins)dot(X(c.x),Y(c.y),c.chest?7:4.5,'#ffd54a','#7a4b00',1.5);
 if(defenseCore){dot(X(defenseCore.x),Y(defenseCore.y),10,'#75f8ff','#fff',2.5)}
 const labels=[];
 // enemigos: círculo de su color y tamaño. Hueco = no se le puede pegar (bajo tierra o desvanecido)
 for(const e of enemies){
  if(!e.health.alive||e.exploded)continue;
  const x=X(e.x),y=Y(e.y),boss=!!(e.bo||e.t.boss),r=boss?Math.max(12,e.r*s*1.4):Math.max(4.5,e.r*s*1.4);
  if(e.pz){ctx.setLineDash([3,3]);dot(x,y,r+1,null,'#000',4);dot(x,y,r+1,null,e.color,2);ctx.setLineDash([]);continue}
  dot(x,y,r,e.color,'#0a0c12',2.5);
  if(e.elite)dot(x,y,r+3,null,'#ffd54a',2);
  if(boss){dot(x,y,r+4+2*Math.sin(t*5),null,'#ff3b52',2.5);
   labels.push([bmName(lbSp(e)).toUpperCase(),x,y-r-13])}
 }
 for(const b of bots){const x=X(b.x),y=Y(b.y);dot(x,y,6,b.health.alive?'#9bd6ff':'#5d7f88','#0a0c12',2)}
 // vos: flecha hacia donde mirás, con un aro que late
 {const x=X(player.x),y=Y(player.y);dot(x,y,13+3*Math.sin(t*5),null,'rgba(255,255,255,.7)',2);
  ctx.save();ctx.translate(x,y);ctx.rotate(player.ang||0);ctx.beginPath();ctx.moveTo(11,0);ctx.lineTo(-7,-8);ctx.lineTo(-3,0);ctx.lineTo(-7,8);ctx.closePath();ctx.fillStyle=player.color;ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();ctx.restore()}
 ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#0a0c12';for(const[n,x,y]of labels){ctx.strokeText(n,x,y);ctx.fillStyle='#fff';ctx.fillText(n,x,y)}
 ctx.restore();
 // referencias: cuántos quedan de cada tipo
 const list=new Map();
 for(const e of enemies){if(!e.health.alive||e.exploded)continue;const k=lbSp(e),boss=!!(e.bo||e.t.boss),q=list.get(k)||{n:bmName(k),color:e.color,boss,c:0};q.c++;list.set(k,q)}
 const rows=[...list.values()].sort((a,b)=>b.boss-a.boss||b.c-a.c),lx=W-236,max=Math.floor((H-190)/26),total=rows.reduce((a,q)=>a+q.c,0);
 ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='bold 15px system-ui';ctx.fillText('ENEMIGOS: '+total,lx,68);
 rows.slice(0,max).forEach((q,i)=>{const y=98+i*26;dot(lx+8,y,7,q.color,q.boss?'#ff3b52':'#0a0c12',2);
  ctx.fillStyle=q.boss?'#ff8b98':'#cfd6e4';ctx.font=(q.boss?'bold ':'')+'14px system-ui';ctx.fillText(q.n,lx+22,y,160);ctx.textAlign='right';ctx.fillStyle='#fff';ctx.fillText('×'+q.c,W-20,y);ctx.textAlign='left'});
 if(rows.length>max){ctx.fillStyle='#8b94a8';ctx.font='13px system-ui';ctx.fillText('+'+(rows.length-max)+' tipos más',lx,98+max*26)}
 ctx.fillStyle='#fff';dot(lx+8,H-64,6,player.color,'#fff',2);ctx.fillStyle='#cfd6e4';ctx.font='13px system-ui';ctx.fillText('Vos',lx+22,H-64);
 dot(lx+8,H-90,6,null,'#ffd54a',2);ctx.fillStyle='#cfd6e4';ctx.fillText('Borde dorado: élite',lx+22,H-90);
 ctx.textAlign='center';ctx.fillStyle='#8b94a8';ctx.font='13px system-ui';ctx.fillText(cfg.touch||IS_TOUCH?'Tocá para volver al juego':'Clic, M o Esc para volver al juego',W/2,H-20);
 ctx.restore();
}
