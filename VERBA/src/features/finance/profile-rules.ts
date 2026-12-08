import { z } from 'zod';

export const deleteAccountSchema = z.object({ confirmation: z.literal('EXCLUIR') }).strict();
export const profileNameSchema = z.string().trim().min(1, 'Informe seu nome.').max(100, 'Use até 100 caracteres.');
export const photoTypes = ['image/jpeg', 'image/png', 'image/webp'];
export const photoLimit = 2 * 1024 * 1024;
export function validatePhoto(file: { type: string; size: number }) {
  if (!photoTypes.includes(file.type)) throw new Error('Escolha uma foto JPG, PNG ou WebP.');
  if (file.size > photoLimit) throw new Error('A foto deve ter no máximo 2 MB.');
}