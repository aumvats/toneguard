import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Report Detail',
  description: 'View a detailed toxicity analysis report with heatmap and export options.',
};

export default function ReportsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
