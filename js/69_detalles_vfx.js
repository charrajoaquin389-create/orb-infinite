// ===== DETALLES: efectos para cosas chicas que no tenían (solo visual) =====
// 1. Balas (tuyas y enemigas) contra la pared      4. Polvo al caminar
// 2. Balas que se apagan al llegar al alcance      5. Enemigos que aparecen cerca tuyo
// 3. Fogonazo cuando dispara un enemigo            6. Botiquín que vuelve a estar listo
// No cambia daño, tiempos ni hitboxes: compara el antes y el después de update() y dibuja encima.
// Con gráficos bajos se dibujan menos partículas. Para apagar todo: DTL.on=false. Se carga AL FINAL.

const DTL={on:true,max:170,paso:34}; // max: partículas a la vez · paso: px recorridos entre nubes de polvo
let dtlFx=[],dtlUlt=[],dtlPasos=0,dtlLado=1;
const dtlVistos=new WeakSet();

const dtlN=n=>Math.max(1,Math.round(n*Q.p));
const dtlRnd=(a,b)=>a+Math.random()*(b-a);
const dtlAdd=o=>{if(dtlFx.length<DTL.max*Q.p){o.t=0;dtlFx.push(o)}};
const dtlSnd=(k,gap,f)=>{if(FB.on&&FB.vol>0&&sfxOk(k,gap))f()};

// evita amontonar diez impactos iguales en el mismo punto (escopetas, ráfagas)
function dtlRepetido(x,y){
 const now=performance.now();dtlUlt=dtlUlt.filter(u=>now-u.t<60);
 if(dtlUlt.some(u=>Math.abs(u.x-x)<18&&Math.abs(u.y-y)<18))return true;
 dtlUlt.push({x,y,t:now});return false;
}

// ---------- 1. impacto contra la pared ----------
function dtlPared(b,col){
 const v=Math.hypot(b.vx,b.vy)||1,ux=b.vx/v,uy=b.vy/v,r=b.r||5;
 let x=b.x,y=b.y;for(let i=0;i<8&&solidAt(x,y);i++){x-=ux*4;y-=uy*4} // retrocede hasta la superficie
 if(!visible({x,y},40)||dtlRepetido(x,y))return;
 const atras=Math.atan2(-uy,-ux);
 dtlAdd({k:'flash',x,y,col,s:r*2.6,max:0.11});
 dtlAdd({k:'arco',x,y,col,a:atras,s:r*3.4,max:0.2});
 for(let i=0;i<dtlN(6);i++){const a=atras+dtlRnd(-1.15,1.15),s=dtlRnd(150,330);
  dtlAdd({k:'chispa',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,col:i%2?'#fff':col,s:dtlRnd(1.6,3),max:dtlRnd(0.14,0.26)})}
 if(Q.fx){
  for(let i=0;i<dtlN(3);i++){const a=atras+dtlRnd(-0.9,0.9),s=dtlRnd(60,140);
   dtlAdd({k:'piedra',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-90,col:i%2?'#b9ad9a':'#8d8273',s:dtlRnd(2.5,4.5),a:dtlRnd(0,6),max:dtlRnd(0.3,0.45)})}
  for(let i=0;i<dtlN(2);i++)dtlAdd({k:'nube',x:x+dtlRnd(-5,5),y:y+dtlRnd(-5,5),vx:-ux*dtlRnd(15,45),vy:-uy*dtlRnd(15,45),s:dtlRnd(6,10),max:dtlRnd(0.28,0.42)});
 }
 dtlSnd('dtlwall',80,()=>{fbH('bandpass',2600,900,0.05,0.05,1.5);fbT(190,90,0.05,0.035,'triangle')});
}

// ---------- 2. bala que se queda sin alcance ----------
function dtlApaga(b,col){
 if(!visible(b,30)||dtlRepetido(b.x,b.y))return;
 const r=b.r||5,v=Math.hypot(b.vx,b.vy)||1;
 dtlAdd({k:'anillo',x:b.x,y:b.y,col,s:r*3,max:0.22});
 dtlAdd({k:'flash',x:b.x,y:b.y,col,s:r*1.5,max:0.14});
 for(let i=0;i<dtlN(4);i++){const a=dtlRnd(0,6.283);
  dtlAdd({k:'mota',x:b.x,y:b.y,vx:b.vx/v*70+Math.cos(a)*45,vy:b.vy/v*70+Math.sin(a)*45,col,s:dtlRnd(1.5,2.8),max:dtlRnd(0.2,0.34)})}
}

