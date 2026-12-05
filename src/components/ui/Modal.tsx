import React, { useEffect } from 'react';
import { X, AlertTriangle } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  icon?: React.ReactNode;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  maxWidthClass = 'max-w-md',
  children,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#030A0E]/80 backdrop-blur-sm p-0 sm:p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${maxWidthClass} rounded-t-[24px] sm:rounded-[24px] bg-[#10232B] border border-[#254049] text-[#F5F7FA] shadow-2xl flex flex-col max-h-[92vh] overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag affordance */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-0.5">
          <span className="h-1 w-10 rounded-full bg-[#254049]" />
        </div>

        {title && (
          <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3.5 border-b border-[#254049]/80 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              {icon && <div className="shrink-0">{icon}</div>}
              <div className="min-w-0">
                <h2 className="text-[16px] font-semibold text-[#F5F7FA] leading-tight truncate">
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-[12px] text-[#A7B6C5] mt-0.5 truncate">{subtitle}</p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#142A32] border border-[#254049] text-[#A7B6C5] hover:text-[#F5F7FA] hover:border-[#355865] transition cursor-pointer"
              aria-label="Fechar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning';
  isLoading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirmar exclusão',
  cancelLabel = 'Cancelar',
  variant = 'danger',
  isLoading = false,
}) => {
  if (!isOpen) return null;

  const isDanger = variant === 'danger';

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-sm">
      <div className="p-5 space-y-4">
        <div className="flex items-start gap-3.5">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${
              isDanger
                ? 'bg-[#F87171]/15 border-[#F87171]/35 text-[#F87171]'
                : 'bg-[#F5CB55]/15 border-[#F5CB55]/35 text-[#F5CB55]'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[16px] font-semibold text-[#F5F7FA] leading-snug">{title}</h3>
            <p className="text-[13px] text-[#A7B6C5] leading-relaxed mt-1">{description}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 min-h-[44px] rounded-[14px] bg-[#142A32] hover:bg-[#193540] border border-[#254049] text-[13px] font-semibold text-[#A7B6C5] hover:text-[#F5F7FA] transition cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`flex-1 min-h-[44px] rounded-[14px] text-[13px] font-bold transition cursor-pointer disabled:opacity-50 ${
              isDanger
                ? 'bg-[#F87171] hover:bg-[#fb8585] text-[#071218]'
                : 'bg-[#F5CB55] hover:bg-[#f7d56e] text-[#071218]'
            }`}
          >
            {isLoading ? 'Excluindo...' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
};
