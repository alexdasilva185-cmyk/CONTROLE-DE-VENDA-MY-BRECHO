import React, { useState, useEffect, useMemo, useRef } from 'react';
import { DailySale, AppSettings } from '../types/sales';
import {
  getTodayDateString,
  getCurrentBrazilianTimeString,
  parseBRInputToNumber,
  formatAutoCurrencyInput,
  formatNumberToBRInput,
} from '../utils/formatters';
import {
  Check,
  DollarSign,
  Calendar,
  Sparkles,
  QrCode,
  Banknote,
  CreditCard,
  Calculator,
  Clock,
  Receipt,
  ArrowUpCircle,
  ArrowDownCircle,
  Tag,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CalculatorModal } from './CalculatorModal';
import { Modal } from './ui/Modal';

type PaymentMethodType = 'pix' | 'cash' | 'card';

const COMMON_COST_CATEGORIES = [
  'Mercadoria / Estoque',
  'Embalagens & Sacolas',
  'Aluguel / Ponto',
  'Frete / Correios',
  'Contas (Luz / Internet)',
  'Outros Gastos',
];

interface SaleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (sale: {
    date: string;
    totalSales: number;
    cost: number;
    profit?: number;
    salesCount: number;
    paymentMethods?: DailySale['paymentMethods'];
    entries?: DailySale['entries'];
    notes?: string;
  }) => void;
  onSaveCost?: (costInput: {
    date: string;
    amount: number;
    description: string;
    category?: string;
  }) => Promise<void> | void;
  initialSale?: DailySale | null;
  initialType?: 'sale' | 'cost';
  settings: AppSettings;
  existingSales: DailySale[];
}

