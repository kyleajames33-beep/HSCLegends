import { useEffect, useMemo, useRef, useState } from 'react';
import { Map as MapIcon, Crosshair, Flame, Shield, Swords, Zap } from 'lucide-react';
import CampaignLandscape from '@/components/campaign-landscape';
import PlayerFighter, { type FighterId } from '@/components/player-fighter';
import BossArt from '@/components/boss-art';
import { Energy, FullScreen, Recharge } from '@/components/game-screen';
import { bossLore } from '@/lib/boss-lore';
import type { CampaignBoss } from '@/lib/campaign';
import type { BattleQuestion } from '@/lib/campaign-practice';
import { lessonStops, reviewQueue, routeFrom } from '@/lib/campaign-route';
import Journey from './journey';
import Training from './training';
import LightRelay from './relay';
import { biology, levels, circuits } from '@/lib/campaign-relay';
import { fresh, legacyKey, readLegacy, readStamps, promote, stamp, talents } from '@/lib/campaign-legacy';
import { barrage, counterForm, intent, type Talent, type Tactic, resolveTurn, skills, stories, type Skill, type Target, type Exchange, type Stats, type Bonus } from '@/lib/campaign-turn';
import { arsenal, armouryKey, earned, paths, readGear, standard, type Loadout, type Weapon } from '@/lib/campaign-gear';
import Armoury, { Relic } from './armoury';
import { useCues } from './use-cues';
import Crossing from './crossing';
import Defence from './defence';
import s from './battle.module.css';

function elapsedSeconds(start:number){
  return Math.max(1,Math.round((Date.now()-start)/1000));
}

const icons = { slash: Swords, volley: Crosshair, nova: Flame, guard: Shield };
const order: Skill[] = ['slash','volley','nova','guard'];

function Health({ label, hp, max }: { label: string; hp: number; max: number }) {
  return <div className={s.health}>
    <div><span>{label}</span><b>{hp}/{max}</b></div>
    <meter min={0} max={max} value={hp} aria-label={label + ' health'}/>
  </div>;
}

type IssuedSheet = Extract<Parameters<typeof Recharge>[0], { issued: object }>;
type IssuedDeal = {
  id: string; moduleCode: string; subject: CampaignBoss['subject']; stage: number;
  fighter: FighterId; loadout: Loadout & { mastered: boolean; talent: Talent | null };
  deck: IssuedSheet['cards']; submit: IssuedSheet['issued']['submit'];
};
type BattleProps = { chapter: string; exit: () => void } & ({ issued: IssuedDeal } | {
  issued?: never;
  moduleCode?:string; saving:boolean; boss: CampaignBoss; deck: BattleQuestion[]; fighter: FighterId; practice: boolean;
  retry: () => void; record: (question: BattleQuestion, correct: boolean) => void;
  win: (seconds: number) => void; rewards: React.ReactNode; nextChapter:React.ReactNode;
});

export default function Battle(props: BattleProps) {
  return <Encounter key={props.issued?.id} {...props}/>;
}

