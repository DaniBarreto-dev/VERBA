export type Transaction = { id: string; description: string; category: string; date: string; amount: number; type: 'income' | 'expense'; source_bank?: string };
export const expenseCategories = ['Alimentação', 'Moradia', 'Transporte', 'Lazer', 'Educação'];
export const initialTransactions: Transaction[] = [
  { id: '1', description: 'Salário mensal', category: 'Salário', date: '2026-11-05', amount: 5500, type: 'income' },
  { id: '2', description: 'Projeto freelance', category: 'Freelance', date: '2026-11-12', amount: 1200, type: 'income' },
  { id: '3', description: 'Aluguel do apartamento', category: 'Moradia', date: '2026-11-10', amount: 1500, type: 'expense' },
  { id: '4', description: 'Compras no supermercado', category: 'Alimentação', date: '2026-11-14', amount: 420.5, type: 'expense' },
  { id: '5', description: 'Combustível', category: 'Transporte', date: '2026-11-15', amount: 180, type: 'expense' },
  { id: '6', description: 'Cinema e jantar', category: 'Lazer', date: '2026-11-16', amount: 150, type: 'expense' },
  { id: '7', description: 'Curso de inglês', category: 'Educação', date: '2026-11-17', amount: 280, type: 'expense' },
  { id: '8', description: 'Almoço no restaurante', category: 'Alimentação', date: '2026-11-18', amount: 65, type: 'expense' },
];
export const currency = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export function totals(transactions: Transaction[]) {
  const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  return { income, expense, balance: income - expense };
}
export function categoryTotals(transactions: Transaction[]) {
  return expenseCategories.map((name, index) => ({ name, value: transactions.filter(t => t.type === 'expense' && t.category === name).reduce((sum, t) => sum + t.amount, 0), color: `var(--category-${index + 1})` })).filter(c => c.value > 0);
}
export function filterByPeriod(transactions: Transaction[], period: string) {
  return period === 'all' ? transactions : transactions.filter(t => t.date.slice(0, 7) === period);
}
export function periodLabel(period: string) {
  if (period === 'all') return 'Todos os períodos';
  const label = new Date(`${period}-01T12:00:00`).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  return label.charAt(0).toUpperCase() + label.slice(1).replace(' de ', '/');
}
export function availablePeriods(transactions: Transaction[], reference = new Date()) {
  const periods = new Set(transactions.map(t => t.date.slice(0, 7)));
  for (let offset = 0; offset < 6; offset++) {
    const date = new Date(reference.getFullYear(), reference.getMonth() - offset, 1);
    periods.add(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  }
  return [...periods].sort((a, b) => b.localeCompare(a));
}
export function monthlyTotals(transactions: Transaction[], period = 'all', reference = new Date()) {
  const periods = period === 'all' ? availablePeriods(transactions, reference).reverse() : [period];
  return periods.map(key => {
    const current = totals(filterByPeriod(transactions, key));
    const month = new Date(`${key}-01T12:00:00`).toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }).replace(' de ', '/');
    return { month, income: current.income, expense: current.expense };
  });
}
