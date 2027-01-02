export function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  const isNegative = rounded < 0;
  const abs = Math.abs(rounded);
  const formatted = abs.toLocaleString('en-IN');
  return `${isNegative ? '-' : ''}₹${formatted}`;
}

export function formatLakhs(amount: number): string {
  const lakhs = amount / 100000;
  return `${lakhs.toFixed(4)} lakh`;
}

export function formatCurrency(amount: number, showLakhs: boolean): string {
  return showLakhs ? formatLakhs(amount) : formatINR(amount);
}

export function formatPDFINR(amount: number): string {
  const rounded = Math.round(amount);
  const isNegative = rounded < 0;
  const abs = Math.abs(rounded);
  const formatted = abs.toLocaleString('en-IN');
  return `${isNegative ? '-' : ''}Rs. ${formatted}`;
}

export function formatDateDisplay(isoDate: string): string {
  if (!isoDate) return '—';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

// Expand familiar wording for display without modifying stored records.
export function displayReference(value = ''): string {
  return /^(Cash book |Vr\. |FY |NIELIT, |CDAC, )/i.test(value)
    ? displayText(value)
    : value;
}

export function displayText(value = ''): string {
  if (/^https?:\/\//i.test(value)) return value;
  return value
    .replace(/\bTA[/-]DA\b/g, 'Travel Allowance and Daily Allowance')
    .replace(/\bGST\b/g, 'Goods and Services Tax')
    .replace(/\bJRF\b/g, 'Junior Research Fellow')
    .replace(/\bPCB\b/g, 'Printed Circuit Board')
    .replace(/\bAI\b/g, 'Artificial Intelligence')
    .replace(/\bIIT\b/g, 'Indian Institute of Technology')
    .replace(/\bSSD\b/g, 'Solid State Drive')
    .replace(/\bRAM\b/g, 'Random Access Memory')
    .replace(/\bGB\b/g, 'Gigabytes')
    .replace(/\bHDMI\b/g, 'High Definition Multimedia Interface')
    .replace(/^(?:Ms|Mr|Mrs)\. /, '')
    .replace(/\bC2S\b/g, 'Chips to Startup')
    .replace(/\bMeitY\b/g, 'Ministry of Electronics and Information Technology')
    .replace(/\b1st Release/g, 'First Release')
    .replace(/\b2nd Release/g, 'Second Release')
    .replace(/\bNIELIT\b/g, 'National Institute of Electronics and Information Technology')
    .replace(/\bCDAC\b/g, 'Centre for Development of Advanced Computing')
    .replace(/\bEngg\b/g, 'Engineering')
    .replace(/\bY(\d)\b/g, 'Year $1')
    .replace(/ & /g, ' and ')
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
