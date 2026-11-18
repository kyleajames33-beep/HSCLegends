// Canvas 2D renderer for Reactor Clash, shared by practice, student and projector views.
// The observatory uses an overhead map with upright, foot-anchored operatives.
import { isLaunchTerminal, DRONE_HP, terminalLocked, BASES, BOSS_HP, MAX_ENERGY, PLAYER_R, REACTOR_R, TERMINAL_RANGE, TILE, WALLS, WORLD_H, WORLD_W, type Boss, type ClashState, type Minion, type Orb, type Player, type Rect, type Team, type Terminal } from '@/lib/clash/sim';

export const TEAM_COLOR: Record<Team, string> = { blue: '#2f7bea', orange: '#ff6a2b' };
export type Fx = { x: number; y: number; r: number; life: number; color: string; kind?: 'ring' | 'spark' | 'pulse' };
export type Cam = { x: number; y: number; scale: number };
type Sprites = Record<string, HTMLImageElement>;
const staticLayers = new WeakMap<Sprites, { layer: HTMLCanvasElement; loaded: number }>();
const isBorder = (w: Rect) => w.w === WORLD_W || w.h === WORLD_H;
const PLANTERS = WALLS.filter(w => !isBorder(w));
const PLANTER_RISE = 28; // Raised leaves overhang the north edge of the collision footprint.
const INK = '#0e1020';
// Each frame in the two-team atlas has its hip centre at mid-width and boots at the bottom.
const FRAME_W = 144, FRAME_H = 160;
const FIGURE_H = 74, FIGURE_W = FIGURE_H * FRAME_W / FRAME_H;
const WALK_CYCLE_DISTANCE = 88; // World pixels per complete left/right stride.

const A = '/art/arena';
const SPRITES: Record<string, string> = {
  court: `${A}/observatory/courtyard.webp`, parapet: `${A}/observatory/parapet.webp`,
  planterWide: `${A}/observatory/planter-wide.webp`, planterTall: `${A}/observatory/planter-tall.webp`,
  crew: `${A}/observatory/operatives.webp`, crewVertical: `${A}/observatory/operatives-vertical.webp`,
  console: `${A}/observatory/console.webp`, orrery: `${A}/observatory/orrery.webp`,
  drone: `${A}/observatory/survey-drone.webp`,
  orb: `${A}/objects/energy-pickup.webp`,
  shot: `${A}/fx/neutraliser-projectile.webp`, spark: `${A}/fx/hit-spark.webp`, pulse: `${A}/fx/capture-pulse-ring.webp`,
};

export type ClashSubject = 'biology' | 'chemistry' | 'physics' | 'maths-standard' | 'maths-advanced' | 'maths-ext1';
export const CLASH_SUBJECTS: ClashSubject[] = ['biology', 'chemistry', 'physics', 'maths-standard', 'maths-advanced', 'maths-ext1'];
export const isClashSubject = (v: unknown): v is ClashSubject => typeof v === 'string' && (CLASH_SUBJECTS as string[]).includes(v);
const artName = (s: ClashSubject) => (s === 'maths-ext1' ? 'maths-extension-1' : s);

/** Preload sprites (boss and minions match the match's subject); shapes are drawn until each loads. */
export function loadSprites(subject: ClashSubject = 'chemistry'): Record<string, HTMLImageElement> {
  const n = artName(subject);
  const all: Record<string, string> = {
    ...SPRITES,
    minion: `${A}/minions/${n}-minion.webp`, bossTop: `${A}/boss/${n}-boss-topdown.webp`,
    boss: `/art/bosses/${n}-boss-idle.webp`, bossHurt: `/art/bosses/${n}-boss-hurt.webp`,
  };
  const out: Record<string, HTMLImageElement> = {};
  for (const [k, src] of Object.entries(all)) { const img = new Image(); img.src = src; out[k] = img; }
  return out;
}
const ready = (img: HTMLImageElement | undefined): img is HTMLImageElement => !!img && img.complete && img.naturalWidth > 0;

