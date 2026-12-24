// Tira fotos do site: node ferramentas/retrato.mjs <pasta> <largura>x<altura> <endereço>[@rolagem em telas] ...
import { chromium } from 'playwright';
const [pasta, tam, ...urls] = process.argv.slice(2).map((a) => a.replace(/^C:.Program Files.Git/, ''));   // o Git Bash troca "/" pelo caminho dele
const [width, height] = tam.split('x').map(Number);
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: width < 800 ? 2 : 1, isMobile: width < 800, hasTouch: width < 800 });
p.on('console', (m) => { if (!m.text().includes('preload') && ['error', 'warning'].includes(m.type())) console.log(`[${m.type()}]`, m.text().slice(0, 300)); });
p.on('pageerror', (e) => console.log('[erro]', e.message.slice(0, 400)));
let antes = '';
for (const [i, u] of urls.entries()) {
  const [url, rola] = u.split('@');
  if (url !== antes) { await p.goto('http://localhost:4310' + url, { waitUntil: 'load' }); await p.waitForTimeout(2800); antes = url; }
  if (rola) { await p.evaluate((y) => scrollTo(0, y * innerHeight), +rola); await p.waitForTimeout(1500); }
  await p.screenshot({ path: `${pasta}/${width}-${String(i).padStart(2, '0')}.png` });
  const passa = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (passa > 0) console.log('ROLA PARA O LADO', u, passa);
}
await b.close();
