// ---- SILBADOR (charId 'silbador') · Flecha silbada ----
// Mantener el ataque: silba y la flecha persigue la mira. Soltar: vuelve a su lado. Atraviesa a todos.
// El filo depende de la velocidad: quieta no corta (se ve gris), rápida pega fuerte.
// ULTI «BANDADA»: 4 copias siguen el recorrido de la flecha, una detrás de otra, y ninguna pierde el filo. Sin habilidades por ahora.

// ---- ASPECTO: nombre y colores, para cambiarlos sin tocar nada más ----
const SB_LOOK={
 nombre:'Yondu',
 cuerpo:'#1435f5',cuerpoLuz:'#2441ed',cuerpoSombra:'#7d4f14', // la esfera
 panuelo:'#d1132f',                                            // banda que le cruza la cara
 filo:'#eb1a21#',filoHalo:'78,240,208',                         // flecha cortando (el halo va en r,g,b)
 apagada:'#daa520',                                            // flecha sin filo
 punta:'#f4fffc',pluma:'#f0c36a',                              // detalles de la flecha
 numero:'#b6fff0',                                             // números de daño
 ulti:'BANDADA',tema:{fill:'#1fae97',hot:['#f4fffc','#4ef0d0'],name:'#b6fff0',textFull:'#04241f'}}; // nombre y barra de la ulti

// ---- NÚMEROS ----
const SB={dmg:14,again:0.3,      // daño a toda velocidad · s antes de volver a cortar al mismo enemigo (tope: unos 46 de daño por segundo por enemigo)
 vMin:240,vMax:640,             // velocidad desde la que corta · velocidad con la que hace el daño completo
 range:420,                     // hasta dónde llega desde el personaje
 gain:12,speed:1200,turn:22,      // tirón hacia la mira · velocidad máxima · cuán rápido obedece (menos = más inercia)
 back:1000,r:8};                // velocidad de regreso · grosor de la flecha
const SBU={max:100,perHit:2,     // barra de ulti: carga por cada corte (50 cortes la llenan)
 dur:7,n:4,lag:0.12,             // duración · copias · s de retraso entre una y la siguiente
 dmg:4,                          // daño de cada copia (la original hace SB.dmg)
 still:2};                       // en la ulti, una flecha quieta corta igual pero tarda x veces más en repetir (para que convenga moverlas)

const sbInit=()=>({ult:{charge:0,ph:'',t:0},a:null,hit:new Map(),t:0,path:[],cp:[]}); // a = la flecha (se crea en el primer cuadro) · path = su recorrido · cp = copias
const sbSharp=a=>a.st==='rest'?0:clamp((Math.hypot(a.vx,a.vy)-SB.vMin)/(SB.vMax-SB.vMin),0,1);
const sbHome=t=>({x:player.x+Math.cos(t*2.2)*(player.r+20),y:player.y+Math.sin(t*2.2)*(player.r+12)}); // donde flota cuando descansa
function sbWhistle(){if(!sfxOk('sbw',260))return;sfxTone(1250,2150,0.11,0.09,'sine');sfxTone(2150,1650,0.14,0.08,'sine',0.11)}

