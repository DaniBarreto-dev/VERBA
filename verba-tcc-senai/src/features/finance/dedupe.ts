type TxKey = { date: string; description: string; amount: number | string };
export const txKey = (t: TxKey) => `${t.date.slice(0, 10)}|${t.description.trim().toLocaleLowerCase('pt-BR')}|${Math.abs(Number(t.amount)).toFixed(2)}`;
/** Mantém apenas as movimentações novas, ignorando as que já existem e as repetidas no próprio lote. */
export function onlyNew<T extends TxKey>(incoming: T[], existing: TxKey[]): { fresh: T[]; skipped: number } {
  const seen = new Set(existing.map(txKey));
  const fresh: T[] = [];
  for (const t of incoming) { const k = txKey(t); if (seen.has(k)) continue; seen.add(k); fresh.push(t); }
  return { fresh, skipped: incoming.length - fresh.length };
}
