import type { Expense, GrantRelease, GrantReturn } from '@/types/c2s';

export const cashBookReleases: GrantRelease[] = [
  ['2025-06-18', 908032, 12],
  ['2025-08-28', 908032, 12],
  ['2026-06-04', 604481, 18],
  ['2026-09-04', 604481, 18],
].map(([date, amount, page]) => ({
  id: `cb-receipt-${date}`,
  date: String(date),
  amount: Number(amount),
  trancheLabel: `Cash book opening balance ${date}`,
  sanctionOrderRef: `Cash book p. ${page}`,
  remarks: page === 18 ? 'Assumed separate receipt. Confirm against bank statement.' : 'Included in total received on page 12.',
}));

export const cashBookReturns: GrantReturn[] = [
  { id: 'ret-y2', fromYear: 1, date: '2025-03-18', amount: 25063,
    ref: 'Cash book p. 10, CDAC Bangalore', remarks: 'Day overwritten in source. Verify date.' },
  { id: 'ret-y3', fromYear: 2, date: '2026-03-13', amount: 164963,
    ref: 'Cash book p. 16, S-070' },
];

const R = 'Ms. Rashmita Karna';
const S = 'Ms. Sasmita Padhy';
const D = 'Dr. Raghunandan Swain';
const P = 'C2S PMEC Account';
const M = 'manpower';
const T = 'travel_training';
const C = 'contingencies';
const L = 'consumable_stores';
const E = 'capital_equipment';

