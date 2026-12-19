'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { SoloSetup } from '@/components/solo-game';
import { Banknote, ChartNoAxesCombined, Zap, Bot, ShieldCheck, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/use-user';
import { newRound, recordSoloRound } from '@/lib/solo-rounds';
import { getQuizQuestions, SUBJECTS, type Subject, type Question } from '@/lib/questions';
import { answerGrid } from '@/components/answer-grid';
import AnswerTile from '@/components/answer-tile';
import MathText from '@/components/math-text';
import Dive, { Review } from './expedition';
import Station from './station';
import { newExpedition, type Expedition, type RecordEntry } from '@/lib/tycoon-expedition';
import { clockAt, SESSION } from '@/lib/tycoon-clock';
import CountUp from '@/components/count-up';
import LabReactor from '@/components/lab-reactor';
import { celebrate } from '@/lib/confetti';

// "Lab Tycoon" — the Gimkit-style upgrade loop, specified to HSC. Answer questions
// to earn Research $, spend it on upgrades that compound your earnings. Solo, with
// its own in-mode currency (does NOT touch Sparks). Beat your best in 2 minutes.
const REVEAL_MS = 650;
const MILESTONES = [10, 25, 50, 100, 250, 500, 2000, 8000, 25000, 75000];
const label = (s: Subject) => SUBJECTS.find((x) => x.id === s)?.label ?? s;
const fmt = (n: number) => '$' + Math.round(n).toLocaleString();

// Upgrade configs: value(level) and cost(level). Costs escalate → exponential pull.
const UP = {
  funding:  { name: 'Lab Funding', desc: '+$ per correct',        icon: Banknote, cost: (l: number) => Math.round(10 * 1.6 ** l) },
  grant:    { name: 'Grant Multiplier', desc: '×earnings',         icon: ChartNoAxesCombined, cost: (l: number) => Math.round(25 * 2 ** l) },
  momentum: { name: 'Momentum', desc: '+streak bonus',             icon: Zap, cost: (l: number) => Math.round(20 * 1.8 ** l) },
  auto:     { name: 'Auto-Lab', desc: 'passive $/sec',             icon: Bot, cost: (l: number) => Math.round(60 * 1.8 ** l) },
} as const;
const INSURANCE_COST = 60;

const Windward = dynamic(() => import('./windward'), {
  loading: () => <p role="status">Loading Windward…</p>,
});

type Phase = 'grid' | 'dive' | 'pick' | 'loading' | 'play' | 'done' | 'error';

export default function TycoonPage() {
  const sb = useMemo(() => createClient(), []);
  const { user } = useUser();

  const [phase, setPhase] = useState<Phase>('pick');
  const [sel, setSel] = useState<{ subject: Subject; year: 11 | 12 } | null>(null);
  const [queue, setQueue] = useState<Question[]>([]);
  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [err, setErr] = useState('');

  const [practice, setPractice] = useState(false);
  const [dive, setDive] = useState<Expedition | null>(null);
  const [log, setLog] = useState<RecordEntry[]>([]);
  const [newBest, setNewBest] = useState(false);
  const clock = useRef<{start: number; purchases: number[]; paid: number} | null>(null);
  const locked = useRef(false);
  const prompt = useRef<HTMLHeadingElement>(null);
  const shop = useRef<HTMLHeadingElement>(null);
  const browsing = useRef(false);

  // Economy
  const [cash, setCash] = useState(0);
  const [earnedTotal, setEarnedTotal] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [fundingLvl, setFundingLvl] = useState(0);
  const [grantLvl, setGrantLvl] = useState(0);
  const [momentumLvl, setMomentumLvl] = useState(0);
  const [autoLvl, setAutoLvl] = useState(0);
  const [insured, setInsured] = useState(false);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(SESSION);
  const [lastEarn, setLastEarn] = useState<{ amt: number; key: number } | null>(null);
  const [best, setBest] = useState(0);
  const fxId = useRef(0);
  const milestoneRef = useRef(0);

  const round = useRef(0);
  const [sparks, setSparks] = useState<number | 'pending' | 'failed'>('pending');
  // Timed runs descend at the first two earnings milestones.
  const depth = Number(earnedTotal >= MILESTONES[0]) + Number(earnedTotal >= MILESTONES[1]);
  const checkpoint = MILESTONES.find(value => earnedTotal < value);
  const q = queue[qi];

  useEffect(() => () => { round.current++; }, []);

  // Derived earning values.
  const perQ = 1 + fundingLvl;                 // base $ per correct
  const mult = 1 + 0.5 * grantLvl;             // earnings multiplier
  const streakPct = 0.1 * momentumLvl;         // +% per streak step
  const earnFor = (s: number) => Math.max(1, Math.round(perQ * mult * (1 + s * streakPct)));

  useEffect(() => {
    try {
      const b = Number(localStorage.getItem('tycoon_best') || 0);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (b > 0) setBest(b);
    } catch { /* Local storage may be blocked. */ }
  }, []);

  useEffect(() => {
    if (phase === 'play') {
      if (browsing.current) return;
      prompt.current?.focus({preventScroll:true});
    }
    window.scrollTo(0,0);
  }, [phase, qi, queue]);

  // Settle whole seconds per generator, even if a background tab skipped ticks.
  // Buying an upgrade never restarts the countdown.
  useEffect(() => {
    if (phase !== 'play') return;
    const tick = () => {
      const c = clock.current;
      if (!c) return;
      const { seconds, earned } = clockAt(c.start, c.purchases, Date.now());
      const due = earned - c.paid;
      if (due > 0) {
        c.paid = earned;
        setCash(n => n + due);
        setEarnedTotal(n => n + due);
      }
      setTimeLeft(seconds);
    };
    const timer = window.setInterval(tick, 200);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [phase]);

  useEffect(() => {
    if (phase === 'play' && timeLeft === 0) finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, phase]);

  function active() {
    const c = clock.current;
    if (!c) return false;
    if (Date.now() < c.start + SESSION * 1000) return true;
    // Settle on the latest render, including an answer in its reveal interval.
    setTimeLeft(0);
    return false;
  }

  // Confetti as the lab crosses lifetime earnings milestones for this run.
  useEffect(() => {
    if (phase !== 'play') return;
    while (milestoneRef.current < MILESTONES.length && earnedTotal >= MILESTONES[milestoneRef.current]) {
      milestoneRef.current += 1;
      celebrate(milestoneRef.current >= 3);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [earnedTotal]);

  async function start(subject: Subject, year: 11 | 12) {
    const run = ++round.current;
    clock.current = null;
    locked.current = false; browsing.current = false;
    setLog([]); setNewBest(false);
    setErr(''); setSel({ subject, year }); setPhase('loading');
    setCash(0); setEarnedTotal(0); setCorrectCount(0);
    setFundingLvl(0); setGrantLvl(0); setMomentumLvl(0); setAutoLvl(0); setInsured(false);
    setStreak(0); setTimeLeft(SESSION); setQi(0); setPicked(null); setLastEarn(null);
    milestoneRef.current = 0;
    try {
      const qs = await getQuizQuestions(sb, { subject, year, count: 20 });
      if (run !== round.current) return;
      if (practice) {
        setDive(newExpedition(qs)); setPhase('dive');
        return;
      }
      if (!qs.length) throw new Error('No questions for that selection yet.');
      setQueue(qs);
      clock.current = { start:Date.now(), purchases:[], paid:0 };
      setPhase('play');
    } catch (e) { if (run !== round.current) return; setErr(msg(e)); setPhase('error'); }
  }

  function choose(idx: number) {
    if (locked.current || picked !== null || !q || !active()) return;
    locked.current = true; browsing.current = false;
    setLog(rows => [...rows, {q,choice:idx}]);
    setPicked(idx);
    const correct = idx === q.correct_index;
    if (correct) {
      const ns = streak + 1;
      const amt = earnFor(ns);
      setStreak(ns);
      setCash((c) => c + amt);
      setEarnedTotal((t) => t + amt);
      setCorrectCount((c) => c + 1);
      fxId.current += 1;
      setLastEarn({ amt, key: fxId.current });
    } else {
      if (!insured) setStreak(0);
    }
    if (user) {
      sb.rpc('record_attempt', { p_question_id: q.id, p_subject: q.subject, p_topic: q.topic, p_correct: correct }).then(undefined, () => {});
    }
    const run = round.current;
    window.setTimeout(() => {
      if (run === round.current) advance(run);
    }, REVEAL_MS);
  }

  async function advance(run: number) {
    if (!active()) return;
    if (qi + 1 < queue.length) {
      locked.current = false;
      setQi(qi + 1);
      setPicked(null);
      return;
    }
    // Lock the previous answer until the next batch is ready. A slow
    // response from an earlier game must never replace the new board.
    try {
      const qs = await getQuizQuestions(sb, { subject: sel!.subject, year: sel!.year, count: 20 });
      if (run !== round.current) return;
      if (!qs.length) throw new Error('No more questions available.');
      locked.current = false;
      setQueue(qs);
      setQi(0);
      setPicked(null);
    } catch {
      if (run === round.current) {
        setErr('Could not load another round. Your current balance was kept.');
        setTimeLeft(0);
      }
    }
  }

  function buy(kind: 'funding' | 'grant' | 'momentum' | 'auto') {
    const lvl = kind === 'funding' ? fundingLvl : kind === 'grant' ? grantLvl : kind === 'momentum' ? momentumLvl : autoLvl;
    const cost = UP[kind].cost(lvl);
    if (cash < cost || !active()) return;
    setCash((c) => c - cost);
    if (kind === 'funding') setFundingLvl((l) => l + 1);
    else if (kind === 'grant') setGrantLvl((l) => l + 1);
    else if (kind === 'momentum') setMomentumLvl((l) => l + 1);
    else {
      clock.current?.purchases.push(Date.now());
      setAutoLvl((l) => l + 1);
    }
  }
  function buyInsurance() {
    if (insured || cash < INSURANCE_COST || !active()) return;
    setCash((c) => c - INSURANCE_COST);
    setInsured(true);
  }

  function finish() {
    const c = clock.current;
    if (!c) return;
    clock.current = null;
    round.current++;
    const due = Math.max(0, clockAt(c.start,c.purchases,Date.now()).earned - c.paid);
    const balance = cash + due;
    setCash(balance);
    setEarnedTotal(t => t + due);
    setPhase('done');
    const isBest = balance > best;
    setNewBest(isBest);
    if (isBest) { setBest(balance); try { localStorage.setItem('tycoon_best', String(balance)); } catch { /* ignore */ } }
    celebrate(isBest);
    if (user && correctCount > 0) {
      const run = round.current;
      setSparks('pending');
      recordSoloRound(sb, {
        round: newRound(), mode: 'tycoon', ...sel!,
        answers: log.slice(0, 200).map((row) => ({ q: row.q.id, c: row.choice })),
      }).then((r) => { if (run === round.current) setSparks(r.sparks_awarded); },
        () => { if (run === round.current) setSparks('failed'); });
    }
  }

  if (phase === 'grid') return <Windward exit={() => setPhase('pick')}/>;

  if (phase === 'dive' && dive && sel) {
    return <Dive initial={dive} exit={() => setPhase('pick')} replay={() => start(sel.subject,sel.year)}/>;
  }

  // ---------- PICK ----------
  if (phase === 'pick' || phase === 'loading') {
    return (
      <SoloSetup title="Lab Tycoon" description={practice
        ? 'Three dives, 12 questions. Choose contracts and grow your station at your own pace. Practice only · No Sparks.'
        : 'Earn research dollars for two minutes. Reinvest in upgrades or bank your best balance.'} loading={phase === 'loading'} onStart={start}>
        <div className="my-3"><Station deep={practice ? 1 : 0} levels={[2,1,3,1]} progress={.4}/></div>
        <div role="group" aria-label="Game mode" className="flex rounded-xl bg-black/25 p-1 text-sm font-bold">
          {['Timed','Expedition'].map((name,i) => (
            <button key={name} disabled={phase === 'loading'} aria-pressed={practice === !!i} onClick={() => setPractice(!!i)}
              className={`min-h-11 flex-1 rounded-lg ${practice === !!i ? 'bg-teal-200 text-slate-950' : ''}`}>{name}</button>
          ))}
        </div>
        <button disabled={phase === 'loading'} onClick={() => setPhase('grid')}
          style={{background: 'linear-gradient(90deg,#0b213bee,#0b213b99 60%,#0b213bce),url(/art/tides/dusk.webp) center/cover'}}
          className="mt-3 flex w-full flex-wrap items-center justify-between gap-1 rounded-xl border border-teal-300/60 bg-slate-950/40 px-3 py-3 text-left">
          <b className="text-amber-200">Windward →</b>
          <span className="text-sm">Run an island grid · Solo Physics</span>
        </button>
        {!practice && best > 0 && <p className="mt-2 font-bold text-amber-200">Best balance · {fmt(best)}</p>}
      </SoloSetup>
    );
  }

  if (phase === 'error') {
    return (
      <Shell>
        <H>Couldn’t start</H>
        <p className="mt-2 text-inksoft">{err}</p>
        <button onClick={() => setPhase('pick')} className="lg-btn lg-btn-primary mt-6 px-5 py-2.5">Back</button>
      </Shell>
    );
  }

  // ---------- DONE ----------
  if (phase === 'done') {
    const isBest = newBest;
    return (
      <Shell>
        <Station deep={depth} levels={[fundingLvl,grantLvl,momentumLvl,autoLvl]} progress={earnedTotal/(earnedTotal+25)}/>
        <p className="mt-4 text-plumdeep font-display font-bold tracking-wide text-sm">LAB CLOSED</p>
        {err && <p role="status">{err}</p>}
        <h1 className="lg-pop mt-2 text-5xl font-extrabold text-ink">
          <span aria-hidden="true" className="motion-reduce:hidden"><CountUp to={cash} prefix="$" /></span>
          <span className="motion-safe:sr-only">{fmt(cash)}</span>
        </h1>
        <p className="mt-2 text-inksoft">{isBest ? '🏆 New personal best!' : `Best: ${fmt(best)}`}</p>
        <div className="lg-card mt-5 px-4 py-4 text-center" style={{ boxShadow: '0 4px 0 #6b9b7c' }}>
          <div className="text-sm text-inksoft">{correctCount} correct · earned {fmt(earnedTotal)} total</div>
          {user && correctCount > 0 && (
            <div className="text-teal-900 font-display font-extrabold mt-1">{sparks === 'pending' ? 'Confirming Sparks…'
              : sparks === 'failed' ? 'Couldn’t confirm Sparks. Check your balance.' : `+${sparks} ✨ Sparks`}</div>
          )}
        </div>
        <div className="mt-6 space-y-3">
          <button onClick={() => sel && start(sel.subject, sel.year)} className="lg-btn lg-btn-primary block w-full px-4 py-4">Run it again</button>
          <button onClick={() => setPhase('pick')} className="lg-card block w-full px-4 py-3.5 text-center font-display font-bold text-ink">Change subject</button>
          <Review log={log}/>
          <Home />
        </div>
      </Shell>
    );
  }

  // ---------- PLAY ----------
  const tFrac = timeLeft / SESSION;
  return (
    <main className="flex flex-1 flex-col px-3 pt-3 pb-8 w-full mx-auto max-w-xl md:max-w-3xl">
      <div className="mx-auto mb-2 w-full max-w-sm">
        <Station deep={depth} levels={[fundingLvl,grantLvl,momentumLvl,autoLvl]} progress={earnedTotal/(earnedTotal+25)} signal={correctCount}/>
      </div>
      <header className="rounded-2xl bg-linear-to-br from-[#192139] to-[#175561] p-3 text-white shadow-[0_4px_0_#112539]">
      <div className="flex items-end justify-between">
        <div className="relative">
          <div className="text-xs font-bold text-teal-200">Research balance</div>
          <div className="text-3xl font-display font-extrabold tabular-nums">{fmt(cash)}</div>
          <div className="text-xs font-bold text-amber-200">+{fmt(earnFor(streak + 1))} per correct</div>
          {lastEarn && (
            <span key={lastEarn.key} className="fx-float text-xl font-black text-amber-200 motion-reduce:hidden" style={{ top: -10, left: 30 }}>+{lastEarn.amt}</span>
          )}
        </div>
        <LabReactor levels={[fundingLvl, grantLvl, momentumLvl, autoLvl]} />
        <div className="max-w-[30%] text-right">
          <div className="text-xs text-teal-100">{label(sel!.subject)} · Y{sel!.year}</div>
          <div className={`text-2xl font-mono font-bold tabular-nums ${timeLeft <= 15 ? 'text-rose-200 fx-urgent' : 'text-white'}`}>{timeLeft}s</div>
        </div>
      </div>
      <div className="mt-3 h-1.5 rounded-full bg-white/20 overflow-hidden">
        <div className="h-full motion-safe:transition-all duration-1000 ease-linear" style={{ width: `${Math.max(0, tFrac) * 100}%`, background: timeLeft <= 15 ? '#ff8594' : '#50ebcb' }} />
      </div>

      <div className="mt-2 flex justify-between gap-2 text-xs font-bold">
        <span>{fmt(earnedTotal)} earned</span>
        <span className="text-amber-200">{checkpoint ? 'Next goal · ' + fmt(checkpoint) : 'All goals reached'}</span>
      </div>
      </header>

      {/* Question */}
      {q && (
        <>
          <div className="mt-2 flex min-h-11 items-center justify-between gap-2 text-sm font-bold text-inksoft">
            <span>{correctCount} correct{streak >= 2 ? ` · ${streak} streak` : ''}
              {streakPct > 0 && streak > 0 && ` (+${Math.round(streak * streakPct * 100)}%)`}</span>
            <button className="min-h-11 px-2 text-plumdeep underline" onClick={() => {
              browsing.current = true;
              shop.current?.focus({preventScroll:true});
              shop.current?.scrollIntoView({block:'start'});
            }}>Upgrades ↓</button>
          </div>
          <h2 ref={prompt} tabIndex={-1} className="outline-none text-lg md:text-2xl md:text-center font-display font-bold text-ink leading-snug"><MathText text={q.stem} /></h2>
          <p role="status" className="sr-only">{picked !== null && (picked === q.correct_index ? 'Correct' : 'Incorrect')}</p>
          <div className={answerGrid(q.options)}>
            {q.options.map((opt, idx) => {
              const reveal = picked === null ? null : idx === q.correct_index ? 'correct' : idx === picked ? 'wrong' : 'dim';
              return (
                <AnswerTile key={idx} index={idx} onClick={() => choose(idx)} disabled={picked !== null} reveal={reveal}>
                  <MathText text={opt} />
                </AnswerTile>
              );
            })}
          </div>
        </>
      )}

      {/* Upgrade shop — buy anytime */}
      <div className="mt-5" onFocus={() => { browsing.current = true; }}>
        <h2 ref={shop} tabIndex={-1} className="px-1 text-sm font-display font-bold tracking-wide text-inksoft">Reinvest · {fmt(cash)} available</h2>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <ShopBtn icon={UP.funding.icon} name={UP.funding.name} desc={`Base $${perQ} → $${perQ + 1}`} cost={UP.funding.cost(fundingLvl)} cash={cash} onClick={() => buy('funding')} lvl={fundingLvl} />
          <ShopBtn icon={UP.grant.icon} name={UP.grant.name} desc={`Pay ×${mult} → ×${mult + 0.5}`} cost={UP.grant.cost(grantLvl)} cash={cash} onClick={() => buy('grant')} lvl={grantLvl} />
          <ShopBtn icon={UP.momentum.icon} name={UP.momentum.name} desc={`Streak ${momentumLvl * 10}% → ${(momentumLvl + 1) * 10}%`} cost={UP.momentum.cost(momentumLvl)} cash={cash} onClick={() => buy('momentum')} lvl={momentumLvl} />
          <ShopBtn icon={UP.auto.icon} name={UP.auto.name} desc={`$${autoLvl}/s → $${autoLvl + 1}/s`} cost={UP.auto.cost(autoLvl)} cash={cash} onClick={() => buy('auto')} lvl={autoLvl} />
          <ShopBtn icon={ShieldCheck} name="Tenure" desc={insured ? 'Active — streak safe' : 'Wrong answers keep your streak'} cost={INSURANCE_COST} cash={cash} onClick={buyInsurance} lvl={insured ? -1 : 0} owned={insured} />
        </div>
        <button className="mt-2 min-h-11 w-full font-bold text-plumdeep underline" onClick={() => {
          browsing.current = false;
          prompt.current?.focus({preventScroll:true});
          window.scrollTo(0,0);
        }}>Back to question ↑</button>
      </div>

      <button onClick={finish} className="mt-3 min-h-11 text-center text-sm text-inksoft underline">End early & bank it</button>
    </main>
  );
}

function ShopBtn({ icon: Icon, name, desc, cost, cash, onClick, lvl, owned }: {
  icon: LucideIcon; name: string; desc: string; cost: number; cash: number; onClick: () => void; lvl: number; owned?: boolean;
}) {
  const afford = cash >= cost && !owned;
  return (
    <button onClick={onClick} disabled={!afford}
      className={`lg-card flex items-start gap-2 px-2 py-2.5 text-left transition active:translate-y-0.5 ${afford ? 'ring-2 ring-teal-600 bg-teal-50' : 'bg-white/60'}`}>
      <span className="shrink-0 rounded-lg bg-[#102b48] p-1.5 text-teal-200">
        <Icon size={17} aria-hidden/>
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1 font-display font-bold text-ink text-sm">
          {name}{lvl > 0 && <span className="text-[10px] text-plum">Lv{lvl}</span>}
        </div>
        <div className="text-xs text-inksoft leading-tight">{desc}</div>
        <div className={`mt-0.5 text-xs font-bold ${owned ? 'text-leaf' : afford ? 'text-teal-900' : 'text-inksoft'}`}>{owned ? '✓ owned' : `$${cost.toLocaleString()}`}</div>
      </div>
    </button>
  );
}

const msg = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.');
const Shell = ({ children }: { children: React.ReactNode }) => (
  <main className="flex flex-1 flex-col px-6 pt-12 pb-10 w-full mx-auto max-w-md md:max-w-2xl">{children}</main>
);
const H = ({ children }: { children: React.ReactNode }) => <h1 className="text-2xl font-extrabold text-ink">{children}</h1>;
const Home = () => <Link href="/" className="mt-6 block text-center text-sm text-inksoft underline">Home</Link>;
