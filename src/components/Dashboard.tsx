'use client';

import { displayText } from '@/lib/format';

import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  CheckCircle2,
  Cloud,
  FileSpreadsheet,
  FileText,
  HardDrive,
  Landmark,
  LayoutDashboard,
  LogOut,
  Receipt,
  Settings,
  TableProperties,
  X,
} from 'lucide-react';
import { AuthGate } from '@/components/AuthGate';
import { BudgetMatrix } from '@/components/BudgetMatrix';
import { DivertModal } from '@/components/DivertModal';
import { ExpenseSection } from '@/components/ExpenseSection';
import { accounts, fy, report } from '@/lib/reports';
import { ReleasesPanel } from '@/components/ReleasesPanel';
import {
  ReportsBar,
  SettingsModal,
} from '@/components/ReportsAndSettingsModal';
import { SummaryCards } from '@/components/SummaryCards';
import { computeBudgetMatrix } from '@/lib/budget-engine';
import { BUDGET_HEADS, INITIAL_PROJECT_DATA, PROJECT_YEARS } from '@/lib/constants';
import {
  exportExpenseVoucherPDF,

} from '@/lib/exports';
import { auth, isFirebaseConfigured } from '@/lib/firebase';
import {
  loadFirestoreProjectData,
  loadLocalProjectData,
  saveFirestoreProjectData,
  saveLocalProjectData,
} from '@/lib/store';
import {
  BudgetHeadId,
  C2SProjectData,
  Expense,
  FundDiversion,
  GrantRelease,
  GrantReturn,
  ProjectSettings,
  ProjectYear,
} from '@/types/c2s';

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

type DashboardMenuId =
  | 'fund_status'
  | 'releases'
  | 'matrix'
  | 'expenses'
  | 'reports';

const DASHBOARD_MENU_ITEMS: {
  id: DashboardMenuId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'fund_status', label: 'Fund Status', icon: LayoutDashboard },
  { id: 'releases', label: 'Grant Releases', icon: Landmark },
  { id: 'matrix', label: 'Budget Matrix', icon: TableProperties },
  { id: 'expenses', label: 'Expense Ledger', icon: Receipt },
  { id: 'reports', label: 'Reports and Exports', icon: FileSpreadsheet },
];

