import type { Move, Shot } from '@/lib/eclipse';
import s from './eclipse.module.css';

export const skies = ['dawn', 'glass', 'polar'];
const rims = ['#ffe5a6','#f9c2ff','#acffef'];

function Aim({ move }: { move: Move }) {
  if (move === 'Mirror') return <path className={s.aim} d="M171 22 Q229 85 171 148 Q137 85 171 22Z"
    fill="#48fbe938" stroke="#befffc" strokeWidth="4"/>;
  if (move === 'Hold') return <ellipse className={s.aim} cx="103" cy="90" rx="87" ry="55"
    stroke="#91ffdd" strokeWidth="4" strokeDasharray="4 8" fill="#68ffe220"/>;
  const nova = move === 'Nova';
  return <g transform="translate(193 85)" fill="none" stroke={nova ? '#ffde70' : '#77fffc'}>
    <g className={s.aim}>
      <circle r={nova ? 27 : 16} strokeWidth="5" strokeDasharray="12 6"/>
      <circle r={nova ? 16 : 9} strokeWidth="6" fill="white"/>
    </g>
  </g>;
}

export default function Sky({ site, last, preview }: { site:number; last?:Shot; preview?:Move|null }) {
  const mirror = last?.move === 'Mirror';
  const nova = last?.move === 'Nova';
  const down = last?.next.core === 0;
  const shipDown = last?.next.hull === 0;
  const returned = mirror || !!last?.hit;
  return <svg className={s.sky} aria-hidden="true" viewBox="0 0 540 200">
    <image width="540" height="200" preserveAspectRatio="xMidYMid slice" href={`/art/campaign/${skies[site]}.webp`}/>
    <g fill={rims[site]} className={s.mist}>
      {Array.from({length:26},(_,i) => <path key={i} d="M0-4L2 0 0 4-2 0Z"
        transform={`translate(${(i*83)%530} ${(i*i*23)%190}) scale(${i%4 ? .45 : 1})`}/>)}
    </g>
    <g className={shipDown ? s.fall : undefined} transform={shipDown ? 'translate(103 135) rotate(22)' : 'translate(103 85)'}>
      <g className={last?.hit ? s.shake : last?.damage ? s.thrust : s.float}>
        {!shipDown && <g transform="translate(-44 21)">
          <path className={s.jet} d="M1-6L-70 0 1 6Z" fill="#42f2ff"/>
          <path d="M0-3L-35 0 0 3Z" fill="white"/>
        </g>}
        <image x="-76" y="-40" width="152" height="80" href="/art/campaign/airship.webp"/>
      </g>
    </g>
    <g className={down ? (mirror ? s.reflectedFall : s.collapse) : undefined} transform={down ? 'translate(427 144) scale(.64)' : 'translate(427 85)'}>
      <g className={last?.damage ? s.impact : s.float}>
        {!down && <g fill="none" stroke={rims[site]} className={s.spin}>
          <circle r="63" strokeWidth="2"/>
          <circle r="68" strokeWidth="5" strokeDasharray="2 7"/>
          <circle r="73" strokeWidth="3" strokeDasharray="26 31.33"/>
        </g>}
        <image x="-60" y="-62" width="120" height="124" href="/art/campaign/guardian.webp"/>
      </g>
    </g>
    {returned && <path className={s.wave} d={mirror ? 'M381 85H181' : 'M381 85H120'} stroke="#ff765a" strokeWidth="10" strokeLinecap="round"/>}
    {mirror && <path className={s.guard} d="M166 25Q223 85 166 145Q125 85 166 25Z" fill="#41ffea77" stroke="#c8ffef" strokeWidth="5"/>}
    {!!last?.damage && <g className={mirror ? s.reflect : s.beam}>
      <path d="M168 85H420" stroke={nova?'#ffd857':'#35f1ed'} strokeWidth={nova?22:10}/>
      <path d="M168 85H420" stroke="white" strokeWidth={nova?8:3}/>
    </g>}
    {preview && <Aim key={preview} move={preview}/>}
  </svg>;
}
