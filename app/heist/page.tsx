'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/use-user';
import { SUBJECTS, type Subject } from '@/lib/questions';
import SkylineRun from './skyline-run';
import HeistSkyline from '@/components/heist-skyline';
import AnswerTile from '@/components/answer-tile';
import MathText from '@/components/math-text';
import { celebrate } from '@/lib/confetti';
import { useJuice, TimerBar, atEvent, type JuiceAt } from '@/components/juice';
import { briefing, exitDelay, laserHit, lootEstimate, moveRaider, type Point } from '@/lib/heist-run';
import { VaultBoard, Scout, Sentry } from '@/components/heist-vault';
import {
  heistQuickJoin, heistJoin, heistRejoin, heistState, heistSubmit, heistStart, heistAdvance, heistResults,
  heistMe, heistPlaceTrap, heistGetTraps, heistRaidStart, heistRaidEnd, heistLeaderboard,
  subscribeHeist, joinHeistLive, HEIST_BOARD, HEIST_COST,
  type HeistState, type HeistResult, type HeistRaid, type HeistRaidRow, type HeistTrap,
  type HeistLeader, type LivePos, type LiveSpot,
} from '@/lib/heist';
import { startHeartbeat, saveArenaSession, loadArenaSession, clearArenaSession, type ArenaSession } from '@/lib/presence';

const VAULT = 'radial-gradient(ellipse at top, #223e5f, #101c34 64%, #0c1527)';
const TEAM = { a: { name: 'Crimson', color: '#c47b8a', deep: '#9c5c6e' }, b: { name: 'Violet', color: '#8a86d6', deep: '#4e4068' } };
const B = HEIST_BOARD;

function boardCoords(e: { clientX: number; clientY: number; currentTarget: SVGSVGElement }) {
  const r = e.currentTarget.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
}
const trapSpotOk = (x: number, y: number) =>
  x >= 3 && x <= 97 && y >= 3 && y < 82 && B.pads.every((p) => Math.hypot(x - p.x, y - p.y) >= 10);

type Intruder = LivePos & { ts: number };
type Spot = LiveSpot & { ts: number };

