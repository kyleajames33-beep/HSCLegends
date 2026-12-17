import assert from 'node:assert/strict';
import test from 'node:test';
import { elements, loadSourceModule, memoryStorage, pageHarness, textContent } from '../support/source-harness.mjs';

function quiz(storage, signedIn, search = '', counted = false, saveGate, tab = memoryStorage(), credit = () => ({ data: 100, error: null })) {
  const calls = [];
  const sb = { async rpc(name, args) {
    calls.push({ name, args });
    if (name === 'get_quiz_questions') return { data: [{
      id: 'one', subject: args.p_subject, year: args.p_year,
      stem: 'Test question', options: ['A', 'B'], correct_index: 0,
    }] };
    if (name === 'get_subject_leaderboard') return { data: [] };
    if (name === 'credit_coins') return credit();
    if (saveGate && name.startsWith('record_')) await saveGate;
    return { data: [{ counted, streak: 1, xp_awarded: counted ? 10 : 0 }] };
  } };
  const dependencies = {
    './flight': { default: 'Flight', airship: () => 'ship' },
    './watch.module.css': { default: {} },
    './watch': { WatchSetup: 'Setup' }, './retry': { default: 'Retry' },
    '@/components/answer-grid': { answerGrid: () => '' },
    '@/components/solo-game': { SoloSetup: 'SoloSetup' },
    '@/lib/night-watch': loadSourceModule('lib/night-watch.ts'),
    '@/lib/progress': loadSourceModule('lib/progress.ts'),
    '@/lib/daily': loadSourceModule('lib/daily.ts'),
    '@/lib/confetti': { celebrate() {} },
    '@/components/juice': { useJuice: () => ({ correct() {} }) },
    '@/lib/powerups': { getPowerups: async () => [] },
  };
  for (const name of ['celebrate-lottie', 'count-up', 'share-button', 'lesson-video-link']) {
    dependencies['@/components/' + name] = { default: name };
  }
  const scheduler = { location: { search }, URLSearchParams, queueMicrotask, sessionStorage: tab,
    setTimeout: fn => queueMicrotask(fn), clearTimeout() {} };
  const auth = { user: signedIn ? { id: 'test' } : null };
  const page = pageHarness('app/play/page.tsx', sb, storage, auth, { scheduler, dependencies });
  return { ...page, calls, auth };
}

async function finishGuest(daily) {
  const storage = memoryStorage();
  const guest = quiz(storage, false, daily ? '?daily=1&subject=chemistry&year=12' : '');
  const first = await guest.render();
  if (!daily) await elements(first).find(x => x.type === 'SoloSetup').props.onStart('chemistry', 12);
  elements(await guest.render()).find(x => x.type === 'AnswerTile').props.onClick();
  for (const label of ['Finish', 'Sign in to save']) {
    const buttons = elements(await guest.render()).filter(x => x.type === 'button');
    buttons.find(x => textContent(x).includes(label)).props.onClick();
  }
  guest.unmount();
  assert.deepEqual(guest.calls.map(c => c.name), ['get_quiz_questions']);
  return storage;
}

for (const [mode, counted, expected] of [
  ['daily replay', false, ['record_daily_quiz']],
  ['first daily', true, ['record_daily_quiz', 'credit_coins', 'increment_quest']],
  ['quick', false, ['record_quick_game', 'credit_coins']],
]) {
  test('guest sign-in preserves ' + mode + ' reward handling', async () => {
    const storage = await finishGuest(mode !== 'quick');
    const page = quiz(storage, true, '', counted);
    await page.render();
    await new Promise(resolve => setImmediate(resolve));
    const tree = await page.render();
    const writes = page.calls.filter(c => c.name !== 'get_subject_leaderboard');
    assert.deepEqual(writes.map(c => c.name), expected);
    assert.deepEqual({ ...writes[0].args }, { p_subject: 'chemistry', p_year: 12, p_correct: 1, p_total: 1 });
    if (mode === 'daily replay') assert.match(textContent(tree), /Already done today/);
    if (mode === 'daily replay') assert.doesNotMatch(textContent(tree), /Sparks/);
    else assert.match(textContent(tree), /✨ Sparks/);
    page.unmount();
    const again = quiz(storage, true);
    await again.render();
    assert.equal(again.calls.length, 0);
  });
}

