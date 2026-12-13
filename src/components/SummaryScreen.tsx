import React from 'react';
import {
  AllMonthsData,
  MONTH_NAMES,
  SHORT_MONTH_NAMES,
} from '../types/expense';
import {
  calculateMonthTotals,
  createEmptyMonthData,
  formatINR,
  getMonthKey,
  hasMonthAnyData,
} from '../utils/format';
import { YearlySpendingGraph } from './SpendingCharts';

interface SummaryScreenProps {
  year: number;
  selectedMonth: number;
  allData: AllMonthsData;
  onSelectMonth: (monthIndex: number) => void;
}

export const SummaryScreen: React.FC<SummaryScreenProps> = ({
  year,
  selectedMonth,
  allData,
  onSelectMonth,
}) => {
  let yearlySalary = 0;
  let yearlySpent = 0;

  const rows = MONTH_NAMES.map((fullName, idx) => {
    const key = getMonthKey(year, idx);
    const data = allData[key] || createEmptyMonthData();
    const totals = calculateMonthTotals(data);
    const hasData = hasMonthAnyData(data);

    yearlySalary += totals.salary;
    yearlySpent += totals.totalSpent;

    return {
      monthIndex: idx,
      shortName: SHORT_MONTH_NAMES[idx],
      fullName,
      salary: totals.salary,
      spent: totals.totalSpent,
      balance: totals.balance,
      hasData,
    };
  });

  const yearlyBalance = yearlySalary - yearlySpent;

  return (
    <div className="space-y-4">
      <YearlySpendingGraph
        year={year}
        selectedMonth={selectedMonth}
        rows={rows}
        onSelectMonth={onSelectMonth}
      />

      <section className="overflow-hidden rounded-2xl border border-gold-300 bg-ivory-50 shadow-sm dark:border-gold-800/70 dark:bg-obsidian-900">
        <div className="border-b border-gold-200 bg-gradient-to-r from-gold-50 via-ivory-50 to-gold-50 px-4 py-3.5 dark:border-gold-900/60 dark:from-obsidian-800 dark:via-obsidian-900 dark:to-obsidian-800">
          <h2 className="font-serif text-base font-bold text-velvet-800 dark:text-gold-100">
            {year} Yearly Ledger
          </h2>
          <p className="text-xs text-stone-600 dark:text-stone-400">
            Tap any month to open and edit it on Home
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-gold-200 bg-gold-100/60 text-xs font-bold uppercase text-gold-900 dark:border-gold-900/60 dark:bg-obsidian-800 dark:text-gold-300">
                <th className="px-3 py-3">Month</th>
                <th className="px-2 py-3 text-right">Salary</th>
                <th className="px-2 py-3 text-right">Spent</th>
                <th className="px-3 py-3 text-right">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold-100 dark:divide-gold-900/40">
              {rows.map((row) => {
                const isSelected = row.monthIndex === selectedMonth;
                const isNegative = row.balance < 0;

                return (
                  <tr
                    key={row.fullName}
                    onClick={() => onSelectMonth(row.monthIndex)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectMonth(row.monthIndex);
                      }
                    }}
                    className={`cursor-pointer transition-colors active:bg-gold-100 dark:active:bg-gold-900/30 ${
                      isSelected
                        ? 'bg-gold-100/70 dark:bg-gold-900/25'
                        : 'hover:bg-ivory-100 dark:hover:bg-obsidian-800/50'
                    }`}
                  >
                    <td className="px-3 py-3.5 font-semibold text-stone-900 dark:text-gold-50">
                      <div className="flex items-center gap-1.5">
                        <span>{row.shortName}</span>
                        {row.hasData && (
                          <span className="h-1.5 w-1.5 rounded-full bg-gold-600 dark:bg-gold-400" />
                        )}
                      </div>
                    </td>
                    <td className="px-2 py-3.5 text-right tabular-nums text-stone-700 dark:text-stone-300">
                      {formatINR(row.salary)}
                    </td>
                    <td className="px-2 py-3.5 text-right tabular-nums text-stone-700 dark:text-stone-300">
                      {formatINR(row.spent)}
                    </td>
                    <td
                      className={`px-3 py-3.5 text-right font-semibold tabular-nums ${
                        isNegative
                          ? 'text-red-600 dark:text-red-400'
                          : row.hasData
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-stone-400 dark:text-stone-500'
                      }`}
                    >
                      {formatINR(row.balance)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-gold-300 bg-gold-100/80 font-bold dark:border-gold-700/70 dark:bg-obsidian-800">
                <td className="px-3 py-3.5 font-serif text-velvet-800 dark:text-gold-100">
                  Yearly Total
                </td>
                <td className="px-2 py-3.5 text-right tabular-nums text-stone-900 dark:text-gold-50">
                  {formatINR(yearlySalary)}
                </td>
                <td className="px-2 py-3.5 text-right tabular-nums text-stone-900 dark:text-gold-50">
                  {formatINR(yearlySpent)}
                </td>
                <td
                  className={`px-3 py-3.5 text-right tabular-nums ${
                    yearlyBalance < 0
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {formatINR(yearlyBalance)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
};
