'use client';

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Maximize, Minimize, Zap } from 'lucide-react';
import AnswerTile from './answer-tile';
import MathText from './math-text';
import type { BattleQuestion } from '@/lib/campaign-practice';
import type { Subject } from '@/lib/questions';
import s from './game-screen.module.css';

export function FullScreen() {
  const [available, setAvailable] = useState(false);
  const [full, setFull] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    function sync() {
      setFull(!!document.fullscreenElement);
      setAvailable(document.fullscreenEnabled);
    }
    sync();
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);
  if (!available) return null;
  return <button type="button" aria-label={full ? 'Exit full screen' : 'Full screen'}
    onClick={async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch { setFailed(true); }
    }}>{full ? <Minimize size={19}/> : <Maximize size={19}/>}
    {failed && <small role="status">Unavailable</small>}
  </button>;
}

export function Energy({ value, max = 5 }: { value: number; max?: number }) {
  return <span className={s.energy} aria-label={value + ' of ' + max + ' energy'} role="img">
    <Zap size={17} fill="currentColor"/>{value}/{max}
  </span>;
}

type DisplayCard = Pick<BattleQuestion, 'stem' | 'options'> & {
  id: string; correct_index?: never; explanation?: never;
};

type IssuedRecharge = {
  attemptId: string; subject: Subject; moduleCode: string; turn: number;
  submit: (key: string, input: {
    subject: Subject; moduleCode: string; turn: number; slot: number; id: string; choice: number;
  }) => Promise<{ correct: boolean }>;
  onLeave: () => void;
};

type RechargeProps = {
  index: number; onAnswer: (correct: boolean, picked: number) => void;
  onClose: (answered: boolean, more: boolean) => void;
  last: boolean; second: boolean; title: string; gain: number; children?: ReactNode;
} & ({ cards: BattleQuestion[]; issued?: never } | { cards: DisplayCard[]; issued: IssuedRecharge });

// Local play keeps its answer key and explanation. The isolated issued mode
// accepts only display fields and never invokes a local grader.
export function Recharge(props: RechargeProps) {
  const { issued, index, second, cards } = props;
  const card = cards[index % cards.length];
  const key = issued ? JSON.stringify([issued.attemptId, issued.subject, issued.moduleCode,
    issued.turn, second, index, card.id]) : index;
  return <RechargeSheet key={key} {...props}/>;
}

function RechargeSheet(props: RechargeProps) {
  const { cards, index, onAnswer, onClose, title, gain, children, last, second, issued } = props;
  const q = cards[index % cards.length];
  const [award] = useState(gain);
  const [result, setResult] = useState<{ picked: number; correct: boolean } | null>(null);
  const [retry, setRetry] = useState<number | null>(null);
  const [pending, setPending] = useState(false);
  const phase = useRef<'ready' | 'sending' | 'retry' | 'done' | 'closed'>('ready');
  const active = useRef(true);
  useLayoutEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  function complete(picked: number, correct: boolean) {
    if (!active.current || phase.current !== 'sending') return;
    phase.current = 'done';
    setPending(false);
    setResult({ picked, correct });
    onAnswer(correct, picked);
  }

  async function choose(picked: number) {
    // Lock before yielding, including for two clicks from the same render.
    if (!active.current || phase.current !== (retry === null ? 'ready' : 'retry')) return;
    phase.current = 'sending';
    if (!issued) {
      complete(picked, picked === q.correct_index);
      return;
    }
    setPending(true);
    setRetry(null);
    let correct: boolean;
    try {
      const { attemptId, subject, moduleCode, turn, submit } = issued;
      const response = await submit(attemptId, {
        subject, moduleCode, turn, slot: second ? 2 : 1, id: q.id!, choice: picked,
      });
      if (typeof response?.correct !== 'boolean') throw new Error('Missing feedback');
      correct = response.correct;
    } catch {
      if (!active.current || phase.current !== 'sending') return;
      phase.current = 'retry';
      setPending(false);
      setRetry(picked);
      return;
    }
    complete(picked, correct);
  }

  function close(more = false) {
    if (!active.current || phase.current === 'closed') return;
    // An ambiguous response must never reopen this slot with a new choice.
    const unresolved = phase.current === 'sending' || phase.current === 'retry';
    const answered = phase.current === 'done';
    phase.current = 'closed';
    if (issued && unresolved) issued.onLeave();
    else onClose(answered, more);
  }

  const short = q.options.every(o => o.length <= 18 && !/[\\$]/.test(o));
  return <dialog className={s.sheet} aria-label="Recharge" ref={openSheet}
    onCancel={event => { event.preventDefault(); close(); }}>
    <div className={s.top}>
      <b><Zap size={16}/> Recharge · {second ? 2 : 1} of 2</b>
      <button onClick={() => close()}>{pending || retry !== null ? 'Leave battle' : 'Back to game'}</button>
    </div>
    <p className={s.topic}>{title}</p>
    {children}
    <h2><MathText text={q.stem}/></h2>
    {pending ? <p role="status">Checking your answer…</p> : retry !== null ? <>
      <p role="alert">Couldn’t confirm your answer. Retry the same choice or leave this battle.</p>
      <button className={s.next} autoFocus onClick={() => choose(retry)}>Retry answer</button>
    </> : !result ? <>
      <div className={s.answers} data-short={short}>
        {q.options.map((option,i) => <AnswerTile key={i} index={i} onClick={() => choose(i)}>
          <MathText text={option}/>
        </AnswerTile>)}
      </div>
      <p className={s.note}>+{gain} energy per correct answer · No timer</p>
    </> : <>
      <div role="status" className={s.explain}>
        <strong>{result.correct ? 'Correct · +' + award + ' energy' : 'Miss · No energy'}</strong>
        {!result.correct && <p>Your choice · <MathText text={q.options[result.picked]}/></p>}
        {!issued && q.correct_index !== undefined && <>
          <p>Answer · <MathText text={q.options[q.correct_index]}/></p>
          <p><MathText text={q.explanation}/></p>
        </>}
      </div>
      <button className={s.next} autoFocus onClick={() => close(!last)}>{last ? 'Return to game' : 'Continue'}</button>
    </>}
  </dialog>;
}

function openSheet(el: HTMLDialogElement | null) {
  if (!el) return;
  el.showModal();
  return () => el.close();
}
