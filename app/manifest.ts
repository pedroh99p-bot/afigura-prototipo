import type { MetadataRoute } from 'next';
/** Ícone e nome certos para quem põe a loja na tela inicial do Android. Abre no navegador mesmo: `standalone` faria o Chrome oferecer instalação no meio da compra. */
export default (): MetadataRoute.Manifest => ({
  name: 'a.figura', short_name: 'a.figura', description: 'A sua foto vira boneco impresso em 3D.', lang: 'pt-BR', dir: 'ltr', id: '/', start_url: '/', scope: '/', display: 'browser', background_color: '#F6E3BF', theme_color: '#F6E3BF',
  icons: [{ src: '/marca/icone-192.png', sizes: '192x192', type: 'image/png' }, { src: '/marca/icone-512.png', sizes: '512x512', type: 'image/png' }, { src: '/marca/icone-recorte-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
});
