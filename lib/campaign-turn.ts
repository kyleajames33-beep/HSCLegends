import type { Circuit } from './campaign-relay';
import { technique, type GearState } from './campaign-gear';
import { specialMove, strikeDamage, type BattleQuestion } from './campaign-practice';
import type { Subject } from './questions';

export type ModuleRow = BattleQuestion & {
  id: string;
  year: number;
  difficulty: number;
  lesson_id: string | null;
};

// The module RPC samples rows at random. Restore lesson order (2 before 10),
// then group micro-topics and work from recall to application within each.
export function orderedDeck(rows: ModuleRow[], year: number | null) {
  const seen = new Set<string>();
  const order = new Intl.Collator('en', { numeric: true });
  return rows.filter(q => {
    if ((year && q.year !== year) || !q.id || !q.stem?.trim() ||
        !Array.isArray(q.options) || q.options.length < 2 ||
        q.options.some(o=>typeof o!=='string'||!o.trim()) || !Number.isInteger(q.correct_index) || !q.options[q.correct_index] ||
        seen.has(q.id)) return false;
    seen.add(q.id);
    return true;
  }).sort((a, b) => order.compare(a.lesson_id || a.topic || '', b.lesson_id || b.topic || '') ||
    order.compare(a.topic || '', b.topic || '') || a.difficulty - b.difficulty);
}

export const stories: Record<Subject, [string, string, string, string]> = {
  biology: ['The last seed vault', 'The Monarch has sealed the glasshouse. Inside, the last living seed bank is running out of air.',
    'Roots split the glass. Light spills through the cracks, but the Monarch draws power from the exposed roots.',
    'The vault opens. The vents draw in fresh air and the first green shoot uncurls.'],
  chemistry: ['The furnace district', 'The Catalyst has jammed the pressure valves. Break its hold before the last cooling tower buckles.',
    'Steam hides the pipes. The Catalyst rips the safety locks off the furnace.',
    'The valves open in sequence. The city can breathe again.'],
  physics: ['The bent horizon', 'A gravity well is pulling the observatory out of orbit. Sever the tether to the Singularity.',
    'The outer ring shears away. The last tether is holding the entire station.',
    'The station steadies. Stars stop sliding across the windows.'],
  'maths-standard': ['The silent crossing', 'The Voidwalker has cut power to the bridge. A rescue train is stranded above the gorge.',
    'A cable snaps. You can see the passengers through the smoke.',
    'The bridge lights return. The train rolls into the station.'],
  'maths-advanced': ['The frozen tide', 'The Differentiator has stopped the tide mid-wave. Free the harbour before the sea wall breaks.',
    'The wave begins to curl. The harbour bells ring a final warning.',
    'The wave falls away from the town. Boats lift gently off the sand.'],
  'maths-ext1': ['The endless stair', 'The Inductor has trapped the expedition on a staircase that keeps folding back on itself.',
    'A landing appears above you. The steps are vanishing behind you.',
    'The stair locks into place. Your crew steps out into daylight.'],
};

export const skills = {
  slash: { name: 'Dash slash', cost: 1 },
  volley: { name: 'Arc volley', cost: 2 },
  nova: { name: 'Supernova', cost: 3 },
  guard: { name: 'Brace', cost: 0 },
};
export type Skill = keyof typeof skills;
export type Target = 'core' | 'arm';
export type Bonus = 'pierce' | 'ward';
export type Tactic = 'breach' | 'drain';
export type Talent = 'flare' | 'tide' | 'eclipse';
export type Stats = {
  chapter?:number; circuit?:Circuit; prism?:boolean;
  rival?:Tactic; twin?:boolean; talent?:Talent;
  hp: number; enemy: number; energy: number; streak: number; round: number;
  subject?:Subject; tactic?:Tactic; bonus?:Bonus; gear?:GearState;
};

