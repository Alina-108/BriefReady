import { useState } from 'react';
import { ListChecks, Copy, Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import ExplainTooltip from '../ExplainTooltip.jsx';

export default function DeliverablesSection({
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
  const [newItem, setNewItem] = useState({
    name: '',
    simpleExplanation: '',
    source: 'suggested',
  });

  const requestedItems = items.filter((d) => d.source === 'requested');
  const suggestedItems = items.filter((d) => d.source !== 'requested');
  const completedCount = items.filter((d) => d.completed).length;

  const toggleComplete = (item) => {
    onUpdate('deliverables', item.id, { completed: !item.completed });
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditDraft({
      name: item.name,
      simpleExplanation: item.simpleExplanation,
      technicalNotes: item.technicalNotes || '',
      source: item.source || 'suggested',
    });
  };

  const saveEdit = (id) => {
    if (!editDraft.name?.trim()) return;
    onUpdate('deliverables', id, {
      name: editDraft.name.trim(),
      simpleExplanation: editDraft.simpleExplanation.trim(),
      technicalNotes: editDraft.technicalNotes.trim(),
      source: editDraft.source,
    });
    setEditingId(null);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newItem.name.trim()) return;
    onAdd('deliverables', {
      name: newItem.name.trim(),
      simpleExplanation:
        newItem.simpleExplanation.trim() || 'Added during project brief review.',
      technicalNotes: '',
      source: newItem.source,
      evidenceQuote: '',
      completed: false,
    });
    setNewItem({ name: '', simpleExplanation: '', source: 'suggested' });
    setAdding(false);
  };

  const renderItem = (item) => {
    const isEditing = editingId === item.id;
    return (
      <li
        key={item.id}
        className={`rounded-xl border p-3.5 transition-colors ${
          item.completed
            ? 'border-emerald-200/70 bg-emerald-50/30'
            : 'border-slate-200/80 bg-surface/50'
        }`}
      >
        {isEditing ? (
          <div className="space-y-2.5">
            <input
              type="text"
              value={editDraft.name}
              onChange={(e) => setEditDraft((d) => ({ ...d, name: e.target.value }))}
              className="input-base py-2 font-medium"
            />
            <input
              type="text"
              value={editDraft.simpleExplanation}
              onChange={(e) =>
                setEditDraft((d) => ({ ...d, simpleExplanation: e.target.value }))
              }
              className="input-base py-2"
              placeholder="Short explanation"
            />
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={editDraft.source}
                onChange={(e) => setEditDraft((d) => ({ ...d, source: e.target.value }))}
                className="input-base w-auto py-1.5 text-xs"
              >
                <option value="requested">Requested by client</option>
                <option value="suggested">Suggested (needs approval)</option>
              </select>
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
            <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={Boolean(item.completed)}
                onChange={() => toggleComplete(item)}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-sm font-semibold ${
                      item.completed ? 'text-ink-muted line-through' : 'text-ink'
                    }`}
                  >
                    {item.name}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      item.source === 'requested'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-brand-50 text-brand-700'
                    }`}
                  >
                    {viewMode === 'client'
                      ? item.source === 'requested'
                        ? 'You asked for this'
                        : 'Optional suggestion'
                      : item.source === 'requested'
                      ? 'Requested'
                      : 'Suggested'}
                  </span>
                </div>
                <p className="mt-0.5 text-sm text-ink-secondary">{item.simpleExplanation}</p>
                {viewMode === 'developer' && item.evidenceQuote && (
                  <p className="mt-1.5 text-xs text-ink-muted">
                    <strong className="font-medium text-ink-secondary">Evidence quote:</strong>{' '}
                    <span className="italic">&ldquo;{item.evidenceQuote}&rdquo;</span>
                  </p>
                )}
                {viewMode === 'developer' && item.technicalNotes && (
                  <div className="mt-2 rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1.5 text-xs text-ink-secondary">
                    <strong className="font-semibold text-ink">Tech note:</strong>{' '}
                    {item.technicalNotes}
                  </div>
                )}
              </div>
            </label>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => startEdit(item)}
                aria-label={`Edit deliverable ${item.name}`}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-white hover:text-brand-700"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onRemove('deliverables', item.id)}
                aria-label={`Remove deliverable ${item.name}`}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </li>
    );
  };

  return (
    <section aria-labelledby="deliverables-heading" className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
              <ListChecks className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 id="deliverables-heading" className="font-heading text-lg font-bold text-ink">
              {viewMode === 'client' ? 'What will be created for you' : 'Deliverables & Technical Scope'}
            </h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-ink-secondary">
              {completedCount}/{items.length} checked
            </span>
          </div>
          <p className="mt-1.5 text-sm text-ink-secondary">
            {viewMode === 'client'
              ? 'Separates what you asked for from optional suggestions you can approve or remove.'
              : 'Clearly separates verified client-requested deliverables from AI-suggested items.'}{' '}
            <ExplainTooltip term="Confirmed vs. Suggested" label="What is the difference?" />
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={onCopy} className="btn-secondary px-3 py-1.5 text-xs">
            <Copy className="h-3.5 w-3.5" />
            Copy checklist
          </button>
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            className="btn-ghost text-xs"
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
          <p className="text-xs font-semibold text-ink">Add to checklist</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={newItem.name}
              onChange={(e) => setNewItem((p) => ({ ...p, name: e.target.value }))}
              placeholder="Deliverable name (e.g., Contact page)"
              className="input-base py-2 sm:col-span-2"
              required
            />
            <select
              value={newItem.source}
              onChange={(e) => setNewItem((p) => ({ ...p, source: e.target.value }))}
              className="input-base py-2"
            >
              <option value="requested">Requested by client</option>
              <option value="suggested">Suggested item</option>
            </select>
          </div>
          <input
            type="text"
            value={newItem.simpleExplanation}
            onChange={(e) => setNewItem((p) => ({ ...p, simpleExplanation: e.target.value }))}
            placeholder="Short explanation in simple terms"
            className="input-base py-2"
          />
          <div className="flex items-center gap-2">
            <button type="submit" className="btn-primary px-3.5 py-1.5 text-xs">
              Add deliverable
            </button>
            <button type="button" onClick={() => setAdding(false)} className="btn-ghost text-xs">
              Cancel
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-5 text-sm text-ink-secondary">
          No deliverables listed yet. Click <strong>Add item</strong> to build your checklist.
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          {requestedItems.length > 0 && (
            <div>
              <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Explicitly requested by the client ({requestedItems.length})
              </h3>
              <ul className="space-y-2.5">{requestedItems.map(renderItem)}</ul>
            </div>
          )}

          {suggestedItems.length > 0 && (
            <div>
              <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-brand-700">
                Suggested by BriefReady — needs confirmation before starting ({suggestedItems.length})
              </h3>
              <ul className="space-y-2.5">{suggestedItems.map(renderItem)}</ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
