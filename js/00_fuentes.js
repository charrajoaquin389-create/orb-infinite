// ---- FUENTES: Bungee para títulos / banners / números de daño y Nunito para menús y textos ----
// Se carga ANTES que todo (index.html). El resto del juego sigue escribiendo 'bold 14px system-ui':
// aquí se intercepta ctx.font y se traduce a la fuente buena, así no hay que tocar cada llamada.
// Las fuentes vienen de assets/fonts/ (offline, ver LEEME.txt) o de Google Fonts (index.html), con respaldo Impact / system-ui.
const FONT_TITLE="'OA Titulo','Bungee','Impact',system-ui,sans-serif";
const FONT_BODY="'OA Cuerpo','Nunito',system-ui,sans-serif";
(function(){
 const proto=CanvasRenderingContext2D.prototype,desc=Object.getOwnPropertyDescriptor(proto,'font');
 if(!desc||!desc.set)return;
 const cache=new Map();let bungeeOk=false;
 function chkBungee(){let ok=false;try{for(const f of document.fonts)if(/Bungee|OA Titulo/.test(f.family)&&f.status==='loaded'){ok=true;break}}catch(e){}if(ok!==bungeeOk){bungeeOk=ok;cache.clear()}}
 try{if(document.fonts){document.fonts.addEventListener('loadingdone',chkBungee);document.fonts.ready.then(chkBungee)}}catch(e){}
 const BUNGEE_SCALE=0.86; // Bungee es más ancha que system-ui: se reduce un poco para que los textos sigan cabiendo en sus cajas
 function map(s){
  if(typeof s!=='string'||s.indexOf('system-ui')<0)return s; // solo se traducen las fuentes por defecto del juego
  let r=cache.get(s);if(r)return r;
  const it=/\bitalic\b/.test(s),wm=s.match(/\b(bold|[1-9]00)\b/),w=wm?(wm[1]==='bold'?700:+wm[1]):400,sm=s.match(/(\d+(?:\.\d+)?)px/),sz=sm?+sm[1]:16;
  // Bungee: cursivas, pesos 800+ y negritas grandes (títulos, banners, cifras grandes). Nunito: todo lo demás (etiquetas, descripciones, HUD pequeño).
  const title=(it&&sz>=14)||(w>=800&&sz>=16)||(w>=700&&sz>=24);
  // Con Bungee cargada va sin peso (solo existe en regular; un 'bold' la deformaría). Si no cargó, el respaldo (Impact/system-ui) sí va en negrita.
  r=title?(bungeeOk?'':'bold ')+(Math.round(sz*BUNGEE_SCALE*10)/10)+'px '+FONT_TITLE:(w>=800?'900':w>=700?'800':'600')+' '+sz+'px '+FONT_BODY;
  cache.set(s,r);return r;
 }
 Object.defineProperty(proto,'font',{get:desc.get,set(v){desc.set.call(this,map(v))},configurable:true,enumerable:desc.enumerable});
 // precarga: el canvas no dispara la descarga hasta que pinta, y así evitamos el primer frame con la fuente de respaldo
 try{if(document.fonts&&document.fonts.load){document.fonts.load('26px Bungee').catch(()=>{});document.fonts.load('900 14px Nunito').catch(()=>{});document.fonts.load('600 14px Nunito').catch(()=>{});document.fonts.load('26px "OA Titulo"').catch(()=>{})}}catch(e){}
})();
