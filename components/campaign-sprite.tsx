// Keep all four poses in one request so the first hit never waits for a download.
const frames = {
  idle: '0% 0%', attack: '100% 0%', hurt: '0% 100%',
  special: '100% 100%', defeat: '100% 100%',
};

export default function CampaignSprite({ name, pose, label, className }: {
  name: string;
  pose: keyof typeof frames;
  label?: string;
  className?: string;
}) {
  return <span
    role={label ? 'img' : undefined}
    aria-label={label}
    aria-hidden={!label}
    data-pose={pose}
    className={`block aspect-square ${className ?? ''}`}
    style={{
      background: `url(/art/campaign/${name}.webp) ${frames[pose]} / 200% 200% no-repeat`,
      filter: 'drop-shadow(0 5px 5px #01051d88)',
    }}
  />;
}
