
// En celular/tablet la vista se ensancha hasta la proporción de la pantalla (máx. 2.2:1) sin deformar; en PC queda 960x600.
const H=600,W=(()=>{try{if(!matchMedia('(pointer:coarse)').matches)return 960;const a=Math.max(screen.width,screen.height)/Math.min(screen.width,screen.height);return Math.max(960,Math.min(1320,Math.round(H*a/2)*2))}catch(e){return 960}})();
const TS=32,MW=128,MH=96,WW=MW*TS,WH=MH*TS,cv=document.getElementById('c');let ctx=cv.getContext('2d'); // ctx es 'let' para poder dibujar los edificios una sola vez en un canvas aparte
if(W>960){cv.width=W;cv.style.aspectRatio=W+'/'+H;for(const u of['vh','dvh'])cv.style.width='min(100%,'+(100*W/H)+u+')'}

// ---- Datos (Resources en Godot) ----
const CHARS={
 pulse:{name:'Emilia',color:'#4da3ff',hp:100,speed:230,w:{dmg:9,rate:2.04,speed:420,range:700,pellets:1,spread:0,r:8},
  ab:{count:4,genDelay:0.292,launchDelay:0.1,rechargeDelay:0.417,dmg:9,speed:420,range:700,r:8,as:1.22},
  comp:{name:'Compañero de hielo',dmg:2,speed:520,range:430,r:3.5,orbit:46,as:1.22},
  ult:{name:'CERO ABSOLUTO',max:100,perHit:4,scale:8,slowT:1.5,freeze:3.5,dur:7,thaw:0.8,spin:0.6,theme:{fill:'#4da3ff',hot:['#e6f6ff','#6fc3ff'],name:'#bfe9ff',textFull:'#06223a'}}},
 blast:{name:'Vendetta',color:'#e8213a',hp:150,speed:200,w:{dmg:15,rate:1.3,speed:0,range:114,pellets:1,spread:0,r:0},
  melee:{wave:{n:3,rech:4,dmg:25,speed:600,range:720,R:78,A:0.85,T:9},dmg:15,windup:0.36,strike:0.12,recovery:0.3,as:1.15,arc:Math.PI/2,len:136,fx:{max:5,perHit:0.5,grace:1,decay:1.2,spd:0.12},
  ult:{name:'HOJA DE LA RETRIBUCIÓN',max:100,perHit:5,arc:Math.PI*160/180,scale:[2,4,6],dmg:[55,85,140],back:1.0,inT:0.35,charge:1.2,auto:1.5,strike:0.2,rec:0.35,outT:0.3,theme:{fill:'#d11a2a',hot:['#ff2a3d','#ff9aa5'],name:'#ff6b7a',textFull:'#2a0008'}}}},
 itadori:{name:'Itadori',color:'#ff7eb6',hp:130,speed:240,w:{dmg:9,rate:3,speed:0,range:76,pellets:1,spread:0,r:0},
  fist:{dmg:9,rate:3.5,dur:0.14,rest:{f:20,l:15},reach:42,hr:13,hitEnd:0.6,pop:{delay:0.15,dmg:4}},
  ult:{name:'DESTELLO NEGRO',max:100,perHit:4,prep:0.9,slow:0.08,beat:[1.1,0.9,0.7],win:[0.16,0.12,0.08],perfect:[60,150,375],miss:[18,30,45],lunge:130,strike:0.16,rec:0.3,hr:34,reachMul:1.9,ring:150,zoneT:6,zoneAtk:1.6,zoneCharge:0.5,
   theme:{fill:'#8c1030',hot:['#ff2d4d','#ff9aaa'],name:'#ff6b86',textFull:'#1a0008'}}},
 jotaro:{name:'Jotaro',color:'#7a5cff',hp:140,speed:225,w:{dmg:4,rate:8,speed:0,range:100,pellets:1,spread:0,r:0},
  ora:{dmg:4,rate:8,dur:0.1,rest:{f:22,l:15},reach:[40,40,54,98],hmul:[1,1,1,2.2],kb:[0,0,0,70],hr:14,hitEnd:0.65,comboReset:0.6,finRest:0.18},
  pas:{name:'Reflejos de Star Platinum',cd:5.5,dmg:20,kb:170,stun:1.2},
  ult:{name:'THE WORLD',max:100,perHit:1.67,stop:4,dmg:2.75,rate:14,reach:62,mult:1.8,theme:{fill:'#7a5cff',hot:['#e3d6ff','#b79cff'],name:'#c9b6ff',textFull:'#14082e'}}},
 storm:{name:'Mago eléctrico',color:'#35d9f0',hp:110,speed:225,st:true,w:{dmg:8,rate:1.725,speed:0,range:380,pellets:2,spread:0,r:0},
  ray:{dmg:8,bonus:12.8,rate:1.450,range:380,cone:0.8,spread:0.14,grow:0.16,linger:0.14,stun:0.22,hand:15},
  ult:{name:'CLIMA TEMPESTUOSO',max:100,perHit:2.5,scale:8,dur:7,slow:0.2,throw:150,throwT:0.5,drift:40,tick:0.35,strikes:2,dmg:14,theme:{fill:'#2f8bff',hot:['#e0f2ff','#6fb8ff'],name:'#9fd4ff',textFull:'#031a33'}}},
 osario:{name:'Osario',color:'#7b8fb5',hp:120,speed:225,sk:true,w:{dmg:11,rate:1/1.1,speed:0,range:560,pellets:2,spread:0,r:0},
  beam:{dmg:11,period:1.1,charge:0.5,range:560,w:31.5,sr:15.75,grow:0.1,hold:0.22,vanish:0.3},
  ult:{name:'JUICIO ÓSEO',max:100,perHit:4,charge:3,lock:0.4,turn:5,R:60,w:120,range:1100,dmg:90,tickDmg:14,tick:0.25,grow:0.12,hold:0.9,vanish:0.45,back:170,
   theme:{fill:'#2f8bff',hot:['#e0f2ff','#6fb8ff'],name:'#9fd4ff',textFull:'#031a33'}}},
 orion:{name:'Orion',color:'#46e0b8',hp:125,speed:225,or:true,w:{dmg:4,rate:5,speed:0,range:270,pellets:1,spread:0,r:0},
  drain:{dmg:4,boss:6,rate:5,range:270,cone:0.55,heal:0.04,ult:0.11725/2}, // daño 4 / jefes 6 · heal: vida por punto de daño (4%) · la carga de ulti POR GOLPE queda igual que antes
  smoke:{dur:3,cd:11,speed:1.35},
  ult:{name:'AGUJERO NEGRO',max:100,dur:5,tick:0.25,dmg:8,pullR:400,pull:300,scale:2.6,heal:0,push:760,pushT:0.45,slow:0.55,
   theme:{fill:'#ff9a4d',hot:['#fff2e0','#ffb877'],name:'#ffd2a0',textFull:'#2a1200'}}},
 killua:{name:'Killua',color:'#a9b8ff',hp:115,speed:265,ki:true,w:{dmg:8,rate:3,speed:0,range:320,pellets:1,spread:0,r:0},
  yoyo:{dmg:8,range:320,out:1400,back:1700,r:12,hr:11,cd:0.04},
  ult:{name:'VELOCIDAD RELÁMPAGO',max:100,perHit:2.5,slow:0.12,dur:3.2,speed:1410,area:0.76,segs:30,segMin:160,segMax:370,hitR:42,gap:95,maxMarks:60,dmg:14,push:70,total:2.0,
   theme:{fill:'#5a7bff',hot:['#e8f0ff','#9fb6ff'],name:'#b9c8ff',textFull:'#0a1330'}}},
 cab:{name:'Caballerito',color:'#9a8fd6',hp:120,speed:228,cb:true,w:{dmg:7,rate:4.5,speed:0,range:84,pellets:1,spread:0,r:0},
  nail:{dmg:7,windup:0.03,strike:0.09,recovery:0.1,arc:Math.PI*0.5,len:64,soul:11,ult:4,push:16},
  heal:{cost:100,frac:0.25,dur:1.5,vuln:1.5},
  shade:{cost:55,dmg:32,speed:620,range:640,r:22,cd:0.35,push:45,ult:2},
  ult:{name:'ALMA SÚBITA',max:100,perHit:4,charge:0.6,dur:0.55,radius:340,dmg:45,push:260,
   theme:{fill:'#6a5acd',hot:['#efe9ff','#a99be8'],name:'#cfc4f5',textFull:'#100a24'}}},
 maz:{name:'MEGAKNIGHT',color:'#c98a3a',hp:160,speed:205,maz:true,w:{dmg:12,rate:1.25,speed:0,range:90,pellets:1,spread:0,r:0},
  mace:{dmg:12,rate:1.25,reach:62,side:26,R:80,push:46,ult:8,wu:0.24,sl:0.08,hold:0.07,rec:0.2},
  fury:{name:'Furia',dur:5,cd:10,rate:1.3},
  ult:{name:'SALTO TITÁN',max:100,up:0.4,air:0.6,down:0.26,R:190,dmg:110,push:240,stun:0.9,rec:0.45,
   theme:{fill:'#d9892b',hot:['#fff0d0','#ffc266'],name:'#ffd9a0',textFull:'#2a1500'}}},
 ramattra:{name:'Ramattra',color:'#a855f7',hp:130,speed:215,ra:true,w:{dmg:0.7,rate:26,speed:0,range:430,pellets:1,spread:0,r:0},
  staff:{dmg:0.9,rate:26,speed:760,range:430,r:4.6,spread:0.07,perHit:0.3,len:36},
  titan:{name:'FORMA TITÁN',dur:9,cd:16,scale:1.6,dmg:14,rate:3.6,reach:62,kb:70,eco:{dmg:9,dist:250,speed:560,r:17,delay:0.07}},
  ult:{name:'PLAGA CORRUPTA',max:100,R:290,dur:9,tick:0.35,dmg:2,slow:0.25,zap:0.9,zapDmg:8,zapStun:0.3,pull:60,
   theme:{fill:'#a855f7',hot:['#f3e0ff','#c58bff'],name:'#dcb8ff',textFull:'#1c0833'}}},
 ram:{name:'Ram',color:'#58dc9a',hp:120,speed:245,wr:true,w:{dmg:0,rate:0,speed:0,range:0,pellets:0,spread:0,r:0},
  wind:{smallDmg:10,bigDmg:22,smallSpeed:710,bigSpeed:590,smallR:13,bigR:23,range:520,interval:0.22,reset:0.55,dash:165,dashT:0.16,dashCd:4.2,shieldHp:70,shieldDur:3,shieldCd:12},
  ult:{name:'VISIÓN ABSOLUTA · JUICIO DEL VIENTO',max:100,perHit:2.8,dur:4,
   theme:{fill:'#38cf88',hot:['#edfff5','#70f5b0'],name:'#aaffd0',textFull:'#06271a'}}},
  steve:{name:'Steve',color:'#1fcfb4',hp:150,speed:225,sv:true,w:{dmg:14,rate:1.5,speed:0,range:120,pellets:1,spread:0,r:0},
  sword:{windup:0.24,strike:0.90,recovery:0.20,arc:Math.PI/2,len:80,size:0.67,ult:4},
  bow:{range:680,r:5},
  // EVOLUCIÓN DE ARMAS (tecla 3, js/66): cada baja da EXP. cost = EXP para pasar al nivel siguiente
  evo:{cost:[10,25,45],bossXp:10,
   sword:[{n:'Madera',full:'ESPADA DE MADERA',dmg:9},{n:'Piedra',full:'ESPADA DE PIEDRA',dmg:11},{n:'Hierro',full:'ESPADA DE HIERRO',dmg:13},{n:'Diamante',full:'ESPADA DE DIAMANTE',dmg:15}],
   bow:[{n:'Arco',full:'ARCO',dmg:8,rate:1.3,speed:600,shots:1,spread:0,pierce:0,ult:2.5},
        {n:'Arco rápido',full:'ARCO RÁPIDO',dmg:9,rate:1.9,speed:720,shots:1,spread:0,pierce:0,ult:2},
        {n:'Ballesta',full:'BALLESTA MULTIDISPARO',dmg:14,rate:1.2,speed:760,shots:3,spread:0.1745,pierce:0,ult:2}, // 0.1745 rad = 10°, como en Minecraft
        {n:'Ball. perf.',full:'BALLESTA PERFORANTE',dmg:15,rate:1.2,speed:820,shots:3,spread:0.1745,pierce:4,ult:1.5}]}, // pierce = enemigos extra que atraviesa cada flecha
  pot:{name:'Poción',cd:14,dur:7,dmg:1.4,spd:1.3,heal:0.35},
  ult:{name:'WARDEN',max:100,hp:220,r:30,speed:235,dmg:18,push:42,follow:120,tp:650,taunt:220,hurt:0.8,
    theme:{fill:'#1fcfb4',hot:['#d9fffa','#7ef0e0'],name:'#a8f5ec',textFull:'#03201c'}}},
 choso:{name:'Choso',color:'#c4122e',hp:115,speed:228,ch:true,w:{dmg:8,rate:2.5,speed:560,range:700,pellets:1,spread:0,r:9},
  conv:{name:'Convergencia',dmg:8,rate:2.5,speed:560,range:700,r:9,hits:10,gain:0.6}, // gain: sangre que da cada impacto básico (antes 1 = 10 impactos llenaban la barra; ahora 0.6 = unos 17)
  bp:{name:'Sangre Perforante',min:2,use:4,tMax:1.2,dmgMin:30,dmgMax:40,slow:0.4,speed:3600,range:1350,w:11,recover:0.35}, // [2] mantener = cargar (gasta sangre: use unidades en tMax s; min para empezar) · soltar = rayo recto que atraviesa a todos · slow: velocidad de Choso al cargar (x0.4) · speed: velocidad de la punta del rayo (px/s) · w: radio del rayo
  ult:{name:'ESTALLIDO ESCARLATA',max:100,perHit:4,flyT:0.55,dist:210,burstT:2.4,rate:30,dmg:11,speed:900,range:430,sr:7,
   theme:{fill:'#c4122e',hot:['#ffd6dc','#ff4d67'],name:'#ff8a9b',textFull:'#2a0008'}}},
 maki:{name:'Maki',color:'#d95478',hp:105,speed:250,mk:true,w:{dmg:12,rate:2.1,speed:0,range:150,pellets:1,spread:0,r:0},
   melee:{dmg:12,windup:0.13,strike:0.13,recovery:0.22,as:1.08,arc:1.12,len:126,
   fx:{max:1,perHit:0,grace:0,decay:0,spd:0},wave:{n:0,rech:0,dmg:0,speed:0,range:0,R:0,A:0,T:0},
   ult:{name:'DESTRUIRLO TODO',max:100,perHit:0.33,theme:{fill:'#d95478',hot:['#ffe1e8','#ff7d9a'],name:'#ffb1c1',textFull:'#34111b'}}},
   mk:{name:'Embestida',cd:5.5,dur:0.2,distance:185,speed:925,dmg:18}},
 reaper:{name:'Reaper',color:'#6e7391',hp:130,speed:225,rp:true,
  w:{dmg:3.5,rate:2,speed:900,range:230,pellets:7,spread:0.47,r:3.2}, // rate: disparos por segundo entre las dos escopetas (se alternan: cada una dispara 1 vez por segundo); range corto a propósito
  gun:{ult:0.5}, // carga de ulti por cada perdigón que impacta
  wraith:{dur:3,cd:9,spd:1.55}, // [1] Forma Espectral: intangible (sin daño, atraviesa muros y balas) pero sin disparar; spd = multiplicador de velocidad
  step:{range:620,cd:6,delay:0.4}, // [2] Paso de Sombra: mantén para marcar con el mouse, suelta para teletransportarte (range en unidades, delay en s)
  ult:{name:'FLOR DE LA MUERTE',max:100,dur:4,R:220,tick:0.1,dmg:4.7,spin:9,slow:0.6, // dur: segundos girando · R: radio del área · tick/dmg: cada 0.1 s hace 10 a todos los enemigos dentro (100 de daño por segundo) · spin: rad/s · slow: velocidad de movimiento mientras gira
   theme:{fill:'#b3243d',hot:['#ffd9d9','#ff5a5a'],name:'#ff8a8a',textFull:'#1a0508'}}},
 barbablanca:{name:'Barbablanca',color:'#8fc4e8',hp:175,speed:205,bb:true,w:{dmg:0,rate:0,speed:0,range:0,pellets:0,spread:0,r:0},
  hal:{reset:0.75, // reset: segundos sin atacar tras los que el combo vuelve al primer tajo
   slash:{dmg:12,windup:0.1,strike:0.12,recovery:0.12,arc:2.05,len:150,push:20,ult:3}, // tajo ancho (salen 2 seguidos; el 2.º va en sentido contrario)
   stab:{dmg:24,windup:0.17,strike:0.12,recovery:0.34,len:220,w:30,push:70,ult:5,lunge:240}}, // estocada hacia el frente: atraviesa a todos los enemigos en línea
  ult:{name:'MAREJADA GEMELA',max:100,cast:1,surge:1.75,rec:0.35,dmg:130,thick:380,knock:170,stun:0.7,slow:0.35, // cast: el mar se levanta · surge: las olas cruzan la pantalla · dmg: por ola (el centro recibe las dos) · thick: grosor de cada ola · slow: velocidad al cargar
   theme:{fill:'#2a9fd8',hot:['#e9f9ff','#6fd0ff'],name:'#a9e4ff',textFull:'#04202e'}}},
 undyne:{name:'Undyne',color:'#227359',hp:125,speed:235,un:true,w:{dmg:11,rate:1.7,speed:980,range:620,pellets:1,spread:0,r:9},
  spear:{dmgMin:10,dmgMax:12,rate:1.7,speed:980,range:620,r:9,pierce:2,perHit:3.2, // Lanza acuática · dmg 10–12 · rate: lanzas por segundo · range: alcance medio-largo (px) · pierce: enemigos EXTRA que atraviesa tras el primero (golpea hasta 1+pierce) · perHit: carga de ulti por impacto
   ramp:{add:0.14,max:5,grace:2.2}}, // si aciertas varias veces seguidas al MISMO enemigo, la siguiente lanza vuela +14% más rápido por acierto (máx. 5 aciertos = +70%) · grace: segundos sin acertar tras los que se pierde la racha
  rain:{cd:7,min:3,max:5,R:52,warn:0.95,gap:0.07,fall:0.22,dmg:16,range:720,spread:70,link:80,exR:72,exDmg:12}, // [1] Lluvia de Lanzas · cd: s · min/max: nº de zonas · R: radio de cada zona · warn: s de aviso antes del primer impacto · gap: s entre impactos · fall: s que tarda en caer · dmg: por lanza · range: alcance al buscar enemigos · spread: dispersión de la zona alrededor del enemigo · link: si dos zonas están a menos de esto, CONVERGEN y hacen una pequeña explosión de agua (exR radio, exDmg daño)
  det:{per:50,max:3,rainMore:3,cageFast:0.5}, // Pasiva DETERMINACIÓN · per: daño recibido por carga · max: cargas para activar el efecto · rainMore: lanzas extra en la Lluvia · cageFast: la Jaula se cierra en esta fracción del tiempo (0.5 = el doble de rápido)
  cage:{cd:10,n:13,open:1.4,R0:200,R1:62,appear:0.5,close:2.6,hold:0.9,fade:0.3,dmg:14,push:70,tick:0.5,hitW:12,range:900}, // [2] Jaula de Tridentes · n: tridentes · open: hueco del círculo (rad) · R0/R1: radio inicial/final · appear: s que tardan en aparecer (sin daño) · close: s que tardan en cerrarse · hold/fade: s que se quedan y se desvanecen · dmg/push: daño y empujón al cruzarlas · tick: s entre golpes al mismo enemigo
  ult:{name:'DETERMINACIÓN ABSOLUTA · JUICIO DE LAS LANZAS',max:100,inv:3,cast:0.8,R:340,slowCast:0,dur:4,slow:0.8,every:0.12,dmg:16,speed:680,turn:4.5,hitR:14,lagMin:0.4,lagMax:0.7,appear:0.28,life:1.5, // inv: segundos de INVULNERABILIDAD al activar la ulti · cast: preparación (marca) · R: radio del círculo · dur: duración del Juicio · slow: velocidad de Undyne en el Juicio · every: s entre lanzas · dmg: por lanza · speed/turn: velocidad y giro máx. (rad/s) de las lanzas · lagMin/lagMax: antigüedad (s) de lo que saben del enemigo: apuntan a donde estaría si hubiera seguido igual desde entonces, así que cambiar de dirección las esquiva · appear: s que flotan antes de salir · life: s de vuelo máx.
   theme:{fill:'#2ea36f',hot:['#d8ffe9','#6dffb0'],name:'#9dffc9',textFull:'#04221a'}}},
 sukuna:{name:'Sukuna',color:'#c0283c',hp:130,speed:255,su:true,w:{dmg:11,rate:0,speed:0,range:0,pellets:0,spread:0,r:0},
  cut:{dmg:11,rate:3.4,range:620,len:170,w:16,warn:0.09,fade:0.22,push:0,ult:0.3}, // Desmantelar · dmg: por corte · rate: cortes por segundo (mantén el clic) · range: alcance máx. desde Sukuna (px) · len/w: largo y grosor del corte · warn: s de aviso antes de cortar · fade: s que se queda el destello · push: empujón · ult: carga de ulti por enemigo cortado
  passive:{name:'Santuario de la masacre',every:5,max:3,dmgMul:1.3,heal:0.15}, // every: impactos por marca · max: marcas · dmgMul: daño de la siguiente habilidad ofensiva ([1] o ulti) con las marcas llenas (se gastan) · heal: fracción de vida máx. al matar a un enemigo marcado (marcado = golpeado por una habilidad potenciada)
  big:{name:'Corte Mayor',cd:6,dmg:70,len:420,w:46,range:620,warn:0.4,fade:0.45,push:0,ult:0}, // [1] Corte Mayor · cd: enfriamiento (s) · dmg/len/w: daño, largo y grosor · warn: s de aviso (más lento que el básico) · ult: carga de ulti por enemigo
  ult:{name:'FUGA',max:100,cast:2.4,worldSlow:1,lock:0.35,turn:6,slow:0.3,len:1120,w:160,headLen:300,headW:460,speed:1050,maxDist:2600,dmg:450,push:260,rec:0.5, // worldSlow: velocidad del tiempo del mundo mientras se carga la flecha (1 = normal, 0.25 = cámara lenta) · cast: s que tarda en formarse (la ulti ya no usa video) · lock: s finales con la dirección ya fija · slow: velocidad al cargar · len/w: largo y grosor de la flecha · headLen/headW: punta · speed: px/s · maxDist: recorrido máx. · dmg: daño único a cada enemigo que arrasa · push: empuje
   theme:{fill:'#ff6a1f',hot:['#fff1c2','#ff9a3a'],name:'#ffb070',textFull:'#2a0e00'}}},
 sanji:{name:'Sanji',color:'#f2c14e',hp:130,speed:265,sj:true,w:{dmg:0,rate:0,speed:0,range:0,pellets:0,spread:0,r:0},
  kick:{reset:0.8, // reset: s sin atacar tras los que el combo vuelve al primer golpe
   lift:{dur:0.55,h:34,maxR:20}, // patada ascendente: s en el aire, altura (px) y tamaño máx. del enemigo que se levanta (jefes no)
   sw:[{dmg:9,windup:0.05,strike:0.09,recovery:0.07,arc:1.9,len:52,push:10,ult:1,side:1}, // [0] patada horizontal: poco daño y recuperación mínima
       {dmg:14,windup:0.09,strike:0.11,recovery:0.14,arc:1.5,len:58,push:14,ult:1.5,side:-1,lift:true}, // [1] patada ascendente
       {dmg:21,windup:0.11,strike:0.22,recovery:0.26,arc:6.2832,len:74,push:75,ult:2,side:1}]}, // [2] giro de 360°
  diable:{name:'DIABLE JAMBE',dur:6,cd:12,reach:32, // [1] dur: s activa · cd: s de enfriamiento (cuenta desde que se activa) · reach: alcance extra del 3er golpe
   burn:{dur:2,every:0.5,dmg:4},pop:{R:135,dmg:18,push:45}}, // burn: quemadura de los golpes básicos · pop: explosión del 3er golpe
  ult:{name:'IFRIT JAMBE',max:100,charge:1.2,slow:0.25, // charge: s concentrando · slow: velocidad del mundo mientras concentra
   dash:{range:520,speed:2600,dmg:30},flurry:{n:12,every:0.085,R:105,dmg:13,push:6},final:{windup:0.32,R:230,dmg:220,push:220},rec:0.45,boomT:0.7,
   theme:{fill:'#1f7dff',hot:['#e0f6ff','#5cc8ff'],name:'#8fdcff',textFull:'#02122e'}}}
};
 CHARS.prisma={name:'Ciclope',color:'#2f7dff',hp:120,speed:230,pz:true,w:{dmg:0,rate:0,speed:0,range:0,pellets:1,spread:0,r:0},
  beam:{tMax:0.9,dmgMin:16,dmgMax:40,w:17,speed:3200,range:1100,recover:0.3},
  ult:{name:'CALIFORNIA',max:100,perHit:8,arc:105*Math.PI/180,range:850,dur:3,ticks:18,total:270,theme:{fill:'#2f7dff',hot:['#eaf7ff','#7fc4ff'],name:'#9fd4ff',textFull:'#02122e'}}};
 CHARS.tahur={name:'Gambito',color:'#1fb574',hp:110,speed:240,th:true,w:{dmg:0,rate:0,speed:0,range:0,pellets:1,spread:0,r:0},
  card:{every:0.18,reload:1.1,speed:850,range:900,r:9,dmg:14,boom:12,R:60},
  ult:{name:'ESCALERA REAL',max:180,perHit:8,n:24,deal:1.8,hold:0.4,ring:75,every:0.045,theme:{fill:'#1fb574',hot:['#e9fff4','#7dffc0'],name:'#a8f5d0',textFull:'#032016'}}};
 const KEYS=['pulse','blast','itadori','jotaro','storm','osario','killua','cab','orion','maz','ramattra','ram','steve','maki','choso','reaper','barbablanca','undyne','sukuna','sanji','prisma','tahur'];
