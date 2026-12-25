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
  hideLabel?: boolean;
}

export const CurrencyDropdown: React.FC<CurrencyDropdownProps> = ({
  label,
  currencies,
  selectedCode,
  onSelect,
  disabled = false,
  hideLabel = false,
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

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
    <div className="relative" ref={dropdownRef}>
      {!hideLabel && (
        <label
          id={`${id}-label`}
          className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5"
        >
          {label}
        </label>
      )}

      <button
        type="button"
        aria-label={hideLabel ? `${label} currency (${selectedCurrency.code})` : undefined}
        aria-labelledby={!hideLabel ? `${id}-label` : undefined}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border transition-colors text-left focus:outline-none focus:ring-2 focus:ring-blue-500/40 ${
          isOpen
            ? 'border-blue-500 bg-white dark:bg-slate-800'
            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 hover:border-slate-300 dark:hover:border-slate-600'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={getFlagUrl(selectedCurrency.countryCode)}
            alt={`${selectedCurrency.code} flag`}
            className="w-6 h-4 rounded-xs object-cover border border-slate-200 dark:border-slate-700 flex-shrink-0"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://flagcdn.com/w40/un.png';
            }}
          />
          <div className="min-w-0">
            <span className="font-semibold text-slate-900 dark:text-white text-sm block leading-tight">
              {selectedCurrency.code}
            </span>
            <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[96px]">
              {selectedCurrency.name}
            </span>
          </div>
        </div>

        <ChevronDown
          className={`w-4 h-4 text-slate-400 transition-transform duration-150 flex-shrink-0 ${
            isOpen ? 'rotate-180 text-blue-500' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-1.5 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg overflow-hidden">
          <div className="p-2 border-b border-slate-100 dark:border-slate-800">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 absolute left-2.5 text-slate-400 pointer-events-none" />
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
                placeholder="Search code or currency..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <ul
            ref={listRef}
            role="listbox"
            tabIndex={-1}
            aria-label={`${label} currencies`}
            className="max-h-60 overflow-y-auto py-1 divide-y divide-slate-100 dark:divide-slate-800/60"
          >
            {filteredCurrencies.length === 0 ? (
              <li className="px-4 py-5 text-center text-xs text-slate-400">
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
                    className={`flex items-center justify-between px-3 py-2 cursor-pointer text-xs transition-colors ${
                      isSelected
                        ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 font-semibold'
                        : isFocused
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={getFlagUrl(curr.countryCode)}
                        alt={`${curr.code} flag`}
                        className="w-5 h-3.5 rounded-xs object-cover border border-slate-200 dark:border-slate-700 flex-shrink-0"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://flagcdn.com/w40/un.png';
                        }}
                      />
                      <span className="font-mono font-semibold w-9 text-slate-900 dark:text-slate-100">
                        {curr.code}
                      </span>
                      <span className="truncate text-slate-500 dark:text-slate-400">
                        {curr.name}
                      </span>
                    </div>

                    {isSelected && <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 flex-shrink-0 ml-2" />}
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
