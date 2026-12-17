import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import { ANDROID_FILES, AndroidSourceFile } from '../data/androidFiles';
import { triggerFileDownload } from '../utils/zipExport';

interface CodeStudioViewProps {
  onDownloadBundle: () => void;
}

export const CodeStudioView: React.FC<CodeStudioViewProps> = ({ onDownloadBundle }) => {
  const [selectedId, setSelectedId] = useState<string>(ANDROID_FILES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeFile: AndroidSourceFile = useMemo(
    () => ANDROID_FILES.find((f) => f.id === selectedId) || ANDROID_FILES[0],
    [selectedId]
  );

  const lines = useMemo(() => activeFile.content.split('\n'), [activeFile.content]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedId(activeFile.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      const area = document.createElement('textarea');
      area.value = activeFile.content;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopiedId(activeFile.id);
      setTimeout(() => setCopiedId(null), 1800);
    }
  };

  const handleDownloadSingle = () => {
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    triggerFileDownload(blob, activeFile.fileName);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[290px_minmax(0,1fr)]">
      {/* Left File Navigator */}
      <aside className="space-y-4">
        <div className="rounded-xl border border-violet-900/50 bg-[#141422] p-4">
          <h2 className="font-display text-sm font-semibold text-white">
            Android Source Files ({ANDROID_FILES.length})
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Complete, non-truncated modules for package com.tatkal.auto (Min SDK 26 · Target SDK 36).
          </p>

          <div className="mt-3 max-h-[540px] space-y-1 overflow-y-auto pr-1">
            {ANDROID_FILES.map((file) => {
              const isSelected = file.id === activeFile.id;
              return (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => setSelectedId(file.id)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left transition-colors ${
                    isSelected
                      ? 'border border-violet-600/60 bg-violet-950/60 text-violet-200'
                      : 'border border-transparent text-slate-300 hover:bg-[#1E1E2E] hover:text-white'
                  }`}
                >
                  <FileCode2 className="h-4 w-4 shrink-0 text-violet-400" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-mono text-xs font-medium">{file.fileName}</div>
                    <div className="truncate text-[11px] text-slate-500">
                      {file.language.toUpperCase()} · {file.content.split('\n').length} lines
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 border-t border-violet-950/80 pt-4">
            <button
              type="button"
              onClick={onDownloadBundle}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-violet-500 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Export All as Android ZIP
            </button>
          </div>
        </div>
      </aside>

      {/* Main Code Viewer */}
      <section className="overflow-hidden rounded-xl border border-violet-900/50 bg-[#141422]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-violet-950/80 px-6 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-mono font-semibold text-white">{activeFile.fileName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono truncate">{activeFile.relativePath}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{lines.length} lines</span>
            </div>
            <p className="mt-1 text-xs text-slate-400">{activeFile.summary}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadSingle}
              className="inline-flex items-center gap-1.5 rounded-lg border border-violet-900/60 bg-[#1E1E2E] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-violet-500/60 hover:text-white whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Download File
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-violet-500 whitespace-nowrap shrink-0"
            >
              {copiedId === activeFile.id ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Code
                </>
              )}
            </button>
          </div>
        </div>

        <div className="max-h-[680px] overflow-auto bg-[#080810] p-4 text-slate-100">
          <table className="w-full border-collapse font-mono text-xs leading-relaxed">
            <tbody>
              {lines.map((line, index) => (
                <tr key={index} className="hover:bg-[#141422]">
                  <td className="w-12 select-none pr-4 text-right text-slate-600 tabular-nums">
                    {index + 1}
                  </td>
                  <td className="whitespace-pre text-slate-200">{line || ' '}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
