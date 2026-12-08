'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { createPainter } from './draw';
import { loadCheckpoint, saveCheckpoint } from './checkpoint';
import ResearchCard, { arenaButton } from './research-card';
import type { ResearchQuestion } from '@/lib/monster-roster';
import {
  activateDash, activatePulse, ARENA_MAPS, bossMaxHealth, comboFor, COMPANIONS, completeResearch, DEFAULT_ARENA_OPTIONS,
  direction, equippedSupport, FIELD_TRIALS, HEIGHT, isBoss, MAX_HEALTH, newArena, researchUpgrades, specialisationFor, stepArena, tuningFor, upgradeDescription, UPGRADES,
  SAMPLE_PADS, SURVEY_SECONDS, WAVE_COUNT, WEAPONS, WIDTH, type Arena, type ArenaOptions, type Companion, type Phase, type Point, type Upgrade,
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
  const boss = arena.enemies.find((enemy) => isBoss(enemy.kind));
  const trial = arena.trial;
  const trialStatus = !trial ? null : trial.outcome === 'active'
    ? `${FIELD_TRIALS[trial.kind].name} · ${trial.kind === 'sample'
      ? `${trial.progress}/${SAMPLE_PADS.length} pads` : `${Math.floor(trial.progress)}/${SURVEY_SECONDS}s held`} · ${Math.ceil(trial.time)}s left`
    : trial.outcome === 'cleared'
      ? `${FIELD_TRIALS[trial.kind].name} complete · Health restored, Dash and Pulse ready`
      : `${FIELD_TRIALS[trial.kind].name} missed`;
  return {
    phase: arena.phase, health: arena.health, wave: arena.wave, defeated: arena.defeated,
    time: Math.floor(arena.elapsed), bossHealth: boss?.health ?? null,
    pulseSeconds: Math.ceil(arena.pulseCooldown), pulseUsed: arena.pulseUsed, dashSeconds: Math.ceil(arena.dashCooldown ?? 0),
    bossMax: bossMaxHealth(arena), trialStatus, upgrades: arena.upgrades, researchAnswer: arena.researchAnswer,
  };
}

export type ArenaResult = { won: boolean; wave: number; defeated: number; seconds: number };

