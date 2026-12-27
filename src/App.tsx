import React, { useEffect, useState } from 'react';
import { DailyRegister } from './pages/DailyRegister';
import { StudentsBillsPage } from './pages/StudentsBills';
import { GuestsPage } from './pages/Guests';
import { SettingsPage } from './pages/Settings';
import { Navigation, ActiveTab } from './components/Navigation';
import { useCanteenStore } from './store/canteenStore';
import { getTodayISODate } from './utils/nepaliDate';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('daily');
  const [currentDate, setCurrentDate] = useState<string>(getTodayISODate());
  const [focusStudentId, setFocusStudentId] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return (
      localStorage.getItem('canteen_theme') === 'dark' ||
      (!('canteen_theme' in localStorage) &&
        window.matchMedia('(prefers-color-scheme: dark)').matches)
    );
  });

  const runCatchup = useCanteenStore((state) => state.runCatchup);

  // Auto-mark missing days for active students on mount and when app regains focus.
  useEffect(() => {
    runCatchup();

    const handleVisible = () => {
      if (document.visibilityState === 'visible') runCatchup();
    };

    document.addEventListener('visibilitychange', handleVisible);
    window.addEventListener('focus', handleVisible);

    return () => {
      document.removeEventListener('visibilitychange', handleVisible);
      window.removeEventListener('focus', handleVisible);
    };
  }, [runCatchup]);

  // Sync dark mode class with HTML element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('canteen_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('canteen_theme', 'light');
    }
  }, [isDarkMode]);

  const handleEditDate = (isoDate: string, studentId: string) => {
    setCurrentDate(isoDate);
    setFocusStudentId(studentId);
    setActiveTab('daily');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {activeTab === 'daily' && (
        <DailyRegister
          currentDate={currentDate}
          onDateChange={(date) => {
            setCurrentDate(date);
            setFocusStudentId(null);
          }}
          focusStudentId={focusStudentId}
          onGoToBills={() => setActiveTab('bills')}
        />
      )}

      {activeTab === 'bills' && <StudentsBillsPage onEditDate={handleEditDate} />}

      {activeTab === 'guests' && <GuestsPage />}

      {activeTab === 'settings' && (
        <SettingsPage
          isDarkMode={isDarkMode}
          onToggleDarkMode={() => setIsDarkMode((prev) => !prev)}
        />
      )}

      <Navigation
        activeTab={activeTab}
        onChangeTab={(tab) => {
          setActiveTab(tab);
          if (tab !== 'daily') setFocusStudentId(null);
        }}
      />
    </div>
  );
};

export default App;
