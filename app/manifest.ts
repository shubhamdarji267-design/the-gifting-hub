import type { MetadataRoute } from 'next';
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'The Gifting Hub', short_name: 'Gifting Hub',
    description: 'Personalised gifts for every moment.',
    start_url: '/', display: 'standalone', background_color: '#090909',
    theme_color: '#090909', orientation: 'portrait',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }]
  };
}
