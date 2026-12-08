import { useState } from 'react';
import { Check, Copy, Loader2, Sparkles, X } from 'lucide-react';
import type { SessionPlan } from '../types';
import {
  buildStudyGuidePrompt,
  generateStudyGuideWithGemini,
} from '../lib/aiStudyGuide';
import { useApp } from '../context/useApp';

interface AiGuideModalProps {
  session: SessionPlan;
  open: boolean;
  onClose: () => void;
}

export function AiGuideModal({ session, open, onClose }: AiGuideModalProps) {
  const { state, getSessionProgress, saveCustomAiGuide, navigate } = useApp();
  const progress = getSessionProgress(session.sessionNumber);
  const promptText = buildStudyGuidePrompt(session);

  const [copied, setCopied] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draftNotes, setDraftNotes] = useState(progress.customAiGuide ?? '');

  if (!open) return null;

  const hasGeminiKey = Boolean(state.settings.geminiApiKey.trim());

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setError('Could not copy automatically — select the prompt box text below.');
    }
  };

  const handleGenerateGemini = async () => {
    setGenerating(true);
    setError(null);
    try {
      const output = await generateStudyGuideWithGemini(
        state.settings.geminiApiKey,
        session
      );
      setDraftNotes(output);
      saveCustomAiGuide(session.sessionNumber, output);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveManual = () => {
    saveCustomAiGuide(session.sessionNumber, draftNotes.trim());
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-guide-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[88vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-6 animate-fade-in"
        style={{ boxShadow: 'var(--shadow-float)' }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div
              className="h-9 w-9 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-strong)' }}
            >
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="ai-guide-modal-title"
                className="font-serif-editorial text-xl font-medium text-[var(--ink)]"
              >
                Deep Study Guide — Session {session.sessionNumber}
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                Copy the structured prompt for any AI assistant, or generate directly with your Gemini key.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Option A: Gemini Direct Generation */}
        <div className="mt-5 editorial-card-subtle p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-[var(--ink-secondary)]">
            <span className="font-semibold text-[var(--ink)]">Instant Generation (Optional):</span>{' '}
            {hasGeminiKey
              ? 'Your Gemini API key is configured. Generate a tailored Head + Heart guide now.'
              : 'Add a personal Gemini API key in Settings to generate deep guides with one tap.'}
          </div>
          {hasGeminiKey ? (
            <button
              type="button"
              disabled={generating}
              onClick={handleGenerateGemini}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white shrink-0 cursor-pointer disabled:opacity-60"
              style={{ backgroundColor: 'var(--accent-strong)' }}
            >
              {generating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              {generating ? 'Generating...' : 'Generate with Gemini'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate('settings');
              }}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] hover:bg-[var(--bg-subtle)] shrink-0 cursor-pointer"
            >
              Add Gemini Key
            </button>
          )}
        </div>

        {error && (
          <p className="mt-3 text-xs text-amber-700 dark:text-amber-400">{error}</p>
        )}

        {/* Option B: Copy Ready-to-Use Prompt */}
        <div className="mt-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[var(--ink)]">
              Ready-to-Use Selah365 Study Prompt
            </span>
            <button
              id="copy-study-prompt-btn"
              type="button"
              onClick={handleCopyPrompt}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--ink)] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--sage)]" />
                  Copied Prompt
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Prompt
                </>
              )}
            </button>
          </div>
          <pre className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-[11px] font-mono-meta text-[var(--ink-secondary)] whitespace-pre-wrap max-h-40 overflow-y-auto">
            {promptText}
          </pre>
        </div>

        {/* Save Pasted / Generated Study Notes onto Session */}
        <div className="mt-5">
          <label
            htmlFor="custom-ai-guide-textarea"
            className="block text-xs font-semibold text-[var(--ink)] mb-1.5"
          >
            Saved Deep Study Notes for Session {session.sessionNumber}
          </label>
          <textarea
            id="custom-ai-guide-textarea"
            rows={6}
            value={draftNotes}
            onChange={(e) => setDraftNotes(e.target.value)}
            placeholder="Paste your generated study notes here (or generate above) to save them permanently inside Session notes..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
          />
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--border)] px-4 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="save-custom-guide-btn"
              type="button"
              onClick={handleSaveManual}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--sage)' }}
            >
              Save to Session {session.sessionNumber}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
