'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  Plus, Search, Trash2, Edit3,
  Utensils, Car, ShoppingBag, Zap, Film, HeartPulse,
  BookOpen, Plane, Briefcase, Laptop, TrendingUp, Gift, MoreHorizontal,
  Receipt,
} from 'lucide-react';
import { formatCurrency, formatDate, getCurrentMonth } from '@/lib/utils';
import { getCategoryById } from '@/lib/categories';
import TransactionForm from '@/components/TransactionForm';

const iconMap: Record<string, React.ComponentType<{ size?: number }>> = {
  Utensils, Car, ShoppingBag, Zap, Film, HeartPulse,
  BookOpen, Plane, Briefcase, Laptop, TrendingUp, Gift, MoreHorizontal,
};

interface Transaction {
  id: string;
  type: string;
  amount: number;
  category: string;
  note: string | null;
  date: string;
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editTx, setEditTx] = useState<Transaction | null>(null);
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [search, setSearch] = useState('');

  const loadData = useCallback(async () => {
    try {
      const month = getCurrentMonth();
      const params = new URLSearchParams({ month });
      if (filter !== 'all') params.set('type', filter);
      const res = await fetch(`/api/transactions?${params}`);
      const data = await res.json();
      setTransactions(data);
    } catch (err) {
      console.error('Failed to load transactions:', err);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this transaction?')) return;
    try {
      await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
      loadData();
    } catch (err) {
      console.error('Failed to delete:', err);
    }
  };

  const filtered = transactions.filter((tx) => {
    if (!search) return true;
    const cat = getCategoryById(tx.category);
    const searchLower = search.toLowerCase();
    return (
      (cat?.name || tx.category).toLowerCase().includes(searchLower) ||
      (tx.note || '').toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h2>Transactions</h2>
          <p className="page-header-subtitle">{filtered.length} transactions this month</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditTx(null); setShowForm(true); }}>
          <Plus size={18} />
          Add Transaction
        </button>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div style={{ position: 'relative', flex: 1, maxWidth: '320px' }}>
          <Search
            size={18}
            style={{
              position: 'absolute', left: '14px', top: '50%',
              transform: 'translateY(-50%)', color: 'var(--text-tertiary)',
            }}
          />
          <input
            type="text"
            className="form-input"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '42px' }}
          />
        </div>
        {(['all', 'income', 'expense'] as const).map((f) => (
          <button
            key={f}
            className={`filter-chip ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
          Loading...
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Receipt size={32} /></div>
          <h3>No transactions found</h3>
          <p>{search ? 'Try a different search term.' : 'Add your first transaction to get started.'}</p>
        </div>
      ) : (
        <div className="transaction-list">
          {filtered.map((tx, i) => {
            const cat = getCategoryById(tx.category);
            const Icon = cat ? (iconMap[cat.icon] || MoreHorizontal) : MoreHorizontal;
            return (
              <div
                key={tx.id}
                className="transaction-item"
                style={{ animationDelay: `${i * 30}ms`, animation: `slideInRight var(--transition-normal) ease both` }}
              >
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
                  <div className="transaction-date">{formatDate(tx.date)}</div>
                </div>
                <div style={{ display: 'flex', gap: '4px', marginLeft: '8px' }}>
                  <button
                    className="btn btn-ghost btn-icon btn-sm"
                    onClick={(e) => { e.stopPropagation(); setEditTx(tx); setShowForm(true); }}
                    title="Edit"
                  >
                    <Edit3 size={16} />
                  </button>
                  <button
                    className="btn btn-ghost btn-icon btn-sm"
                    onClick={(e) => { e.stopPropagation(); handleDelete(tx.id); }}
                    title="Delete"
                    style={{ color: 'var(--color-expense)' }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <TransactionForm
          onClose={() => { setShowForm(false); setEditTx(null); }}
          onSaved={loadData}
          editTransaction={editTx}
        />
      )}
    </div>
  );
}
