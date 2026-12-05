import React, { useState, useMemo } from 'react';
import { CustomerCredit } from '../types/credits';
import { formatCurrency, formatDateBR } from '../utils/formatters';
import {
  formatPhoneVisual,
  openWhatsApp,
  generateNewCreditWhatsAppText,
  generateCreditCompletedWhatsAppText,
} from '../utils/creditFormatters';
import {
  Gift,
  PlusCircle,
  Search,
  MessageCircle,
  Trash2,
  ChevronDown,
  ChevronUp,
  History,
  Phone,
  ArrowDownRight,
  FileText,
  Users,
} from 'lucide-react';
import { AddCreditModal } from './AddCreditModal';
import { DeductCreditModal } from './DeductCreditModal';
import { MetricCard } from './ui/MetricCard';
import { EmptyState } from './ui/EmptyState';
import { ConfirmDialog } from './ui/Modal';
import { ToastNotification } from './ui/ToastNotification';

interface CreditsTabProps {
  credits: CustomerCredit[];
  onAddCredit: (input: {
    customerName: string;
    customerPhone: string;
    amount: number;
    description: string;
  }) => Promise<CustomerCredit | null | undefined>;
  onDeductCredit: (
    creditId: string,
    amountUsed: number,
    notes?: string
  ) => Promise<CustomerCredit | null | undefined>;
  onDeleteCredit: (creditId: string) => Promise<void> | void;
  businessName: string;
}

