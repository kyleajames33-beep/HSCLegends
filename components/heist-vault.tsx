'use client';

import { memo, useId } from 'react';
import { HEIST_BOARD as B } from '@/lib/heist';
import { beamsAt, type Point } from '@/lib/heist-run';
import styles from './heist-vault.module.css';

// The machined floor is static. Only the moving pieces need per-frame updates.
const Floor = memo(function Floor({ color, id }: { color: string; id: string }) {
  return (
    <g>
      <defs>
        <pattern id={id+'tile'} width="10" height="10" patternUnits="userSpaceOnUse">
          <rect x=".15" y=".15" width="9.7" height="9.7" rx=".6" fill="#ffffff06" stroke="#020916" strokeWidth=".3"/>
          <path d="M1 1h1m6 8h1" stroke="#849cba" strokeWidth=".25" opacity=".5"/>
        </pattern>
        <pattern id={id+'stripe'} width="4" height="4" patternTransform="rotate(35)" patternUnits="userSpaceOnUse">
          <rect width="2" height="4" fill="#ffce79"/>
        </pattern>
        <radialGradient id={id+'glow'}>
          <stop stopColor={color} stopOpacity=".45"/><stop offset="1" stopColor={color} stopOpacity="0"/>
        </radialGradient>
        <linearGradient id={id+'steel'} x2="0" y2="1">
          <stop stopColor="#abc7dc"/><stop offset=".35" stopColor="#59728b"/><stop offset="1" stopColor="#243a54"/>
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="#101d30"/>
      <ellipse cx="50" cy="20" rx="58" ry="44" fill={`url(#${id}glow)`}/>
      <rect y="39" width="100" height="22" fill="#224155" opacity=".6"/>
      <rect y="63" width="100" height="23" fill={color} opacity=".12"/>
      <rect width="100" height={B.entryY} fill={`url(#${id}tile)`}/>
      <g fill="none" stroke="#82acc0" strokeWidth=".4" opacity=".5">
        <path d="M4 32V9L9 4H91L96 9V32M5 44V56H27L32 51M95 44V56H89M5 80H12L17 85M95 80H79L73 74H57"/>
        <circle cx="50" cy="20" r="16.4" strokeDasharray=".7 1.2"/>
        <circle cx="50" cy="20" r="13.2"/>
        {Array.from({length:12},(_,i) => <path key={i} transform={`rotate(${i*30} 50 20)`} d="M49 5H51V6H49Z" fill="#8bacc9" />)}
      </g>
      {[0,1].map(side => (
        <g key={side} transform={side ? 'translate(100) scale(-1 1)' : undefined}>
          {[11,22,44,66].map(y => (
            <g transform={`translate(1 ${y})`} key={y}>
              <rect width="2" height="8" rx=".6" fill="#060f1d"/>
              <path d="M1 1V7" stroke="#83e5ff" strokeWidth=".6"/>
            </g>
          ))}
          {[10,22].map(y => (
            <g key={y} transform={`translate(8 ${y})`}>
              <rect width="10" height="8" rx=".7" fill="#112135" stroke="#58718b" strokeWidth=".4"/>
              <path d="M2 2H8M2 4H8M2 6H6" stroke="#4b647e" strokeWidth=".8"/>
              <circle cx="8" cy="6" r=".55" fill="#55f9d0"/>
            </g>
          ))}
        </g>
      ))}
      {B.walls.map((w,i) => (
        <g key={i}>
          <rect x={w.x} y={w.y+1} width={w.w} height={w.h} fill="#050a15"/>
          <rect x={w.x} y={w.y} width={w.w} height={w.h} rx=".35" fill={`url(#${id}steel)`}/>
          <rect x={w.x + (w.x ? 0 : w.w - 6)} y={w.y} width="6" height={w.h} fill={`url(#${id}stripe)`}/>
        </g>
      ))}
      <path d="M29 39l3 -2 3 2m30 24l3 -2 3 2" fill="none" stroke="#a6ebe8" strokeWidth=".7"/>
      <rect y={B.entryY} width="100" height={100-B.entryY} fill="#103e46"/>
      <path d={`M0 ${B.entryY}h100`} stroke="#6cffe1" strokeWidth=".65" strokeDasharray="4 1"/>
      <g fill="#9affea" textAnchor="middle" fontSize="3.5" fontWeight="800" letterSpacing=".4">
        <text x="21" y="94.5">EXIT ↓</text><text x="79" y="94.5">↓ EXIT</text>
      </g>
    </g>
  );
});

