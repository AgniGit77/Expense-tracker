import { prisma } from '@/lib/prisma';
import { NextRequest, NextResponse } from 'next/server';
import { getAuthUserId } from '@/lib/auth';

// GET /api/stats?month=YYYY-MM
export async function GET(request: NextRequest) {
  try {
    const userId = await getAuthUserId();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const monthParam = searchParams.get('month');

    const now = new Date();
    const month = monthParam || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const [year, m] = month.split('-').map(Number);
    const startDate = new Date(year, m - 1, 1);
    const endDate = new Date(year, m, 0, 23, 59, 59, 999);

    // Get all transactions for the month
    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        date: { gte: startDate, lte: endDate },
      },
      orderBy: { date: 'asc' },
    });

    // Compute totals
    let totalIncome = 0;
    let totalExpense = 0;
    const categoryBreakdown: Record<string, { amount: number; count: number }> = {};
    const dailyData: Record<string, { income: number; expense: number }> = {};

    for (const t of transactions) {
      if (t.type === 'income') {
        totalIncome += t.amount;
      } else {
        totalExpense += t.amount;
      }

      // Category breakdown (expenses only)
      if (t.type === 'expense') {
        if (!categoryBreakdown[t.category]) {
          categoryBreakdown[t.category] = { amount: 0, count: 0 };
        }
        categoryBreakdown[t.category].amount += t.amount;
        categoryBreakdown[t.category].count += 1;
      }

      // Daily data
      const dayKey = t.date.toISOString().split('T')[0];
      if (!dailyData[dayKey]) {
        dailyData[dayKey] = { income: 0, expense: 0 };
      }
      if (t.type === 'income') {
        dailyData[dayKey].income += t.amount;
      } else {
        dailyData[dayKey].expense += t.amount;
      }
    }

    // Weekly aggregation
    const weeklyData: { week: string; income: number; expense: number }[] = [];
    const weeksInMonth = Math.ceil(endDate.getDate() / 7);
    for (let w = 0; w < weeksInMonth; w++) {
      const weekStart = new Date(year, m - 1, w * 7 + 1);
      const weekEnd = new Date(year, m - 1, Math.min((w + 1) * 7, endDate.getDate()), 23, 59, 59);
      let weekIncome = 0;
      let weekExpense = 0;

      for (const [day, data] of Object.entries(dailyData)) {
        const d = new Date(day);
        if (d >= weekStart && d <= weekEnd) {
          weekIncome += data.income;
          weekExpense += data.expense;
        }
      }

      weeklyData.push({
        week: `Week ${w + 1}`,
        income: weekIncome,
        expense: weekExpense,
      });
    }

    // Sort category breakdown by amount descending
    const sortedCategories = Object.entries(categoryBreakdown)
      .map(([category, data]) => ({ category, ...data }))
      .sort((a, b) => b.amount - a.amount);

    return NextResponse.json({
      month,
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      transactionCount: transactions.length,
      categoryBreakdown: sortedCategories,
      weeklyData,
      dailyData: Object.entries(dailyData).map(([date, data]) => ({
        date,
        ...data,
      })),
    });
  } catch (error) {
    console.error('GET /api/stats error:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
