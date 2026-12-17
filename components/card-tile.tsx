'use client';

import CardArt from './card-art';
import { RARITY, type ArtKind, type Rarity } from '@/lib/cards';

type Props = {
  card_id: string;
  name: string;
  rarity: Rarity;
  art_kind: ArtKind;
  art_ref: string;
  count?: number;        // 0 / undefined = unowned (locked card)
  onClick?: () => void;
};

// A single Legend Card: rarity-coloured frame + glow, art (catalogue icon, boss or specimen), name, and either an owned-count chip or a locked card.
export default function CardTile({
  card_id, name, rarity, art_kind, art_ref, count = 0, onClick,
}: Props) {
  const size = 64;
  const r = RARITY[rarity];
  const owned = count > 0;
  const Tile = onClick ? 'button' : 'div';
  return (
    <Tile
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`relative flex min-w-0 flex-col items-center rounded-2xl border-2 bg-panel px-2 py-3 text-center motion-safe:transition
        ${r.border} ${owned ? `shadow-md ${r.glow}` : 'opacity-90'}
        ${onClick ? 'motion-safe:active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2' : ''}`}
    >
      {/* Rarity badge */}
      <span className={`absolute left-1.5 top-1.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${r.chip}`}>
        {r.label}
      </span>
      <div className="relative mt-4 flex max-w-full items-center justify-center"
        style={{ width: size, height: size }}>
        <CardArt card={{ card_id, art_kind, art_ref }} size={size} locked={!owned} />
        {count > 1 && (
          <span className="absolute -right-1 -bottom-1 rounded-full bg-ink px-1.5 py-0.5 text-[10px] font-bold text-white ring-1 ring-white">
            ×{count}
          </span>
        )}
      </div>

      {/* Name */}
      <p className={`mt-2 max-w-full wrap-anywhere line-clamp-2 text-xs font-display font-bold leading-tight ${owned ? 'text-ink' : 'text-inksoft'}`}>
        {owned ? name : 'Locked'}
      </p>
    </Tile>
  );
}
