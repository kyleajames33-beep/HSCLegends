import { districts, type District, type Lane } from '@/lib/skyline-run';
import s from './skyline.module.css';

function Drone({ shield }: { shield: boolean }) {
  return <g>
    {shield && <circle r="23" fill="#72e9ff" fillOpacity=".13" stroke="#aafcfa" strokeDasharray="8 3"/>}
    <path d="M-16-6L0 2 16-6M-7 3l-3 6M7 3l3 6" fill="none" stroke="#081e35" strokeWidth="3"/>
    {[-15,15].map(x => <g key={x} transform={`translate(${x} -7)`}>
      <ellipse className={s.rotor} rx="9" ry="1.5" fill="#bcf8ff"/>
      <rect x="-3" y="0" width="6" height="4" rx="1" fill="#fc9d41"/>
    </g>)}
    <path d="M-12-3Q0-10 12-3L7 5H-7Z" fill="#fff5d4" stroke="#0e2e42" strokeWidth="1.4"/>
    <rect x="-6" y="-3" width="15" height="5" rx="2.5" fill="#102239"/>
    <circle cx="5" cy="-.5" r="1.8" fill="#4fffe0"/>
    <path d="M-5 6H5V13H-5Z" fill="#ffbb55" stroke="#162334"/>
    <path d="M0 6v7" stroke="#82512f"/>
  </g>;
}

