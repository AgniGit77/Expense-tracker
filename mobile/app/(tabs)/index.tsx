import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { TrendingUp, TrendingDown, Plus, ArrowRight, Receipt } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { apiFetch } from '../../lib/api';
import { formatCurrency, formatDateShort, getCurrentMonth, getMonthName } from '../../lib/utils';
import { getCategoryById } from '../../lib/categories';
import TransactionForm from '../../components/TransactionForm';

import * as Icons from 'lucide-react-native';

const iconMap: Record<string, any> = {
  Utensils: Icons.Utensils, Car: Icons.Car, ShoppingBag: Icons.ShoppingBag,
  Zap: Icons.Zap, Film: Icons.Film, HeartPulse: Icons.HeartPulse,
  BookOpen: Icons.BookOpen, Plane: Icons.Plane, Briefcase: Icons.Briefcase,
  Laptop: Icons.Laptop, TrendingUp: Icons.TrendingUp, Gift: Icons.Gift,
  MoreHorizontal: Icons.MoreHorizontal,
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

export default function DashboardScreen() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  const currentMonth = getCurrentMonth();

  const loadData = useCallback(async () => {
    try {
      const [statsRes, txRes] = await Promise.all([
        apiFetch(`/api/stats?month=${currentMonth}`),
        apiFetch(`/api/transactions?month=${currentMonth}&limit=8`),
      ]);
      if (statsRes.ok && txRes.ok) {
        const statsData = await statsRes.json();
        const txData = await txRes.json();
        setStats(statsData);
        setRecentTransactions(txData);
      }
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
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Dashboard</Text>
            <Text style={styles.headerSubtitle}>{getMonthName(currentMonth)}</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={() => setShowForm(true)}>
            <Plus size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          <Text style={styles.balanceAmount}>{formatCurrency(stats?.balance ?? 0)}</Text>
          
          <View style={styles.balanceRow}>
            <View style={styles.balanceItem}>
              <View style={[styles.iconBox, { backgroundColor: '#d1fae5' }]}>
                <TrendingUp size={20} color="#10b981" />
              </View>
              <View>
                <Text style={styles.itemLabel}>Income</Text>
                <Text style={styles.itemAmount}>{formatCurrency(stats?.totalIncome ?? 0)}</Text>
              </View>
            </View>
            
            <View style={styles.balanceItem}>
               <View style={[styles.iconBox, { backgroundColor: '#fee2e2' }]}>
                <TrendingDown size={20} color="#ef4444" />
              </View>
              <View>
                <Text style={styles.itemLabel}>Expenses</Text>
                <Text style={styles.itemAmount}>{formatCurrency(stats?.totalExpense ?? 0)}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Recent Transactions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <TouchableOpacity style={styles.seeAllBtn} onPress={() => router.push('/(tabs)/transactions')}>
              <Text style={styles.seeAllText}>View All</Text>
              <ArrowRight size={14} color="#6366f1" />
            </TouchableOpacity>
          </View>

          {recentTransactions.length === 0 ? (
            <View style={styles.emptyState}>
              <Receipt size={32} color="#9ca3af" />
              <Text style={styles.emptyTitle}>No transactions</Text>
            </View>
          ) : (
            recentTransactions.map((tx) => {
              const cat = getCategoryById(tx.category);
              const Icon = cat ? (iconMap[cat.icon] || Icons.MoreHorizontal) : Icons.MoreHorizontal;
              
              return (
                <View key={tx.id} style={styles.txItem}>
                  <View style={[styles.txIcon, { backgroundColor: cat ? `${cat.color}20` : '#f3f4f6' }]}>
                    <Icon size={20} color={cat?.color || '#6b7280'} />
                  </View>
                  <View style={styles.txInfo}>
                    <Text style={styles.txCategory}>{cat?.name || tx.category}</Text>
                    <Text style={styles.txNote} numberOfLines={1}>{tx.note || 'No note'}</Text>
                  </View>
                  <View style={styles.txMeta}>
                    <Text style={[styles.txAmount, { color: tx.type === 'income' ? '#10b981' : '#1f2937' }]}>
                      {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </Text>
                    <Text style={styles.txDate}>{formatDateShort(tx.date)}</Text>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      <TransactionForm 
        visible={showForm} 
        onClose={() => setShowForm(false)} 
        onSaved={loadData} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 20,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  addBtn: {
    backgroundColor: '#6366f1',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  balanceCard: {
    backgroundColor: '#1f2937',
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
  },
  balanceLabel: {
    color: '#9ca3af',
    fontSize: 14,
    marginBottom: 4,
  },
  balanceAmount: {
    color: '#fff',
    fontSize: 36,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  balanceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemLabel: {
    color: '#9ca3af',
    fontSize: 12,
  },
  itemAmount: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  section: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  seeAllText: {
    color: '#6366f1',
    fontSize: 14,
    fontWeight: '500',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
  },
  emptyTitle: {
    marginTop: 12,
    color: '#6b7280',
    fontSize: 16,
  },
  txItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  txIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  txInfo: {
    flex: 1,
  },
  txCategory: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  txNote: {
    fontSize: 14,
    color: '#6b7280',
  },
  txMeta: {
    alignItems: 'flex-end',
  },
  txAmount: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  txDate: {
    fontSize: 12,
    color: '#9ca3af',
  },
});
