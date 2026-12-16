// Directed networks in minutes. No account or ranked-match state.
export const ports = ['A','B','C','D','E','F','G'] as const;
export type Port = typeof ports[number];
export const links = ['AB','AC','AD','BD','BE','CD','CF','DE','DF','DG','EG','FG'];
export type Chart = {
  name: string; rule: string; times: Record<string, number>; gate: number; turbo: boolean;
};
export type Plan = { path: string; boost: string };
export type Segment = { edge: string; start: number; wait: number; travel: number; arrival: number };
export type Voyage = Plan & { legs: Segment[]; total: number };

export const waters = [
  { name: 'Coral Sound', rule: 'Shortest time', times: [4,6,10,3,10,5,5,2,7,10,4,6] },
  { name: 'Moon Inlet', rule: 'Tide gate', times: [5,3,6,4,6,2,10,2,4,5,5,6] },
  { name: 'Ember Bay', rule: 'One boost', times: [4,6,10,6,12,6,8,6,4,8,4,4] },
];

// Four current patterns, then their north/south reflections. Columns follow links.
const currents = [
  [0,0,0,0,0,0,0,0,0,0,0,0],
  [-1,1,2,2,-3,1,0,1,-1,-1,-1,1],
  [2,2,-3,1,-1,2,1,1,1,-3,1,-1],
  [1,-2,1,1,2,-1,1,2,-3,1,2,-2],
];
export const chartCount = currents.length * 2;

export function makeChart(site: number, variant: number): Chart {
  const sea = waters[site];
  const turbo = site === 2;
  const times: Record<string, number> = {};
  // Mirror north/south and vary approach times without changing the topology.
  links.forEach((edge, i) => {
    const mapped = variant >= currents.length ? edge.replace(/[BCEF]/g, c => 'CBFE'['BCEF'.indexOf(c)]) : edge;
    const change = currents[variant % currents.length][i];
    times[mapped] = Math.max(turbo ? 2 : 1, sea.times[i] + change * (turbo ? 2 : 1));
  });
  return { name: sea.name, rule: sea.rule, times, gate: site === 1 ? 13 : 0, turbo };
}

export function exits(port: string) {
  return links.filter(edge => edge[0] === port);
}

export function voyage(chart: Chart, plan: Plan): Voyage {
  const { path, boost } = plan;
  if (!path.startsWith('A') || (boost && (!chart.turbo || !links.includes(boost) || !path.includes(boost)))) {
    throw new Error('Invalid course');
  }
  const legs: Segment[] = [];
  let total = 0;
  for (let i=1; i<path.length; i++) {
    const edge = path.slice(i-1,i+1);
    if (!links.includes(edge)) throw new Error('Invalid leg');
    const wait = edge[0] === 'D' ? Math.max(0,chart.gate-total) : 0;
    const travel = chart.times[edge] / (boost === edge ? 2 : 1);
    const start = total;
    total += wait + travel;
    legs.push({edge,start,wait,travel,arrival:total});
  }
  return { ...plan, legs, total };
}

// Compare complete legal itineraries. The rival sails the next distinct time
// behind the fastest, including the same gate or boost as the player.
export function fleet(chart: Chart) {
  const routes: Voyage[] = [];
  function visit(path: string, taken: string[]) {
    if (path.endsWith('G')) {
      for (const boost of chart.turbo ? taken : ['']) routes.push(voyage(chart,{path,boost}));
      return;
    }
    for (const edge of exits(path.slice(-1))) visit(path+edge[1], [...taken,edge]);
  }
  visit('A',[]);
  routes.sort((a,b) => a.total-b.total);
  const best = routes[0];
  const rival = routes.find(r => r.total > best.total)!;
  return { best, rival };
}

export function position(race: Voyage, minute: number) {
  const leg = race.legs.find(l => minute < l.arrival);
  if (!leg) return { edge: 'GG', fraction: 1, waiting: false };
  const elapsed = minute - leg.start - leg.wait;
  return { edge: leg.edge, fraction: Math.max(0,elapsed/leg.travel), waiting: elapsed < 0 };
}

export function result(player: Voyage, rival: Voyage, estimate: number) {
  if (estimate !== player.total) return 'Check your time';
  if (player.total === rival.total) return 'Dead heat';
  return player.total < rival.total ? 'Race won' : 'Rival wins';
}
