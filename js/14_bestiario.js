// ---- BESTIARIO: registro de enemigos y jefes con estadísticas (salen solas de ENEMIES en js/01), descripción y habilidades ----
// Se abre desde el menú principal (botón BESTIARIO o tecla E). Para agregar un bicho nuevo basta con añadir una entrada a BES (abajo).
// (besOpen/besTab/besSel/besTop y openBes() viven en js/01 para que el menú no se rompa si este archivo no se carga)
const BES_VIS=10,BES_RH=36,BES_LIST={x:30,y:122},BES_TAB=[{x:30,y:76,w:140,h:32},{x:178,y:76,w:140,h:32}],BES_BACK={x:W/2-80,y:540,w:160,h:40};
const BES=[
 // ---- ENEMIGOS ----
 {k:'grunt',n:'Grunt',tab:0,from:'Desde la oleada 1',d:'El enemigo más básico. Te persigue sin parar y te golpea al tocarte. Peligroso solo en grupo.',a:[['Persecución','Te sigue rodeando obstáculos y paredes.']]},
 {k:'runner',n:'Runner',tab:0,from:'Desde las primeras oleadas',d:'Pequeño y muy veloz, pero con poquísima vida. Cae de un golpe.',a:[['Carrera','Llega antes que los demás y te muerde por la espalda.']]},
 {k:'tank',n:'Tank',tab:0,from:'Desde las primeras oleadas',d:'Grande, lento y resistente. Aguanta mucho daño y pega fuerte al tocarte.',a:[['Pegada pesada','Su golpe hace mucho más daño que el de un Grunt.']]},
 {k:'shooter',n:'Shooter',tab:0,from:'Desde las primeras oleadas',d:'Se mantiene a distancia y te dispara. Si te acercas, retrocede.',a:[['Disparo','Una bala recta cada poco tiempo si tiene línea de visión.'],['Distancia','Se aleja si te acercas y se mueve de lado para esquivar.']]},
 {k:'brawler',n:'Boxeador',tab:0,from:'Oleadas intermedias',d:'Pelea a puñetazos como un boxeador: toma distancia, carga con un aviso y te embiste.',a:[['Doble puñetazo','Se echa atrás, carga y embiste con dos golpes seguidos (izquierdo y derecho).']]},
 {k:'exploder',n:'Explosivo',tab:0,from:'Oleadas intermedias',d:'Frágil y rapidísimo. Corre hacia ti y estalla: mucho daño en poco tiempo.',a:[['Explosión','Detona cerca de ti haciendo un daño muy alto. Mátalo de lejos.']]},
 {k:'mitosis',n:'Mitosis',tab:0,from:'Desde la oleada 3',d:'Esfera morada algo lenta que parece inofensiva… hasta que muere.',a:[['División','Al morir se parte en 2 esferas pequeñas con poca vida.']]},
 {k:'boomer',n:'Bumerán',tab:0,from:'Desde la oleada 5',d:'Se detiene, apunta y lanza un bumerán curvo.',a:[['Bumerán','Atraviesa al jugador, llega al final de su arco y vuelve a él: puede pegarte dos veces.']]},
 {k:'mortar',n:'Mortero',tab:0,from:'Desde la oleada 6',d:'Artillería lenta que castiga a quien se queda quieto.',a:[['Obús','Lanza proyectiles que caen donde estás, con un círculo de aviso en el suelo.']]},
 {k:'cleric',n:'Clérigo',tab:0,from:'Desde la oleada 7',d:'Apoyo enemigo. Prioriza curar a sus aliados débiles antes que atacarte.',a:[['Bastón','Golpea al contacto.'],['Poción de área','Si hay aliados heridos cerca, lanza una poción que los cura y también daña al jugador.']]},
 {k:'phantom',n:'Fantasma',tab:0,from:'Desde la oleada 8',d:'Entra y sale de la realidad. Mientras es intangible no se le puede dañar.',a:[['Desvanecerse','Se vuelve intangible: nada lo daña.'],['Reaparecer','Vuelve a materializarse a tu espalda.']]},
 {k:'mimic',n:'Mímico',tab:0,from:'Desde la oleada 9 (Supervivencia)',d:'Un botiquín que no es lo que parece. Si lo tocas, muerde.',a:[['Botiquín trampa','Se hace pasar por un botiquín de vida y ataca cuando te acercas.']]},
 {k:'leech',n:'Parásito de ulti',tab:0,from:'Desde la oleada 10',d:'Pequeño y veloz. No busca tu vida, sino tu poder.',a:[['Drenaje','Se te pega y te drena la carga de la ulti mientras siga vivo.']]},
 {k:'echo',n:'Eco',tab:0,from:'Desde la oleada 11',d:'Te estudia y te devuelve tus propios golpes.',a:[['Grabar y devolver','Graba tus ataques y te los lanza de vuelta por el lado contrario.']]},
 // ---- JEFES ----
 {k:'boss',n:'Coloso',tab:1,from:'Jefe · cada 3 oleadas',d:'El jefe clásico: rápido y agresivo, con tres ataques que se repiten en ciclo.',a:[['Anillo de balas','Suelta un círculo de proyectiles en todas direcciones.'],['Embestida','Se marca un carril y carga contra ti.'],['Pisotón','Golpea el suelo con un área circular de aviso.'],['Enfurecido','Puede enfurecerse y atacar con más intensidad.']]},
 {k:'pugil',n:'Púgil',tab:1,from:'Jefe · cada 3 oleadas',d:'Un boxeador gigante que te estudia y esquiva a veces tus ataques.',a:[['Modo lectura','A veces «lee» tus movimientos (se le ve un ojo) y esquiva.'],['Ráfaga de puñetazos','Golpes rápidos seguidos.'],['Puños de fuego','Lanza puños de fuego lentos y grandes.']]},
 {k:'meteo',n:'Meteorólogo',tab:1,from:'Jefe · cada 3 oleadas',d:'Domina el clima y llena la arena de desastres que hay que esquivar.',a:[['Tormenta eléctrica','Rayos que caen en zonas marcadas.'],['Tornados','Remolinos que recorren el mapa.'],['Terremoto','Sacudida en área.'],['Ventisca','Frío que dificulta moverse.']]},
 {k:'devo',n:'Devorador',tab:1,from:'Jefe · cada 3 oleadas',d:'Un agujero negro con satélites. Cada fase cambia por completo la pelea.',a:[['Fase 1 · Esferas','Esferas que te persiguen. Los satélites absorben parte de tu daño.'],['Fase 2 · Atracción','Un campo que te arrastra hacia él.'],['Fase 3 · Absorber','Pierde los satélites, absorbe proyectiles y los devuelve en ráfagas.']]},
 {k:'spider',n:'Tejedora',tab:1,from:'Jefe · cada 3 oleadas',d:'Una araña que controla el espacio con su tela. Muy resistente.',a:[['Fase 1 · Telarañas','Telas que te ralentizan y crías de araña.'],['Fase 2 · Veneno','Escupe charcos de veneno.'],['Fase 3 · Salto','Trepa por su tela y se lanza sobre ti soltando crías.']]},
 {k:'matri',n:'Matriarca',tab:1,from:'Jefe · cada 3 oleadas',d:'Casi no se mueve, pero nadie la toca mientras tenga hijos. Hay que limpiar a las crías para lastimarla.',a:[['Escudo de crías','Invoca crías; mientras quede alguna viva es invulnerable.'],['Ventana vulnerable','Al matar a la última, queda expuesta unos segundos y grita una ráfaga de proyectiles.'],['Más crías','Luego invoca otra tanda, cada vez más grande.']]},
 {k:'twinC',n:'Gemelo embestidor',tab:1,from:'Jefe · cada 3 oleadas',d:'Uno de Los Gemelos: el ojo verde. Llega junto al del rayo y hay que derribar a los dos.',a:[['Triple embestida','Marca un carril y carga contra ti tres veces seguidas.']]},
 {k:'twinR',n:'Gemelo del rayo',tab:1,from:'Jefe · cada 3 oleadas',d:'Uno de Los Gemelos: el ojo rojo. Se mantiene lejos mientras su hermano te persigue.',a:[['Rayo gigante','Apunta con una línea de aviso y dispara un rayo enorme. Las paredes lo frenan.']]},
 {k:'road',n:'Roadhog',tab:1,from:'Jefe · cada 3 oleadas',d:'Una mole con un gancho, una escopeta y una botella. Te atrapa de lejos y te castiga de cerca.',a:[['Gancho','Lanza una cadena (con aviso); si te atrapa, te arrastra y te golpea.'],['Escopeta','Ráfaga de perdigones con muchísima dispersión a corta distancia.'],['Escopeta cruzada','Absorbe casi todo el daño de frente; luego escupe una bola de chatarra, rápida y más grande y fuerte cuanto más absorbió. Atácalo por detrás.'],['Botella','Si está herido bebe y se cura; un golpe fuerte lo interrumpe.']]}
];
function besList(){return BES.filter(b=>b.tab===besTab)}
function besFix(){const L=besList();besSel=Math.max(0,Math.min(L.length-1,besSel));if(besSel<besTop)besTop=besSel;if(besSel>=besTop+BES_VIS)besTop=besSel-BES_VIS+1;besTop=Math.max(0,Math.min(Math.max(0,L.length-BES_VIS),besTop))}
function besTabSet(i){besTab=i;besSel=0;besTop=0}
const besRow=i=>({x:BES_LIST.x,y:BES_LIST.y+(i-besTop)*BES_RH,w:276,h:BES_RH-4});
function besClick(){
 for(let i=0;i<BES_TAB.length;i++)if(inR(BES_TAB[i])){besTabSet(i);return}
 if(inR(BES_BACK)){besOpen=false;return}
 const L=besList();for(let i=besTop;i<L.length&&i<besTop+BES_VIS;i++)if(inR(besRow(i))){besSel=i;return}
}
function besKey(e){
 if(e.code==='Escape'||e.code==='Backspace'||e.code==='KeyE'||e.code==='Enter'){e.preventDefault();besOpen=false;return}
 if(e.code==='ArrowUp'||e.code==='KeyW'){e.preventDefault();besSel--;besFix()}
 else if(e.code==='ArrowDown'||e.code==='KeyS'){e.preventDefault();besSel++;besFix()}
 else if(e.code==='ArrowLeft'||e.code==='KeyA')besTabSet(0);
 else if(e.code==='ArrowRight'||e.code==='KeyD')besTabSet(1);
}
function besOrb(cx,cy,r,col,t){ // retrato genérico: esfera con brillo, aro y borde
 ctx.save();
 let g=ctx.createRadialGradient(cx,cy,r*0.9,cx,cy,r*2.2);g.addColorStop(0,shade(col,0,.35));g.addColorStop(1,shade(col,0,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r*2.2,0,7);ctx.fill();
 g=ctx.createRadialGradient(cx-r*0.35,cy-r*0.4,r*0.1,cx,cy,r);g.addColorStop(0,shade(col,0.45,1));g.addColorStop(1,shade(col,-0.35,1));
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=3;ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,.25)';ctx.lineWidth=1.5;ctx.setLineDash([6,8]);ctx.lineDashOffset=-t*14;ctx.beginPath();ctx.arc(cx,cy,r+10,0,7);ctx.stroke();
 ctx.restore()}
