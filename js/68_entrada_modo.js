// ===== ANIMACIÓN DE ENTRADA A UN MODO =====
// Al empezar una partida (después de elegir héroe y mapa) se cierran dos paneles en diagonal, aparecen el héroe,
// el modo y el mapa, y los paneles se abren para dar paso al 3-2-1. La partida queda congelada mientras dura.
// Clic / toque / Enter / Espacio la saltean. Reintentar (R) no la repite.
// Se carga AL FINAL: envuelve startGame (js/08), reset (js/01), cdTick y drawCountdown (js/16).

const EN={
 dur:2.7,   // duración total (s)
 in:0.28,   // lo que tardan los paneles en cerrarse
 out:0.4,   // lo que tardan en abrirse al final
 skip:0.35  // antes de este momento no se puede saltear
};
let ent=null; // null = no hay animación

const enClamp=v=>Math.max(0,Math.min(1,v));
const enOut=p=>1-Math.pow(1-enClamp(p),3);
const enBack=p=>{p=enClamp(p)-1;return 1+2.7*p*p*p+1.7*p*p}; // llega pasándose un poco

// ---------- inicio y fin ----------
const _enStart=startGame;
startGame=function(){
 const desdeMenu=scene==='select'; // el botón PROBAR de los controles táctiles entra sin animación
 _enStart.apply(this,arguments);
 if(!desdeMenu)return;
 let i=PL_CARDS.findIndex(c=>c.m===mode&&c.p===plus&&!!c.t===team);if(i<0)i=0;
 ent={t:0,i,card:PL_CARDS[i],hit:false,left:false};
 cdT=CD_TOTAL;cdLast=-1;fadeT=0;
 if(sfxOk('entA',0))sfxHiss('bandpass',300,2600,EN.in,0.2,0.8); // soplido de los paneles
};
const _enReset=reset;
reset=function(){ent=null;return _enReset.apply(this,arguments)};

function enEnd(){
 ent=null;
 if(mode==='test')cdT=0; // la zona de pruebas no tiene cuenta regresiva
 else{cdT=CD_TOTAL;cdLast=-1}
}
const _enTick=cdTick;
cdTick=function(dt){
 if(!ent)return _enTick(dt);
 ent.t+=dt;
 if(!ent.hit&&ent.t>=EN.in){ // golpe cuando los paneles chocan
  ent.hit=true;
  if(sfxOk('entB',0)){sfxTone(150,45,0.35,0.28,'sine');sfxHiss('lowpass',1800,200,0.25,0.22);sfxTone(523,523,0.22,0.07,'square',0.12);sfxTone(784,784,0.35,0.08,'square',0.22)}
 }
 if(!ent.left&&ent.t>=EN.dur-EN.out){ent.left=true;if(sfxOk('entC',0))sfxHiss('bandpass',2600,400,EN.out,0.16,0.8)}
 if(ent.t>=EN.dur)enEnd();
};
const _enDraw=drawCountdown;
drawCountdown=function(){
 if(ent){if(!paused)enDraw();return}
 _enDraw.apply(this,arguments);
};

// ---------- saltear ----------
function enSkip(e){
 if(!ent||scene!=='play'||paused)return;
 if(e.type==='keydown'&&e.code!=='Enter'&&e.code!=='Space')return; // Esc sigue pausando
 if(e.type==='mousedown'&&e.button!==0)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(e.repeat||ent.t<EN.skip)return;
 if(ent.t<EN.dur-EN.out)ent.t=EN.dur-EN.out; // salta directo a la apertura
}
for(const ev of['keydown','mousedown','touchstart'])addEventListener(ev,enSkip,{capture:true,passive:false});

