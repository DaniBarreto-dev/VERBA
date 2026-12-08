import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchItemData } from './pluggy.server';

const response = (body: unknown, ok = true, status = 200) => Promise.resolve({
  ok,
  status,
  json: async () => body,
  text: async () => JSON.stringify(body),
} as Response);

function mockPluggy(investmentsFail = false) {
  const fetchMock = vi.fn((input: RequestInfo | URL) => {
    const url = String(input);
    if (url.endsWith('/auth')) return response({ apiKey: 'test-key' });
    if (url.includes('/items/')) return response({ connector: { name: 'Banco Teste' } });
    if (url.includes('/accounts?')) return response({ results: [{ id: 'account-1' }] });
    if (url.includes('/investments?')) {
      if (investmentsFail) return response({ message: 'unsupported' }, false, 400);
      const secondPage = url.includes('page=2');
      return response({ results: [{ id: secondPage ? 'inv-2' : 'inv-1', name: secondPage ? 'Tesouro Selic' : 'CDB', balance: secondPage ? 400 : 600, type: 'FIXED_INCOME', subtype: secondPage ? 'TREASURY' : 'CDB' }], totalPages: 2 });
    }
    if (url.includes('/v2/transactions?')) return response({ results: [{ id: 'tx-1', description: 'Mercado', amount: -50, date: '2026-12-01', type: 'DEBIT' }] });
    return Promise.reject(new Error(`URL inesperada: ${url}`));
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('Pluggy item data', () => {
  it('loads transactions and every investment page', async () => {
    vi.stubEnv('PLUGGY_CLIENT_ID', 'test-client');
    vi.stubEnv('PLUGGY_CLIENT_SECRET', 'test-secret');
    const fetchMock = mockPluggy();
    const result = await fetchItemData('item-1');
    expect(result.bankName).toBe('Banco Teste');
    expect(result.txs.map(t => t.id)).toEqual(['tx-1']);
    expect(result.investments.map(i => i.id)).toEqual(['inv-1', 'inv-2']);
    expect(result.investmentError).toBe(false);
    expect(fetchMock.mock.calls.some(call => String(call[0]).includes('/investments?itemId=item-1&pageSize=500&page=2'))).toBe(true);
  });

  it('keeps transactions available when investments are unsupported', async () => {
    vi.stubEnv('PLUGGY_CLIENT_ID', 'test-client');
    vi.stubEnv('PLUGGY_CLIENT_SECRET', 'test-secret');
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    mockPluggy(true);
    const result = await fetchItemData('item-1');
    expect(result.txs).toHaveLength(1);
    expect(result.investments).toEqual([]);
    expect(result.investmentError).toBe(true);
  });
});
