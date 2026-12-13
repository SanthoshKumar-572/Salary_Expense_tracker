import { useCallback, useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Keyboard } from '@capacitor/keyboard';
import { SplashScreen } from '@capacitor/splash-screen';
import { BarChart3, Home } from 'lucide-react';
import { ConfirmModal } from './components/ConfirmModal';
import { HeaderControls } from './components/HeaderControls';
import { HomeScreen } from './components/HomeScreen';
import { SummaryScreen } from './components/SummaryScreen';
import {
  ActiveTab,
  AllMonthsData,
  ExtraExpenseItem,
  MONTH_NAMES,
  MarketWeekKey,
  MonthData,
  ThemeMode,
} from './types/expense';
import {
  createEmptyMonthData,
  getMonthKey,
  getPrevMonth,
  hasMonthAnyData,
} from './utils/format';
import { generateAndShareMonthBill } from './utils/pdf';
import {
  loadAllMonthsData,
  loadThemeMode,
  saveAllMonthsData,
  saveThemeMode,
} from './utils/storage';

export function App() {
  const now = new Date();
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth());
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');

  const [allData, setAllData] = useState<AllMonthsData>({});
  const [loaded, setLoaded] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const cached = window.localStorage.getItem('salary_expense_tracker_theme_v1');
      if (cached === 'dark' || cached === 'light') return cached;
      if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark';
    } catch {
      // ignore
    }
    return 'light';
  });
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Initial load of offline data + theme + hide splash screen
  useEffect(() => {
    let mounted = true;
    (async () => {
      const [storedData, storedTheme] = await Promise.all([
        loadAllMonthsData(),
        loadThemeMode(),
      ]);
      if (!mounted) return;
      setAllData(storedData);
      setTheme(storedTheme);
      setLoaded(true);

      if (Capacitor.isNativePlatform()) {
        SplashScreen.hide().catch(() => {});
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  // Apply dark mode class and color-scheme on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
    if (loaded) {
      saveThemeMode(theme);
    }
  }, [theme, loaded]);

  // Persist offline data on change
  useEffect(() => {
    if (!loaded) return;
    saveAllMonthsData(allData);
  }, [allData, loaded]);

  // Track keyboard state on Android so bottom tab bar hides while typing
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const showSub = Keyboard.addListener('keyboardWillShow', () => {
      setKeyboardOpen(true);
    });
    const didShowSub = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardOpen(true);
    });
    const hideSub = Keyboard.addListener('keyboardWillHide', () => {
      setKeyboardOpen(false);
    });
    const didHideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardOpen(false);
    });

    return () => {
      showSub.then((h) => h.remove()).catch(() => {});
      didShowSub.then((h) => h.remove()).catch(() => {});
      hideSub.then((h) => h.remove()).catch(() => {});
      didHideSub.then((h) => h.remove()).catch(() => {});
    };
  }, []);

  const currentKey = getMonthKey(selectedYear, selectedMonth);
  const currentMonthData: MonthData = allData[currentKey] || createEmptyMonthData();

  const updateCurrentMonth = (updater: (prev: MonthData) => MonthData) => {
    setAllData((prevAll) => {
      const base = prevAll[currentKey] || createEmptyMonthData();
      return {
        ...prevAll,
        [currentKey]: updater(base),
      };
    });
  };

  const handlePrevMonth = () => {
    const prev = getPrevMonth(selectedYear, selectedMonth);
    setSelectedYear(prev.year);
    setSelectedMonth(prev.month);
  };

  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedYear((y) => y + 1);
      setSelectedMonth(0);
    } else {
      setSelectedMonth((m) => m + 1);
    }
  };

  const handleCopyLastMonth = () => {
    const prev = getPrevMonth(selectedYear, selectedMonth);
    const prevKey = getMonthKey(prev.year, prev.month);
    const prevData = allData[prevKey];

    if (!prevData || !hasMonthAnyData(prevData)) {
      showToast(`No data found for ${MONTH_NAMES[prev.month]} ${prev.year}`);
      return;
    }

    const cloned: MonthData = {
      salary: prevData.salary,
      expenses: { ...prevData.expenses },
      market: { ...prevData.market },
      people: { ...prevData.people },
      extras: prevData.extras.map((ex, idx) => ({
        ...ex,
        id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      })),
      itemTimestamps: {},
    };

    setAllData((prevAll) => ({
      ...prevAll,
      [currentKey]: cloned,
    }));
    showToast(`Copied from ${MONTH_NAMES[prev.month]} ${prev.year}`);
  };

  const handleConfirmClearMonth = () => {
    setAllData((prevAll) => {
      const next = { ...prevAll };
      delete next[currentKey];
      return next;
    });
    setConfirmClearOpen(false);
    showToast(`Cleared ${MONTH_NAMES[selectedMonth]} ${selectedYear}`);
  };

  const handleDownloadPdf = async () => {
    if (isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    try {
      const result = await generateAndShareMonthBill(
        selectedYear,
        selectedMonth,
        currentMonthData
      );
      if (result.shared) {
        showToast(`Saved ${result.fileName} to Documents`);
      } else {
        showToast(`Downloaded ${result.fileName}`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not create PDF bill';
      showToast(msg);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory-100 text-stone-900 dark:bg-obsidian-950 dark:text-gold-50">
      <HeaderControls
        year={selectedYear}
        month={selectedMonth}
        theme={theme}
        activeTab={activeTab}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
        onPrevYear={() => setSelectedYear((y) => y - 1)}
        onNextYear={() => setSelectedYear((y) => y + 1)}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onCopyLastMonth={handleCopyLastMonth}
        onRequestClearMonth={() => setConfirmClearOpen(true)}
      />

      <main
        className={`mx-auto max-w-xl px-4 pt-4 ${
          keyboardOpen ? 'pb-8' : 'pb-28'
        }`}
      >
        {activeTab === 'home' ? (
          <HomeScreen
            monthKey={currentKey}
            dataLoaded={loaded}
            monthData={currentMonthData}
            onChangeSalary={(salary) =>
              updateCurrentMonth((prev) => ({ ...prev, salary }))
            }
            onChangeExpense={(key, val) =>
              updateCurrentMonth((prev) => {
                const nextTimestamps = { ...(prev.itemTimestamps || {}) };
                if (val > 0) nextTimestamps[`exp:${key}`] = new Date().toISOString();
                else delete nextTimestamps[`exp:${key}`];
                return {
                  ...prev,
                  expenses: { ...prev.expenses, [key]: val },
                  itemTimestamps: nextTimestamps,
                };
              })
            }
            onChangeMarketWeek={(weekKey: MarketWeekKey, val: number) =>
              updateCurrentMonth((prev) => {
                const nextTimestamps = { ...(prev.itemTimestamps || {}) };
                if (val > 0) nextTimestamps[`mkt:${weekKey}`] = new Date().toISOString();
                else delete nextTimestamps[`mkt:${weekKey}`];
                return {
                  ...prev,
                  market: { ...prev.market, [weekKey]: val },
                  itemTimestamps: nextTimestamps,
                };
              })
            }
            onChangePerson={(key, val) =>
              updateCurrentMonth((prev) => {
                const nextTimestamps = { ...(prev.itemTimestamps || {}) };
                if (val > 0) nextTimestamps[`person:${key}`] = new Date().toISOString();
                else delete nextTimestamps[`person:${key}`];
                return {
                  ...prev,
                  people: { ...prev.people, [key]: val },
                  itemTimestamps: nextTimestamps,
                };
              })
            }
            onAddExtra={(name, amount) =>
              updateCurrentMonth((prev) => {
                const newId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
                const nextTimestamps = { ...(prev.itemTimestamps || {}) };
                if (amount > 0) nextTimestamps[`extra:${newId}`] = new Date().toISOString();
                return {
                  ...prev,
                  extras: [...prev.extras, { id: newId, name, amount }],
                  itemTimestamps: nextTimestamps,
                };
              })
            }
            onUpdateExtra={(id, patch: Partial<ExtraExpenseItem>) =>
              updateCurrentMonth((prev) => {
                const nextTimestamps = { ...(prev.itemTimestamps || {}) };
                if (patch.amount !== undefined) {
                  if (patch.amount > 0) nextTimestamps[`extra:${id}`] = new Date().toISOString();
                  else delete nextTimestamps[`extra:${id}`];
                }
                return {
                  ...prev,
                  extras: prev.extras.map((item) =>
                    item.id === id ? { ...item, ...patch } : item
                  ),
                  itemTimestamps: nextTimestamps,
                };
              })
            }
            onRemoveExtra={(id) =>
              updateCurrentMonth((prev) => {
                const nextTimestamps = { ...(prev.itemTimestamps || {}) };
                delete nextTimestamps[`extra:${id}`];
                return {
                  ...prev,
                  extras: prev.extras.filter((item) => item.id !== id),
                  itemTimestamps: nextTimestamps,
                };
              })
            }
            onDownloadPdf={handleDownloadPdf}
            isGeneratingPdf={isGeneratingPdf}
          />
        ) : (
          <SummaryScreen
            year={selectedYear}
            selectedMonth={selectedMonth}
            allData={allData}
            onSelectMonth={(monthIdx) => {
              setSelectedMonth(monthIdx);
              setActiveTab('home');
            }}
          />
        )}
      </main>

      {/* Toast message */}
      {toast && (
        <div
          className={`fixed left-1/2 z-40 -translate-x-1/2 rounded-full border border-gold-400/40 bg-velvet-800 px-4 py-2 text-center text-xs font-semibold text-gold-50 shadow-lg dark:bg-gold-500 dark:text-obsidian-950 ${
            keyboardOpen ? 'bottom-4' : 'bottom-24'
          }`}
        >
          {toast}
        </div>
      )}

      {/* Bottom Tab Bar (hidden when Android soft keyboard is open) */}
      {!keyboardOpen && (
        <nav
          aria-label="Primary navigation"
          className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-gold-200 bg-ivory-50/95 backdrop-blur dark:border-gold-900/50 dark:bg-obsidian-900/95"
        >
          <div className="mx-auto grid max-w-xl grid-cols-2">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className={`relative flex min-h-[60px] flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors ${
                activeTab === 'home'
                  ? 'text-gold-700 dark:text-gold-400'
                  : 'text-stone-500 dark:text-stone-400'
              }`}
            >
              {activeTab === 'home' && (
                <span className="gold-bar absolute top-0 h-0.5 w-16 rounded-full" />
              )}
              <Home className="h-5 w-5" />
              <span>Home</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('summary')}
              className={`relative flex min-h-[60px] flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors ${
                activeTab === 'summary'
                  ? 'text-gold-700 dark:text-gold-400'
                  : 'text-stone-500 dark:text-stone-400'
              }`}
            >
              {activeTab === 'summary' && (
                <span className="gold-bar absolute top-0 h-0.5 w-16 rounded-full" />
              )}
              <BarChart3 className="h-5 w-5" />
              <span>Summary</span>
            </button>
          </div>
        </nav>
      )}

      <ConfirmModal
        open={confirmClearOpen}
        title={`Clear ${MONTH_NAMES[selectedMonth]} ${selectedYear}?`}
        message="This will remove the salary and all expenses entered for this month."
        confirmLabel="Yes, Clear"
        onConfirm={handleConfirmClearMonth}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}

export default App;
