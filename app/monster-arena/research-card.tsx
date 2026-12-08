'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import MathText from '@/components/math-text';
import type { ResearchQuestion } from '@/lib/monster-roster';

export const arenaButton = 'min-h-11 rounded-md border border-[#ebc7ac] bg-[#e3aa82] px-4 py-2 font-bold text-[#29221e] hover:bg-[#f3c4a3] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9ed6d2]';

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
    <article className="space-y-4 rounded-md border border-[#475656] bg-[#202a2e] p-4 text-[#ecf5ed] sm:p-6">
      <h2 ref={heading} tabIndex={-1} className="font-body text-2xl font-bold">{title}</h2>
      {showPicture && question.image && (
        <Image src={question.image} alt={question.alt ?? ''} width={960} height={540}
          className="mx-auto h-32 w-full rounded-sm bg-[#172226] object-contain" />
      )}
      <p className="font-semibold"><MathText text={question.stem} /></p>
      <div className="grid gap-3">
        {question.options.map((option, index) => {
          const solved = correct !== null;
          const right = solved && index === question.correctIndex;
          const wrong = solved && index === picked && !correct;
          const tone = right ? 'border-[#94c3a6] bg-[#324c41]' : wrong ? 'border-[#dc917e] bg-[#523834]'
            : solved ? 'border-[#455151] text-[#adb9b7]' : 'border-[#61706e] enabled:hover:bg-[#304347]';
          return (
            <button key={index} type="button" disabled={pending || solved}
              className={`flex min-h-12 items-center gap-3 rounded-sm border px-3 py-2.5 text-left ${tone}`}
              onClick={() => void choose(index)}>
              <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-xs bg-[#172226] font-mono text-sm font-semibold">
                {right ? '✓' : wrong ? '×' : String.fromCharCode(65 + index)}
              </span>
              <span><MathText text={option} /></span>
              {(right || wrong) && <span className="sr-only">{right ? 'Correct answer' : 'Incorrect selection'}</span>}
            </button>
          );
        })}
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
          <p className="rounded-sm border-l-2 border-[#8dbdb6] bg-[#2c3b3f] p-3" role="status">
            <strong>{correct ? 'Correct. ' : 'Good try. '}</strong>
            {question.explanation}
          </p>
          {children(correct)}
        </>
      )}
    </article>
  );
}
