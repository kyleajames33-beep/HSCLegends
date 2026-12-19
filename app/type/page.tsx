'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { SoloSetup, RoundBar } from '@/components/solo-game';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/use-user';
import { newRound, recordSoloRound } from '@/lib/solo-rounds';
import { getQuizQuestions, type Question, type Subject } from '@/lib/questions';
import { gradeRecall } from '@/lib/fuzzy';
import MathText from '@/components/math-text';
import LessonVideoLink from '@/components/lesson-video-link';

import { Orbit } from './orbit';
import IonDrive from './flight';

type Phase = 'flight' | 'pick' | 'loading' | 'play' | 'done' | 'error';
const TARGET = 8; // aim to present ~8 typeable questions

// A "typeable" answer is short and not a full sentence — free-recall works best
// on a term, name, or short phrase, not a paragraph.
function typeable(q: Question): boolean {
  const ans = q.options[q.correct_index];
  if (!ans || /\$[^$]+\$|\\[a-z]+/i.test(ans)) return false;
  const a = ans.trim();
  if (a.length === 0 || a.length > 40) return false;
  // Reject obvious full sentences: internal sentence punctuation, or long
  // multi-word phrases that read like prose.
  if (/[.!?](\s|$)/.test(a.slice(0, -1))) return false; // punctuation before the end
  if (a.split(/\s+/).length > 6) return false;
  return true;
}

