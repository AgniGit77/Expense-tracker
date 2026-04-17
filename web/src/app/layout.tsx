import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Expense Tracker — Smart Expense Management',
  description:
    'Track your income, expenses, and budgets with a premium expense management dashboard. Visualize your spending patterns and stay on top of your finances.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light">
      <body>{children}</body>
    </html>
  );
}
