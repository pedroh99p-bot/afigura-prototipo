import { Borda } from '@/componentes/Borda';
import { Equipe } from '@/componentes/Equipe';
import { Ld } from '@/componentes/Ficha';
import { Figura } from '@/componentes/Figura';
import { Icone } from '@/componentes/Icone';
import { Icones } from '@/componentes/Montar';
import { Proposta } from '@/componentes/Proposta';
import { pagina, WHATS } from '@/lib/dados';
import { trilhaLd } from '@/lib/ficha';
import { meta } from '@/lib/meta';
export const metadata = meta('/empresas');
export default function Empresas() {
  return <><Ld dados={trilhaLd('/empresas')} />
    <section className="abre"><div className="larg">
      <div className="entra"><h1>{pagina('/empresas').h1}</h1><p className="guia">Com o uniforme, o nome e a sua caixinha.</p><div className="acoes"><a className="botao impresso" href="#proposta"><Icone n="empresa" /><span>Pedir proposta</span></a></div></div>
      <div className="entra"><div className="figura mostarda"><Figura nome="empresa" alt="Renata em Toy Art, de uniforme verde, ao lado da caixa com a marca da empresa" ja /><p className="selo">Imagem ilustrativa</p></div></div>
    </div></section>
    <section className="sec papel"><Borda t="equipe" /><div className="larg"><Equipe /><p className="nota ilus">Empresa e equipe inventadas.</p><Icones itens={[['medalha', 'Tempo de casa'], ['boasvindas', 'Boas-vindas'], ['trofeu', 'Premiação'], ['presente', 'Brinde']]} /></div></section>
    <section className="sec mostarda"><Borda t="caixa" /><div className="larg lado"><Proposta numero={WHATS} /><img className="emp-foto" src="/img/emp-caixa-900.webp" srcSet="/img/emp-caixa-480.webp 480w, /img/emp-caixa-900.webp 900w, /img/emp-caixa-1200.webp 1200w" sizes="(min-width: 900px) 50vw, 92vw" width="1200" height="893" alt="Mãos abrindo a caixa verde com a marca da empresa e o boneco da funcionária dentro" loading="lazy" /></div></section>
  </>;
}
