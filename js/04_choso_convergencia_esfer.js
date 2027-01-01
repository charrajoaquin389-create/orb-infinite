// ---- CHOSO: Convergencia (esfera de sangre, medidor de sangre) y ESTALLIDO ESCARLATA (ulti) ----
function chShoot(){ // Convergencia: esfera básica. La sangre que gana al impactar se gasta en Sangre Perforante [2]
 const ch=player.ch,V=CHARS.choso.conv,a=player.ang;
 ch.kick=0.1;stats.shots++;sfxBloodShot(false);
 bullets.push({x:player.x+Math.cos(a)*player.r,y:player.y+Math.sin(a)*player.r,vx:Math.cos(a)*V.speed,vy:Math.sin(a)*V.speed,life:V.range/V.speed,dmg:V.dmg,r:V.r,color:'#c4122e',bl:1,big:false,ang:a,hs:new Set(),pc:0});
}
function chHit(b){ // impacto de una esfera: carga el medidor de sangre (poco: C.conv.gain) y la ulti (los picos de la ulti no cargan nada)
 const ch=player.ch;if(!ch||b.sp)return;const C=CHARS.choso,L=player.ul;
 sfxBloodHit();
 if(!ch.full&&!ch.cs){ch.bl=Math.min(C.conv.hits,ch.bl+C.conv.gain);if(ch.bl>=C.conv.hits-1e-6){ch.bl=C.conv.hits;ch.full=true;ch.fl=0.45;sfxBloodFull();rings.push({x:player.x,y:player.y,t:0,max:0.4,r0:player.r,r1:player.r+46,col:'255,70,95',w:4})}}
 if(L&&!ch.orb)L.charge=Math.min(C.ult.max,L.charge+C.ult.perHit);
}
// ---- Sangre Perforante (habilidad 2): mantén [2] para cargar (gasta sangre del medidor, Choso va más lento) y suelta para disparar un rayo recto, veloz y largo que atraviesa a todos los enemigos ----
function sfxBPStart(){if(!sfxOk('bps',120))return;sfxTone(140,260,0.25,0.14,'sine');sfxHiss('lowpass',1200,400,0.2,0.1,0.8)} // empieza a cargar
function sfxBPTick(p){if(!sfxOk('bpt',70))return;const f=220+p*700;sfxTone(f,f*1.15,0.09,0.05,'triangle')} // carga: tono que sube con la energía
function sfxBPFire(p){if(!sfxOk('bpf',100))return;sfxTone(1500+p*500,160,0.3,0.2,'sawtooth');sfxHiss('highpass',2500,9000,0.28,0.2,1);sfxTone(100,45,0.5,0.24,'sine');sfxTone(700,2400,0.12,0.06,'square')} // disparo: chasquido agudo y golpe grave
function sfxBPEmpty(){if(!sfxOk('bpe',200))return;sfxTone(150,90,0.16,0.1,'square')} // sin sangre suficiente
function chHeld(){return tj.cid>=0||(!!keys.Digit2&&!tj.o2)} // [2] mantenida (tecla o dedo sobre el botón táctil)
const chBPMinT=()=>{const B=CHARS.choso.bp;return B.tMax*B.min/B.use}; // carga mínima para disparar: la que gasta B.min de sangre
function chBPDmg(ch){const B=CHARS.choso.bp,t0=chBPMinT();return B.dmgMin+(B.dmgMax-B.dmgMin)*Math.max(0,Math.min(1,(ch.cg-t0)/(B.tMax-t0)))} // 18 con la carga mínima → 40 con la completa
function chFire(){
 const ch=player.ch,B=CHARS.choso.bp,p=Math.min(1,ch.cg/B.tMax),a=player.ang,ux=Math.cos(a),uy=Math.sin(a),x0=player.x+ux*player.r*0.6,y0=player.y+uy*player.r*0.6;
 let L=B.range;for(let d=0;d<=B.range;d+=8)if(solidAt(x0+ux*d,y0+uy*d)){L=Math.max(0,d-8);break} // las paredes lo detienen; los enemigos no
 ch.beams.push({x:x0,y:y0,a,ux,uy,len:0,max:L,hs:new Set(),dmg:chBPDmg(ch),w:B.w*(0.75+0.5*p),p,age:0,fade:0,done:false});
 ch.kick=0.2;ch.fl=0.2;stats.shots++;shake=Math.max(shake,4+6*p);sfxBPFire(p);
 player.vx-=ux*140*(0.4+p);player.vy-=uy*140*(0.4+p); // pequeño retroceso
 rings.push({x:x0,y:y0,t:0,max:0.3,r0:10,r1:50+30*p,col:'255,70,95',w:5});burst(x0,y0,'#ff4d67',8+Math.round(8*p));burst(x0,y0,'#5e0614',6);
}
function chBeamSweep(b,h0,h1){ // la punta del rayo avanza de h0 a h1: golpea (1 vez) a todo enemigo que roce ese tramo; el Devorador absorbiendo sí lo detiene
 const C=CHARS.choso,ch=player.ch,list=[];
 for(const e of enemies){
  if(!e.health.alive||b.hs.has(e))continue;
  const dx=e.x-b.x,dy=e.y-b.y,s=dx*b.ux+dy*b.uy,sc=Math.max(h0,Math.min(h1,s)),px=dx-b.ux*sc,py=dy-b.uy*sc,dd=Math.hypot(px,py);
  const abs=e.t.devo&&e.bo&&e.bo.dv&&e.bo.dv.phase>=3&&e.bo.dv.mode==='abs';
  if(dd<(abs?e.r*DV.aR:e.r)+b.w)list.push({e,s:sc,abs});
 }
 if(!list.length)return;list.sort((m,n)=>m.s-n.s);let any=false;
 for(const q of list){
  const e=q.e;b.hs.add(e);
  if(q.abs){const dv=e.bo.dv;if(dv.stored<DV.aCap)dv.stored++;burst(b.x+b.ux*q.s,b.y+b.uy*q.s,'#e9d5ff',6);b.max=q.s;b.len=q.s;b.done=true;break} // absorbido: el rayo termina ahí
  const d=e.health.damage(b.dmg);
  if(d>0){any=true;if((b.pn=(b.pn||0)+1)>=ACH_CH_N)achUnlock('atraviesa');stats.hits++;sfxBloodHit();addDmg(e.x,e.y-e.r*0.4,d,'#ff6b82');burst(e.x,e.y,'#c4122e',7);burst(e.x,e.y,'#ff9aa8',3);
   rings.push({x:e.x,y:e.y,t:0,max:0.25,r0:6,r1:e.r+26,col:'255,90,115',w:3});
   if(player.ul&&!ch.orb)player.ul.charge=Math.min(C.ult.max,player.ul.charge+C.ult.perHit)} // acertar también carga la ulti (pero no da sangre)
 }
 if(any){hitStop=Math.max(hitStop,0.035);shake=Math.max(shake,3+4*b.p)}
}
function chBPUpdate(dt,ch){
 const C=CHARS.choso,B=C.bp,k=chHeld(),rise=k&&!ch.p2;ch.p2=k;
 if(!ch.cs){
  if(rise&&ch.cr<=0){
   if(ch.fm)ch.nb=0;else if(ch.bl>=B.min){ch.cs=true;ch.cg=0;ch.tk=0;ch.full=false;sfxBPStart();rings.push({x:player.x,y:player.y,t:0,max:0.3,r0:player.r+30,r1:player.r+6,col:'255,70,95',w:3})}
   else{ch.nb=0.5;sfxBPEmpty()} // sin sangre suficiente: destello rojo en el medidor
  }
 }else{
  const need=B.use/B.tMax*dt; // sangre que cuesta este instante de carga
  if(ch.cg<B.tMax&&ch.bl>0){const f=Math.min(1,ch.bl/need);ch.bl=Math.max(0,ch.bl-need*f);ch.cg=Math.min(B.tMax,ch.cg+dt*f)} // si se acaba la sangre, la carga se queda donde está
  ch.full=false;ch.tk-=dt;
  const p=ch.cg/B.tMax;
  if(ch.tk<=0){ch.tk=0.1;sfxBPTick(p)}
  if(parts.length<150*Q.p&&Math.random()<dt*(18+30*p)){const ang=Math.random()*6.283,d=player.r+26+Math.random()*16,m=0.22;parts.push({x:player.x+Math.cos(ang)*d,y:player.y+Math.sin(ang)*d,vx:-Math.cos(ang)*d/m,vy:-Math.sin(ang)*d/m,t:m,max:m,color:Math.random()<0.5?'#ff4d67':'#8f0a1e',s:2+Math.random()*2.5})} // gotas que convergen hacia Choso
  if(!k&&(ch.cg>=chBPMinT()-1e-3||ch.bl<=0)){chFire();ch.cs=false;ch.cg=0;ch.cr=B.recover} // si soltás antes, sigue cargando hasta el mínimo y sale solo (spamear no rinde más)
 }
 player.speed=C.speed*(ch.cs?B.slow:1); // durante la carga se mueve mucho más lento
 for(let i=ch.beams.length-1;i>=0;i--){
  const b=ch.beams[i];b.age+=dt;
  if(!b.done){const h0=b.len,h1=Math.min(b.max,h0+B.speed*dt);chBeamSweep(b,h0,h1);if(!b.done){b.len=h1;if(h1>=b.max)b.done=true;
    if(parts.length<150*Q.p){const m=0.28;parts.push({x:b.x+b.ux*h1+(Math.random()-0.5)*10,y:b.y+b.uy*h1+(Math.random()-0.5)*10,vx:(Math.random()-0.5)*90-b.ux*40,vy:(Math.random()-0.5)*90-b.uy*40,t:m,max:m,color:Math.random()<0.5?'#ff4d67':'#8f0a1e',s:2+Math.random()*2.5})}}} // chispas de sangre en la punta
  else{b.fade+=dt;if(b.fade>=0.3)ch.beams.splice(i,1)}
 }
}
// ---- ESTALLIDO ESCARLATA: animación de formación. El mundo va a cámara lenta y lazos de sangre aleatorios giran alrededor de Choso y se meten en la bola, que crece y echa los picos poco a poco; al terminar se lanza ----
const CH_FORM={T:1.7,slow:0.4,sz:0.85,off:32,ropes:30,spikes:14}; // T: duración REAL (s) · slow: velocidad del mundo mientras se forma (x0.4) · sz: tamaño con el que sale la bola (0..1) · off: distancia al frente de Choso · ropes: máx. de lazos a la vez · spikes: picos de la bola
function sfxChForm0(){if(!sfxOk('cf0',300))return;sfxTone(70,38,1.2,0.22,'sine');sfxHiss('lowpass',1000,180,1.0,0.14,0.8);sfxTone(300,120,0.5,0.06,'triangle')} // el tiempo se frena: golpe grave
function sfxChFormTick(g){if(!sfxOk('cft',60))return;const f=110+g*430;sfxTone(f,f*1.2,0.12,0.045,'triangle');if(Math.random()<0.6)sfxHiss('bandpass',900+g*2200,500+g*1500,0.1,0.07,1.8)} // lazos: tono que sube + chasquidos húmedos
function sfxChFormEnd(){if(!sfxOk('cfe',300))return;sfxTone(180,1100,0.18,0.1,'sawtooth');sfxHiss('highpass',2000,9000,0.22,0.16,1);sfxTone(90,50,0.4,0.2,'sine')} // la bola queda formada
function chFormPos(){const a=player.ang,d=player.r+CH_FORM.off;return[player.x+Math.cos(a)*d,player.y+Math.sin(a)*d]} // la bola se forma justo delante de Choso
function chCast(){ // empieza la formación; chLaunch() lanza la bola cuando termina
 const ch=player.ch,F=CH_FORM,fm=ch.fm={t:0,sc:1,next:0,tk:0,pulse:0,ropes:[],sp:[]};
 for(let i=0;i<F.spikes;i++)fm.sp.push({a:i/F.spikes*6.283185+(Math.random()-0.5)*0.3,st:0.25+0.55*Math.random(),l:0.8+0.4*Math.random()}); // cada pico brota en un momento al azar
 sfxChForm0();rings.push({x:player.x,y:player.y,t:0,max:0.5,r0:player.r,r1:130,col:'255,60,85',w:5});shake=Math.max(shake,3);
}
function chLaunch(){ // la bola ya formada sale disparada (fase 'fly' de siempre)
 const ch=player.ch,a=player.ang,p=chFormPos();
 ch.orb={x:p[0],y:p[1],a,t:0,ph:'fly',x0:p[0],y0:p[1],acc:0,bt:0,sz:CH_FORM.sz};
 sfxBloodUlt();shake=Math.max(shake,6);burst(p[0],p[1],'#c4122e',16);
 rings.push({x:player.x,y:player.y,t:0,max:0.45,r0:player.r,r1:90,col:'255,60,85',w:6});
}
function chRopeNew(fm){ // un lazo: espiral aleatoria alrededor de Choso que acaba metiéndose en la bola
 const dur=Math.min(0.45+Math.random()*0.35,CH_FORM.T-0.1-fm.t); // todos llegan a la bola antes de que acabe la formación
 fm.ropes.push({a0:Math.random()*6.283185,dir:Math.random()<0.5?1:-1,R0:120+Math.random()*140,turns:2.2+Math.random()*3,dur:Math.max(0.25,dur),len:0.34+Math.random()*0.16,w:3.2+Math.random()*4,t:0,wob:Math.random()*20,sh:Math.random(),hit:false});
}
function chRopePt(r,u,cx,cy,t){ // punto del lazo (u 0..1): gira alrededor de Choso, baja hacia él y al final se mete en la bola
 u=Math.max(0,Math.min(1,u));
 const rad=30+r.R0*Math.pow(1-u,1.25),th=r.a0+r.dir*r.turns*u,sx=player.x+Math.cos(th)*rad,sy=player.y+Math.sin(th)*rad;
 let s=Math.max(0,Math.min(1,(u-0.55)/0.45));s=s*s*(3-2*s);
 const w=Math.sin(u*10+r.wob+t*7)*(1-u)*(1-u)*12*(r.sh<0.5?1:-1),nx=Math.cos(th+1.5708),ny=Math.sin(th+1.5708); // ondulación orgánica
 return[sx+(cx-sx)*s+nx*w,sy+(cy-sy)*s+ny*w];
}
function chFormUpdate(ch,rdt){ // rdt = tiempo REAL: la animación dura lo mismo aunque el mundo vaya lento
 const F=CH_FORM,fm=ch.fm;fm.t+=rdt;const g=Math.min(1,fm.t/F.T),c=chFormPos();
 fm.sc+=((fm.t<F.T-0.3?F.slow:1)-fm.sc)*Math.min(1,rdt*9); // el mundo se frena rápido y vuelve a su ritmo justo antes de lanzar
 if(fm.pulse>0)fm.pulse=Math.max(0,fm.pulse-rdt*4);
 fm.next-=rdt;
 if(fm.next<=0&&F.T-fm.t>0.3&&fm.ropes.length<F.ropes*Q.p){chRopeNew(fm);fm.next=(0.6+0.8*Math.random())/(7+26*g)} // cada vez más lazos
 for(let i=fm.ropes.length-1;i>=0;i--){
  const r=fm.ropes[i];r.t+=rdt;const U=r.t/r.dur;
  if(U>=1&&!r.hit){r.hit=true;fm.pulse=1;if(parts.length<150*Q.p)burst(c[0],c[1],Math.random()<0.5?'#ff4d67':'#8f0a1e',2)} // el lazo llega a la bola: late
  if(U>=1+r.len)fm.ropes.splice(i,1);
 }
 fm.tk-=rdt;if(fm.tk<=0){fm.tk=0.11;sfxChFormTick(g)}
 if(g>=1){ // lista: destello y lanzamiento
  rings.push({x:c[0],y:c[1],t:0,max:0.5,r0:10,r1:150,col:'255,60,85',w:6});rings.push({x:player.x,y:player.y,t:0,max:0.35,r0:player.r,r1:player.r+60,col:'255,160,175',w:3});
  burst(c[0],c[1],'#ff4d67',18);sfxChFormEnd();shake=Math.max(shake,7);ch.fm=null;chLaunch();
 }
}
function updateChoso(dt,rdt){
 const ch=player.ch;if(!ch)return;const C=CHARS.choso,V=C.conv,U=C.ult,L=player.ul;
 if(ch.fl>0)ch.fl-=dt;if(ch.kick>0)ch.kick-=dt;ch.rd+=dt;if(ch.nb>0)ch.nb-=dt;if(ch.cr>0)ch.cr-=dt;
 chBPUpdate(dt,ch); // Sangre Perforante [2]
 if(mouse.down&&cooldown<=0&&!ch.cs){chShoot();cooldown=1/V.rate} // mientras carga no dispara esferas
 if(!ch.orb&&!ch.fm&&L.charge>=U.max&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight)){L.charge=0;chCast()}
 if(ch.fm)chFormUpdate(ch,rdt===undefined?dt:rdt);
 const o=ch.orb;if(!o)return;
 o.t+=dt;
 if(o.ph==='fly'){ // avanza un poco, frenando
  const p=Math.min(1,o.t/U.flyT),d=U.dist*(1-Math.pow(1-p,2.2)),nx=o.x0+Math.cos(o.a)*d,ny=o.y0+Math.sin(o.a)*d;
  if(solidAt(nx,ny)){o.ph='burst';o.t=0;sfxBloodBurst()}else{o.x=nx;o.y=ny}
  o.sz=CH_FORM.sz+(1-CH_FORM.sz)*p; // sale con el tamaño con el que terminó la formación
  if(Math.random()<dt*40&&parts.length<150*Q.p){const m=0.3+Math.random()*0.2;parts.push({x:o.x+(Math.random()-0.5)*14,y:o.y+(Math.random()-0.5)*14,vx:-Math.cos(o.a)*60+(Math.random()-0.5)*60,vy:-Math.sin(o.a)*60+(Math.random()-0.5)*60,t:m,max:m,color:Math.random()<0.5?'#c4122e':'#5e0614',s:2+Math.random()*2.5})}
  if(p>=1&&o.ph==='fly'){o.ph='burst';o.t=0;sfxBloodBurst();shake=Math.max(shake,8);rings.push({x:o.x,y:o.y,t:0,max:0.5,r0:10,r1:130,col:'255,60,85',w:6});rings.push({x:o.x,y:o.y,t:0,max:0.8,r0:10,r1:U.range*0.7,col:'160,10,30',w:3});burst(o.x,o.y,'#ff4d67',18);burst(o.x,o.y,'#5e0614',14)}
 }else if(o.ph==='burst'){ // suelta picos de sangre en direcciones al azar (360°)
  o.sz=1;o.acc+=dt*U.rate;
  while(o.acc>=1){o.acc-=1;const a=Math.random()*6.283185,sp=U.speed*(0.85+Math.random()*0.3);
   bullets.push({x:o.x+Math.cos(a)*18,y:o.y+Math.sin(a)*18,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:U.range/sp,dmg:U.dmg,r:U.sr,color:'#8f0a1e',bl:1,sp:true,mini:true,ang:a,hs:new Set(),pc:999});
   sfxBloodSpike();if(parts.length<150*Q.p)parts.push({x:o.x+Math.cos(a)*20,y:o.y+Math.sin(a)*20,vx:Math.cos(a)*90,vy:Math.sin(a)*90,t:0.3,max:0.3,color:'#ff4d67',s:3})}
  if(U.ring&&o.t>=(o.nr||0.1)){o.nr=(o.nr||0.1)+U.ringGap;const a0=Math.random()*6.283185; // Diluvio escarlata: anillo entero de picos
   for(let i=0;i<U.ring;i++){const a=a0+i/U.ring*6.283185,sp=U.speed*0.8;bullets.push({x:o.x+Math.cos(a)*18,y:o.y+Math.sin(a)*18,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:U.range/sp,dmg:U.dmg,r:U.sr,color:'#8f0a1e',bl:1,sp:true,mini:true,ang:a,hs:new Set(),pc:999})}
   rings.push({x:o.x,y:o.y,t:0,max:0.45,r0:20,r1:190,col:'255,90,115',w:6});burst(o.x,o.y,'#ff4d67',10);sfxBloodHit();shake=Math.max(shake,6)}
  if(o.t>=U.burstT){o.ph='end';o.t=0;rings.push({x:o.x,y:o.y,t:0,max:0.4,r0:30,r1:10,col:'255,60,85',w:4});burst(o.x,o.y,'#c4122e',20)}
 }else if(o.ph==='end'){o.sz=Math.max(0,1-o.t/0.3);if(o.t>=0.3)ch.orb=null}
}
function bloodOrb(e,alpha){ // jugador: esfera de sangre comprimida con gotas que orbitan; el anillo exterior es el medidor de sangre
 const t=performance.now()/1000,r=e.r,x=e.x,y=e.y,ch=player.ch,V=CHARS.choso.conv,p=ch?ch.bl/V.hits:0,full=ch&&ch.full,pu=0.5+0.5*Math.sin(t*(full?9:3));
 ctx.globalAlpha=alpha;
 ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.ellipse(x+2,y+r*0.78,r*0.92,r*0.38,0,0,7);ctx.fill();
 let g=ctx.createRadialGradient(x,y,r*0.6,x,y,r*2.3);g.addColorStop(0,'rgba(200,20,45,'+(0.28+0.22*p+(full?0.15*pu:0))+')');g.addColorStop(1,'rgba(200,20,45,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*2.3,0,7);ctx.fill();
 if(ch&&ch.cs){const cp=ch.cg/CHARS.choso.bp.tMax,k2=(t*2.4)%1; // cargando Sangre Perforante: aura que se concentra y anillo que converge
  ctx.fillStyle='rgba(255,60,90,'+(0.15+0.25*cp)+')';ctx.beginPath();ctx.arc(x,y,r*(1.9+0.5*cp),0,7);ctx.fill();
  ctx.strokeStyle='rgba(255,90,115,'+(0.55*(1-k2))+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r*(2.7-1.5*k2),0,7);ctx.stroke()}
 const nd=3+Math.round(p*5); // gotas que orbitan: más cuanto más lleno el medidor
 for(let i=0;i<nd;i++){const a=t*(1.4+0.15*(i%3))+i*6.283/nd,rr=r*(1.45+0.1*Math.sin(t*2+i)),dr=2+1.4*((i*7)%3)/2;
  ctx.fillStyle=i%2?'#8f0a1e':'#e02040';ctx.beginPath();ctx.arc(x+Math.cos(a)*rr,y+Math.sin(a)*rr,dr,0,7);ctx.fill()}
 g=ctx.createRadialGradient(x-r*0.32,y-r*0.38,r*0.1,x,y,r);g.addColorStop(0,'#ff8a9b');g.addColorStop(0.35,'#d01836');g.addColorStop(0.8,'#7d0a1d');g.addColorStop(1,'#3a0610');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
 ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.clip();ctx.translate(x,y);ctx.rotate(t*0.6); // remolino de sangre dentro
 ctx.strokeStyle='rgba(255,120,140,.35)';ctx.lineWidth=1.6;for(let i=0;i<3;i++){ctx.rotate(2.0944);ctx.beginPath();ctx.arc(r*0.35,0,r*0.5,-0.6,2.3);ctx.stroke()}ctx.restore();
 ctx.strokeStyle='rgba(255,170,185,.85)';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(x,y,r-0.8,0,7);ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.65)';ctx.beginPath();ctx.ellipse(x-r*0.36,y-r*0.42,r*0.2,r*0.1,-0.7,0,7);ctx.fill();
 // medidor de sangre: anillo exterior
 ctx.lineCap='round';ctx.strokeStyle='rgba(20,0,6,.55)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,r+7,0,7);ctx.stroke();
 if(p>0){ctx.strokeStyle=full?'rgba(255,'+Math.round(80+80*pu)+',110,1)':'#e02040';ctx.lineWidth=full?5:3.4;ctx.beginPath();ctx.arc(x,y,r+7,-1.5708,-1.5708+6.283185*p);ctx.stroke()}
 if(full){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(255,60,90,'+(0.3+0.3*pu)+')';ctx.lineWidth=9;ctx.beginPath();ctx.arc(x,y,r+7,0,7);ctx.stroke();ctx.restore()}
 ctx.lineCap='butt';
 const hf=e.health&&e.health.hitAt?1-(performance.now()-e.health.hitAt)/110:0;
 if(hf>0){ctx.fillStyle='rgba(255,255,255,'+0.75*hf+')';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
 if(ch&&ch.fl>0){ctx.fillStyle='rgba(255,200,210,'+ch.fl*1.5+')';ctx.beginPath();ctx.arc(x,y,r+4,0,7);ctx.fill()}
 ctx.font='bold '+(r>24?16:r>15?13:11)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 const tx=Math.ceil(e.health.hp);ctx.lineWidth=3;ctx.strokeStyle='rgba(60,0,10,.9)';ctx.strokeText(tx,x,y+1);ctx.fillStyle='#fff';ctx.fillText(tx,x,y+1);
 ctx.globalAlpha=1;
}
function drawBloodBullet(b){
 const sp=Math.hypot(b.vx,b.vy)||1,ux=b.vx/sp,uy=b.vy/sp;
 if(b.sp){ // pico de sangre
  ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.ang);
  ctx.strokeStyle='rgba(200,15,45,.35)';ctx.lineWidth=b.r*1.2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-b.r*5,0);ctx.stroke();
  ctx.beginPath();ctx.moveTo(b.r*3.4,0);ctx.lineTo(-b.r*0.8,-b.r*0.9);ctx.lineTo(-b.r*2.2,0);ctx.lineTo(-b.r*0.8,b.r*0.9);ctx.closePath();
  ctx.fillStyle='#9c0c22';ctx.fill();ctx.strokeStyle='#ff6b82';ctx.lineWidth=1.2;ctx.stroke();
  ctx.fillStyle='rgba(255,170,185,.6)';ctx.beginPath();ctx.moveTo(b.r*3.4,0);ctx.lineTo(-b.r*0.8,-b.r*0.9);ctx.lineTo(-b.r*0.6,0);ctx.closePath();ctx.fill();
  ctx.restore();return}
 const R=b.r;
 ctx.strokeStyle='rgba(190,15,40,.4)';ctx.lineWidth=R*1.5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x-ux*R*3.2,b.y-uy*R*3.2);ctx.stroke();ctx.lineCap='butt';
 const g=ctx.createRadialGradient(b.x,b.y,R*0.3,b.x,b.y,R*2.4);g.addColorStop(0,'rgba(230,30,60,.5)');g.addColorStop(1,'rgba(230,30,60,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(b.x,b.y,R*2.4,0,7);ctx.fill();
 const g2=ctx.createRadialGradient(b.x-R*0.3,b.y-R*0.3,R*0.1,b.x,b.y,R);g2.addColorStop(0,'#ff9aa8');g2.addColorStop(0.5,'#d01836');g2.addColorStop(1,'#5e0614');
 ctx.fillStyle=g2;ctx.beginPath();ctx.arc(b.x,b.y,R,0,7);ctx.fill();
 ctx.strokeStyle=b.big?'#ffd6dc':'rgba(255,150,165,.8)';ctx.lineWidth=b.big?2:1.2;ctx.stroke();
 if(b.big){ctx.save();ctx.translate(b.x,b.y);ctx.rotate(performance.now()/200);ctx.strokeStyle='rgba(255,90,115,.8)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,R*1.55,0.3,2.2);ctx.stroke();ctx.beginPath();ctx.arc(0,0,R*1.55,3.4,5.3);ctx.stroke();ctx.restore()}
}
function drawChUnder(){ // esfera de la ulti: crece al avanzar, late y suelta espinas al abrirse
 const ch=player&&player.ch,o=ch&&ch.orb;if(!o)return;
 const t=performance.now()/1000,U=CHARS.choso.ult,sz=o.sz,R=26*sz*(o.ph==='burst'?1+0.1*Math.sin(t*20):1),x=o.x,y=o.y;
 ctx.save();
 let g=ctx.createRadialGradient(x,y,R*0.4,x,y,R*3.4);g.addColorStop(0,'rgba(220,20,50,.45)');g.addColorStop(1,'rgba(220,20,50,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,R*3.4,0,7);ctx.fill();
 if(o.ph==='burst'){ // espinas radiales que giran
  ctx.save();ctx.translate(x,y);ctx.rotate(t*1.8);const N=U.spines||14,sk=U.spineK||1;
  for(let i=0;i<N;i++){ctx.rotate(6.283185/N);const L=R*(1.55+0.5*Math.sin(t*9+i*2.1))*sk;ctx.fillStyle=i%2?'#8f0a1e':'#e02040';ctx.beginPath();ctx.moveTo(R*0.9,-R*0.16*sk);ctx.lineTo(R+L*0.7,0);ctx.lineTo(R*0.9,R*0.16*sk);ctx.closePath();ctx.fill()}
  ctx.restore();
  const k=Math.min(1,o.t/0.3);ctx.strokeStyle='rgba(255,70,100,'+0.35*(0.5+0.5*Math.sin(t*8))+')';ctx.lineWidth=2;ctx.setLineDash([8,10]);ctx.lineDashOffset=-t*40;ctx.beginPath();ctx.arc(x,y,U.range*0.55*k,0,7);ctx.stroke();ctx.setLineDash([]);
 }
 g=ctx.createRadialGradient(x-R*0.3,y-R*0.35,R*0.1,x,y,R);g.addColorStop(0,'#ffb0bc');g.addColorStop(0.3,'#e01c3c');g.addColorStop(0.75,'#7d0a1d');g.addColorStop(1,'#2a0409');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.fill();
 ctx.save();ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.clip();ctx.translate(x,y);ctx.rotate(t*2.4);ctx.strokeStyle='rgba(255,150,165,.45)';ctx.lineWidth=2.2;for(let i=0;i<3;i++){ctx.rotate(2.0944);ctx.beginPath();ctx.arc(R*0.4,0,R*0.55,-0.6,2.4);ctx.stroke()}ctx.restore();
 ctx.strokeStyle='rgba(255,190,200,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.ellipse(x-R*0.35,y-R*0.4,R*0.2,R*0.1,-0.7,0,7);ctx.fill();
 ctx.restore();
}
function drawChRope(r,cx,cy,t){ // lazo de sangre: cinta que se afina hacia la cola; punta brillante
 const U=r.t/r.dur,n=12;if(U<=0)return;let px=null,py=null;
 ctx.lineCap='round';
 for(let k=0;k<=n;k++){
  const u=U-r.len*k/n;if(u<0)break;
  const p=chRopePt(r,u,cx,cy,t);
  if(px!==null){
   const f=(k-0.5)/n,w=r.w*(1-0.82*f)*(0.55+0.45*Math.min(1,U*4)),a=Math.min(1,U*5)*(1-0.4*f);
   ctx.globalAlpha=0.55*a;ctx.strokeStyle='#6e0a1c';ctx.lineWidth=w*2;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(p[0],p[1]);ctx.stroke();
   ctx.globalAlpha=a;ctx.strokeStyle=r.sh<0.5?'#d01836':'#e8284a';ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(p[0],p[1]);ctx.stroke();
   if(k<=n*0.4){ctx.globalAlpha=0.7*a;ctx.strokeStyle='#ff9aa8';ctx.lineWidth=w*0.35;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(p[0],p[1]);ctx.stroke()}
  }
  px=p[0];py=p[1];
 }
 if(U<1){const h=chRopePt(r,U,cx,cy,t);ctx.globalAlpha=0.9;ctx.fillStyle='#ffd6dc';ctx.beginPath();ctx.arc(h[0],h[1],r.w*0.7,0,7);ctx.fill()} // gota en la punta
 ctx.globalAlpha=1;ctx.lineCap='butt';
}
function drawChForm(){ // formación de la bola de picos: aura, lazos de sangre y la bola que crece echando picos
 const ch=player.ch,fm=ch&&ch.fm;if(!fm)return;
 const F=CH_FORM,t=performance.now()/1000,g=Math.min(1,fm.t/F.T),c=chFormPos(),cx=c[0],cy=c[1];
 const sz=F.sz*Math.pow(g,0.85),R=26*sz*(1+0.14*fm.pulse);
 ctx.save();
 let gr=ctx.createRadialGradient(player.x,player.y,10,player.x,player.y,180);gr.addColorStop(0,'rgba(190,15,40,'+0.38*Math.min(1,g*3)+')');gr.addColorStop(1,'rgba(190,15,40,0)');
 ctx.fillStyle=gr;ctx.beginPath();ctx.arc(player.x,player.y,180,0,7);ctx.fill(); // el aire alrededor de Choso se tiñe de rojo
 for(const r of fm.ropes)drawChRope(r,cx,cy,t);
 if(R>0.6){
  gr=ctx.createRadialGradient(cx,cy,R*0.4,cx,cy,R*3.4);gr.addColorStop(0,'rgba(220,20,50,.5)');gr.addColorStop(1,'rgba(220,20,50,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(cx,cy,R*3.4,0,7);ctx.fill();
  ctx.save();ctx.translate(cx,cy);ctx.rotate(t*1.8); // picos que brotan uno a uno, en orden aleatorio
  for(const s of fm.sp){const k=Math.max(0,Math.min(1,(g-s.st)/0.18));if(k<=0)continue;const sk=CHARS.choso.ult.spineK||1,L=R*(1.55+0.35*Math.sin(t*9+s.a*3))*k*s.l*sk;
   ctx.save();ctx.rotate(s.a);ctx.fillStyle=s.a>3.1?'#8f0a1e':'#e02040';ctx.beginPath();ctx.moveTo(R*0.9,-R*0.16*sk);ctx.lineTo(R+L*0.7,0);ctx.lineTo(R*0.9,R*0.16*sk);ctx.closePath();ctx.fill();ctx.restore()}
  ctx.restore();
  gr=ctx.createRadialGradient(cx-R*0.3,cy-R*0.35,R*0.1,cx,cy,R);gr.addColorStop(0,'#ffb0bc');gr.addColorStop(0.3,'#e01c3c');gr.addColorStop(0.75,'#7d0a1d');gr.addColorStop(1,'#2a0409');
  ctx.fillStyle=gr;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fill();
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.clip();ctx.translate(cx,cy);ctx.rotate(t*2.4);ctx.strokeStyle='rgba(255,150,165,.45)';ctx.lineWidth=2.2;for(let i=0;i<3;i++){ctx.rotate(2.0944);ctx.beginPath();ctx.arc(R*0.4,0,R*0.55,-0.6,2.4);ctx.stroke()}ctx.restore();
  ctx.strokeStyle='rgba(255,190,200,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.ellipse(cx-R*0.35,cy-R*0.4,R*0.2,R*0.1,-0.7,0,7);ctx.fill();
 }
 ctx.restore();
}
function drawChFormFx(){ // pantalla (coordenadas de pantalla): viñeta roja oscura mientras se forma la bola
 const ch=player&&player.ch,fm=ch&&ch.fm;if(!fm||!player.health.alive)return;
 const T=CH_FORM.T,a=Math.min(1,fm.t/0.25),b=Math.max(0,Math.min(1,(fm.t-(T-0.3))/0.3)),k=(a*a*(3-2*a))*(1-b*b*(3-2*b));
 const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.25,W/2,H/2,Math.max(W,H)*0.75);g.addColorStop(0,'rgba(40,0,10,0)');g.addColorStop(1,'rgba(40,0,10,'+0.6*k+')');
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='rgba(180,10,35,'+0.07*k+')';ctx.fillRect(0,0,W,H);
}
function drawChBeams(){ // guía de puntería mientras carga + rayos de Sangre Perforante (punta de lanza que avanza y se desvanece)
 const ch=player.ch,B=CHARS.choso.bp;if(!ch)return;const t=performance.now()/1000;
 if(ch.cs){
  const p=ch.cg/B.tMax,a=player.ang,ux=Math.cos(a),uy=Math.sin(a),x0=player.x+ux*player.r,y0=player.y+uy*player.r;
  let L=B.range;for(let d=0;d<=B.range;d+=16)if(solidAt(x0+ux*d,y0+uy*d)){L=d;break}
  ctx.save();ctx.lineCap='round';ctx.setLineDash([14,12]);ctx.lineDashOffset=-t*140;ctx.strokeStyle='rgba(255,70,100,'+(0.2+0.45*p)+')';ctx.lineWidth=1.5+2.5*p;
  ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x0+ux*L,y0+uy*L);ctx.stroke();ctx.setLineDash([]);
  const R=12+22*p,g=ctx.createRadialGradient(x0,y0,0,x0,y0,R);g.addColorStop(0,'rgba(255,215,222,.9)');g.addColorStop(0.4,'rgba(255,60,90,.55)');g.addColorStop(1,'rgba(255,60,90,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x0,y0,R,0,7);ctx.fill();ctx.restore();
 }
 for(const b of ch.beams)drawBloodBeam(b,b.done?Math.max(0,1-b.fade/0.3):1);
}
function drawBloodBeam(b,k){ // un rayo de sangre (k: 1 entero → 0 apagado). Lo usan Choso y el gemelo del rayo (js/26)
 const hx=b.x+b.ux*b.len,hy=b.y+b.uy*b.len,nx=-b.uy,ny=b.ux,w=b.w*(0.35+0.65*k);
 const poly=wh=>{ctx.beginPath();ctx.moveTo(b.x+nx*wh*0.35,b.y+ny*wh*0.35);ctx.lineTo(hx+nx*wh,hy+ny*wh);ctx.lineTo(hx+b.ux*wh*1.8,hy+b.uy*wh*1.8);ctx.lineTo(hx-nx*wh,hy-ny*wh);ctx.lineTo(b.x-nx*wh*0.35,b.y-ny*wh*0.35);ctx.closePath()};
 ctx.save();
 const P=b.pal||['#c4122e','#ff2a4a','#fff0f3','rgba(255,230,235,.95)','rgba(255,60,90,0)'];
 ctx.globalAlpha=0.3*k;ctx.fillStyle=P[0];poly(w*2.4);ctx.fill();
 ctx.globalAlpha=0.85*k;ctx.fillStyle=P[1];poly(w*1.3);ctx.fill();
 ctx.globalAlpha=k;ctx.fillStyle=P[2];poly(w*0.5);ctx.fill();
 if(!b.done){const g=ctx.createRadialGradient(hx,hy,0,hx,hy,w*3);g.addColorStop(0,P[3]);g.addColorStop(1,P[4]);ctx.globalAlpha=1;ctx.fillStyle=g;ctx.beginPath();ctx.arc(hx,hy,w*3,0,7);ctx.fill()}
 ctx.restore();
}
// ---- BARRA DE ULTI «DE SANGRE»: el líquido sube de a poco, se agita al cargar, burbujea, gotea y late cuando está lista ----
const chSg={v:0,to:0,slosh:0,at:0};
function chBloodFill(bx,by,bw,bh,pct,full){
 const now=performance.now()/1000,dt=Math.min(0.05,now-chSg.at),t=now;chSg.at=now;pct=Math.max(0,Math.min(1,pct));
 if(pct>chSg.to+0.001)chSg.slosh=1; // entró sangre: se agita
 chSg.to=pct;chSg.v+=(pct-chSg.v)*Math.min(1,dt*7);chSg.slosh=Math.max(0,chSg.slosh-dt*1.6);
 const v=chSg.v,s=chSg.slosh,beat=full?Math.pow(Math.max(0,Math.sin(t*5.2)),8)+0.6*Math.pow(Math.max(0,Math.sin(t*5.2-0.9)),8):0; // latido doble
 ctx.fillStyle='#1c060b';ctx.fillRect(bx,by,bw,bh);
 if(v<=0.002)return;
 const front=bx+bw*v,amp=full?0:2.5+4*s,top=x=>full?by:by+2.5+Math.sin(x*0.06+t*4)*(1.2+2*s)+Math.sin(x*0.13-t*6)*(0.6+s);
 const liquido=()=>{ctx.beginPath();ctx.moveTo(bx,by+bh);ctx.lineTo(bx,top(bx));for(let x=bx+6;x<front;x+=6)ctx.lineTo(x,top(x));
  ctx.lineTo(front,top(front));for(let i=1;i<=16;i++)ctx.lineTo(front+Math.sin(i*0.45+t*6)*amp,by+bh*i/16);ctx.closePath()};
 ctx.save();liquido();
 const g=ctx.createLinearGradient(0,by,0,by+bh);g.addColorStop(0,'#e0142e');g.addColorStop(0.45,'#a8001c');g.addColorStop(1,'#4d000c');ctx.fillStyle=g;ctx.fill();ctx.clip();
 for(let i=0;i<14;i++){const k=(t*(0.35+(i%5)*0.09)+i*0.37)%1,x=bx+((i*0.618+0.05)%1)*bw*v+Math.sin(t*2+i)*3,r=1+(i%3)*0.8; // burbujas que suben
  ctx.globalAlpha=0.55*(1-k);ctx.strokeStyle='#ff9aa8';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,by+bh-k*bh,r,0,7);ctx.stroke()}
 ctx.globalAlpha=0.28;ctx.fillStyle='#3a0008';for(let i=0;i<5;i++){const x=bx+((i*0.23+t*0.05)%1)*bw;ctx.beginPath();ctx.ellipse(x,by+bh*0.7+Math.sin(t*1.7+i*2)*3,22,4,Math.sin(t+i)*0.2,0,7);ctx.fill()} // vetas espesas
 if(beat>0){ctx.globalAlpha=0.45*beat;ctx.fillStyle='#ff4d63';ctx.fillRect(bx,by,bw,bh)}
 ctx.restore();
 ctx.strokeStyle='rgba(255,140,155,.85)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(bx,top(bx));for(let x=bx+6;x<front;x+=6)ctx.lineTo(x,top(x));ctx.lineTo(front,top(front));
 if(!full)for(let i=1;i<=16;i++)ctx.lineTo(front+Math.sin(i*0.45+t*6)*amp,by+bh*i/16);ctx.stroke(); // brillo del borde
 if(s>0.05&&!full){ctx.fillStyle='#d3102a';for(let i=0;i<5;i++){const k=(t*2.4+i*0.21)%1;ctx.globalAlpha=s*(1-k*0.5);ctx.beginPath();ctx.arc(front+26*(1-k),by+4+((i*7)%14)+k*k*4,2.4-i%2,0,7);ctx.fill()}ctx.globalAlpha=1} // gotas que entran
}
function chBloodDrips(full){ // gotas que cuelgan y caen por debajo de la barra, solo donde ya hay sangre
 const bw=380,bx=(W-bw)/2,y0=H-28,t=performance.now()/1000,v=chSg.v;
 ctx.save();
 [0.07,0.22,0.41,0.58,0.73,0.9].forEach((p,i)=>{
  if(p>v)return;
  const x=bx+bw*p,k=(t*(full?0.9:0.45)+i*0.43)%1,len=Math.min(1,k/0.6)*(5+(i%3)*2);
  ctx.fillStyle='#a8001c';
  if(k<0.6){ctx.beginPath();ctx.moveTo(x-4,y0);ctx.quadraticCurveTo(x-1.2,y0+1,x-1.2,y0+len);ctx.arc(x,y0+len,2.2,Math.PI,0,true);ctx.quadraticCurveTo(x+1.2,y0+1,x+4,y0);ctx.closePath();ctx.fill()}
  else{const f=(k-0.6)/0.4;ctx.globalAlpha=1-f;ctx.beginPath();ctx.arc(x,y0+len+f*f*18,2.2,0,7);ctx.fill();ctx.globalAlpha=1}});
 ctx.restore();
}
CHARS.choso.ult.theme=Object.assign({},CHARS.choso.ult.theme,{paint:chBloodFill});
function drawChosoHud(){
 const ch=player.ch,V=CHARS.choso.conv,u=CHARS.choso.ult,L=player.ul,o=ch.orb;
 if(ch.fm){const fm=ch.fm;drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>chBloodFill(bx,by,bw,bh,fm.t/CH_FORM.T,false),'FORMANDO','#fff')}
 else if(o){const left=o.ph==='fly'?1:o.ph==='burst'?Math.max(0,1-o.t/u.burstT):0;drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>chBloodFill(bx,by,bw,bh,left,false),o.ph==='fly'?'LANZADA':'ACTIVA','#fff')}
 else{drawChargeBar(u,L.charge);chBloodDrips(L.charge>=u.max)}
 // medidor de sangre (compacto, sobre la barra de ulti)
 const bw=17*V.hits,bh=7,bx=(W-bw)/2,by=H-84,p=ch.bl/V.hits,pu=0.5+0.5*Math.sin(performance.now()/110);
 ctx.fillStyle='rgba(10,12,18,.8)';ctx.fillRect(bx-2,by-2,bw+4,bh+4);ctx.fillStyle='#2a1218';ctx.fillRect(bx,by,bw,bh);
 ctx.fillStyle=ch.full?(pu>0.5?'#ff7088':'#e02040'):'#b3122a';ctx.fillRect(bx,by,bw*p,bh);
 const B=CHARS.choso.bp,mx=bx+bw*B.min/V.hits,can=ch.bl>=B.min-1e-6,fl=ch.nb>0&&Math.floor(ch.nb*12)%2===0;
 ctx.fillStyle=can?'rgba(255,220,226,.9)':'rgba(255,255,255,.45)';ctx.fillRect(mx-1,by-3,2,bh+6); // marca: sangre mínima para empezar a cargar
 if(fl){ctx.strokeStyle='#ff4d67';ctx.lineWidth=2;ctx.strokeRect(bx-3,by-3,bw+6,bh+6)}
 ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font='bold 10px system-ui';
 ctx.fillStyle=fl?'#ff7088':ch.full||can?'#ffb3c0':'#c58a94';
 ctx.fillText(ch.cs?'CARGANDO':fl?'SIN SANGRE':can?(cfg.touch?'SANGRE · PERFORANTE LISTA':'SANGRE · [2] PERFORANTE'):'SANGRE',W/2,by-5);
 if(ch.cs){ // barra de carga de Sangre Perforante + daño que haría ahora
  const cp=ch.cg/B.tMax,cy=by-26,full=cp>=0.999;
  ctx.fillStyle='rgba(10,12,18,.8)';ctx.fillRect(bx-2,cy-2,bw+4,10);ctx.fillStyle='#2a1218';ctx.fillRect(bx,cy,bw,6);
  ctx.fillStyle=full?(pu>0.5?'#ffd6dc':'#ff7088'):'#ff2a4a';ctx.fillRect(bx,cy,bw*cp,6);
  ctx.font='bold 11px system-ui';ctx.fillStyle='#ffd6dc';ctx.fillText('SANGRE PERFORANTE · '+Math.round(chBPDmg(ch))+' de daño'+(full?' · MÁX':ch.bl<=0?' · SIN SANGRE':''),W/2,cy-5);
 }
}
function drawChTouch(){ // botón táctil de habilidad 2 (Sangre Perforante): mantener para cargar, soltar para disparar
 const ch=player.ch;if(!ch)return;const B=CHARS.choso.bp,V=CHARS.choso.conv,P=abPos(1),can=ch.bl>=B.min-1e-6||ch.cs,pr=tj.cid>=0;
 ctx.save();ctx.globalAlpha=can?1:0.6;ctx.fillStyle='rgba(10,12,18,.72)';ctx.beginPath();ctx.arc(P.x,P.y,P.r,0,7);ctx.fill();
 ctx.strokeStyle=can?'#ff6b82':'rgba(255,255,255,.18)';ctx.lineWidth=4;ctx.stroke();
 const f=ch.cs?ch.cg/B.tMax:ch.bl/V.hits;ctx.strokeStyle=ch.cs?'#ffd6dc':'#e02040';ctx.lineWidth=5;ctx.beginPath();ctx.arc(P.x,P.y,P.r-1,-Math.PI/2,-Math.PI/2+6.283185*f);ctx.stroke(); // anillo: sangre guardada (o carga del rayo)
 if(pr){ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.arc(P.x,P.y,P.r,0,7);ctx.fill()}
 ctx.fillStyle=can?'#fff':'#8d94a3';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('SANGRE',P.x,P.y+1);ctx.restore();
}
// ---- ULTI de Emilia: CERO ABSOLUTO (zona de hielo fija; ralentiza hasta congelar; 1 congelamiento por enemigo y por ulti) ----
const zones=[];let zoneId=0;
const SNOW=new Image();SNOW.src='assets/img_01.png';
function zoneCracks(){ // grietas de escarcha en coordenadas normalizadas (radio 1): rayos con ramas
 const L=[],n=13;
 for(let i=0;i<n;i++){let a=i/n*6.283+(Math.random()-0.5)*0.3,x=0,y=0,len=0.55+Math.random()*0.42,seg=5,pts=[[0,0]];
  for(let k=1;k<=seg;k++){a+=(Math.random()-0.5)*0.35;const d=len/seg;x+=Math.cos(a)*d;y+=Math.sin(a)*d;pts.push([x,y]);
   if(k>=2&&k<seg&&Math.random()<0.7){const b=a+(Math.random()<0.5?-1:1)*(0.6+Math.random()*0.5),bl=d*(1.2+Math.random()*1.2);L.push({p:[[x,y],[x+Math.cos(b)*bl,y+Math.sin(b)*bl]],k:k/seg,br:1})}}
  L.push({p:pts,k:0,br:0})}
 return L}
