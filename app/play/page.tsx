'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Flight, { airship } from './flight';
import panel from './watch.module.css';
import { answerGrid } from '@/components/answer-grid';
import { SoloSetup } from '@/components/solo-game';
import Link from 'next/link';
import { emptyCoast, sheltered, transmit } from '@/lib/night-watch';
import { Watch, WatchResult, WatchSetup } from './watch';
import Retry from './retry';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/use-user';
import { getQuizQuestions, SUBJECTS, type Question, type Subject } from '@/lib/questions';
import { recordQuickGame, STREAK_MSG, type QuickResult } from '@/lib/progress';
import { recordDailyQuiz, getSubjectLeaderboard, type BoardRow } from '@/lib/daily';
import { celebrate } from '@/lib/confetti';
import CelebrateLottie from '@/components/celebrate-lottie';
import CountUp from '@/components/count-up';
import ShareButton from '@/components/share-button';
import AnswerTile from '@/components/answer-tile';
import MathText from '@/components/math-text';
import LessonVideoLink from '@/components/lesson-video-link';
import { useJuice, atEvent, StreakFlame, type JuiceAt } from '@/components/juice';
import { getPowerups, usePowerup as consumePowerup, QUICKGAME_POWERUPS, type Powerup } from '@/lib/powerups';

// Earn→spend: correct answers bank Energy (capped), spent on free in-run boosts.
const MAX_ENERGY = 6;

type Phase = 'pick' | 'loading' | 'play' | 'done' | 'error';
type Sel = { subject: Subject; year: 11 | 12 };
const PENDING_KEY = 'legends_pending_quick';
const RETRY_KEY = 'legends_failed_guest_save';

function clearGuestRetry() {
  try { sessionStorage.removeItem(RETRY_KEY); } catch { /* Storage may be disabled. */ }
}

// Keep one random distractor so the position of the survivor gives no clue.
function removeOptions(q: Question) {
  const wrong = q.options.map((_, index) => index).filter(index => index !== q.correct_index);
  wrong.splice(Math.floor(Math.random() * wrong.length), 1);
  return wrong;
}