// The telegraph and the lane layout always come from the same attack.
function wave(name:string, damage:number, armour:number, lanes:string[], charge=false) {
  return {name,damage,armour,lanes,charge};
}
const attacks: Record<Subject, ReturnType<typeof wave>[]> = {
  biology:[
    wave('Claw',16,0,['#.#.#','.#.##']),
    wave('Iron shell',12,12,['#..##','#.###','.#.##']),
    wave('Overload',34,0,['#.#.#','##.##','#.###','.####'],true),
  ],
  chemistry:[
    wave('Vent',18,0,['##..#','###.#','####.']),
    wave('Flash fire',32,0,['#.#.#','##.##','###.#'],true),
    wave('Slag',12,16,['##..#','#.###']),
  ],
  physics:[
    wave('Gravity well',12,10,['#.#.#','##.##','##.##']),
    wave('Orbit',19,0,['#..##','.####','#.###']),
    wave('Starfall',36,0,['##..#','###.#','##.##','#.###'],true),
  ],
  'maths-standard':[
    wave('Cable snap',20,0,['#.#.#','.###.']),
    wave('Crosswind',15,0,['##..#','#.###','.####']),
    wave('Blackout',30,6,['#.#.#','##.##','##..#','####.'],true),
  ],
  'maths-advanced':[
    wave('Ice shelf',10,14,['##.##','#.#.#','###.#']),
    wave('Riptide',35,0,['#..##','#.###','##.##','###.#'],true),
    wave('Breaker',15,4,['#.#.#','####.','###.#']),
  ],
  'maths-ext1':[
    wave('Fold',21,0,['#.#.#','##.##','###.#','##.##']),
    wave('Paradox',13,15,['##..#','##.##','#.###']),
    wave('Collapse',38,0,['#..##','.####','#.###','##.##'],true),
  ],
};

// Heredity retains the starter encounter. Later chapters change the best
// point to bank energy, pierce armour or cancel a charged attack.
const monarch:Record<number,ReturnType<typeof wave>[]>={
  1:[
    wave('Bubble jet',12,0,['##..#','##.##']),
    wave('Undercurrent',24,0,['#..##','#.###','.####'],true),
    wave('Reef shell',10,8,['#.#.#','##.##']),
  ],
  2:[
    wave('Pipe shield',10,10,['##..#','###.#']),
    wave('Backflow',16,0,['#.#.#','#.###','##.##']),
    wave('Water hammer',30,0,['##.##','###.#','####.'],true),
  ],
  3:[
    wave('Rockfall',20,0,['#.#.#','###.#','####.']),
    wave('Briar cage',12,14,['##.##','#.###','.####']),
    wave('Stampede',31,0,['##..#','##.##','#.###','##.##'],true),
  ],
  4:[
    wave('Ash cloud',17,4,['#..##','##.##','###.#']),
    wave('Eruption',33,0,['#.#.#','.###.','#.###','##.##'],true),
    wave('Basalt',13,16,['###.#','##.##','#.###']),
  ],
  5:attacks.biology,
  6:[
    wave('Silver bark',14,14,['#.#.#','##.##','###.#']),
    wave('Page storm',32,0,['##..#','###.#','##.##','#.###'],true),
    wave('Root hook',19,0,['#..##','.####','#.###']),
  ],
  7:[
    wave('High tide',31,0,['#..##','##.##','###.#','####.'],true),
    wave('Anchor drag',21,0,['###.#','##.##','#.###','.####']),
    wave('Steel hull',14,15,['#.#.#','##.##','##..#']),
  ],
  8:[
    wave('Brownout',18,12,['#.#.#','#.###','##.##','###.#']),
    wave('Grid surge',30,0,['##..#','####.','###.#','##.##'],true),
    wave('Last light',26,6,['##.##','#.#.#','##.##','#.###'],true),
  ],
};

function pattern(round:number,subject:Subject,chapter?:number) {
  const moves=subject==='biology'&&chapter?monarch[chapter]??attacks.biology:attacks[subject];
  return moves[(round-1)%moves.length];
}

export function intent(state:Stats,max:number) {
  const {name,damage,armour,charge}=pattern(state.round,state.subject??'biology',state.chapter);
  if(state.enemy>max/2)return {name,damage,armour,charge};
  // The choice is locked when the next turn begins, never on replay.
  if(state.tactic==='drain')return {name,damage,armour:Math.max(10,armour),charge};
  return {name,damage:damage+6,armour:state.tactic==='breach'?0:armour,charge};
}

// A returning boss alternates its learned counter with a recovery turn.
export function counterForm(state:Stats){
  if(!state.rival)return;
  if(state.round%2===0){
    if(!state.twin)return;
    return state.rival==='breach'?'mirror':'thorns';
  }
  return state.rival==='breach'?'thorns':'mirror';
}

