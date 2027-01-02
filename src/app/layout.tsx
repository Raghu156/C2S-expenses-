import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Chips to Startup Expense Tracker — Electronic Device, Circuit and System Design Laboratory, Parala Maharaja Engineering College, Berhampur',
  description:
    'Chips to Startup Grant and Expense Tracker for Electronic Device, Circuit and System Design Laboratory, Parala Maharaja Engineering College, Berhampur (CI: Doctor Raghunandan Swain, Co-Investigator: Doctor Dinesh Kumar Dash)',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Browser extensions can add attributes to both elements before hydration.
    <html suppressHydrationWarning lang="en">
      <body suppressHydrationWarning className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
