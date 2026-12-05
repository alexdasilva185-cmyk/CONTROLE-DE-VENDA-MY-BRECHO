import React from 'react';
import {
  CalendarDays,
  BarChart3,
  Gift,
  Target,
  SlidersHorizontal,
  PlusCircle,
  Receipt,
} from 'lucide-react';
import { HangerIcon } from './ui/HangerIcon';

export type NavTab = 'today' | 'month' | 'credits' | 'goals' | 'settings';

interface BottomNavProps {
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  activeCreditsCount?: number;
}

interface DesktopSidebarProps {
  businessName: string;
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  onOpenNewSale: () => void;
  onOpenNewCost: () => void;
  activeCreditsCount?: number;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'today', label: 'Hoje', icon: CalendarDays },
  { id: 'month', label: 'Mês', icon: BarChart3 },
  { id: 'credits', label: 'Créditos', icon: Gift },
  { id: 'goals', label: 'Metas', icon: Target },
  { id: 'settings', label: 'Ajustes', icon: SlidersHorizontal },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  currentTab,
  onTabChange,
  activeCreditsCount = 0,
}) => {
  return (
    <nav
      aria-label="Navegação principal"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0B1A21]/95 backdrop-blur-lg border-t border-[#254049]/80 rounded-t-[20px] px-2 pt-2 pb-safe shadow-[0_-10px_30px_rgba(3,10,14,0.65)]"
    >
      <div className="max-w-lg mx-auto grid grid-cols-5 gap-1">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = currentTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative min-h-[48px] py-1.5 px-1 rounded-[14px] flex flex-col items-center justify-center gap-0.5 transition duration-150 cursor-pointer ${
                isActive
                  ? 'bg-[#0D2E29] text-[#35F2B0] border border-[#00D68F]/25'
                  : 'text-[#718491] hover:text-[#A7B6C5] border border-transparent'
              }`}
            >
              <div className="relative">
                <Icon className="w-[20px] h-[20px]" />
                {id === 'credits' && activeCreditsCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#00D68F] text-[#071218] text-[9px] font-extrabold tabular-money flex items-center justify-center">
                    {activeCreditsCount}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-medium leading-none whitespace-nowrap">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  businessName,
  currentTab,
  onTabChange,
  onOpenNewSale,
  onOpenNewCost,
  activeCreditsCount = 0,
}) => {
  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-[252px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-[#0B1A21] border-r border-[#254049]/80 p-5 justify-between">
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-center gap-3 px-1 pt-1">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#00D68F] to-[#00C9A7] text-white shadow-md shadow-[#00D68F]/20">
            <HangerIcon className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <span className="block text-[18px] font-extrabold tracking-tight text-[#F5F7FA] truncate">
              {(businessName || 'MY BRECHÓ').toUpperCase()}
            </span>
            <span className="block text-[11px] font-medium text-[#718491] truncate">
              Gestão Financeira
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Menu lateral" className="space-y-1.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = currentTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full min-h-[44px] px-3.5 rounded-[14px] flex items-center justify-between transition duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-[#0D2E29] text-[#35F2B0] border border-[#00D68F]/25 font-semibold'
                    : 'text-[#A7B6C5] hover:text-[#F5F7FA] hover:bg-[#10232B] border border-transparent font-medium'
                }`}
              >
                <span className="flex items-center gap-3 text-[14px]">
                  <Icon className="w-4.5 h-4.5 shrink-0" />
                  <span>{label}</span>
                </span>
                {id === 'credits' && activeCreditsCount > 0 && (
                  <span className="text-[11px] font-bold text-[#00D68F] tabular-money">
                    {activeCreditsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Quick Actions in Sidebar */}
      <div className="space-y-2.5 pt-4 border-t border-[#254049]/70">
        <button
          type="button"
          onClick={onOpenNewSale}
          className="btn-primary-green w-full min-h-[46px] rounded-[14px] px-4 flex items-center justify-center gap-2 text-[13px] font-bold cursor-pointer"
        >
          <PlusCircle className="w-4.5 h-4.5 stroke-[2.3]" />
          <span>Nova venda</span>
        </button>
        <button
          type="button"
          onClick={onOpenNewCost}
          className="w-full min-h-[44px] rounded-[14px] px-4 bg-[#10232B] hover:bg-[#142A32] border border-[#F5CB55]/65 hover:border-[#F5CB55] text-[#F5F7FA] flex items-center justify-center gap-2 text-[13px] font-semibold transition duration-150 cursor-pointer"
        >
          <Receipt className="w-4 h-4 text-[#F5CB55]" />
          <span>Lançar custo</span>
        </button>
      </div>
    </aside>
  );
};