// ---- Maki: DESPERTAR. Tras la animación de su ulti recibe un buff permanente (hasta que acabe la partida) y cambia de arma ----
const MAKI_AW={hp:1.6,dmg:1.5,red:0.8,spd:1.25,regen:0.01}; // vida máx. x1.6 (y se cura por completo), daño x1.5, daño recibido -20%, movimiento +25%, regenera 1% de la vida máx. por segundo
const MAKI_AW_MELEE=Object.assign({},CHARS.maki.melee,{dmg:16,as:1.45,arc:1.7,len:162}); // arma nueva: tajo 12→16 (x1.5 con el buff = x2 en total), +34% de velocidad de ataque, arco más ancho y más alcance
const MAKI_AW_DASH=Object.assign({},CHARS.maki.mk,{cd:3.2,dur:0.23,distance:250,speed:1100,dmg:36}); // Embestida: recarga 5.5→3.2 s, más larga y más fuerte
const mkAw=()=>!!(player&&player.mk&&player.mk.aw);
const meleeC=()=>mkAw()?MAKI_AW_MELEE:CHARS[charId].melee,mkDashC=()=>mkAw()?MAKI_AW_DASH:CHARS.maki.mk;
const ENEMIES={
 grunt:{color:'#7d8aa3',r:18,hp:40,speed:115,dmg:8,score:10,ranged:false},
 runner:{color:'#e6d84d',r:14,hp:20,speed:200,dmg:5,score:15,ranged:false},
 tank:{color:'#4fae7a',r:30,hp:140,speed:68,dmg:16,score:40,ranged:false},
 shooter:{color:'#d96ad9',r:16,hp:30,speed:95,dmg:7,score:25,ranged:true},
 // enemigos de la zona de pruebas
 aggro:{color:'#ff5a4d',r:18,hp:60,speed:150,dmg:8,score:0,ranged:false},
 dodger:{color:'#4dd9ff',r:16,hp:60,speed:170,dmg:0,score:0,ranged:false,dodge:true},
 immortal:{color:'#ffd54a',r:26,hp:1000,speed:0,dmg:0,score:0,ranged:false,still:true,immortal:true},
 static:{color:'#9aa3b2',r:20,hp:100,speed:0,dmg:0,score:0,ranged:false,still:true},
 // boxeador (puñetazos) y jefe
 brawler:{color:'#ff8a3d',r:20,hp:75,speed:120,dmg:11,score:30,ranged:false,boxer:true},
 boomer:{color:'#7c3aed',r:17,hp:45,speed:100,dmg:12,score:35,ranged:false,thrower:true}, // lanzador de bumeranes (desde la oleada 5)
 cleric:{color:'#efe6d2',r:18,hp:50,speed:100,dmg:9,score:45,ranged:false,healer:true}, // clérigo (desde la oleada 7): bastón + poción de área que cura enemigos débiles y daña al jugador
 exploder:{color:'#ff593f',r:19,hp:18,speed:210,dmg:32,score:40,ranged:false,exploder:true},
 mitosis:{color:'#9b4dd6',r:25,hp:70,speed:80,dmg:10,score:35,ranged:false,mitosis:true}, // Mitosis (desde la oleada 3): algo lenta; al morir se divide en 2 esferas pequeñas con poca vida
 mitosisMini:{color:'#b784ee',r:13,hp:20,speed:108,dmg:5,score:8,ranged:false,mitosis:true,mini:true}, // división de Mitosis (no sale en las oleadas)
 phantom:{color:'#a9c4ff',r:16,hp:55,speed:120,dmg:10,score:35,ranged:false,phantom:true}, // Fantasma (desde la oleada 8): se desvanece, es intangible y reaparece a tu espalda
 echo:{color:'#d9ccff',r:17,hp:34,speed:104,dmg:11,score:45,ranged:false,echo:true}, // Eco (desde la oleada 11): graba tus ataques y te los devuelve por el lado contrario
 leech:{color:'#a8e63c',r:12,hp:24,speed:178,dmg:6,score:40,ranged:false,leech:true}, // Parásito de ulti (desde la oleada 10): se pega y drena tu carga de ulti
 mimic:{color:'#d8364d',r:18,hp:95,speed:150,dmg:13,score:70,ranged:false,mimic:true}, // Mímico / Botiquín trampa (desde la oleada 9): botiquín falso que muerde
 mortar:{color:'#c99a4a',r:18,hp:45,speed:78,dmg:20,score:40,ranged:false,mortar:true}, // Mortero (desde la oleada 6): lanza obuses que caen donde estás, con círculo de aviso
 boss:{color:'#c2185b',r:44,hp:700,speed:150,dmg:18,score:500,ranged:false,boss:true},
 pugil:{color:'#d94a2b',r:36,hp:650,speed:125,dmg:14,score:500,ranged:false,boss:true,pugil:true}, // jefe alternativo: el Púgil (sale al azar en lugar del Coloso)
 meteo:{color:'#5b86c9',r:40,hp:700,speed:70,dmg:10,score:500,ranged:false,boss:true,meteo:true}, // jefe alternativo: el Meteorólogo
 devo:{color:'#0a0a14',r:46,hp:600,speed:70,dmg:14,score:600,ranged:false,boss:true,devo:true}, // jefe alternativo: el Devorador
 spider:{color:'#2a1a3a',r:40,hp:1530,speed:105,dmg:14,score:600,ranged:false,boss:true,spider:true}, // jefe alternativo: La Tejedora
 road:{color:'#8b8f77',r:46,hp:1200,speed:100,dmg:14,score:800,ranged:false,boss:true,road:true}, // jefe alternativo: Roadhog (gancho · escopeta con mucha dispersión que también absorbe + bola gorda · botella que cura); números de sus ataques en js/13 (RH)
 matri:{color:'#7a2e5a',r:48,hp:1100,speed:38,dmg:12,score:700,ranged:false,boss:true,matri:true}, // jefe alternativo: La Matriarca (invulnerable mientras tenga crías vivas)
 brood:{color:'#e07ab8',r:11,hp:24,speed:150,dmg:6,score:3,ranged:false,brood:true}, // cría de La Matriarca (usa los roles de Pac-Man; no sale en las oleadas)
 mspider:{color:'#7a5a9a',r:11,hp:16,speed:175,dmg:5,score:3,ranged:false} // cría de La Tejedora (no sale en las oleadas)
};
const EXPL_RADIUS=132,EXPL_TRIGGER=155,EXPL_FUSE=0.82;
const BOSS_DMG={storm:0.65,pulse:1.25}; // multiplicador oculto de daño contra jefes por personaje: Mago eléctrico -35%, Emilia +25%
const TJ={webR:74,webDur:11,webSlow:0.4,webMax:12,poolR:78,poolDur:6.5,poolDmg:7,poolTick:0.5,spitT:0.75,diveR:120,diveDmg:24,minMax:10,tele:{web:0.7,min:0.6,spit:0.75}}, // La Tejedora: telaraña (radio, vida en s, velocidad que te deja = 40 %, máx.), charco de veneno (radio, vida, daño y cada cuántos s), vuelo del escupitajo, salto (radio y daño extra), crías vivas máx., avisos de cada ataque
 SPW={webs:[],pools:[],globs:[],slow:1};
