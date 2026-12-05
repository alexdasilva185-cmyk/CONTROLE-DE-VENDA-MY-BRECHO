import React, { useState, useRef, useEffect } from 'react';
import { formatDateFull, getTodayDateString, formatCurrency } from '../utils/formatters';
import {
  Bell,
  User as UserIcon,
  Calculator,
  CloudCheck,
  CloudOff,
  LogIn,
  LogOut,
  SlidersHorizontal,
  Gift,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useAuth } from '../context/AuthContext';
import { HangerIcon } from './ui/HangerIcon';

import { NavTab } from './BottomNav';

interface HeaderProps {
  businessName: string;
  currentTab?: NavTab;
  onOpenCalculator: () => void;
  onNavigateToCredits: () => void;
  onNavigateToSettings: () => void;
  activeCreditsCount: number;
  totalActiveCreditsBalance: number;
}

const DESKTOP_TAB_TITLES: Record<NavTab, string> = {
  today: 'Visão geral',
  month: 'Controle mensal',
  credits: 'Vale-crédito',
  goals: 'Metas financeiras',
  settings: 'Ajustes',
};

export const Header: React.FC<HeaderProps> = ({
  businessName,
  currentTab = 'today',
  onOpenCalculator,
  onNavigateToCredits,
  onNavigateToSettings,
  activeCreditsCount,
  totalActiveCreditsBalance,
}) => {
  const isOnline = useOnlineStatus();
  const { user, isLoggingIn, authError, signInWithGoogle, signOutUser } = useAuth();
  const [openMenu, setOpenMenu] = useState<'notifications' | 'profile' | null>(null);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  const todayStr = getTodayDateString();
  const displayName = (businessName || 'MY BRECHÓ').toUpperCase();
  const desktopHeading = DESKTOP_TAB_TITLES[currentTab];

  // Close popovers on outside click or Escape
  useEffect(() => {
    if (!openMenu) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [openMenu]);

  const hasAlerts = Boolean(authError) || !isOnline || activeCreditsCount > 0;

  return (
    <header className="sticky top-0 z-30 bg-[#071218]/92 backdrop-blur-md border-b border-[#254049]/60 pt-safe">
      <div className="max-w-6xl mx-auto px-4 lg:px-6 h-[68px] flex items-center justify-between gap-3">
        {/* Left: Brand Lockup on Mobile (Hanger + MY BRECHÓ + real date); Section title + date on Desktop */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="lg:hidden flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#00D68F] to-[#00C9A7] text-white shadow-md shadow-[#00D68F]/20">
            <HangerIcon className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h1 className="lg:hidden text-[22px] sm:text-[24px] font-extrabold tracking-tight text-[#F5F7FA] leading-none truncate">
                {displayName}
              </h1>
              <h1 className="hidden lg:block text-[20px] font-bold tracking-tight text-[#F5F7FA] leading-none truncate">
                {desktopHeading}
              </h1>
              {/* Discreet real connection status indicator */}
              <span
                className={`hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium whitespace-nowrap ${
                  !isOnline
                    ? 'text-[#F5CB55]'
                    : user
                    ? 'text-[#00D68F]'
                    : 'text-[#718491]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    !isOnline
                      ? 'bg-[#F5CB55]'
                      : user
                      ? 'bg-[#00D68F]'
                      : 'bg-[#718491]'
                  }`}
                />
                {!isOnline ? 'Offline' : user ? 'Sincronizado' : 'Local'}
              </span>
            </div>
            <p className="text-[12px] sm:text-[13px] font-medium text-[#A7B6C5] mt-1 truncate">
              {formatDateFull(todayStr)}
            </p>
          </div>
        </div>

        {/* Right: Circular dark action buttons */}
        <div ref={menuContainerRef} className="relative flex items-center gap-2 shrink-0">
          {/* Quick Calculator button */}
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              onOpenCalculator();
            }}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#10232B] hover:bg-[#142A32] border border-[#254049] text-[#A7B6C5] hover:text-[#00D68F] transition duration-150 cursor-pointer"
            title="Calculadora de vendas"
            aria-label="Abrir calculadora de vendas"
          >
            <Calculator className="w-4.5 h-4.5" />
          </button>

          {/* Notifications button */}
          <button
            type="button"
            onClick={() =>
              setOpenMenu((prev) => (prev === 'notifications' ? null : 'notifications'))
            }
            className={`relative flex h-10 w-10 items-center justify-center rounded-full bg-[#10232B] hover:bg-[#142A32] border transition duration-150 cursor-pointer ${
              openMenu === 'notifications'
                ? 'border-[#00D68F] text-[#00D68F]'
                : 'border-[#254049] text-[#A7B6C5] hover:text-[#F5F7FA]'
            }`}
            title="Avisos e alertas"
            aria-label="Avisos e alertas"
            aria-expanded={openMenu === 'notifications'}
          >
            <Bell className="w-4.5 h-4.5" />
            {hasAlerts && (
              <span
                aria-hidden="true"
                className={`absolute top-2 right-2.5 h-2 w-2 rounded-full ring-2 ring-[#10232B] ${
                  authError
                    ? 'bg-[#F87171]'
                    : !isOnline
                    ? 'bg-[#F5CB55]'
                    : 'bg-[#00D68F]'
                }`}
              />
            )}
          </button>

          {/* Profile button */}
          <button
            type="button"
            onClick={() => setOpenMenu((prev) => (prev === 'profile' ? null : 'profile'))}
            className={`flex h-10 w-10 items-center justify-center rounded-full bg-[#10232B] hover:bg-[#142A32] border overflow-hidden transition duration-150 cursor-pointer ${
              openMenu === 'profile'
                ? 'border-[#00D68F] text-[#00D68F]'
                : 'border-[#254049] text-[#A7B6C5] hover:text-[#F5F7FA]'
            }`}
            title={user?.email || 'Perfil e conta'}
            aria-label="Perfil do usuário"
            aria-expanded={openMenu === 'profile'}
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'Perfil'}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <UserIcon className="w-4.5 h-4.5" />
            )}
          </button>

          {/* Notifications Dropdown Popover */}
          {openMenu === 'notifications' && (
            <div className="absolute right-0 top-12 w-72 sm:w-80 rounded-[18px] bg-[#10232B] border border-[#254049] shadow-2xl p-3.5 space-y-2.5 z-50">
              <div className="flex items-center justify-between pb-2 border-b border-[#254049]/80">
                <span className="text-[13px] font-semibold text-[#F5F7FA]">Notificações</span>
                <span className="text-[11px] text-[#718491]">Tempo real</span>
              </div>

              {authError && (
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onNavigateToSettings();
                  }}
                  className="w-full text-left rounded-xl bg-[#F87171]/10 border border-[#F87171]/30 p-3 flex items-start gap-2.5 hover:bg-[#F87171]/15 transition cursor-pointer"
                >
                  <AlertTriangle className="w-4 h-4 text-[#F87171] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-[#F5F7FA]">
                      Atenção na sincronização
                    </p>
                    <p className="text-[11px] text-[#A7B6C5] line-clamp-2 mt-0.5">{authError}</p>
                  </div>
                </button>
              )}

              {!isOnline && (
                <div className="rounded-xl bg-[#F5CB55]/10 border border-[#F5CB55]/30 p-3 flex items-start gap-2.5">
                  <CloudOff className="w-4 h-4 text-[#F5CB55] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[12px] font-semibold text-[#F5F7FA]">Sem internet</p>
                    <p className="text-[11px] text-[#A7B6C5] mt-0.5">
                      Seus lançamentos ficam salvos localmente e sincronizam ao reconectar.
                    </p>
                  </div>
                </div>
              )}

              {activeCreditsCount > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onNavigateToCredits();
                  }}
                  className="w-full text-left rounded-xl bg-[#142A32] border border-[#254049] hover:border-[#00D68F]/40 p-3 flex items-start gap-2.5 transition cursor-pointer"
                >
                  <Gift className="w-4 h-4 text-[#00D68F] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[12px] font-semibold text-[#F5F7FA]">
                      {activeCreditsCount}{' '}
                      {activeCreditsCount === 1
                        ? 'cliente com vale-crédito'
                        : 'clientes com vale-crédito'}
                    </p>
                    <p className="text-[11px] text-[#A7B6C5] mt-0.5 tabular-money">
                      Total disponível para abate: {formatCurrency(totalActiveCreditsBalance)}
                    </p>
                  </div>
                </button>
              ) : (
                !authError &&
                isOnline && (
                  <div className="rounded-xl bg-[#0B1A21] border border-[#254049]/60 p-3 flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#00D68F] shrink-0" />
                    <p className="text-[12px] text-[#A7B6C5]">
                      Tudo em dia. Nenhum alerta pendente.
                    </p>
                  </div>
                )
              )}
            </div>
          )}

          {/* Profile Dropdown Popover */}
          {openMenu === 'profile' && (
            <div className="absolute right-0 top-12 w-72 rounded-[18px] bg-[#10232B] border border-[#254049] shadow-2xl p-3.5 space-y-3 z-50">
              {user ? (
                <>
                  <div className="flex items-center gap-3 pb-3 border-b border-[#254049]/80">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName || 'Usuário'}
                        referrerPolicy="no-referrer"
                        className="h-10 w-10 rounded-full border border-[#00D68F]/50 object-cover shrink-0"
                      />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#00D68F]/15 text-[#00D68F] font-bold text-sm">
                        {user.email?.charAt(0).toUpperCase() || 'M'}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#F5F7FA] truncate">
                        {user.displayName || businessName || 'MY Brechó'}
                      </p>
                      <p className="text-[11px] text-[#A7B6C5] truncate">{user.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-[12px] text-[#00D68F] px-1">
                    <CloudCheck className="w-4 h-4 shrink-0" />
                    <span>Sincronização em nuvem ativa</span>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        onNavigateToSettings();
                      }}
                      className="w-full min-h-[40px] px-3 rounded-xl bg-[#142A32] hover:bg-[#193540] border border-[#254049] text-[12px] font-medium text-[#F5F7FA] flex items-center gap-2 transition cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 text-[#00D68F]" />
                      <span>Ajustes e Backup</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        void signOutUser();
                      }}
                      className="w-full min-h-[40px] px-3 rounded-xl bg-[#0B1A21] hover:bg-[#F87171]/15 border border-[#254049] hover:border-[#F87171]/40 text-[12px] font-medium text-[#A7B6C5] hover:text-[#F87171] flex items-center gap-2 transition cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sair da conta</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <div>
                    <p className="text-[13px] font-semibold text-[#F5F7FA]">Conta não conectada</p>
                    <p className="text-[12px] text-[#A7B6C5] mt-0.5 leading-snug">
                      Entre com o Google para sincronizar celular e computador em tempo real.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      void signInWithGoogle();
                    }}
                    disabled={isLoggingIn}
                    className="btn-primary-green w-full min-h-[42px] rounded-xl text-[13px] font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isLoggingIn ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <LogIn className="w-4 h-4" />
                    )}
                    <span>{isLoggingIn ? 'Conectando...' : 'Conectar com Google'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onNavigateToSettings();
                    }}
                    className="w-full min-h-[38px] rounded-xl bg-[#142A32] border border-[#254049] text-[12px] font-medium text-[#A7B6C5] hover:text-[#F5F7FA] flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Abrir Ajustes</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
