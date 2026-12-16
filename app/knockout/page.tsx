'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, FlaskConical, MountainSnow } from 'lucide-react';
import KnockoutPeak from '@/components/knockout-peak';
import Glacier from './glacier';
import Climb from './climb';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/use-user';
import { SUBJECTS, type Subject } from '@/lib/questions';
import AnswerTile from '@/components/answer-tile';
import CountUp from '@/components/count-up';
import MathText from '@/components/math-text';
import { celebrate } from '@/lib/confetti';
import Avatar from '@/components/avatar';
import { useJuice, atEvent, TimerBar, StreakFlame, type JuiceAt } from '@/components/juice';
import {
  koQuickJoin, koJoin, koRejoin, koState, koMyState, koSubmit, koStart, koAdvance, koResults, koRecentOut,
  koPowerup, koUsePowerup, subscribeRoom, type KoState, type KoMe, type KoResult,
} from '@/lib/knockout';
import { startHeartbeat, saveArenaSession, loadArenaSession, clearArenaSession, type ArenaSession } from '@/lib/presence';

const ARENA = 'radial-gradient(ellipse at top,#273565,#131f3e 55%,#0e1730)';

export default function KnockoutPage() {
  const sb = useMemo(() => createClient(), []);
  const { user } = useUser();
  const [glacier, setGlacier] = useState(false);
  const [practice, setPractice] = useState(false);
  const [enteredAlias, setAlias] = useState<string | null>(null);
  const alias = enteredAlias ?? (user?.email ?? '').split('@')[0].slice(0,16);
  const [subject, setSubject] = useState<Subject>('biology');
  const [year, setYear] = useState<11 | 12>(12);
  const [code, setCode] = useState('');

  const [room, setRoom] = useState('');
  const [player, setPlayer] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [st, setSt] = useState<KoState | null>(null);
  const [me, setMe] = useState<KoMe | null>(null);
  const [receipt, setAnswered] = useState<{ choice: number; round: number; correct: boolean; correct_index: number; points: number } | null>(null);
  const answered = receipt && receipt.round === st?.round ? receipt : null;
  const [results, setResults] = useState<KoResult[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [koFlash, setKoFlash] = useState(0);
  const [koFlashNames, setKoFlashNames] = useState<string[]>([]);
  const [powerup, setPowerup] = useState<'shield' | 'double' | null>(null);
  const [puUsedRound, setPuUsedRound] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const roundRef = useRef({ round: -2, alive: 0 });
  // Juice Kit FX — bursts/floats anchor to the tapped tile; screen shakes on elimination.
  const juice = useJuice();
  const lastTap = useRef<JuiceAt | undefined>(undefined);
  const [streak, setStreak] = useState(0); // consecutive correct answers this game
  const wasAlive = useRef<boolean | null>(null);

  const subRef = useRef<(() => void) | null>(null);
  const hbRef = useRef<(() => void) | null>(null);
  const [resume, setResume] = useState<ArenaSession | null>(null);
  const drive = useRef({ st: null as KoState | null, room: '', startFired: false, advanceRound: -2 });
  const liveQuestion = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (st?.status !== 'active') return;
    liveQuestion.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [st?.round, st?.status]);

  const session = useRef(0);
  const syncId = useRef(0);
  const applied = useRef(0);
  const [syncFailed, setSyncFailed] = useState(false);
  const flashId = useRef(0);
  const pending = useRef<number | null>(null);

  useEffect(() => () => {
    session.current++;
    subRef.current?.(); hbRef.current?.();
  }, []);

  // Drop recovery: a stashed session means a refresh/crash mid-game — offer to rejoin.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setResume(loadArenaSession('knockout'));
  }, []);
  async function rejoin(s: ArenaSession) {
    setBusy(true); setErr('');
    try {
      const r = await koRejoin(sb, s.code, s.alias);
      if (!r) throw new Error('Could not find your player in that game.');
      setAlias(s.alias); setCode(s.code); setResume(null);
      await enter(r.room_id, r.player_id);
    } catch (e) {
      clearArenaSession('knockout'); setResume(null); setErr(msg(e));
    } finally { setBusy(false); }
  }

  async function sync(rm = room, pl = player) {
    if (!rm) return;
    const current = session.current;
    const request = ++syncId.current;
    try {
      const s = await koState(sb, rm);
      if (current !== session.current || request < applied.current) return;
      if (!s) throw new Error('Room unavailable');
      const state = s.status === 'active' ? await koMyState(sb, pl) : null;
      if (current !== session.current || request < applied.current) return;
      if (s.status === 'active' && !state) throw new Error('Player unavailable');
      applied.current = request;
      setSyncFailed(false);
      if (state) {
        setMe(state);
        if (state.powerup_used_round != null) setPuUsedRound(state.powerup_used_round);
      }
      if (drive.current.st?.round !== s.round || s.status === 'finished') {
        pending.current = null;
        setBusy(false);
        setErr('');
      }
      const pr = roundRef.current;
      if (s.status === 'active' && s.round > pr.round && pr.round >= 0 && pr.alive > s.alive) {
        const flash = ++flashId.current;
        setKoFlash(pr.alive - s.alive);
        setKoFlashNames([]);
        koRecentOut(sb, rm, pr.round).then(names => {
          if (flashId.current === flash) setKoFlashNames(names);
        }).catch(() => {});
        window.setTimeout(() => {
          if (flashId.current !== flash) return;
          flashId.current++;
          setKoFlash(0); setKoFlashNames([]);
        }, 2600);
      }
      roundRef.current = { round: s.round, alive: s.alive };
      drive.current.st = s;
      setSt(s);
      if (s.status === 'finished') {
        clearArenaSession('knockout');
        if (!results.length) {
          const rows = await koResults(sb, rm);
          if (!rows.length) throw new Error('Results unavailable');
          if (current === session.current && applied.current === request) setResults(rows);
        }
      }
    } catch {
      if (current === session.current && request >= applied.current) setSyncFailed(true);
    }
  }
  const syncRef = useRef(sync);
  useEffect(() => { syncRef.current = sync; });

  // self-driving clock: start the game when the lobby countdown ends; advance a
  // round when its timer expires (idempotent server-side).
  useEffect(() => {
    if (!room) return;
    const t = setInterval(() => {
      const d = drive.current;
      const ms = Date.now();
      setNow(ms);
      if (!d.st || !d.room) return;
      const current = session.current;
      const refresh = () => {
        if (current === session.current) return syncRef.current();
      };
      const failed = () => {
        if (current === session.current) setSyncFailed(true);
      };
      if (d.st.status === 'lobby' && d.st.players >= 2 && d.st.starts_at && ms >= new Date(d.st.starts_at).getTime() && !d.startFired) {
        d.startFired = true;
        koStart(sb, d.room).then(refresh, failed);
      }
      if (d.st.status === 'active' && d.st.round_started_at) {
        const deadline = new Date(d.st.round_started_at).getTime() + d.st.per_q_seconds * 1000;
        if (ms >= deadline + 400 && d.advanceRound !== d.st.round) {
          d.advanceRound = d.st.round;
          koAdvance(sb, d.room, d.st.round).then(refresh, failed);
        }
      }
    }, 500);
    return () => clearInterval(t);
  }, [sb, room]);

  // The moment YOU get knocked out: red flash + shake + skull float.
  useEffect(() => {
    if (me == null) return;
    if (wasAlive.current === true && !me.alive) {
      juice.flash('red'); juice.shake();
      juice.float('💀 OUT', { tone: 'red', big: true });
      juice.buzz([60, 40, 120]);
    }
    wasAlive.current = me.alive;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me?.alive]);

  const celebrated = useRef(false);
  useEffect(() => {
    if (st?.status === 'finished' && results.length && !celebrated.current) {
      const mine = results.find((r) => r.is_me);
      if (mine?.rank === 1) { celebrated.current = true; celebrate(true); }
    }
  }, [st?.status, results]);

  async function enter(rm: string, pl: string) {
    const current = ++session.current;
    drive.current.room = rm;
    setNow(Date.now());
    roundRef.current = {round: -2, alive: 0};
    setRoom(rm); setPlayer(pl);
    setPowerup(null); setPuUsedRound(null);
    setStreak(0); wasAlive.current = null;
    drive.current.startFired = false; drive.current.advanceRound = -2;
    subRef.current?.();
    subRef.current = subscribeRoom(sb, rm, () => {
      if (session.current === current) void syncRef.current(rm, pl);
    });
    hbRef.current?.();
    hbRef.current = startHeartbeat(sb, 'knockout', pl);
    await sync(rm, pl);
    if (current !== session.current) return;
    koPowerup(sb, pl).then(value => { if (current === session.current) setPowerup(value); }).catch(() => {});
  }
  async function activatePowerup() {
    if (!st || st.status !== 'active' || !player || !me?.alive || powerup === null || puUsedRound !== null || answered || busy || pending.current !== null) return;
    pending.current = st.round;
    setBusy(true); setErr('');
    const round = st.round;
    const current = session.current;
    try {
      const activated = await koUsePowerup(sb, player, round);
      if (current !== session.current) return;
      if (activated) setPuUsedRound(round);
      else if (pending.current === round) setErr('Power-up unavailable. You can still answer.');
    } catch (e) {
      if (current === session.current && pending.current === round) setErr(msg(e));
    } finally {
      if (current === session.current && pending.current === st.round) { pending.current = null; setBusy(false); }
    }
  }

  async function quickPlay() {
    if (!alias.trim()) return;
    setBusy(true); setErr('');
    try {
      const r = await koQuickJoin(sb, subject, year, alias);
      setCode(r.code);
      saveArenaSession('knockout', { code: r.code, room: r.room_id, player: r.player_id, alias });
      sb.rpc('increment_quest', { p_metric: 'arena_game', p_amount: 1 }).then(undefined, () => {});
      await enter(r.room_id, r.player_id);
    }
    catch (e) { setErr(msg(e)); } finally { setBusy(false); }
  }
  async function joinByCode() {
    if (joinCode.length < 6 || !alias.trim()) return;
    setBusy(true); setErr('');
    try {
      const r = await koJoin(sb, joinCode, alias);
      setCode(joinCode);
      saveArenaSession('knockout', { code: joinCode, room: r.room_id, player: r.player_id, alias });
      sb.rpc('increment_quest', { p_metric: 'arena_game', p_amount: 1 }).then(undefined, () => {});
      await enter(r.room_id, r.player_id);
    }
    catch (e) { setErr(msg(e)); } finally { setBusy(false); }
  }
  async function answer(choice: number) {
    if (!st || st.status !== 'active' || !me?.alive || busy || pending.current !== null || answered) return;
    const current = session.current;
    pending.current = st.round;
    setBusy(true); setErr('');
    try {
      const r = await koSubmit(sb, player, st.round, choice);
      if (session.current !== current || drive.current.st?.round !== st.round || drive.current.st.status !== 'active') return;
      setAnswered({ ...r, choice, round: st.round });
      if (r.correct) {
        setStreak((s) => s + 1);
        juice.correct(`+${r.points}`, lastTap.current);
      } else {
        setStreak(0);
        if (puUsedRound === st.round && powerup === 'shield') {
          juice.flash('blue');
          juice.float('🛡️ SAVED', { tone: 'blue', at: lastTap.current });
        } else {
          juice.wrong('✗', lastTap.current);
        }
      }
    } catch (e) {
      if (current === session.current && drive.current.st?.round === st.round) setErr(msg(e));
    } finally {
      if (current === session.current && pending.current === st.round) { pending.current = null; setBusy(false); }
    }
  }
  function reset() {
    session.current++; flashId.current++;
    drive.current.room = ''; drive.current.st = null;
    pending.current = null; setSyncFailed(false); celebrated.current = false;
    setBusy(false); setErr(''); setResume(null); setKoFlash(0); setKoFlashNames([]);
    subRef.current?.();
    hbRef.current?.(); hbRef.current = null;
    clearArenaSession('knockout');
    setRoom(''); setPlayer(''); setSt(null); setMe(null); setResults([]); setAnswered(null); setJoinCode('');
    setPowerup(null); setPuUsedRound(null);
    setStreak(0); wasAlive.current = null;
  }

  const secs = (target: string | null, add = 0) =>
    target ? Math.max(0, Math.ceil((new Date(target).getTime() + add - now) / 1000)) : 0;

  if (glacier && !room) return <Arena wide><Glacier exit={() => setGlacier(false)} /></Arena>;
  if (practice && !room) return <Arena wide><Climb exit={() => setPractice(false)} /></Arena>;

  // ---------- PICK ----------
  if (!room) {
    return (
      <Arena>
        <Link href="/games" className="mb-3 self-start text-sm font-bold text-cyan-100">← All games</Link>
        <KnockoutPeak progress={0.36} />
        <h1 className="mt-4 text-4xl font-black">Knockout</h1>
        <p className="mt-1 text-sm text-slate-200">Survive each round and climb to the summit.</p>
        <button onClick={() => setPractice(true)} disabled={busy}
          className="mt-4 flex items-center gap-3 rounded-2xl border border-teal-200/40 bg-teal-900/50 bg-cover bg-center p-3 text-left active:translate-y-0.5"
          style={{ backgroundImage: 'linear-gradient(90deg,#091632f2,#091632cf 62%,#09163266),url(/art/alpine/ascent.webp)' }}>
          <MountainSnow className="shrink-0 text-teal-200" />
          <span className="flex-1"><b className="block text-lg">Solo climb</b>
            <span className="block text-sm text-teal-100">Six Chemistry rounds · One shield</span></span>
          <ChevronRight className="shrink-0" />
        </button>
        <button onClick={() => setGlacier(true)} disabled={busy}
          className="mt-3 flex items-center gap-3 rounded-2xl border border-sky-200/40 bg-sky-900/50 bg-cover bg-center p-3 text-left active:translate-y-0.5"
          style={{ backgroundImage: 'linear-gradient(90deg,#091632f2,#091632cf 62%,#09163266),url(/art/alpine/shelf.webp)' }}>
          <FlaskConical className="shrink-0 text-sky-200" />
          <span className="flex-1"><b className="block text-lg">Glacier Lab</b>
            <span className="block text-sm text-sky-100">Mix solutions · Three solo missions</span></span>
          <ChevronRight className="shrink-0" />
        </button>
        <h2 className="mt-5 text-xl font-bold">Play live</h2>
        <p className="mt-1 text-sm text-slate-200">Two or more players. Miss a question and you risk elimination. If everyone misses, everyone stays.</p>

        {resume && (
          <button onClick={() => rejoin(resume)} disabled={busy}
            className="mt-5 w-full rounded-2xl border border-gold/60 bg-gold/20 px-4 py-3 text-left active:translate-y-0.5 disabled:opacity-40">
            <span className="font-display font-extrabold text-gold">↩️ Rejoin game {resume.code}</span>
            <span className="block text-sm text-white/70">Pick up where you left off as {resume.alias} — your score is safe.</span>
          </button>
        )}

        <input aria-label="Your name" value={alias} onChange={(e) => setAlias(e.target.value)} placeholder="Your name" maxLength={20}
          className="mt-5 w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-white placeholder-white/70 outline-none focus:border-white/50" />

        <div className="mt-3 flex flex-wrap gap-2 pb-1">
          {SUBJECTS.map((s) => (
            <button key={s.id} aria-pressed={subject === s.id} onClick={() => setSubject(s.id)}
              className={`whitespace-nowrap rounded-full min-h-11 px-3 py-1.5 text-sm font-semibold ${subject === s.id ? 'bg-white text-ink' : 'bg-white/10 text-white/80'}`}>{s.label}</button>
          ))}
        </div>
        <div className="mt-2 flex gap-2">
          {[11, 12].map((y) => (
            <button key={y} aria-pressed={year === y} onClick={() => setYear(y as 11 | 12)}
              className={`rounded-full min-h-11 px-3 py-1 text-sm font-semibold ${year === y ? 'bg-gold text-ink' : 'bg-white/10 text-white/80'}`}>Year {y}</button>
          ))}
        </div>

        <button onClick={quickPlay} disabled={busy || !alias.trim()}
          className="mt-6 w-full rounded-2xl bg-gold text-ink px-6 py-5 text-lg font-display font-extrabold active:translate-y-0.5 disabled:opacity-40"
          style={{ boxShadow: '0 4px 0 #a87f3f' }}>
          ⚡ Quick Play
        </button>

        <div className="mt-4 flex gap-2">
          <input aria-label="Room code" value={joinCode} onChange={(e) => setJoinCode(e.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6))}
            placeholder="CODE" className="min-w-0 flex-1 rounded-xl bg-white/10 border border-white/20 px-4 py-2.5 tracking-[0.2em] text-white placeholder-white/70 outline-none focus:border-white/50" />
          <button onClick={joinByCode} disabled={busy || joinCode.length < 6 || !alias.trim()}
            className="rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold disabled:opacity-40">Join</button>
        </div>
        {err && <p className="mt-3 text-rose-300 text-sm">{err}</p>}
        <Link href="/" className="mt-6 text-center text-sm text-white/75 underline">Home</Link>
      </Arena>
    );
  }

  const retry = syncFailed && (
    <div className="mt-3 text-center text-sm">
      <p role="alert">Couldn’t refresh the game.</p>
      <button className="min-h-11 px-4 font-bold text-cyan-100 underline" onClick={() => {
        drive.current.startFired = false;
        drive.current.advanceRound = -2;
        void sync();
      }}>Retry</button>
    </div>
  );

  if (!st || (st.status === 'finished' && !results.length)) {
    return (
      <Arena>
        <KnockoutPeak progress={0} />
        {retry || <p role="status" className="mt-4 text-center">{st ? 'Loading results…' : 'Joining game…'}</p>}
        <button onClick={reset} className="mt-4 min-h-11 text-sm underline">Leave</button>
      </Arena>
    );
  }

  // ---------- LOBBY ----------
  if (st.status === 'lobby') {
    const enough = st.players >= 2;
    const countdown = secs(st.starts_at);
    return (
      <Arena>
        <KnockoutPeak progress={0} />
        <p className="mt-6 text-center text-slate-200 text-sm font-semibold">SHARE TO JOIN</p>
        <div className="text-[clamp(2rem,10vw,3.5rem)] font-display font-black tracking-[0.12em] text-center py-5">{code}</div>
        <p className="text-center text-2xl font-display font-extrabold">
          {enough ? (countdown > 0 ? `Starting in ${countdown}…` : 'Starting…') : 'Waiting for players…'}
        </p>
        <p className="text-center text-white/60 mt-1">{st.players} in the arena</p>
        {!enough && <p className="text-center text-white/75 text-sm mt-2">Needs at least 2 players to start.</p>}
        {err && <p className="mt-3 text-rose-300 text-sm text-center">{err}</p>}
        {retry}
        <button onClick={reset} className="mt-8 text-center text-sm text-white/75 underline">Leave</button>
      </Arena>
    );
  }

  // ---------- FINISHED ----------
  if (st.status === 'finished') {
    const mine = results.find((r) => r.is_me);
    const rounds = mine ? (mine.alive ? st.total : (mine.eliminated_round ?? 0) + 1) : 0;
    const xp = mine ? 15 + rounds * 8 + (mine.alive ? 70 : 0) : 0;
    return (
      <Arena>
        <KnockoutPeak progress={mine?.alive ? 1 : (mine?.eliminated_round ?? 0) / Math.max(st.total,1)} status={mine?.alive ? 'win' : 'out'} />
        <p className="mt-4 text-gold font-display font-bold text-sm">KNOCKOUT OVER</p>
        <div className="text-center my-3">
          <div className="lg-pop text-7xl">{mine?.rank === 1 ? '👑' : mine && mine.rank <= 3 ? '🏆' : '💀'}</div>
          <h1 className="mt-2 text-3xl font-display font-extrabold">{mine ? `#${mine.rank}` : 'Done'}</h1>
          {mine && (user
            ? <p className="mt-1 text-gold font-display font-bold">+<CountUp to={xp} /> XP · saved to your League</p>
            : <p className="mt-1 text-white/60 text-sm">Sign in before a game to earn XP.</p>)}
        </div>
        <ol className="space-y-2">
          {results.slice(0, 8).map((r) => (
            <li key={r.rank} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${r.is_me ? 'bg-gold/25 border border-gold/60' : 'bg-white/10'}`}>
              <span className="w-6 text-center">{r.rank === 1 ? '👑' : r.rank}</span>
              <Avatar seed={r.alias} size={34} className="rounded-full shrink-0" />
              <span className="font-medium flex-1 truncate">{r.alias}{r.is_me ? ' (you)' : ''}</span>
              <span className="tabular-nums font-bold">{r.score}</span>
            </li>
          ))}
        </ol>
        <button onClick={reset} className="mt-8 w-full rounded-2xl bg-gold text-ink px-6 py-4 font-display font-extrabold" style={{ boxShadow: '0 4px 0 #a87f3f' }}>
          Play again
        </button>
        <Link href="/" className="mt-3 text-center text-sm text-white/75 underline">Home</Link>
      </Arena>
    );
  }

  // ---------- ACTIVE (round) ----------
  const eliminated = me && !me.alive;
  const position = (me?.eliminated_round ?? st.round) / Math.max(1, st.total);
  const tLeft = secs(st.round_started_at, st.per_q_seconds * 1000);
  return (
    <Arena wide>
      {juice.overlay}
      <div className={juice.shakeClass}>
      <div className="relative mx-auto mb-3 max-w-sm">
        <KnockoutPeak compact progress={position} status={eliminated ? 'out' : powerup === 'shield' && puUsedRound === st.round ? 'shield' : 'normal'} />
        {koFlash > 0 && (
          <div role="status" className="absolute inset-x-1 bottom-1 rounded-xl bg-slate-950/90 px-2 py-1 text-center text-sm font-bold text-rose-100 [overflow-wrap:anywhere]">
            💀 {koFlashNames.length > 0
              ? `${koFlashNames.slice(0, 2).join(', ')}${koFlashNames.length > 2 ? ` +${koFlashNames.length - 2}` : ''} knocked out!`
              : `${koFlash} knocked out!`}
            {' · '}{st.alive} left
          </div>
        )}
      </div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-white/60">Q{st.round + 1}/{st.total}</span>
        <span className="font-bold">🟢 {st.alive} alive</span>
        {streak >= 2 && !eliminated ? <StreakFlame combo={streak} className="text-xs !px-2 !py-0.5" /> : <span className="text-amber-200">{me?.score ?? 0} pts</span>}
      </div>
      <div className="mt-1">
        <TimerBar secondsLeft={tLeft} totalSeconds={st.per_q_seconds} trackClass="bg-black/30" />
      </div>

      {retry}
      {eliminated && (
        <div className="mt-4 rounded-xl bg-black/30 border border-white/10 px-4 py-2 text-center text-sm">
          💀 You’re out{me?.eliminated_round != null ? ` — survived ${me.eliminated_round + 1} rounds` : ''}. Watching…
        </div>
      )}

      <h2 ref={liveQuestion} tabIndex={-1} className="mt-4 text-xl outline-none md:text-3xl md:text-center font-display font-bold leading-snug"><MathText text={st.stem ?? ''} /></h2>

      {me?.alive && powerup && (
        <div className="mt-3">
          {puUsedRound === st.round ? (
            <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/50 px-4 py-2 text-center text-sm font-bold text-emerald-200">
              {powerup === 'shield' ? '🛡️ Shield active — a wrong answer won’t knock you out' : '✨ Double active — 2× points this round'}
            </div>
          ) : puUsedRound !== null ? (
            <div className="rounded-xl bg-white/5 border border-white/10 px-4 py-2 text-center text-xs text-white/75">
              {powerup === 'shield' ? '🛡️ Shield' : '✨ Double'} already used
            </div>
          ) : !answered && tLeft > 0 ? (
            <button onClick={activatePowerup} disabled={busy}
              className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500/25 to-amber-400/25 border border-white/25 px-4 py-2.5 text-center text-sm font-display font-extrabold active:translate-y-0.5 disabled:opacity-40">
              {powerup === 'shield' ? '🛡️ Use Shield — survive one wrong answer' : '✨ Use Double — 2× points this round'}
            </button>
          ) : null}
        </div>
      )}

      <div className="mt-4 grid gap-3 md:grid-cols-2" onPointerDownCapture={(e) => { lastTap.current = atEvent(e); }}>
        {(st.options ?? []).map((o, i) => (
          <AnswerTile key={i} index={i}
            disabled={busy || !!answered || !me?.alive || tLeft <= 0}
            onClick={eliminated ? undefined : () => answer(i)}
            reveal={answered ? (i === answered.correct_index ? 'correct' : i === answered.choice ? 'wrong' : 'dim') : null}>
            <MathText text={o} />
          </AnswerTile>
        ))}
      </div>

      {answered && !eliminated && (
        <p role="status" className={`mt-4 text-center font-display font-extrabold ${answered.correct ? 'text-green-300' : 'text-rose-300'}`}>
          {answered.correct
            ? `✓ +${answered.points}${puUsedRound === st.round && powerup === 'double' ? ' (✨2×)' : ''} — survive the round!`
            : puUsedRound === st.round && powerup === 'shield'
              ? '✗ Wrong — but 🛡️ Shield saves you!'
              : '✗ Wrong — you might be out…'}
        </p>
      )}
      {err && <p className="mt-3 text-rose-300 text-sm text-center">{err}</p>}
      </div>
    </Arena>
  );
}

const msg = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.');
function Arena({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <main className="flex flex-1 flex-col w-full text-white" style={{ background: ARENA }}>
      <div
        className={`flex flex-1 flex-col w-full mx-auto px-4 pt-4 pb-10 ${
          wide ? 'max-w-3xl md:px-8' : 'max-w-md'
        }`}
      >
        {children}
      </div>
    </main>
  );
}
