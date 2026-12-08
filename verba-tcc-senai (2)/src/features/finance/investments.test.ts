import { describe, expect, it } from 'vitest';
import { allocation, emergencyReserve, investedShare, investedTotal, pluggyAssetClass, pluggyInvestmentAmount, type Investment } from './investments';
import type { Transaction } from './model';
const items: Investment[] = [
  { id: '1', name: 'CDB', asset_class: 'Renda Fixa / CDB', institution: 'Nubank', amount: 1250, date: '2026-12-01' },
  { id: '2', name: 'PETR4', asset_class: 'Ações / FIIs', institution: 'XP', amount: 750, date: '2026-12-02' },
];
const expense = (id: string, date: string, amount: number): Transaction => ({ id, description: 'Despesa', category: 'Moradia', date, amount, type: 'expense' });
describe('investments', () => {
  it('sums invested amounts', () => { expect(investedTotal(items)).toBe(2000); });
  it('splits allocation by asset class', () => { expect(allocation(items).map(a => [a.name, a.percent])).toEqual([['Renda Fixa / CDB', 63], ['Ações / FIIs', 38]]); });
  it('computes invested share of total wealth, ignoring negative balance', () => { expect(investedShare(1250, 3750)).toBe(25); expect(investedShare(1000, -500)).toBe(100); expect(investedShare(0, 0)).toBe(0); });
  it('maps Pluggy assets to their official classes', () => {
    expect(pluggyAssetClass({ type: 'FIXED_INCOME', subtype: 'TREASURY', name: 'Tesouro Selic' })).toBe('Tesouro Direto');
    expect(pluggyAssetClass({ type: 'FIXED_INCOME', subtype: 'CDB', name: 'CDB 100% CDI' })).toBe('Renda Fixa / CDB');
    expect(pluggyAssetClass({ type: 'MUTUAL_FUND', subtype: 'FIXED_INCOME_FUND', name: 'Fundo RF' })).toBe('Fundos de Renda Fixa');
    expect(pluggyAssetClass({ type: 'EQUITY', subtype: 'STOCK', name: 'PETR4' })).toBe('Ações / FIIs');
  });
  it('uses the current net balance and falls back to the gross amount', () => {
    expect(pluggyInvestmentAmount({ balance: 1359.39, amount: 1500 })).toBe(1359.39);
    expect(pluggyInvestmentAmount({ balance: null, amount: 1500 })).toBe(1500);
    expect(pluggyInvestmentAmount({ balance: 0, amount: 0 })).toBe(0);
  });
  it('covers 6.5 months using only reserve assets and six calendar months of expenses', () => {
    const reserveItems: Investment[] = [
      { id: 'r1', name: 'CDB', asset_class: 'Renda Fixa / CDB', institution: 'Banco', amount: 600, date: '2026-12-01' },
      { id: 'r2', name: 'Tesouro', asset_class: 'Tesouro Direto', institution: 'Banco', amount: 400, date: '2026-12-01' },
      { id: 'r3', name: 'Fundo RF', asset_class: 'Fundos de Renda Fixa', institution: 'Banco', amount: 200, date: '2026-12-01' },
      { id: 'r4', name: 'Poupança', asset_class: 'Poupança', institution: 'Banco', amount: 100, date: '2026-12-01' },
      { id: 'x1', name: 'Ações', asset_class: 'Ações / FIIs', institution: 'Banco', amount: 5000, date: '2026-12-01' },
      { id: 'x2', name: 'Multimercado', asset_class: 'Fundos', institution: 'Banco', amount: 5000, date: '2026-12-01' },
    ];
    const result = emergencyReserve(reserveItems, [expense('1', '2026-07-10', 300), expense('2', '2026-09-10', 600), expense('3', '2026-12-10', 300), expense('4', '2026-06-10', 9999)], new Date('2026-12-15T12:00:00'));
    expect(result).toEqual({ amount: 1300, monthlyCost: 200, months: 6.5, progress: 100, status: 'Meta alcançada' });
  });
  it('marks a reserve below three months as attention and caps the meter at 100%', () => {
    const low = emergencyReserve([{ ...items[0]!, amount: 400 }], [expense('1', '2026-12-10', 1200)], new Date('2026-12-15T12:00:00'));
    expect(low.months).toBe(2); expect(low.progress).toBe(33); expect(low.status).toBe('Atenção');
    const high = emergencyReserve([{ ...items[0]!, amount: 2400 }], [expense('1', '2026-12-10', 1200)], new Date('2026-12-15T12:00:00'));
    expect(high.progress).toBe(100); expect(high.status).toBe('Meta alcançada');
  });
  it('does not invent coverage when there is no expense history', () => {
    const result = emergencyReserve(items, [], new Date('2026-12-15T12:00:00'));
    expect(result.months).toBeNull(); expect(result.status).toBe('Sem histórico');
  });
});
