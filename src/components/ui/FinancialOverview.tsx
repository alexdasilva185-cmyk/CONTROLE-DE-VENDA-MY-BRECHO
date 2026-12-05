import React from 'react';
import { TrendingUp, ShoppingBag, Coins, Receipt, PlusCircle } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import { PeriodOption, PeriodSelector } from './PeriodSelector';
import { MetricCard } from './MetricCard';
import { QuickActionButton } from './QuickActionButton';
import { RevenueChart, ChartPoint } from './RevenueChart';

interface FinancialOverviewProps {
  periodOption: PeriodOption;
  onChangePeriod: (period: PeriodOption) => void;
  title: string;
  subtitle: string;
  salesCountLabel: string;
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  chartData: ChartPoint[];
  chartEmptyMessage?: string;
  onOpenNewSale: () => void;
  onOpenNewCost: () => void;
}

export const FinancialOverview: React.FC<FinancialOverviewProps> = ({
  periodOption,
  onChangePeriod,
  title,
  subtitle,
  salesCountLabel,
  totalRevenue,
  totalCost,
  totalProfit,
  chartData,
  chartEmptyMessage,
  onOpenNewSale,
  onOpenNewCost,
}) => {
  const profitTone: 'positive' | 'negative' = totalProfit < 0 ? 'negative' : 'positive';

  return (
    <section
      aria-label="Resultado financeiro"
      className="surface-hero-finance rounded-[22px] p-5 space-y-4 relative overflow-hidden"
    >
      {/* Subtle ambient green glow at top-right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-20 h-48 w-48 rounded-full bg-[#00D68F]/[0.07] blur-3xl"
      />

      {/* Card Header */}
      <div className="flex items-center justify-between gap-2 relative">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#00D68F]/15 border border-[#00D68F]/30 text-[#00D68F]">
            <TrendingUp className="w-4 h-4 stroke-[2.3]" />
          </div>
          <h2 className="text-[16px] font-semibold text-[#F5F7FA] tracking-tight truncate">
            {title}
          </h2>
        </div>

        <span className="text-[12px] font-medium text-[#A7B6C5] tabular-money whitespace-nowrap shrink-0">
          {salesCountLabel}
        </span>
      </div>

      {/* Period Segmented Control */}
      <PeriodSelector value={periodOption} onChange={onChangePeriod} />

      {/* Main Revenue Hero Figure */}
      <div className="pt-1">
        <p className="text-[42px] sm:text-[46px] font-extrabold text-[#F5F7FA] tabular-money tracking-tight leading-[1.08]">
          {formatCurrency(totalRevenue)}
        </p>
        <p className="text-[13px] text-[#A7B6C5] mt-1 font-medium">{subtitle}</p>
      </div>

      {/* Real Performance Chart integrated smoothly */}
      <RevenueChart data={chartData} emptyMessage={chartEmptyMessage} />

      {/* Financial Indicators (Vendido, Lucro Líquido, Custos) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        <MetricCard
          icon={<ShoppingBag className="w-3.5 h-3.5" />}
          label="Vendido no período"
          value={formatCurrency(totalRevenue)}
          tone="default"
          compact
        />
        <MetricCard
          icon={<Coins className="w-3.5 h-3.5" />}
          label="Lucro líquido"
          value={formatCurrency(totalProfit)}
          tone={profitTone}
          compact
        />
        <div className="col-span-2 sm:col-span-1">
          <MetricCard
            icon={<Receipt className="w-3.5 h-3.5" />}
            label="Custos no período"
            value={totalCost > 0 ? `- ${formatCurrency(totalCost)}` : formatCurrency(0)}
            tone={totalCost > 0 ? 'cost' : 'default'}
            compact
          />
        </div>
      </div>

      {/* Primary Quick Action Buttons */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <QuickActionButton
          variant="sale"
          icon={<PlusCircle className="w-5 h-5 stroke-[2.3]" />}
          label="Nova venda"
          onClick={onOpenNewSale}
        />
        <QuickActionButton
          variant="cost"
          icon={<Receipt className="w-4.5 h-4.5 stroke-[2.1]" />}
          label="Lançar custo"
          onClick={onOpenNewCost}
        />
      </div>
    </section>
  );
};
