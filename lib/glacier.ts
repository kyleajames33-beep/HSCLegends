// 50 mL of each NaCl stock. Keep all comparisons in integer millimoles.
export const dose = 50;
export const mmol = [0, 10, 20, 40];
export const names = ['Water', '0.20 M', '0.40 M', '0.80 M'];
export type Target = { ml: number; amount: number };
export type Mission = { name: string; stock: number[]; targets: Target[] };
export const missions: Mission[] = [
  { name: 'Fjord', stock: [3,4,3,3], targets: [
    { ml: 200, amount: 60 }, { ml: 200, amount: 40 }, { ml: 200, amount: 100 },
  ] },
  { name: 'Icefall', stock: [2,5,4,4], targets: [
    { ml: 250, amount: 80 }, { ml: 200, amount: 70 }, { ml: 250, amount: 120 },
  ] },
  { name: 'Caldera', stock: [2,4,5,5], targets: [
    { ml: 300, amount: 120 }, { ml: 250, amount: 90 }, { ml: 200, amount: 120 },
  ] },
];

export function label(t: Target) {
  return t.ml + ' mL · ' + (t.amount / t.ml).toFixed(2) + ' M';
}

export function measure(pours: number[]) {
  return pours.reduce((sum, source) => sum + mmol[source], 0);
}

export function left(stock: number[], pours: number[]) {
  const remaining = [...stock];
  for (const source of pours) remaining[source]--;
  return remaining;
}

// Nondecreasing source indices enumerate each mixture once. Only accept a
// commitment if there is at least one way to finish all outstanding samples.
export function plan(stock: number[], targets: Target[]): number[][] | null {
  if (!targets.length) return [];
  const { ml, amount } = targets[0];
  function fill(pours: number[], start: number, remaining: number[], needed: number): number[][] | null {
    if (needed < 0) return null;
    if (pours.length * dose === ml) {
      if (needed !== 0) return null;
      const rest = plan(remaining, targets.slice(1));
      return rest && [pours, ...rest];
    }
    for (let i = start; i < remaining.length; i++) {
      if (!remaining[i]) continue;
      const result = fill([...pours, i], i, left(remaining, [i]), needed - mmol[i]);
      if (result) return result;
    }
    return null;
  }
  return fill([], 0, stock, amount);
}

type Phase = 'mix' | 'miss' | 'reserve' | 'sealed' | 'won' | 'out';
export type Run = {
  mission: Mission; stock: number[]; pours: number[]; sealed: number[][];
  phase: Phase; misses: number; checks: number; previous?: number[];
};
type Action = { type: 'pour'; source: number } | { type: 'undo' | 'clear' | 'test' | 'next' };

export function begin(mission: Mission): Run {
  return { mission, stock: [...mission.stock], pours: [], sealed: [], phase: 'mix', misses: 0, checks: 0 };
}

// A recipe is a multiset. Reordering the same portions is not a new attempt.
export function unchanged(run: Run) {
  const previous = run.previous;
  return !!previous &&
    left(run.stock, run.pours).every((count,i) => count === previous[i]);
}

export function reserveHint(run: Run) {
  if (run.phase !== 'reserve') return '';
  const alternative = plan(run.stock, run.mission.targets.slice(run.sealed.length));
  if (!alternative) return '';
  const remaining = left(run.stock, run.pours);
  const source = left(run.stock, alternative[0]).findIndex((count,i) => count > remaining[i]);
  return source < 0 ? '' : 'Try using less ' + (source === 0 ? 'water' : names[source] + ' stock') + ' in this sample.';
}

export function mix(run: Run, action: Action): Run {
  const { pours, phase, stock, mission, sealed } = run;
  if (action.type === 'next') {
    if (phase === 'sealed') return { ...run, pours: [], phase: 'mix', previous: undefined };
    if (phase === 'reserve' || phase === 'miss') return { ...run, phase: 'mix' };
    return run;
  }
  if (phase !== 'mix') return run;
  const target = mission.targets[sealed.length];
  const available = left(stock, pours);
  switch (action.type) {
    case 'pour':
      if (!Number.isInteger(action.source) || !available[action.source] || pours.length * dose >= target.ml) return run;
      return { ...run, pours: [...pours, action.source] };
    case 'clear': return { ...run, pours: [] };
    case 'undo': return { ...run, pours: pours.slice(0, -1) };
    case 'test': {
      if (pours.length * dose !== target.ml || unchanged(run)) return run;
      const checks = run.checks + 1;
      if (measure(pours) !== target.amount) {
        const misses = run.misses + 1;
        return { ...run, checks, previous: available, misses, phase: misses >= 2 ? 'out' : 'miss' };
      }
      const future = mission.targets.slice(sealed.length + 1);
      if (!plan(available, future)) return { ...run, checks, previous: available, phase: 'reserve' };
      return { ...run, checks, stock: available, sealed: [...sealed, pours], phase: future.length ? 'sealed' : 'won' };
    }
  }
}
