import { useId } from 'react';
import styles from './glasshouse.module.css';

// A lantern lights for each solved case. The moth follows progress, including misses.
export default function Glasshouse({ lamps, progress }: { lamps: boolean[]; progress: number }) {
  const uid = useId();
  const url = (name:string) => `url(#${uid}-${name})`;
  const position = (i:number) => 310 + (i-(lamps.length-1)/2) * Math.min(95,390/lamps.length);
  return (
    <svg viewBox="0 0 620 214" aria-hidden="true" className={styles.scene}>
      <defs>
        <linearGradient id={uid+'-sky'} x2="0" y2="1">
          <stop stopColor="#343660"/><stop offset=".42" stopColor="#a96383"/>
          <stop offset=".75" stopColor="#ffab77"/><stop offset="1" stopColor="#ffd79b"/>
        </linearGradient>
        <radialGradient id={uid+'-gold'}>
          <stop stopColor="#fff1ad"/><stop offset="1" stopColor="#ffc261" stopOpacity="0"/>
        </radialGradient>
        <linearGradient id={uid+'-wing'} x1=".15" y1=".8" x2=".6" y2="0">
          <stop stopColor="#108e80"/><stop offset=".6" stopColor="#71f1c5"/><stop offset="1" stopColor="#fff3a3"/>
        </linearGradient>
        <g id={uid+'-frond'}>
          <path d="M0 0Q5 -65 0 -128" stroke="currentColor" strokeWidth="3" fill="none"/>
          {Array.from({length:10},(_,i)=>(
            <g key={i} transform={`translate(2 ${-12-i*11}) scale(${1-i*.065})`} fill="currentColor">
              <path d="M0 1Q-24 0 -37 -22Q-8 -19 0 1M0 1Q22 2 35 -26Q8 -20 0 1"/>
            </g>
          ))}
          <path d="M1 -112Q-10 -132 0 -143Q13 -125 1 -112" fill="currentColor"/>
        </g>
        <g id={uid+'-orchid'} fill="#f48077">
          {[0,72,144,216,288].map(a => <ellipse key={a} cy="-9" rx="6" ry="11" transform={`rotate(${a})`}/>)}
          <circle r="5" fill="#fdda82"/>
        </g>
      </defs>
      <rect width="620" height="214" fill={url('sky')}/>
      <circle cx="388" cy="80" r="83" fill={url('gold')} opacity=".69"/>
      <circle cx="388" cy="80" r="36" fill="#fff0bd"/>
      <path d="M0 91L46 68L104 93L176 57L230 100L258 84L352 124L456 56L520 101L601 62L620 70V180H0Z" fill="#70466b"/>
      <path d="M0 109L80 82L199 130L239 105L286 128L322 110L391 138L517 84L620 137V177H0Z" fill="#37455f"/>
      <g fill="#ffdac6" opacity=".45"><path d="M11 49L108 39L188 47ZM291 68L343 60L417 65ZM415 29L503 19L591 25Z"/></g>
      {Array.from({length:30},(_,i)=><circle key={i} cx={i*143%620} cy={i*i*13%80} r={i%3 ? 1 : 1.6} fill="#fff4d4" opacity=".7"/>)}
      <g stroke="#162c3c" fill="none">
        <path strokeWidth="8" d="M16 180Q25 -56 310 -56T604 180M114 181Q119 -58 310 -58T506 181"/>
        <path strokeWidth="4" d="M216 181Q219 -60 310 -60T404 181M310 166V0M0 101Q310 50 620 101M0 44Q310 -9 620 44"/>
        <path strokeWidth="8" d="M0 164H620"/>
        <path stroke="#dcad7d" strokeWidth="1.5" d="M0 47Q310 -6 620 47M0 160H620"/>
      </g>
      <path d="M67 166L113 29L169 16L133 166ZM238 152L333 19L386 23L291 155Z" fill="#ffe6ca" opacity=".08"/>
      <path d="M0 161L112 137L190 153L280 141L340 158L425 145L514 151L620 129V214H0Z" fill="#0d2732"/>
      <path d="M0 183H620V194H0Z" fill="#89584a"/>
      <path d="M0 183H620M0 190H620" stroke="#e1af77" strokeWidth="2"/>
      {lamps.map((on,i) => <g key={i} transform={`translate(${position(i)} 150)`}>
        {on && <circle r="52" fill={url('gold')} opacity=".8"/>}
        <rect x="-19" y="-25" width="38" height="54" rx="15" stroke="#a9dacc" strokeWidth="2" fill={on ? '#fcad50' : '#23475a'}/>
        <path d="M-15 -19Q-10 -27 0 -25V24H-15Z" fill="#fff8d7" opacity=".17"/>
        <path d="M-13 28V-12M13 28V-12M-22 30H22M-18 -25H18M-8 -29H8" stroke="#372c3a" strokeWidth="6"/>
        <path d="M-21 28H21M-16 -26H16M-10 0L0 -12L10 0L0 14Z" fill={on ? '#fffac3' : '#6c9e9e'} stroke={on ? '#fffeca' : '#c39767'} strokeWidth="2"/>
        {on && <circle r="23" className={styles.spark} stroke="#ffe57c" strokeWidth="3" fill="none" opacity="0"/>}
      </g>)}
      {[0,1].map(side => <g key={side} transform={side ? 'translate(620) scale(-1 1)' : undefined}>
        <use href={'#'+uid+'-frond'} color="#092332" transform="translate(16 171) rotate(9) scale(1.45)"/>
        <use href={'#'+uid+'-frond'} color="#0e5356" transform="translate(30 177) rotate(40) scale(1.22)"/>
        <g transform="translate(2 195)"><g className={styles.fern}>
          <use href={'#'+uid+'-frond'} color="#308673" transform="rotate(26) scale(1.02)"/>
          <use href={'#'+uid+'-frond'} color="#69bb86" transform="rotate(60) scale(.94)"/>
        </g></g>
        <path d="M47 201Q96 118 142 125" fill="none" stroke="#67956e" strokeWidth="4"/>
        <use href={'#'+uid+'-orchid'} transform="translate(91 150) rotate(19)"/>
        <use href={'#'+uid+'-orchid'} transform="translate(116 133) scale(.73)"/>
        <use href={'#'+uid+'-orchid'} transform="translate(140 124) scale(.48)"/>
        <use href={'#'+uid+'-frond'} color="#051c27" transform="translate(0 220) rotate(72) scale(1.18)"/>
        <use href={'#'+uid+'-frond'} color="#073743" transform="translate(83 224) rotate(65) scale(.7)"/>
      </g>)}
      {[0,1,2].map(j => <g className={styles.pollen} key={j} style={{animationDelay:-2*j+'s'}}>
        {Array.from({length:13},(_,i) => <circle key={i} cx={(41*i*i+73*j)%620} cy={40+(i*43+j*81)%163} r={1+i%3*.55} fill="#ffde7a"/>)}
      </g>)}
      <g className={styles.moth} style={{transform:`translate(${162+296*progress}px,66px)`}}>
        <g className={styles.flight}>
          {[1,-1].map(d => <g key={d} transform={`scale(${d} 1)`}>
            <g className={styles.wing} stroke="#0f3b42" strokeLinejoin="round">
              <path d="M1 0Q33 -13 37 8Q22 28 41 45Q22 40 17 24Q4 25 1 0Z" fill="#57c69d" strokeWidth="3"/>
              <path d="M0 2Q9 -31 61 -34Q59 6 37 10L11 8Z" fill={url('wing')} strokeWidth="3"/>
              <path d="M6 -2L51 -25M9 0L49 -9M7 2L40 6M6 6L24 19" fill="none" strokeOpacity=".55" strokeWidth="2"/>
              <path d="M5 -10Q28 -33 60 -31" stroke="#ec9c67" strokeWidth="4" fill="none"/>
              <circle cx="34" cy="-10" r="7" fill="#ffe795"/><circle cx="34" cy="-10" r="4" fill="#3f2c50"/>
              <circle cx="19" cy="14" r="4" fill="#ffc172"/>
            </g>
            <path d="M1 -9Q5 -23 15 -22" fill="none" stroke="#121f2a" strokeWidth="2.5"/>
          </g>)}
          <ellipse cy="5" rx="5" ry="19" fill="#1a313a"/><ellipse cy="-5" rx="4" ry="9" fill="#ffcf80"/>
        </g>
      </g>
    </svg>
  );
}
