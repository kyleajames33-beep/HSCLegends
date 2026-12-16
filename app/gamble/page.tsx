'use client';

import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/use-user';
import { getQuizQuestions, SUBJECTS, type Subject } from '@/lib/questions';
import { useJuice, TimerBar, atEvent } from '@/components/juice';
import MathText from '@/components/math-text';
import AnswerTile from '@/components/answer-tile';
import {
  gambleQuickJoin, gambleJoin, gambleRejoin, gambleState, gambleMe, gambleSubmit, gambleDecide, gambleLeaderboard,
  gambleStart, gambleAdvance, gambleGetPartner, gambleAssignPairs, gambleDecideDefault, gambleBotDecide,
  gamblePopulateQuestions, gambleGetResult,
  subscribeGamble,
  type GambleState, type GambleMe, type GambleResultRow, type GambleLeader,
} from '@/lib/gamble';
import { Decisions, History, RevealCard, Stage, primary } from '@/components/gamble-ui';
import { readDeal, type Deal } from '@/lib/gamble-relay';
import { Relay } from './relay';
import Practice from './practice';
import { startHeartbeat, saveArenaSession, loadArenaSession, clearArenaSession, type ArenaSession } from '@/lib/presence';

const Summit = dynamic(() => import('./summit'), {
  loading: () => <p role="status">Loading Summit Pact…</p>,
});

type Phase = 'summit' | 'solo' | 'pick' | 'loading' | 'lobby' | 'play' | 'finished';
type RoundPhase = 'question' | 'decision' | 'reveal';

const TOTAL_ROUNDS = 6;
const DECISION_SECONDS = 5;
const REVEAL_SECONDS = 4; // the reveal is the payoff — give it time to land

