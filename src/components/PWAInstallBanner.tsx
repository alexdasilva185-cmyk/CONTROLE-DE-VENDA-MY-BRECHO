import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Download, Share2, PlusSquare, X, Smartphone, CheckCircle2 } from 'lucide-react';
import { Modal } from './ui/Modal';

export const PWAInstallBanner: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  if (isInstalled || isDismissed) {
    return null;
  }

  return (
    <>
      {isInstallable && (
        <div className="relative rounded-[18px] surface-sync-active p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 pr-8 sm:pr-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#00D68F]/15 border border-[#00D68F]/30 text-[#00D68F]">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-[14px] font-semibold text-[#F5F7FA]">
                Instalar aplicativo no aparelho
              </h4>
              <p className="text-[12px] text-[#A7B6C5] mt-0.5">
                Acesse direto pela tela inicial em tela cheia e com suporte offline.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={install}
              className="btn-primary-green flex-1 sm:flex-initial min-h-[40px] px-4 rounded-xl text-[12px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Instalar app</span>
            </button>
            <button
              type="button"
              onClick={() => setIsDismissed(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-[#718491] hover:text-[#F5F7FA] hover:bg-[#142A32] transition cursor-pointer absolute top-3 right-3 sm:static"
              aria-label="Fechar aviso"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {isIOS && (
        <div className="relative rounded-[18px] surface-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 pr-8 sm:pr-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#00D68F]/15 border border-[#00D68F]/30 text-[#00D68F]">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-[14px] font-semibold text-[#F5F7FA]">
                Instalar no iPhone / iPad
              </h4>
              <p className="text-[12px] text-[#A7B6C5] mt-0.5">
                Adicione o MY Brechó à tela de início para abrir como app nativo.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowIOSGuide(true)}
              className="btn-primary-green flex-1 sm:flex-initial min-h-[40px] px-4 rounded-xl text-[12px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Ver instruções</span>
            </button>
            <button
              type="button"
              onClick={() => setIsDismissed(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-[#718491] hover:text-[#F5F7FA] hover:bg-[#142A32] transition cursor-pointer absolute top-3 right-3 sm:static"
              aria-label="Fechar aviso"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <Modal
        isOpen={showIOSGuide}
        onClose={() => setShowIOSGuide(false)}
        title="Instalar no iPhone"
        subtitle="Passo a passo no Safari"
        icon={
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00D68F]/15 border border-[#00D68F]/30 text-[#00D68F]">
            <Smartphone className="w-4.5 h-4.5" />
          </div>
        }
        maxWidthClass="max-w-sm"
      >
        <div className="p-5 space-y-3">
          <div className="flex items-start gap-3 rounded-[14px] bg-[#0B1A21] border border-[#254049] p-3.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#00D68F]/15 text-[#00D68F] font-bold text-[12px]">
              1
            </span>
            <div className="text-[12px] text-[#A7B6C5] leading-relaxed">
              Toque em <strong className="text-[#F5F7FA]">Compartilhar</strong> na barra inferior do
              Safari.
              <div className="mt-1 inline-flex items-center gap-1.5 text-[#00D68F] font-medium">
                <Share2 className="w-3.5 h-3.5" />
                <span>Ícone de compartilhamento</span>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-[14px] bg-[#0B1A21] border border-[#254049] p-3.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#00D68F]/15 text-[#00D68F] font-bold text-[12px]">
              2
            </span>
            <div className="text-[12px] text-[#A7B6C5] leading-relaxed">
              Selecione <strong className="text-[#F5F7FA]">Adicionar à Tela de Início</strong>.
              <div className="mt-1 inline-flex items-center gap-1.5 text-[#00D68F] font-medium">
                <PlusSquare className="w-3.5 h-3.5" />
                <span>Adicionar à Tela de Início</span>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-[14px] bg-[#0B1A21] border border-[#254049] p-3.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#00D68F]/15 text-[#00D68F] font-bold text-[12px]">
              3
            </span>
            <div className="text-[12px] text-[#A7B6C5] leading-relaxed">
              Confirme em <strong className="text-[#F5F7FA]">Adicionar</strong> no canto superior
              direito.
              <div className="mt-1 inline-flex items-center gap-1.5 text-[#00D68F] font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Pronto para uso offline</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowIOSGuide(false)}
            className="btn-primary-green mt-2 w-full min-h-[46px] rounded-[14px] text-[13px] font-bold cursor-pointer"
          >
            Entendido
          </button>
        </div>
      </Modal>
    </>
  );
};