export const CreditsTab: React.FC<CreditsTabProps> = ({
  credits,
  onAddCredit,
  onDeductCredit,
  onDeleteCredit,
  businessName,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'active' | 'used' | 'all'>('active');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [creditToDeduct, setCreditToDeduct] = useState<CustomerCredit | null>(null);
  const [creditToDelete, setCreditToDelete] = useState<CustomerCredit | null>(null);
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const activeCredits = useMemo(
    () => credits.filter((c) => c.status === 'active' && c.remainingAmount > 0),
    [credits]
  );

  const totalActiveBalance = useMemo(
    () => activeCredits.reduce((acc, c) => acc + c.remainingAmount, 0),
    [activeCredits]
  );

  const finishedCredits = useMemo(
    () => credits.filter((c) => c.status === 'used' || c.remainingAmount <= 0.01),
    [credits]
  );

  const filteredList = useMemo(() => {
    return credits.filter((item) => {
      if (statusFilter === 'active' && (item.status !== 'active' || item.remainingAmount <= 0.01)) {
        return false;
      }
      if (statusFilter === 'used' && item.status !== 'used' && item.remainingAmount > 0.01) {
        return false;
      }

      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase().trim();
        const matchesName = String(item.customerName || '').toLowerCase().includes(query);
        const queryDigits = query.replace(/\D/g, '');
        const matchesPhone = queryDigits
          ? String(item.customerPhone || '').replace(/\D/g, '').includes(queryDigits)
          : false;
        const matchesDesc = String(item.description || '').toLowerCase().includes(query);
        return matchesName || matchesPhone || matchesDesc;
      }

      return true;
    });
  }, [credits, statusFilter, searchTerm]);

  const handleShareWhatsApp = (credit: CustomerCredit) => {
    if (credit.remainingAmount <= 0.01) {
      const text = generateCreditCompletedWhatsAppText(credit, businessName);
      openWhatsApp(credit.customerPhone, text);
    } else {
      const text = generateNewCreditWhatsAppText(credit, businessName);
      openWhatsApp(credit.customerPhone, text);
    }
  };

  const handleConfirmDelete = async () => {
    if (!creditToDelete) return;
    await onDeleteCredit(creditToDelete.id);
    setCreditToDelete(null);
    setToastMsg('Vale-crédito excluído com sucesso');
    setTimeout(() => setToastMsg(null), 2600);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-0.5">
        <div>
          <h2 className="text-[22px] font-bold text-[#F5F7FA] tracking-tight">
            Vale-crédito e trocas
          </h2>
          <p className="text-[13px] text-[#A7B6C5]">
            Controle de saldo das clientes e envio de comprovantes
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="btn-primary-green min-h-[44px] px-4 rounded-[14px] text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
        >
          <PlusCircle className="w-4 h-4 stroke-[2.3]" />
          <span>Novo crédito</span>
        </button>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-2 gap-3">
        <MetricCard
          icon={<Gift className="w-4 h-4" />}
          label="Total a abater"
          value={formatCurrency(totalActiveBalance)}
          sublabel="Saldo ativo para troca"
          tone="positive"
        />
        <MetricCard
          icon={<Users className="w-4 h-4" />}
          label="Clientes com crédito"
          value={`${activeCredits.length} ${activeCredits.length === 1 ? 'cliente' : 'clientes'}`}
          sublabel={`${finishedCredits.length} finalizados`}
          tone="default"
        />
      </div>

      {/* Search & Filter Row */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
        <div className="sm:col-span-6 relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#718491]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nome, WhatsApp ou peça..."
            className="w-full min-h-[44px] rounded-[14px] bg-[#10232B] border border-[#254049] pl-10 pr-4 text-[13px] text-[#F5F7FA] placeholder-[#718491] focus:outline-none focus:border-[#00D68F] transition"
          />
        </div>

        <div className="sm:col-span-6 grid grid-cols-3 gap-1 p-1 rounded-[14px] bg-[#0B1A21] border border-[#254049] text-[12px] font-semibold">
          <button
            type="button"
            onClick={() => setStatusFilter('active')}
            className={`min-h-[36px] rounded-[10px] transition cursor-pointer tabular-money ${
              statusFilter === 'active'
                ? 'bg-[#00D68F] text-[#071218]'
                : 'text-[#A7B6C5] hover:text-[#F5F7FA]'
            }`}
          >
            Ativos ({activeCredits.length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('used')}
            className={`min-h-[36px] rounded-[10px] transition cursor-pointer tabular-money ${
              statusFilter === 'used'
                ? 'bg-[#00D68F] text-[#071218]'
                : 'text-[#A7B6C5] hover:text-[#F5F7FA]'
            }`}
          >
            Zerados ({finishedCredits.length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`min-h-[36px] rounded-[10px] transition cursor-pointer tabular-money ${
              statusFilter === 'all'
                ? 'bg-[#00D68F] text-[#071218]'
                : 'text-[#A7B6C5] hover:text-[#F5F7FA]'
            }`}
          >
            Todos ({credits.length})
          </button>
        </div>
      </div>

      {/* Credits Grid */}
      {filteredList.length === 0 ? (
        <EmptyState
          icon={<Gift className="w-5 h-5" />}
          title="Nenhum vale-crédito encontrado"
          description={
            statusFilter === 'active'
              ? 'Nenhuma cliente possui crédito ativo no momento.'
              : 'Nenhum crédito cadastrado corresponde aos filtros selecionados.'
          }
          action={
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="btn-primary-green min-h-[44px] px-4 rounded-[14px] text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Cadastrar vale-crédito</span>
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredList.map((credit) => {
            const isFinished = credit.remainingAmount <= 0.01 || credit.status === 'used';
            const isExpanded = expandedHistoryId === credit.id;
            const hasUsages = Array.isArray(credit.usages) && credit.usages.length > 0;

            return (
              <div
                key={credit.id}
                className={`rounded-[18px] p-4 border transition flex flex-col justify-between gap-3 ${
                  isFinished
                    ? 'bg-[#0B1A21] border-[#254049]/70'
                    : 'bg-[#10232B] border-[#254049] hover:border-[#00D68F]/40'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <h3 className="text-[15px] font-semibold text-[#F5F7FA] truncate">
                          {credit.customerName}
                        </h3>
                        <span
                          className={`text-[11px] font-medium ${
                            isFinished ? 'text-[#718491]' : 'text-[#00D68F]'
                          }`}
                        >
                          · {isFinished ? 'Concluído' : 'Ativo'}
                        </span>
                      </div>

                      {credit.customerPhone && (
                        <p className="text-[12px] text-[#A7B6C5] tabular-money mt-1 flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-[#00D68F] shrink-0" />
                          <span>{formatPhoneVisual(credit.customerPhone)}</span>
                        </p>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[11px] text-[#718491] block">Saldo disponível</span>
                      <p
                        className={`text-[20px] font-bold tabular-money leading-tight ${
                          isFinished ? 'text-[#718491] line-through' : 'text-[#00D68F]'
                        }`}
                      >
                        {formatCurrency(credit.remainingAmount)}
                      </p>
                      <span className="text-[11px] text-[#718491] tabular-money">
                        de {formatCurrency(credit.initialAmount)}
                      </span>
                    </div>
                  </div>

                  {credit.description && (
                    <div className="rounded-[12px] bg-[#0B1A21] border border-[#254049]/70 px-3 py-2 text-[12px] text-[#A7B6C5] flex items-start gap-2">
                      <FileText className="w-3.5 h-3.5 text-[#718491] shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{credit.description}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2.5">
                  <div className="pt-2.5 border-t border-[#254049]/70 flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      {!isFinished && (
                        <button
                          type="button"
                          onClick={() => setCreditToDeduct(credit)}
                          className="min-h-[36px] px-3 rounded-xl bg-[#0B1A21] hover:bg-[#142A32] border border-[#F5CB55]/70 text-[#F5CB55] text-[12px] font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
                        >
                          <ArrowDownRight className="w-3.5 h-3.5" />
                          <span>Abater</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleShareWhatsApp(credit)}
                        className="min-h-[36px] px-3 rounded-xl bg-[#0D2E29] hover:bg-[#123d36] border border-[#00D68F]/35 text-[#35F2B0] text-[12px] font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      {hasUsages && (
                        <button
                          type="button"
                          onClick={() => setExpandedHistoryId(isExpanded ? null : credit.id)}
                          className="min-h-[34px] px-2.5 rounded-xl bg-[#142A32] border border-[#254049] text-[11px] font-medium text-[#A7B6C5] hover:text-[#F5F7FA] inline-flex items-center gap-1 transition cursor-pointer"
                        >
                          <History className="w-3.5 h-3.5" />
                          <span>{credit.usages.length}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setCreditToDelete(credit)}
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-[#718491] hover:text-[#F87171] hover:bg-[#F87171]/10 transition cursor-pointer"
                        title="Excluir vale-crédito"
                        aria-label="Excluir vale-crédito"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {isExpanded && hasUsages && (
                    <div className="pt-2 border-t border-[#254049]/60 space-y-1.5">
                      <span className="text-[11px] font-medium text-[#718491] block">
                        Utilizações anteriores
                      </span>
                      {credit.usages.map((u) => (
                        <div
                          key={u.id}
                          className="flex items-center justify-between text-[12px] px-3 py-2 rounded-xl bg-[#0B1A21] border border-[#254049]/70"
                        >
                          <div className="min-w-0">
                            <span className="font-medium text-[#F5F7FA] block truncate">
                              {u.notes || 'Compras no brechó'}
                            </span>
                            <span className="text-[11px] text-[#718491]">
                              {formatDateBR(u.date)} {u.time ? `às ${u.time}` : ''}
                            </span>
                          </div>
                          <span className="font-semibold text-[#F5CB55] tabular-money shrink-0 ml-2">
                            - {formatCurrency(u.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AddCreditModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSaveCredit={onAddCredit}
        businessName={businessName}
      />

      <DeductCreditModal
        credit={creditToDeduct}
        isOpen={Boolean(creditToDeduct)}
        onClose={() => setCreditToDeduct(null)}
        onDeductCredit={onDeductCredit}
        businessName={businessName}
      />

      <ConfirmDialog
        isOpen={Boolean(creditToDelete)}
        onClose={() => setCreditToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Excluir vale-crédito?"
        description={
          creditToDelete
            ? `O vale-crédito de ${creditToDelete.customerName} (${formatCurrency(
                creditToDelete.remainingAmount
              )}) será removido permanentemente.`
            : ''
        }
        confirmLabel="Excluir crédito"
      />

      <ToastNotification message={toastMsg} onDismiss={() => setToastMsg(null)} />
    </div>
  );
};
