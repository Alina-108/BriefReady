import { useState } from 'react';
import {
  LayoutGrid,
  GitBranch,
  Plus,
  Trash2,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Layers,
} from 'lucide-react';

/**
 * Interactive Visual Project Map (Improvement 1):
 * Renders a clickable visual sitemap and connected user-flow journey diagram
 * directly from the verified brief so clients can visually see what is being built.
 */
export default function VisualProjectMap({
  projectTitle,
  projectMap,
  viewMode,
  onUpdateProjectMap,
}) {
  const pages = projectMap?.pages || [];
  const userFlow = projectMap?.userFlow || [];

  const [activeTab, setActiveTab] = useState('sitemap'); // 'sitemap' | 'flow'
  const [selectedPageId, setSelectedPageId] = useState(pages[0]?.id || null);
  const [addingPage, setAddingPage] = useState(false);
  const [newPage, setNewPage] = useState({
    name: '',
    purpose: '',
    elementsText: '',
    status: 'confirmed',
  });

  const selectedPage = pages.find((p) => p.id === selectedPageId) || pages[0] || null;

  const handleTogglePageStatus = (pageId) => {
    const nextPages = pages.map((p) =>
      p.id === pageId
        ? { ...p, status: p.status === 'confirmed' ? 'suggested' : 'confirmed' }
        : p
    );
    onUpdateProjectMap({ pages: nextPages, userFlow });
  };

  const handleRemovePage = (pageId) => {
    const nextPages = pages.filter((p) => p.id !== pageId);
    onUpdateProjectMap({ pages: nextPages, userFlow });
    if (selectedPageId === pageId) {
      setSelectedPageId(nextPages[0]?.id || null);
    }
  };

  const handleAddPage = (e) => {
    e.preventDefault();
    if (!newPage.name.trim()) return;
    const created = {
      id: `page-${Date.now()}`,
      name: newPage.name.trim(),
      purpose: newPage.purpose.trim() || 'Added during visual brief review.',
      keyElements: newPage.elementsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      status: newPage.status,
    };
    onUpdateProjectMap({ pages: [...pages, created], userFlow });
    setSelectedPageId(created.id);
    setNewPage({ name: '', purpose: '', elementsText: '', status: 'confirmed' });
    setAddingPage(false);
  };

  const confirmedPagesCount = pages.filter((p) => p.status === 'confirmed').length;

  return (
    <section aria-labelledby="visual-map-heading" className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 id="visual-map-heading" className="font-heading text-lg font-bold text-ink">
              {viewMode === 'client'
                ? 'Visual Preview of Your Project'
                : 'Interactive Sitemap & User Flow'}
            </h2>
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
              {pages.length} {pages.length === 1 ? 'page' : 'pages'}
            </span>
            {confirmedPagesCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-3 w-3" />
                {confirmedPagesCount} confirmed
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm text-ink-secondary">
            {viewMode === 'client'
              ? 'Click any screen below to see what visitors will experience, approve suggested pages, or follow the step-by-step journey.'
              : 'Auto-generated page architecture and visitor flow derived from verified requirements. Click pages to toggle scope status.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Visual project map mode"
            className="inline-flex rounded-xl border border-slate-200 bg-surface p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'sitemap'}
              onClick={() => setActiveTab('sitemap')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'sitemap'
                  ? 'bg-white text-brand-700 shadow-sm'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Sitemap
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'flow'}
              onClick={() => setActiveTab('flow')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'flow'
                  ? 'bg-white text-brand-700 shadow-sm'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              <GitBranch className="h-3.5 w-3.5" />
              User Flow ({userFlow.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => setAddingPage((v) => !v)}
            className="btn-secondary px-3 py-1.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            Add page
          </button>
        </div>
      </div>

      {addingPage && (
        <form
          onSubmit={handleAddPage}
          className="mt-4 space-y-3 rounded-xl border border-brand-200 bg-brand-50/40 p-4"
        >
          <p className="text-xs font-semibold text-ink">Add a screen or page to the visual map</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={newPage.name}
              onChange={(e) => setNewPage((p) => ({ ...p, name: e.target.value }))}
              placeholder="Page name (e.g., About Us, Checkout)"
              className="input-base py-2 sm:col-span-2"
              required
            />
            <select
              value={newPage.status}
              onChange={(e) => setNewPage((p) => ({ ...p, status: e.target.value }))}
              className="input-base py-2"
            >
              <option value="confirmed">Confirmed page</option>
              <option value="suggested">Suggested page</option>
            </select>
          </div>
          <input
            type="text"
            value={newPage.purpose}
            onChange={(e) => setNewPage((p) => ({ ...p, purpose: e.target.value }))}
            placeholder="What does this page do? (1 short sentence)"
            className="input-base py-2"
          />
          <input
            type="text"
            value={newPage.elementsText}
            onChange={(e) => setNewPage((p) => ({ ...p, elementsText: e.target.value }))}
            placeholder="Key elements separated by commas (e.g., Search bar, Product cards, Buy button)"
            className="input-base py-2"
          />
          <div className="flex items-center gap-2">
            <button type="submit" className="btn-primary px-3.5 py-1.5 text-xs">
              Add to map
            </button>
            <button
              type="button"
              onClick={() => setAddingPage(false)}
              className="btn-ghost text-xs"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* TAB 1: Interactive Visual Sitemap */}
      {activeTab === 'sitemap' && (
        <div className="mt-5">
          {/* Root Project Hub Node */}
          <div className="flex flex-col items-center">
            <div className="inline-flex items-center gap-2 rounded-2xl border-2 border-brand-500 bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-soft">
              <Sparkles className="h-4 w-4 text-brand-100" aria-hidden="true" />
              <span>{projectTitle || 'Your Project'}</span>
            </div>
            {/* Connector trunk */}
            <div className="h-5 w-0.5 bg-brand-300" aria-hidden="true" />
            <div
              className="hidden h-0.5 w-3/4 max-w-2xl bg-brand-200 sm:block"
              aria-hidden="true"
            />
          </div>

          {pages.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-5 text-center text-sm text-ink-secondary">
              No pages mapped yet. Click <strong>Add page</strong> to start sketching your sitemap.
            </div>
          ) : (
            <>
              {/* Connected Page Nodes Grid */}
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {pages.map((page, index) => {
                  const isSelected = selectedPage?.id === page.id;
                  const isConfirmed = page.status === 'confirmed';

                  return (
                    <div
                      key={page.id}
                      onClick={() => setSelectedPageId(page.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedPageId(page.id);
                        }
                      }}
                      className={`group relative cursor-pointer rounded-xl border p-3.5 transition-all ${
                        isSelected
                          ? 'border-brand-500 bg-brand-50/40 ring-2 ring-brand-100'
                          : 'border-slate-200/80 bg-white hover:border-brand-300 hover:shadow-sm'
                      }`}
                    >
                      {/* Mini wireframe header strip */}
                      <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                        <div className="flex items-center gap-1.5">
                          <span className="flex h-5 w-5 items-center justify-center rounded-md bg-slate-100 text-[11px] font-bold text-ink-secondary">
                            {index + 1}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              isConfirmed
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-brand-50 text-brand-700'
                            }`}
                          >
                            {isConfirmed
                              ? viewMode === 'client'
                                ? 'Included'
                                : 'Confirmed'
                              : viewMode === 'client'
                              ? 'Suggested'
                              : 'Suggested'}
                          </span>
                        </div>

                        <div
                          className="flex items-center gap-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => handleTogglePageStatus(page.id)}
                            title={
                              isConfirmed
                                ? 'Mark as suggested'
                                : 'Confirm / include this page'
                            }
                            className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-medium text-ink-secondary hover:border-emerald-300 hover:text-emerald-700"
                          >
                            {isConfirmed ? 'Unconfirm' : 'Include'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemovePage(page.id)}
                            aria-label={`Remove page ${page.name}`}
                            className="rounded-md p-1 text-ink-muted hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      <h3 className="font-heading text-sm font-bold text-ink">{page.name}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        {page.purpose}
                      </p>

                      {page.keyElements?.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1">
                          {page.keyElements.map((el, i) => (
                            <span
                              key={i}
                              className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-ink-secondary"
                            >
                              {el}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Selected Page Mini Wireframe Preview */}
              {selectedPage && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-surface/70 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                      Screen Spotlight: <span className="text-ink">{selectedPage.name}</span>
                    </p>
                    <span className="text-xs text-ink-muted">
                      {selectedPage.status === 'confirmed'
                        ? 'Confirmed in project scope'
                        : 'Suggested screen — click "Include" above to confirm'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-ink-secondary">{selectedPage.purpose}</p>
                  {selectedPage.keyElements?.length > 0 && (
                    <div className="mt-3 grid gap-2 sm:grid-cols-3">
                      {selectedPage.keyElements.map((el, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2 text-xs font-medium text-ink"
                        >
                          <span className="mr-1.5 text-brand-600">▪</span>
                          {el}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 2: Interactive User Journey Flow */}
      {activeTab === 'flow' && (
        <div className="mt-5">
          {userFlow.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-5 text-center text-sm text-ink-secondary">
              No user journey steps generated for this brief yet.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-stretch">
                {userFlow.map((step, idx) => (
                  <div
                    key={step.id || idx}
                    className="flex flex-1 min-w-[210px] items-center gap-2"
                  >
                    <div className="flex-1 rounded-xl border border-slate-200 bg-white p-3.5 shadow-soft">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                          {step.step || idx + 1}
                        </span>
                        <span className="text-xs font-bold text-ink">{step.from}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-brand-500" />
                        <span className="text-xs font-bold text-brand-700">{step.to}</span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                        {step.action}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-ink-muted">
                This visual flow maps how a typical visitor moves from landing on the project to
                completing their primary goal.
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
