import { test } from 'node:test';
import assert from 'node:assert/strict';
import { elements, loadSourceModule, pageHarness, textContent } from '../support/source-harness.mjs';

async function battle(lostReply) {
  const calls = [];
  let stage = 1;
  const sb = { rpc: async name => {
    calls.push(name);
    if (name === 'get_campaign') return { data: [{ subject: 'biology', stage, max_hp: 100, defeated_count: stage - 1 }] };
    if (name === 'get_module_questions') return { data: [{}, {}] };
    if (name === 'campaign_defeat') {
      stage++;
      if (lostReply) throw new Error('Connection interrupted');
      return { data: [{ stage, max_hp: 100, reward: 75 }] };
    }
    return { data: [] };
  } };
  const page = pageHarness('app/campaign/page.tsx', sb, undefined, { user: { id: 'test' }, loading: false }, {
    dependencies: {
      // Run the keyed auth wrapper's child in the same hook harness.
      'react/jsx-runtime': {
        jsx: (type, props) => type.name === 'Campaign' ? type(props) : { type, props },
        jsxs: (type, props) => ({ type, props }),
      },
      'next/dynamic': { default: () => 'Eclipse' },
      '@/lib/syllabus': { subjectModules: () => [{ code: 'module-5', year: 12, name: 'Heredity' }] },
      './battle': { default: 'Battle' },
      '@/lib/campaign-turn': { orderedDeck: rows => rows },
      '@/lib/campaign-practice': {},
      '@/components/campaign-landscape': { default: 'Landscape' },
      './arena.module.css': { default: {} },
      '@/components/boss-art': { default: 'Boss' },
      '@/components/player-fighter': { FIGHTERS: [] },
      '@/components/count-up': { default: 'CountUp' },
      '@/lib/confetti': { celebrate() {} },
      '@/lib/campaign': loadSourceModule('lib/campaign.ts'),
      '@/components/card-art': {},
      '@/lib/cards': { campaignLoot: async () => { calls.push('loot'); } },
      '@/lib/boss-lore': { bossLore: () => ({ name: 'Boss' }) },
    },
  });
  for (const label of ['Stage 1', 'Heredity']) {
    await page.render();
    const button = elements(await page.render()).find(x => x.type === 'button' && textContent(x).includes(label));
    await button.props.onClick();
  }
  const tree = await page.render();
  assert.equal(tree.type, 'Battle');
  return { page, calls, win: tree.props.win };
}

test('lost campaign confirmation reloads saved stage without replaying defeat or awarding loot', async () => {
  const { page, calls, win } = await battle(true);
  await win(30);
  const report = await page.render();
  assert.match(textContent(report.props.rewards), /Could not confirm/);
  report.props.exit();
  await page.render();
  assert.match(textContent(await page.render()), /Stage 2/);
  assert.deepEqual(calls, ['get_campaign', 'get_module_questions', 'campaign_defeat', 'get_campaign']);
});

test('duplicate win callbacks for one battle submit one defeat, loot and clear', async () => {
  const { page, calls, win } = await battle(false);
  await Promise.all([win(30), win(30)]);
  const report = await page.render();
  assert.match(textContent(report.props.rewards), /Stage 2 unlocked/);
  report.props.exit();
  await page.render();
  assert.match(textContent(await page.render()), /1 cleared/);
  assert.deepEqual(calls, ['get_campaign', 'get_module_questions', 'campaign_defeat', 'loot', 'campaign_record_clear', 'campaign_leaderboard']);
});
