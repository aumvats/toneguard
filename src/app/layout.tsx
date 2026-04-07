import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Inter } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

const plusJakarta = Plus_Jakarta_Sans({
  variable: '--font-heading',
  subsets: ['latin'],
  weight: ['600', '700'],
});

const inter = Inter({
  variable: '--font-body',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
});

export const metadata: Metadata = {
  title: {
    default: 'ToneGuard — Instant Toxicity Heatmaps',
    template: '%s | ToneGuard',
  },
  description:
    'Paste community messages and get an actionable moderation report in 10 seconds. Color-coded toxicity heatmaps for Discord, Slack, and forum communities.',
  keywords: [
    'toxicity detection',
    'community moderation',
    'content moderation',
    'toxicity heatmap',
    'Discord moderation',
    'Slack moderation',
    'Perspective API',
    'message analysis',
    'HR investigation',
    'online safety',
  ],
  openGraph: {
    title: 'ToneGuard — Instant Toxicity Heatmaps',
    description:
      'Paste community messages and get an actionable moderation report in 10 seconds.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ToneGuard — Instant Toxicity Heatmaps',
    description:
      'Paste community messages and get an actionable moderation report in 10 seconds.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${inter.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-bg text-text-primary font-body antialiased">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
