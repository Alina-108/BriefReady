import { useState } from 'react';
import { GitCompare, ArrowRight, CheckCircle2, PlusCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { computeBriefDiff } from '../../utils/briefDiff.js';

/**
 * Side-by-side Before vs. After Version Diff Panel (Improvement 3).
 * Appears whenever a brief is updated from client answers so both parties
 * can immediately see how clarity, confirmed requirements, and open risks improved.
 */
export default function VersionDiffPanel({ previousBrief, currentBrief }) {
  const [expanded, setExpanded] = useState(true);
  const diff = computeBriefDiff(previousBrief, currentBrief);

  if (!diff) return null;

  const formatDelta = (delta, goodWhenPositive = true) => {
    if (delta === 0) return { text: 'No change', cls: 'text-ink-muted' };
    const sign = delta > 0 ? `+${delta}` : String(delta);
    const isGood = goodWhenPositive ? delta > 0 : delta < 0;
    return {
      text: sign,
      cls: isGood ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold',
    };
  };

  const confirmedDelta = formatDelta(diff.counts.confirmed.delta, true);
  const unclearDelta = formatDelta(diff.counts.unclear.delta, false);
  const missingDelta = formatDelta(diff.counts.missing.delta, false);
  const pagesDelta = formatDelta(diff.counts.pages.delta, true);

  return (
    <section
      aria-labelledby="version-diff-heading"
      className="card border-emerald-200/80 bg-emerald-50/20 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
            <GitCompare className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 id="version-diff-heading" className="font-heading text-base font-bold text-ink">
            Version Diff: Before vs. After Clarification
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
            <span>{diff.clarity.before}</span>
            <ArrowRight className="h-3 w-3" />
            <span>{diff.clarity.after}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="btn-ghost text-xs"
          aria-expanded={expanded}
        >
          {expanded ? (
            <>
              Hide diff <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              Show diff <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>

      {expanded && (
        <div className="mt-4 space-y-4">
          {/* Metric comparison cards */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200/80 bg-white p-3">
              <p className="text-[11px] font-medium text-ink-muted">Confirmed</p>
              <p className="mt-1 flex items-baseline gap-1.5 text-sm font-bold text-ink">
                <span>
                  {diff.counts.confirmed.before} → {diff.counts.confirmed.after}
                </span>
                <span className={`text-xs ${confirmedDelta.cls}`}>({confirmedDelta.text})</span>
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white p-3">
              <p className="text-[11px] font-medium text-ink-muted">Unclear</p>
              <p className="mt-1 flex items-baseline gap-1.5 text-sm font-bold text-ink">
                <span>
                  {diff.counts.unclear.before} → {diff.counts.unclear.after}
                </span>
                <span className={`text-xs ${unclearDelta.cls}`}>({unclearDelta.text})</span>
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white p-3">
              <p className="text-[11px] font-medium text-ink-muted">Missing</p>
              <p className="mt-1 flex items-baseline gap-1.5 text-sm font-bold text-ink">
                <span>
                  {diff.counts.missing.before} → {diff.counts.missing.after}
                </span>
                <span className={`text-xs ${missingDelta.cls}`}>({missingDelta.text})</span>
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white p-3">
              <p className="text-[11px] font-medium text-ink-muted">Mapped Pages</p>
              <p className="mt-1 flex items-baseline gap-1.5 text-sm font-bold text-ink">
                <span>
                  {diff.counts.pages.before} → {diff.counts.pages.after}
                </span>
                <span className={`text-xs ${pagesDelta.cls}`}>({pagesDelta.text})</span>
              </p>
            </div>
          </div>

          {/* Side-by-side itemized changes */}
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-emerald-200/70 bg-white p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-700">
                <PlusCircle className="h-3.5 w-3.5" />
                Newly Confirmed Requirements ({diff.newlyConfirmed.length})
              </p>
              {diff.newlyConfirmed.length === 0 ? (
                <p className="mt-2 text-xs text-ink-muted">
                  Existing confirmed items were refined in this version.
                </p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {diff.newlyConfirmed.map((item) => (
                    <li
                      key={item.id || item.title}
                      className="rounded-lg bg-emerald-50/60 px-2.5 py-1.5 text-xs text-emerald-900"
                    >
                      <strong>+ {item.title}</strong>
                      {item.simpleExplanation ? ` — ${item.simpleExplanation}` : ''}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-brand-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Resolved Uncertainties &amp; Missing Decisions (
                {diff.resolvedUnclear.length + diff.resolvedMissing.length})
              </p>
              {diff.resolvedUnclear.length + diff.resolvedMissing.length === 0 ? (
                <p className="mt-2 text-xs text-ink-muted">
                  Answer more questions below to resolve remaining uncertainties.
                </p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {diff.resolvedUnclear.map((u) => (
                    <li
                      key={u.id || u.title}
                      className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-ink-secondary line-through"
                    >
                      ✓ Clarified: {u.title}
                    </li>
                  ))}
                  {diff.resolvedMissing.map((m) => (
                    <li
                      key={m.id || m.title}
                      className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-ink-secondary line-through"
                    >
                      ✓ Decided: {m.title}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
