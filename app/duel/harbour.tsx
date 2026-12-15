import { useId } from 'react';
import styles from './harbour.module.css';

function Yacht({ distance, blue, fly, underway, missed }: {
  distance: number; blue: boolean; fly?: boolean; underway: boolean; missed?: boolean;
}) {
  const fabric = blue ? '#00ead7' : '#ff725e';
  return (
    <g className={styles.track} style={{ transform: `translate(${43 + 510 * Math.min(1,distance)}px,${blue ? 208 : 141}px) scale(${blue ? .9 : .82})` }}>
      <g className={styles.bob}>
        <path d="M-29 0L-90 3L-29 5L13 2Z" fill="#ffe9cc" opacity=".55"/>
        <g key={distance} className={underway ? styles.spray : undefined} fill="#ddfffe">
          <path d="M-29 1L-51 -6L-42 1L-66 0Z"/>
          <circle cx="-38" cy="-4" r="2"/><circle cx="-48" cy="-8" r="1.6"/><circle cx="-55" cy="-4" r="1.2"/>
        </g>
        <g className={missed ? styles.stall : undefined}>
          <path d="M-32 -7L36 -9L22 1H-24Z" fill="#0c1934" stroke="#101c37" strokeWidth="2"/>
          <path d="M-31 -6L33 -8L26 -4L-27 -3Z" fill={fabric}/>
          <path d="M-4 -8V-72M-28 -13L-4 -14" stroke="#142445" strokeWidth="2.5"/>
          <path d="M-4 -69L-19 -66L-4 -63Z" fill={fabric}/>
          <path d="M-6 -62Q-28 -40 -29 -15L-6 -16Z" fill="#fff5e0" stroke="#22355a"/>
          <path d="M-6 -50Q-19 -38 -24 -25L-6 -26Z" fill={fabric}/>
          <path d="M-6 -41L-19 -29L-6 -33Z" fill="#192d53"/>
          <g className={fly ? styles.fill : undefined}>
            <path d={fly ? 'M-2 -68Q43 -59 30 -12Q17 -8 -2 -13Z' : 'M-1 -59Q19 -36 25 -13L-1 -14Z'} fill={fabric} stroke="#18284a" strokeWidth="1.5"/>
            <path d={fly ? 'M2 -60Q32 -51 27 -20Q21 -36 2 -60' : 'M2 -50L18 -20L7 -19Z'} fill="#fff6df"/>
          </g>
        </g>
      </g>
    </g>
  );
}

