import assert from 'node:assert/strict';
import test from 'node:test';
import { elements, loadSourceModule, pageHarness, textContent } from '../support/source-harness.mjs';

const groups = {
  'Quick play': ['play', 'match', 'type', 'specimens'],
  Arena: ['knockout', 'duel', 'heist', 'gamble'],
  'Build & collect': ['games/seedbank', 'tycoon', 'hq', 'collection', 'event'],
  'In class': ['join', 'boss'],
};

test('Play filters narrow the cards, retain the selected style and reset to all modes', async () => {
  const missions = loadSourceModule('app/games/missions.ts');
  const page = pageHarness('app/games/page.tsx', {}, undefined, undefined, {
    scheduler: { addEventListener() {}, removeEventListener() {} },
    dependencies: {
      './missions': missions, './games.module.css': { default: { mode: 'mode' } },
      'lucide-react': {}, '@/components/tab-bar': { default: 'nav' },
    },
  });
  let tree = await page.render();
  const button = label => elements(tree).find(n => n.type === 'button' && textContent(n) === label);
  async function select(label) {
    button(label).props.onClick();
    tree = await page.render();
    assert.equal(button(label).props['aria-pressed'], true);
  }
  for (const style of ['Story mode', 'Classic & live']) {
    await select(style);
    for (const [label, paths] of [...Object.entries(groups), ['All', Object.values(groups).flat()]]) {
      await select(label);
      const cards = elements(tree).filter(n => n.type === 'a' && n.props.className === 'mode');
      assert.deepEqual(cards.map(n => n.props.href), paths.map(path =>
        (style === 'Story mode' && missions.isMode(path) ? '/games/' : '/') + path));
      assert.equal(Boolean(button(style)), label !== 'In class');
      assert.equal(elements(tree).some(n => n.props.href === '/campaign'), label === 'All');
      assert.equal(elements(tree).some(n => n.props.href === '/games/coast'), label === 'All' && style === 'Story mode');
    }
  }
  page.unmount();
});

test('signed-out Championship renders the cup scene and returns to the event after sign-in', async () => {
  const jsx = (type, props) => ({ type, props });
  const scene = loadSourceModule('components/academy-scene.tsx', {
    'react/jsx-runtime': { jsx, jsxs: jsx },
    './academy-scene.module.css': { default: {} },
  });
  const page = pageHarness('app/event/page.tsx', {}, undefined, undefined, {
    dependencies: { '@/components/academy-scene': scene, '@/lib/confetti': {}, '@/lib/events': {} },
  });
  const tree = await page.render();
  assert.match(textContent(tree), /Championship/);
  assert.deepEqual(elements(tree).filter(n => n.type === 'image').map(n => n.props.href), ['/art/academy/cup.webp']);
  assert.ok(elements(tree).some(n => n.props.href === '/login?next=/event'));
  page.unmount();
});
