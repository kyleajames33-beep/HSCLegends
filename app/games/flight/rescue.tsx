import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowDown, Pause, Play, Radio, TriangleAlert, Volume2, VolumeX } from 'lucide-react';
import { advance, base, fly, routeBeacons, schoolBeacons, schoolCues } from '@/lib/rescue';
import { usePiece } from '../checkpoint';
import type { Controls } from '../arcade';
import a from '../arcade.module.css';
import s from './rescue.module.css';

const passes=['field/night','alpine/falls','tides/sunrise'];
const sectors=['Island chain','Ice pass','Harbour'];
const clamp=(n:number)=>Math.min(90,Math.max(10,Math.round(n)));

export default function Rescue({paused,spend,finish,school}:Controls & {school:boolean}){
  const [log,setLog]=usePiece('log',base);
  const [live,start]=useState(false);
  const [manual,plan]=useState(false);
  const [aim,steer]=useState(log.height);
  const [audio,sound]=useState(false);
  const [position,render]=useState({height:log.height,speed:0,travel:0});
  const audioCtx=useRef<AudioContext|null>(null);
  const clock=useRef(0);
  const crossed=useRef(-1);
  const track=useRef<HTMLDivElement>(null);
  const course=school?schoolBeacons:routeBeacons;
  const goal=school?4:8;
  const span=school?2:4;
  const sector=Math.min(2,Math.floor(log.leg/span));
  const beacon=course[log.leg];
  const [pulse,signal]=useState<{kind:string;height:number}|null>(null);
  const location=school?['Launch','Ridge','Landing'][sector]:sectors[sector];
  const sky=school?['field/dawn','field/sky','tides/sunrise'][sector]:passes[sector];
  const active=live&&!paused&&!manual;

  function ping(success:boolean){
    const ctx=audioCtx.current;
    if(!ctx||!audio)return;
    const oscillator=ctx.createOscillator();
    const volume=ctx.createGain();
    oscillator.frequency.value=success?540:195;
    oscillator.frequency.exponentialRampToValueAtTime(success?810:91,ctx.currentTime+.14);
    volume.gain.setValueAtTime(.05,ctx.currentTime);
    volume.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.32);
    oscillator.connect(volume).connect(ctx.destination);
    oscillator.start(); oscillator.stop(ctx.currentTime+.34);
  }
  function cross(height:number){
    // Another animation frame can arrive before React commits the new log.
    // Debit each gate once. Undo and restart mount a fresh flight.
    if(paused||!beacon||crossed.current>=log.leg)return;
    crossed.current=log.leg;
    const next=advance(log,height,school);
    if(school&&next.leg<=2)start(false);
    signal({height,kind:next.hull<log.hull?'hit':next.collected>log.collected?'gold':'miss'});
    ping(next.collected>log.collected);
    render({height,speed:0,travel:0});
    setLog(next); spend();
    if(next.hull===0||next.leg===course.length)finish(next.hull>0&&next.collected>=goal);
  }

  useEffect(()=>{
    function stop(){if(document.hidden)start(false);}
    function key(e:KeyboardEvent){
      if(paused||e.altKey||e.metaKey||e.ctrlKey||e.target instanceof HTMLInputElement)return;
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        e.preventDefault();steer(n=>clamp(n+(e.key==='ArrowDown'?5:-5)));
      }
      if(e.key==='Escape')start(false);
    }
    document.addEventListener('visibilitychange',stop);
    window.addEventListener('keydown',key);
    return ()=>{document.removeEventListener('visibilitychange',stop);window.removeEventListener('keydown',key);};
  },[paused]);
  useEffect(()=>()=>{void audioCtx.current?.close();},[]);

  // Keep one RAF chain. Opening a question or leaving the tab stops the flight clock.
  const frame=useRef<(dt:number)=>void>(()=>{});
  useLayoutEffect(()=>{
    frame.current=(elapsed:number)=>{
      if(!active)return;
      const step=fly(position.height,position.speed,aim,elapsed);
      const travel=position.travel+step.dt/(school?3.8-sector*.32:2.65-sector*.22);
      if(travel>=1)cross(step.height);
      else render({height:step.height,speed:step.velocity,travel});
    };
  });
  useEffect(()=>{
    if(!active)return;
    clock.current=performance.now();
    let handle=0;
    function tick(time:number){
      frame.current((time-clock.current)/1000);
      clock.current=time;
      handle=requestAnimationFrame(tick);
    }
    handle=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(handle);
  },[active]);

  function point(clientY:number){
    const box=track.current?.getBoundingClientRect();
    if(box)steer(clamp((clientY-box.top)/box.height*100));
  }
  const shipY=manual?aim:position.height;
  const distance=log.leg+position.travel;
  return <>
    <div className={a.stats}><b>Beacons {log.collected}{log.collected>=goal?' ✓':'/'+goal}</b><span>{log.leg}/{course.length}</span><span>Hull {log.hull}</span>
      <button className={s.audio} aria-label="Flight sounds" aria-pressed={audio} onClick={()=>{
        if (!audio) {
          if (typeof AudioContext==="undefined")return;
          audioCtx.current??=new AudioContext();
          void audioCtx.current.resume();
        }
        sound(!audio);
      }}>{audio?<Volume2 size={19}/>:<VolumeX size={19}/>}</button>
    </div>
    <div className={a.field}>
      <div className={s.world} data-live={active} data-manual={manual}>
        <div className={s.sky} style={{backgroundImage:'url(/art/'+sky+'.webp)',backgroundPosition:(distance-sector*span)*100/span+'% center'}}/>
        <div className={s.sector}>{location}</div>
        {school&&beacon&&<div className={s.coach} data-ready={Math.abs(aim-beacon.alt)<=10}>
          {Math.abs(aim-beacon.alt)<=10?'✓ On course':aim>beacon.alt?'↑ Climb':'↓ Dive'}
        </div>}
        <div ref={track} className={s.air} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);point(e.clientY);}}
          onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))point(e.clientY);}}>
          <div className={s.guide} style={{top:aim+'%'}}/>
          {school&&beacon&&<svg aria-hidden className={s.path} viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d={`M22 ${shipY} C${22+20*(1-position.travel)} ${shipY} ${22+28*(1-position.travel)} ${beacon.alt} ${22+60*(1-position.travel)} ${beacon.alt}`} vectorEffect="non-scaling-stroke"/>
          </svg>}
          {course.slice(log.leg,log.leg+2).map((gate,i)=><div className={s.gate} key={log.leg+i}
            style={{left:22+(1+i-position.travel)*60+'%'}}>
            <div className={s.ring} style={{top:gate.alt+'%'}}><i/></div>
            <div className={s.mine} style={{top:gate.storm+'%'}}><TriangleAlert/></div>
          </div>)}
          <div className={s.ship} style={{top:shipY+'%',rotate:manual?'0deg':position.speed*.16+'deg'}}><i/></div>
          {pulse&&<div aria-hidden key={log.leg} className={s.pulse} style={{top:pulse.height+'%'}} data-kind={pulse.kind}>
            {pulse.kind==='gold'?'+1':pulse.kind==='hit'?'−1 hull':'Miss'}
          </div>}
          {log.collected>=(school?2:4)&&<div className={s.escort} style={{top:shipY+'%'}}/>}
        </div>
        <div className={s.readout} aria-live="polite">{beacon&&<>Gold {beacon.alt} · Mine {beacon.storm} · Aim {aim}</>}</div>
      </div>
    </div>
    <div className={a.caption} role="status"><Radio size={17} className={s.radio}/> {school?(log.leg?log.radio+' ':'')+(manual&&log.leg===0?'Line up with gold, then press Fly next.':schoolCues[log.leg]??''):log.radio}</div>
    <div className={a.actions}>
      <button aria-label="Climb" onClick={()=>steer(clamp(aim-10))}><ArrowUp/></button>
      <button aria-label="Descend" onClick={()=>steer(clamp(aim+10))}><ArrowDown/></button>
      <button className={s.launch} onClick={()=>manual?cross(aim):start(!live)}>{manual?'Fly next':live?<><Pause size={15}/>Pause</>:<><Play size={15}/>Fly</>}</button>
      <button aria-pressed={manual} onClick={()=>{start(false);plan(!manual);}}>{manual?'Real time':'Untimed'}</button>
    </div>
  </>;
}
