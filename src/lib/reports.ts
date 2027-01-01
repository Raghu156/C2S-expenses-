import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { C2SProjectData } from '@/types/c2s';

export const periods = [2023, 2024, 2025, 2026, 2027, 2028];
export const fy = (y: number) => y + '-' + String(y + 1).slice(-2);
const money = (n: number) => n.toLocaleString('en-IN');
const date = (s: string) => s.split('-').reverse().join('/');
const approval = 'EE-9/2/2021-R&D-E';
const title = 'Hardware Implementation of face recognition system for criminal identification using FPGA and ASIC';
const scheme = '4197 - Capacity Building and Skill Development';
const heads = ['capital_equipment','consumable_stores','manpower','travel_training','contingencies','overheads','duty_on_import'];
const labels = ['Capital Equipment','Consumable Stores','Manpower','Travel & Training','Contingencies','Overheads','Duty on Import'];

export function accounts(data: C2SProjectData, year: number) {
  const start = year === 2023 ? '2023-07-25' : year + '-04-01';
  const end = (year + 1) + '-03-31';
  const during = (r: {date: string}) => r.date >= start && r.date <= end;
  const sum = (rows: {amount: number}[]) => rows.reduce((a,r) => a+r.amount,0);
  const prior = (rows: {date:string;amount:number}[]) => sum(rows.filter(r=>r.date<start));
  const opening = prior(data.releases)-prior(data.expenses)-prior(data.returns);
  const grants = data.releases.filter(during);
  const refunds = data.returns.filter(during);
  const expenses = data.expenses.filter(during);
  const amounts = heads.map(h => sum(expenses.filter(e=>e.headId===h)));
  const received = sum(grants), spent = sum(expenses), refunded = sum(refunds);
  const available = opening + received;
  return {year,start,end,opening,grants,refunds,amounts,received,spent,refunded,available,
    balance: available-spent, ci:data.settings.principalInvestigator};
}

type Accounts = ReturnType<typeof accounts>;
// Fixed historical figures from the supplied PMEC SOE and GFR 12-A.
export function suppliedAccounts(): Accounts {
  return {
    year:2023, start:'2023-07-25', end:'2024-03-31', opening:0,
    grants:[{id:'2023-24',trancheLabel:'MeitY',sanctionOrderRef:approval,date:'2023-07-25',amount:1344700}],
    refunds:[], amounts:[219730,5430,289710,121060,24894,13300,0],
    received:1344700, spent:674124, refunded:670576, available:1344700,
    balance:670576, ci:'Dr. Raghunandan Swain'
  };
}

