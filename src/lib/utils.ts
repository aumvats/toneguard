import { type ToxicityScores, type Severity, TOXICITY_ATTRIBUTES } from '@/types/analysis';

export function calcHealthScore(analyzed: number, flagged: number): number | null {
  if (analyzed === 0) return null;
  return Math.round((1 - flagged / analyzed) * 100);
}

export function scoreToSeverity(scores: ToxicityScores): Severity {
  const max = Math.max(...TOXICITY_ATTRIBUTES.map((a) => scores[a]));
  if (max > 0.9) return 'severe';
  if (max > 0.7) return 'high';
  if (max >= 0.3) return 'medium';
  return 'low';
}

export function scoreToColor(score: number): string {
  if (score > 0.7) return 'bg-error/20 text-error';
  if (score >= 0.3) return 'bg-warning/20 text-warning';
  return 'bg-success/20 text-success';
}

export function scoreToColorHex(score: number): string {
  if (score > 0.7) return '#EF4444';
  if (score >= 0.3) return '#F59E0B';
  return '#10B981';
}

export function severityLabel(severity: Severity): string {
  switch (severity) {
    case 'severe': return 'SEVERE';
    case 'high': return 'HIGH';
    case 'medium': return 'MEDIUM';
    case 'low': return 'LOW';
    case 'error': return 'ERROR';
  }
}

export function severityColor(severity: Severity): string {
  switch (severity) {
    case 'severe': return 'bg-error/20 text-error';
    case 'high': return 'bg-error/10 text-error';
    case 'medium': return 'bg-warning/20 text-warning';
    case 'low': return 'bg-success/20 text-success';
    case 'error': return 'bg-border text-text-secondary';
  }
}

export function isFlagged(scores: ToxicityScores): boolean {
  return TOXICITY_ATTRIBUTES.some((a) => scores[a] > 0.7);
}

export function formatDateUTC(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.slice(0, length) + '...';
}

export function formatETA(current: number, total: number): string {
  const remaining = total - current;
  if (remaining <= 0) return 'Complete';
  const seconds = remaining;
  if (seconds < 60) return `~${seconds}s remaining`;
  const minutes = Math.ceil(seconds / 60);
  return `~${minutes} min remaining`;
}
