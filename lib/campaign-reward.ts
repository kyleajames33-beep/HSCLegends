import type { SupabaseClient } from '@supabase/supabase-js';
import type { PullCard } from './cards';
import type { Subject } from './questions';

// Candidate for the isolated campaign-effects.sql contract. Keep the legacy
// page separate until a trusted dealer can issue attempts to real sessions.
type Attempt = Readonly<{ id: string; subject: Subject; stage: number }>;
type Receipt = {
  attempt_id: string;
  subject: Subject;
  stage: number;
  max_hp: number;
  reward: number;
  replayed: boolean;
  clear_ms: number;
  loot: PullCard;
};

// Retry only with the same server-issued attempt. The receipt already includes
// loot and leaderboard effects, even on replay. Never start legacy award calls.
export async function redeemCampaignReward(
  sb: SupabaseClient, { id, subject, stage }: Attempt,
): Promise<Receipt> {
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id) ||
      !Number.isSafeInteger(stage) || stage < 1) {
    throw new Error('Invalid campaign attempt');
  }
  const { data, error } = await sb.rpc('campaign_reward_v2', {
    p_attempt: id, p_subject: subject, p_expected_stage: stage,
  });
  if (error) throw new Error(error.message);
  const row = Array.isArray(data) && data.length === 1 ? data[0] : null;
  const card = row?.loot;
  if (!row || row.attempt_id !== id.toLowerCase() || row.subject !== subject ||
      row.stage !== stage + 1 || typeof row.replayed !== 'boolean' ||
      ![row.max_hp, row.reward, row.clear_ms].every(n => Number.isSafeInteger(n) && n > 0) ||
      typeof card?.card_id !== 'string' || !card.card_id.trim() ||
      typeof card.name !== 'string' || !card.name.trim() ||
      !['common','rare','epic','legendary','mythic'].includes(card.rarity) ||
      !['boss','emoji','dicebear','image'].includes(card.art_kind) ||
      typeof card.art_ref !== 'string' || !card.art_ref.trim() || typeof card.flavor !== 'string' ||
      typeof card.is_dupe !== 'boolean' || !Number.isSafeInteger(card.refund) ||
      card.refund < 0 || (!card.is_dupe && card.refund !== 0)) {
    throw new Error('Unconfirmed campaign receipt');
  }
  return row;
}
