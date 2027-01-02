'use client';

import { displayReference, displayText } from '@/lib/format';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { MatrixSummary } from '@/lib/budget-engine';
import {
  ADDITIONAL_MANPOWER_APPROVAL,
  BASE_SUBSEQUENT_RELEASES_CAP,
  BUDGET_HEADS,
  FIRST_RELEASE_AMOUNT,
  SUBSEQUENT_RELEASES_CAP,
  TOTAL_SANCTIONED_OUTLAY,
} from '@/lib/constants';
import { formatCurrency, formatDateDisplay } from '@/lib/format';
import { GrantRelease, GrantReturn, ProjectSettings } from '@/types/c2s';

interface ReleasesPanelProps {
  releases: GrantRelease[];
  returns: GrantReturn[];
  summary: MatrixSummary;
  settings: ProjectSettings;
  showLakhs: boolean;
  onUpdate: (row: GrantRelease | GrantReturn) => void;
  onAddRelease: (release: Omit<GrantRelease, 'id'>) => void;
  onDeleteRelease: (id: string) => void;
  onReturnUnspent: (payload: {
    fromYear: 1 | 2 | 3 | 4;
    date: string;
    ref: string;
    amount: number;
    remarks?: string;
    carryForwardToNextYear: boolean;
  }) => void;
  onDeleteReturn: (id: string) => void;
}

