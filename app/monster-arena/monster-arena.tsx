'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { createPainter } from './draw';
import {
  direction, ENEMIES, HEIGHT, MAX_HEALTH, newArena, stepArena, WAVE_COUNT, WIDTH,
  type Arena, type Phase, type Point,
} from './game';

const MOVEMENT = new Set(['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd']);
const ORIGIN = { x: 0, y: 0 };

function movementFor(arena: Arena, keys: Set<string>, target: Point | null): Point {
  if (keys.size) {
    const right = keys.has('arrowright') || keys.has('d');
    const left = keys.has('arrowleft') || keys.has('a');
    const down = keys.has('arrowdown') || keys.has('s');
    const up = keys.has('arrowup') || keys.has('w');
    return direction(ORIGIN, { x: Number(right) - Number(left), y: Number(down) - Number(up) });
  }
  if (!target || Math.hypot(target.x - arena.player.x, target.y - arena.player.y) <= 4) return ORIGIN;
  return direction(arena.player, target);
}

function readStatus(arena: Arena) {
  const boss = arena.enemies.find((enemy) => enemy.kind === 'colony');
  return {
    phase: arena.phase, health: arena.health, wave: arena.wave, defeated: arena.defeated,
    time: Math.floor(arena.elapsed), bossHealth: boss?.health ?? null,
  };
}

