import { revalidatePath } from 'next/cache';
import { situacao, registra } from '@/lib/asaas';
import { ajusta, grava, linha } from '@/lib/banco';
import { CODIGOS, type Codigo } from '@/lib/avisa';
import { cliente, confirma, digitos, esquece, esqueceContato, muda, UUID } from '@/lib/crm';
import { alterna, legenda, move, tira } from '@/lib/midias';
import { FASES } from '@/lib/contas';
import { confere, dentro, entra, ligado, sai } from '@/lib/painel';
import { formulario, limite, mesmoSite, quemE } from '@/lib/porta';

// Só a senha errada conta, e só para quem errou: um limite geral deixaria um estranho trancar o dono do lado de fora.
const erros = limite(8, 15 * 60_000);
const vai = (para: string) => new Response(null, { status: 303, headers: { Location: para, 'Cache-Control': 'no-store' } });
const nada = (status: number) => new Response(null, { status });
/** Tudo que muda alguma coisa no painel passa aqui. Origem obrigatória, cookie só do próprio site e sessão conferida. */
export async function POST(q: Request) {
  if (!ligado()) return nada(404);
  if (!q.headers.get('origin') || !mesmoSite(q)) return nada(403);
  const f = await formulario(q, 20_000); if (!f) return nada(400);
  const t = (n: string, max: number) => { const v = f.get(n); return typeof v === 'string' ? v.replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, max) : ''; }, acao = t('acao', 20);
  const dinheiro = (n: string) => { const v = t(n, 12).replace(/[R$\s]/g, ''); return Math.round(Number(v.includes(',') ? v.replace(/\./g, '').replace(',', '.') : v) * 100) / 100; };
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
  if (acao === 'apagar-venda' && UUID.test(ref)) { grava("DELETE FROM pedidos WHERE ref=? AND canal='whatsapp'", ref); return vai('/painel/pedidos?ver=todos'); }
  if (acao === 'conferir' && UUID.test(ref)) { try { muda(ref, (await situacao(ref)).estado); } catch (e) { registra('conferir', e); } return vai(`/painel/pedidos/${ref}`); }
  if (acao === 'cliente' && Number.isSafeInteger(id)) { if (t('nome', 100)) grava('UPDATE clientes SET nome=?, fone=?, nota=?, novidades=CASE WHEN ? THEN novidades END WHERE id=?', t('nome', 100), fone, t('nota', 1000), f.has('novidades') ? 1 : 0, id); return vai(`/painel/clientes/${id}`); }
  if (acao === 'apagar' && Number.isSafeInteger(id)) { esquece(id); return vai('/painel/clientes'); }
  if (acao === 'contato' && Number.isSafeInteger(id)) {
    const estado = t('estado', 10); if (['novo', 'chamado', 'perdido'].includes(estado)) grava("UPDATE contatos SET estado=?, chamado=CASE WHEN ?='chamado' THEN ? ELSE chamado END WHERE id=?", estado, estado, Date.now(), id);
    if (f.has('nota')) grava('UPDATE contatos SET nota=? WHERE id=?', t('nota', 1000), id);
    return vai('/painel/contatos');
  }
  if (acao === 'apagar-contato') { if (fone) esqueceContato(fone); return vai('/painel/contatos'); }
  if (acao === 'gasto') {
    const valor = dinheiro('valor'), dia = Date.parse(`${t('dia', 10)}T03:00:00Z`), fonte = t('fonte', 40).toLowerCase();
    if (!fonte || !(valor > 0 && valor < 1e6) || !(dia > 1.7e12 && dia <= Date.now())) return vai('/painel/trafego?aviso=gasto#gastos');
    grava('INSERT INTO gastos (dia, fonte, campanha, conteudo, valor) VALUES (?,?,?,?,?)', dia, fonte, t('campanha', 80), t('conteudo', 80), valor); return vai('/painel/trafego#gastos');
  }
  if (acao === 'apagar-gasto' && Number.isSafeInteger(id)) { grava('DELETE FROM gastos WHERE id=?', id); return vai('/painel/trafego#gastos'); }
  if (acao === 'codigos') {
    const l = (Object.keys(CODIGOS) as Codigo[]).map((k) => [k, t(k, 30).replace(/\s/g, '').toUpperCase()] as const), ruim = l.find(([k, v]) => v && !CODIGOS[k].test(v));
    if (ruim) return vai(`/painel/trafego?aviso=${ruim[0]}#codigos`);
    for (const [k, v] of l) ajusta(`id_${k}`, v); return vai('/painel/trafego?aviso=salvo#codigos');
  }
  if (acao === 'midia' && UUID.test(ref)) {
    const o = t('o', 10); if (o === 'sobe') move(ref, -1); else if (o === 'desce') move(ref, 1); else if (o === 'mostra') alterna(ref); else if (o === 'tira') tira(ref); else legenda(ref, t('legenda', 60));
    revalidatePath('/'); return vai('/painel/fotos');
  }
  if (acao === 'novo') {
    const total = dinheiro('total'), nome = t('nome', 100), estilo = t('estilo', 12);
    if (!nome || fone.length < 10 || !(total > 0 && total < 1e6)) return vai('/painel/pedidos?ver=todos');
    const repetida = linha<{ ref: string }>("SELECT ref FROM pedidos WHERE canal='whatsapp' AND fone=? AND total=? AND descricao=? AND criado>?", fone, total, t('descricao', 200), Date.now() - 60_000);   // dois cliques no botão
    if (repetida) return vai(`/painel/pedidos/${repetida.ref}`);
    const novo = crypto.randomUUID(), agora = Date.now(), uf = t('uf', 2).toUpperCase(), c = cliente({ nome, email: t('email', 120), fone, cidade: t('cidade', 80), uf });
    // de qual anúncio veio: pelo código que o site põe no fim da mensagem; sem ele, pelo telefone que a pessoa deixou no site
    type Veio = { id: string | null; fonte: string; campanha: string; conteudo: string }; const codigo = t('codigo', 12).toLowerCase().replace(/[^0-9a-f]/g, '');
    const veio = (codigo.length === 6 && linha<Veio>('SELECT CASE WHEN visitante IS NOT NULL THEN id END id, fonte, campanha, conteudo FROM visitas WHERE SUBSTR(id,1,6)=? ORDER BY quando DESC LIMIT 1', codigo)) || linha<Veio>('SELECT visita id, fonte, campanha, conteudo FROM contatos WHERE fone=?', fone);
    grava("INSERT INTO pedidos (ref, cliente, criado, atualizado, pago_em, estado, canal, nome, fone, estilo, descricao, boneco, total, cidade, uf, fonte, campanha, conteudo, visita) VALUES (?,?,?,?,?,'pago','whatsapp',?,?,?,?,?,?,?,?,?,?,?,?)", novo, c, agora, agora, agora, nome, fone, ['toyart', 'caricatura', 'realista'].includes(estilo) ? estilo : '', t('descricao', 200), total, total, t('cidade', 80), uf, veio?.fonte || t('fonte', 40).toLowerCase(), veio?.campanha ?? '', veio?.conteudo ?? '', veio?.id ?? null); confirma(novo);
    return vai(`/painel/pedidos/${novo}`);
  }
  return nada(400);
}
