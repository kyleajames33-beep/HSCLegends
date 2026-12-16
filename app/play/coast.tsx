import { capacity } from '@/lib/night-watch';
import s from './watch.module.css';

const towers = [[80, 50], [240, 34], [400, 46]];

// All motion is local to the scene. No timers or animation loop in React.
export default function Coast({ power, route = -1, signal }: {
  power: number[]; route?: number; signal?: 'hit' | 'miss';
}) {
  return (
    <svg viewBox="0 0 480 120" aria-hidden="true" className={s.coast}>
      <defs>
        <linearGradient id="nw-sky" x2="0" y2="1">
          <stop stopColor="#11193f"/><stop offset=".46" stopColor="#684878"/>
          <stop offset=".82" stopColor="#f08883"/><stop offset="1" stopColor="#ffdb9c"/>
        </linearGradient>
        <linearGradient id="nw-water" x2="0" y2="1">
          <stop stopColor="#6492ac"/><stop offset=".32" stopColor="#295981"/><stop offset="1" stopColor="#091c39"/>
        </linearGradient>
        <linearGradient id="nw-ray">
          <stop stopColor="#ffefad" stopOpacity=".94"/><stop offset="1" stopColor="#ffde88" stopOpacity="0"/>
        </linearGradient>
        <radialGradient id="nw-glow">
          <stop stopColor="#fff6bd"/><stop offset=".24" stopColor="#ffc371" stopOpacity=".67"/>
          <stop offset="1" stopColor="#ff8779" stopOpacity="0"/>
        </radialGradient>
        <pattern id="nw-foam" width="83" height="13" patternUnits="userSpaceOnUse">
          <path d="M0 3h13m6 0h3m17 5h29m5 0h4M4 12h26" stroke="#8de5ea" opacity=".32"/>
        </pattern>
        <g id="nw-pine"><path d="M0 0l-4 10h2l-4 7h12l-4-7h2Z" fill="#0c213d"/></g>
      </defs>
      <path fill="url(#nw-sky)" d="M0 0h480v80H0z"/>
      {Array.from({ length: 53 }, (_, i) => <circle key={i} cx={(i*173)%480} cy={(i*i*31)%53} r={i%7 ? .6 : 1.2} fill="#fff6df" opacity=".78"/>)}
      <circle cx="328" cy="44" r="53" fill="url(#nw-glow)"/>
      <circle cx="328" cy="44" r="19" fill="#ffebba"/>
      <path fill="#f2a2ae" opacity=".56" d="M268 42l64-3 37 4zm20 8 55-2 38 4zM0 37l61-3 78 4zm92-11 73-3 47 5z"/>
      <path fill="#72557a" d="M0 58l34-13 44 20 53-16 25 9 30-6 54 19 49-11 41 10 62-20 33 7 55-24v50H0Z"/>
      <path fill="#383759" d="M0 57l50 7 27-7 47 17 67-13 27 11 46-7 55 11 34-9 21 2 38-15 21 5 47-15v38H0Z"/>
      <path fill="url(#nw-water)" d="M0 78h480v42H0z"/>
      <path fill="#ffbb9e" opacity=".84" d="M306 78h44l-13 3 10 2h-35l11-2zm8 8h29l-23 2zm5 6 22-1-7 2zm-6 6 18-2 10 2zm12 6h9l-17 2z"/>
      <path className={s.tide} fill="url(#nw-foam)" d="M-83 78h646v42H-83z"/>
      <path stroke="#241e40" strokeWidth="1.6" fill="none" d="M142 41q6-2 9 3 3-6 10-6m6-6q4 0 6 3 1-4 7-5"/>
      {towers.map(([x,y], j) => {
        const lit = power[j] === capacity;
        const active = route === j;
        const h = 81-y;
        return <g key={j} transform={`translate(${x} ${y})`}>
          <g transform={`translate(0 ${h})`}>
            <ellipse cy="12" rx="61" ry="3" fill="#86d3d9" opacity=".66"/>
            <path fill="#121933" d="M-65 13l13-7 13-1 8-9 18-2 22 3 19-5 12 10 11 1 11 9Z"/>
            <path fill="#3b405a" d="M-39 5l8-9 18-2L-24 6l-6 1-5 6zm48-8 19-5-10 8-4 9z"/>
            <use href="#nw-pine" x="23" y="-23"/><use href="#nw-pine" x="31" y="-17"/>
            <path fill="#e3aa9d" d="M-31-3v-9h19v9Z"/><path fill="#47203c" d="M-35-11l7-7h14l6 7Z"/>
            <path stroke={lit ? '#ffef91' : '#453858'} strokeWidth="4" d="M-26-9v4m7-4v4"/>
          </g>
          <path d={`M-6 7h12l6 ${h-7}h-24Z`} fill="#f3dcc8"/>
          <path d={`M1 7h5l6 ${h-7}H3Z`} fill="#906d82"/>
          <path d="M-7 12H7l1 6H-8Z" fill="#cc5351"/>
          <path d="M-10 4h20v4h-20zm2-10 8-7 8 7zm7-6v-5h2v5" fill="#181b34"/>
          <rect x="-6" y="-6" width="12" height="10" fill={lit ? '#fff7be' : active ? '#72ffe5' : '#405575'} stroke="#19223f" strokeWidth="2"/>
          {lit && <g>
            <g transform={j === 2 ? 'scale(-1 1)' : undefined}>
              <path className={s.beam} d="M0-4L174-33v66L0 3Z" fill="url(#nw-ray)"/>
            </g>
            <circle r="32" fill="url(#nw-glow)"/>
          </g>}
          {active && <g>
            <path d="M-21-1h9m24 0h9" stroke="#7dffea" strokeWidth="2"/>
            {signal && <circle className={s.pulse} r="12" fill="none" stroke={signal === 'hit' ? '#fff39b' : '#ff8b88'} strokeWidth="2"/>}
          </g>}
        </g>;
      })}
      <g className={s.boat} style={{ transform: `translate(${route < 0 ? 328 : towers[route][0]}px,106px)` }}>
        <g className={s.rock}>
          <path d="M-48 6l39-4 24 3z" fill="#abe8ea"/>
          <path d="M-18-3l39-2-9 9h-25Z" fill="#ff985d"/>
          <path d="M-13-3v-8H3l5 7z" fill="#fff2c8"/>
          <path d="M-9-7h5m2 0h5M-6-11v-7" stroke="#1c3556" strokeWidth="2"/>
          <circle cx="-6" cy="-18" r="2" fill="#a1ffeb"/>
        </g>
      </g>
    </svg>
  );
}
