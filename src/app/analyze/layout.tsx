import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Analyze Messages',
  description:
    'Paste messages or upload a CSV to scan for toxicity across 6 dimensions with real-time heatmap visualization.',
};

export default function AnalyzeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