const WMODS=[{id:'short',name:'VISTA CORTA'},{id:'invert',name:'CONTROLES INVERTIDOS'},{id:'horda',name:'HORDA'},{id:'gigantes',name:'GIGANTES'},{id:'frenesi',name:'FRENESÍ'},{id:'boom',name:'EXPLOSIVOS AL MORIR'}],
WM={hordaN:2,hordaHp:0.5,hordaDmg:0.5,gigN:0.5,gigR:1.6,gigHp:1.6,frenV:1.3,frenHp:0.8,boomR:64,boomT:0.4}, // ajustes: Horda (x enemigos, x vida, x daño) · Gigantes (x enemigos, x tamaño, x vida) · Frenesí (x velocidad, x vida) · Explosión al morir (radio px, aviso s; el daño es el del enemigo)
MOD_P=0.2,MOD_SHORT={base:480,cut:0.75}; // modificadores de oleada (solo supervivencia normal): probabilidad por oleada · vista corta: alcance normal de visión (px) y fracción que se recorta (75 %)
let wMod=null,visK=0,wModT=0; // modificador activo de la oleada y cuánto ha oscurecido ya (0-1, entra y sale suave)
function drawModTag(){if(!wMod||wModT>0||wst!=='fight'||mode!=='survival'||wMod==='short'||wMod==='invert')return;
 ctx.save();ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font='bold 13px system-ui';ctx.fillStyle='rgba(255,213,74,.85)';ctx.fillText('⚠ '+WMODS.find(m=>m.id===wMod).name,W/2,H-16);ctx.restore()}
function drawShortSight(){drawModTag(); // vista corta: cuenta atrás de 3 s y luego oscuridad total salvo un círculo pequeño alrededor del jugador (sobre el mundo, bajo el HUD)
 if(visK>=0.01){
  const sx=player.x-cam.x,sy=player.y-cam.y,VR=MOD_SHORT.base*(1-MOD_SHORT.cut),R=900+(VR-900)*visK,A=Math.min(1,visK*1.5),g=ctx.createRadialGradient(sx,sy,R*0.6,sx,sy,R);
  g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(0.5,'rgba(0,0,0,'+(A*0.3)+')');g.addColorStop(1,'rgba(0,0,0,'+A+')');
  ctx.save();ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore();
 }
 if(wMod&&wModT>0){ // cuenta atrás
  const n=Math.ceil(wModT),f=n-wModT,nm='⚠ '+WMODS.find(m=>m.id===wMod).name;
  ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  ctx.font='bold 26px system-ui';ctx.lineWidth=5;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.fillStyle='#ffd54a';ctx.strokeText(nm,W/2,H/2-92);ctx.fillText(nm,W/2,H/2-92);
  ctx.translate(W/2,H/2-20);ctx.scale(1.25-0.25*f,1.25-0.25*f);ctx.globalAlpha=1-0.45*f*f;
  ctx.font='bold 110px system-ui';ctx.lineWidth=8;ctx.strokeText(n,0,0);ctx.fillStyle='#fff';ctx.fillText(n,0,0);
  ctx.restore();
 }
 if(wMod==='invert'&&wModT<=0){ctx.save();ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font='bold 13px system-ui';ctx.fillStyle='rgba(255,213,74,.85)';ctx.fillText('⚠ CONTROLES INVERTIDOS',W/2,H-14);ctx.restore()}
}
const AGGRO=750,MAX_ENEMIES=45,WAVE_T=25,BOSS_EVERY=3; // oleada cada 25 s; jefe cada 3 oleadas


class Health{
 constructor(max){this.max=max;this.hp=max;this.invulnerable=false}
 get alive(){return this.hp>0}
 damage(n){if(!this.alive||this.invulnerable)return 0;const d=Math.min(n,this.hp);if(!this.immortal)this.hp-=d;if(d>0)this.hitAt=performance.now();if(this.onDamage)this.onDamage(d);return d}
 heal(n){if(this.alive)this.hp=Math.min(this.max,this.hp+n)}
}

