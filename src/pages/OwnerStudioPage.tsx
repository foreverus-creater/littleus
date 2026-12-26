import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Eye, KeyRound, LogOut, Save, ShieldCheck } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { useWorld } from '../context/WorldContext';
import {
  DEFAULT_WORLD_CONTENT,
  FIELD_LIMITS,
  type WorldEditableContent,
} from '../types/world';
import { OWNER_EMAIL } from '../lib/firebase';

type StudioTab = 'letters' | 'headings' | 'secret' | 'guide';

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export const OwnerStudioPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    ownerUser,
    authReady,
    isOwner,
    accessStatus,
    signInOwner,
    signOutOwner,
    loadOwnerFirestoreContent,
    saveWorldContent,
    updateSecretCode,
  } = useWorld();

  const [tab, setTab] = useState<StudioTab>('letters');
  const [draft, setDraft] = useState<WorldEditableContent>(DEFAULT_WORLD_CONTENT);
  const [loadingDoc, setLoadingDoc] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [hasExistingDoc, setHasExistingDoc] = useState(false);

  const [newCode, setNewCode] = useState('');
  const [confirmCode, setConfirmCode] = useState('');
  const [updatingCode, setUpdatingCode] = useState(false);
  const [codeMessage, setCodeMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!authReady || !isOwner) return;
    let cancelled = false;
    setLoadingDoc(true);
    loadOwnerFirestoreContent()
      .then((res) => {
        if (cancelled) return;
        setDraft(res.content);
        setHasExistingDoc(res.exists);
      })
      .catch((err) => {
        if (cancelled) return;
        setStatusMessage({
          type: 'error',
          text: err instanceof Error ? err.message : 'Unable to load saved messages.',
        });
      })
      .finally(() => {
        if (!cancelled) setLoadingDoc(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, isOwner, loadOwnerFirestoreContent]);

  const handleFieldChange = (field: keyof WorldEditableContent, value: string) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    if (statusMessage) setStatusMessage(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);
    const result = await saveWorldContent(draft);
    setSaving(false);
    if (result.ok) {
      setHasExistingDoc(true);
      setStatusMessage({
        type: 'success',
        text: 'Saved to Cloud Firestore and published to your private website.',
      });
    } else {
      setStatusMessage({
        type: 'error',
        text: result.error || 'Could not save changes.',
      });
    }
  };

  const handleUpdateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingCode(true);
    setCodeMessage(null);
    const result = await updateSecretCode(newCode, confirmCode);
    setUpdatingCode(false);
    if (result.ok) {
      setNewCode('');
      setConfirmCode('');
      setCodeMessage({
        type: 'success',
        text: 'Secret access code updated securely on the server.',
      });
    } else {
      setCodeMessage({
        type: 'error',
        text: result.error || 'Could not update secret code.',
      });
    }
  };

  const handleSignIn = async () => {
    setAuthError(null);
    const res = await signInOwner();
    if (!res.ok) {
      setAuthError(res.error || 'Sign-in failed.');
    }
  };

  const inputClass =
    'w-full rounded-xl bg-[#0d0508]/85 border border-[#e6c79c]/24 px-4 py-3 text-sm md:text-[15px] text-[#f8efea] placeholder:text-[#b79a94]/55 focus:outline-none focus:border-[#e6c79c] focus:ring-2 focus:ring-[#e6c79c]/20 transition-all';

  return (
    <PageShell variant="default" backTo="/" backLabel="Secret Entrance" className="px-6 py-10">
      <div className="w-full max-w-4xl mx-auto">
        {!authReady ? (
          <div className="glass-velvet rounded-3xl p-12 text-center text-[#e6c79c]">
            Checking owner access...
          </div>
        ) : !ownerUser ? (
          <div className="max-w-lg mx-auto glass-velvet rounded-3xl p-9 sm:p-12 text-center">
            <div className="mx-auto mb-6 w-14 h-14 rounded-full bg-[#360d1b]/80 border border-[#e6c79c]/25 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-[#e6c79c]" />
            </div>
            <h1 className="font-display text-4xl font-medium text-champagne-gradient mb-3">
              Owner Studio
            </h1>
            <p className="font-prose text-sm sm:text-base text-[#e8d5cf]/80 leading-relaxed mb-8">
              Sign in with your Google account to write, save, and publish your private Best Friend
              and Couple letters directly to Cloud Firestore.
            </p>
            {authError && (
              <p className="text-sm text-[#f7b7c2] mb-5" role="alert">
                {authError}
              </p>
            )}
            <button
              type="button"
              onClick={() => void handleSignIn()}
              className="btn-gold-glow px-9 py-3.5 rounded-full text-sm sm:text-base font-medium cursor-pointer whitespace-nowrap"
            >
              Sign in with Google
            </button>
            <p className="mt-6 text-xs text-[#cbb1aa]/65">
              Restricted to the authorized owner account.
            </p>
          </div>
        ) : !isOwner ? (
          <div className="max-w-lg mx-auto glass-velvet rounded-3xl p-9 sm:p-12 text-center">
            <h1 className="font-display text-3xl text-[#f7b7c2] mb-3">
              Owner Access Required
            </h1>
            <p className="text-sm text-[#e8d5cf]/80 leading-relaxed mb-6">
              You are signed in as <span className="text-[#f8efea]">{ownerUser.email}</span>, which
              is not authorized to edit this private website. Please sign in with the verified owner
              account.
            </p>
            <button
              type="button"
              onClick={() => void signOutOwner()}
              className="btn-champagne-outline px-7 py-3 rounded-full text-sm cursor-pointer whitespace-nowrap"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Header row */}
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <h1 className="font-display text-4xl sm:text-5xl font-medium text-champagne-gradient mb-2">
                  Owner Studio
                </h1>
                <p className="text-sm text-[#e8d5cf]/75">
                  Signed in as {ownerUser.email}
                  <span aria-hidden="true" className="mx-2">
                    ·
                  </span>
                  {hasExistingDoc ? 'Synced with Firestore' : 'Ready for your first save'}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => navigate('/choose')}
                  className="btn-champagne-outline px-4 py-2.5 rounded-full text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Eye className="w-4 h-4 text-[#e6c79c]" />
                  <span>Preview World</span>
                </button>
                <button
                  type="button"
                  onClick={() => void signOutOwner()}
                  className="btn-champagne-outline px-4 py-2.5 rounded-full text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-4 h-4 text-[#e4a9a8]" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>

            {/* Interactive tabs */}
            <div
              role="tablist"
              aria-label="Owner Studio sections"
              className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-2xl bg-[#16080e]/85 border border-[#e6c79c]/18"
            >
              {(
                [
                  { id: 'letters', label: 'Personal Letters' },
                  { id: 'headings', label: 'Headings & Copy' },
                  { id: 'secret', label: 'Secret Code' },
                  { id: 'guide', label: 'Setup & Deploy' },
                ] as { id: StudioTab; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.id}
                  onClick={() => setTab(item.id)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    tab === item.id
                      ? 'bg-[#4f1024] text-[#f8e7d8] border border-[#e6c79c]/35'
                      : 'text-[#e8d5cf]/70 hover:text-[#f8efea]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {loadingDoc ? (
              <div className="glass-velvet rounded-3xl p-12 text-center text-[#e6c79c]/80">
                Loading your letters from Firestore...
              </div>
            ) : tab === 'letters' ? (
              <form onSubmit={handleSave} className="glass-velvet rounded-3xl p-6 sm:p-10 space-y-10">
                {/* Best Friend Letter */}
                <section className="space-y-4">
                  <div className="flex items-baseline justify-between gap-4 border-b border-[#e6c79c]/14 pb-3">
                    <div>
                      <h2 className="font-display text-2xl sm:text-3xl text-[#e6c79c]">
                        Best Friend Letter
                      </h2>
                      <p className="text-xs text-[#e8d5cf]/65 mt-1">
                        Leave a blank line between paragraphs. Your exact wording is never altered.
                      </p>
                    </div>
                    <span className="text-xs text-[#e8d5cf]/60 tabular-nums whitespace-nowrap">
                      {countWords(draft.bestFriendLetter)} words
                    </span>
                  </div>

                  <div>
                    <label
                      htmlFor="best-friend-letter"
                      className="sr-only"
                    >
                      Best Friend letter content
                    </label>
                    <textarea
                      id="best-friend-letter"
                      rows={10}
                      maxLength={FIELD_LIMITS.bestFriendLetter}
                      value={draft.bestFriendLetter}
                      onChange={(e) => handleFieldChange('bestFriendLetter', e.target.value)}
                      className={`${inputClass} leading-relaxed resize-y`}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label htmlFor="bf-closing-head" className="block text-xs text-[#e6c79c]/85 mb-1.5">
                        Best Friend Closing Heading
                      </label>
                      <input
                        id="bf-closing-head"
                        type="text"
                        maxLength={FIELD_LIMITS.bestFriendClosingHeading}
                        value={draft.bestFriendClosingHeading}
                        onChange={(e) => handleFieldChange('bestFriendClosingHeading', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="signature-line" className="block text-xs text-[#e6c79c]/85 mb-1.5">
                        Signature Line
                      </label>
                      <input
                        id="signature-line"
                        type="text"
                        maxLength={FIELD_LIMITS.signatureLine}
                        value={draft.signatureLine}
                        onChange={(e) => handleFieldChange('signatureLine', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="bf-closing-msg" className="block text-xs text-[#e6c79c]/85 mb-1.5">
                      Best Friend Closing Message
                    </label>
                    <textarea
                      id="bf-closing-msg"
                      rows={4}
                      maxLength={FIELD_LIMITS.bestFriendClosingMessage}
                      value={draft.bestFriendClosingMessage}
                      onChange={(e) => handleFieldChange('bestFriendClosingMessage', e.target.value)}
                      className={`${inputClass} leading-relaxed resize-y`}
                    />
                  </div>
                </section>

                {/* Couple Letter */}
                <section className="space-y-4 pt-4 border-t border-[#e6c79c]/14">
                  <div className="flex items-baseline justify-between gap-4 border-b border-[#e4a9a8]/14 pb-3">
                    <div>
                      <h2 className="font-display text-2xl sm:text-3xl text-[#f4cad0]">
                        Couple Love Letter
                      </h2>
                      <p className="text-xs text-[#e8d5cf]/65 mt-1">
                        Revealed when he breaks the burgundy wax seal on the Couple page.
                      </p>
                    </div>
                    <span className="text-xs text-[#e8d5cf]/60 tabular-nums whitespace-nowrap">
                      {countWords(draft.coupleLetter)} words
                    </span>
                  </div>

                  <div>
                    <label htmlFor="couple-letter" className="sr-only">
                      Couple love letter content
                    </label>
                    <textarea
                      id="couple-letter"
                      rows={11}
                      maxLength={FIELD_LIMITS.coupleLetter}
                      value={draft.coupleLetter}
                      onChange={(e) => handleFieldChange('coupleLetter', e.target.value)}
                      className={`${inputClass} leading-relaxed resize-y`}
                    />
                  </div>

                  <div>
                    <label htmlFor="couple-closing-head" className="block text-xs text-[#f4cad0]/90 mb-1.5">
                      Couple Surprise Heading
                    </label>
                    <input
                      id="couple-closing-head"
                      type="text"
                      maxLength={FIELD_LIMITS.coupleClosingHeading}
                      value={draft.coupleClosingHeading}
                      onChange={(e) => handleFieldChange('coupleClosingHeading', e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="couple-closing-msg" className="block text-xs text-[#f4cad0]/90 mb-1.5">
                      Couple Surprise Message
                    </label>
                    <textarea
                      id="couple-closing-msg"
                      rows={4}
                      maxLength={FIELD_LIMITS.coupleClosingMessage}
                      value={draft.coupleClosingMessage}
                      onChange={(e) => handleFieldChange('coupleClosingMessage', e.target.value)}
                      className={`${inputClass} leading-relaxed resize-y`}
                    />
                  </div>
                </section>

                <div className="pt-4 border-t border-[#e6c79c]/14 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="text-sm">
                    {statusMessage && (
                      <p
                        role="status"
                        className={
                          statusMessage.type === 'success'
                            ? 'text-[#e6c79c] inline-flex items-center gap-2'
                            : 'text-[#f7b7c2]'
                        }
                      >
                        {statusMessage.type === 'success' && <Check className="w-4 h-4" />}
                        <span>{statusMessage.text}</span>
                      </p>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-gold-glow px-8 py-3.5 rounded-full text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Saving...' : 'Save & Publish Letters'}</span>
                  </button>
                </div>
              </form>
            ) : tab === 'headings' ? (
              <form onSubmit={handleSave} className="glass-velvet rounded-3xl p-6 sm:p-10 space-y-6">
                <h2 className="font-display text-2xl sm:text-3xl text-[#e6c79c]">
                  Page Headings & Subtitles
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {(
                    [
                      ['siteTitle', 'Secret Entrance Title'],
                      ['loginSubtitle', 'Secret Entrance Subtitle'],
                      ['loveCheckHeading', 'Love Check Lead'],
                      ['loveCheckQuestion', 'Love Check Question'],
                      ['noPageTitle', 'Playful No Heading'],
                      ['noPageMessage', 'Playful No Message'],
                      ['chooseHeading', 'Selection Heading'],
                      ['chooseSubtitle', 'Selection Subtitle'],
                      ['bestFriendHeading', 'Best Friend Heading'],
                      ['bestFriendSubtitle', 'Best Friend Subtitle'],
                      ['coupleHeading', 'Couple Heading'],
                      ['coupleSubtitle', 'Couple Subtitle'],
                    ] as [keyof WorldEditableContent, string][]
                  ).map(([field, label]) => (
                    <div key={field}>
                      <label htmlFor={field} className="block text-xs text-[#e6c79c]/85 mb-1.5">
                        {label}
                      </label>
                      <input
                        id={field}
                        type="text"
                        maxLength={FIELD_LIMITS[field]}
                        value={draft[field]}
                        onChange={(e) => handleFieldChange(field, e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-[#e6c79c]/14 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="text-sm">
                    {statusMessage && (
                      <p
                        role="status"
                        className={
                          statusMessage.type === 'success'
                            ? 'text-[#e6c79c] inline-flex items-center gap-2'
                            : 'text-[#f7b7c2]'
                        }
                      >
                        {statusMessage.type === 'success' && <Check className="w-4 h-4" />}
                        <span>{statusMessage.text}</span>
                      </p>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-gold-glow px-8 py-3.5 rounded-full text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Saving...' : 'Save Headings'}</span>
                  </button>
                </div>
              </form>
            ) : tab === 'secret' ? (
              <div className="glass-velvet rounded-3xl p-6 sm:p-10 space-y-6">
                <div className="flex items-start gap-3">
                  <KeyRound className="w-5 h-5 text-[#e6c79c] mt-1 shrink-0" />
                  <div>
                    <h2 className="font-display text-2xl sm:text-3xl text-[#e6c79c] mb-1">
                      Secret Entrance Code
                    </h2>
                    <p className="text-sm text-[#e8d5cf]/78 leading-relaxed">
                      The entrance code is verified strictly on the server using a salted cryptographic
                      hash and is never written into frontend React code.
                    </p>
                  </div>
                </div>

                {accessStatus.source === 'env' ? (
                  <p className="text-sm text-[#e6c79c] bg-[#2a0c16]/70 border border-[#e6c79c]/25 rounded-2xl p-5 leading-relaxed">
                    Your secret code is currently configured via the server environment secret{' '}
                    <code className="font-mono text-xs text-[#f8efea]">LOVE_WORLD_ACCESS_CODE</code>.
                    To change it, update that secret in Settings → Secrets and restart the server.
                  </p>
                ) : (
                  <form onSubmit={handleUpdateCode} className="space-y-4 max-w-md">
                    <div>
                      <label htmlFor="owner-new-code" className="block text-xs text-[#e6c79c]/85 mb-1.5">
                        New Secret Code (4–32 characters)
                      </label>
                      <input
                        id="owner-new-code"
                        type="password"
                        value={newCode}
                        onChange={(e) => setNewCode(e.target.value)}
                        placeholder="Enter new code"
                        autoComplete="new-password"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="owner-confirm-code" className="block text-xs text-[#e6c79c]/85 mb-1.5">
                        Confirm New Secret Code
                      </label>
                      <input
                        id="owner-confirm-code"
                        type="password"
                        value={confirmCode}
                        onChange={(e) => setConfirmCode(e.target.value)}
                        placeholder="Re-enter new code"
                        autoComplete="new-password"
                        className={inputClass}
                      />
                    </div>
                    {codeMessage && (
                      <p
                        role="status"
                        className={
                          codeMessage.type === 'success' ? 'text-sm text-[#e6c79c]' : 'text-sm text-[#f7b7c2]'
                        }
                      >
                        {codeMessage.text}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={updatingCode}
                      className="btn-gold-glow px-7 py-3 rounded-full text-sm font-medium cursor-pointer whitespace-nowrap disabled:opacity-60"
                    >
                      {updatingCode ? 'Updating...' : 'Update Secret Code'}
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <div className="glass-velvet rounded-3xl p-6 sm:p-10 space-y-6 text-sm text-[#e8d5cf]/85 leading-relaxed">
                <h2 className="font-display text-2xl sm:text-3xl text-[#e6c79c]">
                  Firebase Setup & Sharing Guide
                </h2>
                <ol className="list-decimal list-inside space-y-3">
                  <li>
                    Set the server environment secret{' '}
                    <code className="font-mono text-xs text-[#f8efea]">LOVE_WORLD_ACCESS_CODE</code>{' '}
                    in Settings → Secrets (for example, your chosen 4-digit code) so it persists
                    permanently across server restarts.
                  </li>
                  <li>
                    Open the <strong>Personal Letters</strong> tab here, replace both placeholder
                    letters with your own heartfelt words, and click <strong>Save &amp; Publish Letters</strong>.
                    Your text is stored securely in Cloud Firestore under{' '}
                    <code className="font-mono text-xs text-[#f8efea]">worlds/our-world</code> and
                    served only to visitors who unlock the entrance.
                  </li>
                  <li>
                    Firestore security rules restrict editing and direct database access strictly to{' '}
                    <code className="font-mono text-xs text-[#f8efea]">{OWNER_EMAIL}</code> with a
                    verified Google email.
                  </li>
                  <li>
                    When sharing the app, test the entrance once yourself, confirm the music button
                    plays only when clicked, and send him your secret link.
                  </li>
                </ol>
                <div className="pt-2">
                  <Link
                    to="/best-friend"
                    className="text-[#e6c79c] hover:underline underline-offset-4 mr-6"
                  >
                    Preview Best Friend Letter
                  </Link>
                  <Link
                    to="/couple"
                    className="text-[#f4cad0] hover:underline underline-offset-4"
                  >
                    Preview Couple Letter
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </PageShell>
  );
};
