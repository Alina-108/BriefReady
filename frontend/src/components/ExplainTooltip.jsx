import { useState } from 'react';
import { HelpCircle, X } from 'lucide-react';
import { GLOSSARY } from '../data/glossary.js';

export default function ExplainTooltip({ term, customExplanation, label = 'Explain this' }) {
  const [open, setOpen] = useState(false);

  const entry = GLOSSARY[term];
  const title = entry?.title || term;
  const text = customExplanation || entry?.explanation;

  if (!text) return null;

  return (
    <span className="inline-block">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700 transition-colors hover:bg-brand-100"
      >
        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{label}</span>
      </button>

      {open && (
        <div className="mt-2 rounded-xl border border-brand-200 bg-brand-50/70 p-3 text-left text-xs leading-relaxed text-ink-secondary">
          <div className="flex items-start justify-between gap-2">
            <strong className="font-semibold text-ink">{title}</strong>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close explanation"
              className="rounded p-0.5 text-slate-400 hover:bg-white hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1">{text}</p>
        </div>
      )}
    </span>
  );
}