// Page, voucher (or row for unnumbered payments), date, party, INR, head, purpose.
type Row = [number, string, string, string, number, Expense['headId'], string];
const rows: Row[] = [
  [9,'row 1','2024-12-17',D,600,C,'Lunch and refreshments'],
  [9,'row 2','2024-12-17',D,700,C,'Flex printing'],
  [9,'row 3','2024-12-17',P,5700,'overheads','Institute overhead for FY 2023-24'],
  [9,'row 4','2024-12-27',D,3498,C,'16 GB DDR4 RAM'],
  [9,'row 5','2024-12-27',D,5000,T,'ICSDP 2024 registration'],
  [10,'row 1','2025-01-24',R,37000,M,'January 2025 stipend'],
  [10,'row 2','2025-01-24','Mr. Pradeep Kumar Mohanty',17419,M,'January 2025 stipend'],
  [10,'row 3','2025-03-05',R,5000,C,'MNDCS 2025 registration'],
  [10,'row 4','2025-03-05',R,37000,M,'January 2025 stipend (month repeated in cash book)'],
  [10,'row 5','2025-03-05',R,3210,T,'IEP Bengaluru travel and accommodation'],
  [11,'row 1','2025-03-21',R,37000,M,'February 2025 stipend'],
  [11,'row 2','2025-03-21',P,37000,M,'March 2025 salary'],
  [12,'S-047','2025-07-01',R,37000,M,'May 2025 stipend'],
  [12,'S-046','2025-07-01',R,37000,M,'April 2025 stipend'],
  [12,'S-048','2025-07-25',R,37000,M,'June 2025 stipend'],
  [12,'S-049','2025-08-08',R,37000,M,'July 2025 stipend'],
  [12,'S-050A','2025-08-08','Dr. D.C. Panda',2000,C,'Conducting JRF interview'],
  [12,'S-050B','2025-08-08',R,280,C,'JRF interview refreshments'],
  [12,'S-051','2025-08-25',D,1300,C,'DSC renewal'],
  [12,'S-052A','2025-09-09',R,37000,M,'August 2025 stipend'],
  [13,'S-052B','2025-09-09',S,37000,M,'August 2025 stipend'],
  [13,'S-053','2025-09-11',D,18167,T,'SEMICON 2025 travel and accommodation'],
  [13,'S-054A','2025-10-13',R,37000,M,'September 2025 stipend'],
  [13,'S-054B','2025-10-13',S,37000,M,'September 2025 stipend'],
  [13,'S-055A','2025-11-04',R,37000,M,'October 2025 stipend'],
  [13,'S-055B','2025-11-05',S,37000,M,'October 2025 stipend'],
  [13,'S-056A','2025-11-06',R,14954,T,'IEP at PES 2025 TA/DA'],
  [13,'S-056B','2025-11-06',S,14101,T,'IEP at PES 2025 TA/DA'],
  [14,'S-058','2025-12-09',D,3029,C,'Stationery'],
  [14,'S-057A','2025-12-09',R,28645,M,'November 2025 stipend'],
  [14,'S-057B','2025-12-09',S,37000,M,'November 2025 stipend'],
  [14,'S-059','2025-12-23','Ajit Computers and Service',9200,C,'SSD'],
  [14,'S-060A','2026-01-29',R,37000,M,'December 2025 stipend'],
  [14,'S-060B','2026-01-29',S,37000,M,'December 2025 stipend'],
  [14,'S-061','2026-01-29',R,8535,T,'IEP at IIIT Delhi TA/DA'],
  [14,'S-062A','2026-02-12',R,37000,M,'January 2026 stipend'],
  [15,'S-062B','2026-02-12',S,37000,M,'January 2026 stipend'],
  [15,'S-063A','2026-02-18','CoreEL Technologies Pvt Ltd',753292,E,'Xilinx FPGA board'],
  [15,'S-063B','2026-02-18',P,12988,E,'GST on FPGA board'],
  [15,'S-064A','2026-03-10',R,5000,T,'AIMLCPS 2026 registration'],
  [15,'S-064B','2026-03-10',S,5000,T,'AIMLCPS 2026 registration'],
  [15,'S-065A','2026-03-10',R,37000,M,'February 2026 stipend'],
  [15,'S-065B','2026-03-10',S,37000,M,'February 2026 stipend'],
  [15,'S-066A','2026-03-10',R,18404,T,'IEP at CIT Bangalore TA/DA'],
  [16,'S-066B','2026-03-10',S,18483,T,'IEP at CIT Bangalore TA/DA'],
  [16,'S-067','2026-03-10',D,10723,C,'IEEE professional membership'],
  [16,'S-068','2026-03-11','Apstronics Technologies Pvt Ltd',7000,C,'PCB design'],
  [16,'S-069','2026-03-11',P,17000,'overheads','Second year C2S project implementation'],
  [16,'S-071A','2026-03-25',P,33740,M,'JRF stipend transfer'],
  [16,'S-071B','2026-03-25',P,40260,M,'JRF stipend transfer'],
  [18,'S-072A','2026-06-04',R,42000,M,'April 2026 stipend'],
  [18,'S-072B','2026-06-04',S,37000,M,'April 2026 stipend'],
  [18,'S-073A','2026-07-07',R,42000,M,'May 2026 stipend'],
  [18,'S-073B','2026-07-07',S,34613,M,'May 2026 stipend'],
  [18,'S-074B','2026-07-07',S,37000,M,'June 2026 stipend'],
  [18,'S-074A','2026-07-07',R,42000,M,'June 2026 stipend'],
  [18,'S-075','2026-07-08',D,36081,T,'IEP at SVNIT Surat TA/DA'],
  [18,'S-076','2026-07-08',S,500,C,'Cartridge'],
  [19,'S-077','2026-07-29',R,6260,T,'IEP at IIT (ISM) Dhanbad TA/DA'],
  [19,'S-078A','2026-08-12',R,42000,M,'July 2026 stipend'],
  [19,'S-078B','2026-08-12',S,34613,M,'July 2026 stipend'],
  [19,'S-079','2026-08-12',D,12581,T,'DIR-V Symposium at IIT Madras TA/DA'],
  [19,'S-080A','2026-09-09',R,42000,M,'August 2026 stipend'],
  [19,'S-080B','2026-09-09',S,31032,M,'August 2026 stipend'],
  [19,'S-081A','2026-10-01','Dr. D.K. Dash',35513,T,'SEMICON India 2026 TA/DA'],
  [19,'S-081B','2026-10-01',R,11983,T,'SEMICON India 2026 TA/DA'],
  [20,'S-081C','2026-10-01',S,6801,T,'SEMICON India 2026 TA/DA'],
  [20,'S-082A','2026-10-09',R,42000,M,'September 2026 stipend'],
  [20,'S-082B','2026-10-09',S,37000,M,'September 2026 stipend'],
  [20,'S-083A','2026-10-10','TIF Labs Pvt Ltd',62116,L,'Jetson Nano, Raspberry Pi power supply, active cooler, HDMI cable and capture card'],
  [20,'S-083B','2026-10-10',D,2596,L,'ESP32-S3 and ESP32 development modules'],
  [20,'S-083C','2026-10-10',D,927,L,'Raspberry Pi camera module'],
  [20,'S-084','2026-10-21',D,6219,T,'Edge AI Hackathon 2026 TA/DA'],
  [21,'S-085','2026-10-28',D,2599,L,'BioAmp EXG module'],
  [21,'S-086','2026-11-10','CoreEL Technologies Pvt Ltd',67968,C,'Xilinx Alveo programming cable'],
  [21,'S-087','2026-11-10','MACFOS Limited',21813,L,'Raspberry Pi 5 module, power supply and active cooler'],
  [21,'S-088','2026-11-10',R,42000,M,'October 2026 stipend'],
  [21,'S-089A','2026-12-10',R,42000,M,'November 2026 stipend'],
  [21,'S-089B','2026-12-10',S,32226,M,'October 2026 stipend'],
  [21,'S-090','2026-12-10',D,848,C,'Project electrodes'],
];

export const cashBookExpenses: Expense[] = rows.map(
  ([page, ref, date, partyName, amount, headId, purpose]) => ({
    id: `cb-${page}-${ref.replace(' ', '-')}`,
    date, partyName, amount, headId, purpose,
    partyType: /^(Ms|Mr|Dr)\./.test(partyName) ? 'Beneficiary' : 'Vendor',
    year: page <= 11 ? 1 : page <= 16 ? 2 : 3,
    receiptRef: `Cash book p. ${page}, ${ref}` +
      (page === 9 && ref === 'row 4' ? ', S-036' :
       page === 10 && ref === 'row 3' ? ', S-039' : ''),
    createdAt: date + 'T00:00:00.000Z',
    updatedAt: date + 'T00:00:00.000Z',
  })
);
