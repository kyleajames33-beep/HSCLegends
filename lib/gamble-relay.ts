import type { GambleResultRow } from './gamble';

export type Move = 'share' | 'steal';
export type Deal = {
  round: number; partner: string; mine: Move; theirs: Move; earned: number; other: number;
};

// Only revealed information from this player's pair is usable as a tell.
export function readDeal(row: GambleResultRow, room: string, round: number, player: string): Deal | null {
  if (row.room_id !== room || row.round !== round) return null;
  const a = row.player_a_id === player;
  if (!a && row.player_b_id !== player) return null;
  return {
    round, partner: a ? row.player_b_id : row.player_a_id,
    mine: a ? row.choice_a : row.choice_b, theirs: a ? row.choice_b : row.choice_a,
    earned: a ? row.points_a : row.points_b, other: a ? row.points_b : row.points_a,
  };
}

// The solo relay never writes to rooms, leaderboards or reward APIs.
export const rivals = [
  { name: 'Echo', tell: 'Opens with Share, then copies your last move.' },
  { name: 'Ember', tell: 'Shares unless you stole in either of the last two rounds.' },
  { name: 'Vesper', tell: 'Steals after two consecutive mutual shares. Otherwise shares.' },
];

export function intent(rival: number, log: Deal[]): Move {
  const last = log.slice(-2);
  if (rival === 0) return last.at(-1)?.mine ?? 'share';
  if (rival === 1) return last.some(d => d.mine === 'steal') ? 'steal' : 'share';
  return last.length === 2 && last.every(d => d.mine === 'share' && d.theirs === 'share') ? 'steal' : 'share';
}

export function signalDeck(random = Math.random) {
  const roll = (min: number, count: number) => min + Math.floor(random() * count);
  function card(topic: string, stem: string, answer: string, distractors: string[], why: string) {
    const options = [...distractors];
    const correct = roll(0, 4);
    options.splice(correct, 0, answer);
    return { topic, stem, options, correct, why };
  }
  const p = roll(6, 4);
  const a = roll(3, 4);
  const b = roll(6, 3);
  const n = roll(4, 4);
  const k = roll(2, 3);
  const m = roll(2, 3);
  const r = roll(3, 4);
  return [
    card('Complements', `A packet has a ${p}0% chance of arriving. What is the chance it is lost?`,
      `${10-p}0%`, [`${p}0%`, `${p}%`, `${10-p}%`],
      `Arrival and loss cover all outcomes. Subtract ${p}0% from 100% to get ${10-p}0%.`),
    card('Independent events', `Two independent links work with probabilities 0.${a} and 0.${b}. What is the chance both work?`,
      `${a*b}%`, [`${a+b}%`, `${a}0%`, `${100-a*b}%`],
      `Multiply the probabilities for independent events. 0.${a} × 0.${b} = ${a*b/100}, or ${a*b}%.`),
    card('Conditional probability', `Of 20 signals, ${n+2} are amber. Of those amber signals, ${n} are short. Given a random signal is amber, how likely is it to be short?`,
      `${n}/${n+2}`, [`${n}/20`, `2/${n+2}`, `${n+2}/20`],
      `Restrict the sample to the ${n+2} amber signals. Only ${n} of these are short, so use ${n}/${n+2}.`),
    card('Without replacement', `Draw two cells at random from 10 without replacement. If ${k} are charged, what is the probability both are charged?`,
      `${k*(k-1)}/90`, [`${k*k}/100`, `${k*k}/90`, `${k}/10`],
      `After drawing a charged cell there are ${k-1} charged cells among 9. Multiply ${k}/10 × ${k-1}/9 = ${k*(k-1)}/90.`),
    card('At least one', `Each of two independent beacons has a ${m}0% chance of failure. What is the probability at least one works?`,
      `${100-m*m}%`, [`${m*m}%`, `${10-m}0%`, `${(10-m)**2}%`],
      `The only way neither works is if both fail. Subtract 0.${m} × 0.${m} from 1 to get ${100-m*m}%.`),
    card('Expected value', `A rival shares with probability 0.${r}. With 120 points in the pot, what is your expected payout if you share? You get half if both share and zero otherwise.`,
      `${6*r} pts`, [`${12*r} pts`, "120 pts", `${10*r} pts`],
      `Weight each payout by its probability. 60 × 0.${r} + 0 × 0.${10-r} = ${6*r} points on average.`),
  ];
}

export type Run = ReturnType<typeof newRun>;
export function newRun(rival: number) {
  return { rival, deck: signalDeck(), log: [] as (Deal & { answer: number; saved: number })[] };
}

export function totals(run: Run) {
  const score = run.log.reduce((sum, d) => sum + d.earned + d.saved, 0);
  const correct = run.log.filter(d => run.deck[d.round].correct === d.answer).length;
  const splits = run.log.filter(d => d.mine === 'share' && d.theirs === 'share').length;
  const banks = 2 - run.log.filter(d => d.saved).length;
  return { score, correct, splits, banks, won: score >= 300 && splits >= 2 && correct >= 4 };
}

export function stake(run: Run, answer: number, bank: boolean) {
  const right = answer === run.deck[run.log.length].correct;
  const saved = right && bank && totals(run).banks > 0 ? 30 : 0;
  return { saved, pot: (right ? 100 : 60) - saved };
}

export function settle(run: Run, round: number, answer: number, bank: boolean, mine: Move): Run {
  if (round !== run.log.length || !run.deck[round]?.options[answer]) return run;
  const theirs = intent(run.rival, run.log);
  const { pot, saved } = stake(run, answer, bank);
  const earned = theirs === 'steal' ? 0 : mine === 'share' ? pot / 2 : pot;
  const other = mine === 'steal' ? 0 : theirs === 'share' ? pot / 2 : pot;
  const deal = { round, partner: rivals[run.rival].name, mine, theirs, answer, saved, earned, other };
  return { ...run, log: [...run.log, deal] };
}
