import { useId } from 'react';
import { dose, type Run } from '@/lib/glacier';
import css from './glacier.module.css';

const palettes = [
  ['#17245b','#5a8dc2','#ffba95','#81ffea'],
  ['#0e1d40','#225f82','#acffdb','#a8d1ff'],
  ['#251642','#944573','#ffb16f','#ffd687'],
];

export default function GlacierScene({ site, run }: { site: number; run: Run }) {
  const id = useId();
  const [sky, horizon, sun, tint] = palettes[site];
  const { pours, phase, sealed } = run;
  const failed = phase === 'out' || phase === 'miss';
  const level = pours.length * 10;
  const sealedNow = phase === 'sealed' || phase === 'won';
  const liquid = failed ? '#ff958c' : phase === 'reserve' ? '#ffd072' : tint;
  const fill = (key: string) => 'url(#'+id+key+')';
  return <svg className={css.scene} viewBox="0 0 400 146" aria-hidden="true">
    <defs>
      <linearGradient id={id+'sky'} x2="0" y2="1">
        <stop stopColor={sky}/><stop offset=".55" stopColor={horizon}/><stop offset="1" stopColor={sun}/>
      </linearGradient>
      <linearGradient id={id+'lake'} x2=".15" y2="1">
        <stop stopColor={horizon}/><stop offset="1" stopColor="#081f42"/>
      </linearGradient>
      <linearGradient id={id+'glow'} x2="0" y2="1">
        <stop stopColor={tint} stopOpacity="0"/><stop offset="1" stopColor={tint} stopOpacity=".62"/>
      </linearGradient>
      <linearGradient id={id+'liquid'} x2="0" y2="1">
        <stop stopColor={liquid}/><stop offset="1" stopColor="#2979b1"/>
      </linearGradient>
      <clipPath id={id+'jar'}><rect x="163" y="36" width="74" height="78" rx="9"/></clipPath>
      <g id={id+'hut'}>
        <path d="M-16 0v-15h32V0Z" fill="#0f2139"/>
        <path d="M-21-15l11-10h20l11 10Z" fill="#8baed4"/>
        <path d="M-21-15l11-10h20l11 10M11-15L5-25" fill="none" stroke="#e0efff" strokeWidth="2"/>
        <path d="M-12-8h24" stroke="#ffca83" strokeWidth="6" strokeDasharray="5 3"/>
      </g>
    </defs>
    <rect width="400" height="100" fill={fill('sky')}/>
    {Array.from({length:41},(_,i) => <circle key={i} cx={i*97%400} cy={i*i*7%66} r={i%5 ? .6 : 1.2} fill="#fffbde"/>)}
    <path d="M-40 0H440V16Q343 56 246 28T-40 38Z" fill={fill('glow')} className={css.lights}/>
    <circle cx={site===1 ? 110 : 299} cy="46" r="33" fill={sun} opacity=".17"/>
    <circle cx={site===1 ? 110 : 299} cy="46" r="23" fill="#fff0cc"/>
    <path d="M0 63L35 49 65 19 123 68 145 47 236 86 297 55 323 68 371 28 400 49V105H0Z" fill="#a5bddb"/>
    <path d="M0 63L65 19 52 54 65 47 47 72 68 63 39 94H0ZM103 87L145 47 143 66 130 69 133 73ZM311 81L371 28 352 65 361 60 339 87Z" fill="#354c78"/>
    <path d="M40 42L65 19 98 47 77 36 81 46 63 30 51 43 54 35ZM344 52L371 28 400 49 373 38 368 48 367 39Z" fill="#fff6e8"/>
    <path d="M0 67L35 83 100 51 183 95 272 68 341 93 400 56V110H0Z" fill="#213867"/>
    <path d="M0 96H400V146H0Z" fill={fill('lake')}/>
    <path d="M6 103h121m-95 8h60m198-8h87m-66 7h57m-97 7h44" stroke="#9fe3ff" strokeDasharray="12 4 4 3" opacity=".5"/>
    <path d="M0 96L44 82 87 86 117 101H0ZM266 97L309 83 365 82 400 66V97Z" fill="#6495bc"/>
    <path d="M0 95L44 80 88 84 117 101 84 92 49 87ZM269 96L308 81 366 80 400 64V72L364 87 315 85Z" fill="#d7f1ff"/>
    <use href={'#'+id+'hut'} transform="translate(68 85)"/>
    <use href={'#'+id+'hut'} transform="translate(333 82) scale(.8)"/>
    <g transform="translate(364 81)">
      <path d="M-3 0L0-36 3 0Z" fill="#c8e8ff"/>
      <g transform="translate(0 -36)"><g className={css.rotor}>
        {[0,120,240].map(a => <path key={a} d="M0 0Q-6-10 0-24L2-5Z" transform={`rotate(${a})`} fill="#e5f7ff" stroke="#3c6389" strokeWidth=".6"/>)}
      </g></g>
    </g>
    <path d="M0 124l41-9 55 12 44-9h116l38 11 78-19 28 4v32H0Z" fill="#0b2441"/>
    <path d="M0 124l41-9 55 12 44-9h116l38 11 78-19 28 4" fill="none" stroke="#b8ddf5" strokeWidth="4"/>
    <path d="M129 126V18h142v108M109 146v-36h182v36" stroke="#0b1c32" strokeWidth="9" fill="none"/>
    <path d="M129 119V18h142v101M109 143v-33h182v33" stroke="#6a93a9" strokeWidth="3" fill="none"/>
    <rect x="152" y="25" width="96" height="98" rx="17" fill="#142b44" stroke="#81a6c4" strokeWidth="4"/>
    <g clipPath={fill('jar')}>
      <rect x="163" y="36" width="74" height="78" fill="#09182f"/>
      <g style={{transform:`translateY(${114-level}px)`}} className={css.level}>
        <rect x="163" width="74" height="66" fill={fill('liquid')}/>
        <path className={css.wave} d="M147 1q9-4 18 0t18 0 18 0 18 0 18 0 18 0" stroke="#efffff" fill="none" strokeWidth="2"/>
      </g>
      {level > 0 && <g key={pours.length} className={css.bubbles} fill="none" stroke="#edffff">
        {Array.from({length:7},(_,i) => <circle key={i} cx={181+i*8} cy={112-((i*7)%(level-2))} r={i%2 ? 1.4 : 1}/>)}
      </g>}
      {pours.length>0 && phase==='mix' && <path key={pours.length} className={css.stream} d={`M200 36V${115-level}`} stroke={liquid} strokeWidth="5" strokeLinecap="round"/>}
      <path d="M171 40v68" stroke="#ccfaff" opacity=".24" strokeWidth="5"/>
      {Array.from({length:6},(_,i) => <path key={i} d={`M237 ${104-i*10}h${i%2?-12:-7}`} stroke="#fff" strokeWidth="1.5"/>)}
    </g>
    <path d="M192 12h16v26h-16Z" fill="#94bbd4" stroke="#0b1f37" strokeWidth="3"/>
    <path d="M184 10H216V22H184Z" fill="#233c59" stroke="#8acddf" strokeWidth="2"/>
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
