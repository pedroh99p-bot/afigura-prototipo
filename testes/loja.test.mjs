import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { acha, responde } from '../lib/ajuda.mjs';
import { cartaoValido, compra, cpfValido, descricao, MASCARA, mensagemPago, pixVenceu, validadeBoa } from '../lib/pagar.mjs';
import { cabe, chegaAte, checaDia, diaMinimo, ENTREGA_FOLGA, festas, pedirAte, trava, preco, mensagem, proposta, lerEscolha, linkWhats } from '../lib/loja.mjs';
const json = (f) => JSON.parse(readFileSync(new URL(`../dados/${f}.json`, import.meta.url)));
test('preço bate com todos os casos da semente', () => {
  const p = json('produtos');
  for (const c of json('precos-teste').casos) assert.equal(preco(p, c.estilo, c.pessoas, c.pets), c.a_partir_de, JSON.stringify(c));
});
test('mensagem pronta igual ao combinado', () => {
  assert.equal(mensagem({ estilo: 'caricatura', pessoas: 1, pets: 1, nome: 'Davi e Pipoca' }),
    'Oi! Quero um orçamento.\n\nModelo: Caricatura\nQuem vai: 1 pessoa e 1 pet\nNome na base: Davi e Pipoca\n\n(Vim pelo site: montar)');
  assert.match(mensagem({ estilo: 'realista', pessoas: 2, pets: 0, nome: ' ' }), /ainda vou escolher/);
});
test('link do WhatsApp', () => {
  const u = new URL(linkWhats('+5521923679482', 'Oi! Prévia & ç'));
  assert.equal(u.pathname, '/5521923679482'); assert.equal(u.searchParams.get('text'), 'Oi! Prévia & ç');
});
test('endereço estragado vira escolha válida', () => {
  const le = (s) => lerEscolha(new URLSearchParams(s));
  assert.deepEqual(le(''), { estilo: 'toyart', pessoas: 1, pets: 0, bicho: '', nome: '', ocasiao: '' });
  assert.equal(le('estilo=realista&pessoas=0&pets=1').estilo, 'toyart');
  assert.equal(le('estilo=cabecao').estilo, 'caricatura'); assert.equal(le('estilo=toString').estilo, 'toyart');
  assert.deepEqual([le('pessoas=99&pets=-4').pessoas, le('pessoas=99&pets=-4').pets], [4, 0]);
  assert.equal(le('pessoas=0&pets=0').pessoas, 1);
  assert.deepEqual([le('pessoas=1&pets=1&bicho=Gato').bicho, le('pessoas=1&pets=0&bicho=gato').bicho, le('pets=1&bicho=%3Cb%3E').bicho.includes('<')], ['gato', '', false]);
  assert.match(mensagem({ estilo: 'toyart', pessoas: 1, pets: 1, bicho: 'gato', nome: 'Mia' }), /1 pet \(gato\)/);
  assert.equal(le('nome=' + 'a'.repeat(80)).nome.length, 24);
});

