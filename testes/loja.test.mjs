import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { preco, mensagem, lerEscolha, linkWhats } from '../lib/loja.mjs';
const json = (f) => JSON.parse(readFileSync(new URL(`../dados/${f}.json`, import.meta.url)));
test('preço bate com todos os casos da semente', () => {
  const p = json('produtos');
  for (const c of json('precos-teste').casos) assert.equal(preco(p, c.estilo, c.pessoas, c.pets), c.a_partir_de, JSON.stringify(c));
});
test('mensagem pronta igual ao combinado', () => {
  assert.equal(mensagem({ estilo: 'caricatura', pessoas: 1, pets: 1, nome: 'Davi e Pipoca' }),
    'Oi! Quero um orçamento.\n\nModelo: Caricatura\nQuem vai: 1 pessoa e 1 pet\nNome na base: Davi e Pipoca\n\nVou mandar a foto aqui embaixo.\n\n(Vim pelo site: montar)');
  assert.match(mensagem({ estilo: 'realista', pessoas: 2, pets: 0, nome: ' ' }), /ainda vou escolher/);
});
test('link do WhatsApp', () => {
  const u = new URL(linkWhats('+5521923679482', 'Oi! Prévia & ç'));
  assert.equal(u.pathname, '/5521923679482'); assert.equal(u.searchParams.get('text'), 'Oi! Prévia & ç');
});
test('endereço estragado vira escolha válida', () => {
  const le = (s) => lerEscolha(new URLSearchParams(s));
  assert.deepEqual(le(''), { estilo: 'toyart', pessoas: 1, pets: 0, nome: '' });
  assert.equal(le('estilo=realista&pessoas=0&pets=1').estilo, 'toyart');
  assert.equal(le('estilo=cabecao').estilo, 'caricatura'); assert.equal(le('estilo=toString').estilo, 'toyart');
  assert.deepEqual([le('pessoas=99&pets=-4').pessoas, le('pessoas=99&pets=-4').pets], [4, 0]);
  assert.equal(le('pessoas=0&pets=0').pessoas, 1);
  assert.equal(le('nome=' + 'a'.repeat(80)).nome.length, 24);
});
