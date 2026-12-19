'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { SoloSetup, RoundBar } from '@/components/solo-game';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/use-user';
import { newRound, recordSoloRound } from '@/lib/solo-rounds';
import { getQuizQuestions, type Question, type Subject } from '@/lib/questions';
import { celebrate } from '@/lib/confetti';
import MathText from '@/components/math-text';
import { matchPairs } from '@/lib/match-pairs';
import Freight from './freight';
import styles from './railway.module.css';
import Repair from './repair';
import { Railway } from './railway';

type Phase = 'freight' | 'repair' | 'pick' | 'loading' | 'play' | 'done' | 'error';


const COUNT = 5;
const WRONG_PENALTY = 2; // seconds added per mismatch

// Fisher–Yates shuffle returning a new array.
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function secondsSince(start: number) {
  return Math.floor((performance.now() - start) / 1000);
}

function fmt(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function MatchGame() {
  const sb = useMemo(() => createClient(), []);
  const { user } = useUser();
  const [phase, setPhase] = useState<Phase>('pick');
  const [retry, setRetry] = useState<Question[]>([]);
  const [payment, setPayment] = useState<'guest' | 'pending' | 'paid' | 'unknown'>('guest');
  const [paid, setPaid] = useState(0);
  const course = useRef<{ subject: Subject; year: 11 | 12 } | null>(null);
  const runId = useRef(0);
  const finished = useRef(false);
  const [err, setErr] = useState('');

  const [questions, setQuestions] = useState<Question[]>([]);
  // Right column order (question indices), shuffled once when questions load.
  const [rightOrder, setRightOrder] = useState<number[]>([]);

  const [pickedLeft, setPickedLeft] = useState<number | null>(null); // question index
  const [pickedRight, setPickedRight] = useState<number | null>(null); // question index
  const [matched, setMatched] = useState<number[]>([]); // question indices locked
  const [wrong, setWrong] = useState<{ left: number; right: number } | null>(null);
  const missed = useRef(new Set<number>());
  const [mistakes, setMistakes] = useState(0);

  // Timer (count up, +penalty seconds folded in).
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef(0);
  const penaltyRef = useRef(0);
  const wrongTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (phase !== 'play') return;
    startRef.current = performance.now();
    const ticker = setInterval(() => {
      setElapsed(secondsSince(startRef.current) + penaltyRef.current);
    }, 250);
    return () => {
      clearInterval(ticker);
      if (wrongTimer.current) clearTimeout(wrongTimer.current);
    };
  }, [phase]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [phase]);

  async function start(subject: Subject, year: 11 | 12) {
    const id = ++runId.current;
    course.current = { subject, year };
    finished.current = false;
    setPayment('guest');
    setPhase('loading');
    setErr('');
    try {
      const pool = await getQuizQuestions(sb, { subject, year, count: COUNT * 3 });
      if (id !== runId.current) return;
      const qs = shuffle(matchPairs(pool, COUNT));
      if (qs.length < 2) throw new Error('Too few distinct pairs. Try another subject or year.');
      setQuestions(qs);
      const order = shuffle(qs.map((_, idx) => idx));
      if (order.every((index, pos) => index === pos)) order.reverse();
      setRightOrder(order);
      setMatched([]);
      setPickedLeft(null);
      setPickedRight(null);
      setWrong(null);
      missed.current.clear();
      setMistakes(0);
      penaltyRef.current = 0;
      setElapsed(0);
      setPhase('play');
    } catch (e) {
      if (id !== runId.current) return;
      setErr(e instanceof Error ? e.message : 'Something went wrong.');
      setPhase('error');
    }
  }

  // Resolve a left+right selection into a match or a miss.
  function resolve(left: number, right: number) {
    if (left === right) {
      // Correct pair — lock both.
      const nextMatched = [...matched, left];
      setMatched(nextMatched);
      setPickedLeft(null);
      setPickedRight(null);
      if (nextMatched.length === questions.length) finish();
    } else {
      // Wrong pair — flash red, time penalty, deselect.
      missed.current.add(left);
      setWrong({ left, right });
      setMistakes((m) => m + 1);
      penaltyRef.current += WRONG_PENALTY;
      setElapsed(secondsSince(startRef.current) + penaltyRef.current);
      setPickedLeft(null);
      setPickedRight(null);
      if (wrongTimer.current) clearTimeout(wrongTimer.current);
      wrongTimer.current = setTimeout(() => setWrong(null), 550);
    }
  }

  function tapLeft(qi: number) {
    if (matched.includes(qi) || wrong) return;
    if (pickedRight !== null) {
      resolve(qi, pickedRight);
    } else {
      setPickedLeft((cur) => (cur === qi ? null : qi));
    }
  }

  function tapRight(qi: number) {
    if (matched.includes(qi) || wrong) return;
    if (pickedLeft !== null) {
      resolve(pickedLeft, qi);
    } else {
      setPickedRight((cur) => (cur === qi ? null : qi));
    }
  }

  function finish() {
    if (finished.current) return;
    finished.current = true;
    setRetry(questions.filter((_,i) => missed.current.has(i)));
    const finalTime = secondsSince(startRef.current) + penaltyRef.current;
    setElapsed(finalTime);
    setPhase('done');
    celebrate(false);

    if (user) {
      const id = runId.current;
      setPayment('pending');
      recordSoloRound(sb, {
        round: newRound(), mode: 'match', ...course.current!, mistakes,
        answers: questions.map((q, index) => ({ q: q.id, ok: !missed.current.has(index) })),
      }).then((r) => {
        if (runId.current !== id) return;
        setPaid(r.sparks_awarded);
        setPayment('paid');
      }, () => { if (runId.current === id) setPayment('unknown'); });
      for (const [index, q] of questions.entries()) {
        sb.rpc('record_attempt', { p_question_id: q.id, p_subject: q.subject, p_topic: q.topic, p_correct: !missed.current.has(index) }).then(undefined, () => {});
      }
    }
  }

  if (phase === 'freight') return <Freight exit={() => setPhase('pick')}/>;
  if (phase === 'repair') return <Shell><Repair questions={retry} exit={() => setPhase('done')}/></Shell>;

  // ---- PICK / LOADING ----
  if (phase === 'pick' || phase === 'loading') {
    return (
      <SoloSetup title="Match" description="Pair up to 5 questions with their answers. Each miss adds 2 seconds." loading={phase === 'loading'} onStart={start}>
        <div className="mt-3"><Railway at={1}/></div>
        <button className="mt-3 rounded-xl border border-amber-200/50 text-left p-3 w-full bg-[#131f33] disabled:opacity-50" disabled={phase==='loading'} onClick={() => setPhase('freight')}>
          <span className="block font-bold text-amber-200">Freight run →</span>
          <span className="text-sm text-slate-100">Plan a railway route · Untimed physics</span>
        </button>
      </SoloSetup>
    );
  }

  // ---- ERROR ----
  if (phase === 'error') {
    return (
      <Shell>
        <h1 className="text-xl font-extrabold text-brick">Couldn’t load</h1>
        <p className="mt-2 text-inksoft" role="alert">{err}</p>
        <button onClick={() => setPhase('pick')} className="lg-btn lg-btn-primary mt-6 px-5 py-2.5">
          Back
        </button>
      </Shell>
    );
  }

  // ---- DONE ----
  if (phase === 'done') {
    return (
      <Shell>
        <div className="mb-4"><Railway at={3} step={5}/></div>
        <p className="text-plumdeep font-display font-bold tracking-wide text-sm">MATCH COMPLETE</p>
        <h1 className="lg-pop self-start mt-2 text-6xl font-extrabold text-ink">{fmt(elapsed)}</h1>
        <p className="mt-3 text-inksoft">
          {mistakes === 0 ? 'Flawless — no misses!' : `${mistakes} mistake${mistakes === 1 ? '' : 's'} (incl. +${WRONG_PENALTY}s each).`}
        </p>

        <p role="status" className="lg-card mt-5 px-4 py-4 text-center text-plumdeep font-bold">
          {payment==='paid' ? `+${paid} Sparks` :
            payment==='pending' ? 'Confirming Sparks…' :
            payment==='unknown' ? 'Couldn’t confirm Sparks. Check your balance.' : 'Sign in to earn Sparks for matches.'}
        </p>
        {retry.length>0 && <button className="lg-btn lg-btn-primary mt-5 py-4" onClick={()=>setPhase('repair')}>
          Retry missed questions ({retry.length})
        </button>}

        <details className="lg-card mt-5 p-4">
          <summary className="cursor-pointer font-bold">Review the pairs</summary>
          {questions.map(q => (
            <div key={q.id} className="mt-3 overflow-x-auto border-t border-rule pt-3 text-sm">
              <MathText text={q.stem} />
              <p className="font-bold text-plumdeep"><MathText text={q.options[q.correct_index]} /></p>
              <MathText text={q.explanation} />
            </div>
          ))}
        </details>
        <div className="mt-6 space-y-3">
          <button onClick={() => setPhase('pick')} className="lg-btn lg-btn-primary block w-full px-4 py-4">
            Play again
          </button>
          <Link href="/" className="lg-card block w-full px-4 py-3.5 text-center font-display font-bold text-ink">
            Home
          </Link>
        </div>
      </Shell>
    );
  }

  // ---- PLAY ----
  const remaining = questions.length - matched.length;
  return (
    <Shell wide>
      <RoundBar subject={questions[0].subject} label={`${remaining} left`} stat={fmt(elapsed)}
        completed={matched.length} total={questions.length}>
        <Railway at={3*matched.length/questions.length}
          previous={3*Math.max(0,matched.length-1)/questions.length}
          step={Math.floor(5*matched.length/questions.length)} error={!!wrong}/>
      </RoundBar>
      <p role="status" className="mt-3 text-center text-sm font-bold text-plumdeep">
        {wrong ? `Miss · +${WRONG_PENALTY}s` : pickedLeft !== null ? 'Choose the answer' : pickedRight !== null ? 'Choose the question' : 'Pick one card from each column'}
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2 md:gap-5">
        {/* LEFT — question stems */}
        <div className="min-w-0 space-y-2 md:space-y-3">
          {questions.map((q, qi) => {
            const isMatched = matched.includes(qi);
            const isSel = pickedLeft === qi;
            const isWrong = wrong?.left === qi;
            return (
              <MatchCard
                key={q.id}
                matched={isMatched}
                selected={isSel}
                wrong={isWrong}
                onClick={() => tapLeft(qi)}
              >
                <span className="block overflow-x-auto [overflow-wrap:anywhere]"><MathText text={q.stem} /></span>
              </MatchCard>
            );
          })}
        </div>

        {/* RIGHT — correct answers, shuffled */}
        <div className="min-w-0 space-y-2 md:space-y-3">
          {rightOrder.map((qi) => {
            const q = questions[qi];
            const isMatched = matched.includes(qi);
            const isSel = pickedRight === qi;
            const isWrong = wrong?.right === qi;
            return (
              <MatchCard
                key={q.id}
                matched={isMatched}
                selected={isSel}
                wrong={isWrong}
                onClick={() => tapRight(qi)}
              >
                <span className="block overflow-x-auto [overflow-wrap:anywhere]"><MathText text={q.options[q.correct_index]} /></span>
              </MatchCard>
            );
          })}
        </div>
      </div>
    </Shell>
  );
}

