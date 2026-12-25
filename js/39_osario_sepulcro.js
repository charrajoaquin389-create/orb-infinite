// ---- OSARIO [1] SEPULCRO ASCENDENTE (charId 'osario') ----
// Tecla 1: una fila de SPS.n huesos emerge del suelo hacia el cursor, uno tras otro (la fila "viaja"), cada uno con una grieta de aviso antes de salir.
// Los enemigos que quedan dentro de un hueso al emerger quedan ATRAPADOS (inmóviles hasta SPS.trapT s) y reciben SPS.hits impactos seguidos.
// A los jefes los golpea igual pero no los inmoviliza. Se engancha vía XH (js/35). Todos los números aquí:
const SPS={cd:6,len:520,start:50,gap:38,step:0.045,tele:0.35,up:0.12,hold:0.7,down:0.25,boneR:24,trapT:1.2,hits:4,hitGap:0.22,hitDmg:12,height:78};
const sps={cd:0,bones:[],traps:new Map(),p1:false,t:0};
function spsReset(){sps.cd=0;sps.bones.length=0;sps.traps.clear();sps.p1=false}
function spsCast(){
 const a=Math.atan2(xhMy()-player.y,xhMx()-player.x),n=Math.floor(SPS.len/SPS.gap);
 for(let i=0;i<n;i++){const d=SPS.start+i*SPS.gap,x=player.x+Math.cos(a)*d,y=player.y+Math.sin(a)*d;
  if(solidAt(x,y))break; // la fila se corta en la primera pared
  sps.bones.push({x,y,age:-i*SPS.step,erupted:false,lean:(Math.random()-0.5)*0.25,sz:0.85+Math.random()*0.3})}
 sps.cd=SPS.cd;if(sfxOk('spsc',80)){sfxTone(110,70,0.3,0.1,'sawtooth');sfxHiss('lowpass',900,300,0.25,0.08,1)}
}
function spsUpdate(dt){
 if(charId!=='osario'||!player.sk)return;
 sps.t+=dt;if(sps.cd>0)sps.cd=Math.max(0,sps.cd-dt*upCdr());
 const k=!!keys.Digit1,e1=k&&!sps.p1;sps.p1=k;
 if(e1&&sps.cd<=0&&player.health.alive)spsCast();
 const total=SPS.tele+SPS.up+SPS.hold+SPS.down;
 for(let i=sps.bones.length-1;i>=0;i--){
  const b=sps.bones[i];b.age+=dt;
  if(!b.erupted&&b.age>=SPS.tele){b.erupted=true;burst(b.x,b.y,'#c9b98d',4);rings.push({x:b.x,y:b.y,t:0,max:0.25,r0:4,r1:30,col:'243,236,216',w:3});
   if(sfxOk('spse',30))sfxTone(260,120,0.08,0.07,'square');
   for(const e of enemies){if(!xhAlive(e)||sps.traps.has(e))continue;const r=SPS.boneR+e.r;
    if((e.x-b.x)**2+(e.y-b.y)**2<=r*r)sps.traps.set(e,{hits:0,next:0.08,t:0})}} // atrapa
  if(b.age>=total)sps.bones.splice(i,1)}
 for(const[e,tr]of sps.traps){
  if(!xhAlive(e)){sps.traps.delete(e);continue}
  tr.t+=dt;tr.next-=dt;xhStun(e,0.2); // inmóvil (los jefes no)
  if(tr.next<=0){tr.hits++;tr.next=SPS.hitGap;xhHit(e,SPS.hitDmg,'#f3ecd8');burst(e.x,e.y,'#f3ecd8',4);rings.push({x:e.x,y:e.y,t:0,max:0.2,r0:4,r1:26,col:'243,236,216',w:2});shake=Math.max(shake,2);
   if(sfxOk('spsh',40))sfxTone(520,260,0.07,0.08,'square')}
  if(tr.hits>=SPS.hits||tr.t>=SPS.trapT)sps.traps.delete(e)}
}
function spsDraw(){
 if(!sps.bones.length&&!sps.traps.size)return;
 const list=sps.bones.filter(b=>b.age>0).sort((a,b)=>a.y-b.y); // de atrás hacia adelante
 for(const b of list){
  const t=b.age;
  if(t<SPS.tele){const u=t/SPS.tele;ctx.strokeStyle='rgba(40,30,20,'+(0.4+0.5*u)+')';ctx.lineWidth=2;ctx.beginPath();
   for(let k=0;k<4;k++){const a=k*Math.PI/2+b.lean*4,l=8+12*u;ctx.moveTo(b.x,b.y);ctx.lineTo(b.x+Math.cos(a)*l,b.y+Math.sin(a)*l*0.6)}ctx.stroke();continue}
  const tt=t-SPS.tele;let h;
  if(tt<SPS.up){const u=tt/SPS.up;h=(1+0.12*Math.sin(u*Math.PI))*u}else if(tt<SPS.up+SPS.hold)h=1;else h=Math.max(0,1-(tt-SPS.up-SPS.hold)/SPS.down);
  const H2=SPS.height*b.sz*h,w=7*b.sz;
  ctx.save();ctx.translate(b.x,b.y);ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(0,2,w*1.6,w*0.7,0,0,7);ctx.fill();
  ctx.rotate(b.lean);ctx.fillStyle='#f3ecd8';ctx.strokeStyle='#3a3326';ctx.lineWidth=2;ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(-w,0);ctx.lineTo(-w*0.55,-H2*0.75);ctx.lineTo(0,-H2);ctx.lineTo(w*0.55,-H2*0.75);ctx.lineTo(w,0);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='rgba(0,0,0,.12)';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-H2);ctx.lineTo(w*0.55,-H2*0.75);ctx.lineTo(w,0);ctx.closePath();ctx.fill();
  ctx.fillStyle='#f3ecd8';ctx.beginPath();ctx.arc(-w,0,w*0.45,0,7);ctx.arc(w,0,w*0.45,0,7);ctx.fill();ctx.stroke();ctx.restore()}
 ctx.save();ctx.strokeStyle='rgba(243,236,216,.8)';ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.lineDashOffset=-sps.t*30; // atrapados: aro de huesos
 for(const[e]of sps.traps){if(!xhAlive(e))continue;ctx.beginPath();ctx.arc(e.x,e.y,e.r+5,0,7);ctx.stroke()}ctx.restore();
}
XH.upd.push(spsUpdate);XH.und.push(()=>{if(charId==='osario')spsDraw()});XH.rst.push(spsReset);
XH.hud.push(()=>{if(charId==='osario'&&player.sk)xhChip(null,sps.cd,SPS.cd,'#f3ecd8')});
