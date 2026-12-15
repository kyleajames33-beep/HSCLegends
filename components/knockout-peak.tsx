import { useId } from 'react';
import styles from './knockout-peak.module.css';

type PeakProps = { progress: number; status?: 'normal' | 'shield' | 'out' | 'win'; compact?: boolean };

// The cable and the moving carriage share one line, in SVG viewBox units.
export default function KnockoutPeak({ progress, status = 'normal', compact = false }: PeakProps) {
  const id = useId();
  const fraction = Math.min(1, Math.max(0, progress));
  const x = 50 + fraction * 384;
  const y = 112 - fraction * 68;
  const tint = status === 'out' ? '#ff8c89' : status === 'win' ? '#ffe384' : '#82f8df';
  return (
    <svg aria-hidden="true" className={styles.scene} viewBox={compact ? '0 9 540 161' : '0 0 540 190'}>
      <defs>
        <linearGradient id={id+'sky'} x2="0" y2="1">
          <stop stopColor="#101b4d"/><stop offset=".51" stopColor="#65519a"/>
          <stop offset=".8" stopColor="#f29687"/><stop offset="1" stopColor="#ffc276"/>
        </linearGradient>
        <linearGradient id={id+'aurora'} x2="0" y2="1">
          <stop stopColor="#65fada" stopOpacity="0"/><stop offset="1" stopColor="#65fada" stopOpacity=".48"/>
        </linearGradient>
        <linearGradient id={id+'ice'} x2=".5" y2="1">
          <stop stopColor="#b1cdf3"/><stop offset="1" stopColor="#3b508a"/>
        </linearGradient>
        <g id={id+'pine'}>
          <path d="M0 0L-6 15-3 14-10 25-5 23-13 37H-2V43H2V37H13L5 23 10 25 3 14 6 15Z"/>
        </g>
      </defs>
      <rect width="540" height="190" fill={`url(#${id}sky)`}/>
      <path className={styles.aurora} d="M-50 0H580V20C430 93 385 -17 256 42S55 14 -50 87Z" fill={`url(#${id}aurora)`}/>
      {Array.from({length:52},(_,i) => <circle key={i} cx={(i*173)%540} cy={(i*i*7+13)%87} r={i%7 ? .8 : 1.5} fill="#fff" opacity=".7"/>)}
      <circle cx="353" cy="68" r="51" fill="#ffe8b6" opacity=".09"/>
      <circle cx="353" cy="68" r="41" fill="#ffe8b6" opacity=".16"/>
      <circle cx="353" cy="68" r="33" fill="#fff0bf"/>
      <g className={styles.clouds} fill="#ffe6e5" opacity=".36">
        <path d="M9 70L98 62L154 69ZM209 85L312 76L402 83ZM413 32L486 23L553 31Z"/>
      </g>
      <path d="M0 95L89 33 153 82 175 70 245 122 305 92 333 107 387 65 454 109 540 58V190H0Z" fill={`url(#${id}ice)`}/>
      <path d="M0 95L89 33 68 77 77 72 41 112ZM153 82L175 70 164 98ZM245 122L305 92 281 140ZM333 107L387 65 377 99 356 103Z" fill="#3e437e"/>
      <path d="M89 33L133 67 100 55 109 71 85 51 65 62ZM175 70L214 99 181 87 175 92 168 81 153 82ZM387 65L414 83 389 77 391 86 383 82 372 89Z" fill="#ffe4d4"/>
      <path d="M0 71L54 109 83 97 161 137 235 80 346 148 468 68 540 96V190H0Z" fill="#283663"/>
      <path d="M235 80L346 148 272 128 266 108 251 115 232 99 205 109Z" fill="#7186bc"/>
      <path d="M235 80L275 104 249 96 255 105 232 90 217 98Z" fill="#d1e4ff"/>
      <path d="M0 122L73 143 186 161 252 150 314 171 390 128 428 89 455 84 472 57H520L540 33V190H0Z" fill="#111f43"/>
      <path d="M392 129L428 89 455 84 472 57H520L470 69 465 90 442 99Z" fill="#889cd0"/>
      <path d="M421 97L429 87 450 84 471 54H519L509 61 474 61 458 90 439 91Z" fill="#f5dece"/>
      <g fill="#09182f">
        <path d="M468 55V31H503V55ZM461 31L485 17 510 31Z"/>
        <path d="M509 57V12" stroke="#11203c" strokeWidth="2"/>
        <path d="M510 12L532 17 510 23Z" fill={tint}/>
        <path d="M473 36H497V44H473Z" fill="#ffbb69"/>
        <path d="M481 36V44M489 36V44" stroke="#0b1a33" strokeWidth="2"/>
      </g>
      <path d="M0 120.85L482 35.5" stroke="#17233a" strokeWidth="3"/>
      <path d="M0 119.5L482 34.2" stroke="#e4ebff" opacity=".8" strokeWidth=".9"/>
      {[0,1].map(side => <g key={side} transform={side ? 'translate(540) scale(-1 1)' : undefined}>
        {Array.from({length:15},(_,i) => <use key={i} href={'#'+id+'pine'} fill={i%2 ? '#1c3456' : '#081731'}
          transform={`translate(${i*17} ${191 - (side ? 86 : 31)*Math.max(0,1-i/9)}) scale(${1.4-i*.072} ${(i%3===0 ? 1.65 : 1.05)-i*.065}) translate(0 -42)`}/>)}
      </g>)}
      <path d="M0 157L127 177 279 189 394 173 540 124V190H0Z" fill="#081731"/>
      {status === 'win' && [[181,55],[293,46],[401,34]].map(([cx,cy], i) => (
        <g key={cx} transform={`translate(${cx} ${cy})`}>
          <g className={styles.burst} style={{animationDelay: `${i*.34}s`}} stroke={i === 1 ? '#7dffed' : '#ffdc84'} strokeWidth="3" strokeLinecap="round">
            {Array.from({length:12}, (_, j) => <path key={j} d={j%2 ? 'M0 11V20' : 'M0 14V29'} transform={`rotate(${j*30})`}/>)}
          </g>
        </g>
      ))}
      <g className={styles.travel} style={{transform: `translate(${x}px,${y}px)`}}>
        <g className={status === 'out' ? styles.brake : styles.cabin}>
          <path d="M0 0V14M-8 2L8 -1" stroke="#07182b" strokeWidth="4" strokeLinecap="round"/>
          {status === 'shield' && <circle className={styles.shield} cx="0" cy="26" r="29" fill="#75fff733" stroke="#99fff4" strokeWidth="2"/>}
          <rect x="-20" y="11" width="40" height="30" rx="7" fill={status === 'out' ? '#ff7474' : '#ffb146'} stroke="#182444" strokeWidth="2"/>
          <rect x="-16" y="15" width="32" height="16" rx="3" fill="#162d50"/>
          <path d="M-5 15V31M5 15V31" stroke="#ffb146" strokeWidth="2"/>
          <path d="M-13 27L-8 18M-1 27L3 18M9 27L14 18" stroke="#90e5f4" strokeWidth="2"/>
          <path d="M-14 36H14" stroke="#fff4c7" strokeWidth="2"/>
          <circle cx="18" cy="12" r="3" fill={tint}/>
        </g>
      </g>
      <g className={styles.snow} fill="#fff" opacity=".66">
        {Array.from({length:30},(_,i) => <circle key={i} cx={i*73%540} cy={i*47%175} r={i%4 ? 1 : 1.7}/>)}
      </g>
    </svg>
  );
}
