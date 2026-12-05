import React from 'react';
import { Cloud, CloudCheck, CloudOff, AlertTriangle, RefreshCw } from 'lucide-react';

interface SyncStatusCardProps {
  isConnected: boolean;
  isOnline: boolean;
  isLoggingIn?: boolean;
  authError?: string | null;
  userEmail?: string | null;
  onAction: () => void;
}

export const SyncStatusCard: React.FC<SyncStatusCardProps> = ({
  isConnected,
  isOnline,
  isLoggingIn = false,
  authError,
  userEmail,
  onAction,
}) => {
  const hasError = Boolean(authError);

  if (hasError) {
    return (
      <button
        type="button"
        onClick={onAction}
        className="w-full text-left rounded-[18px] bg-[#1A1A20] border border-[#F87171]/40 p-3.5 sm:p-4 transition duration-200 hover:border-[#F87171]/65 active:scale-[0.99] cursor-pointer flex flex-col justify-between min-h-[104px]"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F87171]/15 text-[#F87171]">
            <AlertTriangle className="w-4.5 h-4.5" />
          </div>
          <span className="text-[11px] font-semibold text-[#F87171]">Ação necessária</span>
        </div>
        <div className="mt-2.5 min-w-0">
          <p className="text-[14px] font-semibold text-[#F5F7FA] leading-tight truncate">
            Erro na nuvem
          </p>
          <p className="text-[12px] text-[#A7B6C5] mt-0.5 truncate">
            Toque para corrigir conexão
          </p>
        </div>
      </button>
    );
  }

  if (!isOnline) {
    return (
      <button
        type="button"
        onClick={onAction}
        className="w-full text-left rounded-[18px] bg-[#10232B] border border-[#F5CB55]/40 p-3.5 sm:p-4 transition duration-200 hover:border-[#F5CB55]/65 active:scale-[0.99] cursor-pointer flex flex-col justify-between min-h-[104px]"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F5CB55]/15 text-[#F5CB55]">
            <CloudOff className="w-4.5 h-4.5" />
          </div>
          <span className="text-[11px] font-semibold text-[#F5CB55]">Offline</span>
        </div>
        <div className="mt-2.5 min-w-0">
          <p className="text-[14px] font-semibold text-[#F5F7FA] leading-tight truncate">
            Modo offline
          </p>
          <p className="text-[12px] text-[#A7B6C5] mt-0.5 truncate">
            Salvo neste aparelho
          </p>
        </div>
      </button>
    );
  }

  if (isConnected) {
    return (
      <button
        type="button"
        onClick={onAction}
        className="w-full text-left rounded-[18px] surface-sync-active p-3.5 sm:p-4 transition duration-200 hover:border-[#00D68F]/45 active:scale-[0.99] cursor-pointer flex flex-col justify-between min-h-[104px]"
        title={userEmail ? `Sincronizado com ${userEmail}` : 'Nuvem ativa'}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00D68F]/15 text-[#00D68F]">
            <CloudCheck className="w-4.5 h-4.5" />
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#35F2B0]">
            <span className="h-2 w-2 rounded-full bg-[#00D68F]" aria-hidden="true" />
            Online
          </span>
        </div>
        <div className="mt-2.5 min-w-0">
          <p className="text-[14px] font-semibold text-[#F5F7FA] leading-tight truncate">
            Nuvem ativa
          </p>
          <p className="text-[12px] text-[#A7B6C5] mt-0.5 truncate">
            Dados sincronizados
          </p>
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onAction}
      disabled={isLoggingIn}
      className="w-full text-left rounded-[18px] bg-[#10232B] border border-[#254049] p-3.5 sm:p-4 transition duration-200 hover:border-[#00D68F]/45 active:scale-[0.99] cursor-pointer flex flex-col justify-between min-h-[104px] disabled:opacity-60"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#142A32] text-[#00D68F] border border-[#254049]">
          {isLoggingIn ? (
            <RefreshCw className="w-4.5 h-4.5 animate-spin" />
          ) : (
            <Cloud className="w-4.5 h-4.5" />
          )}
        </div>
        <span className="text-[11px] font-semibold text-[#A7B6C5]">Local</span>
      </div>
      <div className="mt-2.5 min-w-0">
        <p className="text-[14px] font-semibold text-[#F5F7FA] leading-tight truncate">
          {isLoggingIn ? 'Conectando...' : 'Conectar nuvem'}
        </p>
        <p className="text-[12px] text-[#A7B6C5] mt-0.5 truncate">
          Sincronizar com Google
        </p>
      </div>
    </button>
  );
};
