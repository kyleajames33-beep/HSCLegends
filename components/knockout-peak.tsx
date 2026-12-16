import styles from './knockout-peak.module.css';

type PeakProps = { progress: number; status?: 'normal' | 'shield' | 'out' | 'win'; compact?: boolean; stages?: number };

// The cable and the moving carriage share one line, in SVG viewBox units.
export default function KnockoutPeak({ progress, status = 'normal', compact = false, stages = 0 }: PeakProps) {
  const fraction = Math.min(1, Math.max(0, progress));
  const x = 50 + fraction * 384;
  const y = 112 - fraction * 68;
  const tint = status === 'out' ? '#ff8c89' : status === 'win' ? '#ffe384' : '#82f8df';
  return (
    <svg aria-hidden="true" className={styles.scene} viewBox={compact ? '0 9 540 161' : '0 0 540 190'}>
      <image width="540" height="190" preserveAspectRatio="xMaxYMid slice" href="/art/alpine/ascent.webp"/>
      <path d="M0 120.85L482 35.5" stroke="#051328" strokeWidth="4"/>
      <path d="M0 119.5L482 34.2" stroke="#fff4da" strokeWidth="1"/>
      <path d={`M50 112L${x} ${y}`} stroke={tint} strokeWidth="3"/>
      {Array.from({ length: stages }, (_, i) => {
        const t = (i + 1) / stages;
        return <circle key={i} cx={50 + t*384} cy={112 - t*68} r="5"
          fill={fraction >= t ? tint : '#18264c'} stroke="white" strokeWidth="1.6"/>;
      })}
      <g transform="translate(482 35.5)">
        <path d="M0 0V-20L19-15 0-10" fill={tint} stroke="#1a243c" strokeWidth="2"/>
        <circle r="5" fill="#ffe190" stroke="#192747" strokeWidth="2"/>
        <circle r="9" stroke="#fff0ad" fill="none" className={styles.signal}/>
      </g>
      {status === 'win' && [[181,55],[293,46],[401,34]].map(([cx,cy], i) => (
        <g key={cx} transform={`translate(${cx} ${cy})`}>
          <g className={styles.burst} style={{animationDelay: `${i*.34}s`}} stroke={i === 1 ? '#7dffed' : '#ffdc84'} strokeWidth="3" strokeLinecap="round">
            {Array.from({length:12}, (_, j) => <path key={j} d={j%2 ? 'M0 11V20' : 'M0 14V29'} transform={`rotate(${j*30})`}/>)}
          </g>
        </g>
      ))}
      <g className={styles.travel} style={{transform: `translate(${x}px,${y}px)`}}>
        <g key={fraction} className={status === 'out' ? styles.brake : styles.cabin}>
          <image className={styles.car} x="-23" y="-3" width="46" height="50" href="/art/alpine/gold.webp"/>
          {status === 'shield' && <g className={styles.shield}>
            <path d="M0-9L30 1V23Q30 43 0 53Q-30 43-30 23V1Z" fill="#68fcea33" stroke="#9dfff7" strokeWidth="3"/>
            <path d="M-23 7L0 0L23 7" stroke="white" strokeWidth="2" fill="none"/>
          </g>}
          {status === 'out' && <g transform="translate(19 10)">
            <circle r="11" fill="#b91b42" stroke="white" strokeWidth="2"/>
            <path d="M-4-4L4 4M-4 4L4-4" stroke="white" strokeWidth="3"/>
          </g>}
        </g>
      </g>
      <g className={styles.snow} fill="#fff" opacity=".66">
        {Array.from({length:30},(_,i) => <circle key={i} cx={i*73%540} cy={i*47%175} r={i%4 ? 1 : 1.7}/>)}
      </g>
    </svg>
  );
}
