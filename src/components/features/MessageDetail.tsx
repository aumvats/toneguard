'use client';

import type { AnalysisRow } from '@/types/analysis';
import { TOXICITY_ATTRIBUTES } from '@/types/analysis';
import { scoreToColorHex, severityLabel, severityColor } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';

interface MessageDetailProps {
  row: AnalysisRow;
  onClose: () => void;
}

export function MessageDetail({ row, onClose }: MessageDetailProps) {
  if (!row.scores) return null;

  return (
    <div className="animate-slide-down border-t border-border bg-bg/50 p-5">
      <div className="mx-auto max-w-3xl">
        <div className="mb-4 flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-medium text-text-secondary">Message #{row.index + 1}</span>
            <Badge className={severityColor(row.severity)}>
              {severityLabel(row.severity)}
            </Badge>
          </div>
          <button
            onClick={onClose}
            aria-label="Close message detail"
            className="rounded p-0.5 text-text-secondary hover:text-text-primary hover:bg-border/30 transition-all duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <p className="mb-5 rounded-md border border-border bg-surface p-3.5 text-sm text-text-primary leading-relaxed">
          {row.message}
        </p>

        <div className="space-y-2.5">
          {TOXICITY_ATTRIBUTES.map((attr) => {
            const score = row.scores![attr];
            const pct = Math.round(score * 100);
            return (
              <div key={attr} className="flex items-center gap-3">
                <span className="w-28 text-xs text-text-secondary shrink-0 capitalize">
                  {attr.replace(/_/g, ' ').toLowerCase()}
                </span>
                <div className="flex-1 h-4 rounded-sm bg-border/20 overflow-hidden">
                  <div
                    className="h-full rounded-sm transition-all duration-normal ease-out"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: scoreToColorHex(score),
                    }}
                  />
                </div>
                <span className="w-12 text-right text-xs font-semibold tabular-nums text-text-primary">
                  {score.toFixed(2)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
