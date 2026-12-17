import { useState } from 'react';
import { BatteryCharging, Wind, Waves, Sprout, Cylinder, Handshake, Shield, Hand } from 'lucide-react';
import Station from '@/app/tycoon/station';
import { builds, labStart, produce, sail, wind, pilot } from '@/lib/blackout';
import type { Controls } from './arcade';
import s from './arcade.module.css';

export function StationRun({spend,finish}:Controls) {
  const [lab,update]=useState(labStart);
  const [note,say]=useState('A full pump converts 3 algae each day.');
  const {stock,pumps,farm,tanks,day}=lab;
  return <>
    <div className={s.stats}><b>O₂ tanks {tanks}/32</b><span>Days left {9-day}</span></div>
    <div className={s.field}>
      <div className={s.habitat}>
        <div className={s.tanks} aria-hidden key={day}>
          {Array.from({length:8},(_,i)=><i key={i}><b style={{height:Math.max(0,Math.min(100,(tanks-i*4)*25))+'%'}}/></i>)}
        </div>
        <Station levels={[farm,pumps,1+Math.floor(tanks/8),day?2:0]} progress={Math.min(1,tanks/32)} deep={Math.min(2,Math.floor(tanks/12))}/>
        <div className={s.readings}>
          <span><Sprout/>Farm +{farm}/day</span>
          <span><Waves/>Algae {stock}</span>
          <span><Cylinder/>Pumps {pumps}</span>
        </div>

      </div>
    </div>
    <div className={s.caption} role="status">{note}</div>
    <div className={s.actions}>{builds.map((name,i)=>{
      const next=produce(lab,i);
      return <button key={name} disabled={!next} onClick={()=>{
        if (!next) return;
        update(next); spend();
        say('Day '+next.day+' · '+(next.tanks-tanks)+' tanks delivered. '+(next.stock?'Spare algae stored.':'No algae left.'));
        if (next.day===9||next.tanks>=32) finish(next.tanks>=32);
      }}>{name}<small>{['+4 algae','−2 algae','−4 algae'][i]}</small>
        <small>{next?'+'+(next.tanks-tanks)+' tanks':'Need algae'}</small></button>;
    })}</div>
  </>;
}

export function Regatta({spend,finish}:Controls) {
  const [boat,move]=useState({you:0,rival:0,turn:0,boost:0,fly:false});
  const {you,rival,turn,boost,fly}=boat;
  return <>
    <div className={s.stats}><b>You {you}/40</b><span>Pilot {rival}/40</span></div>
    <div className={s.field}>
      <div className={s.harbour}>
        <div className={s.race} style={{backgroundImage:'url(/art/tides/'+(turn<3?'sunrise':turn<6?'noon':'twilight')+'.webp)'}}>
          <div key={turn} className={s.wind} aria-hidden>
            {Array.from({length:22},(_,i)=><i key={i} style={{top:(i*11%95)+'%',animationDelay:(i%7)*.09+'s'}}/>)}
          </div>
          {[rival,you].map((progress,i)=><div key={i} className={s.yacht} data-player={i}
            style={{left:12+Math.min(1,progress/40)*75+'%'}}>
            <i key={progress} style={{backgroundImage:'url(/art/tides/'+(!i?'rival':fly?'fly':'cruise')+'.webp)'}}/>
          </div>)}
        </div>
        <div className={s.readings} role="status">
          <span><Wind/>{wind[turn]??'Finish'}</span><span><BatteryCharging/>Boost {boost}/2</span>
          <span>Next<br/>{wind[turn+1]??'Finish'}</span>
        </div>
      </div>
    </div>
    <div className={s.caption}>You sail the lower boat. {pilot[turn]?'The pilot will move +'+pilot[turn]+'.':''}</div>
    <div className={s.actions}>
      {sail(turn,boost).map(action=><button key={action.name} disabled={action.boost<0}
        onClick={()=>{
          const distance=you+action.gain;
          const opponent=rival+pilot[turn];
          move({you:distance,rival:opponent,turn:turn+1,boost:action.boost,fly:action.name==='Fly'});
          spend();
          if (Math.max(distance,opponent)>=40) finish(distance>opponent);
        }}>
        {action.name} +{action.gain}<small>{action.name==='Trim'?'+1 boost':action.name==='Fly'?'−1 boost':'Safe in squall'}</small>
      </button>)}
    </div>
  </>;
}

const deals=['Split','Take','Protect'];
const symbols=[Handshake,Hand,Shield];
export function Courier({spend,finish}:Controls) {
  const [you,keep]=useState(0);
  const [echo,give]=useState(0);
  const [turn,tick]=useState(0);
  const [trust,remember]=useState(true);
  const [note,say]=useState('Echo offers to split the first case.');
  const [guards,protect]=useState(1);
  const hostile=!trust||turn===2;
  const portrait='echo';
  return <>
    <div className={s.stats}><b>You {you}/15</b><span>Case {Math.min(6,turn+1)}/6</span><span>Echo {echo}</span></div>
    <div className={s.field}>
      <div className={s.courier} data-hostile={hostile} style={{backgroundImage:'url(/art/alpine/'+portrait+'.webp)'}}>
        <div key={turn} className={s.cells}>
          {Array.from({length:5},(_,i)=><BatteryCharging key={i}/>)}
        </div>
      </div>
    </div>
    <div className={s.caption} role="status">{note}<br/><b>Echo · {hostile?'“This one’s mine.”':'“We can share.”'}</b></div>
    <div className={s.actions}>{deals.map((name,i)=>{
      const Symbol=symbols[i];
      const earned=i===2?2:hostile?0:i===1?5:3;
      const given=i===2?2:hostile?(i===1?0:5):i===1?0:3;
      return <button key={name} disabled={i===2&&!guards} onClick={()=>{
        keep(you+earned); give(echo+given); tick(turn+1); spend();
        remember(i!==1);
        if (i===2) protect(0);
        say(i===2?'Seal engaged. Two cells each.':hostile&&i===1?'The case shatters.':i===1?'You took all five. Echo looks away.':hostile?'Echo took five. Trust restored.':'An extra cell from working together.');
        if (turn===5) finish(you+earned>=15);
      }}><Symbol size={21}/>{name}<small>{i===2?(guards?'2 each · once':'Used'):i===1?'5 or 0':'3 or 0'}</small></button>;
    })}</div>
  </>;
}
