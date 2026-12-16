import { useId } from 'react';
import styles from './glasshouse.module.css';

// A lantern lights for each solved case. The moth follows progress, including misses.
export default function Glasshouse({ lamps, progress, track = 'Mixed' }: { track?: string; lamps: boolean[]; progress: number }) {
  const [room,moth] = track.toLowerCase() === 'biology' ? ['fern','flame']
    : track.toLowerCase() === 'chemistry' ? ['moon','azure'] : ['orchid','jade'];
  const uid = useId();
  const url = (name:string) => `url(#${uid}-${name})`;
  const position = (i:number) => 310 + (i-(lamps.length-1)/2) * Math.min(95,390/lamps.length);
  return (
    <svg viewBox="0 0 620 214" aria-hidden="true" className={styles.scene}>
      <defs>
        <radialGradient id={uid+'-gold'}>
          <stop stopColor="#fff8bc"/><stop offset="1" stopColor="#ffab37" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <image href={'/art/field/'+room+'.webp'} width="620" height="214" preserveAspectRatio="xMidYMid slice"/>
      <path d="M0 175H620V214H0Z" fill="#281420" opacity=".32"/>
      {lamps.map((on,i) => <g key={i} transform={`translate(${position(i)} 159)`}>
        {on && <circle r="52" fill={url('gold')} opacity=".8"/>}
        <rect x="-19" y="-25" width="38" height="54" rx="15" stroke="#a9dacc" strokeWidth="2" fill={on ? '#fcad50' : '#23475a'}/>
        <path d="M-15 -19Q-10 -27 0 -25V24H-15Z" fill="#fff8d7" opacity=".17"/>
        <path d="M-13 28V-12M13 28V-12M-22 30H22M-18 -25H18M-8 -29H8" stroke="#372c3a" strokeWidth="6"/>
        <path d="M-21 28H21M-16 -26H16M-10 0L0 -12L10 0L0 14Z" fill={on ? '#fffac3' : '#6c9e9e'} stroke={on ? '#fffeca' : '#c39767'} strokeWidth="2"/>
        {on && <g className={styles.spark} opacity="0">
          <circle r="23" stroke="#ffe57c" strokeWidth="2" fill="none"/>
          {Array.from({length:8},(_,n) =>
            <path key={n} transform={'rotate('+45*n+')'} d="M0 -26L2 -31L0 -38L-2 -31Z" fill="#fffbbb"/>)}
        </g>}
      </g>)}
      {[0,1,2].map(j => <g className={styles.pollen} key={j} style={{animationDelay:-2*j+'s'}}>
        {Array.from({length:13},(_,i) => <circle key={i} cx={(41*i*i+73*j)%620} cy={40+(i*43+j*81)%163} r={1+i%3*.55} fill="#ffde7a"/>)}
      </g>)}
      <g className={styles.moth} style={{transform:`translate(${111+398*progress}px,66px)`}}>
        <g key={progress} className={styles.flight}>
          <circle r="71" fill={url('gold')} opacity=".7"/>
          <image href={'/art/field/'+moth+'.webp'} x="-69" y="-51" width="138" height="102"/>
        </g>
      </g>
    </svg>
  );
}
