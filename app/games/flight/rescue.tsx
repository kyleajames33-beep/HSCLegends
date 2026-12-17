import { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowDown, Pause, Play, Radio, TriangleAlert, Volume2, VolumeX } from 'lucide-react';
import { advance, base, fly, routeBeacons } from '@/lib/rescue';
import { usePiece } from '../checkpoint';
import type { Controls } from '../arcade';
import a from '../arcade.module.css';
import s from './rescue.module.css';

const passes=['field/night','alpine/falls','tides/sunrise'];
const sectors=['Island chain','Ice pass','Harbour'];
const clamp=(n:number)=>Math.min(90,Math.max(10,Math.round(n)));

export default function Rescue({paused,spend,finish}:Controls){
  const [log,setLog]=usePiece('log',base);
  const [live,start]=useState(false);
  const [manual,plan]=useState(false);
  const [aim,steer]=useState(log.height);
  const [audio,sound]=useState(false);
  const [position,render]=useState({height:log.height,speed:0,travel:0});
  const audioCtx=useRef<AudioContext|null>(null);
  const clock=useRef(0);
  const track=useRef<HTMLDivElement>(null);
  const sector=Math.min(2,Math.floor(log.leg/4));
  const beacon=routeBeacons[log.leg];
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
    if(paused||!beacon)return;
    const next=advance(log,height);
    ping(next.collected>log.collected);
    render({height,speed:0,travel:0});
    setLog(next); spend();
    if(next.hull===0||next.leg===routeBeacons.length)finish(next.hull>0&&next.collected>=8);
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
  useEffect(()=>{
    frame.current=(elapsed:number)=>{
      if(!active)return;
      const step=fly(position.height,position.speed,aim,elapsed);
      const travel=position.travel+step.dt/(2.65-sector*.22);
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
    <div className={a.stats}><b>Beacons {log.collected}{log.collected>=8?' ✓':'/8'}</b><span>{log.leg}/12</span><span>Hull {log.hull}</span>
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
        <div className={s.sky} style={{backgroundImage:'url(/art/'+passes[sector]+'.webp)',backgroundPosition:(distance-sector*4)*25+'% center'}}/>
        <div className={s.sector}>{sectors[sector]}</div>
        <div ref={track} className={s.air} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);point(e.clientY);}}
          onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))point(e.clientY);}}>
          <div className={s.guide} style={{top:aim+'%'}}/>
          {routeBeacons.slice(log.leg,log.leg+2).map((gate,i)=><div className={s.gate} key={log.leg+i}
            style={{left:22+(1+i-position.travel)*60+'%'}}>
            <div className={s.ring} style={{top:gate.alt+'%'}}><i/></div>
            <div className={s.mine} style={{top:gate.storm+'%'}}><TriangleAlert/></div>
          </div>)}
          <div className={s.ship} style={{top:shipY+'%',rotate:manual?'0deg':position.speed*.16+'deg'}}><i/></div>
          {log.collected>=4&&<div className={s.escort} style={{top:shipY+'%'}}/>}
        </div>
        <div className={s.readout} aria-live="polite">{beacon&&<>Gold {beacon.alt} · Mine {beacon.storm} · Aim {aim}</>}</div>
      </div>
    </div>
    <div className={a.caption} role="status"><Radio size={17} className={s.radio}/> {log.radio}</div>
    <div className={a.actions}>
      <button aria-label="Climb" onClick={()=>steer(clamp(aim-10))}><ArrowUp/></button>
      <button aria-label="Descend" onClick={()=>steer(clamp(aim+10))}><ArrowDown/></button>
      <button className={s.launch} onClick={()=>manual?cross(aim):start(!live)}>{manual?'Fly next':live?<><Pause size={15}/>Pause</>:<><Play size={15}/>Fly</>}</button>
      <button aria-pressed={manual} onClick={()=>{start(false);plan(!manual);}}>{manual?'Real time':'Untimed'}</button>
    </div>
  </>;
}