function besStat(x,y,w,label,val,frac,col){
 ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='bold 12px system-ui';ctx.fillStyle='#7fd6e4';ctx.fillText(label,x,y);
 ctx.fillStyle='#fff';ctx.textAlign='right';ctx.fillText(val,x+w,y);
 ctx.fillStyle='rgba(120,230,255,.15)';ctx.fillRect(x,y+9,w,5);ctx.fillStyle=col;ctx.fillRect(x,y+9,Math.max(3,w*Math.min(1,frac)),5)}
function drawBes(){
 besFix();const t=performance.now()/1000,L=besList(),it=L[besSel],T=ENEMIES[it.k],col=T.color;
 ctx.save();ctx.fillStyle='rgb(2,10,16)';ctx.fillRect(0,0,W,H);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 28px system-ui';try{ctx.letterSpacing='5px'}catch(e){}
 ctx.shadowColor='rgba(80,230,255,.8)';ctx.shadowBlur=14;ctx.fillText('BESTIARIO',W/2+2,38);ctx.shadowBlur=0;try{ctx.letterSpacing='0px'}catch(e){}
 const lg=ctx.createLinearGradient(W/2-220,0,W/2+220,0);lg.addColorStop(0,'rgba(120,235,255,0)');lg.addColorStop(0.5,'rgba(120,235,255,.8)');lg.addColorStop(1,'rgba(120,235,255,0)');ctx.fillStyle=lg;ctx.fillRect(W/2-220,60,440,1.5);
 // pestañas
 ['ENEMIGOS','JEFES'].forEach((n,i)=>{const b=BES_TAB[i],on=i===besTab,hv=inR(b);
  ctx.fillStyle=on?'rgba(40,215,235,.28)':hv?'rgba(40,215,235,.14)':'rgba(40,215,235,.06)';ctx.fillRect(b.x,b.y,b.w,b.h);
  ctx.strokeStyle=on?'#52e8f6':'rgba(82,232,246,.35)';ctx.lineWidth=on?2:1;ctx.strokeRect(b.x,b.y,b.w,b.h);
  ctx.fillStyle=on?'#fff':'#7fd6e4';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillText(n+' ('+BES.filter(q=>q.tab===i).length+')',b.x+b.w/2,b.y+b.h/2+1)});
 // lista
 for(let i=besTop;i<L.length&&i<besTop+BES_VIS;i++){
  const b=besRow(i),q=L[i],c=ENEMIES[q.k].color,on=i===besSel,hv=inR(b);
  ctx.fillStyle=on?'rgba(40,215,235,.22)':hv?'rgba(40,215,235,.1)':'rgba(40,215,235,.04)';ctx.fillRect(b.x,b.y,b.w,b.h);
  if(on){ctx.strokeStyle='#52e8f6';ctx.lineWidth=1.5;ctx.strokeRect(b.x,b.y,b.w,b.h)}
  ctx.fillStyle=c;ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(b.x+20,b.y+b.h/2,Math.min(12,6+ENEMIES[q.k].r*0.2),0,7);ctx.fill();ctx.stroke();
  ctx.textAlign='left';ctx.fillStyle=on?'#fff':'#b4d4dc';ctx.font=(on?'bold ':'')+'15px system-ui';ctx.fillText(q.n,b.x+42,b.y+b.h/2+1)}
 if(L.length>BES_VIS){ctx.fillStyle='#5f8a94';ctx.font='11px system-ui';ctx.textAlign='left';ctx.fillText((besTop>0?'▲ ':'')+(besTop+BES_VIS<L.length?'▼ más':''),BES_LIST.x,BES_LIST.y+BES_VIS*BES_RH+6)}
 // ficha
 const D={x:330,y:76,w:600,h:450};
 ctx.fillStyle='rgba(40,215,235,.05)';ctx.fillRect(D.x,D.y,D.w,D.h);ctx.strokeStyle='rgba(82,232,246,.35)';ctx.lineWidth=1.2;ctx.strokeRect(D.x,D.y,D.w,D.h);
 const pr=Math.min(58,16+T.r*0.9);besOrb(D.x+95,D.y+95,pr,col,t);
 ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 26px system-ui';ctx.fillText(it.n,D.x+190,D.y+34);
 ctx.fillStyle=besTab?'#ffb454':'#6fd9e8';ctx.font='bold 12px system-ui';ctx.fillText(it.from.toUpperCase(),D.x+190,D.y+60);
 // estadísticas (normalizadas dentro de su grupo)
 const G=Object.values(BES).filter(q=>q.tab===it.tab).map(q=>ENEMIES[q.k]),mx=f=>Math.max(...G.map(f));
 const sx=D.x+190,sw=170,sy=D.y+88,hpTxt=besTab?T.hp+' (base)':String(T.hp);
 besStat(sx,sy,sw,'VIDA',hpTxt,T.hp/mx(g=>g.hp),'#3fe08a');
 besStat(sx,sy+34,sw,'VELOCIDAD',String(T.speed),T.speed/mx(g=>g.speed),'#52e8f6');
 besStat(sx+sw+30,sy,sw,'DAÑO',T.dmg?String(T.dmg):'—',T.dmg/mx(g=>g.dmg),'#ff6b6b');
 besStat(sx+sw+30,sy+34,sw,'TAMAÑO',String(T.r*2),T.r/mx(g=>g.r),'#b69cff');
 ctx.textAlign='left';ctx.fillStyle='#ffd54a';ctx.font='bold 12px system-ui';ctx.fillText('PUNTOS  '+T.score,D.x+190,D.y+158);
 if(besTab){ctx.fillStyle='#5f8a94';ctx.font='11px system-ui';ctx.fillText('Vida base: crece un 40% por cada jefe anterior.',D.x+300,D.y+158)}
 // descripción
 ctx.fillStyle='rgba(120,235,255,.5)';ctx.fillRect(D.x+20,D.y+178,D.w-40,1);
 ctx.fillStyle='#d6eef3';ctx.font='14px system-ui';ctx.textBaseline='alphabetic';
 let y=D.y+204;wrapLines(it.d,D.w-40).forEach(l=>{ctx.fillText(l,D.x+20,y);y+=19});
 // habilidades
 y+=14;ctx.fillStyle='#52e8f6';ctx.font='bold 12px system-ui';try{ctx.letterSpacing='2px'}catch(e){}ctx.fillText('HABILIDADES',D.x+20,y);try{ctx.letterSpacing='0px'}catch(e){}y+=20;
 for(const [an,ad] of it.a){
  ctx.fillStyle=besTab?'#ffb454':'#6fd9e8';ctx.font='bold 13px system-ui';ctx.fillText('◆ '+an,D.x+20,y);y+=17;
  ctx.fillStyle='#a9c9d1';ctx.font='13px system-ui';wrapLines(ad,D.w-60).forEach(l=>{ctx.fillText(l,D.x+38,y);y+=16});y+=6}
 ctx.textBaseline='middle';hudBtn(BES_BACK,'‹ VOLVER',inR(BES_BACK),16);
 ctx.fillStyle='#5f8a94';ctx.font='11px system-ui';ctx.textAlign='center';ctx.fillText('↑↓ elegir  ·  ←→ pestaña  ·  Esc / E: volver',W/2+260,H-14);
 ctx.restore()}
