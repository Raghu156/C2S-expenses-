'use client';

import React from 'react';
import { MatrixSummary } from '@/lib/budget-engine';
import { formatCurrency } from '@/lib/format';
import { ProjectSettings } from '@/types/c2s';

interface SummaryCardsProps {
  summary: MatrixSummary;
  settings: ProjectSettings;
  showLakhs: boolean;
}

export function SummaryCards({
  summary,
  settings,
  showLakhs,
}: SummaryCardsProps) {
  const activeYear = settings.activeYear;
  const activeFY = settings.financialYears[activeYear];
  const releasedPct = Math.min(
    100,
    Math.round((summary.totalReleased / summary.grandTotal.sanctioned) * 100)
  );

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">Fund Status</h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Card 1: Total Sanctioned & Released */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Sanctioned Outlay & Released
        </div>
        <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
          {formatCurrency(summary.grandTotal.sanctioned, showLakhs)}
        </div>
        <div className="mt-1 text-[11px] font-medium text-blue-700 tabular-nums">
          {formatCurrency(summary.grandTotal.baseSanctioned, showLakhs)} +{' '}
          {formatCurrency(summary.grandTotal.additionalSanctioned, showLakhs)}{' '}
          <span className="text-slate-500 font-normal">(Addl. Manpower)</span>
        </div>
        <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-600">
            {summary.totalReturned > 0
              ? `Net Released (${releasedPct}%)`
              : `Total Released (${releasedPct}%)`}
          </span>
          <span className="font-semibold text-emerald-700 tabular-nums">
            {formatCurrency(summary.totalReleased, showLakhs)}
          </span>
        </div>
      </div>

      {/* Card 2: Current Year Expenditure */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Current Year Expenditure
          </span>
          <span className="text-[11px] font-semibold px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded">
            Y{activeYear} ({activeFY})
          </span>
        </div>
        <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
          {formatCurrency(summary.currentYearSpent, showLakhs)}
        </div>
        <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-600">Y{activeYear} Effective Budget</span>
          <span className="font-semibold text-slate-800 tabular-nums">
            {formatCurrency(
              summary.yearTotals[activeYear].effectiveAllocation,
              showLakhs
            )}
          </span>
        </div>
      </div>

      {/* Card 3: Past Years Expenditure */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Past Years Expenditure
        </div>
        <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
          {formatCurrency(summary.pastYearsSpent, showLakhs)}
        </div>
        <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-600">Cumulative All Years</span>
          <span className="font-semibold text-slate-800 tabular-nums">
            {formatCurrency(summary.grandTotal.spent, showLakhs)}
          </span>
        </div>
      </div>

      {/* Card 4: Remaining Balance Fund */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Remaining Balance Fund
        </div>
        <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
          {formatCurrency(summary.grandTotal.remaining, showLakhs)}
        </div>
        <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-600">Available Released Cash</span>
          <span
            className={`font-semibold tabular-nums ${
              summary.availableReleasedCash < 0
                ? 'text-red-600'
                : 'text-emerald-700'
            }`}
          >
            {formatCurrency(summary.availableReleasedCash, showLakhs)}
          </span>
        </div>
      </div>
      </div>
    </section>
  );
}
