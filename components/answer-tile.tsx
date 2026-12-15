'use client';

import { Check, Circle, Diamond, Square, Triangle, X } from 'lucide-react';

// The same colour and shape identify an option on host and student screens.
const shapes = [
  ['#a43757', '#70223e', Triangle],
  ['#5943a1', '#392b71', Diamond],
  ['#ffcb62', '#ae6a1d', Circle],
  ['#006c67', '#034341', Square],
] as const;

type Reveal = 'correct' | 'wrong' | 'dim' | null;

export default function AnswerTile({index, children, onClick, disabled, reveal = null}: {
  index: number;
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  reveal?: Reveal;
}) {
  const [color, shadow, Shape] = shapes[index % shapes.length];
  const correct = reveal === 'correct';
  const wrong = reveal === 'wrong';
  const Icon = correct ? Check : wrong ? X : Shape;
  const bg = correct ? '#087343' : wrong ? '#ad253d' : color;
  const edge = correct ? '#044929' : wrong ? '#72172d' : shadow;
  return (
    <button
      onClick={onClick}
      disabled={disabled || !onClick}
      className={`flex min-h-16 w-full min-w-0 items-center gap-3 rounded-2xl p-3 text-left font-display font-bold transition enabled:cursor-pointer enabled:hover:brightness-110 enabled:active:translate-y-[3px] focus-visible:outline-3 focus-visible:outline-offset-4 md:p-5 md:text-xl ${correct ? 'lg-correct' : wrong ? 'fx-shake' : ''}`}
      style={{
        background: `linear-gradient(115deg,#ffffff0e,transparent 55%), ${bg}`,
        color: bg === '#ffcb62' ? '#37220a' : 'white',
        boxShadow: `${correct ? '0 0 0 3px #63dda1, ' : ''}inset 0 2px #ffffff36, 0 4px ${edge}`,
        opacity: reveal === 'dim' ? 0.52 : 1,
      }}
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/20 md:size-11">
        <Icon aria-hidden size={19} strokeWidth={3} fill={correct || wrong ? 'none' : 'currentColor'} />
      </span>
      <span className="sr-only">{correct ? 'Correct' : wrong ? 'Incorrect' : 'Option'} {String.fromCharCode(65 + index)}. </span>
      <span className="min-w-0 overflow-x-auto leading-snug [overflow-wrap:anywhere]">{children}</span>
    </button>
  );
}
