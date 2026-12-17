import { usePiece } from './checkpoint';
import { useState } from 'react';
import { Aperture, Check } from 'lucide-react';
import { Animal } from '@/app/specimens/reef-art';
import CardArt from '@/components/card-art';
import { cluster, lift, shuffled, shiftTiles } from '@/lib/blackout';
import type { Controls } from './arcade';
import s from './arcade.module.css';

const names=['Sea star','Scallop','Urchin','Brittle star'];
const reef=[
  0,1,2,3,3,
  1,1,3,2,0,
  2,2,1,0,0,
  0,2,1,1,3,
  0,3,0,1,3,
];

export function Reef({seed,finish,spend,night}:Controls) {
  const [board,fill]=usePiece('board',reef.map(i=>(i+seed)%4));
  const [pick,select]=useState<number|null>(null);
  const [saved,rescue]=usePiece('saved',0);
  const [dives,dive]=usePiece('dives',0);
  const [recent,report]=usePiece('recent','Tap a colony to scan it.');
  const [kinds,track]=usePiece<number[]>('kinds',[]);
  const group=pick===null?[]:cluster(board,pick);
  function scoop() {
    if (!group.length) return;
    const total=saved+group.length;
    const seen=[...new Set([...kinds,board[group[0]]])];
    track(seen);
    fill(lift(board,group,dives+seed*13)); select(null); rescue(total); dive(dives+1);
    report(group.length+' rescued. The tide moves in.'); spend();
    const win=total>=24&&(!night||seen.length===4);
    if (win||dives===5) finish(win);
  }
  return <>
    <div className={s.stats}><b>Rescued {saved}/24</b><span>{night&&kinds.length+'/4 species · '}Dives {6-dives}</span></div>
    <div className={s.field}>
      <div className={s.board} data-reef="">
        {board.map((kind,i)=><button key={i} aria-pressed={group.includes(i)} onClick={()=>select(i)}
          aria-label={names[kind]+' '+(i+1)}>
          <span key={dives}><Animal kind={kind} variant={i}/></span>
        </button>)}
      </div>
    </div>
    <div className={s.caption} role="status">{pick===null?recent:names[board[pick]]+' · '+group.length+' in reach'}</div>
    <div className={s.actions}><button disabled={!group.length} onClick={scoop}>Lift colony {group.length>0&&'+'+group.length}</button></div>
  </>;
}

const icons=['bio-cell','bio-dna','bio-leaf','chem-flask','chem-atom','phys-magnet','phys-bolt','phys-rocket'];
export function Memory({spend,seed,finish,night}:Controls) {
  const [tiles,arrange]=usePiece('tiles',shuffled(icons.concat(icons),seed));
  const limit=night?16:20;
  const [open,flip]=usePiece<number[]>('open',[]);
  const [matched,lock]=usePiece<string[]>('matched',[]);
  const [tries,tick]=usePiece('tries',0);
  const reviewing=open.length===2;
  function reveal(i:number) {
    if (open.length===0) {flip([i]);return;}
    const pair=tiles[open[0]]===tiles[i];
    if (pair) lock([...matched,tiles[i]]);
    flip(pair?[]:[open[0],i]);
    tick(tries+1);
    spend();
    if (pair&&matched.length===7 || tries===limit-1) finish(pair&&matched.length===7);
  }
  return <>
    <div className={s.stats}><b>Restored {matched.length}/8</b><span>Tries {limit-tries}</span></div>
    <div className={s.field}>
      <div className={s.board} data-cards="">
        {tiles.map((id,i)=>{
          const done=matched.includes(id);
          const show=done||open.includes(i);
          return <button key={i} data-done={done} aria-label={'Tile '+(i+1)+(show?' '+id.split('-')[1]:'')}
            disabled={show||reviewing} aria-pressed={show} onClick={()=>reveal(i)}>
            {show?<span><CardArt size={50} card={{card_id:id,art_kind:'emoji',art_ref:''}}/>{done&&<Check/>}</span>:<Aperture/>}
          </button>;
        })}
      </div>
    </div>
    <div className={s.caption} role="status">{reviewing?night?'Miss. All loose tiles will move forward one.':'Two different frames. Remember their positions.':
      open.length?'Find its twin.':matched.length?'Frames locked. The picture clears.':'Turn over any two frames.'}</div>
    {reviewing&&<div className={s.actions}><button onClick={()=>{if(night)arrange(shiftTiles(tiles,matched));flip([]);}}>Turn back over</button></div>}
  </>;
}
