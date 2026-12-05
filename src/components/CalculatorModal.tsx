import React, { useState } from 'react';
import { Check, Delete, Calculator } from 'lucide-react';
import {
  formatCurrency,
  formatAutoCurrencyInput,
  parseBRInputToNumber,
} from '../utils/formatters';
import { Modal } from './ui/Modal';

interface CalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyValue?: (value: number) => void;
  onLaunchAsSale?: (value: number) => void;
}

function formatBRResult(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export const CalculatorModal: React.FC<CalculatorModalProps> = ({
  isOpen,
  onClose,
  onApplyValue,
  onLaunchAsSale,
}) => {
  const [expression, setExpression] = useState<string>('');
  const [currentNumber, setCurrentNumber] = useState<string>('0');
  const [manualComma, setManualComma] = useState<boolean>(false);
  const [historyItems, setHistoryItems] = useState<string[]>([]);
  const [justEvaluated, setJustEvaluated] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleDigit = (digit: string) => {
    if (justEvaluated) {
      setExpression('');
      setJustEvaluated(false);
      if (digit === ',') {
        setCurrentNumber('0,');
        setManualComma(true);
      } else {
        setCurrentNumber(digit);
        setManualComma(false);
      }
      return;
    }

    if (digit === ',') {
      if (currentNumber.includes(',')) return;
      setCurrentNumber((prev) => `${prev},`);
      setManualComma(true);
      return;
    }

    if (currentNumber === '0') {
      setCurrentNumber(digit);
      setManualComma(false);
      return;
    }

    const formatted = formatAutoCurrencyInput(`${currentNumber}${digit}`);
    setCurrentNumber(formatted || '0');
  };

  const handleOperator = (op: string) => {
    const cleanNum = currentNumber.endsWith(',')
      ? currentNumber.slice(0, -1) || '0'
      : currentNumber;

    if (justEvaluated) {
      setExpression(`${cleanNum} ${op} `);
      setCurrentNumber('0');
      setManualComma(false);
      setJustEvaluated(false);
      return;
    }

    if (cleanNum !== '0' || expression === '') {
      setExpression((prev) => `${prev}${cleanNum} ${op} `);
      setCurrentNumber('0');
      setManualComma(false);
    }
  };

  const handleEquals = () => {
    if (!expression && currentNumber === '0') return;

    const cleanCurrent = currentNumber.endsWith(',')
      ? currentNumber.slice(0, -1) || '0'
      : currentNumber;
    const fullExpr = `${expression}${cleanCurrent}`;
    const sanitized = fullExpr
      .replace(/\./g, '')
      .replace(/,/g, '.')
      .replace(/×/g, '*')
      .replace(/÷/g, '/');

    try {
      if (!/^[0-9+\-*/. ()]+$/.test(sanitized)) {
        throw new Error('Invalid');
      }

      // eslint-disable-next-line no-new-func
      const result = Function(`'use strict'; return (${sanitized})`)();
      if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
        const rounded = Math.round(result * 100) / 100;
        const formatted = formatBRResult(rounded);
        setHistoryItems((prev) => [`${fullExpr} = ${formatted}`, ...prev.slice(0, 4)]);
        setCurrentNumber(formatted);
        setExpression('');
        setManualComma(false);
        setJustEvaluated(true);
      }
    } catch {
      setCurrentNumber('Erro');
      setManualComma(false);
      setJustEvaluated(true);
    }
  };

  const handleClear = () => {
    setExpression('');
    setCurrentNumber('0');
    setManualComma(false);
    setJustEvaluated(false);
  };

  const handleBackspace = () => {
    if (justEvaluated || currentNumber === 'Erro') {
      handleClear();
      return;
    }

    if (manualComma) {
      const sliced = currentNumber.slice(0, -1);
      if (!sliced || sliced === '0') {
        setCurrentNumber('0');
        setManualComma(false);
        return;
      }
      if (!sliced.includes(',')) {
        setManualComma(false);
        const rawDigits = sliced.replace(/\D/g, '');
        setCurrentNumber(formatAutoCurrencyInput(rawDigits) || '0');
      } else {
        setCurrentNumber(sliced);
      }
      return;
    }

    const digits = currentNumber.replace(/\D/g, '');
    if (digits.length <= 1) {
      setCurrentNumber('0');
      return;
    }
    const nextDigits = digits.slice(0, -1);
    setCurrentNumber(formatAutoCurrencyInput(nextDigits) || '0');
  };

  const handlePercent = () => {
    const val = parseBRInputToNumber(currentNumber);
    if (!isNaN(val)) {
      const res = formatBRResult(Math.round((val / 100) * 100) / 100);
      setCurrentNumber(res);
      setManualComma(false);
    }
  };

  const numericResult =
    currentNumber === 'Erro'
      ? 0
      : currentNumber.startsWith('-')
      ? -parseBRInputToNumber(currentNumber)
      : parseBRInputToNumber(currentNumber);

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
