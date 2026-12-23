// ---- TAHÚR (charId 'tahur'): básico = 3 cartas en orden y recarga · ulti = despliega la baraja alrededor y la lanza ----
const thInit=()=>({ammo:3,cd:0,rl:0,cards:[],ult:{charge:0,ph:'',t:0,n:0,out:0}});
function thCharge(n){const U=player.ext.ult;U.charge=Math.min(CHARS.tahur.ult.max,U.charge+n)}
function thCard(x,y,a,ult){const C=CHARS.tahur.card;player.ext.cards.push({x,y,vx:Math.cos(a)*C.speed,vy:Math.sin(a)*C.speed,left:C.range,hs:new Set(),pierced:false,bounced:false,ult,spin:Math.random()*6,tr:[],dead:false})}
function thHurt(e,d,c){const r=xhHit(e,d,'#7dffc0');if(r>0){stats.hits++;if(!c.ult)thCharge(CHARS.tahur.ult.perHit)}}
function thBoom(c){
 const C=CHARS.tahur.card;c.dead=true;
 for(const e of enemies)if(xhAlive(e)&&Math.hypot(e.x-c.x,e.y-c.y)<C.R+e.r)thHurt(e,C.boom,c);
 rings.push({x:c.x,y:c.y,t:0,max:0.3,r0:8,r1:C.R,col:'60,230,150',w:7});burst(c.x,c.y,'#f527f5',9);burst(c.x,c.y,'#ef75fa',6);shake=Math.max(shake,3);
 sfxHiss('bandpass',900,3000,0.18,0.12,1);sfxTone(180,60,0.18,0.14,'sine');
}
function thMove(c,dt){
 const C=CHARS.tahur.card,n=Math.ceil(C.speed*dt/8),h=dt/n;
 c.spin+=dt*22;c.tr.push([c.x,c.y]);if(c.tr.length>7)c.tr.shift();
 for(let i=0;i<n&&!c.dead;i++){
  let nx=c.x+c.vx*h,ny=c.y+c.vy*h;
  if(solidAt(nx,ny)){
   if(c.bounced){if(c.pierced)thBoom(c);else{c.dead=true;burst(c.x,c.y,'#9aa8a0',5)}return} // segunda pared: pierde la energía
   const sx=solidAt(nx,c.y),sy=solidAt(c.x,ny);if(sx||!sy)c.vx=-c.vx;if(sy||!sx)c.vy=-c.vy;
   c.bounced=true;burst(c.x,c.y,'#ffd766',5);continue;
  }
  c.x=nx;c.y=ny;c.left-=C.speed*h;
  for(const e of enemies){
   if(!xhAlive(e)||c.hs.has(e)||Math.hypot(e.x-c.x,e.y-c.y)>e.r+C.r)continue;
   c.hs.add(e);thHurt(e,C.dmg,c);
   if(c.pierced){thBoom(c);return} // atraviesa al primero y detona en el segundo
   c.pierced=true;burst(e.x,e.y,'#e63cbe',6);
  }
  if(c.left<=0){if(c.pierced)thBoom(c);else c.dead=true;return}
 }
}
const thSlot=(i,t)=>{const u=CHARS.tahur.ult,a=i*6.283/u.n+t*1.3;return[a,player.x+Math.cos(a)*u.ring,player.y+Math.sin(a)*u.ring]};
function thUpdate(dt){
 const z=player&&player.ext;if(charId!=='tahur'||!z||!player.health.alive)return;
 const C=CHARS.tahur.card,u=CHARS.tahur.ult,U=z.ult;
 for(const c of z.cards)thMove(c,dt);z.cards=z.cards.filter(c=>!c.dead);
 z.cd-=dt*upAtkSpeed();
 if(z.ammo<3){z.rl-=dt*upAtkSpeed();if(z.rl<=0&&(z.ammo===0||!mouse.down)){z.ammo=3;sfxTone(500,900,0.1,0.07,'triangle')}}
 if(U.ph==='deal'){ // la baraja se despliega carta por carta
  U.t+=dt;const n=Math.min(u.n,Math.floor(U.t/u.deal*u.n));if(n>U.n){U.n=n;sfxTone(400+n*30,500+n*30,0.05,0.05,'triangle')}
  if(U.t>=u.deal+u.hold){U.ph='throw';U.t=0}
 }else if(U.ph==='throw'){ // y sale disparada en espiral: cada una es un básico
  U.t+=dt;const T=u.deal+u.hold;
  while(U.out<u.n&&U.t>=U.out*u.every){const s=thSlot(U.out,T),x=solidAt(s[1],s[2])?player.x:s[1],y=solidAt(s[1],s[2])?player.y:s[2];thCard(x,y,s[0],true);U.out++;sfxHiss('highpass',3000,7000,0.08,0.07,1)}
  if(U.out>=u.n)U.ph='';
 }else if(U.charge>=u.max&&(keys.Space||keys.KeyQ||keys.ShiftLeft||keys.ShiftRight)){
  U.ph='deal';U.t=U.n=U.out=0;U.charge=0;sfxUlt();rings.push({x:player.x,y:player.y,t:0,max:0.5,r0:20,r1:u.ring+30,col:'255,215,102',w:5});
 }
 if(mouse.down&&z.cd<=0&&z.ammo>0){
  thCard(player.x+Math.cos(player.ang)*player.r,player.y+Math.sin(player.ang)*player.r,player.ang,false);
  z.ammo--;z.cd=C.every;z.rl=C.reload;stats.shots++;sfxTone(900,300,0.1,0.1,'triangle');
 }
}
function thFace(x,y,a,s,al){ // una carta: marco dorado, cara clara y rombo verde
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=al;ctx.shadowColor='#3ce696';ctx.shadowBlur=14;
 ctx.fillStyle='#f3fff8';ctx.strokeStyle='#d9a521';ctx.lineWidth=2;ctx.fillRect(-7*s,-10*s,14*s,20*s);ctx.strokeRect(-7*s,-10*s,14*s,20*s);ctx.shadowBlur=0;
 ctx.fillStyle='#11995c';ctx.beginPath();ctx.moveTo(0,-6*s);ctx.lineTo(4*s,0);ctx.lineTo(0,6*s);ctx.lineTo(-4*s,0);ctx.fill();ctx.restore();
}
function thDraw(){
 const z=player&&player.ext;if(charId!=='tahur'||!z||!player.health.alive)return;
 const u=CHARS.tahur.ult,U=z.ult,t=performance.now()/1000;
 ctx.save();ctx.lineCap='round';
 for(const c of z.cards){
  for(let i=1;i<c.tr.length;i++){ctx.strokeStyle='rgba(60,230,150,'+i/c.tr.length*0.7+')';ctx.lineWidth=i*1.6;ctx.beginPath();ctx.moveTo(c.tr[i-1][0],c.tr[i-1][1]);ctx.lineTo(c.tr[i][0],c.tr[i][1]);ctx.stroke()}
  thFace(c.x,c.y,c.spin,1,1);
 }
 if(U.ph){const T=U.ph==='deal'?U.t:u.deal+u.hold,shown=U.ph==='deal'?U.n:u.n;
  ctx.strokeStyle='rgba(255,215,102,'+(0.35+0.25*Math.sin(t*10))+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(player.x,player.y,u.ring,0,7);ctx.stroke();
  for(let i=U.out;i<shown;i++){const s=thSlot(i,T),pop=U.ph==='deal'?Math.max(0,1-(U.t-(i+1)*u.deal/u.n)/0.2):0;thFace(s[1],s[2],s[0]+1.571,1.15+pop*0.7,1)}
 }
 ctx.restore();
}
function tahurOrb(e,alpha){ // cuerpo verde con sombrero de ala ancha y cinta dorada
 const r=e.r;ctx.save();ctx.globalAlpha=alpha==null?1:alpha;ctx.translate(e.x,e.y);ctx.rotate(player.ang);
 const dot=(x,y,R,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.fill()};
 dot(0,0,r,'#157a4c');dot(-r*0.12,0,r*0.82,'#14211b');dot(-r*0.12,0,r*0.55,'#d9a521');dot(-r*0.12,0,r*0.43,'#22382d');ctx.restore();
}
function thHud(){
 const z=player&&player.ext;if(charId!=='tahur'||!z)return;const u=CHARS.tahur.ult,k=z.ult.charge/u.max,w=300,x=W/2-w/2,y=H-48;
 for(let i=0;i<3;i++)thFace(x-62+i*20,y+11,(i-1)*0.15,1.1,i<z.ammo?1:0.22);
 ctx.save();ctx.fillStyle='rgba(6,20,14,.92)';ctx.fillRect(x,y,w,22);const g=ctx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#11995c');g.addColorStop(1,'#ffd766');ctx.fillStyle=g;ctx.fillRect(x,y,w*k,22);
 ctx.strokeStyle=k>=1?'#fff':'#d9a521';ctx.lineWidth=2.5;ctx.strokeRect(x,y,w,22);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 13px system-ui';ctx.lineWidth=4;ctx.strokeStyle='rgba(3,12,8,.85)';
 const l=u.name+(k>=1?'  ·  ESPACIO':'  '+Math.floor(k*100)+'%');ctx.strokeText(l,W/2,y+12);ctx.fillStyle='#fff';ctx.fillText(l,W/2,y+12);ctx.restore();
}
regChar('tahur',{arma:'Baraja cargada',datos:{name:'Gambito',color:'#1fb574',hp:110,speed:240,th:true,w:{dmg:0,rate:0,speed:0,range:0,pellets:1,spread:0,r:0},
  card:{every:0.18,reload:1.1,speed:850,range:900,r:9,dmg:14,boom:12,R:60},
  ult:{name:'ESCALERA REAL',max:100,perHit:4,n:24,deal:1.8,hold:0.4,ring:95,every:0.045,theme:{fill:'#1fb574',hot:['#e9fff4','#7dffc0'],name:'#a8f5d0',textFull:'#032016'}}},
 init:thInit,update:thUpdate,draw:thDraw,hud:thHud,orb:tahurOrb,
 info:(V,S,UL,c)=>[V('media','Dispara de lejos lanzando cartas.'),S('Cartas cargadas','Lanza 3 en orden y recarga. Atraviesan a un enemigo, explotan en el segundo y rebotan una vez.'),
   UL(c.ult.name,'Se llena al golpear. Despliega la baraja a su alrededor y la lanza en espiral.')]});