function castZone(){sfxUlt();const u=CHARS[charId].ult,R=22*u.scale;
 const sp=[];for(let i=0;i<34;i++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*0.95;sp.push({x:Math.cos(a)*d,y:Math.sin(a)*d,ph:Math.random()*6.283,sp:1.5+Math.random()*2.5,s:0.5+Math.random()})}
 const sh=[];for(let i=0;i<9;i++)sh.push({a:i/9*6.283,d:0.55+0.35*(i%3)/2,v:(i%2?1:-1)*(0.25+0.1*(i%3)),s:0.7+0.6*((i*7)%5)/4});
 const sk=[];for(let i=0;i<40;i++)sk.push({a:i/40*6.283+(Math.random()-0.5)*0.05,l:0.045+Math.random()*0.07,w:0.02+Math.random()*0.015,dl:Math.random()*0.35});
 zones.push({id:++zoneId,x:player.x,y:player.y,r:R,t:0,dur:u.dur,u,cr:zoneCracks(),sp,sh,sk});
 rings.push({x:player.x,y:player.y,t:0,max:0.7,r0:player.r,r1:R*1.15,col:'220,244,255',w:8});
 rings.push({x:player.x,y:player.y,t:0,max:0.45,r0:player.r,r1:R*0.7,col:'120,200,255',w:5});
 rings.push({x:player.x,y:player.y,t:0,max:1.0,r0:player.r*0.5,r1:R*1.25,col:'160,220,255',w:2});
 shake=Math.max(shake,9);burst(player.x,player.y,'#e6f6ff',26);burst(player.x,player.y,'#6fc3ff',18)}
