import { capacity } from '@/lib/night-watch';
import s from './watch.module.css';

const towers = [[80, 42], [240, 29], [400, 38]];

function Headland({ lit, index }: { lit: boolean; index: number }) {
  return <g transform={index===2 ? 'scale(-1 1)' : undefined}>
    <ellipse cy="9" rx="55" ry="3" fill="#b4e7fc" opacity=".42"/>
    <path d="M-56 9L-43 3-37 1-30-7-15-5-11-10 14-9 28-3 36-4 41 4 53 9Z" fill="#0b1731"/>
    <path d="M-43 3L-37 1-30-7-22-6-25-2-35 1-39 6ZM-12-9L-3-7-8 4-22 9-16 3ZM15-8L28-3 23 3 19 7 20 0Z" fill="#455178"/>
    <path d="M-32-5L-30-7-15-5M-11-9L14-9 26-3M29-3L36-4 40 3" fill="none" stroke="#fbab81" strokeWidth="1.3"/>
    <path d="M-56 10l16-2 7 3 12-1m36 1 8-2 9 1 18-2" fill="none" stroke="#b2ecff" opacity=".65"/>
    {index===1
      ? <path d="M-35-6v-17l2-5 2 5v16m-6-9h8m-10-4h12" stroke="#152036" strokeWidth="2"/>
      : <g transform="translate(-32 -6)"><use href="#nw-pine"/><use href="#nw-pine" transform="translate(8 0) scale(.7)"/></g>}
    <path d="M12-7V-18L18-25 24-18H33V-5Z" fill="#f3d6b3"/>
    <path d="M24-18h9v13l-9-2Z" fill="#744856"/>
    <path d="M9-17L17-26H28L36-17H24L17-23 12-17Z" fill="#261d35"/>
    <path d="M17-26H28L34-19H24Z" fill="#bf6146"/>
    <path d="M17-16v6m10-6v5m4-5v5" stroke={lit?'#ffed9f':'#283551'} strokeWidth="2"/>
  </g>;
}

function Cutter({ signal }: { signal?: 'hit' | 'miss' }) {
  return <g className={s.rock}>
    <path className={s.wake} d="M-46 5l34-4 26 3-30 3zm24 3 19-1 21 1z" fill="#c4f1ff"/>
    <path d="M-19-4Q3-2 22-7L13 4H-14Z" fill="#101a39" stroke="#090f21"/>
    <path d="M-17-3Q3-1 20-6L16-1-14 2Z" fill="#ff8245"/>
    <path d="M-13-4V-12H4L10-5Z" fill="#fff4d9"/>
    <path d="M-10-10h4v4h-4zm6 0h5v4h-5zm7 0 4 4H3Z" fill="#173359"/>
    <path d="M-15-12H5M-7-12V-19" stroke="#09243a" strokeWidth="2"/>
    <circle cx="-7" cy="-19" r="2.3" fill={signal==='miss'?'#ff856d':'#a1ffeb'}/>
    <path d="M-27 4Q-21 2-14 4T6 4 21 2" stroke="#e1fdff" fill="none" strokeWidth="1.4"/>
  </g>;
}

export default function Coast({ power, route = -1, signal }: {
  power: number[]; route?: number; signal?: 'hit' | 'miss';
}) {
  const home = power.every(n=>n===capacity);
  return (
    <svg viewBox="0 0 480 120" aria-hidden="true" className={s.coast}>
      <defs>
        <linearGradient id="nw-paint">
          <stop stopColor="#aba0ad"/><stop offset=".27" stopColor="#fff2cb"/>
          <stop offset=".61" stopColor="#fdf1dd"/><stop offset=".63" stopColor="#bca4ac"/><stop offset="1" stopColor="#63526c"/>
        </linearGradient>
        <linearGradient id="nw-ray">
          <stop stopColor="#fffdd4"/><stop offset=".48" stopColor="#ffdd87" stopOpacity=".52"/><stop offset="1" stopColor="#ffde88" stopOpacity="0"/>
        </linearGradient>
        <radialGradient id="nw-glow">
          <stop stopColor="#fff6bd"/><stop offset=".24" stopColor="#ffc371" stopOpacity=".72"/>
          <stop offset="1" stopColor="#ff8779" stopOpacity="0"/>
        </radialGradient>
        <path id="nw-pine" d="M0 0v-6h-7l5-8h-3l4-7h-2l3-7 4 8H2l4 7H3l5 7H2V0Z" fill="#0c213d"/>
      </defs>
      <image href="/art/play/coast.webp" y="-22" width="480" height="160"/>
      <g className={s.tide} opacity=".56" stroke="#9edfe8" strokeLinecap="round">
        {Array.from({length:33},(_,i)=><path key={i} d={`M${(i*97)%468} ${83+i*13%37}h${3+i*7%14}`}/>)}
      </g>
      {towers.map(([x,y], j) => {
        const lit = power[j] === capacity;
        const active = route === j;
        const h = 80-y;
        return <g key={j} transform={`translate(${x} ${y})`}>
          <g transform={`translate(0 ${h})`}>
            <Headland lit={lit} index={j}/>
            {lit && <path className={s.reflection} d="M-17 11h30l-7 2-17 1zm8 5h18l-12 2zm2 6h18l-7 2H-8zm6 6h8l-12 2z" fill="#ffd983"/>}
          </g>
          <path d={`M-6 7h12l6 ${h-7}h-24Z`} fill="url(#nw-paint)" stroke="#14213a" strokeWidth="1.4"/>
          <path d="M-7 12H7l1 7H-8Z" fill="#d04137"/>
          <path d="M4 12h3l1 7H5Z" fill="#741e39"/>
          <path d={`M-3 ${h}v-7q3-4 6 0v7ZM-12 ${h}h24v3h-24Z`} fill="#1c273e"/>
          <path d="M-10 4h20v4h-20zm1-10 9-8 9 8zm8-7v-5h2v5" fill="#11182d"/>
          <path d="M-9-6H9M-11 4H11" stroke="#e5905b" strokeWidth="1.4"/>
          <rect x="-6" y="-6" width="12" height="10" fill={lit ? '#fff7be' : active ? '#72ffe5' : '#405575'} stroke="#19223f" strokeWidth="2"/>
          {lit && <g>
            <g transform={j === 2 ? 'scale(-1 1)' : undefined}>
              <path className={s.beam} d="M0-4L150-26v52L0 3Z" fill="url(#nw-ray)"/>
            </g>
            <circle r="32" fill="url(#nw-glow)"/>
            <path d="M-12-1H12M0-10V8" stroke="#fffed9" strokeWidth="1.6"/>
          </g>}
          {active && <g>
            <path d="M-21-1h9m24 0h9" stroke="#7dffea" strokeWidth="2"/>
            {signal && <g stroke={signal==='hit'?'#fff39b':'#ff8b88'} fill="none" strokeWidth="2">
              <circle className={s.pulse} r="12"/>
              <path className={s.transmit} pathLength="1" d={`M-7 ${h+9}Q-60 18 0 -1`}/>
            </g>}
          </g>}
        </g>;
      })}
      <g className={s.boat} style={{ transform: `translate(${home||route<0 ? 328 : towers[route][0]}px,108px)` }}>
        <Cutter signal={signal}/>
      </g>
    </svg>
  );
}
