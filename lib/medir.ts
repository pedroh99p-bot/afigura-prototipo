// Conta visitas. Sem aceite, não grava nada no aparelho: o número da visita vive só nesta aba e some ao fechar.
// Google e Meta só carregam para quem aceitou, e nunca na página de pagamento nem no painel.
type Codigos = { gtm?: string; ga4?: string; ads?: string; pixel?: string };
type Fila = ((...a: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue: unknown[]; push: unknown; loaded: boolean; version: string; disablePushState?: boolean };
declare global { interface Window { dataLayer?: unknown[]; fbq?: Fila; _fbq?: Fila } }

let id = '';
export const visita = () => (id ||= crypto.randomUUID?.() ?? '');
export const escolha = () => (/(?:^|; )af_c=(sim|nao)/.exec(document.cookie)?.[1] ?? ((navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl ? 'nao' : '')) as 'sim' | 'nao' | '';
export const escolhe = (v: 'sim' | 'nao') => {
  document.cookie = `af_c=${v}; path=/; max-age=${180 * 86_400}; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}`;
  if (v === 'sim') return;
  // mudou de ideia: apaga o que o Google e o Meta deixaram e recarrega sem eles
  const casa = location.hostname.split('.').slice(-2).join('.'), nomes = document.cookie.split('; ').map((c) => c.split('=')[0]).filter((n) => /^(_ga|_gid|_gcl|_fbp|_fbc)/.test(n));
  nomes.forEach((n) => ['', `; domain=.${casa}`, `; domain=${location.hostname}`].forEach((d) => { document.cookie = `${n}=; path=/; max-age=0${d}`; }));
  if (codigos) location.reload();
};

/** De onde a pessoa veio, pelo link do anúncio ou pelo site anterior. */
const CASAS: [RegExp, string][] = [[/(^|\.)google\./, 'google'], [/(^|\.)bing\.com$/, 'bing'], [/instagram\.com$/, 'instagram'], [/(facebook|fb)\.(com|me)$/, 'facebook'], [/tiktok\.com$/, 'tiktok'], [/(youtube\.com|youtu\.be)$/, 'youtube'], [/pinterest\./, 'pinterest'], [/(whatsapp\.com|wa\.me)$/, 'whatsapp'], [/(chatgpt|openai)\.com$/, 'chatgpt'], [/perplexity\.ai$/, 'perplexity'], [/claude\.ai$/, 'claude'], [/gemini\.google/, 'gemini']];
function origem() {
  const p = new URLSearchParams(busca), u = (n: string) => p.get(`utm_${n}`) ?? '';
  let casa = ''; try { casa = new URL(document.referrer).hostname; } catch { /* veio direto */ }
  if (casa === location.hostname) casa = '';
  const google = p.get('gclid') ?? p.get('gbraid') ?? p.get('wbraid'), meta = p.get('fbclid'), tiktok = p.get('ttclid');
  return { fonte: u('source') || (google ? 'google' : casa ? [...CASAS].reverse().find(([r]) => r.test(casa))?.[1] ?? casa : meta ? 'facebook' : tiktok ? 'tiktok' : 'direto'), meio: u('medium') || (google ? 'anuncio' : casa ? 'link' : ''), campanha: u('campaign'), conteudo: u('content') || u('term'), clique: escolha() !== 'sim' ? '' : google ? `g:${google}` : meta ? `fb:${meta}` : tiktok ? `tt:${tiktok}` : '' };
}
const MEDE = process.env.NEXT_PUBLIC_MEDE === '1';
let de: ReturnType<typeof origem> | null = null;
const busca = typeof location === 'undefined' ? '' : location.search;   // a troca de página muda o endereço; o anúncio está no primeiro
/* Ir para o pagamento carrega a página inteira. A visita continua a mesma: o número vai no fim do endereço (depois do #, que não chega a servidor nenhum) e sai de lá na hora. Nada fica no aparelho. */
const VEIO = /^#v=([0-9a-f-]{36})$/;
if (typeof location !== 'undefined') id = VEIO.exec(location.hash)?.[1] ?? '';
export const leva = (href: string) => (MEDE && id ? `${href.split('#')[0]}#v=${id}` : href);
export const limpaEndereco = () => { if (VEIO.test(location.hash)) history.replaceState(history.state, '', location.pathname + location.search); };

export function marca(tipo: 'pagina' | 'aceite' | 'dados' | 'cobranca' | 'pago' | 'whats', pagina = '') {
  if (!MEDE || !visita()) return;
  if (!de || tipo === 'aceite') { const antes = de; de = origem(); if (antes) de = { ...antes, clique: de.clique || antes.clique }; }
  fetch('/api/v', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, tipo, ...(tipo === 'pagina' && { pagina, ...de }), ...(tipo === 'aceite' && { clique: de.clique }) }) })
    .then(async (r) => { if (r.status === 200) liga(await r.json()); }).catch(() => {});
  if (tipo === 'pagina' && codigos) passou();
}

