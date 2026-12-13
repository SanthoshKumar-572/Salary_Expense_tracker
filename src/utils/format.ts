import {
  MARKET_WEEK_KEYS,
  MONTHLY_EXPENSE_ITEMS,
  PEOPLE_EXPENSE_ITEMS,
  type MarketWeeks,
  type MonthData,
} from '../types/expense';

const inrNumberFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const sign = safe < 0 ? '-' : '';
  return `${sign}₹${inrNumberFormatter.format(Math.abs(safe))}`;
}

export function formatRs(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const sign = safe < 0 ? '-' : '';
  return `${sign}Rs. ${inrNumberFormatter.format(Math.abs(safe))}`;
}

export function formatPercent(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe.toFixed(1)}%`;
}

export function formatSpentTime(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(d);
}

export function getMonthKey(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}

export function getPrevMonth(year: number, monthIndex: number): { year: number; month: number } {
  if (monthIndex === 0) {
    return { year: year - 1, month: 11 };
  }
  return { year, month: monthIndex - 1 };
}

export function createEmptyMonthData(): MonthData {
  const expenses: Record<string, number> = {};
  for (const item of MONTHLY_EXPENSE_ITEMS) {
    expenses[item.key] = 0;
  }
  const market: MarketWeeks = { w1: 0, w2: 0, w3: 0, w4: 0 };
  const people: Record<string, number> = {};
  for (const item of PEOPLE_EXPENSE_ITEMS) {
    people[item.key] = 0;
  }
  return {
    salary: 0,
    expenses,
    market,
    people,
    extras: [],
    itemTimestamps: {},
  };
}

export function normalizeMonthData(raw?: Partial<MonthData>): MonthData {
  const empty = createEmptyMonthData();
  if (!raw) return empty;

  const expenses: Record<string, number> = { ...empty.expenses };
  if (raw.expenses) {
    for (const item of MONTHLY_EXPENSE_ITEMS) {
      const val = Number(raw.expenses[item.key]);
      expenses[item.key] = Number.isFinite(val) && val > 0 ? val : 0;
    }
  }

  const market: MarketWeeks = { ...empty.market };
  if (raw.market) {
    for (const wk of MARKET_WEEK_KEYS) {
      const val = Number(raw.market[wk]);
      market[wk] = Number.isFinite(val) && val > 0 ? val : 0;
    }
  }

  const people: Record<string, number> = { ...empty.people };
  if (raw.people) {
    for (const item of PEOPLE_EXPENSE_ITEMS) {
      const val = Number(raw.people[item.key]);
      people[item.key] = Number.isFinite(val) && val > 0 ? val : 0;
    }
  }

  const extras = Array.isArray(raw.extras)
    ? raw.extras.map((ex) => ({
        id: String(ex.id || `${Date.now()}-${Math.random()}`),
        name: String(ex.name || ''),
        amount: Number.isFinite(Number(ex.amount)) && Number(ex.amount) > 0 ? Number(ex.amount) : 0,
      }))
    : [];

  const salary = Number.isFinite(Number(raw.salary)) && Number(raw.salary) > 0 ? Number(raw.salary) : 0;

  const itemTimestamps: Record<string, string> = {};
  if (raw.itemTimestamps && typeof raw.itemTimestamps === 'object') {
    for (const [k, v] of Object.entries(raw.itemTimestamps)) {
      if (typeof v === 'string' && v.trim()) {
        itemTimestamps[k] = v;
      }
    }
  }

  return { salary, expenses, market, people, extras, itemTimestamps };
}

export interface MonthTotals {
  salary: number;
  monthlyTotal: number;
  marketTotal: number;
  peopleTotal: number;
  extrasTotal: number;
  totalSpent: number;
  balance: number;
  spentPct: number;
  savedPct: number;
  isOverBudget: boolean;
}

export function calculateMonthTotals(data: MonthData): MonthTotals {
  const salary = data.salary || 0;
  const fixedMonthlyTotal = MONTHLY_EXPENSE_ITEMS.reduce(
    (sum, item) => sum + (data.expenses[item.key] || 0),
    0
  );
  const marketTotal = MARKET_WEEK_KEYS.reduce(
    (sum, wk) => sum + (data.market?.[wk] || 0),
    0
  );
  const monthlyTotal = fixedMonthlyTotal + marketTotal;
  const peopleTotal = PEOPLE_EXPENSE_ITEMS.reduce(
    (sum, item) => sum + (data.people[item.key] || 0),
    0
  );
  const extrasTotal = data.extras.reduce((sum, item) => sum + (item.amount || 0), 0);

  const totalSpent = monthlyTotal + peopleTotal + extrasTotal;
  const balance = salary - totalSpent;
  const isOverBudget = totalSpent > salary;

  let spentPct = 0;
  let savedPct = 0;
  if (salary > 0) {
    spentPct = (totalSpent / salary) * 100;
    savedPct = ((salary - totalSpent) / salary) * 100;
  }

  return {
    salary,
    monthlyTotal,
    marketTotal,
    peopleTotal,
    extrasTotal,
    totalSpent,
    balance,
    spentPct,
    savedPct,
    isOverBudget,
  };
}

export function hasMonthAnyData(data: MonthData): boolean {
  if (data.salary > 0) return true;
  if (Object.values(data.expenses).some((v) => v > 0)) return true;
  if (data.market && Object.values(data.market).some((v) => v > 0)) return true;
  if (Object.values(data.people).some((v) => v > 0)) return true;
  if (data.extras.some((ex) => ex.amount > 0 || ex.name.trim().length > 0)) return true;
  return false;
}
