import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <div className="mb-6">
        <span className="text-6xl font-heading font-bold text-border">404</span>
      </div>
      <h2 className="text-[1.5rem] font-heading font-semibold text-text-primary">
        Page not found
      </h2>
      <p className="mt-2 text-sm text-text-secondary">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <div className="mt-6 flex items-center justify-center gap-3">
        <Link href="/">
          <Button>Go home</Button>
        </Link>
        <Link href="/analyze">
          <Button variant="secondary">Analyze messages</Button>
        </Link>
      </div>
    </div>
  );
}
