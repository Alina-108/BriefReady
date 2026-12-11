import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Menu, X, FileCheck2 } from 'lucide-react';
import { useBrief } from '../context/BriefContext.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/analyse', label: 'Analyse a Project' },
  { to: '/discover', label: 'Discover My Idea' },
  { to: '/studio', label: 'My Brief' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { brief } = useBrief();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-ink transition-opacity hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <FileCheck2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <span className="block font-heading text-base font-bold text-ink">
              BriefReady
            </span>
            <span className="hidden text-[11px] font-medium text-ink-muted sm:block">
              Clear project briefs
            </span>
          </div>
        </Link>

        {/* Desktop navigation — strictly 4 focused links */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-ink-secondary hover:bg-slate-100/70 hover:text-ink'
                }`
              }
            >
              <span className="flex items-center gap-1.5">
                {item.label}
                {item.to === '/studio' && brief && (
                  <span
                    className="h-2 w-2 rounded-full bg-emerald-500"
                    title="Your project brief is ready"
                  />
                )}
              </span>
            </NavLink>
          ))}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="inline-flex items-center justify-center rounded-xl p-2 text-ink-secondary hover:bg-slate-100 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-slate-100 bg-white px-4 pb-4 pt-2 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-ink-secondary hover:bg-slate-50 hover:text-ink'
                  }`
                }
              >
                <span>{item.label}</span>
                {item.to === '/studio' && brief && (
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                    Ready
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
