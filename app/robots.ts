import type { MetadataRoute } from 'next';
import { EMPRESA } from '@/lib/dados';
export const dynamic = 'force-static';
/** Todo mundo pode ler. Os robôs de IA vão pelo nome para ninguém bloquear sem querer depois: busca do ChatGPT, Claude, Perplexity, Gemini, Copilot e Apple. */
const IAS = ['OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'Claude-SearchBot', 'Claude-User', 'ClaudeBot', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Bingbot', 'Applebot', 'Applebot-Extended'];
export default (): MetadataRoute.Robots => ({ rules: [{ userAgent: '*', allow: '/' }, { userAgent: IAS, allow: '/' }], sitemap: EMPRESA.dominio ? `https://${EMPRESA.dominio}/sitemap.xml` : undefined });
