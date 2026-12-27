'use client';
import { useState } from 'react';
const SITE = 'https://afigura.com.br/', nome = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const TIPOS = {
  meta: { t: 'Instagram e Facebook', pede: '', faz: () => 'utm_source={{site_source_name}}&utm_medium=anuncio&utm_campaign={{campaign.name}}&utm_content={{ad.name}}&utm_term={{adset.name}}', onde: 'No anúncio, cole em “Parâmetros de URL”. O Meta troca pelos nomes sozinho.' },
  google: { t: 'Google', pede: 'Nome da campanha', faz: (c: string) => `utm_source=google&utm_medium=anuncio&utm_campaign=${c}&utm_content={creative}&utm_term={keyword}`, onde: 'Na campanha, cole em “Sufixo do URL final”.' },
  tiktok: { t: 'TikTok', pede: '', faz: () => `${SITE}?utm_source=tiktok&utm_medium=anuncio&utm_campaign=__CAMPAIGN_NAME__&utm_content=__CID_NAME__`, onde: 'Use como link do anúncio. O TikTok troca pelos nomes sozinho.' },
  bio: { t: 'Link da bio', pede: '', faz: () => `${SITE}?utm_source=instagram&utm_medium=bio`, onde: 'Cole no link do perfil.' },
  parceiro: { t: 'Parceiro', pede: 'Nome do parceiro', faz: (c: string) => `${SITE}?utm_source=parceiro&utm_medium=indicacao&utm_campaign=${c}`, onde: 'Mande este link para quem vai indicar.' },
};
/** Monta o endereço certo para cada lugar. Sem isso o painel não sabe de qual anúncio a pessoa veio. */
export function Links() {
  const [tipo, setTipo] = useState<keyof typeof TIPOS>('meta'), [c, setC] = useState(''), [ok, setOk] = useState(false), x = TIPOS[tipo], falta = !!x.pede && !nome(c), link = x.faz(nome(c) || 'nome');
  return <><nav className="abas" aria-label="Onde vai o link">{(Object.keys(TIPOS) as (keyof typeof TIPOS)[]).map((k) => <button key={k} type="button" aria-pressed={k === tipo} onClick={() => { setTipo(k); setOk(false); }}>{TIPOS[k].t}</button>)}</nav>
    {x.pede && <div className="campos" style={{ marginTop: '.9rem' }}><label>{x.pede}<input value={c} maxLength={60} onChange={(e) => { setC(e.target.value); setOk(false); }} /></label></div>}
    <code>{link}</code><p className="nota-p">{x.onde}</p><p className="botoes"><button type="button" className="bt cheio" disabled={falta} onClick={() => navigator.clipboard.writeText(link).then(() => setOk(true), () => {})}>{ok ? 'Copiado' : 'Copiar'}</button></p></>;
}
