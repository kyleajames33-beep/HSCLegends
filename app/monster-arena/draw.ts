import {
  activeVent, BEACON_INTERVAL, BRISTLE_DELAY, BRISTLE_RADIUS, BURROW_RADIUS, BURROW_TRAVEL, BURROW_WINDUP, BURST_RADIUS, CAPSULE_PULSE_RADIUS, CAPSULE_WINDUP, CHANNEL_HALF_WIDTH, currentDirection,
  CINDER_INTERVAL, CINDER_RADIUS, CINDER_WINDUP, companionPosition, COMPANIONS, COMPANION_PULSE_ANIMATION, DART_FAN, ENEMIES, heatGateRegions,
  HEIGHT, isBoss, isUnderground, MEDIC_RANGE, MEDIC_WINDUP, NEEDLER_WINDUP, pulseRadius, RAM_AIR_TIME, RAM_RADIUS, RAM_WINDUP, SENTRY_BEAM_REACH, SENTRY_BEAM_WIDTH, SENTRY_WINDUP, SKITTER_DASH_SECONDS, SKITTER_DASH_SPEED, SKITTER_WINDUP,
  MINE_ARMED_TIME, POOL_RADIUS, PRISM_ECHO_DELAY, PRISM_WINDUP, REFLECT_WINDUP, RELAY_RANGE, SAMPLE_PADS, SAMPLE_RADIUS, SKIMMER_REACH, SKIMMER_WINDUP, skimmerRippleRadius,
  SNARE_RADIUS, SNARE_WINDUP, SURVEY_RADIUS, SURVEY_SECONDS, SURVEY_ZONE, surgeRegions, SWEEP_HALF_WIDTH, TETHER_HALF_WIDTH, TETHER_REACH, TETHER_WINDUP, THERMAL_VENTS, TIDAL_CHANNELS, WELL_DURATION,
  WEAPONS, WIDTH, type Arena, type ArenaMap, type Enemy, type Hazard, type Point,
} from './game';

const COMPANION_ROWS = { spore: 1, shell: 2, bastion: 3 } as const;
const ENEMY_ROWS = { drifter: 0, skitter: 1, capsule: 2, sentry: 3 } as const;
const HEAVY_ROWS = { bulwark: 0, colony: 1, kiln: 2 } as const;
const REINFORCEMENT_ROWS = { needler: 0, medic: 1, ram: 2 } as const;
const ELITE_ROWS = { lineweaver: 0, bristleback: 1, mirrorwing: 2 } as const;

const SPECIALIST_ROWS = { burrower: 0, cinderwing: 1, tetherjaw: 2 } as const;