export function Scout({ x, y, carrying }: Point & { carrying: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy="1.8" rx="3.3" ry="1.6" fill="#0008"/>
      <circle r={B.playerR} fill="#050e20" stroke={carrying ? '#ffd460' : '#caffff'} strokeWidth=".65"/>
      <path d="M-1.9 -.9Q0 -2.4 1.9 -.9L1.4 .4H-1.4Z" fill="#6bffed"/>
      <path d="M-1 1.9H1" stroke={carrying ? '#ffbe2a' : '#87a9cd'} strokeWidth="1.2"/>
    </g>
  );
}

type BoardProps = {
  tSec: number; teamColor: string; grabbed: number[];
  raiderX?: number; raiderY?: number; grabProgress?: number; detectionProgress?: number;
  target?: Point | null; paused?: boolean; children: React.ReactNode;
  onPointerMove?: React.PointerEventHandler<SVGSVGElement>;
  onPointerDown?: React.PointerEventHandler<SVGSVGElement>;
  onPointerLeave?: React.PointerEventHandler<SVGSVGElement>;
  onClick?: React.MouseEventHandler<SVGSVGElement>;
};

export function VaultBoard({ tSec, teamColor, grabbed, raiderX, raiderY, grabProgress, detectionProgress,
  children, target, paused, onPointerMove, onPointerDown, onPointerLeave, onClick }: BoardProps) {
  const id = useId();
  const beams = beamsAt(tSec);
  const lines = [
    [beams.sweep,63,beams.sweep,B.entryY],
    [50,50,beams.middle.x,beams.middle.y],
    [beams.top.x,beams.top.y,beams.opposite.x,beams.opposite.y],
  ];
  return (
    <svg viewBox="0 0 100 100" className={styles.board} style={{ cursor: 'crosshair' }}
      role="img" aria-label="Vault map. Three gold pads. Exit at the bottom."
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave} onClick={onClick}>
      <Floor color={teamColor} id={id}/>
      <defs><clipPath id={id+'middle'}><rect y="39" width="100" height="22"/></clipPath></defs>
      {B.pads.map((p,i) => (
        <g key={i} transform={`translate(${p.x} ${p.y})`}>
          <circle r={B.padR} fill="#101828" stroke={grabbed.includes(i) ? '#5af4cf' : '#ffd05c'} strokeWidth=".65"/>
          {grabbed.includes(i) ?
            <>
              <path className={styles.opened} d="M-2 0l1.5 1.5L2 -1.5" fill="none" stroke="#5af4cf" strokeWidth="1.2"/>
              <g className={styles.haul} opacity="0" fill="#ffe6a5">
                <path d="M-3 0l.8 -2h4.4L3 0v1h-6Z"/>
                <circle cx="4" cy="-2" r=".6"/><circle cx="-4" cy="-3" r=".45"/>
              </g>
            </> :
            <>
              <circle className={styles.pulse} r="5.5" fill="none" stroke="#ffcf60" strokeDasharray="1 1" strokeWidth=".45"/>
              <path d="M-3 1L-2 -1H2L3 1V2H-3Z" fill="#e58d31"/>
              <path d="M-3 1H3L2 -1H-2ZM-1.7 -.4H1.7L1 -2.4H-1Z" fill="#ffe581"/>
            </>}
        </g>
      ))}
      {lines.map(([x1,y1,x2,y2],i) => (
        <g key={i} clipPath={i===1 ? `url(#${id}middle)` : undefined}>
          {paused ? <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#aaffff" opacity=".5" strokeDasharray="1 1" strokeWidth=".45"/> :
            [4.4,1.5,.45].map((width,k) => <line key={width} x1={x1} y1={y1} x2={x2} y2={y2}
            stroke={k===2 ? '#fff5da' : '#ff3756'} strokeWidth={width} opacity={k ? 1 : .27}/>)}
        </g>
      ))}
      {children}
      {target && <circle className={styles.target} cx={target.x} cy={target.y} r="2.6" stroke="#b1ffff" fill="none" strokeWidth=".5" strokeDasharray="1.4 .6"/>}
      {raiderX !== undefined && raiderY !== undefined && (
        <>
          <Scout x={raiderX} y={raiderY} carrying={!!grabbed.length}/>
          {[grabProgress,detectionProgress].map((value,i) => value ? (
            <circle key={i} cx={raiderX} cy={raiderY} r={3.7+i} fill="none" pathLength="1"
              stroke={i ? '#ff5576' : '#ffee89'} strokeWidth="1" strokeDasharray={`${value} 1`}/>
          ) : null)}
        </>
      )}
    </svg>
  );
}

export function Sentry({x,y,color}: Point & {color:string}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={B.sentryR} fill={color} fillOpacity=".3" stroke={color} strokeWidth=".5" strokeDasharray="1.5 1"/>
      <path className={styles.drone} d="M-2 -2L2 2M2 -2L-2 2" stroke="white" strokeWidth="1.2"/>
      <circle r="1.5" fill="#0c1428" stroke="#ff977c" strokeWidth=".6"/>
    </g>
  );
}
