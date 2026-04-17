'use client';

import { useState } from 'react';
import {
  Moon, Sun, Download, Trash2, Info, IndianRupee,
  DollarSign, Euro, PoundSterling,
} from 'lucide-react';

const currencies = [
  { code: 'INR', symbol: '₹', icon: IndianRupee, name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', icon: DollarSign, name: 'US Dollar' },
  { code: 'EUR', symbol: '€', icon: Euro, name: 'Euro' },
  { code: 'GBP', symbol: '£', icon: PoundSterling, name: 'British Pound' },
];

export default function SettingsPage() {
  const [darkMode, setDarkMode] = useState(true);
  const [selectedCurrency, setSelectedCurrency] = useState('INR');
  const [exporting, setExporting] = useState(false);

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.setAttribute('data-theme', next ? '' : 'light');
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await fetch('/api/transactions');
      const transactions = await res.json();

      if (transactions.length === 0) {
        alert('No transactions to export.');
        return;
      }

      const headers = ['Date', 'Type', 'Category', 'Amount', 'Note'];
      const rows = transactions.map((t: { date: string; type: string; category: string; amount: number; note: string }) => [
        new Date(t.date).toLocaleDateString(),
        t.type,
        t.category,
        t.amount,
        t.note || '',
      ]);

      const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `expense-tracker-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setExporting(false);
    }
  };

  const handleClearData = async () => {
    if (!confirm('Are you sure you want to delete ALL transactions and budgets? This cannot be undone.')) return;
    if (!confirm('This is PERMANENT. Type "yes" in the next prompt to confirm.')) return;

    try {
      const res = await fetch('/api/transactions');
      const transactions = await res.json();
      for (const t of transactions) {
        await fetch(`/api/transactions/${t.id}`, { method: 'DELETE' });
      }

      const budgetRes = await fetch('/api/budgets');
      const budgets = await budgetRes.json();
      for (const b of budgets) {
        await fetch(`/api/budgets/${b.id}`, { method: 'DELETE' });
      }

      alert('All data has been cleared.');
    } catch (err) {
      console.error('Clear data failed:', err);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h2>Settings</h2>
          <p className="page-header-subtitle">Manage your preferences</p>
        </div>
      </div>

      {/* Appearance */}
      <div className="settings-group">
        <div className="settings-group-title">Appearance</div>
        <div className="settings-item">
          <div className="settings-item-info">
            <div className="settings-item-icon">
              {darkMode ? <Moon size={18} /> : <Sun size={18} />}
            </div>
            <div>
              <div className="settings-item-label">Dark Mode</div>
              <div className="settings-item-desc">Switch between dark and light themes</div>
            </div>
          </div>
          <input
            type="checkbox"
            className="toggle-switch"
            checked={darkMode}
            onChange={toggleTheme}
          />
        </div>
      </div>

      {/* Currency */}
      <div className="settings-group">
        <div className="settings-group-title">Currency</div>
        {currencies.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.code}
              className="settings-item"
              style={{ cursor: 'pointer' }}
              onClick={() => setSelectedCurrency(c.code)}
            >
              <div className="settings-item-info">
                <div className="settings-item-icon">
                  <Icon size={18} />
                </div>
                <div>
                  <div className="settings-item-label">{c.name}</div>
                  <div className="settings-item-desc">{c.code} ({c.symbol})</div>
                </div>
              </div>
              <div style={{
                width: '20px', height: '20px', borderRadius: '50%',
                border: `2px solid ${selectedCurrency === c.code ? 'var(--accent-primary)' : 'var(--border-color)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {selectedCurrency === c.code && (
                  <div style={{
                    width: '10px', height: '10px', borderRadius: '50%',
                    background: 'var(--accent-primary)',
                  }} />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Data */}
      <div className="settings-group">
        <div className="settings-group-title">Data</div>
        <div className="settings-item" style={{ cursor: 'pointer' }} onClick={handleExport}>
          <div className="settings-item-info">
            <div className="settings-item-icon">
              <Download size={18} />
            </div>
            <div>
              <div className="settings-item-label">{exporting ? 'Exporting...' : 'Export as CSV'}</div>
              <div className="settings-item-desc">Download all your transactions as a CSV file</div>
            </div>
          </div>
        </div>
        <div className="settings-item" style={{ cursor: 'pointer' }} onClick={handleClearData}>
          <div className="settings-item-info">
            <div className="settings-item-icon" style={{ color: 'var(--color-expense)' }}>
              <Trash2 size={18} />
            </div>
            <div>
              <div className="settings-item-label" style={{ color: 'var(--color-expense)' }}>Clear All Data</div>
              <div className="settings-item-desc">Permanently delete all transactions and budgets</div>
            </div>
          </div>
        </div>
      </div>

      {/* About */}
      <div className="settings-group">
        <div className="settings-group-title">About</div>
        <div className="settings-item">
          <div className="settings-item-info">
            <div className="settings-item-icon">
              <Info size={18} />
            </div>
            <div>
              <div className="settings-item-label">Expense Tracker</div>
              <div className="settings-item-desc">Version 1.0.0 — Built with Next.js & Prisma</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
