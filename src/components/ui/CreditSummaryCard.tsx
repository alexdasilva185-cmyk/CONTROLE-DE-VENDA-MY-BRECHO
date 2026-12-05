import React from 'react';
import { Gift, ChevronRight } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

interface CreditSummaryCardProps {
  activeCreditsCount: number;
  totalActiveBalance: number;
  onClick: () => void;
}

export const CreditSummaryCard: React.FC<CreditSummaryCardProps> = ({
  activeCreditsCount,
  totalActiveBalance,
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left rounded-[18px] bg-[#10232B] border border-[#254049] p-3.5 sm:p-4 transition duration-200 hover:border-[#00D68F]/40 active:scale-[0.99] cursor-pointer flex flex-col justify-between min-h-[104px] group"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00C9A7]/15 text-[#00D68F]">
          <Gift className="w-4.5 h-4.5" />
        </div>
        <div className="flex items-center gap-1 text-[11px] font-medium text-[#A7B6C5]">
          <span className="tabular-money">
            {activeCreditsCount} {activeCreditsCount === 1 ? 'cliente' : 'clientes'}
          </span>
          <ChevronRight className="w-4 h-4 text-[#718491] group-hover:text-[#00D68F] group-hover:translate-x-0.5 transition duration-150" />
        </div>
      </div>

      <div className="mt-2.5 min-w-0">
        <div className="flex items-baseline justify-between gap-1.5">
          <p className="text-[14px] font-semibold text-[#F5F7FA] leading-tight truncate">
            Vale-crédito
          </p>
        </div>
        <div className="flex items-baseline justify-between gap-1.5 mt-0.5">
          <span className="text-[11px] text-[#718491] truncate">Total a abater</span>
          <span className="text-[13px] font-bold text-[#00D68F] tabular-money shrink-0">
            {formatCurrency(totalActiveBalance)}
          </span>
        </div>
      </div>
    </button>
  );
};
