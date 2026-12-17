import { useEffect, useRef, useState } from 'react';
import { Check, Compass, Flag, MapPin, RotateCcw } from 'lucide-react';
import { FullScreen } from '@/components/game-screen';
import AnswerTile from '@/components/answer-tile';
import MathText from '@/components/math-text';
import CampaignLandscape from '@/components/campaign-landscape';
import type { BattleQuestion } from '@/lib/campaign-practice';
import { subjectModules } from '@/lib/syllabus';
import type { Subject } from '@/lib/questions';
import { routeProgress, reviewQueue, type Stop } from '@/lib/campaign-route';
import s from './journey.module.css';

export default function Journey({moduleCode,clears,visits,chapter,subject,deck,stops,start,answers,reviewed,mark,choose,close}:{
  moduleCode?:string; clears:string[]; visits:string[]; chapter:string; subject:Subject; deck:BattleQuestion[]; stops:Stop[]; start:number;
  answers:boolean[]; reviewed:number; mark:()=>void; choose?:(offset:number)=>void; close:()=>void;
}){
  const chapters=subjectModules(subject);
  const [selection,select]=useState(start);
  const [reviewing,review]=useState(false);
  const [picked,pick]=useState<number|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const heading=useRef<HTMLHeadingElement>(null);
  const feedback=useRef<HTMLDivElement>(null);
  const progress=routeProgress(stops,start,answers);
  const queue=reviewQueue(answers,deck.length);
  const current=queue[reviewed];
  const q=deck[current];
  const lesson=progress.find(stop=>current>=stop.offset&&current<stop.offset+stop.count);
  const selected=stops.find(stop=>stop.start===selection)!;
  const remaining=queue.length-reviewed;
  const unvisited=stops.find(stop=>stop.stamp&&!visits.includes(stop.stamp));
  const completed=reviewing&&!q;

  useEffect(()=>{
    const el=dialog.current!;
    el.showModal();
    return ()=>el.close();
  },[]);
  useEffect(()=>{
    heading.current?.focus({preventScroll:true});
    dialog.current?.scrollTo(0,0);
  },[reviewing,reviewed]);

  useEffect(()=>{
    if(picked!==null){
      feedback.current?.focus({preventScroll:true});
      feedback.current?.scrollIntoView({block:'nearest'});
    }
  },[picked]);

  return <dialog ref={dialog} className={s.room} aria-labelledby="journey-heading" onCancel={e=>{e.preventDefault();close();}}>
    <div className={s.sky}><CampaignLandscape subject={subject}/></div>
    <div className={s.layout}>
      <header><button onClick={close}>← {choose?'Briefing':'Results'}</button><Compass size={23}/><FullScreen/></header>
      <div className={s.title}>
        <small>{chapter}</small>
        <h1 id="journey-heading" ref={heading} tabIndex={-1}>{completed?'Review complete':reviewing?'Camp review':'Chapter map'}</h1>
        <p>{choose?'Choose where to start. After the last stop, recharges return to the first.':
          reviewing?'Practice only. Your battle score and rewards stay fixed.':
          answers.length+' of '+deck.length+' attempted · '+answers.filter(Boolean).length+' right on the first pass'}</p>
      </div>
      {!reviewing&&<details className={s.chapters}>
        <summary>Chapter journey · {chapters.filter(m=>clears.includes(m.code)).length}/{chapters.length} won</summary>
        <p>Wins and visits on this device for this fighter. A win can leave questions unseen.</p>
        <ol>{chapters.map((m,i)=><li key={m.code} aria-current={moduleCode===m.code?'step':undefined}>
          <b>{i+1}</b> {m.name} {clears.includes(m.code)&&<span>✓ Won</span>}
        </li>)}</ol>
      </details>}
      {!reviewing?<section className={s.route} aria-label="Lessons in this set">
        <small>{deck[0].id?'This battle’s sample':'Heredity starter'} · {deck.length} questions</small>
        {choose&&unvisited&&progress.some(stop=>stop.stamp&&visits.includes(stop.stamp))&&<button
          className={s.resume} onClick={()=>choose(unvisited.start)}>First unvisited · {unvisited.label} →</button>}
        <ol>{progress.map(stop=>{
          const active=selection===stop.start;
          const done=stop.seen===stop.count;
          const icon=choose?active?<MapPin size={20}/>:<Flag size={17}/>:done&&stop.correct===stop.count?<Check size={20}/>:stop.seen?<RotateCcw size={17}/>:<Flag size={17}/>;
          const body=<><span>{icon}</span><div><b>{stop.label}</b><small>{choose?
            (active?'Start here · ':'')+stop.count+(stop.count===1?' question':' questions'):
            stop.seen?stop.seen+'/'+stop.count+' attempted · '+stop.correct+' right':'Unseen · '+stop.count}{choose&&stop.stamp&&visits.includes(stop.stamp)?' · Visited':''}</small></div></>;
          return <li key={stop.start} data-done={!choose&&done&&stop.correct===stop.count}>
            {choose?<button aria-pressed={active} onClick={()=>select(stop.start)}>{body}</button>:<div>{body}</div>}
          </li>;
        })}</ol>
      </section>:completed?<section className={s.card}>
        <h2>Back at camp</h2><p>You revisited every missed or unseen question in this set. Your first pass stays on the map.</p>
      </section>:<section className={s.card}>
        <small>{reviewed+1} / {queue.length} · {lesson?.label} · {answers[current]===false?'Missed':'Unseen'}</small>
        <h2><MathText text={q.stem}/></h2>
        {picked===null?q.options.map((option,i)=><AnswerTile key={i} index={i} onClick={()=>pick(i)}><MathText text={option}/></AnswerTile>):
          <div role="status" ref={feedback} tabIndex={-1}>
            <b>{picked===q.correct_index?'Correct':'Try that idea again'}</b>
            {picked!==q.correct_index&&<p>Your choice · <MathText text={q.options[picked]}/></p>}
            <p>Answer · <MathText text={q.options[q.correct_index]}/></p>
            <p><MathText text={q.explanation}/></p>
          </div>}
      </section>}
      <footer>{choose?<button className={s.go} onClick={()=>choose(selection)}>Start at {selected.label} →</button>:
        !reviewing&&remaining?<button className={s.go} onClick={()=>review(true)}>Review missed &amp; unseen · {remaining}</button>:
        reviewing&&!completed?<>{picked!==null&&<button className={s.go} onClick={()=>{pick(null);mark();}}>{remaining===1?'Finish review':'Next question →'}</button>}</>:
        <button className={s.go} onClick={close}>Back to results</button>}</footer>
    </div>
  </dialog>;
}
