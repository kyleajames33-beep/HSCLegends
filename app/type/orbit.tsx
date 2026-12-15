import { memo } from 'react';
import css from './orbit.module.css';

const skies = [
  ['#113863','#4ddbe5','#ffad62','#833e54'],
  ['#43255d','#fa947c','#d4ebff','#576a93'],
  ['#1d3855','#6cf5b9','#fbb6d6','#6c416e'],
];

function Planet({ mission }: { mission: number }) {
  return <g transform="rotate(-18)">
    <ellipse rx="139" ry="24" fill="none" stroke="#ffdfc2" opacity=".4" strokeWidth="15"/>
    <ellipse rx="154" ry="29" fill="none" stroke="#fff2c9" opacity=".75" strokeWidth="2"/>
    <circle r="78" fill="url(#gas)" stroke="#fff2d0" strokeWidth="1.6"/>
    <g clipPath="url(#disk)">
      {mission===1 ? [[-26,-40,11],[28,-25,16],[-6,33,22],[43,20,7],[-56,-12,16],[-38,12,5],[32,-58,6]].map(([x,y,r])=>
        <circle key={x} cx={x} cy={y} r={r} fill="#293359" stroke="#f4faff" strokeWidth="3" opacity=".32"/>) :
        <g opacity=".55" fill="#fff1bd">
          <path d="M-85-38Q-45-19 88-37V-24Q-33-11-85-34Zm0 23Q-41-2 88-15V-8Q-4 7-85-12ZM-80 20Q4 44 86 16V33Q-50 54-80 25Z"/>
          <path d="M-80-50Q-24-35 73-54M-86-21Q-23-9 73-20M-75 9Q0 22 75 8M-72 44Q-34 59 61 48" fill="none" stroke="#873e59" strokeWidth="5"/>
          <ellipse cx="-15" cy="32" rx="16" ry="5" fill="#b34e46"/>
        </g>}
      <circle r="79" fill="url(#terminator)"/>
    </g>
    <path d="M-139 0a139 24 0 0 0 278 0" fill="none" stroke="#ffe0c0" opacity=".8" strokeWidth="12"/>
    <path d="M-154 0a154 29 0 0 0 308 0M-126 0a126 19 0 0 0 252 0" stroke="#fff6e3" opacity=".85" strokeWidth="2" fill="none"/>
  </g>;
}

function Craft({ filled }: { filled: number }) {
  return <g transform="rotate(-7)">
    <g className={css.flame}>
      <path d="M-93-11Q-136-17-184 1Q-132 14-93 11Z" fill="url(#jet)"/>
      <path d="M-96-7-155 0-96 6Z" fill="#ccfffe"/>
    </g>
    <g transform="translate(-10 -12) skewX(-24)">
      <path d="M-5-43H5V9H-5Z" fill="#ffb455"/>
      <rect x="-68" y="-45" width="136" height="31" rx="2" fill="url(#panel)" stroke="#ffd184" strokeWidth="3"/>
      <path d="M-34-45v31M0-45v31M34-45v31" stroke="#e1ebff" strokeWidth="2"/>
    </g>
    <path d="M-101-16-77-12V12L-101 16Z" fill="#283455" stroke="#849bb9" strokeWidth="2"/>
    <path d="M-100-13V13" stroke="#b7ffff" strokeWidth="5"/>
    <path d="M-84-17H59L104-5V8L73 18H-84Z" fill="url(#hull)" stroke="#1b2c4d" strokeWidth="2"/>
    <path d="M-84-16H62L96-8-84-5Z" fill="#ffe3ad"/>
    <path d="M-76-17V17M-66-17V17M-53-17V17M42-17V17" stroke="#3a5266" strokeWidth="5"/>
    <path d="M-57-10H42V10H-57Z" fill="#102338"/>
    {Array.from({length:6},(_,i)=><g key={i} transform={`translate(${-47+i*15} 0)`}>
      <rect x="-5" y="-7" rx="2" width="10" height="14" fill={i < filled ? '#64ffe2' : '#4d637f'}/>
      {i < filled && <circle r="14" fill="url(#halo)" opacity=".45"/>}
    </g>)}
    <path d="M52-16 59-29H79L102-9 117-6V6L83 17H54Z" fill="url(#hull)" stroke="#172541" strokeWidth="2"/>
    <path d="M63-25H78L94-10H62Z" fill="#182944"/>
    <path d="M66-22H76L85-14H65Z" fill="#72f1f4"/>
    <path d="M57-4H116M56 1H109" stroke="#da6631" strokeWidth="3"/>
    <path d="M73 15 53 31H18L39 14Z" fill="#698aa9" stroke="#223556" strokeWidth="2"/>
    <path d="M-40 13H19L-17 32H-62Z" fill="url(#panel)" stroke="#efae53" strokeWidth="2"/>
    <path d="M38-17V-38L25-46M32-20l-7-11" fill="none" stroke="#c4cfde" strokeWidth="2"/>
    <path d="M26-56Q12-26 47-35Z" fill="#ffefcd"/>
    <circle cx="22" cy="-35" r="3" fill="#ff8561" className={css.beacon}/>
    <circle cx="117" r="4" fill="#ffefb4"/>
  </g>;
}

