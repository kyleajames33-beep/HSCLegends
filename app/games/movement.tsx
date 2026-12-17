import { usePiece } from './checkpoint';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ScanEye, Diamond, DoorOpen, TriangleAlert, BrickWall, Shield, Zap, Star, MountainSnow, Flame, MapPin } from 'lucide-react';
import { adjacent, jewels, laser, walls, drone, ridge, currents } from '@/lib/blackout';
import type { Controls } from './arcade';
import s from './arcade.module.css';

function useKeys(paused:boolean, handler:(key:string)=>void) {
  useEffect(()=>{
    if (paused) return;
    function press(e:KeyboardEvent) {
      if (e.altKey||e.metaKey||e.ctrlKey||e.repeat) return;
      if (e.key.startsWith('Arrow')) e.preventDefault();
      handler(e.key);
    }
    window.addEventListener('keydown',press);
    return ()=>window.removeEventListener('keydown',press);
  },[paused,handler]);
}

const cells=Array.from({length:25},(_,i)=>i);
export function Vault({paused,spend,finish,seed,night}:Controls) {
  const [tile,move]=usePiece('tile',20);
  const [turn,tick]=usePiece('turn',seed%10);
  const [health,setHealth]=usePiece('health',3);
  const [found,collect]=usePiece<number[]>('found',[]);
  const [note,say]=usePiece('note','Tap a lit neighbour or use arrow keys. Red fires next.');
  function step(i:number) {
    if (paused || i<0 || i>=25 || walls.includes(i) || (i!==tile&&!adjacent(i,tile))) return;
    const hit=laser(i,turn)||(night&&i===drone(turn));
    const gem=jewels.includes(i)&&!found.includes(i);
    if (gem) collect([...found,i]);
    if (hit) setHealth(health-1);
    say(hit?'Alarm! The shutters are closing.':gem?'Crystal secured. A voice crackles in your earpiece.':
      i===4?'Door sealed. Collect all three crystals.':i===tile?'You wait in the shadows.':'The scanners shift. Avoid red tiles.');
    move(i); tick(turn+1); spend();
    if (hit&&health===1) finish(false);
    else if (i===4&&found.length===3) finish(true);
  }
  useKeys(paused,key=>{
    const delta=({ArrowLeft:-1,ArrowRight:1,ArrowDown:5,ArrowUp:-5} as Record<string,number>)[key];
    if (delta) step(tile+delta);
  });
  return <>
    <div className={s.stats}><b>Crystals {found.length}/3</b><span>Alarms left {health}</span></div>
    <div className={s.field}>
      <div className={s.board}>
        {cells.map(i=>{
          const blocked=walls.includes(i);
          const watched=night&&i===drone(turn);
          const red=laser(i,turn)||watched;
          const gem=jewels.includes(i)&&!found.includes(i);
          const name=blocked?'Wall':gem?'Crystal':i===4?'Exit':'Floor';
          return <button key={i} disabled={blocked||!adjacent(i,tile)} data-red={red} data-wall={blocked}
            aria-label={String.fromCharCode(65+i%5)+(1+Math.floor(i/5))+' '+name+(watched?' Drone':red?' Laser':'')+(i===tile?' You':'')}
            onClick={()=>step(i)}>{blocked?<BrickWall/>:gem?<Diamond fill="#ffd074" color="#ffedb1"/>:i===4?<DoorOpen/>:red?<TriangleAlert size={16}/>:null}</button>;
        })}
        {night&&<i className={s.drone} style={{left:drone(turn)%5*20+'%',top:Math.floor(drone(turn)/5)*20+'%'}}><ScanEye/></i>}
        <i className={s.thief} style={{left:tile%5*20+'%',top:Math.floor(tile/5)*20+'%'}}/>
      </div>
    </div>
    <div className={s.caption} role="status">{note}</div>
    <div className={s.actions}><button onClick={()=>step(tile)}>Wait one sweep</button></div>
  </>;
}

