'use client';

import { useEffect, useRef } from 'react';
import { Split, Zap } from 'lucide-react';
import type { Move, Deal } from '@/lib/gamble-relay';

export const primary = 'w-full rounded-2xl bg-gold text-ink px-4 py-3.5 font-display text-lg font-extrabold shadow-[0_4px_0_#a87f3f] enabled:active:translate-y-0.5 disabled:opacity-50';

// Each new timed phase must start at the top, even after a long maths stem.
export function Stage({ title, children }: { title: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [title]);
  return <section ref={ref} tabIndex={-1} aria-label={title} className="flex flex-col gap-3 outline-none">
    {children}
  </section>;
}

export function Decisions({ onPick, disabled, pot }: { onPick: (move: Move) => void; disabled?: boolean; pot?: number }) {
  return <div className="grid grid-cols-2 gap-3">
    {(['share', 'steal'] as const).map(move => {
      const split = move === 'share';
      const Icon = split ? Split : Zap;
      return <button key={move} disabled={disabled} onClick={() => onPick(move)}
        className={`rounded-2xl px-2 py-3 font-bold enabled:active:translate-y-1 disabled:opacity-50 ${split ? 'bg-teal-200 text-teal-950 shadow-[0_4px_0_#149184]' : 'bg-orange-300 text-orange-950 shadow-[0_4px_0_#bc5833]'}`}>
        <span className="flex gap-1 justify-center items-center font-display text-xl font-black"><Icon size={20} aria-hidden />{split ? 'Share' : 'Steal'}</span>
        <span className="text-sm">{pot ? `Up to ${split ? pot/2 : pot} pts` : split ? 'Split the pot' : 'Take the pot'}</span>
      </button>;
    })}
  </div>;
}

export function RevealCard({ deal, name }: { deal: Deal; name: string }) {
  const { mine, theirs, earned, other } = deal;
  return <div role="status" className="text-center">
    <h2 className="text-2xl font-display font-extrabold">{mine === theirs
      ? mine === 'share' ? 'Pot shared' : 'Both stole · pot lost'
      : mine === 'share' ? 'They took the pot' : 'You took the pot'}</h2>
    <div className="mt-2 grid grid-cols-2 gap-2 rounded-xl bg-white/10 py-3 text-sm">
      {['You',name].map((label,i)=><div key={i} className="min-w-0 px-1">
        <p className="truncate font-bold">{label}</p>
        <p className="capitalize text-white/80">{i ? theirs : mine}</p>
        <p className={`font-display font-black text-3xl ${i?'text-orange-200':'text-teal-200'}`}>+{i ? other : earned}</p>
      </div>)}
    </div>
  </div>;
}

export function History({ deals }: { deals: Deal[] }) {
  if (!deals.length) return <p className="text-sm text-white/80">No moves seen from this rival yet.</p>;
  return <div className="text-sm text-white/90 space-y-1">
    {(['mine', 'theirs'] as const).map(side => (
      <p key={side}>
        {side === 'mine' ? 'You' : 'Rival'} · {deals.slice(-4).map((deal,i) =>
          <span key={deal.round} className={deal[side] === 'share' ? 'text-teal-200' : 'text-orange-200'}>
            {i ? ' · ' : ''}{deal[side]}
          </span>)}
      </p>
    ))}
  </div>;
}
