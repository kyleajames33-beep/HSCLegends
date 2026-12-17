import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, Shield, X } from 'lucide-react';
import type { Cues } from './use-cues';
import type { Subject } from '@/lib/questions';
import { barrage, evade, type Exchange } from '@/lib/campaign-turn';
import CampaignLandscape from '@/components/campaign-landscape';
import BossArt from '@/components/boss-art';
import PlayerFighter, { type FighterId } from '@/components/player-fighter';
import { FullScreen } from '@/components/game-screen';
import s from './defence.module.css';

const colours:Record<Subject,string>={
  biology:'#ff9f6d',chemistry:'#ffff8f',physics:'#8dddff',
  'maths-standard':'#ffc5ff','maths-advanced':'#6dfbe0','maths-ext1':'#d5aeff',
};

export default function Defence({scene,cues,exchange,subject,fighter,max,done}:{
  scene?:string; cues:Cues;exchange:Exchange;subject:Subject;fighter:FighterId;max:number;done:(turn:Exchange)=>void;
}) {
  const region=subject==='biology'?exchange.before.chapter:undefined;
  const waves=barrage(exchange.before.round,subject,exchange.before.tactic,exchange.before.chapter);
  const [steps,record]=useState<number[]>([]);
  const [firing,volley]=useState(false);
  const [slow,setSlow]=useState(false);
  const swipe=useRef<{x:number;y:number;id:number}|null>(null);
  const lane=steps.at(-1)??2;
  const beat=firing?steps.length-1:steps.length;
  const row=waves[beat];
  const next=waves[beat+1];
  const hit=firing&&row[lane]==='#';
  const result=evade(exchange,subject,steps)!;
  const best=exchange.received-Math.floor(exchange.received*.75);
  function move(i:number){
    if(firing||!evade(exchange,subject,[...steps,i]))return;
    cues.play(row[i]==='#'?'hit':'evade');
    record([...steps,i]); volley(true);
  }
  useEffect(()=>{
    if(!firing)return;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer=setTimeout(()=>{
      if(steps.length===waves.length) done(evade(exchange,subject,steps)!);
      else volley(false);
    },reduced?120:slow?1450:870);
    return ()=>clearTimeout(timer);
  },[firing,steps,waves.length,subject,exchange,done,slow]);
  useEffect(()=>{
    function key(e:KeyboardEvent){
      if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
      if(['ArrowLeft','ArrowDown','ArrowRight'].includes(e.key)){
        e.preventDefault();
        move(lane+(e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0));
      }
    }
    window.addEventListener('keydown',key);
    return ()=>window.removeEventListener('keydown',key);
  });

  return <main className={s.defence} data-tactic={exchange.before.tactic} data-slow={slow} data-subject={subject} data-attack={exchange.attack.name} data-region={region}>
    <section className={s.scene}>
      <CampaignLandscape subject={subject} scene={scene}/>
      <header><div><b>{exchange.attack.name} · {beat+1}/{waves.length}</b>
        <small>Boss {exchange.after.enemy}/{max} · You {exchange.before.hp}/100</small></div>
        <button aria-pressed={slow} onClick={()=>setSlow(!slow)} disabled={firing}>Slow</button>{cues.control}<FullScreen/></header>
      <div className={s.arena} data-firing={firing}
        onPointerDown={e=>{
          if(firing||!e.isPrimary||(e.target as Element).closest('button'))return;
          swipe.current={x:e.clientX,y:e.clientY,id:e.pointerId};
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerCancel={()=>{swipe.current=null;}}
        onPointerUp={e=>{
          const start=swipe.current;
          swipe.current=null;
          if(!start||e.pointerId!==start.id)return;
          const dx=e.clientX-start.x;
          if(Math.abs(dx)>Math.max(28,Math.abs(e.clientY-start.y)))move(lane+Math.sign(dx));
        }}>
        <div className={s.boss}><BossArt subject={subject} frac={exchange.after.enemy/max} pose={firing?'attack':'idle'}/></div>
        <div className={s.lanes} aria-hidden>
          {row.split('').map((cell,i)=><div key={i} data-danger={cell==='#'}>
            {cell==='#'&&<><i style={{color:colours[subject]}}/><span/></>}
          </div>)}
        </div>
        <div className={s.runner} data-hit={hit} style={{left:10+20*lane+'%'}}>
          <PlayerFighter char={fighter} pose={hit?'hurt':'idle'}/>
          {firing&&!hit&&<Shield/>}
        </div>
        <div className={s.tiles}>{row.split('').map((cell,i)=><button key={i} disabled={firing||Math.abs(i-lane)>1}
          data-danger={cell==='#'} aria-label={'Lane '+(i+1)+(cell==='#'?' danger':' safe')+(lane===i?' current':'')}
          onClick={()=>move(i)}>{cell==='#'?<X/>:<Shield/>}</button>)}</div>
      </div>
    </section>
    <section className={s.commands}>
      <h1>Dodge the volley{exchange.before.tactic==='drain'&&beat===waves.length-1?' · Echo':''}</h1>
      <p>Swipe one lane or stay on a shield to cut damage. {exchange.skill!=='guard'?'Dodge every hit for a boost.':'Brace blocks damage before you dodge.'}</p>
      <div className={s.forecast}>{next?<><b>Next</b>{next.split('').map((c,i)=><span key={i} data-danger={c==='#'} aria-label={'Lane '+(i+1)+(c==='#'?' danger':' safe')}>{c==='#'?'×':'✓'}</span>)}</>:<b>Final wave</b>}</div>
      <div className={s.actions}>
        <button disabled={firing||lane===0} onClick={()=>move(lane-1)}><ArrowLeft/> Left</button>
        <button disabled={firing} onClick={()=>move(lane)}><ArrowDown/> Stay</button>
        <button disabled={firing||lane===4} onClick={()=>move(lane+1)}>Right <ArrowRight/></button>
      </div>
      <div className={s.result}><span role="status">{firing?(hit?'Hit':'Evaded'):steps.length?(exchange.received-result.received)+' blocked':'Best case · −'+best+' HP'}</span>
        <button disabled={firing} onClick={()=>done(result)}>Skip · Take {result.received}</button></div>
    </section>
  </main>;
}
