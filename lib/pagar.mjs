// Regras do pagamento que valem na tela e no servidor. Sem dependência, para poder testar com o node.
import { cabe, ESTILOS, lerEscolha, OCASIOES, porExtenso, preco, PRODUCAO, quem } from './loja.mjs';

/** Só texto e número viram texto. Lista e objeto viram vazio, e a conferência recusa. */
const texto = (t) => (typeof t === 'string' || typeof t === 'number' ? String(t) : '');
export const digitos = (t) => texto(t).replace(/\D/g, '');
// a barra separa os itens na cobrança: com ela no nome (ou sem as aspas), dava para escrever outro modelo no pedido
const limpo = (t, max) => [...texto(t).replace(/[\u0000-\u001f\u007f-\u009f\u200b\u200e\u200f\u2028-\u202e\u2066-\u2069\ufeff<>|¦ǀ∣│┃｜]/g, ' ').replace(/\s+/g, ' ').trim()].slice(0, max).join('');

export function cpfValido(t) {
  const c = digitos(t);
  if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
  return [9, 10].every((n) => { let s = 0; for (let i = 0; i < n; i++) s += +c[i] * (n + 1 - i); return ((s * 10) % 11) % 10 === +c[n]; });
}
export function cartaoValido(t) {
  const n = digitos(t);
  if (n.length < 13 || n.length > 19 || /^0+$/.test(n)) return false;
  return [...n].reverse().reduce((s, d, i) => s + (i % 2 ? (d * 2 > 9 ? d * 2 - 9 : d * 2) : +d), 0) % 10 === 0;
}
/** "12/28" ainda vale? Cartão vale até o último dia do mês. */
export function validadeBoa(t, hoje = new Date()) {
  const d = digitos(t), m = +d.slice(0, 2), a = 2000 + +d.slice(2);
  return d.length === 4 && m >= 1 && m <= 12 && a * 12 + m >= hoje.getFullYear() * 12 + hoje.getMonth() + 1 && a < hoje.getFullYear() + 25;
}
const corta = (d, partes, sinais) => { let r = '', i = 0; partes.forEach((n, k) => { const p = d.slice(i, i + n); if (p) r += (k ? sinais[k - 1] : '') + p; i += n; }); return r; };
export const MASCARA = {
  cpf: (t) => corta(digitos(t).slice(0, 11), [3, 3, 3, 2], ['.', '.', '-']),
  cep: (t) => corta(digitos(t).slice(0, 8), [5, 3], ['-']),
  fone: (t) => { let d = digitos(t); if (d.length > 11 && d.startsWith('55')) d = d.slice(2); d = d.slice(0, 11); return d.length < 3 ? d : `(${d.slice(0, 2)}) ${corta(d.slice(2), d.length > 10 ? [5, 4] : [4, 4], ['-'])}`; },
  numero: (t) => { const d = digitos(t).slice(0, 19); return /^3[47]/.test(d) ? corta(d, [4, 6, 9], [' ', ' ']) : corta(d, [4, 4, 4, 4, 3], [' ', ' ', ' ', ' ']); },
  validade: (t) => { let d = digitos(t); if (d.length === 6 && d.slice(2, 4) === '20') d = d.slice(0, 2) + d.slice(4); return corta(d.slice(0, 4), [2, 2], ['/']); },
  ccv: (t) => digitos(t).slice(0, 4),
};
const nomeCompleto = (t) => limpo(t, 100).split(' ').filter((x) => x.length > 1).length >= 2;
/** Cada campo e a frase que aparece quando ele não serve. */
export const CAMPOS = {
  nome: [nomeCompleto, 'Coloque o nome completo.'],
  cpf: [cpfValido, 'Confira o CPF.'],
  email: [(t) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(texto(t).trim()) && texto(t).length <= 120, 'Confira o e-mail.'],
  fone: [(t) => /^[1-9]{2}9\d{8}$/.test(digitos(t).replace(/^55(?=\d{11}$)/, '')), 'Escreva o celular com DDD.'],
  cep: [(t) => digitos(t).length === 8, 'Confira o CEP.'],
  rua: [(t) => limpo(t, 120).length > 2, 'Escreva a rua.'],
  numero: [(t) => limpo(t, 10).length > 0, 'Falta o número.'],
  bairro: [(t) => limpo(t, 80).length > 1, 'Escreva o bairro.'],
  cidade: [(t) => limpo(t, 80).length > 1, 'Escreva a cidade.'],
};
export const CAMPOS_CARTAO = {
  numero: [cartaoValido, 'Confira o número do cartão.'],
  validade: [(t) => validadeBoa(t), 'Confira a validade.'],
  ccv: [(t) => /^\d{3,4}$/.test(digitos(t)), 'São 3 ou 4 números.'],
  nome: [(t) => limpo(t, 60).length > 4, 'Escreva como está no cartão.'],
  cpf: [cpfValido, 'Confira o CPF do titular.'],
};
/** { campo: frase } só com o que está errado. */
export const erros = (campos, dados) => Object.fromEntries(Object.entries(campos).filter(([k, [ok]]) => !ok(dados?.[k])).map(([k, [, frase]]) => [k, frase]));

