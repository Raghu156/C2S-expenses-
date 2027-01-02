export type ProjectYear = 1 | 2 | 3 | 4 | 5;

export type BudgetHeadId =
  | 'capital_equipment'
  | 'consumable_stores'
  | 'duty_on_import'
  | 'manpower'
  | 'travel_training'
  | 'contingencies'
  | 'overheads';

export interface BudgetHeadDefinition {
  id: BudgetHeadId;
  code: string;
  name: string;
  sanctioned: Record<ProjectYear, number>;
  additionalSanctioned?: Record<ProjectYear, number>;
}

export type PartyType = 'Vendor' | 'Beneficiary';

export interface Expense {
  id: string;
  date: string; // YYYY-MM-DD
  partyName: string;
  partyType: PartyType;
  purpose: string;
  headId: BudgetHeadId;
  year: ProjectYear;
  amount: number; // Exact integer Rupees (INR)
  receiptRef: string; // Bill/Receipt number, URL, or storage ref
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FundDiversion {
  id: string;
  headId: BudgetHeadId;
  toHeadId?: BudgetHeadId; // Earlier carry-forwards use the source head.
  fromYear: ProjectYear;
  toYear: ProjectYear;
  amount: number; // Exact integer Rupees (INR)
  reason: string;
  createdAt: string;
}

export interface GrantRelease {
  id: string;
  trancheLabel: string;
  sanctionOrderRef: string;
  date: string; // YYYY-MM-DD
  amount: number; // Exact integer Rupees (INR)
  remarks?: string;
}

export interface GrantReturn {
  id: string;
  fromYear: 1 | 2 | 3 | 4;
  date: string; // YYYY-MM-DD
  ref: string; // PFMS / Challan / Refund Ref
  amount: number; // Exact integer Rupees (INR)
  remarks?: string;
}

export interface ProjectSettings {
  projectTitle: string;
  institution: string;
  labName: string;
  principalInvestigator: string;
  coInvestigator: string;
  sanctionOrderNo: string;
  activeYear: ProjectYear;
  financialYears: Record<ProjectYear, string>;
}

export interface C2SProjectData {
  sanctionsThrough090?: boolean;
  cashBookThrough20261210?: boolean;
  settings: ProjectSettings;
  releases: GrantRelease[];
  returns: GrantReturn[];
  diversions: FundDiversion[];
  expenses: Expense[];
}

export interface MatrixCell {
  headId: BudgetHeadId;
  year: ProjectYear;
  sanctioned: number;
  additionalSanctioned: number;
  divertedIn: number;
  divertedOut: number;
  effectiveAllocation: number;
  spent: number;
  remaining: number;
  utilizationPct: number;
}
