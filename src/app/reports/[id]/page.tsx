'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { AnalysisRow, SortField, SortDirection, ToxicityScores } from '@/types/analysis';
import { scoreToSeverity, formatDateUTC, isFlagged, calcHealthScore } from '@/lib/utils';
import { HeatmapGrid } from '@/components/features/HeatmapGrid';
import { SummaryBar } from '@/components/features/SummaryBar';
import { Button } from '@/components/ui/Button';
import { exportCsv } from '@/lib/export/exportCsv';
import { exportPdf } from '@/lib/export/exportPdf';

type ReportData = {
  id: string;
  created_at: string;
  message_count: number;
  flagged_count: number;
  health_score: number;
  scores_json: Array<{ scores: ToxicityScores; message?: string }>;
  raw_text_json: string[] | null;
  source: string;
};

export default function ReportDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortField, setSortField] = useState<SortField>('index');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [flaggedOnly, setFlaggedOnly] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient();
        const { data, error: err } = await supabase
          .from('reports')
          .select('*')
          .eq('id', id)
          .single();

        if (err) throw err;
        setReport(data);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Failed to load report';
        setError(message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="h-8 w-48 rounded-md animate-skeleton mb-4" />
        <div className="h-12 w-64 rounded-md animate-skeleton mb-6" />
        <div className="h-64 rounded-lg border border-border animate-skeleton" />
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="rounded-lg border border-error/30 bg-error/5 p-6 text-center">
          <p className="text-sm text-error">{error ?? 'Report not found'}</p>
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

  const rows: AnalysisRow[] = (report.scores_json ?? []).map((item, i) => ({
    index: i,
    message: report.raw_text_json?.[i] ?? item.message ?? `Message ${i + 1}`,
    scores: item.scores,
    error: null,
    severity: item.scores ? scoreToSeverity(item.scores) : 'error',
  }));

  const flaggedCount = rows.filter((r) => r.scores && isFlagged(r.scores)).length;

  function handleSortChange(field: SortField) {
    if (sortField === field) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[2rem] font-heading font-bold text-text-primary">
            Report Detail
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            {formatDateUTC(report.created_at)} &middot; {report.message_count} messages &middot; {report.source}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => exportCsv(rows)}>
            Export CSV
          </Button>
          <Button variant="secondary" size="sm" onClick={() => exportPdf(rows)}>
            Export PDF
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        <SummaryBar
          analyzed={rows.length}
          total={rows.length}
          flagged={flaggedCount}
        />

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-text-secondary">
            <input
              type="checkbox"
              checked={flaggedOnly}
              onChange={(e) => setFlaggedOnly(e.target.checked)}
              className="rounded border-border text-primary focus:ring-primary"
            />
            Show flagged only
          </label>
        </div>

        <HeatmapGrid
          rows={rows}
          totalExpected={rows.length}
          isStreaming={false}
          flaggedOnly={flaggedOnly}
          sortField={sortField}
          sortDirection={sortDirection}
          onSortChange={handleSortChange}
        />
      </div>
    </div>
  );
}
