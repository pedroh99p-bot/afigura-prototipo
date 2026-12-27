import loja from '@/dados/loja.json';
import produtos from '@/dados/produtos.json';
import { anota, contato, resumo } from '@/lib/crm';
import { cota } from '@/lib/frete';
import { CAMPOS, compra, CUPOM, digitos, erros, REF } from '@/lib/pagar.mjs';
import { corpo, hojeAqui, limite, mesmoSite, quemE } from '@/lib/porta';
import { visitante } from '@/lib/visitante';

const demais = limite(12);
/** Preencheu a entrega e foi para o pagamento: fica anotado, para a loja ajudar quem parou no meio. Responde sempre igual. */
export async function POST(q: Request) {
  const c = mesmoSite(q) && !demais(quemE(q)) ? await corpo(q) : null, certo = c && typeof c.ref === 'string' && REF.test(c.ref) && c.pedido && typeof c.pedido === 'object' && !Object.keys(erros(CAMPOS, c.dados)).length;
  const regras = { ...loja.opcional, cupom: c?.cupom === true ? CUPOM : 0 }, semFrete = certo ? compra(produtos, regras, c.pedido, hojeAqui()) : null;
  if (semFrete) {
    const envio = (await cota(digitos(c.dados.cep), semFrete))?.find((x) => x.id === c.envio), v = await visitante();
    const feita = envio ? compra(produtos, { ...regras, frete: envio.preco, envio: envio.nome }, c.pedido, hojeAqui())! : semFrete, visita = v.nega ? null : c.visita, aceitou = !!v.id;
    anota({ ref: c.ref, compra: feita, dados: c.dados, estado: 'carrinho', visita, aceitou });
    contato({ ...c.dados, onde: 'pagar', estilo: feita.estilo, resumo: resumo(feita), valor: feita.total, visita, aceitou });
  }
  return new Response(null, { status: 204 });
}
