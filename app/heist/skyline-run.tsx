import { useEffect, useRef, useState } from 'react';
import AnswerTile from '@/components/answer-tile';
import { districts, flightProblem, land, launch, stopLabel, type District, type Lane } from '@/lib/skyline-run';
import Airspace from './airspace';
import s from './skyline.module.css';

type Log = { problem: ReturnType<typeof flightProblem>; choice: number };

export default function SkylineRun({ exit }: { exit: () => void }) {
  const [district, setDistrict] = useState<District>('harbour');
  const [playing, setPlaying] = useState(false);
  const [flight, setFlight] = useState(launch);
  const [lane, setLane] = useState<Lane>(0);
  const [shield, setShield] = useState(false);
  const [log, setLog] = useState<Log[]>([]);
  const [variant, setVariant] = useState(0);
  const feedback = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLHeadingElement>(null);
  const { name, topic, target, stops } = districts[district];
  const { leg, bank, cells, bag, correct } = flight;
  const finished = leg === stops.length;
  const stop = stops[leg];
  const next = stops[leg+1];
  const record = log[leg];
  const problem = record?.problem ?? flightProblem(district, leg, lane, variant);
  const hit = record ? record.choice === problem.index : undefined;
  const after = record ? land(district, flight, lane, shield, !!hit) : flight;
  const last = leg === stops.length - 1;
  const missed = log.filter(r => r.problem.index !== r.choice);

  useEffect(() => {
    top.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [leg, playing]);

  useEffect(() => {
    if (record) feedback.current?.scrollIntoView({ block: 'nearest' });
  }, [record]);

  function start() {
    setLog([]);
    setFlight(launch);
    setShield(false);
    setLane(0);
    setVariant((variant + 1 + Math.floor(Math.random() * 44)) % 90);
    setPlaying(true);
  }

  return <div className={s.run}>
    <button onClick={exit} className={s.back}>← Back to Heist</button>
    <h1 ref={top} tabIndex={-1} className={s.title}>Skyline Run <span>{playing ? name : 'Solo Physics'}</span></h1>
    {!playing ? <>
      <Airspace district={district} lane={1} leg={0}/>
      <p className={s.copy}>Pilot a drone across seven rooftops. Solve each horizontal flight to claim the selected stop. Take home {target} gold to clear {name}.</p>
      <div className={s.split} role="group" aria-label="Choose a district">
        {(['harbour','summit'] as const).map(id => <button key={id} aria-pressed={district===id} onClick={() => setDistrict(id)}>
          {districts[id].name}<small>{districts[id].topic}</small>
        </button>)}
      </div>
      <ul className={s.rules}>
        <li>Low flights are free. High flights cost one cell. Carry up to three cells.</li>
        <li>Miss and the autopilot lands without collecting. You lose loose gold. A shield saves it for one cell.</li>
        <li>Bank at a dock to protect gold permanently. Any gold left after the last flight banks automatically.</li>
      </ul>
      <button className={s.primary} onClick={start}>Fly {name} · {target} gold</button>
      <p className={s.sub}>Untimed practice · No account rewards</p>
    </> : finished ? <>
      <Airspace district={district} lane={1} leg={leg} landed={bank >= target}/>
      <h2 className={s.result} role="status">{bank >= target ? 'Contract cleared' : 'Flight complete'} · {bank}/{target} gold</h2>
      <p className={s.copy}>{correct}/{leg} correct · Practice only</p>
      <button className={s.primary} onClick={start}>Fly again with new values</button>
      <button className={s.back} onClick={() => setPlaying(false)}>Choose district</button>
      {missed.length > 0 && <h2 className="font-bold">Review missed flights</h2>}
      {missed.map(({ problem: q, choice }, i) => <article key={i} className={s.rules}>
        <b>{q.stem}</b>
        <p>Your answer {q.options[choice]} · Correct {q.options[q.index]}</p>
        <p>{q.why}</p>
      </article>)}
    </> : <>
      <div className={s.stats}>
        <span>Flight {leg+1}/{stops.length}</span><span>Bank {after.bank}/{target}</span><span>Bag {after.bag}</span><span>{after.cells} {after.cells === 1 ? 'cell' : 'cells'}</span>
      </div>
      <Airspace key={leg} district={district} leg={leg} lane={lane} shield={shield} landed={hit}/>
      <div className={s.split} role="group" aria-label="Choose a roof">
        {([0,1] as const).map(j => <button key={j} disabled={!!record || cells < j + Number(shield)}
          aria-pressed={j === lane} onClick={() => setLane(j)}>
          {j ? 'High' : 'Low'} · {stopLabel(stop[j], cells - j - Number(shield))}<small>{j ? '1 cell' : 'Free'}</small>
        </button>)}
      </div>
      <div className={s.tools}>
        <button disabled={!!record || !bag || cells <= lane} aria-pressed={shield} onClick={() => setShield(!shield)}>
          {shield ? 'Shield on' : 'Shield'} · 1 cell
        </button>
        <p>{next ? <>Next low · {next[0] === 'charge' ? 'Recharge' : stopLabel(next[0])}<br/>Next high · {stopLabel(next[1])}</> : 'Final flight · Auto-bank on landing'}</p>
      </div>
      <h2 className={s.stem} aria-live="polite">{problem.stem}</h2>
      <div className="grid grid-cols-2 gap-3">
        {problem.options.map((text,i) => <AnswerTile key={leg + '-' + i} index={i} disabled={!!record}
          reveal={!record ? null : i === problem.index ? 'correct' : i === record.choice ? 'wrong' : 'dim'}
          onClick={() => setLog(previous => previous.length === leg ? [...previous, {problem,choice:i}] : previous)}>
          {text}
        </AnswerTile>)}
      </div>
      {record ? <div ref={feedback} className={s.feedback}>
        <div role="status">
          <b>{hit ? 'Correct · ' + (stop[lane] === 'dock' ? bag + ' gold banked' : stopLabel(stop[lane], cells - lane - Number(shield)))
            : 'Miss · ' + (shield ? 'Shield saved ' + bag + ' gold' : bag ? bag + ' loose gold lost' : 'No pickup')}</b>
          <p>{problem.why}</p>
        </div>
        <button className={s.primary} onClick={() => {
          setFlight(after);
          setLane(0);
          setShield(false);
        }}>{last ? 'Flight report' : 'Next roof'}</button>
      </div> : <p className={s.sub}>{topic} · {bag === 0 ? 'No loose gold at risk' : shield ? 'Cargo protected' : `Miss risks ${bag} gold`}</p>}
    </>}
  </div>;
}
