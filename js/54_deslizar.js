// ---- DESLIZAR CON EL DEDO las listas de la Tienda y del Bestiario (celular/tablet) ----
// En los menús un toque era un clic inmediato; en estas dos listas se espera a soltar: si el dedo se movió, desplaza; si no, elige.
// Fase de captura, para llegar antes que los controles de js/02.
let dz=null;
const dzClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function dzLista(x,y){ // qué lista con scroll hay bajo el dedo
 if(scene!=='menu'||setOpen||layEdit||recOpen||playOpen||achOpen)return null;
 if(shopOpen){
  if(slotOp||rouOp||bjOp||chestOp||fragOp||shopItems().length<=shopVis())return null;
  const R=SHOP_ROW_R(shopTop);if(x<R.x||x>R.x+R.w||y<R.y-8||y>R.y+shopVis()*88)return null;
  return{paso:88,mover(d){const v=shopVis();shopTop=dzClamp(shopTop+d,0,shopItems().length-v);shopSel=dzClamp(shopSel,shopTop,shopTop+v-1)}}}
 if(besOpen){
  if(x<BES_LIST.x||x>BES_LIST.x+276||y<BES_LIST.y||y>BES_LIST.y+BES_VIS*BES_RH||besList().length<=BES_VIS)return null;
  return{paso:BES_RH,mover(d){besTop=dzClamp(besTop+d,0,besList().length-BES_VIS);besSel=dzClamp(besSel,besTop,besTop+BES_VIS-1)}}}
 return null;
}
const dzStop=e=>{e.preventDefault();e.stopImmediatePropagation()};
addEventListener('touchstart',e=>{
 if(e.target!==cv||dz)return;
 const t=e.changedTouches[0],[x,y]=tPt(t),L=dzLista(x,y);if(!L)return;
 dzStop(e);dz={L,id:t.identifier,y0:y,y,movio:false};
},{capture:true,passive:false});
addEventListener('touchmove',e=>{
 if(!dz)return;const t=[...e.changedTouches].find(q=>q.identifier===dz.id);if(!t)return;
 dzStop(e);const y=tPt(t)[1];
 if(!dz.movio){if(Math.abs(y-dz.y0)<14)return;dz.movio=true}
 const n=Math.trunc((dz.y-y)/dz.L.paso); // dedo hacia arriba = bajar en la lista
 if(n){dz.L.mover(n);dz.y-=n*dz.L.paso}
},{capture:true,passive:false});
function dzFin(e){
 if(!dz)return;const t=[...e.changedTouches].find(q=>q.identifier===dz.id);if(!t)return;
 dzStop(e);const toque=!dz.movio&&e.type==='touchend';dz=null;
 if(toque){ptr(t.clientX,t.clientY);menuClick()}
}
addEventListener('touchend',dzFin,{capture:true,passive:false});addEventListener('touchcancel',dzFin,{capture:true,passive:false});
