// ---- PANTALLA DE DERROTA ----
// drawOver(): título DERROTA, insignia de récord, panel izquierdo con 6 estadísticas y panel derecho con SOLO los enemigos eliminados.
// Los datos salen de `stats` (js/09 newStats): dmgDealt (mkHealth, js/09), dmgTaken y noHitT/noHitBest (js/01 reset + js/03 update),
// bossKills y kinds (statKill, aquí, llamado desde la baja en js/03). Partículas: drawOverEmbers.

// Nombres en plural de cada tipo para la lista (los 13 clásicos vienen de KNAMES, js/10)
const DNAMES=Object.assign({},typeof KNAMES!=='undefined'?KNAMES:{},{mortar:'Morteros',phantom:'Fantasmas',echo:'Ecos',leech:'Parásitos',mimic:'Mímicos',spider:'Tejedoras',road:'Roadhogs',matri:'Matriarcas',twinC:'Gemelos verdes',twinR:'Gemelos rojos',aggro:'Dummies',dodger:'Dummies',immortal:'Dummies',static:'Dummies'});
const OVER_ROWS=11; // máximo de tipos de enemigo visibles en la lista
// Registro de bajas: todos los tipos (las crías de Mitosis cuentan como Mitosis; las crías de jefes no cuentan)
function statKill(q){
 const k=q.k==='mitosisMini'?'mitosis':q.k;
 if(k==='brood'||k==='mspider')return;
 stats.kinds[k]=(stats.kinds[k]||0)+1;
 if(ENEMIES[k]&&ENEMIES[k].boss&&!twinLeft(q))stats.bossKills++;
}
// Partículas rojas muy sutiles que flotan despacio hacia arriba, con parpadeo suave
function drawOverEmbers(T,a){
 ctx.save();
 for(let i=0;i<46;i++){
  const s1=((i*9301+49297)%233280)/233280,s2=((i*7919+13)%1000)/1000,s3=((i*104729+7)%997)/997;
  const sz=1.3+s2*2.4,x=wrapMod(s1*W+Math.sin(T*(0.3+s2*0.5)+i*1.7)*22,W),y=wrapMod(s3*H-T*(7+s2*16),H);
  const tw=0.55+0.45*Math.sin(T*(0.8+s3*1.4)+i*2.3),al=(0.07+0.2*s2)*tw*a;
  ctx.fillStyle='rgba(255,50,75,'+(al*0.28)+')';ctx.beginPath();ctx.arc(x,y,sz*2.6,0,7);ctx.fill(); // halo
  ctx.fillStyle='rgba(255,90,105,'+al+')';ctx.beginPath();ctx.arc(x,y,sz,0,7);ctx.fill();
 }
 ctx.restore();
}
// texto que se encoge hasta caber en maxW (devuelve el tamaño usado)
function fitFont(txt,maxW,sz,min){let s=sz;for(;;){ctx.font='bold '+s+'px system-ui';if(s<=min||ctx.measureText(txt).width<=maxW)return s;s-=1}}
const fmtN=n=>Math.round(n).toLocaleString('es-AR');
function drawOver(){
 const T=overT,st=stats,c=CHARS[charId],a=ap(T/0.5),rr=runRec,gold=!!(rr&&rr.any);
 ctx.fillStyle='rgba(6,2,9,'+0.82*a+')';ctx.fillRect(0,0,W,H);
 let g=ctx.createRadialGradient(W/2,H/2,160,W/2,H/2,640);g.addColorStop(0,'rgba(120,0,20,0)');g.addColorStop(1,'rgba(110,0,20,'+0.6*a+')');
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 drawOverEmbers(T,a); // partículas rojas sutiles
 const tp=ap(T/0.55),sc=tp<1?3.2-2.2*easeBack(tp):1,gi=T<0.9?1-T/0.9:((T%2.4)<0.13?0.7:0);
 ctx.save();ctx.globalAlpha=ap(T/0.25);ctx.translate(W/2,98);ctx.scale(sc,sc);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 88px system-ui';
 if(gi>0.02){
  ctx.fillStyle='rgba(255,40,70,.85)';ctx.fillText('DERROTA',-10*gi-Math.random()*6*gi,Math.random()*4*gi);
  ctx.fillStyle='rgba(0,230,255,.7)';ctx.fillText('DERROTA',10*gi+Math.random()*6*gi,-Math.random()*4*gi);
 }
 ctx.shadowColor='rgba(255,40,60,.7)';ctx.shadowBlur=26;
 const tg=ctx.createLinearGradient(0,-44,0,44);tg.addColorStop(0,'#fff');tg.addColorStop(1,'#ff4d5e');ctx.fillStyle=tg;ctx.fillText('DERROTA',0,0);ctx.shadowBlur=0;
 if(gi>0.2)for(let i=0;i<3;i++){
  const y0=-44+Math.random()*70,h0=6+Math.random()*14;
  ctx.save();ctx.beginPath();ctx.rect(-300,y0,600,h0);ctx.clip();ctx.fillStyle=i%2?'#00e6ff':'#fff';ctx.fillText('DERROTA',(Math.random()-0.5)*50*gi,0);ctx.restore();
 }
 ctx.restore();
 // subtitulo o insignia de record con destello dorado
 ctx.textAlign='center';ctx.textBaseline='middle';
 if(gold){
  const bp=ap((T-0.85)/0.4),s=easeBack(bp),fl=ap((T-0.85)/0.9);
  if(fl>0&&fl<1){const q=(1-fl)*(1-fl);const fg=ctx.createRadialGradient(W/2,156,10,W/2,156,520);fg.addColorStop(0,'rgba(255,230,140,'+0.65*q+')');fg.addColorStop(0.4,'rgba(255,190,60,'+0.25*q+')');fg.addColorStop(1,'rgba(255,170,0,0)');ctx.fillStyle=fg;ctx.fillRect(0,0,W,H)}
  if(bp>0){
   ctx.save();ctx.beginPath();ctx.rect(0,0,W,176);ctx.clip();ctx.translate(W/2,156);ctx.rotate(T*0.3);ctx.globalAlpha=0.13*bp;ctx.fillStyle='#ffd54a';for(let i=0;i<12;i++){ctx.rotate(Math.PI/6);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(460,-16);ctx.lineTo(460,16);ctx.closePath();ctx.fill()}ctx.restore();
   ctx.save();ctx.translate(W/2,156);ctx.scale(s,s);
   ctx.beginPath();ctx.roundRect(-150,-16,300,32,16);
   const bg=ctx.createLinearGradient(0,-16,0,16);bg.addColorStop(0,'#ffe27a');bg.addColorStop(1,'#d99a14');
   ctx.shadowColor='rgba(255,200,60,.8)';ctx.shadowBlur=22+8*Math.sin(T*5);ctx.fillStyle=bg;ctx.fill();ctx.shadowBlur=0;
   ctx.save();ctx.clip();const sx=((T*1.1)%1.6)*420-250;ctx.fillStyle='rgba(255,255,255,.55)';ctx.transform(1,0,-0.4,1,0,0);ctx.fillRect(sx,-20,36,40);ctx.restore();
   ctx.strokeStyle='#fff3b0';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(-150,-16,300,32,16);ctx.stroke();
   ctx.fillStyle='#4a2c00';ctx.font='bold 17px system-ui';ctx.fillText('★  ¡NUEVO RÉCORD!  ★',0,1);
   ctx.restore();
   for(let i=0;i<14;i++){const ang=i*2.399+0.5,rad=130+(i%4)*22,tw=Math.max(0,Math.sin(T*4+i*1.7));star4(W/2+Math.cos(ang)*rad*1.25,156+Math.sin(ang)*rad*0.22+((i%3)-1)*8,4+tw*7,tw*bp)}
  }
 }else{
  ctx.globalAlpha=ap((T-0.5)/0.3);ctx.font='15px system-ui';ctx.fillStyle='#b9a8b4';
  ctx.fillText(c.name.toUpperCase()+'  ·  '+(mode==='test'?'ZONA DE PRUEBAS':mode==='defense'?'DEFENSA  ·  OLEADA '+wave:(plus?'SUPERVIVENCIA +':team?'SUPERVIVENCIA EN EQUIPO':'SUPERVIVENCIA')+'  ·  OLEADA '+wave),W/2,156);ctx.globalAlpha=1;
 }

 // estadisticas
 const cu=easeOut(ap((T-0.8)/1)),A0=ap((T-0.55)/0.3),A1=ap((T-0.7)/0.3),GOLD='#ffd54a';
 const LX=105,LW=330,RX=495,RW=360; // dos paneles con 60 px de aire entre ellos
 // --- datos de la partida ---
 const kinds=Object.keys(st.kinds||{}).filter(k=>st.kinds[k]>0).sort((p,q)=>st.kinds[q]-st.kinds[p]); // solo lo que mataste, de más a menos
 const topK=kinds[0],totK=kinds.reduce((s,k)=>s+st.kinds[k],0);
 const L=lvOf(charId),lvUp=L.lv-runLv0,noHit=st.dmgTaken<=0;
 const dn=k=>DNAMES[k]||k;
 // --- panel izquierdo: 6 estadísticas ---
 ctx.save();ctx.globalAlpha=A0;ctx.translate(0,(1-A0)*20);
 card(LX,180,LW,298,16,0.07);
 ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#8d8794';ctx.font='bold 11px system-ui';ctx.fillText('ESTADÍSTICAS',LX+22,200);
 ctx.textAlign='right';ctx.fillStyle='#fff';ctx.font='bold 13px system-ui';ctx.fillText(fmtTime(time*cu)+'  ·  '+fmtN(score*cu)+' pts',LX+LW-22,200);
 ctx.strokeStyle='rgba(255,255,255,.07)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(LX+165,222);ctx.lineTo(LX+165,455);ctx.stroke();
 const cells=[
  ['DAÑO TOTAL',fmtN(st.dmgDealt*cu),'#fff','infligido a enemigos',false,null],
  ['DAÑO RECIBIDO',fmtN(st.dmgTaken*cu),st.dmgTaken>0?'#ff8a8a':'#fff','vida perdida',false,null],
  ['ENEMIGO MÁS ELIMINADO',topK?dn(topK):'—','#fff',topK?'×'+fmtN(st.kinds[topK]*cu)+' bajas':'sin bajas',false,topK?ENEMIES[topK]&&ENEMIES[topK].color:null],
  ['TIEMPO SIN RECIBIR DAÑO',fmtTime(st.noHitBest*cu),noHit?GOLD:'#fff',noHit?'¡partida entera sin daño!':'mejor racha',noHit,null],
  ['JEFES DERROTADOS',String(Math.round(st.bossKills*cu)),st.bossKills>0?GOLD:'#fff',st.bossKills>0?(st.bossKills===1?'jefe caído':'jefes caídos'):'ninguno',st.bossKills>0,null],
  ['NIVEL MÁXIMO','NIV '+L.lv,lvUp>0||L.max?GOLD:'#fff',lvUp>0?'+'+lvUp+(lvUp===1?' nivel':' niveles')+' esta partida':L.max?'nivel máximo':'sin subir de nivel',lvUp>0||L.max,null]];
 cells.forEach((q,i)=>{const x=LX+22+(i%2)*160,y=216+(i>>1)*82,mw=134;
  ctx.fillStyle=q[4]?GOLD:c.color;ctx.fillRect(x,y-4,22,3);
  ctx.textAlign='left';ctx.textBaseline='middle';
  ctx.fillStyle='#8d8794';ctx.font='bold 10px system-ui';
  let lb=q[0];while(lb.length>8&&ctx.measureText(lb).width>mw+14)lb=lb.slice(0,-1); // por si una etiqueta larga no cabe
  ctx.fillText(lb===q[0]?lb:lb.trimEnd()+'…',x,y+10);
  const fs=fitFont(q[1],q[5]?mw-16:mw,26,13);
  if(q[4]){ctx.save();ctx.shadowColor='rgba(255,200,60,.7)';ctx.shadowBlur=12}
  ctx.fillStyle=q[2];ctx.textAlign='left';ctx.fillText(q[1],x+(q[5]?16:0),y+36);
  if(q[4])ctx.restore();
  if(q[5]){ctx.fillStyle=q[5];ctx.beginPath();ctx.arc(x+6,y+36,6,0,7);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1.5;ctx.stroke()}
  ctx.fillStyle=q[4]?GOLD:'#7a7482';ctx.font=(q[4]?'bold ':'')+'11px system-ui';ctx.fillText(q[3],x,y+58)});
 if(coinsRun){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 12px system-ui';ctx.fillStyle='#ffd54a';ctx.fillText('● '+runCoins+(runCoins===1?' moneda':' monedas')+'  ·  total '+coinTxt(),LX+LW/2,466)}
 ctx.restore();
 // --- panel derecho: SOLO los enemigos que eliminaste (al pasar el mouse sale el % de cada tipo) ---
 ctx.save();ctx.globalAlpha=A1;ctx.translate(0,(1-A1)*20);
 card(RX,180,RW,298,16,0.07);
 ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#8d8794';ctx.font='bold 11px system-ui';ctx.fillText('ENEMIGOS ELIMINADOS',RX+22,200);
 ctx.textAlign='right';ctx.fillStyle='#fff';ctx.font='bold 13px system-ui';ctx.fillText('Total '+kills,RX+RW-22,200);
 if(!kinds.length){ctx.textAlign='center';ctx.fillStyle='#6f6a78';ctx.font='bold 15px system-ui';ctx.fillText('Sin bajas esta vez',RX+RW/2,330)}
 else{
  const shown=kinds.slice(0,OVER_ROWS),extra=kinds.length-shown.length,mx=st.kinds[kinds[0]],pitch=Math.min(34,(extra?232:250)/shown.length),canHover=A1>=1&&T>0.8;
  shown.forEach((k,i)=>{const y=212+i*pitch,n=st.kinds[k],col=ENEMIES[k]?ENEMIES[k].color:'#aaa',hov=canHover&&inR({x:RX+8,y:y-3,w:RW-16,h:pitch});
   const my=y+(pitch-19.5)/2; // centra el contenido de la fila (19,5 px) en su alto
   if(hov){ctx.fillStyle='rgba(255,255,255,.08)';ctx.beginPath();ctx.roundRect(RX+8,y-1,RW-16,pitch-2,8);ctx.fill()}
   ctx.fillStyle=col;ctx.beginPath();ctx.arc(RX+32,my+8.5,7.5,0,7);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1.5;ctx.stroke();
   ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='bold 13px system-ui';ctx.fillText(dn(k),RX+50,my+8.5);
   ctx.textAlign='right';ctx.fillStyle='#fff';ctx.font='bold 18px system-ui';const ns=String(Math.round(n*cu));ctx.fillText(ns,RX+RW-22,my+8.5);
   bar(RX+50,my+17.5,RW-72,4,n/mx*cu,col);
   if(hov){const pt=(totK?n/totK*100:0).toFixed(1)+'%';ctx.font='bold 18px system-ui';const nw=ctx.measureText(ns).width;ctx.font='bold 12px system-ui';const pw=ctx.measureText(pt).width+14,px=RX+RW-22-nw-10-pw;
    ctx.fillStyle='rgba(185,160,255,.2)';ctx.beginPath();ctx.roundRect(px,my-0.5,pw,18,9);ctx.fill();
    ctx.textAlign='center';ctx.fillStyle='#e4d9ff';ctx.fillText(pt,px+pw/2,my+9)}});
  if(extra>0){ctx.textAlign='center';ctx.fillStyle='#7a7482';ctx.font='bold 11px system-ui';ctx.fillText('+'+extra+(extra===1?' tipo más':' tipos más'),RX+RW/2,212+shown.length*pitch+8)}
 }
 if(trRun){const d=Math.round(trRun.d*cu),tx=RX+RW/2,ty=468,col=trRun.d>0?'#7dffb0':trRun.d<0?'#ff8a8a':'#9aa3b2',txt=(trRun.d>0?'+':trRun.d<0?'−':'± ')+Math.abs(d)+(Math.abs(trRun.d)===1?' trofeo':' trofeos')+'  ·  '+c.name+' '+trRun.after;
  ctx.font='bold 12px system-ui';const tw=ctx.measureText(txt).width;drawTrophyCup(tx-tw/2-14,ty,0.5);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=col;ctx.fillText(txt,tx+10,ty+1)}
 ctx.restore();
 const A2=ap((T-1)/0.3);
 pill(BTN_RETRY,'JUGAR DE NUEVO',c.color,true,18,A2);pill(BTN_CHANGE,'CAMBIAR PERSONAJE',c.color,false,16,A2);
 if(!cfg.touch)keyHints(574,A2);
 ctx.globalAlpha=1;ctx.textBaseline='alphabetic';
}
