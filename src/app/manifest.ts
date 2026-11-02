import type { MetadataRoute } from 'next';
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'OpenLingo — відкритий підручник',
    short_name: 'OpenLingo',
    description: 'Вивчайте чеську українською у власному темпі.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    lang: 'uk',
    background_color: '#fafaf8',
    theme_color: '#7864b8',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
