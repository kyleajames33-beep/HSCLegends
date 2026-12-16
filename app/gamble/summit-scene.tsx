import type { Receipt } from '@/lib/summit-pact';
import s from './summit.module.css';

export const valleys = ['amber', 'falls', 'polar'];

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
        <image x="-35" y="-2" width="70" height="76" className={s.car}
          href={rival ? '/art/alpine/coral.webp' : '/art/alpine/teal.webp'}/>
        <g transform="translate(0 -17)" fill={paint} stroke="#121b37" strokeWidth="3">
          <path d={rival ? 'M0-11L11 0 0 11-11 0Z' : 'M-12 4L0-8 12 4 6 9 0 3-6 9Z'}/>
        </g>
        <circle r="5" fill={paint} stroke="#101b34" strokeWidth="2"/>
        {takes && <g className={s.collect}>
          <g transform={delivery.double?'translate(0 49) scale(.91)':'translate(0 58)'}>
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
  const lost = delivery && !delivery.shared && delivery.move==='Steal';
  return <svg viewBox="0 0 540 228" className={s.scene} aria-hidden="true">
    <image width="540" height="228" preserveAspectRatio="xMidYMid slice" href={`/art/alpine/${valleys[site]}.webp`}/>
    <rect width="540" height="228" fill="#120e39" opacity={leg*.07}/>
    {[0,1].map(side => <g key={side} transform={side?'translate(540 0) scale(-1 1)':undefined}>
      <path d="M-2 174L33 160 65 170 71 187 87 199 94 229H-2Z" fill="#101c34"/>
      <path d="M26 174L43 52H53L69 180M35 115L65 154H29L61 115H35L56 78H40L61 115"
        stroke="#101b34" strokeWidth="5" fill="none" />
      <path d="M25 52H68V42H25Z" fill="#121e32" stroke="#d3dded" strokeWidth="2"/>
      <path d="M48 42V17L72 22 49 29" stroke="#15233a" strokeWidth="2" fill={side?'#ff9561':'#52ffda'}/>
      <circle cx="35" cy="47" r="3" fill="#fff196"/>
    </g>)}
    <path d="M48 52Q270 116 492 52M48 45Q270 109 492 45" stroke="#111b32" strokeWidth="3" fill="none"/>
    <path d="M48 45Q270 109 492 45" stroke="#ffedd5" strokeWidth="1" fill="none"/>
    <g key={delivery?'return':'ready'}>
      <Cabin rival={false} delivery={delivery}/><Cabin rival delivery={delivery}/>
      <g transform="translate(270 122)">
        <g className={delivery ? lost?s.lost:s.transfer : undefined}>
          <path d="M0-38V-8" stroke="#102742" strokeWidth="3"/>
          <g key={Number(double)} className={double ? s.stack : undefined}>
            <Freight double={double} whole/>
          </g>
        </g>
      </g>
    </g>
    {lost && <g transform="translate(270 201)">
      <g className={s.fragments}>
        {Array.from({length:8},(_,i)=><path key={i} transform={`rotate(${i*45})`} d="M-3 11L2 9 4 31Z" fill="#ffcd6e"/>)}
      </g>
    </g>}
    {site===1 && <g className={s.snow}>
      {Array.from({length:60},(_,i)=><circle key={i} r={i%2?1.3:2} fill="#fff" opacity=".75" cx={i*89%540} cy={i*i*7%258-30}/>)}
    </g>}
  </svg>;
}
