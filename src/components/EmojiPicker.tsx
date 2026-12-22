import { useEffect, useRef, useState } from 'react';
import { Shuffle } from 'lucide-react';

export const HABIT_EMOJIS = [
  '💧',
  '🏃',
  '📚',
  '🧘',
  '🍎',
  '😴',
  '💪',
  '🎯',
  '✍️',
  '🌱',
  '🎨',
  '🎵',
  '🧹',
  '☀️',
  '⚽',
  '🏋️',
  '🚴',
  '🧠',
  '💊',
  '📖',
  '🥗',
  '🚭',
  '💤',
  '🕐',
  '🎸',
] as const;

interface EmojiPickerProps {
  value: string | null;
  onChange: (emoji: string | null) => void;
  ariaLabel: string;
  randomLabel: string;
}

/**
 * Sélecteur compact d'emoji pour la création d'habitude (25 emojis + mode aléatoire).
 */
export function EmojiPicker({
  value,
  onChange,
  ariaLabel,
  randomLabel,
}: EmojiPickerProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="input-field w-[44px] h-[40px] flex items-center justify-center text-[18px] leading-none hover:border-[#5eb3f6]/50 transition-colors"
      >
        {value ? (
          <span aria-hidden="true">{value}</span>
        ) : (
          <Shuffle
            className="w-4 h-4 text-white/60"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        )}
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className="absolute start-0 top-[calc(100%+8px)] z-40 w-[236px] rounded-[12px] bg-[#0d1a2b] border border-white/[0.1] p-2.5 shadow-2xl"
        >
          <div className="grid grid-cols-5 gap-1">
            {HABIT_EMOJIS.map((emoji) => {
              const selected = value === emoji;
              return (
                <button
                  key={emoji}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(emoji);
                    setOpen(false);
                  }}
                  className={`h-9 w-9 rounded-[8px] flex items-center justify-center text-[18px] leading-none transition-colors ${
                    selected
                      ? 'bg-[#5eb3f6]/20 border border-[#5eb3f6]/60'
                      : 'hover:bg-white/[0.08] border border-transparent'
                  }`}
                >
                  {emoji}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => {
              onChange(null);
              setOpen(false);
            }}
            className={`mt-2 w-full h-8 rounded-[8px] text-[12px] font-medium flex items-center justify-center gap-1.5 transition-colors ${
              value === null
                ? 'bg-[#5eb3f6]/15 text-[#7cc4ff] border border-[#5eb3f6]/35'
                : 'bg-white/[0.04] text-white/70 hover:bg-white/[0.08] border border-transparent'
            }`}
          >
            <Shuffle className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>{randomLabel}</span>
          </button>
        </div>
      )}
    </div>
  );
}
