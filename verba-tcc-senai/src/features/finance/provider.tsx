import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Transaction } from './model';
export type BankConnection = { id: string; bank: string; last_sync: string };
type NewTx = Omit<Transaction, 'id'> & { source_bank?: string };
type FinanceValue = {
  ready: boolean; signedIn: boolean; signOut: () => Promise<void>;
  name: string; dark: boolean; setDark: (value: boolean) => void;
  transactions: Transaction[]; reload: () => Promise<void>; addTransaction: (value: NewTx) => Promise<void>; deleteTransaction: (id: string) => Promise<void>; updateTransaction: (id: string, value: Omit<Transaction, 'id' | 'source_bank'>) => Promise<boolean>;
  banks: BankConnection[]; disconnectBank: (bank: string) => Promise<boolean>;
};
// Mantém o mesmo contexto entre recargas a quente para não quebrar telas já abertas.
const g = globalThis as unknown as { __verbaFinanceCtx?: ReturnType<typeof createContext<FinanceValue | null>> };
const FinanceContext = g.__verbaFinanceCtx ?? (g.__verbaFinanceCtx = createContext<FinanceValue | null>(null));
const toTx = (r: { id: string; description: string; category: string; date: string; amount: number; type: string; source_bank?: string | null }): Transaction => ({ id: r.id, description: r.description, category: r.category, date: r.date, amount: Number(r.amount), type: r.type as Transaction['type'], ...(r.source_bank ? { source_bank: r.source_bank } : {}) });
export function FinanceProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [name, setName] = useState('Aluno');
  const [dark, setDark] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [banks, setBanks] = useState<BankConnection[]>([]);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, session) => { setUserId(session?.user.id ?? null); setReady(true); });
    supabase.auth.getSession().then(({ data }) => { setUserId(data.session?.user.id ?? null); setReady(true); });
    return () => data.subscription.unsubscribe();
  }, []);
  const reload = async () => { const { data } = await supabase.from('transactions').select('*').order('date', { ascending: false }); setTransactions((data ?? []).map(toTx)); const { data: b } = await supabase.from('bank_connections').select('id, bank, last_sync').order('connected_at'); setBanks(b ?? []); };
  useEffect(() => {
    if (!userId) { setTransactions([]); setBanks([]); return; }
    void reload();
    supabase.from('profiles').select('name').eq('id', userId).maybeSingle().then(({ data }) => setName(data?.name || 'Aluno'));
  }, [userId]);
  return <FinanceContext.Provider value={{ ready, signedIn: !!userId, name, dark, setDark, transactions, reload, banks,
    disconnectBank: async bank => { const { error: e1 } = await supabase.from('transactions').delete().eq('source_bank', bank); if (e1) return false; const { error: e2 } = await supabase.from('bank_connections').delete().eq('bank', bank); if (e2) return false; setTransactions(items => items.filter(t => t.source_bank !== bank)); setBanks(items => items.filter(b => b.bank !== bank)); return true; },
    signOut: async () => { await supabase.auth.signOut(); },
    addTransaction: async value => { const { data, error } = await supabase.from('transactions').insert(value).select().single(); if (!error && data) setTransactions(items => [toTx(data), ...items]); },
    updateTransaction: async (id, value) => { const { data, error } = await supabase.from('transactions').update(value).eq('id', id).select().single(); if (error || !data) return false; setTransactions(items => items.map(t => t.id === id ? toTx(data) : t)); return true; },
    deleteTransaction: async id => { const { error } = await supabase.from('transactions').delete().eq('id', id); if (!error) setTransactions(items => items.filter(t => t.id !== id)); },
  }}><div className={dark ? 'dark app-theme' : 'app-theme'}>{children}</div></FinanceContext.Provider>;
}
export function useFinance() { const context = useContext(FinanceContext); if (!context) throw new Error('FinanceProvider is required'); return context; }
