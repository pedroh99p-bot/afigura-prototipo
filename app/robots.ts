import type { MetadataRoute } from 'next';
import { EMPRESA } from '@/lib/dados';
export const dynamic = 'force-static';
export default (): MetadataRoute.Robots => ({ rules: [{ userAgent: '*', allow: '/' }, { userAgent: ['OAI-SearchBot', 'ChatGPT-User', 'GPTBot'], allow: '/' }], sitemap: EMPRESA.dominio ? `https://${EMPRESA.dominio}/sitemap.xml` : undefined });
