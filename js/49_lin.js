// ---- LIN (charId 'lin') · Cadena de las Cuatro Formas ----
// Mantener clic encadena: 1 Puño del dragón · 2 Golpe circular · 3 Codo ascendente · 4 Impacto del sello. Sin ulti por ahora.
// Todos los números aquí. dur = segundos que dura el golpe · hit = momento en que pega · step = píxeles que avanza
const LN={reset:0.6,seq:[
 {name:'Puño del dragón', dur:0.26,hit:0.09,step:34,dmg:12,reach:62,half:0.45,push:260},
 {name:'Golpe circular',  dur:0.42,hit:0.08,end:0.32,step:22,dmg:10,reach:66,push:200},
 {name:'Codo ascendente', dur:0.36,hit:0.13,step:18,dmg:28,reach:40,half:0.8},
 {name:'Impacto del sello',dur:0.62,hit:0.26,step:40,dmg:24,reach:175,half:0.85,push:620,wave:0.2}]};
const lnInit=()=>({k:0,st:null,idle:0,air:[],fx:[],ult:{charge:0}});
const lnOk=e=>xhAlive(e)&&!e.pz;
const lnDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
function lnHurt(e,d,col){if(xhHit(e,d,col)>0){stats.hits++;burst(e.x,e.y,col,4)}}
// enemigos dentro de un cono delante del jugador (reach se mide desde el borde del cuerpo)
function lnCone(a,reach,half){return enemies.filter(e=>{if(!lnOk(e))return false;const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy);
 return d-e.r-player.r<=reach&&(d<e.r+player.r+6||Math.abs(lnDiff(Math.atan2(dy,dx),a))<=half+Math.asin(Math.min(1,e.r/(d||1))))})}
