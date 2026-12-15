import { useId } from 'react';
import type { Subject } from '@/lib/questions';
import styles from './campaign-landscape.module.css';

const palette = {
  biology: ['#091f37', '#248e91', '#ffd797', '#16485a', '#0d3343', '#8effcd'],
  physics: ['#120d38', '#6044a2', '#f5a3e5', '#403675', '#241946', '#90e9ff'],
  chemistry: ['#341637', '#ad425a', '#ffb062', '#813852', '#401832', '#ffdf64'],
  'maths-standard': ['#191245', '#485fa4', '#f8b394', '#384576', '#222347', '#ffba71'],
  'maths-advanced': ['#082b53', '#347eab', '#acfffe', '#21537e', '#112c56', '#90e9ff'],
  'maths-ext1': ['#2d1441', '#86529b', '#ffa083', '#5d3668', '#341734', '#ffbaff'],
};

// Draw the distant scenery on a wider plane so the foreground can stay
// aligned with the two character positions at every aspect ratio.
export default function CampaignLandscape({ subject }: { subject: Subject }) {
  const id = useId();
  const [night, sky, horizon, ridge, near, light] = palette[subject];
  const forest = subject === 'biology';
  const orbital = subject === 'physics';
  return (
    <svg className={styles.scene} aria-hidden viewBox="0 0 600 220" preserveAspectRatio="none">
      <defs>
        <linearGradient id={id + 'sky'} x2="0" y2="1">
          <stop stopColor={night}/><stop offset=".45" stopColor={sky}/><stop offset=".76" stopColor={horizon}/><stop offset="1" stopColor={night}/>
        </linearGradient>
        <linearGradient id={id + 'lake'} x2="0" y2="1">
          <stop stopColor={sky}/><stop offset="1" stopColor={night}/>
        </linearGradient>
        <g id={id + 'spire'}>
          {forest ? <path d="M0 0L-12 24-6 23-18 42-10 39-22 58-3 56-3 70H3V56L22 58 10 39 18 42 6 23 12 24Z"/>
            : <><path d="M0 0L15 15 10 70H-12L-16 13Z"/><path d="M0 0L-2 66-12 70-16 13Z" fill={light} opacity=".21"/></>}
        </g>
      </defs>
      <rect width="600" height="220" fill={`url(#${id}sky)`}/>
      <g fill="white" opacity=".7">
        {Array.from({ length: 55 }, (_, i) => <circle key={i} cx={i*137%600} cy={i*i*13%94} r={i%5 ? .8 : 1.65}/>)}
      </g>
      <g transform="translate(305 83)">
        <circle r="56" fill={horizon} opacity=".09"/><circle r="46" fill={horizon} opacity=".19"/>
        {subject === 'chemistry' ? (
          <g stroke={light} strokeWidth="3">
            <path d="M-32 -28L0 0 27 -30M0 0L-10 28M0 0L43 13" />
            {[[0,0,17],[-32,-28,10],[27,-30,11],[-10,28,9],[43,13,9]].map(([x,y,r]) => (
              <g key={x}><circle cx={x} cy={y} r={r} fill={sky}/><circle cx={x-3} cy={y-4} r="2" stroke="none" fill="white"/></g>
            ))}
          </g>
        ) : subject === 'maths-standard' ? (
          <g stroke={light} strokeWidth="2" fill={ridge}>
            <path d="M-36 -17L0 -39 36 -17 36 19 0 41 -36 19Z" />
            <path fill={sky} d="M-36 -17L0 4 36 -17 0 -39Z"/>
            <path fill={night} d="M0 4V41L36 19V-17Z"/>
          </g>
        ) : subject === 'maths-advanced' ? (
          <g fill="none" stroke={light}>
            <path d="M-62 4H62M0 -46V40" strokeWidth="2"/>
            <path d="M-53 -37Q0 90 53 -37" strokeWidth="4" stroke="white"/>
            <path d="M-12 52.5L55 -20.2" strokeWidth="2" stroke="#ffcb61"/>
            <circle cx="24" cy="13.5" r="5" fill="#ffcb61"/>
          </g>
        ) : subject === 'maths-ext1' ? (
          <g fill="none" stroke={light} strokeWidth="2">
            {[0,30,60,90,120,150].map(angle => <ellipse key={angle} rx="51" ry="18" transform={`rotate(${angle})`}/>)}
            <circle r="11" fill="white"/>
          </g>
        ) : (
          <>
            <circle r="35" fill={orbital ? night : '#fff2c0'} stroke={horizon} strokeWidth="3"/>
            {orbital && <ellipse rx="77" ry="9" transform="rotate(-18)" stroke={light} strokeWidth="4" fill="none"/>}
          </>
        )}
      </g>
      <path d="M0 71L73 90 119 65 207 122 248 91 316 129 384 99 421 114 513 49 600 80V170H0Z" fill={ridge}/>
      <path d="M119 65L149 105 170 110 207 122ZM248 91L262 119 316 129ZM513 49L495 87 421 114Z" fill={horizon} opacity=".25"/>
      <path d="M0 97Q81 92 173 129T319 142Q370 121 457 122T600 78V168H0Z" fill={near}/>
      <rect y="150" width="600" height="70" fill={`url(#${id}lake)`}/>
      <g className={styles.reflection} fill={horizon}>
        {Array.from({length: 15}, (_, i) => <rect key={i} x={274 + i*19%31} y={151 + i*4} width={60-i*3} height="1.5" rx="1"/>)}
      </g>
      {[0,1].map(side => (
        <g key={side} transform={side ? 'translate(600) scale(-1 1)' : undefined}>
          {Array.from({length: 13}, (_, i) => (
            <use key={i} href={'#'+id+'spire'} fill={i%2 ? near : night}
              transform={`translate(${i*17} 161) scale(${1.1-i*.055} ${(1.3-i*.075)*(i%2 ? .7 : 1.3)}) translate(0 -70)`}/>
          ))}
          <path fill={night} d="M0 142L93 157 160 174 237 184 279 220H0Z"/>
          <path fill={ridge} d="M47 175L85 151H193L239 175 223 205H64Z"/>
          <path fill={night} d="M47 175L121 189 239 175 223 205 163 220H81Z"/>
          <ellipse cx="143" cy="172" rx="96" ry="17" fill={near} stroke={light} strokeWidth="2"/>
          <ellipse cx="143" cy="171" rx="78" ry="12" fill={light} opacity=".22"/>
          <ellipse cx="143" cy="172" rx="54" ry="8" fill={night}/>
          <path d="M0 169L40 194 36 180 63 202 65 191 103 220H0Z" fill={near}/>
        </g>
      ))}
      <g fill={light} className={styles.sparks}>
        {Array.from({length: 21}, (_, i) => <circle key={i} cx={i*83%600} cy={80+i*i*31%116} r={i%3 ? 1.5 : 2.5}/>)}
      </g>
    </svg>
  );
}