const centavos = (n) => Math.round(n * 100) / 100;
/** Desconto do primeiro boneco, em %. Vale no boneco, não no frete. */
export const CUPOM = 10;
export const comCupom = (n) => centavos(n - centavos(n * CUPOM / 100));
/** O preço sai sempre daqui, nunca do que o navegador mandou. O urgente soma a taxa, que não entra no desconto. null = a data não cabe no prazo, ou o pedido não existe. */
export function compra(produtos, loja, { dia = '', prazo = 'normal', ...bruto }, hoje) {
  const e = lerEscolha(new URLSearchParams(Object.entries(bruto).filter(([, v]) => v != null).map(([k, v]) => [k, texto(v)])));
  const boneco = preco(produtos, e.estilo, e.pessoas, e.pets), data = typeof dia === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dia) ? dia : '';
  const urgencia = prazo === 'normal' ? 0 : prazo === 'urgente' ? loja.taxa_urgente ?? null : null;
  if (boneco === null || urgencia === null || (dia && !data) || !cabe(data, prazo, hoje)) return null;
  const frete = loja.frete ?? null, desconto = centavos(boneco * (loja.cupom ?? 0) / 100), total = centavos(boneco - desconto + urgencia + (frete ?? 0));
  return { ...e, nome: limpo(e.nome.replace(/[:"“”]/g, ' '), 24), prazo, dia: data, boneco, urgencia, desconto, frete, envio: loja.envio ?? null, total, parcelas: Math.max(1, loja.parcelas_sem_juros ?? 1) };
}
export const dinheiro = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/\u00a0/g, ' ');
/** O QR Code tem hora para morrer (`vence`, no horário de Brasília, como o Asaas manda). Sem a hora, vale. */
export const pixVenceu = (vence, agora = new Date()) => !!vence && agora.toLocaleString('sv-SE', { timeZone: 'America/Sao_Paulo' }) > (vence.length > 10 ? vence.replace('T', ' ') : `${vence} 23:59:59`);
export const REF = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
/** Número curto que o cliente e a loja usam na conversa. */
export const codigo = (ref) => `AF-${ref.slice(0, 6).toUpperCase()}`;
const linhas = (c) => [`Modelo: ${ESTILOS[c.estilo]}`, `Quem vai: ${quem(c.pessoas, c.pets, c.bicho)}`, `Nome na base: ${c.nome ? `“${c.nome}”` : 'a escolher'}`, ...(c.ocasiao ? [`Ocasião: ${OCASIOES[c.ocasiao]}`] : []), ...(c.prazo === 'urgente' ? [`Prazo: URGENTE, ${PRODUCAO.urgente} de produção`] : []), ...(c.dia ? [`Data desejada: ${porExtenso(c.dia)} de ${c.dia.slice(0, 4)}`] : [])];
/** O que aparece na cobrança, no painel do Asaas. */
export const descricao = (c, ref, cep = '') => [`Pedido ${codigo(ref)}`, ...linhas(c), ...(c.urgencia ? [`Taxa do urgente: ${dinheiro(c.urgencia)}`] : []), ...(c.desconto ? [`Desconto: ${dinheiro(c.desconto)} (primeiro boneco)`] : []), c.frete === null ? 'Frete: à parte' : c.frete ? `Frete: ${dinheiro(c.frete)}${c.envio ? ` (${c.envio})` : ''}` : 'Frete: grátis', ...(cep ? [`CEP: ${MASCARA.cep(cep)}`] : [])].join(' | ').slice(0, 500);
/** Mensagem do cliente depois de pagar: chega com o número do pedido, só falta a foto. */
export const mensagemPago = (c, ref) => ['Oi! Comprei no site e quero personalizar.', '', `Pedido: ${codigo(ref)}`, ...linhas(c), '', 'Vou mandar a foto aqui embaixo.'].join('\n');
export const dadosLimpos = (d) => ({ nome: limpo(d.nome, 100), cpf: digitos(d.cpf), email: texto(d.email).trim().toLowerCase(), fone: digitos(d.fone).replace(/^55(?=\d{11}$)/, ''), cep: digitos(d.cep), rua: limpo(d.rua, 120), numero: limpo(d.numero, 10), complemento: limpo(d.complemento, 80), bairro: limpo(d.bairro, 80), cidade: limpo(d.cidade, 80) });
