import React, { useEffect, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  Gem,
  Moon,
  Sun,
  Trash2,
} from 'lucide-react';
import { ActiveTab, MONTH_NAMES, SHORT_MONTH_NAMES, ThemeMode } from '../types/expense';

interface HeaderControlsProps {
  year: number;
  month: number;
  theme: ThemeMode;
  activeTab: ActiveTab;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onPrevYear: () => void;
  onNextYear: () => void;
  onToggleTheme: () => void;
  onCopyLastMonth: () => void;
  onRequestClearMonth: () => void;
}

export const HeaderControls: React.FC<HeaderControlsProps> = ({
  year,
  month,
  theme,
  activeTab,
  onPrevMonth,
  onNextMonth,
  onPrevYear,
  onNextYear,
  onToggleTheme,
  onCopyLastMonth,
  onRequestClearMonth,
}) => {
  const [collapsed, setCollapsed] = useState(true);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 10000);
    return () => window.clearInterval(timer);
  }, []);

  const currentDateTimeText = new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(now);

  return (
    <header className="safe-top sticky top-0 z-30 border-b border-gold-200 bg-ivory-50/95 shadow-sm backdrop-blur dark:border-gold-900/50 dark:bg-obsidian-900/95">
      {/* Subtle 24K gold shimmer top strip */}
      <div className="gold-bar h-1 w-full" />

      <div className="mx-auto max-w-xl px-4 py-2.5">
        {/* Top bar: App title on left, Month & Year + theme toggle on right */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gold-300 bg-gradient-to-br from-gold-100 to-gold-200 text-gold-800 shadow-sm dark:border-gold-700/60 dark:from-gold-900/60 dark:to-obsidian-800 dark:text-gold-300">
              <Gem className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-serif text-[15px] font-bold leading-tight tracking-tight text-velvet-800 sm:text-lg dark:text-gold-100">
                Salary Expense Tracker
              </h1>
              <p className="truncate text-[11px] font-medium tabular-nums text-gold-700 dark:text-gold-400">
                {currentDateTimeText}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Right-side Month & Year pill (toggles controls drawer) */}
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-expanded={!collapsed}
              aria-label={
                collapsed ? 'Show month and action controls' : 'Hide month and action controls'
              }
              className="flex h-11 items-center gap-1.5 rounded-xl border border-gold-300 bg-gold-100/80 px-3 text-xs font-bold text-gold-900 shadow-sm active:scale-95 dark:border-gold-700/60 dark:bg-obsidian-800 dark:text-gold-200"
            >
              <Calendar className="h-3.5 w-3.5 text-gold-700 dark:text-gold-400" />
              <span>
                {SHORT_MONTH_NAMES[month]} {year}
              </span>
              {collapsed ? (
                <ChevronDown className="h-4 w-4 text-gold-700 dark:text-gold-400" />
              ) : (
                <ChevronUp className="h-4 w-4 text-gold-700 dark:text-gold-400" />
              )}
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold-200 bg-gold-50 text-gold-800 active:scale-95 dark:border-gold-800/60 dark:bg-obsidian-800 dark:text-gold-300"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Collapsible Month/Year selectors & action buttons (hidden by default) */}
        {!collapsed && (
          <div className="pb-1 pt-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="flex items-center justify-between rounded-xl border border-gold-200 bg-ivory-100 p-1 dark:border-gold-900/60 dark:bg-obsidian-800">
                <button
                  type="button"
                  onClick={onPrevMonth}
                  aria-label="Previous month"
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-gold-800 active:bg-gold-200/60 dark:text-gold-300 dark:active:bg-gold-900/40"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="truncate px-1 text-sm font-semibold text-stone-900 dark:text-gold-50">
                  {MONTH_NAMES[month]}
                </span>
                <button
                  type="button"
                  onClick={onNextMonth}
                  aria-label="Next month"
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-gold-800 active:bg-gold-200/60 dark:text-gold-300 dark:active:bg-gold-900/40"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-gold-200 bg-ivory-100 p-1 dark:border-gold-900/60 dark:bg-obsidian-800">
                <button
                  type="button"
                  onClick={onPrevYear}
                  aria-label="Previous year"
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-gold-800 active:bg-gold-200/60 dark:text-gold-300 dark:active:bg-gold-900/40"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="px-1 text-sm font-semibold tabular-nums text-stone-900 dark:text-gold-50">
                  {year}
                </span>
                <button
                  type="button"
                  onClick={onNextYear}
                  aria-label="Next year"
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-gold-800 active:bg-gold-200/60 dark:text-gold-300 dark:active:bg-gold-900/40"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>

            {activeTab === 'home' && (
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={onCopyLastMonth}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-gold-300 bg-gold-100/80 px-3 text-sm font-semibold text-gold-900 active:scale-[0.98] dark:border-gold-700/60 dark:bg-gold-900/30 dark:text-gold-200"
                >
                  <Copy className="h-4 w-4 shrink-0" />
                  <span>Copy last month</span>
                </button>
                <button
                  type="button"
                  onClick={onRequestClearMonth}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 text-sm font-semibold text-red-700 active:scale-[0.98] dark:border-red-800/60 dark:bg-red-950/60 dark:text-red-200"
                >
                  <Trash2 className="h-4 w-4 shrink-0" />
                  <span>Clear month</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
