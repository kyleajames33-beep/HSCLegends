import { test } from 'node:test';
import assert from 'node:assert/strict';
import { elements, loadSourceModule, pageHarness, textContent } from '../support/source-harness.mjs';

async function battle(lostReply, interruptedRead, pendingDefeat) {
  const auth = { user: { id: 'test' }, loading: false };
  const calls = [];
  let stage = 1;
  let reads = 0;
  const sb = { rpc: async name => {
    calls.push(name);
    if (name === 'get_campaign') {
      if (++reads === 2 && interruptedRead === 'offline') throw new Error('Offline');
      if (reads === 2 && interruptedRead === 'empty') return { data: [] };
      if (reads === 2 && typeof interruptedRead === 'function') return interruptedRead(stage);
      return { data: [{ subject: 'biology', stage, max_hp: 100, defeated_count: stage - 1 }] };
    }
    if (name === 'get_module_questions') return { data: [{}, {}] };
    if (name === 'campaign_defeat') {
      if (pendingDefeat) return pendingDefeat;
      stage++;
      if (lostReply) throw new Error('Connection interrupted');
      return { data: [{ stage, max_hp: 100, reward: 75 }] };
    }
    return { data: [] };
  } };
  const page = pageHarness('app/campaign/page.tsx', sb, undefined, auth, {
    dependencies: {
      // Run the keyed auth wrapper's child in the same hook harness.
      'react/jsx-runtime': {
        jsx: (type, props) => type.name === 'Campaign' ? type(props) : { type, props },
        jsxs: (type, props) => ({ type, props }),
      },
      'next/dynamic': { default: () => 'Eclipse' },
      '@/lib/syllabus': { subjectModules: () => modules },
      './battle': { default: 'Battle' },
      '@/lib/campaign-turn': { orderedDeck: rows => rows },
      '@/lib/campaign-practice': { practiceBoss: { subject: 'biology', stage: 1 }, practiceDeck: [{}, {}] },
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
  const modules = [{ code: 'module-5', year: 12, name: 'Heredity' }, { code: 'module-6', year: 12, name: 'Genetics' }];
  for (const label of ['Stage 1', 'Heredity']) {
    await page.render();
    const button = elements(await page.render()).find(x => x.type === 'button' && textContent(x).includes(label));
    await button.props.onClick();
  }
  const tree = await page.render();
  assert.equal(tree.type, 'Battle');
  return { page, calls, win: tree.props.win, controls: tree.props, auth };
}

test('a same-account session refresh cannot roll a confirmed victory back to the earlier stage', async () => {
  let finish;
  const { page, win, auth } = await battle(false, stage => new Promise(resolve => {
    finish = () => resolve({ data: [{ subject: 'biology', stage, max_hp: 100, defeated_count: 0 }] });
  }));
  auth.user = { ...auth.user };
  await page.render();
  await win(30);
  (await page.render()).props.exit();
  finish?.();
  await page.render();
  const map = textContent(await page.render());
  assert.match(map, /Stage 2/);
  assert.match(map, /1 cleared/);
});

test('buttons from an old victory cannot reopen a finished battle or load the next chapter twice', async () => {
  const { page, calls, win } = await battle(false);
  await win(30);
  const report = (await page.render()).props;
  const choose = elements(report.rewards).find(e => e.type === 'button' && textContent(e).includes('Choose next module'));
  await report.nextChapter.props.onClick();
  const before = [...calls];
  await report.nextChapter.props.onClick();
  assert.deepEqual(calls, before);
  await choose.props.onClick();
  const current = await page.render();
  assert.equal(current.type, 'Battle');
  assert.equal(current.props.moduleCode, 'module-6');
});

test('failed or empty map reconciliation can be retried without resubmitting the victory', async () => {
  for (const interruption of ['offline', 'empty']) {
    const { page, calls, win } = await battle(true, interruption);
    await win(30);
    (await page.render()).props.exit();
    await page.render();
    const map = await page.render();
    assert.doesNotMatch(textContent(map), /Stage 1/);
    const retry = elements(map).find(e => e.type === 'button' && textContent(e) === 'Retry loading arenas');
    assert.ok(retry, interruption);
    retry.props.onClick();
    await page.render();
    const refreshed = textContent(await page.render());
    assert.match(refreshed, /Stage 2/);
    assert.doesNotMatch(refreshed, /Retry loading arenas|Offline/);
    assert.deepEqual(calls, ['get_campaign', 'get_module_questions', 'campaign_defeat', 'get_campaign', 'get_campaign']);
  }
});

test('retained callbacks from an exited, replaced or unmounted battle cannot write progress', async () => {
  for (const change of ['exit', 'retry', 'unmount']) {
    const { page, calls, controls } = await battle(false);
    if (change === 'unmount') page.unmount();
    else await controls[change]();
    const before = [...calls];
    await controls.win(20);
    controls.record({ id: 'old' }, true);
    assert.deepEqual(calls, before, change);
    if (change === 'retry') {
      const current = await page.render();
      assert.equal(current.type, 'Battle');
      await current.props.win(40);
      assert.match(textContent((await page.render()).props.rewards), /Stage 2 unlocked/);
    }
  }
});

test('practice can still restart after a win without any campaign writes', async () => {
  const { page, calls, controls } = await battle(false);
  controls.exit();
  const map = await page.render();
  const practice = elements(map).find(e => e.type === 'button' && textContent(e) === 'Free practice');
  await practice.props.onClick();
  const first = await page.render();
  assert.equal(first.props.practice, true);
  await first.props.win(30);
  await first.props.retry();
  const replay = await page.render();
  assert.equal(replay.type, 'Battle');
  assert.equal(replay.props.practice, true);
  first.props.exit();
  assert.equal((await page.render()).type, 'Battle', 'a stale exit cannot dismiss the restarted practice battle');
  assert.deepEqual(calls, ['get_campaign', 'get_module_questions']);
});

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

test('a late victory after auth unmount cannot start loot or clear writes for the next account', async () => {
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  const { page, win, auth, calls } = await battle(false, undefined, pending);
  const saving = win(30);
  assert.deepEqual(calls, ['get_campaign', 'get_module_questions', 'campaign_defeat']);
  // React retires the keyed component on an account switch.
  page.unmount();
  auth.user = { id: 'replacement' };
  release({ data: [{ stage: 2, max_hp: 200, reward: 75 }] });
  await saving;
  assert.deepEqual(calls, ['get_campaign', 'get_module_questions', 'campaign_defeat']);
});
