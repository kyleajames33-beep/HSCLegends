// A deliberately closed teaching model. One autosomal locus, complete dominance,
// equal segregation, random fertilisation and independent offspring.
export const lines = ['PP', 'Pp', 'pp'] as const;
export type Line = typeof lines[number];
export type Pair = [Line, Line];
export type Question = { stem:string; answers:string[]; why:string };
type Order = {
  name:string; skill:string; request:string; clue:string;
  parents:Pair; forecast:Line|'purple'|'white'; buyer:Line|'purple'|'white';
  reasoning:Question; repair:Question; exam:[Question,Question];
};

// First option is the key in source only. Display order is shuffled per task.
function q(stem:string, why:string, ...answers:string[]):Question { return {stem,answers,why}; }
export const orders:Order[] = [
  {
    name:'The lost line', skill:'Dominance', request:'Cross two lines so every offspring is purple AND carries p.',
    clue:'Each parent must always pass a different allele. Only Pp carries p and flowers purple.',
    parents:['PP','pp'], forecast:'purple', buyer:'Pp',
    reasoning:q('Both parents look different. Why will all their offspring flower purple?',
      'PP always contributes P and pp always contributes p. One copy of P is enough for purple. The p allele is still there.',
      'One P masks the effect of p','The p allele disappears','Each parent passes on both alleles'),
    repair:q('A Pp plant flowers purple. Where is p?',
      'Dominance affects the visible trait. It does not remove DNA or change segregation.',
      'Still present and can be passed on','Destroyed by P','Only present in white petals'),
    exam:[
      q('Smooth (S) dominates wrinkled (s). All offspring of SS × ss are smooth. Which allele can they pass to their own offspring?',
        'All are Ss. Each gamete carries either S or s, even though the offspring look smooth.','Either S or s','Only S','Both in each gamete'),
      q('Long fins (L) dominate short (l). A short-finned fish and an LL fish breed. Which statement fits their young?',
        'Every offspring receives l from the short parent and L from the LL parent.','All long, all carrying l','All long, none carrying l','Half short, half long'),
    ],
  },
  {
    name:'A split delivery',skill:'Segregation',request:'Supply an even chance of white and purple in each seed.',
    clue:'One parent must always give p. The other must give p half the time.',
    parents:['Pp','pp'],forecast:'Pp', buyer:'white',
    reasoning:q('Pp is purple. What fraction of its pollen grains should carry p?',
      'The two alleles separate during meiosis. Each haploid pollen grain gets one copy at this locus. Dominance does not bias the split.',
      'One half','One quarter','None','All'),
    repair:q('Which gametes can an Aa parent make at this locus?',
      'A diploid cell has two copies. Each gamete has one.','A or a, equally likely','Only A because it is dominant','Aa in every gamete'),
    exam:[
      q('A test cross of a tall plant with tt gives 51 tall and 49 short offspring. T dominates t. Infer the tall parent.',
        'The short offspring require t from both parents. The tall parent must also have T.','Tt','TT','tt','No inference is possible'),
      q('A Bb bird mates with bb. Of 120 chicks, how many would you expect to be bb?',
        'All receive b from the bb parent. On average half also receive b from Bb.','60','30','90','120'),
    ],
  },
  {
    name:'The reserve',skill:'Genotype vs phenotype',request:'Design a cross with a 3 in 4 chance of purple and 1 in 4 of white.',
    clue:'To get pp one quarter of the time, each parent must pass p half the time.',
    parents:['Pp','Pp'],forecast:'PP',buyer:'white',
    reasoning:q('Among purple offspring from this cross, what fraction do you expect to carry p?',
      'Restrict the sample to the three purple cells. Two are Pp and one is PP. The white pp cell is excluded.',
      '2 in 3','1 in 2','3 in 4','1 in 4'),
    repair:q('Of 80 offspring, 20 are PP, 40 Pp and 20 pp. How many flower purple?',
      'Count both PP and Pp. Do not count only the heterozygotes.','60','40','20','80'),
    exam:[
      q('Black fur (B) dominates brown (b). For Bb × Bb, what is the probability of black fur AND a homozygous genotype?',
        'BB alone meets both conditions. Bb is black but heterozygous.','25%','50%','75%','100%'),
      q('Round (R) dominates wrinkled (r). Of the round offspring from Rr × Rr, what fraction should breed true when selfed?',
        'RR breeds true. Among the three round outcomes, one is RR and two are Rr.','1 in 3','1 in 4','2 in 3','3 in 4'),
    ],
  },
  {
    name:'Last boat out',skill:'Independent events',request:'Guarantee purple flowers. Half the offspring should be PP and half Pp in expectation.',
    clue:'Use one line that always gives P and one that gives either allele.',
    parents:['PP','Pp'],forecast:'Pp',buyer:'PP',
    reasoning:q('The first three seedlings are PP. What is the chance the fourth is Pp?',
      'Each fertilisation is independent in this model. The Pp parent still has a one-half chance of passing p.',
      '50%','100% to balance the tray','25%','0%'),
    repair:q('Two independent seeds each have a 50% chance of being PP. Chance both are PP?',
      'Multiply the probabilities for independent events. Half of a half is a quarter.','25%','50%','75%','100%'),
    exam:[
      q('Aa × Aa produces four offspring with the dominant trait. What is the chance the next offspring is aa?',
        'Each parent passes a with probability ½. Previous offspring have no effect on the next fertilisation.','25%','0%','50%','100%'),
      q('Each independent offspring has a 1 in 4 chance of white fur. How likely are two white offspring in two births?',
        'Multiply ¼ by ¼. Both births must meet the condition.','1 in 16','1 in 8','1 in 4','1 in 2'),
    ],
  },
];