// avance del cuerpo: en pasos cortos, respeta paredes y se frena antes de chocar un enemigo
function lnStep(a,d){
 const n=Math.ceil(Math.abs(d)/6)||1;
 for(let i=0;i<n;i++){
  const x=player.x+Math.cos(a)*d/n,y=player.y+Math.sin(a)*d/n;
  if(d>0&&enemies.some(e=>lnOk(e)&&Math.hypot(e.x-x,e.y-y)<e.r+player.r+4))return;
  player.x=clamp(x,player.r,WW-player.r);player.y=clamp(y,player.r,WH-player.r);pushOut(player);
 }
}
function lnStart(z){
 z.st={k:z.k,t:0,a:player.ang,side:z.k===1?1:-1,done:false,hit:new Set(),moved:0};
 z.k=(z.k+1)%LN.seq.length;stats.shots++;
 sfxHiss('bandpass',[2600,1400,900,500][z.st.k],[900,2600,2400,1800][z.st.k],0.12,0.08,1);
}
function lnImpact(z,s){
 const S=LN.seq[s.k],c=Math.cos(s.a),n=Math.sin(s.a);
 if(s.k===0){ // un solo objetivo: el más cercano
  const e=lnCone(s.a,S.reach,S.half).sort((p,q)=>Math.hypot(p.x-player.x,p.y-player.y)-Math.hypot(q.x-player.x,q.y-player.y))[0];
  if(!e)return;lnHurt(e,S.dmg,'#fff1c9');xhPush(e,c*S.push,n*S.push,0.12);z.fx.push({x:e.x,y:e.y,a:s.a,t:0});hitStop=Math.max(hitStop,0.025);
 }else if(s.k===2){
  const L=CHARS.sanji.kick.lift;
  for(const e of lnCone(s.a,S.reach,S.half)){lnHurt(e,S.dmg,'#ffd27a');
   if(!e.t.boss&&!e.bo&&e.r<=L.maxR&&xhAlive(e)){e.sjAir=L.dur;z.air.push(e)}}
  shake=Math.max(shake,6);hitStop=Math.max(hitStop,0.05);sfxTone(180,60,0.14,0.13,'square');
 }else if(s.k===3){
  shake=Math.max(shake,11);hitStop=Math.max(hitStop,0.05);sfxTone(130,40,0.35,0.2,'sine');
 }
}
function lnUpdate(dt){
 const z=player&&player.ext;if(charId!=='lin'||!z||!player.health.alive)return;
 // levantados por el codo (usa la misma altura que la patada de Sanji)
 for(let i=z.air.length-1;i>=0;i--){const e=z.air[i];e.sjAir-=dt;if(e.sjAir<=0||!e.health.alive){e.sjAir=0;z.air.splice(i,1)}}
 for(const f of z.fx)f.t+=dt;z.fx=z.fx.filter(f=>f.t<0.18);
 if(!z.st){
  if(mouse.down&&!over){lnStart(z);z.idle=0}else if((z.idle+=dt)>LN.reset)z.k=0;
  return;
 }
 const s=z.st,S=LN.seq[s.k];s.t+=dt*upAtkSpeed();
 // cada golpe se desplaza distinto
 const p=Math.min(1,s.t/(s.k===1?S.end:S.hit+0.04));
 if(s.k===3){ // toma impulso hacia atrás y después entra
  const q=s.t/S.hit,pos=q<0.7?-16*Math.min(1,q/0.7):-16+(S.step+16)*Math.min(1,(q-0.7)/0.3);
  lnStep(s.a,pos-s.moved);s.moved=pos;
 }else{
  const pos=S.step*easeOut(p),dir=s.k===1?s.a+0.9*(1-p):s.a; // el giro entra en curva
  lnStep(dir,pos-s.moved);s.moved=pos;
 }
 if(!s.done&&s.t>=S.hit){s.done=true;lnImpact(z,s)}
 if(s.k===1&&s.t>=S.hit){ // barrido: pega según pasa la pierna, no todo a la vez
  const swept=Math.min(1,(s.t-S.hit)/(S.end-S.hit))*6.283;
  for(const e of enemies){
   if(!lnOk(e)||s.hit.has(e))continue;const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy)||1;
   if(d-e.r-player.r>S.reach)continue;
   if(((Math.atan2(dy,dx)-(s.a-2)+12.566)%6.283)>swept)continue;
   s.hit.add(e);lnHurt(e,S.dmg,'#ff9d7a');xhPush(e,dx/d*S.push,dy/d*S.push,0.12);
  }
 }
 if(s.k===3&&s.done){ // onda en abanico que avanza
  const r=S.reach*Math.min(1,(s.t-S.hit)/S.wave);
  for(const e of lnCone(s.a,r,S.half)){if(s.hit.has(e))continue;s.hit.add(e);
   lnHurt(e,S.dmg,'#ff6b4a');const d=Math.hypot(e.x-player.x,e.y-player.y)||1;xhPush(e,(e.x-player.x)/d*S.push,(e.y-player.y)/d*S.push,0.18);xhStun(e,0.35)}
 }
 if(s.t>=S.dur)z.st=null;
}
// ---- Dibujo ----
function lnLine(x0,y0,x1,y1,w,col){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke()}
function lnFist(x,y,r){ctx.fillStyle='#f3c9a0';ctx.strokeStyle='#2b1d1a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.stroke()}
function lnSeal(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='#d8432f';ctx.fillRect(-10,-10,20,20);
 ctx.strokeStyle='#fff1c9';ctx.lineWidth=2;ctx.strokeRect(-7,-7,14,14);lnLine(-4,-2,4,-2,2,'#fff1c9');lnLine(0,-5,0,5,2,'#fff1c9');lnLine(-4,4,4,4,2,'#fff1c9');ctx.restore()}
function lnDraw(){
 const z=player&&player.ext;if(charId!=='lin'||!z||!player.health.alive)return;
 const R=player.r;ctx.save();ctx.lineCap='round';
 for(const f of z.fx){const k=f.t/0.18;ctx.globalAlpha=1-k; // chispa del puño
  for(const d of[-0.9,0,0.9])lnLine(f.x+Math.cos(f.a+d)*8,f.y+Math.sin(f.a+d)*8,f.x+Math.cos(f.a+d)*(16+22*k),f.y+Math.sin(f.a+d)*(16+22*k),4,'#fff1c9')}
 ctx.globalAlpha=1;ctx.translate(player.x,player.y);
 const s=z.st;
 if(!s){ctx.rotate(player.ang);lnFist(R*0.75,-R*0.75,7);lnFist(R*0.75,R*0.75,7);ctx.restore();return}
 const S=LN.seq[s.k],out=easeOut(Math.min(1,s.t/S.hit)),back=Math.max(0,(s.t-S.hit)/(S.dur-S.hit));
 ctx.rotate(s.a);
 if(s.k===0){ // brazo recto y líneas de velocidad
  const x=R*0.6+S.reach*0.85*out*(1-back*back);
  for(const y of[-9,0,9])lnLine(x*0.15,y,x-12,y*0.4,y?2:4,'rgba(255,241,201,'+(0.8*(1-back))+')');
  lnLine(R*0.6,5,x,0,8,'#2f6f6a');lnFist(x,0,9);lnFist(R*0.4,-R*0.8,7);
 }else if(s.k===1){ // la pierna gira y deja un trazo que se afina
  const a=-2+Math.max(0,Math.min(1,(s.t-S.hit)/(S.end-S.hit)))*6.283,L=R+S.reach*0.8,fade=s.t>S.end?1-(s.t-S.end)/(S.dur-S.end):1;
  if(s.t>=S.hit)for(let i=0;i<12;i++){const a1=a-i*0.16,a0=a1-0.18;if(a0<-2)break;
   ctx.strokeStyle='rgba(255,157,122,'+(0.85*(1-i/12)*fade)+')';ctx.lineWidth=14*(1-i/13);ctx.beginPath();ctx.arc(0,0,L-6,a0,a1);ctx.stroke()}
  lnLine(Math.cos(a)*R*0.5,Math.sin(a)*R*0.5,Math.cos(a)*L,Math.sin(a)*L,10,'#2f6f6a');lnFist(Math.cos(a)*L,Math.sin(a)*L,8);
  lnFist(Math.cos(a+2.4)*R*1.1,Math.sin(a+2.4)*R*1.1,7);
 }else if(s.k===2){ // codo doblado que sube, con tajo vertical
  const ex=R*0.5+S.reach*0.75*out,ey=14-22*out;
  lnLine(R*0.2,R*0.7,ex,ey,11,'#2f6f6a');lnLine(ex,ey,R*0.4,-R*0.35,9,'#2f6f6a');lnFist(R*0.4,-R*0.35,7);lnFist(ex,ey,7);
  if(s.done){ctx.globalAlpha=1-back;
   for(let i=0;i<3;i++){const x=ex+4+i*9;ctx.strokeStyle=i?'#ffd27a':'#fff';ctx.lineWidth=6-i*1.5;ctx.beginPath();ctx.moveTo(x,24);ctx.quadraticCurveTo(x+20,0,x,-30-back*22);ctx.stroke()}}
 }else{ // carga, sello en el brazo y onda en abanico
  const load=Math.min(1,s.t/(S.hit*0.7)),x=s.t<S.hit*0.7?R*0.9-R*load:R*0.6+44*Math.min(1,(s.t-S.hit*0.7)/(S.hit*0.3));
  lnLine(R*0.2,6,x,0,11,'#2f6f6a');lnFist(x,0,10);lnFist(R*0.4,-R*0.85,7);
  for(let i=0;i<3;i++){const u=load*3-i;if(u>0)lnSeal(x-i*17,0,Math.min(1,u)*(1-back*0.6)*(1-i*0.18))}
  if(s.done){const w=Math.min(1,(s.t-S.hit)/S.wave),r=R+S.reach*w;ctx.globalAlpha=Math.max(0,1-back);
   for(let i=0;i<7;i++){const a=-S.half+i*S.half/3,d=r-(i%2)*14;
    ctx.strokeStyle=i%2?'#fff1c9':'#d8432f';ctx.lineWidth=i%2?5:11;ctx.beginPath();ctx.arc(0,0,d,a-0.11,a+0.11);ctx.stroke();
    lnLine(Math.cos(a)*(d-34),Math.sin(a)*(d-34),Math.cos(a)*(d-10),Math.sin(a)*(d-10),3,'rgba(255,241,201,.6)')}}
 }
 ctx.restore();
}
function linOrb(e,alpha){ // bata verde jade, faja bermellón y cinta marfil en la cabeza
 const r=e.r,z=player&&player.ext,s=z&&z.st;ctx.save();ctx.globalAlpha=alpha==null?1:alpha;ctx.translate(e.x,e.y);
 let rot=player.ang||0,k=1;
 if(s){const S=LN.seq[s.k];rot=s.a;
  if(s.k===0)rot+=0.25*Math.sin(Math.PI*s.t/S.dur);
  else if(s.k===1)rot+=easeOut(Math.min(1,s.t/S.end))*6.283; // giro completo
  else if(s.k===2)k=1+0.22*Math.sin(Math.PI*s.t/S.dur); // saltito
  else rot+=s.t<S.hit*0.7?-0.6*s.t/(S.hit*0.7):0;
 }
 ctx.rotate(rot);ctx.scale(k,k);
 const g=ctx.createRadialGradient(-r*0.3,-r*0.3,r*0.1,0,0,r);g.addColorStop(0,'#5fae9f');g.addColorStop(1,'#1f4f4b');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
 ctx.lineCap='round';lnLine(-r*0.7,-r*0.65,r*0.55,r*0.7,r*0.24,'#d8432f');
 ctx.strokeStyle='#fff1c9';ctx.lineWidth=r*0.18;ctx.beginPath();ctx.arc(0,0,r*0.62,-1,1);ctx.stroke();
 lnLine(-r*0.95,-r*0.1,-r*1.5,-r*0.4,4,'#fff1c9');lnLine(-r*0.95,r*0.1,-r*1.45,r*0.35,3,'#fff1c9');
 ctx.restore();
}
function lnHud(){ // 4 marcas: en qué golpe de la cadena vas
 const z=player&&player.ext;if(charId!=='lin'||!z)return;const cur=z.st?z.st.k:-1;ctx.save();
 for(let i=0;i<4;i++){const x=W/2-66+i*34,y=H-40;ctx.fillStyle=i===cur?'#d8432f':i<cur?'#fff1c9':'rgba(10,12,18,.8)';ctx.fillRect(x,y,30,9);ctx.strokeStyle='#fff1c9';ctx.lineWidth=1;ctx.strokeRect(x,y,30,9)}
 ctx.restore();
}
regChar('lin',{arma:'Artes marciales',datos:{name:'Lin',color:'#3f8f82',hp:115,speed:250,noUlt:true,ult:{name:'',max:100},
  w:{dmg:12,rate:0,speed:0,range:0,pellets:1,spread:0,r:0}},
 init:lnInit,update:lnUpdate,draw:lnDraw,hud:lnHud,orb:linOrb,
 info:V=>[V('media','Pelea muy de cerca.'),{t:'Cadena de las Cuatro Formas',d:'Mantén el clic: puñetazo, giro, codazo que levanta a los chicos y un golpe con onda de choque.'},
  {t:'Sin ayuda automática',d:'Lo suyo es elegir bien hacia dónde apuntar.',soon:true},{t:'Próximamente',d:'Todavía no tiene habilidades especiales.',soon:true},{t:'Próximamente',d:'Todavía no tiene ulti.',soon:true}]});
