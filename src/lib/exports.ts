import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BUDGET_HEADS, PROJECT_YEARS } from '@/lib/constants';
import { computeBudgetMatrix, getHeadName } from '@/lib/budget-engine';
import { formatDateDisplay, formatPDFINR } from '@/lib/format';
import { C2SProjectData, Expense } from '@/types/c2s';

function getLastAutoTableY(doc: jsPDF, fallback: number): number {
  const withTable = doc as unknown as { lastAutoTable?: { finalY?: number } };
  return withTable.lastAutoTable?.finalY ?? fallback;
}

export function exportBudgetMatrixPDF(data: C2SProjectData): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const matrix = computeBudgetMatrix(data);
  const { settings } = data;

  // Official Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('FIVE-YEAR BUDGET MATRIX', 14, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(
    `${settings.labName} — ${settings.projectTitle}`,
    14,
    21
  );
  doc.text(
    `Chief Investigator: ${settings.principalInvestigator}  |  Co-CI: ${settings.coInvestigator}  |  Sanction Ref: ${settings.sanctionOrderNo}  |  Generated: ${formatDateDisplay(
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
    const adjustment = ht.divertedIn === ht.divertedOut ? '' : `\nEff: ${formatPDFINR(ht.effectiveAllocation)}`;
    const totalCell = `${sanctLabel}${adjustment}\n${formatPDFINR(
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
      head: [['Date', 'From', 'To', 'Amount', 'Reason / Remark']],
      body: data.diversions.map((d) => [
        formatDateDisplay(d.createdAt.slice(0, 10)),
        `${getHeadName(d.headId)} (Y${d.fromYear})`,
        `${getHeadName(d.toHeadId ?? d.headId)} (Y${d.toYear})`,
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
    doc.text('Note: No fund diversions recorded.', 14, nextY);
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
  doc.text('Chief Investigator (CI)', 14, nextY + 5);
  doc.text(settings.principalInvestigator, 14, nextY + 10);

  doc.text('______________________________', 210, nextY);
  doc.text('Accounts Officer / Registrar', 210, nextY + 5);
  doc.text(settings.institution, 210, nextY + 10);

  doc.save(`C2S_Matrix_${settings.institution.replace(/\s+/g, '_')}.pdf`);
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
  doc.text(`CI: ${settings.principalInvestigator}  |  Co-CI: ${settings.coInvestigator}`, 105, 29, {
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
  doc.text('Signature of CI', 14, sigY + 5);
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
    ['Date', 'From Head', 'From Year', 'To Head', 'To Year', 'Amount (INR)', 'Reason']
      .map(escapeCSV)
      .join(',')
  );
  data.diversions.forEach((d) => {
    lines.push(
      [
        d.createdAt.slice(0, 10),
        getHeadName(d.headId),
        `Year ${d.fromYear}`,
        getHeadName(d.toHeadId ?? d.headId),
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
