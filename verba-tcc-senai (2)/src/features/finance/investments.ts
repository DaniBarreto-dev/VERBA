import type { Transaction } from './model';

export type Investment = { id: string; name: string; asset_class: string; institution: string; amount: number; date: string; external_id?: string };
export type PluggyInvestment = {
  id: string;
  name?: string | null;
  code?: string | null;
  type?: string | null;
  subtype?: string | null;
  balance?: number | null;
  amount?: number | null;
  date?: string | null;
};

export const assetClasses = ['Renda Fixa / CDB', 'Tesouro Direto', 'Ações / FIIs', 'Fundos', 'Fundos de Renda Fixa', 'Poupança', 'Cripto', 'Previdência', 'Outros'];
export const emergencyAssetClasses = ['Renda Fixa / CDB', 'Tesouro Direto', 'Fundos de Renda Fixa', 'Poupança'];

export function investedTotal(items: Investment[]) { return items.reduce((sum, i) => sum + i.amount, 0); }
export function allocation(items: Investment[]) {
  const total = investedTotal(items);
  return assetClasses.map((name, index) => {
    const value = items.filter(i => i.asset_class === name).reduce((s, i) => s + i.amount, 0);
    return { name, value, percent: total ? Math.round((value / total) * 100) : 0, color: `var(--category-${(index % 5) + 1})` };
  }).filter(a => a.value > 0);
}
/** Percentual do patrimônio total (saldo + investido) que está investido. */
export function investedShare(invested: number, balance: number) {
  const base = invested + Math.max(balance, 0);
  return base > 0 ? Math.round((invested / base) * 100) : 0;
}

export function pluggyAssetClass(investment: Pick<PluggyInvestment, 'type' | 'subtype' | 'name'>) {
  const description = investment.name ?? '';
  if (/poupan/i.test(description)) return 'Poupança';
  if (investment.type === 'FIXED_INCOME') return investment.subtype === 'TREASURY' || /tesouro/i.test(description) ? 'Tesouro Direto' : 'Renda Fixa / CDB';
  if (investment.type === 'EQUITY' || investment.type === 'ETF') return 'Ações / FIIs';
  if (investment.type === 'MUTUAL_FUND') return investment.subtype === 'FIXED_INCOME_FUND' ? 'Fundos de Renda Fixa' : 'Fundos';
  if (investment.type === 'SECURITY') return 'Previdência';
  if (/bitcoin|cripto|crypto/i.test(description)) return 'Cripto';
  return 'Outros';
}

/** Usa o saldo líquido atual; quando ausente, usa o valor bruto informado. */
export function pluggyInvestmentAmount(investment: Pick<PluggyInvestment, 'balance' | 'amount'>) {
  const balance = Number(investment.balance);
  if (Number.isFinite(balance) && balance > 0) return balance;
  const amount = Number(investment.amount);
  return Number.isFinite(amount) && amount > 0 ? amount : 0;
}

/**
 * Reserva em aplicações de renda fixa dividida pelo custo médio mensal.
 * A média considera sempre seis meses civis, inclusive meses sem despesas.
 */
export function emergencyReserve(items: Investment[], transactions: Transaction[], reference = new Date()) {
  const periods = new Set(Array.from({ length: 6 }, (_, index) => {
    const date = new Date(reference.getFullYear(), reference.getMonth() - index, 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  }));
  const expenses = transactions.filter(t => t.type === 'expense' && periods.has(t.date.slice(0, 7))).reduce((sum, t) => sum + t.amount, 0);
  const monthlyCost = expenses / 6;
  const amount = investedTotal(items.filter(i => emergencyAssetClasses.includes(i.asset_class)));
  const months = monthlyCost > 0 ? amount / monthlyCost : null;
  return {
    amount,
    monthlyCost,
    months,
    progress: months === null ? 0 : Math.min(100, Math.round((months / 6) * 100)),
    status: months === null ? 'Sem histórico' : months >= 6 ? 'Meta alcançada' : months >= 3 ? 'Em construção' : 'Atenção',
  };
}
