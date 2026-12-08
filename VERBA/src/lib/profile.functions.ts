import { createServerFn } from '@tanstack/react-start';
import { getRequest } from '@tanstack/react-start/server';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { deleteAccountSchema } from '@/features/finance/profile-rules';

export const exportAccount = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const token = getRequest().headers.get('authorization')?.replace(/^Bearer /, '');
    if (!token) throw new Error('Entre novamente para exportar seus dados.');
    const { data: auth, error: authError } = await context.supabase.auth.getUser(token);
    if (authError || auth.user?.id !== context.userId) throw new Error('Sessão inválida. Entre novamente.');
    const [profile, transactions, banks, investments] = await Promise.all([
      context.supabase.from('profiles').select('*').eq('id', context.userId).single(),
      context.supabase.from('transactions').select('*').eq('user_id', context.userId).order('date'),
      context.supabase.from('bank_connections').select('*').eq('user_id', context.userId),
      context.supabase.from('investments').select('*').eq('user_id', context.userId).order('date'),
    ]);
    if (profile.error || transactions.error || banks.error || investments.error) throw new Error('Não foi possível exportar todos os dados.');
    let photo: { mimeType: string; base64: string } | null = null;
    if (profile.data.avatar_path) {
      const { data, error } = await context.supabase.storage.from('profile-photos').download(profile.data.avatar_path);
      if (error || !data) throw new Error('Não foi possível incluir sua foto na exportação.');
      photo = { mimeType: data.type, base64: btoa(Array.from(new Uint8Array(await data.arrayBuffer()), byte => String.fromCharCode(byte)).join('')) };
    }
    return { exportedAt: new Date().toISOString(), account: { id: auth.user.id, email: auth.user.email, createdAt: auth.user.created_at }, profile: profile.data, photo, transactions: transactions.data, banks: banks.data, investments: investments.data };
  });

export const deleteOwnAccount = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(input => deleteAccountSchema.parse(input))
  .handler(async ({ context }) => {
    // Revalidate with Auth, not just a cached JWT: a deleted/revoked user cannot act.
    const token = getRequest().headers.get('authorization')?.replace(/^Bearer /, '');
    if (!token) throw new Error('Entre novamente para excluir sua conta.');
    const { data, error } = await context.supabase.auth.getUser(token);
    if (error || data.user?.id !== context.userId) throw new Error('Sessão inválida. Entre novamente.');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    // The owner comes exclusively from the verified session, never from input.
    while (true) {
      const files = await supabaseAdmin.storage.from('profile-photos').list(context.userId, { limit: 100 });
      if (files.error) throw new Error('Não foi possível remover suas fotos. Tente novamente.');
      if (!files.data.length) break;
      const removed = await supabaseAdmin.storage.from('profile-photos').remove(files.data.map(file => `${context.userId}/${file.name}`));
      if (removed.error) throw new Error('Não foi possível remover suas fotos. Tente novamente.');
    }
    // Foreign keys cascade in one transaction: profile, transactions and banks.
    const result = await supabaseAdmin.auth.admin.deleteUser(context.userId);
    if (result.error) throw new Error('Não foi possível excluir a conta. Tente novamente.');
    return { deleted: true };
  });