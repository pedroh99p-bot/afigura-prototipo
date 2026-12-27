import { situacao, registra } from '@/lib/asaas';
import { grava } from '@/lib/banco';
import { cliente, digitos, esquece, muda, UUID } from '@/lib/crm';
import { FASES } from '@/lib/contas';
import { confere, dentro, entra, ligado, sai } from '@/lib/painel';
import { limite, mesmoSite, quemE } from '@/lib/porta';

// Só a senha errada conta, e só para quem errou: um limite geral deixaria um estranho trancar o dono do lado de fora.
const erros = limite(8, 15 * 60_000);
const vai = (para: string) => new Response(null, { status: 303, headers: { Location: para, 'Cache-Control': 'no-store' } });
const nada = (status: number) => new Response(null, { status });
/** Tudo que muda alguma coisa no painel passa aqui. Origem obrigatória, cookie só do próprio site e sessão conferida. */
export async function POST(q: Request) {
  if (!ligado()) return nada(404);
  if (!q.headers.get('origin') || !mesmoSite(q) || !(Number(q.headers.get('content-length')) < 20_000)) return nada(403);
  let f: FormData; try { f = await q.formData(); } catch { return nada(400); }
  const t = (n: string, max: number) => { const v = f.get(n); return typeof v === 'string' ? v.replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, max) : ''; }, acao = t('acao', 20);
  if (acao === 'entrar') {
    const quem = quemE(q);
    if (erros(quem, false)) return vai('/painel/entrar?erro=espera');
    if (!confere(f.get('senha'))) { erros(quem); return vai('/painel/entrar?erro=1'); }
    await entra(); return vai('/painel');
  }
  if (!await dentro()) return vai('/painel/entrar');
  const ref = t('ref', 36), id = Number(t('id', 15)), fone = digitos(t('fone', 20)).replace(/^55(?=\d{10,11}$)/, '').slice(0, 11);
  if (acao === 'sair') { await sai(); return vai('/painel/entrar'); }
  if (acao === 'pedido' && UUID.test(ref)) { const fase = t('fase', 20); if (Object.hasOwn(FASES, fase)) grava('UPDATE pedidos SET fase=?, rastreio=?, nota=? WHERE ref=?', fase, t('rastreio', 40), t('nota', 1000), ref); return vai(`/painel/pedidos/${ref}`); }
  if (acao === 'conferir' && UUID.test(ref)) { try { muda(ref, (await situacao(ref)).estado); } catch (e) { registra('conferir', e); } return vai(`/painel/pedidos/${ref}`); }
  if (acao === 'cliente' && Number.isSafeInteger(id)) { if (t('nome', 100)) grava('UPDATE clientes SET nome=?, fone=?, nota=?, novidades=CASE WHEN ? THEN novidades END WHERE id=?', t('nome', 100), fone, t('nota', 1000), f.has('novidades') ? 1 : 0, id); return vai(`/painel/clientes/${id}`); }
  if (acao === 'apagar' && Number.isSafeInteger(id)) { esquece(id); return vai('/painel/clientes'); }
  if (acao === 'novo') {
    const bruto = t('total', 12).replace(/[R$\s]/g, ''), total = Math.round(Number(bruto.includes(',') ? bruto.replace(/\./g, '').replace(',', '.') : bruto) * 100) / 100, nome = t('nome', 100), estilo = t('estilo', 12);
    if (!nome || fone.length < 10 || !(total > 0 && total < 1e6)) return vai('/painel/pedidos?ver=todos');
    const novo = crypto.randomUUID(), agora = Date.now(), uf = t('uf', 2).toUpperCase(), c = cliente({ nome, email: t('email', 120), fone, cidade: t('cidade', 80), uf });
    grava("INSERT INTO pedidos (ref, cliente, criado, atualizado, pago_em, estado, canal, nome, fone, estilo, descricao, boneco, total, cidade, uf, fonte) VALUES (?,?,?,?,?,'pago','whatsapp',?,?,?,?,?,?,?,?,?)", novo, c, agora, agora, agora, nome, fone, ['toyart', 'caricatura', 'realista'].includes(estilo) ? estilo : '', t('descricao', 200), total, total, t('cidade', 80), uf, t('fonte', 40).toLowerCase());
    return vai(`/painel/pedidos/${novo}`);
  }
  return nada(400);
}
