// A local flight has no link to the team vault or account rewards.
export type District = 'harbour' | 'summit';
export type Lane = 0 | 1;
export type Stop = number | 'dock' | 'charge';
export type Flight = { leg: number; cells: number; bag: number; bank: number; correct: number };
export const launch: Flight = { leg: 0, cells: 2, bag: 0, bank: 0, correct: 0 };

export const districts = {
  harbour: {
    name: 'Harbour', topic: 'Wind & velocity', target: 13,
    stops: [[1,3], ['charge',4], ['dock',2], [2,4], ['charge','dock'], ['dock',3], [1,5]],
  },
  summit: {
    name: 'Summit', topic: 'Acceleration', target: 15,
    stops: [['charge',4], [2,'dock'], ['dock',5], ['charge',3], [1,4], ['dock',2], [2,5]],
  },
} as const;

export function stopLabel(stop: Stop, remaining = 0) {
  if (stop === 'dock') return 'Bank cargo';
  if (stop === 'charge') return remaining >= 3 ? 'Full' : remaining === 2 ? '+1 cell' : '+2 cells';
  return '+' + stop + ' gold';
}

export function land(district: District, flight: Flight, lane: Lane, shield: boolean, correct: boolean): Flight {
  const stops = districts[district].stops;
  const cost = lane + Number(shield);
  if (flight.leg >= stops.length || flight.cells < cost) return flight;
  const stop = stops[flight.leg][lane];
  let { bag, bank } = flight;
  let cells = flight.cells - cost;
  if (!correct && !shield) bag = 0;
  if (correct && typeof stop === 'number') bag += stop;
  if (correct && stop === 'charge') cells = Math.min(3, cells + 2);
  if ((correct && stop === 'dock') || flight.leg === stops.length - 1) {
    bank += bag;
    bag = 0;
  }
  return { leg: flight.leg + 1, cells, bank, bag, correct: flight.correct + Number(correct) };
}

// All calculations are horizontal. Elevation changes are outside the measured interval.
export function flightProblem(district: District, leg: number, lane: Lane, variant: number) {
  const key = leg + 7 * lane + 17 * variant;
  const time = 2 + (key * 3 % 5);
  const speed = 8 + (key * 5 % 9);
  const wind = 2 + (key % 4);
  const tail = (leg + lane + variant) % 2 === 0;
  const ground = speed + (tail ? wind : -wind);
  const acceleration = 2 + (key % 3) * 2;
  const end = speed + acceleration * time;
  const inverse = leg % 3 === 2;
  let stem: string, why: string, unit: string, answer: number, choices: number[];
  if (district === 'harbour') {
    const direction = tail ? 'tailwind' : 'headwind';
    const distance = ground * time;
    if (inverse) {
      stem = `Fly ${distance} m in ${time} s with a ${wind} m/s ${direction}. What constant airspeed do you need?`;
      answer = speed;
      unit = 'm/s';
      choices = [ground, ground + (tail ? wind : -wind), speed + time, distance];
      why = `Ground speed = ${distance} ÷ ${time} = ${ground} m/s. ${tail ? 'Subtract the tailwind' : 'Add the headwind'} to get ${speed} m/s airspeed.`;
    } else {
      stem = `Airspeed is ${speed} m/s with a steady ${wind} m/s ${direction}. How far over the ground in ${time} s?`;
      answer = distance;
      unit = 'm';
      choices = [speed * time, (speed + (tail ? -wind : wind)) * time, ground, distance + wind];
      why = `Ground speed = ${speed} ${tail ? '+' : '−'} ${wind} = ${ground} m/s. Distance = ${ground} × ${time} = ${distance} m.`;
    }
  } else {
    const distance = (speed + end) * time / 2;
    const displacement = leg % 3 === 1;
    stem = inverse
      ? `Speed rises uniformly from ${speed} to ${end} m/s in ${time} s on a straight path. Find the acceleration.`
      : `Start at ${speed} m/s and accelerate forward at ${acceleration} m/s² for ${time} s. Find the ${displacement ? 'distance travelled' : 'final speed'}.`;
    answer = inverse ? acceleration : displacement ? distance : end;
    unit = inverse ? 'm/s²' : displacement ? 'm' : 'm/s';
    choices = inverse ? [end - speed, acceleration / 2, acceleration + (key % 2 ? -1 : 1), acceleration + time]
      : displacement ? [speed * time, end * time, distance - speed * time, end]
      : [acceleration * time, speed + acceleration, speed * time, end + speed];
    why = inverse ? `Acceleration = change in velocity ÷ time = (${end} − ${speed}) ÷ ${time} = ${acceleration} m/s².`
      : `Final speed = ${speed} + ${acceleration} × ${time} = ${end} m/s.` +
        (displacement ? ` Average speed × time = (${speed} + ${end}) ÷ 2 × ${time} = ${distance} m.` : '');
  }
  const options = [...new Set([...choices, answer + 1, answer + 2, answer + 3])]
    .filter(n => n > 0 && n !== answer).slice(0, 3);
  // Shuffle once per flight seed. Switching lanes and back must not move the key.
  options.push(answer);
  let seed = key + (district === 'summit' ? 3000 : 1);
  seed = Math.imul(seed ^ (seed >>> 8), 0x9e3779b1) >>> 0;
  for (let i = 3; i > 0; i--) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const j = Math.floor((seed / 2 ** 32) * (i+1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  const index = options.indexOf(answer);
  return { stem, why, index, options: options.map(n => n + ' ' + unit) };
}
