'use client';

import { useState, useRef, useCallback } from 'react';
import Papa from 'papaparse';
import { Button } from '@/components/ui/Button';

interface CsvUploadProps {
  onMessages: (messages: string[]) => void;
  tierLimit: number;
  isAnalyzing: boolean;
}

type ParsedCsv = {
  headers: string[];
  rows: string[][];
  selectedColumn: number;
};

export function CsvUpload({ onMessages, tierLimit, isAnalyzing }: CsvUploadProps) {
  const [parsed, setParsed] = useState<ParsedCsv | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filename, setFilename] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      setError(null);
      setParsed(null);

      if (!file.name.endsWith('.csv') && !file.name.endsWith('.tsv')) {
        setError('Unsupported file format. Please upload a CSV or TSV file.');
        return;
      }

      setFilename(file.name);

      Papa.parse(file, {
        complete(results) {
          const data = results.data as string[][];
          if (data.length < 2) {
            setError('CSV file is empty or has no data rows.');
            return;
          }

          const headers = data[0];
          const rows = data.slice(1).filter((r) => r.some((c) => c?.trim()));

          // Auto-detect text column: longest average length
          let bestCol = 0;
          let bestAvg = 0;
          for (let c = 0; c < headers.length; c++) {
            const avg =
              rows.reduce((sum, row) => sum + (row[c]?.length ?? 0), 0) /
              rows.length;
            if (avg > bestAvg) {
              bestAvg = avg;
              bestCol = c;
            }
          }

          if (bestAvg < 3) {
            setError(
              'Could not detect a text column. Please select which column contains messages.'
            );
          }

          setParsed({ headers, rows, selectedColumn: bestCol });
        },
        error() {
          setError('Failed to parse CSV file.');
        },
      });
    },
    []
  );

  function handleAnalyze() {
    if (!parsed) return;
    const messages = parsed.rows
      .map((row) => row[parsed.selectedColumn]?.trim() ?? '')
      .filter((m) => m.length > 0);

    if (messages.length === 0) {
      setError('No messages found in selected column.');
      return;
    }

    if (messages.length > tierLimit) {
      setError(
        `This file contains ${messages.length} messages. Your plan supports ${tierLimit} per analysis.`
      );
      return;
    }

    onMessages(messages);
  }

  return (
    <div className="space-y-4">
      {!parsed ? (
        <div
          className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-10 transition-all duration-fast cursor-pointer ${
            dragOver
              ? 'border-primary bg-primary/5 scale-[1.01]'
              : 'border-border hover:border-primary/40 hover:bg-primary/[0.02]'
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const file = e.dataTransfer.files[0];
            if (file) handleFile(file);
          }}
          onClick={() => fileRef.current?.click()}
        >
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.tsv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-text-secondary mb-2">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          <p className="text-sm text-text-secondary">
            Drag and drop a CSV file, or click to browse
          </p>
          <p className="mt-1 text-xs text-text-secondary/60">
            Supports .csv and .tsv files
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm text-text-primary">
              <span className="font-medium">{filename}</span> — {parsed.rows.length} rows
            </p>
            <button
              onClick={() => {
                setParsed(null);
                setFilename(null);
                setError(null);
              }}
              className="text-xs text-text-secondary hover:text-text-primary"
            >
              Remove
            </button>
          </div>

          <div className="space-y-2">
            <label className="text-xs text-text-secondary">
              Message column:
            </label>
            <select
              value={parsed.selectedColumn}
              onChange={(e) =>
                setParsed({ ...parsed, selectedColumn: parseInt(e.target.value) })
              }
              className="w-full rounded-md border border-border bg-surface px-3 py-1.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              {parsed.headers.map((h, i) => (
                <option key={i} value={i}>
                  {h || `Column ${i + 1}`}
                </option>
              ))}
            </select>
          </div>

          {/* Preview first 5 rows */}
          <div className="overflow-auto rounded border border-border">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-bg">
                  {parsed.headers.map((h, i) => (
                    <th
                      key={i}
                      className={`px-2 py-1.5 text-left font-medium ${
                        i === parsed.selectedColumn
                          ? 'text-primary'
                          : 'text-text-secondary'
                      }`}
                    >
                      {h || `Col ${i + 1}`}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {parsed.rows.slice(0, 5).map((row, ri) => (
                  <tr key={ri} className="border-t border-border">
                    {row.map((cell, ci) => (
                      <td
                        key={ci}
                        className={`px-2 py-1.5 max-w-[200px] truncate ${
                          ci === parsed.selectedColumn
                            ? 'text-text-primary'
                            : 'text-text-secondary'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <Button onClick={handleAnalyze} disabled={isAnalyzing}>
              {isAnalyzing ? 'Analyzing...' : `Analyze ${parsed.rows.length} messages`}
            </Button>
          </div>
        </div>
      )}

      {error && <p className="text-sm text-error">{error}</p>}
    </div>
  );
}
