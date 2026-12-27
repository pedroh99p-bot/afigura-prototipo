import { notFound } from 'next/navigation';
import { Whats } from '@/componentes/Icones';
import { ESTADOS, FASES, quando, reais, umPedido } from '@/lib/contas';
import { linkWhats } from '@/lib/loja.mjs';
import { exige } from '@/lib/painel';
import { Cartao, Casca, numero, Selo } from '../../pecas';
export default async function UmPedido({ params }: { params: Promise<{ ref: string }> }) {
  await exige(); const { ref } = await params;
  return Casca({ aqui: '/painel/pedidos', titulo: 'Pedido', children: () => {
    const p = umPedido(ref); if (!p) notFound(); const primeiro = p.nome.split(' ')[0];
    const recado = p.estado === 'pago' ? `Oi, ${primeiro}! Aqui é da a.figura, sobre o seu pedido ${numero(p)}.${p.rastreio ? ` O rastreio é ${p.rastreio}.` : ''}` : `Oi, ${primeiro}! Aqui é da a.figura. Vi que você montou um boneco no site e não terminou. Posso ajudar?`;
    const dados = [['Situação', p.estado === 'nada' && p.pago_em ? 'Dinheiro devolvido' : ESTADOS[p.estado]], ['Pedido', p.descricao], ['Data desejada', p.dia && p.dia.split('-').reverse().join('/')], ['Boneco', reais(p.boneco)], ['Taxa do urgente', p.urgencia ? reais(p.urgencia) : ''], ['Frete', p.frete === null ? 'À parte' : `${reais(p.frete)}${p.envio ? ` (${p.envio})` : ''}`], ['Desconto', p.desconto ? reais(p.desconto) : ''], ['Total', reais(p.total)], ['Pagamento', p.forma === 'pix' ? 'Pix' : p.forma === 'cartao' ? `Cartão em ${p.parcelas}x` : ''], ['Feito em', quando(p.criado, true)], ['Pago em', p.pago_em && quando(p.pago_em, true)], ['Veio de', [p.fonte, p.campanha, p.conteudo].filter(Boolean).join(' · ')]].filter(([, v]) => v);
    return <><p className="volta-p"><b>{numero(p)}</b> <Selo p={p} /></p><div className="grade"><Cartao t="Resumo"><dl className="ficha-p">{dados.map(([t, v]) => <div key={t}><dt>{t}</dt><dd>{v}</dd></div>)}</dl>{p.canal === 'site' ? <form method="post" action="/painel/acao"><input type="hidden" name="ref" value={p.ref} /><button className="bt" name="acao" value="conferir">Conferir no Asaas</button></form> : <details><summary>Anotei errado</summary><form method="post" action="/painel/acao"><input type="hidden" name="ref" value={p.ref} /><button className="bt perigo" name="acao" value="apagar-venda">Apagar esta venda</button></form></details>}</Cartao>
      <div className="pilha"><Cartao t="Entrega"><p><b>{p.nome || 'Dados apagados'}</b></p><p>{p.endereco}</p><p>{[p.cidade, p.uf].filter(Boolean).join(' - ')}{p.cep && `, CEP ${p.cep.replace(/(\d{5})(\d{3})/, '$1-$2')}`}</p><p className="botoes">{p.fone && <a className="bt zap" href={linkWhats(`+55${p.fone}`, recado)} target="_blank" rel="noopener noreferrer"><Whats />Chamar no WhatsApp</a>}{p.cliente && <a className="bt" href={`/painel/clientes/${p.cliente}`}>Ver cliente</a>}</p></Cartao>
      <Cartao t="Andamento"><form method="post" action="/painel/acao" className="campos"><input type="hidden" name="ref" value={p.ref} /><label>Fase<select name="fase" defaultValue={p.fase}>{Object.entries(FASES).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label><label>Código de rastreio<input name="rastreio" defaultValue={p.rastreio} maxLength={40} /></label><label className="toda">Anotação<textarea name="nota" defaultValue={p.nota} maxLength={1000} rows={3} /></label><button className="bt cheio" name="acao" value="pedido">Guardar</button></form></Cartao></div></div></>;
  } });
}
