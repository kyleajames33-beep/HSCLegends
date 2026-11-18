// Observe the frames actually painted while the practice player holds W or S.
import assert from 'node:assert/strict';

const { chromium } = await import(process.env.HSC_PLAYWRIGHT_MODULE ?? 'playwright');
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  await page.goto(`${process.env.HSC_BASE_URL ?? 'http://localhost:3000'}/clash`);
  await page.getByRole('button', { name: 'Start match' }).click();
  await page.waitForFunction(() => window.__clash?.t > 0.2);
  await page.evaluate(() => {
    const g = window.__clash;
    for (const id of Object.keys(g.players)) if (id !== 'me') delete g.players[id];
    Object.assign(g.players.me, { x: 420, y: 480 });
    const ctx = document.querySelector('canvas').getContext('2d');
    const drawImage = ctx.drawImage.bind(ctx);
    window.walkFrames = [];
    ctx.drawImage = (image, ...args) => {
      if (image.src?.endsWith('/operatives-vertical.webp')) {
        const frame = args[0] / args[2], row = args[1] / args[3];
        const last = window.walkFrames.at(-1);
        if (frame !== last?.frame || row !== last?.row) window.walkFrames.push({ row, frame });
      }
      drawImage(image, ...args);
    };
  });
  for (const [team, facing, row] of [['blue', -1, 0], ['blue', 1, 1], ['orange', -1, 2], ['orange', 1, 3]]) {
    const cursor = await page.evaluate(({ team, facing }) => {
      const p = window.__clash.players.me;
      p.team = team;
      const canvas = document.querySelector('canvas'), rect = canvas.getBoundingClientRect();
      const point = new DOMPoint(p.x, p.y + facing * 215).matrixTransform(canvas.getContext('2d').getTransform());
      return { x: rect.left + point.x * rect.width / canvas.width, y: rect.top + point.y * rect.height / canvas.height };
    }, { team, facing });
    await page.mouse.move(cursor.x, cursor.y);
    await page.waitForFunction(row => window.walkFrames.at(-1)?.row === row, row);

    for (const forward of [true, false]) {
      const direction = forward ? facing : -facing, key = direction < 0 ? 'w' : 's';
      const start = await page.evaluate(() => { window.walkFrames = []; return window.__clash.players.me.y; });
      await page.keyboard.down(key);
      await page.waitForFunction(({ start, direction }) => (window.__clash.players.me.y - start) * direction >= 120, { start, direction });
      await page.keyboard.up(key);
      await page.waitForFunction(() => window.walkFrames.at(-1)?.frame === 0);
      const samples = await page.evaluate(() => window.walkFrames);
      assert.ok(samples.every(s => s.row === row), 'operative kept facing the cursor');
      const steps = samples.map(s => s.frame).filter(frame => frame !== 0);
      assert.deepEqual([...new Set(steps)].sort(), [1, 2, 3, 4]);
      for (let i = 1; i < steps.length; i++) {
        assert.equal(steps[i], 1 + (steps[i - 1] - 1 + (forward ? 1 : 3)) % 4, 'footfalls followed travel direction');
      }
      console.log(`ok   ${team} facing ${facing < 0 ? 'north' : 'south'}: ${forward ? 'walk' : 'backpedal'} and stop`);
    }
  }
} finally {
  await browser.close();
}