// ---------- dibujo ----------
function enDraw(){
 const t=ent.t,c=ent.card,col=c.col,fx=Q.fx,now=performance.now()/1000;
 const salida=enClamp((t-(EN.dur-EN.out))/EN.out); // 0 → 1 mientras se abren
 const cierre=enClamp(t/EN.in),abre=salida*salida*salida;
 const golpe=t>EN.in?Math.max(0,1-(t-EN.in)/0.25):0;
 ctx.save();
 // fondo oscuro mientras los paneles todavía no se juntaron
 if(!salida){ctx.fillStyle='rgba(3,6,12,'+(t<EN.in?0.9:1)+')';ctx.fillRect(0,0,W,H)}
 if(golpe)ctx.translate(Math.sin(t*90)*7*golpe,Math.cos(t*70)*5*golpe);

 const SK=90,MID=430; // corte diagonal entre los dos paneles
 const dl=-(1-cierre*cierre)*(MID+SK+60)-abre*(MID+SK+60),dr=(1-cierre*cierre)*(W-MID+SK+60)+abre*(W-MID+SK+60);

 // ----- panel izquierdo: el héroe -----
 const hc=CHARS[charId],hcol=hc.color;
 ctx.save();ctx.translate(dl,0);
 ctx.beginPath();ctx.moveTo(-40,-20);ctx.lineTo(MID+SK/2,-20);ctx.lineTo(MID-SK/2,H+20);ctx.lineTo(-40,H+20);ctx.closePath();
 ctx.save();ctx.clip();
 let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,shade(hcol,-0.55));g.addColorStop(1,shade(hcol,-0.88));ctx.fillStyle=g;ctx.fillRect(-40,-20,MID+SK+40,H+40);
 const zoom=1.14-0.14*enOut((t-EN.in)/1.4);
 const P=PORTRAITS[charId];
 if(P&&P.ok){ctx.translate(MID/2,H/2);ctx.scale(zoom,zoom);rsCover(P,P.big,-MID/2-SK/2,-H/2,MID+SK,H,0.2)}
 else{
  const ox=MID/2,oy=H/2-30+Math.sin(now*2)*5,r=112*zoom;
  g=ctx.createRadialGradient(ox,oy,40,ox,oy,270);g.addColorStop(0,shade(hcol,0,0.55));g.addColorStop(1,shade(hcol,0,0));ctx.fillStyle=g;ctx.fillRect(-40,-20,MID+SK+40,H+40);
  if(charId==='steve')steveSphere(ox,oy,r,now,true);
  else{g=ctx.createRadialGradient(ox-36,oy-42,10,ox,oy,r);g.addColorStop(0,shade(hcol,0.6));g.addColorStop(0.55,hcol);g.addColorStop(1,shade(hcol,-0.5));ctx.fillStyle=g;ctx.beginPath();ctx.arc(ox,oy,r,0,7);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=3;ctx.stroke()}
 }
 ctx.restore();
 // degradado inferior + nombre
 ctx.save();ctx.clip();g=ctx.createLinearGradient(0,H-190,0,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.88)');ctx.fillStyle=g;ctx.fillRect(-40,H-190,MID+SK+40,210);ctx.restore();
 {
  const a=enOut((t-EN.in-0.12)/0.35),nm=hc.name.toUpperCase();
  ctx.globalAlpha=a;ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.lineJoin='round';
  let fs=46;ctx.font=fs+'px '+FONT_TITLE;while(fs>20&&ctx.measureText(nm).width>MID-100){fs-=2;ctx.font=fs+'px '+FONT_TITLE}
  const x=34-(1-a)*80;
  ctx.fillStyle=shade(hcol,0.25);ctx.fillRect(x,H-40,70*a,5);
  ctx.lineWidth=8;ctx.strokeStyle='rgba(0,0,0,.85)';ctx.strokeText(nm,x,H-54);ctx.fillStyle='#fff';ctx.fillText(nm,x,H-54);
  ctx.globalAlpha=1;
 }
 ctx.restore();

 // ----- panel derecho: el modo -----
 ctx.save();ctx.translate(dr,0);
 ctx.beginPath();ctx.moveTo(MID+SK/2,-20);ctx.lineTo(W+40,-20);ctx.lineTo(W+40,H+20);ctx.lineTo(MID-SK/2,H+20);ctx.closePath();
 ctx.save();ctx.clip();
 g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0a1220');g.addColorStop(1,'#04060c');ctx.fillStyle=g;ctx.fillRect(MID-SK,-20,W-MID+SK+40,H+40);
 const cx=(MID+W)/2+14,cy=236;
 g=ctx.createRadialGradient(cx,cy,20,cx,cy,380);g.addColorStop(0,shade(col,0,0.34));g.addColorStop(1,shade(col,0,0));ctx.fillStyle=g;ctx.fillRect(MID-SK,-20,W-MID+SK+40,H+40);
 enAmbiente(ent.i,col,t,MID-SK/2,cx,cy);
 ctx.restore();

 // icono del modo
 const ia=enBack((t-EN.in)/0.35);
 if(t>EN.in){ctx.save();ctx.translate(cx,158);ctx.scale(1.7*ia,1.7*ia);plIcon(ent.i,0,0,col);ctx.restore()}

 // nombre del modo: cae de grande a su tamaño
 {
  const a=enClamp((t-EN.in)/0.22),nm=c.name,maxW=W-MID-100;
  const lineas=nm==='SUPERVIVENCIA +'?['SUPERVIVENCIA','+']:[nm];
  ctx.save();ctx.translate(cx,lineas.length>1?288:296);const s=1+1.4*Math.pow(1-a,2);ctx.scale(s,s);ctx.globalAlpha=a;
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  lineas.forEach((l,k)=>{
   let fs=k?64:54;ctx.font=fs+'px '+FONT_TITLE;while(fs>22&&ctx.measureText(l).width>maxW){fs-=2;ctx.font=fs+'px '+FONT_TITLE}
   const y=k*54;
   ctx.lineWidth=fs*0.18;ctx.strokeStyle='rgba(4,6,14,.95)';ctx.strokeText(l,0,y);
   if(fx){ctx.shadowColor=col;ctx.shadowBlur=24}
   ctx.fillStyle=k?col:'#fff';ctx.fillText(l,0,y);ctx.shadowBlur=0;
  });
  ctx.restore();
  // línea de luz, descripción y mapa
  const b=enOut((t-EN.in-0.25)/0.4),yl=lineas.length>1?380:342;
  ctx.fillStyle=col;ctx.fillRect(cx-150*b,yl,300*b,4);
  ctx.globalAlpha=b;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='800 16px '+FONT_BODY;ctx.fillStyle='#c8d6e8';wrapLines(c.desc,360).forEach((l,k)=>ctx.fillText(l,cx,yl+30+k*22+(1-b)*16));
  const m=enOut((t-EN.in-0.45)/0.4),txt=mode==='test'?'ARENA DE PRUEBAS':'MAPA · '+mapLabel();
  ctx.globalAlpha=m;ctx.font='900 15px '+FONT_BODY;const pw=ctx.measureText(txt).width+48,py=yl+92;
  hudPath(cx-pw/2+(1-m)*60,py,pw,34,10);ctx.fillStyle=shade(col,-0.6,0.9);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=1.6;ctx.stroke();
  ctx.fillStyle='#fff';ctx.fillText(txt,cx+(1-m)*60,py+18);
  ctx.globalAlpha=1;
 }
 ctx.restore();

 // ----- borde de luz del corte -----
 ctx.save();ctx.lineCap='round';
 if(fx){ctx.shadowColor=col;ctx.shadowBlur=22}
 for(const[d,k]of[[dl,col],[dr,'#ffffff']]){ctx.strokeStyle=k;ctx.lineWidth=d===dl?7:2.5;ctx.beginPath();ctx.moveTo(MID+SK/2+d,-20);ctx.lineTo(MID-SK/2+d,H+20);ctx.stroke()}
 ctx.restore();

 // destello del choque
 if(golpe){ctx.fillStyle='rgba(255,255,255,'+0.75*golpe*golpe+')';ctx.fillRect(-20,-20,W+40,H+40)}

 // aviso para saltear
 if(t>0.7&&!salida){ctx.globalAlpha=0.45+0.2*Math.sin(now*5);ctx.textAlign='right';ctx.textBaseline='middle';ctx.font='800 12px '+FONT_BODY;ctx.fillStyle='#fff';ctx.fillText(cfg.touch?'TOCÁ PARA SALTEAR':'CLIC O ENTER PARA SALTEAR',W-18,H-18)}
 ctx.restore();
}

