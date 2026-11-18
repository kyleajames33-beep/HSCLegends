// Check the depth order painted by the practice canvas at both kinds of cover.
import assert from 'node:assert/strict';

const { chromium } = await import(process.env.HSC_PLAYWRIGHT_MODULE ?? 'playwright');
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  await page.goto(`${process.env.HSC_BASE_URL ?? 'http://localhost:3000'}/clash`);
  await page.getByRole('button', { name: 'Start match' }).click();
  await page.waitForFunction(() => window.__clash?.t > 0.2);
  await page.evaluate(() => {
    const g = window.__clash, me = g.players.me;
    const other = Object.values(g.players).find(p => p.team !== me.team);
    for (const p of Object.values(g.players)) {
      if (p !== me && p !== other) delete g.players[p.id];
    }
    Object.assign(other, { name: 'Partner', bot: false, aim: 0 });
    const ctx = document.querySelector('canvas').getContext('2d');
    const drawImage = ctx.drawImage.bind(ctx), fillText = ctx.fillText.bind(ctx);
    let frame = [];
    window.cover = {};
    ctx.drawImage = (image, ...args) => {
      if (image instanceof HTMLCanvasElement) frame = []; // Cached courtyard starts a frame.
      const src = image.src ?? '';
      if (src.endsWith('/operatives.webp')) frame.push(args[1] === 0 ? 'blue' : 'orange');
      if (src.endsWith('/planter-wide.webp') || src.endsWith('/planter-tall.webp')) {
        if (args[0] === window.cover.x && args[1] < window.cover.y &&
            args[1] + args[3] === window.cover.y + window.cover.h) frame.push('cover');
      }
      drawImage(image, ...args);
    };
    ctx.fillText = (...args) => {
      if (args[0] === 'Partner') frame.push('name');
      if (args[0] === 'YOU') window.coverFrame = [...frame, 'YOU'];
      fillText(...args);
    };
    window.place = (cover, localBehind) => {
      window.cover = cover;
      const x = cover.x + cover.w / 2, far = cover.y - 16, near = cover.y + cover.h + 16;
      Object.assign(me, { x, y: localBehind ? far : near, aim: 0 });
      Object.assign(other, { x, y: localBehind ? near : far, aim: 0 });
      window.coverFrame = null;
    };
  });

  for (const cover of [{ x: 576, y: 192, w: 144, h: 48 }, { x: 336, y: 288, w: 48, h: 144 }]) {
    for (const localBehind of [true, false]) {
      await page.evaluate(([cover, localBehind]) => window.place(cover, localBehind), [cover, localBehind]);
      await page.waitForFunction(() => window.coverFrame?.includes('cover') && window.coverFrame.includes('orange'));
      const frame = await page.evaluate(() => window.coverFrame);
      assert.deepEqual(frame, [localBehind ? 'blue' : 'orange', 'cover', localBehind ? 'orange' : 'blue', 'name', 'YOU']);
      const key = localBehind ? 's' : 'w';
      const start = await page.evaluate(() => ({ y: window.__clash.players.me.y, t: window.__clash.t }));
      await page.keyboard.down(key);
      await page.waitForFunction(t => window.__clash.t >= t + 0.25, start.t);
      await page.keyboard.up(key);
      assert.equal(await page.evaluate(() => window.__clash.players.me.y), start.y, 'planter still blocks movement at its base');
    }
    console.log('ok  ', cover.w > cover.h ? 'wide planter' : 'tall planter', 'occludes the far operative, clears the near one and preserves labels and collision');
  }
  // Stack a full lobby along the far rim. Bodies yield to foliage, the marker stays on top.
  await page.evaluate(() => {
    window.place(window.cover, true);
    const players = window.__clash.players, partner = Object.values(players).find(p => p.name === 'Partner');
    partner.y = players.me.y;
    for (let i = 0; i < 6; i++) {
      const id = 'overlap-' + i;
      players[id] = { ...structuredClone(partner), id, name: id };
    }
  });
  await page.waitForFunction(() => window.coverFrame?.filter(item => item === 'orange').length === 7);
  assert.deepEqual(await page.evaluate(() => window.coverFrame), [
    ...Array(7).fill('orange'), 'blue', 'cover', 'name', 'YOU',
  ]);
  console.log('ok   local operative and marker retain their ordering in an eight-player overlap');
} finally {
  await browser.close();
}
