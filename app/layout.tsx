import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { Passagem } from '@/componentes/Passagem';
import { Ajudante } from '@/componentes/Ajudante';
import { Avisos } from '@/componentes/Avisos';
import { Cupom } from '@/componentes/Cupom';
import { Dock } from '@/componentes/Dock';
import { Ld } from '@/componentes/Ficha';
import { LOJA_LD } from '@/lib/ficha';
import { Medidor } from '@/componentes/Medidor';
import { SoLoja } from '@/componentes/SoLoja';
import { Topo } from '@/componentes/Topo';
import { Rodape } from '@/componentes/Rodape';
import { AJUDA, EMPRESA, ENDERECO, MOSTRA_PRECO, PRODUTOS, PRONTO, WHATS, zap } from '@/lib/dados';

export const metadata: Metadata = {
  metadataBase: new URL(ENDERECO),
  robots: PRONTO ? { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } : { index: false, follow: false },   // endereço de teste fica fora do Google
  openGraph: { siteName: 'a.figura', locale: 'pt_BR', type: 'website' },
};
export const viewport: Viewport = { themeColor: '#F6E3BF', viewportFit: 'cover' };

/** Antes de desenhar: tema do aparelho (ou o que a pessoa escolheu) e o cupom, para a tela não piscar. O painel fica sempre claro. */
const INICIO = `(function(d,c){d.classList.add('js');var t='',k=null;try{t=localStorage.getItem('afigura-tema');k=JSON.parse(localStorage.getItem('afigura-10'))}catch(e){}if(k&&k.ate>Date.now())d.classList.add('tem10');d.dataset.tema=location.pathname.indexOf('/painel')===0?'claro':t||(c.matches?'escuro':'claro')})(document.documentElement,matchMedia('(prefers-color-scheme: dark)'))`;

export default function Layout({ children }: { children: ReactNode }) {
  const e = EMPRESA, dados = [e.razao_social, e.cnpj_ou_cpf, e.endereco, e.email].filter((x): x is string => !!x);
  return <html lang="pt-BR" suppressHydrationWarning>
    <head>
      <link rel="preload" href="/fontes/archivo.woff2" as="font" type="font/woff2" crossOrigin="" /><link rel="preload" href="/fontes/inter.woff2" as="font" type="font/woff2" crossOrigin="" />
      <script dangerouslySetInnerHTML={{ __html: INICIO }} />
    </head>
    <body><Ld dados={LOJA_LD} /><a className="pular" href="#conteudo">Ir para o conteúdo</a>
      <Passagem><SoLoja><Topo numero={WHATS} /></SoLoja><main id="conteudo">{children}</main><SoLoja><Rodape empresa={dados} whats={zap('rodapé')} /><Dock numero={WHATS} /><Avisos /><Cupom /><Ajudante numero={WHATS} perguntas={AJUDA} produtos={MOSTRA_PRECO ? PRODUTOS : null} /></SoLoja><Medidor /></Passagem>
    </body></html>;
}
