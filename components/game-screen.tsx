'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Maximize, Minimize, Zap } from 'lucide-react';
import AnswerTile from './answer-tile';
import MathText from './math-text';
import type { BattleQuestion } from '@/lib/campaign-practice';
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

// Native modal keeps the paused world visible and restores focus after charging.
export function Recharge({ cards, index, onAnswer, onClose, title, gain, children, last, second }: {
  cards: BattleQuestion[]; index: number; onAnswer: (correct: boolean,picked:number) => void;
  onClose: (answered:boolean, more:boolean) => void; last:boolean; second:boolean; title: string; gain: number; children?: ReactNode;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const q = cards[index % cards.length];
  const correct = picked === q.correct_index;
  const [award] = useState(gain);
  const short = q.options.every(o => o.length <= 18 && !/[\\$]/.test(o));
  return <dialog className={s.sheet} aria-label="Recharge" ref={openSheet}
    onCancel={event => { event.preventDefault(); onClose(picked!==null,false); }}>
    <div className={s.top}>
      <b><Zap size={16}/> Recharge · {second ? 2 : 1} of 2</b>
      <button onClick={() => onClose(picked!==null,false)}>Back to game</button>
    </div>
    <p className={s.topic}>{title}</p>
    {children}
    <h2><MathText text={q.stem}/></h2>
    {picked === null ? <>
      <div className={s.answers} data-short={short}>
        {q.options.map((option,i) => <AnswerTile key={i} index={i} onClick={() => {
          setPicked(i);
          onAnswer(i === q.correct_index,i);
        }}><MathText text={option}/></AnswerTile>)}
      </div>
      <p className={s.note}>+{gain} energy per correct answer · No timer</p>
    </> : <>
      <div role="status" className={s.explain}>
        <strong>{correct ? 'Correct · +' + award + ' energy' : 'Miss · No energy'}</strong>
        {!correct && <p>Your choice · <MathText text={q.options[picked]}/></p>}
        <p>Answer · <MathText text={q.options[q.correct_index]}/></p>
        <p><MathText text={q.explanation}/></p>
      </div>
      <button className={s.next} autoFocus onClick={() => onClose(true,!last)}>{last ? 'Return to game' : 'Continue'}</button>
    </>}
  </dialog>;
}

function openSheet(el: HTMLDialogElement | null) {
  if (!el) return;
  el.showModal();
  return () => el.close();
}
