import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { ArrowRight, LockKeyhole } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Brand } from '@/features/finance/brand';
export const Route = createFileRoute('/reset-password')({
  head: () => ({ meta: [{ title: 'Nova senha | VERBA' }, { name: 'description', content: 'Defina uma nova senha para sua conta VERBA.' }, { property: 'og:title', content: 'Nova senha | VERBA' }, { property: 'og:description', content: 'Recupere o acesso à sua conta VERBA com uma nova senha.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: ResetPassword,
});
function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (password !== confirm) { toast.error('As senhas não conferem.'); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) { toast.error(error.message.includes('session') ? 'Link inválido ou expirado. Peça um novo.' : 'Não foi possível alterar a senha.'); return; }
    toast.success('Senha alterada com sucesso!');
    navigate({ to: '/dashboard' });
  }
  return <main className="login-page"><div className="login-center"><section className="login-card">
    <Brand /><h1>Crie uma nova senha.</h1><p>Digite e confirme sua nova senha de acesso.</p>
    <form onSubmit={submit} className="form-fields">
      <label className="field">Nova senha<div className="input-with-icon"><LockKeyhole /><Input type="password" required minLength={6} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} /></div></label>
      <label className="field">Confirmar senha<div className="input-with-icon"><LockKeyhole /><Input type="password" required minLength={6} autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} /></div></label>
      <Button type="submit" disabled={busy} className="h-11 w-full mt-2">Salvar nova senha<ArrowRight /></Button>
    </form>
  </section></div></main>;
}
