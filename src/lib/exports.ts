import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BUDGET_HEADS, PROJECT_YEARS } from '@/lib/constants';
import { computeBudgetMatrix, getHeadName } from '@/lib/budget-engine';
import { formatDateDisplay, formatPDFINR } from '@/lib/format';
import { C2SProjectData, Expense, ProjectYear } from '@/types/c2s';

function getLastAutoTableY(doc: jsPDF, fallback: number): number {
  const withTable = doc as unknown as { lastAutoTable?: { finalY?: number } };
  return withTable.lastAutoTable?.finalY ?? fallback;
}

export function exportStatementOfExpenditurePDF(data: C2SProjectData): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const matrix = computeBudgetMatrix(data);
  const { settings } = data;

  // Official Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('STATEMENT OF EXPENDITURE (SoE)', 14, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(
    `${settings.labName} — ${settings.projectTitle}`,
    14,
    21
  );
  doc.text(
    `Principal Investigator: ${settings.principalInvestigator}  |  Co-CI: ${settings.coInvestigator}  |  Sanction Ref: ${settings.sanctionOrderNo}  |  Generated: ${formatDateDisplay(
      new Date().toISOString().slice(0, 10)
    )}`,
    14,
    26
  );

  // Summary strip
  doc.setFontSize(9);
  const returnedNote =
    matrix.totalReturned > 0
      ? ` (Returned: ${formatPDFINR(matrix.totalReturned)})`
      : '';
  doc.text(
    `Total Sanctioned: ${formatPDFINR(matrix.grandTotal.sanctioned)} (${formatPDFINR(
      matrix.grandTotal.baseSanctioned
    )} + ${formatPDFINR(
      matrix.grandTotal.additionalSanctioned
    )} Addl. Manpower)   |   Net Released: ${formatPDFINR(
      matrix.totalReleased
    )}${returnedNote}   |   Total Expenditure: ${formatPDFINR(
      matrix.grandTotal.spent
    )}   |   Remaining Outlay: ${formatPDFINR(matrix.grandTotal.remaining)}`,
    14,
    32
  );

  const headRow1 = [
    'Budget Head',
    ...PROJECT_YEARS.map(
      (y) => `Year ${y}\n(${settings.financialYears[y]})\nEff. / Spent / Bal`
    ),
    '5-Year Total\nSanct. / Spent / Bal',
  ];

  const bodyRows = BUDGET_HEADS.map((head) => {
    const rowCells = PROJECT_YEARS.map((y) => {
      const c = matrix.cells[head.id][y];
      return `${formatPDFINR(c.effectiveAllocation)}\n${formatPDFINR(
        c.spent
      )}\n${formatPDFINR(c.remaining)}`;
    });
    const ht = matrix.headTotals[head.id];
    const sanctLabel =
      ht.additionalSanctioned > 0
        ? `${formatPDFINR(ht.sanctioned)} + ${formatPDFINR(ht.additionalSanctioned)}`
        : formatPDFINR(ht.sanctioned);
    const totalCell = `${sanctLabel}\n${formatPDFINR(
      ht.spent
    )}\n${formatPDFINR(ht.remaining)}`;
    return [`${head.code}. ${head.name}`, ...rowCells, totalCell];
  });

  const grandRow = [
    'GRAND TOTAL',
    ...PROJECT_YEARS.map((y) => {
      const yt = matrix.yearTotals[y];
      return `${formatPDFINR(yt.effectiveAllocation)}\n${formatPDFINR(
        yt.spent
      )}\n${formatPDFINR(yt.remaining)}`;
    }),
    `${formatPDFINR(matrix.grandTotal.baseSanctioned)} + ${formatPDFINR(
      matrix.grandTotal.additionalSanctioned
    )}\n${formatPDFINR(
      matrix.grandTotal.spent
    )}\n${formatPDFINR(matrix.grandTotal.remaining)}`,
  ];

  autoTable(doc, {
    startY: 36,
    head: [headRow1],
    body: [...bodyRows, grandRow],
    theme: 'grid',
    styles: {
      fontSize: 7.5,
      cellPadding: 2.2,
      valign: 'middle',
      lineColor: [180, 188, 198],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center',
    },
    columnStyles: {
      0: { cellWidth: 42, fontStyle: 'bold', halign: 'left' },
      1: { halign: 'right' },
      2: { halign: 'right' },
      3: { halign: 'right' },
      4: { halign: 'right' },
      5: { halign: 'right' },
      6: { halign: 'right', fontStyle: 'bold' },
    },
    didParseCell: (hookData) => {
      if (hookData.row.index === bodyRows.length) {
        hookData.cell.styles.fillColor = [241, 245, 249];
        hookData.cell.styles.fontStyle = 'bold';
      }
    },
  });

  let nextY = getLastAutoTableY(doc, 140) + 7;

  // Fund Diversion Footnotes
  if (data.diversions.length > 0) {
    if (nextY > 170) {
      doc.addPage();
      nextY = 18;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('Fund Diversion / Carry-Forward Footnotes:', 14, nextY);
    nextY += 4;

    autoTable(doc, {
      startY: nextY,
      head: [['Date', 'Budget Head', 'Carry-Forward', 'Amount', 'Reason / Remark']],
      body: data.diversions.map((d) => [
        formatDateDisplay(d.createdAt.slice(0, 10)),
        getHeadName(d.headId),
        `Year ${d.fromYear} -> Year ${d.toYear}`,
        formatPDFINR(d.amount),
        d.reason,
      ]),
      theme: 'striped',
      styles: { fontSize: 7.5, cellPadding: 1.8 },
      headStyles: { fillColor: [51, 65, 85], textColor: 255 },
    });
    nextY = getLastAutoTableY(doc, nextY + 20) + 12;
  } else {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    doc.text('Note: No inter-year fund diversions recorded.', 14, nextY);
    nextY += 14;
  }

  // Signature block
  if (nextY > 180) {
    doc.addPage();
    nextY = 30;
  }
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('______________________________', 14, nextY);
  doc.text('Principal Investigator (PI)', 14, nextY + 5);
  doc.text(settings.principalInvestigator, 14, nextY + 10);

  doc.text('______________________________', 210, nextY);
  doc.text('Accounts Officer / Registrar', 210, nextY + 5);
  doc.text(settings.institution, 210, nextY + 10);

  doc.save(`C2S_SoE_${settings.institution.replace(/\s+/g, '_')}.pdf`);
}

