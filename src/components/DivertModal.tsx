'use client';

import React, { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { getHeadName } from '@/lib/budget-engine';
import { formatINR } from '@/lib/format';
import { BudgetHeadId, ProjectYear } from '@/types/c2s';

interface DivertModalProps {
  headId: BudgetHeadId;
  fromYear: 1 | 2 | 3 | 4;
  maxAmount: number;
  financialYears: Record<ProjectYear, string>;
  onClose: () => void;
  onConfirm: (amount: number, reason: string) => void;
}

export function DivertModal({
  headId,
  fromYear,
  maxAmount,
  financialYears,
  onClose,
  onConfirm,
}: DivertModalProps) {
  const toYear = (fromYear + 1) as 2 | 3 | 4 | 5;
  const [amount, setAmount] = useState(String(maxAmount));
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Math.round(Number(amount));
    if (!parsed || parsed <= 0) {
      setError('Enter a valid positive amount in Rupees.');
      return;
    }
    if (parsed > maxAmount) {
      setError(
        `Amount cannot exceed available remaining balance (${formatINR(maxAmount)}).`
      );
      return;
    }
    if (!reason.trim()) {
      setError('Please provide a brief reason or approval remark for the audit log.');
      return;
    }
    onConfirm(parsed, reason.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="bg-white border border-slate-200 rounded-lg shadow-lg max-w-md w-full p-5">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Carry Forward / Divert Fund
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {getHeadName(headId)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 p-3 bg-slate-50 border border-slate-200 rounded-md flex items-center justify-between text-xs">
          <div>
            <div className="text-slate-500">From</div>
            <div className="font-bold text-slate-900">
              Year {fromYear} ({financialYears[fromYear]})
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400" />
          <div className="text-right">
            <div className="text-slate-500">To (Same Head)</div>
            <div className="font-bold text-emerald-700">
              Year {toYear} ({financialYears[toYear]})
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700">
                Amount to Carry Forward (₹ INR)
              </label>
              <button
                type="button"
                onClick={() => setAmount(String(maxAmount))}
                className="text-[11px] font-semibold text-blue-700 hover:underline"
              >
                Max: {formatINR(maxAmount)}
              </button>
            </div>
            <input
              type="number"
              min={1}
              max={maxAmount}
              step={1}
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Reason / Approval Remark
            </label>
            <textarea
              rows={2}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Unspent Year 1 balance carried forward for equipment procurement in Year 2"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          {error && (
            <div className="p-2 text-xs bg-red-50 border border-red-200 text-red-700 rounded">
              {error}
            </div>
          )}

          <p className="text-[11px] text-slate-500">
            Original sanctioned figures remain locked. This creates an immutable
            entry in the fund diversion audit log.
          </p>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-md hover:bg-slate-800"
            >
              Confirm Diversion
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
