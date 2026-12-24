import type { Metadata } from 'next';
import { EMPRESA, pagina } from './dados';
export function meta(url: string): Metadata {
  const p = pagina(url);
  return { title: p.title, description: p.description, alternates: EMPRESA.dominio ? { canonical: url } : undefined, openGraph: { title: p.title, description: p.description, siteName: 'a.figura', locale: 'pt_BR', type: 'website', images: ['/marca/og-1200x630.png'] } };
}
