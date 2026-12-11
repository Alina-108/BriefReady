import { useState } from 'react';
import {
  HelpCircle,
  Copy,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Lightbulb,
  CheckCircle2,
} from 'lucide-react';

export default function MissingSection({
  items,
  projectCategory,
  viewMode,
  onUpdate,
  onAdd,
  onRemove,
  onCopy,
  regenerating = false,
}) {
  const [openWhyIds, setOpenWhyIds] = useState({});
  const [openExampleIds, setOpenExampleIds] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState({});
  const [adding, setAdding] = useState(false);
  const [newItem, setNewItem] = useState({
    title: '',
    explanation: '',
    whyItMatters: '',
    category: 'Scope',
  });

  const decidedCount = items.filter((item) => Boolean(item.answer?.trim())).length;

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditDraft({
      title: item.title,
      explanation: item.explanation,
      whyItMatters: item.whyItMatters,
      category: item.category || 'General',
    });
  };

  const saveEdit = (id) => {
    if (!editDraft.title?.trim()) return;
    onUpdate('missingInformation', id, {
      title: editDraft.title.trim(),
      explanation: editDraft.explanation.trim(),
      whyItMatters: editDraft.whyItMatters.trim(),
      category: editDraft.category.trim() || 'General',
    });
    setEditingId(null);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newItem.title.trim()) return;
    onAdd('missingInformation', {
      title: newItem.title.trim(),
      explanation: newItem.explanation.trim() || 'Still needs to be decided with the client.',
      whyItMatters:
        newItem.whyItMatters.trim() || 'Deciding this early prevents unexpected scope changes.',
      exampleAnswers: [],
      category: newItem.category.trim() || 'General',
      answer: '',
    });
    setNewItem({ title: '', explanation: '', whyItMatters: '', category: 'Scope' });
    setAdding(false);
  };

  return (
    <section aria-labelledby="missing-heading" className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 id="missing-heading" className="font-heading text-lg font-bold text-ink">
              {viewMode === 'client'
                ? 'What we still need to know'
                : 'Missing Decisions (Context-Aware)'}
            </h2>
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
              {items.length}
            </span>
            {decidedCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {decidedCount}/{items.length} decided
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm text-ink-secondary">
            {viewMode === 'client' ? (
              <>
                Important choices for a <strong>{projectCategory}</strong> project that weren&apos;t
                mentioned yet — type your preference or click an example below.
              </>
            ) : (
              <>
                Important decisions for a <strong>{projectCategory}</strong> project that have not
                been mentioned yet. These are open questions, not confirmed commitments.
              </>
            )}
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
          <p className="text-xs font-semibold text-ink">Add missing information</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={newItem.title}
              onChange={(e) => setNewItem((p) => ({ ...p, title: e.target.value }))}
              placeholder="Missing decision (e.g., Hosting & domain)"
              className="input-base py-2 sm:col-span-2"
              required
            />
            <input
              type="text"
              value={newItem.category}
              onChange={(e) => setNewItem((p) => ({ ...p, category: e.target.value }))}
              placeholder="Category (e.g., Setup)"
              className="input-base py-2"
            />
          </div>
          <textarea
            rows={2}
            value={newItem.explanation}
            onChange={(e) => setNewItem((p) => ({ ...p, explanation: e.target.value }))}
            placeholder="What is still unanswered?"
            className="input-base py-2"
          />
          <input
            type="text"
            value={newItem.whyItMatters}
            onChange={(e) => setNewItem((p) => ({ ...p, whyItMatters: e.target.value }))}
            placeholder="Why does this matter?"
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
          <p className="font-medium text-ink">No major missing decisions listed.</p>
          <p className="mt-1">
            Add any extra open decisions you want to check before starting development.
          </p>
        </div>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {items.map((item) => {
            const isEditing = editingId === item.id;
            const showWhy = Boolean(openWhyIds[item.id]);
            const showExamples = Boolean(openExampleIds[item.id]);

            return (
              <li
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-surface/50 p-4"
              >
                {isEditing ? (
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={editDraft.title}
                      onChange={(e) => setEditDraft((d) => ({ ...d, title: e.target.value }))}
                      className="input-base py-2 font-medium"
                    />
                    <textarea
                      rows={2}
                      value={editDraft.explanation}
                      onChange={(e) =>
                        setEditDraft((d) => ({ ...d, explanation: e.target.value }))
                      }
                      className="input-base py-2"
                    />
                    <input
                      type="text"
                      value={editDraft.whyItMatters}
                      onChange={(e) =>
                        setEditDraft((d) => ({ ...d, whyItMatters: e.target.value }))
                      }
                      className="input-base py-2"
                      placeholder="Why does this matter?"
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
                  <>
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-sans text-sm font-semibold text-ink">
                            {item.title}
                          </h3>
                          {item.answer?.trim() && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" />
                              Decided
                            </span>
                          )}
                          {item.category && (
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                              {item.category}
                            </span>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            aria-label={`Edit ${item.title}`}
                            className="rounded-lg p-1 text-ink-muted hover:bg-white hover:text-brand-700"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemove('missingInformation', item.id)}
                            aria-label={`Remove ${item.title}`}
                            className="rounded-lg p-1 text-ink-muted hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                        {item.explanation}
                      </p>

                      {/* Inline Decision Input */}
                      <div className="mt-3">
                        <label htmlFor={`missing-answer-${item.id}`} className="sr-only">
                          Your decision for {item.title}
                        </label>
                        <input
                          id={`missing-answer-${item.id}`}
                          type="text"
                          value={item.answer || ''}
                          disabled={regenerating}
                          onChange={(e) =>
                            onUpdate('missingInformation', item.id, {
                              answer: e.target.value,
                            })
                          }
                          placeholder={
                            viewMode === 'client'
                              ? 'Type your choice here (or click an example)...'
                              : 'Record client decision here...'
                          }
                          className={`input-base py-2 text-xs sm:text-sm ${
                            item.answer?.trim()
                              ? 'border-emerald-300 bg-emerald-50/20 focus:border-emerald-400'
                              : 'bg-white'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="mt-3 space-y-2">
                      <div className="flex flex-wrap items-center gap-3">
                        {item.whyItMatters && (
                          <button
                            type="button"
                            onClick={() =>
                              setOpenWhyIds((p) => ({ ...p, [item.id]: !p[item.id] }))
                            }
                            className="text-xs font-medium text-brand-700 hover:underline"
                          >
                            {showWhy ? 'Hide why it matters' : 'Why does this matter?'}
                          </button>
                        )}
                        {item.exampleAnswers?.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setOpenExampleIds((p) => ({ ...p, [item.id]: !p[item.id] }))
                            }
                            className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline"
                          >
                            <Lightbulb className="h-3 w-3" />
                            {showExamples ? 'Hide examples' : 'Example answers (click to use)'}
                          </button>
                        )}
                      </div>

                      {showWhy && item.whyItMatters && (
                        <div className="rounded-lg border border-brand-100 bg-brand-50/50 p-2.5 text-xs leading-relaxed text-ink-secondary">
                          <strong className="text-ink">Why it matters: </strong>
                          {item.whyItMatters}
                        </div>
                      )}

                      {showExamples && item.exampleAnswers?.length > 0 && (
                        <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs">
                          <p className="font-semibold text-ink">Click an option to select:</p>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {item.exampleAnswers.map((ex, idx) => {
                              const isSelected = item.answer?.trim() === ex.trim();
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  disabled={regenerating}
                                  onClick={() =>
                                    onUpdate('missingInformation', item.id, {
                                      answer: ex,
                                    })
                                  }
                                  className={`rounded-lg border px-2 py-1 text-left text-xs transition-colors ${
                                    isSelected
                                      ? 'border-emerald-300 bg-emerald-50 font-medium text-emerald-800'
                                      : 'border-slate-200 bg-surface text-ink-secondary hover:border-brand-300 hover:bg-brand-50/40 hover:text-brand-800'
                                  }`}
                                >
                                  {isSelected ? '✓ ' : '+ '}
                                  {ex}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
