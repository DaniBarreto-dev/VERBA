import { useRef, useState, type FormEvent } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Camera, Download, Save, ShieldCheck, Trash2, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';
import { deleteOwnAccount, exportAccount } from '@/lib/profile.functions';
import { useFinance } from './provider';
import { profileNameSchema, validatePhoto } from './profile-rules';

export function ProfileModal({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const finance = useFinance();
  const [name, setName] = useState(finance.name);
  const [email, setEmail] = useState(finance.email);
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const exportData = useServerFn(exportAccount);
  const deleteAccount = useServerFn(deleteOwnAccount);
  const navigate = useNavigate();

  async function run(action: () => Promise<void>) {
    setBusy(true);
    try { await action(); }
    catch (error) { toast.error(error instanceof Error ? error.message : 'Não foi possível concluir. Tente novamente.'); }
    finally { setBusy(false); }
  }
  async function uploadPhoto(file: File) {
    validatePhoto(file);
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw new Error('Entre novamente para alterar seu perfil.');
    const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
    const path = `${data.user.id}/${crypto.randomUUID()}.${extension}`;
    const uploaded = await supabase.storage.from('profile-photos').upload(path, file, { contentType: file.type });
    if (uploaded.error) throw new Error('Não foi possível enviar a foto.');
    const saved = await supabase.from('profiles').update({ avatar_path: path }).eq('id', data.user.id).select('id').single();
    if (saved.error) {
      await supabase.storage.from('profile-photos').remove([path]);
      throw new Error('Não foi possível salvar a foto.');
    }
    if (finance.avatarPath) await supabase.storage.from('profile-photos').remove([finance.avatarPath]);
    await finance.reloadProfile(); toast.success('Foto atualizada.');
  }
  function saveName(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      const parsed = profileNameSchema.safeParse(name);
      if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? 'Nome inválido.');
      const { data } = await supabase.auth.getUser();
      if (!data.user) throw new Error('Entre novamente.');
      const saved = await supabase.from('profiles').update({ name: parsed.data }).eq('id', data.user.id).select('id').single();
      if (saved.error) throw new Error('Não foi possível salvar seu nome.');
      await finance.reloadProfile(); toast.success('Perfil atualizado.');
    });
  }
  function changeEmail(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      const result = await supabase.auth.updateUser({ email: email.trim() }, { emailRedirectTo: window.location.origin });
      if (result.error) throw new Error('Não foi possível alterar o e-mail. Confira o endereço e tente novamente.');
      if (result.data.user.email === email.trim()) { setPendingEmail(''); toast.success('E-mail atualizado.'); }
      else { setPendingEmail(email.trim()); toast.success('Confirme a alteração pelos links enviados por e-mail.'); }
    });
  }
  function changePassword(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      if (password !== confirm) throw new Error('As novas senhas não conferem.');
      const { error } = await supabase.auth.updateUser({ password, current_password: currentPassword });
      if (error) throw new Error('Não foi possível alterar a senha. Confira a senha atual e escolha uma nova senha segura.');
      setPassword(''); setConfirm(''); setCurrentPassword(''); toast.success('Senha alterada.');
    });
  }
  return <><Dialog open={open} onOpenChange={value => { if (!busy) onOpenChange(value); }}>
    <DialogContent className={finance.dark ? 'dark' : ''}>
      <DialogHeader><DialogTitle>Meu perfil</DialogTitle><DialogDescription>Conta e privacidade · VERBA</DialogDescription></DialogHeader>
      <Tabs defaultValue="profile" className="min-w-0">
        <TabsList className="grid w-full grid-cols-3"><TabsTrigger value="profile">Perfil</TabsTrigger><TabsTrigger value="security">Segurança</TabsTrigger><TabsTrigger value="privacy">Privacidade</TabsTrigger></TabsList>
        <TabsContent value="profile" className="space-y-5 pt-3">
          <div className="flex items-center gap-4"><div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent text-xl font-semibold text-primary">{finance.avatarUrl ? <img src={finance.avatarUrl} alt="Sua foto de perfil" className="h-full w-full object-cover" /> : finance.name.slice(0, 2).toUpperCase()}</div><div className="min-w-0 space-y-2"><Button variant="outline" disabled={busy} onClick={() => fileInput.current?.click()}><Camera size={16} />Alterar foto</Button><p className="text-xs text-muted-foreground">JPG, PNG ou WebP · até 2 MB</p></div></div>
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Foto de perfil" className="hidden" onChange={event => { const file = event.target.files?.[0]; if (file) void run(() => uploadPhoto(file)); event.target.value = ''; }} />
          <form onSubmit={saveName} className="space-y-4"><label className="field">Nome<Input value={name} onChange={event => setName(event.target.value)} required maxLength={100} autoComplete="name" /></label><p className="break-all text-sm text-muted-foreground">{finance.email}</p><Button type="submit" disabled={busy}><Save size={16} />Salvar perfil</Button></form>
        </TabsContent>
        <TabsContent value="security" className="space-y-5 pt-3">
          <form onSubmit={changeEmail} className="space-y-3"><label className="field">E-mail<Input type="email" required autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} /></label><Button type="submit" variant="outline" disabled={busy || email.trim() === finance.email}>Alterar e-mail</Button>{pendingEmail && <p role="status" className="break-words text-sm text-muted-foreground">Alteração para {pendingEmail} aguardando confirmação. Verifique o e-mail atual e o novo.</p>}</form>
          <form onSubmit={changePassword} className="space-y-3 border-t pt-4"><h3 className="flex items-center gap-2 font-semibold"><ShieldCheck size={16} />Alterar senha</h3><label className="field">Senha atual<Input type="password" required autoComplete="current-password" value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} /></label><label className="field">Nova senha<Input type="password" required minLength={6} autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} /></label><label className="field">Confirmar nova senha<Input type="password" required minLength={6} autoComplete="new-password" value={confirm} onChange={event => setConfirm(event.target.value)} /></label><Button type="submit" disabled={busy}>Salvar nova senha</Button></form>
        </TabsContent>
        <TabsContent value="privacy" className="space-y-5 pt-3">
          <section className="space-y-3"><h3 className="flex items-center gap-2 font-semibold"><UserRound size={16} />Seus dados</h3><p className="text-sm text-muted-foreground">Cadastro, foto, todas as movimentações e bancos conectados. Senhas não são incluídas.</p><Button variant="outline" disabled={busy} onClick={() => { void run(async () => { const data = await exportData(); const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })); const link = document.createElement('a'); link.href = url; link.download = 'verba-meus-dados.json'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); toast.success('Seus dados foram exportados.'); }); }}><Download size={16} />Exportar meus dados</Button></section>
          <section className="space-y-3 border-t pt-5"><h3 className="font-semibold text-destructive">Excluir conta</h3><p className="text-sm text-muted-foreground">Seu cadastro, foto, movimentações e conexões salvas no VERBA serão apagados definitivamente. Isso não encerra suas contas nos bancos.</p><Button variant="destructive" disabled={busy} onClick={() => { setConfirmation(''); setDeleting(true); }}><Trash2 size={16} />Excluir minha conta</Button></section>
        </TabsContent>
      </Tabs>
      {busy && <p role="status" className="text-sm text-muted-foreground">Aguarde…</p>}
    </DialogContent>
  </Dialog>
  <AlertDialog open={deleting} onOpenChange={value => { if (!busy) setDeleting(value); }}><AlertDialogContent className={finance.dark ? 'dark' : ''}><AlertDialogHeader><AlertDialogTitle>Excluir sua conta para sempre?</AlertDialogTitle><AlertDialogDescription>Todos os seus dados ativos no VERBA serão apagados. Não será possível recuperar a conta. Exporte seus dados antes de continuar.</AlertDialogDescription></AlertDialogHeader><label className="field">Digite EXCLUIR para confirmar<Input value={confirmation} autoComplete="off" onChange={event => setConfirmation(event.target.value)} disabled={busy} /></label><div className="flex flex-col gap-2 sm:flex-row sm:justify-end"><Button variant="outline" disabled={busy} onClick={() => setDeleting(false)}>Cancelar</Button><Button variant="destructive" disabled={busy || confirmation !== 'EXCLUIR'} onClick={() => { void run(async () => { await deleteAccount({ data: { confirmation: 'EXCLUIR' } }); await supabase.auth.signOut({ scope: 'local' }); setDeleting(false); onOpenChange(false); toast.success('Sua conta e seus dados foram excluídos.'); await navigate({ to: '/', replace: true }); }); }}>{busy ? 'Excluindo…' : 'Excluir definitivamente'}</Button></div></AlertDialogContent></AlertDialog></>;
}