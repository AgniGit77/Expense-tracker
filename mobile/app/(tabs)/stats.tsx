import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { apiFetch } from '../../lib/api';
import { formatCurrency, getCurrentMonth, getMonthName } from '../../lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { getCategoryById } from '../../lib/categories';

interface Stats {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  transactionCount: number;
  categoryBreakdown: { category: string; amount: number; count: number }[];
}

export default function StatsScreen() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState(getCurrentMonth());

  const loadStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiFetch(`/api/stats?month=${currentMonth}`);
      
      if (!res.ok) {
        throw new Error('Failed to fetch stats');
      }
      
      const data = await res.json();
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Fetch stats error:', err);
    } finally {
      setLoading(false);
    }
  }, [currentMonth]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handlePrevMonth = () => {
    const [year, month] = currentMonth.split('-').map(Number);
    let newMonth = month - 1;
    let newYear = year;
    if (newMonth < 1) {
      newMonth = 12;
      newYear = year - 1;
    }
    setCurrentMonth(`${newYear}-${String(newMonth).padStart(2, '0')}`);
  };

  const handleNextMonth = () => {
    const [year, month] = currentMonth.split('-').map(Number);
    let newMonth = month + 1;
    let newYear = year;
    if (newMonth > 12) {
      newMonth = 1;
      newYear = year + 1;
    }
    setCurrentMonth(`${newYear}-${String(newMonth).padStart(2, '0')}`);
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={loadStats}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const incomePercentage = stats?.totalIncome || 0 > 0 
    ? ((stats?.totalIncome || 0) / ((stats?.totalIncome || 0) + (stats?.totalExpense || 0))) * 100 
    : 0;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Statistics</Text>
        
        <View style={styles.monthSelector}>
          <TouchableOpacity onPress={handlePrevMonth} style={styles.monthBtn}>
            <ChevronLeft size={20} color="#6366f1" />
          </TouchableOpacity>
          <Text style={styles.monthText}>{getMonthName(currentMonth)}</Text>
          <TouchableOpacity onPress={handleNextMonth} style={styles.monthBtn}>
            <ChevronRight size={20} color="#6366f1" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Summary Cards */}
      <View style={styles.summaryGrid}>
        <View style={styles.summaryCard}>
          <Text style={styles.cardLabel}>Income</Text>
          <Text style={[styles.cardAmount, { color: '#10b981' }]}>
            {formatCurrency(stats?.totalIncome ?? 0)}
          </Text>
        </View>
        
        <View style={styles.summaryCard}>
          <Text style={styles.cardLabel}>Expense</Text>
          <Text style={[styles.cardAmount, { color: '#ef4444' }]}>
            {formatCurrency(stats?.totalExpense ?? 0)}
          </Text>
        </View>
      </View>

      {/* Balance Card */}
      <View style={styles.balanceCard}>
        <Text style={styles.cardLabel}>Total Balance</Text>
        <Text style={[styles.largeAmount, { color: (stats?.balance ?? 0) >= 0 ? '#10b981' : '#ef4444' }]}>
          {formatCurrency(stats?.balance ?? 0)}
        </Text>
      </View>

      {/* Income vs Expense Ratio */}
      <View style={styles.ratioCard}>
        <Text style={styles.ratioTitle}>Income vs Expense</Text>
        <View style={styles.ratioBar}>
          <View
            style={[
              styles.ratioSegment,
              { flex: incomePercentage || 0.1, backgroundColor: '#10b981' },
            ]}
          />
          <View
            style={[
              styles.ratioSegment,
              { flex: 100 - incomePercentage || 0.1, backgroundColor: '#ef4444' },
            ]}
          />
        </View>
        <View style={styles.ratioLegend}>
          <View style={styles.ratioItem}>
            <View style={[styles.ratioColor, { backgroundColor: '#10b981' }]} />
            <Text style={styles.ratioText}>
              {incomePercentage.toFixed(1)}% Income
            </Text>
          </View>
          <View style={styles.ratioItem}>
            <View style={[styles.ratioColor, { backgroundColor: '#ef4444' }]} />
            <Text style={styles.ratioText}>
              {(100 - incomePercentage).toFixed(1)}% Expense
            </Text>
          </View>
        </View>
      </View>

      {/* Category Breakdown */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Expense by Category</Text>
        
        {(stats?.categoryBreakdown ?? []).length === 0 ? (
          <Text style={styles.emptyText}>No expenses this month</Text>
        ) : (
          (stats?.categoryBreakdown ?? []).map((item, index) => {
            const category = getCategoryById(item.category);
            const percentage = (item.amount / (stats?.totalExpense ?? 1)) * 100;
            
            return (
              <View key={index} style={styles.categoryItem}>
                <View style={styles.categoryInfo}>
                  <Text style={styles.categoryName}>{category?.name || item.category}</Text>
                  <View style={styles.categoryBar}>
                    <View
                      style={[
                        styles.categoryProgress,
                        {
                          width: `${Math.min(percentage, 100)}%`,
                          backgroundColor: category?.color || '#6b7280',
                        },
                      ]}
                    />
                  </View>
                </View>
                <View style={styles.categoryStats}>
                  <Text style={styles.categoryAmount}>{formatCurrency(item.amount)}</Text>
                  <Text style={styles.categoryPercent}>{percentage.toFixed(1)}%</Text>
                </View>
              </View>
            );
          })
        )}
      </View>

      {/* Summary Stats */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Transactions</Text>
          <Text style={styles.statValue}>{stats?.transactionCount ?? 0}</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Avg Expense</Text>
          <Text style={styles.statValue}>
            {stats?.totalExpense && stats?.transactionCount
              ? formatCurrency(stats.totalExpense / stats.transactionCount)
              : formatCurrency(0)}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    paddingTop: 60,
    backgroundColor: '#f9fafb',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderColor: '#e5e7eb',
    borderWidth: 1,
  },
  monthBtn: {
    padding: 8,
  },
  monthText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginHorizontal: 16,
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    borderColor: '#e5e7eb',
    borderWidth: 1,
  },
  cardLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  cardAmount: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  balanceCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 8,
    marginBottom: 16,
    borderColor: '#e5e7eb',
    borderWidth: 1,
  },
  largeAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 8,
  },
  ratioCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderColor: '#e5e7eb',
    borderWidth: 1,
  },
  ratioTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  ratioBar: {
    flexDirection: 'row',
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 12,
  },
  ratioSegment: {
    height: '100%',
  },
  ratioLegend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ratioItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratioColor: {
    width: 12,
    height: 12,
    borderRadius: 3,
    marginRight: 8,
  },
  ratioText: {
    fontSize: 12,
    color: '#6b7280',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  categoryItem: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderColor: '#e5e7eb',
    borderWidth: 1,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  categoryBar: {
    height: 6,
    backgroundColor: '#e5e7eb',
    borderRadius: 3,
    overflow: 'hidden',
  },
  categoryProgress: {
    height: '100%',
  },
  categoryStats: {
    alignItems: 'flex-end',
    marginLeft: 12,
  },
  categoryAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  categoryPercent: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    borderColor: '#e5e7eb',
    borderWidth: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    paddingVertical: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#ef4444',
    marginBottom: 16,
    textAlign: 'center',
  },
  retryBtn: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
