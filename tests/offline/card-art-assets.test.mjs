import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import test from 'node:test';

const component = readFileSync('components/card-art.tsx', 'utf8');
const migration = readFileSync('supabase/migrations/20260613_legend_cards.sql', 'utf8');

function stringArray(name) {
  const body = component.match(new RegExp(`const ${name} = \\[([\\s\\S]*?)\\];`))?.[1];
  assert.ok(body, `missing ${name} card-art catalogue`);
  return [...body.matchAll(/'([^']+)'/g)].map(match => match[1]);
}

function webpSize(path) {
  const bytes = readFileSync(path);
  assert.equal(bytes.subarray(0, 4).toString(), 'RIFF', path);
  assert.equal(bytes.subarray(8, 12).toString(), 'WEBP', path);
  assert.equal(bytes.subarray(12, 16).toString(), 'VP8 ', path + ' must remain a lossy VP8 sheet');
  assert.deepEqual([...bytes.subarray(23, 26)], [0x9d, 0x01, 0x2a], path + ' frame header');
  return {
    width: bytes.readUInt16LE(26) & 0x3fff,
    height: bytes.readUInt16LE(28) & 0x3fff,
    digest: createHash('sha256').update(bytes).digest('hex'),
  };
}

test('all 30 non-boss catalogue cards map to the two academy sheets', () => {
  const science = stringArray('science');
  const legends = stringArray('legends');
  assert.equal(science.length, 15);
  assert.equal(legends.length, 15);
  assert.equal(new Set([...science, ...legends]).size, 30);

  const rows = [...migration.matchAll(/^\s*\('([^']+)',\s*'[^']*',\s*(?:'[^']*'|null),\s*'[^']*',\s*'([^']+)'/gm)]
    .map(([, id, artKind]) => ({ id, artKind }));
  const illustrated = rows.filter(row => row.artKind !== 'boss').map(row => row.id);
  assert.deepEqual([...science, ...legends], illustrated);
});

test('academy sheets retain a unique 4 by 4 tile grid', () => {
  const science = webpSize('public/art/academy/science.webp');
  const legends = webpSize('public/art/academy/legends.webp');
  assert.deepEqual([science.width, science.height], [800, 800]);
  assert.deepEqual([legends.width, legends.height], [800, 800]);
  assert.notEqual(science.digest, legends.digest);
  assert.match(component, /academy\/.*science.*\.webp|sheet === 'science'/s);
  assert.match(component, /academy\/.*legends.*\.webp|sheet = .*'legends'/s);
  assert.match(component, /locked \? 15/);
});
