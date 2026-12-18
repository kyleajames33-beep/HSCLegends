// Disposable proof for a direct battle. There is no public endpoint.
// The server must own the original attempt, ordered deck, answer keys and immutable
// move log. Replaying a transcript assembled by a client would allow unlimited
// guesses. Only accept an actor from verified auth, never from the submitted moves.
import { loadSourceModule } from '../support/source-harness.mjs';

const gear = loadSourceModule('lib/campaign-gear.ts');
const { talents, promote, fresh } = loadSourceModule('lib/campaign-legacy.ts');
const { resolveTurn, evade, skills, stories } = loadSourceModule('lib/campaign-turn.ts', {
  './campaign-gear': gear,
  './campaign-practice': loadSourceModule('lib/campaign-practice.ts'),
});
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
const validIndex = (n, length) => Number.isInteger(n) && n >= 0 && n < length;
function exactKeys(value, keys) {
  return value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
}

export function validateDeal(attempt, actorId) {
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
  // Old test deals omit loadout. Only the trusted dealer can supply a different
  // one, including mastery of the chosen weapon and a single eligible talent.
  const { loadout = { ...gear.standard, mastered: false, talent: null } } = attempt;
  if (!exactKeys(loadout, ['weapon', 'path', 'mastered', 'talent']) ||
      !gear.weapons.includes(loadout.weapon) ||
      typeof loadout.path !== 'string' || !Object.hasOwn(gear.paths, loadout.path) ||
      typeof loadout.mastered !== 'boolean' || (!loadout.mastered && loadout.path !== 'balance') ||
      (loadout.talent !== null && (typeof loadout.talent !== 'string' || !Object.hasOwn(talents, loadout.talent)))) {
    throw new Error('Invalid loadout');
  }
  return loadout;
}

function recharge(attempt, state, cursor, answer) {
  const { deck } = attempt;
  const card = deck[attempt.request_id ? cursor % deck.length : cursor];
  if (!card || state.energy >= 5 || !exactKeys(answer, ['id', 'choice']) ||
      answer.id !== card.id || !validIndex(answer.choice, card.options.length)) {
    throw new Error('Invalid recharge');
  }
  const correct = card.correct_index === answer.choice;
  state.energy += Number(correct);
  state.streak = correct ? state.streak + 1 : 0;
  return correct;
}

function simulate(attempt, actorId, moves) {
  const loadout = validateDeal(attempt, actorId);
  const { subject, expected_stage, deck } = attempt;
  if (!Array.isArray(moves) || moves.length > 64) throw new Error('Invalid move log');
  let available = loadout.talent;
  const max = expected_stage * 100;
  // The dealer fixes the module. Match Battle's chapter-specific attacks.
  const chapter = attempt.module_code ? Number(attempt.module_code.split('-')[1]) : 1;
  let state = { subject, chapter, hp: 100, enemy: max, energy: 2, streak: 0, round: 1,
    gear: { weapon: loadout.weapon, path: loadout.path, primed: false, landed: false } };
  let cursor = 0, firstPass = 0;
  for (const move of moves) {
    if (!state.enemy || !state.hp) throw new Error('Move after battle ended');
    const choices = ['steps', 'bonus', 'tactic', 'useTalent'].filter(key => Object.hasOwn(move ?? {}, key));
    if (!exactKeys(move, ['skill', 'target', 'answers', ...choices]) ||
        typeof move.skill !== 'string' || !Object.hasOwn(skills, move.skill) ||
        !['arm', 'core'].includes(move.target) || !Array.isArray(move.answers) ||
        move.answers.length > 2) throw new Error('Invalid move');
    for (const answer of move.answers) {
      const correct = recharge(attempt, state, cursor, answer);
      if (cursor < deck.length && correct) firstPass++;
      cursor++;
    }
    // Battle.fire spends the equipped talent once. Only Tide can be armed on Brace.
    if (Object.hasOwn(move, 'useTalent')) {
      if (move.useTalent !== true || !available || (move.skill === 'guard' && available !== 'tide')) {
        throw new Error('Invalid move');
      }
      state.talent = available;
      available = null;
    }
    // The resolver owns combo timing, damage, exposure and perfect status.
    let turn = resolveTurn(state, max, move.skill, move.target);
    if (!turn) throw new Error('Illegal attack');
    if (Object.hasOwn(move, 'steps')) {
      if (!turn.received || !Array.isArray(move.steps)) throw new Error('Invalid move');
      turn = evade(turn, subject, move.steps);
      if (!turn) throw new Error('Invalid move');
    }
    const continuing = turn.after.hp > 0 && turn.after.enemy > 0;
    const shifting = continuing && state.enemy > max / 2 && turn.after.enemy <= max / 2;
    if (Object.hasOwn(move, 'tactic') && (!shifting || !['drain', 'breach'].includes(move.tactic))) {
      throw new Error('Invalid move');
    }
    if (Object.hasOwn(move, 'bonus') && (!continuing || !turn.perfect || !['pierce', 'ward'].includes(move.bonus))) {
      throw new Error('Invalid move');
    }
    if (shifting) turn.after.tactic = move.tactic ?? 'breach';
    if (continuing && turn.perfect) turn.after.bonus = move.bonus ?? 'pierce';
    state = turn.after;
  }
  return { state, cursor, firstPass };
}

