export function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  const isNegative = rounded < 0;
  const abs = Math.abs(rounded);
  const formatted = abs.toLocaleString('en-IN');
  return `${isNegative ? '-' : ''}₹${formatted}`;
}

export function formatLakhs(amount: number): string {
  const lakhs = amount / 100000;
  return `${lakhs.toFixed(4)} L`;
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
