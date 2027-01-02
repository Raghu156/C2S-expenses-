const fs=require('fs')
const lab='Electronic Device, Circuit and System Design Laboratory, Parala Maharaja Engineering College, Berhampur'
const ministry='Ministry of Electronics and Information Technology'
const words={
'EDCSD Lab, PMEC Berhampur':lab,'C2S Expense Tracker':'Chips to Startup Expense Tracker','MeitY Chips to Startup (C2S)':'Chips to Startup','MeitY C2S':'Chips to Startup','Co-CI:':'Co-Investigator:',' CI:':' Chief Investigator:','Dr. ':'Doctor ','CI credentials':'Chief Investigator credentials','CI UID':'Chief Investigator user identifier','UID:':'User identifier:',
'FY {':'Financial Year {','Sanct. / Spent / Bal':'Sanctioned / Spent / Balance','Sanct:':'Sanctioned:','Eff:':'Effective Allocation:','Bal:':'Balance:',"'Y' +":"'Year ' +",'Y{':'Year {','Y${':'Year ${','(Addl. Manpower)':'(Additional Manpower)','65.19L':'65.19 lakh','4.35L':'4.35 lakh','69.54L':'69.54 lakh','Synced with':'Synchronized with','Cloud Sync':'Cloud Synchronization','Firebase env not configured — saving in browser localStorage':'Firebase settings are missing. Saving in browser storage.','exact INR and Lakhs':'Indian rupees and lakhs','Lakhs (L)':'Lakhs','₹ INR':'Indian rupees','Exact Indian rupees':'Indian rupees','Download Updated SoE PDF':'Download Updated Statement of Expenditure','Expense Voucher PDF':'Expense Voucher','Max:':'Maximum:', 'bill ref...':'bill reference...', '>Sl.<':'>Serial Number<','Student / Staff TA-DA':'Student or Staff Travel and Daily Allowances','M.Tech / B.Tech Student':'Engineering Student','FPGA Development Board / Conference TA-DA':'Development Board or Conference Travel','e.g.,':'For example,','Bill / Receipt No. or URL':'Bill or Receipt Number or Web Address','Cheque/PFMS ref or audit note':'Payment reference or audit note','PFMS / Refund Ref':'Public Financial Management System Refund Reference','PFMS / Challan No.':'Refund reference or challan number','Bank Ref':'Bank Reference','MeitY/PFMS Ref':'Sanction order or bank reference','Sanction / Ref':'Sanction Reference','(Y\' + row.fromYear':"(Year ' + row.fromYear",'1st Release':'First Release','2nd Release':'Second Release','PFMS / MeitY Refund':'Public Financial Management System Refund','MeitY':ministry,
'supplied SOE':'supplied Statement of Expenditure','5-Year Budget Matrix PDF':'Download Five-Year Budget Matrix','for UC and SOE':'for both reports','SOE Draft PDF':'Download Draft Statement of Expenditure','GFR 12-A UC Draft PDF':'Download Draft Utilization Certificate (General Financial Rules Form 12-A)','Export Ledger CSV':'Export Ledger as Comma-Separated Values','JSON Backup &amp; Restore':'Backup and Restore','Download JSON Backup':'Download Backup','Restore from JSON':'Restore from Backup','&amp;':'and',' & ':' and ',
' L`':' lakh`'
}
for(const file of [...fs.readdirSync('src/components').map(x=>'src/components/'+x),'src/app/layout.tsx','src/lib/format.ts']){
let s=fs.readFileSync(file,'utf8')
for(const [a,b] of Object.entries(words))s=s.replaceAll(a,b)
if(file.endsWith('Dashboard.tsx'))s=s.replace('className="flex items-center gap-2">\n              <h1','className="flex flex-wrap items-center gap-2">\n              <h1').replace('{data.settings.labName}',"{displayText(data.settings.labName)}").replace('{data.settings.principalInvestigator}', '{displayText(data.settings.principalInvestigator)}').replace('{data.settings.coInvestigator}', '{displayText(data.settings.coInvestigator)}').replace(' • Chief Investigator:', '<br />Chief Investigator:')
if(file.endsWith('ExpenseSection.tsx')) for(const v of ['partyName','receiptRef','purpose'])s=s.replaceAll('{exp.'+v+'}', '{displayText(exp.'+v+')}').replaceAll('href={displayText(exp.receiptRef)}','href={exp.receiptRef}')
if(s.includes('displayText('))s=s.replace("'use client';","'use client';\n\nimport { displayText } from '@/lib/format';")
fs.writeFileSync(file,s)
}
fs.appendFileSync('src/lib/format.ts',String.raw`
// Expand familiar wording for display without modifying stored records.
export function displayText(value: string): string {
  return value
    .replace(/\bEDCSD Lab\b/g, 'Electronic Device, Circuit and System Design Laboratory')
    .replace(/\bPMEC\b/g, 'Parala Maharaja Engineering College')
    .replace(/\bDr\. /g, 'Doctor ')
    .replace(/\bPvt\.? Ltd\.?/gi, 'Private Limited')
    .replace(/\bLtd\./g, 'Limited')
    .replace(/\bp\. /g, 'page ')
    .replace(/\bVr\. /g, 'Voucher ')
    .replace(/\bFY /g, 'Financial Year ')
    .replace(/\bFPGA\b/g, 'Field Programmable Gate Array');
}
`)
