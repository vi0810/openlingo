import type { Metadata, Viewport } from 'next';
import { Shell } from '@/components/layout/shell';
import './globals.css';
export const metadata: Metadata = {
  title: { default: 'OpenLingo — ваш простір для мов', template: '%s · OpenLingo' },
  description:
    'Безкоштовний відкритий електронний підручник чеської мови. Навчайтеся українською у власному темпі.',
  applicationName: 'OpenLingo',
  appleWebApp: { capable: true, title: 'OpenLingo', statusBarStyle: 'default' },
};
export const viewport: Viewport = { themeColor: '#7160c2', width: 'device-width', initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uk">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
