import { describe, expect, it } from 'vitest';
import { onlyNew } from './dedupe';
const a = { date: '2026-11-10', description: 'Mercado', amount: 50 };
describe('onlyNew', () => {
  it('ignora movimentação com mesma data, descrição e valor', () => { expect(onlyNew([a], [{ ...a, amount: '50.00' }])).toEqual({ fresh: [], skipped: 1 }); });
  it('importa quando data, descrição ou valor mudam', () => { expect(onlyNew([{ ...a, amount: 51 }, { ...a, date: '2026-11-11' }, { ...a, description: 'Padaria' }], [a]).fresh).toHaveLength(3); });
  it('ignora repetidas dentro do mesmo lote', () => { expect(onlyNew([a, a], []).skipped).toBe(1); });
});