// ---------- 3. fogonazo de un enemigo que dispara ----------
function dtlBoca(b){
 const o=b.own,a=Math.atan2(b.vy,b.vx),x=o.x+Math.cos(a)*(o.r+3),y=o.y+Math.sin(a)*(o.r+3);
 if(!visible({x,y},40)||dtlRepetido(x,y))return;
 const col=b.col||'#ff9d9d';
 dtlAdd({k:'fogonazo',x,y,a,col,s:o.r*0.9+8,max:0.13});
 for(let i=0;i<dtlN(4);i++){const q=a+dtlRnd(-0.45,0.45),s=dtlRnd(120,240);
  dtlAdd({k:'chispa',x,y,vx:Math.cos(q)*s,vy:Math.sin(q)*s,col:i%2?'#fff':col,s:2,max:dtlRnd(0.1,0.18)})}
 if(Q.fx)dtlAdd({k:'nube',x,y,vx:Math.cos(a)*40,vy:Math.sin(a)*40-14,s:7,max:0.35});
 dtlSnd('dtlshot',110,()=>fbT(520,190,0.07,0.03,'square'));
}

// ---------- 4. polvo al caminar ----------
function dtlPolvo(dx,dy){
 const d=Math.hypot(dx,dy);
 if(d<0.4||d>40){dtlPasos=0;return} // quieto, o un salto / teletransporte (ya tienen su efecto)
 if((dtlPasos+=d)<DTL.paso||!Q.fx)return;
 dtlPasos=0;dtlLado=-dtlLado;
 const ux=dx/d,uy=dy/d,x=player.x-ux*player.r*1.55-uy*dtlLado*9,y=player.y+player.r*0.5-uy*player.r*1.1+ux*dtlLado*6;
 for(let i=0;i<dtlN(3);i++)dtlAdd({k:'polvo',x:x+dtlRnd(-5,5),y:y+dtlRnd(-3,3),vx:-ux*dtlRnd(12,42)+dtlRnd(-14,14),vy:-uy*dtlRnd(12,42)-dtlRnd(6,22),s:dtlRnd(5.5,9),max:dtlRnd(0.4,0.6)});
}

// ---------- 5. enemigo que aparece ----------
function dtlAparece(e){
 if(!visible(e,0))return;
 const col=e.color;
 dtlAdd({k:'sello',x:e.x,y:e.y+e.r*0.7,col,s:e.r,max:0.45});
 if(Q.fx)dtlAdd({k:'columna',x:e.x,y:e.y+e.r*0.7,col,s:e.r,max:0.34});
 for(let i=0;i<dtlN(7);i++){const a=i*0.9+dtlRnd(-0.3,0.3),s=dtlRnd(60,150);
  dtlAdd({k:'mota',x:e.x,y:e.y+e.r*0.5,vx:Math.cos(a)*s,vy:Math.sin(a)*s*0.5-dtlRnd(30,90),col:i%2?'#fff':col,s:dtlRnd(2,3.5),max:dtlRnd(0.25,0.42)})}
 dtlSnd('dtlborn',90,()=>fbT(180,420,0.09,0.035,'triangle'));
}

// ---------- 6. botiquín listo ----------
function dtlBotiquin(m){
 if(!visible(m,60))return;
 for(let i=0;i<dtlN(10);i++){const a=i*0.628+dtlRnd(-0.2,0.2),R=dtlRnd(34,52); // chispas que se juntan en la caja
  dtlAdd({k:'junta',x:m.x,y:m.y,a,R,col:i%3?'#6dff9c':'#fff',s:dtlRnd(2,3.2),max:0.3})}
 dtlAdd({k:'flash',x:m.x,y:m.y,col:'#6dff9c',s:30,max:0.22,wait:0.26});
 dtlAdd({k:'anillo',x:m.x,y:m.y,col:'#6dff9c',s:42,max:0.4,wait:0.28});
 for(let i=0;i<3;i++)dtlAdd({k:'mas',x:m.x+(i-1)*15,y:m.y-8,vx:0,vy:-46-i*8,col:'#b8ffd0',s:5+(i===1?2:0),max:0.55,wait:0.28+i*0.07});
 dtlSnd('dtlmed',300,()=>{fbT(660,660,0.09,0.045,'triangle',0.25);fbT(990,990,0.14,0.04,'triangle',0.32)});
}

