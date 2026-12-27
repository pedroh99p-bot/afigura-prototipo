import { notFound } from 'next/navigation';
import { Whats } from '@/componentes/Icones';
import { doCliente, ETAPAS, inteiro, quando, reais, umCliente, visitasDe } from '@/lib/contas';
import { linkWhats } from '@/lib/loja.mjs';
import { exige } from '@/lib/painel';
import { Cartao, Casca, Numero, Tabela } from '../../pecas';
export default async function UmCliente({ params }: { params: Promise<{ id: string }> }) {
  await exige(); const id = Number((await params).id);
  return Casca({ aqui: '/painel/clientes', titulo: 'Cliente', children: () => {
    const c = Number.isSafeInteger(id) ? umCliente(id) : undefined; if (!c) notFound(); const v = c.visitante ? visitasDe(c.visitante) : [];
    return <><div className="numeros"><Numero t={c.nome} v={reais(c.gasto)} /><Numero t="Compras" v={inteiro(c.compras)} /><Numero t="Valor médio" v={reais(c.compras ? c.gasto / c.compras : 0)} /><Numero t="Cliente desde" v={quando(c.criado)} /></div>
      <Cartao t="Pedidos" largo><Tabela lista={doCliente(c.id)} /></Cartao>
      <div className="grade"><Cartao t="Cadastro"><form method="post" action="/painel/acao" className="campos"><input type="hidden" name="id" value={c.id} /><label className="toda">Nome<input name="nome" defaultValue={c.nome} required maxLength={100} /></label><label>WhatsApp com DDD<input name="fone" defaultValue={c.fone} maxLength={20} inputMode="tel" /></label><label>E-mail<input defaultValue={c.email} readOnly /></label><label className="toda">Anotação<textarea name="nota" defaultValue={c.nota} rows={3} maxLength={1000} /></label><label className="toda marca-p"><input type="checkbox" name="novidades" defaultChecked={!!c.novidades} disabled={!c.novidades} />{c.novidades ? `Aceitou ofertas em ${quando(c.novidades)}` : 'Não pediu para receber ofertas'}</label><button className="bt cheio" name="acao" value="cliente">Guardar</button>{c.fone && <a className="bt zap" href={linkWhats(`+55${c.fone}`, `Oi, ${c.nome.split(' ')[0]}! Aqui é da a.figura.`)} target="_blank" rel="noopener noreferrer"><Whats />Chamar no WhatsApp</a>}</form></Cartao>
        <div className="pilha"><Cartao t="Visitas ao site">{v.length ? <ul className="visitas">{v.map((x) => <li key={x.quando}><b>{quando(x.quando, true)}</b> {[x.fonte, x.campanha, x.aparelho].filter(Boolean).join(' · ')}<small>Entrou por {x.entrada}, viu {x.paginas} páginas. {ETAPAS[x.etapa - 1]}.</small></li>)}</ul> : <p className="vazio">Só aparece para quem aceitou os cookies.</p>}</Cartao>
        <details className="cartao novo"><summary>Apagar os dados deste cliente</summary><p>Apaga nome, contato, endereço e visitas. O valor das vendas fica nas contas. Não tem volta. O cadastro no Asaas é apagado por lá.</p><form method="post" action="/painel/acao"><input type="hidden" name="id" value={c.id} /><button className="bt perigo" name="acao" value="apagar">Apagar de vez</button></form></details></div></div></>;
  } });
}