// ---- Estado ----
let besOpen=false,besTab=0,besSel=0,besTop=0; // Bestiario (js/14)
function openBes(){if(typeof drawBes==='function'){besOpen=true;besSel=0;besTop=0}}
const CD_NUM=3,CD_GO=0.6,CD_TOTAL=CD_NUM+CD_GO;let cdT=0,cdLast=-1; // cuenta regresiva de inicio (js/16): 3 s congelado + 0,6 s de ¡YA!
const ACC=11,DEC=8; // suavizado del movimiento: aceleración al empezar / frenado al soltar (mayor = más brusco)
const keys={},mouse={x:W/2,y:H/2,down:false},cam={x:0,y:0};
// ---- Supervivencia +: cada 2 oleadas se ofrece 1 mejora aleatoria entre 3 cartas (la rareza define cuánto aparece) ----
// Cartas de golpe (valores de ajuste): Combo letal, Fragmentación, Ejecución, Impacto expansivo, Cazador de élites y Sobrecarga
const UPC_HITS=5,UPC_STEP=0.03,UPC_MAX=5; // Combo letal: +3% cada 5 golpes al mismo enemigo, hasta +15% (5 escalones)
const UPF_KILLS=5,UPF_DMG=0.4,UP_PROJ=['pulse','ramattra','ram','steve']; // Fragmentación: cada 5 bajas, el próximo proyectil se parte en 3 (40% del daño); solo la ofrecen los personajes con proyectiles
const UP_REACH=['blast','itadori','jotaro','cab','maz','steve','maki','barbablanca','sukuna','sanji']; // Alcance sobrenatural: solo los que usan upMeleeReach
const UPE_MUL=1.2; // Ejecución: +20% a enemigos normales con <35% de vida
const UPS_EVERY=8,UPS_R=95,UPS_DMG=0.5; // Impacto expansivo: cada 8.º golpe, onda de 95 px con el 50% del daño
const UPH_MUL=1.12,UPH_NRM=0.95; // Cazador de élites: +12% a especiales y jefes, -5% a normales
const OVC_CD=10,OVC_MUL=2.5; // Sobrecarga: cada 10 s el siguiente ataque hace x2.5 (+150%)
const UPT_PCT=1,UPT_MIN=10; // Reliquia «Anillo de espinas» (tienda): el enemigo que te toca recibe el 100% de tu daño base, mínimo 10 (sin cartas ni buffs)
function upBaseDmg(){ // daño base = el golpe del ataque principal del personaje (algunos guardan su daño fuera de w.dmg)
 const c=CHARS[charId];if(!c)return 0;
 if(c.wind)return c.wind.smallDmg; // Ram
 if(c.hal)return c.hal.slash.dmg; // Barbablanca
 if(charId==='ramattra')return c.titan.dmg; // el bastón hace 0.7 por proyectil (cadencia altísima): se usa el golpe de la Forma Titán
 return c.w?c.w.dmg:0;
}
function upThorns(src){ // llamada desde hurtPlayer cuando un enemigo cuerpo a cuerpo te hace daño
 if(!relicOn('thorns')||!src||!src.health||!src.health.alive||src.exploded)return;
 const v=Math.max(UPT_MIN,upBaseDmg()*UPT_PCT);
 UP.nc++;let d=0;try{d=src.health.damage(v)}finally{UP.nc--} // no activa Combo letal, Sobrecarga, etc.
 rings.push({x:player.x,y:player.y,t:0,max:0.22,r0:player.r+4,r1:player.r+24,col:'170,205,190',w:3});
 if(d>0){addDmg(src.x,src.y,d,'#a8e0c4');burst(src.x,src.y,'#b7d6c8',4)}
}
const UP0=()=>({fz:0,fzT:0,sk:0,cr:false,dmg:1,red:1,spd:1,regen:0,vamp:0,rev:0,iv:0,orb:0,weak:1,n:{},hm:0,cl:{h:null,n:0},fight:{target:null,stacks:0,t:0},satA:0,satellites:[],adapt:{t:10,ready:false},bc:0,fk:0,fg:false,nc:0,bz:false,oo:false,fc:0,oc:{t:OVC_CD,st:'cd',sh:0,f:0,kind:'',pend:0,hit:false,win:0,to:0}}),UPO_R=280;
let team=false,bots=[];let plus=false,UP=UP0(),upOffer=null,upSel=1,upT=0,upPend=0,upMx=-1,upMy=-1,upOrbs=[];
const RAR={c:{n:'COMÚN',col:'#9fb0d6',w:10},r:{n:'RARA',col:'#5aa9ff',w:5},e:{n:'ÉPICA',col:'#c77dff',w:2.5},l:{n:'LEGENDARIA',col:'#ffb020',w:1}}; // w = peso de aparición de cada carta
// Cartas nuevas: ajustes por nivel
const UPN={as:0.1,cdr:0.12,heal:0.1,crit:0.1,critMul:2,kb:0.3,sip:2,sipKills:4,fz:0.08,fzT:3,fzMax:3};
const UP_KB=['jotaro','orion','killua','cab','maz','ramattra','steve','barbablanca','undyne','sukuna','sanji','lin']; // Golpe pesado: solo quienes empujan
const upCdr=()=>1/(1-UPN.cdr*(UP.n.cdr||0)); // los enfriamientos corren más rápido
const upKnock=()=>1+UPN.kb*(UP.n.heavy||0);
const upFrenzy=()=>1+UPN.fz*UP.fz;
function upOnKill(){
 if(UP.n.frenzy){UP.fz=Math.min(UPN.fzMax,UP.fz+1);UP.fzT=UPN.fzT}
 if(UP.n.sip&&++UP.sk>=UPN.sipKills){UP.sk=0;player.health.heal(UPN.sip*UP.n.sip)}
}
function upWaveEnd(){const h=player.health;if(UP.n.ration&&h.alive)h.heal(h.max*UPN.heal*UP.n.ration)}
function upAtkSpeed(){const q=1+UPN.as*(UP.n.as||0);if(!UP.n.adrenaline||!player||!player.health)return q;return q* 1+0.35*(1-clamp(player.health.hp/player.health.max,0,1))}
function upMeleeReach(n){return n*(UP.n.reach?1.16:1)}
const UPDEF=[
 {id:'dmg',rar:'c',ico:'⚔️',name:'Filo afilado',desc:'+15% de daño a los enemigos.',col:'#ff6b6b',mx:8,fx(){UP.dmg*=1.15}},
 {id:'hp',rar:'c',ico:'❤️',name:'Vitalidad',desc:'+20% de vida máxima y recuperas esa cantidad.',col:'#ff7aa8',mx:6,fx(){const h=player.health,a=charHp(charId)*0.2;h.max+=a;h.heal(a)}},
 {id:'spd',rar:'c',ico:'👟',name:'Pies ligeros',desc:'+10% de velocidad de movimiento.',col:'#6ee7b7',mx:5,fx(){UP.spd*=1.1}},
 {id:'red',rar:'c',ico:'🛡️',name:'Piel de hierro',desc:'Recibes un 12% menos de daño.',col:'#7cc4ff',mx:4,fx(){UP.red*=0.88}},
 {id:'medic',rar:'c',ico:'💊',name:'Botiquín',desc:'Curas el 50% de tu vida máxima ahora mismo.',col:'#ffd166',mx:99,fx(){const h=player.health;h.heal(h.max*0.5)}},
 {id:'as',rar:'c',ico:'🔁',name:'Recarga rápida',desc:'+10% de velocidad de ataque.',col:'#ffd27a',mx:4,fx(){}},
 {id:'cdr',rar:'c',ico:'⏱️',name:'Recarga de guardia',desc:'-12% de enfriamiento en tu habilidad o dash.',col:'#8fb4ff',mx:3,fx(){}},
 {id:'ration',rar:'c',ico:'🍞',name:'Ración rápida',desc:'Curas un 10% de vida al terminar cada oleada.',col:'#e8c38a',mx:2,fx(){}},
 {id:'crit',rar:'c',ico:'👁️',name:'Reflejo afilado',desc:'+10% de probabilidad de golpe crítico (daño doble).',col:'#ff8f5a',mx:4,fx(){UP.hm=1}},
 {id:'heavy',rar:'c',ico:'🔨',name:'Golpe pesado',desc:'+30% de empuje en tus ataques.',col:'#c9b29b',mx:3,ok(){return (UP.n.heavy||0)<3&&UP_KB.includes(charId)},fx(){}},
 {id:'sip',rar:'c',ico:'🧃',name:'Sorbido corto',desc:'Curas 2 puntos de vida cada 4 bajas.',col:'#7ee0a1',mx:2,fx(){}},
 {id:'frenzy',rar:'r',ico:'🔥',name:'Frenesí de baja',desc:'Cada baja: +8% de velocidad por 3 s, acumulable hasta 3 veces.',col:'#ff7a45',mx:1,fx(){}},
 {id:'regen',rar:'r',ico:'🌿',name:'Regeneración',desc:'Recuperas un 1% de tu vida máxima cada 3 segundos.',col:'#8be36b',mx:5,fx(){UP.regen+=0.01/3}},
 {id:'vamp',rar:'r',ico:'🩸',name:'Sed de sangre',desc:'Recuperas un 1,5% del daño que infliges.',col:'#e0457b',mx:5,fx(){UP.vamp+=0.015}},
 {id:'weak',rar:'e',ico:'🎯',name:'Punto débil',desc:'Infliges un 25% más de daño a enemigos con más del 80% de su vida.',col:'#ff9f45',mx:1,fx(){UP.weak=1.25}},
 {id:'rev',rar:'e',ico:'✨',name:'Segundo aliento',desc:'Si recibes un golpe mortal, sobrevives con el 40% de vida (un solo uso).',col:'#ffe27a',mx:1,ok(){return UP.rev===0},fx(){UP.rev=1}},
 {id:'orb',rar:'l',ico:'🌀',name:'Núcleo voraz',desc:'Los enemigos derrotados tienen un 15% de probabilidad de generar una esfera que atrae a los enemigos cercanos antes de desaparecer.',col:'#b46bff',mx:3,fx(){UP.orb+=0.15}},
 {id:'combo',rar:'r',ico:'⛓️',name:'Combo letal',desc:'Cada 5 golpes consecutivos al mismo enemigo aumenta un 3% el daño contra él, hasta un 15%. Se reinicia al cambiar de objetivo.',col:'#ff7b54',mx:1,fx(){UP.hm=1;UP.cl={h:null,n:0}}},
 {id:'frag',rar:'e',ico:'💥',name:'Fragmentación',desc:'Cada 5 enemigos eliminados, el próximo proyectil se divide en 3 al impactar. Los fragmentos hacen un 40% del daño.',col:'#ffc14d',mx:1,ok(){return !UP.n.frag&&UP_PROJ.includes(charId)},fx(){UP.fk=0;UP.fg=false}},
 {id:'exec',rar:'c',ico:'☠️',name:'Ejecución',desc:'Infliges un 20% más de daño a enemigos normales con menos del 35% de vida. No afecta a jefes.',col:'#e04a5a',mx:1,fx(){UP.hm=1}},
 {id:'shock',rar:'e',ico:'🌊',name:'Impacto expansivo',desc:'Cada 8.º golpe genera una pequeña onda de choque alrededor del objetivo.',col:'#4dd0e1',mx:1,fx(){UP.hm=1;UP.bc=0}},
 {id:'hunt',rar:'r',ico:'🏹',name:'Cazador de élites',desc:'Infliges un 12% más de daño a enemigos especiales y jefes, pero un 5% menos a enemigos normales.',col:'#9ccc65',mx:1,fx(){UP.hm=1}},
 {id:'over',rar:'r',ico:'⚡',name:'Sobrecarga',desc:'Cada 10 segundos, tu siguiente ataque inflige daño adicional (+150%). Si no golpea a nadie, se pierde la carga.',col:'#ffe45c',mx:1,fx(){UP.hm=1;const o=UP.oc;o.st='cd';o.t=OVC_CD;o.kind='';o.pend=0;o.hit=false}},
 {id:'sat',rar:'r',ico:'🪐',name:'Satélites',desc:'Dos pequeñas esferas orbitan a tu alrededor e infligen daño al tocar enemigos.',col:'#9deaff',mx:1,fx(){UP.hm=1;UP.satA=0;UP.satellites=[{a:0,hit:new Map()},{a:Math.PI,hit:new Map()}]}},
 {id:'fight',rar:'r',ico:'🥊',name:'Sed de combate',desc:'Golpear repetidamente al mismo jefe aumenta el daño contra él un 3% por golpe, hasta 18%. Se reinicia tras 3 s sin atacarlo.',col:'#ff8c69',mx:1,fx(){UP.hm=1;UP.fight={target:null,stacks:0,t:0}}},
 {id:'reach',rar:'r',ico:'🗡️',name:'Alcance sobrenatural',desc:'Tus ataques cuerpo a cuerpo tienen un 16% más de alcance.',col:'#d6a8ff',mx:1,ok(){return !UP.n.reach&&UP_REACH.includes(charId)},fx(){}},
 {id:'adapt',rar:'r',ico:'🛡️',name:'Adaptación',desc:'Cada 10 s sin recibir daño, reduces un 30% el siguiente golpe. La protección se recarga al activarse.',col:'#7ce8c4',mx:1,fx(){UP.adapt={t:10,ready:false}}},
 {id:'adrenaline',rar:'e',ico:'💉',name:'Adrenalina',desc:'Cuanta menos vida tienes, más rápido atacas: hasta un 35% más de velocidad.',col:'#ff6088',mx:1,fx(){}},
 {id:'risk',rar:'e',ico:'🎲',name:'Apuesta mortal',desc:'Infliges un 37% más de daño, pero recibes un 25% más de daño.',col:'#ffbd59',mx:1,fx(){UP.dmg*=1.37;UP.red*=1.25}}
];
const UPR=i=>({x:W/2-399+i*274,y:150,w:250,h:320});
function upReset(){UP=UP0();upOffer=null;upPend=0;upOrbs=[]}
function upTick(dt){
 if(UP.regen>0)player.health.heal(player.health.max*UP.regen*dt);if(UP.iv>0)UP.iv-=dt;
 UP.fc++;if(UP.n.over)ocTick(dt);if(UP.fzT>0&&(UP.fzT-=dt)<=0)UP.fz=0;
 if(UP.n.fight&&UP.fight.t>0){UP.fight.t-=dt;if(UP.fight.t<=0){UP.fight.t=0;UP.fight.stacks=0;UP.fight.target=null}}
 if(UP.n.adapt&&!UP.adapt.ready){UP.adapt.t-=dt;if(UP.adapt.t<=0){UP.adapt.t=0;UP.adapt.ready=true}}
 if(UP.n.sat){
  UP.satA+=dt*2.5;
  for(const o of UP.satellites){
   for(const[e,t]of o.hit){if(!e.health.alive||t<=dt)o.hit.delete(e);else o.hit.set(e,t-dt)}
   const a=UP.satA+o.a,R=player.r+22;o.x=player.x+Math.cos(a)*R;o.y=player.y+Math.sin(a)*R;
   for(const e of enemies){if(!e.health.alive||e.exploded||o.hit.has(e)||Math.hypot(e.x-o.x,e.y-o.y)>e.r+8)continue;
    o.hit.set(e,0.5);let d;UP.nc++;try{d=e.health.damage(12)}finally{UP.nc--}
    if(d>0){addDmg(e.x,e.y,d,'#9deaff');burst(o.x,o.y,'#9deaff',4);stats.hits++}
   }
  }
 }
 for(let i=upOrbs.length-1;i>=0;i--){ // esferas del Núcleo voraz: arrastran a los enemigos cercanos (los jefes resisten)
  const o=upOrbs[i];o.t+=dt;if(o.t>=o.max){upOrbs.splice(i,1);continue}
  for(const e of enemies){if(!e.health.alive||e.exploded||e.t.boss||e.t.still)continue;
   const dx=o.x-e.x,dy=o.y-e.y,d=Math.hypot(dx,dy);
   if(d<UPO_R&&d>8){const st=Math.min(d,260*dt);e.x=clamp(e.x+dx/d*st,e.r,WW-e.r);e.y=clamp(e.y+dy/d*st,e.r,WH-e.r);pushOut(e)}}
 }
}
function drawUpOrbs(){
 for(const o of upOrbs){
  const k=o.t/o.max,a=Math.min(1,o.t*4)*Math.min(1,(1-k)*4),rr=UPO_R*(1-0.25*k);
  ctx.save();ctx.globalAlpha=a;
  ctx.fillStyle='rgba(180,107,255,.08)';ctx.beginPath();ctx.arc(o.x,o.y,rr,0,7);ctx.fill();
  ctx.strokeStyle='rgba(200,140,255,.55)';ctx.lineWidth=2;ctx.setLineDash([10,8]);ctx.lineDashOffset=o.t*50;ctx.beginPath();ctx.arc(o.x,o.y,rr,0,7);ctx.stroke();ctx.setLineDash([]);
  const p=11+3*Math.sin(o.t*12),g=ctx.createRadialGradient(o.x,o.y,1,o.x,o.y,p*2.2);g.addColorStop(0,'#fff');g.addColorStop(0.35,'#c78bff');g.addColorStop(1,'rgba(120,40,200,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(o.x,o.y,p*2.2,0,7);ctx.fill();
  ctx.restore();
 }
}
// ---- Cartas de golpe: todo el daño del jugador a enemigos pasa por mkHealth -> upHitMul (antes del golpe) y upHitPost (después) ----
const upSp=h=>{const t=h.own&&h.own.t;return !!t&&!!(t.boxer||t.thrower||t.healer||t.exploder||t.mitosis||t.phantom||t.mortar||t.echo||t.leech||t.mimic)}; // enemigo "especial": tiene mecánica propia (los normales solo persiguen o disparan)
function upHitMul(h){
 const n=UP.n;let m=1;UP.oo=false;UP.cr=false;const sp=upSp(h);
 if(n.exec&&!h.boss&&!sp&&h.hp<h.max*0.35)m*=UPE_MUL; // Ejecución
 if(n.hunt)m*=(h.boss||sp)?UPH_MUL:UPH_NRM; // Cazador de élites
 if(!UP.nc){ // los fragmentos y las ondas de choque no cuentan como golpes
   if(n.crit&&Math.random()<UPN.crit*n.crit){UP.cr=true;m*=UPN.critMul} // Reflejo afilado
  if(n.fight&&h.boss&&UP.fight.target===h&&UP.fight.t>0)m*=1+Math.min(6,UP.fight.stacks)*0.03; // Sed de combate
  if(n.combo){const c=UP.cl;if(c.h!==h){c.h=h;c.n=0}m*=1+Math.min(UPC_MAX,Math.floor(c.n/UPC_HITS))*UPC_STEP} // Combo letal
  if(n.over){ocSync();const o=UP.oc;if(o.st==='armed'&&(o.kind==='m'?o.win>0:UP.bz)){UP.oo=true;m*=OVC_MUL}} // Sobrecarga
 }
 return m;
}
function upHitPost(h,v,oo){ // el golpe sí hizo daño
 if(UP.nc)return;const n=UP.n,q=h.own;
 if(n.fight&&h.boss){const f=UP.fight;if(f.target!==h||f.t<=0){f.target=h;f.stacks=0}f.stacks=Math.min(6,f.stacks+1);f.t=3}
 if(n.combo)UP.cl.n++;
  if(UP.cr&&q){UP.cr=false;burst(q.x,q.y,'#ff8f5a',6);if(dmgNums.length<55)dmgNums.push({x:q.x,y:q.y-q.r-14,n:'¡CRÍTICO!',t:0.6,color:'#ff8f5a',sz:16})}
 if(oo&&!UP.oc.hit){UP.oc.hit=true;if(q){rings.push({x:q.x,y:q.y,t:0,max:0.3,r0:q.r*0.6,r1:q.r+46,col:'255,228,92',w:5});burst(q.x,q.y,'#ffe45c',10)}shake=Math.max(shake,4)}
 if(n.shock&&++UP.bc>=UPS_EVERY){UP.bc=0;upShock(q,v)}
}
function upShock(o,v){ // Impacto expansivo: onda alrededor del objetivo (no lo vuelve a golpear a él)
 if(!o)return;
 rings.push({x:o.x,y:o.y,t:0,max:0.34,r0:o.r,r1:UPS_R+o.r*0.5,col:'77,208,225',w:6});rings.push({x:o.x,y:o.y,t:0,max:0.22,r0:o.r*0.6,r1:UPS_R*0.7,col:'200,245,255',w:3});burst(o.x,o.y,'#7fe3f0',8);shake=Math.max(shake,3);
 UP.nc++;
 try{for(const q of enemies){if(q===o||!q.health.alive||q.exploded)continue;
  if(Math.hypot(q.x-o.x,q.y-o.y)<UPS_R+q.r){const d=q.health.damage(v*UPS_DMG);if(d>0)addDmg(q.x,q.y,d,'#7fe3f0')}}}
 finally{UP.nc--}
}
function upSplit(b,e){ // Fragmentación: el proyectil se parte en 3 que buscan a los enemigos más cercanos (o abren abanico)
 UP.fg=false;UP.fk=0;
 const a0=Math.atan2(b.vy,b.vx),sp=Math.max(480,Math.hypot(b.vx,b.vy)*0.9),dx=q=>Math.hypot(q.x-b.x,q.y-b.y);
 const near=enemies.filter(q=>q!==e&&q.health.alive&&!q.exploded&&dx(q)<380).sort((p,q)=>dx(p)-dx(q));
 for(let k=0;k<3;k++){const q=near[k],a=q?Math.atan2(q.y-b.y,q.x-b.x):a0+(k-1)*0.7;
  bullets.push({x:b.x,y:b.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:0.55,dmg:b.dmg*UPF_DMG,r:Math.max(4,b.r*0.65),color:b.color||'#ffd27a',fr:true,ex:e})}
 rings.push({x:b.x,y:b.y,t:0,max:0.25,r0:6,r1:34,col:'255,193,77',w:3});burst(b.x,b.y,'#ffc14d',6);
}
// Sobrecarga: cada 10 s queda cargada; el siguiente ataque (stats.shots sube) hace daño extra. Si no golpea a nadie, se pierde.
function mkBullets(){const a=[],p=a.push;a.push=function(...bs){for(const b of bs)upTag(b);return p.apply(this,bs)};return a} // marca los proyectiles del ataque cargado
function ocArm(k){const o=UP.oc,r=CHARS[charId].w.rate||1;o.st='armed';o.kind=k;o.hit=false;o.pend=0;o.to=3;o.win=Math.min(0.8,Math.max(0.25,1/r));o.f=UP.fc}
function ocSync(){const o=UP.oc;if(o.st==='ready'&&stats.shots>o.sh)ocArm('m')} // ataque cuerpo a cuerpo/habilidad: ventana corta de tiempo
function upTag(b){
 if(!UP.n.over||b.mini||b.fr)return;const o=UP.oc;
 if(o.st==='ready'&&stats.shots>o.sh)ocArm('p'); // ataque con proyectiles: solo los de este disparo llevan la carga
 if(o.st==='armed'&&o.kind==='p'&&o.f===UP.fc){b.oc=o.f;o.pend++} // b.oc = id del ataque cargado (así un proyectil viejo no gasta la carga siguiente)
}
function upBEnd(b){const o=UP.oc;if(b.oc===o.f&&o.st==='armed'&&o.kind==='p'&&--o.pend<=0)ocEnd()}
function ocEnd(){
 const o=UP.oc;if(!o.hit&&player&&player.health.alive){burst(player.x,player.y,'#9aa3b8',6);rings.push({x:player.x,y:player.y,t:0,max:0.3,r0:player.r+16,r1:player.r+4,col:'150,160,180',w:2})} // sin impacto: carga perdida
 o.st='cd';o.t=OVC_CD;o.kind='';o.pend=0;o.hit=false;
}
function ocTick(dt){
 const o=UP.oc;
 if(o.st==='cd'){o.t-=dt;if(o.t<=0){o.st='ready';o.sh=stats.shots;if(player){rings.push({x:player.x,y:player.y,t:0,max:0.35,r0:player.r+30,r1:player.r+8,col:'255,228,92',w:3})}}}
 else if(o.st==='ready')ocSync();
 else{o.to-=dt;if(o.kind==='m')o.win-=dt;if((o.kind==='m'&&o.win<=0)||o.to<=0)ocEnd()}
}
function drawUpFx(){ // indicadores alrededor del jugador: carga de Sobrecarga y bajas de Fragmentación
 if(!player||!player.health.alive)return;const n=UP.n,o=UP.oc,t=performance.now()/1000;
 if(n.over){
  const R=player.r+11;ctx.save();ctx.lineWidth=3;ctx.lineCap='round';
  if(o.st==='cd'){ctx.strokeStyle='rgba(255,214,70,.3)';ctx.beginPath();ctx.arc(player.x,player.y,R,-1.5708,-1.5708+6.283*Math.max(0.001,1-o.t/OVC_CD));ctx.stroke()}
  else{
   const p=o.st==='armed'?1:0.55+0.45*Math.sin(t*9);ctx.strokeStyle='rgba(255,228,92,'+p+')';ctx.shadowColor='#ffd23c';ctx.shadowBlur=14;ctx.beginPath();ctx.arc(player.x,player.y,R,0,6.283);ctx.stroke();ctx.shadowBlur=0;
   ctx.lineWidth=2;for(let k=0;k<6;k++){const a=t*2.2+k*1.0472,c=Math.cos(a),s=Math.sin(a);ctx.beginPath();ctx.moveTo(player.x+c*(R+3),player.y+s*(R+3));ctx.lineTo(player.x+c*(R+9),player.y+s*(R+9));ctx.stroke()}
  }
  ctx.restore();
 }
 if(n.frag){
  const y=player.y+player.r+24;ctx.save();
  for(let i=0;i<UPF_KILLS;i++){const x=player.x+(i-(UPF_KILLS-1)/2)*10,on=UP.fg||i<UP.fk;
   ctx.fillStyle=on?(UP.fg?'rgba(255,193,77,'+(0.65+0.35*Math.sin(t*10+i))+')':'#ffc14d'):'rgba(255,255,255,.18)';
   if(UP.fg){ctx.shadowColor='#ffb020';ctx.shadowBlur=8}
   ctx.beginPath();ctx.arc(x,y,3.2,0,6.283);ctx.fill()}
  ctx.restore();
 }
 if(n.sat)for(const o of UP.satellites){if(o.x===undefined)continue;ctx.save();ctx.shadowColor='#8eeaff';ctx.shadowBlur=12;ctx.fillStyle='#e8fbff';ctx.beginPath();ctx.arc(o.x,o.y,7,0,6.283);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#72d9ff';ctx.lineWidth=2;ctx.stroke();ctx.restore()}
 if(n.adapt&&UP.adapt.ready){ctx.save();ctx.strokeStyle='rgba(124,232,196,.9)';ctx.lineWidth=2.5;ctx.shadowColor='#7ce8c4';ctx.shadowBlur=12;ctx.beginPath();ctx.arc(player.x,player.y,player.r+8,0,6.283);ctx.stroke();ctx.restore()}
}
function openUpg(){
 const pool=UPDEF.filter(d=>d.ok?d.ok():(UP.n[d.id]||0)<d.mx),o=[];
 while(o.length<3&&pool.length){let t=0;for(const d of pool)t+=RAR[d.rar].w;let r=Math.random()*t,k=0;for(;k<pool.length-1;k++){if((r-=RAR[pool[k].rar].w)<=0)break}o.push(pool.splice(k,1)[0])}
 upOffer=o;upSel=1;upT=0;upMx=-1;mouse.down=false;for(const k in keys)keys[k]=false;tjReset();
}
function upPick(i){
 if(!upOffer||i<0||i>=upOffer.length)return;
 const d=upOffer[i];d.fx();UP.n[d.id]=(UP.n[d.id]||0)+1;upOffer=null;
 banner={t:1.4,max:1.4,text:d.name.toUpperCase(),col:d.col};
}
function upClick(){if(!upOffer||upT<0.5)return;for(let i=0;i<upOffer.length;i++)if(inR(UPR(i))){upPick(i);return}}
function upRR(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function upWrap(t,w){const out=[];let l='';for(const p of t.split(' ')){const m=l?l+' '+p:p;if(ctx.measureText(m).width>w&&l){out.push(l);l=p}else l=m}if(l)out.push(l);return out}
function drawUpg(dt){
 upT+=dt;
 if(mouse.x!==upMx||mouse.y!==upMy){upMx=mouse.x;upMy=mouse.y;for(let i=0;i<upOffer.length;i++)if(inR(UPR(i)))upSel=i}
 ctx.fillStyle='rgba(4,6,12,.8)';ctx.fillRect(0,0,W,H);
 ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle='#fff';ctx.font='bold 34px system-ui';ctx.fillText('ELIGE UNA MEJORA',W/2,68);
 ctx.fillStyle='#9fb0d6';ctx.font='15px system-ui';ctx.fillText('Oleada '+wave+' superada  ·  clic, o teclas 1 / 2 / 3',W/2,104);
 upOffer.forEach((d,i)=>{
  const r=UPR(i),sel=i===upSel,cx=r.x+r.w/2,rc=RAR[d.rar],leg=d.rar==='l',e=1-Math.pow(1-Math.max(0,Math.min(1,(upT-i*0.08)/0.3)),3),n=UP.n[d.id]||0;
  ctx.save();ctx.globalAlpha=e;ctx.translate(0,(sel?-8:0)+(1-e)*30);
  upRR(r.x,r.y,r.w,r.h,18);ctx.fillStyle='#10141f';ctx.fill();
  const g=ctx.createLinearGradient(0,r.y,0,r.y+150);g.addColorStop(0,d.col+(sel?'55':'33'));g.addColorStop(1,d.col+'00');ctx.fillStyle=g;ctx.fill();
  ctx.save();ctx.shadowColor=rc.col;ctx.shadowBlur=(sel?30:8)+(leg?10+6*Math.sin(upT*4):0);ctx.lineWidth=sel||leg?3:2;ctx.strokeStyle=rc.col;ctx.stroke();ctx.restore();
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle=rc.col;ctx.font='bold 12px system-ui';ctx.fillText(rc.n,cx,r.y+22);
  ctx.fillStyle='#fff';ctx.font='60px system-ui';ctx.fillText(d.ico,cx,r.y+78);
  ctx.fillStyle=d.col;ctx.font='bold 22px system-ui';ctx.fillText(d.name,cx,r.y+142);
  ctx.fillStyle='#d5def5';ctx.font='14px system-ui';upWrap(d.desc,r.w-40).forEach((l,k)=>ctx.fillText(l,cx,r.y+174+k*20));
  ctx.fillStyle='#8fa3d0';ctx.font='bold 13px system-ui';ctx.fillText(d.id==='medic'?'CONSUMIBLE':d.mx===1?'ÚNICA':'NIVEL '+n+' → '+(n+1),cx,r.y+r.h-42);
  ctx.fillStyle=sel?'#fff':'#6b7794';ctx.font='bold 14px system-ui';ctx.fillText('['+(i+1)+']',cx,r.y+r.h-18);
  ctx.restore();
 });
 const own=UPDEF.filter(d=>UP.n[d.id]).map(d=>d.ico+' '+(d.mx===1||d.id==='medic'?'':'×')+UP.n[d.id]).join('    ');
 if(own){ctx.textAlign='center';ctx.fillStyle='#9fb0d6';ctx.font='16px system-ui';ctx.fillText('Mejoras activas:  '+own,W/2,512)}
}
let PBUF=1;let DMG_MUL=1; // multiplicador oculto de daño: +10% cada 2 oleadas (lo usan tanto los jugadores contra enemigos como los enemigos/jefes contra el jugador)
let LVD=1,runXp=0,runLv0=1,wq=[],wst='break',wbt=0,wft=0,wHunt=false,wsT=0,wTot=0,wPk=0,wMn=0,wGs=0,wPt=0,wPa=0,wSp=1,wWarn=[],wLast={x:0,y:0},player,enemies,bullets,ebullets,booms,dmgNums,charId='pulse',cooldown,barrel,spawnT,time,score,kills,over,stats,paused=false,hitStop=0,wave=1,runRec=null,defenseCore=null,selectedMap='survival',activeMap='survival',fadeT=0,selT=0,prevSel='',menuT=0,rosterPage=0,pgT=1,pgDir=1,last=performance.now();
const makiSong=new Audio('assets/maki_song.mp3');makiSong.preload='auto';makiSong.volume=0.8;makiSong.addEventListener('ended',()=>{makiSongOn=false});let makiSongOn=false; // canción de la ulti: empieza con el video y sigue sonando de fondo hasta que termina
const makiSongStop=()=>{makiSongOn=false;try{makiSong.pause();makiSong.currentTime=0}catch(e){}};
let makiUltPlaying=false,makiUltFinishing=false,makiUltOverlay=null;

function reset(id){makiSongStop();
 charId=id||charId;const c=CHARS[charId];
 defenseCore=null;
 const px=WW/2,py=WH/2;
 player={vx:0,vy:0,x:px,y:py,r:22,color:c.color,speed:c.speed,health:new Health(charHp(charId)),ang:0};
 upReset();diceReset();if(typeof lbReset==='function')lbReset();{const h=player.health,od=h.damage.bind(h);h.damage=v=>{if(UP.iv>0)return 0;v*=UP.red*diceRed();if(UP.rev>0&&h.alive&&!h.invulnerable&&v>0&&v>=h.hp){UP.rev--;UP.iv=1.5;h.hp=Math.max(1,h.max*0.4);flashT=0.3;flashLv=1;banner={t:1.6,max:1.6,text:'¡SEGUNDO ALIENTO!',col:'#ffe27a'};return 0}const d=od(v);if(d>0){stats.dmgTaken+=d;stats.noHitT=0}return d}}
 DMG_MUL=1;PBUF=1;LVD=1;runXp=0;runLv0=lvOf(charId).lv;enemies=[];bullets=[];ebullets=[];spReset();booms=[];dmgNums=[];cdT=mode==='test'?0:CD_TOTAL;cdLast=-1;cooldown=0;barrel=0;spawnT=1;time=0;score=0;kills=0;over=false;stats=newStats();paused=false;hitStop=0;wave=1;runRec=null;bullets=mkBullets();
 if(mode==='test')player.health.invulnerable=god;
 if(c.ab)player.ab={slots:[false,false,false,false],gen:0,state:'charging',t:0,lt:0,wt:0,fl:[0,0,0,0]};
 if(c.comp)player.cp={x:player.x,y:player.y-40,a:Math.random()*6.283,cd:0,kick:0};
 if(c.ult&&(c.ab||c.ch))player.ul={charge:0};if(c.ch)player.ch={bl:0,full:false,fl:0,kick:0,orb:null,rd:0,cs:false,cg:0,cr:0,p2:false,nb:0,tk:0,beams:[]};hz.length=0;zones.length=0;pops.length=0;potions.length=0;rings.length=0;kfx.length=0;totem.used=false;totem.iv=0;totem.at=-1;vdFx.length=0;bolts.length=0;banner=null;flashT=0;flashLv=0;shake=0;chroma=0;negT=0;zoomV=1;kiSlowV=1;decals.length=0;halves.length=0;crackT=0;bfT=0;skyF=0;zkT=0;ghosts.length=0;motes.length=0;wtc.fill(0);
 if(c.fist)player.fi={cd:0,hand:0,p:[{t:-1,hit:null},{t:-1,hit:null}],tr:[null,null],trails:[],zone:0,dark:0,ult:{charge:0,ph:'',t:0,lvl:1,bt:0,armed:false,stop:0,dir:0,hit:null,perfect:false,dmg:0,tr:null}};
 if(c.st)player.st={ult:{charge:0},clouds:[],strikes:[],rays:[],cd:0};
 if(c.ki)player.ki={yo:null,cd:0,snap:0,gt:0,ult:{charge:0,ph:'',t:0,s:0,len:0,path:null,cum:null,marks:[],q:[],nq:1,qT:0,qd:0.08,fx:[]}};
 if(c.or)player.or={cd:0,tn:0,drainOn:0,wisps:[],puffs:[],sp:[],sm:{t:0,cd:0,p1:false},ult:{charge:0,ph:'',t:0,tk:0,sc:1,fx:0,rip:[]}};
 if(c.cb)player.cb={st:'idle',t:0,k:1,center:0,cc:0,ca:1.05,a0:0,hit:new Set(),tr:null,trails:[],soul:0,soulPulse:0,wisps:[],shades:[],cd2:0,p1:false,p2:false,heal:{ph:'',t:0},ult:{charge:0,ph:'',t:0,flash:0,x:0,y:0}};
 if(c.maz)player.mz={cd:0,hand:0,fu:{t:0,cd:0,p1:false},sw:[{t:-1,fix:false,hit:false,ix:0,iy:0},{t:-1,fix:false,hit:false,ix:0,iy:0}],ult:{charge:0,ph:'',t:0,ox:0,oy:0,lx:0,ly:0,armed:false}};
 if(c.ra)player.ra={cd:0,kick:0,zones:[],ult:{charge:0},ti:{t:0,cd:0,p1:false,pc:0,hand:0,pu:[],ec:[],base:22}};
 if(c.wr)player.wr={combo:0,cd:0,idle:0,p1:false,p2:false,dash:{t:0,cd:0,x:0,y:0},shield:{t:0,cd:0,hp:0},ult:{charge:0,t:0}};
 if(c.sv)player.sv={wp:'sword',st:'idle',t:0,center:0,rest:-1,hit:new Set(),trails:[],tr:null,p1:false,swT:0,bw:{cd:0,kick:0},msg:0,pt:{cd:0,t:0,k:'',p2:false,fl:0},ult:{charge:0},g:null};
 if(c.sk)player.sk={ph:'idle',t:0,cd:0,aim:0,kick:[0,0,0],beams:[],ult:{charge:0,ph:'',t:0,a:0,x:0,y:0,kick:0}};
 if(c.ora)player.jo={cd:0,hand:0,combo:0,cT:0,p:[{t:-1,hit:null},{t:-1,hit:null}],tr:[null,null],trails:[],pcd:0,sp:null,fx:[],ult:{charge:0,ph:'',t:0,burst:0}};
  if(c.melee)player.sw={state:'idle',t:0,center:0,rest:-1,fx:0,fxT:0,hit:new Set(),trails:[],tr:null,wv:{n:CHARS[charId].melee.wave.n,t:0,list:[],p1:false,flash:0,msg:0},wave:false,ult:{charge:0,n:0,ph:'in',t:0,a:0,aFrom:0,m:1,mFrom:1}};
  if(c.mk)player.mk={cd:0,t:0,a:0,moved:0,hit:new Set(),aw:false,awT:0,fl:1,sx:0,sy:0,ex:0,ey:0,fade:0,rt:0}; // aw: Despertar activo; fl: giro del arma (1 / -1) para que el filo vaya siempre por delante
 if(c.rp)player.rp={hand:0,cd:0,kick:[0,0],flash:[0,0],fx:[],ult:{charge:0,ph:'',t:0,tk:0,n:0,spin:0},wf:{t:0,cd:0},sh:{ph:'',t:0,cd:0,x:0,y:0},p1:false,p2:false}; // hand: escopeta que dispara a continuación (0 izq / 1 der)
 if(c.su)player.su=suInit();if(c.sj)player.sj=sjInit();if(c.bb)player.bb={st:'idle',k:0,t:0,kind:'slash',center:0,rest:1,wa:0,ia:0.78,comboT:0,hit:new Set(),trails:[],tr:null,ult:{charge:0,ph:'',t:0,sp:0,hits:0,waves:[]}}; // k: golpe del combo (0 tajo · 1 tajo · 2 estocada) · ia: postura de espera del arma
  if(c.un)player.un={cd:0,kick:0,n:0,tgt:null,tt:0,sp:[],iv:0,dmgAcc:0,det:0,hp0:-1,p1:false,p2:false,rain:{cd:0,v:[]},cage:{cd:0,c:[]},ult:{charge:0,ph:'',t:0,clk:0,tk:0,x:0,y:0,sx:0,sy:0,flash:0,out:0}}; // iv: s de invulnerabilidad restantes (ulti) · rain/cage: habilidades 1 y 2 · n: aciertos seguidos al mismo objetivo (tgt) · tt: tiempo restante de la racha · sp: lanzas del Juicio en el aire
 xhReset();cam.x=player.x-W/2;cam.y=player.y-H/2;
 placeMedkits();botsInit();mortars=[];echoPend.length=0;ECHO.rec.length=0;coins.length=0;runCoins=0;coinWaveGot=0;coinsRun=coinsOn();dreamShieldCd=0;dreamShieldFlash=0;
 wq=[];wst='none';wHunt=false;wMod=null;visK=0;wModT=0;wPk=0;wMn=0;wGs=0;wWarn.length=0;achReset();achMk=0;achBb={i:-1,n:0};if(mode==='survival')startWave(1);
}

// ---- Mapa por tiles (inspirado en una ruta de bosque): arboles, cornisas y carteles = paredes; pasto alto = sin hitbox ----
const T_GRASS=0,T_BUSH=1,T_TREE=2,T_LEDGE=3,T_SIGN=4,T_WATER=5,T_WALL=6,T_FENCE=7;
const isSolid=t=>t>=2;
// ---- Mapa de ciudad costera (original): edificios grandes, avenidas, plaza con fuente, mercado, museo en península, puerto y playa ----
const BSTY={
 hall:{roof:'#e0674f',roof2:'#c24a38',wall:'#dfe8f1',trim:'#6f839a'},
 clinic:{roof:'#6585c9',roof2:'#4a69a6',wall:'#f3f3f6',trim:'#b8323c'},
 shop:{roof:'#3f8fd8',roof2:'#2a6fb0',wall:'#e8eef6',trim:'#2b4f7a'},
 inn:{roof:'#d7c36a',roof2:'#b5a247',wall:'#f0e5b8',trim:'#7a6a2a'},
 house:{roof:'#6f6580',roof2:'#564d63',wall:'#dbbb7c',trim:'#5a4326'},
 museum:{roof:'#4fae95',roof2:'#3a8a74',wall:'#c3e3d7',trim:'#2f6657'},
 store:{roof:'#76625a',roof2:'#5a4a43',wall:'#b4925e',trim:'#4a3622'}
};
function drawBuilding(b){ // los edificios son estáticos: se dibujan una vez en un canvas y luego solo se copian (la fuente tiene agua animada, esa sigue en vivo)
 if(b.s==='fountain'){drawBuildingRaw(b);return}
 const x=b.x*TS,y=b.y*TS,w=b.w*TS,h=b.h*TS,P=b.pad||16,S=1.5;
 if(!b.cv){const c=document.createElement('canvas');c.width=Math.ceil((w+2*P)*S);c.height=Math.ceil((h+2*P)*S);const real=ctx;ctx=c.getContext('2d');
  try{ctx.scale(S,S);ctx.translate(P-x,P-y);drawBuildingRaw(b)}finally{ctx=real}b.cv=c}
 ctx.drawImage(b.cv,x-P,y-P,w+2*P,h+2*P);
 if(b.s.startsWith('cs_'))csLive(b); // mapa Castillo (js/30)
 if(b.s==='house'||b.s==='cs_house'||BPAL[b.s]){const sx=x+w*0.78,t=performance.now()/1000;ctx.fillStyle='#f6f3fa';for(let k=0;k<3;k++){const p=(t*0.2+k/3+b.x*0.17)%1;ctx.globalAlpha=0.34*(1-p)*Math.min(1,p*6);ctx.beginPath();ctx.arc(sx+Math.sin(t*0.8+k*2.1+b.x)*3+p*16,y-14-p*44,3.5+p*8,0,7);ctx.fill()}ctx.globalAlpha=1} // humo de la chimenea (en vivo)
}
function drawBuildingRaw(b){
 if(b.s.startsWith('cs_')){csDraw(b);return}
 const x=b.x*TS,y=b.y*TS,w=b.w*TS,h=b.h*TS,tm=performance.now()/1000;
 if(b.s==='bed'){ // parterre de flores con cerquita blanca
  const r=lcg(b.x*131+b.y*7);ctx.fillStyle='rgba(0,0,0,.2)';ctx.fillRect(x+3,y+4,w,h);ctx.fillStyle='#fffaf0';ctx.fillRect(x,y,w,h);ctx.strokeStyle='#8a7a58';ctx.lineWidth=1.5;ctx.strokeRect(x,y,w,h);
  ctx.fillStyle='#4f8f4a';ctx.fillRect(x+5,y+5,w-10,h-10);
  for(let i=0;i<w*h/30;i++){ctx.fillStyle=r()<0.75?b.c:'rgba(255,255,255,.6)';ctx.beginPath();ctx.arc(x+8+r()*(w-16),y+8+r()*(h-16),2.6,0,7);ctx.fill()}return}
 if(b.s==='gazebo'){ // glorieta con cerca circular
  const cx=x+w/2,cy=y+h/2,r=Math.min(w,h)/2-2;ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.arc(cx+3,cy+4,r,0,7);ctx.fill();
  ctx.fillStyle='#e6d6a2';ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();ctx.strokeStyle='#fffaf0';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle='#8a7a58';ctx.lineWidth=1;ctx.beginPath();ctx.arc(cx,cy,r+2.5,0,7);ctx.stroke();ctx.beginPath();ctx.arc(cx,cy,r-2.5,0,7);ctx.stroke();
  ctx.fillStyle='#4f8f4a';for(const dx of[-r*0.4,r*0.4]){ctx.beginPath();ctx.arc(cx+dx,cy,9,0,7);ctx.fill()}return}
 if(b.s==='stall'){ // puesto del mercado: mesa con frutas y toldo a rayas
  ctx.fillStyle='rgba(0,0,0,.2)';ctx.fillRect(x+4,y+h-4,w,8);
  ctx.fillStyle='#8f6a40';ctx.fillRect(x+6,y+h*0.42,w-12,h*0.58-2);
  ctx.fillStyle='#b88a52';ctx.fillRect(x+6,y+h*0.42,w-12,6);
  const cols=['#e6a23c','#d9534f','#6bbf59','#e6a23c','#5aa0d9'];
  for(let i=0;i<5;i++){ctx.fillStyle=cols[i];ctx.beginPath();ctx.arc(x+18+i*((w-36)/4),y+h*0.72,7,0,7);ctx.fill()}
  const n=Math.max(4,Math.round(w/16)),sw=w/n;
  for(let i=0;i<n;i++){ctx.fillStyle=i%2?'#f1eee4':'#4f9a6c';ctx.fillRect(x+i*sw,y,sw+0.5,h*0.45)}
  ctx.strokeStyle='rgba(0,0,0,.4)';ctx.lineWidth=2;ctx.strokeRect(x,y,w,h*0.45);return}
  if(b.s==='fountain'){
  const cx=x+w/2,cy=y+h/2,r=w/2;
  ctx.fillStyle='rgba(0,0,0,.2)';ctx.beginPath();ctx.ellipse(cx+4,cy+6,r,r*0.92,0,0,7);ctx.fill();
  ctx.fillStyle='#d8d2e2';ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();ctx.strokeStyle='#8f88a3';ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle='#5fb4f5';ctx.beginPath();ctx.arc(cx,cy,r*0.78,0,7);ctx.fill();
  for(let i=0;i<3;i++){ctx.strokeStyle='rgba(255,255,255,'+(0.5-0.12*i)+')';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(cx,cy,r*(0.3+0.16*i+0.04*Math.sin(tm*2+i)),0,7);ctx.stroke()}
  ctx.fillStyle='#eceaf3';ctx.beginPath();ctx.arc(cx,cy,r*0.26,0,7);ctx.fill();ctx.strokeStyle='#8f88a3';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#bfe9ff';ctx.beginPath();ctx.arc(cx,cy,r*0.12,0,7);ctx.fill();return}
 if(b.s==='house'||BPAL[b.s]){const s=Math.max(1,Math.sqrt(h/160));ctx.save();ctx.translate(x,y);ctx.scale(s,s);drawHouse(b,0,0,w/s,h/s,BPAL[b.s]);ctx.restore();return} // misma casa, más grande
 const S=BSTY[b.s],rh=h*0.56,wy=y+rh-8,wh=h-rh+8;
 ctx.fillStyle='rgba(0,0,0,.22)';ctx.fillRect(x+8,y+h-4,w,12);
 ctx.fillStyle=S.wall;ctx.fillRect(x,wy,w,wh);
 ctx.fillStyle='rgba(0,0,0,.08)';ctx.fillRect(x,wy+wh-10,w,10);
 const dx=x+w/2,dw=TS*1.3,dh=Math.min(wh-4,TS*1.7),nw=Math.max(2,Math.round(w/(TS*3.2)));
 for(let i=0;i<nw;i++){ // ventanas repartidas, sin tapar la puerta
  const cx=x+w*(i+0.5)/nw;if(Math.abs(cx-dx)<TS*1.3)continue;
  const ww=Math.min(TS*0.9,w/nw*0.5),wy2=wy+12,wh2=Math.min(wh-26,TS*0.9);if(wh2<10)continue;
  ctx.fillStyle='#2f4a6b';ctx.fillRect(cx-ww/2,wy2,ww,wh2);ctx.fillStyle='rgba(180,225,255,.55)';ctx.fillRect(cx-ww/2+2,wy2+2,ww-4,wh2/2-2);
  ctx.strokeStyle=S.trim;ctx.lineWidth=2;ctx.strokeRect(cx-ww/2,wy2,ww,wh2)}
 ctx.fillStyle=S.trim;ctx.fillRect(dx-dw/2,y+h-dh,dw,dh); // puerta
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(dx-1,y+h-dh,2,dh);
 ctx.fillStyle='#ffd54a';ctx.beginPath();ctx.arc(dx+dw*0.25,y+h-dh*0.45,2,0,7);ctx.fill();
 ctx.strokeStyle='rgba(0,0,0,.45)';ctx.lineWidth=2;ctx.strokeRect(x,wy,w,wh);
 const ov=8; // techo a rayas con borde
 ctx.beginPath();ctx.moveTo(x-ov,y+rh);ctx.lineTo(x+w+ov,y+rh);ctx.lineTo(x+w-ov*1.5,y);ctx.lineTo(x+ov*1.5,y);ctx.closePath();
 ctx.fillStyle=S.roof;ctx.fill();
 ctx.save();ctx.clip();ctx.strokeStyle=S.roof2;ctx.lineWidth=3;
 for(let ry=y+9;ry<y+rh;ry+=12){ctx.beginPath();ctx.moveTo(x-ov,ry);ctx.lineTo(x+w+ov,ry);ctx.stroke()}
 ctx.fillStyle='rgba(255,255,255,.14)';ctx.fillRect(x,y,w,6);ctx.restore();
 ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=2.5;ctx.stroke();
 ctx.fillStyle=S.roof2;ctx.fillRect(x-ov,y+rh-4,w+ov*2,4);
 if(b.s==='clinic'){const cx=x+w/2,cy=y+rh*0.5,s=rh*0.2;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx,cy,s*1.5,0,7);ctx.fill();ctx.fillStyle='#e8213a';ctx.fillRect(cx-s*0.4,cy-s,s*0.8,s*2);ctx.fillRect(cx-s,cy-s*0.4,s*2,s*0.8)}
}
// ---- Casas de Costa Verde: zócalo de piedra, paredes de tablas, postigos, cajones de flores, puerta en arco, techo de tejas con buhardilla y chimenea (cada casa con su paleta) ----
const HPAL=[
 {wall:'#f2e7c9',roof:'#c8553d',roof2:'#9f3f2c',trim:'#7a4b2a',shut:'#3f8f9a',door:'#8a5a34'},
 {wall:'#d3e5ef',roof:'#4f74ab',roof2:'#385787',trim:'#f4f1e8',shut:'#e2b94c',door:'#5c4630'},
 {wall:'#f2d3b8',roof:'#7d5a9e',roof2:'#5f4380',trim:'#fff8ec',shut:'#f7f3ea',door:'#a8553d'},
 {wall:'#f7f2e6',roof:'#e39a3b',roof2:'#bd7424',trim:'#8a5a34',shut:'#d9604c',door:'#4f7f6a'}];
const BPAL={
 gym:{wall:'#c98a5a',roof:'#9fb2c4',roof2:'#7f93a8',trim:'#f4f1e8',shut:'#5d7186',door:'#5d7186'}, // los demás edificios usan el mismo dibujo que las casas, con sus colores
 hall:{wall:'#dfe8f1',roof:'#e0674f',roof2:'#c24a38',trim:'#f4f1e8',shut:'#6f839a',door:'#7a4a3a'},
 clinic:{wall:'#f3f3f6',roof:'#6585c9',roof2:'#4a69a6',trim:'#ffffff',shut:'#b8323c',door:'#b8323c'},
 shop:{wall:'#e8eef6',roof:'#3f8fd8',roof2:'#2a6fb0',trim:'#fff8ec',shut:'#2b4f7a',door:'#2b4f7a'},
 inn:{wall:'#f0e5b8',roof:'#d7c36a',roof2:'#b5a247',trim:'#fff6d8',shut:'#7a6a2a',door:'#6b4a2a'},
 museum:{wall:'#c3e3d7',roof:'#4fae95',roof2:'#3a8a74',trim:'#f4fbf7',shut:'#2f6657',door:'#2f6657'},
 store:{wall:'#b4925e',roof:'#76625a',roof2:'#5a4a43',trim:'#e7d3a8',shut:'#4a3622',door:'#4a3622'}};
const HFL=['#ff7aa8','#ffd54a','#ffffff','#c9a5ff','#ff9966'];
function drawHouse(b,x,y,w,h,pal){
 const P=pal||HPAL[(b.v||0)%HPAL.length],rh=Math.round(h*0.54),top=y+rh,wb=y+h,wy=top-10,fh=11,dx=x+w/2,ov=10,PI=Math.PI;
 const dot=(X,Y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(X,Y,r,0,7);ctx.fill()};
 let g;
 ctx.fillStyle='rgba(0,0,0,.22)';ctx.fillRect(x+8,wb-4,w,12); // sombra en el suelo
 // pared: tablas horizontales + luz de izquierda a derecha + esquineros
 ctx.fillStyle=P.wall;ctx.fillRect(x,wy,w,wb-wy);
 for(let yy=top+3;yy<wb-fh;yy+=7){ctx.fillStyle='rgba(0,0,0,.07)';ctx.fillRect(x,yy,w,1);ctx.fillStyle='rgba(255,255,255,.2)';ctx.fillRect(x,yy+1,w,1)}
 g=ctx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'rgba(255,255,255,.14)');g.addColorStop(1,'rgba(0,0,0,.12)');ctx.fillStyle=g;ctx.fillRect(x,wy,w,wb-wy);
 ctx.fillStyle=P.trim;ctx.fillRect(x,wy,5,wb-wy);ctx.fillRect(x+w-5,wy,5,wb-wy);
 ctx.fillStyle='rgba(0,0,0,.16)';ctx.fillRect(x+5,wy,1.5,wb-wy);ctx.fillRect(x+w-6.5,wy,1.5,wb-wy);
 // zócalo de piedra con juntas
 ctx.fillStyle='#8f8a99';ctx.fillRect(x,wb-fh,w,fh);ctx.fillStyle='rgba(255,255,255,.24)';ctx.fillRect(x,wb-fh,w,2);
 ctx.fillStyle='rgba(40,36,56,.38)';ctx.fillRect(x,wb-fh+5,w,1);
 for(let sx=x+8;sx<x+w;sx+=15)ctx.fillRect(sx,wb-fh+1,1,4);
 for(let sx=x+15;sx<x+w;sx+=15)ctx.fillRect(sx,wb-fh+6,1,fh-6);
 ctx.strokeStyle='rgba(0,0,0,.45)';ctx.lineWidth=2;ctx.strokeRect(x,wy,w,wb-wy);
 // ventanas con postigos, travesaños y cajón de flores
 const win=(cx,k)=>{const ww=38,wh=34,wy2=top+8,sh=11;
  for(const sx of[cx-ww/2-sh-1,cx+ww/2+1]){ctx.fillStyle=P.shut;ctx.fillRect(sx,wy2-2,sh,wh+4);ctx.fillStyle='rgba(0,0,0,.2)';for(let yy=wy2+2;yy<wy2+wh;yy+=5)ctx.fillRect(sx+1.5,yy,sh-3,1.2);
   ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(sx,wy2-2,sh,2);ctx.strokeStyle='rgba(0,0,0,.4)';ctx.lineWidth=1.2;ctx.strokeRect(sx,wy2-2,sh,wh+4)}
  const gg=ctx.createLinearGradient(0,wy2,0,wy2+wh);gg.addColorStop(0,'#cfeaf7');gg.addColorStop(1,'#5f8db3');ctx.fillStyle=gg;ctx.fillRect(cx-ww/2,wy2,ww,wh);
  ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.moveTo(cx-ww/2+3,wy2+wh-3);ctx.lineTo(cx-ww/2+16,wy2+3);ctx.lineTo(cx-ww/2+24,wy2+3);ctx.lineTo(cx-ww/2+11,wy2+wh-3);ctx.closePath();ctx.fill();
  ctx.strokeStyle=P.trim;ctx.lineWidth=2.5;ctx.strokeRect(cx-ww/2,wy2,ww,wh);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx,wy2);ctx.lineTo(cx,wy2+wh);ctx.moveTo(cx-ww/2,wy2+wh/2);ctx.lineTo(cx+ww/2,wy2+wh/2);ctx.stroke();
  ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=1;ctx.strokeRect(cx-ww/2-1.2,wy2-1.2,ww+2.4,wh+2.4);
  ctx.fillStyle=P.trim;ctx.fillRect(cx-ww/2-3,wy2+wh,ww+6,3);
  ctx.fillStyle='#7a5230';ctx.fillRect(cx-ww/2-2,wy2+wh+3,ww+4,8);ctx.fillStyle='rgba(255,255,255,.15)';ctx.fillRect(cx-ww/2-2,wy2+wh+3,ww+4,1.5);
  for(let i=0;i<6;i++){const fx=cx-ww/2+3+i*((ww-6)/5);dot(fx,wy2+wh+3,3.6,'#3f8f4f');dot(fx+0.5,wy2+wh+0.5,2,HFL[(i+k)%HFL.length])}};
 {const lo=x+36,hi=dx-60,mW=Math.max(1,1+Math.floor((hi-lo)/80));
  for(let j=0;j<mW;j++){const c=mW===1?(lo+hi)/2:lo+(hi-lo)*j/(mW-1);win(c,(b.v|0)+j);win(2*dx-c,(b.v|0)+2+j)}}
 // puerta en arco con tablas, ventanita, picaporte y escalón
 const dw=34,dr=dw/2,db=wb-5,dtop=db-52;
 const arch=pd=>{ctx.beginPath();ctx.moveTo(dx-dr-pd,db);ctx.lineTo(dx-dr-pd,dtop+dr);ctx.arc(dx,dtop+dr,dr+pd,PI,0);ctx.lineTo(dx+dr+pd,db);ctx.closePath()};
 arch(3);ctx.fillStyle=P.trim;ctx.fill();ctx.strokeStyle='rgba(0,0,0,.4)';ctx.lineWidth=1.2;ctx.stroke();
 arch(0);ctx.fillStyle=P.door;ctx.fill();
 ctx.save();arch(0);ctx.clip();
 ctx.fillStyle='rgba(0,0,0,.2)';for(let i=1;i<4;i++)ctx.fillRect(dx-dr+i*dw/4-0.5,dtop,1.2,52);
 ctx.fillStyle='rgba(255,255,255,.12)';ctx.fillRect(dx-dr,dtop,dw*0.3,52);
 ctx.fillStyle='#bfe3f5';ctx.beginPath();ctx.arc(dx,dtop+dr,dr*0.55,PI,0);ctx.lineTo(dx+dr*0.55,dtop+dr+7);ctx.lineTo(dx-dr*0.55,dtop+dr+7);ctx.closePath();ctx.fill();
 ctx.strokeStyle=P.trim;ctx.lineWidth=1.5;ctx.stroke();ctx.restore();
 dot(dx+dr-6,db-22,2.2,'#ffd54a');
 ctx.fillStyle='#b7b2c2';ctx.fillRect(dx-dr-7,wb-5,dw+14,5);ctx.fillStyle='rgba(255,255,255,.3)';ctx.fillRect(dx-dr-7,wb-5,dw+14,1.5);ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=1;ctx.strokeRect(dx-dr-7,wb-5,dw+14,5);
 // faroles junto a la puerta y macetas
 const lx=dx+dr+11,ly=dtop+16;dot(lx,ly,9,'rgba(255,220,120,.3)');ctx.fillStyle='#ffe27a';ctx.fillRect(lx-2.5,ly-4,5,8);ctx.fillStyle='#3a3340';ctx.fillRect(lx-3.5,ly-6,7,2.5);ctx.fillRect(lx-3.5,ly+4,7,2);
 for(const px of[dx-dr-14,dx+dr+14]){ctx.fillStyle='#b8663f';ctx.beginPath();ctx.moveTo(px-6,wb-12);ctx.lineTo(px+6,wb-12);ctx.lineTo(px+4.5,wb-2);ctx.lineTo(px-4.5,wb-2);ctx.closePath();ctx.fill();ctx.fillStyle='#d98558';ctx.fillRect(px-7,wb-14,14,3);
  dot(px,wb-17,5.5,'#2f7a4a');dot(px-3,wb-19,3.5,'#3f9a5e');dot(px+3,wb-20,2,HFL[Math.abs(px|0)%HFL.length]);dot(px-2,wb-21,1.8,'#fff')}
 // arbustos con flores en las esquinas
 for(const bx of[x+11,x+w-11]){dot(bx+1.5,wb-4,10,'rgba(0,0,0,.2)');dot(bx,wb-6,9,'#2f7a4a');dot(bx-2,wb-8,6.5,'#3f9a5e');dot(bx-3,wb-9.5,3,'#6bbf8a');
  for(let i=0;i<4;i++)dot(bx-5+i*3.4,wb-11+((i*5)%4),1.8,HFL[(i+(b.v|0))%HFL.length])}
 // sombra del alero sobre la pared
 g=ctx.createLinearGradient(0,top,0,top+16);g.addColorStop(0,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x,top,w,16);
 // techo de tejas escalonadas (de abajo hacia arriba, cada fila tapa un poco la anterior)
 const tx0=x+ov*1.8,tx1=x+w-ov*1.8,rowH=11,sw=16,roofPath=()=>{ctx.beginPath();ctx.moveTo(x-ov,top);ctx.lineTo(x+w+ov,top);ctx.lineTo(tx1,y+2);ctx.lineTo(tx0,y+2);ctx.closePath()};
 ctx.save();roofPath();ctx.fillStyle=P.roof2;ctx.fill();ctx.clip();
 for(let r=0,ry=top-rowH-2;ry>y-rowH;r++,ry-=rowH){const off=(r%2)*sw/2;
  for(let sx=x-ov-sw+off;sx<x+w+ov+sw;sx+=sw){
   ctx.beginPath();ctx.moveTo(sx,ry);ctx.lineTo(sx+sw,ry);ctx.lineTo(sx+sw,ry+rowH-4);ctx.quadraticCurveTo(sx+sw/2,ry+rowH+4,sx,ry+rowH-4);ctx.closePath();
   ctx.fillStyle=P.roof;ctx.fill();const v=Math.abs((sx*7+r*13)|0)%3;
   if(v===1){ctx.fillStyle='rgba(255,255,255,.07)';ctx.fill()}else if(v===2){ctx.fillStyle='rgba(0,0,0,.07)';ctx.fill()}
   ctx.strokeStyle='rgba(0,0,0,.28)';ctx.lineWidth=1;ctx.stroke()}}
 g=ctx.createLinearGradient(x-ov,0,x+w+ov,0);g.addColorStop(0,'rgba(255,255,255,.16)');g.addColorStop(0.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.18)');ctx.fillStyle=g;ctx.fillRect(x-ov,y,w+2*ov,rh);
 g=ctx.createLinearGradient(0,y,0,top);g.addColorStop(0,'rgba(255,255,255,.14)');g.addColorStop(1,'rgba(0,0,0,.10)');ctx.fillStyle=g;ctx.fillRect(x-ov,y,w+2*ov,rh);
 ctx.restore();
 roofPath();ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=2.5;ctx.stroke();
 ctx.fillStyle=P.roof2;ctx.fillRect(x-ov,top-4,w+ov*2,4);ctx.strokeStyle='rgba(0,0,0,.4)';ctx.lineWidth=1;ctx.strokeRect(x-ov,top-4,w+ov*2,4);
 ctx.lineCap='round';ctx.strokeStyle=P.roof2;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(tx0,y+2);ctx.lineTo(tx1,y+2);ctx.stroke(); // cumbrera
 ctx.strokeStyle='rgba(255,255,255,.28)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(tx0,y+0.5);ctx.lineTo(tx1,y+0.5);ctx.stroke();ctx.lineCap='butt';
 // chimenea de ladrillo con tapa (el humo se dibuja aparte, en vivo)
 const c0=x+w*0.78-10,cw=20,ct=y-8,cb=y+rh*0.5;
 ctx.fillStyle='#b4604a';ctx.fillRect(c0,ct,cw,cb-ct);ctx.fillStyle='rgba(60,25,18,.35)';
 for(let yy=ct+6,r=0;yy<cb;yy+=7,r++){ctx.fillRect(c0,yy,cw,1);ctx.fillRect(c0+(r%2?6:12),yy-6,1,6)}
 ctx.fillStyle='rgba(255,255,255,.14)';ctx.fillRect(c0,ct,3,cb-ct);ctx.fillStyle='rgba(0,0,0,.2)';ctx.fillRect(c0+cw-5,ct,5,cb-ct);
 ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=1.5;ctx.strokeRect(c0,ct,cw,cb-ct);
 ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(c0-2,cb-2,cw+4,4);
 ctx.fillStyle='#4f4148';ctx.fillRect(c0-3,ct-4,cw+6,6);ctx.fillStyle='#1c1418';ctx.fillRect(c0+2,ct-3,cw-4,2.5);ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=1.2;ctx.strokeRect(c0-3,ct-4,cw+6,6);
 // buhardilla centrada sobre la puerta
 const mb=top-10,mw=17;
 const dorm=dx=>{
 ctx.fillStyle='rgba(0,0,0,.2)';ctx.fillRect(dx-mw-2,mb-2,mw*2+4,5);
 ctx.fillStyle=P.wall;ctx.fillRect(dx-mw,mb-26,mw*2,26);ctx.fillStyle='rgba(0,0,0,.12)';ctx.fillRect(dx+mw-5,mb-26,5,26);
 const dg=ctx.createLinearGradient(0,mb-21,0,mb-5);dg.addColorStop(0,'#cfeaf7');dg.addColorStop(1,'#5f8db3');ctx.fillStyle=dg;ctx.fillRect(dx-9,mb-21,18,16);
 ctx.strokeStyle=P.trim;ctx.lineWidth=2;ctx.strokeRect(dx-9,mb-21,18,16);ctx.beginPath();ctx.moveTo(dx,mb-21);ctx.lineTo(dx,mb-5);ctx.moveTo(dx-9,mb-13);ctx.lineTo(dx+9,mb-13);ctx.stroke();
 ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=2;ctx.strokeRect(dx-mw,mb-26,mw*2,26);
 ctx.beginPath();ctx.moveTo(dx-mw-5,mb-24);ctx.lineTo(dx,mb-46);ctx.lineTo(dx+mw+5,mb-24);ctx.closePath();ctx.fillStyle=P.roof2;ctx.fill();ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=2.2;ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.16)';ctx.beginPath();ctx.moveTo(dx-mw-5,mb-24);ctx.lineTo(dx,mb-46);ctx.lineTo(dx,mb-24);ctx.closePath();ctx.fill();
 };dorm(dx);if(w>300)dorm(x+w*0.22);
 if(b.s==='clinic'){const cy=y+(rh-56)/2,r=12;dot(dx,cy,r,'#fff');ctx.strokeStyle='rgba(0,0,0,.45)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(dx,cy,r,0,7);ctx.stroke();ctx.fillStyle='#e8213a';ctx.fillRect(dx-2.5,cy-8,5,16);ctx.fillRect(dx-8,cy-2.5,16,5)}
}
function genMap(){
 let seed=2024;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const g=new Uint8Array(MW*MH).fill(T_WATER),pt=new Uint8Array(MW*MH),bl=[],inb=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH,at=(x,y)=>y*MW+x;
 const fill=(x0,y0,x1,y1,t)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(inb(x,y)){g[at(x,y)]=t;if(t===T_WATER)pt[at(x,y)]=0}};
 const pat=(x0,y0,x1,y1,v)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(!inb(x,y))continue;const i=at(x,y);
  if(g[i]===T_WATER||g[i]===T_WALL||g[i]===T_FENCE)continue;if(g[i]===T_TREE||g[i]===T_BUSH||g[i]===T_SIGN)g[i]=T_GRASS;pt[i]=v}};
 let hn=0;const bld=(x,y,w,h,s,mat)=>{fill(x,y,x+w-1,y+h-1,T_WALL);bl.push({x,y,w,h,s,v:s==='house'?hn++:0});if(mat){const cx=x+(w>>1);pat(cx-1,y+h,cx+1,y+h+1,3)}};
 // costa: isla irregular con bahía al este
 fill(6,5,121,84,T_GRASS);
 for(let y=0;y<MH;y++){const lc=7+Math.round(2*Math.sin(y*0.2)),rc=114+Math.round(4*Math.sin(y*0.13)+2*Math.sin(y*0.41+1));
  for(let x=0;x<MW;x++)if(x<lc||x>rc)g[at(x,y)]=T_WATER}
 for(let x=0;x<MW;x++){const tc=5+Math.round(1.5*Math.sin(x*0.17));for(let y=0;y<tc;y++)g[at(x,y)]=T_WATER}
 for(let y=17;y<=29;y++){const bx=100+Math.round(3*Math.sin(y*0.8));fill(bx,y,MW-1,y,T_WATER)}
 fill(88,32,114,54,T_GRASS); // península del museo
 fill(88,70,120,88,T_GRASS); // muelle del puerto
 for(let y=85;y<=91;y++){const a=34+(y-85)*2+Math.round(Math.sin(y)*1.5),b=86-(y-85)*2+Math.round(Math.cos(y*1.3)*1.5);for(let x=a;x<=b;x++){g[at(x,y)]=T_GRASS;pt[at(x,y)]=2}} // playa
 // bosques
 const tree=(x,y)=>{if(inb(x,y)&&g[at(x,y)]===T_GRASS)g[at(x,y)]=T_TREE};
 for(let y=5;y<=21;y++)for(let x=6;x<=40;x++)if(rnd()<0.9)tree(x,y);
 for(let y=5;y<=15;y++)for(let x=70;x<=121;x++)if(rnd()<0.88)tree(x,y);
 // avenidas y plazas pavimentadas
 pat(56,12,61,84,3);pat(8,40,100,44,3);pat(32,14,92,18,3);pat(26,14,29,52,3);pat(52,37,65,47,3);
 pat(10,52,38,80,3);pat(39,60,55,64,3);pat(90,34,112,52,3);pat(62,76,92,80,3);pat(92,74,118,86,3);
 pat(74,27,77,39,3);pat(44,28,47,39,3);pat(34,30,36,39,3);
 // edificios
 bld(68,19,14,8,'hall',true);bld(40,21,10,7,'clinic',true);bld(31,24,8,6,'inn',true);
 bld(11,24,7,5,'house',true);bld(11,33,7,5,'house',true);
 bld(70,47,9,6,'shop',true);bld(40,48,10,7,'inn',true);bld(80,58,15,8,'store',true);
 bld(66,67,8,5,'house',true);bld(76,67,8,5,'house',true);bld(96,35,12,8,'museum',true);
 bld(57,40,4,4,'fountain');bld(103,78,4,4,'fountain');
 for(const sy of[56,64,72])for(const sx of[13,32])bld(sx,sy,5,3,'stall'); // mercado
 // cercas: museo y mercado (con entradas)
 const setF=(x,y)=>{if(inb(x,y)&&(g[at(x,y)]===T_GRASS||g[at(x,y)]===T_BUSH))g[at(x,y)]=T_FENCE};
 const fence=(x0,y0,x1,y1)=>{for(let x=x0;x<=x1;x++){setF(x,y0);setF(x,y1)}for(let y=y0;y<=y1;y++){setF(x0,y);setF(x1,y)}};
 fence(90,34,112,52);fill(90,39,90,45,T_GRASS);
 fence(9,51,39,81);fill(26,51,29,51,T_GRASS);fill(39,60,39,64,T_GRASS);
 // carteles
 for(const[x,y]of[[38,45],[25,46],[90,33],[67,36],[53,36],[85,78]])if(inb(x,y)&&g[at(x,y)]===T_GRASS)g[at(x,y)]=T_SIGN;
 // árboles sueltos y pasto alto (solo sobre césped sin pavimento)
 for(let i=0;i<110;i++){const cx=8+(rnd()*110|0),cy=18+(rnd()*66|0),n=1+(rnd()*3|0);
  for(let j=0;j<n;j++){const x=cx+(rnd()*3|0)-1,y=cy+(rnd()*3|0)-1;if(inb(x,y)&&g[at(x,y)]===T_GRASS&&!pt[at(x,y)])g[at(x,y)]=T_TREE}}
 for(let i=0;i<30;i++){const cx=8+(rnd()*110|0),cy=18+(rnd()*66|0),rx=3+(rnd()*5|0),ry=2+(rnd()*3|0);
  for(let y=cy-ry;y<=cy+ry;y++)for(let x=cx-rx;x<=cx+rx;x++){const dx=(x-cx)/rx,dy=(y-cy)/ry;if(dx*dx+dy*dy<=1&&inb(x,y)&&g[at(x,y)]===T_GRASS&&!pt[at(x,y)]&&rnd()<0.9)g[at(x,y)]=T_BUSH}}
 // zona inicial despejada (el jugador empieza en el centro del mapa)
 for(let y=48-5;y<=48+5;y++)for(let x=64-5;x<=64+5;x++)if(Math.hypot(x-64,y-48)<5&&inb(x,y)&&(g[at(x,y)]===T_TREE||g[at(x,y)]===T_SIGN))g[at(x,y)]=T_GRASS;
 return{g,pt,bl};
}
let {g:MAP,pt:PATCH,bl:BL}=genMap();
function mk(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));return c}
const circ=(x,X,Y,r,col)=>{x.fillStyle=col;x.beginPath();x.arc(X,Y,r,0,7);x.fill()};
const lcg=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
const bladeSprite=(seed,w,h,n,minY,len0,len1)=>mk(w,h,x=>{const r=lcg(seed),cols=['#2a6f53','#37856a','#5fb391','#86cfa9'];x.lineCap='round';x.lineWidth=2; // pastitos sueltos (capa con transparencia)
 for(let i=0;i<n;i++){const bx=1+r()*(w-2),by=minY+r()*(h-minY),len=len0+r()*(len1-len0),lean=(r()-0.5)*6;x.strokeStyle=cols[(r()*cols.length)|0];x.beginPath();x.moveTo(bx,by);x.lineTo(bx+lean,by-len);x.stroke()}});
