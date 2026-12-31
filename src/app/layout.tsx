import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'C2S Expense Tracker — EDCSD Lab, PMEC Berhampur',
  description:
    'MeitY Chips to Startup (C2S) Grant & Expense Tracker for EDCSD Lab, PMEC Berhampur (PI: Dr. Raghunandan Swain, Co-CI: Dr. Dinesh Kumar Dash)',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
