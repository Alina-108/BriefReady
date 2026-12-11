import { useEffect, useState } from 'react';
import { Loader2, Check } from 'lucide-react';

const DEFAULT_STEPS = [
  'Understanding your project...',
  'Checking what the client actually mentioned...',
  'Finding important unanswered questions...',
  'Preparing your project brief...',
];

export default function LoadingProgress({ steps = DEFAULT_STEPS, subtitle }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 900);
    return () => clearInterval(interval);
  }, [steps]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="card border-brand-200/80 bg-brand-50/40 p-6 sm:p-8"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        </div>
        <div>
          <p className="font-heading text-base font-semibold text-ink">
            {steps[activeIndex]}
          </p>
          {subtitle && <p className="mt-0.5 text-sm text-ink-secondary">{subtitle}</p>}
        </div>
      </div>

      <ul className="mt-5 space-y-2.5">
        {steps.map((step, index) => {
          const isDone = index < activeIndex;
          const isCurrent = index === activeIndex;
          return (
            <li
              key={step}
              className={`flex items-center gap-2.5 text-sm transition-colors ${
                isCurrent
                  ? 'font-medium text-brand-800'
                  : isDone
                  ? 'text-emerald-700'
                  : 'text-ink-muted'
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs ${
                  isDone
                    ? 'bg-emerald-100 text-emerald-700'
                    : isCurrent
                    ? 'bg-brand-200 text-brand-800'
                    : 'bg-slate-200/70 text-slate-400'
                }`}
              >
                {isDone ? <Check className="h-3 w-3" /> : index + 1}
              </span>
              <span>{step}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