const mkTree=v=>mk(96,96,x=>{x.scale(2,2); // arbol al doble de resolucion, con sombra y luz desde arriba a la izquierda; 3 variantes de verde y copa
 const C=[['#1f5a3b','#2f7f55','#44a06a','#7fcf9a','#235c3e'],['#1c5744','#2b7a62','#3e9a80','#79cdb1','#215b49'],['#2b6733','#3d8c45','#61b056','#a5dc86','#2f6e39']][v];
 const L=[[[15,21,9],[31,19,9],[23,32,9],[33,30,6],[14,30,6]],[[17,18,9],[31,22,8],[19,31,9],[32,32,6],[24,13,7]],[[14,24,8],[29,16,9],[30,29,8],[20,32,7],[22,18,9]]][v];
 x.fillStyle='rgba(8,38,28,.3)';x.beginPath();x.ellipse(27,31,19,16,0,0,7);x.fill();
 circ(x,24,24,20,C[0]);circ(x,23.5,23,17.5,C[1]);
 for(const[a,b,r]of L)circ(x,a+1.5,b+2,r,C[4]);
 for(const[a,b,r]of L)circ(x,a,b,r-0.5,C[1]);
 for(const[a,b,r]of L)circ(x,a-1.8,b-2.4,r*0.62,C[2]);
 circ(x,L[0][0]-3,L[0][1]-3,3.2,C[3]);circ(x,L[1][0]-2,L[1][1]-3,2.4,C[3])});
