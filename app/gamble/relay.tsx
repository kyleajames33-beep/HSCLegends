import { memo, useId } from 'react';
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
  const flare = useId();
  const active = charged || !!deal;
  const lost = deal && deal.mine === 'steal' && deal.theirs === 'steal';
  const tint = lost ? '#ff6868' : charged || deal ? '#fff2ac' : '#dac2ff';
  return <svg aria-hidden="true" viewBox="0 0 560 200" className={`${styles.scene} ${small ? styles.small : ''}`}>
    <defs>
      <radialGradient id={flare}><stop stopColor="#fff1ae"/><stop offset="1" stopColor="#ffac78" stopOpacity="0"/></radialGradient>
    </defs>
    <image width="560" height="200" preserveAspectRatio="xMidYMid slice" href="/art/alpine/dusk.webp"/>
    <image width="560" height="200" preserveAspectRatio="xMidYMid slice" href="/art/alpine/night.webp"
      className={styles.night} opacity={active?1:0}/>
    {[false,true].map(right => <g key={String(right)} transform={right?'translate(560 0) scale(-1 1)':undefined}>
      <Station tint={right?'#ffc184':'#78ffe8'}/>
    </g>)}
    <path d="M94 38Q280 86 466 38" fill="none" stroke="#211c43" strokeWidth="6"/>
    <path d="M94 38Q280 86 466 38" fill="none" stroke={tint} strokeWidth={charged?3:1.5} strokeDasharray={lost?'4 10':'9 3'}/>
    {banked && <g className={styles.deposit}>
      <circle r="18" fill={`url(#${flare})`}/>
      <path d="M0-8 8 0 0 8-8 0Z" fill="#ffde8e" stroke="#fffbd6" strokeWidth="2"/>
    </g>}
    <g key={deal?.round ?? String(charged)}>
      {([false,true] as const).map(right=>{
        const flow = deal && !lost && (right ? deal.theirs === 'steal' || deal.mine === 'share' : deal.mine === 'steal' || deal.theirs === 'share');
        return <g key={String(right)} transform={right?'translate(560 0) scale(-1 1)':undefined}>
          {flow && <g transform="translate(76 38)">
            <circle className={styles.arrival} r="22" fill="none" stroke={right?'#ffbd85':'#78ffe8'} strokeWidth="4"/>
          </g>}
          {(!deal||flow) && <g className={flow?styles.send:styles.receive}>
            <path d="M-36 0L0-3V3Z" fill={flow?'#ffe386':'#a9d9ff'} opacity={flow ? .95 : .6}/>
            <circle cx="0" cy="0" r={charged||flow?15:9} fill={`url(#${flare})`}/>
            <circle r={flow?6:3} fill="white"/>
          </g>}
        </g>;
      })}
      <circle cx="280" cy="62" r={charged||deal?31:19} fill={`url(#${flare})`} className={styles.aura}/>
      <path d="M280 44l16 18-16 18-16-18Z" fill="#372341" stroke={tint} strokeWidth="2"/>
      <path fill={tint} d={lost?'M273 58l3-3 4 4 4-4 3 3-4 4 4 4-3 3-4-4-4 4-3-3 4-4Z':'M283 50l-10 14h6l-2 10 10-15h-6Z'}/>
      {lost && Array.from({length:12},(_,i)=><g key={i} transform={`translate(280 62) rotate(${i*30})`}><path d="M0 21v12" stroke={tint} strokeWidth="3" className={styles.spark}/></g>)}
    </g>
  </svg>;
});
