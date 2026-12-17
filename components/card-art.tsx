import Avatar from '@/components/avatar';
import { cardImageSrc, type PullCard } from '@/lib/cards';

// Row-major catalogue IDs. Keep a fallback for future cards and preserve the
// original boss sprites and specimen plates (which can contain learning cues).
const science = [
  'bio-cell', 'bio-dna', 'bio-leaf', 'bio-microscope',
  'chem-flask', 'chem-atom', 'chem-fire', 'chem-scientist',
  'phys-tele', 'phys-magnet', 'phys-bolt', 'phys-rocket',
  'mstd-ruler', 'mstd-chart', 'mstd-money',
];
const legends = [
  'madv-sigma', 'madv-curve', 'madv-pi', 'mex1-inf',
  'mex1-vector', 'mex1-proof', 'leg-curie', 'leg-newton',
  'leg-einstein', 'leg-darwin', 'leg-ada', 'leg-tesla',
  'leg-hawking', 'leg-goodall', 'leg-legend',
];

type Card = Pick<PullCard, 'card_id' | 'art_kind' | 'art_ref'>;

// The card name is always rendered alongside the art.
export default function CardArt({ card, size, locked = false }: { card: Card; size: number; locked?: boolean }) {
  const src = !locked && cardImageSrc(card);
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" width={size} height={size} className="object-contain drop-shadow" style={{ maxHeight: size }} />;
  }

  const sheet = !locked && science.includes(card.card_id) ? 'science' : 'legends';
  const index = locked ? 15 : (sheet === 'science' ? science : legends).indexOf(card.card_id);
  if (index < 0) {
    return card.art_kind === 'dicebear'
      ? <Avatar seed={card.art_ref} style="funEmoji" size={size} className="rounded-xl" />
      : <span aria-hidden style={{ fontSize: size * .7 }}>{card.art_ref}</span>;
  }
  // Inset each 200px tile to keep adjacent paintings out at fractional zoom.
  const position = (n: number) => ((n * 200 + 4) / (800 - 192)) * 100 + '%';
  return (
    <span aria-hidden className="block max-w-full shrink-0 rounded-xl shadow-sm" style={{
      width: size, height: size,
      backgroundImage: 'url(/art/academy/' + sheet + '.webp)',
      backgroundSize: (800 / 192 * 100) + '% ' + (800 / 192 * 100) + '%',
      backgroundPosition: position(index % 4) + ' ' + position(Math.floor(index / 4)),
    }} />
  );
}