function sbSegDist(px,py,x0,y0,x1,y1){const vx=x1-x0,vy=y1-y0,k=clamp(((px-x0)*vx+(py-y0)*vy)/(vx*vx+vy*vy||1),0,1);return Math.hypot(px-x0-vx*k,py-y0-vy*k)}
function sbCut(z,a,x0,y0,sharp,dmg,hit,wait){ // corta a todo lo que cruzó una flecha en este cuadro
 if(sharp<0.2)return;
 for(const e of enemies){
  if(!xhAlive(e)||e.pz||(hit.get(e)||0)>z.t)continue;
  if(sbSegDist(e.x,e.y,x0,y0,a.x,a.y)>e.r+SB.r&&!(e.t.devo&&devSatTouch(e,{x:a.x,y:a.y,r:SB.r})))continue;
  if(xhHit(e,Math.round(dmg*(0.35+0.65*sharp)),SB_LOOK.numero)<=0)continue;
  hit.set(e,z.t+SB.again*(wait||1)/upAtkSpeed());stats.shots++;stats.hits++;
  if(!z.ult.ph)z.ult.charge=Math.min(SBU.max,z.ult.charge+SBU.perHit); // durante la ulti no se vuelve a cargar
  burst(a.x,a.y,SB_LOOK.filo,z.ult.ph?2:4);rings.push({x:a.x,y:a.y,t:0,max:0.18,r0:4,r1:26,col:SB_LOOK.filoHalo,w:3});
  if(sharp>0.8)shake=Math.max(shake,2.5);
  if(sfxOk('sbc',55))sfxTone(900+sharp*700,300,0.07,0.08,'triangle')}
}
function sbAt(path,t){ // por dónde iba la flecha en el instante t
 for(let i=path.length-1;i>0;i--){const p=path[i-1],q=path[i];if(p.t<=t){const k=clamp((t-p.t)/(q.t-p.t||1),0,1);
  return{x:p.x+(q.x-p.x)*k,y:p.y+(q.y-p.y)*k,ang:q.ang}}}
 return path[0];
}
function sbStartUlt(z){
 const U=z.ult;U.ph='on';U.t=0;U.charge=0;
 z.cp=Array.from({length:SBU.n},(_,i)=>{const p=sbAt(z.path,z.t-(i+1)*SBU.lag)||z.a;return{x:p.x,y:p.y,ang:p.ang,tr:[],hit:new Map()}}); // nacen ya sobre el recorrido
 banner={t:1.6,max:1.6,text:'¡'+SB_LOOK.ulti+'!',col:SB_LOOK.filo};shake=Math.max(shake,8);
 rings.push({x:player.x,y:player.y,t:0,max:0.45,r0:player.r,r1:190,col:SB_LOOK.filoHalo,w:8});burst(player.x,player.y,SB_LOOK.filo,14);
 [1250,1650,2150,2600].forEach((f,i)=>sfxTone(f,f*1.25,0.12,0.09,'sine',i*0.07));
}
function sbEndUlt(z){
 for(const c of z.cp){burst(c.x,c.y,SB_LOOK.filo,6);rings.push({x:c.x,y:c.y,t:0,max:0.25,r0:6,r1:34,col:SB_LOOK.filoHalo,w:3})}
 z.ult.ph='';z.cp=[];sfxTone(2150,900,0.25,0.08,'sine');
}
function sbUpdate(dt){
 const z=player&&player.ext;if(!z||charId!=='silbador'||!player.health.alive)return;
 z.t+=dt;
 const a=z.a||(z.a={...sbHome(0),vx:0,vy:0,ang:0,r:SB.r,st:'rest',tr:[]});
 const U=z.ult;
 if(!U.ph&&U.charge>=SBU.max&&!over&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight))sbStartUlt(z);
 if(U.ph&&(U.t+=dt)>=SBU.dur)sbEndUlt(z);
 const call=mouse.down&&!over;
 if(call){if(a.st!=='ctrl'){a.st='ctrl';sbWhistle()}}else if(a.st==='ctrl')a.st='back';
 const x0=a.x,y0=a.y;
 if(a.st==='rest'){const h=sbHome(z.t),k=Math.min(1,dt*10);a.x+=(h.x-a.x)*k;a.y+=(h.y-a.y)*k;a.vx=a.vy=0;a.ang=z.t*2.2+1.5708}
 else{
  let tx,ty,dx,dy,d,v;
  if(a.st==='ctrl'){ // persigue la mira, sin pasar del alcance
   tx=xhMx();ty=xhMy();dx=tx-player.x;dy=ty-player.y;d=Math.hypot(dx,dy);
   if(d>SB.range){tx=player.x+dx/d*SB.range;ty=player.y+dy/d*SB.range}
  }else{const h=sbHome(z.t);tx=h.x;ty=h.y}
  dx=tx-a.x;dy=ty-a.y;d=Math.hypot(dx,dy)||1;
  v=a.st==='ctrl'?Math.min(SB.speed,d*SB.gain):SB.back;
  const k=Math.min(1,dt*(a.st==='ctrl'?SB.turn:14));
  a.vx+=(dx/d*v-a.vx)*k;a.vy+=(dy/d*v-a.vy)*k;
  const n=Math.max(1,Math.ceil(Math.hypot(a.vx,a.vy)*dt/12)); // de a pasos cortos para no atravesar paredes
  for(let i=0;i<n;i++){a.x=clamp(a.x+a.vx*dt/n,SB.r,WW-SB.r);a.y=clamp(a.y+a.vy*dt/n,SB.r,WH-SB.r);if(a.st==='ctrl')pushOut(a)} // al volver pasa por encima de las paredes
  if(Math.hypot(a.vx,a.vy)>60)a.ang=Math.atan2(a.vy,a.vx);
  if(a.st==='back'&&Math.hypot(tx-a.x,ty-a.y)<34)a.st='rest';
 }
 const still=U.ph&&Math.hypot(a.x-x0,a.y-y0)<SB.vMin*dt?SBU.still:1;
 sbCut(z,a,x0,y0,U.ph&&a.st!=='rest'?1:sbSharp(a),SB.dmg,z.hit,still);
 const max=a.st==='rest'?3:Math.round(6+10*Q.p);
 sbTrail(a,max);
 z.path.push({t:z.t,x:a.x,y:a.y,ang:a.ang});while(z.path.length>2&&z.path[1].t<z.t-SBU.n*SBU.lag)z.path.shift();
 for(let i=0;i<z.cp.length;i++){const c=z.cp[i],p=sbAt(z.path,z.t-(i+1)*SBU.lag),cx=c.x,cy=c.y;
  c.x=p.x;c.y=p.y;c.ang=p.ang;
  sbCut(z,c,cx,cy,a.st==='rest'?0:1,SBU.dmg,c.hit,Math.hypot(c.x-cx,c.y-cy)<SB.vMin*dt?SBU.still:1);sbTrail(c,Math.ceil(max/2))}
}
const sbTrail=(a,max)=>{a.tr.push({x:a.x,y:a.y});while(a.tr.length>max)a.tr.shift()};
function sbArrow(a,sharp,alpha,size){
 const L=SB_LOOK,col=sharp>=0.2?L.filo:L.apagada;
 ctx.save();ctx.lineCap='round';ctx.globalAlpha=alpha;
 for(let i=1;i<a.tr.length;i++){const p=a.tr[i-1],q=a.tr[i],k=i/a.tr.length; // estela: más marcada cuanto más corta
  ctx.strokeStyle='rgba('+L.filoHalo+','+0.75*k*sharp+')';ctx.lineWidth=(1+7*k*sharp)*size;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()}
 ctx.translate(a.x,a.y);ctx.rotate(a.ang);ctx.scale(size,size);
 if(sharp>0){const g=ctx.createRadialGradient(8,0,0,8,0,26);g.addColorStop(0,'rgba('+L.filoHalo+','+0.6*sharp+')');g.addColorStop(1,'rgba('+L.filoHalo+',0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(8,0,26,0,7);ctx.fill()}
 ctx.strokeStyle='rgba(8,10,14,.8)';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(12,0);ctx.stroke(); // borde para que se lea sobre cualquier piso
 ctx.strokeStyle=col;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(12,0);ctx.stroke();
 ctx.fillStyle=L.pluma;for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(-12,0);ctx.lineTo(-22,s*8);ctx.lineTo(-18,0);ctx.closePath();ctx.fill()}
 ctx.fillStyle=sharp>=0.2?L.punta:L.apagada;ctx.strokeStyle='rgba(8,10,14,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(22,0);ctx.lineTo(9,-7);ctx.lineTo(13,0);ctx.lineTo(9,7);ctx.closePath();ctx.stroke();ctx.fill();
 ctx.restore();
}
function sbDraw(){
 const z=player.ext,a=z.a;if(!a||!player.health.alive)return;
 const L=SB_LOOK,on=!!z.ult.ph;
 if(a.st==='ctrl'){ctx.save(); // hasta dónde llega
  ctx.strokeStyle='rgba('+L.filoHalo+',.18)';ctx.lineWidth=2;ctx.setLineDash([6,16]);ctx.beginPath();ctx.arc(player.x,player.y,SB.range,0,7);ctx.stroke();ctx.setLineDash([]);
  const t=performance.now()/1000;ctx.fillStyle=L.punta;ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.textBaseline='middle'; // notas del silbido
  for(let i=0;i<2;i++){const k=(t*1.4+i*0.5)%1;ctx.globalAlpha=1-k;ctx.fillText(i?'♫':'♪',player.x+(i?18:-18)+Math.sin(k*6)*5,player.y-player.r-6-k*22)}
  ctx.restore()}
 const left=SBU.dur-z.ult.t,fade=on&&left<1.2?0.55+0.45*Math.sin(left*22):1; // las copias parpadean antes de irse
 for(let i=z.cp.length-1;i>=0;i--)sbArrow(z.cp[i],a.st==='rest'?0:1,(0.85-i*0.1)*fade,0.85);
 sbArrow(a,on&&a.st!=='rest'?1:sbSharp(a),1,1);
}
function sbHud(){
 const z=player.ext,U=z.ult,u=CHARS.silbador.ult;
 if(!U.ph){drawChargeBar(u,U.charge);return}
 const left=Math.max(0,SBU.dur-U.t);
 drawUltBar(u.name,u.theme,true,(bx,by,bw,bh)=>{ctx.fillStyle='#14302c';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=u.theme.fill;ctx.fillRect(bx,by,bw*left/SBU.dur,bh)},'ACTIVA · '+left.toFixed(1)+'s','#fff');
}
function sbOrb(e,alpha){
 const L=SB_LOOK,x=e.x,y=e.y,r=e.r,f=e.ang,fx=Math.cos(f),fy=Math.sin(f),silba=player.ext&&player.ext.a&&player.ext.a.st==='ctrl';
 ctx.save();ctx.globalAlpha=alpha;
 ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.ellipse(x+2,y+r*0.78,r*0.92,r*0.38,0,0,7);ctx.fill();
 const g=ctx.createRadialGradient(x-r*0.35,y-r*0.4,r*0.1,x,y,r);g.addColorStop(0,L.cuerpoLuz);g.addColorStop(0.55,L.cuerpo);g.addColorStop(1,L.cuerpoSombra);
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
 ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.clip();ctx.translate(x,y);ctx.rotate(f);ctx.fillStyle=L.panuelo;ctx.fillRect(r*0.02,-r,r*0.36,r*2);ctx.restore();
 ctx.fillStyle='#fff';for(const s of[-1,1]){ctx.beginPath();ctx.arc(x+fx*r*0.21-fy*s*r*0.3,y+fy*r*0.21+fx*s*r*0.3,r*0.11,0,7);ctx.fill()} // ojos
 ctx.fillStyle='#20140a';ctx.beginPath();ctx.arc(x+fx*r*0.66,y+fy*r*0.66,r*(silba?0.14:0.07),0,7);ctx.fill(); // boca: redonda al silbar
 const hf=e.health&&e.health.hitAt?1-(performance.now()-e.health.hitAt)/110:0;
 if(hf>0){ctx.fillStyle='rgba(255,255,255,'+0.75*hf+')';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
 ctx.font='bold '+(r>24?16:r>15?13:11)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.75)';ctx.strokeText(Math.ceil(e.health.hp),x,y+1);ctx.fillStyle='#fff';ctx.fillText(Math.ceil(e.health.hp),x,y+1);
 ctx.restore();
}
regChar('silbador',{arma:'Flecha silbada',datos:{name:SB_LOOK.nombre,color:SB_LOOK.cuerpo,hp:115,speed:240,ult:{name:SB_LOOK.ulti,max:SBU.max,theme:SB_LOOK.tema},
  w:{dmg:SB.dmg,rate:0,speed:0,range:0,pellets:1,spread:0,r:0}},
 init:sbInit,update:sbUpdate,draw:sbDraw,hud:sbHud,orb:sbOrb,
 info:(V,S,UL,c)=>[V('media','No pelea de cerca: la flecha hace todo el trabajo.'),
  {t:'Flecha silbada',d:'Mantén el clic y la flecha sigue a tu mira, atravesando enemigos. Cuanto más rápido la muevas, más corta. Si la dejas quieta no hace daño. Suelta y vuelve.'},
  {t:'Sin ayuda automática',d:'Lo suyo es mover bien la mira.',soon:true},{t:'Próximamente',d:'Todavía no tiene habilidades especiales.',soon:true},UL(c.ult.name,'Se llena al cortar enemigos. Salen 4 copias que siguen el camino de tu flecha, una detrás de otra, y ninguna pierde el filo.')]});
