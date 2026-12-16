import type { Subject } from '@/lib/questions';
import CampaignSprite from './campaign-sprite';

export default function BossArt({
  subject, frac, defeated, className, pose,
}: {
  subject: Subject; frac: number; defeated?: boolean; className?: string;
  // Optional transient pose override (combat): force 'attack'/'hurt' for a beat
  // so the boss visibly reacts, regardless of its HP-based resting frame.
  pose?: 'idle' | 'attack' | 'hurt' | 'defeat';
}) {
  const state = pose ?? (defeated ? 'defeat' : frac <= 0.3 ? 'hurt' : frac <= 0.6 ? 'attack' : 'idle');
  return <CampaignSprite name={`boss-${subject}`} pose={state} label={`${subject} boss`}
    className={`${className ?? ''} ${state === 'idle' ? 'motion-safe:animate-[bob_2.4s_ease-in-out_2]' : ''}`}/>;
}