export default function MonsterArena({
  questions, companion = 'spore', options = DEFAULT_ARENA_OPTIONS, autoStart = false,
  allowReplay = true, suspended = false, checkpointKey, resultAction, onPhaseChange,
}: {
  questions: readonly [ResearchQuestion, ResearchQuestion];
  companion?: Companion;
  options?: ArenaOptions;
  autoStart?: boolean;
  allowReplay?: boolean;
  suspended?: boolean;
  checkpointKey?: string;
  onPhaseChange?: (phase: Phase) => void;
  resultAction?: (result: ArenaResult) => React.ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const arena = useRef<Arena | null>(null);
  const keys = useRef(new Set<string>());
  const pointer = useRef<{ id: number; target: Point } | null>(null);
  const [activeQuestions, setActiveQuestions] = useState(questions);
  const [status, setStatus] = useState(() => readStatus(newArena(autoStart ? 'playing' : 'ready', companion, options)));

  const clearInput = useCallback(() => {
    keys.current.clear();
    pointer.current = null;
  }, []);

  function changePhase(phase: Phase, restart = false) {
    const game = arena.current;
    if (!game) return;
    clearInput();
    if (restart) {
      arena.current = newArena(phase, companion, options);
      setActiveQuestions(questions);
    } else game.phase = phase;
    setStatus(readStatus(arena.current ?? game));
    if (phase === 'playing') canvas.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (!context) return;
    const restored = checkpointKey ? loadCheckpoint(checkpointKey, options) : null;
    arena.current = restored ?? newArena(autoStart ? 'playing' : 'ready', companion, options);
    if (arena.current.phase === 'playing') canvas.current?.focus({ preventScroll: true });
    const paint = createPainter(context, options.map, options.weapon !== undefined);
    let frame = 0;
    let previousTime = 0;
    let previousStatus: ReturnType<typeof readStatus> | null = null;

    const save = () => {
      if (checkpointKey && arena.current) saveCheckpoint(checkpointKey, arena.current);
    };

    const pauseWhenAway = () => {
      clearInput();
      if (arena.current?.phase === 'playing') arena.current.phase = 'paused';
      save();
    };
    function onVisibilityChange() {
      if (document.hidden) pauseWhenAway();
    }

    function tick(now: number) {
      const game = arena.current!;
      const dt = previousTime ? Math.min(0.033, (now - previousTime) / 1000) : 0;
      previousTime = now;
      stepArena(game, dt, movementFor(game, keys.current, pointer.current?.target ?? null));
      if (game.phase !== 'research') paint(game);
      if (game.phase === 'research' && previousStatus?.phase !== 'research') clearInput();

      const next = readStatus(game);
      if (next.phase !== previousStatus?.phase || next.time !== previousStatus?.time) save();
      if (!previousStatus || next.phase !== previousStatus.phase || next.time !== previousStatus.time ||
          next.health !== previousStatus.health || next.wave !== previousStatus.wave ||
          next.defeated !== previousStatus.defeated || next.bossHealth !== previousStatus.bossHealth ||
          next.pulseSeconds !== previousStatus.pulseSeconds || next.pulseUsed !== previousStatus.pulseUsed ||
          next.dashSeconds !== previousStatus.dashSeconds || next.trialStatus !== previousStatus.trialStatus) {
        previousStatus = next;
        setStatus(next);
      }
      frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    window.addEventListener('blur', pauseWhenAway);
    window.addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('blur', pauseWhenAway);
      window.removeEventListener('pagehide', save);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      clearInput();
    };
  }, [autoStart, checkpointKey, clearInput, companion, options]);

  useEffect(() => {
    if (status.phase === 'paused' || status.phase === 'won' || status.phase === 'lost') {
      action.current?.focus({ preventScroll: true });
    }
  }, [status.phase]);

  useEffect(() => {
    if (suspended && arena.current?.phase === 'playing') {
      clearInput();
      arena.current.phase = 'paused';
    }
  }, [clearInput, suspended]);

  useEffect(() => { onPhaseChange?.(status.phase); }, [onPhaseChange, status.phase]);

  function resumeFromResearch(upgrade: Upgrade) {
    const game = arena.current;
    if (!game || !completeResearch(game, upgrade)) return;
    setStatus(readStatus(game));
    requestAnimationFrame(() => canvas.current?.focus({ preventScroll: true }));
  }

  function firePulse() {
    const game = arena.current;
    if (!game || !activatePulse(game, movementFor(game, keys.current, pointer.current?.target ?? null))) return;
    setStatus(readStatus(game));
    canvas.current?.focus({ preventScroll: true });
  }

  function fireDash() {
    const game = arena.current;
    if (!game || !activateDash(game, movementFor(game, keys.current, pointer.current?.target ?? null))) return;
    setStatus(readStatus(game));
    canvas.current?.focus({ preventScroll: true });
  }

  function onKeyDown(event: KeyboardEvent<HTMLCanvasElement>) {
    if (arena.current?.phase !== 'playing') return;
    if (event.key === 'Escape') {
      changePhase('paused');
      return;
    }
    const key = event.key.toLowerCase();
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (key === ' ' || key === 'shift') {
      event.preventDefault();
      if (!event.repeat) (key === ' ' ? firePulse : fireDash)();
    } else if (MOVEMENT.has(key)) {
      event.preventDefault();
      keys.current.add(key);
    }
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

  const map = ARENA_MAPS[options.map];
  const inBoss = status.wave > WAVE_COUNT;
  const ended = status.phase === 'won' || status.phase === 'lost';
  const research = status.phase === 'research';
  const tuningWeapon = status.wave === 2 ? options.weapon : undefined;
  const tuning = tuningWeapon ? tuningFor(tuningWeapon) : undefined;
  const support = equippedSupport(status.upgrades);
  const combo = tuningWeapon ? comboFor(tuningWeapon, support) : undefined;
  const clock = `${Math.floor(status.time / 60)}:${String(status.time % 60).padStart(2, '0')}`;

  return (
    <section aria-label="Monster Arena game" className="text-[#f2f0eb]">
      <div className="flex items-center justify-between gap-3 rounded-t-md border border-[#475656] bg-[#202a2e] px-3 py-2 sm:px-5">
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2 text-sm font-bold">
            <span>Health</span>
            <span className="tabular-nums text-[#b6dad2]">{status.health}/{MAX_HEALTH}</span>
          </div>
          <progress className="block h-2 w-full max-w-48 overflow-hidden rounded-full [&::-moz-progress-bar]:bg-[#8dbdb6] [&::-webkit-progress-bar]:bg-[#3b4a4e] [&::-webkit-progress-value]:bg-[#8dbdb6]" aria-label="Health" value={status.health} max={MAX_HEALTH} />
        </div>
        <span className="shrink-0 font-mono text-xs font-semibold sm:text-sm" aria-live="polite">{inBoss ? `${map.bossName} boss` : `Wave ${status.wave} / ${WAVE_COUNT}`}</span>
        <button
          type="button" aria-label="Pause game" disabled={status.phase !== 'playing'}
          onClick={() => changePhase('paused')}
          className="min-h-11 rounded-sm px-3 text-sm font-bold text-[#c8d7d1] enabled:hover:bg-[#384b4d] disabled:opacity-45"
        >Pause</button>
      </div>

      <div hidden={research} className="relative overflow-hidden border-x border-[#475656] bg-[#10232c]">
        <canvas
          ref={canvas} width={WIDTH} height={HEIGHT} tabIndex={status.phase === 'playing' ? 0 : -1}
          aria-label={map.name} aria-describedby="arena-controls"
          onKeyDown={onKeyDown} onKeyUp={(event) => keys.current.delete(event.key.toLowerCase())}
          onBlur={clearInput} onPointerDown={onPointerDown} onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd} onLostPointerCapture={onPointerEnd}
          className={`block h-auto w-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#d4f3ed] ${status.phase === 'playing' ? 'touch-none' : ''}`}
        >Monster Arena requires canvas support.</canvas>

        {status.bossHealth !== null && !ended && (
          <div className="pointer-events-none absolute inset-x-0 top-3 mx-auto w-1/2 rounded-sm bg-[#1b282ceb] px-3 py-1 text-center text-xs font-bold">
            {map.bossName}
            <progress className="block h-1.5 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-[#e48e65] [&::-webkit-progress-bar]:bg-[#51413d] [&::-webkit-progress-value]:bg-[#e48e65]" aria-label={`${map.bossName} health`} value={status.bossHealth} max={status.bossMax} />
          </div>
        )}

        {status.phase !== 'playing' && (
          <div className="absolute inset-0 grid place-items-center bg-[#11181e56] p-3">
            <div className="w-full max-w-80 rounded-md border border-[#677c7d] bg-[#1b292ff5] p-4 text-center shadow-2xl sm:p-7">
              <h2 className="font-body text-2xl font-bold sm:text-3xl">
                {status.phase === 'won' ? `${map.bossName} cleared` : status.phase === 'lost' ? 'Run over' : status.phase === 'paused' ? 'Paused' : 'Enter the arena'}
              </h2>
              <p className="my-2 text-sm text-[#bbc8c6] sm:my-3">
                {ended ? `${status.defeated} defeated · ${clock}` : status.phase === 'ready'
                  ? options.map === 'thermal'
                    ? 'Watch the grates. Move clear when they light up.'
                    : options.map === 'tidal'
                      ? 'The arrows show the current. Dash to cross without drifting.'
                      : 'Move with WASD, arrows, or touch and hold. Trigger a pulse when enemies get close.'
                  : `${WEAPONS[options.weapon ?? 'spore'].name} · ${COMPANIONS[companion].name}`}
              </p>
              {(!ended || allowReplay) && (
                <button ref={action} type="button" onClick={() => changePhase('playing', status.phase !== 'paused')}
                  className={`${arenaButton} w-full`}>
                  {ended ? 'Play again' : status.phase === 'paused' ? 'Resume' : 'Start run'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {research && (
        <ResearchCard key={status.wave} title="Research break" question={activeQuestions[status.wave - 1]}
          initialAnswer={status.researchAnswer} showPicture onResolved={(index) => {
            const game = arena.current;
            if (!game || game.phase !== 'research') return;
            game.researchAnswer = index;
            if (checkpointKey) saveCheckpoint(checkpointKey, game);
          }}>
          {(correct) => (
            <div className="flex flex-wrap gap-2">
              {researchUpgrades(status.upgrades, correct, options.weapon !== undefined, tuningWeapon).map((upgrade) => {
                const next = status.wave === 1 ? specialisationFor(upgrade) : undefined;
                const isSupport = equippedSupport([upgrade]) !== undefined;
                return (
                  <button key={upgrade} className={upgrade === tuning || upgrade === combo
                    ? `${arenaButton} w-full border-[#c2e9e2] bg-[#afdbd4] text-left hover:bg-[#c3e8e4]`
                    : arenaButton} type="button" onClick={() => resumeFromResearch(upgrade)}>
                    {(upgrade === tuning || upgrade === combo || isSupport) && (
                      <span className="mr-2 font-mono text-xs font-semibold uppercase">{isSupport ? 'Support weapon' : upgrade === combo ? 'Combo upgrade' : 'Weapon upgrade'}</span>
                    )}
                    {' '}{UPGRADES[upgrade].name}
                    <span className="block text-xs font-semibold">{upgradeDescription(upgrade, options.weapon)}</span>
                    {next && <span className="block text-xs font-semibold text-[#553c2b]">Opens {UPGRADES[next].name}</span>}
                  </button>
                );
              })}
            </div>
          )}
        </ResearchCard>
      )}
      {status.trialStatus && status.wave === 2 && (
        <p className="border-x border-[#475656] bg-[#2e3945] px-3 py-2 text-xs font-semibold text-[#dce1f0] sm:px-5 sm:text-sm">
          {status.trialStatus}
        </p>
      )}
      <div className="flex items-center justify-between gap-3 rounded-b-md border border-[#475656] bg-[#202a2e] px-3 py-2 text-xs text-[#bbc8c6] sm:px-5 sm:py-3 sm:text-sm">
        <div className="space-y-1">
          <p id="arena-controls">{status.phase === 'playing' && status.wave === 1 && !status.pulseUsed
            ? 'Use Pulse when enemies cross the ring.'
            : 'Move with WASD, arrows, or touch and hold.'}</p>
          <p className="font-semibold tabular-nums">{status.defeated} defeated · {clock}</p>
          {status.upgrades.length > 0 && (
            <p className="text-[#aebdbc]" aria-label="Active upgrades">
              {status.upgrades.map((upgrade) => UPGRADES[upgrade].name).join(' · ')}
            </p>
          )}
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
          {options.weapon !== undefined && (
            <button type="button" aria-keyshortcuts="Shift" disabled={status.phase !== 'playing' || status.dashSeconds > 0}
              onPointerDown={(event) => {
                event.preventDefault();
                if (event.pointerType === 'touch' && event.button === 0) fireDash();
              }} onClick={fireDash}
              className="min-h-12 min-w-16 touch-manipulation rounded-md border border-[#779595] bg-[#30474e] px-2 py-1 text-center font-extrabold text-[#e0faff] disabled:opacity-50">
              <span className="block">Dash</span>
              <span className="block text-xs font-semibold">{status.dashSeconds > 0 ? `${status.dashSeconds}s` : 'Shift'}</span>
            </button>
          )}
          <button type="button" aria-keyshortcuts="Space"
            disabled={status.phase !== 'playing' || status.pulseSeconds > 0}
            onPointerDown={(event) => {
              event.preventDefault();
              if (event.pointerType === 'touch' && event.button === 0) firePulse();
            }} onClick={firePulse}
            className={`${arenaButton} min-w-28 shrink-0 touch-manipulation text-center`}>
            <span className="block">{support ? `Pulse + ${UPGRADES[support].name}` : 'Companion pulse'}</span>
            <span className="block text-xs font-semibold">{status.pulseSeconds > 0 ? `Ready in ${status.pulseSeconds}s` : 'Space or tap'}</span>
          </button>
        </div>
      </div>
      {ended && resultAction?.({
        won: status.phase === 'won', wave: status.wave, defeated: status.defeated, seconds: status.time,
      })}
    </section>
  );
}
