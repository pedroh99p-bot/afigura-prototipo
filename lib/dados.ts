import loja from '@/dados/loja.json';
import produtos from '@/dados/produtos.json';
import perguntas from '@/dados/perguntas.json';
import paginas from '@/seo/paginas.json';
import { duvida, linkWhats, MENSAGEM_CURTA, PRODUCAO } from './loja.mjs';
import { conta } from './asaas';
import type { Pergunta } from './ajuda.mjs';
import { desde, reais } from './modelos';

const o = loja.obrigatorio_para_publicar;
export const EMPRESA = o as { whatsapp_e164: string; dominio: string | null; razao_social: string | null; cnpj_ou_cpf: string | null; endereco: string | null; email: string | null };
export const WHATS = EMPRESA.whatsapp_e164;
export const PRODUTOS = produtos;
/** O dono pediu para mostrar o preço de partida. `precos_confirmados` continua sendo a trava para sair do modo de teste. */
export const MOSTRA_PRECO: boolean = loja.opcional.mostrar_precos;
/** Compra direto no site. `pagar_no_site` só vira true depois que a chave do Asaas está no servidor e responde. A chave é lida na hora, nunca na montagem: assim não fica dentro do pacote. Com chave de teste, liga sozinha. */
export const TESTE = !!conta()?.teste, LOJA = loja.opcional, PAGA = MOSTRA_PRECO && ((LOJA.pagar_no_site && !process.env.VERCEL) || TESTE);   // a Vercel não tem a chave: lá o pedido continua no WhatsApp
/** Endereço completo do site. Sem isso o WhatsApp não acha a imagem do link. Na Vercel vem pronto; em casa vale o endereço local. */
const v = process.env, casa = loja.obrigatorio_para_publicar.dominio ?? (v.VERCEL_ENV === 'production' ? v.VERCEL_PROJECT_PRODUCTION_URL : v.VERCEL_BRANCH_URL ?? v.VERCEL_URL ?? (v.PACOTE && 'afigura-prototipo.vercel.app'));   // no Coolify, até ter domínio, a imagem do link vem da Vercel
export const ENDERECO = casa ? `https://${casa}` : 'http://localhost:4311';
/** Só sai do modo de teste (fora do Google) com tudo que é obrigatório preenchido. A cópia da Vercel fica sempre fora: quem aparece é o domínio da loja. */
export const PRONTO = Object.values(o).every((v) => v !== null && v !== false) && !process.env.VERCEL;
export const WHATS_CURTO = linkWhats(WHATS, MENSAGEM_CURTA);
/** Link do WhatsApp com o pedido escrito e a parte do site de onde a pessoa veio. */
export const zap = (onde: string, ...linhas: string[]) => linkWhats(WHATS, duvida(linhas, onde));

const campos: Record<string, string | null> = {
  pagamento: PAGA ? `Aqui no site, com Pix ou cartão de crédito${LOJA.parcelas_sem_juros > 1 ? ` em até ${LOJA.parcelas_sem_juros}x sem juros` : ''}.` : 'A forma de pagamento a gente combina no WhatsApp.',
  prazo_normal: PRODUCAO.normal, prazo_urgente: PRODUCAO.urgente, taxa_urgente: reais(LOJA.taxa_urgente),
  preco_toyart: MOSTRA_PRECO ? reais(produtos.estilos[0].uma_pessoa) : null,
  preco_caricatura: MOSTRA_PRECO ? reais(produtos.estilos[1].uma_pessoa) : null,
  preco_realista: MOSTRA_PRECO ? reais(produtos.estilos[2].uma_pessoa) : null,
  preco_casal: MOSTRA_PRECO ? desde('toyart', 2) : null, preco_familia: MOSTRA_PRECO ? desde('toyart', 3) : null, preco_pet: MOSTRA_PRECO ? desde('toyart', 0, 1) : null,
};
const troca = (t: string) => t.replace(/{{(\w+)}}/g, (_, c) => String(campos[c] ?? 'preço no site'));
export const PAGINAS = (paginas as { url: string; menu: string; title: string; description: string; h1: string; produto?: string; mudou: string }[]).map((p) => ({ ...p, description: troca(p.description) }));
export const pagina = (url: string) => PAGINAS.find((p) => p.url === url)!;
/** Pergunta com dado que ainda não existe não vai para a tela. AJUDA alimenta o assistente; PERGUNTAS, a página. */
export const AJUDA: Pergunta[] = (perguntas.perguntas as Pergunta[])
  .filter((q) => [...q.r.matchAll(/{{(\w+)}}/g)].every((m) => campos[m[1]] != null))
  .map((q) => ({ ...q, r: troca(q.r) }));
export const PERGUNTAS = AJUDA.filter((q) => !q.so_ajuda);
export const perguntasPor = (...ids: string[]) => ids.map((i) => AJUDA.find((q) => q.id === i)).filter((q) => !!q);
