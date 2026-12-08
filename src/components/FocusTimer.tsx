import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react';

interface FocusTimerProps {
  initialLoggedSeconds: number;
  onLogSeconds: (deltaSeconds: number) => void;
}

const PRESETS_MINUTES = [10, 15, 20];

function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function FocusTimer({ initialLoggedSeconds, onLogSeconds }: FocusTimerProps) {
  const [targetMinutes, setTargetMinutes] = useState<number>(15);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [running, setRunning] = useState<boolean>(false);
  const unsavedRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      unsavedRef.current += 1;
      if (unsavedRef.current >= 10) {
        onLogSeconds(unsavedRef.current);
        unsavedRef.current = 0;
      }
    }, 1000);

    return () => {
      window.clearInterval(interval);
      if (unsavedRef.current > 0) {
        onLogSeconds(unsavedRef.current);
        unsavedRef.current = 0;
      }
    };
  }, [running, onLogSeconds]);

  const targetSeconds = targetMinutes * 60;
  const remainingSeconds = Math.max(0, targetSeconds - elapsedSeconds);
  const progressPct = Math.min(100, (elapsedSeconds / targetSeconds) * 100);
  const isFinished = elapsedSeconds >= targetSeconds;

  const handleReset = () => {
    setRunning(false);
    setElapsedSeconds(0);
  };

  return (
    <div className="editorial-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="h-9 w-9 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-strong)' }}
          >
            <Timer className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-[var(--ink)]">Calm Focus Timer</h3>
              {running && (
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-mono-meta"
                  style={{
                    backgroundColor: 'var(--sage-soft)',
                    color: 'var(--sage-strong)',
                  }}
                >
                  In session
                </span>
              )}
            </div>
            <p className="text-xs text-[var(--ink-secondary)]">
              {isFinished
                ? 'Unhurried reading target reached — linger as long as you wish.'
                : initialLoggedSeconds > 0
                ? `${Math.floor(initialLoggedSeconds / 60)}m ${initialLoggedSeconds % 60}s logged for this session`
                : 'Read slowly in Spanish RVR60 without rushing.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            id="focus-timer-display"
            className="font-mono-meta text-xl font-semibold text-[var(--ink)] mr-1"
          >
            {formatClock(remainingSeconds)}
          </span>
          <button
            id="focus-timer-toggle-btn"
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-95 cursor-pointer"
            style={{ backgroundColor: running ? 'var(--sage)' : 'var(--accent-strong)' }}
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {running ? 'Pause' : elapsedSeconds > 0 ? 'Resume' : 'Start'}
          </button>
          <button
            id="focus-timer-reset-btn"
            type="button"
            onClick={handleReset}
            className="p-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors cursor-pointer"
            aria-label="Reset focus timer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Subtle progress bar + duration presets */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex-1 min-w-[140px] h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${progressPct}%`,
              backgroundColor: isFinished ? 'var(--sage)' : 'var(--accent)',
            }}
          />
        </div>
        <div className="flex items-center gap-1.5">
          {PRESETS_MINUTES.map((mins) => (
            <button
              key={mins}
              type="button"
              onClick={() => {
                setTargetMinutes(mins);
                setElapsedSeconds(0);
                setRunning(false);
              }}
              className={`rounded-lg px-2 py-1 font-mono-meta text-[11px] transition-colors cursor-pointer ${
                targetMinutes === mins
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-strong)] font-semibold'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {mins}m
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