export function cross([a,b]:Pair):Line[] {
  return Array.from({length:4},(_,i)=>[a[Math.floor(i/2)],b[i%2]].sort().join('') as Line);
}
export function matches(line:Line,trait:Order['buyer']){
  return trait==='purple'?line!=='pp':trait==='white'?line==='pp':line===trait;
}
export function chance(pair:Pair,trait:Order['buyer']){
  return cross(pair).filter(line=>matches(line,trait)).length*25;
}
export function validPair(pair:Pair,order:Order){
  return cross(pair).sort().join()===cross(order.parents).sort().join();
}
export function forecast(order:Order):Question{
  const value=chance(order.parents,order.forecast);
  const pct=value+'%';
  return q('Mark all '+order.forecast+' outcomes. What is their total probability?',
    value/25+' of the four equally likely cells match '+order.forecast+'. The square shows probabilities, not a guaranteed tray.',
    pct,...['0%','25%','50%','75%','100%'].filter(x=>x!==pct));
}
export function price(order:Order){
  return 100/chance(order.parents,order.buyer);
}
export const target=54;
export const expansion=7;
export function harvest(order:Order,beds:number,spot:boolean,random:()=>number){
  const outcomes=cross(order.parents);
  const tray=Array.from({length:beds},()=>outcomes[Math.floor(random()*4)]);
  const sold=tray.filter(line=>matches(line,order.buyer)).length;
  return {tray,sold,spot,income:spot?sold*price(order):8};
}

export type RecordRow={pair:boolean; prediction:boolean; reasoning:boolean; retry?:boolean; exam?:boolean};
export function blanks():RecordRow[]{
  return orders.map(()=>({pair:true,prediction:true,reasoning:true}));
}
export const initialScore=(r:RecordRow)=>Number(r.pair)+Number(r.prediction)+Number(r.reasoning);
export function due(rows:RecordRow[],completed:number){
  // Leave at least one other shipment between a miss and the follow-up where possible.
  return rows.findIndex((r,i)=>i<completed && (completed===orders.length||i<completed-1)
    && initialScore(r)<3 && r.retry===undefined);
}
export function result(rows:RecordRow[],funds:number){
  const first=rows.reduce((sum,r)=>sum+initialScore(r),0);
  const transfer=rows.filter(r=>r.exam).length;
  return {first,transfer,passed:funds>=target&&transfer>=3&&first>=8};
}
export function shuffle<T>(items:T[],seed:number){
  const out=items.slice();
  let x=seed;
  for(let i=out.length-1;i>0;i--){
    x=(Math.imul(1664525,x)+1013904223)>>>0;
    const j=Math.floor(x/4294967296*(i+1));
    [out[i],out[j]]=[out[j],out[i]];
  }
  return out;
}

// One hex digit per order. Only first tries and the new case are shared
// by hand. No account, name, writing or lab income is encoded.
export function summary(rows:RecordRow[]){
  return rows.map(r=>(8*Number(r.pair)+4*Number(r.prediction)+2*Number(r.reasoning)+Number(r.exam)).toString(16)).join('').toUpperCase();
}
export function totals(codes:string[]){
  const valid=codes.filter(code=>/^[0-9a-f]{4}$/i.test(code));
  return orders.map((_,i)=>[8,4,2,1].map(bit=>valid.filter(code=>parseInt(code[i],16)&bit).length));
}


// Each rematch keeps the same skill progression, with a new breeding brief.
export const rematch:Order[]=[
  {...orders[0],name:'Pure stock',request:'Keep every seed purple and free of the p allele.',
    clue:'Both parents must always pass P. A purple flower alone cannot guarantee this.',
    parents:['PP','PP'],forecast:'PP',buyer:'purple',
    reasoning:q('Why would a Pp parent risk breaking this order?',
      'Pp looks purple but can pass p to its offspring. The order rules out even one copy of p.',
      'It can pass p despite being purple','Pp always flowers white','Pp can only pass P')},
  {...orders[1],name:'The pollen bank',request:'Use one white parent. Half the offspring should be heterozygous.',
    clue:'A white parent can only pass p. The other must pass P half the time.',
    parents:['pp','Pp'],forecast:'white',buyer:'Pp',
    reasoning:q('A pp plant has two copies of p. What is present at this locus in each pollen grain?',
      'Meiosis halves the chromosome number. Each pollen grain carries one p allele at this locus.',
      'One p','Two copies of p','P or p equally often')},
  {...orders[2],name:'Two varieties',request:'Produce equal chances of Pp and PP with no white offspring.',
    clue:'One parent has to guarantee P. The other must be able to pass either allele.',
    parents:['PP','Pp'],forecast:'PP',buyer:'Pp',
    reasoning:q('Among these purple offspring, which genotype could produce white offspring when selfed?',
      'Only Pp can supply p from both pollen and ovule. PP will always pass P.',
      'Pp only','PP only','Both genotypes')},
  {...orders[3],name:'The insurance crop',request:'Breed both flower colours using only purple parents.',
    clue:'Each purple parent needs a copy of p to make white offspring possible.',
    parents:['Pp','Pp'],forecast:'purple',buyer:'white',
    reasoning:q('Two plants in this tray are white. What is the chance the next is also white?',
      'Neither seed affects the next. Each independent cross of these lines gives pp with probability ¼.',
      '25%','0%','50%','75%')},
];

export function cellMask(pair:Pair,trait:Order['forecast']){
  return cross(pair).reduce((bits,line,i)=>matches(line,trait)?bits|(1<<i):bits,0);
}
