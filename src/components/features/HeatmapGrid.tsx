'use client';

import { useState, useRef, useCallback } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import type { AnalysisRow, SortField, SortDirection, ToxicityAttribute } from '@/types/analysis';
import { TOXICITY_ATTRIBUTES } from '@/types/analysis';
import { isFlagged } from '@/lib/utils';
import { HeatmapRow } from './HeatmapRow';
import { MessageDetail } from './MessageDetail';

interface HeatmapGridProps {
  rows: AnalysisRow[];
  totalExpected: number;
  isStreaming: boolean;
  flaggedOnly: boolean;
  sortField: SortField;
  sortDirection: SortDirection;
  onSortChange: (field: SortField) => void;
  onRetry?: (index: number) => void;
}

function sortRows(
  rows: AnalysisRow[],
  field: SortField,
  direction: SortDirection
): AnalysisRow[] {
  return [...rows].sort((a, b) => {
    let aVal: number;
    let bVal: number;

    if (field === 'index') {
      aVal = a.index;
      bVal = b.index;
    } else if (field === 'severity') {
      const order = { severe: 4, high: 3, medium: 2, low: 1, error: 0 };
      aVal = order[a.severity];
      bVal = order[b.severity];
    } else {
      aVal = a.scores?.[field as ToxicityAttribute] ?? -1;
      bVal = b.scores?.[field as ToxicityAttribute] ?? -1;
    }

    return direction === 'asc' ? aVal - bVal : bVal - aVal;
  });
}

const COLUMN_LABELS: Record<string, string> = {
  TOXICITY: 'Toxic',
  SEVERE_TOXICITY: 'Severe',
  INSULT: 'Insult',
  PROFANITY: 'Profanity',
  THREAT: 'Threat',
  IDENTITY_ATTACK: 'Identity',
};

export function HeatmapGrid({
  rows,
  totalExpected,
  isStreaming,
  flaggedOnly,
  sortField,
  sortDirection,
  onSortChange,
  onRetry,
}: HeatmapGridProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const parentRef = useRef<HTMLDivElement>(null);

  const filteredRows = flaggedOnly
    ? rows.filter((r) => r.scores && isFlagged(r.scores))
    : rows;

  const sortedRows = sortRows(filteredRows, sortField, sortDirection);

  const useVirtual = sortedRows.length > 200;

  const virtualizer = useVirtualizer({
    count: sortedRows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 44,
    overscan: 20,
    enabled: useVirtual,
  });

  const toggleExpand = useCallback((index: number) => {
    setExpandedIndex((prev) => (prev === index ? null : index));
  }, []);

  if (rows.length === 0 && !isStreaming) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-text-secondary/40 mb-3">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M3 9h18M9 3v18" />
        </svg>
        <p className="text-text-secondary text-sm">
          Paste messages or upload a CSV to see the toxicity heatmap
        </p>
      </div>
    );
  }

  function SortHeader({ field, label }: { field: SortField; label: string }) {
    const isActive = sortField === field;
    return (
      <th
        className={`px-2 py-2.5 text-xs font-semibold cursor-pointer select-none whitespace-nowrap transition-colors duration-fast ${
          isActive
            ? 'text-primary'
            : 'text-text-secondary hover:text-text-primary'
        }`}
        onClick={() => onSortChange(field)}
      >
        <span className="inline-flex items-center gap-0.5">
          {label}
          {isActive && (
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={`transition-transform duration-fast ${sortDirection === 'asc' ? '' : 'rotate-180'}`}>
              <polyline points="18 15 12 9 6 15" />
            </svg>
          )}
        </span>
      </th>
    );
  }

  return (
    <div
      ref={parentRef}
      className="overflow-auto rounded-lg border border-border bg-surface"
      style={useVirtual ? { maxHeight: '600px' } : undefined}
    >
      <table className="w-full text-left">
        <thead className="sticky top-0 z-10 bg-surface/95 backdrop-blur-sm border-b border-border">
          <tr>
            <SortHeader field="index" label="#" />
            <th className="px-3 py-2.5 text-xs font-semibold text-text-secondary">
              Message
            </th>
            {TOXICITY_ATTRIBUTES.map((attr) => (
              <SortHeader
                key={attr}
                field={attr}
                label={COLUMN_LABELS[attr]}
              />
            ))}
            <SortHeader field="severity" label="Severity" />
          </tr>
        </thead>
        <tbody>
          {useVirtual ? (
            <>
              {virtualizer.getVirtualItems().length > 0 && (
                <tr>
                  <td
                    colSpan={9}
                    style={{
                      height: virtualizer.getVirtualItems()[0]?.start ?? 0,
                    }}
                  />
                </tr>
              )}
              {virtualizer.getVirtualItems().map((virtualRow) => {
                const row = sortedRows[virtualRow.index];
                return (
                  <HeatmapRow
                    key={row.index}
                    row={row}
                    isExpanded={expandedIndex === row.index}
                    onClick={() => toggleExpand(row.index)}
                    onRetry={onRetry}
                  />
                );
              })}
              {virtualizer.getVirtualItems().length > 0 && (
                <tr>
                  <td
                    colSpan={9}
                    style={{
                      height:
                        virtualizer.getTotalSize() -
                        (virtualizer.getVirtualItems().at(-1)?.end ?? 0),
                    }}
                  />
                </tr>
              )}
            </>
          ) : (
            sortedRows.map((row) => (
              <HeatmapRow
                key={row.index}
                row={row}
                isExpanded={expandedIndex === row.index}
                onClick={() => toggleExpand(row.index)}
                onRetry={onRetry}
              />
            ))
          )}

          {isStreaming && rows.length < totalExpected && (
            <tr>
              <td colSpan={9} className="px-3 py-3">
                <div className="flex items-center gap-2 text-xs text-text-secondary">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/40" />
                    <span className="inline-flex h-2 w-2 rounded-full bg-primary" />
                  </span>
                  Analyzing messages...
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {expandedIndex !== null && (() => {
        const expandedRow = rows.find((r) => r.index === expandedIndex);
        return expandedRow ? (
          <MessageDetail row={expandedRow} onClose={() => setExpandedIndex(null)} />
        ) : null;
      })()}
    </div>
  );
}
