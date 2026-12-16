// Solo simulation. Odds use integer percentage points and each load is a
// multiple of 20, so every expected payout is a whole number.
export const passes = [
  { name: 'Amber Ridge', loads: [60,100,80,160], odds: [60,50,60,50] },
  { name: 'Icefall', loads: [140,60,160,80], odds: [70,60,30,80] },
  { name: 'Polar Lights', loads: [80,180,100,140], odds: [30,50,80,40] },
];
export const legs = 4;
export type Move = 'Share' | 'Steal';
export type Leg = { load:number; base:number };
export type Choice = { move:Move; double:boolean };
export type Flight = Choice & {
  load:number; odds:number; payout:number; expected:number;
};
export type Receipt = Flight & { guess:number; shared:boolean; earned:number };

export function schedule(site:number, day:number): Leg[] {
  const pass = passes[site];
  return Array.from({length:legs},(_,i) => {
    const index = (day+i)%legs;
    return { load:pass.loads[index], base:pass.odds[index] };
  });
}

export function chance(leg:Leg, previous?:Move) {
  return leg.base + (previous==='Share' ? 20 : previous==='Steal' ? -30 : 0);
}

export function quote(route:Leg[], history:Choice[], choice:Choice): Flight|null {
  const leg = route[history.length];
  if (!leg || (choice.double && history.some(c => c.double))) return null;
  const odds = chance(leg,history.at(-1)?.move);
  const load = leg.load * (choice.double ? 2 : 1);
  const payout = choice.move==='Share' ? load/2 : load;
  return { ...choice, load, odds, payout, expected:payout*odds/100 };
}

export function parseGuess(text:string) {
  return /^(0|[1-9][0-9]{0,2})$/.test(text) ? Number(text) : null;
}

export function deliver(route:Leg[], history:Receipt[], index:number, choice:Choice, text:string, random=Math.random) {
  const flight = quote(route,history,choice);
  const guess = parseGuess(text);
  if (!flight || guess===null || index!==history.length) return history;
  const shared = random() < flight.odds/100;
  return [...history,{ ...flight, guess, shared, earned:shared ? flight.payout : 0 }];
}

const sum = (history:Flight[]) => history.reduce((n,f) => n+f.expected,0);
const shares = (history:Choice[]) => history.filter(c => c.move==='Share').length;

// Search all feasible fixed schedules. Only the previous player move changes
// the odds, so no future decision needs access to a random outcome.
export function optimum(route:Leg[]) {
  let best:Flight[] = [];
  function visit(history:Flight[]) {
    if (history.length===route.length) {
      if (shares(history)>=2 && sum(history)>sum(best)) best = history;
      return;
    }
    for (const move of ['Share','Steal'] as const) {
      for (const double of [false,true]) {
        const next = quote(route,history,{ move,double });
        if (next) visit([...history,next]);
      }
    }
  }
  visit([]);
  return best;
}

export function score(best:Flight[], history:Receipt[]) {
  const expected = sum(history);
  const maximum = sum(best);
  const target = Math.floor(maximum*.9/5)*5;
  const correct = history.filter(f => f.guess===f.expected).length;
  const offered = shares(history);
  const earned = history.reduce((n,f)=>n+f.earned,0);
  const won = history.length===legs && expected>=target && offered>=2 && correct>=3;
  return { won, expected, maximum, target, correct, offered, earned };
}

// Combine equal payouts in the probability tree for the chosen fixed plan.
// Integer weights avoid creating tiny nonzero bars for impossible outcomes.
export function distribution(history:Flight[]) {
  let weights = new Map([[0,1]]);
  for (const flight of history) {
    const next = new Map<number,number>();
    for (const [total,weight] of weights) {
      for (const [amount,p] of [[0,100-flight.odds],[flight.payout,flight.odds]]) {
        if (p) next.set(total+amount,(next.get(total+amount)??0)+weight*p);
      }
    }
    weights = next;
  }
  return [...weights].sort(([a],[b]) => a-b).map(([total,weight]) =>
    ({total,percent:weight*100/100**history.length}));
}

// Re-run the chosen moves with fresh, independent rival choices. Never feed
// these observations back into the actual receipts or mastery criteria.
export function sampleTrips(history:Flight[], random=Math.random) {
  return Array.from({length:100}, () =>
    history.reduce((sum,f) => sum + (random() < f.odds/100 ? f.payout : 0), 0)
  );
}
