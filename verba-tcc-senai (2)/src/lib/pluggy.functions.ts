import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { createConnectToken, fetchItemData } from './pluggy.server';
import { pluggyCategory } from '@/features/finance/pluggy-map';
import { pluggyAssetClass, pluggyInvestmentAmount } from '@/features/finance/investments';
import { onlyNew } from '@/features/finance/dedupe';

export const getPluggyConnectToken = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async () => ({ token: await createConnectToken() }));

export const syncPluggyItem = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ itemId: z.string().min(1).max(100) }).parse(d))
  .handler(async ({ data, context }) => {
    const { bankName, txs, investments, investmentError } = await fetchItemData(data.itemId);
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

    const today = new Date().toISOString().slice(0, 10);
    const investmentRows = investments.map(investment => {
      const label = (investment.name || investment.code || 'Investimento').trim();
      return {
        user_id: userId,
        external_id: investment.id,
        name: (label || 'Investimento').slice(0, 100),
        asset_class: pluggyAssetClass(investment),
        institution: bankName.slice(0, 60),
        amount: pluggyInvestmentAmount(investment),
        date: investment.date?.slice(0, 10) || today,
      };
    }).filter(investment => investment.amount > 0);
    if (investmentRows.length) {
      const { error } = await supabase.from('investments').upsert(investmentRows, { onConflict: 'user_id,external_id' });
      if (error) { console.error('[pluggy] investment upsert failed', error); throw new Error('Falha ao salvar investimentos'); }
    }

    const { data: conn } = await supabase.from('bank_connections').select('id').eq('bank', bankName).maybeSingle();
    if (conn) await supabase.from('bank_connections').update({ last_sync: new Date().toISOString() }).eq('id', conn.id);
    else await supabase.from('bank_connections').insert({ user_id: userId, bank: bankName });
    return { bankName, imported: fresh.length, skipped, importedInvestments: investmentRows.length, investmentError };
  });
