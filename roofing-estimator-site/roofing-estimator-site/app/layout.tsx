import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Roofing Estimator Pilot',
  description: 'Roofing estimate intake, spreadsheet generation, and PDF proposal drafting.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
