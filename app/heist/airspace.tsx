import { districts, type District, type Lane } from '@/lib/skyline-run';
import s from './skyline.module.css';

function Drone({ shield }: { shield: boolean }) {
  return <g>
    {shield && <g className={s.field}>
      <circle r="24" fill="#3af1ff" fillOpacity=".19" stroke="#c1ffff" strokeWidth="1.4"/>
      <circle r="21.5" fill="none" stroke="#96fffa" strokeDasharray="8 3"/>
    </g>}
    <path d="M-16-6L0 2 16-6M-7 3l-3 6M7 3l3 6" fill="none" stroke="#081e35" strokeWidth="3"/>
    {[-15,15].map(x => <g key={x} transform={`translate(${x} -7)`}>
      <path d="M-2 3H2L5 19H-5Z" fill="url(#sr-jet)" className={s.jet}/>
      <ellipse rx="10" ry="2.2" fill="#0b1930" stroke="#aaf9ff" strokeWidth=".6"/>
      <ellipse className={s.rotor} rx="9" ry="1.5" fill="#bcf8ff"/>
      <rect x="-3" y="0" width="6" height="4" rx="1" fill="#fc9d41"/>
    </g>)}
    <path d="M-12-3Q0-10 12-3L7 5H-7Z" fill="#fff5d4" stroke="#0e2e42" strokeWidth="1.4"/>
    <rect x="-6" y="-3" width="15" height="5" rx="2.5" fill="#102239"/>
    <circle cx="5" cy="-.5" r="1.8" fill="#4fffe0"/>
    <path d="M-10 1L-7 5H7L9 2" fill="#ff8549"/>
    <g className={s.sling}>
      <path d="M-4 4L-6 8H6L4 4" fill="none" stroke="#102235" strokeWidth="1.5"/>
      <rect x="-6" y="7" width="12" height="8" rx="1.5" fill="#ffba52" stroke="#162334" strokeWidth="1.5"/>
      <path d="M-4 9H4M0 8V14" stroke="#fff7c1" strokeWidth="1.6"/>
    </g>
  </g>;
}

