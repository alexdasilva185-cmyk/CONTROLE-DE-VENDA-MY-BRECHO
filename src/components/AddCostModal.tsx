import React, { useState, useRef } from 'react';
import { DollarSign, Tag, Calendar, Check, Receipt } from 'lucide-react';
import {
  formatAutoCurrencyInput,
  getTodayDateString,
  parseBRInputToNumber,
} from '../utils/formatters';
import { Modal } from './ui/Modal';

interface AddCostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveCost: (costInput: {
    date: string;
    amount: number;
    description: string;
    category?: string;
  }) => Promise<void> | void;
  defaultDate?: string;
}

const COMMON_CATEGORIES = [
  'Mercadoria / Estoque',
  'Embalagens & Sacolas',
  'Aluguel / Ponto',
  'Frete / Correios',
  'Contas (Luz / Internet)',
  'Outros Gastos',
];

export const AddCostModal: React.FC<AddCostModalProps> = ({
  isOpen,
  onClose,
  onSaveCost,
  defaultDate,
}) => {
  const [amountStr, setAmountStr] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Mercadoria / Estoque');
  const [date, setDate] = useState(defaultDate || getTodayDateString());
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const submitLockRef = useRef(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLockRef.current) return;
    setErrorMessage(null);
    const cleanAmount = parseBRInputToNumber(amountStr);
    if (cleanAmount <= 0) {
      setErrorMessage('Informe um valor de custo válido maior que zero.');
      return;
    }

    submitLockRef.current = true;
    setIsSaving(true);
    try {
      await onSaveCost({
        date: date || getTodayDateString(),
        amount: cleanAmount,
        description: description.trim() || category,
        category,
      });
      setAmountStr('');
      setDescription('');
      setErrorMessage(null);
      onClose();
    } catch (err) {
      console.error('Erro ao salvar custo:', err);
      setErrorMessage('Não foi possível salvar o custo. Tente novamente.');
    } finally {
      submitLockRef.current = false;
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Lançar custo do mês"
      subtitle="Registre despesas de mercadoria ou operação"
      icon={
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5CB55]/15 border border-[#F5CB55]/35 text-[#F5CB55]">
          <Receipt className="w-5 h-5" />
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <div>
          <label className="flex items-center gap-1.5 text-[12px] font-semibold text-[#F5CB55] mb-1.5">
            <DollarSign className="w-3.5 h-3.5" />
            <span>Valor do custo (R$)</span>
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[16px] font-bold text-[#718491]">
              R$
            </span>
            <input
              type="text"
              inputMode="decimal"
              value={amountStr}
              onChange={(e) => setAmountStr(formatAutoCurrencyInput(e.target.value))}
              placeholder="0,00"
              autoFocus
              required
              className="w-full min-h-[54px] rounded-[14px] bg-[#0B1A21] border-2 border-[#F5CB55]/45 focus:border-[#F5CB55] pl-12 pr-4 text-[24px] font-bold text-[#F5CB55] tabular-money focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-[12px] font-semibold text-[#A7B6C5] mb-2">
            <Tag className="w-3.5 h-3.5 text-[#F5CB55]" />
            <span>Categoria</span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            {COMMON_CATEGORIES.map((cat) => {
              const isSelected = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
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
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex: Compra de lote, sacolas plásticas..."
            className="w-full min-h-[44px] rounded-[12px] bg-[#0B1A21] border border-[#254049] px-3.5 text-[13px] text-[#F5F7FA] placeholder-[#718491] focus:outline-none focus:border-[#F5CB55]"
          />
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-[12px] font-semibold text-[#A7B6C5] mb-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#718491]" />
            <span>Data do custo</span>
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="w-full min-h-[44px] rounded-[12px] bg-[#0B1A21] border border-[#254049] px-3.5 text-[13px] text-[#F5F7FA] tabular-money focus:outline-none focus:border-[#F5CB55]"
          />
        </div>

        {errorMessage && (
          <div className="p-3 rounded-[12px] bg-[#F87171]/10 border border-[#F87171]/35 text-[#F87171] text-[12px] font-medium text-center">
            {errorMessage}
          </div>
        )}

        <div className="pt-1 flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[48px] rounded-[14px] bg-[#142A32] hover:bg-[#193540] border border-[#254049] text-[13px] font-semibold text-[#A7B6C5] transition cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="flex-2 min-h-[48px] rounded-[14px] bg-[#F5CB55] hover:bg-[#f7d56e] text-[#071218] text-[13px] font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
          >
            <Check className="w-4 h-4 stroke-[2.5]" />
            <span>{isSaving ? 'Salvando...' : 'Salvar custo'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
