import React, { useState, useRef } from 'react';
import { DollarSign, Check, MessageSquare, ArrowDownRight, Sparkles } from 'lucide-react';
import { CustomerCredit } from '../types/credits';
import {
  formatCurrency,
  formatAutoCurrencyInput,
  formatNumberToBRInput,
  parseBRInputToNumber,
} from '../utils/formatters';
import {
  openWhatsApp,
  generateCreditDeductionWhatsAppText,
  generateCreditCompletedWhatsAppText,
} from '../utils/creditFormatters';
import { Modal } from './ui/Modal';

interface DeductCreditModalProps {
  credit: CustomerCredit | null;
  isOpen: boolean;
  onClose: () => void;
  onDeductCredit: (
    creditId: string,
    amountUsed: number,
    notes?: string
  ) => Promise<CustomerCredit | null | undefined>;
  businessName: string;
}

export const DeductCreditModal: React.FC<DeductCreditModalProps> = ({
  credit,
  isOpen,
  onClose,
  onDeductCredit,
  businessName,
}) => {
  const [deductStr, setDeductStr] = useState('');
  const [notes, setNotes] = useState('');
  const [sendWhatsApp, setSendWhatsApp] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const submitLockRef = useRef(false);

  if (!isOpen || !credit) return null;

  const currentBalance = credit.remainingAmount;
  const deductVal = parseBRInputToNumber(deductStr);
  const newBalance = Math.max(0, currentBalance - deductVal);
  const isCompletingAll = newBalance <= 0.01 && deductVal > 0;

  const handleUseAll = () => {
    setDeductStr(formatNumberToBRInput(currentBalance));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLockRef.current) return;
    setErrorMessage(null);

    if (deductVal <= 0) {
      setErrorMessage('Informe um valor válido maior que zero para abater.');
      return;
    }
    if (deductVal > currentBalance + 0.001) {
      setErrorMessage(
        `O valor a abater (${formatCurrency(deductVal)}) supera o saldo atual (${formatCurrency(
          currentBalance
        )}).`
      );
      return;
    }

    submitLockRef.current = true;
    setIsSaving(true);
    try {
      const updated = await onDeductCredit(
        credit.id,
        deductVal,
        notes.trim() || 'Compras no brechó'
      );

      if (sendWhatsApp && updated && (credit.customerPhone || '').trim()) {
        if (updated.remainingAmount <= 0.01) {
          const text = generateCreditCompletedWhatsAppText(updated, businessName);
          openWhatsApp(credit.customerPhone, text);
        } else {
          const text = generateCreditDeductionWhatsAppText(updated, deductVal, businessName);
          openWhatsApp(credit.customerPhone, text);
        }
      }

      setDeductStr('');
      setNotes('');
      setErrorMessage(null);
      onClose();
    } catch (err) {
      console.error('Erro ao abater crédito:', err);
      setErrorMessage('Ocorreu um erro ao abater o crédito. Tente novamente.');
    } finally {
      submitLockRef.current = false;
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Abater vale-crédito"
      subtitle={`Cliente: ${credit.customerName}`}
      icon={
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5CB55]/15 border border-[#F5CB55]/35 text-[#F5CB55]">
          <ArrowDownRight className="w-5 h-5" />
        </div>
      }
    >
      <div className="p-5 space-y-4">
        <div className="rounded-[16px] bg-[#0B1A21] border border-[#254049] p-4 flex items-center justify-between gap-3">
          <div>
            <span className="text-[11px] text-[#718491] block">Saldo disponível</span>
            <p className="text-[22px] font-bold text-[#00D68F] tabular-money mt-0.5">
              {formatCurrency(currentBalance)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleUseAll}
            className="min-h-[38px] px-3 rounded-xl bg-[#2B2616] hover:bg-[#38311b] border border-[#F5CB55]/60 text-[#F5CB55] text-[12px] font-semibold transition cursor-pointer shrink-0"
          >
            Usar saldo total
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="flex items-center gap-1.5 text-[12px] font-semibold text-[#F5CB55] mb-1.5">
              <DollarSign className="w-3.5 h-3.5" />
              <span>Valor a abater hoje (R$) *</span>
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[16px] font-bold text-[#718491]">
                R$
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={deductStr}
                onChange={(e) => setDeductStr(formatAutoCurrencyInput(e.target.value))}
                placeholder="0,00"
                required
                autoFocus
                className="w-full min-h-[52px] rounded-[14px] bg-[#0B1A21] border-2 border-[#F5CB55]/45 focus:border-[#F5CB55] pl-12 pr-4 text-[22px] font-bold text-[#F5CB55] tabular-money focus:outline-none"
              />
            </div>
          </div>

          {deductVal > 0 && (
            <div className="rounded-[14px] p-3.5 bg-[#0D2E29] border border-[#00D68F]/35 text-[12px] flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[#A7B6C5]">
                <Sparkles className="w-4 h-4 text-[#00D68F] shrink-0" />
                {isCompletingAll ? 'Crédito será totalmente utilizado' : 'Novo saldo restante'}
              </span>
              <strong className="text-[15px] font-bold text-[#F5F7FA] tabular-money shrink-0">
                {formatCurrency(newBalance)}
              </strong>
            </div>
          )}

          <div>
            <label className="block text-[12px] font-semibold text-[#A7B6C5] mb-1.5">
              Observação / peças retiradas
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex: 2 blusas, 1 calça..."
              className="w-full min-h-[44px] rounded-[12px] bg-[#0B1A21] border border-[#254049] px-3.5 text-[13px] text-[#F5F7FA] placeholder-[#718491] focus:outline-none focus:border-[#F5CB55]"
            />
          </div>

          <label className="flex items-center gap-3 p-3 rounded-[14px] bg-[#0B1A21] border border-[#254049] cursor-pointer">
            <input
              type="checkbox"
              checked={sendWhatsApp}
              onChange={(e) => setSendWhatsApp(e.target.checked)}
              className="w-4 h-4 rounded accent-[#00D68F] cursor-pointer"
            />
            <div className="text-[12px]">
              <span className="font-semibold text-[#F5F7FA] inline-flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-[#00D68F]" />
                {isCompletingAll
                  ? 'Enviar confirmação de crédito utilizado no WhatsApp'
                  : 'Enviar novo saldo no WhatsApp'}
              </span>
              <p className="text-[11px] text-[#718491] mt-0.5">
                Abre a mensagem atualizada para o cliente
              </p>
            </div>
          </label>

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
              <span>{isSaving ? 'Salvando...' : 'Confirmar abatimento'}</span>
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
};
