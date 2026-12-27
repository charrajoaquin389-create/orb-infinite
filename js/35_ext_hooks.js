// ---- EXT: puente de habilidades [1] añadidas en módulos aparte (js/36 Emilia · js/37 Itadori · js/38 Barbablanca · js/39 Osario) ----
// Cada módulo se registra con XH.upd/und/ovr/hud/rst/inv.push(fn). Solo hay UNA línea de enganche por sitio en el código viejo:
//   js/03 update  → xhUpdate(dt)  (junto a updateUndyne) · js/03 hurtPlayer → if(xhInvuln())return
//   js/01 reset() → xhReset()      · js/07 draw → xhUnder() (tras sjDrawUnder), xhOver() (tras drawUndyne) y xhHud() (junto a drawUnHud)
// Cargar PRIMERO (justo tras js/00): js/11 llama a reset() al terminar de cargar y reset() llama a xhReset(). Los módulos js/36..39 van al final.
const XH={upd:[],und:[],ovr:[],hud:[],rst:[],inv:[]};
function xhUpdate(dt){if(tsActive())return;for(const f of XH.upd)f(dt)}
function xhUnder(){for(const f of XH.und)f()}
function xhOver(){for(const f of XH.ovr)f()}
function xhHud(){for(const f of XH.hud)f()}
function xhReset(){for(const f of XH.rst)f()}
function xhInvuln(){for(const f of XH.inv)if(f())return true;return false}
const xhMx=()=>mouse.x+cam.x,xhMy=()=>mouse.y+cam.y; // cursor en coordenadas de mundo
const xhAlive=e=>!!(e&&e.health&&e.health.alive&&!e.exploded&&!e.vn);
function xhHit(e,d,col){ // daño de habilidad: pasa por mkHealth (cartas, buffs, jefes) y muestra el número
 if(!xhAlive(e))return 0;const r=e.health.damage(d);if(r>0)addDmg(e.x,e.y,r,col||'#ffe066');return r}
function xhPush(e,vx,vy,t){if(e.t&&e.t.boss)return;e.kvx=vx;e.kvy=vy;e.kt=Math.max(e.kt||0,t)} // empuje del juego (js/03: e.kt/e.kvx/e.kvy, con paredes)
function xhStun(e,s){if(e.t&&e.t.boss)return;e.stun=Math.max(e.stun||0,s)} // aturdido: freezeMul (js/04) lo deja quieto y vibra al dibujarse
const XH_NOMBRE={pulse:'ESPEJO',itadori:'AGARRE',barbablanca:'SISMO',osario:'HUESOS'}; // nombre del botón táctil
function xhChip(label,left,max,col){ // casilla "[1] …" de habilidad con enfriamiento (misma posición y estilo que la de Sukuna)
 if(cfg.touch){drawAbBtn(0,label||XH_NOMBRE[charId]||'HAB',Math.max(0,left),max,col||'#fff',!!label);return} // en el celu es un botón que se toca
 const bx=W/2-282,by=H-52,rdy=left<=0;ctx.save();ctx.fillStyle='rgba(10,12,18,.8)';ctx.fillRect(bx,by,76,26);
 if(!rdy){ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(bx,by,76*(1-left/max),26)}
 ctx.strokeStyle=rdy?(col||'#fff'):'#667';ctx.lineWidth=2;ctx.strokeRect(bx,by,76,26);
 ctx.fillStyle=rdy?'#fff':'#99a';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillText('[1] '+(label||(rdy?'LISTO':Math.ceil(left)+'s')),bx+38,by+13);ctx.restore()}

// ---- Registro de personajes nuevos: cada uno vive en su archivo y llama a regChar(id,{datos,arma,init,update,draw,hud,orb,info}) ----
const CH_EXT={};
function regChar(id,m){
 CH_EXT[id]=m;CHARS[id]=m.datos;if(!KEYS.includes(id))KEYS.push(id);WN[id]=m.arma;
 const mio=()=>charId===id&&player&&player.ext;
 XH.rst.push(()=>{if(charId===id&&player)player.ext=m.init()});
 XH.upd.push(dt=>{if(mio()&&player.health.alive)m.update(dt)});
 XH.ovr.push(()=>{if(mio())m.draw()});
 XH.hud.push(()=>{if(mio())m.hud()});
}
