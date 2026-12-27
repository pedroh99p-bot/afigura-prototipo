import test from 'node:test';
import assert from 'node:assert/strict';
import { corpo, limite, quemE } from '../lib/porta.ts';
import { CAMPOS, CAMPOS_CARTAO, compra, descricao, digitos, erros } from '../lib/pagar.mjs';
import { readFileSync } from 'node:fs';
const vem = (h) => quemE(new Request('http://x', { headers: h }));
const manda = (body) => new Request('http://x', { method: 'POST', body, duplex: 'half' });
test('IP: só entra o que é IP de verdade', () => {
  assert.equal(vem({ 'cf-connecting-ip': '1.2.3.4', 'x-real-ip': '9.9.9.9' }), '1.2.3.4'); assert.equal(vem({ 'cf-connecting-ip': 'x'.repeat(9000), 'x-real-ip': '9.9.9.9' }), '9.9.9.9');
  assert.equal(vem({ 'x-forwarded-for': '2804::1, 10.0.0.1' }), '2804::1'); assert.equal(vem({}), '127.0.0.1');
});
test('limite: conta por casa no IPv6, não esquece ninguém quando enche e volta depois da janela', (t) => {
  t.mock.timers.enable({ apis: ['Date'] }); const d = limite(2, 1000);
  assert.deepEqual(['2804:14d:1:2::1', '2804:14d:1:2:aaaa::9', '2804:014d:1:2:b:c:d:e', '2804:14d:1:3::1'].map((x) => d(x)), [false, false, true, false]);
  assert.deepEqual([d('::1'), d('0:0:0:0:5::1'), d('::'), d('::ffff:1.2.3.4')], [false, false, true, false]);
  for (let i = 0; i < 4000; i++) d(`10.${i >> 8}.${i & 255}.1`); assert.equal(d('2804:14d:1:2::7'), true);
  t.mock.timers.tick(1001); assert.equal(d('2804:14d:1:2::7'), false); assert.equal(d('7.7.7.7', false), false); assert.deepEqual([d('7.7.7.7'), d('7.7.7.7'), d('7.7.7.7', false)], [false, false, true]);
});
test('corpo: larga o gigante no começo e o lento em 10 segundos', async (t) => {
  assert.deepEqual(await corpo(manda('{"a":"ção"}')), { a: 'ção' }); assert.equal(await corpo(manda('{')), null); assert.equal(await corpo(manda('5')), null);
  let n = 0; assert.equal(await corpo(manda(new ReadableStream({ pull(c) { n++; c.enqueue(new Uint8Array(4000).fill(32)); } }))), null); assert.ok(n < 8, `leu ${n} pedaços`);
  t.mock.timers.enable({ apis: ['setTimeout'] }); const lento = corpo(manda(new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode('{"a":')); } }))); t.mock.timers.tick(10_000); assert.equal(await lento, null);
});
test('nome na base não escreve outro item no pedido', () => {
  const p = JSON.parse(readFileSync(new URL('../dados/produtos.json', import.meta.url))), c = (x) => compra(p, { frete: 20, envio: 'PAC' }, x, new Date(2026, 11, 26));
  for (const barra of ['|', '｜', '│', '\u202e|']) assert.equal(descricao(c({ nome: `Lia${barra} Modelo: Realista` }), '3f9a2c10', '24020000').split(' | ').filter((x) => /^Modelo/.test(x)).join(), 'Modelo: Toy Art');
  assert.match(descricao(c({ nome: 'A”: Modelo: Realista' }), '3f9a2c10'), /Nome na base: “A Modelo Realista” \|/);
  assert.match(descricao(c({ nome: 'Lia' }), '3f9a2c10', '24020000'), /Frete: R\$ 20,00 \(PAC\) \| CEP: 24020-000$/); assert.equal(c({ dia: ['2027-02-10'] }), null);
});
test('valor torto vira campo errado, nunca erro no servidor', () => {
  const p = JSON.parse(readFileSync(new URL('../dados/produtos.json', import.meta.url)));
  for (const x of [{ toString: 1, valueOf: 1 }, ['24971563792'], true, null]) {
    for (const campos of [CAMPOS, CAMPOS_CARTAO]) assert.equal(Object.keys(erros(campos, Object.fromEntries(Object.keys(campos).map((k) => [k, x])))).length, Object.keys(campos).length);
    assert.equal(digitos(x), ''); assert.equal(compra(p, {}, { nome: x, estilo: x, pessoas: x }, new Date()).total, 169);
  }
});
