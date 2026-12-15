import { useId } from 'react';
import styles from './heist-vault.module.css';

const towers = [
  [92,96,42,4], [121,68,38,8], [146,88,35,5], [175,52,34,9],
  [207,79,29,6], [231,35,39,10], [268,59,30,8], [297,86,30,4], [317,45,46,9],
] as const;

export default function HeistSkyline() {
  const id = useId();
  return (
    <svg viewBox="0 0 360 132" aria-hidden className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={id+'sky'} x2="0" y2="1">
          <stop stopColor="#101c42"/><stop offset=".53" stopColor="#386185"/><stop offset="1" stopColor="#ffad75"/>
        </linearGradient>
        <linearGradient id={id+'fade'}>
          <stop stopColor="#08162b"/><stop offset=".52" stopColor="#08162b" stopOpacity="0"/>
        </linearGradient>
        <linearGradient id={id+'beam'} x2="0" y2="1">
          <stop stopColor="#a7ffff" stopOpacity="0"/><stop offset="1" stopColor="#a7ffff" stopOpacity=".65"/>
        </linearGradient>
      </defs>
      <rect width="360" height="132" fill={`url(#${id}sky)`}/>
      <circle cx="286" cy="43" r="34" fill="#ffe2ac" opacity=".1"/>
      <circle cx="286" cy="43" r="26" fill="#ffdfae"/>
      <path d="M186 61l39-5 65 5zm99 -13 48 -5 21 5z" fill="#ffe4be" opacity=".38"/>
      <path d="M250 36V9M332 45V21M193 57V31" stroke="#182948" strokeWidth="2"/>
      <circle cx="250" cy="9" r="2" fill="#ff8869" className={styles.pulse}/>
      {towers.map(([x,y,w,rows], i) => (
        <g key={x}>
          <rect x={x} y={y} width={w} height={132-y} fill={i%2 ? '#203452' : '#142941'}/>
          <path d={`M${x} ${y}h${w}v3h-${w}z`} fill="#7297aa"/>
          <rect x={x+w-8} y={y+3} width="8" height={129-y} fill="#0f1e33"/>
          {Array.from({length:rows},(_,r) => (
            <path key={r} d={`M${x+4} ${y+8+r*7}h${w-15}`} stroke={r%3 ? '#81bed3' : '#ffcb80'}
              opacity={(i+r)%3 ? '.75' : '.18'} strokeWidth="2.5" strokeDasharray="4 3"/>
          ))}
        </g>
      ))}
      <path className={styles.search} d="M192 0H246L302 111H298Z" fill={`url(#${id}beam)`}/>
      <path d="M0 115H140V97H189V105H243V119H289V110H360V132H0Z" fill="#081728"/>
      <path d="M150 118h74m72-3h64" stroke="#6fcdd3" strokeWidth="2" strokeDasharray="10 4"/>
      <rect width="360" height="132" fill={`url(#${id}fade)`}/>
    </svg>
  );
}
