import React from 'react';
import { QrCode, CreditCard, Banknote, Receipt, Edit2, Trash2 } from 'lucide-react';
import { TransactionItem } from '../../types/sales';
import { formatCurrency, formatDateBR } from '../../utils/formatters';

interface TransactionCardProps {
  tx: TransactionItem;
  isToday: boolean;
  onEditSale?: (tx: TransactionItem) => void;
  onRequestDelete: (tx: TransactionItem) => void;
}

export const TransactionCard: React.FC<TransactionCardProps> = ({
  tx,
  isToday,
  onEditSale,
  onRequestDelete,
}) => {
  const isCost = tx.type === 'cost';

  const paymentLabel = isCost
    ? tx.category || 'Custo'
    : tx.paymentMethod === 'pix'
    ? 'Pix'
    : tx.paymentMethod === 'card'
    ? 'Cartão'
    : 'Dinheiro';

  const iconBoxStyle = isCost
    ? 'bg-[#F5CB55]/15 text-[#F5CB55] border-[#F5CB55]/30'
    : tx.paymentMethod === 'pix'
    ? 'bg-[#00D68F]/15 text-[#00D68F] border-[#00D68F]/30'
    : tx.paymentMethod === 'card'
    ? 'bg-sky-400/15 text-sky-400 border-sky-400/30'
    : 'bg-[#00C9A7]/15 text-[#00C9A7] border-[#00C9A7]/30';

  return (
    <div className="rounded-[16px] bg-[#10232B] border border-[#254049] hover:border-[#325460] px-3.5 py-3 transition duration-150 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${iconBoxStyle}`}
        >
          {isCost && <Receipt className="w-4.5 h-4.5" />}
          {!isCost && tx.paymentMethod === 'pix' && <QrCode className="w-4.5 h-4.5" />}
          {!isCost && tx.paymentMethod === 'card' && <CreditCard className="w-4.5 h-4.5" />}
          {!isCost && tx.paymentMethod === 'cash' && <Banknote className="w-4.5 h-4.5" />}
        </div>

        <div className="min-w-0">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span
              className={`text-[15px] font-bold tabular-money ${
                isCost ? 'text-[#F5CB55]' : 'text-[#F5F7FA]'
              }`}
            >
              {isCost ? `- ${formatCurrency(tx.amount)}` : formatCurrency(tx.amount)}
            </span>
            <span
              className={`text-[12px] font-medium ${
                isCost ? 'text-[#F5CB55]/90' : 'text-[#A7B6C5]'
              }`}
            >
              · {paymentLabel}
            </span>
          </div>

          <p className="text-[12px] text-[#718491] mt-0.5 truncate">
            {isToday ? 'Hoje' : formatDateBR(tx.date)}
            {tx.time ? ` às ${tx.time}` : ''}
            {isCost && tx.description && tx.description !== tx.category ? ` · ${tx.description}` : ''}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {!isCost && onEditSale && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEditSale(tx);
            }}
            className="min-h-[36px] px-2.5 rounded-xl bg-[#142A32] hover:bg-[#193540] border border-[#254049] text-[12px] font-medium text-[#A7B6C5] hover:text-[#F5F7FA] inline-flex items-center gap-1.5 transition duration-150 cursor-pointer"
            title="Editar forma de pagamento"
          >
            <Edit2 className="w-3.5 h-3.5 text-[#00D68F]" />
            <span>Editar</span>
          </button>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRequestDelete(tx);
          }}
          className="flex h-9 w-9 items-center justify-center rounded-xl text-[#718491] hover:text-[#F87171] hover:bg-[#F87171]/10 transition duration-150 cursor-pointer"
          title={isCost ? 'Excluir custo' : 'Excluir venda'}
          aria-label={isCost ? 'Excluir custo' : 'Excluir venda'}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
