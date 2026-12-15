// Local formula-writing practice. Charge is a puzzle score, not an estimate
// of chemical energy. No question-bank IDs, attempts or account rewards.
export type Ion = { name: string; symbol: string; charge: number };
const sodium = { name: 'sodium', symbol: 'Na', charge: 1 };
const calcium = { name: 'calcium', symbol: 'Ca', charge: 2 };
const aluminium = { name: 'aluminium', symbol: 'Al', charge: 3 };
const potassium = { name: 'potassium', symbol: 'K', charge: 1 };
const magnesium = { name: 'magnesium', symbol: 'Mg', charge: 2 };
const iron = { name: 'iron(III)', symbol: 'Fe', charge: 3 };
const chloride = { name: 'chloride', symbol: 'Cl', charge: -1 };
const bromide = { name: 'bromide', symbol: 'Br', charge: -1 };
const fluoride = { name: 'fluoride', symbol: 'F', charge: -1 };
const oxide = { name: 'oxide', symbol: 'O', charge: -2 };
const sulfide = { name: 'sulfide', symbol: 'S', charge: -2 };
const hydroxide = { name: 'hydroxide', symbol: 'OH', charge: -1 };
const nitrate = { name: 'nitrate', symbol: 'NO3', charge: -1 };
const sulfate = { name: 'sulfate', symbol: 'SO4', charge: -2 };
const phosphate = { name: 'phosphate', symbol: 'PO4', charge: -3 };

export const missions = [
  { name: 'Low orbit', description: 'Binary compounds · No brackets',
    metals: [sodium, calcium, aluminium], orders: [chloride, oxide, fluoride, sulfide, bromide, oxide] },
  { name: 'Lunar transfer', description: 'Polyatomic ions · Grouping and ratios',
    metals: [potassium, magnesium, aluminium], orders: [nitrate, sulfate, hydroxide, phosphate, nitrate, sulfate] },
  { name: 'Deep space', description: 'Mixed ions · Iron(III) and phosphates',
    metals: [sodium, calcium, iron], orders: [chloride, sulfate, phosphate, nitrate, oxide, phosphate] },
];

export function subscript(value: string) {
  return value.replace(/[0-9]/g, digit => '₀₁₂₃₄₅₆₇₈₉'[Number(digit)]);
}

function plainDigits(input: string) {
  return input.trim().replace(/[₀-₉]/g, digit => String(digit.charCodeAt(0)-0x2080));
}

export function accepts(input: string, formula: string) {
  // Preserve case, grouping, signs and stoichiometry. Only digit presentation varies.
  return plainDigits(input) === formula;
}

export function diagnosis(input: string, formula: string) {
  const value = plainDigits(input);
  if (!value || value === formula) return '';
  if (value.toLowerCase() === formula.toLowerCase()) return 'Check capital letters. A lowercase letter belongs to the element before it.';
  if (/\s/.test(value)) return 'Write one formula without spaces.';
  if (/[+−⁺⁻-]/.test(value)) return 'Leave off the charges. The compound is neutral.';
  if (formula.includes('(') && !value.includes('(')) return 'Put brackets around the repeated group before adding its count.';
  if (value.replace(/[0-9()]/g,'') === formula.replace(/[0-9()]/g,'')) return 'Check the ion ratio and where each subscript goes.';
  return 'Check both ion symbols and put the positive ion first.';
}

export function balance(positive: Ion, negative: Ion) {
  const a = positive.charge;
  const b = -negative.charge;
  let divisor = a;
  while (a % divisor || b % divisor) divisor--;
  const cations = b/divisor;
  const anions = a/divisor;
  const points = a*cations;
  const group = /[A-Z].*[A-Z]/.test(negative.symbol) && anions > 1;
  const end = group ? '(' + negative.symbol + ')' : negative.symbol;
  const formula = positive.symbol + (cations === 1 ? '' : cations) + end + (anions === 1 ? '' : anions);
  return { cations, anions, points, group, formula };
}

type Entry = { metal: number; typed: string; correct: boolean; helped: boolean; earned: number };
export type Flight = {
  mission: number; queue: Ion[]; stock: number[]; log: Entry[]; target: number;
};

// Find the best allocation across all remaining orders. Memoise by stock,
// since consuming a unit always advances the queue by exactly one.
export function plan(metals: Ion[], queue: Ion[], stock: number[]) {
  const memo = new Map<string, { total: number; path: number[] }>();
  function search(index: number, left: number[]): { total: number; path: number[] } {
    const key = left.join(',');
    const known = memo.get(key);
    if (known) return known;
    let best = { total: 0, path: [] as number[] };
    if (index < queue.length) {
      left.forEach((count,i) => {
        if (!count) return;
        const rest = search(index+1, left.map((n,j) => n - Number(i===j)));
        const total = balance(metals[i],queue[index]).points + rest.total;
        if (total > best.total) best = { total, path: [i,...rest.path] };
      });
    }
    memo.set(key,best);
    return best;
  }
  return search(0, stock);
}

export function launch(mission: number, random = Math.random): Flight {
  const { metals, orders } = missions[mission];
  const queue = [...orders];
  for (let i = queue.length-1; i > 0; i--) {
    const j = Math.floor(random()*(i+1));
    [queue[i],queue[j]] = [queue[j],queue[i]];
  }
  const stock = metals.map(() => 2);
  const target = plan(metals,queue,stock).total;
  return { mission, queue, stock, log: [], target };
}

export function transmit(flight: Flight, index: number, metal: number, input: string, helped: boolean): Flight {
  if (index !== flight.log.length || !flight.queue[index] || !flight.stock[metal]) return flight;
  const result = balance(missions[flight.mission].metals[metal], flight.queue[index]);
  const correct = accepts(input,result.formula);
  const earned = correct ? result.points - Number(helped) : 0;
  const entry = { metal, typed: input.trim(), correct, helped, earned };
  return {
    ...flight, log: [...flight.log,entry],
    stock: flight.stock.map((n,i) => n - Number(metal===i)),
  };
}

export function stats(flight: Flight) {
  const metals = missions[flight.mission].metals;
  const score = flight.log.reduce((sum,entry) => sum+entry.earned,0);
  const correct = flight.log.filter(e => e.correct).length;
  const potential = flight.log.reduce((sum,entry,i) =>
    sum + balance(metals[entry.metal],flight.queue[i]).points,0);
  const done = flight.log.length === flight.queue.length;
  const stars = done ? Number(correct >= 4) + Number(correct === flight.queue.length)
    + Number(score === flight.target) : 0;
  return { score, correct, potential, stars };
}
