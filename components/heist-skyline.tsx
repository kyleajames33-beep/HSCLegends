import { useId } from 'react';
import styles from './heist-vault.module.css';

// The crystal and three independently lit rings register to the 5:2 painting.
// Keep the charge count in the accessible briefing as well.
export default function HeistSkyline({ charges }: { charges?: number }) {
  const id = useId();
  const lit = charges ?? 3;
  return (
    <svg viewBox="0 0 500 200" aria-hidden className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={id+'light'}>
          <stop stopColor="#e2ffff" stopOpacity=".95"/>
          <stop offset=".32" stopColor="#3dffe8" stopOpacity=".55"/>
          <stop offset="1" stopColor="#29d3ca" stopOpacity="0"/>
        </radialGradient>
        <linearGradient id={id+'shade'}>
          <stop stopColor="#040d1e" stopOpacity=".12"/>
          <stop offset=".32" stopColor="#040d1e" stopOpacity=".84"/>
          <stop offset=".56" stopColor="#040d1e" stopOpacity=".58"/>
          <stop offset=".76" stopColor="#040d1e" stopOpacity="0"/>
        </linearGradient>
      </defs>
      <image href="/art/heist/vault.webp" width="500" height="200"/>
      <rect width="500" height="200" fill={`url(#${id}shade)`}/>
      <g transform="translate(390 88)">
        <g key={lit}>
          <circle r={20+lit*11} fill={`url(#${id}light)`} className={styles.crystal}/>
          {[42,63,76].map((r,i) => <circle key={r} r={r} fill="none" stroke="#affff9"
            opacity={i<lit ? .9 : .12} strokeWidth={i<lit ? 1.7 : 1}
            pathLength="100" strokeDasharray="9 3.5" className={i<lit ? styles.lock : undefined}/>)}
        </g>
      </g>
      <g className={styles.motes}>
        {Array.from({length:25},(_,i)=><circle key={i} cx={16+i*133%474} cy={10+i*i*31%190}
          r={i%3 ? .7 : 1.2} fill="#ffe5b5" opacity={.35+i%4*.13}/>)}
      </g>
    </svg>
  );
}
