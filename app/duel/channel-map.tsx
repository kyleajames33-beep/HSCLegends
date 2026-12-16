import { memo } from 'react';
import { exits, links, ports, position, type Chart, type Port, type Voyage } from '@/lib/channel-race';
import css from './channel.module.css';

const points: Record<Port, [number, number]> = {
  A:[34,140], B:[116,46], C:[116,234], D:[200,140], E:[284,46], F:[284,234], G:[366,140],
};
export const bays = ['coral','moon','ember'];

function ends(edge: string) {
  const [x,y] = points[edge[0] as Port];
  const [toX,toY] = points[edge[1] as Port];
  return { x,y,toX,toY };
}

const Sea = memo(function Sea({ site }: { site: number }) {
  return <>
    <image width="400" height="280" preserveAspectRatio="xMidYMid slice" href={`/art/tides/${bays[site]}.webp`}/>
    <rect width="400" height="280" fill="#051c36" opacity=".19"/>
    <g className={css.ripple} stroke="#e3fffa" opacity=".32" fill="none">
      {Array.from({length:32},(_,i) => <path key={i} d={`M${i*61%400} ${i*97%280}q6 3 12 0t12 0`}/>)}
    </g>
    <g transform="translate(363 23)">
      <path d="M0 0L-93 13V-16Z" fill="#fff4ae" opacity=".19" className={css.light}/>
      <circle r="10" fill="#092444"/><circle r="8" fill="#f57354"/><circle r="5" fill="#fff6c3"/>
    </g>
    <g transform="translate(43 240)">
      <circle r="21" stroke="#ffe9b1" fill="#13243b" opacity=".85"/>
      <path d="M-16 0L-4-4 0-17 4-4 16 0 4 4 0 17-4 4Z" fill="#f8cc86"/>
      <path d="M0-17L4-4 0 0 -4-4Z" fill="#ff735a"/>
    </g>
    <g fill="none" stroke="#d0efff" strokeWidth="1.5" opacity=".68" className={css.birds}>
      <path d="M267 177q6-1 8 3 2-6 8-6m-32 13q5-1 7 2 1-4 7-5m11 11q4-2 6 1 1-4 6-4"/>
    </g>
  </>;
});

const ChartLayer = memo(function ChartLayer({ site, chart, player, rival }: {
  site: number; chart: Chart; player: Voyage; rival?: Voyage;
}) {
  return <>
    <Sea site={site}/>
    {links.map(edge => {
      const {x,y,toX,toY} = ends(edge);
      return <g key={edge}>
        <line x1={x} y1={y} x2={toX} y2={toY} stroke="#e7f9ff" strokeDasharray="5 5" strokeWidth="2" opacity=".74"/>
        {player.path.includes(edge) && <line x1={x} y1={y} x2={toX} y2={toY} stroke="#5bffe0" strokeWidth="5"/>}
        {rival?.path.includes(edge) && <line x1={x} y1={y+4} x2={toX} y2={toY+4} stroke="#ffc174" strokeDasharray="7 3" strokeWidth="3"/>}
      </g>;
    })}
    {links.map(edge => {
      const {x,y,toX,toY} = ends(edge);
      const boost = player.boost === edge;
      return <g key={edge} transform={`translate(${(x+toX)/2} ${(y+toY)/2})`}>
        <rect x="-16" y="-13" width="32" height="26" rx="9" stroke={boost?'#ffe19e':'#90bed5'} fill={boost?'#fde6a9':'#102441'}/>
        <text y="6" textAnchor="middle" fill={boost?'#172038':'white'} fontWeight="700" fontSize="17">{chart.times[edge]/(boost?2:1)}</text>
      </g>;
    })}
    {ports.map(p => {
      const [x,y] = points[p];
      const used = player.path.includes(p);
      return <g key={p} transform={`translate(${x} ${y})`}>
        <circle r="20" fill="#132945" stroke="#081c34" strokeWidth="2"/>
        <circle r="17" fill={used?'#70ffe1':'#f7edce'} stroke={used?'#a3fff7':'#f8b176'} strokeWidth="2"/>
        <text textAnchor="middle" fontWeight="900" fill="#102039" y="7" fontSize="20">{p}</text>
        {chart.gate>0 && p==='D' && <g>
          <rect x="-21" y="-38" width="42" height="20" rx="6" fill="#ffda94"/>
          <text textAnchor="middle" fill="#132945" fontSize="14" fontWeight="800" y="-23">{chart.gate}+</text>
        </g>}
      </g>;
    })}
  </>;
});

function Boat({ race, minute, rival=false }: { race: Voyage; minute: number; rival?: boolean }) {
  const { edge, fraction, waiting } = position(race, minute);
  const { x,y,toX,toY } = ends(edge);
  const angle = Math.atan2(toY-y,toX-x)*180/Math.PI;
  const boosted = edge === race.boost;
  const colour = rival ? '#ffab55' : '#44ffe1';
  // Fan out into two berths so the finish marker stays readable.
  const dock = edge.endsWith('G') ? Math.max(0, (fraction - .75) * 4) : 0;
  const offset = (10 + dock * 21) * (rival ? 1 : -1);
  return <g transform={`translate(${x+(toX-x)*fraction} ${y+(toY-y)*fraction+offset})`}>
    {waiting && <circle className={css.wait} r="15" fill="none" stroke={colour} strokeWidth="3" strokeDasharray="3 2"/>}
    <g transform={`rotate(${angle})`}>
      {!waiting && edge!=='GG' && <path d="M-8-5l-29-6 20 10-11 2 20 4z" fill="#ffffff" opacity=".62"/>}
      {boosted && <g className={css.foam} stroke={colour} strokeLinecap="round" strokeWidth="3">
        <path d="M-18 -5l-24 -7M-21 0h-29M-18 5l-24 7"/>
      </g>}
      <path d="M-12-7H1Q10-6 16 0Q10 6 1 7H-12Z" fill={colour} stroke="#07172b" strokeWidth="2"/>
      <path d="M-5-4H4L7 0 4 4H-5Z" fill="#102442" stroke="#fff" strokeWidth="1.5"/>
    </g>
  </g>;
}

export default function ChannelMap({site,chart,player,rival,minute,onPick}: {
  site:number; chart:Chart; player:Voyage; rival?:Voyage; minute:number; onPick?:(port:Port)=>void;
}) {
  return <div className={css.chart}>
    <svg className={css.map} aria-hidden="true" viewBox="0 0 400 280">
      <ChartLayer site={site} chart={chart} player={player} rival={rival}/>
      {rival && <>
        <Boat race={rival} minute={minute} rival/>
        <Boat race={player} minute={minute}/>
      </>}
    </svg>
    {onPick && exits(player.path.slice(-1)).map(edge => {
      const port = edge[1] as Port;
      const [x,y] = points[port];
      return <button key={edge} type="button" className={css.port} tabIndex={-1}
        aria-label={`Sail to ${port}, ${chart.times[edge]} minutes`}
        style={{ left: x/400*100+'%', top: y/280*100+'%' }}
        onClick={() => onPick(port)}/>;
    })}
  </div>;
}
