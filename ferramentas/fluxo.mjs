// Percorre o caminho da compra no celular e fotografa: node ferramentas/fluxo.mjs <pasta> [porta]
import { chromium } from 'playwright';
const pasta = process.argv[2], porta = process.argv[3] ?? 4310;
const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
p.on('console', (m) => { if (!m.text().includes('preload') && ['error', 'warning'].includes(m.type())) console.log(`[${m.type()}]`, m.text().slice(0, 300)); }); p.on('pageerror', (e) => console.log('[erro]', e.message));
p.on('response', (r) => { if (r.status() >= 400) console.log(r.status(), r.url()); });
let n = 0; const foto = async (nome) => p.screenshot({ path: `${pasta}/fluxo-${String(n++).padStart(2, '0')}-${nome}.png` });
await p.goto(`http://localhost:${porta}/`); await p.waitForTimeout(1800);
await p.tap('.cena .botao'); for (const t of [170, 200, 260, 420, 330, 250]) { await p.waitForTimeout(t); await foto('cortina'); }
await p.waitForTimeout(1500); await foto('passo1');
await p.tap('.estilo:nth-child(2)'); await p.waitForTimeout(500); await foto('troca'); await p.waitForTimeout(1800); await foto('passo2');
await p.tap('.fichas button:nth-child(4)'); await p.waitForTimeout(1900); await foto('so-pet'); console.log('aviso:', await p.textContent('.aviso'));
await p.tap('.fichas button:nth-child(3)'); await p.waitForTimeout(1100); await foto('pintando'); await p.waitForTimeout(1200);
await p.tap('.criar-pe .botao'); await p.waitForTimeout(700); await p.fill('.campo input', 'Família Prado'); await p.waitForTimeout(900); await foto('nome');
console.log('endereço:', p.url()); console.log('link:', decodeURIComponent(await p.getAttribute('.criar-pe .botao', 'href')));
await p.evaluate(() => document.querySelector('.criar-pe .botao').addEventListener('click', (e) => e.preventDefault())); await p.tap('.criar-pe .botao'); await p.waitForTimeout(1300); await foto('depois');
await p.goBack(); await p.waitForTimeout(900); console.log('voltar leva para', new URL(p.url()).pathname); await foto('volta');
await p.tap('.menu-b'); await p.waitForTimeout(900); await foto('menu');
await p.tap('.menu li:nth-child(3) a'); await p.waitForTimeout(2600); console.log('menu leva para', new URL(p.url()).pathname); await foto('casal');
await b.close();
