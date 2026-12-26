// Regra de preço e mensagem do WhatsApp. Sem dependência, para poder testar com o node.
export const ESTILOS = { toyart: 'Toy Art', caricatura: 'Caricatura', realista: 'Realista' };
export function preco(produtos, estilo, pessoas, pets) {
  const e = produtos.estilos.find((x) => x.id === estilo);
  if (!e || pessoas + pets === 0 || pessoas > e.max_pessoas || pets > e.max_pets) return null;
  if (pessoas === 0) return e.so_pet === null ? null : e.so_pet + (pets - 1) * e.pet_junto;
  return e.uma_pessoa + (pessoas > 1 ? e.segunda_pessoa : 0) + Math.max(0, pessoas - 2) * e.pessoa_extra + pets * e.pet_junto;
}
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
export function quem(pessoas, pets) {
  return [pessoas && plural(pessoas, 'pessoa', 'pessoas'), pets && plural(pets, 'pet', 'pets')].filter(Boolean).join(' e ');
}
/** Pedido curto. `linhas` entra na mensagem; `onde` diz de que parte do site a pessoa veio. */
export const pedido = (linhas = [], onde = '') => ['Oi! Quero um orçamento.', ...(linhas.length ? ['', ...linhas] : []), '', 'Vou mandar a foto aqui embaixo.', ...(onde ? ['', `(Vim pelo site: ${onde})`] : [])].join('\n');
export const MENSAGEM_CURTA = pedido();
/** De onde a pessoa veio, quando escolheu a ocasião na página inicial. */
export const OCASIOES = { casamento: 'Casamento', formatura: 'Formatura', avos: 'Para os avós', aniversario: 'Aniversário', pet: 'Doido por pet' };
const linha = (nome, v) => (v?.trim() ? [`${nome}: ${v.trim()}`] : []);
export function mensagem({ estilo, pessoas, pets, nome, quando, cidade, ocasiao, valor }) {
  return pedido([...linha('Ocasião', OCASIOES[ocasiao]), `Modelo: ${ESTILOS[estilo]}`, `Quem vai: ${quem(pessoas, pets)}`, `Nome na base: ${nome.trim() || 'ainda vou escolher'}`, ...linha('Para quando', quando), ...linha('Cidade', cidade), ...linha('Preço no site', valor)], 'montar');
}
/** Pedido de empresa. */
export function proposta({ momento, quantos, itens, quando, empresa, nome }) {
  return ['Oi! Quero uma proposta para empresa.', '', ...linha('Empresa', empresa), ...linha('Contato', nome), ...linha('Momento', momento), ...linha('Quantas pessoas', quantos), `Com: ${itens.join(', ') || 'só o boneco'}`, ...linha('Para quando', quando), '', 'Posso mandar a marca e as fotos por aqui.', '', '(Vim pelo site: empresas)'].join('\n');
}
export const linkWhats = (numero, texto) => `https://wa.me/${numero.replace(/\D/g, '')}?text=${encodeURIComponent(texto)}`;
/** Lê a escolha do endereço e corrige o que não existe. */
export function lerEscolha(q) {
  const n = (v, max, padrao) => { const x = parseInt(v ?? '', 10); return Number.isFinite(x) ? Math.min(max, Math.max(0, x)) : padrao; };
  const pediu = q.get('estilo') === 'cabecao' ? 'caricatura' : q.get('estilo') ?? '';
  let estilo = Object.hasOwn(ESTILOS, pediu) ? pediu : 'toyart';
  let pessoas = n(q.get('pessoas'), 4, 1);
  const pets = n(q.get('pets'), 3, 0);
  if (pessoas + pets === 0) pessoas = 1;
  if (pessoas === 0 && estilo === 'realista') estilo = 'toyart';
  const o = q.get('ocasiao') ?? '';
  return { estilo, pessoas, pets, nome: [...(q.get('nome') ?? '')].slice(0, 24).join(''), ocasiao: Object.hasOwn(OCASIOES, o) ? o : '' };
}
