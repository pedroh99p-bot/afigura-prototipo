import type { MetadataRoute } from 'next';
import { EMPRESA, ENDERECO, PAGINAS } from '@/lib/dados';
import { fotosDe } from '@/lib/ficha';
export const dynamic = 'force-static';
/** `mudou` fica em seo/paginas.json e só anda quando o texto da página muda de verdade: data falsa faz o Google parar de acreditar. */
export default (): MetadataRoute.Sitemap => (EMPRESA.dominio ? PAGINAS.map((p) => ({ url: ENDERECO + p.url, lastModified: p.mudou, ...(p.produto && { images: [fotosDe(p.url)[0]] }) })) : []);
