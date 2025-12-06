import React from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { Sun, Moon } from './ui/Icons';

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-full transition-colors duration-200 
                 bg-slate-100 hover:bg-slate-200 text-slate-600
                 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-300
                 border border-slate-200 dark:border-gray-700"
      aria-label="Toggle Theme"
    >
      {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
    </button>
  );
};