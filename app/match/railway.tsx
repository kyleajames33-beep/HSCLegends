import { memo, useId, type CSSProperties } from 'react';
import styles from './railway.module.css';

const engines = ['scarlet','jade','cobalt'];
const views = ['ridge','falls','valley'];
const xAt = (stop:number) => 86 + stop*156;

// The express crosses all three landscapes. Local lines stay in their own district.
function district(line:number, step:number) {
  return line === 3 ? Math.min(2,Math.floor(step/2)) : line;
}

export function lineCover(line:number) {
  const view = views[district(line,4)];
  return 'linear-gradient(90deg,#0c2033f5,#0c2033d9 54%,#0c203342), center / cover url(/art/transit/'+view+'.webp)';
}

function Engine({ model, error }: { model:number; error:boolean }) {
  const beam = useId();
  return <>
    <defs>
      <linearGradient id={beam}>
        <stop stopColor="#fffbc8" stopOpacity=".85"/>
        <stop offset="1" stopColor="#fff5a3" stopOpacity="0"/>
      </linearGradient>
    </defs>
    <path d="M64 -35L192 -62V0L64 -28Z" fill={'url(#'+beam+')'}/>
    <image x="-76" y="-80" width="152" height="80" preserveAspectRatio="xMidYMax meet"
      href={'/art/transit/'+engines[model]+'.webp'}/>
    {model!==2 && <path className={styles.rod} d="M-38 -12H14" stroke="#fff1bf" strokeWidth="2" strokeLinecap="round"/>}
    {model!==2 && [0,1,2,3,4].map(i =>
      <g key={i} transform="translate(43 -73)">
        <path className={styles.steam} d="M-8 3Q-13-4-5-6Q-2-15 5-8Q14-6 8 4Q1 10-8 3" fill="#fffaed"
          style={{animationDelay:-i*.36+'s'}}/>
      </g>)}
    <g className={error ? styles.brake : styles.sparks} stroke={error ? '#ff7142':'#ffe28b'} strokeWidth="3">
      <path d="M-51-3l-25-15m19 16-41-4m57 1-22-21"/>
    </g>
  </>;
}

function Viaduct() {
  return <>
    {Array.from({length:8},(_,i)=><g key={i} transform={'translate('+i*80+' 130)'}>
      <path fill="#142135" d="M0 0h80v70h-6V41a34 34 0 0 0-68 0v29H0Z"/>
      <path d="M6 70V41a34 34 0 0 1 68 0v29" stroke="#b87555" strokeWidth="3" fill="none"/>
      <path d="M3 10V70m74-60v60" stroke="#734754" strokeWidth="2"/>
    </g>)}
    <path d="M0 131h640" stroke="#162235" strokeWidth="10"/>
    <path d="M0 126h640" stroke="#ffcf8a" strokeWidth="3"/>
    <path d="M0 132h640" stroke="#d58360" strokeDasharray="5 4" strokeWidth="3"/>
  </>;
}

// A dashed approach is empty travel. The solid arrow is the proposed delivery.
function Leg({from,to,empty=false}:{from:number;to:number;empty?:boolean}) {
  if (from===to) return null;
  const length = Math.abs(xAt(to)-xAt(from));
  return <g transform={'translate('+xAt(from)+' '+(empty?152:180)+') scale('+Math.sign(to-from)+' 1)'}
    color={empty?'#ffbe75':'#69ffe0'}>
    <path d={'M0 0H'+length} stroke="#08192e" strokeWidth="19" strokeLinecap="round"/>
    <path className={empty?styles.empty:undefined} d={'M0 0H'+(length-10)} stroke="currentColor"
      strokeDasharray={empty?'12 8':undefined} strokeWidth="6"/>
    <circle r="8" fill="currentColor"/>
    <path transform={'translate('+length+' 0)'} d="M-17-12L3 0-17 12Z" stroke="#08192e" strokeWidth="3" fill="currentColor"/>
  </g>;
}

type RailwayProps = {
  at?:number; previous?:number; pickup?:number; step?:number; error?:boolean;
  line?:number; preview?:{from:number;to:number}|null;
};

export const Railway = memo(function Railway({ at=0, previous=at, pickup=previous, step=0, error=false, line, preview }:RailwayProps) {
  const moving = pickup !== at || previous !== at;
  const model = district(line ?? 3,step);
  const variables = {
    '--start': xAt(previous)+'px', '--pickup': xAt(pickup)+'px', '--end': xAt(at)+'px',
    '--direction': at >= pickup ? 1 : -1, '--approach': pickup > previous ? 1 : -1,
  } as CSSProperties;
  return <svg aria-hidden="true" viewBox="0 0 640 200" className={styles.scene} style={variables}>
    <image key={model} className={styles.view} href={'/art/transit/'+views[model]+'.webp'}
      width="640" height="200" preserveAspectRatio="xMidYMid slice"/>
    <Viaduct/>
    {line!==undefined && [0,1,2,3].map(i=>
      <path key={i} d={'M'+xAt(i)+' 125V39'} stroke="#142135" strokeWidth="6"/>)}
    {preview && <g key={preview.from+'-'+preview.to} className={styles.route}>
      <Leg from={at} to={preview.from} empty/>
      <Leg from={preview.from} to={preview.to}/>
    </g>}
    <g key={step} className={moving ? previous===pickup ? styles.drive : styles.collect : styles.idle}>
      <g className={previous===pickup ? styles.heading : styles.turn}>
        <g className={error ? styles.stop : undefined}><Engine model={model} error={error}/></g>
      </g>
    </g>
    {line!==undefined && [0,1,2,3].map(i=>{
      const colour = at===i ? error?'#ff845c':'#ffe491' : preview?.to===i?'#69ffe0':preview?.from===i?'#ffbe75':'#132039';
      return <g key={i} transform={'translate('+xAt(i)+' 0)'}>
        <path fill={colour} stroke="#101e32" strokeWidth="3" d="M-23 5h46v39H7L0 51l-7-7h-16Z"/>
        <text y="36" textAnchor="middle" fill={colour==='#132039'?'white':'#142135'} fontSize="31" fontWeight="bold">{'ABCD'[i]}</text>
      </g>;
    })}
  </svg>;
});
