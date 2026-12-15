import { memo, type CSSProperties } from 'react';
import styles from './railway.module.css';

function Engine({ loaded }: { loaded: boolean }) {
  return <>
    <g transform="translate(-84 0)">
      <path d="M-32-10h64v7h-64Z" fill="#19263c"/>
      <path d="M-30-25h60v15h-60z" fill="#23757a" stroke="#142134" strokeWidth="2"/>
      <path d="M-25-21h50m-50 5h50" stroke="#67aea3" strokeWidth="2"/>
      <path d="M32-7h5" stroke="#152030" strokeWidth="4"/>
      {[-20,20].map(x => <circle key={x} cx={x} cy="-4" r="6" fill="#142134" stroke="#edaf7e" strokeWidth="2"/>)}
      {loaded && <g className={styles.crates}>
        {[-18,0,18].map(x => <g key={x} transform={`translate(${x} -34)`}>
          <rect x="-8" y="-8" width="16" height="16" fill="#c06c39" stroke="#ffe099" strokeWidth="2"/>
          <path d="M-7-7 7 7M7-7-7 7" stroke="#ffcb70" strokeWidth="2"/>
        </g>)}
      </g>}
    </g>
    <path fill="#111f30" d="M-49-8h98l6 8H42v-3h-92Z"/>
    <path fill="#be5032" stroke="#22253c" strokeWidth="2" d="M-44-10v-26h29v26zm30-2v-16h51l6 6v10Z"/>
    <path fill="#132637" d="M-50-34v-6h39v6zm72 7-3-13h16l-3 13zM-5-25v-7a6 6 0 0 1 12 0v7ZM-46-17h89v8h-89z"/>
    <path stroke="#edb760" strokeWidth="3" d="M-47-15h89M-49-38h36m31-2h18M10-27v10m22-10v10"/>
    <path fill="#ffe6a4" d="M-39-31h8v10h-8zm11 0h8v10h-8z"/>
    <path fill="#ffdd91" opacity=".42" d="M41-23l75-13v28L41-19Z"/>
    <circle cx="42" cy="-21" r="3.5" fill="#fffbde"/>
    {[-34,-13,8,29].map(x => <g key={x} transform={`translate(${x} -6)`}>
      <circle r="8" fill="#203048" stroke="#f5b477" strokeWidth="2"/>
      <path className={styles.wheel} d="M-7 0H7M0-7V7M-5-5 5 5M-5 5 5-5" stroke="#cc7352" strokeWidth="1.6"/>
      <circle r="2" fill="#ffe6ab"/>
    </g>)}
    <path d="M-34-6H29" stroke="#fff0c4" strokeWidth="2.5" className={styles.rod}/>
    {[0,1,2,3].map(i => <circle key={i} className={styles.steam} cx="27" cy="-44" r="5"
      fill="#fff5d8" style={{ animationDelay: `-${i*.48}s` }}/>)}
  </>;
}

function Ridge() {
  return <>
    <path fill="#9a5660" d="M0 76 46 35l71 40 55-30 69 36 87-41 64 26 52-37 81 41 61-35 54 20v111H0Z"/>
    <path fill="#ffb477" d="m22 56 24-21 71 40-37-11-31-18-9 10zm265 4 41-20 64 26-44-9-20-10zm105 6 52-37 81 41-62-21-16-11-29 23Z"/>
    <path fill="#69415a" d="M0 51 58 77l84-19 47 22 42-4 79 30 74-28 30 3 74-24 57 30 95-40v144H0Z"/>
    <path fill="#483857" d="M0 77 61 61l64 32 81-5 111 36 148-36 45 9 86-35 44 14v102H0Z"/>
    <path fill="url(#gorgeRiver)" d="m318 119 32 6-56 8 113 12-74 13 146 29-242 25-85-14 210-52-107-12 84-9Z"/>
    <path stroke="#ffc98f" d="M286 134h25m19 10h45m-109 36h110m-147 9h95m7-29h33" strokeWidth="2"/>
    {Array.from({length:80},(_,i) => {
      const x = i*8;
      const y = 91 + 45*Math.sin(i/80*Math.PI) - (i*19)%14;
      return <path key={i} transform={`translate(${x} ${y}) scale(${.4+(i*17%9)/12})`} fill={i%2?'#253149':'#342f4b'} d="M0-28-6-12h3l-7 12H9L3-12h3Z"/>;
    })}
    <path fill="#20273e" d="M0 106 79 120l72 17 84 8-57 18-16 20-59 17H0Zm640-19-101 35-76 22 18 20-44 18 51 18h152Z"/>
    <path fill="#50344a" d="m0 128 79 5 82 11-36 17-29 1-21 27L0 197zm640-8-82 21-70 12 30 22 64 6 58 15Z"/>
    {Array.from({length:8},(_,i)=><g key={i} transform={`translate(${i*80} 130)`}>
      <path fill="#142135" d="M0 0h80v68h-6V41a34 34 0 0 0-68 0v27H0Z"/>
      <path d="M6 66V41a34 34 0 0 1 68 0v25" stroke="#9b5952" strokeWidth="3" fill="none"/>
      <path d="M3 10V62m74-52v52" stroke="#734754" strokeWidth="2"/>
    </g>)}
    <path d="M0 131h640" stroke="#162235" strokeWidth="8"/>
    <path d="M0 128h640" stroke="#ffb974" strokeWidth="2.5"/>
    <path d="M0 134h640" stroke="#ba705d" strokeDasharray="5 4" strokeWidth="2"/>
    {[0,630,51,607,14,572,88,115,540].map((x,i)=><path key={i} fill="#121b2b" transform={`translate(${x} 202) scale(${1.6-i*.13})`} d="M0-54-9-32h4l-10 16h6l-12 19h42L9-16h6L5-32h4Z"/>)}
  </>;
}

