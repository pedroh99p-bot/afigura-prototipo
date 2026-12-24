import type { MetadataRoute } from 'next';
import { EMPRESA, PAGINAS } from '@/lib/dados';
export const dynamic = 'force-static';
export default (): MetadataRoute.Sitemap => (EMPRESA.dominio ? PAGINAS.map((p) => ({ url: `https://${EMPRESA.dominio}${p.url}` })) : []);
