// Practice only. These IDs point at existing illustrations, never reward IDs.
export const exhibits = {
  'soda-sealed': 'Sealed soda, stable for a week',
  'soda-open': 'Freshly opened soda losing fizz',
  'campfire-ash': 'Cold ash after a fire',
  'iodine-flask': 'Sealed H₂ + I₂ mixture, colour steady at 450 °C',
  'evaporating-beaker': 'Water level falling in an open beaker',
  'salt-jar': 'Sealed saturated solution, crystal mass steady',
  'hot-coffee': 'Coffee cooling on a desk',
  'burned-magnesium': 'Oxide after all Mg has burned',
  'tr4-plantation': 'Bananas cloned from one parent',
  'strawberry-runner': 'Plantlet growing on a runner',
  'strawberry-flower': 'Flower after cross-pollination',
  'varied-seedlings': 'Seedlings from two parents',
  'island-plant': 'Isolated plant unable to self-fertilise',
  'warming-field': 'Seedlings facing a hotter, drier climate',
};
export type Exhibit = keyof typeof exhibits;
type Subject = 'Biology' | 'Chemistry';
export type Track = Subject | 'Mixed';
type Case = {
  id: string; subject: Subject; prompt: string; pair: [Exhibit, Exhibit]; others: [Exhibit, Exhibit];
  hint: string; reason: string; traps: [string, string]; why: string;
};

export const cases: Case[] = [
  {
    id: 'exchange', subject: 'Chemistry',
    prompt: 'Which two systems show dynamic equilibrium between different phases?',
    pair: ['soda-sealed','salt-jar'], others: ['campfire-ash','evaporating-beaker'],
    hint: 'Look for a stable amount and particles still moving both ways across a boundary.',
    reason: 'Opposing transfers continue at equal rates.',
    traps: ['Equal amounts must be present in both phases.', 'All particle motion has stopped.'],
    why: 'CO₂ enters and leaves the soda at equal rates. Salt dissolves and crystallises at equal rates. In the open beaker, the falling level shows net loss.',
  },
  {
    id: 'loss', subject: 'Chemistry',
    prompt: 'Which two liquids are losing particles to the room faster than those particles return?',
    pair: ['soda-open','evaporating-beaker'], others: ['soda-sealed','salt-jar'],
    hint: 'A gas can leave a liquid even when the liquid is well below its boiling point.',
    reason: 'Net transfer out of the liquid is still occurring.',
    traps: ['The forward and reverse rates are equal.', 'The particles leaving must all be water molecules.'],
    why: 'Freshly opened soda loses dissolved CO₂. The beaker loses water. Each observation shows a net outward transfer during the period described.',
  },
  {
    id: 'finish', subject: 'Chemistry',
    prompt: 'Which two samples are residues of completed combustion?',
    pair: ['campfire-ash','burned-magnesium'], others: ['iodine-flask','salt-jar'],
    hint: 'Distinguish a finished reaction from two ongoing processes in balance.',
    reason: 'The original burning has ended in both cases.',
    traps: ['The residue continually reforms its original fuel.', 'Neither sample contains atoms in motion.'],
    why: 'The fire has gone out and the magnesium has been consumed. The sealed gas and saturated solution can look unchanged while reactions or transfers continue.',
  },
  {
    id: 'change', subject: 'Chemistry',
    prompt: 'Find two systems whose measured properties are changing over time.',
    pair: ['hot-coffee','evaporating-beaker'], others: ['iodine-flask','soda-sealed'],
    hint: 'Compare repeated readings of temperature, volume or colour.',
    reason: 'At least one macroscopic property is drifting in each.',
    traps: ['Both liquids must have stopped exchanging energy.', 'Any molecular movement rules out equilibrium.'],
    why: 'Coffee temperature and water level are falling. A steady colour or pressure can coexist with molecular motion and balanced opposing processes.',
  },
  {
    id: 'clones', subject: 'Biology',
    prompt: 'Which two show offspring produced by vegetative reproduction?',
    pair: ['strawberry-runner','tr4-plantation'], others: ['varied-seedlings','strawberry-flower'],
    hint: 'Look for growth from the parent plant without fusion of gametes.',
    reason: 'Mitosis preserves the parental allele combination, barring mutation.',
    traps: ['Fertilisation copies the parental genome exactly.', 'A new plant always needs a seed.'],
    why: 'Clonal banana plants and runner plantlets grow from parental tissue. Sexual reproduction can bring together alleles from two different gametes.',
  },
  {
    id: 'variation', subject: 'Biology',
    prompt: 'Which two form a sequence from pollen transfer to genetically varied offspring?',
    pair: ['strawberry-flower','varied-seedlings'], others: ['strawberry-runner','tr4-plantation'],
    hint: 'Pollination can be followed by fertilisation and then seed formation.',
    reason: 'Meiosis and fertilisation can generate new allele combinations.',
    traps: ['Pollen transfer itself is fertilisation.', 'Mitosis in a runner reshuffles parental alleles.'],
    why: 'Pollination transfers pollen. If fertilisation follows, gametes unite. Different combinations of alleles help explain the differences among seedlings.',
  },
  {
    id: 'isolation', subject: 'Biology',
    prompt: 'Pair the plant lacking a compatible mate with a structure that could allow reproduction without one.',
    pair: ['island-plant','strawberry-runner'], others: ['strawberry-flower','varied-seedlings'],
    hint: 'One exhibit shows the limitation. The other shows a possible asexual strategy.',
    reason: 'A runner can form a new plant without fertilisation.',
    traps: ['Isolation lets any plant self-fertilise.', 'All isolated plants automatically grow runners.'],
    why: 'The island plant cannot self-fertilise. If its species can form runners, it could produce new plantlets directly. The strawberry illustrates that possibility.',
  },
  {
    id: 'selection', subject: 'Biology',
    prompt: 'Pair evidence of variation among offspring of two parents with an environmental selection pressure.',
    pair: ['varied-seedlings','warming-field'], others: ['strawberry-runner','strawberry-flower'],
    hint: 'Find differences among siblings and a change in the conditions they face.',
    reason: 'Heritable differences can affect survival and reproduction in drought.',
    traps: ['Drought makes every plant acquire the alleles it needs.', 'Visible differences always prove drought tolerance.'],
    why: 'The seedlings vary and the field is becoming drier. If some variation is heritable and improves reproductive success in drought, those alleles can become more common over generations.',
  },
];