const xAt = (stop: number) => 80 + stop*160;

export const Railway = memo(function Railway({ at = 0, previous = at, pickup = previous, step = 0, error = false, labels = false }: {
  at?: number; previous?: number; pickup?: number; step?: number; error?: boolean; labels?: boolean;
}) {
  const moving = pickup !== at || previous !== at;
  const variables = {
    '--start': xAt(previous)+'px', '--pickup': xAt(pickup)+'px', '--end': xAt(at)+'px',
    '--direction': at >= pickup ? 1 : -1, '--approach': pickup > previous ? 1 : -1,
  } as CSSProperties;
  return <svg aria-hidden="true" viewBox="0 0 640 200" className={styles.scene} style={variables}>
    <defs>
      <linearGradient id="gorgeSky" x2="0" y2="1">
        <stop stopColor="#74608d"/><stop offset=".42" stopColor="#ff9964"/><stop offset=".76" stopColor="#ffdb94"/>
      </linearGradient>
      <linearGradient id="gorgeNight" x2="0" y2="1">
        <stop stopColor="#091c47"/><stop offset=".45" stopColor="#274f88"/><stop offset="1" stopColor="#e4847d"/>
      </linearGradient>
      <linearGradient id="gorgeRiver" x2="0" y2="1">
        <stop stopColor="#fed080"/><stop offset=".45" stopColor="#b06772"/><stop offset="1" stopColor="#38567f"/>
      </linearGradient>
      <radialGradient id="gorgeSun"><stop stopColor="#ffdf95"/><stop offset="1" stopColor="#ffd488" stopOpacity="0"/></radialGradient>
    </defs>
    <path fill="url(#gorgeSky)" d="M0 0h640v152H0z"/>
    <g className={styles.dusk} opacity={Math.min(1,step/5)}>
      <path fill="url(#gorgeNight)" d="M0 0h640v155H0z"/>
      {Array.from({length:50},(_,i)=><circle key={i} cx={i*139%640} cy={i*i*11%83} r={i%3?1:1.7} fill="#fff2db"/>)}
      <path d="M540 7a17 17 0 1 0 20 21A20 20 0 0 1 540 7" fill="#fff1be"/>
    </g>
    <g className={styles.sun} style={{transform: `translate(268px, ${47+step*12}px)`}}>
      <circle r="81" fill="url(#gorgeSun)"/><circle r="30" fill="#fff2b9"/>
    </g>
    <path className={styles.cloud} d="M0 29h106l-31-4-22-6-16 4zm140 15h161l-55-5-34-8-26 8zm211-25h157l-58-4-29-8-28 7Z" fill="#fff1c7" opacity=".36"/>
    <Ridge/>
    <path d="M0 0h640v200H0Z" fill="#111a41" opacity={Math.min(.44,step*.088)} className={styles.dusk}/>
    {Array.from({length: 26},(_,i)=>
      <path key={i} d={`M${i*25} 131h3`} strokeWidth="3" stroke="#ffdc8d" opacity={step/5}/>)}
    <g className={styles.birds}>
      <path d="M371 39q5-3 9 1 5-6 9-5m9-9q5-2 9 1 3-5 8-4m-56 5q5-2 7 1 5-4 9-4" stroke="#2d2945" strokeWidth="2.3" fill="none"/>
    </g>
    {[0,1,2,3].map(i=><g key={i} transform={`translate(${xAt(i)} 0)`}>
      <path d="M-28 126V93h56v33Z" fill="#593441"/>
      <path d="M-34 95l14-12h40l14 12Z" fill="#18253a" stroke="#f4bb75" strokeWidth="2"/>
      <path d="M-21 104h10m5 0h10m5 0h10" stroke="#ffe6a4" strokeWidth="10"/>
      <path d="M-43 126V81m0 0v-4" stroke="#131f32" strokeWidth="5"/>
      <circle cx="-43" cy="79" r="7" stroke="#152337" strokeWidth="3" fill={at===i ? error?'#ff6040':'#6effc5':'#ffc075'}/>
      {labels && <g>
        <path fill={at===i?'#ffe491':'#132039'} stroke="#ffddab" strokeWidth="1.6" d="M-21 26h42v38H7L0 72l-7-8h-14Z"/>
        <text y="55" textAnchor="middle" fill={at===i?'#162337':'white'} fontSize="29" fontWeight="bold">{'ABCD'[i]}</text>
      </g>}
    </g>)}
    <g key={step} className={moving ? previous===pickup ? styles.drive : styles.collect : styles.idle}>
      <g className={previous===pickup ? styles.heading : styles.turn}>
        <g className={error ? styles.brake : undefined}><Engine loaded={moving || !labels}/></g>
      </g>
    </g>
  </svg>;
});
