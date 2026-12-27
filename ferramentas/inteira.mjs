// Fotografa uma página inteira, rolando para tudo aparecer: node ferramentas/inteira.mjs <pasta> <larg>x<alt> <caminho>...
import { chromium } from 'playwright';
const [pasta, tam, ...urls] = process.argv.slice(2).map((a) => a.replace(/^C:.Program Files.Git/, '')), [width, height] = tam.split('x').map(Number);
const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: { width, height }, isMobile: width < 800, hasTouch: width < 800, reducedMotion: 'reduce' });
p.on('console', (m) => { if (!m.text().includes('preload') && ['error', 'warning'].includes(m.type())) console.log(`[${m.type()}]`, m.text().slice(0, 300)); }); p.on('pageerror', (e) => console.log('[erro]', e.message.slice(0, 400)));
for (const u of urls) {
  await p.goto((process.env.SITE ?? 'http://localhost:4310') + u, { waitUntil: 'load' }); await p.waitForTimeout(500);
  const alto = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < alto; y += height * 0.7) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(120); }
  await p.addStyleTag({ content: '.dock,.cupom,.cookies,nextjs-portal{display:none!important}' }); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300);
  await p.screenshot({ path: `${pasta}/inteira-${width}${u.replace(/[/?=&]/g, '_')}.png`, fullPage: true });
  const x = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); console.log(u, 'altura', alto, x > 0 ? 'ROLA PARA O LADO ' + x : 'ok');
}
await b.close();
