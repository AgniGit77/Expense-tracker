'use client';

import { useEffect, useState, useCallback } from 'react';
import { getCurrentMonth, getMonthName, formatCurrency } from '@/lib/utils';
import { getCategoryById } from '@/lib/categories';
import {
  Utensils, Car, ShoppingBag, Zap, Film, HeartPulse,
  BookOpen, Plane, Briefcase, Laptop, TrendingUp, Gift, MoreHorizontal,
  BarChart3,
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';

const iconMap: Record<string, React.ComponentType<{ size?: number }>> = {
  Utensils, Car, ShoppingBag, Zap, Film, HeartPulse,
  BookOpen, Plane, Briefcase, Laptop, TrendingUp, Gift, MoreHorizontal,
};

interface Stats {
  month: string;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  transactionCount: number;
  categoryBreakdown: { category: string; amount: number; count: number }[];
  weeklyData: { week: string; income: number; expense: number }[];
}

/* eslint-disable @typescript-eslint/no-explicit-any */
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'var(--bg-surface)', border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-md)', padding: '12px 16px',
        boxShadow: 'var(--shadow-md)',
      }}>
        <p style={{ fontWeight: 600, marginBottom: '4px' }}>{label}</p>
        {payload.map((entry: any, i: number) => (
          <p key={i} style={{ color: entry.color, fontSize: '13px' }}>
            {entry.name}: {formatCurrency(entry.value)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};
/* eslint-enable @typescript-eslint/no-explicit-any */

export default function StatsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const currentMonth = getCurrentMonth();

  const loadData = useCallback(async () => {
    try {
      const res = await fetch(`/api/stats?month=${currentMonth}`);
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error('Failed to load stats:', err);
    } finally {
      setLoading(false);
    }
  }, [currentMonth]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
        Loading statistics...
      </div>
    );
  }

  const pieData = (stats?.categoryBreakdown || []).map((item) => {
    const cat = getCategoryById(item.category);
    return {
      name: cat?.name || item.category,
      value: item.amount,
      color: cat?.color || '#6B7280',
    };
  });

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h2>Statistics</h2>
          <p className="page-header-subtitle">{getMonthName(currentMonth)}</p>
        </div>
      </div>

      {/* Summary */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-icon income"><TrendingUp size={22} /></div>
          <div className="stat-card-label">Income</div>
          <div className="stat-card-value income">{formatCurrency(stats?.totalIncome ?? 0)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon expense">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/></svg>
          </div>
          <div className="stat-card-label">Expenses</div>
          <div className="stat-card-value expense">{formatCurrency(stats?.totalExpense ?? 0)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon count"><BarChart3 size={22} /></div>
          <div className="stat-card-label">Transactions</div>
          <div className="stat-card-value">{stats?.transactionCount ?? 0}</div>
        </div>
      </div>

      <div className="content-grid content-grid-2">
        {/* Pie Chart */}
        <div className="chart-card">
          <div className="chart-card-header">
            <h3 className="chart-card-title">Spending by Category</h3>
          </div>
          {pieData.length === 0 ? (
            <div className="empty-state" style={{ padding: '40px 20px' }}>
              <div className="empty-state-icon"><BarChart3 size={28} /></div>
              <h3>No expense data</h3>
              <p>Add some expenses to see your category breakdown.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
              <ResponsiveContainer width="50%" height={250}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {pieData.map((item) => (
                  <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '10px', height: '10px', borderRadius: '50%',
                      background: item.color, flexShrink: 0,
                    }} />
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)', flex: 1 }}>
                      {item.name}
                    </span>
                    <span style={{ fontSize: '13px', fontWeight: 600 }}>
                      {formatCurrency(item.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Weekly Bar Chart */}
        <div className="chart-card">
          <div className="chart-card-header">
            <h3 className="chart-card-title">Weekly Overview</h3>
          </div>
          {(!stats?.weeklyData || stats.weeklyData.every(w => w.income === 0 && w.expense === 0)) ? (
            <div className="empty-state" style={{ padding: '40px 20px' }}>
              <div className="empty-state-icon"><BarChart3 size={28} /></div>
              <h3>No weekly data</h3>
              <p>Add transactions to see your weekly spending patterns.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={stats.weeklyData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="week" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="income" fill="#00C48C" radius={[4, 4, 0, 0]} name="Income" />
                <Bar dataKey="expense" fill="#FF6B6B" radius={[4, 4, 0, 0]} name="Expense" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Category Ranking */}
      <div className="chart-card">
        <div className="chart-card-header">
          <h3 className="chart-card-title">Category Ranking</h3>
        </div>
        {(stats?.categoryBreakdown || []).length === 0 ? (
          <div className="empty-state" style={{ padding: '30px 20px' }}>
            <p style={{ color: 'var(--text-secondary)' }}>No expense data to rank.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {stats!.categoryBreakdown.map((item, i) => {
              const cat = getCategoryById(item.category);
              const Icon = cat ? (iconMap[cat.icon] || MoreHorizontal) : MoreHorizontal;
              const pct = stats!.totalExpense > 0 ? (item.amount / stats!.totalExpense) * 100 : 0;
              return (
                <div key={item.category} className="budget-item">
                  <div className="budget-item-header">
                    <div className="budget-item-info">
                      <span style={{
                        width: '24px', textAlign: 'center', fontWeight: 700,
                        fontSize: '14px', color: 'var(--text-tertiary)',
                      }}>
                        #{i + 1}
                      </span>
                      <div
                        className="transaction-icon"
                        style={{
                          background: cat ? `${cat.color}18` : 'var(--bg-primary)',
                          color: cat?.color, width: '38px', height: '38px',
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
                      <div className="budget-item-spent">{formatCurrency(item.amount)}</div>
                      <div className="budget-item-total">{pct.toFixed(1)}%</div>
                    </div>
                  </div>
                  <div className="budget-progress-track">
                    <div
                      className="budget-progress-fill"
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
  );
}
