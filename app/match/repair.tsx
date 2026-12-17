import { useEffect, useRef, useState } from 'react';
import { Railway } from './railway';
import { answerGrid } from '@/components/answer-grid';
import MathText from '@/components/math-text';
import AnswerTile from '@/components/answer-tile';
import type { Question } from '@/lib/questions';

// Retrieval check against the original distractors, isolated from timed scoring.
export default function Repair({ questions, exit }: { questions: Question[]; exit: () => void }) {
  const [index, setIndex] = useState(0);
  const [choice, choose] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const q = questions[index];

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0,0);
  }, [index]);

  return <>
    <div className="mx-auto mb-3 max-w-sm">
      <Railway at={3*index/questions.length} previous={3*Math.max(0,index-1)/questions.length}
        step={index} error={choice!==null && choice!==q?.correct_index}/>
    </div>
    <p className="text-sm font-bold text-plumdeep">Second pass · No score or Spark changes</p>
    <h1 tabIndex={-1} ref={heading} className="text-2xl font-bold outline-none mt-1 mb-3">
      {q ? `Retry ${index+1} of ${questions.length}` : `${score} of ${questions.length} recovered`}
    </h1>
    {q && <>
      <p className="text-lg font-bold overflow-x-auto mb-4"><MathText text={q.stem}/></p>
      <div className={answerGrid(q.options)}>
        {q.options.map((option,i) => <AnswerTile key={i} index={i}
          reveal={choice === null ? null : i===q.correct_index ? 'correct' : choice===i ? 'wrong' : 'dim'}
          disabled={choice!==null}
          onClick={() => {
            if (choice!==null) return;
            choose(i);
            if (i===q.correct_index) setScore(score+1);
          }}><MathText text={option}/></AnswerTile>)}
      </div>
      {choice!==null && <>
        <div role="status" className="lg-card p-3 mt-5 overflow-x-auto">
          <p className="font-bold">{choice===q.correct_index?'Correct':'Check the highlighted answer'}</p>
          <MathText text={q.explanation}/>
        </div>
        <button className="lg-btn lg-btn-primary p-4 w-full mt-4" onClick={() => { choose(null); setIndex(index+1); }}>
          {index+1===questions.length?'See retry result':'Next question'}
        </button>
      </>}
    </>}
    <button className="underline mt-5 min-h-11" onClick={exit}>Back to results</button>
  </>;
}