/** Camera that follows a point (player view) or fits the whole map (projector view). */
export function followCam(cam: Cam, canvas: HTMLCanvasElement, focus: { x: number; y: number } | null, viewTilesW = 22) {
  if (!focus) {
    cam.scale = Math.min(canvas.width / WORLD_W, canvas.height / WORLD_H);
    cam.x = WORLD_W / 2; cam.y = WORLD_H / 2;
    return;
  }
  cam.scale = canvas.width / (viewTilesW * TILE);
  const halfW = canvas.width / 2 / cam.scale, halfH = canvas.height / 2 / cam.scale;
  cam.x = halfW * 2 > WORLD_W ? WORLD_W / 2 : Math.max(halfW, Math.min(WORLD_W - halfW, focus.x));
  cam.y = halfH * 2 > WORLD_H ? WORLD_H / 2 : Math.max(halfH, Math.min(WORLD_H - halfH, focus.y));
}

// Per-entity motion memory for walk cycles and facing (renderer-only, not game state).
const motion = new Map<string, { x: number; y: number; stride: number; moving: number; heading: number }>();
function track(id: string, x: number, y: number, dt: number, aim = 0) {
  const m = motion.get(id);
  if (!m) { const fresh = { x, y, stride: 0, moving: 0, heading: 0 }; motion.set(id, fresh); return fresh; }
  const dx = x - m.x, dy = y - m.y;
  const d = Math.hypot(dx, dy);
  if (d > 0.25 && d < 80) {
    // Rewind the current phase when retreating. A sideways strafe keeps stepping forward.
    const retreating = dx * Math.cos(aim) + dy * Math.sin(aim) < -0.5 * d;
    m.stride = (m.stride + WALK_CYCLE_DISTANCE + (retreating ? -d : d)) % WALK_CYCLE_DISTANCE;
    m.moving = 0.15; m.heading = Math.atan2(dy, dx);
  } else m.moving = Math.max(0, m.moving - dt);
  m.x = x; m.y = y;
  return m;
}

function drawRotated(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, size: number, angle: number) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.drawImage(img, -size / 2, -size / 2, size, size); ctx.restore();
}

/** Cache the courtyard, perimeter and ground shadows. Raised cover is drawn with the actors. */
function staticLayer(img: Sprites): HTMLCanvasElement {
  const loaded = Number(ready(img.court)) + Number(ready(img.parapet));
  const cached = staticLayers.get(img);
  if (cached && cached.loaded === loaded) return cached.layer;
  const layer = document.createElement('canvas');
  layer.width = WORLD_W; layer.height = WORLD_H;
  const c = layer.getContext('2d')!;
  c.fillStyle = '#e7bf84';
  c.fillRect(0, 0, WORLD_W, WORLD_H);
  // Register the painted compass with the core, which sits at the centre of its map cell.
  if (ready(img.court)) c.drawImage(img.court, TILE / 2, TILE / 2, WORLD_W, WORLD_H);

  // Team-coloured enamel inlays follow the stonework into the two arrival bays.
  for (const team of ['blue', 'orange'] as const) {
    const b = BASES[team], blue = team === 'blue';
    c.save();
    c.translate(blue ? b.x : b.x + b.w, b.y + b.h / 2);
    c.scale(blue ? 1 : -1, 1);
    c.beginPath(); c.ellipse(0, 0, b.w, b.h / 2, 0, -Math.PI / 2, Math.PI / 2);
    c.closePath(); c.fillStyle = blue ? '#2459a824' : '#bc411b28'; c.fill();
    c.strokeStyle = blue ? '#30699a' : '#a94724'; c.lineWidth = 4; c.stroke();
    c.beginPath(); c.ellipse(0, 0, b.w - 7, b.h / 2 - 6, 0, -Math.PI / 2, Math.PI / 2);
    c.strokeStyle = '#ffe3ab'; c.lineWidth = 2; c.stroke();
    c.restore();
  }

  for (const w of WALLS) {
    const horizontal = w.w > w.h;
    c.fillStyle = '#5f392c40'; c.fillRect(w.x + 3, w.y + 5, w.w, w.h);
    if (!isBorder(w)) continue;
    if (ready(img.parapet)) {
      c.save();
      c.translate(w.x + w.w / 2, w.y + w.h / 2);
      // Turn the detailed face towards the court on all four sides.
      c.rotate(horizontal ? (w.y === 0 ? 0 : Math.PI) : (w.x === 0 ? -Math.PI / 2 : Math.PI / 2));
      const length = Math.max(w.w, w.h), pieces = Math.round(length / (6 * TILE));
      for (let i = 0; i < pieces; i++) {
        c.drawImage(img.parapet, -length / 2 + i * length / pieces, -TILE / 2, length / pieces, TILE);
      }
      c.restore();
    } else {
      c.fillStyle = '#a45938'; c.fillRect(w.x, w.y, w.w, w.h);
    }
  }
  staticLayers.set(img, { layer, loaded });
  return layer;
}

