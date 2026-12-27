import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { Passagem } from '@/componentes/Passagem';
import { Ajudante, Barra } from '@/componentes/Ajudante';
import { Ld } from '@/componentes/Ficha';
import { LOJA_LD } from '@/lib/ficha';
import { Medidor } from '@/componentes/Medidor';
import { SoLoja } from '@/componentes/SoLoja';
import { Topo } from '@/componentes/Topo';
import { Rodape } from '@/componentes/Rodape';
import { AJUDA, EMPRESA, ENDERECO, MOSTRA_PRECO, PRODUTOS, PRONTO, WHATS, zap } from '@/lib/dados';

export const metadata: Metadata = {
  metadataBase: new URL(ENDERECO),
  robots: PRONTO ? undefined : { index: false, follow: false },   // endereço de teste fica fora do Google
  openGraph: { siteName: 'a.figura', locale: 'pt_BR', type: 'website' },
};
export const viewport: Viewport = { themeColor: '#5E3A22', viewportFit: 'cover' };

export default function Layout({ children }: { children: ReactNode }) {
  const e = EMPRESA, dados = [e.razao_social, e.cnpj_ou_cpf, e.endereco, e.email].filter((x): x is string => !!x);
  return <html lang="pt-BR" suppressHydrationWarning>
    <head>
      <link rel="preload" href="/fontes/archivo.woff2" as="font" type="font/woff2" crossOrigin="" /><link rel="preload" href="/fontes/inter.woff2" as="font" type="font/woff2" crossOrigin="" />
      <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
    </head>
    <body><Ld dados={LOJA_LD} /><a className="pular" href="#conteudo">Ir para o conteúdo</a>
      <Passagem><SoLoja><Topo /></SoLoja><main id="conteudo">{children}</main><SoLoja><Rodape empresa={dados} whats={zap('rodapé')} /><Barra numero={WHATS} /><Ajudante numero={WHATS} perguntas={AJUDA} produtos={MOSTRA_PRECO ? PRODUTOS : null} /></SoLoja><Medidor /></Passagem>
    </body></html>;
}