export function resolveTurn(before: Stats, max: number, skill: Skill, target: Target, precision = false) {
  const cost = skills[skill].cost;
  if (before.energy < cost || before.hp <= 0 || before.enemy <= 0) return null;
  const attack = intent(before, max);
  const combo=before.gear?technique(before.gear,skill,target):null;
  const nova = specialMove(attack.charge, before.streak);
  const interrupt = skill === 'nova' && nova.interrupt;
  const power = { slash: strikeDamage(before.streak), volley: 33, nova: nova.damage, guard: 0 }[skill];
  const aimed = skill !== 'guard' && target === 'arm';
  // Server stages add 100 HP indefinitely. Scale damage with stage, keeping
  // later fights longer without demanding hundreds of questions per battle.
  const scale = Math.max(1, max / (100 + Math.min(60, Math.floor(max / 100 - 1) * 10)));
  const pierce = before.bonus==='pierce' && skill!=='guard';
  const core=skill!=='guard'&&!aimed;
  const sun=core&&(before.circuit==='sun'||before.prism);
  const moon=aimed&&(before.circuit==='moon'||before.prism);
  const adaptation=core?counterForm(before):undefined;
  const talent=before.talent;
  const surge=(skill==='guard'?0:talent==='flare'?10:talent==='eclipse'?8:0)+(sun?9:moon?6:0);
  const shield=talent==='tide'?16:talent==='eclipse'?10:0;
  const armour = talent==='flare' || skill === 'volley' || aimed || pierce || combo?.triggered ? 0 : attack.armour;
  const critical = precision && skill !== 'guard';
  const dealt = Math.min(before.enemy, Math.round(Math.max(0, power * (aimed ? .6 : 1) + surge - armour - (adaptation==='mirror'?12:0) + (pierce?6:0) + (combo?.power??0)) * scale * (critical ? 1.25 : 1)));
  const enemy = before.enemy - dealt;
  const counter = !enemy || interrupt ? 0 : skill === 'guard' ? Math.max(0, attack.damage - 14)
    : aimed ? Math.ceil(attack.damage / 4) : attack.damage;
  const received=!enemy||interrupt?0:Math.max(0,counter+(sun?5:moon?-4:0)+(adaptation==='thorns'?12:0)-shield+(combo?.exposure??0)-(before.bonus==='ward'?8:0));
  const after: Stats = {
    chapter:before.chapter,circuit:before.circuit,prism:before.prism,
    subject:before.subject,tactic:before.tactic,rival:before.rival,twin:before.twin,gear:combo?.next,
    hp: Math.max(0, before.hp - received), enemy, energy: before.energy - cost,
    streak: before.streak, round: before.round + 1,
  };
  return { before, after, skill, target, critical, dealt, received, interrupt, attack, combo, perfect:false };
}

export type Exchange = NonNullable<ReturnType<typeof resolveTurn>>;

// Each beat has a safe route from the starting tile, but following the first
// opening blindly can strand you. Reveal the next pattern before committing.
export function barrage(turn:number,subject:Subject,tactic?:Tactic,chapter?:number) {
  const rows=pattern(turn,subject,chapter).lanes;
  const mirror=Boolean(Math.floor((turn-1)/3)%2)!==(tactic==='breach');
  const patternRows=rows.map(row=>mirror?row.split('').reverse().join(''):row);
  if(tactic==='breach')return patternRows.slice(0,2);
  if(tactic==='drain'){
    // Force a sidestep from any final safe square without creating a dead end.
    const last=patternRows.at(-1)!;
    const echo=Array.from(last,(cell,i)=>cell==='#'&&(last[i-1]==='.'||last[i+1]==='.')?'.':'#').join('');
    patternRows.push(echo);
  }
  return patternRows;
}

export function evade(exchange:Exchange,subject:Subject,steps:number[]) {
  const waves=barrage(exchange.before.round,subject,exchange.before.tactic,exchange.before.chapter);
  let previous=2,clear=0;
  for (let i=0;i<steps.length;i++) {
    const tile=steps[i];
    if (!Number.isInteger(tile)||tile<0||tile>4||Math.abs(tile-previous)>1||i>=waves.length) return null;
    if (waves[i][tile]==='.') clear++;
    previous=tile;
  }
  // Never grant question energy, hit the enemy or alter the combo here.
  const saved=Math.floor(exchange.received*.75*clear/waves.length);
  const received=exchange.received-saved;
  const perfect=exchange.skill!=='guard'&&exchange.received>0&&clear===waves.length&&exchange.before.hp>received;
  return {...exchange,perfect,received,after:{...exchange.after,hp:Math.max(0,exchange.before.hp-received)}};
}
