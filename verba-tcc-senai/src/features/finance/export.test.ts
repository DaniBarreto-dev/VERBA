import { describe, expect, it } from 'vitest';
import { transactionsCsv } from './export';
import { initialTransactions } from './model';

describe('VERBA CSV export', () => {
  it('writes a semicolon header with a UTF-8 BOM for Excel', () => {
    const csv = transactionsCsv([]);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv.replace('\uFEFF', '')).toBe('Descrição;Categoria;Data;Tipo;Valor\r\n');
  });

  it('exports every transaction with Brazilian date and decimal format', () => {
    const csv = transactionsCsv(initialTransactions);
    const lines = csv.replace('\uFEFF', '').trim().split('\r\n');
    expect(lines).toHaveLength(initialTransactions.length + 1);
    expect(lines).toContain('Salário mensal;Salário;05/11/2026;Entrada;5500,00');
    expect(lines).toContain('Compras no supermercado;Alimentação;14/11/2026;Saída;420,50');
  });

  it('lists the newest transaction first', () => {
    const lines = transactionsCsv(initialTransactions).replace('\uFEFF', '').trim().split('\r\n');
    const first = lines[1] ?? '';
    const last = lines[lines.length - 1] ?? '';
    expect(first.startsWith('Almoço no restaurante;')).toBe(true);
    expect(last.startsWith('Salário mensal;')).toBe(true);
  });

  it('wraps descriptions that contain a separator or a quote', () => {
    const csv = transactionsCsv([
      { id: 'x', description: 'Almoço; jantar', category: 'Alimentação', date: '2026-11-20', amount: 12.5, type: 'expense' },
      { id: 'y', description: 'Curso "inglês"', category: 'Educação', date: '2026-11-21', amount: 99, type: 'expense' },
    ]).replace('\uFEFF', '');
    expect(csv).toContain('"Almoço; jantar";Alimentação;20/11/2026;Saída;12,50');
    expect(csv).toContain('"Curso ""inglês""";Educação;21/11/2026;Saída;99,00');
  });
});