// fondo animado propio de cada modo (i = posición en PL_CARDS)
function enAmbiente(i,col,t,x0,cx,cy){
 const ancho=W-x0,n=Math.round(26*Q.p);
 ctx.save();
 if(i===0){ // Supervivencia: anillos de oleada y brasas que suben
  ctx.strokeStyle=col;ctx.lineWidth=2;
  for(let k=0;k<4;k++){const p=(t*0.7+k/4)%1;ctx.globalAlpha=0.35*(1-p);ctx.beginPath();ctx.arc(cx,158,30+p*330,0,7);ctx.stroke()}
  ctx.fillStyle=col;
  for(let k=0;k<n;k++){const x=x0+((k*137)%ancho),y=H-((k*91+t*(90+(k%5)*40))%(H+30));ctx.globalAlpha=0.25+0.4*((k%3)/2);ctx.beginPath();ctx.arc(x+Math.sin(t*3+k)*6,y,1.5+(k%3),0,7);ctx.fill()}
 }else if(i===1){ // Supervivencia +: signos "+" que suben y tres cartas de mejora
  ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';
  for(let k=0;k<n;k++){const x=x0+((k*137)%ancho),y=H-((k*91+t*(70+(k%5)*35))%(H+30));ctx.globalAlpha=0.18+0.3*((k%3)/2);ctx.font='900 '+(14+(k%4)*6)+'px '+FONT_BODY;ctx.fillText('+',x,y)}
  ctx.strokeStyle=col;ctx.lineWidth=2;
  for(let k=0;k<3;k++){const p=enBack((t-0.6-k*0.15)/0.4);if(t<0.6+k*0.15)continue;
   ctx.save();ctx.translate(cx+(k-1)*74,H-48+(1-p)*90);ctx.rotate((k-1)*0.16);ctx.globalAlpha=0.6;ctx.beginPath();ctx.roundRect(-26,-34,52,70,7);ctx.fillStyle=shade(col,-0.65);ctx.fill();ctx.stroke();ctx.fillStyle=col;ctx.font='24px '+FONT_TITLE;ctx.fillText('?',0,2);ctx.restore()}
 }else if(i===2){ // Zona de pruebas: cuadrícula tipo plano y línea de escaneo
  ctx.strokeStyle=col;ctx.lineWidth=1;ctx.globalAlpha=0.16;ctx.beginPath();
  for(let x=x0+((t*24)%44);x<W;x+=44){ctx.moveTo(x,0);ctx.lineTo(x,H)}
  for(let y=(t*24)%44;y<H;y+=44){ctx.moveTo(x0,y);ctx.lineTo(W,y)}
  ctx.stroke();
  const y=(t*330)%H,g=ctx.createLinearGradient(0,y-60,0,y);g.addColorStop(0,shade(col,0,0));g.addColorStop(1,shade(col,0,0.3));ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(x0,y-60,ancho,60);ctx.fillStyle=col;ctx.fillRect(x0,y,ancho,2);
 }else{ // En equipo: orbes aliados que llegan desde los costados y se juntan en órbita
  const p=enOut((t-EN.in)/0.9);
  ctx.strokeStyle=col;ctx.lineWidth=1.5;ctx.setLineDash([8,10]);ctx.lineDashOffset=-t*30;ctx.globalAlpha=0.35;ctx.beginPath();ctx.arc(cx,158,76,0,7);ctx.stroke();ctx.setLineDash([]);
  for(let k=0;k<3;k++){const a=t*2+k*2.094,rr=76+(1-p)*420,x=cx+Math.cos(a)*rr,y=158+Math.sin(a)*rr;
   ctx.globalAlpha=0.25;ctx.beginPath();ctx.moveTo(cx,158);ctx.lineTo(x,y);ctx.stroke();ctx.globalAlpha=0.9;ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,9,0,7);ctx.fill()}
 }
 ctx.restore();
}