function replay(attempt, actorId, moves) {
  const { state, firstPass } = simulate(attempt, actorId, moves);
  const { attempt_id, user_id, subject, expected_stage } = attempt;
  if (state.enemy !== 0 || state.hp <= 0) return null;
  // Direct encounters only. No twin-form promotion until that mode is verified.
  return {
    identity: { attempt_id, user_id, subject, expected_stage },
    weapon: gear.earned(state.gear, firstPass, true) ? state.gear.weapon : null,
    talent: promote(fresh, true, firstPass, state.tactic).skills[0] ?? null,
  };
}

export function verifyWin(attempt, actorId, moves) {
  const win = replay(attempt, actorId, moves);
  if (!win) throw new Error('No victory');
  return win.identity;
}

// Called only by the simulated server. Persist a move before exposing any outcome.
// The unique ordinal prevents concurrent forks. An impossible attack still consumes
// the move, so an incorrect answer cannot be revised after seeing the result.
export async function recordMove(db, actorId, attemptId, ordinal, action) {
  return db.transaction(async tx => {
    const { rows: [attempt] } = await tx.query(
      'select * from private.campaign_attempts where attempt_id=$1 and user_id=$2', [attemptId, actorId]);
    if (!attempt) throw new Error('Unknown attempt');
    if (!Number.isInteger(ordinal) || ordinal < 1 || ordinal > 64) throw new Error('Unexpected move number');
    // Serialize only this attempt. At READ COMMITTED the following statement
    // sees any move committed while this request was waiting for the lock.
    await tx.query('select pg_advisory_xact_lock(hashtextextended($1,0))', [attempt.attempt_id]);
    if (attempt.request_id) {
      const { subject, moduleCode, answerCount, ...move } = action ?? {};
      if (moduleCode !== attempt.module_code || subject !== attempt.subject ||
          Object.hasOwn(move, 'answers')) throw new Error('Invalid issued move');
      const answers = await savedAnswers(tx, attempt.attempt_id, ordinal);
      if (answerCount !== answers.length) throw new Error('Answer count changed');
      action = { ...move, answers: answers.map(({ id, choice }) => ({ id, choice })) };
    }
    const encoded = JSON.stringify(action);
    const { rows } = await tx.query(
      'select ordinal, action, outcome, action = $2::jsonb as identical from private.campaign_moves where attempt_id=$1 order by ordinal',
      [attemptId, encoded]);
    const previous = rows.find(row => row.ordinal === ordinal);
    if (previous) {
      if (!previous.identical) throw new Error('Move already recorded');
      return previous.outcome;
    }
    if (ordinal !== rows.length + 1 || rows.some((row, i) => row.ordinal !== i + 1)) {
      throw new Error('Unexpected move number');
    }
    const moves = rows.map(row => row.action);
    if (replay(attempt, actorId, moves)) throw new Error('Battle complete');
    let win, outcome;
    try {
      win = replay(attempt, actorId, [...moves, JSON.parse(encoded)]);
      outcome = win ? 'verified' : 'no victory';
    } catch (error) {
      if (!/^(Invalid move|Invalid recharge|Illegal attack|Move after battle ended)$/.test(error.message)) throw error;
      outcome = 'invalid';
    }
    await tx.query(
      'insert into private.campaign_moves(attempt_id,ordinal,action,outcome) values ($1,$2,$3,$4)',
      [attemptId, ordinal, encoded, outcome]);
    if (!win) return outcome;
    // Clock and original deal time belong to the database. A replay returns
    // above, preserving the original duration even if the response was lost.
    await tx.query(`insert into private.campaign_wins(attempt_id,user_id,subject,expected_stage,verified_clear_ms,earned_weapon,earned_talent)
      select attempt_id,user_id,subject,expected_stage,
        greatest(1,ceil(extract(epoch from (clock_timestamp()-started_at))*1000)::integer), $3, $4
      from private.campaign_attempts where attempt_id=$1 and user_id=$2`,
    [win.identity.attempt_id, win.identity.user_id, win.weapon, win.talent]);
    return 'verified';
  });
}

