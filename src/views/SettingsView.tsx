import React, { useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Download,
  HeartHandshake,
  KeyRound,
  Moon,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sun,
  Upload,
} from 'lucide-react';
import type { ReaderMode } from '../types';
import { SCHEDULE_INTEGRITY } from '../data/scheduleEngine';
import { formatLongDate, getProjectedDateForSession } from '../lib/dateUtils';
import { DEFAULT_API_BIBLE_SPANISH_ID } from '../lib/rvr60Links';
import { useApp } from '../context/useApp';
import { CloudSyncCard } from '../components/CloudSyncCard';

export function SettingsView() {
  const {
    state,
    updateSettings,
    nextUncompletedSessionNumber,
    recalibrateScheduleToToday,
    shiftScheduleByDays,
    exportBackupJson,
    importBackupJson,
    resetAllProgress,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importDraft, setImportDraft] = useState('');
  const [statusBanner, setStatusBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [copiedBackup, setCopiedBackup] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const projectedFinish = getProjectedDateForSession(
    state.settings.startDateIso,
    260,
    state.settings.graceDaysShifted
  );

  const handleDownloadJson = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `selah365-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusBanner({
      type: 'success',
      message: 'Full Selah365 progress exported as JSON.',
    });
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(exportBackupJson());
      setCopiedBackup(true);
      window.setTimeout(() => setCopiedBackup(false), 2000);
    } catch {
      setStatusBanner({
        type: 'error',
        message: 'Could not access clipboard — use Download JSON instead.',
      });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = importBackupJson(text);
      if (result.ok) {
        setStatusBanner({
          type: 'success',
          message: `Backup restored cleanly from ${file.name}.`,
        });
      } else {
        setStatusBanner({ type: 'error', message: result.error });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePasteImport = () => {
    const result = importBackupJson(importDraft);
    if (result.ok) {
      setImportDraft('');
      setStatusBanner({
        type: 'success',
        message: 'Progress imported and restored from pasted JSON.',
      });
    } else {
      setStatusBanner({ type: 'error', message: result.error });
    }
  };

  const readerModes: Array<{
    value: ReaderMode;
    title: string;
    description: string;
  }> = [
    {
      value: 'deep_link',
      title: 'Deep-Link Companion (Default)',
      description:
        'Opens exact RVR1960 chapters on YouVersion (Bible ID 149) and BibleGateway alongside your checklist & timer.',
    },
    {
      value: 'physical',
      title: 'Physical Bible Mode',
      description:
        'Distraction-free checklist, calm focus timer, and Bilingual Bridge glossary for reading your printed RVR60 Bible.',
    },
    {
      value: 'api_bible',
      title: 'API.Bible Inline Mode',
      description:
        'Uses your personal API.Bible key to render public-domain RV1909 or licensed RVR60 chapters directly inside Selah365.',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <header className="space-y-2">
        <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-strong)] font-semibold">
          Personalization &amp; Portable State
        </span>
        <h1 className="font-serif-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[var(--ink)]">
          Settings
        </h1>
        <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] prose-editorial">
          Everything lives privately on your device with full JSON export/import and zero vendor lock-in.
        </p>
      </header>

      {statusBanner && (
        <div
          id="settings-status-banner"
          className="rounded-2xl border px-4 py-3 text-sm flex items-center justify-between gap-3 animate-fade-in"
          style={{
            backgroundColor:
              statusBanner.type === 'success' ? 'var(--sage-soft)' : 'var(--accent-soft)',
            borderColor:
              statusBanner.type === 'success' ? 'var(--sage-border)' : 'var(--accent-border)',
            color:
              statusBanner.type === 'success' ? 'var(--sage-strong)' : 'var(--accent-strong)',
          }}
        >
          <span>{statusBanner.message}</span>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="text-xs underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 0. Google Account & Firebase Cloud Sync */}
      <CloudSyncCard />

      {/* 1. Theme & Bilingual Visual Clarity */}
      <section className="editorial-card p-6 space-y-4">
        <h2 className="font-serif-editorial text-xl font-medium text-[var(--ink)]">
          Appearance &amp; Typography Atmosphere
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            id="settings-theme-light"
            type="button"
            onClick={() => updateSettings({ theme: 'light' })}
            className="rounded-2xl border p-4 text-left transition-all cursor-pointer flex items-center justify-between"
            style={{
              backgroundColor: '#FAF8F5',
              color: '#1C1917',
              borderColor:
                state.settings.theme === 'light' ? 'var(--accent)' : '#E8E3DA',
              boxShadow:
                state.settings.theme === 'light' ? '0 0 0 2px var(--accent-soft)' : 'none',
            }}
          >
            <div className="flex items-center gap-3">
              <Sun className="h-5 w-5 text-[#B47B2B]" />
              <div>
                <div className="text-sm font-semibold">Warm Paper</div>
                <div className="text-xs text-[#57534E]">Soft archival light mode</div>
              </div>
            </div>
            {state.settings.theme === 'light' && (
              <Check className="h-4.5 w-4.5 text-[#3F6A58]" />
            )}
          </button>

          <button
            id="settings-theme-dark"
            type="button"
            onClick={() => updateSettings({ theme: 'dark' })}
            className="rounded-2xl border p-4 text-left transition-all cursor-pointer flex items-center justify-between"
            style={{
              backgroundColor: '#111214',
              color: '#F3F1EC',
              borderColor:
                state.settings.theme === 'dark' ? 'var(--accent)' : '#272A30',
              boxShadow:
                state.settings.theme === 'dark' ? '0 0 0 2px var(--accent-soft)' : 'none',
            }}
          >
            <div className="flex items-center gap-3">
              <Moon className="h-5 w-5 text-[#D4A154]" />
              <div>
                <div className="text-sm font-semibold">Deep Ink</div>
                <div className="text-xs text-[#A1A1AA]">Calm low-glare evening mode</div>
              </div>
            </div>
            {state.settings.theme === 'dark' && (
              <Check className="h-4.5 w-4.5 text-[#5B9A7F]" />
            )}
          </button>
        </div>

        <label className="flex items-center justify-between pt-2 border-t border-[var(--border)] cursor-pointer">
          <div>
            <div className="text-sm font-medium text-[var(--ink)]">
              Show Bilingual Immersion Pills
            </div>
            <div className="text-xs text-[var(--ink-secondary)] mt-1 flex flex-wrap items-center gap-1.5">
              <span>Display subtle</span>
              <span
                className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-mono-meta border"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-strong)',
                  borderColor: 'var(--accent-border)',
                }}
              >
                EN Study
              </span>
              <span>and</span>
              <span
                className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-mono-meta border"
                style={{
                  backgroundColor: 'var(--sage-soft)',
                  color: 'var(--sage-strong)',
                  borderColor: 'var(--sage-border)',
                }}
              >
                ES RVR60
              </span>
              <span>indicators across study cards.</span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={state.settings.showBilingualPills}
            onChange={(e) => updateSettings({ showBilingualPills: e.target.checked })}
            className="h-4.5 w-4.5 accent-[var(--sage)] cursor-pointer"
          />
        </label>
      </section>

      {/* 2. RVR60 Hybrid Reader Mode */}
      <section className="editorial-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-[var(--sage)]" />
          <h2 className="font-serif-editorial text-xl font-medium text-[var(--ink)]">
            Spanish RVR60 Reading Mode
          </h2>
        </div>

        <div className="space-y-2.5">
          {readerModes.map((mode) => {
            const active = state.settings.readerMode === mode.value;
            return (
              <button
                key={mode.value}
                id={`settings-reader-${mode.value}`}
                type="button"
                onClick={() => updateSettings({ readerMode: mode.value })}
                className="w-full text-left rounded-xl border p-4 transition-colors flex items-start justify-between gap-3 cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--sage-soft)' : 'var(--bg)',
                  borderColor: active ? 'var(--sage)' : 'var(--border)',
                }}
              >
                <div>
                  <div className="text-sm font-semibold text-[var(--ink)]">{mode.title}</div>
                  <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                    {mode.description}
                  </p>
                </div>
                <div
                  className="h-5 w-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5"
                  style={{
                    borderColor: active ? 'var(--sage)' : 'var(--border-strong)',
                    backgroundColor: active ? 'var(--sage)' : 'transparent',
                    color: '#FFFFFF',
                  }}
                >
                  {active && <Check className="h-3 w-3 stroke-[3]" />}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Grace Rescheduler */}
      <section className="editorial-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <HeartHandshake className="h-5 w-5 text-[var(--sage)]" />
          <h2 className="font-serif-editorial text-xl font-medium text-[var(--ink)]">
            Grace Schedule &amp; Recalibration
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="settings-start-date"
              className="block text-xs font-semibold text-[var(--ink)] mb-1.5"
            >
              Plan Start Date
            </label>
            <input
              id="settings-start-date"
              type="date"
              value={state.settings.startDateIso}
              onChange={(e) => {
                if (e.target.value) {
                  updateSettings({ startDateIso: e.target.value, graceDaysShifted: 0 });
                }
              }}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm font-mono-meta text-[var(--ink)]"
            />
          </div>

          <div className="editorial-card-subtle p-3.5 flex flex-col justify-center">
            <span className="text-xs text-[var(--ink-secondary)]">Projected 260-Session Finish</span>
            <span className="font-mono-meta text-sm font-semibold text-[var(--sage-strong)] mt-0.5">
              {formatLongDate(projectedFinish)}
            </span>
            <span className="font-mono-meta text-[11px] text-[var(--ink-muted)] mt-0.5">
              Grace offset: +{state.settings.graceDaysShifted} days
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            id="settings-recalibrate-today-btn"
            type="button"
            onClick={() => {
              recalibrateScheduleToToday();
              setStatusBanner({
                type: 'success',
                message: `Recalibrated cleanly—Session ${nextUncompletedSessionNumber} is now anchored to today.`,
              });
            }}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--sage)' }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Recalibrate Session {nextUncompletedSessionNumber} to Today
          </button>
          <button
            type="button"
            onClick={() => shiftScheduleByDays(2)}
            className="rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] cursor-pointer"
          >
            +2 Grace Days
          </button>
          <button
            type="button"
            onClick={() => shiftScheduleByDays(7)}
            className="rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] cursor-pointer"
          >
            +7 Days (1 Week Pause)
          </button>
        </div>
      </section>

      {/* 4. Optional API Keys (Stored Locally Only) */}
      <section className="editorial-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-[var(--accent)]" />
          <h2 className="font-serif-editorial text-xl font-medium text-[var(--ink)]">
            Optional Integrations (Local Browser Storage Only)
          </h2>
        </div>
        <p className="text-xs text-[var(--ink-secondary)] prose-editorial">
          Keys are never sent to any Selah365 server—they stay in your browser’s localStorage and call
          API.Bible or Google Gemini directly only when you trigger them.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="settings-apibible-key"
              className="block text-xs font-semibold text-[var(--ink)] mb-1.5"
            >
              API.Bible Key (Optional Inline Scripture)
            </label>
            <input
              id="settings-apibible-key"
              type="password"
              value={state.settings.apiBibleKey}
              onChange={(e) => updateSettings({ apiBibleKey: e.target.value })}
              placeholder="Paste api.bible key..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-xs font-mono-meta text-[var(--ink)]"
            />
          </div>

          <div>
            <label
              htmlFor="settings-apibible-version"
              className="block text-xs font-semibold text-[var(--ink)] mb-1.5"
            >
              API.Bible Spanish Version ID
            </label>
            <input
              id="settings-apibible-version"
              type="text"
              value={state.settings.apiBibleVersionId}
              onChange={(e) => updateSettings({ apiBibleVersionId: e.target.value })}
              placeholder={DEFAULT_API_BIBLE_SPANISH_ID}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-xs font-mono-meta text-[var(--ink)]"
            />
            <p className="text-[11px] text-[var(--ink-muted)] mt-1">
              Default: public-domain RV1909 ({DEFAULT_API_BIBLE_SPANISH_ID}).
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor="settings-gemini-key"
            className="block text-xs font-semibold text-[var(--ink)] mb-1.5"
          >
            Gemini API Key (Optional On-Demand Guides for Sessions 11–260)
          </label>
          <input
            id="settings-gemini-key"
            type="password"
            value={state.settings.geminiApiKey}
            onChange={(e) => updateSettings({ geminiApiKey: e.target.value })}
            placeholder="AIza..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-xs font-mono-meta text-[var(--ink)]"
          />
        </div>
      </section>

      {/* 5. Portable JSON Export / Import */}
      <section className="editorial-card p-6 space-y-4">
        <h2 className="font-serif-editorial text-xl font-medium text-[var(--ink)]">
          Portable Progress Backup (JSON)
        </h2>
        <p className="text-xs text-[var(--ink-secondary)] prose-editorial">
          Own your reading history, journal reflections, watched BibleProject videos, and verified URLs.
          Export anytime to back up or move across devices.
        </p>

        <div className="flex flex-wrap gap-2.5">
          <button
            id="export-json-btn"
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--accent-strong)' }}
          >
            <Download className="h-3.5 w-3.5" />
            Export Full Progress (.json)
          </button>

          <button
            id="copy-json-btn"
            type="button"
            onClick={handleCopyJson}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] px-4 py-2.5 text-xs font-medium text-[var(--ink)] cursor-pointer"
          >
            {copiedBackup ? (
              <>
                <Check className="h-3.5 w-3.5 text-[var(--sage)]" />
                Copied JSON
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy JSON
              </>
            )}
          </button>

          <button
            id="upload-json-trigger-btn"
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] px-4 py-2.5 text-xs font-medium text-[var(--ink)] cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            Import Backup File
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>

        {/* Paste JSON Import */}
        <div className="pt-2 space-y-2">
          <label
            htmlFor="paste-json-import"
            className="block text-xs font-medium text-[var(--ink-secondary)]"
          >
            Or paste exported JSON directly:
          </label>
          <textarea
            id="paste-json-import"
            rows={3}
            value={importDraft}
            onChange={(e) => setImportDraft(e.target.value)}
            placeholder='{"app":"Selah365","schemaVersion":1,...}'
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs font-mono-meta text-[var(--ink)]"
          />
          {importDraft.trim() && (
            <button
              id="apply-pasted-json-btn"
              type="button"
              onClick={handlePasteImport}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--sage)' }}
            >
              Restore From Pasted JSON
            </button>
          )}
        </div>
      </section>

      {/* 6. Schedule Engine Integrity Verification & Safe Reset */}
      <section className="editorial-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[var(--sage)]" />
          <h2 className="font-serif-editorial text-xl font-medium text-[var(--ink)]">
            Schedule Engine Integrity Check
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono-meta text-xs">
          <div className="editorial-card-subtle p-3">
            <div className="text-[var(--ink-muted)] text-[10px] uppercase">Canon Books</div>
            <div className="text-base font-semibold text-[var(--ink)] mt-0.5">
              {SCHEDULE_INTEGRITY.totalBooksCovered} / 66
            </div>
          </div>
          <div className="editorial-card-subtle p-3">
            <div className="text-[var(--ink-muted)] text-[10px] uppercase">Unique Chapters</div>
            <div className="text-base font-semibold text-[var(--sage-strong)] mt-0.5">
              {SCHEDULE_INTEGRITY.uniqueChaptersScheduled.toLocaleString()}
            </div>
          </div>
          <div className="editorial-card-subtle p-3">
            <div className="text-[var(--ink-muted)] text-[10px] uppercase">Sessions</div>
            <div className="text-base font-semibold text-[var(--ink)] mt-0.5">
              {SCHEDULE_INTEGRITY.totalSessions}
            </div>
          </div>
          <div className="editorial-card-subtle p-3">
            <div className="text-[var(--ink-muted)] text-[10px] uppercase">Gaps / Dupes</div>
            <div className="text-base font-semibold text-[var(--sage-strong)] mt-0.5">
              {SCHEDULE_INTEGRITY.missingChapters.length} / {SCHEDULE_INTEGRITY.duplicateChapters.length}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium text-[var(--ink)]">Start Over Fresh</div>
            <div className="text-xs text-[var(--ink-secondary)]">
              Export a JSON backup above first if you want to keep your journal entries.
            </div>
          </div>
          {!confirmReset ? (
            <button
              id="reset-progress-trigger-btn"
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Local Progress
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-xl border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--ink-secondary)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                id="confirm-reset-progress-btn"
                type="button"
                onClick={() => {
                  resetAllProgress();
                  setConfirmReset(false);
                  setStatusBanner({
                    type: 'success',
                    message: 'Local progress reset to Session 1.',
                  });
                }}
                className="rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white bg-stone-800 dark:bg-stone-200 dark:text-stone-900 cursor-pointer"
              >
                Confirm Reset
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
