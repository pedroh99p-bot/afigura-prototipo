import loja from '@/dados/loja.json';
import produtos from '@/dados/produtos.json';
import { anota } from '@/lib/crm';
import { cota } from '@/lib/frete';
import { CAMPOS, compra, digitos, erros, REF } from '@/lib/pagar.mjs';
import { corpo, hojeAqui, limite, mesmoSite, quemE } from '@/lib/porta';
import { visitante } from '@/lib/visitante';

const demais = limite(12);
/** Preencheu a entrega e foi para o pagamento: fica anotado, para a loja ajudar quem parou no meio. Responde sempre igual. */
export async function POST(q: Request) {
  const c = mesmoSite(q) && !demais(quemE(q)) ? await corpo(q) : null, certo = c && typeof c.ref === 'string' && REF.test(c.ref) && c.pedido && typeof c.pedido === 'object' && !Object.keys(erros(CAMPOS, c.dados)).length;
  const semFrete = certo ? compra(produtos, loja.opcional, c.pedido, hojeAqui()) : null;
  if (semFrete) {
    const envio = (await cota(digitos(c.dados.cep), semFrete))?.find((x) => x.id === c.envio), v = await visitante();
    anota({ ref: c.ref, compra: envio ? compra(produtos, { ...loja.opcional, frete: envio.preco, envio: envio.nome }, c.pedido, hojeAqui())! : semFrete, dados: c.dados, estado: 'carrinho', visita: v.nega ? null : c.visita });
  }
  return new Response(null, { status: 204 });
}
