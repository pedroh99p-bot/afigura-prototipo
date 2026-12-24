import loja from '@/dados/loja.json';
import produtos from '@/dados/produtos.json';
import perguntas from '@/dados/perguntas.json';
import paginas from '@/seo/paginas.json';
import { linkWhats, MENSAGEM_CURTA } from './loja.mjs';

const o = loja.obrigatorio_para_publicar;
export const EMPRESA = o as { whatsapp_e164: string; dominio: string | null; razao_social: string | null; cnpj_ou_cpf: string | null; endereco: string | null; email: string | null };
export const WHATS = EMPRESA.whatsapp_e164;
export const PRODUTOS = produtos;
/** Enquanto o dono não confirmar, nenhum preço aparece no site. */
export const MOSTRA_PRECO: boolean = o.precos_confirmados;
/** Só sai do modo de teste (fora do Google) com tudo que é obrigatório preenchido. */
export const PRONTO = Object.values(o).every((v) => v !== null && v !== false);
export const PAGINAS = paginas;
export const pagina = (url: string) => paginas.find((p) => p.url === url)!;
export const WHATS_CURTO = linkWhats(WHATS, MENSAGEM_CURTA);
export const reais = (n: number) => `R$ ${n.toLocaleString('pt-BR')}`;

const campos: Record<string, string | null> = {
  preco_cabecao: MOSTRA_PRECO ? reais(produtos.estilos[0].uma_pessoa) : null,
  preco_realista: MOSTRA_PRECO ? reais(produtos.estilos[1].uma_pessoa) : null,
  prazo_producao: o.prazo_de_producao_dias_uteis as string | null,
};
/** Pergunta com dado que ainda não existe não vai para a tela. */
export const PERGUNTAS = perguntas.perguntas
  .filter((q) => [...q.r.matchAll(/{{(\w+)}}/g)].every((m) => campos[m[1]] != null))
  .map((q) => ({ p: q.p, r: q.r.replace(/{{(\w+)}}/g, (_, c) => String(campos[c])) }));
export const perguntasPor = (...inicio: string[]) => inicio.map((i) => PERGUNTAS.find((q) => q.p.startsWith(i))).filter((q) => !!q);