for (const daily of [false, true]) {
  test((daily ? 'daily' : 'quick') + ' reward confirmation never replays a saved score', async () => {
    for (const reply of [{ data: 100, error: { message: 'denied' } }, { data: null }, { data: false }, new Error('offline'), { data: '100' }]) {
      let settle;
      const credit = () => new Promise((resolve, reject) => {
        settle = () => reply instanceof Error ? reject(reply) : resolve(reply);
      });
      const tab = memoryStorage();
      const page = quiz(await finishGuest(daily), true, '', true, undefined, tab, credit);
      await page.render();
      await new Promise(resolve => setImmediate(resolve));
      const pending = textContent(await page.render());
      assert.match(pending, /Confirming Sparks/);
      assert.doesNotMatch(pending, /✨ Sparks/);
      settle();
      await new Promise(resolve => setImmediate(resolve));
      const done = textContent(await page.render());
      assert.match(done, /XP/);
      assert.doesNotMatch(done, /Try again|Confirming Sparks/);
      if (reply.data === '100') assert.match(done, /✨ Sparks/);
      else {
        assert.match(done, /Sparks could not be confirmed/);
        assert.doesNotMatch(done, /✨ Sparks/);
      }
      assert.equal(tab.getItem('legends_failed_guest_save'), null);
      assert.equal(page.calls.filter(c => c.name.startsWith('record_')).length, 1);
      assert.equal(page.calls.filter(c => c.name === 'credit_coins').length, 1);
      assert.equal(page.calls.filter(c => c.name === 'increment_quest').length, daily ? 1 : 0);
      page.unmount();
    }
  });
}

for (const daily of [false, true]) {
  test('an auth refresh during a pending ' + (daily ? 'daily' : 'quick') + ' save does not resubmit', async () => {
    const storage = memoryStorage();
    storage.setItem('legends_pending_quick', JSON.stringify({ subject: 'physics', year: 12, correct: 3, total: 4, daily }));
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    const page = quiz(storage, true, '', true, gate);
    const writes = () => page.calls.map(c => c.name).filter(name => name !== 'get_subject_leaderboard');
    const rpc = daily ? 'record_daily_quiz' : 'record_quick_game';
    await page.render();
    assert.deepEqual(writes(), [rpc]);
    page.auth.user = { ...page.auth.user };
    await page.render();
    release();
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(writes(), daily ? [rpc, 'credit_coins', 'increment_quest'] : [rpc, 'credit_coins']);
    page.unmount();
  });
}

for (const daily of [false, true]) {
  test('a late ' + (daily ? 'daily' : 'quick') + ' result cannot suppress the next round save', async () => {
    const storage = memoryStorage();
    storage.setItem('legends_pending_quick', JSON.stringify({ subject: 'biology', year: 11, correct: 3, total: 4, daily }));
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    const page = quiz(storage, true, '', true, gate);
    const scores = () => page.calls.filter(c => ['record_quick_game', 'record_daily_quiz'].includes(c.name));
    const click = async label => elements(await page.render())
      .find(x => x.type === 'button' && textContent(x).includes(label)).props.onClick();
    await page.render();
    assert.equal(scores().length, 1);
    await click('Play again');
    const setup = elements(await page.render()).find(x => x.type === 'SoloSetup');
    await setup.props.onStart('chemistry', 12);
    const question = elements(await page.render()).find(x => x.type === 'AnswerTile');
    release();
    await new Promise(resolve => setImmediate(resolve));
    question.props.onClick();
    await click('Finish');
    await page.render();
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(scores().map(c => [c.name, c.args.p_subject]), [
      [daily ? 'record_daily_quiz' : 'record_quick_game', 'biology'],
      ['record_quick_game', 'chemistry'],
    ]);
    assert.deepEqual(page.calls.filter(c => c.name === 'credit_coins').map(c => c.args.p_amount), [11, 7]);
    assert.equal(page.calls.filter(c => c.name === 'increment_quest' && c.args.p_metric === 'daily_quiz').length, daily ? 1 : 0);
    page.unmount();
  });
}

