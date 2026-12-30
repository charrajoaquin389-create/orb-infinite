// ---- PULIDO: cara de la espada de Vendetta y efectos de Ram y Emilia (solo visual) ----
let puFx=[];
XH.rst.push(()=>{puFx=[];vdFace=1});

XH.upd.push(dt=>{
 const s=player.sw;
 if(charId==='blast'&&s){ // el filo va siempre adelante según el lado del tajo
  if(vds.spin)vdFace=vds.spin.side;
  else if(s.state==='strike'||s.ult.ph==='strike')vdFace=-s.rest;
  else vdFace+=(-s.rest-vdFace)*Math.min(1,dt*18)} // al volver, la hoja se da vuelta
 for(const b of bullets)if(b.windCut&&b.hit.size>(b.puN||0)){ // Ram: un impacto por cada enemigo nuevo
  const e=[...b.hit].pop();b.puN=b.hit.size;
  if(e&&e.x!==undefined)puFx.push({ram:true,x:e.x,y:e.y,r:e.r,a:b.ang,big:b.big,t:0,max:0.24})}
 for(let i=puFx.length-1;i>=0;i--)if((puFx[i].t+=dt)>puFx[i].max)puFx.splice(i,1);
});
{const f=perkHit;perkHit=function(e){f(e);if(puFx.length<30)puFx.push({x:e.x,y:e.y,r:e.r,a:Math.random()*6.283,t:0,max:0.32})}} // Emilia: estallido de hielo

XH.und.push(()=>{ // estelas
 const t=performance.now()/1000;ctx.save();ctx.lineCap='round';
 for(const b of bullets){
  if(!b.windCut&&!b.spike)continue;
  const v=Math.hypot(b.vx,b.vy)||1,ux=b.vx/v,uy=b.vy/v;
  if(b.windCut){const R=b.r*(b.big?2.4:1.8); // dos remolinos de aire que se cruzan
   for(const lado of[-1,1]){ctx.strokeStyle='rgba(150,255,195,.5)';ctx.lineWidth=b.big?3:2;ctx.beginPath();
    for(let j=0;j<=10;j++){const d=j*R*0.32,o=lado*Math.sin(t*18-j*0.75)*R*0.7*(1-j/12);ctx[j?'lineTo':'moveTo'](b.x-ux*d-uy*o,b.y-uy*d+ux*o)}ctx.stroke()}}
  else for(let j=1;j<=6;j++){ // copos que quedan detrás del pico
   const d=j*11,o=Math.sin(j*2.4+t*9)*7,x=b.x-ux*d-uy*o,y=b.y-uy*d+ux*o,r=4.5*(1-j/8);
   ctx.strokeStyle='rgba(215,244,255,'+(0.9-j*0.12)+')';ctx.lineWidth=1.4;ctx.beginPath();
   for(let k=0;k<3;k++){const a=k*1.047+t*3+j;ctx.moveTo(x-Math.cos(a)*r,y-Math.sin(a)*r);ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}ctx.stroke()}
 }
 ctx.restore()});

XH.ovr.push(()=>{ // impactos
 ctx.save();ctx.lineCap='round';
 for(const f of puFx){const k=f.t/f.max,u=easeOut(k);ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.a);ctx.globalAlpha=1-k;
  if(f.ram){const L=(f.r+(f.big?34:22))*(0.5+u*0.7);
   for(const g of[-0.7,0.7]){ctx.save();ctx.rotate(g);ctx.fillStyle='#62ffa4';ctx.beginPath();ctx.moveTo(-L,0);ctx.quadraticCurveTo(0,-(f.big?11:7)*(1-k),L,0);ctx.quadraticCurveTo(0,(f.big?11:7)*(1-k),-L,0);ctx.fill();
    ctx.strokeStyle='#fff';ctx.lineWidth=2*(1-k)+0.5;ctx.beginPath();ctx.moveTo(-L*0.8,0);ctx.lineTo(L*0.8,0);ctx.stroke();ctx.restore()}}
  else{const R=f.r+6+22*u;ctx.fillStyle='#d8f4ff';ctx.strokeStyle='#7cc8ff';ctx.lineWidth=1.2;
   for(let i=0;i<6;i++){ctx.rotate(1.047);ctx.beginPath();ctx.moveTo(R+13*(1-k),0);ctx.lineTo(R,-4);ctx.lineTo(R-7,0);ctx.lineTo(R,4);ctx.closePath();ctx.fill();ctx.stroke()}
   ctx.strokeStyle='#fff';ctx.lineWidth=2.5*(1-k);ctx.beginPath();for(let i=0;i<=6;i++)ctx.lineTo(Math.cos(i*1.047)*R*0.75,Math.sin(i*1.047)*R*0.75);ctx.stroke()}
  ctx.restore()}
 ctx.restore()});