function Roof({ x, y, active, height }: { x: number; y: number; active: boolean; height: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect x="-23" width="46" height={height} fill="url(#sr-steel)"/>
    <rect x="-19" y="8" width="30" height={height-8} fill="url(#sr-lights)"/>
    <path d={`M15 6v${height}M19 6v${height}`} stroke="#11172a" strokeWidth="2"/>
    <path d="M-28 0H28L22 6H-22Z" fill="#101525" stroke="#506079"/>
    <path d="M-28 0H28" stroke={active ? '#8effea' : '#adbdce'} strokeWidth="2.5"/>
    <path d="M-19 3H19" stroke="#ffb65d" strokeDasharray="3 4" strokeWidth="1.4"/>
    <path d="M-25 -4v4M25 -4v4" stroke="#101525" strokeWidth="3"/>
    <path d="M-25 -5v2M25 -5v2" stroke={active?'#aaffef':'#ff876c'} strokeWidth="2"/>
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
      <linearGradient id="sr-jet" x2="0" y2="1">
        <stop stopColor="white"/><stop offset=".25" stopColor="#64eeff"/><stop offset="1" stopColor="#06e7ff" stopOpacity="0"/>
      </linearGradient>
      <linearGradient id="sr-pad" x2="0" y2="1"><stop stopColor="#69fff6" stopOpacity="0"/><stop offset="1" stopColor="#69fff6" stopOpacity=".52"/></linearGradient>
      <linearGradient id="sr-steel">
        <stop stopColor="#594652"/><stop offset=".07" stopColor="#1d293f"/><stop offset=".73" stopColor="#162338"/>
        <stop offset=".74" stopColor="#36465e"/><stop offset=".82" stopColor="#0c1326"/><stop offset="1" stopColor="#273249"/>
      </linearGradient>
      <pattern id="sr-lights" width="15" height="16" patternUnits="userSpaceOnUse">
        <path d="M0 3H14M0 11H14" stroke="#030e1b" strokeWidth="6"/>
        <path d="M1 2H9M7 10H14" stroke={snow?'#86d3ff':'#ffbd7d'} strokeWidth="2.5"/>
        <path d="M11 2H14M1 10H5" stroke="#5b6c93" strokeWidth="2.5"/>
      </pattern>
      <linearGradient id="sr-shade" x2="0" y2="1">
        <stop stopColor="#080e29" stopOpacity="0"/><stop offset="1" stopColor="#07142b" stopOpacity=".75"/>
      </linearGradient>
    </defs>
    <rect width="360" height="142" fill={snow?'#1a3d5b':'#723b5a'}/>
    <g className={landed===undefined ? undefined : s.pan}>
      <image href={`/art/heist/${district}.webp`} x={-leg*7} width="426" height="142"/>
      <rect width="426" y="50" height="92" fill="url(#sr-shade)"/>
    </g>
    {snow ? <g className={s.snow}>
      {Array.from({length:54},(_,i)=><circle key={i} cx={i*73%400} cy={i*i*11%210-65} r={i%3?.7:1.2} fill="#e1faff" opacity=".75"/>)}
    </g> : <g className={s.ferry}>
      <path d="M-18 0H17L12 4H-14Z" fill="#101d36"/>
      <path d="M-12 -1H11L8 -5H-9Z" fill="#ffc986"/>
      <path d="M-8 -3H7" stroke="#20283c" strokeWidth="2" strokeDasharray="3 1"/>
      <path d="M-53 4H-11M-36 6H3" stroke="#ffcf9a" opacity=".6"/>
    </g>}
    <g className={landed===undefined ? undefined : s.rail}>
      <path d="M0 137H420" stroke="#0b1b30" strokeWidth="6"/>
      <path d="M0 134H420" stroke="#9caccb"/>
      <path d="M0 137H420" stroke="#fca766" strokeDasharray="1 24"/>
      <g className={s.train}>
        <path d="M0 133v-9h75l10 9Z" fill="#d1dfe3"/>
        <path d="M4 128h73" stroke="#283f67" strokeWidth="4" strokeDasharray="6 2"/>
        <path d="M0 132h79" stroke="#ff935f" strokeWidth="2"/>
      </g>
    </g>
    <Roof x={40} y={101} active={false} height={41}/>
    <Roof x={226} y={106} active={lane===0} height={36}/>
    <Roof x={318} y={51} active={lane===1} height={91}/>
    <path d={`M40 84L${endX} ${endY}`} fill="none" stroke="#17283f" strokeWidth="3"/>
    <path key={lane} className={s.course} d={`M40 84L${endX} ${endY}`} fill="none" stroke="#8fffe6" strokeWidth="2" strokeDasharray="6 5"/>
    {rewards?.map((reward, j) => (
      <g key={j} transform={j ? 'translate(318 33)' : 'translate(226 88)'} opacity={j === lane ? 1 : .85}>
        <g className={j === lane && landed !== undefined ? landed ? s.collect : s.fade : undefined}>
          <circle r="14" fill="#061a31" fillOpacity=".85" stroke={j===lane?'#85ffdd':'#b4bee5'}/>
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
      <g className={landed === undefined ? s.hover : landed ? s.lift : s.dip}>
        <Drone shield={shield}/>
      </g>
      {landed !== undefined && <g stroke={landed ? '#ffec99' : shield ? '#72faff' : '#ff917b'}>
        <circle r="16" strokeWidth="2" fill="none" className={s.echo}/>
        {Array.from({length:10},(_,i) => <g key={i} transform={`rotate(${i*36})`}>
          <path className={s.spark} d={i%2?'M0 -14v-5':'M0 -12v-9'} strokeWidth="2" strokeLinecap="round"/>
        </g>)}
      </g>}
    </g>
  </svg>;
}
