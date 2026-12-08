import { useState, type FormEvent } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { Pencil, PiggyBank, Plus, ShieldCheck, Target, Trash2, TrendingUp, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { currency } from './model';
import { allocation, assetClasses, emergencyReserve, investedShare, investedTotal, type Investment } from './investments';
import { useFinance } from './provider';

export function InvestmentsPanel({ balance }: { balance: number }) {
  const { investments, transactions, saveInvestment, deleteInvestment, dark } = useFinance();
  const [editing, setEditing] = useState<Investment | null>(null);
  const [open, setOpen] = useState(false);
  const [removing, setRemoving] = useState<Investment | null>(null);
  const [saving, setSaving] = useState(false);
  const total = investedTotal(investments);
  const slices = allocation(investments);
  const share = investedShare(total, balance);
  const reserve = emergencyReserve(investments, transactions);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const amount = Number(d.get('amount'));
    const name = String(d.get('name')).trim();
    if (!name || !Number.isFinite(amount) || amount <= 0) return;
    setSaving(true);
    const ok = await saveInvestment({ name, amount, asset_class: String(d.get('asset_class')), institution: String(d.get('institution')).trim(), date: String(d.get('date')) }, editing?.id);
    setSaving(false);
    if (!ok) { toast.error('Não foi possível salvar o investimento.'); return; }
    toast.success(editing ? 'Investimento atualizado.' : 'Investimento adicionado.');
    setOpen(false); setEditing(null);
  }
  const cards = [
    { title: 'Total investido', value: currency(total), icon: PiggyBank, kind: 'income', foot: `${investments.length} ativos registrados` },
    { title: 'Parte investida do patrimônio', value: `${share}%`, icon: TrendingUp, kind: 'balance', foot: 'investido ÷ (saldo + investido)' },
    { title: 'Patrimônio total', value: currency(total + Math.max(balance, 0)), icon: Wallet, kind: 'balance', foot: 'saldo em conta + investimentos' },
  ];
  return <>
    <div className="page-heading"><div><h1>Investimentos</h1><p>Acompanhe seus aportes e como seu dinheiro está distribuído.</p></div><Button onClick={() => { setEditing(null); setOpen(true); }}><Plus />Novo investimento</Button></div>
    <section className="summary-grid" aria-label="Resumo de investimentos">{cards.map(c => <div key={c.title} className={`summary-card ${c.kind}`}><div className="summary-head"><span>{c.title}</span><span className="summary-icon"><c.icon size={20} /></span></div><div className="summary-amount">{c.value}</div><div className="summary-foot">{c.foot}</div></div>)}</section>
    <section className={`reserve-card reserve-${reserve.status === 'Meta alcançada' ? 'complete' : reserve.status === 'Em construção' ? 'progress' : 'attention'}`} aria-label="Reserva de emergência">
      <div className="reserve-heading"><div><h2><ShieldCheck size={19} />Reserva de emergência</h2><p>Renda Fixa, Tesouro, Fundos de Renda Fixa e Poupança.</p></div><span className="reserve-status">{reserve.status}</span></div>
      <div className="reserve-content"><div className="reserve-coverage"><span>Sua reserva cobre</span><strong>{reserve.months === null ? '—' : reserve.months.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} <small>{reserve.months === 1 ? 'mês' : 'meses'}</small></strong></div><div className="reserve-values"><span><b>{currency(reserve.amount)}</b> em aplicações elegíveis</span><span><b>{currency(reserve.monthlyCost)}</b> de custo médio mensal</span></div></div>
      <div className="reserve-track" role="progressbar" aria-label="Progresso para a meta de seis meses" aria-valuemin={0} aria-valuemax={100} aria-valuenow={reserve.progress}><span style={{ width: `${reserve.progress}%` }} /></div>
      <div className="reserve-scale"><span>0 mês</span><span>Meta recomendada: 6 meses</span></div>
      <p className="reserve-note">{reserve.months === null ? 'Registre despesas para calcular sua média e a cobertura da reserva.' : 'Cálculo: aplicações elegíveis ÷ média de despesas dos últimos 6 meses.'}</p>
    </section>
    <div className="charts-grid inv-grid">
      <section className="chart-panel"><h2 className="flex items-center gap-2"><Target size={16} />Alocação por classe</h2>{slices.length ? <div className="donut-layout"><div className="donut-wrap" style={{ height: 180 }}><ResponsiveContainer><PieChart><Pie data={slices} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="95%" stroke="none">{slices.map(s => <Cell key={s.name} fill={s.color} />)}</Pie></PieChart></ResponsiveContainer></div><div className="category-legend">{slices.map(s => <div key={s.name} className="category-item"><span className="category-name"><i className="category-dot" style={{ background: s.color }} />{s.name}</span><span className="category-number">{currency(s.value)}<small>{s.percent}%</small></span></div>)}</div></div> : <div className="empty-state">Adicione um investimento para ver a alocação.</div>}</section>
      <section className="chart-panel"><h2>Seus ativos</h2>{investments.length ? <ul className="inv-list">{investments.map(i => <li key={i.id} className="inv-item"><div className="min-w-0"><b className="block truncate">{i.name}</b><span className="text-xs text-muted-foreground">{i.asset_class}{i.institution ? ` · ${i.institution}` : ''} · {i.date.split('-').reverse().join('/')}{i.external_id ? ' · sincronizado' : ''}</span></div><span className="text-income font-semibold shrink-0">{currency(i.amount)}</span><div className="flex shrink-0"><Button size="icon" variant="ghost" aria-label={`Editar ${i.name}`} onClick={() => { setEditing(i); setOpen(true); }}><Pencil size={15} /></Button><Button size="icon" variant="ghost" className="hover:text-destructive" aria-label={`Excluir ${i.name}`} onClick={() => setRemoving(i)}><Trash2 size={15} /></Button></div></li>)}</ul> : <div className="empty-state">Nenhum investimento ainda. Conecte um banco ou adicione um ativo manualmente.</div>}</section>
    </div>
    <Dialog open={open} onOpenChange={v => { setOpen(v); if (!v) setEditing(null); }}><DialogContent key={editing?.id ?? 'new'} className={dark ? 'dark' : ''}><DialogHeader><DialogTitle>{editing ? 'Editar investimento' : 'Novo investimento'}</DialogTitle><DialogDescription>Registre um ativo, como um CDB ou Tesouro Direto.</DialogDescription></DialogHeader>
      <form onSubmit={submit} className="grid gap-4">
        {editing?.external_id && <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">Este ativo veio do banco. Na próxima sincronização, seus dados serão atualizados.</p>}
        <label className="field">Nome do ativo<Input name="name" required maxLength={100} placeholder="Ex: CDB 100% CDI" defaultValue={editing?.name} /></label>
        <div className="form-two-cols"><label className="field">Classe<select name="asset_class" className="form-select" defaultValue={editing?.asset_class ?? assetClasses[0]}>{assetClasses.map(c => <option key={c}>{c}</option>)}</select></label><label className="field">Instituição<Input name="institution" maxLength={60} placeholder="Ex: Nubank" defaultValue={editing?.institution} /></label></div>
        <div className="form-two-cols"><label className="field">Valor atual (R$)<Input name="amount" type="number" step="0.01" min="0.01" required defaultValue={editing?.amount} /></label><label className="field">Data de referência<Input name="date" type="date" required defaultValue={editing?.date ?? new Date().toISOString().slice(0, 10)} /></label></div>
        <Button type="submit" disabled={saving}>{editing ? 'Salvar alterações' : 'Adicionar investimento'}</Button>
      </form></DialogContent></Dialog>
    <AlertDialog open={!!removing} onOpenChange={v => { if (!v) setRemoving(null); }}><AlertDialogContent className={dark ? 'dark' : ''}><AlertDialogHeader><AlertDialogTitle>Excluir este investimento?</AlertDialogTitle><AlertDialogDescription>{removing ? `${removing.name} (${currency(removing.amount)}) será removido. Essa ação não pode ser desfeita.` : ''}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction className="bg-destructive text-white hover:bg-destructive/90" onClick={async () => { if (!removing) return; const ok = await deleteInvestment(removing.id); if (ok) toast.success('Investimento excluído.'); else toast.error('Não foi possível excluir.'); setRemoving(null); }}>Excluir</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </>;
}