const SP={
 tuft:mk(32,32,x=>{x.lineCap='round';x.lineWidth=2;for(const[bx,by,l,c]of[[8,21,-2,'#3f8f70'],[11,21,0,'#6fbf9e'],[14,21,2,'#3f8f70'],[19,11,-2,'#3f8f70'],[22,11,0,'#6fbf9e'],[25,11,2,'#3f8f70']]){x.strokeStyle=c;x.beginPath();x.moveTo(bx,by);x.lineTo(bx+l,by-7-(bx%3));x.stroke()}}),
 bush:mk(32,32,x=>{const g=x.createLinearGradient(0,0,0,32);g.addColorStop(0,'#44926f');g.addColorStop(1,'#39805f');x.fillStyle=g;x.fillRect(0,0,32,32)}),
 bladeV:[bladeSprite(11,32,32,16,12,6,13),bladeSprite(23,32,32,16,12,6,13),bladeSprite(37,32,32,16,12,6,13)],
 fringeV:[bladeSprite(5,32,10,7,6,5,10),bladeSprite(17,32,10,7,6,5,10),bladeSprite(29,32,10,7,6,5,10)],
 blobD:mk(48,48,x=>{const g=x.createRadialGradient(24,24,0,24,24,24);g.addColorStop(0,'rgba(25,85,65,1)');g.addColorStop(1,'rgba(25,85,65,0)');x.fillStyle=g;x.fillRect(0,0,48,48)}),
 blobL:mk(48,48,x=>{const g=x.createRadialGradient(24,24,0,24,24,24);g.addColorStop(0,'rgba(255,255,225,1)');g.addColorStop(1,'rgba(255,255,225,0)');x.fillStyle=g;x.fillRect(0,0,48,48)}),
 blobB:mk(48,48,x=>{const g=x.createRadialGradient(24,24,0,24,24,24);g.addColorStop(0,'rgba(140,110,60,1)');g.addColorStop(1,'rgba(140,110,60,0)');x.fillStyle=g;x.fillRect(0,0,48,48)}),
 cloud:mk(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(8,30,50,1)');g.addColorStop(1,'rgba(8,30,50,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}),
  treeV:[mkTree(0),mkTree(1),mkTree(2)],
  tree:mk(40,40,x=>{circ(x,20,20,20,'#24613f');circ(x,19,18,16,'#34865a');circ(x,26,25,7,'#2b7249');circ(x,15,13,8,'#4aa571')}),
 ledge:mk(32,32,x=>{x.fillStyle='#4d3a3d';x.fillRect(0,14,32,16);x.fillStyle='#8a6a68';x.fillRect(0,6,32,16);
  x.fillStyle='#b08c86';x.fillRect(0,6,32,4);x.fillStyle='#6b4f50';x.fillRect(6,13,5,4);x.fillRect(20,16,6,4)}),
 sign:mk(32,32,x=>{x.fillStyle='#6a4b30';x.fillRect(14,17,4,13);x.fillStyle='#e8e4d8';x.fillRect(5,4,22,15);
  x.strokeStyle='#8a8576';x.lineWidth=2;x.strokeRect(5,4,22,15);x.fillStyle='#8a8576';x.fillRect(9,8,14,2);x.fillRect(9,12,9,2)})
};
const MM_PALETTES={
 green:{col:['#5aa889','#3f8f70','#24613f','#8a6a68','#e8e4d8','#2a63c8','#b0584f','#d9d4c4'],pc:['#5aa889','#75c0a2','#e6d6a2','#b8b2c8','#8e949c']},
 violet:{col:['#40345f','#5d477b','#282348','#615477','#e0d5f2','#344b9c','#7d527e','#aaa0c5'],pc:['#40345f','#8f73b6','#cfb2b8','#aaa0c5']},
};
const buildMM=(G,P,palette=MM_PALETTES.green)=>mk(MW,MH,x=>{const col=palette.col,pc=palette.pc;
 for(let y=0;y<MH;y++)for(let i=0;i<MW;i++){const t=G[y*MW+i];x.fillStyle=t===0?pc[P[y*MW+i]]||pc[1]:col[t];x.fillRect(i,y,1,1)}});