export function createPainter(context: CanvasRenderingContext2D, map: ArenaMap, solo: boolean) {
  const floor = loadImage(`/monster-arena/${map}.webp`);
  const companions = loadImage('/monster-arena/companions.webp');
  const light = loadImage('/monster-arena/enemies.webp');
  const heavy = loadImage('/monster-arena/heavyweights.webp');
  const reinforcements = solo ? loadImage('/monster-arena/reinforcements.webp') : null;
  const tidal = map === 'tidal' ? loadImage('/monster-arena/tidal-sprites.webp') : null;
  const elites = solo ? loadImage('/monster-arena/elites.webp') : null;
  const specialists = solo ? loadImage('/monster-arena/specialists.webp') : null;
  const assets = [floor, companions, light, heavy, reinforcements, tidal, elites, specialists];
  const fallback = document.createElement('canvas');
  fallback.width = WIDTH;
  fallback.height = HEIGHT;
  const background = fallback.getContext('2d');
  if (background) {
    if (map === 'tidal') {
      background.fillStyle = '#becbc5';
      background.fillRect(0, 0, WIDTH, HEIGHT);
    } else (map === 'thermal' ? paintThermalBackdrop : paintBackdrop)(background);
  }

  let stillFrame: { arena: Arena; phase: Arena['phase']; artReady: number } | null = null;
  return (arena: Arena) => {
    const artReady = assets.reduce((mask, art, index) =>
      art?.naturalWidth ? mask | 1 << index : mask, 0);
    if (arena.phase === 'playing') stillFrame = null;
    else {
      if (stillFrame?.arena === arena && stillFrame.phase === arena.phase && stillFrame.artReady === artReady) return;
      stillFrame = { arena, phase: arena.phase, artReady };
    }
    if (floor.naturalWidth) {
      context.drawImage(floor, 0, 0, WIDTH, HEIGHT);
      if (map === 'thermal') paintThermalGrates(context);
    } else context.drawImage(fallback, 0, 0);

    if (map === 'tidal') paintCurrents(context, arena.elapsed);
    paintTrial(context, arena.trial);
    paintVent(context, arena);
    if (arena.hazard) paintHazard(context, arena.hazard);
    paintCompanionPulse(context, arena);
    paintZones(context, arena);
    paintSupport(context, arena.support);
    paintFieldItems(context, arena);
    for (const enemy of arena.enemies) paintEnemyAttack(context, enemy);
    const pet = companionPosition(arena);
    for (const enemy of arena.enemies) {
      if (!isUnderground(enemy)) paintFooting(context, enemy, ENEMIES[enemy.kind].radius, 0.23, (enemy.frost ?? 0) > arena.elapsed);
    }
    paintFooting(context, pet, 16, 0.24);
    paintFooting(context, arena.player, 21, 0.3);
    for (const enemy of arena.enemies) {
      if (isUnderground(enemy)) continue;
      const { colour, radius, health } = ENEMIES[enemy.kind];
      const frame = Math.floor(arena.elapsed * (enemy.kind === 'skitter' ? 12 : 7) + enemy.x * 0.02) % 4;
      const attack = enemy.attack;
      const facing = attack?.kind === 'brace' || attack?.kind === 'reflect' || attack?.kind === 'tether'
        ? Math.sign(attack.heading.x) : Math.sign(arena.player.x - enemy.x);
      if (isBoss(enemy.kind)) {
        const pose = arena.hazard ? arena.hazard.time >= arena.hazard.windup ? 3 : 2 : frame % 2;
        const drawn = enemy.kind === 'tideback'
          ? tidal && paintSprite(context, tidal, 2, 0, pose, enemy, 129, facing)
          : paintSprite(context, heavy, 3, HEAVY_ROWS[enemy.kind], pose, enemy, 124, facing);
        if (!drawn) {
          paintCell(context, enemy, radius, colour, 12, arena.elapsed);
        }
      } else {
        const kind = enemy.kind;
        let drawn: boolean;
        if (kind === 'skimmer') {
          drawn = tidal !== null && paintSprite(context, tidal, 2, 1, frame, enemy, radius * 3.9, facing);
        } else if (kind === 'lineweaver' || kind === 'bristleback' || kind === 'mirrorwing') {
          const pose = attack?.kind === 'snare' ? (attack.time >= SNARE_WINDUP * 0.65 ? 3 : 2)
            : attack?.kind === 'reflect' ? (attack.time >= REFLECT_WINDUP ? 3 : 2)
              : kind === 'bristleback' ? frame : frame % 2;
          drawn = elites !== null && paintSprite(context, elites, 3, ELITE_ROWS[kind], pose, enemy, radius * 3.6, facing);
        } else if (kind === 'burrower' || kind === 'cinderwing' || kind === 'tetherjaw') {
          const pose = attack?.kind === 'burrow' ? (attack.time < BURROW_WINDUP ? 2 : 3)
            : attack?.kind === 'cinders' ? (attack.time < CINDER_WINDUP ? 2 : 3)
              : attack?.kind === 'tether' ? (attack.time < TETHER_WINDUP ? 2 : 3) : frame % 2;
          drawn = specialists !== null && paintSprite(context, specialists, 3, SPECIALIST_ROWS[kind], pose, enemy, radius * 3.6, facing);
        } else if (kind === 'bulwark') {
          drawn = paintSprite(context, heavy, 3, HEAVY_ROWS.bulwark, frame, enemy, radius * 3.2, facing);
        } else if (kind === 'needler' || kind === 'medic' || kind === 'ram') {
          const leap = enemy.attack?.kind === 'leap' ? enemy.attack.time : 0;
          const lift = Math.max(0, Math.min(1, (leap - RAM_WINDUP) / RAM_AIR_TIME));
          const point = { x: enemy.x, y: enemy.y - Math.sin(lift * Math.PI) * 38 };
          drawn = reinforcements !== null && paintSprite(context, reinforcements, 3, REINFORCEMENT_ROWS[kind], frame, point, radius * 3.4, facing);
        } else drawn = paintSprite(context, light, 4, ENEMY_ROWS[kind], frame, enemy, radius * 3.35, facing);
        if (!drawn) paintCell(context, enemy, radius, enemy.hit ? '#fffbe8' : colour, 0, arena.elapsed);
      }

      if ((enemy.brittleUntil ?? 0) > arena.elapsed) {
        context.fillStyle = '#9cd1d9';
        context.strokeStyle = '#264b5c';
        context.lineWidth = 2.5;
        context.beginPath();
        context.moveTo(enemy.x, enemy.y - radius - 29);
        context.lineTo(enemy.x + 6, enemy.y - radius - 21);
        context.lineTo(enemy.x, enemy.y - radius - 15);
        context.lineTo(enemy.x - 6, enemy.y - radius - 21);
        context.closePath();
        context.fill();
        context.stroke();
      }
      if (enemy.health < health && !isBoss(enemy.kind)) {
        context.fillStyle = '#0b1627';
        context.fillRect(enemy.x - radius, enemy.y - radius - 11, radius * 2, 4);
        context.fillStyle = colour;
        context.fillRect(enemy.x - radius, enemy.y - radius - 11, radius * 2 * enemy.health / health, 4);
      }
    }

    const companion = COMPANIONS[arena.companion];
    const weaponId = arena.options.weapon ?? 'spore';
    const weapon = WEAPONS[weaponId];
    paintPrism(context, arena.prism);
    const trail = weaponId === 'lance' ? 31 : 15;
    for (const spore of arena.spores) {
      context.strokeStyle = '#233451';
      context.lineWidth = 6;
      context.beginPath();
      context.moveTo(spore.x - spore.velocity.x * trail, spore.y - spore.velocity.y * trail);
      context.lineTo(spore.x, spore.y);
      context.stroke();
      context.strokeStyle = spore.disc?.returning && arena.upgrades.includes('tune-disc') ? '#fcad79' : weapon.colour;
      context.lineWidth = weaponId === 'scatter' ? 3 : 4;
      context.beginPath();
      context.moveTo(spore.x - spore.velocity.x * trail, spore.y - spore.velocity.y * trail);
      context.lineTo(spore.x, spore.y);
      context.stroke();
      if (spore.disc) {
        context.lineWidth = 3;
        circle(context, spore, 12);
        context.strokeStyle = '#fff4c9';
        circle(context, spore, 6);
      } else circle(context, spore, weapon.radius * 0.73, weapon.colour);
    }
    for (const shot of arena.enemyShots ?? []) {
      context.strokeStyle = shot.reflected ? '#4c3d96' : '#952e6b';
      context.lineWidth = 4;
      context.beginPath();
      context.moveTo(shot.x - shot.velocity.x * 17, shot.y - shot.velocity.y * 17);
      context.lineTo(shot.x, shot.y);
      context.stroke();
      circle(context, shot, 5, shot.reflected ? '#eee1ff' : '#ffd8ed');
    }
    for (const arc of arena.arcs ?? []) {
      context.globalAlpha = arc.time / 0.15;
      context.strokeStyle = '#f3d8ff';
      context.lineWidth = 4;
      context.beginPath();
      context.moveTo(arc.from.x, arc.from.y);
      context.lineTo((arc.from.x + arc.to.x) / 2 + 9, (arc.from.y + arc.to.y) / 2 - 11);
      context.lineTo(arc.to.x, arc.to.y);
      context.stroke();
    }
    context.globalAlpha = 1;
    for (const impact of arena.impacts) {
      context.globalAlpha = 1 - impact.age / 0.26;
      context.strokeStyle = impact.colour;
      context.lineWidth = 3;
      circle(context, impact, impact.radius ? impact.radius * (0.52 + impact.age * 1.8) : 8 + impact.age * 110);
    }
    context.globalAlpha = 1;
    if (arena.shockwave > 0) {
      context.globalAlpha = arena.shockwave / 0.35;
      context.strokeStyle = companion.colour;
      context.lineWidth = 5;
      circle(context, arena.player, 20 + (1 - arena.shockwave / 0.35) * 113);
      context.globalAlpha = 1;
    }
    const step = Math.floor(arena.elapsed * 9) % 4;
    if (!paintSprite(context, companions, 4, COMPANION_ROWS[arena.companion], step, pet, 51, arena.facing)) {
      paintCompanion(context, pet, arena);
    }
    if (arena.shield || arena.shieldCharge) {
      context.strokeStyle = companion.colour;
      context.lineWidth = arena.shield ? 5 : 3;
      context.beginPath();
      context.arc(arena.player.x, arena.player.y, 30, -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * (arena.shield ? 1 : arena.shieldCharge / 5));
      context.stroke();
    }
    if (arena.pulseGuard > 0) {
      context.strokeStyle = '#ffeac0';
      context.lineWidth = 3;
      circle(context, arena.player, 37);
    }
    if (arena.dash) {
      context.strokeStyle = '#a4efff90';
      context.lineWidth = 16;
      context.beginPath();
      context.moveTo(arena.player.x - arena.dash.x * 46, arena.player.y - arena.dash.y * 46);
      context.lineTo(arena.player.x, arena.player.y);
      context.stroke();
    }
    context.globalAlpha = arena.protection > 0 || arena.dash ? 0.72 : 1;
    context.strokeStyle = '#233331';
    context.lineWidth = 5;
    scoutReticle(context, arena.player);
    context.strokeStyle = '#def7ee';
    context.lineWidth = 2;
    scoutReticle(context, arena.player);
    if (!paintSprite(context, companions, 4, 0, arena.moving ? step : 1, arena.player, 78, arena.facing)) {
      circle(context, arena.player, 16, '#e7fbff');
    }
    context.globalAlpha = 1;
  };
}

