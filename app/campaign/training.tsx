import { useEffect, useRef, useState } from 'react';
import { LockKeyhole, Shield, Sun, Eclipse } from 'lucide-react';
import PlayerFighter, { FIGHTER_LABEL, type FighterId } from '@/components/player-fighter';
import { FullScreen } from '@/components/game-screen';
import { talents, talentOrder, type Legacy } from '@/lib/campaign-legacy';
import type { Talent, Tactic } from '@/lib/campaign-turn';
import s from './armoury.module.css';

const icons={flare:Sun,tide:Shield,eclipse:Eclipse};

export default function Training({fighter,legacy,selected,rival,apply,back,practice}:{
  fighter:FighterId; legacy:Legacy; selected?:Talent; rival?:Tactic;
  apply:(talent?:Talent,opponent?:Tactic)=>void; back:()=>void; practice:boolean;
}){
  const [choice,setChoice]=useState(selected??legacy.skills[0]??'flare');
  const [challenge,enable]=useState(!!rival);
  const title=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{title.current?.focus({preventScroll:true});},[]);
  const ready=legacy.skills.includes(choice);
  const detail=talents[choice];
  return <main className={s.room}>
    <header><button onClick={back}>← Back</button><b>Fighter skills</b><FullScreen/></header>
    <section className={s.stand} data-weapon={choice==='tide'?'bow':choice==='eclipse'?'hammer':'sabre'}>
      <div className={s.ring} key={choice}><PlayerFighter char={fighter} pose={ready?'special':'idle'}/></div>
    </section>
    <section className={s.menu}>
      <h1 ref={title} tabIndex={-1}>{FIGHTER_LABEL[fighter]} · Rank {legacy.skills.length+1}</h1>
      <nav aria-label="Choose a skill">{talentOrder.map(id=>{
        const Icon=icons[id];
        return <button key={id} aria-pressed={choice===id} onClick={()=>setChoice(id)}>
          <Icon/>{talents[id].name}
          <small>{legacy.skills.includes(id)?'Ready':'Locked'}</small>
        </button>;
      })}</nav>
      <strong aria-live="polite">{detail.effect} · Once per battle</strong>
      <p>{ready?'Activate on the turn you need it.':detail.goal+' Get two different recharge questions right first try in each qualifying win.'}</p>
      {legacy.rival?<><button aria-pressed={challenge} onClick={()=>enable(!challenge)}>
        Nemesis rematch · {challenge?'On':'Off'}
      </button><small> {legacy.skills.length>=2?
        'Twin form · '+(legacy.rival==='breach'?'Thorns first. ':'Mirror first. ')+'Each turn alternates between 12 extra reply damage and 12 less core power.':
        legacy.rival==='breach'?
        'Thorns add 12 damage to replies against core attacks on odd turns.':
        'A mirror cuts 12 power from core attacks on odd turns.'} Strike the arm or Brace to bypass it.</small></>:
        <small><LockKeyhole size={14} className="inline"/> Earn a skill to unlock the Nemesis rematch.</small>}
      <button className={s.equip} disabled={!ready&&legacy.skills.length>0}
        onClick={()=>apply(ready?choice:undefined,challenge?legacy.rival:undefined)}>
        {ready?'Equip '+detail.name:legacy.skills.length?'Choose an unlocked skill':'Return to briefing'}
      </button>
      <small>{practice?'Practice':'Stage'} · This fighter and subject on this device</small>
    </section>
  </main>;
}