function MatchCard({
  children,
  onClick,
  selected,
  matched,
  wrong,
}: {
  children: React.ReactNode;
  onClick: () => void;
  selected: boolean;
  matched: boolean;
  wrong: boolean;
}) {
  let cls = 'border-2 border-[#cad4de] bg-white text-[#15283c] shadow-[0_3px_0_#cad4de]';
  if (matched) cls = 'border-2 border-leaf bg-leaf/15 text-[#26583d]';
  else if (wrong) cls = 'border-2 border-brick bg-brick/10 text-[#8d2136] motion-safe:fx-shake';
  else if (selected) cls = 'border-2 border-[#102039] bg-[#1a4562] text-white shadow-[0_3px_0_#102039]';

  return (
    <button
      onClick={onClick}
      aria-pressed={selected}
      disabled={matched}
      className={`relative min-h-14 w-full rounded-xl px-2 md:px-3 py-2 md:py-3 text-left text-sm md:text-base font-display font-semibold leading-snug motion-safe:transition focus-visible:outline-3 focus-visible:outline-offset-2 active:translate-y-[2px] disabled:active:translate-y-0 ${cls}`}
    >
      <span className="flex items-center gap-2">
        {matched && <><span className="sr-only">Matched</span><span aria-hidden className={styles.stamp}>✓</span></>}
        <span className="min-w-0 flex-1">{children}</span>
      </span>
    </button>
  );
}

function Shell({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <main
      className={`flex flex-1 flex-col px-3 pt-5 pb-10 w-full mx-auto ${
        wide ? 'max-w-3xl max-sm:pt-2' : 'max-w-md md:max-w-2xl'
      }`}
    >
      {children}
    </main>
  );
}
