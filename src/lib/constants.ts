import {
  BudgetHeadDefinition,
  C2SProjectData,
  GrantRelease,
  ProjectSettings,
  ProjectYear,
} from '@/types/c2s';

export const PROJECT_YEARS: ProjectYear[] = [1, 2, 3, 4, 5];

export const TOTAL_SANCTIONED_OUTLAY = 6519000;
export const FIRST_RELEASE_AMOUNT = 1921000;
export const SUBSEQUENT_RELEASES_CAP = 4598000;

export const BUDGET_HEADS: BudgetHeadDefinition[] = [
  {
    id: 'capital_equipment',
    code: '1',
    name: 'Capital Equipment',
    sanctioned: { 1: 800000, 2: 700000, 3: 0, 4: 0, 5: 0 },
  },
  {
    id: 'consumable_stores',
    code: '2',
    name: 'Consumable Stores',
    sanctioned: { 1: 40000, 2: 40000, 3: 40000, 4: 40000, 5: 40000 },
  },
  {
    id: 'duty_on_import',
    code: '3',
    name: 'Duty on Import',
    sanctioned: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  },
  {
    id: 'manpower',
    code: '4',
    name: 'Manpower',
    sanctioned: { 1: 612000, 2: 612000, 3: 660000, 4: 660000, 5: 660000 },
  },
  {
    id: 'travel_training',
    code: '5',
    name: 'Travel & Training',
    sanctioned: { 1: 300000, 2: 200000, 3: 100000, 4: 100000, 5: 100000 },
  },
  {
    id: 'contingencies',
    code: '6',
    name: 'Contingencies',
    sanctioned: { 1: 150000, 2: 150000, 3: 151000, 4: 151000, 5: 150000 },
  },
  {
    id: 'overheads',
    code: '7',
    name: 'Overheads, if any',
    sanctioned: { 1: 19000, 2: 17000, 3: 9000, 4: 9000, 5: 9000 },
  },
];

export const DEFAULT_SETTINGS: ProjectSettings = {
  projectTitle: 'Chips to Startup (C2S) Programme — MeitY',
  institution: 'PMEC Berhampur',
  labName: 'EDCSD Lab, PMEC Berhampur',
  principalInvestigator: 'Dr. Raghunandan Swain',
  sanctionOrderNo: 'MeitY/C2S/PMEC-Berhampur',
  activeYear: 1,
  financialYears: {
    1: '2023-24',
    2: '2024-25',
    3: '2025-26',
    4: '2026-27',
    5: '2027-28',
  },
};

export const DEFAULT_RELEASES: GrantRelease[] = [
  {
    id: 'rel-1',
    trancheLabel: '1st Release (Initiation)',
    sanctionOrderRef: 'MeitY C2S Sanction Tranche-I',
    date: '2024-03-15',
    amount: FIRST_RELEASE_AMOUNT,
    remarks: 'Initial Year 1 grant release as per MeitY sanction order',
  },
];

export const INITIAL_PROJECT_DATA: C2SProjectData = {
  settings: DEFAULT_SETTINGS,
  releases: DEFAULT_RELEASES,
  diversions: [],
  expenses: [],
};
