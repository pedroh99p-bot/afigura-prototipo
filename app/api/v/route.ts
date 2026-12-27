import { codigos, marcasDe } from '@/lib/avisa';
import { visita } from '@/lib/crm';
import { dentro } from '@/lib/painel';
import { corpo, limite, mesmoSite, quemE, responde } from '@/lib/porta';
import { visitante } from '@/lib/visitante';

const demais = limite(300), novas = limite(60), ROBO = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|whatsapp/i;
/** Conta a visita. O IP não é guardado. Para quem aceitou, devolve os códigos do Google e do Meta; o dono, com o painel aberto, não conta e não recebe. */
export async function POST(q: Request) {
  const quem = q.headers.get('user-agent') ?? '', c = mesmoSite(q) && quem && !(ROBO.test(quem) && process.env.PUBLICADO === '1') && !demais(quemE(q)) ? await corpo(q) : null;
  if (!c || await dentro()) return new Response(null, { status: 204 });
  const { id } = await visitante(true), ip = quemE(q);
  visita(c, id, /ipad|tablet/i.test(quem) ? 'tablet' : /mobi|android/i.test(quem) ? 'celular' : 'computador', () => novas(ip), id ? marcasDe(q, typeof c.clique === 'string' ? c.clique : '') : {}, ip);
  return id && (c.tipo === 'pagina' || c.tipo === 'aceite') ? responde(codigos()) : new Response(null, { status: 204 });
}