export function exportUtilizationCertificatePDF(
  data: C2SProjectData,
  selectedYear: ProjectYear
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const matrix = computeBudgetMatrix(data);
  const { settings } = data;
  const fyLabel = settings.financialYears[selectedYear];

  // Calculate cumulative figures up to selectedYear
  let priorAllocatedOrReleased = 0;
  let priorSpent = 0;
  for (const y of PROJECT_YEARS) {
    if (y < selectedYear) {
      priorSpent += matrix.yearTotals[y].spent;
      priorAllocatedOrReleased += matrix.yearTotals[y].effectiveAllocation;
    }
  }
  const openingBalance = Math.max(0, priorAllocatedOrReleased - priorSpent);
  const yearSpent = matrix.yearTotals[selectedYear].spent;
  const yearSanctioned = matrix.yearTotals[selectedYear].effectiveAllocation;
  const totalReleased = matrix.totalReleased;
  const cumulativeSpentThroughYear = priorSpent + yearSpent;
  const closingUnspent = totalReleased - cumulativeSpentThroughYear;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('GFR 12-A (DRAFT)', 105, 16, { align: 'center' });
  doc.setFontSize(11);
  doc.text('FORM OF UTILIZATION CERTIFICATE', 105, 22, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(
    `For Autonomous Bodies / Grantee Institutions — MeitY C2S Programme`,
    105,
    27,
    { align: 'center' }
  );

  doc.setLineWidth(0.3);
  doc.line(14, 31, 196, 31);

  doc.setFontSize(9.5);
  doc.text(`Project Title: ${settings.projectTitle}`, 14, 38);
  doc.text(`Implementing Lab & Institution: ${settings.labName}`, 14, 44);
  doc.text(`Principal Investigator: ${settings.principalInvestigator}  |  Co-CI: ${settings.coInvestigator}`, 14, 50);
  doc.text(`Sanction Order Reference: ${settings.sanctionOrderNo}`, 14, 56);
  doc.text(
    `Assessment Period: Project Year ${selectedYear} (FY ${fyLabel})`,
    14,
    62
  );

  autoTable(doc, {
    startY: 68,
    head: [['Particulars', 'Amount (INR)']],
    body: [
      [
        `1. Sanctioned / Effective Allocation for Year ${selectedYear} (${fyLabel})`,
        formatPDFINR(yearSanctioned),
      ],
      [
        `2. Prior Years Carry-Forward / Opening Unspent Balance (Est.)`,
        formatPDFINR(openingBalance),
      ],
      [
        `3. Total Grant Released by MeitY to Date (All Tranches)`,
        formatPDFINR(totalReleased),
      ],
      [
        `4. Expenditure Incurred in Year ${selectedYear} (${fyLabel})`,
        formatPDFINR(yearSpent),
      ],
      [
        `5. Cumulative Expenditure Incurred Through Year ${selectedYear}`,
        formatPDFINR(cumulativeSpentThroughYear),
      ],
      [
        `6. Closing Unspent Balance (Total Released - Cumulative Spent)`,
        formatPDFINR(closingUnspent),
      ],
    ],
    theme: 'grid',
    styles: { fontSize: 9.5, cellPadding: 3 },
    headStyles: { fillColor: [15, 23, 42], textColor: 255 },
    columnStyles: {
      0: { cellWidth: 132 },
      1: { cellWidth: 50, halign: 'right', fontStyle: 'bold' },
    },
  });

  const tableY = getLastAutoTableY(doc, 130) + 8;

  // Head-wise breakdown for the selected year
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(
    `Head-wise Expenditure Summary — Year ${selectedYear} (${fyLabel})`,
    14,
    tableY
  );

  autoTable(doc, {
    startY: tableY + 3,
    head: [['Budget Head', 'Effective Allocation', 'Spent', 'Balance']],
    body: [
      ...BUDGET_HEADS.map((h) => {
        const c = matrix.cells[h.id][selectedYear];
        return [
          `${h.code}. ${h.name}`,
          formatPDFINR(c.effectiveAllocation),
          formatPDFINR(c.spent),
          formatPDFINR(c.remaining),
        ];
      }),
      [
        'TOTAL',
        formatPDFINR(matrix.yearTotals[selectedYear].effectiveAllocation),
        formatPDFINR(matrix.yearTotals[selectedYear].spent),
        formatPDFINR(matrix.yearTotals[selectedYear].remaining),
      ],
    ],
    theme: 'grid',
    styles: { fontSize: 8.5, cellPadding: 2.2 },
    headStyles: { fillColor: [51, 65, 85], textColor: 255 },
    columnStyles: {
      1: { halign: 'right' },
      2: { halign: 'right' },
      3: { halign: 'right' },
    },
  });

  const certY = getLastAutoTableY(doc, 210) + 10;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const certText =
    `Certified that out of ${formatPDFINR(totalReleased)} of grants-in-aid released under the C2S Programme, ` +
    `a sum of ${formatPDFINR(yearSpent)} has been utilized during Year ${selectedYear} (FY ${fyLabel}) ` +
    `for the purpose for which it was sanctioned, and the balance of ${formatPDFINR(closingUnspent)} ` +
    `remains unutilized at the end of the period.`;
  const lines = doc.splitTextToSize(certText, 182);
  doc.text(lines, 14, certY);

  const sigY = certY + lines.length * 4.5 + 18;
  doc.setFontSize(9);
  doc.text('___________________________', 14, sigY);
  doc.text('Principal Investigator (PI)', 14, sigY + 5);
  doc.text(settings.principalInvestigator, 14, sigY + 10);

  doc.text('___________________________', 135, sigY);
  doc.text('Accounts Officer / Finance Officer', 135, sigY + 5);
  doc.text(settings.institution, 135, sigY + 10);

  doc.save(`C2S_UC_Draft_Year${selectedYear}_${fyLabel}.pdf`);
}

export function exportExpenseVoucherPDF(
  data: C2SProjectData,
  expense: Expense,
  serialNo: number
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const { settings } = data;
  const fyLabel = settings.financialYears[expense.year];

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('EXPENSE VOUCHER / PAYMENT RECORD', 105, 18, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`${settings.labName} — ${settings.projectTitle}`, 105, 24, {
    align: 'center',
  });
  doc.text(`PI: ${settings.principalInvestigator}  |  Co-CI: ${settings.coInvestigator}`, 105, 29, {
    align: 'center',
  });

  doc.line(14, 34, 196, 34);

  autoTable(doc, {
    startY: 40,
    head: [['Voucher Field', 'Details']],
    body: [
      ['Voucher / Sl. No.', `#${serialNo} (${expense.id})`],
      ['Transaction Date', formatDateDisplay(expense.date)],
      ['Project Year & FY', `Year ${expense.year} (${fyLabel})`],
      ['Budget Head', getHeadName(expense.headId)],
      ['Payee Type', expense.partyType],
      ['Vendor / Beneficiary Name', expense.partyName],
      ['Purpose / Description', expense.purpose],
      ['Amount (INR)', formatPDFINR(expense.amount)],
      ['Bill / Receipt Reference', expense.receiptRef || '—'],
      ['Remarks', expense.remarks || '—'],
    ],
    theme: 'grid',
    styles: { fontSize: 10, cellPadding: 3.5 },
    headStyles: { fillColor: [15, 23, 42], textColor: 255 },
    columnStyles: {
      0: { cellWidth: 62, fontStyle: 'bold', fillColor: [248, 250, 252] },
      1: { cellWidth: 120 },
    },
  });

  const sigY = getLastAutoTableY(doc, 150) + 25;
  doc.setFontSize(9.5);
  doc.text('___________________________', 14, sigY);
  doc.text('Signature of PI', 14, sigY + 5);
  doc.text(settings.principalInvestigator, 14, sigY + 10);

  doc.text('___________________________', 135, sigY);
  doc.text('Verified by Accounts', 135, sigY + 5);
  doc.text(settings.institution, 135, sigY + 10);

  doc.save(`C2S_Voucher_${serialNo}_${expense.date}.pdf`);
}

function escapeCSV(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportLedgerCSV(
  data: C2SProjectData,
  expensesToExport: Expense[]
): void {
  const lines: string[] = [];
  lines.push(
    [
      'Sl. No.',
      'Date',
      'Type',
      'Vendor / Beneficiary',
      'Purpose / Detail',
      'Budget Head',
      'Project Year',
      'Financial Year',
      'Amount (INR)',
      'Bill / Receipt Ref',
      'Remarks',
    ]
      .map(escapeCSV)
      .join(',')
  );

  expensesToExport.forEach((exp, idx) => {
    lines.push(
      [
        idx + 1,
        exp.date,
        exp.partyType,
        exp.partyName,
        exp.purpose,
        getHeadName(exp.headId),
        `Year ${exp.year}`,
        data.settings.financialYears[exp.year],
        exp.amount,
        exp.receiptRef,
        exp.remarks ?? '',
      ]
        .map(escapeCSV)
        .join(',')
    );
  });

  lines.push('');
  lines.push('FUND DIVERSION AUDIT LOG');
  lines.push(
    ['Date', 'Budget Head', 'From Year', 'To Year', 'Amount (INR)', 'Reason']
      .map(escapeCSV)
      .join(',')
  );
  data.diversions.forEach((d) => {
    lines.push(
      [
        d.createdAt.slice(0, 10),
        getHeadName(d.headId),
        `Year ${d.fromYear}`,
        `Year ${d.toYear}`,
        d.amount,
        d.reason,
      ]
        .map(escapeCSV)
        .join(',')
    );
  });

  const blob = new Blob([lines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `C2S_Expense_Ledger_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportBackupJSON(data: C2SProjectData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `C2S_EDCSD_Backup_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
