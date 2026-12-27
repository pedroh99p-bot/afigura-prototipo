// Conta para o Meta e para o Google o que vale dinheiro: foi pagar, gerou cobrança, pagou, deixou contato. Só roda no servidor.
// Só sai de quem aceitou os cookies (a visita tem número de visitante). Sem código ou sem chave, não faz nada.
import { createHash } from 'node:crypto';
import { ajusta, ajuste, banco, grava, linha, linhas, registraBanco } from './banco';

/** Códigos públicos, colados no painel. As chaves secretas ficam só no servidor: META_CAPI_TOKEN e GA4_API_SECRET. */
export const CODIGOS = { gtm: /^GTM-[A-Z0-9]{4,12}$/, ga4: /^G-[A-Z0-9]{6,14}$/, ads: /^AW-\d{6,14}$/, pixel: /^\d{8,20}$/ };
export type Codigo = keyof typeof CODIGOS;
export const codigoDe = (k: Codigo) => { const v = ajuste(`id_${k}`); return CODIGOS[k].test(v) ? v : ''; };
export const codigos = () => Object.fromEntries((Object.keys(CODIGOS) as Codigo[]).map((k) => [k, codigoDe(k)]).filter(([, v]) => v)) as Partial<Record<Codigo, string>>;
const segredo = (n: 'META_CAPI_TOKEN' | 'GA4_API_SECRET') => process.env[n]?.trim() ?? '';
export const chaves = () => ({ meta: !!segredo('META_CAPI_TOKEN'), google: !!segredo('GA4_API_SECRET'), asaas: (process.env.ASAAS_WEBHOOK_TOKEN?.trim().length ?? 0) >= 32 });

/* ---------- quem é o visitante, para o Meta e para o Google ---------- */
type Marcas = { fbp?: string; fbc?: string; ga?: string; gs?: string; ua?: string };
/** Lê os cookies que o Pixel e o Analytics deixaram. O IP não entra aqui: ele não fica guardado. */
export function marcasDe(q: Request, clique = ''): Marcas {
  const c = Object.fromEntries((q.headers.get('cookie') ?? '').split('; ').map((x) => { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; })), m: Marcas = {}, sessao = `_ga_${codigoDe('ga4').slice(2)}`;
  if (/^fb\.\d\.\d{10,14}\.[\w.-]{1,60}$/.test(c._fbp ?? '')) m.fbp = c._fbp;
  if (/^fb\.\d\.\d{10,14}\.[\w.-]{1,400}$/.test(c._fbc ?? '')) m.fbc = c._fbc; else if (/^fb:[\w.-]{5,400}$/.test(clique)) m.fbc = `fb.1.${Date.now()}.${clique.slice(3)}`;
  m.ga = /^GA\d\.\d\.(\d+\.\d+)$/.exec(c._ga ?? '')?.[1]; m.gs = /^GS\d\.\d+\.s?(\d{9,11})/.exec(c[sessao] ?? '')?.[1];
  m.ua = (q.headers.get('user-agent') ?? '').slice(0, 300) || undefined;
  return JSON.parse(JSON.stringify(m));
}

/* ---------- os eventos ---------- */
const NOMES = { checkout: ['InitiateCheckout', 'begin_checkout'], cobranca: ['AddPaymentInfo', 'add_payment_info'], compra: ['Purchase', 'purchase'], contato: ['Lead', 'generate_lead'] } as const;
type Evento = { tipo: keyof typeof NOMES; chave: string; visita: string | null | undefined; pagina: string; valor?: number; frete?: number | null; item?: [id: string, nome: string]; ip?: string; pessoa?: { email?: string; fone?: string; nome?: string; cidade?: string; uf?: string }; conversa?: boolean };
const SITE = 'https://afigura.com.br', sha = (t: string) => createHash('sha256').update(t).digest('hex'), h = (t?: string) => { const v = t?.trim().toLowerCase(); return v ? [sha(v)] : undefined; };

