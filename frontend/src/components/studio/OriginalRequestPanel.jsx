import { useState, useEffect } from 'react';
import { FileText, ChevronDown, ChevronUp, Copy } from 'lucide-react';

export default function OriginalRequestPanel({
  originalRequest,
  source,
  viewMode = 'client',
  onCopy,
}) {
  const [expanded, setExpanded] = useState(viewMode === 'developer');

  useEffect(() => {
    setExpanded(viewMode === 'developer');
  }, [viewMode]);

  return (
    <section aria-labelledby="original-request-heading" className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-ink-secondary">
            <FileText className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 id="original-request-heading" className="font-heading text-base font-bold text-ink">
              {viewMode === 'client'
                ? 'Your original message'
                : 'Original Client Request (Source of Truth)'}
            </h2>
            <p className="text-xs text-ink-muted">
              {viewMode === 'client'
                ? 'Saved for reference so you can compare your starting idea with the brief above'
                : source === 'discovery'
                ? 'Generated from Guided Project Discovery and verified by the analyser'
                : 'Exact verbatim message used by the backend for evidence quote verification'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={onCopy} className="btn-ghost text-xs">
            <Copy className="h-3.5 w-3.5" />
            Copy original
          </button>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="btn-ghost text-xs"
            aria-expanded={expanded}
          >
            {expanded ? (
              <>
                Hide <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                Show <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>
      </div>

      {expanded && (
        <blockquote className="mt-4 whitespace-pre-wrap rounded-xl border border-slate-200/80 bg-surface p-4 text-sm leading-relaxed text-ink">
          &ldquo;{originalRequest}&rdquo;
        </blockquote>
      )}
    </section>
  );
}