export const SaleFormModal: React.FC<SaleFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onSaveCost,
  initialSale,
  initialType = 'sale',
  existingSales,
}) => {
  const todayStr = getTodayDateString();

  const [entryType, setEntryType] = useState<'sale' | 'cost'>(initialType);
  const [costCategory, setCostCategory] = useState<string>('Mercadoria / Estoque');
  const [costDescription, setCostDescription] = useState<string>('');
  const [date, setDate] = useState<string>(todayStr);
  const [time, setTime] = useState<string>(() => getCurrentBrazilianTimeString());
  const [amountInput, setAmountInput] = useState<string>('');
  const [isCalcOpen, setIsCalcOpen] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('pix');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const submitLockRef = useRef<boolean>(false);

  const yesterdayStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, []);

  useEffect(() => {
    submitLockRef.current = false;
    setIsSubmitting(false);
    if (initialSale) {
      setDate(initialSale.date || todayStr);
      setAmountInput(formatNumberToBRInput(initialSale.totalSales));
      setTime(getCurrentBrazilianTimeString());
      setEntryType('sale');
      if (
        initialSale.paymentMethods?.cash &&
        initialSale.paymentMethods.cash > (initialSale.paymentMethods.pix || 0)
      ) {
        setPaymentMethod('cash');
      } else if (initialSale.paymentMethods?.credit || initialSale.paymentMethods?.debit) {
        setPaymentMethod('card');
      } else {
        setPaymentMethod('pix');
      }
    } else {
      setDate(todayStr);
      setTime(getCurrentBrazilianTimeString());
      setAmountInput('');
      setPaymentMethod('pix');
      setCostCategory('Mercadoria / Estoque');
      setCostDescription('');
      setEntryType(initialType || 'sale');
    }
  }, [initialSale, isOpen, todayStr, initialType]);

  if (!isOpen) return null;

  const currentAmount = parseBRInputToNumber(amountInput);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentAmount <= 0 || submitLockRef.current) return;

    submitLockRef.current = true;
    setIsSubmitting(true);

    try {
      // A. Cost entry
      if (entryType === 'cost') {
        if (onSaveCost) {
          await onSaveCost({
            date,
            amount: currentAmount,
            description: costDescription.trim() || costCategory,
            category: costCategory,
          });
        }
        onClose();
        return;
      }

      // B. Sale entry
      const existing = existingSales.find((s) => s.date === date);

      let finalTotalSales = currentAmount;
      let finalSalesCount = 1;
      let finalPix = paymentMethod === 'pix' ? currentAmount : 0;
      let finalCard = paymentMethod === 'card' ? currentAmount : 0;
      let finalCash = paymentMethod === 'cash' ? currentAmount : 0;

      if (initialSale && initialSale.date === date && initialSale.id) {
        finalTotalSales = currentAmount;
        finalSalesCount = initialSale.salesCount || 1;
        finalPix = paymentMethod === 'pix' ? currentAmount : 0;
        finalCard = paymentMethod === 'card' ? currentAmount : 0;
        finalCash = paymentMethod === 'cash' ? currentAmount : 0;
      } else if (existing && !(initialSale && initialSale.id)) {
        finalTotalSales = existing.totalSales + currentAmount;
        finalSalesCount = (existing.salesCount || 1) + 1;
        finalPix = (existing.paymentMethods?.pix || 0) + (paymentMethod === 'pix' ? currentAmount : 0);
        finalCard =
          (existing.paymentMethods?.credit || 0) +
          (existing.paymentMethods?.debit || 0) +
          (paymentMethod === 'card' ? currentAmount : 0);
        finalCash =
          (existing.paymentMethods?.cash || 0) + (paymentMethod === 'cash' ? currentAmount : 0);
      }

      const timeStr = time.trim() || getCurrentBrazilianTimeString();
      const newEntry = {
        id: `entry-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        amount: currentAmount,
        paymentMethod,
        time: timeStr,
        createdAt: new Date().toISOString(),
      };

      let finalEntries = existing?.entries ? [newEntry, ...existing.entries] : [newEntry];
      if (initialSale && initialSale.id && initialSale.date === date) {
        finalEntries =
          initialSale.entries && initialSale.entries.length > 0 ? initialSale.entries : [newEntry];
      }

      const manualCost =
        Array.isArray(existing?.costEntries) && existing.costEntries.length > 0
          ? existing.costEntries.reduce((acc, c) => acc + (Number(c.amount) || 0), 0)
          : 0;
      const calculatedProfit = finalTotalSales - manualCost;

      onSave({
        date,
        totalSales: finalTotalSales,
        cost: manualCost,
        profit: calculatedProfit,
        salesCount: finalSalesCount,
        paymentMethods: {
          pix: finalPix > 0 ? finalPix : undefined,
          credit: finalCard > 0 ? finalCard : undefined,
          cash: finalCash > 0 ? finalCash : undefined,
        },
        entries: finalEntries,
      });

      try {
        confetti({
          particleCount: 45,
          spread: 55,
          origin: { y: 0.72 },
          colors: ['#00D68F', '#00C9A7', '#35F2B0', '#F5CB55'],
        });
      } catch {
        // ignore
      }

      onClose();
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={
          entryType === 'cost'
            ? 'Lançar custo'
            : initialSale?.id
            ? 'Editar venda'
            : 'Nova venda'
        }
        subtitle={
          entryType === 'cost'
            ? 'Registre despesas de mercadoria ou operação'
            : 'Informe o valor e a forma de recebimento'
        }
        icon={
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
              entryType === 'cost'
                ? 'bg-[#F5CB55]/15 border-[#F5CB55]/35 text-[#F5CB55]'
                : 'bg-[#00D68F]/15 border-[#00D68F]/35 text-[#00D68F]'
            }`}
          >
            {entryType === 'cost' ? <Receipt className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
          </div>
        }
      >
        {/* Mode Switcher (Venda vs Custo) */}
        {!initialSale?.id && (
          <div className="px-5 pt-4">
            <div className="grid grid-cols-2 gap-1 p-1 rounded-[14px] bg-[#0B1A21] border border-[#254049] text-[13px] font-semibold">
              <button
                type="button"
                onClick={() => setEntryType('sale')}
                className={`min-h-[40px] rounded-[10px] transition flex items-center justify-center gap-2 cursor-pointer ${
                  entryType === 'sale'
                    ? 'bg-[#00D68F] text-[#071218] font-bold'
                    : 'text-[#A7B6C5] hover:text-[#F5F7FA]'
                }`}
              >
                <ArrowUpCircle className="w-4 h-4" />
                <span>Venda (Entrada)</span>
              </button>
              <button
                type="button"
                onClick={() => setEntryType('cost')}
                className={`min-h-[40px] rounded-[10px] transition flex items-center justify-center gap-2 cursor-pointer ${
                  entryType === 'cost'
                    ? 'bg-[#F5CB55] text-[#071218] font-bold'
                    : 'text-[#A7B6C5] hover:text-[#F5F7FA]'
                }`}
              >
                <ArrowDownCircle className="w-4 h-4" />
                <span>Custo (Saída)</span>
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Date & Time */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-[12px] font-semibold text-[#A7B6C5]">
              <Calendar className="w-3.5 h-3.5 text-[#00D68F]" />
              <span>Data do lançamento</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setDate(todayStr)}
                className={`min-h-[40px] rounded-[12px] text-[12px] font-semibold border transition cursor-pointer ${
                  date === todayStr
                    ? entryType === 'cost'
                      ? 'bg-[#2B2616] border-[#F5CB55] text-[#F5CB55]'
                      : 'bg-[#0D2E29] border-[#00D68F] text-[#35F2B0]'
                    : 'bg-[#0B1A21] border-[#254049] text-[#A7B6C5] hover:text-[#F5F7FA]'
                }`}
              >
                Hoje
              </button>
              <button
                type="button"
                onClick={() => setDate(yesterdayStr)}
                className={`min-h-[40px] rounded-[12px] text-[12px] font-semibold border transition cursor-pointer ${
                  date === yesterdayStr
                    ? entryType === 'cost'
                      ? 'bg-[#2B2616] border-[#F5CB55] text-[#F5CB55]'
                      : 'bg-[#0D2E29] border-[#00D68F] text-[#35F2B0]'
                    : 'bg-[#0B1A21] border-[#254049] text-[#A7B6C5] hover:text-[#F5F7FA]'
                }`}
              >
                Ontem
              </button>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[40px] px-2 text-[12px] font-medium rounded-[12px] bg-[#0B1A21] border border-[#254049] text-[#F5F7FA] focus:outline-none focus:border-[#00D68F] tabular-money"
              />
            </div>

            <div className="flex items-center justify-between pt-1 text-[12px] text-[#A7B6C5]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#718491]" />
                Horário (Brasília)
              </span>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="bg-[#0B1A21] border border-[#254049] rounded-lg px-2.5 py-1 text-[12px] text-[#F5F7FA] tabular-money focus:outline-none focus:border-[#00D68F]"
              />
            </div>
          </div>

          {/* Value Input */}
          <div className="rounded-[18px] bg-[#0B1A21] border border-[#254049] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label
                className={`text-[12px] font-semibold flex items-center gap-1.5 ${
                  entryType === 'cost' ? 'text-[#F5CB55]' : 'text-[#00D68F]'
                }`}
              >
                <DollarSign className="w-4 h-4" />
                <span>{entryType === 'cost' ? 'Valor do custo' : 'Valor da venda'}</span>
              </label>

              <button
                type="button"
                onClick={() => setIsCalcOpen(true)}
                className="min-h-[32px] px-2.5 rounded-xl bg-[#10232B] hover:bg-[#142A32] border border-[#254049] text-[12px] font-medium text-[#A7B6C5] hover:text-[#F5F7FA] inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <Calculator className="w-3.5 h-3.5 text-[#00D68F]" />
                <span>Calculadora</span>
              </button>
            </div>

            <div className="relative flex items-center">
              <span className="absolute left-3.5 text-[20px] font-bold text-[#718491]">R$</span>
              <input
                type="text"
                inputMode="decimal"
                placeholder="0,00"
                value={amountInput}
                onChange={(e) => setAmountInput(formatAutoCurrencyInput(e.target.value))}
                autoFocus
                required
                className={`w-full rounded-[14px] bg-[#071218] border-2 py-3.5 pl-12 pr-4 text-[32px] font-extrabold text-[#F5F7FA] placeholder-[#254049] focus:outline-none tabular-money transition ${
                  entryType === 'cost'
                    ? 'border-[#F5CB55]/45 focus:border-[#F5CB55]'
                    : 'border-[#00D68F]/40 focus:border-[#00D68F]'
                }`}
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <span className="text-[11px] text-[#718491] shrink-0">Atalhos:</span>
              {[20, 50, 100, 200, 500].map((val) => (
                <button
                  type="button"
                  key={val}
                  onClick={() => {
                    const current = parseBRInputToNumber(amountInput);
                    setAmountInput(formatNumberToBRInput(current + val));
                  }}
                  className="min-h-[32px] px-2.5 rounded-lg bg-[#10232B] hover:bg-[#142A32] text-[#A7B6C5] hover:text-[#F5F7FA] border border-[#254049] text-[12px] font-semibold tabular-money transition cursor-pointer shrink-0"
                >
                  +{val}
                </button>
              ))}
            </div>
          </div>

          {/* Cost Details */}
          {entryType === 'cost' && (
            <div className="space-y-3">
              <div>
                <label className="flex items-center gap-1.5 text-[12px] font-semibold text-[#A7B6C5] mb-2">
                  <Tag className="w-3.5 h-3.5 text-[#F5CB55]" />
                  <span>Categoria do custo</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {COMMON_COST_CATEGORIES.map((cat) => {
                    const isSelected = costCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCostCategory(cat)}
                        className={`min-h-[40px] px-3 rounded-[12px] text-[12px] font-medium text-left transition cursor-pointer flex items-center justify-between border ${
                          isSelected
                            ? 'bg-[#2B2616] text-[#F5CB55] border-[#F5CB55]/60 font-semibold'
                            : 'bg-[#0B1A21] text-[#A7B6C5] border-[#254049] hover:text-[#F5F7FA]'
                        }`}
                      >
                        <span className="truncate">{cat}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-[#F5CB55] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#A7B6C5] mb-1.5">
                  Descrição (opcional)
                </label>
                <input
                  type="text"
                  value={costDescription}
                  onChange={(e) => setCostDescription(e.target.value)}
                  placeholder="Ex: Compra de lote, sacolas, fita..."
                  className="w-full min-h-[44px] rounded-[12px] bg-[#0B1A21] border border-[#254049] px-3.5 text-[13px] text-[#F5F7FA] placeholder-[#718491] focus:outline-none focus:border-[#F5CB55]"
                />
              </div>
            </div>
          )}

          {/* Sale Payment Methods */}
          {entryType === 'sale' && (
            <div className="space-y-2">
              <span className="block text-[12px] font-semibold text-[#A7B6C5]">
                Forma de recebimento
              </span>
              <div className="grid grid-cols-3 gap-2.5">
                {(
                  [
                    {
                      id: 'pix',
                      label: 'Pix',
                      icon: QrCode,
                      activeClass: 'bg-[#0D2E29] border-[#00D68F] text-[#F5F7FA]',
                      iconColor: 'text-[#00D68F]',
                    },
                    {
                      id: 'cash',
                      label: 'Dinheiro',
                      icon: Banknote,
                      activeClass: 'bg-[#2B2616] border-[#F5CB55] text-[#F5F7FA]',
                      iconColor: 'text-[#F5CB55]',
                    },
                    {
                      id: 'card',
                      label: 'Cartão',
                      icon: CreditCard,
                      activeClass: 'bg-[#0E2438] border-sky-400 text-[#F5F7FA]',
                      iconColor: 'text-sky-400',
                    },
                  ] as const
                ).map(({ id, label, icon: Icon, activeClass, iconColor }) => {
                  const active = paymentMethod === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPaymentMethod(id)}
                      className={`min-h-[80px] rounded-[16px] border flex flex-col items-center justify-center gap-1.5 transition cursor-pointer ${
                        active
                          ? activeClass
                          : 'bg-[#0B1A21] border-[#254049] text-[#A7B6C5] hover:text-[#F5F7FA]'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${iconColor}`} />
                      <span className="text-[12px] font-semibold">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Submit */}
          <div className="pt-1">
            <button
              type="submit"
              disabled={currentAmount <= 0 || isSubmitting}
              className={`w-full min-h-[52px] rounded-[14px] text-[14px] font-bold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-40 disabled:pointer-events-none ${
                entryType === 'cost'
                  ? 'bg-[#F5CB55] hover:bg-[#f7d56e] text-[#071218]'
                  : 'btn-primary-green'
              }`}
            >
              <Check className="w-5 h-5 stroke-[2.5]" />
              <span>
                {isSubmitting
                  ? 'Salvando...'
                  : entryType === 'cost'
                  ? 'Salvar custo'
                  : 'Salvar venda'}
              </span>
            </button>
          </div>
        </form>
      </Modal>

      <CalculatorModal
        isOpen={isCalcOpen}
        onClose={() => setIsCalcOpen(false)}
        onApplyValue={(calculatedVal) => {
          setAmountInput(formatNumberToBRInput(calculatedVal));
        }}
      />
    </>
  );
};