const noLocalCards: BattleQuestion[] = [];
function Encounter(props: BattleProps) {
  const { chapter, exit, issued } = props;
  const local = props.issued ? undefined : props;
  const { moduleCode, fighter } = props.issued ? props.issued : props;
  const { subject, stage } = props.issued ? props.issued : props.boss;
  const max = props.issued ? stage * 100 : props.boss.max_hp;
  const { deck:sample = noLocalCards, saving=false, practice=false, win } = local ?? {};
  const cues=useCues();
  const chapterIndex=Number(moduleCode?.split('-')[1])-1;
  const level=levels[chapterIndex]??levels[0];
  const episode=subject==='biology'?biology[chapterIndex]:undefined;
  const name=episode?.title??stories[subject][0];
  const intro=episode?.opening??stories[subject][1];
  const turn=episode?.shift??stories[subject][2];
  const ending=episode?.ending??stories[subject][3];
  const enemy = bossLore(subject).name.split(' ').at(-1)!;
  const gearKey=armouryKey(subject,practice);
  const heroKey=legacyKey(practice,subject,fighter);
  const atlas=heroKey+'.map';
  const chapterKey=atlas+'.'+(moduleCode??'starter');
  const relayKey=chapterKey+'.relay';
  const [routes,loadRoutes]=useState<string[]>([]);
  const prism=routes.includes('sun')&&routes.includes('moon');
  const [visits,showVisits]=useState<string[]>([]);
  const [clears,showClears]=useState<string[]>([]);
  const [legacy,loadLegacy]=useState(fresh);
  const [talent,equipTalent]=useState<Talent | undefined>(issued?.loadout.talent ?? undefined);
  const [armed,arm]=useState(false);
  const [spent,spend]=useState(false);
  const [mastered,setMastered]=useState<Weapon[]>([]);
  const [storageFailed,markFailure]=useState(false);
  const [mapOpen,showMap]=useState(false);
  const [start,chooseStart]=useState(0);
  const [answers,logAnswer]=useState<boolean[]>([]);
  const [reviewed,advance]=useState(0);
  const [tactic,chooseTactic]=useState<Tactic>('breach');
  const stops=useMemo(()=>issued ? [] : lessonStops(sample),[sample,issued]);
  // The dealer has already rotated the deck. A second rotation changes the graded slot.
  const deck=useMemo(()=>issued ? noLocalCards : routeFrom(sample,start),[sample,start,issued]);
  const count=issued ? issued.deck.length : deck.length;
  const firstPass=answers.filter(Boolean).length;
  const { weapon, path } = issued?.loadout ?? standard;
  const [state,setState] = useState<Stats>({ subject, chapter:chapterIndex+1, gear:{weapon,path,primed:false,landed:false}, hp:100, enemy:max, energy:2, streak:0, round:1 });
  const gear=state.gear!;
  const item=arsenal[gear.weapon];
  const mastery=earned(gear,firstPass,state.enemy===0)&&!mastered.includes(gear.weapon);
  const [bonus,chooseBonus]=useState<Bonus>('pierce');
  const [skill,setSkill] = useState<Skill>('slash');
  const [target,setTarget] = useState<Target>('core');
  const [crew,setCrew]=useState<Bonus[]>([]);
  const [rescue,setRescue]=useState(0);
  const [called,setCalled]=useState<Bonus|null>(null);
  const [assist,call]=useState<Bonus|null>(null);
  const [rift,setRift]=useState(false);
  const [rank,setRank]=useState(0);
  const unlocked=useRef(false);
  const badge='campaign.trail.v1.'+subject;
  const [phase,setPhase] = useState<'intro'|'relay'|'training'|'armoury'|'trail'|'play'|'aim'|'defend'|'strike'|'reply'|'report'|'end'>(issued ? 'play' : 'intro');
  const [exchange,setExchange] = useState<Exchange | null>(null);
  const [index,setIndex] = useState(0);
  const forecast=useRef<HTMLDialogElement>(null);
  const [charging,setCharging] = useState(false);
  const [correct,setCorrect] = useState(0);
  const [used,setUsed] = useState(0);
  const [replay,setReplay] = useState(false);
  const started = useRef(0);
  const resolved = useRef(false);
  const saveFailed=useRef(false);
  const sight = useRef<HTMLSpanElement>(null);
  const [manual,setManual]=useState(false);
  const [dial,setDial]=useState(0);
  const mark = 25+(state.round*17)%51;
  const panel = useRef<HTMLDivElement>(null);
  const playing = phase === 'strike' || phase === 'reply';
  const canDodge=phase==='strike' && !replay && !!exchange?.received;
  const attack = intent(state,max);
  const ready={...state,bonus:assist??state.bonus,talent:armed?talent:undefined};
  const promotion=promote(legacy,state.enemy===0,firstPass,state.tactic,state.twin);
  const rewardsEarned=promotion.skills.filter(id=>!legacy.skills.includes(id));
  const counter=counterForm(state);
  const preview = resolveTurn(ready,max,skill,target);
  const won = state.enemy === 0;
  const finished = won || state.hp === 0;
  const allowed = state.energy < 5 && used < 2;

  function unavailable(){markFailure(true);}

  useEffect(()=>{
    if (issued) return;
    function load(){
      const saved=readLegacy(heroKey);
      loadLegacy(saved);
      showVisits(readStamps(chapterKey));
      loadRoutes(readStamps(relayKey));
      showClears(readStamps(atlas));
      equipTalent(saved.skills.at(-1));
      const stored=readGear(gearKey);
      setMastered(stored.mastered);
      setState(current=>({...current,gear:{...stored.choice,primed:false,landed:false}}));
      try {
        const value=localStorage.getItem(badge);
        setRank(value==='2'?2:value==='1'?1:0);
      } catch { /* Optional device-only unlock. */ }
    }
    load();
  },[issued,badge,gearKey,heroKey,chapterKey,atlas,relayKey]);

  useEffect(() => {
    if (!playing || !exchange) return;
    const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(() => {
      if (canDodge) {
        setPhase('defend');
      } else if (phase === 'strike' && exchange.after.enemy > 0 && !exchange.interrupt && !instant) {
        setPhase('reply');
      } else {
        setState(exchange.after);
        setPhase('report');
      }
    }, instant ? 0 : phase === 'strike' ? 1250 : 1160);
    return () => clearTimeout(timer);
  }, [phase, playing, exchange, canDodge]);

  useEffect(() => {
    if (!win || phase !== 'report' || !won || resolved.current) return;
    resolved.current = true;
    try {
      if(moduleCode)stamp(atlas,moduleCode);
      if(state.circuit)stamp(relayKey,state.circuit);
      const latest=readLegacy(heroKey);
      const result=promote(latest,true,firstPass,state.tactic,state.twin);
      if(result!==latest)localStorage.setItem(heroKey,JSON.stringify(result));
    } catch {saveFailed.current=true;}
    if(mastery){
      try { localStorage.setItem(gearKey+'.'+gear.weapon,'1'); }
      catch {saveFailed.current=true;}
    }
    if(rescue===2){
      try {
        if(localStorage.getItem(badge)!=='2')localStorage.setItem(badge,rift?'2':'1');
        unlocked.current=true;
      } catch { /* Battle rewards are independent of local storage. */ }
    }
    win(elapsedSeconds(started.current));
  }, [phase,won,win,badge,rescue,rift,gearKey,gear.weapon,mastery,moduleCode,atlas,heroKey,firstPass,state.tactic,state.twin,relayKey,state.circuit]);

  useEffect(() => {
    if (phase !== 'reply') {
      panel.current?.focus({ preventScroll:true });
      panel.current?.scrollTo(0,0);
    }
  }, [phase]);

  function visit(i:number){
    const original=(start+i)%sample.length;
    const id=stops.find(point=>original>=point.start&&original<point.start+point.count)?.stamp;
    if(!id||visits.includes(id))return;
    try {showVisits(stamp(chapterKey,id));} catch {unavailable();}
  }

  function equip(choice:Loadout){
    try { localStorage.setItem(gearKey,JSON.stringify(choice)); }
    catch { unavailable(); }
    setState({...state,gear:{...choice,primed:false,landed:false}});
    setPhase('intro');
  }

  function aim() {
    setDial(0);
    setManual(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    setPhase('aim');
  }

  function fire() {
    if (!preview || (phase !== 'play' && phase !== 'aim')) return;
    let critical = false;
    if (phase==='aim' && sight.current) {
      const width = sight.current.getBoundingClientRect().width;
      const goal = sight.current.parentElement!.getBoundingClientRect().width;
      critical = manual ? Math.abs(dial-mark)<=5 : goal>0 && Math.abs(width/goal-1)<.32;
    }
    cues.play(preview.combo?.triggered?gear.weapon:skill);
    setCalled(assist);
    if(armed){spend(true);arm(false);}
    if(assist){
      setCrew(crew.filter(member=>member!==assist));
      call(null);
    }
    chooseBonus('pierce');
    setReplay(false);
    setExchange(critical ? resolveTurn(ready,max,skill,target,true) : preview);
    setPhase('strike');
  }

  const current = playing && exchange ? exchange.before : state;
  const heroPose = phase === 'reply' && exchange?.received ? 'hurt' : phase === 'strike' && exchange?.skill !== 'guard'
    ? exchange?.skill === 'slash' ? 'attack' : 'special' : 'idle';
  const sceneSkill = playing ? exchange?.skill : undefined;
  const hurt = phase === 'strike' && !!exchange?.dealt;
  const shownEnemy = phase === 'reply' && exchange ? exchange.after.enemy : current.enemy;
  const storyBeat = exchange && exchange.before.enemy > max/2 && exchange.after.enemy <= max/2;
  const shown = (phase === 'report' || phase === 'end') && exchange ? exchange.before.round : current.round;
  const reduced = state.enemy <= max/2;
  const power = preview?.dealt ?? 0;
  const incoming = preview?.received ?? 0;
  const empty = state.energy === 0;
  const originalIndex=(index+start)%count;
  const stop=stops.find(point=>originalIndex>=point.start&&originalIndex<point.start+point.count)!;
  const rechargeTitle=(issued ? chapter : stop.label+' · '+(originalIndex-stop.start+1)+'/'+stop.count)+
    (index>=count?' · Repeat':' · '+(index+1)+'/'+count+' in set');
  const shifting=phase==='report'&&storyBeat&&!finished;
  const form=shifting?tactic:state.tactic;
  const nextAttack=shifting?intent({...state,tactic},max):attack;
  const routeButton=<button className={s.route} onClick={()=>showMap(true)}>
    <MapIcon size={18}/><span>Chapter map</span><small>{phase==='intro'?(start?'Start · '+stop.label:chapter):answers.length+'/'+deck.length+' tried · Review'}</small> →
  </button>;

  function beginTrail(hard:boolean){
    started.current=Date.now();
    setRift(hard);
    setPhase('trail');
  }

  if(phase==='relay')return <LightRelay outlets={episode?.outlets} level={level} name={name} scene={episode?.scene} subject={subject}
    cues={cues} won={routes} back={()=>setPhase('intro')} enter={circuit=>{
      cues.play('rescue');
      setState({...state,circuit,prism});
      setPhase('play');
    }}/>;
  if(phase==='training')return <Training fighter={fighter} legacy={legacy} selected={talent} rival={state.rival}
    practice={practice} back={()=>setPhase('intro')} apply={(choice,rival)=>{
      equipTalent(choice); setState({...state,rival,twin:!!rival&&legacy.skills.length>=2}); setPhase('intro');
    }}/>;
  if(phase==='armoury')return <Armoury choice={gear} mastered={mastered} equip={equip}
    back={()=>setPhase('intro')} practice={practice}/>;
  if(phase==='trail')return <Crossing cues={cues} subject={subject} fighter={fighter} rift={rift}
    back={()=>setPhase('intro')} enter={members=>{
      setCrew(members);
      setRescue(members.length);
      setPhase('play');
    }}/>;
  if (phase==='defend' && exchange) return <Defence scene={episode?.scene} cues={cues} exchange={exchange} subject={subject} max={max} fighter={fighter}
    done={result=>{ setExchange(result); setState(result.after); setPhase('report'); }}/>;

  return <main className={s.game} data-playing={playing} data-phase={phase}>
    <div className={s.world} data-move={sceneSkill} data-aim={exchange?.target} data-rage={reduced} data-form={form}>
      <CampaignLandscape subject={subject} scene={episode?.scene}/>
      {state.circuit&&<div aria-hidden className={s.skybeam} data-circuit={state.circuit} data-hit={phase==='strike'&&sceneSkill!=='guard'&&(state.prism||exchange?.target===(state.circuit==='sun'?'core':'arm'))}/>}
      <div className={s.hud}>
        <div className={s.header}>
          <button onClick={exit} disabled={playing || saving}>← Map</button>
          <span>{practice ? 'Practice' : 'Stage '+stage} · Turn {shown}</span>
          {cues.control}<FullScreen/>
        </div>
        <div className={s.meters}>
          <Health label="You" hp={current.hp} max={100}/>
          <Health label={enemy} hp={shownEnemy} max={max}/>
        </div>
      </div>
      {phase==='strike'&&called&&<div className={s.support}>
        <PlayerFighter char={called==='ward'?'female-adventurer':'robot'} pose="special"/>
        <b>{called==='ward'?'Mara · Ward':'Kit · Pierce'}</b>
      </div>}
      <div className={s.ground}>
        <div className={s.hero} data-skill={phase==='strike'?exchange?.before.talent:undefined} data-hurt={heroPose === 'hurt'}>
          <PlayerFighter char={fighter} pose={heroPose}/>
          {(sceneSkill==='guard'||(phase==='strike'&&called==='ward'))&&<i className={s.shield}/>}
        </div>
        <div className={s.foe} data-hurt={hurt}>
          {state.rival&&shownEnemy>0&&<div className={s.crown} aria-hidden key={counterForm(current)} data-counter={counterForm(current)}>
            {[0,1,2,3,4].map(i=><i key={i}/>)}
          </div>}
          {form&&shownEnemy>0&&<div key={form} aria-hidden className={s.aura}>
            {Array.from({length:8},(_,i)=><i key={i} style={{rotate:i*45+'deg'}}/>)}
          </div>}
          <BossArt subject={subject} frac={shownEnemy/max} defeated={!shownEnemy}
            pose={hurt ? 'hurt' : phase === 'reply' ? 'attack' : undefined}/>
          {!issued && phase==='play' && skill!=='guard' && <button className={s.lock} aria-label="Aim for a critical hit" onClick={aim}>
            <i className={s.aim} data-arm={target==='arm'}/><b>Aim +25%</b>
          </button>}
          {phase==='aim' && <i className={s.aim} data-arm={target==='arm'}>
            <span ref={sight} className={s.sight} style={manual ? {animation:'none', scale:1+(dial-mark)/100} : undefined}/>
          </i>}
        </div>
        {phase==='strike'&&exchange?.combo?.triggered&&<div aria-hidden className={s.special} data-weapon={gear.weapon}>
          <Relic weapon={gear.weapon}/><i/><i/><i/>
        </div>}
        {phase === 'strike' && sceneSkill === 'slash' && <i className={s.cut}/>}
        {phase === 'strike' && sceneSkill === 'volley' && <div className={s.volley}><i/><i/><i/></div>}
        {phase === 'strike' && sceneSkill === 'nova' && <i className={s.nova}/>}
        {phase === 'reply' && <i className={s.return} data-attack={exchange?.attack.name}/>}
        {playing && exchange && <div key={phase} className={s.impact}>
          {Array.from({length:12},(_,i) => <i key={i} style={{rotate:i*30+'deg'}}/>)}
          <b>{phase==='strike' && exchange.critical && 'Critical '}{phase==='strike' ? exchange.skill==='guard' ? 'Guard' : '−'+exchange.dealt :
            exchange.received ? '−'+exchange.received : 'Blocked'}</b>
        </div>}
      </div>
    </div>
    <div className={s.panel} ref={panel} tabIndex={-1}>
      <div className={s.inner}>
        {phase === 'intro' && <>
          {routeButton}
          <h1>{name}</h1><p>{intro}</p>
          <div className={s.loadout}>
          <button className={s.gear} onClick={()=>setPhase('armoury')}>
            <Relic weapon={gear.weapon}/>
            <span>Armoury · {item.name}<small>{paths[gear.path].name} · {item.technique}</small></span>
          </button>
          <button onClick={()=>setPhase('training')}>Fighter · Rank {legacy.skills.length+1}
            <small>{talent?talents[talent].name:'View skills'}{state.rival?' · Nemesis':''}</small>
          </button>
          </div>
          {storageFailed&&<small role="status">Device storage unavailable. Changes may be lost.</small>}
          <p>Recharge with up to two questions per turn.</p>
          <div className={s.actions}>
            <button className={s.go} onClick={()=>beginTrail(false)}>Rescue the crew →</button>
            <button className={s.relay} onClick={()=>{started.current=Date.now();setPhase('relay');}}>Light relay {prism?'◆':routes.length+'/2'}</button>
          </div>
          <div className={s.actions}>
            {rank>0&&<button onClick={()=>beginTrail(true)}>Rift trail {rank===2?'✓':'→'}</button>}
            <button onClick={() => {started.current=Date.now(); setPhase('play');}}>Enter battle directly</button>
          </div>
        </>}
        {phase === 'play' && <>
          <div className={s.line}><Energy value={state.energy}/>
            <button className={s.scout} onClick={()=>forecast.current?.showModal()} aria-haspopup="dialog">Scout</button>
            <span className={s.danger}>{attack.name} · {attack.damage} {counter==='thorns'||state.circuit?'base':'incoming'}{attack.charge?' ⚡':''}{attack.armour ? ' · '+attack.armour+' armour' : ''}</span>
          </div>
          {state.circuit&&<small className={s.combo} data-on="true">{state.prism?'Prism · Core +9, take +5 · Arm +6, block 4':
            circuits[state.circuit].name+' · '+circuits[state.circuit].effect}</small>}
          {state.rival&&<small className={s.combo} data-on={!!counter}>{counter==='thorns'?'Thorns · Core hits risk 12 extra damage':
            counter==='mirror'?'Mirror · Core hits lose 12 power':'Nemesis recovering · Core exposed'}</small>}
          <div className={s.skills}>
            {order.map(key => {
              const Icon=icons[key];
              const option=resolveTurn(ready,max,key,target);
              return <button key={key} aria-pressed={skill===key} disabled={!option} onClick={() => {setSkill(key);if(key==='guard'&&talent!=='tide')arm(false);if(key==='guard'&&assist==='pierce')call(null);}}>
                <Icon size={21}/><b>{skills[key].name}</b><small>{skills[key].cost || 'Free'} {key!=='guard' && '⚡'}</small>
              </button>;
            })}
          </div>
          {skill !== 'guard' && <div className={s.targets}>
            <button aria-pressed={target==='core'} onClick={() => setTarget('core')}>Core · Full power</button>
            <button aria-pressed={target==='arm'} onClick={() => setTarget('arm')}>Arm · Weaken reply</button>
          </div>}
          {!!crew.length&&!state.bonus?<div className={s.allies}>
            {crew.map(member=><button key={member} aria-pressed={assist===member}
              disabled={member==='pierce'&&skill==='guard'} onClick={()=>call(assist===member?null:member)}>
              {member==='pierce'?'Kit · Pierce +6':'Mara · Block 8'} {assist===member?'✓':'×1'}
            </button>)}
          </div>:<p className={s.tip}>{state.bonus==='ward'?'Ward · Blocks up to 8 extra damage this turn.':
            state.bonus==='pierce'?(skill==='guard'?'Brace forfeits your piercing strike.':'Pierce · +6 power through armour this turn.'):
            skill==='guard' ? 'Block up to 14 damage and save your energy.' :
            skill==='volley' ? 'Three bolts pierce armour.' : skill==='nova' ? preview?.interrupt ?
              attack.name+' interrupted. No counterattack.' : 'A streak of 2 lets Nova cancel charged attacks.' :
              'A streak of 3 or 5 powers up your slash.'}</p>}
          {talent&&!spent&&<button className={s.talent} aria-pressed={armed} disabled={skill==='guard'&&talent!=='tide'}
            onClick={()=>arm(!armed)}>{talents[talent].name} ×1 · {talents[talent].effect}</button>}
          <div className={s.line} aria-live="polite"><b>Deal {power}</b><span>Streak {state.streak}</span><b>{preview?.after.enemy===0 ? 'Finisher' : incoming>=state.hp ? 'Dodge or fall' : incoming?'Up to −'+incoming+' HP':'No damage'}</b></div>
          <div className={s.actions}>
            <button onClick={() => setCharging(true)} disabled={!allowed}><Zap size={16}/> {state.energy===5 ? 'Full' : allowed ? 'Recharge' : 'Spent'}</button>
            <button className={s.go} onClick={fire}>Use {skills[skill].name} →</button>
          </div>
          <small className={s.combo} data-on={gear.primed}>{preview?.combo?.triggered?
            item.technique+' · +'+preview.combo.power+' power through armour':
            gear.primed?item.technique+' ready · '+item.finish+' on core now':
            item.prepare+' → '+item.finish+' on core'}</small>
          {!allowed&&empty&&<small>Brace to start the next turn.</small>}
        </>}
        {phase==='aim' && <>
          <h2>{skills[skill].name} · Precision</h2>
          {manual ? <label>Set focus to {mark} · Current {dial}
            <input aria-label="Focus" type="range" min={0} max={100} value={dial} onChange={e=>setDial(+e.target.value)}/>
          </label> : <p>Strike when the white ring meets the target for 25% extra damage. A miss still does normal damage.</p>}
          <div className={s.actions}>
            <button onClick={()=>manual ? setPhase('play') : setManual(true)}>{manual?'Cancel':'Untimed aim'}</button>
            <button className={s.go} onClick={fire}>Strike</button>
          </div>
        </>}
        {playing && exchange && <div className={s.line} role="status">
          <h2>{replay && 'Replay · '}{phase==='strike' ? exchange.combo?.triggered?item.technique:skills[exchange.skill].name : exchange.attack.name}</h2>
          <button onClick={() => {if(canDodge) setPhase('defend'); else {setState(exchange.after); setPhase('report');}}}>Skip animation</button>
        </div>}
        {phase==='report' && exchange && <>
          <div className={s.kicker}>Turn {shown} · {exchange.critical && 'Critical '}{skills[exchange.skill].name}</div>
          <h2>{won ? 'Victory' : finished ? 'You fell' : exchange.interrupt ? exchange.attack.name+' cancelled' : storyBeat ? 'The tide turns' : 'Exchange complete'}</h2>
          {exchange.before.talent&&<b className={s.combo} data-on="true">{talents[exchange.before.talent].name} used</b>}
          {exchange.combo?.triggered&&<b className={s.combo} data-on="true">{item.technique} · {paths[gear.path].name} · +{exchange.combo.power} power</b>}
          {!finished&&gear.primed&&<b className={s.combo} data-on="true">Next turn · {item.finish} on core for {item.technique}</b>}
          <p role="status">{exchange.dealt} damage dealt · {exchange.received} taken · {state.energy} energy left</p>
          <p>{won ? ending : finished ? 'The rescue route is still open. Try targeting the arm before a heavy attack.' :
            storyBeat ? turn : 'Next attack · '+attack.name+' for '+attack.damage+(counter==='thorns'?' base damage. Thorns ready.':counter==='mirror'?' damage. Mirror ready.':state.circuit?' base damage.':' damage.')}</p>
          {shifting&&<section className={s.form}>
            <b>Choose the boss’s second phase</b>
            <div className={s.targets}>
              <button aria-pressed={tactic==='breach'} onClick={()=>chooseTactic('breach')}>Break armour<small>+6 incoming · 2 waves</small></button>
              <button aria-pressed={tactic==='drain'} onClick={()=>chooseTactic('drain')}>Drain power<small>10+ armour · Extra wave</small></button>
            </div>
            <small role="status">{nextAttack.name} · {nextAttack.damage} {counter==='thorns'||state.circuit?'base':'incoming'} · {nextAttack.armour} armour · {barrage(state.round,subject,tactic,state.chapter).length} waves</small>
          </section>}
          {exchange.perfect && !finished && <div className={s.perk}>
            <b>Perfect dodge · Pick a boost for next turn</b>
            <div className={s.targets}>
              <button aria-pressed={bonus==='pierce'} onClick={()=>chooseBonus('pierce')}>Pierce armour<br/>+6 power</button>
              <button aria-pressed={bonus==='ward'} onClick={()=>chooseBonus('ward')}>Ward<br/>Block 8 more</button>
            </div>
          </div>}
          <div className={s.actions}>
            <button onClick={() => {setReplay(true); setPhase('strike');}}>Replay</button>
            <button className={s.go} onClick={() => {
              if (finished) {
                if(unlocked.current)setRank(rift?2:Math.max(rank,1));
                if(saveFailed.current)unavailable();
                if (!issued) showClears(readStamps(atlas));
                setPhase('end');
                return;
              }
              setState({...state,bonus:exchange.perfect?bonus:undefined,tactic:shifting?tactic:state.tactic});
              setUsed(0);
              setSkill(state.energy ? 'slash' : 'guard');
              setTarget('core');
              setPhase('play');
            }}>{finished ? 'Results' : 'Next turn →'}</button>
          </div>
        </>}
        {phase==='end' && <>
          <div className={s.kicker}>{chapter}</div>
          <h2>{won ? 'Mission complete' : 'Mission failed'}</h2>
          <p>{shown} turns · {correct}/{index} correct{practice && ' · Practice only'}</p>
          {issued ? <p>Battle simulation · No progress saved</p> : <>
          {won&&state.circuit&&<p className={s.combo} data-on="true">
            {episode?.[state.circuit]??(state.circuit==='sun'?'The beacon lights the route home.':'The gate opens for the last survivors.')} {prism?'Prism active.':
              routes.includes(state.circuit==='sun'?'moon':'sun')&&!storageFailed?'Prism unlocked. Both effects apply on future relay runs.':
              'Win both routes here to combine their powers.'}
          </p>}
          {won&&rescue>0&&<p>{rescue===2?rift?'Kit and Mara seal the Rift. Both made it home.':rank?'Kit and Mara find another passage. The Rift trail is open on this device.':'Both made it home. Device storage is unavailable, so the Rift unlock could not be saved.':'One survivor made it home. Rescue both and win to open the Rift trail.'}</p>}
          {mastery?<p className={s.combo} data-on="true">{storageFailed?'Could not save mastery on this device.':item.name+' mastered. Choose Fury or Shelter in the Armoury next battle.'}</p>
            :!mastered.includes(gear.weapon)&&<small>{item.technique} {gear.landed?'✓':'—'} · First-try answers {Math.min(2,firstPass)}/2 · Victory {won?'✓':'—'}</small>}
          {rewardsEarned.length>0&&<p className={s.combo} data-on="true">Rank {promotion.skills.length+1} · {rewardsEarned.map(id=>talents[id].name).join(' + ')} unlocked. Open Fighter before your next battle.</p>}
          {storageFailed&&<small role="status">Device progress may not have saved.</small>}
          {routeButton}
          {won&&local?.nextChapter}
          {won && !practice ? local?.rewards : <button className={s.go} onClick={local?.retry}>Try again</button>}
          </>}
          <button onClick={exit} disabled={saving}>Back to map</button>
        </>}
      </div>
    </div>
    {phase==='play'&&<dialog ref={forecast} className={s.forecast} aria-labelledby="scout-heading">
      <h2 id="scout-heading">Scout the next three turns</h2>
      <p>Base threats before targeting or boosts. Crossing half health changes the pattern.</p>
      {[0,1,2].map(offset=>{
        const look={...state,round:state.round+offset};
        const threat=intent(look,max);
        const danger=counterForm(look);
        const waves=barrage(look.round,subject,look.tactic,look.chapter);
        return <section key={offset}>
          <b>{offset===0?'Now':'Turn '+look.round} · {threat.name}</b>
          <span>{threat.damage} damage · {threat.armour} armour · {waves.length} waves</span>
          {threat.charge&&<strong>Charged · Supernova can interrupt</strong>}
          {danger&&<small>{danger==='mirror'?'Mirror · Core loses 12 power':'Thorns · Core risks 12 extra'}</small>}
        </section>;
      })}
      <p>Save 3 energy and build a streak of 2 to interrupt. Arc volley ignores armour.</p>
      <button onClick={()=>forecast.current?.close()}>Return to battle</button>
    </dialog>}
    {mapOpen&&<Journey chapter={chapter} subject={subject} deck={deck} stops={stops} start={start}
      visits={visits} clears={clears} moduleCode={moduleCode} answers={answers} reviewed={reviewed}
      mark={()=>{visit(reviewQueue(answers,deck.length)[reviewed]);advance(n=>n+1);}} close={()=>showMap(false)}
      choose={phase==='intro'?offset=>{chooseStart(offset);showMap(false);}:undefined}/>}
    {charging && <Recharge key={index} index={index} title={rechargeTitle} gain={1}
      {...(issued ? { cards:issued.deck, issued:{
        attemptId:issued.id, subject, moduleCode:issued.moduleCode, turn:state.round,
        submit:issued.submit, onLeave:exit,
      }} : { cards:deck })}
      onAnswer={right => {
        if(right)setCorrect(c=>c+1);
        if(local && index<deck.length){visit(index);logAnswer(previous=>[...previous,right]);}

        setState(prev => ({...prev, streak:right ? prev.streak+1 : 0, energy:Math.min(5,prev.energy+Number(right))}));
        if (local && index<deck.length) local.record(deck[index],right);
      }}
      last={used===1 || state.energy===5} second={used===1}
      onClose={(answered,more) => {
        if (answered) {
          setIndex(i=>i+1);
          setUsed(u=>u+1);
          if (state.energy && skill==='guard') setSkill('slash');
        }
        setCharging(more);
      }}/>}
  </main>;
}
