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

const palettes = [
  ['#7ae8da','#207f9e','#073552','#e07161','#ffe498'],
  ['#95dbb3','#176e6c','#0c3341','#73ad50','#efde73'],
  ['#a594ed','#3964a5','#15274e','#d15793','#ffad91'],
];

export function Habitat({ zone }: { zone:number }) {
  const id = useId();
  const [sky,water,deep,coral,tip] = palettes[zone];
  return <svg className={s.water} viewBox="0 0 480 306" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id={id+'sea'} x2="0" y2="1">
        <stop stopColor={sky}/><stop offset=".38" stopColor={water}/><stop offset="1" stopColor={deep}/>
      </linearGradient>
      <g id={id+'branch'} strokeLinecap="round" fill="none">
        <path d="M0 3L-4-32 6-54 3-81M-4-28L-20-42-24-62M-21-46L-33-50M6-54L20-62 24-84M19-62L33-69M5-65L-9-74-12-89" stroke={coral} strokeWidth="8"/>
        <path d="M-24-57L-24-62M3-78V-81M24-80V-84M33-69H32M-12-89V-85M-32-50H-33" stroke={tip} strokeWidth="7"/>
      </g>
      <path id={id+'weed'} d="M0 0Q-28-27-10-57T-18-126Q11-106 5-80T6-35Q20-15 0 0" fill={zone===1?'#8eb545':'#3bb292'}/>
      <g id={id+'fish'}>
        <path d="M-22-8L-19 2-23 10-8 3Q5 15 21 0Q6-14-8-2Z" fill={tip}/>
        <path d="M-6-4L-3 5M3-7L6 6" stroke={coral} strokeWidth="4"/><circle cx="13" cy="-2" r="2" fill={deep}/>
      </g>
    </defs>
    <rect width="480" height="306" fill={`url(#${id}sea)`}/>
    <path d="M32 0H87L203 263H82ZM101 0H114L251 248H217ZM308 0H377L236 270H177ZM407 0H433L338 246H271Z" fill="#c4ffeb" opacity=".19" className={s.rays}/>
    <path d="M0 0H480V12Q428 4 370 12T237 10T126 13T0 10Z" fill="#e2fffb" opacity=".44"/>
    <g className={s.school}>{[[92,39,1],[145,24,.62],[190,43,.78],[320,34,.9],[363,16,.55]].map(([x,y,k]) =>
      <use key={x} href={'#'+id+'fish'} transform={`translate(${x} ${y}) scale(${k})`}/>)}</g>
    <path d="M0 84L35 110 80 209 115 227 221 208 318 239 401 190 423 137 480 77V306H0Z" fill={deep} opacity=".6"/>
    <path d="M0 207Q102 214 176 244T335 250T480 204V306H0Z" fill={water}/>
    {Array.from({length:65},(_,i) => <ellipse key={i} cx={i*131%480} cy={266+i*i*7%41} rx={2+i%6} ry={1+i%3} fill={i%2?sky:deep} opacity=".59"/>)}
    {[0,1].map(side => <g key={side} transform={side?'translate(480 27) scale(-1 .95)':''}>
      <path d="M0 134L22 147 27 186 50 210 35 259 77 274 103 306H0Z" fill={deep}/>
      {[0,1,2,3].map(i => <use href={'#'+id+'weed'} key={i} transform={`translate(${10+i*11} ${183+i*28}) rotate(${i*9-5}) scale(.8 ${zone===1?1.4:.74})`} opacity={.65+i*.1}/>)}
      <use href={'#'+id+'branch'} transform="translate(23 273) scale(1.13 1.4)"/>
      <use href={'#'+id+'branch'} transform="translate(73 308) rotate(25) scale(.78)"/>
      {[[19,116,8],[34,88,5],[20,70,3],[47,65,7]].map(([x,y,r]) => <circle key={x} cx={x} cy={y} r={r} fill="#eeffff22" stroke="#ccffff" strokeWidth="1.6" className={s.bubbles}/>)}
    </g>)}
  </svg>;
}
