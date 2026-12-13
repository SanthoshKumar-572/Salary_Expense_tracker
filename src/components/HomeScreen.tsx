import React, { useState } from 'react';
import { FileDown, Plus, Sparkles, Trash2 } from 'lucide-react';
import {
  MONTHLY_EXPENSE_ITEMS,
  PEOPLE_EXPENSE_ITEMS,
  type ExtraExpenseItem,
  type MonthData,
} from '../types/expense';
import { calculateMonthTotals, formatINR, formatPercent } from '../utils/format';
import { AmountInput } from './AmountInput';
import { MonthlySpendingGraph } from './SpendingCharts';

interface HomeScreenProps {
  monthData: MonthData;
  onChangeSalary: (value: number) => void;
  onChangeExpense: (key: string, value: number) => void;
  onChangePerson: (key: string, value: number) => void;
  onAddExtra: (name: string, amount: number) => void;
  onUpdateExtra: (id: string, patch: Partial<ExtraExpenseItem>) => void;
  onRemoveExtra: (id: string) => void;
  onDownloadPdf: () => void;
  isGeneratingPdf: boolean;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  monthData,
  onChangeSalary,
  onChangeExpense,
  onChangePerson,
  onAddExtra,
  onUpdateExtra,
  onRemoveExtra,
  onDownloadPdf,
  isGeneratingPdf,
}) => {
  const [newExtraName, setNewExtraName] = useState('');
  const [newExtraAmount, setNewExtraAmount] = useState(0);

  const totals = calculateMonthTotals(monthData);

  const renderItemPercent = (amount: number) => {
    if (totals.salary <= 0) {
      return (
        <span className="text-xs font-medium text-stone-400 dark:text-stone-500">
          0.0%
        </span>
      );
    }
    const pct = (amount / totals.salary) * 100;
    return (
      <span className="rounded-md border border-gold-200 bg-gold-100/80 px-1.5 py-0.5 text-xs font-semibold tabular-nums text-gold-900 dark:border-gold-800/60 dark:bg-gold-900/30 dark:text-gold-300">
        {formatPercent(pct)}
      </span>
    );
  };

  const handleAddExtraSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newExtraName.trim();
    if (!trimmed && newExtraAmount <= 0) return;
    onAddExtra(trimmed || 'Extra item', newExtraAmount);
    setNewExtraName('');
    setNewExtraAmount(0);
  };

  const progressWidth =
    totals.salary > 0
      ? Math.min(100, Math.max(0, totals.spentPct))
      : totals.totalSpent > 0
      ? 100
      : 0;

  return (
    <div className="space-y-4">
      {/* Step 1: Salary */}
      <section className="rounded-2xl border border-gold-300/80 bg-gradient-to-br from-ivory-50 via-gold-50/70 to-gold-100/40 p-4 shadow-sm dark:border-gold-800/70 dark:from-obsidian-900 dark:via-obsidian-900 dark:to-obsidian-800">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-gold-500 to-gold-700 text-xs font-bold text-white shadow-sm">
              1
            </span>
            <div>
              <h2 className="font-serif text-base font-bold text-velvet-800 dark:text-gold-100">
                This Month&apos;s Salary
              </h2>
              <p className="text-xs text-stone-600 dark:text-stone-400">
                Enter your total take-home salary
              </p>
            </div>
          </div>
          <Sparkles className="h-4 w-4 text-gold-600 dark:text-gold-400" />
        </div>

        <AmountInput
          id="salary-input"
          size="lg"
          value={monthData.salary}
          onChange={onChangeSalary}
          ariaLabel="This month's salary"
        />
      </section>

      {/* Step 2: Expenses */}
      <section className="rounded-2xl border border-gold-200 bg-ivory-50 p-4 shadow-sm dark:border-gold-900/60 dark:bg-obsidian-900">
        <div className="mb-4 flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-gold-500 to-gold-700 text-xs font-bold text-white shadow-sm">
            2
          </span>
          <div>
            <h2 className="font-serif text-base font-bold text-velvet-800 dark:text-gold-100">
              Expense Ledger
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Percentage next to each item is of salary
            </p>
          </div>
        </div>

        {/* Monthly expenses */}
        <div>
          <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
            Monthly expenses
          </h3>
          <div className="space-y-2.5">
            {MONTHLY_EXPENSE_ITEMS.map((item) => {
              const amount = monthData.expenses[item.key] || 0;
              return (
                <div
                  key={item.key}
                  className="grid grid-cols-[1fr_auto] items-center gap-2.5"
                >
                  <label
                    htmlFor={`exp-${item.key}`}
                    className="text-sm font-medium text-stone-800 dark:text-stone-200"
                  >
                    {item.label}
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="w-32 sm:w-36">
                      <AmountInput
                        id={`exp-${item.key}`}
                        value={amount}
                        onChange={(val) => onChangeExpense(item.key, val)}
                        ariaLabel={item.label}
                      />
                    </div>
                    <div className="w-14 text-right">{renderItemPercent(amount)}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <hr className="my-4 border-gold-200/80 dark:border-gold-900/50" />

        {/* Other (people) */}
        <div>
          <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
            Other (people)
          </h3>
          <div className="space-y-2.5">
            {PEOPLE_EXPENSE_ITEMS.map((item) => {
              const amount = monthData.people[item.key] || 0;
              return (
                <div
                  key={item.key}
                  className="grid grid-cols-[1fr_auto] items-center gap-2.5"
                >
                  <label
                    htmlFor={`person-${item.key}`}
                    className="text-sm font-medium text-stone-800 dark:text-stone-200"
                  >
                    {item.label}
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="w-32 sm:w-36">
                      <AmountInput
                        id={`person-${item.key}`}
                        value={amount}
                        onChange={(val) => onChangePerson(item.key, val)}
                        ariaLabel={item.label}
                      />
                    </div>
                    <div className="w-14 text-right">{renderItemPercent(amount)}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <hr className="my-4 border-gold-200/80 dark:border-gold-900/50" />

        {/* Extra items */}
        <div>
          <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
            Extra items
          </h3>

          {monthData.extras.length > 0 && (
            <div className="mb-3 space-y-2.5">
              {monthData.extras.map((extra) => (
                <div
                  key={extra.id}
                  className="flex flex-wrap items-center gap-2 rounded-xl border border-gold-200 bg-ivory-100/70 p-2 dark:border-gold-900/60 dark:bg-obsidian-800/60"
                >
                  <input
                    type="text"
                    value={extra.name}
                    placeholder="Item name"
                    onFocus={(e) => {
                      const target = e.currentTarget;
                      window.setTimeout(() => {
                        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }, 260);
                    }}
                    onChange={(e) => onUpdateExtra(extra.id, { name: e.target.value })}
                    className="min-h-[44px] min-w-[120px] flex-1 rounded-lg border border-gold-200 bg-ivory-50 px-3 text-sm font-medium text-stone-900 focus:border-gold-600 focus:outline-none dark:border-gold-800/60 dark:bg-obsidian-900 dark:text-gold-50"
                  />
                  <div className="w-28 sm:w-32">
                    <AmountInput
                      value={extra.amount}
                      onChange={(val) => onUpdateExtra(extra.id, { amount: val })}
                      ariaLabel={extra.name || 'Extra item amount'}
                    />
                  </div>
                  <div className="w-12 text-right">{renderItemPercent(extra.amount)}</div>
                  <button
                    type="button"
                    onClick={() => onRemoveExtra(extra.id)}
                    aria-label={`Remove ${extra.name || 'extra item'}`}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-velvet-700 hover:bg-velvet-50 active:scale-95 dark:text-red-400 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Add new extra item form */}
          <form
            onSubmit={handleAddExtraSubmit}
            className="rounded-xl border border-dashed border-gold-300 bg-gold-50/50 p-3 dark:border-gold-800/70 dark:bg-obsidian-800/40"
          >
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_140px]">
              <input
                type="text"
                value={newExtraName}
                placeholder="Add item name (e.g. Milk, Petrol)"
                onFocus={(e) => {
                  const target = e.currentTarget;
                  window.setTimeout(() => {
                    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }, 260);
                }}
                onChange={(e) => setNewExtraName(e.target.value)}
                className="min-h-[46px] rounded-xl border border-gold-200 bg-ivory-50 px-3 text-sm font-medium text-stone-900 placeholder:text-stone-400 focus:border-gold-600 focus:outline-none dark:border-gold-800/60 dark:bg-obsidian-900 dark:text-gold-50"
              />
              <AmountInput
                value={newExtraAmount}
                onChange={setNewExtraAmount}
                ariaLabel="New extra item amount"
              />
            </div>
            <button
              type="submit"
              className="mt-2.5 flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-velvet-800 px-4 text-sm font-semibold text-gold-50 shadow-sm active:scale-[0.98] dark:bg-gold-700 dark:text-white"
            >
              <Plus className="h-4 w-4" />
              <span>Add extra item</span>
            </button>
          </form>
        </div>
      </section>

      {/* Step 3: Balance card */}
      <section className="rounded-2xl border border-gold-300 bg-ivory-50 p-4 shadow-sm dark:border-gold-800/70 dark:bg-obsidian-900">
        <div className="mb-3 flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-gold-500 to-gold-700 text-xs font-bold text-white shadow-sm">
            3
          </span>
          <h2 className="font-serif text-base font-bold text-velvet-800 dark:text-gold-100">
            Balance Summary
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-gold-200/80 bg-ivory-100/80 p-3 dark:border-gold-900/50 dark:bg-obsidian-800/80">
            <p className="text-xs font-medium text-stone-500 dark:text-stone-400">
              Total Spent
            </p>
            <p className="mt-1 text-lg font-bold tabular-nums text-stone-900 dark:text-gold-50">
              {formatINR(totals.totalSpent)}
            </p>
          </div>

          <div className="rounded-xl border border-gold-200/80 bg-ivory-100/80 p-3 dark:border-gold-900/50 dark:bg-obsidian-800/80">
            <p className="text-xs font-medium text-stone-500 dark:text-stone-400">
              Balance Left
            </p>
            <p
              className={`mt-1 text-lg font-bold tabular-nums ${
                totals.isOverBudget
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-emerald-700 dark:text-emerald-400'
              }`}
            >
              {formatINR(totals.balance)}
            </p>
          </div>

          <div className="rounded-xl border border-gold-200/80 bg-ivory-100/80 p-3 dark:border-gold-900/50 dark:bg-obsidian-800/80">
            <p className="text-xs font-medium text-stone-500 dark:text-stone-400">
              Spent %
            </p>
            <p
              className={`mt-1 text-base font-bold tabular-nums ${
                totals.isOverBudget
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-stone-900 dark:text-gold-50'
              }`}
            >
              {formatPercent(totals.spentPct)}
            </p>
          </div>

          <div className="rounded-xl border border-gold-200/80 bg-ivory-100/80 p-3 dark:border-gold-900/50 dark:bg-obsidian-800/80">
            <p className="text-xs font-medium text-stone-500 dark:text-stone-400">
              Saved %
            </p>
            <p
              className={`mt-1 text-base font-bold tabular-nums ${
                totals.savedPct < 0
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-emerald-700 dark:text-emerald-400'
              }`}
            >
              {formatPercent(totals.savedPct)}
            </p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
            <span className="text-stone-600 dark:text-stone-300">
              Spending Progress
            </span>
            <span
              className={
                totals.isOverBudget
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-gold-700 dark:text-gold-300'
              }
            >
              {totals.salary > 0
                ? `${formatPercent(totals.spentPct)} of salary`
                : totals.totalSpent > 0
                ? 'Over budget (salary ₹0)'
                : '0.0%'}
            </span>
          </div>
          <div className="h-3.5 w-full overflow-hidden rounded-full bg-gold-100 dark:bg-obsidian-800">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                totals.isOverBudget ? 'bg-red-600' : 'gold-bar'
              }`}
              style={{ width: `${progressWidth}%` }}
            />
          </div>
          {totals.isOverBudget && (
            <p className="mt-2 text-xs font-semibold text-red-600 dark:text-red-400">
              Over budget by {formatINR(Math.abs(totals.balance))}
            </p>
          )}
        </div>
      </section>

      {/* Visual Spending Graph */}
      <MonthlySpendingGraph monthData={monthData} />

      {/* Big PDF Download Button */}
      <button
        type="button"
        onClick={onDownloadPdf}
        disabled={isGeneratingPdf}
        className="flex min-h-[58px] w-full items-center justify-center gap-2.5 rounded-2xl border border-gold-400/50 bg-gradient-to-r from-gold-700 via-gold-600 to-gold-700 px-5 text-base font-bold text-white shadow-lg shadow-gold-700/25 active:scale-[0.98] disabled:opacity-60"
      >
        <FileDown className="h-5 w-5" />
        <span>
          {isGeneratingPdf ? 'Generating PDF...' : 'Download month bill (PDF)'}
        </span>
      </button>
    </div>
  );
};