export function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isFirebaseConfigured);
  const [project, setData] = useState<C2SProjectData>(INITIAL_PROJECT_DATA);
  const data = useMemo(() => {
    const latest = (a: { date: string }, b: { date: string }) => b.date.localeCompare(a.date);
    return {
      ...project,
      expenses: [...project.expenses].sort(latest),
      releases: [...project.releases].sort(latest),
      returns: [...(project.returns ?? [])].sort(latest),
      diversions: [...project.diversions].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    };
  }, [project]);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  const [activeMenu, setActiveMenu] = useState<DashboardMenuId>('fund_status');
  const [showLakhs, setShowLakhs] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [divertTarget, setDivertTarget] = useState<{
    headId: BudgetHeadId;
    fromYear: ProjectYear;
    maxAmount: number;
  } | null>(null);

  const [postUpdateToast, setPostUpdateToast] = useState<{
    expense: Expense;
    serialNo: number;
    actionLabel: string;
  } | null>(null);

  // Auth listener when Firebase is configured
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  // Load project data
  useEffect(() => {
    let active = true;
    async function init() {
      if (isFirebaseConfigured) {
        if (!user) return;
        const loaded = await loadFirestoreProjectData();
        if (active) {
          setData(loaded);
          setDataLoaded(true);
        }
      } else {
        const loaded = loadLocalProjectData();
        if (active) {
          setData(loaded);
          setDataLoaded(true);
        }
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [user]);

  const persistData = async (next: C2SProjectData) => {
    setData(next);
    setSaving(true);
    try {
      if (isFirebaseConfigured) {
        await saveFirestoreProjectData(next);
      } else {
        saveLocalProjectData(next);
      }
    } finally {
      setSaving(false);
    }
  };

  const summary = useMemo(() => computeBudgetMatrix(data), [data]);

  const handleSaveExpense = (
    payload: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>,
    editingId?: string
  ) => {
    const now = new Date().toISOString();
    let updatedExpenses: Expense[];
    let savedExpense: Expense;

    if (editingId) {
      const existing = data.expenses.find((e) => e.id === editingId);
      savedExpense = {
        ...payload,
        id: editingId,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      updatedExpenses = data.expenses.map((e) =>
        e.id === editingId ? savedExpense : e
      );
    } else {
      savedExpense = {
        ...payload,
        id: generateId('exp'),
        createdAt: now,
        updatedAt: now,
      };
      updatedExpenses = [savedExpense, ...data.expenses];
    }

    const next = { ...data, expenses: updatedExpenses };
    void persistData(next);

    const sorted = [...updatedExpenses].sort((a, b) =>
      b.date.localeCompare(a.date)
    );
    const serialNo =
      sorted.findIndex((e) => e.id === savedExpense.id) + 1 || 1;
    setPostUpdateToast({
      expense: savedExpense,
      serialNo,
      actionLabel: editingId ? 'Expense updated' : 'Expense recorded',
    });
  };

  const handleDeleteExpense = (id: string) => {
    const next = {
      ...data,
      expenses: data.expenses.filter((e) => e.id !== id),
    };
    void persistData(next);
  };

  const handleConfirmDiversion = (amount: number, reason: string, toHeadId: BudgetHeadId) => {
    if (!divertTarget) return;
    const { headId, fromYear } = divertTarget;
    const carryForward = headId === toHeadId;
    if (carryForward && fromYear === 5) return;
    if (!Number.isSafeInteger(amount) || amount <= 0 ||
        amount > summary.cells[headId][fromYear].remaining) return;
    const diversion: FundDiversion = {
      id: generateId('div'),
      headId,
      toHeadId,
      fromYear,
      toYear: carryForward ? (fromYear + 1) as ProjectYear : fromYear,
      amount,
      reason,
      createdAt: new Date().toISOString(),
    };
    const next = {
      ...data,
      diversions: [diversion, ...data.diversions],
    };
    void persistData(next);
    setDivertTarget(null);
  };

  const handleDeleteDiversion = (id: string) => {
    if (
      !window.confirm(
        'Revert this fund diversion? Effective allocations will recalculate immediately.'
      )
    ) {
      return;
    }
    const next = {
      ...data,
      diversions: data.diversions.filter((d) => d.id !== id),
    };
    void persistData(next);
  };

  const handleAddRelease = (rel: Omit<GrantRelease, 'id'>) => {
    const next = {
      ...data,
      releases: [...data.releases, { ...rel, id: generateId('rel') }],
    };
    void persistData(next);
  };

  const handleDeleteRelease = (id: string) => {
    const next = {
      ...data,
      releases: data.releases.filter((r) => r.id !== id),
    };
    void persistData(next);
  };

  const handleReturnUnspent = (payload: {
    fromYear: 1 | 2 | 3 | 4;
    date: string;
    ref: string;
    amount: number;
    remarks?: string;
    carryForwardToNextYear: boolean;
  }) => {
    const now = new Date().toISOString();
    const newReturn: GrantReturn = {
      id: generateId('ret'),
      fromYear: payload.fromYear,
      date: payload.date,
      ref: payload.ref,
      amount: payload.amount,
      remarks: payload.remarks ?? '',
    };

    const newDiversions: FundDiversion[] = [];
    if (payload.carryForwardToNextYear) {
      const toYear = (payload.fromYear + 1) as 2 | 3 | 4 | 5;
      for (const head of BUDGET_HEADS) {
        const remaining = summary.cells[head.id][payload.fromYear].remaining;
        if (remaining > 0) {
          newDiversions.push({
            id: generateId('div'),
            headId: head.id,
            fromYear: payload.fromYear,
            toYear,
            amount: remaining,
            reason: `Unspent Year ${payload.fromYear} balance returned to Ministry of Electronics and Information Technology and carried forward to Year ${toYear} for combined release`,
            createdAt: now,
          });
        }
      }
    }

    const next: C2SProjectData = {
      ...data,
      returns: [...(data.returns ?? []), newReturn],
      diversions: [...newDiversions, ...data.diversions],
    };
    void persistData(next);
  };

  const handleDeleteReturn = (id: string) => {
    const next = {
      ...data,
      returns: (data.returns ?? []).filter((r) => r.id !== id),
    };
    void persistData(next);
  };

  const handleSaveSettings = (settings: ProjectSettings) => {
    void persistData({ ...data, settings });
  };

  const handleActiveYearChange = (year: ProjectYear) => {
    void persistData({
      ...data,
      settings: { ...data.settings, activeYear: year },
    });
  };

  const content = (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="w-full px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                Chips to Startup Expense Tracker
              </h1>
              <span
                className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200"
                title="Base Sanctioned Outlay ₹65.19 lakh + Additional Manpower Approval ₹4.35 lakh = ₹69.54 lakh"
              >
                Ministry of Electronics and Information Technology Grant ₹65.19 lakh + ₹4.35 lakh
              </span>
            </div>
            <p className="text-xs text-slate-600">
              {displayText(data.settings.labName)}<br />Chief Investigator:{' '}
              <strong className="font-semibold text-slate-800">
                {displayText(data.settings.principalInvestigator)}
              </strong>{' '}
              • Co-Investigator:{' '}
              <strong className="font-semibold text-slate-800">
                {displayText(data.settings.coInvestigator)}
              </strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Sync Mode Pill */}
            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                isFirebaseConfigured
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
              title={
                isFirebaseConfigured
                  ? 'Synchronized with Firebase Firestore'
                  : 'Firebase settings are missing. Saving in browser storage.'
              }
            >
              {isFirebaseConfigured ? (
                <Cloud className="w-3 h-3" />
              ) : (
                <HardDrive className="w-3 h-3" />
              )}
              {saving
                ? 'Saving...'
                : isFirebaseConfigured
                ? 'Cloud Synchronization'
                : 'Local Mode'}
            </div>

            {/* Active Year Selector */}
            <div className="inline-flex max-w-full items-center border border-slate-300 rounded-md bg-white overflow-hidden">
              <span className="px-2 py-1 text-[11px] font-semibold text-slate-500 bg-slate-50 border-r border-slate-300">
                Active
              </span>
              <select
                value={data.settings.activeYear}
                onChange={(e) =>
                  handleActiveYearChange(Number(e.target.value) as ProjectYear)
                }
                className="min-w-0 px-2 py-1 text-xs font-semibold text-slate-800 bg-white focus:outline-none"
              >
                {PROJECT_YEARS.map((y) => (
                  <option key={y} value={y}>
                    Year {y} ({displayText(data.settings.financialYears[y])})
                  </option>
                ))}
              </select>
            </div>

            {/* Currency Toggle: INR vs Lakhs */}
            <button
              type="button"
              onClick={() => setShowLakhs((v) => !v)}
              className="px-2.5 py-1 text-xs font-semibold border border-slate-300 rounded-md bg-white text-slate-800 hover:bg-slate-50"
              title="Toggle currency display between Indian rupees and lakhs"
            >
              Unit: {showLakhs ? 'Lakhs' : 'Indian rupees'}
            </button>

            {/* Settings and Backup */}
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold border border-slate-300 rounded-md bg-white text-slate-800 hover:bg-slate-50"
            >
              <Settings className="w-3.5 h-3.5" />
              Settings
            </button>

            {isFirebaseConfigured && user && (
              <button
                type="button"
                onClick={() => auth?.signOut()}
                title={`Signed in as ${user.email}`}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold border border-slate-300 rounded-md bg-white text-slate-700 hover:bg-slate-50"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main 20:80 Two-Panel Workspace */}
      <main className="w-full px-4 sm:px-6 py-5 flex-1">
        {!dataLoaded && isFirebaseConfigured ? (
          <div className="py-12 text-center text-sm text-slate-500">
            Loading grant ledger from Firestore...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-[clamp(12rem,18vw,15rem)_minmax(0,1fr)] gap-5 items-start">
            {/* Left Panel (20%): Navigation Menu */}
            <aside className="bg-white border border-slate-200 rounded-lg shadow-xs p-2 md:sticky md:top-20">
              <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Menu
              </div>
              <nav className="space-y-1">
                {DASHBOARD_MENU_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeMenu === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveMenu(item.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-md transition-colors text-left ${
                        isActive
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-white' : 'text-slate-500'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </aside>

            {/* Right Panel (80%): Active Section Details */}
            <div className="min-w-0 space-y-5">
              {activeMenu === 'fund_status' && (
                <SummaryCards
                  summary={summary}
                  settings={data.settings}
                  showLakhs={showLakhs}
                />
              )}

              {activeMenu === 'releases' && (
                <ReleasesPanel
                  releases={data.releases}
                  returns={data.returns ?? []}
                  summary={summary}
                  settings={data.settings}
                  showLakhs={showLakhs}
                  onUpdate={(row) => {
                    if ('fromYear' in row) {
                      void persistData({ ...data, returns: data.returns.map(r => r.id === row.id ? row : r) });
                    } else {
                      void persistData({ ...data, releases: data.releases.map(r => r.id === row.id ? row : r) });
                    }
                  }}
                  onAddRelease={handleAddRelease}
                  onDeleteRelease={handleDeleteRelease}
                  onReturnUnspent={handleReturnUnspent}
                  onDeleteReturn={handleDeleteReturn}
                />
              )}

              {activeMenu === 'matrix' && (
                <BudgetMatrix
                  summary={summary}
                  settings={data.settings}
                  diversions={data.diversions}
                  showLakhs={showLakhs}
                  onOpenDivert={(headId, fromYear, maxAmount) =>
                    setDivertTarget({ headId, fromYear, maxAmount })
                  }
                  onDeleteDiversion={handleDeleteDiversion}
                />
              )}

              {activeMenu === 'expenses' && (
                <ExpenseSection
                  expenses={data.expenses}
                  summary={summary}
                  settings={data.settings}
                  showLakhs={showLakhs}
                  onSaveExpense={handleSaveExpense}
                  onDeleteExpense={handleDeleteExpense}
                  onPrintVoucher={(exp, serialNo) =>
                    exportExpenseVoucherPDF(data, exp, serialNo)
                  }
                />
              )}

              {activeMenu === 'reports' && <ReportsBar data={data} />}
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      {divertTarget && (
        <DivertModal
          headId={divertTarget.headId}
          fromYear={divertTarget.fromYear}
          maxAmount={divertTarget.maxAmount}
          financialYears={data.settings.financialYears}
          onClose={() => setDivertTarget(null)}
          onConfirm={handleConfirmDiversion}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          data={data}
          onClose={() => setSettingsOpen(false)}
          onSaveSettings={handleSaveSettings}
          onImportData={(imported) => void persistData(imported)}
        />
      )}

      {/* Post-Update Toast with Quick PDF Buttons */}
      {postUpdateToast && (
        <div className="fixed bottom-4 right-4 z-40 max-w-md bg-slate-900 text-white rounded-lg shadow-xl border border-slate-700 p-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
              <div>
                <div className="text-xs font-bold">
                  {postUpdateToast.actionLabel}
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5">
                  {postUpdateToast.expense.partyName} —{' '}
                  {postUpdateToast.expense.purpose}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPostUpdateToast(null)}
              className="text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                exportExpenseVoucherPDF(
                  data,
                  postUpdateToast.expense,
                  postUpdateToast.serialNo
                )
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-white text-slate-900 rounded hover:bg-slate-100"
            >
              <FileText className="w-3 h-3" />
              Download Expense Voucher
            </button>
            <button
              type="button"
              onClick={() => {
                const date = postUpdateToast.expense.date;
                const year = Number(date.slice(0,4)) - (Number(date.slice(5,7)) < 4 ? 1 : 0);
                report(accounts(data, year), 'SOE').save('SOE_PMEC_' + fy(year) + '_Ledger_Draft.pdf');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-emerald-600 text-white rounded hover:bg-emerald-500"
            >
              <FileText className="w-3 h-3" />
              Download Updated Statement of Expenditure
            </button>
          </div>
        </div>
      )}
    </div>
  );

  if (isFirebaseConfigured) {
    return (
      <AuthGate user={user} loading={authLoading}>
        {content}
      </AuthGate>
    );
  }

  return content;
}
