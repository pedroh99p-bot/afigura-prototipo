import { EMPRESA, ENDERECO, PAGINAS, PERGUNTAS } from '@/lib/dados';
export const dynamic = 'force-static';
/** Resumo do site em texto puro para assistentes de IA. O Google ignora; não atrapalha, e sai dos mesmos dados da tela. */
export const GET = () => new Response(`# a.figura

> ${PAGINAS[0].description}

Contato: WhatsApp ${EMPRESA.whatsapp_e164}${EMPRESA.email ? `, ${EMPRESA.email}` : ''}

## Páginas

${PAGINAS.map((p) => `- [${p.h1.replace(/\.$/, '')}](${ENDERECO}${p.url}): ${p.description}`).join('\n')}

## Perguntas

${PERGUNTAS.map((q) => `### ${q.p}\n\n${q.r}`).join('\n\n')}
`, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
