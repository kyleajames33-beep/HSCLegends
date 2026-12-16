import { useId } from 'react';
import styles from './station.module.css';

const lights = ['#44ffe0','#ffb751','#ff8196','#bcabff'];

// The two game modes pass their own equipment levels and mission progress.
export default function Station({ levels, progress, signal, deep = 0 }: {
  levels: number[]; progress: number; signal?: number; deep?: number;
}) {
  const id = useId();
  const habitat = ['reef','kelp','trench'][deep];
  const sub = ['scout','survey','explorer'][deep];
  // Rise over the glass dome before dropping back toward the reef.
  const x = 76 + 465 * Math.min(1,progress);
  const y = 44 + 17 * ((x - 308) / 233) ** 2;
  const paint = (name: string) => `url(#${id}-${name})`;
  return (
    <svg className={styles.station} aria-hidden="true" viewBox="0 0 620 210">
      <defs>
        <linearGradient id={id+'-lamp'}>
          <stop stopColor="#fffeca"/><stop offset="1" stopColor="#fffeca" stopOpacity="0"/>
        </linearGradient>
        <linearGradient id={id+'-ray'} x2=".2" y2="1">
          <stop stopColor="#befefa" stopOpacity=".47"/><stop offset="1" stopColor="#a3fff3" stopOpacity="0"/>
        </linearGradient>
        <radialGradient id={id+'-glass'} cx=".35" cy=".25" r=".79">
          <stop stopColor="#95f6f4"/><stop offset=".4" stopColor="#26a9bd"/><stop offset="1" stopColor="#0c3456"/>
        </radialGradient>
        <linearGradient id={id+'-metal'}>
          <stop stopColor="#1e3b58"/><stop offset=".32" stopColor="#97bdc8"/><stop offset=".75" stopColor="#406589"/><stop offset="1" stopColor="#142946"/>
        </linearGradient>
        <path id={id+'-fish'} d="M0 0Q-7 -7 -17 -1L-23 -5L-21 0L-23 5L-17 1Q-5 6 0 0Z"/>
      </defs>
      <image width="620" height="210" preserveAspectRatio="xMidYMid slice" href={`/art/tides/${habitat}.webp`}/>
      {deep === 0 && <g fill={paint('ray')} className={styles.shaft}>
        <path d="M132 0H149L107 147H55ZM248 0H337L281 186H126ZM352 0H372L358 126H287Z"/>
      </g>}
      <g className={styles.shoal} fill="#083353" opacity=".76">
        {Array.from({length:12},(_,i) => <use key={i} href={'#'+id+'-fish'} transform={`translate(${28+i*32%169} ${17+i*i*7%61}) scale(${.5+i%4*.15})`}/>)}
      </g>
      <g transform="translate(487 45) scale(.71)">
        <g className={styles.ray}>
          <path d="M0 0Q33 -9 97 10" fill="none" stroke="#112d50" strokeWidth="2"/>
          <g className={styles.wing}>
            <path d="M-23 0Q-8 -28 12 -37Q6 -14 27 0Q9 8 20 36Q-6 33 -23 0Z" fill="#103358"/>
            <path d="M-21 1Q-6 27 18 34Q-1 33 -21 1" fill="#619fae"/>
          </g>
          <path d="M-32 -9L-22 -5Q-8 -11 26 0Q-11 10 -22 5L-32 9L-26 1Z" fill="#0a2e50"/>
          <circle cx="-21" cy="3" r="1.6" fill="#72e0d9"/>
        </g>
      </g>
      <ellipse cx="308" cy="188" rx="210" ry="13" fill="#041733" opacity=".72"/>
      <g stroke="#112b41" strokeWidth="9">
        {[120,210,290,328,402,492].map(x => <path key={x} d={`M${x} 175v36`}/>)}
      </g>
      <g transform="translate(307 164)">
        <path d="M-204 3H203" stroke="#081d33" strokeWidth="21"/>
        <path d="M-204 0H203" stroke={paint('metal')} strokeWidth="10"/>
        <path d="M-204 0H203" stroke="#7bece5" strokeDasharray="4 9" strokeWidth="3"/>
        <path d="M-60 -16A60 60 0 0 1 60 -16Z" fill={paint('glass')} stroke="#102542" strokeWidth="6"/>
        <path d="M-57 -20Q0 -50 57 -20M-31 -16Q-27 -70 0 -76Q26 -70 31 -16M0 -76V-16" fill="none" stroke="#15395b" strokeWidth="4"/>
        <path d="M-48 -42Q-39 -62 -17 -66" stroke="#cffafa" strokeWidth="5" strokeLinecap="round" fill="none"/>
        <rect x="-68" y="-19" width="136" height="41" rx="10" fill="#0b1e36" stroke="#547895" strokeWidth="4"/>
        <path d="M-61 -13H61M-58 15H58" stroke="#7698ad" strokeWidth="4"/>
        {lights.map((color,i) => <rect key={i} x={-52+i*28} y="-6" width="20" height="13" rx="3" fill={levels[i] ? color : '#346282'}/>)}
      </g>
      {levels.map((level,i) => (
        <g key={i} transform={`translate(${[139,211,403,475][i]} 182)`}>
          {level > 0 && <g transform="translate(0 -32)">
            <circle key={level} r="31" opacity="0" fill="none" stroke={lights[i]} strokeWidth="4" className={styles.echo}/>
          </g>}
          <g key={level} className={level ? styles.build : undefined}>
            <rect x="-28" y="-28" width="56" height="32" rx="6" fill={paint('metal')} stroke="#102440" strokeWidth="4"/>
            <g transform={`translate(0 ${-28-Math.min(level,4)*10})`}>
              <rect x="-22" width="44" height={12+Math.min(level,4)*10} fill="#142843" stroke="#6599af" strokeWidth="3"/>
              {Array.from({length:Math.min(level,4)},(_,n)=><path key={n} d={`M-14 ${n*10+8}h28`} stroke={lights[i]} strokeWidth="5"/>)}
              <path d="M-24 0A24 24 0 0 1 24 0Z" fill={level ? paint('glass') : '#385675'} stroke="#112842" strokeWidth="4"/>
              <path d="M-25 1H25" stroke={level ? lights[i] : '#739bb3'} strokeWidth="4"/>
              {level > 0 && <g transform="translate(0 -12)">
                <g className={styles.rotor} fill={lights[i]}>
                  <path d="M0 0Q-11 -3 -4 -9ZM0 0Q11 3 4 9ZM0 0Q3 -11 9 -4ZM0 0Q-3 11 -9 4Z"/>
                </g>
              </g>}
            </g>
          </g>
        </g>
      ))}
      {[63,187,363,537].map((x,i)=><g key={x} transform={`translate(${x} 177)`}>
        <g className={styles.bubbles} style={{animationDelay:-1.2*i+'s'}} fill="none" stroke="#b5faff">
          <circle r="4"/><circle cx="7" cy="13" r="2"/><circle cx="4" cy="22" r="3"/>
        </g>
      </g>)}
      <g className={styles.vessel} style={{transform:`translate(${x}px,${y}px)`}}>
        <g className={styles.hover}>
          <g transform="translate(33 12)">
            <path className={styles.beam} d="M0 0L93 -4L91 46Z" fill={paint('lamp')} opacity=".6" />
          </g>
          <g key={progress} className={styles.jet} fill="#a1f7ff">
            {Array.from({length:14},(_,i) => <circle key={i} cx={-39-i*11%31} cy={4-i*13%17} r={i%3+1}/>)}
          </g>
          <image x="-45" y="-33" width="90" height="66" href={`/art/tides/${sub}.webp`}/>
        </g>
        {!!signal && <circle key={signal} className={styles.echo} opacity="0" r="28" stroke="#acffef" fill="none" strokeWidth="3"/>}
      </g>
    </svg>
  );
}
