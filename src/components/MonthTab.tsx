import React, { useState } from 'react';
import { DailySale, MonthSummary, AppSettings } from '../types/sales';
import {
  formatCurrency,
  formatPercent,
  formatDateBR,
  formatMonthYear,
} from '../utils/formatters';
import { generateMonthlyWhatsAppText, exportSalesToCSV } from '../utils/storage';
import {
  TrendingUp,
  DollarSign,
  Calendar,
  Share2,
  FileSpreadsheet,
  BarChart2,
  Edit2,
  Receipt,
  ShoppingBag,
  PlusCircle,
  Trophy,
  TrendingDown,
  QrCode,
  CreditCard,
  Banknote,
  Coins,
} from 'lucide-react';
import { AddCostModal } from './AddCostModal';
import { MetricCard } from './ui/MetricCard';
import { EmptyState } from './ui/EmptyState';

interface MonthTabProps {
  summary: MonthSummary;
  monthSales: DailySale[];
  settings: AppSettings;
  onOpenNewSale: (saleToEdit?: DailySale) => void;
  onAddCost?: (costInput: {
    date: string;
    amount: number;
    description: string;
    category?: string;
  }) => Promise<void> | void;
}

export const MonthTab: React.FC<MonthTabProps> = ({
  summary,
  monthSales,
  settings,
  onOpenNewSale,
  onAddCost,
}) => {
  const [selectedDayHover, setSelectedDayHover] = useState<DailySale | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const [isCostModalOpen, setIsCostModalOpen] = useState(false);
  const [chartMode, setChartMode] = useState<'chronological' | 'ranking'>('chronological');

  const activeDays = monthSales.filter((s) => s.totalSales > 0);

  const highestSaleDay =
    activeDays.length > 0
      ? activeDays.reduce((max, s) => (s.totalSales > max.totalSales ? s : max), activeDays[0])
      : null;

  const lowestSaleDay =
    activeDays.length > 1
      ? activeDays.reduce((min, s) => (s.totalSales < min.totalSales ? s : min), activeDays[0])
      : null;

  const sortedChartSales = [...activeDays].sort((a, b) => {
    if (chartMode === 'ranking') {
      return b.totalSales - a.totalSales;
    }
    return String(a.date || '').localeCompare(String(b.date || ''));
  });

  const maxSaleAmount = highestSaleDay ? Math.max(highestSaleDay.totalSales, 1) : 1;

  const totalPix = monthSales.reduce((acc, s) => acc + (s.paymentMethods?.pix || 0), 0);
  const totalCard = monthSales.reduce(
    (acc, s) => acc + (s.paymentMethods?.credit || 0) + (s.paymentMethods?.debit || 0),
    0
  );
  const totalCash = monthSales.reduce((acc, s) => acc + (s.paymentMethods?.cash || 0), 0);

  const handleShareWhatsApp = () => {
    const text = generateMonthlyWhatsAppText(summary, settings.businessName);
    const encoded = encodeURIComponent(text);
    const url = `https://api.whatsapp.com/send?text=${encoded}`;
    window.open(url, '_blank', 'noopener,noreferrer');

    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2500);
  };

  const handleExportCSV = () => {
    exportSalesToCSV(monthSales);
  };

  return (
    <div className="space-y-4">
      {/* Page Title & Action Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-0.5">
        <div>
          <h2 className="text-[22px] font-bold text-[#F5F7FA] tracking-tight">
            Controle mensal
          </h2>
          <p className="text-[13px] text-[#A7B6C5]">
            {formatMonthYear(summary.year, summary.month)}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setIsCostModalOpen(true)}
            className="min-h-[40px] px-3.5 rounded-[12px] bg-[#0B1A21] hover:bg-[#142A32] border border-[#F5CB55]/70 text-[12px] font-semibold text-[#F5F7FA] inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <PlusCircle className="w-4 h-4 text-[#F5CB55]" />
            <span>Lançar custo</span>
          </button>
          <button
            type="button"
            onClick={handleShareWhatsApp}
            className="btn-primary-green min-h-[40px] px-3.5 rounded-[12px] text-[12px] font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{copiedShare ? 'Enviado' : 'WhatsApp'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="min-h-[40px] px-3.5 rounded-[12px] bg-[#10232B] hover:bg-[#142A32] border border-[#254049] text-[12px] font-semibold text-[#A7B6C5] hover:text-[#F5F7FA] inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
            title="Exportar para Excel / CSV"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#00C9A7]" />
            <span>Planilha</span>
          </button>
        </div>
      </div>

      {/* Main Monthly Hero + KPIs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Hero Monthly Revenue Card */}
        <div className="lg:col-span-5 surface-hero-finance rounded-[22px] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#00D68F]/15 border border-[#00D68F]/30 text-[#00D68F]">
                <DollarSign className="w-4 h-4" />
              </div>
              <span className="text-[15px] font-semibold text-[#F5F7FA]">Faturamento do mês</span>
            </div>
            <span className="text-[12px] font-medium text-[#A7B6C5] tabular-money">
              {summary.totalSalesCount} {summary.totalSalesCount === 1 ? 'venda' : 'vendas'}
            </span>
          </div>

          <div>
            <p className="text-[40px] sm:text-[44px] font-extrabold text-[#F5F7FA] tabular-money tracking-tight leading-none">
              {formatCurrency(summary.totalRevenue)}
            </p>
            <p className="text-[13px] text-[#A7B6C5] mt-2">
              {summary.daysWithSales}{' '}
              {summary.daysWithSales === 1 ? 'dia com vendas' : 'dias com vendas'} em{' '}
              {formatMonthYear(summary.year, summary.month)}
            </p>
          </div>

          {/* Payment Breakdown inside Hero */}
          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#254049]/70">
            <div>
              <span className="flex items-center gap-1 text-[11px] text-[#00D68F] font-medium">
                <QrCode className="w-3 h-3" />
                Pix
              </span>
              <p className="text-[13px] font-bold text-[#F5F7FA] tabular-money mt-0.5 truncate">
                {formatCurrency(totalPix)}
              </p>
            </div>
            <div>
              <span className="flex items-center gap-1 text-[11px] text-sky-400 font-medium">
                <CreditCard className="w-3 h-3" />
                Cartão
              </span>
              <p className="text-[13px] font-bold text-[#F5F7FA] tabular-money mt-0.5 truncate">
                {formatCurrency(totalCard)}
              </p>
            </div>
            <div>
              <span className="flex items-center gap-1 text-[11px] text-[#F5CB55] font-medium">
                <Banknote className="w-3 h-3" />
                Dinheiro
              </span>
              <p className="text-[13px] font-bold text-[#F5F7FA] tabular-money mt-0.5 truncate">
                {formatCurrency(totalCash)}
              </p>
            </div>
          </div>
        </div>

        {/* 4 Financial Metric Cards */}
        <div className="lg:col-span-7 grid grid-cols-2 gap-3">
          <MetricCard
            icon={<Coins className="w-4 h-4" />}
            label="Lucro líquido total"
            value={formatCurrency(summary.totalProfit)}
            sublabel={
              summary.totalCost === 0
                ? 'Sem custos registrados'
                : `Margem: ${formatPercent(summary.averageProfitMargin)}`
            }
            tone={summary.totalProfit < 0 ? 'negative' : 'positive'}
          />

          <MetricCard
            icon={<Receipt className="w-4 h-4" />}
            label="Custos do mês"
            value={formatCurrency(summary.totalCost)}
            sublabel={summary.totalCost > 0 ? 'Despesas lançadas' : 'Nenhum custo lançado'}
            tone={summary.totalCost > 0 ? 'cost' : 'default'}
          />

          <MetricCard
            icon={<Calendar className="w-4 h-4" />}
            label="Dias em que vendeu"
            value={`${summary.daysWithSales} ${summary.daysWithSales === 1 ? 'dia' : 'dias'}`}
            sublabel={
              summary.daysWithSales === 0
                ? 'Nenhuma venda no mês'
                : `${summary.totalSalesCount} vendas registradas`
            }
            tone="default"
          />

          <MetricCard
            icon={<ShoppingBag className="w-4 h-4" />}
            label="Volume de vendas"
            value={`${summary.totalSalesCount} ${summary.totalSalesCount === 1 ? 'venda' : 'vendas'}`}
            sublabel="Total de operações no mês"
            tone="default"
          />
        </div>
      </div>

      {/* Best & Lowest Day Comparison Cards */}
      {highestSaleDay && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setSelectedDayHover(highestSaleDay)}
            className="text-left surface-card rounded-[18px] p-4 hover:border-[#00D68F]/50 transition cursor-pointer flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#F5CB55]">
                <Trophy className="w-4 h-4 shrink-0" />
                <span>Dia que mais vendeu</span>
              </div>
              <p className="text-[22px] font-bold text-[#F5F7FA] tabular-money mt-1">
                {formatCurrency(highestSaleDay.totalSales)}
              </p>
              <p className="text-[12px] text-[#A7B6C5] mt-0.5 tabular-money">
                {formatDateBR(highestSaleDay.date)} · {highestSaleDay.salesCount}{' '}
                {highestSaleDay.salesCount === 1 ? 'venda' : 'vendas'}
              </p>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F5CB55]/15 border border-[#F5CB55]/30 text-[#F5CB55]">
              <TrendingUp className="w-5 h-5" />
            </div>
          </button>

          {lowestSaleDay ? (
            <button
              type="button"
              onClick={() => setSelectedDayHover(lowestSaleDay)}
              className="text-left surface-card rounded-[18px] p-4 hover:border-[#345966] transition cursor-pointer flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#A7B6C5]">
                  <TrendingDown className="w-4 h-4 shrink-0" />
                  <span>Dia que menos vendeu</span>
                </div>
                <p className="text-[22px] font-bold text-[#F5F7FA] tabular-money mt-1">
                  {formatCurrency(lowestSaleDay.totalSales)}
                </p>
                <p className="text-[12px] text-[#A7B6C5] mt-0.5 tabular-money">
                  {formatDateBR(lowestSaleDay.date)} · {lowestSaleDay.salesCount}{' '}
                  {lowestSaleDay.salesCount === 1 ? 'venda' : 'vendas'}
                </p>
              </div>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#142A32] border border-[#254049] text-[#A7B6C5]">
                <TrendingDown className="w-5 h-5" />
              </div>
            </button>
          ) : (
            <div className="surface-card rounded-[18px] p-4 flex flex-col justify-center">
              <span className="text-[12px] font-semibold text-[#718491]">Comparativo diário</span>
              <p className="text-[13px] text-[#A7B6C5] mt-1">
                Registre vendas em mais de um dia para comparar o menor e o maior faturamento.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Comparative Chart + Daily Detail Split on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Daily Comparative Interactive Bar Chart */}
        <section className="lg:col-span-7 surface-card rounded-[20px] p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h3 className="text-[16px] font-semibold text-[#F5F7FA] flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-[#00D68F]" />
                <span>Comparativo dia a dia</span>
              </h3>
              <p className="text-[12px] text-[#718491]">
                Toque em uma barra para ver detalhes do dia
              </p>
            </div>

            {activeDays.length > 1 && (
              <div className="flex items-center p-1 rounded-[12px] bg-[#0B1A21] border border-[#254049] text-[12px] font-semibold">
                <button
                  type="button"
                  onClick={() => setChartMode('chronological')}
                  className={`px-2.5 py-1 rounded-[9px] transition cursor-pointer ${
                    chartMode === 'chronological'
                      ? 'bg-[#00D68F] text-[#071218]'
                      : 'text-[#A7B6C5] hover:text-[#F5F7FA]'
                  }`}
                >
                  Por data
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode('ranking')}
                  className={`px-2.5 py-1 rounded-[9px] transition cursor-pointer ${
                    chartMode === 'ranking'
                      ? 'bg-[#00D68F] text-[#071218]'
                      : 'text-[#A7B6C5] hover:text-[#F5F7FA]'
                  }`}
                >
                  Ranking
                </button>
              </div>
            )}
          </div>

          {selectedDayHover && (
            <div className="rounded-[14px] bg-[#142A32] border border-[#00D68F]/35 p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[13px] font-semibold text-[#F5F7FA]">
                  <span>Dia {formatDateBR(selectedDayHover.date)}</span>
                  {highestSaleDay && selectedDayHover.id === highestSaleDay.id && (
                    <span className="text-[11px] font-semibold text-[#F5CB55]">· Maior venda</span>
                  )}
                  {lowestSaleDay && selectedDayHover.id === lowestSaleDay.id && (
                    <span className="text-[11px] font-medium text-[#A7B6C5]">· Menor venda</span>
                  )}
                </div>
                <p className="text-[12px] text-[#A7B6C5] mt-0.5">
                  {selectedDayHover.salesCount}{' '}
                  {selectedDayHover.salesCount === 1 ? 'venda realizada' : 'vendas realizadas'}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[15px] font-bold text-[#F5F7FA] tabular-money">
                  {formatCurrency(selectedDayHover.totalSales)}
                </p>
                <p className="text-[12px] font-semibold text-[#00D68F] tabular-money">
                  Lucro: {formatCurrency(selectedDayHover.profit)}
                </p>
              </div>
            </div>
          )}

          {activeDays.length === 0 ? (
            <EmptyState
              compact
              icon={<BarChart2 className="w-5 h-5" />}
              title="Sem vendas neste mês"
              description="Quando você registrar vendas, o comparativo diário aparecerá automaticamente aqui."
            />
          ) : (
            <div className="flex items-end justify-around gap-2.5 h-56 pt-6 pb-2 overflow-x-auto">
              {sortedChartSales.map((sale) => {
                const isHighest = highestSaleDay && sale.id === highestSaleDay.id;
                const isLowest = lowestSaleDay && sale.id === lowestSaleDay.id;
                const isSelected = selectedDayHover?.id === sale.id;

                const ratio = sale.totalSales / maxSaleAmount;
                const heightPercent = Math.max(24, Math.round(ratio * 88));

                const dateParts = String(sale.date || '').split('-').map(Number);
                const y = dateParts[0] || new Date().getFullYear();
                const m = dateParts[1] || 1;
                const d = dateParts[2] || 1;
                const dateObj = new Date(y, m - 1, d);
                const weekday = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][dateObj.getDay()] || '';

                return (
                  <button
                    type="button"
                    key={sale.id}
                    onClick={() => setSelectedDayHover(sale)}
                    className="flex flex-col items-center flex-1 min-w-[58px] max-w-[76px] h-full justify-end group cursor-pointer focus:outline-none"
                  >
                    <div className="flex flex-col items-center mb-1.5">
                      {isHighest && (
                        <span className="text-[10px] font-bold text-[#F5CB55] mb-0.5">1º</span>
                      )}
                      <span className="text-[11px] font-semibold text-[#F5F7FA] tabular-money text-center whitespace-nowrap">
                        {formatCurrency(sale.totalSales)}
                      </span>
                    </div>

                    <div
                      className={`w-full rounded-t-[12px] rounded-b-[6px] transition-all duration-200 ${
                        isHighest
                          ? 'bg-gradient-to-t from-[#00C9A7] via-[#00D68F] to-[#35F2B0]'
                          : isLowest
                          ? 'bg-[#254049]'
                          : 'bg-gradient-to-t from-[#0B4F43] to-[#00D68F]/85'
                      } ${isSelected ? 'ring-2 ring-[#F5F7FA]' : 'group-hover:brightness-110'}`}
                      style={{ height: `${heightPercent}%` }}
                    />

                    <div className="flex flex-col items-center mt-2">
                      <span
                        className={`text-[12px] font-semibold tabular-money ${
                          isHighest
                            ? 'text-[#35F2B0]'
                            : isSelected
                            ? 'text-[#F5F7FA]'
                            : 'text-[#A7B6C5]'
                        }`}
                      >
                        {String(d).padStart(2, '0')}
                      </span>
                      <span className="text-[10px] text-[#718491]">{weekday}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Daily Breakdown Table */}
        <section className="lg:col-span-5 surface-card rounded-[20px] p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[16px] font-semibold text-[#F5F7FA]">Detalhamento diário</h3>
            <span className="text-[12px] text-[#718491] tabular-money">
              {monthSales.length} {monthSales.length === 1 ? 'dia' : 'dias'}
            </span>
          </div>

          {monthSales.length === 0 ? (
            <p className="py-8 text-center text-[13px] text-[#718491]">
              Nenhum lançamento registrado neste mês.
            </p>
          ) : (
            <div className="divide-y divide-[#254049]/60">
              {monthSales.map((sale) => {
                const isOnlyCost =
                  (!sale.totalSales || sale.totalSales === 0) &&
                  (sale.cost > 0 || (sale.costEntries && sale.costEntries.length > 0));
                const isOnlySales = sale.totalSales > 0 && (!sale.cost || sale.cost === 0);

                return (
                  <div
                    key={sale.id}
                    className="py-3 flex items-center justify-between gap-3 first:pt-1 last:pb-1"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[13px]">
                        <span className="font-semibold text-[#F5F7FA] tabular-money">
                          {formatDateBR(sale.date)}
                        </span>
                        <span
                          className={`text-[11px] font-medium ${
                            isOnlyCost
                              ? 'text-[#F5CB55]'
                              : isOnlySales
                              ? 'text-[#00D68F]'
                              : 'text-[#00C9A7]'
                          }`}
                        >
                          · {isOnlyCost ? 'Custo' : isOnlySales ? 'Venda' : 'Venda + Custo'}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#718491] mt-0.5 truncate">
                        {isOnlyCost
                          ? `Sem vendas · Custo: ${formatCurrency(sale.cost)}`
                          : isOnlySales
                          ? `${sale.salesCount} ${sale.salesCount === 1 ? 'venda' : 'vendas'}`
                          : `${sale.salesCount} ${
                              sale.salesCount === 1 ? 'venda' : 'vendas'
                            } · Custo: ${formatCurrency(sale.cost)}`}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="text-right">
                        {isOnlyCost ? (
                          <>
                            <p className="text-[14px] font-bold text-[#F5CB55] tabular-money">
                              - {formatCurrency(sale.cost)}
                            </p>
                            <p className="text-[11px] text-[#A7B6C5]">Saída</p>
                          </>
                        ) : (
                          <>
                            <p className="text-[14px] font-bold text-[#F5F7FA] tabular-money">
                              {formatCurrency(sale.totalSales)}
                            </p>
                            <p
                              className={`text-[11px] font-semibold tabular-money ${
                                sale.profit >= 0 ? 'text-[#00D68F]' : 'text-[#F87171]'
                              }`}
                            >
                              {sale.profit >= 0
                                ? `Lucro: ${formatCurrency(sale.profit)}`
                                : `Prejuízo: ${formatCurrency(sale.profit)}`}
                            </p>
                          </>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenNewSale(sale)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#718491] hover:text-[#F5F7FA] hover:bg-[#142A32] transition cursor-pointer"
                        title="Editar"
                        aria-label="Editar dia"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {onAddCost && (
        <AddCostModal
          isOpen={isCostModalOpen}
          onClose={() => setIsCostModalOpen(false)}
          onSaveCost={onAddCost}
        />
      )}
    </div>
  );
};
