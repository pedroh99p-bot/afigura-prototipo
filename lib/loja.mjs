// Regra de preço e mensagem do WhatsApp. Sem dependência, para poder testar com o node.
export const ESTILOS = { toyart: 'Toy Art', caricatura: 'Caricatura', realista: 'Realista' };
export function preco(produtos, estilo, pessoas, pets) {
  const e = produtos.estilos.find((x) => x.id === estilo);
  if (!e || pessoas + pets === 0 || pessoas > e.max_pessoas || pets > e.max_pets) return null;
  if (pessoas === 0) return e.so_pet === null ? null : e.so_pet + (pets - 1) * e.pet_junto;
  return e.uma_pessoa + (pessoas > 1 ? e.segunda_pessoa : 0) + Math.max(0, pessoas - 2) * e.pessoa_extra + pets * e.pet_junto;
}
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
/** Que bicho vai: 'cachorro', 'gato' ou o que a pessoa escrever, separados por vírgula quando vai mais de um. */
export const lerBicho = (t, pets) => (pets ? [...new Set((typeof t === 'string' ? t : '').split(',').map((x) => [...x.replace(/[^\p{L} -]/gu, '').replace(/\s+/g, ' ').trim().toLowerCase()].slice(0, 20).join('').trim()))].filter(Boolean).slice(0, pets).join(',') : '');
const ENTRE = new Intl.ListFormat('pt-BR');
export function quem(pessoas, pets, bicho = '') {
  const b = lerBicho(bicho, pets);
  return [pessoas && plural(pessoas, 'pessoa', 'pessoas'), pets && plural(pets, 'pet', 'pets') + (b ? ` (${ENTRE.format(b.split(',').map((x) => (x === 'outro' ? 'outro bicho' : x)))})` : '')].filter(Boolean).join(' e ');
}
/** Pedido escrito para o WhatsApp, quando o site está sem o pagamento. `linhas` entra na mensagem; `onde` diz de que parte do site a pessoa veio. */
export const pedido = (linhas = [], onde = '') => ['Oi! Quero um orçamento.', ...(linhas.length ? ['', ...linhas] : []), ...(onde ? ['', `(Vim pelo site: ${onde})`] : [])].join('\n');
/** Botão de WhatsApp espalhado pelo site: só para tirar dúvida. A compra é no site. */
export const duvida = (linhas = [], onde = '') => ['Oi! Tenho uma dúvida.', ...(linhas.length ? ['', ...linhas] : []), ...(onde ? ['', `(Vim pelo site: ${onde})`] : [])].join('\n');
export const MENSAGEM_CURTA = duvida();
/** Definido pelo dono: produção normal de 15 a 20 dias úteis; urgente em 7 dias corridos, com taxa (`taxa_urgente` em dados/loja.json). O texto da tela sai daqui. */
export const PRAZO = { normal: 15, urgente: 7 };
const NORMAL_ATE = 20;
export const PRODUCAO = { normal: `${PRAZO.normal} a ${NORMAL_ATE} dias úteis`, urgente: `${PRAZO.urgente} dias` };
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const maisDias = (n, hoje = new Date()) => iso(new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + n));
const FERIADOS = ['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25'];
/** Sexta-feira santa: dois dias antes da Páscoa. */
function sextaSanta(a) {
  const g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30, i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11));
  const l = i - (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, m = 3 + Math.floor((l + 40) / 44);
  return iso(new Date(a, m - 1, l + 28 - 31 * Math.floor(m / 4) - 2));
}
const util = (d) => d.getDay() % 6 !== 0 && !FERIADOS.includes(iso(d).slice(5)) && iso(d) !== sextaSanta(d.getFullYear());
/** Conta só segunda a sexta, sem os feriados nacionais. */
function maisUteis(n, hoje = new Date()) {
  const d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  while (n > 0) { d.setDate(d.getDate() + 1); if (util(d)) n--; }
  return iso(d);
}
/** Previsão de chegada contando a produção mais longa e os dias úteis do envio. */
export const chegaAte = (dias, hoje = new Date(), prazo = 'normal') => prazo === 'urgente' ? maisUteis(dias, new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + PRAZO.urgente)) : maisUteis(NORMAL_ATE + dias, hoje);
export const diaMinimo = (prazo, hoje) => (prazo === 'urgente' ? maisDias : maisUteis)(PRAZO[prazo], hoje);
const data = (dia, opcoes) => { const [a, m, d] = dia.split('-').map(Number); return new Date(a, m - 1, d).toLocaleDateString('pt-BR', opcoes); };
export const porExtenso = (dia) => data(dia, { day: 'numeric', month: 'long' });
/** '' = pode ir. 'incompleta', 'cedo' e 'so-urgente' travam o envio; 'sobra' avisa que não precisa da taxa; 'justa', que a data cai dentro da produção e precisa de confirmação. */
export function checaDia(dia, prazo, hoje) {
  if (!dia) return '';
  if (dia < '2000') return 'incompleta';
  if (dia < diaMinimo('urgente', hoje)) return 'cedo';
  const folga = dia >= maisUteis(NORMAL_ATE, hoje);
  if (prazo === 'urgente') return folga ? 'sobra' : '';
  return folga ? '' : dia < diaMinimo('normal', hoje) ? 'so-urgente' : 'justa';
}
export const trava = (dia, prazo, hoje) => ['incompleta', 'cedo', 'so-urgente'].includes(checaDia(dia, prazo, hoje));
/** Na compra direta ninguém confere a data antes: só passa a que cabe com certeza no prazo escolhido. */
export const cabe = (dia, prazo, hoje) => ['', 'sobra'].includes(checaDia(dia, prazo, hoje));
/** O n-ésimo domingo do mês. */
const domingo = (a, m, n) => { const d = new Date(a, m - 1, 1); return iso(new Date(a, m - 1, 1 + ((7 - d.getDay()) % 7) + 7 * (n - 1))); };
const FESTAS = { maes: ['Dia das Mães', (a) => domingo(a, 5, 2)], namorados: ['Dia dos Namorados', (a) => `${a}-06-12`], pais: ['Dia dos Pais', (a) => domingo(a, 8, 2)], natal: ['Natal', (a) => `${a}-12-25`] };
export const ENTREGA_FOLGA = 10;
/** Último dia para pedir e receber na data, contando a produção mais longa e uma folga de dias úteis para a entrega. */
export function pedirAte(dia) {
  const [a, m, d] = dia.split('-').map(Number), q = new Date(a, m - 1, d);
  for (let n = NORMAL_ATE + ENTREGA_FOLGA; n > 0; q.setDate(q.getDate() - 1)) if (util(q)) n--;
  return iso(q);
}
/** As próximas datas de presente, da mais perto para a mais longe. Com menos de duas semanas, já mostra a do ano seguinte. */
export function festas(ids = Object.keys(FESTAS), hoje = new Date()) {
  return ids.map((id) => { const [nome, dia] = FESTAS[id], a = hoje.getFullYear(), d = dia(a) < maisDias(14, hoje) ? dia(a + 1) : dia(a), ate = pedirAte(d); return { id, nome, dia: d, ate: ate < iso(hoje) ? '' : ate }; }).sort((x, y) => x.dia.localeCompare(y.dia));
}
const linhasPrazo = (prazo, dia) => [...linha('Prazo', prazo && `${PRODUCAO[prazo]} de produção${prazo === 'urgente' ? ' (URGENTE, com taxa de urgência)' : ''}`), ...linha('Data desejada', dia && data(dia))];
/** De onde a pessoa veio, quando escolheu a ocasião na página inicial. */
export const OCASIOES = { casamento: 'Casamento', formatura: 'Formatura', avos: 'Para os avós', aniversario: 'Aniversário', pet: 'Doido por pet', namorados: 'Namorados', mae: 'Para a mãe', pai: 'Para o pai', homenagem: 'Homenagem ao pet' };
const linha = (nome, v) => (v?.trim() ? [`${nome}: ${v.trim()}`] : []);
export function mensagem({ estilo, pessoas, pets, bicho, nome, prazo, dia, cidade, ocasiao, valor, previa }) {
  return pedido([...linha('Ocasião', OCASIOES[ocasiao]), `Modelo: ${ESTILOS[estilo]}`, `Quem vai: ${quem(pessoas, pets, bicho)}`, `Nome na base: ${nome.trim() || 'ainda vou escolher'}`, ...linhasPrazo(prazo, dia), ...linha('Cidade', cidade), ...linha('Preço no site', valor), ...(previa ? ['Prévia: já fiz no site'] : [])], 'montar');
}
/** Pedido de empresa. */
export function proposta({ momento, quantos, itens, prazo, dia, empresa, nome }) {
  return ['Oi! Quero uma proposta para empresa.', '', ...linha('Empresa', empresa), ...linha('Contato', nome), ...linha('Momento', momento), ...linha('Quantas pessoas', quantos), `Com: ${itens.join(', ') || 'só o boneco'}`, ...linhasPrazo(prazo, dia), '', 'Posso mandar a marca e as fotos por aqui.', '', '(Vim pelo site: empresas)'].join('\n');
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
  return { estilo, pessoas, pets, bicho: lerBicho(q.get('bicho'), pets), nome: [...(q.get('nome') ?? '')].slice(0, 24).join(''), ocasiao: Object.hasOwn(OCASIOES, o) ? o : '' };
}
