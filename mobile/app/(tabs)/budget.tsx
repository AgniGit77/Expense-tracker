import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Modal, TextInput, FlatList } from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { apiFetch } from '../../lib/api';
import { formatCurrency, getCurrentMonth, getMonthName } from '../../lib/utils';
import { Plus, ChevronLeft, ChevronRight, X } from 'lucide-react-native';
import { getCategoryById, categories } from '../../lib/categories';

interface Budget {
  id: string;
  category: string;
  amount: number;
  month: string;
}

interface CategoryWithSpent extends Budget {
  spent: number;
  percentage: number;
}

export default function BudgetScreen() {
  const [budgets, setBudgets] = useState<CategoryWithSpent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState(getCurrentMonth());
  const [showAddBudget, setShowAddBudget] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [budgetAmount, setBudgetAmount] = useState('');
  const [stats, setStats] = useState<any>(null);

  const loadBudgets = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [budgetsRes, statsRes] = await Promise.all([
        apiFetch(`/api/budgets?month=${currentMonth}`),
        apiFetch(`/api/stats?month=${currentMonth}`),
      ]);

      if (!budgetsRes.ok || !statsRes.ok) {
        throw new Error('Failed to fetch data');
      }

      const budgetsData = await budgetsRes.json();
      const statsData = await statsRes.json();
      setStats(statsData);

      // Combine budget data with actual spending
      const categoryBreakdown: Record<string, number> = {};
      (statsData.categoryBreakdown ?? []).forEach((cat: any) => {
        categoryBreakdown[cat.category] = cat.amount;
      });

      const budgetsWithSpent = budgetsData.map((budget: Budget) => {
        const spent = categoryBreakdown[budget.category] ?? 0;
        const percentage = (spent / budget.amount) * 100;
        return { ...budget, spent, percentage };
      });

      setBudgets(budgetsWithSpent);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Fetch budgets error:', err);
    } finally {
      setLoading(false);
    }
  }, [currentMonth]);

  useEffect(() => {
    loadBudgets();
  }, [loadBudgets]);

  const handleAddBudget = async () => {
    if (!selectedCategory || !budgetAmount) {
      alert('Please select a category and enter amount');
      return;
    }

    try {
      const res = await apiFetch('/api/budgets', {
        method: 'POST',
        body: JSON.stringify({
          category: selectedCategory,
          amount: parseFloat(budgetAmount),
          month: currentMonth,
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to create budget');
      }

      setShowAddBudget(false);
      setSelectedCategory('');
      setBudgetAmount('');
      loadBudgets();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to create budget');
    }
  };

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

  const getTotalBudget = () => budgets.reduce((sum, b) => sum + b.amount, 0);
  const getTotalSpent = () => budgets.reduce((sum, b) => sum + b.spent, 0);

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
        <TouchableOpacity style={styles.retryBtn} onPress={loadBudgets}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const expenseCategories = categories.filter(cat => cat.type === 'expense');
  const availableCategories = expenseCategories.filter(
    cat => !budgets.find(b => b.category === cat.id)
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.title}>Budget</Text>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => setShowAddBudget(true)}
          >
            <Plus size={20} color="#fff" />
          </TouchableOpacity>
        </View>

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
          <Text style={styles.cardLabel}>Total Budget</Text>
          <Text style={[styles.cardAmount, { color: '#3b82f6' }]}>
            {formatCurrency(getTotalBudget())}
          </Text>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.cardLabel}>Spent</Text>
          <Text style={[styles.cardAmount, { color: '#ef4444' }]}>
            {formatCurrency(getTotalSpent())}
          </Text>
        </View>
      </View>

      {/* Overall Progress */}
      {getTotalBudget() > 0 && (
        <View style={styles.overallCard}>
          <View style={styles.overallHeader}>
            <Text style={styles.overallTitle}>Overall Budget Usage</Text>
            <Text style={styles.overallPercent}>
              {((getTotalSpent() / getTotalBudget()) * 100).toFixed(1)}%
            </Text>
          </View>
          <View style={styles.overallBar}>
            <View
              style={[
                styles.overallProgress,
                {
                  width: `${Math.min((getTotalSpent() / getTotalBudget()) * 100, 100)}%`,
                  backgroundColor: getTotalSpent() > getTotalBudget() ? '#ef4444' : '#10b981',
                },
              ]}
            />
          </View>
          <View style={styles.overallInfo}>
            <Text style={styles.overallRemaining}>
              {getTotalBudget() > getTotalSpent()
                ? `₹${formatCurrency(getTotalBudget() - getTotalSpent())} remaining`
                : `₹${formatCurrency(getTotalSpent() - getTotalBudget())} over budget`}
            </Text>
          </View>
        </View>
      )}

      {/* Budget List */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Budget Details</Text>

        {budgets.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No budgets created yet.</Text>
            <Text style={styles.emptySubtext}>Create one to start tracking spending</Text>
          </View>
        ) : (
          budgets.map((budget) => {
            const category = getCategoryById(budget.category);
            const isOver = budget.spent > budget.amount;

            return (
              <View key={budget.id} style={styles.budgetCard}>
                <View style={styles.budgetHeader}>
                  <Text style={styles.budgetName}>{category?.name || budget.category}</Text>
                  <Text style={[styles.budgetPercent, { color: isOver ? '#ef4444' : '#6b7280' }]}>
                    {budget.percentage.toFixed(1)}%
                  </Text>
                </View>

                <View style={styles.budgetBar}>
                  <View
                    style={[
                      styles.budgetProgress,
                      {
                        width: `${Math.min(budget.percentage, 100)}%`,
                        backgroundColor: isOver ? '#ef4444' : category?.color || '#3b82f6',
                      },
                    ]}
                  />
                </View>

                <View style={styles.budgetFooter}>
                  <Text style={styles.budgetSpent}>
                    {formatCurrency(budget.spent)} of {formatCurrency(budget.amount)}
                  </Text>
                  <Text style={[styles.budgetStatus, { color: isOver ? '#ef4444' : '#10b981' }]}>
                    {isOver
                      ? `Over by ₹${formatCurrency(budget.spent - budget.amount)}`
                      : `₹${formatCurrency(budget.amount - budget.spent)} left`}
                  </Text>
                </View>
              </View>
            );
          })
        )}
      </View>

      {/* Add Budget Modal */}
      <Modal
        visible={showAddBudget}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Budget</Text>
              <TouchableOpacity onPress={() => setShowAddBudget(false)}>
                <X size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.formLabel}>Category</Text>
              <FlatList
                data={availableCategories}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.categoryOption,
                      selectedCategory === item.id && styles.categoryOptionSelected,
                    ]}
                    onPress={() => setSelectedCategory(item.id)}
                  >
                    <View
                      style={[
                        styles.categoryCircle,
                        { backgroundColor: item.color },
                      ]}
                    />
                    <Text style={styles.categoryOptionText}>{item.name}</Text>
                  </TouchableOpacity>
                )}
              />

              <Text style={styles.formLabel}>Budget Amount (₹)</Text>
              <TextInput
                style={styles.input}
                value={budgetAmount}
                onChangeText={setBudgetAmount}
                placeholder="0"
                keyboardType="numeric"
              />
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.btnCancel}
                onPress={() => setShowAddBudget(false)}
              >
                <Text style={styles.btnCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.btnSave,
                  !selectedCategory || !budgetAmount ? { opacity: 0.5 } : {},
                ]}
                onPress={handleAddBudget}
                disabled={!selectedCategory || !budgetAmount}
              >
                <Text style={styles.btnSaveText}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  addBtn: {
    backgroundColor: '#3b82f6',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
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
  overallCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 24,
    borderColor: '#e5e7eb',
    borderWidth: 1,
  },
  overallHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  overallTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  overallPercent: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#3b82f6',
  },
  overallBar: {
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 12,
  },
  overallProgress: {
    height: '100%',
  },
  overallInfo: {
    alignItems: 'center',
  },
  overallRemaining: {
    fontSize: 14,
    fontWeight: '600',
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
  budgetCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderColor: '#e5e7eb',
    borderWidth: 1,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  budgetName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  budgetPercent: {
    fontSize: 14,
    fontWeight: '600',
  },
  budgetBar: {
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 12,
  },
  budgetProgress: {
    height: '100%',
  },
  budgetFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  budgetSpent: {
    fontSize: 13,
    color: '#6b7280',
  },
  budgetStatus: {
    fontSize: 13,
    fontWeight: '600',
  },
  emptyState: {
    backgroundColor: '#fff',
    padding: 32,
    borderRadius: 8,
    alignItems: 'center',
    borderColor: '#e5e7eb',
    borderWidth: 1,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingTop: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomColor: '#e5e7eb',
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  modalBody: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderColor: '#e5e7eb',
    borderWidth: 1,
  },
  categoryOptionSelected: {
    backgroundColor: '#eff6ff',
    borderColor: '#3b82f6',
  },
  categoryCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 12,
  },
  categoryOptionText: {
    fontSize: 14,
    color: '#111827',
    flex: 1,
  },
  input: {
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 6,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
    color: '#111827',
    backgroundColor: '#fff',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopColor: '#e5e7eb',
    borderTopWidth: 1,
  },
  btnCancel: {
    flex: 1,
    borderColor: '#d1d5db',
    borderWidth: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  btnSave: {
    flex: 1,
    backgroundColor: '#3b82f6',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnSaveText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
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
