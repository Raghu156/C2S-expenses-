'use client';

import { displayReference, displayText } from '@/lib/format';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Pencil,
  Plus,
  Printer,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { BUDGET_HEADS, PROJECT_YEARS } from '@/lib/constants';
import { getHeadName, MatrixSummary } from '@/lib/budget-engine';
import { formatCurrency, formatDateDisplay, formatINR } from '@/lib/format';
import {
  BudgetHeadId,
  Expense,
  PartyType,
  ProjectSettings,
  ProjectYear,
} from '@/types/c2s';

interface ExpenseSectionProps {
  expenses: Expense[];
  summary: MatrixSummary;
  settings: ProjectSettings;
  showLakhs: boolean;
  onSaveExpense: (
    expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>,
    editingId?: string
  ) => void;
  onDeleteExpense: (id: string) => void;
  onPrintVoucher: (expense: Expense, serialNo: number) => void;
  onFilteredChange?: (filtered: Expense[]) => void;
}

export function ExpenseSection({
  expenses,
  summary,
  settings,
  showLakhs,
  onSaveExpense,
  onDeleteExpense,
  onPrintVoucher,
}: ExpenseSectionProps) {
  const [filterYear, setFilterYear] = useState<'all' | ProjectYear>('all');
  const [filterHead, setFilterHead] = useState<'all' | BudgetHeadId>('all');
  const [filterType, setFilterType] = useState<'all' | PartyType>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [partyType, setPartyType] = useState<PartyType>('Vendor');
  const [partyName, setPartyName] = useState('');
  const [purpose, setPurpose] = useState('');
  const [headId, setHeadId] = useState<BudgetHeadId>('capital_equipment');
  const [year, setYear] = useState<ProjectYear>(settings.activeYear);
  const [amount, setAmount] = useState('');
  const [receiptRef, setReceiptRef] = useState('');
  const [remarks, setRemarks] = useState('');
  const [overspendConfirmed, setOverspendConfirmed] = useState(false);

  const openAddModal = () => {
    setEditingExpense(null);
    setDate(new Date().toISOString().slice(0, 10));
    setPartyType('Vendor');
    setPartyName('');
    setPurpose('');
    setHeadId('capital_equipment');
    setYear(settings.activeYear);
    setAmount('');
    setReceiptRef('');
    setRemarks('');
    setOverspendConfirmed(false);
    setModalOpen(true);
  };

  const openEditModal = (exp: Expense) => {
    setEditingExpense(exp);
    setDate(exp.date);
    setPartyType(exp.partyType);
    setPartyName(exp.partyName);
    setPurpose(exp.purpose);
    setHeadId(exp.headId);
    setYear(exp.year);
    setAmount(String(exp.amount));
    setReceiptRef(exp.receiptRef);
    setRemarks(exp.remarks ?? '');
    setOverspendConfirmed(false);
    setModalOpen(true);
  };

  const sortedExpenses = useMemo(() => {
    return [...expenses].sort((a, b) => b.date.localeCompare(a.date));
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedExpenses.filter((exp) => {
      if (filterYear !== 'all' && exp.year !== filterYear) return false;
      if (filterHead !== 'all' && exp.headId !== filterHead) return false;
      if (filterType !== 'all' && exp.partyType !== filterType) return false;
      if (q) {
        const hay = `${exp.partyName} ${exp.purpose} ${exp.receiptRef} ${displayText(exp.partyName)} ${displayText(exp.purpose)} ${displayReference(exp.receiptRef)} ${
          exp.remarks ?? ''
        } ${getHeadName(exp.headId)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sortedExpenses, filterYear, filterHead, filterType, searchQuery]);

  const filteredTotal = useMemo(
    () => filteredExpenses.reduce((acc, e) => acc + e.amount, 0),
    [filteredExpenses]
  );

  // Overspend calculation for current modal form
  const parsedAmount = Math.round(Number(amount) || 0);
  const targetCell = summary.cells[headId][year];
  const previousContribution =
    editingExpense &&
    editingExpense.headId === headId &&
    editingExpense.year === year
      ? editingExpense.amount
      : 0;
  const availableBeforeThis = targetCell.remaining + previousContribution;
  const wouldExceed = parsedAmount > 0 && parsedAmount > availableBeforeThis;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsedAmount || parsedAmount <= 0) return;
    if (wouldExceed && !overspendConfirmed) {
      setOverspendConfirmed(true);
      return;
    }
    onSaveExpense(
      {
        date,
        partyType,
        partyName: partyName.trim(),
        purpose: purpose.trim(),
        headId,
        year,
        amount: parsedAmount,
        receiptRef: receiptRef.trim(),
        remarks: remarks.trim() || undefined,
      },
      editingExpense?.id
    );
    setModalOpen(false);
  };

  const isUrl = (val: string) =>
    val.startsWith('http://') || val.startsWith('https://');

  return (
    <section className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
      {/* Header and Quick Add */}
      <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Expense Ledger ({filteredExpenses.length}
            {filteredExpenses.length !== expenses.length
              ? ` of ${expenses.length}`
              : ''}{' '}
            entries)
          </h2>
          <p className="text-xs text-slate-500">
            Filtered Total:{' '}
            <strong className="text-slate-900 tabular-nums">
              {formatCurrency(filteredTotal, showLakhs)}
            </strong>
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-900 text-white rounded-md hover:bg-slate-800"
        >
          <Plus className="w-4 h-4" />
          Add Expense
        </button>
      </div>

      {/* Filters */}
      <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        <div className="relative lg:col-span-2">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search vendor, beneficiary, purpose, bill reference..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>

        <select
          value={filterYear}
          onChange={(e) =>
            setFilterYear(
              e.target.value === 'all'
                ? 'all'
                : (Number(e.target.value) as ProjectYear)
            )
          }
          className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
        >
          <option value="all">All Project Years</option>
          {PROJECT_YEARS.map((y) => (
            <option key={y} value={y}>
              Year {y} ({settings.financialYears[y]})
            </option>
          ))}
        </select>

        <select
          value={filterHead}
          onChange={(e) =>
            setFilterHead(e.target.value as 'all' | BudgetHeadId)
          }
          className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
        >
          <option value="all">All Budget Heads</option>
          {BUDGET_HEADS.map((h) => (
            <option key={h.id} value={h.id}>
              {h.code}. {h.name}
            </option>
          ))}
        </select>

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as 'all' | PartyType)}
          className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
        >
          <option value="all">All Types (Vendor and Beneficiary)</option>
          <option value="Vendor">Vendor Only</option>
          <option value="Beneficiary">Beneficiary Only</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left border-collapse min-w-[900px]">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
              <th className="py-2.5 px-3 font-semibold w-14">Serial Number</th>
              <th className="py-2.5 px-3 font-semibold w-24">Date</th>
              <th className="py-2.5 px-3 font-semibold">Vendor / Beneficiary</th>
              <th className="py-2.5 px-3 font-semibold">Purpose / Detail</th>
              <th className="py-2.5 px-3 font-semibold">Budget Head</th>
              <th className="py-2.5 px-3 font-semibold w-24">Year</th>
              <th className="py-2.5 px-3 font-semibold text-right w-28">
                Amount
              </th>
              <th className="py-2.5 px-3 font-semibold w-32">Bill / Receipt</th>
              <th className="py-2.5 px-3 font-semibold text-right w-24">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filteredExpenses.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="py-8 text-center text-xs text-slate-500"
                >
                  No expenses match the current filter. Click{' '}
                  <strong>&ldquo;Add Expense&rdquo;</strong> to record a
                  transaction.
                </td>
              </tr>
            ) : (
              filteredExpenses.map((exp, idx) => {
                const serialNo = idx + 1;
                return (
                  <tr key={exp.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 text-slate-500 tabular-nums">
                      {serialNo}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 tabular-nums whitespace-nowrap">
                      {formatDateDisplay(exp.date)}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-slate-900">
                        {displayText(exp.partyName)}
                      </div>
                      <span
                        className={`inline-block mt-0.5 px-1.5 py-0.2 rounded text-[10px] font-semibold ${
                          exp.partyType === 'Vendor'
                            ? 'bg-blue-50 text-blue-800 border border-blue-200'
                            : 'bg-purple-50 text-purple-800 border border-purple-200'
                        }`}
                      >
                        {exp.partyType}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 max-w-xs">
                      <div>{displayText(exp.purpose)}</div>
                      {exp.remarks && (
                        <div className="text-[11px] text-slate-400">
                          {displayText(exp.remarks)}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      {getHeadName(exp.headId)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">
                      Year {exp.year}{' '}
                      <span className="text-[11px] text-slate-400">
                        ({settings.financialYears[exp.year]})
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatCurrency(exp.amount, showLakhs)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">
                      {exp.receiptRef ? (
                        isUrl(exp.receiptRef) ? (
                          <a
                            href={exp.receiptRef}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-blue-700 hover:underline"
                          >
                            Link <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <span className="font-mono text-[11px]">
                            {displayReference(exp.receiptRef)}
                          </span>
                        )
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onPrintVoucher(exp, serialNo)}
                          title="Print Expense Voucher"
                          className="p-1 text-slate-500 hover:text-slate-900"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(exp)}
                          title="Edit expense"
                          className="p-1 text-slate-500 hover:text-blue-700"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Delete expense "${displayText(exp.purpose)}" (${formatINR(
                                  exp.amount
                                )})?`
                              )
                            ) {
                              onDeleteExpense(exp.id);
                            }
                          }}
                          title="Delete expense"
                          className="p-1 text-slate-500 hover:text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Expense Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white border border-slate-200 rounded-lg shadow-xl max-w-lg w-full p-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingExpense ? 'Edit Expense Entry' : 'Record New Expense'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Payee Type
                  </label>
                  <select
                    value={partyType}
                    onChange={(e) => setPartyType(e.target.value as PartyType)}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
                  >
                    <option value="Vendor">Vendor (Supplier / Firm)</option>
                    <option value="Beneficiary">
                      Beneficiary (Student or Staff Travel and Daily Allowances)
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {partyType === 'Vendor'
                    ? 'Vendor / Supplier Name'
                    : 'Beneficiary Name (For example, Spandan)'}
                </label>
                <input
                  type="text"
                  required
                  value={partyName}
                  onChange={(e) => setPartyName(e.target.value)}
                  placeholder={
                    partyType === 'Vendor'
                      ? 'For example, Digilent / CoreEL Technologies'
                      : 'For example, Spandan (Engineering Student)'
                  }
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Purpose / Description
                </label>
                <input
                  type="text"
                  required
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="For example, Development Board or Conference Travel"
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Budget Head
                  </label>
                  <select
                    value={headId}
                    onChange={(e) => {
                      setHeadId(e.target.value as BudgetHeadId);
                      setOverspendConfirmed(false);
                    }}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
                  >
                    {BUDGET_HEADS.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.code}. {h.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Project Year
                  </label>
                  <select
                    value={year}
                    onChange={(e) => {
                      setYear(Number(e.target.value) as ProjectYear);
                      setOverspendConfirmed(false);
                    }}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
                  >
                    {PROJECT_YEARS.map((y) => (
                      <option key={y} value={y}>
                        Year {y} ({settings.financialYears[y]})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded text-xs flex items-center justify-between">
                <span className="text-slate-600">
                  Available in {getHeadName(headId)} (Year {year}):
                </span>
                <span
                  className={`font-bold tabular-nums ${
                    availableBeforeThis <= 0
                      ? 'text-red-700'
                      : 'text-emerald-700'
                  }`}
                >
                  {formatINR(availableBeforeThis)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Amount (Indian rupees)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    step={1}
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value);
                      setOverspendConfirmed(false);
                    }}
                    placeholder="For example, 45000"
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Bill or Receipt Number or Web Address
                  </label>
                  <input
                    type="text"
                    value={receiptRef}
                    onChange={(e) => setReceiptRef(e.target.value)}
                    placeholder="INV-2024-01 or https://..."
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Remarks (Optional)
                </label>
                <input
                  type="text"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Payment reference or audit note"
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
                />
              </div>

              {wouldExceed && (
                <div className="p-3 bg-amber-50 border border-amber-300 rounded-md text-xs text-amber-900 space-y-1.5">
                  <div className="flex items-center gap-1.5 font-bold">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                    Exceeds Remaining Head Balance
                  </div>
                  <p>
                    This expense ({formatINR(parsedAmount)}) exceeds the
                    remaining balance ({formatINR(availableBeforeThis)}) for{' '}
                    <strong>{getHeadName(headId)}</strong> in Year {year} by{' '}
                    <strong>
                      {formatINR(parsedAmount - availableBeforeThis)}
                    </strong>
                    .
                  </p>
                  <label className="flex items-center gap-2 font-semibold cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={overspendConfirmed}
                      onChange={(e) => setOverspendConfirmed(e.target.checked)}
                    />
                    Override and record anyway
                  </label>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-md hover:bg-slate-800"
                >
                  {wouldExceed && !overspendConfirmed
                    ? 'Confirm Override and Save'
                    : editingExpense
                    ? 'Update Expense'
                    : 'Save Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
