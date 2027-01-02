'use client';

import React from 'react';
import { PROJECT_YEARS } from '@/lib/constants';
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
  const activePeriod = 'Year ' + activeYear + ' (' + settings.financialYears[activeYear] + ')';
  const previousYear = PROJECT_YEARS.find((year) => year === activeYear - 1);
  const releasedPct = Math.min(
    100,
    Math.round((summary.totalReleased / summary.grandTotal.sanctioned) * 100)
  );

  return (
    <section className="@container space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-[clamp(1rem,0.8rem+0.8cqi,1.375rem)] font-bold text-slate-900">Fund Status</h2>
      </div>
      <div className="grid grid-cols-1 @min-[34rem]:grid-cols-2 @min-[46rem]:grid-cols-3 gap-3 @min-[54rem]:gap-4">
        <div className="@container bg-white border border-slate-200 rounded-lg p-3 sm:p-4 shadow-xs text-[clamp(0.75rem,0.55rem+0.28vw,0.9375rem)]">
          <div className="text-[clamp(0.75rem,0.5rem+2.2cqi,1rem)] font-semibold uppercase tracking-wide text-slate-500">
            Sanctioned Outlay and Released
          </div>
          <div className="mt-1.5 text-[clamp(1.375rem,0.625rem+7cqi,2rem)] leading-tight font-bold text-slate-900 tabular-nums">
            {formatCurrency(summary.grandTotal.sanctioned, showLakhs)}
          </div>
          <div className="mt-1 text-[0.95em] font-medium text-blue-700 tabular-nums">
            {formatCurrency(summary.grandTotal.baseSanctioned, showLakhs)} +{' '}
            {formatCurrency(summary.grandTotal.additionalSanctioned, showLakhs)}{' '}
            <span className="text-slate-500 font-normal">(Additional Manpower)</span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex flex-wrap gap-x-2 gap-y-1 items-center justify-between">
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

        <div className="@container bg-white border border-slate-200 rounded-lg p-3 sm:p-4 shadow-xs text-[clamp(0.75rem,0.55rem+0.28vw,0.9375rem)]">
          <div className="text-[clamp(0.75rem,0.5rem+2.2cqi,1rem)] font-semibold uppercase tracking-wide text-slate-500">
            Past Years Expenditure
          </div>
          <div className="mt-1.5 text-[clamp(1.375rem,0.625rem+7cqi,2rem)] leading-tight font-bold text-slate-900 tabular-nums">
            {formatCurrency(summary.pastYearsSpent, showLakhs)}
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex flex-wrap gap-x-2 gap-y-1 items-center justify-between">
            <span className="text-slate-600">Cumulative All Years</span>
            <span className="font-semibold text-slate-800 tabular-nums">
              {formatCurrency(summary.grandTotal.spent, showLakhs)}
            </span>
          </div>
        </div>

        <div className="@container bg-white border border-slate-200 rounded-lg p-3 sm:p-4 shadow-xs text-[clamp(0.75rem,0.55rem+0.28vw,0.9375rem)]">
          <div className="text-[clamp(0.75rem,0.5rem+2.2cqi,1rem)] font-semibold uppercase tracking-wide text-slate-500">
            Remaining Balance Fund
          </div>
          <div className="mt-1.5 text-[clamp(1.375rem,0.625rem+7cqi,2rem)] leading-tight font-bold text-slate-900 tabular-nums">
            {formatCurrency(summary.grandTotal.remaining, showLakhs)}
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex flex-wrap gap-x-2 gap-y-1 items-center justify-between">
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

        <YearCard
          title="Current Year Fund Received"
          period={activePeriod}
          value={formatCurrency(summary.currentYearReceived, showLakhs)}
        />
        <YearCard
          title="Current Year Expenditure"
          period={activePeriod}
          value={formatCurrency(summary.currentYearSpent, showLakhs)}
        >
          <div className="mt-2 pt-2 border-t border-slate-100 flex flex-wrap gap-x-2 gap-y-1 items-center justify-between">
            <span className="text-slate-600">Year {activeYear} Effective Budget</span>
            <span className="font-semibold text-slate-800 tabular-nums">
              {formatCurrency(
                summary.yearTotals[activeYear].effectiveAllocation,
                showLakhs
              )}
            </span>
          </div>
        </YearCard>
        <YearCard
          title="Previous Year Expenditure"
          period={previousYear ? 'Year ' + previousYear + ' (' + settings.financialYears[previousYear] + ')' : 'No prior year'}
          value={previousYear ? formatCurrency(summary.yearTotals[previousYear].spent, showLakhs) : 'N/A'}
        />
      </div>
    </section>
  );
}

function YearCard({ title, period, value, children }: {
  title: string;
  period: string;
  value: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="@container bg-white border border-slate-200 rounded-lg p-3 sm:p-4 shadow-xs text-[clamp(0.75rem,0.55rem+0.28vw,0.9375rem)]">
      <div className="flex flex-col gap-1 items-start">
        <span className="text-[clamp(0.75rem,0.5rem+2.2cqi,1rem)] font-semibold uppercase tracking-wide text-slate-500">
          {title}
        </span>
        <span className="text-[0.95em] font-semibold px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded">
          {period}
        </span>
      </div>
      <div className="mt-1.5 text-[clamp(1.375rem,0.625rem+7cqi,2rem)] leading-tight font-bold text-slate-900 tabular-nums">
        {value}
      </div>
      {children}
    </div>
  );
}
