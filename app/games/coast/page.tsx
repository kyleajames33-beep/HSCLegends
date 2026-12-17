'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, MoonStar, ArrowRight, ArrowLeft } from 'lucide-react';
import { FullScreen } from '@/components/game-screen';
import { route, missions, type Mode } from '../missions';
import { cleared, nightOps } from '../expedition';
import s from './coast.module.css';

// Coordinates follow the landmarks in the portrait atlas.
const pins=[[18,85],[44,68],[88,69],[46,36],[67,42],[86,46],[16,13],[55,19],[83,7]];
export default function Coast(){
  const [normal,day]=useState<Mode[]>([]);
  const [advanced,after]=useState<Mode[]>([]);
  const [night,switchTo]=useState(false);
  const [rescued,land]=useState(false);
  const [cursor,select]=useState(0);
  useEffect(()=>{
    function load(){
      const done=cleared();
      const extra=cleared(true);
      day(done); after(extra);
      let home=false;
      try { home=localStorage.getItem('coast:rescue')==='1'; } catch { /* optional */ }
      land(home);
      const dark=home&&done.length===route.length;
      switchTo(dark);
      const next=route.findIndex(m=>!(dark?extra:done).includes(m));
      select(next===-1 ? route.length-1 : next);
    }
    load();
    window.addEventListener('pageshow',load);
    return ()=>window.removeEventListener('pageshow',load);
  },[]);
  const done=night?advanced:normal;
  const mode=route[cursor];
  const locked=night&&!normal.includes(mode);
  const info=night?nightOps[mode]:missions[mode];
  const complete=rescued && normal.length===9 && advanced.length===9;
  return <main className={s.page}>
    <header><Link href="/games" aria-label="Back to Play"><ArrowLeft/></Link>
      <h1>Blackout</h1><button disabled={!normal.length} aria-pressed={night} onClick={()=>switchTo(!night)}><MoonStar size={16}/> Night shift</button>
      <FullScreen/>
    </header>
    <section className={s.atlas} aria-label="Coastal stations">
      <div className={s.paper} data-night={night}>
        <svg aria-hidden viewBox="0 0 100 150">
          {pins.slice(1).map(([x,y],i)=><path key={i} data-done={done.includes(route[i])}
            d={`M${pins[i][0]},${pins[i][1]*1.5} L${x},${y*1.5}`}/>)}
        </svg>
        <i aria-hidden className={s.beacon}/>
        {route.map((m,i)=><button key={m} type="button" aria-pressed={i===cursor}
          aria-label={`${i+1}. ${missions[m].title}${done.includes(m)?', restored':night&&!normal.includes(m)?', locked':''}`}
          onClick={()=>select(i)} data-done={done.includes(m)} data-locked={night&&!normal.includes(m)}
          style={{left:pins[i][0]+'%',top:pins[i][1]+'%'}}>
          <span>{done.includes(m)?<Check size={19}/>:i+1}</span>
        </button>)}
        <Link className={s.flight} href="/games/flight">{rescued?'Fleet home ✓':normal.length===9?'Final rescue →':'Flight school ↗'}</Link>
        <b>{night?'Night shift':'Stations'} · {done.length}/9</b>
      </div>
    </section>
    <footer>
      <small>{complete?'All 18 missions complete · Fleet home':!night&&normal.length===9?rescued?'Fleet home · Coast online':'Coast online · Final rescue ready':missions[mode].title+' · '+(cursor+1)+' / 9'}</small>
      <h2>{night?nightOps[mode].title:missions[mode].name}</h2>
      <p aria-live="polite">{locked?'Restore this station in the main story to unlock its night shift.':done.includes(mode)?info.win:info.story}</p>
      {normal.length===9&&!rescued&&!night&&<Link href="/games/flight">Launch the final rescue →</Link>}
      <Link href={'/games/'+mode+(night&&!locked?'?night=1':'')}>{locked?'Start day mission':done.includes(mode)?'Replay':'Deploy'} · {missions[mode].title}<ArrowRight size={18}/></Link>
    </footer>
  </main>;
}
