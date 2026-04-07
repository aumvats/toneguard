'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import type { SavedReport } from '@/types/analysis';
import { Badge } from '@/components/ui/Badge';
import { formatDateUTC } from '@/lib/utils';

export default function DashboardPage() {
  const [reports, setReports] = useState<SavedReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient();
        const { data, error: err } = await supabase
          .from('reports')
          .select('id, created_at, message_count, flagged_count, health_score, source')
          .order('created_at', { ascending: false });

        if (err) throw err;
        setReports(data ?? []);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Failed to load reports';
        setError(message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="text-[2rem] font-heading font-bold text-text-primary mb-8">
          My Reports
        </h1>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-16 rounded-lg border border-border animate-skeleton" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="text-[2rem] font-heading font-bold text-text-primary mb-8">
          My Reports
        </h1>
        <div className="rounded-lg border border-error/30 bg-error/5 p-6 text-center">
          <p className="text-sm text-error">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-3 text-sm text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-[2rem] font-heading font-bold text-text-primary mb-8">
        My Reports
      </h1>

      {reports.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface p-12 text-center">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto text-text-secondary/30 mb-4">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          <p className="text-text-secondary text-sm">
            No saved reports yet — run an analysis to get started.
          </p>
          <Link
            href="/analyze"
            className="mt-4 inline-block text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded"
          >
            Go to Analyze
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {reports.map((report) => (
            <Link
              key={report.id}
              href={`/reports/${report.id}`}
              className="flex items-center justify-between rounded-lg border border-border bg-surface p-4 hover:bg-bg hover:border-primary/20 hover:shadow-sm transition-all duration-fast group"
            >
              <div className="flex items-center gap-4">
                <div>
                  <p className="text-sm font-medium text-text-primary group-hover:text-primary transition-colors duration-fast">
                    {formatDateUTC(report.created_at)}
                  </p>
                  <p className="text-xs text-text-secondary">
                    {report.message_count} messages &middot; {report.source}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {report.flagged_count > 0 && (
                  <Badge className="bg-error/10 text-error">
                    {report.flagged_count} flagged
                  </Badge>
                )}
                <Badge
                  className={
                    report.health_score >= 80
                      ? 'bg-success/10 text-success'
                      : report.health_score >= 50
                      ? 'bg-warning/10 text-warning'
                      : 'bg-error/10 text-error'
                  }
                >
                  {report.health_score}/100
                </Badge>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-text-secondary/40 group-hover:text-primary transition-colors duration-fast">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
