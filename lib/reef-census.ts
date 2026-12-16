// Synthetic, closed populations. One cell represents a 1 m² quadrat.
// Randomise the sampling order once, before any observations are shown.
export const species = [
  { name: 'Sea star', clue: 'Five broad, tapered arms. Exclude the thin, curling arms of brittle stars.' },
  { name: 'Fan shell', clue: 'A fluted fan with ribs spreading out from a straight hinge.' },
  { name: 'Sea urchin', clue: 'Round body with a dense fringe of straight spines.' },
  { name: 'Brittle star', clue: 'Small disc with five long, curling arms.' },
];
export const habitats = ['Lagoon','Kelp','Ledge'];
export const dives = 5;
export type Zone = { area: number; plots: number[][] };
export type Reef = { target: number; zones: Zone[] };
export type Plan = number[];
export type RecordSheet = { zone: number; plot: number; selected: number[] };

function shuffle<T>(values: T[], random: () => number) {
  const copy = values.slice();
  for (let i=copy.length-1;i>0;i--) {
    const j = Math.floor(random()*(i+1));
    [copy[j],copy[i]] = [copy[i],copy[j]];
  }
  return copy;
}

export function survey(target: number, random=Math.random): Reef {
  if (!Number.isInteger(target) || !species[target]) throw new Error('Unknown species');
  const zones = habitats.map((_,i) => {
    const profile = (i+target)%3;
    const area = [6,18,12][profile];
    // Patchier distribution on the large bed. Sample without replacement.
    const pattern = [[6,5,7,5,6,7],[1,6,3,5,2,7],[2,4,3,4,3,2]][profile];
    const counts = Array.from({length:area},(_,j) => pattern[j%pattern.length]);
    const plots = shuffle(counts,random).map(count => shuffle(
      Array.from({length:12},(_,j) => j<count ? target : (target+1+(j-count)%3)%species.length),
      random,
    ));
    return { area, plots };
  });
  return { target, zones };
}

export function itinerary(plan: Plan) {
  if (plan.length!==habitats.length || plan.some(n => !Number.isInteger(n) || n<1 || n>3) ||
      plan.reduce((sum,n) => sum+n,0)!==dives) return [];
  return plan.flatMap((n,zone) => Array.from({length:n},(_,plot) => ({ zone,plot })));
}

export function inspect(reef: Reef, entry: RecordSheet) {
  const cells = reef.zones[entry.zone].plots[entry.plot];
  const marked = new Set(entry.selected);
  const count = cells.filter(v => v===reef.target).length;
  const found = cells.filter((v,i) => v===reef.target && marked.has(i)).length;
  const missed = count-found;
  const extra = marked.size-found;
  return { count, missed, extra, exact: missed===0 && extra===0 };
}

export function findings(reef: Reef, log: RecordSheet[]) {
  // Use verified counts even after a misidentification. All areas divide
  // evenly by every permitted sample size, so no rounding is needed.
  return reef.zones.map((zone,i) => {
    const counts = log.filter(e => e.zone===i).map(e => inspect(reef,e).count);
    const sum = counts.reduce((a,b) => a+b,0);
    const estimate = counts.length ? sum*zone.area/counts.length : 0;
    const actual = zone.plots.flat().filter(id => id===reef.target).length;
    return { area:zone.area, counts, sum, estimate, actual };
  });
}

export function parseEstimate(input: string) {
  return /^(0|[1-9][0-9]{0,2})$/.test(input) ? Number(input) : null;
}

export function assess(reef: Reef, log: RecordSheet[], prediction: number, priority: number) {
  const rows = findings(reef,log);
  const estimate = rows.reduce((sum,r) => sum+r.estimate,0);
  const actual = rows.reduce((sum,r) => sum+r.actual,0);
  const hits = log.filter(e => inspect(reef,e).exact).length;
  const leaders = rows.map((r,i) => r.estimate===Math.max(...rows.map(z => z.estimate)) ? i : -1).filter(i => i>=0);
  const complete = log.length===dives && rows.every(r => r.counts.length>0)
    && new Set(log.map(e => e.zone+'-'+e.plot)).size===dives;
  const won = complete && hits>=4 && prediction===estimate && leaders.includes(priority);
  return { rows,estimate,actual,hits,leaders,won };
}

export const allocations = [
  [3,1,1], [1,3,1], [1,1,3], [2,2,1], [1,2,2], [2,1,2],
];

// Post-survey only. We know every quadrat in this synthetic reef. For
// independent simple random samples without replacement, add the habitat
// variances of the estimated totals. S² uses the finite population divisor N−1.
export function spread(reef: Reef, plan: Plan) {
  const variance = reef.zones.reduce((total,zone,i) => {
    const counts = zone.plots.map(plot => plot.filter(kind => kind===reef.target).length);
    const N = zone.area;
    const n = plan[i];
    const mean = counts.reduce((sum,x) => sum+x,0)/N;
    const s2 = counts.reduce((sum,x) => sum+(x-mean)**2,0)/(N-1);
    return total + N*(N-n)*s2/n;
  },0);
  return Math.sqrt(variance);
}
