'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { CircleHelp, Zap, ArrowLeft, Undo2 } from 'lucide-react';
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
import Rescue from './flight/rescue';
import { BoardContext, checkpoint, save, type Checkpoint } from './checkpoint';
import { cleared, nightOps } from './expedition';
import s from './arcade.module.css';

export type Controls = {
  paused:boolean; spend:()=>void;
  finish:(win:boolean)=>void; seed:number; night:boolean;
};

const lessons=arenas.map(a=>({name:'Biology · '+a.topic,cards:a.cards.map(c=>({
  stem:c.stem,options:c.options,correct_index:c.key,explanation:c.why,
}))}));
const decks = [
  {name:'Biology · Heredity', cards:[...practiceDeck,...lessons[0].cards]},
  ...lessons.slice(1),
];

const capacity = 8;
const initial = 4;
// No question text, answers or user identifiers are written to storage.
// Preserve the exact sampled module through client-side chapter changes.
type Deck = {name:string; cards:BattleQuestion[]};
let sessionDeck:Deck|undefined;
let position=0;

export default function Arcade({mode,flight=false}:{mode:Mode;flight?:boolean}) {
  const [attempt,restart] = useState(0);
  const [page,setPage] = useState<'intro'|'play'|'help'|'charge'|'finish'>('intro');
  const [night,setNight]=useState(false);
  const [board,update]=useState<Checkpoint['board']>({});
  const [prior,remember]=useState<Checkpoint['prior']>(null);
  const [rewind,enable]=useState(false);
  const [moves,count]=useState(0);
  const [resume,offer]=useState<Checkpoint|null>(null);
  const [epoch,reset]=useState(0);
  const [won,setWon] = useState(false);
  const [energy,setEnergy] = useState(initial);
  const [index,setIndex] = useState(0);
  const [second,setSecond] = useState(false);
  const [topic,setTopic] = useState<{name:string;cards:BattleQuestion[]}>(decks[0]);
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState('');
  const [done,setDone] = useState<string[]>([]);
  const [final,setFinal]=useState(false);
  const slot=flight?(final?'rescue':'school'):mode;
  const info = flight ? {
    title:final?'Last flight':'Flight school', classic:'Map', name:final?'Bring them home':'Flight school', art:final?'field/night':'field/dawn',
    story:final?'Nine stations are calling. The evacuation fleet has lost its way over the ridge. Take the lead and guide them home.':'“Tower to Swift. I need a second pilot for the evacuation. Follow my lights and bring the training ship back intact.”',
    goal:final?'Press Fly and drag up or down. Catch 8 gold rings across 12 gates. Red mines damage your hull. Untimed mode lets you line up each pass before moving.':'Catch 4 gold rings in 6 passes. Drag towards gold, avoiding red mines. Fly pauses after the first two passes. Untimed lets you steer at your own pace.',
    win:final?'The fleet follows you beneath the bridge. On the radio, nine voices count the ships in. Every pilot made it home.':'“Those wings are yours, pilot.” Restore all nine stations to unlock the real evacuation.',
    loss:final?'The fleet turned back. Aim within 10 of the gold altitude. Try untimed flight to practise the approach.':'Back to the hangar. Try Untimed, then line up the dotted trail with gold before each pass.',
  } : missions[mode];
  const task=night ? nightOps[mode] : info;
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
    function restore(){
      const completed=cleared();
      const dark=!flight&&completed.includes(mode)&&new URLSearchParams(window.location.search).get('night')==='1';
      const rescue=flight&&completed.length===route.length&&new URLSearchParams(window.location.search).get('training')!=='1';
      setFinal(rescue);
      setDone(completed);
      setNight(dark);
      enable(completed.length>0);
      offer(checkpoint(flight?(rescue?'rescue':'school'):mode,dark));
      if (sessionDeck) { setTopic(sessionDeck); setIndex(position); }
    }
    restore();
  },[mode,flight]);

  useEffect(()=>{
    if (page==='intro'||page==='finish') return;
    save(slot,night,moves ? {board,prior,energy,seed:attempt,moves,rewind} : null);
  },[page,slot,night,board,prior,energy,attempt,moves,rewind]);

  function brief(dark:boolean){
    setNight(dark); offer(checkpoint(slot,dark)); enable(done.length>0);
    update({}); count(0); remember(null); setEnergy(initial); reset(n=>n+1);
    setPage('intro');
    sheet.current?.scrollTo(0,0);
    window.history.replaceState(null,'','/games/'+mode+(dark?'?night=1':''));
  }

  function begin(dark:boolean, saved?:Checkpoint) {
    setNight(dark);
    restart(saved?.seed ?? (page==='finish' && dark===night ? attempt+1 : 0));
    setEnergy(saved?.energy??initial);
    update(saved?.board??{}); remember(saved?.prior??null);
    enable(saved?.rewind??(done.length>0));
    count(saved?.moves??0);
    offer(null); reset(n=>n+1); setPage('play');
  }

  function undo(){
    if (!prior || !rewind) return;
    update(prior); remember(null); enable(false);
    setEnergy(e=>Math.min(capacity,e+1));
    reset(n=>n+1); setPage('play');
  }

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
    if (deck && topic.name!==deck.name) { setTopic(deck); setIndex(0); sessionDeck=deck; position=0; }
  }

  function finish(win:boolean) {
    setWon(win);
    setPage('finish');
    save(slot,night,null);
    if (flight) {
      if (win) {
        try {localStorage.setItem(final?'coast:rescue':'coast:wings','1');} catch { /* optional */ }
      }
    } else if (win && night) {
      try {localStorage.setItem('after:'+mode,'1');} catch { /* optional */ }
    } else if (win) {
      setDone(prev=>prev.includes(mode) ? prev : [...prev,mode]);
      try { localStorage.setItem('coast:'+mode,'1'); } catch { /* optional */ }
    }
  }

  const control:Controls={paused,night,spend:()=>{
    if (rewind) remember(board);
    count(n=>n+1);
    setEnergy(n=>Math.max(0,n-1));
  },finish,seed:attempt};
  return <main className={s.game} style={{backgroundImage:'url(/art/'+task.art+'.webp)'}}>
    <header className={s.header}>
      <Link href="/games" aria-label="Back to Play"><ArrowLeft size={21}/></Link>
      <h1>{info.title}</h1>
      <Link href={flight?'/games/coast':'/'+mode}>{info.classic} ↗</Link>
      <button onClick={()=>setPage('help')} aria-label="Mission and questions"><CircleHelp size={21}/></button>
      <FullScreen/>
    </header>
    <div className={s.play}>
      <BoardContext.Provider value={{board,update}}>
      <section key={epoch} className={s.stage} aria-label={info.name} inert={paused}>
        {mode==='heist' && <Vault {...control}/>}
        {flight&&<Rescue school={!final} {...control}/>}
        {!flight&&(mode==='play'||mode==='knockout') && <Traverse {...control} climb={mode==='knockout'}/>}
        {mode==='type' && <Orbit {...control}/>}
        {mode==='match' && <Memory {...control}/>}
        {mode==='specimens' && <Reef {...control}/>}
        {mode==='tycoon' && <StationRun {...control}/>}
        {mode==='duel' && <Regatta {...control}/>}
        {mode==='gamble' && <Courier {...control}/>}
      </section>
      </BoardContext.Provider>
      <footer className={s.dock}>
        <div><Energy value={energy} max={capacity}/>
          <button onClick={()=>setPage('help')}>{topic.name} ▾</button></div>
        {rewind&&<button className={s.rewind} disabled={!prior||page!=='play'} title="Undo last move once" aria-label="Undo last move once" onClick={undo}><Undo2 size={18}/></button>}
        <button ref={charge} className={s.gold} disabled={energy===capacity} onClick={()=>{setSecond(false);setPage('charge');}}>
          <Zap size={17}/>{energy===capacity?'Full':energy?'Recharge':'Recharge to resume'}</button>
      </footer>
    </div>
    {briefing && <dialog ref={sheet} aria-labelledby="mission" className={s.sheet}
      onCancel={e=>{ e.preventDefault(); if (!loading && page==='help') setPage('play'); }}>
      <div className={s.eyebrow}>{flight?'Blackout · '+(final?'Finale':'Training'):(night?'Night shift':'Blackout')+' · '+(number+1)+' / 9'} · Solo practice</div>
      <h2 id="mission">{page==='finish' ? won ? final?'All pilots home':flight?'Flight complete':'Signal restored' : 'Signal lost' : night ? nightOps[mode].title : info.name}</h2>
      <p>{page==='finish' ? won ? task.win : night?'The crew is ready for another attempt. '+task.goal:info.loss : task.story}</p>
      {page==='finish' ? <>
        <p>{moves} moves · {done.length}/9 stations restored on this device</p>
        {won && !flight && !night && done.length===1 && <p className={s.brief}>Flight recorder unlocked. Undo one move per mission, even after a loss. Answers stay locked.</p>}
        {won && !flight && !night && <button onClick={()=>brief(true)}>Play night shift · {nightOps[mode].title}</button>}
        {!won&&rewind&&prior&&<button className={s.gold} onClick={undo}>Undo last move</button>}
        {won && !flight && !night && (next ? <Link className={s.gold} href={'/games/'+next}>Continue to {missions[next].title} →</Link>
          : <Link className={s.gold} href="/games/flight">Launch the final rescue →</Link>)}
        {flight&&won&&<Link className={s.gold} href="/games/coast">{final?'View the restored coast':'Return to the coast'} →</Link>}
        {night&&won&&<Link className={s.gold} href="/games/coast">Return to the coast →</Link>}
        <button onClick={()=>begin(night)}>Try again</button>
      </> : <>
        <p><b>{task.goal}</b></p>
        {resume && <button disabled={loading} className={s.gold} onClick={()=>begin(night,resume)}>Resume · {resume.moves} {resume.moves===1?'move':'moves'} →</button>}
        <button disabled={loading} className={resume?undefined:s.gold} onClick={()=>page==='intro'?begin(night):setPage('play')}>{page==='intro'?resume?'Start over':'Start mission':'Resume'} →</button>
        {page==='intro'&&!flight&&done.includes(mode)&&<button disabled={loading} onClick={()=>brief(!night)}>{night?'Original mission':'Night shift · '+nightOps[mode].title}</button>}
        {rewind&&<p className={s.brief}>One undo available. It restores the board and one energy.</p>}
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
      <div className={s.links}><Link href="/games">All games</Link><Link href="/games/coast">Map</Link>{!flight&&<Link href={'/'+mode}>{info.classic} ↗</Link>}</div>
    </dialog>}
    {page==='charge' && <Recharge key={index} cards={topic.cards} index={index} title={topic.name}
      gain={Math.min(3,capacity-energy)} second={second} last={second || energy===capacity}
      onAnswer={correct=>{
        sessionDeck=topic; position=index+1;
        if(correct)setEnergy(e=>Math.min(capacity,e+3));
      }}
      onClose={(answered,more)=>{
        if (answered) setIndex(i=>i+1);
        if (more) setSecond(true); else setPage('play');
      }}/>}
  </main>;
}
