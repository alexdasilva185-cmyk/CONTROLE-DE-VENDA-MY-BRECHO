import React, { useState, useEffect } from 'react';
import { DailySale, AppSettings } from '../types/sales';
import { exportSalesToCSV } from '../utils/storage';
import { syncLocalSalesToCloud } from '../lib/firestoreService';
import { useAuth } from '../context/AuthContext';
import { FirebaseAuthHelperModal } from './FirebaseAuthHelperModal';
import {
  Store,
  Percent,
  Download,
  Upload,
  FileSpreadsheet,
  Trash2,
  RefreshCw,
  Check,
  ShieldCheck,
  Smartphone,
  CloudCheck,
  LogIn,
  LogOut,
  Database,
  ShieldAlert,
  Globe,
  ExternalLink,
  Copy,
} from 'lucide-react';
import { ConfirmDialog } from './ui/Modal';
import { ToastNotification, ToastVariant } from './ui/ToastNotification';
import { SyncStatusCard } from './ui/SyncStatusCard';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface SettingsTabProps {
  settings: AppSettings;
  sales: DailySale[];
  onUpdateSettings: (settings: Partial<AppSettings>) => void;
  onClearAll: () => Promise<void> | void;
  onPurgeMock?: () => Promise<number | void> | void;
  onResetSample: () => Promise<void> | void;
  onImportData: (imported: DailySale[]) => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  settings,
  sales,
  onUpdateSettings,
  onClearAll,
  onPurgeMock,
  onImportData,
}) => {
  const {
    user,
    isLoggingIn,
    authError,
    isUnauthorizedDomain,
    signInWithGoogle,
    signOutUser,
  } = useAuth();
  const isOnline = useOnlineStatus();

  const [businessName, setBusinessName] = useState(settings.businessName || '');
  const [defaultMargin, setDefaultMargin] = useState(String(settings.defaultProfitMargin || 50));
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [syncingCloud, setSyncingCloud] = useState(false);
  const [copiedPath, setCopiedPath] = useState(false);
  const [showAuthHelper, setShowAuthHelper] = useState(false);
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [toast, setToast] = useState<{ message: string; variant: ToastVariant } | null>(null);

  const notify = (message: string, variant: ToastVariant = 'success') => {
    setToast({ message, variant });
    setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 3500);
  };

  useEffect(() => {
    if (settings.businessName) setBusinessName(settings.businessName);
    if (settings.defaultProfitMargin !== undefined) {
      setDefaultMargin(String(settings.defaultProfitMargin));
    }
  }, [settings.businessName, settings.defaultProfitMargin]);

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    const marginNum = Math.min(100, Math.max(1, parseFloat(defaultMargin) || 80));
    onUpdateSettings({
      businessName: businessName.trim() || 'MY Brechó',
      defaultProfitMargin: marginNum,
    });
    setSavedSuccess(true);
    notify('Ajustes salvos com sucesso');
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleManualCloudSync = async () => {
    if (!user) return;
    setSyncingCloud(true);
    try {
      const count = await syncLocalSalesToCloud(user.uid, sales);
      notify(`${count} registros sincronizados com a nuvem`);
    } catch {
      notify('Erro na sincronização com a nuvem', 'error');
    } finally {
      setSyncingCloud(false);
    }
  };

  const handlePurgeMockData = async () => {
    if (!onPurgeMock) return;
    const count = await onPurgeMock();
    notify(
      typeof count === 'number' && count > 0
        ? `${count} registros de teste removidos da nuvem`
        : 'Nenhum registro de teste encontrado na nuvem',
      'info'
    );
  };

  const copyFirestorePath = () => {
    if (!user) return;
    const path = `users/${user.uid}/sales`;
    navigator.clipboard.writeText(path);
    setCopiedPath(true);
    setTimeout(() => setCopiedPath(false), 2000);
  };

  const handleExportBackup = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(sales, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute(
      'download',
      `backup_vendas_${new Date().toISOString().split('T')[0]}.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    notify('Backup JSON baixado com sucesso');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          onImportData(parsed);
          notify('Backup restaurado com sucesso');
        } else {
          notify('Arquivo de backup inválido', 'error');
        }
      } catch {
        notify('Não foi possível ler o arquivo de backup', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmClearAll = async () => {
    setIsClearing(true);
    try {
      await onClearAll();
      setIsClearDialogOpen(false);
      notify('Todos os lançamentos foram apagados');
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="px-0.5">
        <h2 className="text-[22px] font-bold text-[#F5F7FA] tracking-tight">
          Ajustes e banco de dados
        </h2>
        <p className="text-[13px] text-[#A7B6C5]">
          Gerencie sua conta em nuvem, preferências do brechó e backups
        </p>
      </div>

      {/* Cloud Sync Status Card */}
      <SyncStatusCard
        isConnected={Boolean(user)}
        isOnline={isOnline}
        isLoggingIn={isLoggingIn || syncingCloud}
        authError={authError}
        userEmail={user?.email}
        onAction={() => {
          if (authError) {
            setShowAuthHelper(true);
            return;
          }
          if (!isOnline) {
            notify('Sem internet no momento. Dados salvos localmente.', 'warning');
            return;
          }
          if (!user) {
            void signInWithGoogle();
            return;
          }
          void handleManualCloudSync();
        }}
      />

      {/* Responsive 2-column grid on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        {/* Cloud Sync Card */}
        <section className="surface-sync-active rounded-[20px] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00D68F]/15 border border-[#00D68F]/30 text-[#00D68F]">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-[16px] font-semibold text-[#F5F7FA]">
                  Banco de dados em nuvem
                </h3>
                <p className="text-[12px] text-[#A7B6C5]">
                  {user ? 'Sincronização em tempo real ativa' : 'Armazenamento local ativo'}
                </p>
              </div>
            </div>
            <span
              className={`text-[12px] font-semibold ${
                user ? 'text-[#00D68F]' : 'text-[#718491]'
              }`}
            >
              {user ? 'Ativo' : 'Local'}
            </span>
          </div>

          {user ? (
            <div className="rounded-[16px] bg-[#0B1A21]/90 border border-[#254049] p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'Usuário'}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full border border-[#00D68F]/50 object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-[#00D68F]/15 text-[#00D68F] font-bold text-sm flex items-center justify-center shrink-0">
                      {user.email?.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-[#F5F7FA] truncate">
                      {user.displayName || user.email}
                    </p>
                    <p className="text-[12px] text-[#718491] truncate">{user.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#A7B6C5] hover:text-[#F87171] hover:bg-[#F87171]/10 transition cursor-pointer"
                  title="Desconectar"
                  aria-label="Desconectar conta"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-xl bg-[#10232B] border border-[#254049] p-3 flex items-center justify-between gap-2 text-[12px]">
                <span className="text-[#A7B6C5]">Coleção Firebase:</span>
                <button
                  type="button"
                  onClick={copyFirestorePath}
                  className="inline-flex items-center gap-1.5 text-[#00D68F] hover:text-[#35F2B0] font-mono text-[11px] bg-[#142A32] px-2.5 py-1 rounded-lg border border-[#254049] cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedPath ? 'Copiado' : `users/${user.uid.slice(0, 8)}.../sales`}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleManualCloudSync}
                disabled={syncingCloud}
                className="w-full min-h-[44px] rounded-[14px] bg-[#0D2E29] hover:bg-[#123c35] border border-[#00D68F]/35 text-[13px] font-semibold text-[#35F2B0] inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
              >
                <CloudCheck className="w-4 h-4" />
                <span>{syncingCloud ? 'Sincronizando...' : 'Sincronizar agora'}</span>
              </button>
            </div>
          ) : (
            <div className="rounded-[16px] bg-[#0B1A21]/90 border border-[#254049] p-4 space-y-3">
              <p className="text-[13px] text-[#A7B6C5] leading-relaxed">
                Conecte sua conta Google para manter vendas, custos e vale-créditos sincronizados
                entre celular e computador.
              </p>

              {authError && (
                <div className="rounded-xl bg-[#F87171]/10 border border-[#F87171]/35 p-3 text-[12px] text-[#F5F7FA] space-y-2.5">
                  <div className="flex items-start gap-2 font-semibold text-[#F87171]">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>Erro ao conectar com Google</span>
                  </div>
                  <p className="text-[#A7B6C5] leading-snug">{authError}</p>
                  <button
                    type="button"
                    onClick={() => setShowAuthHelper(true)}
                    className="w-full min-h-[40px] rounded-xl bg-[#F5CB55] hover:bg-[#f7d56e] text-[#071218] font-bold text-[12px] inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Globe className="w-4 h-4" />
                    <span>Como liberar domínio</span>
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                disabled={isLoggingIn}
                className="btn-primary-green w-full min-h-[46px] rounded-[14px] text-[13px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isLoggingIn ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Conectando ao Google...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Conectar com Google</span>
                  </>
                )}
              </button>

              <div className="pt-2 flex items-center justify-between text-[12px] text-[#718491] border-t border-[#254049]/70">
                <span>Hospedado na Vercel?</span>
                <button
                  type="button"
                  onClick={() => setShowAuthHelper(true)}
                  className="text-[#00D68F] hover:text-[#35F2B0] font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Configurar domínio</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* General Business Settings */}
        <form onSubmit={handleSaveGeneral} className="surface-card rounded-[20px] p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <Store className="w-4.5 h-4.5 text-[#00D68F]" />
            <h3 className="text-[16px] font-semibold text-[#F5F7FA]">Dados do negócio</h3>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#A7B6C5]">
              Nome do brechó / loja
            </label>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Ex: MY Brechó"
              className="w-full min-h-[46px] rounded-[14px] bg-[#0B1A21] border border-[#254049] focus:border-[#00D68F] px-3.5 text-[14px] text-[#F5F7FA] focus:outline-none transition"
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-[13px] font-medium text-[#A7B6C5]">
              <Percent className="w-3.5 h-3.5 text-[#00D68F]" />
              <span>Margem de lucro padrão (%)</span>
            </label>
            <div className="relative">
              <input
                type="number"
                value={defaultMargin}
                onChange={(e) => setDefaultMargin(e.target.value)}
                min="1"
                max="100"
                className="w-full min-h-[46px] rounded-[14px] bg-[#0B1A21] border border-[#254049] focus:border-[#00D68F] px-3.5 pr-10 text-[14px] text-[#F5F7FA] tabular-money focus:outline-none transition"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[14px] font-semibold text-[#718491]">
                %
              </span>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
              <span className="text-[11px] text-[#718491]">Atalhos:</span>
              {[50, 70, 80, 85, 90].map((val) => (
                <button
                  type="button"
                  key={val}
                  onClick={() => setDefaultMargin(String(val))}
                  className={`min-h-[32px] px-2.5 rounded-lg border text-[12px] font-semibold tabular-money transition cursor-pointer ${
                    defaultMargin === String(val)
                      ? 'bg-[#0D2E29] text-[#35F2B0] border-[#00D68F]/50'
                      : 'bg-[#142A32] text-[#A7B6C5] border-[#254049] hover:text-[#F5F7FA]'
                  }`}
                >
                  {val}%
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary-green w-full min-h-[46px] rounded-[14px] text-[13px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {savedSuccess ? (
              <>
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>Ajustes salvos</span>
              </>
            ) : (
              <span>Salvar ajustes</span>
            )}
          </button>
        </form>

        {/* Export & Backup */}
        <section className="surface-card rounded-[20px] p-5 space-y-3.5">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4.5 h-4.5 text-[#00C9A7]" />
            <h3 className="text-[16px] font-semibold text-[#F5F7FA]">Planilhas e backup</h3>
          </div>
          <p className="text-[13px] text-[#A7B6C5] leading-relaxed">
            Exporte seus registros em planilha Excel (CSV) ou salve uma cópia de segurança em JSON.
          </p>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                exportSalesToCSV(sales);
                notify('Planilha CSV exportada');
              }}
              className="min-h-[46px] rounded-[14px] bg-[#142A32] hover:bg-[#193540] border border-[#254049] px-3 text-[12px] font-semibold text-[#F5F7FA] inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#00C9A7]" />
              <span>Exportar CSV</span>
            </button>

            <button
              type="button"
              onClick={handleExportBackup}
              className="min-h-[46px] rounded-[14px] bg-[#142A32] hover:bg-[#193540] border border-[#254049] px-3 text-[12px] font-semibold text-[#F5F7FA] inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#00D68F]" />
              <span>Backup JSON</span>
            </button>
          </div>

          <label className="min-h-[44px] rounded-[14px] bg-[#0B1A21] hover:bg-[#142A32] border border-[#254049] px-3.5 text-[13px] font-medium text-[#A7B6C5] hover:text-[#F5F7FA] flex items-center justify-center gap-2 transition cursor-pointer">
            <Upload className="w-4 h-4 text-[#718491]" />
            <span>Restaurar backup de arquivo</span>
            <input type="file" accept=".json" onChange={handleImportFile} className="hidden" />
          </label>
        </section>

        {/* Database Maintenance */}
        <section className="surface-card rounded-[20px] p-5 space-y-3.5">
          <div className="flex items-center gap-2.5">
            <Trash2 className="w-4.5 h-4.5 text-[#F5CB55]" />
            <h3 className="text-[16px] font-semibold text-[#F5F7FA]">Gerenciamento de dados</h3>
          </div>
          <p className="text-[13px] text-[#A7B6C5] leading-relaxed">
            Remova eventuais registros antigos de teste ou limpe a base para reiniciar o controle.
          </p>

          <div className="space-y-2.5 pt-1">
            {onPurgeMock && (
              <button
                type="button"
                onClick={handlePurgeMockData}
                className="w-full min-h-[44px] rounded-[14px] bg-[#0B1A21] hover:bg-[#142A32] border border-[#F5CB55]/60 px-3.5 text-[13px] font-semibold text-[#F5CB55] inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Limpar dados de teste da nuvem</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsClearDialogOpen(true)}
              className="w-full min-h-[44px] rounded-[14px] bg-[#F87171]/10 hover:bg-[#F87171]/20 border border-[#F87171]/35 px-3.5 text-[13px] font-semibold text-[#F87171] inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Zerar todas as vendas</span>
            </button>
          </div>
        </section>
      </div>

      {/* Quiet App Info Footer */}
      <div className="text-center text-[12px] text-[#718491] pt-2 pb-2 flex flex-col items-center gap-1">
        <div className="inline-flex items-center gap-1.5 text-[#A7B6C5] font-medium">
          <Smartphone className="w-3.5 h-3.5 text-[#00D68F]" />
          <span>MY Brechó · Gestão Financeira PWA</span>
        </div>
        <span>Sincronização em nuvem · Suporte offline</span>
      </div>

      <ConfirmDialog
        isOpen={isClearDialogOpen}
        onClose={() => setIsClearDialogOpen(false)}
        onConfirm={handleConfirmClearAll}
        title="Zerar todas as vendas?"
        description="Esta ação apaga permanentemente todos os registros de vendas e custos deste aparelho e da nuvem. Recomendamos baixar um backup JSON antes."
        confirmLabel="Apagar tudo"
        isLoading={isClearing}
      />

      <FirebaseAuthHelperModal
        isOpen={showAuthHelper || isUnauthorizedDomain}
        onClose={() => setShowAuthHelper(false)}
      />

      <ToastNotification
        message={toast?.message || null}
        variant={toast?.variant}
        onDismiss={() => setToast(null)}
      />
    </div>
  );
};
