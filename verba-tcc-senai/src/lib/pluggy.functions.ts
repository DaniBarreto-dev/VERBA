import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { createConnectToken, fetchItemTransactions } from './pluggy.server';
import { pluggyCategory } from '@/features/finance/pluggy-map';
import { onlyNew } from '@/features/finance/dedupe';

export const getPluggyConnectToken = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async () => ({ token: await createConnectToken() }));

export const syncPluggyItem = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ itemId: z.string().min(1).max(100) }).parse(d))
  .handler(async ({ data, context }) => {
    const { bankName, txs } = await fetchItemTransactions(data.itemId);
    const { supabase, userId } = context;
    const rows = txs.map((t) => ({
      user_id: userId,
      description: (t.description || 'Movimentação').slice(0, 200),
      category: pluggyCategory(t.category, t.type === 'CREDIT'),
      date: t.date.slice(0, 10),
      amount: Math.abs(Number(t.amount)),
      type: t.type === 'CREDIT' ? 'income' : 'expense',
      source_bank: bankName,
    }));
    const { data: existing, error: readError } = await supabase.from('transactions').select('date, description, amount');
    if (readError) { console.error('[pluggy] read failed', readError); throw new Error('Falha ao ler transações'); }
    const { fresh, skipped } = onlyNew(rows, existing ?? []);
    if (fresh.length) {
      const { error } = await supabase.from('transactions').insert(fresh);
      if (error) { console.error('[pluggy] insert failed', error); throw new Error('Falha ao salvar transações'); }
    }
    const { data: conn } = await supabase.from('bank_connections').select('id').eq('bank', bankName).maybeSingle();
    if (conn) await supabase.from('bank_connections').update({ last_sync: new Date().toISOString() }).eq('id', conn.id);
    else await supabase.from('bank_connections').insert({ user_id: userId, bank: bankName });
    return { bankName, imported: fresh.length, skipped };
  });
