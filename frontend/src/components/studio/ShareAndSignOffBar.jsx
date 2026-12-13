import { useState } from 'react';
import {
  Share2,
  Link2,
  Copy,
  Save,
  Trash2,
  CheckCircle2,
  Clock,
  ShieldCheck,
  UserCheck,
  Code2,
  Loader2,
  AlertCircle,
} from 'lucide-react';

const ALIGNMENT_META = {
  mutually_approved: {
    label: 'Mutually Approved',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    desc: 'Both client and developer have signed off on this brief.',
  },
  waiting_client: {
    label: 'Waiting on Client Sign-Off',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    desc: 'Developer signed off. Share the client link to confirm.',
  },
  waiting_developer: {
    label: 'Waiting on Developer Sign-Off',
    badge: 'bg-brand-50 text-brand-700 border-brand-200',
    desc: 'Client signed off. Developer can now review and confirm.',
  },
  in_review: {
    label: 'In Review',
    badge: 'bg-slate-100 text-ink-secondary border-slate-200',
    desc: 'Share this link so both sides can review, answer, and sign off.',
  },
};

export default function ShareAndSignOffBar({
  shareMeta,
  signOff,
  onCreateShare,
  onSaveShare,
  onRevokeShare,
  onSignOff,
  onCopy,
  busyAction = '',
  error = '',
}) {
  const [expiresInDays, setExpiresInDays] = useState(14);
  const [clientName, setClientName] = useState(signOff?.client?.name || '');
  const [clientNote, setClientNote] = useState(signOff?.client?.note || '');
  const [devName, setDevName] = useState(signOff?.developer?.name || '');
  const [devNote, setDevNote] = useState(signOff?.developer?.note || '');
  const [showSignOff, setShowSignOff] = useState(
    Boolean(shareMeta?.token || signOff?.client?.signed || signOff?.developer?.signed)
  );

  const clientSigned = Boolean(signOff?.client?.signed);
  const devSigned = Boolean(signOff?.developer?.signed);
  const alignmentKey =
    clientSigned && devSigned
      ? 'mutually_approved'
      : clientSigned
      ? 'waiting_developer'
      : devSigned
      ? 'waiting_client'
      : 'in_review';
  const alignment = ALIGNMENT_META[alignmentKey];

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const clientReviewUrl = shareMeta?.token
    ? `${origin}/review/${shareMeta.token}?view=client`
    : '';
  const devReviewUrl = shareMeta?.token
    ? `${origin}/review/${shareMeta.token}?view=developer`
    : '';

  const handleRoleSignOff = (role, signed) => {
    const name = role === 'client' ? clientName.trim() : devName.trim();
    const note = role === 'client' ? clientNote.trim() : devNote.trim();
    if (signed && !name) return;
    onSignOff({ role, signed, name: name || (role === 'client' ? 'Client' : 'Developer'), note });
  };

  return (
    <section
      aria-labelledby="share-signoff-heading"
      className="card border-brand-200/70 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
              <Share2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 id="share-signoff-heading" className="font-heading text-base font-bold text-ink">
              Shareable Review Link &amp; Mutual Sign-Off
            </h2>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${alignment.badge}`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {alignment.label}
            </span>
          </div>
          <p className="mt-1 text-xs text-ink-secondary">
            {shareMeta?.token
              ? `Saved with an expiring review link (${shareMeta.storageMode === 'supabase-postgresql' ? 'Supabase PostgreSQL' : 'Persistent Store'}). Anyone with the link can review, save edits, and sign off until ${new Date(shareMeta.expiresAt).toLocaleDateString()}.`
              : 'Your brief stays private in this browser by default. Create a temporary link to share it with your client or developer so both sides can review, answer questions, and sign off.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowSignOff((v) => !v)}
          className="btn-secondary shrink-0 px-3 py-1.5 text-xs"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-brand-600" />
          {showSignOff ? 'Hide Sign-Off' : 'Mutual Sign-Off'}
        </button>
      </div>

      {/* Share Link Controls */}
      <div className="mt-4 rounded-xl border border-slate-200/80 bg-surface/60 p-3.5">
        {!shareMeta?.token ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
              <Clock className="h-4 w-4 text-brand-600" aria-hidden="true" />
              <label htmlFor="share-expiry" className="font-medium text-ink">
                Link expires in:
              </label>
              <select
                id="share-expiry"
                value={expiresInDays}
                onChange={(e) => setExpiresInDays(Number(e.target.value))}
                className="input-base w-auto py-1 text-xs"
              >
                <option value={7}>7 days</option>
                <option value={14}>14 days</option>
                <option value={30}>30 days</option>
              </select>
            </div>

            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() => {
                setShowSignOff(true);
                onCreateShare(expiresInDays);
              }}
              className="btn-primary px-4 py-2 text-xs"
            >
              {busyAction === 'create' ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Creating link...
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5" />
                  Create Shareable Review Link
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-brand-700">Client Review Link</p>
                  <p className="truncate text-xs text-ink-muted">{clientReviewUrl}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onCopy(clientReviewUrl, 'Client review link copied! Send it to your client.')
                  }
                  className="btn-secondary shrink-0 px-2.5 py-1.5 text-xs"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-ink">Developer Review Link</p>
                  <p className="truncate text-xs text-ink-muted">{devReviewUrl}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onCopy(devReviewUrl, 'Developer review link copied!')}
                  className="btn-secondary shrink-0 px-2.5 py-1.5 text-xs"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-ink-muted">
                {shareMeta.updatedAt
                  ? `Last saved: ${new Date(shareMeta.updatedAt).toLocaleTimeString()}`
                  : 'Link active'}
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  onClick={onSaveShare}
                  className="btn-primary px-3.5 py-1.5 text-xs"
                >
                  {busyAction === 'save' ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-3.5 w-3.5" />
                      Save latest edits to link
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  onClick={onRevokeShare}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Revoke link
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mutual Sign-Off Panel */}
      {showSignOff && (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {/* Client Sign-Off Card */}
          <div
            className={`rounded-xl border p-4 ${
              clientSigned
                ? 'border-emerald-200 bg-emerald-50/30'
                : 'border-slate-200/80 bg-surface/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
                <UserCheck className="h-4 w-4 text-brand-600" />
                Client Sign-Off
              </div>
              {clientSigned && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                  <CheckCircle2 className="h-3 w-3" />
                  Approved
                </span>
              )}
            </div>

            {clientSigned ? (
              <div className="mt-2.5 text-xs text-ink-secondary">
                <p>
                  Signed by <strong className="text-ink">{signOff.client.name}</strong>
                  {signOff.client.signedAt
                    ? ` on ${new Date(signOff.client.signedAt).toLocaleString()}`
                    : ''}
                </p>
                {signOff.client.note && (
                  <p className="mt-1 italic text-ink-muted">&ldquo;{signOff.client.note}&rdquo;</p>
                )}
                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  onClick={() => handleRoleSignOff('client', false)}
                  className="mt-2.5 text-xs font-medium text-rose-700 hover:underline"
                >
                  Withdraw client sign-off
                </button>
              </div>
            ) : (
              <div className="mt-2.5 space-y-2">
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Client name (e.g., Priya Sharma)"
                  className="input-base bg-white py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={clientNote}
                  onChange={(e) => setClientNote(e.target.value)}
                  placeholder="Optional approval note (e.g., Scope & deliverables look right)"
                  className="input-base bg-white py-1.5 text-xs"
                />
                <button
                  type="button"
                  disabled={!clientName.trim() || Boolean(busyAction)}
                  onClick={() => handleRoleSignOff('client', true)}
                  className="btn-primary w-full py-1.5 text-xs"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Approve as Client
                </button>
              </div>
            )}
          </div>

          {/* Developer Sign-Off Card */}
          <div
            className={`rounded-xl border p-4 ${
              devSigned
                ? 'border-emerald-200 bg-emerald-50/30'
                : 'border-slate-200/80 bg-surface/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
                <Code2 className="h-4 w-4 text-slate-700" />
                Developer Sign-Off
              </div>
              {devSigned && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                  <CheckCircle2 className="h-3 w-3" />
                  Approved
                </span>
              )}
            </div>

            {devSigned ? (
              <div className="mt-2.5 text-xs text-ink-secondary">
                <p>
                  Signed by <strong className="text-ink">{signOff.developer.name}</strong>
                  {signOff.developer.signedAt
                    ? ` on ${new Date(signOff.developer.signedAt).toLocaleString()}`
                    : ''}
                </p>
                {signOff.developer.note && (
                  <p className="mt-1 italic text-ink-muted">
                    &ldquo;{signOff.developer.note}&rdquo;
                  </p>
                )}
                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  onClick={() => handleRoleSignOff('developer', false)}
                  className="mt-2.5 text-xs font-medium text-rose-700 hover:underline"
                >
                  Withdraw developer sign-off
                </button>
              </div>
            ) : (
              <div className="mt-2.5 space-y-2">
                <input
                  type="text"
                  value={devName}
                  onChange={(e) => setDevName(e.target.value)}
                  placeholder="Developer name (e.g., Alex Chen)"
                  className="input-base bg-white py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={devNote}
                  onChange={(e) => setDevNote(e.target.value)}
                  placeholder="Optional technical note (e.g., Ready for Phase 1 estimate)"
                  className="input-base bg-white py-1.5 text-xs"
                />
                <button
                  type="button"
                  disabled={!devName.trim() || Boolean(busyAction)}
                  onClick={() => handleRoleSignOff('developer', true)}
                  className="btn-secondary w-full border-slate-800 bg-slate-900 py-1.5 text-xs text-white hover:bg-slate-800"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Approve as Developer
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}
    </section>
  );
}
