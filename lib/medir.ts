// Conta visitas. Sem aceite, não grava nada no aparelho: o número da visita vive só nesta aba e some ao fechar.
let id = '';
export const visita = () => (id ||= crypto.randomUUID?.() ?? '');
export const escolha = () => (/(?:^|; )af_c=(sim|nao)/.exec(document.cookie)?.[1] ?? ((navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl ? 'nao' : '')) as 'sim' | 'nao' | '';
export const escolhe = (v: 'sim' | 'nao') => { document.cookie = `af_c=${v}; path=/; max-age=${180 * 86_400}; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}`; };

/** De onde a pessoa veio, pelo link do anúncio ou pelo site anterior. */
const CASAS: [RegExp, string][] = [[/(^|\.)google\./, 'google'], [/(^|\.)bing\.com$/, 'bing'], [/instagram\.com$/, 'instagram'], [/(facebook|fb)\.(com|me)$/, 'facebook'], [/tiktok\.com$/, 'tiktok'], [/(youtube\.com|youtu\.be)$/, 'youtube'], [/pinterest\./, 'pinterest'], [/(whatsapp\.com|wa\.me)$/, 'whatsapp'], [/(chatgpt|openai)\.com$/, 'chatgpt'], [/perplexity\.ai$/, 'perplexity'], [/claude\.ai$/, 'claude'], [/gemini\.google/, 'gemini']];
function origem() {
  const p = new URLSearchParams(busca), u = (n: string) => p.get(`utm_${n}`) ?? '';
  let casa = ''; try { casa = new URL(document.referrer).hostname; } catch { /* veio direto */ }
  if (casa === location.hostname) casa = '';
  const google = p.get('gclid') ?? p.get('gbraid') ?? p.get('wbraid'), meta = p.get('fbclid'), tiktok = p.get('ttclid');
  return { fonte: u('source') || (google ? 'google' : casa ? [...CASAS].reverse().find(([r]) => r.test(casa))?.[1] ?? casa : meta ? 'facebook' : tiktok ? 'tiktok' : 'direto'), meio: u('medium') || (google ? 'anuncio' : casa ? 'link' : ''), campanha: u('campaign'), conteudo: u('content') || u('term'), clique: escolha() === 'sim' ? google ?? meta ?? tiktok ?? '' : '' };
}
let de: ReturnType<typeof origem> | null = null;
const busca = typeof location === 'undefined' ? '' : location.search;   // a troca de página muda o endereço; o anúncio está no primeiro
export function marca(tipo: 'pagina' | 'aceite' | 'dados' | 'cobranca' | 'pago' | 'whats', pagina = '') {
  if (process.env.NEXT_PUBLIC_MEDE !== '1' || !visita()) return;
  if (!de || tipo === 'aceite') de = origem();
  fetch('/api/v', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, tipo, ...(tipo === 'pagina' && { pagina, ...de }), ...(tipo === 'aceite' && { clique: de.clique }) }) }).catch(() => {});
}
