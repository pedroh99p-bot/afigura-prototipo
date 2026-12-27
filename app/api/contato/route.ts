import loja from '@/dados/loja.json';
import produtos from '@/dados/produtos.json';
import { contato, resumo } from '@/lib/crm';
import { compra } from '@/lib/pagar.mjs';
import { corpo, hojeAqui, limite, mesmoSite, quemE } from '@/lib/porta';
import { visitante } from '@/lib/visitante';

const demais = limite(15);
/** Deixou nome e WhatsApp ao montar, ao resgatar o cupom ou ao pedir para empresa: vai para o painel, mesmo que a conversa nunca comece. Responde sempre igual. */
export async function POST(q: Request) {
  const c = mesmoSite(q) && !demais(quemE(q)) ? await corpo(q) : null;
  if (c) {
    const v = await visitante(), feita = c.pedido && typeof c.pedido === 'object' ? compra(produtos, loja.opcional, { ...c.pedido, prazo: c.prazo === 'urgente' ? 'urgente' : 'normal', dia: '' }, hojeAqui()) : null, empresa = c.onde === 'empresas', cupom = c.onde === 'cupom';
    contato({ nome: c.nome, fone: c.fone, onde: empresa ? 'empresas' : cupom ? 'cupom' : 'montar', estilo: feita?.estilo, resumo: feita ? resumo(feita) : empresa ? c.resumo : cupom ? 'Resgatou os 10%' : '', valor: feita && feita.boneco + feita.urgencia, visita: v.nega ? null : c.visita, aceitou: !!v.id });
  }
  return new Response(null, { status: 204 });
}
