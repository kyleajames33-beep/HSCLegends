import { memo, useId } from 'react';
import css from './orbit.module.css';

const worlds = [
  { sky:'earth', craft:'survey', plume:'#59eaff' },
  { sky:'lunar', craft:'ice', plume:'#bb9aff' },
  { sky:'giant', craft:'nova', plume:'#ffb855' },
];

export function missionCover(i:number) {
  return 'linear-gradient(90deg,#091532f5,#091532dc 55%,#09153252), center / cover url(/art/transit/'+worlds[i].sky+'.webp)';
}

type OrbitProps = {
  mission?:number; progress?:number; filled?:number; cells?:number;
  state?:'idle'|'right'|'wrong'; compact?:boolean;
};

export const Orbit = memo(function Orbit({ mission, progress=0, filled=0, cells=6, state='idle', compact=false }:OrbitProps) {
  const id = useId();
  // Recall traverses the system. Formula missions keep their assigned craft and destination.
  const {sky,craft,plume} = worlds[mission ?? Math.min(2,Math.floor(progress/2))];
  return <svg viewBox="0 0 680 226" className={compact ? css.compact : css.scene} aria-hidden="true">
    <defs>
      <linearGradient id={id}>
        <stop stopColor={plume} stopOpacity="0"/><stop offset=".7" stopColor={plume}/><stop offset="1" stopColor="white"/>
      </linearGradient>
    </defs>
    <image key={sky} className={css.view} href={'/art/transit/'+sky+'.webp'} width="680" height="226" preserveAspectRatio="xMidYMid slice"/>
    <g className={css.stars}>
      {[42,174,362,483,628].map((x,i)=><path key={x} transform={'translate('+x+' '+(24+i*47%112)+')'}
        d="M-6 0H6M0-6V6" stroke="#cbf1ff" strokeWidth="2"/>)}
    </g>
    <g className={css.position} style={{transform:'translate('+(161+progress*54)+'px,'+(97-15*Math.sin(progress*Math.PI/6))+'px)'}}>
      <g key={progress+'-'+state} className={css[state]}>
        {state==='right' && <g className={css.pulse} fill="none" stroke={plume} strokeWidth="4" opacity="0">
          <ellipse rx="25" ry="62"/><ellipse rx="32" ry="70"/>
        </g>}
        <g className={css.flame}>
          <path d="M-109-13Q-152-19-240 0Q-149 21-109 13Z" fill={'url(#'+id+')'}/>
          <path d="M-109-7-177 0-109 7Z" fill="#e5ffff"/>
        </g>
        <image className={css.ship} href={'/art/transit/'+craft+'.webp'} x="-121" y="-63" width="242" height="126"/>
        {state==='wrong' && <path className={css.fault} d="M-115 5l-42 15m38-11-18 26m24-20-5 24" stroke="#ff9f55" strokeWidth="5"/>}
      </g>
    </g>
    <g transform="translate(340 201)">
      <rect x={-cells*19-10} y="-20" width={cells*38+20} height="40" rx="20" fill="#031328" stroke="#b6dafa" strokeWidth="2"/>
      {Array.from({length:cells},(_,i)=>
        <g key={i} transform={'translate('+((i-(cells-1)/2)*38)+' 0)'}>
          <path d="M0-12 14 0 0 12-14 0Z" fill={i<filled?'#70ffe4':'#172f4b'} stroke={i<filled?'#d8ffff':'#8ba9c3'} strokeWidth="2"/>
          {i<filled && <path className={css.charge} d="M0-12 14 0 0 12-14 0Z" fill="none" stroke="#a6ffec" strokeWidth="2" opacity="0"/>}
        </g>)}
    </g>
  </svg>;
});
