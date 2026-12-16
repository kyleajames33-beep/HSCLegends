import { useId } from 'react';
import type { Receipt } from '@/lib/summit-pact';
import s from './summit.module.css';

const colours = [
  ['#432960','#f17470','#ffdb8c','#a04f66','#562e56','#2c2041','#ffc893'],
  ['#1e417b','#4fadda','#e9ffff','#5490bd','#235181','#10294d','#dbfcff'],
  ['#071439','#1a516c','#84cfc0','#376390','#23385e','#101938','#97e9e1'],
];

// A row is one load. Each crate is half, so a split, a sweep and a
// double are visible even with motion turned off.
function Freight({ double, whole }: { double:boolean; whole:boolean }) {
  return (double ? [-11,11] : [0]).map(y => (whole ? [-11,11] : [0]).map(x =>
    <g key={x+','+y} transform={`translate(${x} ${y})`}>
      <rect x="-10" y="-10" width="20" height="20" fill="#ffbf4b" stroke="#713832" strokeWidth="2" rx="2"/>
      <path d="M-8-6H8M0-10V10" stroke="#fff1ac" strokeWidth="4"/>
    </g>
  ));
}

function Cabin({ rival, delivery }: { rival:boolean; delivery?:Receipt }) {
  const paint = rival?'#ff9968':'#58f5d1';
  const takes = !!delivery && (rival ? delivery.move==='Share' : delivery.shared);
  const whole = takes && (rival ? !delivery.shared : delivery.move==='Steal');
  return <g transform={rival?'translate(432 67) scale(-1 1)':'translate(108 67)'}>
    <g className={delivery ? s.travel : undefined}>
      <g className={delivery ? s.swing : undefined}>
        <path d="M0 0V12L-6 19V25" stroke="#101b34" strokeWidth="6" fill="none"/>
        <path d="M-22 22H22L31 36V64L21 76H-21L-31 64V36Z" fill={paint} stroke="#101b34" strokeWidth="4"/>
        <path d="M-25 49V36L-19 29H19L25 36V49Z" fill="#102742"/>
        <path d="M-25 49L-8 29H1L-16 49ZM4 49L21 32 24 36 12 49Z" fill="#8de4ff" opacity=".46"/>
        <path d="M0 28V49" stroke={paint} strokeWidth="4"/>
        <path d="M-29 63L-21 73H21L29 63" fill="#102742" opacity=".34"/>
        <path d="M-19 55H18" stroke="#fff" opacity=".64" strokeWidth="3" strokeLinecap="round"/>
        <circle r="6" fill="#f6c16d" stroke="#101b34" strokeWidth="3"/>
        {takes && <g className={s.collect}>
          <g transform={delivery.double?'translate(0 50) scale(.87)':'translate(0 60)'}>
            <Freight double={delivery.double} whole={whole}/>
          </g>
        </g>}
      </g>
    </g>
  </g>;
}