function updateZones(dt){for(let i=zones.length-1;i>=0;i--){zones[i].t+=dt;{const z=zones[i];if(z.t>0.2&&Math.random()<dt*22&&parts.length<150*Q.p){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*z.r*0.95,m=0.9+Math.random()*0.9;parts.push({x:z.x+Math.cos(a)*d,y:z.y+Math.sin(a)*d-20,vx:(Math.random()-0.5)*18,vy:18+Math.random()*26,t:m,max:m,color:Math.random()<0.5?'#ffffff':'#bfe9ff',s:1.6+Math.random()*2})}}if(zones[i].t>=zones[i].dur){const z=zones[i];sfxZoneEnd();decal('frostbig',z.x,z.y,z.r,3.2);zones.splice(i,1)}}}
function freezeMul(e,dt){ // multiplicador de velocidad: 1 normal, entre 0 y 1 ralentizado, 0 congelado
 if(tsActive())return 0; // THE WORLD: todo el mundo detenido
 if(e.sjAir>0)return 0; // Sanji: levantado por la patada ascendente
 if(e.stun>0){e.stun-=dt;return 0} // aturdido por un rayo: no se mueve ni ataca
 let f=e.fz;
 if(f&&f.st===1){f.t-=dt;if(f.t>0)return 0;f.st=0;f.p=0;f.done.add(f.id);sfxThaw()} // se descongela: inmune a ESTA ulti
 let z=null;
 for(const q of zones)if((!f||!f.done.has(q.id))&&Math.hypot(e.x-q.x,e.y-q.y)<q.r+e.r){z=q;break}
 if(z){
  if(!f)f=e.fz={p:0,st:0,t:0,id:0,u:null,done:new Set()};
  f.u=z.u;f.id=z.id;f.p=Math.min(1,f.p+dt/z.u.slowT); // mientras esta dentro, el hielo avanza
  if(f.p>=1){f.st=1;f.t=z.u.freeze;sfxFreeze();achFreeze(z,e);return 0}
 }else if(f&&f.p>0)f.p=Math.max(0,f.p-dt/f.u.thaw); // si sale antes de congelarse, se recupera
 let m=f?1-f.p:1;
 if(player.st)for(const c of player.st.clouds)if(Math.hypot(e.x-c.x,e.y-c.y)<c.r+e.r*0.3){m*=1-CHARS.storm.ult.slow;break}
 if(player.ra)for(const z of player.ra.zones)if(Math.hypot(e.x-z.x,e.y-z.y)<z.r+e.r*0.3){m*=1-CHARS.ramattra.ult.slow;break} // PLAGA CORRUPTA: enemigos más lentos dentro del veneno // CLIMA TEMPESTUOSO: -20% de velocidad dentro de la nube
 return m;
}
function drawZone(z){
 const T=z.t,tin=Math.min(1,T/0.35),ein=easeOut(tin),a=Math.max(0,Math.min(tin,(z.dur-T)/0.8)),R=z.r*ein,pulse=0.5+0.5*Math.sin(T*3.2);
 if(R<2||a<=0)return;
 ctx.save();ctx.translate(z.x,z.y);
 // suelo helado: centro claro, banda de escarcha cerca del borde
 let g=ctx.createRadialGradient(0,0,R*0.05,0,0,R);
 g.addColorStop(0,'rgba(225,246,255,'+0.16*a+')');g.addColorStop(0.55,'rgba(130,205,255,'+0.18*a+')');g.addColorStop(0.9,'rgba(110,190,255,'+(0.34+0.06*pulse)*a+')');g.addColorStop(1,'rgba(200,238,255,'+0.5*a+')');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.fill();
 // niebla fría que gira lentamente
 ctx.save();ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.clip();
 for(let i=0;i<3;i++){const an=T*(0.35+i*0.12)*(i%2?-1:1)+i*2.1,dd=R*0.45,mx=Math.cos(an)*dd,my=Math.sin(an)*dd;
  const mg=ctx.createRadialGradient(mx,my,0,mx,my,R*0.55);mg.addColorStop(0,'rgba(210,240,255,'+0.14*a+')');mg.addColorStop(1,'rgba(210,240,255,0)');ctx.fillStyle=mg;ctx.fillRect(-R,-R,R*2,R*2)}
 // grietas de escarcha: crecen desde el centro
 ctx.lineCap='round';ctx.lineJoin='round';
 for(const c of z.cr){const gp=Math.max(0,Math.min(1,(tin*1.25-c.k*0.6)));if(gp<=0)continue;
  const pts=c.p,tot=pts.length-1,lim=gp*tot;
  ctx.beginPath();ctx.moveTo(pts[0][0]*R,pts[0][1]*R);
  for(let k=1;k<=tot&&k-1<lim;k++){const f=Math.min(1,lim-(k-1)),px=pts[k-1][0]+(pts[k][0]-pts[k-1][0])*f,py=pts[k-1][1]+(pts[k][1]-pts[k-1][1])*f;ctx.lineTo(px*R,py*R)}
  ctx.strokeStyle='rgba(230,248,255,'+(c.br?0.4:0.65)*a+')';ctx.lineWidth=c.br?1:1.8;ctx.stroke();
  ctx.strokeStyle='rgba(120,200,255,'+0.25*a+')';ctx.lineWidth=c.br?2.4:4;ctx.stroke()}
 // copos grandes que giran en sentidos opuestos
 if(SNOW.complete&&SNOW.naturalWidth){let sz=R*1.7;ctx.save();ctx.rotate(T*z.u.spin);ctx.globalAlpha=0.5*a;ctx.drawImage(SNOW,-sz/2,-sz/2,sz,sz);ctx.restore();
  sz=R*0.8;ctx.save();ctx.rotate(-T*z.u.spin*1.6);ctx.globalAlpha=0.35*a;ctx.drawImage(SNOW,-sz/2,-sz/2,sz,sz);ctx.restore()}
 // destellos que titilan sobre el hielo
 ctx.globalCompositeOperation='lighter';
 for(const q of z.sp){const tw=Math.max(0,Math.sin(T*q.sp+q.ph));if(tw<0.2)continue;const x=q.x*R,y=q.y*R,r=(2+5*tw)*q.s;
  ctx.strokeStyle='rgba(235,250,255,'+0.75*tw*a+')';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x-r,y);ctx.lineTo(x+r,y);ctx.moveTo(x,y-r);ctx.lineTo(x,y+r);ctx.stroke()}
 ctx.globalCompositeOperation='source-over';
 ctx.restore();
 // anillos de runa punteados
 ctx.strokeStyle='rgba(220,244,255,'+0.4*a+')';ctx.lineWidth=1.5;
 ctx.setLineDash([6,8]);ctx.lineDashOffset=-T*20;ctx.beginPath();ctx.arc(0,0,R*0.6,0,7);ctx.stroke();
 ctx.setLineDash([2,10]);ctx.lineDashOffset=T*26;ctx.beginPath();ctx.arc(0,0,R*0.82,0,7);ctx.stroke();ctx.setLineDash([]);
 // borde: línea doble brillante
 ctx.strokeStyle='rgba(120,205,255,'+(0.45+0.2*pulse)*a+')';ctx.lineWidth=7;ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.stroke();
 ctx.strokeStyle='rgba(235,250,255,'+0.95*a+')';ctx.lineWidth=2.5;ctx.stroke();
 // cristales de hielo que brotan del borde
 for(const k of z.sk){const gp=easeOut(Math.max(0,Math.min(1,(T-0.1-k.dl)/0.4)));if(gp<=0)continue;
  const an=k.a,ca=Math.cos(an),sa=Math.sin(an),r0=R,L=R*k.l*gp*(1+0.12*Math.sin(T*2+k.a*5)),w=R*k.w;
  ctx.beginPath();ctx.moveTo(ca*r0-sa*w,sa*r0+ca*w);ctx.lineTo(ca*(r0+L),sa*(r0+L));ctx.lineTo(ca*r0+sa*w,sa*r0-ca*w);ctx.closePath();
  ctx.fillStyle='rgba(190,232,255,'+0.7*a+')';ctx.fill();ctx.strokeStyle='rgba(255,255,255,'+0.9*a+')';ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,'+0.5*a+')';ctx.beginPath();ctx.moveTo(ca*r0-sa*w,sa*r0+ca*w);ctx.lineTo(ca*(r0+L),sa*(r0+L));ctx.lineTo(ca*r0,sa*r0);ctx.closePath();ctx.fill()}
 // esquirlas de hielo que orbitan
 ctx.globalCompositeOperation='lighter';
 for(const h of z.sh){const an=h.a+T*h.v,d=h.d*R,x=Math.cos(an)*d,y=Math.sin(an)*d,sz=7*h.s;
  const hg=ctx.createRadialGradient(x,y,0,x,y,sz*2.6);hg.addColorStop(0,'rgba(200,238,255,'+0.4*a+')');hg.addColorStop(1,'rgba(200,238,255,0)');ctx.fillStyle=hg;ctx.beginPath();ctx.arc(x,y,sz*2.6,0,7);ctx.fill()}
 ctx.globalCompositeOperation='source-over';
 for(const h of z.sh){const an=h.a+T*h.v,d=h.d*R,x=Math.cos(an)*d,y=Math.sin(an)*d,sz=7*h.s,rot=an+1.57+T;
  ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.beginPath();ctx.moveTo(0,-sz*1.5);ctx.lineTo(sz*0.6,0);ctx.lineTo(0,sz*1.5);ctx.lineTo(-sz*0.6,0);ctx.closePath();
  ctx.fillStyle='rgba(215,242,255,'+0.85*a+')';ctx.fill();ctx.strokeStyle='rgba(255,255,255,'+a+')';ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle='rgba(90,170,240,'+0.45*a+')';ctx.beginPath();ctx.moveTo(0,-sz*1.5);ctx.lineTo(sz*0.6,0);ctx.lineTo(0,sz*1.5);ctx.closePath();ctx.fill();ctx.restore()}
 // onda de choque inicial
 if(T<0.55){const k=T/0.55,rr=z.r*1.1*easeOut(k);ctx.strokeStyle='rgba(255,255,255,'+0.9*(1-k)+')';ctx.lineWidth=10*(1-k)+1;ctx.beginPath();ctx.arc(0,0,rr,0,7);ctx.stroke()}
 ctx.restore();
}
function drawIce(e){ // tinte azul que crece con el hielo; congelado = cristal con aro de tiempo restante
 const f=e.fz;
 if(f.st===1){
  ctx.fillStyle='rgba(170,225,255,.6)';ctx.beginPath();ctx.arc(e.x,e.y,e.r,0,7);ctx.fill();
  ctx.strokeStyle='#e6f6ff';ctx.lineWidth=3;ctx.stroke();
  ctx.lineWidth=1.5;ctx.strokeStyle='rgba(255,255,255,.7)';
  for(let i=0;i<3;i++){const an=i*Math.PI/3+0.3;ctx.beginPath();ctx.moveTo(e.x-Math.cos(an)*e.r*0.8,e.y-Math.sin(an)*e.r*0.8);ctx.lineTo(e.x+Math.cos(an)*e.r*0.8,e.y+Math.sin(an)*e.r*0.8);ctx.stroke()}
  {const t=performance.now()/1000;ctx.fillStyle='rgba(255,255,255,.28)';ctx.beginPath();ctx.moveTo(e.x-e.r*0.7,e.y-e.r*0.1);ctx.lineTo(e.x-e.r*0.1,e.y-e.r*0.75);ctx.lineTo(e.x+e.r*0.25,e.y-e.r*0.35);ctx.lineTo(e.x-e.r*0.3,e.y+e.r*0.15);ctx.closePath();ctx.fill(); // faceta de cristal
   for(let i=0;i<5;i++){const an=i*1.2566+0.4,r0=e.r,L=5+3*Math.sin(t*3+i);ctx.fillStyle='rgba(225,247,255,.85)';ctx.beginPath();ctx.moveTo(e.x+Math.cos(an-0.12)*r0,e.y+Math.sin(an-0.12)*r0);ctx.lineTo(e.x+Math.cos(an)*(r0+L),e.y+Math.sin(an)*(r0+L));ctx.lineTo(e.x+Math.cos(an+0.12)*r0,e.y+Math.sin(an+0.12)*r0);ctx.closePath();ctx.fill()} // púas de hielo
   const tw=Math.max(0,Math.sin(t*5+e.x*0.1));if(tw>0.3){const r=3+6*tw,gx=e.x-e.r*0.35,gy=e.y-e.r*0.4;ctx.strokeStyle='rgba(255,255,255,'+tw+')';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(gx-r,gy);ctx.lineTo(gx+r,gy);ctx.moveTo(gx,gy-r);ctx.lineTo(gx,gy+r);ctx.stroke()}} // destello
  ctx.strokeStyle='#bfe9ff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,e.r+6,-Math.PI/2,-Math.PI/2+6.283185*Math.max(0,f.t/f.u.freeze));ctx.stroke();
 }else{
  ctx.fillStyle='rgba(150,215,255,'+0.5*f.p+')';ctx.beginPath();ctx.arc(e.x,e.y,e.r,0,7);ctx.fill();
  ctx.strokeStyle='rgba(220,244,255,'+0.8*f.p+')';ctx.lineWidth=2;ctx.stroke();
 }
}
// ---- Espada de Vendetta: wind-up -> golpe rápido -> recovery ----
const easeOut=p=>1-Math.pow(1-p,3),smooth=p=>p*p*(3-2*p);
const swing=p=>{const q=Math.pow(Math.max(0,Math.min(1,p)),1.25);return q*q*(3-2*q)}; // tajo de espada: arranca despacio, acelera hasta el pico (algo después de la mitad) y frena suave, sin parada brusca // frenado suave / arranque suave
const angDiff=a=>{while(a>Math.PI)a-=6.283185;while(a<-Math.PI)a+=6.283185;return a};
function sweepHit(s,center,h,len,a0,pos,dmg,color){ // barrido: golpea 1 vez a cada enemigo dentro del arco ya recorrido
 len=upMeleeReach(len);
 const lo=Math.min(a0,pos),hi=Math.max(a0,pos);let n=0;
 for(const e of enemies){
  if(s.hit.has(e)||!e.health.alive)continue;
  const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy);
  if(d>player.r+len+e.r)continue;
  const r=angDiff(Math.atan2(dy,dx)-center),tol=Math.asin(Math.min(1,e.r/Math.max(d,e.r)));
  if(Math.abs(r)<=h+tol&&r>=lo-tol&&r<=hi+tol){s.hit.add(e);e.cutAng=Math.atan2(dy,dx)+1.5708;e.cutAt=performance.now();const dm=e.health.damage(dmg);if(dm>0){if(player.sv&&s===player.sv)achSvTag(e,'sword');addDmg(e.x,e.y,dm,'#ffe066');(s.tr&&s.tr.vd?vdImpact(e,s.tr,s):burst(e.x,e.y,color,5));n++}}
 }
 return n;
}
function updateSlashWaves(dt){
 const s=player.sw,W0=CHARS[charId].melee.wave,wv=s.wv;
 if(wv.n<W0.n){wv.t+=dt;if(wv.t>=W0.rech){wv.n++;wv.t=0;wv.flash=0.5}}else wv.t=0; // 1 carga cada 4 s, de una en una
 if(wv.flash>0)wv.flash-=dt;if(wv.msg>0)wv.msg-=dt;
 for(let i=wv.list.length-1;i>=0;i--){const w=wv.list[i],ca=Math.cos(w.a),sa=Math.sin(w.a),mv=W0.speed*dt;
  w.x+=ca*mv;w.y+=sa*mv;w.d+=mv;w.f+=dt;
  const cx=w.x-ca*W0.R,cy=w.y-sa*W0.R;
  for(const e of enemies){
   if(w.hit.has(e)||!e.health.alive)continue;
   const dx=e.x-cx,dy=e.y-cy,d=Math.hypot(dx,dy);
   if(Math.abs(d-W0.R)>W0.T+e.r)continue;
   const tol=Math.asin(Math.min(1,e.r/Math.max(d,e.r)));
   if(Math.abs(angDiff(Math.atan2(dy,dx)-w.a))>W0.A+tol)continue;
   w.hit.add(e);e.cutAng=w.a+1.5708;e.cutAt=performance.now();
   const dm=e.health.damage(W0.dmg);if(dm>0){addDmg(e.x,e.y,dm,'#ff9aa5');(charId==='blast'?vdWaveImpact(e,w):burst(e.x,e.y,'#ff3b4a',6));stats.hits++}
  }
  if(w.d>=W0.range||solidAt(w.x+ca*10,w.y+sa*10)){burst(w.x,w.y,'#ff3b4a',8);wv.list.splice(i,1)}
 }
}
function startMakiDash(){
 const d=player.mk,c=mkDashC();if(!d||d.cd>0||!player.health.alive)return;
 const s=player.sw;
 if(s.tr&&!s.tr.done)s.tr.done=true; // si estaba a mitad de un tajo, la estela de ese tajo tiene que apagarse (antes se quedaba pegada al arma para siempre)
 d.cd=c.cd;d.t=c.dur;d.a=player.ang;d.moved=0;d.hit.clear();d.sx=player.x;d.sy=player.y;d.fade=0;d.rt=0;stats.shots++;
 s.state='idle';s.t=0;s.center=d.a;s.hit.clear();
 burst(player.x,player.y,'#ffd5df',8);burst(player.x,player.y,'#ff7d9a',5);
}
function endMakiDash(d){ // fin de la Embestida: la estela se desvanece y el arma vuelve suave a su postura
 d.t=0;d.fade=0.32;d.rt=0.14;d.ex=player.x;d.ey=player.y;
 rings.push({x:player.x,y:player.y,t:0,max:0.2,r0:18,r1:55,col:'217,84,120',w:3});
}
function updateMakiDash(dt){
 const d=player.mk;if(!d)return;const c=mkDashC();
 d.cd=Math.max(0,d.cd-dt);if(d.fade>0)d.fade=Math.max(0,d.fade-dt);if(d.rt>0)d.rt=Math.max(0,d.rt-dt);
 if(d.t<=0)return;
 const step=Math.min(c.distance-d.moved,c.speed*dt),dx=Math.cos(d.a),dy=Math.sin(d.a),sx=player.x,sy=player.y;
 if(step<=0){endMakiDash(d);return}
 if(parts.length<150*Q.p)for(let i=0;i<3;i++){const m=0.25+Math.random()*0.25;parts.push({x:player.x-dx*player.r*0.6+(Math.random()-0.5)*player.r*1.3,y:player.y-dy*player.r*0.6+(Math.random()-0.5)*player.r*1.3,vx:-dx*90+(Math.random()-0.5)*50,vy:-dy*90+(Math.random()-0.5)*50,t:m,max:m,color:Math.random()<0.5?'#ffe1e8':'#ff7d9a',s:2+Math.random()*2})} // chispas rosadas que se quedan atrás
 const partsN=Math.max(1,Math.ceil(step/8));
 for(let i=0;i<partsN;i++){
  const px=player.x,py=player.y;
  player.x=clamp(player.x+dx*step/partsN,player.r,WW-player.r);
  player.y=clamp(player.y+dy*step/partsN,player.r,WH-player.r);
  pushOut(player);
  if(Math.hypot(player.x-px,player.y-py)<0.1)break;
 }
 const moved=Math.hypot(player.x-sx,player.y-sy);d.moved+=moved;
 const ax=sx+dx*(player.r+8),ay=sy+dy*(player.r+8),bx=player.x+dx*72,by=player.y+dy*72,vx=bx-ax,vy=by-ay,v2=vx*vx+vy*vy||1;
 let hits=0;
 for(const e of enemies){
  if(d.hit.has(e)||!e.health.alive)continue;
  const q=clamp(((e.x-ax)*vx+(e.y-ay)*vy)/v2,0,1),ex=ax+vx*q,ey=ay+vy*q;
  if(Math.hypot(e.x-ex,e.y-ey)>e.r+13)continue;
  d.hit.add(e);const dm=e.health.damage(c.dmg);
   if(dm>0){addDmg(e.x,e.y,dm,'#ffd5df');burst(e.x,e.y,'#f46b91',7);burst(e.x,e.y,'#ffe1e8',3);rings.push({x:e.x,y:e.y,t:0,max:0.25,r0:e.r*0.5,r1:e.r+28,col:'255,125,154',w:4});shake=Math.max(shake,3);e.cutAng=d.a+1.5708;e.cutAt=performance.now();const U=CHARS.maki.melee.ult;if(!d.aw)player.sw.ult.charge=Math.min(U.max,player.sw.ult.charge+U.perHit);hits++}
 }
 if(hits)stats.hits++;
 if(moved<step*0.55||d.moved>=c.distance-1||d.t<=dt)endMakiDash(d);
 else d.t-=dt;
}
// DESPERTAR: buff permanente y fuerte en todas las stats + cambio a la espada curva. Se aplica una sola vez por partida (reset() lo borra)
function makiAwaken(){
 const m=player&&player.mk;if(!m||m.aw||!player.health.alive)return;
 const A=MAKI_AW,h=player.health,s=player.sw;
 m.aw=true;m.awT=0;m.fl=1;
 UP.dmg*=A.dmg;UP.red*=A.red;UP.spd*=A.spd;UP.regen+=A.regen; // mismas stats que usan las cartas de mejora, así que se acumulan con ellas
 h.max=Math.round(h.max*A.hp);h.hp=h.max; // más vida máxima y cura completa
 m.cd=0;s.ult.charge=0;s.state='idle';s.t=0;s.hit.clear();s.trails.length=0;s.tr=null;s.rest=-1; // Embestida lista, arma nueva en reposo
 banner={t:2.4,max:2.4,text:'¡DESPERTAR!',col:'#ff7d9a'};flashT=0.4;flashLv=2;shake=Math.max(shake,14);chroma=Math.max(chroma,0.5);
 rings.push({x:player.x,y:player.y,t:0,max:0.75,r0:player.r,r1:300,col:'255,70,110',w:9});
 rings.push({x:player.x,y:player.y,t:0,max:0.5,r0:player.r,r1:170,col:'255,225,232',w:4});
 rings.push({x:player.x,y:player.y,t:0,max:0.95,r0:player.r+20,r1:380,col:'217,84,120',w:3});
 burst(player.x,player.y,'#ff7d9a',30);burst(player.x,player.y,'#ffe1e8',16);
 for(const e of enemies)if(e.health.alive&&!e.t.still&&Math.hypot(e.x-player.x,e.y-player.y)<260)knock(e,e.x-player.x,e.y-player.y,e.bo?20:110); // onda que aparta a los enemigos cercanos
}
function updateMakiAw(dt){ // aura y giro del arma mientras dura el Despertar
 const m=player.mk;if(!m||!m.aw)return;
 m.awT+=dt;
 m.fl+=((player.sw.rest>0?-1:1)-m.fl)*Math.min(1,dt*16);
 if(player.health.alive&&Math.random()<dt*24&&parts.length<150*Q.p){ // brasas rosadas que suben de Maki
  const a=Math.random()*6.283,d=player.r*(0.5+Math.random()*0.7),mm=0.5+Math.random()*0.5;
  parts.push({x:player.x+Math.cos(a)*d,y:player.y+Math.sin(a)*d,vx:(Math.random()-0.5)*40,vy:-50-Math.random()*60,t:mm,max:mm,color:Math.random()<0.5?'#ff4d7a':'#ffd0da',s:2+Math.random()*2.2})}
}
function updateSword(dt){
 const s=player.sw;if(!s)return;const c=meleeC(),h=c.arc/2,f=c.fx,u=c.ult,U=s.ult;
 updateSlashWaves(dt);updateMakiDash(dt);updateMakiAw(dt);
 {const k=!!keys.Digit1,e1=wvLatch||(k&&!s.wv.p1);wvLatch=false;s.wv.p1=k; // tecla 1: Tajo de arco (flanco de subida)
  if(e1&&player.health.alive){
    if(player.mk)startMakiDash();
    else if(s.wv.n<=0)s.wv.msg=1;
    else if(s.state==='idle'||s.state==='recovery'){s.wv.n--;s.state='windup';s.t=0;s.wave=true}}}
 // pasiva: tras 1 s sin impactar la barra baja (1.2 niveles/s), mas rapido de lo que carga
 for(let i=s.trails.length-1;i>=0;i--){const tr=s.trails[i];if(tr.done&&(tr.f+=dt)>=tr.max)s.trails.splice(i,1)} // rastros que se desvanecen
 if(s.fxT>0)s.fxT-=dt;else s.fx=Math.max(0,s.fx-f.decay*dt);
 {const lv=Math.floor(s.fx);if(lv>0&&player.health.alive&&Math.random()<dt*lv*7&&parts.length<150*Q.p){ // brasas que suben del personaje
  const a=Math.random()*6.283,d=player.r*(0.5+Math.random()*0.6),m=0.55+Math.random()*0.4;
  parts.push({x:player.x+Math.cos(a)*d,y:player.y+Math.sin(a)*d,vx:(Math.random()-0.5)*30,vy:-60-Math.random()*50,t:m,max:m,color:Math.random()<0.5?'#ff3b4a':'#ff1f3a',s:2+Math.random()*2})}}
  if(s.state==='ult'){if(CHARS[charId].noUlt){s.state='idle';return}updateUlt(dt);return}
 // activar la ulti (barra llena + Espacio / Q / Shift)
  if(charId!=='maki'&&!CHARS[charId].noUlt&&u&&U.charge>=u.max&&(s.state==='idle'||s.state==='recovery')&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight)){
  U.charge=0;U.lvl=0;U.armed=false;U.flash=0;U.ph='in';U.t=0;U.aFrom=h;U.a=h;U.m=1;U.mFrom=1;s.state='ult';return;
 }
 dt*=upAtkSpeed()*(c.as||1)*(1+f.spd*Math.floor(s.fx)); // +12% de velocidad de ataque por nivel y Adrenalina
 if(s.state==='idle'){if(mouse.down){s.state='windup';s.t=0}}
 else if(s.state==='windup'){s.t+=dt;if(s.t>=c.windup){stats.shots++;s.state='strike';s.t=0;s.center=player.ang;s.hit.clear();const vdHv=!!s.wave;if(s.wave){s.wave=false;const q=player.ang;s.wv.list.push({x:player.x+Math.cos(q)*(player.r+22),y:player.y+Math.sin(q)*(player.r+22),a:q,d:0,f:0,hit:new Set()})}s.trails.push(s.tr={ctr:s.center,a0:s.rest*(h+0.5),a1:s.rest*(h+0.5),R:player.r+upMeleeReach(c.len),f:0,max:0.4,done:false,sm:true,hot:0.6*Math.floor(s.fx)/f.max,vd:charId==='blast'?vdMk(s,vdHv,0):null})}}
 else if(s.state==='strike'){
  s.t+=dt;const p=Math.min(1,s.t/c.strike),a0=s.rest*(h+0.5),pos=a0-s.rest*(c.arc+0.75)*swing(p),lo=Math.min(a0,pos),hi=Math.max(a0,pos);s.tr.a1=pos;if(s.tr.vd)vdSparks(s.tr,pos);
  for(const e of enemies){
   if(s.hit.has(e)||!e.health.alive)continue;
   const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy);
   if(d>player.r+upMeleeReach(c.len)+e.r)continue;
   const r=angDiff(Math.atan2(dy,dx)-s.center),tol=Math.asin(Math.min(1,e.r/Math.max(d,e.r)));
   if(Math.abs(r)<=h+tol&&r>=lo-tol&&r<=hi+tol){ // 1 golpe por enemigo y tajo
    s.hit.add(e);e.cutAng=Math.atan2(dy,dx)+1.5708;e.cutAt=performance.now();const dm=e.health.damage(c.dmg);
     if(dm>0){addDmg(e.x,e.y,dm,charId==='maki'?'#ffd5df':'#ffe066');(s.tr.vd?vdImpact(e,s.tr,s):burst(e.x,e.y,charId==='maki'?'#f46b91':'#ff3b4a',4));s.fx=Math.min(f.max,s.fx+f.perHit);s.fxT=f.grace;if(!CHARS[charId].noUlt&&u&&!mkAw())U.charge=Math.min(u.max,U.charge+u.perHit)}
   }
  }
  if(p>=1){if(s.tr.vd)vdFinish(s.tr);achMelee(s.hit.size);if(s.hit.size)stats.hits++;if(!s.tr.vd){const dd=decal('slash',player.x,player.y,s.tr.R,1.6);dd.R=s.tr.R;dd.sa=s.center+s.tr.a0;dd.sb=s.center+s.tr.a1;dd.red=true}s.state='recovery';s.t=0;s.rest=-s.rest;s.tr.done=true} // la espada queda donde termino; el proximo tajo va en sentido contrario
 }else if(s.state==='recovery'){s.t+=dt;s.center+=angDiff(player.ang-s.center)*Math.min(1,dt*10);if(s.t>=c.recovery)s.state='idle'}
}
// ---- ULTI: HOJA DE LA RETRIBUCION (la carga sube cada 1.2 s hasta 3; 1 solo ataque; auto tras 2 s en la 3a) ----
function updateUlt(dt){
 const s=player.sw,c=CHARS[charId].melee,u=c.ult,U=s.ult,h=u.arc/2,k=s.rest,N=u.dmg.length;
 U.t+=dt;if(!mouse.down)U.armed=true; // hay que soltar y volver a hacer clic para atacar
 if(U.ph==='in'){ // la espada se va hacia atras y crece
  const p=Math.min(1,U.t/u.inT);U.a=U.aFrom+(h+u.back-U.aFrom)*smooth(p);U.m=U.mFrom+(u.scale[0]-U.mFrom)*smooth(p);
  if(p>=1){U.ph='charge';U.t=0;U.lvl=0}
 }else if(U.ph==='charge'){ // las cargas suben solas: una cada 1.2 s, hasta 3
  U.a=h+u.back;
  const lv=Math.min(N,Math.floor(U.t/u.charge));
  if(lv>U.lvl){U.lvl=lv;U.flash=0.25;hitStop=Math.max(hitStop,0.05);shake=Math.max(shake,5+lv);
   rings.push({x:player.x,y:player.y,t:0,max:0.4,r0:player.r,r1:60+lv*45,col:'255,30,55',w:6});rings.push({x:player.x,y:player.y,t:0,max:0.28,r0:player.r,r1:40+lv*30,col:'255,200,205',w:3})}
  {const tipD=player.r+upMeleeReach(c.len)*U.m,ta=player.ang+k*U.a;if(Math.random()<dt*(14+16*U.lvl)&&parts.length<150*Q.p){ // chispas que se acumulan en la hoja
   const q=Math.random()*tipD*0.9+player.r,m=0.4+Math.random()*0.3;parts.push({x:player.x+Math.cos(ta)*q,y:player.y+Math.sin(ta)*q,vx:(Math.random()-0.5)*80,vy:(Math.random()-0.5)*80-20,t:m,max:m,color:Math.random()<0.5?'#ffc9cf':'#ff2a3d',s:2+Math.random()*2.5})}}
  U.flash=Math.max(0,U.flash-dt);
  U.m+=(u.scale[Math.min(N-1,Math.floor(U.t/u.charge))]-U.m)*Math.min(1,dt*12); // al EMPEZAR cada barra el tamano sube: x2, x4, x6
  // UN solo ataque, con la carga que tenga en ese momento; la 3a se lanza sola tras 2 s
  if(U.lvl>=1&&((U.armed&&mouse.down)||(U.lvl===N&&U.t>=N*u.charge+u.auto))){
   stats.shots++;U.ph='strike';U.t=0;s.center=player.ang;s.hit.clear();U.hitLv=U.lvl;flashT=0.24;flashLv=U.lvl;shake=Math.max(shake,4+3*U.lvl);crackT=0.35;crackAng=s.center;crackSd=Math.random()*1e6|0;s.trails.push(s.tr={ctr:s.center,a0:k*(h+u.back),a1:k*(h+u.back),R:player.r+upMeleeReach(c.len)*U.m,f:0,max:0.6,done:false,hot:[0.6,0.8,1][U.lvl-1],vd:charId==='blast'?vdMk(s,true,U.lvl):null});
  }
 }else if(U.ph==='strike'){
  const p=Math.min(1,U.t/u.strike),a0=k*(h+u.back),pos=a0-k*(u.arc+u.back+0.25)*easeOut(p);
  sweepHit(s,s.center,h,c.len*U.m,a0,pos,u.dmg[U.hitLv-1],'#ff2a3d');s.tr.a1=pos;if(s.tr.vd)vdSparks(s.tr,pos);
  if(p>=1){if(s.hit.size)stats.hits++;{const dd=decal('slash',player.x,player.y,s.tr.R,s.tr.vd?0.8:3.2);dd.R=s.tr.R;dd.sa=s.center+s.tr.a0;dd.sb=s.center+s.tr.a1;dd.red=true}U.ph='rec';U.t=0;s.rest=-k;s.tr.done=true}
 }else if(U.ph==='rec'){
  s.center+=angDiff(player.ang-s.center)*Math.min(1,dt*10);
  if(U.t>=u.rec){U.ph='out';U.t=0;U.mFrom=U.m}
 }else if(U.ph==='out'){ // la espada vuelve a su tamano normal
  const p=Math.min(1,U.t/u.outT);U.m=U.mFrom+(1-U.mFrom)*smooth(p);U.a=h+(c.arc/2-h)*smooth(p);
  s.center+=angDiff(player.ang-s.center)*Math.min(1,dt*10);
  if(p>=1){s.state='idle';s.t=0}
 }
}
function drawSoftTrail(tr,px,py){ // estela suave como luz: cubre toda la hoja (de la empuñadura a la punta), se desvanece hacia atrás y brilla en el filo
 const span=tr.a1-tr.a0;if(Math.abs(span)<0.03)return;
 const hot=tr.hot||0,fade=1-(tr.done?tr.f/tr.max:0),R=tr.R*1.02,r0=player.r*0.9,A0=tr.ctr+tr.a0,N=Math.max(12,Math.ceil(Math.abs(span)*26)),k=0.85+0.35*hot;
 const gr=ctx.createRadialGradient(px,py,r0,px,py,R);
 gr.addColorStop(0,'rgba(255,40,60,0)');gr.addColorStop(0.3,'rgba(255,45,65,.16)');gr.addColorStop(0.7,'rgba(255,85,100,.42)');gr.addColorStop(1,'rgba(255,205,210,.85)');
 ctx.save();ctx.fillStyle=gr;
 for(let j=0;j<N;j++){ // rebanadas finas con opacidad que crece hacia el filo (sin saltos visibles)
  const u=(j+1)/N,sa=A0+span*j/N,sb=A0+span*(j+1)/N,lo=Math.min(sa,sb),hi=Math.max(sa,sb)+0.012;
  ctx.globalAlpha=Math.min(1,fade*k*Math.pow(u,1.7));
  ctx.beginPath();ctx.arc(px,py,R,lo,hi);ctx.arc(px,py,r0,hi,lo,true);ctx.closePath();ctx.fill()}
 const la=A0+span,c=Math.cos(la),s=Math.sin(la),lg=ctx.createLinearGradient(px+c*r0,py+s*r0,px+c*R,py+s*R);
 lg.addColorStop(0,'rgba(255,60,80,0)');lg.addColorStop(1,'rgba(255,235,238,1)');
 ctx.globalCompositeOperation='lighter';ctx.strokeStyle=lg;ctx.lineCap='round';
 for(const[w,m]of[[10,0.3],[3,1]]){ctx.globalAlpha=Math.min(1,fade*(0.6+0.4*hot)*m);ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(px+c*r0,py+s*r0);ctx.lineTo(px+c*R,py+s*R);ctx.stroke()}
 ctx.restore();
}
function drawTrail(tr,px,py){ if(tr.vd){drawVdSlash(tr,px,py);return} if(tr.sm){drawSoftTrail(tr,px,py);return} // rastro rojo luminoso y notorio: más intenso hacia el filo, con brillo aditivo; se desvanece tras el corte. tr.hot (0..1): más ancho y brillante
 if(Math.abs(tr.a1-tr.a0)<0.03)return;
 const hot=tr.hot||0,fade=1-(tr.done?tr.f/tr.max:0),N=14,A0=tr.ctr+tr.a0,A1=tr.ctr+tr.a1,R=tr.R,r0=R*(0.5-0.15*hot),sc=Math.max(1,R/150)*(1+0.8*hot),gi=1+0.8*hot;
 ctx.lineCap='butt';
 for(let j=0;j<N;j++){
  const sa=A0+(A1-A0)*j/N,sb=A0+(A1-A0)*(j+1)/N,lo=Math.min(sa,sb),hi=Math.max(sa,sb)+0.015,u=(j+1)/N,a=fade*(0.2+0.8*u*u);
  ctx.fillStyle='rgba(255,30,50,'+(0.42*a)+')';
  ctx.beginPath();ctx.arc(px,py,R,lo,hi);ctx.arc(px,py,r0,hi,lo,true);ctx.closePath();ctx.fill();
  for(const[w,al,c]of[[22,0.22,'255,10,40'],[10,0.5,'255,50,65'],[3.2,0.95,'255,200,205']]){
   ctx.strokeStyle='rgba('+c+','+(al*a)+')';ctx.lineWidth=w*sc;ctx.beginPath();ctx.arc(px,py,R,lo,hi);ctx.stroke();
  }
  ctx.save();ctx.globalCompositeOperation='lighter'; // brillo: halo rojo + núcleo rosa-blanco
  ctx.fillStyle='rgba(255,40,60,'+(0.2*gi*a)+')';
  ctx.beginPath();ctx.arc(px,py,R,lo,hi);ctx.arc(px,py,R*0.78,hi,lo,true);ctx.closePath();ctx.fill();
  for(const[w,al,c]of[[13,0.4,'255,30,50'],[5,0.8,'255,120,130'],[1.8,1,'255,240,240']]){
   ctx.strokeStyle='rgba('+c+','+(al*gi*a)+')';ctx.lineWidth=w*sc;ctx.beginPath();ctx.arc(px,py,R,lo,hi);ctx.stroke();
  }
  ctx.restore();
 }
}
// ---- VENDETTA · tajo de energía: media luna afilada (borde carmesí, interior rojo, núcleo blanco), sombra, estela residual, chispas e impacto.
// Solo se activa cuando el tajo lleva tr.vd (únicamente Vendetta): Maki, Steve y el resto siguen con su dibujo de siempre. Es solo visual: no toca daño, alcance ni tiempos.
const vdFx=[]; // impactos en curso (destello + marcas de corte + onda angular), vida < 0.3 s
function vdMk(s,hv,lv){ // variación por golpe: cada tajo consecutivo alterna forma, grosor y estela; hv = golpe potente (Tajo de arco / ulti)
 const n=s.vdn=(s.vdn||0)+1,alt=n&1,r=Math.random();
 return{n,alt,hv:!!hv,lv:lv||0,th:(alt?0.9:1.05)*(0.94+0.12*r),pk:alt?0.58:0.68,gd:alt?0.1:0.06,tl:alt?0.04:0.1,sp:0.9+0.2*r,lp:undefined,sa:0,cnt:0};
}
const vdW=(u,pk)=>u<=0||u>=1?0:u<pk?Math.pow(Math.sin(u/pk*1.5708),1.35):Math.pow(Math.cos((u-pk)/(1-pk)*1.5708),0.85); // perfil de la media luna: cola larga y fina, panza gruesa, punta afilada
function vdPath(px,py,aT,aH,Ro,T,pk,io,ii){ // media luna entre la cola (aT) y la cabeza (aH): borde exterior en Ro-T·io, interior en Ro-T·ii
 const sp=aH-aT,N=Math.max(10,Math.min(64,Math.ceil(Math.abs(sp)*16)));
 ctx.beginPath();
 for(let i=0;i<=N;i++){const u=i/N,a=aT+sp*u,r=Ro-T*io*vdW(u,pk);ctx[i?'lineTo':'moveTo'](px+Math.cos(a)*r,py+Math.sin(a)*r)}
 for(let i=N;i>=0;i--){const u=i/N,a=aT+sp*u,r=Ro-T*ii*vdW(u,pk);ctx.lineTo(px+Math.cos(a)*r,py+Math.sin(a)*r)}
 ctx.closePath();
}
function vdRamp(px,py,lo,hi,dir,rgb,k){ // degradado cónico: opaco hacia la cabeza (la hoja), transparente hacia la cola
 if(!ctx.createConicGradient)return'rgba('+rgb+','+(0.75*k)+')';
 const g=ctx.createConicGradient(lo,px,py),f=Math.max(1e-4,(hi-lo)/6.283185);
 for(let i=0;i<=6;i++){const v=i/6,u=dir>0?v:1-v,q=Math.min(1,u/0.6),a=k*(0.2+0.8*q*q*(3-2*q));g.addColorStop(Math.min(1,v*f),'rgba('+rgb+','+a.toFixed(3)+')')}
 return g;
}
function drawVdSlash(tr,px,py){
 const V=tr.vd,done=tr.done,fT=done?Math.min(1,tr.f/tr.max):0;
 if(Math.abs(tr.a1-tr.a0)<0.03)return;
 const fade=done?Math.pow(1-fT,1.5):1;if(fade<0.02)return;
 const hv=V.hv,R=tr.R,hot=tr.hot||0,A0=tr.ctr+tr.a0,A1=tr.ctr+tr.a1;
 let aT=A0+(A1-A0)*V.tl;
 if(done)aT+=(A1-aT)*smooth(Math.min(1,fT/0.85))*0.9; // al acabar el golpe la cola se recoge hacia la hoja
 const sp=A1-aT,span=Math.abs(sp);if(span<0.04)return;
 const rd=sp>=0?1:-1,lo=Math.min(aT,A1),hi=Math.max(aT,A1),gr=smooth(Math.min(1,span/0.8)); // el arco se forma rápido al empezar
 const fr=R>260?Math.min(0.55,Math.max(0.19,1-360/R)):hv?0.33:0.245,T=Math.min(R*Math.min(0.6,fr*V.th*(1+0.22*hot))*gr,span*R*0.34),pk=V.pk; // ulti: el arco gigante se ensancha hacia dentro para seguir viéndose en pantalla
 ctx.save();
 // 1) profundidad: sombra oscura desplazada detrás del arco para que destaque sobre el mapa
 for(const[k,al,ox,oy]of[[1.35,0.08,2,4],[1.12,0.26,2,3]]){ctx.fillStyle='rgba(10,0,8,'+al*fade+')';vdPath(px+ox,py+oy,aT,A1,R+2,T*k,pk,0,1);ctx.fill()}
 // 2) estela residual: silueta más oscura y transparente, algo desplazada y retrasada, que se apaga rápido (los golpes potentes llevan dos)
 for(let g=0;g<(hv?2:1);g++){
  const lag=g?0.46:0.66,gH=A0+(A1-A0)*(done?lag+(1-lag)*smooth(Math.min(1,fT*2)):lag),gT=A0+(A1-A0)*(0.06+0.1*g),ga=Math.max(0,1-fT*2.2)*(g?0.24:0.42);
  if(ga>0.01&&Math.abs(gH-gT)>0.05){ctx.fillStyle=vdRamp(px,py,Math.min(gT,gH),Math.max(gT,gH),gH>=gT?1:-1,'96,6,26',ga);vdPath(px,py,gT,gH,R*(1-V.gd*(1+g*0.9)),T*(0.85-0.1*g),0.5,0,1);ctx.fill()}
 }
 // 3) cuerpo: borde carmesí oscuro, interior rojo brillante y núcleo blanco muy fino en el filo
 for(const[rgb,k,io,ii]of[['124,8,30',1,0,1],['208,20,44',0.96,0.08,0.9],['255,52,74',1,0.14,0.72]]){ctx.fillStyle=vdRamp(px,py,lo,hi,rd,rgb,k*fade);vdPath(px,py,aT,A1,R,T,pk,io,ii);ctx.fill()}
 ctx.globalCompositeOperation='lighter';
 for(const[rgb,k,io,ii,mw]of[['255,150,162',0.75,0.17,0.46,30],['255,255,255',1,0.2,0.33,7]]){ctx.fillStyle=vdRamp(px,py,lo,hi,rd,rgb,k*fade);vdPath(px,py,aT,A1,R,T,pk,io,Math.min(ii,io+mw/T));ctx.fill()}
 if(Q.fx){ // distorsión del aire: dos filos finísimos desplazados hacia fuera
  ctx.lineWidth=1.3;for(const[o,k]of[[0.16,0.14],[0.34,0.08]]){ctx.strokeStyle=vdRamp(px,py,lo,hi,rd,'255,170,180',k*fade);ctx.beginPath();ctx.arc(px,py,R+T*o,lo+span*0.25*(rd>0?1:0),hi-span*0.25*(rd>0?0:1));ctx.stroke()}}
 // 4) destello en la punta: ligero en el golpe normal, más intenso y breve en los potentes (pico justo al llegar a la máxima extensión)
 const fl=hv?(done?Math.pow(1-fT,3):0.2):(done?0.5*Math.pow(1-fT,3):0.22);
 if(fl>0.03){const hx=px+Math.cos(A1)*(R-T*0.25),hy=py+Math.sin(A1)*(R-T*0.25),rr=Math.min(hv?200:100,T*(hv?1.7:1.2)),g=ctx.createRadialGradient(hx,hy,0,hx,hy,rr);
  g.addColorStop(0,'rgba(255,255,255,'+fl+')');g.addColorStop(0.35,'rgba(255,90,110,'+0.55*fl+')');g.addColorStop(1,'rgba(255,30,55,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(hx,hy,rr,0,7);ctx.fill()}
 ctx.restore();
}
function vdSparks(tr,pos){ // chispas afiladas que salen disparadas por la trayectoria de la punta (pocas: se reparten por el arco recorrido)
 const V=tr.vd,prev=V.lp===undefined?tr.a0:V.lp;V.lp=pos;
 const da=pos-prev;if(!da)return;
 const hv=V.hv,big=tr.R>260,cap=big?10+3*V.lv:hv?9:5,dir=da>0?1:-1;
 V.sa+=Math.abs(da)*(big?2.6:hv?3.6:2.4);
 while(V.sa>=1){V.sa-=1;
  if(V.cnt>=cap||parts.length>=140*Q.p)continue;V.cnt++;
  const a=tr.ctr+prev+da*Math.random(),rr=big?Math.min(tr.R,260+190*Math.random()):tr.R*(0.97+0.06*Math.random()),tx=-Math.sin(a)*dir,ty=Math.cos(a)*dir,aa=Math.atan2(ty,tx)+(Math.random()-0.5)*0.5;
  const sp=(250+170*Math.random())*(hv?1.2:1)*V.sp*(big?1.5:1),ro=(70+90*Math.random())*(big?1.4:1),m=(0.17+0.14*Math.random())*(big?1.3:1),c=Math.random();
  parts.push({x:player.x+Math.cos(a)*rr,y:player.y+Math.sin(a)*rr,vx:Math.cos(aa)*sp+Math.cos(a)*ro,vy:Math.sin(aa)*sp+Math.sin(a)*ro,t:m,max:m,color:c<0.35?'#ffffff':c<0.75?'#ff6070':'#ff2a3d',s:1.5+1.3*Math.random()+(hv?0.4:0),ln:1});
 }
}
function vdSpark(p){ // chispa afilada: aguja que se alarga con la velocidad y se encoge al frenar
 const sp=Math.hypot(p.vx,p.vy);if(sp<8)return;
 const ux=p.vx/sp,uy=p.vy/sp,L=Math.min(36,sp*0.075),w=p.s*0.62+0.5;
 ctx.fillStyle=p.color;ctx.beginPath();ctx.moveTo(p.x+ux*w*1.6,p.y+uy*w*1.6);ctx.lineTo(p.x-uy*w,p.y+ux*w);ctx.lineTo(p.x-ux*L,p.y-uy*L);ctx.lineTo(p.x+uy*w,p.y-ux*w);ctx.closePath();ctx.fill();
}
function vdFxAt(x,y,ta,sa,ra,r,hv,lt){ // impacto en el punto real de contacto: ta = eje de las marcas, sa = dirección de las chispas, ra = dirección de la onda
 if(vdFx.length>=24)vdFx.shift();
 vdFx.push({x,y,ta,ra,r,hv,t:0,max:hv?0.3:0.24,lite:lt||vdFx.length>8||!Q.fx,sg:Math.random()<0.5?1:-1});
 for(let i=0;i<(lt?1:hv?3:2)&&parts.length<140*Q.p;i++){const aa=sa+(Math.random()-0.5)*0.7,sp=200+Math.random()*190,m=0.14+Math.random()*0.12;
  parts.push({x,y,vx:Math.cos(aa)*sp,vy:Math.sin(aa)*sp,t:m,max:m,color:i?'#ff5a6a':'#ffffff',s:1.5+Math.random()*1.2+(hv?0.5:0),ln:1})}
}
function vdImpact(e,tr,s){ // golpe de espada: el contacto cae donde la punta atraviesa al enemigo (borde cercano si apenas llega)
 const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy)||1,th=Math.atan2(dy,dx),dc=Math.max(d-e.r*0.85,Math.min(tr.R*0.96,d-e.r*0.1)),sg=-s.rest*1.5708;
 vdFxAt(player.x+dx/d*dc,player.y+dy/d*dc,th+sg,th+sg,th,e.r,tr.vd.hv);
}
function vdWaveImpact(e,w){const ca=Math.cos(w.a),sa=Math.sin(w.a);vdFxAt(e.x-ca*e.r*0.4,e.y-sa*e.r*0.4,w.a+1.5708,w.a,w.a,e.r,false,true)} // onda de tajo: contacto en la cara por la que entra
function drawVdFx(){
 if(!vdFx.length)return;
 ctx.save();
 for(const f of vdFx){
  const k=f.t/f.max,hv=f.hv;
  if(k<0.45){ // destello blanco-rojo muy breve
   const kf=1-k/0.45,rad=(f.r*0.6+12)*(hv?1.5:1)*(0.55+0.45*easeOut(Math.min(1,k/0.18))),g=ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,rad);
   g.addColorStop(0,'rgba(255,255,255,'+0.8*kf+')');g.addColorStop(0.35,'rgba(255,110,125,'+0.5*kf+')');g.addColorStop(1,'rgba(255,30,55,0)');
   ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.beginPath();ctx.arc(f.x,f.y,rad,0,7);ctx.fill();ctx.globalCompositeOperation='source-over'}
  const ext=easeOut(Math.min(1,k/0.28)),al=1-smooth(Math.max(0,(k-0.3)/0.7));
  if(al>0.02){ // dos o tres marcas de corte afiladas
   const nm=f.lite?1:hv?3:2,L0=Math.min(56,f.r*0.62+15)*(hv?1.25:1);
   for(let i=0;i<nm;i++){
    const ang=f.ta+[0,0.4,-0.32][i]*f.sg,lat=[0,7,-8][i]*f.sg,L=L0*[1,0.78,0.6][i]*ext,w=(hv?3.4:2.6)*(1-0.5*k)*(i?0.8:1),c=Math.cos(ang),s=Math.sin(ang),cx=f.x-s*lat,cy=f.y+c*lat;
    for(const[kw,kl,col]of[[1.9,1.05,'rgba(90,0,18,'+0.7*al+')'],[1,1,'rgba(255,52,74,'+0.95*al+')'],[0.38,0.92,'rgba(255,255,255,'+al+')']]){
     const ww=w*kw,LL=L*kl;ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(cx-c*LL,cy-s*LL);ctx.lineTo(cx-s*ww,cy+c*ww);ctx.lineTo(cx+c*LL,cy+s*LL);ctx.lineTo(cx+s*ww,cy-c*ww);ctx.closePath();ctx.fill()}
   }
  }
  if(!f.lite){ // pequeña onda angular que se abre hacia delante y se apaga enseguida
   const aw=1-k,rr=f.r*0.45+6+(f.r+28+(hv?18:0)-f.r*0.45-6)*easeOut(k),Tw=(hv?11:8)*aw+1;
   if(aw>0.03){ctx.fillStyle='rgba(255,70,90,'+0.8*aw*aw+')';vdPath(f.x,f.y,f.ra-0.95,f.ra+0.95,rr,Tw,0.5,0,1);ctx.fill();
    ctx.fillStyle='rgba(255,235,238,'+0.9*aw*aw+')';vdPath(f.x,f.y,f.ra-0.8,f.ra+0.8,rr,Tw,0.5,0.15,0.4);ctx.fill()}}
 }
 ctx.restore();
}
const SWK=1.475; // la espada se dibuja un 25% más grande (el alcance real ya lo incluye CHARS.blast.melee.len)
let vdFace=1; // cara de la hoja: +1 filo hacia +y, -1 espejada (lo mueve js/62)
function drawBlade(b,R,col,gl=1){ // espada roja: hoja con bordes negros y aura roja; gl = brillo (más alto en la ulti)
 const g=b+15,bx=g+7,aura=Math.min(1,0.45+0.14*gl);
 ctx.save();ctx.scale(1,Math.abs(vdFace)<0.12?(vdFace<0?-0.12:0.12):vdFace);
 ctx.fillStyle='#14060a';ctx.fillRect(b+3,-2.5,13,5); // empuñadura negra con vendas rojas
 ctx.strokeStyle='#e8213a';ctx.lineWidth=1;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(b+6+i*3.5,-2.5);ctx.lineTo(b+6+i*3.5,2.5);ctx.stroke()}
 ctx.fillStyle='#d11a2a';ctx.beginPath();ctx.moveTo(b-2,0);ctx.lineTo(b+4,-4);ctx.lineTo(b+4,4);ctx.closePath();ctx.fill();ctx.strokeStyle='#000';ctx.lineWidth=1.2;ctx.stroke(); // pomo
 const blade=()=>{ctx.beginPath();ctx.moveTo(bx,-6.5);ctx.lineTo(R,-6.5);ctx.lineTo(R-16,6.5);ctx.lineTo(bx,6.5);ctx.closePath()};
 const gr=ctx.createLinearGradient(0,-6.5,0,6.5);gr.addColorStop(0,'#3d030c');gr.addColorStop(0.5,'#c01428');gr.addColorStop(1,'#ff8a96');
 ctx.save();ctx.shadowColor='rgba(255,25,45,'+aura+')'; // aura roja
 ctx.shadowBlur=8+12*gl;blade();ctx.fillStyle=gr;ctx.fill();
 if(gl>1.6){ctx.shadowBlur=14+16*gl;ctx.fill()}
 ctx.restore();
 ctx.lineJoin='round';blade();ctx.strokeStyle='#000';ctx.lineWidth=3.4;ctx.stroke(); // borde negro
 ctx.strokeStyle='rgba(255,215,220,.9)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(bx+6,0);ctx.lineTo(R-20,0);ctx.stroke(); // filo central
 ctx.beginPath();ctx.moveTo(g-3,-12);ctx.lineTo(g+5,-9);ctx.lineTo(g+7,-3);ctx.lineTo(g+7,3);ctx.lineTo(g+5,9);ctx.lineTo(g-3,12);ctx.lineTo(g+1,0);ctx.closePath(); // guarda negra con filo rojo
 ctx.fillStyle='#0a0306';ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle='#ff2a3d';ctx.stroke();ctx.lineJoin='miter';
 ctx.fillStyle='#ff2a3d';ctx.beginPath();ctx.arc(g+3,0,2.6,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.arc(g+2.4,-0.8,0.9,0,7);ctx.fill(); // gema
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round'; // brillo aditivo a lo largo de la hoja
 for(const[w,al,c]of[[10+2.5*gl,0.16,'255,20,45'],[4+1.4*gl,0.4,'255,70,85'],[2,0.9,'255,235,235']]){
  ctx.strokeStyle='rgba('+c+','+Math.min(1,al*(0.5+0.4*gl))+')';ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(bx+4,0);ctx.lineTo(R-8,0);ctx.stroke()}
 ctx.restore();
 ctx.strokeStyle='#fff';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(bx+2,5);ctx.lineTo(R-15,5);ctx.lineTo(R-2,-5.5);ctx.stroke(); // filo: cara que corta
 ctx.fillStyle='#14060a';ctx.fillRect(bx+2,-6.5,R-bx-6,3);ctx.fillStyle='#ff2a3d'; // lomo oscuro con dientes
 for(let x=bx+10;x<R-12;x+=9){ctx.beginPath();ctx.moveTo(x,-6.5);ctx.lineTo(x-4,-10);ctx.lineTo(x+4,-6.5);ctx.fill()}
 ctx.restore();
}
function drawMakiDash(){ // Embestida: estela de corte rosada, ecos alargados y líneas de velocidad (mismo estilo que el Paso Aéreo de Ram y los ecos de Killua)
 const d=player.mk;if(!d||(d.t<=0&&d.fade<=0))return;
 const on=d.t>0,k=on?1:d.fade/0.32,x1=on?player.x:d.ex,y1=on?player.y:d.ey,x0=d.sx,y0=d.sy,L=Math.hypot(x1-x0,y1-y0);if(L<6)return;
 const ux=(x1-x0)/L,uy=(y1-y0)/L,px=-uy,py=ux,R=player.r,ang=Math.atan2(uy,ux),t=performance.now()/1000,c1=d.aw?'255,90,135':'217,84,120';
 ctx.save();
 if(on){const ag=ctx.createRadialGradient(x1,y1,R*0.4,x1,y1,R+34);ag.addColorStop(0,'rgba(255,125,154,.34)');ag.addColorStop(1,'rgba(255,125,154,0)');ctx.fillStyle=ag;ctx.beginPath();ctx.arc(x1,y1,R+34,0,7);ctx.fill()} // aura rosada mientras embiste
 const g=ctx.createLinearGradient(x1,y1,x0,y0);g.addColorStop(0,'rgba(255,170,195,'+0.52*k+')');g.addColorStop(0.55,'rgba('+c1+','+0.26*k+')');g.addColorStop(1,'rgba('+c1+',0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1+px*R*0.9,y1+py*R*0.9);ctx.lineTo(x1-px*R*0.9,y1-py*R*0.9);ctx.closePath();ctx.fill(); // estela: cuña que se afina hacia el punto de salida
 for(let i=1;i<=6;i++){const dist=Math.min(L,i*11);ctx.save();ctx.translate(x1-ux*dist,y1-uy*dist);ctx.rotate(ang);ctx.globalAlpha=0.3*k*(1-i/7);ctx.fillStyle=i%2?'#ff7d9a':'#ffe1e8';ctx.beginPath();ctx.ellipse(0,0,R*(1+i*0.1),R*(1-i*0.09),0,0,7);ctx.fill();ctx.restore()} // ecos alargados
 ctx.lineCap='round';
 for(let i=-3;i<=3;i++){const off=i*R*0.3,len=Math.min(L,45+30*Math.abs(Math.sin(i*2.3+t*30))),sx=x1+px*off-ux*R*0.4,sy=y1+py*off-uy*R*0.4,g2=ctx.createLinearGradient(sx,sy,sx-ux*len,sy-uy*len);g2.addColorStop(0,'rgba(255,240,244,'+0.75*k+')');g2.addColorStop(1,'rgba(255,125,154,0)');ctx.strokeStyle=g2;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx-ux*len,sy-uy*len);ctx.stroke()} // líneas de velocidad
 const g3=ctx.createLinearGradient(x1,y1,x0,y0);g3.addColorStop(0,'rgba(255,90,130,'+0.4*k+')');g3.addColorStop(1,'rgba(255,90,130,0)');ctx.strokeStyle=g3;ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x0,y0);ctx.stroke(); // filo de corte: halo rosado + línea blanca
 const g4=ctx.createLinearGradient(x1,y1,x0,y0);g4.addColorStop(0,'rgba(255,255,255,'+0.95*k+')');g4.addColorStop(1,'rgba(255,255,255,0)');ctx.strokeStyle=g4;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x0,y0);ctx.stroke();
 ctx.restore();
}
function drawNaginata(px,py,ang,len,gl=1,thrust=false){
 const t=performance.now()/1000,hot=thrust?1:0;
 ctx.save();ctx.translate(px,py);ctx.rotate(ang);ctx.translate(player.r*0.78,0);
 const tx=len,ty=-27,bx=len-54,end=bx+8; // punta de la hoja en (len,ty); base de la hoja en bx; el mango termina dentro del collar
 ctx.lineCap='round';ctx.lineJoin='round';
 // ---- mango: laca oscura, empuñadura trenzada y herrajes dorados ----
 ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=10.5;ctx.beginPath();ctx.moveTo(-9,1.2);ctx.lineTo(end,1.2);ctx.stroke();
 const shaft=ctx.createLinearGradient(0,-4,0,4);shaft.addColorStop(0,'#8a4562');shaft.addColorStop(0.45,'#5a2640');shaft.addColorStop(1,'#1f0f1e');
 ctx.strokeStyle=shaft;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-9,0);ctx.lineTo(end,0);ctx.stroke();
 ctx.strokeStyle='rgba(255,205,222,.38)';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-6,-1.8);ctx.lineTo(end,-1.8);ctx.stroke(); // brillo de la laca
 const gripE=Math.min(46,bx-30); // empuñadura trenzada (patrón de rombos)
 ctx.strokeStyle='#150b17';ctx.lineWidth=7.3;ctx.beginPath();ctx.moveTo(-7,0);ctx.lineTo(gripE,0);ctx.stroke();
 ctx.save();ctx.beginPath();ctx.rect(-7,-3.7,gripE+7,7.4);ctx.clip();ctx.strokeStyle='rgba(214,170,78,.8)';ctx.lineWidth=1;
 for(let x=-9;x<gripE+6;x+=5){ctx.beginPath();ctx.moveTo(x,-4);ctx.lineTo(x+5,4);ctx.moveTo(x+5,-4);ctx.lineTo(x,4);ctx.stroke()}ctx.restore();
 const gold=ctx.createLinearGradient(0,-5,0,5);gold.addColorStop(0,'#fff0b0');gold.addColorStop(0.45,'#d9ab45');gold.addColorStop(1,'#7a5316');
 const band=(x,w)=>{ctx.fillStyle=gold;ctx.strokeStyle='#3b280d';ctx.lineWidth=1;ctx.beginPath();ctx.rect(x,-4.6,w,9.2);ctx.fill();ctx.stroke()};
 band(gripE,3.6);band(Math.max(gripE+10,(gripE+bx)/2),2.6);
 ctx.fillStyle=gold;ctx.strokeStyle='#3b280d';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-6,-4.8);ctx.lineTo(-12.5,-3.2);ctx.quadraticCurveTo(-15,0,-12.5,3.2);ctx.lineTo(-6,4.8);ctx.closePath();ctx.fill();ctx.stroke(); // contera (ishizuki)
 // ---- borla roja que ondea junto a la hoja ----
 {const sx=bx-6;ctx.strokeStyle='#8f1328';ctx.lineWidth=2.6;
  for(let i=0;i<3;i++){const sw=Math.sin(t*5+i*1.1)*(3+hot*4),L=15+i*3.5;ctx.beginPath();ctx.moveTo(sx,3);ctx.quadraticCurveTo(sx-L*0.3+sw,3+L*0.5,sx-L*0.7+sw*1.5,3+L);ctx.stroke()}
  ctx.strokeStyle='#e0364f';ctx.lineWidth=1.1;
  for(let i=0;i<3;i++){const sw=Math.sin(t*5+i*1.1)*(3+hot*4),L=15+i*3.5;ctx.beginPath();ctx.moveTo(sx,3);ctx.quadraticCurveTo(sx-L*0.3+sw,3+L*0.5,sx-L*0.7+sw*1.5,3+L);ctx.stroke()}
  ctx.fillStyle=gold;ctx.strokeStyle='#3b280d';ctx.lineWidth=1;ctx.beginPath();ctx.arc(sx,2.5,2.6,0,7);ctx.fill();ctx.stroke()}
 // ---- hoja: curva, de un solo filo, con línea de temple, canal y brillo que recorre el acero ----
 const blade=()=>{ctx.beginPath();ctx.moveTo(bx,-6.5);ctx.bezierCurveTo(bx+26,-9.5,tx-26,-12,tx,ty);ctx.bezierCurveTo(tx-3,-9,tx-22,5.5,bx+16,8.5);ctx.bezierCurveTo(bx+8,9.5,bx+3,8.5,bx,7);ctx.closePath()};
 const edgeAt=u=>{const x0=tx,y0=ty,x1=tx-3,y1=-9,x2=tx-22,y2=5.5,x3=bx+16,y3=8.5,m=1-u;return[m*m*m*x0+3*m*m*u*x1+3*m*u*u*x2+u*u*u*x3,m*m*m*y0+3*m*m*u*y1+3*m*u*u*y2+u*u*u*y3]}; // punto del filo (0 = punta, 1 = base)
 ctx.save();ctx.shadowColor='rgba(255,170,200,'+(0.2+0.32*hot+0.1*gl)+')';ctx.shadowBlur=6+9*gl;blade();ctx.fillStyle='#9aa4af';ctx.fill();ctx.restore();
 ctx.save();blade();ctx.clip();
 const steel=ctx.createLinearGradient(bx,-12,bx,9);steel.addColorStop(0,'#59636f');steel.addColorStop(0.38,'#c9d0d7');steel.addColorStop(0.5,'#8e98a4');steel.addColorStop(0.62,'#eef1f4');steel.addColorStop(1,'#ffffff'); // lomo oscuro, shinogi, bisel claro hacia el filo
 ctx.fillStyle=steel;ctx.fillRect(bx-4,-30,tx-bx+8,42);
 ctx.strokeStyle='rgba(40,48,58,.6)';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(bx+8,-3.8);ctx.bezierCurveTo(bx+30,-7,tx-30,-10,tx-8,-21);ctx.stroke(); // canal (hi) cerca del lomo
 ctx.strokeStyle='rgba(30,38,48,.55)';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(bx+8,0.2);ctx.bezierCurveTo(bx+30,-2.6,tx-30,-6,tx-3,-24);ctx.stroke(); // shinogi
 ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=1;ctx.beginPath(); // línea de temple (hamon) ondulada
 for(let i=0;i<=34;i++){const u=0.04+0.9*i/34,[ex,ey]=edgeAt(u),w=Math.sin(i*1.25)*1.1;if(i)ctx.lineTo(ex,ey-3.3+w);else ctx.moveTo(ex,ey-3.3+w)}ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,'+(0.85+0.15*hot)+')';ctx.lineWidth=1.8;ctx.beginPath(); // filo brillante
 for(let i=0;i<=22;i++){const[ex,ey]=edgeAt(0.02+0.95*i/22);if(i)ctx.lineTo(ex,ey-0.7);else ctx.moveTo(ex,ey-0.7)}ctx.stroke();
 const sp=((t*0.7+hot*0.5)%2.2)-0.5,sxp=bx+(tx-bx)*sp; // destello que recorre la hoja
 const sg=ctx.createLinearGradient(sxp-9,0,sxp+9,0);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(0.5,'rgba(255,255,255,'+(0.55+0.3*hot)+')');sg.addColorStop(1,'rgba(255,255,255,0)');
 ctx.save();ctx.translate(sxp,0);ctx.transform(1,0,-0.5,1,0,0);ctx.translate(-sxp,0);ctx.fillStyle=sg;ctx.fillRect(sxp-9,-30,18,42);ctx.restore();
 ctx.restore();
 blade();ctx.strokeStyle='#2c343e';ctx.lineWidth=1.6;ctx.stroke();
 // ---- collar dorado (habaki) y guarda (tsuba) ----
 ctx.fillStyle=gold;ctx.strokeStyle='#3b280d';ctx.lineWidth=1.2;ctx.beginPath();ctx.rect(bx-3,-6,9,12);ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.ellipse(bx+7,0,2.8,8.8,0,0,7);ctx.fillStyle='#2a1a10';ctx.fill();ctx.strokeStyle=gold;ctx.lineWidth=1.4;ctx.stroke();
 ctx.strokeStyle='rgba(255,240,180,.6)';ctx.lineWidth=0.8;ctx.beginPath();ctx.moveTo(bx-1,-4);ctx.lineTo(bx+5,-4);ctx.stroke();
 if(thrust){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(255,215,228,.7)';ctx.lineWidth=2+gl;ctx.beginPath();ctx.moveTo(bx+14,-4);ctx.bezierCurveTo(bx+34,-8,tx-26,-12,tx,ty);ctx.stroke();ctx.restore()}
 ctx.restore();
}
const AW_IMG=new Image();AW_IMG.src='assets/img_02.png'; // sprite del arma del Despertar (la imagen que adjuntaste, con fondo transparente; mango a la izquierda y punta a la derecha)
const AW_GX=55,AW_TIPX=486,AW_AY=60; // en píxeles del sprite: dónde se empuña, dónde está la punta y la altura del eje
function drawAwSword(px,py,ang,len,gl=1,thrust=false){
 const im=AW_IMG,m=player.mk,fl=m?(Math.abs(m.fl)<0.06?0.06*(m.fl<0?-1:1):m.fl):1,tm=performance.now()/1000;
 ctx.save();ctx.translate(px,py);ctx.rotate(ang);ctx.translate(player.r*0.78,0);
 if(im.complete&&im.naturalWidth){
  const sc=(len+5)/(AW_TIPX-AW_GX),w=im.naturalWidth*sc,h=im.naturalHeight*sc,pul=0.5+0.5*Math.sin(tm*6);
  ctx.save();ctx.scale(1,fl);
  ctx.shadowColor='rgba(255,70,115,'+Math.min(1,0.5+0.12*gl+(thrust?0.25:0))+')';ctx.shadowBlur=9+6*gl+(thrust?10:0)+3*pul;
  ctx.drawImage(im,-AW_GX*sc,-AW_AY*sc,w,h);
  ctx.restore();
  ctx.save();ctx.scale(1,fl);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=0.1+0.1*pul+(thrust?0.22:0)+Math.min(0.3,0.05*gl);ctx.drawImage(im,-AW_GX*sc,-AW_AY*sc,w,h);ctx.restore(); // brillo aditivo sobre la hoja
 }else{ // por si el sprite aún no cargó: hoja curva sencilla
  ctx.lineCap='round';ctx.strokeStyle='#15101a';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-8,0);ctx.lineTo(len*0.3,0);ctx.stroke();
  ctx.fillStyle='#e9eff6';ctx.strokeStyle='#15101a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(len*0.3,-4);ctx.quadraticCurveTo(len*0.7,-2,len+5,-16);ctx.quadraticCurveTo(len*0.7,10,len*0.3,6);ctx.closePath();ctx.fill();ctx.stroke()}
 ctx.restore();
}
function drawVdSwing(s,c,h,ang,gl,col){ // solo visual: estocada del brazo, hoja estirada, imágenes residuales y brillo al tomar impulso
 const px=player.x,py=player.y,k=s.rest,L=c.len/SWK,st=s.state==='strike',wu=s.state==='windup';
 const p=st?Math.min(1,s.t/c.strike):wu?Math.min(1,s.t/c.windup):0,v=st?Math.sin(p*Math.PI):0; // v: velocidad del golpe
 const reach=st?10*v:wu?-6*easeOut(p):0,len=st?1+0.14*v:wu?1-0.1*easeOut(p):1;
 if(st){const a0=k*(h+0.5);ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=5;i>=1;i--){const q=p-i*0.07;if(q<=0)continue;const a=s.center+a0-k*(c.arc+0.75)*swing(q),R=player.r+c.len*len,ca=Math.cos(a),sa=Math.sin(a),w=7;
   ctx.fillStyle='rgba(255,45,70,'+(0.34*(1-i/6))+')';ctx.beginPath();ctx.moveTo(px+ca*player.r-sa*w*0.5,py+sa*player.r+ca*w*0.5);ctx.lineTo(px+ca*R*0.82-sa*w,py+sa*R*0.82+ca*w);ctx.lineTo(px+ca*R,py+sa*R);ctx.lineTo(px+ca*R*0.82+sa*w,py+sa*R*0.82-ca*w);ctx.lineTo(px+ca*player.r+sa*w*0.5,py+sa*player.r-ca*w*0.5);ctx.fill()}
  ctx.restore()}
 ctx.save();ctx.translate(px,py);ctx.rotate(ang);ctx.translate(player.r+reach,0);ctx.scale(SWK*len,SWK*(1-0.12*v));drawBlade(0,L,col,gl+2.5*v+(wu?1.5*p*p:0));ctx.restore();
 if(wu&&p>0.55){const q=(p-0.55)/0.45,d=player.r+reach+c.len*len*(0.35+0.62*q),x=px+Math.cos(ang)*d,y=py+Math.sin(ang)*d,R=20*Math.sin(q*Math.PI)+2; // destello que recorre la hoja
  ctx.save();ctx.translate(x,y);ctx.rotate(q*1.6);ctx.globalCompositeOperation='lighter';ctx.fillStyle='#fff';
  ctx.beginPath();for(let i=0;i<8;i++){const a=i*0.7854,r=i%2?R*0.16:R;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.fill();ctx.restore()}
}
function vdFinish(tr){ // la punta frena en seco: onda corta y agujas que salen despedidas
 const a=tr.ctr+tr.a1,x=player.x+Math.cos(a)*tr.R*0.92,y=player.y+Math.sin(a)*tr.R*0.92,d=Math.sign(tr.a1-tr.a0)||1;
 rings.push({x,y,t:0,max:0.2,r0:4,r1:34,col:'255,80,100',w:4});shake=Math.max(shake,2.5);
 for(let i=0;i<7&&parts.length<140*Q.p;i++){const q=a+d*1.5708+(Math.random()-0.5)*0.9,v=170+220*Math.random(),m=0.16+0.12*Math.random();parts.push({x,y,vx:Math.cos(q)*v,vy:Math.sin(q)*v,t:m,max:m,color:i%3?'#ff4d62':'#fff',s:1.5+Math.random()*1.3,ln:1})}
}
function drawSword(){
 const s=player.sw,c=meleeC(),U=s.ult,uc=c.ult,k=s.rest,px=player.x,py=player.y,ult=s.state==='ult';
 for(const tr of s.trails)drawTrail(tr,px,py);
 let h=c.arc/2,m=1,ang,ctr=s.center,w0=0,w1=0,wa=0,wc='255,179,107',col='#fff';
 if(ult){
  h=uc.arc/2;m=U.m;wc='255,90,60';col='#ff9d85';
  if(U.ph==='in'){ctr=player.ang;ang=ctr+k*U.a}
  else if(U.ph==='charge'){
   ctr=player.ang;ang=ctr+k*(U.a+(0.01+0.012*U.lvl)*Math.sin(U.t*45));
   w0=-h;w1=h;wa=U.lvl>=1?0.06+0.07*U.lvl+0.25*U.flash:0.04;
  }else if(U.ph==='strike'){
   const p=Math.min(1,U.t/uc.strike),a0=k*(h+uc.back),pos=a0-k*(uc.arc+uc.back+0.25)*easeOut(p);
   ang=ctr+pos;w0=clamp(a0,-h,h);w1=clamp(pos,-h,h);wa=0.4;
  }else if(U.ph==='rec'){const q=U.t/uc.rec;ang=ctr+k*(h+0.25*(1-easeOut(q)));w0=-h;w1=h;wa=0.35*(1-q)}
  else ang=ctr+k*U.a;
 }else if(s.state==='windup'){const p=s.t/c.windup;ctr=player.ang;ang=ctr+k*(charId==='blast'?h+0.5*easeOut(Math.min(1,p))+0.035*p*p*Math.sin(performance.now()/14):h+0.5*smooth(p));w0=-h;w1=h;wa=0.1}
 else if(s.state==='strike'){const p=Math.min(1,s.t/c.strike),a0=k*(h+0.5),pos=a0-k*(c.arc+0.75)*swing(p);ang=ctr+pos;w0=clamp(a0,-h,h);w1=clamp(pos,-h,h);wa=0.35}
 else if(s.state==='recovery'){const q=s.t/c.recovery;ang=ctr+k*(h+0.25*(1-smooth(Math.min(1,q)))+(charId==='blast'?0.42*Math.sin(Math.min(1,q)*9.4248)*Math.pow(1-Math.min(1,q),2):0));w0=-h;w1=h;wa=0.3*(1-q)}
  else ang=player.ang+k*h;
  if(player.mk&&player.mk.t>0)ang=player.mk.a;
  else if(player.mk&&player.mk.rt>0&&s.state==='idle')ang=player.mk.a+angDiff(ang-player.mk.a)*smooth(1-player.mk.rt/0.14); // al acabar la Embestida el arma vuelve suave a su postura (antes pegaba un salto)
 const lvF=Math.floor(s.fx),tm=performance.now()/1000;
 if(mkAw()){const pl=0.5+0.5*Math.sin(tm*5),R2=player.r*2.7;ctx.save();ctx.globalCompositeOperation='lighter'; // aura rosada permanente del Despertar
  const ag=ctx.createRadialGradient(px,py,player.r*0.6,px,py,R2);ag.addColorStop(0,'rgba(255,70,110,'+(0.24+0.1*pl)+')');ag.addColorStop(1,'rgba(255,40,90,0)');
  ctx.fillStyle=ag;ctx.beginPath();ctx.arc(px,py,R2,0,7);ctx.fill();
  ctx.strokeStyle='rgba(255,160,185,'+(0.38+0.2*pl)+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(px,py,player.r+7+3*pl,0,7);ctx.stroke();ctx.restore()}
 if(!ult&&lvF>0){ctx.strokeStyle='rgba(255,40,60,'+(0.18+0.08*lvF+0.06*Math.sin(tm*8))+')';ctx.lineWidth=2+lvF;ctx.beginPath();ctx.arc(px,py,player.r+6+lvF*3.5,0,7);ctx.stroke()} // aro de Furia: crece con cada nivel
 if(ult&&U.ph==='charge'){ // aire distorsionado alrededor de la hoja
  const R0=player.r+c.len*m,tx=px+Math.cos(ang)*R0*0.8,ty=py+Math.sin(ang)*R0*0.8;ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=0;i<3;i++){const rr=R0*(0.25+0.16*i)+Math.sin(tm*9+i*2)*4;ctx.strokeStyle='rgba(255,50,70,'+(0.05+0.03*U.lvl)*(1-i*0.25)+')';ctx.lineWidth=3+U.lvl;ctx.beginPath();ctx.ellipse(tx,ty,rr,rr*(0.8+0.1*Math.sin(tm*7+i)),ang,0,7);ctx.stroke()}
  ctx.restore()}
 let gl=0.9+0.2*lvF; // brillo de la hoja: crece con la Furia y se dispara en la ulti
 if(ult){const q=U.ph==='rec'?U.t/uc.rec:0;
  gl=U.ph==='in'?2:U.ph==='charge'?2.6+0.9*U.lvl+3*U.flash+0.4*Math.sin(tm*18):U.ph==='strike'?5.5:U.ph==='rec'?5.5*(1-q)+2:2;
  if(U.ph!=='in'){const R0=player.r+c.len*m,tx=px+Math.cos(ang)*R0*0.65,ty=py+Math.sin(ang)*R0*0.65,bl=Math.min(2.2,gl/2.6); // resplandor rojo-blanco alrededor de la espada
   ctx.save();ctx.globalCompositeOperation='lighter';const gg=ctx.createRadialGradient(tx,ty,2,tx,ty,R0*0.85);
   gg.addColorStop(0,'rgba(255,210,215,'+0.32*bl+')');gg.addColorStop(0.35,'rgba(255,40,60,'+0.26*bl+')');gg.addColorStop(1,'rgba(255,0,30,0)');
   ctx.fillStyle=gg;ctx.beginPath();ctx.arc(tx,ty,R0*0.85,0,7);ctx.fill();ctx.restore()}}
  if(charId==='maki'){const thr=s.state==='strike'||!!(player.mk&&player.mk.t>0);if(mkAw())drawAwSword(px,py,ang,c.len*m,gl,thr);else drawNaginata(px,py,ang,c.len*m,gl,thr)}
  else if(charId==='blast'&&!ult)drawVdSwing(s,c,h,ang,gl,col);
  else{ctx.save();ctx.translate(px,py);ctx.rotate(ang);ctx.translate(player.r,0);ctx.scale(m*SWK,m*SWK);drawBlade(0,c.len/SWK,col,gl);ctx.restore()}
 {const sk=ult?U.ph==='strike':s.state==='strike'&&charId!=='blast';if(sk){ // filo de luz: destello blanco que corre por el arco en el instante del golpe
  const R=player.r+c.len*m,I=ult?1:0.65+0.35*Math.min(1,s.fx/CHARS[charId].melee.fx.max),tl=0.42+0.2*I;
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
  for(const[w,al,cc]of[[22,0.3,'255,20,50'],[9,0.7,'255,90,100'],[2.5,1,'255,235,235']]){
   const g=ctx.createLinearGradient(px+Math.cos(ang)*R,py+Math.sin(ang)*R,px+Math.cos(ang+k*tl)*R,py+Math.sin(ang+k*tl)*R);
   g.addColorStop(0,'rgba('+cc+','+al*I+')');g.addColorStop(1,'rgba('+cc+',0)');ctx.strokeStyle=g;ctx.lineWidth=w*(ult?1.5:1);
   ctx.beginPath();ctx.arc(px,py,R,Math.min(ang,ang+k*tl),Math.max(ang,ang+k*tl));ctx.stroke()}
  ctx.restore()}}
}
// icono: cabeza de zorro (kitsune) minimalista
function drawFox(cx,cy,u,col){
 const P=[[-.8,-1],[-.3,-.55],[.3,-.55],[.8,-1],[.95,-.1],[1,.3],[.55,.35],[.25,.8],[0,1],[-.25,.8],[-.55,.35],[-1,.3],[-.95,-.1]];
 ctx.fillStyle=col;ctx.beginPath();P.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](cx+x*u,cy+y*u));ctx.closePath();ctx.fill();
 ctx.fillStyle='#161a23';
 for(const m of[-1,1]){ctx.beginPath();ctx.moveTo(cx+m*.6*u,cy-.1*u);ctx.lineTo(cx+m*.2*u,cy+.08*u);ctx.lineTo(cx+m*.25*u,cy+.2*u);ctx.lineTo(cx+m*.62*u,cy+.02*u);ctx.closePath();ctx.fill()}
 ctx.beginPath();ctx.moveTo(cx-.12*u,cy+.68*u);ctx.lineTo(cx+.12*u,cy+.68*u);ctx.lineTo(cx,cy+.88*u);ctx.closePath();ctx.fill();
}