/* ---------- Google e Meta ---------- */
let codigos: Codigos | null = null;
const espera: [Nome, Item?][] = [];
const gtag = function () { (window.dataLayer ??= []).push(arguments); } as (...a: unknown[]) => void;   // o Google lê o objeto arguments, não uma lista
const poe = (src: string) => { const s = document.createElement('script'); s.async = true; s.src = src; document.head.append(s); };
function liga(c: Codigos) {
  if (codigos || escolha() !== 'sim' || /^\/(pagar|painel)/.test(location.pathname) || !Object.keys(c).length) return;
  codigos = c;
  gtag('consent', 'default', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' });
  if (c.gtm) { window.dataLayer!.push({ 'gtm.start': Date.now(), event: 'gtm.js' }); poe(`https://www.googletagmanager.com/gtm.js?id=${c.gtm}`); }   // com o Tag Manager, quem cuida do resto é ele
  else {
    const g = [c.ga4, c.ads].filter(Boolean) as string[];
    if (g.length) { gtag('js', new Date()); g.forEach((x) => gtag('config', x)); poe(`https://www.googletagmanager.com/gtag/js?id=${g[0]}`); }
    if (c.pixel) {
      const f = window.fbq = window._fbq = Object.assign((...a: unknown[]) => { if (f.callMethod) f.callMethod(...a); else f.queue.push(a); }, { queue: [], loaded: true, version: '2.0', push: null, disablePushState: true }) as Fila; f.push = f;
      f('init', c.pixel); poe('https://connect.facebook.net/en_US/fbevents.js');
    }
  }
  passou(); espera.splice(0).forEach(([n, i]) => evento(n, i));
}
const passou = () => { window.fbq?.('track', 'PageView'); if (codigos?.gtm) window.dataLayer!.push({ event: 'pagina', pagina: location.pathname }); };
const NOMES = { ver: ['view_item', 'ViewContent'], montar: ['montar', 'CustomizeProduct'], whats: ['whatsapp', 'Contact'] } as const;
type Nome = keyof typeof NOMES;
type Item = { id: string; nome: string; valor?: number };
/** O que vale contar para o anúncio e só o navegador vê. Pagamento e contato saem do servidor. */
export function evento(n: Nome, i?: Item) {
  if (!MEDE || escolha() === 'nao') return;
  if (!codigos) { if (espera.length < 20) espera.push([n, i]); return; }
  const [google, meta] = NOMES[n], preco = i?.valor ? { currency: 'BRL', value: i.valor } : {}, itens = i ? { items: [{ item_id: i.id, item_name: i.nome, price: i.valor, quantity: 1 }] } : {};
  if (codigos.gtm) window.dataLayer!.push({ ecommerce: null }, { event: google, ecommerce: { ...preco, ...itens } });
  else if (codigos.ga4 || codigos.ads) gtag('event', google, { ...preco, ...itens });
  window.fbq?.('track', meta, i ? { ...preco, content_type: 'product', content_ids: [i.id], content_name: i.nome } : {});
}
/** Seis letras que ligam a conversa ao anúncio: vão no fim da mensagem do WhatsApp. Quem recusou os cookies não leva. */
export function comCodigo(link: string) {
  if (!MEDE || escolha() === 'nao' || !visita()) return link;
  const u = new URL(link), t = u.searchParams.get('text') ?? '';
  if (!t || /Código: [0-9A-F]{6}$/.test(t)) return link;
  return `${u.origin}${u.pathname}?text=${encodeURIComponent(`${t}\nCódigo: ${id.slice(0, 6).toUpperCase()}`)}`;
}