export function draw(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, g: ClashState, cam: Cam,
  effects: Fx[], img: Record<string, HTMLImageElement>, dt: number, now: number, meId: string | null) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#07080f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(cam.scale, 0, 0, cam.scale, canvas.width / 2 - cam.x * cam.scale, canvas.height / 2 - cam.y * cam.scale);
  ctx.imageSmoothingEnabled = true;

  // Floor, bases, walls
  ctx.drawImage(staticLayer(img), 0, 0);

  // Capture rings stay on the floor. Fixture bodies share the actors' depth order.
  const grounded = PLANTERS.map(w => ({ depth: w.y + w.h, paint: () => drawPlanter(w) }));
  for (const r of g.reactors) {
    ctx.fillStyle = r.owner ? (r.owner === 'blue' ? 'rgba(47,123,234,.14)' : 'rgba(255,106,43,.14)') : 'rgba(154,156,192,.06)';
    ctx.beginPath(); ctx.arc(r.x, r.y, REACTOR_R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(31,49,69,.55)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.stroke(); ctx.setLineDash([]);
    if (r.control !== 0) {
      ctx.strokeStyle = r.control < 0 ? TEAM_COLOR.blue : TEAM_COLOR.orange;
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(r.x, r.y, REACTOR_R - 4, -Math.PI / 2, -Math.PI / 2 + Math.abs(r.control) * Math.PI * 2); ctx.stroke();
    }
    const baseY = r.y + 26;
    grounded.push({ depth: baseY, paint: () => {
      const pulse = r.owner ? 1 + 0.025 * Math.sin(now / 250) : 1;
      if (ready(img.orrery)) {
        const h = 91 * pulse, w = h * img.orrery.naturalWidth / img.orrery.naturalHeight;
        ctx.drawImage(img.orrery, r.x - w / 2, baseY - h, w, h);
      } else { ctx.fillStyle = r.owner ? TEAM_COLOR[r.owner] : '#9a9cc0'; ctx.beginPath(); ctx.arc(r.x, r.y, 20, 0, Math.PI * 2); ctx.fill(); }
    } });
  }

  // Terminals
  const me = meId ? g.players[meId] : undefined;
  let prompt: Terminal | undefined;
  for (const term of g.terminals) {
    if (isLaunchTerminal(g.droneRun, term.id)) {
      ctx.save();
      ctx.beginPath(); ctx.ellipse(term.x, term.y + 8, 36, 18, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#543218'; ctx.lineWidth = 6; ctx.stroke();
      ctx.strokeStyle = '#ffd569'; ctx.lineWidth = 3; ctx.stroke();
      ctx.textAlign = 'center'; ctx.font = 'bold 12px system-ui';
      ctx.fillStyle = INK; ctx.fillRect(term.x - 29, term.y + 27, 58, 17);
      ctx.fillStyle = '#ffe69e'; ctx.fillText('LAUNCH', term.x, term.y + 40);
      ctx.restore();
    }
    const locked = !!me && terminalLocked(g, me, term.id);
    const near = me?.alive && !locked && Math.hypot(me.x - term.x, me.y - term.y) <= TERMINAL_RANGE;
    if (near && !me.answering) prompt = term;
    const baseY = term.y + 16;
    grounded.push({ depth: baseY, paint: () => {
      const sprite = img.console;
      ctx.save();
      if (near) { ctx.shadowColor = '#20dbce'; ctx.shadowBlur = 24; }
      if (locked) ctx.globalAlpha = 0.5;
      if (ready(sprite)) ctx.drawImage(sprite, term.x - 18, baseY - 61, 36, 61);
      else { ctx.fillStyle = locked ? '#3a3d5c' : '#6e5bff'; ctx.fillRect(term.x - 17, term.y - 17, 34, 34); }
      ctx.restore();
    } });
  }

  function drawPlanter(w: Rect) {
    const sprite = w.w > w.h ? img.planterWide : img.planterTall;
    if (ready(sprite)) ctx.drawImage(sprite, w.x, w.y - PLANTER_RISE, w.w, w.h + PLANTER_RISE);
    else { ctx.fillStyle = '#2e6253'; ctx.fillRect(w.x, w.y, w.w, w.h); }
  }

  // Energy orbs
  function drawOrb(o: Orb) {
    const bob = Math.sin(now / 200 + o.id) * 3;
    if (ready(img.orb)) ctx.drawImage(img.orb, o.x - 16, o.y - 16 + bob, 32, 32);
    else { ctx.fillStyle = '#f2b530'; ctx.beginPath(); ctx.arc(o.x, o.y + bob, 8, 0, Math.PI * 2); ctx.fill(); }
  }

  // Minions (face the reactor they are heading for)
  function drawMinion(m: Minion) {
    const target = g.reactors.filter(r => r.owner).sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y))[0] ?? g.reactors[1];
    const angle = Math.atan2(target.y - m.y, target.x - m.x) + Math.PI / 2;
    if (ready(img.minion)) drawRotated(ctx, img.minion, m.x, m.y, 44, angle);
    else { ctx.fillStyle = '#ff6a2b'; ctx.beginPath(); ctx.arc(m.x, m.y, 14, 0, Math.PI * 2); ctx.fill(); }
    if (m.hp < 2) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(m.x, m.y, 22, 0, Math.PI * 2); ctx.stroke(); }
  }

  // Boss
  function drawBoss(b: Boss) {
    const hurt = b.hp < BOSS_HP / 2;
    const pic = hurt ? img.bossHurt : img.boss;
    const mb = track('__boss', b.x, b.y, dt);
    ctx.save();
    ctx.shadowColor = '#f2f2fa'; ctx.shadowBlur = hurt ? 18 + 12 * Math.sin(now / 90) : 30;
    if (ready(img.bossTop)) drawRotated(ctx, img.bossTop, b.x, b.y, 150, mb.heading + Math.PI / 2);
    else if (ready(pic)) ctx.drawImage(pic, b.x - 70, b.y - 80, 140, 140);
    else { ctx.fillStyle = '#ff6a2b'; ctx.beginPath(); ctx.arc(b.x, b.y, 44, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    const left = Math.max(0, (b.pulseAt - g.t) / 3.5);
    ctx.strokeStyle = `rgba(255,106,43,${0.15 + (1 - left) * 0.5})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(b.x, b.y, 110, 0, Math.PI * 2); ctx.stroke();
  }

  function drawPlayer(p: Player) {
    const feet = p.y + PLAYER_R;
    const terminal = p.answering ? g.terminals.find(t => t.id === p.answering) : undefined;
    const aim = terminal ? Math.atan2(terminal.y - p.y, terminal.x - p.x) : p.aim;
    const motion = track(p.id, p.x, p.y, dt, aim);

    // The shoe shadow grounds the upright figure. Keep the energy meter below the boots.
    ctx.beginPath(); ctx.ellipse(p.x, feet - 2, 18, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#36241f65'; ctx.fill();
    ctx.strokeStyle = TEAM_COLOR[p.team]; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(p.x, feet, 21, 8, 0, 0, Math.PI);
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
    if (p.energy > 0) {
      ctx.beginPath(); ctx.ellipse(p.x, feet, 21, 8, 0, 0, Math.PI * p.energy / MAX_ENERGY);
      ctx.strokeStyle = '#ffcb4b'; ctx.lineWidth = 2; ctx.stroke();
    }

    const vertical = !p.answering && Math.abs(Math.sin(aim)) > Math.SQRT1_2 && ready(img.crewVertical);
    const atlas = vertical ? img.crewVertical : img.crew;
    if (ready(atlas)) {
      const beat = Math.floor(4 * motion.stride / WALK_CYCLE_DISTANCE);
      let frame = 0;
      if (p.answering) frame = 3; // The profile atlas includes the tablet pose.
      else if (motion.moving > 0) frame = 1 + (vertical ? beat : beat % 2);
      const team = p.team === 'blue' ? 0 : 1;
      const row = vertical ? team * 2 + Number(Math.sin(aim) > 0) : team;
      ctx.save(); ctx.translate(p.x, feet);
      if (!vertical && Math.cos(aim) < 0) ctx.scale(-1, 1);
      ctx.drawImage(atlas, frame * FRAME_W, row * FRAME_H, FRAME_W, FRAME_H,
        -FIGURE_W / 2, -FIGURE_H, FIGURE_W, FIGURE_H);
      ctx.restore();
    } else {
      ctx.fillStyle = TEAM_COLOR[p.team]; ctx.beginPath(); ctx.arc(p.x, p.y, PLAYER_R, 0, Math.PI * 2); ctx.fill();
    }
    // The scanner sight shows the actual shot direction even when aiming straight up or down.
    if (!p.answering) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(aim);
      ctx.beginPath(); ctx.moveTo(28, -2.5); ctx.lineTo(34, 0); ctx.lineTo(28, 2.5); ctx.closePath();
      ctx.fillStyle = TEAM_COLOR[p.team]; ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }

  function drawLabel(p: Player, mine: boolean) {
    const feet = p.y + PLAYER_R;
    ctx.textAlign = 'center';
    if (mine) {
      const label = p.answering ? 'YOU · ANSWERING' : 'YOU';
      ctx.font = '900 13px system-ui';
      const half = Math.ceil(ctx.measureText(label).width / 2) + 8;
      // At the north edge, put the pointer below the player, clear of the scoreboard.
      const side = p.y < 3 * TILE ? 1 : -1;
      const edge = side > 0 ? feet + 18 : feet - FIGURE_H - 8;
      const back = edge + side * 17;
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(p.x - half, back); ctx.lineTo(p.x + half, back);
      ctx.lineTo(p.x + half, edge); ctx.lineTo(p.x + 6, edge); ctx.lineTo(p.x, edge - side * 8);
      ctx.lineTo(p.x - 6, edge); ctx.lineTo(p.x - half, edge); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.fillText(label, p.x, Math.max(edge, back) - 4);
    } else {
      const name = p.answering ? `${p.name} · answering` : p.name;
      ctx.font = '700 15px system-ui'; ctx.lineJoin = 'round';
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeText(name, p.x, feet - FIGURE_H - 4);
      ctx.fillStyle = '#ffffff'; ctx.fillText(name, p.x, feet - FIGURE_H - 4);
    }
  }
  for (const o of g.orbs) grounded.push({ depth: o.y, paint: () => drawOrb(o) });
  for (const m of g.minions) grounded.push({ depth: m.y + 12, paint: () => drawMinion(m) });
  const boss = g.boss;
  if (boss) grounded.push({ depth: boss.y, paint: () => drawBoss(boss) });

  const players = Object.values(g.players).filter(p => p.alive);
  // Stable sorting draws the local body last only when two operatives have the same depth.
  for (const p of players) {
    if (p.id !== meId) grounded.push({ depth: p.y + PLAYER_R, paint: () => drawPlayer(p) });
  }
  if (me?.alive) grounded.push({ depth: me.y + PLAYER_R, paint: () => drawPlayer(me) });
  grounded.sort((a, b) => a.depth - b.depth);
  for (const item of grounded) item.paint();

  // Shots
  for (const sh of g.shots) {
    const angle = Math.atan2(sh.vy, sh.vx) + Math.PI / 2;
    ctx.save(); ctx.shadowColor = TEAM_COLOR[sh.team]; ctx.shadowBlur = 14;
    if (ready(img.shot)) drawRotated(ctx, img.shot, sh.x, sh.y, 34, angle);
    else { ctx.strokeStyle = TEAM_COLOR[sh.team]; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.lineTo(sh.x - sh.vx * 0.03, sh.y - sh.vy * 0.03); ctx.stroke(); }
    ctx.restore();
  }

  // Effects
  for (const e of effects) {
    e.life -= dt * 1.6; e.r += dt * 120;
    ctx.globalAlpha = Math.max(0, e.life);
    const sprite = e.kind === 'spark' ? img.spark : e.kind === 'pulse' ? img.pulse : undefined;
    if (ready(sprite)) { const sz = e.kind === 'pulse' ? e.r * 2 + 40 : 56; ctx.drawImage(sprite, e.x - sz / 2, e.y - sz / 2, sz, sz); }
    else { ctx.strokeStyle = e.color; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.stroke(); }
  }
  ctx.globalAlpha = 1;

  // The drone flies over cover. The rotor centre matches the shot hit area.
  const drone = g.droneRun;
  if (drone?.phase === 'flight') {
    ctx.save();
    const { x, y } = drone;
    ctx.fillStyle = 'rgba(35,27,25,.26)';
    ctx.beginPath(); ctx.ellipse(x, y + 18, 19, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = TEAM_COLOR[drone.team]; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, y, 28, 21, 0, 0, Math.PI * 2); ctx.stroke();
    if (ready(img.drone)) ctx.drawImage(img.drone, x - 26, y - 22, 52, 44);
    else { ctx.fillStyle = '#ffe598'; ctx.fillRect(x - 12, y - 8, 24, 16); }
    for (let i = 0; i < DRONE_HP; i++) {
      const left = x - 16 + i * 11;
      ctx.fillStyle = INK; ctx.fillRect(left, y - 32, 10, 6);
      if (i < drone.hp) { ctx.fillStyle = TEAM_COLOR[drone.team]; ctx.fillRect(left + 1, y - 31, 8, 4); }
    }
    ctx.restore();
  }
  for (const r of g.reactors) {
    ctx.fillStyle = INK; ctx.font = '800 13px system-ui'; ctx.textAlign = 'center';
    const labelY = r.y + REACTOR_R + 16;
    const title = r.owner ? `${r.id} · ${r.owner}` : r.id;
    ctx.fillText(title.toUpperCase(), r.x, labelY > WORLD_H - TILE ? r.y - REACTOR_R - 8 : labelY);
  }
  if (prompt && me) {
    // Put the key on the open side of the console, clear of the local pointer.
    const x = prompt.x + (me.x < prompt.x ? 30 : -30);
    ctx.font = '900 13px system-ui'; ctx.textAlign = 'center';
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeText('E', x, prompt.y - 30);
    ctx.fillStyle = '#fff'; ctx.fillText('E', x, prompt.y - 30);
  }
  for (const p of players) {
    if (p.id !== meId) drawLabel(p, false);
  }
  if (me?.alive) drawLabel(me, true);
  for (let i = effects.length - 1; i >= 0; i--) if (effects[i].life <= 0) effects.splice(i, 1);
}
