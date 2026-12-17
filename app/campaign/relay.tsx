import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Link2, Moon, Sun, Undo2 } from 'lucide-react';
import { FullScreen } from '@/components/game-screen';
import CampaignLandscape from '@/components/campaign-landscape';
import { circuits, coord, hint, rotate, source, trace, type Circuit, type Relay } from '@/lib/campaign-relay';
import type { Subject } from '@/lib/questions';
import type { Cues } from './use-cues';
import s from './relay.module.css';

const cells=Array.from({length:25},(_,i)=>i);
const point=(i:number)=>[i%5*20+10,Math.floor(i/5)*20+10];
export default function LightRelay({level,scene,subject,back,enter,cues,won,name,outlets}:{
  level:Relay; scene?:string; subject:Subject; back:()=>void; enter:(route:Circuit)=>void;
  cues:Cues; won:string[]; name:string; outlets?:[string,string];
}){
  const [history,update]=useState([level.start]);
  const [tip,suggest]=useState<{goal:Circuit;cell:number}|null>(null);
  function help(goal:Circuit){
    const cell=hint(level,mask,goal);
    suggest(cell===undefined?null:{goal,cell});
  }
  const title=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{title.current?.focus({preventScroll:true});},[]);
  const mask=history.at(-1)!;
  const {path,circuit,dx,dy}=trace(level,mask);
  const points=path.map(point);
  const end=path.at(-1)!;
  if(!circuit&&end!==source){
    const [x,y]=point(end);
    points.push([x+dx*10,y+dy*10]);
  }
  function turn(cell:number){
    const next=rotate(level,mask,cell);
    cues.play(trace(level,next).circuit?'rescue':'step');
    suggest(null);
    update([...history.slice(-99),next]);
  }
  const beam=points.map(pair=>pair.join(',')).join(' ');
  const prism=won.includes('sun')&&won.includes('moon');
  const linked=level.linked.map(coord).join(' and ');
  return <main className={s.room} data-power={circuit}>
    <CampaignLandscape subject={subject} scene={scene}/>
    <header><button onClick={back}>← Back</button><b>Light relay</b>{cues.control}<FullScreen/></header>
    <section className={s.table} aria-label="Beam puzzle">
      <div className={s.board}>
        {cells.map(cell=>{
          const i=level.mirrors.indexOf(cell);
          const falling=i>=0&&!!(mask&(1<<i));
          const socket=cell===level.sun?'sun':cell===level.moon?'moon':undefined;
          const paired=level.linked.includes(cell);
          return i>=0?<button key={cell} aria-label={'Mirror '+coord(cell)+(falling?' descending':' ascending')+(paired?' linked':'')+(path.includes(cell)?' lit':'')}
            data-tip={tip?.cell===cell} data-lit={path.includes(cell)} data-paired={paired} onClick={()=>turn(cell)}>
            <i data-falling={falling}/><span>{coord(cell)}</span>{paired&&<Link2 size={15}/>}
          </button>:socket?<button key={cell} data-socket={socket} data-live={circuit===socket}
            aria-label={circuits[socket].name+' '+coord(cell)+(circuit===socket?' connected':' hint')} onClick={()=>help(socket)}>
            {socket==='sun'?<Sun/>:<Moon/>}
          </button>:<div key={cell} aria-hidden>{cell===source?<ArrowUp/>:null}</div>;
        })}
        <svg key={mask} viewBox="0 0 100 100" aria-hidden>
          <polyline points={beam} pathLength="1"/>
          <polyline points={beam}/>
        </svg>
      </div>
    </section>
    <footer>
      <h1 ref={title} tabIndex={-1}>{name}</h1>
      <p>{prism?'Prism active. Connect either exit for both powers.':'Turn mirrors from C5. Tap ☀ or ☾ for a hint.'} {linked&&linked+' turn together.'}</p>
      {(['sun','moon'] as const).map(id=><div className={s.route} key={id} data-id={id}>
        <b>{circuits[id].name} {coord(level[id])}{won.includes(id)?' ✓':''}
          {outlets&&<em>{outlets[id==='sun'?0:1]}</em>}</b><span>{circuits[id].effect}</span>
      </div>)}
      <small role="status">{tip?'For '+circuits[tip.goal].name+', turn '+coord(tip.cell):circuit?circuits[circuit].name+' online':end===source?'Returned to source':'Beam lost'} · {path.map(coord).join(' → ')}</small>
      <nav>
        <button disabled={history.length===1} aria-label="Undo mirror" onClick={()=>{suggest(null);update(history.slice(0,-1));}}><Undo2 size={19}/></button>
        <button onClick={()=>{suggest(null);update([level.start]);}}>Reset</button>
        <button className={s.go} disabled={!circuit} onClick={()=>circuit&&enter(circuit)}>{circuit?'Fight with '+(prism?'Prism':circuits[circuit].name)+' →':'Connect an exit'}</button>
      </nav>
    </footer>
  </main>;
}
