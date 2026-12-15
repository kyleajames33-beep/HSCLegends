// Self-contained practice. The numbered tickets have no database IDs and
// never enter the timed Match reward or attempt pipeline.
export const lines = [
  { name: 'Speed', unit: 'm/s', description: 'Motion, waves and unit conversions' },
  { name: 'Current', unit: 'A', description: 'Charge, power and circuits' },
  { name: 'Energy', unit: 'J', description: 'Work, kinetic and potential energy' },
  { name: 'Power express', unit: 'W', description: 'Multi-step electrical and mechanical power' },
] as const;

export const stops = ['A', 'B', 'C', 'D'];
type Ticket = { prompt: string; hint: string; working: string; value: number };
type Job = Ticket & { from: number; to: number };
type Receipt = { job: number; empty: number };
export type Run = {
  line: number; jobs: Job[]; options: number[]; path: number[];
  log: Receipt[]; misses: number[][]; hints: number[];
};

function mix<T>(items: T[], random: () => number) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Construct each stem backwards from its integer key. No rounded keys or
// equivalent answers, and each board uses the same unit throughout.
function ticket(line: number, kind: number, value: number, factor: number): Ticket {
  const v = value;
  const f = factor;
  const make = (prompt: string, hint: string, working: string) => ({
    prompt, hint, working: working + ' = ' + v + ' ' + lines[line].unit, value,
  });
  if (line === 0) {
    switch (kind) {
      case 0: return make(`A train covers ${v*f} m in ${f} s. Average speed?`,
        'Divide total distance by total time.', `${v*f} ÷ ${f}`);
      case 1: return make(`A trolley starts from rest and accelerates uniformly at ${v/2} m/s² for 2 s. Final speed?`,
        'Add acceleration × time to the initial velocity.', `0 + ${v/2} × 2`);
      case 2: return make(`A wave has a frequency of ${v/2} Hz and a wavelength of 2 m. Wave speed?`,
        'Multiply frequency by wavelength.', `${v/2} × 2`);
      case 3: return make(`A locomotive travels at ${v*36/10} km/h. Convert its speed to m/s.`,
        'There are 1,000 metres in a kilometre and 3,600 seconds in an hour.', `${v*36/10} ÷ 3.6`);
      default: return make(`A cart travels at ${v+2*f} m/s and slows uniformly at 2 m/s² for ${f} s. Final speed?`,
        'Subtract the speed lost over the braking time.', `${v+2*f} − 2 × ${f}`);
    }
  }
  if (line === 1) {
    switch (kind) {
      case 0: return make(`A charge of ${v*f} C passes a point in ${f} s. Average current?`,
        'Divide charge by elapsed time.', `${v*f} ÷ ${f}`);
      case 1: return make(`A ${f} Ω resistor has ${v*f} V across it. Current through it?`,
        'Use Ohm’s law. Divide voltage by resistance.', `${v*f} ÷ ${f}`);
      case 2: return make(`A DC motor draws ${v*12} W of electrical power at 12 V. Input current?`,
        'Electrical power equals voltage × current.', `${v*12} ÷ 12`);
      case 3: return make(`${v+f} A enters a junction with two outgoing branches. One carries ${f} A. Current in the other?`,
        'Total current in equals total current out.', `${v+f} − ${f}`);
      default: return make(`Resistors of 2 Ω and ${f} Ω are in series across ${v*(2+f)} V. Circuit current?`,
        'Add the series resistances before using Ohm’s law.', `${v*(2+f)} ÷ (2 + ${f})`);
    }
  }
  if (line === 3) {
    switch (kind) {
      case 0: return make(`Two ${v/2} Ω resistors are in parallel across ${v/2} V DC. Total power dissipated?`,
        'Two identical parallel resistors give half the resistance of one. Use P = V²/R.',
        `${v/2}² ÷ (${v/2} ÷ 2)`);
      case 1: return make(`A winch lifts ${v/5} kg vertically at constant speed through 2 m in 4 s. Take g = 10 m/s². Useful power?`,
        'Find the gain in gravitational potential energy and divide by time.',
        `(${v/5} × 10 × 2) ÷ 4`);
      case 2: return make(`A motor draws ${v/2} A at 4 V DC. It converts 50% of its input into motion. Mechanical output power?`,
        'Find the electrical input power, then apply the efficiency.',
        `4 × ${v/2} × 0.5`);
      case 3: return make(`A model train moves at 7.2 km/h. Its motor provides a forward force of ${v/2} N. Mechanical power at the wheels?`,
        'Convert the speed to m/s. Multiply it by the parallel force.',
        `(7.2 ÷ 3.6) × ${v/2}`);
      default: return make(`A 2 kg trolley starts at rest. A motor brings it to ${v} m/s in ${v} s without losses. Average motor power?`,
        'Divide the increase in kinetic energy by elapsed time.',
        `(½ × 2 × ${v}²) ÷ ${v}`);
    }
  }
  switch (kind) {
    case 0: return make(`A constant ${v/2} N force pushes a cart 2 m in the direction of the force. Work done?`,
      'Multiply force by displacement along the force.', `${v/2} × 2`);
    case 1: return make(`A ${v/2} kg parcel moves at 2 m/s. Kinetic energy?`,
      'Multiply half the mass by the square of the speed.', `½ × ${v/2} × 2²`);
    case 2: return make(`A 1 kg parcel rises ${v/10} m. Take g = 10 m/s². Gain in gravitational potential energy?`,
      'Multiply mass, gravitational field strength and vertical rise.', `1 × 10 × ${v/10}`);
    case 3: return make(`A ${v/2} W signal lamp runs for 2 s. Electrical energy used?`,
      'Multiply power by time.', `${v/2} × 2`);
    default: return make(`A motor takes in ${v*2} J at 50% efficiency. Useful output energy?`,
      'Useful output equals input energy × efficiency as a fraction.', `${v*2} × 0.5`);
  }
}