function Roof({ x, y, active, height }: { x: number; y: number; active: boolean; height: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d={`M-25 0h50v${height}h-50Z`} fill="#0d2037"/>
    <path d={`M12 0h13v${height}h-13Z`} fill="#091528"/>
    <path d="M-28 0h56v5h-56z" fill={active ? '#65ffe4' : '#7291ab'}/>
    <path d="M-23 2h46" stroke="#172945" strokeWidth="2" strokeDasharray="4 5"/>
    <path d="M-20 11h27m-27 9h27m-27 9h27m-27 9h27m-27 9h27m-27 9h27m-27 9h27m-27 9h27" stroke={active ? '#ffbc77' : '#47637f'} strokeDasharray="6 4" strokeWidth="4"/>
    <path d="M18 9v66" stroke="#355273" strokeWidth="2"/>
    {active && <path d="M-18 0l-10-32h56L18 0Z" fill="url(#sr-pad)"/>}
  </g>;
}

export default function Airspace({ district, leg, lane, shield = false, landed }: {
  district: District; leg: number; lane: Lane; shield?: boolean; landed?: boolean;
}) {
  const snow = district === 'summit';
  const rewards = districts[district].stops[leg];
  const endX = lane ? 318 : 226;
  const endY = lane ? 34 : 89;
  return <svg viewBox="0 0 360 142" aria-hidden="true" className={s.scene}>
    <defs>
      <linearGradient id="sr-sky" x2="0" y2="1">
        <stop stopColor={snow ? '#111737' : '#292657'}/>
        <stop offset=".52" stopColor={snow ? '#377696' : '#c16476'}/>
        <stop offset=".82" stopColor={snow ? '#9ff1d5' : '#ffb66e'}/>
        <stop offset="1" stopColor="#263455"/>
      </linearGradient>
      <linearGradient id="sr-pad" x2="0" y2="1"><stop stopColor="#69fff6" stopOpacity="0"/><stop offset="1" stopColor="#69fff6" stopOpacity=".45"/></linearGradient>
      <pattern id="sr-lights" width="11" height="13" patternUnits="userSpaceOnUse">
        <path d="M1 1h3m2 6h3" stroke="#ffd697" strokeWidth="2"/>
      </pattern>
      <linearGradient id="sr-aurora" x2="0" y2="1"><stop stopColor="#4effa4" stopOpacity="0"/><stop offset="1" stopColor="#5effd3" stopOpacity=".74"/></linearGradient>
    </defs>
    <rect width="360" height="142" fill="url(#sr-sky)"/>
    {Array.from({length:40},(_,i) => <circle key={i} cx={i*83%360} cy={i*i*13%66} r={i%4 ? .5 : 1} fill="#ffeecf"/>)}
    <g transform={`translate(${170-leg*10} 38)`}>
      <circle r="31" fill="#ffdbad" opacity=".16"/>
      <circle r="22" fill={snow ? '#d1faff' : '#ffe6ac'}/>
    </g>
    {snow ? <>
      <path d="M0 0H360V24Q305 8 200 41T0 30Z" fill="url(#sr-aurora)"/>
      <path d="M0 82L78 28 140 83 200 41 279 85 335 32 360 53V127H0Z" fill="#42597d"/>
      <path d="M38 56L78 28 113 60 86 47 89 56 75 42 62 52 63 45ZM170 62L200 41 235 61 202 52 191 59 194 52ZM307 59L335 32 360 53 333 43 330 54 326 49Z" fill="#dbeeff"/>
      <path d="M0 72L78 92 149 62 250 100 360 62V142H0Z" fill="#213d56"/>
    </> : <>
      <path d="M9 27l93-4 38 5zm89 19 84-4 63 5zm155-13 47-3 48 4z" fill="#ffcba0" opacity=".5"/>
      <path d="M0 99L39 67 70 84 93 62 130 93 190 75 243 95 333 57 360 75V142H0Z" fill="#644766"/>
      <path d="M0 115H360V142H0Z" fill="#344c6a"/>
      <path d="M65 120h154m-168 6h89m-27 6h83" stroke="#ffb675" strokeDasharray="11 4 3 7"/>
    </>}
    <g transform={`translate(${-leg*18} 0)`}>
      {Array.from({length:26},(_,i) => {
        const y = (snow ? 86 : 58) + (i * 37 % (snow ? 24 : 49));
        return <g key={i} transform={`translate(${i*20} ${y})`}>
          <rect width="19" height={116-y} fill={i%2 ? '#253454' : '#1b2945'}/>
          <rect x="2" y="3" width="14" height={111-y} fill="url(#sr-lights)" opacity={i%3 ? .36 : .75}/>
          {i%4 === 1 && <path d="M4 0v-4h8v4M8-4v-12" stroke="#263654" strokeWidth="2"/>}
        </g>;
      })}
    </g>
    <path d="M0 134H360" stroke="#0b1b30" strokeWidth="5"/>
    <path d="M0 131H360" stroke="#9caccb" strokeWidth="1"/>
    <g className={s.train} key={leg}>
      <path d="M0 131v-9h75l10 9Z" fill="#d1dfe3"/>
      <path d="M4 126h73" stroke="#283f67" strokeWidth="4" strokeDasharray="6 2"/>
      <path d="M0 130h79" stroke="#ff935f" strokeWidth="2"/>
    </g>
    <Roof x={40} y={101} active={false} height={41}/>
    <Roof x={226} y={106} active={lane===0} height={36}/>
    <Roof x={318} y={51} active={lane===1} height={91}/>
    <path d={`M40 84L${endX} ${endY}`} fill="none" stroke="#17283f" strokeWidth="3"/>
    <path d={`M40 84L${endX} ${endY}`} fill="none" stroke="#8fffe6" strokeWidth="2" strokeDasharray="6 5"/>
    {rewards?.map((reward, j) => (
      <g key={j} transform={j ? 'translate(318 33)' : 'translate(226 88)'} opacity={j === lane ? 1 : .8}>
        <g className={j === lane && landed !== undefined ? landed ? s.collect : s.fade : undefined}>
          {reward === 'charge' ? <>
            <rect x="-8" y="-10" width="16" height="21" rx="3" fill="#0e343d" stroke="#99fceb" strokeWidth="2"/>
            <path d="M1-8L-5 1H0L-1 8 5-2H1Z" fill="#99fceb"/>
          </> : reward === 'dock' ? <>
            <rect x="-10" y="-10" width="20" height="20" rx="3" fill="#223562" stroke="#a5b9ff" strokeWidth="2"/>
            <circle r="6" fill="#111e31" stroke="#dce5ff" strokeWidth="2"/>
            <path d="M0-5V5M-4 0H4" stroke="#dce5ff" strokeWidth="2"/>
          </> : <>
            <path d="M-11-4L-6-10H6L11-4 0 10Z" fill="#ffc75e" stroke="#ffe9ad" strokeWidth="1.5"/>
            <path d="M-11-4H11L0 10 4-4 0-10-4-4 0 10Z" fill="#de812d"/>
            <path d="M-6-10H0L-4-4H-11Z" fill="#fff5cd"/>
          </>}
        </g>
      </g>
    ))}
    <g style={{ transform: landed === undefined ? 'translate(40px,84px)' : `translate(${endX}px,${endY}px)` }} className={s.flight}>
      <g className={landed === undefined ? undefined : landed ? s.lift : s.dip}>
        <Drone shield={shield}/>
      </g>
      {landed !== undefined && <circle r="17" stroke={landed ? '#ffeb91' : '#ff8d7e'} strokeWidth="2" fill="none" className={s.echo}/>}
    </g>
  </svg>;
}
