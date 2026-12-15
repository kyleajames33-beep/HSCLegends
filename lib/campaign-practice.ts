import type { Question } from './questions';
import type { CampaignBoss } from './campaign';

export type BattleQuestion = Pick<Question, 'stem' | 'options' | 'correct_index' | 'explanation'> & Partial<Pick<Question, 'id' | 'subject' | 'topic'>>;
export const practiceBoss: CampaignBoss = {
  subject: 'biology', stage: 1, hp: 100, max_hp: 100, defeated_count: 0,
};

// A self-contained guest encounter. No database identifiers or rewards.
export const practiceDeck: BattleQuestion[] = [
  {
    stem: 'Which molecule directly supplies energy for muscle contraction?',
    options: ['DNA', 'ATP', 'Oxygen', 'Glycogen'], correct_index: 1,
    explanation: 'ATP hydrolysis powers the cycling of myosin heads.',
  },
  {
    stem: 'Where does glycolysis occur in a human cell?',
    options: ['Nucleus', 'Mitochondrial matrix', 'Cytosol', 'Cell membrane'], correct_index: 2,
    explanation: 'Glycolysis splits glucose into two pyruvate molecules in the cytosol.',
  },
  {
    stem: 'What do the folds of the inner mitochondrial membrane increase?',
    options: ['Surface area', 'Cell volume', 'Blood flow', 'DNA length'], correct_index: 0,
    explanation: 'The folds provide more membrane space for the electron transport chain and ATP synthase.',
  },
  {
    stem: 'What is the final electron acceptor in aerobic respiration?',
    options: ['Glucose', 'Carbon dioxide', 'Water', 'Oxygen'], correct_index: 3,
    explanation: 'Oxygen accepts electrons and combines with hydrogen ions to form water.',
  },
  {
    stem: 'Which process moves oxygen into a respiring cell down its concentration gradient?',
    options: ['Osmosis', 'Simple diffusion', 'Active transport', 'Endocytosis'], correct_index: 1,
    explanation: 'Small, nonpolar oxygen molecules diffuse through the lipid bilayer.',
  },
  {
    stem: 'Which structure assembles amino acids into polypeptides?',
    options: ['Lysosome', 'Vacuole', 'Ribosome', 'Centriole'], correct_index: 2,
    explanation: 'Ribosomes translate the sequence of codons in mRNA.',
  },
  {
    stem: 'Which human cell normally contains the most mitochondria?',
    options: ['Cardiac muscle cell', 'Mature red blood cell', 'Mature lens fibre cell', 'Dead skin cell'], correct_index: 0,
    explanation: 'Heart muscle contracts repeatedly and needs a continuous supply of ATP.',
  },
  {
    stem: 'What does an enzyme lower to speed up a reaction?',
    options: ['Product mass', 'Temperature', 'Reactant mass', 'Activation energy'], correct_index: 3,
    explanation: 'An enzyme provides an alternative pathway with a lower activation energy.',
  },
];

export function strikeDamage(combo: number) {
  return combo >= 5 ? 28 : combo >= 3 ? 21 : 14;
}

export function specialMove(charging: boolean, combo: number) {
  const interrupt = charging && combo >= 2;
  return { interrupt, damage: interrupt ? 60 : 45 };
}
