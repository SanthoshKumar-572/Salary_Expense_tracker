import React, { useEffect, useState } from 'react';

interface AmountInputProps {
  value: number;
  onChange: (next: number) => void;
  onCommit?: (cleanValue: number) => void;
  placeholder?: string;
  size?: 'lg' | 'md';
  ariaLabel?: string;
  id?: string;
  autoFocus?: boolean;
}

const enInFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export const AmountInput: React.FC<AmountInputProps> = ({
  value,
  onChange,
  onCommit,
  placeholder = '0',
  size = 'md',
  ariaLabel,
  id,
  autoFocus = false,
}) => {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState<string>(value > 0 ? String(value) : '');

  useEffect(() => {
    if (!focused) {
      setDraft(value > 0 ? enInFormatter.format(value) : '');
    }
  }, [value, focused]);

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setFocused(true);
    setDraft(value > 0 ? String(value) : '');
    const target = e.currentTarget;
    window.setTimeout(() => {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 260);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9.]/g, '');
    const parts = raw.split('.');
    const sanitized =
      parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : raw;

    setDraft(sanitized);
    const parsed = parseFloat(sanitized);
    onChange(Number.isFinite(parsed) && parsed >= 0 ? parsed : 0);
  };

  const handleBlur = () => {
    setFocused(false);
    const parsed = parseFloat(draft);
    const clean = Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    onChange(clean);
    setDraft(clean > 0 ? enInFormatter.format(clean) : '');
    onCommit?.(clean);
  };

  const isLarge = size === 'lg';

  return (
    <div
      className={`flex items-center rounded-xl border bg-gold-50/70 transition-colors focus-within:border-gold-600 focus-within:ring-2 focus-within:ring-gold-500/20 dark:bg-obsidian-800/90 ${
        isLarge
          ? 'min-h-[58px] border-gold-300 px-4 dark:border-gold-700/70'
          : 'min-h-[46px] border-gold-200 px-3 dark:border-gold-800/60'
      }`}
    >
      <span
        className={`select-none font-bold text-gold-700 dark:text-gold-400 ${
          isLarge ? 'mr-2 text-2xl' : 'mr-1.5 text-base'
        }`}
      >
        ₹
      </span>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        aria-label={ariaLabel}
        autoFocus={autoFocus}
        value={draft}
        placeholder={placeholder}
        onFocus={handleFocus}
        onChange={handleChange}
        onBlur={handleBlur}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.currentTarget.blur();
          }
        }}
        className={`w-full bg-transparent text-right font-bold tabular-nums text-stone-900 placeholder:text-stone-400 focus:outline-none dark:text-gold-50 dark:placeholder:text-stone-500 ${
          isLarge ? 'text-2xl' : 'text-base'
        }`}
      />
    </div>
  );
};
