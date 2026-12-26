// O assistente do site. Entende a pergunta por palavras, faz a conta do preço e só responde o que está em dados/. Nada sai do aparelho.
import { ESTILOS, preco, quem } from './loja.mjs';

export const limpa = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9$ ]+/g, ' ').replace(/\s+/g, ' ').trim();
const NUM = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10 };
const numero = (t) => NUM[t] ?? parseInt(t, 10);
const N = `(\\d{1,3}|${Object.keys(NUM).join('|')})`;

/** Acha modelo, pessoas e pets no que a pessoa escreveu. O que não aparece volta null. */
export function acha(texto) {
  const t = limpa(texto);
  const estilo = /\b(toy ?arts?|funkos?|pop|cabecao)\b/.test(t) ? 'toyart' : /\bcaricaturas?\b/.test(t) ? 'caricatura' : /\brealistas?\b/.test(t) ? 'realista' : null;
  const g = t.match(new RegExp(`\\b${N} (pessoas?|adultos?|bonecos?)\\b`)), b = t.match(new RegExp(`\\b${N} (pets?|cachorros?|cachorras?|gatos?|gatas?|caes|cao|dogs?)\\b`));
  const temPet = /\b(pets?|cachorr\w+|gat[oa]s?|gatinh\w+|caes|cao|dogs?)\b/.test(t);
  let pessoas = g ? numero(g[1]) : /\b(casal|noivos|nos dois|namorad[oa]|marido|esposa)\b/.test(t) ? 2 : /\bfamilia\b/.test(t) ? 3 : /\b(eu|mim|minha mae|meu pai|minha avo|meu avo|individual|sozinh[oa])\b/.test(t) ? 1 : null;
  const pets = b ? numero(b[1]) : temPet ? 1 : null;
  if (pets && /\bso (o|a|os|as|meu|minha)? ?(pets?|cachorr\w+|gat[oa]s?)\b/.test(t)) pessoas = 0;
  if (pets && pessoas === null) pessoas = 0;
  return { estilo, pessoas, pets: pets ?? (pessoas === null ? null : 0) };
}

const reais = (n) => `R$ ${n.toLocaleString('pt-BR')}`;
function responderPreco(a, produtos, padrao) {
  const estilo = a.estilo ?? padrao, pessoas = a.pessoas ?? 1, pets = a.pets ?? 0, grupo = quem(pessoas, pets) || '1 pessoa', q = `pessoas=${pessoas}&pets=${pets}`;
  const conta = Object.keys(ESTILOS).filter((id) => !estilo || id === estilo).map((id) => [ESTILOS[id], preco(produtos, id, pessoas, pets)]).filter(([, v]) => v !== null);
  if (!conta.length) return { r: estilo === 'realista' && pessoas === 0 ? 'No realista, o pet vai com uma pessoa junto.' : `Para ${grupo}, a gente orça no WhatsApp.`, acoes: [{ t: 'Falar no WhatsApp', whats: true }] };
  return { r: `Para ${grupo}, a partir de:`, tabela: conta.map(([n, v]) => [n, reais(v)]), acoes: [{ t: 'Montar assim', href: `/criar?${estilo ? `estilo=${estilo}&` : ''}${q}` }] };
}

/** Devolve até duas respostas: [{ r, tabela?, acoes? }]. Sem resposta, oferece o WhatsApp com a pergunta já escrita. */
export function responde(texto, { perguntas, produtos, estilo = null }) {
  const t = limpa(texto);
  if (!t) return [];
  const a = acha(texto), pos = (q) => t.search(new RegExp(q.busca));
  let l = perguntas.map((q) => ({ q, i: pos(q) })).filter((x) => x.i >= 0);
  const tem = (id) => l.some((x) => x.q.id === id), tira = (...ids) => { l = l.filter((x) => !ids.includes(x.q.id)); };
  if (tem('preco')) tira('funko', 'modelos', 'junto', 'nome', 'foto', 'como', ...(tem('desconto') ? ['preco'] : []));
  if (tem('empresa')) tira('nome', 'funko', 'preco');
  if (tem('prazo') || tem('previa') || tem('privacidade')) tira('foto', 'como');
  if (tem('urgente')) tira('prazo', 'presente', 'frete');
  if (tem('previa')) tira('pagamento');
  if (tem('quebrou') || tem('trocas')) tira('pagamento', 'previa');
  if (tem('frete')) tira('nome', 'preco');
  l.sort((x, y) => x.i - y.i);
  if (!l.length && produtos && (a.estilo || a.pessoas !== null)) return [responderPreco(a, produtos, estilo)];
  if (!l.length && /^(oi+|ola|opa|bom dia|boa tarde|boa noite|e ai)\b/.test(t)) return [{ r: 'Oi! Pergunta de preço, tamanho, foto ou prazo.' }];
  if (!l.length && /\b(obrigad[oa]|valeu|vlw)\b/.test(t)) return [{ r: 'Imagina! Quer montar o seu?', acoes: [{ t: 'Montar meu boneco', href: '/criar' }] }];
  if (!l.length) return [{ r: 'Essa eu não sei. Pergunta para a gente no WhatsApp:', acoes: [{ t: 'Levar a pergunta', whats: true, leva: true }] }];
  return l.slice(0, 2).map(({ q }) => q.id === 'preco' && produtos ? responderPreco(a, produtos, estilo)
    : { r: q.r, acoes: q.id === 'urgente' ? [{ t: 'Montar com urgência', href: '/criar?prazo=urgente' }] : q.id === 'prazo' ? [{ t: 'Montar meu boneco', href: '/criar' }] : q.id === 'empresa' ? [{ t: 'Pedir proposta', href: '/empresas' }] : ['humano', 'frete', 'pagamento', 'desconto', 'quebrou', 'trocas', 'presente'].includes(q.id) ? [{ t: 'Falar no WhatsApp', whats: true, leva: q.id !== 'humano' }] : ['como', 'modelos', 'junto'].includes(q.id) ? [{ t: 'Montar meu boneco', href: '/criar' }] : undefined });
}
