// ---- FEEDBACK DE DAÑO + CUENTA REGRESIVA DE INICIO ----
// Números de daño (dmgNums): se crean en addDmg (js/02), se mueven en dmgNumTick (llamado desde update, js/03) y se dibujan con drawDmgNum (js/07).
// Cuenta regresiva: reset() (js/01) arma cdT; el bucle (js/11) la descuenta, congela la partida mientras dura y dibuja drawCountdown.

// ===== NÚMEROS DE DAÑO =====
const DN={
 big:40,          // daño a partir del cual el número se considera "golpe fuerte" (más grande, con brillo y rebote mayor)
 szMin:17,szMax:46, // tamaño mínimo/máximo del número (px); crece con la raíz del daño: 13+√daño·2.6
 life:0.85,       // segundos que dura un número de daño (los textos sueltos usan su propio t)
 mergeAge:0.12,   // golpes sobre el mismo punto en menos de esto se suman en un solo número
 mergeDist:26     // distancia (px) para considerar "el mismo punto"
};
// Crea (o suma a uno reciente) un número de daño. n: número = daño; texto = mensaje suelto ('+12', '¡BLOQUEADO!')
function addDmg(x,y,n,color){
 const num=typeof n==='number';
 if(num){ // fusión: varios perdigones/ticks casi a la vez → una sola cifra que se actualiza y rebota
  for(let i=dmgNums.length-1,c=0;i>=0&&c<10;i--,c++){const d=dmgNums[i];
   if(typeof d.n==='number'&&d.age<DN.mergeAge&&d.color===color&&Math.abs(d.x-x)<DN.mergeDist&&Math.abs(d.y-(y-20))<30){d.n+=n;d.age=0.05;d.t=Math.max(d.t,DN.life);return}}
 }
 if(dmgNums.length>=60)dmgNums.shift();
 dmgNums.push({x:x+(Math.random()-0.5)*18,y:y-20,n,t:num?DN.life:0.7,color,age:0,vx:(Math.random()-0.5)*50,rot:(Math.random()-0.5)*0.24});
}
// Movimiento: sale disparado hacia arriba y frena (ease-out), con deriva lateral que se apaga
function dmgNumTick(d,dt){
 d.age=(d.age||0)+dt;d.t-=dt;
 const k=Math.max(0,1-d.age/0.35);
 d.y-=(22+120*k*k)*dt;
 if(d.vx)d.x+=d.vx*Math.max(0,1-d.age/0.5)*dt;
}
// Dibujo: Bungee con contorno oscuro, rebote al aparecer, brillo en golpes fuertes
function drawDmgNum(d){
 const num=typeof d.n!=='string',age=d.age||0,v=num?d.n:0,big=num&&v>=DN.big;
 const sz=num?Math.min(DN.szMax,Math.max(DN.szMin,13+Math.sqrt(Math.max(0,v))*2.6)):(d.sz||24);
 const P=big?1.85:num?1.5:1.3,k=Math.min(1,age/0.14),sc=(1+(P-1)*(1-k)*(1-k))*(0.86+0.14*Math.min(1,d.t/0.3));
 const txt=num?'-'+(v>=10?Math.round(v):Math.round(v*10)/10):d.n;
 ctx.save();
 ctx.globalAlpha=Math.min(1,d.t/0.3);
 ctx.translate(d.x,d.y);if(d.rot)ctx.rotate(d.rot*(1-Math.min(1,age/0.4)));ctx.scale(sc,sc);
 ctx.font=Math.round(sz)+'px '+FONT_TITLE;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
 ctx.lineWidth=Math.max(3,sz*0.24);ctx.strokeStyle='rgba(8,10,22,.92)';ctx.strokeText(txt,0,0);
 if(big){ctx.shadowColor=d.color;ctx.shadowBlur=14;ctx.lineWidth=Math.max(2,sz*0.1);ctx.strokeStyle=d.color;ctx.strokeText(txt,0,0);ctx.shadowBlur=0;ctx.fillStyle='#fff'} // golpe fuerte: borde de color + núcleo blanco
 else ctx.fillStyle=d.color;
 ctx.fillText(txt,0,0);
 ctx.restore();
}

