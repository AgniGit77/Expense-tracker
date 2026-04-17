'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  Plus, Trash2, X,
  Utensils, Car, ShoppingBag, Zap, Film, HeartPulse,
  BookOpen, Plane, MoreHorizontal, Target,
} from 'lucide-react';
import { formatCurrency, getCurrentMonth, getMonthName } from '@/lib/utils';
import { categories, getCategoryById } from '@/lib/categories';

const iconMap: Record<string, React.ComponentType<{ size?: number }>> = {
  Utensils, Car, ShoppingBag, Zap, Film, HeartPulse,
  BookOpen, Plane, MoreHorizontal,
};

interface Budget {
  id: string;
  category: string;
  amount: number;
  month: string;
}

interface Stats {
  categoryBreakdown: { category: string; amount: number; count: number }[];
  totalExpense: number;
}

export default function BudgetPage() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formCategory, setFormCategory] = useState('');
  const [formAmount, setFormAmount] = useState('');

  const currentMonth = getCurrentMonth();

  const loadData = useCallback(async () => {
    try {
      const [budgetRes, statsRes] = await Promise.all([
        fetch(`/api/budgets?month=${currentMonth}`),
        fetch(`/api/stats?month=${currentMonth}`),
      ]);
      const budgetData = await budgetRes.json();
      const statsData = await statsRes.json();
      setBudgets(budgetData);
      setStats(statsData);
    } catch (err) {
      console.error('Failed to load budget data:', err);
    } finally {
      setLoading(false);
    }
  }, [currentMonth]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCategory || !formAmount) return;

    try {
      await fetch('/api/budgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: formCategory,
          amount: formAmount,
          month: currentMonth,
        }),
      });
      setShowForm(false);
      setFormCategory('');
      setFormAmount('');
      loadData();
    } catch (err) {
      console.error('Failed to save budget:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this budget?')) return;
    try {
      await fetch(`/api/budgets/${id}`, { method: 'DELETE' });
      loadData();
    } catch (err) {
      console.error('Failed to delete budget:', err);
    }
  };

  const getSpentForCategory = (category: string): number => {
    return stats?.categoryBreakdown?.find((c) => c.category === category)?.amount || 0;
  };

  const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = stats?.totalExpense ?? 0;
  const overallPercent = totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0;

  const expenseCategories = categories.filter((c) => c.type === 'expense' || c.type === 'both');
  const existingBudgetCategories = budgets.map((b) => b.category);
  const availableCategories = expenseCategories.filter(
    (c) => !existingBudgetCategories.includes(c.id)
  );

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
        Loading budgets...
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h2>Budget</h2>
          <p className="page-header-subtitle">{getMonthName(currentMonth)}</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(true)}
          disabled={availableCategories.length === 0}
        >
          <Plus size={18} />
          Set Budget
        </button>
      </div>

      {/* Overall Budget */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div>
            <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
              Overall Monthly Budget
            </div>
            <div style={{ fontSize: '28px', fontWeight: 700 }}>
              {formatCurrency(totalSpent)}{' '}
              <span style={{ fontSize: '16px', color: 'var(--text-secondary)', fontWeight: 400 }}>
                / {formatCurrency(totalBudget)}
              </span>
            </div>
          </div>
          <div style={{
            fontSize: '20px', fontWeight: 700,
            color: overallPercent > 90 ? 'var(--color-expense)' :
                   overallPercent > 70 ? 'var(--color-warning)' : 'var(--color-income)',
          }}>
            {overallPercent.toFixed(0)}%
          </div>
        </div>
        <div className="budget-progress-track" style={{ height: '12px' }}>
          <div
            className={`budget-progress-fill ${
              overallPercent > 90 ? 'danger' : overallPercent > 70 ? 'warning' : 'safe'
            }`}
            style={{ width: `${overallPercent}%` }}
          />
        </div>
      </div>

      {/* Budget Items */}
      {budgets.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Target size={32} /></div>
          <h3>No budgets set</h3>
          <p>Set monthly budgets for your expense categories to track your spending limits.</p>
        </div>
      ) : (
        <div>
          {budgets.map((budget) => {
            const cat = getCategoryById(budget.category);
            const Icon = cat ? (iconMap[cat.icon] || MoreHorizontal) : MoreHorizontal;
            const spent = getSpentForCategory(budget.category);
            const pct = Math.min((spent / budget.amount) * 100, 100);
            const status = pct > 90 ? 'danger' : pct > 70 ? 'warning' : 'safe';

            return (
              <div key={budget.id} className="budget-item">
                <div className="budget-item-header">
                  <div className="budget-item-info">
                    <div
                      className="transaction-icon"
                      style={{
                        background: cat ? `${cat.color}18` : 'var(--bg-primary)',
                        color: cat?.color,
                        width: '42px', height: '42px',
                      }}
                    >
                      <Icon size={20} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '15px' }}>{cat?.name || budget.category}</div>
                      <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                        {formatCurrency(spent)} of {formatCurrency(budget.amount)}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      fontSize: '16px', fontWeight: 700,
                      color: status === 'danger' ? 'var(--color-expense)' :
                             status === 'warning' ? 'var(--color-warning)' : 'var(--color-income)',
                    }}>
                      {pct.toFixed(0)}%
                    </div>
                    <button
                      className="btn btn-ghost btn-icon btn-sm"
                      onClick={() => handleDelete(budget.id)}
                      style={{ color: 'var(--color-expense)' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <div className="budget-progress-track">
                  <div className={`budget-progress-fill ${status}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Budget Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Set Budget</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-input"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  required
                >
                  <option value="">Select a category</option>
                  {availableCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Monthly Budget (₹)</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="Enter amount"
                  value={formAmount}
                  onChange={(e) => setFormAmount(e.target.value)}
                  min="1"
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={!formCategory || !formAmount}>
                  Save Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
