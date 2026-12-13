import { useState } from 'react';
import {
  AlertTriangle,
  Copy,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  ChevronDown,
  ChevronUp,
  Quote,
  CheckCircle2,
  Palette,
} from 'lucide-react';
import { isDesignRelatedUnclear } from '../../data/visualStyles.js';
import VisualStylePicker from '../VisualStylePicker.jsx';

export default function UnclearSection({
  items,
  viewMode,
  onUpdate,
  onAdd,
  onRemove,
  onCopy,
  regenerating = false,
}) {
  const [expandedIds, setExpandedIds] = useState({});
  const [stylePickerIds, setStylePickerIds] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState({});
  const [adding, setAdding] = useState(false);
  const [newItem, setNewItem] = useState({
    originalWording: '',
    title: '',
    whyItIsUnclear: '',
    whatNeedsClarification: '',
  });

  const clarifiedCount = items.filter((item) => Boolean(item.answer?.trim())).length;

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditDraft({
      originalWording: item.originalWording,
      title: item.title,
      whyItIsUnclear: item.whyItIsUnclear,
      whatNeedsClarification: item.whatNeedsClarification,
    });
  };

  const saveEdit = (id) => {
    if (!editDraft.title?.trim()) return;
    onUpdate('unclearRequirements', id, {
      originalWording: editDraft.originalWording.trim(),
      title: editDraft.title.trim(),
      whyItIsUnclear: editDraft.whyItIsUnclear.trim(),
      whatNeedsClarification: editDraft.whatNeedsClarification.trim(),
    });
    setEditingId(null);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newItem.title.trim()) return;
    onAdd('unclearRequirements', {
      originalWording: newItem.originalWording.trim() || newItem.title.trim(),
      title: newItem.title.trim(),
      whyItIsUnclear:
        newItem.whyItIsUnclear.trim() || 'Needs more detail before development starts.',
      whatNeedsClarification:
        newItem.whatNeedsClarification.trim() || 'Confirm exact expectation with the client.',
      possibleInterpretations: [],
      evidenceQuote: newItem.originalWording.trim(),
      verificationStatus: 'manual',
      answer: '',
    });
    setNewItem({
      originalWording: '',
      title: '',
      whyItIsUnclear: '',
      whatNeedsClarification: '',
    });
    setAdding(false);
  };

  return (
    <section aria-labelledby="unclear-heading" className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 id="unclear-heading" className="font-heading text-lg font-bold text-ink">
              {viewMode === 'client' ? 'What needs clarification' : 'Unclear / Ambiguous Requirements'}
            </h2>
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
              {items.length}
            </span>
            {clarifiedCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {clarifiedCount}/{items.length} clarified
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm text-ink-secondary">
            {viewMode === 'client'
              ? 'Words that can mean different things — tell us what you mean or click an example below.'
              : 'Words or phrases that can mean different things to different people. BriefReady does not guess what the client means.'}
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
          className="mt-4 space-y-3 rounded-xl border border-amber-200 bg-amber-50/40 p-4"
        >
          <p className="text-xs font-semibold text-ink">Add an unclear item</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={newItem.originalWording}
              onChange={(e) => setNewItem((p) => ({ ...p, originalWording: e.target.value }))}
              placeholder='Original vague wording (e.g., "modern")'
              className="input-base py-2"
            />
            <input
              type="text"
              value={newItem.title}
              onChange={(e) => setNewItem((p) => ({ ...p, title: e.target.value }))}
              placeholder='Short question (e.g., What does "modern" mean?)'
              className="input-base py-2"
              required
            />
          </div>
          <textarea
            rows={2}
            value={newItem.whyItIsUnclear}
            onChange={(e) => setNewItem((p) => ({ ...p, whyItIsUnclear: e.target.value }))}
            placeholder="Why this wording is unclear"
            className="input-base py-2"
          />
          <input
            type="text"
            value={newItem.whatNeedsClarification}
            onChange={(e) =>
              setNewItem((p) => ({ ...p, whatNeedsClarification: e.target.value }))
            }
            placeholder="What specific decision needs confirmation?"
            className="input-base py-2"
          />
          <div className="flex items-center gap-2">
            <button type="submit" className="btn-primary px-3.5 py-1.5 text-xs">
              Add item
            </button>
            <button type="button" onClick={() => setAdding(false)} className="btn-ghost text-xs">
              Cancel
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-5 text-sm text-ink-secondary">
          <p className="font-medium text-ink">No vague or ambiguous wording detected.</p>
          <p className="mt-1">
            The request wording looks clear so far. You can still add anything that feels uncertain.
          </p>
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((item) => {
            const isEditing = editingId === item.id;
            const isExpanded = Boolean(expandedIds[item.id]);
            const showStylePicker = Boolean(stylePickerIds[item.id]);
            const canPickVisualStyle = isDesignRelatedUnclear(item);

            return (
              <li
                key={item.id}
                className={`rounded-xl border p-4 ${
                  item.downgradedFromConfirmed
                    ? 'border-rose-200 bg-rose-50/30'
                    : 'border-amber-200/70 bg-amber-50/20'
                }`}
              >
                {isEditing ? (
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={editDraft.title}
                      onChange={(e) => setEditDraft((d) => ({ ...d, title: e.target.value }))}
                      className="input-base py-2 font-medium"
                    />
                    <input
                      type="text"
                      value={editDraft.originalWording}
                      onChange={(e) =>
                        setEditDraft((d) => ({ ...d, originalWording: e.target.value }))
                      }
                      className="input-base py-2"
                      placeholder="Original wording"
                    />
                    <textarea
                      rows={2}
                      value={editDraft.whyItIsUnclear}
                      onChange={(e) =>
                        setEditDraft((d) => ({ ...d, whyItIsUnclear: e.target.value }))
                      }
                      className="input-base py-2"
                    />
                    <input
                      type="text"
                      value={editDraft.whatNeedsClarification}
                      onChange={(e) =>
                        setEditDraft((d) => ({ ...d, whatNeedsClarification: e.target.value }))
                      }
                      className="input-base py-2"
                    />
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
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-sans text-sm font-semibold text-ink">
                            {item.title}
                          </h3>
                          {item.answer?.trim() && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" />
                              Clarified
                            </span>
                          )}
                          {viewMode === 'developer' && item.downgradedFromConfirmed && (
                            <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-medium text-rose-800">
                              Flagged: not verbatim in request
                            </span>
                          )}
                          {viewMode === 'developer' &&
                            !item.downgradedFromConfirmed &&
                            item.verificationStatus === 'verified' && (
                              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                                Evidence verified{item.matchType ? ` (${item.matchType})` : ''}
                              </span>
                            )}
                        </div>

                        <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                          {item.whyItIsUnclear}
                        </p>

                        <p className="mt-2 text-xs text-ink">
                          <strong className="font-semibold">
                            {viewMode === 'client' ? 'What to decide:' : 'Needs confirmation:'}
                          </strong>{' '}
                          <span className="text-ink-secondary">{item.whatNeedsClarification}</span>
                        </p>

                        {/* Inline Clarification Input */}
                        <div className="mt-3">
                          <label htmlFor={`unclear-answer-${item.id}`} className="sr-only">
                            Your clarification for {item.title}
                          </label>
                          <input
                            id={`unclear-answer-${item.id}`}
                            type="text"
                            value={item.answer || ''}
                            disabled={regenerating}
                            onChange={(e) =>
                              onUpdate('unclearRequirements', item.id, {
                                answer: e.target.value,
                              })
                            }
                            placeholder={
                              viewMode === 'client'
                                ? 'Explain what you mean here (or click an example below)...'
                                : 'Record client clarification here...'
                            }
                            className={`input-base py-2 text-sm ${
                              item.answer?.trim()
                                ? 'border-emerald-300 bg-emerald-50/20 focus:border-emerald-400'
                                : 'bg-white'
                            }`}
                          />
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center gap-2">
                          {viewMode === 'developer' && item.evidenceQuote && (
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200/80 bg-white px-2.5 py-1 text-xs text-ink-secondary">
                              <Quote className="h-3 w-3 shrink-0 text-amber-600" aria-hidden="true" />
                              <span className="font-medium text-ink-muted">Quote:</span>
                              <span className="italic">&ldquo;{item.evidenceQuote}&rdquo;</span>
                            </span>
                          )}

                          {canPickVisualStyle && (
                            <button
                              type="button"
                              onClick={() =>
                                setStylePickerIds((prev) => ({
                                  ...prev,
                                  [item.id]: !prev[item.id],
                                }))
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700 ring-1 ring-inset ring-brand-200 hover:bg-brand-100"
                            >
                              <Palette className="h-3.5 w-3.5" />
                              {showStylePicker ? 'Hide visual styles' : 'Pick visual style'}
                            </button>
                          )}

                          {item.possibleInterpretations?.length > 0 && (
                            <button
                              type="button"
                              onClick={() => toggleExpand(item.id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-brand-700 ring-1 ring-inset ring-brand-200 hover:bg-brand-50"
                            >
                              {isExpanded ? (
                                <>
                                  Hide examples <ChevronUp className="h-3.5 w-3.5" />
                                </>
                              ) : (
                                <>
                                  {viewMode === 'client'
                                    ? `See examples — click to pick (${item.possibleInterpretations.length})`
                                    : `Possible interpretations (${item.possibleInterpretations.length})`}{' '}
                                  <ChevronDown className="h-3.5 w-3.5" />
                                </>
                              )}
                            </button>
                          )}
                        </div>

                        {showStylePicker && canPickVisualStyle && (
                          <div className="mt-3">
                            <VisualStylePicker
                              compact
                              disabled={regenerating}
                              selectedValue={item.answer || ''}
                              heading={`Visual styles to clarify "${item.originalWording || item.title}"`}
                              onSelect={(summary) => {
                                onUpdate('unclearRequirements', item.id, { answer: summary });
                              }}
                            />
                          </div>
                        )}

                        {isExpanded && item.possibleInterpretations?.length > 0 && (
                          <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                              {viewMode === 'client'
                                ? 'Click any option to use it (or type your own above):'
                                : 'Possible interpretations (suggestions only — click to apply)'}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {item.possibleInterpretations.map((opt, idx) => {
                                const isSelected = item.answer?.trim() === opt.trim();
                                return (
                                  <button
                                    key={idx}
                                    type="button"
                                    disabled={regenerating}
                                    onClick={() =>
                                      onUpdate('unclearRequirements', item.id, {
                                        answer: opt,
                                      })
                                    }
                                    className={`rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors ${
                                      isSelected
                                        ? 'border-emerald-300 bg-emerald-50 font-medium text-emerald-800'
                                        : 'border-slate-200 bg-surface text-ink-secondary hover:border-brand-300 hover:bg-brand-50/40 hover:text-brand-800'
                                    }`}
                                  >
                                    {isSelected ? '✓ ' : '+ '}
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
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
                          onClick={() => onRemove('unclearRequirements', item.id)}
                          aria-label={`Remove ${item.title}`}
                          className="rounded-lg p-1.5 text-ink-muted hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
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