export default function MonsterArena() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const arena = useRef<Arena | null>(null);
  const keys = useRef(new Set<string>());
  const pointer = useRef<{ id: number; target: Point } | null>(null);
  const [status, setStatus] = useState(() => readStatus(newArena()));

  const clearInput = useCallback(() => {
    keys.current.clear();
    pointer.current = null;
  }, []);

  function changePhase(phase: Phase, restart = false) {
    const game = arena.current;
    if (!game) return;
    clearInput();
    if (restart) arena.current = newArena(phase);
    else game.phase = phase;
    setStatus(readStatus(arena.current ?? game));
    if (phase === 'playing') canvas.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (!context) return;
    arena.current = newArena();
    const paint = createPainter(context);
    let frame = 0;
    let previousTime = 0;
    let previousStatus = readStatus(arena.current);

    const pauseWhenAway = () => {
      clearInput();
      if (arena.current?.phase === 'playing') arena.current.phase = 'paused';
    };
    function onVisibilityChange() {
      if (document.hidden) pauseWhenAway();
    }

    function tick(now: number) {
      const game = arena.current!;
      const dt = previousTime ? Math.min(0.033, (now - previousTime) / 1000) : 0;
      previousTime = now;
      stepArena(game, dt, movementFor(game, keys.current, pointer.current?.target ?? null));
      paint(game);

      const next = readStatus(game);
      if (next.phase !== previousStatus.phase || next.time !== previousStatus.time ||
          next.health !== previousStatus.health || next.wave !== previousStatus.wave ||
          next.defeated !== previousStatus.defeated || next.bossHealth !== previousStatus.bossHealth) {
        previousStatus = next;
        setStatus(next);
      }
      frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    window.addEventListener('blur', pauseWhenAway);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('blur', pauseWhenAway);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      clearInput();
    };
  }, [clearInput]);

  useEffect(() => {
    if (status.phase === 'paused' || status.phase === 'won' || status.phase === 'lost') {
      action.current?.focus({ preventScroll: true });
    }
  }, [status.phase]);

  function onKeyDown(event: KeyboardEvent<HTMLCanvasElement>) {
    if (arena.current?.phase !== 'playing') return;
    if (event.key === 'Escape') {
      changePhase('paused');
      return;
    }
    const key = event.key.toLowerCase();
    if (!MOVEMENT.has(key) || event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    keys.current.add(key);
  }

  function pointerTarget(event: PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: WIDTH * (event.clientX - rect.left) / rect.width,
      y: HEIGHT * (event.clientY - rect.top) / rect.height,
    };
  }

  function onPointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (arena.current?.phase !== 'playing' || pointer.current || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointer.current = { id: event.pointerId, target: pointerTarget(event) };
    event.currentTarget.focus({ preventScroll: true });
  }

  function onPointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const current = pointer.current;
    if (current?.id === event.pointerId) current.target = pointerTarget(event);
  }

  function onPointerEnd(event: PointerEvent<HTMLCanvasElement>) {
    if (pointer.current?.id === event.pointerId) pointer.current = null;
  }

  const inBoss = status.wave > WAVE_COUNT;
  const ended = status.phase === 'won' || status.phase === 'lost';
  const clock = `${Math.floor(status.time / 60)}:${String(status.time % 60).padStart(2, '0')}`;

  return (
    <section aria-label="Monster Arena game">
      <div className="flex items-center justify-between gap-3 rounded-t-2xl border border-[#365951] bg-[#152c2e] px-3 py-2 sm:px-5">
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2 text-sm font-bold">
            <span>Health</span>
            <span className="tabular-nums text-[#b2dacb]">{status.health}/{MAX_HEALTH}</span>
          </div>
          <progress className="block h-2 w-full max-w-48 overflow-hidden rounded-full [&::-moz-progress-bar]:bg-[#88dfad] [&::-webkit-progress-bar]:bg-[#283e3e] [&::-webkit-progress-value]:bg-[#88dfad]" aria-label="Health" value={status.health} max={MAX_HEALTH} />
        </div>
        <span className="shrink-0 text-sm font-bold" aria-live="polite">{inBoss ? 'Colony boss' : `Wave ${status.wave} / ${WAVE_COUNT}`}</span>
        <button
          type="button" aria-label="Pause game" disabled={status.phase !== 'playing'}
          onClick={() => changePhase('paused')}
          className="min-h-11 rounded-lg px-3 text-sm font-bold text-[#cfede1] enabled:hover:bg-[#244844] disabled:opacity-45"
        >Pause</button>
      </div>

      <div className="relative overflow-hidden border-x border-[#365951] bg-[#10232c]">
        <canvas
          ref={canvas} width={WIDTH} height={HEIGHT} tabIndex={status.phase === 'playing' ? 0 : -1}
          aria-label="Microscope arena" aria-describedby="arena-controls"
          onKeyDown={onKeyDown} onKeyUp={(event) => keys.current.delete(event.key.toLowerCase())}
          onBlur={clearInput} onPointerDown={onPointerDown} onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd} onLostPointerCapture={onPointerEnd}
          className={`block h-auto w-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#9be7cd] ${status.phase === 'playing' ? 'touch-none' : ''}`}
        >Monster Arena requires canvas support.</canvas>

        {status.bossHealth !== null && !ended && (
          <div className="pointer-events-none absolute inset-x-0 top-3 mx-auto w-1/2 rounded-lg bg-[#0b171de6] px-3 py-1 text-center text-xs font-bold">
            Colony
            <progress className="block h-1.5 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-[#ff9a82] [&::-webkit-progress-bar]:bg-[#3d3133] [&::-webkit-progress-value]:bg-[#ff9a82]" aria-label="Colony health" value={status.bossHealth} max={ENEMIES.colony.health} />
          </div>
        )}

        {status.phase !== 'playing' && (
          <div className="absolute inset-0 grid place-items-center bg-[#07161882] p-3">
            <div className="w-full max-w-80 rounded-2xl border border-[#46756a] bg-[#102729f2] p-4 text-center shadow-2xl sm:p-7">
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
                {status.phase === 'won' ? 'Colony cleared' : status.phase === 'lost' ? 'Run over' : status.phase === 'paused' ? 'Paused' : 'Enter the arena'}
              </h2>
              <p className="my-2 text-sm text-[#b4d3c9] sm:my-3">
                {ended ? `${status.defeated} defeated · ${clock}` : 'Keep moving. Your companion fires at nearby enemies.'}
              </p>
              <button
                ref={action} type="button" onClick={() => changePhase('playing', status.phase !== 'paused')}
                className="min-h-11 w-full rounded-xl bg-[#aff0ba] px-4 py-2 font-extrabold text-[#11271d] hover:bg-[#d0ffda] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                {ended ? 'Play again' : status.phase === 'paused' ? 'Resume' : 'Start run'}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-b-2xl border border-[#365951] bg-[#152c2e] px-3 py-2 text-xs text-[#b4d3c9] sm:px-5 sm:py-3 sm:text-sm">
        <p id="arena-controls">Move with WASD or arrow keys, or touch and hold to steer.</p>
        <p className="font-bold tabular-nums">{status.defeated} defeated · {clock}</p>
      </div>
    </section>
  );
}