export default function TypeGame() {
  const sb = useMemo(() => createClient(), []);
  const { user } = useUser();
  const [phase, setPhase] = useState<Phase>('pick');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState(false);
  const [wasCorrect, setWasCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [misses, setMisses] = useState<Question[]>([]);
  const [retry, setRetry] = useState(false);
  const [thin, setThin] = useState(false); // fewer than TARGET typeable questions
  const [err, setErr] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [original, setOriginal] = useState<{ question: Question; response: string; correct: boolean }[]>([]);
  const [payment, setPayment] = useState<'guest'|'pending'|'confirmed'|'unknown'>('guest');
  const [paid, setPaid] = useState(0);
  const course = useRef<{ subject: Subject; year: 11 | 12 } | null>(null);
  const run = useRef(0);
  const locked = useRef(false);

  async function start(subject: Subject, year: 11 | 12) {
    const token = ++run.current;
    course.current = { subject, year };
    setPhase('loading');
    setOriginal([]);
    setPayment('guest');
    locked.current = false;
    try {
      const raw = await getQuizQuestions(sb, { subject, year, count: 12 });
      if (token !== run.current) return;
      const usable = raw.filter(typeable)
        .filter((q,j,list) => list.findIndex(item => item.id===q.id)===j)
        .slice(0, TARGET);
      if (!usable.length) throw new Error('No short-answer questions found for that selection. Try another.');
      setMisses([]);
      setRetry(false);
      setQuestions(usable);
      setThin(usable.length < TARGET);
      setI(0);
      setScore(0);
      setTyped('');
      setChecked(false);
      setWasCorrect(false);
      setPhase('play');
    } catch (e) {
      if (token !== run.current) return;
      setErr(e instanceof Error ? e.message : 'Something went wrong.');
      setPhase('error');
    }
  }

  // Autofocus the input on each new question.
  useEffect(() => {
    if (phase!=='play' || !checked) window.scrollTo(0,0);
    if (phase === 'play' && !checked) inputRef.current?.focus();
  }, [phase, i, checked]);

  function submit() {
    if (checked || locked.current || !typed.trim()) return;
    locked.current = true;
    const q = questions[i];
    const correct = gradeRecall(typed, q.options, q.correct_index, q.subject === 'chemistry');
    if (!retry) setOriginal(prev=>[...prev,{ question:q, response:typed, correct }]);
    setWasCorrect(correct);
    setChecked(true);
    if (correct) setScore((s) => s + 1);
    else setMisses(prev => [...prev, q]);

    // Learning record (signed-in only, never blocks play). The server also counts quests from it.
    if (user && !retry) {
      sb.rpc('record_attempt', { p_question_id: q.id, p_subject: q.subject, p_topic: q.topic, p_correct: correct }).then(undefined, () => {});
    }
  }

  function practiceMisses() {
    locked.current = false;
    setQuestions(misses);
    setMisses([]);
    setRetry(true);
    setThin(false);
    setI(0);
    setScore(0);
    setTyped('');
    setChecked(false);
    setPhase('play');
  }

  function next() {
    if (!locked.current || !checked) return;
    locked.current = false;
    if (i + 1 >= questions.length) {
      setPhase('done');
      if (user && !retry) {
        const token = run.current;
        setPayment('pending');
        recordSoloRound(sb, {
          round: newRound(), mode: 'type', ...course.current!,
          answers: original.map((a) => ({ q: a.question.id, ok: a.correct })),
        }).then((r) => {
          if (token !== run.current) return;
          setPaid(r.sparks_awarded);
          setPayment('confirmed');
        }, () => { if (token === run.current) setPayment('unknown'); });
      }
    } else {
      setI((n) => n + 1);
      setTyped('');
      setChecked(false);
      setWasCorrect(false);
    }
  }

  if (phase === 'flight') return <IonDrive exit={()=>setPhase('pick')}/>;

  if (phase === 'pick' || phase === 'loading') {
    return (
      <SoloSetup title="Type it" description="Recall up to 8 answers from memory. Retry the ones you miss." loading={phase === 'loading'} onStart={start}>
        <div className="mt-3"><Orbit filled={3}/></div>
        <button className="w-full text-left rounded-2xl border border-teal-200/50 bg-[#0a1831] p-3 mt-3 disabled:opacity-50"
          disabled={phase==='loading'} onClick={()=>setPhase('flight')}>
          <b className="block text-teal-200">Ion Drive →</b>
          <span className="text-sm">Chemistry · Build formulas to power your ship</span>
        </button>
      </SoloSetup>
    );
  }

  if (phase === 'error') {
    return (
      <Shell>
        <h1 className="text-xl font-extrabold text-brick">Couldn’t load</h1>
        <p role="alert" className="mt-2 text-inksoft">{err}</p>
        <button onClick={() => setPhase('pick')} className="lg-btn lg-btn-primary mt-6 px-5 py-2.5">
          Back
        </button>
      </Shell>
    );
  }

  if (phase === 'done') {
    const total = questions.length;
    const firstScore = original.filter(item=>item.correct).length;
    return (
      <Shell>
        <div className="mb-4"><Orbit state={score===total ? 'right' : 'idle'} progress={6} cells={total} filled={score}/></div>
        <p className="text-plumdeep font-display font-bold tracking-wide text-sm">{retry ? 'PRACTICE COMPLETE' : 'TYPE IT COMPLETE'}</p>
        <h1 className="mt-2 text-6xl font-extrabold text-ink">
          {score}/{total}
        </h1>
        <p className="mt-3 text-inksoft">
          {score === total ? 'Flawless recall. Legend.' : 'Try the missed questions again while they’re fresh.'}
        </p>

        {retry && <p className="text-sm font-bold mt-3">First pass · {firstScore}/{original.length} · Retries are practice only.</p>}
        {payment!=='guest' && <p role="status" className="lg-card mt-4 p-3 font-bold text-center text-plumdeep">
          {payment==='confirmed' ? `+${paid} Sparks for the first pass` :
            payment==='pending' ? 'Confirming Sparks…' : 'Couldn’t confirm Sparks. Check your balance.'}
        </p>}
        <div className="mt-6 space-y-3">
          {misses.length > 0 && (
            <button onClick={practiceMisses} className="lg-btn lg-btn-berry w-full p-4">
              Retry missed questions ({misses.length}) · Practice only
            </button>
          )}
          <details className="lg-card px-3 py-1">
            <summary className="font-bold py-3 cursor-pointer">Review first attempts</summary>
            {original.map(({ question:item, response, correct })=><div key={item.id} className="border-t border-rule py-3 overflow-x-auto text-sm">
              <p className="font-bold"><MathText text={item.stem}/></p>
              <p className="break-words">{correct?'Correct':'Missed'} · You wrote {response}</p>
              <p className="font-bold text-plumdeep"><MathText text={item.options[item.correct_index]}/></p>
              <MathText text={item.explanation}/>
              <LessonVideoLink q={item}/>
            </div>)}
          </details>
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

  // phase === 'play'
  const q = questions[i];
  const answer = q.options[q.correct_index];
  return (
    <Shell>
      <RoundBar subject={q.subject} label={`${retry ? 'Retry' : 'Q'} ${i+1}/${questions.length}`} stat={`${score} correct`}
        completed={i + Number(checked)} total={questions.length}>
        <Orbit progress={6*(i+Number(checked))/questions.length} cells={questions.length} filled={score}
          state={checked ? wasCorrect?'right':'wrong':'idle'}/>
      </RoundBar>
      {thin && i === 0 && (
        <p className="mt-2 text-xs text-inksoft">Only {questions.length} short-answer question{questions.length === 1 ? '' : 's'} for this pick.</p>
      )}

      <h2 className="mt-4 text-xl font-display font-bold leading-snug text-ink overflow-x-auto [overflow-wrap:anywhere]">
        <MathText text={q.stem} />
      </h2>

      <form
        className="mt-3 flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!checked) submit();
        }}
      >
        <input
          ref={inputRef}
          aria-label="Your answer" enterKeyHint="send"
          type="text"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          disabled={checked}
          maxLength={120}
          autoCorrect="off"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="Type your answer…"
          className="min-w-0 flex-1 rounded-xl border-2 border-rule bg-panel px-3 py-3 text-lg font-semibold text-ink placeholder:text-muted focus:border-plum focus:outline-none disabled:opacity-70"
        />
        {!checked && (
          <button type="submit" disabled={!typed.trim()} className="lg-btn lg-btn-primary min-h-12 px-4 py-3 disabled:opacity-60">
            Submit
          </button>
        )}
      </form>

      {checked && (
        <div role="status" className="lg-card mt-5 p-4 overflow-x-auto">
          <p className={`font-display font-extrabold text-xl ${wasCorrect ? 'text-[#146345]' : 'text-[#a03246]'}`}>
            {wasCorrect ? '✅ Correct!' : '❌ Not quite'}
          </p>
          <p className="mt-1 text-inksoft">
            Answer{' '}
            <span className="font-bold text-ink"><MathText text={answer} /></span>
          </p>
          {q.explanation && (
            <p className="mt-2 text-sm text-inksoft"><MathText text={q.explanation} /></p>
          )}
          <LessonVideoLink q={q} />
          <button autoFocus onClick={next} className="lg-btn lg-btn-primary mt-4 w-full px-4 py-4">
            {i + 1 >= questions.length ? 'Finish' : 'Next'}
          </button>
        </div>
      )}
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 flex-col px-4 pt-3 pb-10 max-w-lg w-full mx-auto">
      {children}
    </main>
  );
}
