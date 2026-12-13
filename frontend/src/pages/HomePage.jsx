import { Link } from 'react-router-dom';
import {
  ArrowRight,
  FileSearch,
  Compass,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { useBrief } from '../context/BriefContext.jsx';

export default function HomePage() {
  const { brief } = useBrief();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Hero */}
      <section className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-700">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          From vague ideas to clear project briefs
        </span>

        <h1 className="mt-5 font-heading text-3xl font-bold tracking-tight text-ink sm:text-5xl">
          Let&apos;s make your idea clear.
        </h1>

        <p className="mt-4 text-base leading-relaxed text-ink-secondary sm:text-lg">
          Have a project idea but not sure how to explain it? Or received a request that needs more
          clarity? BriefReady helps turn vague ideas into clear, actionable project briefs.
        </p>

        {brief && (
          <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>You have an active brief: &ldquo;{brief.projectTitle}&rdquo;</span>
            <Link to="/studio" className="font-semibold underline hover:text-emerald-950">
              Open Brief Studio
            </Link>
          </div>
        )}
      </section>

      {/* Two prominent starting options (Option 1 primary) */}
      <section
        aria-label="Choose how to start"
        className="mt-10 grid gap-6 md:grid-cols-2"
      >
        {/* OPTION 1 — PRIMARY */}
        <div className="card relative flex flex-col justify-between border-brand-200/90 p-6 shadow-card sm:p-8">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
                <FileSearch className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                Fastest start
              </span>
            </div>

            <h2 className="mt-5 font-heading text-xl font-bold text-ink">
              I already have a project request
            </h2>

            <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
              Paste a client message, upload a PDF or Word brief, or pull benchmarks from a
              reference website URL.
            </p>

            <ul className="mt-4 space-y-1.5 text-xs text-ink-muted">
              <li>• Separates clear wants, vague wording, and missing decisions</li>
              <li>• Verifies every confirmed item against the client&apos;s exact words</li>
              <li>• Generates a visual sitemap, shareable sign-off link, and PDF export</li>
            </ul>
          </div>

          <div className="mt-7">
            <Link to="/analyse" className="btn-primary w-full py-3 text-sm">
              Analyse my project
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* OPTION 2 — GUIDED DISCOVERY */}
        <div className="card flex flex-col justify-between p-6 sm:p-8">
          <div>
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>

            <h2 className="mt-5 font-heading text-xl font-bold text-ink">
              I need help explaining my idea
            </h2>

            <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
              Answer a few simple questions and we&apos;ll help you turn your idea into a clear
              project description.
            </p>

            <ul className="mt-4 space-y-1.5 text-xs text-ink-muted">
              <li>• No technical knowledge needed — everything explained in simple terms</li>
              <li>• Live visual style previews &amp; &ldquo;I&apos;m not sure&rdquo; examples on every step</li>
              <li>• Optional feature ideas you can accept, edit, or skip</li>
            </ul>
          </div>

          <div className="mt-7">
            <Link to="/discover" className="btn-secondary w-full py-3 text-sm">
              Discover my idea
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Calm 3-point trust & clarity guide */}
      <section className="mt-14 border-t border-slate-200/70 pt-10">
        <div className="text-center">
          <h2 className="font-heading text-lg font-bold text-ink">
            Built so clients and developers start on the same page
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Simple enough for a first-time client, detailed enough for an engineering team.
          </p>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/70 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
              1. Evidence-verified
            </p>
            <h3 className="mt-1.5 font-sans text-sm font-semibold text-ink">
              Never guesses what was promised
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
              Every confirmed requirement is checked against the original request text so AI
              suggestions are never confused with client decisions.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/70 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
              2. Context-aware
            </p>
            <h3 className="mt-1.5 font-sans text-sm font-semibold text-ink">
              Asks the right missing questions
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
              An online clothing store needs payment and delivery answers; a portfolio needs page
              and content answers. Every question fits your project.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/70 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
              3. Visual, shareable &amp; exportable
            </p>
            <h3 className="mt-1.5 font-sans text-sm font-semibold text-ink">
              Align, sign off, and export to PDF
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
              Preview pages visually, track before-vs-after clarity diffs, share an expiring review
              link for mutual sign-off, or download a branded PDF.
            </p>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-ink-muted">
          <ShieldCheck className="h-4 w-4 text-brand-600" aria-hidden="true" />
          <span>
            No sign-up needed. Private in your browser by default — opt in to save an expiring
            review link only when you want to share.
          </span>
        </div>
      </section>
    </div>
  );
}
