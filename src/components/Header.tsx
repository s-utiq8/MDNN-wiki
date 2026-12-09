import React from 'react';
import { WikiSection } from '../types/wiki';
import { User } from 'firebase/auth';

interface HeaderProps {
  activeSection: WikiSection;
  onSelectSection: (section: WikiSection) => void;
  user: User | null;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: { id: WikiSection; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'characters', label: 'Characters' },
  { id: 'catalog', label: 'Items & Species' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'world', label: 'Districts & Time' },
];

export function Header({
  activeSection,
  onSelectSection,
  user,
  authLoading,
  onSignIn,
  onSignOut,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 dark:border-slate-800/90 bg-[#FAF7F0]/95 dark:bg-[#0D1017]/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onSelectSection('overview')}
          className="font-editorial text-xl sm:text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700"
        >
          Mystic Day &amp; Night
        </button>

        <nav
          aria-label="주 메뉴"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600 dark:text-stone-300"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`py-1.5 border-b-2 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700 ${
                  isActive
                    ? 'border-[#8C4A27] dark:border-[#C89B54] text-stone-950 dark:text-white font-semibold'
                    : 'border-transparent hover:text-stone-950 dark:hover:text-white hover:border-stone-300 dark:hover:border-slate-700'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          {authLoading ? (
            <span className="px-4 py-2 text-xs font-medium text-stone-500 dark:text-stone-400 whitespace-nowrap shrink-0">
              확인 중...
            </span>
          ) : user ? (
            <button
              type="button"
              onClick={onSignOut}
              title={user.email ?? '로그아웃'}
              className="px-4 py-2 text-xs font-medium border border-stone-300 dark:border-slate-700 text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-slate-800 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
            >
              로그아웃
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="px-4 py-2 text-xs font-semibold bg-[#8C4A27] hover:bg-[#733B1D] dark:bg-[#C89B54] dark:hover:bg-[#B58842] text-white dark:text-stone-950 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
            >
              Google 로그인
            </button>
          )}
        </div>
      </div>

      {/* Mobile navigation strip */}
      <nav
        aria-label="모바일 메뉴"
        className="md:hidden border-t border-stone-200/70 dark:border-slate-800/80 px-4 py-1.5 flex items-center gap-4 overflow-x-auto text-xs font-medium"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'border-[#8C4A27] dark:border-[#C89B54] text-stone-950 dark:text-white font-semibold'
                  : 'border-transparent text-stone-600 dark:text-stone-400'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