export function createRun(line: number, random = Math.random): Run {
  const [a,b,c,d] = mix([0,1,2,3], random);
  // A branch with a terminal spur. Taking the spur too soon costs an empty leg.
  const path = line === 3 ? [a,b,c,a,c,d] : [a,b,c,b,a,d];
  const loads = mix([0,1,2,3,4], random);
  const keys = mix([2,4,6,8,10,12,14,16,18,20,22,24], random).slice(0,7);
  const jobs = mix(loads.map((kind,i) => ({
    ...ticket(line, kind, keys[i], 2 + Math.floor(random()*5)),
    from: path[i], to: path[i+1],
  })), random);
  return { line, jobs, path, options: mix(keys, random), log: [], hints: [], misses: jobs.map(() => []) };
}

export function position(run: Run) {
  const last = run.log.at(-1);
  return last ? run.jobs[last.job].to : run.path[0];
}

export function totals(run: Run) {
  const empty = run.log.reduce((sum, r) => sum + r.empty, 0);
  const clean = run.log.filter(r => !run.misses[r.job].length && !run.hints.includes(r.job)).length;
  const done = run.log.length === run.jobs.length;
  return { empty, clean, done, stars: done ? 1 + Number(!empty) + Number(clean === run.jobs.length) : 0 };
}

export function dispatch(run: Run, index: number, value: number | 'hint'): Run {
  const job = run.jobs[index];
  if (!job || run.log.some(r => r.job === index)) return run;
  if (value === 'hint') {
    return run.hints.includes(index) ? run : { ...run, hints: [...run.hints, index] };
  }
  if (!run.options.includes(value) || run.misses[index].includes(value)) return run;
  if (value !== job.value) {
    const misses = run.misses.map((list,i) => i === index ? [...list,value] : list);
    return { ...run, misses };
  }
  const empty = Math.abs(position(run) - job.from);
  return {
    ...run, log: [...run.log, { job: index, empty }],
    options: run.options.filter(n => n !== value),
  };
}
