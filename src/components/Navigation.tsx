import React from 'react';
import { ClipboardList, Users, UserPlus, Settings as SettingsIcon } from 'lucide-react';

export type ActiveTab = 'daily' | 'bills' | 'guests' | 'settings';

interface NavigationProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
}

const TABS: Array<{ id: ActiveTab; label: string; icon: React.ReactNode }> = [
  { id: 'daily', label: 'Daily', icon: <ClipboardList className="w-5 h-5" /> },
  { id: 'bills', label: 'Bills', icon: <Users className="w-5 h-5" /> },
  { id: 'guests', label: 'Guests', icon: <UserPlus className="w-5 h-5" /> },
  { id: 'settings', label: 'Settings', icon: <SettingsIcon className="w-5 h-5" /> },
];

export const Navigation: React.FC<NavigationProps> = ({ activeTab, onChangeTab }) => {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="Main Navigation"
    >
      <div className="max-w-2xl mx-auto grid grid-cols-4 h-14">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onChangeTab(tab.id)}
            className={`flex flex-col items-center justify-center space-y-1 transition active:scale-95 ${
              activeTab === tab.id
                ? 'text-amber-600 dark:text-amber-400 font-semibold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            {tab.icon}
            <span className="text-[11px]">{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};
