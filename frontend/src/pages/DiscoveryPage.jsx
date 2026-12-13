import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  X,
  Pencil,
  Plus,
  HelpCircle,
  Sparkles,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import {
  PROJECT_TYPES,
  CORE_HELP,
  CATEGORY_QUESTIONS,
  STYLE_OPTIONS,
  VAGUE_WORD_CLARIFIERS,
} from '../data/discoveryConfig.js';
import {
  fetchDiscoverySuggestions,
  generateDiscoveryDescription,
  analyseProject,
} from '../services/api.js';
import { useBrief } from '../context/BriefContext.jsx';
import LoadingProgress from '../components/LoadingProgress.jsx';
import VisualStylePicker from '../components/VisualStylePicker.jsx';

const TOTAL_STEPS = 7;

export default function DiscoveryPage() {
  const navigate = useNavigate();
  const { startFreshBrief, setAnalyserInput, setViewMode, showToast } = useBrief();

  const [step, setStep] = useState(1);
  const [projectTypeId, setProjectTypeId] = useState('');
  const [customProjectType, setCustomProjectType] = useState('');
  const [purpose, setPurpose] = useState('');
  const [audience, setAudience] = useState('');
  const [problemToSolve, setProblemToSolve] = useState('');
  const [categoryAnswers, setCategoryAnswers] = useState({});
  const [skippedQuestions, setSkippedQuestions] = useState([]);
  const [helpOpen, setHelpOpen] = useState({});

  // Step 4: Context-aware suggestions (Accept / Reject / Edit)
  const [suggestions, setSuggestions] = useState([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [suggestionsError, setSuggestionsError] = useState('');
  const [featureDecisions, setFeatureDecisions] = useState({}); // id -> 'accepted' | 'rejected'
  const [editingFeatureId, setEditingFeatureId] = useState(null);
  const [featureEditDraft, setFeatureEditDraft] = useState({ name: '', simpleDescription: '' });
  const [customFeatureInput, setCustomFeatureInput] = useState('');
  const [customFeatures, setCustomFeatures] = useState([]);

  // Step 5: Style + vague word clarifiers
  const [stylePreferences, setStylePreferences] = useState([]);
  const [vagueClarifications, setVagueClarifications] = useState({});

  // Step 6: Timeline & extra notes
  const [deadline, setDeadline] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');

  // Step 7: Generated editable project description + analysis transfer
  const [generatedDescription, setGeneratedDescription] = useState('');
  const [summarySections, setSummarySections] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [analysing, setAnalysing] = useState(false);
  const [error, setError] = useState('');

  const selectedTypeObj = PROJECT_TYPES.find((t) => t.id === projectTypeId);
  const resolvedProjectType =
    projectTypeId === 'other' && customProjectType.trim()
      ? customProjectType.trim()
      : selectedTypeObj?.label || '';

  const activeCategoryQuestions = CATEGORY_QUESTIONS[projectTypeId] || CATEGORY_QUESTIONS.other;

  const toggleHelp = (key) => {
    setHelpOpen((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const markSkipped = (label, clearFn) => {
    clearFn?.('');
    setSkippedQuestions((prev) => (prev.includes(label) ? prev : [...prev, label]));
    setHelpOpen((prev) => ({ ...prev, [label]: false }));
  };

  const unmarkSkipped = (label) => {
    setSkippedQuestions((prev) => prev.filter((q) => q !== label));
  };

  const loadSuggestions = async () => {
    setSuggestionsLoading(true);
    setSuggestionsError('');
    try {
      const data = await fetchDiscoverySuggestions({
        projectType: resolvedProjectType || 'Web project',
        purpose,
        audience,
        problemToSolve,
        categoryAnswers,
      });
      setSuggestions(data.suggestions || []);
    } catch (err) {
      setSuggestionsError(
        err?.message ||
          'We could not load automatic suggestions right now. You can still add your own features below.'
      );
    } finally {
      setSuggestionsLoading(false);
    }
  };

  const goToStep = async (nextStep) => {
    setError('');
    if (nextStep === 2 && !projectTypeId) {
      setError('Please pick the option that feels closest to your idea first.');
      return;
    }

    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (nextStep === 4 && suggestions.length === 0) {
      await loadSuggestions();
    }
  };

  const toggleStyle = (label) => {
    setStylePreferences((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const addCustomFeature = (e) => {
    e.preventDefault();
    const cleaned = customFeatureInput.trim();
    if (!cleaned) return;
    if (!customFeatures.includes(cleaned)) {
      setCustomFeatures((prev) => [...prev, cleaned]);
    }
    setCustomFeatureInput('');
  };

  const startEditSuggestion = (sug) => {
    setEditingFeatureId(sug.id);
    setFeatureEditDraft({ name: sug.name, simpleDescription: sug.simpleDescription });
  };

  const saveEditSuggestion = (id) => {
    if (!featureEditDraft.name.trim()) return;
    setSuggestions((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              name: featureEditDraft.name.trim(),
              simpleDescription: featureEditDraft.simpleDescription.trim(),
            }
          : s
      )
    );
    setFeatureDecisions((prev) => ({ ...prev, [id]: 'accepted' }));
    setEditingFeatureId(null);
  };

  const handleGenerateDescription = async () => {
    setError('');
    setGenerating(true);
    try {
      const acceptedFeatures = suggestions
        .filter((s) => featureDecisions[s.id] === 'accepted')
        .map((s) => ({ name: s.name, description: s.simpleDescription }));

      const data = await generateDiscoveryDescription({
        projectType: resolvedProjectType || 'Custom project',
        purpose,
        audience,
        problemToSolve,
        categoryAnswers,
        acceptedFeatures,
        customFeatures,
        stylePreferences,
        vagueClarifications,
        deadline,
        additionalNotes,
        skippedQuestions,
      });

      setGeneratedDescription(data.projectDescription || '');
      setSummarySections(data.summarySections || null);
      setStep(7);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(
        err?.message || 'Could not prepare your project description right now. Please try again.'
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleAnalyseGenerated = async () => {
    setError('');
    const cleaned = generatedDescription.trim();
    if (cleaned.length < 10) {
      setError('Please make sure your project description has at least 10 characters.');
      return;
    }

    setAnalysing(true);
    try {
      // Sends through the EXACT SAME Requirement Analyser backend pipeline!
      setAnalyserInput(cleaned);
      const briefResult = await analyseProject(cleaned, 'discovery');
      startFreshBrief(briefResult);
      setViewMode('client');
      showToast('Your project brief is ready in Client View!', 'success');
      navigate('/studio');
    } catch (err) {
      setError(
        err?.message ||
          'We could not analyse your description right now. Please try clicking Analyse again.'
      );
    } finally {
      setAnalysing(false);
    }
  };

  const selectedVagueWords = stylePreferences.filter((word) => Boolean(VAGUE_WORD_CLARIFIERS[word]));
  const acceptedCount =
    suggestions.filter((s) => featureDecisions[s.id] === 'accepted').length + customFeatures.length;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header & Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
            Guided Project Discovery
          </p>
          <span className="text-xs font-medium text-ink-muted">
            Step {step} of {TOTAL_STEPS}
          </span>
        </div>

        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
          <div
            className="h-full rounded-full bg-brand-600 transition-all duration-300"
            style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/80 p-3.5 text-sm text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Analysing overlay */}
      {analysing ? (
        <LoadingProgress subtitle="Running your project description through BriefReady's Requirement Analyser and evidence checks..." />
      ) : generating ? (
        <LoadingProgress
          steps={[
            'Gathering your answers...',
            'Including only the features you accepted...',
            'Noting any questions still left open...',
            'Writing your clear, editable project description...',
          ]}
          subtitle="You will be able to review and edit every word before analysing."
        />
      ) : (
        <div className="card p-5 sm:p-8">
          {/* STEP 1: Project Type */}
          {step === 1 && (
            <div>
              <h1 className="font-heading text-2xl font-bold text-ink">
                What type of project do you want to build?
              </h1>
              <p className="mt-2 text-sm text-ink-secondary">
                Pick the option that sounds closest. This helps us ask only questions that actually
                fit your idea.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {PROJECT_TYPES.map((type) => {
                  const selected = projectTypeId === type.id;
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => {
                        setProjectTypeId(type.id);
                        setCategoryAnswers({});
                        setSuggestions([]);
                        setFeatureDecisions({});
                        setError('');
                      }}
                      className={`rounded-xl border p-4 text-left transition-all ${
                        selected
                          ? 'border-brand-500 bg-brand-50/60 ring-2 ring-brand-200'
                          : 'border-slate-200 bg-white hover:border-brand-200 hover:bg-surface'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-ink">{type.label}</span>
                        {selected && (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-ink-secondary">{type.description}</p>
                      <p className="mt-1.5 text-[11px] text-ink-muted">{type.example}</p>
                    </button>
                  );
                })}
              </div>

              {projectTypeId === 'other' && (
                <div className="mt-4">
                  <label className="block text-xs font-semibold text-ink">
                    How would you describe it in a few words? (Optional)
                  </label>
                  <input
                    type="text"
                    value={customProjectType}
                    onChange={(e) => setCustomProjectType(e.target.value)}
                    placeholder="e.g., Community recipe sharing website"
                    className="input-base mt-1.5"
                  />
                </div>
              )}

              <div className="mt-7 flex justify-end">
                <button type="button" onClick={() => goToStep(2)} className="btn-primary">
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Purpose, Audience & Problem */}
          {step === 2 && (
            <div>
              <h1 className="font-heading text-2xl font-bold text-ink">
                Tell us the basics about your idea
              </h1>
              <p className="mt-2 text-sm text-ink-secondary">
                Short everyday sentences are best. Not sure about one? Click{' '}
                <strong>I&apos;m not sure</strong> for simple examples or skip it.
              </p>

              <div className="mt-6 space-y-6">
                {[
                  {
                    key: 'purpose',
                    label: 'What is the main purpose of this project?',
                    value: purpose,
                    setter: setPurpose,
                    placeholder: 'e.g., Let customers browse my clothing collection and order online',
                  },
                  {
                    key: 'audience',
                    label: 'Who will use it?',
                    value: audience,
                    setter: setAudience,
                    placeholder: 'e.g., Everyday shoppers browsing on their phones',
                  },
                  {
                    key: 'problemToSolve',
                    label: 'What problem should it solve?',
                    value: problemToSolve,
                    setter: setProblemToSolve,
                    placeholder: 'e.g., Right now orders happen manually over DMs and get missed',
                  },
                ].map((field) => {
                  const help = CORE_HELP[field.key];
                  const isSkipped = skippedQuestions.includes(field.label);
                  return (
                    <div
                      key={field.key}
                      className="rounded-xl border border-slate-200/80 bg-surface/40 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-sm font-semibold text-ink">{field.label}</label>
                        <button
                          type="button"
                          onClick={() => toggleHelp(field.key)}
                          className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700 hover:bg-brand-100"
                        >
                          <HelpCircle className="h-3.5 w-3.5" />
                          I&apos;m not sure
                        </button>
                      </div>

                      {helpOpen[field.key] && (
                        <div className="mt-3 rounded-xl border border-brand-200 bg-white p-3.5 text-xs">
                          <p className="text-ink-secondary">{help.explanation}</p>
                          <p className="mt-2 font-semibold text-ink">
                            Click an example to use or adapt it:
                          </p>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {help.examples.map((ex) => (
                              <button
                                key={ex}
                                type="button"
                                onClick={() => {
                                  field.setter(ex);
                                  unmarkSkipped(field.label);
                                  toggleHelp(field.key);
                                }}
                                className="rounded-lg border border-slate-200 bg-surface px-2.5 py-1.5 text-left text-xs text-ink-secondary hover:border-brand-300 hover:text-brand-700"
                              >
                                {ex}
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => markSkipped(field.label, field.setter)}
                            className="mt-2.5 text-xs font-medium text-ink-muted underline hover:text-ink"
                          >
                            Skip this question for now (we&apos;ll note it as undecided)
                          </button>
                        </div>
                      )}

                      <textarea
                        rows={2}
                        value={field.value}
                        onChange={(e) => {
                          field.setter(e.target.value);
                          unmarkSkipped(field.label);
                        }}
                        placeholder={
                          isSkipped
                            ? 'Marked as "not sure yet" — you can still type an answer anytime'
                            : field.placeholder
                        }
                        className="input-base mt-2.5"
                      />
                    </div>
                  );
                })}
              </div>

              <div className="mt-7 flex items-center justify-between">
                <button type="button" onClick={() => goToStep(1)} className="btn-secondary">
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                <button type="button" onClick={() => goToStep(3)} className="btn-primary">
                  Continue <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Adaptive Category-Specific Questions */}
          {step === 3 && (
            <div>
              <span className="inline-block rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                Tailored for {resolvedProjectType}
              </span>
              <h1 className="mt-2 font-heading text-2xl font-bold text-ink">
                A few helpful details for your project
              </h1>
              <p className="mt-2 text-sm text-ink-secondary">
                These questions are chosen specifically for a{' '}
                <strong>{resolvedProjectType.toLowerCase()}</strong>. You can skip anything you
                haven&apos;t decided yet.
              </p>

              <div className="mt-6 space-y-5">
                {activeCategoryQuestions.map((q) => {
                  const val = categoryAnswers[q.label] || '';
                  const isSkipped = skippedQuestions.includes(q.label);
                  return (
                    <div
                      key={q.key}
                      className="rounded-xl border border-slate-200/80 bg-surface/40 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-sm font-semibold text-ink">{q.label}</label>
                        <button
                          type="button"
                          onClick={() => toggleHelp(q.key)}
                          className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700 hover:bg-brand-100"
                        >
                          <HelpCircle className="h-3.5 w-3.5" />
                          I&apos;m not sure
                        </button>
                      </div>

                      {helpOpen[q.key] && (
                        <div className="mt-3 rounded-xl border border-brand-200 bg-white p-3.5 text-xs">
                          <p className="text-ink-secondary">{q.helpText}</p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {q.examples.map((ex) => (
                              <button
                                key={ex}
                                type="button"
                                onClick={() => {
                                  setCategoryAnswers((prev) => ({ ...prev, [q.label]: ex }));
                                  unmarkSkipped(q.label);
                                  toggleHelp(q.key);
                                }}
                                className="rounded-lg border border-slate-200 bg-surface px-2.5 py-1.5 text-left text-xs text-ink-secondary hover:border-brand-300 hover:text-brand-700"
                              >
                                {ex}
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              markSkipped(q.label, () =>
                                setCategoryAnswers((prev) => ({ ...prev, [q.label]: '' }))
                              )
                            }
                            className="mt-2.5 text-xs font-medium text-ink-muted underline hover:text-ink"
                          >
                            Skip for now (mark as undecided)
                          </button>
                        </div>
                      )}

                      <input
                        type="text"
                        value={val}
                        onChange={(e) => {
                          setCategoryAnswers((prev) => ({ ...prev, [q.label]: e.target.value }));
                          unmarkSkipped(q.label);
                        }}
                        placeholder={isSkipped ? 'Skipped — marked as still to decide' : q.placeholder}
                        className="input-base mt-2.5"
                      />
                    </div>
                  );
                })}
              </div>

              <div className="mt-7 flex items-center justify-between">
                <button type="button" onClick={() => goToStep(2)} className="btn-secondary">
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                <button type="button" onClick={() => goToStep(4)} className="btn-primary">
                  See feature ideas <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Context-Aware Feature Suggestions (Accept / Reject / Edit) */}
          {step === 4 && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="font-heading text-2xl font-bold text-ink">
                  Helpful features you might want
                </h1>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  {acceptedCount} accepted
                </span>
              </div>
              <p className="mt-2 text-sm text-ink-secondary">
                These are <strong>optional suggestions</strong> tailored to your project. Nothing is
                added to your project unless you explicitly click <strong>Accept</strong>.
              </p>

              {suggestionsLoading ? (
                <div className="mt-6 flex items-center gap-3 rounded-xl border border-brand-200 bg-brand-50/40 p-5 text-sm text-ink-secondary">
                  <Loader2 className="h-5 w-5 animate-spin text-brand-600" />
                  <span>Finding feature suggestions suited to your {resolvedProjectType}...</span>
                </div>
              ) : (
                <>
                  {suggestionsError && (
                    <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 text-xs text-amber-900">
                      <span>{suggestionsError}</span>
                      <button
                        type="button"
                        onClick={loadSuggestions}
                        className="shrink-0 font-semibold underline"
                      >
                        Try again
                      </button>
                    </div>
                  )}

                  <ul className="mt-5 space-y-3">
                    {suggestions.map((sug) => {
                      const decision = featureDecisions[sug.id];
                      const isEditing = editingFeatureId === sug.id;
                      return (
                        <li
                          key={sug.id}
                          className={`rounded-xl border p-4 transition-colors ${
                            decision === 'accepted'
                              ? 'border-emerald-300 bg-emerald-50/40'
                              : decision === 'rejected'
                              ? 'border-slate-200 bg-slate-50/60 opacity-65'
                              : 'border-slate-200 bg-white'
                          }`}
                        >
                          {isEditing ? (
                            <div className="space-y-2.5">
                              <input
                                type="text"
                                value={featureEditDraft.name}
                                onChange={(e) =>
                                  setFeatureEditDraft((d) => ({ ...d, name: e.target.value }))
                                }
                                className="input-base py-2 font-medium"
                              />
                              <input
                                type="text"
                                value={featureEditDraft.simpleDescription}
                                onChange={(e) =>
                                  setFeatureEditDraft((d) => ({
                                    ...d,
                                    simpleDescription: e.target.value,
                                  }))
                                }
                                className="input-base py-2"
                              />
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => saveEditSuggestion(sug.id)}
                                  className="btn-primary px-3 py-1.5 text-xs"
                                >
                                  Save &amp; Accept
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingFeatureId(null)}
                                  className="btn-ghost text-xs"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-semibold text-ink">
                                    {sug.name}
                                  </span>
                                  {decision === 'accepted' && (
                                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                                      Accepted
                                    </span>
                                  )}
                                  {decision === 'rejected' && (
                                    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                                      Skipped
                                    </span>
                                  )}
                                </div>
                                <p className="mt-1 text-sm text-ink-secondary">
                                  {sug.simpleDescription}
                                </p>
                                {sug.exampleUse && (
                                  <p className="mt-1 text-xs text-ink-muted">
                                    Example: {sug.exampleUse}
                                  </p>
                                )}
                              </div>

                              <div className="flex shrink-0 items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setFeatureDecisions((prev) => ({
                                      ...prev,
                                      [sug.id]:
                                        prev[sug.id] === 'accepted' ? undefined : 'accepted',
                                    }))
                                  }
                                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                                    decision === 'accepted'
                                      ? 'bg-emerald-600 text-white'
                                      : 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                  }`}
                                >
                                  <Check className="h-3.5 w-3.5" />
                                  Accept
                                </button>
                                <button
                                  type="button"
                                  onClick={() => startEditSuggestion(sug)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:bg-slate-50"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setFeatureDecisions((prev) => ({
                                      ...prev,
                                      [sug.id]: 'rejected',
                                    }))
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:bg-rose-50 hover:text-rose-700"
                                >
                                  <X className="h-3.5 w-3.5" />
                                  Reject
                                </button>
                              </div>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </>
              )}

              {/* Add your own custom feature */}
              <form onSubmit={addCustomFeature} className="mt-5 flex gap-2">
                <input
                  type="text"
                  value={customFeatureInput}
                  onChange={(e) => setCustomFeatureInput(e.target.value)}
                  placeholder="Have another feature in mind? Type it here..."
                  className="input-base py-2.5"
                />
                <button type="submit" className="btn-secondary shrink-0">
                  <Plus className="h-4 w-4" /> Add
                </button>
              </form>

              {customFeatures.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {customFeatures.map((feat) => (
                    <span
                      key={feat}
                      className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700"
                    >
                      {feat}
                      <button
                        type="button"
                        onClick={() =>
                          setCustomFeatures((prev) => prev.filter((item) => item !== feat))
                        }
                        aria-label={`Remove ${feat}`}
                        className="hover:text-rose-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-7 flex items-center justify-between">
                <button type="button" onClick={() => goToStep(3)} className="btn-secondary">
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                <button type="button" onClick={() => goToStep(5)} className="btn-primary">
                  Continue <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: Style Preferences & Vague-Word Clarification */}
          {step === 5 && (
            <div>
              <h1 className="font-heading text-2xl font-bold text-ink">
                What kind of look and feel do you prefer?
              </h1>
              <p className="mt-2 text-sm text-ink-secondary">
                Pick any words that match your vision. If you choose a broad word like{' '}
                <em>Modern</em> or <em>Simple</em>, we&apos;ll quickly help you specify what it
                means to you.
              </p>

              <div className="mt-5 flex flex-wrap gap-2.5">
                {STYLE_OPTIONS.map((opt) => {
                  const selected = stylePreferences.includes(opt.label);
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => toggleStyle(opt.label)}
                      className={`rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${
                        selected
                          ? 'border-brand-500 bg-brand-600 text-white'
                          : 'border-slate-200 bg-white text-ink hover:border-brand-300 hover:bg-brand-50/40'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {/* Automatic vague-word clarification cards */}
              {selectedVagueWords.length > 0 && (
                <div className="mt-6 space-y-4">
                  {selectedVagueWords.map((word) => {
                    const config = VAGUE_WORD_CLARIFIERS[word];
                    const currentVal = vagueClarifications[word] || '';
                    return (
                      <div
                        key={word}
                        className="rounded-xl border border-brand-200 bg-brand-50/40 p-4"
                      >
                        <p className="text-sm font-semibold text-ink">{config.question}</p>
                        <p className="mt-0.5 text-xs text-ink-secondary">{config.helper}</p>

                        <div className="mt-3 grid gap-2 sm:grid-cols-2">
                          {config.choices.map((choice) => {
                            const active = currentVal === choice;
                            return (
                              <button
                                key={choice}
                                type="button"
                                onClick={() =>
                                  setVagueClarifications((prev) => ({ ...prev, [word]: choice }))
                                }
                                className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                                  active
                                    ? 'border-brand-500 bg-white font-semibold text-brand-700 ring-1 ring-brand-300'
                                    : 'border-slate-200 bg-white text-ink-secondary hover:border-brand-300'
                                }`}
                              >
                                {choice}
                              </button>
                            );
                          })}
                        </div>

                        <div className="mt-3">
                          <VisualStylePicker
                            compact
                            selectedValue={currentVal}
                            heading={`Visual style previews for "${word}"`}
                            onSelect={(summary) =>
                              setVagueClarifications((prev) => ({ ...prev, [word]: summary }))
                            }
                          />
                        </div>

                        <input
                          type="text"
                          value={currentVal}
                          onChange={(e) =>
                            setVagueClarifications((prev) => ({ ...prev, [word]: e.target.value }))
                          }
                          placeholder={`Or explain what "${word}" means in your own words...`}
                          className="input-base mt-2.5 bg-white py-2 text-xs"
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="mt-7 flex items-center justify-between">
                <button type="button" onClick={() => goToStep(4)} className="btn-secondary">
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                <button type="button" onClick={() => goToStep(6)} className="btn-primary">
                  Continue <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 6: Timeline & Anything Else */}
          {step === 6 && (
            <div>
              <h1 className="font-heading text-2xl font-bold text-ink">
                Timeline and any final notes
              </h1>
              <p className="mt-2 text-sm text-ink-secondary">
                Almost done! Share a rough timeline if you have one, then we&apos;ll turn your
                answers into an editable project description.
              </p>

              <div className="mt-6 space-y-5">
                <div className="rounded-xl border border-slate-200/80 bg-surface/40 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-sm font-semibold text-ink">
                      Do you have a deadline or target launch date?
                    </label>
                    <button
                      type="button"
                      onClick={() => toggleHelp('deadline')}
                      className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700 hover:bg-brand-100"
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      I&apos;m not sure
                    </button>
                  </div>

                  {helpOpen.deadline && (
                    <div className="mt-3 rounded-xl border border-brand-200 bg-white p-3 text-xs">
                      <p className="text-ink-secondary">{CORE_HELP.deadline.explanation}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {CORE_HELP.deadline.examples.map((ex) => (
                          <button
                            key={ex}
                            type="button"
                            onClick={() => {
                              setDeadline(ex);
                              toggleHelp('deadline');
                            }}
                            className="rounded-lg border border-slate-200 bg-surface px-2.5 py-1 text-xs text-ink-secondary hover:border-brand-300 hover:text-brand-700"
                          >
                            {ex}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <input
                    type="text"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    placeholder="e.g., Launch in 6 weeks, or flexible"
                    className="input-base mt-2.5"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-ink">
                    Is there anything else we should know? (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={additionalNotes}
                    onChange={(e) => setAdditionalNotes(e.target.value)}
                    placeholder="e.g., I already own a domain name, or I want it to work smoothly on mobile phones..."
                    className="input-base mt-2"
                  />
                </div>
              </div>

              <div className="mt-7 flex items-center justify-between">
                <button type="button" onClick={() => goToStep(5)} className="btn-secondary">
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                <button
                  type="button"
                  onClick={handleGenerateDescription}
                  className="btn-primary"
                >
                  <Sparkles className="h-4 w-4" />
                  Create my project description
                </button>
              </div>
            </div>
          )}

          {/* STEP 7: Editable Output -> Send to Requirement Analyser */}
          {step === 7 && (
            <div>
              <span className="inline-block rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-700">
                Ready for review
              </span>
              <h1 className="mt-2 font-heading text-2xl font-bold text-ink">
                Review and edit your project description
              </h1>
              <p className="mt-2 text-sm text-ink-secondary">
                We wrote this using only your answers and accepted features. Feel free to edit any
                part, then click <strong>Analyse this project</strong> to create your full
                evidence-verified brief in Brief Studio.
              </p>

              <div className="mt-5">
                <label
                  htmlFor="discovery-output-textarea"
                  className="block text-xs font-semibold uppercase tracking-wide text-ink-muted"
                >
                  Your editable project description
                </label>
                <textarea
                  id="discovery-output-textarea"
                  rows={8}
                  value={generatedDescription}
                  onChange={(e) => setGeneratedDescription(e.target.value)}
                  className="input-base mt-2 leading-relaxed"
                />
              </div>

              {summarySections?.unansweredQuestions?.length > 0 && (
                <div className="mt-4 rounded-xl border border-amber-200/80 bg-amber-50/40 p-4 text-xs">
                  <p className="font-semibold text-ink">
                    Questions still left open (will be highlighted in your brief):
                  </p>
                  <ul className="mt-1.5 space-y-1 text-ink-secondary">
                    {summarySections.unansweredQuestions.map((item, idx) => (
                      <li key={idx}>• {item}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
                <button type="button" onClick={() => goToStep(6)} className="btn-secondary">
                  <ArrowLeft className="h-4 w-4" /> Edit answers
                </button>

                <button
                  type="button"
                  onClick={handleAnalyseGenerated}
                  className="btn-primary px-6 py-3"
                >
                  <Sparkles className="h-4 w-4" />
                  Analyse this project
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
