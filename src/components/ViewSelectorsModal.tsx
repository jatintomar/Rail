import React, { useEffect, useState } from 'react';
import { RotateCcw, Save, X } from 'lucide-react';

interface ViewSelectorsModalProps {
  isOpen: boolean;
  selectors: Record<string, string>;
  onSave: (updated: Record<string, string>) => void;
  onReset: () => Record<string, string>;
  onClose: () => void;
}

export const ViewSelectorsModal: React.FC<ViewSelectorsModalProps> = ({
  isOpen,
  selectors,
  onSave,
  onReset,
  onClose,
}) => {
  const [rawText, setRawText] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setRawText(JSON.stringify(selectors, null, 2));
      setErrorMsg(null);
    }
  }, [isOpen, selectors]);

  if (!isOpen) return null;

  const handleSave = () => {
    try {
      const parsed = JSON.parse(rawText);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        setErrorMsg('Root value must be a JSON object mapping keys to CSS selectors.');
        return;
      }
      const cleaned: Record<string, string> = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (k.trim() && typeof v === 'string' && v.trim()) {
          cleaned[k.trim()] = v.trim();
        }
      }
      onSave(cleaned);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid JSON syntax.');
    }
  };

  const handleReset = () => {
    const defaults = onReset();
    setRawText(JSON.stringify(defaults, null, 2));
    setErrorMsg(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="selectors-dialog-title"
    >
      <div className="w-full max-w-2xl rounded-xl border border-violet-900/60 bg-[#141422] shadow-2xl">
        <div className="flex items-center justify-between border-b border-violet-950/80 px-6 py-4">
          <div>
            <h2 id="selectors-dialog-title" className="font-display text-lg font-semibold text-white">
              Saved Selectors (selectors.json)
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Mirrors SharedPreferences storage in SelectorManager.kt · Edit keys manually or reset to defaults
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-[#1E1E2E] hover:text-white focus-visible:outline-2 focus-visible:outline-violet-500"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          <textarea
            value={rawText}
            onChange={(e) => {
              setRawText(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            spellCheck={false}
            rows={16}
            className="w-full rounded-lg border border-violet-900/50 bg-[#0B0B14] p-4 font-mono text-xs leading-relaxed text-slate-100 focus:border-violet-500 focus:outline-none"
          />

          {errorMsg && (
            <p className="mt-3 text-xs font-medium text-rose-400" role="alert">
              JSON Validation Error: {errorMsg}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-violet-950/80 px-6 py-4">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-lg border border-violet-900/60 bg-[#1E1E2E] px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-violet-500/60 hover:text-white whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to Defaults
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-[#1E1E2E] hover:text-white whitespace-nowrap shrink-0"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-violet-500 whitespace-nowrap shrink-0"
            >
              <Save className="h-3.5 w-3.5" />
              Save Selectors
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