export function ReleasesPanel({
  releases,
  returns,
  summary,
  settings,
  showLakhs,
  onUpdate,
  onAddRelease,
  onDeleteRelease,
  onReturnUnspent,
  onDeleteReturn,
}: ReleasesPanelProps) {
  const { totalReleased, grossReleased, totalReturned } = summary;
  const defaultReturnYear = (
    settings.activeYear < 5 ? settings.activeYear : 4
  ) as 1 | 2 | 3 | 4;

  const [expanded, setExpanded] = useState(true);
  const [adding, setAdding] = useState(false);
  const [returning, setReturning] = useState(false);

  const [trancheLabel, setTrancheLabel] = useState('Second Release');
  const [sanctionOrderRef, setSanctionOrderRef] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [amount, setAmount] = useState('');
  const [remarks, setRemarks] = useState('');

  const [returnYear, setReturnYear] = useState<1 | 2 | 3 | 4>(defaultReturnYear);
  const [returnDate, setReturnDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [returnRef, setReturnRef] = useState('');
  const [returnAmount, setReturnAmount] = useState(() =>
    String(Math.max(0, summary.yearTotals[defaultReturnYear].remaining))
  );
  const [carryForward, setCarryForward] = useState(true);

  const [editing, setEditing] = useState<GrantRelease | GrantReturn | null>(null);
  const transactions = [...releases, ...returns].sort((a, b) => b.date.localeCompare(a.date));

  function editRow(row: GrantRelease | GrantReturn) {
    setEditing(row);
    setRemarks(row.remarks ?? '');
    setReturning('fromYear' in row);
    setAdding('trancheLabel' in row);
    if ('fromYear' in row) {
      setReturnYear(row.fromYear);
      setReturnRef(row.ref);
      setReturnDate(row.date);
      setReturnAmount(String(row.amount));
    } else {
      setTrancheLabel(row.trancheLabel);
      setSanctionOrderRef(row.sanctionOrderRef);
      setDate(row.date);
      setAmount(String(row.amount));
    }
    requestAnimationFrame(() => document.getElementById('grant-form')?.scrollIntoView({ block: 'nearest' }));
  }

  const remarksInput = (
    <label className="block text-xs text-slate-600">
      Remarks
      <input className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5"
        value={remarks} onChange={e => setRemarks(e.target.value)} />
    </label>
  );

  const subsequentReleased = Math.max(0, totalReleased - FIRST_RELEASE_AMOUNT);
  const remainingToRelease = Math.max(0, TOTAL_SANCTIONED_OUTLAY - totalReleased);
  const progressPct = Math.min(
    100,
    Math.round((totalReleased / TOTAL_SANCTIONED_OUTLAY) * 100)
  );

  const handleReturnYearChange = (y: 1 | 2 | 3 | 4) => {
    setReturnYear(y);
    if (!editing) setReturnAmount(String(Math.max(0, summary.yearTotals[y].remaining)));
  };

  const handleReturnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = Math.round(Number(returnAmount));
    if (!parsedAmount || parsedAmount <= 0) return;
    const fields = {
      fromYear: returnYear,
      date: returnDate,
      ref: returnRef.trim() || 'Public Financial Management System Refund',
      amount: parsedAmount,
      remarks: remarks.trim(),
    };
    if (editing) onUpdate({ ...fields, id: editing.id });
    else onReturnUnspent({ ...fields, carryForwardToNextYear: carryForward });
    setEditing(null);
    setReturnRef('');
    setReturning(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = Math.round(Number(amount));
    if (!parsedAmount || parsedAmount <= 0) return;
    const fields = {
      trancheLabel: trancheLabel.trim() || 'Subsequent Release',
      sanctionOrderRef: sanctionOrderRef.trim() || 'Ministry of Electronics and Information Technology Sanction Order',
      date,
      amount: parsedAmount,
      remarks: remarks.trim(),
    };
    if (editing) onUpdate({ ...fields, id: editing.id });
    else onAddRelease(fields);
    setEditing(null);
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
            First Release: {formatCurrency(FIRST_RELEASE_AMOUNT, showLakhs)} •
            Subsequent Cap: {formatCurrency(BASE_SUBSEQUENT_RELEASES_CAP, showLakhs)}{' '}
            + {formatCurrency(ADDITIONAL_MANPOWER_APPROVAL, showLakhs)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-600">
              Net Released:{' '}
              <strong className="text-slate-900 tabular-nums">
                {formatCurrency(totalReleased, showLakhs)}
              </strong>{' '}
              ({progressPct}%)
            </span>
            {totalReturned > 0 && (
              <>
                <span className="text-slate-300">|</span>
                <span className="text-amber-700">
                  Returned:{' '}
                  <strong className="tabular-nums">
                    {formatCurrency(totalReturned, showLakhs)}
                  </strong>
                </span>
              </>
            )}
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
              setEditing(null);
              setRemarks('');
              setReturnRef('');
              setReturnDate(new Date().toISOString().slice(0, 10));
              setAdding(false);
              setReturnAmount(
                String(Math.max(0, summary.yearTotals[returnYear].remaining))
              );
              setReturning((v) => !!editing || !v);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border border-amber-300 bg-amber-50 text-amber-900 rounded hover:bg-amber-100"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Return Unspent
          </button>

          <button
            type="button"
            onClick={() => {
              setExpanded(true);
              setEditing(null);
              setRemarks('');
              setAmount('');
              setTrancheLabel('');
              setSanctionOrderRef('');
              setDate(new Date().toISOString().slice(0, 10));
              setReturning(false);
              setAdding((v) => !!editing || !v);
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
          {returning && (
            <form
              id="grant-form"
              onSubmit={handleReturnSubmit}
              className="bg-white border border-amber-200 rounded-md p-3 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold text-slate-900">
                    {editing ? 'Edit Return' : 'Return Unspent Balance to Ministry of Electronics and Information Technology'}
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Unspent balance returned to the Ministry is deducted from net
                    released cash and can be carried forward to the next year
                    for combined re-release.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Unspent From Year
                  </label>
                  <select
                    value={returnYear}
                    onChange={(e) =>
                      handleReturnYearChange(
                        Number(e.target.value) as 1 | 2 | 3 | 4
                      )
                    }
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                  >
                    {([1, 2, 3, 4] as const).map((y) => (
                      <option key={y} value={y}>
                        Year {y} ({settings.financialYears[y]}) — Balance:{' '}
                        {formatCurrency(
                          summary.yearTotals[y].remaining,
                          showLakhs
                        )}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Public Financial Management System Refund Reference
                  </label>
                  <input
                    type="text"
                    value={returnRef}
                    onChange={(e) => setReturnRef(e.target.value)}
                    placeholder="Refund reference or challan number"
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Return Date
                  </label>
                  <input
                    type="date"
                    required
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Amount Returned (Indian rupees)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    step={1}
                    value={returnAmount}
                    onChange={(e) => setReturnAmount(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded tabular-nums"
                  />
                </div>
                <div className="flex items-end gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-1.5 px-3 bg-amber-700 text-white text-xs font-semibold rounded hover:bg-amber-800"
                  >
                    {editing ? 'Save Changes' : 'Record Return'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReturning(false)}
                    className="py-1.5 px-3 bg-white border border-slate-300 text-slate-700 text-xs font-medium rounded hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>

              {remarksInput}
              {editing ? (
                <p className="text-xs text-slate-600">Existing budget transfers stay unchanged. Manage them in the Budget Matrix.</p>
              ) : (
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={carryForward}
                  onChange={(e) => setCarryForward(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>
                  Also carry forward Year {returnYear} unspent head balances to
                  Year {returnYear + 1} in the Budget Matrix (to be released
                  together with Year {returnYear + 1} fund)
                </span>
              </label>

              )}
              {!editing && carryForward && (
                <div className="text-[11px] text-slate-500 bg-slate-50 px-2.5 py-1.5 rounded border border-slate-200 flex flex-wrap gap-x-3 gap-y-1">
                  {BUDGET_HEADS.filter(
                    (h) => summary.cells[h.id][returnYear].remaining > 0
                  ).map((h) => (
                    <span key={h.id}>
                      {h.name}:{' '}
                      <strong className="text-slate-700 tabular-nums">
                        {formatCurrency(
                          summary.cells[h.id][returnYear].remaining,
                          showLakhs
                        )}
                      </strong>
                    </span>
                  ))}
                  {BUDGET_HEADS.every(
                    (h) => summary.cells[h.id][returnYear].remaining <= 0
                  ) && <span>No positive head balances to carry forward.</span>}
                </div>
              )}
            </form>
          )}

          {adding && (
            <form
              id="grant-form"
              onSubmit={handleSubmit}
              className="bg-white border border-slate-200 rounded-md p-3 space-y-2"
            >
              {editing && <h4 className="text-xs font-bold">Edit Release</h4>}
              {!editing && totalReturned > 0 && (
                <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5">
                  Note: {formatCurrency(totalReturned, showLakhs)} has been
                  returned to the Ministry. Enter the full combined tranche released by
                  Ministry of Electronics and Information Technology (Next Year Fund + Returned Unspent); Net Released will
                  automatically deduct the returned amount.
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Tranche Label
                </label>
                <input
                  type="text"
                  required
                  value={trancheLabel}
                  onChange={(e) => setTrancheLabel(e.target.value)}
                  placeholder="For example, Second Release"
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Sanction / Bank Reference
                </label>
                <input
                  type="text"
                  value={sanctionOrderRef}
                  onChange={(e) => setSanctionOrderRef(e.target.value)}
                  placeholder="Sanction order or bank reference"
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
                  Amount (Indian rupees)
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  step={1}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="For example, 1719000"
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded tabular-nums"
                />
              </div>
              <div className="flex items-end gap-2">
                <button
                  type="submit"
                  className="flex-1 py-1.5 px-3 bg-emerald-700 text-white text-xs font-semibold rounded hover:bg-emerald-800"
                >
                  {editing ? 'Save Changes' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={() => setAdding(false)}
                  className="py-1.5 px-3 bg-white border border-slate-300 text-slate-700 text-xs font-medium rounded hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
              </div>
              {remarksInput}
            </form>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                  <th className="py-2 pr-3 font-semibold">Tranche</th>
                  <th className="py-2 px-3 font-semibold">Date</th>
                  <th className="py-2 px-3 font-semibold">Sanction Reference</th>
                  <th className="py-2 px-3 font-semibold text-right">Amount</th>
                  <th className="py-2 pl-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {transactions.map(row => {
                  const refund = 'fromYear' in row;
                  const label = refund ? 'Returned to the Ministry (Year ' + row.fromYear + ' Unspent)' : displayText(row.trancheLabel);
                  return (
                    <tr key={row.id} className={refund ? 'bg-amber-50/40 text-amber-900' : 'bg-white text-slate-900'}>
                      <td className="py-2 pr-3 font-semibold">{label}</td>
                      <td className="py-2 px-3 text-slate-600 tabular-nums">{formatDateDisplay(row.date)}</td>
                      <td className="py-2 px-3 text-slate-600">{displayReference(refund ? row.ref : row.sanctionOrderRef)}</td>
                      <td className={'py-2 px-3 text-right font-semibold tabular-nums ' + (refund ? 'text-amber-700' : 'text-emerald-700')}>
                        {refund && '-'}{formatCurrency(row.amount, showLakhs)}
                      </td>
                      <td className="py-2 pl-3 text-right whitespace-nowrap">
                        <button type="button" onClick={() => editRow(row)}
                          aria-label={'Edit ' + label + ' ' + row.date}
                          className="inline-flex items-center gap-1 p-1 text-blue-700 hover:underline">
                          <Pencil className="w-3.5 h-3.5" /> Edit
                        </button>
                        {row.id !== 'rel-1' && (
                          <button type="button" onClick={() => refund ? onDeleteReturn(row.id) : onDeleteRelease(row.id)}
                            aria-label={'Remove ' + label + ' ' + row.date}
                            className="ml-2 p-1 text-slate-400 hover:text-red-600">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <div>
              Gross Released:{' '}
              <strong className="tabular-nums text-slate-700">
                {formatCurrency(grossReleased, showLakhs)}
              </strong>
              {totalReturned > 0 && (
                <>
                  {' '}
                  • Returned to the Ministry:{' '}
                  <strong className="tabular-nums text-amber-700">
                    -{formatCurrency(totalReturned, showLakhs)}
                  </strong>
                </>
              )}{' '}
              • Net Effective Released:{' '}
              <strong className="tabular-nums text-slate-900">
                {formatCurrency(totalReleased, showLakhs)}
              </strong>
            </div>
            <div>
              Subsequent net releases:{' '}
              <strong className="tabular-nums">
                {formatCurrency(subsequentReleased, showLakhs)}
              </strong>{' '}
              of {formatCurrency(SUBSEQUENT_RELEASES_CAP, showLakhs)} cap.
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
