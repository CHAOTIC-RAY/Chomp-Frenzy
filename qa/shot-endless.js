const puppeteer = require('puppeteer-core');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });
  await page.goto(process.argv[2] || 'http://localhost:8765/', { waitUntil: 'networkidle0' });
  await sleep(2500);
  const vw = 1280, cx = vw / 2;
  const tap = async (x, y) => {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await sleep(60);
    await page.mouse.up();
    await sleep(700);
  };
  await page.screenshot({ path: '/opt/cursor/artifacts/menu-endless.png' });
  await tap(cx, 376);
  await sleep(400);
  await page.screenshot({ path: '/opt/cursor/artifacts/story-endless.png' });
  await tap(cx, 400);
  await sleep(1200);
  await page.screenshot({ path: '/opt/cursor/artifacts/reef-endless-play.png' });
  for (let i = 0; i < 12; i++) {
    await page.mouse.move(200 + (i * 137) % 900, 200 + (i * 91) % 380, { steps: 6 });
    await sleep(350);
  }
  await page.screenshot({ path: '/opt/cursor/artifacts/reef-scene.png' });
  await browser.close();
})();