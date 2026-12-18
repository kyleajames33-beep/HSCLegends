// Local service-role simulation. The actor comes from a trusted session outside
// the request. No browser-supplied progression, answer keys, or practice saves.
import { loadSourceModule } from '../support/source-harness.mjs';
import { validateDeal } from './campaign-verifier.mjs';

const { FIGHTERS } = loadSourceModule('components/player-fighter.tsx', {
  './campaign-sprite': {}, 'react/jsx-runtime': {},
});
const { weapons, paths } = loadSourceModule('lib/campaign-gear.ts');
const { routeFrom } = loadSourceModule('lib/campaign-route.ts');
const { talents } = loadSourceModule('lib/campaign-legacy.ts');
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
const fields = ['request', 'subject', 'moduleCode', 'fighter', 'weapon', 'path', 'talent'];

function publicDeal(row) {
  return {
    id: row.attempt_id, subject: row.subject, moduleCode: row.module_code, stage: row.expected_stage,
    fighter: row.fighter, loadout: row.loadout,
    deck: row.deck.map(({ id, stem, options }) => ({ id, stem, options })),
  };
}

export async function issueDeal(db, actor, input) {
  if (typeof actor !== 'string' || !uuid.test(actor) || !input ||
      Object.keys(input).length !== fields.length || !fields.every(k => Object.hasOwn(input, k))) {
    throw new Error('Invalid deal');
  }
  const { request, subject, moduleCode, fighter, weapon, path, talent } = input;
  if (typeof request !== 'string' || !uuid.test(request) || typeof subject !== 'string' ||
      typeof moduleCode !== 'string' || !moduleCode.trim() ||
      !FIGHTERS.includes(fighter) || !weapons.includes(weapon) || typeof path !== 'string' ||
      !Object.hasOwn(paths, path) ||
      (talent !== null && (typeof talent !== 'string' || !Object.hasOwn(talents, talent)))) {
    throw new Error('Invalid deal');
  }
  return db.transaction(async tx => {
    // Serialise retries before looking up the immutable deal, including after
    // advancement. A reused key must never silently start the next battle.
    await tx.query('select pg_advisory_xact_lock(hashtextextended($1,0))', [actor + request]);
    const { rows: [prior] } = await tx.query(
      'select * from private.campaign_attempts where user_id=$1 and request_id=$2', [actor, request]);
    if (prior) {
      if (prior.subject !== subject || prior.module_code !== moduleCode ||
          prior.fighter !== fighter || prior.loadout.weapon !== weapon ||
          prior.loadout.path !== path || prior.loadout.talent !== talent) throw new Error('Deal changed');
      return publicDeal(prior);
    }
    const { rows: [source] } = await tx.query(`
      select d.stage, d.deck, d.start_offset,
        exists(select 1 from private.campaign_unlocks where user_id=$1 and subject=$2
               and earned_weapon=$3) as mastered,
        exists(select 1 from private.campaign_unlocks where user_id=$1 and subject=$2
               and fighter=$4 and earned_talent=$5) as unlocked
      from private.campaign_decks d where d.subject=$2 and d.module_code=$6 and d.stage=coalesce(
        (select stage from private.campaign_stages where user_id=$1 and subject=$2), 1)`,
    [actor, subject, weapon, fighter, talent, moduleCode]);
    if (!source || (path !== 'balance' && !source.mastered) || (talent && !source.unlocked)) {
      throw new Error('Deal unavailable');
    }
    const loadout = { weapon, path, mastered: source.mastered, talent };
    // Rotate once, before snapshotting. Both the verifier and the display
    // start at card zero, even if the source start changes before a retry.
    const deck = routeFrom(source.deck, source.start_offset);
    const { rows: [row] } = await tx.query(`
      insert into private.campaign_attempts(user_id,subject,expected_stage,request_id,fighter,loadout,deck,module_code)
      values ($1,$2,$3,$4,$5,$6,$7,$8) returning *`,
    [actor, subject, source.stage, request, fighter, JSON.stringify(loadout), JSON.stringify(deck), moduleCode]);
    // Reuse all verifier preconditions. Reject bad source data before commit.
    validateDeal(row, actor);
    if (row.deck.some(q => typeof q.stem !== 'string' || !q.stem.trim())) throw new Error('Invalid deck');
    return publicDeal(row);
  });
}
