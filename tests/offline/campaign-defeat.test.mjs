import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule } from '../support/source-harness.mjs';

const { campaignDefeat } = loadSourceModule('lib/campaign.ts');
const valid = { stage: 2, max_hp: 200, reward: 75 };

test('a confirmed campaign defeat returns the server award and stage', async () => {
  const calls = [];
  const result = await campaignDefeat({ rpc: async (name, args) => {
    calls.push([name, args.p_subject]);
    return { data: [valid], error: null };
  } }, 'biology');
  assert.deepEqual(calls, [['campaign_defeat', 'biology']]);
  assert.deepEqual(result, valid);
});

test('missing or ambiguous victory receipts cannot unlock a stage or trigger retries', async () => {
  for (const data of [null, [], [null], [valid, valid], [{}], [{ ...valid, stage: 0 }],
    [{ ...valid, max_hp: -1 }], [{ ...valid, reward: '75' }], [{ ...valid, reward: -1 }]]) {
    let calls = 0;
    const sb = { rpc: async () => { calls++; return { data, error: null }; } };
    await assert.rejects(campaignDefeat(sb, 'biology'), /Check your campaign map/);
    assert.equal(calls, 1);
  }
});

test('campaign defeat surfaces RPC errors without submitting the win twice', async () => {
  let calls = 0;
  const sb = { rpc: async () => { calls++; return { data: null, error: { message: 'Offline' } }; } };
  await assert.rejects(campaignDefeat(sb, 'biology'), /Offline/);
  assert.equal(calls, 1);
});

test('an initial stage or zero reward cannot confirm a campaign unlock', async () => {
  for (const row of [{ ...valid, stage: 1 }, { ...valid, reward: 0 }]) {
    let calls = 0;
    const sb = { rpc: async () => { calls++; return { data: [row], error: null }; } };
    await assert.rejects(campaignDefeat(sb, 'biology'), /Check your campaign map/);
    assert.equal(calls, 1);
  }
});
