// ---- STEVE [3]: EVOLUCIÓN DE ARMAS. EXP por bajas (orbes verdes estilo Minecraft); la tecla 3 mejora el arma que tiene en la mano. Números en CHARS.steve.evo (js/01) ----
let svEvoLatch=false;
// en fase de captura: así se ve si había una pantalla de cartas abierta (ahí el 3 elige carta, no mejora)
addEventListener('keydown',e=>{if((e.code==='Digit3'||e.code==='Numpad3')&&!e.repeat&&scene==='play'&&!paused&&!over&&!upOffer&&!lb.open&&player&&player.sv)svEvoLatch=true},true);
function svEvoState(){ // arma en la mano: nivel, lista, costo del siguiente
 const s=player.sv,v=svEvo(),E=CHARS.steve.evo,sw=s.wp==='sword',lv=sw?v.sw:v.bw,list=sw?E.sword:E.bow,max=lv>=list.length-1;
 return{s,v,sw,lv,list,max,cost:max?0:E.cost[lv],ready:!max&&(mode==='test'||v.xp>=E.cost[lv])};
}
function svEvoText(txt,col,sz){if(dmgNums.length<55)dmgNums.push({x:player.x,y:player.y-48,n:txt,t:1.2,color:col,sz})}
function svUpgrade(){
 const q=svEvoState(),{s,v,sw}=q;
 if(q.max){ if(mode!=='test'){svEvoText('YA ESTÁ AL MÁXIMO','#ffd54a',18);return} if(sw)v.sw=0;else v.bw=0 }
 else{
  if(!q.ready){svEvoText('FALTAN '+(q.cost-v.xp)+' EXP','#c8d0dc',18);sfxTone(160,90,0.12,0.08,'square');return}
  if(mode!=='test')v.xp-=q.cost;
  if(sw)v.sw++;else v.bw++;
 }
 const T=sw?svSwordT():svBowT();
 s.st='idle';s.t=0;s.bw.cd=0;if(s.tr){s.tr.done=true;s.tr=null}
 banner={t:1.4,max:1.4,text:'¡'+T.full+'!',col:'#9dff5c'};
 rings.push({x:player.x,y:player.y,t:0,max:0.45,r0:player.r,r1:player.r+80,col:'150,255,90',w:7});
 burst(player.x,player.y,'#9dff5c',16);burst(player.x,player.y,'#ffffff',6);shake=Math.max(shake,4);
 sfxTone(520,1040,0.22,0.14,'triangle');
}
function svXpGain(q){
 if(!player||!player.sv||q.t.brood||q.k==='mspider')return;
 const v=svEvo(),n=q.bo?CHARS.steve.evo.bossXp:1,before=svEvoState().ready;v.xp+=n;
 for(let i=0;i<Math.min(8,n)&&v.orbs.length<60;i++){const a=Math.random()*6.283;v.orbs.push({x:q.x+Math.cos(a)*q.r*0.5,y:q.y+Math.sin(a)*q.r*0.5,vx:Math.cos(a)*160,vy:Math.sin(a)*160,t:0})}
 if(mode!=='test'&&!before&&svEvoState().ready){svEvoText('¡MEJORA LISTA! [3]','#9dff5c',20);sfxTone(700,1100,0.18,0.1,'sine')}
}
{const ach=achKill;achKill=function(q){const r=ach.apply(this,arguments);svXpGain(q);return r}}
XH.upd.push(dt=>{
 const s=player.sv;if(!s){svEvoLatch=false;return}
 const v=svEvo(),touch=!!tj.o3,press=svEvoLatch||(touch&&!v.p3);svEvoLatch=false;v.p3=touch;
 if(press&&player.health.alive)svUpgrade();
 for(let i=v.orbs.length-1;i>=0;i--){const o=v.orbs[i],dx=player.x-o.x,dy=player.y-o.y,d=Math.hypot(dx,dy)||1;o.t+=dt;
  const k=Math.min(1,o.t*2.2)*Math.min(1,dt*10);o.vx+=(dx/d*620-o.vx)*k;o.vy+=(dy/d*620-o.vy)*k;o.x+=o.vx*dt;o.y+=o.vy*dt;
  if((o.t>0.2&&d<player.r+8)||o.t>2)v.orbs.splice(i,1)}
});
XH.rst.push(()=>{svEvoLatch=false});
XH.ovr.push(()=>{
 if(!player.sv)return;ctx.save();
 for(const o of svEvo().orbs){const p=0.5+0.5*Math.sin(o.t*18);
  ctx.fillStyle='rgba(140,255,60,.3)';ctx.beginPath();ctx.arc(o.x,o.y,7+p*2,0,7);ctx.fill();
  ctx.fillStyle=p>0.5?'#eaff6a':'#8cff3c';ctx.beginPath();ctx.arc(o.x,o.y,3.5,0,7);ctx.fill()}
 ctx.restore();
});
function svEvoChip(){ // casilla del teclado, sobre la de la poción
 if(cfg.touch)return;const q=svEvoState(),x=14,y=H-122,col=q.max?'#ffd54a':q.ready?'#9dff5c':'#5a6272',pulse=q.ready?0.5+0.5*Math.sin(performance.now()/160):0;
 ctx.save();ctx.fillStyle='rgba(10,12,18,.75)';ctx.beginPath();ctx.roundRect(x,y,150,26,8);ctx.fill();
 if(!q.max){ctx.fillStyle='rgba(140,255,60,'+(0.16+0.18*pulse)+')';ctx.beginPath();ctx.roundRect(x+1,y+1,148*(q.ready?1:q.v.xp/q.cost),24,7);ctx.fill()}
 ctx.strokeStyle=col;ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x,y,150,26,8);ctx.stroke();
 ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(x+4,y+4,18,18,5);ctx.fill();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#0a0c12';ctx.font='bold 12px system-ui';ctx.fillText('3',x+13,y+14);
 ctx.textAlign='left';ctx.fillStyle=q.max||q.ready?'#fff':'#8a93a6';ctx.fillText(q.max?'Al máximo':q.list[q.lv+1].n,x+28,y+14);
 ctx.textAlign='right';ctx.font='11px system-ui';ctx.fillStyle=q.ready?'#d4ffb0':'#8a93a6';
 ctx.fillText(q.max?'★':mode==='test'?'GRATIS':q.ready?'¡MEJORAR!':q.v.xp+'/'+q.cost+' EXP',x+144,y+14);
 ctx.restore();ctx.textBaseline='alphabetic';
}
XH.hud.push(()=>{ // botón táctil 3
 if(!player.sv||!cfg.touch)return;const q=svEvoState(),B=abPos(2),col=q.max?'#ffd54a':q.ready?'#9dff5c':'#5a6272';
 ctx.save();ctx.fillStyle='rgba(10,12,18,.72)';ctx.beginPath();ctx.arc(B.x,B.y,B.r,0,7);ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=4;ctx.stroke();
 ctx.strokeStyle=col;ctx.beginPath();ctx.arc(B.x,B.y,B.r-1,-Math.PI/2,-Math.PI/2+6.2832*(q.max||q.ready?1:q.v.xp/q.cost));ctx.stroke();
 if(tj.b3>0){ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.arc(B.x,B.y,B.r,0,7);ctx.fill()}
 ctx.fillStyle=q.max||q.ready?'#fff':'#8a93a6';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillText(q.max?'MÁX':q.ready?'MEJORAR':q.v.xp+'/'+q.cost,B.x,B.y+1);ctx.restore();
});
{const n=abCount;abCount=()=>player&&player.sv?3:n()}
