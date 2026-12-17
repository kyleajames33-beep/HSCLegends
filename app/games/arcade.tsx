'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { CircleHelp, Zap, ArrowLeft } from 'lucide-react';
import { Energy, FullScreen, Recharge } from '@/components/game-screen';
import { practiceDeck, type BattleQuestion } from '@/lib/campaign-practice';
import { orderedDeck } from '@/lib/campaign-turn';
import { subjectModules } from '@/lib/syllabus';
import { SUBJECTS } from '@/lib/questions';
import { arenas } from '@/lib/eclipse';
import { createClient } from '@/lib/supabase/client';
import { missions, route, type Mode } from './missions';
import { Vault, Traverse, Orbit } from './movement';
import { Reef, Memory } from './puzzles';
import { StationRun, Regatta, Courier } from './strategy';
import s from './arcade.module.css';

export type Controls = {
  paused:boolean; spend:()=>void;
  finish:(win:boolean)=>void; seed:number;
};

const decks = [
  {name:'Biology · Heredity', cards:practiceDeck},
  ...arenas.map(a => ({ name:'Biology · '+a.topic, cards:a.cards.map(c => ({
    stem:c.stem, options:c.options, correct_index:c.key, explanation:c.why,
  })) })),
];

const capacity = 8;
const initial = 4;

