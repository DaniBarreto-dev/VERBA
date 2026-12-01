import type { Transaction } from './model';

const label = (value: string) => {
  const needsQuotes = /[";\n]/.test(value);
  const escaped = value.replace(/"/g, '""');
  return needsQuotes ? `"${escaped}"` : escaped;
};

const decimal = (value: number) => value.toFixed(2).replace('.', ',');

export const transactionsCsv = (transactions: Transaction[]) => {
  const header = 'Descrição;Categoria;Data;Tipo;Valor';
  const rows = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(t => [
      label(t.description),
      label(t.category),
      label(t.date.split('-').reverse().join('/')),
      label(t.type === 'income' ? 'Entrada' : 'Saída'),
      decimal(t.amount),
    ].join(';'));
  return `\uFEFF${[header, ...rows].join('\r\n')}\r\n`;
};

export const downloadCsv = (csv: string, filename: string) => {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
};