export default function QuickGame() {
  const sb = useMemo(() => createClient(), []);
  const router = useRouter();
  const { user } = useUser();
  const [phase, setPhase] = useState<Phase>('pick');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [daily, setDaily] = useState<Sel | null>(null);
  const [night, setNight] = useState(true);
  const [power, setPower] = useState(emptyCoast);
  const [destination, setDestination] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ correct: boolean; change: number } | null>(null);
  const [missed, setMissed] = useState<Question[]>([]);
  // Short pools still work as a quiz without promising an unreachable objective.
  const watching = night && !daily && questions.length >= 9;
  const route = destination ?? sheltered(power, i);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(10);
  const [sel, setSel] = useState<Sel | null>(null);
  const [result, setResult] = useState<QuickResult | null>(null);
  const [sparks, setSparks] = useState<number | 'pending' | 'unconfirmed'>('pending');
  const [dailyCounted, setDailyCounted] = useState(true);
  const [saveErr, setSaveErr] = useState('');
  const [err, setErr] = useState('');
  // Power-ups (signed-in only): consumable boosts during a question.
  const [powerups, setPowerups] = useState<Powerup[]>([]);
  const [eliminated, setEliminated] = useState<number[]>([]);
  const [hintShown, setHintShown] = useState(false);
  const [doubleActive, setDoubleActive] = useState(false);
  const [bonusSparks, setBonusSparks] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [energy, setEnergy] = useState(0);
  const [myRank, setMyRank] = useState<BoardRow | null>(null);
  const [nextGap, setNextGap] = useState<number | null>(null);
  // Juice Kit FX — bursts/floats anchor to the tapped tile.
  const juice = useJuice();
  const lastTap = useRef<JuiceAt | undefined>(undefined);

  // Bring the route selector back into view after long explanations on phones.
  const roundTop = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (phase === 'play' && roundTop.current) {
      roundTop.current.focus({ preventScroll: true });
      roundTop.current.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }, [phase, i]);

  // Daily mode: ?daily=1&subject=…&year=… auto-starts the prescribed quiz.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get('daily') !== '1') return;
    const subject = p.get('subject') as Subject;
    const year = Number(p.get('year')) as 11 | 12;
    if (SUBJECTS.some(s => s.id === subject) && (year === 11 || year === 12)) {
      // Cancel the first mount's request during Strict Mode replay.
      const launch = window.setTimeout(() => {
        setDaily({ subject, year });
        start(subject, year);
      }, 0);
      return () => window.clearTimeout(launch);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function start(subject: Subject, year: 11 | 12) {
    guestRound.current = false;
    clearGuestRetry();
    setPhase('loading');
    try {
      const qs = await getQuizQuestions(sb, { subject, year, count: 10 });
      if (!qs.length) throw new Error('No questions found for that selection.');
      setQuestions(qs);
      setDestination(null);
      setFeedback(null);
      setPower(emptyCoast);
      setMissed([]);
      setSel({ subject, year });
      setTotal(qs.length);
      setI(0);
      setScore(0);
      setCombo(0); setMaxCombo(0); setEnergy(0);
      setResult(null);
      setSaveErr(''); setMyRank(null); setNextGap(null);
      setPicked(null);
      setEliminated([]); setHintShown(false); setDoubleActive(false); setBonusSparks(0);
      if (user) getPowerups(sb).then(setPowerups, () => {});
      setPhase('play');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Something went wrong.');
      setPhase('error');
    }
  }

  // Auth can emit fresh user objects for the same account. Keep one lifetime
  // per account and invalidate pending replies on logout, switch or unmount.
  const accountId = user?.id;
  const session = useRef<{ id: string } | null>(null);
  // A player may start another round while the previous score is still saving.
  // Only the displayed round owns the result UI, even for the same account.
  const roundOwner = useRef<{ id: string } | null>(null);
  const guestRound = useRef(false);
  useEffect(() => {
    session.current = accountId ? { id: accountId } : null;
    return () => { session.current = null; };
  }, [accountId]);

  // Save result for a signed-in player (auto on finish, or resumed after login).
  async function save(subject: Subject, year: 11 | 12, correct: number, tot: number) {
    const owner = session.current;
    const round = roundOwner.current;
    if (!owner || owner.id !== accountId || owner.id !== round?.id) return;
    clearGuestRetry();
    setSaveErr('');
    setSparks('pending');
    try {
      // Whether this round earns Sparks/quest credit. Daily replays that don't re-count
      // must not re-credit, or students could farm Sparks by replaying the daily quiz.
      let earns = true;
      if (daily) {
        const r = await recordDailyQuiz(sb, subject, year, correct, tot);
        if (session.current !== owner) return;
        if (roundOwner.current === round) {
          setDailyCounted(r.counted);
          setResult({ xp_awarded: r.xp_awarded, total_xp: r.total_xp, streak: r.streak, streak_event: r.streak_event });
        }
        earns = r.counted;
      } else {
        const r = await recordQuickGame(sb, subject, year, correct, tot);
        if (session.current !== owner) return;
        if (roundOwner.current === round) setResult(r);
      }
      if (!earns) return;
    } catch (e) {
      if (session.current === owner && roundOwner.current === round) {
        if (guestRound.current) {
          // A score RPC can fail after reaching the server. Never auto-replay it.
          try {
            sessionStorage.setItem(RETRY_KEY, JSON.stringify({
              owner: owner.id, at: Date.now(), subject, year, correct, total: tot, daily: daily !== null,
            }));
          } catch { /* The on-page retry still works without tab storage. */ }
        }
        setSaveErr(e instanceof Error ? e.message : 'Could not save.');
      }
      return;
    }

    // The score is saved. An uncertain credit must never offer a score retry.
    if (daily) void Promise.resolve().then(() => {
      if (session.current === owner) return sb.rpc('increment_quest', { p_metric: 'daily_quiz', p_amount: 1 });
    }).catch(() => {});
    const amount = correct * 2 + 5 + bonusSparks;
    let confirmed = false;
    try {
      const { data, error } = await sb.rpc('credit_coins', { p_amount: amount, p_reason: 'quick_game', p_meta: null });
      // credit_coins returns the updated balance. A missing response proves nothing.
      confirmed = !error && ((typeof data === 'number' && Number.isSafeInteger(data) && data >= 0)
        || (typeof data === 'string' && /^\d+$/.test(data)));
    } catch { /* A lost response may follow a committed credit. Never replay it. */ }
    if (session.current === owner && roundOwner.current === round) {
      setSparks(confirmed ? amount : 'unconfirmed');
    }
  }

  // Auto-save the moment a signed-in player finishes.
  useEffect(() => {
    if (phase !== 'done') {
      roundOwner.current = null;
      return;
    }
    if (roundOwner.current && roundOwner.current.id !== accountId) {
      clearGuestRetry();
      // A finished round cannot be claimed by the next player on this device.
      queueMicrotask(() => {
        setPhase('pick'); setDaily(null); setSel(null);
        setResult(null); setSaveErr(''); setMyRank(null); setNextGap(null);
      });
      return;
    }
    if (!accountId || !sel || result) return;
    roundOwner.current = { id: accountId };
    if (saveErr) return;
    const pending = window.setTimeout(() => save(sel.subject, sel.year, score, total), 0);
    return () => window.clearTimeout(pending);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, accountId]);

  // Resume a save deferred across the login redirect.
  useEffect(() => {
    const owner = session.current;
    if (!owner || result) return;
    // Consume the pending entry only after the Strict Mode replay has settled.
    queueMicrotask(() => {
      if (session.current !== owner) return;
      try {
        const pending = localStorage.getItem(PENDING_KEY);
        if (!pending && window.location.search) return;
        const raw = pending || sessionStorage.getItem(RETRY_KEY);
        if (!raw) return;
        if (pending) {
          localStorage.removeItem(PENDING_KEY);
          clearGuestRetry();
        }
        const p = JSON.parse(raw) as Sel & { correct: number; total: number; daily?: boolean; owner?: string; at?: number };
        if (!pending && (p?.owner !== owner.id || !p.at || !Number.isFinite(p.at)
          || p.at > Date.now() || Date.now() - p.at > 15 * 60_000)) {
          clearGuestRetry();
          return;
        }
        // Older quick rounds have no mode flag. Ignore invalid or incomplete saves.
        if (!p || !SUBJECTS.some(s => s.id === p.subject) || (p.year !== 11 && p.year !== 12)
          || !Number.isInteger(p.total) || p.total < 1 || p.total > 10
          || !Number.isInteger(p.correct) || p.correct < 0 || p.correct > p.total
          || (p.daily !== undefined && typeof p.daily !== 'boolean')) return;
        // Only a fresh redirect should trigger the single auto-save above.
        guestRound.current = true;
        setSaveErr(pending ? '' : 'Your earlier save was not confirmed. Check your progress before retrying.');
        const selection = { subject: p.subject, year: p.year };
        setScore(p.correct); setTotal(p.total); setSel(selection);
        setDaily(p.daily ? selection : null);
        setPhase('done');
      } catch { /* ignore */ }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountId]);

  function saveAfterLogin() {
    if (!sel) return;
    localStorage.setItem(PENDING_KEY, JSON.stringify({ ...sel, correct: score, total, daily: daily !== null }));
    router.push('/login?next=/play');
  }

  // Celebrate a strong round.
  useEffect(() => {
    if (result && total > 0 && score / total >= 0.6) celebrate(score === total);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  // This week's standing for the results rank nudge.
  useEffect(() => {
    if (phase !== 'done' || !accountId || !sel || roundOwner.current?.id !== accountId) return;
    let active = true;
    getSubjectLeaderboard(sb, sel.subject, sel.year, 'week').then((rows) => {
      if (!active) return;
      const me = rows.find((r) => r.is_me);
      if (!me) return;
      setMyRank(me);
      const above = rows.find((r) => r.rank === me.rank - 1);
      setNextGap(above ? above.score - me.score : null);
    }).catch(() => {});
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, result, accountId]);

  function choose(idx: number) {
    if (picked !== null) return;
    setPicked(idx);
    const q = questions[i];
    const correct = idx === q.correct_index;
    if (watching && route >= 0) {
      const updated = transmit(power, i, route, correct);
      setDestination(route);
      const change = updated.reduce((delta, n, j) => delta + n - power[j], 0);
      setFeedback({ correct, change });
      setPower(updated);
    }
    if (!correct) setMissed(previous => [...previous, q]);
    if (correct) {
      setScore((s) => s + 1);
      const nc = combo + 1;
      setCombo(nc);
      setMaxCombo((m) => Math.max(m, nc));
      setEnergy((e) => Math.min(MAX_ENERGY, e + 1));
      if (doubleActive) setBonusSparks((b) => b + 2); // doubled question's extra Sparks
      if (nc >= 3) setBonusSparks((b) => b + 1); // combo bonus: +1 Spark per 3+ streak
      juice.correct(nc >= 2 ? `+1 · x${nc}` : '+1', lastTap.current);
    } else {
      setCombo(0);
      juice.flash('red'); // AnswerTile shakes itself; keep solo mode gentler than arena modes
      juice.buzz(60);
    }
    // Learning + quest hooks (signed-in only, fire-and-forget — never block gameplay).
    if (user) {
      sb.rpc('record_attempt', { p_question_id: q.id, p_subject: q.subject, p_topic: q.topic, p_correct: correct }).then(undefined, () => {});
      sb.rpc('increment_quest', { p_metric: 'answer', p_amount: 1 }).then(undefined, () => {});
      if (correct) sb.rpc('increment_quest', { p_metric: 'correct', p_amount: 1 }).then(undefined, () => {});
    }
  }

  function next() {
    if (i + 1 >= questions.length) setPhase('done');
    else {
      setDestination(null);
      setFeedback(null);
      setI((n) => n + 1);
      setPicked(null);
      setEliminated([]); setHintShown(false); setDoubleActive(false);
    }
  }

  // Consume a power-up and apply its effect to the current question.
  // Energy-funded in-run boosts (free — earned by answering, not bought).
  function spendEnergy5050() {
    const cq = questions[i];
    if (picked !== null || !cq || energy < 3 || eliminated.length > 0) return;
    setEnergy((e) => e - 3);
    setEliminated(removeOptions(cq));
  }
  function spendEnergyHint() {
    if (picked !== null || hintShown || energy < 2) return;
    setEnergy((e) => e - 2);
    setHintShown(true);
  }
  function spendEnergyDouble() {
    if (picked !== null || doubleActive || energy < 4) return;
    setEnergy((e) => e - 4);
    setDoubleActive(true);
  }

  function applyPowerup(id: string) {
    const have = powerups.find((p) => p.id === id);
    if (!have || have.count <= 0 || picked !== null) return;
    setPowerups((ps) => ps.map((p) => (p.id === id ? { ...p, count: p.count - 1 } : p)));
    consumePowerup(sb, id).then(undefined, () =>
      setPowerups((ps) => ps.map((p) => (p.id === id ? { ...p, count: p.count + 1 } : p))),
    );
    const q = questions[i];
    if (id === 'fifty_fifty') {
      setEliminated(removeOptions(q));
    } else if (id === 'hint') setHintShown(true);
    else if (id === 'double_sparks') setDoubleActive(true);
    else if (id === 'skip') next();
  }

  if (phase === 'pick' || phase === 'loading') {
    return (
      <SoloSetup title="Quick quiz" description="Answer 10 questions. Build energy to unlock hints and remove options." loading={phase === 'loading'} onStart={start}>
        <WatchSetup enabled={night} loading={phase === 'loading'} toggle={() => setNight(n => !n)}/>
      </SoloSetup>
    );
  }

  if (phase === 'error') {
    return (
      <Shell>
        <h1 className="text-xl font-extrabold text-brick">Couldn’t load</h1>
        <p className="mt-2 text-inksoft">{err}</p>
        <button onClick={() => { setDaily(null); setPhase('pick'); }} className="lg-btn lg-btn-primary mt-6 px-5 py-2.5">
          Back
        </button>
      </Shell>
    );
  }

  if (phase === 'done') {
    return (
      <Shell>
        <p className="text-berrydeep font-display font-bold tracking-wide text-sm">QUICK GAME COMPLETE</p>
        {score === total && <CelebrateLottie className="mx-auto h-28 w-28 -mb-2" />}
        <h1 className="mt-2 text-6xl font-extrabold text-ink">
          {score}/{total}
        </h1>
        <p className="mt-3 text-inksoft">
          {score === total ? 'Flawless. Legend.' : 'Nice. Come back tomorrow to keep the streak.'}
        </p>

        {watching ? <WatchResult power={power}/> : questions.length > 0 && (
          <div className={panel.panel}>
            <Flight completed={total} total={total} best={maxCombo}/>
            <p className={panel.status}>Arrived · {airship(maxCombo)} airship · Best streak {maxCombo}</p>
          </div>
        )}
        {result ? (
          <div className="lg-pop lg-card mt-5 px-4 py-4 text-center" style={{ boxShadow: '0 4px 0 #6b9b7c' }}>
            <div className="text-leaf font-display font-extrabold text-lg">+<CountUp to={result.xp_awarded} /> XP</div>
            {(!daily || dailyCounted) && <div role="status" className="text-sm mt-0.5">
              {typeof sparks === 'number' ? (
                <span className="text-golddeep font-display font-extrabold">+<CountUp to={sparks} /> ✨ Sparks</span>
              ) : sparks === 'pending' ? 'Confirming Sparks…' : 'Sparks could not be confirmed. Check your wallet.'}
            </div>}
            {maxCombo >= 3 && (
              <div className="lg-pop text-coraldeep font-display font-bold text-sm">🔥 {maxCombo} best streak this round</div>
            )}
            <div className="text-2xl font-display font-extrabold mt-1 text-ink">🔥 {result.streak} day{result.streak === 1 ? '' : 's'}</div>
            <div className="text-xs text-inksoft mt-1">{STREAK_MSG[result.streak_event]}</div>
            {(result.streak_event === 'reset' || result.streak_event === 'freeze_used') && (
              <Link href="/streak" className="mt-1 inline-block text-sm font-semibold text-berrydeep underline">
                {result.streak_event === 'reset' ? 'Win your old streak back →' : 'See your streak →'}
              </Link>
            )}
            {myRank && (
              <div className="lg-pop mt-2 text-sm font-display font-bold text-berrydeep">
                🏆 #{myRank.rank} in {SUBJECTS.find((s) => s.id === sel?.subject)?.label} this week
                {nextGap != null && nextGap > 0
                  ? ` · ${nextGap} pts to #${myRank.rank - 1}`
                  : myRank.rank === 1 ? ' · top of the board! 👑' : ''}
              </div>
            )}
            {score > 0 && sel && (!daily || dailyCounted) && (
              <Link href="/boss" className="mt-3 block rounded-xl border border-plum/30 bg-plum/10 px-3 py-2 text-sm font-display font-bold text-plumdeep active:translate-y-0.5 transition">
                💥 Dealt {score} damage to the {SUBJECTS.find((s) => s.id === sel.subject)?.label} boss →
              </Link>
            )}
            <div className="mt-3"><ShareButton streak={result.streak} className="text-sm text-berrydeep font-semibold underline" /></div>
          </div>
        ) : saveErr ? (
          <div className="mt-5 text-center">
            <p className="text-brick text-sm">Couldn’t save: {saveErr}</p>
            {sel && (
              <button onClick={() => save(sel.subject, sel.year, score, total)}
                className="lg-btn lg-btn-primary mt-2 px-4 py-2">
                Try again
              </button>
            )}
          </div>
        ) : user ? (
          <p className="mt-5 text-muted text-sm text-center">Saving…</p>
        ) : (
          <button onClick={saveAfterLogin} className="lg-btn lg-btn-berry mt-5 w-full px-4 py-4">
            {daily ? 'Sign in to save your daily result' : `Sign in to save ${score * 10} XP + your streak`}
          </button>
        )}

        {daily && result && (
          <div className="mt-3 text-center">
            {!dailyCounted && <p className="text-xs text-muted mb-1">Already done today — practice runs don’t re-count.</p>}
            <Link href={`/leaderboard?subject=${daily.subject}&year=${daily.year}`} className="text-sm text-berrydeep font-semibold underline">
              {SUBJECTS.find((s) => s.id === daily.subject)?.label} Y{daily.year} leaderboard →
            </Link>
          </div>
        )}

        <Retry missed={missed}/>
        <div className="mt-6 space-y-3">
          <button onClick={() => { clearGuestRetry(); setDaily(null); setPhase('pick'); }} className="lg-btn lg-btn-primary block w-full px-4 py-4">
            Play again
          </button>
          <Link href="/" className="lg-card block w-full px-4 py-3.5 text-center font-display font-bold text-ink">
            Home
          </Link>
        </div>
      </Shell>
    );
  }

  // phase === 'play'
  const q = questions[i];
  return (
    <Shell wide>
      {picked !== null && <div aria-hidden="true" className="motion-reduce:hidden">{juice.overlay}</div>}
      <div ref={roundTop} tabIndex={-1} className="outline-none" role="group" aria-label={`Question ${i+1} of ${total}`}>
        {watching ? (
          <Watch power={power} route={route} turn={i} total={total} score={score}
            feedback={feedback} select={setDestination}/>
        ) : (
          <header className={panel.panel}>
            <div className={panel.bar}>
              <span>{SUBJECTS.find(subject => subject.id === q.subject)?.label}</span>
              <b>Q {i+1}/{total} · {score} correct</b>
            </div>
            <div className={panel.progress} aria-hidden>
              {questions.map((_,n) => <span key={n} data-done={n < i + Number(picked !== null)}/>)}
            </div>
            <span role="status" className="sr-only">{airship(maxCombo)} airship</span>
            <Flight completed={i + Number(picked !== null)} total={total} best={maxCombo}
              signal={picked !== null ? picked === q.correct_index ? 'hit' : 'miss'
                : doubleActive || hintShown || eliminated.length ? 'boost' : undefined}/>
          </header>
        )}
      </div>

      <h2 aria-live="polite" className="mt-2 text-lg sm:text-xl md:text-3xl md:text-center font-display font-bold leading-snug text-ink">
        <MathText text={q.stem} />
      </h2>

      {user && picked === null && powerups.some((p) => QUICKGAME_POWERUPS.includes(p.id) && p.count > 0) && (
        <div className="mt-4 flex flex-wrap gap-2 md:justify-center">
          {powerups.filter((p) => QUICKGAME_POWERUPS.includes(p.id) && p.count > 0).map((p) => {
            const used =
              (p.id === 'fifty_fifty' && (eliminated.length > 0 || q.options.length < 3)) ||
              (p.id === 'hint' && (hintShown || !q.explanation?.trim())) ||
              (p.id === 'double_sparks' && doubleActive);
            return (
              <button key={p.id} onClick={() => applyPowerup(p.id)} disabled={used}
                className="rounded-full border border-rule bg-panel px-3 py-1.5 text-sm font-display font-bold text-ink disabled:opacity-40 active:translate-y-0.5 transition">
                {p.emoji} {p.name} <span className="text-muted font-normal">×{p.count}</span>
              </button>
            );
          })}
        </div>
      )}
      {doubleActive && picked === null && (
        <p className="mt-2 text-sm font-display font-bold text-golddeep md:text-center">✨ Double Sparks active on this question</p>
      )}
      {hintShown && picked === null && q.explanation && (
        <p className="mt-2 text-sm text-plum md:text-center"><span className="font-bold">Hint:</span> <MathText text={q.explanation.split('. ')[0]} /></p>
      )}

      {picked === null && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-plumdeep">⚡ Energy {energy}/{MAX_ENERGY}</span>
          <div className="flex gap-1" aria-hidden>
            {Array.from({ length: MAX_ENERGY }).map((_, k) => (
              <span key={k} className={`h-2.5 w-2.5 rounded-full ${k < energy ? 'bg-gold' : 'bg-parchment-deep border border-rule'}`} />
            ))}
          </div>
          <div className="grid w-full grid-cols-3 gap-2 whitespace-nowrap sm:ml-auto sm:w-auto [&>button]:min-h-11">
            <button onClick={spendEnergy5050} disabled={energy < 3 || eliminated.length > 0 || q.options.length < 3}
              className="rounded-full bg-[#42336e] px-2 py-1 text-xs font-bold text-white transition active:translate-y-0.5 disabled:bg-slate-200 disabled:text-slate-600">50/50 · 3</button>
            <button onClick={spendEnergyHint} disabled={energy < 2 || hintShown || !q.explanation?.trim()}
              className="rounded-full bg-[#42336e] px-2 py-1 text-xs font-bold text-white transition active:translate-y-0.5 disabled:bg-slate-200 disabled:text-slate-600">Hint · 2</button>
            <button onClick={spendEnergyDouble} disabled={energy < 4 || doubleActive}
              className="rounded-full bg-[#ffcb62] px-2 py-1 text-xs font-bold text-[#442500] transition active:translate-y-0.5 disabled:bg-slate-200 disabled:text-slate-600">2× · 4</button>
          </div>
        </div>
      )}

      {combo >= 2 && (
        <div className="mt-3 text-center">
          <StreakFlame className="text-[#8c2e12]! motion-reduce:animate-none!" combo={combo} label={`streak${combo >= 3 ? ' · +Sparks!' : ''}`} />
        </div>
      )}

      <div className={answerGrid(q.options)} onPointerDownCapture={(e) => { lastTap.current = atEvent(e); }}>
        {q.options.map((opt, idx) => {
          if (eliminated.includes(idx)) {
            return (
              <div key={idx} className="rounded-2xl border-2 border-dashed border-rule grid place-items-center py-4 text-inksoft text-sm">
                removed ✂️
              </div>
            );
          }
          const revealed = picked !== null;
          const reveal = !revealed
            ? null
            : idx === q.correct_index
              ? 'correct'
              : idx === picked
                ? 'wrong'
                : 'dim';
          return (
            <AnswerTile key={idx} index={idx} onClick={() => choose(idx)} disabled={revealed} reveal={reveal}>
              <MathText text={opt} />
            </AnswerTile>
          );
        })}
      </div>

      {picked !== null && (
        <div className="mt-5">
          <p role="status" className={`font-display font-extrabold text-xl ${picked === q.correct_index ? 'text-leaf' : 'text-brick'}`}>
            {picked === q.correct_index ? '✅ Correct!' : '❌ Not quite'}
          </p>
          {q.explanation && <p className="mt-1 text-sm text-inksoft"><MathText text={q.explanation} /></p>}
          <LessonVideoLink q={q} />
          <button onClick={next} className="lg-btn lg-btn-primary mt-4 w-full px-4 py-4">
            {i + 1 >= questions.length ? 'Finish' : 'Next'}
          </button>
        </div>
      )}
    </Shell>
  );
}

function Shell({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <main
      className={`flex flex-1 flex-col pb-10 w-full mx-auto ${
        wide ? 'px-3 pt-2 max-w-xl md:max-w-5xl md:px-12' : 'px-6 pt-12 max-w-md'
      }`}
    >
      {children}
    </main>
  );
}
