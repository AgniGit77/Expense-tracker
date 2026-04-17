export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: 'expense' | 'income' | 'both';
}

export const categories: Category[] = [
  // Expense categories
  { id: 'food', name: 'Food & Drink', icon: 'Utensils', color: '#FF6B6B', type: 'expense' },
  { id: 'transport', name: 'Transport', icon: 'Car', color: '#3B82F6', type: 'expense' },
  { id: 'shopping', name: 'Shopping', icon: 'ShoppingBag', color: '#F59E0B', type: 'expense' },
  { id: 'bills', name: 'Bills & Utilities', icon: 'Zap', color: '#8B5CF6', type: 'expense' },
  { id: 'entertainment', name: 'Entertainment', icon: 'Film', color: '#EC4899', type: 'expense' },
  { id: 'health', name: 'Health', icon: 'HeartPulse', color: '#10B981', type: 'expense' },
  { id: 'education', name: 'Education', icon: 'BookOpen', color: '#06B6D4', type: 'expense' },
  { id: 'travel', name: 'Travel', icon: 'Plane', color: '#6366F1', type: 'expense' },
  // Income categories
  { id: 'salary', name: 'Salary', icon: 'Briefcase', color: '#00C48C', type: 'income' },
  { id: 'freelance', name: 'Freelance', icon: 'Laptop', color: '#14B8A6', type: 'income' },
  { id: 'investment', name: 'Investment', icon: 'TrendingUp', color: '#22C55E', type: 'income' },
  { id: 'gift', name: 'Gift', icon: 'Gift', color: '#F472B6', type: 'income' },
  // Shared
  { id: 'other', name: 'Other', icon: 'MoreHorizontal', color: '#6B7280', type: 'both' },
];

export function getCategoryById(id: string): Category | undefined {
  return categories.find(c => c.id === id);
}

export function getCategoriesByType(type: 'income' | 'expense'): Category[] {
  return categories.filter(c => c.type === type || c.type === 'both');
}