async function savedAnswers(tx, key, turn) {
  return (await tx.query(
    'select card_id as id, choice, correct from private.campaign_answers where attempt_id=$1 and turn=$2 order by slot',
    [key, turn])).rows;
}

// Service-side simulation only. Never return the source card or reveal the key.
// Use the move lock as well so an attack cannot overtake a committed recharge.
export async function recordAnswer(db, actor, key, input) {
  if (typeof actor !== 'string' || !uuid.test(actor) || typeof key !== 'string' || !uuid.test(key) ||
      !exactKeys(input, ['subject', 'moduleCode', 'turn', 'slot', 'id', 'choice'])) {
    throw new Error('Invalid answer');
  }
  const { subject, moduleCode, turn, slot, id, choice } = input;
  if (!Number.isInteger(turn) || turn < 1 || turn > 64 || ![1, 2].includes(slot)) {
    throw new Error('Invalid answer');
  }
  return db.transaction(async tx => {
    const { rows:[attempt] } = await tx.query(
      'select * from private.campaign_attempts where attempt_id=$1 and user_id=$2', [key, actor]);
    if (!attempt?.request_id || attempt.subject !== subject || attempt.module_code !== moduleCode) {
      throw new Error('Unknown battle');
    }
    await tx.query('select pg_advisory_xact_lock(hashtextextended($1,0))', [attempt.attempt_id]);
    const saved = await savedAnswers(tx, key, turn);
    const prior = saved[slot - 1];
    if (prior) {
      if (prior.id !== id || prior.choice !== choice) throw new Error('Answer already recorded');
      return { correct: prior.correct };
    }
    const { rows } = await tx.query(
      'select action from private.campaign_moves where attempt_id=$1 order by ordinal', [key]);
    if (turn !== rows.length + 1 || slot !== saved.length + 1) throw new Error('Unexpected answer');
    const { state, cursor } = simulate(attempt, actor, rows.map(row => row.action));
    if (!state.enemy || !state.hp) throw new Error('Battle complete');
    for (const [index, answer] of saved.entries()) recharge(attempt, state, cursor + index, { id:answer.id, choice:answer.choice });
    const correct = recharge(attempt, state, cursor + saved.length, { id, choice });
    await tx.query('insert into private.campaign_answers(attempt_id,turn,slot,card_id,choice,correct) values ($1,$2,$3,$4,$5,$6)',
      [key, turn, slot, id, choice, correct]);
    return { correct };
  });
}
