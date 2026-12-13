import { Preferences } from '@capacitor/preferences';
import type { AllMonthsData, MonthData, ThemeMode } from '../types/expense';
import { normalizeMonthData } from './format';

const DATA_KEY = 'salary_expense_tracker_data_v1';
const THEME_KEY = 'salary_expense_tracker_theme_v1';

async function getRawValue(key: string): Promise<string | null> {
  try {
    const { value } = await Preferences.get({ key });
    if (value !== null) return value;
  } catch {
    // Fallback to localStorage below
  }
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

async function setRawValue(key: string, value: string): Promise<void> {
  try {
    await Preferences.set({ key, value });
  } catch {
    // Fallback handled below
  }
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota issues in restricted contexts
  }
}

export async function loadAllMonthsData(): Promise<AllMonthsData> {
  const raw = await getRawValue(DATA_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};
    const normalized: AllMonthsData = {};
    for (const [monthKey, val] of Object.entries(parsed)) {
      if (val && typeof val === 'object') {
        normalized[monthKey] = normalizeMonthData(val as Partial<MonthData>);
      }
    }
    return normalized;
  } catch {
    return {};
  }
}

export async function saveAllMonthsData(data: AllMonthsData): Promise<void> {
  await setRawValue(DATA_KEY, JSON.stringify(data));
}

export async function loadThemeMode(): Promise<ThemeMode> {
  const saved = await getRawValue(THEME_KEY);
  if (saved === 'dark' || saved === 'light') {
    return saved;
  }
  if (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

export async function saveThemeMode(theme: ThemeMode): Promise<void> {
  await setRawValue(THEME_KEY, theme);
}
