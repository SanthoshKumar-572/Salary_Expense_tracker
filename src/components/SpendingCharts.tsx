import React from 'react';
import { BarChart2 } from 'lucide-react';
import {
  MARKET_WEEK_KEYS,
  MARKET_WEEK_LABELS,
  MONTHLY_EXPENSE_ITEMS,
  PEOPLE_EXPENSE_ITEMS,
  SHORT_MONTH_NAMES,
  type MonthData,
} from '../types/expense';
import { calculateMonthTotals, formatINR, formatPercent } from '../utils/format';

interface MonthlySpendingGraphProps {
  monthData: MonthData;
}

interface ChartEntry {
  id: string;
  label: string;
  group: 'Monthly' | 'People' | 'Extra';
  amount: number;
}

function formatCompactINR(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}k`;
  return `₹${Math.round(amount)}`;
}

export const MonthlySpendingGraph: React.FC<MonthlySpendingGraphProps> = ({
  monthData,
}) => {
  const totals = calculateMonthTotals(monthData);

  const entries: ChartEntry[] = [];
  for (const def of MONTHLY_EXPENSE_ITEMS) {
    const amount = monthData.expenses[def.key] || 0;
    if (amount > 0) {
      entries.push({ id: `m-${def.key}`, label: def.label, group: 'Monthly', amount });
    }
  }
  for (const wk of MARKET_WEEK_KEYS) {
    const amount = monthData.market?.[wk] || 0;
    if (amount > 0) {
      entries.push({
        id: `mkt-${wk}`,
        label: `Market (${MARKET_WEEK_LABELS[wk]})`,
        group: 'Monthly',
        amount,
      });
    }
  }
  for (const def of PEOPLE_EXPENSE_ITEMS) {
    const amount = monthData.people[def.key] || 0;
    if (amount > 0) {
      entries.push({ id: `p-${def.key}`, label: def.label, group: 'People', amount });
    }
  }
  for (const ex of monthData.extras) {
    if (ex.amount > 0) {
      entries.push({
        id: `e-${ex.id}`,
        label: ex.name.trim() || 'Extra item',
        group: 'Extra',
        amount: ex.amount,
      });
    }
  }

  entries.sort((a, b) => b.amount - a.amount);
  const maxAmount = entries.length > 0 ? entries[0].amount : 0;

  const monthlyPct = totals.totalSpent > 0 ? (totals.monthlyTotal / totals.totalSpent) * 100 : 0;
  const peoplePct = totals.totalSpent > 0 ? (totals.peopleTotal / totals.totalSpent) * 100 : 0;
  const extrasPct = totals.totalSpent > 0 ? (totals.extrasTotal / totals.totalSpent) * 100 : 0;

  return (
    <section className="rounded-2xl border border-gold-300 bg-ivory-50 p-4 shadow-sm dark:border-gold-800/70 dark:bg-obsidian-900">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gold-100 text-gold-800 dark:bg-gold-900/40 dark:text-gold-300">
            <BarChart2 className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-serif text-base font-bold text-velvet-800 dark:text-gold-100">
              Spending Graph
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Visual breakdown by amount spent
            </p>
          </div>
        </div>
        {totals.totalSpent > 0 && (
          <span className="rounded-lg border border-gold-200 bg-gold-50 px-2 py-1 text-xs font-bold tabular-nums text-gold-800 dark:border-gold-800/60 dark:bg-obsidian-800 dark:text-gold-300">
            {formatINR(totals.totalSpent)}
          </span>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gold-200 bg-ivory-100/70 px-4 py-6 text-center text-xs font-medium text-stone-500 dark:border-gold-900/50 dark:bg-obsidian-800/40 dark:text-stone-400">
          Enter any expense amount above to view the spending graph.
        </div>
      ) : (
        <div className="space-y-4">
          {/* Category split bar */}
          <div className="rounded-xl border border-gold-200/80 bg-ivory-100/70 p-3 dark:border-gold-900/50 dark:bg-obsidian-800/60">
            <div className="mb-2 flex h-3 w-full overflow-hidden rounded-full bg-gold-100 dark:bg-obsidian-900">
              {monthlyPct > 0 && (
                <div
                  className="bg-gold-600 transition-all duration-300 dark:bg-gold-500"
                  style={{ width: `${monthlyPct}%` }}
                  title={`Monthly: ${formatINR(totals.monthlyTotal)}`}
                />
              )}
              {peoplePct > 0 && (
                <div
                  className="bg-velvet-700 transition-all duration-300 dark:bg-velvet-600"
                  style={{ width: `${peoplePct}%` }}
                  title={`People: ${formatINR(totals.peopleTotal)}`}
                />
              )}
              {extrasPct > 0 && (
                <div
                  className="bg-amber-400 transition-all duration-300 dark:bg-gold-300"
                  style={{ width: `${extrasPct}%` }}
                  title={`Extra: ${formatINR(totals.extrasTotal)}`}
                />
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 text-[11px]">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-gold-600 dark:bg-gold-500" />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-stone-700 dark:text-stone-300">
                    Monthly
                  </p>
                  <p className="truncate font-bold tabular-nums text-stone-900 dark:text-gold-50">
                    {formatINR(totals.monthlyTotal)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-velvet-700 dark:bg-velvet-600" />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-stone-700 dark:text-stone-300">
                    People
                  </p>
                  <p className="truncate font-bold tabular-nums text-stone-900 dark:text-gold-50">
                    {formatINR(totals.peopleTotal)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400 dark:bg-gold-300" />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-stone-700 dark:text-stone-300">
                    Extra
                  </p>
                  <p className="truncate font-bold tabular-nums text-stone-900 dark:text-gold-50">
                    {formatINR(totals.extrasTotal)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Item-by-item horizontal bar graph */}
          <div className="space-y-2.5">
            {entries.map((entry) => {
              const widthPct = maxAmount > 0 ? Math.max(4, (entry.amount / maxAmount) * 100) : 0;
              const sharePct =
                totals.totalSpent > 0 ? (entry.amount / totals.totalSpent) * 100 : 0;

              const barColor =
                entry.group === 'People'
                  ? 'bg-velvet-700 dark:bg-velvet-600'
                  : entry.group === 'Extra'
                  ? 'bg-amber-400 dark:bg-gold-300'
                  : 'gold-bar';

              return (
                <div key={entry.id} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-semibold text-stone-800 dark:text-stone-200">
                      {entry.label}
                    </span>
                    <span className="shrink-0 font-bold tabular-nums text-stone-900 dark:text-gold-100">
                      {formatINR(entry.amount)}{' '}
                      <span className="font-medium text-stone-500 dark:text-stone-400">
                        ({formatPercent(sharePct)})
                      </span>
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-gold-100 dark:bg-obsidian-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};

export interface YearlyGraphRow {
  monthIndex: number;
  salary: number;
  spent: number;
}

interface YearlySpendingGraphProps {
  year: number;
  selectedMonth: number;
  rows: YearlyGraphRow[];
  onSelectMonth: (monthIndex: number) => void;
}

export const YearlySpendingGraph: React.FC<YearlySpendingGraphProps> = ({
  year,
  selectedMonth,
  rows,
  onSelectMonth,
}) => {
  const maxSpent = rows.reduce((max, r) => Math.max(max, r.spent), 0);

  return (
    <section className="rounded-2xl border border-gold-300 bg-ivory-50 p-4 shadow-sm dark:border-gold-800/70 dark:bg-obsidian-900">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gold-100 text-gold-800 dark:bg-gold-900/40 dark:text-gold-300">
            <BarChart2 className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-serif text-base font-bold text-velvet-800 dark:text-gold-100">
              {year} Monthly Spend Graph
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Tap a bar to open that month
            </p>
          </div>
        </div>
        {maxSpent > 0 && (
          <span className="text-[11px] font-semibold tabular-nums text-gold-800 dark:text-gold-300">
            Peak: {formatCompactINR(maxSpent)}
          </span>
        )}
      </div>

      {maxSpent === 0 ? (
        <div className="rounded-xl border border-dashed border-gold-200 bg-ivory-100/70 px-4 py-6 text-center text-xs font-medium text-stone-500 dark:border-gold-900/50 dark:bg-obsidian-800/40 dark:text-stone-400">
          No spending recorded in {year} yet.
        </div>
      ) : (
        <div className="pt-2">
          <div className="grid h-40 grid-cols-12 items-end gap-1.5 border-b border-gold-200 pb-2 dark:border-gold-900/60">
            {rows.map((row) => {
              const heightPct =
                row.spent > 0 ? Math.max(8, Math.round((row.spent / maxSpent) * 100)) : 3;
              const isOver = row.spent > row.salary;
              const isSelected = row.monthIndex === selectedMonth;

              return (
                <button
                  key={row.monthIndex}
                  type="button"
                  onClick={() => onSelectMonth(row.monthIndex)}
                  title={`${SHORT_MONTH_NAMES[row.monthIndex]}: ${formatINR(row.spent)}`}
                  className="group flex h-full flex-col items-center justify-end gap-1 focus:outline-none"
                >
                  {row.spent > 0 && (
                    <span className="hidden text-[9px] font-bold tabular-nums text-stone-600 sm:block dark:text-stone-300">
                      {formatCompactINR(row.spent)}
                    </span>
                  )}
                  <div
                    className={`w-full rounded-t-md transition-all duration-300 ${
                      row.spent === 0
                        ? 'bg-gold-100 dark:bg-obsidian-800'
                        : isOver
                        ? 'bg-red-600 dark:bg-red-500'
                        : 'bg-gradient-to-t from-gold-700 via-gold-500 to-gold-400'
                    } ${
                      isSelected
                        ? 'ring-2 ring-velvet-700 ring-offset-1 dark:ring-gold-300 dark:ring-offset-obsidian-900'
                        : 'opacity-90 group-hover:opacity-100'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </button>
              );
            })}
          </div>

          <div className="mt-1.5 grid grid-cols-12 gap-1.5 text-center text-[10px] font-semibold">
            {rows.map((row) => (
              <span
                key={row.monthIndex}
                className={
                  row.monthIndex === selectedMonth
                    ? 'font-bold text-velvet-800 dark:text-gold-300'
                    : 'text-stone-500 dark:text-stone-400'
                }
              >
                {SHORT_MONTH_NAMES[row.monthIndex].slice(0, 1)}
              </span>
            ))}
          </div>

          <div className="mt-3 flex items-center justify-center gap-4 text-[11px] text-stone-600 dark:text-stone-400">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-gold-500" />
              Within salary
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-red-600" />
              Over budget
            </span>
          </div>
        </div>
      )}
    </section>
  );
};
