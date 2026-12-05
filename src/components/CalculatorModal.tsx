import React, { useState } from 'react';
import { Check, Delete, Calculator } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import { Modal } from './ui/Modal';

interface CalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyValue?: (value: number) => void;
  onLaunchAsSale?: (value: number) => void;
}

export const CalculatorModal: React.FC<CalculatorModalProps> = ({
  isOpen,
  onClose,
  onApplyValue,
  onLaunchAsSale,
}) => {
  const [expression, setExpression] = useState<string>('');
  const [currentNumber, setCurrentNumber] = useState<string>('0');
  const [historyItems, setHistoryItems] = useState<string[]>([]);
  const [justEvaluated, setJustEvaluated] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleDigit = (digit: string) => {
    if (justEvaluated) {
      setCurrentNumber(digit);
      setExpression('');
      setJustEvaluated(false);
      return;
    }

    if (currentNumber === '0' && digit !== ',') {
      setCurrentNumber(digit);
    } else {
      if (digit === ',' && currentNumber.includes(',')) return;
      setCurrentNumber((prev) => prev + digit);
    }
  };

  const handleOperator = (op: string) => {
    const num = currentNumber;
    if (justEvaluated) {
      setExpression(`${num} ${op} `);
      setCurrentNumber('0');
      setJustEvaluated(false);
      return;
    }

    if (num !== '0' || expression === '') {
      setExpression((prev) => `${prev}${num} ${op} `);
      setCurrentNumber('0');
    }
  };

  const handleEquals = () => {
    if (!expression && currentNumber === '0') return;

    const fullExpr = `${expression}${currentNumber}`;
    const sanitized = fullExpr.replace(/,/g, '.').replace(/×/g, '*').replace(/÷/g, '/');

    try {
      if (!/^[0-9+\-*/. ()]+$/.test(sanitized)) {
        throw new Error('Invalid');
      }

      // eslint-disable-next-line no-new-func
      const result = Function(`'use strict'; return (${sanitized})`)();
      if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
        const rounded = Math.round(result * 100) / 100;
        const formatted = rounded.toFixed(2).replace('.', ',');
        setHistoryItems((prev) => [`${fullExpr} = ${formatted}`, ...prev.slice(0, 4)]);
        setCurrentNumber(formatted);
        setExpression('');
        setJustEvaluated(true);
      }
    } catch {
      setCurrentNumber('Erro');
      setJustEvaluated(true);
    }
  };

  const handleClear = () => {
    setExpression('');
    setCurrentNumber('0');
    setJustEvaluated(false);
  };

  const handleBackspace = () => {
    if (justEvaluated) {
      handleClear();
      return;
    }
    if (currentNumber.length > 1) {
      setCurrentNumber((prev) => prev.slice(0, -1));
    } else {
      setCurrentNumber('0');
    }
  };

  const handlePercent = () => {
    const val = parseFloat(currentNumber.replace(',', '.'));
    if (!isNaN(val)) {
      const res = (val / 100).toFixed(2).replace('.', ',');
      setCurrentNumber(res);
    }
  };

  const numericResult = parseFloat(currentNumber.replace(',', '.')) || 0;

  const handleUseValue = () => {
    if (onApplyValue) {
      onApplyValue(numericResult);
      onClose();
    } else if (onLaunchAsSale) {
      onLaunchAsSale(numericResult);
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Calculadora de vendas"
      subtitle="Some peças e lance o total diretamente"
      icon={
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00D68F]/15 border border-[#00D68F]/35 text-[#00D68F]">
          <Calculator className="w-5 h-5" />
        </div>
      }
    >
      {/* Display screen */}
      <div className="px-5 py-4 bg-[#071218] border-b border-[#254049]/80 flex flex-col justify-end items-end min-h-[108px]">
        <div className="text-[13px] tabular-money text-[#00D68F]/80 h-5 overflow-hidden text-right w-full truncate">
          {expression || (historyItems.length > 0 ? historyItems[0] : '')}
        </div>
        <div className="text-[40px] sm:text-[44px] font-extrabold tabular-money tracking-tight text-[#F5F7FA] mt-1 truncate max-w-full flex items-baseline justify-end w-full leading-none">
          <span className="text-[18px] text-[#718491] mr-2 font-semibold">R$</span>
          <span className="truncate">{currentNumber}</span>
        </div>
      </div>

      {/* Keypad */}
      <div className="p-4 grid grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={handleClear}
          className="h-14 rounded-[14px] bg-[#F87171]/15 hover:bg-[#F87171]/25 text-[#F87171] font-bold text-[16px] border border-[#F87171]/35 transition active:scale-95 cursor-pointer"
        >
          C
        </button>
        <button
          type="button"
          onClick={handleBackspace}
          className="h-14 rounded-[14px] bg-[#142A32] hover:bg-[#193540] text-[#A7B6C5] border border-[#254049] flex items-center justify-center transition active:scale-95 cursor-pointer"
          aria-label="Apagar"
        >
          <Delete className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={handlePercent}
          className="h-14 rounded-[14px] bg-[#142A32] hover:bg-[#193540] text-[#A7B6C5] font-semibold text-[18px] border border-[#254049] transition active:scale-95 cursor-pointer"
        >
          %
        </button>
        <button
          type="button"
          onClick={() => handleOperator('÷')}
          className="h-14 rounded-[14px] bg-[#0D2E29] hover:bg-[#123d36] text-[#35F2B0] font-bold text-[22px] border border-[#00D68F]/35 transition active:scale-95 cursor-pointer"
        >
          ÷
        </button>

        {['7', '8', '9'].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => handleDigit(d)}
            className="h-14 rounded-[14px] bg-[#0B1A21] hover:bg-[#142A32] text-[#F5F7FA] font-bold text-[20px] tabular-money border border-[#254049] transition active:scale-95 cursor-pointer"
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleOperator('×')}
          className="h-14 rounded-[14px] bg-[#0D2E29] hover:bg-[#123d36] text-[#35F2B0] font-bold text-[22px] border border-[#00D68F]/35 transition active:scale-95 cursor-pointer"
        >
          ×
        </button>

        {['4', '5', '6'].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => handleDigit(d)}
            className="h-14 rounded-[14px] bg-[#0B1A21] hover:bg-[#142A32] text-[#F5F7FA] font-bold text-[20px] tabular-money border border-[#254049] transition active:scale-95 cursor-pointer"
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleOperator('-')}
          className="h-14 rounded-[14px] bg-[#0D2E29] hover:bg-[#123d36] text-[#35F2B0] font-bold text-[22px] border border-[#00D68F]/35 transition active:scale-95 cursor-pointer"
        >
          -
        </button>

        {['1', '2', '3'].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => handleDigit(d)}
            className="h-14 rounded-[14px] bg-[#0B1A21] hover:bg-[#142A32] text-[#F5F7FA] font-bold text-[20px] tabular-money border border-[#254049] transition active:scale-95 cursor-pointer"
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleOperator('+')}
          className="h-14 rounded-[14px] bg-[#0D2E29] hover:bg-[#123d36] text-[#35F2B0] font-bold text-[22px] border border-[#00D68F]/35 transition active:scale-95 cursor-pointer"
        >
          +
        </button>

        <button
          type="button"
          onClick={() => handleDigit('0')}
          className="h-14 col-span-2 rounded-[14px] bg-[#0B1A21] hover:bg-[#142A32] text-[#F5F7FA] font-bold text-[20px] tabular-money border border-[#254049] transition active:scale-95 cursor-pointer"
        >
          0
        </button>
        <button
          type="button"
          onClick={() => handleDigit(',')}
          className="h-14 rounded-[14px] bg-[#0B1A21] hover:bg-[#142A32] text-[#F5F7FA] font-bold text-[22px] border border-[#254049] transition active:scale-95 cursor-pointer"
        >
          ,
        </button>
        <button
          type="button"
          onClick={handleEquals}
          className="btn-primary-green h-14 rounded-[14px] font-extrabold text-[22px] cursor-pointer"
        >
          =
        </button>
      </div>

      {/* Apply value */}
      <div className="p-4 pt-1 border-t border-[#254049]/80 pb-safe">
        <button
          type="button"
          onClick={handleUseValue}
          disabled={numericResult <= 0}
          className="btn-primary-green w-full min-h-[50px] rounded-[14px] text-[14px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
        >
          <Check className="w-5 h-5 stroke-[2.5]" />
          <span className="tabular-money">
            {onApplyValue ? 'Usar valor na venda' : 'Lançar como venda'} (
            {formatCurrency(numericResult)})
          </span>
        </button>
      </div>
    </Modal>
  );
};
