import type { AnalysisRow } from '@/types/analysis';
import { TOXICITY_ATTRIBUTES } from '@/types/analysis';
import { severityLabel } from '@/lib/utils';

export function exportCsv(rows: AnalysisRow[]) {
  const header = ['#', 'Message', ...TOXICITY_ATTRIBUTES, 'Severity'].join(',');

  const csvRows = rows.map((row) => {
    const message = `"${(row.message ?? '').replace(/"/g, '""')}"`;
    const scores = TOXICITY_ATTRIBUTES.map((attr) =>
      row.scores ? row.scores[attr].toFixed(4) : ''
    );
    const severity = severityLabel(row.severity);
    return [row.index + 1, message, ...scores, severity].join(',');
  });

  const csvContent = [header, ...csvRows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `toneguard-analysis-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();

  URL.revokeObjectURL(url);
}
