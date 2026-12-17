// Local Campaign encounters. The classic resolver and free-turn battle share combat rules.
export type Card = { stem: string; options: string[]; key: number; why: string };
export type Arena = { name: string; topic: string; hp: number; wave: number[]; cards: Card[] };

export const arenas: Arena[] = [
  {
    name: 'Dawn Reach', topic: 'Inheritance', hp: 12, wave: [0,3,1,4,0,3],
    cards: [
      { stem: 'A tall pea plant (Tt) is crossed with a short plant (tt). T is dominant. What fraction should be short?',
        options: ['¼','½','¾','All'], key: 1,
        why: 'The tt parent always passes on t. The Tt parent passes on t half the time, giving tt.' },
      { stem: 'Two unaffected parents have a child with a rare autosomal recessive trait. Assume full penetrance and no new mutation. Which cross fits?',
        options: ['AA × aa','Aa × AA','aa × aa','Aa × Aa'], key: 3,
        why: 'Each unaffected parent must supply one recessive allele, so both must be carriers.' },
      { stem: 'For an Aa × Aa cross, what is the probability that an offspring is heterozygous?',
        options: ['½','¼','¾','1'], key: 0,
        why: 'Aa can arise in both parental orders. Two of the four equally likely outcomes are Aa.' },
      { stem: 'Red and white flowers produce pink offspring by incomplete dominance. Two pink plants are crossed. What ratio of red to pink to white is expected?',
        options: ['3 ∶ 1 ∶ 0','1 ∶ 1 ∶ 1','1 ∶ 2 ∶ 1','0 ∶ 4 ∶ 0'], key: 2,
        why: 'Each pink parent is heterozygous. One quarter inherit two red alleles, half inherit one of each and one quarter inherit two white alleles.' },
      { stem: 'A parent has blood group AB and the other has group O. Under standard ABO inheritance, which groups are possible in their children?',
        options: ['A and B','AB and O','A only','A, B, AB and O'], key: 0,
        why: 'The AB parent supplies A or B. The O parent supplies only the recessive O allele.' },
      { stem: 'Two carriers of an autosomal recessive condition have an affected first child. What is the chance their second child is affected?',
        options: ['0%','50%','25%','100%'], key: 2,
        why: 'Each conception is independent. Each parent has a one-half chance of passing on the recessive allele, so multiply ½ by ½.' },
    ],
  },
  {
    name: 'Glass Rift', topic: 'Genetic change', hp: 14, wave: [2,0,4,2,3,1],
    cards: [
      { stem: 'In 50 diploid plants, 20 are AA, 20 are Aa and 10 are aa. What is the frequency of a?',
        options: ['20%','30%','40%','60%'], key: 2,
        why: 'There are 20 copies in heterozygotes and 20 in aa plants, out of 100 alleles.' },
      { stem: 'A storm kills most of a small population at random. An allele doubles in frequency among survivors. Which mechanism best explains this?',
        options: ['Genetic drift','Gene flow','Directional selection','Assortative mating'], key: 0,
        why: 'A random bottleneck can change allele frequencies through sampling alone, even without a fitness advantage.' },
      { stem: 'Wind carries pollen between two isolated plant populations. Fertilisation follows. What process transfers alleles between them?',
        options: ['Crossing over','A bottleneck','Genetic drift','Gene flow'], key: 3,
        why: 'Gene flow moves alleles between populations through successful reproduction.' },
      { stem: 'During drought, plants with a heritable deep-root trait leave twice as many offspring. Which observation best supports evolution by selection?',
        options: ['Roots grow longer in one plant','The deep-root allele becomes more frequent over generations','All plants lose leaves','Rainfall falls further'], key: 1,
        why: 'Differential reproductive success can increase the frequency of an inherited allele across generations.' },
      { stem: 'Which event can create a new allele at a gene locus?',
        options: ['Independent assortment','Random fertilisation','A base substitution in the gene','Migration of a carrier'], key: 2,
        why: 'A substitution changes the DNA sequence itself. Migration can introduce an existing allele to another population.' },
      { stem: 'An allele rises from 0.20 to 0.30 in frequency. What is the relative increase?',
        options: ['50%','10%','30%','150%'], key: 0,
        why: 'The change is 10 percentage points. Dividing 0.10 by the initial 0.20 gives a 50% increase.' },
    ],
  },
  {
    name: 'Polar Crown', topic: 'Homeostasis', hp: 15, wave: [1,4,0,3,4,2],
    cards: [
      { stem: 'Core temperature rises during exercise. Which response increases heat loss in dry air cooler than the skin?',
        options: ['Shivering','Skin vasoconstriction','Reduced sweating','Skin vasodilation'], key: 3,
        why: 'Wider skin arterioles increase blood flow near the surface, promoting heat transfer to cooler surroundings.' },
      { stem: 'Why can high humidity reduce cooling even when sweat production stays high?',
        options: ['Sweat gets hotter','Less sweat evaporates','Sweat stops absorbing light','Skin blood flow must stop'], key: 1,
        why: 'The smaller water vapour gradient slows evaporation, so less thermal energy leaves the skin.' },
      { stem: 'Blood glucose rises after a meal. Which response helps reverse that rise?',
        options: ['Insulin promotes glycogen synthesis','Glucagon stimulates glycogen breakdown','The liver releases more glucose','Muscle glucose uptake falls'], key: 0,
        why: 'Insulin favours glucose uptake in muscle and storage as glycogen in liver and muscle.' },
      { stem: 'Blood becomes more concentrated after water loss. What is the expected effect of more ADH?',
        options: ['Less water reabsorbed','More dilute urine','More permeable collecting ducts','More water lost in urine'], key: 2,
        why: 'ADH promotes insertion of water channels in collecting ducts. More water returns to the blood and urine becomes more concentrated.' },
      { stem: 'Urine flow falls from 1.6 to 0.4 mL per minute. What percentage of the initial flow remains?',
        options: ['75%','25%','40%','4%'], key: 1,
        why: 'Divide 0.4 by 1.6 to get 0.25. A 75% fall leaves 25% of the original flow.' },
      { stem: 'Which pattern best demonstrates negative feedback after a cold stimulus?',
        options: ['Shivering intensifies as temperature rises above normal','Body temperature continues falling','No response occurs','Shivering slows as temperature returns to normal'], key: 3,
        why: 'The response opposes the original change and diminishes as the deviation from the set point shrinks.' },
    ],
  },
];

