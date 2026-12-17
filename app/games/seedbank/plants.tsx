import { useId } from 'react';
import { cross, type Line, type Pair } from '@/lib/seedbank';
import s from './seed.module.css';

export function Plant({line}:{line:Line}){
  const id=useId();
  const white=line==='pp';
  const colour=white?'#fffdf4':'#ea98ff';
  const shadow=white?'#b9d8ee':'#9025d1';
  return <svg viewBox="0 0 120 154" aria-hidden="true" className={s.plant}>
    <defs>
      <linearGradient id={id}><stop stopColor="#364a53"/><stop offset=".2" stopColor="#558588"/><stop offset=".62" stopColor="#165160"/><stop offset="1" stopColor="#092739"/></linearGradient>
      <path id={id+'leaf'} d="M0 0 Q-12 -28 -40 -17 Q-35 4 0 0" fill="#7cbd42" stroke="#173b22" strokeWidth="1.5"/>
      <g id={id+'bloom'}>
        <path d="M0 9 C-34 -3 -14 -25 -1 -15 C18 -30 26 -3 0 9" fill={colour} stroke={shadow} strokeWidth="2"/>
        <path d="M0 9 Q-13 2 -8 -10 M2 9 Q10 3 8 -10" stroke={shadow} strokeWidth="2" fill="none"/>
        <path d="M0 13 Q-19 11 -17 -2 Q-9 -6 0 3 Q9 -6 17 -2 Q18 10 0 13" fill={shadow}/>
        <path d="M-8 3 Q0 0 8 3 Q0 20 -8 3" fill="#ffde7d"/>
      </g>
    </defs>
    <ellipse cx="60" cy="148" rx="42" ry="5" fill="#031019" opacity=".6"/>
    <g className={s.stalk}>
      <path d="M60 123 Q46 80 65 53 Q74 39 61 23 M59 104 Q28 91 30 60 M61 80 Q94 73 91 49" fill="none" stroke="#99d249" strokeWidth="4"/>
      <path d="M57 88 Q40 48 46 36 C59 19 61 49 48 41 M66 50 Q90 41 85 24 Q82 19 80 28" stroke="#c0ee62" strokeWidth="1.7" fill="none"/>
      {[[57,100,1,8],[59,110,-1,16],[52,80,1,-9],[65,64,-1,4],[64,51,.85,5],[84,75,-.75,41]].map(([x,y,dx,r],i)=><g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${dx} .95)`}>
        <use href={'#'+id+'leaf'}/><path d="M-39 -17 Q-17 -15 0 0 Q-30 5 -39 -17" fill="#338856"/>
      </g>)}
      <use href={'#'+id+'bloom'} transform="translate(60 24) scale(1.24)"/>
      <use href={'#'+id+'bloom'} transform="translate(30 56) rotate(-20)"/>
      <use href={'#'+id+'bloom'} transform="translate(90 49) rotate(24) scale(.88)"/>
    </g>
    <path d="M27 114 H93 L86 145 Q60 153 34 145 Z" fill={'url(#'+id+')'} stroke="#9cac9d"/>
    <rect x="23" y="110" width="74" height="10" rx="4" fill="#d78e4f" stroke="#ffe19f"/>
    <path d="M38 137 H82" stroke="#95ffde" strokeWidth="3"/>
  </svg>;
}

export const speak=(symbols:string)=>Array.from(symbols,c=>c==='P'?'capital P':'lowercase p').join(', ');
type Model={cells:number;solution?:number;tap:(i:number)=>void};
export function Square({pair,model}:{pair:Pair;model?:Model}){
  const cells=cross(pair);
  return <table className={s.square} aria-label="Four equally likely allele combinations">
    <thead><tr><td>×</td>{[0,1].map(i=><th key={i} scope="col">{pair[1][i]}</th>)}</tr></thead>
    <tbody>{[0,1].map(i=><tr key={i}>
      <th scope="row">{pair[0][i]}</th>
      {cells.slice(2*i,2*i+2).map((line,j)=>{
        const k=i*2+j;
        const selected=!!(model&&(model.cells&(1<<k)));
        const editing=model&&model.solution===undefined;
        const match=!!(model?.solution&&(model.solution&(1<<k)));
        return <td key={j} data-edit={!!editing} data-white={!editing&&line==='pp'}>
          {editing?<button aria-describedby="brief" aria-label={'Cell '+(k+1)+', row '+speak(pair[0][i])+', column '+speak(pair[1][j])}
            aria-pressed={selected} onClick={()=>model.tap(k)}>{selected?'✓':'?'}</button>:
            <>{match?'✓ ':selected?'× ':''}{line}{!model&&<small> {line==='pp'?'white':'purple'}</small>}</>}
        </td>;
      })}
    </tr>)}</tbody>
  </table>;
}
