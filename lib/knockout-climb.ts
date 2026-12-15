// Solo practice has no account identity, network effects or league rewards.
export type Route = 'ridge' | 'summit';
type Question = { stem: string; options: string[]; answer: number; why: string };
type Stage = { topic: string } & Record<Route, Question>;

export const stages: Stage[] = [
  {
    topic: 'Moles',
    ridge: {
      stem: 'How many moles are in 9.0 g of water? Use 18 g/mol for water.',
      options: ['0.50 mol', '2.0 mol', '9.0 mol', '162 mol'], answer: 0,
      why: 'Divide the mass by the molar mass. 9.0 ÷ 18 = 0.50 mol.',
    },
    summit: {
      stem: 'How many moles of oxygen atoms are in 11 g of CO₂? Use 44 g/mol for CO₂.',
      options: ['0.125 mol', '0.25 mol', '0.50 mol', '1.0 mol'], answer: 2,
      why: '11 ÷ 44 gives 0.25 mol of CO₂. Each molecule has two oxygen atoms, so multiply by two.',
    },
  },
  {
    topic: 'Solutions',
    ridge: {
      stem: 'A 2.0 L solution contains 0.40 mol of glucose. What is its concentration?',
      options: ['0.80 mol/L', '5.0 mol/L', '0.40 mol/L', '0.20 mol/L'], answer: 3,
      why: 'Concentration is amount divided by volume in litres. 0.40 ÷ 2.0 = 0.20 mol/L.',
    },
    summit: {
      stem: 'A 25.0 mL sample of 0.80 mol/L NaCl is diluted to 200 mL. What is the new concentration?',
      options: ['0.10 mol/L', '0.20 mol/L', '0.025 mol/L', '6.4 mol/L'], answer: 0,
      why: 'The amount of NaCl stays constant. The volume increases eightfold, so 0.80 ÷ 8 = 0.10 mol/L.',
    },
  },
  {
    topic: 'Energy',
    ridge: {
      stem: 'At constant pressure, what is the sign of ΔH for an exothermic reaction?',
      options: ['Positive', 'Negative', 'Zero', 'Depends on the rate'], answer: 1,
      why: 'Heat passes from the system to its surroundings. The products have lower enthalpy than the reactants.',
    },
    summit: {
      stem: 'A reaction has ΔH = −40 kJ/mol and a forward activation energy of 65 kJ/mol. What is the reverse activation energy?',
      options: ['25 kJ/mol', '40 kJ/mol', '65 kJ/mol', '105 kJ/mol'], answer: 3,
      why: 'The products start 40 kJ/mol below the reactants. The climb to the same transition state is 65 + 40 = 105 kJ/mol.',
    },
  },
  {
    topic: 'Equilibrium',
    ridge: {
      stem: 'What must be equal at dynamic chemical equilibrium?',
      options: ['Reactant and product masses', 'Reactant and product concentrations', 'Forward and reverse rates', 'Forward and reverse rate constants'], answer: 2,
      why: 'Both reactions continue at equal rates. Concentrations stay constant but can differ from each other.',
    },
    summit: {
      stem: 'For N₂(g) + 3H₂(g) ⇌ 2NH₃(g), the volume is halved at constant temperature. Immediately after compression, before the system shifts, what is Q if it started at equilibrium?',
      options: ['4K', 'K/4', 'K/2', 'K'], answer: 1,
      why: 'Each concentration doubles. The numerator scales by 2² and the denominator by 2⁴, giving Q = K/4.',
    },
  },
  {
    topic: 'Acids and bases',
    ridge: {
      stem: 'What is the pH of a solution with [H₃O⁺] = 1.0 × 10⁻³ mol/L?',
      options: ['−3', '11', '0.001', '3'], answer: 3,
      why: 'pH = −log₁₀[H₃O⁺]. The negative of the exponent is 3.',
    },
    summit: {
      stem: 'Mix 30 mL of 0.10 mol/L HCl with 20 mL of 0.10 mol/L NaOH. Assuming additive volumes and complete reaction, what is the final [H₃O⁺]?',
      options: ['0.010 mol/L', '0.050 mol/L', '0.020 mol/L', '0.10 mol/L'], answer: 2,
      why: '3.0 mmol of acid reacts with 2.0 mmol of base. The remaining 1.0 mmol in 50 mL gives 0.020 mol/L.',
    },
  },
  {
    topic: 'Organic chemistry',
    ridge: {
      stem: 'Which functional group distinguishes an alkanol from an alkane?',
      options: ['Hydroxyl', 'Carboxyl', 'Amino', 'Ester'], answer: 0,
      why: 'Alkanols have a hydroxyl group (–OH) bonded to a saturated carbon atom.',
    },
    summit: {
      stem: 'Which reactants form propyl ethanoate by esterification?',
      options: ['Ethanol and propanoic acid', 'Propan-1-ol and ethanoic acid', 'Propan-2-ol and ethanoic acid', 'Methanol and butanoic acid'], answer: 1,
      why: 'The straight-chain propyl group comes from propan-1-ol. Ethanoic acid supplies the ethanoate part.',
    },
  },
];

