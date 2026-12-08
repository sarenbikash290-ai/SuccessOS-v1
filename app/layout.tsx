import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'SuccessOS · Student Success Operations',
  description: 'Every student. Every signal. Every opportunity.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
