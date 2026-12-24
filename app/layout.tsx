import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { Passagem } from '@/componentes/Passagem';
import { Barra, Topo } from '@/componentes/Topo';
import { Rodape } from '@/componentes/Rodape';
import { EMPRESA, PRONTO, WHATS_CURTO } from '@/lib/dados';

export const metadata: Metadata = {
  metadataBase: new URL(EMPRESA.dominio ? `https://${EMPRESA.dominio}` : 'http://localhost:4310'),
  robots: PRONTO ? undefined : { index: false, follow: false },   // endereço de teste fica fora do Google
  openGraph: { siteName: 'a.figura', locale: 'pt_BR', type: 'website', images: [{ url: '/marca/og-1200x630.png', width: 1200, height: 630 }] },
};
export const viewport: Viewport = { themeColor: '#5E3A22', viewportFit: 'cover' };

export default function Layout({ children }: { children: ReactNode }) {
  const e = EMPRESA, dados = [e.razao_social, e.cnpj_ou_cpf, e.endereco, e.email].filter((x): x is string => !!x);
  return <html lang="pt-BR" suppressHydrationWarning>
    <head>
      <link rel="preload" href="/fontes/archivo.woff2" as="font" type="font/woff2" crossOrigin="" /><link rel="preload" href="/fontes/inter.woff2" as="font" type="font/woff2" crossOrigin="" />
      <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
    </head>
    <body><a className="pular" href="#conteudo">Ir para o conteúdo</a>
      <Passagem><Topo /><main id="conteudo">{children}</main><Rodape empresa={dados} whats={WHATS_CURTO} /><Barra /></Passagem>
    </body></html>;
}
