import { ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200/70 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 py-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-center gap-2">
          <span className="font-heading font-semibold text-ink">BriefReady</span>
          <span>•</span>
          <span>From vague ideas to clear project briefs</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-ink-secondary">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
            No login required • Private by default (opt-in expiring share links)
          </span>
          <span className="hidden sm:inline">•</span>
          <span>Built by Team ZAN</span>
        </div>
      </div>
    </footer>
  );
}
