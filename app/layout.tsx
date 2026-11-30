import './globals.css';
import type { Metadata } from 'next';
import ServiceWorkerRegister from '../components/ServiceWorkerRegister';
export const metadata: Metadata = { title: 'The Gifting Hub | Personalised Gifts', description: 'Make every moment memorable with personalised gifts.', applicationName: 'The Gifting Hub', appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'Gifting Hub' }, formatDetection: { telephone: false } };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}<ServiceWorkerRegister /></body></html>; }
