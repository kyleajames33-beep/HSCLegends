import type { Building } from '@/lib/base';
import s from './campus.module.css';

// Visual milestones use the existing sum of building levels. No additional rewards.
export function Campus({power, collecting = false}:{power?:number; collecting?:boolean}) {
  const stage = !power || power >= 12 ? 'night' : power >= 6 ? 'noon' : 'sunrise';
  const height = stage === 'night' ? 264 : 210;
  const next = !power || power >= 12 ? null : power >= 6 ? 12 : 6;
  return <div className={s.scene}>
    <svg viewBox={'0 0 680 '+height} aria-hidden="true">
      <image key={stage} className={s.arrive} href={'/art/campus/'+stage+'.webp'}
        width="680" height={height} preserveAspectRatio="xMidYMid slice"/>
      <g transform="translate(134 91)">
        <ellipse className={s.pulse} rx="26" ry="37" fill="#71efff" opacity=".12"/>
      </g>
      {stage==='night' && <g className={s.stars} fill="#ffed9d">
        {[61,207,404,591,642].map((x,i)=>
          <path key={x} transform={'translate('+x+' '+(10+i*13%40)+')'} d="M0-8 1-1 6 0 1 1 0 8-1 1-6 0-1-1Z"/>)}
      </g>}
      {collecting && <g transform="translate(340 130)">
        {Array.from({length:12},(_,i)=>
          <g key={i} transform={'rotate('+(i-6)*13+')'}>
            <path className={s.spark} style={{animationDelay:i%3*.09+'s'}} opacity="0"
              d="M0-16 4-4 12 0 4 4 0 16-4 4-12 0-4-4Z" fill="#ffdb62" stroke="white" strokeWidth="2"/>
          </g>)}
      </g>}
    </svg>
    {power !== undefined && <div className={s.bar}>
      <b>Power {power}</b>
      {next ? <span>New campus view at {next}</span> : <span>Night campus</span>}
    </div>}
  </div>;
}

export function BuildingTitle({kind,level,detail,building}:{
  kind:Building; level:number; detail:string; building:boolean;
}) {
  return <div className={s.title}>
    <svg viewBox="0 0 90 90" aria-hidden="true" key={level}>
      <image className={s.arrive} href={'/art/campus/'+kind+'.webp'} width="90" height="90"/>
      {building && <path className={s.scan} stroke="#20edd8" strokeWidth="4" d="M3 44H87" opacity="0"/>}
    </svg>
    <div>
      <h2>{kind} <span>Lv {level}</span></h2>
      <p>{detail}</p>
    </div>
  </div>;
}
