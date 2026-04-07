'use client';

import { calcHealthScore } from '@/lib/utils';

interface SummaryBarProps {
  analyzed: number;
  total: number;
  flagged: number;
}

export function SummaryBar({ analyzed, total, flagged }: SummaryBarProps) {
  const healthScore = calcHealthScore(analyzed, flagged);

  return (
    <div className="flex flex-wrap items-center gap-5 rounded-lg border border-border bg-surface px-5 py-3.5">
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-text-secondary">Analyzed</span>
        <span className="text-sm font-semibold text-text-primary tabular-nums">
          {analyzed}/{total}
        </span>
      </div>

      <div className="h-4 w-px bg-border" />

      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-text-secondary">Flagged</span>
        <span className={`text-sm font-semibold tabular-nums ${flagged > 0 ? 'text-error' : 'text-success'}`}>
          {flagged}
        </span>
      </div>

      <div className="h-4 w-px bg-border" />

      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-text-secondary">Health Score</span>
        <span
          className={`text-sm font-semibold tabular-nums ${
            healthScore === null
              ? 'text-text-secondary'
              : healthScore >= 80
              ? 'text-success'
              : healthScore >= 50
              ? 'text-warning'
              : 'text-error'
          }`}
        >
          {healthScore !== null ? `${healthScore}/100` : '—'}
        </span>
      </div>
    </div>
  );
}