function paintFooting(ctx: CanvasRenderingContext2D, point: Point, radius: number, opacity: number, frozen = false) {
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = '#202e2d';
  ctx.beginPath();
  ctx.ellipse(point.x + radius * 0.18, point.y + radius * 0.69, radius * 0.88, radius * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
  if (frozen) {
    ctx.globalAlpha = 0.88;
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = '#315b78';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = '#d9f8ff';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function scoutReticle(ctx: CanvasRenderingContext2D, { x, y }: Point) {
  ctx.beginPath();
  ctx.moveTo(x - 19, y + 11);
  ctx.lineTo(x - 24, y + 18);
  ctx.lineTo(x - 16, y + 23);
  ctx.moveTo(x + 19, y + 11);
  ctx.lineTo(x + 24, y + 18);
  ctx.lineTo(x + 16, y + 23);
  ctx.stroke();
}

function loadImage(src: string) {
  const image = new Image();
  image.src = src;
  return image;
}

function paintSprite(
  ctx: CanvasRenderingContext2D, sheet: HTMLImageElement, rows: number, row: number, frame: number,
  point: Point, size: number, facing: number,
) {
  if (!sheet.naturalWidth) return false;
  const width = sheet.naturalWidth / 4;
  const height = sheet.naturalHeight / rows;
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.scale(facing < 0 ? -1 : 1, 1);
  ctx.drawImage(sheet, frame * width, row * height, width, height, -size / 2, -size * 0.65, size, size);
  ctx.restore();
  return true;
}

function circle(ctx: CanvasRenderingContext2D, point: Point, radius: number, fill?: string) {
  ctx.beginPath();
  ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  } else {
    ctx.stroke();
  }
}

function paintBackdrop(ctx: CanvasRenderingContext2D) {
  const centre = { x: WIDTH / 2, y: HEIGHT / 2 };
  const gradient = ctx.createRadialGradient(centre.x, centre.y, 60, centre.x, centre.y, 525);
  gradient.addColorStop(0, '#e3e2d7');
  gradient.addColorStop(0.65, '#ced0c2');
  gradient.addColorStop(1, '#99aaa0');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.strokeStyle = '#80c3bd12';
  ctx.lineWidth = 1;
  for (let x = 0; x <= WIDTH; x += 30) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, HEIGHT);
    ctx.stroke();
  }
  for (let y = 0; y <= HEIGHT; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WIDTH, y);
    ctx.stroke();
  }

  ctx.strokeStyle = '#84e5c524';
  for (const radius of [125, 220, 278, 282]) circle(ctx, centre, radius);
  for (let i = 0; i < 60; i++) {
    const angle = i / 60 * Math.PI * 2;
    const edge = i % 5 === 0 ? 267 : 272;
    ctx.beginPath();
    ctx.moveTo(centre.x + Math.cos(angle) * edge, centre.y + Math.sin(angle) * edge);
    ctx.lineTo(centre.x + Math.cos(angle) * 278, centre.y + Math.sin(angle) * 278);
    ctx.stroke();
  }

  for (let i = 0; i < 105; i++) {
    const point = { x: (i * 137) % WIDTH, y: (i * 107) % HEIGHT };
    circle(ctx, point, 0.8 + i % 4 * 0.65, i % 11 ? '#a6e9c923' : '#a6e9c955');
  }
}

function paintThermalBackdrop(ctx: CanvasRenderingContext2D) {
  const gradient = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  gradient.addColorStop(0, '#d7c0a3');
  gradient.addColorStop(1, '#b9947b');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Keep the floor low-contrast so telegraphs stay legible on small screens.
  ctx.strokeStyle = '#f7ab8024';
  ctx.lineWidth = 1;
  for (let y = 0; y < HEIGHT; y += 42) {
    for (let x = (y / 42 % 2) * -42; x < WIDTH; x += 84) ctx.strokeRect(x, y, 84, 42);
  }
  ctx.strokeStyle = '#ffb5784a';
  ctx.lineWidth = 3;
  ctx.strokeRect(27, 27, WIDTH - 54, HEIGHT - 54);
  paintThermalGrates(ctx);
}