let MM=buildMM(MAP,PATCH);
function solidAt(x,y){const tx=Math.floor(x/TS),ty=Math.floor(y/TS);return tx<0||ty<0||tx>=MW||ty>=MH||isSolid(MAP[ty*MW+tx])}
function freeSpot(x,y,r){return!(solidAt(x,y)||solidAt(x-r,y)||solidAt(x+r,y)||solidAt(x,y-r)||solidAt(x,y+r))}
function pushOut(e){ // circulo vs tiles solidos (arbustos NO colisionan)
 const r=e.r,x0=Math.floor((e.x-r)/TS),x1=Math.floor((e.x+r)/TS),y0=Math.floor((e.y-r)/TS),y1=Math.floor((e.y+r)/TS);
 for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){
  if(tx<0||ty<0||tx>=MW||ty>=MH||!isSolid(MAP[ty*MW+tx]))continue;
  const rx=tx*TS,ry=ty*TS,cx=Math.max(rx,Math.min(e.x,rx+TS)),cy=Math.max(ry,Math.min(e.y,ry+TS));
  const dx=e.x-cx,dy=e.y-cy,d2=dx*dx+dy*dy;
  if(d2>=r*r)continue;
  if(d2>0.0001){const d=Math.sqrt(d2),k=(r-d)/d;e.x+=dx*k;e.y+=dy*k}
  else{const l=e.x-rx,rr=rx+TS-e.x,t=e.y-ry,b=ry+TS-e.y,m=Math.min(l,rr,t,b);
   if(m===l)e.x=rx-r;else if(m===rr)e.x=rx+TS+r;else if(m===t)e.y=ry-r;else e.y=ry+r}
 }
}
