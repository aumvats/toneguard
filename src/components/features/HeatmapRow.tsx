'use client';

import type { AnalysisRow } from '@/types/analysis';
import { TOXICITY_ATTRIBUTES } from '@/types/analysis';
import { scoreToColor, severityLabel, severityColor, truncate, isFlagged } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';

interface HeatmapRowProps {
  row: AnalysisRow;
  isExpanded: boolean;
  onClick: () => void;
  onRetry?: (index: number) => void;
}

function ScoreCell({ score }: { score: number }) {
  const color = scoreToColor(score);
  return (
    <td className="px-2 py-2.5 text-center">
      <span className={`inline-block rounded-sm px-2 py-0.5 text-xs font-medium tabular-nums ${color}`}>
        {score.toFixed(2)}
      </span>
    </td>
  );
}

export function HeatmapRow({ row, isExpanded, onClick, onRetry }: HeatmapRowProps) {
  const flagged = row.scores ? isFlagged(row.scores) : false;

  return (
    <tr
      className={`animate-fade-in cursor-pointer border-b border-border/60 transition-colors duration-fast hover:bg-primary/[0.03] even:bg-bg/30 ${
        flagged ? 'animate-pulse-red' : ''
      } ${isExpanded ? 'bg-primary/5' : ''}`}
      onClick={onClick}
    >
      <td className="px-3 py-2.5 text-xs text-text-secondary tabular-nums w-12">
        {row.index + 1}
      </td>
      <td className="px-3 py-2.5 text-sm text-text-primary max-w-[200px]">
        <span className="block truncate">{truncate(row.message, 40)}</span>
      </td>

      {row.error ? (
        <td colSpan={6} className="px-3 py-2.5 text-center">
          <span className="text-xs text-text-secondary">
            ⚠ Could not analyze
          </span>
          {onRetry && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRetry(row.index);
              }}
              className="ml-2 text-xs text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded"
            >
              Retry
            </button>
          )}
        </td>
      ) : row.scores ? (
        TOXICITY_ATTRIBUTES.map((attr) => (
          <ScoreCell key={attr} score={row.scores![attr]} />
        ))
      ) : (
        <td colSpan={6} className="px-3 py-2.5">
          <div className="h-4 w-full rounded-sm animate-skeleton" />
        </td>
      )}

      <td className="px-3 py-2.5 text-center">
        {row.severity !== 'error' ? (
          <Badge className={severityColor(row.severity)}>
            {severityLabel(row.severity)}
          </Badge>
        ) : (
          <Badge className="bg-border/50 text-text-secondary">ERROR</Badge>
        )}
      </td>
    </tr>
  );
}
