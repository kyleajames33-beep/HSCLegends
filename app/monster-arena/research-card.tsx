'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import AnswerTile from '@/components/answer-tile';
import MathText from '@/components/math-text';
import type { ResearchQuestion } from '@/lib/monster-roster';

export const arenaButton = 'min-h-11 rounded-xl bg-[#aff0ba] px-4 py-2 font-extrabold text-[#11271d] hover:bg-[#d0ffda] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#335b4c]';

export default function ResearchCard({
  title, question, submit, children, showPicture = false, initialAnswer = null, onResolved,
}: {
  title: string;
  question: ResearchQuestion;
  submit?: (index: number) => Promise<boolean>;
  children: (correct: boolean) => React.ReactNode;
  showPicture?: boolean;
  initialAnswer?: number | null;
  onResolved?: (index: number) => void;
}) {
  const [picked, setPicked] = useState<number | null>(initialAnswer);
  const [correct, setCorrect] = useState<boolean | null>(initialAnswer === null ? null : initialAnswer === question.correctIndex);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  const heading = useRef<HTMLHeadingElement>(null);
  const submitted = useRef(initialAnswer !== null);
  useEffect(() => { heading.current?.focus(); }, []);

  async function choose(index: number) {
    if (submitted.current) return;
    submitted.current = true;
    setPicked(index);
    setPending(true);
    setError(false);
    try {
      setCorrect(submit ? await submit(index) : index === question.correctIndex);
      onResolved?.(index);
    } catch {
      submitted.current = false;
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <article className="space-y-4 rounded-xl border border-[#46756a] bg-[#102729] p-4 text-[#ecf5ed] sm:p-6">
      <h2 ref={heading} tabIndex={-1} className="font-display text-2xl font-bold">{title}</h2>
      {showPicture && question.image && (
        <Image src={question.image} alt={question.alt ?? ''} width={960} height={540}
          className="mx-auto h-32 w-full rounded-xl bg-[#193b3a] object-contain" />
      )}
      <p className="font-semibold"><MathText text={question.stem} /></p>
      <div className="grid gap-3">
        {question.options.map((option, index) => (
          <AnswerTile key={index} index={index} disabled={pending || correct !== null}
            reveal={correct === null ? null : index === (correct ? picked : question.correctIndex) ? 'correct' : index === picked ? 'wrong' : 'dim'}
            onClick={() => void choose(index)}>
            <MathText text={option} />
          </AnswerTile>
        ))}
      </div>
      {pending && <p role="status">Checking your answer…</p>}
      {error && picked !== null && (
        <div role="alert" className="space-y-2">
          <p>Your answer couldn’t be confirmed.</p>
          <button type="button" className={arenaButton} onClick={() => void choose(picked)}>Retry same answer</button>
        </div>
      )}
      {correct !== null && (
        <>
          <p className="rounded-lg bg-[#1c403c] p-3" role="status">
            <strong>{correct ? 'Correct. ' : 'Good try. '}</strong>
            {question.explanation}
          </p>
          {children(correct)}
        </>
      )}
    </article>
  );
}
