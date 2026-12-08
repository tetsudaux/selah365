import { useApp } from '../context/useApp';

interface LanguagePillProps {
  lang: 'en' | 'es';
  label?: string;
  alwaysShow?: boolean;
}

export function LanguagePill({ lang, label, alwaysShow = false }: LanguagePillProps) {
  const { state } = useApp();
  if (!alwaysShow && !state.settings.showBilingualPills) {
    return null;
  }

  if (lang === 'es') {
    return (
      <span
        className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium font-mono-meta tracking-tight border"
        style={{
          backgroundColor: 'var(--sage-soft)',
          color: 'var(--sage-strong)',
          borderColor: 'var(--sage-border)',
        }}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--sage)]" aria-hidden="true" />
        {label ?? 'ES RVR60'}
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium font-mono-meta tracking-tight border"
      style={{
        backgroundColor: 'var(--accent-soft)',
        color: 'var(--accent-strong)',
        borderColor: 'var(--accent-border)',
      }}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
      {label ?? 'EN Study'}
    </span>
  );
}
