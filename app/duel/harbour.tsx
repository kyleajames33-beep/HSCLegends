import styles from './harbour.module.css';

function Yacht({ distance, hull, opponent = false, missed, underway }: {
  distance: number; hull: string; opponent?: boolean; missed?: boolean; underway: boolean;
}) {
  const x = 51 + 498 * Math.max(0, Math.min(1, distance));
  return (
    <g className={styles.track} style={{ transform: `translate(${x}px,${opponent ? 134 : 204}px)` }}>
      <g transform={opponent ? 'scale(.89)' : undefined}>
        <ellipse cy="3" rx="42" ry="4" fill="#041432" opacity=".6"/>
        <path d="M-30 0L-115 6L-51 5L-83 10L29 1Z" fill="#dafbff" opacity=".74"/>
        {underway && !missed && <g key={distance} className={styles.spray} fill="#fff">
          {Array.from({ length: 18 }, (_,i) =>
            <circle key={i} cx={-30-i*17%55} cy={2-i*i%13} r={i%3+1}/>)}
        </g>}
        <g key={distance} className={missed ? styles.stall : styles.bob}>
          <image key={hull} href={`/art/tides/${hull}.webp`} x="-37" y="-74" width="74" height="76"
            preserveAspectRatio="xMidYMax meet" className={hull === 'fly' ? styles.fill : styles.hull}/>
        </g>
        <path d="M-40 1q10 3 28 0t28-1l19-4-5 5-31 3-33-1Z" fill="#fff"/>
      </g>
    </g>
  );
}

// Both lanes use the same score scale. Only show the opponent when their score is known.
export default function Harbour({ you = .39, rival, fly, missed, underway = false, skipper = 'rival', light = 'sunrise' }: {
  you?: number; rival?: number; fly?: boolean; missed?: boolean; underway?: boolean;
  skipper?: string; light?: 'sunrise' | 'noon' | 'twilight';
}) {
  return (
    <svg aria-hidden="true" className={styles.frame} viewBox="0 0 600 224">
      <image width="600" height="224" preserveAspectRatio="none" href={`/art/tides/${light}.webp`}/>
      <g className={styles.gulls} fill="none" stroke="#352543" strokeWidth="2">
        <path d="M171 29q7 -2 11 5q2 -6 10 -7M205 22q5 -1 8 3q3 -5 8 -6M225 34q6 -1 10 3q2 -5 9 -6"/>
      </g>
      <g key={light} className={styles.ripples} stroke="#fff" strokeLinecap="round">
        {Array.from({length:30},(_,i) => <path key={i} strokeWidth={i%2+1}
          d={`M${(i*173)%590} ${137+i*23%85}h${i%5*3+4}`}/>)}
      </g>
      {rival != null && <Yacht distance={rival} opponent hull={skipper} underway={underway}/>}
      <Yacht distance={you} hull={fly ? 'fly' : 'cruise'} missed={missed} underway={underway}/>
    </svg>
  );
}