// ---------- detección: antes y después de cada paso del juego ----------
const _dtlUpdate=update;
update=function(dt){
 if(!DTL.on||mode==='sim')return _dtlUpdate.apply(this,arguments);
 const b0=bullets.slice(),e0=ebullets.slice(),mk0=medkits.filter(m=>m.cd>0),px=player.x,py=player.y;
 _dtlUpdate.apply(this,arguments);
 // balas que desaparecieron contra la pared o por alcance (si pegaron a alguien, ese golpe ya tiene su efecto)
 const b1=new Set(bullets),e1=new Set(ebullets),ya=new Set(e0);
 for(const b of b0)if(!b1.has(b)){if(solidAt(b.x,b.y))dtlPared(b,b.color||'#ffe066');else if(b.life<=0)dtlApaga(b,b.color||'#ffe066')}
 for(const b of e0)if(!e1.has(b)){if(solidAt(b.x,b.y))dtlPared(b,b.col||'#ff9d9d');else if(b.life<=0)dtlApaga(b,b.col||'#ff9d9d')}
 for(const b of ebullets)if(!ya.has(b)&&b.own&&b.own.health&&b.own.health.alive)dtlBoca(b);
 for(const e of enemies)if(!dtlVistos.has(e)){dtlVistos.add(e);if(!e.bo&&!e.duel)dtlAparece(e)} // los jefes ya tienen su entrada
 for(const m of mk0)if(m.cd<=0&&!m.hid&&!m.mimic)dtlBotiquin(m);
 if(player.health.alive)dtlPolvo(player.x-px,player.y-py);
 // avance de las partículas
 for(let i=dtlFx.length-1;i>=0;i--){const p=dtlFx[i];
  if(p.wait>0){p.wait-=dt;continue}
  p.t+=dt;if(p.t>=p.max){dtlFx.splice(i,1);continue}
  if(p.vx!==undefined){p.x+=p.vx*dt;p.y+=p.vy*dt;
   if(p.k==='piedra'){p.vy+=430*dt;p.a+=9*dt}
   else{const f=Math.pow(p.k==='mas'?0.97:0.9,dt*60);p.vx*=f;p.vy*=f}}
 }
};
XH.rst.push(()=>{dtlFx=[];dtlUlt=[];dtlPasos=0});

