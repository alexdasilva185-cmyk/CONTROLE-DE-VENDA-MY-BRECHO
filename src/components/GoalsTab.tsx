import React, { useState } from 'react';
import { MonthSummary, AppSettings } from '../types/sales';
import { formatCurrency, formatPercent, parseBRInputToNumber } from '../utils/formatters';
import { calculateGoalProgress } from '../utils/calculations';
import {
  Target,
  CheckCircle2,
  TrendingUp,
  Calendar,
  Edit3,
  Award,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { MetricCard } from './ui/MetricCard';

interface GoalsTabProps {
  summary: MonthSummary;
  settings: AppSettings;
  onUpdateSettings: (settings: Partial<AppSettings>) => void;
}

export const GoalsTab: React.FC<GoalsTabProps> = ({
  summary,
  settings,
  onUpdateSettings,
}) => {
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(String(settings.monthlyGoal || 15000));

  const goalProgress = calculateGoalProgress(
    summary.totalRevenue,
    settings.monthlyGoal,
    summary.year,
    summary.month
  );

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseBRInputToNumber(goalInput);
    if (val > 0) {
      onUpdateSettings({ monthlyGoal: val });
      setIsEditingGoal(false);
    }
  };

  const handleCelebrate = () => {
    try {
      confetti({
        particleCount: 70,
        spread: 65,
        origin: { y: 0.65 },
        colors: ['#00D68F', '#00C9A7', '#35F2B0', '#F5CB55'],
      });
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-0.5">
        <div>
          <h2 className="text-[22px] font-bold text-[#F5F7FA] tracking-tight">
            Metas financeiras
          </h2>
          <p className="text-[13px] text-[#A7B6C5]">
            Acompanhe o ritmo de vendas para atingir sua meta mensal
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setGoalInput(String(settings.monthlyGoal));
            setIsEditingGoal(!isEditingGoal);
          }}
          className="min-h-[42px] px-3.5 rounded-[14px] bg-[#10232B] hover:bg-[#142A32] border border-[#254049] text-[13px] font-semibold text-[#F5F7FA] inline-flex items-center gap-1.5 transition cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Edit3 className="w-4 h-4 text-[#00D68F]" />
          <span>{isEditingGoal ? 'Cancelar' : 'Alterar meta'}</span>
        </button>
      </div>

      {/* Inline Goal Editor */}
      {isEditingGoal && (
        <form
          onSubmit={handleSaveGoal}
          className="surface-card rounded-[20px] p-5 border-[#00D68F]/40 space-y-4"
        >
          <label className="block text-[13px] font-semibold text-[#F5F7FA]">
            Definir meta de faturamento mensal
          </label>

          <div className="relative flex items-center">
            <span className="absolute left-4 text-[16px] font-bold text-[#718491]">R$</span>
            <input
              type="text"
              inputMode="decimal"
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              className="w-full min-h-[52px] rounded-[14px] bg-[#0B1A21] border border-[#254049] focus:border-[#00D68F] pl-12 pr-4 text-[22px] font-bold text-[#F5F7FA] tabular-money focus:outline-none"
              placeholder="15000,00"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[12px] text-[#718491]">Sugestões:</span>
            {[5000, 10000, 15000, 20000, 30000].map((val) => (
              <button
                type="button"
                key={val}
                onClick={() => setGoalInput(String(val))}
                className="min-h-[34px] px-3 rounded-xl bg-[#142A32] hover:bg-[#193540] border border-[#254049] text-[12px] font-semibold text-[#A7B6C5] hover:text-[#F5F7FA] tabular-money transition cursor-pointer"
              >
                R$ {val / 1000}k
              </button>
            ))}
          </div>

          <button
            type="submit"
            className="btn-primary-green w-full min-h-[48px] rounded-[14px] text-[14px] font-bold cursor-pointer"
          >
            Salvar nova meta
          </button>
        </form>
      )}

      {/* Responsive Desktop Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Main Goal Progress Card */}
        <section className="lg:col-span-7 surface-hero-finance rounded-[22px] p-5 space-y-5">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#254049]/70">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00D68F]/15 border border-[#00D68F]/30 text-[#00D68F]">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[12px] text-[#A7B6C5] block">Meta do mês</span>
                <p className="text-[20px] font-bold text-[#F5F7FA] tabular-money">
                  {formatCurrency(settings.monthlyGoal)}
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[12px] text-[#A7B6C5] block">Progresso</span>
              <p className="text-[22px] font-extrabold text-[#00D68F] tabular-money">
                {formatPercent(goalProgress.actualPercent)}
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="h-3.5 w-full rounded-full bg-[#0B1A21] overflow-hidden p-0.5 border border-[#254049]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#00C9A7] via-[#00D68F] to-[#35F2B0] transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, goalProgress.percent))}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#718491] tabular-money">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>

          {/* Faturado vs Restante */}
          <div className="grid grid-cols-2 gap-3">
            <MetricCard
              icon={<TrendingUp className="w-4 h-4" />}
              label="Já faturado"
              value={formatCurrency(summary.totalRevenue)}
              tone="positive"
              compact
            />
            <MetricCard
              icon={<Target className="w-4 h-4" />}
              label="Falta vender"
              value={formatCurrency(goalProgress.remainingAmount)}
              tone={goalProgress.remainingAmount > 0 ? 'cost' : 'positive'}
              compact
            />
          </div>
        </section>

        {/* Right Column: Daily Pace & Insights */}
        <div className="lg:col-span-5 space-y-4">
          {goalProgress.isCompleted ? (
            <div className="surface-sync-active rounded-[20px] p-5 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#00D68F]/15 border border-[#00D68F]/35 text-[#00D68F]">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-[18px] font-bold text-[#F5F7FA]">Meta mensal atingida</h3>
                <p className="text-[13px] text-[#A7B6C5] mt-1 leading-relaxed">
                  Você superou o objetivo de {formatCurrency(settings.monthlyGoal)} neste mês.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCelebrate}
                className="btn-primary-green min-h-[44px] px-5 rounded-[14px] text-[13px] font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Comemorar conquista</span>
              </button>
            </div>
          ) : (
            <div className="surface-card rounded-[20px] p-5 space-y-3">
              <div className="flex items-center gap-2 text-[14px] font-semibold text-[#00D68F]">
                <Calendar className="w-4 h-4" />
                <span>Ritmo diário necessário</span>
              </div>
              <p className="text-[13px] text-[#A7B6C5]">
                Restam <strong className="text-[#F5F7FA]">{goalProgress.remainingDays} dias</strong>{' '}
                neste mês.
              </p>
              <div className="flex items-baseline gap-2 pt-1">
                <span className="text-[28px] font-extrabold text-[#F5F7FA] tabular-money">
                  {formatCurrency(goalProgress.neededPerRemainingDay)}
                </span>
                <span className="text-[13px] text-[#A7B6C5]">por dia</span>
              </div>
              <p className="text-[12px] text-[#718491] leading-relaxed">
                Mantendo essa média diária até o fim do mês, você alcança sua meta de{' '}
                {formatCurrency(settings.monthlyGoal)}.
              </p>
            </div>
          )}

          <div className="surface-card rounded-[20px] p-5 space-y-2">
            <h3 className="text-[15px] font-semibold text-[#F5F7FA] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#00D68F]" />
              <span>Análise de ticket médio</span>
            </h3>
            <p className="text-[13px] text-[#A7B6C5] leading-relaxed">
              Seu valor médio por venda neste mês está em{' '}
              <strong className="text-[#F5F7FA] tabular-money">
                {formatCurrency(summary.averageTicket)}
              </strong>
              . Oferecer combinações de peças ou acessórios pode elevar o faturamento sem depender
              de mais atendimentos.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