// Normalised distances let ranked rounds and practice legs share the same waterline.
// A missing rival is deliberate while the other player's score is unknown.
export default function Harbour({ you = .39, rival, fly, missed, underway = false }: {
  you?: number; rival?: number; fly?: boolean; missed?: boolean; underway?: boolean;
}) {
  const id = useId();
  return (
    <svg aria-hidden="true" className={styles.frame} viewBox="0 0 600 224">
      <defs>
        <linearGradient id={id+'sky'} x2="0" y2="1">
          <stop stopColor="#434885"/><stop offset=".44" stopColor="#c57091"/>
          <stop offset=".82" stopColor="#ffa474"/><stop offset="1" stopColor="#ffdf99"/>
        </linearGradient>
        <linearGradient id={id+'sea'} x2="0" y2="1">
          <stop stopColor="#af6683"/><stop offset=".38" stopColor="#3d5482"/><stop offset="1" stopColor="#062840"/>
        </linearGradient>
        <pattern id={id+'windows'} width="6" height="9" patternUnits="userSpaceOnUse">
          <path d="M1 1H4V5H1Z" fill="#ffd099" opacity=".6"/>
        </pattern>
      </defs>
      <rect width="600" height="124" fill={`url(#${id}sky)`}/>
      <circle cx="397" cy="76" r="60" fill="#ffcd85" opacity=".12"/>
      <circle cx="397" cy="76" r="45" fill="#ffcb89" opacity=".23"/>
      <circle cx="397" cy="76" r="33" fill="#fff0ac"/>
      <g className={styles.cloud} fill="#ffcca0" opacity=".52">
        <path d="M-30 25L58 18L142 23L72 24L40 29ZM283 45L353 36L380 40L417 41L340 46ZM450 23L517 14L546 18L648 17L580 24Z"/>
        <path d="M50 59L130 50L262 55L122 58ZM358 81L418 75L489 79Z"/>
      </g>
      <path d="M0 88L79 97L163 74L299 110L373 98L429 107L543 73L600 82V126H0Z" fill="#9e5475"/>
      {Array.from({length:17},(_,i) => {
        const x = 170+i*11;
        const y = 51+(i*29)%48;
        return <g key={i}>
          <rect x={x} y={y} width="16" height={122-y} fill={i%2 ? '#4e406c' : '#6a4a77'}/>
          <rect x={x+2} y={y+3} width="9" height={106-y} fill={`url(#${id}windows)`}/>
        </g>;
      })}
      <path d="M291 120L294 55H298L301 120ZM285 47H307L302 55H290Z" fill="#322f54"/>
      <path d="M296 46V15M286 44H306" stroke="#312d55" strokeWidth="2"/>
      <path d="M287 49H305" stroke="#ffbd73" strokeWidth="2"/>
      <g stroke="#28284a" fill="none">
        <path d="M13 97Q114 -38 215 97M13 97Q114 -6 215 97M0 90H256" strokeWidth="5"/>
        {Array.from({length:19},(_,i) => {
          const x = 24+i*10;
          const f = (x-13)/202;
          const k = f*(1-f);
          return <path key={i} d={`M${x} 89V${97-270*k}l10 ${64*k}`}/>;
        })}
        <path d="M7 117L11 65H25L28 117ZM198 117L201 65H215L219 117Z" fill="#37304f"/>
        <path d="M12 72H22M202 72H212" stroke="#f29976" strokeWidth="3"/>
      </g>
      <path d="M0 106L102 115L152 108L224 111L280 102L357 113L445 118L570 94L600 91V124H0Z" fill="#302948"/>
      <g fill="#ffe9c4" stroke="#8d5476" strokeWidth="1">
        <path d="M466 111Q461 89 432 77Q483 78 501 110Z"/>
        <path d="M486 111Q488 88 463 56Q506 69 520 110Z"/>
        <path d="M494 111Q506 80 544 68Q531 92 537 111Z"/>
        <path d="M520 111Q542 89 569 89L552 111Z"/>
        <path d="M466 111Q490 92 505 94L495 111ZM501 111Q514 91 535 89L523 111Z" fill="#b37888"/>
        <path d="M460 110H555L576 121H439Z" fill="#603956"/>
      </g>
      <g className={styles.gulls} fill="none" stroke="#352543" strokeWidth="2">
        <path d="M171 29q7 -2 11 5q2 -6 10 -7M205 22q5 -1 8 3q3 -5 8 -6M225 34q6 -1 10 3q2 -5 9 -6"/>
      </g>
      <path d="M0 122H600V224H0Z" fill={`url(#${id}sea)`}/>
      <g className={styles.reflection} stroke="#ffce8b" strokeLinecap="round">
        {Array.from({length:19},(_,i) => <path key={i} strokeWidth={i%3+1} opacity={1-i/22}
          d={`M${365+i*17%29} ${124+5*i}h${38+i*13%33}`}/>)}
      </g>
      <g className={styles.ripples} stroke="#b6eaff" opacity=".44">
        {Array.from({length:75},(_,i) => <path key={i} d={`M${(i*i*19+i*83)%680-45} ${129+(i*47+i*i*3)%93}h${i%5*6+5}`}/>)}
      </g>
      {rival != null && <Yacht distance={rival} blue={false} underway={underway}/>}
      <Yacht distance={you} blue fly={fly} missed={missed} underway={underway}/>
    </svg>
  );
}
