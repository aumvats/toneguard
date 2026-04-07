import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'My Reports',
  description: 'View and manage your saved toxicity analysis reports.',
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
