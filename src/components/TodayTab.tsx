import React, { useState, useMemo } from 'react';
import { DailySale, MonthSummary, TransactionItem } from '../types/sales';
import {
  formatCurrency,
  formatPercent,
  formatDateBR,
  getTodayDateString,
} from '../utils/formatters';
import { generateDailyWhatsAppText } from '../utils/storage';
import {
  Share2,
  Edit2,
  Trash2,
  Wallet,
  QrCode,
  Banknote,
  CreditCard,
  Check,
  Receipt,
  Clock,
  PlusCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { SyncStatusCard } from './ui/SyncStatusCard';
import { CreditSummaryCard } from './ui/CreditSummaryCard';
import { FinancialOverview } from './ui/FinancialOverview';
import { PeriodOption } from './ui/PeriodSelector';
import { ChartPoint } from './ui/RevenueChart';
import { TransactionCard } from './ui/TransactionCard';
import { EmptyState } from './ui/EmptyState';
import { Modal, ConfirmDialog } from './ui/Modal';
import { ToastNotification } from './ui/ToastNotification';

interface TodayTabProps {
  todaySale?: DailySale;
  allSales: DailySale[];
  allRecentTransactions: TransactionItem[];
  monthSummary: MonthSummary;
  onOpenNewSale: (saleToEdit?: DailySale) => void;
  onOpenNewCost?: () => void;
  onDeleteSale: (id: string) => void;
  onDeleteSaleEntry: (date: string, entryId: string) => void;
  onDeleteCostEntry?: (date: string, costId: string) => void;
  onUpdateSaleEntry?: (
    date: string,
    entryId: string,
    updates: { paymentMethod?: 'pix' | 'cash' | 'card'; amount?: number }
  ) => Promise<void> | void;
  onNavigateToCredits?: () => void;
  onNavigateToSettings?: () => void;
  activeCreditsCount?: number;
  totalActiveCreditsBalance?: number;
}

type PendingDelete =
  | { kind: 'transaction'; tx: TransactionItem }
  | { kind: 'day'; sale: DailySale }
  | null;

export const TodayTab: React.FC<TodayTabProps> = ({
  todaySale,
  allSales,
  allRecentTransactions,
  onOpenNewSale,
  onOpenNewCost,
  onDeleteSale,
  onDeleteSaleEntry,
  onDeleteCostEntry,
  onUpdateSaleEntry,
  onNavigateToCredits,
  onNavigateToSettings,
  activeCreditsCount = 0,
  totalActiveCreditsBalance = 0,
}) => {
  const { user, isLoggingIn, authError, signInWithGoogle } = useAuth();
  const isOnline = useOnlineStatus();
  const todayStr = getTodayDateString();

  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'individual' | 'daily'>('individual');
  const [periodOption, setPeriodOption] = useState<PeriodOption>('today');
  const [txFilter, setTxFilter] = useState<'all' | 'sales' | 'costs'>('all');

  // Edit Sale Entry payment method state
  const [editingSaleEntry, setEditingSaleEntry] = useState<TransactionItem | null>(null);
  const [editPaymentMethod, setEditPaymentMethod] = useState<'pix' | 'cash' | 'card'>('pix');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Delete confirmation state
  const [pendingDelete, setPendingDelete] = useState<PendingDelete>(null);

  const showToast = (msg: string) => {
    setFeedbackToast(msg);
    setTimeout(() => setFeedbackToast((curr) => (curr === msg ? null : curr)), 2800);
  };

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    if (pendingDelete.kind === 'transaction') {
      const { tx } = pendingDelete;
      if (tx.type === 'cost' && onDeleteCostEntry) {
        onDeleteCostEntry(tx.date, tx.id);
        showToast('Custo excluído com sucesso');
      } else {
        onDeleteSaleEntry(tx.date, tx.id);
        showToast('Venda excluída com sucesso');
      }
    } else {
      onDeleteSale(pendingDelete.sale.id);
      showToast('Registro do dia excluído');
    }
    setPendingDelete(null);
  };

  const handleOpenEditSaleEntry = (tx: TransactionItem) => {
    setEditingSaleEntry(tx);
    setEditPaymentMethod(tx.paymentMethod || 'pix');
  };

  const handleSaveEditSaleEntry = async () => {
    if (!editingSaleEntry || !onUpdateSaleEntry) return;
    setIsSavingEdit(true);
    try {
      await onUpdateSaleEntry(editingSaleEntry.date, editingSaleEntry.id, {
        paymentMethod: editPaymentMethod,
      });
      showToast('Forma de pagamento atualizada');
      setEditingSaleEntry(null);
    } catch (err) {
      console.error('Erro ao editar forma de pagamento:', err);
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Real period calculations (preserving exact existing business rules)
  const periodStats = useMemo(() => {
    const isToday = periodOption === 'today';
    const daysCount = isToday ? 1 : periodOption === '7d' ? 7 : periodOption === '15d' ? 15 : 30;
    const label = isToday
      ? 'Hoje'
      : periodOption === '7d'
      ? '7 dias'
      : periodOption === '15d'
      ? '15 dias'
      : '30 dias';

    const now = new Date();
    const startDate = new Date();
    startDate.setDate(now.getDate() - (daysCount - 1));
    startDate.setHours(0, 0, 0, 0);

    const toDateKey = (d: Date) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    };

    const startStr = isToday ? todayStr : toDateKey(startDate);
    const endStr = isToday ? todayStr : toDateKey(now);

    const periodDays = allSales.filter((s) => s.date >= startStr && s.date <= endStr);

    const totalRevenue = periodDays.reduce((acc, s) => acc + (Number(s.totalSales) || 0), 0);
    const totalCost = periodDays.reduce(
      (acc, s) =>
        acc +
        (Array.isArray(s.costEntries) && s.costEntries.length > 0
          ? s.costEntries.reduce((sub, c) => sub + (Number(c.amount) || 0), 0)
          : Array.isArray(s.entries) && s.entries.length > 0 && (!s.costEntries || s.costEntries.length === 0)
          ? 0
          : Number(s.cost) || 0),
      0
    );
    const totalProfit = totalRevenue - totalCost;
    const totalSalesCount = periodDays.reduce((acc, s) => {
      if ((Number(s.totalSales) || 0) <= 0) return acc;
      return (
        acc +
        (Array.isArray(s.entries) && s.entries.length > 0
          ? s.entries.length
          : Math.max(1, s.salesCount || 1))
      );
    }, 0);
    const daysWithSales = periodDays.filter((s) => (Number(s.totalSales) || 0) > 0).length;

    const pixTotal = periodDays.reduce((acc, s) => {
      if (Array.isArray(s.entries) && s.entries.length > 0) {
        return (
          acc +
          s.entries
            .filter((e) => e.paymentMethod === 'pix')
            .reduce((sum, e) => sum + (Number(e.amount) || 0), 0)
        );
      }
      return acc + (Number(s.paymentMethods?.pix) || 0);
    }, 0);

    const cardTotal = periodDays.reduce((acc, s) => {
      if (Array.isArray(s.entries) && s.entries.length > 0) {
        return (
          acc +
          s.entries
            .filter((e) => e.paymentMethod === 'card')
            .reduce((sum, e) => sum + (Number(e.amount) || 0), 0)
        );
      }
      return acc + (Number(s.paymentMethods?.credit) || 0) + (Number(s.paymentMethods?.debit) || 0);
    }, 0);

    const cashTotal = periodDays.reduce((acc, s) => {
      if (Array.isArray(s.entries) && s.entries.length > 0) {
        return (
          acc +
          s.entries
            .filter((e) => e.paymentMethod === 'cash')
            .reduce((sum, e) => sum + (Number(e.amount) || 0), 0)
        );
      }
      return acc + (Number(s.paymentMethods?.cash) || 0);
    }, 0);

    const profitMargin =
      totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : totalCost > 0 ? 0 : 100;

    // Build honest real chart data strictly from actual sales records
    let chartData: ChartPoint[] = [];
    if (isToday) {
      const entries = Array.isArray(todaySale?.entries) ? [...todaySale.entries] : [];
      if (entries.length >= 2) {
        // Chronological order (oldest to newest)
        const chrono = entries.sort((a, b) =>
          String(a.createdAt || a.time || '').localeCompare(String(b.createdAt || b.time || ''))
        );
        let running = 0;
        chartData = chrono.map((entry, index) => {
          running += Number(entry.amount) || 0;
          return {
            label: entry.time || `Venda ${index + 1}`,
            sublabel: `+ ${formatCurrency(entry.amount)}`,
            value: running,
          };
        });
      }
    } else {
      const byDate = new Map<string, number>();
      periodDays.forEach((s) => {
        byDate.set(s.date, (byDate.get(s.date) || 0) + (Number(s.totalSales) || 0));
      });
      const points: ChartPoint[] = [];
      for (let i = 0; i < daysCount; i++) {
        const d = new Date(startDate);
        d.setDate(startDate.getDate() + i);
        const key = toDateKey(d);
        const dayStr = String(d.getDate()).padStart(2, '0');
        const monthStr = String(d.getMonth() + 1).padStart(2, '0');
        points.push({
          label: `${dayStr}/${monthStr}`,
          value: byDate.get(key) || 0,
        });
      }
      chartData = points;
    }

    return {
      isToday,
      label,
      totalRevenue,
      totalCost,
      totalProfit,
      totalSalesCount,
      daysWithSales,
      profitMargin,
      pixTotal,
      cardTotal,
      cashTotal,
      chartData,
    };
  }, [allSales, periodOption, todaySale, todayStr]);

  const filteredTransactions = useMemo(() => {
    return allRecentTransactions
      .filter((tx) => {
        if (txFilter === 'sales') return tx.type === 'sale';
        if (txFilter === 'costs') return tx.type === 'cost';
        return true;
      })
      .slice(0, 20);
  }, [allRecentTransactions, txFilter]);

  const salesTxCount = useMemo(
    () => allRecentTransactions.filter((t) => t.type === 'sale').length,
    [allRecentTransactions]
  );
  const costsTxCount = useMemo(
    () => allRecentTransactions.filter((t) => t.type === 'cost').length,
    [allRecentTransactions]
  );

  const handleShareWhatsApp = (sale: DailySale) => {
    const text = generateDailyWhatsAppText(sale);
    const encoded = encodeURIComponent(text);
    const url = `https://api.whatsapp.com/send?text=${encoded}`;
    window.open(url, '_blank', 'noopener,noreferrer');

    setCopiedWhatsApp(true);
    setTimeout(() => setCopiedWhatsApp(false), 2500);
  };

  const handleSyncCardAction = () => {
    if (authError || !isOnline) {
      onNavigateToSettings?.();
      return;
    }
    if (!user) {
      void signInWithGoogle();
      return;
    }
    onNavigateToSettings?.();
  };

  return (
    <div className="space-y-4">
      {/* Side-by-side Quick Sale (Mobile) / Sync Status (Desktop) & Vale-Crédito Summary Cards */}
      <div className="grid grid-cols-2 gap-3">
        {/* Mobile: Quick Sale Launch Card */}
        <button
          type="button"
          onClick={() => onOpenNewSale()}
          aria-label="Lançar nova venda"
          className="lg:hidden btn-primary-green w-full text-left rounded-[18px] p-3.5 transition duration-200 cursor-pointer flex flex-col justify-between min-h-[104px]"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#071218]/15 text-[#071218]">
              <PlusCircle className="w-5 h-5 stroke-[2.4]" />
            </div>
            <span className="text-[11px] font-bold text-[#071218]/75">Rápido</span>
          </div>
          <div className="mt-2.5 min-w-0">
            <p className="text-[15px] font-extrabold text-[#071218] leading-tight truncate">
              Nova venda
            </p>
            <p className="text-[12px] font-medium text-[#071218]/80 mt-0.5 truncate">
              Lançar agora
            </p>
          </div>
        </button>

        {/* Desktop: Cloud Sync Status Card */}
        <div className="hidden lg:block">
          <SyncStatusCard
            isConnected={Boolean(user)}
            isOnline={isOnline}
            isLoggingIn={isLoggingIn}
            authError={authError}
            userEmail={user?.email}
            onAction={handleSyncCardAction}
          />
        </div>

        <CreditSummaryCard
          activeCreditsCount={activeCreditsCount}
          totalActiveBalance={totalActiveCreditsBalance}
          onClick={() => onNavigateToCredits?.()}
        />
      </div>

      {/* Responsive Desktop 2-Column / Mobile Vertical Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Column: Main Financial Overview + Payment Methods Breakdown */}
        <div className="lg:col-span-7 space-y-4">
          <FinancialOverview
            periodOption={periodOption}
            onChangePeriod={setPeriodOption}
            title={
              periodStats.isToday ? 'Resultado de hoje' : `Resultado em ${periodStats.label}`
            }
            subtitle={
              periodStats.isToday
                ? 'Total faturado no período'
                : `Total faturado nos últimos ${periodStats.label}`
            }
            salesCountLabel={`${periodStats.totalSalesCount} ${
              periodStats.totalSalesCount === 1 ? 'venda' : 'vendas'
            }`}
            totalRevenue={periodStats.totalRevenue}
            totalCost={periodStats.totalCost}
            totalProfit={periodStats.totalProfit}
            chartData={periodStats.chartData}
            chartEmptyMessage={
              periodStats.isToday
                ? 'Lance pelo menos 2 vendas hoje para acompanhar a curva em tempo real.'
                : `Sem movimentação suficiente nos últimos ${periodStats.label} para exibir o gráfico.`
            }
            onOpenNewSale={() => onOpenNewSale()}
            onOpenNewCost={() => (onOpenNewCost ? onOpenNewCost() : onOpenNewSale())}
          />

          {/* Payment Methods & Margin Summary Card */}
          <section className="surface-card rounded-[20px] p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 min-w-0">
                <Wallet className="w-4 h-4 text-[#00D68F] shrink-0" />
                <h3 className="text-[15px] font-semibold text-[#F5F7FA]">
                  {periodStats.isToday
                    ? 'Recebimentos de hoje'
                    : `Recebimentos (${periodStats.label})`}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {periodStats.totalRevenue > 0 && (
                  <span className="text-[12px] text-[#A7B6C5] tabular-money">
                    Margem:{' '}
                    <strong className="text-[#00D68F]">
                      {formatPercent(periodStats.profitMargin)}
                    </strong>
                  </span>
                )}
                {periodStats.isToday && todaySale && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleShareWhatsApp(todaySale)}
                      className="min-h-[34px] px-2.5 rounded-xl bg-[#142A32] hover:bg-[#193540] border border-[#254049] text-[12px] font-medium text-[#F5F7FA] inline-flex items-center gap-1.5 transition cursor-pointer"
                      title="Compartilhar fechamento no WhatsApp"
                    >
                      <Share2 className="w-3.5 h-3.5 text-[#00D68F]" />
                      <span>{copiedWhatsApp ? 'Enviado' : 'WhatsApp'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenNewSale(todaySale)}
                      className="flex h-[34px] w-[34px] items-center justify-center rounded-xl bg-[#142A32] hover:bg-[#193540] border border-[#254049] text-[#A7B6C5] hover:text-[#F5F7FA] transition cursor-pointer"
                      title="Editar fechamento de hoje"
                      aria-label="Editar fechamento de hoje"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-[14px] bg-[#0B1A21] border border-[#254049]/80 p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#00D68F]">
                  <QrCode className="w-3.5 h-3.5 shrink-0" />
                  <span>Pix</span>
                </div>
                <p className="text-[15px] sm:text-[16px] font-bold text-[#F5F7FA] tabular-money mt-1 truncate">
                  {formatCurrency(periodStats.pixTotal)}
                </p>
              </div>

              <div className="rounded-[14px] bg-[#0B1A21] border border-[#254049]/80 p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-sky-400">
                  <CreditCard className="w-3.5 h-3.5 shrink-0" />
                  <span>Cartão</span>
                </div>
                <p className="text-[15px] sm:text-[16px] font-bold text-[#F5F7FA] tabular-money mt-1 truncate">
                  {formatCurrency(periodStats.cardTotal)}
                </p>
              </div>

              <div className="rounded-[14px] bg-[#0B1A21] border border-[#254049]/80 p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#F5CB55]">
                  <Banknote className="w-3.5 h-3.5 shrink-0" />
                  <span>Dinheiro</span>
                </div>
                <p className="text-[15px] sm:text-[16px] font-bold text-[#F5F7FA] tabular-money mt-1 truncate">
                  {formatCurrency(periodStats.cashTotal)}
                </p>
              </div>
            </div>

            {!periodStats.isToday && (
              <p className="text-[12px] text-[#718491] pt-1">
                {periodStats.daysWithSales}{' '}
                {periodStats.daysWithSales === 1 ? 'dia com vendas' : 'dias com vendas'} registrados
                nos últimos {periodStats.label}.
              </p>
            )}
          </section>
        </div>

        {/* Right Column: Recent Transactions Feed */}
        <section className="lg:col-span-5 space-y-3" aria-label="Últimos lançamentos">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <div>
              <h3 className="text-[16px] font-semibold text-[#F5F7FA]">Últimos lançamentos</h3>
              <p className="text-[12px] text-[#718491]">Vendas e custos em tempo real</p>
            </div>

            {/* Individual vs Daily segmented switch */}
            <div className="flex items-center p-1 rounded-[12px] bg-[#10232B] border border-[#254049] text-[12px] font-semibold">
              <button
                type="button"
                onClick={() => setViewMode('individual')}
                className={`px-2.5 py-1 rounded-[9px] transition duration-150 cursor-pointer whitespace-nowrap ${
                  viewMode === 'individual'
                    ? 'bg-[#00D68F] text-[#071218]'
                    : 'text-[#A7B6C5] hover:text-[#F5F7FA]'
                }`}
              >
                Lançamentos
              </button>
              <button
                type="button"
                onClick={() => setViewMode('daily')}
                className={`px-2.5 py-1 rounded-[9px] transition duration-150 cursor-pointer whitespace-nowrap ${
                  viewMode === 'daily'
                    ? 'bg-[#00D68F] text-[#071218]'
                    : 'text-[#A7B6C5] hover:text-[#F5F7FA]'
                }`}
              >
                Dias
              </button>
            </div>
          </div>

          {/* Filter buttons for Individual Mode */}
          {viewMode === 'individual' && (
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-[12px] bg-[#0B1A21] border border-[#254049]/80 text-[12px] font-medium">
              <button
                type="button"
                onClick={() => setTxFilter('all')}
                className={`min-h-[34px] rounded-[9px] transition duration-150 cursor-pointer tabular-money ${
                  txFilter === 'all'
                    ? 'bg-[#142A32] text-[#F5F7FA] font-semibold border border-[#254049]'
                    : 'text-[#718491] hover:text-[#A7B6C5]'
                }`}
              >
                Todos ({allRecentTransactions.length})
              </button>
              <button
                type="button"
                onClick={() => setTxFilter('sales')}
                className={`min-h-[34px] rounded-[9px] transition duration-150 cursor-pointer tabular-money ${
                  txFilter === 'sales'
                    ? 'bg-[#0D2E29] text-[#35F2B0] font-semibold border border-[#00D68F]/30'
                    : 'text-[#718491] hover:text-[#A7B6C5]'
                }`}
              >
                Vendas ({salesTxCount})
              </button>
              <button
                type="button"
                onClick={() => setTxFilter('costs')}
                className={`min-h-[34px] rounded-[9px] transition duration-150 cursor-pointer tabular-money ${
                  txFilter === 'costs'
                    ? 'bg-[#2B2616] text-[#F5CB55] font-semibold border border-[#F5CB55]/35'
                    : 'text-[#718491] hover:text-[#A7B6C5]'
                }`}
              >
                Custos ({costsTxCount})
              </button>
            </div>
          )}

          {/* Individual Transactions List */}
          {viewMode === 'individual' && (
            <div className="space-y-2">
              {filteredTransactions.length === 0 ? (
                <EmptyState
                  compact
                  icon={<Clock className="w-5 h-5" />}
                  title="Nenhum lançamento encontrado"
                  description="Registre sua primeira venda ou custo para acompanhar o caixa do dia."
                  action={
                    <button
                      type="button"
                      onClick={() => onOpenNewSale()}
                      className="btn-primary-green min-h-[42px] px-4 rounded-xl text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>Nova venda</span>
                    </button>
                  }
                />
              ) : (
                filteredTransactions.map((tx) => (
                  <TransactionCard
                    key={tx.id}
                    tx={tx}
                    isToday={tx.date === todayStr}
                    onEditSale={onUpdateSaleEntry ? handleOpenEditSaleEntry : undefined}
                    onRequestDelete={(item) => setPendingDelete({ kind: 'transaction', tx: item })}
                  />
                ))
              )}
            </div>
          )}

          {/* Daily Groups List */}
          {viewMode === 'daily' && (
            <div className="space-y-2">
              {allSales.length === 0 ? (
                <EmptyState
                  compact
                  icon={<Receipt className="w-5 h-5" />}
                  title="Nenhum dia registrado"
                  description="Os resumos diários aparecerão aqui conforme você lançar vendas e custos."
                />
              ) : (
                allSales.slice(0, 12).map((sale) => {
                  const isToday = sale.date === todayStr;
                  const isOnlyCost =
                    (!sale.totalSales || sale.totalSales === 0) &&
                    (sale.cost > 0 || (sale.costEntries && sale.costEntries.length > 0));

                  return (
                    <div
                      key={sale.id}
                      className="rounded-[16px] bg-[#10232B] border border-[#254049] p-3.5 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-[13px] font-semibold text-[#F5F7FA]">
                            <span>{formatDateBR(sale.date)}</span>
                            {isToday && (
                              <span className="text-[11px] font-medium text-[#00D68F]">· Hoje</span>
                            )}
                            {isOnlyCost && (
                              <span className="text-[11px] font-medium text-[#F5CB55]">
                                · Custo
                              </span>
                            )}
                          </div>
                          <p className="text-[12px] text-[#718491] mt-0.5">
                            {isOnlyCost
                              ? `Sem vendas · Custo: ${formatCurrency(sale.cost)}`
                              : `${sale.salesCount} ${
                                  sale.salesCount === 1 ? 'venda' : 'vendas'
                                }${sale.cost > 0 ? ` · Custo: ${formatCurrency(sale.cost)}` : ''}`}
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          {isOnlyCost ? (
                            <>
                              <p className="text-[15px] font-bold text-[#F5CB55] tabular-money">
                                - {formatCurrency(sale.cost)}
                              </p>
                              <span className="text-[11px] text-[#A7B6C5]">Saída do negócio</span>
                            </>
                          ) : (
                            <>
                              <p className="text-[15px] font-bold text-[#F5F7FA] tabular-money">
                                {formatCurrency(sale.totalSales)}
                              </p>
                              <span
                                className={`text-[12px] font-semibold tabular-money ${
                                  sale.profit < 0 ? 'text-[#F87171]' : 'text-[#00D68F]'
                                }`}
                              >
                                Lucro: {formatCurrency(sale.profit)}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[#254049]/70 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 flex-wrap text-[11px] text-[#A7B6C5] tabular-money">
                          {sale.paymentMethods?.pix ? (
                            <span>Pix {formatCurrency(sale.paymentMethods.pix)}</span>
                          ) : null}
                          {sale.paymentMethods?.credit ? (
                            <span>Cartão {formatCurrency(sale.paymentMethods.credit)}</span>
                          ) : null}
                          {sale.paymentMethods?.cash ? (
                            <span>Dinheiro {formatCurrency(sale.paymentMethods.cash)}</span>
                          ) : null}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleShareWhatsApp(sale)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#A7B6C5] hover:text-[#00D68F] hover:bg-[#142A32] transition cursor-pointer"
                            title="Compartilhar no WhatsApp"
                            aria-label="Compartilhar no WhatsApp"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenNewSale(sale)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#A7B6C5] hover:text-[#F5F7FA] hover:bg-[#142A32] transition cursor-pointer"
                            title="Editar dia"
                            aria-label="Editar dia"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDelete({ kind: 'day', sale })}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#718491] hover:text-[#F87171] hover:bg-[#F87171]/10 transition cursor-pointer"
                            title="Excluir dia"
                            aria-label="Excluir dia"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </section>
      </div>

      {/* Modal: Edit Payment Method of Sale Entry (Sales ONLY) */}
      <Modal
        isOpen={Boolean(editingSaleEntry)}
        onClose={() => setEditingSaleEntry(null)}
        title="Editar forma de pagamento"
        subtitle="Corrija entre Pix, Cartão ou Dinheiro"
        icon={
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00D68F]/15 border border-[#00D68F]/30 text-[#00D68F]">
            <Edit2 className="w-4 h-4" />
          </div>
        }
        maxWidthClass="max-w-sm"
      >
        {editingSaleEntry && (
          <div className="p-5 space-y-4">
            <div className="rounded-[16px] bg-[#0B1A21] border border-[#254049] p-4 text-center">
              <span className="text-[12px] text-[#718491]">Valor da venda</span>
              <p className="text-[30px] font-extrabold text-[#F5F7FA] tabular-money mt-0.5">
                {formatCurrency(editingSaleEntry.amount)}
              </p>
              <p className="text-[12px] text-[#A7B6C5] mt-1">
                {editingSaleEntry.date === todayStr ? 'Hoje' : formatDateBR(editingSaleEntry.date)}{' '}
                {editingSaleEntry.time ? `às ${editingSaleEntry.time}` : ''}
              </p>
            </div>

            <div className="space-y-2">
              <span className="block text-[13px] font-medium text-[#A7B6C5]">
                Forma de recebimento
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'pix', label: 'Pix', icon: QrCode, color: 'text-[#00D68F]' },
                    { id: 'cash', label: 'Dinheiro', icon: Banknote, color: 'text-[#F5CB55]' },
                    { id: 'card', label: 'Cartão', icon: CreditCard, color: 'text-sky-400' },
                  ] as const
                ).map(({ id, label, icon: Icon, color }) => {
                  const active = editPaymentMethod === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setEditPaymentMethod(id)}
                      className={`min-h-[72px] rounded-[14px] border flex flex-col items-center justify-center gap-1.5 transition cursor-pointer ${
                        active
                          ? 'bg-[#0D2E29] border-[#00D68F] text-[#F5F7FA]'
                          : 'bg-[#0B1A21] border-[#254049] text-[#A7B6C5] hover:border-[#345966]'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${color}`} />
                      <span className="text-[12px] font-semibold">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setEditingSaleEntry(null)}
                className="flex-1 min-h-[46px] rounded-[14px] bg-[#142A32] hover:bg-[#193540] border border-[#254049] text-[13px] font-semibold text-[#A7B6C5] transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveEditSaleEntry}
                disabled={isSavingEdit}
                className="btn-primary-green flex-2 min-h-[46px] rounded-[14px] text-[13px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>{isSavingEdit ? 'Salvando...' : 'Salvar alteração'}</span>
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Safe Deletion Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={handleConfirmDelete}
        title={
          pendingDelete?.kind === 'day'
            ? 'Excluir registro do dia?'
            : pendingDelete?.tx.type === 'cost'
            ? 'Excluir este custo?'
            : 'Excluir esta venda?'
        }
        description={
          pendingDelete?.kind === 'day'
            ? `Todos os lançamentos do dia ${formatDateBR(
                pendingDelete.sale.date
              )} serão removidos permanentemente.`
            : pendingDelete?.kind === 'transaction'
            ? `O lançamento de ${formatCurrency(pendingDelete.tx.amount)} será removido e o saldo será recalculado automaticamente.`
            : ''
        }
        confirmLabel="Excluir"
      />

      {/* Toast feedback */}
      <ToastNotification message={feedbackToast} onDismiss={() => setFeedbackToast(null)} />
    </div>
  );
};
