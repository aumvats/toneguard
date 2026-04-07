'use client';

import { formatETA } from '@/lib/utils';

interface ProgressBarProps {
  current: number;
  total: number;
}

export function ProgressBar({ current, total }: ProgressBarProps) {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0;
  const eta = formatETA(current, total);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs text-text-secondary">
        <span className="tabular-nums">
          Analyzing... {current}/{total} ({pct}%)
        </span>
        <span className="tabular-nums">{eta}</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-border/30 overflow-hidden">
        <div
          className="h-full rounded-full bg-primary transition-all duration-normal ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
