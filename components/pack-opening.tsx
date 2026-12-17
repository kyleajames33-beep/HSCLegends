'use client';

import { useEffect, useState } from 'react';
import { celebrate } from '@/lib/confetti';
import { RARITY, type PullCard } from '@/lib/cards';
import CardDialog from './card-dialog';
import styles from './pack-opening.module.css';
import CardArt from './card-art';

// Full-screen reveal overlay for a freshly opened pack. Suspense → the card
// flips up with a rarity-coloured glow (extra flourish + confetti for epic+).
// Tap anywhere to dismiss.
export default function PackOpening({ card, onClose }: { card: PullCard; onClose: () => void }) {
  const [revealed, setRevealed] = useState(false);
  const r = RARITY[card.rarity];
  const big = card.rarity === 'epic' || card.rarity === 'legendary' || card.rarity === 'mythic';


  useEffect(() => {
    const t = setTimeout(() => {
      setRevealed(true);
      if (big) celebrate(card.rarity !== 'epic'); // bigger burst for legendary/mythic
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 550);
    return () => clearTimeout(t);
  }, [big, card.rarity]);

  return (
    <CardDialog label="Pack opening" onDismiss={onClose} dismissInside={revealed}>
      <div aria-live="polite" className={styles.pack + ' ' + r.text} data-open={revealed}>
        <div aria-hidden={!revealed} className={`${styles.front} flex flex-col items-center rounded-3xl border-4 bg-panel px-5 py-7 text-center shadow-2xl ${r.border} ${r.glow}`}>
          <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-widest ${r.chip}`}>
            {r.label}
          </span>

          <div className="mt-5 flex h-28 w-28 items-center justify-center">
            <CardArt card={card} size={112} />
          </div>

          <h2 className="mt-4 font-display text-xl font-extrabold text-ink">{card.name}</h2>
          <p className="mt-1 text-xs italic text-inksoft">{card.flavor}</p>

          <div className="mt-4">
            {card.is_dupe ? (
              <span className="rounded-full bg-gold/25 px-3 py-1 text-sm font-bold text-amber-950">
                Dupe · +{card.refund} ✨
              </span>
            ) : (
              <span className="rounded-full bg-leaf/20 px-3 py-1 text-sm font-extrabold text-emerald-900">
                NEW!
              </span>
            )}
          </div>
        </div>
      </div>

      <button type="button" onClick={revealed ? undefined : onClose} className="mt-5 min-h-11 w-full rounded-xl bg-white font-bold text-ink">
        {revealed ? 'Continue' : 'Close'}
      </button>
    </CardDialog>
  );
}
