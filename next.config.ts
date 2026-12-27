import type { NextConfig } from 'next';
// a página de pagamento só fala com o próprio site e com a consulta de CEP; ninguém pode abrir o site dentro de outro
const regras = ["default-src 'self'", `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "connect-src 'self' https://viacep.com.br", "object-src 'none'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'"].join('; ');
const config: NextConfig = {
  headers: async () => [{ source: '/:p*', headers: [{ key: 'Content-Security-Policy', value: regras }, { key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }] }],
  images: { unoptimized: true }, turbopack: { root: __dirname },
};
export default config;
