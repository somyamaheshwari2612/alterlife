import { useEffect, useRef, useState } from 'react';

const CUSTOM_OPTION = 'Other / Custom...';

interface GothicSelectProps {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  disabled?: boolean;
  accent?: 'parchment' | 'gold';
  allowCustom?: boolean;
}

export function GothicSelect({
  label,
  value,
  options,
  onChange,
  disabled = false,
  accent = 'parchment',
  allowCustom = false,
}: GothicSelectProps) {
  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [isCustomMode, setIsCustomMode] = useState(
    allowCustom && !options.includes(value),
  );
  const [customDraft, setCustomDraft] = useState(
    allowCustom && !options.includes(value) ? value : '',
  );
  const containerRef = useRef<HTMLDivElement>(null);

  function toggleMenu() {
    if (!open && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      setOpenUpward(spaceBelow < 230 && spaceAbove > spaceBelow);
    }
    setOpen((prev) => !prev);
  }

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const displayLabel = isCustomMode ? customDraft || 'Custom...' : value;
  const fullOptions = allowCustom ? [CUSTOM_OPTION, ...options] : [...options];

  return (
    <div ref={containerRef} className="relative inline-flex items-center gap-1.5 text-left">
      <button
        type="button"
        disabled={disabled}
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={toggleMenu}
        className={`flex min-w-[128px] cursor-pointer items-center justify-between gap-2 border px-2.5 py-1.5 font-body text-[13px] font-medium transition disabled:opacity-50 ${
          open
            ? 'border-gold bg-plum text-gold-bright shadow-[0_0_14px_rgba(212,175,90,0.2)]'
            : 'border-[#6E5528] bg-abyss/90 hover:border-gold'
        } ${accent === 'gold' ? 'text-gold-bright' : 'text-[#E6DCC8]'}`}
      >
        <span className="max-w-[116px] truncate">{displayLabel}</span>
        <svg
          width="10"
          height="6"
          viewBox="0 0 10 6"
          className={`shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-gold' : 'text-[#9B9286]'
          }`}
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M1 1L5 5L9 1"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="square"
          />
        </svg>
      </button>

      {isCustomMode && (
        <input
          type="text"
          value={customDraft}
          disabled={disabled}
          maxLength={28}
          placeholder="Type mood..."
          aria-label={`Custom ${label}`}
          onChange={(e) => {
            const next = e.target.value;
            setCustomDraft(next);
            if (next.trim()) {
              onChange(next.trim());
            }
          }}
          className="w-28 border border-[#6E5528] bg-abyss/95 px-2 py-1.5 font-body text-[13px] text-[#E6DCC8] placeholder:text-[#9A9082] focus:border-gold focus:outline-none"
        />
      )}

      {open && (
        <ul
          role="listbox"
          aria-label={label}
          className={`absolute left-0 z-50 max-h-48 w-full min-w-[164px] overflow-y-auto border border-line bg-abyss py-1 shadow-[0_12px_32px_rgba(0,0,0,0.85)] ${
            openUpward ? 'bottom-full mb-1' : 'top-full mt-1'
          }`}
        >
          {fullOptions.map((option) => {
            const isCustomOption = option === CUSTOM_OPTION;
            const selected = isCustomOption
              ? isCustomMode
              : !isCustomMode && option === value;
            return (
              <li key={option} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => {
                    if (isCustomOption) {
                      setIsCustomMode(true);
                      if (customDraft.trim()) {
                        onChange(customDraft.trim());
                      }
                    } else {
                      setIsCustomMode(false);
                      onChange(option);
                    }
                    setOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between px-3 py-1.5 text-left font-body text-[13px] transition ${
                    selected
                      ? 'bg-plum-soft text-gold-bright'
                      : isCustomOption
                        ? 'border-b border-line/40 italic text-gold hover:bg-plum hover:text-gold-bright'
                        : 'text-[#D6CBB8] hover:bg-plum hover:text-[#E6DCC8]'
                  }`}
                >
                  <span>{option}</span>
                  {selected && (
                    <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
