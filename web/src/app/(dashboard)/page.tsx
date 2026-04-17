'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  TrendingUp, TrendingDown, Wallet, ArrowRight, Plus,
  Utensils, Car, ShoppingBag, Zap, Film, HeartPulse,
  BookOpen, Plane, Briefcase, Laptop, Gift, MoreHorizontal,
  Receipt,
} from 'lucide-react';
import { formatCurrency, formatDateShort, getCurrentMonth, getMonthName } from '@/lib/utils';
import { getCategoryById } from '@/lib/categories';
import TransactionForm from '@/components/TransactionForm';
import Link from 'next/link';

const iconMap: Record<string, React.ComponentType<{ size?: number }>> = {
  Utensils, Car, ShoppingBag, Zap, Film, HeartPulse,
  BookOpen, Plane, Briefcase, Laptop, TrendingUp: TrendingUp, Gift, MoreHorizontal,
};

interface Transaction {
  id: string;
  type: string;
  amount: number;
  category: string;
  note: string | null;
  date: string;
}

interface Stats {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  transactionCount: number;
  categoryBreakdown: { category: string; amount: number; count: number }[];
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  const currentMonth = getCurrentMonth();

  const loadData = useCallback(async () => {
    try {
      const [statsRes, txRes] = await Promise.all([
        fetch(`/api/stats?month=${currentMonth}`),
        fetch(`/api/transactions?month=${currentMonth}&limit=8`),
      ]);
      const statsData = await statsRes.json();
      const txData = await txRes.json();
      setStats(statsData);
      setRecentTransactions(txData);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, [currentMonth]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div className="animate-fade-in" style={{ padding: '60px 0', textAlign: 'center' }}>
        <div style={{ color: 'var(--text-secondary)', fontSize: '16px' }}>Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p className="page-header-subtitle">{getMonthName(currentMonth)}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={18} />
          Add Transaction
        </button>
      </div>

      {/* Balance Card */}
      <div className="balance-card" style={{ marginBottom: '32px' }}>
        <div className="balance-card-label">Total Balance</div>
        <div className="balance-card-amount">
          {formatCurrency(stats?.balance ?? 0)}
        </div>
        <div className="balance-card-row">
          <div className="balance-card-item">
            <div className="balance-card-item-icon income">
              <TrendingUp size={18} />
            </div>
            <div>
              <div className="balance-card-item-label">Income</div>
              <div className="balance-card-item-amount">
                {formatCurrency(stats?.totalIncome ?? 0)}
              </div>
            </div>
          </div>
          <div className="balance-card-item">
            <div className="balance-card-item-icon expense">
              <TrendingDown size={18} />
            </div>
            <div>
              <div className="balance-card-item-label">Expenses</div>
              <div className="balance-card-item-amount">
                {formatCurrency(stats?.totalExpense ?? 0)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-icon income"><TrendingUp size={22} /></div>
          <div className="stat-card-label">Total Income</div>
          <div className="stat-card-value income">{formatCurrency(stats?.totalIncome ?? 0)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon expense"><TrendingDown size={22} /></div>
          <div className="stat-card-label">Total Expenses</div>
          <div className="stat-card-value expense">{formatCurrency(stats?.totalExpense ?? 0)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon balance"><Wallet size={22} /></div>
          <div className="stat-card-label">Net Balance</div>
          <div className="stat-card-value">{formatCurrency(stats?.balance ?? 0)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon count"><Receipt size={22} /></div>
          <div className="stat-card-label">Transactions</div>
          <div className="stat-card-value">{stats?.transactionCount ?? 0}</div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="content-grid content-grid-2">
        {/* Recent Transactions */}
        <div className="section">
          <div className="section-header">
            <h3 className="section-title">Recent Transactions</h3>
            <Link href="/transactions" className="section-link" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              View All <ArrowRight size={14} />
            </Link>
          </div>
          {recentTransactions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><Receipt size={32} /></div>
              <h3>No transactions yet</h3>
              <p>Add your first transaction to get started tracking your finances.</p>
            </div>
          ) : (
            <div className="transaction-list">
              {recentTransactions.map((tx) => {
                const cat = getCategoryById(tx.category);
                const Icon = cat ? (iconMap[cat.icon] || MoreHorizontal) : MoreHorizontal;
                return (
                  <div key={tx.id} className="transaction-item">
                    <div
                      className="transaction-icon"
                      style={{
                        background: cat ? `${cat.color}18` : 'var(--bg-primary)',
                        color: cat?.color || 'var(--text-secondary)',
                      }}
                    >
                      <Icon size={20} />
                    </div>
                    <div className="transaction-info">
                      <div className="transaction-category">{cat?.name || tx.category}</div>
                      <div className="transaction-note">{tx.note || 'No note'}</div>
                    </div>
                    <div className="transaction-meta">
                      <div className={`transaction-amount ${tx.type}`}>
                        {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                      </div>
                      <div className="transaction-date">{formatDateShort(tx.date)}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top Categories */}
        <div className="section">
          <div className="section-header">
            <h3 className="section-title">Top Categories</h3>
            <Link href="/stats" className="section-link" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              Details <ArrowRight size={14} />
            </Link>
          </div>
          {(!stats?.categoryBreakdown || stats.categoryBreakdown.length === 0) ? (
            <div className="empty-state">
              <div className="empty-state-icon"><Wallet size={32} /></div>
              <h3>No spending data</h3>
              <p>Add some expenses to see your spending breakdown by category.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {stats.categoryBreakdown.slice(0, 6).map((item) => {
                const cat = getCategoryById(item.category);
                const Icon = cat ? (iconMap[cat.icon] || MoreHorizontal) : MoreHorizontal;
                const pct = stats.totalExpense > 0 ? (item.amount / stats.totalExpense) * 100 : 0;
                return (
                  <div key={item.category} className="budget-item">
                    <div className="budget-item-header">
                      <div className="budget-item-info">
                        <div
                          className="transaction-icon"
                          style={{
                            background: cat ? `${cat.color}18` : 'var(--bg-primary)',
                            color: cat?.color || 'var(--text-secondary)',
                            width: '38px',
                            height: '38px',
                          }}
                        >
                          <Icon size={18} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '14px' }}>{cat?.name || item.category}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{item.count} transactions</div>
                        </div>
                      </div>
                      <div className="budget-item-amounts">
                        <div className="budget-item-spent" style={{ color: 'var(--color-expense)' }}>
                          {formatCurrency(item.amount)}
                        </div>
                        <div className="budget-item-total">{pct.toFixed(1)}%</div>
                      </div>
                    </div>
                    <div className="budget-progress-track">
                      <div
                        className="budget-progress-fill safe"
                        style={{ width: `${pct}%`, background: cat?.color || 'var(--accent-primary)' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Transaction Form Modal */}
      {showForm && (
        <TransactionForm
          onClose={() => setShowForm(false)}
          onSaved={loadData}
        />
      )}
    </div>
  );
}
