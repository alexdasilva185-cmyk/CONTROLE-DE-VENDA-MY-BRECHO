import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  ShieldAlert,
  Globe,
  Copy,
  Check,
  ExternalLink,
  RefreshCw,
  LogIn,
} from 'lucide-react';
import { Modal } from './ui/Modal';

interface FirebaseAuthHelperModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FirebaseAuthHelperModal: React.FC<FirebaseAuthHelperModalProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    authError,
    currentDomain,
    firebaseConsoleUrl,
    clearAuthError,
    signInWithGoogle,
    signInWithGoogleRedirect,
    isLoggingIn,
  } = useAuth();

  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    if (!currentDomain) return;
    navigator.clipboard.writeText(currentDomain);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleClose = () => {
    clearAuthError();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Liberar domínio no Firebase"
      subtitle="Autorização do login Google em produção"
      icon={
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5CB55]/15 border border-[#F5CB55]/35 text-[#F5CB55]">
          <ShieldAlert className="w-5 h-5" />
        </div>
      }
    >
      <div className="p-5 space-y-4">
        {authError && (
          <div className="rounded-[14px] bg-[#F87171]/10 border border-[#F87171]/35 p-3.5 text-[12px] text-[#A7B6C5] leading-relaxed">
            <span className="font-semibold text-[#F87171] block mb-1">Erro ao conectar</span>
            {authError}
          </div>
        )}

        <div className="rounded-[16px] bg-[#0B1A21] border border-[#254049] p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#00D68F]">
            <Globe className="w-4 h-4" />
            <span>Domínio atual</span>
          </div>

          <div className="flex items-center justify-between gap-2 bg-[#10232B] border border-[#254049] rounded-xl px-3 py-2.5">
            <span className="font-mono text-[12px] font-semibold text-[#F5F7FA] truncate select-all">
              {currentDomain || 'seu-site.vercel.app'}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[32px] px-2.5 rounded-lg bg-[#142A32] hover:bg-[#193540] border border-[#254049] text-[12px] font-medium text-[#A7B6C5] hover:text-[#F5F7FA] inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#00D68F]" />
                  <span className="text-[#00D68F]">Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar</span>
                </>
              )}
            </button>
          </div>
        </div>

        <ol className="space-y-2 list-decimal list-inside bg-[#0B1A21] p-4 rounded-[16px] border border-[#254049] text-[12px] text-[#A7B6C5] leading-relaxed">
          <li>
            Abra o <strong className="text-[#F5F7FA]">Firebase Console</strong> pelo botão abaixo.
          </li>
          <li>
            Acesse a seção <strong className="text-[#00D68F]">Domínios autorizados</strong>{' '}
            (Authorized domains).
          </li>
          <li>
            Clique em <strong className="text-[#F5F7FA]">Adicionar domínio</strong> e cole{' '}
            <code className="font-mono text-[#35F2B0]">{currentDomain || 'seu-site.vercel.app'}</code>.
          </li>
          <li>
            Salve e tente entrar novamente.
          </li>
        </ol>

        <div className="space-y-2.5 pt-1">
          <a
            href={firebaseConsoleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary-green w-full min-h-[48px] rounded-[14px] text-[13px] font-bold inline-flex items-center justify-center gap-2"
          >
            <span>Abrir Firebase Console</span>
            <ExternalLink className="w-4 h-4" />
          </a>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              disabled={isLoggingIn}
              className="min-h-[44px] rounded-[14px] bg-[#142A32] hover:bg-[#193540] border border-[#254049] text-[#F5F7FA] text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            >
              {isLoggingIn ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#00D68F]" />
              ) : (
                <LogIn className="w-3.5 h-3.5 text-[#00D68F]" />
              )}
              <span>Tentar login</span>
            </button>

            <button
              type="button"
              onClick={() => void signInWithGoogleRedirect()}
              disabled={isLoggingIn}
              className="min-h-[44px] rounded-[14px] bg-[#0B1A21] hover:bg-[#142A32] border border-[#254049] text-[#A7B6C5] hover:text-[#F5F7FA] text-[12px] font-semibold inline-flex items-center justify-center transition cursor-pointer disabled:opacity-50"
            >
              Via redirecionamento
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
