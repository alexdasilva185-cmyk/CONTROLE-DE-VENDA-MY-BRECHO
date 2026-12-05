import React, { useState, useRef } from 'react';
import { DollarSign, User, Phone, FileText, Check, MessageSquare, Gift } from 'lucide-react';
import { openWhatsApp, generateNewCreditWhatsAppText } from '../utils/creditFormatters';
import { formatAutoCurrencyInput, parseBRInputToNumber } from '../utils/formatters';
import { CustomerCredit } from '../types/credits';
import { Modal } from './ui/Modal';

interface AddCreditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveCredit: (input: {
    customerName: string;
    customerPhone: string;
    amount: number;
    description: string;
  }) => Promise<CustomerCredit | null | undefined>;
  businessName: string;
}

export const AddCreditModal: React.FC<AddCreditModalProps> = ({
  isOpen,
  onClose,
  onSaveCredit,
  businessName,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [description, setDescription] = useState('');
  const [sendWhatsAppAfter, setSendWhatsAppAfter] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const submitLockRef = useRef(false);

  if (!isOpen) return null;

  const handlePhoneChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 2) {
      setCustomerPhone(digits);
    } else if (digits.length <= 7) {
      setCustomerPhone(`(${digits.slice(0, 2)}) ${digits.slice(2)}`);
    } else {
      setCustomerPhone(`(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLockRef.current) return;
    setErrorMessage(null);
    const cleanAmount = parseBRInputToNumber(amountStr);
    if (cleanAmount <= 0) {
      setErrorMessage('Informe um valor de crédito válido maior que zero.');
      return;
    }
    if (!customerName.trim()) {
      setErrorMessage('Informe o nome do cliente.');
      return;
    }

    submitLockRef.current = true;
    setIsSaving(true);
    try {
      const created = await onSaveCredit({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        amount: cleanAmount,
        description: description.trim() || 'Troca de peças no brechó',
      });

      if (sendWhatsAppAfter && created && customerPhone.trim()) {
        const text = generateNewCreditWhatsAppText(created, businessName);
        openWhatsApp(created.customerPhone, text);
      }

      setCustomerName('');
      setCustomerPhone('');
      setAmountStr('');
      setDescription('');
      setErrorMessage(null);
      onClose();
    } catch (err) {
      console.error('Erro ao salvar crédito:', err);
      setErrorMessage('Ocorreu um erro ao salvar o vale-crédito. Tente novamente.');
    } finally {
      submitLockRef.current = false;
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Novo vale-crédito"
      subtitle="Registre o saldo do cliente para compras futuras"
      icon={
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00D68F]/15 border border-[#00D68F]/35 text-[#00D68F]">
          <Gift className="w-5 h-5" />
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <div>
          <label className="flex items-center gap-1.5 text-[12px] font-semibold text-[#A7B6C5] mb-1.5">
            <User className="w-3.5 h-3.5 text-[#00D68F]" />
            <span>Nome do cliente *</span>
          </label>
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Ex: Maria Clara, Ana Souza..."
            required
            autoFocus
            className="w-full min-h-[44px] rounded-[12px] bg-[#0B1A21] border border-[#254049] px-3.5 text-[14px] text-[#F5F7FA] placeholder-[#718491] focus:outline-none focus:border-[#00D68F]"
          />
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-[12px] font-semibold text-[#A7B6C5] mb-1.5">
            <Phone className="w-3.5 h-3.5 text-[#00D68F]" />
            <span>WhatsApp do cliente</span>
          </label>
          <input
            type="tel"
            inputMode="tel"
            value={customerPhone}
            onChange={(e) => handlePhoneChange(e.target.value)}
            placeholder="(00) 00000-0000"
            className="w-full min-h-[44px] rounded-[12px] bg-[#0B1A21] border border-[#254049] px-3.5 text-[14px] text-[#F5F7FA] tabular-money placeholder-[#718491] focus:outline-none focus:border-[#00D68F]"
          />
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-[12px] font-semibold text-[#00D68F] mb-1.5">
            <DollarSign className="w-3.5 h-3.5" />
            <span>Valor do crédito (R$) *</span>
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
              required
              className="w-full min-h-[52px] rounded-[14px] bg-[#0B1A21] border-2 border-[#00D68F]/40 focus:border-[#00D68F] pl-12 pr-4 text-[22px] font-bold text-[#00D68F] tabular-money focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-[12px] font-semibold text-[#A7B6C5] mb-1.5">
            <FileText className="w-3.5 h-3.5 text-[#718491]" />
            <span>Motivo / peças (opcional)</span>
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex: Troca de vestido jeans..."
            className="w-full min-h-[44px] rounded-[12px] bg-[#0B1A21] border border-[#254049] px-3.5 text-[13px] text-[#F5F7FA] placeholder-[#718491] focus:outline-none focus:border-[#00D68F]"
          />
        </div>

        <label className="flex items-center gap-3 p-3 rounded-[14px] bg-[#0B1A21] border border-[#254049] cursor-pointer">
          <input
            type="checkbox"
            checked={sendWhatsAppAfter}
            onChange={(e) => setSendWhatsAppAfter(e.target.checked)}
            className="w-4 h-4 rounded accent-[#00D68F] cursor-pointer"
          />
          <div className="text-[12px]">
            <span className="font-semibold text-[#F5F7FA] inline-flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-[#00D68F]" />
              Enviar comprovante no WhatsApp ao salvar
            </span>
            <p className="text-[11px] text-[#718491] mt-0.5">
              Abre a mensagem pronta para o cliente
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
            className="btn-primary-green flex-2 min-h-[48px] rounded-[14px] text-[13px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Check className="w-4 h-4 stroke-[2.5]" />
            <span>{isSaving ? 'Salvando...' : 'Salvar vale-crédito'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