// ---------- dibujo ----------
const DTL_PISO={polvo:1,sello:1,nube:1}; // van por debajo de enemigos y jugador
function dtlDraw(piso){
 if(!dtlFx.length)return;
 ctx.save();ctx.lineCap='round';
 for(const p of dtlFx){
  if(p.wait>0||!DTL_PISO[p.k]!==!piso)continue;
  const k=p.t/p.max,f=1-k,o=1-f*f*f; // k: 0→1 · f: lo que queda · o: sale rápido y frena
  ctx.globalAlpha=Math.min(1,f*1.8);
  switch(p.k){
   case'polvo':case'nube':{const R=p.s*(0.5+o*1.1);ctx.globalAlpha=f*(p.k==='polvo'?0.75:0.55);
    ctx.fillStyle='rgba(90,75,55,.5)';ctx.beginPath();ctx.arc(p.x,p.y+1.5,R,0,7);ctx.fill();
    ctx.fillStyle=p.k==='polvo'?'#efe3c4':'#d9d3c8';ctx.beginPath();ctx.arc(p.x,p.y,R*0.85,0,7);ctx.fill();break}
   case'flash':{const R=p.s*(0.55+o*0.6);ctx.fillStyle=p.col;ctx.globalAlpha=f*0.45;ctx.beginPath();ctx.arc(p.x,p.y,R*1.5,0,7);ctx.fill();
    ctx.globalAlpha=f;ctx.beginPath();ctx.arc(p.x,p.y,R*f,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p.x,p.y,R*0.55*f,0,7);ctx.fill();break}
   case'arco':{const R=p.s*(0.3+o);ctx.strokeStyle=p.col;ctx.lineWidth=4*f+0.5;ctx.beginPath();ctx.arc(p.x,p.y,R,p.a-1.35,p.a+1.35);ctx.stroke();
    ctx.strokeStyle='#fff';ctx.lineWidth=1.6*f;ctx.stroke();break}
   case'anillo':{const R=p.s*(0.25+o*0.8);ctx.strokeStyle=p.col;ctx.lineWidth=3.5*f+0.5;ctx.beginPath();ctx.arc(p.x,p.y,R,0,7);ctx.stroke();break}
   case'chispa':{ctx.strokeStyle=p.col;ctx.lineWidth=p.s*f+0.6;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*0.045,p.y-p.vy*0.045);ctx.stroke();break}
   case'piedra':{ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.fillStyle=p.col;ctx.strokeStyle='rgba(30,22,14,.7)';ctx.lineWidth=1;ctx.fillRect(-p.s/2,-p.s/2,p.s,p.s);ctx.strokeRect(-p.s/2,-p.s/2,p.s,p.s);ctx.restore();break}
   case'mota':{ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(p.x,p.y,p.s*(0.4+f*0.8),0,7);ctx.fill();break}
   case'fogonazo':{ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);const L=p.s*(1.5-k*0.5),A=p.s*0.5*f;
    ctx.fillStyle=p.col;ctx.beginPath();ctx.moveTo(L*1.5,0);ctx.lineTo(L*0.35,A*0.5);ctx.lineTo(0,A*1.7);ctx.lineTo(-A*0.4,0);ctx.lineTo(0,-A*1.7);ctx.lineTo(L*0.35,-A*0.5);ctx.closePath();ctx.fill();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(L*0.35,0,L*0.4,A*0.45,0,0,7);ctx.fill();ctx.restore();break}
   case'sello':{const R=p.s*(2.6-o*1.5);ctx.strokeStyle=p.col;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(p.x,p.y,R,R*0.42,0,0,7);ctx.stroke();
    ctx.setLineDash([5,7]);ctx.lineDashOffset=-p.t*60;ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(p.x,p.y,R*1.3,R*0.55,0,0,7);ctx.stroke();ctx.setLineDash([]);break}
   case'columna':{const w=p.s*1.25*f,h=p.s*4.5*(0.6+o*0.4);
    const haz=(an,col,al)=>{const g=ctx.createLinearGradient(0,p.y-h,0,p.y);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,col);ctx.globalAlpha=al;ctx.fillStyle=g;
     ctx.beginPath();ctx.moveTo(p.x-an,p.y);ctx.quadraticCurveTo(p.x-an*0.35,p.y-h*0.4,p.x,p.y-h);ctx.quadraticCurveTo(p.x+an*0.35,p.y-h*0.4,p.x+an,p.y);ctx.quadraticCurveTo(p.x,p.y+an*0.45,p.x-an,p.y);ctx.fill()};
    haz(w,p.col,f*0.75);haz(w*0.45,'#fff',f*0.9);break}
   case'junta':{const R=p.R*(1-k*k),x=p.x+Math.cos(p.a)*R,y=p.y+Math.sin(p.a)*R,L=12*k;ctx.globalAlpha=0.35+0.65*k;ctx.strokeStyle=p.col;ctx.lineWidth=p.s;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(p.a)*L,y+Math.sin(p.a)*L);ctx.stroke();break}
   case'mas':{const s=p.s*Math.min(1,k/0.2);for(const[c,w]of[['rgba(10,60,30,.8)',5],[p.col,2.6]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(p.x-s,p.y);ctx.lineTo(p.x+s,p.y);ctx.moveTo(p.x,p.y-s);ctx.lineTo(p.x,p.y+s);ctx.stroke()}break}
  }
 }
 ctx.restore();
}
XH.und.push(()=>dtlDraw(true));
XH.ovr.push(()=>dtlDraw(false));
