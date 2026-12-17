import { useState } from 'react';
import { initialScore, orders, result, summary, totals, type RecordRow } from '@/lib/seedbank';
import s from './seed.module.css';

const headings=['Pair','Odds','Why','New'];
function Grid({values}:{values:(string|number)[][]}){
  return <table className={s.grid}>
    <thead><tr><th scope="col">Concept</th>{headings.map(h=><th scope="col" key={h}>{h}</th>)}</tr></thead>
    <tbody>{values.map((row,i)=><tr key={i}><th scope="row">{orders[i].skill}</th>
      {row.map((v,j)=><td key={j} data-miss={v==='×'}>{v}</td>)}</tr>)}</tbody>
  </table>;
}

export function Results({rows,funds}:{rows:RecordRow[];funds:number}){
  const {first,transfer,passed}=result(rows,funds);
  const retry=rows.filter(r=>r.retry!==undefined);
  const weak=rows.findIndex(r=>!r.exam);
  const focus=weak>=0?weak:rows.findIndex(r=>initialScore(r)<3);
  return <>
    <h2>{passed?'Seed bank secured':'Season report'}</h2>
    <p><b>{funds} / 54 credits</b> · {first}/12 first tries · {transfer}/4 new cases</p>
    {!passed&&<p>Secure the bank with 54 credits, 8 first tries and 3 new cases correct.</p>}
    <Grid values={rows.map(r=>[r.pair,r.prediction,r.reasoning,r.exam].map(ok=>ok?'✓':'×'))}/>
    <small>Pair, probability, reasoning and a new case. Corrections keep the first result.</small>
    {retry.length>0&&<p>Follow-ups correct · {retry.filter(r=>r.retry).length}/{retry.length}</p>}
    <p>{focus<0?'All checks clear. Try another season with a different set of cases.':'Revisit '+orders[focus].skill.toLowerCase()+'. '+orders[focus].repair.why}</p>
    <div className={s.ticket}>Class slip <b>{summary(rows)}</b> · practice only</div>
  </>;
}

export function Teacher(){
  const [input,setInput]=useState('');
  const tokens=input.trim().split(/[\s,]+/).filter(Boolean);
  const valid=tokens.filter(t=>/^[0-9A-F]{4}$/i.test(t));
  const counts=totals(valid);
  const lowest=Math.min(...counts.map(a=>a[3]));
  return <>
    <h2>Class debrief</h2>
    <p>Everyone opens this page and plays a season independently. Collect one four-character slip per student at the end. No names. Identical results can share a code.</p>
    <label>Paste slips, separated by spaces
      <textarea rows={2} value={input} spellCheck={false} placeholder="e.g. FF7B A3F0" onChange={e=>setInput(e.target.value)}/>
    </label>
    <p role="status">{valid.length} slips · {tokens.length-valid.length} invalid</p>
    {!!valid.length&&<>
      <Grid values={counts}/>
      <small>Counts correct on first attempt for parent choice, probability, reasoning and a new case.</small>
      {lowest<valid.length?<p>Lowest new-case score · {orders.filter((_,i)=>counts[i][3]===lowest).map(o=>o.skill).join(', ')} ({lowest}/{valid.length}). Ask students to draw the cross and justify a prediction.</p>:<p>All new cases correct. Check the written explanations together.</p>}
    </>}
    <small>Self-reported, unverified practice. Use for discussion only. No upload. Closing this panel clears the slips.</small>
  </>;
}
