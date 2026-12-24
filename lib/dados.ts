import loja from '@/dados/loja.json';
import produtos from '@/dados/produtos.json';
import perguntas from '@/dados/perguntas.json';
import paginas from '@/seo/paginas.json';
import { linkWhats, MENSAGEM_CURTA, pedido } from './loja.mjs';
import { reais } from './modelos';

const o = loja.obrigatorio_para_publicar;
export const EMPRESA = o as { whatsapp_e164: string; dominio: string | null; razao_social: string | null; cnpj_ou_cpf: string | null; endereco: string | null; email: string | null };
export const WHATS = EMPRESA.whatsapp_e164;
export const PRODUTOS = produtos;
/** O dono pediu para mostrar o preço de partida. `precos_confirmados` continua sendo a trava para sair do modo de teste. */
export const MOSTRA_PRECO: boolean = loja.opcional.mostrar_precos;
/** Endereço completo do site. Sem isso o WhatsApp não acha a imagem do link. Na Vercel vem pronto; em casa vale o endereço local. */
const v = process.env, casa = loja.obrigatorio_para_publicar.dominio ?? (v.VERCEL_ENV === 'production' ? v.VERCEL_PROJECT_PRODUCTION_URL : v.VERCEL_BRANCH_URL ?? v.VERCEL_URL);
export const ENDERECO = casa ? `https://${casa}` : 'http://localhost:4311';
/** Só sai do modo de teste (fora do Google) com tudo que é obrigatório preenchido. */
export const PRONTO = Object.values(o).every((v) => v !== null && v !== false);
export const PAGINAS = paginas;
export const pagina = (url: string) => paginas.find((p) => p.url === url)!;
export const WHATS_CURTO = linkWhats(WHATS, MENSAGEM_CURTA);
/** Link do WhatsApp com o pedido escrito e a parte do site de onde a pessoa veio. */
export const zap = (onde: string, ...linhas: string[]) => linkWhats(WHATS, pedido(linhas, onde));

const campos: Record<string, string | null> = {
  preco_toyart: MOSTRA_PRECO ? reais(produtos.estilos[0].uma_pessoa) : null,
  preco_caricatura: MOSTRA_PRECO ? reais(produtos.estilos[1].uma_pessoa) : null,
  preco_realista: MOSTRA_PRECO ? reais(produtos.estilos[2].uma_pessoa) : null,
  prazo_producao: o.prazo_de_producao_dias_uteis as string | null,
};
/** Pergunta com dado que ainda não existe não vai para a tela. */
export const PERGUNTAS = perguntas.perguntas
  .filter((q) => [...q.r.matchAll(/{{(\w+)}}/g)].every((m) => campos[m[1]] != null))
  .map((q) => ({ p: q.p, r: q.r.replace(/{{(\w+)}}/g, (_, c) => String(campos[c])) }));
export const perguntasPor = (...inicio: string[]) => inicio.map((i) => PERGUNTAS.find((q) => q.p.startsWith(i))).filter((q) => !!q);
