// ============================================================================
// EMILIA [1] REFLEJO GLACIAL  (js/32_reflejo_glacial.js)
// Espejo de hielo en la posición del cursor. Bloquea proyectiles enemigos y,
// al romperse, libera fragmentos en todas direcciones.
//
// Cargar DESPUÉS de js/04 (donde vive Emilia) y antes del bucle de js/11.
// Todos los números están en RG. Lo único que hay que revisar es RG_API.
// ============================================================================

// ---- Números ---------------------------------------------------------------
const RG = {
  cd: 7,              // enfriamiento (s)
  range: 420,         // distancia máxima desde el jugador al espejo
  hp: 120,            // vida del espejo (cada proyectil bloqueado resta su daño)
  life: 8,            // duración máxima (s)
  halfW: 46,          // medio ancho del panel
  halfT: 9,           // medio grosor
  shatterOnExpire: false, // true = también estalla al acabarse el tiempo
  fragMin: 8,         // fragmentos mínimos al romperse
  fragMax: 16,        // tope de fragmentos
  fragPerDmg: 15,     // +1 fragmento por cada N de daño absorbido
  fragDmg: 14,        // daño por fragmento
  fragSpd: 520,       // velocidad de fragmento (px/s)
  fragLife: 0.9,      // vida de fragmento (s)
  fragR: 6,           // radio de colisión del fragmento
  defaultBulletDmg: 10 // si el proyectil enemigo no trae daño
};

// ---- Capa de adaptación (ajustar a los nombres reales del juego) -----------
// Cada función devuelve lo que el módulo necesita. Si algo se llama distinto
// en tu código, cambiá SOLO esta tabla.
const RG_API = {
  player:  () => player,                                  // {x, y}
  cursor:  () => ({ x: mouse.wx, y: mouse.wy }),          // cursor en coords de MUNDO
  bullets: () => enemyBullets,                            // array de balas enemigas {x,y,r?,dmg?}
  kill:    (b) => { b.dead = true; b.hp = 0; },           // eliminar una bala enemiga
  enemies: () => enemies,                                 // array de enemigos {x,y,r?}
  hurt:    (e, d) => { addDmg && addDmg(e.x, e.y, d); e.health.damage(d); }, // daño a un enemigo
  sfx:     (n) => { /* sfxTone(...) si querés sonido */ }
};

// ---- Estado ----------------------------------------------------------------
const rg = { m: null, cd: 0, frags: [], parts: [], t: 0 };

function rgReset() { rg.m = null; rg.cd = 0; rg.frags.length = 0; rg.parts.length = 0; }
function rgCdFrac() { return Math.max(0, rg.cd / RG.cd); } // 0 = lista (para el HUD)

// ---- Lanzar ----------------------------------------------------------------
function rgCast() {
  if (rg.cd > 0) return false;
  const p = RG_API.player(), c = RG_API.cursor();
  let dx = c.x - p.x, dy = c.y - p.y, d = Math.hypot(dx, dy) || 1;
  if (d > RG.range) { dx *= RG.range / d; dy *= RG.range / d; d = RG.range; }
  const x = p.x + dx, y = p.y + dy;
  if (rg.m) rgShatter(rg.m);                 // recastear rompe el anterior
  rg.m = {
    x, y,
    ang: Math.atan2(p.y - y, p.x - x),       // la cara mira hacia Emilia
    hp: RG.hp, max: RG.hp, t: 0, life: RG.life,
    absorbed: 0, flash: 0, grow: 0
  };
  rg.cd = RG.cd;
  rgBurst(x, y, 14, 140, '#bfefff');
  RG_API.sfx('cast');
  return true;
}

// ---- Rotura ----------------------------------------------------------------
function rgShatter(m) {
  const n = Math.min(RG.fragMax, RG.fragMin + Math.floor(m.absorbed / RG.fragPerDmg));
  const off = Math.random() * Math.PI * 2;
  for (let i = 0; i < n; i++) {
    const a = off + (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
    const s = RG.fragSpd * (0.85 + Math.random() * 0.3);
    rg.frags.push({
      x: m.x, y: m.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
      a, life: RG.fragLife, hit: new Set()
    });
  }
  rgBurst(m.x, m.y, 26, 260, '#e8fbff');
  RG_API.sfx('shatter');
  if (rg.m === m) rg.m = null;
}

function rgBurst(x, y, n, spd, col) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = spd * (0.3 + Math.random() * 0.7);
    rg.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.35 + Math.random() * 0.3, max: 0.65, col });
  }
}