function shuffled<T>(values: T[], random: () => number) {
  const items = [...values];
  for (let i = items.length-1; i > 0; i--) {
    const j = Math.floor(random()*(i+1));
    [items[i],items[j]] = [items[j],items[i]];
  }
  return items;
}

type Board = { puzzle: Case; images: Exhibit[]; explanations: string[] };
type Entry = { puzzle: Case; selected: Exhibit[]; reason: string; pairOK: boolean; reasonOK: boolean; hint: boolean };
export type Trail = {
  boards: Board[]; entries: Entry[]; selected: Exhibit[]; hint: boolean;
  phase: 'pair' | 'explain' | 'feedback' | 'results';
};

export function startTrail(track: Track, retry?: Trail, random = Math.random): Trail {
  const group = (subject: Subject) => shuffled(cases.filter(c => c.subject === subject),random);
  const chosen = retry ? retry.entries.filter(e => !e.pairOK || !e.reasonOK).map(e => e.puzzle)
    : track === 'Mixed' ? [...group('Biology').slice(0,2), ...group('Chemistry').slice(0,2)] : group(track);
  const boards = shuffled(chosen,random).map(puzzle => ({
    puzzle, images: shuffled([...puzzle.pair,...puzzle.others],random),
    explanations: shuffled([puzzle.reason,...puzzle.traps],random),
  }));
  return { boards, entries: [], selected: [], hint: false, phase: boards.length ? 'pair' : 'results' };
}

type Move = { type:'pin'; image:Exhibit } | { type:'reason'; index:number } |
  { type:'hint' | 'compare' | 'back' | 'next' };

export function investigate(s: Trail, move: Move): Trail {
  const board = s.boards[s.entries.length];
  if (s.phase === 'feedback' && move.type === 'next') {
    return { ...s, phase: board ? 'pair' : 'results', selected: [], hint: false };
  }
  if (!board) return s;
  if (s.phase === 'pair') {
    if (move.type === 'pin' && board.images.includes(move.image)) {
      if (s.selected.includes(move.image)) return { ...s, selected:s.selected.filter(v=>v!==move.image) };
      if (s.selected.length < 2) return { ...s, selected:[...s.selected,move.image] };
    }
    if (move.type === 'hint') return { ...s, hint:true };
    if (move.type === 'compare' && s.selected.length === 2) return { ...s, phase:'explain' };
  }
  if (s.phase === 'explain') {
    if (move.type === 'back') return { ...s, phase:'pair' };
    if (move.type === 'reason' && Number.isInteger(move.index) && board.explanations[move.index]) {
      const {puzzle} = board;
      const reason = board.explanations[move.index];
      const entry = {
        puzzle, reason, selected:s.selected, hint:s.hint,
        pairOK:puzzle.pair.every(image=>s.selected.includes(image)), reasonOK:reason===puzzle.reason,
      };
      return { ...s, entries:[...s.entries,entry], phase:'feedback' };
    }
  }
  return s;
}
