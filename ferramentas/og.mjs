// Imagem que aparece quando alguém manda o link no WhatsApp: node ferramentas/og.mjs [pasta] [nome]
// Mostra a oferta inteira: a foto de um lado, o boneco do outro. JPG leve, porque o WhatsApp ignora imagem pesada.
import { chromium } from 'playwright';
import { readFileSync, statSync } from 'node:fs';
const pasta = process.argv[2] ?? 'public/marca', b64 = (f, t) => `data:${t};base64,${readFileSync(f).toString('base64')}`, img = (n) => b64(`public/img/${n}.webp`, 'image/webp');
const BIA = { foto: 'bia-foto-1200', zoom: 1.75, pos: '50% 9%' };
const ARTES = {
  inicio: { ...BIA, fig: 'r-bia-toyart-900', cor: '#A5432B' },
  caricatura: { ...BIA, fig: 'r-bia-caricatura-900', cor: '#59642F' },
  realista: { ...BIA, fig: 'r-bia-realista-900', cor: '#A5432B' },
  pet: { foto: 'pipoca-foto-1200', zoom: 1.25, pos: '50% 30%', fig: 'r-pipoca-900', cor: '#59642F' },
  casal: { foto: 'casal-foto-1200', zoom: 1.5, pos: '50% 12%', fig: 'r-casal-900', cor: '#A5432B' },
  empresas: { foto: 'emp-caixa-1200', zoom: 1, pos: '45% 50%', fig: 'r-empresa-900', cor: '#A5432B', titulo: ['Sua equipe', 'em boneco'] },
  familia: { foto: 'familia-foto-1200', zoom: 1.55, pos: '50% 22%', peca: 'familia-pintada-1200', cor: '#A5432B' },
};
const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const [nome, a] of Object.entries(ARTES)) {
  if (process.argv[3] && process.argv[3] !== nome) continue;
  await p.setContent(`<style>@font-face{font-family:A;src:url(${b64('public/fontes/archivo.woff2', 'font/woff2')});font-weight:100 900;font-stretch:62% 125%}
  *{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;background:#F3E6CF;color:#2B1A0F;font-family:A;font-stretch:125%}
  .bloco{position:absolute;inset:0 0 0 610px;background:${a.cor}}
  h1{position:absolute;left:56px;top:46px;width:1100px;font-size:71px;font-weight:800;line-height:1;letter-spacing:-.02em;white-space:nowrap}h1 b{color:#FFFAF0;position:absolute;left:592px}
  .foto{position:absolute;left:74px;top:158px;width:372px;height:424px;padding:13px;background:#fff;border-radius:16px;rotate:-4deg;box-shadow:0 26px 44px -18px #2b1a0fb0}.foto div{width:100%;height:100%;overflow:hidden;border-radius:7px}.foto img{width:100%;height:100%;object-fit:cover;object-position:${a.pos};transform:scale(${a.zoom});transform-origin:${a.pos}}
  .fig{position:absolute;right:60px;bottom:22px;height:462px;width:490px;object-fit:contain;object-position:50% 100%;filter:drop-shadow(0 18px 16px #1e0c0480)}
  .peca{position:absolute;right:52px;bottom:34px;height:440px;width:500px;object-fit:cover;object-position:50% 86%;border-radius:20px;border:10px solid #fff}
  svg{position:absolute;left:462px;top:300px;width:190px}</style>
  <div class="bloco"></div><h1>${a.titulo?.[0] ?? 'Sua foto'} <b>${a.titulo?.[1] ?? 'vira boneco'}</b></h1><div class="foto"><div><img src="${img(a.foto)}"></div></div>
  ${a.fig ? `<img class="fig" src="${img(a.fig)}">` : `<img class="peca" src="${img(a.peca)}">`}
  <svg viewBox="0 0 190 120"><path d="M6 44h100V8l78 52-78 52V76H6z" fill="#C98B4B" stroke="#FFFAF0" stroke-width="9" stroke-linejoin="round"/></svg>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250);
  const f = `${pasta}/og-${nome}.jpg`; await p.screenshot({ path: f, type: 'jpeg', quality: 84 }); console.log(f, Math.round(statSync(f).size / 1024), 'KB');
}
await b.close();
