import React, { useRef } from 'react';

interface QuickActionButtonProps {
  variant: 'sale' | 'cost';
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

export const QuickActionButton: React.FC<QuickActionButtonProps> = ({
  variant,
  icon,
  label,
  onClick,
  disabled = false,
}) => {
  const lastClickRef = useRef<number>(0);

  const handleSafeClick = () => {
    const now = Date.now();
    if (now - lastClickRef.current < 350) return;
    lastClickRef.current = now;
    onClick();
  };

  if (variant === 'sale') {
    return (
      <button
        type="button"
        onClick={handleSafeClick}
        disabled={disabled}
        className="btn-primary-green min-h-[52px] w-full rounded-[14px] px-4 flex items-center justify-center gap-2 text-[14px] font-bold whitespace-nowrap cursor-pointer disabled:opacity-50"
      >
        {icon}
        <span>{label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleSafeClick}
      disabled={disabled}
      className="min-h-[52px] w-full rounded-[14px] px-4 bg-[#0B1A21] hover:bg-[#142A32] border border-[#F5CB55]/75 hover:border-[#F5CB55] text-[#F5F7FA] flex items-center justify-center gap-2 text-[14px] font-semibold whitespace-nowrap transition duration-150 active:scale-[0.98] cursor-pointer disabled:opacity-50"
    >
      <span className="text-[#F5CB55]">{icon}</span>
      <span>{label}</span>
    </button>
  );
};
