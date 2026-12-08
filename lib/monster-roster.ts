import type { SupabaseClient } from '@supabase/supabase-js';
import { SPECIMEN_SETS, specimenImageSrc } from './specimens.mjs';

export type ResearchQuestion = {
  id: string;
  stem: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  image?: string;
  alt?: string;
};

export type MonsterRoster = { captured: boolean; mastered: string[]; evolved: boolean };

export const EMPTY_ROSTER: MonsterRoster = { captured: false, mastered: [], evolved: false };

function specimen(id: string): ResearchQuestion {
  const question = SPECIMEN_SETS.flatMap((set) => set.questions).find((item) => item.id === id);
  if (!question) throw new Error(`Missing specimen question: ${id}`);
  return { ...question, image: specimenImageSrc(question.image) };
}

export const CAPTURE_QUESTION = specimen('spec-rhizopus');

export const TRAINING_QUESTIONS = [
  specimen('spec-fresh-bread'),
  specimen('spec-strawberry-runner'),
  specimen('spec-warming-field'),
];

export const CLASS_QUESTIONS = [
  specimen('spec-strawberry-flower'),
  specimen('spec-varied-seedlings'),
] as const;

export const CLASS_QUESTION_SETS = {
  reproduction: { title: 'Biology · Reproduction', questions: CLASS_QUESTIONS },
  equilibrium: {
    title: 'Chemistry · Equilibrium',
    questions: [specimen('spec-soda-sealed'), specimen('spec-evaporating-beaker')] as const,
  },
};

export async function getMonsterRoster(client: SupabaseClient): Promise<MonsterRoster> {
  const { data, error } = await client.rpc('monster_arena_roster');
  if (error || !data) throw new Error(error?.message ?? 'Missing roster');
  return data as MonsterRoster;
}

export async function submitMonsterAnswer(client: SupabaseClient, questionId: string, index: number) {
  const { data, error } = await client.rpc('monster_arena_submit_answer', {
    p_question_id: questionId, p_answer_index: index,
  });
  if (error || !data) throw new Error(error?.message ?? 'Missing answer confirmation');
  return data as MonsterRoster & { correct: boolean };
}