export function avisa(e: Evento) {
  try {
    if (!e.visita || !banco()) return;
    const v = linha<{ visitante: string | null; marcas: string }>('SELECT visitante, marcas FROM visitas WHERE id=?', e.visita); if (!v?.visitante) return;
    const m = JSON.parse(v.marcas || '{}') as Marcas, [meta, google] = NOMES[e.tipo], pixel = codigoDe('pixel'), agora = Date.now(), p = e.pessoa ?? {}, valor = e.valor ? { currency: 'BRL', value: e.valor } : {};
    if (pixel && segredo('META_CAPI_TOKEN') && (m.ua || e.conversa)) poe('meta', e.chave, { event_name: meta, event_time: Math.floor(agora / 1000), event_id: e.chave, action_source: e.conversa ? 'chat' : 'website', event_source_url: e.conversa ? undefined : SITE + e.pagina,
      user_data: { em: h(p.email), ph: p.fone ? h(`55${p.fone}`) : undefined, fn: h(p.nome?.split(' ')[0]), ct: h(p.cidade?.replace(/\s/g, '')), st: h(p.uf), country: p.fone ? h('br') : undefined, external_id: [sha(v.visitante)], fbp: m.fbp, fbc: m.fbc, client_user_agent: m.ua, client_ip_address: e.ip },
      custom_data: { ...valor, ...(e.item && { content_type: 'product', content_ids: [e.item[0]], content_name: e.item[1] }), ...(e.tipo === 'compra' && { order_id: e.chave.slice(7) }) } });
    if (codigoDe('ga4') && segredo('GA4_API_SECRET') && m.ga) poe('google', e.chave, { client_id: m.ga, timestamp_micros: agora * 1000, consent: { ad_user_data: 'GRANTED', ad_personalization: 'GRANTED' },
      events: [{ name: google, params: { ...valor, session_id: m.gs, engagement_time_msec: 1, ...(e.tipo === 'compra' && { transaction_id: e.chave.slice(7), shipping: e.frete ?? 0 }), ...(e.item && { items: [{ item_id: e.item[0], item_name: e.item[1], price: e.valor, quantity: 1 }] }) } }] });
    void empurra();
  } catch (x) { registraBanco('aviso', x); }
}
/** A mesma venda nunca entra duas vezes, nem se o Asaas repetir o aviso. */
function poe(para: 'meta' | 'google', chave: string, corpo: unknown) {
  const k = `${para}:${chave}`, agora = Date.now();
  if (grava('INSERT OR IGNORE INTO enviados VALUES (?,?)', k, agora)) grava('INSERT OR IGNORE INTO fila (chave, para, corpo, criado, tentar) VALUES (?,?,?,?,?)', k, para, JSON.stringify(corpo), agora, agora);
}

/* ---------- a fila: caiu, tenta de novo por até 3 dias ---------- */
const TESTE = process.env.PUBLICADO === '1' ? '' : process.env.AVISOS_URL ?? '';
async function manda(para: string, corpo: string) {
  const post = (url: string, body: string) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, signal: AbortSignal.timeout(10_000), cache: 'no-store', redirect: 'error' });
  if (para === 'google') return post(`${TESTE || 'https://www.google-analytics.com'}/mp/collect?measurement_id=${codigoDe('ga4')}&api_secret=${encodeURIComponent(segredo('GA4_API_SECRET'))}`, corpo);
  return post(`${TESTE || 'https://graph.facebook.com'}/v27.0/${codigoDe('pixel')}/events`, `{"data":[${corpo}],"access_token":${JSON.stringify(segredo('META_CAPI_TOKEN'))}}`);
}
let rodando = false;
export async function empurra() {
  if (rodando || !banco()) return;
  rodando = true;
  try {
    for (const x of linhas<{ id: number; para: string; corpo: string; criado: number; vezes: number }>('SELECT * FROM fila WHERE tentar<=? ORDER BY id LIMIT 25', Date.now())) {
      let erro = 'sem resposta';
      try { const r = await manda(x.para, x.corpo); erro = r.ok ? '' : `erro ${r.status}`; await r.body?.cancel(); } catch { /* caiu no caminho: o endereço leva chave, então nada vai para o log */ }
      ajusta(`aviso_${x.para}`, JSON.stringify({ quando: Date.now(), erro }));
      if (!erro || Date.now() - x.criado > 3 * 86_400_000) grava('DELETE FROM fila WHERE id=?', x.id);
      else grava('UPDATE fila SET vezes=vezes+1, tentar=? WHERE id=?', Date.now() + Math.min(6 * 3_600_000, 60_000 * 2 ** x.vezes), x.id);
    }
  } catch (e) { registraBanco('fila', e); } finally { rodando = false; }
}
export const ultimoAviso = (para: 'meta' | 'google') => { try { return JSON.parse(ajuste(`aviso_${para}`)) as { quando: number; erro: string }; } catch { return null; } };
const g = globalThis as { filaDaFigura?: NodeJS.Timeout };
g.filaDaFigura ??= setInterval(() => void empurra(), 60_000); g.filaDaFigura.unref?.();
