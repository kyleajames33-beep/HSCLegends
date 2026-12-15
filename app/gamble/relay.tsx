import { memo } from 'react';
import type { Deal } from '@/lib/gamble-relay';
import styles from './relay.module.css';

function Station({ tint }: { tint: string }) {
  return <g>
    <path fill="#121631" d="M0 137l52-19 35 6 35-3 28 15 8 18-10 3 5 14-17 3-6 26H0Z"/>
    <path fill="#383054" d="M0 137l54-21 73 4 25 17-27-8-39 3-20-4-41 11Zm135 7 14 4-12 20-8-1-10 25 2-29Z"/>
    <path fill="#080e24" d="M0 157l42-20 34 1 17 12 20-4-6 29-8 15 1 10H0Z"/>
    <path fill="#bf795d" d="M33 127h93l17 7-36-3-28 2-18-4H32Z"/>
    <path fill="#1a1931" stroke="#dc8b64" strokeWidth="1.4" d="M40 126v-15h76v15M47 110v-8h61v8m-53-9 12-38h19l13 38Z"/>
    <path fill="#714354" d="M83 68h3l11 33H87Zm14 44h18v13H99Z"/>
    <path d="M51 116h39m-39 5h31m-21-15h36M76 74v22m-7-12-3 12m17-12 3 12" stroke={tint} strokeWidth="2.6"/>
    <path d="M33 112V74m-4 11h8m-6 6h4m78 18V81m-4 8h8m-6 5h5" stroke="#211831" strokeWidth="2"/>
    <path fill="#232144" stroke="#f1ab72" strokeWidth="1.5" d="M57 56l11 12h17l10-12-8-8H65Z"/>
    <path fill="none" stroke="#f4ab6c" strokeWidth="2.5" d="M61 54Q46 37 61 22m30 32q15-17 0-32M66 61h20M76 20V9"/>
    <circle cx="76" cy="38" r="18" stroke={tint} fill="#232046" strokeWidth="3"/>
    <circle cx="76" cy="38" r="12" stroke={tint} strokeDasharray="4 2" fill="none" strokeWidth="4" className={styles.rotor}/>
    <path fill={tint} d="M76 26l4 8 7 4-7 4-4 8-4-8-7-4 7-4Z"/>
    <circle cx="76" cy="38" r="31" fill={tint} opacity=".17" className={styles.aura}/>
    {[8,23,131,13,38,67,50].map((x,i) => <path key={i} transform={`translate(${x} ${i<3?130:178+i*2}) scale(${i%2?1.4:1})`} fill="#090e20" d="M-10 2l6-10h-4l6-12h-3l5-16 5 16H2L8-8H4L10 2Z"/>)}
  </g>;
}