// Bottom row is the next landing. Keep three upcoming rows on screen.
const gates=['*..','.X*','X*.','*XX','.*X','..*','XX*','X*.','*.X','.*.','.X*','X*.'];
const ledges=['.*X','*X.','XX*','.*.','X*.','*XX','*.X','XXX','X.*','.*X','*..','.*X'];
const lanes=['Left','Centre','Right'];
export function Traverse({paused,spend,finish,climb,seed,night}:Controls&{climb:boolean}) {
  const [lane,setLane]=usePiece('lane',1);
  const [turn,tick]=usePiece('turn',0);
  const [cargo,setCargo]=usePiece('cargo',0);
  const [lives,setLives]=usePiece('lives',3);
  const [rope,setRope]=usePiece('rope',2);
  const [safe,attach]=useState(false);
  const [live,auto]=useState(false);
  const [camp,setCamp]=usePiece('camp',0);
  const [note,say]=usePiece('note',climb?'Tap a foothold on the lowest row to climb.':'Tap a lane to fly, or start cruise and steer.');
  const touch=useRef(0);
  const treasure=climb?'Flares':'Signals';
  const course=climb?(night?ridge:ledges):(night?currents:gates);
  const quota=night?[2,4,6,8]:[1,2,4];
  const goal=night?8:4;
  const row=(i:number)=>seed%2&&!night?course[i].split('').reverse().join(''):course[i];
  function go(i:number) {
    if (paused||i<0||i>2||Math.abs(i-lane)>1) return;
    const cell=row(turn)[i];
    const hit=cell==='X'&&!safe;
    const score=cargo+Number(cell==='*');
    const health=lives-Number(hit);
    if (climb && (turn+1)%4===0 && turn+1<course.length) {
      if (score<quota[camp]) {spend();finish(false);return;}
      setCamp(camp+1);
    }
    if (safe) { setRope(rope-1); attach(false); }
    say(hit?(climb?'The ice gives way!':'Lightning strikes the wing!'):cell==='*'?
      score===goal?'Location locked. Make it to the end.':climb?'Flare recovered.':score===2?'“We’re beneath the storm.”':'Signal recovered.':safe?'Your rope holds.':'Clear passage.');
    const landing=Math.max(0,Math.min(2,i+(cell==='>'?1:cell==='<'?-1:0)));
    if (landing!==i) say('Crosswind pushed you '+(landing>i?'right.':'left.'));
    setLane(landing); aim(landing); setCargo(score); setLives(health); tick(turn+1); spend();
    if (!health || turn+1===course.length) finish(health>0&&score>=goal);
  }
  const [steer,aim]=useState(1);
  function select(i:number) {
    if (i<0||i>2||Math.abs(i-lane)>1) return;
    if (live) aim(i); else go(i);
  }
  useKeys(paused,key=>{
    if (key==='ArrowLeft') select(Math.max(0,lane-1));
    if (key==='ArrowRight') select(Math.min(2,lane+1));
    if (key==='ArrowUp') select(lane);
  });
  const advance=useRef(()=>{});
  useEffect(()=>{advance.current=()=>go(steer);});
  useEffect(()=>{
    if (paused||!live) return;
    const timer=setInterval(()=>advance.current(),1700);
    function stop(){ if (document.hidden) auto(false); }
    document.addEventListener('visibilitychange',stop);
    return ()=>{clearInterval(timer); document.removeEventListener('visibilitychange',stop);};
  },[paused,live]);
  return <>
    <div className={s.stats}><b>{treasure} {cargo}/{goal}</b><span>{turn}/{course.length}</span><span>Lives {lives}</span></div>
    {climb && <div className={s.checkpoint}>Camp {camp+1} · Need {quota[camp]} flares by ledge {4*(camp+1)}</div>}
    <div className={s.field}>
      <div className={s.track} data-climb={climb} onTouchStart={e=>{touch.current=e.touches[0].clientX;}}
        onTouchEnd={e=>{
          const dx=e.changedTouches[0].clientX-touch.current;
          if (Math.abs(dx)>35) {e.preventDefault(); select(lane+Math.sign(dx));}
        }}>
        {course.map((_,i)=>i>=turn&&i<turn+4&&<div key={i} className={s.gate} style={{bottom:(20+20*(i-turn))+'%'}}>
          {row(i).split('').map((c,j)=><button key={j} data-type={c} aria-pressed={live&&steer===j&&i===turn}
            aria-label={lanes[j]+' '+(c==='X'?'Danger':c==='*'?treasure:c==='>'?'Gust right':c==='<'?'Gust left':'Safe')+' row '+(i+1)}
            disabled={turn!==i||Math.abs(j-lane)>1} onClick={()=>select(j)}>
            {c==='X'?(climb?<MountainSnow/>:<Zap/>):c==='*'?(climb?<Flame/>:<Star/>):c==='>'?<ArrowRight/>:c==='<'?<ArrowLeft/>:<MapPin/>}
          </button>)}
        </div>)}
        <div className={s.traveller} style={{left:(lane+.5)*100/3+'%'}}>{safe&&<Shield/>}</div>
      </div>
    </div>
    <div role="status" className={s.caption}>{live?'Cruising · steer before the next gate':note}</div>
    <div className={s.actions}>
      {lanes.map((n,i)=><button key={n} aria-pressed={live&&steer===i} disabled={Math.abs(lane-i)>1} onClick={()=>select(i)}>{n}</button>)}
      {climb?<button disabled={!rope} aria-pressed={safe} onClick={()=>attach(!safe)}>Rope ×{rope}</button>:
        <button aria-pressed={live} onClick={()=>{aim(lane);auto(!live);}}>{live?'Stop':'Cruise'}</button>}
    </div>
  </>;
}

