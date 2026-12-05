import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  compact?: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  compact = false,
}) => {
  return (
    <div
      className={`rounded-[20px] bg-[#10232B] border border-[#254049] text-center flex flex-col items-center justify-center ${
        compact ? 'px-5 py-7' : 'px-6 py-10'
      }`}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#142A32] border border-[#254049] text-[#00D68F] mb-3.5">
        {icon}
      </div>
      <h3 className="text-[15px] font-semibold text-[#F5F7FA]">{title}</h3>
      <p className="text-[13px] text-[#A7B6C5] mt-1 max-w-xs leading-relaxed">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};
