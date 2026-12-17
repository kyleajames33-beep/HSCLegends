import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SOURCE = fs.readFileSync(path.join(HERE, '..', '..', 'public', 'sw.js'), 'utf8');

function notificationClick(clients) {
  const listeners = new Map();
  const self = {
    addEventListener(type, handler) { listeners.set(type, handler); },
    clients,
    registration: { showNotification: async () => {} },
    skipWaiting: async () => {},
  };
  vm.runInNewContext(SOURCE, {
    self,
    caches: { open: async () => ({ addAll: async () => {} }), keys: async () => [] },
    fetch: async () => { throw new Error('network disabled'); },
    Promise,
  }, { filename: 'public/sw.js' });
  return listeners.get('notificationclick');
}

async function dispatch(handler, url, calls) {
  let completion;
  handler({
    notification: {
      data: { url },
      close() { calls.push('close'); },
    },
    waitUntil(promise) { completion = promise; },
  });
  await completion;
}

test('notification click navigates an existing window before focusing it', async () => {
  const calls = [];
  const client = {
    async navigate(url) { calls.push(`navigate:${url}`); return client; },
    async focus() { calls.push('focus'); return client; },
  };
  const handler = notificationClick({
    async matchAll() { calls.push('matchAll'); return [client]; },
    async openWindow(url) { calls.push(`open:${url}`); },
  });

  await dispatch(handler, '/campaign', calls);

  assert.deepEqual(calls, ['close', 'matchAll', 'navigate:/campaign', 'focus']);
});

test('notification click opens the target when no navigable window exists', async () => {
  const calls = [];
  const handler = notificationClick({
    async matchAll() { calls.push('matchAll'); return []; },
    async openWindow(url) { calls.push(`open:${url}`); },
  });

  await dispatch(handler, '/event', calls);

  assert.deepEqual(calls, ['close', 'matchAll', 'open:/event']);
});
