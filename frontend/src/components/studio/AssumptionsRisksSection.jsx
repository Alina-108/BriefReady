import { ShieldAlert, Wrench, CheckCircle2, Copy, Trash2 } from 'lucide-react';

export default function AssumptionsRisksSection({
  assumptions,
  contradictions,
  technicalConsiderations,
  verificationSummary,
  viewMode,
  onRemove,
  onCopy,
}) {
  // In Client View, keep the page calm and jargon-free: only show a friendly heads-up if there are timeline/scope tensions
  if (viewMode === 'client') {
    if (!contradictions?.length) {
      return null;
    }

    return (
      <section aria-labelledby="assumptions-heading" className="card border-amber-200/80 bg-amber-50/20 p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 id="assumptions-heading" className="font-heading text-lg font-bold text-ink">
            Friendly heads-up before we start
          </h2>
        </div>
        <p className="mt-1.5 text-sm text-ink-secondary">
          A quick note on timeline and scope so there are no surprises later.
        </p>
        <div className="mt-4 space-y-2.5">
          {contradictions.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-amber-200 bg-white p-4 text-sm"
            >
              <p className="font-semibold text-ink">{c.title}</p>
              <p className="mt-1 text-ink-secondary">{c.description}</p>
              {c.recommendation && (
                <p className="mt-2 text-xs text-ink">
                  <strong>Helpful next step:</strong> {c.recommendation}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="assumptions-heading" className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-ink-secondary">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 id="assumptions-heading" className="font-heading text-lg font-bold text-ink">
              Assumptions, Contradictions &amp; Technical Notes
            </h2>
          </div>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Developer audit of scope tensions, unresolved decisions, technical risks, and backend
            evidence verification metrics.
          </p>
        </div>

        <button type="button" onClick={onCopy} className="btn-ghost text-xs">
          <Copy className="h-3.5 w-3.5" />
          Copy section
        </button>
      </div>

      {/* Potential Contradictions / Tensions */}
      {contradictions?.length > 0 && (
        <div className="mt-4 space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-rose-700">
            Potential tensions or conflicting expectations ({contradictions.length})
          </h3>
          {contradictions.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-rose-200 bg-rose-50/40 p-4 text-sm"
            >
              <p className="font-semibold text-rose-900">{c.title}</p>
              <p className="mt-1 text-ink-secondary">{c.description}</p>
              {c.involvedPhrases?.length > 0 && (
                <p className="mt-1.5 text-xs text-ink-muted">
                  <strong>Triggered by:</strong>{' '}
                  {c.involvedPhrases.map((p) => `"${p}"`).join(', ')}
                </p>
              )}
              {c.recommendation && (
                <p className="mt-2 text-xs text-ink">
                  <strong>Suggested next step:</strong> {c.recommendation}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Assumptions & Unresolved Decisions */}
      <div className="mt-4 space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
          Unresolved decisions ({assumptions?.length || 0})
        </h3>
        {!assumptions?.length ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-4 text-sm text-ink-secondary">
            No extra assumptions flagged beyond the missing items above.
          </p>
        ) : (
          <ul className="space-y-2.5">
            {assumptions.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-surface/50 p-3.5 text-sm"
              >
                <div>
                  <p className="font-semibold text-ink">{item.title}</p>
                  <p className="mt-0.5 text-ink-secondary">{item.explanation}</p>
                  {item.impact && (
                    <p className="mt-1 text-xs text-ink-muted">
                      <strong>Impact:</strong> {item.impact}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onRemove('assumptionsAndDecisions', item.id)}
                  aria-label={`Remove ${item.title}`}
                  className="rounded-lg p-1.5 text-ink-muted hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Developer View: Technical Considerations & Evidence Verification Diagnostics */}
      {viewMode === 'developer' && (
        <div className="mt-6 space-y-5 border-t border-slate-200/80 pt-5">
          {technicalConsiderations?.length > 0 && (
            <div>
              <div className="mb-2.5 flex items-center gap-2">
                <Wrench className="h-4 w-4 text-brand-600" aria-hidden="true" />
                <h3 className="text-xs font-semibold uppercase tracking-wide text-ink">
                  Technical Considerations (Developer View)
                </h3>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2">
                {technicalConsiderations.map((tech) => (
                  <li
                    key={tech.id}
                    className="rounded-xl border border-brand-100 bg-brand-50/30 p-3.5 text-sm"
                  >
                    <p className="font-semibold text-ink">{tech.topic}</p>
                    <p className="mt-1 text-xs text-ink-secondary">{tech.developerNote}</p>
                    {tech.plainExplanation && (
                      <p className="mt-1.5 text-xs text-ink-muted">
                        <strong>In simple terms:</strong> {tech.plainExplanation}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {verificationSummary && (
            <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/30 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-emerald-800">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Backend Evidence Verification Report
              </div>
              <div className="mt-2.5 flex flex-wrap gap-x-6 gap-y-1.5 text-xs text-ink-secondary">
                <span>
                  Verified confirmed items:{' '}
                  <strong className="text-ink">{verificationSummary.verifiedConfirmedCount}</strong>
                </span>
                <span>
                  Verified unclear quotes:{' '}
                  <strong className="text-ink">{verificationSummary.verifiedUnclearCount}</strong>
                </span>
                <span>
                  Unsupported items downgraded:{' '}
                  <strong className="text-ink">{verificationSummary.downgradedCount}</strong>
                </span>
                <span>
                  Duplicates removed:{' '}
                  <strong className="text-ink">{verificationSummary.duplicatesRemoved}</strong>
                </span>
                <span>
                  Contradictions flagged:{' '}
                  <strong className="text-ink">{verificationSummary.contradictionsCount}</strong>
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