export function report(a: Accounts, kind: 'UC'|'SOE', reference = false) {
  const doc = new jsPDF();
  const {year,opening,received,available,spent,balance,amounts,refunded} = a;
  const text = (s:string,x:number,y:number,size=10,bold=false,center=false,width=174) => {
    doc.setFont(kind==='UC'?'helvetica':'times',bold?'bold':'normal').setFontSize(size);
    const lines = doc.splitTextToSize(s,width);
    doc.text(lines,x,y,{align:center?'center':'left'});
    return y+lines.length*size*0.41;
  };
  const center = (s:string,y:number,size=11) => text(s,105,y,size,true,true);
  const footer = () => center('DRAFT   /   FOR VERIFICATION AND SIGNATURE     -     FY '+fy(year),289,8);
  const sign = (y:number) => {
    ['CHIEF INVESTIGATOR','FINANCE OFFICER','PRINCIPAL'].forEach((role,i)=>{
      const x=45+i*60;
      doc.line(x-24,y,x+24,y);
      text(role,x,y+5,8,true,true);
    });
    text(a.ci,45,y+10,8,false,true,58);
  };
  const table = (y:number,head: Parameters<typeof autoTable>[1]['head'],body:string[][],size=9) => {
    autoTable(doc,{startY:y,head,body,theme:'grid',margin:{left:16,right:16},
      styles:{font:kind==='UC'?'helvetica':'times',fontSize:size,halign:'center',valign:'middle',
        cellPadding:1.7,lineWidth:0.18,lineColor:60,textColor:15},
      headStyles:{fillColor:255,textColor:10,fontStyle:'bold'},showHead:'everyPage'});
    return (doc as jsPDF & {lastAutoTable:{finalY:number}}).lastAutoTable.finalY;
  };
  const refund = 'Unspent balance refunded: Rs. '+money(refunded)+
    (reference?' /-    Transaction ID: C032434436819':a.refunds.length?'    Ref: '+a.refunds.map(r=>r.ref).join(', '):'');
  if(kind==='SOE'){
    center('PARALA MAHARAJA ENGINEERING COLLEGE, SITALAPALLI',25,14);
    text('Approval No.: '+approval,18,39,11,true);
    text('Project Sponsored By: MeitY',18,46,11);
    text('Name of Chief Investigator: '+a.ci,18,53,11);
    text('Project Title: '+title,18,60,11);
    center('STATEMENT OF ACCOUNTS FOR THE PERIOD FROM '+date(a.start)+' TO '+date(a.end),81,11);
    const count=amounts[6]?7:6;
    const cols=labels.slice(0,count);
    let y=table(89,[[opening?'Available (A)':'Receipt (A)',{content:'Payments (B)',colSpan:count+1},'Balance'],
      ['',...cols,'Total Expenditure','A-B'],Array(count+3).fill('Rs.')],
      [[available,...amounts.slice(0,count),spent,balance].map(money)],count===7?7:8)+10;
    if(opening) y=text('Opening balance Rs. '+money(opening)+' + receipts Rs. '+money(received)+' = Rs. '+money(available),18,y)+3;
    y=text(refund,18,y,10,true)+3;
    if(balance!==refunded)y=text('Balance after refunds: Rs. '+money(balance-refunded),18,y)+3;
    y=text('Certified that the account in respect of the funds given by the MeitY Govt. of India have been test checked.',18,y+5,11)+4;
    y=text('Certified that the expenditure from the grant has been audited by this office and it is certified by the Parala Maharaja Engineering College, Sitalapalli, that the grant has been utilized for the purpose for which it was sanctioned.',18,y,11);
    text('To,\nThe Funding Agency through the Chief Investigator\nThe Chief Investigator\nFile Copy',18,y+10,11);
    sign(Math.max(254,y+50));
    footer();
    return doc;
  }
  const header=()=>{
    text('GENERAL FINANCIAL RULES 2017',18,15,10,true);
    text('Ministry of Finance   /   Department of Expenditure',18,20,8);
    text('GFR 12-A',171,16,11,true);
  };
  header();
  center('GFR 12 - A',32,15);
  center('[See Rule 238 (1)]',38,9);
  center('FORM OF UTILIZATION CERTIFICATE',49);
  center('FOR AUTONOMOUS BODIES OF THE GRANTEE ORGANIZATION',55);
  center('UTILIZATION CERTIFICATE FOR THE YEAR '+fy(year),66,10);
  center('GRANTS-IN-AID / SALARIES / CREATION OF CAPITAL ASSETS',72,9);
  text('1.   Name of the scheme: '+scheme,18,82);
  text('2.   Whether recurring or non-recurring grants: Recurring',18,88);
  text('3.   Grants position at the beginning of the financial year',18,94);
  text('(i)    Cash in hand/bank: '+(opening?money(opening):'NIL')+'\n(ii)   Unadjusted advances: '+(reference?'NIL':'________')+'\n(iii)  Total: '+(opening?money(opening):'NIL'),25,100);
  text('4.   Details of grants received, expenditure incurred and closing balances (Actuals in Rs.)',18,117,9,true);
  const nil=reference?'NIL':'______';
  let y=table(121,[['Unspent balance of previous years','Interest earned','Interest deposited back to Govt.',{content:'Grant received during the year',colSpan:3},'Total available funds (1+2-3+4)','Expenditure incurred','Closing balance (5-6)'],
    ['1','2','3',{content:'4',colSpan:3},'5','6','7'],['','','','Sanction No.','Date','Amount','','','']],
    [[opening?money(opening):'NIL',nil,nil,a.grants.length?approval:'-',a.grants.map(g=>date(g.date)).join('\n')||'-',a.grants.map(g=>money(g.amount)).join('\n')||'0',money(available),money(spent),money(balance)]],7.6)+8;
  text('Component-wise utilization of grants (Rs.)',18,y,9,true);
  const capital=amounts[0]+amounts[6],salary=amounts[2];
  y=table(y+4,[['Grant-in-aid - General','Grant-in-aid - Salary','Grant-in-aid - Creation of capital assets','Total']],
    [[spent-capital-salary,salary,capital,spent].map(money)],8.5)+8;
  y=text('Details of grants position at the end of the year\n(i)    Cash in hand/bank: '+money(balance)+'\n(ii)   Unadjusted advances: '+nil+'\n(iii)  Total before refund: '+money(balance),18,y,9)+2;
  y=text(refund+'    Balance after refund: Rs. '+money(balance-refunded),18,y,8);
  if(!reference) y=text('Verify interest, advances and sanction details. Calculations assume zero interest and advances.',18,y+2,8);
  sign(Math.max(261,y+15));
  footer();
  doc.addPage();
  header();
  y=text('Certified that I have satisfied myself that the conditions on which grants were sanctioned have been duly fulfilled/are being fulfilled and that I have exercised following checks to see that the money has been actually utilized for the purpose for which it was sanctioned:',18,35,10)+4;
  const checks=[
    'The main accounts and other subsidiary accounts and registers (including assets registers) are maintained as prescribed in the relevant Act/Rules/Standing instructions (mention the Act/Rules) and have been duly audited by designated auditors. The figures depicted above tally with the audited figures mentioned in financial statements/accounts.',
    'There exist internal controls for safeguarding public funds/assets, watching outcomes and achievements of physical targets against the financial inputs, ensuring quality in asset creation etc. & the periodic evaluation of internal controls is exercised to ensure their effectiveness.',
    'To the best of our knowledge and belief, no transactions have been entered that are in violation of relevant Act/Rules/standing instructions and scheme guidelines.',
    'The responsibilities among the key functionaries for execution of the scheme have been assigned in clear terms and are not general in nature.',
    'The benefits were extended to the intended beneficiaries and only such areas/districts were covered where the scheme was intended to operate.',
    'The expenditure on various components of the scheme was in the proportions authorized as per the scheme guidelines and terms and conditions of the grants-in-aid.',
    'It has been ensured that the physical and financial performance under 4197 has been according to the requirements, as prescribed in the guidelines issued by Govt. of India and the performance/targets achieved statement for the year to which the utilization of the fund resulted in outcomes given at Annexure - I duly enclosed.',
    'The utilization of the fund resulted in outcomes given at Annexure - II duly enclosed (to be formulated by the Ministry/Department concerned as per their requirements/specifications).',
    'Details of various schemes executed by the agency through grants-in-aid received from the same Ministry or from other Ministries is enclosed at Annexure - II (to be formulated by the Ministry/Department concerned as per their requirements/specifications).'
  ];
  checks.forEach((check,i)=>{
    text('('+['i','ii','iii','iv','v','vi','vii','viii','ix'][i]+')',18,y,9);
    y=text(check,28,y,9.5,false,false,164)+3;
  });
  text('Date: __________________     Place: PMEC, Berhampur',18,y+5);
  sign(Math.max(246,y+30));
  text('(Strike out inapplicable terms)',18,275,8);
  footer();
  return doc;
}
