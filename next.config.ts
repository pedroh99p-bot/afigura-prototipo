import type { NextConfig } from 'next';
// a página de pagamento só fala com o próprio site e com a consulta de CEP; ninguém pode abrir o site dentro de outro
const regras = ["default-src 'self'", `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "connect-src 'self' https://viacep.com.br", "object-src 'none'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'"].join('; ');
const config: NextConfig = {
  redirects: async () => [{ source: '/:p*', has: [{ type: 'host', value: 'www.afigura.com.br' }], destination: 'https://afigura.com.br/:p*', permanent: true }],
  output: process.env.PACOTE ? 'standalone' : undefined,   // ligado só dentro do Dockerfile
  headers: async () => [{ source: '/:p*', headers: [{ key: 'Content-Security-Policy', value: regras }, { key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'X-Frame-Options', value: 'DENY' }, { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }, { key: 'Strict-Transport-Security', value: 'max-age=31536000' }] },
    { source: '/painel/:p*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Cache-Control', value: 'no-store' }, { key: 'Referrer-Policy', value: 'same-origin' }] },
    { source: '/fontes/:p*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    { source: '/:pasta(img|marca)/:p*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] }],
  env: { NEXT_PUBLIC_MEDE: process.env.VERCEL ? '' : '1' },   // a cópia da Vercel não tem onde guardar visita
  poweredByHeader: false, images: { unoptimized: true }, turbopack: { root: __dirname },
};
export default config;
