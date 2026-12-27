import { CONTEUDO } from './conteudo';
import { EMPRESA, ENDERECO, MOSTRA_PRECO, pagina, PRODUTOS } from './dados';
import { PRODUCAO, preco } from './loja.mjs';
import { reais } from './modelos';

/** O que a tela, o Google e as IAs leem sobre cada boneco. Uma fonte só: nada aqui pode dizer mais do que a página mostra. */
const estilo = (id: string) => PRODUTOS.estilos.find((e) => e.id === id)!;
const altura = (id: string) => { const e = estilo(id); return e.altura_cm ? { texto: `${e.altura_cm} cm`, ld: { '@type': 'QuantitativeValue', value: e.altura_cm, unitCode: 'CMT' } } : { texto: `${e.altura_cm_minima} cm ou mais`, ld: { '@type': 'QuantitativeValue', minValue: e.altura_cm_minima, unitCode: 'CMT' } }; };
export function ficha(url: string): [icone: string, nome: string, valor: string][] | null {
  const p = CONTEUDO[url]?.preco; if (!p) return null;
  const v = preco(PRODUTOS, p[0], p[1], p[2]);
  return [['tamanho', 'Altura sem base', altura(p[0]).texto], ['impressora', 'Material', 'PLA ou PETG'], ['prazo', 'Produção', PRODUCAO.normal], ...(MOSTRA_PRECO && v ? [['preco', 'A partir de', reais(v)] as [string, string, string]] : [])];
}

const LOJA_ID = `${ENDERECO}/#loja`, abs = (c: string) => ENDERECO + c;
const devolucao = { '@type': 'MerchantReturnPolicy', applicableCountry: 'BR', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 7, merchantReturnLink: abs('/trocas') };
/** "Rua, número, Cidade - UF, CEP 00000-000", como está em dados/loja.json. */
function endereco() {
  const [rua, numero, cidade, cep] = (EMPRESA.endereco ?? '').replace(/\u00a0/g, ' ').replace(/\u2011/g, '-').split(', ');
  return cep ? { '@type': 'PostalAddress', streetAddress: `${rua}, ${numero}`, addressLocality: cidade.split(' - ')[0], addressRegion: cidade.split(' - ')[1], postalCode: cep.replace('CEP ', ''), addressCountry: 'BR' } : undefined;
}
export const LOJA_LD = { '@context': 'https://schema.org', '@graph': [
  { '@type': 'OnlineStore', '@id': LOJA_ID, name: 'a.figura', alternateName: ['a figura', 'afigura'], url: abs('/'), logo: abs('/marca/avatar-1080.png'), image: abs('/marca/og-inicio.jpg'), description: pagina('/').description,
    legalName: EMPRESA.razao_social ?? undefined, taxID: EMPRESA.cnpj_ou_cpf?.replace(/^\D+/, ''), email: EMPRESA.email ?? undefined, telephone: EMPRESA.whatsapp_e164, address: endereco(), areaServed: { '@type': 'Country', name: 'Brasil' },
    contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', telephone: EMPRESA.whatsapp_e164, email: EMPRESA.email ?? undefined, availableLanguage: 'pt-BR' }, hasMerchantReturnPolicy: devolucao },
  { '@type': 'WebSite', '@id': `${ENDERECO}/#site`, name: 'a.figura', alternateName: 'afigura', url: abs('/'), inLanguage: 'pt-BR', publisher: { '@id': LOJA_ID } },
] };
const trilha = (url: string) => ({ '@type': 'BreadcrumbList', itemListElement: [['Início', '/'], [pagina(url).menu, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(item) })) });
export const trilhaLd = (url: string, ...mais: object[]) => ({ '@context': 'https://schema.org', '@graph': [trilha(url), ...mais] });
/** As três medidas que o Google pede para mostrar o produto. Saem de ferramentas/produto.py, já marcadas como imagem feita por IA. */
export const fotosDe = (url: string) => ['1x1', '4x3', '16x9'].map((m) => abs(`/produto${url}-${m}.jpg`));
export const [PRODUCAO_DE, PRODUCAO_ATE] = PRODUCAO.normal.match(/\d+/g)!.map(Number);
export function produtoLd(url: string) {
  const c = CONTEUDO[url], p = pagina(url);
  const v = c.preco && MOSTRA_PRECO ? preco(PRODUTOS, c.preco[0], c.preco[1], c.preco[2]) : null;
  if (!p.produto || !c.preco || !v) return trilhaLd(url);
  return trilhaLd(url, { '@type': 'Product', '@id': `${abs(url)}#produto`, name: p.produto, description: p.description, image: fotosDe(url), sku: url.slice(1), url: abs(url), brand: { '@type': 'Brand', name: 'a.figura' }, material: ['PLA', 'PETG'], height: altura(c.preco[0]).ld,
    // o valor do frete muda com o CEP, então fica fora; sem nota enquanto não houver avaliação de verdade
    offers: { '@type': 'Offer', url: abs(url), price: v, priceCurrency: 'BRL', availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition', seller: { '@id': LOJA_ID }, hasMerchantReturnPolicy: devolucao,
      shippingDetails: { '@type': 'OfferShippingDetails', shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'BR' }, deliveryTime: { '@type': 'ShippingDeliveryTime', handlingTime: { '@type': 'QuantitativeValue', minValue: PRODUCAO_DE, maxValue: PRODUCAO_ATE, unitCode: 'DAY' }, businessDays: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] } } } } });
}
