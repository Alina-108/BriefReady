import { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Sparkles,
  AlertCircle,
  RotateCcw,
  ArrowRight,
  FileText,
  Upload,
  Globe,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { useBrief } from '../context/BriefContext.jsx';
import {
  analyseProject,
  uploadRequirementDocument,
  fetchReferenceUrl,
} from '../services/api.js';
import { EXAMPLE_REQUESTS } from '../data/exampleRequests.js';
import LoadingProgress from '../components/LoadingProgress.jsx';
import ExplainTooltip from '../components/ExplainTooltip.jsx';

const MIN_CHARS = 10;
const MAX_CHARS = 8000;

export default function AnalyserPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const { analyserInput, setAnalyserInput, startFreshBrief, setViewMode, showToast } = useBrief();

  const [inputMode, setInputMode] = useState('paste'); // 'paste' | 'document' | 'url'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Document upload state
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [uploadedDocMeta, setUploadedDocMeta] = useState(null);

  // Reference URL state
  const [refUrl, setRefUrl] = useState('');
  const [fetchingUrl, setFetchingUrl] = useState(false);
  const [fetchedUrlMeta, setFetchedUrlMeta] = useState(null);

  const trimmedLength = analyserInput.trim().length;
  const isTooShort = trimmedLength > 0 && trimmedLength < MIN_CHARS;
  const isTooLong = analyserInput.length > MAX_CHARS;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleaned = analyserInput.trim();
    if (!cleaned) {
      setError('Please paste a request, upload a document, or fetch a reference URL first.');
      return;
    }
    if (cleaned.length < MIN_CHARS) {
      setError(
        `Please enter at least ${MIN_CHARS} characters so we have enough context to analyse.`
      );
      return;
    }
    if (cleaned.length > MAX_CHARS) {
      setError(`Please keep the request under ${MAX_CHARS.toLocaleString()} characters.`);
      return;
    }

    setLoading(true);
    try {
      const result = await analyseProject(cleaned, 'manual');
      startFreshBrief(result);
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

  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploadingDoc(true);
    try {
      const data = await uploadRequirementDocument(file);
      setUploadedDocMeta(data);
      const marker = `--- Extracted from ${data.fileName} ---`;
      const existing = analyserInput.trim();
      if (existing.includes(marker) || existing === data.extractedText) {
        showToast(`${data.fileName} is already loaded in the box below.`, 'success');
      } else {
        const nextText = existing
          ? `${existing}\n\n${marker}\n${data.extractedText}`.slice(0, MAX_CHARS)
          : data.extractedText;
        setAnalyserInput(nextText);
        showToast(`Extracted ${data.wordCount} words from ${data.fileName}!`, 'success');
      }
    } catch (err) {
      setError(err?.message || 'Could not extract text from that document.');
    } finally {
      setUploadingDoc(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleFetchUrl = async () => {
    const cleanedUrl = refUrl.trim();
    if (!cleanedUrl) {
      setError('Please enter a public website URL to inspect.');
      return;
    }
    setError('');
    setFetchingUrl(true);
    try {
      const data = await fetchReferenceUrl(cleanedUrl);
      setFetchedUrlMeta(data);
      const existing = analyserInput.trim();
      if (existing.includes(data.url)) {
        showToast('That reference website is already included below.', 'success');
      } else {
        const nextText = existing
          ? `${existing}\n\n--- Reference Website Benchmark ---\n${data.extractedText}`.slice(
              0,
              MAX_CHARS
            )
          : `I want to build a project inspired by this reference website:\n\n${data.extractedText}`.slice(
              0,
              MAX_CHARS
            );
        setAnalyserInput(nextText);
        showToast('Reference website details added to your request!', 'success');
      }
    } catch (err) {
      setError(err?.message || 'Could not fetch that reference URL.');
    } finally {
      setFetchingUrl(false);
    }
  };

  const applyExample = (text) => {
    setAnalyserInput(text);
    setUploadedDocMeta(null);
    setFetchedUrlMeta(null);
    setError('');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Header */}
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
          Requirement Analyser
        </p>
        <h1 className="mt-1.5 font-heading text-2xl font-bold text-ink sm:text-3xl">
          What is the project request?
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary sm:text-base">
          Paste a client message, upload a PDF or Word brief, or pull benchmarks from a reference
          website URL. We&apos;ll verify every detail and build your structured brief.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <span>
            <strong className="text-ink-secondary">What happens next:</strong> We check every
            detail against the original wording, map the screens, and open your editable brief.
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
            {/* Multi-Source Input Tabs (Improvement 3) */}
            <div
              role="tablist"
              aria-label="Input source"
              className="mb-5 inline-flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-surface p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={inputMode === 'paste'}
                onClick={() => setInputMode('paste')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  inputMode === 'paste'
                    ? 'bg-white text-brand-700 shadow-sm'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                Paste Text
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={inputMode === 'document'}
                onClick={() => setInputMode('document')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  inputMode === 'document'
                    ? 'bg-white text-brand-700 shadow-sm'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                <Upload className="h-3.5 w-3.5" />
                Upload PDF / DOCX / TXT
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={inputMode === 'url'}
                onClick={() => setInputMode('url')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  inputMode === 'url'
                    ? 'bg-white text-brand-700 shadow-sm'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                Reference Website URL
              </button>
            </div>

            {/* Document Upload Zone */}
            {inputMode === 'document' && (
              <div className="mb-5 rounded-xl border border-dashed border-brand-300 bg-brand-50/30 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      Upload a client document (.pdf, .docx, .txt, .md)
                    </p>
                    <p className="mt-0.5 text-xs text-ink-secondary">
                      Up to 5 MB. Text is extracted directly into the box below so you can review or
                      trim it before analysing.
                    </p>
                  </div>
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                      onChange={handleFileSelected}
                      className="hidden"
                      id="doc-upload-input"
                    />
                    <label
                      htmlFor="doc-upload-input"
                      className={`btn-secondary cursor-pointer px-4 py-2 text-xs ${
                        uploadingDoc ? 'pointer-events-none opacity-60' : ''
                      }`}
                    >
                      {uploadingDoc ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Extracting text...
                        </>
                      ) : (
                        <>
                          <Upload className="h-3.5 w-3.5" />
                          Choose file
                        </>
                      )}
                    </label>
                  </div>
                </div>

                {uploadedDocMeta && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/60 px-3 py-2 text-xs text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      Loaded <strong>{uploadedDocMeta.fileName}</strong> ({uploadedDocMeta.wordCount}{' '}
                      words
                      {uploadedDocMeta.pageCount ? `, ${uploadedDocMeta.pageCount} pages` : ''})
                      {uploadedDocMeta.truncated ? ' — trimmed to fit 8,000 char limit' : ''}.
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Reference Website URL Fetcher */}
            {inputMode === 'url' && (
              <div className="mb-5 rounded-xl border border-brand-200 bg-brand-50/30 p-4">
                <p className="text-sm font-semibold text-ink">
                  Pull structure &amp; copy from a public reference website
                </p>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  Paste a site the client likes (e.g. a competitor or inspiration link). BriefReady
                  extracts headings and page highlights into the box below.
                </p>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="url"
                    value={refUrl}
                    onChange={(e) => setRefUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="input-base bg-white py-2 text-sm"
                  />
                  <button
                    type="button"
                    disabled={fetchingUrl || !refUrl.trim()}
                    onClick={handleFetchUrl}
                    className="btn-secondary shrink-0 px-4 py-2 text-xs"
                  >
                    {fetchingUrl ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Fetching...
                      </>
                    ) : (
                      <>
                        <Globe className="h-3.5 w-3.5" />
                        Fetch reference
                      </>
                    )}
                  </button>
                </div>

                {fetchedUrlMeta && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/60 px-3 py-2 text-xs text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      Added reference from <strong>{fetchedUrlMeta.title}</strong> (
                      {fetchedUrlMeta.headings?.length || 0} sections detected).
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="project-request-input" className="text-sm font-semibold text-ink">
                Client message or extracted project description
              </label>
              {analyserInput.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setAnalyserInput('');
                    setUploadedDocMeta(null);
                    setFetchedUrlMeta(null);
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
                  'Tip: You can combine pasted client notes with an uploaded PDF or reference website.'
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
                disabled={loading || uploadingDoc || fetchingUrl || isTooLong}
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
