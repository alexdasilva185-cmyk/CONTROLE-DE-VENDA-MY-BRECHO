import React from 'react';

export type PeriodOption = 'today' | '7d' | '15d' | '30d';

interface PeriodSelectorProps {
  value: PeriodOption;
  onChange: (value: PeriodOption) => void;
}

const OPTIONS: { id: PeriodOption; label: string }[] = [
  { id: 'today', label: 'Hoje' },
  { id: '7d', label: '7 dias' },
  { id: '15d', label: '15 dias' },
  { id: '30d', label: '30 dias' },
];

export const PeriodSelector: React.FC<PeriodSelectorProps> = ({ value, onChange }) => {
  return (
    <div
      role="tablist"
      aria-label="Filtro de período"
      className="grid grid-cols-4 gap-1 p-1 rounded-[14px] bg-[#0B1A21] border border-[#254049]/80"
    >
      {OPTIONS.map((opt) => {
        const isActive = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(opt.id)}
            className={`min-h-[38px] px-2 rounded-[10px] text-[12px] sm:text-[13px] font-semibold whitespace-nowrap transition duration-150 cursor-pointer flex items-center justify-center ${
              isActive
                ? 'bg-[#00D68F] text-[#071218] font-bold shadow-sm'
                : 'text-[#A7B6C5] hover:text-[#F5F7FA] hover:bg-[#142A32]/60'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};
