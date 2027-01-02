'use client';

import { displayText } from '@/lib/format';

import React, { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, History, Trash2 } from 'lucide-react';
import { BUDGET_HEADS, PROJECT_YEARS } from '@/lib/constants';
import { getHeadName, MatrixSummary } from '@/lib/budget-engine';
import { formatCurrency, formatDateDisplay } from '@/lib/format';
import {
  BudgetHeadId,
  FundDiversion,
  ProjectSettings,
  ProjectYear,
} from '@/types/c2s';

interface BudgetMatrixProps {
  summary: MatrixSummary;
  settings: ProjectSettings;
  diversions: FundDiversion[];
  showLakhs: boolean;
  onOpenDivert: (headId: BudgetHeadId, fromYear: ProjectYear, maxAmount: number) => void;
  onDeleteDiversion: (id: string) => void;
}

export function BudgetMatrix({
  summary,
  settings,
  diversions,
  showLakhs,
  onOpenDivert,
  onDeleteDiversion,
}: BudgetMatrixProps) {
  const [showAuditLog, setShowAuditLog] = useState(false);

  const getStatusStyles = (effective: number, remaining: number) => {
    if (remaining < 0) {
      return {
        text: 'text-red-700 font-bold',
        bg: 'bg-red-50/70',
      };
    }
    if (effective > 0 && remaining / effective <= 0.2 && remaining > 0) {
      return {
        text: 'text-amber-700 font-semibold',
        bg: 'bg-amber-50/60',
      };
    }
    if (remaining > 0) {
      return {
        text: 'text-emerald-700 font-semibold',
        bg: '',
      };
    }
    return {
      text: 'text-slate-400',
      bg: '',
    };
  };

  return (
    <section className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            5-Year × 7-Head Fund Allocation Matrix
          </h2>
          <p className="text-xs text-slate-500">
            Each cell displays Effective Allocation, Spent, and Remaining Balance
            (Green: Healthy • Amber: ≤20% left • Red: Overspent).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAuditLog((v) => !v)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded text-slate-700 hover:bg-slate-50"
        >
          <History className="w-3.5 h-3.5" />
          Diversion Log ({diversions.length})
          {showAuditLog ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse min-w-[920px]">
          <thead>
            <tr className="bg-slate-900 text-white">
              <th className="py-2.5 px-3 text-left font-semibold w-48">
                Budget Head
              </th>
              {PROJECT_YEARS.map((y) => {
                const isCurrent = y === settings.activeYear;
                return (
                  <th
                    key={y}
                    className={`py-2.5 px-3 text-right font-semibold ${
                      isCurrent ? 'bg-slate-800' : ''
                    }`}
                  >
                    <div>
                      Year {y} {isCurrent ? '★' : ''}
                    </div>
                    <div className="text-[11px] font-normal text-slate-300">
                      Financial Year {settings.financialYears[y]}
                    </div>
                  </th>
                );
              })}
              <th className="py-2.5 px-3 text-right font-semibold bg-slate-950">
                <div>5-Year Total</div>
                <div className="text-[11px] font-normal text-slate-300">
                  Sanctioned / Spent / Balance
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {BUDGET_HEADS.map((head) => {
              const ht = summary.headTotals[head.id];
              const headStatus = getStatusStyles(ht.effectiveAllocation, ht.remaining);

              return (
                <tr key={head.id} className="hover:bg-slate-50/70">
                  <td className="py-2.5 px-3 font-semibold text-slate-900 align-top">
                    <span className="text-slate-400 mr-1">{head.code}.</span>
                    {head.name}
                    {ht.additionalSanctioned > 0 && (
                      <div className="mt-0.5 text-[10px] font-medium text-blue-700">
                        +{formatCurrency(ht.additionalSanctioned, showLakhs)}{' '}
                        revised
                      </div>
                    )}
                  </td>

                  {PROJECT_YEARS.map((y: ProjectYear) => {
                    const cell = summary.cells[head.id][y];
                    const status = getStatusStyles(
                      cell.effectiveAllocation,
                      cell.remaining
                    );
                    const canDivert = cell.remaining > 0;
                    const netDiv = cell.divertedIn - cell.divertedOut;

                    return (
                      <td
                        key={y}
                        className={`py-2 px-3 text-right align-top border-l border-slate-100 tabular-nums ${status.bg}`}
                      >
                        <div className="text-[11px] text-slate-500">
                          Effective Allocation:{' '}
                          <span className="font-semibold text-slate-800">
                            {formatCurrency(cell.effectiveAllocation, showLakhs)}
                          </span>
                        </div>
                        {cell.additionalSanctioned > 0 && (
                          <div className="text-[10px] font-medium text-blue-700">
                            ({formatCurrency(cell.sanctioned, showLakhs)} +{' '}
                            {formatCurrency(cell.additionalSanctioned, showLakhs)})
                          </div>
                        )}
                        {netDiv !== 0 && (
                          <div
                            className={`text-[10px] font-medium ${
                              netDiv > 0 ? 'text-blue-700' : 'text-amber-700'
                            }`}
                          >
                            ({netDiv > 0 ? '+' : ''}
                            {formatCurrency(netDiv, showLakhs)} diversion)
                          </div>
                        )}
                        <div className="text-[11px] text-slate-500">
                          Spent:{' '}
                          <span className="text-slate-800">
                            {formatCurrency(cell.spent, showLakhs)}
                          </span>
                        </div>
                        <div className={`text-xs mt-0.5 ${status.text}`}>
                          Balance: {formatCurrency(cell.remaining, showLakhs)}
                        </div>
                        {canDivert && (
                          <button
                            type="button"
                            onClick={() =>
                              onOpenDivert(
                                head.id,
                                y,
                                cell.remaining
                              )
                            }
                            className="mt-1 inline-flex items-center gap-0.5 text-[10px] font-semibold text-blue-700 hover:text-blue-900 hover:underline"
                          >
                            Divert <ArrowRight className="w-2.5 h-2.5" />
                          </button>
                        )}
                      </td>
                    );
                  })}

                  <td className="py-2 px-3 text-right align-top border-l border-slate-200 bg-slate-50/80 tabular-nums">
                    <div className="text-[11px] text-slate-500">
                      Sanctioned:{' '}
                      <span className="font-semibold text-slate-900">
                        {formatCurrency(
                          ht.sanctioned + ht.additionalSanctioned,
                          showLakhs
                        )}
                      </span>
                    </div>
                    {ht.additionalSanctioned > 0 && (
                      <div className="text-[10px] font-medium text-blue-700">
                        ({formatCurrency(ht.sanctioned, showLakhs)} +{' '}
                        {formatCurrency(ht.additionalSanctioned, showLakhs)})
                      </div>
                    )}
                    {ht.divertedIn !== ht.divertedOut && (
                      <div className="text-blue-700">Effective Allocation: {formatCurrency(ht.effectiveAllocation, showLakhs)}</div>
                    )}
                    <div className="text-[11px] text-slate-500">
                      Spent:{' '}
                      <span className="font-semibold text-slate-900">
                        {formatCurrency(ht.spent, showLakhs)}
                      </span>
                    </div>
                    <div className={`text-xs mt-0.5 ${headStatus.text}`}>
                      Balance: {formatCurrency(ht.remaining, showLakhs)}
                    </div>
                  </td>
                </tr>
              );
            })}

            {/* Grand Total Row */}
            <tr className="bg-slate-100 font-bold border-t-2 border-slate-300">
              <td className="py-2.5 px-3 text-slate-900">GRAND TOTAL</td>
              {PROJECT_YEARS.map((y) => {
                const yt = summary.yearTotals[y];
                return (
                  <td
                    key={y}
                    className="py-2.5 px-3 text-right border-l border-slate-200 tabular-nums"
                  >
                    <div className="text-[11px] text-slate-600 font-semibold">
                      Effective Allocation: {formatCurrency(yt.effectiveAllocation, showLakhs)}
                    </div>
                    <div className="text-[11px] text-slate-600 font-normal">
                      Spent: {formatCurrency(yt.spent, showLakhs)}
                    </div>
                    <div
                      className={`text-xs ${
                        yt.remaining < 0 ? 'text-red-700' : 'text-slate-900'
                      }`}
                    >
                      Balance: {formatCurrency(yt.remaining, showLakhs)}
                    </div>
                  </td>
                );
              })}
              <td className="py-2.5 px-3 text-right border-l border-slate-300 bg-slate-200/70 tabular-nums">
                <div className="text-[11px] text-slate-700">
                  Outlay:{' '}
                  {formatCurrency(summary.grandTotal.sanctioned, showLakhs)}
                </div>
                <div className="text-[10px] font-medium text-blue-700">
                  ({formatCurrency(summary.grandTotal.baseSanctioned, showLakhs)}{' '}
                  +{' '}
                  {formatCurrency(
                    summary.grandTotal.additionalSanctioned,
                    showLakhs
                  )}
                  )
                </div>
                <div className="text-[11px] text-slate-700">
                  Spent: {formatCurrency(summary.grandTotal.spent, showLakhs)}
                </div>
                <div className="text-xs text-slate-950">
                  Balance: {formatCurrency(summary.grandTotal.remaining, showLakhs)}
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Collapsible Fund Diversion Audit Log */}
      {showAuditLog && (
        <div className="border-t border-slate-200 bg-slate-50 px-4 py-3">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
            Fund Diversion Audit Log
          </h3>
          {diversions.length === 0 ? (
            <p className="text-xs text-slate-500">
              Use Divert to transfer funds between heads in the same year or carry unspent funds to the next year.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] text-slate-500 uppercase">
                    <th className="py-1.5 pr-3">Date</th>
                    <th className="py-1.5 px-3">From</th>
                    <th className="py-1.5 px-3">To</th>
                    <th className="py-1.5 px-3 text-right">Amount</th>
                    <th className="py-1.5 px-3">Reason / Remark</th>
                    <th className="py-1.5 pl-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {diversions.map((d) => (
                    <tr key={d.id} className="bg-white">
                      <td className="py-1.5 pr-3 text-slate-600 tabular-nums">
                        {formatDateDisplay(d.createdAt.slice(0, 10))}
                      </td>
                      <td className="py-1.5 px-3 font-medium text-slate-900">
                        {getHeadName(d.headId)} - Year {d.fromYear}
                      </td>
                      <td className="py-1.5 px-3 text-slate-700">
                        {getHeadName(d.toHeadId ?? d.headId)} - Year {d.toYear}
                      </td>
                      <td className="py-1.5 px-3 text-right font-semibold text-blue-700 tabular-nums">
                        {formatCurrency(d.amount, showLakhs)}
                      </td>
                      <td className="py-1.5 px-3 text-slate-600">{displayText(d.reason)}</td>
                      <td className="py-1.5 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteDiversion(d.id)}
                          title="Revert this diversion"
                          className="p-1 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
