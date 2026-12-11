import { useState } from 'react';
import { CheckCircle2, Copy, Plus, Pencil, Trash2, Check, X, Quote } from 'lucide-react';
import ExplainTooltip from '../ExplainTooltip.jsx';

export default function ConfirmedSection({
  items,
  viewMode,
  onUpdate,
  onAdd,
  onRemove,
  onCopy,
}) {
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState({});
  const [adding, setAdding] = useState(false);
  const [newItem, setNewItem] = useState({ title: '', simpleExplanation: '', evidenceQuote: '' });

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditDraft({
      title: item.title,
      simpleExplanation: item.simpleExplanation,
      developerDetail: item.developerDetail || '',
      evidenceQuote: item.evidenceQuote || '',
    });
  };

  const saveEdit = (id) => {
    if (!editDraft.title?.trim()) return;
    onUpdate('confirmedRequirements', id, {
      title: editDraft.title.trim(),
      simpleExplanation: editDraft.simpleExplanation.trim(),
      developerDetail: editDraft.developerDetail.trim() || editDraft.simpleExplanation.trim(),
      evidenceQuote: editDraft.evidenceQuote.trim(),
    });
    setEditingId(null);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newItem.title.trim()) return;
    onAdd('confirmedRequirements', {
      title: newItem.title.trim(),
      simpleExplanation:
        newItem.simpleExplanation.trim() || 'Added manually during brief review.',
      developerDetail:
        newItem.simpleExplanation.trim() || 'Manually confirmed requirement.',
      evidenceQuote: newItem.evidenceQuote.trim(),
      verificationStatus: newItem.evidenceQuote.trim() ? 'manual' : 'manual',
    });
    setNewItem({ title: '', simpleExplanation: '', evidenceQuote: '' });
    setAdding(false);
  };

  return (
    <section aria-labelledby="confirmed-heading" className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 id="confirmed-heading" className="font-heading text-lg font-bold text-ink">
              {viewMode === 'client'
                ? 'What we understood about your project'
                : 'Confirmed Requirements'}
            </h2>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              {items.length}
            </span>
          </div>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Only items directly supported by the original wording appear here.{' '}
            <ExplainTooltip term="Evidence Verification" label="How is this verified?" />
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={onCopy} className="btn-ghost text-xs">
            <Copy className="h-3.5 w-3.5" />
            Copy section
          </button>
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            className="btn-secondary px-3 py-1.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            Add item
          </button>
        </div>
      </div>

      {adding && (
        <form
          onSubmit={handleAdd}
          className="mt-4 space-y-3 rounded-xl border border-brand-200 bg-brand-50/40 p-4"
        >
          <p className="text-xs font-semibold text-ink">Add a confirmed requirement</p>
          <input
            type="text"
            value={newItem.title}
            onChange={(e) => setNewItem((p) => ({ ...p, title: e.target.value }))}
            placeholder="Requirement title (e.g., Mobile-friendly product pages)"
            className="input-base py-2"
            required
          />
          <textarea
            rows={2}
            value={newItem.simpleExplanation}
            onChange={(e) => setNewItem((p) => ({ ...p, simpleExplanation: e.target.value }))}
            placeholder="Short explanation in simple terms"
            className="input-base py-2"
          />
          <input
            type="text"
            value={newItem.evidenceQuote}
            onChange={(e) => setNewItem((p) => ({ ...p, evidenceQuote: e.target.value }))}
            placeholder="Optional: exact phrase or client confirmation note"
            className="input-base py-2"
          />
          <div className="flex items-center gap-2">
            <button type="submit" className="btn-primary px-3.5 py-1.5 text-xs">
              Add requirement
            </button>
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="btn-ghost text-xs"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-5 text-sm text-ink-secondary">
          <p className="font-medium text-ink">No clearly confirmed requirements yet.</p>
          <p className="mt-1">
            The original request was very brief or open-ended, so BriefReady did not guess or invent
            requirements. Check the clarification questions below or click{' '}
            <strong>Add item</strong> once the client confirms details.
          </p>
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((item) => {
            const isEditing = editingId === item.id;
            return (
              <li
                key={item.id}
                className="rounded-xl border border-slate-200/80 bg-surface/50 p-4 transition-colors hover:border-slate-300/80"
              >
                {isEditing ? (
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={editDraft.title}
                      onChange={(e) =>
                        setEditDraft((d) => ({ ...d, title: e.target.value }))
                      }
                      className="input-base py-2 font-medium"
                    />
                    <textarea
                      rows={2}
                      value={editDraft.simpleExplanation}
                      onChange={(e) =>
                        setEditDraft((d) => ({ ...d, simpleExplanation: e.target.value }))
                      }
                      className="input-base py-2"
                      placeholder="Explanation in simple terms"
                    />
                    {viewMode === 'developer' && (
                      <textarea
                        rows={2}
                        value={editDraft.developerDetail}
                        onChange={(e) =>
                          setEditDraft((d) => ({ ...d, developerDetail: e.target.value }))
                        }
                        className="input-base py-2"
                        placeholder="Developer detail"
                      />
                    )}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => saveEdit(item.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
                      >
                        <Check className="h-3.5 w-3.5" /> Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-ink-secondary hover:bg-slate-50"
                      >
                        <X className="h-3.5 w-3.5" /> Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-sans text-sm font-semibold text-ink">
                          {item.title}
                        </h3>
                        {viewMode === 'developer' &&
                          (item.verificationStatus === 'verified' ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" />
                              Verified{item.matchType ? ` (${item.matchType})` : ''}
                            </span>
                          ) : (
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                              Added manually
                            </span>
                          ))}
                      </div>

                      <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                        {item.simpleExplanation}
                      </p>

                      {viewMode === 'developer' &&
                        item.developerDetail &&
                        item.developerDetail !== item.simpleExplanation && (
                          <div className="mt-2 rounded-lg border border-slate-200/80 bg-slate-50 px-3 py-2 text-xs text-ink-secondary">
                            <strong className="font-semibold text-ink">Developer note:</strong>{' '}
                            {item.developerDetail}
                          </div>
                        )}

                      {viewMode === 'developer' && item.evidenceQuote && (
                        <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 text-xs text-ink-secondary">
                          <Quote className="h-3 w-3 shrink-0 text-brand-500" aria-hidden="true" />
                          <span className="font-medium text-ink-muted">Evidence:</span>
                          <span className="italic">&ldquo;{item.evidenceQuote}&rdquo;</span>
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        aria-label={`Edit ${item.title}`}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-white hover:text-brand-700"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemove('confirmedRequirements', item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
