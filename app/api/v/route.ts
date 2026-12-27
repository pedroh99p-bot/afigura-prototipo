import { visita } from '@/lib/crm';
import { corpo, limite, mesmoSite, quemE } from '@/lib/porta';
import { visitante } from '@/lib/visitante';

const demais = limite(300), ROBO = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|whatsapp/i;
/** Conta a visita. O IP não é guardado. */
export async function POST(q: Request) {
  const quem = q.headers.get('user-agent') ?? '', c = mesmoSite(q) && quem && !(ROBO.test(quem) && process.env.PUBLICADO === '1') && !demais(quemE(q)) ? await corpo(q) : null;
  if (c) visita(c, (await visitante(true)).id, /ipad|tablet/i.test(quem) ? 'tablet' : /mobi|android/i.test(quem) ? 'celular' : 'computador');
  return new Response(null, { status: 204 });
}