export const costs = { Pulse: 1, Mirror: 2, Nova: 3, Hold: 0 };
export type Move = keyof typeof costs;
export type State = { hull: number; core: number; energy: number; turn: number };
export const start = (arena: Arena): State => ({ hull: 6, core: arena.hp, energy: 0, turn: 0 });

export function outcome(arena: Arena, state: State) {
  if (!state.core) return 'Guardian defeated';
  if (!state.hull) return 'Ship down';
  if (state.turn >= arena.wave.length) return 'Eclipse ended';
  return null;
}

export function resolve(arena: Arena, state: State, picked: number, move: Move) {
  const card = arena.cards[state.turn];
  if (outcome(arena,state) || !card?.options[picked]) return null;
  const correct = card.key === picked;
  const available = Math.min(5, state.energy + (correct ? 2 : 0));
  const shot = fireMove(arena,{...state,energy:available},move);
  return shot && {...shot,correct,picked};
}

export function fireMove(arena:Arena,state:State,move:Move) {
  if (outcome(arena,state)) return null;
  const available = state.energy;
  const wave = arena.wave[state.turn];
  if (costs[move] > available || (move === 'Mirror' && !wave)) return null;
  const damage = Math.min(state.core, { Pulse: 2, Mirror: wave, Nova: 6, Hold: 0 }[move]);
  const core = state.core - damage;
  const hit = core && move !== 'Mirror' ? Math.min(state.hull,wave) : 0;
  const next = {
    core, hull: state.hull - hit,
    energy: available - costs[move], turn: state.turn + 1,
  };
  return { next, available, move, hit, damage };
}

export type Shot = NonNullable<ReturnType<typeof fireMove>>;
export type Turn = NonNullable<ReturnType<typeof resolve>>;

// Keep the previous review immutable. Move missed and unplayed cards ahead of solved ones.
export function retry(arena: Arena, log: Pick<Turn, 'correct'>[]): Arena {
  const missed = arena.cards.filter((_,i) => log[i]?.correct === false);
  const solved = arena.cards.filter((_,i) => log[i]?.correct);
  return { ...arena, cards: [...missed, ...arena.cards.slice(log.length), ...solved] };
}
