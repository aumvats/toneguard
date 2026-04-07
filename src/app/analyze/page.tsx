'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import type { AnalysisRow, SortField, SortDirection } from '@/types/analysis';
import { TIER_LIMITS } from '@/types/analysis';
import { isFlagged } from '@/lib/utils';
import { analyzeMessages } from '@/lib/api/perspective';
import { InputPanel } from '@/components/features/InputPanel';
import { HeatmapGrid } from '@/components/features/HeatmapGrid';
import { SummaryBar } from '@/components/features/SummaryBar';
import { ProgressBar } from '@/components/features/ProgressBar';
import { AuthModal } from '@/components/features/AuthModal';
import { Button } from '@/components/ui/Button';
import { exportCsv } from '@/lib/export/exportCsv';
import { exportPdf } from '@/lib/export/exportPdf';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';

export default function AnalyzePage() {
  const [rows, setRows] = useState<AnalysisRow[]>([]);
  const [totalExpected, setTotalExpected] = useState(0);
  const [isStreaming, setIsStreaming] = useState(false);
  const [fatalError, setFatalError] = useState<string | null>(null);
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [sortField, setSortField] = useState<SortField>('index');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authTrigger, setAuthTrigger] = useState<'export' | 'limit'>('export');
  const [user, setUser] = useState<User | null>(null);

  const abortRef = useRef<{ abort: () => void } | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const tierLimit = TIER_LIMITS['free'].messagesPerAnalysis; // All users are free tier in v1

  const handleAnalyze = useCallback(
    (messages: string[], _source: 'paste' | 'csv') => {
      // Reset state
      setRows([]);
      setTotalExpected(messages.length);
      setIsStreaming(true);
      setFatalError(null);

      abortRef.current?.abort();

      const handle = analyzeMessages(
        messages,
        (row) => {
          setRows((prev) => {
            const updated = [...prev];
            updated[row.index] = row;
            return updated;
          });
        },
        (message) => {
          setFatalError(message);
          setIsStreaming(false);
        },
        () => {
          setIsStreaming(false);
        }
      );

      abortRef.current = handle;
    },
    []
  );

  const completedRows = rows.filter((r): r is AnalysisRow => r !== undefined);
  const analyzed = completedRows.length;
  const flaggedCount = completedRows.filter((r) => r.scores && isFlagged(r.scores)).length;
  const showProgress = isStreaming && totalExpected > 50;

  function handleSortChange(field: SortField) {
    if (sortField === field) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  }

  function handleExport(type: 'csv' | 'pdf') {
    if (!user) {
      setAuthTrigger('export');
      setShowAuthModal(true);
      return;
    }
    if (type === 'csv') exportCsv(completedRows);
    else exportPdf(completedRows);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <div className="mb-8">
        <h1 className="text-[2rem] font-heading font-bold text-text-primary">
          Analyze Messages
        </h1>
        <p className="mt-2 text-sm text-text-secondary">
          Paste messages or upload a CSV to scan for toxicity across 6 dimensions.
        </p>
      </div>

      <div className="space-y-4">
        <InputPanel
          onAnalyze={handleAnalyze}
          tierLimit={tierLimit}
          isAnalyzing={isStreaming}
        />

        {(analyzed > 0 || isStreaming) && (
          <>
            <SummaryBar
              analyzed={analyzed}
              total={totalExpected}
              flagged={flaggedCount}
            />

            {showProgress && (
              <ProgressBar current={analyzed} total={totalExpected} />
            )}

            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface px-4 py-2.5">
              <label className="flex items-center gap-2 text-sm text-text-secondary cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={flaggedOnly}
                  onChange={(e) => setFlaggedOnly(e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary/50 h-4 w-4"
                />
                Show flagged only
              </label>

              <div className="flex-1" />

              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleExport('csv')}
                  disabled={isStreaming || completedRows.length === 0}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  CSV
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleExport('pdf')}
                  disabled={isStreaming || completedRows.length === 0}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                  PDF
                </Button>
              </div>
            </div>

            <HeatmapGrid
              rows={completedRows}
              totalExpected={totalExpected}
              isStreaming={isStreaming}
              flaggedOnly={flaggedOnly}
              sortField={sortField}
              sortDirection={sortDirection}
              onSortChange={handleSortChange}
            />
          </>
        )}

        {fatalError && (
          <div className="rounded-lg border border-error/30 bg-error/5 p-4">
            <p className="text-sm text-error">{fatalError}</p>
            <button
              onClick={() => setFatalError(null)}
              className="mt-2 text-sm text-primary hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        trigger={authTrigger}
      />
    </div>
  );
}
