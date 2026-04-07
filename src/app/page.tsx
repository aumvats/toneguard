'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import type { AnalysisRow, SortField, SortDirection } from '@/types/analysis';
import { isFlagged } from '@/lib/utils';
import { analyzeMessages } from '@/lib/api/perspective';
import { InputPanel } from '@/components/features/InputPanel';
import { HeatmapGrid } from '@/components/features/HeatmapGrid';
import { SummaryBar } from '@/components/features/SummaryBar';
import { Button } from '@/components/ui/Button';

export default function LandingPage() {
  const [rows, setRows] = useState<AnalysisRow[]>([]);
  const [totalExpected, setTotalExpected] = useState(0);
  const [isStreaming, setIsStreaming] = useState(false);
  const [fatalError, setFatalError] = useState<string | null>(null);
  const [sortField, setSortField] = useState<SortField>('index');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const completedRows = rows.filter((r): r is AnalysisRow => r !== undefined);
  const analyzed = completedRows.length;
  const flaggedCount = completedRows.filter((r) => r.scores && isFlagged(r.scores)).length;

  const handleAnalyze = useCallback((messages: string[]) => {
    setRows([]);
    setTotalExpected(messages.length);
    setIsStreaming(true);
    setFatalError(null);

    analyzeMessages(
      messages,
      (row) => setRows((prev) => {
        const updated = [...prev];
        updated[row.index] = row;
        return updated;
      }),
      (message) => {
        setFatalError(message);
        setIsStreaming(false);
      },
      () => setIsStreaming(false)
    );
  }, []);

  function handleSortChange(field: SortField) {
    if (sortField === field) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  }

  return (
    <div>
      {/* Hero */}
      <section className="bg-surface border-b border-border">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20 text-center">
          <h1 className="text-[2rem] font-heading font-bold text-text-primary leading-tight animate-fade-in-up">
            See your community&apos;s toxicity in 10 seconds
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-text-secondary animate-fade-in-up stagger-2">
            Paste messages from Discord, Slack, or any community — get an instant
            color-coded heatmap showing exactly which messages are toxic, insulting,
            or threatening.
          </p>

          <div className="mx-auto mt-10 max-w-2xl text-left animate-fade-in-up stagger-3">
            <InputPanel
              onAnalyze={(msgs) => handleAnalyze(msgs)}
              tierLimit={50}
              isAnalyzing={isStreaming}
            />

            {(analyzed > 0 || isStreaming) && (
              <div className="mt-4 space-y-4">
                <SummaryBar
                  analyzed={analyzed}
                  total={totalExpected}
                  flagged={flaggedCount}
                />
                <HeatmapGrid
                  rows={completedRows}
                  totalExpected={totalExpected}
                  isStreaming={isStreaming}
                  flaggedOnly={false}
                  sortField={sortField}
                  sortDirection={sortDirection}
                  onSortChange={handleSortChange}
                />
              </div>
            )}

            {fatalError && (
              <div className="mt-4 rounded-lg border border-error/30 bg-error/5 p-4">
                <p className="text-sm text-error">{fatalError}</p>
                <button
                  onClick={() => setFatalError(null)}
                  className="mt-2 text-sm text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded"
                >
                  Dismiss
                </button>
              </div>
            )}
          </div>

          <div className="mt-10 animate-fade-in-up stagger-4">
            <Link href="/analyze">
              <Button size="lg">Analyze Free — No signup required</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Feature highlights */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <h2 className="text-center text-[1.5rem] font-heading font-semibold text-text-primary mb-10">
          How it works
        </h2>
        <div className="grid gap-6 sm:grid-cols-3">
          {[
            {
              title: 'Real-Time Heatmap',
              desc: 'Watch toxicity scores appear row-by-row. Six dimensions scored per message — toxicity, insult, profanity, threat, and more.',
              icon: (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 3v18" /></svg>
              ),
            },
            {
              title: 'CSV Upload',
              desc: 'Upload Slack, Discord, or forum exports. ToneGuard auto-detects the message column and analyzes hundreds of messages.',
              icon: (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>
              ),
            },
            {
              title: 'PDF Reports',
              desc: 'Export a professional toxicity report with flagged messages, severity scores, and health metrics. Ready for HR or compliance.',
              icon: (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
              ),
            },
          ].map((feature, i) => (
            <div
              key={feature.title}
              className={`rounded-lg border border-border bg-surface p-6 transition-all duration-normal hover:shadow-md hover:border-primary/20 animate-fade-in-up stagger-${i + 1}`}
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                {feature.icon}
              </div>
              <h3 className="text-[1.125rem] font-heading font-semibold text-text-primary">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm text-text-secondary leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Social proof */}
      <section className="border-t border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <h2 className="text-center text-[1.5rem] font-heading font-semibold text-text-primary mb-10">
            Trusted by community moderators
          </h2>
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              {
                quote: 'I paste overnight messages every morning — in 30 seconds I know if anything blew up.',
                role: 'Discord server admin, 12K members',
              },
              {
                quote: 'Replaced 4 hours of manual message review for an HR investigation with a 10-minute ToneGuard report.',
                role: 'HR Investigation Analyst',
              },
              {
                quote: 'My forum health score went from 65 to 92 in two months. I finally know where to focus moderation.',
                role: 'Indie SaaS founder',
              },
            ].map((testimonial, i) => (
              <div
                key={i}
                className={`rounded-lg border border-border bg-bg p-5 animate-fade-in-up stagger-${i + 1}`}
              >
                <p className="text-sm text-text-primary leading-relaxed italic">
                  &ldquo;{testimonial.quote}&rdquo;
                </p>
                <p className="mt-3 text-xs text-text-secondary font-medium">
                  — {testimonial.role}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing teaser */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20 text-center">
        <h2 className="text-[1.5rem] font-heading font-semibold text-text-primary">
          Simple, transparent pricing
        </h2>
        <p className="mt-2 text-text-secondary">
          Free forever for casual use. Upgrade when you need more.
        </p>
        <div className="mt-6">
          <Link href="/pricing">
            <Button variant="secondary" size="lg">
              View Pricing
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
