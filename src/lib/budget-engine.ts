import { BUDGET_HEADS, PROJECT_YEARS, TOTAL_SANCTIONED_OUTLAY } from '@/lib/constants';
import {
  BudgetHeadId,
  C2SProjectData,
  MatrixCell,
  ProjectYear,
} from '@/types/c2s';

export interface MatrixSummary {
  cells: Record<BudgetHeadId, Record<ProjectYear, MatrixCell>>;
  headTotals: Record<
    BudgetHeadId,
    {
      sanctioned: number;
      divertedIn: number;
      divertedOut: number;
      effectiveAllocation: number;
      spent: number;
      remaining: number;
    }
  >;
  yearTotals: Record<
    ProjectYear,
    {
      sanctioned: number;
      divertedIn: number;
      divertedOut: number;
      effectiveAllocation: number;
      spent: number;
      remaining: number;
    }
  >;
  grandTotal: {
    sanctioned: number;
    effectiveAllocation: number;
    spent: number;
    remaining: number;
  };
  totalReleased: number;
  availableReleasedCash: number;
  currentYearSpent: number;
  pastYearsSpent: number;
}

export function computeBudgetMatrix(data: C2SProjectData): MatrixSummary {
  const cells = {} as Record<BudgetHeadId, Record<ProjectYear, MatrixCell>>;
  const headTotals = {} as MatrixSummary['headTotals'];
  const yearTotals = {
    1: { sanctioned: 0, divertedIn: 0, divertedOut: 0, effectiveAllocation: 0, spent: 0, remaining: 0 },
    2: { sanctioned: 0, divertedIn: 0, divertedOut: 0, effectiveAllocation: 0, spent: 0, remaining: 0 },
    3: { sanctioned: 0, divertedIn: 0, divertedOut: 0, effectiveAllocation: 0, spent: 0, remaining: 0 },
    4: { sanctioned: 0, divertedIn: 0, divertedOut: 0, effectiveAllocation: 0, spent: 0, remaining: 0 },
    5: { sanctioned: 0, divertedIn: 0, divertedOut: 0, effectiveAllocation: 0, spent: 0, remaining: 0 },
  };

  for (const head of BUDGET_HEADS) {
    cells[head.id] = {} as Record<ProjectYear, MatrixCell>;
    let hSanctioned = 0;
    let hDivIn = 0;
    let hDivOut = 0;
    let hEffective = 0;
    let hSpent = 0;

    for (const year of PROJECT_YEARS) {
      const sanctioned = head.sanctioned[year];
      const divertedIn = data.diversions
        .filter((d) => d.headId === head.id && d.toYear === year)
        .reduce((acc, d) => acc + d.amount, 0);
      const divertedOut = data.diversions
        .filter((d) => d.headId === head.id && d.fromYear === year)
        .reduce((acc, d) => acc + d.amount, 0);
      const effectiveAllocation = sanctioned + divertedIn - divertedOut;

      const spent = data.expenses
        .filter((e) => e.headId === head.id && e.year === year)
        .reduce((acc, e) => acc + e.amount, 0);
      const remaining = effectiveAllocation - spent;
      const utilizationPct =
        effectiveAllocation > 0
          ? Math.round((spent / effectiveAllocation) * 100)
          : spent > 0
          ? 100
          : 0;

      cells[head.id][year] = {
        headId: head.id,
        year,
        sanctioned,
        divertedIn,
        divertedOut,
        effectiveAllocation,
        spent,
        remaining,
        utilizationPct,
      };

      hSanctioned += sanctioned;
      hDivIn += divertedIn;
      hDivOut += divertedOut;
      hEffective += effectiveAllocation;
      hSpent += spent;

      yearTotals[year].sanctioned += sanctioned;
      yearTotals[year].divertedIn += divertedIn;
      yearTotals[year].divertedOut += divertedOut;
      yearTotals[year].effectiveAllocation += effectiveAllocation;
      yearTotals[year].spent += spent;
      yearTotals[year].remaining += remaining;
    }

    headTotals[head.id] = {
      sanctioned: hSanctioned,
      divertedIn: hDivIn,
      divertedOut: hDivOut,
      effectiveAllocation: hEffective,
      spent: hSpent,
      remaining: hEffective - hSpent,
    };
  }

  const totalSpent = PROJECT_YEARS.reduce((acc, y) => acc + yearTotals[y].spent, 0);
  const totalEffective = PROJECT_YEARS.reduce(
    (acc, y) => acc + yearTotals[y].effectiveAllocation,
    0
  );

  const totalReleased = data.releases.reduce((acc, r) => acc + r.amount, 0);
  const availableReleasedCash = totalReleased - totalSpent;

  const activeYear = data.settings.activeYear;
  const currentYearSpent = yearTotals[activeYear].spent;
  const pastYearsSpent = PROJECT_YEARS.filter((y) => y < activeYear).reduce(
    (acc, y) => acc + yearTotals[y].spent,
    0
  );

  return {
    cells,
    headTotals,
    yearTotals,
    grandTotal: {
      sanctioned: TOTAL_SANCTIONED_OUTLAY,
      effectiveAllocation: totalEffective,
      spent: totalSpent,
      remaining: totalEffective - totalSpent,
    },
    totalReleased,
    availableReleasedCash,
    currentYearSpent,
    pastYearsSpent,
  };
}

export function getHeadName(headId: BudgetHeadId): string {
  return BUDGET_HEADS.find((h) => h.id === headId)?.name ?? headId;
}
