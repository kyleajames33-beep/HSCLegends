// Guest practice only. No account, league score or ranked question data.
export const rivals = [
  { name: 'Breeze', pace: [2, 1, 2, 2, 1] },
  { name: 'Sirocco', pace: [1, 3, 2, 2, 3] },
  { name: 'Tempest', pace: [3, 2, 4, 1, 3] },
];

export type Trim = 'cruise' | 'reef' | 'fly';
type Question = { topic: string; stem: string; options: string[]; key: number; why: string };
type Leg = Question & { wind: number; rival: number };
type Log = { trim: Trim; choice: number; gain: number };
export type Race = {
  rival: typeof rivals[number]; course: Leg[]; log: Log[];
  trim: Trim; sails: number; phase: 'question' | 'feedback' | 'result';
};

export function total(values: number[]) {
  return values.reduce((a,b) => a+b, 0);
}

function shuffle<T>(values: T[], random: () => number) {
  const out = [...values];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i+1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function questions(random: () => number) {
  const pick = (values: number[]) => values[Math.floor(random()*values.length)];
  function make(topic: string, stem: string, answers: number[], why: string, unit = '', digits = 0): Question {
    const format = (n: number) => unit === '$' ? '$' + n.toFixed(digits) : n.toFixed(digits) + unit;
    const options = shuffle(answers.map(format), random);
    return { topic, stem, options, key: options.indexOf(format(answers[0])), why };
  }

  const speed = pick([12, 16, 20, 24]);
  const minutes = pick([15, 30, 45]);
  const distance = speed * minutes / 60;
  const base = pick([30, 40, 50, 60]);
  const rate = pick([8, 12, 14, 16]);
  const hours = pick([3, 4, 5]);
  const height = pick([6, 8, 10, 12]);
  const angle = pick([25, 32, 38, 49, 55]);
  const rad = angle * Math.PI / 180;
  const principal = pick([2000, 3000, 4000, 5000]);
  const percent = pick([4, 5, 6, 8]);
  const factor = 1 + percent / 100;
  const red = pick([3, 4, 5, 6]);
  const count = red + pick([2, 4, 5]);
  const scale = pick([20, 25, 40, 50]);
  const cm = pick([4, 6, 8, 10]);
  const km = cm * scale / 100;
  const price = pick([120, 160, 200, 240]);
  const discount = pick([10, 15, 20, 25]);
  const sale = price * (100 - discount) / 100;

  return [
    make('Rates', `A ferry covers ${distance} km in ${minutes} minutes. What is its average speed in km/h?`,
      [speed, distance, speed * 2, speed * 3],
      `Convert time to hours first. Speed = ${distance} ÷ (${minutes} ÷ 60) = ${speed} km/h.`),
    make('Linear models', `Boat hire costs $${base} plus $${rate} per hour. A bill is $${base+rate*hours}. How many hours were charged?`,
      [hours, hours+1, hours-1, hours+2],
      `Subtract the fixed fee first. ($${base+rate*hours} − $${base}) ÷ $${rate} per hour = ${hours} hours.`),
    make('Trigonometry', `A vertical mast rises ${height} m above a level deck. From the deck, its top has an elevation angle of ${angle}°. How far away is the base, to 0.1 m?`,
      [height / Math.tan(rad), height * Math.tan(rad), height / Math.sin(rad), height * Math.sin(rad)],
      `The mast is opposite the angle. tan(${angle}°) = ${height} ÷ distance, so divide ${height} by tan(${angle}°) in degree mode.`, ' m', 1),
    make('Compound interest', `A club invests $${principal} at ${percent}% p.a. compounded annually. What is the balance after two years with no other transactions?`,
      [principal*factor**2, principal*(1+2*percent/100), principal*factor, principal*(factor**2-1)],
      `Multiply by ${factor.toFixed(2)} twice. The second year earns interest on the first year’s interest too. Balance = $${principal} × ${factor.toFixed(2)}².`, '$', 2),
    make('Probability', `A bag holds ${red} red and ${count-red} blue flags. Two are drawn randomly without replacement. Probability both are red, to 2 decimal places?`,
      [red/count*(red-1)/(count-1), (red/count)**2, red/count, (red-1)/(count-1)],
      `After one red flag is drawn, both counts fall by one. Multiply ${red}/${count} by ${red-1}/${count-1}.`, '', 2),
    make('Scale', `On a 1 : ${scale} 000 chart, two buoys are ${cm} cm apart. What is the real distance in kilometres?`,
      [km, km*10, km*100, km/10],
      `Multiply ${cm} by ${scale} 000 to get centimetres, then divide by 100 000 to convert to kilometres.`, ' km', 2),
    make('Percentages', `After a ${discount}% discount a life jacket costs $${sale}. What was its original price?`,
      [price, sale*(1+discount/100), sale*(1-discount/100), price-sale],
      `The sale price represents ${100-discount}% of the original. Divide $${sale} by ${(1-discount/100).toFixed(2)} to undo the discount.`, '$', 2),
  ];
}

export function startRace(rival: Race['rival'], random = Math.random): Race {
  const winds = shuffle([1,2,3,1,3], random);
  const course = shuffle(questions(random), random).slice(0,5).map((q,i) =>
    ({ ...q, wind: winds[i], rival: rival.pace[i] }));
  return { rival, course, sails: 1, phase: 'question', trim: 'cruise', log: [] };
}

export function gain(trim: Trim, wind: number) {
  return trim === 'reef' ? 1 : trim === 'fly' ? 2 + wind : 2;
}

type Move = {type:'trim'; trim:Trim} | {type:'answer'; choice:number} | {type:'next'};
export function sail(s: Race, move: Move): Race {
  if (move.type === 'next') {
    if (s.phase !== 'feedback') return s;
    return { ...s, phase: s.log.length === s.course.length ? 'result' : 'question', trim: 'cruise' };
  }
  if (s.phase !== 'question') return s;
  if (move.type === 'trim') {
    if ((move.trim === 'fly' && !s.sails) || (move.trim === 'reef' && s.sails >= 2)) return s;
    return { ...s, trim: move.trim };
  }
  const q = s.course[s.log.length];
  if (!Number.isInteger(move.choice) || !q.options[move.choice]) return s;
  const correct = move.choice === q.key;
  const entry = { trim: s.trim, choice: move.choice, gain: correct ? gain(s.trim, q.wind) : 0 };
  const sails = s.sails + (s.trim === 'fly' ? -1 : s.trim === 'reef' && correct ? 1 : 0);
  return { ...s, log: [...s.log, entry], sails, phase: 'feedback' };
}
