import { CONTEUDO } from '@/lib/conteudo';
import { ENDERECO, PAGINAS, PRODUTOS } from '@/lib/dados';
import { fotosDe, PRODUCAO_ATE, PRODUCAO_DE } from '@/lib/ficha';
import { preco } from '@/lib/loja.mjs';
export const dynamic = 'force-static';
const x = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Lista de produtos no formato que Google Merchant Center, Meta, Pinterest e ChatGPT leem. O Google só aceita foto do produto de verdade: cadastrar lá depois da primeira sessão de fotos. */
export const GET = () => new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>a.figura</title><link>${ENDERECO}</link><description>${x(PAGINAS[0].description)}</description>
${PAGINAS.filter((p) => p.produto).map((p) => {
  const c = CONTEUDO[p.url].preco!, [foto, ...mais] = fotosDe(p.url);
  return `<item>${Object.entries({ id: p.url.slice(1), title: p.produto!, description: p.description, link: ENDERECO + p.url, image_link: foto, price: `${preco(PRODUTOS, c[0], c[1], c[2])!.toFixed(2)} BRL`, availability: 'in_stock', condition: 'new', brand: 'a.figura', identifier_exists: 'no', product_type: `Presentes > Bonecos personalizados > ${p.menu}`, min_handling_time: String(PRODUCAO_DE), max_handling_time: String(PRODUCAO_ATE) }).map(([k, v]) => `<g:${k}>${x(v)}</g:${k}>`).join('')}${mais.map((f) => `<g:additional_image_link>${f}</g:additional_image_link>`).join('')}</item>`;
}).join('\n')}
</channel></rss>`, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
