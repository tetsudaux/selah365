import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Cloud,
  CloudOff,
  Copy,
  Loader2,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/useApp';

const FIRESTORE_RULES_SNIPPET = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/selah365/{documentId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}`;

function GoogleEmblem() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3.02h3.88c2.27-2.09 3.54-5.17 3.54-8.89Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3.02c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.11A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.27A7.22 7.22 0 0 1 4.91 12c0-.79.14-1.56.38-2.27V6.62H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l4-3.11Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.59 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l4 3.11c.94-2.84 3.59-4.96 6.71-4.96Z"
      />
    </svg>
  );
}

export function CloudSyncCard() {
  const {
    cloudUser,
    cloudStatus,
    cloudError,
    lastCloudSyncAt,
    firebaseConfigSource,
    firebaseProjectId,
    signInWithGoogle,
    signOutGoogle,
    syncCloudNow,
    configureFirebaseRuntime,
    clearFirebaseRuntime,
  } = useApp();

  const [configDraft, setConfigDraft] = useState('');
  const [configFeedback, setConfigFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [showSetupGuide, setShowSetupGuide] = useState(firebaseConfigSource === 'none');
  const [copiedRules, setCopiedRules] = useState(false);

  const isConfigured = firebaseConfigSource !== 'none';
  const currentHost =
    typeof window !== 'undefined' ? window.location.hostname : 'tetsudaux.github.io';

  const handleSaveConfig = async () => {
    const res = await configureFirebaseRuntime(configDraft);
    if (res.ok) {
      setConfigDraft('');
      setConfigFeedback({
        type: 'success',
        text: 'Firebase connected! Tap "Continue with Google" below to sync your account.',
      });
      setShowSetupGuide(false);
    } else {
      setConfigFeedback({ type: 'error', text: res.error });
    }
  };

  const handleCopyRules = async () => {
    try {
      await navigator.clipboard.writeText(FIRESTORE_RULES_SNIPPET);
      setCopiedRules(true);
      window.setTimeout(() => setCopiedRules(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const initials =
    cloudUser?.displayName
      ?.split(' ')
      .map((s) => s[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() ??
    cloudUser?.email?.[0]?.toUpperCase() ??
    'G';

  return (
    <section
      id="cloud-sync-card"
      className="editorial-card p-6 space-y-5"
      style={{
        borderColor: cloudUser ? 'var(--sage-border)' : undefined,
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: cloudUser ? 'var(--sage-soft)' : 'var(--accent-soft)',
              color: cloudUser ? 'var(--sage-strong)' : 'var(--accent-strong)',
            }}
          >
            {isConfigured ? <Cloud className="h-5 w-5" /> : <CloudOff className="h-5 w-5" />}
          </div>
          <div>
            <h2 className="font-serif-editorial text-xl font-medium text-[var(--ink)]">
              Google Account &amp; Firebase Cloud Sync
            </h2>
            <p className="text-xs text-[var(--ink-secondary)]">
              Save sessions, flashcards, prayers, and reflections automatically to your Google account across phone and desktop.
            </p>
          </div>
        </div>

        {/* Status Pill */}
        <span
          id="cloud-sync-status-pill"
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono-meta text-[11px] font-medium border"
          style={{
            backgroundColor:
              cloudStatus === 'synced'
                ? 'var(--sage-soft)'
                : cloudStatus === 'error'
                ? 'var(--accent-soft)'
                : 'var(--bg-subtle)',
            color:
              cloudStatus === 'synced'
                ? 'var(--sage-strong)'
                : cloudStatus === 'error'
                ? 'var(--accent-strong)'
                : 'var(--ink-secondary)',
            borderColor:
              cloudStatus === 'synced'
                ? 'var(--sage-border)'
                : cloudStatus === 'error'
                ? 'var(--accent-border)'
                : 'var(--border)',
          }}
        >
          {(cloudStatus === 'syncing' || cloudStatus === 'connecting') && (
            <Loader2 className="h-3 w-3 animate-spin" />
          )}
          {cloudStatus === 'synced' && <Check className="h-3 w-3" />}
          {cloudStatus === 'unconfigured' && 'Local Only (Setup Firebase)'}
          {cloudStatus === 'signed_out' && 'Ready · Sign In'}
          {cloudStatus === 'connecting' && 'Connecting...'}
          {cloudStatus === 'syncing' && 'Syncing...'}
          {cloudStatus === 'synced' && 'Synced to Google'}
          {cloudStatus === 'error' && 'Sync Attention Needed'}
        </span>
      </div>

      {/* Signed-In User Profile Panel */}
      {cloudUser ? (
        <div className="rounded-2xl border border-[var(--sage-border)] bg-[var(--sage-soft)]/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            {cloudUser.photoURL ? (
              <img
                src={cloudUser.photoURL}
                alt=""
                referrerPolicy="no-referrer"
                className="h-11 w-11 rounded-full border border-[var(--sage-border)] shrink-0"
              />
            ) : (
              <div
                className="h-11 w-11 rounded-full flex items-center justify-center font-mono-meta text-sm font-semibold text-white shrink-0"
                style={{ backgroundColor: 'var(--sage)' }}
              >
                {initials}
              </div>
            )}
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[var(--ink)] truncate">
                {cloudUser.displayName ?? 'Google Account'}
              </div>
              <div className="font-mono-meta text-xs text-[var(--ink-secondary)] truncate">
                {cloudUser.email}
              </div>
              <div className="font-mono-meta text-[10px] text-[var(--sage-strong)] mt-0.5">
                Project: {firebaseProjectId}
                {lastCloudSyncAt
                  ? ` · Last synced ${new Date(lastCloudSyncAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}`
                  : ''}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              id="cloud-sync-now-btn"
              type="button"
              disabled={cloudStatus === 'syncing'}
              onClick={() => void syncCloudNow()}
              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
              style={{ backgroundColor: 'var(--sage)' }}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${cloudStatus === 'syncing' ? 'animate-spin' : ''}`}
              />
              Sync Now
            </button>
            <button
              id="google-signout-btn"
              type="button"
              onClick={() => void signOutGoogle()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      ) : isConfigured ? (
        /* Firebase Configured, Ready for Google Sign-In */
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-semibold text-[var(--ink)]">
              Firebase connected ({firebaseProjectId})
            </div>
            <p className="text-xs text-[var(--ink-secondary)] prose-editorial">
              Sign in with Google to back up and sync all your progress in real time. Any local
              sessions or prayers on this device will merge safely—never overwritten.
            </p>
          </div>
          <button
            id="google-signin-btn"
            type="button"
            disabled={cloudStatus === 'connecting'}
            onClick={() => void signInWithGoogle()}
            className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] hover:bg-[var(--bg-subtle)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] shrink-0 shadow-xs cursor-pointer disabled:opacity-60"
          >
            {cloudStatus === 'connecting' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <GoogleEmblem />
            )}
            Continue with Google
          </button>
        </div>
      ) : null}

      {cloudError && (
        <div
          id="cloud-sync-error"
          className="rounded-xl border px-3.5 py-2.5 text-xs"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--accent-border)',
            color: 'var(--accent-strong)',
          }}
        >
          {cloudError}
        </div>
      )}

      {configFeedback && (
        <div
          id="firebase-config-feedback"
          className="rounded-xl border px-3.5 py-2.5 text-xs animate-fade-in"
          style={{
            backgroundColor:
              configFeedback.type === 'success' ? 'var(--sage-soft)' : 'var(--accent-soft)',
            borderColor:
              configFeedback.type === 'success' ? 'var(--sage-border)' : 'var(--accent-border)',
            color:
              configFeedback.type === 'success' ? 'var(--sage-strong)' : 'var(--accent-strong)',
          }}
        >
          {configFeedback.text}
        </div>
      )}

      {/* Privacy Guarantee Note */}
      <div className="flex items-start gap-2 text-xs text-[var(--ink-muted)]">
        <ShieldCheck className="h-4 w-4 text-[var(--sage)] shrink-0 mt-0.5" />
        <span>
          Stored privately at <code className="font-mono-meta">users/{'{uid}'}/selah365/state</code>.
          Personal API.Bible &amp; Gemini keys stay strictly local on each device.
        </span>
      </div>

      {/* Collapsible Firebase Setup & Paste Config Panel */}
      <div className="pt-3 border-t border-[var(--border)] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <button
            id="toggle-firebase-setup-btn"
            type="button"
            onClick={() => setShowSetupGuide((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-strong)] hover:underline underline-offset-4 cursor-pointer"
          >
            {showSetupGuide ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
            {isConfigured
              ? `Firebase Project Settings (${firebaseConfigSource === 'env' ? 'Built-in Env' : 'Saved on Device'})`
              : 'Connect Your Firebase Project (3-Minute Free Setup)'}
          </button>

          {firebaseConfigSource === 'runtime' && (
            <button
              id="clear-firebase-config-btn"
              type="button"
              onClick={() => {
                setConfigFeedback(null);
                setShowSetupGuide(true);
                void clearFirebaseRuntime();
              }}
              className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Disconnect Project
            </button>
          )}
        </div>

        {showSetupGuide && (
          <div className="space-y-4 pt-1 animate-fade-in">
            <ol className="space-y-2 text-xs text-[var(--ink-secondary)] list-decimal list-inside prose-editorial">
              <li>
                Create a free project at{' '}
                <a
                  href="https://console.firebase.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--accent-strong)] underline underline-offset-2"
                >
                  console.firebase.google.com
                </a>{' '}
                and register a <strong>Web App (&lt;/&gt;)</strong>.
              </li>
              <li>
                Enable <strong>Authentication → Sign-in method → Google</strong>, and add{' '}
                <code className="font-mono-meta text-[var(--ink)]">{currentHost}</code> (and{' '}
                <code className="font-mono-meta text-[var(--ink)]">tetsudaux.github.io</code>) under{' '}
                <strong>Authentication → Settings → Authorized domains</strong>.
              </li>
              <li>
                Create a <strong>Cloud Firestore</strong> database and paste these per-user security
                rules (also saved in <code className="font-mono-meta">firestore.rules</code>):
              </li>
            </ol>

            <div className="relative">
              <pre className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-[11px] font-mono-meta text-[var(--ink-secondary)] overflow-x-auto">
                {FIRESTORE_RULES_SNIPPET}
              </pre>
              <button
                type="button"
                onClick={handleCopyRules}
                className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[10px] font-medium text-[var(--ink)] cursor-pointer"
              >
                {copiedRules ? (
                  <>
                    <Check className="h-3 w-3 text-[var(--sage)]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy Rules
                  </>
                )}
              </button>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="firebase-config-paste-input"
                className="block text-xs font-semibold text-[var(--ink)]"
              >
                Paste your <code className="font-mono-meta">firebaseConfig</code> block from Firebase
                Console (works right now without rebuilding):
              </label>
              <textarea
                id="firebase-config-paste-input"
                rows={4}
                value={configDraft}
                onChange={(e) => {
                  setConfigDraft(e.target.value);
                  setConfigFeedback(null);
                }}
                placeholder={`const firebaseConfig = {\n  apiKey: "AIza...",\n  authDomain: "your-app.firebaseapp.com",\n  projectId: "your-app",\n  appId: "1:123456:web:abcdef"\n};`}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs font-mono-meta text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-[var(--ink-muted)]">
                  Tip: Add <code className="font-mono-meta">VITE_FIREBASE_*</code> to GitHub Repo
                  Variables to pre-configure all devices automatically.
                </span>
                <button
                  id="save-firebase-config-btn"
                  type="button"
                  disabled={!configDraft.trim()}
                  onClick={() => void handleSaveConfig()}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-45"
                  style={{ backgroundColor: 'var(--accent-strong)' }}
                >
                  Save &amp; Enable Google Sign-In
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
