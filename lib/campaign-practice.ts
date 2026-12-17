import type { Question } from './questions';
import type { CampaignBoss } from './campaign';

export type BattleQuestion = Pick<Question, 'stem' | 'options' | 'correct_index' | 'explanation'> & Partial<Pick<Question, 'id' | 'subject' | 'topic'>> & { lesson_id?: string | null };
export const practiceBoss: CampaignBoss = {
  subject: 'biology', stage: 1, hp: 100, max_hp: 100, defeated_count: 0,
};

// A self-contained guest encounter. No database identifiers or rewards.
export const practiceDeck: BattleQuestion[] = [
  {
    stem: 'The vault holds pea plants. Which term means a version of a gene?',
    options: ['Chromosome', 'Allele', 'Gamete', 'Phenotype'], correct_index: 1,
    explanation: 'Alleles are alternative forms of a gene at the same locus.',
  },
  {
    stem: 'A plant carries one P allele and one p allele. How is its genotype described?',
    options: ['Homozygous', 'Haploid', 'Heterozygous', 'Recessive'], correct_index: 2,
    explanation: 'Pp is heterozygous because the two alleles differ.',
  },
  {
    stem: 'Which process separates the two alleles as the plant produces haploid spores?',
    options: ['Meiosis', 'Fertilisation', 'Transcription', 'Translation'], correct_index: 0,
    explanation: 'Homologous chromosomes separate during meiosis I. The resulting spores carry one allele each.',
  },
  {
    stem: 'A Pp plant makes pollen. What fraction of its male gametes should carry p?',
    options: ['All', 'One quarter', 'None', 'One half'], correct_index: 3,
    explanation: 'With normal segregation, P and p are equally likely in a gamete.',
  },
  {
    stem: 'P gives purple flowers and is completely dominant over p. Which genotype produces white flowers?',
    options: ['PP', 'pp', 'Pp', 'Both PP and Pp'], correct_index: 1,
    explanation: 'A single P is enough for purple flowers. White flowers require two recessive alleles.',
  },
  {
    stem: 'Two Pp plants are crossed. What is the chance of a white-flowered offspring?',
    options: ['1 in 2', '3 in 4', '1 in 4', '1 in 8'], correct_index: 2,
    explanation: 'Each parent passes on p with probability ½. The chance of pp is ½ × ½ = ¼.',
  },
  {
    stem: 'A purple plant is crossed with a white pp plant. One offspring is white. What must the purple parent be?',
    options: ['Pp', 'PP', 'pp', 'Impossible to tell'], correct_index: 0,
    explanation: 'The purple parent must carry P to be purple and p to produce a white offspring.',
  },
  {
    stem: 'In a Pp × pp cross, the first three offspring are purple. What is the chance the next is white?',
    options: ['0%', '25%', '75%', '50%'], correct_index: 3,
    explanation: 'Each fertilisation is independent. The Pp parent still has a ½ chance of passing on p.',
  },
];

export function strikeDamage(combo: number) {
  return combo >= 5 ? 28 : combo >= 3 ? 21 : 14;
}

export function specialMove(charging: boolean, combo: number) {
  const interrupt = charging && combo >= 2;
  return { interrupt, damage: interrupt ? 60 : 45 };
}
