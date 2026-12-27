import type { Metadata } from 'next';
import { EMPRESA, pagina } from './dados';
const ARTE: Record<string, string> = { '/boneco-caricatura-personalizado': 'caricatura', '/boneco-realista-personalizado': 'realista', '/boneco-pet-personalizado': 'pet', '/boneco-casal-personalizado': 'casal', '/boneco-familia-personalizado': 'familia', '/topo-de-bolo-personalizado': 'casal', '/empresas': 'empresas', '/presente-para-namorado': 'casal', '/presente-de-casamento': 'casal', '/presente-para-mae': 'familia', '/presente-para-pai': 'familia', '/homenagem-pet': 'pet' };
/** O cartão que aparece quando alguém manda o link no WhatsApp. */
export function cartao(title: string, description: string, url?: string): Metadata {
  const images = [{ url: `/marca/og-${ARTE[url ?? ''] ?? 'inicio'}.jpg`, width: 1200, height: 630, type: 'image/jpeg', alt: 'De um lado a foto, do outro o boneco feito dela' }];
  return { openGraph: { title, description, siteName: 'a.figura', locale: 'pt_BR', type: 'website', url, images }, twitter: { card: 'summary_large_image', images } };
}
export function meta(url: string): Metadata {
  const p = pagina(url);
  return { title: p.title, description: p.description, alternates: EMPRESA.dominio ? { canonical: url } : undefined, ...cartao(p.title, p.description, url) };
}