function paintThermalGrates(ctx: CanvasRenderingContext2D) {
  for (const vent of THERMAL_VENTS) {
    ctx.fillStyle = '#81746b';
    ctx.fillRect(vent.x - 5, vent.y - 5, vent.width + 10, vent.height + 10);
    ctx.fillStyle = '#293031';
    ctx.fillRect(vent.x, vent.y, vent.width, vent.height);
    ctx.strokeStyle = '#ad8a71';
    ctx.lineWidth = 2;
    ctx.strokeRect(vent.x, vent.y, vent.width, vent.height);
    for (let y = vent.y + 11; y < vent.y + vent.height - 7; y += 11) {
      ctx.fillStyle = '#565456';
      ctx.fillRect(vent.x + 8, y, vent.width - 16, 4);
      ctx.fillStyle = '#766359';
      ctx.fillRect(vent.x + 8, y, vent.width - 16, 1);
    }
  }
}

function paintVent(ctx: CanvasRenderingContext2D, arena: Arena) {
  const vent = activeVent(arena);
  if (!vent) return;
  const { x, y, width, height } = THERMAL_VENTS[vent.index];
  ctx.save();
  ctx.strokeStyle = vent.firing ? '#ffe6ac' : '#ffbf77';
  ctx.fillStyle = vent.firing ? '#ff914e9c' : '#f59a6033';
  ctx.lineWidth = vent.firing ? 4 : 2;
  ctx.setLineDash(vent.firing ? [] : [7, 5]);
  ctx.fillRect(x, y, width, height);
  ctx.strokeRect(x, y, width, height);
  if (!vent.firing) {
    ctx.fillStyle = '#ffc585a0';
    ctx.fillRect(x, y + height - 5, width * vent.progress, 5);
  }
  ctx.restore();
}

function paintCompanionPulse(ctx: CanvasRenderingContext2D, arena: Arena) {
  const pulse = arena.pulseEffect;
  const showRange = arena.phase === 'playing' && arena.wave === 1 && !arena.pulseUsed;
  if (!pulse && !showRange) return;

  ctx.save();
  ctx.strokeStyle = { spore: '#316a45', shell: '#245d8c', bastion: '#89561a' }[arena.companion];
  if (pulse) {
    const strength = pulse.remaining / COMPANION_PULSE_ANIMATION;
    ctx.globalAlpha = strength;
    ctx.lineWidth = 7;
    const radius = pulse.radius * (1 - strength * strength * 0.8);
    circle(ctx, pulse, radius);
    ctx.globalAlpha = strength * 0.35;
    ctx.lineWidth = 2;
    circle(ctx, pulse, pulse.radius);
  } else {
    ctx.globalAlpha = 0.52;
    ctx.setLineDash([9, 8]);
    ctx.lineWidth = 2;
    circle(ctx, arena.player, pulseRadius(arena));
  }
  ctx.restore();
}