const words=['ION','DNA','ATP','RNA','PH','UV','OH','ADP','CO','NA','OIL','AIR'];
const keys=Array.from(new Set(words.join(''))).sort();
type Rock={id:number; distance:number; left:string};
function rock(id:number,distance:number,night:boolean):Rock {
  const word=words[id%words.length];
  return {id,distance,left:night&&id%2===0?word[0]+word:word};
}

export function Orbit({paused,spend,finish,seed,night}:Controls) {
  const [rocks,setRocks]=usePiece('rocks',[rock(seed,6,night),rock(seed+1,10,night),rock(seed+2,14,night)]);
  const [target,aim]=usePiece('target',0);
  const [score,hits]=usePiece('score',0);
  const [health,life]=usePiece('health',night?2:3);
  const goal=night?12:8;
  const [shot,fire]=usePiece('shot',{count:0,lane:0,note:'Select a rock, then type its code.'});
  function shoot(key:string) {
    if (paused||!keys.includes(key)) return;
    const hit=rocks[target].left.startsWith(key);
    const kill=hit&&rocks[target].left.length===1;
    let lost=0;
    let id=Math.max(...rocks.map(r=>r.id));
    const next=rocks.map((r,i)=>{
      if (kill&&i===target) return rock(++id,14,night);
      if (r.distance===1) {lost++;return rock(++id,14,night);}
      return {...r,distance:r.distance-1,left:i===target&&hit?r.left.slice(1):r.left};
    });
    if (kill||lost) {
      spend();
      aim(next.indexOf(next.reduce((a,b)=>a.distance<=b.distance?a:b)));
    }
    fire({count:shot.count+1,lane:target,note:lost?'Hull breach!':kill?'Rock destroyed. Targeting nearest threat.':hit?'Direct hit.':'Miss. Check the highlighted code.'});
    setRocks(next); hits(score+Number(kill)); life(Math.max(0,health-lost));
    if (health<=lost || (score+1===goal&&kill)) finish(health>lost);
  }
  useKeys(paused,key=>shoot(key.toUpperCase()));
  return <>
    <div className={s.stats}><b>Cleared {score}/{goal}</b><span>Hull {health}/{night?2:3}</span></div>
    <div className={s.field}>
      <div className={s.orbit}>
        {rocks.map((r,i)=><button key={r.id} aria-pressed={target===i} className={s.rock} data-armour={night&&r.left.length>words[r.id%words.length].length}
          style={{bottom:12+r.distance*5+'%',left:17+i*33+'%'}} onClick={()=>aim(i)}>
          {r.left}<small>{r.distance} shots</small></button>)}
        {shot.count>0&&<i key={shot.count} className={s.beam} style={{rotate:(shot.lane-1)*25+'deg'}}/>}
      </div>
    </div>
    <div className={s.caption} role="status">{shot.note} · 1 energy per rock</div>
    <div className={s.keyboard}>{keys.map(k=><button key={k} onClick={()=>shoot(k)}>{k}</button>)}</div>
  </>;
}
