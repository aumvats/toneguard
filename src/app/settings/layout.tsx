import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Settings',
  description: 'Manage your ToneGuard account, view usage, and upgrade your plan.',
};

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
