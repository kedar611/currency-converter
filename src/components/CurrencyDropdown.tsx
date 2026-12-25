import React, { useState, useRef, useEffect, useId } from 'react';
import type { Currency } from '../types/currency';
import { getFlagUrl } from '../services/flagMapping';
import { ChevronDown, Search, Check } from 'lucide-react';

interface CurrencyDropdownProps {
  label: string;
  currencies: Currency[];
  selectedCode: string;
  onSelect: (code: string) => void;
  disabled?: boolean;
}

export const CurrencyDropdown: React.FC<CurrencyDropdownProps> = ({
  label,
  currencies,
  selectedCode,
  onSelect,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();

  const selectedCurrency = currencies.find((c) => c.code === selectedCode) || {
    code: selectedCode,
    name: selectedCode,
    countryCode: selectedCode.slice(0, 2).toLowerCase(),
  };

  const filteredCurrencies = currencies.filter(
    (c) =>
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      c.name.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    if (isOpen) {
      setSearch('');
      setFocusedIndex(-1);
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;

    if (!isOpen) {
      if (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        break;
      case 'ArrowDown':
        e.preventDefault();
        setFocusedIndex((prev) => (prev < filteredCurrencies.length - 1 ? prev + 1 : 0));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setFocusedIndex((prev) => (prev > 0 ? prev - 1 : filteredCurrencies.length - 1));
        break;
      case 'Enter':
        e.preventDefault();
        if (focusedIndex >= 0 && focusedIndex < filteredCurrencies.length) {
          onSelect(filteredCurrencies[focusedIndex].code);
          setIsOpen(false);
        }
        break;
      default:
        break;
    }
  };

  // Scroll focused option into view
  useEffect(() => {
    if (focusedIndex >= 0 && listRef.current) {
      const activeEl = listRef.current.children[focusedIndex] as HTMLElement;
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [focusedIndex]);

  const activeOptionId =
    focusedIndex >= 0 && focusedIndex < filteredCurrencies.length
      ? `${id}-option-${filteredCurrencies[focusedIndex].code}`
      : undefined;

  return (
    <div className="relative flex-1" ref={dropdownRef}>
      <label id={`${id}-label`} className="block text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-400 mb-1.5">
        {label}
      </label>

      {/* Trigger Button */}
      <button
        type="button"
        aria-labelledby={`${id}-label`}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border transition-all duration-200 text-left focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
          isOpen
            ? 'border-indigo-500 bg-white dark:bg-slate-800 shadow-md ring-2 ring-indigo-500/20'
            : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-800/60 hover:bg-white dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={getFlagUrl(selectedCurrency.countryCode)}
            alt={`${selectedCurrency.code} flag`}
            className="w-7 h-5 rounded object-cover shadow-sm border border-slate-200/50 dark:border-slate-700 flex-shrink-0"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://flagcdn.com/w40/un.png';
            }}
          />
          <div className="min-w-0">
            <span className="font-bold text-slate-900 dark:text-white tracking-wide text-base">
              {selectedCurrency.code}
            </span>
            <span className="block text-xs text-slate-500 dark:text-slate-400 truncate max-w-[140px] sm:max-w-[180px]">
              {selectedCurrency.name}
            </span>
          </div>
        </div>

        <ChevronDown
          className={`w-5 h-5 text-slate-400 transition-transform duration-200 flex-shrink-0 ${
            isOpen ? 'rotate-180 text-indigo-500' : ''
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-50 mt-2 w-full min-w-[260px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-150">
          {/* Search Box */}
          <div className="p-2.5 border-b border-slate-100 dark:border-slate-700/60 bg-slate-50/50 dark:bg-slate-800/50">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 absolute left-3 text-slate-400 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setFocusedIndex(0);
                }}
                onKeyDown={handleKeyDown}
                aria-activedescendant={activeOptionId}
                placeholder="Search currency code or name..."
                className="w-full pl-9 pr-4 py-2 text-sm bg-white dark:bg-slate-900/90 text-slate-900 dark:text-slate-100 rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 placeholder-slate-400"
              />
            </div>
          </div>

          {/* Listbox Options */}
          <ul
            ref={listRef}
            role="listbox"
            tabIndex={-1}
            aria-label={`${label} currencies`}
            className="max-h-64 overflow-y-auto py-1 divide-y divide-slate-100/50 dark:divide-slate-800"
          >
            {filteredCurrencies.length === 0 ? (
              <li className="px-4 py-6 text-center text-sm text-slate-400">
                No currencies match &quot;{search}&quot;
              </li>
            ) : (
              filteredCurrencies.map((curr, idx) => {
                const isSelected = curr.code === selectedCode;
                const isFocused = idx === focusedIndex;

                return (
                  <li
                    key={curr.code}
                    id={`${id}-option-${curr.code}`}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onSelect(curr.code);
                      setIsOpen(false);
                    }}
                    onMouseEnter={() => setFocusedIndex(idx)}
                    className={`flex items-center justify-between px-4 py-2.5 cursor-pointer text-sm transition-colors ${
                      isSelected
                        ? 'bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold'
                        : isFocused
                        ? 'bg-slate-100 dark:bg-slate-700/60 text-slate-900 dark:text-white'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/40'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={getFlagUrl(curr.countryCode)}
                        alt={`${curr.code} flag`}
                        className="w-6 h-4 rounded object-cover shadow-xs border border-slate-200/40 dark:border-slate-700 flex-shrink-0"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://flagcdn.com/w40/un.png';
                        }}
                      />
                      <span className="font-mono font-bold w-12 text-slate-900 dark:text-slate-100">
                        {curr.code}
                      </span>
                      <span className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {curr.name}
                      </span>
                    </div>

                    {isSelected && <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 flex-shrink-0 ml-2" />}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
};
