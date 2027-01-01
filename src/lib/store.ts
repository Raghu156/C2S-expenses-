import { doc, getDoc, setDoc } from 'firebase/firestore';
import { INITIAL_PROJECT_DATA } from '@/lib/constants';
import { cashBookExpenses, cashBookReleases, cashBookReturns } from './cash-book';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { C2SProjectData } from '@/types/c2s';

const LOCAL_STORAGE_KEY = 'c2s_edcsd_pmec_project_v3';
const FIRESTORE_COLLECTION = 'c2s_projects';
const FIRESTORE_DOC_ID = 'edcsd_pmec_c2s';

export function loadLocalProjectData(): C2SProjectData {
  if (typeof window === 'undefined') return INITIAL_PROJECT_DATA;
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify(INITIAL_PROJECT_DATA)
      );
      return INITIAL_PROJECT_DATA;
    }
    const parsed = JSON.parse(raw) as Partial<C2SProjectData>;
    return normalizeProjectData(parsed);
  } catch {
    return INITIAL_PROJECT_DATA;
  }
}

export function saveLocalProjectData(data: C2SProjectData): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
}

export async function loadFirestoreProjectData(): Promise<C2SProjectData> {
  if (!isFirebaseConfigured || !db) {
    return loadLocalProjectData();
  }
  const ref = doc(db, FIRESTORE_COLLECTION, FIRESTORE_DOC_ID);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, INITIAL_PROJECT_DATA);
    return INITIAL_PROJECT_DATA;
  }
  return normalizeProjectData(snap.data() as Partial<C2SProjectData>);
}

export async function saveFirestoreProjectData(
  data: C2SProjectData
): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    saveLocalProjectData(data);
    return;
  }
  const ref = doc(db, FIRESTORE_COLLECTION, FIRESTORE_DOC_ID);
  await setDoc(ref, data);
}

export function normalizeProjectData(
  partial: Partial<C2SProjectData>
): C2SProjectData {
  // Expand initials before matching saved transactions against the cash book.
  function expandName<T extends object>(record: T): T {
    const result = { ...record };
    for (const key in result) {
      const value = result[key];
      if (typeof value === 'string' && key !== 'id') {
        result[key] = value.replace(/\bR\.?[ \t]*N\.?[ \t]+Swain\b/gi, 'Raghunandan Swain') as T[typeof key];
      }
    }
    return result;
  }
  if (partial.settings) partial = { ...partial, settings: expandName(partial.settings) };
  const labels = partial.settings?.financialYears;
  const legacy = labels?.[1] === '2023-24' && labels[2] === '2024-25';
  function regroup<T extends number>(year: T): T {
    return (legacy ? Math.max(1, year - 1) : year) as T;
  }
  const expenses = Array.isArray(partial.expenses) ? partial.expenses.map(expandName) : [];
  const returns = Array.isArray(partial.returns) ? partial.returns.map(expandName) : [];
  // Only upgrade the previous seeded ledger. Preserve subsequent edits and deletions.
  const upgrade = !partial.cashBookThrough20261210 &&
    Array.isArray(partial.expenses) &&
    partial.expenses.some(e => e.id === 'exp-y2-vr-29');
  function merge<T extends { id: string; date: string; amount: number }>(
    saved: T[], incoming: T[]
  ): T[] {
    if (!upgrade) return saved;
    return saved.concat(incoming.filter(row => !saved.some(old =>
      old.id === row.id || (old.date === row.date && old.amount === row.amount &&
        (!('partyName' in row) || ('partyName' in old && old.partyName === row.partyName)))
    )));
  }
  return {
    cashBookThrough20261210: !!(upgrade || partial.cashBookThrough20261210),
    settings: {
      ...INITIAL_PROJECT_DATA.settings,
      ...(partial.settings ?? {}),
      activeYear: partial.settings?.activeYear
        ? regroup(partial.settings.activeYear)
        : INITIAL_PROJECT_DATA.settings.activeYear,
      financialYears: {
        ...INITIAL_PROJECT_DATA.settings.financialYears,
        ...(!legacy && labels),
      },
    },
    releases: Array.isArray(partial.releases)
      ? merge(partial.releases.map(expandName).map(r =>
          legacy && r.id === 'rel-2' && r.remarks ===
            'Combined Year 2 grant release including Y1 unspent return (08-08-2024)'
            ? { ...r, remarks: INITIAL_PROJECT_DATA.releases[1].remarks }
            : r
        ), cashBookReleases)
      : INITIAL_PROJECT_DATA.releases,
    returns: merge(returns.map(r => ({ ...r, fromYear: regroup(r.fromYear) })), cashBookReturns),
    diversions: Array.isArray(partial.diversions) ? partial.diversions.map(expandName) : [],
    expenses: merge(expenses.map(e => ({
      ...e,
      year: regroup(e.year),
      ...(legacy && e.receiptRef?.startsWith('Y2 Vr.') && e.id.startsWith('exp-y2-')
        ? { receiptRef: e.receiptRef.replace('Y2 Vr.', 'FY 2024-25 Vr.') }
        : {}),
    })), cashBookExpenses),
  };
}
