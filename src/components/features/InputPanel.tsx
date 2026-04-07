'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { CsvUpload } from './CsvUpload';

interface InputPanelProps {
  onAnalyze: (messages: string[], source: 'paste' | 'csv') => void;
  tierLimit: number;
  isAnalyzing: boolean;
}

export function InputPanel({ onAnalyze, tierLimit, isAnalyzing }: InputPanelProps) {
  const [activeTab, setActiveTab] = useState<'paste' | 'csv'>('paste');
  const [rawText, setRawText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const messages = rawText
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  const messageCount = messages.length;

  function handleAnalyze() {
    setError(null);
    if (messageCount === 0) {
      setError('Paste at least one message to analyze.');
      return;
    }
    if (messageCount > tierLimit) {
      setError(
        `Your plan supports up to ${tierLimit} messages per analysis. You have ${messageCount}.`
      );
      return;
    }
    onAnalyze(messages, 'paste');
  }

  return (
    <div className="rounded-lg border border-border bg-surface">
      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveTab('paste')}
          className={`flex-1 px-4 py-2.5 text-sm font-medium transition-all duration-fast relative ${
            activeTab === 'paste'
              ? 'text-primary'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Paste Text
          {activeTab === 'paste' && (
            <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-primary rounded-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('csv')}
          className={`flex-1 px-4 py-2.5 text-sm font-medium transition-all duration-fast relative ${
            activeTab === 'csv'
              ? 'text-primary'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Upload CSV
          {activeTab === 'csv' && (
            <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-primary rounded-full" />
          )}
        </button>
      </div>

      <div className="p-4">
        {activeTab === 'paste' ? (
          <div className="space-y-3">
            <textarea
              value={rawText}
              onChange={(e) => {
                setRawText(e.target.value);
                setError(null);
              }}
              placeholder="Paste up to 50 messages, one per line..."
              rows={8}
              disabled={isAnalyzing}
              className={`w-full rounded-md border bg-bg/30 px-3 py-2.5 text-sm text-text-primary placeholder:text-text-secondary/60 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/30 focus:bg-surface resize-y transition-all duration-fast ${
                error ? 'border-error' : 'border-border'
              }`}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-text-secondary">
                {messageCount > 0
                  ? `${messageCount} message${messageCount !== 1 ? 's' : ''} detected`
                  : 'One message per line'}
              </span>
              <Button onClick={handleAnalyze} disabled={isAnalyzing}>
                {isAnalyzing ? 'Analyzing...' : 'Analyze'}
              </Button>
            </div>
            {error && (
              <p className="text-sm text-error">{error}</p>
            )}
          </div>
        ) : (
          <CsvUpload
            onMessages={(msgs) => onAnalyze(msgs, 'csv')}
            tierLimit={tierLimit}
            isAnalyzing={isAnalyzing}
          />
        )}
      </div>
    </div>
  );
}