// ---- Update (llamar desde update() de js/03 con dt en segundos) -------------
function rgUpdate(dt) {
  rg.t += dt;
  if (rg.cd > 0) rg.cd = Math.max(0, rg.cd - dt);
  const m = rg.m;

  if (m) {
    m.t += dt; m.grow = Math.min(1, m.grow + dt * 6); m.flash = Math.max(0, m.flash - dt * 4);
    const cs = Math.cos(m.ang), sn = Math.sin(m.ang);
    for (const b of RG_API.bullets()) {
      if (b.dead) continue;
      // pasar la bala al espacio local del panel (rect orientado)
      const rx = b.x - m.x, ry = b.y - m.y;
      const lx = rx * cs + ry * sn, ly = -rx * sn + ry * cs;
      const br = b.r || 4;
      if (Math.abs(lx) < RG.halfT + br && Math.abs(ly) < RG.halfW + br) {
        const dmg = b.dmg || b.damage || RG.defaultBulletDmg;
        RG_API.kill(b);
        m.hp -= dmg; m.absorbed += dmg; m.flash = 1;
        rgBurst(b.x, b.y, 6, 120, '#ffffff');
      }
    }
    if (m.hp <= 0) rgShatter(m);
    else if (m.t >= m.life) {
      if (RG.shatterOnExpire) rgShatter(m);
      else { rgBurst(m.x, m.y, 12, 80, '#bfefff'); rg.m = null; }
    }
  }

  // fragmentos
  const en = RG_API.enemies();
  for (let i = rg.frags.length - 1; i >= 0; i--) {
    const f = rg.frags[i];
    f.x += f.vx * dt; f.y += f.vy * dt; f.life -= dt;
    for (const e of en) {
      if (!e || e.dead || f.hit.has(e)) continue;
      const r = (e.r || e.rad || 14) + RG.fragR;
      if ((e.x - f.x) ** 2 + (e.y - f.y) ** 2 < r * r) {
        f.hit.add(e); RG_API.hurt(e, RG.fragDmg);
        rgBurst(f.x, f.y, 4, 100, '#dff6ff'); f.life = 0; break; // se rompe al impactar
      }
    }
    if (f.life <= 0) rg.frags.splice(i, 1);
  }

  for (let i = rg.parts.length - 1; i >= 0; i--) {
    const q = rg.parts[i];
    q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.92; q.vy *= 0.92; q.life -= dt;
    if (q.life <= 0) rg.parts.splice(i, 1);
  }
}

// ---- Dibujo (llamar dentro de la transformación de cámara, js/07) -----------
function rgDraw(ctx) {
  const m = rg.m;
  if (m) {
    const k = m.hp / m.max, W = RG.halfW * m.grow, T = RG.halfT;
    const fade = Math.min(1, (m.life - m.t) / 1.2);           // se apaga al final
    ctx.save();
    ctx.translate(m.x, m.y); ctx.rotate(m.ang + Math.PI / 2); // panel horizontal en local
    ctx.globalAlpha = 0.35 + 0.65 * fade;

    // halo
    ctx.shadowColor = '#7fdcff'; ctx.shadowBlur = 18 + m.flash * 20;
    // cuerpo de hielo
    const g = ctx.createLinearGradient(-W, 0, W, 0);
    g.addColorStop(0, '#6fcfff'); g.addColorStop(0.5, '#e9fbff'); g.addColorStop(1, '#8fdcff');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-W, -T * 0.6); ctx.lineTo(-W * 0.8, -T); ctx.lineTo(W * 0.8, -T);
    ctx.lineTo(W, -T * 0.6); ctx.lineTo(W, T * 0.6); ctx.lineTo(W * 0.8, T);
    ctx.lineTo(-W * 0.8, T); ctx.lineTo(-W, T * 0.6); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;

    // reflejo que barre el espejo
    const sw = ((rg.t * 0.7) % 1) * (W * 2.6) - W * 1.3;
    ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.transform(1, 0, -0.5, 1, 0, 0);
    ctx.fillRect(sw, -T, W * 0.18, T * 2);
    ctx.restore();

    // borde + flash al recibir impactos
    ctx.strokeStyle = m.flash > 0 ? '#ffffff' : '#c9f1ff'; ctx.lineWidth = 2; ctx.stroke();

    // grietas: más a medida que baja la vida
    ctx.strokeStyle = 'rgba(30,90,140,0.75)'; ctx.lineWidth = 1.2;
    const cracks = Math.floor((1 - k) * 6);
    for (let i = 0; i < cracks; i++) {
      const cx = -W * 0.7 + (i / 6) * W * 1.4 + ((i * 37) % 7) - 3;
      ctx.beginPath(); ctx.moveTo(cx, -T); ctx.lineTo(cx + 5, -2); ctx.lineTo(cx - 4, 3); ctx.lineTo(cx + 3, T); ctx.stroke();
    }
    ctx.restore();

    // barrita de vida mínima
    ctx.save(); ctx.translate(m.x, m.y - RG.halfW - 14);
    ctx.fillStyle = 'rgba(0,20,40,0.55)'; ctx.fillRect(-18, 0, 36, 4);
    ctx.fillStyle = '#9fe6ff'; ctx.fillRect(-18, 0, 36 * k, 4);
    ctx.restore();
  }

  // fragmentos: astillas con estela
  for (const f of rg.frags) {
    const a = Math.min(1, f.life / 0.25);
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a); ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(160,225,255,0.35)'; ctx.fillRect(-22, -1.5, 22, 3);
    ctx.fillStyle = '#eafcff'; ctx.shadowColor = '#7fdcff'; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-3, -4); ctx.lineTo(-1, 0); ctx.lineTo(-3, 4); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // partículas de escarcha
  for (const q of rg.parts) {
    ctx.globalAlpha = Math.max(0, q.life / q.max); ctx.fillStyle = q.col;
    ctx.fillRect(q.x - 1.5, q.y - 1.5, 3, 3);
  }
  ctx.globalAlpha = 1;
}
