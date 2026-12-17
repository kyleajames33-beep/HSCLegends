'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Coins, Sprout, Undo2 } from 'lucide-react';
import { FullScreen } from '@/components/game-screen';
import { useCues } from '@/app/campaign/use-cues';
import {
  blanks, cellMask, chance, rematch, due, expansion, forecast, harvest, initialScore, lines, matches, orders, price,
  shuffle, target, validPair, type Line, type Pair, type RecordRow,
} from '@/lib/seedbank';
import { Plant, Square, speak } from './plants';
import { Results, Teacher } from './report';
import s from './seed.module.css';

type Step='dock'|'teacher'|'pair'|'prediction'|'reasoning'|'sell'|'crop'|'retry'|'exam'|'write'|'report';
type CheckStep='prediction'|'reasoning'|'retry'|'exam';
const isCheck=(step:Step):step is CheckStep=>['prediction','reasoning','retry','exam'].includes(step);
const title={prediction:'Predict the offspring',reasoning:'Explain your cross',retry:'Second look',exam:'Field test'};
const guidance='One gene controls flower colour here. P is dominant. PP and Pp are purple, pp is white. Each parent contributes one allele at random.';

export default function SeedBank(){
  const [step,go]=useState<Step>('dock');
  const [rows,setRows]=useState(blanks);
  const [index,select]=useState(0);
  const [round,setRound]=useState(0);
  const [funds,pay]=useState(0);
  const [beds,expand]=useState(8);
  const [pair,pick]=useState<Line[]>([]);
  const [feedback,show]=useState<{right:boolean;why:string;choice?:string}|null>(null);
  const [crop,grow]=useState<ReturnType<typeof harvest>|null>(null);
  const [seed,setSeed]=useState(0);
  const [version,setVersion]=useState(0);
  const [writing,write]=useState('');
  const [marked,reveal]=useState(false);
  const guide=useRef<HTMLDialogElement>(null);
  const bench=useRef<HTMLElement>(null);
  const panel=useRef<HTMLElement>(null);
  const cues=useCues('Glasshouse sound');
  const [cells,toggle]=useState(0);
  const order=(version?rematch:orders)[index];
  const first=initialScore(rows[index]);
  const pairReady=pair.length===2;
  const active=step!=='dock'&&step!=='teacher';
  const reviewing=step==='retry'||step==='exam';
  const question=step==='prediction'?forecast(order):step==='reasoning'?order.reasoning:
    step==='retry'?order.repair:order.exam[version];
  const answerOrder=shuffle(question.answers,seed+index*15485863+Object.keys(title).indexOf(step)*82567);
  const buyer=order.buyer;
  const next=round+1;
  const canExpand=beds===8&&funds>=expansion&&next<orders.length;
  const refocus=useRef(false);
  useEffect(()=>{
    if(refocus.current){
      const target=!feedback&&(step==='pair'||step==='prediction')
        ?bench.current?.querySelector<HTMLButtonElement>('button:enabled'):null;
      (target??panel.current)?.focus({preventScroll:true});
      panel.current?.scrollTo(0,0);
    }
    refocus.current=true;
  },[step,index,feedback,marked]);

  function begin(){
    setVersion(active?1-version:0);
    setSeed(Math.floor(Math.random()*4294967296));
    setRows(blanks());select(0);setRound(0);pay(0);expand(8);pick([]);grow(null);
    show(null);reveal(false);write('');go('pair');cues.play('step');
  }

  function mark(field:keyof RecordRow,right:boolean,why:string,choice?:string){
    if(feedback)return;
    // Errors on the workbench stick even after a successful correction.
    if(!right||field==='exam'||field==='retry'){
      setRows(before=>before.map((r,i)=>i===index?{...r,[field]:right}:r));
    }
    show({right,why,choice});
    cues.play(right?'guard':'wait');
  }
  function advance(completed:number){
    const revisit=due(rows,completed);
    if(revisit>=0){select(revisit);go('retry');}
    else if(completed===orders.length){select(0);go('exam');}
    else {select(completed);pick([]);go('pair');}
  }
  function proceed(){
    if(!feedback)return;
    show(null);toggle(0);
    if(step==='retry')advance(round);
    else if(step==='exam'){
      if(index+1===orders.length)go('write');
      else select(index+1);
    }else if(!feedback.right){
      if(step==='pair')pick([]);
    }else if(step==='pair')go('prediction');
    else if(step==='prediction')go('reasoning');
    else if(step==='reasoning')go('sell');
  }
  function ship(spot:boolean){
    const tray=harvest(order,beds,spot,Math.random);
    grow(tray);pay(funds+tray.income+first*2);go('crop');cues.play('rescue');
  }
  function depart(buy:boolean){
    if(buy&&canExpand){expand(12);pay(funds-expansion);}
    setRound(next);advance(next);cues.play('step');
  }
  const scene=step==='pair'||step==='dock'||step==='prediction'||step==='reasoning'||step==='sell'||step==='crop';
  const plants=step==='dock'||step==='pair'?lines:pair;
  return <main className={s.app} data-wide={!scene}>
    <header className={s.top}>
      <Link href="/games" aria-label="Back to games"><ArrowLeft size={20}/></Link>
      <strong><Sprout size={18}/> Seedbank</strong>
      {active&&<span aria-label={funds+' credits of '+target}><Coins size={16}/>{funds}/{target}</span>}
      <button aria-label="Guide" onClick={()=>guide.current?.showModal()}><BookOpen size={19}/></button>
      {cues.control}<FullScreen/>
    </header>
    <div className={s.layout} data-review={!!feedback}>
      <section ref={bench} className={s.scene} aria-label="The glasshouse" data-step={step}>
        {active&&<div className={s.track} aria-label={Math.min(round,4)+' of 4 orders filled'}>
          {orders.map((o,i)=><span key={o.name} data-done={i<round} data-now={i===round}>{i<round?<Check size={15}/>:i+1}</span>)}
        </div>}
        {scene&&step!=='crop'&&step!=='prediction'&&<div className={s.bench} data-choose={step==='pair'}>
          {plants.map((line,i)=>step==='pair'?
            <button key={line} aria-describedby="brief" aria-label={'Choose '+line+' '+(line==='pp'?'white':'purple')+', '+speak(line)} data-picked={pair.includes(line)}
              disabled={!!feedback||pairReady} onClick={()=>{pick([...pair,line]);cues.play('step');}}>
              <Plant line={line}/><b>{line}</b>
              {pair.includes(line)&&<span>{pair.filter(p=>p===line).length}×</span>}
            </button>:
            <div key={i}><Plant line={line}/>{step!=='dock'&&<b>{line}</b>}</div>)}
        </div>}
        {step==='prediction'&&<div className={s.board}>
          <Square pair={pair as Pair} model={{cells,solution:feedback?cellMask(pair as Pair,order.forecast):undefined,
            tap:i=>{toggle(prev=>prev^(1<<i));cues.play('step');}}}/>
        </div>}
        {step==='crop'&&crop&&<div className={s.harvest} aria-label="Simulated harvest">
          {crop.tray.map((line,i)=><div key={i} style={{animationDelay:i*.07+'s'}} data-sold={matches(line,buyer)}>
            <Plant line={line}/><b>{line}</b>
          </div>)}
        </div>}
        {!scene&&<div className={s.insignia}><Sprout size={50}/> COASTAL GENETICS</div>}
      </section>
      <section className={s.panel} tabIndex={-1} ref={panel} aria-label={step==='dock'?'Start':step==='teacher'?'Teacher view':reviewing?title[step]:step==='report'?'Season report':step==='write'?'Written response':order.name}>
        <div className={s.content}>
          {step==='dock'?<>
            <div className={s.label}>Lab Tycoon &nbsp; / &nbsp; Biology · Module 5</div>
            <h1>The last seed bank</h1>
            <p>A storm wiped out the coast’s nurseries. Breed four orders of peas and earn <b>54 credits</b> to keep the glasshouse open.</p>
            <div className={s.note}>Earn 2 credits per first-try success. You also need 8/12 first tries and 3/4 new cases correct. No timer.</div>
            <button className={s.main} onClick={begin}>Start a season <ArrowRight size={19}/></button>
            <button onClick={()=>go('teacher')}>Teacher · compare class slips</button>
            <small>Solo practice · no sign-in, marks or account rewards. Refreshing resets this run.</small>
          </>:step==='teacher'?<>
            <Teacher/><button onClick={()=>go('dock')}>Back to the glasshouse</button>
          </>:step==='report'?<>
            <Results rows={rows} funds={funds}/>
            <button className={s.main} onClick={begin}>New season · alternate orders</button>
            <button onClick={()=>go('dock')}>Title screen</button>
          </>:step==='write'?<>
            <div className={s.label}>Final dispatch · self-check</div>
            <h2>Should we reject this batch?</h2>
            <p>A Pp × Pp cross produced 17 purple and 3 white plants. A buyer expected exactly 15 and 5. Use the data and genetics to assess their objection.</p>
            <label>Your explanation · stays on screen only
              <textarea rows={3} readOnly={marked} value={writing} onChange={e=>write(e.target.value)} placeholder="I would … because …"/>
            </label>
            {marked?<><div className={s.note}>
              <b>Compare three points</b>
              <p>1. Each parent passes p half the time, so pp has probability ¼. The expected ratio is 3 purple to 1 white.</p>
              <p>2. In 20 plants we expect 15 purple and 5 white. We observed two more purple and two fewer white.</p>
              <p>3. Each fertilisation is independent. A sample of 20 can vary by chance. This difference alone is insufficient reason to reject the batch.</p>
            </div><button className={s.main} onClick={()=>go('report')}>See season report</button></>:
              <button className={s.main} onClick={()=>reveal(true)}>{writing.trim()?'Compare my reasoning':'I answered on paper · show model'}</button>}
            <small>Unscored. Share your reasoning with a partner.</small>
          </>:<>
            <div className={s.label}>{reviewing?(step==='exam'?'Field test · '+(index+1)+'/4':'Follow-up · '+order.skill):'Order 0'+(index+1)+' / 04 · '+order.name}</div>
            {step==='pair'&&<>
              <h2 id="brief">{order.request}</h2>
              {!feedback&&<>
                <p>{index===0?guidance:'P is dominant. PP and Pp are purple. Only pp is white.'}</p>
                <div className={s.pair}><b>{pair[0]??'?'}</b> × <b>{pair[1]??'?'}</b>
                  <button disabled={!pair.length} aria-label="Undo selection" onClick={()=>pick(pair.slice(0,-1))}><Undo2 size={19}/></button>
                </div>
                {pairReady?<button className={s.main} onClick={()=>{
                  const valid=validPair(pair as Pair,order);
                  mark('pair',valid,valid?'This cross fits the order. Now check what it will produce.':order.clue);
                }}>Test {pair.join(' × ')}</button>:<div className={s.note}>Tap {pair.length?'a second':'a first'} plant in the glasshouse. You can choose the same line twice.</div>}
              </>}
            </>}
            {isCheck(step)&&<>
              <small>{title[step]} · {reviewing?'one attempt':rows[index][step]?'2 credits on first try':'correction'}</small>
              <h2 id="brief">{question.stem}</h2>
              {step==='prediction'&&!feedback&&<p>Combine the row and column letters. Tap every matching cell, then pick a percentage.</p>}
              {!feedback&&<div className={s.choices} data-short={step==='prediction'}>
                {answerOrder.map(choice=><button key={choice} onClick={()=>{
                  const gridOK=step!=='prediction'||cells===cellMask(pair as Pair,order.forecast);
                  mark(step,gridOK&&choice===question.answers[0],
                    (gridOK?'':'The selected cells need correcting. Look for the tick marks. ')+question.why,choice);
                }}>{choice}</button>)}
              </div>}
            </>}
            {feedback&&<>
              <div role="status" className={s.note} data-miss={!feedback.right}>
                <strong>{feedback.right?'Correct':step==='prediction'&&feedback.choice===question.answers[0]?'Percentage right · check the cells':'Check the evidence'}
                  {feedback.right&&!reviewing&&step!=='crop'&&step!=='sell'&&rows[index][step]?' · +2 at shipment':''}
                </strong>
                {feedback.choice&&<p>You chose {feedback.choice}</p>}
                {!feedback.right&&isCheck(step)&&feedback.choice!==question.answers[0]&&<p>Answer · {question.answers[0]}</p>}
                <p>{feedback.why}</p>
              </div>
              {!reviewing&&step!=='prediction'&&(step!=='pair'||!feedback.right)&&<Square pair={pair as Pair}/>}
              <button className={s.main} onClick={proceed}>{!feedback.right&&!reviewing?'Try again':step==='reasoning'?'Open market':'Continue'} <ArrowRight size={18}/></button>
            </>}
            {step==='sell'&&<>
              <h2>Choose your buyer</h2>
              <p>{beds} seeds · {chance(order.parents,buyer)}% chance of {buyer} per seed. Research earned <b>+{first*2}</b> either way.</p>
              <button className={s.main} onClick={()=>ship(false)}>Co-op · guaranteed 8 credits</button>
              {index>0&&<button onClick={()=>ship(true)}>Auction · {price(order)} per {buyer} seed
                <small>From 0 to {beds*price(order)} credits · average {beds}</small></button>}
              <small>{index===0?'The auction opens after this first shipment.':'The co-op buys the whole tray. Auction buyers pay only for matches. Results vary.'}</small>
            </>}
            {step==='crop'&&crop&&<>
              <h2>+{crop.income+first*2} credits · shipped</h2>
              <p>{crop.sold} of {beds} were {buyer}. Expected {beds*chance(order.parents,buyer)/100} on average. {crop.spot?'Auction':'Co-op'} +{crop.income} · Research +{first*2}.</p>
              {next<4&&<div className={s.note}>{4-next} {next===3?'order':'orders'} left · {Math.max(0,target-funds)} credits to go. {beds===8?'Extra beds increase auction yield only.':'Expanded to 12 beds.'}</div>}
              <button className={s.main} onClick={()=>depart(false)}>{next===4?'Finish deliveries':'Bank credits & continue'}</button>
              {canExpand&&<button onClick={()=>depart(true)}>Build 4 extra beds · −{expansion} credits</button>}
            </>}
          </>}
        </div>
      </section>
    </div>
    <dialog ref={guide} className={s.guide} aria-label="Field guide">
      <div className={s.content}>
        <div className={s.label}>Field guide · Heredity</div>
        <h2>Read the cross</h2><p>{guidance}</p>
        <p>Try Pp × PP. Put each parent’s possible alleles on separate edges. Combine the letters in each cell. Count matching cells out of four.</p>
        <Square pair={['Pp','PP']}/>
        <p>A genotype is the allele pair. A phenotype is the visible trait. Expected proportions can differ from a small harvest.</p>
        <p>Each first-try success earns 2 credits. Corrections unlock your next action. Aim for 54 credits, 8/12 first tries and 3/4 new cases correct.</p>
        <button className={s.main} onClick={()=>guide.current?.close()}>Return</button>
      </div>
    </dialog>
  </main>;
}
