import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Sparkles, AlertCircle, RotateCcw, ArrowRight, FileText } from 'lucide-react';
import { useBrief } from '../context/BriefContext.jsx';
import { analyseProject } from '../services/api.js';
import { EXAMPLE_REQUESTS } from '../data/exampleRequests.js';
import LoadingProgress from '../components/LoadingProgress.jsx';
import ExplainTooltip from '../components/ExplainTooltip.jsx';

const MIN_CHARS = 10;
const MAX_CHARS = 8000;

export default function AnalyserPage() {
  const navigate = useNavigate();
  const { analyserInput, setAnalyserInput, setBrief, setViewMode, showToast } = useBrief();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const trimmedLength = analyserInput.trim().length;
  const isTooShort = trimmedLength > 0 && trimmedLength < MIN_CHARS;
  const isTooLong = analyserInput.length > MAX_CHARS;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleaned = analyserInput.trim();
    if (!cleaned) {
      setError('Please paste or type a project request before clicking Analyse.');
      return;
    }
    if (cleaned.length < MIN_CHARS) {
      setError(`Please enter at least ${MIN_CHARS} characters so we have enough context to analyse.`);
      return;
    }
    if (cleaned.length > MAX_CHARS) {
      setError(`Please keep the request under ${MAX_CHARS.toLocaleString()} characters.`);
      return;
    }

    setLoading(true);
    try {
      const result = await analyseProject(cleaned, 'manual');
      setBrief(result);
      setViewMode('developer');
      showToast('Your project brief is ready in Developer View!', 'success');
      navigate('/studio');
    } catch (err) {
      setError(
        err?.message ||
          'We could not analyse this request right now. Please try again in a moment.'
      );
    } finally {
      setLoading(false);
    }
  };

  const applyExample = (text) => {
    setAnalyserInput(text);
    setError('');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Clear 3-question orientation header */}
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
          Requirement Analyser
        </p>
        <h1 className="mt-1.5 font-heading text-2xl font-bold text-ink sm:text-3xl">
          What is the project request?
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary sm:text-base">
          Paste the message or description your client shared. Don&apos;t worry about grammar or
          technical words. We&apos;ll organise everything for you.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <span>
            <strong className="text-ink-secondary">What happens next:</strong> We check every
            detail against the original wording and open your editable project brief.
          </span>
          <ExplainTooltip term="Evidence Verification" label="How does checking work?" />
        </div>
      </div>

      {/* Main Input Card or Loading Progress */}
      <div className="mt-6">
        {loading ? (
          <LoadingProgress subtitle="This usually takes just a few seconds. Please keep this tab open." />
        ) : (
          <form onSubmit={handleSubmit} className="card p-5 sm:p-7" noValidate>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="project-request-input"
                className="text-sm font-semibold text-ink"
              >
                Client message or project description
              </label>
              {analyserInput.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setAnalyserInput('');
                    setError('');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Clear text
                </button>
              )}
            </div>

            <textarea
              id="project-request-input"
              rows={7}
              value={analyserInput}
              onChange={(e) => {
                setAnalyserInput(e.target.value);
                if (error) setError('');
              }}
              placeholder="I want to build a modern shopping website where customers can browse clothes and purchase them..."
              className={`input-base mt-2.5 resize-y text-sm leading-relaxed ${
                error || isTooLong ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : ''
              }`}
              aria-describedby="char-counter request-help"
            />

            <div
              id="char-counter"
              className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <span id="request-help" className="text-ink-muted">
                {isTooShort ? (
                  <span className="text-amber-700">
                    Add {MIN_CHARS - trimmedLength} more characters so we can analyse it accurately.
                  </span>
                ) : (
                  'Tip: Even a single sentence works — BriefReady will tell you what is missing.'
                )}
              </span>
              <span className={isTooLong ? 'font-semibold text-rose-600' : 'text-ink-muted'}>
                {analyserInput.length.toLocaleString()} / {MAX_CHARS.toLocaleString()} characters
              </span>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/80 p-3.5 text-sm text-rose-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <div>
                  <p className="font-medium">{error}</p>
                </div>
              </div>
            )}

            {/* Primary CTA */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                disabled={loading || isTooLong}
                className="btn-primary px-6 py-3 text-sm"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Analyse my project
              </button>

              <Link
                to="/discover"
                className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline"
              >
                Not sure what to write? Try Guided Discovery
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </form>
        )}
      </div>

      {/* Try an example section */}
      {!loading && (
        <section className="mt-8" aria-labelledby="examples-heading">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-brand-600" aria-hidden="true" />
            <h2 id="examples-heading" className="font-heading text-sm font-bold text-ink">
              Want to try an example request?
            </h2>
          </div>
          <p className="mt-1 text-xs text-ink-secondary">
            Click any example below to fill the box, then click <strong>Analyse my project</strong>.
          </p>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {EXAMPLE_REQUESTS.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => applyExample(ex.text)}
                className="group rounded-xl border border-slate-200/80 bg-white p-4 text-left transition-all hover:border-brand-300 hover:bg-brand-50/30"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-ink group-hover:text-brand-700">
                    {ex.label}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-ink-muted group-hover:bg-brand-100 group-hover:text-brand-700">
                    Use example
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-muted">{ex.shortDesc}</p>
                <p className="mt-2 line-clamp-2 text-xs italic text-ink-secondary">
                  &ldquo;{ex.text}&rdquo;
                </p>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
