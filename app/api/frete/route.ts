import loja from '@/dados/loja.json';
import produtos from '@/dados/produtos.json';
import { cota } from '@/lib/frete';
import { compra, digitos } from '@/lib/pagar.mjs';
import { corpo, hojeAqui, limite, mesmoSite, quemE, responde } from '@/lib/porta';

const demais = limite(40);
/** { cep, pedido } → { envios }. envios null = não deu para calcular, o frete fica à parte. */
export async function POST(q: Request) {
  const c = mesmoSite(q) ? await corpo(q) : null, feita = c?.pedido && typeof c.pedido === 'object' ? compra(produtos, loja.opcional, c.pedido, hojeAqui()) : null;
  if (!feita) return responde({ envios: null }, 400);
  if (demais(quemE(q))) return responde({ envios: null }, 429);
  return responde({ envios: await cota(digitos(c.cep), feita) });
}
