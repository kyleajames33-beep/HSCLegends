import { useId } from 'react';
import styles from './station.module.css';

const lights = ['#44ffe0','#ffb751','#ff8196','#bcabff'];

// The two game modes pass their own equipment levels and mission progress.
export default function Station({ levels, progress, signal, deep = 0 }: {
  levels: number[]; progress: number; signal?: number; deep?: number;
}) {
  const id = useId();
  const paint = (name: string) => `url(#${id}-${name})`;
  return (
    <svg className={styles.station} aria-hidden="true" viewBox="0 0 620 210">
      <defs>
        <linearGradient id={id+'-water'} x2="0" y2="1">
          <stop stopColor={['#37c5c9','#238eb9','#5465a4'][deep]}/>
          <stop offset=".5" stopColor={['#106385','#154c76','#302e68'][deep]}/>
          <stop offset="1" stopColor="#081934"/>
        </linearGradient>
        <linearGradient id={id+'-ray'} x2=".2" y2="1">
          <stop stopColor="#befefa" stopOpacity=".47"/><stop offset="1" stopColor="#a3fff3" stopOpacity="0"/>
        </linearGradient>
        <radialGradient id={id+'-glass'} cx=".35" cy=".25" r=".79">
          <stop stopColor="#95f6f4"/><stop offset=".4" stopColor="#26a9bd"/><stop offset="1" stopColor="#0c3456"/>
        </radialGradient>
        <linearGradient id={id+'-metal'}>
          <stop stopColor="#1e3b58"/><stop offset=".32" stopColor="#97bdc8"/><stop offset=".75" stopColor="#406589"/><stop offset="1" stopColor="#142946"/>
        </linearGradient>
        <path id={id+'-fish'} d="M0 0Q-7 -7 -17 -1L-23 -5L-21 0L-23 5L-17 1Q-5 6 0 0Z"/>
        <path id={id+'-leaf'} d="M0 0Q-20 -32 -7 -53T-10 -97Q9 -80 2 -53T0 0Z"/>
        <path id={id+'-fan'} d="M0 0L1 -23L-14 -35L-13 -49M-14 -35L-24 -33L-29 -44M1 -23L17 -40V-58M17 -40L29 -44L34 -57M1 -10L23 -19L28 -29M1 -23L-2 -57L-10 -63M-2 -50L7 -59" strokeLinecap="round" strokeWidth="5" fill="none"/>
      </defs>
      <rect width="620" height="210" fill={paint('water')}/>
      <g fill={paint('ray')} className={styles.shaft}>
        <path d="M79 0H117L60 155H-42ZM132 0H149L107 147H55ZM248 0H337L281 186H126ZM352 0H372L358 126H287ZM518 0H564L589 150H478Z"/>
      </g>
      <path d="M0 5Q70 18 119 6T251 8T418 6T620 11V0H0Z" fill="#d5fffe" opacity=".22"/>
      <path d="M0 63L53 70L91 117L143 102L219 145L287 124L343 143L418 85L442 88L495 115L577 47L620 28V210H0Z" fill="#113456" opacity=".47"/>
      <path d="M0 83L51 112L66 155L122 126L171 172L259 135L318 169L407 156L496 137L524 151L560 102L620 68V210H0Z" fill="#0b314a"/>
      <g className={styles.shoal} fill="#083353" opacity=".76">
        {Array.from({length:12},(_,i) => <use key={i} href={'#'+id+'-fish'} transform={`translate(${28+i*32%169} ${17+i*i*7%61}) scale(${.5+i%4*.15})`}/>)}
      </g>
      <g transform="translate(498 57)">
        <g className={styles.ray}>
          <path d="M0 0Q33 -9 97 10" fill="none" stroke="#112d50" strokeWidth="2"/>
          <g className={styles.wing}>
            <path d="M-23 0Q-8 -28 12 -37Q6 -14 27 0Q9 8 20 36Q-6 33 -23 0Z" fill="#103358"/>
            <path d="M-21 1Q-6 27 18 34Q-1 33 -21 1" fill="#619fae"/>
          </g>
          <path d="M-32 -9L-22 -5Q-8 -11 26 0Q-11 10 -22 5L-32 9L-26 1Z" fill="#0a2e50"/>
          <circle cx="-21" cy="3" r="1.6" fill="#72e0d9"/>
        </g>
      </g>
      <path d="M0 155Q119 180 164 169T328 173T620 153V210H0Z" fill="#154560"/>
      <path d="M62 191Q233 161 347 177T575 166" stroke="#46b9bb" strokeWidth="4" opacity=".42" fill="none"/>
      <g transform="translate(307 164)">
        <path d="M-204 3H203" stroke="#081d33" strokeWidth="21"/>
        <path d="M-204 0H203" stroke={paint('metal')} strokeWidth="10"/>
        <path d="M-204 0H203" stroke="#7bece5" strokeDasharray="4 9" strokeWidth="3"/>
        <path d="M-60 -16A60 60 0 0 1 60 -16Z" fill={paint('glass')} stroke="#102542" strokeWidth="6"/>
        <path d="M-57 -20Q0 -50 57 -20M-31 -16Q-27 -70 0 -76Q26 -70 31 -16M0 -76V-16" fill="none" stroke="#15395b" strokeWidth="4"/>
        <path d="M-48 -42Q-39 -62 -17 -66" stroke="#cffafa" strokeWidth="5" strokeLinecap="round" fill="none"/>
        <rect x="-68" y="-19" width="136" height="41" rx="10" fill="#0b1e36" stroke="#547895" strokeWidth="4"/>
        <path d="M-61 -13H61M-58 15H58" stroke="#7698ad" strokeWidth="4"/>
        {lights.map((color,i) => <rect key={i} x={-52+i*28} y="-6" width="20" height="13" rx="3" fill={levels[i] ? color : '#346282'}/>)}
      </g>
      {levels.map((level,i) => (
        <g key={i} transform={`translate(${[139,211,403,475][i]} 182)`}>
          <g key={level} className={level ? styles.build : undefined}>
            <rect x="-28" y="-28" width="56" height="32" rx="6" fill={paint('metal')} stroke="#102440" strokeWidth="4"/>
            <g transform={`translate(0 ${-28-Math.min(level,4)*10})`}>
              <rect x="-22" width="44" height={12+Math.min(level,4)*10} fill="#142843" stroke="#6599af" strokeWidth="3"/>
              {Array.from({length:Math.min(level,4)},(_,n)=><path key={n} d={`M-14 ${n*10+8}h28`} stroke={lights[i]} strokeWidth="5"/>)}
              <path d="M-24 0A24 24 0 0 1 24 0Z" fill={level ? paint('glass') : '#385675'} stroke="#112842" strokeWidth="4"/>
              <path d="M-25 1H25" stroke={level ? lights[i] : '#739bb3'} strokeWidth="4"/>
              {level > 0 && <g transform="translate(0 -12)">
                <g className={styles.rotor} fill={lights[i]}>
                  <path d="M0 0Q-11 -3 -4 -9ZM0 0Q11 3 4 9ZM0 0Q3 -11 9 -4ZM0 0Q-3 11 -9 4Z"/>
                </g>
              </g>}
            </g>
          </g>
        </g>
      ))}
      {[63,187,363,537].map((x,i)=><g key={x} transform={`translate(${x} 177)`}>
        <g className={styles.bubbles} style={{animationDelay:-1.2*i+'s'}} fill="none" stroke="#b5faff">
          <circle r="4"/><circle cx="7" cy="13" r="2"/><circle cx="4" cy="22" r="3"/>
        </g>
      </g>)}
      <g className={styles.vessel} style={{transform:`translate(${60+485*Math.min(1,progress)}px,${54+deep*9}px)`}}>
        <g className={styles.hover}>
          <g transform="translate(21 4)">
            <path className={styles.beam} d="M0 0L88 6L73 60Z" fill="#fffab0" opacity=".27"/>
          </g>
          <path d="M-17 -12V-25L-4 -13M-21 -4L-37 -11V9L-21 3" fill="#fb7547" stroke="#14314f" strokeWidth="3"/>
          <rect x="-27" y="-14" width="54" height="29" rx="14" fill="#ffb849" stroke="#102949" strokeWidth="3"/>
          <circle cx="12" cy="0" r="11" fill={paint('glass')} stroke="#122e50" strokeWidth="3"/>
          <path d="M-17 -5H-6M-17 0H-6M-17 5H-6M-18 19H19" stroke="#18304a" strokeWidth="3"/>
          <circle cx="26" cy="4" r="4" fill="#fff6be"/>
        </g>
        {!!signal && <circle key={signal} className={styles.echo} opacity="0" r="28" stroke="#acffef" fill="none" strokeWidth="3"/>}
      </g>
      <path d="M0 144L56 176L104 181L142 202L236 190L316 199L383 193L470 204L532 177L620 147V210H0Z" fill="#061c35"/>
      {[0,1].map(side => <g key={side} transform={side ? 'translate(620 0) scale(-1 1)' : undefined}>
        <g transform="translate(28 195)">
          <g className={styles.kelp}>
            <use href={'#'+id+'-leaf'} fill="#087577" transform="rotate(-14) scale(1.2)"/>
            <use href={'#'+id+'-leaf'} fill="#16af99" transform="rotate(12) scale(.9)"/>
            <use href={'#'+id+'-leaf'} fill="#09506a" transform="rotate(34) scale(.7)"/>
          </g>
        </g>
        <use href={'#'+id+'-fan'} transform="translate(80 196) scale(.82)" stroke={side ? '#fa966e' : '#f76f82'}/>
        <use href={'#'+id+'-fan'} transform="translate(110 209) scale(.53)" stroke="#ae5d92"/>
      </g>)}
    </svg>
  );
}
