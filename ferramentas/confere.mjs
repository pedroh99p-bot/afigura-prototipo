// Confere o site pronto (npm run build && npm start em outra janela): node ferramentas/confere.mjs <pasta>
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const U = process.env.SITE ?? 'http://localhost:4311', pasta = process.argv[2] ?? '.', pags = [...JSON.parse(readFileSync('seo/paginas.json', 'utf8')).map((p) => p.url), '/pagar', '/trocas', '/privacidade'];
const b = await chromium.launch({ channel: 'chrome' }); let ruim = 0; const diz = (...a) => { ruim++; console.log('  PROBLEMA', ...a); };
const vigia = (p) => { p.on('response', (r) => r.status() >= 400 && diz(r.status(), r.url())); p.on('pageerror', (e) => diz('erro', e.message)); p.on('console', (m) => m.type() === 'error' && diz('console', m.text().slice(0, 200))); };
for (const [w, h] of [[360, 640], [390, 844], [768, 1024], [1440, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: w < 800, hasTouch: w < 800 }); vigia(p);
  for (const u of pags) {
    await p.goto(U + u); await p.waitForTimeout(350);
    const r = await p.evaluate(() => { const v = (e) => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return b.width && s.visibility !== 'hidden' && s.display !== 'none' && !e.closest('[inert]'); };
      const presa = [...document.querySelectorAll('main *')].filter((e) => { const s = getComputedStyle(e); return s.overflowX === 'auto' && e.scrollWidth > e.clientWidth && e.scrollHeight > e.clientHeight; }).map((e) => e.className);
      return { presa, lado: document.documentElement.scrollWidth - innerWidth, h1: document.querySelectorAll('h1').length, semAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).length,
        baixo: [...document.querySelectorAll('.botao,button,summary,nav a,.rodape a')].filter((e) => v(e) && e.getBoundingClientRect().height < (innerWidth < 700 ? 48 : 44)).map((e) => e.textContent.trim().slice(0, 20) + ' ' + Math.round(e.getBoundingClientRect().height)),
        miudo: [...document.querySelectorAll('p,li,a,button,span,dt,dd,summary,label')].filter((e) => v(e) && !e.closest('.dock, .passos, .medida') && e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 15).map((e) => e.textContent.slice(0, 20)) }; });
    if (r.presa.length) diz(w, u, 'carrossel prende a rolagem para baixo:', r.presa.join(' | ')); if (r.lado > 0) diz(w, u, 'rola para o lado', r.lado); if (r.h1 !== 1) diz(w, u, 'h1:', r.h1); if (r.semAlt) diz(u, 'imagem sem alt'); if (r.baixo.length) diz(w, u, 'alvo pequeno', [...new Set(r.baixo)].join(' | ')); if (r.miudo.length) diz(w, u, 'letra miúda', [...new Set(r.miudo)].join(' | '));
  } await p.close();
}
console.log(pags.length, 'páginas em 4 tamanhos');
{ // sem JavaScript
  const c = await b.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } }), p = await c.newPage(); await p.goto(U + '/'); await p.screenshot({ path: pasta + '/semjs.png', fullPage: true });
  if (!(await p.isVisible('h1')) || !(await p.isVisible('.card'))) diz('sem JS some conteúdo'); await p.goto(U + '/criar'); if (!(await p.content()).includes('<noscript><p') && !(await p.locator('a[href*="wa.me"]').count())) diz('sem JS não tem WhatsApp'); await c.close(); console.log('sem JavaScript ok');
}
{ // movimento reduzido
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); vigia(p); await p.goto(U + '/'); await p.goto(U + '/criar'); await p.waitForTimeout(300); if (!(await p.isVisible('text=Quem vira boneco?'))) diz('movimento reduzido'); await p.close(); console.log('movimento reduzido ok');
}
{ // teclado: chega no botão principal e troca de página
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); vigia(p); await p.goto(U + '/'); await p.waitForTimeout(800); const ordem = [];
  for (let i = 0; i < 9; i++) { await p.keyboard.press('Tab'); ordem.push(await p.evaluate(() => document.activeElement.textContent.trim().slice(0, 26) || document.activeElement.getAttribute('aria-label'))); }
  console.log('teclado:', ordem.join(' > ')); await p.close();
}
{ // fluidez da abertura com processador 4x mais lento e peso da primeira tela
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), c = await p.context().newCDPSession(p); await c.send('Network.enable'); let peso = 0; const por = {};
  const tipo = new Map(); c.on('Network.responseReceived', (e) => tipo.set(e.requestId, e.type)); c.on('Network.loadingFinished', (e) => { peso += e.encodedDataLength; const t = tipo.get(e.requestId); por[t] = (por[t] ?? 0) + e.encodedDataLength; });
  await c.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await p.goto(U + '/'); await p.waitForTimeout(3500);
  console.log('peso inicial:', Math.round(peso / 1024), 'KB', JSON.stringify(Object.fromEntries(Object.entries(por).map(([k, v]) => [k, Math.round(v / 1024)]))));
  const q = await p.evaluate(() => new Promise((ok) => { const t = []; let a = performance.now(), i = 0; const f = (n) => { t.push(n - a); a = n; scrollTo(0, (i += 14)); i < innerHeight * 4 ? requestAnimationFrame(f) : ok(t.slice(2).sort((x, y) => x - y)); }; requestAnimationFrame(f); }));
  console.log('quadros:', q.length, 'mediana', q[q.length >> 1].toFixed(1), 'ms, p95', q[Math.floor(q.length * .95)].toFixed(1), 'ms, pior', q.at(-1).toFixed(1), 'ms'); await p.close();
}
await b.close(); console.log(ruim ? ruim + ' problema(s)' : 'tudo certo'); process.exit(ruim ? 1 : 0);
