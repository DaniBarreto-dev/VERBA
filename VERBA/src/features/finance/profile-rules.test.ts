import { describe, expect, it } from 'vitest';
import { deleteAccountSchema, profileNameSchema, validatePhoto } from './profile-rules';

describe('profile privacy rules', () => {
  it('requires the exact typed confirmation EXCLUIR', () => {
    expect(deleteAccountSchema.safeParse({ confirmation: 'excluir' }).success).toBe(false);
    expect(deleteAccountSchema.parse({ confirmation: 'EXCLUIR' })).toEqual({ confirmation: 'EXCLUIR' });
  });
  it('never accepts another account ID for deletion', () => {
    expect(deleteAccountSchema.safeParse({ confirmation: 'EXCLUIR', userId: 'another-user' }).success).toBe(false);
  });
  it('rejects an empty name and trims a valid name', () => {
    expect(profileNameSchema.safeParse('   ').success).toBe(false);
    expect(profileNameSchema.parse(' Daniel ')).toBe('Daniel');
  });
  it('accepts images up to 2 MB and rejects bigger ones', () => {
    expect(() => validatePhoto({ type: 'image/png', size: 2097152 })).not.toThrow();
    expect(() => validatePhoto({ type: 'image/png', size: 2097153 })).toThrow();
  });
  it('rejects non-image and SVG uploads', () => {
    expect(() => validatePhoto({ type: 'image/svg+xml', size: 100 })).toThrow();
    expect(() => validatePhoto({ type: 'application/pdf', size: 100 })).toThrow();
  });
});