import CampaignSprite from './campaign-sprite';

export const FIGHTERS = ['male-adventurer', 'female-adventurer', 'robot', 'zombie'] as const;
export type FighterId = (typeof FIGHTERS)[number];
export const FIGHTER_LABEL: Record<FighterId, string> = {
  'male-adventurer': 'Adventurer',
  'female-adventurer': 'Explorer',
  robot: 'Robot',
  zombie: 'Zombie',
};

export default function PlayerFighter({
  char = 'male-adventurer', pose = 'idle', className,
}: {
  char?: FighterId;
  pose?: 'idle' | 'attack' | 'hurt' | 'special';
  className?: string;
}) {
  return <CampaignSprite name={char} pose={pose} className={className}/>;
}
