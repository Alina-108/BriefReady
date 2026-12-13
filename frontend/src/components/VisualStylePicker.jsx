import { Check, Palette } from 'lucide-react';
import { VISUAL_STYLES } from '../data/visualStyles.js';

/**
 * Interactive Live Style Picker showing concrete mini-UI layout & palette previews
 * so non-technical clients can visually choose what vague words like "Modern" mean.
 */
export default function VisualStylePicker({
  selectedValue = '',
  onSelect,
  disabled = false,
  compact = false,
  heading = 'Pick a visual direction (click a live preview)',
}) {
  return (
    <div className="rounded-xl border border-brand-200/80 bg-white p-3.5">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
        <Palette className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
        <span>{heading}</span>
      </div>
      <p className="mt-0.5 text-[11px] text-ink-muted">
        Click any preview card to fill in a clear, concrete visual direction automatically.
      </p>

      <div
        className={`mt-3 grid gap-2.5 ${
          compact ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
        }`}
      >
        {VISUAL_STYLES.map((style) => {
          const isSelected =
            selectedValue.trim().toLowerCase() === style.developerSummary.trim().toLowerCase() ||
            selectedValue.toLowerCase().includes(style.name.toLowerCase());
          const p = style.preview;

          return (
            <button
              key={style.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(style.developerSummary, style)}
              className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-all ${
                isSelected
                  ? 'border-brand-500 ring-2 ring-brand-200'
                  : 'border-slate-200 hover:border-brand-300 hover:shadow-sm'
              }`}
            >
              {/* Mini live browser mockup */}
              <div
                className="w-full p-2.5"
                style={{ backgroundColor: p.bg }}
                aria-hidden="true"
              >
                {/* Mini top nav bar */}
                <div
                  className="flex items-center justify-between rounded px-2 py-1"
                  style={{ backgroundColor: p.nav }}
                >
                  <div className="flex items-center gap-1">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: p.accent }}
                    />
                    <span
                      className="h-1.5 w-8 rounded-full opacity-70"
                      style={{
                        backgroundColor:
                          p.nav === '#18181B' || p.nav === '#1E3A8A' ? '#FFFFFF' : p.text,
                      }}
                    />
                  </div>
                  <div className="flex gap-1">
                    <span className="h-1.5 w-3 rounded-full bg-slate-400/50" />
                    <span className="h-1.5 w-3 rounded-full bg-slate-400/50" />
                  </div>
                </div>

                {/* Mini hero section */}
                <div
                  className={`mt-2 p-2 ${p.radius}`}
                  style={{ backgroundColor: p.heroBg }}
                >
                  <div
                    className="h-2 w-3/4 rounded-full opacity-90"
                    style={{ backgroundColor: p.text }}
                  />
                  <div
                    className="mt-1.5 h-1.5 w-1/2 rounded-full opacity-45"
                    style={{ backgroundColor: p.text }}
                  />
                  <div
                    className={`mt-2 h-3 w-12 ${p.radius}`}
                    style={{ backgroundColor: p.accent }}
                  />
                </div>

                {/* Mini 2-card grid */}
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  {[0, 1].map((idx) => (
                    <div
                      key={idx}
                      className={`border p-1.5 ${p.radius}`}
                      style={{
                        backgroundColor: p.cardBg,
                        borderColor: p.cardBorder,
                      }}
                    >
                      <div
                        className="h-1.5 w-2/3 rounded-full opacity-60"
                        style={{ backgroundColor: p.accent }}
                      />
                      <div className="mt-1 h-1 w-full rounded-full bg-slate-300/60" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Label + colour palette swatches */}
              <div className="flex flex-1 flex-col justify-between border-t border-slate-100 bg-white p-2.5">
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-ink">{style.name}</span>
                    {isSelected && (
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-brand-600 text-white">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-ink-muted">{style.vibe}</p>
                </div>

                <div className="mt-2 flex items-center gap-1">
                  {style.palette.map((hex) => (
                    <span
                      key={hex}
                      title={hex}
                      className="h-3 w-3 rounded-full border border-slate-200"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
