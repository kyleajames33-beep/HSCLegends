import { useId } from 'react';
import { dose, type Run } from '@/lib/glacier';
import css from './glacier.module.css';

export const bases = ['fjord', 'shelf', 'caldera'];

export default function GlacierScene({ site, run }: { site: number; run: Run }) {
  const id = useId();
  const tint = ['#81ffea','#a8d1ff','#ffd687'][site];
  const { pours, phase, sealed } = run;
  const failed = phase === 'out' || phase === 'miss';
  const level = pours.length * 10;
  const sealedNow = phase === 'sealed' || phase === 'won';
  const target = run.mission.targets[sealed.length - Number(sealedNow)];
  const mark = 114 - target.ml / dose * 10;
  const liquid = failed ? '#ff958c' : phase === 'reserve' ? '#ffd072' : tint;
  const fill = (key: string) => 'url(#'+id+key+')';
  return <svg className={css.scene} viewBox="0 0 400 146" aria-hidden="true">
    <defs>
      <linearGradient id={id+'steel'}>
        <stop stopColor="#132943"/><stop offset=".18" stopColor="#bddbec"/>
        <stop offset=".46" stopColor="#536a8d"/><stop offset=".82" stopColor="#93b8c4"/><stop offset="1" stopColor="#10223b"/>
      </linearGradient>
      <linearGradient id={id+'liquid'} x2="0" y2="1">
        <stop stopColor={liquid}/><stop offset="1" stopColor="#2979b1"/>
      </linearGradient>
      <clipPath id={id+'jar'}><rect x="163" y="36" width="74" height="78" rx="9"/></clipPath>
    </defs>
    <image width="400" height="146" preserveAspectRatio="xMidYMid slice" href={`/art/alpine/${bases[site]}.webp`}/>
    <g className={css.lights} fill={site===2?'#ffcc6f':'white'}>
      {Array.from({length:36},(_,i)=><circle key={i} cx={i*79%400} cy={i*61%146} r={i%3 ? .9 : 1.6}/>)}
    </g>
    <path d="M0 123H95L109 132H264L292 146H0Z" fill="#10233d" stroke="#79a8c3" strokeWidth="3"/>
    <path d="M102 128V50Q102 17 133 17H194" stroke="#13233d" strokeWidth="10" fill="none"/>
    <path d="M102 128V50Q102 17 133 17H194" stroke={fill('steel')} strokeWidth="6" fill="none"/>
    <rect x="152" y="25" width="96" height="98" rx="17" fill={fill('steel')} stroke="#13233d" strokeWidth="3"/>
    <g clipPath={fill('jar')}>
      <rect x="163" y="36" width="74" height="78" fill="#09182f" opacity=".93"/>
      <g style={{transform:`translateY(${114-level}px)`}} className={css.level}>
        <rect x="163" width="74" height="66" fill={fill('liquid')}/>
        <path className={css.wave} d="M147 1q9-4 18 0t18 0 18 0 18 0 18 0 18 0" stroke="#efffff" fill="none" strokeWidth="2"/>
      </g>
      {level > 0 && <g key={pours.length} className={css.bubbles} fill="none" stroke="#edffff">
        {Array.from({length:7},(_,i) => <circle key={i} cx={181+i*8} cy={112-((i*7)%(level-2))} r={i%2 ? 1.4 : 1}/>)}
      </g>}
      {pours.map((_,i) => <path key={i} className={css.stream} d={`M200 36V${115-level}`} stroke={liquid} strokeWidth="5" strokeLinecap="round"/>)}
      <path d="M171 40v68" stroke="#ccfaff" opacity=".24" strokeWidth="5"/>
      {Array.from({length:6},(_,i) => <path key={i} d={`M237 ${104-i*10}h${i%2?-12:-7}`} stroke="#fff" strokeWidth="1.5"/>)}
    </g>
    <g transform={`translate(238 ${mark})`}>
      <path stroke="#fff6bb" strokeDasharray="5 4" d="M-75 0H0" strokeWidth="2"/>
      <path fill="#ffd775" d="M0 0L12-9V9Z" stroke="#15263c" strokeWidth="1.5"/>
    </g>
    <path d="M192 12h16v26h-16Z" fill="#94bbd4" stroke="#0b1f37" strokeWidth="3"/>
    <path d="M184 10H216V22H184Z" fill="#233c59" stroke="#8acddf" strokeWidth="2"/>
    <g transform="translate(250 17)">
      <rect x="-28" y="-10" width="56" height="20" rx="10" fill="#0b2039" stroke="#abc5d7"/>
      {[0,1,2].map(i => <circle key={i} cx={i*15-15} r="5" fill={i<sealed.length?tint:'#415675'}/>)}
    </g>
    <g key={phase} className={failed ? css.shake : undefined}>
      <rect x="157" y="118" width="86" height="24" rx="6" fill="#081528" stroke={liquid} strokeWidth="2"/>
      <text x="200" y="135" fontSize="15" textAnchor="middle" fontWeight="700" fill="white">{pours.length*dose} mL</text>
    </g>
    {sealedNow && <g key={sealed.length} className={css.transfer}>
      <path d={`M163 74Q${28+(sealed.length-1)*25} 20 ${28+(sealed.length-1)*25} 103`}
        pathLength="1" fill="none" stroke={tint} strokeWidth="4" strokeLinecap="round"/>
    </g>}
    {[0,1,2].map(i => <g key={i} transform={`translate(${28+i*25} 120)`}>
      <path d="M-9 0v-24H9V0Z" fill="#0c203d" stroke="#83a4c3" strokeWidth="2"/>
      {i<sealed.length && <g className={css.seal}>
        <path d="M-6-2v-16H6V-2Z" fill={tint}/>
        <path d="M-4-10l3 3 5-7" stroke="#123246" strokeWidth="2" fill="none"/>
      </g>}
      <path d="M-10-25H10" stroke="#d5ecff" strokeWidth="4"/>
    </g>)}
  </svg>;
}
