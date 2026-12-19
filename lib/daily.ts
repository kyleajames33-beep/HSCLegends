import type { SupabaseClient } from '@supabase/supabase-js';
import type { Subject } from './questions';

export async function getDailyDone(sb: SupabaseClient): Promise<string[]> {
  const { data, error } = await sb.rpc('get_daily_done');
  if (error) throw new Error(error.message);
  return (data ?? []) as string[];
}

export type BoardRow = {
  rank: number; name: string; score: number; is_me: boolean;
  avatar_style: string | null; avatar_seed: string | null;
};

export async function getSubjectLeaderboard(
  sb: SupabaseClient, subject: Subject, year: 11 | 12, period: 'day' | 'week'
): Promise<BoardRow[]> {
  const { data, error } = await sb.rpc('get_subject_leaderboard', {
    p_subject: subject, p_year: year, p_period: period, p_limit: 50,
  });
  if (error) throw new Error(error.message);
  return (data ?? []) as BoardRow[];
}
