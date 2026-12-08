import { describe, expect, it } from 'vitest';
import { availablePeriods, categoryTotals, filterByPeriod, initialTransactions, monthlyTotals, totals } from './model';
const reference = new Date(2026, 10, 28);
describe('VERBA financial rules', () => {
  it('keeps an empty account at zero balance', () => { expect(totals([])).toEqual({ income: 0, expense: 0, balance: 0 }); });
  it('has no fictional monthly values for an empty account', () => { expect(monthlyTotals([], 'all', reference)).toHaveLength(6); expect(monthlyTotals([], 'all', reference).every(month => month.income === 0 && month.expense === 0)).toBe(true); });
  it('derives previous months only from recorded transactions', () => { expect(monthlyTotals([{ id: 'june', description: 'Receita', category: 'Salário', date: '2026-06-10', amount: 100, type: 'income' }], 'all', reference)[0]).toEqual({ month: 'jun./26', income: 100, expense: 0 }); });
  it('starts with exactly eight transactions', () => { expect(initialTransactions).toHaveLength(8); });
  it('calculates balance from income minus expenses', () => { expect(totals(initialTransactions)).toEqual({ income: 6700, expense: 2595.5, balance: 4104.5 }); });
  it('updates totals when adding an expense', () => { expect(totals([...initialTransactions, { id: 'test', description: 'Compra', category: 'Alimentação', date: '2026-11-19', amount: 100, type: 'expense' }]).balance).toBe(4004.5); });
  it('updates totals when deleting income', () => { expect(totals(initialTransactions.filter(t => t.id !== '2')).income).toBe(5500); });
  it('aggregates expenses only by category', () => { expect(categoryTotals(initialTransactions).find(c => c.name === 'Alimentação')?.value).toBe(485.5); expect(categoryTotals(initialTransactions).reduce((sum, c) => sum + c.value, 0)).toBe(2595.5); });
  it('shows six months and derives November from transactions', () => { const months = monthlyTotals(initialTransactions, 'all', reference); expect(months).toHaveLength(6); expect(months[5]).toEqual({ month: 'nov./26', income: 6700, expense: 2595.5 }); });
});

describe('period filtering', () => {
 const transactions = [...initialTransactions, { id: 'oct', description: 'Outubro', category: 'Salário', date: '2026-10-31', amount: 300, type: 'income' as const }, { id: 'old', description: 'Ano anterior', category: 'Moradia', date: '2025-11-01', amount: 50, type: 'expense' as const }];
 it('shows all transactions for all periods', () => { expect(filterByPeriod(transactions, 'all')).toHaveLength(10); });
 it('filters by month and year, including the last day', () => { expect(filterByPeriod(transactions, '2026-10').map(t => t.id)).toEqual(['oct']); expect(filterByPeriod(transactions, '2026-11')).toHaveLength(8); });
 it('recalculates cards for the selected month', () => { expect(totals(filterByPeriod(transactions, '2026-10'))).toEqual({ income: 300, expense: 0, balance: 300 }); });
 it('recalculates category expenses for the selected month', () => { expect(categoryTotals(filterByPeriod(transactions, '2025-11')).map(c => ({ name: c.name, value: c.value }))).toEqual([{ name: 'Moradia', value: 50 }]); });
 it('recalculates the bar chart for the selected month', () => { expect(monthlyTotals(transactions, '2026-10')).toEqual([{ month: 'out./26', income: 300, expense: 0 }]); });
 it('keeps months without transactions at zero', () => { expect(filterByPeriod(transactions, '2026-09')).toEqual([]); expect(totals(filterByPeriod(transactions, '2026-09'))).toEqual({ income: 0, expense: 0, balance: 0 }); });
 it('includes older recorded periods and sorts newest first', () => { expect(availablePeriods(transactions, reference)).toEqual(['2026-11', '2026-10', '2026-09', '2026-08', '2026-07', '2026-06', '2025-11']); });
});
