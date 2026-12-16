import { useId } from 'react';
import type { Turn } from '@/lib/eclipse';
import s from './eclipse.module.css';

const skies = [
  ['#231847','#bc5262','#ffcc84','#633453','#341f46','#ffd688'],
  ['#190e43','#674cc9','#ffa28a','#46367e','#241950','#f4c0ff'],
  ['#091738','#177b9b','#affed7','#235580','#102955','#92fffa'],
];

export default function Sky({ site, last }: { site:number; last?:Turn }) {
  const id = useId();
  const [night,dusk,sun,far,near,rim] = skies[site];
  const mirror = last?.move === 'Mirror';
  const nova = last?.move === 'Nova';
  const down = last?.next.core === 0;
  const shipDown = last?.next.hull === 0;
  const returned = mirror || !!last?.hit;
  return <svg className={s.sky} aria-hidden="true" viewBox="0 0 540 200">
    <defs>
      <linearGradient id={id+'sky'} x2="0" y2="1">
        <stop stopColor={night}/><stop offset=".57" stopColor={dusk}/><stop offset=".85" stopColor={sun}/><stop offset="1" stopColor={far}/>
      </linearGradient>
      <radialGradient id={id+'halo'}>
        <stop stopColor={sun}/><stop offset=".54" stopColor={sun} stopOpacity=".7"/><stop offset="1" stopColor={sun} stopOpacity="0"/>
      </radialGradient>
      <g id={id+'rock'}>
        <path d="M-55 0L-32-5 32-4 52 0 30 15 19 40 5 51-2 69-14 32-34 29Z" fill={near}/>
        <path d="M-55 0L-14 8-2 69-14 32-34 29Z" fill={far}/>
        <path d="M-55 0L-32-5 32-4 52 0 0 4Z" fill={rim}/>
        <path d="M9 14L30 7 14 25 8 46Z" fill={night}/>
        <path d="M-25-3V-29L-18-33V-3M-4-3V-43L0-54 5-43V-3M18-3V-24H24V-3" fill={near}/>
        <path d="M-25-29L-18-33M-4-43L0-54 5-43M18-24H24" stroke={rim} strokeWidth="2"/>
      </g>
    </defs>
    <rect width="540" height="200" fill={`url(#${id}sky)`}/>
    {Array.from({length:64},(_,i) => <circle key={i} cx={i*163%540} cy={i*i*43%110} r={i%6 ? .7 : 1.4} fill="#fffaeb" opacity=".7"/>)}
    {site===2 && <g className={s.aurora} fill="none" stroke="#66ffdc">
      {Array.from({length:16},(_,i) => <path key={i} transform={`translate(0 ${i*2})`}
        d="M-30 7Q75 80 124 31T236 4T375 14T580 0" strokeWidth="3" opacity={.022*i}/>)}
    </g>}
    <circle cx="264" cy="102" r="99" fill={`url(#${id}halo)`}/>
    <circle cx="264" cy="102" r="47" fill={sun}/>
    <circle cx={249+site*7} cy="98" r="44" fill={night} opacity=".92"/>
    <g stroke={rim} fill="none" opacity=".48" transform="rotate(-16 264 102)">
      <ellipse cx="264" cy="102" rx="103" ry="14"/><circle cx="264" cy="102" r="61" strokeDasharray="1 5" strokeWidth="4"/>
    </g>
    <g className={s.mist} fill="#fff0dc" opacity=".23">
      <path d="M-32 60L5 52 46 56 58 53 104 60ZM139 104L183 96 209 98 240 106ZM331 40L390 34 410 26 472 39ZM265 127L325 112 367 120 433 125Z"/>
    </g>
    {[far,near,night].map((colour,i) => <path key={colour} fill={colour}
      d={`M0 200${Array.from({length:31},(_,j) => ' L'+j*18+' '+(156+i*22-(j*37+i*7+site*5)%31-Math.abs(15-j)*2)).join('')}V200Z`}/>)}
    {[[14,105,.86],[176,144,.55],[355,145,.38],[524,108,.92],[96,177,1.27],[447,178,1.25]].map(([x,y,k]) =>
      <use key={x} href={'#'+id+'rock'} transform={`translate(${x} ${y}) scale(${k})`}/>)}
    {site===1 && [[46,150,1],[68,171,.55],[294,173,.74],[314,179,.48],[498,135,.66]].map(([x,y,k]) =>
      <g key={x} transform={`translate(${x} ${y}) scale(${k}) rotate(12)`}>
        <path d="M-11 4L0-36 11 0 0 25Z" fill="#bf82ff" stroke="#ffdcee"/>
        <path d="M-11 4L0-36 0-3 11 0 0 25 0-3Z" fill="#804dc7"/>
        <path d="M0-36L11 0 0-3Z" fill="#ffe6ff"/>
      </g>)}
    {site===0 && <path d="M143 55q6-2 12 4 4-7 12-7m-1-10q4-1 8 3 2-6 9-5m0 22q7-3 11 2 3-5 8-6" stroke={night} fill="none" strokeWidth="2"/>}
    <g className={shipDown ? s.fall : undefined} transform={shipDown ? 'translate(103 135) rotate(22)' : 'translate(103 85)'}>
      <g className={last?.hit ? s.shake : last?.damage ? s.thrust : s.float}>
        <path d="M-39 3L-54-28-25-13M-40 0L-54 21-25 11" fill="#147794" stroke="#a6f5ff" strokeWidth="2"/>
        <path d="M-27 7L-15 27H15L30 6M-5 7V28" stroke="#ffdb9e" strokeWidth="2" fill="none"/>
        <path d="M-47-3Q-29-44 28-23Q41-18 52-3Q10 29-38 7Z" fill="#45c9c6" stroke="#101e35" strokeWidth="3"/>
        <path d="M-45-3Q1 5 52-3Q8 26-38 7Z" fill="#126586"/>
        <path d="M-38-12Q4-38 44-9Q7-21-38-12" fill="#ddfff3"/>
        <path d="M-21-24Q-33-7-18 12M13-27Q25-9 15 12M-44-3H48" fill="none" stroke="#ffdb8a" strokeWidth="3"/>
        <path d="M-27 21H34L19 34H-13Z" fill="#17293b" stroke="#fcc775" strokeWidth="2"/>
        {[-10,0,10].map(x => <circle key={x} cx={x} cy="27" r="2" fill="#aafff2"/>)}
      </g>
    </g>
    <g className={down ? (mirror ? s.reflectedFall : s.collapse) : undefined} transform={down ? 'translate(427 144) scale(.64)' : 'translate(427 85)'}>
      <g className={last?.damage ? s.impact : s.float}>
        <circle r="43" fill={night} stroke="#fdc18e" strokeWidth="3"/>
        <g className={s.spin}>
          {Array.from({length:8},(_,i) => <g key={i} transform={`rotate(${i*45})`}>
            <path d="M-13-37L0-61 13-37 0-28Z" fill={far} stroke={rim} strokeWidth="2"/>
            <path d="M0-58L11-38 0-31Z" fill={rim}/>
          </g>)}
        </g>
        <circle r="27" fill={down ? near : '#ee586a'} stroke="#ffd390" strokeWidth="3"/>
        <path d="M-23 0Q0-28 23 0Q0 28-23 0" fill={down ? night : '#fff2b2'}/>
        <path d="M0-15L8 0 0 15-8 0Z" fill={night}/>
      </g>
    </g>
    {returned && <path className={s.wave} d={mirror ? 'M381 85H174' : 'M381 85H120'} stroke="#ff765a" strokeWidth="10" strokeLinecap="round"/>}
    {mirror && <path className={s.guard} d="M152 33Q198 85 152 137Q115 85 152 33Z" fill="#41ffea77" stroke="#c8ffef" strokeWidth="5"/>}
    {!!last?.damage && <g className={mirror ? s.reflect : s.beam}>
      <path d="M156 85H420" stroke={nova?'#ffd857':'#35f1ed'} strokeWidth={nova?22:10}/>
      <path d="M156 85H420" stroke="white" strokeWidth={nova?8:3}/>
    </g>}
  </svg>;
}
