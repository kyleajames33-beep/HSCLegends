import { useEffect, useRef, useState } from 'react';
import { DoorOpen, Hourglass, LockKeyhole, RotateCcw, Shield, Swords, TriangleAlert, Undo2 } from 'lucide-react';
import { FullScreen } from '@/components/game-screen';
import PlayerFighter, { type FighterId } from '@/components/player-fighter';
import CampaignLandscape from '@/components/campaign-landscape';
import { danger,depart,gate,step,trail } from '@/lib/campaign-trail';
import type { Cues } from './use-cues';
import type { Bonus } from '@/lib/campaign-turn';
import type { Subject } from '@/lib/questions';
import s from './crossing.module.css';

export default function Crossing({cues,subject,fighter,rift,back,enter}:{
  cues:Cues; subject:Subject; fighter:FighterId; rift:boolean; back:()=>void; enter:(crew:Bonus[])=>void
}){
  const [history,save]=useState([depart()]);
  const [preview,forecast]=useState(false);
  const [notice,say]=useState('');
  const map=trail(subject,rift);
  const state=history.at(-1)!;
  const here=state.path.at(-1)!;
  const reached=here===gate;
  const available=Array.from({length:25},(_,i)=>i).filter(i=>i!==here&&step(map,state,i));
  const canWait=!!step(map,state,here);
  const focus=useRef<HTMLDivElement>(null);
  const trapped=!reached&&!available.length&&!canWait;
  const both=state.crew.length===2;
  const objective=state.crew.length?'Reach the gate or find your second ally.':'Reach either ally, then the gate at the top.';
  const hint=preview?'Preview only. These stones turn red after your next move.':trapped?'Cut off. Undo to take another route.':notice||(!state.time?map.story:
    !available.length?'Wait for the red wave to move.':both?'Both safe. Get them through the gate.':objective);

  function move(tile:number){
    const next=step(map,state,tile);
    if(!next){
      say(tile===gate&&!state.crew.length?'Find an ally to open the gate.':
        danger(map,state.time,tile)?'A red wave will hit there. Take another path.':'That jump is out of reach.');
      return;
    }
    cues.play(next.crew.length>state.crew.length||tile===gate?'rescue':here===tile?'wait':'step');
    save([...history,next]);
    say(tile===map.scout?'“I’m Kit. I can cut through their armour.”':
      tile===map.medic?'“Mara here. I’ll shield you from a hit.”':tile===here?'You held position. The wave moved.':'');
    focus.current?.focus({preventScroll:true});
  }

  useEffect(()=>{
    function key(e:KeyboardEvent){
      if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||reached||preview)return;
      const offset:Record<string,number>={ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5};
      if(Object.hasOwn(offset,e.key)){
        e.preventDefault();
        move(here+offset[e.key]);
      }
    }
    window.addEventListener('keydown',key);
    return ()=>window.removeEventListener('keydown',key);
  });

  return <main className={s.trail}>
    <CampaignLandscape subject={subject}/>
    <header><button onClick={back}>← Back</button><b>{map.name}</b>{cues.control}<FullScreen/></header>
    <section className={s.sky} aria-label="Rescue trail">
      <div className={s.board} data-preview={preview} ref={focus} tabIndex={-1} role="group" aria-label={'Row '+(Math.floor(here/5)+1)+', column '+(here%5+1)+'. Use arrows or tap a lit stone.'}>
        {Array.from({length:25},(_,tile)=>{
          const broken=map.missing.includes(tile)||state.path.includes(tile)&&tile!==here;
          if(broken)return <div key={tile} className={s.gap} aria-hidden/>;
          const red=!reached&&danger(map,state.time+Number(preview),tile);
          const lit=!preview&&available.includes(tile);
          const ally=tile===here?null:tile===map.scout?'Kit':tile===map.medic?'Mara':null;
          const name=tile===here?'You':ally|| (tile===gate?state.crew.length?'Gate':'Locked gate':'Stone');
          return <button key={tile} disabled={!lit} data-red={red} data-ally={!!ally} data-exit={tile===gate}
            aria-label={name+' · Row '+(Math.floor(tile/5)+1)+' column '+(tile%5+1)+(red?' · Danger':lit?' · Jump':'')}
            onClick={()=>move(tile)}>
            {ally&&<div className={s.ally}><PlayerFighter char={ally==='Kit'?'robot':'female-adventurer'}/>
              <b>{ally}</b></div>}
            {tile===gate&&!reached&&(state.crew.length?<DoorOpen/>:<LockKeyhole/>)}
            {red&&<TriangleAlert className={s.warning}/>}
            {lit&&!ally&&tile!==gate&&<i/>}
          </button>;
        })}
        <div className={s.runner} style={{left:10+here%5*20+'%',top:10+Math.floor(here/5)*20+'%'}}>
          <div key={state.path.length}><PlayerFighter char={fighter}/></div>
        </div>
      </div>
    </section>
    <footer>
      <div className={s.crew}>
        <span data-safe={state.crew.includes('pierce')}><Swords size={16}/> Kit {state.crew.includes('pierce')?'✓':'· Pierce'}</span>
        <span data-safe={state.crew.includes('ward')}><Shield size={16}/> Mara {state.crew.includes('ward')?'✓':'· Ward'}</span>
        <b>{state.crew.length}/2</b>
      </div>
      {reached?<><h1>{both?'No one left behind':state.crew[0]==='pierce'?'Kit opens the gate':'Mara holds the gate'}</h1>
        <p>{both?'Both allies can help once each.':'You can undo to look for the other ally.'} Call for help before attacking. {both&&!rift?'Win to unlock the Rift.':''}</p></>
        :<><p role="status">{hint}</p>
        <div className={s.preview}><small>Tap a lit stone. It breaks as you leave. Red shifts each turn. Find an ally to open the gate.</small>
          <button aria-pressed={preview} onClick={()=>forecast(!preview)}>{preview?'Back to play':'Next wave'}</button>
        </div></>}
      <div className={s.controls}>
        <button disabled={!state.time||preview} onClick={()=>{save(history.slice(0,-1));say('');}}><Undo2 size={17}/> Undo</button>
        <button aria-label="Restart trail" onClick={()=>{forecast(false);save([depart()]);say('');}}><RotateCcw size={17}/></button>
        {reached?<button className={s.fight} onClick={()=>enter(state.crew)}>Fight together →</button>
          :<button disabled={!canWait||preview} onClick={()=>move(here)}><Hourglass size={16}/> Wait</button>}
      </div>
    </footer>
  </main>;
}