test('mensagem leva ocasião, data, cidade e preço; campo vazio não aparece', () => {
  const m = mensagem({ estilo: 'toyart', pessoas: 2, pets: 0, nome: 'Lia e Theo', prazo: 'urgente', dia: '2027-06-12', cidade: 'Niterói', ocasiao: 'casamento', valor: 'a partir de R$ 299' });
  assert.match(m, /Ocasião: Casamento\nModelo: Toy Art\nQuem vai: 2 pessoas\nNome na base: Lia e Theo\nPrazo: 7 dias de produção \(URGENTE, com taxa de urgência\)\nData desejada: 12\/06\/2027\nCidade: Niterói\nPreço no site: a partir de R\$ 299/);
  assert.equal(lerEscolha(new URLSearchParams('ocasiao=toString')).ocasiao, '');
  assert.equal(proposta({ momento: 'Premiação', quantos: '11 a 30', itens: [], empresa: 'Teste & Cia', nome: '' }), 'Oi! Quero uma proposta para empresa.\n\nEmpresa: Teste & Cia\nMomento: Premiação\nQuantas pessoas: 11 a 30\nCom: só o boneco\n\nPosso mandar a marca e as fotos por aqui.\n\n(Vim pelo site: empresas)');
});
test('prazo: 15 dias úteis no normal, 7 corridos no urgente, na virada do ano também', () => {
  const hoje = new Date(2026, 11, 26, 23, 50), c = (d, p) => checaDia(d, p, hoje);
  assert.deepEqual([diaMinimo('normal', hoje), diaMinimo('urgente', hoje)], ['2027-01-18', '2027-01-02']);
  assert.deepEqual([[2027, 2, 24], [2027, 3, 20], [2028, 3, 3]].map((d) => diaMinimo('normal', new Date(...d))), ['2027-04-15', '2027-05-12', '2028-04-26']);   // sexta santa (26/3/27 e 14/4/28), 21/4 e 1/5
  assert.deepEqual([c('', 'normal'), c('2027-01-25', 'normal'), c('2027-01-18', 'normal'), c('2027-01-17', 'normal'), c('2027-01-02', 'normal'), c('2027-01-01', 'normal')], ['', '', 'justa', 'so-urgente', 'so-urgente', 'cedo']);
  assert.deepEqual([c('2027-01-02', 'urgente'), c('2027-01-18', 'urgente'), c('2027-01-25', 'urgente'), c('2027-01-01', 'urgente'), c('0002-01-01', 'urgente')], ['', '', 'sobra', 'cedo', 'incompleta']);
  assert.deepEqual([cabe('', 'normal', hoje), cabe('2027-01-18', 'normal', hoje), cabe('2027-01-18', 'urgente', hoje), cabe('2027-01-01', 'urgente', hoje)], [true, false, true, false]);
  assert.deepEqual([chegaAte(2, hoje), chegaAte(2, hoje, 'urgente')], ['2027-01-27', '2027-01-05']);   // urgente: 7 dias corridos e mais o envio
  assert.deepEqual([trava('2027-01-17', 'normal', hoje), trava('2027-01-18', 'urgente', hoje), trava('', 'normal', hoje)], [true, false, false]);
  assert.match(mensagem({ estilo: 'toyart', pessoas: 1, pets: 0, nome: 'Bia', prazo: 'normal', dia: '' }), /Nome na base: Bia\nPrazo: 15 a 20 dias úteis de produção\n\n\(Vim/);
});
test('assistente entende quem vai', () => {
  assert.deepEqual(acha('quanto custa um casal com cachorro em caricatura?'), { estilo: 'caricatura', pessoas: 2, pets: 1 });
  assert.deepEqual(acha('só o meu gato'), { estilo: null, pessoas: 0, pets: 1 });
  assert.deepEqual(acha('3 pessoas e dois gatos no Toy Art'), { estilo: 'toyart', pessoas: 3, pets: 2 });
  assert.deepEqual(acha('qual o prazo'), { estilo: null, pessoas: null, pets: null });
});
test('assistente responde o que o site sabe', () => {
  const perguntas = json('perguntas').perguntas, produtos = json('produtos'), p = (t, estilo) => responde(t, { perguntas, produtos, estilo });
  const id = (t) => p(t).map((x) => perguntas.find((q) => q.r === x.r)?.id ?? (x.tabela ? 'conta' : '?'));
  assert.deepEqual(p('Quanto custa?')[0].tabela, [['Toy Art', 'R$ 169'], ['Caricatura', 'R$ 219'], ['Realista', 'R$ 449']]);
  assert.deepEqual(p('preço do casal com um cachorro em caricatura')[0].tabela, [['Caricatura', 'R$ 469']]);
  assert.deepEqual(p('quanto custa?', 'realista')[0].tabela, [['Realista', 'R$ 449']]);
  assert.match(p('quanto fica 9 pessoas')[0].r, /orça no WhatsApp/);
  for (const [t, e] of [['Qual o tamanho?', 'tamanho'], ['quantos cm tem', 'tamanho'], ['Quanto tempo demora?', 'prazo'], ['qual o prazo?', 'prazo'], ['preciso urgente', 'urgente'], ['fica pronto em uma semana?', 'urgente'], ['é um presente de emergência', 'urgente'], ['que foto eu mando', 'foto'], ['vcs guardam minha foto?', 'privacidade'], ['é um funko?', 'funko'], ['aceita pix?', 'pagamento'], ['entrega em Niterói?', 'frete'], ['tem desconto no preço?', 'desconto'], ['fazem brinde para empresa com logo?', 'empresa'], ['veio quebrado', 'quebrou'], ['posso devolver?', 'trocas'], ['vejo antes de pagar?', 'previa'], ['quero falar com um atendente', 'humano'], ['fica parecido?', 'igual'], ['tem nome na base?', 'nome'], ['como funciona', 'como']]) assert.equal(id(t)[0], e, t);
  assert.deepEqual(id('quanto custa e quanto tempo leva?'), ['conta', 'prazo']);
  assert.equal(p('vocês vendem geladeira?')[0].acoes[0].leva, true); assert.deepEqual(p('  ?! '), []);
});
test('pagamento: CPF, cartão e validade', () => {
  assert.deepEqual(['249.715.637-92', '24971563791', '11111111111', ''].map(cpfValido), [true, false, false, false]);
  assert.deepEqual(['4539 6560 4839 2220', '4539656048392221', '347175696623141', '0000000000000000'].map(cartaoValido), [true, false, true, false]);
  const fim = new Date(2026, 11, 31); assert.deepEqual(['12/26', '11/26', '13/27', '01/27'].map((v) => validadeBoa(v, fim)), [true, false, false, true]);
  assert.equal(MASCARA.fone('+55 21 99999-9999'), '(21) 99999-9999');
});
test('compra: preço sai da tabela; urgente soma a taxa; data que não cabe não passa', () => {
  const p = json('produtos'), hoje = new Date(2026, 11, 26), c = (x, l = { frete: null, parcelas_sem_juros: 3 }) => compra(p, l, x, hoje);
  assert.equal(c({ estilo: 'caricatura', pessoas: 2, pets: 1 }).total, 469); assert.equal(c({ estilo: 'toyart', pessoas: 1, pets: 0, total: 1 }).total, 169); assert.equal(c({ pessoas: 1 }, { frete: 29.9 }).total, 198.9);
  assert.deepEqual([c({ prazo: 'urgente' }), c({ prazo: 'x' }), c({ dia: '2027-01-20' }), c({ dia: 'x' }), c({ dia: '2026-01-01' }), c({ prazo: 'urgente', dia: '2027-01-01' }, { taxa_urgente: 50 })], Array(6).fill(null));
  const u = c({ pessoas: 1, prazo: 'urgente', dia: '2027-01-20', taxa_urgente: 1 }, { taxa_urgente: 50, frete: 20, cupom: 10 }); assert.deepEqual([u.boneco, u.urgencia, u.desconto, u.total], [169, 50, 16.9, 222.1]);   // o cupom não mexe na taxa
  const r = '3f9a2c10-0000-4000-8000-000000000000'; assert.match(descricao(u, r), /Prazo: URGENTE, 7 dias de produção .* Taxa do urgente: R\$ 50,00/); assert.match(mensagemPago(u, r), /Prazo: URGENTE/); assert.equal(c({ pessoas: 1 }).urgencia, 0);
  assert.equal(c({ dia: '2027-02-10' }).dia, '2027-02-10');
  const ref = '3f9a2c10-0000-4000-8000-000000000000'; assert.equal(descricao(c({ pessoas: 1, nome: 'Bia\n<b>' }), ref), 'Pedido AF-3F9A2C | Modelo: Toy Art | Quem vai: 1 pessoa | Nome na base: “Bia b” | Frete: à parte');
});
test('o QR Code vence no horário de Brasília', () => {
  const t = new Date('2026-12-28T02:59:00Z');   // 23h59 do dia 27
  assert.deepEqual([pixVenceu('2026-12-27 23:59:59', t), pixVenceu('2026-12-27', t), pixVenceu('2026-12-27 23:58:00', t), pixVenceu('2026-12-27 23:59:59', new Date(+t + 90_000)), pixVenceu(undefined, t)], [false, false, true, true, false]);
});
test('datas de presente: quem pede no último dia recebe a tempo, quem pede depois não', () => {
  const dia = (s) => new Date(...s.split('-').map((n, i) => n - (i === 1)));
  assert.deepEqual(festas(undefined, new Date(2026, 11, 27)).map((f) => f.dia), ['2027-05-09', '2027-06-12', '2027-08-08', '2027-12-25']);
  for (let a = 2027; a < 2040; a++) for (const f of festas(undefined, new Date(a, 0, 2))) {
    const ate = dia(pedirAte(f.dia)); assert.ok(chegaAte(ENTREGA_FOLGA, ate) <= f.dia, f.dia);
    ate.setDate(ate.getDate() + 1); assert.ok(chegaAte(ENTREGA_FOLGA, ate) > f.dia, f.dia);
  }
  assert.equal(festas(['maes'], new Date(2027, 3, 20))[0].ate, '');                 // já passou o prazo normal: só urgente
  assert.equal(festas(['pais'], new Date(2027, 7, 1))[0].dia, '2028-08-13');         // em cima da hora: mostra a do ano seguinte
});
