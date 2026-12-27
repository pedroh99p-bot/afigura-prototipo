import { isIP } from 'node:net';
// Quem pode chamar as rotas do site, e quantas vezes.
// Pelo túnel do Cloudflare todo mundo chega com o IP do túnel; o do cliente vem em cf-connecting-ip.
// Quem fala direto com o servidor, sem passar pelo Cloudflare, consegue inventar esse número: por isso o que custa caro também tem um teto que não olha o IP.
export const quemE = (q: Request) => ['cf-connecting-ip', 'x-real-ip', 'x-forwarded-for'].map((h) => q.headers.get(h)?.split(',')[0].trim() ?? '').find((x) => isIP(x)) ?? '127.0.0.1';
/** Em IPv6 uma casa só tem bilhões de endereços: o que identifica a casa é a primeira metade. */
function rede(ip: string) {
  if (!ip.includes(':') || ip.includes('.')) return ip;
  const [a, b] = ip.split('::').map((x) => x.split(':').filter(Boolean));
  return [...a, ...Array(b ? Math.max(0, 8 - a.length - b.length) : 0).fill('0'), ...(b ?? [])].slice(0, 4).map((x) => parseInt(x, 16).toString(16)).join(':');
}
export const mesmoSite = (q: Request) => { const o = q.headers.get('origin'); try { return !o || new URL(o).host === q.headers.get('host'); } catch { return false; } };
export const hojeAqui = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));   // o servidor vive em outro fuso
export const responde = (corpo: unknown, status = 200) => Response.json(corpo, { status, headers: { 'Cache-Control': 'no-store' } });
/** Diz se já passou do máximo; se não passou, conta mais um (conta = false só olha). */
// shortcut: contagem na memória de cada servidor, some quando ele reinicia. Se aparecer robô com muitos IPs, pôr um limite na frente (Cloudflare).
export function limite(maximo: number, janela = 10 * 60_000) {
  const vistos = new Map<string, number[]>();
  return (ip: string, conta = true) => {
    const k = rede(ip), agora = Date.now(), l = (vistos.get(k) ?? []).filter((t) => agora - t < janela), cheio = l.length >= maximo;
    if (conta && !cheio) l.push(agora);
    vistos.delete(k); if (l.length) vistos.set(k, l);
    if (vistos.size > 5000) vistos.delete(vistos.keys().next().value!);   // sai só quem está parado há mais tempo
    return cheio;
  };
}
/** Lê o corpo e larga no meio se for grande ou lento demais. Não acredita no tamanho que quem manda diz ter: sem ele, o servidor engoliria tudo. */
async function bytes(q: Request, maximo: number, ms: number) {
  const l = q.body?.getReader(), partes: Uint8Array[] = []; let n = 0, largou = !l; const larga = () => { largou = true; l?.cancel().catch(() => {}); }, relogio = setTimeout(larga, ms);
  try { for (let p; !largou && !(p = await l!.read()).done;) { if ((n += p.value.length) > maximo) larga(); else partes.push(p.value); } return largou ? null : Buffer.concat(partes); }
  catch { return null; } finally { clearTimeout(relogio); }
}
export async function corpo(q: Request, maximo = 8000) {
  const b = await bytes(q, maximo, maximo > 8000 ? 30_000 : 10_000); if (!b) return null;
  try { const c = JSON.parse(b.toString()); return c && typeof c === 'object' ? c : null; } catch { return null; }
}
export async function formulario(q: Request, maximo: number, ms = 10_000) {
  const b = await bytes(q, maximo, ms); if (!b) return null;
  try { return await new Response(b, { headers: { 'Content-Type': q.headers.get('content-type') ?? '' } }).formData(); } catch { return null; }
}