export default function Arcade({mode}:{mode:Mode}) {
  const [attempt,restart] = useState(0);
  const [page,setPage] = useState<'intro'|'play'|'help'|'charge'|'finish'>('intro');
  const [won,setWon] = useState(false);
  const [energy,setEnergy] = useState(initial);
  const [index,setIndex] = useState(0);
  const [second,setSecond] = useState(false);
  const [topic,setTopic] = useState<{name:string;cards:BattleQuestion[]}>(decks[0]);
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState('');
  const [done,setDone] = useState<string[]>([]);
  const info = missions[mode];
  const number = route.indexOf(mode);
  const next = route.slice(number+1).concat(route.slice(0,number)).find(m=>!done.includes(m));
  const paused = page!=='play' || energy===0;
  const charge = useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    if (page==='play' && energy===0) charge.current?.focus();
  },[page,energy]);
  const sheet = useRef<HTMLDialogElement>(null);
  const briefing = page==='intro' || page==='help' || page==='finish';
  useEffect(()=>{
    if (!briefing) return;
    const dialog=sheet.current!;
    dialog.showModal();
    return ()=>dialog.close();
  },[briefing]);

  useEffect(()=>{
    try {
      const completed=route.filter(m=>localStorage.getItem('coast:'+m)==='1');
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDone(completed);
    } catch { /* Private browsing without storage still allows a full run. */ }
  },[]);

  async function change(value:string) {
    setError('');
    let deck=decks.find(d=>d.name===value);
    if (!deck) {
      const [id,code] = value.split('/');
      const subject = SUBJECTS.find(x=>x.id===id);
      if (!subject) return;
      const unit=subjectModules(subject.id).find(m=>m.code===code);
      if (!unit) return;
      setLoading(true);
      try {
        const {data,error} = await createClient().rpc('get_module_questions',{
          p_subject:id,p_module:code,p_limit:48,
        });
        if (error) throw error;
        const cards=orderedDeck(data??[],unit.year);
        if (cards.length<2) throw Error();
        deck={name:subject.label+' · '+unit.name+' (module)', cards};
      } catch { setError('Couldn’t load that unit. Your current deck is still available.'); }
      finally { setLoading(false); }
    }
    if (deck && topic.name!==deck.name) { setTopic(deck); setIndex(0); }
  }

  function finish(win:boolean) {
    setWon(win);
    setPage('finish');
    if (win) {
      setDone(prev=>prev.includes(mode) ? prev : [...prev,mode]);
      try { localStorage.setItem('coast:'+mode,'1'); } catch { /* optional */ }
    }
  }

  const control:Controls={paused,spend:()=>setEnergy(n=>Math.max(0,n-1)),finish,seed:attempt};
  return <main className={s.game} style={{backgroundImage:'url(/art/'+info.art+'.webp)'}}>
    <header className={s.header}>
      <Link href="/games" aria-label="Back to Play"><ArrowLeft size={21}/></Link>
      <h1>{info.title}</h1>
      <Link href={'/'+mode}>{info.classic} ↗</Link>
      <button onClick={()=>setPage('help')} aria-label="Mission and questions"><CircleHelp size={21}/></button>
      <FullScreen/>
    </header>
    <div className={s.play}>
      <section key={attempt} className={s.stage} aria-label={info.name} inert={paused}>
        {mode==='heist' && <Vault {...control}/>}
        {(mode==='play'||mode==='knockout') && <Traverse {...control} climb={mode==='knockout'}/>}
        {mode==='type' && <Orbit {...control}/>}
        {mode==='match' && <Memory {...control}/>}
        {mode==='specimens' && <Reef {...control}/>}
        {mode==='tycoon' && <StationRun {...control}/>}
        {mode==='duel' && <Regatta {...control}/>}
        {mode==='gamble' && <Courier {...control}/>}
      </section>
      <footer className={s.dock}>
        <div><Energy value={energy} max={capacity}/>
          <button onClick={()=>setPage('help')}>{topic.name} ▾</button></div>
        <button ref={charge} className={s.gold} disabled={energy===capacity} onClick={()=>{setSecond(false);setPage('charge');}}>
          <Zap size={17}/>{energy===capacity?'Full':energy?'Recharge':'Recharge to resume'}</button>
      </footer>
    </div>
    {briefing && <dialog ref={sheet} aria-labelledby="mission" className={s.sheet}
      onCancel={e=>{ e.preventDefault(); if (!loading && page!=='finish') setPage('play'); }}>
      <div className={s.eyebrow}>Blackout · {number+1} / 9 · Solo practice</div>
      <h2 id="mission">{page==='finish' ? won ? 'Signal restored' : 'Signal lost' : info.name}</h2>
      <p>{page==='finish' ? won ? info.win : info.loss : info.story}</p>
      {page==='finish' ? <>
        <p>{done.length}/9 missions complete on this device</p>
        {won && (next ? <Link className={s.gold} href={'/games/'+next}>Continue to {missions[next].title} →</Link>
          : <Link className={s.gold} href="/campaign">All signals restored · Enter Campaign →</Link>)}
        <button onClick={()=>{restart(n=>n+1);setEnergy(initial);setPage('play');}}>Try again</button>
      </> : <>
        <p><b>{info.goal}</b></p>
        <button disabled={loading} className={s.gold} onClick={()=>setPage('play')}>{page==='intro'?'Start mission':'Resume'} →</button>
        <details open={page==='help'}>
          <summary>Recharge · {topic.name}</summary>
          <p>Start with 4 energy. Answer up to two questions per break for +3 each. Your game pauses while you recharge.</p>
          <label>Choose a topic
            <select disabled={loading} value="" onChange={e=>change(e.target.value)}>
              <option value="" disabled>{loading?'Loading…':topic.name}</option>
              {decks.map(d=><option key={d.name}>{d.name}</option>)}
              {SUBJECTS.map(subject=><optgroup key={subject.id} label={subject.label}>
                {subjectModules(subject.id).map(m=><option key={m.code} value={subject.id+'/'+m.code}>{m.name}</option>)}
              </optgroup>)}
            </select>
          </label>
          {error && <p role="alert">{error}</p>}
          <p>Practice only. No coins or marks.</p>
        </details>
      </>}
      <div className={s.links}><Link href="/games">All games</Link><Link href={'/'+mode}>{info.classic} ↗</Link></div>
    </dialog>}
    {page==='charge' && <Recharge key={index} cards={topic.cards} index={index} title={topic.name}
      gain={Math.min(3,capacity-energy)} second={second} last={second || energy===capacity}
      onAnswer={correct=>{if(correct)setEnergy(e=>Math.min(capacity,e+3));}}
      onClose={(answered,more)=>{
        if (answered) setIndex(i=>i+1);
        if (more) setSecond(true); else setPage('play');
      }}/>}
  </main>;
}
