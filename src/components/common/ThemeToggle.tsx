import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { cx } from '../../utils/helpers';

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export default function ThemeToggle({ compact = false, className }: ThemeToggleProps) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={(e) => toggleTheme(e)}
      aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={cx(
        'group relative inline-flex items-center justify-center gap-2 rounded-[5px] border transition-all duration-300 cursor-pointer active:scale-95 overflow-hidden shrink-0 select-none',
        compact ? 'h-8 px-2.5 text-[11px]' : 'h-10 px-3 text-xs',
        isDark
          ? 'bg-[#1D1B38] border-[#383366] hover:border-[#8B5CF6] text-violet-100 shadow-[0_0_16px_rgba(139,92,246,0.18)]'
          : 'bg-[#F8FAFC] border-[#E6EAF4] hover:bg-[#F5F3FF] hover:border-violet-200 text-[#1E1B4B] shadow-2xs',
        className
      )}
    >
      {/* Subtle Ambient Aura on Hover */}
      <span
        className={cx(
          'pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300',
          isDark
            ? 'bg-gradient-to-r from-[#4F46E5]/15 via-[#7C3AED]/20 to-[#A855F7]/15'
            : 'bg-gradient-to-r from-amber-500/10 via-violet-500/10 to-indigo-500/10'
        )}
      />

      {/* Morphing Sun / Moon Icon Stage */}
      <span className="relative w-4 h-4 flex items-center justify-center shrink-0">
        <Sun
          className={cx(
            'absolute h-4 w-4 text-amber-500 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]',
            isDark
              ? 'opacity-0 -rotate-90 scale-0'
              : 'opacity-100 rotate-0 scale-100 group-hover:rotate-45'
          )}
        />
        <Moon
          className={cx(
            'absolute h-4 w-4 text-[#C4B5FD] transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]',
            isDark
              ? 'opacity-100 rotate-0 scale-100 group-hover:-rotate-12'
              : 'opacity-0 rotate-90 scale-0'
          )}
        />
      </span>

      {/* Crisp Mode Label */}
      {!compact && (
        <span className="relative hidden md:inline font-bold tracking-tight">
          {isDark ? 'Dark' : 'Light'}
        </span>
      )}
    </button>
  );
}