export default function Scene({ site, leg, delivery, double=false }: {
  site:number; leg:number; delivery?:Receipt; double?:boolean;
}) {
  const id = useId();
  const [sky,air,horizon,rock,ridge,shade,ice] = colours[site];
  const lost = delivery && !delivery.shared && delivery.move==='Steal';
  return <svg viewBox="0 0 540 228" className={s.scene} aria-hidden="true">
    <defs>
      <linearGradient id={id+'air'} x2="0" y2="1">
        <stop stopColor={sky}/><stop offset=".43" stopColor={air}/><stop offset=".69" stopColor={horizon}/>
      </linearGradient>
      <linearGradient id={id+'water'} x2="0" y2="1">
        <stop stopColor={horizon}/><stop offset="1" stopColor={ridge}/>
      </linearGradient>
      <g id={id+'peak'}>
        <path d="M-146 122L-76 58-58 64-8 0 9 9 23 35 35 28 72 80 91 69 147 122Z" fill={rock}/>
        <path d="M-8 0L9 9 23 35 35 28 72 80 91 69 147 122 65 109 8 51 31 99-19 68Z" fill={ridge}/>
        <path d="M-58 64L-8 0 9 9 23 35 35 28 54 55 32 42 16 56-6 24-24 55-23 41Z" fill={ice}/>
        <path d="M-8 0L9 9 23 35 35 28 30 41 16 56-6 24Z" fill={horizon} opacity=".7"/>
      </g>
      <g id={id+'pine'}>
        <path d="M-3 4V-11H-17L-7-28H-13L-5-44H-9L0-68 10-44H6L14-28H8L18-11H3V4Z" fill={shade}/>
        <path d="M0-68L-9-44-5-44-13-28-7-28-17-11 2-20-4-20 0-39-4-38Z" fill={rock} opacity=".8"/>
        {site===1 && <path d="M-12-26L-5-39 2-32 8-36 13-27 2-30Z" fill={ice}/>}
      </g>
      <g id={id+'tower'}>
        <path d="M-19 123L-4 0H4L20 123M-11 53L17 95H-15L10 53H-11" fill="none" stroke={shade} strokeWidth="6"/>
        <path d="M-17-2H17V6H-17Z" fill="#121e32"/>
        <path d="M0 0V-22L19-18 1-13" stroke="#f8c891" strokeWidth="3" fill="#f98352"/>
        <path d="M-43 104L-14 80 18 104V138H-43Z" fill={ridge} stroke={shade} strokeWidth="3"/>
        <path d="M-48 106L-14 79 24 106" stroke={ice} strokeWidth="6" fill="none"/>
        <path d="M-37 116H13" stroke="#ffda8e" strokeWidth="10" strokeDasharray="7 4"/>
      </g>
    </defs>
    <rect width="540" height="228" fill={`url(#${id}air)`}/>
    {site===2 && <>
      {Array.from({length:54},(_,i) => <circle key={i} cx={i*173%540} cy={i*i*13%106} r={i%5?.85:1.5} fill="white"/>)}
      <g className={s.aurora} fill="none" stroke="#6fffc4" strokeWidth="3">
        {Array.from({length:14},(_,i)=><path key={i} opacity={i*.022} transform={`translate(0 ${i*2})`} d="M-40 8Q90 59 138 14T253 3T392 15T580 14"/>)}
      </g>
    </>}
    <g transform={`translate(${202+leg*44} ${[58,40,35,59][leg]})`}>
      <circle r="49" fill={horizon} opacity=".17"/><circle r="32" fill={horizon} opacity=".36"/><circle r="24" fill="#fff5ca"/>
      {site===2 && <circle r="22" cx="8" cy="-7" fill="#193855"/>}
    </g>
    <g fill="#fff8e6" opacity=".38" className={s.clouds}>
      <path d="M-50 49H168L119 40 68 42 30 28ZM260 52H435L369 41 331 45 325 40ZM384 22H576L477 7 443 17Z"/>
    </g>
    <use href={'#'+id+'peak'} transform="translate(174 40) scale(1.2 1)"/>
    <use href={'#'+id+'peak'} transform="translate(391 26) scale(-1.2 1.15)"/>
    <use href={'#'+id+'peak'} transform="translate(263 96) scale(.62 .52)"/>
    <path d="M0 69L82 89 123 127 196 134 246 164 322 139 382 132 485 80 540 84V191H0Z" fill={ridge}/>
    <path d="M142 228L245 155H305L411 228Z" fill={`url(#${id}water)`}/>
    {Array.from({length:20},(_,i)=><path key={i} d={`M${216+i*13%90} ${162+i*3}h${4+i*17%28}`} stroke={ice} opacity=".52" strokeWidth="2"/>)}
    {[0,1].map(i => <g key={i} transform={i?'translate(540 0) scale(-1 1)':''}>
      <path d="M0 151L82 169 143 165 221 197 251 228H0Z" fill={shade}/>
      <path d="M0 161L97 174 130 169 180 186 115 182 87 205 62 186Z" fill={rock}/>
      <use href={'#'+id+'tower'} transform="translate(48 52)"/>
      {[[-1,169,1.32],[78,184,.55],[124,193,.5],[151,188,.8],[188,211,.59],[209,216,.38],[34,238,1.1],[96,245,1]].map(([x,y,k])=>
        <use key={x} href={'#'+id+'pine'} transform={`translate(${x} ${y}) scale(${k})`}/>)}
    </g>)}
    <path d="M48 52Q270 116 492 52M48 45Q270 109 492 45" stroke="#111b32" strokeWidth="3" fill="none"/>
    <g key={delivery?'return':'ready'}>
      <Cabin rival={false} delivery={delivery}/><Cabin rival delivery={delivery}/>
      <g transform="translate(270 122)">
        <g className={delivery ? lost?s.lost:s.transfer : undefined}>
          <path d="M0-38V-8" stroke="#102742" strokeWidth="3"/>
          <Freight double={double} whole/>
        </g>
      </g>
    </g>
    {site===1 && <g className={s.snow}>
      {Array.from({length:60},(_,i)=><circle key={i} r={i%2?1.3:2} fill="#fff" opacity=".75" cx={i*89%540} cy={i*i*7%258-30}/>)}
    </g>}
  </svg>;
}
