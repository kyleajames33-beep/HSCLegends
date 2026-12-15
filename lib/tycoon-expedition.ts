import type { Question } from './questions';

// An expedition is a self-contained practice run. No account or reward writes.
export const contracts = [
  { name: 'Reef survey', quota: 2, prize: 12 },
  { name: 'Sonar mapping', quota: 3, prize: 24 },
  { name: 'Trench dive', quota: 4, prize: 44 },
];
export const equipment = [
  { name: 'Optics', effect: '+$3 per correct answer', price: 15 },
  { name: 'Array', effect: '+$2 per extra answer in a streak', price: 12 },
  { name: 'Uplink', effect: '+50% of base contract bonus', price: 18 },
];
export const LEGS = 3;
export const PER_LEG = 4;
export const GOAL = 150;
export const LENGTH = LEGS * PER_LEG;
export type RecordEntry = { q: Question; choice: number };
type Entry = RecordEntry & { pay: number; bonus: number };
export type Expedition = {
  deck: Question[];
  log: Entry[];
  funds: number;
  levels: number[];
  jobs: number[];
  orders: number[];
  streak: number;
  phase: 'plan' | 'question' | 'feedback' | 'done';
};
type Action = { type: 'buy' | 'accept' | 'answer'; index: number } | { type: 'next' | 'undo' };

export function newExpedition(questions: Question[]): Expedition {
  const seen = new Set<string>();
  const deck: Question[] = [];
  for (const q of questions) {
    if (!q.id || seen.has(q.id) || !q.stem?.trim() || !Array.isArray(q.options) ||
        q.options.length < 2 || !Number.isInteger(q.correct_index) || !q.options[q.correct_index] ||
        q.options.some(o => !o?.trim()) || new Set(q.options.map(o => o.trim())).size !== q.options.length) continue;
    seen.add(q.id);
    deck.push(q);
    if (deck.length === LENGTH) break;
  }
  if (deck.length < LENGTH) throw new Error('This expedition needs 12 different questions. Try another subject or the timed game.');
  return { deck, log: [], funds: 18, levels: [0,0,0], jobs: [], orders: [], streak: 0, phase: 'plan' };
}

export const price = (s: Expedition, i: number) => equipment[i].price * 2 ** s.levels[i];
export const bonus = (s: Expedition, i: number) => contracts[i].prize * (1 + .5 * s.levels[2]);
export const nextPay = (s: Expedition) => 4 + 3 * s.levels[0] + 2 * s.levels[1] * s.streak;
export const hits = (log: Entry[]) => log.filter(a => a.pay > 0).length;

export function expedition(s: Expedition, action: Action): Expedition {
  switch (action.type) {
    case 'buy': {
      const i = action.index;
      if (s.phase !== 'plan' || !Number.isInteger(i) || !equipment[i] || s.funds < price(s,i)) return s;
      return { ...s, funds: s.funds - price(s,i), orders: [...s.orders,i], levels: s.levels.map((v,j) => v + Number(j === i)) };
    }
    case 'undo': {
      const i = s.orders.at(-1);
      if (s.phase !== 'plan' || i === undefined) return s;
      const refund = price(s,i) / 2;
      return { ...s, funds: s.funds + refund, orders: s.orders.slice(0,-1), levels: s.levels.map((v,j) => v - Number(j === i)) };
    }
    case 'accept':
      if (s.phase !== 'plan' || !Number.isInteger(action.index) || !contracts[action.index]) return s;
      return { ...s, phase: 'question', orders: [], jobs: [...s.jobs, action.index], streak: 0 };
    case 'answer': {
      const q = s.deck[s.log.length];
      if (s.phase !== 'question' || !Number.isInteger(action.index) || !q?.options[action.index]) return s;
      const correct = q.correct_index === action.index;
      const pay = correct ? nextPay(s) : 0;
      const entry = { q, choice: action.index, pay, bonus: 0 };
      const log = [...s.log, entry];
      const job = s.jobs[s.jobs.length-1];
      if (log.length % PER_LEG === 0 && hits(log.slice(-PER_LEG)) >= contracts[job].quota) {
        entry.bonus = bonus(s,job);
      }
      return { ...s, log, streak: correct ? s.streak+1 : 0, funds: s.funds+pay+entry.bonus, phase: 'feedback' };
    }
    case 'next':
      if (s.phase !== 'feedback') return s;
      return { ...s, phase: s.log.length === LENGTH ? 'done' : s.log.length % PER_LEG === 0 ? 'plan' : 'question' };
  }
}
