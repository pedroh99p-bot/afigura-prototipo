import { UUID } from '@/lib/crm';
import { le } from '@/lib/imagens';
import { dentro } from '@/lib/painel';
/** Foto de cliente: só abre com o painel aberto, e o navegador não guarda cópia. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, dado = await dentro() && UUID.test(id) ? le(id) : null;
  return dado ? new Response(new Uint8Array(dado), { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } }) : new Response(null, { status: 404 });
}
