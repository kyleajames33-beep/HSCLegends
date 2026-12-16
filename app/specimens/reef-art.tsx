import { useId } from 'react';
import s from './reef.module.css';

const angles = (n:number) => Array.from({length:n},(_,i) => i*360/n);
const tones = [
  ['#ff9860','#ac3941','#ffe8a3'], ['#ffd98a','#b56444','#fff4cd'],
  ['#695685','#241e49','#ffbac4'], ['#e27e9c','#782e67','#ffcfaa'],
];

export function Animal({ kind, variant=0 }: { kind:number; variant?:number }) {
  const [base,edge,light] = tones[kind];
  const disc = kind===3;
  return <svg viewBox="-50 -50 100 100" aria-hidden="true" className={s.animal}>
    <ellipse cy="7" rx="32" ry="30" fill="#02122a" opacity=".34"/>
    <g transform={`rotate(${variant*29%71-35}) scale(${1-(variant%3)*.056})`}>
      {kind===0 && angles(5).map(a => <g key={a} transform={`rotate(${a})`}>
        <path d="M-14-13Q-9-22-4-40Q0-48 4-40Q10-21 14-13L0 5Z" fill={base}/>
        <path d="M-14-13Q-9-22-4-40Q0-48 4-40Q10-21 14-13" fill="none" stroke={edge} strokeWidth="3"/>
        <path d="M0-40L8-15 0-6Z" fill={edge} opacity=".47"/>
        <path d="M-2-34V-15" stroke={light} strokeLinecap="round" strokeDasharray="1 6" strokeWidth="3.6"/>
      </g>)}
      {kind===1 && <>
        <path d="M-20 33L-16 22Q-48-8-30-25L-17-33H17L31-24Q47-8 16 22L20 33Z" fill={base} stroke={edge} strokeWidth="4"/>
        {[-3,-2,-1,0,1,2,3].map(i => <g key={i} transform={`rotate(${i*12} 0 25)`}>
          <path d={`M0 25Q-9 -1 0 ${-34+2*i*i}Q11 -12 0 25`} fill={light} stroke={edge} strokeWidth="1.7"/>
        </g>)}
        <path d="M-18 26H18" stroke={edge} strokeWidth="4"/>
      </>}
      {kind===2 && <>
        {angles(32).map((a,i) => <path key={a} d={`M-4-17L0 ${i%2?-39:-47} 4-17Z`} transform={`rotate(${a})`} fill={edge} stroke="#caafd7" strokeWidth=".85"/>)}
        <circle r="24" fill={edge}/><circle cx="-3" cy="-3" r="19" fill={base}/>
        {angles(10).map(a => <circle key={a} transform={`rotate(${a})`} cy="-16" r="2.5" fill={light}/>)}
        <circle r="8" fill={edge}/>
      </>}
      {disc && angles(5).map(a => <g key={a} transform={`rotate(${a})`}>
        <path d="M0-5C-25-22 20-28-1-43" stroke={edge} strokeWidth="9" strokeLinecap="round" fill="none"/>
        <path d="M0-5C-25-22 20-28-1-43" stroke={base} strokeWidth="6" strokeLinecap="round" fill="none"/>
        <path d="M0-5C-25-22 20-28-1-43" stroke={light} strokeDasharray="2 5" strokeWidth="5" fill="none"/>
      </g>)}
      {(kind===0 || disc) && <>
        <circle r={disc?12:14} fill={base} stroke={disc?edge:base} strokeWidth="3"/>
        <circle r="7" fill={edge} stroke={light} strokeWidth="3" strokeDasharray="2 4"/>
      </>}
    </g>
  </svg>;
}

export function Habitat({ zone }: { zone:number }) {
  const id = useId();
  const tip = ['#123451','#fdef9f','#75e5ff'][zone];
  return <svg className={s.water} viewBox="0 0 480 306" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <g id={id+'fish'}>
        <path d="M-22-8L-19 2-23 10-8 3Q5 15 21 0Q6-14-8-2Z" fill={tip}/>
        <path d="M-6-4L-3 5M3-7L6 6" stroke="#f18d52" strokeWidth="4"/><circle cx="13" cy="-2" r="2" fill="#07243c"/>
      </g>
    </defs>
    <image href={'/art/field/'+['lagoon','kelp','ledge'][zone]+'.webp'} width="480" height="306" preserveAspectRatio="xMidYMid slice"/>
    <path d="M32 0H87L203 263H82ZM101 0H114L251 248H217ZM308 0H377L236 270H177ZM407 0H433L338 246H271Z" fill="#c4ffeb" opacity=".19" className={s.rays}/>
    <g className={s.school}>{[[92,39,1],[145,24,.62],[190,43,.78],[320,34,.9],[363,16,.55]].map(([x,y,k]) =>
      <use key={x} href={'#'+id+'fish'} transform={`translate(${x} ${y}) scale(${k})`}/>)}</g>
    {[0,1].map(side => <g key={side} transform={side?'translate(480 27) scale(-1 .95)':''}>
      {[0,1,2,3,4,5,6,7].map(i => (
        <g key={i} className={s.bubbles} style={{animationDelay:i*.12+'s'}}>
          <circle cx={20+27*(i%2)} cy={65+i*30} r={3+i%5} fill="#eeffff22" stroke="#ccffff" strokeWidth="1.5"/>
          <circle cx={19+27*(i%2)} cy={63+i*30} r="1.3" fill="white"/>
        </g>
      ))}
    </g>)}
  </svg>;
}
