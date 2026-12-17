import { usePiece } from './checkpoint';
import { BatteryCharging, Wind, Waves, Sprout, Cylinder, Handshake, Shield, Hand } from 'lucide-react';
import Station from '@/app/tycoon/station';
import { builds, labStart, produce, sail, wind, pilot, storm, chaser, trade } from '@/lib/blackout';
import type { Controls } from './arcade';
import s from './arcade.module.css';

export function StationRun({spend,finish,night}:Controls) {
  const [lab,update]=usePiece('lab',labStart);
  const [note,say]=usePiece('note','A full pump converts 3 algae each day.');
  const goal=night?40:32;
  const {stock,pumps,farm,tanks,day}=lab;
  return <>
    <div className={s.stats}><b>O₂ tanks {tanks}/{goal}</b><span>Days left {9-day}</span></div>
    <div className={s.field}>
      <div className={s.habitat}>
        <div className={s.tanks} aria-hidden key={day}>
          {Array.from({length:goal/4},(_,i)=><i key={i}><b style={{height:Math.max(0,Math.min(100,(tanks-i*4)*25))+'%'}}/></i>)}
        </div>
        <Station levels={[farm,pumps,1+Math.floor(tanks/8),day?2:0]} progress={Math.min(1,tanks/goal)} deep={Math.min(2,Math.floor(tanks/12))}/>
        <div className={s.readings}>
          <span><Sprout/>Farm +{farm}/day</span>
          <span><Waves/>Algae {stock}</span>
          <span><Cylinder/>Pumps {pumps}</span>
        </div>

      </div>
    </div>
    <div className={s.caption} role="status">{night&&day<6?<b>{day<4?'14 tanks by day 4':'Drought · Farm −2'} · </b>:null}{note}</div>
    <div className={s.actions}>{builds.map((name,i)=>{
      const next=produce(lab,i,night);
      return <button key={name} disabled={!next} onClick={()=>{
        if (!next) return;
        update(next); spend();
        say('Day '+next.day+' · '+(next.tanks-tanks)+' tanks delivered. '+(next.stock?'Spare algae stored.':'No algae left.'));
        if (night && next.day===4 && next.tanks<14) finish(false);
        else if (next.day===9||next.tanks>=goal) finish(next.tanks>=goal);
      }}>{name}<small>{['+4 algae','−2 algae','−4 algae'][i]}</small>
        <small>{next?'+'+(next.tanks-tanks)+' tanks':'Need algae'}</small></button>;
    })}</div>
  </>;
}

export function Regatta({spend,finish,night}:Controls) {
  const [boat,move]=usePiece('boat',{you:0,rival:0,turn:0,boost:0,fly:false});
  const {you,rival,turn,boost,fly}=boat;
  const windNow=night?storm:wind;
  const opponentMoves=night?chaser:pilot;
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
          <span><Wind/>{windNow[turn]??'Finish'}</span><span><BatteryCharging/>Boost {boost}/2</span>
          <span>Next<br/>{windNow[turn+1]??'Finish'}{night&&windNow[turn+2]?' · '+windNow[turn+2]:''}</span>
        </div>
      </div>
    </div>
    <div className={s.caption}>You sail the lower boat. {opponentMoves[turn]?'The pilot will move +'+opponentMoves[turn]+'.':''}</div>
    <div className={s.actions}>
      {sail(turn,boost,night).map(action=><button key={action.name} disabled={action.boost<0}
        onClick={()=>{
          const distance=Math.max(0,you+action.gain);
          const opponent=rival+opponentMoves[turn];
          move({you:distance,rival:opponent,turn:turn+1,boost:action.boost,fly:action.name==='Fly'});
          spend();
          if (Math.max(distance,opponent)>=40) finish(distance>opponent);
        }}>
        {action.name} {action.gain>=0?'+':''}{action.gain}<small>{action.name==='Trim'?'+1 boost':action.name==='Fly'?'−1 boost':'Safe in squall'}</small>
      </button>)}
    </div>
  </>;
}

const deals=['Split','Take','Protect'];
const symbols=[Handshake,Hand,Shield];
export function Courier({spend,finish,night}:Controls) {
  const [you,keep]=usePiece('you',0);
  const [echo,give]=usePiece('echo',0);
  const [turn,tick]=usePiece('turn',0);
  const [trust,remember]=usePiece('trust',true);
  const name=night?'Vesper':'Echo';
  const [note,say]=usePiece('note',name+' offers to split the first case.');
  const [guards,protect]=usePiece('guards',1);
  const {hostile}=trade(turn,trust,0,night);
  const portrait=night?'vesper':'echo';
  return <>
    <div className={s.stats}><b>You {you}/{night?16:15}</b><span>Case {Math.min(6,turn+1)}/6</span><span>{name} {echo}{night?'/13':''}</span></div>
    <div className={s.field}>
      <div className={s.courier} data-hostile={hostile} style={{backgroundImage:'url(/art/alpine/'+portrait+'.webp)'}}>
        <div key={turn} className={s.cells}>
          {Array.from({length:5},(_,i)=><BatteryCharging key={i}/>)}
        </div>
      </div>
    </div>
    <div className={s.caption} role="status">{note}<br/><b>{name} · {hostile?'“This one’s mine.”':'“We can share.”'}</b></div>
    <div className={s.actions}>{deals.map((label,i)=>{
      const Symbol=symbols[i];
      const {earned,given}=trade(turn,trust,i,night);
      return <button key={name} disabled={i===2&&!guards} onClick={()=>{
        keep(you+earned); give(echo+given); tick(turn+1); spend();
        remember(i!==1);
        if (i===2) protect(0);
        say(i===2?'Seal engaged. Two cells each.':hostile&&i===1?'The case shatters.':i===1?'You took all five. '+name+' looks away.':hostile?name+' took five. Trust restored.':'An extra cell from working together.');
        if (turn===5) finish(night?you+earned>=16&&echo+given>=13:you+earned>=15);
      }}><Symbol size={21}/>{label}<small>{i===2?(guards?'2 each · once':'Used'):i===1?'5 or 0':'3 or 0'}</small></button>;
    })}</div>
  </>;
}
