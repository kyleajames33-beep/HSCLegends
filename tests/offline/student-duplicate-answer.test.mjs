import test from 'node:test';
import assert from 'node:assert/strict';
import { pageHarness, elements, textContent, memoryStorage, loadSourceModule } from '../support/source-harness.mjs';
import { liveClientDouble } from '../support/live-client-double.mjs';

const { ANSWER_RECEIPT_KEY } = loadSourceModule('lib/live-session-cache.ts');
const tile = tree => elements(tree).find(node => node.type === 'AnswerTile');
const refresh = tree => elements(tree).find(node => textContent(node) === 'Refresh game state' && node.type === 'button');
const receipt = { is_correct: true, correct_index: 0, points: 100 };

async function rejoin(t, sb) {
  const storage = memoryStorage();
  storage.setItem('legends_arena_live', JSON.stringify({
    code: 'LAB001', room: 'synthetic-room-1', player: 'synthetic-player-1', alias: 'Test Finch', ts: Date.now(),
  }));
  const page = pageHarness('app/join/page.tsx', sb, storage);
  t.after(() => page.unmount());
  const resume = elements(await page.render()).find(node => node.type === 'button' && /Rejoin game/.test(textContent(node)));
  await resume.props.onClick();
  return { page, storage, answer: tile(await page.render()).props.onClick };
}

test('a confirmed duplicate closes the current question without inventing a receipt or revealing the key', async t => {
  const sb = liveClientDouble({ status: 'active', receipt });
  let index = 0;
  const rpc = sb.rpc;
  sb.rpc = async (name, args) => {
    const response = await rpc(name, args);
    if (name === 'get_live_question') response.data[0].index = index;
    return response;
  };
  const { page, storage, answer } = await rejoin(t, sb);
  await answer();
  for (let i = 0; i < 2; i++) {
    const tree = await page.render();
    assert.match(textContent(tree), /Answer already recorded/);
    assert.doesNotMatch(textContent(tree), /Correct!|Not quite|Answer:|Try again|100|Already answered/);
    assert.equal(tile(tree), undefined);
    await answer(); // A retained handler must also stay locked.
    await refresh(tree).props.onClick();
  }
  assert.equal(sb.calls.filter(c => c.name === 'submit_answer').length, 1);
  assert.equal(storage.getItem(ANSWER_RECEIPT_KEY), null);
  index = 1;
  sb.state.receipt = null;
  await refresh(await page.render()).props.onClick();
  const next = await page.render();
  assert.match(textContent(next), /Question 2\/2/);
  await tile(next).props.onClick();
  assert.match(textContent(await page.render()), /Correct!/);
});

test('uncertain failures leave the answer retryable', async t => {
  const sb = liveClientDouble({ status: 'active' });
  const rpc = sb.rpc;
  const { page, answer } = await rejoin(t, sb);
  sb.rpc = async () => ({ data: null, error: { message: 'Could not check if already answered' } });
  await answer();
  const tree = await page.render();
  assert.match(textContent(tree), /Could not check/);
  assert.equal(tile(tree).props.disabled, false);
  sb.rpc = rpc;
  await tile(tree).props.onClick();
  assert.match(textContent(await page.render()), /Correct!/);
});

test('a late duplicate cannot close a newer question', async t => {
  const sb = liveClientDouble({ status: 'active' });
  const { page, answer } = await rejoin(t, sb);
  const rpc = sb.rpc;
  const held = Promise.withResolvers();
  sb.rpc = async (name, args) => {
    if (name === 'submit_answer') return held.promise;
    const response = await rpc(name, args);
    if (name === 'get_live_question') response.data[0].index = 1;
    return response;
  };
  const pending = answer();
  await refresh(await page.render()).props.onClick();
  held.resolve({ data: null, error: { message: 'Already answered' } });
  await pending;
  const tree = await page.render();
  assert.match(textContent(tree), /Question 2\/2/);
  assert.equal(tile(tree).props.disabled, false);
});
