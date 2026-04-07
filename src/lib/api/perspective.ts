import type { ToxicityScores, AnalysisRow } from '@/types/analysis';
import { scoreToSeverity } from '@/lib/utils';

type RowEvent = {
  index: number;
  scores: ToxicityScores | null;
  error: string | null;
};

type OnRow = (row: AnalysisRow) => void;
type OnFatal = (message: string) => void;
type OnComplete = () => void;

export function analyzeMessages(
  messages: string[],
  onRow: OnRow,
  onFatal: OnFatal,
  onComplete: OnComplete
): { abort: () => void } {
  const abortController = new AbortController();

  (async () => {
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages }),
        signal: abortController.signal,
      });

      if (!res.ok) {
        onFatal(`Server error: ${res.status} ${res.statusText}`);
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) {
        onFatal('Failed to open stream');
        return;
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        let currentEvent = '';

        for (const line of lines) {
          if (line.startsWith('event: ')) {
            currentEvent = line.slice(7).trim();
          } else if (line.startsWith('data: ')) {
            const dataStr = line.slice(6);
            try {
              const data = JSON.parse(dataStr);

              if (currentEvent === 'row') {
                const rowData = data as RowEvent;
                const row: AnalysisRow = {
                  index: rowData.index,
                  message: messages[rowData.index],
                  scores: rowData.scores,
                  error: rowData.error,
                  severity: rowData.scores
                    ? scoreToSeverity(rowData.scores)
                    : 'error',
                };
                onRow(row);
              } else if (currentEvent === 'fatal') {
                onFatal(data.message);
                return;
              } else if (currentEvent === 'complete') {
                onComplete();
                return;
              }
            } catch {
              // Malformed JSON line — skip
            }
            currentEvent = '';
          }
        }
      }

      // Stream ended without complete event
      onComplete();
    } catch (err: unknown) {
      if (abortController.signal.aborted) return;
      const message =
        err instanceof Error ? err.message : 'Connection failed';
      onFatal(message);
    }
  })();

  return {
    abort() {
      abortController.abort();
    },
  };
}
