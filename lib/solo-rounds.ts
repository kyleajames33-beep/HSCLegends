import type { SupabaseClient } from '@supabase/supabase-js';
import type { Subject } from './questions';
import type { QuickResult } from './progress';

export type SoloMode = 'quick' | 'daily' | 'match' | 'type' | 'tycoon';
// Multiple choice sends the chosen option for the server to mark. Typed answers
// and matched pairs are judged on the device, so they send the outcome.
export type SoloAnswer = { q: string; c: number; x?: true } | { q: string; ok: boolean };
export type SoloRound = {
  round: string; mode: SoloMode; subject: Subject; year: 11 | 12; answers: SoloAnswer[]; mistakes?: number;
};
export type SoloResult = QuickResult & { counted: boolean; correct: number; sparks_awarded: number };

export const newRound = () => crypto.randomUUID();

// Sending the same round again returns its first result, so retries are safe.
export async function recordSoloRound(sb: SupabaseClient, r: SoloRound): Promise<SoloResult> {
  const { data, error } = await sb.rpc('record_solo_round', {
    p_round: r.round, p_mode: r.mode, p_subject: r.subject, p_year: r.year,
    p_answers: r.answers, p_mistakes: r.mistakes ?? 0,
  });
  if (error) throw new Error(error.message);
  if (!data?.[0]) throw new Error('The round was not confirmed.');
  return data[0] as SoloResult;
}