for (const change of ['switch', 'logout', 'unmount']) {
  test('a delayed pending save cannot award rewards after ' + change, async () => {
    const storage = memoryStorage();
    storage.setItem('legends_pending_quick', JSON.stringify({ subject: 'biology', year: 11, correct: 1, total: 2, daily: true }));
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    const page = quiz(storage, true, '', true, gate);
    const writes = () => page.calls.map(c => c.name).filter(name => name !== 'get_subject_leaderboard');
    await page.render();
    assert.deepEqual(writes(), ['record_daily_quiz']);
    if (change === 'unmount') page.unmount();
    else {
      page.auth.user = change === 'switch' ? { id: 'other' } : null;
      await page.render();
    }
    release();
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(writes(), ['record_daily_quiz']);
    if (change !== 'unmount') {
      assert.ok(elements(await page.render()).some(node => node.type === 'SoloSetup'));
      page.unmount();
    }
  });
}

for (const daily of [false, true]) {
  test('a failed guest ' + (daily ? 'daily' : 'quick') + ' save survives refresh for manual retry only', async () => {
    const storage = memoryStorage();
    const tab = memoryStorage();
    storage.setItem('legends_pending_quick', JSON.stringify({ subject: 'biology', year: 11, correct: 3, total: 4, daily }));
    const fail = { then(_, reject) { reject(new Error('fixture failure')); } };
    const initial = quiz(storage, true, '', true, fail, tab);
    await initial.render();
    await new Promise(resolve => setImmediate(resolve));
    assert.match(textContent(await initial.render()), /Try again/);
    initial.unmount();
    const reload = quiz(storage, true, '', true, undefined, tab);
    const view = await reload.render();
    assert.match(textContent(view), /Try again/);
    const writes = () => reload.calls.map(c => c.name).filter(n => n !== 'get_subject_leaderboard');
    assert.deepEqual(writes(), []);
    await elements(view).find(x => x.type === 'button' && textContent(x).includes('Try again')).props.onClick();
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(writes(), daily ? ['record_daily_quiz', 'credit_coins', 'increment_quest'] : ['record_quick_game', 'credit_coins']);
    reload.unmount();
    const again = quiz(storage, true, '', true, undefined, tab);
    assert.ok(elements(await again.render()).some(node => node.type === 'SoloSetup'));
    assert.equal(again.calls.length, 0);
    again.unmount();
  });
}

test('a failed guest retry is discarded on another account, expiry or a future timestamp', async () => {
  for (const change of [{ owner: 'another' }, { at: Date.now() - 16 * 60_000 }, { at: Date.now() + 60_000 }]) {
    const tab = memoryStorage();
    tab.setItem('legends_failed_guest_save', JSON.stringify({
      owner: 'test', at: Date.now(), subject: 'physics', year: 12, correct: 1, total: 5, daily: true, ...change,
    }));
    const page = quiz(memoryStorage(), true, '', true, undefined, tab);
    assert.ok(elements(await page.render()).some(node => node.type === 'SoloSetup'));
    assert.equal(page.calls.length, 0);
    assert.equal(tab.getItem('legends_failed_guest_save'), null);
    page.unmount();
  }
});

test('older quick saves without a daily flag still use quick scoring', async () => {
  const storage = memoryStorage();
  storage.setItem('legends_pending_quick', JSON.stringify({ subject: 'biology', year: 11, correct: 0, total: 5 }));
  const page = quiz(storage, true);
  await page.render();
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(page.calls.filter(c => c.name.startsWith('record_')).map(c => c.name), ['record_quick_game']);
});

test('invalid pending rounds do not submit a score or request credit', async () => {
  const storage = memoryStorage();
  for (const change of [{ daily: 'false' }, { correct: 6 }, { total: 0 }, { year: 9 }, { subject: 'unknown' }]) {
    storage.setItem('legends_pending_quick', JSON.stringify({ subject: 'physics', year: 12, correct: 1, total: 5, ...change }));
    const page = quiz(storage, true);
    await page.render();
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(page.calls.length, 0);
    assert.equal(storage.getItem('legends_pending_quick'), null);
  }
});
