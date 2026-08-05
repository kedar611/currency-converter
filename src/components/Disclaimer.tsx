import React from 'react';
import { Info } from 'lucide-react';

export const Disclaimer: React.FC = () => {
  return (
    <div className="bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 text-indigo-950 dark:text-indigo-200 shadow-xs">
      <div className="p-2 rounded-xl bg-indigo-600 text-white flex-shrink-0 mt-0.5">
        <Info className="w-4 h-4" />
      </div>
      <div className="text-xs sm:text-sm leading-relaxed">
        <strong className="font-semibold block mb-0.5 text-indigo-900 dark:text-indigo-100">
          Official Exchange Rate Disclaimer
        </strong>
        Exchange rates are provided by a trusted currency exchange rate API and are updated daily. Conversion calculations are based on the latest available exchange rates.
      </div>
    </div>
  );
};
