'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { SoloSetup, RoundBar } from '@/components/solo-game';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/use-user';
import { getQuizQuestions, type Question, type Subject } from '@/lib/questions';
import { celebrate } from '@/lib/confetti';
import MathText from '@/components/math-text';
import { matchPairs } from '@/lib/match-pairs';
import CountUp from '@/components/count-up';

type Phase = 'pick' | 'loading' | 'play' | 'done' | 'error';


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

  async function start(subject: Subject, year: 11 | 12) {
    setPhase('loading');
    setErr('');
    try {
      const pool = await getQuizQuestions(sb, { subject, year, count: COUNT * 3 });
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
    const finalTime = secondsSince(startRef.current) + penaltyRef.current;
    setElapsed(finalTime);
    setPhase('done');
    celebrate(false);

    if (user) {
      const ms = mistakes;
      sb.rpc('credit_coins', { p_amount: Math.max(5, 20 - ms), p_reason: 'match', p_meta: null }).then(undefined, () => {});
      for (const [index, q] of questions.entries()) {
        sb.rpc('record_attempt', { p_question_id: q.id, p_subject: q.subject, p_topic: q.topic, p_correct: !missed.current.has(index) }).then(undefined, () => {});
      }
      sb.rpc('increment_quest', { p_metric: 'answer', p_amount: questions.length }).then(undefined, () => {});
    }
  }

  // ---- PICK / LOADING ----
  if (phase === 'pick' || phase === 'loading') {
    return (
      <SoloSetup title="Match" description="Pair up to 5 questions with their answers. Each miss adds 2 seconds." loading={phase === 'loading'} onStart={start}>
      </SoloSetup>
    );
  }

  // ---- ERROR ----
  if (phase === 'error') {
    return (
      <Shell>
        <h1 className="text-xl font-extrabold text-brick">Couldn’t load</h1>
        <p className="mt-2 text-inksoft">{err}</p>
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
        <p className="text-berrydeep font-display font-bold tracking-wide text-sm">MATCH COMPLETE</p>
        <h1 className="lg-pop mt-2 text-6xl font-extrabold text-ink">{fmt(elapsed)}</h1>
        <p className="mt-3 text-inksoft">
          {mistakes === 0 ? 'Flawless — no misses!' : `${mistakes} mistake${mistakes === 1 ? '' : 's'} (incl. +${WRONG_PENALTY}s each).`}
        </p>

        {user ? (
          <div className="lg-card mt-5 px-4 py-4 text-center" style={{ boxShadow: '0 4px 0 #6b9b7c' }}>
            <div className="text-leaf font-display font-extrabold text-lg">+<CountUp to={Math.max(5, 20 - mistakes)} /> ✨ Sparks</div>
            <div className="text-xs text-inksoft mt-1">Earned for finishing the match.</div>
          </div>
        ) : (
          <p className="mt-5 text-muted text-sm text-center">Sign in to earn Sparks for matches.</p>
        )}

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
        completed={matched.length} total={questions.length} />
      <p role="status" className="mt-3 text-center text-sm font-bold text-plumdeep">
        {wrong ? `Miss · +${WRONG_PENALTY}s` : pickedLeft !== null ? 'Choose the answer' : pickedRight !== null ? 'Choose the question' : 'Pick one card from each column'}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3 md:gap-5">
        {/* LEFT — question stems */}
        <div className="space-y-3">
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
        <div className="space-y-3">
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
  let cls = 'lg-card border-rule';
  if (matched) cls = 'border-2 border-leaf bg-leaf/15 text-[#26583d]';
  else if (wrong) cls = 'border-2 border-brick bg-brick/10 text-[#8d2136] motion-safe:fx-shake';
  else if (selected) cls = 'border-2 border-plumdeep bg-plumdeep text-white shadow-md';

  return (
    <button
      onClick={onClick}
      aria-pressed={selected}
      disabled={matched}
      className={`min-h-16 w-full rounded-2xl px-3 py-3 text-left text-sm md:text-base font-display font-semibold leading-snug transition active:translate-y-[2px] disabled:active:translate-y-0 ${cls}`}
    >
      <span className="flex items-center gap-2">
        {matched && <span aria-hidden>✓</span>}
        <span className="min-w-0 flex-1">{children}</span>
      </span>
    </button>
  );
}

function Shell({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <main
      className={`flex flex-1 flex-col px-3 pt-5 pb-10 w-full mx-auto ${
        wide ? 'max-w-3xl' : 'max-w-md md:max-w-2xl'
      }`}
    >
      {children}
    </main>
  );
}
