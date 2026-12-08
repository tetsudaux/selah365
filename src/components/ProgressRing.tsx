interface ProgressRingProps {
  completedSessions: number;
  completedChapters: number;
  size?: number;
  strokeWidth?: number;
  compact?: boolean;
}

export function ProgressRing({
  completedSessions,
  completedChapters,
  size = 68,
  strokeWidth = 5,
  compact = false,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(1, Math.max(0, completedChapters / 1189));
  const dashOffset = circumference * (1 - pct);
  const percentDisplay = Math.round(pct * 100);

  return (
    <div className="flex items-center gap-3.5">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          role="img"
          aria-label={`Overall reading progress: ${percentDisplay}% (${completedSessions} of 260 sessions, ${completedChapters} of 1,189 chapters)`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--border)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--sage)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 500ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-mono-meta text-xs font-semibold text-[var(--ink)]">
            {percentDisplay}%
          </span>
        </div>
      </div>

      {!compact && (
        <div className="min-w-0">
          <p className="font-mono-meta text-xs font-semibold text-[var(--ink)]">
            {completedSessions} / 260 <span className="font-normal text-[var(--ink-secondary)]">Sessions</span>
          </p>
          <p className="font-mono-meta text-[11px] text-[var(--ink-secondary)] mt-0.5">
            {completedChapters.toLocaleString()} / 1,189 Chapters
          </p>
        </div>
      )}
    </div>
  );
}
