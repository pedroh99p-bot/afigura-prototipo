import loja from '@/dados/loja.json';
import produtos from '@/dados/produtos.json';
import { contato, resumo } from '@/lib/crm';
import { guarda, imagensDe } from '@/lib/imagens';
import { compra } from '@/lib/pagar.mjs';
import { corpo, hojeAqui, limite, mesmoSite, quemE, responde } from '@/lib/porta';
import { gera, POR_CONTATO, temPrevia, tipoDe } from '@/lib/previa';
import { visitante } from '@/lib/visitante';

const demais = limite(5, 24 * 3_600_000), entradas = limite(20), JUNTAS = 4; let agora = 0;
const falha = (frase: string, status: number) => responde({ frase }, status);
const CALMA = 'Hoje já saíram muitas prévias. Continue o pedido, e a sua chega no WhatsApp.';
export const GET = () => responde({ liga: temPrevia() });
/** Foto entra, prévia sai. O contato é salvo antes: se a prévia falhar, a loja ainda consegue responder. */
export async function POST(q: Request) {
  if (!q.headers.get('origin') || !mesmoSite(q)) return falha('Recarregue a página e tente de novo.', 403);
  if (!temPrevia()) return falha(CALMA, 503);
  if (entradas(quemE(q))) return falha(CALMA, 429);   // antes de ler a foto e de guardar o contato
  const c = await corpo(q, 2_400_000), foto = typeof c?.foto === 'string' && /^[A-Za-z0-9+/]+={0,2}$/.test(c.foto) ? c.foto : '';
  if (!c || !foto || tipoDe(Buffer.from(foto, 'base64')) !== 'image/jpeg') return falha('Não deu para abrir essa foto. Tente outra.', 400);
  if (c.pode !== true) return falha('Marque que você tem mais de 18 anos e pode usar a foto.', 400);
  const feita = c.pedido && typeof c.pedido === 'object' ? compra(produtos, loja.opcional, { ...c.pedido, prazo: 'normal', dia: '' }, hojeAqui()) : null; if (!feita) return falha('Escolha o modelo de novo.', 400);
  const v = await visitante(), id = contato({ nome: c.nome, fone: c.fone, onde: 'previa', estilo: feita.estilo, resumo: resumo(feita), valor: feita.boneco, visita: v.nega ? null : c.visita, aceitou: !!v.id });
  if (id === null) return falha('Confira o nome e o WhatsApp.', 400);
  const ja = imagensDe(id).filter((x) => x.tipo === 'previa').length;
  if (ja >= POR_CONTATO) return falha('Você já fez as suas prévias. Continue o pedido, e a gente ajusta com você no WhatsApp.', 429);
  if (agora >= JUNTAS) return falha('Tem muita gente fazendo prévia agora. Tente em um minuto.', 503);
  if (demais(quemE(q))) return falha(CALMA, 429);
  agora++;
  try {
    const s = await gera(feita, foto);
    if ('erro' in s) return s.erro === 'foto' ? falha('Essa foto não funcionou. Tente outra, de frente e com luz no rosto.', 422) : falha(s.erro === 'cheio' ? CALMA : 'A prévia não saiu agora. Continue o pedido, e ela chega no WhatsApp.', 503);
    guarda(id, 'foto', feita.estilo, Buffer.from(foto, 'base64')); guarda(id, 'previa', feita.estilo, s.imagem);
    return responde({ imagem: `data:${tipoDe(s.imagem)};base64,${s.imagem.toString('base64')}`, restam: POR_CONTATO - ja - 1 });
  } finally { agora--; }
}
