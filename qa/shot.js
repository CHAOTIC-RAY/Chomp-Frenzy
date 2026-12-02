const puppeteer = require('puppeteer-core');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
    args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const errors = [];
  async function run(name, vp, mobile) {
    const page = await browser.newPage();
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`[${name}] ${m.type()}: ${m.text()}`); });
    page.on('pageerror', e => errors.push(`[${name}] pageerror: ${e.message}`));
    await page.setViewport(vp);
    await page.goto(process.argv[2] || 'http://localhost:8765/', { waitUntil: 'networkidle0' });
    await sleep(2500);
    const W = vp.width, H = vp.height, s = H / 720, vw = 720 * W / H, cx = vw / 2;
    const P = (x, y) => [x * s, y * s];
    const tap = async (x, y) => { const [px, py] = P(x, y); if (mobile) await page.touchscreen.tap(px, py); else { await page.mouse.move(px, py); await page.mouse.down(); await sleep(60); await page.mouse.up(); } await sleep(600); };
    const move = async (x, y) => { const [px, py] = P(x, y); if (mobile) { await page.touchscreen.touchStart(px, py); await page.touchscreen.touchMove(px + 1, py); await page.touchscreen.touchEnd(); } else await page.mouse.move(px, py, { steps: 8 }); };
    await page.screenshot({ path: `${name}-menu.png` });
    await tap(cx, 352); await sleep(500);
    await page.screenshot({ path: `${name}-story.png` });
    await tap(cx, 400); await sleep(800);
    for (let i = 0; i < 10; i++) { await move(200 + (i * 137) % (vw - 400), 200 + (i * 91) % 380); await sleep(400); }
    await page.screenshot({ path: `${name}-play.png` });
    if (!mobile) {
      for (const [lvl, tag] of [[8, 'dark'], [7, 'boss']]) {
        await page.keyboard.press('Escape'); await sleep(500);
        await tap(cx, 720 / 2 + 50); await sleep(500); // main menu
        await tap(cx, 432); await sleep(500); // chapters
        const x0 = cx - 607, col = lvl % 4, row = Math.floor(lvl / 4);
        await tap(x0 + col * 308 + 145, 140 + row * 108 + 35); await sleep(500);
        await tap(cx, 400); await sleep(700);
        for (let i = 0; i < 8; i++) { await move(300 + (i * 173) % (vw - 600), 250 + (i * 71) % 300); await sleep(450); }
        await page.screenshot({ path: `${name}-${tag}.png` });
      }
    }
    await page.close();
  }
  await run('desktop', { width: 1280, height: 720 }, false);
  await run('phone', { width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true, isLandscape: true }, true);
  console.log(errors.length ? errors.join('\n') : 'NO CONSOLE ERRORS');
  await browser.close();
})();