// ===== CUENTA REGRESIVA 3-2-1 =====
// Estado (cdT, cdLast, CD_*) declarado en js/01, porque reset() lo usa al cargar. cdT: segundos que quedan (0 = sin cuenta)
const cdFrozen=()=>cdT>CD_GO;
function cdTick(dt){ // se llama desde el bucle (js/11) con tiempo real, solo en partida y sin pausa
 cdT=Math.max(0,cdT-dt);
 const now=cdT>CD_GO?Math.ceil(cdT-CD_GO):0;
 if(now!==cdLast){
  if(!sfxOk('cd',0)){cdLast=now;return} // sin audio disponible: solo se actualiza el número
  if(now>0)sfxTone(now===1?660:520,now===1?660:520,0.14,0.11,'square'); // 3, 2, 1
  else if(cdLast>0){sfxTone(880,1320,0.28,0.13,'square');sfxTone(1320,1760,0.22,0.07,'triangle',0.03)} // ¡YA!
  cdLast=now;
 }
}
function drawCountdown(){
 if(cdT<=0||paused)return;
 const frozen=cdT>CD_GO,t=performance.now()/1000;
 let txt,col,k,sc,al;
 if(frozen){
  const rem=cdT-CD_GO,n=Math.ceil(rem);k=1-(rem-(n-1)); // k: 0→1 dentro de cada número
  txt=String(n);col=n===3?'#ff8a7a':n===2?'#ffd54a':'#9dffb5';
  sc=1+0.9*Math.pow(1-Math.min(1,k/0.22),2)-0.12*Math.max(0,(k-0.6)/0.4); // rebote al entrar, se encoge un poco al salir
  al=Math.min(1,k/0.06,(1-k)/0.18+0.15);
  ctx.fillStyle='rgba(6,8,16,'+(0.34*Math.min(1,(CD_TOTAL-cdT)/0.25+0.4))+')';ctx.fillRect(0,0,W,H); // velo suave sobre el mapa
 }else{
  const kk=1-cdT/CD_GO;k=kk;txt='¡YA!';col='#ffffff';
  sc=1+0.55*Math.pow(1-Math.min(1,kk/0.25),2)+0.35*kk;al=Math.min(1,(1-kk)/0.5+0.1);
 }
 ctx.save();
 ctx.globalAlpha=Math.max(0,Math.min(1,al));
 const cx=W/2,cy=H/2-10;
 if(frozen){ // anillo que se expande por cada número
  const rr=70+k*150;ctx.strokeStyle=col;ctx.globalAlpha=Math.max(0,0.5*(1-k));ctx.lineWidth=6*(1-k)+1;ctx.beginPath();ctx.arc(cx,cy,rr,0,7);ctx.stroke();ctx.globalAlpha=Math.max(0,Math.min(1,al));
  ctx.font='900 17px '+FONT_BODY;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#cfd6e4';ctx.fillText('PREPÁRATE',cx,cy-112);
 }
 ctx.translate(cx,cy);ctx.scale(sc,sc);
 const fs=frozen?150:96;ctx.font=fs+'px '+FONT_TITLE;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
 ctx.lineWidth=fs*0.16;ctx.strokeStyle='rgba(8,10,22,.95)';ctx.strokeText(txt,0,0);
 ctx.shadowColor=col;ctx.shadowBlur=26;ctx.lineWidth=fs*0.05;ctx.strokeStyle=col;ctx.strokeText(txt,0,0);ctx.shadowBlur=0;
 ctx.fillStyle=frozen?col:'#fff';ctx.fillText(txt,0,0);
 ctx.restore();
}
