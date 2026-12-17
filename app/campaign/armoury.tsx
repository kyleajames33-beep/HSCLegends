import { useState } from 'react';
import { Check, LockKeyhole } from 'lucide-react';
import { FullScreen } from '@/components/game-screen';
import { arsenal, modifiers, paths, weapons, type Loadout, type Path, type Weapon } from '@/lib/campaign-gear';
import s from './armoury.module.css';

export function Relic({weapon}:{weapon:Weapon}){
  return <svg viewBox="0 0 180 180" aria-hidden className={s.relic} data-weapon={weapon}>
    <g stroke="#271934" strokeWidth="2.4" strokeLinejoin="round">
      {weapon==='sabre'?<>
        <path d="M44 122L112 38 163 13 141 64 59 136Z" fill="#fff9db"/>
        <path d="M53 129L163 13 141 64 59 136Z" fill="#f09932"/>
        <path d="M62 112L120 43 148 27 133 55 67 119Z" fill="#bd511b"/>
        <path d="M67 111L137 37" stroke="#fff9a1" strokeWidth="4"/>
        <path d="M14 153L48 119 61 132 27 166Z" fill="#64334f"/>
        <path d="M30 137L55 138 M22 145L46 146 M38 129L59 130" stroke="#ffbc58" strokeWidth="4"/>
        <path d="M14 95L46 108 60 121 73 134 86 166 59 146 34 121Z M10 155L26 149 32 165 18 171Z" fill="#ffce63"/>
        <path d="M37 117L62 116 63 141 41 137Z" fill="#da422b"/>
        <path d="M44 122L56 121 57 133 45 132Z" fill="#fff4a8" stroke="none"/>
      </>:weapon==='bow'?<>
        <path d="M23 38L38 142 142 157" fill="none" stroke="#bdfcff" strokeWidth="2"/>
        <path d="M13 21L46 33 77 32 117 63 148 103 147 134 159 167 127 139 124 110 96 84 70 56 41 53Z" fill="#3f77e0"/>
        <path d="M19 27L60 42 100 70 110 80 138 120 153 161 150 109 130 78 102 50 71 30Z" fill="#a4fffc"/>
        <path d="M55 27L85 17 111 38 102 50 69 42Z M153 125L163 95 142 69 130 78 138 111Z" fill="#6dbef8"/>
        <path d="M19 161L143 37" stroke="#302650" strokeWidth="10"/>
        <path d="M19 161L143 37" stroke="#ffcd7b" strokeWidth="5"/>
        <path d="M118 40L167 13 140 62 137 43Z M28 141L12 146 11 169 34 168 39 152 21 159Z" fill="#84ffff"/>
        <path d="M86 95L104 77 117 91 100 105Z" fill="#ffffff"/>
      </>:<>
        <path d="M10 153L112 51 130 69 28 171Z" fill="#5c416d"/>
        <path d="M24 150L38 156 M35 139L49 145 M46 128L60 134 M57 117L71 123 M68 106L82 112" stroke="#ffab68" strokeWidth="5"/>
        <path d="M55 43L83 10 111 19 161 69 170 97 137 125 106 115 65 74Z" fill="#442557"/>
        <path d="M62 32L83 10 111 19 161 69 170 97 148 118 137 85 95 43Z" fill="#e78fff"/>
        <path d="M49 39L79 6 107 15 76 48 83 85 57 67Z M95 97L132 104 165 73 174 101 141 131 113 123Z" fill="#ffb664"/>
        <path d="M79 56L112 45 135 68 124 101 91 90Z" fill="#9656df"/>
        <path d="M94 65L112 54 126 69 114 87Z" fill="#faeeff"/>
        <path d="M8 147L21 143 37 159 33 172 17 170Z" fill="#ffc671"/>
      </>}
    </g>
  </svg>;
}

export default function Armoury({choice,mastered,equip,back,practice}:{
  choice:Loadout; mastered:Weapon[]; equip:(choice:Loadout)=>void; back:()=>void; practice:boolean
}){
  const [draft,select]=useState(choice);
  const {weapon,path}=draft;
  const item=arsenal[weapon];
  const unlocked=mastered.includes(weapon);
  const {power,exposure}=modifiers(draft);
  return <main className={s.room}>
    <header><button onClick={back}>← Back</button><b>Armoury</b><FullScreen/></header>
    <section className={s.stand} data-weapon={weapon}>
      <div key={weapon} className={s.ring}><Relic weapon={weapon}/></div>
    </section>
    <section className={s.menu}>
      <nav aria-label="Weapon">{weapons.map(w=><button key={w} aria-pressed={w===weapon}
        onClick={()=>select({weapon:w,path:w===choice.weapon?choice.path:'balance'})}>
        <Relic weapon={w}/>{arsenal[w].name}</button>)}</nav>
      <h1>{item.technique}</h1>
      <p>{item.prepare}, then use {item.finish} on the core next turn.</p>
      <strong aria-live="polite">+{power} power · Ignores armour{exposure>0?' · Take '+exposure+' extra':exposure<0?' · Block '+(-exposure):''}</strong>
      <div className={s.paths}>{(Object.keys(paths) as Path[]).map(p=>
        <button key={p} disabled={p!=='balance'&&!unlocked} aria-pressed={p===path} onClick={()=>select({...draft,path:p})}>
          {p!=='balance'&&!unlocked&&<LockKeyhole size={14}/>}{paths[p].name}
        </button>)}</div>
      <small>{unlocked?'Fury adds 6 power and 6 incoming damage. Shelter trades 4 power for 8 defence.':'Unlock both paths by landing this combo, answering two different questions correctly on your first try and winning in one battle.'}</small>
      <button className={s.equip} onClick={()=>equip(draft)}><Check size={18}/> Equip {item.name}</button>
      <small>{practice?'Practice':'Stage'} · Saved for this subject on this device</small>
    </section>
  </main>;
}
