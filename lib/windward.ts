// Idealised island grid. Average power is constant within each shift.
// Contracts are all-or-nothing and the battery is lossless.
export const jobs = [
  { name: 'Store', load: 0 },
  { name: 'Radar', load: 2 },
  { name: 'Uplink', load: 4 },
];
export type Shift = { name: string; wind: number; hours: number; pay: number[] };
export type Island = { name: string; capacity: number; initial: number; target: number; shifts: Shift[] };

function day(rows: number[][]): Shift[] {
  return rows.map(([wind,hours,radar,uplink],i) => ({
    name: ['Dawn','Noon','Dusk','Night'][i], wind, hours, pay: [0,radar,uplink],
  }));
}

export const islands: Island[] = [
  { name: 'Cape Sol', capacity: 8, initial: 2, target: 100,
    shifts: day([[4,2,14,24],[1,2,18,49],[3,2,17,26],[1,2,24,45]]) },
  { name: 'Seal Point', capacity: 10, initial: 3, target: 110,
    shifts: day([[3,3,20,54],[1,2,15,38],[5,2,18,30],[0,2,21,55]]) },
  { name: 'Storm Peak', capacity: 9, initial: 4, target: 94,
    shifts: day([[1,2,15,26],[4,3,17,39],[2,2,12,35],[1,3,27,62]]) },
];

export function dispatch(island: Island, index: number, stored: number, job: number) {
  const shift = island.shifts[index];
  if (!Number.isInteger(job) || !jobs[job] || !shift) throw new Error('Invalid dispatch');
  const generated = shift.wind * shift.hours;
  const demand = jobs[job].load * shift.hours;
  const balance = stored + generated - demand;
  const failed = balance < 0;
  // If the contract cannot run for the entire shift, cancel before drawing power.
  const available = failed ? stored + generated : balance;
  const after = Math.min(available,island.capacity);
  return {
    job, index, stored, generated, demand, balance, failed, after,
    spill: available - after, revenue: failed ? 0 : shift.pay[job],
  };
}

export function readBalance(text: string) {
  return /^(?:0|-?[1-9][0-9]?)$/.test(text) ? Number(text) : null;
}

export type Entry = ReturnType<typeof dispatch> & { prediction: number };
export function summary(island: Island, log: Entry[]) {
  const cash = log.reduce((n,e) => n+e.revenue,0);
  const hits = log.filter(e => e.prediction === e.balance).length;
  const faults = log.filter(e => e.failed).length;
  const stored = log.at(-1)?.after ?? island.initial;
  const won = log.length === island.shifts.length && cash >= island.target && hits >= 3 && !faults;
  return { cash,hits,faults,stored,won };
}

// At most 3^4 schedules. Keep the whole best route for the worked comparison.
type Plan = { cash:number; route:ReturnType<typeof dispatch>[] };
export function bestPlan(island: Island, index=0, stored=island.initial): Plan {
  if (index === island.shifts.length) return { cash:0, route:[] };
  let best: Plan = { cash:-1, route:[] };
  for (let j=0;j<jobs.length;j++) {
    const entry = dispatch(island,index,stored,j);
    if (entry.failed) continue;
    const rest = bestPlan(island,index+1,entry.after);
    const cash = entry.revenue + rest.cash;
    if (cash > best.cash) best = { cash, route:[entry,...rest.route] };
  }
  return best;
}

// Shift the weather and tariffs together while keeping the clock in local order.
export function forecast(site: number, offset: number): Island {
  const base = islands[site];
  if (offset===0) return base;
  const shifts = base.shifts.map(({ name },i) => ({
    ...base.shifts[(i+offset)%base.shifts.length], name,
  }));
  const best = bestPlan({ ...base, shifts });
  return { ...base, shifts, target: Math.floor(best.cash * .94) };
}

// Compare today's choice with optimal continuation from the same charge.
// Exclude later mistakes, so the income gap is only attributed once.
export function opportunity(island: Island, entry: Entry) {
  const best = bestPlan(island,entry.index,entry.stored);
  const rest = bestPlan(island,entry.index+1,entry.after);
  return { cost: best.cash - entry.revenue - rest.cash, alternative: best.route[0].job };
}
