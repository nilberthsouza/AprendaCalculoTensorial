import type { Metadata, Viewport } from 'next';
import 'katex/dist/katex.min.css';
import './globals.css';
import { Boot } from '@/components/layout/Boot';

export const metadata: Metadata = {
  title: 'Tensor Academy — álgebra tensorial e geometria diferencial, passo a passo',
  description: 'Aprenda tensores, covetores, métrica, geodésicas e curvatura com exercícios curtos, visuais e interativos. Gratuito, sem conta, sem anúncios.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#58cc02' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <Boot />
        {children}
      </body>
    </html>
  );
}
