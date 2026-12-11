import { useState } from 'react';
import {
  MessageSquareText,
  Copy,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Lightbulb,
  CheckCircle2,
  Sparkles,
  Loader2,
  AlertCircle,
} from 'lucide-react';

const PRIORITY_STYLES = {
  HIGH: {
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    label: 'HIGH Priority',
    clientLabel: 'Decide first',
    hint: 'Affects core functionality, scope, or cost',
  },
  MEDIUM: {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    label: 'MEDIUM Priority',
    clientLabel: 'Good to clarify',
    hint: 'Affects workflow and user experience',
  },
  LOW: {
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    label: 'LOW Priority',
    clientLabel: 'Small detail',
    hint: 'Visual preferences and smaller details',
  },
};

export default function QuestionsSection({
  items,
  viewMode,
  onUpdate,
  onAdd,
  onRemove,
  onCopy,
  onRegenerateWithAnswers,
  regenerating = false,
  regenerateError = '',
}) {
  const [openExamples, setOpenExamples] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState({});
  const [adding, setAdding] = useState(false);
  const [newItem, setNewItem] = useState({
    question: '',
    whyItMatters: '',
    relatedRequirement: '',
    priority: 'HIGH',
  });

  const answeredCount = items.filter((item) => Boolean(item.answer?.trim())).length;

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditDraft({
      question: item.question,
      whyItMatters: item.whyItMatters,
      relatedRequirement: item.relatedRequirement || '',
      priority: item.priority || 'MEDIUM',
    });
  };

  const saveEdit = (id) => {
    if (!editDraft.question?.trim()) return;
    onUpdate('clarificationQuestions', id, {
      question: editDraft.question.trim(),
      whyItMatters: editDraft.whyItMatters.trim(),
      relatedRequirement: editDraft.relatedRequirement.trim(),
      priority: editDraft.priority,
    });
    setEditingId(null);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newItem.question.trim()) return;
    onAdd('clarificationQuestions', {
      question: newItem.question.trim(),
      whyItMatters:
        newItem.whyItMatters.trim() || 'Helps confirm expectations before building.',
      relatedRequirement: newItem.relatedRequirement.trim() || 'Project scope',
      priority: newItem.priority,
      exampleAnswers: [],
      answer: '',
    });
    setNewItem({ question: '', whyItMatters: '', relatedRequirement: '', priority: 'HIGH' });
    setAdding(false);
  };

  return (
    <section aria-labelledby="questions-heading" className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
              <MessageSquareText className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 id="questions-heading" className="font-heading text-lg font-bold text-ink">
              {viewMode === 'client'
                ? 'Questions to answer before starting'
                : 'Priority-Based Clarification Questions'}
            </h2>
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
              {items.length}
            </span>
            {answeredCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {answeredCount}/{items.length} answered
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm text-ink-secondary">
            {viewMode === 'client'
              ? 'Type your answers below (or click an example) and update your brief automatically.'
              : 'Ordered from most important to least important. Record client answers inline to regenerate a clearer brief.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={onCopy} className="btn-secondary px-3 py-1.5 text-xs">
            <Copy className="h-3.5 w-3.5" />
            Copy questions
          </button>
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            className="btn-ghost text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            Add question
          </button>
        </div>
      </div>

      {adding && (
        <form
          onSubmit={handleAdd}
          className="mt-4 space-y-3 rounded-xl border border-brand-200 bg-brand-50/40 p-4"
        >
          <p className="text-xs font-semibold text-ink">Add a clarification question</p>
          <input
            type="text"
            value={newItem.question}
            onChange={(e) => setNewItem((p) => ({ ...p, question: e.target.value }))}
            placeholder="Write a clear, polite question for the client..."
            className="input-base py-2"
            required
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <select
              value={newItem.priority}
              onChange={(e) => setNewItem((p) => ({ ...p, priority: e.target.value }))}
              className="input-base py-2"
            >
              <option value="HIGH">HIGH Priority</option>
              <option value="MEDIUM">MEDIUM Priority</option>
              <option value="LOW">LOW Priority</option>
            </select>
            <input
              type="text"
              value={newItem.relatedRequirement}
              onChange={(e) =>
                setNewItem((p) => ({ ...p, relatedRequirement: e.target.value }))
              }
              placeholder="Related topic (e.g., Payments)"
              className="input-base py-2 sm:col-span-2"
            />
          </div>
          <input
            type="text"
            value={newItem.whyItMatters}
            onChange={(e) => setNewItem((p) => ({ ...p, whyItMatters: e.target.value }))}
            placeholder="Why does this answer matter?"
            className="input-base py-2"
          />
          <div className="flex items-center gap-2">
            <button type="submit" className="btn-primary px-3.5 py-1.5 text-xs">
              Add question
            </button>
            <button type="button" onClick={() => setAdding(false)} className="btn-ghost text-xs">
              Cancel
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-5 text-sm text-ink-secondary">
          No clarification questions yet. Click <strong>Add question</strong> to add one.
        </div>
      ) : (
        <ol className="mt-4 space-y-3">
          {items.map((item, idx) => {
            const isEditing = editingId === item.id;
            const style = PRIORITY_STYLES[item.priority] || PRIORITY_STYLES.MEDIUM;
            const showEx = Boolean(openExamples[item.id]);

            return (
              <li
                key={item.id}
                className="rounded-xl border border-slate-200/80 bg-surface/50 p-4"
              >
                {isEditing ? (
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={editDraft.question}
                      onChange={(e) => setEditDraft((d) => ({ ...d, question: e.target.value }))}
                      className="input-base py-2 font-medium"
                    />
                    <div className="grid gap-2.5 sm:grid-cols-3">
                      <select
                        value={editDraft.priority}
                        onChange={(e) =>
                          setEditDraft((d) => ({ ...d, priority: e.target.value }))
                        }
                        className="input-base py-2"
                      >
                        <option value="HIGH">HIGH Priority</option>
                        <option value="MEDIUM">MEDIUM Priority</option>
                        <option value="LOW">LOW Priority</option>
                      </select>
                      <input
                        type="text"
                        value={editDraft.relatedRequirement}
                        onChange={(e) =>
                          setEditDraft((d) => ({ ...d, relatedRequirement: e.target.value }))
                        }
                        className="input-base py-2 sm:col-span-2"
                        placeholder="Related topic"
                      />
                    </div>
                    <input
                      type="text"
                      value={editDraft.whyItMatters}
                      onChange={(e) =>
                        setEditDraft((d) => ({ ...d, whyItMatters: e.target.value }))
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
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${style.badge}`}
                          title={style.hint}
                        >
                          {viewMode === 'client' ? style.clientLabel : style.label}
                        </span>
                        {item.answer?.trim() && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            Answered
                          </span>
                        )}
                        {viewMode === 'developer' && item.relatedRequirement && (
                          <span className="text-xs text-ink-muted">
                            Related to:{' '}
                            <strong className="font-medium text-ink-secondary">
                              {item.relatedRequirement}
                            </strong>
                          </span>
                        )}
                      </div>

                      <p className="mt-2 font-sans text-sm font-semibold text-ink">
                        {idx + 1}. {item.question}
                      </p>

                      <p className="mt-1 text-sm text-ink-secondary">
                        <span className="font-medium text-ink">Why it matters:</span>{' '}
                        {item.whyItMatters}
                      </p>

                      {/* Inline Answer Input */}
                      <div className="mt-3">
                        <label
                          htmlFor={`answer-${item.id}`}
                          className="sr-only"
                        >
                          Answer for question {idx + 1}
                        </label>
                        <input
                          id={`answer-${item.id}`}
                          type="text"
                          value={item.answer || ''}
                          disabled={regenerating}
                          onChange={(e) =>
                            onUpdate('clarificationQuestions', item.id, {
                              answer: e.target.value,
                            })
                          }
                          placeholder={
                            viewMode === 'client'
                              ? 'Type your answer here (or click an example below)...'
                              : 'Record client answer here...'
                          }
                          className={`input-base py-2 text-sm ${
                            item.answer?.trim()
                              ? 'border-emerald-300 bg-emerald-50/20 focus:border-emerald-400'
                              : 'bg-white'
                          }`}
                        />
                      </div>

                      {item.exampleAnswers?.length > 0 && (
                        <div className="mt-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenExamples((p) => ({ ...p, [item.id]: !p[item.id] }))
                            }
                            className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline"
                          >
                            <Lightbulb className="h-3.5 w-3.5" />
                            {showEx
                              ? 'Hide example answers'
                              : 'See example answers (click to use)'}
                          </button>

                          {showEx && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {item.exampleAnswers.map((ex, i) => {
                                const isSelected = item.answer?.trim() === ex.trim();
                                return (
                                  <button
                                    key={i}
                                    type="button"
                                    disabled={regenerating}
                                    onClick={() =>
                                      onUpdate('clarificationQuestions', item.id, {
                                        answer: ex,
                                      })
                                    }
                                    className={`rounded-lg border px-2.5 py-1 text-left text-xs transition-colors ${
                                      isSelected
                                        ? 'border-emerald-300 bg-emerald-50 font-medium text-emerald-800'
                                        : 'border-slate-200 bg-white text-ink-secondary hover:border-brand-300 hover:bg-brand-50/40 hover:text-brand-800'
                                    }`}
                                  >
                                    {isSelected ? '✓ ' : '+ '}
                                    {ex}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        aria-label={`Edit question ${idx + 1}`}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-white hover:text-brand-700"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemove('clarificationQuestions', item.id)}
                        aria-label={`Remove question ${idx + 1}`}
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
        </ol>
      )}

      {/* Closed-loop CTA: Turn answered clarification questions into an updated, clearer project brief */}
      {answeredCount > 0 && onRegenerateWithAnswers && (
        <div className="mt-5 rounded-xl border border-brand-200 bg-brand-50/60 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-ink">
                Ready to update your project brief with {answeredCount}{' '}
                {answeredCount === 1 ? 'answer' : 'answers'}?
              </p>
              <p className="mt-0.5 text-xs text-ink-secondary">
                BriefReady will turn your answers into confirmed requirements, clear out resolved
                uncertainties, and refresh your deliverables checklist.
              </p>
            </div>
            <button
              type="button"
              disabled={regenerating}
              onClick={onRegenerateWithAnswers}
              className="btn-primary shrink-0 px-4 py-2.5 text-xs sm:text-sm"
            >
              {regenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating brief...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {viewMode === 'client'
                    ? 'Create updated brief'
                    : 'Regenerate brief with answers'}
                </>
              )}
            </button>
          </div>

          {regenerateError && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
              <span>{regenerateError}</span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
