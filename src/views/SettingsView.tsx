import React, { useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  KeyRound,
  Moon,
  RotateCcw,
  Sun,
  Upload,
} from 'lucide-react';
import type { ReaderMode } from '../types';
import { SCHEDULE_INTEGRITY } from '../data/scheduleEngine';
import { DEFAULT_API_BIBLE_SPANISH_ID } from '../lib/rvr60Links';
import { useApp } from '../context/useApp';
import { CloudSyncCard } from '../components/CloudSyncCard';

export function SettingsView() {
  const {
    state,
    updateSettings,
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
  const [apiKeysOpen, setApiKeysOpen] = useState(
    Boolean(state.settings.apiBibleKey || state.settings.geminiApiKey)
  );
  const [pasteImportOpen, setPasteImportOpen] = useState(false);

  const handleDownloadJson = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `selah365-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusBanner({ type: 'success', message: 'Backup exported.' });
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(exportBackupJson());
      setCopiedBackup(true);
      window.setTimeout(() => setCopiedBackup(false), 2000);
    } catch {
      setStatusBanner({ type: 'error', message: 'Clipboard unavailable — use Export.' });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = importBackupJson(text);
      setStatusBanner(
        result.ok
          ? { type: 'success', message: `Restored ${file.name}.` }
          : { type: 'error', message: result.error }
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePasteImport = () => {
    const result = importBackupJson(importDraft);
    if (result.ok) {
      setImportDraft('');
      setPasteImportOpen(false);
      setStatusBanner({ type: 'success', message: 'Backup restored.' });
    } else {
      setStatusBanner({ type: 'error', message: result.error });
    }
  };

  const readerModes: Array<{ value: ReaderMode; title: string; hint: string }> = [
    { value: 'deep_link', title: 'Deep-Link', hint: 'YouVersion & BibleGateway RVR60' },
    { value: 'physical', title: 'Physical Bible', hint: 'Checklist, timer & glossary' },
    { value: 'api_bible', title: 'Inline API', hint: 'Renders text via API.Bible key' },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <header>
        <h1 className="font-serif-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[var(--ink)]">
          Settings
        </h1>
      </header>

      {statusBanner && (
        <div
          id="settings-status-banner"
          className="rounded-xl border px-4 py-2.5 text-xs flex items-center justify-between gap-3 animate-fade-in"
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
            className="underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 1. Google Account & Firebase Cloud Sync */}
      <CloudSyncCard />

      {/* 2. Appearance & Reader Mode (Unified Card) */}
      <section className="editorial-card p-5 space-y-5">
        <div className="space-y-2.5">
          <h2 className="font-serif-editorial text-lg font-medium text-[var(--ink)]">
            Theme
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              id="settings-theme-light"
              type="button"
              onClick={() => updateSettings({ theme: 'light' })}
              className="rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer flex items-center justify-between"
              style={{
                backgroundColor: '#FAF8F5',
                color: '#1C1917',
                borderColor:
                  state.settings.theme === 'light' ? 'var(--accent)' : '#E8E3DA',
              }}
            >
              <span className="inline-flex items-center gap-2 text-xs font-semibold">
                <Sun className="h-4 w-4 text-[#B47B2B]" />
                Warm Paper
              </span>
              {state.settings.theme === 'light' && <Check className="h-4 w-4 text-[#3F6A58]" />}
            </button>

            <button
              id="settings-theme-dark"
              type="button"
              onClick={() => updateSettings({ theme: 'dark' })}
              className="rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer flex items-center justify-between"
              style={{
                backgroundColor: '#111214',
                color: '#F3F1EC',
                borderColor:
                  state.settings.theme === 'dark' ? 'var(--accent)' : '#272A30',
              }}
            >
              <span className="inline-flex items-center gap-2 text-xs font-semibold">
                <Moon className="h-4 w-4 text-[#D4A154]" />
                Deep Ink
              </span>
              {state.settings.theme === 'dark' && <Check className="h-4 w-4 text-[#5B9A7F]" />}
            </button>
          </div>
        </div>

        <div className="space-y-2.5 pt-4 border-t border-[var(--border)]">
          <h2 className="font-serif-editorial text-lg font-medium text-[var(--ink)]">
            RVR60 Reader
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {readerModes.map((mode) => {
              const active = state.settings.readerMode === mode.value;
              return (
                <button
                  key={mode.value}
                  id={`settings-reader-${mode.value}`}
                  type="button"
                  onClick={() => updateSettings({ readerMode: mode.value })}
                  className="text-left rounded-xl border p-3 transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--sage-soft)' : 'var(--bg)',
                    borderColor: active ? 'var(--sage)' : 'var(--border)',
                  }}
                >
                  <div className="text-xs font-semibold text-[var(--ink)]">{mode.title}</div>
                  <div className="text-[11px] text-[var(--ink-secondary)] mt-0.5">{mode.hint}</div>
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex items-center justify-between pt-3 border-t border-[var(--border)] cursor-pointer text-xs text-[var(--ink-secondary)]">
          <span>Show EN / ES language tags</span>
          <input
            type="checkbox"
            checked={state.settings.showBilingualPills}
            onChange={(e) => updateSettings({ showBilingualPills: e.target.checked })}
            className="h-4 w-4 accent-[var(--sage)] cursor-pointer"
          />
        </label>
      </section>

      {/* 3. Backup (JSON) */}
      <section className="editorial-card p-5 space-y-3">
        <h2 className="font-serif-editorial text-lg font-medium text-[var(--ink)]">
          Backup
        </h2>

        <div className="flex flex-wrap gap-2">
          <button
            id="export-json-btn"
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--accent-strong)' }}
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>

          <button
            id="copy-json-btn"
            type="button"
            onClick={handleCopyJson}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] cursor-pointer"
          >
            {copiedBackup ? <Check className="h-3.5 w-3.5 text-[var(--sage)]" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedBackup ? 'Copied' : 'Copy'}
          </button>

          <button
            id="upload-json-trigger-btn"
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            Import File
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileUpload}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setPasteImportOpen((v) => !v)}
            className="rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--ink-secondary)] cursor-pointer"
          >
            Paste JSON
          </button>
        </div>

        {pasteImportOpen && (
          <div className="space-y-2 pt-1 animate-fade-in">
            <textarea
              id="paste-json-import"
              rows={3}
              value={importDraft}
              onChange={(e) => setImportDraft(e.target.value)}
              placeholder='{"app":"Selah365",...}'
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs font-mono-meta text-[var(--ink)]"
            />
            {importDraft.trim() && (
              <button
                id="apply-pasted-json-btn"
                type="button"
                onClick={handlePasteImport}
                className="rounded-xl px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--sage)' }}
              >
                Restore
              </button>
            )}
          </div>
        )}
      </section>

      {/* 4. Optional API Keys (Progressive Disclosure) */}
      <section className="editorial-card p-5 space-y-3">
        <button
          type="button"
          onClick={() => setApiKeysOpen((v) => !v)}
          className="w-full flex items-center justify-between text-left cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 font-serif-editorial text-lg font-medium text-[var(--ink)]">
            <KeyRound className="h-4 w-4 text-[var(--accent)]" />
            Optional API Keys
          </span>
          {apiKeysOpen ? (
            <ChevronUp className="h-4 w-4 text-[var(--ink-muted)]" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[var(--ink-muted)]" />
          )}
        </button>

        {apiKeysOpen && (
          <div className="space-y-3 pt-2 border-t border-[var(--border)] animate-fade-in">
            <p className="text-[11px] text-[var(--ink-muted)]">
              Stored locally on this device only—never synced to Firebase.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="settings-apibible-key"
                  className="block text-xs font-medium text-[var(--ink)] mb-1"
                >
                  API.Bible Key
                </label>
                <input
                  id="settings-apibible-key"
                  type="password"
                  value={state.settings.apiBibleKey}
                  onChange={(e) => updateSettings({ apiBibleKey: e.target.value })}
                  placeholder="Optional"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-mono-meta text-[var(--ink)]"
                />
              </div>
              <div>
                <label
                  htmlFor="settings-apibible-version"
                  className="block text-xs font-medium text-[var(--ink)] mb-1"
                >
                  Spanish Version ID
                </label>
                <input
                  id="settings-apibible-version"
                  type="text"
                  value={state.settings.apiBibleVersionId}
                  onChange={(e) => updateSettings({ apiBibleVersionId: e.target.value })}
                  placeholder={DEFAULT_API_BIBLE_SPANISH_ID}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-mono-meta text-[var(--ink)]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="settings-gemini-key"
                className="block text-xs font-medium text-[var(--ink)] mb-1"
              >
                Gemini API Key (Sessions 11–260 AI Guides)
              </label>
              <input
                id="settings-gemini-key"
                type="password"
                value={state.settings.geminiApiKey}
                onChange={(e) => updateSettings({ geminiApiKey: e.target.value })}
                placeholder="Optional"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-mono-meta text-[var(--ink)]"
              />
            </div>
          </div>
        )}
      </section>

      {/* Quiet Canon Verification & Reset Footer */}
      <footer className="px-1 pt-1 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--ink-muted)]">
        <span className="font-mono-meta">
          {SCHEDULE_INTEGRITY.totalBooksCovered} books ·{' '}
          {SCHEDULE_INTEGRITY.uniqueChaptersScheduled.toLocaleString()} chapters ·{' '}
          {SCHEDULE_INTEGRITY.totalSessions} sessions
        </span>

        {!confirmReset ? (
          <button
            id="reset-progress-trigger-btn"
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1 hover:text-[var(--ink)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset local data
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="hover:text-[var(--ink)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="confirm-reset-progress-btn"
              type="button"
              onClick={() => {
                resetAllProgress();
                setConfirmReset(false);
                setStatusBanner({ type: 'success', message: 'Reset to Session 1.' });
              }}
              className="rounded-lg px-2.5 py-1 text-xs font-semibold text-white bg-stone-800 dark:bg-stone-200 dark:text-stone-900 cursor-pointer"
            >
              Confirm reset
            </button>
          </div>
        )}
      </footer>
    </div>
  );
}
