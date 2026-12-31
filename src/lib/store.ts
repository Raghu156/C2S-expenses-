import { doc, getDoc, setDoc } from 'firebase/firestore';
import { INITIAL_PROJECT_DATA } from '@/lib/constants';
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
  return {
    settings: {
      ...INITIAL_PROJECT_DATA.settings,
      ...(partial.settings ?? {}),
      financialYears: {
        ...INITIAL_PROJECT_DATA.settings.financialYears,
        ...(partial.settings?.financialYears ?? {}),
      },
    },
    releases: Array.isArray(partial.releases)
      ? partial.releases
      : INITIAL_PROJECT_DATA.releases,
    returns: Array.isArray(partial.returns) ? partial.returns : [],
    diversions: Array.isArray(partial.diversions) ? partial.diversions : [],
    expenses: Array.isArray(partial.expenses) ? partial.expenses : [],
  };
}