function Table({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 flex-col w-full text-white bg-linear-to-b from-[#111633] via-[#292045] to-[#19152e]">
      <div className="flex flex-1 flex-col w-full max-w-lg mx-auto px-4 pt-4 pb-10 [overflow-wrap:anywhere]">
        {children}
      </div>
    </main>
  );
}

function questionClosed(st: GambleState) {
  return !st.round_started_at || Date.now() >= Date.parse(st.round_started_at) + st.per_q_seconds * 1000;
}

type Receipt = { correct: boolean; correct_index: number; points_earned: number };

export default function GamblePage() {
  const sb = useMemo(() => createClient(), []);
  const { user } = useUser();
  const juice = useJuice();

  // Lobby/room state
  const [phase, setPhase] = useState<Phase>('pick');
  const [err, setErr] = useState('');
  const [typed, setAlias] = useState<string | null>(null);
  const alias = typed ?? (user?.email ?? '').split('@')[0].slice(0, 16);
  const [subject, setSubject] = useState<Subject>('biology');
  const [year, setYear] = useState<11 | 12>(12);
  const [code, setCode] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [resume, setResume] = useState<ArenaSession | null>(null);

  // Game state
  const [room, setRoom] = useState('');
  const [player, setPlayer] = useState('');
  const [st, setSt] = useState<GambleState | null>(null);
  const [me, setMe] = useState<GambleMe | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [leaders, setLeaders] = useState<GambleLeader[]>([]);
  const [busy, setBusy] = useState(false);

  // Round state
  const [roundPhase, setRoundPhase] = useState<RoundPhase>('question');
  const [answered, setAnswered] = useState<Receipt | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [partner, setPartner] = useState('');
  const [partnerAlias, setPartnerAlias] = useState('');
  const [myChoice, setMyChoice] = useState<'share' | 'steal' | null>(null);
  const [bot, setBot] = useState(false);
  const [lastReveal, setLastReveal] = useState<Deal | null>(null);
  const [history, setHistory] = useState<Deal[]>([]);

  // Refs for async operations
  const subRef = useRef<(() => void) | null>(null);
  const hbRef = useRef<(() => void) | null>(null);
  const drive = useRef({ st: null as GambleState | null, room: '' });
  const session = useRef(0);
  const serial = useRef(0);
  const applied = useRef(0);
  const ansRound = useRef(-1);
  const decideRound = useRef(-1);
  const defaultedRound = useRef(-1);      // my auto-SHARE fired for this round
  const partnerDefaultedRound = useRef(-1); // partner failsafe auto-SHARE fired
  const advancedRound = useRef(-1);       // gambleAdvance fired after this round's reveal
  const botRound = useRef(-1);            // bot decision fired for this round
  const revealAt = useRef(0);             // when the reveal hit this client (min display time)
  const lastPoll = useRef(0);             // throttle for the reveal fallback poll
  const syncRef = useRef<(rm?: string, pid?: string) => Promise<void>>(() => Promise.resolve());

  useEffect(() => {
    const id = window.setTimeout(() => setResume(loadArenaSession('gamble')), 0);
    return () => {
      session.current = -1;
      window.clearTimeout(id);
      subRef.current?.();
      hbRef.current?.();
    };
  }, []);

  async function rejoin(s: ArenaSession) {
    const token = session.current;
    setBusy(true);
    setErr('');
    try {
      const r = await gambleRejoin(sb, s.code, s.alias);
      if (session.current !== token) return;
      if (!r) {
        clearArenaSession('gamble');
        setResume(null);
        throw new Error('Could not find your player in that game.');
      }
      await enter(r.room_id, r.player_id, s.code, s.alias);
    } catch (e) {
      setErr(msg(e));
    } finally {
      setBusy(false);
    }
  }

  function current(token: number, round: number) {
    const state = drive.current.st;
    return token === session.current && state?.status === 'active' && state.round === round;
  }

  function reveal(row: GambleResultRow, pid: string) {
    const { st: state, room: rm } = drive.current;
    if (state?.status !== 'active' || revealAt.current) return;
    const deal = readDeal(row, rm, state.round, pid);
    if (!deal) return;
    revealAt.current = Date.now();
    setHistory(prev => [...prev, deal]);
    setLastReveal(deal);
    setRoundPhase('reveal');
    setErr('');
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      juice.flash(deal.earned > 0 ? 'gold' : 'red');
      juice.burst({ tone: deal.earned > 0 ? 'green' : 'red' });
    }
  }

  async function sync(rm = room, pid = player) {
    const token = session.current;
    const id = ++serial.current;
    try {
      const [s, mine] = await Promise.all([gambleState(sb, rm), gambleMe(sb, pid)]);
      const prev = drive.current.st;
      if (token !== session.current || id < applied.current || prev?.status === 'finished') return;
      if (!s || !mine) throw new Error('Room unavailable. Try reconnecting.');
      if (prev?.status === 'active' && (s.status === 'lobby' || prev.round > s.round)) return;
      applied.current = id;
      drive.current = { st: s, room: rm };
      setSt(s);
      setMe(mine);
      if (s.status !== 'active') setErr('');
      if (s.status === 'finished') {
        clearArenaSession('gamble');
        hbRef.current?.();
        subRef.current?.();
        setPhase('finished');
        const lbs = await gambleLeaderboard(sb);
        if (token === session.current) setLeaders(lbs);
      } else if (s.status === 'active' && (prev?.status !== 'active' || s.round !== prev.round)) {
        setErr('');
        const ms = Date.now();
        setNow(ms);
        setRoundPhase(s.round_started_at && ms >= Date.parse(s.round_started_at) + 1000*s.per_q_seconds ? 'decision' : 'question');
        setBusy(false);
        setAnswered(null);
        setPicked(null);
        setMyChoice(null);
        setLastReveal(null);
        setPartner('');
        setPartnerAlias('');
        setBot(false);
        revealAt.current = 0;
        lastPoll.current = 0;
        // Keep a same-tab rejoin from giving a second try on a graded question.
        try {
          const cached = JSON.parse(sessionStorage.getItem('relay-receipt') || 'null');
          if (cached?.room === rm && cached.player === pid && cached.round === s.round) {
            setPicked(cached.picked);
            setAnswered(cached.receipt);
            ansRound.current = s.round;
          }
        } catch { /* Storage may be unavailable. Only server results pay points. */ }
        setPhase('play');
      }
    } catch (e) {
      if (token === session.current && id >= applied.current) setErr(msg(e));
    }
  }

  useEffect(() => { syncRef.current = sync; });

  // Catch a missed start or advance after backgrounding a phone.
  useEffect(() => {
    if (!room || phase === 'finished') return;
    const refresh = () => {
      if (!document.hidden) void syncRef.current(room, player);
    };
    document.addEventListener('visibilitychange', refresh);
    const id = window.setInterval(refresh, phase === 'lobby' ? 5000 : 12000);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      window.clearInterval(id);
    };
  }, [room, player, phase]);

  const receivePolledDeal = useEffectEvent((row: GambleResultRow) => {
    if (revealAt.current) return;
    reveal(row, player);
    if (revealAt.current) void sync(room, player);
  });

  // Self-driving clock. The server room row (round, round_started_at) is the
  // source of truth; this drives the local question → decision → reveal flow
  // and fires the idempotent server nudges (defaults, advance) on schedule.
  useEffect(() => {
    if (phase !== 'play' || !st) return;
    const token = session.current;
    const round = st.round;
    function advance() {
      if (advancedRound.current === round) return;
      advancedRound.current = round;
      gambleAdvance(sb, room, round + 1).then(() => {
        if (current(token, round)) void syncRef.current(room, player);
      }).catch(() => {
        if (current(token, round)) {
          setErr('Waiting to reconnect…');
          setTimeout(() => { if (current(token, round)) advancedRound.current = -1; }, 2000);
        }
      });
    }
    const tick = setInterval(() => {
      if (!current(token, round) || !st.round_started_at) return;
      const ms = Date.now();
      setNow(ms);
      const elapsed = (ms - Date.parse(st.round_started_at))/1000 - st.per_q_seconds;
      if (roundPhase === 'question' && elapsed >= 0 && !revealAt.current) setRoundPhase('decision');

      if (roundPhase === 'decision' && !revealAt.current) {
        if (partner && elapsed >= DECISION_SECONDS && !myChoice && defaultedRound.current !== round) {
          defaultedRound.current = round;
          gambleDecideDefault(sb, player, room, round).then(() => {
            if (current(token, round) && decideRound.current !== round) setMyChoice('share');
          }).catch(() => {
            setTimeout(() => { if (current(token, round)) defaultedRound.current = -1; }, 1500);
          });
        }
        if (partner && elapsed >= DECISION_SECONDS + 2 && partnerDefaultedRound.current !== round) {
          partnerDefaultedRound.current = round;
          gambleDecideDefault(sb, partner, room, round).catch(() => {
            setTimeout(() => { if (current(token, round)) partnerDefaultedRound.current = -1; }, 1500);
          });
        }
        if ((myChoice || elapsed >= DECISION_SECONDS) && ms - lastPoll.current >= 1200) {
          lastPoll.current = ms;
          gambleGetResult(sb, room, round, player).then(row => {
            if (row && current(token, round)) receivePolledDeal(row);
          }).catch(() => {});
        }
        if (elapsed >= DECISION_SECONDS + 6 && !partner) advance();
      }
      // Don't cut off other pairs still in their decision window.
      if (roundPhase === 'reveal' && revealAt.current && elapsed >= DECISION_SECONDS + 2 &&
          ms - revealAt.current >= REVEAL_SECONDS * 1000) advance();
    }, 200);
    return () => clearInterval(tick);
  }, [phase, st, roundPhase, myChoice, player, partner, room, sb]);

  async function enter(roomId: string, playerId: string, roomCode: string, name: string) {
    const token = ++session.current;
    setCode(roomCode);
    setAlias(name);
    setResume(null);
    setRoom(roomId);
    setPlayer(playerId);
    saveArenaSession('gamble', { code: roomCode, alias: name, room: roomId, player: playerId });
    setPhase('lobby');
    hbRef.current?.();
    hbRef.current = startHeartbeat(sb, 'gamble', playerId);
    subRef.current?.();
    subRef.current = subscribeGamble(sb, roomId,
      () => { if (token === session.current) void syncRef.current(roomId, playerId); },
      row => { if (token === session.current) reveal(row, playerId); });
    await sync(roomId, playerId);
  }

  // Quick match: create/join a lobby and load questions, but DON'T start —
  // the lobby shows the code so a second device can join, then anyone starts.
  async function start(subj: Subject, yr: 11 | 12) {
    const token = session.current;
    setPhase('loading');
    setErr('');
    try {
      const res = await gambleQuickJoin(sb, subj, yr, alias.trim());

      const questions = await getQuizQuestions(sb, { subject: subj, year: yr, count: TOTAL_ROUNDS });
      if (!questions.length) throw new Error(`No ${subj} Year ${yr} questions found.`);
      await gamblePopulateQuestions(sb, res.room_id, questions.map((q) => ({
        stem: q.stem, options: q.options, correct_index: q.correct_index,
      })));

      if (token !== session.current) return;
      await enter(res.room_id, res.player_id, res.code, alias.trim());
    } catch (e) {
      setErr(msg(e));
      setPhase('pick');
    }
  }

  async function startMatch() {
    const token = session.current;
    setBusy(true);
    setErr('');
    try {
      await gambleStart(sb, room);
      if (token === session.current) await sync(room, player);
    } catch (e) {
      if (token === session.current) setErr(msg(e));
    } finally {
      if (token === session.current) setBusy(false);
    }
  }

  async function joinByCode() {
    const token = session.current;
    setPhase('loading');
    setErr('');
    try {
      const res = await gambleJoin(sb, joinCode, alias.trim());

      if (token !== session.current) return;
      await enter(res.room_id, res.player_id, joinCode, alias.trim());
    } catch (e) {
      setErr(msg(e));
      setPhase('pick');
    }
  }

  function reset() {
    session.current++;
    setBusy(false); setHistory([]); setBot(false);
    subRef.current?.(); subRef.current = null;
    hbRef.current?.(); hbRef.current = null;
    clearArenaSession('gamble');
    setRoom(''); setPlayer(''); setSt(null); setMe(null); setLeaders([]);
    setCode(''); setJoinCode(''); setErr('');
    setAnswered(null); setPicked(null); setMyChoice(null); setLastReveal(null);
    setPartner(''); setPartnerAlias('');
    setRoundPhase('question');
    ansRound.current = -1; decideRound.current = -1; defaultedRound.current = -1;
    partnerDefaultedRound.current = -1; advancedRound.current = -1; botRound.current = -1;
    revealAt.current = 0;
    drive.current = { st: null, room: '' };
    setPhase('pick');
  }

  // Use server pairing metadata. A student can also have the alias "Bot".
  const activeRound = st?.round;
  useEffect(() => {
    if (phase !== 'play' || activeRound == null) return;
    let stopped = false;
    let retry: number;
    async function pair(round: number) {
      try {
        const pairs = await gambleAssignPairs(sb, room, round);
        if (stopped) return;
        const info = await gambleGetPartner(sb, player, room, round);
        if (!info && !stopped) retry = window.setTimeout(() => pair(round), 1500);
        if (!stopped && info) {
          setPartner(info.partner_id);
          setPartnerAlias(info.alias);
          setBot(pairs.some(p => p.player_id === player && p.partner_id === info.partner_id && p.is_bot));
        }
      } catch {
        if (!stopped) retry = window.setTimeout(() => pair(round), 1500);
      }
    }
    void pair(activeRound);
    return () => { stopped = true; window.clearTimeout(retry); };
  }, [phase, activeRound, player, room, sb]);

  // Bot partners lock their (deterministic, server-rolled) choice once the
  // decision phase opens. Runs on whichever client is paired with the bot.
  useEffect(() => {
    if (roundPhase !== 'decision' || activeRound == null || !partner || !bot || botRound.current === activeRound) return;
    botRound.current = activeRound;
    gambleBotDecide(sb, partner, room, activeRound, player).catch(() => {});
  }, [roundPhase, activeRound, partner, bot, room, player, sb]);

  async function submitAnswer(choice: number) {
    if (!st || ansRound.current === st.round || questionClosed(st)) return;
    const token = session.current;
    ansRound.current = st.round;
    setPicked(choice);
    setErr('');
    try {
      const res = await gambleSubmit(sb, player, room, st.round, choice);
      if (!current(token, st.round)) return;
      setAnswered(res);
      try {
        sessionStorage.setItem('relay-receipt', JSON.stringify({ room, player, round: st.round, picked: choice, receipt: res }));
      } catch { /* Private browsing */ }
      if (!questionClosed(st) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        juice[res.correct ? 'correct' : 'wrong'](`${res.points_earned}`, atEvent({ clientX: window.innerWidth / 2, clientY: window.innerHeight / 2 }));
      }
    } catch (e) {
      if (!current(token, st.round)) return;
      ansRound.current = -1;
      setPicked(null);
      setErr(msg(e));
    }
  }

  async function submitChoice(choice: 'share' | 'steal') {
    if (!st || !partner || decideRound.current === st.round || revealAt.current || !st.round_started_at ||
      Date.now() >= Date.parse(st.round_started_at) + (st.per_q_seconds + DECISION_SECONDS)*1000) return;
    const token = session.current;
    decideRound.current = st.round;
    setBusy(true);
    setErr('');
    try {
      await gambleDecide(sb, player, room, st.round, partner, choice);
      if (current(token, st.round)) setMyChoice(choice);
    } catch (e) {
      if (current(token, st.round)) {
        decideRound.current = -1;
        setErr(msg(e));
      }
    } finally {
      if (current(token, st.round)) setBusy(false);
    }
  }

  const remainingTime = st?.round_started_at
    ? Math.max(0, (st.per_q_seconds || 18) - Math.floor((now - new Date(st.round_started_at).getTime()) / 1000))
    : st?.per_q_seconds || 18;

  if (phase === 'summit') return <Summit exit={() => setPhase('pick')}/>;
  if (phase === 'solo') return <Table><Practice exit={() => setPhase('pick')} /></Table>;

  if (phase === 'pick') {
    return (
      <Table>
        <Relay />
        <h1 className="mt-3 text-3xl font-display font-black">Trust or Bust</h1>
        <p className="text-white/80 mt-1 text-sm">
          Answer to build the pot. Both share and you split it. One thief takes it all. Two thieves lose it.
        </p>
        <button className="mt-4 rounded-2xl border border-teal-200/45 bg-teal-200/10 bg-cover bg-center p-3 text-left active:translate-y-0.5"
          style={{ backgroundImage: 'linear-gradient(90deg,#15112ffa,#15112fc9 65%,#15112f80),url(/art/alpine/night.webp)' }}
          disabled={busy} onClick={()=>setPhase('solo')}>
          <span className="font-display font-extrabold text-teal-200">Solo relay →</span>
          <span className="block text-sm text-white/85">Probability · 3 rivals · Untimed practice</span>
        </button>

        <button className="mt-3 rounded-2xl border border-amber-200/50 bg-amber-200/10 bg-cover bg-center p-3 text-left active:translate-y-0.5"
          style={{ backgroundImage: 'linear-gradient(90deg,#15112ffa,#15112fc9 65%,#15112f80),url(/art/alpine/amber.webp)' }}
          disabled={busy} onClick={()=>setPhase('summit')}>
          <span className="font-display font-extrabold text-amber-200">Summit Pact →</span>
          <span className="block text-sm text-white/90">Cable cars · Expected value · Solo practice</span>
        </button>

        {resume && (
          <button onClick={() => rejoin(resume)} disabled={busy}
            className="mt-5 w-full rounded-2xl border border-gold/60 bg-gold/20 px-4 py-3 text-left active:translate-y-0.5 disabled:opacity-40">
            <span className="font-display font-extrabold text-gold">↩️ Rejoin game {resume.code}</span>
            <span className="block text-sm text-white/70">Pick up where you left off as {resume.alias} — your points are safe.</span>
          </button>
        )}

        <h2 className="mt-5 text-sm text-gold font-bold tracking-widest uppercase">Live room</h2>
        <input aria-label="Your name" value={alias} onChange={(e) => setAlias(e.target.value.slice(0, 16))} placeholder="Your name" maxLength={16}
          className="mt-2 w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 placeholder-white/65" />
        <div className="mt-2 flex gap-2">
          <select aria-label="Subject" value={subject} onChange={e=>setSubject(e.target.value as Subject)} className="min-w-0 flex-1 bg-[#363055] rounded-xl px-3">
            {SUBJECTS.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
          {[11, 12].map(y=>(
            <button key={y} aria-pressed={year===y} onClick={() => setYear(y as 11 | 12)}
              className={`rounded-xl min-h-11 px-3 text-sm font-semibold ${year === y ? 'bg-gold text-ink' : 'bg-white/10 text-white/80'}`}>
              Yr {y}
            </button>
          ))}
        </div>
        <button onClick={() => start(subject, year)} disabled={busy || !alias.trim()}
          className={`mt-3 ${primary}`}>
          Quick Match
        </button>
        <div className="mt-4 flex gap-2">
          <input aria-label="Room code" value={joinCode} onChange={(e) => setJoinCode(e.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6))} placeholder="CODE"
            className="min-w-0 flex-1 rounded-xl bg-white/10 border border-white/20 px-4 py-2.5 tracking-[0.2em] text-white placeholder-white/65 outline-none focus:border-white/50" />
          <button onClick={joinByCode} disabled={busy || joinCode.length < 4 || !alias.trim()}
            className="rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold disabled:opacity-40">
            Join
          </button>
        </div>

        {err && <p role="alert" className="mt-3 text-rose-200 text-sm">{err}</p>}
        <Link href="/" className="mt-6 text-center text-sm text-white/75 underline">Home</Link>
      </Table>
    );
  }

  // ── LOADING ──
  if (phase === 'loading') {
    return (
      <Table>
        <div className="flex flex-1 flex-col items-center justify-center gap-3">
          <Relay />
          <p className="font-display font-extrabold text-lg">Connecting…</p>
        </div>
      </Table>
    );
  }

  // ── LOBBY ──
  if (phase === 'lobby') {
    const players = st?.players ?? 1;
    return (
      <Table>
        <Stage title="Live lobby">
          <Relay />
          <p className="text-center text-gold text-sm font-bold tracking-widest">SHARE TO JOIN</p>
          <h1 className="text-5xl font-display font-black tracking-widest text-center">{code}</h1>
          <p className="text-center">{players >= 2 ? `${players} players connected` : 'Waiting for a rival…'}</p>
          <button onClick={startMatch} disabled={busy || !st} className={primary}>
            {players >= 2 ? 'Start match' : 'Play the Bot instead'}
          </button>
          <div className="mt-2 rounded-2xl bg-white/5 border border-white/15 p-4 text-sm text-white/85 space-y-1.5">
            <p className="font-display font-extrabold text-white">{st?.total ?? TOTAL_ROUNDS} rounds · Most points wins</p>
            <p>Correct answers add 50–100 points to the pot. Wrong answers add 5.</p>
            <p>You have 5 seconds to choose in secret. Timeouts count as Share.</p>
            <p>Both share → split the pot. One steals → takes it all. Both steal → nothing.</p>
          </div>
          {err && <p role="alert" className="text-rose-200 text-sm">{err}</p>}
          <button onClick={reset} className="py-3 text-center text-sm text-white/80 underline">Leave</button>
        </Stage>
      </Table>
    );
  }

  if (phase === 'play' && st && me) {
    const left = st.round_started_at ? Math.max(0, st.per_q_seconds + DECISION_SECONDS - (now - Date.parse(st.round_started_at))/1000) : 0;
    const prior = history.filter(d=>d.partner===partner && d.round<st.round);
    return <Table>
      {juice.overlay}
      <Stage title={`Round ${st.round+1} · ${roundPhase}`}>
        <div className={`flex justify-between items-center font-bold ${juice.shakeClass}`}>
          <span>Round {st.round+1} / {st.total}</span>
          <span className="text-gold tabular-nums">{me.points} pts</span>
        </div>
        <Relay small charged={answered?.correct || !!myChoice} deal={lastReveal ?? undefined} />
        {roundPhase==='question' && <>
          <TimerBar secondsLeft={remainingTime} totalSeconds={st.per_q_seconds} trackClass="bg-white/10" />
          {st.stem ? <>
            <h1 className="text-lg font-display font-bold overflow-x-auto"><MathText text={st.stem}/></h1>
            <div className="space-y-2">
              {st.options?.map((opt,i)=><AnswerTile key={i} index={i} onClick={()=>submitAnswer(i)}
                disabled={picked!==null || !remainingTime}
                reveal={!answered?null:i===answered.correct_index?'correct':i===picked?'wrong':'dim'}>
                <MathText text={opt}/>
              </AnswerTile>)}
            </div>
            <p role="status" className="text-sm text-center text-white/90">
              {answered ? `${answered.correct?'Correct':'Incorrect'} · ${answered.points_earned} staked. Choose when time expires.` :
                picked!==null ? 'Submitting…' : 'Answer to build the pot. Share or steal when time expires.'}
            </p>
          </> : <p>Loading the question…</p>}
        </>}
        {roundPhase==='decision' && <>
          <TimerBar secondsLeft={left} totalSeconds={DECISION_SECONDS} trackClass="bg-white/10"/>
          {partner ? <>
            <h1 className="font-display font-extrabold text-2xl">You vs {partnerAlias}</h1>
            <History deals={prior}/>
            <p className="text-gold font-bold">{answered ? `Your stake · ${answered.points_earned} pts` : picked!==null ? 'Confirming your stake…' : 'No stake confirmed'}</p>
            {myChoice || !left ? <p role="status" className="rounded-xl bg-white/10 text-center py-4 font-bold">
              {myChoice ? `${myChoice === 'share'?'Share':'Steal'} locked` : 'Time up'} · Waiting for the result…
            </p> : <>
              <Decisions disabled={busy} onPick={submitChoice} />
              <p className="mt-1 text-sm text-white/85">Both steal and the pot is lost. Timeouts count as Share.</p>
            </>}
          </> : <p>Waiting for your pairing…</p>}
        </>}
        {roundPhase==='reveal' && lastReveal && <>
          <RevealCard deal={lastReveal} name={partnerAlias || 'Rival'}/>
          <p className="text-center text-sm text-white/80">{st.round+1===st.total?'Results':'Next round'} coming up…</p>
        </>}
        {err && <p role="alert" className="text-rose-200 text-sm">{err}</p>}
      </Stage>
    </Table>;
  }

  // ── FINISHED ──
  if (phase === 'finished') {
    return (
      <Table>
        {juice.overlay}
        <Stage title="Match complete">
        <Relay charged />
        <h1 className="mt-3 text-center text-3xl font-display font-extrabold">Match complete</h1>

        {me && (
          <div className="mt-3 rounded-2xl bg-white/5 border border-white/15 p-5 text-center">
            <p className="text-sm text-white/60">Your points</p>
            <p className="text-5xl font-display font-black text-gold tabular-nums mt-1">{me.points}</p>
            <p className="text-sm text-white/80 mt-2">Shared {me.shares} · Stole {me.steals} · Robbed {me.stolen_from}</p>
          </div>
        )}

        {history.length > 0 && <div className="mt-4 space-y-1 text-sm">
          <h2 className="font-bold">Reveals seen this session</h2>
          {history.map(d=><p key={d.round}>R{d.round+1} · You chose {d.mine} · Rival chose {d.theirs} · +{d.earned}</p>)}
        </div>}
        {err && <p role="alert">{err}</p>}
        {leaders.length > 0 && (
          <>
            <div className="mt-6 text-sm text-white/60">Season board</div>
            <ol className="mt-2 space-y-1.5">
              {leaders.slice(0, 8).map((l, i) => (
                <li key={i} className={`flex items-center justify-between rounded-lg px-3 py-1.5 text-sm ${l.is_me ? 'bg-gold/25 border border-gold/60' : 'bg-white/5'}`}>
                  <span>#{i + 1} {l.alias}{l.is_me ? ' (you)' : ''} <span className="text-white/40 text-xs">· {l.games} games</span></span>
                  <span className="tabular-nums font-bold text-gold">{l.points_total || 0}</span>
                </li>
              ))}
            </ol>
          </>
        )}

        <button onClick={reset}
          className="mt-8 w-full rounded-2xl bg-gold text-ink px-6 py-4 text-lg font-display font-extrabold active:translate-y-0.5"
          style={{ boxShadow: '0 4px 0 #a87f3f' }}>
          Play again
        </button>
        <Link href="/" className="mt-4 text-center text-sm text-white/75 underline">Home</Link>
        </Stage>
      </Table>
    );
  }

  return null;
}

function msg(e: unknown): string {
  return e instanceof Error ? e.message : 'Something went wrong.';
}
