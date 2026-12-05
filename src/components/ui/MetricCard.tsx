import React from 'react';

interface MetricCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  sublabel?: string;
  tone?: 'default' | 'positive' | 'negative' | 'cost';
  compact?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  icon,
  label,
  value,
  sublabel,
  tone = 'default',
  compact = false,
}) => {
  const valueColorClass =
    tone === 'positive'
      ? 'text-[#00D68F]'
      : tone === 'negative'
      ? 'text-[#F87171]'
      : tone === 'cost'
      ? 'text-[#F5CB55]'
      : 'text-[#F5F7FA]';

  const iconColorClass =
    tone === 'positive'
      ? 'text-[#00D68F]'
      : tone === 'negative'
      ? 'text-[#F87171]'
      : tone === 'cost'
      ? 'text-[#F5CB55]'
      : 'text-[#A7B6C5]';

  return (
    <div
      className={`rounded-[16px] bg-[#0B1A21]/85 border border-[#254049]/85 flex flex-col justify-between ${
        compact ? 'p-3' : 'p-3.5 sm:p-4'
      }`}
    >
      <div className="flex items-center gap-1.5 min-w-0">
        <span className={`${iconColorClass} shrink-0`}>{icon}</span>
        <span className="text-[11px] sm:text-[12px] font-medium text-[#A7B6C5] truncate">
          {label}
        </span>
      </div>
      <p
        className={`mt-1.5 font-bold tabular-money tracking-tight leading-tight truncate ${
          compact ? 'text-[16px] sm:text-[18px]' : 'text-[20px] sm:text-[22px]'
        } ${valueColorClass}`}
      >
        {value}
      </p>
      {sublabel && (
        <span className="text-[11px] text-[#718491] mt-0.5 truncate block">{sublabel}</span>
      )}
    </div>
  );
};
