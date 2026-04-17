import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Modal, ActivityIndicator, ScrollView } from 'react-native';
import { X } from 'lucide-react-native';
import { getCategoriesByType } from '../lib/categories';
import { apiFetch } from '../lib/api';

// For brevity, mapping string to lucide icons in RN (can rely on standard map or just use MoreHorizontal for all if mapping is tedious, but we will just map a few)
import * as Icons from 'lucide-react-native';

const iconMap: Record<string, any> = {
  Utensils: Icons.Utensils, Car: Icons.Car, ShoppingBag: Icons.ShoppingBag,
  Zap: Icons.Zap, Film: Icons.Film, HeartPulse: Icons.HeartPulse,
  BookOpen: Icons.BookOpen, Plane: Icons.Plane, Briefcase: Icons.Briefcase,
  Laptop: Icons.Laptop, TrendingUp: Icons.TrendingUp, Gift: Icons.Gift,
  MoreHorizontal: Icons.MoreHorizontal,
};

interface TransactionFormProps {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export default function TransactionForm({ visible, onClose, onSaved }: TransactionFormProps) {
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);

  const filteredCategories = getCategoriesByType(type);

  const handleSubmit = async () => {
    if (!amount || !category || !date) return;
    setLoading(true);

    try {
      const res = await apiFetch('/api/transactions', {
        method: 'POST',
        body: JSON.stringify({ type, amount: parseFloat(amount), category, note, date }),
      });

      if (res.ok) {
        onSaved();
        onClose();
        setAmount('');
        setCategory('');
        setNote('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>Add Transaction</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={24} color="#666" />
            </TouchableOpacity>
          </View>
          
          <ScrollView>
            <View style={styles.typeSwitcher}>
              <TouchableOpacity
                style={[styles.typeBtn, type === 'expense' && styles.typeBtnActiveExpense]}
                onPress={() => { setType('expense'); setCategory(''); }}
              >
                <Text style={[styles.typeText, type === 'expense' && { color: '#ef4444' }]}>Expense</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeBtn, type === 'income' && styles.typeBtnActiveIncome]}
                onPress={() => { setType('income'); setCategory(''); }}
              >
                <Text style={[styles.typeText, type === 'income' && { color: '#10b981' }]}>Income</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Amount (₹)</Text>
              <TextInput
                style={styles.inputLg}
                value={amount}
                onChangeText={setAmount}
                placeholder="0"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Category</Text>
              <View style={styles.categoryGrid}>
                {filteredCategories.map((cat) => {
                  const Icon = iconMap[cat.icon] || Icons.MoreHorizontal;
                  const isSelected = category === cat.id;
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      style={[styles.categoryItem, isSelected && { borderColor: cat.color, backgroundColor: `${cat.color}10` }]}
                      onPress={() => setCategory(cat.id)}
                    >
                      <View style={[styles.iconWrap, { backgroundColor: `${cat.color}20` }]}>
                        <Icon size={20} color={cat.color} />
                      </View>
                      <Text style={[styles.catName, isSelected && { color: cat.color, fontWeight: 'bold' }]}>{cat.name}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.input}
                value={date}
                onChangeText={setDate}
                placeholder="2024-01-01"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Note (optional)</Text>
              <TextInput
                style={styles.input}
                value={note}
                onChangeText={setNote}
                placeholder="Add a note..."
              />
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.btnCancel} onPress={onClose}>
              <Text style={styles.btnCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.btnSave, (!amount || !category) && { opacity: 0.5 }]} 
              onPress={handleSubmit}
              disabled={loading || !amount || !category}
            >
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnSaveText}>Save</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: '90%',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeBtn: {
    padding: 4,
  },
  typeSwitcher: {
    flexDirection: 'row',
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    padding: 4,
    marginBottom: 20,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 6,
  },
  typeBtnActiveExpense: {
    backgroundColor: '#fee2e2',
  },
  typeBtnActiveIncome: {
    backgroundColor: '#d1fae5',
  },
  typeText: {
    fontWeight: '600',
    color: '#6b7280',
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  inputLg: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 16,
    fontSize: 24,
    fontWeight: 'bold',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryItem: {
    width: '31%',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
  },
  iconWrap: {
    padding: 8,
    borderRadius: 8,
    marginBottom: 4,
  },
  catName: {
    fontSize: 12,
    color: '#4b5563',
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 12,
  },
  btnCancel: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    alignItems: 'center',
  },
  btnCancelText: {
    fontWeight: '600',
    color: '#374151',
  },
  btnSave: {
    flex: 1,
    padding: 16,
    backgroundColor: '#6366f1',
    borderRadius: 8,
    alignItems: 'center',
  },
  btnSaveText: {
    fontWeight: '600',
    color: '#fff',
  },
});