export const Relay = memo(function Relay({ deal, charged, small, banked }: { banked?: boolean; deal?: Deal; charged?: boolean; small?: boolean }) {
  const lost = deal && deal.mine === 'steal' && deal.theirs === 'steal';
  const tint = lost ? '#ff6868' : charged || deal ? '#fff2ac' : '#dac2ff';
  return <svg aria-hidden="true" viewBox="0 0 560 200" className={`${styles.scene} ${small ? styles.small : ''}`}>
    <defs>
      <linearGradient id="dusk" x2="0" y2="1">
        <stop stopColor="#151c46"/><stop offset=".36" stopColor="#654280"/>
        <stop offset=".65" stopColor="#ed7973"/><stop offset=".83" stopColor="#ffbe79"/><stop offset="1" stopColor="#673958"/>
      </linearGradient>
      <linearGradient id="inlet" x2="0" y2="1"><stop stopColor="#a36186"/><stop offset="1" stopColor="#132344"/></linearGradient>
      <radialGradient id="flare"><stop stopColor="#fff1ae"/><stop offset="1" stopColor="#ffac78" stopOpacity="0"/></radialGradient>
      <pattern id="lights" width="9" height="7" patternUnits="userSpaceOnUse"><path d="M1 1h3m2 4h1" stroke="#ffcc7f" strokeWidth="1.7"/></pattern>
    </defs>
    <path fill="url(#dusk)" d="M0 0h560v200H0z"/>
    {Array.from({length:54},(_,i)=><circle key={i} cx={(i*137)%560} cy={i*i*11%84} r={i%3?0.85:1.45} fill="#ffecd9" opacity={i%2 ? .46 : .87}/>)}
    <circle cx="280" cy="108" r="95" fill="url(#flare)"/>
    <circle cx="280" cy="108" r="38" fill="#ffebae"/>
    <path fill="#ffd5a6" opacity=".43" className={styles.cloud} d="M130 85l42-4 17-7 26 6 47 4Zm167 14 58-7 24-9 55 11-32 4Zm-156 7 97-5 58 6Z"/>
    <path fill="#8a537b" d="M0 80l94-29 67 52 38-18 31 24 13-6 40 29 58-22 35-27 17 10 54-39 113 45v60H0Z"/>
    <path fill="#543864" d="M0 76l128 15 85 42 27-13 40 20 38-19 36-5 63-29 43 10 100-27v90H0Z"/>
    <path fill="url(#inlet)" d="M0 144h560v56H0z"/>
    {Array.from({length:21},(_,i)=><path key={i} stroke="#ffbb92" opacity={.88-i*.035} strokeWidth="2" d={`M${255+i*23%36} ${146+i*2.6}h${16+i*11%24}`}/>)}
    {[0,1].map(side=><g key={side} transform={side?'translate(560 0) scale(-1 1)':undefined}>
      <path d="M0 110l162 12 34 20 45 5-32 6-27 13-182 30Z" fill="#252144"/>
      {Array.from({length:13},(_,i)=>{
        const h=10+(i*19+side*7)%27;
        return <g key={i} transform={`translate(${121+i*9} ${143-h})`}>
          <path d={`M0 ${h}V0h4v-6h2v6h6v${h}Z`} fill="#292449"/>
          <rect y="3" x="2" width="8" height={h-4} fill="url(#lights)"/>
        </g>;
      })}
      <path d="M73 58Q128 174 201 108v37m-90-49q38 59 90 12" fill="none" stroke="#261931" strokeWidth="1.75"/>
      <Station tint={side?'#ffc184':'#78ffe8'}/>
    </g>)}
    <path d="M94 38Q280 86 466 38" fill="none" stroke="#211c43" strokeWidth="6"/>
    <path d="M94 38Q280 86 466 38" fill="none" stroke={tint} strokeWidth={charged?3:1.5} strokeDasharray={lost?'4 10':'9 3'}/>
    {banked && <g className={styles.deposit}>
      <circle r="18" fill="url(#flare)"/>
      <path d="M0-8 8 0 0 8-8 0Z" fill="#ffde8e" stroke="#fffbd6" strokeWidth="2"/>
    </g>}
    <g key={deal?.round ?? String(charged)}>
      {([false,true] as const).map(right=>{
        const flow = deal && !lost && (right ? deal.theirs === 'steal' || deal.mine === 'share' : deal.mine === 'steal' || deal.theirs === 'share');
        return <g key={String(right)} transform={right?'translate(560 0) scale(-1 1)':undefined}>
          {(!deal||flow) && <g className={flow?styles.send:styles.receive}>
            <path d="M-36 0L0-3V3Z" fill={flow?'#ffe386':'#a9d9ff'} opacity={flow ? .95 : .6}/>
            <circle cx="0" cy="0" r={charged||flow?15:9} fill="url(#flare)"/>
            <circle r={flow?6:3} fill="white"/>
          </g>}
        </g>;
      })}
      <circle cx="280" cy="62" r={charged||deal?31:19} fill="url(#flare)" className={styles.aura}/>
      <path d="M280 44l16 18-16 18-16-18Z" fill="#372341" stroke={tint} strokeWidth="2"/>
      <path fill={tint} d={lost?'M273 58l3-3 4 4 4-4 3 3-4 4 4 4-3 3-4-4-4 4-3-3 4-4Z':'M283 50l-10 14h6l-2 10 10-15h-6Z'}/>
      {lost && Array.from({length:12},(_,i)=><g key={i} transform={`translate(280 62) rotate(${i*30})`}><path d="M0 21v12" stroke={tint} strokeWidth="3" className={styles.spark}/></g>)}
    </g>
  </svg>;
});
