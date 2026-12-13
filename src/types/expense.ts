export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export interface FixedItemDef {
  key: string;
  label: string;
}

export const MONTHLY_EXPENSE_ITEMS: FixedItemDef[] = [
  { key: 'grocery', label: 'Grocery shop (grocery only)' },
  { key: 'oil', label: 'Oil' },
  { key: 'kalaingium', label: 'Kalaingium' },
  { key: 'cable', label: 'Cable' },
  { key: 'rice', label: 'Rice' },
  { key: 'snacks', label: 'Snacks' },
];

export const PEOPLE_EXPENSE_ITEMS: FixedItemDef[] = [
  { key: 'santhosh', label: 'Santhosh' },
  { key: 'sasireka', label: 'Sasireka' },
  { key: 'mahalakshmi', label: 'Mahalakshmi' },
];

export interface ExtraExpenseItem {
  id: string;
  name: string;
  amount: number;
}

export interface MonthData {
  salary: number;
  expenses: Record<string, number>;
  people: Record<string, number>;
  extras: ExtraExpenseItem[];
}

export type AllMonthsData = Record<string, MonthData>;

export type ThemeMode = 'light' | 'dark';

export type ActiveTab = 'home' | 'summary';
