import React from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

interface ToastNotificationProps {
  message: string | null;
  variant?: ToastVariant;
  onDismiss?: () => void;
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({
  message,
  variant = 'success',
  onDismiss,
}) => {
  if (!message) return null;

  const styles: Record<ToastVariant, { border: string; icon: React.ReactNode; text: string }> = {
    success: {
      border: 'border-[#00D68F]/40',
      text: 'text-[#F5F7FA]',
      icon: <CheckCircle2 className="w-4 h-4 text-[#00D68F] shrink-0" />,
    },
    error: {
      border: 'border-[#F87171]/45',
      text: 'text-[#F5F7FA]',
      icon: <AlertTriangle className="w-4 h-4 text-[#F87171] shrink-0" />,
    },
    warning: {
      border: 'border-[#F5CB55]/45',
      text: 'text-[#F5F7FA]',
      icon: <AlertTriangle className="w-4 h-4 text-[#F5CB55] shrink-0" />,
    },
    info: {
      border: 'border-[#254049]',
      text: 'text-[#F5F7FA]',
      icon: <Info className="w-4 h-4 text-[#00C9A7] shrink-0" />,
    },
  };

  const current = styles[variant];

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[92vw] sm:max-w-md rounded-2xl bg-[#10232B]/95 backdrop-blur-md border ${current.border} px-4 py-3 shadow-2xl flex items-center gap-2.5 transition-all duration-200`}
    >
      {current.icon}
      <span className={`text-[13px] font-medium leading-snug ${current.text}`}>{message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="ml-1 p-1 rounded-lg text-[#718491] hover:text-[#F5F7FA] hover:bg-[#142A32] transition cursor-pointer"
          aria-label="Fechar aviso"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
