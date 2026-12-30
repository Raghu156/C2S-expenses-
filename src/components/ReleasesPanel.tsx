'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import {
  FIRST_RELEASE_AMOUNT,
  SUBSEQUENT_RELEASES_CAP,
  TOTAL_SANCTIONED_OUTLAY,
} from '@/lib/constants';
import { formatCurrency, formatDateDisplay } from '@/lib/format';
import { GrantRelease } from '@/types/c2s';

interface ReleasesPanelProps {
  releases: GrantRelease[];
  totalReleased: number;
  showLakhs: boolean;
  onAddRelease: (release: Omit<GrantRelease, 'id'>) => void;
  onDeleteRelease: (id: string) => void;
}

export function ReleasesPanel({
  releases,
  totalReleased,
  showLakhs,
  onAddRelease,
  onDeleteRelease,
}: ReleasesPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const [adding, setAdding] = useState(false);
  const [trancheLabel, setTrancheLabel] = useState('2nd Release');
  const [sanctionOrderRef, setSanctionOrderRef] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [amount, setAmount] = useState('');
  const [remarks, setRemarks] = useState('');

  const subsequentReleased = Math.max(0, totalReleased - FIRST_RELEASE_AMOUNT);
  const remainingToRelease = Math.max(0, TOTAL_SANCTIONED_OUTLAY - totalReleased);
  const progressPct = Math.min(
    100,
    Math.round((totalReleased / TOTAL_SANCTIONED_OUTLAY) * 100)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = Math.round(Number(amount));
    if (!parsedAmount || parsedAmount <= 0) return;
    onAddRelease({
      trancheLabel: trancheLabel.trim() || 'Subsequent Release',
      sanctionOrderRef: sanctionOrderRef.trim() || 'MeitY Sanction Order',
      date,
      amount: parsedAmount,
      remarks: remarks.trim() || undefined,
    });
    setAmount('');
    setSanctionOrderRef('');
    setRemarks('');
    setAdding(false);
  };

  return (
    <section className="bg-white border border-slate-200 rounded-lg shadow-xs">
      <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="flex items-center gap-1.5 text-sm font-bold text-slate-900 hover:text-slate-700"
          >
            {expanded ? (
              <ChevronUp className="w-4 h-4 text-slate-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500" />
            )}
            Grant Releases Tracker
          </button>
          <span className="text-xs text-slate-500">
            1st Release: {formatCurrency(FIRST_RELEASE_AMOUNT, showLakhs)} •
            Subsequent Cap: {formatCurrency(SUBSEQUENT_RELEASES_CAP, showLakhs)}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-600">
              Released:{' '}
              <strong className="text-slate-900 tabular-nums">
                {formatCurrency(totalReleased, showLakhs)}
              </strong>{' '}
              ({progressPct}%)
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-600">
              Pending:{' '}
              <strong className="text-slate-900 tabular-nums">
                {formatCurrency(remainingToRelease, showLakhs)}
              </strong>
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setExpanded(true);
              setAdding((v) => !v);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded hover:bg-slate-800"
          >
            <Plus className="w-3.5 h-3.5" />
            Record Tranche
          </button>
        </div>
      </div>

      {/* Slim progress bar */}
      <div className="px-4 pb-3">
        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-600 transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {expanded && (
        <div className="border-t border-slate-200 px-4 py-3 space-y-3 bg-slate-50/60">
          {adding && (
            <form
              onSubmit={handleSubmit}
              className="bg-white border border-slate-200 rounded-md p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
            >
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Tranche Label
                </label>
                <input
                  type="text"
                  required
                  value={trancheLabel}
                  onChange={(e) => setTrancheLabel(e.target.value)}
                  placeholder="e.g., 2nd Release"
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Sanction / Bank Ref
                </label>
                <input
                  type="text"
                  value={sanctionOrderRef}
                  onChange={(e) => setSanctionOrderRef(e.target.value)}
                  placeholder="MeitY/PFMS Ref"
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Release Date
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Amount (₹ INR)
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  step={1}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g., 1719000"
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded tabular-nums"
                />
              </div>
              <div className="flex items-end gap-2">
                <button
                  type="submit"
                  className="flex-1 py-1.5 px-3 bg-emerald-700 text-white text-xs font-semibold rounded hover:bg-emerald-800"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setAdding(false)}
                  className="py-1.5 px-3 bg-white border border-slate-300 text-slate-700 text-xs font-medium rounded hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                  <th className="py-2 pr-3 font-semibold">Tranche</th>
                  <th className="py-2 px-3 font-semibold">Date</th>
                  <th className="py-2 px-3 font-semibold">Sanction / Ref</th>
                  <th className="py-2 px-3 font-semibold text-right">Amount</th>
                  <th className="py-2 pl-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {releases.map((rel) => (
                  <tr key={rel.id} className="bg-white">
                    <td className="py-2 pr-3 font-semibold text-slate-900">
                      {rel.trancheLabel}
                    </td>
                    <td className="py-2 px-3 text-slate-600 tabular-nums">
                      {formatDateDisplay(rel.date)}
                    </td>
                    <td className="py-2 px-3 text-slate-600">
                      {rel.sanctionOrderRef}
                    </td>
                    <td className="py-2 px-3 text-right font-semibold text-emerald-700 tabular-nums">
                      {formatCurrency(rel.amount, showLakhs)}
                    </td>
                    <td className="py-2 pl-3 text-right">
                      {rel.id !== 'rel-1' ? (
                        <button
                          type="button"
                          onClick={() => onDeleteRelease(rel.id)}
                          title="Remove release record"
                          className="p-1 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          Initiation
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="text-[11px] text-slate-500">
            Subsequent releases recorded:{' '}
            <strong className="tabular-nums">
              {formatCurrency(subsequentReleased, showLakhs)}
            </strong>{' '}
            of {formatCurrency(SUBSEQUENT_RELEASES_CAP, showLakhs)} cap.
          </div>
        </div>
      )}
    </section>
  );
}
