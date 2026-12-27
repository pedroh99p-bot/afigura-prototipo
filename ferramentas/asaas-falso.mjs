// Asaas de mentira para testar a tela sem conta e sem dinheiro: node ferramentas/asaas-falso.mjs  (porta 4399)
// Também faz o papel do SuperFrete (CEP começando com 0000 finge que ele caiu), do Meta e do Google Analytics (o que chegou aparece em /_log, em `ads`) e do gerador da prévia.
// Cartões do guia do Asaas: 5184019740373151 e 4916561358240741 recusam; 6011665074930565 cai em análise; 347175696623141 aprova, mas a resposta não chega.
import http from 'node:http';
import { readFileSync } from 'node:fs';
const cli = new Map(), pag = [], log = [], ads = [], BONECO = readFileSync('public/img/ref-toyart.jpg').toString('base64'); let previa = 'certa'; let n = 0;
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
http.createServer(async (q, r) => {
  const u = new URL(q.url, 'http://x'), p = u.pathname.replace('/v3', ''), v = (c, s = 200) => { r.writeHead(s, { 'content-type': 'application/json' }); r.end(JSON.stringify(c)); }, erro = (code, description, s = 400) => v({ errors: [{ code, description }] }, s);
  let t = ''; for await (const x of q) t += x; const b = t ? JSON.parse(t) : {};
  if (p === '/_log') return v({ log, pag, ads, cli: [...cli.values()] });
  if (p === '/_zera') { cli.clear(); pag.length = log.length = ads.length = 0; previa = 'certa'; return v({}); }
  if (p.startsWith('/_previa/')) { previa = p.slice(9); return v({}); }
  if (/^\/v27\.0\/\d+\/events$/.test(p)) { ads.push({ para: 'meta', q: u.search, ...b }); return v({ events_received: 1 }); }
  if (p === '/mp/collect') { ads.push({ para: 'ga4', q: u.search, ...b }); r.writeHead(204); return r.end(); }
  if (p === '/v1beta/interactions') { ads.push({ para: 'gemini', chave: !!q.headers['x-goog-api-key'], fotos: JSON.stringify(b).split('"image"').length - 1 }); await new Promise((ok) => setTimeout(ok, 1200)); if (previa === 'cheia') return v({ error: { code: 429 } }, 429); if (previa === 'nega') return v({ steps: [] }); return v({ steps: [{ type: 'model_output', content: [{ type: 'image', mime_type: 'image/jpeg', data: BONECO }] }] }); }
  if (p === '/_paga') { pag.filter((x) => x.billingType === 'PIX' && !x.deleted).forEach((x) => { x.status = 'RECEIVED'; }); return v({}); }
  if (p === '/_aprova') { pag.forEach((x) => { if (x.status === 'AWAITING_RISK_ANALYSIS') x.status = 'CONFIRMED'; }); return v({}); }
  if (p === '/api/v0/calculator') { const { height, width, length, weight } = b.package, cep = b.to.postal_code; if (cep.startsWith('0000')) return v({}, 500); log.push(`frete ${cep} ${height}x${width}x${length} ${weight}kg`); return v([{ id: 2, name: 'SEDEX', price: 41.8, delivery_time: 2, has_error: false }, { id: 1, name: 'PAC', price: 21.9, delivery_time: 6, has_error: false }, { id: 3, name: 'Jadlog', price: 1, delivery_time: 1, has_error: true }]); }
  log.push(`${q.method} ${p}`);
  if (!q.headers.access_token?.startsWith('$aact_')) return erro('invalid_access_token', 'A chave de API fornecida é inválida', 401);
  if (!q.headers['user-agent']) return erro('user_agent_not_found', 'Falta o User-Agent');
  if (p === '/customers' && q.method === 'GET') return v({ data: [...cli.values()].filter((c) => c.externalReference === u.searchParams.get('externalReference')) });
  if (p === '/customers') { if (!b.name || !b.cpfCnpj) return erro('invalid_object', 'O campo CPF ou CNPJ é obrigatório.'); if (b.email?.startsWith('ruim')) return erro('invalid_email', 'O email informado é inválido.'); const c = { id: `cus_${++n}`, ...b }; cli.set(c.id, c); return v(c); }
  if (/^\/customers\/[^/]+\/notifications$/.test(p)) return v({ data: ['PAYMENT_CREATED', 'PAYMENT_RECEIVED', 'PAYMENT_OVERDUE'].map((event, i) => ({ id: `not_${i}`, event })) });
  if (/^\/customers\//.test(p)) { Object.assign(cli.get(p.split('/')[2]), b); return v({}); }
  if (p === '/notifications/batch') { log.push('avisos ' + b.notifications.map((x) => +x.enabled).join('')); return v({}); }
  if (p === '/payments' && q.method === 'GET') return v({ data: pag.filter((x) => x.externalReference === u.searchParams.get('externalReference') && !x.deleted) });
  if (p === '/payments') {
    if (!cli.has(b.customer) || !/^\d{4}-\d\d-\d\d$/.test(b.dueDate) || (!b.value && !(b.totalValue && b.installmentCount > 1)) || (b.value && b.installmentCount)) return erro('invalid_object', 'Cobrança incompleta.');
    const { creditCard: k, creditCardHolderInfo: h, ...resto } = b, novo = (status) => { const x = { id: `pay_${++n}`, status, ...resto, value: b.value ?? b.totalValue / b.installmentCount }; pag.push(x); return x; };
    if (b.billingType === 'PIX') return v(novo('PENDING'));
    if (!k?.number || !k.ccv || k.expiryYear?.length !== 4 || !h?.cpfCnpj || !h.postalCode || !h.addressNumber || !h.phone || !b.remoteIp) return erro('invalid_creditCard', 'Dados do cartão incompletos.');
    await new Promise((ok) => setTimeout(ok, 500));
    if (['5184019740373151', '4916561358240741'].includes(k.number)) return erro('invalid_creditCard', 'Transação não autorizada. Verifique os dados do cartão de crédito e tente novamente.');
    if (k.number === '347175696623141') { novo('CONFIRMED'); return q.socket.destroy(); }
    return v(novo(k.number.startsWith('6011') ? 'AWAITING_RISK_ANALYSIS' : 'CONFIRMED'));
  }
  const id = p.split('/')[2], x = pag.find((y) => y.id === id);
  if (!x) return erro('not_found', '', 404);
  if (p.endsWith('/pixQrCode')) return v({ encodedImage: PNG, payload: `00020126580014br.gov.bcb.pix0136teste-${id}5204000053039865406${x.value}5802BR6304ABCD`, expirationDate: '2027-12-31' });
  if (q.method === 'DELETE') { if (x.status === 'RECEIVED') return erro('invalid_action', 'Cobrança já paga.'); x.deleted = true; return v({ deleted: true }); }
  v(x);
}).listen(+(process.env.PORTA ?? 4399), () => console.log('asaas falso na 4399'));
