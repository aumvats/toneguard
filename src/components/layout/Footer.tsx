import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface py-8">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-primary">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
                <path d="M12 16v-4M12 8h.01" />
              </svg>
            </div>
            <span className="text-sm font-heading font-semibold text-text-primary">ToneGuard</span>
          </div>

          <nav className="flex gap-6 text-sm text-text-secondary">
            <Link href="/analyze" className="hover:text-primary transition-colors duration-fast">
              Analyze
            </Link>
            <Link href="/pricing" className="hover:text-primary transition-colors duration-fast">
              Pricing
            </Link>
          </nav>

          <p className="text-xs text-text-secondary/70">
            Powered by Google Perspective API
          </p>
        </div>
      </div>
    </footer>
  );
}