export default function HeistPage() {
  const sb = useMemo(() => createClient(), []);
  const { user } = useUser();
  const juice = useJuice();
  const [skyline, setSkyline] = useState(false);
  const [practice, setPractice] = useState(false);
  const [alias, setAlias] = useState('');
  const [subject, setSubject] = useState<Subject>('biology');
  const [year, setYear] = useState<11 | 12>(12);
  const [code, setCode] = useState('');
  const [joinCode, setJoinCode] = useState('');

  const [room, setRoom] = useState('');
  const [player, setPlayer] = useState('');
  const [myTeam, setMyTeam] = useState<'a' | 'b'>('a');
  const [st, setSt] = useState<HeistState | null>(null);
  const [answered, setAnswered] = useState<{ correct: boolean; correct_index: number; points: number } | null>(null);
  const [results, setResults] = useState<HeistResult[]>([]);
  const [leaders, setLeaders] = useState<HeistLeader[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  // The Break-In layer
  const [me, setMe] = useState({ energy: 0, stolen: 0, catches: 0 });
  const [raid, setRaid] = useState<HeistRaid | null>(null);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [placing, setPlacing] = useState(false);
  const [teamTraps, setTeamTraps] = useState<HeistTrap[]>([]);
  const [callout, setCallout] = useState('');
  const raidRef = useRef<HeistRaid | null>(null);
  const intrudersRef = useRef(new Map<string, Intruder>());
  const spotsRef = useRef(new Map<string, Spot>());
  const liveRef = useRef<ReturnType<typeof joinHeistLive> | null>(null);
  const lastAt = useRef<JuiceAt | undefined>(undefined);

  const subRef = useRef<(() => void) | null>(null);
  const drive = useRef({ st: null as HeistState | null, room: '', startFired: false, advRound: -2 });
  const ansRound = useRef(-1);
  const celebrated = useRef(false);
  const hbRef = useRef<(() => void) | null>(null);
  const [resume, setResume] = useState<ArenaSession | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (user && !alias) setAlias((user.email ?? '').split('@')[0].slice(0, 16));
  }, [user, alias]);
  useEffect(() => () => { subRef.current?.(); hbRef.current?.(); liveRef.current?.leave(); }, []);

  // Drop recovery: a stashed session means a refresh/crash mid-game — offer to rejoin.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setResume(loadArenaSession('heist'));
  }, []);
  async function rejoin(s: ArenaSession) {
    setBusy(true); setErr('');
    try {
      const r = await heistRejoin(sb, s.code, s.alias);
      if (!r) throw new Error('Could not find your player in that game.');
      setAlias(s.alias); setCode(s.code); setResume(null);
      await enter(r.room_id, r.player_id, r.team);
    } catch (e) {
      clearArenaSession('heist'); setResume(null); setErr(msg(e));
    } finally { setBusy(false); }
  }

  const calloutT = useRef(0);
  function showCallout(m: string) {
    setCallout(m);
    window.clearTimeout(calloutT.current);
    calloutT.current = window.setTimeout(() => setCallout(''), 3200);
  }

  async function sync(rm = room) {
    if (!rm) return;
    const s = await heistState(sb, rm);
    setSt(s);
    if (s.round !== ansRound.current) setAnswered(null);
    if (s.status === 'finished') clearArenaSession('heist'); // nothing to rejoin
    if (s.status === 'finished' && results.length === 0) {
      setResults(await heistResults(sb, rm));
      heistLeaderboard(sb).then(setLeaders, () => {});
    }
  }
  const syncRef = useRef(sync);

  useEffect(() => {
    const t = setInterval(() => {
      const d = drive.current; const ms = Date.now(); setNow(ms);
      if (!d.st || !d.room) return;
      if (d.st.status === 'lobby' && d.st.starts_at && ms >= new Date(d.st.starts_at).getTime() && !d.startFired) {
        d.startFired = true; heistStart(sb, d.room).then(() => syncRef.current());
      }
      if (d.st.status === 'active' && d.st.round_started_at) {
        const dl = new Date(d.st.round_started_at).getTime() + d.st.per_q_seconds * 1000;
        if (ms >= dl + 400 && d.advRound !== d.st.round) { d.advRound = d.st.round; heistAdvance(sb, d.room, d.st.round).then(() => syncRef.current()); }
      }
    }, 500);
    return () => clearInterval(t);
  }, [sb]);

  useEffect(() => {
    if (st?.status === 'finished' && !celebrated.current) {
      const meWon = (myTeam === 'a' && st.gold_a > st.gold_b) || (myTeam === 'b' && st.gold_b > st.gold_a);
      if (meWon) { celebrated.current = true; celebrate(true); }
    }
  }, [st?.status, st?.gold_a, st?.gold_b, myTeam]);

  // Post-render mirrors: timers/subscriptions/broadcast handlers read the
  // latest state + handlers through these refs (never during render).
  useEffect(() => {
    drive.current.st = st; drive.current.room = room;
    raidRef.current = raid;
    syncRef.current = sync; answerRef.current = answer; endRaidRef.current = endRaid;
  });

  // Game over force-ends a raid in flight (server voids it anyway).
  useEffect(() => {
    if (st?.status === 'finished' && raidRef.current) endRaidRef.current('expired', 0, null, null, null);
  }, [st?.status]);

  async function refreshTraps(rm: string, team: 'a' | 'b') {
    try { setTeamTraps(await heistGetTraps(sb, rm, team)); } catch { /* cosmetic */ }
  }
  async function refreshMe(pl = player) {
    try { const m = await heistMe(sb, pl); if (m) setMe({ energy: m.energy, stolen: m.stolen, catches: m.catches }); } catch { /* next sync */ }
  }

  function onRaidEvent(r: HeistRaidRow, team: 'a' | 'b', rm: string, pl: string) {
    if (r.raider_id === pl) return; // own raids narrated by endRaid()
    const mine = r.target_team === team; // my vault is the target
    if (r.status === 'active') {
      if (mine) { showCallout(`🚨 ${r.raider_alias} is INSIDE your vault — man the spotlight!`); juice.flash('red'); }
      else showCallout(`🥷 ${r.raider_alias} slipped into their vault…`);
    } else if (r.status === 'banked') {
      if (mine) { showCallout(`💀 ${r.raider_alias} escaped with ${r.loot}g of YOUR gold!`); juice.flash('red'); juice.shake(); }
      else { showCallout(`💰 ${r.raider_alias} banked ${r.loot}g for your team!`); juice.flash('gold'); }
    } else if (r.status === 'caught') {
      if (mine) { showCallout(`🚔 ${r.raider_alias} was CAUGHT — their team pays up!`); juice.flash('gold'); refreshMe(pl); }
      else showCallout(`💀 ${r.raider_alias} got caught — 20g insurance paid out.`);
    }
    if (r.status !== 'active') {
      intrudersRef.current.delete(r.id);
      if (mine) refreshTraps(rm, team); // a sentry may have been spent
    }
  }

  async function enter(rm: string, pl: string, team: 'a' | 'b') {
    setRoom(rm); setPlayer(pl); setMyTeam(team);
    setRaid(null); setPlacing(false); setCallout('');
    drive.current.startFired = false; drive.current.advRound = -2;
    intrudersRef.current.clear(); spotsRef.current.clear();
    subRef.current?.();
    subRef.current = subscribeHeist(sb, rm, () => syncRef.current(rm), (r) => onRaidEvent(r, team, rm, pl));
    hbRef.current?.();
    hbRef.current = startHeartbeat(sb, 'heist', pl);
    liveRef.current?.leave();
    liveRef.current = joinHeistLive(sb, rm, {
      pos: (p) => intrudersRef.current.set(p.raid, { ...p, ts: Date.now() }),
      spot: (s) => spotsRef.current.set(s.player, { ...s, ts: Date.now() }),
    });
    await Promise.all([sync(rm), refreshMe(pl), refreshTraps(rm, team)]);
  }

  async function quickPlay() {
    if (!alias.trim()) return;
    setBusy(true); setErr('');
    try {
      const r = await heistQuickJoin(sb, subject, year, alias);
      setCode(r.code);
      saveArenaSession('heist', { code: r.code, room: r.room_id, player: r.player_id, alias, team: r.team });
      sb.rpc('increment_quest', { p_metric: 'arena_game', p_amount: 1 }).then(undefined, () => {});
      await enter(r.room_id, r.player_id, r.team);
    }
    catch (e) { setErr(msg(e)); } finally { setBusy(false); }
  }
  async function joinByCode() {
    if (joinCode.length < 6 || !alias.trim()) return;
    setBusy(true); setErr('');
    try {
      const r = await heistJoin(sb, joinCode, alias);
      setCode(joinCode);
      saveArenaSession('heist', { code: joinCode, room: r.room_id, player: r.player_id, alias, team: r.team });
      sb.rpc('increment_quest', { p_metric: 'arena_game', p_amount: 1 }).then(undefined, () => {});
      await enter(r.room_id, r.player_id, r.team);
    }
    catch (e) { setErr(msg(e)); } finally { setBusy(false); }
  }

  async function answer(choice: number) {
    const s = drive.current.st;
    if (!s || answered || busy || raidRef.current) return;
    if (s.round_started_at && Date.now() > new Date(s.round_started_at).getTime() + s.per_q_seconds * 1000) return;
    setBusy(true);
    try {
      const r = await heistSubmit(sb, player, s.round, choice);
      ansRound.current = s.round; setAnswered(r);
      setMe((v) => ({ ...v, energy: r.energy }));
      if (r.correct) juice.correct(`+${r.points}g`, lastAt.current);
      else juice.wrong('✗', lastAt.current);
    }
    catch (e) { setErr(msg(e)); } finally { setBusy(false); }
  }
  const answerRef = useRef(answer);

  // Laptop-native: answer with the 1–4 keys.
  useEffect(() => {
    if (!room) return;
    const h = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const i = ['1', '2', '3', '4'].indexOf(e.key);
      if (i >= 0) answerRef.current(i);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [room]);

  async function startRaid() {
    if (busy || raid || me.energy < HEIST_COST.raid || Date.now() < cooldownUntil) return;
    setBusy(true); setErr('');
    try {
      const r = await heistRaidStart(sb, player);
      setPlacing(false); setRaid(r);
      setMe((v) => ({ ...v, energy: r.energy }));
    } catch (e) { showCallout(`⚠️ ${msg(e)}`); } finally { setBusy(false); }
  }

  async function endRaid(outcome: 'banked' | 'caught' | 'expired', rooms = 0, catcher: string | null = null, trap: string | null = null, cause: string | null = null) {
    const r = raidRef.current; if (!r) return;
    setRaid(null); setCooldownUntil(Date.now() + 8000);
    try {
      const res = await heistRaidEnd(sb, r.raid_id, player, outcome, rooms, catcher, trap, cause);
      if (res.outcome === 'banked') { juice.correct(`+${res.loot}g`, { x: 72, y: 40 }); showCallout(`💰 Clean getaway — ${res.loot}g banked!`); }
      else if (res.outcome === 'caught') { juice.wrong(cause === 'spotlight' ? 'SPOTTED!' : cause === 'sentry' ? 'ZAPPED!' : 'FRIED!', { x: 72, y: 40 }); showCallout(`🚨 Caught! Your team paid ${res.penalty}g insurance.`); }
      else if (outcome === 'banked') showCallout('The window closed — nothing banked.');
    } catch (e) { setErr(msg(e)); }
    refreshMe(); syncRef.current();
  }
  const endRaidRef = useRef(endRaid);

  async function placeTrap(x: number, y: number) {
    if (me.energy < HEIST_COST.sentry || !trapSpotOk(x, y)) return;
    try {
      const r = await heistPlaceTrap(sb, player, x, y);
      setMe((v) => ({ ...v, energy: r.energy }));
      setTeamTraps((ts) => [...ts, { id: r.trap_id, x, y }]);
      setPlacing(false);
      juice.burst({ tone: 'blue', at: { x: 72, y: 45 } });
    } catch (e) { showCallout(`⚠️ ${msg(e)}`); setPlacing(false); }
  }

  function reset() {
    subRef.current?.();
    hbRef.current?.(); hbRef.current = null;
    liveRef.current?.leave(); liveRef.current = null;
    clearArenaSession('heist');
    setRoom(''); setPlayer(''); setSt(null); setResults([]); setLeaders([]); setAnswered(null);
    setRaid(null); setPlacing(false); setTeamTraps([]); setMe({ energy: 0, stolen: 0, catches: 0 });
    celebrated.current = false;
  }

  const secs = (target: string | null, add = 0) => target ? Math.max(0, Math.ceil((new Date(target).getTime() + add - now) / 1000)) : 0;

  if (skyline && !room) return <Vault><SkylineRun exit={() => setSkyline(false)} /></Vault>;
  if (practice && !room) return <Rehearsal exit={() => setPractice(false)} />;

  // PICK
  if (!room) {
    return (
      <Vault>
        <Link href="/games" className="text-sm text-teal-200">← All games</Link>
        <header className="relative mt-4 flex h-32 flex-col justify-center overflow-hidden rounded-2xl border border-sky-200/20 pl-5">
          <HeistSkyline />
          <p className="relative text-xs font-bold tracking-widest text-teal-200">HSC LEGENDS</p>
          <h1 className="relative text-5xl font-black">Heist</h1>
        </header>
        <p className="mt-2 text-sm text-slate-200">Answer questions to build energy. Defend your team’s gold or raid the other vault.</p>
        <button onClick={() => setPractice(true)} disabled={busy} className="mt-5 flex items-center gap-4 rounded-2xl border border-teal-300/40 bg-teal-950/70 p-4 text-left">
          <svg viewBox="0 0 64 64" aria-hidden className="size-16 shrink-0">
            <rect x="1" y="1" width="62" height="62" rx="10" fill="#0b192b" stroke="#6097ac"/>
            <circle cx="32" cy="32" r="24" stroke="#80d5d6" strokeWidth="5" fill="#214159"/>
            <circle cx="32" cy="32" r="17" stroke="#9afbe7" strokeWidth="3" strokeDasharray="2 5" fill="#0d2335"/>
            <path d="M32 14V50M16 23L48 41M16 41L48 23" stroke="#ffca69" strokeWidth="4" strokeLinecap="round"/>
            <circle cx="32" cy="32" r="7" fill="#fae2a7" stroke="#c78e40" strokeWidth="3"/>
          </svg>
          <span><b className="block text-lg text-teal-100">Solo practice →</b><span className="text-sm text-slate-200">Three physics questions, then a 45-second raid. No sign-in.</span></span>
        </button>
        <button disabled={busy} onClick={() => setSkyline(true)}
          className="mt-3 rounded-2xl border border-amber-200/50 bg-slate-900/60 px-4 py-3 text-left">
          <b className="block text-lg text-amber-200">Skyline Run →</b>
          <span className="text-sm text-slate-200">Fly a cargo drone over seven roofs. Two untimed solo Physics missions.</span>
        </button>
        <h2 className="mt-6 font-bold">Team game</h2>
        {resume && (
          <button onClick={() => rejoin(resume)} disabled={busy}
            className="mt-5 w-full rounded-2xl border border-gold/60 bg-gold/20 px-4 py-3 text-left active:translate-y-0.5 disabled:opacity-40">
            <span className="font-display font-extrabold text-gold">↩️ Rejoin heist {resume.code}</span>
            <span className="block text-sm text-white/70">Pick up where you left off as {resume.alias} — your gold is safe.</span>
          </button>
        )}

        <input aria-label="Your name" value={alias} onChange={(e) => setAlias(e.target.value)} placeholder="Your name" maxLength={20}
          className="mt-5 w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-white placeholder-white/70 outline-none focus:border-white/50" />
        <div className="mt-3 flex flex-wrap gap-2">
          {SUBJECTS.map((s) => (
            <button key={s.id} aria-pressed={subject === s.id} onClick={() => setSubject(s.id)} className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold ${subject === s.id ? 'bg-white text-ink' : 'bg-white/10 text-white/80'}`}>{s.label}</button>
          ))}
        </div>
        <div className="mt-2 flex gap-2">
          {[11, 12].map((y) => (<button key={y} aria-pressed={year === y} onClick={() => setYear(y as 11 | 12)} className={`rounded-full px-3 py-1 text-sm font-semibold ${year === y ? 'bg-gold text-ink' : 'bg-white/10 text-white/80'}`}>Year {y}</button>))}
        </div>
        <button onClick={quickPlay} disabled={busy || !alias.trim()} className="mt-6 w-full rounded-2xl bg-gold text-ink px-6 py-5 text-lg font-display font-extrabold active:translate-y-0.5 disabled:opacity-40" style={{ boxShadow: '0 4px 0 #a87f3f' }}>Quick Play</button>
        <div className="mt-4 flex gap-2">
          <input aria-label="Game code" value={joinCode} onChange={(e) => setJoinCode(e.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6))} placeholder="CODE" className="min-w-0 flex-1 rounded-xl bg-white/10 border border-white/20 px-4 py-2.5 tracking-[0.2em] text-white placeholder-white/70 outline-none focus:border-white/50" />
          <button onClick={joinByCode} disabled={busy || joinCode.length < 6 || !alias.trim()} className="rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold disabled:opacity-40">Join</button>
        </div>
        {err && <p className="mt-3 text-rose-300 text-sm">{err}</p>}
        <Link href="/" className="mt-6 text-center text-sm text-white/80 underline">Home</Link>
      </Vault>
    );
  }

  // LOBBY
  if (st?.status === 'lobby') {
    const cd = secs(st.starts_at);
    return (
      <Vault>
        <p className="text-white/60 text-sm font-semibold">SHARE TO JOIN</p>
        <div className="text-6xl font-display font-black tracking-[0.2em] text-center py-5">{code}</div>
        <p className="text-center text-2xl font-display font-extrabold">{st.players >= 2 ? (cd > 0 ? `Starting in ${cd}…` : 'Starting…') : 'Waiting for crew…'}</p>
        <p className="text-center text-white/60 mt-1">{st.players} in · you&apos;re on <span style={{ color: TEAM[myTeam].color }} className="font-bold">{TEAM[myTeam].name}</span></p>
        <div className="mt-6 rounded-2xl bg-white/5 border border-white/15 p-4 text-sm text-white/70 space-y-1.5">
          <p className="font-display font-extrabold text-white">How the Break-In works</p>
          <p>✅ Correct answers bank gold for your vault and charge your ⚡ energy.</p>
          <p>🥷 Spend 60⚡ to <b>raid their vault</b> — WASD to move, dodge lasers, hold SPACE on gold pads, escape to bank.</p>
          <p>⚡ Spend 30⚡ on a <b>sentry</b> to guard your own floor.</p>
          <p>🔦 When the alarm sounds, drag the <b>spotlight</b> with your mouse to catch intruders.</p>
        </div>
        <button onClick={reset} className="mt-8 text-center text-sm text-white/50 underline">Leave</button>
      </Vault>
    );
  }

  // FINISHED
  if (st?.status === 'finished') {
    const winner = st.gold_a > st.gold_b ? 'a' : st.gold_b > st.gold_a ? 'b' : null;
    const meWon = winner === myTeam;
    return (
      <Vault>
        {juice.overlay}
        <p className="text-gold font-display font-bold text-sm">HEIST OVER</p>
        <div className="text-center my-2">
          <div className="lg-pop text-6xl">{winner == null ? '🤝' : meWon ? '🏆' : '💔'}</div>
          <h1 className="mt-1 text-3xl font-display font-extrabold">{winner == null ? 'Draw!' : `${TEAM[winner].name} wins!`}</h1>
        </div>
        <GoldBar a={st.gold_a} b={st.gold_b} />
        <div className="mt-5 text-sm text-white/60">Top crew</div>
        <ol className="mt-2 space-y-2">
          {results.slice(0, 8).map((r, i) => (
            <li key={i} className={`flex items-center justify-between rounded-xl px-4 py-2.5 ${r.is_me ? 'bg-gold/25 border border-gold/60' : 'bg-white/10'}`}>
              <span className="font-medium">
                <span style={{ color: TEAM[r.team].color }}>●</span> {r.alias}{r.is_me ? ' (you)' : ''}
                {(r.stolen > 0 || r.catches > 0) && (
                  <span className="ml-2 text-xs text-white/50">
                    {r.stolen > 0 ? `🥷 ${r.stolen}g stolen` : ''}{r.stolen > 0 && r.catches > 0 ? ' · ' : ''}{r.catches > 0 ? `🚔 ${r.catches} caught` : ''}
                  </span>
                )}
              </span>
              <span className="tabular-nums font-bold">{r.gold}g</span>
            </li>
          ))}
        </ol>
        {leaders.length > 0 && (
          <>
            <div className="mt-6 text-sm text-white/60">🏴‍☠️ Master Thieves — season board</div>
            <ol className="mt-2 space-y-1.5">
              {leaders.slice(0, 5).map((l, i) => (
                <li key={i} className={`flex items-center justify-between rounded-lg px-3 py-1.5 text-sm ${l.is_me ? 'bg-gold/25 border border-gold/60' : 'bg-white/5'}`}>
                  <span>#{i + 1} {l.alias}{l.is_me ? ' (you)' : ''} <span className="text-white/70 text-xs">· {l.games} heists · {l.wins} wins</span></span>
                  <span className="tabular-nums font-bold text-gold">{l.stolen}g stolen</span>
                </li>
              ))}
            </ol>
          </>
        )}
        <button onClick={reset} className="mt-6 w-full rounded-2xl bg-gold text-ink px-6 py-4 font-display font-extrabold" style={{ boxShadow: '0 4px 0 #a87f3f' }}>Play again</button>
        <Link href="/" className="mt-3 text-center text-sm text-white/50 underline">Home</Link>
      </Vault>
    );
  }

  // ACTIVE — quiz engine on the left, the vault floor on the right.
  const tLeft = secs(st?.round_started_at ?? null, (st?.per_q_seconds ?? 0) * 1000);
  const alarmed = (myTeam === 'a' ? st?.raiders_a : st?.raiders_b) ?? 0;      // raids on MY vault
  const heat = (myTeam === 'a' ? st?.raiders_b : st?.raiders_a) ?? 0;         // raids on theirs
  const enemyVault = (myTeam === 'a' ? st?.gold_b : st?.gold_a) ?? 0;
  const cooldown = Math.max(0, Math.ceil((cooldownUntil - now) / 1000));
  const canRaid = !raid && me.energy >= HEIST_COST.raid && cooldown === 0 && heat < 3 && st?.status === 'active';

  return (
    <Vault wide>
      {!raid && juice.overlay}
      <div className={raid ? undefined : juice.shakeClass}>
        <div className="flex items-center justify-between text-sm gap-4">
          <span className="text-white/60 whitespace-nowrap">Q{(st?.round ?? 0) + 1}/{st?.total ?? 0}</span>
          <div className="flex-1"><TimerBar secondsLeft={tLeft} totalSeconds={st?.per_q_seconds ?? 18} trackClass="bg-black/30" /></div>
          <span style={{ color: TEAM[myTeam].color }} className="font-bold whitespace-nowrap">Team {TEAM[myTeam].name}</span>
        </div>
        <div className="mt-2"><GoldBar a={st?.gold_a ?? 0} b={st?.gold_b ?? 0} raidersA={st?.raiders_a ?? 0} raidersB={st?.raiders_b ?? 0} /></div>
        {callout && (
          <div className="lg-pop mt-2 rounded-xl border border-gold bg-gold/25 px-3 py-1.5 text-center font-display font-extrabold text-gold">{callout}</div>
        )}

        <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_440px] items-start">
          {/* Quiz pane — the engine. Raiding costs you these questions. */}
          <div className={raid ? 'hidden lg:block opacity-40 pointer-events-none select-none' : ''}>
            {raid ? (
              <p className="mb-2 text-center font-display font-extrabold text-gold">🥷 You&apos;re inside their vault — your crew is answering without you!</p>
            ) : null}
            <h2 className="text-xl md:text-2xl font-display font-bold leading-snug"><MathText text={st?.stem ?? ''} /></h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2" onClickCapture={(e) => { lastAt.current = atEvent(e); }}>
              {(st?.options ?? []).map((o, i) => (
                <AnswerTile key={i} index={i} disabled={busy || !!answered || tLeft <= 0 || !!raid} onClick={() => answer(i)}
                  reveal={answered ? (i === answered.correct_index ? 'correct' : 'dim') : null}>
                  <MathText text={o} />
                </AnswerTile>
              ))}
            </div>
            {answered && (
              <p className={`mt-4 text-center font-display font-extrabold ${answered.correct ? 'text-gold' : 'text-rose-300'}`}>
                {answered.correct ? `+${answered.points}g banked · +⚡ energy` : '✗ Wrong — +5⚡ for trying'}
              </p>
            )}
            <p className="mt-3 text-center text-xs text-white/70">Keys 1–4 answer · Tap or use WASD during raids</p>
            {err && <p className="mt-3 text-rose-300 text-sm text-center">{err}</p>}
          </div>

          {/* Action pane — defend by default; flips to the enemy vault during a raid. */}
          <div className={`rounded-2xl border p-3 ${alarmed > 0 && !raid ? 'border-rose-400/80' : 'border-white/15'} bg-black/25`}
            style={alarmed > 0 && !raid ? { boxShadow: '0 0 0 3px rgba(251,113,133,0.25), 0 0 24px rgba(251,113,133,0.35)' } : undefined}>
            {!raid && <>
            <EnergyBar energy={me.energy} />
            <div className="mt-2 flex gap-2">
              <button onClick={startRaid} disabled={!canRaid || busy}
                className="flex-1 rounded-xl bg-gold text-ink px-3 py-2.5 font-display font-extrabold active:translate-y-0.5 disabled:opacity-40"
                style={{ boxShadow: '0 3px 0 #a87f3f' }}>
                🥷 RAID · {HEIST_COST.raid}⚡{cooldown > 0 ? ` (${cooldown}s)` : heat >= 3 ? ' (swarming)' : ''}
              </button>
              <button onClick={() => setPlacing((p) => !p)} disabled={!!raid || me.energy < HEIST_COST.sentry}
                className={`flex-1 rounded-xl px-3 py-2.5 font-display font-extrabold active:translate-y-0.5 disabled:opacity-40 ${placing ? 'bg-sky-300 text-ink' : 'bg-white/15 text-white'}`}>
                ⚡ SENTRY · {HEIST_COST.sentry}⚡
              </button>
            </div>
            </>}
            {raid ? (
              <RaidGame key={raid.raid_id} raid={raid} player={player} alias={alias} enemyVault={enemyVault}
                sendPos={(p) => liveRef.current?.sendPos(p)} spotsRef={spotsRef}
                onEnd={(o, rooms, catcher, trap, cause) => endRaidRef.current(o, rooms, catcher, trap, cause)} />
            ) : (
              <DefenseBoard myTeam={myTeam} player={player} traps={teamTraps} placing={placing}
                alarmed={alarmed > 0} intrudersRef={intrudersRef}
                sendSpot={(s) => liveRef.current?.sendSpot(s)} onPlace={placeTrap} />
            )}
          </div>
        </div>
      </div>
    </Vault>
  );
}

const trainingRaid: HeistRaid = {
  raid_id: 'practice', started_at: '', target_team: 'b', energy: 0, traps: [],
};

function Rehearsal({ exit }: { exit: () => void }) {
  const [index, setIndex] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [charges, setCharges] = useState(0);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState('');
  const spots = useRef(new Map<string, Spot>());
  const q = briefing[index];

  if (running) return (
    <Vault>
      <RaidGame raid={trainingRaid} player="" alias="" enemyVault={1000} spotsRef={spots} sendPos={() => {}}
        practiceCharges={charges}
        onEnd={(outcome, count, _catcher, _trap, cause) => {
          setRunning(false);
          setResult(outcome === 'banked' ? `Escaped with ${lootEstimate(1000, count)} practice gold`
            : cause === 'laser' ? 'Caught by a laser' : 'Run ended');
        }} />
    </Vault>
  );

  return (
    <Vault>
      <button onClick={exit} className="self-start py-2 text-sm text-teal-200">← Back to Heist</button>
      <p className="mt-4 text-xs font-bold tracking-widest text-amber-200">SOLO PRACTICE · PHYSICS</p>
      <h1 className="mt-2 text-2xl font-black">{result || (q ? 'Charge your scanner' : 'Plan your escape')}</h1>
      {q ? (
        <>
          <p className="mt-2 text-sm text-slate-200">Each correct answer gives you one 3-second laser pause. Practice has no account rewards.</p>
          <p className="mt-5 text-sm font-semibold text-teal-200">Question {index+1}/{briefing.length} · Pauses earned {charges}</p>
          <h2 className="mt-3 text-lg font-bold">{q.stem}</h2>
          <div className="mt-4 grid gap-3">
            {q.options.map((option,i) => (
              <AnswerTile key={i} index={i} disabled={pick !== null}
                reveal={pick === null ? null : i === q.answer ? 'correct' : i === pick ? 'wrong' : 'dim'}
                onClick={() => { setPick(i); if (i === q.answer) setCharges(n => n + 1); }}>{option}</AnswerTile>
            ))}
          </div>
          {pick !== null && (
            <div className="mt-5 rounded-xl bg-black/25 p-4">
              <p role="status"><b>{pick === q.answer ? 'Correct! +1 pause.' : 'Not quite.'}</b> {q.why}</p>
              <button autoFocus onClick={() => { setIndex(i => i+1); setPick(null); }}
                className="mt-3 w-full rounded-xl bg-teal-200 py-3 font-bold text-slate-950">{index + 1 === briefing.length ? 'Plan your route' : 'Next question'}</button>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="mt-4 rounded-2xl bg-slate-950/45 p-4 text-sm leading-relaxed">
            <p className="font-bold text-teal-200">45 seconds · {charges} laser pauses</p>
            <ol className="mt-3 list-decimal space-y-2 pl-4">
              <li>Tap a destination or use arrow keys. Steer through the gaps in the walls.</li>
              <li>Stay clear of red beams. Use Pause or P for a 3-second opening. Tap again to extend it. The clock keeps running.</li>
              <li>Stop on a gold pad. Hold Grab or Space for {B.grabSeconds}s.</li>
              <li>Return to the green exit below or risk another pad. Each haul slows you down.</li>
            </ol>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {[1,2,3].map(n => <div key={n} className="rounded-xl bg-white/10 p-2 text-center">
                {n} {n === 1 ? 'pad' : 'pads'}<b className="block text-lg text-amber-200">{lootEstimate(1000,n)}g</b>
              </div>)}
            </div>
          </div>
          <button onClick={() => setRunning(true)} className="mt-5 rounded-xl bg-amber-300 p-4 font-bold text-slate-950">{result ? 'Retry raid' : 'Enter vault'}</button>
          {result && <button onClick={() => { setResult(''); setIndex(0); setCharges(0); }} className="mt-2 py-3 font-bold text-teal-200">Redo physics questions</button>}
        </>
      )}
    </Vault>
  );
}

// ── The raid: WASD through their vault. All hazards resolve on THIS client ──
// (the raider's view is authoritative; the server clamps the stakes).
function RaidGame({ raid, player, alias, enemyVault, sendPos, spotsRef, onEnd, practiceCharges }: {
  practiceCharges?: number;
  raid: HeistRaid; player: string; alias: string; enemyVault: number;
  sendPos: (p: LivePos) => void;
  spotsRef: React.RefObject<Map<string, Spot>>;
  onEnd: (o: 'banked' | 'caught' | 'expired', rooms: number, catcher: string | null, trap: string | null, cause: string | null) => void;
}) {
  // Mutable simulation lives in a ref (touched only inside effects); each
  // frame publishes an immutable render snapshot through setView.
  const [view, setView] = useState(() => ({
    target: null as Point | null, wait: 0, charges: practiceCharges ?? 0, pause: 0,
    x: 50, y: 93, tSec: 0, timeLeft: B.raidSeconds as number,
    grabbed: [] as number[], grabPad: -1, grabT: 0, det: 0, spots: [] as Spot[],
  }));
  const eng = useRef({
    target: null as Point | null, holding: false, charges: practiceCharges ?? 0, offUntil: 0,
    x: 50, y: 93, keys: new Set<string>(),
    grabbed: [] as number[], grabPad: -1, grabT: 0,
    det: 0, detBy: null as string | null,
    leftEntry: false, done: false, lastSend: 0, last: 0, t0: 0,
  });
  const panel = useRef<HTMLElement>(null);
  useEffect(() => { panel.current?.scrollIntoView({block: 'nearest'}); }, []);
  const endRef = useRef(onEnd);
  function bail() {
    if (eng.current.done) return;
    eng.current.done = true;
    endRef.current('expired', 0, null, null, null);
  }
  function pause() {
    const s = eng.current;
    const now = Date.now();
    if (s.charges > 0 && !s.done) {
      s.charges--;
      s.offUntil = Math.max(s.offUntil, now) + 3000;
    }
  }
  useEffect(() => { endRef.current = onEnd; });

  useEffect(() => {
    const KEYMAP: Record<string, string> = {
      w: 'up', arrowup: 'up', s: 'down', arrowdown: 'down',
      a: 'left', arrowleft: 'left', d: 'right', arrowright: 'right', ' ': 'grab',
    };
    const dn = (e: KeyboardEvent) => {
      const k = KEYMAP[e.key.toLowerCase()];
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (k) {
        if (k !== 'grab') eng.current.target = null;
        eng.current.keys.add(k); e.preventDefault();
      }
      if (e.key.toLowerCase() === 'p' && !e.repeat) pause();
      if (e.key === 'Escape') bail();
    };
    const up = (e: KeyboardEvent) => { const k = KEYMAP[e.key.toLowerCase()]; if (k) eng.current.keys.delete(k); };
    const clear = () => {
      eng.current.keys.clear(); eng.current.target = null; eng.current.holding = false;
    };
    window.addEventListener('blur', clear);
    window.addEventListener('keydown', dn);
    window.addEventListener('keyup', up);
    return () => { window.removeEventListener('blur', clear); window.removeEventListener('keydown', dn); window.removeEventListener('keyup', up); };
  }, []);

  useEffect(() => {
    let raf = 0;
    const finish = (o: 'banked' | 'caught', catcher: string | null, trap: string | null, cause: string | null) => {
      const s = eng.current;
      if (s.done) return;
      s.done = true;
      endRef.current(o, s.grabbed.length, catcher, trap, cause);
    };
    const tick = (tms: number) => {
      const s = eng.current;
      if (s.done) return;
      if (!s.t0) s.t0 = Date.now();
      const dt = Math.min(0.05, s.last ? (tms - s.last) / 1000 : 0.016);
      s.last = tms;
      const tSec = Date.now() / 1000;
      const elapsed = (Date.now() - s.t0) / 1000;

      // move (loot slows you)
      let vx = 0, vy = 0;
      if (s.keys.has('up')) vy -= 1; if (s.keys.has('down')) vy += 1;
      if (s.keys.has('left')) vx -= 1; if (s.keys.has('right')) vx += 1;
      const next = moveRaider(s, { x: vx, y: vy }, s.grabbed.length, dt, s.target);
      const stopped = next.x === s.x && next.y === s.y;
      s.x = next.x; s.y = next.y;
      if (s.target && (stopped || Math.hypot(s.x - s.target.x, s.y - s.target.y) < .01)) s.target = null;
      const remainingPause = Math.max(0, Math.ceil((s.offUntil - Date.now()) / 1000));
      if (s.y < B.entryY - 3) s.leftEntry = true;

      // hazards — resolved here, on the raider's client
      if (elapsed > B.raidSeconds) { s.done = true; endRef.current('expired', 0, null, null, null); return; }
      if (!remainingPause && s.y < B.entryY && laserHit(s.x, s.y, tSec)) return finish('caught', null, null, 'laser');
      for (const t of raid.traps) {
        if (Math.hypot(s.x - t.x, s.y - t.y) < B.sentryR + B.playerR) return finish('caught', null, t.id, 'sentry');
      }
      // spotlight: cumulative detection while lit (entry zone is immune)
      let lit = false;
      if (s.y < B.entryY) {
        const cut = Date.now() - 600;
        for (const [, sp] of spotsRef.current ?? new Map<string, Spot>()) {
          if (sp.team !== raid.target_team || sp.ts < cut) continue;
          if (Math.hypot(s.x - sp.x, s.y - sp.y) < B.spotR) { lit = true; s.detBy = sp.player; break; }
        }
      }
      s.det = lit ? s.det + dt : Math.max(0, s.det - dt * 0.8);
      if (s.det >= B.catchSeconds) return finish('caught', s.detBy, null, 'spotlight');

      // Hold the touch control or Space on an uncracked pad.
      let padIdx = -1;
      for (let i = 0; i < B.pads.length; i++) {
        if (!s.grabbed.includes(i) && Math.hypot(s.x - B.pads[i].x, s.y - B.pads[i].y) < B.padR) { padIdx = i; break; }
      }
      if (padIdx >= 0 && (s.keys.has('grab') || s.holding)) {
        if (s.grabPad !== padIdx) { s.grabPad = padIdx; s.grabT = 0; }
        s.grabT += dt;
        if (s.grabT >= B.grabSeconds) { s.grabbed.push(padIdx); s.grabPad = -1; s.grabT = 0; }
      } else { s.grabPad = -1; s.grabT = 0; }

      // escape with loot = banked
      const atExit = s.leftEntry && s.y >= B.entryY && s.grabbed.length > 0;
      const wait = atExit ? exitDelay(elapsed, s.grabbed.length) : 0;
      if (atExit && !wait) { s.done = true; endRef.current('banked', s.grabbed.length, null, null, null); return; }

      // broadcast ~10Hz
      if (tms - s.lastSend > 100) {
        s.lastSend = tms;
        sendPos({ raid: raid.raid_id, player, alias, team: raid.target_team, x: s.x, y: s.y, rooms: s.grabbed.length, det: s.det / B.catchSeconds });
      }
      const spotCut = Date.now() - 600;
      setView({
        wait, target: s.target, charges: s.charges, pause: remainingPause,
        x: s.x, y: s.y, tSec, timeLeft: Math.max(0, Math.ceil(B.raidSeconds - elapsed)),
        grabbed: [...s.grabbed], grabPad: s.grabPad, grabT: s.grabT, det: s.det,
        spots: [...(spotsRef.current?.values() ?? [])].filter((sp) => sp.team === raid.target_team && sp.ts >= spotCut),
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rooms = view.grabbed.length;
  const carry = lootEstimate(enemyVault, rooms);
  const enemy = TEAM[raid.target_team];
  const onPad = B.pads.some((p,i) => !view.grabbed.includes(i) && Math.hypot(view.x-p.x,view.y-p.y)<B.padR);
  const goal = view.wait ? `Exit opens in ${view.wait}s · Stay here`
    : onPad ? 'Hold Grab or Space to collect'
    : rooms ? 'Return to the green exit or risk another pad'
    : 'Tap to move or use arrows · Reach a gold pad';
  function steer(e: React.PointerEvent<SVGSVGElement>) {
    const p = boardCoords(e);
    const clamp = (v: number) => Math.max(B.playerR, Math.min(100-B.playerR, v));
    eng.current.target = { x: clamp(p.x), y: clamp(p.y) };
  }
  function release() { eng.current.holding = false; }

  return (
    <section ref={panel} className="mx-auto w-full max-w-[min(440px,65dvh)] py-1">
      <div className="flex items-center justify-between text-sm font-bold">
        <span className="text-teal-200">{practiceCharges !== undefined ? 'Practice' : enemy.name + ' vault'}</span>
        <span className="text-amber-200">{rooms}/3 · ~{carry}g</span>
        <span className={view.timeLeft <= 10 ? 'text-rose-300' : 'text-white'}>{view.timeLeft}s</span>
      </div>
      <VaultBoard tSec={view.tSec} teamColor={enemy.color} grabbed={view.grabbed}
        raiderX={view.x} raiderY={view.y} target={view.target} paused={view.pause > 0}
        grabProgress={view.grabPad >= 0 ? view.grabT / B.grabSeconds : 0}
        detectionProgress={view.det / B.catchSeconds}
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); steer(e); }}
        onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) steer(e); }}>
        {raid.traps.map((t) => <Sentry key={t.id} x={t.x} y={t.y} color={enemy.color} />)}
        {view.spots.map((sp) => <Spotlight key={sp.player} x={sp.x} y={sp.y} />)}
      </VaultBoard>
      <p role="status" className="my-2 min-h-8 text-center text-xs font-bold text-teal-100">{goal}</p>
      <div className="flex gap-2 text-sm font-bold">
        <button type="button" onClick={bail} className="rounded-xl border border-slate-500 px-3">Exit run</button>
        {practiceCharges !== undefined &&
          <button type="button" disabled={!view.charges} onClick={pause}
            className="flex-1 rounded-xl bg-teal-200 py-3 text-slate-950 disabled:bg-slate-400">
            {view.pause > 0 ? `Off ${view.pause}s · ${view.charges} left` : `Pause · ${view.charges}`}
          </button>}
        <button type="button" onContextMenu={e => e.preventDefault()}
          onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); eng.current.holding = true; }}
          onLostPointerCapture={release} onPointerUp={release} onPointerCancel={release}
          onKeyDown={e => { if (e.key === 'Enter') eng.current.holding = true; }}
          onKeyUp={release} onBlur={release} aria-label="Grab gold"
          className="min-h-12 flex-1 touch-none select-none rounded-xl bg-amber-300 text-slate-950 active:bg-amber-100">
          {view.grabPad >= 0 ? Math.floor(view.grabT/B.grabSeconds*100) + '%' : 'Grab'}
        </button>
      </div>
    </section>
  );
}

// ── Defense: your vault, live intruders, mouse spotlight, sentry placement ──
function DefenseBoard({ myTeam, player, traps, placing, alarmed, intrudersRef, sendSpot, onPlace }: {
  myTeam: 'a' | 'b'; player: string; traps: HeistTrap[]; placing: boolean; alarmed: boolean;
  intrudersRef: React.RefObject<Map<string, Intruder>>;
  sendSpot: (s: LiveSpot) => void;
  onPlace: (x: number, y: number) => void;
}) {
  const mouse = useRef<{ x: number; y: number } | null>(null);

  // Held pointers must refresh before the raider drops stale positions.
  // Keep the same broadcast budget for both mouse and touch.
  useEffect(() => {
    if (placing) return;
    const timer = window.setInterval(() => {
      const p = mouse.current;
      if (p && !document.hidden) sendSpot({player, team: myTeam, ...p});
    }, 100);
    const stop = () => { mouse.current = null; };
    window.addEventListener('blur', stop);
    return () => { window.clearInterval(timer); window.removeEventListener('blur', stop); };
  }, [placing, player, myTeam, sendSpot]);

  // Per-frame render snapshot (lasers animate; intruders arrive via broadcast refs).
  const [view, setView] = useState(() => ({
    tSec: 0, intruders: [] as Intruder[], mouse: null as { x: number; y: number } | null,
  }));

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const cut = Date.now() - 1500;
      setView({
        tSec: Date.now() / 1000,
        intruders: [...(intrudersRef.current?.values() ?? [])].filter((p) => p.team === myTeam && p.ts >= cut),
        mouse: mouse.current ? { ...mouse.current } : null,
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [intrudersRef, myTeam]);

  const mine = TEAM[myTeam];
  const m = view.mouse;
  const ghostOk = m ? trapSpotOk(m.x, m.y) : false;

  return (
    <div className="mt-3">
      <div className="flex items-center justify-between text-xs font-bold">
        <span style={{ color: mine.color }}>{mine.name.toUpperCase()}&apos;S VAULT {placing ? '— tap to place a sentry' : ''}</span>
        {alarmed
          ? <span className="text-rose-300 fx-urgent">🚨 INTRUDER — spotlight them!</span>
          : <span className="text-white/70">Drag to aim</span>}
      </div>
      <VaultBoard
        tSec={view.tSec}
        teamColor={mine.color}
        grabbed={[]}
        onPointerDown={e => { mouse.current = boardCoords(e); }}
        onPointerLeave={() => { mouse.current = null; }}
        onPointerMove={e => { mouse.current = boardCoords(e); }}
        onClick={(e) => { if (placing) { const c = boardCoords(e); onPlace(c.x, c.y); } }}
      >
        {traps.map((t) => <Sentry key={t.id} x={t.x} y={t.y} color={mine.color} />)}
        {view.intruders.map((p) => (
          <g key={p.raid}>
            <Scout x={p.x} y={p.y} carrying={p.rooms > 0} />
            {p.det > 0 && (
              <circle cx={p.x} cy={p.y} r={B.playerR + 2.2} fill="none" stroke="#ff5555" strokeWidth={1}
                strokeDasharray={`${p.det * 2 * Math.PI * (B.playerR + 2.2)} 999`} />
            )}
            <text x={p.x} y={p.y - 4} textAnchor="middle" fontSize={3.4} fill="#ff8a8a" fontWeight={800}>{p.alias}</text>
          </g>
        ))}
        {m && !placing && <Spotlight x={m.x} y={m.y} />}
        {m && placing && (
          <circle cx={m.x} cy={m.y} r={B.sentryR} fill={ghostOk ? 'rgba(125,211,252,0.35)' : 'rgba(255,85,85,0.3)'}
            stroke={ghostOk ? '#7dd3fc' : '#ff5555'} strokeWidth={0.7} strokeDasharray="2 1.5" />
        )}
      </VaultBoard>
      <div className="mt-1.5 flex items-center justify-between text-xs text-white/70">
        <span>⚡ {traps.length}/6 sentries live</span>
        <span className="text-white/70">{view.intruders.length > 0 ? 'Hold the beam on them to catch!' : 'All quiet…'}</span>
      </div>
    </div>
  );
}


function Spotlight({ x, y }: { x: number; y: number }) {
  return (
    <g pointerEvents="none">
      <circle cx={x} cy={y} r={B.spotR} fill="#ffd34d" opacity="0.18" />
      <circle cx={x} cy={y} r={B.spotR} fill="none" stroke="#ffd34d" strokeWidth="0.5" opacity="0.8" />
    </g>
  );
}

function EnergyBar({ energy }: { energy: number }) {
  return (
    <div>
      <div className="flex justify-between text-xs font-bold mb-1">
        <span className="text-sky-200">⚡ ENERGY</span>
        <span className="tabular-nums text-white/80">{energy}/100</span>
      </div>
      <div className="relative h-3 rounded-full overflow-hidden bg-black/40">
        <div className="h-full transition-all duration-500" style={{ width: `${energy}%`, background: 'linear-gradient(90deg,#7dd3fc,#ffd34d)' }} />
        {/* cost ticks: sentry 30, raid 60 */}
        <div className="absolute inset-y-0 border-l border-white/50" style={{ left: `${HEIST_COST.sentry}%` }} />
        <div className="absolute inset-y-0 border-l border-white/80" style={{ left: `${HEIST_COST.raid}%` }} />
      </div>
    </div>
  );
}

function GoldBar({ a, b, raidersA = 0, raidersB = 0 }: { a: number; b: number; raidersA?: number; raidersB?: number }) {
  const total = a + b || 1;
  return (
    <div>
      <div className="flex justify-between text-xs font-bold mb-1">
        <span style={{ color: TEAM.a.color }}>🔴 {a}g{raidersA > 0 ? ` · 🥷×${raidersA}` : ''}</span>
        <span style={{ color: TEAM.b.color }}>{raidersB > 0 ? `🥷×${raidersB} · ` : ''}{b}g 🟣</span>
      </div>
      <div className="flex h-5 rounded-full overflow-hidden bg-black/30">
        <div style={{ width: `${(a / total) * 100}%`, background: TEAM.a.color }} className="transition-all" />
        <div style={{ width: `${(b / total) * 100}%`, background: TEAM.b.color }} className="transition-all" />
      </div>
    </div>
  );
}

const msg = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.');
function Vault({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <main className="flex flex-1 flex-col w-full text-white" style={{ background: VAULT }}>
      <div
        className={`flex flex-1 flex-col w-full mx-auto px-4 pt-5 pb-8 ${
          wide ? 'max-w-md md:max-w-6xl md:justify-center md:px-12' : 'max-w-md'
        }`}
      >
        {children}
      </div>
    </main>
  );
}
