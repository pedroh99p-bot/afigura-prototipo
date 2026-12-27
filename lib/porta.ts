// Quem pode chamar as rotas do site, e quantas vezes.
// Pelo túnel do Cloudflare todo mundo chega com o IP do túnel; o do cliente vem em cf-connecting-ip.
export const quemE = (q: Request) => q.headers.get('cf-connecting-ip') ?? q.headers.get('x-real-ip') ?? q.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? '127.0.0.1';
export const mesmoSite = (q: Request) => { const o = q.headers.get('origin'); try { return !o || new URL(o).host === q.headers.get('host'); } catch { return false; } };
export const hojeAqui = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));   // o servidor vive em outro fuso
export const responde = (corpo: unknown, status = 200) => Response.json(corpo, { status, headers: { 'Cache-Control': 'no-store' } });
// shortcut: contagem na memória de cada servidor, some quando ele reinicia. Se aparecer robô testando cartão, pôr um limite na frente (proxy do Coolify ou Cloudflare).
export function limite(maximo: number, janela = 10 * 60_000) {
  const vistos = new Map<string, number[]>();
  return (ip: string) => { const agora = Date.now(), l = (vistos.get(ip) ?? []).filter((t) => agora - t < janela); if (vistos.size > 5000) vistos.clear(); l.push(agora); vistos.set(ip, l); return l.length > maximo; };
}
/** Lê o corpo em JSON sem deixar ninguém mandar um texto gigante. */
export async function corpo(q: Request) { const t = await q.text(); try { const c = t.length < 6000 ? JSON.parse(t) : null; return c && typeof c === 'object' ? c : null; } catch { return null; } }
