import { contatos, quando, reais, type Contato } from '@/lib/contas';
import { imagensDe } from '@/lib/imagens';
import { ESTILOS, linkWhats } from '@/lib/loja.mjs';
import { Busca, Casca, texto, Vazio, type Busca_ } from '../pecas';
import { Chama } from './Chama';

const SELO: Record<string, string> = { novo: 'Novo', chamado: 'Já chamado', perdido: 'Sem interesse' };
/** A mensagem vai pronta e dá para mudar antes de enviar. */
function recado(c: Contato, previa: boolean) {
  const oi = `Oi, ${c.nome.split(' ')[0]}! Aqui é da a.figura.`, modelo = ESTILOS[c.estilo as keyof typeof ESTILOS];
  if (c.comprou) return oi;
  if (c.onde === 'empresas') return `${oi} Vi que você começou um pedido para a sua empresa. Quer que eu monte a proposta com você?`;
  if (c.onde === 'cupom') return `${oi} Seus 10% do primeiro pedido estão guardados. Quer que eu te ajude a montar o boneco?`;
  return `${oi} Vi que você começou a montar um boneco${modelo ? ` ${modelo}` : ''}${previa ? ' e viu a prévia' : ''}. Quer que eu te ajude a terminar?`;
}
function Ficha({ c }: { c: Contato }) {
  const im = imagensDe(c.id), fone = c.fone.replace(/^(\d\d)(\d{4,5})(\d{4})$/, '($1) $2-$3'), selo = c.comprou ? 'Comprou' : SELO[c.estado] ?? c.estado;
  return <article className="cartao lead"><div className="lead-t"><h2>{c.nome}</h2><span className={`selo-p ${c.comprou ? 'pago' : c.estado === 'perdido' ? 'nada' : ''}`}>{selo}</span></div>
    <p><b>{c.resumo || 'Não chegou a montar'}</b>{c.valor ? ` · ${reais(c.valor)}` : ''}</p>
    <p className="nota-p">{fone} · {quando(c.atualizado, true)}{c.fonte && ` · veio de ${[c.fonte, c.campanha, c.conteudo].filter(Boolean).join(' / ')}`}{c.chamado ? ` · chamado em ${quando(c.chamado, true)}` : ''}</p>
    {im.length > 0 && <p className="lead-f">{im.slice(0, 6).map((x) => <a key={x.id} href={`/painel/foto/${x.id}`} target="_blank" rel="noopener"><img src={`/painel/foto/${x.id}`} alt={x.tipo === 'foto' ? 'Foto enviada' : 'Prévia'} width="96" height="120" loading="lazy" /><small>{x.tipo === 'foto' ? 'Foto' : 'Prévia'}</small></a>)}</p>}
    <div className="botoes"><Chama id={c.id} href={linkWhats(`+55${c.fone}`, recado(c, im.some((x) => x.tipo === 'previa')))} />
      <form method="post" action="/painel/acao"><input type="hidden" name="acao" value="contato" /><input type="hidden" name="id" value={c.id} />{!c.comprou && (c.estado === 'perdido' ? <button className="bt" name="estado" value="novo">Voltar para a lista</button> : <button className="bt" name="estado" value="perdido">Sem interesse</button>)}</form></div>
    <details><summary>Anotar ou apagar</summary><form method="post" action="/painel/acao" className="campos"><input type="hidden" name="id" value={c.id} /><label className="toda">Anotação<textarea name="nota" rows={2} maxLength={1000} defaultValue={c.nota} /></label><button className="bt cheio" name="acao" value="contato">Guardar</button></form>
      <form method="post" action="/painel/acao"><input type="hidden" name="fone" value={c.fone} /><button className="bt perigo" name="acao" value="apagar-contato">Apagar contato e fotos</button></form></details></article>;
}
export default async function Contatos({ searchParams }: { searchParams: Busca_ }) {
  const p = await searchParams, ver = texto(p.ver) || 'novos', busca = texto(p.busca);
  return Casca({ aqui: '/painel/contatos', titulo: 'Contatos', children: () => {
    const l = contatos(ver, busca);
    return <><p className="nota-p">Quem deixou nome e WhatsApp no site, mesmo sem mandar mensagem.</p><Busca aqui="/painel/contatos" ver={ver} busca={busca} baixa="contatos" opcoes={[['novos', 'Para chamar'], ['chamados', 'Já chamados'], ['compraram', 'Compraram'], ['perdidos', 'Sem interesse'], ['todos', 'Todos']]} />
      {l.length ? <div className="grade">{l.map((c) => <Ficha key={c.id} c={c} />)}</div> : <div className="cartao"><Vazio /></div>}</>;
  } });
}
