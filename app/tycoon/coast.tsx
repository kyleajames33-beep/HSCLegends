import { useId } from 'react';
import type { Island } from '@/lib/windward';
import s from './windward.module.css';

const skies = ['dawn','day','dusk','night'];

// Use a fixed viewBox so the blades rotate about the hub and the cables
// stay aligned with the station at every viewport width.
export default function Coast({ island, site, shift, job, stored, running=false, failed=false }: {
  island:Island; site:number; shift:number; job:number; stored:number; running?:boolean; failed?:boolean;
}) {
  const id = useId();
  const sun = ['#ffe8ad','#fff7cf','#ffbd76','#64a9c2'][shift];
  const { capacity, shifts } = island;
  const wind = shifts[shift].wind;
  const lit = !failed && job>0;
  const glow = failed ? '#ff897d' : lit ? '#ffdf7b' : '#74ffe6';
  const url = (name:string) => `url(#${id+name})`;
  return <svg viewBox="0 0 540 204" aria-hidden="true" className={s.coast}>
    <defs>
      <linearGradient id={id+'steel'}>
        <stop stopColor="#507996"/><stop offset=".45" stopColor="#c6e8e7"/><stop offset="1" stopColor="#fff4de"/>
      </linearGradient>
      <g id={id+'fir'}>
        <path d="M0-38L-7-20H-4L-11-8H-6L-14 1H12L5-9H9L3-22H6Z" fill="#133846"/>
        <path d="M0-38L-7-20H-4L-11-8H-6L-14 1-1-6-4-8 0-17-2-20Z" fill="#39837a"/>
      </g>
      <g id={id+'blade'}>
        <path d="M-2-3L-5-18Q-6-31 1-57L3-57 4-19 2-3Z" fill="#fff6df" stroke="#365978" strokeWidth="1"/>
        <path d="M-1-49L1-57H3L3-49Z" fill="#ee6254"/>
      </g>
      <g id={id+'cliff'}>
        <path d="M-120 0L-89-10-34-9 37-14 83-8 112 0 139 42H-158Z" fill="#12334a"/>
        <path d="M-105 0L-78 3-74 24-93 14-115 28ZM-53 0L-18 2-31 32-43 15ZM39 0L98 1 102 23 65 11 48 30Z" fill="#30546a"/>
        <path d="M-120 0L-89-10-34-9 37-14 83-8 112 0 60-2 2 5-57 1Z" fill="#40877b"/>
        <path d="M-105-4L-92-10-15-10 70-12 94-5 19-4-22-1Z" fill="#92bc90"/>
      </g>
    </defs>
    <image width="540" height="204" preserveAspectRatio="xMidYMid slice" href={`/art/tides/${skies[shift]}.webp`}/>
    {wind > 0 && <g key={shift} stroke="white" fill="none" strokeWidth="2" strokeLinecap="round">
      {Array.from({length:wind*2},(_,i) => <path key={i} d={`M${i*79%400} ${16+i*47%89}q29 -5 56 0t33 -4`}
        className={s.gust} style={{animationDelay:i*.15+'s'}}/>)}
    </g>}
    {site===2 && <g className={s.rain} stroke="#cff4ff" opacity=".42">
      {Array.from({length:60},(_,i) => <path key={i} d={`M${i*97%575} ${i*53%243-42}l-5 10`}/>)}
    </g>}
    <g className={s.ripples} fill="none" strokeLinecap="round">
      {Array.from({length:42},(_,i) => <path key={i} stroke={i%3 ? '#a9ecff' : sun} strokeWidth={i%3?1:2} opacity=".6"
        d={`M${i*37%270} ${139+i*11%64}h${6+i%7*3}`}/>)}
    </g>
    <g stroke="#18324b" fill="none" strokeWidth="2">
      <path d="M170 81q8-3 11 3 3-6 10-6m3-10q6 0 8 5 3-6 10-5m7 6q4-2 7 3 2-5 8-6"/>
    </g>
    <use href={'#'+id+'cliff'} transform="translate(456 174) scale(1.65 1.2)"/>
    {[[273,169,.7],[303,158,1.26],[318,159,.8],[495,151,1.6],[522,153,2.15],[539,165,1.65]].map(([x,y,k]) =>
      <use key={x} href={'#'+id+'fir'} transform={`translate(${x} ${y}) scale(${k})`}/>)}
    <path d="M0 176H335" stroke="#112639" strokeWidth="8"/>
    <path d="M22 177V204M74 177V204M133 177V204M192 177V204M251 177V204" stroke="#143149" strokeWidth="8"/>
    <path d="M100 173H349" stroke="#508c9b" strokeWidth="3"/>
    {running && wind>0 && <path key={shift} d="M100 173H349" stroke={glow} strokeWidth="4" strokeDasharray="15 12" className={s.flow}/>}
    <path d="M87 172L94 65H101L108 172Z" fill={url('steel')} stroke="#355579"/>
    <path d="M84 173V157H111V173Z" fill="#fa9554"/>
    <g transform="translate(97 65)">
      <g key={shift+Number(running)*4} className={wind ? s.rotor : ''} style={{animationDuration:4.8/Math.max(1,wind)+'s', animationIterationCount:Math.max(1,wind)}}>
        {[0,120,240].map(a => <use key={a} href={'#'+id+'blade'} transform={`rotate(${a})`}/>)}
        <circle r="8" fill="#def8ff" stroke="#345173" strokeWidth="2"/><circle r="4" fill="#f27752"/>
      </g>
    </g>
    <path d="M325 161V107L353 92H431L460 106V161Z" fill="#17314d" stroke="#0b233e" strokeWidth="3"/>
    <path d="M324 109L355 99H465V159H324Z" fill={url('steel')}/>
    <path d="M324 109H356V159H324Z" fill="#416482"/>
    <path d="M315 109L347 90H447L470 104H354Z" fill="#ef7351" stroke="#402d45" strokeWidth="2"/>
    <path d="M367 126H455M367 143H455" stroke="#244763" strokeWidth="13"/>
    <path d="M370 126H453M370 143H453" stroke={lit?glow:'#54829a'} strokeDasharray="9 4" strokeWidth="8"/>
    <path d="M338 155V121H348V155Z" fill="#132e4c"/>
    <path d="M390 91L401 67 413 91Z" fill="#254661"/>
    <g transform="translate(401 66)">
      <g className={s.dish} style={{transform:`rotate(${job===2?-55:job===1?-28:0}deg)`}}>
        <path d="M-32-14Q0 27 32-14Z" fill={url('steel')} stroke="#254665" strokeWidth="2"/>
        <path d="M-20-14L0-32 20-14" stroke="#263c5c" fill="none" strokeWidth="3"/>
        <circle cy="-32" r="5" fill={glow}/>
        {running && lit && <g stroke="#fff9ba" strokeWidth="3" fill="none" className={s.signal}>
          <path d="M-15-41Q0-52 15-41M-25-51Q0-69 25-51"/>
        </g>}
      </g>
    </g>
    <rect x="343" y="172" width="139" height="25" rx="6" fill="#0a1c35" stroke="#6288a5"/>
    {Array.from({length:capacity},(_,i) => <rect key={i} x={350+i*126/capacity} y="178" width={126/capacity-3}
      height="13" rx="2" className={i < stored && running ? s.charging : s.cell} style={{animationDelay:i*.09+'s'}} fill={i<stored?'#74ffe6':'#2d475e'}/>)}
  </svg>;
}
