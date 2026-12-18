// Disposable proof for a direct chapter-one battle. There is no public endpoint.
// The server must own the original attempt, ordered deck, answer keys and immutable
// move log. Replaying a transcript assembled by a client would allow unlimited
// guesses. Only accept an actor from verified auth, never from the submitted moves.
import { loadSourceModule } from '../support/source-harness.mjs';

const gear = loadSourceModule('lib/campaign-gear.ts');
const { resolveTurn, skills, stories } = loadSourceModule('lib/campaign-turn.ts', {
  './campaign-gear': gear,
  './campaign-practice': loadSourceModule('lib/campaign-practice.ts'),
});
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
const validIndex = (n, length) => Number.isInteger(n) && n >= 0 && n < length;
function exactKeys(value, keys) {
  return value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
}

function replay(attempt, actorId, moves) {
  const { attempt_id, user_id, subject, expected_stage, deck } = attempt;
  if (typeof actorId !== 'string' || !uuid.test(actorId) || actorId !== user_id ||
      typeof attempt_id !== 'string' || !uuid.test(attempt_id) ||
      typeof subject !== 'string' || !Object.hasOwn(stories, subject) ||
      !Number.isInteger(expected_stage) || expected_stage < 1 || expected_stage > 21474835) {
    throw new Error('Invalid attempt');
  }
  if (!Array.isArray(deck) || deck.length < 2 || deck.length > 48) throw new Error('Invalid deck');
  const seen = new Set();
  for (const card of deck) {
    if (typeof card?.id !== 'string' || !card.id.trim() || seen.has(card.id) ||
        !Array.isArray(card.options) || card.options.length < 2 ||
        !card.options.every(option => typeof option === 'string' && option.trim()) ||
        !validIndex(card.correct_index, card.options.length)) throw new Error('Invalid deck');
    seen.add(card.id);
  }
  if (!Array.isArray(moves) || moves.length > 64) throw new Error('Invalid move log');
  const max = expected_stage * 100;
  let state = { subject, chapter: 1, hp: 100, enemy: max, energy: 2, streak: 0, round: 1,
    gear: { ...gear.standard, primed: false, landed: false } };
  let cursor = 0;
  for (const move of moves) {
    if (!state.enemy || !state.hp) throw new Error('Move after battle ended');
    if (!exactKeys(move, ['skill', 'target', 'answers']) ||
        typeof move.skill !== 'string' || !Object.hasOwn(skills, move.skill) ||
        !['arm', 'core'].includes(move.target) || !Array.isArray(move.answers) ||
        move.answers.length > 2) throw new Error('Invalid move');
    for (const answer of move.answers) {
      const card = deck[cursor++];
      if (!card || state.energy >= 5 || !exactKeys(answer, ['id', 'choice']) ||
          answer.id !== card.id || !validIndex(answer.choice, card.options.length)) {
        throw new Error('Invalid recharge');
      }
      const correct = card.correct_index === answer.choice;
      state.energy += Number(correct);
      state.streak = correct ? state.streak + 1 : 0;
    }
    // Standard gear, no precision, evasion or assists. Only the default breach
    // tactic is supported. The resolver recomputes every hit and counter.
    const turn = resolveTurn(state, max, move.skill, move.target);
    if (!turn) throw new Error('Illegal attack');
    if (state.enemy > max / 2 && turn.after.enemy <= max / 2) turn.after.tactic = 'breach';
    state = turn.after;
  }
  return state.enemy === 0 && state.hp > 0 ? { attempt_id, user_id, subject, expected_stage } : null;
}

export function verifyWin(attempt, actorId, moves) {
  const win = replay(attempt, actorId, moves);
  if (!win) throw new Error('No victory');
  return win;
}

// Called only by the simulated server. Persist a move before exposing any outcome.
// The unique ordinal prevents concurrent forks. An impossible attack still consumes
// the move, so an incorrect answer cannot be revised after seeing the result.
export async function recordMove(db, actorId, attemptId, ordinal, action) {
  return db.transaction(async tx => {
    const { rows: [attempt] } = await tx.query(
      'select * from private.campaign_attempts where attempt_id=$1 and user_id=$2', [attemptId, actorId]);
    if (!attempt) throw new Error('Unknown attempt');
    const { rows } = await tx.query(
      'select ordinal, action from private.campaign_moves where attempt_id=$1 order by ordinal', [attemptId]);
    if (ordinal !== rows.length + 1 || rows.some((row, i) => row.ordinal !== i + 1)) {
      throw new Error('Unexpected move number');
    }
    const moves = rows.map(row => row.action);
    if (replay(attempt, actorId, moves)) throw new Error('Battle complete');
    const { rows: [stored] } = await tx.query(
      'insert into private.campaign_moves values ($1,$2,$3) returning action',
      [attemptId, ordinal, JSON.stringify(action)]);
    let win;
    try { win = replay(attempt, actorId, [...moves, stored.action]); }
    catch { return 'invalid'; }
    if (!win) return 'no victory';
    await tx.query(`insert into private.campaign_wins(attempt_id,user_id,subject,expected_stage)
      values ($1,$2,$3,$4)`, [win.attempt_id, win.user_id, win.subject, win.expected_stage]);
    return 'verified';
  });
}
