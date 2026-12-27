import type { NextConfig } from 'next';
// Ninguém pode abrir o site dentro de outro. O pagamento e o painel só falam com o próprio site e com a consulta de CEP; nas outras páginas entram o Google e o Meta, que só carregam depois do aceite. A medição de velocidade do Cloudflare (sem cookies) entra junto com a página.
const GOOGLE = 'https://*.google-analytics.com https://*.google.com https://*.google.com.br https://*.g.doubleclick.net https://www.googleadservices.com https://pagead2.googlesyndication.com';
const politica = (aberta: boolean) => ["default-src 'self'", `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}${aberta ? ' https://www.googletagmanager.com https://www.googleadservices.com https://www.google.com https://googleads.g.doubleclick.net https://connect.facebook.net https://static.cloudflareinsights.com' : ''}`, "style-src 'self' 'unsafe-inline'", `img-src 'self' data: blob:${aberta ? ` https://www.googletagmanager.com ${GOOGLE} https://www.facebook.com` : ''}`, `connect-src 'self' https://viacep.com.br${aberta ? ` https://www.googletagmanager.com ${GOOGLE} https://ad.doubleclick.net https://www.facebook.com https://connect.facebook.net https://cloudflareinsights.com` : ''}`, `frame-src ${aberta ? 'https://www.googletagmanager.com https://td.doubleclick.net https://www.facebook.com' : "'none'"}`, `media-src 'self'${aberta ? '' : ' blob:'}`, "object-src 'none'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'"].join('; ');
const fechada = { key: 'Content-Security-Policy', value: politica(false) };
const config: NextConfig = {
  redirects: async () => [{ source: '/:p*', has: [{ type: 'host', value: 'www.afigura.com.br' }], destination: 'https://afigura.com.br/:p*', permanent: true }],
  output: process.env.PACOTE ? 'standalone' : undefined,   // ligado só dentro do Dockerfile
  headers: async () => [{ source: '/:p*', headers: [{ key: 'Content-Security-Policy', value: politica(true) }, { key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'X-Frame-Options', value: 'DENY' }, { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }, { key: 'Strict-Transport-Security', value: 'max-age=31536000' }] },
    { source: '/pagar', headers: [fechada] },   // a mesma chave duas vezes: vale a última
    { source: '/painel/:p*', headers: [fechada, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Cache-Control', value: 'no-store' }, { key: 'Referrer-Policy', value: 'same-origin' }] },
    { source: '/produtos.xml', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] },
    { source: '/fontes/:p*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    { source: '/:pasta(img|marca|produto)/:p*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=604800' }] }],
  env: { NEXT_PUBLIC_MEDE: process.env.VERCEL ? '' : '1' },   // a cópia da Vercel não tem onde guardar visita
  poweredByHeader: false, images: { unoptimized: true }, turbopack: { root: __dirname },
};
export default config;
