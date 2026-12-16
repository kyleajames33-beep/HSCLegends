import { useState } from 'react';
import type { Question } from '@/lib/questions';
import MathText from '@/components/math-text';
import AnswerTile from '@/components/answer-tile';

// Keep practice inside results. The scored quiz stays finished throughout.
export default function Retry({ missed }: { missed: Question[] }) {
  const [index, setIndex] = useState(-1);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  if (!missed.length) return null;
  const q = missed[index];
  return <section className="mt-5 rounded-2xl bg-white p-4" aria-label="Practice missed questions">
    <h2 className="font-bold text-plumdeep" role="status">
      {index < 0 ? 'Review your misses' : q ? `Practice ${index+1}/${missed.length}` : `Practice complete · ${correct}/${missed.length} correct`}
    </h2>
    <p className="mt-1 text-sm text-inksoft">Practice only. Your score and rewards stay the same.</p>
    {q ? <>
      <p className="my-3 font-bold"><MathText text={q.stem}/></p>
      <div className="grid gap-3">
        {q.options.map((opt, j) => <AnswerTile key={index + '-' + j} index={j} disabled={picked !== null}
          reveal={picked === null ? null : j === q.correct_index ? 'correct' : j === picked ? 'wrong' : 'dim'}
          onClick={() => {
            if (picked !== null) return;
            setPicked(j);
            if (j === q.correct_index) setCorrect(n => n + 1);
          }}><MathText text={opt}/></AnswerTile>)}
      </div>
      {picked !== null && <>
        <div className="mt-4 text-sm" role="status">
          <strong>{picked === q.correct_index ? 'Correct' : 'Correct answer'}</strong> · <MathText text={q.options[q.correct_index]}/>
          {q.explanation && <p><MathText text={q.explanation}/></p>}
        </div>
        <button className="lg-btn lg-btn-primary mt-3 w-full py-3" onClick={() => {
          setIndex(index+1);
          setPicked(null);
        }}>{index+1 === missed.length ? 'Finish practice' : 'Next practice question'}</button>
      </>}
    </> : <button className="lg-btn lg-btn-primary mt-3 w-full py-3" onClick={() => {
      setIndex(0);
      setCorrect(0);
    }}>Retry {missed.length} missed</button>}
  </section>;
}
