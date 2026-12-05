import React from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { MONTH_NAMES_PT } from '../../utils/formatters';

interface MonthSelectorProps {
  selectedYear: number;
  selectedMonth: number;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

export const MonthSelector: React.FC<MonthSelectorProps> = ({
  selectedYear,
  selectedMonth,
  onPrevMonth,
  onNextMonth,
}) => {
  const monthLabel = MONTH_NAMES_PT[selectedMonth - 1] || '';

  return (
    <div
      className="h-[54px] w-full rounded-[16px] bg-[#10232B] border border-[#254049] px-2 flex items-center justify-between shadow-sm"
      aria-label="Seletor de mês"
    >
      <button
        type="button"
        onClick={onPrevMonth}
        className="flex h-10 w-10 items-center justify-center rounded-xl text-[#A7B6C5] hover:text-[#F5F7FA] hover:bg-[#142A32] active:scale-95 transition duration-150 cursor-pointer"
        aria-label="Mês anterior"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <div className="flex items-center gap-2.5 min-w-0">
        <Calendar className="w-4 h-4 text-[#00D68F] shrink-0" />
        <span className="text-[15px] font-semibold text-[#F5F7FA] tracking-tight truncate">
          {monthLabel} <span className="text-[#A7B6C5] font-medium tabular-money">{selectedYear}</span>
        </span>
      </div>

      <button
        type="button"
        onClick={onNextMonth}
        className="flex h-10 w-10 items-center justify-center rounded-xl text-[#A7B6C5] hover:text-[#F5F7FA] hover:bg-[#142A32] active:scale-95 transition duration-150 cursor-pointer"
        aria-label="Próximo mês"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
};