function paintCurrents(ctx: CanvasRenderingContext2D, elapsed: number) {
  ctx.save();
  for (const [index, y] of TIDAL_CHANNELS.entries()) {
    const heading = currentDirection(elapsed, index);
    ctx.fillStyle = '#19779930';
    ctx.fillRect(0, y - CHANNEL_HALF_WIDTH, WIDTH, CHANNEL_HALF_WIDTH * 2);
    ctx.beginPath();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (let x = 29; x < WIDTH; x += 59) {
      ctx.moveTo(x - heading * 6, y - 6);
      ctx.lineTo(x + heading * 6, y);
      ctx.lineTo(x - heading * 6, y + 6);
    }
    ctx.strokeStyle = '#1d414d';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = '#d3f5ee';
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
  ctx.restore();
}

function paintTrial(ctx: CanvasRenderingContext2D, trial: Arena['trial']) {
  if (trial?.outcome !== 'active') return;
  ctx.save();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#3d3e91';
  ctx.fillStyle = '#26244c';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 27px system-ui';
  if (trial.kind === 'sample') {
    SAMPLE_PADS.forEach((pad, index) => {
      circle(ctx, pad, SAMPLE_RADIUS, index === trial.progress ? '#f3de8b' : '#e7eaffab');
      ctx.setLineDash(index === trial.progress ? [] : [5, 7]);
      circle(ctx, pad, SAMPLE_RADIUS);
      ctx.fillText(index < trial.progress ? '✓' : String(index + 1), pad.x, pad.y);
    });
  } else {
    circle(ctx, SURVEY_ZONE, SURVEY_RADIUS, '#d4c3f26b');
    ctx.setLineDash([8, 5]);
    circle(ctx, SURVEY_ZONE, SURVEY_RADIUS);
    ctx.setLineDash([]);
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(SURVEY_ZONE.x, SURVEY_ZONE.y, SURVEY_RADIUS, -Math.PI / 2,
      -Math.PI / 2 + 2 * Math.PI * trial.progress / SURVEY_SECONDS);
    ctx.stroke();
  }
  ctx.restore();
}

function paintPrism(ctx: CanvasRenderingContext2D, beam: Arena['prism']) {
  if (!beam) return;
  const echo = beam.echo && beam.time >= PRISM_WINDUP + 0.17;
  const fired = beam.time >= (echo ? PRISM_WINDUP + PRISM_ECHO_DELAY : PRISM_WINDUP);
  ctx.save();
  for (const heading of beam.headings) {
    ctx.save();
    ctx.translate(beam.origin.x, beam.origin.y);
    ctx.rotate(Math.atan2(heading.y, heading.x));
    ctx.fillStyle = fired ? (echo ? '#c5a7ffca' : '#f4b8ffd8') : '#9e4fd138';
    ctx.strokeStyle = fired ? '#712396' : '#5e307d';
    ctx.lineWidth = fired ? 3 : 2;
    ctx.setLineDash(fired ? [] : [7, 6]);
    ctx.fillRect(0, -beam.radius, beam.range, beam.radius * 2);
    ctx.strokeRect(0, -beam.radius, beam.range, beam.radius * 2);
    if (fired) {
      ctx.fillStyle = '#fffbff';
      ctx.fillRect(0, -2, beam.range, 4);
    }
    ctx.restore();
  }
  ctx.restore();
}

function paintWeb(ctx: CanvasRenderingContext2D, point: Point, radius: number) {
  ctx.beginPath();
  for (let arm = 0; arm < 8; arm++) {
    const angle = arm * Math.PI / 4;
    ctx.moveTo(point.x, point.y);
    ctx.lineTo(point.x + Math.cos(angle) * radius, point.y + Math.sin(angle) * radius);
  }
  ctx.stroke();
  circle(ctx, point, radius * 0.5);
}

function paintZones(ctx: CanvasRenderingContext2D, arena: Arena) {
  ctx.save();
  for (const zone of arena.zones ?? []) {
    if (zone.kind === 'snare') {
      ctx.strokeStyle = '#353f48';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.72 * Math.min(1, (3 - zone.age) * 2);
      circle(ctx, zone, SNARE_RADIUS, '#899ba0a8');
      circle(ctx, zone, SNARE_RADIUS);
      paintWeb(ctx, zone, SNARE_RADIUS);
    } else {
      ctx.globalAlpha = 1;
      const erupting = zone.age >= BRISTLE_DELAY;
      ctx.strokeStyle = '#8f3321';
      ctx.lineWidth = erupting ? 5 : 3;
      ctx.setLineDash(erupting ? [] : [7, 5]);
      circle(ctx, zone, BRISTLE_RADIUS, erupting ? '#ef9a76cc' : '#f4866157');
      circle(ctx, zone, BRISTLE_RADIUS);
      ctx.setLineDash([]);
      const radius = BRISTLE_RADIUS * Math.min(1, zone.age / BRISTLE_DELAY);
      circle(ctx, zone, radius);
      ctx.beginPath();
      for (let spoke = 0; spoke < 12; spoke++) {
        const angle = spoke * Math.PI / 6;
        ctx.moveTo(zone.x + Math.cos(angle) * radius * 0.78, zone.y + Math.sin(angle) * radius * 0.78);
        ctx.lineTo(zone.x + Math.cos(angle) * radius, zone.y + Math.sin(angle) * radius);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}

function paintSupport(ctx: CanvasRenderingContext2D, field: Arena['support']) {
  if (!field) return;
  ctx.save();
  if (field.kind === 'arc-beacon') {
    const phase = Math.max(0, (field.age - 0.24) % BEACON_INTERVAL);
    ctx.strokeStyle = '#285b69';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 8]);
    circle(ctx, field, field.radius);
    ctx.setLineDash([]);
    if (phase < 0.23 && field.discharges > 0) {
      ctx.strokeStyle = '#59a5a7';
      ctx.lineWidth = 3;
      circle(ctx, field, 18 + phase * field.radius / 0.23 * 0.86);
    }
    ctx.translate(field.x, field.y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#1d3d49';
    ctx.fillRect(-12, -12, 24, 24);
    ctx.strokeStyle = '#a0dbd7';
    ctx.strokeRect(-12, -12, 24, 24);
    ctx.fillStyle = '#a0dbd7';
    ctx.fillRect(-4, -4, 8, 8);
  } else if (field.kind === 'gravity-well') {
    const collapsing = field.age >= WELL_DURATION;
    const radius = field.radius;
    ctx.strokeStyle = '#514879';
    ctx.lineWidth = collapsing ? 5 : 2;
    circle(ctx, field, radius, collapsing ? '#b6acc5a1' : '#9f8aba3a');
    circle(ctx, field, radius);
    circle(ctx, field, collapsing ? (field.age - WELL_DURATION) * radius / 0.29 : 16);
    if (!collapsing) {
      ctx.translate(field.x, field.y);
      const sweep = (field.age * 0.95) % 1;
      const offset = radius * (1 - sweep * 0.78);
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        ctx.moveTo(offset, -6);
        ctx.lineTo(Math.max(0, offset - 10), 0);
        ctx.lineTo(offset, 6);
        ctx.rotate(Math.PI / 4);
      }
      ctx.stroke();
    }
  } else {
    const edge = field.radius * DART_FAN;
    ctx.globalAlpha = Math.max(0, 1 - field.age / 0.28);
    ctx.translate(field.x, field.y);
    ctx.rotate(Math.atan2(field.heading.y, field.heading.x));
    ctx.fillStyle = '#a8e4e2b0';
    ctx.strokeStyle = '#386a82';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(field.radius, -edge);
    ctx.lineTo(field.radius, edge);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    for (const end of [-edge * 0.68, 0, edge * 0.68]) {
      ctx.moveTo(0, 0);
      ctx.lineTo(field.radius * 0.94, end);
    }
    ctx.strokeStyle = '#ebffff';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.restore();
}

function paintFieldItems(ctx: CanvasRenderingContext2D, arena: Arena) {
  ctx.save();
  for (const cell of arena.cells ?? []) {
    ctx.globalAlpha = Math.min(1, cell.life / 2);
    const point = { x: cell.x, y: cell.y + Math.sin(arena.elapsed * 6 + cell.x) * 3 };
    circle(ctx, point, 13, '#102b39');
    ctx.strokeStyle = cell.kind === 'repair' ? '#a8efb0' : '#91e2ff';
    ctx.lineWidth = 2;
    circle(ctx, point, 13);
    ctx.beginPath();
    if (cell.kind === 'repair') {
      ctx.moveTo(point.x - 6, point.y);
      ctx.lineTo(point.x + 6, point.y);
      ctx.moveTo(point.x, point.y - 6);
      ctx.lineTo(point.x, point.y + 6);
    } else {
      ctx.moveTo(point.x + 4, point.y - 7);
      ctx.lineTo(point.x - 5, point.y + 1);
      ctx.lineTo(point.x + 4, point.y + 1);
      ctx.lineTo(point.x - 3, point.y + 7);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (arena.upgrades.includes('tune-mine')) {
    const mines = arena.devices?.filter((device) => device.kind === 'mine' && device.time <= MINE_ARMED_TIME) ?? [];
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#964e36';
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    for (const [index, mine] of mines.entries()) {
      for (const other of mines.slice(index + 1)) {
        if (Math.hypot(mine.x - other.x, mine.y - other.y) <= RELAY_RANGE) {
          ctx.moveTo(mine.x, mine.y);
          ctx.lineTo(other.x, other.y);
        }
      }
    }
    ctx.stroke();
  }
  for (const device of arena.devices ?? []) {
    ctx.strokeStyle = device.kind === 'cryo' ? '#adf0ff' : '#ffc48e';
    ctx.lineWidth = 2;
    ctx.setLineDash(device.kind === 'cryo' || device.time > MINE_ARMED_TIME ? [5, 5] : []);
    if (device.kind === 'cryo') {
      circle(ctx, device, device.radius, '#9bedff24');
      circle(ctx, device, device.radius);
      ctx.setLineDash([]);
      circle(ctx, device, 9 + 18 * (1 - device.time / 0.46));
    } else if (device.kind === 'foam') {
      ctx.save();
      ctx.globalAlpha = Math.min(0.88, device.time * 2);
      ctx.setLineDash([]);
      ctx.strokeStyle = '#476743';
      circle(ctx, device, device.radius, '#a9ca8ab3');
      circle(ctx, device, device.radius);
      ctx.clip();
      ctx.strokeStyle = '#e6f6cc9c';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      const shift = device.time * 13;
      for (let offset = -2; offset <= 2; offset++) {
        const x = device.x + offset * device.radius / 2 + shift;
        ctx.moveTo(x - device.radius * 0.6, device.y + device.radius);
        ctx.lineTo(x + device.radius * 0.6, device.y - device.radius);
      }
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.setLineDash([]);
      circle(ctx, device, 14, '#432820');
      circle(ctx, device, 14);
      circle(ctx, device, 4, device.time > MINE_ARMED_TIME ? '#ffc48e' : '#fa825c');
    }
  }
  ctx.restore();
}

function paintEnemyAttack(ctx: CanvasRenderingContext2D, enemy: Enemy) {
  const attack = enemy.attack;
  if (!attack) return;
  ctx.save();
  if (attack.kind === 'charge') {
    const reach = SKITTER_DASH_SPEED * SKITTER_DASH_SECONDS;
    const progress = attack.time / SKITTER_WINDUP;
    ctx.translate(enemy.x, enemy.y);
    ctx.rotate(Math.atan2(attack.heading.y, attack.heading.x));
    ctx.fillStyle = '#b65c182b';
    ctx.fillRect(0, -18, reach, 36);
    ctx.strokeStyle = '#995316';
    ctx.lineWidth = 3;
    ctx.setLineDash([9, 6]);
    ctx.strokeRect(0, -18, reach, 36);
    ctx.fillStyle = '#ffd27c75';
    ctx.fillRect(0, -18, reach * progress, 36);
  } else if (attack.kind === 'dash') {
    ctx.strokeStyle = '#ffd27c80';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(enemy.x - attack.heading.x * 28, enemy.y - attack.heading.y * 28);
    ctx.lineTo(enemy.x, enemy.y);
    ctx.stroke();
  } else if (attack.kind === 'beam') {
    const fired = attack.time >= SENTRY_WINDUP;
    ctx.translate(enemy.x, enemy.y);
    ctx.rotate(Math.atan2(attack.heading.y, attack.heading.x));
    ctx.fillStyle = fired ? '#b7efffba' : '#3c99cc44';
    ctx.fillRect(0, -SENTRY_BEAM_WIDTH, SENTRY_BEAM_REACH, SENTRY_BEAM_WIDTH * 2);
    ctx.strokeStyle = '#225679';
    ctx.lineWidth = fired ? 5 : 2;
    ctx.setLineDash(fired ? [] : [8, 6]);
    ctx.strokeRect(0, -SENTRY_BEAM_WIDTH, SENTRY_BEAM_REACH, SENTRY_BEAM_WIDTH * 2);
    if (!fired) {
      ctx.fillStyle = '#a6eaff80';
      ctx.fillRect(0, -3, SENTRY_BEAM_REACH * attack.time / SENTRY_WINDUP, 6);
    }
  } else if (attack.kind === 'fan' && attack.time < NEEDLER_WINDUP) {
    const angle = Math.atan2(attack.heading.y, attack.heading.x);
    ctx.strokeStyle = '#982b68';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 7]);
    for (let offset = -1; offset <= 1; offset++) {
      const aim = angle + offset * 0.27;
      ctx.beginPath();
      ctx.moveTo(enemy.x, enemy.y);
      ctx.lineTo(enemy.x + Math.cos(aim) * 245, enemy.y + Math.sin(aim) * 245);
      ctx.stroke();
    }
  } else if (attack.kind === 'mend') {
    const fired = attack.time >= MEDIC_WINDUP;
    ctx.lineWidth = fired ? 5 : 2;
    ctx.strokeStyle = '#266b4d';
    ctx.setLineDash(fired ? [] : [6, 8]);
    circle(ctx, enemy, MEDIC_RANGE, fired ? '#9affd74a' : '#9affd71c');
    circle(ctx, enemy, MEDIC_RANGE);
  } else if (attack.kind === 'leap') {
    const fired = attack.time >= RAM_WINDUP + RAM_AIR_TIME;
    ctx.lineWidth = fired ? 5 : 2;
    ctx.strokeStyle = '#9b4a22';
    ctx.setLineDash(fired ? [] : [7, 6]);
    circle(ctx, attack.target, RAM_RADIUS, fired ? '#ff936da8' : '#ff916039');
    circle(ctx, attack.target, RAM_RADIUS);
    if (!fired) {
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(attack.target.x, attack.target.y, RAM_RADIUS - 7, -Math.PI / 2,
        -Math.PI / 2 + 2 * Math.PI * Math.min(1, attack.time / (RAM_WINDUP + RAM_AIR_TIME)));
      ctx.stroke();
    }
  } else if (attack.kind === 'burrow') {
    const erupted = attack.time >= BURROW_WINDUP + BURROW_TRAVEL;
    ctx.strokeStyle = '#81522e';
    ctx.lineWidth = erupted ? 5 : 2.5;
    ctx.setLineDash(erupted ? [] : [7, 6]);
    circle(ctx, attack.target, BURROW_RADIUS, erupted ? '#dbac7da1' : '#8b5b3338');
    circle(ctx, attack.target, BURROW_RADIUS);
    if (!erupted) {
      ctx.beginPath();
      ctx.moveTo(enemy.x, enemy.y);
      ctx.lineTo(attack.target.x, attack.target.y);
      ctx.stroke();
    }
    if (isUnderground(enemy)) {
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.ellipse(enemy.x, enemy.y, 22, 10, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#806246ad';
      ctx.fill();
      ctx.stroke();
    }
  } else if (attack.kind === 'cinders') {
    ctx.strokeStyle = '#933c2a';
    for (const [index, point] of attack.points.entries()) {
      const timeToImpact = CINDER_WINDUP + index * CINDER_INTERVAL - attack.time;
      if (timeToImpact < -0.27) continue;
      const impact = timeToImpact <= 0;
      ctx.setLineDash(impact ? [] : [5, 5]);
      ctx.lineWidth = impact ? 5 : 2;
      circle(ctx, point, CINDER_RADIUS, impact ? '#ff965bbd' : '#b25b3b4d');
      circle(ctx, point, CINDER_RADIUS);
      if (!impact) {
        ctx.setLineDash([]);
        const progress = 1 - Math.min(1, timeToImpact / CINDER_WINDUP);
        ctx.beginPath();
        ctx.arc(point.x, point.y, CINDER_RADIUS - 7, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * progress);
        ctx.stroke();
      }
    }
  } else if (attack.kind === 'tether') {
    const fired = attack.time >= TETHER_WINDUP;
    if (!fired) {
      ctx.translate(enemy.x, enemy.y);
      ctx.rotate(Math.atan2(attack.heading.y, attack.heading.x));
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = '#2c5665';
      ctx.fillStyle = '#528c9d47';
      ctx.lineWidth = 2.5;
      ctx.fillRect(0, -TETHER_HALF_WIDTH, TETHER_REACH, TETHER_HALF_WIDTH * 2);
      ctx.strokeRect(0, -TETHER_HALF_WIDTH, TETHER_REACH, TETHER_HALF_WIDTH * 2);
    } else {
      ctx.strokeStyle = '#30637c';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(enemy.x, enemy.y);
      ctx.lineTo(attack.caught?.x ?? enemy.x + attack.heading.x * TETHER_REACH,
        attack.caught?.y ?? enemy.y + attack.heading.y * TETHER_REACH);
      ctx.stroke();
      ctx.strokeStyle = '#d3e7e8';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  } else if (attack.kind === 'snare') {
    ctx.strokeStyle = '#394754';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 5]);
    circle(ctx, attack.target, SNARE_RADIUS, '#677e8b4f');
    circle(ctx, attack.target, SNARE_RADIUS);
    ctx.setLineDash([]);
    paintWeb(ctx, attack.target, SNARE_RADIUS * attack.time / SNARE_WINDUP);
  } else if (attack.kind === 'reflect') {
    const active = attack.time >= REFLECT_WINDUP;
    const angle = Math.atan2(attack.heading.y, attack.heading.x);
    ctx.strokeStyle = active ? '#6253a0' : '#52436d';
    ctx.lineWidth = active ? 7 : 3;
    ctx.setLineDash(active ? [] : [6, 5]);
    ctx.beginPath();
    ctx.arc(enemy.x, enemy.y, 39, angle - 1.24, angle + 1.24);
    ctx.stroke();
    if (active) {
      ctx.strokeStyle = '#e9ddff';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  } else if (attack.kind === 'brace') {
    const angle = Math.atan2(attack.heading.y, attack.heading.x);
    ctx.strokeStyle = '#9f492e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(enemy.x, enemy.y, 35, angle - 1.24, angle + 1.24);
    ctx.stroke();
  } else if (attack.kind === 'ripple') {
    const flying = attack.time >= SKIMMER_WINDUP;
    const radius = flying ? skimmerRippleRadius(attack.time) : SKIMMER_REACH;
    ctx.strokeStyle = '#573689';
    ctx.lineWidth = flying ? 7 : 3;
    ctx.setLineDash(flying ? [] : [8, 6]);
    if (!flying) circle(ctx, enemy, radius, '#976be328');
    circle(ctx, enemy, radius);
    if (flying) {
      ctx.strokeStyle = '#dfcdff';
      ctx.lineWidth = 3;
      circle(ctx, enemy, radius);
    }
  } else if (attack.kind === 'pulse') {
    const fired = attack.time >= CAPSULE_WINDUP;
    ctx.strokeStyle = '#643d96';
    ctx.lineWidth = fired ? 4 : 2;
    ctx.setLineDash(fired ? [] : [7, 6]);
    circle(ctx, attack.target, CAPSULE_PULSE_RADIUS, fired ? '#b78bf099' : '#b78bf037');
    circle(ctx, attack.target, CAPSULE_PULSE_RADIUS);
    if (!fired) {
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(attack.target.x, attack.target.y, CAPSULE_PULSE_RADIUS - 5, -Math.PI / 2,
        -Math.PI / 2 + 2 * Math.PI * attack.time / CAPSULE_WINDUP);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function paintHazard(ctx: CanvasRenderingContext2D, hazard: Hazard) {
  const fired = hazard.time >= hazard.windup;
  const progress = Math.min(1, hazard.time / hazard.windup);
  ctx.save();
  ctx.fillStyle = fired ? '#ffb07acc' : '#ff664e3d';
  ctx.strokeStyle = fired ? '#8b3125' : '#9c342d';
  ctx.lineWidth = fired ? 5 : 2;
  ctx.setLineDash(fired ? [] : [10, 7]);

  if (hazard.shape === 'surge') {
    ctx.fillStyle = fired ? '#8761c9ba' : '#9178cf70';
    ctx.strokeStyle = '#493578';
    for (const { x, y, width, height } of surgeRegions(hazard)) {
      ctx.fillRect(x, y, width, height);
      ctx.strokeRect(x, y, width, height);
    }
    if (!fired) {
      const [near, far] = surgeRegions(hazard);
      const horizontal = hazard.axis === 'y';
      const x = horizontal ? near.width : 0;
      const y = horizontal ? 0 : near.height;
      const width = horizontal ? far.x - x : WIDTH;
      const height = horizontal ? HEIGHT : far.y - y;
      ctx.fillStyle = '#cdf38f83';
      ctx.fillRect(x, y, width, height);
      ctx.strokeStyle = '#306346';
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, width, height);
      ctx.fillStyle = '#234738';
      ctx.font = 'bold 22px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('SAFE GAP', x + width / 2, y + height / 2);
    }
  } else if (hazard.shape === 'pools') {
    ctx.strokeStyle = '#573689';
    for (const centre of hazard.centres) {
      circle(ctx, centre, POOL_RADIUS, fired ? '#9764d6c7' : '#9764d65e');
      circle(ctx, centre, POOL_RADIUS);
      if (!fired) {
        ctx.save();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(centre.x, centre.y, POOL_RADIUS - 8, -Math.PI / 2, -Math.PI / 2 + progress * 2 * Math.PI);
        ctx.stroke();
        ctx.restore();
      }
    }
  } else if (hazard.shape === 'gates') {
    for (const { x, y, width, height } of heatGateRegions(hazard)) {
      ctx.fillRect(x, y, width, height);
      ctx.strokeRect(x, y, width, height);
    }
    const vertical = hazard.axis === 'x';
    const x = vertical ? hazard.lane * WIDTH / 3 : 0;
    const y = vertical ? 0 : hazard.lane * HEIGHT / 3;
    const width = vertical ? WIDTH / 3 : WIDTH;
    const height = vertical ? HEIGHT : HEIGHT / 3;
    if (!fired) {
      ctx.setLineDash([]);
      ctx.strokeStyle = '#25634f';
      ctx.strokeRect(x + 4, y + 4, width - 8, height - 8);
      ctx.fillStyle = '#1d4c3f';
      ctx.font = 'bold 20px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('SAFE LANE', x + width / 2, y + height / 2);
    }
  } else if (hazard.shape === 'burst') {
    ctx.beginPath();
    ctx.arc(hazard.x, hazard.y, BURST_RADIUS, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
    if (!fired) {
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(hazard.x, hazard.y, BURST_RADIUS - 6, -Math.PI / 2, progress * 2 * Math.PI - Math.PI / 2);
      ctx.stroke();
    }
  } else {
    const row = hazard.shape === 'row';
    const x = row ? 0 : hazard.x - SWEEP_HALF_WIDTH;
    const y = row ? hazard.y - SWEEP_HALF_WIDTH : 0;
    const width = row ? WIDTH : SWEEP_HALF_WIDTH * 2;
    const height = row ? SWEEP_HALF_WIDTH * 2 : HEIGHT;
    ctx.fillRect(x, y, width, height);
    ctx.strokeRect(x, y, width, height);
    if (!fired) {
      ctx.setLineDash([]);
      ctx.fillStyle = '#ff9a825c';
      ctx.fillRect(x, y, row ? width * progress : width, row ? height : height * progress);
    }
  }

  ctx.restore();
}

function paintCell(
  ctx: CanvasRenderingContext2D, point: Point, radius: number, colour: string, spikes: number, time: number,
) {
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.rotate(Math.sin(time * 3 + point.y) * 0.15);
  ctx.fillStyle = '#10222c';
  ctx.strokeStyle = colour;
  ctx.lineWidth = 3;

  if (spikes) {
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const angle = i * Math.PI / spikes;
      const edge = i % 2 === 0 ? radius : radius * 0.69;
      ctx.lineTo(Math.sin(angle) * edge, -Math.cos(angle) * edge);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    circle(ctx, { x: 0, y: 0 }, radius, '#10222c');
    ctx.beginPath();
    ctx.ellipse(0, 0, radius, radius * 0.95, 0, 0, 2 * Math.PI);
    ctx.stroke();
  }

  circle(ctx, { x: -4, y: -2 }, radius * 0.31, colour);
  circle(ctx, { x: radius * 0.34, y: radius * 0.26 }, radius * 0.13, colour);
  ctx.restore();
}

function paintCompanion(ctx: CanvasRenderingContext2D, point: Point, arena: Arena) {
  ctx.save();
  ctx.translate(point.x, point.y + Math.sin(arena.elapsed * 8) * 3);
  if (arena.companion !== 'spore') {
    ctx.strokeStyle = COMPANIONS[arena.companion].colour;
    ctx.lineWidth = 2.5;
    circle(ctx, { x: 0, y: 0 }, 15, '#122638');
    circle(ctx, { x: 0, y: 0 }, 15);
    ctx.beginPath();
    ctx.moveTo(-8, -5);
    ctx.lineTo(0, -10);
    ctx.lineTo(8, -5);
    ctx.lineTo(6, 6);
    ctx.lineTo(0, 10);
    ctx.lineTo(-6, 6);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
    return;
  }
  circle(ctx, { x: 0, y: 0 }, 13, '#285b49');
  ctx.fillStyle = '#b4eeaa';
  ctx.beginPath();
  ctx.ellipse(0, -3, 12, 8, 0, Math.PI, 2 * Math.PI);
  ctx.fill();
  ctx.fillRect(-3, -3, 6, 10);
  circle(ctx, { x: -4, y: -7 }, 2, '#3d764f');
  circle(ctx, { x: 3, y: -8 }, 2, '#3d764f');
  ctx.restore();
}