export const routes = {
  ridge: { label: 'Ridge', points: 100, seconds: 25 },
  summit: { label: 'Summit', points: 175, seconds: 35 },
};

export type Attempt = { route: Route; choice: number | null; saved: boolean; points: number };
type Climb = {
  timed: boolean;
  phase: 'plan' | 'question' | 'feedback' | 'result';
  shield: 'ready' | 'armed' | 'spent';
  route: Route;
  deadline: number | null;
  history: Attempt[];
};

type Action =
  | { type: 'start'; route: Route; now: number }
  | { type: 'answer'; choice: number; now: number }
  | { type: 'expire'; now: number }
  | { type: 'shield'; now: number }
  | { type: 'mode' | 'next' | 'restart' };

export function newClimb(timed = false): Climb {
  return { timed, phase: 'plan', shield: 'ready', route: 'ridge', deadline: null, history: [] };
}

export function climb(state: Climb, event: Action): Climb {
  const step = state.history.length;
  switch (event.type) {
    case 'restart': return newClimb(state.timed);
    case 'mode':
      return !step && state.phase === 'plan' ? newClimb(!state.timed) : state;
    case 'start':
      if (state.phase !== 'plan') return state;
      return { ...state, route: event.route, phase: 'question',
        deadline: state.timed ? event.now + routes[event.route].seconds * 1000 : null };
    case 'shield':
      if (state.deadline !== null && event.now >= state.deadline) return climb(state, { type: 'expire', now: event.now });
      if (state.phase !== 'question' || state.shield === 'spent') return state;
      return { ...state, shield: state.shield === 'ready' ? 'armed' : 'ready' };
    case 'expire':
    case 'answer': {
      if (state.phase !== 'question') return state;
      const expired = state.deadline !== null && event.now >= state.deadline;
      if (event.type === 'expire' && !expired) return state;
      const q = stages[step][state.route];
      const choice = event.type === 'answer' && !expired ? event.choice : null;
      if (choice !== null && (!Number.isInteger(choice) || !q.options[choice])) return state;
      const correct = choice === q.answer;
      const attempt = {
        route: state.route, choice, saved: !correct && state.shield === 'armed',
        points: correct ? routes[state.route].points : 0,
      };
      return { ...state, phase: 'feedback', deadline: null, history: [...state.history, attempt],
        shield: state.shield === 'armed' ? 'spent' : state.shield };
    }
    case 'next': {
      if (state.phase !== 'feedback') return state;
      const last = state.history[step - 1];
      const out = !last.points && !last.saved;
      return { ...state, phase: out || step === stages.length ? 'result' : 'plan' };
    }
  }
}