type OrbitProps = { mission?: number; progress?: number; filled?: number; state?: 'idle'|'right'|'wrong'; compact?: boolean };
export const Orbit = memo(function Orbit({ mission=0, progress=0, filled=0, state='idle', compact=false }: OrbitProps) {
  const [haze,light,gas,dark] = skies[mission];
  return <svg viewBox="0 0 680 226" className={`${css.scene} ${compact?css.compact:''}`} aria-hidden="true">
    <defs>
      <linearGradient id="sky" x2=".3" y2="1"><stop stopColor="#050e24"/><stop offset=".72" stopColor={haze}/><stop offset="1" stopColor={light}/></linearGradient>
      <linearGradient id="gas" x2=".2" y2="1"><stop stopColor="#fff5bf"/><stop offset=".47" stopColor={gas}/><stop offset="1" stopColor={dark}/></linearGradient>
      <radialGradient id="terminator" cx=".16" cy=".14" r=".88"><stop stopColor="#fff2cb" stopOpacity=".32"/><stop offset=".55" stopColor="#191936" stopOpacity="0"/><stop offset=".86" stopColor="#0c1234" stopOpacity=".8"/><stop offset="1" stopColor="#101a40" stopOpacity=".96"/></radialGradient>
      <linearGradient id="hull" x2="0" y2="1"><stop stopColor="#ffdda0"/><stop offset=".28" stopColor="#f9f2ea"/><stop offset=".57" stopColor="#a6bbcd"/><stop offset=".6" stopColor="#566882"/><stop offset="1" stopColor="#213958"/></linearGradient>
      <linearGradient id="jet"><stop stopColor="#439cff" stopOpacity="0"/><stop offset=".72" stopColor="#4ef5ff"/><stop offset="1" stopColor="white"/></linearGradient>
      <radialGradient id="halo"><stop stopColor="#fffde7"/><stop offset=".35" stopColor={light} stopOpacity=".7"/><stop offset="1" stopColor={light} stopOpacity="0"/></radialGradient>
      <linearGradient id="ocean" x2=".07" y2="1"><stop stopColor={light}/><stop offset=".28" stopColor={haze}/><stop offset="1" stopColor="#080e21"/></linearGradient>
      <pattern id="panel" width="12" height="8" patternUnits="userSpaceOnUse"><rect width="12" height="8" fill="#34478c" stroke="#85bddf" strokeWidth=".9"/></pattern>
      <clipPath id="disk"><circle r="78"/></clipPath>
      <clipPath id="limb"><path d="M0 153Q265 136 590 226H0Z"/></clipPath>
    </defs>
    <path fill="url(#sky)" d="M0 0h680v226H0z"/>
    <g className={css.stars}>
      {Array.from({length:110},(_,i)=><circle key={i} cx={i*149%751} cy={i*i*17%223} r={i%8 ? .95 : 2} fill="#fffceb" opacity={i%3 ? .62 : 1}/>)}
      {[42,174,362,483,628].map((x,i)=><path key={x} transform={`translate(${x} ${25+i*47%130})`} d="M-6 0H6M0-6V6" stroke="#cbf1ff" strokeWidth="2"/>)}
    </g>
    <g className={css.planet} style={{ transform: `translate(${585-progress*8}px,102px) scale(${.82+progress*.055})` }}><Planet mission={mission}/></g>
    <circle cx="98" cy="151" r="99" fill="url(#halo)"/>
    <circle cx="98" cy="154" r="24" fill="#fff6bb"/>
    <path d="M0 153Q265 136 590 226" stroke={light} opacity=".36" strokeWidth="16" fill="none"/>
    <path d="M0 153Q265 136 590 226H0Z" fill="url(#ocean)"/>
    <g clipPath="url(#limb)">
      <g className={css.land}>
        <path fill="#0a2239" opacity=".85" d="M0 165l110-4 14 7-38 6 52 3-18 16-112 8Zm141 16 59-11 67 8 28 18 83 8-18 19-97-2-61-14 28-12-32-9-33 8Zm239 17 92 9 52 23-77 8Z"/>
        {Array.from({length:55},(_,i)=><circle key={i} cx={i*39%439} cy={174+i*17%54} r={i%3?1:1.9} fill="#ffcf7d"/>)}
        <path d="M-30 208Q55 174 164 203T320 215M32 219Q93 181 140 193M161 165Q251 153 426 211" stroke="#c4f3ff" strokeWidth="6" fill="none" opacity=".4"/>
      </g>
    </g>
    <path d="M0 153Q265 136 590 226" stroke="#e4fcff" strokeWidth="2.4" fill="none"/>
    <g className={css.position} style={{ transform: `translate(${228+progress*23}px, 98px)` }}>
      <g key={`${progress}-${state}`} className={css[state]}>
        <Craft filled={filled}/>
        {state==='wrong' && <g className={css.fault}><path d="M-112 5l-42 15m38-11-18 26m24-20-5 24" stroke="#ff9f55" strokeWidth="5"/></g>}
      </g>
    </g>
  </svg>;
});
