'use client';

import { useState } from 'react';
import {
  Utensils, Car, ShoppingBag, Zap, Film, HeartPulse,
  BookOpen, Plane, Briefcase, Laptop, TrendingUp, Gift,
  MoreHorizontal, X, Calendar,
} from 'lucide-react';
import { categories, getCategoriesByType } from '@/lib/categories';

const iconMap: Record<string, React.ComponentType<{ size?: number }>> = {
  Utensils, Car, ShoppingBag, Zap, Film, HeartPulse,
  BookOpen, Plane, Briefcase, Laptop, TrendingUp, Gift,
  MoreHorizontal,
};

interface TransactionFormProps {
  onClose: () => void;
  onSaved: () => void;
  editTransaction?: {
    id: string;
    type: string;
    amount: number;
    category: string;
    note: string | null;
    date: string;
  } | null;
}

export default function TransactionForm({ onClose, onSaved, editTransaction }: TransactionFormProps) {
  const [type, setType] = useState<'expense' | 'income'>(
    (editTransaction?.type as 'expense' | 'income') || 'expense'
  );
  const [amount, setAmount] = useState(editTransaction?.amount?.toString() || '');
  const [category, setCategory] = useState(editTransaction?.category || '');
  const [note, setNote] = useState(editTransaction?.note || '');
  const [date, setDate] = useState(
    editTransaction?.date
      ? new Date(editTransaction.date).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0]
  );
  const [loading, setLoading] = useState(false);

  const filteredCategories = getCategoriesByType(type);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !category || !date) return;

    setLoading(true);
    try {
      const url = editTransaction
        ? `/api/transactions/${editTransaction.id}`
        : '/api/transactions';
      const method = editTransaction ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, amount, category, note, date }),
      });

      if (res.ok) {
        onSaved();
        onClose();
      }
    } catch (err) {
      console.error('Failed to save transaction:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{editTransaction ? 'Edit Transaction' : 'Add Transaction'}</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Type Toggle */}
          <div className="form-group">
            <div className="type-toggle">
              <button
                type="button"
                className={`type-toggle-btn ${type === 'expense' ? 'active expense' : ''}`}
                onClick={() => { setType('expense'); setCategory(''); }}
              >
                Expense
              </button>
              <button
                type="button"
                className={`type-toggle-btn ${type === 'income' ? 'active income' : ''}`}
                onClick={() => { setType('income'); setCategory(''); }}
              >
                Income
              </button>
            </div>
          </div>

          {/* Amount */}
          <div className="form-group">
            <label className="form-label">Amount (₹)</label>
            <input
              type="number"
              className="form-input form-input-lg"
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="0"
              step="0.01"
              required
              autoFocus
            />
          </div>

          {/* Category */}
          <div className="form-group">
            <label className="form-label">Category</label>
            <div className="category-grid">
              {filteredCategories.map((cat) => {
                const Icon = iconMap[cat.icon] || MoreHorizontal;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className={`category-item ${category === cat.id ? 'selected' : ''}`}
                    onClick={() => setCategory(cat.id)}
                  >
                    <div
                      className="category-item-icon"
                      style={{ background: `${cat.color}20`, color: cat.color }}
                    >
                      <Icon size={18} />
                    </div>
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date */}
          <div className="form-group">
            <label className="form-label">Date</label>
            <div style={{ position: 'relative' }}>
              <input
                type="date"
                className="form-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
              <Calendar
                size={18}
                style={{
                  position: 'absolute',
                  right: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-tertiary)',
                  pointerEvents: 'none',
                }}
              />
            </div>
          </div>

          {/* Note */}
          <div className="form-group">
            <label className="form-label">Note (optional)</label>
            <input
              type="text"
              className="form-input"
              placeholder="Add a note..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {/* Actions */}
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || !amount || !category}
            >
              {loading ? 'Saving...' : editTransaction ? 'Update' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
